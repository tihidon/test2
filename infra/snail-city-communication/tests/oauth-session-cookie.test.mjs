// Node regression: independent browser-bound consent cookies for parallel OAuth flows.
import test from "node:test";
import assert from "node:assert/strict";
import { cookieNameForFlow, readSessionCookie, cookieHeader, clearCookie } from "../oauth/session-cookie.mjs";
const A = "a".repeat(48);
const B = "b".repeat(48);
const T1 = "1".repeat(48);
const T2 = "2".repeat(48);
const cookieValue = text => text.split(";")[0];
const req = header => new Request("https://snail-city-communication.example.test/authorize",{
  headers:{"Cookie":header}
});

test("parallel OAuth browser sessions do not overwrite each other",()=>{
 const c1=cookieValue(cookieHeader(A,T1));
 const c2=cookieValue(cookieHeader(B,T2));
 assert.notEqual(cookieNameForFlow(A),cookieNameForFlow(B));
 const browser=req(c1+"; "+c2);
 assert.equal(readSessionCookie(browser,A),T1);
 assert.equal(readSessionCookie(browser,B),T2);
 assert.notEqual(readSessionCookie(browser,A),readSessionCookie(browser,B));
});

test("flow A cannot use flow B token or a fake flow identifier",()=>{
 const onlyB=req(cookieValue(cookieHeader(B,T2)));
 assert.equal(readSessionCookie(onlyB,A),null);
 assert.equal(readSessionCookie(onlyB,B),T2);
 assert.equal(readSessionCookie(req(cookieNameForFlow(A)+"="+"f".repeat(48)),A),"f".repeat(48));
 assert.equal(readSessionCookie(req(cookieNameForFlow(A)+"=not-hex"),A),null);
 assert.throws(()=>readSessionCookie(onlyB,"../"),TypeError);
 assert.throws(()=>cookieNameForFlow("bad"),TypeError);
 assert.throws(()=>cookieHeader(A,"secret"),TypeError);
});

test("cookies are host-only, secure, HttpOnly, SameSite Lax and expire after ten minutes",()=>{
 const header=cookieHeader(A,T1);
 assert.match(header,/^__Host-sc_oauth_a{48}=1{48};/);
 assert.match(header,/Max-Age=600/);
 assert.match(header,/Path=\//);
 assert.match(header,/Secure/);
 assert.match(header,/HttpOnly/);
 assert.match(header,/SameSite=Lax/);
 assert.doesNotMatch(header,/Domain=/);
});

test("clearing flow A cannot clear a second flow B",()=>{
 const a=clearCookie(A), b=clearCookie(B);
 assert.notEqual(a.split("=")[0],b.split("=")[0]);
 assert.match(a,/Max-Age=0/);
 assert.match(a,/Path=\//);
 assert.match(a,/Secure/);
 assert.match(a,/HttpOnly/);
 assert.match(a,/SameSite=Lax/);
});
