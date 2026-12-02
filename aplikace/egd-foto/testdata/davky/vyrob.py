# /// script
# requires-python = ">=3.12"
# dependencies = ["openpyxl>=3.1"]
# ///
"""Testovací dávky adres pro režim „Seznam z Excelu“: testdata/davky/davka-NN.xlsx + README.md.

Použití (z kořene projektu):
  uv run testdata/davky/vyrob.py [--cache SLOŽKA]     vyrobí dávky, README a zkontroluje je
  uv run testdata/davky/vyrob.py --kontrola           jen zkontroluje hotové soubory

Zdroje: eru/eru-fve.json.gz, osm/osm-solar.json.gz, ruian/ruian-meta.json.gz (tytéž soubory, které čte appka)
a živě RÚIAN MapServer ČÚZK. Párování „parcela ERÚ“ a „OSM ve výřezu“ opakuje logiku eru.js a osm.js.
--cache ukládá odpovědi RÚIAN; opakovaný běh se stejnou cache dá stejné dávky. Bez ní se bere živý stav RÚIAN.
"""
import argparse, collections, gzip, hashlib, json, math, random, re, sys, threading, time, unicodedata
import urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from openpyxl import Workbook, load_workbook
from openpyxl.styles import Font

OUT = Path(__file__).resolve().parent
ROOT = OUT.parents[1]
sys.path.insert(0, str(ROOT))
sys.dont_write_bytecode = True            # nevytvářet __pycache__ v kořeni projektu
from krovak import to_wgs                 # noqa: E402

# ---------- zadání ----------
FILES = 20
SIZE_MIN, SIZE_MAX = 30, 60               # adres v souboru
SHARE_MIN, SHARE_MAX = 0.10, 0.40         # podíl ANO v souboru
# ---------- schválené hodnoty ----------
SEED = 20261126
ERU_MAX_YEAR = 2023                       # ortofoto 2024–2025: novější výrobny na snímku být nemusí
BUSINESS_PART = 0.50                      # firemní : soukromé
NEG_RADIUS_M = 400                        # adresy NE hledáme do této vzdálenosti od adresy ANO (stejná obec)
CHECK_PAD_M = 12                          # appka: okolí 2 m (SURROUND_M) + okraj snímku 10 m (ROI_MARGIN_M)
WORKERS, ATTEMPTS, TIMEOUT_S = 4, 3, 60
# ---------- technické ----------
BACKOFF_S = 2                             # pauza před dalším pokusem (dvojnásobí se)
KEY_BATCH = 40                            # parcel v jednom dotazu na RÚIAN
KEY_CHUNK = 400                           # klíčů ERÚ prověřených v jednom kole
ALT_HEADERS = {"Address": 3, "RUIAN": 3}  # v tolika souborech jiný nadpis než „Adresa“

# využití budovy RÚIAN (zpusobvyuzitikod)
PRIVATE = {2, 3, 6, 7, 8}                 # usedlost, bydlení, bytový a rodinný dům, rekreace
BUSINESS = {1, 4, 5, 9, 10, 11, 12, 13, 14, 15, 16, 17}   # výroba, sklady, zemědělské, obchod, úřady, vybavenost…
INDUSTRIAL = {1, 12, 13, 16, 17}          # prostředí „průmysl/areál“
CITY_STATUS = {3, 4, 5}                   # město, statutární město, Praha; ostatní (obec, městys) = vesnice

RUIAN = "https://ags.cuzk.gov.cz/arcgis/rest/services/RUIAN/MapServer"
TYPES = ("soukromá", "firemní")
ENVS = ("město", "vesnice", "průmysl/areál")


def load_gz(path):
    with gzip.open(ROOT / path, "rt", encoding="utf-8") as f:
        return json.load(f)


