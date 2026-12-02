# Kandidátní modely pro detekci FV panelů (onnxruntime-web)

Export: ultralytics 8.4.218 (YOLO26 podporováno, upgrade nebyl potřeba), Python 3.13, opset 12, dynamic=False, simplify=False, nms=False.
Předzpracování testu: prostý resize na imgsz (bez letterboxu), RGB /255, NCHW. Vstup u všech: `images` float32.

## 1. cyrille37_yolo26l_solar_panel-s4.onnx (99 289 741 B, ~95 MB)
- Zdroj: https://huggingface.co/Cyrille37/solar-panels-IGN-bdortho (soubor yolo26l_solar_panel-s4.pt), licence MIT
- Trénink: francouzské ortofoto IGN BD ORTHO. Task: detect, třídy: {0: solar-panel}, imgsz 640
- Vstup `images` [1,3,640,640]; výstup `output0` [1,300,6]
- Formát: YOLO26 end-to-end (NMS-free): řádek = x1,y1,x2,y2,score,cls (v pixelech vstupu 640; ověřte souřadnice v dekodéru, nekontrolováno proti obrazu). NMS není potřeba, jen práh skóre.
- pv_rooftops_canberra.jpg: max skóre 0.492, boxů >0.25: 3
- nopv_farmland_aerial.jpg: max skóre 0.256, boxů >0.25: 1 (hraniční falešný poplach)

## 2. agademer_v26l_segment_300ep.onnx (112 150 245 B, ~107 MB)
- Zdroj: https://huggingface.co/agademer/yolo-remote-sensing-photovoltaic (yolo-remote-sensing-photovoltaic-v26l-solar-farms-and-cities-v20260403-segment-300_epochs.pt), licence CC-BY-4.0 (nutná atribuce)
- Task: segment, třídy {0: building, 1: photovoltaic panel}, imgsz 960 (ortofoto IGN 960x960)
- Vstup `images` [1,3,960,960]; výstupy `output0` [1,300,38], `output1` [1,32,240,240] (proto masky)
- Formát: YOLO26 end-to-end segment: řádek = x1,y1,x2,y2,score,cls + 32 koeficientů masky; masky = sigmoid(coef @ proto). NMS-free.
- pv_rooftops_canberra.jpg: třída PV max 0.269, >0.25: 2; building max 0.587, >0.25: 13
- nopv_farmland_aerial.jpg: PV max 0.001, building max 0.016, boxů >0.25: 0
- Pozn.: v repu jsou i varianty segment 10 a 100 epoch (nestaženo/neexportováno).

## 3. agademer_v8l_detect_1000ep.onnx (174 884 416 B, ~167 MB)
- Zdroj: stejný repo (yolo-remote-sensing-photovoltaic-v8l-solar-farms-and-cities-v20260331-detect-1000_epochs.pt), CC-BY-4.0
- Task: detect, třídy {0: building, 1: photovoltaic panel}, imgsz 960
- Vstup `images` [1,3,960,960]; výstup `output0` [1,6,18900]
- Formát: klasický YOLOv8 [1,4+nc,N]: cx,cy,w,h + 2 skóre tříd, bez objectness; je nutný vlastní NMS.
- pv_rooftops_canberra.jpg: PV max 0.794, kotev >0.25 před NMS: 18; building max 0.889, 165 (před NMS, nejde o počet objektů)
- nopv_farmland_aerial.jpg: PV max 0.002, building max 0.006, 0 >0.25
- Pozn.: v repu je i varianta detect 100 epoch (nevyzkoušeno).

## Poznámky
- Všechny tři ONNX se načetly v onnxruntime (CPU) a inference proběhla; vizuální kontrola boxů proti obrázku NEPROVEDENA (UNVERIFIED), ani test v onnxruntime-web (WASM/WebGPU) a opset 12 kompatibilita s ORT-web UNVERIFIED.
- Velikosti 95-167 MB jsou velké pro prohlížeč; FP16/INT8 kvantizace neprovedena.
- Vybrané agademer varianty = nejdelší trénink (300 / 1000 epoch); nesrovnáno s ostatními.
- Pracovní .pt a skripty: scratchpad/dl/{cyrille,agademer}, scratchpad/scripts (exp.py, chk.py).

