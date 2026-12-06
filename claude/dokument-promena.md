# Dokument promena — Snail City test2

## 06.12.2026 — R2 privatni bucket, izvršni prenos i sledeći originalni uvoz

- Baza `59df14cce7b734379dbf54325e8693cb29cadebb` (grana `docs/r2-animation-assets`); main `f348657950fae6b14ee7e3a3e5b4d325ba102090`. Izvršilac ChatGPT uz Coordinator i Cloudflare OAuth MCP. Posle prethodnog 403/10042 i aktivacije vlasnika, R2 API je vratio praznu listu; kreiran `snail-city-assets`, Standard, EEUR, 04:14:18.437Z. Read-back bucket i oba domena: r2.dev isključen, custom domeni prazni. Stvarni scratch PUT/GET 14 B (lokalno SHA-256 `63ae16d213374754d6e81f7b6d4692614fb001a366ae1cda713b4ee6dd8df47f`), ponovni GET naredni turn; sintetički serverski PUT/GET 32.435.147 B, SHA-256 `f9253c05e58bcc4a4a7521be64c9fed4ea2c93fae85358b2ed7fc337cd1f69ec` pre/posle identičan. Ključevi provereni kao odsutni pre upisa, atomski create-only i zaseban razgovor NOT RUN. Široke OAuth dozvole postoje; ograničenje na bucket nije potvrđeno. Oba scratch testa sačuvana bez brisanja. Library: Compact Pilot ZIP 32.435.147 B i Age Fit 0.2 ZIP 39.183.622 B, oba materialize BLOCKED — neautorizovan raw-byte path. Nema uvoza modela, SHA-256 originala, izmišljene veze revizija, runtime izmene ili D7. Stanje indeksa `bucket_verified_transfer_partial`, oba originala pending; svi working/approved/publication pokazivači ostaju null. Ažuriran LAB, postojeći linkovi i opisi statusa; preporučen ručni staging u privatnom Dashboard-u, potom uslovni prenos/QA. Bez merge-a, deploy-a, novog servisa ili novih dozvola. D7 i potvrda celog pilota otvoreni.

## 06.12.2026 — R2 preflight i alternativni OAuth pristup

- Cilj po zahtevu vlasnika: proveriti aktivaciju Cloudflare R2 i nastaviti ka stvarnom binarnom prenosu. Na bazi `364e3f3f01f19a1cfaa9bd38590ddb342f1915ee` potvrđen indeks sa `storage.status = not_verified`, bez radne/prihvaćene/produkcijske revizije. Aktuelna sesija: workspace lista konekcija prazna, pretraga Cloudflare plugina bez rezultata, provera prisustva (bez ispisa vrednosti) Cloudflare/R2/AWS promenljivih i poznatih lokalnih konfiguracija negativna; Wrangler/AWS CLI/rclone nisu instalirani. Nema autentifikovanog odgovora naloga, pa pretplata, bucket i dozvole ostaju BLOCKED, prenos NOT RUN. Zvanični Cloudflare MCP i OpenAI custom MCP dokumenti pročitani; u postojeći LAB dodata OAuth alternativa kao kandidat, sa minimalnim privilegijama i kriterijumom provere binarnog prenosa u radno okruženje/narednu sesiju. Vlasnik mora autorizovati konekciju. Nema instalacije, kreiranja bucketa, plaćanja, tajni, izvršnog prenosa, runtime izmene, merge-a/deploy-a ili D7. Izvršilac: ChatGPT (Coordinator); bez zasebnog izvršioca.

## 06.12.2026 — Dopuna odluke: razvoj animacija u R2, konačna verzija u GitHub test2

- Vlasnik zahteva: kada je sve dogovoreno i prihvaćeno 1/1, konačni upload ide na glavni GitHub izvor odgovarajuće verzije. R2 zadržava razvojne originale, revizije, reference i QA dokaze. Baza `159cc3912fa09bb43374dcf49fde93862dfbe90d` na postojećoj grani `docs/r2-animation-assets`, main `f348657950fae6b14ee7e3a3e5b4d325ba102090`. Dopunjeni postojeći SC-A10.1, SC-DEC-01, ARHITEKTURA-TEST2, AGENTS.md, indeks dokumentacije, LAB README i asset-index.json: kompaktna animacija, očuvanje Master Rig-a i nepromenjenih klipova, originalni Chromium kadrovi, odvojena radna, prihvaćena i potvrđeno integrisana/objavljena revizija, 1/1 identitet konačnih bajtova, prava i zavisnosti, read-back/CI/PMV. Nema drugog standarda, novog gate-a, produkcijske putanje ili renderera. Odluka vlasnika o pravcu je potvrđena; konkretni modeli, integracija, merge i deploy nisu odobreni ovim zadatkom. R2 pristup i originalni ZIP ostaju BLOCKED; nema potvrđenih revizija ili publication. Izvršilac ChatGPT, sekvencijalno primenjeni profili Coordinator 0.5.19, Architecture 0.5.12, Visual Design 0.5.16 i QA Planning 0.5.9; nema nezavisnog izvršioca ni formalnog D7. Dokumentacioni kandidat, bez runtime izmene, novih zavisnosti, tajni ili binarnog upisa. Provera ovog dokumentacionog kandidata je read-back tekstova, JSON i opsega diffa; ne tvrditi test igre ili skladišta na osnovu tih provera.

## 06.12.2026 — Cloudflare R2 pilot skladišta animacija

- Vlasnik odabrao Cloudflare za čitanje, razvoj i čuvanje animacija bez velikih ZIP-ova u Git istoriji. Baza `f348657950fae6b14ee7e3a3e5b4d325ba102090`. Postojeći Character & Beauty LAB README proširen predlogom privatnog bucketa `snail-city-assets`, prefiksima, jednim indeksom verzija i postupkom S3 prenosa sa create-only uslovom i SHA-256 read-back-om. `asset-index.json` vodi samo pending import Age Fit 0.2, nema potvrđenih objekata ni pokazivača na radnu/odobrenu verziju. Pristup GitHub-u potvrđen, R2 konektor/aktivna autentifikacija u radnoj sesiji nisu dostupni, originalni ZIP još nije materijalizovan. BLOCKED za kreiranje bucketa, prenos i potvrdu kontinuiteta u novoj sesiji. Nema tajni, binarnog Git upisa, izmene modela/igre, novih runtime zavisnosti, automatskog brisanja, merge-a/deploy-a ili D7 tvrdnje. Dokumentacioni kandidat za odobreni pilot.

## 06.12.2026 — Klasifikacija animacionih referenci i prvi trenutak mladunčeta

- Vlasnik razvrstao reference 1/3 kao izlazak iz kućice, 2 kao pospanost, 4 kao radost i oduševljenje; traži mladunče koje se izleže, izlazi iz sopstvene kućice, jede ljusku jajeta i malo poraste. Dopuna postojećeg SC-A10.1 i referenca u LAB README, bez menjanja obaveznog redosleda ili faza rasta. Originali 1–4 sačuvani bajt-po-bajt u lokalnom ZIP-u sa identitetima; generisana prva nova proba 05, nije odobrena i ima otvorene međupoze i ostatak ljuske. Nema binarnog repo upisa, izmene runtime-a, riga, funkcijskog registra, ekonomije ili merge-a. Zadržati originalne dokaze i odvojiti umetničku referencu od izvršnog dokaza.

## 06.12.2026 — Obavezni redosled izlaska iz kućice

- Vlasnik izričito zahteva oči koje se izvlače iz vidljive kompaktne glave/tela, a ne neposredno iz kućice; mala crtica osmeha tek posle očiju, pun withdrawal bez vidljivog tela. Neposredan pregled lokalnog MP4 20261206-0102-57.9248211.mp4, SHA-256 010428841b13b8379e8db381bc430b6ea2ccd0d36318292bfdf4834274a98ab5, 12 navedenih vremenskih uzoraka; zapažanja i granice u SC-A10.1, LAB upućuje na isti vlasnički standard. Ne tvrditi pregled svih 535 frejmova niti dokaz potpuno skrivene početne poze iz videa. Korisnik odbacio redosled prethodne generisane ilustracije; 3D korekcija i izvršna provera još nisu urađene. Dokumentacioni diff samo, bez izmene riga, runtime-a, funkcijskog registra i ostalih klipova; video i slike nisu upisani na GitHub. Zadržati postojeći PR #8 do primenljivih provera.

## 06.12.2026 — Vizuelni standard i Master Rig kandidat

- Zahtev vlasnika: usvojiti prikaz Snail Creation Rules kao pravilo kreacije; zajednički animacioni sistem sa individualnim modelima/stanjima. U postojećem SC-A10.1 dopunjena osnovna forma, trajno vezana kućica, ponašanje pri uvlačenju/okretanju, normalna i specijalna koža. Odvojeni tehnički predlog Master Rig i biblioteka animacija, uz LAB referencu; bez paralelnog standarda. Baza 8749e3d93442e850e61bdf99aabfcf092143efd4. Original 1448 × 1086 identifikovan SHA-256 b997b5a10f3f3b48a34c3c8fca1861eb2b5b38b0c4e3fa0dbcc1d21e5104234d; binarni upis otvoren, nema lažnog linka ni tvrdnje o repo upisu. Stvarni rig i animacije nisu implementirani, runtime, save i generisani registar funkcija nepromenjeni. Jedan izvršilac, nije nezavisan D7; ZADRŽI ZA QA za tačan tehnički kandidat. Bez merge-a/deploy-a.

## 06.12.2026 — Faza 3B, semantička kontrola duplikata

- Faza 3C kandidat 568c1026c1d3ad322c3e1da8509e285508885b98: originalni CI 47584118593/job 145875060841 PASS (3/3 struktura, 22/22 Node, SC-FUNC self-test, svi Chromium scenariji). Generisani SC-FUNC test2 indeks upisan iz originalnog CI loga (1562 reda), 220 produkcijskih funkcijskih čvorova, 788 call mesta, 31 LAB čvor. Dve exact-body grupe pregledane kao različiti DOM status/focus vlasnici. U postojećem SC-FUNC-01 uvedena konkretizacija zahteva vlasnika o neprihvatljivosti duplikata; AGENTS, indeks i README upućuju na isti standard. CI prelazi iz review output-a na strogi --check. Završni kandidat zadržati za QA/D8; bez merge/deploy, D7, fizičkog uređaja ili tvrdnje o potpunoj semantičkoj ekvivalenciji.

- Faza 3C prvi inventory run 47583840836: parser/self-test, 3/3 struktura, 22/22 Node PASS; Chromium FAIL zbog pogrešnog selektora #claim-fragments u novom testu. Sačuvan original; ispravljen selektor na stvarni #claim-expedition, oracle isti. AST exact-body pregled pokrenuo dodatno objedinjavanje timed action adaptera u updateGame i bindSnailIntent u snail-select. Dva identična CSS bloka javnih informativnih stranica zamenjena jednim stylesheet-om; tekst stranica nije menjan, dodat završni novi red. Prvi preflight odbio upis zbog postojećeg nedostajućeg newline-a; nije nastao commit. Inventar proširen na root HTML, sve src i LAB izvore i negativne kontrole gate-a. Dokazi na PR #7, bez merge-a.

