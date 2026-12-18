# API Chat — istorijski QA i D7 predaja

> **Ažuriranje vlasnika — 18.12.2026:** Vlasnik je uklonio komunikacionu D1 bazu i Worker binding `COMM_DB`. Read-only Cloudflare provera u trenutno povezanom nalogu vratila je praznu listu D1 baza; podešavanja Workera `snail-city-communication` nemaju D1/`COMM_DB` binding. Poseban Sites read-only inventar i dalje prikazuje Site binding `DB` i tabelu `team_tasks`; Site baza nije isto što i uklonjeni Worker DB. Ovaj zapis ne tvrdi da je ponašanje celog Worker-a ili Site runtime-a testirano posle uklanjanja. Ne vraćati bazu/binding, migracije ili agentski transport bez nove vlasničke odluke. Raniji deployment, binding i test podaci ispod su istorijski dokaz na datum koji navode.


Istorijski status: ZADRŽI ZA QA; prethodni Worker D1 nalazi su datirani i ne važe kao trenutni runtime dokaz.

## Ranije potvrđeno pre uklanjanja Worker D1 (istorijski read-back)
- D1 `snail-city-communication`, UUID `[historical infrastructure ID redacted]`, region EU, tabele `agents`, `messages`, `task_receipts`.
- Worker `snail-city-communication`, binding `COMM_DB` read-back.
- HTTP `/health`: 200, `ok:true`; anonimni `/v1/agents`: 401.
- D1 izdvojeni testni upis → novo čitanje → čišćenje: PASS; produkcione tabele ostale prazne.
- Node 22 izolovani testovi: 6/6 PASS sa lokalnim SQLite adapterom; nije Live Site.
- Postojeći Site v9 je zaseban source sa Site D1. Nema odobrenja za prepisivanje.
- Cloudflare Access: `access.api.error.not_enabled`; nema autorizacije za uključivanje pretplate.

