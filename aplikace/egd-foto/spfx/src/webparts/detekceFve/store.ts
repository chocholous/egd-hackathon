// @ts-nocheck
/* eslint-disable */
// GENEROVÁNO z ../../../../store.js (snapshot spfx/snapshot-root-20261126-172259) skriptem port.py — přegeneruj, neupravuj ručně.
// Uložené kontroly v SharePointu: seznam PvChecks (řádek = adresa + režim) a knihovna PvCheckFiles (složka = klíč).
// Ve složce: raw.jpg (ortofoto i s okrajem), image.jpg (srovnaný výřez pro modely), height.f32.gz (výška budov nad terénem),
// result.json (výsledky modelů). Bez configureStore() je úložiště vypnuté (lokální vývoj mimo SharePoint).
import { fetchNet, NET } from "./net";

export const STORE = { LIST: "PvChecks", LIB: "PvCheckFiles", VERSION: 4 }; // 4: okolí = pás kolem pozemku (3: čtverec kolem adresy); result.json = nálezy celého snímku
const FILES = { raw: "raw.jpg", image: "image.jpg", height: "height.f32.gz", result: "result.json" };
const TEXT_MAX = 255; // jednořádkový text v SharePointu

let web = "", webPath = "", digest = null;
export function configureStore(url) { web = (url || "").replace(/\/$/, ""); webPath = web ? new URL(web).pathname : ""; digest = null; }
export const storeOn = () => !!web;

