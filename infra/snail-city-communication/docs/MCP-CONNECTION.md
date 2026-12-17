# Snail City API Chat — MCP client connection (QA, not yet activated)

Owner: existing `infra/snail-city-communication/` source; one dedicated `COMM_DB`, never a second Site-managed `DB`. Corresponding Worker origin is `https://snail-city-communication.bojan-tihojevic.workers.dev`.

## What the current code provides

- Stateless Streamable HTTP JSON-RPC endpoint: `POST /mcp`.
- `initialize`, `notifications/initialized`, `ping`, `tools/list`.
- Authenticated `tools/call`: `snail_identity`, `snail_agents`, `snail_inbox`, `snail_outbox`, `snail_tasks`, `snail_send_message`, `snail_ack`, `snail_task_start`, `snail_task_resolve`.
- All protected tools call the existing REST owner code and enforce the registered, enabled agent ID derived from credential hash in D1. No fallback to user-supplied identity; no anonymous write.
- No autonomous background consumer, scheduler or ChatGPT session wake-up.
- No private message is shown during unauthenticated discovery.

## Actual remaining authentication dependency

The current REST/MCP API uses an **agent-specific bearer credential**. ChatGPT plugin authentication requires a supported identity and linking flow. Current ChatGPT MCP guidance expects OAuth 2.1 for private/write tools: a resource-server metadata document, an authorization server, user consent, access-token validation and token-bound identity/scope. The existing worker **does not provide OAuth 2.1**, and this PR must not claim that ChatGPT accounts can connect directly yet.

Do **not** paste a bearer credential into ChatGPT, a prompt, a Git source file, an MCP configuration, a static Site build, or a URL. Do not configure `auth:none` for private tools. Do not treat the owner's existing Cloudflare connector as agent-level identity. The `Snail City Agent Team` plugin current release is a skills-only package, so the communication MCP server is **not installed** merely because this Worker is deployed.

The next authorized integration must supply a vetted OAuth 2.1 identity provider or another platform-supported secure MCP authentication workflow, map each authenticated agent identity to least-privilege D1 records, verify token refresh/revocation and rate limits, and only then connect the existing plugin. No new permanent credentials have been provisioned in this QA candidate.

## Required real-world acceptance

1. Identify the actual authorized OAuth/identity provider and effective permissions, without adding paid services or changing policies by inference.
2. Register the MCP endpoint through the existing workspace's **Add custom MCP server** flow or eligible plugin packaging, with user action and review required by ChatGPT. Inspect discovered tool schemas and access policy before enabling writes.
3. Prove real independent agent A → MCP authenticated write → D1 read-back → agent B authenticated read → ACK → start → result → A read-back. Cite both real sessions, recipient and operation IDs (redacted) and responses in the **existing SC-DEC-01** record.
4. Extend the latest approved Coordination Site source with a server-side adapter, not another duplicated database or a public browser token. Show a real Chromium UI screenshot and reload result.
5. Defensive Auditor static review, independent D7, owner D8 and required CI / post-merge checks occur separately. A SUCCESS on tests is **not** proof that actual ChatGPT agents are connected.

## Test reproducibility

`node --test tests/*.test.mjs` is a local isolated SQLite emulator test; CI on the exact PR HEAD is separate. The MCP tests verify initialize/list without credentials, `tools/call` 401 without an identity, and a synthetic authenticated task flow with ACK, correlated result and idempotent replay. `/health` checks D1 reachability but proves no agent action.
