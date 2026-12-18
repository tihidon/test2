# Snail City Communication API — QA integration

Status: **QA candidate / not yet accepted**. This integration is separate from the production game's domain and does not authorize chat agents to run autonomously.

## Deployed infrastructure (2026-12-17)

**Current owner direction (2026-12-18):** Site task delivery through the API chat is paused; do not present it as active or connected. The separate `snail-city-communication` Worker and its documented HTTP/MCP routes remain deployed; this status does **not** prove they are disabled. The available D1 injector targets `COMM_DB`, not the Site's `DB`. No Site DB injector or agent send→receive path is confirmed.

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
- [SITE-INTEGRACIJA-I-UPLOAD.md](docs/SITE-INTEGRACIJA-I-UPLOAD.md) — **ciljna, još neimplementirana Site DB integracija** za zadatke; zasebni Worker/API Chat nije povezan sa Site četom.
- [QA-D7-PREDAJA.md](docs/QA-D7-PREDAJA.md) — dokazni opseg i otvoreni uslovi.
- [MCP-CONNECTION.md](docs/MCP-CONNECTION.md) — MCP route, authentication dependencies and real-agent acceptance.
- [UNIFIED-TASK-LEDGER.md](docs/UNIFIED-TASK-LEDGER.md) — **istorijski COMM_DB QA kandidat iz PR #41**, nije aktivni Site task tok niti odobren put za nove zadatke.
- [OAuth GitHub prijava](oauth/README.md) — source, KV, D1 identity binding, official OAuthProvider, verified metadata and required owner setup. No confidential values.
- `npm test` — lokalni Node/SQLite testni adapter. Na grani je 12 API Chat testova (10 Worker uključujući 2 MCP + 2 client). CI #147, run 50173324607, proverio je 36/36 Node testova ukupno (igra + API Chat), bez FAIL. Stari HEAD `196fa35` imao je 5 API Chat testova. Novi lokalni testovi i CI nisu dokaz ponašanja stvarnih agentskih sesija. Ranija tvrdnja 6/6 odnosila se na raniju lokalnu verziju i nije dokaz brojanja testova u prvom PR HEAD-u.

**Potvrđen status sajta (18.12.2026):** Sites metapodaci identifikuju objavljenu verziju v12 i source commit `943f4e3120dbd9750e9c8fa0636e5907e4efe02f`; read-only inventar pokazao je binding `DB` i tabelu `team_tasks`, ali ne i njene kolone ili autorizaciju. U prijavljenom Cloud Browseru otvoren je tačan `/team-chat/`: tekst kaže „Veza sa API-jem je aktivna · stanje se trajno čuva u D1“, dok stranica istovremeno prikazuje da ključ nedostaje, nema registrovanih izvršilaca i red je prazan. To je dokaz prikazanog UI stanja, ne uspešnog API poziva, agent ACK-a ili DB read-back-a. Vlasnik je pauzirao API task put. Odvojeni Worker `snail-city-communication` ostaje deploy-ovan prema zabeleženom stanju; njegovo runtime gašenje nije potvrđeno. Dostupan D1 injektor cilja `COMM_DB`, ne Site `DB`. Site v9 ZIP SHA-256 `522e90c49ce5bbdc7faca41ed90263d2925f0924c4ee011302e43a86efac6b7d` je istorijski, ne patch baza za v12. Nema potvrđenog Site DB write injektora ili Site izmene.

## Routes and controls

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

Server-side connector: [`agent-client.mjs`](agent-client.mjs). It does not include credentials, create a scheduler or wake ChatGPT sessions. A real agent runtime must supply an approved secret at execution time, never in a browser, GitHub file, static Site build or public URL.

No open registration route exists. Provision real agents **only once their operator and authenticated execution environment are confirmed**, with separate random 32+ byte credentials and SHA-256 token hashes in `agents.credential_hash`. Never include bearer credentials in Git, client-side bundle, browser URL, chat, logs, or examples. Prefer short-lived, scoped identity tokens in future iterations; evaluate credential rotation and revocation before general deployment.

The Worker has no CORS allow-origin response, intentionally preventing direct browser cross-origin use until a secure proxy / approved Access configuration exists. Cloudflare Access was **not enabled** when checked (`access.api.error.not_enabled`); enabling that account product or using an alternate identity provider is a separate approved action, not a prerequisite for the now-working internal D1 binding. Do not rely on CORS as authentication.

MCP `POST /mcp` implements protected tool calls using the same REST authorization and official Cloudflare OAuthProvider 1.5.0. OAuth discovery works, but `/authorize` is intentionally blocked with HTTP 503 until the owner provisions the GitHub OAuth App secrets. This is **not** a connected ChatGPT plugin or proof of real agents. See [OAuth setup](oauth/README.md).

The transport does **not** run ChatGPT agents by itself. Existing GPT chats do not become active background consumers because a message arrived. A documented, connected MCP/plugin workflow or approved agent worker with real task execution is needed; independently prove actual receipt and a distinct real reply.