const norm = (s) => String(s || "").normalize("NFC").toLowerCase().replace(/\s+/g, " ").trim();
// klíč = normalizovaná adresa + režim (+ velikost okolí); název složky = prvních 32 znaků SHA-256
export async function checkKey(query, mode, sizeM) {
  const text = `${norm(query)}|${mode}|${mode === "okoli" ? sizeM || "" : ""}`;
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
  return [...h.slice(0, 16)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

const JSON_HDR = { Accept: "application/json;odata=nometadata" };
async function getDigest() {
  if (digest && digest.until > Date.now()) return digest.value;
  const r = await fetchNet(`${web}/_api/contextinfo`, { init: { method: "POST", headers: JSON_HDR, credentials: "same-origin" } });
  if (!r.ok) throw new Error(`contextinfo HTTP ${r.status}`);
  const j = await r.json();
  digest = { value: j.FormDigestValue, until: Date.now() + (j.FormDigestTimeoutSeconds - 60) * 1000 };
  return digest.value;
}
async function api(path, { method = "GET", body, headers = {}, ms = NET.META_MS } = {}) {
  const h = { ...JSON_HDR, ...headers };
  if (method !== "GET") h["X-RequestDigest"] = await getDigest();
  const r = await fetchNet(`${web}/_api/${path}`, { ms, init: { method, body, headers: h, credentials: "same-origin" } });
  if (!r.ok) throw new Error(`SharePoint HTTP ${r.status}: ${(await r.text()).slice(0, 200)}`);
  return r;
}
const folderOf = (key) => `${webPath}/${STORE.LIB}/${key}`;
const fileUrl = (key, name) => `${web}/${STORE.LIB}/${key}/${name}`;
const q = (s) => s.replace(/'/g, "''");

async function findItem(key) {
  const r = await api(`web/lists/getbytitle('${STORE.LIST}')/items?$filter=Title eq '${key}'&$select=Id,Data,Modified,Verdict,ManualOverride&$orderby=Modified desc&$top=1`);
  return (await r.json()).value?.[0] || null;
}

// Uložená kontrola, nebo null. validAfter (ms): ČÚZK od té doby aktualizoval ortofoto → uložený snímek už nemusí platit.
export async function loadCheck(key, validAfter = 0) {
  const it = await findItem(key);
  if (!it?.Data) return null;
  const rec = JSON.parse(it.Data);
  if (rec.v !== STORE.VERSION) return null;
  const after = typeof validAfter === "function" ? await validAfter(rec) : validAfter; // datum snímku v místě (mapový list)
  if (rec.snap.src !== "ipr" && after && (rec.imageAt || rec.savedAt) < after) return null;
  const get = async (name, ms = NET.IMAGE_MS) => {
    const r = await fetchNet(fileUrl(key, name), { ms, init: { credentials: "same-origin", cache: "no-store" } });
    if (!r.ok) throw new Error(`${name}: HTTP ${r.status}`);
    return r;
  };
  const [image, raw, result] = await Promise.all([get(FILES.image).then((r) => r.blob()), get(FILES.raw).then((r) => r.blob()).catch(() => null), get(FILES.result).then((r) => r.json())]);
  // ruční přepnutí z přehledu dávky: ManualOverride = ano, Verdict = verdikt člověka (ModelVerdict = co řekly modely)
  const manual = it.ManualOverride ? /^ANO/.test(it.Verdict || "") : null;
  return { id: it.Id, rec, image, raw, result, manual };
}

// Výšky (Float32) → gzip
async function gz(f32) { return new Response(new Blob([f32.buffer]).stream().pipeThrough(new CompressionStream("gzip"))).blob(); }
export async function loadHeights(key) {
  const r = await fetchNet(fileUrl(key, FILES.height), { ms: NET.IMAGE_MS, init: { credentials: "same-origin" } });
  if (!r.ok) return null;
  return new Float32Array(await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
}

async function upload(key, name, blob) {
  await api(`web/GetFolderByServerRelativePath(decodedurl='${q(folderOf(key))}')/Files/AddUsingPath(decodedurl='${q(name)}',overwrite=true)`,
    { method: "POST", body: blob, headers: { "Content-Type": "application/octet-stream" }, ms: NET.IMAGE_MS });
}

// Ruční přepnutí verdiktu (přehled dávky). value: true = ANO, false = NE, null = zpět na verdikt modelů.
export async function saveOverride(key, value) {
  const it = await findItem(key);
  if (!it) throw new Error("Kontrola ještě není uložená.");
  const r = await api(`web/lists/getbytitle('${STORE.LIST}')/items(${it.Id})?$select=ModelVerdict`);
  const model = (await r.json()).ModelVerdict || "";
  const body = value == null ? { Verdict: model, ManualOverride: false } : { Verdict: value ? "ANO" : "NE", ManualOverride: true };
  await api(`web/lists/getbytitle('${STORE.LIST}')/items(${it.Id})`, { method: "POST", body: JSON.stringify(body),
    headers: { "Content-Type": "application/json;odata=nometadata", "IF-MATCH": "*", "X-HTTP-Method": "MERGE" } });
}

// Uloží (přepíše) kontrolu. Čerstvá kontrola ruší dřívější ruční přepnutí (nový snímek může vypadat jinak). rec = metadata (JSON do sloupce Data), files = { raw?, image, H?, result }.
export async function saveCheck(key, rec, files, cols) {
  await api(`web/folders/AddUsingPath(decodedurl='${q(folderOf(key))}')`, { method: "POST" }).catch(() => {}); // už existuje → nevadí
  const jobs = [upload(key, FILES.image, files.image), upload(key, FILES.result, new Blob([JSON.stringify(files.result)], { type: "application/json" }))];
  if (files.raw) jobs.push(upload(key, FILES.raw, files.raw));
  if (files.H) jobs.push(gz(files.H).then((b) => upload(key, FILES.height, b)));
  await Promise.all(jobs);
  const cut = (s) => String(s ?? "").slice(0, TEXT_MAX);
  const body = JSON.stringify({ Title: key, Query: cut(cols.query), FoundAddress: cut(cols.found), Mode: cut(cols.mode), ImageDate: cut(cols.imageDate), Verdict: cut(cols.verdict), ModelVerdict: cut(cols.verdict), ManualOverride: false, Data: JSON.stringify(rec) });
  const hdr = { "Content-Type": "application/json;odata=nometadata" };
  const it = await findItem(key);
  if (it) await api(`web/lists/getbytitle('${STORE.LIST}')/items(${it.Id})`, { method: "POST", body, headers: { ...hdr, "IF-MATCH": "*", "X-HTTP-Method": "MERGE" } });
  else await api(`web/lists/getbytitle('${STORE.LIST}')/items`, { method: "POST", body, headers: hdr });
}
