"""Referencni postprocess pro segmask modely (BDAPPV SegFormer-B0): logity -> sigmoid -> prah ->
connected components (8-souvislost) -> zahozeni malych komponent -> bbox + plocha + skore.
Pouziti: python segmask_post.py obrazek.jpg [--gsd 0.2]  (dlazdice 416 px v nativnim rozliseni)."""
import json, sys, os
import numpy as np, cv2

HERE = os.path.dirname(os.path.abspath(__file__))
CFG = json.load(open(os.path.join(HERE, "bdappv_segformer_b0_ign.json")))
MEAN = np.array([0.485, 0.456, 0.406], np.float32)
STD = np.array([0.229, 0.224, 0.225], np.float32)


def preprocess(rgb_uint8):
    """HxWx3 uint8 RGB (416x416) -> [1,3,416,416] float32 (ImageNet norm)."""
    a = (rgb_uint8.astype(np.float32) / 255.0 - MEAN) / STD
    return a.transpose(2, 0, 1)[None].astype(np.float32)


def sigmoid(x):
    return 1.0 / (1.0 + np.exp(-x))


def postprocess(logits, threshold=None, min_area_px=None, gsd=None):
    """logits: [1,1,H,W] nebo [H,W]. Vraci dict: boxes (x,y,w,h,area_px,score,area_m2),
    total_pv_px (jen po filtru malych komponent), total_pv_m2 (je-li gsd), mask (uint8 0/1)."""
    threshold = CFG["maskThreshold"] if threshold is None else threshold
    min_area_px = CFG["minAreaPx"] if min_area_px is None else min_area_px
    prob = sigmoid(np.asarray(logits, np.float32).reshape(logits.shape[-2:]))
    m = (prob >= threshold).astype(np.uint8)
    n, lab, stats, _ = cv2.connectedComponentsWithStats(m, connectivity=8)
    boxes, keep = [], np.zeros_like(m)
    for i in range(1, n):
        x, y, w, h, area = (int(v) for v in stats[i])
        if area < min_area_px:
            continue
        sel = lab == i
        keep[sel] = 1
        boxes.append({"x": x, "y": y, "w": w, "h": h, "area_px": area,
                      "score": float(prob[sel].mean()),
                      "area_m2": area * gsd * gsd if gsd else None})
    total = int(keep.sum())
    return {"boxes": boxes, "total_pv_px": total,
            "total_pv_m2": total * gsd * gsd if gsd else None, "mask": keep}


if __name__ == "__main__":
    import onnxruntime as ort
    from PIL import Image
    path = sys.argv[1]
    gsd = float(sys.argv[sys.argv.index("--gsd") + 1]) if "--gsd" in sys.argv else CFG["targetGsd"]
    s = ort.InferenceSession(os.path.join(HERE, os.path.basename(CFG["file"])),
                             providers=["CPUExecutionProvider"])
    img = np.asarray(Image.open(path).convert("RGB").resize((CFG["inputSize"],) * 2))
    out = s.run(None, {CFG["inputName"]: preprocess(img)})[0]
    r = postprocess(out, gsd=gsd)
    print(json.dumps({k: v for k, v in r.items() if k != "mask"}, indent=1))