# ---------- RÚIAN ----------
class Ruian:
    def __init__(self, cache):
        self.cache = Path(cache) if cache else None
        if self.cache:
            self.cache.mkdir(parents=True, exist_ok=True)
        self.calls, self.lock = 0, threading.Lock()

    def query(self, layer, **params):
        body = urllib.parse.urlencode({"f": "json", "outSR": "5514", "returnGeometry": "false", **params}).encode()
        url = f"{RUIAN}/{layer}/query"
        hit = self.cache / (hashlib.sha1(url.encode() + body).hexdigest() + ".json") if self.cache else None
        if hit and hit.exists():
            return json.loads(hit.read_text())
        for attempt in range(ATTEMPTS):
            try:
                with urllib.request.urlopen(url, data=body, timeout=TIMEOUT_S) as r:
                    j = json.load(r)
                if "error" in j:
                    raise RuntimeError(f"RÚIAN vrstva {layer}: {j['error']}")
                if j.get("exceededTransferLimit"):
                    raise RuntimeError(f"RÚIAN vrstva {layer}: neúplná odpověď")
                break
            except Exception as e:
                if attempt == ATTEMPTS - 1:
                    raise
                print(f"  opakuji dotaz ({e})", file=sys.stderr)
                time.sleep(BACKOFF_S * 2 ** attempt)
        with self.lock:
            self.calls += 1
        out = j.get("features", [])
        if hit:
            hit.write_text(json.dumps(out))
        return out

    def by_ids(self, layer, field, ids, fields, **extra):
        ids, out = sorted(set(ids)), []
        for i in range(0, len(ids), KEY_BATCH * 5):
            out += self.query(layer, where=f"{field} IN ({','.join(map(str, ids[i:i + KEY_BATCH * 5]))})", outFields=fields, **extra)
        return out


BUD_FIELDS = "kod,identifikacniparcela,zpusobvyuzitikod,castobce"
ADR_FIELDS = "kod,stavebniobjekt,adresa,cislodomovni,cisloorientacni,ulice"
PAR_FIELDS = "id,katastralniuzemi,druhcislovanikod,kmenovecislo,poddelenicisla"


def parcel_key(a):
    sub = f"/{a['poddelenicisla']}" if a["poddelenicisla"] else ""
    return f"{a['katastralniuzemi']}|{'s' if a['druhcislovanikod'] == 1 else 'p'}|{a['kmenovecislo']}{sub}"


def key_clause(key):
    ku, kind, num = key.split("|")
    main, _, sub = num.partition("/")
    return (f"(katastralniuzemi={ku} AND druhcislovanikod{'=1' if kind == 's' else '<>1'} AND kmenovecislo={main} AND "
            + (f"poddelenicisla={sub})" if sub else "poddelenicisla IS NULL)"))


def outer(feature):
    return max(feature["geometry"]["rings"], key=len)


def in_ring(x, y, ring):
    inside = False
    for (xi, yi), (xj, yj) in zip(ring, ring[-1:] + ring[:-1]):
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi:
            inside = not inside
    return inside


def from_wgs(lon, lat):
    """Inverze krovak.to_wgs (Newton) → S-JTSK (x, y záporné)."""
    x, y = -600000.0, -1100000.0
    for _ in range(12):
        a, b = to_wgs(x, y)
        ax, bx = to_wgs(x + 10, y)
        ay, by = to_wgs(x, y + 10)
        j11, j12, j21, j22 = (ax - a) / 10, (ay - a) / 10, (bx - b) / 10, (by - b) / 10
        det = j11 * j22 - j12 * j21
        dx, dy = (j22 * (lon - a) - j12 * (lat - b)) / det, (j11 * (lat - b) - j21 * (lon - a)) / det
        x, y = x + dx, y + dy
        if abs(dx) + abs(dy) < 0.01:
            break
    return x, y


def fold(s):
    return "".join(c for c in unicodedata.normalize("NFD", str(s or "").lower()) if not unicodedata.combining(c))


