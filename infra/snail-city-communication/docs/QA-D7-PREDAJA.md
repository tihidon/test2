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
