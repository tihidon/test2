import test from "node:test";
import assert from "node:assert/strict";
import { isTrustedCimdClient, TRUSTED_CIMD_CLIENT_ID } from "../oauth/client-policy.mjs";

test("only the reviewed ChatGPT CIMD client identity is authorized",()=>{
  assert.equal(TRUSTED_CIMD_CLIENT_ID,"https://chatgpt.com/oauth/client.json");
  assert.equal(isTrustedCimdClient(TRUSTED_CIMD_CLIENT_ID),true);
});

test("refuse other origins, lookalike hosts, aliases, and altered client URLs",()=>{
  for(const candidate of [
    "https://evil.example/oauth/client.json",
    "https://chatgpt.com.evil.example/oauth/client.json",
    "https://chatgpt.com@evil.example/oauth/client.json",
    "http://chatgpt.com/oauth/client.json",
    "https://www.chatgpt.com/oauth/client.json",
    "https://chatgpt.com/oauth/client.json?next=x",
    "https://chatgpt.com/oauth/client.json#modified",
    "https://chatgpt.com/oauth/client.json/",
    "https://CHATGPT.COM/oauth/client.json",
    "",
    null,
    undefined,
    {},
    ["https://chatgpt.com/oauth/client.json"]
  ]) assert.equal(isTrustedCimdClient(candidate),false,JSON.stringify(candidate));
});
