# Jedinstvena evidencija i dodela zadataka — integracioni kandidat

**Status:** implementirano u izolovanoj QA grani; **NIJE MIGRIRANO/OBJAVLJENO**. Ovo nije izmena aktuelnog ChatGPT Coordination Site-a.

## Granica jednog izvora

Zadaci koji su poslati kao stare API poruke i zadaci primljeni direktno u četu, preko sajta ili od vlasnika prikazuju se u jednom registru `tasks` u **postojećoj** komunikacionoj bazi `COMM_DB`. Istorija događaja je u `task_events`; stari transport `messages/task_receipts` ostaje i sinhronizuje se SQL triggerima. Ovo **ne znači** da je druga, postojeća baza Coordination Site-a integrisana: njen aktuelni kod još mora da se utvrdi pre povezivanja i UI izmene. Ne praviti treći registar niti mešati podatke bez migracije.

## Minimalni ugovor

Svaka stavka ima sistemski `task_id` (UUID), opis i naslov, autora upisa `created_by` izvedenog iz proverene autentifikacije, `source_channel` (`chat`, `site`, `coordinator`, `api`, `database`, `other`), `source_ref` (originalna poruka/čet/PR, poželjno message ID), deklarisanog zadavaoca `given_by` (informativno, nije dokaz identiteta), dodeljenog agenta, status, `version`, `created_at` i `updated_at` u UTC sa milisekundama. Polja `received_at`, `started_at`, `finished_at` i `evidence_ref` upisuju se po stvarnom događaju. Lokalni sajt treba da prikazuje vremensku zonu korisnika, uz čuvanje UTC u bazi.

- `POST /v1/ledger/tasks`: evidentiraj zadatak iz bilo kog izvora; `assigned_to` opciono (ako nema: `recorded`). Obavezan `idempotency_key` za ponovljene zahteve.
- `GET /v1/ledger/tasks?status=...`: samo stavke kreirane/dodeljene prijavljenom agentu, ili svi zadaci za autentifikovanu koordinatorsku ulogu.
- `GET /v1/ledger/tasks/{task_id}`: trenutni zapis i audit `task_events`.
- `POST /v1/ledger/tasks/{task_id}/assign`: koordinatorsko ili autorovo dodeljivanje, `assigned_to`, `expected_version`, `idempotency_key`.
- `POST /v1/ledger/tasks/{task_id}/status`: samo dodeljeni agent; `status`, `expected_version`, `idempotency_key`, opciono `note` i `evidence_ref`.
- Statusni tok: `recorded` → `assigned` → `received` → `running` → `resolved` / `unresolved` / `failed`. Ponovno dodeljivanje završene stavke uz novu verziju ostavlja istoriju netaknutom. `unresolved` i `failed` zahtevaju razlog.
- Kod starog `/v1/messages` kanala statusi `queued` / `completed` mapiraju se na `assigned` / `resolved`. **Ne pozivati nove `assign/status` operacije nad legacy zapisom**; tu ostaju postojeći ACK/start/resolve API.

Za migraciju: proveri u D1 `sqlite_master`, `PRAGMA table_info`, broj zapisa i backup pre izvršenja `migrations/0003_unified_tasks.sql`; ne ponavljaj `schema.sql`. Izvrši migraciju **jednom** preko kontrolisanog postupka, potom ponovo pročitaj redove i broj zadataka, testiraj migraciju starih zapisa i negativne auth kontrole. **Ne deploy-uj Worker bez migracije i odgovarajućeg multiple-module bundle-a**: `worker.mjs` sada ima lokalni import `./task-ledger.mjs`.

## Granice poverenja

Samo server potvrđuje identitet i prava; zadatak, ime u slobodnom tekstu, `given_by` ili URL ne daju ovlašćenje. Bez neograničenog SQL endpointa, bez tokena u browser JavaScript-u i bez lažnog `ACK` na osnovu same dodele. Stari kod i komunikacioni API se čuvaju. Za Site je potreban server-side ovlašćeni adapter ili integracija u njegov **stvarni aktuelni izvor**, ne treći endpoint ili kopiranje stare v9 stranice. D1 `COMM_DB` i Site `DB` su i dalje dva odvojena fizička skladišta dok se izabere/izvede jedinstveni vlasnik podataka.

## QA/nezavisna provera

Lokalni Node 22 SQLite testovi: direktno evidentiranje iz četa; vreme/ID; čitanje samo za ovlašćene; konflikt idempotencije; stanja i verzije; neuspeh sa razlogom; legacy triggere. Prvo mora proći CI na tačnom PR HEAD-u, zatim audit izvora migracije i prova D1 u izolaciji, pa odobrena migracija i test stvarnog Site-a. SSOT Check je navigacija po SC-DEC-01, nije paralelni standard. Nema dokaza da se agenti spontano bude ili da se URL sa sajta sam upisuje.
