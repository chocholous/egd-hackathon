#!/usr/bin/env python3
"""Výroba FVE pro celé Česko z PVGIS (JRC, API v5.3, PVcalc) – lokální náhrada volání PVGIS.

PVGIS nemá CORS ani hromadný export, jen dotaz na bod; „celé PVGIS pro Česko“ = jemná mřížka bodů.
1) Hlavní mřížka po STEP_M (jen body v Česku + pás BORDER_M za hranicí): roční a měsíční výroba
   pro referenční střechu (sklon ANGLE°, jih, ztráty LOSS %, střešní montáž) a meziroční odchylka.
2) Orientační tabulka po ORIENT_STEP_M: poměr výroby jiných sklonů a orientací k referenční střeše
   (poměr se v prostoru mění jen pozvolna, stačí řídká mřížka).
Body leží v S-JTSK; do WGS84 je převádí krovak.py (lokálně, EPSG:1623). Hranice Česka z RÚIAN (vrstva 19 Stát).

Výstup (JSON): { "date", "params", "x0", "y0", "step", "nx", "ny",
  "e": [kWh/kWp za rok po řádcích od y0, null mimo Česko], "m": [12 měsíců × body, kWh/kWp ×10], "sd": [odchylka kWh/kWp],
  "orient": { "angles": [...], "aspects": [...], "step", "x0", "y0", "nx", "ny", "f": [bod][sklon][orientace] poměr ×1000 } }

Použití: python3 pvgis/pvgis_grid.py pvgis/pvgis-cz.json.gz
"""
import datetime, gzip, json, os, sys, threading, time, urllib.error, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from krovak import to_wgs  # noqa: E402

PVGIS = "https://re.jrc.ec.europa.eu/api/v5_3/PVcalc"
STAT = "https://ags.cuzk.gov.cz/arcgis/rest/services/RUIAN/MapServer/19/query"
X0, X1, Y0, Y1 = -905000, -430000, -1230000, -935000   # obdélník Česka v S-JTSK (m)
STEP_M = 1000          # krok hlavní mřížky; horizont PVGIS je z DEM ~90 m, jemnější krok už výsledek skoro nemění
BORDER_M = 1000        # body do této vzdálenosti za hranicí (adresy u hranice)
ORIENT_STEP_M = 25000  # krok tabulky orientací
ANGLE, LOSS = 35, 14   # referenční šikmá střecha; ztráty systému dle výchozí hodnoty PVGIS
ANGLES = [0, 15, 25, 35, 45, 60]
ASPECTS = [-90, -45, 0, 45, 90]        # PVGIS: 0 = jih, -90 = východ, 90 = západ
BASE = {"peakpower": 1, "loss": LOSS, "mountingplace": "building", "outputformat": "json"}
RATE = 25              # dotazů/s; PVGIS povoluje 30/s na IP
WORKERS = 32           # souběžná spojení (odpověď trvá ~0,5 s); tempo hlídá RATE
SIMPLIFY_M = 100       # zjednodušení hranice státu

_lock, _next, _rate, stats = threading.Lock(), [0.0], [float(RATE)], {"429": 0, "chyby": 0, "nedostupné": 0}


def throttle():
    with _lock:
        now = time.monotonic(); t = max(now, _next[0]); _next[0] = t + 1 / _rate[0]
    if t > now:
        time.sleep(t - now)


def slow_down(wait):
    """429: všechna vlákna počkají (Retry-After) a tempo klesne na polovinu (min. 2/s), pak se pomalu vrací"""
    with _lock:
        stats["429"] += 1
        _rate[0] = max(2.0, _rate[0] / 2)
        _next[0] = max(_next[0], time.monotonic() + wait)
    print(f"PVGIS 429 – pauza {wait:.0f} s, tempo {_rate[0]:.0f}/s", file=sys.stderr, flush=True)


def speed_up():
    with _lock:
        _rate[0] = min(float(RATE), _rate[0] * 1.01)


def pvcalc(x, y, angle, aspect):
    lon, lat = to_wgs(x, y)
    q = urllib.parse.urlencode({"lat": round(lat, 5), "lon": round(lon, 5), "angle": angle, "aspect": aspect, **BASE})
    for attempt in range(8):
        throttle()
        try:
            with urllib.request.urlopen(f"{PVGIS}?{q}", timeout=120) as r:
                out = json.load(r)["outputs"]
            speed_up()
            return out
        except urllib.error.HTTPError as e:
            if e.code == 400:      # bod mimo data PVGIS
                return None
            if e.code in (429, 503):
                slow_down(float(e.headers.get("Retry-After") or 2 ** min(attempt + 2, 6)))
                continue
            stats["chyby"] += 1; time.sleep(2 ** min(attempt, 5))
        except Exception:
            stats["chyby"] += 1; time.sleep(2 ** min(attempt, 5))
    stats["nedostupné"] += 1   # bod zůstane prázdný (appka vezme nejbližší soused), běh pokračuje
    return None


def border():
    q = urllib.parse.urlencode({"where": "1=1", "outSR": 5514, "maxAllowableOffset": SIMPLIFY_M, "geometryPrecision": 0, "returnGeometry": "true", "f": "json"})
    with urllib.request.urlopen(f"{STAT}?{q}", timeout=120) as r:
        return json.load(r)["features"][0]["geometry"]["rings"]


