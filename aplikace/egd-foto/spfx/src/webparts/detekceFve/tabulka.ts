// @ts-nocheck
/* eslint-disable */
// GENEROVÁNO z ../../../../tabulka.js (snapshot spfx/snapshot-root-20261126-172259) skriptem port.py — přegeneruj, neupravuj ručně.
// Čtení tabulky adres z Excelu (.xlsx) nebo CSV v prohlížeči, bez knihovny.
// .xlsx = zip s XML; rozbalí ho DecompressionStream("deflate-raw"), XML přečte DOMParser. Čte první list.
// Vrací { headers: string[], rows: string[][] } (všechny hodnoty jako text).

export async function readTable(file) {
  const name = (file.name || "").toLowerCase();
  if (name.endsWith(".xlsx") || name.endsWith(".xlsm")) return readXlsx(await file.arrayBuffer());
  if (name.endsWith(".xls")) throw new Error("Starý formát .xls neumíme. V Excelu ho prosím uložte jako .xlsx nebo .csv.");
  return readCsv(await file.text());
}

// ---------- CSV ----------
export function readCsv(text) {
  text = text.replace(/^﻿/, "");
  const first = text.split(/\r?\n/, 1)[0] || "";
  const delim = [";", "\t", ","].map((d) => [d, first.split(d).length]).sort((a, b) => b[1] - a[1])[0][0];
  const rows = []; let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === delim) { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") { if (ch === "\r" && text[i + 1] === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; }
    else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return split(rows.filter((r) => r.some((c) => c.trim())));
}

// ---------- XLSX ----------
async function unzip(buf) {
  const v = new DataView(buf), u8 = new Uint8Array(buf);
  let eocd = -1;
  for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 65557); i--) if (v.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error("Soubor není platný Excel (.xlsx).");
  const n = v.getUint16(eocd + 10, true); let p = v.getUint32(eocd + 16, true);
  const files = {}, dec = new TextDecoder();
  for (let k = 0; k < n; k++) {
    if (v.getUint32(p, true) !== 0x02014b50) break;
    const method = v.getUint16(p + 10, true), csize = v.getUint32(p + 20, true);
    const nlen = v.getUint16(p + 28, true), elen = v.getUint16(p + 30, true), clen = v.getUint16(p + 32, true), off = v.getUint32(p + 42, true);
    const fname = dec.decode(u8.subarray(p + 46, p + 46 + nlen));
    files[fname] = { method, csize, off };
    p += 46 + nlen + elen + clen;
  }
  return async (fname) => {
    const f = files[fname]; if (!f) return null;
    const start = f.off + 30 + v.getUint16(f.off + 26, true) + v.getUint16(f.off + 28, true);
    const data = u8.subarray(start, start + f.csize);
    if (f.method === 0) return dec.decode(data);
    if (f.method !== 8) throw new Error("Excel používá nepodporovanou kompresi.");
    const s = new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    return await new Response(s).text();
  };
}

const xml = (s) => new DOMParser().parseFromString(s, "application/xml");
const byTag = (node, tag) => [...node.getElementsByTagNameNS("*", tag)];
const colIndex = (ref) => { let n = 0; for (const ch of ref.replace(/\d+$/, "")) n = n * 26 + (ch.charCodeAt(0) - 64); return n - 1; };

async function readXlsx(buf) {
  const get = await unzip(buf);
  const wb = await get("xl/workbook.xml");
  if (!wb) throw new Error("Soubor není platný Excel (.xlsx).");
  const sheet0 = byTag(xml(wb), "sheet")[0];
  const rid = sheet0?.getAttribute("r:id") || sheet0?.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "id");
  let target = "worksheets/sheet1.xml";
  const rels = await get("xl/_rels/workbook.xml.rels");
  if (rels && rid) { const r = byTag(xml(rels), "Relationship").find((e) => e.getAttribute("Id") === rid); if (r) target = r.getAttribute("Target"); }
  const path = target.startsWith("/") ? target.slice(1) : "xl/" + target.replace(/^\.\//, "");
  const ss = await get("xl/sharedStrings.xml");
  const shared = ss ? byTag(xml(ss), "si").map((si) => byTag(si, "t").map((t) => t.textContent).join("")) : [];
  const sh = await get(path);
  if (!sh) throw new Error("V Excelu jsme nenašli žádný list.");
  const rows = [];
  for (const r of byTag(xml(sh), "row")) {
    const row = [];
    for (const c of byTag(r, "c")) {
      const t = c.getAttribute("t"), vEl = byTag(c, "v")[0];
      let val = "";
      if (t === "s") val = shared[+vEl?.textContent] ?? "";
      else if (t === "inlineStr") val = byTag(c, "t").map((x) => x.textContent).join("");
      else val = vEl?.textContent ?? "";
      row[colIndex(c.getAttribute("r") || "A1")] = val;
    }
    rows.push(Array.from(row, (x) => x ?? ""));
  }
  return split(rows.filter((r) => r.some((c) => String(c).trim())));
}

// První řádek = záhlaví (výchozí); prázdné nadpisy dostanou „Sloupec N“.
function split(rows) {
  if (!rows.length) return { headers: [], rows: [] };
  const w = Math.max(...rows.map((r) => r.length));
  const norm = rows.map((r) => Array.from({ length: w }, (_, i) => String(r[i] ?? "").trim()));
  const headers = norm[0].map((h, i) => h || `Sloupec ${i + 1}`);
  return { headers, rows: norm.slice(1) };
}

// Návrh, odkud brát adresu: { kind: "col", col } nebo { kind: "parts", cols: [ulice, číslo, obec, psč] }.
const ADDR_HEADS = ["adres", "address", "addr", "ruian", "adresni misto"];
const fold = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
export function guessAddress(headers, rows) {
  const h = headers.map(fold);
  // nadpis jako adresa / Adresa / address / RUIAN / adresní místo (bez ohledu na velikost písmen a diakritiku)
  const a = h.findIndex((x) => ADDR_HEADS.some((k) => x.includes(k)));
  if (a >= 0) return { kind: "col", col: a, byHeader: true };
  const find = (...keys) => h.findIndex((x) => keys.some((k) => x.includes(k)));
  const ulice = find("ulice"), cislo = find("cislo", "c.p", "cp", "popis"), obec = find("obec", "mesto", "misto"), psc = find("psc");
  if (obec >= 0 && (ulice >= 0 || cislo >= 0)) return { kind: "parts", cols: [ulice, cislo, obec, psc] };
  // jinak sloupec, kde je nejvíc textů s číslicí a písmeny
  let best = 0, bestScore = -1;
  headers.forEach((_, i) => { const s = rows.slice(0, 50).filter((r) => /\d/.test(r[i]) && /[a-zá-ž]/i.test(r[i])).length; if (s > bestScore) { best = i; bestScore = s; } });
  return { kind: "col", col: best };
}
export function addressOf(row, how) {
  if (how.kind === "col") return row[how.col] || "";
  const [u, c, o, p] = how.cols.map((i) => (i >= 0 ? row[i] : ""));
  return [[u, c].filter(Boolean).join(" "), [p, o].filter(Boolean).join(" ")].filter(Boolean).join(", ");
}

// CSV pro český Excel: středník, BOM, uvozovky kolem všeho.
export function toCsv(headers, rows) {
  const q = (s) => `"${String(s ?? "").replace(/"/g, '""')}"`;
  return "﻿" + [headers, ...rows].map((r) => r.map(q).join(";")).join("\r\n");
}
