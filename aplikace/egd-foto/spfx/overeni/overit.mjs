#!/usr/bin/env node
// Ověření web partu Detekce FVE na SharePointu pod klonem lab profilu (bez hesla, bez ukládání storage state).
// Použití: node overit.mjs <profil-adresar> <url> [--csp] [--soubory a.jpg,b.jpg] [--out dir] [--timeout ms]
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path';
const args = process.argv.slice(2);
const opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const [profile, url] = args.filter((a, i) => !a.startsWith('--') && !['--soubory', '--out', '--timeout'].includes(args[i - 1]));
const out = opt('--out', path.dirname(new URL(import.meta.url).pathname));
const soubory = (opt('--soubory', '') || '').split(',').filter(Boolean);
const timeout = Number(opt('--timeout', 300000));
const { chromium } = createRequire(path.join(process.env.HOME, 'Projects/egd-workshop/sondy/dokumenty/'))('playwright-core');
const ctx = await chromium.launchPersistentContext(profile,
  { executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, viewport: { width: 1400, height: 1000 } });
const p = ctx.pages()[0] ?? await ctx.newPage();
const t0 = Date.now(); const log = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}s]`, ...a);
const konzole = [];
p.on('console', (m) => konzole.push(`${m.type()}: ${m.text()}`));
p.on('pageerror', (e) => konzole.push(`pageerror: ${e.message}`));
const site = [];
p.on('response', (r) => { const u = r.url(); if (/SiteAssets|\.wasm|\.onnx|egd-foto-detekce|ClientSideAssets/i.test(u)) site.push(`${r.status()} ${r.headers()['content-type'] || ''} ${u}`); });
const resp = await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 120000 });
log('URL', p.url(), 'status', resp?.status());
if (args.includes('--csp')) {
  const h = resp?.headers() || {};
  for (const k of Object.keys(h)) if (/content-security|cross-origin|permissions-policy/i.test(k)) console.log(`HDR ${k}: ${h[k]}`);
}
await p.waitForSelector('.egdfve input[type=file]', { state: 'attached', timeout: 120000 }).catch((e) => log('web part nenalezen:', e.message.split('\n')[0]));
const vysledky = [];
for (const f of soubory) {
  const t1 = Date.now();
  const n0 = await p.locator('.egdfve .result').count();
  await p.locator('.egdfve input[type=file]').setInputFiles(f);
  try {
    await p.waitForFunction((n) => {
      const c = document.querySelectorAll('.egdfve .result');
      if (c.length <= n) return false;
      const s = c[0].querySelector('.status')?.textContent || '';
      return s === 'Hotovo' || !!c[0].querySelector('.err');
    }, n0, { timeout, polling: 1000 });
  } catch (e) { log('timeout', f); }
  const r = await p.evaluate(() => {
    const c = document.querySelector('.egdfve .result');
    return { soubor: c?.querySelector('.fname')?.textContent, status: c?.querySelector('.status')?.textContent,
      chyba: c?.querySelector('.err')?.textContent || null,
      souhrn: [...(c?.querySelectorAll('.vrow') || [])].map((s) => `${s.querySelector('span').textContent}=${s.querySelector('b').textContent}`),
      modely: [...(c?.querySelectorAll('.cmpt tbody tr') || [])].map((tr) => [...tr.querySelectorAll('td')].slice(1).map((td) => td.innerText.replace(/\s+/g, ' ').trim()).join(' | ')),
      radku: c?.querySelectorAll('tbody tr').length, meta: c?.querySelector('.meta')?.textContent, notes: c?.querySelector('.notes')?.textContent };
  });
  r.sekund = (Date.now() - t1) / 1000; vysledky.push(r); log('VYSLEDEK', JSON.stringify(r));
}
fs.mkdirSync(out, { recursive: true });
const shot = path.join(out, `stranka-${new Date().toISOString().replace(/[:.]/g, '-')}.png`);
await p.screenshot({ path: shot, fullPage: true }); log('shot', shot);
fs.writeFileSync(path.join(out, 'vysledky.json'), JSON.stringify({ url, vysledky, site, konzole }, null, 2));
console.log('ASSETY:\n' + site.join('\n'));
console.log('KONZOLE (error/warn):\n' + konzole.filter((k) => /^(error|warning|pageerror)/.test(k)).slice(0, 80).join('\n'));
await ctx.close();
