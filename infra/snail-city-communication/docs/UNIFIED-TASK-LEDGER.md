# Jedinstvena evidencija i dodela zadataka — istorijski COMM_DB kandidat

> **Ažuriranje vlasnika — 18.12.2026:** Vlasnik je uklonio komunikacionu D1 bazu i Worker binding `COMM_DB`. Read-only Cloudflare provera u trenutno povezanom nalogu vratila je praznu listu D1 baza; podešavanja Workera `snail-city-communication` nemaju D1/`COMM_DB` binding. Poseban Sites read-only inventar i dalje prikazuje Site binding `DB` i tabelu `team_tasks`; Site baza nije isto što i uklonjeni Worker DB. Ovaj zapis ne tvrdi da je ponašanje celog Worker-a ili Site runtime-a testirano posle uklanjanja. Ne vraćati bazu/binding, migracije ili agentski transport bez nove vlasničke odluke. Raniji deployment, binding i test podaci ispod su istorijski dokaz na datum koji navode.


> **Izabrani Site task cilj (vlasnička odluka, 18.12.2026):** koristiti postojeći Site binding `DB` i tabelu `team_tasks`; ne koristiti `COMM_DB` ni praviti paralelni registar. Live Site v13 UI prikazuje postojeće sačuvane task zapise; poseban SQL konektor nije potvrđen kao potreban ili implementiran jer aktuelni source/schema/auth nisu pregledani. Ako pregled utvrdi da konektor nedostaje, zadržati njegov SQL postupak u [Site integracionom vodiču](SITE-INTEGRACIJA-I-UPLOAD.md). Potvrđeno je da API pozivi izvršiocima nisu konfigurisani i da ChatGPT `@mention` agenti nisu povezani sa Site chat-om. Ostatak ovog dokumenta opisuje samo istorijski COMM_DB kandidat.

