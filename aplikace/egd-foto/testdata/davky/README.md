# Testovací dávky adres

20 souborů pro režim „Seznam z Excelu“: ladění UX dávky a později měření přesnosti a vah modelů.
Sloupce: adresa tak, jak ji vrací RÚIAN (nadpis `Adresa`, `Address` nebo `RUIAN`), `Ocekavano` (ANO/NE), `Zdroj`.
Pořadí řádků je náhodné.

> **Varování: „bez FVE“ neznamená ověřeně bez panelů.** Znamená jen, že v okolí adresy nic **není v registru ERÚ
> ani v OSM**. Malé domácí výrobny po roce 2016 v ERÚ většinou chybějí a OSM je neúplné, takže část řádků NE
> panely mít může. Než z neshody modelu s `NE` uděláte chybu modelu, podívejte se na snímek.
>
> **Ani ANO není ověřené na snímku.** ERÚ udává parcelu, ne střechu: výrobna mohla být zrušena, zapsána s chybným
> číslem parcely, stát mimo budovu nebo nebýt na použitém snímku vidět. OSM může být novější nebo starší než ortofoto.
> Řádky se zdrojem `ERÚ …; OSM …` potvrzují dva nezávislé zdroje.

## Jak vznikly

Skript [vyrob.py](vyrob.py), vygenerováno 2026-11-26: `uv run testdata/davky/vyrob.py`
(jen kontrola hotových souborů: `uv run testdata/davky/vyrob.py --kontrola`).
Data: index ERÚ (TEZ 2026-11-01), index OSM (2026-11-24), RÚIAN MapServer ČÚZK (živě v den výroby).
Seed 20261126. Opakovaný běh dá stejné dávky jen nad stejnými daty (volba `--cache SLOŽKA` uchová odpovědi RÚIAN).

**ANO z ERÚ:** parcela s licencovanou solární výrobnou (všechny se zahájením do 2023, protože ortofoto je
z let 2024–2025), na které je v RÚIAN právě jedna budova s adresou.
Kde stejnou FVE zná i OSM (fotovoltaika se středem na pozemku adresy), je to uvedeno ve `Zdroj`.
**Soukromé : firemní** (cíl 50 : 50) podle využití budovy v RÚIAN, ne podle držitele licence (ten v indexu není).
Soukromé = kódy [2, 3, 6, 7, 8] (bydlení, rodinné a bytové domy, usedlosti, rekreace). Firemní = [1, 4, 5, 9, 10, 11, 12, 13, 14, 15, 16, 17]
(výroba, sklady, zemědělské stavby, obchod, administrativa, občanská vybavenost; patří sem i obecní budovy, např. školy).
Garáže, „jiné“ a víceúčelové stavby se nepoužily. Bytový dům s výrobnou SVJ nebo firmy se počítá jako soukromý.
**Obce:** z jedné obce nejvýš jedna adresa ANO, takže se obec neopakuje mezi soubory.
**NE:** adresy do 400 m od některé adresy ANO téhož souboru, ve stejné obci, typy v poměru 50 : 50
(kde v okolí chyběly, nahradil je druhý typ), v náhodném pořadí.
Kontrola opakuje appku: v obdélníku budovy a pozemku rozšířeném o 12 m není žádná parcela s výrobnou ERÚ
(bez ohledu na rok), žádný solární objekt OSM (ani termický) a název provozovny ERÚ neodpovídá adrese.
**Prostředí:** průmysl/areál = využití budovy [1, 12, 13, 16, 17]; jinak město (status obce město, statutární město,
Praha) nebo vesnice (obec, městys). Město tedy znamená status, ne hustotu zástavby.

## Podíly

Celkem 891 adres, z toho 233 ANO (26.2%). ANO: soukromé 117, firemní 116;
všechny z ERÚ, 4 z nich potvrzuje i OSM.
NE: soukromé 328, firemní 330.

