#!/usr/bin/env python3
"""Index licencovaných fotovoltaik z otevřených dat ERÚ pro appku: parcela → výrobny.

Zdroj: Datová sada technologických energetických zařízení (TEZ, vydává ERÚ k 1. dni měsíce) z
https://eru.gov.cz/zpristupnena-data – soubor tez-sk-11-RRRR-MM-01.xml (licence na výrobu elektřiny).
TEZ uvádí u každé výrobny katastrální území a poznámku s parcelními čísly („St. 86/1“, „par.č. 1917/3“,
„12589/26, 27, 28“…), u firem i fyzických osob. Do indexu jdou jen solární výrobny: čísla licence/výrobny,
výkon, rok zahájení a názvy provozoven s číslem domu. Jména držitelů (seznam licencí) ne – ale název
provozovny je text od žadatele a jméno obsahovat může (např. „FVE 2 TLAPÁK“).

Výstup (JSON): { "tez": "RRRR-MM-DD", "p": { "<kód k.ú.>|<s|p>|<kmen>[/<pod>]": [[kW, rok, licence, výrobna], ...] },
                "n": { "<kód k.ú.>": [[název provozovny, kW, rok, licence, výrobna], ...] } }
"n" = jen názvy obsahující číslo (typicky „FVE Komenského 99“) – pro párování podle adresy, když parcela nesedí
(přečíslování parcel, výrobna na sousední parcele).
s = stavební parcela (RÚIAN druhcislovanikod 1), p = pozemková.

Použití: python3 eru/eru_index.py <tez.xml> <výstup.json> [--date RRRR-MM-DD]
"""
import json, re, sys, xml.etree.ElementTree as ET
from collections import defaultdict

NUM = re.compile(r"(\d+)(?:\s*/\s*(\d+))?")


def parcels(note):
    """Poznámka TEZ → [(druh, "kmen" | "kmen/pod")]. Druh 's' platí od výskytu „st.“ do další explicitní „p.č./par.“."""
    out, st, base = [], False, None
    for seg in re.split(r"[;,]", note or ""):
        low = seg.lower()
        if re.search(r"\bst\b\.?|st\.p|stav", low):
            st = True
        elif re.search(r"p\.\s*č|par|parc|pozem", low):
            st = False
        m = NUM.search(seg)
        if not m:
            continue
        kmen, pod = m.group(1), m.group(2)
        # „2018/9, 10, 11“ → 2018/10, 2018/11 (pokračování poddělení stejného kmene)
        if pod is None and base and not re.search(r"[a-zá-ž]", low) and len(kmen) <= 3 and int(kmen) < 1000:
            out.append(("s" if st else "p", f"{base}/{kmen}"))
            continue
        base = kmen if pod is not None else None
        out.append(("s" if st else "p", f"{kmen}/{pod}" if pod else kmen))
    return out


def main(src, dst, date=""):
    idx, names, n_prem, n_par = defaultdict(list), defaultdict(list), 0, 0
    for _, el in ET.iterparse(src):
        if el.tag != "LicTable":
            continue
        lic = el.findtext("LicId") or ""
        for p in el.iter("PremiseElec"):
            if p.findtext("TechnicalData/ElecPremiseTypeDes") != "solární":
                continue
            kw = round(sum(float(o.findtext("OutputElec") or 0) for o in p.iter("PremiseElecOutput")) * 1000, 1)
            yr = (p.findtext("DateBegin") or "")[:4]
            row = [kw, int(yr) if yr.isdigit() and yr != "1900" else None, lic, p.findtext("PremiseElecId") or ""]
            n_prem += 1
            name = (p.findtext("Name") or "").strip()
            for c in p.iter("TEZCadaster"):
                ku = c.findtext("CadasterId") or ""
                if re.search(r"\d", name) and [name] + row not in names[ku]:
                    names[ku].append([name] + row)
                for druh, num in parcels(c.findtext("CadasterNote")):
                    idx[f"{ku}|{druh}|{num}"].append(row)
                    n_par += 1
        el.clear()
    json.dump({"tez": date, "p": idx, "n": names}, open(dst, "w"), ensure_ascii=False, separators=(",", ":"))
    print(f"výroben {n_prem}, odkazů na parcely {n_par}, klíčů {len(idx)}, názvů s číslem {sum(map(len, names.values()))} → {dst}", file=sys.stderr)


if __name__ == "__main__":
    a = sys.argv[1:]
    d = a[a.index("--date") + 1] if "--date" in a else ""
    main(a[0], a[1], d)
