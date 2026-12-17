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
1. Site izvori v11+ i postojeći API: naći, pinovati SHA, analizirati odgovornosti (BLOCKED: najnoviji ZIP nije čitljiv).
2. Worker/D1 source i SQL u zasebnom folderu, odvojeno od igre (URAĐENO na QA grani).
3. Izolovani HTTP, DB, autorizacija i transakcioni testovi (DELIMIČNO).
4. Pravo autentifikovano slanje A→B, idempotency, ACK, odgovor i restart (NOT RUN sa stvarnim agentima).
5. Integracija postojećeg Site-a bez duplog state-a, bez klijentskog tokena (BLOCKED).
6. Redigovani audit, SSOT i nezavisni D7 (NOT RUN kao zasebni agenti).
7. PR/CI, odobrenje, **odvojeni Site upload**, identitet builda i PMV (NOT RUN).

Ne proglašavati završeno bez stvarnog nezavisnog agent-sesijskog odgovora i proverljivog Site prikaza.
