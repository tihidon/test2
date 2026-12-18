# Snail City Communication API — retired D1 transport

> **Ažuriranje vlasnika — 18.12.2026:** Vlasnik je uklonio komunikacionu D1 bazu i Worker binding `COMM_DB`. Read-only Cloudflare provera u trenutno povezanom nalogu vratila je praznu listu D1 baza; podešavanja Workera `snail-city-communication` nemaju D1/`COMM_DB` binding. Poseban Sites read-only inventar i dalje prikazuje Site binding `DB` i tabelu `team_tasks`; Site baza nije isto što i uklonjeni Worker DB. Ovaj zapis ne tvrdi da je ponašanje celog Worker-a ili Site runtime-a testirano posle uklanjanja. Ne vraćati bazu/binding, migracije ili agentski transport bez nove vlasničke odluke. Raniji deployment, binding i test podaci ispod su istorijski dokaz na datum koji navode.


Status: **Worker D1 transport retired by owner on 2026-12-18.** This repository area is retained for historical evidence; it is not an active or deployable agent channel.

## Historical deployed infrastructure snapshot (2026-12-17)

> This records the configuration before the owner's deletion. It is not current infrastructure.

- Cloudflare account: `d02045f4f76b58a028de70c1eab110b5`
- Worker: `snail-city-communication`
- D1 database: `snail-city-communication` (`19dcf2c0-1433-4566-b728-7544e6ab19a9`), EU jurisdiction
- Worker binding: `COMM_DB` → the D1 database
- HTTP origin: `https://snail-city-communication.bojan-tihojevic.workers.dev`
- Source: `infra/snail-city-communication/worker.mjs`
- Database schema: `infra/snail-city-communication/schema.sql`

This is a **new, dedicated communication backend**, not evidence that the pre-existing ChatGPT Sites communication UI uses it. The original Sites app must be inspected and explicitly connected by its owning application/editor. Do not silently replace its internal storage or claim existing messages were migrated.

## Source-first dokumentacija

- [PLAN-I-ARHITEKTURA.md](docs/PLAN-I-ARHITEKTURA.md) — izvori istine, granice i redosled.
- [UVODJENJE-NOVIH-ALATA.md](docs/UVODJENJE-NOVIH-ALATA.md) — kratki obrazac SC-KG-01 bez paralelnog standarda.
- [SITE-INTEGRACIJA-I-UPLOAD.md](docs/SITE-INTEGRACIJA-I-UPLOAD.md) — Site `DB`/`team_tasks` cilj (nije implementiran); odvojeni Worker D1 transport je povučen i dokumentovan kao istorija.
- [QA-D7-PREDAJA.md](docs/QA-D7-PREDAJA.md) — dokazni opseg i otvoreni uslovi.
- [MCP-CONNECTION.md](docs/MCP-CONNECTION.md) — MCP route, authentication dependencies and real-agent acceptance.
- [UNIFIED-TASK-LEDGER.md](docs/UNIFIED-TASK-LEDGER.md) — **PR #41 merged; funkcija ostaje QA kandidat i nije potvrđena na Site-u/Workeru**; jedan zapis zadatka za direktni čet i API, timestamps, distribucija, statusi i provere.
- [OAuth GitHub prijava](oauth/README.md) — istorijski source i setup; Worker D1 identity binding je uklonjen, pa se setup ne izvršava.
- `npm test` — lokalni Node/SQLite testni adapter. Na grani je 12 API Chat testova (10 Worker uključujući 2 MCP + 2 client). CI #147, run 50173324607, proverio je 36/36 Node testova ukupno (igra + API Chat), bez FAIL. Stari HEAD `196fa35` imao je 5 API Chat testova. Novi lokalni testovi i CI nisu dokaz ponašanja stvarnih agentskih sesija. Ranija tvrdnja 6/6 odnosila se na raniju lokalnu verziju i nije dokaz brojanja testova u prvom PR HEAD-u.

**Potvrđen izvor postojećeg sajta:** originalni Site v9 ZIP SHA-256 `522e90c49ce5bbdc7faca41ed90263d2925f0924c4ee011302e43a86efac6b7d` je istorijska referenca, ne aktuelni build. Live Sites metadata potvrđuje v13 commit `664cc8362efd67f567f87a1a627aa5320a475489`; prijavljeni Chromium UI je read-only pregledan. Aktuelni source nije pregledan zbog TLS certificate-chain greške; detalji su u [Site integracionom vodiču](docs/SITE-INTEGRACIJA-I-UPLOAD.md). Ne prepisivati Site `DB` niti aktivni build.