- Originalni CI kandidata 7130998550af1dd3799ef87aa3183355bf8bec16 i 4b4a096169a31b77ab2db205f83c59847b996e1c PASS, svaki 3/3 struktura, 20/20 Node, svi Chromium scenariji; logovi 47583284615 i 47583522512 sačuvani. D14–D15: zajednički slot/affordability, habitat/Arena akcije, minimalni state-derived DOM setter. Dodat oracle za odbijanje i setter, countdown observer i montirani DOM/CSSOM.
- Faza 3C: vlasnik zahteva spisak funkcija i neprihvatljivost duplikata. Proširen postojeći SC-FUNC generator i pripremljen CI izlaz tačnog inventara; postojeći pinned Acorn dev alati, bez runtime zavisnosti. Prvi generisani izlaz i pregled clone kandidata prethode upisu izvedenog indeksa i strogom gate-u. Nema D7 ili merge-a.

- Vlasnik zahteva detaljnu semantičku kontrolu i status PR #4. Baza main ae47a48cb209ee830bfc915c2b627f190ce2e6b2 (PR #6 spojen, post-merge CI 47582631748 PASS). Izvršilac ChatGPT, Coordinator/Engineering/Architecture/QA sekvencijalno; nezavisni D7 nije izvršen. Postojeći ARHITEKTURA-TEST2 dobija D01–D13, vlasnike, NO-CHANGE i granice; nema nove paralelne dokumentacije. PR #4 konfliktan SVG eksperiment, komentar sa statusom, nije spojen ni zatvoren.
- Kandidati c6ce6ea06b8c51f704103eee80da9f89201596a8 i 19c59cbfaa25bab0b983f3918a57ccc655da1c04, nastavak na istoj grani: objedinjene domenske provere, rokovi, eligibility, rang, proizvodnja, transakcioni put, timeout guard, incremental kolekcija/select, navigation button, CSS tokeni i statusi. Očuvani domain rezultati, save schema 13 i pravila, bez novih biblioteka i test1 koda. Dopunjeni postojeći structure/browser testovi i jedan cross-system test. Originalni CI i ograničenja u razvojnom PR-u; nema merge/deploy ili tvrdnje o formalnom dokazivanju svih klonova.

## 06.12.2026 — Potvrđen F3-01, selektivni prikaz i ugovor kodiranja

- Vlasnik zahteva korekciju postojeće igre i detaljnu dokumentaciju bez duplikata. PR #6 baza `b1b3a1d027a413c7f1da9a24bd85aa87e24bc441`; baseline test-only CI 47581412580/job 145866469669 FAIL iz oba očekivana razloga, original sačuvan; reload kontrola prolazi. U postojećem app renderGame(previous) bira stvarne potrošače, koristi domenski novčanik i ne zadržava paralelno stanje; postojeći FULL pozivi, izložba, tokeni i Arena prešli na selektivni put, trka zadržava scheduleRace. Test F3-01 nije menjan; proširen postojeći observer za nepogođene prikaze pri collectSliz.
- Dopunjen ARHITEKTURA-TEST2 sa konkretnim ugovorom, komentarima, kategorijama rendera i tehnološkom politikom kandidata. SC-CODE/FUNC/REND dobili samo vezu na to mesto, bez dupliranja opštih pravila ili prepisivanja test1 registra. Izvršilac ChatGPT, primenjeni Coordinator/Engineering/Architecture/QA/Rendering, auditor pasivno nad nesenzitivnom predajom; nema nezavisne sesije, tehnička izolacija i D7 nisu potvrđeni. CI kandidata vodi se na PR #6. Bez novog engine-a, biblioteke, test1 koda, promene domena/save formata, merge-a ili deploy-a.

## 06.12.2026 — Mapiranje zavisnosti prikaza, faza 3

- Baza main `655357077fbd0b998b8675288614b97e21d28bc9`, PR #5 spojen, post-merge CI 47580909759 uspešan. Vlasnik traži mapu i procenu refaktora, bez test1 koda. U postojećem ARHITEKTURA-TEST2 upisana mapa stanja, akcija, potrošača, lifecycle-a i predlog nove koordinacije prikaza. F3-01: enterExhibition ne osvežava level zavisne shop/habitat kontrole; dodat unapred definisan Chromium scenario na neizmenjenom runtime-u, pre korekcije. D7 i izolacija auditora nisu potvrđeni; uloge primenjene sekvencijalno. Bez merge/deploy ili nove biblioteke. Rešenje i ishodi u novom PR-u.

## 06.12.2026 — Druga faza životnog ciklusa vremenskih prikaza

- Zahtev vlasnika: nastavak migracije i defanzivni pregled. Baza PR #5 `2c5e725fc8e4df7c89d3bb38b355bb7c80746242`; izvršilac ChatGPT, auditor pasivan pregled dostavljenih izvoda; QA/Engineering sekvencijalno, ne nezavisna sesija. U app i ui/space razdvojeni periodični prikazi prema vidljivosti, postojeći domen i sat nepromenjeni; test proširen scenarijem skrivenih ekrana i povratka. Bez test1 koda, novih zavisnosti, promene renderGame() koordinacije ili merge-a. D7 i izvršna izolacija auditora nepotvrđeni; CI status i nalaz evidentirati u PR #5.

## 05.12.2026 — Prva izvršna faza kontrolisanih prikaza

- Zahtev vlasnika: započeti postepenu migraciju test2, odmah kontrolisati interval staništa i suvišne upise kartica; bez koda iz test1, bez novih biblioteka. Baza kandidata PR #5 `cd222618deb1441fb6ccdf208f0f7aac72783a79`, main `9fdee73719e356c245dc1d8f8884e295e1ceb9bb`. Izvršilac ChatGPT, sekvencijalno primenjeni stručni profili; nezavisna D7 nije izvršena.
- Menjani postojeći app, navigation, collection i shop: jedan kontrolisan interval rezervoara, sinhronizacija pri otvaranju i povratku, nepromenjene kartice/lista ostaju netaknute. Nema izmene domena, cena, rokova, save formata, borbe, trke, renderGame poziva ili grafičkog backenda. Dopunjen postojeći browser_smoke sa kontrolama. Rezultati CI i dodatne provere vode se na PR #5; lokalni Git checkout blokiran DNS-om. Bez merge/deploy dok se ne potvrde relevantni dokazi. [Issue #1](https://github.com/tihidon/test2/issues/1).

## 05.12.2026 — Kontrolisani pozivi prikaza / preventivna provera

