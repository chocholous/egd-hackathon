// @ts-nocheck
/* eslint-disable */
// GENEROVÁNO z ../../../../ortofoto.js (snapshot spfx/snapshot-root-20261126-172259) skriptem port.py — přegeneruj, neupravuj ručně.
// Adresa -> letecký snímek. Geokódování a obrysy: RÚIAN (ČÚZK). Snímek: Praha = ortofoto IPR Praha (10 cm),
// jinde ortofoto ČÚZK. Obojí je klasické ortofoto (vysoké domy se naklánějí) → oprava podle výšek budov (truortho.js).
// (IPR má veřejně pravé ortofoto jen „TrueOrto 2012 – střed města“ v ort/ortofotomapa_archiv – příliš staré.)
// Vše v nativním S-JTSK (EPSG:5514, metry; x = východ, y = sever, obojí záporné): bez převodu
// souřadnic, který by mezi obrysem a snímkem mohl vnést posun. Všechny služby posílají CORS hlavičky.
import { trueOrtho, heightAboveGround } from "./truortho";
import { fetchNet, fetchGzJson, NET } from "./net";

const GEOCODER = "https://ags.cuzk.gov.cz/arcgis/rest/services/RUIAN/Vyhledavaci_sluzba_nad_daty_RUIAN/MapServer/exts/GeocodeSOE";
const GEOCODE_URL = GEOCODER + "/tables/1/findAddressCandidates";
const SUGGEST_MAX = 6;               // počet návrhů v našeptávači
const WMS_URL = "https://ags.cuzk.gov.cz/arcgis1/services/ORTOFOTO/MapServer/WMSServer";
const IPR_URL = "https://gs-pub.praha.eu/imgs/rest/services/ort/letecke_snimkovani/ImageServer/exportImage";
// IPR: rozsah služby (z ImageServer?f=json) – je to obdélník, proto ještě kontrola „Praha“ v adrese
const IPR_EXTENT = { xmin: -762500, ymin: -1064000, xmax: -715000, ymax: -1028000 };
// RÚIAN (ČÚZK) – polygony: vrstva 3 = stavební objekt (budova), 5 = parcela.
// Metadata ortofota ČÚZK: vrstva 12 = mapové listy s datem aktualizace (DATUM_AKTUALIZACE, ms)
const ORTO_META_URL = "https://ags.cuzk.gov.cz/arcgis/rest/services/Metadata/MapServer/12/query";
const RUIAN_URL = "https://ags.cuzk.gov.cz/arcgis/rest/services/RUIAN/MapServer";
const LAYER = { budova: 3, parcela: 5 };
const SRS = "5514";            // S-JTSK / Křovák East North
const SRC = {
  cuzk: { maxPx: 4096, gsd: 0.15, attribution: "© ČÚZK – ortofoto (otevřená data)" },       // WMS MaxWidth z GetCapabilities
  ipr: { maxPx: 4100, gsd: 0.10, attribution: "© IPR Praha – ortofoto 2024" },             // ImageServer maxImageHeight
};
export const DEFAULT_SIZE_M = 250;
export const ROI_MARGIN_M = 10;      // okraj kolem parcely/budovy na snímku (kontext pro modely), m
const NEAREST_BUILDING_M = 30;       // když adresní bod neleží v budově, hledej nejbližší do této vzdálenosti
const SURROUND_M = 2;                // okolí = pás této šířky kolem pozemku (bez pozemku kolem budovy), m
const GEOM_URL = "https://ags.cuzk.gov.cz/arcgis/rest/services/Utilities/Geometry/GeometryServer";
const TRUE_PAD_M = 15;               // navíc stažený okraj pro opravu náklonu (střechy se berou až o v·h vedle)
export const ATTRIBUTION = SRC.cuzk.attribution;

