import test from "node:test";
import assert from "node:assert/strict";
import { isChatGPTCallbackRegistration } from "../oauth/registration-policy.mjs";

test("allow ChatGPT callback-ID and stable OAuth redirects",()=>{
  assert.equal(isChatGPTCallbackRegistration({redirect_uris:[
    "https://chatgpt.com/connector/oauth/GMHCT_Nu12Ab3Cd4",
  ]}),true);
  assert.equal(isChatGPTCallbackRegistration({redirect_uris:[
    "https://chatgpt.com/connector_platform_oauth_redirect"
  ]}),true);
});
test("reject untrusted DCR redirect origins or wildcard callbacks",()=>{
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
test("reject missing or mixed valid/invalid redirect lists",()=>{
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