**Istorijski status pre uklanjanja D1 (18.12.2026):** QA kandidat; tadašnja read-only Cloudflare D1 provera potvrdila je da u produkcionom `COMM_DB` postoje `agents`, `oauth_agent_links`, `messages`, `task_receipts`, ali **ne postoje `tasks` ni `task_events`** (provereno preko `sqlite_master`, `rows_written=0`). Brojevi u toj komunikacionoj bazi: **1 agent, 1 OAuth link, 0 poruka i 0 potvrda zadataka**. Time je potvrđeno da migracija `0003` nije aktivna u ovoj D1 bazi, ali ne i da svaka druga implementacija/izdanje ne postoji. Site `DB` nije čitan i ovo nije dokaz broja Site izvršilaca.  [PR #41](https://github.com/tihidon/test2/pull/41) je **MERGED** u `test2/main` na `186c55b462672c5983942b0875197e9ffc9618b8`. To potvrđuje izvorni kod u repozitorijumu, **ne** izvršenu produkcionu migraciju `0003`, objavljen odgovarajući Worker bundle ili povezan postojeći ChatGPT Coordination Site. Za ove radnje i stvarne agent-sesijske rezultate u ovom zapisu nema izvršnog dokaza. Merge, CI, aktivna veza agenta, interni D7 i vlasničko prihvatanje ostaju odvojeni dokazi.

## Granica jednog izvora

**Istorijski ugovor COMM_DB kandidata (nije aktivan niti odobren za Site task tok):** raniji kandidat je predviđao migraciju `0003` i `tasks`/`task_events` tabele unutar Worker `COMM_DB`. Read-only D1 nalaz je da te tabele u toj bazi ne postoje, pa kandidat nije operativan. Ovo ne definiše Site task arhitekturu: Site zadaci ciljaju postojeći `DB`/`team_tasks` direktnim serverskim SQL konektorom, prema odluci iz uvodnog okvira. Ne slati Site zadatke kroz `COMM_DB` i ne pokretati migraciju bez nove izričite odluke i zasebnog plana.

## Minimalni ugovor

Svaka stavka ima sistemski `task_id` (UUID) i opciono **kanonski spoljni `canonical_task_id`** (na primer postojeći `SC-...` broj iz četa/SC-DEC-01), koji mora biti jedinstven u bazi. To omogućava da zadatak pristigao kroz više kanala ne dobije dva logička zapisa; pokušaj sa drugim ključem, ali istim kanonskim ID-jem se odbija konfliktom i zahteva pregled postojećeg zapisa. Ako kanonski ID nije poznat, deduplikacija je garantovana samo za isti `idempotency_key`, ne automatski na osnovu naslova ili celog četa. Svaka stavka ima opis i naslov, autora upisa `created_by` izvedenog iz proverene autentifikacije, `source_channel` (`chat`, `site`, `coordinator`, `api`, `database`, `other`), `source_ref` (originalna poruka/čet/PR, poželjno message ID), deklarisanog zadavaoca `given_by` (informativno, nije dokaz identiteta), dodeljenog agenta, status, `version`, `created_at` i `updated_at` u UTC sa milisekundama. Polja `received_at`, `started_at`, `finished_at` i `evidence_ref` upisuju se po stvarnom događaju. Lokalni sajt treba da prikazuje vremensku zonu korisnika, uz čuvanje UTC u bazi.

- `POST /v1/ledger/tasks`: evidentiraj zadatak iz bilo kog izvora; `assigned_to` opciono (ako nema: `recorded`). Obavezan `idempotency_key` za ponovljene zahteve.
- `GET /v1/ledger/tasks?status=...`: samo stavke kreirane/dodeljene prijavljenom agentu, ili svi zadaci za autentifikovanu koordinatorsku ulogu.
- `GET /v1/ledger/tasks/{task_id}`: trenutni zapis i audit `task_events`.
- `POST /v1/ledger/tasks/{task_id}/assign`: koordinatorsko ili autorovo dodeljivanje, `assigned_to`, `expected_version`, `idempotency_key`.
- `POST /v1/ledger/tasks/{task_id}/status`: samo dodeljeni agent; `status`, `expected_version`, `idempotency_key`, opciono `note` i `evidence_ref`.
- Statusni tok: `recorded` → `assigned` → `received` → `running` → `resolved` / `unresolved` / `failed`. Ponovno dodeljivanje završene stavke uz novu verziju ostavlja istoriju netaknutom. `resolved`, `unresolved` i `failed` zahtevaju tekst rezultata/razlog; nijedna oznaka sama ne dokazuje nezavisni QA PASS.
- Kod starog `/v1/messages` kanala statusi `queued` / `completed` mapiraju se na `assigned` / `resolved`. **Ne pozivati nove `assign/status` operacije nad legacy zapisom**; tu ostaju postojeći ACK/start/resolve API.

**Kandidat pristupa agenata (source/test ugovor; nije dokazan kao aktivan produkcioni alat):** u implementacionom izvoru navedeni su `snail_ledger_tasks`, `snail_ledger_get`, `snail_ledger_create`, `snail_ledger_assign`, `snail_ledger_status`. OAuth `mcp:write` je obavezan za tri upisna alata; `mcp:read` dozvoljava samo čitanje. Stari `snail_tasks` i poruke ostaju nepromenjeni. Nijedan alat sam ne pokreće uspavanu ChatGPT sesiju. Upis u bazu nije isto što i stvarna predaja/ACK u postojećem četu.

**Vremenska istorija:** pri migraciji starih poruka sačuvati njihov izvorni `created_at`, postojeći `received_at` i poznati završni datum iz `task_receipts.updated_at`; ne izmišljati vreme početka rada koje raniji sistem nije čuvao. Jedan `imported` događaj opisuje uvođenje zapisa, ne lažnu istoriju prethodnih prelaza.

Istorijska migraciona procedura — **ne izvršavati** posle uklanjanja Worker D1; čuvana radi revizije: za migraciju:

## Granice poverenja

Samo server potvrđuje identitet i prava; zadatak, ime u slobodnom tekstu, `given_by` ili URL ne daju ovlašćenje. Bez neograničenog SQL endpointa, bez tokena u browser JavaScript-u i bez lažnog `ACK` na osnovu same dodele. Stari kod i komunikacioni API se čuvaju. Za Site task put je odabran server-side parametrizovani SQL pristup kroz postojeći `DB`, mapiran na `team_tasks` tek nakon provere aktuelne šeme i prava. To nije Worker adapter niti novi HTTP endpoint i nije implementirano. `COMM_DB` ostaje odvojeno fizičko skladište za istorijski Worker kandidat.

## QA i interna kontrola

Testovi koriste punu produkcionu `schema.sql` + migracije `0001` i `0002`, zatim kandidat `0003`, uključujući istorijski backfill, datum/vreme, konkurentnu verziju, dokaz rezultata, legacy API i MCP rute sa OAuth `mcp:write` zaštitom. Proveriti tačan Node runtime i CI HEAD za svaku narednu reviziju. Prvo mora proći CI na tačnom PR HEAD-u, zatim audit izvora migracije i prova D1 u izolaciji, pa odobrena migracija i test stvarnog Site-a. SSOT Check je navigacija po SC-DEC-01, nije paralelni standard. Nema dokaza da se agenti spontano bude ili da se URL sa sajta sam upisuje.

## SSOT / QA i trening — razgraničenje dokaza

- Kanonski postupak ostaje [SC-DEC-01](../../../docs/tehnika/standardi/SC-DEC-01-LANAC-ODLUCIVANJA.md); ledger je operativni prikaz zadataka, ne novi standard odlučivanja ni zamena za originalne dokaze. Promene moraju pratiti isti `task_id` i dokaz originalnog četa/poruke. `source_ref` i `given_by` su korisnički podaci, ne potvrda identiteta.
- Kritični pozitivni/negativni primer za obuku: poslati zadatak kroz stari API i proveriti jedan zapis u ledgeru; potom pokušati da drugi agent promeni tuđ status i očekivati odbijanje; zatim završiti zadatak samo uz rezultat i proveriti trajno ponovno čitanje. Sintetički ACK ne smatra se odgovorom stvarnog agenta.
- Site v13 UI je read-only pregledan: dva postojeća task zapisa su prikazana kao sačuvana, dok kontrolna tabla pokazuje 0 otvorenih; obim te razlike nije potvrđen. Nijedan novi task/upis nije napravljen, a Site tabela nije čitana. Source/rute i formalni interni D7 nisu obavljeni. Ova grana ne daje dozvolu za produkcionu DB migraciju/objavu niti znači da je Agent API integrisan. Nemoj spajati Site `DB` i `COMM_DB` bez utvrđenog vlasnika podataka i očuvanja svih postojećih korisničkih zapisa.