// Kdy ČÚZK naposledy aktualizoval ortofoto (nejnovější list v ČR, ms). Zjišťuje se jednou za běh appky;
// uložená kontrola starší než toto datum se stáhne znovu. Při výpadku 0 = uložené kontroly platí.
let orthoUpdatedP = null;
export function orthoUpdated() {
  orthoUpdatedP ||= fetchNet(`${ORTO_META_URL}?${new URLSearchParams({ where: "1=1", f: "json",
    outStatistics: JSON.stringify([{ statisticType: "max", onStatisticField: "DATUM_AKTUALIZACE", outStatisticFieldName: "m" }]) })}`)
    .then((r) => r.json()).then((j) => +j.features?.[0]?.attributes?.m || 0).catch(() => 0);
  return orthoUpdatedP;
}
// Mapové listy SM5 (ortofoto/orto_index.py): datum snímku a velikost pixelu v každém místě, lokálně.
let sheetsUrl = "ortofoto/orto-listy.json.gz", sheetsP = null;
export function configureOrtho({ sheets }) { if (sheets) sheetsUrl = sheets; sheetsP = null; }
export function orthoSheets() { sheetsP ||= fetchGzJson(sheetsUrl, "mapové listy ortofota").catch((e) => { sheetsP = null; throw e; }); return sheetsP; }
// { name: "AS00", date: ms, px: m } | null (mimo listy nebo index nedostupný)
export async function sheetAt(x, y) {
  if (x == null) return null;
  const g = await orthoSheets().catch(() => null); if (!g) return null;
  const i = Math.floor((y - g.y0) / g.h), j = Math.floor((x - g.x0) / g.w), k = i * g.nx + j;
  if (i < 0 || j < 0 || i >= g.ny || j >= g.nx || !g.names[k]) return null;
  return { name: g.names[k], date: g.dates[g.d[k]], px: g.pixels[g.px[k]] };
}
// Všechny listy, které výřez [minx, miny, maxx, maxy] zasahuje: [{ name, date, px, box }] (box = část výřezu v listu)
export async function sheetsIn(bbox) {
  const g = await orthoSheets().catch(() => null); if (!g || !bbox) return [];
  const [minx, miny, maxx, maxy] = bbox, out = [];
  for (let i = Math.floor((miny - g.y0) / g.h); i <= Math.floor((maxy - g.y0) / g.h); i++)
    for (let j = Math.floor((minx - g.x0) / g.w); j <= Math.floor((maxx - g.x0) / g.w); j++) {
      const k = i * g.nx + j; if (i < 0 || j < 0 || i >= g.ny || j >= g.nx || !g.names[k]) continue;
      const x0 = g.x0 + j * g.w, y0 = g.y0 + i * g.h;
      out.push({ name: g.names[k], date: g.dates[g.d[k]], px: g.pixels[g.px[k]], box: [Math.max(minx, x0), Math.max(miny, y0), Math.min(maxx, x0 + g.w), Math.min(maxy, y0 + g.h)] });
    }
  return out;
}
// Od kdy platí uložená kontrola: nejnovější list ve výřezu (lokální index). Když ČÚZK mezitím vydal novější snímky,
// než index zná (živé maximum > updated indexu), index je zastaralý → platí nejnovější list v ČR jako dřív.
export async function validFrom(snap) {
  const [live, g, ss] = await Promise.all([orthoUpdated(), orthoSheets().catch(() => null), snap.bbox ? sheetsIn(snap.bbox) : sheetAt(snap.x, snap.y).then((s) => (s ? [s] : []))]);
  return g && ss.length && live <= g.updated ? Math.max(...ss.map((s) => s.date)) : live;
}

// Našeptávač adres (RÚIAN): [{ text, magicKey }]. Funguje i bez diakritiky.
export async function suggest(text, signal) {
  const p = new URLSearchParams({ text, f: "json", maxSuggestions: String(SUGGEST_MAX) });
  const r = await fetchNet(`${GEOCODER}/suggest?${p}`, { signal });
  if (!r.ok) return [];
  const j = await r.json();
  return (j.suggestions || []).map((s) => ({ text: s.text, magicKey: s.magicKey }));
}

