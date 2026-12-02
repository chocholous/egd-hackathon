// @ts-nocheck
/* eslint-disable */
// GENEROVÁNO z ../../../../net.js (snapshot spfx/snapshot-root-20261126-172259) skriptem port.py — přegeneruj, neupravuj ručně.
// Síťové volání pro celou appku: časový limit, opakování při výpadku a respektování 429 (Retry-After).
// Bez limitu se při výpadku služby ČÚZK kontrola „zasekne“ na kroku; bez opakování spadne na první chybě sítě.
export const NET = {
  META_MS: 15000,      // limit pro adresu, katastr, našeptávač
  IMAGE_MS: 60000,     // limit pro snímky a výškové modely
  MODEL_MS: 300000,    // limit pro stažení modelu (desítky MB)
  RETRIES: 2,          // počet opakování po prvním pokusu (celkem 3 pokusy)
  BACKOFF_MS: 1000,    // první pauza před opakováním, pak dvojnásobek (1 s, 2 s)
  RETRY_AFTER_MAX_MS: 30000, // déle na Retry-After nečekáme
  HOST_MAX: 6,         // max. souběžných dotazů na jeden server (= co pouští běžný prohlížeč přes HTTP/1.1)
};
// Ochrana před 429 / zablokováním: strop souběžných dotazů na server a společná pauza – když server odpoví 429
// nebo 503, počkají všechny další dotazy na stejný server (ne jen ten jeden). net.busy = počet takových odpovědí
// a vypršení (dávka podle něj pozná, že adresa selhala na přetížení, a zkusí ji znovu později).
export const net = { busy: 0, events: new EventTarget() };
const hosts = new Map();
const hostOf = (url) => { try { return new URL(url, location.href).host; } catch { return ""; } };
const slotOf = (h) => { let s = hosts.get(h); if (!s) hosts.set(h, (s = { active: 0, q: [], until: 0 })); return s; };
async function acquire(s, signal) {
  for (;;) {
    const wait = s.until - Date.now();
    if (wait > 0) { await sleep(wait, signal); continue; }
    if (s.active < NET.HOST_MAX) { s.active++; return; }
    await new Promise((res) => s.q.push(res));
    if (signal?.aborted) { s.q.shift()?.(); throw signal.reason; }
  }
}
const release = (s) => { s.active--; s.q.shift()?.(); };
function pause(host, ms) {
  const s = slotOf(host), until = Date.now() + ms;
  if (until > s.until) { s.until = until; net.events.dispatchEvent(new CustomEvent("pause", { detail: { host, ms } })); }
}
const RETRY_STATUS = new Set([408, 429, 500, 502, 503, 504]);
const sleep = (ms, signal) => new Promise((res, rej) => {
  const t = setTimeout(res, ms);
  signal?.addEventListener("abort", () => { clearTimeout(t); rej(signal.reason); }, { once: true });
});
function retryAfterMs(r) {
  const v = r.headers.get("retry-after"); if (!v) return 0;
  const s = Number(v); const ms = Number.isFinite(s) ? s * 1000 : Date.parse(v) - Date.now();
  return Math.min(Math.max(0, ms || 0), NET.RETRY_AFTER_MAX_MS);
}

// fetch s limitem ms na pokus a opakováním. signal = zrušení zvenku (např. našeptávač) – to se neopakuje.
export async function fetchNet(url, { ms = NET.META_MS, signal, init = {} } = {}) {
  let lastErr = null;
  for (let attempt = 0; attempt <= NET.RETRIES; attempt++) {
    if (attempt) await sleep(lastErr?.waitMs || NET.BACKOFF_MS * 2 ** (attempt - 1), signal);
    const host = hostOf(url), s = slotOf(host);
    await acquire(s, signal);
    const t = AbortSignal.timeout(ms);
    try {
      const r = await fetch(url, { ...init, signal: signal ? AbortSignal.any([signal, t]) : t });
      if (r.status === 429 || r.status === 503) { net.busy++; pause(host, retryAfterMs(r) || NET.BACKOFF_MS * 2 ** attempt); }
      if (!RETRY_STATUS.has(r.status) || attempt === NET.RETRIES) return r;
      lastErr = new Error(`HTTP ${r.status}`); lastErr.waitMs = r.status === 429 ? retryAfterMs(r) : 0;
    } catch (e) {
      if (signal?.aborted) throw e;                       // zrušil to volající – neopakovat
      lastErr = t.aborted ? Object.assign(new Error("timeout"), { timeout: true }) : e;
      if (t.aborted) net.busy++;
    } finally { release(s); }
  }
  const err = new Error(lastErr?.timeout ? "Server neodpovídá. Zkuste to prosím za chvíli znovu." : "Server je nedostupný. Zkuste to prosím za chvíli znovu.");
  err.cause = lastErr; throw err;
}

// Předpočítaná data appky (registr ERÚ, OSM, RÚIAN, památky, PVGIS) v Cache Storage prohlížeče.
// SharePoint posílá soubory s „max-age=0“ → bez toho by se stahovaly při každém otevření appky.
// Při startu jen dotaz HEAD: když se ETag / Last-Modified na serveru nezměnil, bere se uložená kopie.
const DATA_CACHE = "egd-foto-data";
const VERSION_HDR = "x-egd-verze";
const versionOf = (r) => r.headers.get("etag") || r.headers.get("last-modified") || "";
export const dataStats = new Map(); // adresa → { bytes, fromCache }
export async function fetchCached(url, { ms = NET.IMAGE_MS } = {}) {
  const abs = new URL(url, location.href).href;
  let cache = null; try { cache = await caches.open(DATA_CACHE); } catch { /* např. anonymní okno: bez cache */ }
  const hit = cache && (await cache.match(abs).catch(() => null));
  if (hit) {
    let fresh = true;
    try { const h = await fetchNet(abs, { init: { method: "HEAD", cache: "no-store" } }); if (h.ok && versionOf(h) && versionOf(h) !== hit.headers.get(VERSION_HDR)) fresh = false; }
    catch { /* bez sítě: uložená kopie */ }
    if (fresh) { const buf = await hit.arrayBuffer(); dataStats.set(abs, { bytes: buf.byteLength, fromCache: true }); return new Response(buf, { status: 200 }); }
  }
  const r = await fetchNet(abs, { ms, init: { cache: "no-store" } });
  if (!r.ok) return r;
  const buf = await r.arrayBuffer();
  dataStats.set(abs, { bytes: buf.byteLength, fromCache: false });
  if (cache) await cache.put(abs, new Response(buf, { headers: { [VERSION_HDR]: versionOf(r) } })).catch(() => {}); // plné úložiště → příště znovu ze sítě
  return new Response(buf, { status: 200 });
}
// gzip JSON z appky (indexy dat) přes cache prohlížeče
export async function fetchGzJson(url, what) {
  const r = await fetchCached(url, { ms: NET.IMAGE_MS });
  if (!r.ok) throw new Error(`${what}: HTTP ${r.status}`);
  return JSON.parse(await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).text());
}
