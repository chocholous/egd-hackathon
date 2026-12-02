// @ts-nocheck
/* eslint-disable */
// GENEROVÁNO z ../../../../local.js (snapshot spfx/snapshot-root-20261126-172259) skriptem port.py — logiku neupravuj ručně, přegeneruj.
// Rozdíly: onnxruntime-web přibalený z npm, cesty z configure(assetBase), numThreads 1 bez crossOriginIsolation.
import * as ort from "onnxruntime-web/webgpu";
import { fetchNet, NET } from "./net";
// Lokální detektor (YOLOv8-style ONNX) přes onnxruntime-web. Vše běží v prohlížeči.
let ortPromise = null;
const sessions = new Map(); // id -> Promise<session> (cache per model)
const cpuBase = () => assetBase; // SPFx: port.py přepíše na assetBase (ORT soubory leží u modelů)

// Je k dispozici WebGPU? (adaptér může chybět i když navigator.gpu existuje)
let gpuPromise = null;
export const hasGpu = () => (gpuPromise ??= (async () => { try { return !!(navigator.gpu && (await navigator.gpu.requestAdapter())); } catch { return false; } })());

// CPU záloha: ORT v jednom vlákně neumí dva běhy najednou (sdílený wasm zásobník), proto každý model dostane
// vlastní worker s vlastní instancí ORT. Kód ORT stáhneme jako text → blob, ať nezáleží na MIME typu serveru.
let ortCpuUrl = null;
const ortCpuModule = () => (ortCpuUrl ??= fetchNet(cpuBase() + "ort.wasm.bundle.min.mjs", { ms: NET.MODEL_MS })
  .then((r) => { if (!r.ok) throw new Error(`onnxruntime pro CPU nenalezen (HTTP ${r.status}).`); return r.text(); })
  .then((t) => URL.createObjectURL(new Blob([t], { type: "text/javascript" })))
  .catch((e) => { ortCpuUrl = null; throw e; }));
const CPU_WORKER = `let ort, s;
onmessage = async (e) => { const m = e.data; try {
  if (m.type === "init") { ort = await import(m.ortUrl); ort.env.wasm.wasmBinary = m.wasmBinary; ort.env.wasm.numThreads = 1;
    s = await ort.InferenceSession.create(new Uint8Array(m.buf), { executionProviders: ["wasm"] });
    postMessage({ id: m.id, inputNames: s.inputNames, outputNames: s.outputNames }); }
  else if (m.type === "run") { const feeds = {}; for (const k in m.feeds) { const t = m.feeds[k]; feeds[k] = new ort.Tensor(t.type, t.data, t.dims); }
    const out = await s.run(feeds), res = {}; for (const k in out) res[k] = { type: out[k].type, data: out[k].data, dims: out[k].dims };
    postMessage({ id: m.id, out: res }); }
  else if (m.type === "release") { await s?.release(); close(); }
} catch (err) { postMessage({ id: m.id, error: String(err && err.message || err) }); } };`;
async function cpuSession(buf) {
  const w = new Worker(URL.createObjectURL(new Blob([CPU_WORKER], { type: "text/javascript" })), { type: "module" });
  const pend = new Map(); let seq = 0;
  w.onmessage = (e) => { const p = pend.get(e.data.id); if (!p) return; pend.delete(e.data.id); e.data.error ? p.rej(new Error(e.data.error)) : p.res(e.data); };
  w.onerror = (e) => { for (const p of pend.values()) p.rej(new Error(e.message || "Worker selhal.")); pend.clear(); };
  const call = (msg, transfer = []) => new Promise((res, rej) => { const id = ++seq; pend.set(id, { res, rej }); w.postMessage({ ...msg, id }, transfer); });
  const info = await call({ type: "init", ortUrl: await ortCpuModule(), wasmBinary: (await cpuWasm()).slice(0), buf }, [buf]);
  return {
    inputNames: info.inputNames, outputNames: info.outputNames, __ep: "wasm-worker",
    run: async (feeds) => { const f = {}; for (const k in feeds) f[k] = { type: feeds[k].type, data: feeds[k].data, dims: feeds[k].dims }; return (await call({ type: "run", feeds: f })).out; },
    release: () => w.postMessage({ type: "release" }),
  };
}
const COLORS = ["#ff3b30", "#0a84ff", "#30d158", "#bf5af2", "#ff9f0a", "#64d2ff", "#ffd60a", "#ac8e68"];
const DEFAULTS = { inputSize: 640, inputName: null, outputName: null, classes: [], outputLayout: "auto", weight: 1 };

