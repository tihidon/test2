// Exact CIMD allowlist for this owner-approved ChatGPT MCP integration.
// OAuth client identity is NOT GitHub human identity; GitHub login, consent,
// PKCE, scopes, D1 linking and per-request revocation checks remain mandatory.
export const TRUSTED_CIMD_CLIENT_ID = "https://chatgpt.com/oauth/client.json";

export function isTrustedCimdClient(clientId) {
  return typeof clientId === "string" && clientId === TRUSTED_CIMD_CLIENT_ID;
}
