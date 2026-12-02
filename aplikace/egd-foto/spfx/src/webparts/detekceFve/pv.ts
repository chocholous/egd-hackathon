// @ts-nocheck
/* eslint-disable */
// GENEROVÁNO z ../../../../pv.js (snapshot spfx/snapshot-root-20261126-172259) skriptem port.py — přegeneruj, neupravuj ručně.
// Odhad roční výroby FVE: měrná výroba (kWh/kWp) z předpočítané mřížky PVGIS (pvgis/pvgis_grid.py) × instalovaný výkon.
// PVGIS nemá CORS ani hromadný export – celé Česko je předpočítané po 1 km (roční + měsíční výroba, meziroční
// odchylka) a tabulka poměrů pro jiné sklony a orientace střech. Starší mřížka (.json, jen roční) funguje také.
import { fetchCached, fetchGzJson, NET } from "./net";

const MODULE_KWP_PER_M2 = 0.2; // výkon panelů na m² plochy (moderní moduly ~200 Wp/m²), když výkon neznáme z registru
let gridUrl = "pvgis/pvgis-cz.json.gz", gridP = null;
export function configurePv(url) { gridUrl = url; gridP = null; }
export function pvGrid() {
  gridP ||= (/\.gz$/.test(gridUrl) ? fetchGzJson(gridUrl, "mřížka PVGIS")
    : fetchCached(gridUrl, { ms: NET.IMAGE_MS }).then((r) => { if (!r.ok) throw new Error(`mřížka PVGIS: HTTP ${r.status}`); return r.json(); }))
    .catch((e) => { gridP = null; throw e; });
  return gridP;
}
// nejbližší bod mřížky s daty (do 2 kroků) → index
function nearest(g, x, y, ok) {
  const i0 = Math.round((y - g.y0) / g.step), j0 = Math.round((x - g.x0) / g.step);
  for (let r = 0; r <= 2; r++) for (let i = i0 - r; i <= i0 + r; i++) for (let j = j0 - r; j <= j0 + r; j++) {
    if (i < 0 || j < 0 || i >= g.ny || j >= g.nx) continue;
    const k = i * g.nx + j; if (ok(k)) return k;
  }
  return -1;
}
// kwp: { value, source: "eru" | "osm" | "plocha" } →
// { kwp, source, kwh, kwhKwp, months: [kWh × 12] | null, sd, range: { min, max, minRoof, maxRoof } | null, params, date }
export async function pvEstimate(x, y, kwp) {
  if (!kwp?.value || x == null) return null;
  const g = await pvGrid(), k = nearest(g, x, y, (k) => g.e[k]); if (k < 0) return null;
  const kwhKwp = g.e[k], n = g.nx * g.ny;
  const months = g.m ? Array.from({ length: 12 }, (_, mo) => Math.round((g.m[mo * n + k] / 10) * kwp.value)) : null;
  let range = null;
  if (g.orient) {
    const o = g.orient, ko = nearest(o, x, y, (k) => o.f[k]);
    if (ko >= 0) {
      const all = o.angles.flatMap((a, ai) => o.aspects.map((s, si) => ({ a, s, f: o.f[ko][ai][si] }))).filter((r) => r.f > 0 && (r.a || !r.s));
      const lo = all.reduce((m, r) => (r.f < m.f ? r : m)), hi = all.reduce((m, r) => (r.f > m.f ? r : m));
      range = { min: Math.round((kwhKwp * lo.f) / 1000 * kwp.value), max: Math.round((kwhKwp * hi.f) / 1000 * kwp.value), minRoof: roof(lo), maxRoof: roof(hi) };
    }
  }
  return { kwp: kwp.value, source: kwp.source, kwhKwp, kwh: Math.round(kwp.value * kwhKwp), months, sd: g.sd ? Math.round(g.sd[k] * kwp.value) : null,
    range, params: g.params, date: g.date };
}
const SIDE = { "-90": "východ", "-45": "jihovýchod", 0: "jih", 45: "jihozápad", 90: "západ" };
const roof = ({ a, s }) => (a ? `sklon ${a}°, ${SIDE[s]}` : "plochá");
export const kwpFromArea = (m2) => (m2 > 0 ? Math.round(m2 * MODULE_KWP_PER_M2 * 10) / 10 : 0);
