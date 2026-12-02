# Detekce fotovoltaiky z leteckých snímků

> **Ke stažení (veřejná kopie).** Zdrojáky jsou v této složce. Modely a hotový balíček SharePointu jsou kvůli
> velikosti (~450 MB) v [release egd-foto-1.0.0.28](https://github.com/chocholous/egd-hackathon/releases/tag/egd-foto-1.0.0.28):
>
> | Soubor z release | Kam patří (lokální appka) | Kam patří (SharePoint, `SiteAssets/egd-foto/`) |
> |---|---|---|
> | `egd-foto-detekce-fve.sppkg` | — | do katalogu aplikací, viz [spfx/DEPLOY.md](spfx/DEPLOY.md) |
> | `yolov8s-seg-solar-panels.onnx` | `models/` | `egd-foto/` |
> | `cyrille37_yolo26l_solar_panel-s4.onnx`, `agademer_v26l_segment_300ep.onnx`, `agademer_v8l_detect_1000ep.onnx`, `bdappv_segformer_b0_ign.onnx` | `models/candidates/` | `egd-foto/candidates/` |
> | `ort-wasm-simd-threaded.asyncify.wasm` | — (lokální appka bere onnxruntime z CDN) | `egd-foto/` |
> | `models.json` je v repu (`models/models.json`) | | `egd-foto/` |
>
> Stažení všeho najednou: `gh release download egd-foto-1.0.0.28 -R chocholous/egd-hackathon -D stazeno`
> (nebo jednotlivě `curl -LO https://github.com/chocholous/egd-hackathon/releases/download/egd-foto-1.0.0.28/<soubor>`).
>
> Licence modelů: finloop YOLOv8s-seg MIT (export Ultralytics nese značku AGPL-3.0), Cyrille37 YOLO26l MIT,
> agademer YOLOv8l/YOLO26l CC-BY-4.0, BDAPPV SegFormer-B0 váhy CC-BY-4.0 (zdroje v [models/candidates/CANDIDATES.md](models/candidates/CANDIDATES.md)).
> Data: ČÚZK (ortofoto, RÚIAN) CC-BY-4.0, OSM © přispěvatelé OpenStreetMap (ODbL), ERÚ veřejný registr, ukázkové
> snímky z Wikimedia Commons ([samples/SOURCES.md](samples/SOURCES.md)). Testovací adresy v `testdata/` jsou z veřejného registru ERÚ.

Jednostránková webová aplikace (čisté HTML + JS, bez build kroku). Nahrajete letecký snímek, ortofoto nebo satelitní snímek a Claude (vision) určí, zda obsahuje fotovoltaiku, kolik je instalací a kolik přibližně panelů, a vykreslí ohraničující rámečky.

## Spuštění

```sh
cd aplikace/egd-foto   # složka s touto appkou
python3 -m http.server 8765
```

Otevřete http://localhost:8765, zadejte API klíč Anthropic a přetáhněte snímek (nebo ho vložte ze schránky, případně vyberte soubory).

## Poznámky

- API klíč se ukládá jen do localStorage prohlížeče a odesílá se pouze na api.anthropic.com.
- Snímky se před odesláním zmenší (výchozí delší strana 1568 px). Pro velká ortofota zapněte dlaždicový režim (např. 2x2).
- Soubory: `index.html`, `app.js` (modul, objekt `detectors` s `claude` a placeholderem `local`), `style.css`.
- Odhady jsou orientační, vždy je ověřte ručně.

## Lokální detektor (výchozí)

Výchozí detektor běží celý v prohlížeči přes onnxruntime-web 1.31.1 (WebGPU, jinak wasm). Očekává YOLOv8 ONNX model:

- soubor `models/model.onnx` (není součástí repa; bez něj aplikace zobrazí chybu),
- konfigurace `models/model.json`: `file`, `inputSize`, `inputName`, `outputName` (null = první), `classes`, `outputLayout` (`yolov8` = `[1,4+nc,N]`, `yolov8_t` = `[1,N,4+nc]`),
- letterbox (šedá 114), práh skóre a IoU pro NMS v nastavení, posuvné okno 640 px s 20 % překryvem a globálním NMS (automaticky u snímků nad 1280 px).

Počet = počet detekcí. Claude zůstává jako volitelný detektor (vyžaduje API klíč).

## Více modelů a ensemble

Registr modelů je `models/models.json` (pole konfigurací; když chybí, použije se jediný model z `models/model.json`). V UI se modely zaškrtávají; relace se cachují po modelech a modely běží sekvenčně (relace modelů, které běh nepoužívá, se uvolní). Chybějící soubor modelu = viditelné varování u daného modelu, ostatní pokračují.

Pole: `id`, `label`, `file` (cesta relativně k `models/`), `inputSize`, `inputName`, `outputName`, `classes`, `pvClasses` (volitelné: indexy tříd, které se počítají jako FV), `outputLayout`, `weight` (váha ve WBF).

`outputLayout`: `yolov8` (`[1,4+nc,N]`), `yolov8_t` (`[1,N,4+nc]`), `yolo26` (end-to-end `[1,K,6+]`: x1,y1,x2,y2,score,cls, bez NMS; sloupce za šestým, např. 32 koeficientů masky, se ignorují), `auto` (`[1,K,6]` se pozná jako yolo26), `segmask` (sémantická segmentace: dlaždice nativního rozlišení bez letterboxu, ImageNet normalizace, sigmoid ≥ `maskThr` (výchozí 0,5), 8-souvislé komponenty → bboxy, zahodí se komponenty menší než `minAreaPx`; do overlaye se kreslí maska, v kartě je plocha PV v px; TTA se u segmask nepoužije).

Režimy: jeden model (první zaškrtnutý) / kombinace WBF / hlasování (clustery podpořené aspoň 2 různými modely). WBF: seřazení podle skóre, shlukování při IoU ≥ práh IoU z nastavení, fúzovaný box = průměr souřadnic vážený skóre, skóre = průměrné skóre × min(n_modelů_v_clusteru, M)/M. TTA = originál + horizontální + vertikální převrácení, fúze uvnitř modelu přes WBF (skóre pod prahem se zahodí).

Registrace kandidáta z `models/candidates/` (příklad):

```jsonc
// přidat do pole v models/models.json
{
  "id": "agademer-v8l-det",
  "label": "agademer YOLOv8l-det",
  "file": "candidates/agademer_v8l_detect_1000ep.onnx",
  "inputSize": 960,
  "inputName": "images",
  "outputName": "output0",
  "classes": ["building", "photovoltaic panel"],
  "pvClasses": [1],        // budovy se ignorují
  "outputLayout": "yolov8",
  "weight": 1
}
```

## Uživatelský režim (účetní)

Po nahrání snímku aplikace sama spustí všechny modely z `models/models.json` (sekvenčně, s průběhem "Model 2 z 5…"), každý s vlastním nastavením, a spojí je do jednoho výsledku: Fotovoltaika ANO/NE (většina modelů), počet instalací, odhadovaná plocha panelů (plocha rámečků × měřítko²; měřítko v m/px je pole nad nastavením, výchozí 0,25) a Jistota (podíl modelů shodných s výsledkem: ≥ 80 % vysoká, ≥ 60 % střední, jinak nízká). Pod tím je tabulka "Porovnání modelů" s přepínači, které zobrazí rámečky daného modelu (barva na model).

Technická nastavení (přepsání prahů, posuvné okno, TTA, výběr modelů, režim, uvolnění paměti, Claude + API klíč) jsou ve sbalené sekci "Pokročilé nastavení (pro správce)"; prázdné prahy = použije se nastavení z modelu.

Nastavení per model v `models/models.json`: `conf`, `iou`, `tile` (`auto`/`on`/`off`), `tta`, `maskThreshold`, `minAreaPx`, `desc` (popis pro tabulku). **Hodnoty `conf` 0.25, `iou` 0.45, `tile` auto jsou jen zástupné (placeholder) – doladit po vyhodnocení.** Stejně tak jsou zástupné hranice jistoty (80 %/60 %) a pravidlo "většina" (přísná většina úspěšně spuštěných modelů).
