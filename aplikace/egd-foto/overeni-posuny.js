// Měření posunů při kontrole jedné adresy (spouští se v konzoli / javascript_tool na stránce appky).
// Vrací: dobu kontroly, rozsah pozic a velikostí sledovaných prvků a součet layout-shift.
async function egdMeasureShifts(address) {
  const q = (s, r = document) => r.querySelector(s), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  q("#spGo")?.click(); q("#tabOne").click(); q("#results").replaceChildren();
  const a = q("#addr"); a.value = address; a.dispatchEvent(new Event("input", { bubbles: true })); await sleep(1500);
  let cls = 0; const po = new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) cls += e.value; });
  po.observe({ type: "layout-shift", buffered: false });
  const t0 = performance.now(); q("#addrGo").click();
  let card = null; while (!card && performance.now() - t0 < 5000) { await sleep(10); card = q("#results .check"); }
  const track = {}, rec = (name, el) => {
    if (!el || el.offsetParent === null) return; const r = el.getBoundingClientRect(); if (!r.width) return;
    const t = (track[name] ||= { x: [], y: [], w: [], h: [] }); t.x.push(r.x); t.y.push(r.y); t.w.push(r.width); t.h.push(r.height);
  };
  const visImg = () => (q(".outcome:not([hidden]) .imgwrap", card) || q(".progress:not([hidden]) .live:not([hidden])", card));
  let done = false; const frames = [];
  const tick = () => {
    const vis = visImg(); rec("snímek", vis); rec("slot", q(".outcome:not([hidden]) .slot", card) || q(".progress:not([hidden]) .slot", card));
    rec("nadpis", q(".chead .title", card)); rec("stav/verdikt", q(".outcome:not([hidden]) .verdict", card) || q(".progress:not([hidden]) .verdict", card));
    rec("karta", card);
    frames.push(Math.round(performance.now() - t0));
    if (!done) setTimeout(tick, 16);
  };
  tick();
  while (q(".outcome", card).hidden && performance.now() - t0 < 60000) await sleep(100);
  await sleep(1200); done = true; po.disconnect();
  const span = (v) => (v.length ? Math.round((Math.max(...v) - Math.min(...v)) * 10) / 10 : null);
  const out = { trvani_ms: frames.at(-1), layout_shift: Math.round(cls * 1000) / 1000 };
  for (const [k, t] of Object.entries(track)) out[k] = { posun_x: span(t.x), posun_y: span(t.y), zmena_sirky: span(t.w), zmena_vysky: span(t.h), vzorku: t.x.length };
  return out;
}
