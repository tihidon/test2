// Reproduce the live browser-state conflict in parallel OAuth consent forms.
// No real login, token, message or account access. KV records expire after 10 min.
// This is a BASELINE known-failure assertion, not a PASS for functionality.
import assert from "node:assert/strict";
import { randomBytes, createHash } from "node:crypto";

const root = "https://snail-city-communication.bojan-tihojevic.workers.dev";
const clientUrl = "https://chatgpt.com/oauth/client.json";
const meta = await fetch(clientUrl,{signal:AbortSignal.timeout(12000)}).then(r=>r.json());
assert.equal(meta.client_id,clientUrl);
const consentUrl=()=>{
  const verifier=randomBytes(32).toString("base64url");
  const challenge=createHash("sha256").update(verifier).digest("base64url");
  const url=new URL(root+"/authorize");
  for(const [key,value] of Object.entries({
    response_type:"code",client_id:clientUrl,redirect_uri:meta.redirect_uris[0],
    state:randomBytes(16).toString("base64url"),code_challenge:challenge,
    code_challenge_method:"S256",resource:root+"/mcp",scope:"mcp:read mcp:write"
  })) url.searchParams.set(key,value);
  return url;
};
const fetchConsent=async (cookie="")=>{
 const r=await fetch(consentUrl(),{redirect:"manual",headers:cookie?{"Cookie":cookie}:{},signal:AbortSignal.timeout(16000)});
 assert.equal(r.status,200);
 const html=await r.text();
 const nonce=html.match(/name="consent" value="([a-f0-9]{48})"/)?.[1];
 assert.ok(nonce);
 const setCookie=r.headers.get("set-cookie")||"";
 const browserCookie=setCookie.split(";")[0];
 assert.ok(browserCookie.includes("="));
 return {nonce, cookie:browserCookie};
};
const a=await fetchConsent();
const b=await fetchConsent(a.cookie);
const submit=async (flow,cookie)=>{
 const r=await fetch(root+"/authorize",{
  method:"POST",redirect:"manual",
  headers:{"Cookie":cookie,"Content-Type":"application/x-www-form-urlencoded"},
  body:new URLSearchParams({consent:flow.nonce,decision:"approve"}),
  signal:AbortSignal.timeout(15000)
 });
 let json;try{json=await r.clone().json()}catch{}
 return{status:r.status,error:json?.error??null,location:r.headers.get("location")};
};
// Existing implementation uses one __Host-sc_oauth cookie for all forms.
// Browser opening B overwrites A's cookie. This MUST FAIL on old version.
const stale=await submit(a,b.cookie);
assert.equal(stale.status,400);
assert.equal(stale.error,"invalid_session");
const active=await submit(b,b.cookie);
assert.equal(active.status,302);
assert.equal(new URL(active.location).hostname,"github.com");
console.log("CONFIRMED_BASELINE_BUG: parallel consent A overridden by B: HTTP",stale.status,stale.error);
console.log("POSITIVE_CONTROL: second OAuth consent B still redirects to GitHub:",active.status);
console.log("NO REAL LOGIN; this is a regression reproduction, NOT an implementation PASS");
