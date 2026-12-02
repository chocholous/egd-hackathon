#!/usr/bin/env python3
"""Index fotovoltaik zakreslených v OpenStreetMap pro appku (osm.js) – celé Česko jako jeden soubor.

Vstup (jedno z):
  • extrakt Geofabrik (doporučeno, denně aktualizovaný, bez limitů Overpass), filtr a export osmium:
      curl -L -o cz.osm.pbf https://download.geofabrik.de/europe/czech-republic-latest.osm.pbf
      osmium tags-filter cz.osm.pbf nwr/generator:source=solar nwr/plant:source=solar -O -o solar.osm.pbf
      osmium export solar.osm.pbf -f geojsonseq -u type_id -O -o solar.geojsonseq
    datum stavu: osmium fileinfo -g header.option.osmosis_replication_timestamp cz.osm.pbf → --date
  • export Overpass (query.overpassql, out tags geom) jako .json
Výstup (JSON, gzip): { "date": "RRRR-MM-DD", "cell": CELL, "t": { "i|j": [[ "way/123", {tagy}, [lon, lat, …]], …] } }
i = floor(lat / CELL), j = floor(lon / CELL); objekt jde do všech dlaždic pod svým obdélníkem (velký solární park i bez vrcholu ve výřezu).
Do indexu jdou jen tagy, které appka ukazuje (KEEP). Data © přispěvatelé OpenStreetMap, licence ODbL.

Použití: python3 osm/osm_index.py <solar.geojsonseq | overpass.json> osm/osm-solar.json.gz [--date RRRR-MM-DD]
"""
import gzip, json, math, sys

CELL = 0.01          # velikost dlaždice ve stupních (~1,1 × 0,7 km)
DIGITS = 6           # zaokrouhlení souřadnic (~0,1 m)
KEEP = ["power", "generator:source", "plant:source", "generator:method", "plant:method", "generator:output:electricity",
        "plant:output:electricity", "location", "generator:place", "generator:solar:tracking", "start_date", "operator", "name"]


def coords(e):
    if e["type"] == "node":
        return [(e["lon"], e["lat"])]
    if e["type"] == "way":
        return [(p["lon"], p["lat"]) for p in e.get("geometry", [])]
    # relace: vnější obrys = nejdelší člen
    outer = [m for m in e.get("members", []) if m.get("geometry") and m.get("role", "outer") in ("outer", "")]
    best = max(outer, key=lambda m: len(m["geometry"]), default=None)
    return [(p["lon"], p["lat"]) for p in best["geometry"]] if best else []


def geojsonseq(src):
    """osmium export -u type_id → prvky ve tvaru Overpass (jen objekty se solárním tagem, ne jejich uzly)."""
    for line in open(src):
        f = json.loads(line.lstrip("\x1e"))
        tags = f.get("properties") or {}
        if tags.get("generator:source") != "solar" and tags.get("plant:source") != "solar":
            continue
        g, k, num = f["geometry"], f["id"][0], int(f["id"][1:])
        if k == "w" and g["coordinates"][0] == g["coordinates"][-1]:
            continue   # uzavřená cesta: osmium ji vydá i jako plochu „a“, bereme tu
        # plocha „a“: sudé číslo = cesta id/2, liché = relace (id-1)/2 (kódování osmium)
        typ, num = ("way", num // 2) if k == "a" and num % 2 == 0 else ("relation", (num - 1) // 2) if k == "a" else ({"n": "node", "w": "way", "r": "relation"}[k], num)
        ring = g["coordinates"] if g["type"] in ("Point",) else (g["coordinates"][0] if g["type"] == "Polygon" else
               max((p[0] for p in g["coordinates"]), key=len) if g["type"] == "MultiPolygon" else g["coordinates"])
        pts = [ring] if g["type"] == "Point" else ring
        yield {"type": typ, "id": num, "tags": tags, "pts": [(p[0], p[1]) for p in pts]}


def main(src, dst, date=""):
    if src.endswith(".geojsonseq"):
        elements = list(geojsonseq(src))
    else:
        raw = json.load(open(src))
        elements, date = raw["elements"], date or (raw.get("osm3s", {}).get("timestamp_osm_base") or "")[:10]
    tiles, n = {}, 0
    for e in elements:
        pts = e.get("pts") or coords(e)
        if not pts:
            continue
        tags = {k: e["tags"][k] for k in KEEP if k in e.get("tags", {})}
        flat = [round(v, DIGITS) for p in pts for v in p]
        item = [f'{e["type"]}/{e["id"]}', tags, flat]
        lons, lats = [p[0] for p in pts], [p[1] for p in pts]
        cells = [(i, j) for i in range(math.floor(min(lats) / CELL), math.floor(max(lats) / CELL) + 1)
                 for j in range(math.floor(min(lons) / CELL), math.floor(max(lons) / CELL) + 1)]
        for i, j in cells:
            tiles.setdefault(f"{i}|{j}", []).append(item)
        n += 1
    with gzip.open(dst, "wt", encoding="utf-8") as f:
        json.dump({"date": date, "cell": CELL, "t": tiles}, f, ensure_ascii=False, separators=(",", ":"))
    print(f"objektů {n}, dlaždic {len(tiles)}, stav {date} → {dst}", file=sys.stderr)


if __name__ == "__main__":
    a = sys.argv[1:]
    main(a[0], a[1], a[a.index("--date") + 1] if "--date" in a else "")
