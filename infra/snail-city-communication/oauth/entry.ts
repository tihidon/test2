import { OAuthProvider, AuthorizationError, type OAuthHelpers, type AuthRequest } from "@cloudflare/workers-oauth-provider";
import { WorkerEntrypoint } from "cloudflare:workers";
import legacyWorker, { authorizedMcp } from "../worker.mjs";
import { readSessionCookie, cookieHeader, clearCookie } from "./session-cookie.mjs";
import { isTrustedCimdClient } from "./client-policy.mjs";

type AuthProps = { agentId: string; githubUserId: string };
interface Env {
  COMM_DB: D1Database;
  OAUTH_KV: KVNamespace;
  OAUTH_PROVIDER: OAuthHelpers;
  GITHUB_CLIENT_ID?: string;
  GITHUB_CLIENT_SECRET?: string;
}
const ROOT = "https://snail-city-communication.bojan-tihojevic.workers.dev";
const RESOURCE = ROOT + "/mcp";
const CALLBACK = ROOT + "/oauth/github/callback";
const FLOW_TTL_SECONDS = 600;
const ALLOWED_SCOPES = new Set(["mcp:read", "mcp:write", "offline_access"]);
const WRITE_TOOLS = new Set(["snail_send_message", "snail_ack", "snail_task_start", "snail_task_resolve", "snail_ledger_create", "snail_ledger_assign", "snail_ledger_status"]);