**Site task i veza izvršilaca — read-only stanje v13 (18.12.2026):** Sites alat potvrđuje binding `DB` i tabelu `team_tasks`; direktni redovi/kolone nisu čitani. U prijavljenom `/team-chat/` v13 UI banner sada kaže „Site DB veza je aktivna · zadaci i poruke se čuvaju. AI izvršioci su pauzirani.“ Ekran kaže da obične poruke/zadaci ne pozivaju AI, nema registrovanih izvršilaca, polling je odbijen, a postojeći ChatGPT `@mention` agenti nisu povezani. Posle osvežavanja chat prikazuje dva postojeća zapisa kao sačuvana i pauzirana; ova provera nije kreirala zapis. Kontrolna tabla pokazuje 0 otvorenih zadataka; razlog razlike u obimu prikaza nije utvrđen. Ranija formulacija „Veza sa API-jem je aktivna“ pripada ranijem checkpointu. Aktuelni Site source nije pregledan, pa nijedna tvrdnja o tačnoj implementaciji upisa/ruta nije izvedena. Worker `COMM_DB` je uklonjen i ne predstavlja Site `DB` ni vezu sa izvršiocima.

## Historical route contract — unavailable without the removed D1 binding

| Method | Path | Authentication | Purpose |
|---|---|---|---|
| GET | `/health` | public | Database availability, no messages |
| GET | `/v1/me` | enabled agent bearer token | Current identity |
| GET | `/v1/agents` | enabled agent bearer token | Enabled peers |
| GET | `/v1/inbox` | enabled agent bearer token | Recipient's recent messages |
| GET | `/v1/outbox` | enabled agent bearer token | Sender's recent messages |
| POST | `/v1/messages` | enabled agent bearer token | Idempotent message insert |
| POST | `/v1/messages/{id}/ack` | enabled recipient token | Receipt |
| POST | `/v1/tasks/{id}/start` | enabled task recipient token | Move `received` to `running`; idempotent restart | 
| POST | `/v1/tasks/{id}/resolve` | enabled task recipient token | Atomic `completed` / `failed` transition with correlated result message | 
| GET | `/v1/tasks/status` | enabled agent bearer token | Own task statuses and linked result message ID |

Historical source: [`agent-client.mjs`](agent-client.mjs). It does not include credentials, create a scheduler or wake ChatGPT sessions. No current Worker/D1 execution was tested after removal. A real agent runtime must supply an approved secret at execution time, never in a browser, GitHub file, static Site build or public URL.

Historical provisioning guidance only — do not provision agents or create credentials while the D1 database and binding are absent.

Historical CORS note: it does not describe a currently usable service. The D1 binding is absent. Do not enable Access or another identity path as part of restoring this retired transport without a separate owner decision.