let assetBase = "";
// Nastaví složku s models.json, modely a ort .wasm (SiteAssets webu, stejný origin).
export function configure(base) {
  const b = base.endsWith("/") ? base : base + "/";
  if (b !== assetBase) { assetBase = b; sessions.clear(); }
  ort.env.wasm.wasmPaths = { wasm: assetBase + "ort-wasm-simd-threaded.asyncify.wasm" };
  ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1;
  ort.env.wasm.proxy = false;
}
function loadOrt() { return Promise.resolve(ort); }

// Registr modelů: models/models.json (pole), fallback na models/model.json (jeden model).
export async function loadRegistry() {
  let list = null;
  try {
    const r = await fetchNet(assetBase + "models.json", { init: { cache: "no-cache" } });
    if (r.ok) list = await r.json();
  } catch { /* fallback níže */ }
  if (!Array.isArray(list)) {
    const r = await fetchNet(assetBase + "model.json", { init: { cache: "no-cache" } });
    if (!r.ok) throw new Error("Chybí models/models.json i models/model.json.");
    list = [{ id: "default", label: "Výchozí model", ...(await r.json()) }];
  }
  return list.map((c, i) => ({ ...DEFAULTS, file: "model.onnx", label: c.id, ...c, color: COLORS[i % COLORS.length] }));
}

// Stažení modelu s průběhem (onBytes(staženo, celkem)) – pro úvodní načítací obrazovku.
// SharePoint posílá modely s „cache-control: private, max-age=0“ → prohlížeč by je stahoval pokaždé (desítky MB).
// Proto je držíme v Cache Storage a při startu jen malým dotazem HEAD ověříme, že se soubor na serveru nezměnil (ETag).
const MODEL_CACHE = "egd-foto-modely";
const VERSION_HDR = "x-egd-verze";
const versionOf = (r) => r.headers.get("etag") || r.headers.get("last-modified") || "";
export const downloadStats = { fromCache: 0, fromNet: 0 }; // kolik souborů přišlo z paměti prohlížeče / ze sítě
async function openCache() { try { return await caches.open(MODEL_CACHE); } catch { return null; } } // nedostupné např. v anonymním okně
async function download(url, onBytes) {
  const abs = new URL(url, location.href).href, cache = await openCache();
  const hit = cache && (await cache.match(abs).catch(() => null));
  if (hit) {
    let fresh = true;
    try { const h = await fetchNet(abs, { init: { method: "HEAD", cache: "no-store" } }); if (h.ok && versionOf(h) && versionOf(h) !== hit.headers.get(VERSION_HDR)) fresh = false; }
    catch { /* bez sítě: použijeme uloženou verzi */ }
    if (fresh) { const buf = await hit.arrayBuffer(); onBytes?.(buf.byteLength, buf.byteLength); downloadStats.fromCache++; return buf; }
  }
  const r = await fetchNet(abs, { ms: NET.MODEL_MS, init: { cache: "no-store" } });
  if (!r.ok) throw new Error(`Soubor nenalezen: ${url} (HTTP ${r.status}).`);
  const total = +r.headers.get("content-length") || 0;
  let buf;
  if (!onBytes || !r.body) buf = await r.arrayBuffer();
  else {
    const reader = r.body.getReader(), parts = []; let got = 0;
    for (;;) { const { done, value } = await reader.read(); if (done) break; parts.push(value); got += value.length; onBytes(got, total); }
    const u = new Uint8Array(got); let o = 0; for (const p of parts) { u.set(p, o); o += p.length; }
    buf = u.buffer;
  }
  downloadStats.fromNet++;
  if (cache) await cache.put(abs, new Response(buf, { headers: { [VERSION_HDR]: versionOf(r), "content-type": "application/octet-stream" } })).catch(() => {}); // plné úložiště → příště se stáhne znovu
  return buf;
}
// Jádro ORT (.wasm, desítky MB) má na SharePointu stejný problém → stáhneme ho přes stejnou cache a předáme jako wasmBinary.
const mainWasm = () => assetBase + "ort-wasm-simd-threaded.asyncify.wasm"; // SPFx: port.py přepíše na soubor v assetBase (na CDN se kešuje samo)
let mainWasmReady = null;
const ensureMainWasm = (ort) => (mainWasmReady ??= (async () => { const f = mainWasm(); if (f && !ort.env.wasm.wasmBinary) ort.env.wasm.wasmBinary = await download(f); })().catch((e) => { mainWasmReady = null; throw e; }));
let cpuWasmReady = null;
const cpuWasm = () => (cpuWasmReady ??= download(cpuBase() + "ort-wasm-simd-threaded.wasm").catch((e) => { cpuWasmReady = null; throw e; }));