## Otvorene kontrole — ponovna provera potrebna posle uklanjanja D1
**Ažurirano stanje 18.12.2026:** Stvarni agent A→B→A/ACK, zasebni Defensive Auditor, interna Reliability/D7 provera **stvarne komunikacije i Site runtime-a**, kao i vlasnički D8 **NISU DOKAZANI** (ciljani dokumentacioni D7 pregled PR #43 se ne prenosi na živ sistem). Aktuelni Site source (prijavljena novija v12+ verzija), njegov UI patch/read-back, zaseban Site upload i prijavljeni Chromium prikaz **NISU IZVRŠENI**. **Za razliku od starijeg checkpointa:** [Worker PR #38](https://github.com/tihidon/test2/pull/38) je MERGED i [post-merge CI](https://github.com/tihidon/test2/actions/runs/50192288046) je SUCCESS za integrisani SHA `adf8780cdba3489edd340337ce84f61b63da0cde`; pre-removal read-only deployment je tada pokazivao Worker v15 (100%); posle uklanjanja D1/binding-a rute i deployment nisu ponovo provereni. To NIJE Site deploy niti formalna D7 potvrda. Raniji izolovani 6/6 i Site v11 statusi iz ovog dokumenta ostaju datirani istorijski dokazi, ne tekući gate.

## Uloge
Architecture/Engineering — stvarni kod i mreža. Coordinator — identitet i handoff. SSOT — jedan vlasnik i linkovi. Defensive Auditor — statički, redigovano, bez mreže, shell-a ili upisa. Reliability — interna D7 provera originala po SC-DEC-01 (drugi agent nije univerzalni preduslov). Vlasnik — D8 i odobrenje objave.

Ne predstavljati lokalne sintetičke testove kao komunikaciju stvarnih agenata.

## Izmena na PR #38 — nova transportna implementacija (QA kandidat)
- Dodata migracija `migrations/0001_task_results.sql`, koja povezuje završnu poruku sa izvornim zadatkom preko `result_message_id`.
- Dodate rute `POST /v1/tasks/{id}/start` i `POST /v1/tasks/{id}/resolve`, dostupne samo potvrđenom primaocu izvornog zadatka.
- Terminalni rezultat i izmena statusa upisuju se u isti D1 `batch()`, uz idempotentnu ponovljenu predaju. Izvorni zadatak ostaje u `queued` dok primalac ne pošalje ACK.
- CI #147 (`50173324607`) na implementacionom HEAD-u završio se SUCCESS: 36/36 Node testova ukupno, uključujući 10 API Chat kontrola (8 Worker + 2 client). U odvojenoj lokalnoj razvojnoj kopiji izvršeno je 12/12 API Chat kontrola; različiti fixture fajlovi nisu identični i lokalne kontrole nisu upisane u CI kao 12/12. Nema dokaza o realnoj komunikaciji agenata niti Site integraciji.
- Izolovana komunikaciona D1 je imala 0 agenata, 0 poruka i 0 zadataka pre aditivne migracije; `result_message_id` i indeks su primenjeni i pročitani. Site-managed `DB` nije dirnut. U tadašnjem transportnom checkpointu verzija `[historical infrastructure ID redacted]` imala je 100% prometa; **kasnije potvrđeni aktivni Worker je v15**, što je zasebna činjenica; `/health` HTTP 200. Ponavljani browser-poziv zaštitne rute dobio je Cloudflare 429 (rate limit), tako da sveža negativna HTTP kontrola nije uspešno završena. Nema realnih agent kredencijala niti live Site-Chat integracije.
- Za trajno izdanje nedostaju: reverzibilna migraciona procedura sa snapshot/back-up dokazom, nadzor, rotacija kredencijala, proverena URL/origin integracija i odvojena Site objava. Bez spajanja i aktivacije sajta po samom uspehu CI.


## Interni D7 ciljani pregled PR #43 — 18.12.2026

**Režim:** interna dokumentaciona/evidenciona D7 dijagnostika, *ne* formalna kvalifikacija evaluatora, nezavisna revizija druge sesije ili odobrenje produkcije. Jedan stvarni izvršilac proverava originalne GitHub izvore, read-only Cloudflare evidenciju i upis na istu PR granu. Izvršilac izmena i proveravač ovog kruga nisu nezavisni. Normativni izvor: [SC-DEC-01](../../../docs/tehnika/standardi/SC-DEC-01-LANAC-ODLUCIVANJA.md), [SC-REL-01](../../../docs/tehnika/standardi/SC-REL-01-AGENT-RELIABILITY.md). Cilj: `tihidon/test2` PR #43, baza `186c55b462672c5983942b0875197e9ffc9618b8`, kandidat grana `docs/site-api-authwall-status-20261218` (finalni SHA proverava se zasebno). Bez Site source-a, ključeva, stvarnih poruka i DB upisa.

| ID | Proverena tvrdnja / dokaz | D7 nalaz | Granica ili radnja |
|---|---|---|---|
| D7-S01 | `test2/AGENTS.md` navodi `test2` kao aktivni, `test1` istorijski; [docs indeks](../../../docs/README.md) ima jasno označen istorijski odeljak koji pominje `test1` kao primarni | **PASS (u kontekstu istorijskog ograničenja)** | Ne pretvoriti istorijski indeks u važeće pravilo; prethodni citat bez konteksta je pogrešan. |
| D7-S02 | `SC-BEH-01` relativni link je vodio na nepostojeći `test2/tools/reliability/cases.json`; stvarni katalog postoji u `agenti/agenti-GPT/tools/reliability/cases.json` | **PASS nakon ispravke na PR grani** | Ne kopirati katalog, proveriti post-merge read-back; kopija na main i dalje je stara dok PR nije spojen. |
| D7-S03 | **Istorijski pre uklanjanja D1:** Read-only Cloudflare GET deploymenta: v15 `[historical infrastructure ID redacted]` 100%, starija v13 0% | **PASS — samo tadašnji transportni deployment identitet** | Ne znači Site integraciju niti uspešnu ljudsku GitHub OAuth prijavu. |
| D7-S04 | **Istorijski pre uklanjanja D1:** Read-only D1 `COMM_DB`: `agents=1`, `oauth_agent_links=1`, `messages=0`, `task_receipts=0`; `tasks` i `task_events` nisu prisutne; `rows_written=0` | **PASS — tadašnje stanje te D1 baze** | Unified Ledger je implementacioni kandidat; ne tvrditi produkcionu `0003` migraciju; Site `DB` nije isto. |
| D7-S05 | Site `/team-chat/` prikazuje API „aktivan“ uz nedostajuću konfiguraciju i nepovezane agente, prema izveštaju druge sesije koji je preneo vlasnik | **BLOCKED — originalni Site screenshot/build nije primljen ovde** | Nalaz tima se čuva, ali bez izmišljene samostalne vizuelne potvrde; S0–S3 i S5 ostaju otvoreni. |
| D7-S06 | **Istorijski pre uklanjanja D1:** API OAuth `/authorize` ranije 503, kasnije 200 consent; istorijski/aktuelni statusi u README-u nisu smeli da se mešaju | **PASS — ispravljen statusni prikaz u kandidat-dokumentaciji** | Realni `snail_identity` i dve nezavisne agentske sesije **NOT RUN**. |
| D7-S07 | SSOT check svih izvornih dokumenata i pravi prijavljeni Chromium screenshot | **NOT RUN — puni audit i runtime UI test** | Aktivni koreni nemaju glavni `.ssot.yaml`; CLI/semantički pregled svih izvora tek uz verifikovani checkout; Cloudflare screenshot proba imala 429. |
| D7-S08 | CI/merge/D8/objavljeni Site read-back za tačan konačni PR HEAD | **NOT RUN — release gate** | Dokumentacioni PR #43 Draft; posle svakog upisa ponovo proveriti CI na završnom HEAD-u; bez merge-a ili Site deploy-a iz ovog pregleda. |
| D7-S09 | Na baznom kandidat commitu `b293a9fcd01ff288dfe8874f790a4c468a241f84` pregledano je **126 Markdown fajlova / 701 lokalna Markdown linka** u celom `test2`. **86 lokalnih ciljeva nije postojalo**, uglavnom u relocated kopijama `.agents/skills/**/references/`; **3 regex pogotka** bili su JS tekstovi u `registry-snapshot.md`, ne Markdown linkovi. | **PASS — dokumentacioni linkovi popravljeni na PR #43** | **86/86** stvarnih grešaka ispravljeno u **23 fajla** (samo link target, bez kopiranja normativnog sadržaja); kontrolni read-back svih 23 na novom commitu daje **0 nepostojećih lokalnih ciljeva**. Ostali neizmenjeni `test2` Markdown fajlovi su već prošli proveru baznog tree-a. CLI `ssot_check.py` nije pokretan. |
| D7-S10 | `SC-REL-01`, `agent-reliability/SKILL.md`, `test2/tools/reliability/D7-README.md` i SC-BEH-01 su upućivali na nepostojeće lokalne `test2/tools/reliability/{cases.json,d7_local.py,check_evidence.py,check_decision.py}`. | **PASS — vlasnik skripti i putanje ispravljeni** | Potvrđen Git tree u `tihidon/agenti/agenti-GPT/tools/reliability/`; refaktorisane samo dokumentacione putanje ka postojećem održavanom izvoru; stvarni Reliability/D7 skript i formalni evaluator nisu ovde izvršeni. |
| D7-S11 | Linkovi do sekcija standarda `#...` nakon ispravke usmeravanja moraju pokazivati na stvarne naslove. | **PASS — 16/16 proverenih kanonskih sidrišta** | Pronađeni konkretni Markdown naslovi u `test2/docs/README.md`, SC-RAD, SC-FUNC, SC-ARCH, SC-AGENT, SC-REND, SC-CODE, SC-DEC i SSOT pravilu. Dodatna web host provjera nije izvedena. |

**Prebrojavanje 11 ugovorenih slučajeva:** 8 `PASS` (ograničeni i dokumentovani), 1 `BLOCKED`, 2 `NOT RUN`. Ovo je *ručno prebrojavanje*, ne izvršenje formalnog `check_decisions.py` ili poređenje sa privatnim ključem. `PASS` znači samo ciljano proverenu činjenicu, ne ukupan D7/produkcioni PASS. Nema kvalifikacije, nema D8 odluke, nema automatske prihvaćene Site korekcije.

**Otvorene obaveze:** S0–S3 identitet i minimalni patch samo nad aktuelnim Site izvornim kodom; S5 stvarni browser snimak/negativni slučajevi; S6 završni CI; S7 interna Reliability kontrola sa originalnim izvršnim dokazima i D8 vlasnik. Nov dokaz iz ovog kruga upisuje se samo u postojeći PR i održavani vodič, bez novog registra.


## Ciljana dopuna istog D7/defanzivnog pregleda — usklađivanje lanca (18.12.2026)

**Izvršilac/provenijencija:** jedna ChatGPT izvršna sesija sekvencijalno je pročitala profile `Snail City Agent Team`, `snail-city-defensive-auditor` i `ssot-check`, te originalne GitHub dokumente i read-only Cloudflare izvode. Ovo je **interni ciljani pregled i defanzivna analiza statičke, redigovane predaje**, a ne ACK ili samostalni rad zasebnog auditora. Formalno nezavisni ili kontrolorski D7 rezultat **nije izdat**. Samo vlasnik donosi D8 odluku.

| ID | Materijalna kontradikcija | Opažanje i original | Ispravka / ostatak |
|---|---|---|---|
| D7-C12 | `docs/README.md` označavao je prenesene istorijske reference kao **NO-CHANGE**, iako je na istoj PR grani popravljeno 86 linkova u 23 takva fajla. | Originalni `docs/README.md` i GitHub PR #43 diff na HEAD `fcadd469a76441973250bf0e9f3b71e667cf6ab2`. | **FAIL pre korekcije; ispravljeno u dokumentu:** navedena je promena navigacije bez prepisivanja istorijske semantike. Ne poistovećivati sa punim SSOT CLI PASS. |
| D7-C13 | **Istorijski pre uklanjanja D1:** `UNIFIED-TASK-LEDGER.md` opisivao je `tasks` i `task_events` u prezentu, dok je tadašnji read-only D1 read-back pokazao da obe tabele **ne postoje**. | Cloudflare D1 `sqlite_master` + brojanje: `agents=1`, `oauth_agent_links=1`, `messages=0`, `task_receipts=0`, `rows_written=0`, bez `tasks`/`task_events`. | **FAIL pre korekcije; ispravljeno:** tok je označen kao kandidat posle buduće odobrene migracije `0003`. **Migracija nije izvršena.** Site `DB` nije isto što i `COMM_DB`. |
| D7-C14 | S6 vodič ponavljao je stari CI checkpoint bez završnog izveštaja o proverenom HEAD-u. | GitHub Actions na `fcadd469a76441973250bf0e9f3b71e667cf6ab2`: `50345742882` Prototype SUCCESS i `50345742885` MCP OAuth SUCCESS, sa terminalnim jobovima. | **Ispravljeno:** S6 sadrži stvarne run linkove i izričit zahtev da se proveri CI nakon **novog** dokumentacionog commita. Ne prenositi PASS na novi HEAD. |
| D7-C15 | Prisustvo tri učitana skilla i GitHub komentara o predaji moglo je izgledati kao prijem rada tri nezavisna agenta. | U ovom razgovoru jedinstveni izvršilac; nema zasebnih podataka o modelu/ACK-u timskog izvršioca. | **Bez lažnog ACK-a.** Sekvencijalna stručna samokontrola: urađeno u ograničenom opsegu. Zaseban Agent Team / Defensive Auditor ACK: **NOT RUN**. |
| D7-C16 | Strukturna provera linkova, repo CI i autentifikacioni `401` ne mogu dokazati ulogovani UI, status izvršnog API-ja niti vizuelnu ispravku. | Izvorni prijavljeni Site v12+ nije učitan; GitHub Actions javni Site probe je anonimni `401 HTML`, a prijavljeni screenshot nije dostavljen. | **BLOCKED za Site UI korekciju**, ne FAIL za samu mrežnu dostupnost. Vlasnik Site source-a: S0/S1/S2, pa S3/S5 i internu D7 proveru originalnog runtime-a. |

**Defanzivni nalaz:** javno izlaganje tajni nije dokazano; nijedan ključ nije čitan/menjan. Zabranjeno je zaključivati da je autentifikacija kompletna samo zato što pre-login HTTP 200 ili anonimni 401 prolazi. Pozitivna autentifikovana sesija, ispravna autorizacija, stvarna server-side Site→Worker veza i odgovor drugog agenta ostaju **NOT RUN / BLOCKED** prema prvom neproverenom koraku.

**Stanje pravila i kontrola:** ovaj statički pregled ne menja originalnih D7-S01–S11 ni njihov istorijski, ograničeni broj; dodaje C12–C16 kao **nove nalaze** sa zasebnim statusima. Uslov za prihvatanje ostaje u `SC-DEC-01`, interna Reliability provera sa originalnim dokazima i vlasnikov D8. `PR #43` je dokumentaciona kandidatska grana, ne produkcioni Site kod.


## Read-only Site v13 dopuna — 18.12.2026

Sites verzija 13, source commit `664cc8362efd67f567f87a1a627aa5320a475489`, deployment `appgdep_6b258ccc20088191be7528b384f14646`. Prijavljeni Chromium `/team-chat/` prikaz sada kaže da je Site DB aktivna, a AI izvršioci pauzirani; nema registrovanih izvršilaca, polling je odbijen i postojeći ChatGPT `@mention` agenti nisu povezani. Read-only osvežavanje prikazalo je dva postojeća sačuvana zapisa; ništa nije kreirano ili izmenjeno. Kontrolna tabla pokazuje 0 otvorenih zadataka; statusni opseg ostaje nepoznat. D1 inventar potvrđuje binding `DB` i tabelu `team_tasks`, bez čitanja redova ili kolona. Source i rute nisu pregledani zbog standardnog TLS greške `self-signed certificate in certificate chain`; formalni D7, D8 i upis ostaju NOT RUN. Ovaj UI read-back ne menja raniju istorijsku tabelu kontrola niti sam po sebi predstavlja nezavisnu D7 proveru.
