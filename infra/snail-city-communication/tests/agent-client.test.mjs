import test from "node:test";
import assert from "node:assert/strict";
import { createAgentChatClient } from "../agent-client.mjs";

const token = "x".repeat(48);
const tid = "aaaa0000-1111-2222-3333-444444444444";
test("agent client never puts token in URL or serialized body", async () => {
  const records=[];
  const client=createAgentChatClient({
    endpoint:"https://snail-chat.example",
    token,
    fetchImpl:async (url,options) => {
      records.push({url,options});
      return { ok:true,status:200,json:async()=>({ok:true}) };
    }
  });
  await client.identity();
  await client.send({recipient_id:"agent_B",body:"synthetic message",message_type:"task",idempotency_key:"qa_test_key001"});
  await client.acknowledge(tid);
  await client.start(tid);
  await client.resolve(tid,{status:"completed",body:"synthetic result",idempotency_key:"qa_test_key002"});
  assert.equal(records.length,5);
  for(const r of records) {
    assert.equal(r.options.headers.Authorization, "Bearer "+token);
    assert.ok(!r.url.includes(token));
    assert.ok(!String(r.options.body).includes(token));
    assert.equal(r.options.redirect,"error");
    assert.equal(r.options.cache,"no-store");
  }
});
test("agent client validates payload and does not expose credentials in errors", async()=>{
  const client=createAgentChatClient({
    endpoint:"https://snail-chat.example",
    token,
    fetchImpl:async()=>({ok:false,status:401,json:async()=>({error:"unauthorized"})})
  });
  await assert.rejects(client.identity(),err=>err.status===401 && err.code==="unauthorized" && !JSON.stringify(err).includes(token));
  await assert.rejects(async()=>client.send({recipient_id:"bad"}),/Invalid message format/);
  await assert.rejects(async()=>client.start("../arbitrary"),/Invalid task\/message ID/);
  assert.throws(()=>createAgentChatClient({endpoint:"http://snail-chat.example",token}),/HTTPS/);
});