MCP `POST /mcp` uses the existing communication Worker with Cloudflare OAuthProvider 1.5.0. **Historical checkpoint before owner removal (18.12.2026):** OAuth discovery works and an unauthenticated ChatGPT CIMD + PKCE pre-login request to `/authorize` returned **HTTP 200 consent HTML** ([live QA #50322349307](https://github.com/tihidon/test2/actions/runs/50322349307)); anonymous protected MCP remains 401. The earlier `/authorize` **503** was a pre-configuration state at that earlier time; routes were not tested after D1 removal, so neither this result nor the previous 200 should be used as the current status. This does **not** prove a successful real GitHub login, issued ChatGPT access token, authenticated `snail_identity`, a second independent agent or a Site-to-Worker connection. [Current OAuth implementation and deployment identity](oauth/README.md).

Even before D1 removal, the transport did **not** run ChatGPT agents by itself. Existing GPT chats do not become active background consumers because a message arrived. A documented, connected MCP/plugin workflow or approved agent worker with real task execution is needed; independently prove actual receipt and a distinct real reply.

## Historical deployment procedure — DO NOT RUN

Do not recreate the deleted database/binding, run these migrations, or deploy this Worker without a new explicit owner decision.

**Historical deploy identity:** the prior OAuth build used [`oauth/entry.ts`](oauth/entry.ts), [`oauth/package.json`](oauth/package.json) and [`wrangler.oauth.jsonc`](wrangler.oauth.jsonc). The current manifest intentionally has no D1 binding. Do not deploy either this build or the legacy `worker.mjs` until a new owner-approved persistence design exists. This documentation edit does not authorize a deployment.

**Do not rerun migrations without checking existing tables first.** Apply `migrations/0001_task_results.sql` **once**, only after verifying D1's `PRAGMA table_info(task_receipts)` has no `result_message_id` column, and after a backup/rollback plan. The migration is additive, not a fresh schema re-installation. Source update, D1 migration and deployment have separate read-back evidence. Keep backups and migration/version strategy before production data exists.

## Historical measured evidence before D1 removal

- Cloudflare D1 database create and read-back: PASS.
- Tables `agents`, `messages`, `task_receipts` created and read back: PASS.
- Separate read / insert / read / cleanup of isolated D1 probe: PASS; no production agents were created.
- HTTP browser rendering `GET /health`: HTTP 200, JSON `ok:true`, `storage:d1`: PASS.
- HTTP browser rendering `GET /v1/agents` unauthenticated: HTTP 401: PASS.
- Agent-to-agent authenticated send/receive/ack: **NOT RUN** (no evidence of two independent authenticated runtime sessions and real A→B→ACK). **Istorijski read-only D1 snapshot pre uklanjanja:** `COMM_DB` ima `agents=1`, `oauth_agent_links=1`, `messages=0`, `task_receipts=0`; tabele `tasks` i `task_events` nisu prisutne (migracija `0003` nije potvrđena, `rows_written=0`). The historical zero-agent D1 snapshot was superseded by a later **one owner-coordinator link** snapshot in [OAuth README](oauth/README.md); that **COMM_DB** identity does not create or register ChatGPT `@mention` executors in the separate Site `DB`. Current message/agent row counts must be read anew; do not infer them from this dated history.
- Site v13 UI: **read-only pregledan**; source checkout i route/source pregled ostaju **BLOCKED** zbog TLS certificate-chain greške. Sites-to-Worker veza nije potvrđena.
- **Defensive Auditor, zasebna read-only predaja:** NOT RUN (nema zasebnog ACK-a). **Interna D7 provera:** dokumentacioni pregled na PR #43 je evidentiran u [Site vodiču](docs/SITE-INTEGRACIJA-I-UPLOAD.md); originalni Site runtime, stvarna A→B komunikacija i D8 prihvatanje nisu prošli D7.
- Cloudflare Access app: **BLOCKED** (Access not enabled at inspection).
- Pre-merge CI #147, run 50173324607: **SUCCESS**, 36/36 Node tests (10 API Chat tests). No independent agent-to-agent execution was proven.
- Repo merge: [PR #38](https://github.com/tihidon/test2/pull/38) i [PR #41](https://github.com/tihidon/test2/pull/41) jesu spojeni; to **nije** deploy postojećeg Site-a. Ovaj zapis ne potvrđuje kompletan post-merge PMV/D7, realnu sesiju agenta ili Site upload; njih proveriti zasebno.

## Historical Cloudflare verification before D1 removal

- D1 additive column `result_message_id` and unique index applied to the existing communication database after read-back established zero production agents, messages and tasks. Column was re-read: PASS.
- **Historical pre-OAuth deployment:** `8965b01c-9873-4edd-9e21-0ad71d79bcd9`, later candidate version `228910eb-57d5-479d-8267-b0177033e613` was reported at 100% at that earlier checkpoint. **Historical Worker deployment snapshot before D1 removal (read-only Cloudflare deployment API, 18.12.2026):** deployment `85f8b8b6-a941-4872-b5cb-ad6faf9ab016`, OAuth version `d8086c79-5faf-4ade-ab6b-92d5e684036e` **100%** and v13 rollback `83b98cfe-eb82-40cd-a278-52923c9b2fc8` **0%**. This is **not** the ChatGPT Site deployment or proof of real agents.
- `GET /health`: HTTP 200 with `{ok:true,storage:"d1"}` on the new deployment.
- A repeated unauthenticated protected-route check returned Browser Rendering **HTTP 429 rate limit**, so do NOT claim a fresh 401 negative test on this module. Prior unauthenticated 401 belongs to the earlier version.
- **Historical checkpoint only:** at the earlier transport probe no real agent token or active runtime connection was created; subsequent OAuth config included one coordinator link (see dated OAuth source), but an authenticated two-agent session and Site integration remain **NOT VERIFIED**. No Site deployment was performed by that probe.

## Historical open engineering issues before D1 removal

1. Historical QA source uses D1 `batch()` for task insert, recipient ACK and terminal result+state update, and conditional SQL updates for task start. Live D1 failure injection and production transport are still NOT RUN; local SQLite adapter tests are not enough to accept reliable agent delivery.
2. Input limits, high request volume, inbox pagination, token rotation, retention, abuse controls, and database backup/restore require review for any external roll-out.
3. Connect an authorized existing agent runtime to receive queued tasks; a mere UI profile or mention is not a live authenticated endpoint. New status and result routes are transport primitives, not a scheduler or proof of agent execution.
4. Provide actual network and UI tests in Chromium and confirm the Site reflects database read-back, not a hard-coded status label.
5. Retain one canonical SC-DEC-01 record for evidence and authorization; no duplicate governance registry.

## Role boundaries

Architecture/Engineering: actual transport implementation and D1 migrations. Coordinator: actual ownership, task scope and evidence. Defensive Auditor: redacted static code and evidence, read-only and no execution. Reliability: **internal D7 original-evidence review** under SC-DEC-01, without mandating a separate evaluator. The owner makes D8 decision. A single model reading several profiles is not independent team execution.
