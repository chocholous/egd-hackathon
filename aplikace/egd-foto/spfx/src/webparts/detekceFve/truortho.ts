// @ts-nocheck
/* eslint-disable */
// GENEROVÁNO z ../../../../truortho.js (snapshot spfx/snapshot-root-20261126-172259) skriptem port.py — přegeneruj, neupravuj ručně.
// Přibližné „pravé ortofoto“ z ortofota ČÚZK + výšek budov (DMP OK − DMR 5G), vše v S-JTSK (EPSG:5514).
// Ortofoto ČÚZK je rektifikované jen na terén, takže bod ve výšce h nad terénem je na snímku posunutý
// o v·h (v = posun na metr výšky, ~konstantní v malém okolí; směr od středu leteckého snímku).
// v neznáme (snímky a jejich středy ČÚZK nepublikuje) → odhadneme ho tak, aby hrany ve snímku
// nejlépe seděly na hrany budov z modelu povrchu, a pak každý bod vezmeme ze snímku z místa p + v·h(p).
// Plochy zakryté nakloněnými domy (fasády, země za domem) nejdou obnovit → doplní se rozmazaně z okolí.
import { fetchNet, NET } from "./net";
const ELEV_URL = "https://ags.cuzk.gov.cz/arcgis2/rest/services";
const DSM = "dmp";     // DMP OK – z obrazové korelace stejných leteckých snímků jako ortofoto, 0,5 m
const DTM = "dmr5g";   // DMR 5G – terén
// Budovy z RÚIAN: výšky bereme jen uvnitř nich (stromy mají v DMP hrany taky a odhad by rozbily).
const BUILDINGS_URL = "https://ags.cuzk.gov.cz/arcgis/rest/services/RUIAN/MapServer/3/query";
export const TO = {
  MIN_H: 2,            // m – nižší rozdíl povrch−terén ber jako terén (šum, auta, keře)
  V_MAX: 0.6,          // m posunu na m výšky – hranice hledání (odpovídá úhlu pohledu ~31°)
  V_STEP: 0.04,        // hrubý krok hledání v; pak doladění krokem V_FINE
  V_FINE: 0.01,
  MIN_EDGE: 200,       // min. počet pixelů hran budov, jinak oprava neproběhne (není co srovnat)
  BUILDING_DILATE_M: 1.5, // rozšíření obrysů budov (přesahy střech, rozmazání DMP), m
  MAX_BUILDINGS: 5000, // strop dotazu na budovy (stránkování RÚIAN)
  EDGE_SAMPLE: 20000,  // max. počet pixelů hran pro odhad v (rychlost u velkých výřezů)
  ROOF_EDGE_M: 0.75,   // u okraje střechy DMP (0,5 m, bilineárně) výšku podhodnocuje → max. výška v tomto okolí
  ELEV_GSD: 0.5,       // m/bod, ve kterém se stahují výšky = nativní rozlišení DMP OK; jemněji jen víc dat bez informace
};
// bilineární převzorkování mřížky (sw×sh) na (w×h)
function upsample(a, sw, sh, w, h) {
  if (sw === w && sh === h) return a;
  const o = new Float32Array(w * h), fx = sw / w, fy = sh / h;
  for (let y = 0; y < h; y++) {
    const yy = Math.min(sh - 1, Math.max(0, (y + 0.5) * fy - 0.5)), y0 = Math.floor(yy), y1 = Math.min(sh - 1, y0 + 1), ty = yy - y0;
    for (let x = 0; x < w; x++) {
      const xx = Math.min(sw - 1, Math.max(0, (x + 0.5) * fx - 0.5)), x0 = Math.floor(xx), x1 = Math.min(sw - 1, x0 + 1), tx = xx - x0;
      o[y * w + x] = (a[y0 * sw + x0] * (1 - tx) + a[y0 * sw + x1] * tx) * (1 - ty) + (a[y1 * sw + x0] * (1 - tx) + a[y1 * sw + x1] * tx) * ty;
    }
  }
  return o;
}

async function elev(service, minx, miny, maxx, maxy, w, h) {
  const p = new URLSearchParams({
    bbox: [minx, miny, maxx, maxy].join(","), bboxSR: "5514", imageSR: "5514", size: `${w},${h}`,
    format: "bsq", pixelType: "F32", interpolation: "RSP_BilinearInterpolation", f: "image",
  });
  const r = await fetchNet(`${ELEV_URL}/${service}/ImageServer/exportImage?${p}`, { ms: NET.IMAGE_MS });
  if (!r.ok) throw new Error("Výškový model se nepodařilo načíst z ČÚZK.");
  const buf = await r.arrayBuffer();
  if (buf.byteLength < w * h * 4) throw new Error("Výškový model: neúplná data.");
  return new Float32Array(buf, 0, w * h); // za daty následuje bitová maska platnosti – nepotřebujeme
}