function jsonError(status: number, reason: string): Response {
  return Response.json({ error: reason }, { status, headers: { "Cache-Control": "no-store" } });
}
function randomHex(bytes = 24): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(bytes)), b => b.toString(16).padStart(2, "0")).join("");
}
async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
}
function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch] || ch);
}
function consentPage(client: string, state: string, scopes: string[]): Response {
  const body = '<!doctype html><html lang="sr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
  '<title>Snail City MCP — prijava</title></head><body><main><h1>Snail City API Chat</h1>' +
  '<p>Prijava preko GitHub-a za klijenta: <strong>' + escapeHtml(client) + '</strong>.</p>' +
  '<p>Zahtevana ovlašćenja: <code>' + escapeHtml(scopes.join(", ")) + '</code>.</p>' +
  '<p>Provereni GitHub nalog mora biti unapred povezan sa odobrenim agentom.</p>' +
  '<form method="post" action="/authorize"><input type="hidden" name="consent" value="' + state + '">' +
  '<button type="submit" name="decision" value="approve">Prijavi se preko GitHub-a</button>' +
  '<button type="submit" name="decision" value="deny">Odbij</button></form></main></body></html>';
  return new Response(body, {
    status: 200, headers: {
      "Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store",
      "Content-Security-Policy":"default-src 'none'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'; style-src 'none'",
      "X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer"
    }
  });
}
function hasGitHubSecrets(env: Env): boolean {
  return !!(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET &&
    /^[A-Za-z0-9_-]+$/.test(env.GITHUB_CLIENT_ID));
}
async function authorizeGet(request: Request, env: Env): Promise<Response> {
  if (!hasGitHubSecrets(env)) return jsonError(503, "github_oauth_app_not_configured");
  let parsed: AuthRequest;
  try { parsed = await env.OAUTH_PROVIDER.parseAuthRequest(request); }
  catch (error) {
    if (error instanceof AuthorizationError) return jsonError(400, "invalid_oauth_request");
    throw error;
  }
  // Deny other public CIMD domains before any client metadata fetch.
  if (!isTrustedCimdClient(parsed.clientId)) return jsonError(403, "oauth_client_not_allowed");
  const client = await env.OAUTH_PROVIDER.lookupClient(parsed.clientId);
  if (!client) return jsonError(400, "unrecognized_oauth_client");
  const allowed = parsed.scope.filter(s => ALLOWED_SCOPES.has(s));
  if (!allowed.includes("mcp:read") || allowed.length !== parsed.scope.length)
    return jsonError(400, "unsupported_scope");
  const state = randomHex(), session = randomHex();
  await env.OAUTH_KV.put("sc:consent:" + state, JSON.stringify({
    parsed, sessionHash: await sha256(session)
  }), { expirationTtl:FLOW_TTL_SECONDS });
  const reply = consentPage(client.clientName || "ChatGPT MCP client",state,allowed);
  const headers=new Headers(reply.headers);
  headers.set("Set-Cookie",cookieHeader(state,session));
  return new Response(reply.body, {status:reply.status, headers});
}
async function authorizePost(request: Request, env: Env): Promise<Response> {
  if (!hasGitHubSecrets(env)) return jsonError(503,"github_oauth_app_not_configured");
  if (!(request.headers.get("Content-Type") || "").startsWith("application/x-www-form-urlencoded"))
    return jsonError(415, "expected_form");
  const form=await request.formData();
  const id=form.get("consent"), decision=form.get("decision");
  if (typeof id!=="string" || !/^[a-f0-9]{48}$/.test(id)) return jsonError(400, "invalid_state");
  const raw=await env.OAUTH_KV.get("sc:consent:"+id);
  const session=readSessionCookie(request,id);
  if (!raw || !session) return jsonError(400, "invalid_session");
  const saved=JSON.parse(raw) as {parsed: AuthRequest; sessionHash:string};
  if (!isTrustedCimdClient(saved.parsed?.clientId)) return jsonError(403,"oauth_client_not_allowed");
  if ((await sha256(session)) !== saved.sessionHash) return jsonError(400, "invalid_session");
  await env.OAUTH_KV.delete("sc:consent:"+id);
  if (decision!=="approve") return jsonError(403,"consent_denied");
  const state=randomHex();
  await env.OAUTH_KV.put("sc:github:"+state,JSON.stringify({...saved,consentId:id}),{expirationTtl:FLOW_TTL_SECONDS});
  const target=new URL("https://github.com/login/oauth/authorize");
  target.searchParams.set("client_id",env.GITHUB_CLIENT_ID!);
  target.searchParams.set("redirect_uri",CALLBACK);
  target.searchParams.set("scope","read:user");
  target.searchParams.set("state",state);
  return new Response(null,{status:302,headers:{"Location":target.toString(),"Cache-Control":"no-store","Referrer-Policy":"no-referrer"}});
}
async function githubCallback(request: Request, env: Env): Promise<Response> {
  if (!hasGitHubSecrets(env)) return jsonError(503,"github_oauth_app_not_configured");
  const params=new URL(request.url).searchParams, state=params.get("state"), code=params.get("code");
  if (!state || !/^[a-f0-9]{48}$/.test(state)) return jsonError(400,"invalid_state");
  const raw=await env.OAUTH_KV.get("sc:github:"+state);
  if (!raw) return jsonError(400,"expired_state");
  const saved=JSON.parse(raw) as {parsed: AuthRequest; sessionHash:string; consentId:string};
  // Old in-flight states cannot bypass the newly enforced client allowlist.
  if (!isTrustedCimdClient(saved.parsed?.clientId)) return jsonError(403,"oauth_client_not_allowed");
  // Server-owned KV connects the GitHub state to its original browser flow.
  if (!/^[a-f0-9]{48}$/.test(saved.consentId)) return jsonError(400,"invalid_session");
  const session=readSessionCookie(request,saved.consentId);
  if (!session || (await sha256(session)) !== saved.sessionHash) return jsonError(400,"invalid_session");
  await env.OAUTH_KV.delete("sc:github:"+state);
  if (params.has("error") || !code || !/^[A-Za-z0-9_-]{8,200}$/.test(code))
    return jsonError(400,"github_authorization_denied");
  const tokenReply=await fetch("https://github.com/login/oauth/access_token",{
    method:"POST",headers:{"Accept":"application/json","Content-Type":"application/x-www-form-urlencoded"},
    body:new URLSearchParams({
      client_id:env.GITHUB_CLIENT_ID!,client_secret:env.GITHUB_CLIENT_SECRET!,
      code,redirect_uri:CALLBACK
    }),signal:AbortSignal.timeout(10000)
  });
  if (!tokenReply.ok) return jsonError(502,"github_token_exchange_failed");
  // GitHub returns HTTP 200 for several OAuth failures. Return ONLY a fixed,
  // non-sensitive reason: never log GitHub's message, code, token or secret.
  const tokenData=await tokenReply.json() as {access_token?:string;error?:string};
  if (!tokenData.access_token) {
    switch (tokenData.error) {
      case "incorrect_client_credentials":
        return jsonError(502,"github_client_credentials_rejected");
      case "redirect_uri_mismatch":
        return jsonError(400,"github_callback_url_mismatch");
      case "bad_verification_code":
        return jsonError(400,"github_invalid_or_expired_code");
      case "unverified_user_email":
        return jsonError(403,"github_unverified_user_email");
      default:
        return jsonError(401,"github_token_unavailable");
    }
  }
  const profileReply=await fetch("https://api.github.com/user",{
    headers:{"Authorization":"Bearer "+tokenData.access_token,
      "Accept":"application/vnd.github+json","User-Agent":"SnailCity-OAuth-MCP"},
    signal:AbortSignal.timeout(10000)
  });
  if (!profileReply.ok) return jsonError(401,"github_identity_unverified");
  const profile=await profileReply.json() as {id?:number; login?:string};
  if (!Number.isSafeInteger(profile.id) || !profile.id || profile.id<=0)
    return jsonError(401,"github_identity_unverified");
  const githubUserId=String(profile.id);
  // No auto-provisioning: Github identity must already be linked to ONE enabled agent.
  const agent=await env.COMM_DB.prepare(
    "SELECT a.agent_id FROM oauth_agent_links l JOIN agents a ON a.agent_id=l.agent_id "+
    "WHERE l.github_user_id=? AND l.enabled=1 AND a.enabled=1"
  ).bind(githubUserId).first<{agent_id:string}>();
  if (!agent) return jsonError(403,"github_identity_not_approved");
  const granted=saved.parsed.scope.filter(s=>ALLOWED_SCOPES.has(s));
  if (!granted.includes("mcp:read")) return jsonError(403,"scope_denied");
  const {redirectTo}=await env.OAUTH_PROVIDER.completeAuthorization({
    request:saved.parsed,userId:"github:"+githubUserId,metadata:{authProvider:"github"},
    scope:granted,props:{agentId:agent.agent_id,githubUserId}
  });
  const headers=new Headers({"Location":redirectTo,"Cache-Control":"no-store"});
  headers.append("Set-Cookie",clearCookie(saved.consentId));
  return new Response(null,{status:302,headers});
}

