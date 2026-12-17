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
Autorizovan pravi agent A→B→A i stvarni ACK (NOT RUN); duplikat, transakcioni task, negativna auth i restart na objavljenom Workeru (NOT RUN); Site v11 patch/read-back (BLOCKED); nezavisni Defensive Auditor read-only pregled (NOT RUN); SSOT CLI i nezavisni Reliability/D7 (NOT RUN); vlasnički D8 (NOT RUN); pre/post-merge CI, zaseban Site upload i Chromium QA (NOT RUN).

## Uloge
Architecture/Engineering — stvarni kod i mreža. Coordinator — identitet i handoff. SSOT — jedan vlasnik i linkovi. Defensive Auditor — statički, redigovano, bez mreže, shell-a ili upisa. Reliability — odvojeni D7. Vlasnik — D8 i odobrenje objave.

Ne predstavljati lokalne sintetičke testove kao komunikaciju stvarnih agenata.
