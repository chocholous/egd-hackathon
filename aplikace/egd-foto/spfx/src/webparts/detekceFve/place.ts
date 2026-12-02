// @ts-nocheck
/* eslint-disable */
// GENEROVÁNO z ../../../../place.js (snapshot spfx/snapshot-root-20261126-172259) skriptem port.py — přegeneruj, neupravuj ručně.
// Informace o místě z otevřených dat: RÚIAN (adresní místo, budova, parcela) a památková ochrana (NPÚ).
// Co jde stáhnout celé, je předpočítané v souborech appky: číselníky a názvy RÚIAN (ruian/ruian_meta.py),
// plochy památkové ochrany (npu/npu_index.py). Živě jen atributy konkrétní adresy, budovy a parcely.
// Běží souběžně s modely; výpadek zdroje = prázdná sekce s chybou (OSM a ERÚ mají vlastní moduly osm.js, eru.js).
import { fetchNet, fetchCached, NET } from "./net";

const RUIAN_URL = "https://ags.cuzk.gov.cz/arcgis/rest/services/RUIAN/MapServer";
const LAYER = { adresa: 1, ulice: 4, budova: 3, parcela: 5, ku: 7, cast: 11, obec: 12 };
const SRS = "5514";
const ADDRESS_NEAR_M = 10;     // adresní místo hledáme do této vzdálenosti od bodu z geokodéru
const BUILDING_NEAR_M = 30;    // budova, když adresní místo nemá vazbu na stavební objekt
// technická pole RÚIAN, která uživateli nic neřeknou (do exportu jdou ostatní)
const SKIP = new Set(["objectid", "shape", "st_area(shape)", "st_length(shape)", "idtransakce", "globalniidnavrhuzmeny", "nespravny", "platido", "rizeniid", "zdroj", "vo_kod"]);
const DATE_FIELDS = new Set(["platiod", "dokonceni", "datumvzniku"]);
const MEASURE = /vymer|plocha|prostor|pocet|podlah/; // pole s měřením (formát s oddělovači tisíců)

// ---------- předpočítané soubory (jednou za běh appky) ----------
let metaUrl = "ruian/ruian-meta.json.gz", npuUrl = "npu/npu-ochrana.json.gz", natUrl = "ruian/priroda.json.gz", metaP = null, npuP = null, natP = null;
export function configurePlace({ meta, npu, nature }) { if (meta) metaUrl = meta; if (npu) npuUrl = npu; if (nature) natUrl = nature; metaP = npuP = natP = null; }
const gz = (url, what) => fetchCached(url, { ms: NET.IMAGE_MS }).then(async (r) => {
  if (!r.ok) throw new Error(`${what}: HTTP ${r.status}`);
  return JSON.parse(await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).text());
});
// { fields: { vrstva: { pole: [alias, {kód: text}] } }, names: { ulice|ku|cast|obec: {kód: název} } }
export function ruianMeta() { metaP ||= gz(metaUrl, "číselníky RÚIAN").catch((e) => { metaP = null; throw e; }); return metaP; }
// { s: [[druh, název, předpis, odkaz]], r: [[i do s, [x, y, …]]], t: { "i|j": [i do r] }, cell }
export function npuIndex() { npuP ||= gz(npuUrl, "index památkové ochrany").catch((e) => { npuP = null; throw e; }); return npuP; }
// ochrana přírody (ruian/priroda_index.py): NP, CHKO a zóny, rezervace, památky, Natura 2000
export function natureIndex() { natP ||= gz(natUrl, "index ochrany přírody").catch((e) => { natP = null; throw e; }); return natP; }
async function layerMeta(id) {
  const f = (await ruianMeta()).fields[id] || {};
  return Object.fromEntries(Object.entries(f).map(([k, [alias, codes]]) => [k, { alias, codes }]));
}
async function query(layer, params) {
  const p = new URLSearchParams({ outFields: "*", returnGeometry: "false", outSR: SRS, f: "json", ...params });
  const j = await (await fetchNet(`${RUIAN_URL}/${layer}/query?${p}`)).json();
  if (j.error) throw new Error(`RÚIAN vrstva ${layer}: ${j.error.message || "chyba"}`);
  return j.features || [];
}
const near = (x, y, m) => ({ geometry: `${x},${y}`, geometryType: "esriGeometryPoint", inSR: SRS, spatialRel: "esriSpatialRelIntersects", ...(m ? { distance: String(m), units: "esriSRUnit_Meter" } : {}) });
const nearest = (fs, x, y) => fs.sort((a, b) => d2(a, x, y) - d2(b, x, y))[0];
function d2(f, x, y) {
  const g = f.geometry; if (!g) return 0;
  const [px, py] = g.x != null ? [g.x, g.y] : g.rings[0].reduce((s, [a, b], _, r) => [s[0] + a / r.length, s[1] + b / r.length], [0, 0]);
  return (px - x) ** 2 + (py - y) ** 2;
}
const fmtVal = (name, v, codes) => {
  if (v == null || v === "") return "";
  if (codes && codes[v] != null) return codes[v];
  if (DATE_FIELDS.has(name) && typeof v === "number") return new Date(v).toLocaleDateString("cs-CZ");
  if (typeof v === "number" && MEASURE.test(name)) return v.toLocaleString("cs-CZ"); // kódy, PSČ a ID bez oddělovačů
  return String(v);
};
// hodnota do exportu: číselník → text, datum → RRRR-MM-DD, číslo bez oddělovačů
const csvVal = (name, v, codes) => (codes && codes[v] != null ? codes[v] : DATE_FIELDS.has(name) && typeof v === "number" ? new Date(v).toISOString().slice(0, 10) : v);
// atributy → [{ key, label, value, raw, csv }] v pořadí vrstvy, bez technických polí
async function rows(layer, attrs) {
  if (!attrs) return [];
  const m = await layerMeta(layer);
  return Object.entries(attrs).filter(([k, v]) => !SKIP.has(k) && v != null && v !== "")
    .map(([k, v]) => ({ key: k, label: m[k]?.alias || k, value: fmtVal(k, v, m[k]?.codes), raw: v, csv: csvVal(k, v, m[k]?.codes) }));
}
const nameOf = async (kind, kod) => (kod ? (await ruianMeta()).names[kind]?.[kod] || "" : "");