class MCPAgentHandler extends WorkerEntrypoint<Env,AuthProps> {
  async fetch(request: Request):Promise<Response> {
    const props=this.ctx.props;
    const scopes=this.ctx.auth?.scope || [];
    if (!props || !scopes.includes("mcp:read")) return jsonError(403,"insufficient_scope");
    const payload=await request.clone().json().catch(()=>null) as any;
    if (payload?.method==="tools/call" && WRITE_TOOLS.has(payload.params?.name) && !scopes.includes("mcp:write"))
      return jsonError(403,"mcp_write_scope_required");
    const principal=await this.env.COMM_DB.prepare(
      "SELECT a.agent_id,a.display_name,a.role FROM agents a "+
      "JOIN oauth_agent_links l ON l.agent_id=a.agent_id "+
      "WHERE a.agent_id=? AND a.enabled=1 AND l.github_user_id=? AND l.enabled=1"
    ).bind(props.agentId,props.githubUserId).first<{agent_id:string;display_name:string;role:string}>();
    if (!principal) return jsonError(401,"agent_access_revoked");
    return authorizedMcp(request,this.env,principal);
  }
}
const defaultHandler = {
  async fetch(request:Request,env:Env):Promise<Response>{
    const url=new URL(request.url);
    if (url.pathname==="/authorize" && request.method==="GET") return authorizeGet(request,env);
    if (url.pathname==="/authorize" && request.method==="POST") return authorizePost(request,env);
    if (url.pathname==="/oauth/github/callback" && request.method==="GET") return githubCallback(request,env);
    if (url.pathname==="/health" || url.pathname.startsWith("/v1/"))
      return legacyWorker.fetch(request,env);
    return jsonError(404,"not_found");
  }
};

const oauth=new OAuthProvider<Env>({
  apiRoute:"/mcp",apiHandler:MCPAgentHandler,defaultHandler,
  authorizeEndpoint:"/authorize",tokenEndpoint:"/oauth/token",
  // CIMD only: avoid public dynamic registration writes and client proliferation.
  scopesSupported:["mcp:read","mcp:write","offline_access"],
  requiredScopes:["mcp:read","mcp:write"],clientIdMetadataDocumentEnabled:true,
  resourceMetadata:{
    resource:RESOURCE,authorization_servers:[ROOT],
    // Required scopes are published by OAuthProvider; do not also set the deprecated resource metadata scopes.
    resource_name:"Snail City API Chat",bearer_methods_supported:["header"]
  }
});
export default oauth;
