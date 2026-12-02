#!/usr/bin/env python3
"""Číselníky a názvy z RÚIAN pro appku (place.js) – aby se při kontrole nemusely stahovat.

Obsah: pro vrstvy adresní místo (1), stavební objekt (3) a parcela (5) názvy polí a číselníky (coded values);
názvy ulic (4), katastrálních území (7), částí obcí (11) a obcí (12) podle kódu.
Výstup (JSON, gzip): { "date", "fields": { "<vrstva>": { "<pole>": [alias, {kód: text}] } }, "names": { "ulice": {kód: název}, "ku", "cast", "obec" } }

Použití: python3 ruian/ruian_meta.py ruian/ruian-meta.json.gz
"""
import datetime, gzip, json, sys, urllib.parse, urllib.request

URL = "https://ags.cuzk.gov.cz/arcgis/rest/services/RUIAN/MapServer"
FIELD_LAYERS = [1, 3, 5]
NAME_LAYERS = {"ulice": 4, "ku": 7, "cast": 11, "obec": 12}
PAGE = 50000         # po stránkách (služba povolí víc, ale odpověď je pak zbytečně velká)


def get(path, params):
    q = urllib.parse.urlencode({"f": "json", **params})
    with urllib.request.urlopen(f"{URL}/{path}?{q}", timeout=300) as r:
        j = json.load(r)
    if "error" in j:
        raise RuntimeError(j["error"])
    return j


def names(layer):
    out, off = {}, 0
    while True:
        fs = get(f"{layer}/query", {"where": "1=1", "outFields": "kod,nazev", "returnGeometry": "false",
                                    "orderByFields": "objectid", "resultOffset": off, "resultRecordCount": PAGE})["features"]
        out.update({str(f["attributes"]["kod"]): f["attributes"]["nazev"] for f in fs})
        if len(fs) < PAGE:
            return out
        off += PAGE


def main(dst):
    fields = {}
    for l in FIELD_LAYERS:
        j = get(str(l), {})
        fields[str(l)] = {f["name"]: [f.get("alias") or f["name"], {str(c["code"]): c["name"] for c in (f.get("domain") or {}).get("codedValues", [])}]
                          for f in j["fields"]}
    nm = {k: names(l) for k, l in NAME_LAYERS.items()}
    with gzip.open(dst, "wt", encoding="utf-8") as fh:
        json.dump({"date": datetime.date.today().isoformat(), "fields": fields, "names": nm}, fh, ensure_ascii=False, separators=(",", ":"))
    print("polí " + ", ".join(f"{k}: {len(v)}" for k, v in fields.items()) + " · názvů " + ", ".join(f"{k}: {len(v)}" for k, v in nm.items()) + f" → {dst}", file=sys.stderr)


if __name__ == "__main__":
    main(sys.argv[1])