// Předem načte zvolené modely (stáhne a připraví relace), aby první kontrola nečekala.
// onProgress(i, n, cfg, staženo, celkem) – i = počet hotových modelů.
export async function preload(modelIds, onProgress) {
  const reg = await loadRegistry();
  const cfgs = reg.filter((c) => modelIds.includes(c.id));
  for (let i = 0; i < cfgs.length; i++) {
    onProgress?.(i, cfgs.length, cfgs[i], 0, 0);
    await getSession(cfgs[i], (got, total) => onProgress?.(i, cfgs.length, cfgs[i], got, total));
  }
  onProgress?.(cfgs.length, cfgs.length, null, 0, 0);
}

function getSession(cfg, onBytes) {
  if (sessions.has(cfg.id)) return sessions.get(cfg.id);
  const p = (async () => {
    const ort = await loadOrt();
    const url = assetBase + cfg.file;
    const buf = await download(url, onBytes);
    if (!(await hasGpu())) return cpuSession(buf);
    await ensureMainWasm(ort);
    const eps = [];
    if (navigator.gpu) eps.push("webgpu");
    eps.push("wasm");
    let last;
    for (const ep of eps) {
      try {
        const s = await ort.InferenceSession.create(buf, { executionProviders: [ep] });
        s.__ep = ep; return s;
      } catch (e) { last = e; }
    }
    throw new Error("Nelze vytvořit inferenční relaci: " + (last?.message || last));
  })();
  p.catch(() => sessions.delete(cfg.id));
  sessions.set(cfg.id, p);
  return p;
}

// Letterbox čtvercového okna (sx,sy,sw,sh) zdroje do size x size, pad 114.
function letterbox(img, sx, sy, sw, sh, size) {
  const r = Math.min(size / sw, size / sh);
  const nw = Math.round(sw * r), nh = Math.round(sh * r);
  const dx = Math.floor((size - nw) / 2), dy = Math.floor((size - nh) / 2);
  const c = document.createElement("canvas"); c.width = c.height = size;
  const g = c.getContext("2d", { willReadFrequently: true });
  g.fillStyle = "rgb(114,114,114)"; g.fillRect(0, 0, size, size);
  g.drawImage(img, sx, sy, sw, sh, dx, dy, nw, nh);
  const px = g.getImageData(0, 0, size, size).data, n = size * size;
  const f = new Float32Array(3 * n);
  for (let i = 0; i < n; i++) {
    f[i] = px[i * 4] / 255; f[n + i] = px[i * 4 + 1] / 255; f[2 * n + i] = px[i * 4 + 2] / 255;
  }
  return { data: f, r, dx, dy };
}

