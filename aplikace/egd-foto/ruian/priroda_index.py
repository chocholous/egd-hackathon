#!/usr/bin/env python3
"""Index ochrany přírody (RÚIAN – účelové územní prvky) pro appku – celé Česko jako jeden soubor.

Národní parky, CHKO a jejich zóny, národní/přírodní rezervace a památky, Natura 2000 (EVL, ptačí oblasti)
z RÚIAN MapServeru ČÚZK. Formát jako npu/npu_index.py, jen "r" drží všechny prstence jednoho území
(vyhodnocení sudé-liché přes všechny = správně i enklávy a díry):
{ "date", "cell", "s": [[druh, název, "", odkaz AOPK], …], "r": [[index do s, [[x, y, …], [x, y, …]]], …], "t": { "i|j": [index do r, …] } }

Použití: python3 ruian/priroda_index.py ruian/priroda.json.gz
"""
import datetime, gzip, json, math, sys, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

URL = "https://ags.cuzk.gov.cz/arcgis/rest/services/RUIAN/MapServer/{}/query"
LAYERS = {30: "np", 40: "chko", 42: "chko-zona", 44: "npr", 48: "npp", 52: "pr", 56: "pp", 60: "evl", 62: "po"}
CELL = 1000          # dlaždice 1 × 1 km v S-JTSK
SIMPLIFY_M = 10      # zjednodušení obrysu na serveru (maxAllowableOffset), m; pod šířkou běžné parcely
CHUNK = 100          # objektů na dotaz (velké obrysy CHKO)
WORKERS = 4          # služba ČÚZK: šetrně
ZONE = {12: "I.", 13: "II.", 14: "III.", 15: "IV."}   # subtypkod zón CHKO (legenda vrstvy 42)


def get(layer, params):
    q = urllib.parse.urlencode({"f": "json", **params}).encode()
    with urllib.request.urlopen(URL.format(layer), data=q, timeout=300) as r:
        j = json.load(r)
    if "error" in j:
        raise RuntimeError(j["error"])
    return j


def page(job):
    layer, ids = job
    feats = get(layer, {"objectIds": ",".join(map(str, ids)), "outFields": "nazev,subtypkod,odkaz", "outSR": "5514", "returnGeometry": "true",
                        "maxAllowableOffset": SIMPLIFY_M, "geometryPrecision": 0})["features"]
    return [(layer, f) for f in feats]


def main(dst):
    jobs = []
    for layer in LAYERS:
        ids = sorted(get(layer, {"where": "1=1", "returnIdsOnly": "true"})["objectIds"] or [])
        jobs += [(layer, ids[k:k + CHUNK]) for k in range(0, len(ids), CHUNK)]
    with ThreadPoolExecutor(max_workers=WORKERS) as ex:
        feats = [f for part in ex.map(page, jobs) for f in part]
    sites, rings_out, tiles = [], [], {}
    for layer, f in feats:
        a, rings = f["attributes"], [r for r in (f.get("geometry") or {}).get("rings") or [] if len(r) >= 3]
        if not rings:
            continue
        name = a.get("nazev") or ""
        if LAYERS[layer] == "chko-zona":
            name = f"{ZONE.get(a.get('subtypkod'), '')} zóna CHKO {name}".strip()
        sites.append([LAYERS[layer], name, "", a.get("odkaz") or ""])
        rings_out.append([len(sites) - 1, [[round(v) for p in ring for v in p[:2]] for ring in rings]])
        xs = [p[0] for r in rings for p in r]; ys = [p[1] for r in rings for p in r]
        for i in range(math.floor(-max(ys) / CELL), math.floor(-min(ys) / CELL) + 1):
            for j in range(math.floor(-max(xs) / CELL), math.floor(-min(xs) / CELL) + 1):
                tiles.setdefault(f"{i}|{j}", []).append(len(rings_out) - 1)
    with gzip.open(dst, "wt", encoding="utf-8") as fh:
        json.dump({"date": datetime.date.today().isoformat(), "cell": CELL, "s": sites, "r": rings_out, "t": tiles}, fh, ensure_ascii=False, separators=(",", ":"))
    print(f"území {len(sites)} z {len(feats)}, dlaždic {len(tiles)} → {dst}", file=sys.stderr)


if __name__ == "__main__":
    main(sys.argv[1])
