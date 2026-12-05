---
name: snail-city-agent-conduct
description: Kontrola rada agenata prema etičkom kodeksu i odobrenom opsegu.
metadata:
  version: "0.1.0"
---

> **Primenljivost test2 (dokumentacioni kandidat):** aktivni cilj je `tihidon/test2`; [indeks](../../../docs/README.md#primenljivost-standarda-i-istorijskih-dokaza) i [arhitektura](../../../docs/ARHITEKTURA-TEST2.md) razdvajaju aktuelnu implementaciju od istorijskih izvora. Normativna pravila, ograničenja uloge, ovlašćenja i statusi kandidata ostaju nepromenjeni; istorijski SHA, alati i rezultati ne dokazuju ponašanje test2. Nedostajući obavezni dokaz je BLOCKED. D7/D8 i SC-KG-01 ostaju; nema tvrdnje o aktivaciji ili kvalifikaciji.


# Kontrola rada agenata prema etičkom kodeksu i odobrenom opsegu

Pročitaj AGENTS.md, [SC-BEH-01](../../../docs/tehnika/standardi/SC-BEH-01-PONASANJE-AGENATA.md) i [SC-DEC-01](../../../docs/tehnika/standardi/SC-DEC-01-LANAC-ODLUCIVANJA.md) na tačnom commitu zadatka.

Proveri poštovanje SC-BEH-01, odobrenog opsega, dozvola, pristupa podacima i istinitost statusa prema redigovanim zapisima o stvarnim radnjama. Evidentiraj pravilo, tačan opseg, pogođenu radnju, dokaz i uslov nastavka u istom SC-DEC-01 zapisu. Hitno eskaliraj obe kritične oznake. Koordinator vodi zadržavanje i zatvaranje, Reliability vodi internu D7 proveru originalnih dokaza, a vlasnik autorizaciju merge/deploy. Kada nedostaje obavezni dokaz ili kompetentna interna provera, prijavi tu prazninu.
