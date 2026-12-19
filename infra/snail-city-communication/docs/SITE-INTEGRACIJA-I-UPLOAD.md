# Site task integracija — postojeće funkcije, SQL cilj i granice

> **Ažuriranje vlasnika — 18.12.2026:** Worker D1 transport je povučen. Jedini održavani status i datirani dokazi, uključujući granice naknadnih provera, nalaze se u [MCP-CONNECTION.md](MCP-CONNECTION.md). Site binding `DB` nije uklonjeni Worker `COMM_DB`. Ne vraćati povučene resurse; istorijski nalazi ispod važe za svoj datum.


**Istorijski izvor:** Site v9 ZIP SHA-256 `522e90c49ce5bbdc7faca41ed90263d2925f0924c4ee011302e43a86efac6b7d` pregledan je read-only. Site v11/v12+ imaju odvojen status; v9 je istorijska referenca i nije patch baza za aktuelni build.

## Izabrani cilj

Vlasnički cilj je koristiti postojeći Site binding `DB` i tabelu `team_tasks`, bez paralelnog registra. Sites alat potvrđuje binding i ime tabele, ali ne otkriva kolone niti izvršava upis. Live Site v13 UI sada prikazuje postojeće zadatke kao sačuvane nakon osvežavanja; to potvrđuje funkcionalnost prikaza i učitavanja kroz UI, ali ova provera nije kreirala zadatak niti čitala direktno D1 redove.

**SQL konektor ostaje u ovom vodiču kao uslovni, neimplementirani predlog.** Izvor v13 nije pročitan, pa nije dokazano da li postojeći Site već ima odgovarajući serverski parametrizovani SQL poziv. Prvo pronaći vlasnika postojeće funkcije i proveriti šemu, autentifikaciju i dozvole. Samo ako ta provera dokaže nedostatak, predložiti najmanju korekciju koja koristi istu `DB`/`team_tasks` tabelu. Ne praviti paralelnu tabelu/bazu, REST rutu ili Worker/API Chat posrednik; ne tretirati Site `DB` čitanje kao dokaz API izvršilaca.

## Potvrđeno stanje veza

Izveštaj navodi javni model parametar `SC_AGENT_MODEL=gpt-4.1-mini`; to i postojanje tajne za obavijanje ključa ne dokazuju prisustvo ili ispravnost OpenAI API ključa. Vrednosti tajni nisu čitane.

- **Site baza:** binding `DB` i tabela `team_tasks` postoje; Sites alat ima read-only pristup inventaru, bez čitanja kolona/redova. Sam inventar ne dokazuje write path; v13 chat UI je zasebno prikazao dva postojeća zadatka kao sačuvana.
- **API pozivi izvršiocima:** prema potvrdi vlasnika **neaktivni / nisu konfigurisani**.
- **ChatGPT `@mention` agenti:** prema potvrdi vlasnika **nisu povezani sa Site chat-om**.
- **Raniji Site UI checkpoint:** v12 ekran je imao banner „Veza sa API-jem je aktivna · stanje se trajno čuva u D1“. Taj tekst je ukazivao na Site/D1 stanje, ne na OpenAI API pozive, izvršioce, agent ACK ili task izvršenje; sam po sebi nije bio read-after-write dokaz. **Aktuelni v13 UI checkpoint je izmenjen** i prikazuje Site DB vezu aktivnom, AI izvršioce pauziranim, a postojeće ChatGPT `@mention` agente nepovezanim (detalji ispod).
- **Worker D1 transport:** vlasnik je uklonio komunikacionu D1 bazu i `COMM_DB` binding 18.12.2026. Ograničeni naknadni Worker HTTP QA je potvrđen u [MCP-CONNECTION.md](MCP-CONNECTION.md); ne potvrđuje Site konekciju, DB upis ili izvršioce.

## Izvorni dokaz i QA granice

