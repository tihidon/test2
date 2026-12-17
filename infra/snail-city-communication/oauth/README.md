# GitHub OAuth for Snail City MCP (review candidate)

## Truth boundary

This extends the **same** Cloudflare Worker and `COMM_DB` used by Snail City API Chat. A separate KV namespace `snail-city-oauth-state` (EU) stores only temporary OAuth grants/client data; it does not duplicate messages or the Site-managed `DB`.

Source: `oauth/entry.ts`. Library: `@cloudflare/workers-oauth-provider@1.5.0` (MIT), pinned, npm build through esbuild. Config: `wrangler.oauth.jsonc`. The OAuth wrapper is deployed as a **fail-closed QA candidate**, not yet an accepted agent connection. `GITHUB_CLIENT_ID` (`plain_text`) and `GITHUB_CLIENT_SECRET` (`secret_text`) bindings are now present; their actual values were not read. The ChatGPT CIMD authorization pre-login URL returned HTTP **200** with a protected consent page. Private `/mcp` without a token still returns HTTP **401**. Neither a real user token nor an authenticated MCP tool call has been verified.

## External identity provider — necessary GitHub OAuth App

GitHub must issue an OAuth **Client ID** and **Client Secret** for an app registered by its account owner. Existing GitHub connector permissions do **not** give an API route to create a personal OAuth App.

- Name: `Snail City API Chat`.
- Homepage: `https://snail-city-communication.bojan-tihojevic.workers.dev`.
- Authorization callback URL: `https://snail-city-communication.bojan-tihojevic.workers.dev/oauth/github/callback`.
- Create from [GitHub OAuth Apps](https://github.com/settings/developers). Owner action; never send secret in chat.
- Save `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` **as Cloudflare Worker encrypted secrets** in `snail-city-communication`, not in GitHub, repository text, URL or prompt. Use Cloudflare Dashboard **Workers & Pages → snail-city-communication → Settings → Variables and Secrets**, or an approved Wrangler `secret put` command under owner session. Do not substitute Cloudflare API token.
- Set an exact admin-approved `oauth_agent_links` relationship with **numeric GitHub user ID returned from authenticated GitHub /user**, mapped to exactly one enabled `agents.agent_id` (not a shared login, nickname or automatically registered agent). Initial mapping is absent by design.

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

## Actual Cloudflare QA deployment

- Same Worker `snail-city-communication`, version `e6afc0f9-1e43-41e5-8f6b-651a8934cbdc`, 100% traffic; D1 `COMM_DB` and EU KV `OAUTH_KV` bindings verified.
- Exact OAuth bundle SHA-256 `165a42fde25f28804d35a85ae77cd2b6690443ebfefd98dc3390f6fd4eaad078` (CI compiled JS). Previous CI build failed Cloudflare validation because `requiredScopes` conflicted with the deprecated `resourceMetadata.scopes_supported`. That property was removed; failed original upload remains recorded.
- Browser HTTP: `/.well-known/oauth-authorization-server` = 200, `/.well-known/oauth-protected-resource/mcp` = 200, PKCE S256 and CIMD confirmed, scope list includes `mcp:read` and `mcp:write`; `/mcp` with no auth = 401; `/health` = 200; `/v1/inbox` with no auth = 401.
- `/authorize` and GitHub callback without configured GitHub OAuth App secrets = HTTP 503 `github_oauth_app_not_configured`, as designed. No real agent OAuth login or authorized MCP write has been performed.
- Third-party GitHub OAuth App credentials are **not derivable from the existing GitHub connector**. The account owner must create an OAuth App and enter two encrypted Worker secrets without passing them to the assistant.

## Blockers and acceptance

- GitHub OAuth App variables: **BOUND** (`GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`); values and upstream GitHub code/token exchange **NOT VERIFIED**. Never expose secrets. No authentication bypass or default shared credential.
- Approved `oauth_agent_links` mapping: **NOT PROVISIONED**, D1 initially contains no real agents.
- Browser login, ChatGPT connection consent, actual two-agent ACK/reply: **NOT RUN**.
- Independent Defensive Auditor, D7, owner D8, separate Site upload and PMV: independent and **NOT RUN**.

**No default allow-all GitHub user, no automatic agent creation and no anonymous write mode.**

## Runtime diagnosis — 18 December 2026 (CET)

- CI [live OAuth QA #3](https://github.com/tihidon/test2/actions/runs/50185678748): real public HTTPS metadata/health PASS, negative anonymous MCP/REST PASS, real ChatGPT CIMD retrieved HTTP 200, **real OAuth authorization request accepted HTTP 200** with consent-cookie and CSP checks. No GitHub login, no token and no real-agent traffic was performed by CI.
- Cloudflare KV read-only key-prefix audit (no values retrieved): `cimd: 1`, `grant: 0`, `token: 0` and one short-lived QA `sc:consent:` record. This snapshot proves discovery/consent preflight, **not completed OAuth account linking**. The consent record expires by TTL; do not interpret it as an agent login.
- ChatGPT plugin installation/selection not available in current invocation: no `snail_*` actions exposed in this chat. Official OpenAI workflow is **Create as a plugin → Install resulting plugin → new chat → @mention installed plugin → request `snail_identity` → complete GitHub authorization**. Installation/authorization requires the user's UI action; never impersonate or bypass.
- D1 contains one registered owner-coordinator identity, one enabled OAuth link and **zero** actual messages/task receipts. The single GitHub link is not two independent agent sessions; real A→B→ACK remains BLOCKED/NOT RUN.
