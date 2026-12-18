// DCR is DISABLED in entry.ts: this only checks an unused registration policy
// fixture for a possible future deployment. It is NOT a live registration gate.
import test from "node:test";
import assert from "node:assert/strict";
import { isChatGPTCallbackRegistration } from "../oauth/registration-policy.mjs";

test("inactive DCR policy fixture: allow ChatGPT callbacks",()=>{
  assert.equal(isChatGPTCallbackRegistration({redirect_uris:[
    "https://chatgpt.com/connector/oauth/GMHCT_Nu12Ab3Cd4",
  ]}),true);
  assert.equal(isChatGPTCallbackRegistration({redirect_uris:[
    "https://chatgpt.com/connector_platform_oauth_redirect"
  ]}),true);
});
test("inactive DCR policy fixture: reject untrusted callback origins",()=>{
  for(const uri of [
    "https://evil.example/connector/oauth/GMHCT_Nu12Ab3Cd4",
    "https://chatgpt.com.evil.example/connector/oauth/GMHCT_Nu12Ab3Cd4",
    "http://chatgpt.com/connector/oauth/GMHCT_Nu12Ab3Cd4",
    "https://chatgpt.com/connector/oauth/*",
    "https://chatgpt.com/connector/oauth/x",
    "https://chatgpt.com/connector/oauth/GMHCT_Nu12Ab3Cd4?next=evil",
    "https://chatgpt.com/connector/oauth/GMHCT_Nu12Ab3Cd4#x",
    "https://chatgpt.com/redirect",
    "https://chatgpt.com@evil.example/connector/oauth/GMHCT_Nu12Ab3Cd4"
  ]) {
    assert.equal(isChatGPTCallbackRegistration({redirect_uris:[uri]}),false,uri);
  }
});
test("inactive DCR policy fixture: reject mixed lists",()=>{
  assert.equal(isChatGPTCallbackRegistration({}),false);
  assert.equal(isChatGPTCallbackRegistration({redirect_uris:[]}),false);
  assert.equal(isChatGPTCallbackRegistration({redirect_uris:[
    "https://chatgpt.com/connector_platform_oauth_redirect",
    "https://evil.example/callback"
  ]}),false);
  assert.equal(isChatGPTCallbackRegistration({redirect_uris:[
    "https://chatgpt.com/connector_platform_oauth_redirect",
    "https://chatgpt.com/connector/oauth/GMHCT_Nu12Ab3Cd4",
    "https://chatgpt.com/connector_platform_oauth_redirect",
    "https://chatgpt.com/connector_platform_oauth_redirect"
  ]}),false);
});