- Vlasnik zahteva obavezna pravila ko/kada/zašto poziva prikaz, uključivanje borbe, specijalizaciju renderGame() kasnije i proveru postojećeg koda. Baza `9fdee73719e356c245dc1d8f8884e295e1ceb9bb`. Izvršilac ChatGPT primenjuje profile Architecture, Rendering, Engineering, Chromium QA i Coordinator sekvencijalno; nema nezavisne predaje.
- Dopunjen postojeći ARHITEKTURA-TEST2 kao kandidat, bez izmene izvršnog koda ili novog standarda. Audit app/ui/game, očuvati postojeće odvojene pozive Arene i trke i zaštite prikaza. Izolovani Chromium 144.0.7559.96, originalni collection/snail-select blobovi potvrđeni: isti niz tri puža 3 uklanjanja + 3 dodavanja u kolekciji, 0 mutacija izbora; promenjeni niz pozitivna kontrola, bez pageerror. Sirovi dokaz i skripta predati vlasniku. Git checkout DNS BLOCKED; puna igra, performanse, fizički uređaj i D7 NOT RUN. Tajmer rezervoara rizik lifecycle-a, ne potvrđeno dupliranje. [Issue #1](https://github.com/tihidon/test2/issues/1). Kandidat za pregled, bez merge/deploy.

## 05.12.2026 — Evolutivna anatomija i lokalni video pregled

- Vlasnik zahteva pripremu dizajna za buduće ruke od prve kreacije, uz sliku astronauta u referencama; jedan par očnih pipaka bez donjeg para. SC-A10.1 dopunjen; LAB README upućuje na isti izvor. Slika vlasnika kao dokumentacioni WebP 800×731, blob `f347991dc436194d8e466283ed654696618b8de1`; nije produkcijski asset. Uslovi i vreme evolucije otvoreni, bez novih pravila igre.
- Dostavljeni MP4 57,728 s: OpenCV, 20 pregledanih kadrova na 3 s, opažanja i granice u standardu; ne tvrditi da su svi frejmovi ili sva tri ranija YouTube izvora pregledani. Video nije uvezen u repo. Bez izmene izvršnog LAB-a, ekonomije ili produkcije. D7 NOT RUN. Izvršilac ChatGPT. [PR #3](https://github.com/tihidon/test2/pull/3).

## 05.12.2026 — Referentna priprema pre kreacije puževa

- Dopuna vlasnika: steći celovitu sliku o puževima pre izrade; reference nisu obavezni elementi dizajna. SC-A10.1 proširen postupkom istraživanja i tri dostavljena video-linka. Otvaranje sva tri YouTube URL-a i pretraga po ID-u nisu vratili sadržaj; neposredni pregled BLOCKED. Dodatni stručni izvor McKee i dr. (2013) potvrđuje varijacije načina puzanja prema podlozi kod Cornu aspersum. Bez izmene LAB koda, kataloga ili ekonomije. Izvršilac ChatGPT; D7 NOT RUN. PR #3.

## 05.12.2026 — Prirodno kretanje, dodir i raznolikost vrsta

- Zahtev vlasnika: bez puzanja unazad, skupljanje na dodir, referentni video u dokumentu; obuhvatiti velike, lepe i otrovne puževe.
- SC-A10.1 dopunjen video/naučnim/muzejskim referencama i kriterijumima, LAB README upućuje na isti izvor. Izvršilac ChatGPT. Pregledani dostupni opisi videa i stručni izvori; direktan pregled frejmova nije izvršen. Statički utvrđeni crawl sinus i stage click → greet u blobu `6db85af6cb37a69333b2d7b7e50ddfcc914cbab2`. Bez izmene HTML-a ili produkcijskog koda, bez novih vrsta i pravila. Korekcija animacija i QA ostaju otvoreni. D7 NOT RUN. [PR #3](https://github.com/tihidon/test2/pull/3), [Issue #1](https://github.com/tihidon/test2/issues/1).

## 05.12.2026 — LAB 0.2 / rast i uzgoj

- Zahtev vlasnika: ažurirati standard i LAB; klasa vidljiva od mladunčeta, specijalizacija tek od mladog puža; igrač bira roditelje, bez udvaranja; ideje postepeno. Vlasnik odobrio merge u ovom opsegu, odvojeno od QA gate-ova.
- Baza kandidata PR #3: `49735a0a839f320f3f2ca89b033ee99feefb5502`; main `3ec3c53560499a0b832be0a5de095ec601f640d2`. Izvršilac: ChatGPT (dizajn, implementacija, lokalni QA i GitHub); nezavisna delegacija/D7 nisu izvršeni.
- SC-A10.1 dopunjen, indeks i LAB README usklađeni; postojeći `lab/character-beauty/index.html` proširen na 0.2. Devet razvojnih prikaza, oznake klase, postepena vizuelna specijalizacija, rast, uporedni prikaz, ručni izbor roditelja i probni tok jajeta/izleganja. Recept iz test2: Plamenko + Kapljica → Parko. Za druge vrste preview egg nije recept. Bez izmene src/, glavnog index.html, save-a, ekonomije, verzije igre, CI ili deploy konfiguracije.
- Dokaz: HTML blob `6db85af6cb37a69333b2d7b7e50ddfcc914cbab2`, SHA-256 `ed3db7ddfa416d30ec163c7102365cc670d4663618a03a36691a26b0cc9152c7`; Chromium 144.0.7559.96, Playwright set_content. Lokalni test: svih devet razvojnih stanja, class marks i gate specijalne akcije, tri uporedne slike po vrsti, egg/hatch/grow, negativne kontrole praznih/istih roditelja i prevremenih radnji, skip/reduced motion, orijentacije, bez pageerror. Stvarni frejmovi/GIF predati vlasniku. Normalna navigacija, fizički uređaj, produkcijska igra, merenje, blind test klase, D7 nisu potvrđeni. Raniji dokaz 0.1 ostaje istorija; bez tvrdnje o release-u.
- Veza: [Issue #1](https://github.com/tihidon/test2/issues/1), [PR #3](https://github.com/tihidon/test2/pull/3). QA i merge status proveravaju se na tačnom kandidatu.


## 05.12.2026 — Character & Beauty LAB 0.1 / standard kreacije puževa

- Zahtev vlasnika: dopuniti standard kreacije; dizajner učestvuje u praktičnom LAB-u; razvijati postepeno, bez kazni za zanemarivanje i bez masovne implementacije ideja.
- Baza: `3ec3c53560499a0b832be0a5de095ec601f640d2`. Jedan izvršilac (ChatGPT, uloge dizajna, koordinacije, implementacije i lokalnog QA); nezavisni agenti i D7 nisu izvršeni.
- Promene: SC-A10.1 kao kandidat u postojećem standardu, indeks, izolovani `lab/character-beauty/index.html` i uputstvo. Nema izmene `src/`, glavnog `index.html`, ekonomije, formata sejva, verzije igre, CI ili deploy konfiguracije.
- Dokaz: lokalno izvršenje istog HTML-a (Git blob `f1b4ae1267c383c9e817b8ef810717680fcbd18d`, SHA-256 `4783a8831dcec9ec60a03f4b924455e5fb228f0cc1ba68662f05a9103623eb74`) u Chromiumu 144.0.7559.96, preko Playwright set_content. Direktna navigacija file/localhost blokirana okruženjem. Potvrđen izbor tri lika, 24 stanja dugmadi, pozdrav na dodir, statična poza, završno stanje izleganja u smanjenom kretanju, zoom, kontrola brzine i CSS širina na 390×844 i 844×390, bez pageerror u izvršenom scenariju. Snimci 1280×820, emulirane orijentacije i tri GIF-a po 22 stvarna frejma sačuvani u predaji vlasniku. Nema merenja performansi, fizičkog telefona, punog gameplay QA ili potvrde normalne navigacije. Finalni dizajn i potpuno razlikovana izleganja ostaju otvoreni.
- Veza: [Issue #1](https://github.com/tihidon/test2/issues/1). Kandidat za pregled; bez merge/release/deploy odobrenja.


## 05.12.2026 — kandidat za usklađivanje dokumentacije test2

- Zahtev vlasnika: kompletna dokumentacija usklađena sa stvarnom arhitekturom, formatom i pravilima nove igre.
- Baza: `f374b733baf1196102bf7c5c8487ac3066f787e9`; izvršilac: ChatGPT, koordinator/tehnički pregled; nezavisna delegacija nije izvršena.
- Opseg: README, AGENTS, indeks, arhitektura, pravila, alati i ovaj dnevnik. Stari normativni tekstovi i istorijski dokazi očuvani; primenljivost razgraničena u indeksu. Bez izmene runtime-a, testova, formata sejva ili verzije.
- Dokaz: GitHub API čitanje stabla, pregled izvora i CI konfiguracije. Postojeći baseline CI success, ne novo izvršenje. Kandidat čeka read-back, CI i odluku vlasnika; D7 NOT RUN.
- Veza: [Issue #1](https://github.com/tihidon/test2/issues/1). Ograničenja: nije pojedinačno sadržajno proveren svaki nasleđeni standard/reference/skill; nije izvršena igra u Chromiumu.

## Istorija test1 — sačuvani unosi

Svi unosi ispod do prvog novog test2 unosa pripadaju starom projektu i njihovim navedenim revizijama. Ne predstavljaju sadašnji test2 runtime ili QA.

Last updated: 2026-11-25 04:00 PM CET

Svaka promena u igri ili u build/deploy pipeline-u upisuje se ovde u istom PR-u.
Format unosa: verzija · oblast · fajl · mesto · stara vrednost · nova vrednost · razlog.

## Unosi

### PR #2 — `fix/netlify-webmanifest-content-type` (commit `b0aa3b4`, merge `2d66e55`)
- **Verzija:** 0.8.92-css-unified-p1-r2
- **Oblast:** PWA / offline keš / Netlify headers
- **Fajl:** `sw.js`, `_headers` (novi)
- **Mesto:** `CACHE_NAME` (sw.js, konstanta na vrhu); ceo fajl `_headers`
- **Stara vrednost:** `snail-city-shell-0.8.92-css-unified-p1-r1`; `_headers` nije postojao, manifest je išao bez JSON MIME-a
- **Nova vrednost:** `snail-city-shell-0.8.92-css-unified-p1-r2`; `_headers` šalje `Content-Type: application/manifest+json` za `/manifest.webmanifest` i `no-cache` za `sw.js`, `index.html`, `/`
- **Razlog:** SW install je padao na `sw.js:40` zbog MIME provere manifesta; keš r2 forsira ponovnu instalaciju.

### PR #6 — `fix/rk1-reduce-motion` (commit `c7feb6c`)
- **Verzija:** 0.8.92-css-unified-p2
- **Oblast:** render / pristupačnost (reduced motion)
- **Fajl:** izvorni kod igre (render sloj)
- **Mesto:** provera `prefers-reduced-motion`
- **Stara vrednost:** dva `MediaQueryList` objekta
- **Nova vrednost:** jedan `MediaQueryList` objekat
- **Razlog:** N02 iz revizije; smanjuje broj listenera.
- **SW keš:** `…p1-r2` → `…p2-r2`

### PR #8 — `fix/rk2-na-main` (commit `01265f9`)
- **Oblast:** render (commit)
- **Mesto:** `commit()` funkcija
- **Stara vrednost:** direktan poziv vremena
- **Nova vrednost:** `commit()` koristi `nowBound()`
- **Razlog:** N01 iz revizije (ograničavanje vremena u renderu).

### PR #12 — `chore/netlify-whitelist-build` (commit `1ec97af`)
- **Oblast:** deploy (Netlify)
- **Fajl:** `netlify.toml`
- **Mesto:** `[build] command`
- **Nova vrednost:** `cp` lista samo za javne fajlove: `index.html sw.js manifest.webmanifest _headers privacy.html delete-account.html` + `cp -r img`
- **Razlog:** `docs/`, `tools/`, `test/`, `.git` ne smeju da se objave.

### PR #13 — `source/0.8.92-extract-from-stable` (commit `80cafac`, merge `5b4b030`)
- **Verzija:** 0.8.92-css-unified-p3
- **Oblast:** build / izvorni kod
- **Fajl:** `index.html` (build), `src/**`, `tools/split.py`, `tools/build.py`, `tools/test_roundtrip.py`, `reference/index-p3-main.html`, `README.md`, `.gitignore`
- **Mesto:** ceo build; `sw.js` `CACHE_NAME`
- **Stara vrednost:** `…p2-r2` (sw.js)
- **Nova vrednost:** `…p3-r2` (sw.js); `index.html` sha256 `594026b9ffab62ceb8dbbfa181c887edea3f903ff84a27151a2330fb978dc58a`
- **Razlog:** izvorni kod je izdvojen iz single-file builda; round-trip (split → build) daje bajt-identičan `index.html` (test PASS).
- **Napomena:** `index.html` je isti kao p3 build na deploy-u. Bez promene logike igre.

### Refaktor `drawIllustratedMap` — build p4 (ovaj PR)
- **Verzija:** 0.8.92-css-unified-p3 → 0.8.92-css-unified-p4
- **Oblast:** render (ilustrovana mapa, vodeni shader)
- **Fajl i mesto:** `src/js/block-21.js` — `drawIllustratedMap` (potpis) i poziv u `paintMap`; `src/js/block-00.js` — build tag u `#sc-startup-trace`; `src/js/block-21.js` — `VERSION`; `sw.js` — `CACHE_NAME`
- **Stara vrednost:** `drawIllustratedMap(x,y,w,h,animateWater=true)` (5 parametara); `build:'…-p3'`; `VERSION='…-p3'`; `CACHE_NAME '…-p3-r2'`
- **Nova vrednost:** `drawIllustratedMap({x,y,w,h},animateWater=true)` (2 parametra), telo nepromenjeno; poziv u `paintMap`: `drawIllustratedMap({x:view.x,y:view.y,w:view.sizeX,h:view.sizeY},animateWater)`; build/VERSION `…-p4`; `CACHE_NAME '…-p4-r2'`
- **Razlog:** `sc_code_metrics.py` ratchet vs baseline p1 davao FAIL (`functionsOver4Params` 25 → 26). Jedini poziv je u `paintMap`, pa je promena lokalna.
- **Provera:** `tools/build.py` + `tools/test_roundtrip.py` PASS; ratchet PASS (25 = baseline). Nije testirano na uređaju: **NIJE TESTIRANO** u igri i na telefonu.
- **Napomena:** `SC_PWA_STATUS.version` (`0.8.92`) i `<title>` (`Snail City 0.8.92`) nisu menjani, jer nose baznu verziju bez p-sufiksa, kao i pre.

### Uklanjanje neiskorišćene slike `island-map.webp` — build p5 (ovaj PR)
- **Verzija:** 0.8.92-css-unified-p4 → 0.8.92-css-unified-p5
- **Oblast:** assets (paket slika, `asset-secondary`)
- **Fajl i mesto:** `src/data/block-09.json` — ključ `island-map.webp` (poslednji u objektu); `index.html` — `asset-secondary` (rezultat builda); `src/js/block-00.js` — `build` tag u `#sc-startup-trace`; `src/js/block-21.js` — `VERSION`; `sw.js` — `CACHE_NAME`
- **Stara vrednost:** `island-map.webp` (480×482, RGBA, 97 KB base64) u `asset-secondary`; `…-p4` u build tagu, VERSION i CACHE
- **Nova vrednost:** ključ uklonjen; `…-p5` u build tagu, VERSION i CACHE (`snail-city-shell-0.8.92-css-unified-p5-r2`)
- **Razlog:** provereno pretragom repoa: `island-map` se ne čita ni iz jednog JS fajla (`assetGroup`/`imagePath` ga nikad ne traže). Ostrvo na ekranu dolazi iz `src/data/block-05.b64` (1448×1086, RGB), ne iz ovog fajla.
- **Provera:** `tools/build.py` izlaz u korenu razlikuje se od `HEAD` tačno za uklonjeni ključ i p4→p5; `node --check` glavnog inline skripta PASS.
- **Napomena:** ovo ne menja izgled ostrva. Nebo unutar kutije ostrva potiče iz `block-05.b64` i ostaje otvoreno (vidi „Otvoreno“).

### Providno ostrvo + animirana fontana — build p6 (PR #18, spojen)
- **Verzija:** 0.8.92-css-unified-p5 → 0.8.92-css-unified-p6
- **Oblast:** render (WebGL ostrvo, fontana, shader), assets
- **Fajl i mesto:**
  - `src/data/block-05.b64` — ostrvo: RGBA webp 1448×1086, alfa normalizovana (253→255), bez fontane i bez neba (ceo blok zamenjen)
  - `src/data/block-22.b64` (NOVO) — fontana: RGBA webp 512×512 (izvor 1254×1254, bez pozadine), blok `<script type="text/plain" id="illustrated-fountain-webp">`
  - `src/html/index.template.html` — marker `<!--SC-INLINE 22-->` odmah posle `05`
  - `src/html/blocks.json` — novi unos `22`, sha256 za `05` i `22`
  - `src/js/block-21.js` — `shader main()` (`fountain`/`falling` uv konstante uklonjene, voda se bira bojom); `preloadIllustratedMap` (učitava fontanu); `uploadIllustratedMap` + novi `uploadMapTexture` (jedan helper za ostrvo i fontanu); `drawIllustratedMap` (ostrvo bez vode, pa fontana kao zaseban animirani sprite; 2D fallback crta i fontanu); `webglcontextlost`/restore (`fountainTexture=null`); `getStats` (`illustratedMapBytes` uključuje fontanu)
  - `src/js/block-00.js`, `src/js/block-21.js` (VERSION), `sw.js` (CACHE_NAME), `index.html` (regenerisan iz `dist`)
- **Stara vrednost:** ostrvo sa ugrađenom fontanom i nebom (RGB, 1448×1086, 411 KB base64); animacija vode preko fiksnih uv regiona `pool`(0.708,0.639) i `fall` (vodopadi) u shader-u; `…-p5`
- **Nova vrednost:** ostrvo providno (~386 KB webp, 514 KB base64); fontana sprite 240×240 u koordinatama ostrva, centar x=0.6975..0.8630, y=0.5820..0.8029 (normalizovano 1448×1086); animacija bojom (turkiz voda: ripple + sjaj); ostali delovi fontane (lotos, listovi, kamen) se blago ljuljaju; `…-p6`
- **Razlog:** odluka korisnika: providno ostrvo bez dvostrukog neba (opcija 1) i animacija cele fontane sa zamenom stare (1 sve, 2 ok). Fiksne uv konstante vezivale su animaciju za jedan raspored ostrva; boja to čini nezavisnim od pozicije.
- **Provera:**
  - `tools/build.py` → `dist/index.html`; root `index.html` = kopija; blokovi `05` i `22` u build-u identični fajlovima (base64 poređenje).
  - `node --check` za `block-21.js` i `block-00.js`: PASS.
  - Headless Chrome (Playwright, SwiftShader WebGL): stranica se učitava, canvas sa WebGL-om, nema JS grešaka; jedina 404 je `favicon.ico` (postojala i ranije).
  - Dva snimka u razmaku 700 ms: razlika samo u kvadratu 171×171 px na mestu fontane; ostrvo i ostale zgrade nepromenjeni.
  - Vizuelno: ostrvo bez kutije neba, fontana bez ostataka stare fontane.
  - `tools/test_roundtrip.py` NIJE pokrenut (poznata opasnost: prepisuje `src/` iz reference).
- **Napomena:** `funkcije-i-animacije.md` ne postoji u repou; animacija je opisana u ovom unosu. Ratchet (`sc_code_metrics`) nije pronađen u repou, pa nije pokrenut.

### Vidljivost animacije fontane — build p7 (PR #19, spojen)
- **Verzija:** 0.8.92-css-unified-p6 → 0.8.92-css-unified-p7
- **Oblast:** render (shader fontane)
- **Fajl i mesto:** `src/js/block-21.js` — `shader main()`: amplitude pomeraja (`poolWave`, vertikalni talas, ljuljanje listova) i `highlight`; `src/js/block-00.js`, `sw.js`, `index.html`
- **Stara vrednost:** pomeraj 0.00088 / 0.00078 / 0.00090 / 0.00070 uv, sjaj 0.045+0.055·farView
- **Nova vrednost:** pomeraj 0.0060 / 0.0050 / 0.0060 / 0.0040 uv, sjaj 0.10+0.08·farView (oko 1–1,5 px na ekranu)
- **Razlog:** posle merge-a p6 animacija nije bila vidljiva. Pomeraji su bili podešeni za ostrvo od 1448 px, a fontana se na ekranu crta na oko 240 px, pa je pomeraj bio oko 0,2 px.
- **Provera:** headless Chrome, 4 kadra u razmacima od 400 ms. Srednja razlika u kvadratu fontane 11–16 od 255 (pre ~1–2). Ostrvo van kvadrata ~2,9.

### Samo voda se pomera, zidovi fiksni — build p8 (PR #20, spojen `2e5081f`)
- **Verzija:** 0.8.92-css-unified-p7 → 0.8.92-css-unified-p8
- **Oblast:** render (shader fontane)
- **Fajl i mesto:** `src/js/block-21.js` — `shader main()`: uklonjeno ljuljanje ne-vodenih piksela (zidovi, kamen, listovi, lotos); pomeraj i sjaj samo na `blue` maski; `src/js/block-00.js`, `sw.js`, `index.html`
- **Stara vrednost:** ceo sprite se pomerao (zidovi su "plivali" sa vodom), p7
- **Nova vrednost:** pomera se samo voda (`blue`), p8
- **Razlog:** korisnik: zidovi fontane moraju biti fiksni, a voda treba da osciluje.
- **Provera:** headless Chrome, 3 kadra po 400 ms: 90% piksela fontane se ne menja između kadrova (p90 = 0), voda oscilira.
- **Napomena:** lotos i listovi sada stoje (ranije "sve"). Ako ih želimo da ljuljaju, dodaje se zelena maska sa malim pomerajem.

### Osvežavanje vode 8 → 4 fps — build p9 (PR #21, spojen `4fd3976`)
- **Verzija:** 0.8.92-css-unified-p8 → 0.8.92-css-unified-p9
- **Oblast:** render (petlja vode)
- **Fajl i mesto:** `src/js/block-21.js` — `loop()`, uslov `waterActive` (interval osvežavanja)
- **Stara vrednost:** 125 ms (8 fps); svaki tik postavlja `dirty=true` i ceo grad se ponovo iscrtava
- **Nova vrednost:** 250 ms (4 fps)
- **Razlog:** procena troška: animacija fontane je jeftina, ali ceo grad se iscrtava svakih 125 ms dok je otvoren grad. Na slabijem telefonu to je najveći trošak baterije i zagrevanja. Odluka korisnika: 4 fps.
- **Provera:** `node --check` PASS. Vizuelni efekat na telefonu: NIJE TESTIRANO.

### Kontrast vrednosti u dijagnostici, obe teme — build p10 (PR #22, na čekanju)
- **Verzija:** 0.8.92-css-unified-p9 → 0.8.92-css-unified-p10
- **Oblast:** UI (CSS, ekran Analitika / Dijagnostika)
- **Fajl i mesto:** `src/css/block-02.css` — pravilo `.summary-grid strong` (pločice sa vrednostima)
- **Stara vrednost:** vrednosti nasleđuju boju panela; u toploj temi `#573a22` (tamnosmeđa) na pločici `#34287b`, kontrast oko 1.4:1
- **Nova vrednost:** `color: var(--fg)` (`#f1ecff`) za obe teme, eksplicitno
- **Razlog:** vrednosti u pločicama nisu čitljive; zahtev korisnika: promena za obe teme. Naslovi, opisi i tekst izvan pločica ostaju isti.
- **Provera:** build prolazi; u `dist/index.html` jedno pravilo `.summary-grid strong`. Kontrast izračunat (WCAG): toplo staro 1.17:1 → novo 10.48:1 na `#34287b`, 8.54:1 na `#4d308e`. Vizuelno u pregledaču i na telefonu: NIJE TESTIRANO.

## Odluke
- Ratchet baseline se ne podiže; refaktor je izabran umesto ažuriranja baseline-a (SC-CODE-01: baseline se ne podiže da bi prošla nova funkcionalnost).
- 0.8.90 PW-01 ostaje zvanična stabilna referenca (`docs/SC-PL-01`). p3 je kandidat do završenog QA na fizičkom HONOR uređaju.
- Netlify publish ide samo iz bele liste (PR #12).
- Ostrvo: providna verzija (izrez korisnika) umesto kutije neba; fontana je zaseban sprite, a animacija cele fontane (voda, lotos, listovi) se radi bojom i blagim ljuljanjem (p6).
- Fontana (p8): zidovi fontane su fiksni; pomera se samo voda. Korisnik je odbacio varijantu u kojoj se cela okrugla forma talasa.
- Osvežavanje vode u gradu: 4 fps (250 ms), odobrio korisnik (p9). Tačan trošak baterije se meri na telefonu.
- Dijagnostika (p10): vrednosti u pločicama su bele (`var(--fg)`) u obe teme; naslovi i opisi ostaju kakvi jesu.

## Otvoreno
- Dijagnostika (p10): vizuelna provera vrednosti u tamnoj i toploj temi na telefonu.
- QA na HONOR telefonu, koraci 3–8: prodavnica (ponovljena merenja vs v0.8.90), jaja/inkubator, kartice i modali, portret/landscape, trka i povratak, sejv posle reload-a.
- Merenje `firstIslandFrameMs`: prijavljeno 2788,9 ms ranije, trace sa telefona 940 ms. Nisu sigurno isti uslovi; treba ponovljeno merenje.
- Vizuelno na deploy-u: ostrvo odsečeno sa leve i desne strane na 360 px; natpisi zgrada (`Razbijač vremena`, `Inkubator`) ispod desnih dugmadi; verzija prekrivena pilulom `Local`.
- Supabase CDN nije keširan (sync radi samo online, po dizajnu); blok `SC_LEGACY_CLOUD` i dalje postoji sa drugim project ref-om.
- Bot za 90 dana (`tools/bot-p3.js`): čeka odgovor o grani i definiciji „max“ valuta. Trenutni `tools/bot.js` ne radi na p3.
- p6 nije testiran na telefonu (HONOR): vizuelno ostrvo i fontana, animacija u trci/povratku, memorija posle više otvaranja ekrana.
- Ljuljanje lotosa i listova je estetska odluka: proveriti na telefonu da nije previše.
- Baterija i zagrevanje na 4 fps (p9): nije izmereno na telefonu.
- Memorija teksture: fontana 512² (~1 MB) i ostrvo 1448×1086 RGBA (~6 MB) na GPU; nije proverena na HONOR-u.

### SC-TEAM-004 — infrastructure strategy pivot (26.11.2026)
- Oblast: agent procedure / QA; no game version or runtime/deploy change.
- Fajlovi: SC-DEBUG-01, AGENTS.md, Engineering/Architecture SKILL.md, docs/README.md.
- Razlog: repeated unchanged DNS failures during overnight work; API tree access confirmed separately at `8ed4417a6d2e423800a88436b4465a7a28f1dcab`.
- Nova vrednost: canonical alternate-path procedure, evidence limits and NS01 initial oracle. CI and independent D7 pending; no gameplay fix counted.


### QA-001 — SC-PMV-01 (kandidat, 26.11.2026)
- **Verzija:** igra/SW nepromenjeni; ChatGPT Coordinator 0.5.1 (zasebno izdanje).
- **Oblast:** CI / QA / dokumentacija.
- **Fajl:** .github/workflows/engineering-gates.yml i povezani kanonski standardi.
- **Stara vrednost:** pull_request i workflow_dispatch; nema automatskog main push; bez eksplicitne checkout provere.
- **Nova vrednost:** push main uz postojeće jobove, HEAD == GITHUB_SHA, push baseline event.before i ancestry validacija; PR i manualni/frozen baseline očuvani.
- **Razlog:** QA-001, PR #41 merged bez potvrđenog post-merge CI. QA-DEF-01–04 popravljeni u zasebnom pluginu, 28 lokalnih fixture testova PASS. CI kandidata i D7 čekaju stvarne dokaze. Bez runtime, SW ili Netlify izmena.


### QA-002 — save oracle (kandidat, 26.11.2026)
- **Verzija:** igra/SW nepromenjeni.
- **Oblast:** QA test tooling, IndexedDB.
- **Fajl/funkcije:** tools/qa/functional_contract.py (egg_kinds, snapshot, unchanged_inventory, purchase; durable inherits), test_functional_contract.py.
- **Staro:** ID-only egg comparison; purchase omitted profile and built invariants.
- **Novo:** ID/kind pairs, strict integer kind, duplicate rejection, unchanged existing egg kind/profile/building. Preserved time/revision flexibility.
- **Dokaz:** baseline four false accepts of eight synthetic controls; candidate 28 local fixture methods PASS. Real Chromium CI and independent review pending. No game/SW/balance or production save changes.


### QA-003 — PW-DEF-01 reproduction candidate (26.11.2026)
- **Version:** game/SW unchanged.
- **Scope:** diagnostic QA and CI only; tools/qa/pwa_migration_diagnostic.py, engineering-gates.yml, SC-DEBUG-01.
- **Old:** no real Chromium cache migration diagnostic; Node VM reproduced conditional same-name cache loss.
- **New:** exact-SW synthetic origin test, real transport cut, cache bytes/IDB controls, explicit DEFECT_REPRODUCED status, artifacts. No product acceptance claim; real CI pending.

### Chrome DevTools MCP — P0 candidate (26.11.2026)
- Oblast: agent tooling, no game version/runtime/deploy change.
- Nova vrednost: pinned 1.14.0 isolated localhost config, synthetic MCP+Chrome smoke and separate private evidence workflow; SC-CLI-01, SC-QA-02 and AGENTS linked.
- Razlog: function-level and memory diagnostics; existing gameplay QA unchanged.
- CI, actual host activation and D7 pending; no game fix counted.

### Chrome DevTools MCP — memory capability correction (26.11.2026)
- Prior run 45796898865: FAIL, missing compare_heapsnapshots after MCP initialization. PR #48 was merged despite failed dedicated test; PMV not established.
- Candidate: enable documented --memory-debugging; preserve same smoke assertions. No game/runtime/build/deploy change. CI and D7 pending.

### MCP page identity correction (26.11.2026)
- Run 45798347841 FAIL after successful tool discovery, exact page ID oracle not satisfied. Tagged source shows title (url) format. Candidate parser accepts exact titled/bare URLs, rejects duplicates and wrong URL; four fixture tests; unchanged DOM marker. No game changes. CI/D7/PMV pending.

### QA-003 — PW-DEF-01 correction (draft, 26.11.2026)
- **Version:** candidate full build 0.8.92-css-unified-p11, cache p11-r1; family 0.8.92 unchanged. Root artifact remains p10 due connector transport failure; do not merge.
- **Scope:** existing SW install handler, two build identity anchors, manifest digests, CI cache revision gate and regression. No game economy/logic/save change.
- **Evidence:** Node VM 5/5 PASS; actual Chromium regression pending. Root build/publish gate remains mandatory, D7 and PMV pending.

- Integration follow-up: preserve latest main MCP changes and P11 candidate. Root HTML remains P10; build and release blocked until generated P11 root is committed and CI passes.


### P0 recovery after PR #49 (26.11.2026)
- Merged commit `9b5658db2bde10b2c1a938212429d4a26eb55f6d`: source P11, root HTML P10; post-merge tooling run [45807116303](https://github.com/tihidon/test1/actions/runs/45807116303) failed build/publish equality. Expected P11 SHA-256 `492d9de51360b6b2d16217dc6b93440b759161bfbbcbc63dab2c3416f590823a` from independent CI assembly.
- Corrective candidate: regenerate root HTML using existing Python build, verify exact digest and existing build gate. Advance CACHE_NAME to `snail-city-shell-0.8.92-css-unified-p11-r2` because r1 may contain old HTML. Retain existing collision guard, all game sources, family labels (title/status/SW comment 0.8.92), no save/economy changes. No Netlify configuration change. Actual deployed origin/ID unknown; no release claim.
- Candidate PR and CI required; D7 and post-merge PMV pending. Revert candidate only under owner approval; never delete player data or manually clear caches.

Recovery evidence: [run 45808612656](https://github.com/tihidon/test1/actions/runs/45808612656), job 139870295474, generated commit `bcd3c6e658f1684649fb26dabcca7c0fb8a0cdd5`, HTML blob `f730698c8251c30c91d798ea816986a91e189a01`, SHA-256 `492d9de51360b6b2d16217dc6b93440b759161bfbbcbc63dab2c3416f590823a`, 7606179 bytes, independent assembly/syntax and root equality PASS. Temporary write-enabled recovery workflow removed before PR. Full PR CI, D7 and exact-SHA PMV remain pending. No deploy claim.

## P0 publish identity gate candidate (26.11.2026)

Incident: PR #49 merged source P11 with P10 root; [push CI 45807116303](https://github.com/tihidon/test1/actions/runs/45807116303) failed exact equality. PR #53 repaired the artifact and advanced cache to P11-r2. [Push CI 45811647016](https://github.com/tihidon/test1/actions/runs/45811647016) on `73a58e45a996ca1f3fb48f4af9befa785a8e0be4`: both jobs succeeded, P11 SHA-256 `492d9de51360b6b2d16217dc6b93440b759161bfbbcbc63dab2c3416f590823a`, B01–B06 51 assertions and QA-003 67 checks across 5 cases. D7 and production deployment identity not verified.

Candidate Netlify command uses existing Python build, then exact byte comparison with committed root before copying the remaining unchanged publish whitelist. Nonzero exit on mismatch; no automatic root overwrite or cache deletion. Two isolated real-command regression tests join existing tools/agent unittest discovery: valid exact whitelist, deliberately stale root rejected for the expected reason. No duplicate job, runtime change, cache bump or new dependency. This mitigates mismatched HTML deployment only, not all unsafe merges or release gates. Actual Netlify preview and owner approval of deployment configuration required; no deployment authorized by this draft. Private repository branch protection API unavailable (403; rulesets plan restriction); do not make repository public to bypass it.


## PW-01 — Cloudflare P11-r2, 26.11.2026

- Origin: https://test-cl1.bojan-tihojevic.workers.dev/ ; reference `tihidon/test-cl1` main `8d9fec8405674cbfcc97dd97224bb3a8de596c15` (HTML blob `f730698c8251c30c91d798ea816986a91e189a01`, expected SHA-256 `492d9de51360b6b2d16217dc6b93440b759161bfbbcbc63dab2c3416f590823a`; SW blob `2f57bfd2fd38f8d220af090caa5c55c7580007f3`, cache `snail-city-shell-0.8.92-css-unified-p11-r2`).
- Cloudflare API confirmed build `2a7682f6-dee9-4ce2-8b9b-227e3ff58dfd` success, deployment `f6ca2f98-9969-41aa-b45e-63771d596006`, version `420b108e-3fcf-4fed-9c62-77f123e4f8c9` at 100%. Original build log: 7606179 B generated, build command success, Wrangler 4.168.0 deploy success. GitHub post-merge [engineering](https://github.com/tihidon/test-cl1/actions/runs/45836823254) and [MCP](https://github.com/tihidon/test-cl1/actions/runs/45836823391) completed success.
- Physical phone smoke, owner-reported (conversation 26.11.2026): “Cloudflare PW-01: svih sedam koraka uspešno izvršeno, offline radi i napredak je sačuvan.” Owner confirmed install, progress change, close, disable Wi-Fi and mobile data, reopen, graphics/level/progress. PASS for this reported basic scenario only. No raw screenshots, device/browser details, timings, exact saveId/revision, force-stop evidence or captured SC_PWA_STATUS/cache inventory supplied; no claim of automated physical test, cross-origin migration or full device matrix.
- Public response byte/MIME identity remains BLOCKED in current environment (curl to /index.html: DNS resolution failure). D7 independent review and full PMV/release closure remain unverified. Do not clear user data or assume Netlify storage migrated. No runtime, cache or deploy change in this evidence-only candidate.


## Usklađivanje test1 / test-cl1 — 26.11.2026

Zajednički referentni snapshot: test1 `e51b1e6cba31bedd61ad0bbb269c90f065117279`, test-cl1 `8d9fec8405674cbfcc97dd97224bb3a8de596c15`. Oba imaju iste runtime/src/SW i standarde; Cloudflare ima četiri posebna infrastrukturna fajla. Usklađeni AGENTS.md, docs/README.md, kanonski PW-01 i ovaj changelog, sa istim sadržajem u oba kandidata. Zadržana istorija P1/P3/P10, neuspešni CI i razlike između hostinga. Aktuelni status u docs/README.md; fizički test je potvrda vlasnika, ne pun device dokaz. Nezavisni D7, javni HTTP integritet i formalno release zatvaranje ostaju otvoreni. Docs-only: nema izmene runtime-a, SW, hostinga, CI gate-ova ili istorijskih skill kopija; nema odobrenog merge/deploy. Potrebno pregledati oba PR-a i izvršiti PMV posle merge-a.

### DOC-003 — razdvajanje istorije i aktuelnih verzija (26.11.2026)
- Istorijski QA-001 i v0.5.1 ostaju sačuvani. Team 0.5.5 i 11 stvarnih skill metapodataka evidentirani odvojeno u docs/README.md; team-handoff 0.5.4, ostalih 10 0.5.5.
- DOC-VER-01 u SC-AGENT-01; AGENTS i PMV upućuju na isti registar. Bez izmene igre, SW, CI ili deployment konfiguracije; bez ponovne objave plugina. Kandidat za oba aktivna repoa; merge/PMV i nezavisni pregled nisu potvrđeni.


## P1 — SC-DEC-01 dijagnostički zapis, 27.11.2026.

**D0 / identitet:** test1 main `fd1bdbe17bc388941b4517b4846975ea67189244`, tree `03769d5926c821cc855a9596eaf4721f50f8eb28`, HTML blob `f730698c8251c30c91d798ea816986a91e189a01`, SHA-256 `492d9de51360b6b2d16217dc6b93440b759161bfbbcbc63dab2c3416f590823a`, SW blob `2f57bfd2fd38f8d220af090caa5c55c7580007f3`, P11-r2. Izvršni kod i src identični checkpointu a58441b; 20 promenjenih fajlova su dokumentacija/skillovi. Scope: read-only analiza i izolovana dijagnostika; bez patcha, novog pravila, dependencija, merge/deploy. Jedan izvršilac, sekvencijalne uloge; nezavisni D7 BLOCKED.

**Originalni dokaz:** [engineering push CI 45910626289](https://github.com/tihidon/test1/actions/runs/45910626289), [MCP 45914147521](https://github.com/tihidon/test1/actions/runs/45914147521) success. Preuzet [artifact 15159209425](https://github.com/tihidon/test1/actions/runs/45910626289/artifacts/15159209425), lokalno SHA-256 potvrđen `8de5e7c0c342dbdc0d50a9b4afba7fd7497e629d7c4324b8764625c543886882`. Iz originalnog sc-runtime-evidence/trace.zip izdvojen HTML (7606179 B) sa očekivanim SHA-256. sc-functional-evidence/report.json: 51/51 assertions; B02 20 ciklusa, shop DOM 268 elemenata, dubina 13, bez duplicate IDs; ista veličina u prvom i poslednjem snapshotu. Nema dokaza o heap leak-u ili punom napredovanju. B06 je trening, pauza, napuštanje i prvi shop posle povratka, ne završena trka.

**D1 / statički dokaz:** src/js/block-21.js blob `30181db6f3caee3b80e2e047e0d8169482990f53`: shop 3846–3904 (jaja 3894–3899), renderPanel dispatch 4479, openScreen 5132–5159, showSheet 5096–5121 (innerHTML i i18n), settleClock 6334–6349 (uslovni updatePanel), boot 6351–6432. Renderer.resize 1976–1981 već ima guard iste width/height/dpr; resize wrapper 5287–5297 označava dirty i schedule. Ne brisati resize. Boot ima paralelni save/atlas/map preload, UI hydrate i firstSubmittedFrame; texImage2D mark je CPU submission, ne GPU completion.
CSS src/css/block-02.css: pet data:image custom property vrednosti preko 4096 znakova: snail-art 46681/2 refs, botanical-corner 107200/3, wood-banner 67608/2, xp-ribbon 17788/1, portrait-meadow 223760/3 (dužina pronađenog izraza, statički broj var referenci, ne VRAM). Za shop relevantne tri: botanical (1371,1421), wood (1376,1405), xp (1440). Portrait meadow i snail-art nisu direktni shop selektori. Ukupno 192596 znakova tri shop vrednosti. Jedan CSS blok nije dokaz performansi; prodavnica koristi generisane grid/div kartice, ne predlagati uklanjanje grafike.

**D2 / D3, analiza izvornog trace-a:** headless Chromium 141.0.7390.37, 360x780, DPR1. functional-online-trace.zip/trace.trace: before/after istog callId sa method click i selectorom shop. B01 prvi click 53.655 ms; B02 narednih 20 click API trajanja: p50 27.212, p95 nearest-rank 39.457, max 43.581, min 21.152 ms. B05 dodatni click 39.006 ms. functional-race-trace.zip: jedan post-race click 72.88 ms. To su Playwright click API trajanja uz tracing i čekanja, NE handler, INP, prikaz kadra ili validan PL-01 benchmark. Jedan post-race uzorak nije dokaz regresije. sc-runtime-evidence/cpu-profile.json: 1508 sample/timeDelta parova, 1674854 us zbir; exclusive sampled delta sum upload 199882 us, uploadMapTexture 109372 us, uploadDetachedAtlas 105994 us. Profil obuhvata online i offline shell reload; ne sabirati kao GPU time niti kao pojedinačno hladno pokretanje. CDP diagnostic.json timing_comparable=false; scope glavni page target, ne SW/GPU. Hipoteza H1: veliki raster var() potrošači povećavaju style/raster trošak pri shop otvaranju; alternativa H2: DOM rebuild/i18n ili ponovno renderovanje posle race lifecycle. H3: startup teksture su kandidat za zasebno istraživanje. Nema PROVEN uzroka.

**D4 / D6 ograničenja i sledeća provera:** lokalni pokušaj sa exact HTML, izolovan HTTP localhost, Playwright/system Chromium 144.0.7559.96, bez SW, blokiran eksterni saobraćaj: Page.goto net::ERR_BLOCKED_BY_ADMINISTRATOR. 0 uspešnih lokalnih scenario runova; ne zaobilaziti politiku. Pivot: već odobreni private CI. Predlog izolovanog, neintegrisanog PL-01 A/B/R: isti PNG bytes, sadržaj, viewport/DPR i verzija browsera, rotiran redosled; menjati samo jednu veliku CSS var vrednost (xp-ribbon, jedan potrošač) na statički URL, bez dupliranja. Prvo baseline meriti 20–30 ponavljanja, zasebno handler/next frame i profilisanje, cold/warm/post-race odvojeno; ista vizuelna i funkcionalna provera, p50/p95/max. Ako nema održive razlike, NO-CHANGE. Predlog nije izvršen ni odobren kao trajna izmena. Startup: izvesti postojeći SC_STARTUP_TRACE u originalni artefakt sa fazama i odvojiti GPU submission od presentation. Fizički uređaj, A/B/R, D7 NOT RUN/BLOCKED. D8 ZADRŽI ZA QA. Ne menjati runtime, save, CSS, SW, CI ili produkciju ovim zapisom.


## SC-INTEGRITY-01 0.2 — 27.11.2026

Implementacioni kandidat P0 za oba repoa; incident test-cl1 PR #11 (205 D, 381 A, 1 M; oba CI workflow-a uklonjena). Uveden read-only tree checker, fixtures, postojeći CI korak i zasebni base-controlled trusted workflow (ne izvršava kandidat). Exact-scope dokument obavezan van PR-a; owner/team D7 odobrenje još nije potvrđeno. GitHub protection 403 oba, rulesets test1 prazno, test-cl1 403. Nema izmene igre, hostinga ili deploy-a. CI, read-back i nezavisni pregled potrebni pre usvajanja.


## P1 — zamrznuta QA baza (27.11.2026)

Vlasnik odobrio koncept. Kreiran i read-back potvrđen `qa/base/p1-20261127-r1` na `07b7dcb7e9b6dbe2c42d893af939f43493fffe72`, tree `edd42ebc1fd69b7c01dddbb61a032650b4081785`; main ostaje netaknut. Zapis QA-FREEZE-01 u postojećem SC-INTEGRITY-01 je kandidat za pregled, ne drugi registar. PR #71 ostaje privremena dijagnostika, neuspešni preflight artefakti sačuvani. Nema novog izvršavanja, merge/deploy-a ni promene dozvola/privatnosti; tehnička zaštita ref-a i izvršni postupak nisu kvalifikovani. Repo API prijavio public; prethodna pretpostavka privatnog CI-a nije potvrđena. D7 BLOCKED. D8 ZADRŽI ZA QA.

## 28.11.2026 — usklađivanje #81/#82

Izvori #81 e79e1f4f84d6eea0642bd3c2a40157b9c6323d65, #82 2db76a787f29dd7dbd7b3bc68c3279f3f1c65160, baza 489ff00922948ef043aad33d891ca6ec51398291. Sačuvani SSOT-01–08, QA-FREEZE §8.1, EEG-01–10 i pet javnih SSOT slučajeva; ne prepisuje se noviji #95 ni interni D7 iz #96. Stari dokazi i odluke ostaju u originalnim PR-ovima. Kandidati ostaju QA; stvarni host i ponašanje nisu kvalifikovani. Bez izmene igre ili test-cl1.

## test2 — prototip uzgoja

Statički prototip prikazuje recept Plamenko + Kapljica → Parko (test1 `207412f`).
Pokretanje iz korena repozitorijuma: `python3 -m http.server 8000`.
Proba počinje u otključanom Love House-u sa budžetom za jedan uzgoj.
Cena recepta je 750 sliza. Inkubacija je skraćena na pet sekundi za probu.
Drugi korak čuva saldo, apsolutni rok inkubacije i zbirku pri osvežavanju u istoj kartici.

Poruke o izboru roditelja i pokretanju uzgoja prikazuju se odmah ispod dugmeta.

Dugme za uzgoj pokreće radnju direktno, pa radi i kad ugrađeni pregled blokira slanje obrazaca.

Posle izleganja fokus prelazi na naslov zbirke, gde se pojavljuje novi puž.

Posle uspešnog pokretanja uzgoja fokus prelazi na naslov inkubatora.

### Stanište i rezervoar

Parko se iz zbirke smešta u stanište prvog nivoa. Prototip koristi srednju stopu od
0,60 sliz/s iz kataloga test1 i rezervoar od šest sati proizvodnje. Prikupljanje
prenosi cele jedinice na saldo, a ostatak ostaje u rezervoaru. Zapis verzije 2
čuva stanište i učitava prethodni zapis iz iste kartice.

### Organizacija prototipa test2

- `index.html` — ulaz i raspored ekrana.
- `src/ui/style.css` — izgled i prilagođavanje širini ekrana.
- `src/game/game.mjs` — početno stanje, uzgoj i izleganje.
- `src/game/habitat.mjs` — smeštaj, proizvodnja i prikupljanje.
- `src/storage/save.mjs` — provera, migracija i format zapisa.
- `src/app.mjs` — povezuje kontrole, prikaz, tajmere i čuvanje.

SC-ARCH-01 opisuje fizičku strukturu test1. U test2 koristimo istu podelu
odgovornosti uz direktno učitavanje modula sa lokalnog HTTP servera.

Prikaz uzgoja i staništa izdvojen je u `src/ui/`. Provera stanja igre pri
učitavanju je u `src/game/state.mjs`, a verzije i migracija formata ostaju u
`src/storage/save.mjs`. Zapisi verzija 1 i 2 koriste postojeći format.

Uzgoj, inkubator i zbirka su na jednom ekranu. Stanište se otvara zasebno
preko navigacije. Prebacivanje ekrana zadržava stanje igre i vreme proizvodnje.

### Glavno ostrvo

Ostrvo je početni ekran. Love House otvara uzgoj, inkubator i zbirku, a
Stanište pokazuje Parka i rezervoar. Oba ekrana imaju povratak na ostrvo.

Inkubator i rezervoar koriste zajednički sat igre. Dok je stranica otvorena,
pomeranje sistemskog sata ne menja proteklo vreme. Pri osvežavanju u istoj
kartici igra nastavlja od poslednje sačuvane tačke ili kasnijeg sistemskog
vremena. Stari zapisi ostaju podržani.

### Dokumentovanje rada na aplikaciji

Codex je dopunio `AGENTS.md` i `docs/ARHITEKTURA-TEST2.md` pravilom za
beleženje važnih odluka, ponovljivih grešaka i stvarno izvedenog rada na
test2, uz dokaz i otvorene nalaze. Provera obuhvata upis i lokalne veze
između pravila, arhitekture i postojećeg dnevnika. Izmena je dokumentaciona.

### Glavni meni

Codex je dodao meni za Ostrvo, Uzgoj, Stanište i Zbirku. Prikaz zbirke je
izdvojen, a uspešno izleganje otvara zbirku. Lokacije na ostrvu zadržavaju
postojeće veze ka uzgoju i staništu.

Provera je prošla u Chromiumu na širinama 320 i 1200 px. Obuhvatila je
meni, fokus, izleganje, prelaz u zbirku, proizvodnju i ponovno učitavanje.
Prošla su i oba Node regresiona testa sata.

### Prodavnica i ostale lokacije

Codex je dodao ulazne ekrane Prodavnice, Trkališta, Arene, Kosmičkog
kratera, Svemirske luke, Izložbe, Žitnog polja, Time Breaker-a, Rudnika i
Fontane i vodopada. Ekrani prikazuju namenu i status funkcija.

Chromium provera na 320 i 1200 px obuhvatila je svih deset ekrana, povratak,
fokus tastature, inkubaciju pri prelasku na Prodavnicu, izleganje i
prikupljanje sliza. Prošla su oba regresiona testa sata.

### Sve lokacije u glavnom meniju

Codex je uklonio podmeni „Ostale lokacije“. Glavni meni ima 14 direktnih
stavki, manji font i dva reda. Na uskom ekranu meni se pomera vodoravno.
U Chromiumu na 320 i 1200 px provereni su oba reda, svih deset novih
odredišta, fokus, povratak na ostrvo i pristup uzgoju. Prošla su oba
regresiona testa sata.

Codex je upisao pravilo o jednostavnoj navigaciji i očuvanju komentara u
AGENTS.md i dokument arhitekture. Pretraga izvršnih fajlova nije pronašla
ostatke uklonjenog podmenija. Početna stranica i modul lokacija odgovorili
su na lokalnom HTTP portu 3000. Oba regresiona testa sata su prošla.

### Pregled formata, komentara i rada igre

Codex je pregledao HTML, CSS, JavaScript i testove prototipa po smernicama
auditorskog profila Snail City tima. Provere sintakse i razmaka prošle su,
a oba Node testa sata su uspešna. U Chromiumu na 320 i 1200 px prošli su
svih 14 stavki menija, fokus, odbijanje pogrešnog para, izleganje, stanište
i osvežavanje. U proverenim tokovima nije bilo JavaScript grešaka ni spoljnih
zahteva. Otvorene sitnice: dva komentara u modulu staništa su na engleskom,
komentar u aplikaciji još pominje dva ekrana, a poruka o pet sekundi
ponavlja vrednost recepta. Izvršni kod nije menjan.

### English game UI and code comments

Codex translated the test2 interface, status messages, source comments and
test names to English. Existing snail names, save keys and state fields
remain compatible. AGENTS.md and the architecture document now specify
English for the game. Both Node clock tests and the Chromium flow at 320 px
passed, including breeding, hatching, sliz collection and reload.

### Pre-upload verification

Codex verified all 14 screens and both menu rows in Chromium at 320 and
1200 px. Keyboard focus, rejected and valid breeding, hatching, habitat
production, collection and reload passed. JavaScript syntax and both Node
clock regression tests also passed.

### GitHub Actions prototype checks

Codex added checks for basic formatting, static module boundaries and
cycles, the Node clock regressions, and a Chromium smoke test at 320 and
1200 px. All checks passed locally. The workflow runs on pushes and pull
requests to main.

### Basic Egg shop purchase

Codex implemented the initial shop offer. It unlocks after Parko moves into
the habitat. The test1 lowest-tier price and incubation time are preserved
at 100 sliz and 30 seconds. The prototype uses one purchase with Twig-Tail
as the fixed hatch outcome. Save format 3 supports purchased eggs.
The Node tests and structure checks passed. Chromium at 320 and 1200 px
passed insufficient balance, one charge, occupied incubator rejection,
hatching and reload, alongside the original breeding and habitat flow.

### Parko production rate

At the owner's request, Codex raised Parko's production to 15 sliz per
second. The six-hour reservoir now holds 324,000 sliz. Saved balances are
retained, and uncollected production uses the new rate from the saved
production checkpoint. Node, structure and Chromium checks passed at
320 and 1200 px, including the shop purchase funded by production.

### Incubator countdown and collection parents

Codex added a countdown in seconds for recipe, shop and alternate breeding
eggs. Newly hatched snails appear in both parent selectors. Alternate pairs
use the standard-tier cost, a 60-second window and a small deterministic
offspring pool from test1. Save format 4 preserves alternate eggs.
Chromium at 320 and 1200 px passed both countdowns, reload, a Parko and
Twig-Tail pairing, and Leaf-Shell becoming selectable. Node and structure
checks passed.

### Racetrack training

Codex activated Flower Valley as a 10-second training course. The player
selects a snail, sees progress and can resume or read the last result
after reloading the same tab. Training has no cost or rewards. Save
format 5 remains compatible with older saves. The Node tests and structure
checks passed. Chromium passed at 320 and 1200 px, including a run with a
newly hatched Leaf-Shell, reload during training and an unchanged balance.

### Portrait and landscape phone layouts

Codex added a compact short-landscape header and island layout, with
breeding and incubation side by side. Chromium smoke tests passed at
320 × 650, 650 × 320 and 1200 × 700 px. Resizing during training preserved
the screen, selected snail and active run. Node and structure checks passed.
Physical phones were not tested.

### Orientation handoff rules

Codex documented file ownership, the short-landscape media query,
layout and state invariants, and the checks required in both phone
orientations. Verified the documented breakpoint, test sizes and
destination files against the checkout. Documentation-only change.

### Arena training duel

Codex added a turn-based training duel with one opponent, Attack, Guard,
and a charged Trail. Combat stats are fixed for the prototype. Saves record
each turn, and training has no fee or rewards. Node verified invalid moves,
a win, a loss and save compatibility. Chromium passed at 320 × 650,
650 × 320 and 1200 × 700 px, including reload and rotation during a duel.
Physical phones were not tested.

### Full prototype review after Arena

Codex reviewed the runtime and checked JavaScript syntax, basic formatting,
module boundaries and five Node regressions. Chromium passed the full
flow at 320 × 650, 650 × 320 and 1200 × 700 px. All 14 screens fit at
480 × 320 px. An additional check reproduced a shared UI defect: after
reloading an active race or duel, the saved participant still appears
in the status, but its disabled dropdown shows the empty placeholder.
The expected display is the participant recorded in the save. This review
did not change the runtime. Other browsers and physical phones remain
unverified.

### Restore training selectors after reload

Codex fixed the reported blank selection in an active race or duel.
Both screens restore the saved participant after building the options.
Chromium verified that Leaf-Shell remains selected while the selector is
locked after reload and that selection becomes available after completion.
All three viewport runs, five Node tests and both structure checks passed.

### Rescan after training selector fix

Codex reran syntax, formatting, dependency checks, five Node tests and
the full Chromium smoke test at all three viewports. The restored
Racetrack and Arena selectors passed. A controlled Chromium timer check
reproduced a separate edge case: when a prior incubator refresh is delayed
until after another action reveals the ready egg and the next egg is
started, the stale callback schedules a second refresh for the new egg.
The test observed two pending refreshes; no extra debit or hatch was
observed. No runtime code changed during the rescan.

### Incubator timer and future building screens

Codex fixed the stale incubator timer and added a regression that holds
the old callback until the next egg starts. Time Breaker and Cosmic
Crater now have dedicated screens with direct navigation. Token splitting
and cosmic hatching are still pending. Five Node tests, structure checks,
three Chromium viewport runs and the delayed timer regression passed.

### Shared island object registry

Codex registered every menu destination except Island as an island
object. The main menu and existing Love House and Habitat markers share
the same keys and screen routes. Remaining map positions and artwork
are pending. The browser test checks all 13 object routes and both markers.

Codex rescanned the object registry. All five Node tests, format and
structure checks, three Chromium viewport runs and the incubator timer
regression passed. The rescan made no runtime changes.

### Historical economy reference

Codex recorded the owner-supplied v153 economy summary as a historical
reference and linked it from the docs index. Runtime code was not changed.

### Time Breaker and expanded egg shop

Codex implemented token splitting and incubation reductions of 10 seconds
per half and 30 seconds per whole token. The prototype starts with one
whole token. Save format 7 preserves the inventory and shortened deadline.
The shop offers repeatable Basic and Standard eggs with the same shared
incubator. Node verified both token values, an empty or ready incubator,
repeat purchases and legacy eggs. Chromium passed both orientations,
desktop, time token spending and reload, and hatching both offer tiers.

### Time Breaker and shop QA review

Codex reran six Node tests, format and structure checks, the full Chromium
smoke suite at all three viewport sizes, and both timer and shop/token
regressions. A separate keyboard check reproduced a focus issue with both
token types: when a token makes the egg ready immediately, the next Tab
skips Hatch egg because that button appears before the focused token
control. Token spending and hatching state remained correct. This review
did not change runtime code.

### Keyboard focus after instant incubation

Codex fixed the Time Breaker QA finding. When a token makes the egg ready
immediately, focus moves to Hatch egg. Chromium verified Enter-to-hatch
with both token types in portrait and landscape. The full browser suite,
six Node tests, format and module structure checks passed.

### Cosmic Crater and Spaceport

Codex implemented a separate cosmic incubation slot and one Solar Core
expedition. The prototype preserves the test1 timing and fragment values.
Save format 8 stores both deadlines, fragments, and weekly claims.
Seven Node tests, format and structure checks, all three Chromium viewport
runs, and the combined expedition and crater regression passed. The browser
test advances the game clock and seeds existing fragment progress.

### Space feature defensive review

Codex reran seven Node tests, format and structure checks, and all
Chromium viewport and focused regressions. A separate auditor reviewed
the captured state flow. A controlled browser check confirmed a low-severity
Spaceport display defect: the weekly claim counter can remain at 2/2
after the week changes in an idle tab. The domain allows the new launch
and the counter then updates to 0/2. The crater's independent slot and
single claim/hatch behavior passed. No runtime code changed.

### Expanded prototype review

Codex reran the full Chromium suite, seven Node tests, JavaScript syntax,
format and module checks. Additional Chromium probes covered all 14 menu
destinations at 280 × 640 and 480 × 320, increased root text size in
portrait and landscape, failed session writes, and malformed saves.
The failed write warning worked and the malformed record survived unchanged.
The tested navigation pages made no external requests.

Confirmed findings: at 320 × 650 with the root text size increased to
32 px, Breeding, Racetrack, Arena and Spaceport extend beyond the page
width. A duplicate snail selected as Twig-Tail #2 retains the correct
entrant but appears without its number in the race status. The previously
confirmed idle weekly counter mismatch remains open. Runtime was unchanged.
Other browsers, screen readers and physical phones remain unverified.

### Fix the three expanded audit findings

Codex constrained native controls to their panels, reused numbered snail
labels in race, arena and expedition status, and refreshed the idle
Spaceport counter at the next game-week boundary. Chromium checked all
14 screens at 320 × 650 with 32 px root text, duplicate entrant names
and idle weekly rollover. Seven Node tests, format and structure checks,
the three viewport runs and the existing focused regressions passed.

### Browser test clock in CI

GitHub Actions reported a browser-step failure for a4d433e while the local
suite passed. Codex paused the Playwright clock between explicit advances
to remove wall-clock drift from assertions and added a workflow summary
for future failures. Local Chromium, Node and structure checks passed.

GitHub reproduced horizontal overflow in the Shop at increased text size.
Codex constrained the offer cards and allowed long purchase labels to wrap
within the button. The existing all-screen browser regression verifies it.

After the Shop fix, GitHub's bundled Chromium exposed the same overflow
in Cosmic Crater. The shared panel and button styles now wrap long labels
for every screen. Browser failures report the affected screen and elements.

### Snail Show practice exhibition

Codex activated the existing Snail Show destination with entrant selection,
catalog beauty scores and a saved last entry. This is practice only, with
no opponents, entry fee or rewards. Save format 9 keeps older saves usable.
Eight Node tests, format and module structure checks, and Chromium at all
three viewport sizes passed, including score preview, invalid entry and reload.

### test1 gameplay reference

Codex documented the owner's instruction to use the confirmed test1
source for gameplay rules, proportions and economy in test2 while
preserving explicitly approved prototype values. Existing game code
and save formats were unchanged. The policy and its local links were checked.

### test1 local exhibition rules in test2

Codex implemented local exhibition scoring, three NPC scores, placement,
rewards, and the three-entry daily rule with test2 modules. Save format
10 keeps practice records readable and persists new results and rewards.
The prototype uses the level 22 bracket and base catalog beauty. Progression,
weather bonuses and Cosmic Show are pending. Eight Node tests, format and
structure checks, and all three Chromium viewport runs passed.

### Shared wallet

Codex added one wallet authority for sliz, diamonds, stardust, cosmic
stones, fragments, and both time-token denominations. Existing shop,
breeding, collection, exhibition, expedition, crater, and token changes
now use atomic wallet updates. The header displays secondary balances in
a Wallet disclosure. Save format is unchanged. Nine Node tests, structure
checks and all Chromium viewports passed, including rejected transactions,
restored balances, token splitting and fragment collection.

### Egg catalog reference

Codex recorded all nine egg tiers, unlock levels, prices, base incubation
ranges and base XP from test1 commit 207412f. The reference was linked from
the docs index. No shop or game behavior was changed.

### Construction and habitat reference

Codex recorded the test1 construction, habitat upgrade, capacity, wheat
field and reservoir rules from commit 207412f and linked the reference
from the documentation index. No game behavior was changed.

### XP and progression reference

Codex recorded the source level thresholds, species discovery gates and
verified XP rules from test1 commit 207412f. Checked representative
thresholds and linked the reference from the docs index. Runtime unchanged.

### UI baseline verification

Codex verified the first-screen baseline with the local exhibition, wallet
and reference catalogs. Nine Node tests, format and module checks, and the
complete Chromium suite in both phone orientations and on desktop passed.
The browser checks ran against a static directory containing only
index.html and src, the same files included in the distribution ZIP.

### Hatch XP and player progression

Codex implemented the next prototype step on baseline ffdfc49. The
progression module owns XP awards, level thresholds and discovery gates
from test1 commit 207412f. The incubator and Cosmic Crater settle XP with
the hatch, and Snail Show uses the same level calculation. The header
shows the result. Save schema 11 carries forward existing Show XP
without awarding it again. Parko uses Standard-tier XP for the fixed
starter recipe. Shop and building unlocks retain their prototype rules.

Evidence: 11 Node tests and two source structure checks passed. Chromium
smoke tests passed at 320 × 650, 650 × 320 and 1200 × 700, including the
first level-up and persistence after reload in each viewport. Physical
phones and the deployed build were outside this verification.

### Habitat 2 construction

Codex added the second habitat on the existing Habitat screen in test2.
The test1 catalog at 207412f supplies the player level (4), price
(25,000 sliz), and capacity (three residents). The prototype reserves one
build slot and accepts additional Parkos at the approved rate of 15
sliz/s each. The habitat domain settles the old rate before placement,
and wallet, clock and reservoir remain shared. Save schema 12 records
the assigned residents and accepts the previous empty-slot format.

Evidence: 12 Node tests, two structure checks and git diff --check passed.
The full Chromium suite passed on a byte-identical static publish copy,
including keyboard construction, rotation, touch placement, production
and reload. The first Chromium run rejected a test fixture missing the
required token balances. It passed after the fixture was corrected.
Physical devices and live hosting were outside this verification.

### Starting habitat upgrade

The starting habitat can now be upgraded from level 1 to 2 for 3,000
sliz at player level 2, using test1 commit 207412f. The upgrade expands
capacity from three to six and raises production in that habitat by 5%.
The domain settles the shared reservoir before changing the rate and
prevents one snail from occupying both habitats. Save schema 13 records
the extra starter residents and upgrade. Existing saves default to
Habitat Level 1.

Evidence: 13 Node tests, two format and module checks, git diff --check
and the full Chromium suite passed against an identical static copy of
index.html and src. Gameplay checks covered the charge, production
before and after the upgrade, full occupancy, rotation and reload.
Physical phones and Cloudflare were outside this verification.

### Egg purchase requirements, opening economy and island navigation

Basic and Standard show their test1 Level 1 requirement, price and
incubation time. The offer cards and purchase transaction use the same
availability check. The existing island marker uses the same Habitat
screen as the menu. Returning directly to the island restores marker
focus. No economy values changed.

A fresh simulated route reached the Basic purchase at 0:12, the starter
habitat upgrade at 2:45 and Habitat 2 at 8:16. The final 4:21 went to
accumulating sliz after filling Habitat 1. The route used production,
egg purchases, breeding and placement, without activity rewards.

Evidence: 14 Node tests, two source format and module checks and
git diff --check passed. The full Chromium suite passed against an
identical static copy at desktop and both phone orientations, including
locked offers, keyboard and touch navigation, rotation and reload.
Physical devices and hosted deployments were outside verification.

### Spotted Egg

Added the first level-gated shop tier from test1 commit 207412f. Spotted
unlocks at level 8 for 15,000 sliz. The prototype uses the five-minute
minimum and chooses Speckle-Shell as its fixed offspring. It uses the
shared incubator, wallet and XP calculation, and the existing save
format. The offspring has the catalog base beauty of 14.

Evidence: 15 Node tests, two format and module checks, git diff --check
and the full Chromium suite passed on an identical static copy. The
browser verified the locked offer, purchase from a level-8 fixture, the
countdown across reload, and persistent hatch XP. No physical device
or hosted deployment was used.

### Complete egg category catalog

Added the nine test1 categories to one catalog. The five newly listed
shop tiers show their source prices, unlock levels and minimum durations
without adding species or enabling purchases. Basic, Standard and
Spotted still use the shared incubator. Cosmic Fall opens the existing
Cosmic Crater. Save format is unchanged.

Evidence: 16 Node tests, two source format and module checks, git diff
--check and the full Chromium suite passed. The browser verified all
nine cards, the Mythic price, rotation and the Cosmic Crater link.

### Prototype review after the egg category update

Reviewed the catalog, shop actions, navigation, progression, habitat and
save boundaries. Added English comments for the navigation binding
order, habitat capacity and progression validation. Corrected the
reservoir timer comment to describe its actual responsibility.

Evidence: 16 Node tests, two source format and module checks, 86 unique
HTML IDs and three local entry assets, git diff --check, and the full
Chromium suite passed against a byte-identical static copy. Physical
devices and the hosted deployment were outside verification.

Open content limit: the prototype has 10 obtainable species. The
reference level 44 gate requires 30 distinct species, so the Mythic
level requirement remains unreachable with the current content.

### Starter farm specification

Recorded the test2 farm unlock after the first hatch at player Level 1,
the free first Wheat Field, the reference harvest and feeding costs,
and the proposed first feed at player Level 2 under the snail level cap.
This is a documentation update checked against test1 commit 207412f.

### Starter farm specification review

Clarified that the level-5 first field belongs to test1, and documented
one ready harvest per field, the older-save timer, and individual snail
levels for duplicate species. The first feeding test must cover the
player level cap separately from farm access.

Evidence for the existing prototype: 16 Node tests, both structure
checks, git diff --check and the full Chromium suite passed. Farm
harvest and feeding are specification-only and have no runtime tests.

### Standalone gameplay rules

Added a local gameplay rulebook covering the economy, breeding, egg care,
races, arena, exhibitions, expeditions, events and the differences between
source rules and prototype behavior. Indexed it from the local docs.

### App version label

Assigned the prototype its first explicit app version, 0.1.0. The
static footer shows it at the bottom left, independently of the game
scripts and save-format version.

- 06.12.2026 — Vlasnik prihvatio novu vizuelnu referencu izleganja sa diskretnim svetlucanjem, evidentirana u postojećem SC-A10.1; lokalni GIF identičan originalu. Naredna proba: bleđe mladunče, postepeno dobijanje boje pri jedenju ljuske u 2–3 zalogaja, uz očuvanje kompozicije. Bez runtime izmene, binarnog upisa ili tvrdnje o finalnoj animaciji.

- 06.12.2026 — Izbor vlasnika: poslednji GIF izleganja/hranjenja kao referenca br. 2, dostavljeni statički kadar napuklog jajeta kao br. 3. Originalne lokalne kopije i identiteti evidentirani u SC-A10.1; bez izmene prethodne reference, runtime-a ili binarnog GitHub upisa.

- 06.12.2026 — Vlasnik prihvatio razvojni pravac različitih trajanja izleganja i testiranje reakcija igrača, sa diskretnijim efektima običnog jajeta i naglašenijim prvim iskustvom. U SC-A10.1 dodat storyboard 14 s, kandidati 8/12/16 s za poređenje, kriterijumi vidljivog hranjenja, efekata, preskakanja i plan odgovornosti. LAB upućuje na isti standard. Tumačenje prvog jajeta kao prvog izleganja igrača označeno radno; ne menja klasu. Referentni GIF/WebP identiteti prethodno evidentirani i lokalno provereni. Baza e0ab6d45ad1ae618713491acb5ad3904a10768c4. Dokumentaciona promena, bez izvršnog asseta, mehanike, analitike, binarnog prenosa, merge-a ili nezavisne D7. Jedan izvršilac koristi stručne profile sekvencijalno; nema tvrdnje o delegiranju ili izvršenim testovima igrača.
