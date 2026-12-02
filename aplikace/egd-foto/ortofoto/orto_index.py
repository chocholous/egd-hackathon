#!/usr/bin/env python3
"""Index mapových listů ortofota ČÚZK (Metadata/MapServer/12) – datum snímku a velikost pixelu pro každé místo.

Listy SM5 tvoří pravidelnou síť 2 500 × 2 000 m v S-JTSK, takže stačí mřížka bez obrysů.
Výstup (JSON): { "date", "updated" (nejnovější list, ms), "x0", "y0", "w", "h", "nx", "ny",
                 "names": [SM5 po buňkách, "" = mimo], "d": [index do "dates"], "dates": [ms], "px": [index do "pixels"], "pixels": [m] }
Buňka: i = floor((y - y0) / h), j = floor((x - x0) / w).

Použití: python3 ortofoto/orto_index.py ortofoto/orto-listy.json.gz
"""
import datetime, gzip, json, sys, urllib.parse, urllib.request

URL = "https://ags.cuzk.gov.cz/arcgis/rest/services/Metadata/MapServer/12/query"
W, H = 2500, 2000    # rozměr listu SM5 (m) – ověřeno na geometrii vrstvy
PAGE = 2000          # maxRecordCount služby


def get(params):
    q = urllib.parse.urlencode({"f": "json", **params}).encode()
    with urllib.request.urlopen(URL, data=q, timeout=300) as r:
        j = json.load(r)
    if "error" in j:
        raise RuntimeError(j["error"])
    return j


def main(dst):
    n = get({"where": "1=1", "returnCountOnly": "true"})["count"]
    feats = []
    for off in range(0, n, PAGE):
        feats += get({"where": "1=1", "outFields": "SM5,DATUM_AKTUALIZACE,VELIKOST_PIXELU_M", "outSR": 5514, "returnGeometry": "true",
                      "geometryPrecision": 0, "orderByFields": "OBJECTID", "resultOffset": off, "resultRecordCount": PAGE})["features"]
    cells = []
    for f in feats:
        xs = [p[0] for r in f["geometry"]["rings"] for p in r]; ys = [p[1] for r in f["geometry"]["rings"] for p in r]
        assert round(max(xs) - min(xs)) == W and round(max(ys) - min(ys)) == H, (f["attributes"], max(xs) - min(xs), max(ys) - min(ys))
        a = f["attributes"]
        cells.append((min(xs), min(ys), a["SM5"], a["DATUM_AKTUALIZACE"], float(a["VELIKOST_PIXELU_M"])))
    x0, y0 = min(c[0] for c in cells), min(c[1] for c in cells)
    nx, ny = round((max(c[0] for c in cells) - x0) / W) + 1, round((max(c[1] for c in cells) - y0) / H) + 1
    names, d, px = [""] * (nx * ny), [-1] * (nx * ny), [-1] * (nx * ny)
    dates = sorted({c[3] for c in cells}); pixels = sorted({c[4] for c in cells})
    for x, y, name, dt, p in cells:
        k = round((y - y0) / H) * nx + round((x - x0) / W)
        assert not names[k], name
        names[k], d[k], px[k] = name, dates.index(dt), pixels.index(p)
    out = {"date": datetime.date.today().isoformat(), "updated": max(dates), "x0": x0, "y0": y0, "w": W, "h": H, "nx": nx, "ny": ny,
           "names": names, "d": d, "dates": dates, "px": px, "pixels": pixels}
    with gzip.open(dst, "wt", encoding="utf-8") as fh:
        json.dump(out, fh, separators=(",", ":"))
    print(f"listů {len(cells)} z {n}, mřížka {nx}×{ny}, dat snímků {len(dates)}, pixelů {pixels} → {dst}", file=sys.stderr)


if __name__ == "__main__":
    main(sys.argv[1])