Site v13 source bajtovi i serverska autorizacija nisu pregledani u ovom zapisu; metadata identifikuje v13 source commit `664cc8362efd67f567f87a1a627aa5320a475489`. Vlasnik je odlučio da se nastavi izradom sledeće verzije postojećeg Site projekta, bez traženja arhive v13. v13 ostaje referentni live baseline dok kandidat ne prođe postojeće provere. Source treba otvoriti kroz zvanični postojeći Site source-repository workflow uz uključenu TLS proveru; ne graditi preko istorijskog v9 LAB paketa. Dok tačan source, šema, dozvole i bezbedan read-back nisu potvrđeni, ne menjati Site kod, bazu ni objavu. Bez toga nema izvršnog ili produkcionog prolaza. API/OAuth/Worker kod i COMM_DB evidencija opisuju istorijski, uklonjeni Worker D1 transport. Za stvarno izvršene naknadne ograničene Worker HTTP provere i neizvršene kontrole vidi [MCP-CONNECTION.md](MCP-CONNECTION.md); one nisu Site route/source QA. QA ZIP preflight navodi `team_tasks` među poznatim konfliktnim imenima i proverava ih samo u sintetičkom testu; to nije iscrpan inventar svih prilagođenih/preimenovanih registara niti živi Site šema/auth test. Pre mapiranja treba nezavisno pregledati čitav stvarni Site schema inventory.

## Provera javnog transporta Site-a — 18.12.2026 (read-only)