def grid(step, rings, margin):
    """body mřížky uvnitř hranice (řádkové průsečíky) + body do vzdálenosti margin od hranice"""
    xs = list(range(X0, X1 + 1, step)); ys = list(range(Y0, Y1 + 1, step))
    edges = [(a, b) for ring in rings for a, b in zip(ring, ring[1:])]
    keep = set()
    for i, y in enumerate(ys):
        cross = sorted((x2 - x1) * (y - y1) / (y2 - y1) + x1 for (x1, y1), (x2, y2) in edges if (y1 > y) != (y2 > y))
        for a, b in zip(cross[::2], cross[1::2]):
            keep.update((i, j) for j in range(max(0, -(-(int(a) - X0) // step)), min(len(xs), int((b - X0) // step) + 1)))
    r = int(margin // step) + 1
    for (x1, y1), (x2, y2) in edges:
        n = max(1, int(((x2 - x1) ** 2 + (y2 - y1) ** 2) ** 0.5 / (step / 2)))
        for t in range(n + 1):
            px, py = x1 + (x2 - x1) * t / n, y1 + (y2 - y1) * t / n; ci, cj = round((py - Y0) / step), round((px - X0) / step)
            for i in range(ci - r, ci + r + 1):
                for j in range(cj - r, cj + r + 1):
                    if 0 <= i < len(ys) and 0 <= j < len(xs) and (xs[j] - px) ** 2 + (ys[i] - py) ** 2 <= margin ** 2:
                        keep.add((i, j))
    return xs, ys, sorted(keep)


def progress(done, total, t0, label):
    if done % 500 == 0 or done == total:
        el = time.monotonic() - t0
        print(f"{label}: {done}/{total}, {el / 60:.1f} min, zbývá ~{(total - done) * el / max(done, 1) / 60:.0f} min", file=sys.stderr, flush=True)


def main(dst):
    rings = border()
    xs, ys, keep = grid(STEP_M, rings, BORDER_M)
    print(f"hlavní mřížka: {len(keep)} bodů v Česku z {len(xs) * len(ys)}", file=sys.stderr, flush=True)
    n = len(xs) * len(ys); e, m, sd = [None] * n, [None] * (12 * n), [None] * n
    t0, cnt = time.monotonic(), [0]

    def one(ij):
        i, j = ij; o = pvcalc(xs[j], ys[i], ANGLE, 0)
        with _lock:
            cnt[0] += 1; c = cnt[0]
        progress(c, len(keep), t0, "hlavní")
        if not o:
            return
        k = i * len(xs) + j; f = o["totals"]["fixed"]
        e[k] = round(f["E_y"]); sd[k] = round(f["SD_y"])
        for mo in o["monthly"]["fixed"]:
            m[(mo["month"] - 1) * n + k] = round(mo["E_m"] * 10)

    with ThreadPoolExecutor(max_workers=WORKERS) as ex:
        list(ex.map(one, keep))

    oxs, oys, okeep = grid(ORIENT_STEP_M, rings, ORIENT_STEP_M / 2)
    on = len(oxs) * len(oys); f = [None] * on
    jobs = [(ij, a, s) for ij in okeep for a in ANGLES for s in (ASPECTS if a else [0])]
    print(f"orientace: {len(okeep)} bodů × {len(jobs) // max(len(okeep), 1)} střech = {len(jobs)} dotazů", file=sys.stderr, flush=True)
    res, t0, cnt[0] = {}, time.monotonic(), 0

    def two(job):
        (i, j), a, s = job; o = pvcalc(oxs[j], oys[i], a, s)
        with _lock:
            cnt[0] += 1; c = cnt[0]
        progress(c, len(jobs), t0, "orientace")
        res[job] = o and o["totals"]["fixed"]["E_y"]

    with ThreadPoolExecutor(max_workers=WORKERS) as ex:
        list(ex.map(two, jobs))
    for (i, j) in okeep:
        ref = res.get(((i, j), ANGLE, 0))
        if not ref:
            continue
        f[i * len(oxs) + j] = [[round(1000 * (res.get(((i, j), a, s if a else 0)) or 0) / ref) for s in ASPECTS] for a in ANGLES]

    out = {"date": datetime.date.today().isoformat(), "params": {**BASE, "angle": ANGLE, "aspect": 0}, "source": "PVGIS 5.3, PVGIS-SARAH3",
           "x0": X0, "y0": Y0, "step": STEP_M, "nx": len(xs), "ny": len(ys), "e": e, "m": m, "sd": sd,
           "orient": {"angles": ANGLES, "aspects": ASPECTS, "x0": X0, "y0": Y0, "step": ORIENT_STEP_M, "nx": len(oxs), "ny": len(oys), "f": f}}
    tmp = dst + ".tmp"
    with (gzip.open(tmp, "wt", encoding="utf-8") if dst.endswith(".gz") else open(tmp, "w")) as fh:
        json.dump(out, fh, separators=(",", ":"))
    os.replace(tmp, dst)
    ok = [v for v in e if v]
    print(f"bodů {len(keep)}, s daty {len(ok)}, kWh/kWp {min(ok)}–{max(ok)}, 429: {stats['429']}, chyby: {stats['chyby']}, nedostupné body: {stats['nedostupné']} → {dst}", file=sys.stderr)


if __name__ == "__main__":
    main(sys.argv[1])