# ---------- data appky ----------
class Data:
    def __init__(self, ruian):
        self.r = ruian
        self.eru = load_gz("eru/eru-fve.json.gz")
        osm = load_gz("osm/osm-solar.json.gz")
        self.osm_date, self.cell, self.tiles = osm["date"], osm["cell"], osm["t"]
        self.names = load_gz("ruian/ruian-meta.json.gz")["names"]
        self.cast = {f["attributes"]["kod"]: f["attributes"] for f in ruian.query(11, where="1=1", outFields="kod,obec")}
        self.obce = {f["attributes"]["kod"]: f["attributes"] for f in ruian.query(12, where="1=1", outFields="kod,nazev,statuskod")}

    def obec_of(self, bud):
        c = self.cast.get(bud["castobce"])
        return self.obce.get(c["obec"]) if c else None

    def site(self, adr, bud, **extra):
        """Záznam o adrese, nebo None, když budova nemá jasný typ či obec."""
        use, obec = bud["zpusobvyuzitikod"], self.obec_of(bud)
        kind = "soukromá" if use in PRIVATE else "firemní" if use in BUSINESS else None
        if not kind or not obec or not adr.get("adresa"):
            return None
        env = "průmysl/areál" if use in INDUSTRIAL else "město" if obec["statuskod"] in CITY_STATUS else "vesnice"
        return {"kod": adr["kod"], "adresa": adr["adresa"], "obec": obec["kod"], "obec_nazev": obec["nazev"], "typ": kind, "prostredi": env, **extra}

    def osm_in_box(self, box):
        """Jako osmInBox: solární objekty, jejichž obdélník se překrývá s výřezem (S-JTSK) → { id: (tagy, body) }."""
        x0, y0, x1, y1 = box
        corners = [to_wgs(x, y) for x, y in ((x0, y0), (x1, y1), (x0, y1), (x1, y0))]
        w, e = min(c[0] for c in corners), max(c[0] for c in corners)
        s, n = min(c[1] for c in corners), max(c[1] for c in corners)
        found = {}
        for i in range(math.floor(s / self.cell), math.floor(n / self.cell) + 1):
            for j in range(math.floor(w / self.cell), math.floor(e / self.cell) + 1):
                for oid, tags, flat in self.tiles.get(f"{i}|{j}", []):
                    lons, lats = flat[0::2], flat[1::2]
                    if min(lons) <= e and max(lons) >= w and min(lats) <= n and max(lats) >= s:
                        found[oid] = (tags, list(zip(lons, lats)))
        return found

    def name_match(self, ku, adr, bud):
        """Jako nameMatches v eru.js: název provozovny obsahuje číslo a ulici (část obce, obec) adresy."""
        nums = {str(v) for v in (adr["cislodomovni"], adr["cisloorientacni"]) if v}
        place = (self.names["ulice"].get(str(adr["ulice"])) or self.names["cast"].get(str(bud["castobce"]))
                 or self.obec_of(bud)["nazev"])
        words = [w for w in fold(place).split() if len(w) > 2]
        return any(nums & set(re.findall(r"\d+", fold(row[0]))) and all(w in fold(row[0]) for w in words)
                   for row in self.eru.get("n", {}).get(str(ku), []))

    def is_clean(self, adr, bud):
        """„Bez FVE“: ve výřezu kolem budovy a pozemku není parcela ERÚ ani solár z OSM a nesedí název provozovny."""
        pid = bud["identifikacniparcela"]
        if not pid:
            return False
        par = self.r.query(5, where=f"id={pid}", outFields=PAR_FIELDS, returnGeometry="true")
        b = self.r.query(3, where=f"kod={bud['kod']}", outFields="kod", returnGeometry="true")
        if not par or not b:
            return False
        pts = outer(par[0]) + outer(b[0])
        box = (min(p[0] for p in pts) - CHECK_PAD_M, min(p[1] for p in pts) - CHECK_PAD_M,
               max(p[0] for p in pts) + CHECK_PAD_M, max(p[1] for p in pts) + CHECK_PAD_M)
        pa = par[0]["attributes"]
        if parcel_key(pa) in self.eru["p"] or self.osm_in_box(box) or self.name_match(pa["katastralniuzemi"], adr, bud):
            return False
        near = self.r.query(5, geometry=",".join(map(str, box)), geometryType="esriGeometryEnvelope", inSR="5514",
                            spatialRel="esriSpatialRelIntersects", outFields=PAR_FIELDS)
        return not any(parcel_key(f["attributes"]) in self.eru["p"] for f in near)


def is_pv(tags):
    method = tags.get("generator:method") or tags.get("plant:method")
    return method == "photovoltaic"


