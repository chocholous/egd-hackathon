import re,sys,json
snap=sys.argv[1]
src=open(f'{snap}/local.js').read()
# ort loader
start=src.index('const ORT_VERSION'); end=src.index('let ortPromise')
src=src[:start]+src[end:]
lo=src.index('function loadOrt()'); le=src.index('// Registr modelů')
src=src[:lo]+'''let assetBase = "";
// Nastaví složku s models.json, modely a ort .wasm (SiteAssets webu, stejný origin).
export function configure(base) {
  const b = base.endsWith("/") ? base : base + "/";
  if (b !== assetBase) { assetBase = b; sessions.clear(); }
  ort.env.wasm.wasmPaths = { wasm: assetBase + "ort-wasm-simd-threaded.asyncify.wasm" };
  ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1;
  ort.env.wasm.proxy = false;
}
function loadOrt() { return Promise.resolve(ort); }

'''+src[le:]
for a,b in [('fetchNet("models/models.json"','fetchNet(assetBase + "models.json"'),('fetchNet("models/model.json"','fetchNet(assetBase + "model.json"'),('from "./net.js"','from "./net"'),('const url = "models/" + cfg.file;','const url = assetBase + cfg.file;'),
          # "const ort = window.ort" by se změnilo na "const ort = ort" (TDZ: Cannot access before initialization) → modul ort stačí
          ('const ort = window.ort, size','const size'),('const cpuBase = () => ORT_BASE;','const cpuBase = () => assetBase;'),('const mainWasm = () => null;','const mainWasm = () => assetBase + "ort-wasm-simd-threaded.asyncify.wasm";')]:
    assert a in src,a; src=src.replace(a,b)
hdr='''// @ts-nocheck
/* eslint-disable */
// GENEROVÁNO z ../../../../local.js (snapshot spfx/%s) skriptem port.py — logiku neupravuj ručně, přegeneruj.
// Rozdíly: onnxruntime-web přibalený z npm, cesty z configure(assetBase), numThreads 1 bez crossOriginIsolation.
import * as ort from "onnxruntime-web/webgpu";
''' % snap
open('src/webparts/detekceFve/detector.ts','w').write(hdr+src)

# ---------- UI: app.js + index.html + style.css → ui.ts ----------
# app.js má nahoře importy a pomocníky vázané na document; vše pod značkou TĚLO je čisté a jde do mount(root).
app=open(f'{snap}/app.js').read()
MARK='// ===== TĚLO =====\n'
assert MARK in app; ui=app[app.index(MARK)+len(MARK):]
html=open(f'{snap}/index.html').read()
body=html[html.index('<div class="app">'):html.index('<script type="module"')]
css=open(f'{snap}/style.css').read()
def scope(css):
    css=re.sub(r'/\*.*?\*/','',css,flags=re.S)  # komentáře pryč (jinak se nalepí na selektor / @media)
    css=css.replace(':root{','.egdfve{').replace('body{margin:0;','.egdfve{')
    def pre(sel): return ','.join(s.strip() if s.strip().startswith('.egdfve') else '.egdfve '+s.strip() for s in sel.split(','))
    def block_end(t,j):
        depth=1;k=j+1
        while depth: depth+= {'{':1,'}':-1}.get(t[k],0); k+=1
        return k
    def rules(t):
        r=''; i=0
        while i<len(t):
            if t[i].isspace(): i+=1; continue
            j=t.index('{',i); sel=t[i:j].strip()
            if sel.startswith('@media') or sel.startswith('@container'):
                k=block_end(t,j); r+=sel+'{'+rules(t[j+1:k-1])+'}\n'; i=k
            elif sel.startswith('@'):            # @keyframes apod. beze změny
                k=block_end(t,j); r+=t[i:k]+'\n'; i=k
            else:
                k=t.index('}',j); body_=t[j+1:k]
                r+=('.egdfve,.egdfve *' if sel=='*' else pre(sel))+'{'+body_+'}\n'; i=k+1
        return r
    return rules(css)