// Dekódování výstupu [1, 4+nc, N] (yolov8) nebo [1, N, 4+nc] (outputLayout "yolov8_t").
function decode(out, cfg, scoreThr) {
  const d = out.data, dims = out.dims;
  // End-to-end (yolo26) [1,K,6+]: x1,y1,x2,y2,score,cls – bez NMS; sloupce za 6. (32 koeficientů masky u segmentace) se ignorují. Auto: poslední rozměr 6 a ne přesně 2 třídy (jinak by šlo o yolov8_t).
  if (cfg.outputLayout === "yolo26" || (cfg.outputLayout === "auto" && dims.length === 3 && dims[2] === 6 && dims[1] > 6 && cfg.classes?.length !== 2)) {
    const K = dims[1], A = dims[2], res = [];
    for (let i = 0; i < K; i++) {
      const o = i * A, s = d[o + 4];
      const cl = Math.round(d[o + 5]);
      if (s >= scoreThr && (!cfg.pvClasses || cfg.pvClasses.includes(cl))) res.push({ x1: d[o], y1: d[o + 1], x2: d[o + 2], y2: d[o + 3], score: s, cls: cl });
    }
    return res;
  }
  const transposed = cfg.outputLayout === "yolov8_t" || (!["yolov8"].includes(cfg.outputLayout) && dims[1] > dims[2]);
  const nAttr = transposed ? dims[2] : dims[1], N = transposed ? dims[1] : dims[2];
  // Segmentační modely (yolov8-seg) mají za třídami ještě 32 maskových koeficientů → počet tříd bereme z configu.
  const nc = cfg.classes?.length ? Math.min(cfg.classes.length, nAttr - 4) : nAttr - 4, res = [];
  for (let i = 0; i < N; i++) {
    const at = (a) => (transposed ? d[i * nAttr + a] : d[a * N + i]);
    let best = -1, bs = 0;
    for (let c = 0; c < nc; c++) { if (cfg.pvClasses && !cfg.pvClasses.includes(c)) continue; const s = at(4 + c); if (s > bs) { bs = s; best = c; } }
    if (bs < scoreThr) continue;
    const cx = at(0), cy = at(1), w = at(2), h = at(3);
    res.push({ x1: cx - w / 2, y1: cy - h / 2, x2: cx + w / 2, y2: cy + h / 2, score: bs, cls: best });
  }
  return res;
}

function iou(a, b) {
  const ix = Math.max(0, Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1));
  const iy = Math.max(0, Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1));
  const inter = ix * iy, u = (a.x2 - a.x1) * (a.y2 - a.y1) + (b.x2 - b.x1) * (b.y2 - b.y1) - inter;
  return u > 0 ? inter / u : 0;
}
// NMS po třídách
export function nms(boxes, iouThr) {
  const sorted = [...boxes].sort((a, b) => b.score - a.score), keep = [];
  for (const b of sorted) if (!keep.some((k) => k.cls === b.cls && iou(k, b) > iouThr)) keep.push(b);
  return keep;
}

// Weighted Boxes Fusion. boxes: {x1,y1,x2,y2,score,cls,src}; weights[src]; M = počet zdrojů.
// Fúzovaný box = průměr souřadnic vážený score*váha; skóre = průměr (score*váha) × min(n_zdrojů, M)/M.
export function wbf(boxes, weights, M, iouThr) {
  const wm = weights.reduce((a, b) => a + b, 0) / (weights.length || 1) || 1;
  const sorted = [...boxes].sort((a, b) => b.score - a.score);
  const cl = [];
  for (const b of sorted) {
    let best = null, bi = iouThr;
    for (const c of cl) { if (c.cls !== b.cls) continue; const v = iou(c.fused, b); if (v >= bi) { bi = v; best = c; } }
    if (!best) { best = { cls: b.cls, items: [], fused: b }; cl.push(best); }
    best.items.push(b);
    let sw = 0, x1 = 0, y1 = 0, x2 = 0, y2 = 0;
    for (const it of best.items) {
      const w = it.score * (weights[it.src] ?? 1) / wm;
      sw += w; x1 += it.x1 * w; y1 += it.y1 * w; x2 += it.x2 * w; y2 += it.y2 * w;
    }
    best.fused = { x1: x1 / sw, y1: y1 / sw, x2: x2 / sw, y2: y2 / sw, score: sw / best.items.length, cls: best.cls };
  }
  return cl.map((c) => {
    const srcs = new Set(c.items.map((i) => i.src));
    return { ...c.fused, score: c.fused.score * Math.min(srcs.size, M) / M, srcs: [...srcs] };
  });
}

