# Rešerše: předtrénované modely pro detekci/segmentaci FVE v ortofotu (stav 2026-11-25)

Metoda: WebSearch + WebFetch stránek HF/GitHub. Nic nestaženo, nic neexportováno ani nespuštěno.
Stavy: OVĚŘENO = přečteno na stránce zdroje; NEOVĚŘENO = odvozeno / nenalezeno.

## Pořadí (očekávaná přesnost na ČÚZK 0,125–0,25 m/px)

### 1. gabrielkasmi/bdappv-models, složka segformer-b0 (doporučeno k exportu a testu jako první)
- URL: https://huggingface.co/gabrielkasmi/bdappv-models/tree/main/segformer-b0 , soubor `segformer_ign_best.pth` = 14,9 MB (OVĚŘENO). Vedle config.yaml, evaluate.py, metrics.json.
- Architektura: SegFormer MiT-B0 (smp, encoder mit_b0, imagenet), 1 třída, maska (segmentace pixelů). Vstup 416x416 RGB, ImageNet normalizace, výstup 1-kanálový logit, práh sigmoid >= 0,5 (OVĚŘENO z README/config.yaml).
- Licence: váhy CC-BY-4.0, kód MIT (OVĚŘENO). Dataset BDAPPV: IGN část použitelná i komerčně; Google část CC-BY-NC 4.0 (OVĚŘENO z karty repozitáře).
- Trénink: BDAPPV, IGN BD ORTHO (Francie), ortofoto; rozlišení v kartě neuvedeno (IGN BD ORTHO je 0,2 m - NEOVĚŘENO z karty), rooftop FVE.
- Metriky (IGN test, 1239 pozitivních): IoU 0,7356, pixel F1 0,8437 (reference protokol); pixel-agregované IoU 0,7445, F1 0,8535, precision 0,8705, recall 0,8372. Pozor: testovací sada obsahuje JEN pozitivní snímky, falešné poplachy na negativních scénách neměřeny; jeden běh seed 42 (OVĚŘENO).
- Export do ONNX: lehký (15 MB, standardní transformer enkodér + all-MLP dekodér, smp/HF kompatibilní); torch.onnx.export s pevným 416x416 - očekávám bez potíží, NEOVĚŘENO. Vhodné pro onnxruntime-web (WASM/WebGPU).
- Slabina: jen střešní FVE; pozemní solární parky nejsou v BDAPPV pokryty.

### 2. gabrielkasmi/bdappv-models: deeplab_ign_best.pth (DeepLabV3-ResNet101)
- 245 MB (OVĚŘENO), vstup 400x400, IGN->IGN IoU 0,735 / F1 0,844; Google->Google IoU 0,884 / F1 0,937 (ale Google->IGN jen 0,561 / 0,709 = špatná přenositelnost; Google váhy CC-BY-NC). Váhy inicializované z Mayer et al. (licenci checkpointů Mayer ověřit zvlášť).
- Architektura torchvision deeplabv3_resnet101, export do ONNX standardní, ale 245 MB je pro prohlížeč těžké (lze fp16/int8 kvantizace, NEOVĚŘENO). Přesnost ~stejná jako SegFormer-B0 -> B0 je lepší volba pro web.
- Načtení: `model.py` v repu, `load_segmentation_model("ign")`.

### 3. kdmayer/3D-PV-Locator (Mayer et al., Applied Energy 2022), DeepLabV3 segmentace + InceptionV3 klasifikace
- Váhy: `s3://pv4ger/NRW_models/deeplabv3_weights.tar` a `inceptionv3_weights.tar`, bucket "requester pays" (vyžaduje AWS účet/credentials; nelze stáhnout bez nich) (OVĚŘENO z README). Velikost neuvedena.
- Trénink: letecké snímky Severní Porýní-Vestfálsko, 10 cm/px (openNRW), střešní FVE; blízká doména (evropská střešní FVE, 0,1 m -> pro ČÚZK 0,125-0,25 m bude třeba resamplovat/škálovat).
- Licence: repozitář MIT; licence vah a dat samostatně neuvedena (NEOVĚŘENO). Metriky v README nejsou (v článku).
- Pozn.: BDAPPV modely jsou z těchto vah dotrénovány, takže zisk oproti 1. je nejistý; zajímavé jen jako doplněk (NRW doména, 0,1 m).

## Ostatní zjištěné (nižší priorita)
- Krikau & Keller (KIT, 2025): U-Net++ ResNet50, duální hlava střešní + pozemní FVE, 0,2 m letecké snímky Hesensko: balanced accuracy 87,52 %, F1 RTPV 75,75 %, GMPV 88,65 %. Váhy/kód NENALEZENY. Anotace (bez snímků, 0,2 m, Hesensko+NRW) existují jako dataset na KIT repozitáři -> kandidát pro vlastní dotrénování; dataset: https://publikationen.bibliothek.kit.edu/1000188161 (licenci neověřeno). Jediný, kdo pokrývá pozemní parky 0,2 m v Německu.
- giswqs/geoai `solar_panel_detection.pth` 176 MB (pickle), "solar panel detection USA RGB"; geobase/solar-panel-detection je jeho ONNX (45,5 MB, kvantizovaný) - už známé. Trénink USA (NAIP), doména horší.
- Esri Solar Panel Detection USA (.dlpk): Mask R-CNN, 5-15 cm drone/aerial, USA, AP 0,76, výstup bboxy; licence nenalezena; závislé na ArcGIS (OVĚŘENO z doc.arcgis.com). Nedoporučeno.
- StephanST/pools_and_solarpanels_satellite: YOLOv8l-p2, MIT, satelitní (SAHI), bez metrik, velikost/rozlišení neuvedeno. Satelit, ne ortofoto.
- Raidenop/solar-panels-rtdetr: RT-DETR r50vd, Apache-2.0, jen 112 trénovacích snímků, 6 tříd (vady) - nevhodné.
- constant17e/YOLO11nOBB_PhotovoltaicModuleDetection: neprozkoumáno (NEOVĚŘENO), jen název.
- Jiang et al. PV01/PV03/PV08 (ESSD 2021): dataset Zenodo 5171712 (0,1/0,3/0,8 m, Čína), váhy NENALEZENY; autoři uvádějí nepřenositelnost mezi rozlišeními.
- DeepSolar (Stanford), Open Climate Fix: OCF má jen předpovědní modely (PVNet), žádné segmentační váhy nenalezeny. SolarFormer: kód "po přijetí" (nedostupné). Duke/Bradbury, DeepSolar Německo, TorchGeo solar: nenalezeno v tomto průchodu (NEOVĚŘENO, neprohledáno do hloubky).

## Doporučený další krok
1. Stáhnout `segformer_ign_best.pth` (15 MB) + `config.yaml`; sestavit smp.Segformer(encoder_name="mit_b0", classes=1), exportovat ONNX (416x416, opset 17), ověřit shodu s PyTorch a spustit na vzorcích ČÚZK ortofota (střechy domů, průmysl, pozemní park) při 0,125 i 0,25 m/px (zkusit škálování ~0,2 m, neboť IGN je kolem 0,2 m).
2. Porovnat s DeepLabV3-IGN (kvantizace) jen pokud B0 selže.
3. Pokud pozemní parky selžou (BDAPPV je neobsahuje), dotrénovat B0 na KIT anotacích / vlastních ČÚZK datech.
