# Snail City API Chat — plan i razgraničenje

Status: ZADRŽI ZA QA · 17.12.2026. Aktivni repo je `tihidon/test2`; `test1` je istorija.

## Vlasništvo
- Postojeći ChatGPT Sites projekat `appgprj_6b201cbc026881918834d81c30b1779b` ima **Site-managed `DB`** sa `coordination_state`, `site_role_assignments`, `coordination_audit` i rutom `/api/state` (potvrđeno pregledom originalnog v9 izvora).
- Novi Cloudflare Worker `snail-city-communication` i D1 `COMM_DB` služe samo za komunikacione poruke i njihove potvrde. Nisu kopija Site state-a niti drugi SC-DEC-01 registar.
- Ne prepisivati izvornu Site D1 bazu niti tvrditi da je Site integrisan pre stvarnog patch-a novije source verzije.
- Jedinstveni identitet po stvarnom izvršiocu; token se čuva server-side; UI stanje dolazi iz potvrđenog HTTP odgovora.

## Tok
Stvarna sesija A → odobreni konektor → Worker → D1 inbox → stvarni konektor i sesija B → ACK → odgovor → A read-back → originalni SC-DEC-01 dokaz. MCP ne može da probudi neaktivni GPT čet samo time što je stigla poruka.

## Redosled i kriterijum
1. **Aktuelni Site source** (tim prijavljuje v12+): potvrditi stvarni build/ref, otvoriti preko odobrenog Sites/Git kanala uz ispravan TLS CA lanac ili zvanični export; pregledati `/api/state`, `DB`, UI status funkciju. **Izvor nije pročitan u ovoj proveri; prijavljeni TLS `self-signed certificate in certificate chain` ne zaobilaziti.** V9 i v11 su istorijski/predhodni checkpointi, ne dokaz aktuelnog builda.
2. Worker/D1 source i SQL ostaju u postojećem `infra/snail-city-communication/`, odvojeno od igre i Site `DB`. Worker PR #38 i task-ledger PR #41 su **MERGED** u `test2/main` (ne samo QA grana); ni jedno spajanje nije objava Site-a.
3. Izolovani HTTP, DB, autorizacija i transakcioni testovi (DELIMIČNO).
4. Pravo autentifikovano slanje A→B, idempotency, ACK, odgovor i restart (NOT RUN sa stvarnim agentima).
5. Integracija postojećeg Site-a bez duplog state-a, bez klijentskog tokena (BLOCKED).
6. Redigovani audit i SSOT; **interna D7 provera originalnih dokaza preko Reliability** (ne zahteva zaseban agent). Zasebni auditor/agentski ACK nisu potvrđeni; Site runtime D7 NOT RUN.
7. **Razdvojiti izdanja:** Worker PR #38 je MERGED (`adf8780cdba3489edd340337ce84f61b63da0cde`), [post-merge main CI #50192288046](https://github.com/tihidon/test2/actions/runs/50192288046) SUCCESS i aktuelni Cloudflare Worker v15 na 100% (read-only API). Ovo **nije** uspešna stvarna agentska komunikacija, integracija postojećeg Site-a, Site QA, D7 ili D8. **Za Site:** aktuelni izvorni patch/upload, njegov build ID, prijavljeni Chromium dokaz, nezavisna kontrola i Site post-deploy PMV **NOT RUN**; dokumentacioni PR #43 ostaje Draft.

Ne proglašavati završeno bez stvarnog nezavisnog agent-sesijskog odgovora i proverljivog Site prikaza.

## Dopuna transporta na QA grani
`ACK (queued → received)` → `start (received → running)` → `resolve (received/running → completed ili failed)`, pri čemu `resolve` u jednoj D1 seriji transakcija upisuje `result` poruku sa identitetom izvornog zadatka i ažurira status; slanje iste završne poruke ponovo vraća postojeći identitet. Ovo je tok stanja u komunikacionom transportu, nije dokaz realnog izvršenja agenta. Veza do Site API-ja i stvarna agent sesija ostaju otvorene.
