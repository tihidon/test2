# Snail City API Chat — objavljen MCP transport; stvarna agentska konekcija nije potvrđena

> **Aktuelno 18.12.2026 — post-merge i Cloudflare produkcija:** `test2/main@adf8780cdba3489edd340337ce84f61b63da0cde`, PR #38 MERGED, Cloudflare Worker v15 `d8086c79-5faf-4ade-ab6b-92d5e684036e` **100% traffic**, deployment `85f8b8b6-a941-4872-b5cb-ad6faf9ab016`; v13 ostaje rollback na 0%. [Post-merge CI #200](https://github.com/tihidon/test2/actions/runs/50192288046) PASS, 48/48 Node + OAuth build SHA `38253090110b02a06ce535460cffff4cbfe867a460cfcd31eb8c9734e9b229ea` + Chromium. Cloudflare real-browser positive control: two separate per-flow OAuth cookies and consent GET 200; anonymous MCP 401. QA candidate-specific positive/negative A/B and replay tested by version override pre-promotion. **MCP transport is deployed; real ChatGPT authenticated `snail_identity` is NOT VERIFIED**; OAuth grants/tokens = 0 at last read, second real agent identity not provisioned. Independent D7 is not recorded. Historical "unresolved/staged" checkpoints below are preserved for traceability, **not current blockers for the deployed cookie patch**.


Owner: existing `infra/snail-city-communication/` source; one dedicated `COMM_DB`, never a second Site-managed `DB`. Corresponding Worker origin is `https://snail-city-communication.bojan-tihojevic.workers.dev`.

## What the current code provides

- Stateless Streamable HTTP JSON-RPC endpoint: `POST /mcp`.
- `initialize`, `notifications/initialized`, `ping`, `tools/list`.
- Authenticated `tools/call`: `snail_identity`, `snail_agents`, `snail_inbox`, `snail_outbox`, `snail_tasks`, `snail_send_message`, `snail_ack`, `snail_task_start`, `snail_task_resolve`.
- Private OAuth tool calls validate the access token in the official OAuthProvider, derive GitHub user identity from its server-side token props, recheck an enabled D1 `oauth_agent_links` mapping and pass the resulting principal internally to the existing REST owner code. Legacy REST clients still use hashed per-agent credentials. No fallback to user-supplied identity; no anonymous write.
- No autonomous background consumer, scheduler or ChatGPT session wake-up.
- No private message is shown during unauthenticated discovery.

## Actual remaining authentication dependency

ChatGPT plugin authentication requires OAuth 2.1 with a resource-server metadata document, authorization server, consent, PKCE S256 and token-bound identity/scope. **The existing Worker now has an official Cloudflare OAuthProvider 1.5.0 wrapper; OAuth discovery and unauthenticated blocking were verified live.** The owner-created GitHub OAuth App now has two correctly named Cloudflare variable bindings, but no successful GitHub code exchange or issued ChatGPT OAuth access token has been demonstrated. In a real external CI preflight, `/authorize` accepted ChatGPT CIMD + PKCE and returned the consent page with HTTP 200; full authenticated MCP operation is NOT RUN. See [OAuth setup](../oauth/README.md).

Do **not** paste a bearer credential into ChatGPT, a prompt, a Git source file, an MCP configuration, a static Site build, or a URL. Do not configure `auth:none` for private tools. Do not treat the owner's existing Cloudflare connector as agent-level identity. The `Snail City Agent Team` plugin current release is a skills-only package, so the communication MCP server is **not installed** merely because this Worker is deployed.

The chosen upstream identity provider is GitHub OAuth. The connected repository owner's numeric GitHub account ID has been verified and an owner-coordinator D1 link created. The owner has now provisioned the Cloudflare bindings (`GITHUB_CLIENT_ID` plain text, `GITHUB_CLIENT_SECRET` Secret); values were deliberately not read. No other actual agent is linked. Refresh/revocation and rate limits still require QA before general use.

## Required real-world acceptance

1. Identify the actual authorized OAuth/identity provider and effective permissions, without adding paid services or changing policies by inference.
2. Register the MCP endpoint through the existing workspace's **Add custom MCP server** flow or eligible plugin packaging, with user action and review required by ChatGPT. Inspect discovered tool schemas and access policy before enabling writes.
3. Prove real independent agent A → MCP authenticated write → D1 read-back → agent B authenticated read → ACK → start → result → A read-back. Cite both real sessions, recipient and operation IDs (redacted) and responses in the **existing SC-DEC-01** record.
4. Extend the latest approved Coordination Site source with a server-side adapter, not another duplicated database or a public browser token. Show a real Chromium UI screenshot and reload result.
5. Interna Reliability/D7 provera originalnih dokaza, po potrebi zaseban redigovani Defensive Auditor pregled, vlasnik D8 i obavezni CI/post-merge dokazi imaju odvojene zapise. Prisutnost drugog agenta nije univerzalan uslov za internu D7 kontrolu. A SUCCESS on tests is **not** proof that actual ChatGPT agents are connected.

