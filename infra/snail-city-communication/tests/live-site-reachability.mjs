// One-off read-only probe: actual published ChatGPT Site, not the Cloudflare MCP Worker.
// There are no owner cookies, API keys, private redirects or Site credentials.
// Results are transport/access diagnostics, not an authenticated UI pass.
import assert from "node:assert/strict";
import {lookup} from "node:dns/promises";
const site="snail-city-3d-coordination.bojan-tihoje-7892.chatgpt.site";
const base="https://"+site;
function classifyError(e) {
 const x=e?.cause || e;
 return {code:String(x?.code||e?.code||e?.name||"UNKNOWN"),message:String(x?.message||e?.message||"").slice(0,140)};
}
const out={probe:"Snail City 3D Coordination live Site",dns:{},paths:[]};
for(const host of ["github.com", "chatgpt.com",site]){
  try{
    const a=await lookup(host,{all:true});
    out.dns[host]={resolved:a.length>0,ipv4:a.filter(x=>x.family===4).length,ipv6:a.filter(x=>x.family===6).length};
  }catch(e){out.dns[host]={resolved:false,error:classifyError(e)}}
}
const dnsControl=out.dns["github.com"].resolved&&out.dns["chatgpt.com"].resolved;
out.dnsControl=dnsControl;
for(const p of ["/","/team-chat/","/api/state"]){
  const entry={path:p};
  if(!out.dns[site].resolved){entry.skipped="site_dns_unresolved";out.paths.push(entry);continue}
  try{
    const r=await fetch(base+p,{method:"GET",redirect:"manual",signal:AbortSignal.timeout(15000),headers:{"Accept":"text/html,application/json"}});
    entry.http=r.status;
    entry.contentType=(r.headers.get("content-type")||"").split(";")[0];
    const loc=r.headers.get("location");
    if(loc){
      const u=new URL(loc,base);
      entry.redirect={host:u.hostname,path:u.pathname}; // never log OAuth codes or query params
    }
    entry.authWall=[301,302,303,307,308,401,403].includes(r.status);
    entry.reachedHTTP=true;
  }catch(e){entry.networkError=classifyError(e);entry.reachedHTTP=false}
  out.paths.push(entry);
}
// Defensive negative control: never trust an externally supplied Site identity header.
// We do NOT use a real user ID, follow redirects, send secrets or print response body.
if(out.dns[site].resolved) {
  try {
    const forged=await fetch(base+"/api/state",{
      redirect:"manual",signal:AbortSignal.timeout(12000),
      headers:{"oai-authenticated-user-id":"snail-qa-nonexistent-actor-20261218","Accept":"application/json"}
    });
    out.syntheticIdentity={status:forged.status,accepted:forged.status===200};
  } catch(e) {
    out.syntheticIdentity={networkError:classifyError(e)};
  }
}
console.log("SITE_EXTERNAL_PROBE="+JSON.stringify(out));
if(!dnsControl) {
  console.log("NOT_VERIFIED: GitHub runner itself cannot resolve normal public hosts.");
  process.exit(0);
}
if(!out.dns[site].resolved) {
  console.error("SITE_DNS_FAIL: quoted site URL does not resolve from independent public runner; verify actual published Site URL and hosting status.");
  process.exitCode=1;
} else if(out.paths.every(x=>!x.reachedHTTP)){
  console.error("SITE_TRANSPORT_FAIL: DNS resolved, but no HTTP response from any Site path.");
  process.exitCode=1;
} else {
  const privateRoutes=out.paths.filter(x=>x.path==="/"||x.path==="/team-chat/"||x.path==="/api/state");
  const expectedPrivate=privateRoutes.every(x=>x.reachedHTTP&&[301,302,303,307,308,401,403].includes(x.http));
  if(!expectedPrivate){
    console.error("SITE_ACCESS_REGRESSION: private Site returned 200/public content, 404, 5xx or transport error. Require owner review before changing access policy.");
    process.exitCode=1;
  } else {
    if(out.syntheticIdentity?.accepted){
      console.error("SITE_AUTH_BYPASS: a fabricated identity header received 200 from /api/state; reject release and investigate.");
      process.exitCode=1;
    } else if(out.syntheticIdentity?.status && ![301,302,303,307,308,401,403].includes(out.syntheticIdentity.status)) {
      console.error("SITE_AUTH_UNEXPECTED: synthetic identity header yielded unexpected HTTP "+out.syntheticIdentity.status);
      process.exitCode=1;
    } else {
      console.log("SITE_PRIVATE_AUTH_CONFIRMED: all three paths require login; fabricated identity header was not accepted.");
    }
  }
}