function flipCanvas(img, W, H, hf, vf) {
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d");
  g.translate(hf ? W : 0, vf ? H : 0); g.scale(hf ? -1 : 1, vf ? -1 : 1);
  g.drawImage(img, 0, 0);
  return c;
}

// Jedna varianta (zdroj obrázku) → NMS-ované boxy ve zdrojových pixelech.
async function detectOne(src, W, H, wins, cfg, session, settings) {
  const size = cfg.inputSize;
  const inName = cfg.inputName || session.inputNames[0];
  const outName = cfg.outputName || session.outputNames[0];
  const all = [];
  for (const [sx, sy, sw, sh] of wins) {
    const lb = letterbox(src, sx, sy, sw, sh, size);
    const tensor = new ort.Tensor("float32", lb.data, [1, 3, size, size]);
    const out = (await session.run({ [inName]: tensor }))[outName];
    for (const b of decode(out, cfg, settings.scoreThr)) {
      all.push({
        x1: Math.max(0, (b.x1 - lb.dx) / lb.r + sx), y1: Math.max(0, (b.y1 - lb.dy) / lb.r + sy),
        x2: Math.min(W, (b.x2 - lb.dx) / lb.r + sx), y2: Math.min(H, (b.y2 - lb.dy) / lb.r + sy),
        score: b.score, cls: b.cls,
      });
    }
  }
  return nms(all, settings.iouThr);
}