// ---------- hlavní funkce ----------
// snap: { x, y (bod adresy, S-JTSK) }. Vrátí { address, building, parcel, protection, errors }.
export async function placeInfo(snap) {
  const out = { address: null, building: null, parcel: null, protection: null, nature: null, errors: {} };
  const err = (k) => (e) => { out.errors[k] = e?.message || String(e); return null; };
  const ruian = (async () => {
    const am = nearest(await query(LAYER.adresa, { ...near(snap.x, snap.y, ADDRESS_NEAR_M), returnGeometry: "true" }), snap.x, snap.y);
    const amA = am?.attributes;
    let bud = amA?.stavebniobjekt ? (await query(LAYER.budova, { where: `kod=${amA.stavebniobjekt}`, returnGeometry: "true" }))[0] : null;
    if (!bud) bud = nearest(await query(LAYER.budova, { ...near(snap.x, snap.y, BUILDING_NEAR_M), returnGeometry: "true" }), snap.x, snap.y);
    const bA = bud?.attributes;
    let par = bA?.identifikacniparcela ? (await query(LAYER.parcela, { where: `id=${bA.identifikacniparcela}` }))[0] : null;
    if (!par) par = (await query(LAYER.parcela, near(snap.x, snap.y)))[0];
    const pA = par?.attributes;
    const [ulice, cast, ku] = await Promise.all([nameOf("ulice", amA?.ulice), nameOf("cast", bA?.castobce), nameOf("ku", pA?.katastralniuzemi)]);
    if (amA) out.address = { text: amA.adresa || "", ulice, cp: amA.cislodomovni, co: amA.cisloorientacni ? `${amA.cisloorientacni}${amA.cisloorientacnipismeno || ""}` : "", kod: amA.kod,
      rows: (await rows(LAYER.adresa, amA)).map((r) => (r.key === "ulice" && ulice ? { ...r, value: ulice, csv: ulice } : r)) };
    if (bA) {
      const center = bud.geometry?.rings ? bud.geometry.rings[0].reduce((s, [a, b], _, r) => [s[0] + a / r.length, s[1] + b / r.length], [0, 0]) : null;
      out.building = { attrs: bA, center, rows: (await rows(LAYER.budova, bA)).map((r) => (r.key === "castobce" && cast ? { ...r, value: cast, csv: cast } : r)) };
    }
    if (pA) out.parcel = { attrs: pA, kuName: ku, key: `${pA.katastralniuzemi}|${pA.druhcislovanikod === 1 ? "s" : "p"}|${pA.kmenovecislo}${pA.poddelenicisla ? "/" + pA.poddelenicisla : ""}`,
      rows: (await rows(LAYER.parcela, pA)).map((r) => (r.key === "katastralniuzemi" && ku ? { ...r, value: `${ku} (${r.raw})`, csv: `${ku} (${r.raw})` } : r)) };
  })().catch(err("ruian"));
  await ruian;
  const [px, py] = out.building?.center || [snap.x, snap.y];
  out.protection = await protection(px, py).catch(err("npu"));
  out.nature = await nature(px, py).catch(err("priroda"));
  return out;
}

// ---------- památková ochrana (NPÚ, INSPIRE ProtectedSites) z předpočítaného indexu ----------
const PROT_KIND = { monument: "Kulturní památka", settlement: "Památková rezervace nebo zóna", cultural: "Světové dědictví UNESCO",
  np: "Národní park", chko: "CHKO", "chko-zona": "Zóna CHKO", npr: "Národní přírodní rezervace", npp: "Národní přírodní památka",
  pr: "Přírodní rezervace", pp: "Přírodní památka", evl: "Natura 2000 – evropsky významná lokalita", po: "Natura 2000 – ptačí oblast" };
export const NATURE = new Set(["np", "chko", "chko-zona", "npr", "npp", "pr", "pp", "evl", "po"]);
function inRing(x, y, f) {
  let inside = false;
  for (let i = 0, j = f.length - 2; i < f.length; j = i, i += 2) {
    if ((f[i + 1] > y) !== (f[j + 1] > y) && x < ((f[j] - f[i]) * (y - f[i + 1])) / (f[j + 1] - f[i + 1]) + f[i]) inside = !inside;
  }
  return inside;
}
// r: [území, prstenec] (NPÚ) nebo [území, [prstence…]] (příroda: sudé-liché přes všechny = i díry a enklávy)
function hits(idx, x, y) {
  const seen = new Set(), out = [];
  for (const ri of idx.t[`${Math.floor(-y / idx.cell)}|${Math.floor(-x / idx.cell)}`] || []) {
    const [si, geo] = idx.r[ri];
    if (seen.has(si)) continue;
    const inside = Array.isArray(geo[0]) ? geo.reduce((c, ring) => c !== inRing(x, y, ring), false) : inRing(x, y, geo);
    if (!inside) continue;
    seen.add(si);
    const [kind, name, doc, url] = idx.s[si];
    out.push({ kind, kindText: PROT_KIND[kind] || kind, name, doc, url });
  }
  return out;
}
async function protection(x, y) { return hits(await npuIndex(), x, y); }
async function nature(x, y) { return hits(await natureIndex(), x, y); }