## 4. bdappv_segformer_b0_ign.onnx (14 992 951 B, ~15 MB) - segmentace masky, BDAPPV
- Zdroj: https://huggingface.co/gabrielkasmi/bdappv-models, podsložka segformer-b0/ (segformer_ign_best.pth 14 914 662 B + config.yaml + evaluate.py). Licence dle MODELS.md: váhy CC-BY-4.0, kód MIT.
- Architektura ověřena z evaluate.py: `smp.Segformer(encoder_name="mit_b0", encoder_weights=None, in_channels=3, classes=1)`, state_dict načten bez prefixů; **missing keys: [], unexpected keys: []** (strict). smp 0.6.0, timm 1.0.31, torch 2.15.0, onnx 1.23.2, onnxruntime 1.32.0 (Python).
- Předzpracování v evaluate.py: resize na 416x416, ToTensor, ImageNet mean/std; práh sigmoid 0,5 (config.yaml threshold 0.5).
- Export: torch.onnx.export (legacy TorchScript, dynamo=False), **opset 17** (zkoušen jen 17, opset 12 nezkoušen; LayerNormalization je nativní od opsetu 17), vstup `input` [1,3,416,416], výstup `logits` [1,1,416,416] (už upsamplovaný na plné rozlišení, bez dalšího resize). Operátory: Add, Concat, Constant, Conv, Div, Erf, Gather, LayerNormalization, MatMul, Mul, Relu, Reshape, Resize, Shape, Slice, Softmax, Transpose. onnx.checker prošel.
- Shoda ONNX vs PyTorch na pv_rooftops_canberra.jpg (resize 416): max abs diff logitů **8,3e-5** (rozsah logitů -31,3 .. 15,7), ORT CPU.
- Konfigurace: bdappv_segformer_b0_ign.json (minAreaPx=100 px = 4 m² při 0,2 m/px; hodnota je můj odhad, nekalibrovaná). Postprocess: segmask_post.py (sigmoid, práh, connected components 8-souvislost, filtr malých, bbox + plocha + průměrná pravděpodobnost). Test: dlaždice 416 px v nativním rozlišení bez letterboxu, překryv jen u posledního řádku/sloupce, logity ve překryvu max.
- Výsledky (GSD nastaveno 0,2 m/px pro výpočet m², pro tyto snímky reálné GSD neznámé, takže m² jsou orientační):
  - 01_fve_brno_turany_park.jpg (1500x1500, 16 dlaždic): 182 komponent, 34,6 % plochy, 31 147 m² @0,2. Pravá/střední část (světlé panely) segmentována velmi dobře; levá část s tmavými/modravými stoly panelů z velké části NEDETEKOVÁNA nebo roztříštěna (vizuální kontrola overlaye).
  - pv_rooftops_canberra.jpg (1280x853): 22 komponent, 669 m² @0,2; detekuje část panelů (hlavně modré v červených střechách), řada panelů na jiných střechách vynechána (vizuálně; snímek je dronový s mnohem jemnějším GSD než 0,2 m, tj. mimo doménu).
  - pv_rooftop_northampton_airport.jpg: 9 komponent, 12,9 % plochy; pv_park_jabel_aerial.jpg: 19 komponent, 3,6 %.
  - nopv_farmland_aerial.jpg: 1 komponenta 292 px (malý falešný poplach, score 0,84, jen nad minAreaPx=100; při minAreaPx>=300 by zmizela).
  - Overlaye: models/candidates/bdappv_overlays/*_overlay.png (červeně maska, žlutě bbox). Vizuálně zkontrolovány jen Brno a Canberra; ostatní tři overlaye jen číselně.
- NEOVĚŘENO: běh v onnxruntime-web (WASM/WebGPU), opset 12, rychlost v prohlížeči, přesnost na ČÚZK ortofotu 0,125/0,25 m (adresář ~/Downloads/ortofoto-fve-test/ obsahoval jen 01_fve_brno_turany_park.jpg, jeho GSD a zdroj neznám), metriky mimo IGN, falešné poplachy na negativních scénách (testován jediný snímek). Tmavé/modré panely a pozemní parky jsou zjevná slabina (BDAPPV je střešní FVE).
- Pracovní skripty: scratchpad/scripts/{export.py,run.py}, váhy scratchpad/dl2/bdappv/.