| Soubor | Nadpis | Adres | ANO | Podíl ANO | ANO soukr. / firem. | NE soukr. / firem. | ANO potvrzené i OSM | Město / vesnice / průmysl |
|---|---|---|---|---|---|---|---|---|
| davka-01.xlsx | Adresa | 45 | 12 | 26.7% | 6 / 6 | 17 / 16 | 0 | 19 / 20 / 6 |
| davka-02.xlsx | Address | 44 | 15 | 34.1% | 8 / 7 | 15 / 14 | 0 | 18 / 18 / 8 |
| davka-03.xlsx | Adresa | 31 | 4 | 12.9% | 2 / 2 | 13 / 14 | 0 | 13 / 12 / 6 |
| davka-04.xlsx | Adresa | 49 | 11 | 22.4% | 5 / 6 | 19 / 19 | 1 | 16 / 25 / 8 |
| davka-05.xlsx | Address | 51 | 16 | 31.4% | 8 / 8 | 17 / 18 | 1 | 20 / 26 / 5 |
| davka-06.xlsx | Adresa | 32 | 5 | 15.6% | 3 / 2 | 13 / 14 | 0 | 15 / 9 / 8 |
| davka-07.xlsx | Adresa | 39 | 5 | 12.8% | 2 / 3 | 17 / 17 | 0 | 19 / 11 / 9 |
| davka-08.xlsx | Adresa | 40 | 8 | 20.0% | 4 / 4 | 16 / 16 | 0 | 17 / 16 / 7 |
| davka-09.xlsx | Adresa | 50 | 9 | 18.0% | 5 / 4 | 21 / 20 | 0 | 19 / 23 / 8 |
| davka-10.xlsx | Address | 37 | 14 | 37.8% | 7 / 7 | 11 / 12 | 0 | 14 / 17 / 6 |
| davka-11.xlsx | Adresa | 52 | 17 | 32.7% | 8 / 9 | 17 / 18 | 0 | 19 / 24 / 9 |
| davka-12.xlsx | RUIAN | 54 | 13 | 24.1% | 7 / 6 | 21 / 20 | 1 | 24 / 21 / 9 |
| davka-13.xlsx | Adresa | 33 | 4 | 12.1% | 2 / 2 | 15 / 14 | 0 | 23 / 8 / 2 |
| davka-14.xlsx | Adresa | 43 | 9 | 20.9% | 4 / 5 | 17 / 17 | 0 | 3 / 34 / 6 |
| davka-15.xlsx | RUIAN | 41 | 6 | 14.6% | 3 / 3 | 17 / 18 | 0 | 5 / 31 / 5 |
| davka-16.xlsx | Adresa | 56 | 20 | 35.7% | 10 / 10 | 18 / 18 | 0 | 29 / 20 / 7 |
| davka-17.xlsx | Adresa | 38 | 10 | 26.3% | 5 / 5 | 14 / 14 | 0 | 16 / 14 / 8 |
| davka-18.xlsx | Adresa | 42 | 16 | 38.1% | 8 / 8 | 13 / 13 | 0 | 23 / 13 / 6 |
| davka-19.xlsx | Adresa | 55 | 16 | 29.1% | 8 / 8 | 19 / 20 | 0 | 11 / 36 / 8 |
| davka-20.xlsx | RUIAN | 59 | 23 | 39.0% | 12 / 11 | 18 / 18 | 1 | 33 / 18 / 8 |

## Jednorázové ověření hotových souborů (2026-11-26)

Ručně nad touto výrobou; nové spuštění `vyrob.py` README přepíše a tuto část smaže.

- **Čtečka appky** (`tabulka.js` v prohlížeči): všech 20 souborů, 891 řádků; sloupec s adresou rozpoznán podle nadpisu.
- **Geokodér appky:** všech 891 adres vrátilo jako první kandidát stejný text. U 874 jednoznačně, u 17 nabídl i jiného
  kandidáta (appka je označí jako nejednoznačné, což se hodí pro ladění UX).
- **Ortofoto, 12 náhodných adres ANO** (výřez 70 × 70 m, posouzeno okem): u 9 jsou panely na budově adresy,
  u 3 jsou ve výřezu jen vedle ní a z obrázku nelze říct, zda k adrese patří. Pro měření přesnosti je proto
  potřeba počítat s chybami i v řádcích ANO. Na 12 adresách se jejich podíl spolehlivě odhadnout nedá.
- **Pokrytí OSM je u těchto adres slabé:** fotovoltaiku do ±30 m od adresního bodu má jen 6 z 233 adres ANO.
  Chybějící záznam v OSM u adres NE proto o nepřítomnosti panelů říká málo. Na snímcích vzorku jsou panely
  i na sousedních domech.

Data OSM © přispěvatelé OpenStreetMap (ODbL). RÚIAN © ČÚZK. ERÚ – otevřená data TEZ.
