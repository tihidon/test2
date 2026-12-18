# GitHub OAuth for Snail City MCP

> **Aktuelno stanje 18.12.2026:** PR #38 je spojen u `test2/main@adf8780cdba3489edd340337ce84f61b63da0cde`. Cloudflare Worker verzija **15** `d8086c79-5faf-4ade-ab6b-92d5e684036e` je objavljena na **100%** saobraćaja, deployment `85f8b8b6-a941-4872-b5cb-ad6faf9ab016`; verzija 13 `83b98cfe-eb82-40cd-a278-52923c9b2fc8` je zadržana na 0% kao rollback. Source bundle SHA-256 `38253090110b02a06ce535460cffff4cbfe867a460cfcd31eb8c9734e9b229ea`. [Pre-merge CI #199](https://github.com/tihidon/test2/actions/runs/50191710256) i [post-merge main CI](https://github.com/tihidon/test2/actions/runs/50192288046) su uspešni (48/48 Node, OAuth build, Chromium). Realni browser QA preko `Cloudflare-Workers-Version-Overrides`: dva paralelna consent toka nezavisno nastavljaju, nedostajući cookie se odbija sa 400, replay se odbija; posle objave GET `/health` 200, dva posebna per-flow kolačića i anonimni `/mcp` 401. Ovo ne dokazuje uspešnu **ljudsku GitHub prijavu**, izdavanje tokena ili A→B→ACK agenata. Poslednja provera D1/OAuth KV: **1 odobren agent/veza, 0 grants/tokens/messages/tasks**. Nezavisni D7 nije predat, što ostaje formalni QA nedostatak uz izričito vlasničko odobrenje CI-merge i nastavka implementacije. Odeljci koji opisuju "not deployed" ispod su *istorija ranijih QA checkpointa*, ne aktuelno stanje.



## Truth boundary

This extends the **same** Cloudflare Worker and `COMM_DB` used by Snail City API Chat. A separate KV namespace `snail-city-oauth-state` (EU) stores only temporary OAuth grants/client data; it does not duplicate messages or the Site-managed `DB`.

Source: `oauth/entry.ts`. Library: `@cloudflare/workers-oauth-provider@1.5.0` (MIT), pinned, npm build through esbuild. Config: `wrangler.oauth.jsonc`. The OAuth wrapper is deployed as a **fail-closed QA candidate**, not yet an accepted agent connection. `GITHUB_CLIENT_ID` (`plain_text`) and `GITHUB_CLIENT_SECRET` (`secret_text`) bindings are now present; their actual values were not read. The ChatGPT CIMD authorization pre-login URL returned HTTP **200** with a protected consent page. Private `/mcp` without a token still returns HTTP **401**. Neither a real user token nor an authenticated MCP tool call has been verified.

## External identity provider — necessary GitHub OAuth App

GitHub must issue an OAuth **Client ID** and **Client Secret** for an app registered by its account owner. Existing GitHub connector permissions do **not** give an API route to create a personal OAuth App.

