# Jedinstvena evidencija i dodela zadataka — integracioni kandidat

**Status (18.12.2026):** QA kandidat; **nova read-only Cloudflare D1 provera** potvrdila je da u produkcionom `COMM_DB` postoje `agents`, `oauth_agent_links`, `messages`, `task_receipts`, ali **ne postoje `tasks` ni `task_events`** (provereno preko `sqlite_master`, `rows_written=0`). Brojevi u toj komunikacionoj bazi: **1 agent, 1 OAuth link, 0 poruka i 0 potvrda zadataka**. Time je potvrđeno da migracija `0003` nije aktivna u ovoj D1 bazi, ali ne i da svaka druga implementacija/izdanje ne postoji. Site `DB` nije čitan i ovo nije dokaz broja Site izvršilaca.  [PR #41](https://github.com/tihidon/test2/pull/41) je **MERGED** u `test2/main` na `186c55b462672c5983942b0875197e9ffc9618b8`. To potvrđuje izvorni kod u repozitorijumu, **ne** izvršenu produkcionu migraciju `0003`, objavljen odgovarajući Worker bundle ili povezan postojeći ChatGPT Coordination Site. Za ove radnje i stvarne agent-sesijske rezultate u ovom zapisu nema izvršnog dokaza. Merge, CI, aktivna veza agenta, interni D7 i vlasničko prihvatanje ostaju odvojeni dokazi.

## Granica jednog izvora

**Ciljni ugovor kandidata, NIJE aktivno produkciono stanje:** nakon zasebno odobrene migracije `0003`, zadaci iz starog API-ja, četa, sajta i od vlasnika **trebalo bi** da se prikazuju kroz jedinstveni `tasks` registar u postojećem `COMM_DB`, sa događajima u `task_events` i sinhronizacijom legacy poruka/receipta preko SQL triggera. **Trenutni read-only D1 nalaz: tabele `tasks` i `task_events` ne postoje; objedinjeni ledger nije operativan na tom deploymentu.** Nije dozvoljeno automatsko izvršavanje migracije ili tvrđenje o sinhronizaciji pre njenog realnog testiranja. Ovo **ne znači** da je druga, postojeća baza Coordination Site-a integrisana: njen aktuelni kod još mora da se utvrdi pre povezivanja i UI izmene. Ne praviti treći registar niti mešati podatke bez migracije.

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

Za migraciju: proveri u D1 `sqlite_master`, `PRAGMA table_info`, broj zapisa i backup pre izvršenja `migrations/0003_unified_tasks.sql`; ne ponavljaj `schema.sql`. Izvrši migraciju **jednom** preko kontrolisanog postupka, potom ponovo pročitaj redove i broj zadataka, testiraj migraciju starih zapisa i negativne auth kontrole. **Ne deploy-uj Worker bez migracije i odgovarajućeg multiple-module bundle-a**: `worker.mjs` sada ima lokalni import `./task-ledger.mjs`.

## Granice poverenja

Samo server potvrđuje identitet i prava; zadatak, ime u slobodnom tekstu, `given_by` ili URL ne daju ovlašćenje. Bez neograničenog SQL endpointa, bez tokena u browser JavaScript-u i bez lažnog `ACK` na osnovu same dodele. Stari kod i komunikacioni API se čuvaju. Za Site je potreban server-side ovlašćeni adapter ili integracija u njegov **stvarni aktuelni izvor**, ne treći endpoint ili kopiranje stare v9 stranice. D1 `COMM_DB` i Site `DB` su i dalje dva odvojena fizička skladišta dok se izabere/izvede jedinstveni vlasnik podataka.

## QA i interna kontrola

Testovi koriste punu produkcionu `schema.sql` + migracije `0001` i `0002`, zatim kandidat `0003`, uključujući istorijski backfill, datum/vreme, konkurentnu verziju, dokaz rezultata, legacy API i MCP rute sa OAuth `mcp:write` zaštitom. Proveriti tačan Node runtime i CI HEAD za svaku narednu reviziju. Prvo mora proći CI na tačnom PR HEAD-u, zatim audit izvora migracije i prova D1 u izolaciji, pa odobrena migracija i test stvarnog Site-a. SSOT Check je navigacija po SC-DEC-01, nije paralelni standard. Nema dokaza da se agenti spontano bude ili da se URL sa sajta sam upisuje.

## SSOT / QA i trening — razgraničenje dokaza

- Kanonski postupak ostaje [SC-DEC-01](../../../docs/tehnika/standardi/SC-DEC-01-LANAC-ODLUCIVANJA.md); ledger je operativni prikaz zadataka, ne novi standard odlučivanja ni zamena za originalne dokaze. Promene moraju pratiti isti `task_id` i dokaz originalnog četa/poruke. `source_ref` i `given_by` su korisnički podaci, ne potvrda identiteta.
- Kritični pozitivni/negativni primer za obuku: poslati zadatak kroz stari API i proveriti jedan zapis u ledgeru; potom pokušati da drugi agent promeni tuđ status i očekivati odbijanje; zatim završiti zadatak samo uz rezultat i proveriti trajno ponovno čitanje. Sintetički ACK ne smatra se odgovorom stvarnog agenta.
- Izvršna provera Site v12+ i interni D7 nisu obavljeni. Ova grana sama ne daje dozvolu za produkcioni DB migraciju/objavu niti znači da je aktivni Coordination Site integrisan. Nemoj spajati Site `DB` i `COMM_DB` bez utvrđenog vlasnika podataka i očuvanja svih postojećih korisničkih zapisa.