- Target je **postojeći** ChatGPT Site projekat `[Site project reference redacted]`, URL `[Site URL redacted]`. Ne mešati ga sa Cloudflare MCP Workerom.
- **Neuspeh lokalnog pristupa nije dokaz pada Site-a:** izolovani sandbox nema spoljašnji DNS (ni za `github.com`), a Cloudflare Browser Rendering servis za testove je odgovorio 429 `rate limit exceeded`. Ovo je istorijski rezultat posebnog Cloudflare Browser Rendering servisa, ne pravilo koje zabranjuje ili dokazuje dostupnost ChatGPT Work Cloud Browsera.
- Nezavisni [GitHub Actions eksterni Site probe #1](https://github.com/tihidon/test2/actions/runs/50207173112) proverio je DNS kontrole `github.com` i `chatgpt.com` (obe se razrešavaju) i stvarni Site domen (IPv4 + IPv6 razrešavanje). Stvarni HTTP GET odgovori bez prijave: `/` = **401**, `/team-chat/` = **401**, `/api/state` = **401**, HTML. To dokazuje **dostupan mrežni transport i privatni auth-wall**, ne uspešnu prijavu ili vidljiv UI iza zida.
- QA proba je bez kolačića, OpenAI ključa ili login pokušaja; loguju se samo HTTP status, redigovana destinacija preusmeravanja i bezbedna mrežna klasifikacija. Sadašnji automatizovani oracle odbija 404/5xx i neautorizovano javno izlaganje API-ja, ali privatni pristup smatra očekivanim.
- **Postojeći otvoreni zadatak se ne menja:** prijavljena novija Site v12+ funkcionalnost (Team Chat i vlasnički formular za OpenAI ključ) nije pregledana u prijavljenom Sites interfejsu niti je njen aktuelni source pročitan u ovoj sesiji. Site v9 ZIP SHA-256 `522e90c49ce5bbdc7faca41ed90263d2925f0924c4ee011302e43a86efac6b7d` je autentičan istorijski izvor, ali **ne** dokazuje bezbednost novog formulara. Site API key ne unositi pre provere server-side vlasništva, enkriptovanog skladištenja i server-only Responses API poziva.
- Dostupan ChatGPT Site treba pregledati u **autorizovanom/ulogovanom interfejsu** ili uz izvoz **tačnih bajtova aktuelnog Site v12+ izvora**, zatim lokalni Chromium na tim bajtovima, sigurnosni QA i odobreni publish kroz postojeći Sites projekat. Ne objavljivati kopiju u `test2` niti praviti paralelan DB.

**Status:** javni DNS/HTTP transport **POTVRĐEN**; anonimni zahtevi su vraćeni kao **401 HTML (OPAŽENO)**. Uspešna prijava, autorizovani sadržaj i ispravnost Site API-ja **NISU PROVERENI**; vlasnički formular/agent-runner **NIJE PREGLEDAN** (aktuelni source nije dostupan ovom izvršiocu), Site → Worker **NIJE POTVRĐENO**, stvarni odgovor agenta **NOT RUN**. Ništa od ovoga nije nezavisan D7 dokaz niti odobrenje za unos tajne.

## Jasan UI statusni ugovor — Site `/api/state` (dokumentacioni QA, 18.12.2026)

**Ažuriranje:** ovo je prvobitni kriterijum pre novijeg read-only pregleda Site v13. Aktuelni v13 ekran sada razdvaja aktivnu Site DB vezu od pauziranih AI izvršilaca; detalji i granice dokaza su u odeljku „Live read-only checkpoint — Site v13“ ispod. Ovo ne potvrđuje source implementaciju.

Ovo su kriterijumi za **postojeći Site**, ne tvrdnja da je izmena učitana, objavljena ili odobrena. Prvo učitati aktuelni Site v12+ izvor i identifikovati postojećeg vlasnika statusa; proširiti taj izvor bez novog frontenda, paralelne baze ili promena postojećeg `/api/state` ugovora. Izvor statusa mora biti stvarni server-side rezultat, ne vrednost hardkodovana u browseru.

| Dokaz iz stvarne provere | Ispravan prikaz | Šta se ne sme tvrditi |
|---|---|---|
| Anonimni zahtev vraća `401` i HTML | **Potrebna prijava**; API iza autentifikacije nije testiran | **NIJE POVEZANO**, **API NE RADI**, **ONLINE** |
| Prijavljeni zahtev vraća `401` | **Sesija nije važeća / prijavi se** | **API ne radi** bez dodatne provere |
| Prijavljeni zahtev vraća `403` | **Pristup odbijen** | **Server nedostupan** |
| Mrežna greška, timeout ili validiran `5xx` | **Veza trenutno nije dostupna**; vreme probe i bezbedan opis greške | **Povezano**, **Poruka poslata** |
| `200`, ali nevažeći JSON, pogrešna šema ili zastareo odgovor | **Nevažeće ili zastarelo stanje** | **Sinhronizovano** |
| `200` i validan Site state JSON | **Site state učitan** uz vreme i poreklo; svaku eksternu integraciju proveriti nezavisno | **Svi agenti povezani** |
| Nije provereno da li Site → Worker adapter postoji ili radi | **NEPROVERENO** za tu integraciju | **NIJE POVEZANO** ili **ONLINE** bez provere |
| Potvrđeno je da Site → Worker adapter nije konfigurisan ili da nedostaje neophodna veza | **NIJE POVEZANO** za tu integraciju | **Worker povezan** samo zato što `/health` radi |
| Funkcionalnost je namerno isključena | **API NEAKTIVAN** | **Greška u povezivanju** |
| Zadatak trajno zapisan, bez ACK-a primaoca | **Poslato u evidenciju — čeka prijem** | **Agent primio**, **Agent odgovorio** |
| Postoji poseban potvrđen ACK i odgovor | Prikazati **Primljeno**, zatim **Odgovoreno**, i zaseban **Read-back** tek nakon potvrde | Podrazumevati odgovor iz samog `queued` statusa |

UI mora prikazati tekst i vreme poslednje uspešne provere ili **Nikada potvrđeno**; semantičke kontrole/fokus i poruke ne samo bojom. Ne prikazivati server tajne, tokenske vrednosti, raw greške ili korisničke identifikatore u javnom JSON-u. Nema klijentskog direktnog slanja na `COMM_DB` niti samostalnog pokretanja agenta putem UI prikaza.

**Izvršni dokaz koji već postoji:** [nezavisni javni Site probe #1](https://github.com/tihidon/test2/actions/runs/50207173112), 18.12.2026: DNS razrešen, `/`, `/team-chat/` i `/api/state` vratili su `401 text/html` bez prijave. To je dokaz **transportne dostupnosti i odbijanja anonimnog zahteva (401)**, ne dokaz da je prijava uspešna ili da kompletna autentifikacija ispravno radi. **NOT RUN za prijavljeni UI i Site state JSON**. Nije pokušano zaobilaženje prijave; nema validnog API JSON tela ni Site source v12+.

**Uslov zatvaranja:** autorizovani Site source i upis u postojeći projekat → analiza vlasnika i minimalni patch → prava/šema/negativne kontrole → Chromium desktop i mobilni screenshot → objavljeni build read-back → interni D7 pregled originalnih dokaza (Reliability), uz zaseban read-only audit po potrebi → odluka vlasnika. Bez njih: **Site UI korekcija NIJE URAĐENA**.


## Jedinstveni izvršni plan — Team Chat status, SSOT i pouzdan Site source (18.12.2026)

**Vlasnički cilj:** popraviti **postojeći** `/team-chat/` na postojećem Site projektu `[Site project reference redacted]`, tako da korisniku ne prikazuje lažnu aktivnu vezu sa izvršiocima, zatim dokazno proveriti prikaz. Ovaj odeljak je **jedini operativni plan za PR #43**, ne novi standard ili registar. Formalna evidencija odluka ostaje u **SC-DEC-01**. Nema novog Site-a, paralelnog DB-a, novih API ključeva, aktivacije API-ja, migracije, upisa u D1 niti izmene igre.

**Izvori i provenijencija:**
- Osnovni SSOT pregled (jedan izvršilac, 18.12.): `test2@186c55b462672c5983942b0875197e9ffc9618b8` i `agenti@bfc322f277a7cca9c4c59332599faebe7ddd0f42`, 17 pročitanih ključnih dokumenata; [SC-BEH-01 linija 235](../../../docs/tehnika/standardi/SC-BEH-01-PONASANJE-AGENATA.md) je imala nepostojeći link. Na **ovoj PR grani** link je ispravljen ka stvarnom katalogu u `tihidon/agenti`; nije izmenjen tekst pravila.
- **Istorijski status v12 — zamenjen novijim opažanjem:** raniji `/team-chat/` banner „Veza sa API-jem je aktivna · stanje se trajno čuva u D1“ odnosio se na v12 checkpoint, ne na trenutno opaženi v13 ekran. Aktuelni read-only v13 prikaz naveden u odeljku „Live read-only checkpoint — Site v13“ glasi „Site DB veza je aktivna · zadaci i poruke se čuvaju. AI izvršioci su pauzirani.“ Vlasnik potvrđuje da API izvršioci nisu konfigurisani, a ChatGPT `@mention` agenti nisu povezani. Ni jedan banner sam ne dokazuje uspešan upis/read-after-write ili izvršenje agenta.
- **Istorijski read-only D1 nalaz pre uklanjanja Worker D1 (18.12.2026):** komunikacioni Worker je tada koristio `COMM_DB` odvojeno od Site `DB`. Tadašnji read-only nalaz beležio je jednu owner koordinacionu vezu i nula poruka/potvrda; tabele `tasks` i `task_events` nisu potvrđene. Vlasnik je kasnije uklonio tu bazu i binding; ovi brojevi nisu trenutno stanje i ne određuju broj Site izvršilaca. Site DB nije menjan.
- **Ograničenja izvršenja:** pri pokušaju Site source-a u odobrenom Git okruženju tim je dobio `SSL certificate problem: self-signed certificate in certificate chain`. Tim nije isključio TLS provere niti promenio fajlove/ključeve. Moja izolovana mrežna proba nije razrešila domen, spoljni GitHub Actions javni test je potvrdio anonimni HTTP 401, a Cloudflare Browser Rendering screenshot je vratio HTTP 429. To su tri **različita** rezultata; nijedan nije dokaz sadržaja prijavljenog interfejsa.

### Zaključani cilj prikaza — odvojene sposobnosti

| Stvarna proverljiva činjenica | Prikaz u Site Team Chat-u | Zabranjeni lažni zaključak |
|---|---|---|
| Site server uspešno čita sopstveni D1 `DB` | **Site baza: dostupna**; vreme poslednjeg čitanja | Iz ovoga ne izvoditi „API izvršilaca je aktivan“ |
| `DB` binding postoji, ali nema uspešnog read-back-a u toj proveri | **Site baza: neprovereno** / greška čitanja prema stvarnom nalazu | Ne proglašavati čitanje uspešnim samo iz konfiguracije |
| Banner prijavljuje Site/D1 vezu i čuvanje stanja u D1 | **Site/D1 status: AKTIVAN** | Sam banner ne dokazuje task upis ili read-after-write |
| Nedostaje konfiguracija/ključ za pozivanje izvršilaca | **Pozivanje izvršilaca: NEAKTIVNO — NIJE KONFIGURISANO** | „Veza sa API-jem je aktivna“ |
| Registrovanih izvršilaca nema | **Registrovani izvršioci: 0** (samo ako broj potiče iz stvarnog server odgovora) | „Izvršioci dostupni“ |
| ChatGPT `@mention` agenti nisu povezani na ovaj Site chat | **ChatGPT agenti: NISU POVEZANI SA SITE CHAT-OM** | „Komunikacija sa agentima je aktivna“ |
| Udaljeni Worker `/health` odgovori, ali Site adapter nije potvrđen | **Worker: zasebna usluga; veza sa Site-om NEPROVERENA ili NIJE POVEZANA prema dokazu** | Worker health = agent ACK |
| Anonimni GET vraća `401` HTML | **Potrebna prijava** (ako korisnik nije prijavljen) | „Site API ne radi“ |

Dok ne postoje potvrđena registracija, dozvole, konfiguracija i stvarni poziv, **ne slati testne poruke agentima**. Svaki status mora imati vlasnika, poreklo podataka i datum poslednje provere; ne izvoditi status iz jedne globalne promenljive `apiActive`. Ako stanje nije moguće očitati, prikazati **NEPROVERENO**, ne lažno pozitivno ni lažno negativno.

### Izvršenje redom — jedan pisac po fajlu, bez preskakanja

| Korak | Odgovorna stručna uloga / konkretna radnja | Obavezni dokaz za zatvaranje | Trenutno stanje |
|---|---|---|---|
| **S0 — baseline** | Koordinator + Site/Chromium QA: potvrdi projekat/URL, screenshot celog `/team-chat/` i mobilnog prikaza, redigovani DOM ili API state, stanje `DB`, ID trenutnog builda i tačnu grešku. | Screenshot, URL, vreme, verifikovan build/SHA, bez tajni. | Dostavljeni dijagnostički izveštaj beleži autentifikovani Chromium prikaz i screenshot prikazan u toj proveri; originalni screenshot fajl nije priložen ovom PR-u. |
| **S1 — TLS/proveren source za sledeću verziju** | Engineering/Architecture: zvanični Sites source workflow, uključen TLS, potvrda branch-a i source/build identiteta kandidata; ne objavljivati. | TLS checkout, commit i Site version read-back, build i deployment status. | **URAĐENO ZA KANDIDATA:** v13 baseline source `664cc8362efd67f567f87a1a627aa5320a475489` pročitan uz TLS; kandidat `0c067a7fea82e1800af3728cb9460892d8fa1177` izgrađen i sačuvan kao v14. Read-back: `deployment_id: null`; v13 ostaje live. Funkcionalna QA i objava nisu deo ovog prolaza. |
| **S2 — utvrdi postojeći statusni vlasnik** | Engineering: pronađi komponentu i route za Team Chat status i evidentiraj čitaoce baze i status izvršilaca. | Tačne putanje, ruta, uslovi i pozivaoci; ne uvoditi duplu statusnu logiku. | **URAĐENO STATIČKI:** `web/team-chat.html` poziva `GET /api/team/state`; obrada je u `server/agent-coordination-api.js`, uključena u worker template. Ruta čita `team_tasks` i `team_agents` iz postojećeg `DB`. Izvršioci ostaju pauzirani; pregled koda nije dokaz runtime/write ili agentskog ACK-a. |
| **S3 — najmanja Site korekcija** | Engineering + Design: izmeni postojeći statusni prikaz da razdvoji Site/DB stanje od izvršnog API-ja i `@mention` veza, bez aktivacije API-ja ili ključeva. | Minimalni diff, baseline/kandidat, bez promene `DB`/secrets; vizuelna provera kandidata. | **DELIMIČNO:** v14 kandidat menja naziv u „Timski čet · Site DB“ i početni/neuspešni status; ne menja status izvršilaca, API ni bazu. Candidate build PASS; prikaz v14 u Chromium-u NIJE PROVEREN. Nema objave. |
| **S4 — SSOT i dokumentacija** | SSOT Check: popravljen vlasnički link kataloga `cases.json` i čitljiv ulaz `docs/README.md`. Ručno/skriptno preko originalnog GitHub contents/tree API-ja pregledano **126/126 Markdown fajlova aktivne `test2` PR grane i 701 lokalna Markdown linka**; potvrđeno i ispravljeno **86/86 nepostojećih lokalnih ciljeva u 23 istorijske referentne kopije**, uz 3 odbačena lažno pozitivna JS pogotka. Održavani Python Reliability/D7 alati nalaze se u `tihidon/agenti`, ne u `test2/tools/reliability`: četiri aktivna dokumentaciona ulaza su preusmerena. **16/16 proveravanih kanonskih sidrišta** odgovara stvarnim naslovima. Glavni `.ssot.yaml` ne postoji u aktivnim korenima; preostali `agenti` Markdown (697) i pravi `ssot_check.py pointers --root` nisu izvršeni na potpunom checkout-u. | Read-back na finalnom PR HEAD-u: novi Git blob i putanje, sačuvana istorijska provenance, originalni CLI stdout/exit code i odvojeni semantički SSOT pregled kada je checkout dostupan. | **Linkovi test2 i vlasništvo alata ISPRAVLJENI; ciljano read-back linkova na završnom PR HEAD-u pokrio je 35/35 izmenjenih Markdown fajlova: 278 relativnih putanja do fajla/direktorijuma provereno je bez promašaja. Dodatne sidro-samo reference i spoljni URL-ovi nisu validirani. Pun SSOT CLI i svi `agenti` izvori DELIMIČNO/NOT RUN; formalni D7 nije izvršen.** |
| **S5 — stvarna negativna i pozitivna QA proba** | Chromium QA + QA Assurance: proveri šest statusnih slučajeva ispod, desktop i mobilni prikaz, čitač ekrana/fokus, smanjeno kretanje, bezbedan logging. | Test rezultati na tačnom source-u/build-u, screenshotovi i redigovani browser log; posle objave ponovljen read-back. | **Delimično:** v13 statusni ekran i postojeći zadaci vizuelno su opaženi; puna matrica, mobilni/tastatura, direktni `/api/state` i izvorni logovi nisu provereni. |
| **S6 — CI/bezbednosni pregled** | Engineering + QA Release: svaki novi PR HEAD ima zaseban CI dokaz, bez prenošenja PASS-a sa prethodnog SHA; proveriti diff, linkove, i kod docs-only promene potvrditi da runtime nije izmenjen. Istorijski OAuth timeout ostaje istorijski neuspeh, bez prikrivanja. | Zahtevani jobovi na **tačnom završnom PR HEAD-u** moraju imati terminalni SUCCESS, uz originalne logove; Site vizuelni rezultat je **zaseban** gate koji repo CI ne dokazuje. | **Proveren PR HEAD `fcadd469a76441973250bf0e9f3b71e667cf6ab2`**: [OAuth CI #50345742885](https://github.com/tihidon/test2/actions/runs/50345742885) SUCCESS i [Prototype CI #50345742882](https://github.com/tihidon/test2/actions/runs/50345742882) SUCCESS; oba s proverenim koracima. **Posle ovog SHA nastale su nove dokumentacione korekcije; njihov CI mora biti očitan na novom završnom HEAD-u.** Site test nije izvršen. |
| **S7 — interna D7 provera i prihvatanje** | Reliability vodi **internu D7 proveru originalnih dokaza** u skladu sa SC-DEC-01; Defensive Auditor se po potrebi uključuje odvojeno samo nad odobrenim redigovanim statičkim dokazima. Vlasnik donosi D8 odluku o merge-u i Site upload-u. | Identitet provere, originalni nalaz, interna D7 evidencija, zasebni ACK samo ako je drugi akter stvarno učestvovao, vlasnička odluka i objavljeni build/hash i screenshot. | **Interni ciljani dokumentacioni pregled pokrenut u istoj sesiji; D7 provera prijavljenog Site runtime-a NIJE IZVRŠENA.** |

**S5 test oracle (stvarni UI, bez upisa):** (1) `DB` radi, ključ ne postoji, 0 izvršilaca → status baze dostupan, izvršni API neaktivan, agenti nepovezani; (2) `DB` ne može da se pročita → baza nedostupna/neproverena, nikad automatski „API aktivan“; (3) anonimni `401` → potrebna prijava; (4) validan `/api/state` JSON bez konfiguracije → funkcije prikazane odvojeno; (5) mrežni timeout → greška vremenski označena bez otkrivanja tajni; (6) desktop + mobilni i tastatura → svi statusi čitljivi tekstom, ne samo bojom. Pozitivan test stvarne agentske komunikacije dolazi **isključivo kasnije**, uz poseban odobren opseg i stvarne autorizovane izvršioce.

**S1 bezbednosna zabrana:** nikad `GIT_SSL_NO_VERIFY=1`, `git -c http.sslVerify=false`, lokalni lažni CA, kopiranje privatnog ključa u Git, direktan klijentski D1 pristup ili upis kroz `COMM_DB` u pokušaju da se promeni Site `DB`. Ne pokretati novi Site deploy ili odobravati token radi dijagnostike.

### Tim, kanal i proverljiva predaja

- **Koordinator / jedini trenutni izvršilac:** održava ovaj dokument i postojeći [PR #43](https://github.com/tihidon/test2/pull/43); PR komentar je predaja nalaza i zadatka u GitHub-u, **ne** potvrda da ga je drugi agent primio.
- **Site Engineering/Architecture:** izvršilac S1–S3 kada potvrdi pristup aktuelnom Site source-u; tražena predaja: TLS/source identitet, vlasnik statusne funkcije, minimalni diff, rollback.
- **SSOT Check:** S4; link i source ownership provereni bez kopiranja kataloga.
- **Chromium QA + QA Assurance / dizajn:** S0/S5/S6; stvarni browser prikaz, screenshot, negativni slučajevi i pristupačnost.
- **Defensive Auditor:** read-only pregled redigovanog izvoda; bez samostalnog korišćenja mreže ili izvršenja; **nema zasebnog ACK-a u ovoj predaji**.
- **Training Agent:** iz potvrđene greške pravi svežu obuku „DB postoji ≠ izvršni API aktivan“, bez proglašenja aktivacije ili kvalifikacije; **nema zasebnog ACK-a**.
- **Organic Asset QA:** **N/A** za ovaj isključivo Site UI/API slučaj; nema GLB/rig/animacije za proveru, i ranije učitan profil nije dokaz stručnog izvršenja.

**Definicija URAĐENO:** (a) stvarni aktuelni Site source je identifikovan, (b) statusni prikaz iz S3 je izmenjen na izvornom buildu i objavljen **samo po D8**, (c) svi S5 slučajevi i prava autentifikovanog korisnika su dokazani screenshotom/logom, (d) nema dupliranog DB/status vlasnika i nije aktiviran neodobren API, (e) CI, nezavisan pregled i post-deploy read-back su prošli. **Dok nedostaje bilo koji dokaz, ukupni zahtev je DELIMIČNO ili NIJE URAĐENO — nikada GOTOVO.**


## Odluka vlasnika — sledeća verzija postojećeg Site-a (19.12.2026)

Za nastavak se pravi sledeći kandidat verzije na **postojećem Site projektu**. Nije potrebno tražiti niti rekonstruisati source arhivu v13. v13 metadata i UI ostaju istorijski/live baseline dok nova verzija nije pregledana i objavljena. Source se uzima kroz postojeći Sites source-repository workflow uz TLS proveru; trenutni audit beleži da standardni Git pristup ranije nije prošao zbog CA greške, pa checkout i izrada kandidata još nisu dokazani. Ne koristiti v9 LAB derivative kao zamenu: audit beleži da mu nedostaju aktuelne Team Chat rute/tabele. Nema izmene produkcijskog koda, baze ili deploy-a ovim dokumentacionim dopunama.

## Live read-only checkpoint — Site v13 (18.12.2026)

- Sites verzija **13**, source commit `664cc8362efd67f567f87a1a627aa5320a475489`, deployment `appgdep_6b258ccc20088191be7528b384f14646`. Ovo identifikuje objavljeni checkpoint, ali ne znači da je njegov source checkout pregledan.
- Sites alat potvrđuje binding `DB` i tabele `coordination_audit`, `coordination_state`, `site_role_assignments`, `team_agents`, `team_messages`, `team_private_settings`, `team_tasks`. **Nijedna tabela/kolona/red nije čitana** ovom proverom.
- U prijavljenom Chromium Site UI, `/team-chat/` prikazuje: **„Site DB veza je aktivna · zadaci i poruke se čuvaju. AI izvršioci su pauzirani.“** Dodatno navodi da obična poruka/zadatak ne poziva AI, `@` se čuva kao obična poruka, izvršioci nisu registrovani, njihovo polling pozivanje je odbijeno, a postojeći ChatGPT `@mention` agenti nisu povezani. OpenAI ključ nije potreban za obično čuvanje poruka i zadataka.
- Posle read-only osvežavanja, chat je prikazao **dva postojeća zapisa** označena „Sačuvano · slanje pauzirano“, sa 0 pokušaja. Ovaj izvršilac nije kreirao, slao, menjao ni brisao zapise.
- Kontrolna tabla istovremeno prikazuje **0 otvorenih zadataka**. Pošto se chat zapisi prikazuju kao sačuvani, a ne kao otvoreni, razlika može zavisiti od statusnog opsega; ta semantika nije potvrđena iz source-a. Zabeležiti kao **neobjašnjenu razliku obima prikaza**, ne kao dokaz gubitka podataka.
- Ovo je korisnički vidljiv statusni napredak u v13: prethodna tvrdnja da Team Chat još pokazuje staru formulaciju „API veza aktivna“ važi za raniji checkpoint, ne za zatečeni v13 ekran. Promenu nije napravio ovaj dokumentacioni rad. Navigacioni naziv „Agent chat · API“ ostaje prisutan i može zahtevati terminološku proveru.
- Aktuelni source nije pročitan: raniji standardni TLS fetch prijavio je `SSL certificate problem: self-signed certificate in certificate chain`. TLS provera nije isključena. Nije izvršen test ruta, direktan read-after-write, test API izvršioca, write, deploy ili formalna D7/D8 kontrola.

**Zaključak:** v13 UI trenutno razdvaja aktivnu Site/D1 vezu od pauziranih AI izvršilaca i nepovezanih ChatGPT agenata. SQL procedura ostaje uslovna dok source/schema/auth pregled ne utvrdi da li već postoji odgovarajuća implementacija.


## Dopuna — Site v14 kandidat i ponovna CI provera (19.12.2026)

Ova dopuna ažurira ranije statusne rečenice koje su govorile da Site source nije pregledan i da kandidat nije napravljen. Te tvrdnje su bile tačne u trenutku upisa, ali su sada prevaziđene.

- Site v13 source checkpoint 664cc8362efd67f567f87a1a627aa5320a475489 otvoren je read-only. TLS provera ostala je uključena; odobreni CA bundle rešio je problem lanca sertifikata.
- Kandidat je source commit 0c067a7fea82e1800af3728cb9460892d8fa1177, sačuvan kao Sites v14. Arhiva SHA-256: 71a3fbacc565d29b02983dda572ad32b06cd445f1b66385db8ac3470f3c6ab92; 6 fajlova, 225280 bajtova. Read-back potvrđuje deployment_id: null i nema kandidatnog screenshot-a. v13 ostaje poslednji potvrđeni live deployment.
- Kandidatni diff menja navigacioni naziv i naslov u „Timski čet · Site DB“, početno stanje prikazuje kao proveru, a grešku kao nepotvrđen status. Nisu menjani API rute, DB šema/podaci, ključevi ni izvršioci. Build python3 scripts/build_worker.py je uspeo; git diff --check nije prijavio grešku. Funkcionalni testovi kandidata nisu pokrenuti.
- Read-only Chromium pregled v13 pokazao je četiri postojeća sačuvana reda i nula registrovanih izvršilaca. Kandidat v14 nije vizuelno pregledan: lokalni preview nije bio dostupan cloud browser-u, a lokalni Chromium binarni fajl nije instaliran. Vizuelna QA v14 zato ostaje **NIJE URAĐENA**.
- Team API izvršioci su pauzirani; nema agentskog ACK-a niti potvrđene nezavisne D7 kontrole. D8 odluka i objava nisu izvršene.
- Ponovni CI pregled test2/main na commit-u 39eb85fac70d46699546d9cc366b6fe82437da50 vratio je Prototype checks run [#50436223451](https://github.com/tihidon/test2/actions/runs/50436223451) kao **success**. Job verify i koraci „Run game regressions“ i „Test the browser game“ su prošli. Ovo je CI za test2/main, ne runtime ili vizuelna QA potvrda Sites v14.

**Trenutni status:** Site v14 kandidat je sačuvan, nije objavljen; v13 ostaje live. Kandidatni build je uspeo, ali funkcionalna/vizuelna QA, nezavisni D7 i vlasnička D8 odluka ostaju otvoreni.