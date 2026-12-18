// Browser-bound OAuth consent cookies: one HttpOnly __Host- cookie per flow.
// A separate cookie prevents a second OAuth popup from invalidating the first.
// This module only handles browser tokens; it never resolves GitHub identity.
const FLOW_ID_RE = /^[a-f0-9]{48}$/;
const COOKIE_TOKEN_RE = /^[a-f0-9]{48}$/;
const PREFIX = "__Host-sc_oauth_";
const ATTRS = "Path=/; Secure; HttpOnly; SameSite=Lax";

export function cookieNameForFlow(flowId) {
  if (!FLOW_ID_RE.test(flowId)) throw new TypeError("Invalid OAuth flow identifier");
  return PREFIX + flowId;
}

export function readSessionCookie(request, flowId) {
  const name = cookieNameForFlow(flowId);
  const header = request.headers.get("Cookie") || "";
  for (const item of header.split(";")) {
    const entry = item.trim();
    if (!entry.startsWith(name + "=")) continue;
    const value = entry.slice(name.length + 1);
    return COOKIE_TOKEN_RE.test(value) ? value : null;
  }
  return null;
}

export function cookieHeader(flowId, token) {
  if (!COOKIE_TOKEN_RE.test(token)) throw new TypeError("Invalid OAuth session token");
  return cookieNameForFlow(flowId) + "=" + token + "; Max-Age=600; " + ATTRS;
}

export function clearCookie(flowId) {
  return cookieNameForFlow(flowId) + "=; Max-Age=0; " + ATTRS;
}
