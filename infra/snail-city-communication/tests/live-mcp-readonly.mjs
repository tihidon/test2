// Real HTTP smoke against the already deployed Snail City Cloudflare Worker.
// Strictly public discovery and negative authorization controls; no real credentials or messages.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Select the approved retirement contract explicitly, never infer it from an error.
const args = process.argv.slice(2);
assert.ok(args.length === 0 || (args.length === 1 && args[0] === "--retired-d1"), "unknown smoke mode");
const retired = args[0] === "--retired-d1";
if (retired) {
  const manifest = readFileSync(new URL("../wrangler.oauth.jsonc", import.meta.url), "utf8");
  const config = manifest.replace(/^\s*\/\/.*$/gm, "");
  assert.doesNotMatch(config, /"d1_databases"\s*:|"binding"\s*:\s*"COMM_DB"/, "retired contract requires manifest without D1");
}

const origin = "https://snail-city-communication.bojan-tihojevic.workers.dev";
const url = (path) => origin + path;
const fetchChecked = async (endpoint, init = {}) =>
  fetch(endpoint, { redirect: "manual", signal: AbortSignal.timeout(12000), ...init });
const expectJson = async (response, status, label) => {
  const actual = response.status;
  assert.equal(actual, status, `${label}: expected HTTP ${status}, received ${actual}`);
  const json = await response.json();
  console.log("PASS", label, "HTTP", actual);
  return json;
};

const expectRetired = async (response, label) => {
  const body = await expectJson(response, 503, label);
  assert.deepEqual(body, { error: "database_binding_missing" }, `${label}: exact missing-binding response required`);
};
if (retired) {
  await expectRetired(await fetchChecked(url("/health")), "Retired D1 health");
} else {
  const health = await expectJson(await fetchChecked(url("/health")), 200, "D1 health");
  assert.equal(health.ok, true);
  assert.equal(health.storage, "d1");
}

const resource = await expectJson(
  await fetchChecked(url("/.well-known/oauth-protected-resource/mcp")),
  200, "OAuth protected resource discovery"
);
assert.equal(resource.resource, url("/mcp"));
assert.ok(resource.authorization_servers.includes(origin));
assert.ok(resource.scopes_supported.includes("mcp:read"));
assert.ok(resource.scopes_supported.includes("mcp:write"));

const oauth = await expectJson(
  await fetchChecked(url("/.well-known/oauth-authorization-server")),
  200, "OAuth authorization server discovery"
);
assert.equal(oauth.issuer, origin);
assert.equal(oauth.authorization_endpoint, url("/authorize"));
assert.equal(oauth.token_endpoint, url("/oauth/token"));
assert.equal(oauth.client_id_metadata_document_supported, true);
assert.ok(oauth.code_challenge_methods_supported.includes("S256"));

const mcp = await fetchChecked(url("/mcp"), {
  method: "POST",
  headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
  body: JSON.stringify({ jsonrpc: "2.0", id: 11, method: "tools/list", params: {} })
});
assert.equal(mcp.status, 401, "anonymous MCP call must fail closed");
assert.ok((mcp.headers.get("www-authenticate") || "").includes("resource_metadata"));
console.log("PASS", "Anonymous MCP tools/list rejected", mcp.status);

const inbox = await fetchChecked(url("/v1/inbox"));
if (retired) {
  await expectRetired(inbox, "Retired REST inbox fails closed");
  await expectRetired(await fetchChecked(url("/v1/ledger/tasks")), "Retired REST ledger fails closed");
} else {
  await expectJson(inbox, 401, "Legacy REST inbox denies anonymous access");
}

const clientUrl = "https://chatgpt.com/oauth/client.json";
try {
  const response = await fetchChecked(clientUrl);
  if (response.ok) {
    const client = await response.json();
    assert.equal(client.client_id, clientUrl);
    assert.ok(Array.isArray(client.redirect_uris) && client.redirect_uris.length > 0);
    console.log("PASS", "ChatGPT CIMD document reachable from GitHub runner", response.status,
      "redirectCount", client.redirect_uris.length);
  } else {
    console.log("NOT VERIFIED", "ChatGPT CIMD external fetch from GitHub runner", response.status);
  }
} catch (error) {
  console.log("NOT VERIFIED", "ChatGPT CIMD external fetch from GitHub runner",
    error?.name || "request_error");
}

console.log(retired
  ? "RETIRED D1 NEGATIVE CONTROLS PASS; discovery and anonymous MCP denial verified; active transport, consent, callback, authenticated tools and real agent messaging NOT TESTED"
  : "PUBLIC TRANSPORT PASS; OAuth sign-in, authorized tools and real agent messaging NOT TESTED");