## Test reproducibility

`node --test tests/*.test.mjs` is a local isolated SQLite emulator test; CI on the exact PR HEAD is separate. The MCP tests verify initialize/list without credentials, `tools/call` 401 without an identity, and a synthetic authenticated task flow with ACK, correlated result and idempotent replay. `/health` checks D1 reachability but proves no agent action.

## Checkpoint — 18.12.2026 (CET)

Real, externally hosted GitHub Actions [live QA #3](https://github.com/tihidon/test2/actions/runs/50185678748) proves public transport (HTTP 200), protected MCP without a token (401), ChatGPT CIMD metadata reachability (200), and **real OAuth pre-login consent response with PKCE S256 (200)**. It does **not** prove GitHub callback, token exchange, tool invocation, or A→B agent communication. Read-only OAuth KV prefix counts at inspection: one cached ChatGPT CIMD document, zero issued grants and zero issued tokens; temporary CI consent state expires automatically.

Do not recreate the same MCP server. According to [OpenAI's custom MCP connection guide](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt), **Create as a plugin** must be followed by **Install the resulting plugin**; in a new ChatGPT conversation `@`mention it and call `snail_identity` to trigger/verify user GitHub OAuth sign-in. U jednom ranijem izvršnom kontekstu (18.12.2026) katalog nije imao `snail_*` akcije i Plugin Management nije prijavljivao instaliranu Snail City API Chat aplikaciju za **tu sesiju**. To je istorijski sesijski nalaz; aktuelnu dostupnost u svakoj novoj sesiji treba proveriti zasebno, ne tvrditi globalnu neinstaliranost.

**Independence blocker:** only one OAuth identity is linked to one D1 coordinator agent. A second real agent needs a separately approved, auditable authentication/session mapping; never claim a second authenticated agent merely by adding a row or changing `agent_id`. Thus A→B→ACK stays NOT RUN until real session/tool evidence exists. Ovaj raniji zahtev za Draft važio je tokom pripreme PR #38; PR #38 je kasnije spojen 18.12.2026. [post-merge CI](https://github.com/tihidon/test2/actions/runs/50192288046) je PASS, dok povezivanje dva stvarna agenta i Site integracija ostaju NOT RUN. Ne spajati nove kandidate bez odvojenog ovlašćenja.

## Additional live fix — 18 December 2026 CET (read before retrying OAuth)

**Root cause of apparent configuration contradiction:** Cloudflare's **latest saved version** was not the **active deployment**. Version 9 was live, while the owner had correctly saved `GITHUB_CLIENT_SECRET` as `secret_text` in version 12. These versions contained **identical script ETags**. A checked deploy of version 12 activated the corrected bindings at 100% traffic; subsequently a reviewed 42/42 CI-PASS diagnostic Worker bundle was deployed as version `83b98cfe-eb82-40cd-a278-52923c9b2fc8`, preserving the ID variable, encrypted secret, D1 and KV.

[Live GitHub OAuth QA #11](https://github.com/tihidon/test2/actions/runs/50187107747): real client metadata + browser-bound consent POST + GitHub redirect + **deliberately invalid** authorization code submitted back to the real callback. Result **HTTP 400** `github_invalid_or_expired_code`, not incorrect credentials or redirect mismatch. This is evidence that the deployed client credentials/callback are accepted for token exchange, but it grants **no tokens**, does not impersonate the user and does not prove successful login. Owner GitHub ID matches enabled D1 coordinator link, separately verified through the connected GitHub profile.

**User-side next step:** close the old auth tab (state cookie/nonce has 600-second TTL); start a new **Authorize/Reconnect** action on the existing installed Snail City API Chat MCP, continue through GitHub while logged in to approved account **`tihidon`**, approve the app and verify `snail_identity` actually returns from MCP. If authorization still fails, classify the exact sanitized code shown after the redirect: `invalid_session`/ `expired_state` (cookie or stale state), `github_identity_not_approved` (different GitHub account), `github_invalid_or_expired_code` (GitHub auth code), or callback/token error. Do **not** transmit secrets, authorization codes or full URLs. A second independent real agent and actual A→B→ACK remain NOT RUN.

**Historical v13 OAuth UX defect (repaired in deployed v15):** parallel ChatGPT consent popups overwrote one browser cookie, reproducing HTTP `400 invalid_session`. See the [single owner of the implementation and QA evidence](../oauth/README.md#concurrent-oauth-browser-sessions--qa-candidate-18122026-cet) for the baseline, **patch first staged and later deployed as v15**, test results, retained historical failures and D7/D8 boundary. Do not infer two actual authenticated agents from this transport check.