scoped=scope(css)
IMPORTS=''.join(re.sub(r'from "\./([a-z]+)\.js"', lambda m: 'from "./%s"' % ('detector' if m.group(1)=='local' else m.group(1)), l)+'\n' for l in app.splitlines() if l.startswith('import '))
hdr2='''// @ts-nocheck
/* eslint-disable */
// GENEROVÁNO z ../../../../app.js + index.html + style.css (snapshot spfx/%s) skriptem port.py — přegeneruj, neupravuj ručně.
%sexport const CSS = %s;
export const HTML = %s;
export function mount(root) {
const $ = (id) => root.querySelector("#" + id);
const qa = (sel) => [...root.querySelectorAll(sel)];
const cleanups = [];
const on = (t, ev, fn, o) => { t.addEventListener(ev, fn, o); cleanups.push(() => t.removeEventListener(ev, fn, o)); };
const LS = {
  get(k, d = "") { try { return localStorage.getItem(k) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* ignorováno */ } },
};
''' % (snap, IMPORTS, json.dumps(scoped, ensure_ascii=False), json.dumps('<div class="egdfve">'+body+'</div>', ensure_ascii=False))
open('src/webparts/detekceFve/ui.ts','w').write(hdr2+ui+'\nreturn () => { for (const f of cleanups.splice(0)) f(); };\n}\n')
tab=open(f'{snap}/tabulka.js').read()
open('src/webparts/detekceFve/tabulka.ts','w').write('// @ts-nocheck\n/* eslint-disable */\n// GENEROVÁNO z ../../../../tabulka.js (snapshot spfx/%s) skriptem port.py — přegeneruj, neupravuj ručně.\n' % snap + tab)
# adresa -> snímek (ortofoto ČÚZK), modul beze změny
orto=open(f'{snap}/ortofoto.js').read()
for a in ('truortho','net'):
    assert f'from "./{a}.js"' in orto; orto=orto.replace(f'from "./{a}.js"',f'from "./{a}"')
tru=open(f'{snap}/truortho.js').read()
assert 'from "./net.js"' in tru; tru=tru.replace('from "./net.js"','from "./net"')
net=open(f'{snap}/net.js').read()
sto=open(f'{snap}/store.js').read()
eru=open(f'{snap}/eru.js').read()
assert 'from "./net.js"' in eru; eru=eru.replace('from "./net.js"','from "./net"')
open('src/webparts/detekceFve/eru.ts','w').write('// @ts-nocheck\n/* eslint-disable */\n// GENEROVÁNO z ../../../../eru.js (snapshot spfx/%s) skriptem port.py — přegeneruj, neupravuj ručně.\n' % snap + eru)
assert 'from "./net.js"' in sto; sto=sto.replace('from "./net.js"','from "./net"')
open('src/webparts/detekceFve/store.ts','w').write('// @ts-nocheck\n/* eslint-disable */\n// GENEROVÁNO z ../../../../store.js (snapshot spfx/%s) skriptem port.py — přegeneruj, neupravuj ručně.\n' % snap + sto)
for m in ('osm', 'place', 'pv', 'krovak'):   # moduly předpočítaných dat, místa a převodu souřadnic
    src=re.sub(r'from "\./([a-z]+)\.js"', r'from "./\1"', open(f'{snap}/{m}.js').read())
    open(f'src/webparts/detekceFve/{m}.ts','w').write('// @ts-nocheck\n/* eslint-disable */\n// GENEROVÁNO z ../../../../%s.js (snapshot spfx/%s) skriptem port.py — přegeneruj, neupravuj ručně.\n' % (m, snap) + src)
open('src/webparts/detekceFve/net.ts','w').write('// @ts-nocheck\n/* eslint-disable */\n// GENEROVÁNO z ../../../../net.js (snapshot spfx/%s) skriptem port.py — přegeneruj, neupravuj ručně.\n' % snap + net)
open('src/webparts/detekceFve/truortho.ts','w').write('// @ts-nocheck\n/* eslint-disable */\n// GENEROVÁNO z ../../../../truortho.js (snapshot spfx/%s) skriptem port.py — přegeneruj, neupravuj ručně.\n' % snap + tru)
open('src/webparts/detekceFve/ortofoto.ts','w').write('// @ts-nocheck\n/* eslint-disable */\n// GENEROVÁNO z ../../../../ortofoto.js (snapshot spfx/%s) skriptem port.py — přegeneruj, neupravuj ručně.\n' % snap + orto)
