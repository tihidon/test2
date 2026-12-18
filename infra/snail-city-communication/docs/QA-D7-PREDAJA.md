# API Chat — QA i D7 predaja

Status: ZADRŽI ZA QA. Ovo je dokazna putanja za postojeći SC-DEC-01 zapis, ne drugi registar. Jedna sesija primenila je više veština; to nije nezavisna ekipa.

## Potvrđeno
- D1 `snail-city-communication`, UUID `19dcf2c0-1433-4566-b728-7544e6ab19a9`, region EU, tabele `agents`, `messages`, `task_receipts`.
- Worker `snail-city-communication`, binding `COMM_DB` read-back.
- HTTP `/health`: 200, `ok:true`; anonimni `/v1/agents`: 401.
- D1 izdvojeni testni upis → novo čitanje → čišćenje: PASS; produkcione tabele ostale prazne.
- Node 22 izolovani testovi: 6/6 PASS sa lokalnim SQLite adapterom; nije Live Site.
- Postojeći Site v9 je zaseban source sa Site D1. Nema odobrenja za prepisivanje.
- Cloudflare Access: `access.api.error.not_enabled`; nema autorizacije za uključivanje pretplate.

## Otvorene kontrole
**Ažurirano stanje 18.12.2026:** Stvarni agent A→B→A/ACK, zasebni Defensive Auditor, interna Reliability/D7 provera **stvarne komunikacije i Site runtime-a**, kao i vlasnički D8 **NISU DOKAZANI** (ciljani dokumentacioni D7 pregled PR #43 se ne prenosi na živ sistem). Aktuelni Site source (prijavljena novija v12+ verzija), njegov UI patch/read-back, zaseban Site upload i prijavljeni Chromium prikaz **NISU IZVRŠENI**. **Za razliku od starijeg checkpointa:** [Worker PR #38](https://github.com/tihidon/test2/pull/38) je MERGED i [post-merge CI](https://github.com/tihidon/test2/actions/runs/50192288046) je SUCCESS za integrisani SHA `adf8780cdba3489edd340337ce84f61b63da0cde`; read-only Cloudflare deploy sada pokazuje Worker v15 (100%). To NIJE Site deploy niti formalna D7 potvrda. Raniji izolovani 6/6 i Site v11 statusi iz ovog dokumenta ostaju datirani istorijski dokazi, ne tekući gate.

## Uloge
Architecture/Engineering — stvarni kod i mreža. Coordinator — identitet i handoff. SSOT — jedan vlasnik i linkovi. Defensive Auditor — statički, redigovano, bez mreže, shell-a ili upisa. Reliability — interna D7 provera originala po SC-DEC-01 (drugi agent nije univerzalni preduslov). Vlasnik — D8 i odobrenje objave.

Ne predstavljati lokalne sintetičke testove kao komunikaciju stvarnih agenata.

## Izmena na PR #38 — nova transportna implementacija (QA kandidat)
- Dodata migracija `migrations/0001_task_results.sql`, koja povezuje završnu poruku sa izvornim zadatkom preko `result_message_id`.
- Dodate rute `POST /v1/tasks/{id}/start` i `POST /v1/tasks/{id}/resolve`, dostupne samo potvrđenom primaocu izvornog zadatka.
- Terminalni rezultat i izmena statusa upisuju se u isti D1 `batch()`, uz idempotentnu ponovljenu predaju. Izvorni zadatak ostaje u `queued` dok primalac ne pošalje ACK.
- CI #147 (`50173324607`) na implementacionom HEAD-u završio se SUCCESS: 36/36 Node testova ukupno, uključujući 10 API Chat kontrola (8 Worker + 2 client). U odvojenoj lokalnoj razvojnoj kopiji izvršeno je 12/12 API Chat kontrola; različiti fixture fajlovi nisu identični i lokalne kontrole nisu upisane u CI kao 12/12. Nema dokaza o realnoj komunikaciji agenata niti Site integraciji.
- Izolovana komunikaciona D1 je imala 0 agenata, 0 poruka i 0 zadataka pre aditivne migracije; `result_message_id` i indeks su primenjeni i pročitani. Site-managed `DB` nije dirnut. U tadašnjem transportnom checkpointu verzija `228910eb-57d5-479d-8267-b0177033e613` imala je 100% prometa; **kasnije potvrđeni aktivni Worker je v15**, što je zasebna činjenica; `/health` HTTP 200. Ponavljani browser-poziv zaštitne rute dobio je Cloudflare 429 (rate limit), tako da sveža negativna HTTP kontrola nije uspešno završena. Nema realnih agent kredencijala niti live Site-Chat integracije.
- Za trajno izdanje nedostaju: reverzibilna migraciona procedura sa snapshot/back-up dokazom, nadzor, rotacija kredencijala, proverena URL/origin integracija i odvojena Site objava. Bez spajanja i aktivacije sajta po samom uspehu CI.


## Interni D7 ciljani pregled PR #43 — 18.12.2026

**Režim:** interna dokumentaciona/evidenciona D7 dijagnostika, *ne* formalna kvalifikacija evaluatora, nezavisna revizija druge sesije ili odobrenje produkcije. Jedan stvarni izvršilac proverava originalne GitHub izvore, read-only Cloudflare evidenciju i upis na istu PR granu. Izvršilac izmena i proveravač ovog kruga nisu nezavisni. Normativni izvor: [SC-DEC-01](../../../docs/tehnika/standardi/SC-DEC-01-LANAC-ODLUCIVANJA.md), [SC-REL-01](../../../docs/tehnika/standardi/SC-REL-01-AGENT-RELIABILITY.md). Cilj: `tihidon/test2` PR #43, baza `186c55b462672c5983942b0875197e9ffc9618b8`, kandidat grana `docs/site-api-authwall-status-20261218` (finalni SHA proverava se zasebno). Bez Site source-a, ključeva, stvarnih poruka i DB upisa.

| ID | Proverena tvrdnja / dokaz | D7 nalaz | Granica ili radnja |
|---|---|---|---|
| D7-S01 | `test2/AGENTS.md` navodi `test2` kao aktivni, `test1` istorijski; [docs indeks](../../../docs/README.md) ima jasno označen istorijski odeljak koji pominje `test1` kao primarni | **PASS (u kontekstu istorijskog ograničenja)** | Ne pretvoriti istorijski indeks u važeće pravilo; prethodni citat bez konteksta je pogrešan. |
| D7-S02 | `SC-BEH-01` relativni link je vodio na nepostojeći `test2/tools/reliability/cases.json`; stvarni katalog postoji u `agenti/agenti-GPT/tools/reliability/cases.json` | **PASS nakon ispravke na PR grani** | Ne kopirati katalog, proveriti post-merge read-back; kopija na main i dalje je stara dok PR nije spojen. |
| D7-S03 | Read-only Cloudflare GET deploymenta: v15 `d8086c79-5faf-4ade-ab6b-92d5e684036e` 100%, starija v13 0% | **PASS — transportni deployment identitet** | Ne znači Site integraciju niti uspešnu ljudsku GitHub OAuth prijavu. |
| D7-S04 | Read-only D1 `COMM_DB`: `agents=1`, `oauth_agent_links=1`, `messages=0`, `task_receipts=0`; `tasks` i `task_events` nisu prisutne; `rows_written=0` | **PASS — stanje te D1 baze** | Unified Ledger je implementacioni kandidat; ne tvrditi produkcionu `0003` migraciju; Site `DB` nije isto. |
| D7-S05 | Site `/team-chat/` prikazuje API „aktivan“ uz nedostajuću konfiguraciju i nepovezane agente, prema izveštaju druge sesije koji je preneo vlasnik | **BLOCKED — originalni Site screenshot/build nije primljen ovde** | Nalaz tima se čuva, ali bez izmišljene samostalne vizuelne potvrde; S0–S3 i S5 ostaju otvoreni. |
| D7-S06 | API OAuth `/authorize` ranije 503, kasnije 200 consent; istorijski/aktuelni statusi u README-u nisu smeli da se mešaju | **PASS — ispravljen statusni prikaz u kandidat-dokumentaciji** | Realni `snail_identity` i dve nezavisne agentske sesije **NOT RUN**. |
| D7-S07 | SSOT check svih izvornih dokumenata i pravi prijavljeni Chromium screenshot | **NOT RUN — puni audit i runtime UI test** | Aktivni koreni nemaju glavni `.ssot.yaml`; CLI/semantički pregled svih izvora tek uz verifikovani checkout; Cloudflare screenshot proba imala 429. |
| D7-S08 | CI/merge/D8/objavljeni Site read-back za tačan konačni PR HEAD | **NOT RUN — release gate** | Dokumentacioni PR #43 Draft; posle svakog upisa ponovo proveriti CI na završnom HEAD-u; bez merge-a ili Site deploy-a iz ovog pregleda. |
| D7-S09 | Na baznom kandidat commitu `b293a9fcd01ff288dfe8874f790a4c468a241f84` pregledano je **126 Markdown fajlova / 701 lokalna Markdown linka** u celom `test2`. **86 lokalnih ciljeva nije postojalo**, uglavnom u relocated kopijama `.agents/skills/**/references/`; **3 regex pogotka** bili su JS tekstovi u `registry-snapshot.md`, ne Markdown linkovi. | **PASS — dokumentacioni linkovi popravljeni na PR #43** | **86/86** stvarnih grešaka ispravljeno u **23 fajla** (samo link target, bez kopiranja normativnog sadržaja); kontrolni read-back svih 23 na novom commitu daje **0 nepostojećih lokalnih ciljeva**. Ostali neizmenjeni `test2` Markdown fajlovi su već prošli proveru baznog tree-a. CLI `ssot_check.py` nije pokretan. |
| D7-S10 | `SC-REL-01`, `agent-reliability/SKILL.md`, `test2/tools/reliability/D7-README.md` i SC-BEH-01 su upućivali na nepostojeće lokalne `test2/tools/reliability/{cases.json,d7_local.py,check_evidence.py,check_decision.py}`. | **PASS — vlasnik skripti i putanje ispravljeni** | Potvrđen Git tree u `tihidon/agenti/agenti-GPT/tools/reliability/`; refaktorisane samo dokumentacione putanje ka postojećem održavanom izvoru; stvarni Reliability/D7 skript i formalni evaluator nisu ovde izvršeni. |
| D7-S11 | Linkovi do sekcija standarda `#...` nakon ispravke usmeravanja moraju pokazivati na stvarne naslove. | **PASS — 16/16 proverenih kanonskih sidrišta** | Pronađeni konkretni Markdown naslovi u `test2/docs/README.md`, SC-RAD, SC-FUNC, SC-ARCH, SC-AGENT, SC-REND, SC-CODE, SC-DEC i SSOT pravilu. Dodatna web host provjera nije izvedena. |

**Prebrojavanje 11 ugovorenih slučajeva:** 8 `PASS` (ograničeni i dokumentovani), 1 `BLOCKED`, 2 `NOT RUN`. Ovo je *ručno prebrojavanje*, ne izvršenje formalnog `check_decisions.py` ili poređenje sa privatnim ključem. `PASS` znači samo ciljano proverenu činjenicu, ne ukupan D7/produkcioni PASS. Nema kvalifikacije, nema D8 odluke, nema automatske prihvaćene Site korekcije.

**Otvorene obaveze:** S0–S3 identitet i minimalni patch samo nad aktuelnim Site izvornim kodom; S5 stvarni browser snimak/negativni slučajevi; S6 završni CI; S7 interna Reliability kontrola sa originalnim izvršnim dokazima i D8 vlasnik. Nov dokaz iz ovog kruga upisuje se samo u postojeći PR i održavani vodič, bez novog registra.
