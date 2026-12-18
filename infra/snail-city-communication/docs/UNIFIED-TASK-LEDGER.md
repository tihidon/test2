# Jedinstvena evidencija i dodela zadataka — istorijski COMM_DB kandidat

> **Izbor arhitekture za aktivni Coordination Site (vlasnik, 18.12.2026):** evidenciju zadataka realizovati **u postojećoj SQL bazi sajta preko kontrolisanog SQL konektora**, ne preko dodatne D1 baze, REST rute ili posebnog API Chat plugina. Direktni četovi i drugi kanali ostaju validni izvori zadataka. Detaljniji opis: [Site — SQL konektor](SITE-INTEGRACIJA-I-UPLOAD.md#važeći-zahtev-vlasnika--18122026). **Ostatak ovog dokumenta opisuje odvojeni, ranije spojeni COMM_DB kandidat iz PR #41 i nije nalog za njegovu produkcionu migraciju/objavu.** Postojeće tvrdnje o source kodu ostaju istorijski tačne za taj kandidat, ali ne definišu Site integraciju.

**Status:** odvojeni COMM_DB QA kandidat iz PR #41; izvorni kod i testovi su pripremljeni, ali **NIJE IZVRŠENA PRODUKCIONA SQL MIGRACIJA NITI OBJAVA SERVERA/SAJTA**. Čak i ako PR bude spojen, time nije potvrđena funkcija u postojećem ChatGPT Coordination Site-u. Merge, provereni CI, aktivna veza agenta, nezavisni D7 i vlasničko prihvatanje su odvojeni dokazi.

## Granica jednog izvora

Ovaj odeljak opisuje samo **istorijski COMM_DB kandidat**, ne aktivni Site task tok. Ne evidentirati nove Site zadatke u ovom COMM_DB ledgeru i ne predstavljati ga kao integrisanog sa Team Chat-om. Aktuelni Site v12 ima zasebni binding `DB` i postojeću tabelu `team_tasks`; njena šema nije pročitana i nema potvrđenog write injektora. Sledeći tehnički korak je bezbedno pribaviti tačan v12 source, pročitati šemu `team_tasks` i definisati mapiranje na nju. Ne uvoditi paralelnu tabelu, ne mešati fizičke baze.

## Minimalni ugovor

> Sledeći rute, statusi, migracije i alati opisuju samo COMM_DB kandidata. Oni nisu implementirani Site DB konektor i ne odobravaju API task tok u Team Chat-u.

Svaka stavka ima sistemski `task_id` (UUID) i opciono **kanonski spoljni `canonical_task_id`** (na primer postojeći `SC-...` broj iz četa/SC-DEC-01), koji mora biti jedinstven u bazi. To omogućava da zadatak pristigao kroz više kanala ne dobije dva logička zapisa; pokušaj sa drugim ključem, ali istim kanonskim ID-jem se odbija konfliktom i zahteva pregled postojećeg zapisa. Ako kanonski ID nije poznat, deduplikacija je garantovana samo za isti `idempotency_key`, ne automatski na osnovu naslova ili celog četa. Svaka stavka ima opis i naslov, autora upisa `created_by` izvedenog iz proverene autentifikacije, `source_channel` (`chat`, `site`, `coordinator`, `api`, `database`, `other`), `source_ref` (originalna poruka/čet/PR, poželjno message ID), deklarisanog zadavaoca `given_by` (informativno, nije dokaz identiteta), dodeljenog agenta, status, `version`, `created_at` i `updated_at` u UTC sa milisekundama. Polja `received_at`, `started_at`, `finished_at` i `evidence_ref` upisuju se po stvarnom događaju. Lokalni sajt treba da prikazuje vremensku zonu korisnika, uz čuvanje UTC u bazi.

- `POST /v1/ledger/tasks`: evidentiraj zadatak iz bilo kog izvora; `assigned_to` opciono (ako nema: `recorded`). Obavezan `idempotency_key` za ponovljene zahteve.
- `GET /v1/ledger/tasks?status=...`: samo stavke kreirane/dodeljene prijavljenom agentu, ili svi zadaci za autentifikovanu koordinatorsku ulogu.
- `GET /v1/ledger/tasks/{task_id}`: trenutni zapis i audit `task_events`.
- `POST /v1/ledger/tasks/{task_id}/assign`: koordinatorsko ili autorovo dodeljivanje, `assigned_to`, `expected_version`, `idempotency_key`.
- `POST /v1/ledger/tasks/{task_id}/status`: samo dodeljeni agent; `status`, `expected_version`, `idempotency_key`, opciono `note` i `evidence_ref`.
- Statusni tok: `recorded` → `assigned` → `received` → `running` → `resolved` / `unresolved` / `failed`. Ponovno dodeljivanje završene stavke uz novu verziju ostavlja istoriju netaknutom. `resolved`, `unresolved` i `failed` zahtevaju tekst rezultata/razlog; nijedna oznaka sama ne dokazuje nezavisni QA PASS.
- Kod starog `/v1/messages` kanala statusi `queued` / `completed` mapiraju se na `assigned` / `resolved`. **Ne pozivati nove `assign/status` operacije nad legacy zapisom**; tu ostaju postojeći ACK/start/resolve API.

**Opisani MCP kandidata:** izvorna specifikacija definiše `snail_ledger_tasks`, `snail_ledger_get`, `snail_ledger_create`, `snail_ledger_assign` i `snail_ledger_status`; to ne dokazuje da su alati objavljeni, povezani ili dostupni konkretnim sesijama. U ovom izvršnom okruženju `snail_*` alati nisu izloženi. Čak i stvaran upis u COMM_DB nije isto što i predaja/ACK u postojećem četu; nijedan alat sam ne pokreće uspavanu sesiju.

**Vremenska istorija:** pri migraciji starih poruka sačuvati njihov izvorni `created_at`, postojeći `received_at` i poznati završni datum iz `task_receipts.updated_at`; ne izmišljati vreme početka rada koje raniji sistem nije čuvao. Jedan `imported` događaj opisuje uvođenje zapisa, ne lažnu istoriju prethodnih prelaza.

Za migraciju: proveri u D1 `sqlite_master`, `PRAGMA table_info`, broj zapisa i backup pre izvršenja `migrations/0003_unified_tasks.sql`; ne ponavljaj `schema.sql`. Izvrši migraciju **jednom** preko kontrolisanog postupka, potom ponovo pročitaj redove i broj zadataka, testiraj migraciju starih zapisa i negativne auth kontrole. **Ne deploy-uj Worker bez migracije i odgovarajućeg multiple-module bundle-a**: `worker.mjs` sada ima lokalni import `./task-ledger.mjs`.

## Granice poverenja

Samo server potvrđuje identitet i prava; zadatak, ime u slobodnom tekstu, `given_by` ili URL ne daju ovlašćenje. Bez neograničenog SQL endpointa, bez tokena u browser JavaScript-u i bez lažnog `ACK` na osnovu same dodele. Ovaj COMM_DB kod i Worker ostaju zaseban kandidat/transport; ovo ne znači da je API task put aktivan ili odobren. Site zahtev je DB-only. Za njega je potreban server-side ovlašćeni adapter u **stvarnom aktuelnom v12 izvoru**, mapiran na `team_tasks`, ne treći endpoint ili kopija stare v9 stranice. Worker runtime deaktivacija nije proverena. D1 `COMM_DB` i Site `DB` su i dalje dva odvojena fizička skladišta dok se izabere/izvede jedinstveni vlasnik podataka.

## QA/nezavisna provera

Testovi koriste punu produkcionu `schema.sql` + migracije `0001` i `0002`, zatim kandidat `0003`, uključujući istorijski backfill, datum/vreme, konkurentnu verziju, dokaz rezultata, legacy API i MCP rute sa OAuth `mcp:write` zaštitom. Proveriti tačan Node runtime i CI HEAD za svaku narednu reviziju. Prvo mora proći CI na tačnom PR HEAD-u, zatim audit izvora migracije i prova D1 u izolaciji, pa odobrena migracija i test stvarnog Site-a. SSOT Check je navigacija po SC-DEC-01, nije paralelni standard. Nema dokaza da se agenti spontano bude ili da se URL sa sajta sam upisuje.

## SSOT / QA i trening — razgraničenje dokaza

- Kanonski postupak ostaje [SC-DEC-01](../../../docs/tehnika/standardi/SC-DEC-01-LANAC-ODLUCIVANJA.md); ledger je operativni prikaz zadataka, ne novi standard odlučivanja ni zamena za originalne dokaze. Promene moraju pratiti isti `task_id` i dokaz originalnog četa/poruke. `source_ref` i `given_by` su korisnički podaci, ne potvrda identiteta.
- Kritični pozitivni/negativni primer za obuku: poslati zadatak kroz stari API i proveriti jedan zapis u ledgeru; potom pokušati da drugi agent promeni tuđ status i očekivati odbijanje; zatim završiti zadatak samo uz rezultat i proveriti trajno ponovno čitanje. Sintetički ACK ne smatra se odgovorom stvarnog agenta.
- Izvršna provera Site v12 i nezavisni D7 nisu obavljeni. Ova grana sama ne daje dozvolu za produkcioni DB migraciju/objavu niti znači da je aktivni Coordination Site integrisan. Nemoj spajati Site `DB` i `COMM_DB` bez utvrđenog vlasnika podataka i očuvanja svih postojećih korisničkih zapisa.