// Maska budov (RÚIAN) v pixelech snímku: 1 = budova (rozšířená o BUILDING_DILATE_M).
async function buildingMask(minx, miny, maxx, maxy, w, h) {
  const rings = [];
  for (let off = 0; off < TO.MAX_BUILDINGS;) {
    const p = new URLSearchParams({
      geometry: [minx, miny, maxx, maxy].join(","), geometryType: "esriGeometryEnvelope", inSR: "5514", outSR: "5514",
      spatialRel: "esriSpatialRelIntersects", outFields: "objectid", returnGeometry: "true", f: "json", resultOffset: String(off),
    });
    const r = await fetchNet(`${BUILDINGS_URL}?${p}`);
    if (!r.ok) throw new Error("Obrysy budov se nepodařilo načíst z RÚIAN.");
    const j = await r.json();
    if (j.error) throw new Error("Obrysy budov se nepodařilo načíst z RÚIAN.");
    const fs = j.features || [];
    for (const f of fs) rings.push(...(f.geometry?.rings || []));
    if (!j.exceededTransferLimit || !fs.length) break;
    off += fs.length;
  }
  const c = new OffscreenCanvas(w, h), g = c.getContext("2d");
  const sx = w / (maxx - minx), sy = h / (maxy - miny);
  g.fillStyle = g.strokeStyle = "#fff"; g.lineWidth = Math.max(1, 2 * TO.BUILDING_DILATE_M * sx); g.lineJoin = "round";
  g.beginPath();
  for (const ring of rings) ring.forEach(([x, y], i) => { const X = (x - minx) * sx, Y = (maxy - y) * sy; i ? g.lineTo(X, Y) : g.moveTo(X, Y); });
  g.fill("evenodd"); g.stroke();
  const d = g.getImageData(0, 0, w, h).data, m = new Uint8Array(w * h);
  for (let i = 0; i < m.length; i++) m[i] = d[4 * i + 3] > 127 ? 1 : 0;
  return { mask: m, count: rings.length };
}

// Výška budov nad terénem v pixelech snímku (m); mimo budovy, terén a nesmysly = 0.
// Výšky se stahují po TO.ELEV_GSD (nativní rozlišení DMP) a na pixely snímku se převzorkují.
export async function heightAboveGround(minx, miny, maxx, maxy, w, h) {
  const ew = Math.min(w, Math.max(2, Math.ceil((maxx - minx) / TO.ELEV_GSD))), eh = Math.min(h, Math.max(2, Math.ceil((maxy - miny) / TO.ELEV_GSD)));
  const [s, t, b] = await Promise.all([elev(DSM, minx, miny, maxx, maxy, ew, eh), elev(DTM, minx, miny, maxx, maxy, ew, eh), buildingMask(minx, miny, maxx, maxy, w, h)]);
  const D = new Float32Array(ew * eh);
  for (let i = 0; i < D.length; i++) { const d = s[i] - t[i]; D[i] = Number.isFinite(d) && d < 400 ? d : 0; }
  const U = upsample(D, ew, eh, w, h), H = new Float32Array(w * h);
  for (let i = 0; i < H.length; i++) H[i] = b.mask[i] && U[i] >= TO.MIN_H ? U[i] : 0;
  return { H, buildings: b.count };
}

const gray = (d) => { const g = new Float32Array(d.length / 4); for (let i = 0; i < g.length; i++) g[i] = 0.299 * d[4 * i] + 0.587 * d[4 * i + 1] + 0.114 * d[4 * i + 2]; return g; };
function gradMag(a, w, h) {
  const g = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x;
    const gx = a[i + 1] - a[i - 1], gy = a[i + w] - a[i - w];
    g[i] = Math.hypot(gx, gy);
  }
  return g;
}

