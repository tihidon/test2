// Real HTTPS acceptance against active production, optionally pinning a reviewed
// version in a gradual deployment via SNAIL_OAUTH_VERSION_OVERRIDE.
// No human GitHub login, OAuth grant, message or private token is created.
// Do not print cookie contents, consent IDs, state, codes or credentials.
import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";

const origin = "https://snail-city-communication.bojan-tihojevic.workers.dev";
const version = (process.env.SNAIL_OAUTH_VERSION_OVERRIDE || "").trim();
if(version) assert.match(version,/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i,
  "Version override must be the reviewed Worker UUID");
const baseHeaders = version
  ? { "Cloudflare-Workers-Version-Overrides": 'snail-city-communication="' + version + '"' }
  : {};
const clientUrl = "https://chatgpt.com/oauth/client.json";
const clientRes = await fetch(clientUrl,{redirect:"manual",signal:AbortSignal.timeout(12000)});
assert.equal(clientRes.status,200);
const client=await clientRes.json();
assert.equal(client.client_id,clientUrl);
assert.ok(client.redirect_uris?.some(u=>u.startsWith("https://chatgpt.com/")));
const nonce = ()=>randomBytes(18).toString("base64url");
const url = ()=>{
 const verifier=randomBytes(32).toString("base64url");
 const challenge=createHash("sha256").update(verifier).digest("base64url");
 const p=new URL(origin+"/authorize");
 for(const [k,v] of Object.entries({
   response_type:"code",client_id:clientUrl,redirect_uri:client.redirect_uris[0],
   scope:"mcp:read mcp:write",resource:origin+"/mcp",
   state:nonce(),code_challenge:challenge,code_challenge_method:"S256"
 }))p.searchParams.set(k,v);
 return p;
};
async function getConsent(cookie=""){
 const r=await fetch(url(),{
  redirect:"manual",signal:AbortSignal.timeout(15000),
  headers:{...baseHeaders,...(cookie?{Cookie:cookie}:{})}
 });
 assert.equal(r.status,200,"GET /authorize must show consent");
 const body=await r.text();
 const state=body.match(/name="consent" value="([a-f0-9]{48})"/)?.[1];
 assert.ok(state);
 const set=r.headers.get("set-cookie")||"";
 const cookiePair=set.split(";")[0];
 assert.match(cookiePair,/^__Host-sc_oauth_[a-f0-9]{48}=[a-f0-9]{48}$/);
 assert.ok(cookiePair.startsWith("__Host-sc_oauth_"+state+"="));
 assert.match(set,/Max-Age=600/);
 assert.match(set,/HttpOnly/);
 assert.match(set,/Secure/);
 assert.match(set,/SameSite=Lax/);
 return{state,cookiePair};
}
async function postConsent(flow,headerCookie){
 const r=await fetch(origin+"/authorize",{
   method:"POST",redirect:"manual",signal:AbortSignal.timeout(15000),
   headers:{...baseHeaders,Cookie:headerCookie,"Content-Type":"application/x-www-form-urlencoded"},
   body:new URLSearchParams({consent:flow.state,decision:"approve"})
 });
 let err=null;
 if(r.status!==302){try{err=(await r.json()).error}catch{}}
 const loc=r.headers.get("location");
 return{status:r.status,error:err,target:loc?new URL(loc):null};
}
const a=await getConsent();
const b=await getConsent(a.cookiePair);
assert.notEqual(a.cookiePair.split("=")[0],b.cookiePair.split("=")[0]);
const cookieJar=a.cookiePair+"; "+b.cookiePair;
const ap=await postConsent(a,cookieJar);
assert.equal(ap.status,302,"Parallel flow A must not lose its cookie: "+ap.error);
assert.equal(ap.target.hostname,"github.com");
const bp=await postConsent(b,cookieJar);
assert.equal(bp.status,302,"Parallel flow B must also succeed: "+bp.error);
assert.equal(bp.target.hostname,"github.com");
console.log("PASS two parallel consent forms independently redirect",version?"with reviewed version override":"on active production");
const c=await getConsent(cookieJar);
const wrong=await postConsent(c,b.cookiePair);
assert.equal(wrong.status,400);
assert.equal(wrong.error,"invalid_session");
const proper=await postConsent(c,c.cookiePair);
assert.equal(proper.status,302,"Bad cross-session cookie must not consume valid consent");
console.log("PASS wrong cookie rejected; original valid consent remains usable");

// Exercise the callback's state->consent-cookie link with a guaranteed
// invalid, synthetic GitHub authorization code. No real GitHub login.
const callback=new URL(origin+"/oauth/github/callback");
const state=ap.target.searchParams.get("state");
assert.match(state||"",/^[a-f0-9]{48}$/);
callback.searchParams.set("state",state);
callback.searchParams.set("code",randomBytes(24).toString("hex"));
const invalid=await fetch(callback,{
 redirect:"manual",signal:AbortSignal.timeout(17000),
 headers:{...baseHeaders,Cookie:cookieJar}
});
const fail=await invalid.json();
assert.equal(invalid.status,400);
assert.equal(fail.error,"github_invalid_or_expired_code");
console.log("PASS callback verified original cookie and rejected synthetic GitHub code");
const inbox=await fetch(origin+"/v1/inbox",{
 redirect:"manual",headers:baseHeaders,signal:AbortSignal.timeout(12000)
});
assert.equal(inbox.status,401);
console.log("PASS anonymous REST inbox still denied");
console.log("LIVE CONCURRENT OAUTH ACCEPTANCE PASS; human OAuth and real agents remain NOT TESTED");