// magicKey z našeptávače = přesně vybraná adresa (bez hádání).
export async function geocode(query, magicKey) {
  // bez magicKey chceme 2 kandidáty: když jsou dva různé, adresa není jednoznačná (skóre je i tak 100)
  const p = new URLSearchParams({ SingleLine: query, f: "json", outSR: SRS, maxLocations: magicKey ? "1" : "2", ...(magicKey ? { magicKey } : {}) });
  const r = await fetchNet(`${magicKey ? GEOCODER + "/findAddressCandidates" : GEOCODE_URL}?${p}`);
  if (!r.ok) throw new Error("Vyhledání adresy se nezdařilo (chyba služby ČÚZK).");
  const j = await r.json();
  const c = j.candidates?.[0];
  if (!c) throw new Error("Adresa nebyla nalezena. Zkuste ji zadat včetně obce, např. „Pražská 1, Úvaly“.");
  const ambiguous = !magicKey && (j.candidates || []).filter((k) => k.address !== c.address).length > 0;
  return { name: c.address, x: c.location.x, y: c.location.y, score: c.score, ambiguous };
}

const inRing = ([x, y], ring) => {
  let ins = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins;
  }
  return ins;
};
// Bod uvnitř obrysu: těžiště, a když leží mimo (tvar L/U), střed nejdelší vodorovné úsečky přes něj.
function insidePoint(ring) {
  const c = ring.reduce((s, [x, y]) => [s[0] + x / ring.length, s[1] + y / ring.length], [0, 0]);
  if (inRing(c, ring)) return c;
  const xs = [];
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if ((yi > c[1]) !== (yj > c[1])) xs.push(xi + ((c[1] - yi) * (xj - xi)) / (yj - yi));
  }
  xs.sort((a, b) => a - b);
  let best = null;
  for (let k = 0; k + 1 < xs.length; k += 2) if (!best || xs[k + 1] - xs[k] > best[1] - best[0]) best = [xs[k], xs[k + 1]];
  return best ? [(best[0] + best[1]) / 2, c[1]] : c;
}

// Polygon (vnější obrys, [x,y] v S-JTSK) parcely nebo budovy v bodě adresy z RÚIAN; null když nic.
// Parcela: adresní bod často leží na chodníku/ulici → nejdřív najdi budovu adresy a vezmi parcelu pod ní.
async function ruianPolygon(kind, px, py, bud) {
  if (kind === "parcela") {
    if (bud === undefined) bud = await ruianPolygon("budova", px, py).catch(() => null);
    if (bud) [px, py] = insidePoint(bud.ring);
  }
  const q = async (extra) => {
    const p = new URLSearchParams({ geometry: `${px},${py}`, geometryType: "esriGeometryPoint", inSR: SRS, spatialRel: "esriSpatialRelIntersects", outFields: "*", returnGeometry: "true", outSR: SRS, f: "json", ...extra });
    const r = await fetchNet(`${RUIAN_URL}/${LAYER[kind]}/query?${p}`);
    if (!r.ok) throw new Error("Obrys se nepodařilo načíst z RÚIAN (ČÚZK).");
    const j = await r.json();
    if (j.error) throw new Error("Obrys se nepodařilo načíst z RÚIAN (ČÚZK).");
    return j.features || [];
  };
  let fs = await q({});
  if (!fs.length && kind === "budova") fs = await q({ distance: String(NEAREST_BUILDING_M), units: "esriSRUnit_Meter" });
  if (!fs.length) return null;
  const cen = (f) => { const r0 = f.geometry.rings[0]; return r0.reduce((s, [x, y]) => [s[0] + x / r0.length, s[1] + y / r0.length], [0, 0]); };
  const d2 = (f) => { const [x, y] = cen(f); return (x - px) ** 2 + (y - py) ** 2; };
  const f = fs.sort((a, b) => d2(a) - d2(b))[0];
  const ring = f.geometry.rings.reduce((a, b) => (b.length > a.length ? b : a)); // vnější obrys = nejdelší
  const a = f.attributes || {};
  const label = kind === "parcela"
    ? `parcela č. ${a.druhcislovanikod === 1 ? "st. " : ""}${a.cisloparcely ?? a.kmenovecislo ?? "?"}${a.vymeraparcely ? `, ${Math.round(a.vymeraparcely)} m²` : ""}`
    : `budova${a.cisladomovni ? ` č. ${a.cisladomovni}` : ""}`;
  // klíč parcely jako v indexu ERÚ: kú|s(stavební)/p|kmen[/pod]
  const key = kind === "parcela" ? `${a.katastralniuzemi}|${a.druhcislovanikod === 1 ? "s" : "p"}|${a.kmenovecislo}${a.poddelenicisla ? "/" + a.poddelenicisla : ""}` : "";
  return { ring, label, key };
}