# ---------- adresy ANO z ERÚ ----------
def eru_positives(d, rng, need, used_obce):
    keys = sorted(k for k, v in d.eru["p"].items() if all(row[1] and row[1] <= ERU_MAX_YEAR for row in v))
    rng.shuffle(keys)
    got = {t: [] for t in TYPES}

    def batch(part):
        return d.r.query(5, where=" OR ".join(map(key_clause, part)), outFields=PAR_FIELDS)

    with ThreadPoolExecutor(WORKERS) as pool:
        for start in range(0, len(keys), KEY_CHUNK):
            if all(len(got[t]) >= need[t] for t in TYPES):
                break
            chunk = keys[start:start + KEY_CHUNK]
            pars = [f["attributes"] for res in pool.map(batch, [chunk[i:i + KEY_BATCH] for i in range(0, len(chunk), KEY_BATCH)]) for f in res]
            by_id = {p["id"]: parcel_key(p) for p in pars if parcel_key(p) in d.eru["p"]}
            buds = [f["attributes"] for f in d.r.by_ids(3, "identifikacniparcela", by_id, BUD_FIELDS)] if by_id else []
            count = collections.Counter(b["identifikacniparcela"] for b in buds)
            single = {b["kod"]: b for b in buds if count[b["identifikacniparcela"]] == 1}   # jednoznačně: 1 budova na parcele
            adrs = collections.defaultdict(list)
            for f in (d.r.by_ids(1, "stavebniobjekt", single, ADR_FIELDS) if single else []):
                adrs[f["attributes"]["stavebniobjekt"]].append(f["attributes"])
            cands = sorted(adrs)
            rng.shuffle(cands)
            for kod in cands:
                bud = single[kod]
                key = by_id[bud["identifikacniparcela"]]
                row = d.eru["p"][key][0]
                s = d.site(min(adrs[kod], key=lambda a: a["kod"]), bud, kod_budovy=kod, parcela=bud["identifikacniparcela"], 
                           zdroj=f"ERÚ licence {row[2]} / {row[3]}")
                if not s or s["obec"] in used_obce or len(got[s["typ"]]) >= need[s["typ"]]:
                    continue
                used_obce.add(s["obec"])
                got[s["typ"]].append(s)
            print(f"  ERÚ: klíčů {start + len(chunk)}, " + ", ".join(f"{t} {len(got[t])}/{need[t]}" for t in TYPES), file=sys.stderr)
    for s in got["soukromá"] + got["firemní"]:
        add_osm_confirmation(d, s)
    return got


def add_osm_confirmation(d, s):
    """Když FVE na budově nebo pozemku zná i OSM, doplní se do sloupce Zdroj (silnější ground truth)."""
    par = d.r.query(5, where=f"id={s['parcela']}", outFields=PAR_FIELDS, returnGeometry="true")
    if not par:
        return
    ring = outer(par[0])
    xs, ys = [p[0] for p in ring], [p[1] for p in ring]
    for oid, (tags, pts) in sorted(d.osm_in_box((min(xs), min(ys), max(xs), max(ys))).items()):
        c = from_wgs(sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts))
        if is_pv(tags) and in_ring(*c, ring):
            s["zdroj"] += f"; OSM {oid}"
            return


# ---------- rozvržení souborů ----------
def plan(rng):
    sizes = rng.sample(range(SIZE_MIN, SIZE_MAX + 1), FILES)
    shares = [SHARE_MIN + (SHARE_MAX - SHARE_MIN) * i / (FILES - 1) for i in range(FILES)]
    rng.shuffle(shares)
    out, odd = [], 0
    for n, share in zip(sizes, shares):
        pos = min(max(round(n * share), math.ceil(n * SHARE_MIN)), math.floor(n * SHARE_MAX))
        firm = int(pos * BUSINESS_PART)
        if pos % 2:                      # liché počty: přebytek střídavě firemní a soukromá
            firm += odd % 2
            odd += 1
        out.append({"n": n, "pos": {"firemní": firm, "soukromá": pos - firm}})
    return out


def deal(rng, files, positives):
    """Rozdá adresy ANO do souborů podle typu; průmyslové jdou po jedné do každého, ať má každý soubor areál."""
    for f in files:
        f["sites"] = []
    for typ in TYPES:
        pool = positives[typ][:]
        rng.shuffle(pool)
        pool.sort(key=lambda s: s["prostredi"] != "průmysl/areál")     # stabilní: průmysl první
        left = [f["pos"][typ] for f in files]
        order = list(range(len(files)))
        rng.shuffle(order)
        while pool and any(left):
            for i in order:
                if left[i] and pool:
                    files[i]["sites"].append(pool.pop(0))
                    left[i] -= 1


