// QA: Real, browser-equivalent GET -> POST consent -> GitHub authorization handoff.
// Does not log cookies, state, OAuth client ID, redirect location or private tokens.
// Never authenticates a person with GitHub, never grants access or calls MCP tools.
import assert from "node:assert/strict";
import { randomBytes, createHash } from "node:crypto";
const root="https://snail-city-communication.bojan-tihojevic.workers.dev";
const metadataUrl="https://chatgpt.com/oauth/client.json";
const clientRes=await fetch(metadataUrl,{signal:AbortSignal.timeout(12000),redirect:"manual"});
assert.equal(clientRes.status,200,"ChatGPT CIMD client must resolve");
const client=await clientRes.json();
assert.equal(client.client_id,metadataUrl);
assert.ok(client.redirect_uris?.some(u=>u.startsWith("https://chatgpt.com/")));
const verifier=randomBytes(32).toString("base64url");
const challenge=createHash("sha256").update(verifier).digest("base64url");
const request=new URL(root+"/authorize");
for(const [k,v] of Object.entries({
  response_type:"code",client_id:metadataUrl,redirect_uri:client.redirect_uris[0],
  state:randomBytes(16).toString("base64url"),code_challenge:challenge,
  code_challenge_method:"S256",resource:root+"/mcp",scope:"mcp:read mcp:write"
}))request.searchParams.set(k,v);
const consent=await fetch(request,{redirect:"manual",signal:AbortSignal.timeout(16000)});
assert.equal(consent.status,200,"OAuth consent page GET must succeed");
const html=await consent.text();
const formId=html.match(/name="consent" value="([a-f0-9]{48})"/)?.[1];
assert.ok(formId,"consent form must have a session-bound nonce");
const cookie=consent.headers.get("set-cookie");
assert.match(cookie || "", new RegExp("^__Host-sc_oauth_" + formId + "=[a-f0-9]{48};"));
assert.match(cookie || "", /Secure; HttpOnly; SameSite=Lax/);
const sessCookie=cookie.split(";")[0];
const response=await fetch(root+"/authorize",{
  method:"POST",redirect:"manual",signal:AbortSignal.timeout(16000),
  headers:{"Cookie":sessCookie,"Content-Type":"application/x-www-form-urlencoded"},
  body:new URLSearchParams({consent:formId,decision:"approve"})
});
const raw=await response.text();
const json=(()=>{try{return JSON.parse(raw)}catch{return null}})();
const error=json?.error;
console.log("CLOUDFLARE_CONSENT_POST",{status:response.status,error:error??null});
assert.equal(response.status,302,"Consent POST should redirect to GitHub. Server error: "+(error||"none"));
const location=response.headers.get("Location");
assert.ok(location);
const toGitHub=new URL(location);
assert.equal(toGitHub.hostname,"github.com");
assert.equal(toGitHub.pathname,"/login/oauth/authorize");
assert.ok(/^Ov23[A-Za-z0-9_-]{10,}$/.test(toGitHub.searchParams.get("client_id")||""),"GitHub OAuth client ID must have valid format");
assert.equal(toGitHub.searchParams.get("redirect_uri"),root+"/oauth/github/callback");
assert.equal(toGitHub.searchParams.get("scope"),"read:user");
console.log("PASS Consent POST to GitHub redirect with matching callback and ID format");
const gh=await fetch(location,{
  redirect:"manual",signal:AbortSignal.timeout(17000),
  headers:{"User-Agent":"Snail-City-MCP-OAuth-QA","Accept":"text/html"}
});
const body=await gh.text();
const loc=gh.headers.get("Location");
const next=loc?new URL(loc,"https://github.com"):null;
const hints=["invalid client","invalid_client","application not found","not found","redirect_uri_mismatch","oauth app"].filter(x=>body.toLowerCase().includes(x));
const loginLike=!!(next?.hostname==="github.com"&&next.pathname.startsWith("/login")) ||
 /sign in to github|sign in · github|log in to github/i.test(body);
console.log("GITHUB_OAUTH_ENTRY",{
  status:gh.status,redirectHost:next?.hostname??null,redirectPath:next?.pathname??null,
  bodyIndicatesLogin:loginLike,publicErrorHints:hints
});
assert.ok(gh.status>=200&&gh.status<500);
// Negative control: GitHub may redirect even an invalid app to login first.
const fake=new URL(location);
fake.searchParams.set("client_id","Ov23_FAKE_8ebb53d46be27c00");
const bad=await fetch(fake,{
 redirect:"manual",signal:AbortSignal.timeout(17000),
 headers:{"User-Agent":"Snail-City-MCP-OAuth-QA","Accept":"text/html"}
});
const fakeLoc=bad.headers.get("location");
const fakeNext=fakeLoc?new URL(fakeLoc,"https://github.com"):null;
console.log("GITHUB_INVALID_CLIENT_CONTROL",{
 status:bad.status,redirectPath:fakeNext?.pathname??null,
 sameInitialBehavior:bad.status===gh.status && fakeNext?.pathname===next?.pathname
});
// Synthetic denial probe: callback carries a deliberately INVALID code, never a
// human GitHub credential. Tests cookie continuity and GitHub token rejection.
const githubState=toGitHub.searchParams.get("state");
assert.match(githubState||"",/^[0-9a-f]{48}$/);
const callbackUrl=new URL(root+"/oauth/github/callback");
callbackUrl.searchParams.set("state",githubState);
callbackUrl.searchParams.set("code",randomBytes(24).toString("hex"));
const callbackResponse=await fetch(callbackUrl,{redirect:"manual",headers:{"Cookie":sessCookie},signal:AbortSignal.timeout(16000)});
const callbackText=await callbackResponse.text();
let callbackJson;
try{callbackJson=JSON.parse(callbackText)}catch{}
console.log("SYNTHETIC_GITHUB_INVALID_CODE",{
 status:callbackResponse.status,error:callbackJson?.error||null,
 expectedDenial:true
});
assert.equal(callbackJson?.error,"github_invalid_or_expired_code",
  "GitHub OAuth credential or callback mismatch: "+(callbackJson?.error||"unknown"));
assert.equal(callbackResponse.status,400,"GitHub must reject synthetic code with clear error");
assert.ok(!callbackResponse.headers.has("Location"),"Invalid code must not redirect back to ChatGPT");
console.log("NO REAL LOGIN ATTEMPTED; no tokens or identity grants from QA");