// Odhad v = [vx, vy] v pixelech posunu na metr výšky (x doprava, y dolů).
export function estimateShift(imgData, H, w, h, gsd) {
  const E = gradMag(gray(imgData.data), w, h);
  const G = gradMag(H, w, h);
  // hrany budov: velký skok výšky; výška střechy u hrany = max v okolí 3×3
  const pts = [];
  for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) {
    const i = y * w + x;
    if (G[i] < 2 * TO.MIN_H) continue;
    let m = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) m = Math.max(m, H[i + dy * w + dx]);
    pts.push(x, y, m, G[i]);
  }
  if (pts.length / 4 < TO.MIN_EDGE) return null;
  if (pts.length / 4 > TO.EDGE_SAMPLE) { // velké výřezy: rovnoměrně prořídit, odhad v to nezmění
    const step = Math.ceil(pts.length / 4 / TO.EDGE_SAMPLE), s = [];
    for (let k = 0; k < pts.length; k += 4 * step) s.push(pts[k], pts[k + 1], pts[k + 2], pts[k + 3]);
    pts.length = 0; pts.push(...s);
  }
  const sample = (x, y) => { const xi = Math.round(x), yi = Math.round(y); return xi < 0 || yi < 0 || xi >= w || yi >= h ? 0 : E[yi * w + xi]; };
  const score = (mx, my) => { // mx, my v m posunu na m výšky
    const vx = mx / gsd, vy = my / gsd; let s = 0;
    for (let k = 0; k < pts.length; k += 4) s += pts[k + 3] * sample(pts[k] + vx * pts[k + 2], pts[k + 1] + vy * pts[k + 2]);
    return s;
  };
  let best = { s: -1, mx: 0, my: 0 };
  const scan = (cx, cy, r, st) => {
    const n = Math.round(r / st);
    for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) {
      const mx = cx + a * st, my = cy + b * st;
      if (Math.abs(mx) > TO.V_MAX + 1e-9 || Math.abs(my) > TO.V_MAX + 1e-9) continue;
      const s = score(mx, my); if (s > best.s) best = { s, mx, my };
    }
  };
  const s0 = score(0, 0);
  scan(0, 0, TO.V_MAX, TO.V_STEP);
  scan(best.mx, best.my, TO.V_STEP, TO.V_FINE);
  // nejlepší na hranici hledání = nespolehlivé (spíš šum než náklon) → neopravovat
  if (Math.max(Math.abs(best.mx), Math.abs(best.my)) > TO.V_MAX - TO.V_STEP) return null;
  return { vx: best.mx / gsd, vy: best.my / gsd, gain: s0 ? best.s / s0 : 0, edges: pts.length / 4 };
}

// Výšky střech až k okraji: uvnitř budovy vezmi maximum v okolí (oddělitelný max. filtr), terén nech 0.
// Jinak má okraj střechy „rampu“ nízkých výšek a z místa paty domu tam prosvítá fasáda (zubaté okraje).
export function roofHeights(H, w, h, r) {
  if (r < 1) return H;
  const tmp = new Float32Array(w * h), out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let m = 0; for (let k = Math.max(0, x - r); k <= Math.min(w - 1, x + r); k++) m = Math.max(m, H[y * w + k]);
    tmp[y * w + x] = m;
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (!H[i]) continue;
    let m = 0; for (let k = Math.max(0, y - r); k <= Math.min(h - 1, y + r); k++) m = Math.max(m, tmp[k * w + x]);
    out[i] = m;
  }
  return out;
}

// Díry (mask=1) doplní push-pull pyramidou: průměr platných sousedů z hrubších úrovní → hladká výplň bez šedi.
function fillHoles(rgb, mask, w, h) {
  const levels = [{ w, h, c: rgb, a: Float32Array.from(mask, (m) => (m ? 0 : 1)) }];
  while (levels.at(-1).w > 1 || levels.at(-1).h > 1) {
    const L = levels.at(-1), W = Math.max(1, L.w >> 1), H2 = Math.max(1, L.h >> 1);
    const c = new Float32Array(W * H2 * 3), a = new Float32Array(W * H2);
    for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
      const i = y * L.w + x, j = Math.min(H2 - 1, y >> 1) * W + Math.min(W - 1, x >> 1), wt = L.a[i];
      if (!wt) continue;
      a[j] += wt; c[3 * j] += L.c[3 * i] * wt; c[3 * j + 1] += L.c[3 * i + 1] * wt; c[3 * j + 2] += L.c[3 * i + 2] * wt;
    }
    for (let j = 0; j < a.length; j++) if (a[j]) { c[3 * j] /= a[j]; c[3 * j + 1] /= a[j]; c[3 * j + 2] /= a[j]; a[j] = Math.min(1, a[j]); }
    levels.push({ w: W, h: H2, c, a });
  }
  for (let l = levels.length - 2; l >= 0; l--) { // shora dolů: chybějící vezmi (bilineárně) z hrubší úrovně
    const L = levels[l], U = levels[l + 1];
    for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
      const i = y * L.w + x; if (L.a[i] >= 1) continue;
      const fx = Math.min(U.w - 1, Math.max(0, (x + 0.5) / 2 - 0.5)), fy = Math.min(U.h - 1, Math.max(0, (y + 0.5) / 2 - 0.5));
      const x0 = Math.floor(fx), y0 = Math.floor(fy), x1 = Math.min(U.w - 1, x0 + 1), y1 = Math.min(U.h - 1, y0 + 1), dx = fx - x0, dy = fy - y0;
      for (let ch = 0; ch < 3; ch++) {
        const v = (U.c[3 * (y0 * U.w + x0) + ch] * (1 - dx) + U.c[3 * (y0 * U.w + x1) + ch] * dx) * (1 - dy)
                + (U.c[3 * (y1 * U.w + x0) + ch] * (1 - dx) + U.c[3 * (y1 * U.w + x1) + ch] * dx) * dy;
        L.c[3 * i + ch] = L.c[3 * i + ch] * L.a[i] + v * (1 - L.a[i]);
      }
      L.a[i] = 1;
    }
  }
}