# ---------- adresy NE ----------
def negatives(d, index, f):
    """Adresy NE jednoho souboru: z okolí jeho adres ANO, typy v poměru 50 : 50. Obce se mezi soubory nepřekrývají."""
    rng = random.Random(SEED * 100 + index)
    need = f["n"] - len(f["sites"])
    firm = round(need * BUSINESS_PART)
    slots = ["firemní"] * firm + ["soukromá"] * (need - firm)
    rng.shuffle(slots)
    seen = {s["kod_budovy"] for s in f["sites"]}
    texts = {s["adresa"] for s in f["sites"]}
    cache = {}

    def candidates(si):
        if si not in cache:
            site = f["sites"][si]
            own = d.r.query(1, where=f"kod={site['kod']}", outFields="kod", returnGeometry="true")[0]["geometry"]
            near = [a["attributes"] for a in d.r.query(1, geometry=f"{own['x']},{own['y']}", geometryType="esriGeometryPoint", inSR="5514",
                    spatialRel="esriSpatialRelIntersects", distance=str(NEG_RADIUS_M), units="esriSRUnit_Meter", outFields=ADR_FIELDS)]
            near = sorted((a for a in near if a["stavebniobjekt"] and a["stavebniobjekt"] not in seen), key=lambda a: a["kod"])
            rng.shuffle(near)
            buds = {}
            if near:
                buds = {b["attributes"]["kod"]: b["attributes"] for b in d.r.by_ids(3, "kod", [a["stavebniobjekt"] for a in near], BUD_FIELDS)}
            out = []
            for a in near:
                bud = buds.get(a["stavebniobjekt"])
                s = d.site(a, bud) if bud else None
                if s and s["obec"] == site["obec"]:
                    out.append((s, a, bud))
            cache[si] = out
        return cache[si]

    def take(si, typ):
        pool = candidates(si)
        for k, (s, adr, bud) in enumerate(pool):
            if typ and s["typ"] != typ:
                continue
            if bud["kod"] in seen or s["adresa"] in texts:
                continue
            seen.add(bud["kod"])
            if d.is_clean(adr, bud):
                texts.add(s["adresa"])
                pool.pop(k)
                return s
        return None

    out, turn, fallback = [], 0, 0
    for typ in slots:
        order = [(turn + i) % len(f["sites"]) for i in range(len(f["sites"]))]
        turn += 1
        s = next((x for x in (take(si, typ) for si in order) if x), None)
        if not s:
            s = next((x for x in (take(si, None) for si in order) if x), None)
            fallback += 1
        if not s:
            raise RuntimeError(f"soubor {index + 1}: v okolí není dost adres bez FVE")
        out.append({**s, "zdroj": "bez FVE"})
    print(f"  NE: soubor {index + 1:02d} hotov ({len(out)} adres, náhrad jiným typem {fallback})", file=sys.stderr)
    return out


def write_xlsx(path, header, rows):
    wb = Workbook()
    ws = wb.active
    ws.title = "Adresy"
    ws.append([header, "Ocekavano", "Zdroj"])
    for c in ws[1]:
        c.font = Font(bold=True)
    for r in rows:
        ws.append([r["adresa"], r["ocekavano"], r["zdroj"]])
    ws.column_dimensions["A"].width, ws.column_dimensions["B"].width, ws.column_dimensions["C"].width = 70, 12, 60
    ws.freeze_panes = "A2"
    wb.save(path)


# ---------- kontrola ----------
def check():
    """Načte hotové soubory a ověří zadání. Vypíše tabulku; vrátí False při chybě."""
    paths = sorted(OUT.glob("davka-*.xlsx"))
    problems = [] if len(paths) == FILES else [f"souborů je {len(paths)}, má být {FILES}"]
    seen, sizes, shares, total, total_yes = {}, set(), set(), 0, 0
    print(f"{'soubor':<15}{'nadpis':<9}{'adres':>6}{'ANO':>5}{'podíl':>8}  stav")
    for p in paths:
        ws = load_workbook(p, read_only=True).worksheets[0]
        rows = [[str(v or "").strip() for v in r] for r in ws.iter_rows(values_only=True)]
        head, body = rows[0], rows[1:]
        bad = []
        if head[0] not in ("Adresa", "Address", "RUIAN") or head[-2:] != ["Ocekavano", "Zdroj"]:
            bad.append("nadpisy")
        if not SIZE_MIN <= len(body) <= SIZE_MAX:
            bad.append("počet adres")
        yes = sum(r[1] == "ANO" for r in body)
        share = yes / len(body)
        if not SHARE_MIN <= share <= SHARE_MAX:
            bad.append("podíl ANO")
        for r in body:
            if r[1] not in ("ANO", "NE") or (r[1] == "NE") != (r[2] == "bez FVE") or not (r[1] == "NE" or r[2].startswith("ERÚ licence ")):
                bad.append("Ocekavano/Zdroj")
            if not re.search(r"\b\d{5} \S", r[0]) or not re.search(r"\d", r[0].split(",")[0]):
                bad.append(f"tvar adresy: {r[0]}")
            if r[0] in seen:
                bad.append(f"duplicita {r[0]} ({seen[r[0]]})")
            seen[r[0]] = p.name
        sizes.add(len(body))
        shares.add(round(share, 4))
        total, total_yes = total + len(body), total_yes + yes
        print(f"{p.name:<15}{head[0]:<9}{len(body):>6}{yes:>5}{share:>8.1%}  {'OK' if not bad else '; '.join(sorted(set(bad)))}")
        problems += [f"{p.name}: {b}" for b in bad]
    if paths:
        print(f"{'celkem':<24}{total:>6}{total_yes:>5}{total_yes / total:>8.1%}  různých adres {len(seen)}, různých počtů {len(sizes)}, různých podílů {len(shares)}")
    print("VÝSLEDEK:", "v pořádku" if not problems else f"{len(problems)} chyb: " + " | ".join(problems[:10]))
    return not problems


