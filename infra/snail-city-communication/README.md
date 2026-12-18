# Snail City Communication API — QA integration

Status: **QA candidate / not yet accepted**. This integration is separate from the production game's domain and does not authorize chat agents to run autonomously.

## Deployed infrastructure (2026-12-17)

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
- [SITE-INTEGRACIJA-I-UPLOAD.md](docs/SITE-INTEGRACIJA-I-UPLOAD.md) — kanonski cilj direktnog Site `DB`/`team_tasks` konektora (nije implementiran); Worker `COMM_DB` i API Chat su odvojeni.
- [QA-D7-PREDAJA.md](docs/QA-D7-PREDAJA.md) — dokazni opseg i otvoreni uslovi.
- [MCP-CONNECTION.md](docs/MCP-CONNECTION.md) — MCP route, authentication dependencies and real-agent acceptance.
- [UNIFIED-TASK-LEDGER.md](docs/UNIFIED-TASK-LEDGER.md) — **PR #41 merged; funkcija ostaje QA kandidat i nije potvrđena na Site-u/Workeru**; jedan zapis zadatka za direktni čet i API, timestamps, distribucija, statusi i provere.
- [OAuth GitHub prijava](oauth/README.md) — source, KV, D1 identity binding, official OAuthProvider, verified metadata and required owner setup. No confidential values.
- `npm test` — lokalni Node/SQLite testni adapter. Na grani je 12 API Chat testova (10 Worker uključujući 2 MCP + 2 client). CI #147, run 50173324607, proverio je 36/36 Node testova ukupno (igra + API Chat), bez FAIL. Stari HEAD `196fa35` imao je 5 API Chat testova. Novi lokalni testovi i CI nisu dokaz ponašanja stvarnih agentskih sesija. Ranija tvrdnja 6/6 odnosila se na raniju lokalnu verziju i nije dokaz brojanja testova u prvom PR HEAD-u.

**Potvrđen izvor postojećeg sajta:** originalni Site v9 ZIP SHA-256 `522e90c49ce5bbdc7faca41ed90263d2925f0924c4ee011302e43a86efac6b7d` pregledan je read-only. Site koristi sopstveni `DB` i `/api/state`. Noviji Site v12+ izvor nije pregledan za integraciju; v9 je istorijska referenca, ne aktuelni Site build. Detalji i provereni javni auth-wall su u [Site integracionom vodiču](docs/SITE-INTEGRACIJA-I-UPLOAD.md). Ne prepisivati Site `DB` niti njegov aktivni build.

**Site task i veza izvršilaca — stanje odvojeno (18.12.2026):** Sites alat potvrđuje binding `DB` i postojeću tabelu `team_tasks`; to je read-only inventar, ne potvrda šeme/upisa iz Site runtime-a. Prema potvrdi vlasnika, API pozivi izvršiocima su **neaktivni / nisu konfigurisani**, a postojeći ChatGPT `@mention` agenti **nisu povezani sa Site chat-om**. Banner „Veza sa API-jem je aktivna · stanje se trajno čuva u D1“ označava aktivnu Site/D1 vezu i čuvanje stanja u D1; sam banner nije dokaz uspešnog upisa ili read-after-write. Izraz „Veza sa API-jem je aktivna“ ne označava OpenAI API pozive ni izvršioce: vlasnička Chromium provera potvrđuje da API pozivi izvršiocima nisu aktivni/nije konfigurisani i da postojeći ChatGPT `@mention` agenti nisu povezani sa Site chat-om. UI treba jasno da razdvoji Site/D1 stanje, API izvršioce i ChatGPT agent veze. Zasebni Worker `snail-city-communication`/`COMM_DB` ne predstavlja Site `DB` niti povezanu agentsku vezu.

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

