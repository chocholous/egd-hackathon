// @ts-nocheck
/* eslint-disable */
// GENEROVÁNO z ../../../../eru.js (snapshot spfx/snapshot-root-20261126-172259) skriptem port.py — přegeneruj, neupravuj ručně.
// Registr ERÚ: licencované fotovoltaiky podle parcel (index z eru/eru_index.py, aktualizace měsíčně podle TEZ).
// Ke snímku najde parcely v jeho výřezu (RÚIAN), spáruje je s indexem a vrátí obrysy parcel s výrobnami.
// Malé výrobny bez licence (do 50 kW, hlavně domácnosti po roce 2016) v registru nejsou.
import { fetchNet, fetchCached, NET } from "./net";

const PARCEL_URL = "https://ags.cuzk.gov.cz/arcgis/rest/services/RUIAN/MapServer/5/query";
const SRS = "5514";
let indexUrl = "eru/eru-fve.json.gz", indexP = null;
export function configureEru(url) { indexUrl = url; indexP = null; }

// Index { tez, p: { "kú|s|kmen/pod": [[kW, rok, licence, výrobna], ...] } }, jednou za běh appky
export function eruIndex() {
  indexP ||= fetchCached(indexUrl, { ms: NET.IMAGE_MS }).then(async (r) => {
    if (!r.ok) throw new Error(`index ERÚ: HTTP ${r.status}`);
    return JSON.parse(await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).text());
  }).catch((e) => { indexP = null; throw e; });
  return indexP;
}
const keyOf = (a) => `${a.katastralniuzemi}|${a.druhcislovanikod === 1 ? "s" : "p"}|${a.kmenovecislo}${a.poddelenicisla ? "/" + a.poddelenicisla : ""}`;

// Normalizace textu pro párování názvů provozoven s adresou (bez diakritiky, malá písmena)
const fold = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
// Název provozovny ERÚ odpovídá adrese: obsahuje číslo popisné/orientační a ulici (bez ulice: část obce / obec).
function nameMatches(name, a) {
  const n = fold(name), nums = new Set(n.match(/\d+/g) || []);
  if (!(a.cp && nums.has(String(a.cp))) && !(a.co && nums.has(String(parseInt(a.co, 10))))) return false;
  const place = a.ulice || a.cast || a.obec;
  return !!place && fold(place).split(/\s+/).filter((w) => w.length > 2).every((w) => n.includes(w));
}

// bbox = [minx, miny, maxx, maxy] v S-JTSK; ctx = { own, building, ku, address: { ulice, cp, co, cast, obec } } z RÚIAN.
// Vrátí { tez, hits: [{ key, label, rel, ring (0..1 snímku), plants: [{ kw, year, lic, premise, name? }] }] }.
// rel: "pozemek" = parcela, na kterou adresa ukazuje; "budova" = identifikační parcela budovy adresy;
//      "adresa" = název provozovny obsahuje ulici a číslo adresy (parcela nesedí, např. přečíslování);
//      "vedle" = jiná parcela ve výřezu snímku; "vyrez" = výřez bez pozemku (režim okolí).
export async function eruInBox(bbox, ctx = {}) {
  const [minx, miny, maxx, maxy] = bbox;
  const idx = await eruIndex();
  const p = new URLSearchParams({ geometry: [minx, miny, maxx, maxy].join(","), geometryType: "esriGeometryEnvelope", inSR: SRS, outSR: SRS,
    spatialRel: "esriSpatialRelIntersects", outFields: "objectid,katastralniuzemi,druhcislovanikod,kmenovecislo,poddelenicisla", returnGeometry: "false", f: "json" });
  const j = await (await fetchNet(`${PARCEL_URL}?${p}`)).json();
  if (j.error) throw new Error("Parcely se nepodařilo načíst z RÚIAN (ČÚZK).");
  const found = (j.features || []).map((f) => ({ id: f.attributes.objectid, a: f.attributes, plants: idx.p[keyOf(f.attributes)] })).filter((x) => x.plants);
  const rel = (k) => (k === ctx.own ? "pozemek" : k === ctx.building ? "budova" : ctx.own || ctx.building ? "vedle" : "vyrez");
  // podle názvu provozovny v katastrálním území adresy
  const seen = new Set(found.flatMap((x) => x.plants.map((p) => p[3])));
  const byName = ctx.ku && ctx.address ? (idx.n?.[ctx.ku] || []).filter(([name, , , , premise]) => !seen.has(premise) && nameMatches(name, ctx.address)) : [];
  const nameHits = byName.map(([name, kw, year, lic, premise]) => ({ key: "adresa:" + premise, label: name, rel: "adresa", ring: [], plants: [{ kw, year, lic, premise, name }] }));
  if (!found.length) return { tez: idx.tez, hits: nameHits };
  // obrysy jen u parcel s výrobnou (druhý dotaz – většina snímků žádnou nemá)
  const g = new URLSearchParams({ objectIds: found.map((x) => x.id).join(","), outSR: SRS,
    outFields: "katastralniuzemi,druhcislovanikod,kmenovecislo,poddelenicisla", returnGeometry: "true", f: "json" });
  const gj = await (await fetchNet(`${PARCEL_URL}?${g}`)).json();
  const rings = new Map((gj.features || []).map((f) => [keyOf(f.attributes), f.geometry?.rings?.reduce((a, b) => (b.length > a.length ? b : a))]));
  const W = maxx - minx, H = maxy - miny;
  return {
    tez: idx.tez,
    hits: [...found.map((x) => ({
      key: keyOf(x.a), rel: rel(keyOf(x.a)),
      label: `${x.a.druhcislovanikod === 1 ? "st. " : ""}${x.a.kmenovecislo}${x.a.poddelenicisla ? "/" + x.a.poddelenicisla : ""}`,
      ring: (rings.get(keyOf(x.a)) || []).map(([px, py]) => [(px - minx) / W, (maxy - py) / H]),
      plants: x.plants.map(([kw, year, lic, premise]) => ({ kw, year, lic, premise })),
    })), ...nameHits].sort((a, b) => ["pozemek", "budova", "adresa", "vyrez", "vedle"].indexOf(a.rel) - ["pozemek", "budova", "adresa", "vyrez", "vedle"].indexOf(b.rel)),
  };
}
