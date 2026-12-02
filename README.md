# EG.D vibecoding hackathon (veřejná kopie)

Skilly pro AI agenta (GitHub Copilot, Claude Code) a ukázkové appky z přípravy vibecoding hackathonu EG.D
25. 11. 2026. Přehledová stránka: https://chocholous.github.io/egd-hackathon/

- **Začni tady:** [skills/egd-pripravenost](skills/egd-pripravenost/SKILL.md) a [skills/egd-prvni-appka](skills/egd-prvni-appka/SKILL.md).
- **Obecné skilly a Citizen AI developer kit (ZIP):** [skills-obecne/](skills-obecne/README.md).
- **Appka Detekce fotovoltaiky:** zdrojáky v [aplikace/egd-foto/](aplikace/egd-foto/README.md), modely a balíček `.sppkg` v [release egd-foto-1.0.0.28](https://github.com/chocholous/egd-hackathon/releases/tag/egd-foto-1.0.0.28).
- **Účet do labu:** https://witty-pond-0f3afad0f.4.azurestaticapps.net (heslo dá lektor).

## Ukázkové appky podle scénáře

Zdrojáky ověřené v labu (tenant, účty a adresy jsou labové, ve svém prostředí je nahraď).

| Scénář | Kde |
|---|---|
| E-mail z appky (SPFx) | [sondy/ms-maily/prvni-appka](sondy/ms-maily/prvni-appka) |
| Dokumenty: Word ze šablony, PDF | [sondy/ms-dokumenty/appka](sondy/ms-dokumenty/appka), [appka-spokojenost](sondy/ms-dokumenty/appka-spokojenost), [sondy/dokumenty/spfx/egd-dokumenty](sondy/dokumenty/spfx/egd-dokumenty) |
| Úprava existujícího dokumentu v knihovně | [sondy/dokumenty/uprava/appka-uprava](sondy/dokumenty/uprava/appka-uprava) |
| AI (LLM, OCR) v appce | [sondy/ms-llm/spokojenost-ai](sondy/ms-llm/spokojenost-ai), [sondy/ai/spfx](sondy/ai/spfx) |
| Práva a role | [sondy/ms-prava/prvni-appka](sondy/ms-prava/prvni-appka) |
| Souběžné úpravy (ETag) | [sondy/miniskilly/etag-appka](sondy/miniskilly/etag-appka) |
| Power Automate (mail, PDF, Word, Excel, LLM, ČNB, RSS, spuštění z appky/Teams/Power Apps) | [sondy/power-automate](sondy/power-automate) |
| Container App: LLM gateway | [sondy/ai/gateway](sondy/ai/gateway), nasazení [tools/ai-gateway-deploy.sh](tools/ai-gateway-deploy.sh) |
| Container App: databáze s právy podle role | [sondy/data-prava/api](sondy/data-prava/api), [tools/data-prava-*](tools/) |
| Container App: práva na jednotlivé položky | [sondy/container-app/prava-db](sondy/container-app/prava-db) ([popis](sondy/container-app/prava-db.md)) |
| Container App: převod do PDF (LibreOffice) | [sondy/container-app/libreoffice](sondy/container-app/libreoffice) ([popis](sondy/container-app/libreoffice.md)) |
| Container App: Graph jménem uživatele (OBO) | [sondy/container-app/obo](sondy/container-app/obo) ([popis](sondy/container-app/obo.md)) |
| Container Apps Job: ČNB → LLM → docx → PDF → e-mail | [sondy/container-app/job-retez](sondy/container-app/job-retez) ([popis](sondy/container-app/job-retez.md)) |
| Plánovaná úloha ČNB → CSV → e-mail | [tools/napojeni-report-job.py](tools/napojeni-report-job.py), [tools/napojeni-job-deploy.sh](tools/napojeni-job-deploy.sh) |

## Co tahle kopie neobsahuje

Kopie vzniká z pracovního repa skriptem `tools/verejne-repo.sh`: skilly, ukázkové appky a stránka, bez důkazů
z měření (logy, snímky, `TEST*.md`). Podklady z přípravy zůstaly v privátním repu, proto odkazy na ně nevedou
nikam. Bez písem E.ON Head (licence jen pro projekty E.ON): šablona první appky ve značce E.ON proto použije
náhradní písmo.
