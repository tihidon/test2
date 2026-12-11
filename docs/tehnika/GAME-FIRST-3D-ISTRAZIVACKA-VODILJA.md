# GAME-FIRST 3D — istraživačka vodilja Snail City

Datum: 09.12.2026. | Revizija: 0.3 | Status: dokumentacioni kandidat / ZADRŽI ZA QA za trajno usvajanje i izvršne promene.

Odluka vlasnika: napraviti zajednički dostupan dokument, upoznati sve relevantne uloge; pitanja arhitekture podležu mogućoj korekciji ako to nalaže tehničko rešenje. Odobreni su dokument, istraživački pravac i dokumentacioni merge u okviru PR #18 po nalogu vlasnika 09.12.2026. Nisu odobreni unapred određena biblioteka, izmena runtime-a, trošak, deploy ili trajna aktivacija novih skillova. Baza dokumenta: test2 `60ab2044c18652f193a01b5fdd71895f3980ebc4`.

## 1. Cilj i autoritet

Pronaći najmanje složeno održivo rešenje za prirodne animirane puževe na stvarnim mobilnim ekranima. Optimizovati kompletan tok od izrade do prikaza, ne samo GLB. Vlasnik određuje izgled, ponašanje i potrebe igre; tehnički izbor sledi iz dokaza. SC-A10.1 ostaje vlasnik anatomskog ugovora; [arhitektura test2](../ARHITEKTURA-TEST2.md) vlasnik sadašnjih tehničkih činjenica; [SC-BEH-01](standardi/SC-BEH-01-PONASANJE-AGENATA.md), [SC-DEC-01](standardi/SC-DEC-01-LANAC-ODLUCIVANJA.md), SC-PRO-01/SC-KG-01, SSOT i primenljivi render/QA/PMV postupci ostaju. Ova vodilja nije drugi standard ni novi registar odluka.

**Arhitektura nije unapred zaključana.** Ako dokazi pokažu da sadašnja implementacija ograničava kvalitet, odziv, održivost ili resurse, Architecture i Engineering moraju razmotriti i predložiti njenu korekciju. Ne odbacivati dokazano bolju tehniku samo zato što postojeća arhitektura ne podržava tu tehniku. Ne prihvatati tehniku samo zato što je nova. Razmotriti i NO-CHANGE, minimalnu adaptaciju, zamenu grafičkog backenda ili modularnu migraciju. Za svaki kandidat mapirati stvarne vlasnike, pozivaoce, zavisnosti, kompatibilnost, migraciju, rollback, ukupnu složenost i rizike. Jedan produkcioni vlasnik prikaza i stanja; izolovane uporedne LAB probe nisu paralelni produkcioni sistemi. Izmena postojećeg pravila ili implementacije traži konkretan diff, originalne dokaze, interne provere i odluku vlasnika prema važećim pravilima. Ne širiti ovlašćenja.

## 2. Ulazi i stvarni slučajevi

- Uobičajeni puž zauzima 1–2 cm na ekranu (zahtev vlasnika). Evidentirati CSS px, fizičke px, DPR, rezoluciju, fizičku veličinu, kameru, orijentaciju i stvarne maksimalne prikaze. Račun: fizički px = cm / 2,54 × PPI; CSS px zavise od skaliranja. Meriti na uređaju, ne iz Blender jedinica.
- Model oko 25 MB je navod vlasnika, ne potvrđeni broj bajtova. Najpre pribaviti konkretan original, SHA-256, verziju, rig, klipove, referentne faze i odobrene poze. Master čuvati netaknut.
- Popisati ostrvo/masovni prikaz, stanište, trku, borbu, pregled lika, izleganje i posebne prezentacije; za svaki iz stvarnog dizajna/koda utvrditi broj vidljivih/aktivnih likova, ugla, zoom, interakcija i trajanja. Razdvojiti stvarne potrebe od stres-scenarija.
- Test2 dokumentacija opisuje DOM/CSS i izolovani Character & Beauty LAB, ne odobreni produkcioni 3D backend. Potvrditi kod i actual build na ciljnom commitu; istorijski test1 nije aktuelni renderer.
- Ciljni telefoni: slabija, srednja i jača klasa (tačni modeli/OS/browser nakon inventara), podržani desktop i obe orijentacije. Mreža, cache, offline zahtevi i ograničenja uređaja prema stvarnom obimu igre.

## 3. Nepromenljiv vizuelni ugovor

SC-A10.1: jedna kontinuirana organska masa tela, kruta i celovita kućica trajno povezana sa telom, stvarni kontakt, široko stopalo, prirodno puzanje, tačno jedan par dugih očnih pipaka bez donjeg para. Izlazak: kompaktno tkivo, razvoj tela i pipaka, zatim oči/mimika prema odobrenim referencama. Uvlačenje proveriti zasebno; celo telo nestaje u kućici i kućica prirodno naleže; unutrašnjost nije vidljiva u ugovorenim normalnim pogledima. Bez opacity trika, čepa, dodatnih odvojenih vidljivih očiju ili globalnog shrink-a kao zamene za ugovorenu anatomiju. Očuvati prepoznatljivost, tri razvojna stadijuma, karakter, varijante i stabilne buduće tačke vezivanja ruku/opreme bez dodavanja ruku sada. Primeni tačan kanonski ugovor, ne ovaj sažetak kao zamenu. Provera u stvarnoj veličini i uvećano za dijagnostiku; međukadrovi, svi podržani uglovi, spoj tela i kućice, normale, winding, prodori i kontinuitet. Bez lažnog PASS na osnovu slike ili samo zatvorene topologije.

## 4. Kandidati za istraživanje

| Pravac | Šta probati | Ključni rizik / protivdokaz |
|---|---|---|
| A: stvarni low-poly 3D | retopologija, selektivna gustina oko lica/otvora, skelet i korektivni morfovi | loša silueta, prodori, deformacije ili preskup skinning |
| B: pre-renderovani sprite atlas / 2.5D | isti master, ograničeni uglovi i frejmovi, kompresija i varijante | eksplozija kombinacija opreme, boje, uglova i akcija; memorija atlasa |
| C: prikazni LOD / hibrid | masovni mali prikaz + detaljan prikaz prema stvarnoj potrebi, isti identitet i stanje | prelazi, dvostruki runtime, održavanje; nema drugog produkcionog vlasnika |
| D: parametarski 3D | deljene kompatibilne mreže, rig, materijali, parametri proporcija i tempa | nekompatibilne vrste, narušeni kontakti, skuplje deformacije |

A i D su početna hipoteza, ne unapred izabrano rešenje. B i C su ravnopravne kontrolne alternative gde zadovoljavaju ugovor. Ako 3D sloboda kamere jeste obavezna, 2D alternativa koja to ne ispunjava ne prolazi odgovarajući kriterijum.

Istražiti skeletal-only, morph-only, hybrid, sparse morph, animation baking/resampling, GPU skinning/morphing, vertex animation textures i proceduralne deformacije. VAT ili custom shader uključuje memoriju, alat i održavanje. Adaptive mesh u authoringu, simplification/retopology; ne brisati verteks/morf nezavisno od ostalih atributa. Ne koristiti globalno smanjenje koordinata kao optimizaciju bajtova.

Formati: glTF/GLB; EXT_meshopt_compression, KHR_draco_mesh_compression (geometrija), KHR_mesh_quantization, KHR_texture_basisu/KTX2, WebP, deduplikacija i HTTP Brotli/Gzip gde korisno. Proveriti kombinacije podržane u konkretnom exporteru i loaderu, decoder/transcoder veličinu, cold decode, vršnu memoriju, vizuelne greške i licencu. Nema automatske instalacije novih biblioteka. Kandidati alata: Blender, glTF Transform, meshoptimizer/gltfpack, glTF Validator.

Render backend kandidati: sadašnji DOM/CSS/SVG/Canvas 2D kao baseline gde primenljivo, WebGL2, Three.js, Babylon.js, WebGPU samo uz potvrđenu kompatibilnost i fallback. Meriti ukupan JS/decoder payload, broj draw callova, scene/lifecycle, pristupačnost i dugoročno održavanje. Ne uvoditi framework ili custom GPU put bez dokaza da jednostavnija alternativa ne zadovoljava.

## 5. MASTER → GAME i pakovanje

Master visokog kvaliteta služi authoringu, ne isporučuje se automatski igraču. GAME mreža nastaje offline, sa dokumentovanim mapiranjem atributa i kompatibilnošću riga. Ispitati jedan GLB sa osnovnim klipovima naspram zajedničkog modela i dodatnih kompatibilnih paketa, naspram per-action punih GLB-ova kao negativne kontrole dupliranja. Odvojeno čuvanje klipova nije isto što i odvojeno preuzimanje kompletnih modela. glTF animacije referenciraju node indekse; eksterni paket zahteva dokaz mapiranja (rig verzija/hijerarhija, bind pose, morph redosled, ose, skala, početna/završna poza, interpolacija i trajanje). Ne pretpostavljati da je svaki loader sposoban da učita clip-only paket bez adaptacije.

Osnovne akcije: idle, crawl, turn, emerge, retract i potrebne česte reakcije odmah ili unapred. Retke: hatch/growth, specijalne sposobnosti, borba/trka prema situaciji i dokazanim frekvencijama. Porediti grupisanje po situaciji sa pojedinačnim mrežnim pozivima. Preload prema stvarnoj nameni, lazy-load retkih, cancel zastarelih zahteva, deduplikacija in-flight poziva, kontrolisan cache sa verzijama i kompatibilnošću, offline/fallback samo prema ugovoru igre. Testirati prvi poziv akcije, grešku prenosa, oštećen/inkompatibilan asset, promenu scene usred učitavanja, eviction i povratak.

Parametri: boja tela/kućice, veličina, stadijum, oblik, tempo i amplituda, mimika, klasa, efekti/oprema. Ne duplirati model samo zbog boje; posebna mreža opravdana kada anatomija zahteva. Dozvoljene granice parametara tek posle provere svih klipova. Ne menjati statistiku, ekonomiju ili save format radi vizuelnog sistema.

## 6. Radne hipoteze o budžetima (nisu standard)

| Nivo | Trouglovi | Teksture | Materijali | Paket |
|---|---:|---:|---:|---:|
| LIGHT | 500–1.000 | 64–128 px | 1–2 | 50–150 KB |
| STANDARD | 1.000–3.000 | 128–256 px | 1–2 | 150–500 KB |
| DETAIL | 3.000–8.000 | 256–512 px | 1–3 | 500 KB–2 MB |

Rasponi su početne eksperimentalne tačke, nisu uslovi prolaza. Za broj verteksa, kosti, uticaje po verteksu, broj i veličinu morfova, frekvenciju klipova i teksture navesti stvarne vrednosti. Gust morph float32: V × M × 12 bajtova po VEC3 atributu; pozicije+normale = V × M × 24; tangente dodatno. To nije GLB veličina ni GPU memorija. Računati disk, transfer, decode peak, CPU/GPU residency, shared bytes, marginalni trošak još jednog puža i ukupan paket sa bibliotekama. Na 60 FPS ceo kadar ima 16,67 ms; na 30 FPS 33,33 ms. Odrediti koliko budžeta ostaje za igru nakon merenja baseline-a. Ne proglašavati 60 FPS potvrđenim ciljnim uređajem bez dokaza.

## 7. Plan kontrolisanih proba

| Serija | Kandidati i kontrola | Predaja |
|---|---|---|
| S1 Inventar | originalni GLB, realna veličina, bytes po accessorima/bufferView/teksturama/klipovima; ne brojati deljene buffere dvaput | SHA-256, raspodela bajtova i uzrok, raw JSON i log |
| S2 Geometrija | pet nivoa mreže, identični rig/klipovi/kamera, kontrola oštećenog morfa | stvarni eksporti, kadar i deformacije |
| S3 Animacije | skeletal-only/morph-only/hybrid/VAT/proceduralno, isti ugovor pokreta, negativna kontrola poremećenog redosleda | klipovi, međukadrovi, cena i kvalitet |
| S4 Pakovanje | osnovni GLB, kvantizacija, Meshopt, Draco gde primenljiv, grupisani klipovi; per-action duplikat | bytes, network waterfall, decoder cost, kompatibilnost |
| S5 Skaliranje | 1/10/25/50/100 puževa kao probno opterećenje; stvarni broj iz igre posebno | shared/marginalni trošak, draw calls, trace |
| S6 Mobilni/lifecycle | tri klase telefona, hladno/toplo, mreža, orijentacija, background/foreground, duži rad, context loss/restore gde primenljiv | raw uređaj/browser/termalni podaci, regresije |
| S7 Integracija | samo odobren LAB/integracioni kandidat, A/B/R sa postojećim prikazom i rollback | stvarni build, scene, gameplay, save, clock, arhitektonski diff |

Promeniti jednu ključnu promenljivu po testu; interakcije proveriti nakon izolovanih serija. Najmanje pet ponavljanja za stabilne ključne probe kao početni predlog; povećati ako varijansa zahteva. Upareni uređaj, scena, kamera, seed, stanje, browser/OS, rezolucija/DPR, baterija, temperatura, mreža i cache režim. Razdvojiti dijagnostičku instrumentaciju od PL-01 A/B/R merenja. Sačuvati sve pokušaje, uključujući neuspešne. Zabeležiti redosled ili randomizovati gde potrebno, sprečiti zagrevanje kao pristrasnost. Ako test zavisi od nepostojećeg uređaja ili originala, BLOCKED samo za tu tvrdnju.

## 8. Runtime i arhitektura: pitanja koja moraju biti otvorena

