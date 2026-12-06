# SNAIL CITY — OBAVEZNI STANDARD RADA AGENATA

> **Primenljivost test2 (dokumentacioni kandidat):** aktivni cilj i stvarni vlasnici su u [arhitekturi test2](../../ARHITEKTURA-TEST2.md); [indeks](../../README.md#primenljivost-standarda-i-istorijskih-dokaza) razdvaja pravila od istorijskih implementacija. Normativni tekst, status i istorijski dokazi ispod su očuvani. Stari build, alati, verzije, metrike i izvršni dokazi nisu aktuelni test2 runtime/gate. Nedostajući obavezni dokaz ostaje BLOCKED, ne PASS; D7/D8 i PMV ostaju.


> **Izdanje za `tihidon/test1`.** Revizija 1.0 je projektni dokument (`SC-0.8.93-OBAVEZNI-STANDARD-AGENATA.md`, 24.11.2026). Pravila su prenesena bez izmene smisla; činjenice o buildu su provereni nad test1 `main` `2d66e55` (`index.html` SHA-256 `c19cc1ac…`) 25.11.2026. **Izmenjeno:** §1 tačka 3 (identitet buildova), §2 lista brzina (`[…,55]`, ne `[…,60]`), §7 stanje CSS bloka, §8 napomena da P0 o ikonicama važi za test-2, ne za test1, §13 GameMaker deo zamenjen jednom rečenicom (odluka vlasnika: projekat nema GML koda), §16 dopunjen. Pregled svih dokumenata: [docs/README.md](../../README.md).

**Oznaka:** SC-AGENT-01 | **Revizija dokumenta:** 1.1 (test1) | **Datum:** 25.11.2026.
**Opseg:** Snail City 0.8.92 (test1) i naredni kandidati; AI agenti, developeri, revieweri i QA.
**Namena:** normativni operativni dokument. Ne predstavlja novi runtime autoritet, odobrenje za deploy ili potvrdu da je igra testirana.
**Modalitet:** MORA = uslov prihvatanja; ZABRANJENO = blokada; PREPORUČENO = primeniti kada odgovara postojećoj arhitekturi. Oznake SC-A01…SC-A15 služe za pozivanje u izveštajima, ne za novi registar izvršnih pravila.

## 0. Obavezan rezultat svakog zadatka

Pre rada agent mora prikazati spisak konkretnih rezultata i merljivih kriterijuma prihvatanja. Po završetku za svaku stavku upisati **URAĐENO / DELIMIČNO / NIJE URAĐENO**, uz dokaz ili razlog blokade. Na primer, za trku: pozadina, staza, ograda, propovi, senke, start, cilj, rezultat, povratak na ostrvo. Nema deklaracije „gotovo“ dok svaka obavezna stavka nije implementirana i proverena u stvarnoj igri. Dokumentacioni zadatak ne zahteva izmišljene testove igre.

**Zlatno pravilo:** Prvo pronađi postojeće rešenje, razumi njegovu svrhu i zavisnosti, proširi ga najmanjom bezbednom izmenom, pa dokaži rezultat. Funkcionalnost, integritet napretka i kvalitet prikaza imaju prednost nad estetikom implementacije, novim bibliotekama i brzinom isporuke.

## 1. SC-A01 — Izvor, verzija i stvarni opseg

1. Pre izmene pročitaj [docs/README.md](../../README.md), relevantni standard i QA registar. Proveri pristup fajlovima; nedostajući ZIP, sliku, uređaj ili backend prijavi odmah.
2. Identifikuj repozitorijum, granu, commit, Git tree/blob SHA i po potrebi SHA-256 izvršnog ZIP/HTML/SW. Zabeleži URL, origin, backend, stvarnu oznaku verzije u runtime-u, status SW i deploy inventar. Ne pretpostavljaj da naziv foldera predstavlja izdanje.
3. Istorijski identitet buildova (nije trenutna verzija `main`; proveriti checkout i [AGENTS.md](../../../AGENTS.md)): `tihidon/test1` (`5b4b030`) = **0.8.92-css-unified-p3**, `index.html` SHA-256 `594026b9…`, SW `…-p3-r2`. Ranija provera u ovom dokumentu odnosi se na p1 (`2d66e55`, SHA `c19cc1ac…`) i nije ponovljena za p3; `snail-city-test/main` = dokumentovana stabilna referenca **0.8.90** za PW-01; `test-2` nosi 0.8.93 (prema reviziji 1.0, nije ponovo provereno). Sama oznaka SW nije dokaz identiteta celog HTML-a ili produkcije. v174 je zamenjena aplikacija; njene brojke i komande nisu aktivna specifikacija.
4. U slučaju konflikta između pravila, dokumentacije i izvršnog koda: zabeleži konflikt, verzije i dokaz; ne prepravljaj igru prema arhivskom dokumentu niti proglašavaj bug standardom. P0 rizik izoluj. Za promenu pravila ili destruktivan zahvat potrebno je eksplicitno odobrenje vlasnika.
5. Ovaj dokument objedinjuje već usvojena projektna pravila i dopunjuje ih operativnim kriterijumima. Za specifičan podsistem važi njegov izvorni detaljni standard; nove dopune služe kao gate za naredni rad, ne kao dokaz postojeće implementacije.

## 2. SC-A02 — Jedan izvor istine (SSOT)

ZABRANJENI su paralelni renderer, koordinatni proračun, maska kolizije, lista brzina, tajmer, game loop, ekonomski registar, save adapter ili UI logika koja samostalno menja domensko stanje, kada odgovarajući autoritet već postoji.

Pre patch-a: pretraži deklaracije, export/import, sve čitaoce i pisce, dinamičke pozive, string reference i testove (`git grep`, IDE, AST parser). Nacrtaj lanac vlasnik → potrošači → proračun → prikaz → potvrda → save. Promeni vlasnika i njegove potrošače, ne pravi konkurentski autoritet. Ako postojeće rešenje zaista ne zadovoljava zahtev, dokumentuj zašto, predloži migraciju i dokaz da stari autoritet neće ostati paralelno aktivan.

Poznati autoriteti (svi postoje u test1; potpuna tabela: [SSOT](./PRAVILO-JEDAN-IZVOR-ISTINE.md)):

| Oblast | Referentni vlasnik |
|---|---|
| Trajne prepreke i teren | `FIELD.rows` → `forbiddenCell()` |
| Stvarna osnova i sidro | `SC_STRUCTURE` → `supportFootprint()` |
| Validacija gradnje | `placementRules()` → `fitsTerrain()` / `canPlace()` |
| Položaji | `s.islandPositions` |
| Vizuelne instance | `mapRect()` → `scBuildVisualInstances()` |
| Brzine trke | `modules.race.RACE_SPEED_OPTIONS` |
| Fizika | `modules.physics.integrate()` / `step()` |
| Perspektiva trke | `modules.race.createProjection()` |
| Staza | `modules.scenes.paintRace()` |
| Nagrade i stanje | reducer / `applyCommand()` |
| Render petlja | `schedule()` / `loop()` — jedan rAF |
| Čuvanje | `modules.storage` / `modules.cloud` |

U test1 je lista brzina `Object.freeze([10,20,30,40,50,55])`, a `RACE_NORMAL_SPEED` se izvodi iz nje; UI i handler čitaju istu listu. Ne upisuj nove vrednosti bez provere trenutnog izvora i odluke vlasnika. Test sme imati nezavisnu očekivanu vrednost. Izvedeni keš je dozvoljen samo ako je obnovljiv, invalidiran pri promeni vlasnika, nije editable i ne postaje save autoritet.

## 3. SC-A03 — Minimalna, izolovana izmena

Jedan problem — jedan kandidat — jedna uzročna hipoteza. Sačuvaj neizmenjeni baseline i rollback. Ne mešaj UI optimizaciju, atlas, save, SW, ekonomiju i fiziku u istom eksperimentu. Ne uvodi framework, drugi engine, novu biblioteku, prepisivanje ili migraciju arhitekture ako postojeće rešenje ispunjava potrebu. Proveri da li postojeći API/biblioteka već rešava problem. Bez nepotrebnog formatiranja celog fajla, preimenovanja ili promene verzije izvan dogovorenog opsega.

Razdvoji činjenicu, hipotezu, promenu i rezultat. Ograniči diff na relevantne fajlove. Novi dependency zahteva razlog, proveru kompatibilnosti, licence, veličine, offline dostupnosti i plan održavanja. Nema automatskog merge/deploy-a, promene stvarnih podataka ili brisanja udaljene istorije.

## 4. SC-A04 — Mapa, input, gradnja, kolizije

- Jedinstven tok: pointer/touch → canvas CSS koordinate → stvarni drawing buffer/viewport → inverzna projekcija kamere → world → grid. Uvaži DPR, zoom, pan, rotaciju, granice i scroll. CSS pikseli i buffer pikseli nisu isto. Ne primenjuj DPR dvaput.
- Isti kanonski proračun osnove, rotacije, snap-a, sidra i terena koristi se za preview, hit-test, potvrdu i upis. Kolizija se računa iz stvarne stajne površine, ne pravougaonika cele slike ili senke. Putevi, ivice, fontana, bazen, vodopad i druge zabranjene ćelije proveravaju se eksplicitno iz vlasnika terena.
- Prikaz dozvoljeno/zabranjeno mora odgovarati potvrdi. Pre commit-a ponovo validiraj trenutno stanje. Odbijena radnja ne menja valutu, inventar ni položaj; drag cancel vraća original, bez duplih event handlera.
- QA: validna ćelija, zauzeta ćelija, svaka vrsta trajne prepreke, delimični izlaz osnove, različita veličina građevine, pomeranje i otkaz, reload, minimum/maksimum zuma, 2 orijentacije, miš i touch. Proveri vizuelno sidro i hitbox u istom kadru.

## 5. SC-A05 — Trke, borbe, ekonomija i tajmeri

Koristi postojeće komande, definicije staza, statistike puževa i centralni reducer. Brzina, izdržljivost i šteta izvode se iz stvarnih atributa i odobrene formule, bez hardkodovanja nezavisnog UI rezultata. Ne menja se balans, cena, valuta, XP, verovatnoća, cooldown ili nagrada radi optimizacije. Svaka nova mehanika mora imati cilj, okidač, pravilo, merljivi rezultat, validne/nevalidne ulaze, vidljiv feedback i test; kontrolu, rezultat, pauzu i povratak zadržati prema aktivnoj specifikaciji.

Simulacija ne sme zavisiti od FPS-a. Koristi postojeći delta/fixed-step mehanizam i ograničenje koraka; proveri velike speed multiplikatore i resume posle background-a, bez preskakanja sudara ili duplih nagrada. Odvoji real-time tajmere jaja/uzgoja/resursa od vremena simulacije. Trajanje se izvodi iz sačuvanih vremenskih oznaka; validiraj negativne i nevažeće intervale, promenu sata i granice napretka prema postojećoj politici. Jedna potvrđena transakcija → jedna naplata/nagrada; neuspeh, dupli klik, ponovno otvaranje ili prekid ne smeju ponovo izvršiti komandu.

QA: postojeće staze, start/cilj, rezultat/pauza/izlaz, povratak na ostrvo, kolizije više puževa, 30/60 FPS režimi ako postoje, kupovina bez sredstava, dupli klik, jaje/inkubator, iste vrednosti posle reload-a i offline napredak. Ne izmišljaj brojeve iz v174 ili starog GDD-a. Za fiziku i balans trke: null test (identičan tim, očekivano 25%).

## 6. SC-A06 — Renderer, WebGL i resursi

- Jedan postojeći rAF scheduler i renderer. Update simulacije, stanje i crtanje imaju odvojene odgovornosti; render ne pokreće transakcije, save ili poslovnu logiku. Ne dodaj drugi canvas/loop da sakrije grešku prvog.
- Recikliraj objekte/bafere i geometriju kada profilisanje opravdava; izbegavaj alokacije, dekodiranje i upload tekstura u hot path-u. Batch-uj kompatibilne draw pozive unutar postojećeg renderera. Izbegavaj sinhroni `readPixels`/`getError`/`getParameter` u svakom frejmu; dijagnostika u posebnom režimu.
- Poštuj realne GPU limite i budžet tekstura. Koristi stvarni format, dimenzije, alfa kanal, atlas i filter primeren postojećem stilu. Pri promeni scene očisti resurse čiji je životni ciklus završen; ne uništavaj zajedničke resurse koje druga scena koristi.
- Obradi `webglcontextlost` i `webglcontextrestored` prema postojećem rendereru; sačuvaj stanje igre, zaustavi nevažeće GL pozive, obnovi GPU resurse jednom, ne dodaj rAF duplikat. Kontrolisani loss/restore test se vodi odvojeno od spontanih gubitaka u normalnom QA. Poznat nalaz u test1: nebo se ne vraća posle obnove konteksta ([SC-REND-01 N12](./SC-REND-01-CIST-KOD-I-RENDER.md#6-registar-nalaza-n01n12)).
- Pri skrivanju taba zaustavi ili smanji nevidljivi rad u postojećoj petlji, ali real-time ekonomija ostaje tačna. Proveri resize/orijentaciju i povratak na mapu. Canvas 2D/SwiftShader ne dokazuju performanse fizičkog Android GPU-a.

Detaljna render pravila: [SC-REND-01](./SC-REND-01-CIST-KOD-I-RENDER.md).

## 7. SC-A07 — PL-01: layout i CSS-01

`InvalidateLayout` je normalna interna oznaka Chromiuma. ZABRANJENO je uklanjati funkciju ili resize zato što se pojavljuje u trace-u. Ispitati `boot → resize → Renderer.resize → rAF → Layout` i ostale pisce geometrije, razlikovati wall (`dur`) od CPU (`tdur`). Canvas width/height postaviti kada je potrebno; proveru istih dimenzija uvesti samo kontrolisanim patch-em koji ne kvari inicijalizaciju, DPR, hit-test ili fullscreen. Grupisati geometry read pre write, izbegavati read/write cikluse. Chrome forced-reflow insight cilja odsustvo forced reflow-a dužeg od 30 ms; nije zahtev da prirodni Layout nikad ne postoji.

CSS-01: preko 4.096 znakova Base64 image URI u custom property koja se koristi kroz `var()` za ponavljane/kritične background, mask ili content elemente zahteva obavezan pregled i ne sme se uvoditi kao podrazumevano rešenje. U test1 takvih vrednosti ima 5 ([PL-01 §7](./SC-PL-01-LAYOUT-INVALIDATION-REVIEW-STANDARD.md)). Preferiraj deljeni postojeći raster URL obuhvaćen SW; za single-HTML arhitekturu direktan statički `url(...)` u zajedničkom pravilu može biti opravdan. Sačuvaj boje/dimenzije kao male CSS tokene. Ne uklanjaj Grid/Flex, kartice, slike, senke ili animacije radi boljeg benchmarka. test1 ima **jedan** CSS `<style>` (konsolidacija 0.8.92); čuvaj kaskadu, redosled, media i keyframes. Ne vraćaj SVG ukrase u ovaj build bez odobrenog razloga i merenja; SVG nije univerzalno loš format. Ne tvrdi da Base64/`var()` znači ponovno dekodiranje po elementu bez dokaza.

A/B/R: baseline A → izolovani kandidat B → povratak R, rotirati redosled; isti uređaj, sejv, browser, GPU, DPR, viewport, cache/SW, sadržaj i uslovi. Meriti 20–30 ponavljanja po varijanti prema PL-01; p50/p95/max, input → naredni prikaz, CPU i wall, first visible frame, raster i long tasks. Bez merljive održive koristi ili uz regresiju: NO-CHANGE/rollback.

## 8. SC-A08 — PW-01, offline i release integritet

Jedan SW po scope-u. Deterministički i verzionisani inventar stvarnih shell resursa, sa proverom putanja, case-sensitivity, HTTP statusa, MIME i budžeta. Instalacija ne sme aktivirati nepotpun keš. Ne keširaj Supabase/API, private profile, save zahteve ili arbitrarne rute. Očisti samo sopstvene stare cache namespace-e, nikada IndexedDB. Update i rollback moraju ostaviti dosledan shell i napredak; ne dodaj drugi SW. Ne menjaj strategiju aktivacije bez provere otvorenih tabova i offline update-a.

Na HTTPS staging-u proveri online → stvarno offline → promena napretka → zatvori/relaunch → reconnect; isti `saveId`, očekivana `revision`, inventar, nivo i grafika. Force Stop/cold start na fizičkom Androidu je poseban scenario od uklanjanja iz recents. Testiraj neuspelu instalaciju, upgrade/rollback i nedostajući asset. `navigator.onLine` nije dovoljan dokaz mrežne dostupnosti. ZIP CRC, manifest, worker, HTML i deploy inventar moraju odgovarati; svaki `CORE_PATH` i manifest icon mora imati tačan fajl ili dokumentovanu i testiranu deploy transformaciju.

**Napomena o ikonicama (revizija 1.0, test-2):** u test-2 `public/sw.js` i manifest traže `./img/…`, a ikonice su u `public/`. **U test1 to ne važi:** ikonice su u `img/` i putanje se slažu (provereno 25.11.2026). Stanje PW-01 za test1: [PW-01-STANJE-0.8.92](../pwa-offline/PW-01-STANJE-0.8.92.md).

## 9. SC-A09 — Lokalni save, migracije, cloud i bezbednost

- IndexedDB je trajni lokalni sloj za postojeći PWA; cloud je odvojena opciona odgovornost. Ne mešaj origin-e i ne kreiraj tiho drugi profil kada IDB nije dostupan. `content://`/RAM-only režim mora jasno upozoriti na privremenost i odbiti cloud-save. Ne predstavljaj neuspešan upis kao uspešan.
- Validacija šeme, identiteta, tipova, granica, revizije i potrebnih polja pre upisa. Backup/checkpoint i poslednji validni snapshot sačuvati. Nevažeći current → validan backup kroz postojeći recovery; svi nevažeći → fail-closed, objašnjenje i izvoz/oporavak, bez automatskog prepisivanja praznim profilom.
- Testiraj IDB getter/open exception, abort, quota, dva taba, stariji save, import/export, konflikt cloud/lokalno, istek sesije, reconnect. Stari profil ne migrirati bez backup-a i proverene migracije. Koristi zaseban staging origin i namenski testni nalog. Nikada `Clear storage` na stvarnom korisničkom profilu kao popravku.
- Cloud: autorizacija mora biti server-side (npr. Supabase RLS gde se koristi), ograničena na vlasnika podataka, validacija na serveru, bez service-role ključa u klijentu ili logu. Konflikt revizije razrešiti po postojećoj politici uz vidljivu potvrdu kada je potrebna. Ne šalji stvarni save na testni backend. Loguj samo neophodne tehničke podatke, bez tokena i ličnih podataka. Ne uvodi raw HTML iz neproverenih ulaza.

## 10. SC-A10 — UI, pristupačnost, grafika i animacije

Cilj za primenljive UI tokove: WCAG 2.2 AA, ne deklarisana sertifikacija. Native dugmad i semantičke kontrole gde su izvodljive; jasna imena, keyboard fokus, vidljiv fokus koji nije zaklonjen, zatvaranje modala i vraćanje fokusa. Interaktivni cilj najmanje 24×24 CSS px uz WCAG izuzetke; za touch preferirati 44×44. Kontrast običnog teksta 4.5:1, velikog 3:1, relevantnih UI granica 3:1; ne oslanjati se samo na boju. Drag alternativa bez prevlačenja gde primenljivo; ne blokirati korisnički zoom cele stranice. `prefers-reduced-motion` smanjuje neobavezne efekte, ne uklanja povratnu informaciju ili funkcionalnost.

Prilagoditi postojeći UI različitim viewport-ima, safe-area, DPR, portrait/landscape; bez preklapanja, odsecanja ili duplih kontrola. Sačuvati srpsku/englesku lokalizaciju, hitbox, slojeve, stil, čitljivost i postojeće kontrole zvuka. Ne ubacivati nove art resurse bez razloga, licence/porekla i provere da postojeći nisu dovoljni. UI ne sme prikrivati stvarnu grešku lažnim loading-om ili placeholder-om.

Za grafiku: pokreni stvarni build u Chromium-u; snimi pre/posle isti kadar, state, zoom, viewport i DPR. Pixel-diff za cilj očuvanja izgleda; očekivane razlike namerne izmene obeležiti i pregledati. Za animaciju snimi realne frejmove u redosledu sa zabeleženim intervalom, sastavi GIF/video i prikaži kao „Pogledaj kretanje“. Ne generiši mock sliku kao dokaz. Ako nije moguće pokrenuti igru, označi vizuelni QA BLOKIRANO. Nema zamenskih simulacija bez zahteva vlasnika. Spisak animacija u ovom buildu: [SC-ANIMACIJE-0.8.92-INVENTAR](../../qa/SC-ANIMACIJE-0.8.92-INVENTAR.md).

### 10.1. Kreacija puževa — Character & Beauty (test2 kandidat, 05.12.2026)

Odobreni razvojni pravac: puž je živi, prepoznatljivi lik, a ne samo ukras, statistika ili promena boje prethodne vrste. Ova dopuna razdvaja standard kreacije od obima izdanja: nije nalog da se sve istraživačke mogućnosti implementiraju odjednom. Važi SC-A10, jedan izvor istine, SC-REND-01, SC-DEC-01 i postojeća QA merila; nema novog release gate-a.

**Anatomija i izgled.** Sačuvati dva duga gornja pipka sa po jednim okom, oči/kapke/pogled, telo sa kontinuiranim stopalom i vidljivim malim repom kao zadnjim produžetkom tela, kućicu i mimiku. Bez drugog (donjeg) para pipaka i bez detalja koji izgledaju kao dodatne oči. Rep, stopalo, glava i pipci organski prate pokret i oslonac. Stara grafika je istorijska referenca, ne obavezna konačna estetika. Kućica je umetnički potpis vrste: sklad siluete, materijala, proporcija, boja, svetla i detalja; šmek i stil bez kiča, prenaglašenog sjaja i gomilanja ukrasa. Ovo je naročito važno za ukrasne/izložbene puževe, ali lepota nije ograničena na njih ili retke klase. Ispitati prirodnu fantastiku, živ minijaturni svet, dragulje prirode, karakter/humor i magičnu evoluciju.

**Evolutivna anatomija — priprema za kasnije ruke (odluka vlasnika, 05.12.2026).** Puževi će kasnije dobiti ruke; osnovni dizajn i animaciona struktura moraju od prve kreacije omogućiti njihovo dodavanje bez obaveznog redizajna celog lika. Početna kreacija nema ruke. I dalje važi tačno jedan par dugih očnih pipaka, po jedno oko na svakom, bez drugog donjeg para pipaka. Telo, široko mišićno stopalo, rep, kućica i mimika ostaju identitet vrste. Predvideti prostor i stabilne tačke vezivanja jednog budućeg para ruku na prednjem delu tela, ispred kućice, uz mogućnost nezavisnog pokreta, odevanja i opreme. Položaj tačaka prati proporcije i deformaciju tela kroz tri stadijuma; proveriti da ruke i oprema kasnije ne seku kućicu, lice ili pipke i da ne remete oslonac, prirodno puzanje i uvlačenje. Ne pretvarati puža u čoveka sa nogama. Način tehničke realizacije (slojevi, rig ili drugo postojeće rešenje) ostaje predmet LAB probe; ne uvoditi prazan skupi renderer ili obavezne animacije ruku unapred. Tačan trenutak dobijanja ruku, uslovi, konkretne akcije i oprema nisu dogovoreni. Ne poistovećivati evoluciju ruku sa stadijumom odraslog puža ili klasom. Za sada samo priprema dizajna tri pilota, bez novih pravila, statistika ili ekonomije.

![Referenca vlasnika: astronaut sa rukama, dva očna pipka i kućicom](references/snail-astronaut-reference.webp)

Referenca: „Cosmic Snail Astronaut Adventure.webp“, slika dostavljena od vlasnika 05.12.2026. Opažanje: jedan par očnih pipaka, antropomorfne ruke, oprema i kaciga prilagođene prednjem delu tela, očuvana spiralna kućica i široko stopalo. Slika je umetnička referenca buduće evolucije i opreme, ne obavezan izgled, ne novi lik niti izvršni asset. Dokumentacioni umanjeni WebP 800×731 (iz originala 1312×1199), SHA-256 `b9ca84efda465ef0cedc949d1b4f790fb841a97b7d1c02411050249b958aa9e5`; original SHA-256 `b1c04b90c673a6598f10b20db6dbbf8f8917a95dee1d4a389e6c298582936a69`. Autorstvo/licenca za produkcijsku upotrebu nisu potvrđeni. Nema uvoza slike u igru.

**Osnovna forma i ponašanje kućice — odobreni vizuelni pravac vlasnika, 06.12.2026.** Osnovni puž je poluuspravan, izražajan lik sa razvijenim prednjim delom tela, ne potpuno položen realistični puž i ne humanoid sa nogama. Bez ruku u početnoj kreaciji; predvideti levu i desnu tačku za buduće ruke prema prethodnom pasusu. Kućica je trajno vezana za telo: ne odvaja se, ne klizi samostalno i ne menja stranu nezavisno od lika. Pri punom uvlačenju celo telo, uključujući oči, pipke i rep, nestaje u kućici; kućica se blago nagne/okrene i spusti na podlogu sa osećajem težine. Pri izvirivanju pokret se organski vraća. Unutrašnjost kućice ne sme biti vidljiva pri normalnom okretanju ili u potpuno uvučenoj pozi iz podržanih uglova prikaza; rešenje proveriti stvarnim modelom i kadrovima, ne skrivanjem odvojenog dela ili mirroring-om. Normalna koža je skladna, čista i meka; izražene specijalne teksture (npr. kristalni odsjaj, biserni efekat) rezervisati za opravdane specijalne varijante. Boja i sjaj kućice na slici nisu obavezni za sve vrste, niti slika određuje klasu, statistiku ili cenu.

**Redosled izlaska iz kućice — obavezno vizuelno pravilo vlasnika, 06.12.2026.** Pre izlaska puž je potpuno skriven: vidi se samo kućica oslonjena na podlogu, bez kože, stopala, repa, očiju ili usta. Iz stvarnog donjeg otvora najpre izlazi mali, kompaktni, zaobljeni prednji deo tela/glave, bez vidljivog osmeha. Dok je glava još niska, iz njene kože počinju da izviruju dva oka na kratkim očnim pipcima; pipci se postepeno izdužuju IZ TELA, ne iz zida ili oboda kućice, ne kao odvojene ili lebdeće oči. Čim se oči jasno pojave, može se formirati mali zatvoreni osmeh (tanka crtica); tek zatim se razvijaju glava, prednji deo tela, stopalo i mali rep do prepoznatljive poluuspravne poze. Kućica je stalno vezana za telo i postepeno vraća položaj uz oslonac; nema prolaska kroz zid, naglog skoka, zasebnog pomeranja ili prerano otvorenih usta. Pri uvlačenju očni pipci se skupljaju u glavu, telo prolazi kroz otvor, pa kućica ostaje sama na tlu. Tačno jedan par očnih pipaka; drugi par iz prirodne reference ne prenosi se u igru. Redosled je ugovor za zajedničku animaciju, sa individualnim ritmom po liku; ne uvoditi novu anatomiju ili posebnu logiku po vrsti. Biološka vodilja: lokalni MP4 u odeljku „Lokalni pregled izlaska iz kućice“ ispod. Prihvatanje zahteva uzastopne stvarne frejmove iz istog rig-a: početak potpuno skriven, kompaktna glava bez osmeha, oko sa vidljivom vezom sa kožom pri izvirivanju, izduživanje pipaka, pa mimika i završna poza. Proveriti i međupoložaje i presek sa kućicom; generisana ilustracija služi kao referenca, ne izvršni dokaz. Odobreni radni klipovi okretanja, puzanja i probnih ruku ostaju van opsega ove korekcije.

**Kontrolne poze pre izrade animacija — obavezna odluka vlasnika, 06.12.2026.** Glavni reper je celokupan odobreni Snail City Character Concept Sheet (ponovo dostavljen WebP 1448 × 1086, SHA-256 `61ed1f418c25b478fad9a22802d4e663a4debbeadb291f593efe33cad0de3250`), uključujući glavnu pozu, strukturu, Future Arm Zone, Future Arm Sockets, punu retrakciju, četiri ugla i materijale. Referentni WebP je sačuvan u privatnoj Library, ne tvrditi da je upisan u repo. Prethodna pravila ostaju. Kućica je trajno anatomski vezana za telo, bez praznine u zoni spoja u svim pozama u kojima je telo vidljivo. Odsustvo preseka ne dokazuje kontakt; ne rešavati presek odvajanjem kućice od tela. Stvarni donji otvor i unutrašnji prostor za uvlačenje ostaju funkcionalni. Future Arm Zone i Arm Sockets **nisu ukinuti**: od početka predvideti dve stvarne stabilne tačke vezivanja budućeg para ruku ispred kućice koje prate deformaciju i proporcije prednjeg tela, uz proveru prostora za nezavisni pokret i opremu; trenutni puž nema vidljive ruke ni noge. Samo nacrtani markeri ili slobodne tačke nisu dokaz izvršnog riga. Dopadljivo, lepo i toplo lice koje izaziva spontano „Jao, što je sladak!“ je umetnički cilj osnovnog modela i mimike, ne garancija reakcije svakog igrača. Zadržati prethodnu odluku o dva oka, organskom obliku i redosledu izlaska; ne prikrivati nedostatke efektima.

| Kontrolna poza | Obavezna provera pre novih klipova |
|---|---|
| CP01 — Full Hidden | Samo kućica na tlu, bez vidljivog tela ili unutrašnjosti iz podržanih uglova. |
| CP02 — Head Mass Out | Niska kompaktna glava kroz stvarni otvor, bez očiju i osmeha. |
| CP03 — Eye Nubs | Dva ispupčenja sa kapcima iz kože glave, bez odvojenih očiju. |
| CP04 — Short Eye Stalks | Oči otvorene na kratkim pipcima pre izduživanja. |
| CP05 — Full Ready | Dopadljiva poluuspravna poza, prirodna mimika, spoj bez praznine, stopalo i rep. |
| CP06 — Side/Rear Fit | Prednji, bočni, zadnji i 3/4 prikaz, uključujući okret: kontakt i presek proveriti odvojeno. |
| CP07 — Crawl Contact | Početni, izduženi i sabijeni položaji; oslonac, organsko praćenje kućice i repa. |
| CP08 — Protective/Return | Skupljanje pipaka i glave, stvarni otvor, očuvan spoj i lice; razlikovati delimično od punog uvlačenja. |
| CP09 — Future Arm Fit | Obe stvarne tačke vezivanja i anatomske zone u neutralnoj, savijenoj i kompaktnoj pozi; prate deformaciju. |

Najpre oblik/anatomija, zatim stvarne kontrolne poze iz istog modela, tek onda novi animacioni klipovi. Ako neka poza ne prolazi, nastaviti korekciju i regresione provere; raniji dijagnostički klipovi mogu pomoći kontroli, ali ne zamenjuju je. Za svaku pozu sačuvati identitet modela, stvarne rendere i nalaze kontakta, preseka, oslonca i mimike. Ponoviti relevantne poze i međufrejmove posle animiranja. Tehnički način merenja, tolerancije i konkretna realizacija riga ostaju predmet LAB provere; ne izmišljati numeričke pragove. Ovo je konkretizacija postojećeg SC-A10.1, bez novog opšteg release gate-a, nove tehnologije, promene mehanike ili ukidanja ranijih odluka. U svakom ciklusu koristiti najnoviji provereni radni checkpoint i šablon; ne gubiti prethodna pravila pri reviziji. Status modela, stvarne provere, D7 i D8 ostaju odvojeni.

**Klasifikacija animacionih referenci — odluka vlasnika 06.12.2026.** Vlasnik razvrstava četiri prethodne generisane GIF probe: 1 i 3 su radne reference za izlazak iz kućice; 2 je referenca za pospanost; 4 isključivo za radost i oduševljenje. Ne preimenovati pospanost u izleganje niti radost u retrakciju. Ovo je odobrenje namene vizuelne reference, ne prihvatanje svakog frejma, izvršnog klipa ili geometrije. Obavezni redosled izlaska iz prethodnog pasusa ostaje na snazi; u referenci 3 postoji prerana crtica osmeha, a referenca 2 prikazuje vidljivo telo u odmoru i nije dokaz pune retrakcije. Ne ponavljati ta odstupanja. Originalni GIF fajlovi sačuvani bez promene bajtova; ispravljena ekstenzija u lokalnom paketu `Snail-City-Animation-References-20261206.zip`. Fajlovi su lokalni, nisu binarno upisani na GitHub.

| Oznaka | Namena | Dimenzije jednog frejma / broj frejmova | SHA-256 originala |
|---|---|---|---|
| `01-emergence-a.gif` | Izlazak, radna referenca | 298 × 320 / 16 | `d9ab2e3010dfcf204ad48cadbed3a1029b0918db7d8d113d7059471b09246804` |
| `02-sleepy.gif` | Pospanost | 308 × 305 / 16 | `dcef0439d1041ea2c3ad87c600a2962ed2b81fadecdce5a08183c6ee983d9e29` |
| `03-emergence-b.gif` | Izlazak, radna referenca | 478 × 358 / 9 | `7bc54be03429b2775420db988ead709c20e9dac4b0026a355a3a4908e09a9283` |
| `04-joy.gif` | Radost i oduševljenje | 508 × 508 / 6 | `27de975b76e67179b6c3870a798bf5922f8aa4f3ed79bc7c9c4bcca4b6a0a0e5` |

**Vizuelno pravilo — Snail Creation Rules.** Vlasnik je odobrio prikaz kao pravilo kreacije 06.12.2026. Original generisan u dizajnerskoj probi, `snail_creation_rules_style_guide.png`, 1448 × 1086 px, 2.272.556 bajtova, SHA-256 `b997b5a10f3f3b48a34c3c8fca1861eb2b5b38b0c4e3fa0dbcc1d21e5104234d`, očekivani Git blob `897b8707ab71492f62f9feaac91b5183830ce3a1`. Planirano mesto originala: `references/snail_creation_rules_style_guide.png` uz ovaj standard. **Binarni upis još nije izvršen**: original dostupan u razgovoru i lokalnom paketu; konektor ne izlaže njegove bajtove za upload. Ne prikazivati kao već sačuvanu repo sliku; posle upisa proveriti blob i dodati relativni Markdown link. Sadržaj: glavna poza bez ruku, strukturni vodič sa mestima budućih ruku, puna retrakcija, četiri ugla i poređenje normalne i specijalne kože. Ovo je usvojeni vizuelni pravac prema odluci vlasnika, a ne izveden skelet, gotov rig, 3D mreža, animacija, dokaz geometrije ili odobrenje konkretnog renderera.

**Zajednički Master Rig i biblioteka animacija — tehnički predlog za LAB, 06.12.2026.** Jedan ugovor kompatibilnog skeleta/kontrola: koren i smer lika, kontinuirano stopalo i rep, prednji deo tela/glava, dva nezavisna očna pipka, pogled/kapci i mimika, trajna veza kućice i rezervisane tačke budućih ruku. Zajedničke animacije i prelazi (idle, crawl napred, turn, look/blink, touch/retract, emerge) ne implementirati zasebno za svaku vrstu. Svaki lik ima sopstvenu originalnu geometriju, materijale, proporcije i identitet; kompatibilan rig i zajednički klipovi/parametri prilagođavaju se proporcijama i stadijumu. Konceptualna konfiguracija određuje izabrano stanje, tempo, dozvoljenu mimiku i eventualnu specijalnu akciju; stanje i dozvoljenost gameplay akcije ostaju u postojećem domenu, renderer samo prikazuje. Zajednički sistem ne znači jedna ista instanca skeleta za sve likove, niti svi puževi imaju sve specijalne animacije, niti obavezu implementacije temperamenta ili ruku sada. Animacioni state/phase po vidljivom liku, jedan vlasnik rasporeda prikaza po sceni; bez posebnog rAF/konteksta po kartici/pužu i bez poslovne logike u klipu. Iz istog originalnog modela po vrsti i stadijumu izvesti statični portret i potrebne optimizovane prikaze (raster/2.5D/3D prema dokazima); ne učitavati sve prikaze i animacije unapred. Ponovna upotreba riga nije garancija kompatibilnosti: testirati uvlačenje bez vidljivog tela, prianjanje kućice, okret bez teleportacije, oslonac i kontinuitet kretanja, mimiku, tri stadijuma i buduće socket tačke. Najpre Parko, tek potom Orkan i Opalis ako osnovni ugovor prođe. Bez nove ekonomije, klasifikacije, automatizovane autonomije, engine-a ili biblioteke. Tačan rig, format klipova, parametri, prelazi, budžeti i runtime izbor ostaju kandidat do stvarnog LAB testa i SC-KG-01/D7/D8. Koristiti postojeću arhitekturu prikaza i SC-FUNC-01, ne paralelni sistem.

**Identitet i funkcija.** Razlikovati vrstu, element(e), klasu jajeta, funkcionalnu ulogu i predloženi temperament; raspoloženje je promenljivo stanje, ne nova klasa. Istorijski katalog test1 (`7aefe15694f6ef4c50353b21907fe7e96825c88a`, src/js/block-08.js) razlikuje borca, tenka, radnika, sprintera i ukrasnog puža; klase su Basic, Standard, Spotted, Shiny, Rare, Epic, Heroic, Mythic i Cosmic Fall. Ovo nije nalog za prenos istorijskog kataloga ili ekonomije u test2. Koristiti stvarnog vlasnika podataka u ciljnom kodu; ne uvoditi drugi produkcijski katalog. Uloga može inspirisati siluetu, ritam i akciju, ali ne određuje obavezno ličnost ili lepotu.

**Prirodna biomehanika i refleks dodira — dopuna vlasnika 05.12.2026.** Pri običnom puzanju puž napreduje u smeru glave; ne animirati hod unazad. Promena smera: usporavanje ili zaustavljanje, organsko savijanje glave i tela prema novom smeru, pa nastavak napred. Mišićni talasi stopala kod referentnih kopnenih puževa putuju od repa prema glavi; stopalo održava oslonac, rep prati telo, kućica ne klizi samostalno. Povlačenje glave i tela ka kućici nije hod unazad. Na neočekivan dodir prvo zaštitno skupljanje: skraćivanje/uvlačenje očnih pipaka (ne samo treptanje), po potrebi glave i tela, kratko mirovanje, zatim oprezno izvirivanje. Intenzitet refleksa zavisi od nadražaja, nije svaki dodir potpuno uvlačenje. Pozdrav i prijateljska mimika mogu uslediti posle refleksa, ne umesto njega. Ovo je vizuelni ugovor, bez kazne, obaveznog raspoloženja ili novih statistika. Važi za sva tri stadijuma, uz njihove proporcije. Fantastične akcije odvojiti od normalnog puzanja.

Referentni izvori (provera dostupnih opisa i stručnih tekstova 05.12.2026; neposredan pregled video frejmova NIJE IZVRŠEN):
- [Stephen Hurst, Snail Close-up, Retracting Tentacles (2019)](https://www.youtube.com/watch?v=XKnP9pHmNGA) — uvlačenje pipaka i izvirivanje; pregled kadrova otvoren.
- [Baby-Bear Club, Helix pomatia, Dnipro, 29.05.2026](https://commons.wikimedia.org/wiki/File:Snails_and_slugs_at_night_in_Dnipro_by_baby-bear.org_Natalka-Ukraine_13.webm) — opis snimka navodi uvlačenje očnog pipka pri dodiru travke. CC BY 4.0, izvor linkovan, ne uvezen.
- [Lai i dr., The mechanics of the adhesive locomotion of terrestrial gastropods (2010)](https://pmc.ncbi.nlm.nih.gov/articles/PMC6514465/) — napredovanje i talasi stopala; [Prescott, Gill i Chase (1997)](https://pubmed.ncbi.nlm.nih.gov/9405515/) — refleks savijanja i uvlačenja pipaka; [Moskvitin i Pivovarov (2004)](https://pubmed.ncbi.nlm.nih.gov/15341206/) — povlačenje pipaka, glave i stopala na taktilni nadražaj.

**Raznolikost prirodnih vrsta — referentna biblioteka za umetnički razvoj.** Veličina, lepota, oblik kućice i sposobnost odbrane su različite dimenzije; ne poistovećivati ih sa klasom jajeta, funkcionalnom ulogom ili uzrastom. Sledeće su inspiracije, ne nove vrste u produkcijskom katalogu:
- [Lissachatina fulica — Australian DAFF](https://www.agriculture.gov.au/import/arrival/pests/giant-african-snail): veliki kopneni puž, kućica može doseći 20 cm; inspiracija za masu, izduženu spiralu i uverljiv osećaj težine kod velikih likova. Ne znači automatski tenk.
- [Polymita picta — Carnegie Museum of Natural History](https://carnegiemuseums.org/carnegie-magazine/summer-2022/objects-of-our-affection-the-polymita-picta/): kubanski šareni kopneni puž, 2–3 cm, izrazita raznolikost prirodnih šara kućice. Inspiracija za eleganciju, boje i lepotu bez kiča; mala veličina nije prepreka upečatljivom izgledu.
- [Conus textile i drugi konusni puževi — Australian Museum](https://australian.museum/learn/animals/molluscs/cone-shells-conus/): morski otrovni predatori, geometrijske šare i konusna kućica. Inspiracija za buduće fantastične borbene/odbrambene akcije i materijale; ne prenositi morsku anatomiju kao pravilo za kopnene likove niti imitirati stvarnu primenu otrova. Živi konusni puževi mogu biti opasni; ne rukovati njima radi reference.
- [Syrinx aruana — Queensland Museum](https://www.museum.qld.gov.au/learn-and-discover/animals-of-queensland/molluscs/gastropods): morski džin sa kućicom do 70 cm; dodatna referenca za siluetu i prirodnu monumentalnost, ne obavezna dimenzija u igri.

Koristiti linkove i originalne sopstvene interpretacije; ne uvoziti tuđe slike/video bez provere prava. Za sada ostaju tri pilota Parko, Orkan, Opalis i njihov postojeći opseg. Otrov, veličina i druge nove sposobnosti su mogućnosti za kasniji dogovor, ne promena ekonomije, statistika, kataloga ili nove obavezne animacije. Mladunče zadržava klasu i element, specijalizacija se izražava od mladog stadijuma.

**Istraživanje pre prve kreacije — dopuna vlasnika 05.12.2026.** Svrha biblioteke je steći celovitu sliku o puževima, ne obavezno primeniti svaku osobinu. Pre prve kreacije razmotriti anatomiju (uključujući stopalo, rep, pipke, oči, otvor kućice i mogućnost uvlačenja), raspon veličina i proporcija, rast kućice, izleganje, prirodno kretanje i promenu smera, odnos sa podlogom, reakcije na dodir, istraživanje okoline, hranjenje, odmor, odbranu, raznolikost oblika i materijala. Razlikovati kopnene, slatkovodne i morske vrste i ne pripisivati svojstva jedne vrste svim puževima. Na primer, [McKee, Voltzow i Pernet (2013), Substrate attributes determine gait in a terrestrial gastropod](https://pubmed.ncbi.nlm.nih.gov/23493509/) pokazuje da Cornu aspersum na različitim podlogama može koristiti različite načine puzanja. To je inspiracija za razumevanje oslonca, ne nalog za novu animaciju.

Dodatni video-linkovi vlasnika (05.12.2026; pokušano otvaranje i pretraga po ID-u, sadržaj nije dostupan; naslov, vrsta i kadrovi nisu potvrđeni):
- [YouTube Shorts Q_VAQpCHpg0](https://www.youtube.com/shorts/Q_VAQpCHpg0).
- [YouTube qkYymfcZRek](https://www.youtube.com/watch?v=qkYymfcZRek).
- [YouTube Shorts 0Y3v3q_mJtw](https://www.youtube.com/shorts/0Y3v3q_mJtw).

Za pregled snimka zabeležiti izvor, identifikaciju vrste kada je pouzdana, vremenski interval kadra, vidljivu osobinu, ograničenje opažanja i moguću primenu u dizajnu. Ne pripisivati nalaz nepregledanom snimku. Odvojeno označiti prirodno opažanje, stilizaciju i fantastičnu nadogradnju. Pre prve izrade odrediti identitet vrste, klasu vidljivu od rođenja, tri stadijuma, kasniju specijalizaciju, zajedničku anatomiju i ključne poze/kretanje; proveriti da je predloženi model animabilan i čitljiv u stvarnoj veličini. Cilj je što upotrebljivija prva kreacija, ne garancija da neće biti iteracija. Ne proširivati obim LAB-a izvan tri pilota niti automatski usvajati istražene osobine. Referentni linkovi nisu dozvola za preuzimanje/redistribuciju materijala.

**Lokalni pregled dostavljenog MP4 — 05.12.2026.** Vlasnik dostavio `20261205-2150-55.2026069.mp4` (57,728 s, 372×630 px, nominalno 30 fps, SHA-256 `7ff76feeb002c5755d4879fa6e2fcf1b765024f985471faf56fbc3fa6f664d71`). OpenCV: izdvojeno i vizuelno pregledano 20 kadrova u koraku od 3 s (0–57 s). Ovo je pregled uzorkovanih kadrova, ne pregled svih frejmova niti verifikacija autentičnosti svih scena ili identiteta vrste.
- 0–3 s: anatomska ilustracija i prikaz kopnenog puža na neravnoj podlozi; referenca za meko telo i kućicu.
- 6–15 s: edukativni prikaz širokog stopala, ilustrativnih mišićnih kontrakcija i sloja sluzi; referenca za talas i oslonac, ne neposredno merenje stvarne kontrakcije.
- 21–42 s: scena zemljane udubine, više puževa i grupisanih svetlih, delimično providnih jaja; inspiracija za organsku scenu inkubacije, bez zaključka o prirodnom ponašanju, autentičnosti scene, broju jaja ili novim pravilima uzgoja.
- 45–51 s: bočni i gornji prikaz puževa na podlozi, izduženo telo/stopalo i spiralna kućica. Uzorkovanje nije dovoljno da potvrdi sve faze kretanja ili refleks na dodir.
- 54–57 s: nepovezane scene, izostaviti iz dizajnerskih zaključaka.

Za Snail City prirodna biomehanika je referenca, ne potpuna zoološka anatomija: tačno jedan par očnih pipaka, bez drugog para. Prirodna jaja i organsko gnezdo su mogući estetski motivi, ne obavezan prikaz niti promena pravila. Raniji YouTube URL-ovi ostaju nezavisni linkovi; lokalni MP4 nije potvrđen kao njihov potpuni identičan sadržaj. Video se ne redistribuira u repozitorijumu; zabeležen je pregled i poreklo. Refleks dodira i detaljni talasi zahtevaju ciljane kadrove.

Kriterijumi LAB korekcije: po frejmovima proveriti da translacija normalnog puzanja ne ide suprotno smeru glave, promena smera nije teleport ili spljoštavanje, dodir izaziva skupljanje i oporavak bez klizanja cele kućice unazad. Ponoviti za tri vrste i tri stadijuma, reduced motion i dodir u pokretu; sačuvati uzgoj/izleganje/rast. U LAB 0.2, blob `6db85af6cb37a69333b2d7b7e50ddfcc914cbab2`, statički utvrđeno: `draw()` koristi sinusno horizontalno pomeranje za crawl; handler stage click bira greet. Tačke za korekciju. Dokumentacioni upis ne znači da je animacija popravljena ili pregledana u Chromiumu.

**Lokalni pregled izlaska iz kućice — 06.12.2026.** Video vlasnika `20261206-0102-57.9248211.mp4`, 658×616 px, 17,8333 s, 30 fps, 535 frejmova prema ffprobe; SHA-256 `010428841b13b8379e8db381bc430b6ea2ccd0d36318292bfdf4834274a98ab5`. Izvor neposredno dekodiran FFmpeg-om u 2 fps; pregledani kontakt list i ciljane slike na 0, 2, 4, 5, 6, 7, 8, 9, 10, 11, 12 i 13 s lokalnog snimka. To nisu vremenske oznake originalnog onlajn plejera prikazanog unutar snimka. Opažanje: 0–2 s deo tela/stopala je već vidljiv ispod oboda; 4 s kompaktna glava je napolju, pipci još kratki/skriveni; 5–8 s pipci se postepeno izdužuju neposredno iz kože prednjeg dela glave; 9–13 s glava i telo se dalje pružaju napred. Ne identifikovati vrstu bez dokaza; snimak ne pokazuje kompletno potpuno skriveno početno stanje. Puna retrakcija bez vidljivog tela, jedan par očnih pipaka i redosled stilizovanog smeška jesu zasebne odluke vlasnika za igru, a ne tvrdnje o svim prirodnim puževima. Izvedeni lokalni kontakt list `snail-emergence-video-reference.jpg`, 1280×984 px, SHA-256 `9e356e9550e06f4777b745b128138d50ae74878847938cf0bc866350fde6510e`, dostavljen u razgovoru. Originalni video i kontakt list nisu upisani u repo (prava redistribucije i binarni prenos nisu potvrđeni). Ovaj video je neposredna vodilja za prirodni način izvlačenja pipaka iz tela; prethodna generisana proba sa prerano vidljivim ustima ili očima neposredno pod kućicom nije prihvaćena. Postojeći Master Rig 0.2 ima geometrijsku probu prolaza kroz otvor, ali nije dokaz ovog novog redosleda; mora se posebno korigovati i ponovo pregledati.

**Životni ciklus i rast — dopuna vlasnika 05.12.2026.** Igrač bira dva roditelja i pokreće uzgoj. Nema udvaranja, autonomnog izbora partnera ili želje puža kao uslova u trenutnom razvoju. Tok: izbor roditelja → nastanak jajeta → inkubacija → izleganje → mladunče → mladi puž → odrasli puž. Mladunče mora imati vidljivu klasu jajeta i prepoznatljiv element: kućica, materijal, šara i oblici nose čitljiv identitet klase već od izleganja; oznaka u UI je dopuna, ne zamena za vizuelni identitet. Funkcionalna specijalizacija (borac, tenk, radnik, sprinter, ukrasni) nije vizuelno izražena niti se izvodi njena specijalna akcija u stadijumu mladunčeta; počinje se prikazivati kod mladog puža i potpuno se razvija kod odraslog. Rast nije samo skaliranje: menjati proporcije očiju, tela, repa i kućice, materijale/detalje, ponašanje, mimiku, držanje i ritam kretanja uz isti prepoznatljiv identitet vrste i klase. Želje puža (uključujući želju za uzgojem) ostaju opciona kasnija ideja, bez obaveze ili kazne. Ne određivati trajanja odrastanja, hranjenje, naslednost, kompatibilnost, cene, statistike ili nagrade u ovom vizuelnom zadatku. O tome odlučivati odvojeno kroz postojeća pravila igre.

**Prvi trenutak mladunčeta — dopuna vizuelnog zadatka vlasnika, 06.12.2026.** Kreirati posebno mladunče sa sopstvenim proporcijama, ne umanjenu odraslu pozu. Redosled koji vlasnik zahteva: izleganje iz jajeta → izlazak iz sopstvene, trajno povezane kućice → jedenje ljuske jajeta iz kog se izleglo → mali rast. Jaje i puževa kućica su dva različita objekta; mladunče ne jede sopstvenu kućicu. Pri izlasku se primenjuje postojeće pravilo o kompaktnoj glavi, očnim pipcima iz tela i mimici tek nakon očiju. Prepoznatljiva klasa i element prisutni od rođenja, bez vizuelne funkcionalne specijalizacije ili ruku. Mali rast ne uvodi četvrti stadijum niti prelazak u mladog ili odraslog puža. Inspiracija je raniji predlog vlasnika o kalcijumu iz ljuske; vizuelna proba ne određuje biološku univerzalnost, trajanje, obavezno hranjenje, XP, nagrade, statistiku, mehaniku rasta ili novu ekonomiju. Za tehničku izvedbu koristiti postojeći ugovor riga, animacionog sistema i domenskog stanja, ne odvojenu logiku za svaku vrstu.

Prva nova konceptualna GIF proba `05-hatchling-hatch-eat-grow-candidate.gif` (508 × 337 po frejmu, 9 frejmova, SHA-256 `dcba9c560809ca225c67830cdcf0fef1534e9ed2cabc7f1b94c78d975076ec57`) sačuvana u istom lokalnom paketu; nije odobrena od vlasnika. Ograničenja: krupan preostali fragment jajeta u završnoj pozi, nedovoljno međukadrova izduživanja pipaka i neprecizno izražen postepeni rast. Kandidat za vizuelnu doradu, ne izveden rig/klip, dokaz jedenja cele ljuske ili funkcionalni test. Naredna proba treba da očuva već odobrene reference i razjasni te prelaze. Ne usvajati dodatne akcije ili efekte bez zahteva vlasnika.

**Odobrena vizuelna referenca izleganja — 06.12.2026.** Vlasnik je prihvatio `06-hatchling-sparkling-approved-reference.gif` kao referencu kompozicije: isti kadar, odstojanje, proporcije mladunčeta i jajeta, suptilno svetlucanje, stidljivo izleganje. Original `baby_snail_s_sparkling_hatching_journey.png` je zapravo GIF; 356 × 356 px po kadru, 12 kadrova × 420 ms, ukupno 5,04 s, 389.591 bajtova, SHA-256 `9ff4a7bafafe26cd7097e7f3baf6f94d9b9d854e55d400f9577545e633188c2f`. Lokalna kopija je identična po bajtovima; binarni upis na GitHub nije izvršen. Prihvatanje umetničke reference ne dokazuje izveden rig ili mehaniku. Nova odvojena proba prema zahtevu vlasnika: očuvati kadar, odstojanje i identitet; pri rođenju primetno bleđa boja mladunčeta, zatim postepeno dobijanje boje kroz dva ili tri zalogaja, sa potpunim jedenjem preostale ljuske jajeta. Tri zalogaja i oko 8 s su odabrani samo za novu vizuelnu probu, ne normativno trajanje. Nema izmene ekonomije, stvarnog rasta, inkubatorske blokade ili pravila igre; to ostaje odvojena odluka.

**Reference izleganja br. 2 i 3 — izbor vlasnika, 06.12.2026.** Prethodna prihvaćena referenca ostaje nepromenjena. Br. 2: `Hatchling-reference-02.gif`, original `a_clean_high_detail_4x4_grid_16_panels_illustra.png` (GIF, 309 × 309 px, 16 kadrova, 12,8 s, 532.632 bajta, SHA-256 `c2d885f02b0340c43d3ee9f33b257397c00b0a37799bb923d9b32e9e342ff722`), vizuelna referenca izleganja i hranjenja. Br. 3: `Hatchling-reference-03.webp`, original vlasnika `image(9).webp` (356 × 356 px, statički WebP, 4.082 bajta, SHA-256 `bf5b9fdade3c94bd80374318cdc4d47ba718f897e52fa1dac22e5eda742f6f1f`), referenca napuklog bisernog jajeta, kompozicije i diskretnog osvetljenja. Obe lokalne kopije su identične originalima po bajtovima; binarni upis u repo nije izvršen. Vlasnik prihvata ove materijale kao reference, ne kao finalnu animaciju, dokaz 3D izvedbe ili novu mehaniku. Zadržati postojeća pravila ponašanja i anatomije; nema dalje vizuelne iteracije u ovom zadatku.

**Plan izleganja, prvog obroka i prezentacije — odobren pravac vlasnika, 06.12.2026.** Vlasnik prihvata prethodno predloženi plan različitih trajanja/varijanti i proveru reakcija igrača; želi diskretne svetlucave efekte kod običnog jajeta i izraženije kod prvog. Radno tumačenje „prvog“ jeste prvo izleganje igrača, a ne automatski viša klasa jajeta. Očuvati vizuelnu čitljivost stvarne klase i elementa. Originali referenci 1, 2 i 3 ostaju nepromenjeni. Br. 3 služi kao referenca bisernih odsjaja i osvetljenja pukotina; br. 2 za tok izleganja i obroka, ne kao prihvatanje nestajanja ljuske bez jedenja. Intenzitet i tačni parametri efekata su kandidati za proveru: prvo izleganje svečanije, obično diskretnije, bez prekrivanja lika, agresivnih bljeskova ili preteranih čestica. Razlikovati efekat novog iskustva od efekata stvarne klase; ne prikazivati običnog puža kao retkog. Odobrenje pravca ne određuje novu klasu, ekonomiju ili nagradu.

Radni storyboard (14 s): 0–2,5 s iščekivanje/pucanje jajeta; 2,5–5 s postepeno izleganje, kompaktno telo kroz donji otvor sopstvene kućice, dva pipka iz kože; 5–6,5 s stidljivo razgledanje i primećivanje hrane, bez osmeha gladnog puža; 6,5–12,5 s okret ka stvarnim preostalim komadima ljuske jajeta, tri vidljiva zalogaja sa žvakanjem i postupnim blagim izduživanjem tela i dobijanjem boje posle svakog; 12,5–14 s sitost, osmeh i završni pogled. Ni jedan veliki komad ljuske ne nestaje van radnje jedenja. Mali rast je vizuelni, ne novi stadijum niti nova statistika. Zvuk kao predlog: nežno pucketanje, grickanje i završni ton; bez obavezne glasnoće ili fanfara. Osnovna anatomija i sva prethodna pravila ostaju.

Kandidati za tempo: prvo izleganje 12–16 s, prvo otkrivanje vrste 10–14 s, ponovljeno poznate vrste 5–7 s ako se može očuvati smislen redosled. Ako kraće trajanje narušava čitljivost pokreta, preferirati dužu verziju uz preskakanje. Uporediti 8/12/16 s na istom sadržaju i efektima; tek odvojeno testirati intenzitet svetlucanja. Trajanje je hipoteza, ne potvrđena optimalna vrednost. Preskakanje bez gubitka napretka/nagrade, reduced motion sa istim završnim stanjem; animacija ne određuje poslovni ishod. Bez uvođenja obavezne ishrane, blokiranja izlaska iz inkubatora ili druge ekonomije bez posebne odluke. Ne ponavljati animaciju protiv volje igrača.

Plan izrade u postojećem LAB-u: Visual Design definiše storyboard, identitet, materijale, mimiku i diskretne efekte; Engineering/Architecture koriste postojeći zajednički rig/klipove, domenski tok i parametre prikaza, bez duplog vlasništva i posebnog sistema po vrsti; Rendering meri prikaz i trošak efekata na odgovarajućim uređajima, razdvaja statične resurse od aktivne scene; UX/QA proverava čitljivost, redosled, vidljivu preostalu hranu, preskakanje i prekid/nastavak, obe orijentacije, reduced motion i isti završni ishod; Marketing planira poređenje dobrovoljnog gledanja, preskakanja, preferencije i nastavka interakcije; Audio je zadatak dizajna/zvuka u odobrenom opsegu, bez nove obavezne uloge ili tehnologije; Reliability/koordinator pregledaju originalne dokaze i predaju vlasniku prema postojećem SC-DEC-01. Ne tretirati vreme gledanja kao jedini dokaz dopadljivosti; razlikovati dužinu od efekata i prvo od ponovljenog izleganja. Način prikupljanja minimalnih podataka, uzorak, pragovi i eventualno uvođenje analitike ostaju za plan/odobrenje; nema novih SDK-ova ili praćenja ovim upisom. Sve su planirane odgovornosti, ne tvrdnja o zasebnim izvršiocima. Nema finalnog asseta, nove implementacije ili izvršnog testa u ovoj dokumentacionoj dopuni.

**Faze LAB-a (istraživačke, ne verzije igre).** 0.1 Character & Beauty: anatomija, izgled i osnovne animacije; 0.2 Growth: tri stadijuma, vizuelna klasa od rođenja, postepeni razvoj specijalizacije, uporedni prikaz i prelazi; 0.3 Breeding & Hatch: vizuelni izbor roditelja, formiranje jajeta, inkubacija i originalno izleganje, bez udvaranja; 0.4 Personality & Light Communication: jednostavne reakcije na igrača, opcioni zvuk/simbol; želje, pamćenje, autonomija i složeniji odnosi su kasniji backlog. LAB 0.2 uključuje početnu izvršnu probu toka 0.3 sa postojećim receptom Plamenko + Kapljica → Parko; Orkan i Opalis imaju samo vizuelni pregled jajeta/izleganja, bez novih recepata. Samo tri probne vrste; devet razvojnih prikaza. Prikaz klase 1/3/5 reljefnih oznaka i paleta za Standard/Epic/Mythic su probni vizuelni motivi, ne nova opšta klasifikacija. Puni umetnički kvalitet, nezavisna provera prepoznavanja klase bez teksta i stvarno ponašanje u igri ostaju za proveru.

**Postepeni istraživački modul Snail Personality & Communication.** Komunikacija je zadovoljstvo, ne obaveza; bez kažnjavanja igrača zbog zanemarivanja ili obaveznog održavanja raspoloženja. Nove ideje su kandidati za probu, ne automatski odobrene mehanike. Razvijati u fazama:
1. Lepota i identitet: tri probne vrste, anatomija, kućice, materijali, različite siluete i izražajnost.
2. Život i kretanje: mirovanje, puzanje, okretanje, pogled/treptanje; proveriti telo, rep i oslonac.
3. Mimika i akcije: radost, originalno izleganje, karakteristična akcija po vrsti. Izleganje može biti fantastično rastvaranje, otvaranje opne ili drugi originalni proces, ne generičko pile; preskakanje animacije ne menja napredak/nagradu.
4. Interakcija: pozdrav na dodir, zatim opciono simboli, zvuk i kratke reakcije; isti događaj može imati različit izraz prema karakteru.
5. Društveni život: međusobne reakcije i inicijativa samo ako ranije probe opravdaju razvoj.
6. Napredna individualnost: raspoloženje, pamćenje, individualne razlike i složenija komunikacija ostaju ideje za kasnije. Bez obaveznog AI/servera, novih valuta, nagrada ili promena sejva.

Dugoročna biblioteka izraza i pokreta je istraživački backlog, ne minimalni obim prvog izdanja. Izrazi: radost, tuga, ljutnja, iznenađenje, radoznalost, pospanost, strah, odlučnost, ponos, nestašluk, zaljubljenost, zadovoljstvo, zbunjenost, umor. Situacije: mirovanje/disanje, treptanje, istezanje, posmatranje, pipci; puzanje, ubrzanje, kočenje, okretanje, nagib; uvlačenje, spavanje, buđenje, zevanje, izvirivanje; praćenje dodira, maženje, hranjenje, prilazak, igra; pozdrav, upoznavanje, zajednička igra, prepirka; izleganje, rast, nivo, transformacija, proslava; priprema starta, start, sprint, prepreka, cilj; napad, odbrana, izbegavanje, udarac, pobeda. Kombinovanje animacionih slojeva je dozvoljena istraživačka mogućnost, ne unapred odabrana produkcijska tehnologija.

**LAB i prihvatanje.** Izolovana [laboratorija Character & Beauty](../../../lab/character-beauty/README.md) služi za originalne vizuelne i animacione probe, ne zamenu za igru. Pilot: Parko, Orkan, Opalis (radni izbor iz istorijskog kataloga); osam početnih proba: mirovanje, puzanje, okretanje, pogled/treptanje, pozdrav, radost, izleganje, karakteristična akcija. Prvo proveriti dopadljivost, izuzetnost, funkcionalnu čitljivost i emocionalnu povezanost odvojeno, u uporedivoj veličini i osvetljenju, uz identifikaciju bez imena. Zatim proveriti animacije, stvarne frejmove/GIF, prikaz na malom ekranu i orijentacije, smanjeno kretanje, ulaz i trošak prikaza. Beležiti tačan build/alat, opseg, rezultat i neizvršene provere. Izvršen izolovani prototip nije dokaz integracije, finalne estetike, realnih performansi igre ili odobrenja izdanja. Nema izmene produkcijskog renderera, ekonomije, sejva, verzije ili konačne mape na osnovu samog LAB-a.

## 11. SC-A11 — Merljivi standardi performansi

| Metrika | Kriterijum / primena |
|---|---|
| INP | ≤200 ms, LCP ≤2,5 s, CLS ≤0,1: dobri Core Web Vitals pragovi na 75. percentilu stvarnih poseta, odvojeno mobile/desktop; lab nije field potvrda |
| Render | 30 FPS ≈33,3 ms/frejm; 60 FPS ≈16,7 ms/frejm, prema postojećem režimu i ciljnom uređaju. Prijaviti p95 i max, trajanje, dropped frames; ne samo prosek |
| Long task | >50 ms evidentirati i istražiti na kritičnom putu; ne tvrditi da je apsolutno svaki takav zadatak bug |
| Forced reflow | Chrome cilj: nijedan forced reflow >30 ms; izmeriti, ne uklanjati normalni layout |
| Startup | Prvi stvarno vidljivi kadar ostrva od navigacije; odvojiti JS submit, LCP, save read, shader/atlas i compositor prikaz |
| Stabilnost | Nema novih uncaught exceptions, nedostajućih obaveznih resursa, spontanih context loss-a ili funkcionalnih regresija u relevantnom testu |

Ovo su eksterni pragovi i projektni kriterijumi, ne tvrdnje o ostvarenim performansama. Za igru posebno izmeriti ulaz do vizuelnog odgovora, trajanje trke, GPU/teksturnu memoriju i 10-minutni stabilni scenario na ciljnom uređaju gde je relevantan. Poređenje mora imati iste uslove; optimizacija je neprihvatljiva ako uklanja sadržaj, smanjuje funkcionalnost ili pogoršava drugi kritičan tok. Android HONOR/Brave/Chrome test fizičkog uređaja obavezan za odgovarajuće mobilne release gate-ove; desktop emulacija nije zamena.

## 12. SC-A12 — Tri nezavisne provere pre brisanja

1. Statička: sve deklaracije i reference, dinamički generisane klase, akcije, migracije, manifest, asset URL-ovi i testovi.
2. Runtime: relevantni ekrani, interakcije, stanja, rezolucije, reload i migracioni putevi, ne samo trenutno otvoren ekran.
3. Vizuelna i funkcionalna regresija: isti kadar i pixel-diff gde je primenljivo, relevantni testovi i očuvan save. Ako bilo koji dokaz nedostaje — NO-CHANGE. Ne briši po nazivu `v147` ili po jednom profiler događaju.

Postupak po vrsti brisanja (CSS, funkcija, sejv, keš, asset, fajl, workflow, dokument, funkcija igre): [SC-RAD-01 §6](./SC-RAD-01-POSTAVKA-IZMENA-BRISANJE.md#6-brisanje-dokaz-po-vrsti). Projektni presedan (šest `.map-controls` deklaracija) je urađen u drugom buildu; u test1 selektor i dalje postoji ([SC-BRISANJE-3-PROVERE](./SC-BRISANJE-3-PROVERE.md)). Taj rezultat ne odobrava brisanje drugih CSS/JS delova.

## 13. SC-A13 — GameMaker/GML

Aktivni proizvod je HTML/JS PWA i nema GameMaker koda; GML pravila se ne primenjuju i ne unose u web kod (odluka vlasnika 25.11.2026). Ako se ikada radi stvarni GML port, pravila iz revizije 1.0 ovog dokumenta se vraćaju kao zaseban standard.

## 14. SC-A14 — Obavezna QA matrica i release gate

| Gate | Dokaz za prolaz | Blokira |
|---|---|---|
| G0 Identitet | verzija, commit/sha, origin, baseline, rollback | početak patch-a ako ne postoji pouzdan baseline |
| G1 Statički | syntax/build/lint postojeće konfiguracije, diff, SSOT/reference, inventar | review ako postoji greška |
| G2 Funkcionalni | pozitivan/negativan tok, input, stanje, reload, pogođene zavisnosti | prihvatanje patch-a |
| G3 Vizuelni | stvarni Chromium screenshot pre/posle; GIF realnih frejmova za animacije | grafičku izmenu |
| G4 Podaci/PW-01 | staging save/backup, offline/upgrade/reconnect, revision, bez gubitka | release, naročito P0 |
| G5 Performanse | ponovljena A/B/R merenja, isto stanje i oprema, bez regresije | optimizacioni patch |
| G6 Fizički uređaj | Android touch/portrait/landscape, stvarni GPU i offline, relevantan E2E | mobilni release |
| G7 Review | dokaz po stavci, otvoreni rizici, rollback i odobrenje vlasnika | merge/deploy |

Testirati relevantne slučajeve iz centralnog QA registra (ne kopirati ga kao novi registar). P0: gubitak sejva, pogrešan profil, dvostruka transakcija, blokiran boot/offline, sigurnost. P1: osnovne interakcije, grafika, pristupačnost, cloud, mobilna stabilnost. P2: odobrena poboljšanja bez kritične regresije. PASS = stvarno izvršen relevantan test sa dokazom. FAIL = reprodukovana greška. BLOCKED = uslov nedostaje. NIJE TESTIRANO / SIMULIRANO / DELIMIČNO / ODLOŽENO nisu PASS. Stariji PASS nije novi PASS. Ako relevantni P0 ili P1 gate nije prošao, nema odobrenja za produkciju; izolovani kandidat može se predati sa tačnim statusom.

## 15. SC-A15 — Radni protokol i izveštaj (obavezan obrazac)

**PRE RADA**:
Zadatak i granice: …
Potrebni rezultati i kriterijumi: …
Repo/grana/commit/hash/origin: …
Nedostaje: …
Postojeći vlasnik i čitaoci/pisci: …
Način, alat, princip, rizik i rollback: …

**PRE TESTA**: minimalni diff i njegova svrha; postojeće funkcije i negativni slučajevi; dokazi pre izmene; kontrolisani testni profil; spisak gate-ova. Ne izmišljaj pristup, screenshot, terminal, browser, commit, metriku ili izlaz komande.

**POSLE RADA**:

| ID / rezultat | Status | Test i dokaz / blokada |
|---|---|---|
| … | URAĐENO / DELIMIČNO / NIJE URAĐENO | putanja, screenshot/log, očekivano vs. stvarno |

Za svaki test: datum/vreme/zona, ID, verzija/commit, uređaj/OS/browser, renderer/GPU, viewport/DPR, origin i režim mreže, testni saveId/revision, priprema i koraci, očekivano/stvarno, PASS/FAIL/BLOCKED, dokaz, eventualna prijava. Bez tajnih podataka. Zaključak: izmenjeni fajlovi, šta nije dirano, otvoreni rizici i odluka PRIHVATI KANDIDAT / ZADRŽI ZA QA / ROLLBACK / NO-CHANGE. Bez nepotrebnog prepričavanja. Tri projektna prolaza (pre rada, pre testa, pre release-a) nisu automatske izmene igre.

## 16. Provereni projektni izvori i poreklo

- Revizija 1.0: projektni dokument (claude.ai projekat „APP SC 0.8.92-css-unified“), 24.11.2026; tamo navedeni izvori su `snail-city-test` (AGENTS.md, SSOT, PL-01/CSS-01, SC-BRISANJE, PW-01 0.8.90, QA registar, sinteza 24.11.2026, tree `4110a57`) i `test-2` (0.8.92 CSS audit, SW, manifest, tree `3192595`).
- Ovo izdanje: kod `tihidon/test1` `main` `2d66e55`; standardi u [docs/tehnika/standardi](./) ovog repoa (kopije sa navedenim poreklom).

## 17. Aktuelni eksterni tehnički izvori

Preneti iz revizije 1.0 (provereni 24.11.2026). Primenjivati prema postojećem browser/engine target-u; pre novog API-ja proveriti kompatibilnost, ne uvoditi promenu samo zato što je moderna.

- [Google Chrome Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance) — agent mora konsultovati relevantne smernice za konkretan zahvat.
- [MDN WebGL best practices](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices) — GPU resursi, sinhroni pozivi, batching, context i budžet.
- [Chrome forced reflow](https://developer.chrome.com/docs/performance/insights/forced-reflow) — read/write i prag 30 ms.
- [web.dev Core Web Vitals](https://web.dev/articles/vitals) — INP/LCP/CLS i 75. percentil.
- [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/) — primenljiva pristupačnost AA.
- [MDN Service Worker](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers) — lifecycle i offline arhitektura.

**Obavezna primena:** agent mora navesti konkretan izvor i kriterijum koji je primenio. Tehnički savet, automatizovani lint, simulacija i tekstualni game-brief checker nisu dokaz funkcionalnosti. Ako alat nema pristup realnom okruženju, ne sme tvrditi da je implementacija verifikovana.

## Obavezna kontrola posle merge-a

[SC-PMV-01](SC-PMV-01-POST-MERGE-VERIFICATION-STANDARD.md) dopunjava G0–G7 bez njihove zamene. G7 ostaje pre-merge review/odobrenje; po stvarnom merge-u Coordinator mora potvrditi identitet, post-merge CI i relevantne dokaze na ciljnom SHA pre zatvaranja. MERGED—UNVERIFIED nije DONE.

## Zajednička pravila ponašanja i usvajanja znanja

Za svaku sadašnju i buduću ulogu, uključujući direktno pozvan skill, obavezno primeni kanonski [SC-BEH-01, SC-PRO-01 i SC-KG-01](SC-BEH-01-PONASANJE-AGENATA.md). Proaktivnost ne daje nova ovlašćenja; trajno usvajanje zahteva propisani pregled i eksplicitno odobrenje tačnog kandidata. Bez samoodobravanja; D7 i odobrenje vlasnika su odvojeni. Ovo je referenca na postojeća odobrena pravila, ne novi standard ili paralelni registar. SC-INTEGRITY-01 ostaje kandidat prema svom statusu.

## DOC-VER-01 — identitet i istorija verzija

Za sve agente: sačuvaj istorijske zapise i originalne dokaze sa njihovim datumom, commitom/release ID-jem i opsegom; ne prepisuj istorijsku verziju kao aktuelnu. Odvojeno vodi identitet igre/SW, Team paketa, svakog skilla i zasebno instaliranog plugina. Aktuelno stanje dokazuj read-back metapodataka stvarnog izvora; ne pretpostavljaj da sve verzije moraju biti jednake. Aktuelni identitet izdanja i profila vodi [kanonski DOC-003 registar u tihidon/agenti](https://github.com/tihidon/agenti/blob/main/agenti-GPT/docs/README.md#doc-003--aktuelni-agent-team-registar-snapshot-26112026). Ako source nije dostupan, prijavi BLOCKED/UNKNOWN, ne izmišljaj verziju. Read-back/fixture PASS nije behavioral eval niti potvrda interne D7 provere originalnih dokaza. Posle svake odobrene izmene primeni SC-PMV-01; docs-only ne menja runtime/SW. Coordinator prati usklađenost i kriterijume zatvaranja; vlasnik donosi odluku D8.
