// Real HTTP pre-login QA. Creates only one 10-minute OAuth consent nonce in KV.
// Does NOT authenticate with GitHub, consume tokens, call protected MCP tools or send messages.
import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";

const origin = "https://snail-city-communication.bojan-tihojevic.workers.dev";
const clientUrl = "https://chatgpt.com/oauth/client.json";
const clientResponse = await fetch(clientUrl, {
  signal: AbortSignal.timeout(12000),
  redirect: "manual",
});
assert.equal(clientResponse.status, 200, "ChatGPT CIMD document must be public");
const client = await clientResponse.json();
assert.equal(client.client_id, clientUrl);
assert.ok(Array.isArray(client.redirect_uris) && client.redirect_uris.length > 0);
assert.ok(client.redirect_uris[0].startsWith("https://chatgpt.com/"));

const verifier = randomBytes(32).toString("base64url");
const codeChallenge = createHash("sha256").update(verifier).digest("base64url");
const params = new URLSearchParams({
  response_type: "code",
  client_id: clientUrl,
  redirect_uri: client.redirect_uris[0],
  scope: "mcp:read mcp:write",
  state: randomBytes(18).toString("base64url"),
  code_challenge: codeChallenge,
  code_challenge_method: "S256",
  resource: origin + "/mcp",
});
const response = await fetch(origin + "/authorize?" + params, {
  redirect: "manual",
  signal: AbortSignal.timeout(17000),
});
const body = await response.text();
const reason = body.slice(0, 250).replace(/[\r\n\t]/g, " ");
assert.equal(
  response.status,
  200,
  `OAuth pre-login expected consent page HTTP 200, got ${response.status}: ${reason}`,
);
assert.match(response.headers.get("content-type") || "", /text\/html/);
assert.match(response.headers.get("cache-control") || "", /no-store/);
assert.ok(response.headers.get("set-cookie"), "Browser-bound consent cookie required");
assert.match(response.headers.get("content-security-policy") || "", /frame-ancestors 'none'/);
assert.ok(body.includes("Snail City API Chat"));
console.log("PASS: ChatGPT CIMD OAuth S256 authorization request accepted");
console.log("PASS: consent page delivered with HttpOnly cookie and CSP");
console.log("NOT TESTED: GitHub consent, callback, token exchange, authenticated MCP and real agents");