const isPrague = (geo) => /\bPraha\b/.test(geo.name) && geo.x > IPR_EXTENT.xmin && geo.x < IPR_EXTENT.xmax && geo.y > IPR_EXTENT.ymin && geo.y < IPR_EXTENT.ymax;

async function fetchCanvas(src, minx, miny, maxx, maxy, wPx, hPx) {
  const bbox = [minx, miny, maxx, maxy].join(",");
  const url = src === "ipr"
    ? `${IPR_URL}?${new URLSearchParams({ bbox, bboxSR: SRS, imageSR: SRS, size: `${wPx},${hPx}`, format: "jpg", f: "image" })}`
    : `${WMS_URL}?${new URLSearchParams({ service: "WMS", version: "1.3.0", request: "GetMap", layers: "0", styles: "", crs: "EPSG:" + SRS, bbox, width: wPx, height: hPx, format: "image/jpeg" })}`;
  const r = await fetchNet(url, { ms: NET.IMAGE_MS });
  const ct = r.headers.get("content-type") || "";
  if (!r.ok || !ct.startsWith("image/")) throw new Error(src === "ipr" ? "Snímek se nepodařilo načíst ze serveru IPR Praha." : "Snímek se nepodařilo načíst ze serveru ČÚZK.");
  const bmp = await createImageBitmap(await r.blob());
  const c = document.createElement("canvas"); c.width = wPx; c.height = hPx;
  c.getContext("2d").drawImage(bmp, 0, 0, wPx, hPx);
  return c;
}