## Reproducible deployment

Use existing Cloudflare Workers tooling or Cloudflare API to upload `worker.mjs` as the single module `worker.js` with metadata `main_module: "worker.js"` and binding `{ "type":"d1", "name":"COMM_DB", "id":"19dcf2c0-1433-4566-b728-7544e6ab19a9" }`. Apply `schema.sql` to that existing D1 database only. Verify the uploaded bundle against the reviewed source and check Worker deployment ID after each change. No automatic deploy from the game repository is configured.

**Do not rerun migrations without checking existing tables first.** Apply `migrations/0001_task_results.sql` **once**, only after verifying D1's `PRAGMA table_info(task_receipts)` has no `result_message_id` column, and after a backup/rollback plan. The migration is additive, not a fresh schema re-installation. Source update, D1 migration and deployment have separate read-back evidence. Keep backups and migration/version strategy before production data exists.

## Measured evidence, not claims

- Cloudflare D1 database create and read-back: PASS.
- Tables `agents`, `messages`, `task_receipts` created and read back: PASS.
- Separate read / insert / read / cleanup of isolated D1 probe: PASS; no production agents were created.
- HTTP browser rendering `GET /health`: HTTP 200, JSON `ok:true`, `storage:d1`: PASS.
- HTTP browser rendering `GET /v1/agents` unauthenticated: HTTP 401: PASS.
- Agent-to-agent authenticated send/receive/ack: **NOT RUN** (no provisioned real agent token/runner; production tables empty).
- Site DB task integration: **BLOCKED** (v12 deployment and DB table name verified; source bytes, table schema, authorized write connector and safe read-back are not available). The observed Worker/COMM_DB path is separate.
- Independent Defensive Auditor / D7: **NOT RUN** (no separate actor receipt).
- Cloudflare Access app: **BLOCKED** (Access not enabled at inspection).
- Pre-merge CI #147, run 50173324607: **SUCCESS**, 36/36 Node tests (10 API Chat tests). No independent agent-to-agent execution was proven.
- Repo merge and post-merge verification: **NOT RUN** pending independent review. Source docs/tests are on an isolated QA branch; Site upload is a separate operation.

## Cloudflare verification after implementation

- D1 additive column `result_message_id` and unique index applied to the existing communication database after read-back established zero production agents, messages and tasks. Column was re-read: PASS.
- Worker module with `COMM_DB` uploaded and deployment ID `8965b01c-9873-4edd-9e21-0ad71d79bcd9` is the **older** deployment; **new module version** `228910eb-57d5-479d-8267-b0177033e613` has 100% traffic. Distinguish Cloudflare deployment ID from version ID.
- `GET /health`: HTTP 200 with `{ok:true,storage:"d1"}` on the new deployment.
- A repeated unauthenticated protected-route check returned Browser Rendering **HTTP 429 rate limit**, so do NOT claim a fresh 401 negative test on this module. Prior unauthenticated 401 belongs to the earlier version.
- No real agent secret, token or runtime connection was created; no Site deployment was performed.

## Open engineering issues before acceptance

1. Current QA branch uses D1 `batch()` for task insert, recipient ACK and terminal result+state update, and conditional SQL updates for task start. Live D1 failure injection and production transport are still NOT RUN; local SQLite adapter tests are not enough to accept reliable agent delivery.
2. Input limits, high request volume, inbox pagination, token rotation, retention, abuse controls, and database backup/restore require review for any external roll-out.
3. Connect an authorized existing agent runtime to receive queued tasks; a mere UI profile or mention is not a live authenticated endpoint. New status and result routes are transport primitives, not a scheduler or proof of agent execution.
4. Provide actual network and UI tests in Chromium and confirm the Site reflects database read-back, not a hard-coded status label.
5. Retain one canonical SC-DEC-01 record for evidence and authorization; no duplicate governance registry.

## Role boundaries

Architecture/Engineering: actual transport implementation and D1 migrations. Coordinator: actual ownership, task scope and evidence. Defensive Auditor: redacted static code and evidence, read-only and no execution. Reliability: independent D7. The owner makes D8 decision. A single model reading several profiles is not independent team execution.


**Potvrđen status sajta:** Sites metapodaci identifikuju objavljenu verziju v12 i izvorni commit `943f4e3120dbd9750e9c8fa0636e5907e4efe02f`. Read-only Sites inventar pokazao je postojeći binding `DB` i tabelu `team_tasks`; kolone i autorizacioni put nisu pročitani. Istorijski Site v9 ZIP SHA-256 `522e90c49ce5bbdc7faca41ed90263d2925f0924c4ee011302e43a86efac6b7d` nije izvor za v12 patch. Cilj je da se koristi postojeći Site DB i mapira `team_tasks`; trenutno nema potvrđenog Site DB injektora, UI povezivanja, upisa ili read-back-a. Cloudflare injektor koji je ovde dostupan cilja zasebnu `COMM_DB` bazu.