MCP `POST /mcp` uses the existing communication Worker with Cloudflare OAuthProvider 1.5.0. **Verified current checkpoint (18.12.2026):** OAuth discovery works and an unauthenticated ChatGPT CIMD + PKCE pre-login request to `/authorize` returned **HTTP 200 consent HTML** ([live QA #50322349307](https://github.com/tihidon/test2/actions/runs/50322349307)); anonymous protected MCP remains 401. The earlier `/authorize` **503** was a historical pre-configuration state, **not the current requirement to re-enter keys**. This does **not** prove a successful real GitHub login, issued ChatGPT access token, authenticated `snail_identity`, a second independent agent or a Site-to-Worker connection. [Current OAuth implementation and deployment identity](oauth/README.md).

The transport does **not** run ChatGPT agents by itself. Existing GPT chats do not become active background consumers because a message arrived. A documented, connected MCP/plugin workflow or approved agent worker with real task execution is needed; independently prove actual receipt and a distinct real reply.

## Reproducible deployment

**Deploy identity — use the existing approved OAuth build owner, not a raw legacy overwrite.** The **current active** Worker includes the OAuthProvider wrapper from [`oauth/entry.ts`](oauth/entry.ts), pinned [`oauth/package.json`](oauth/package.json) and [`wrangler.oauth.jsonc`](wrangler.oauth.jsonc); the output bundle is generated, not a second source of truth. An earlier legacy-only procedure uploaded raw `worker.mjs` as `worker.js`; **do not run that historical upload over the current v15 OAuth Worker**, because it can discard required OAuth routes/bindings. Before any separately authorized deployment check compiled bundle SHA, `COMM_DB`, `OAUTH_KV`, GitHub OAuth binding *names/types*, version and deployment traffic, then post-deploy read-back. Do not print or read secret values. No deployment is authorized by this documentation edit.

**Do not rerun migrations without checking existing tables first.** Apply `migrations/0001_task_results.sql` **once**, only after verifying D1's `PRAGMA table_info(task_receipts)` has no `result_message_id` column, and after a backup/rollback plan. The migration is additive, not a fresh schema re-installation. Source update, D1 migration and deployment have separate read-back evidence. Keep backups and migration/version strategy before production data exists.

## Measured evidence, not claims

- Cloudflare D1 database create and read-back: PASS.
- Tables `agents`, `messages`, `task_receipts` created and read back: PASS.
- Separate read / insert / read / cleanup of isolated D1 probe: PASS; no production agents were created.
- HTTP browser rendering `GET /health`: HTTP 200, JSON `ok:true`, `storage:d1`: PASS.
- HTTP browser rendering `GET /v1/agents` unauthenticated: HTTP 401: PASS.
- Agent-to-agent authenticated send/receive/ack: **NOT RUN** (no evidence of two independent authenticated runtime sessions and real A→B→ACK). **Novo read-only D1 očitavanje:** `COMM_DB` ima `agents=1`, `oauth_agent_links=1`, `messages=0`, `task_receipts=0`; tabele `tasks` i `task_events` nisu prisutne (migracija `0003` nije potvrđena, `rows_written=0`). The historical zero-agent D1 snapshot was superseded by a later **one owner-coordinator link** snapshot in [OAuth README](oauth/README.md); that **COMM_DB** identity does not create or register ChatGPT `@mention` executors in the separate Site `DB`. Current message/agent row counts must be read anew; do not infer them from this dated history.
- Original Sites-to-Worker connection: **BLOCKED** (Site v9 only historical; current v12+ source, authenticated patch and approved Site upload unverified).
- **Defensive Auditor, zasebna read-only predaja:** NOT RUN (nema zasebnog ACK-a). **Interna D7 provera:** dokumentacioni pregled na PR #43 je evidentiran u [Site vodiču](docs/SITE-INTEGRACIJA-I-UPLOAD.md); originalni Site runtime, stvarna A→B komunikacija i D8 prihvatanje nisu prošli D7.
- Cloudflare Access app: **BLOCKED** (Access not enabled at inspection).
- Pre-merge CI #147, run 50173324607: **SUCCESS**, 36/36 Node tests (10 API Chat tests). No independent agent-to-agent execution was proven.
- Repo merge: [PR #38](https://github.com/tihidon/test2/pull/38) i [PR #41](https://github.com/tihidon/test2/pull/41) jesu spojeni; to **nije** deploy postojećeg Site-a. Ovaj zapis ne potvrđuje kompletan post-merge PMV/D7, realnu sesiju agenta ili Site upload; njih proveriti zasebno.

## Cloudflare verification after implementation

- D1 additive column `result_message_id` and unique index applied to the existing communication database after read-back established zero production agents, messages and tasks. Column was re-read: PASS.
- **Historical pre-OAuth deployment:** `8965b01c-9873-4edd-9e21-0ad71d79bcd9`, later candidate version `228910eb-57d5-479d-8267-b0177033e613` was reported at 100% at that earlier checkpoint. **Current verified Worker deployment (read-only Cloudflare deployment API, 18.12.2026):** deployment `85f8b8b6-a941-4872-b5cb-ad6faf9ab016`, OAuth version `d8086c79-5faf-4ade-ab6b-92d5e684036e` **100%** and v13 rollback `83b98cfe-eb82-40cd-a278-52923c9b2fc8` **0%**. This is **not** the ChatGPT Site deployment or proof of real agents.
- `GET /health`: HTTP 200 with `{ok:true,storage:"d1"}` on the new deployment.
- A repeated unauthenticated protected-route check returned Browser Rendering **HTTP 429 rate limit**, so do NOT claim a fresh 401 negative test on this module. Prior unauthenticated 401 belongs to the earlier version.
- **Historical checkpoint only:** at the earlier transport probe no real agent token or active runtime connection was created; subsequent OAuth config included one coordinator link (see dated OAuth source), but an authenticated two-agent session and Site integration remain **NOT VERIFIED**. No Site deployment was performed by that probe.

## Open engineering issues before acceptance

1. Current QA branch uses D1 `batch()` for task insert, recipient ACK and terminal result+state update, and conditional SQL updates for task start. Live D1 failure injection and production transport are still NOT RUN; local SQLite adapter tests are not enough to accept reliable agent delivery.
2. Input limits, high request volume, inbox pagination, token rotation, retention, abuse controls, and database backup/restore require review for any external roll-out.
3. Connect an authorized existing agent runtime to receive queued tasks; a mere UI profile or mention is not a live authenticated endpoint. New status and result routes are transport primitives, not a scheduler or proof of agent execution.
4. Provide actual network and UI tests in Chromium and confirm the Site reflects database read-back, not a hard-coded status label.
5. Retain one canonical SC-DEC-01 record for evidence and authorization; no duplicate governance registry.

## Role boundaries

Architecture/Engineering: actual transport implementation and D1 migrations. Coordinator: actual ownership, task scope and evidence. Defensive Auditor: redacted static code and evidence, read-only and no execution. Reliability: **internal D7 original-evidence review** under SC-DEC-01, without mandating a separate evaluator. The owner makes D8 decision. A single model reading several profiles is not independent team execution.
