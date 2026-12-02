# Zdroje dat appky Kontrola fotovoltaiky

Stav k 2026-11-26 (verze 1.0.0.25). Zásada: co jde stáhnout celé, je předpočítané v souborech appky
(SharePoint SiteAssets/egd-foto); živě se volá jen to, co celé stáhnout nejde. Předpočítané soubory se načtou
při startu (úvodní obrazovka „Data o místech“) a uloží do paměti prohlížeče (Cache Storage `egd-foto-data`);
při dalším startu se jen ověří ETag (HEAD) a stáhne se znovu, jen když se soubor změnil.

## Předpočítané v appce

| Soubor | Velikost | Zdroj | Skript | Aktualizace zdroje |
|---|---|---|---|---|
| `eru-fve.json.gz` | 0,8 MB | ERÚ – TEZ (licencované výrobny), jen solární | `eru/eru_index.py` | měsíčně k 1. dni |
| `osm-solar.json.gz` | 1,0 MB | OpenStreetMap, extrakt Geofabrik + osmium (`generator:source=solar`, `plant:source=solar`) | `osm/osm_index.py` | denně (Geofabrik) |
| `npu-ochrana.json.gz` | 3,6 MB | NPÚ INSPIRE ProtectedSites – plochy památek, rezervací, zón, UNESCO | `npu/npu_index.py` | průběžně |
| `priroda.json.gz` | 4,4 MB | RÚIAN – účelové územní prvky: NP, CHKO + zóny I–IV, NPR, NPP, PR, PP, EVL, ptačí oblasti (3 979 území, obrysy zjednodušené na 10 m) | `ruian/priroda_index.py` | průběžně |
| `ruian-meta.json.gz` | 1,0 MB | RÚIAN – názvy polí a číselníky vrstev 1/3/5, názvy ulic, k.ú., částí obcí, obcí | `ruian/ruian_meta.py` | měsíčně |
| `orto-listy.json.gz` | 33 kB | ČÚZK Metadata ortofota (vrstva 12) – 16 301 mapových listů SM5: datum snímkování a velikost pixelu | `ortofoto/orto_index.py` | po každém snímkování (1–2× ročně) |
| `pvgis-cz.json.gz` | 1,0 MB | PVGIS 5.3 (JRC, SARAH3) – výroba FVE po 1 km pro celé Česko (80 840 bodů): roční a měsíční kWh/kWp, meziroční odchylka; poměry pro 26 sklonů × orientací (mřížka 25 km) | `pvgis/pvgis_grid.py` (běh ~1 h) | statické (klimatická řada) |
| převod souřadnic | — | Křovák S-JTSK ↔ WGS84, transformace EPSG:1623 (ČÚZK, ~1 m) | `krovak.js`, `krovak.py` | — |
| modely detekce | — | vlastní ONNX modely | — | — |

Mapové listy: datum snímku se ukazuje u každé kontroly („Snímek 6/2024“) a uložená kontrola se přepočítá jen tam,
kde ČÚZK snímek v tom listu obnovil. Když ČÚZK vydá snímky novější, než index zná (živé maximum > `updated`),
platí do přegenerování indexu nejnovější list v ČR jako dřív.

Data listů se liší: 38 různých dat snímkování (2024 a 2025), sousední listy mají jiné datum u ~5 % hranic
(791 z 16 059). Když výřez kontroly zasáhne listy z různých dnů, karta ukáže „Snímky z více dní“ a Srovnání
odhaduje posun budov jen z části výřezu se stejným datem (jinak by se míchal různý úhel slunce a záběru).

## Šetrnost ke službám (429 a blokování)

- Nejvýš 6 souběžných požadavků na jeden server (`NET.HOST_MAX`), ostatní čekají ve frontě.
- Odpověď 429/503 pozastaví celý server pro všechny požadavky (podle `Retry-After`, jinak exponenciálně) a v dávce
  se ukáže hláška o pauze; položky, u kterých služba přetížila nebo vypršela, se zařadí na konec a zkusí se znovu.
- Skripty předpočtu: PVGIS ≤ 25 dotazů/s se zpomalením při 429, RÚIAN 4 vlákna, ortofoto stránkově po 2 000.

## Volá se živě (nejde mít celé)

