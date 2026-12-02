#!/usr/bin/env python3
"""Index památkové ochrany (NPÚ, INSPIRE ProtectedSites) pro appku – celé Česko jako jeden soubor.

Stáhne všechny plochy (kulturní památky, památkové rezervace a zóny, UNESCO) z ArcGIS REST NPÚ
po stránkách, zjednoduší obrysy a rozdělí je do dlaždic v S-JTSK.
Výstup (JSON, gzip): { "date": "RRRR-MM-DD", "cell": CELL, "s": [[druh, název, předpis, odkaz], …],
                       "r": [[index do s, [x, y, x, y, …]], …], "t": { "i|j": [index do r, …] } }
Obrys je v souboru jednou; dlaždice na něj jen odkazují (velké zóny pokrývají stovky dlaždic).
i = floor(-y / CELL), j = floor(-x / CELL) (S-JTSK má záporné souřadnice); plocha jde do všech dlaždic pod svým obdélníkem.

Použití: python3 npu/npu_index.py npu/npu-ochrana.json.gz
"""
import datetime, gzip, json, math, sys, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

URL = "https://geoportal.npu.cz/arcgis/rest/services/INSPIRE/ProtectedSites/MapServer/0/query"
CELL = 1000          # dlaždice 1 × 1 km v S-JTSK
SIMPLIFY_M = 1       # zjednodušení obrysu na serveru (maxAllowableOffset), m; souřadnice na celé metry
PAGE = 2000          # maxRecordCount služby
FIELDS = "OBJECTID,SD_DESIGNATION,SITENAME,LEGALFOUNDATIONDOCUMENTNAME,LEGALFOUNDATIONDOCUMENTURL"


def get(params):
    q = urllib.parse.urlencode({"f": "json", **params}).encode()   # POST: seznam 2000 ID se do URL nevejde
    with urllib.request.urlopen(URL, data=q, timeout=300) as r:
        j = json.load(r)
    if "error" in j:
        raise RuntimeError(j["error"])
    return j


def page(ids):
    return get({"objectIds": ",".join(map(str, ids)), "outFields": FIELDS, "outSR": "5514", "returnGeometry": "true",
                "maxAllowableOffset": SIMPLIFY_M, "geometryPrecision": 0})["features"]


def main(dst):
    ids = sorted(get({"where": "1=1", "returnIdsOnly": "true"})["objectIds"])
    chunks = [ids[k:k + PAGE] for k in range(0, len(ids), PAGE)]
    with ThreadPoolExecutor(max_workers=4) as ex:   # služba NPÚ: šetrně, 4 souběžné dotazy
        feats = [f for part in ex.map(page, chunks) for f in part]
    sites, site_ix, rings_out, tiles = [], {}, [], {}
    for f in feats:
        a, rings = f["attributes"], (f.get("geometry") or {}).get("rings") or []
        key = (a["SD_DESIGNATION"], a["SITENAME"], a.get("LEGALFOUNDATIONDOCUMENTNAME") or "", a.get("LEGALFOUNDATIONDOCUMENTURL") or "")
        if key not in site_ix:
            site_ix[key] = len(sites); sites.append(list(key))
        for ring in rings:
            if len(ring) < 3:
                continue
            xs, ys = [p[0] for p in ring], [p[1] for p in ring]
            rings_out.append([site_ix[key], [round(v) for p in ring for v in p[:2]]])
            for i in range(math.floor(-max(ys) / CELL), math.floor(-min(ys) / CELL) + 1):
                for j in range(math.floor(-max(xs) / CELL), math.floor(-min(xs) / CELL) + 1):
                    tiles.setdefault(f"{i}|{j}", []).append(len(rings_out) - 1)
    date = datetime.date.today().isoformat()
    with gzip.open(dst, "wt", encoding="utf-8") as fh:
        json.dump({"date": date, "cell": CELL, "s": sites, "r": rings_out, "t": tiles}, fh, ensure_ascii=False, separators=(",", ":"))
    print(f"ploch {len(feats)} z {len(ids)}, území {len(sites)}, dlaždic {len(tiles)} → {dst}", file=sys.stderr)


if __name__ == "__main__":
    main(sys.argv[1])