// Snímek výřezu [minx..maxx]×[miny..maxy] (S-JTSK). U ČÚZK stáhne větší okolí, opraví náklon budov a ořízne.
async function snapshotImage(src, minx, miny, maxx, maxy, step = () => {}, at = null) {
  const S = SRC[src], wM = maxx - minx, hM = maxy - miny;
  const pad = TRUE_PAD_M;
  const scale = Math.max(S.gsd, (wM + 2 * pad) / S.maxPx, (hM + 2 * pad) / S.maxPx);
  const padPx = Math.round(pad / scale);
  const wPx = Math.max(1, Math.round(wM / scale)), hPx = Math.max(1, Math.round(hM / scale));
  const bb = [minx - padPx * scale, maxy - (hPx + padPx) * scale, minx + (wPx + padPx) * scale, maxy + padPx * scale];
  step("image", "run");
  // výšky budov (DMP − DMR) souběžně se snímkem: jsou nejpomalejší částí kontroly
  const heightsP = heightAboveGround(...bb, wPx + 2 * padPx, hPx + 2 * padPx); heightsP.catch(() => {});
  let c = await fetchCanvas(src, ...bb, wPx + 2 * padPx, hPx + 2 * padPx);
  const rawP = new Promise((res) => c.toBlob(res, "image/jpeg", 0.9)); // surový snímek pro úložiště
  const crop = [padPx, padPx, wPx, hPx];
  step("image", "done", { preview: c, crop }); // průběžný náhled: surový snímek
  let fix = null, note = "", H = null;
  {
    step("fix", "run");
    try {
      // výřez přes listy snímkované v různé dny = různé lety s jiným úhlem pohledu → náklon odhadnout jen
      // z části se stejným datem jako adresa (kontrolovaná budova se narovná správně, zbytek přibližně)
      let region = null;
      if (src === "cuzk" && at) {
        const ss = await sheetsIn(bb), own = ss.find((s) => at[0] >= s.box[0] && at[0] <= s.box[2] && at[1] >= s.box[1] && at[1] <= s.box[3]);
        if (own && ss.some((s) => s.date !== own.date)) {
          const sx = c.width / (bb[2] - bb[0]), sy = c.height / (bb[3] - bb[1]);
          region = ss.filter((s) => s.date === own.date).map((s) => [Math.floor((s.box[0] - bb[0]) * sx), Math.floor((bb[3] - s.box[3]) * sy), Math.ceil((s.box[2] - bb[0]) * sx), Math.ceil((bb[3] - s.box[1]) * sy)]);
        }
      }
      const t = await trueOrtho(c, ...bb, heightsP, region);
      if (t) { c = t.canvas; fix = t.info; H = t.H; } else note = "Bez opravy náklonu (na snímku nejsou budovy).";
    } catch (e) { note = "Náklon budov se nepodařilo opravit: " + (e?.message || e); }
    step("fix", fix ? "done" : "skip", fix ? { ...fix, preview: c, crop } : null); // náhled: srovnaný snímek
  }
  // oříznout okraj a dopsat zdroj
  const out = document.createElement("canvas"); out.width = wPx; out.height = hPx;
  const g = out.getContext("2d");
  g.drawImage(c, padPx, padPx, wPx, hPx, 0, 0, wPx, hPx);
  const text = S.attribution.split(" – ")[0]; // jen „© ČÚZK“ / „© IPR Praha“; o opravě náklonu píšeme v Podrobnostech
  const fs = Math.max(9, Math.round(Math.max(wPx, hPx) / 110));
  g.font = `${fs}px system-ui, sans-serif`; g.textBaseline = "bottom";
  const tw = g.measureText(text).width;
  g.fillStyle = "rgba(0,0,0,.55)"; g.fillRect(wPx - tw - fs, hPx - fs * 1.8, tw + fs, fs * 1.8);
  g.fillStyle = "#fff"; g.fillText(text, wPx - tw - fs / 2, hPx - fs * 0.4);
  const blob = await new Promise((res) => out.toBlob(res, "image/jpeg", 0.92));
  // skutečný rozsah výřezu po zaokrouhlení na celé pixely (horní levý roh drží)
  return { blob, gsd: scale, maxx: minx + wPx * scale, miny: maxy - hPx * scale, fix, note, raw: await rawP, crop, H };
}