| Služba | Na co | Proč živě |
|---|---|---|
| ČÚZK geokodér / našeptávač RÚIAN | adresa → bod | 2,9 mil. adres, fulltext |
| ČÚZK ortofoto (WMS) / IPR Praha | snímek místa | celé ČR ~1–2 TB |
| ČÚZK výšky DMP1G / DMR5G (ImageServer) | narovnání šikmo vyfocených budov („Srovnání“) | LAZ ~120 GB; nejdelší krok kontroly (~5 s) |
| RÚIAN MapServer: adresní místo (1), stavební objekt (3), parcela (5) | atributy a obrysy konkrétního místa | 2,9 mil. adres, 3,9 mil. budov, 22 mil. parcel (obrysy ~10 GB) |
| ČÚZK GeometryServer `buffer` | okolí = pás 2 m kolem pozemku | výpočet (lze nahradit lokálním offsetem polygonu) |
| ČÚZK Metadata ortofota – jediné číslo (nejnovější list) | kontrola, že index mapových listů není zastaralý | 1 malý dotaz za běh |
| SharePoint REST | uložené kontroly (PvChecks, PvCheckFiles) | sdílený stav |

Už se nevolá: GeometryServer `project` (nahrazen `krovak.js`; jeho výchozí transformace NGA se lišila o 2–14 m),
Metadata ortofota po celé ČR (nahrazeno indexem listů), PVGIS (nemá CORS; předpočítáno).

## Dostupné, ale nepoužíváme

- **RÚIAN adresní místo:** `nespravny`, `platido`, `idtransakce`, `globalniidnavrhuzmeny`, `vo_kod` (volební okrsek), geometrie bodu jen pro výběr nejbližšího.
- **RÚIAN stavební objekt:** `nespravny`, `platido`, `idtransakce`, `globalniidnavrhuzmeny`, `zdroj`.
- **RÚIAN parcela:** `rizeniid`, `zdroj`, `nespravny`, `platido`, `idtransakce`; obrys jen u parcel s výrobnou ERÚ.
- **RÚIAN vrstvy vůbec:** okres, kraj (VÚSC), ORP, POU, MOMC/MOP (jen kód), ZSJ, volební okrsky, stavební úřady, zóny a ochranná pásma NP, ochranná pásma rezervací a památek přírody, památné stromy, dobývací prostory, chráněná ložisková území, BPEJ.
- **ERÚ TEZ:** `LicValidFrom/To`, `LicVersion`, `ProcesStatus`, `VersionStatusDes`, `DateChange`, `DateEnd`, `PremiseChangeType`, `City/County/ZipCode/State` provozovny, `OutputTherm`, `FuelType*`, `ResourceElecId`, `NoOfResources`, `CadasterName/City/County`. Seznam držitelů licencí (jména, IČ, sídla) nestahujeme vůbec.
- **OSM:** kromě 13 vybraných tagů (`KEEP` v `osm_index.py`) ostatní – `barrier`, `fence_type`, `landuse`, `source`, `ref`, `website`, `wikidata`, `addr:*`, `height`, `note`…
- **NPÚ:** `LEGALFOUNDATIONDATE`, `SD_PERCENTAGEUNDERDESIGNATION`, `SITEPROTECTIONCLASSIFICATION`, `INSPIREID_*`; ochranná pásma nemovitých památek nejsou v této vrstvě.
- **Ochrana přírody:** vyhlašovací dokumentace (text vyhlášky), datum vzniku, kód AOPK (je v odkazu).
- **PVGIS:** ozáření (`H(i)`), ztráty (`l_aoi`, `l_spec`, `l_tg`), denní profily, sledovače, jiné ztráty než 14 %.
- **Neotevřené zdroje:** PENB (energetické štítky), vlastníci z KN, data distributorů o připojených mikrozdrojích.

## Co by šlo mít lokálně navíc (nerozhodnuto)

- **Výšky budov** z DMP1G − DMR5G (LAZ ~120 GB ke zpracování) → výška každé budovy ~15–20 MB; zrušilo by živé volání výšek, které je nejpomalejším krokem.
- **Okolí 2 m** lokálním offsetem polygonu místo GeometryServeru `buffer`.