- Name: `Snail City API Chat`.
- Homepage: `https://snail-city-communication.bojan-tihojevic.workers.dev`.
- Authorization callback URL: `https://snail-city-communication.bojan-tihojevic.workers.dev/oauth/github/callback`.
- Create from [GitHub OAuth Apps](https://github.com/settings/developers). Owner action; never send secret in chat.
- Save `GITHUB_CLIENT_ID` as a normal Worker variable or secret and **`GITHUB_CLIENT_SECRET` as an encrypted Worker Secret** in `snail-city-communication`, not in GitHub, repository text, URL or prompt. Use Cloudflare Dashboard **Workers & Pages → snail-city-communication → Settings → Variables and Secrets**, or an approved Wrangler `secret put` command under owner session. Do not substitute Cloudflare API token.
- Set an exact admin-approved `oauth_agent_links` relationship with **numeric GitHub user ID returned from authenticated GitHub /user**, mapped to exactly one enabled `agents.agent_id` (not a shared login, nickname or automatically registered agent). A single owner-coordinator mapping is now present; other agents are not provisioned by default.

## Login and authorization

1. ChatGPT asks `/.well-known/oauth-protected-resource/mcp` for discovery.
2. Cloudflare's OAuthProvider serves auth metadata and supports CIMD + PKCE S256 (DCR disabled to avoid public registration abuse).
3. `GET /authorize` validates client + redirect through provider and shows explicit client/scopes consent.
4. An opaque, 10-minute, browser-bound one-time state stored in KV links the user consent to upstream GitHub login and callback; all cookies Secure+HttpOnly+SameSite=Lax.
5. GitHub exchanges a one-time code and returns a *verified numeric ID*. The GitHub token is not stored in the ChatGPT OAuth access token or in D1.
6. Only an enabled, pre-linked D1 agent is granted an `mcp:read` or `mcp:write` token; provider validates token, audience, expiration and PKCE.
7. Every MCP tool rechecks the D1 mapping. Disabling a link or agent revokes transport access even if a bearer token was previously issued.

`OAuthProvider` requires the `global_fetch_strictly_public` compatibility flag for SSRF-safe CIMD, and an `OAUTH_KV` binding. `/v1/*` legacy API remains hashed-agent-token protected; the OAuth identity is passed to a separate **internal JS function**, never trusted from a browser header.

## Build / check

```sh
cd infra/snail-city-communication/oauth
npm install
npm run build
```

Generated `dist/worker.mjs` is not source; record size/SHA and compare with exact reviewed HEAD. CI must build with fixed versions. The new source is not accepted merely because it compiles.

## Historical initial Cloudflare QA deployment (superseded)

- Same Worker `snail-city-communication`, version `e6afc0f9-1e43-41e5-8f6b-651a8934cbdc`, 100% traffic; D1 `COMM_DB` and EU KV `OAUTH_KV` bindings verified.
- Exact OAuth bundle SHA-256 `165a42fde25f28804d35a85ae77cd2b6690443ebfefd98dc3390f6fd4eaad078` (CI compiled JS). Previous CI build failed Cloudflare validation because `requiredScopes` conflicted with the deprecated `resourceMetadata.scopes_supported`. That property was removed; failed original upload remains recorded.
- Browser HTTP: `/.well-known/oauth-authorization-server` = 200, `/.well-known/oauth-protected-resource/mcp` = 200, PKCE S256 and CIMD confirmed, scope list includes `mcp:read` and `mcp:write`; `/mcp` with no auth = 401; `/health` = 200; `/v1/inbox` with no auth = 401.
- Earlier, before the GitHub OAuth App bindings existed, `/authorize` and the callback returned HTTP 503 `github_oauth_app_not_configured`. This is historical evidence, **not** current behavior. No actual ChatGPT account login or authorized MCP write has yet been proved.
- Third-party GitHub OAuth App credentials are **not derivable from the existing GitHub connector**. The owner registered the app and supplied Worker variables without sending them to the assistant. Only Client Secret must be stored as `secret_text`.

## Blockers and acceptance

- GitHub OAuth App variables: **BOUND and active** (`GITHUB_CLIENT_ID` `plain_text`, `GITHUB_CLIENT_SECRET` `secret_text`); actual values not read. A synthetic invalid code returned the expected GitHub `bad_verification_code` classification on active deployment, proving client credentials/callback configuration without logging in. A real user code/token exchange **NOT VERIFIED**.
- Approved `oauth_agent_links` mapping: **one verified owner-coordinator identity ACTIVE**; a second independent actual agent remains NOT PROVISIONED.
- Browser login, ChatGPT connection consent, actual two-agent ACK/reply: **NOT RUN**.
- Independent Defensive Auditor, D7, owner D8, separate Site upload and PMV: independent and **NOT RUN**.

**No default allow-all GitHub user, no automatic agent creation and no anonymous write mode.**

## Runtime diagnosis — 18 December 2026 (CET)

- CI [live OAuth QA #3](https://github.com/tihidon/test2/actions/runs/50185678748): real public HTTPS metadata/health PASS, negative anonymous MCP/REST PASS, real ChatGPT CIMD retrieved HTTP 200, **real OAuth authorization request accepted HTTP 200** with consent-cookie and CSP checks. No GitHub login, no token and no real-agent traffic was performed by CI.
- Cloudflare KV read-only key-prefix audit (no values retrieved): `cimd: 1`, `grant: 0`, `token: 0` and one short-lived QA `sc:consent:` record. This snapshot proves discovery/consent preflight, **not completed OAuth account linking**. The consent record expires by TTL; do not interpret it as an agent login.
- ChatGPT plugin installation/selection not available in current invocation: no `snail_*` actions exposed in this chat. Official OpenAI workflow is **Create as a plugin → Install resulting plugin → new chat → @mention installed plugin → request `snail_identity` → complete GitHub authorization**. Installation/authorization requires the user's UI action; never impersonate or bypass.
- D1 contains one registered owner-coordinator identity, one enabled OAuth link and **zero** actual messages/task receipts. The single GitHub link is not two independent agent sessions; real A→B→ACK remains BLOCKED/NOT RUN.

## Corrective incident: saved Secret not deployed (18 December 2026 CET)

- **Confirmed root configuration error:** Cloudflare Worker version 9 `8638097f-a5ad-4d07-8df8-f98b9a82969c` was receiving 100% traffic even though the owner's latest versions 10–12 were saved only. The live version had `GITHUB_CLIENT_SECRET` as `plain_text`; latest version 12 `d1dcb1f3-0c0f-4ae8-ba58-69c8536d8f9f` had `secret_text`. Script ETags on versions 9 and 12 matched exactly, proving no code change.
- **Actual fix:** version 12 was explicitly deployed to **100% traffic** using Cloudflare Worker Deployments API, with old and new versions compared before the write.
- **Diagnostic code:** GitHub OAuth token endpoint HTTP 200 error responses are classified into fixed public error identifiers (incorrect credentials, redirect mismatch, invalid code, unverified email), without ever returning codes, secrets, tokens or upstream free-form messages. CI compiled the source: **42/42 tests PASS**, code bundle SHA-256 `bf6c94180c5ded7407f968a50c257be11636165921e8f1a0cdbb7291c390e072`. Bundled code deployed as Worker version `83b98cfe-eb82-40cd-a278-52923c9b2fc8`, 100% traffic; D1, OAuth KV, ID variable and GitHub Client Secret binding verified in the **active deployed version** (not only the latest saved settings).
- **Public live QA:** [GitHub Actions #11](https://github.com/tihidon/test2/actions/runs/50187107747) performed real ChatGPT CIMD request → consent page → form POST → GitHub OAuth redirect → synthetic invalid code at the actual callback, with the same session cookie. Result: HTTP **400** `github_invalid_or_expired_code` (meaning GitHub accepted the Client ID/Secret pair and callback URL, and correctly refused the fake code). This is an intentionally negative proof and **does not authenticate a human or issue a token**.
- **One real owner D1 identity** verified from the already connected GitHub account, but GitHub browser account selection/consent, successful real code exchange, ChatGPT access token, actual `snail_identity` tool and real two-agent A→B→ACK: **NOT RUN**. An old consent screen expires after 600 seconds; user must start a fresh ChatGPT OAuth flow rather than retrying stale state. Nalog 'zadrži Draft' odnosio se na raniju QA fazu; PR #38 je kasnije spojen uz vlasničko ovlašćenje i CI, dok formalni nezavisni D7 i stvarno uparivanje dve agentske sesije ostaju nedokazani.

## OAuth client allowlist — security review candidate

The only approved MCP OAuth client for this integration is the exact CIMD URL `https://chatgpt.com/oauth/client.json` (from the real ChatGPT metadata and the owner UI). `oauth/client-policy.mjs` fails closed for any other `client_id`, including lookalike hosts and URL suffixes. `entry.ts` applies this policy **before** `lookupClient()`, and rechecks both consent and GitHub callback persisted states so a flow opened under an older version cannot evade the restriction. Tests: `tests/oauth-client-policy.test.mjs` (valid and hostile client URLs), plus real production ChatGPT CIMD prelogin negative/positive controls.

This is a **client-app** restriction; it does **not** authenticate a human GitHub account or agent, does not bypass PKCE or consent, and does not replace D1 `oauth_agent_links` authorization. DCR remains disabled. An alternate client must go through owner-reviewed code, independent QA, D7 and D8; never widen the allowlist via arbitrary user input.

## Concurrent OAuth browser sessions — QA candidate, 18.12.2026 CET

**Owner of implementation:** existing `infra/snail-city-communication/oauth/entry.ts`; transport stays the SAME Worker and D1. **Istorijski status pri pisanju ovog odeljka:** predlog još nije bio spojen ni objavljen. **Sadašnje dokazano stanje (18.12.2026):** ispravka paralelnih OAuth kolačića je spojena u [PR #38](https://github.com/tihidon/test2/pull/38) i nalazi se u **aktivnom Workeru v15 (100%)**, što potvrđuje direktni read-only Cloudflare deployment API; ovo i dalje **nije** uspešna autentifikacija ChatGPT agenta ili nezavisna D7/D8 potvrda. Ne uvoditi drugi session store niti zaobilaziti GitHub OAuth.

### First divergence and exact evidence

On active production Worker version `83b98cfe-eb82-40cd-a278-52923c9b2fc8`, a browser first fetched consent form A, then form B. Both forms set the same `__Host-sc_oauth` browser-cookie name; B replaced A. Submitting A with the browser's current cookie returned **HTTP 400 `invalid_session`**. Submitting B returned HTTP 302 toward GitHub. Original real network test: [GitHub Actions live QA #15](https://github.com/tihidon/test2/actions/runs/50189110855). This is a **confirmed concurrency defect**; no observation yet proves that the owner's earlier personal rejection used the same cause.

### Smallest candidate fix

- Reuse `entry.ts`; import `./session-cookie.mjs`. Derive a unique **`__Host-sc_oauth_<consent-id>`** cookie name for each 48-hex consent nonce; keep `Secure`, `HttpOnly`, `SameSite=Lax`, `Path=/`, no Domain, and 600-second lifetime.
- On `GET /authorize`, return only that flow's cookie. On `POST /authorize`, recover the same flow's cookie by its hidden consent ID, verify `sessionHash` before consuming the KV consent, and save the validated `consentId` alongside the server-created GitHub state in `OAUTH_KV`.
- On `GET /oauth/github/callback`, validate GitHub state, load server-owned KV, recover the matching `consentId`, verify the original browser's matching cookie hash **before** consuming the one-time state; clear only that cookie after a successful authorization. Another flow's cookie is never accepted as fallback.
- Tool and principle: GitHub commits on the existing QA branch; Node's built-in `node:test` for pure cookie helpers; Cloudflare OAuthProvider for authorization, PKCE and token validation; D1 link recheck. No new dependency and no extra service.

### Historical uploaded QA versions (superseded by production version 15)

- **Istorijski staged kandidat pre promocije:** Cloudflare **version 15** `d8086c79-5faf-4ade-ab6b-92d5e684036e` je bio samo uploadovan iz [Prototype CI #198](https://github.com/tihidon/test2/actions/runs/50191377094), SHA-256 `38253090110b02a06ce535460cffff4cbfe867a460cfcd31eb8c9734e9b229ea`, 48/48 Node PASS, OAuth bundle PASS i Chromium smoke PASS. U TOM trenutku v15 je imao **0%**, a v13 **100%**. **Kasniji potvrđeni deployment** `85f8b8b6-a941-4872-b5cb-ad6faf9ab016` promenio je v15 na **100%**, v13 na **0%**; ne koristiti ovaj datirani checkpoint kao današnji status.
- At 18 December 2026, Historical QA stage (superseded): Cloudflare version **14**, ID `9ea4d349-f573-490f-b858-855b28997a12`, was uploaded using **Upload Version** (not Deploy) with exact CI bundle SHA-256 `baff266f795032f5190d33c73541d32343dad9d901eb8fbf2a5ecf7b55144c03`. Read-back confirms `COMM_DB` D1, `OAUTH_KV`, `GITHUB_CLIENT_ID` plain text and `GITHUB_CLIENT_SECRET` secret_text; the active production Worker is still version 13 `83b98cfe-eb82-40cd-a278-52923c9b2fc8` at 100% traffic.
- This Worker's `previews_enabled=false`; a version URL returned HTTP 404. We **did not** enable public previews because a Version URL uses existing production bindings. The uploaded version is an implementation artifact, **not** a successfully tested live candidate.
- The new `tests/live-oauth-parallel-consent-fixed.mjs` requires exact `SNAIL_OAUTH_VERSION_OVERRIDE` UUID, performs two real browser-equivalent consent flows, rejects cross-flow cookie reuse, reaches a synthetic *invalid-code* callback and verifies anonymous inbox denial. It never signs in a human or exposes credentials. The existing live baseline regression test continues checking the known active-v13 FAIL.
- `.github/workflows/snail-mcp-live-qa.yml` parses the new acceptance script during PR CI but **executes it only** when a reviewer explicitly dispatches the workflow with `candidate_version` after an approved deployment containing this version at 0% or greater. Cloudflare version overrides are ignored if the version is merely uploaded; we cannot mistake a production fallback as a candidate PASS because the test asserts the candidate-specific cookie name.
- **Release gate:** a separate authorized security/D7 review, owner D8 for the exact candidate, then a controlled 100% old + 0% candidate deployment (or an approved isolated equivalent) and a real live candidate control. No auto-merge, secret rotation, public-preview configuration or production rollout is authorized by CI alone. The owner must approve the exact inspected candidate before traffic changes.

### Verification and limits

- Before: [#15 live baseline](https://github.com/tihidon/test2/actions/runs/50189110855) **CONFIRMED FAIL** for two same-browser flows; second flow positive control 302.
- After at source/CI level: [Prototype CI #188](https://github.com/tihidon/test2/actions/runs/50189277303) **46/46 Node tests PASS**, including four new cookie isolation/negative/security tests, OAuth bundle build PASS and existing Chromium smoke PASS. Output bundle SHA-256 `baff266f795032f5190d33c73541d32343dad9d901eb8fbf2a5ecf7b55144c03`.
- U ranijem QA checkpointu live Worker nije sadržao per-flow korekciju; kasnije je **v15 realno promovisan** i pozitivna/negativna kontrola paralelnih consent tokova sprovedena pre 100% rollout-a (vidi vršni post-merge dokaz). **Stvarna ljudska GitHub prijava, ChatGPT access token, stvarni A→B→ACK i nezavisni D7 nisu potvrđeni**. Ne spajati baseline FAIL, unit PASS i v15 live PASS u jednu neutvrđenu proveru.
- D7/independent defensive review and D8 remain NOT RUN; no automatic merge or release. Original failure evidence is preserved.

### Training case (proposal; not certified individual competence)

**Question:** Two login tabs show valid consent pages. Which one can authorize? **Expected:** independent, browser-bound and one-time consent states can each proceed without cross-contamination; missing/wrong cookie or stale state must fail closed. **Observed baseline:** B clobbers A and A fails `invalid_session`. **Control:** repeat with same-browser A/B and a different-cookie negative case; compare baseline live with candidate isolated unit tests, then require matched live candidate test. **Conclusion:** a green single-flow OAuth test never proves concurrent session isolation. **Fresh transfer exercise:** analyse two independent account-linking popups in an unrelated OAuth app and define positive/negative cases before seeing results. A second exercise must distinguish saved Worker configuration from actively deployed version and human OAuth success from an intentionally invalid-code negative test. No other agent was trained or evaluated by writing this section.