// Jeden snímek pro všechny tři oblasti: budova adresy, její pozemek a okolí = pás SURROUND_M kolem pozemku
// (bez pozemku kolem budovy; bez obou čtverec sizeM kolem adresy).
// Snímek pokryje sjednocení všech tří (rozlišení drží SRC.gsd, u velkých parcel ho omezí SRC.maxPx).
// zones: { budova, parcela, okoli } → { ring (0..1 snímku), label, key? } nebo null, když obrys v katastru není.
// roi / roiLabel / parcelKey = hlavní oblast (pozemek, jinak budova, jinak okolí) – pro dřívější použití.
// obrys rozšířený o m metrů (GeometryServer ČÚZK, buffer) – vnější obrys
async function bufferRing(ring, m) {
  const p = new URLSearchParams({ geometries: JSON.stringify({ geometryType: "esriGeometryPolygon", geometries: [{ rings: [ring] }] }), inSR: SRS, distances: String(m), unit: "9001", unionResults: "false", f: "json" });
  const j = await (await fetchNet(`${GEOM_URL}/buffer`, { init: { method: "POST", body: p } })).json();
  const rings = j.geometries?.[0]?.rings;
  if (!rings?.length) throw new Error("Okolí pozemku se nepodařilo vymezit.");
  return rings.reduce((a, b) => (b.length > a.length ? b : a));
}
export async function fetchZonesSnapshot(query, sizeM = DEFAULT_SIZE_M, opts = {}) {
  const step = opts.onStep || (() => {});
  step("geocode", "run");
  const geo = await geocode(query, opts.magicKey);
  const src = isPrague(geo) ? "ipr" : "cuzk";
  step("geocode", "done", { name: geo.name, src, ambiguous: geo.ambiguous });
  step("outline", "run");
  let note = "", outlineErr = false;
  const bud = await ruianPolygon("budova", geo.x, geo.y).catch(() => { outlineErr = true; return null; });
  const par = await ruianPolygon("parcela", geo.x, geo.y, bud).catch(() => { outlineErr = true; return null; });
  const h = Math.max(sizeM, 50) / 2, base = par || bud;
  const square = [[geo.x - h, geo.y - h], [geo.x + h, geo.y - h], [geo.x + h, geo.y + h], [geo.x - h, geo.y + h]];
  const around = base ? await bufferRing(base.ring, SURROUND_M).catch(() => null) : square;
  const found = { budova: bud, parcela: par };
  step("outline", bud || par ? "done" : "skip", bud || par ? { label: [par?.label, bud?.label].filter(Boolean).join(" · ") } : null);
  if (outlineErr) note = "Katastr ČÚZK neodpověděl, kontrolujeme jen okolí adresy.";
  else if (!bud && !par) note = "Budovu ani pozemek v místě adresy se nepodařilo najít, kontrolujeme jen okolí adresy.";
  else if (!bud) note = "Budovu v místě adresy se nepodařilo najít.";
  else if (!par) note = "Pozemek v místě adresy se nepodařilo najít, okolí počítáme kolem budovy.";
  if (base && !around) note = [note, "Okolí pozemku se nepodařilo vymezit (ČÚZK)."].filter(Boolean).join(" ");
  // výřez: sjednocení obrysů s okrajem ROI_MARGIN_M (hranice okolí pak není okraj snímku a je vidět)
  let [minx, maxx, miny, maxy] = [Infinity, -Infinity, Infinity, -Infinity];
  for (const ring of [bud?.ring, par?.ring, around]) if (ring) for (const [x, y] of ring) {
    minx = Math.min(minx, x - ROI_MARGIN_M); maxx = Math.max(maxx, x + ROI_MARGIN_M); miny = Math.min(miny, y - ROI_MARGIN_M); maxy = Math.max(maxy, y + ROI_MARGIN_M);
  }
  const rel = (ring, W, H) => ring.map(([x, y]) => [(x - minx) / W, (maxy - y) / H]);
  const main = par || bud;
  const roiPrev = rel(main ? main.ring : around, maxx - minx, maxy - miny);
  const im = await snapshotImage(src, minx, miny, maxx, maxy, (k, s, d) => step(k, s, d?.preview ? { ...d, roi: roiPrev } : d), [geo.x, geo.y]);
  const W = im.maxx - minx, H = maxy - im.miny;
  const zones = {
    budova: bud ? { ring: rel(bud.ring, W, H), label: bud.label } : null,
    parcela: par ? { ring: rel(par.ring, W, H), label: par.label, key: par.key } : null,
    okoli: around ? { ring: rel(around, W, H), label: base ? `${SURROUND_M} m kolem ${par ? "pozemku" : "budovy"}` : `okolí ${Math.round(2 * h)} × ${Math.round(2 * h)} m kolem adresy` } : null,
  };
  const name = src === "ipr" ? "ortofoto IPR Praha 2024" : "ortofoto ČÚZK";
  const source = im.fix ? `${name}, náklon budov opraven podle výšek (${im.fix.mPerM.toFixed(2).replace(".", ",")} m posunu na metr výšky)`
    : `${name} (bez opravy náklonu)`;
  const mainZone = zones.parcela || zones.budova || zones.okoli;
  const sheet = src === "ipr" ? null : await sheetAt(geo.x, geo.y);
  const sheets = src === "ipr" ? [] : (await sheetsIn([minx, im.miny, im.maxx, maxy])).map(({ box, ...s }) => s);
  return { sheet, sheets, blob: im.blob, gsd: im.gsd, ...geo, sizeM: Math.max(W, H), zones, roi: mainZone.ring, roiLabel: mainZone.label, parcelKey: par?.key || "",
    bbox: [minx, im.miny, im.maxx, maxy], note: [note, im.note].filter(Boolean).join(" "), source, fix: im.fix, src, raw: im.raw, rawCrop: im.crop, H: im.H, found: Object.keys(found).filter((k) => found[k]) };
}