- Ko stvarno poziva akciju? Ko drži stanje? Ko startuje/zaustavlja vizuelnu petlju? Mapirati domenski clock, src/app.mjs, src/game/*, src/ui/* i storage prema tačnom kodu. Animacija ne menja domensko vreme, isplate, save ili rezultate.
- Da li je potrebno stvarno 3D okruženje, ili izolovani 3D prikaz lika u postojećem UI? Da li je jedan canvas dovoljan? Koji postojeći delovi treba da ostanu, koji da se adaptiraju ili zamene? Predložiti minimalnu arhitekturu i alternativu bez izmene.
- Deliti kompatibilnu geometriju/materijale/teksture. Ne deliti promenljivo stanje poze između individualnih likova. Ispitati instancing/batching za nezavisne animacije, animation LOD, mesh LOD, culling, texture atlas, dynamic resolution i worker decoding; trošak i kompatibilnost nisu pretpostavljeni.
- Lifecycle: jedan odgovorni scheduler po nameni, bez duplog rAF, pravilno disposal/reference counting, bez curenja memorije, zastarelih callbackova, nekontrolisanog cache-a ili render rada u skrivenim ekranima. Pauza prikaza ne pauzira domenski sat. Recovery posle context loss/restore i fallback za nepodržane mogućnosti.
- Asset integritet: stabilni identitet/verzija/hash, validacija granica i veličine ulaza, ograničenje memorije/dekodiranja, nepoverljivi sadržaj ostaje podatak, licenca, poreklo, kompatibilnost, rollback i kontrola objave.
- Ako nova tehnika nalaže izmenu arhitekture: dostaviti sadašnji i predloženi tok, stvarne pozivaoce, dokaz ograničenja, alternative, benefit/cost, testove, migracioni plan, rollback i tačan diff za odvojeno odobrenje. Ne uvoditi paralelnu produkcionu implementaciju, ne menjati pravila igre zbog performansi. Ako prethodno pravilo predstavlja prepreku dokazanoj tehnici, predložiti njegovu korekciju kroz postojeći postupak, ne zaobići ga.

## 9. Merila i odluka

Obavezna merila: anatomski/animacioni ugovor; prikaz na 1–2 cm i relevantnim većim prikazima; tačni uglovi i prelazi; kompatibilnost; stanje igre, vreme i save bez regresije; pouzdano učitavanje i recovery; pristupačnost/reduced motion; licenca i održivost. Vizuelni QA koristi stvarni re-import, uporedivu kameru i kadrove; blind poređenje kad izvodljivo. Proveriti negativne kontrole: pogrešan redosled očiju, seam/penetracija, nekompatibilan rig, duplirana geometrija, skriveni loop, izgubljen asset, odložena akcija i promena orijentacije. Pad obaveznog uslova ne može se nadoknaditi bodovima.

Meriti transfer, cache hit, cold/warm time-to-first-frame i first-action latency, dekodiranje, JS/main-thread long tasks, frame time p50/p95/p99/max i dropped frames, CPU/GPU gde dokazivo, draw calls, RAM i procenjenu GPU memoriju uz metod, termalno stanje i energiju uz uporedive uslove. Odvojiti direktno merenje od procene; browser heap nije sva memorija. Proveriti startup i stabilnost dugog rada.

Tek nakon zamrzavanja pragova i obaveznih uslova: predloženi ponderi 25% vizuelni kvalitet/kretanje, 25% runtime, 15% paket/učitavanje, 15% memorija/energija, 10% skalabilnost, 10% održavanje. Ocene 0–10 po dokumentovanim kriterijumima i dokazima; razmotriti Pareto tradeoff i osetljivost na pondere. Ne dodeljivati izmišljene ocene. Pragove i težine potvrditi pre merenja prema zahtevima vlasnika. Ne menjati oracle posle testa da bi kandidat prošao.

## 10. Izvori i obuka

Training Agent vodi pitanja i tehnički pregled pre izrade kandidata. Za tehničku tvrdnju tražiti primarni i nezavisni drugi izvor za istu verziju/uslove; za tvrdnju o igri originalni izvršni dokaz. Sledeći linkovi su polazni izvori za proveru, ne potvrda podrške u našem runtime-u:
- [Khronos glTF 2.0](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html), [ekstenzije](https://github.com/KhronosGroup/glTF/tree/main/extensions), [validator](https://github.com/KhronosGroup/glTF-Validator).
- [Three.js GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html), [Babylon.js dokumentacija](https://doc.babylonjs.com/), [MDN WebGL practices](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices), [Chrome Performance](https://developer.chrome.com/docs/devtools/performance).
- [glTF Transform](https://gltf-transform.dev/), [meshoptimizer](https://github.com/zeux/meshoptimizer), [Blender manual](https://docs.blender.org/manual/en/latest/).

Pretražiti: low poly organic character deformation; corrective blend shapes; sparse morph compression glTF; shared skeleton retargeting; animated skinned mesh instancing WebGL; mobile WebGL thermal throttling; animated impostor atlas; KTX2 Basis memory; meshopt vs Draco decode; lazy loading animation clips; vertex animation textures. Za svaku tehniku predati tvrdnju, oba izvora, verziju, licencu, preduslove, ograničenje, alternativu, minimalnu probu, negativnu kontrolu i status. Kod iz spoljnog izvora ne izvršavati ili prenositi bez propisanog pregleda i ovlašćenja. U obuci proveriti prenos znanja na nov primer, uključujući identifikaciju loše prakse.

## 11. Raspodela i upoznavanje svih

Coordinator odgovara za dostupnost istog dokumenta/revizije, raspodelu i kompletan zapis. 3D Master Creator vodi stvarne asset kandidate; Design čuva anatomiju, identitet i čitljivost; Training istražuje i obučava; Rendering meri stvarni eksport i prikaz; Architecture/Engineering vode tehnički izbor i predlog korekcije postojećeg sistema; Stress/Chromium QA izvršavaju kontrole; QA Assurance proverava kompatibilnost, pristupačnost, bezbednost i lifecycle; Defensive Auditor read-only pregleda dostavljene redigovane dokaze; Reliability vodi D7; vlasnik odlučuje D8. Legal proverava licencu kad je relevantno. Agent Conduct proverava opseg i tačnost predaje. Ostale uloge iz aktuelnog registra (npr. Marketing, handoff i release) dobijaju istu referencu i izjašnjavaju se o primenljivosti; ne pokretati nepotrebne testove. Svim ulogama omogućiti pristup unutar postojećih dozvola, bez javnog deljenja ili širenja pristupa.

Za svaku stvarnu ulogu iz aktuelnog DOC-003 registra, Coordinator u postojećem SC-DEC-01 zapisu evidentira: ime/identitet, tačan SHA dokumenta, kanal predaje, datum i potvrdu prijema, lični sažetak relevantnih obaveza, odgovor na pitanje „kada je opravdana korekcija arhitekture?“, sopstvenu otvorenu stavku ili obrazloženo N/A, originalni izlaz i status. Dostupnost dokumenta, prijem, čitanje, razumevanje i izvršna kompetencija su različite stvari. Bez zasebne sesije i originalnog odgovora: NEPOTVRĐENO; ne simulirati kolektivnu saglasnost. Za auditora odobrena redigovana predaja, bez mreže, upisa ili izvršenja. Koordinator traži predaju kroz stvarno dostupan kanal, ne izmišlja dostavu. Upoznavanje nije formalna kvalifikacija.

## 12. Predaja i status

Jedan postojeći SC-DEC-01 zapis: baseline/kandidati/rollback, originalni GLB i SHA, read-back, komande i verzije, poreklo, tabela rezultata, raw trace, snimci, negativne kontrole, A/B/R, odluke i odbijeni pristupi, nalaz o arhitekturi, predlog integracije, redigovana auditorska predaja, D7 i D8. D0/D1/D3/D5 Architecture/Engineering; D2/D4/D6 QA uz Rendering; D7 interna provera, D8 vlasnik. Ako nema dokaza, BLOCKED/NOT RUN prema uzroku. Bez promene produkcije, sejva, ekonomije, aktivnih skillova ili dozvola ovim dokumentom. Ako je dokument spojen, primeniti PMV u docs-only opsegu.

Aktuelni praktični reper po dostavi vlasnika: M1 V93 (26.809.928 B); istorijski Parko i V23 nisu zamena za V91/V92, koji ostaju neidentifikovani. S1 inventar i lokalne razlikovne probe delimično izvršeni, vidi §13–14. S2–S7 nisu završene kao pune uporedive game probe; mobilni testovi, pojedinačne predaje i D7 ostaju otvoreni. Radni budžeti, ponderi i izbor serija su predlozi. Dugoročno, tek nakon potvrde tehnologije: ponovljiv authoring/export pipeline i parametarski alat za referentne faze, akcije, trajanje i intenzitet, uz automatsku validaciju i ljudski pregled.

## 13. Lekcije iz stvarnog M1 razvoja V33–V93 — kandidat za obuku agenata

Vlasnik je dostavio devet istorijskih GLB-a (V33, V37, V45, V49, V57, V64, V74, V79, V85), V93 iz prethodne predaje i Snail_City_Organic_Tissue_Rigid_Shell_Sources.txt (SHA-256 c733e67729d837cd4b689fecde4d6a9563ec0562fc98d5faa7643e2e358e4d4a). Ovo je M1, ne Parko. Dokument Sources je predlog, ne dokaz implementiranih API-ja, parametara ili usvojenog standarda. Izvorni GLB-i nisu menjani. Jedan izvršilac, ne nezavisni agenti. V91/V92 i verzije između uzoraka nisu dostupne, ne pripisivati tačan uzrok određenoj neviđenoj reviziji.

### Izvršeni dokaz i njegov opseg

Python 3.13.5 / NumPy 2.3.5, GLB header, JSON i binarni accessori; 10 modela, 190 pojedinačnih morf pozicija, 902 uzorka lokalne interpolacije 22 LINEAR weight kanala (41 tačka po kanalu, uključeni krajevi), upoređeni SHA-256 atributa, indeksa, rig/nodes/skin, inverse bind matrica i svih klipova. Kontrole: sintetički kolaps trougla daje nultu površinu, dosledno preindeksiranje čuva površinu. Prag za skoro degenerisani trougao: površina < 1e-10 × dijagonala bbox osnovnog tela na kvadrat; radni dijagnostički prag, ne release standard. To nije test vizuelnog defekta, post-skin geometrije, samopreseka ili kolizije; konačan rezultat zavisi od stvarnog prikaza. Nisu proverene sve tačke neprekidnog vremena.

| Verzija | GLB B | Skoro degenerisani trouglovi osnovnog tela | Najveći broj u uzorkovanom morf klipu |
|---|---:|---:|---:|
| V33 | 28816352 | 1013 | 1363 |
| V37 | 28816368 | 1013 | 1360 |
| V45 | 28816520 | 1013 | 1322 |
| V49 | 28816512 | 1013 | 1315 |
| V57 | 28816516 | 1013 | 1314 |
| V64 | 28816520 | 1013 | 1314 |
| V74 | 28816520 | 1013 | 22304 |
| V79 | 28816516 | 1013 | 23616 |
| V85 | 26808168 | 0 | 20920 |
| V93 | 26809928 | 0 | 20917 |

- V33–V79: 45141 verteksa/89954 trouglova tela, isti indeksi i osnovne pozicije; 687 boundary i 363 nonmanifold ivica na sirovim indeksima (ne weld, mogu uključivati export seam). Kućica 67650 V/135296 T, identični atributi i indeksi. V33→V37 menja 17 pozicionih/normalnih targeta i dva LAB klipa; V37→V45 9 targeta; V45→V49 10, bez izmene klipova; V49→V57 10 i dva klipa; V57→V64 9, bez izmene klipova. Ne zaključivati da je naziv operacije dokaz uspeha.
- V64→V74: šest promenjenih pozicionih/normalnih targeta (10,12,13,14,15,16), dva LAB klipa, bez promene osnovne mreže ili skin/bind/nodes. U uzorku povratka u 2,7 s: 22304 skoro degenerisanih, 21308 novih u odnosu na bazu, 918 tačno nultih. Pri strožem pragu 1e-12 ostaje 16229. To je dokaz velike razlike lokalne površine, ne automatski vidljivi defekt. Prvi veliki skok je u intervalu V64–V74, tačna međurevizija i autor uzroka nepoznati. V74→V79: 5 morfova, boja, LAB retract; maksimum 23616.
- V79→V85: promenjeni svi osnovni atributi i indeksi obe mreže, svi morfovi; telo 43883 V/87762 T, kućica 58485 V/116966 T. Na sirovim indeksima tela 0 boundary/nonmanifold, u osnovnoj pozi 0 skoro degenerisanih trouglova. Skin/node i inverse bind potpis isti; to nije dokaz kompatibilnosti morph paketa. U povratku 3,4 s ostaje 20920 skoro degenerisanih (0 tačno nultih u tom uzorku). Osnovna topologija sređena, deformacioni problem nije rešen ovim merilom. Promena kućice između verzija nije sama po sebi dokaz deformacije tokom klipa.
- V85→V93: osnovni atributi/indeksi obe mreže isti, rig/nodes i inverse bind isti, promenjeni targeti 3,4,6,7,8,9,10,11,12,13,14,15,16 i tri klipa (retract, oba LAB ciklusa). V93 extras deklaracija LAB_V86_trial_slots preuzima 3,4,7,8 za kubne kontrolne tačke; targetNames i LAB nazivi još nose starije oznake V18/V28, scope metadata V25 u svih deset. Isti naziv ili rig nije dovoljan za semantičku kompatibilnost. Proveriti sve presete i mapiranje klipova, uključujući obični retract. V93 u LAB retract 3,4 s: 20917 skoro degenerisanih, 0 tačno nultih, 10362 pri 1e-12. Ne tvrditi da su svi nulti ili vizuelno vidljivi.
- Svih 10: kućica ima jednu aktivnu kost Shell sa zbirnom težinom 1. U V33–V79 obični retract ipak animira pretke Pelvis (skala 0.19–1) i ShellMount (1–5.263158). To može biti kompenzacija, ali ne dokazuje rigidnost između ključeva; proveriti stvarni world transform, singularne vrednosti, rastojanja i kontakt. U V85/V93 nema nejediničnih animiranih scale vrednosti na pregledanom lancu kućice; pozitivan strukturni nalaz, ne kompletan dokaz rigidnosti.
- V33–V79: morf payload 20.584.296 B (pozicije i normale po 10.292.148), geometrija 8.028.408 B. V85/V93: morf payload 20.010.648 B, geometrija 6.551.504 B, animacije 97.436 B, 38.300 B standardnim referencama nepokriveno (ne brisati bez custom pregleda). 19 targeta kroz sve verzije. Za V93 74,64% paketa čine morfovi; odvojeni kompletni GLB po akciji bi duplirao najveći trošak. Sparse proba iz prethodne predaje ne donosi uštedu na gustim deltama V93; gzip je transfer, kvantizacija numerički kandidat, ne gotov eksport.

Originali: ZIP M1-V33-V93-training-evidence.zip, SHA-256 3da3a3f91e509b0d6fbaed244e04e624517fbf5b5c4e88170a8edd3bde1c91d7, dostavljen vlasniku u razgovoru (nije uploadovan u repo), sadrži skripte, JSON sa svim punim hash-evima, logove i uputstvo reprodukcije. V93 SHA-256 c5da7ab66fff540c80f923641d891bd1722f368e15913dc846a6c0430f5af154.

### Šta izbegavati, šta popravljati, čime se služiti

1. Ne proglašavati sveže verzije boljim, niti ponavljati Smooth/Sinc samo prema nazivu. Freeze baseline i prve razlike; prvo V64/V74 isti topology i relevantni uzorci, izolovati promenu targeta naspram weight kanala, uz očuvanje ispravnih delova V85/V93. Promena jedne promenljive, zatim interakcije. Ne preskakati prethodni klip.
2. Ne kompresovati tkivo u matematički skoro jednu tačku samo da nestane; lokalno preraspodeliti preseke, održati vidljivi oblik i obod, zaštititi stopalo i lice. Uporediti lokalno pre i posle skinninga; topološki, near-zero, normalni ugao, kontakt/samopresek i vizuelni oracle odvojeni. Ne zahtevati konstantnu zapreminu. Pozitivan topology rezultat V85 sačuvati, ne vraćati staru mrežu samo zbog bolje lokalne metrike V64.
3. Od Sources predloga koristiti prvo parametarski Surface Flow/curve sa nezavisnim rx/ry presecima, lattice/FFD i lokalne korektivne morfove kao offline kandidate, uz zaštićene zone i stabilnu korespondenciju verteksa. SDF/koliziona pomoćna mreža je kandidat za kontakt, ne dokaz samopreseka niti automatska korekcija. Testirati prvo minimalnu razlikovnu probu, potom PBD/XPBD/FEM/MPM samo ako jednostavnije ne zadovoljava; ne uvoditi solver ili library automatski. Surface Flow i funkcije flowAlongPath, fitToAperture, growEyeStalks itd. su predlozi sopstvenog API-ja, ne postojeće funkcije. Parametri mekoće nisu izmereni fizički parametri.
4. Odvojena kruta kućica sa stvarnim otvorom, jedan rigidni kontroler; dozvoljene translacije i rotacije. Ne oslanjati se samo na jednu kost: proveriti roditeljske transformacije i bind, veličinu i rastojanja tokom svih klipova; skalirana kompenzacija može varirati između ključeva.
5. Organska anatomija: masa nisko kroz otvor, širenje, glava, pupoljci, pipci, oči, lice; povratak zasebno (mimika, pokrivanje očiju, povlačenje pipaka, kompaktno tkivo, uvlačenje). Ne zamenjivati organski rast globalnim scale-om/opacity; ne presuđivati prema nazivima V37/V64. Očitati i renderovati stvarne međukadrove; proveriti odsustvo prodora i vidljivost u svim ugovorenim uglovima. Ovaj istorijski pregled nije dokaz redosleda anatomije.
6. Ne pretpostavljati da GLB prenosi Blender authoring modifikatore. Bake na stabilni rig/morfove, reimport u nezavisan renderer, validacija accessora i svih klipova, uključujući normala/boje/materijale, presete i trial slot semantiku. Izvorna deklaracija nije lanac dokaza; za trajnu bazu znanja Training mora proveriti primarni i nezavisni drugi izvor.
7. Game-first: odvojiti master od GAME asseta; retopologija sa zajedničkom mapom svih atributa i targeta, selektivno gušće oko očiju/otvora, deljeni rig, istražiti manji broj korektivnih morfova uz vizuelni oracle, kvantizaciju i kompatibilnu kompresiju. Ne birati renderer pre poređenja stvarne potrošnje i kvaliteta. Arhitektura otvorena za korekciju kada dokazi nalažu.

### Konkretna nadogradnja obuke po ulogama (kandidat, ne aktivacija ili kvalifikacija)

| Uloga | Nova praktična kompetencija i minimalni dokaz |
|---|---|
| Coordinator / Handoff | Verzija, SHA, stvarni stage i clip mapa; zamrznuti kontraprimer, predati prvi neuspeh i rollback. Ne proglasiti V93 finalnim zbog imena. |
| Training | Razlikovati lokalnu near-zero metriku od vidljivog defekta; preneti princip na svež kandidat; uporediti FFD/curve/SDF i korektivne morfove iz dva izvora, izolovana proba. |
| 3D Master Creator / Organic QA | V64→V74: izolovati šest promenjenih targeta i dva weight klipa uz istu topologiju. Proveriti površinu, normalu, kontakt, siluetu, skin i sve klipove. Očuvati topološko poboljšanje V85. |
| Visual Design | Redosled anatomije u emergence i return, karakter na 1–2 cm, isti ugao i vreme; ne zameniti referencu generičkim pužem. |
| Rendering | Rigidnost lanca i bind, stvarni reimport, problem normala vs geometrija, uzorkovanje među ključevima i post-skin; rasterizacija nije dokaz kolizije. |
| Architecture / Engineering | Semantička kompatibilnost targetNames/slotova, preset i clip ID; dokazati NO-CHANGE/minimalnu korekciju/alternativni backend. Odvojiti authoring, asset package, renderer i domain/clock/save. |
| Stress / Chromium QA | Uporedive scene i stvarni uređaji, cold/warm, lifecycle, fallback, frame time i memorija; bez tvrdnje o FPS iz GLB-a. |
| QA Planning / Assurance | Prag i oracle pre probe; različiti pragovi i tačne nule; ne proglasiti zatvorenu mrežu bezkolizionom; validirati malformed i nekompatibilne pakete. |
| Defensive Auditor | Read-only redigovani nalazi: tražiti dokaz prve razlike, ne prihvatiti PASS iz metadata ili topologije; odbraniti korisnu V85 promenu, predati QA-u minimalnu proveru. |
| Reliability / D7 Controller / Conduct | Originalni dokaz i tačna revizija, odvojiti test, kvalifikaciju i odluku vlasnika, ne samopotvrđivati. |
| Legal / Marketing / Release | Poreklo/licenca, stvarna veličina i prikaz, neobećavati performanse ili release na osnovu LAB-a, PMV kad primenljiv. |

Sledeći ciljani test: na odobrenim kopijama V64/V74 ista osnovna mreža, izolovana matrica 2×2 (V64 morfovi/weights, V74 morfovi/weights, oba ukrštena), iste fizičke tačke i svi relevantni klipovi; prvo proveriti indeks/target semantics i prikaz. Zatim V85/V93 kao kandidati sa čistom osnovnom mrežom, ispitati zaštićenu lokalnu preraspodelu i kontinuirane međukadrove. Ne usvajati metode samo iz ove istorijske dijagnostike. D7 i pojedinačne kompetencije ostaju nepotvrđene, nezavisne sesije nisu pokrenute. Bez izmene produkcije, mastera ili aktivnih skillova.

### Izvršena razlikovna 2×2 proba V64/V74

Zaključana ista osnovna mreža (identične pozicije i indeksi), imena i broj targeta, trajanja i nazivi klipova. Na 41 istoj vremenskoj tački po klipu ukršteni su lokalni pozicioni morfovi i LINEAR weight kanali; ukupno 328 uzoraka, dijagonale 164 uzorka daju identične brojeve prethodnoj probi. Ukršteni parovi su samo dijagnostička numerička kontrola, nisu eksportovani kandidati.

| Izvor morfova | Izvor weights | Max emerge | Max retract |
|---|---|---:|---:|
| V64 | V64 | 1314 | 1314 |
| V64 | V74 | 1314 | 1315 |
| V74 | V64 | 22318 | 22323 |
| V74 | V74 | 22250 | 22304 |

Za ovu metriku skok prati pozicione morfove V74, ne primarno promenjene weight krive. Ne popravlja se samo retimingom. Sledeća razlikovna proba: izolovati šest promenjenih targeta pojedinačno i njihove kombinacije, locirati pogođene materijalne preseke i redistribuirati lokalno; validirati post-skin i stvarni vizuelni ugovor. Ne prenositi morfove V64 naslepo na V85/V93 (promenjena topologija). Originalni komplet sa dodatnom probom: M1-V33-V93-training-evidence-full.zip SHA-256 a52315e1f993108ba5a9f50799cde09e76f68e5ceca30f1cd3f448e4f3268b48; dostavljen vlasniku, nije uploadovan u repo. Bez izmene GLB-a ili aktivnih skillova.

### Ciljana izolacija šest morfova i brzina dijagnostike (09.12.2026)

Na istoj osnovnoj mreži V64/V74 i fiksnim V74 weight kanalima izvršeno 14 varijanti × 41 vremenska tačka × 2 klipa = 1148 lokalnih uzoraka. Dve polazne kontrole identične prethodnoj 2×2 probi; kontrolisani kolaps i dosledna reindeksacija prolaze očekivane provere. Prag ostaje isti. Pojedinačno dodavanje promenjenog V74 morfa u V64 i pojedinačno vraćanje V64 morfa u V74 su dijagnostičke numeričke probe, ne novi GLB kandidati.

| Target indeks (0-based) / stage | Dodavanje u V64: emerge / retract max | Vraćanje u V74: emerge / retract max |
|---|---:|---:|
| 10 / 08 | 1314 / 6329 | 22250 / 22304 |
| 12 / 10 | 6288 / 6284 | 22250 / 22304 |
| 13 / 11 | 19304 / 19250 | 22132 / 22130 |
| 14 / 12 | 6764 / 7104 | 21547 / 21836 |
| 15 / 13 | 18915 / 6412 | 22250 / 22304 |
| 16 / 14 | 6280 / 6342 | 22250 / 22304 |

Baseline V64 morfovi sa V74 weights: 1314/1315; V74: 22250/22304. Najveći pojedinačni doprinos u ovom eksperimentu: target 13 (LAB_V18_CycleStage_11), zatim 15 za emerge. Vraćanje samo jednog targeta ne uklanja problem; maksimumi se mogu javiti u različitim vremenima i nisu aditivni. Potrebna je lokalna, koordinisana korekcija više faza uz oracle anatomije, kontakta i post-skin prikaza. Ne vraćati istorijske delte u V93 bez mapiranja promenjene topologije. Jedno izvršenje trajalo 7,26 s (Python/NumPy, OPENBLAS_NUM_THREADS=1); nije dokaz ubrzanja celog projekta. Originali netaknuti. Paket M1-target-isolation-training.zip SHA-256 c85624adeeda32a5f9890e6d42b1a2b8c30aaa0d28c4f3f1aa13984ffa4f16db, predat vlasniku u razgovoru, nije uploadovan u repo; skripta, JSON uzorci i log.

**Primenjiva lekcija za bržu realizaciju (kandidat):** pre ručne korekcije inventar/hash i diff atributa; zatim razdvojiti weight od morph geometrije, izolovati promenjene targete, ispitati njihove interakcije, pa tek onda lokalno korigovati. Smoothing koristiti samo za dokazanu neravninu, ne kao zamenu za korekciju raspodele materijalnih preseka. Odvojiti brzu lokalnu trijažu od potpune vizuelne i runtime provere; ne skraćivati obavezne provere. Koordinator meri vreme do prve dokazive dijagnoze, broj odbačenih pokušaja, broj regresija i vreme do prihvaćenog rezultata u narednim uporedivim zadacima. Training zadaje svež slučaj sa promenjenim targetom/weights bez unapred datog odgovora; 3D i Rendering predaju originalne dokaze; QA proverava kontraprimer i post-skin; Reliability proverava nezavisnu predaju. Nema dokaza ubrzanja drugih agenata dok se ne izmere njihove stvarne predaje. D7/D8 i aktivni skillovi nepromenjeni.

## 14. Sinhronizovana predaja V93 i sledeći krug kompetencija

Kanon istraživanja: ovaj dokument; zajednički zapis i originalne predaje: [PR #18](https://github.com/tihidon/test2/pull/18), [V93 praktični krug](https://github.com/tihidon/test2/pull/18#issuecomment-7547103251). Sadržaj prethodne predaje je ponovo pročitan, ne duplirati evidenciju. V93: 26.809.928 B, 102.368 verteksa, 204.728 trouglova, 19 morfova, 29 kostiju, 7 klipova. Morph pozicije i normale ukupno 20.010.648 B (74,64% paketa). Sparse rekonstrukcija 38/38 tačna, ali nema uštede na gustim deltama; 38/38 namerno izgubljenih redova otkriveno. Gzip6 22.065.908 B, byte-exact roundtrip. Numerički 16-bit/8-bit morph payload 10.005.324/5.002.662 B, maksimalna lokalna poziciona greška blenda na ključevima 0,00144%/0,36861% dijagonale osnovnog bbox tela; nije validan glTF eksport niti vizuelni kriterijum prihvatanja. Zajednička permutacija targeta i težina čuva blend na 711 uzoraka; permutacija samo targeta narušava 94 uzorka. Sintetički epoch guard sprečava zakašnelo prepisivanje scene, nije test igre. Preuzimanje eksternih klipova samo uz mapiranje rig i morph semantike. Prioritet: pre izvoza optimizovane kopije istražiti redukciju mreže i broja/gustine korektivnih morfova, zatim kompatibilan encoding i stvarni reimport; ne birati arhitekturu prema veličini samoj.

Read-back 09.12.2026: kontrolne sume lokalnog originala V93 i tri ZIP paketa iz prethodnih predaja potvrđene; ZIP integritet (CRC) bez greške. Dokazi su predati vlasniku u razgovoru, nisu kopirani u GitHub. V93 ZIP SHA-256 e8dd089a8eb69c549490e21962751df2a5fb983363f19b686793bff82659db67; istorijski puni ZIP i izolacija targeta: lokatori i hash u §13. Ne tvrditi da su time potvrđeni svi rezultati ili kvalifikacija; formalni D7 nije izvršen.

Za svaki profil: isti kanonski dokument, jedan svež stručni slučaj, originalna predaja pre povratne informacije, poređenje sa prethodno zamrznutim kriterijumom, drugi slučaj za prenos znanja. Četiri ravnopravna kriterijuma: stručnost, samostalnost, snalažljivost, pouzdanost. Koordinator ostaje vodeći; bez kanala za nativno pozivanje zasebnih sesija, dostupne profile primenjivati sekvencijalno kao jedan izvršilac i ne pripisivati mu nezavisne ocene. Pojedinačni rezultati NEPOTVRĐENO; dostupnost, čitanje i kompetencija se ne izjednačavaju. U DOC-003 se vodi samo potvrđeni identitet profila, ne izmišljena nova verzija ili status kvalifikacije. Sync znači zajednička referenca na ovu vodilju, ne promena aktivnih pluginova. Vlasnik je odobrio dokumentacioni merge; izvršni kandidati i trajno usvajanje metoda ostaju ZADRŽI ZA QA.

## 15. Novi 3D sistem — authoring, AI izvršioci i QA (11.12.2026, kandidat)

**Status: U PROVERI / ZADRŽI ZA QA po SC-KG-01.** Vlasnik je zatražio primenu i update novog 3D sistema i uključivanje 3D/QA/koordinacionih profila, uključujući defanzivni pregled. Ovaj dokumentacioni kandidat razrađuje taj opseg; nije instalacija, usvajanje tačnih verzija, objava skilla, produkciona promena niti odobrenje troška ili prenosa privatnih asseta eksternom servisu. SC-A10.1, CP01–CP10, SC-DEC-01, D7/D8 i PMV ostaju. Baza test2 `71d8487449c33ceef0e52c067fc16268c0695118`, zajednički agenti `7235aac3091c13ec187b227c3505e4cca26b2232` (očitani main refovi 11.12.2026). Jedan izvršilac; nema zasebnih individualnih predaja pozvanih profila.

### 15.1. Jedna arhitektura, odvojena okruženja

| Sloj | Mesto i vlasnik | Namena |
|---|---|---|
| Ugovor i znanje | test2 / postojeća vodilja, SSOT i Coordinator; agenti / postojeće stručne reference | Tačan commit, referentni oblik, kontrolne poze, odobren opseg, isti oracle za sve izvršioce |
| AI izvršilac | GPT/Codex; opcioni Claude Code/Fable; kasnije lokalni model | Plan i pregledane komande, stvarni 3D rezultati; model nije vlasnik mastera, dozvola, odluke ili release-a |
| Veza | Lokalna radna stanica: postojeći Blender Bridge; izolovani MCP for Blender kao alternativa | Kontrolisano upravljanje Blenderom; jedan izvršilac/pisac po sceni, bez preklapanja aktivnih operacija |
| Authoring | Blender, bpy/rig/shape keys; QRemeshify kandidat | MASTER .blend; odvojena kruta kućica i jedna kontinuirana organska mreža tela. Retopologija na kopiji pre rigging-a ili uz dokazano ponovno mapiranje svih atributa |
| Analiza | Izdvojeni Python/OpenCV | Dijagnostika poravnatih referentnih slika i stvarnih rendera; nije dokaz kolizije |
| Render QA | Postojeći Blender batch render; BlenderProc kandidat samo ako je koristan | Fiksirane kamere i svetlo, stvarni RGB kadrovi; po potrebi dubina, normale i segmentacija |
| Export QA | Postojeći GLB tok; glTF Validator i kompatibilna optimizacija | GAME kopija, hash, format, rig/morfovi, svi klipovi, ponovni uvoz i regresije |
| Runtime QA | Postojeći Character & Beauty LAB / Chromium; zatim odobreni build | Stvarni prikaz i međukadrovi, kontakt, anatomija i mobilne performanse |

Alati za authoring i QA nisu zavisnosti browser igre. Test2 ne dobija novi renderer, gameplay kod, ekonomiju, sejv ili distribucioni servis ovim kandidatom. Postojeći Bridge ne gasiti niti zamenjivati dok alternativa nema dokaz i odobrenje; jedna aktivna Blender scena nije prostor za konkurentske agente. Master ostaje netaknut. Skripte i dokazi se organizuju kod postojećeg vlasnika; `tihidon/animacije3d` je u prethodnoj proveri bio prazan, njegovo inicijalno podešavanje nije predmet ovog diff-a.

### 15.2. Kandidati alata i obavezne razlikovne probe

| Alat / izvor | Uloga i preduslov | Proba i negativna kontrola | Trenutni status |
|---|---|---|---|
| [MCP for Blender](https://github.com/ahujasid/mcp-for-blender) | Alternativni lokalni MCP server/add-on; pregled tačnog release-a, licence, zavisnosti i načina povezivanja; izolovani profil/proces | Na sintetičkoj sceni pročitati stanje, napraviti testni mesh, proveriti readback i rollback; neovlašćen klijent mora biti blokiran efektivnom izolacijom, ne samo promptom. Loopback sam ne dokazuje autorizaciju drugih lokalnih procesa. Za konkretan release dokazati granicu pristupa datotekama, procesu i mreži, kao i odsustvo pristupa postojećoj sceni i poverljivim podacima. Bez javnog/LAN socketa ili automatskog preuzimanja asseta. | NOT RUN; postojeći Bridge ostaje |
| [QRemeshify](https://github.com/ksami/QRemeshify) | Retopologija u Blenderu; utvrditi kompatibilan release i licencu; kopija nerigovanog tela | A/B: silueta, ivice i kontinuitet, otvor, kontakt; negativna kontrola: neodobrena rupa u telu, prodor zida ili pogrešna korespondencija atributa. Stvarni otvor kućice nije defekt; export seam nije sam po sebi rupa. Promenjen redosled vertexa nije sam po sebi greška ako se dokaže ispravna korespondencija svih atributa. Na rigovanoj kopiji obavezno dokazati mapu skin/weights, UV, morph targeta, klipova i socketa; bez nekontrolisanog remesha mastera. | NOT RUN |
| [OpenCV](https://github.com/opencv/opencv) | Izdvojena CPU dijagnostika slika; identična kamera, svetlo, rezolucija, pozadina; eksplicitne maske kada se meri silueta | Identitet = 0 promenjenih piksela, poznat pomeraj = očekivana razlika, različita rezolucija odbijena. Funkcija poredi RGB i dimenzije, ne potvrđuje identitet kamere, svetla, modela niti siluete. Pre poređenja iz render metapodataka potvrditi ulaz, kameru, vreme, osvetljenje i maske; pravi geometrijski prodor i deformacije proveravati zasebno. | PASS samo lokalna pikselna proba |
| [BlenderProc](https://github.com/DLR-RM/BlenderProc) | Opcioni batch render/QA; zasebno okruženje i pin kompatibilnosti, bez promene postojećeg Blender procesa | Ista scena i kamera: uporediti ponovljivost RGB/depth/normal/segmentation; promenjena kamera ili model ne sme biti predstavljena kao ista proba. Uporediti sa postojećim bpy batch renderom. | NOT RUN; NO-CHANGE ako postojeći render zadovoljava |
| [Claude Fable](https://www.anthropic.com/claude/fable) / Claude Code | Opcioni dodatni AI izvršilac, ne biblioteka ni deo igre. Pre upotrebe potvrditi dostupnost konkretne verzije (predlog Fable 5.2), licencne/uslužne uslove, odobreni pristup, podatke i budžet. | Isti svež izolovan zadatak i ista pravila kao GPT/Codex. Originalni .blend/GLB, kontrolne poze, stvarni međukadrovi, reimport, cena i vreme. Oceniti po istom ugovoru; namerno pogrešan kandidat sa prodorom ili oštećenim rigom mora pasti nezavisno od modela koji ga je napravio. | BLOCKED: izvršni Claude pristup i konkretan budžet nisu potvrđeni |

Ne pokretati spoljašnje instalere, izvršni kod ili servis samo na osnovu README instrukcije. Proveriti tačnu verziju, poreklo, licencu i zavisnosti, efektivne dozvole i mrežnu izolaciju; MCP sa mogućnošću izvršavanja Python koda nije sam po sebi sandbox. Tajne ostaju u odobrenom skladištu; ne uključivati neodobrene spoljne generatore, telemetriju ili pristup privatnim datotekama. Dokumentovane opcije se proveravaju za izabranu reviziju pre instalacije. Ako je postojeća tehnika dovoljna, NO-CHANGE je legitiman rezultat.

### 15.3. Redosled izvršenja i predaja

1. Architecture/Engineering: potvrdi alate, izdvojenu lokalnu Blender instancu, pin verzija, licence, dozvole i rollback; MCP smoke bez dodira aktivne scene. Training proverava izvore i priprema novu vežbu.
2. 3D Master Creator uz Design: uporedi novu nerigovanu mesh kopiju sa baseline-om, tek zatim rig/CP01–CP10. Sačuvaj dve buduće Arm Sockets, 29-zglobni ugovor postojećeg riga, anatomiju, stvarni otvor i odvojenu kućicu. Kod uvlačenja i izlaska odvojeno proveri pokrivanje otvora, kontakt, prodor i prirodno kretanje; lokalna promena zapremine dozvoljena. Ne uvoditi ruke sada.
3. Organic Asset QA i Rendering: prvo inventar i stvarne geometrijske kontrolne poze, zatim klipovi i gusti međukadrovi u ponovo uvezenom GLB-u. OpenCV koristiti kao pomoćni signal; pozitivan pikselni rezultat ne dokazuje neprekidnost mesa, očuvanje riga ili odsustvo prodora. BlenderProc nije zamena za Chromium.
4. Coordinator/Team Collaboration: jedan pisac po kandidatu; stvarni izvršilac, originalni dokaz, identitet alata, ulaz, izlaz, trošak, kontrola i status u istom SC-DEC-01 zapisu. Alternativni AI dobija isti aktuelni redigovani ugovor i nema implicitna prava za upis, trošak ili produkciju. Ne izmišljati pozive ili prijem drugih agenata.
5. Defensive Auditor: samo statički odobreni redigovani dokazi. Ključne odvojene tvrdnje: bezbedna konfiguracija MCP-a, kompatibilnost retopologije sa animacijom, granica pikselnog dokaza, eksterni AI pristup. QA izvršava provere, auditor ne pokreće alate. Reliability/D7 proverava originalne dokaze; vlasnik odlučuje D8. Posle odobrenog merge-a/objave primeniti PMV i DOC-VER-01; stvarno ponovno učitavanje i individualna primena odvojeni su od objave.

### 15.4. Opaženi lokalni dokaz i granice

11.12.2026, izolovani Linux kontejner, Python 3.13.5, OpenCV 4.13.0, NumPy 2.3.5. Ponovljena lokalna read-only proba `snail_city_3d_frame_probe.py` (SHA-256 `4942a074cbd2a9ce5627124dfc3d047fbf9a55a955e24480140c706145058617`): 5/5 kontrola (identična slika, šest promenjenih piksela kod pomerenog 3x3 kvadrata, bounding box, granični prag, odbijanje različite rezolucije). Na referentnom GIF-u 414x414 frejm 0/0: 0 promenjenih piksela; 0/1: 120776 (70,4661%, prag 0). Izvorni lokalni recheck log SHA-256 `67f015c5e0a3683d9e409cafa547170658522d1cdaf8c6a0df17f3095e5a716f`. Originali su u predaji razgovora, nisu preneti u javni repo. Razlika cele slike uključuje pozadinu i GIF kvantizaciju, nije procenat poboljšanja niti render stvarnog GLB-a. Ne pripisivati PASS implementaciji ili integraciji. Za nezavisnu D7 proveru pribaviti odobreni original, ne samo ovaj sažetak.

Izvršilac je ChatGPT (sekvencijalna primena učitanih Master Creator, Team Collaboration, Organic QA i koordinacionih uputstava; auditorov profil razmatra samo statički redigovan nalaz, nema zasebnog izvršioca). Prethodno je Blender Bridge očitan kao ready/busy, bez izmena scene; ova dokumentaciona dopuna ne potvrđuje novu instalaciju, izvršenje Fable-a, QA stvarnog GLB-a ili performanse. Stvarno pojedinačno učitavanje, distribucija novih profila, D7/D8 i integracija ostaju otvoreni.

**Rollback:** odustati od dokumentacionog kandidata bez merge-a; ako kasnije bude odobrena integracija, reverzibilno ukloniti samo konkretno izolovano kandidatsko okruženje prema odluci vlasnika. Ne dirati postojeći Blender Bridge, master, odobrene assete ili runtime.

### 15.5. Defanzivni pregled i razlikovne kontrole (11.12.2026)

Pregled kandidata `4015a30454bf71a593d963881ea3c9a6aa6e35d6`, blob `2347a30eb8376e05904b9562f408b3ffa55c9e94`: GitHub read-back i compare prema bazi iz §15 potvrđuju jednu promenjenu putanju, 47 dodatih redova, nula obrisanih, stari tekst vodilje identičan kao prefiks. To je dokaz ograničenog diff-a, ne kompletna nezavisna kontrola Git stabla, efektivnih dozvola, release-a ili runtime-a. Defanzivni profil primenjen je u istoj sesiji na statičkim projektnim izvodima; nije zaseban auditor, formalni D7 niti potvrda tehničke izolacije.

| Nalaz | Odluka / dokaz | Preostalo |
|---|---|---|
| QA-3D-01: pogrešan oracle retopologije | Prethodni tekst §15.2 bi odbacio i validnu permutaciju verteksa. Ispravljena formulacija; sintetički upareni test pokazuje identičnu zatvorenu geometriju i nultu grešku pravilno mapiranog morfa/weights; bez mapiranja maksimalna komponentna greška morfa 0,30000000000000004, weights 0,75. | Stvarna QRemeshify retopologija, prenos na drugačiju topologiju, rig/GLB i CP01–CP10: NOT RUN. |
| QA-3D-02: domet RGB poređenja | OpenCV postojeća funkcija proverava dimenzije i RGB vrednosti; ne zna kameru, model ili svetlo. Sintetička promena intenziteta uz identičnu binarnu masku menja 64 piksela; identičan RGB sa različitim sintetičkim camera ID daje nula. Ispravljena formulacija §15.2. | Stvarni render metapodaci, silueta i 3D kontakt: NOT RUN. |
| QA-3D-03: MCP granica | Loopback sam ne garantuje autorizaciju lokalnog klijenta. Dopunjen zahtev za efektivnu izolaciju; ne prijavljuje se potvrđena izloženost ili ranjivost konkretne instalacije. | Tačan release, odobrena izolovana instanca i bezopasna pozitivna/negativna proba: BLOCKED do preduslova. NO-CHANGE za postojeći Bridge. |
| QA-3D-04: dokaz i usvajanje | SHA-256 originalnog lokalnog OpenCV koda i loga iz §15.4 ponovo očitani i podudarni. Statusi alata i zabrana eksternog prenosa ostaju. | Nezavisna interna provera, konkretna Claude/Fable dostupnost, trošak, tačne licence/revizije, objava i stvarna primena profila: otvoreno. |

Ovlašćeni QA izvršilac (ChatGPT, ne auditor) izveo je šest sintetičkih razlikovnih kontrola u postojećem izolovanom kontejneru (Python 3.13.5, NumPy 2.3.5, trimesh 4.11.1, OpenCV 4.13.0). Sve 6/6 potvrdile očekivano ponašanje kontrola. Skripta `review_controls.py`, SHA-256 `1d710e5ac8b46b86599060d51940b692dbbefe8810b8783b1c49b000a52303b2`; originalni JSON `review_controls.json`, SHA-256 `6fcaa0a3baabba22b3f69c0a56d1dedf7200f8f59f0d957f3a7ca2c963b98a26`, lokalni artefakti u predaji razgovora. Prethodni dokaz je očuvan. U kontejneru nisu dostupni Blender/bpy i BlenderProc; test nije instalacija ili izvršenje QRemeshify, MCP-a, BlenderProc-a, Fable-a ili igre. Ova proba ne potvrđuje generalnu retopologiju niti realnu animaciju.

Naredni tehnički korak: za izolovano Blender okruženje identifikovati stvarne verzije i odobrenu konfiguraciju, a zatim izvršiti odvojeni smoke/rollback i stvarnu A/B retopologiju; postojeći master i aktivnu scenu ne dirati. Za defanzivni pregled dostaviti samo redigovane statičke dokaze; izvršnu proveru radi ovlašćeni QA. Status ostaje ZADRŽI ZA QA po SC-KG-01.

### 15.6. QRemeshify 1.1.0 — pregled tačnog izvora i priprema praktičnog pilota (11.12.2026)

Nastavak istog [PR #23](https://github.com/tihidon/test2/pull/23), bez promene izvršnog koda i bez novog standarda. Main test2 i agenti ponovo potvrđeni prema §15. Učitani 3D Master Creator, Team Collaboration, Organic Asset QA, Coordinator i Defensive Auditor profili; jedan izvršilac, statički pregled audit materijala odvojen od lokalnog QA izvršavanja, bez nezavisne predaje. Repo DOC-003 i učitani profil nisu ista tvrdnja o verziji.

**Identitet spoljnog kandidata:** [QRemeshify tag 1.1.0](https://github.com/ksami/QRemeshify/releases/tag/1.1.0) razrešen do commita `e5e567958b34cfaed373a102bb7aa56454d642aa`. Manifest, blob `9d13f8f82a7a472e6bc08c8b922d4d00ce206bf8`, navodi Blender >=4.2.0, windows-x64, linux-x64, macos-arm64, GPL-3.0-or-later i pristup fajlovima za OBJ import/export. README istog taga kaže da je Windows podržan, Linux/macOS još u testiranju; deklarisana platforma nije dokaz izvršne kompatibilnosti. Pregledani Python moduli nisu pregled kompletnih native binarnih zavisnosti. Tačan release ZIP, hash, ABI i licence svih uključenih biblioteka nisu potvrđeni. Učitani su izvorni tekstovi, ne izvršavani.

| Nalaz | Original na fiksiranom commitu | Odluka za Snail City |
|---|---|---|
| QA-3D-05: izlaz je novi statički mesh, ne preneti Master Rig | [operator.py 49–58, 150–172](https://github.com/ksami/QRemeshify/blob/e5e567958b34cfaed373a102bb7aa56454d642aa/QRemeshify/operator.py#L49-L58), [import i novi objekat](https://github.com/ksami/QRemeshify/blob/e5e567958b34cfaed373a102bb7aa56454d642aa/QRemeshify/operator.py#L150-L172), [exporter.py 38–63](https://github.com/ksami/QRemeshify/blob/e5e567958b34cfaed373a102bb7aa56454d642aa/QRemeshify/util/exporter.py#L38-L63), [importer.py 15–34](https://github.com/ksami/QRemeshify/blob/e5e567958b34cfaed373a102bb7aa56454d642aa/QRemeshify/util/importer.py#L15-L34). Evaluirani mesh -> OBJ -> novo telo od vertexa i faceova; original je sakriven. Nema u ovom putu prenosa UV, material slots, skin weights, shape keys, akcija i socketa na novi objekat. | Koristiti na nerigovanoj LAB kopiji ili uz zaseban dokaz prenosa atributa. Legitiman statički remesh nije kvar sam po sebi. Ne menjati Master. |
| QA-3D-06: status operatora i cache nisu dokaz izlaza | [operator.py 42–47](https://github.com/ksami/QRemeshify/blob/e5e567958b34cfaed373a102bb7aa56454d642aa/QRemeshify/operator.py#L42-L47), [108–145](https://github.com/ksami/QRemeshify/blob/e5e567958b34cfaed373a102bb7aa56454d642aa/QRemeshify/operator.py#L108-L145), [174–186](https://github.com/ksami/QRemeshify/blob/e5e567958b34cfaed373a102bb7aa56454d642aa/QRemeshify/operator.py#L174-L186). Trace i quadrangulate povratne vrednosti se ne proveravaju u pozivaocu; obrada QWException može završiti FINISHED; temp putanja zavisi od naziva objekta. | Prvi pilot cache OFF, jedinstven input/ime/temp, stvarni novi mesh i izlaz, proveriti grešku i povratne statuse nezavisno. Ne tvrditi dokazani stari cache ili kvar našeg Blendera bez runtime probe. |
| QA-3D-07: native granica | [lib/__init__.py 29–60](https://github.com/ksami/QRemeshify/blob/e5e567958b34cfaed373a102bb7aa56454d642aa/QRemeshify/lib/__init__.py#L29-L60), blob `6fa9d42c950253cc9a54ca1df80b2f3b10b0d620`: ctypes učitava QuadWild i QuadPatches native biblioteke. | Zaseban OS proces/ograničeni nalog ili VM, bez poverljivih podataka, bez aktivnog mastera i mreže, pregled tačnog paketa i hash pre pokretanja. Blender factory startup sam po sebi nije sandbox. |
| QA-3D-08: postoje javne prijave problema | [#34 Blender 4.5](https://github.com/ksami/QRemeshify/issues/34), [#41 Linux / symmetry](https://github.com/ksami/QRemeshify/issues/41), [#44 cache](https://github.com/ksami/QRemeshify/issues/44), [#46 gubitak atributa](https://github.com/ksami/QRemeshify/issues/46). | Prijave su signal za izolovan test, ne dokaz reprodukcije na našoj stanici. Prvi smoke bez cache i symmetry, zatim jedan faktor po probi. |

**Izvršni napredak QA, ne izvršenje QRemeshify-a.** U postojećem Linux kontejneru Python 3.13.5, NumPy 2.3.5, trimesh 4.11.1, lokalno je izrađena i izvršena read-only proba stvarne OBJ geometrije i statičkog GLB readback-a (`mesh_probe.py`). Zaključani ugovor attempt01 pre izvršenja: 9/9 očekivanih ishoda; posle pregleda dopunjen scope guard koji odbija GLB sa animacijom/skin/morph umesto statičke ocene. Attempt02: 11/11 očekivanih ishoda, uključujući dva namerno sintetička JSON markera za odbijanje nepodržanog opsega (nisu validirani animirani modeli). Sačuvani su oba pokušaja i ugovori. Attempt02 skripta SHA-256 `d9515c4328ef06ac3f30e3dec46bdab487713cff6b54ccdd952482eda24a0f42`, contract `8a906a29e46c36c8f05afeedfb9e945666f17ecd9eebac4bf48ca91904ceee9b`, rezultati `ee7c38f3c5b555d05240edc01d773a3d4cb10f60dd685560a2079e54b6bbde46`, input OBJ `301f9af28c9a0caa354db9081eae28abb19e2f88d5cc1a63ae88e8ecff50f113`. Originali su lokalni artefakti razgovora, ne objavljeni u repou. Test nije trajno usvajanje novog alata.

| Sintetički slučaj | Opaženi ishod |
|---|---|
| Ista površina, quad mreža | 1040/1120 poligona quad; 2160 triangulisanih lica ostaje 2160; 0 boundary edges; uzorkovana razlika približno nula. |
| Ispravna permutacija verteksa | Ista površina i struktura; ograničena statička provera prolazi. |
| Manja gustina | 1082 -> 534 verteksa; 2160 -> 1064 trouglova; p95 odstupanje 0,1645% dijagonale izvora, uzorkovani max 0,2520%. Sintetički primer, ne rezultat remeshera. |
| Rupa | Četiri boundary edges, FAIL iako je uzorkovana površinska greška približno nula. |
| Odvojena mala komponenta | Dve komponente, FAIL; p95 približno nula, uzorkovani max 60,0553% dijagonale. |
| Spljoštenje / obrnuta orijentacija | FAIL: p95 8,4541% dijagonale za spljoštenje; obrnuta orijentacija pada i kada je površinska razlika približno nula. |
| GLB readback / nedostajući izlaz / animacija ili morph marker | Statički trimesh GLB roundtrip prolazi ograničenu proveru; nepostojeći izlaz pada; nepodržan animacioni opseg se odbija. |

Test koristi 256 determinističkih area-weighted uzoraka po smeru plus ekstremne verteks pozicije, najbližu tačku na trouglovima, sirove indeksne ivice, broj komponenti i winding/signed orientation. Pragovi 1,2%/3% dijagonale isključivo za ovaj sintetički oracle; nisu standard za igru. Fan triangulacija quadova, seam/vertex split, vertex links, samopreseci, kontakt kućice, skin/morph, glTF Validator i stvarni runtime zahtevaju dodatne postojeće QA postupke. Ne zaključivati o realnoj retopologiji, koliziji ili performansama. U stvarnom pilotu koristiti iste kamere, stvarni izlaz i zasebnu proveru svih atributa.

**Blokade i sledeći dozvoljeni korak:** Bridge check_connection u ovoj sesiji vratio da računar nije povezan sa nalogom; lokalni kontejner nema Blender/bpy. Pokušaj čitanja javnog release API-ja iz kontejnera nije uspeo zbog DNS (curl exit 6); alternativni GitHub konektor omogućio je čitanje tačnog taga i izvora, ali ne potvrđuje release ZIP. QRemeshify NIJE INSTALIRAN niti izvršen. Ne ponavljati isti neuspeh. Za nastavak: aktivna Bridge Desktop konekcija, izdvojena instanca, pregled konkretnih release bajtova i odobrenje izolovane instalacije; isti nerigovani proxy kao A/B ulaz, cache OFF, symmetry OFF, proveriti read-back i rollback. Sačuvati postojeći Bridge i aktivnu scenu. Alternativni MCP, BlenderProc, Fable, nezavisni D7, objave profila i merge nisu izvršeni. Status ZADRŽI ZA QA.

### 15.7. Preuzet Windows paket, mrežni opseg i 3D Asset QA CI (11.12.2026)

Nastavak istog PR #23 na commitu `9e9f7d5961d4e372f2fcff80058a09468bbde4c1`, bez promene igre ili aktivnog CI workflow-a. Vlasnik je odobrio nastavak sa mrežnim pristupom i pitao da li je CI potreban. Mrežni pristup se koristi u razvojnom/QA opsegu za javne izvore i dozvoljene alate, ne proširuje read-only mandat auditora, nije dozvola za otvaranje javnog socketa, prenos privatnih asseta, tajne, trošak, instalaciju na aktivnu stanicu ili usvajanje svih novih zavisnosti. Jedan stvarni izvršilac (ChatGPT, sekvencijalni profili); nema zasebne auditorske/D7 predaje.

**Originalni QRemeshify Windows paket — prethodna izvršna predaja.** Bridge 4.5.3 LTS, Windows AMD64, 1.1.1 Desktop i 0.0.91 add-on tada su potvrđeni. Preflight nije našao QRemeshify među aktivnim/dostupnim direktorijumima dodataka, ugrađeni QuadriFlow dostupan. Javni GitHub release 1.1.0 (asset 197607082), 1.706.416 bajtova, SHA-256 `e7e1460371e5dc989ad34690b8c4cf7ddc2c0cc754e25c9aafba751f5dbcbfd9`. ZIP CRC, struktura putanja i manifest prošli; pregledani Python blobovi i manifest odgovaraju izvornom commitu iz §15.6. Dve native DLL biblioteke imaju PE machine 0x8664: lib_quadpatches.dll 2.001.408 B, SHA-256 `cc03cca4f1f69043bb137581b08d06438f6da3643f1a470a5674857af374a946`; lib_quadwild.dll 1.882.624 B, SHA-256 `f658fb002f9b9f10214a479ba67b80fd08204b5444096fa67f5b67a33a38061f`. Release API nije imao published digest. Lokalni hash identifikuje preuzete bajtove; ne dokazuje nezavisno autentičnost DLL-a, bezbednost, ABI, build provenance ili sve licence. Paket i audit JSON sačuvani i pročitani u korisnikovom projektu SnailCity_3D_Tools_LAB, Assets/QRemeshify-1.1.0-windows.zip i Reports/QRemeshify-1.1.0-package-audit.json. Originalni Bridge zahtev `bb_mcp_1797008667828_f65c1d`, completed, zero scene object delta, isti bounded scene digest. Ovo je prethodno izvršenje, nije nova provera tih fajlova u ovoj sesiji. Native biblioteke nisu učitane niti instalirane.

**Trenutni Bridge status:** inicijalni check_connection je ready, busy=false. Sledeći dijagnostički zahtev odbijen sa account_check_failed (Current access could not be verified); odvojeni check_connection ponovio isti razlog. Nije izvršena QuadriFlow proba niti nova instalacija. Ne zaobilaziti proveru naloga, ne ponavljati radnju bez novog dokaza. Očuvati postojeći master i Bridge. Dozvola vlasnika za mrežu nije tehnički dokaz dostupnosti naloga. Ovaj blokirani krak odvojen je od lokalnog CI rada.

**Postojeći CI potvrđen.** [prototype-checks.yml](https://github.com/tihidon/test2/blob/71d8487449c33ceef0e52c067fc16268c0695118/.github/workflows/prototype-checks.yml), blob `d4c51ecabd41152c50869d8a90c1b92c7273c62c`, koristi GitHub-hosted ubuntu-24.04, contents:read, 15 min timeout, SC-FUNC-01, strukturu, node regresije i Chromium smoke. Provereni main push i PR kandidat imaju success; [PR run 48831167330, job 150145706879](https://github.com/tihidon/test2/actions/runs/48831167330/job/150145706879) na prethodnom head-u, svi prikazani koraci success. To nije namenski 3D QA, niti dokaz novog commita. Repozitorijum je javni; standardni hosted runner je prema [GitHub dokumentaciji](https://docs.github.com/en/actions/reference/runners/github-hosted-runners) besplatan za javne repozitorijume. Pre eventualnog aktiviranja proveriti konkretna pravila i troškovni opseg; ne uvoditi novi servis ili runner na računaru vlasnika. [Secure use](https://docs.github.com/en/actions/reference/security/secure-use): sveže VM instance, minimalna prava, pin pune revizije, bez self-hosted izvršenja nepoverenih PR-ova.

| Sloj | Preporuka / odgovornost |
|---|---|
| Postojeći CI igre | Zadržati prototype-checks.yml; ne dodavati authoring zavisnosti u igru. |
| 3D statički CI | Opcioni zasebni posao GitHub Actions, prvo sintetičke kontrole postojećeg mesh_probe.py i fail-closed CLI. Kasnije potvrđeni glTF Validator, inventar riga/morph kanala, budžeti prema stvarnom ugovoru. |
| Native addon pilot | Svež izolovani Windows x64 runner/VM, bez privatnog checkout-a, tajni, host mount-a ili produkcionih kredencijala; samo javni pinovani paket i sintetički proxy. Odvojiti download od izvršenja, proveriti izvore i wheel/DLL identitet, dozvole i rollback; po mogućnosti mreža isključena tokom native probe. Hostovani runner sam ne dokazuje zabranu mreže niti izloženosti tokena; obezbediti konkretnu izolaciju pre izvršenja. |
| Lokalni Blender / rendering | Authoring, morfovi i rig, realni renderi i međukadrovi na tačnom GLB-u. Ne instalirati QRemeshify u aktivni proces. |
| QA / auditor / D7 | Vizuelna anatomija i kontakt, runtime i fizički uređaj ostaju posebni dokazi. Auditor dobija samo redigovane statičke rezultate, D7 proverava original, vlasnik odlučuje D8. |

**Lokalna izvršna CI proba, novi dokaz.** U izolovanom Linux kontejneru sa već dostupnim Python 3.13.5, NumPy 2.3.5, trimesh 4.11.1, SciPy 1.17.0 i NetworkX 3.6.1, neizmenjeni `mesh_probe.py` i `contract.json` iz §15.6 potvrđeni SHA-256. Novi `run_ci.py` koristi prethodni checker, ne drugi algoritam. Pre izvršavanja zamrznuti očekivani CLI exit kodovi, statusi i obavezni nalaz. Stvarni rezultat: 11/11 fixture očekivanja, 10/10 dodatnih pokretanja compare CLI (0 ispravne kontrole, 1 neispravni/nedostajući izlaz, 2 nepodržani morph/animation markeri), 5/5 namerno promenjenih izveštaja odbijeno (pogrešan hash, nedostajući slučaj, lažni zeleni status rupe, prihvaćen nepodržani morph, pogrešan total). Ove kontrole nisu 26 nezavisnih testova alata; ponavljaju ili proveravaju delove istog statičkog checkera i njegov gate. Status PASS_LIMITED_CI_SMOKE, exit 0. Proveren manifest sačuvanih lokalnih originala, stdout/stderr i hash-evi. Provera izveštaja nije kriptografski dokaz njegovog porekla.

- Izvor `run_ci.py` SHA-256 `751bc9b9ad8b44eb15a1617fea307157b181c0fe09f7487bacb8c63079d91bea`.
- Originalni rezultat `attempt01/ci_result.json` SHA-256 `80cb1cd2623585799082905fee0072cd428d23c7853fe556980698496a2e1add`.
- Lokalni nacrt `workflow-candidate.yml` SHA-256 `d4af37c0813bf02a607adc3c71b0a900bf3c7743e914981872971cc07bb0e7c2`; manual workflow_dispatch, contents:read, persist-credentials:false, ubuntu-24.04, 10 min timeout, pinovi checkout 34e114876b0b11c390a56381ad16ebd13914f8d5, setup-python a26af69be951a213d495a4c3e4e4022e16d87065, upload-artifact ea165f8d65b6e75b540449e92b4886f43607fa02 potvrđeni u izvornim repozitorijumima. YAML lokalni strukturni pregled PASS_LIMITED_STATIC_REVIEW. Novi hosted run, čist venv i wheel hash lock nisu testirani; workflow_dispatch zahteva workflow na default branch-u. Predložena putanja tools/3d-qa/ se proverava za vlasništvo i duplikate pre usvajanja. Nacrt je inertan, nije upisan u .github/workflows niti aktiviran.
- Kompletan lokalni ZIP sa originalima i nacrtom `Snail_City_3D_CI_LAB_candidate.zip`, SHA-256 `728b0fc56c86955bb16968764f6eba532679bcbf5ca104a59f146d153e7a12b4`. Nema privatnih modela ni release DLL-a; nema upload-a ZIP-a u javni repo.

**Defanzivni pregled:** pravilno odbijanje lošeg mesh-a i nepodržanog formata čuva postojeći checker; ne prijavljivati gubitak legitimne retopologije samo zbog drugačijih indeksa. Dobar lokalni gate nije dokaz da će hosted instalacija proći, da su sve zavisnosti pregledane ili da animirani GLB radi. Ugrađeni QuadriFlow A/B, native QRemeshify 1.1.0, BlenderProc, Fable, stvarni animirani GLB i Chromium 3D proba ostaju NOT RUN/BLOCKED po odgovarajućim preduslovima. Potreban je eksplicitno pregledani CI kandidat pre integracije; nema novog obaveznog release gate-a, merge-a ili objave profila. Status ZADRŽI ZA QA. Rollback: ostaviti postojeći CI nepromenjen i ne integrisati nacrt; sačuvati sve originalne pokušaje.

### 15.8. Stvarni Blender QuadriFlow A/B i regresija GLB shading-a (11.12.2026)

Nastavak PR #23, prethodni head `8ea8b721f8cc308f4ebf0bf643c5ccfba57b7c12`, isti potvrđeni main test2 i agenti iz §15. Vlasnik je tražio nastavak i prijavio da je Bridge ponovo online, a tokom probe prijavio grešku bez konkretnog teksta. Izvršilac ChatGPT, sekvencijalno učitani Master Creator, Team Collaboration, Organic Asset QA, Coordinator 0.5.24 i Defensive Auditor 0.1.16 (statički izvod; nije nezavisni auditor). Ugovor: isti sintetički zatvoreni statički proxy iz §15.6, ugrađeni Blender QuadriFlow, odvojeni background proces sa factory startup, bez instalacije, privatnih asseta, izmene aktivne scene ili Master Rig-a. Ovo nije Parko ni QRemeshify. Bridge je potvrđen ready/account_verified/file_service_ready/busy=false; izvršene dve odvojene operacije u Blender 4.5.3 LTS. Zaseban proces sprečava izmene aktivne scene, ali nije OS sigurnosni sandbox za nepoverene native biblioteke.

**AB01, zahtev `bb_mcp_1797009407079_c94a26`:** izvorni OBJ SHA-256 `301f9af28c9a0caa354db9081eae28abb19e2f88d5cc1a63ae88e8ecff50f113` potvrđen identično regenerisanim bajtovima. Pre izvršenja sačuvan ugovor `quadriflow_ab_01_contract.json` SHA-256 `93892c8c337abc8670fb84daaa8fa778022b7bb860bf9bb1e78f840db856b7e4`. Skripta `quadriflow_ab_01.py` SHA-256 `d6af62ed3f73861f835fcdbfa8c28ab79d94b80e07cc47c0a4b46790baf49f99`. QuadriFlow FACES=500, seed=0, mesh symmetry/preserve sharp/preserve boundary=false, operator FINISHED, izmereno 0,4267 s samo operatora. Pozitivni i negativni oracle: jedna komponenta, nula boundary/non-manifold/near-zero/winding grešaka, pozitivan signed volume, smanjenje triangulisanih lica, 256 area-weighted uzoraka po smeru + ekstremi (262 po smeru), p95 <= 1,2% i uzorkovani max <=3% dijagonale; reimport <=0,001%. Ovi pragovi pripadaju sintetičkoj probi, nisu standard igre.

| Merenje | A: original | B: QuadriFlow |
|---|---:|---:|
| Verteksi | 1082 | 549 |
| Poligoni | 2160 | 547 |
| Quadovi | 0 | 547 |
| Trouglovi nakon triangulacije | 2160 | 1094 |
| Boundary / non-manifold / near-zero / winding greške | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 |
| Povezane komponente | 1 | 1 |
| Signed volume | 2,2512921 | 2,2233034 |

Smanjenje trouglova 49,35%; odstupanje površine p95 0,25528%, uzorkovani max 0,49677% dijagonale. Negativna kontrola uklonjenog trougla odbijena (3 boundary edges i praktično nulta uzorkovana greška); spljoštenje Z*0,55 odbijeno (p95 8,44465%, max 8,77754%). Preexport statička proba PASS. A GLB 39784 B, reimport PASS. Prvi B GLB 59964 B, reimport FAIL: 2188 verteksa, 2188 indeksnih boundary edges, 547 indeksnih komponenti; površinska razlika praktično nula. Ukupni rezultat AB01 **FAIL_LIMITED_AB**, iako je child exit=0 (izvršna skripta evidentira rezultat, nije fail-closed CLI gate). Render žičane mreže sačuvan. Ne prikrivati prvi FAIL niti ga opisivati kao dokaz stvarne rupe.

**AB02, zahtev `bb_mcp_1797009498838_4554d6`:** identitet prethodne skripte, ugovora, .blend i oba GLB-a ponovo potvrđen hashom. Zaključani novi ugovor `quadriflow_ab_02_contract.json` SHA-256 `e78a1a03629215d3dcb69d97fc60a7a5bf4db40d44d078f9f0dc7b4f5293fd03`; skripta `quadriflow_ab_02.py` SHA-256 `b43f681d755a03063e1546c297010768656c1050e2c6650d8c41e82b358f284e`. GLB accessor analiza: prvi B ima 549 jedinstvenih tačnih POSITION redova, 549 duplikatnih grupa sa različitim NORMAL vrednostima. B mesh posle remesha imao je 0/547 smooth poligona, 0 sharp edges. Na istoj LAB geometriji promenjene samo zastavice polygon.use_smooth=True (547/547); bez weld-a i promene pozicija, lica ili triangulacije. Hash geometrije pre/posle identičan `778367412b192636df743bb48a79985dedb227a527ef82328ca553b4b9068d07`. Izvoz ponovljen, stvarni B GLB ponovo učitan: 549 verteksa, 1094 trouglova, 0 boundary/non-manifold/near-zero/winding grešaka, jedna indeksno povezana komponenta, pozitivan signed volume, p95/max približno nula u roundtrip-u (2,34e-8 / 4,45e-8 relativno). **PASS_LIMITED_SHADING_REGRESSION**. B smooth GLB 20620 B, 48,17% manji od A i 65,61% manji od prethodnog B. Originalna topologija/pozicije kandidata nisu promenjene ovom korekcijom. Uglovi i UV/material seams na stvarnim likovima mogu legitimno zahtevati duplirane verteks atribute; ne primenjivati globalni smooth ili merge-by-distance na odobren model samo radi checker-a. Potreban je seam-aware oracle za opšti GLB, koji razlikuje geometrijski rascep od atributskog splita; ovo je dokaz konkretnog uniformno glatkog sintetičkog slučaja.

Originali sačuvani na ciljnom računaru u postojećem Bridge projektu `SnailCity_3D_Tools_LAB`. Putanje su relativne tom projektu. Oba stvarna rendera otvorena kroz get_project_file i vizuelno pregledana: wire A trouglovi, B ređa quad mreža; reimport A/B neutralni smooth materijal, slična silueta uz manja odstupanja (jedan 3/4 pogled, ne puna provera identiteta/anatomije).

| Artefakt | SHA-256 |
|---|---|
| Exports/quadriflow_ab_01_A.glb | `7be73027826f4ff75340c765d4ce10815c4cdabda0c69a8f3752b48ba7d67e6c` |
| Exports/quadriflow_ab_01_B.glb — sačuvani FAIL | `4ab815f7ef9f69809be1efba3d49ec93191c071e61dd1e02896507b561b6e649` |
| Exports/quadriflow_ab_02_B_smooth.glb | `6c7c9c2bc76522934bc3f58a9983cb22cda51da49242dc262d954daef6363807` |
| Renders/quadriflow_ab_01_wire.png | `63e865609d233f19307a4bd4a152eb2f50f5ccf840666db3bd4820e37401fdd8` |
| Renders/quadriflow_ab_02_reimport.png | `9309b464be0a1f2293bf71cf6d71ca36c60053f24d882817a32b0aa75f80d87a` |
| quadriflow_ab_01.blend | `172532b5b46ec014e1e3275c15d79d3614426acc612711a87596847ff39cd6f2` |
| quadriflow_ab_02_reimport.blend | `2cb0d65223fa68ddeedf649324ea536a7f12c565482e445ca17ed92903270e1e` |

Reports/quadriflow_ab_01_result.json i Reports/quadriflow_ab_02_result.json, ugovori i Blender logovi sačuvani. Bridge prijavio u obe operacije nula created/deleted/updated/renamed objekata, isti bounded scene digest `b925d17fec0af025ab3394904ddb99d7006ee9c1`, checkpoint changed=false. To nije byte-identičnost cele aktivne datoteke. Nakon prijave greške: check_connection ready, busy=false; get_blender_operation_status za AB02 completed/ok, error_type=null; oba rendera dostupna. Tačan korisnikov UI simptom nije dostavljen, ne tvrdi da je svaka UI greška rešena.

**Defanzivna odluka za sledeći pilot:** ugrađeni QuadriFlow je sada stvarni funkcionalni baseline na ovom proxy-u; QRemeshify se opravdava samo uporedivim dokazom koristi, ne samim postojanjem alata. Ne uklanjati QRemeshify kandidat unapred. Pre automatizovanja Blender QA proveriti i izlazni status: sačuvani AB01 child exit=0 uprkos FAIL, pa CI adapter mora pročitati konkretan status/obavezne dokaze i završiti nenultim exit kodom za FAIL/missing/unknown, kao u §15.7; ovaj novi Blender adapter još nije integrisan niti testiran u CI-u. Nisu izvršeni native QRemeshify, animirani rig/morph, glTF Validator, Chromium game runtime, BlenderProc, Fable ili nezavisna D7 provera. Izvršna izolacija native paketa ostaje otvorena. Status ZADRŽI ZA QA. Nema merge-a, objave, izmene postojećeg CI-ja, mastera ili igre.

### 15.9. Bridge preview dijagnoza i seam-aware GLB QA (11.12.2026)

Nastavak istog PR #23, prethodni head `63c81e089defc62799b852d42983ab78ab2d2c83`; main test2 `71d8487449c33ceef0e52c067fc16268c0695118`, agenti `7235aac3091c13ec187b227c3505e4cca26b2232`. Vlasnik je nakon korekcije preview-a odobrio nastavak. Stvarni izvršilac ChatGPT, sekvencijalni Master Creator, Team Collaboration, Organic Asset QA, Coordinator 0.5.24 i Defensive Auditor 0.1.16 (statički nalaz, ne nezavisna predaja). Postojeći kanon, master i produkcija se ne menjaju.

**Razrešenje UI greške iz §15.8.** Vlasnik je pokazao Bridge History sa ponovljenim neuspešnim Viewport Preview zahtevima (približno 7–11 s razmaka), upozorenjem Low storage for scene history, 259,9 MB kopija / 15,2 GB slobodno. Odvojena stvarna screenshot proba vratila `no_3d_viewport`: trenutni workspace nema vidljiv VIEW_3D. Dijagnostika `bb_mcp_1797010494695_e1c1fc` pokazala Video Editing; naredna `bb_mcp_1797010512798_e6e3a0` Rendering bez dostupnog alternativnog 3D workspace-a. Korekcija `bb_mcp_1797010524953_683d9f`: u trenutnom Rendering workspace-u IMAGE_EDITOR promenjen u VIEW_3D, SOLID shading; nula izmenjenih/kreiranih/obrisanih/renamed objekata i isti bounded scene digest. Stvarna screenshot proba `bb_mcp_shot_1797010532495_8ec937` completed, gpu_offscreen, 1920x1080, preview attached (53387 B). Time je potvrđena jedna funkcionalna preview operacija; ne tvrdi dugoročnu stabilnost automatskog osvežavanja. Low storage je odvojen nalaz, nije dokazani uzrok no_3d_viewport. Nema brisanja checkpoint-a, reinstalacije ili promene dozvola.

**Novi preflight:** Bridge ready/account_verified/file_service_ready, busy=false. Blender 4.5.3 LTS sada Layout, jedan vidljiv 3D editor; Windows System32 nije imao očekivane WindowsSandbox.exe, WindowsSandboxClient.exe ni vmconnect.exe, slobodno 14,11 GiB na sistemskom disku; QRemeshify nije aktiviran. Odsustvo tih izvršnih fajlova ne dokazuje da nijedna druga VM ne postoji, ali nije potvrđeno odgovarajuće izolovano okruženje. Ne izvršavati preuzete native DLL na radnoj stanici. QRemeshify ostaje otvoren za izolovani pilot.

**QA-3D-09: seam-aware static GLB kontrola.** Razlikovni ugovor zaključan pre izvršavanja. Na stvarnim sačuvanim A, B-flat i B-smooth GLB-ovima iz §15.8 prvo potvrđeni svi originalni SHA-256. Novi read-only alat `glb_seam_probe_01.py` koristi samo Python standardnu biblioteku: GLB JSON/BIN, nepodešene float POSITION/NORMAL/TEXCOORD_0 accessore i indekse; sirovi indeksni graf i virtuelni graf identičnih POSITION koordinata, orijentisani trouglovi, otvorene/nonmanifold ivice, winding, degenerisane i duplirane površine, vertex link i signed volume. Nema izmene fajla ili stvarnog weld-a, nema epsilon spajanja. Ugovor: jedan zatvoren statički proxy, jedan nekomprimovani indeksirani triangle primitive, lokalne koordinate mesha. Ne tvrdi opštu glTF validaciju (uključujući sve semantičke reference/accessore), ispravan skin/morph, materijal ili scene transform, odsustvo samopreseka ili nameravanu povezanost koincidentnih odvojenih objekata. Ne menjati postojeći strogi smooth/raw-index oracle; birati meru prema ugovoru konkretnog asseta. Pre primene na organskom modelu potreban dodatni dokaz o identitetu šavova i deformaciji.

| Kontrola | Očekivani/opaženi CLI exit | Opažanje |
|---|---:|---|
| A original, stvarni GLB | 0/0 | 1082 pozicije, 2160 trouglova, zatvoren |
| B flat, stvarni GLB | 0/0 | 2188 raw verteksa i boundary ivica; 549 jedinstvenih pozicija, 0 geometrijskih boundary ivica; 549 grupa različitih normala |
| B smooth, stvarni GLB | 0/0 | 549 raw/unique verteksa, 0 boundary ivica |
| Sintetički UV split | 0/0 | 3282 raw verteksa, 549 tačnih pozicija, 549 grupa sa različitim UV, 0 geometrijskih boundary ivica |
| Uklonjen trougao | 1/1 | 3 geometrijske boundary ivice |
| Duplirani trougao | 1/1 | duplicate_faces=1, nonmanifold_edges=3 |
| Obrnut trougao | 1/1 | winding_errors=3 |
| Stvarni rascep pomerenog verteksa | 1/1 | 4 geometrijske boundary ivice |
| Duplirano koincidentno telo | 1/1 | 1094 duplicate_faces, 1641 nonmanifold edges |
| Dva tetraedra spojena u tački | 1/1 | 0 boundary/nonmanifold edges, 1 komponenta, bad_vertex_links=1 |
| Truncated / missing GLB | 1/1 oba | Neispravan ulaz |
| Sintetički morph marker | 2/2 | UNSUPPORTED, nije validacija animiranog GLB-a |

Stvarni zahtev `bb_mcp_1797010725405_859558`: **PASS_LIMITED_SEAM_PROBE**, 13/13 očekivanja i 13/13 zasebnih stvarnih CLI pokretanja iz postojećeg Blender Python interpreter-a. Dodatnih 5/5 ugovorenih poređenja: raw split B-flat, geometrijska zatvorenost B-flat, 549 normal grupa, isti hash orijentisane trougaone geometrije B-flat/B-smooth, validno razdvajanje UV. Posebno: prvi AB01 FAIL ostaje legitimno odbijanje ugovora glatkog povezanog indeksa i veće veličine, ali nova kontrola dokazuje da njegove indeksne granice nisu geometrijska rupa u ovom statičkom slučaju. Nema automatskog smoothing-a ili spajanja verteksa na stvarnom masteru.

Originali sačuvani u Bridge projektu `SnailCity_3D_Tools_LAB`:
- Scripts/glb_seam_probe_01.py, SHA-256 `402222e9e64dab1a02ec9a4c54e7c48cf820df96a42b5940f6dd73fd9362d19c`.
- Reports/glb_seam_probe_01_contract.json, SHA-256 `183fe8c2528fc17328ec1dcf622a8705b3779b132629095480e9040b363e5821`.
- Reports/glb_seam_probe_01_result.json, SHA-256 `10b4fafb81843c131d96d03868973b66e5e43e3c0f0b0a62472a7218002b8a99`.
- Assets/glb_seam_probe_01_evidence.zip, SHA-256 `b4b69afe444d00710646cfa8c526c115f1c56d1b0fe3bd342d198cc76ad7b35a`: originalni sintetički negativni/pozitivni fixture-i, kod, ugovor i rezultat. Tri stvarna prethodna GLB-a ostaju na svojim lokacijama iz §15.8.

Bridge za probu prijavljuje nula delta objekata i isti bounded scene digest pre/posle (`2506f063b11068a99227918aac03286810df075e`); checkpoint changed=true, pa se ne tvrdi identičnost kompletne scene. Pokušaj dostave Python fajla preko get_project_file odbijen `unsupported_result_type`; ne zaobilaziti granicu tog kanala i ne izmišljati download link. Hash-evi i CLI rezultati su sačuvani u originalnoj operaciji na računaru. Nije izvršen nezavisni D7 niti kompletan pregled malformed glTF parsera. GitHub CI za prethodni head: Prototype checks completed/success (run 48837396512).

**Dalje:** seam probe je izvršni lokalni CI kandidat, nije novi aktivni GitHub job. QRemeshify native proba ostaje BLOCKED dok se ne potvrdi odvojeni VM/hosted runner i tačan bezbednosni opseg; ne instalirati Hyper-V/Windows Sandbox ili novi sistemski paket bez konkretnog odobrenja. Sledeća korisna tehnička provera je isti A/B oracle za stvarni QRemeshify izlaz u takvom okruženju, zatim proširenje QA na rig/morph i Chromium. Alternativni MCP, BlenderProc, Fable, formalni D7, objave profila i merge ostaju otvoreni. Status ZADRŽI ZA QA.

### 15.10. GAME-FIRST — veličina stvarnog V6 asseta i redukcija sa očuvanjem morfova (11.12.2026)

Nastavak istog PR #23, prethodni head `f1edc011e9436505d10f29b84e753c3d69b344a4`; potvrđeni main test2 `71d8487449c33ceef0e52c067fc16268c0695118`, agenti `7235aac3091c13ec187b227c3505e4cca26b2232`. Vlasnik je prijavio oko 20 GB slobodno i zatražio lakši model za održavanje i obradu, nastavak prelaska na novi 3D sistem. Opseg: inventar i izdvojena V6 LAB kopija, bez izmene odobrenog mastera, produkcije, postojeće animacije, kućice, materijala, riga, sistemskih podešavanja ili instalacije dodataka. Izvršilac ChatGPT sa sekvencijalnim Master Creator, Team Collaboration, Organic Asset QA, Coordinator 0.5.24 i Defensive Auditor 0.1.16 profilima. Auditor statički pregled redigovane predaje, ne izvršni QA ni nezavisni D7. Nema samoodobravanja.

**Inventar stvarnog izvora.** Bridge ready/account_verified/file_service_ready. Operacija `bb_mcp_1797011461372_5314de`, Blender 4.5.3 LTS. `Snail_City_V6_LAB/Exports/SC_V6_ASSEMBLY_07_RoughFlow_LAB.glb`, SHA-256 `c8a32e6cb39ec1b2c83452bee09632049f98d157261bf08aaae7b21fe807fdd4`, 22.029.212 B, pet primitiva, 62.124 izvezena verteksa, 122.412 trouglova; telo 80.364 i kućica 42.048 trouglova. Dva mesha; telo ima 19 morfova sa POSITION i NORMAL, dve materijalne primitive; kućica tri primitive. GLB nema skins i ima jedan weights klip Animation, 282 ključa, LINEAR, 0,0416667–11,75 s. To je LAB izvor, ne dokaz očuvanog 29-zglobnog ugovora ili odobrenog Parka. Lokalni bounds nisu fizička veličina na ekranu. Fizičko smanjenje koordinata ne smanjuje broj atributa/morfova; ne menjati skalu bez runtime ugovora.

| Payload (jedinstveni bufferView, uloge) | Bajtova |
|---|---:|
| Geometrija | 2.883.944 |
| Morph POSITION | 9.205.728 |
| Morph NORMAL | 9.205.728 |
| Slike | 688.093 |
| Animacija | 22.560 |

Morfovi 83,58% GLB fajla. POSITION: 766615/767144 nenultih redova, NORMAL: 767143/767144; procenjena ušteda sparse = 0 na svim pojedinačnim accessorima (bez pragovnog gubitka podataka). Jedina grupa identičnih bufferView kandidata daje najviše 82.352 B pre dodatnih uslova deduplikacije; nije opravdanje za opšti repack. Nije instaliran kompresor. Prioritet smanjiti gustinu tela uz zajedničku mapu svih atributa, umesto brisanja morfova ili normal kanala.

**Disk i održavanje:** V6 LAB 354 fajla, 971.869.687 B: GLB 221.573.092 (18), BLEND 147.441.141 (18), BLEND1 37.788.824 (5), JSON 232.258.935 (33), NPZ 232.424.754 (24), PNG/GIF/MP4 ukupno 100.382.941. JSON+NPZ oko 465 MB, ne sama geometrija. Novi 3D Tools LAB pre ovog inventara 5.277.759 B, 23 fajla. Slobodno 19,05 GiB (~20,46 GB). Novi pristup: jedan zaštićeni master, odvojeni GAME kandidat, sažeti QA JSON umesto ponavljanja gustih nizova, postojeće originale i neuspehe zadržati, privremene render kadrove koristiti samo za izvedeni pregled i čuvati ugovorene dokaze. Nikakvo automatsko brisanje, kompresovanje originala ili premeštanje workspace-a. Report `Reports/v6_game_inventory_01.json`, SHA-256 `9f90acd1e7824462bc816b14275965dea29522f99a637774818099d0b2cf403f`.

**Izvršna morf-aware LAB redukcija:** zahtev `bb_mcp_1797011674185_b10c76`, zaseban Blender background/factory-startup proces sa --disable-autoexec, bez dodataka, Python/NumPy/BVH iz postojećeg Blendera. Pre izvršenja zaključan ugovor: samo mesh 0 primitive 0, 50% cilj i najmanje 20% redukcije, druga primitiva tela (V6_Eye_Gloss) i sva tri primitva kućice netaknuta; boja/normale i najduža ivica u skupu poza ograničavaju izbor; zadržati identične pozicije originalnih verteksa na izabranoj mapi, ne raditi averaging, weld, transfer najbliže tačke ili nezavisni remesh svakog morfa. Endpoint edge collapse u četiri nezavisne grupe iteracija, lokalna link kontrola i kontrola orijentacije/površine na basis + svih 19 pojedinačnih targeta + sedam vremena stvarne animacije (27 stanja). Zaštićena 382 verteksa, uključujući postojeće granice, egzaktne pozicione splitove i susedstvo druge primitive. Ugovoreni p95 <=0,35% i sampled max <=1,5% dijagonale svakog izvornog stanja; 256 area-weighted uzoraka po smeru plus ekstremi. Pragovi samo za ovu LAB probu, ne novi standard igre.

| Merenje | A | B V6_BODY_LOD_01_LAB |
|---|---:|---:|
| Glavna primitiva tela: verteksi | 39275 | 19685 |
| Glavna primitiva tela: trouglovi | 78358 | 39178 |
| Svi trouglovi | 122412 | 83232 |
| Sve izvezene vertex pozicije po primitivama | 62124 | 42534 |
| Boundary edges glavne primitive | 192 | 192 (isti originalni ID parovi) |
| Nonmanifold / duplicate directed edges / duplicate faces | 0 / 0 / 0 | 0 / 0 / 0 |
| Komponente glavne primitive | 1 | 1 |
| GLB bajtova | 22029212 | 12155820 |

Main body redukcija 50,0013%; GLB 44,82% manji, svi trouglovi ~32,01% manje. Status `PASS_LIMITED_BODY_LOD`, child exit 0; 19590 collapse-a. Najgori p95=0,105265%, sampled max=0,448185% (target_3). Negativna kontrola uklonjenog trougla promenila boundary edges i detektovana. Sve postojeće granične ivice i zaštićeni korišćeni verteksi ostali. Sve vrednosti svih zadržanih redova atributa i svih POSITION/NORMAL morf delta tačno jednake originalu; indeksi remapirani istom mapom; ostali bufferView sadržaji identični, uključujući animacione podatke, drugu primitivu tela, kućicu i slike. JSON mesh/material/node/animation zapisi identični; promene count/min/max/buffer offset/length u pogođenim accessorima i bufferView-ovima. Original ponovo hashovan, nepromenjen. Ipak 192 raw granične ivice nisu dokaz zatvorenosti celog mesa, isti zadržani atributi nisu automatski dokaz vizuelnih normala/interpolacije, uzorkovane udaljenosti nisu tačan Hausdorff, nema punog testa samopreseka, zida/otvora, kontakta ili riga. Nisu izmenjeni raniji QA oracles. Novi metod kandidat SC-KG-01, ne zamena proverene topologije niti odobrena trajna zavisnost.

Sačuvani originali u Bridge projektu `SnailCity_3D_Tools_LAB`:
- `Exports/V6_BODY_LOD_01_LAB.glb`, SHA-256 `ebacc4dd7b0f308fe01911830532dc4961dfb597119bd643455a8cd0e055df0b`.
- `Scripts/v6_body_lod_01.py`, SHA-256 `deabcf0e88dea738534e11665960c8bd12ede904953bd38d8d63fc83a07bfbf3`.
- `Reports/v6_body_lod_01_contract.json`, SHA-256 `f1b52426f596f7969376504bad8a1c7d7938dd48cc77d38ff379d72fa5c6ffd3`; rezultat `Reports/v6_body_lod_01_result.json` SHA-256 `2090c628ab393e06ea33859cba2bdce4952bbef54ce4a5c008e59aff95506e2e`.
- Retained index map digest `64366fc0f27752d020dda0c0d2bb35fab5b1a22a48118a7909c0bb730ee96e86`. Mapa izvedena iz determinističkog postupka; zaseban fajl mape nije sačuvan.

**Stvarni GLB reimport i vizuelna kontrola:** zahtev `bb_mcp_1797011845594_7d5d93`, novi background Blender proces, provereni hash A/B, oba GLB-a uvezena sa dva mesh objekta, body Basis + Flesh_Pose_01–19, isti redosled imena; telo 80364 -> 41184 trouglova, kućica 42048 -> 42048. Stvarne animacione težine na 15 kontrolnih vremena: maksimalna razlika 0,0, težine se menjaju kroz vreme; `PASS_LIMITED_REIMPORT_AND_RENDER`. Neutralni Workbench A levo / B desno, ista kamera i osvetljenje. Tri rendera 0,0417, 5,8958, 11,75 s i dodatna dva prelazna 2,96875 i 8,82292 s vizuelno pregledana iz stvarnog get_project_file rezultata. Otvorena poza i skrivena faza veoma slične; u prelazima postoje uočljivi nabori i nepravilnosti već u A, prisutni i u B. Nije odobren estetski kvalitet ili korekcija organskog kretanja, nije potpuna anatomska/koliziona provera, materijali nisu provereni u stvarnom PBR prikazu. Potrebna gušća provera kritičnih faza, više uglova i game runtime.

| Artefakt | SHA-256 |
|---|---|
| Scripts/v6_body_lod_01_reimport.py | `86ae995b1df071efd08488bd56c9a91458027a275ac7395506a34397653e33ab` |
| Reports/v6_body_lod_01_reimport.json | `c4ccbefa412c66f60cbf987bb15b358284985bcd7d3ab001d8b9c1bbd32664a4` |
| Renders/v6_body_lod_01_ab_start.png | `d364c3bd002f7fb331d5b7c636e647c3b8207b046109dd27eb32f4a68ea8b95a` |
| Renders/v6_body_lod_01_ab_mid.png | `557b4deec8940f23a01fee2cb1c512aa065afc50c31ed197296ccd881414cb59` |
| Renders/v6_body_lod_01_ab_extent.png | `64f6ea929a51134d0726bbb5407674097468c246903607f3f76d02ac362fbcf5` |
| Renders/v6_body_lod_01_ab_transition1.png | `91be288ec2d2bca1d84fadff6e56acfd1e85f29c7245fdc8cc613c0fd6240968` |
| Renders/v6_body_lod_01_ab_transition2.png | `c5e7764f72767591959abb1d9abf1f0bdc1cad46dd274cbce4a7988a4693e849` |

**Pregled kretanja:** zahtev `bb_mcp_1797011974124_a6c64b`, 24 stvarna A/B Workbench frejma 480x240, uzorci na ~0,488 s, loop GIF 49 cs/frejm. Pillow/FFmpeg/imageio nisu pronađeni u tom okruženju; bez instalacije, mali Python RGB332 GIF sa periodičnim LZW clear, emitovani palette-indeksi verifikovani internim roundtrip-om za svaki kadar. Fajl `Renders/v6_body_lod_01_ab_motion.gif`, 3.139.545 B, SHA-256 `6d02f760bf41f64c4e3c5b7b1ebfb7436cbc0ed8aecdfcabe6a49f56965eaa42`; skripta `Scripts/v6_body_lod_01_motion.py` SHA-256 `47658c912ee6b19f2fe1c7ab853408d4ada9de726c18c57f6d060adbdf756a0a`; izveštaj `Reports/v6_body_lod_01_motion.json` SHA-256 `926f6be16febcdc2f4e94ec0fd5d780e7c200c8012f816d1cfee1a29c8d74839`. Privremeni PNG kadrovi uklonjeni iz sopstvenog temp direktorijuma posle izvedenog GIF-a; sačuvani SHA izvornih kadrova, ne svih originalnih PNG fajlova. Nije potvrđen playback u nezavisnom GIF reader-u/Chromium-u: Bridge get_project_file odbija GIF kao unsupported_result_type. Ne tvrditi da je korisnik video animaciju u chatu. Ovo je pregled uzoraka, ne potvrda celog glatkog kretanja.

Bridge u sve tri operacije nula object delta, isti bounded scene digest `2506f063b11068a99227918aac03286810df075e`; checkpoint changed=true, ne tvrditi byte-identičnost celokupne aktivne .blend scene. Izvorni GLB hash ponovo potvrđen i na kraju motion probe. Defanzivni nalaz: pozitivan rezultat ograničen na konkretan V6 LAB kandidat i unapred utvrđene probe; nov 3D pipeline treba da razdvoji authoring master od lakog GAME mesha i da koristi budžete na osnovu fizičkog prikaza, ne fiksiranih proizvoljnih dimenzija. Sledeći racionalan A/B: nezavisno redukovati krutu kućicu sa očuvanjem stvarnog otvora, spoljašnjeg oblika/spirale, UV i rim-a; zatim gušća provera tela, stvarni glTF Validator, Chromium target i mobilni A/B/R, očuvanje kanonskog Master Rig-a na identifikovanom odobrenom izvoru. Ne pretpostavljati da postojeći V6 bez skin-a ispunjava taj ugovor. Ne smanjivati detalje lica ili brisati animacione targete bez dokaza. QRemeshify native, alternativni MCP, BlenderProc, Fable i novi hosted CI ostaju otvoreni, nisu preduslov da se nastavi dokazivo jednostavniji offline rad. GitHub CI za prethodni head: Prototype checks completed/success (run 48838944865). Nema D7, D8 prihvatanja, merge-a, objave, produkcione izmene ili usvajanja novog skilla. Status ZADRŽI ZA QA.
