# Snail City API Chat — istorijski plan i razgraničenje

> **Ažuriranje vlasnika — 18.12.2026:** Vlasnik je uklonio komunikacionu D1 bazu i Worker binding `COMM_DB`. Read-only Cloudflare provera u trenutno povezanom nalogu vratila je praznu listu D1 baza; podešavanja Workera `snail-city-communication` nemaju D1/`COMM_DB` binding. Poseban Sites read-only inventar i dalje prikazuje Site binding `DB` i tabelu `team_tasks`; Site baza nije isto što i uklonjeni Worker DB. Ovaj zapis ne tvrdi da je ponašanje celog Worker-a ili Site runtime-a testirano posle uklanjanja. Ne vraćati bazu/binding, migracije ili agentski transport bez nove vlasničke odluke. Raniji deployment, binding i test podaci ispod su istorijski dokaz na datum koji navode.


Istorijski status: ZADRŽI ZA QA · 17.12.2026. Plan je supersedovan 18.12.2026. nakon uklanjanja Worker D1 baze i binding-a.

## Vlasništvo
- Postojeći ChatGPT Sites projekat `[Site project reference redacted]` ima **Site-managed `DB`** sa `coordination_state`, `site_role_assignments`, `coordination_audit` i rutom `/api/state` (potvrđeno pregledom originalnog v9 izvora).
- Istorijski predlog (supersedovan 18.12.2026): Worker `snail-city-communication` i D1 `COMM_DB` služili su za poruke i potvrde. Vlasnik je uklonio bazu i binding; ovaj predlog nije važeći setup.
- Ne prepisivati izvornu Site D1 bazu niti tvrditi da je Site integrisan pre stvarnog patch-a novije source verzije.
- Jedinstveni identitet po stvarnom izvršiocu; token se čuva server-side; UI stanje dolazi iz potvrđenog HTTP odgovora.

## Tok
Istorijski acceptance cilj koji nije ostvaren: sesija A → odobreni konektor → Worker → D1 → stvarni konektor/sesija B → ACK → odgovor → A read-back → postojeći SC-DEC-01. MCP ne može samostalno probuditi GPT čet. Ovaj tok nije dostupan posle uklanjanja D1.

## Istorijski redosled i kriterijum; Site kod rešava zaseban koordinator
1. **Aktuelni Site source** (tim prijavljuje v12+): potvrditi stvarni build/ref, otvoriti preko odobrenog Sites/Git kanala uz ispravan TLS CA lanac ili zvanični export; pregledati `/api/state`, `DB`, UI status funkciju. **Izvor nije pročitan u ovoj proveri; prijavljeni TLS `self-signed certificate in certificate chain` ne zaobilaziti.** V9 i v11 su istorijski/predhodni checkpointi, ne dokaz aktuelnog builda.
2. Worker/D1 source i SQL ostaju u postojećem `infra/snail-city-communication/`, odvojeno od igre i Site `DB`. Worker PR #38 i task-ledger PR #41 su **MERGED** u `test2/main` (ne samo QA grana); ni jedno spajanje nije objava Site-a.
3. Izolovani HTTP, DB, autorizacija i transakcioni testovi (DELIMIČNO).
4. Pravo autentifikovano slanje A→B, idempotency, ACK, odgovor i restart (NOT RUN sa stvarnim agentima).
5. Integracija postojećeg Site-a bez duplog state-a, bez klijentskog tokena (BLOCKED).
6. Redigovani audit i SSOT; **interna D7 provera originalnih dokaza preko Reliability** (ne zahteva zaseban agent). Zasebni auditor/agentski ACK nisu potvrđeni; Site runtime D7 NOT RUN.
7. **Istorijski deployment pre uklanjanja D1:** Worker PR #38 je MERGED (`adf8780cdba3489edd340337ce84f61b63da0cde`), [post-merge main CI #50192288046](https://github.com/tihidon/test2/actions/runs/50192288046) SUCCESS i tadašnji Worker v15 na 100% (istorijski read-only nalaz; stanje posle uklanjanja nije provereno). Ovo **nije** uspešna stvarna agentska komunikacija, integracija postojećeg Site-a, Site QA, D7 ili D8. **Za Site:** aktuelni izvorni patch/upload, njegov build ID, prijavljeni Chromium dokaz, nezavisna kontrola i Site post-deploy PMV **NOT RUN**; dokumentacioni PR #43 ostaje Draft.

Ne proglašavati završeno bez stvarnog nezavisnog agent-sesijskog odgovora i proverljivog Site prikaza.

## Dopuna transporta na QA grani
Istorijska implementaciona specifikacija — ne izvršavati jer je Worker D1 uklonjen: `ACK (queued → received)` → `start (received → running)` → `resolve (received/running → completed ili failed)`, pri čemu `resolve` u jednoj D1 seriji transakcija upisuje `result` poruku sa identitetom izvornog zadatka i ažurira status; slanje iste završne poruke ponovo vraća postojeći identitet. Ovo je tok stanja u komunikacionom transportu, nije dokaz realnog izvršenja agenta. Veza do Site API-ja i stvarna agent sesija ostaju otvorene.
