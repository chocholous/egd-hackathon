# Detekce FVE – SPFx web part (lab)

Stránka: https://pavelchocholousgmail.sharepoint.com/sites/egd01-dev/SitePages/detekce-fve.aspx

## Co to je
- SPFx 1.23.2 (Heft, Node 22), bez Reactu. Řešení `egd-foto-detekce-fve-client-side-solution`,
  solution ID `505027e4-7a89-414e-88a6-683f22b4d4d6`, web part ID `88d8a6c5-3a1c-4c87-a565-076056459cb1`,
  app ID v tenant katalogu `4ed628d2-da41-4e9b-89c5-0f583b66b391`.
- `src/webparts/detekceFve/detector.ts` a `ui.ts` jsou **generované** z kořenové appky
  (`local.js`, `app.js`, `index.html`, `style.css`) skriptem `overeni/port.py` ze snapshotu
  `snapshot-root-*`. Ručně je neupravuj. Detektor Claude (API klíč v prohlížeči) je vynechaný.
- onnxruntime-web 1.31.1 je přibalený z npm (`onnxruntime-web/webgpu`, glue je v bundlu). Webpack přibalí
  i kopii `.wasm` do ClientSideAssets, ale appka bere wasm ze SiteAssets (`ort.env.wasm.wasmPaths`).
  WebGPU, při selhání wasm; `numThreads` 1 (SharePoint nemá crossOriginIsolation).
- Modely, `models.json` a wasm leží v `/sites/egd01-dev/SiteAssets/egd-foto/` (+ `candidates/`), stejný origin.
  Jinou složku lze nastavit vlastností web partu `assetBaseUrl`.

## Přestavění po změně kořenové appky
```bash
cd aplikace/egd-foto/spfx   # z kořene repa
S=snapshot-root-$(date +%Y%m%d-%H%M); mkdir -p $S/models
cp ../index.html ../app.js ../local.js ../style.css $S/ && cp ../models/models.json $S/models/
python3 overeni/port.py $S
# zvedni version v config/package-solution.json (např. 1.0.0.1)
npm run build          # → sharepoint/solution/egd-foto-detekce-fve.sppkg
```

## Nasazení (jen přes tools/lab-m365.sh)
```bash
L=<pracovní repo>/tools/lab-m365.sh
CAT=https://pavelchocholousgmail.sharepoint.com/sites/apps
W=https://pavelchocholousgmail.sharepoint.com/sites/egd01-dev
# soubory modelů (nové složky; --overwrite false nepřepíše existující soubory)
$L spo folder add --webUrl $W --parentFolderUrl /sites/egd01-dev/SiteAssets --name egd-foto
$L spo folder add --webUrl $W --parentFolderUrl /sites/egd01-dev/SiteAssets/egd-foto --name candidates
$L spo file add --webUrl $W --folder /sites/egd01-dev/SiteAssets/egd-foto --path ../models/models.json --overwrite false
#   … stejně yolov8s-seg-solar-panels.onnx, node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.asyncify.wasm,
#   a 4 soubory z ../models/candidates/*.onnx do …/egd-foto/candidates (paralelně: xargs -P 4 -n 1)
# Web neměl knihovnu Site Assets: POST $W/_api/web/lists/EnsureSiteAssetsLibrary (přes $L request --method post)
# aplikace
$L spo app add --filePath sharepoint/solution/egd-foto-detekce-fve.sppkg --appCatalogScope tenant --appCatalogUrl $CAT --overwrite
$L spo app deploy --id 4ed628d2-da41-4e9b-89c5-0f583b66b391 --appCatalogScope tenant --appCatalogUrl $CAT
$L spo app install --id 4ed628d2-da41-4e9b-89c5-0f583b66b391 --siteUrl $W --appCatalogScope tenant   # poprvé
$L spo app upgrade --id 4ed628d2-da41-4e9b-89c5-0f583b66b391 --siteUrl $W --appCatalogScope tenant   # při redeployi
# stránka (jen poprvé; pořadí Article → sekce → web part → publish)
$L spo page add --webUrl $W --name detekce-fve.aspx --title "Detekce FVE" --layoutType Article
$L spo page section add --webUrl $W --pageName detekce-fve.aspx --sectionTemplate OneColumnFullWidth --order 1
$L spo page clientsidewebpart add --webUrl $W --pageName detekce-fve.aspx --webPartId 88d8a6c5-3a1c-4c87-a565-076056459cb1 --section 1 --column 1
$L spo page set --webUrl $W --name detekce-fve.aspx --publish
```

## Přístup
Skupina Návštěvníci (Id 4, role Čtení) na egd01-dev **už před nasazením** obsahovala
`c:0-.f|rolemanager|spo-grid-all-users/972a674c-7b85-4e56-a31f-b2f95b42fd1e` („Všichni kromě externích
uživatelů“). Ověřeno čtením `_api/web/sitegroups(4)/users`.

## CSP
Hlavičky stránky SharePointu jsem nezměřil (viz níže). Appka nenačítá nic z cizího originu
(ort je v bundlu, modely i wasm jsou na stejném webu), takže Trusted script sources by neměly být potřeba.
Je to jen odhad, neověřeno.

## Ověření
`overeni/overit.mjs <klon-profilu> <url> --csp --soubory a.jpg,b.jpg` nahraje snímky do web partu,
přečte výsledek a konzoli a uloží screenshot do `overeni/`. **Na egd01-dev zatím neproběhlo:**
admin profily vracejí 403 a spuštění pod profily účastníků (egd01, tomas.prochazka) zablokovalo
oprávnění agenta.
