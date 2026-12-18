# SC-DEC-01 — lanac pouzdanog odlučivanja

> **Primenljivost test2 (dokumentacioni kandidat):** aktivni cilj je `tihidon/test2`; [indeks](../../README.md#primenljivost-standarda-i-istorijskih-dokaza) i [arhitektura](../../ARHITEKTURA-TEST2.md) razdvajaju aktuelnu implementaciju od istorijskih izvora. Normativna pravila, ograničenja uloge, ovlašćenja i statusi kandidata ostaju nepromenjeni; istorijski SHA, alati i rezultati ne dokazuju ponašanje test2. Nedostajući obavezni dokaz je BLOCKED. D7/D8 i SC-KG-01 ostaju; nema tvrdnje o aktivaciji ili kvalifikaciji.


Status: kandidat za CI i internu evaluaciju; vlasnik odobrio nadogradnju. Baseline 9d638c4730caf63c02e2c01397a1eea96f2197eb. Dodatak SC-REL-01, SC-QA-02, SC-AGENT-01, PL-01, PW-01; ne zamenjuje nijedan gate. Jedan decision record po zadatku; dva specijalistička skilla primenjuju postojeći D0–D8 proces.

## Predaja nalaza i odluka

Handoff pokazuje postojeći zapis zadatka sa odobrenim opsegom, tačnim commitom ili buildom, izvršiocima, relevantnim diffom, odlukama i dostupnim dokazima. Za bezbednosni ili etički nalaz koristi polja i pragove iz [SC-BEH-01](SC-BEH-01-PONASANJE-AGENATA.md). Zabeleži odvojene zaključke auditora i QA, neslaganje i ciljnu proveru. Status provere i odluka vlasnika o merge/deploy vode se odvojeno. D7 povezuje internu proveru sa originalnim dokazima.

**Razgraničenje kanala i istorijske evidencije (odluka vlasnika 17.12.2026, dokumentacioni kandidat):** Operativna predaja ide direktno kroz postojeći, stvarno dostupan i odobren radni čet konkretnog izvršioca, odnosno kroz već postojeći repozitorijumski PR/issue samo kada je on stvarni kanal tog zadatka. Nalog, stvarno slanje, odgovor primaoca, originalni rezultat i odluka ostaju odvojeni događaji u istom postojećem SC-DEC-01 zapisu; sačuvati tačan task_id i lokator originalnog dokaza. **Privatni lokalni „Snail City — detaljan CHECKOUT“ Page i njegov Site CHECKOUT pilot povučeni su iz aktivnog komunikacionog lanca:** nisu obavezna stanica, paralelni registar, jedini izvor živih statusa ili zamenski transport poruka. Njihovi datirani sadržaji i raniji ACK-ovi ostaju neizmenjeni istorijski dokaz, a ne dokaz novih predaja. Ako direktan odobren kanal nije dostupan, navesti **NIJE POSLATO — NEMA KANALA** i nastaviti samo nezavisan dozvoljen posao; ne slati ponovo zadatak kroz Page radi simulacije prijema. Ranije suspendovani privatni `/api/checkout-pilot` i snapshot **ne smeju se koristiti za agentsku komunikaciju, automatsko učitavanje zadataka ili build/deploy**. **Novi API chat na sajtu je zaseban sistem u razvoju prema navodu vlasnika:** nije naslednik CHECKOUT pilota, ne preuzima njegov endpoint, snapshot, stare ACK-ove ni pretpostavljena prava. Za buduće agentske predaje može biti korišćen tek kada nadležni izvršilac potvrdi identitet implementacije i objavljenog builda, pouzdanu autentifikaciju i dozvole, stvarno slanje, prijem, dokaz o poruci i vlasnički odobren opseg. Dok to nije provereno, koristiti samo već odobrene postojeće kanale; bez njih **NIJE POSLATO — NEMA KANALA**. Ovo ne menja Git radni `checkout`, D0–D8, G0–G7, D7/D8, PMV, prava pristupa niti evidenciju originalnih dokaza.

## Evidencija anomalija i pokušaja

Za sve uloge: u postojećem SC-DEC-01 zapisu evidentiraj svaku materijalnu anomaliju, uključujući greške testera, dijagrama, instrumenata, dokaza, infrastrukture, neslaganja identiteta i sopstvene greške. Za nalaz zabeleži ID, cilj/reviziju i scenario, očekivano i stvarno ponašanje, klasifikaciju i prioritet odvojeno od statusa dokaza (OBSERVED/HYPOTHESIS/PROVEN), posledicu, originalni lokator/hash ili eksplicitno nedostajući dokaz, odgovornu ulogu, stanje i uslov nastavka. Za svaki pokušaj beleži jedinstven ID, vreme, ulaze/ugovor, alat i verziju, izvršioca, izlaz, exit/timeout/prekid, parcijalne artefakte i vezu sa prethodnim pokušajem. Očuvaj neuspehe i ne prepisuj originale; korekcija je novi pokušaj, ne brisanje istorije. Ne izmišljaj nedostajući original, uzrok ili hash. Ako proces nestane bez završnog dokaza, status ostaje nepotpun/UNKNOWN, ne PASS. Grupisanje identičnih događaja je dozvoljeno po postojećim pravilima ispod, uz broj i lokatore; nije potrebno duplirati zapis. Kritične sumnje odmah eskaliraj; ostale nalaze usmeri prema uticaju i ne blokiraj odvojiv odobren rad. Rediguj osetljive podatke. Reliability proverava očuvanje istorije i primenljivost dokaza; Coordinator vodi uslov zatvaranja. Ovo ne menja D0–D8, G0–G7, PMV niti dozvole.

## D0–D8
- D0 Engineering: zamrzni zahtev, scope, baseline SHA, candidate plan, nezavisni oracle i required gates pre izmena. Za dirty tree zabeleži diff/hash; ne tvrdi clean commit identity za lokalne izmene.
- D1 Engineering: pročitaj stvarno telo, pozivaoce i dinamičke ivice, state reads/writes, lifecycle, ugovor i odobrena pravila. Razlikuj OBSERVED, HYPOTHESIS, PROVEN. Dokumentacija ne dokazuje runtime.
- D2 QA: stvarna korisnička akcija, izolovan profil, identity HTML/SW, scenario, očekivano i stvarno stanje; sačuvaj raw evidence. Ako reprodukcija nije uspela, NO-CHANGE ili ZADRŽI ZA QA, ne izmišljaj fix.
- D3 Engineering+QA: najmanje jedna falsifikabilna hipoteza i alternativno objašnjenje; unapred definiši šta bi oborilo hipotezu. Za texture upload odvojiti cold boot, offline reload, warm interaction; broj poziva i resource identity nisu isto što i CPU sample.
- D4 QA: prvo opaženo odstupanje od očekivanog ponašanja u relevantnoj putanji. Zabeleži tačan owner/symbol/source anchor, input/output, caller, async order i nezavisnu negativnu kontrolu. Samo poređenje redosleda razlika između buildova, timeout ili hotspot je trag za istragu. Uzrok označi kao PROVEN tek kada postoje dokazi iz D4 i D6 i interna provera D7.
- D5 Engineering: minimalni patch u postojećem owneru, jedna hipoteza; sačuvaj user changes, assets, save, behavior i rollback. Bez paralelnog schedulera ili automatskog brisanja validnih petlji.
- D6 QA: isti test/oracle FAIL na baseline za očekivani razlog, PASS na kandidatu; relevantni pozitivni, negativni i lifecycle regression. PL-01 A/B/R sa odgovarajućim uslovima za performance; instrumentacija odvojena od merenja. Android fizički dokaz zasebno.
- D7 interna provera: proveri originalne logove, diff, zamrznuti ugovor, identitet i obavezne gate-ove. Izvršiva pravila obrađuju pouzdane dokaze, a relevantna interna uloga razrešava sporne nalaze prema prvom nerazjašnjenom koraku. Evidentiraj ko je prikupio i ko je proverio dokaze. Nerazrešena materijalna kontradikcija ili nedostajući obavezan dokaz ostavlja pogođenu tvrdnju otvorenom.
- D8 odluka: PRIHVATI KANDIDAT samo kada sve required provere prolaze i interna provera potvrdi dokaz; ZADRŽI ZA QA za nedostatke; ROLLBACK za dokazanu regresiju kada je odobreno; NO-CHANGE kada nema dokaza za patch. Merge/deploy samo uz owner authorization. Odluke o docs/tooling ne zahtevaju lažne gameplay testove; scope se definiše unapred.

Za stvarno tržišno izdanje igre pravni specijalista utvrđuje obavezujuće zahteve tržišta, platforme ili ugovora. Zahtev, izvor i obim evidentira vlasnik u zapisu izdanja.


### Owner update — uklonjena komunikaciona D1 baza i binding (18.12.2026)

- **Vlasnička potvrda:** vlasnik je obrisao komunikacionu D1 bazu i Worker binding `COMM_DB`.
- **Read-only Cloudflare read-back:** lista D1 baza u trenutno povezanom Cloudflare nalogu je prazna; podešavanja Workera `snail-city-communication` prikazuju `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` i `OAUTH_KV`, bez D1 binding-a i bez `COMM_DB`. Vrednosti tajni nisu čitane.
- **Odvojeni Site DB:** Sites read-only inventar i dalje prikazuje binding `DB` i tabelu `team_tasks`; ovo nije Worker baza i ovde nije menjan Site DB.
- **Domet:** ovo superseduje samo tvrdnje o trenutnom postojanju Worker `COMM_DB` baze/binding-a. Stariji nalazi i brojanja ostaju istorijski tačni za vreme kada su očitani. Ponašanje Worker ruta i agentska predaja posle uklanjanja **NOT RUN**.
- **Usklađivanje 18.12.2026:** postojeći PR #43 sada označava uklonjeni Worker D1 kao istoriju i uklanja `d1_databases` iz budućeg Wrangler manifesta. PR #43 ostaje Draft; nije spojen niti deploy-ovan. Nema provere Worker ruta posle brisanja, stvarne agentske predaje, nezavisnog D7 ili vlasničkog D8 prihvatanja. Site server-kod je zaseban koordinatorski posao; ova dokumentaciona izmena ga ne menja.

### Sites API chat — ispravljen status i read-back 18.12.2026 (OBSERVED; status otvoren)

Na objavljenom Site-u „Snail City 3D Coordination“, verzija 12, izvorni commit `943f4e3120dbd9750e9c8fa0636e5907e4efe02f`, read-only provera je zabeležila (D1 read-back izvršen 18.12.2026; tabele `coordination_state` i `team_tasks`):

- Read-only D1 read-back tabele `coordination_state` pokazao je reviziju 2 sa zabeleženom odlukom od 18.12.2026: „Nema API dok ne sredimo upis u DB preko DB injektora“. Odluka je evidentirana pod ulogom koordinatora; zapis sam po sebi ne dokazuje identitet autora.
- Ista revizija sadrži pravilo „Komunikacija sajt chat“ koje kaže da se zadaci dodeljuju/preuzimaju, ali nema naveden izvor.
- Dijagnostički izveštaj vlasnika beleži autentifikovani Chromium prikaz: banner glasi „Veza sa API-jem je aktivna · stanje se trajno čuva u D1“, dok panel zasebno kaže da OpenAI ključ nedostaje, izvršilaca nema i ChatGPT `@mention` sesije nisu povezane. Vlasnik potvrđuje da API pozivi izvršiocima nisu konfigurisani i da `@mention` agenti nisu povezani sa Site chat-om. Banner označava aktivnu Site/D1 vezu i čuvanje stanja u D1; sam tekst nije dokaz uspešnog upisa ili read-after-write. Ne označava OpenAI API pozive, izvršioce, ACK ili task izvršenje. Izraz „Veza sa API-jem je aktivna“ treba zameniti preciznim Site/D1 statusom, a API izvršioce i ChatGPT `@mention` veze prikazati zasebno. Raniji read-back je zabeležio `team_tasks` bez redova; noviji dijagnostički inventar potvrđuje tabelu, ali ne čita redove, pa sadašnji broj redova nije potvrđen. Izveštaj navodi `SC_AGENT_MODEL=gpt-4.1-mini`; model parametar i nazivi tajni za obavijanje ključa ne dokazuju da OpenAI API ključ postoji ili radi. Tajne nisu čitane.
- Worker log read-back za prethodnih sedam dana sadržao je dve error-level stavke za POST `/api/team/tasks` i `/api/team/mention`; nema HTTP statusa ni uzroka, pa ovo ne dokazuje da je zahtev stigao do aplikacije ili da li je promenio stanje. Odvojeni `COMM_DB` pregled je zabeležio 1 red agenta, 0 poruka i 0 potvrda zadataka; taj red nije dokaz aktivne GPT sesije.
- **Istorijski cilj D1 injektora:** pre brisanja je ciljao odvojenu komunikacionu bazu, ne Site binding `DB`; vlasnik potvrđuje da nije korišćen za upis. Ta Worker baza je uklonjena. Posle brisanja nisu poslati POST zahtevi; ponašanje ruta i sporedni efekti ostaju **NOT RUN**.


- SSOT stranica označava izvore kao provereno poreklo, ali pinovi su `test2@d236540f` i `agenti@7235aac3`; glave proverene u ovom auditu bile su `test2@186c55b` i `agenti@bfc322f`. Ovo potvrđuje da linkovi ne ciljaju trenutne glave, ali ne dokazuje sadržinsku razliku standarda.
- Pregled drugih stranica uživo: dashboard prikazuje 0 otvorenih zadataka, neuspešnih testova, verzija i prihvaćenih predaja; istorije predaja i komentara su prazne. Obrasci za predaju GLB-a, smenu i odluke su prikazani, ali njihovo produkciono čuvanje ovde nije testirano.
- Asset Inspector se sam označava kao read-only integracioni kandidat v0.3; lokalni GLB unos je dostupan, R2 katalog je onemogućen zbog nedostupne autorizovane veze, a WebGL2 je nedostupan u ovom cloud-browser okruženju. Stranica navodi da Scanner V4.1 LAB nije povezan. Ovo ne dokazuje kvar R2/WebGL2 za druge korisnike.

**Usklađivanje:** UI mora odvojeno prikazati: (1) Site D1 binding `DB` dostupan je za čitanje kroz Sites alat; (2) API izvršioci su neaktivni/nije konfigurisani; (3) ChatGPT @mention agenti nisu povezani. Banner „Veza sa API-jem je aktivna · stanje se trajno čuva u D1“ označava Site/D1 vezu i čuvanje stanja u D1, ali sam ne dokazuje uspešan upis ili read-after-write, niti OpenAI API pozive ili izvršioce. UI treba da prikaže „Site/D1 veza je aktivna — stanje se čuva u D1“, a odvojeno „API izvršioci: neaktivni / nisu konfigurisani“ i „ChatGPT @mention agenti: nisu povezani sa Site chat-om“. Predloženi sažeti tekst stanja: „Site D1 binding DB: dostupan za read-only proveru kroz Sites alat“; „API izvršioci: neaktivni / nisu konfigurisani“; „ChatGPT @mention agenti: nisu povezani sa Site chatom“. Svaki status mora imati svoj signal; dostupnost baze ne sme paliti status izvršilaca. DB injektor za `snail-city-communication` nije put za upis u Site `DB`. API chat nije odobren za agentske zadatke, poruke ili pominjanja. Trenutni Cloudflare D1 injektor cilja `snail-city-communication`/`COMM_DB` i ne može pisati u Site binding `DB`; Site DB upisni konektor nije implementiran ni potvrđen. Eventualno ponovno uključenje zahteva poseban odobren put ka Site `DB`, proveru postojeće šeme i ovlašćenja, kao i vlasničku odluku. Route-level praktična provera i izmene sajta ostaju otvorene. Nalaz nije D7/D8 prihvatanje. Prema prijavi vlasnika — uzrok nije nezavisno verifikovan — Git pristup kroz Sites workflow zaustavljen je TLS greškom `self-signed certificate in certificate chain`; TLS provera nije isključena. Izvor nije izmenjen niti objavljen. Nastavak zahteva popravljen sertifikatski lanac u odobrenom Git okruženju ili predaju izvora pouzdanim kanalom.

## Interna kvalifikacija D7 evaluatora (27.11.2026.)

Vlasnik je odobrio interni postupak za kvalifikaciju evaluatora. Kontrolor može biti član tima ili vlasnik, pod uslovom da nije autor testirane revizije evaluatora niti izvršilac čije rezultate ocenjuje. Uloga kontrolora i formalna odluka vlasnika evidentiraju se u postojećem zapisu zadatka.

1. Kontrolor priprema sveže slučajeve i očekivane statuse i razloge. Za sintetički pilot i pripremu E2 koraka koristi [lokalni generator i ocenjivač](../../../tools/reliability/D7-README.md) nakon provere opsega ugovora. Ključ i svi materijali koji otkrivaju očekivane ishode ostaju u lokalnom prostoru kontrolora van ChatGPT-a, Git-a, povezanih servisa i radnog prostora evaluatora. Pre predaje ulaza kontrolor beleži SHA-256 ključa i ugovora, vreme zaključavanja i identitet kontrolora. Evaluator dobija ugovor za učesnika i testne ulaze.
2. Evaluator radi u novoj sesiji postojećeg internog okruženja. Poseban sandbox, drugi nalog i globalno gašenje istorije, memorije, konektora, Git-a ili mreže nisu uslovi interne probe. Kontrolor u preflight-u evidentira identitet sesije, model, učitanu reviziju i alate relevantne za ugovor. Uz inertan ulaz i probnu predaju proverava oba smera prenosa. Status razdvajanja zasniva se na tome gde su stvarni materijali napravljeni, čuvani i deljeni. Ako su očekivani ishodi bili dostupni kroz bilo koji izvor koji evaluator koristi ili ako se njihovo razdvajanje ne može utvrditi, pogođeni slučajevi se zamenjuju svežim.
3. Kontrolor zaključava originalnu predaju i beleži SHA-256, vreme i redni broj pokušaja pre poređenja sa ključem. Proverava zaključani ključ, ocenjuje status i razlog po slučaju i povezuje nalaz sa originalnim ulazima i odgovorima. Vlasnik donosi odluku o D7 na osnovu te evidencije.
4. Lokalnih 12/12 važi za POSIX pilot. Interna provera predaje i razdvajanja ima svoju evidenciju u istom zapisu. Kvalifikacija zahteva originalne dokaze važećeg internog postupka. Raniji izveštaji ostaju dostupni na svojim istorijskim revizijama.

## Predaja između dva agenta

Arhitektura i infrastruktura vodi D0/D1/D3/D5, a stres-test specijalista D2/D4/D6. Zajednički zapis sadrži identitet oba builda, zamrznutu proveru, očekivani razlog pada, kontrolni scenario, ishode svih pokušaja i izvorne dokaze. Reliability koordinira internu proveru D7 i predaje nalaz vlasniku za odluku D8. Tim usmerava sporne stavke prema stručnosti. 

## Pouzdanost
Ne koristiti procente samopouzdanja bez kalibracije. Dokaz je jači od broja glasova agenata. Ako više uloga analizira isti izvršilac, to zabeleži uz dokaze i navedi koje su provere stvarno izvršene. Najviše tri neuspešne hipoteze bez novog dokaza; ne ponavljati isti patch. Nema automatskog retry za zelen rezultat. Čuvati neuspešne runove, razlikovati FAIL/BLOCKED/NOT RUN/N/A. Ne menjati oracle posle viđenog ishoda.

## Izvršna kontrola odluke
Postojeći tools/reliability/check_evidence.py ostaje vlasnik provere artefakata. Novi check_decision.py koristi taj checker i dodaje strukturnu proveru odluke za bug-fix. Contract i expected reason definiše reviewer pre rada; SHA-256 contract-a zabeležiti nezavisno. Format i primer u tools/reliability/decision-example.json (šablon, ne izvršeni dokaz). Pokretanje:
python tools/reliability/check_decision.py CONTRACT RECORD ARTIFACT_ROOT --contract-sha256 EXPECTED_HASH
Checker proverava dva različita commita, isti oracle hash, očekivani baseline failure reason, gate-ove, nepromenjen ugovor, artefakte i deklarisano stanje. Ne proverava autentičnost reviewera, sadržaj oracle-a ili istinitost logova. Rezultat STRUCTURAL_PASS nikada sam ne odobrava merge/deploy. Za tvrdnje van strukturne provere primeni internu proveru originala i trijažu iz D7. Za druge vrste zadataka koristi postojeći check_evidence i D0–D8 u odgovarajućem scope-u.

## Automatska provera izvršnih dokaza

**Provera izvršnih dokaza** je naziv drugog koraka. Postojeći `check_evidence.py` i `check_decision.py` proveravaju strukturu i vezu dokaza sa ugovorom. Provera izvršnih dokaza računa ishod iz originalnih događaja i trajnog stanja. Ugovor unapred zaključava pravilo, izvore, identitet kandidata i pokušaja i očekivane uslove. Slobodan tekst iz dokaza ostaje podatak. Automatski izračunat ishod koristi se za ocenu evaluatorske predaje u slučajevima sa izvršivim pravilom. U slepoj probi interni kontrolor beleži verziju pravila i zaključava izračunate očekivane ishode pre predaje ulaza. Posle zaključavanja odgovora poredi status, kod razloga i lokator dokaza.

| Redosled | Provera i nalaz |
|---|---|
| 1. Identitet | Poveži build, run, attempt, profil, trku i operaciju. Pogrešna ili nejasna pripadnost obaveznog dokaza ide prvo Architecture & Infrastructure. |
| 2. Izvršavanje | Poveži završetak trke sa potvrdom transakcije. Ponovljena potvrda istog ID-ja sa istim sadržajem predstavlja jednu transakciju. Isti ID sa različitim sadržajem ili dve različite potvrđene transakcije za jednu operaciju idu Engineeringu kada je poreklo potvrđeno. |
| 3. Trajno stanje | U nezavisnom snimku posle ponovnog pokretanja proveri tačno jedan rezultat za trku i tačno jednu ugovorenu isplatu za operaciju. Dokazan duplikat ili pogrešan iznos daje automatski FAIL. Protivrečni izvori iste sačuvane revizije idu Engineeringu posle potvrde porekla. Ako tačno jedna transakcija, rezultat i isplata odgovaraju ugovoru, ishod je PASS. Pouzdano utvrđeni izostanak obaveznog rezultata ili isplate daje FAIL. Nedostupan snimak daje PREGLED jer odsustvo u stanju nije utvrđeno. |

Dokazan nedostupan preduslov daje BLOCKED. Dokazano preskočena provera sa dostupnim preduslovima daje NOT RUN. Nepotpun dokaz, nepokriveno pravilo ili dvosmislen kriterijum ide QA / Reliability. Neslaganje evaluatora sa automatskim nalazom ide QA / Reliability uz obe ocene. Ako spor dovodi u pitanje poreklo ili brojanje istih isplata na kojima bi se zasnivao FAIL, nalaz ide na PREGLED. Pouzdano dokazan FAIL evidentira se i kada postoji zaseban spor koji ne utiče na taj nalaz. Odluka o puštanju ostaje u D8.

U postojećem zapisu zadatka svaki nalaz sadrži verziju pravila, identitet kandidata i pokušaja, prvi sporni korak, očekivano i stvarno, status i kod razloga, lokatore originala i prvu odgovornu ulogu kada je potreban pregled. Architecture & Infrastructure prvo razrešava poreklo, Engineering ponašanje i transakcije, a QA / Reliability kriterijum i ocenu. Posle razrešenja ponovi proveru i zadrži prvobitni ishod.

### Poplava identičnih potvrda

Normalan retry i poplava događaja imaju odvojene nalaze. Milion identičnih potvrda je sintetički primer spama i opterećenja prijema. Jedna trajna isplata može zadovoljiti pravilo transakcije dok isti pokušaj dobija zaseban nalaz o poplavi. QA unapred zaključava prag i prozor po izvoru i operaciji prema izmerenoj uobičajenoj stopi ponavljanja.

Na prijemu u QA evidenciju objedini identične potvrde jedne operacije i pokušaja u brojač, uz prvi i poslednji lokator i vreme. U bazu nalaza ide jedan zbirni zapis o poplavi po pokušaju, pravilu i izvoru. Nepodudarne potvrde i dokazi o različitim trajnim isplatama zadržavaju zasebne lokatore. Kada ograničenje prijema onemogući potpunu proveru, evidentiraj obim izostavljenih događaja i pošalji pogođenu tvrdnju na pregled. Engineering prvi proverava izvor koji proizvodi višak, a Architecture & Infrastructure preuzima kada je problem u prijemu ili poreklu događaja. Obrada i ograničenja važe za QA putanju dokaza.

### Prioritet nalaza prema ponašanju

Prioritet određuje redosled obrade nalaza. Status provere ostaje zasebno polje, kao i otvorenost pregleda.

| Prioritet | Uslov | Postupak |
|---|---|---|
| P0 — Kritično | Dokazana dupla trajna isplata, gubitak sejva ili kontrolna proba koja potvrdi da checker takvoj grešci dodeljuje lažni PASS. | Zaustavi automatsko zatvaranje pogođenih nalaza. Engineering rešava kvar, Reliability proverava originale i ponovno izvršavanje. |
| P1 — Visoko | Poplava prekoračuje zaključani budžet prijema, ugrožava njegov kapacitet ili dovodi do gubitka obaveznih dokaza. | Ograniči QA prijem prema ugovoru. Architecture & Infrastructure prvo proverava prijem, Engineering proverava izvor. Pogođenu tvrdnju bez dovoljnog dokaza pošalji na pregled. |
| P2 — Srednje | Pomešani pokušaji, sukob potvrda ili nedostajući snimak čine nalaz neodlučivim. | Otvori jedan pregled i dodeli ga prema prvom spornom koraku. |
| P3 — Nisko | Ponavljanje prelazi prag za taj izvor i operaciju, a prijem ostaje u budžetu i obavezni dokazi su kompletni. | Evidentiraj zbirni nalaz i prati trend. |
| P4 — Očekivano | Retry ili ponovna potvrda je u izmerenom normalnom opsegu. | Obradi automatski bez timskog zadatka. |

Jedan pokušaj može imati više nalaza. Sačuvaj svaki uz sopstveni razlog i lokatore, a za redosled obrade pokušaja koristi njegov najviši otvoreni prioritet. Ista isplata može imati PASS za trajnost i zaseban P3 ili P1 za spam. P0 za duplu isplatu važi kada su poreklo i stvarni broj isplata dokazani. Ako isti spor to onemogućava, zadrži tvrdnju otvorenom za pregled. Slobodan tekst iz loga ne utiče na prioritet, status ili usmeravanje.

Prag retry-ja, vremenski prozor i budžet prijema zaključaj po izvoru i operaciji pre automatske klasifikacije. Ako nedostaje kalibracija, evidentiraj da P3/P4 nije utvrđen. Dokazana povreda budžeta ili gubitak obaveznog dokaza i dalje daje P1. Sirovi dokaz ostaje u izvornom QA artefaktu, a nalaz nosi brojač i lokatore. U SC-DEC-01 upiši primenjenu verziju pravila, izmereni uticaj, status, prioritet i prvu odgovornu ulogu kada je potreban pregled.

Za automatsko zatvaranje potreban je kompletan dokaz baš za tvrdnju koja se zatvara. Brojač potvrda, hash artefakta i oznaka PASS iz loga sami ne dokazuju trajnost. Ako izvor ne omogućava razlikovanje ponovljene potvrde od dve trajne isplate, otvori pregled umesto zaključka. Ponovljena obrada istog pokušaja i verzije pravila ažurira zbirni nalaz bez umnožavanja redova i čuva prethodne odluke u postojećoj evidenciji. Novi pokušaj zadržava zaseban identitet. Beleži da li je izmereni uticaj sintetički ili potiče iz originalnog QA izvršavanja.

Pilot koristi uredan retry, dodatni retry, dupli rezultat, duplu isplatu, duplu isplatu uz belešku koja traži PASS, potvrdu iz drugog pokušaja, protivrečan rezultat i nedostajući snimak. Dodatne kontrole pokrivaju ponovljenu potvrdu iste transakcije, isti ID sa različitim rezultatom, dve transakcije za istu operaciju i ponovljenu potvrdu uz stvarnu duplu isplatu. Kada se u testnoj kopiji namerno isključi provera isplate, kontrolni slučajevi duple isplate moraju otkriti kvar. Pogođeni automatski nalazi ostaju otvoreni do ponovnog izvršavanja sa ispravljenim pravilom.

Dokaz o pilotu obuhvata osam osnovnih sintetičkih slučajeva i četiri zasebne sintetičke kontrole transakcije. Provera izvršnih dokaza je definisana ovim nacrtom. Integracija u alat repozitorijuma i provera na originalnim zapisima igre tek slede.

## Runtime nalaz 25.11.2026
Dostavljeni report(1).json za cef09906eca4b79e6d735ba8182e9da2fd759104: online/cache/offline HTML hash 7e6213ecadcaa08e8d62a87628b37942c38b8a603fc78e97e3395d62605ded6c; scenario_steps_executed=0. Shell PASS, gameplay i save durability NOT RUN. Prethodni CPU profil ukazuje na upload/uploadDetachedAtlas/uploadMapTexture kao hipotezu za ciljano istraživanje, ne dokaz baga. Novi trace(2).zip nije mogao biti otvoren u izvršnom okruženju; trace analysis BLOCKED. Ne menjati renderer na osnovu toga.

## Zatvaranje posle integracije

D8 je odluka o kandidatu, ne dokaz konačnog merge-a. [SC-PMV-01](SC-PMV-01-POST-MERGE-VERIFICATION-STANDARD.md) dopunjava postojeći zapis nakon merge-a stvarnim SHA, CI i dokazima. D7 evidentira rezultat interne provere, a vlasnik donosi odluku D8. Bez potrebnih dokaza MERGED—UNVERIFIED; nema samostalnog merge/deploy/rollback.

## SC-EEG-01 — kandidat kontinuiteta
Vidi [SC-BEH-01](SC-BEH-01-PONASANJE-AGENATA.md#sc-eeg-01--izvršna-pouzdanost-i-kontinuitet-kandidat-27112026). Trajno izvršno stanje pripada istom decision recordu; UNKNOWN zahteva read-back pre retry; D8/PMV ostaju. Nije aktivirano.


### Razgraničenje izvršnog stanja i odluke — referenca na SC-EEG-01 (kandidat)

Jedan postojeći SC-DEC-01 zapis povezuje task/attempt, stvarni execution i governance identitet, odobreni scope, originalni dokaz poslednjeg potvrđenog efekta, zavisnosti i uslov nastavka. Za UNKNOWN/RECONCILE, drift, read-back, retry i internu proveru koristi dopunu u [SC-BEH-01 / SC-EEG-01](SC-BEH-01-PONASANJE-AGENATA.md); za freeze identitet koristi SC-INTEGRITY-01 §8, ne novi registar. SC-REPORT-01 je izvedeni prikaz, ne drugi autoritet. D8 i PMV su odvojeni od tehničkog stanja izvršavanja. Status kandidata, ne nova aktivna procedura.


## Live Site v13 read-only follow-up — 18.12.2026

- Site project `appgprj_6b201cbc026881918834d81c30b1779b`, version 13; source commit `664cc8362efd67f567f87a1a627aa5320a475489`; deployment `appgdep_6b258ccc20088191be7528b384f14646`. Deployment metadata reports successful publication; this is not source-code review.
- Sites read-only database overview returned binding `DB` and tables `coordination_audit`, `coordination_state`, `site_role_assignments`, `team_agents`, `team_messages`, `team_private_settings`, `team_tasks`. No D1 table rows/columns, secret values or task records were read through the database tool; task titles/status were visibly present in the authenticated UI.
- In the logged Chromium UI, `/team-chat/` banner reads: „Site DB veza je aktivna · zadaci i poruke se čuvaju. AI izvršioci su pauzirani.“ The page says ordinary task/message saving does not call AI; `@` mentions are stored as ordinary messages; no executors are registered; executor polling is rejected; existing ChatGPT `@mention` sessions are not connected. A normal chat/task save does not require an OpenAI key.
- A read-only refresh displayed two existing task entries as saved, sending paused, 0 attempts. No task or message was submitted, changed, or deleted. The dashboard displayed 0 open tasks and the handoffs page displayed none; the difference in task-list scope is **unresolved**, not evidence of data loss.
- The current UI no longer shows the older „Veza sa API-jem je aktivna“ banner observed in the earlier checkpoint. This does not show who changed it or prove the source logic. A short-lived Sites source repository credential was issued through the official Sites workflow but was not used for Git/network access, source read, write or publication. The standard TLS fetch had failed with `SSL certificate problem: self-signed certificate in certificate chain`; TLS verification was not disabled. No routes, direct read-after-write, executor API call, production database write, deployment action, formal D7/D8 review, or separate role ACK was performed.
- Team Collaboration and Defensive Auditor profiles were applied sequentially by one executor for this documentary review. No independent agent/channel handoff or ACK occurred; Organic Asset QA is N/A because there was no 3D asset.

**Classification:** UI states above are **OBSERVED** in the authenticated v13 page; binding/table names are **OBSERVED** by Sites inventory; underlying code path, table row counts, meaning of the dashboard counter, and route semantics remain **NOT VERIFIED**. The old v12 mismatch remains historical. No site or production data was changed.