def write_readme(d, files):
    today = time.strftime("%Y-%m-%d")
    lines = []
    totals = collections.Counter()
    for i, f in enumerate(files):
        yes = [r for r in f["rows"] if r["ocekavano"] == "ANO"]
        t = collections.Counter((r["ocekavano"], r["typ"]) for r in f["rows"])
        e = collections.Counter(r["prostredi"] for r in f["rows"])
        totals.update(t)
        totals["osm_potvrzeno"] += sum("; OSM " in r["zdroj"] for r in yes)
        lines.append(f"| davka-{i + 1:02d}.xlsx | {f['header']} | {len(f['rows'])} | {len(yes)} | {len(yes) / len(f['rows']):.1%} | "
                     f"{t['ANO', 'soukromá']} / {t['ANO', 'firemní']} | {t['NE', 'soukromá']} / {t['NE', 'firemní']} | "
                     f"{sum('; OSM ' in r['zdroj'] for r in yes)} | {e['město']} / {e['vesnice']} / {e['průmysl/areál']} |")
    n_yes = totals["ANO", "soukromá"] + totals["ANO", "firemní"]
    n_all = sum(len(f["rows"]) for f in files)
    text = f"""# Testovací dávky adres

{FILES} souborů pro režim „Seznam z Excelu“: ladění UX dávky a později měření přesnosti a vah modelů.
Sloupce: adresa tak, jak ji vrací RÚIAN (nadpis `Adresa`, `Address` nebo `RUIAN`), `Ocekavano` (ANO/NE), `Zdroj`.
Pořadí řádků je náhodné.

> **Varování: „bez FVE“ neznamená ověřeně bez panelů.** Znamená jen, že v okolí adresy nic **není v registru ERÚ
> ani v OSM**. Malé domácí výrobny po roce 2016 v ERÚ většinou chybějí a OSM je neúplné, takže část řádků NE
> panely mít může. Než z neshody modelu s `NE` uděláte chybu modelu, podívejte se na snímek.
>
> **Ani ANO není ověřené na snímku.** ERÚ udává parcelu, ne střechu: výrobna mohla být zrušena, zapsána s chybným
> číslem parcely, stát mimo budovu nebo nebýt na použitém snímku vidět. OSM může být novější nebo starší než ortofoto.
> Řádky se zdrojem `ERÚ …; OSM …` potvrzují dva nezávislé zdroje.

## Jak vznikly

Skript [vyrob.py](vyrob.py), vygenerováno {today}: `uv run testdata/davky/vyrob.py`
(jen kontrola hotových souborů: `uv run testdata/davky/vyrob.py --kontrola`).
Data: index ERÚ (TEZ {d.eru['tez']}), index OSM ({d.osm_date}), RÚIAN MapServer ČÚZK (živě v den výroby).
Seed {SEED}. Opakovaný běh dá stejné dávky jen nad stejnými daty (volba `--cache SLOŽKA` uchová odpovědi RÚIAN).

**ANO z ERÚ:** parcela s licencovanou solární výrobnou (všechny se zahájením do {ERU_MAX_YEAR}, protože ortofoto je
z let 2024–2025), na které je v RÚIAN právě jedna budova s adresou.
Kde stejnou FVE zná i OSM (fotovoltaika se středem na pozemku adresy), je to uvedeno ve `Zdroj`.
**Soukromé : firemní** (cíl 50 : 50) podle využití budovy v RÚIAN, ne podle držitele licence (ten v indexu není).
Soukromé = kódy {sorted(PRIVATE)} (bydlení, rodinné a bytové domy, usedlosti, rekreace). Firemní = {sorted(BUSINESS)}
(výroba, sklady, zemědělské stavby, obchod, administrativa, občanská vybavenost; patří sem i obecní budovy, např. školy).
Garáže, „jiné“ a víceúčelové stavby se nepoužily. Bytový dům s výrobnou SVJ nebo firmy se počítá jako soukromý.
**Obce:** z jedné obce nejvýš jedna adresa ANO, takže se obec neopakuje mezi soubory.
**NE:** adresy do {NEG_RADIUS_M} m od některé adresy ANO téhož souboru, ve stejné obci, typy v poměru 50 : 50
(kde v okolí chyběly, nahradil je druhý typ), v náhodném pořadí.
Kontrola opakuje appku: v obdélníku budovy a pozemku rozšířeném o {CHECK_PAD_M} m není žádná parcela s výrobnou ERÚ
(bez ohledu na rok), žádný solární objekt OSM (ani termický) a název provozovny ERÚ neodpovídá adrese.
**Prostředí:** průmysl/areál = využití budovy {sorted(INDUSTRIAL)}; jinak město (status obce město, statutární město,
Praha) nebo vesnice (obec, městys). Město tedy znamená status, ne hustotu zástavby.

## Podíly

Celkem {n_all} adres, z toho {n_yes} ANO ({n_yes / n_all:.1%}). ANO: soukromé {totals['ANO', 'soukromá']}, firemní {totals['ANO', 'firemní']};
všechny z ERÚ, {totals['osm_potvrzeno']} z nich potvrzuje i OSM.
NE: soukromé {totals['NE', 'soukromá']}, firemní {totals['NE', 'firemní']}.

| Soubor | Nadpis | Adres | ANO | Podíl ANO | ANO soukr. / firem. | NE soukr. / firem. | ANO potvrzené i OSM | Město / vesnice / průmysl |
|---|---|---|---|---|---|---|---|---|
""" + "\n".join(lines) + "\n\nData OSM © přispěvatelé OpenStreetMap (ODbL). RÚIAN © ČÚZK. ERÚ – otevřená data TEZ.\n"
    (OUT / "README.md").write_text(text, encoding="utf-8")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--cache", help="složka pro odpovědi RÚIAN")
    ap.add_argument("--kontrola", action="store_true", help="jen zkontrolovat hotové soubory")
    a = ap.parse_args()
    if a.kontrola:
        sys.exit(0 if check() else 1)
    rng = random.Random(SEED)
    ruian = Ruian(a.cache)
    d = Data(ruian)
    files = plan(rng)
    total = {t: sum(f["pos"][t] for f in files) for t in TYPES}
    print(f"adres ANO potřeba {total}", file=sys.stderr)
    positives = eru_positives(d, random.Random(SEED + 2), total, set())
    for t in TYPES:
        if len(positives[t]) < total[t]:
            raise RuntimeError(f"nedostatek adres ANO ({t}): {len(positives[t])}/{total[t]}")
    deal(rng, files, positives)
    with ThreadPoolExecutor(WORKERS) as pool:
        negs = list(pool.map(lambda x: negatives(d, *x), enumerate(files)))
    headers = [h for h, k in ALT_HEADERS.items() for _ in range(k)]
    headers += ["Adresa"] * (FILES - len(headers))
    rng.shuffle(headers)
    for i, (f, neg) in enumerate(zip(files, negs)):
        f["header"] = headers[i]
        f["rows"] = [{**s, "ocekavano": "ANO"} for s in f["sites"]] + [{**s, "ocekavano": "NE"} for s in neg]
        rng.shuffle(f["rows"])
        write_xlsx(OUT / f"davka-{i + 1:02d}.xlsx", headers[i], f["rows"])
    write_readme(d, files)
    print(f"dotazů na RÚIAN: {ruian.calls}", file=sys.stderr)
    sys.exit(0 if check() else 1)


if __name__ == "__main__":
    main()
