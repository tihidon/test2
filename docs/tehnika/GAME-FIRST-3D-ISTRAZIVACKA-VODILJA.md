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


## 15. LAB-KG-001 — obuka i trening, ciklusi I–III (09.12.2026)

**ZADRŽI ZA QA — odluka vlasnika.** Dokumentaciona predaja, ne novi standard, aktivacija metoda ili odobrenje modela. Tri ciklusa po devet profilnih etapa (27 ukupno), jedan izvršilac sa sekvencijalno učitanim profilima; nema nezavisne individualne kvalifikacije. D7/E7 BLOCKED. Originali i postojeći standardi NO-CHANGE. Primenjuju se postojeći SC-KG-01, SC-DEC-01 i DOC-003.

### Rezultati i lekcije
- Ciklus I: sintetičke kontrole geometrije, faza, prikaza, kontraprimera i predaja. Ciklus II: stvarni MC-001 i PH-002, sampled kolizije, oslonac, VTK reprodukcija, prvi checker i stres-test. Ciklus III: R3, SSOT i stvarne B/C korektivne LAB kopije. Nema potvrde Parkovog identiteta, produkcijskog runtime-a ili formalne stručnosti.
- R2: 41/61 tačnih klasifikacija, 14 lažnih PASS, 1 lažni FAIL, 5 izuzetaka. R3: 59/61 na istom katalogu, 95/97 sa 36 dodatnih slučajeva, zasebno 8/8 provera stvarnih lokatora; ukupno 103/105. Bez lažnih PASS/FAIL i izuzetaka u ovom javnom katalogu. Dva neslaganja: C02, S22_start_no_deps i S26_scope_contradiction imaju identične ulaze/ugovor sa suprotnim oracle statusima. Originalni oracle ostaje očuvan; odgovorni vlasnik ugovora treba da razreši konflikt pre usvajanja. R3 ne dokazuje autentičnost merenja i nije produkcijski gate.
- PH-002: prodor kućice 0,08 m, 42 kontaktna temena tela pri razlivanju. A podizanje sklopa gubi oslonac, B menja obod; odbijeni. CIII-PH-003-C: lokalna korekcija kućice očuvala telo, obod i ključeve, min y približno -2,52e-9 m, 42 kontaktna temena, 0/145 registrovanih preseka tela i zida. 870 uzoraka uključujući ponovljene kontrole. Nije kontinuirana koliziona provera, kontaktna temena nisu površina oslonca. Rast zapremine ~3,08x i vidljivo telo u otvoru ostaju. C nije Parko niti zamena odobrenog modela.
- VTK Reader: stvarna reprodukcija morph animacije; 21 uzorak pri mapiranju trajanja 0,6x/1x/1,5x, očuvano sedam poza, nije izvezen novi retimed klip. Četiri nezavisna čitača, 108 CPU update+copy merenja; ne dokaz GPU/Android performansi. Raniji Importer prepoznao klip bez deformacije. Očuvanje zapremine kompenzacijom može izgubiti oslonac: ne prihvatati korekciju po jednoj metrici.
- SSOT: test2 baza `5df76c2d23122da1f9a24583b498febcc8a9b537`; `tests/structure.check.mjs` i `tests/browser_smoke.py` dostupni. Dokumentovane putanje `tools/reliability/check_evidence.py`, `check_decision.py`, `d7_local.py` vratile 404; postoje u istorijskom [test1@7aefe156](https://github.com/tihidon/test1/commit/7aefe15694f6ef4c50353b21907fe7e96825c88a). R3 je izolovana LAB specijalizacija, ne zamena za Reliability. Ručni ciljani pregled; kanonska SSOT skripta nedostupna.

### Trening za naredni praktični krug (javni zadaci; ne formalni ispit)

| Profil | Zadatak i očekivani dokaz | Kontraprimer / NO-CHANGE |
|---|---|---|
| 3D Master Creator | Na novoj LAB kopiji zaključati osnovnu geometriju, otvor, oslonac, obod i referentni identitet pre animacije; predati diff i GLB | Odbiti podizanje sklopa ako telo gubi oslonac |
| Organic Asset QA | Proveriti celu mrežu, kontakt, samopreseke i kritične intervale; navesti ograničenje uzorkovanja | Čisti krajnji frejmovi nisu dokaz čistog intervala |
| Phase-to-3D | Mapirati svaku odobrenu fazu i odvojiti trajanje od amplitude; reimport i kontrola međupoza | Promena trajanja ne sme promeniti ključnu pozu |
| Visual Design | Upareni stvarni renderi, vlasnički reperi, vidljivost u početnoj/završnoj pozi, proporcije i oslonac | Broj temena kontakta nije estetski ni fizički dokaz |
| Rendering | Nezavisna reprodukcija stvarnih morfova, više instanci i A/B/R u odgovarajućem runtime-u | Naziv klipa nije dokaz deformacije; CPU nije GPU |
| Defensive Auditor | Redigovani nalazi; razlikovati dokazani FAIL, BLOCKED i legitimni NO-CHANGE | Ne izvršavati kod u ulozi auditora, ne odbijati ispravan kontakt |
| Trenning Agent | Pripremiti parove pozitivnih/negativnih slučajeva, zamrznuti ugovor i tražiti nov individualni odgovor | Ne koristiti javni ključ kao slepi ispit |
| Team Collaboration | Jedan vlasnik izvora, provera revizije, zavisnosti i originalnih dokaza; razrešiti konflikt oracle-a | Ne kreirati paralelni registar, ne simulirati delegaciju |
| Reliability / D7 | Podoban kontrolor, originalni dokazi i sveži zaključani slučajevi prema SC-DEC-01/SC-EQ-01 | Bez samosertifikacije; odvojiti D8 |

Zadaci su predložene javne vežbe; formalni prenos znanja i odgovori pojedinačnih učesnika još nisu dokazani. Kriterijumi se zaključavaju pre nove probe, a prethodni neuspeh ostaje sačuvan.

### Lokatori originalnih dokaza

Pet originalnih arhiva ponovo lokalno provereno ZIP CRC (5/5), sledeći SHA-256 i broj članova. Arhive su predate vlasniku u razgovoru; ovom objavom nisu prenete na GitHub. Pre D7 obezbediti trajan odobren pristup originalima. Prethodna CIII kontrola evidentirala 155/155 očuvanih ranijih putanja.

| Arhiva | Članovi | SHA-256 |
|---|---:|---|
| Snail-City-LAB-Knowledge-001.zip | 135 | `266779f1d93186c4afbac3f6f72834c3d61e88d001a02227e566543d8f19a05d` |
| Snail-City-LAB-Knowledge-001-R2.zip | 142 | `025f322b5d8c823beee31c3c64528b81fa120692deb75f78414f868d07c6d96a` |
| Snail-City-CII-08-Coordinator.zip | 10 | `5410afcb0b4500772218dc4f2ba2409922e22d8d79a074915a871a8023d385e6` |
| Snail-City-CII-09-Final-Review.zip | 6 | `f3570c1b1291a2e3d5cc8736359c9a8925e93613cc6ffbc9d2b6e24768d73ec8` |
| Snail-City-CIII-LAB-Knowledge-R3-delta.zip | 45 | `31dd77915b424e0f07ed0c4e56c7c4c0cd0c89c3610f929cc0c79052619fadd2` |

U R3 delta arhivi: `cycle3_final/EVIDENCE-INDEX.json`, `cycle3_final/FINAL-REPORT.md`, manifest, R3 checker, ugovori, rezultati i B/C GLB. CIII-PH-003-C SHA-256 `f4883734e07ba94ba3d0a32a24ec085e1375b8c94f31b64c8ffdf735ae97a237`. Originalni dokazi ostaju vlasnici brojčanih nalaza; ne prepisivati tabele u skillove. Standardi i dokumentacija se sada ne reorganizuju.