// mode: "parcela" | "budova" | "okoli". Vrátí { blob, gsd, name, x, y, sizeM, roi, roiLabel, note, source, fix }.
// roi = obrys parcely/budovy v souřadnicích snímku 0..1 ([x,y], y shora); null u "okoli".
// source = popis snímku pro uživatele; fix = { mPerM, … } když byl opraven náklon budov.
// opts: { magicKey, onStep(krok, stav, data) } – kroky geocode | outline | image | fix, stavy run | done | skip.
export async function fetchSnapshot(query, sizeM = DEFAULT_SIZE_M, mode = "parcela", opts = {}) {
  const step = opts.onStep || (() => {});
  step("geocode", "run");
  const geo = await geocode(query, opts.magicKey);
  const src = isPrague(geo) ? "ipr" : "cuzk";
  step("geocode", "done", { name: geo.name, src, ambiguous: geo.ambiguous });
  let note = "", minx, miny, maxx, maxy, poly = null;
  if (mode !== "okoli") {
    step("outline", "run");
    let outlineErr = false;
    poly = await ruianPolygon(mode, geo.x, geo.y).catch(() => { outlineErr = true; return null; }); // katastr nedostupný → okolí adresy
    step("outline", poly ? "done" : "skip", poly ? { label: poly.label } : null);
    if (outlineErr) note = "Katastr ČÚZK neodpověděl, kontrolujeme okolí adresy.";
    if (poly) {
      const xs = poly.ring.map((p) => p[0]), ys = poly.ring.map((p) => p[1]), m = ROI_MARGIN_M;
      [minx, maxx, miny, maxy] = [Math.min(...xs) - m, Math.max(...xs) + m, Math.min(...ys) - m, Math.max(...ys) + m];
    } else if (!note) note = mode === "parcela" ? "Parcelu v místě adresy se nepodařilo najít, zobrazuji okolí." : "Budovu v místě adresy se nepodařilo najít, zobrazuji okolí.";
  }
  if (!poly) {
    const h = Math.max(sizeM, 50) / 2;
    [minx, maxx, miny, maxy] = [geo.x - h, geo.x + h, geo.y - h, geo.y + h];
  }
  // náhledy pro UI dostanou i obrys území (přibližně – před zaokrouhlením na pixely)
  const roiPrev = poly ? poly.ring.map(([x, y]) => [(x - minx) / (maxx - minx), (maxy - y) / (maxy - miny)]) : null;
  const im = await snapshotImage(src, minx, miny, maxx, maxy, (k, s, d) => step(k, s, d?.preview ? { ...d, roi: roiPrev } : d), [geo.x, geo.y]);
  const W = im.maxx - minx, H = maxy - im.miny;
  const roi = poly ? poly.ring.map(([x, y]) => [(x - minx) / W, (maxy - y) / H]) : null;
  const name = src === "ipr" ? "ortofoto IPR Praha 2024" : "ortofoto ČÚZK";
  const source = im.fix ? `${name}, náklon budov opraven podle výšek (${im.fix.mPerM.toFixed(2).replace(".", ",")} m posunu na metr výšky)`
    : `${name} (bez opravy náklonu)`;
  return { blob: im.blob, gsd: im.gsd, ...geo, sizeM: Math.max(W, H), roi, roiLabel: poly?.label || "", parcelKey: poly?.key || "", bbox: [minx, im.miny, im.maxx, maxy], note: [note, im.note].filter(Boolean).join(" "), source, fix: im.fix, src, raw: im.raw, rawCrop: im.crop, H: im.H };
}