// ---- Sémantická segmentace (outputLayout "segmask", např. SegFormer-B0): dlaždice nativního rozlišení bez letterboxu,
// ImageNet normalizace, sigmoid ≥ maskThr, 8-souvislé komponenty → bboxy. Parametry (maskThr, minAreaPx, mean, std) v configu modelu.
const IMAGENET = { mean: [0.485, 0.456, 0.406], std: [0.229, 0.224, 0.225] };
async function detectSegmask(img, W, H, cfg, session, settings) {
  const size = cfg.inputSize;
  const mean = cfg.mean || IMAGENET.mean, std = cfg.std || IMAGENET.std;
  const thr = cfg.maskThr ?? cfg.maskThreshold ?? 0.5, minArea = cfg.minAreaPx ?? 0;
  const inName = cfg.inputName || session.inputNames[0];
  const outName = cfg.outputName || session.outputNames[0];
  const prob = new Float32Array(W * H);
  const c = document.createElement("canvas"); c.width = c.height = size;
  const g = c.getContext("2d", { willReadFrequently: true });
  const n = size * size;
  let nwin = 0;
  for (let sy = 0; sy < H; sy += size) for (let sx = 0; sx < W; sx += size) {
    const sw = Math.min(size, W - sx), sh = Math.min(size, H - sy);
    g.fillStyle = `rgb(${mean.map((m) => Math.round(m * 255)).join(",")})`; g.fillRect(0, 0, size, size); // pad = střední barva
    g.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
    const px = g.getImageData(0, 0, size, size).data, f = new Float32Array(3 * n);
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) f[k * n + i] = (px[i * 4 + k] / 255 - mean[k]) / std[k];
    const out = (await session.run({ [inName]: new ort.Tensor("float32", f, [1, 3, size, size]) }))[outName];
    const d = out.data;
    for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) prob[(sy + y) * W + sx + x] = 1 / (1 + Math.exp(-d[y * size + x]));
    nwin++;
  }
  // 8-souvislé komponenty
  const mask = new Uint8Array(W * H); let areaPx = 0;
  for (let i = 0; i < mask.length; i++) if (prob[i] >= thr) { mask[i] = 1; areaPx++; }
  const seen = new Uint8Array(W * H), boxes = [], stack = []; let keptArea = 0;
  for (let i0 = 0; i0 < mask.length; i0++) {
    if (!mask[i0] || seen[i0]) continue;
    let x1 = W, y1 = H, x2 = 0, y2 = 0, area = 0, sum = 0; const members = [];
    seen[i0] = 1; stack.push(i0);
    while (stack.length) {
      const i = stack.pop(), x = i % W, y = (i - x) / W;
      area++; sum += prob[i]; members.push(i);
      if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const j = ny * W + nx;
        if (mask[j] && !seen[j]) { seen[j] = 1; stack.push(j); }
      }
    }
    if (area >= minArea) { boxes.push({ x1, y1, x2: x2 + 1, y2: y2 + 1, score: sum / area, cls: 0 }); keptArea += area; }
    else for (const i of members) mask[i] = 0; // drobné komponenty se zahodí i z masky
  }
  // průhledná maska pro overlay (max. 2048 px delší strana)
  const s = Math.min(1, 2048 / Math.max(W, H)), mw = Math.max(1, Math.round(W * s)), mh = Math.max(1, Math.round(H * s));
  const mc = document.createElement("canvas"); mc.width = mw; mc.height = mh;
  const mg = mc.getContext("2d"), id = mg.createImageData(mw, mh);
  for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) {
    if (mask[Math.min(H - 1, Math.floor(y / s)) * W + Math.min(W - 1, Math.floor(x / s))]) {
      const o = (y * mw + x) * 4; id.data[o] = 255; id.data[o + 1] = 0; id.data[o + 2] = 200; id.data[o + 3] = 120;
    }
  }
  mg.putImageData(id, 0, 0);
  return { boxes, areaPx: keptArea, nwin, maskCanvas: mc };
}

function toInstallations(kept, cfg, W, H, extra = {}) {
  const classes = cfg.classes || [];
  return kept.map((b) => {
    const name = classes[b.cls] ?? `třída ${b.cls}`;
    return {
      type: "jine", class_name: name,
      bbox: [b.x1 / W, b.y1 / H, b.x2 / W, b.y2 / H],
      panels_estimate: /panel|modul|module/i.test(name) || classes.length <= 1 ? 1 : 0,
      confidence: b.score, ...extra,
    };
  });
}

