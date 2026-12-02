// @ts-nocheck
/* eslint-disable */
// GENEROVÁNO z ../../../../osm.js (snapshot spfx/snapshot-root-20261126-172259) skriptem port.py — přegeneruj, neupravuj ručně.
// Fotovoltaiky zakreslené v OpenStreetMap (generator:source=solar, plant:source=solar) z předpočítaného indexu
// (osm/osm_index.py z exportu Overpass). Veřejný Overpass na živé dotazy nestačí: 35 s na odpověď, pak 502/429.
// Index: { date, cell, t: { "i|j": [[id, {tagy}, [lon, lat, lon, lat, …]], …] } }, i = floor(lat/cell), j = floor(lon/cell).
import { fetchGzJson } from "./net";
import { toWgs, fromWgs } from "./krovak"; // převod souřadnic lokálně (dříve GeometryServer ČÚZK)

let indexUrl = "osm/osm-solar.json.gz", indexP = null;
export function configureOsm(url) { indexUrl = url; indexP = null; }

export function osmIndex() {
  indexP ||= fetchGzJson(indexUrl, "index OSM").catch((e) => { indexP = null; throw e; });
  return indexP;
}

// bbox = [minx, miny, maxx, maxy] v S-JTSK → { date, items: [{ id, tags, ring (0..1 snímku), point }] }
export async function osmInBox(bbox) {
  const [minx, miny, maxx, maxy] = bbox;
  const idx = await osmIndex();
  const corners = [[minx, miny], [maxx, maxy], [minx, maxy], [maxx, miny]].map(([x, y]) => toWgs(x, y));
  const lons = corners.map((c) => c[0]), lats = corners.map((c) => c[1]);
  const w = Math.min(...lons), e = Math.max(...lons), s = Math.min(...lats), n = Math.max(...lats), c = idx.cell;
  const found = new Map();
  for (let i = Math.floor(s / c); i <= Math.floor(n / c); i++) for (let j = Math.floor(w / c); j <= Math.floor(e / c); j++) {
    for (const [id, tags, flat] of idx.t[`${i}|${j}`] || []) {
      if (found.has(id)) continue;
      // obdélník objektu se překrývá s výřezem (i park, který výřez celý obklopuje)
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (let k = 0; k < flat.length; k += 2) { x0 = Math.min(x0, flat[k]); x1 = Math.max(x1, flat[k]); y0 = Math.min(y0, flat[k + 1]); y1 = Math.max(y1, flat[k + 1]); }
      if (x0 <= e && x1 >= w && y0 <= n && y1 >= s) found.set(id, { id, tags, flat });
    }
  }
  if (!found.size) return { date: idx.date, items: [] };
  const list = [...found.values()];
  const W = maxx - minx, H = maxy - miny;
  return { date: idx.date, items: list.map((x) => ({ id: x.id, tags: x.tags, point: x.flat.length === 2,
    ring: Array.from({ length: x.flat.length / 2 }, (_, k) => fromWgs(x.flat[2 * k], x.flat[2 * k + 1])).map(([px, py]) => [(px - minx) / W, (maxy - py) / H]) })) };
}
