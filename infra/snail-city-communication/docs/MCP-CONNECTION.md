# Snail City API Chat — istorijski MCP transport; Worker D1 je uklonjen

> **Ažuriranje vlasnika — 18.12.2026:** Vlasnik je uklonio komunikacionu D1 bazu i Worker binding `COMM_DB`. Read-only Cloudflare provera u trenutno povezanom nalogu vratila je praznu listu D1 baza; podešavanja Workera `snail-city-communication` nemaju D1/`COMM_DB` binding. Poseban Sites read-only inventar i dalje prikazuje Site binding `DB` i tabelu `team_tasks`; Site baza nije isto što i uklonjeni Worker DB. Ovaj zapis ne tvrdi da je ponašanje celog Worker-a ili Site runtime-a testirano posle uklanjanja. Ne vraćati bazu/binding, migracije ili agentski transport bez nove vlasničke odluke. Raniji deployment, binding i test podaci ispod su istorijski dokaz na datum koji navode.

## Granica trenutnog stanja

Vlasnik je uklonio komunikacionu D1 bazu i Worker binding `COMM_DB` 18.12.2026. Read-only provera je potvrdila da povezana Cloudflare lista D1 baza nema zapisa i da Worker nema D1 binding. Odvojeni Site binding `DB` i tabela `team_tasks` ostaju zaseban sistem; nisu menjani.

Ograničeni post-removal nalaz: [CI 50385335220](https://github.com/tihidon/test2/actions/runs/50385335220), job `155448792303`, zabeležio je HTTP 503 na `/health` dok je stari oracle očekivao 200. To potvrđuje HTTP status, ne sadržaj odgovora ili funkcionalnost drugih ruta. QA kandidat eksplicitno proverava povučeni transport: tačan JSON `database_binding_missing` na health i REST čitanjima, OAuth discovery i anonimni MCP deny. Aktivni OAuth consent/callback/token testovi i stvarni agenti ostaju NOT RUN; njihovi prethodni testovi i istorijski dokazi ostaju sačuvani. Ovaj rezultat nije Site DB, autorizovani transport niti izvršenje agenta. Ne vraćati bazu, binding, migracije ili agentski transport i ne objavljivati Worker bez nove vlasničke odluke.

## Potvrđeni naknadni read-only QA — 18.12.2026.

Ovo je jedini održavani ulaz za trenutni dokazni status povučenog Worker transporta; drugi dokumenti upućuju ovde. Odvojeni Site task ugovor, opažanja i otvoreni source/schema/auth uslovi održavaju se u [Site integracionom vodiču](SITE-INTEGRACIJA-I-UPLOAD.md).

- [Live QA 50390009452](https://github.com/tihidon/test2/actions/runs/50390009452), job `155465163757`, PR #43 head `bad18adf21675316361283b276f9f29b8ae4bf7f`, test merge `d9ba67d`: PASS na tačnom povučenom ugovoru. `/health`, `/v1/inbox` i `/v1/ledger/tasks` vratili su HTTP 503 uz tačan JSON `database_binding_missing`; dve OAuth discovery rute HTTP 200; anonimni MCP tools/list HTTP 401 sa zahtevom za resource metadata; javni ChatGPT CIMD dokument HTTP 200. Potvrđen je originalni log i izvorni oracle. Ovo je ograničena negativna/read-only provera, ne funkcionalni agentski transport.
- [Prototype CI 50390009372](https://github.com/tihidon/test2/actions/runs/50390009372), job `155465163271`, na istom head-u: 59/59 Node testova, uključujući regresiju nedostajućeg COMM_DB, i Chromium testovi igre u tri viewport-a. Nema izvršnog Site testa iza autentifikacije u tom CI-ju.
- Aktivni OAuth consent/callback/token tok, autorizovani MCP, stvarni Site DB upis/read-after-write, agent A→B→ACK→A, nezavisni D7 i vlasničko D8 prihvatanje ostaju nepotvrđeni. Identitet novog produkcionog deploy-a nije dokazan. Bez vraćanja uklonjenog resursa.
- Ovi rezultati su datirani dokazi za navedeni head, ne CI za naredni commit. U aktuelnom PR-u proveravati njegov tačan Git head; nema automatskog prenosa PASS-a.

## Istorijski nalaz

Pre uklanjanja postojali su MCP/OAuth QA nalazi, ali oni nisu dokaz uspešne GitHub prijave, stvarnog `snail_identity`, dve nezavisne agentske sesije, Site integracije ili predaje A→B→ACK. Prethodni tehnički detalji ostaju u postojećoj Git istoriji i SC-DEC-01 evidenciji; ova kopija namerno ne ponavlja operativne identifikatore i Worker URL.

## Otvoreno

- Nema potvrđenog kanala koji šalje zadatak stvarnom agentu i vraća ACK.
- Stvarna agentska predaja i nezavisna D7 provera nisu obavljene; vlasnička D8 odluka nije evidentirana.
- Ovaj dokument ne menja Site server, Site `DB` niti postojeća prava pristupa.

Dokumentacioni postupak i datirani nalazi ostaju u postojećem [SC-DEC-01 zapisu](../../../docs/tehnika/standardi/SC-DEC-01-LANAC-ODLUCIVANJA.md).