// settings: { scoreThr, iouThr, localTiling, tileOverlap, modelIds:[], ensembleMode:"single"|"wbf"|"vote", tta:bool }
export async function detectLocal(img, settings) {
  const registry = await loadRegistry();
  let ids = settings.modelIds?.length ? settings.modelIds : [registry[0].id];
  const mode = settings.ensembleMode || "single";
  if (mode === "single") ids = ids.slice(0, 1);
  // uvolni relace modelů, které tento běh nepoužívá (šetří paměť GPU)
  for (const [k, p] of [...sessions]) if (!ids.includes(k)) { sessions.delete(k); p.then((s) => s.release?.()).catch(() => {}); }
  const cfgs = ids.map((id) => registry.find((m) => m.id === id)).filter(Boolean);
  if (!cfgs.length) throw new Error("Není vybrán žádný známý model.");
  const W = img.naturalWidth, H = img.naturalHeight;
  const FLIPS = [[false, false], [true, false], [false, true]];
  const flipCache = new Map();
  const srcFor = (vi) => { const [h, v] = FLIPS[vi]; if (!h && !v) return img; if (!flipCache.has(vi)) flipCache.set(vi, flipCanvas(img, W, H, h, v)); return flipCache.get(vi); };
  const perModel = [];
  const modelBoxes = []; // {cfg, kept}
  let wins0 = 0;

  // GPU: modely jeden po druhém (sdílí jednu kartu, souběh nezrychlí). CPU: každý model ve vlastním workeru, všechny najednou.
  const gpu = await hasGpu();
  const jobs = cfgs.map((cfg) => {
    const pm = { id: cfg.id, label: cfg.label, short: cfg.short, desc: cfg.desc, color: cfg.color, weight: cfg.weight, count: 0, ms: 0, installations: [], error: null };
    perModel.push(pm); return { cfg, pm, kept: null };
  });
  const runJob = async (job) => {
    const { cfg, pm } = job;
    const t0 = performance.now();
    // nastavení pro tento model: pole z models.json, přepsatelná z "Pokročilého nastavení" (prázdné = použít model)
    const eff = {
      scoreThr: settings.scoreThr ?? cfg.conf ?? 0.25,
      iouThr: settings.iouThr ?? cfg.iou ?? 0.45,
      tile: settings.localTiling || cfg.tile || "auto",
      tta: settings.tta || !!cfg.tta,
    };
    const variants = eff.tta ? FLIPS : [FLIPS[0]];
    try {
      const session = await getSession(cfg);
      const size = cfg.inputSize;
      if (cfg.outputLayout === "segmask") {
        const r = await detectSegmask(img, W, H, cfg, session, settings);
        wins0 = r.nwin; pm.ep = session.__ep; pm.areaPx = r.areaPx;
        Object.defineProperty(pm, "maskCanvas", { value: r.maskCanvas, enumerable: false });
        pm.installations = toInstallations(r.boxes, cfg, W, H);
        pm.count = r.boxes.length;
        job.kept = r.boxes;
        pm.ms = performance.now() - t0;
        settings.onModel?.(pm);
        return;
      }
      const tiled = eff.tile === "on" || (eff.tile === "auto" && Math.max(W, H) > 1280);
      const wins = [];
      if (!tiled) wins.push([0, 0, W, H]);
      else {
        const step = Math.max(1, Math.round(size * (1 - (settings.tileOverlap ?? 0.2))));
        const xs = [], ys = [];
        for (let x = 0; ; x += step) { xs.push(Math.min(x, Math.max(0, W - size))); if (x + size >= W) break; }
        for (let y = 0; ; y += step) { ys.push(Math.min(y, Math.max(0, H - size))); if (y + size >= H) break; }
        for (const y of [...new Set(ys)]) for (const x of [...new Set(xs)]) wins.push([x, y, Math.min(size, W - x), Math.min(size, H - y)]);
      }

      wins0 = wins.length;
      const lists = [];
      for (let vi = 0; vi < variants.length; vi++) {
        const [h, v] = variants[vi];
        const boxes = await detectOne(srcFor(vi), W, H, wins, cfg, session, eff);
        // zpět do souřadnic originálu
        lists.push(boxes.map((b) => ({
          ...b,
          x1: h ? W - b.x2 : b.x1, x2: h ? W - b.x1 : b.x2,
          y1: v ? H - b.y2 : b.y1, y2: v ? H - b.y1 : b.y2,
          src: vi,
        })));
      }
      let kept;
      if (lists.length === 1) kept = lists[0];
      else kept = wbf(lists.flat(), lists.map(() => 1), lists.length, eff.iouThr).filter((b) => b.score >= eff.scoreThr);
      pm.ep = session.__ep; pm.conf = eff.scoreThr; pm.tta = eff.tta;
      pm.installations = toInstallations(kept, cfg, W, H);
      pm.count = kept.length;
      job.kept = kept;
    } catch (e) {
      pm.error = e?.message || String(e);
    }
    pm.ms = performance.now() - t0;
    settings.onModel?.(pm); // průběžný výsledek pro UI
    if (settings.releaseAfter && sessions.has(cfg.id)) { const p = sessions.get(cfg.id); sessions.delete(cfg.id); p.then((s) => s.release?.()).catch(() => {}); }
    };
  if (gpu) {
    for (let i = 0; i < jobs.length; i++) {
      settings.onProgress?.(i + 1, jobs.length, jobs[i].cfg.label);
      await new Promise((r) => setTimeout(r, 0)); // nech překreslit stav
      await runJob(jobs[i]);
    }
  } else {
    let done = 0;
    settings.onProgress?.(1, jobs.length, "");
    await Promise.all(jobs.map((j) => runJob(j).then(() => { done++; if (done < jobs.length) settings.onProgress?.(done + 1, jobs.length, j.cfg.label); })));
  }
  for (const j of jobs) if (j.kept) modelBoxes.push({ cfg: j.cfg, kept: j.kept });
  if (!modelBoxes.length) throw new Error("Žádný model nebyl úspěšně spuštěn: " + perModel.map((p) => `${p.label}: ${p.error}`).join("; "));

  let finalBoxes, notes = "";
  const clsCfg = modelBoxes[0].cfg;
  const okModels = perModel.filter((p) => !p.error);
  const yes = okModels.filter((p) => p.count > 0).length;
  const avg = (f) => modelBoxes.reduce((s, m) => s + f(m), 0) / modelBoxes.length;
  const ensIou = settings.iouThr ?? avg((m) => m.cfg.iou ?? 0.45), ensConf = settings.scoreThr ?? avg((m) => m.cfg.conf ?? 0.25);
  let hasPv;
  if (mode === "single" || modelBoxes.length === 1) {
    finalBoxes = modelBoxes[0].kept; hasPv = finalBoxes.length > 0;
    if (mode !== "single" && mode !== "auto") notes = "Kombinace vyžaduje alespoň 2 úspěšné modely – použit jediný model. ";
  } else {
    const flat = modelBoxes.flatMap((m, i) => m.kept.map((b) => ({ ...b, src: i })));
    const fused = wbf(flat, modelBoxes.map((m) => m.cfg.weight ?? 1), modelBoxes.length, ensIou);
    finalBoxes = mode === "vote" ? fused.filter((b) => b.srcs.length >= 2) : fused.filter((b) => b.score >= ensConf);
    hasPv = mode === "vote" ? finalBoxes.length > 0 : yes * 2 > okModels.length; // většina modelů
    if (!hasPv) finalBoxes = [];
  }
  const agree = hasPv ? yes : okModels.length - yes;
  const installations = toInstallations(finalBoxes, clsCfg, W, H);
  const used = perModel.filter((p) => !p.error);
  notes += `Režim: ${{ single: "jeden model", auto: "všechny modely, kombinace + většina", wbf: "kombinace WBF", vote: "hlasování (≥2 modely)" }[mode]}${settings.tta ? " + TTA" : ""}; `
    + used.map((p) => `${p.label} ${p.count}${p.areaPx != null ? ` [plocha PV ${p.areaPx} px]` : ""} (${(p.ms / 1000).toFixed(1)} s, ${p.ep})`).join(", ")
    + `; ${wins0} ${wins0 === 1 ? "okno" : "oken"}; počet = počet detekcí.`
    + perModel.filter((p) => p.error).map((p) => ` [VAROVÁNÍ ${p.label}: ${p.error}]`).join("");
  const result = {
    imagery_type: "jine",
    contains_pv: hasPv,
    installations_count: installations.length,
    panels_estimate: installations.reduce((s, x) => s + x.panels_estimate, 0),
    confidence: installations.length ? installations.reduce((s, x) => s + x.confidence, 0) / installations.length : 0,
    installations,
    per_model: perModel,
    ensemble_mode: mode,
    agreement: { agree, total: okModels.length, yes },
    image: { w: W, h: H },
    notes,
  };
  return { result, usage: { local: true, windows: wins0, ep: used[0]?.ep, models: used.length, tta: !!settings.tta, ms: perModel.reduce((s, p) => s + p.ms, 0) }, raw: JSON.stringify(result) };
}