// Přepočet snímku: výstup(p) = snímek(p + v·h(p)) bilineárně; zakrytá místa doplněná z okolí.
export function warp(imgData, H, w, h, v) {
  const src = imgData.data, out = new ImageData(w, h), o = out.data;
  const covered = new Uint8Array(w * h);
  // co na snímku zabírají nakloněné objekty (od paty po střechu) – tam terén vidět není
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const hh = H[y * w + x]; if (!hh) continue;
    const L = Math.hypot(v.vx, v.vy) * hh, steps = Math.max(1, Math.ceil(L * 2));
    for (let s = 0; s <= steps; s++) {
      const t = (s / steps) * hh, xi = Math.round(x + v.vx * t), yi = Math.round(y + v.vy * t);
      if (xi >= 0 && yi >= 0 && xi < w && yi < h) covered[yi * w + xi] = 1;
    }
  }
  const rgb = new Float32Array(w * h * 3), hole = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, hh = H[i];
    const fx = x + v.vx * hh, fy = y + v.vy * hh;
    if ((!hh && covered[i]) || fx < 0 || fy < 0 || fx > w - 1 || fy > h - 1) { hole[i] = 1; continue; }
    const x0 = Math.floor(fx), y0 = Math.floor(fy), x1 = Math.min(w - 1, x0 + 1), y1 = Math.min(h - 1, y0 + 1), dx = fx - x0, dy = fy - y0;
    for (let ch = 0; ch < 3; ch++) {
      rgb[3 * i + ch] = (src[4 * (y0 * w + x0) + ch] * (1 - dx) + src[4 * (y0 * w + x1) + ch] * dx) * (1 - dy)
                      + (src[4 * (y1 * w + x0) + ch] * (1 - dx) + src[4 * (y1 * w + x1) + ch] * dx) * dy;
    }
  }
  fillHoles(rgb, hole, w, h);
  for (let i = 0; i < w * h; i++) { o[4 * i] = rgb[3 * i]; o[4 * i + 1] = rgb[3 * i + 1]; o[4 * i + 2] = rgb[3 * i + 2]; o[4 * i + 3] = 255; }
  return out;
}

// Celý postup nad kanvasem se snímkem (bbox v S-JTSK). Vrátí { canvas, info } nebo null, když není co opravit.
// heightsP = výšky stažené dopředu (souběžně se snímkem), jinak se stáhnou tady.
// region = [[x0, y0, x1, y1] v pixelech, …]: náklon odhadnout jen z této části (výřez přes snímky z různých letů)
export async function trueOrtho(canvas, minx, miny, maxx, maxy, heightsP = null, region = null) {
  const w = canvas.width, h = canvas.height, gsd = (maxx - minx) / w;
  const g = canvas.getContext("2d", { willReadFrequently: true });
  const img = g.getImageData(0, 0, w, h);
  const { H, buildings } = await (heightsP || heightAboveGround(minx, miny, maxx, maxy, w, h));
  if (!buildings) return null;
  let He = H;
  if (region?.length) {
    He = new Float32Array(w * h);
    for (const [x0, y0, x1, y1] of region) for (let y = Math.max(0, y0); y < Math.min(h, y1); y++) He.set(H.subarray(y * w + Math.max(0, x0), y * w + Math.min(w, x1)), y * w + Math.max(0, x0));
  }
  const v = estimateShift(img, He, w, h, gsd);
  if (!v) return null;
  const out = document.createElement("canvas"); out.width = w; out.height = h;
  const Hr = roofHeights(H, w, h, Math.round(TO.ROOF_EDGE_M / gsd));
  out.getContext("2d").putImageData(warp(img, Hr, w, h, v), 0, 0);
  const mPerM = Math.hypot(v.vx, v.vy) * gsd;
  return { canvas: out, H, info: { ...v, mPerM, buildings, maxH: H.reduce((a, b) => Math.max(a, b), 0), partial: !!region?.length } };
}
