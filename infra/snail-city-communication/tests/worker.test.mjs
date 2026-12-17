import test from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {readFileSync,mkdtempSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {createHash} from "node:crypto";
import worker from "../worker.mjs";
const A="a".repeat(48),B="b".repeat(48);
function adapter(database){function q(sql,params=[]){return {bind(...p){return q(sql,p)},async first(){return database.prepare(sql).get(...params)||null},async all(){return {results:database.prepare(sql).all(...params)}},async run(){const r=database.prepare(sql).run(...params);return {meta:{changes:r.changes}}}}}return {prepare(sql){return q(sql)},async batch(stmts){database.exec("BEGIN");try{const out=[];for(const stmt of stmts)out.push(await stmt.run());database.exec("COMMIT");return out}catch(e){database.exec("ROLLBACK");throw e}}}}
function setup(filename=":memory:"){const raw=new DatabaseSync(filename);raw.exec(readFileSync(new URL("../schema.sql",import.meta.url),"utf8"));raw.exec(readFileSync(new URL("../migrations/0001_task_results.sql",import.meta.url),"utf8"));const sha=t=>createHash("sha256").update(t).digest("hex");for(const [id,token,enabled] of [["agent_A",A,1],["agent_B",B,1],["agent_C","c".repeat(48),0]])raw.prepare("INSERT INTO agents(agent_id,display_name,role,enabled,credential_hash) VALUES(?,?,?,?,?)").run(id,id,"qa",enabled,sha(token));const env={COMM_DB:adapter(raw)};async function call(path,{token,method="GET",body}={}){const headers={};if(token)headers.Authorization="Bearer "+token;if(body)headers["Content-Type"]="application/json";const r=await worker.fetch(new Request("https://test.invalid"+path,{method,headers,body:body?JSON.stringify(body):undefined}),env);return {status:r.status,data:await r.json()}}return {raw,call}}
const msg=(id="qa_key_unique")=>({recipient_id:"agent_B",body:"isolated QA test, not a real agent",message_type:"text",idempotency_key:id});
test("health and missing auth",async()=>{const f=setup();assert.equal((await f.call("/health")).status,200);assert.equal((await f.call("/v1/agents")).status,401);assert.equal((await f.call("/v1/me",{token:"c".repeat(48)})).status,401);assert.equal((await f.call("/v1/me",{token:A})).data.agent_id,"agent_A");f.raw.close()});
test("validation and recipient checks",async()=>{const f=setup();for(const bad of [{...msg("qa_self_01"),recipient_id:"agent_A"},{...msg("qa_blank_01"),body:""},{...msg("qa_badtype"),message_type:"script"}])assert.equal((await f.call("/v1/messages",{token:A,method:"POST",body:bad})).status,400);assert.equal((await f.call("/v1/messages",{token:A,method:"POST",body:{...msg("qa_unknown"),recipient_id:"agent_unknown"}})).status,404);f.raw.close()});
test("send, dedupe, conflict, ACK authorization, reply",async()=>{const f=setup(),body=msg("qa_idempotency");const first=await f.call("/v1/messages",{method:"POST",token:A,body});assert.equal(first.status,201);assert.equal((await f.call("/v1/messages",{method:"POST",token:A,body})).data.created,false);assert.equal((await f.call("/v1/messages",{method:"POST",token:A,body:{...body,body:"other"}})).status,409);assert.equal(f.raw.prepare("SELECT count(*) n FROM messages").get().n,1);assert.equal((await f.call("/v1/inbox",{token:B})).data.messages[0].sender_id,"agent_A");assert.equal((await f.call("/v1/messages/"+first.data.message_id+"/ack",{method:"POST",token:A})).status,404);assert.equal((await f.call("/v1/messages/"+first.data.message_id+"/ack",{method:"POST",token:B})).status,200);assert.ok((await f.call("/v1/outbox",{token:A})).data.messages[0].received_at);const reply=await f.call("/v1/messages",{method:"POST",token:B,body:{recipient_id:"agent_A",body:"test reply only",message_type:"result",idempotency_key:"qa_response01"}});assert.equal(reply.status,201);f.raw.close()});
test("task and receipt are batched",async()=>{const f=setup();const t=await f.call("/v1/messages",{token:A,method:"POST",body:{...msg("qa_task_01"),message_type:"task"}});assert.equal(t.status,201);assert.equal(f.raw.prepare("SELECT count(*) n FROM task_receipts").get().n,1);assert.equal((await f.call("/v1/tasks/status",{token:A})).data.tasks[0].status,"queued");await f.call("/v1/messages/"+t.data.message_id+"/ack",{token:B,method:"POST"});assert.equal((await f.call("/v1/tasks/status",{token:A})).data.tasks[0].status,"received");f.raw.close()});
test("SQLite reopen retains message",async()=>{const folder=mkdtempSync(join(tmpdir(),"sc-chat-"));try{const path=join(folder,"q.db"),f=setup(path);assert.equal((await f.call("/v1/messages",{token:A,method:"POST",body:msg("qa_restart")})).status,201);f.raw.close();const g=new DatabaseSync(path);assert.equal(g.prepare("SELECT count(*) n FROM messages").get().n,1);g.close()}finally{rmSync(folder,{recursive:true,force:true})}});

test("recipient-only start and final task result with replay",async()=>{
  const f=setup();
  const task=await f.call("/v1/messages",{token:A,method:"POST",body:{...msg("qa_task_final_01"),message_type:"task"}});
  assert.equal(task.status,201);
  const id=task.data.message_id;
  const start="/v1/tasks/"+id+"/start",resolve="/v1/tasks/"+id+"/resolve";
  assert.equal((await f.call(start,{token:A,method:"POST"})).status,404);
  assert.equal((await f.call(start,{token:B,method:"POST"})).status,409);
  assert.equal((await f.call("/v1/messages/"+id+"/ack",{token:B,method:"POST"})).status,200);
  assert.equal((await f.call(start,{token:B,method:"POST"})).data.status,"running");
  assert.equal((await f.call(start,{token:B,method:"POST"})).data.changed,false);
  const payload={status:"completed",body:"Synthetic task completed; not a real agent",idempotency_key:"qa_result_final_01"};
  const first=await f.call(resolve,{token:B,method:"POST",body:payload});
  assert.equal(first.status,201);
  assert.equal(first.data.status,"completed");
  const same=await f.call(resolve,{token:B,method:"POST",body:payload});
  assert.equal(same.status,200);
  assert.equal(same.data.result_message_id,first.data.result_message_id);
  assert.equal(same.data.created,false);
  assert.equal((await f.call(resolve,{token:B,method:"POST",body:{...payload,body:"other"}})).status,409);
  assert.equal((await f.call("/v1/tasks/status",{token:A})).data.tasks[0].result_message_id,first.data.result_message_id);
  assert.equal((await f.call("/v1/inbox",{token:A})).data.messages[0].sender_id,"agent_B");
  assert.equal(f.raw.prepare("SELECT count(*) AS n FROM messages WHERE message_type='result'").get().n,1);
  f.raw.close();
});
test("failed task result is final and belongs to recipient",async()=>{
  const f=setup();
  const t=await f.call("/v1/messages",{token:A,method:"POST",body:{...msg("qa_failed_task_01"),message_type:"task"}});
  const id=t.data.message_id,path="/v1/tasks/"+id+"/resolve";
  assert.equal((await f.call(path,{token:A,method:"POST",body:{status:"failed",body:"bad",idempotency_key:"qa_failed_0001"}})).status,404);
  assert.equal((await f.call(path,{token:B,method:"POST",body:{status:"failed",body:"bad",idempotency_key:"qa_failed_0001"}})).status,409);
  await f.call("/v1/messages/"+id+"/ack",{token:B,method:"POST"});
  const failure=await f.call(path,{token:B,method:"POST",body:{status:"failed",body:"QA synthetic failure",idempotency_key:"qa_failed_0001"}});
  assert.equal(failure.status,201);
  assert.equal((await f.call("/v1/tasks/status",{token:A})).data.tasks[0].status,"failed");
  assert.equal((await f.call(path,{token:B,method:"POST",body:{status:"completed",body:"false success",idempotency_key:"qa_fake_success_01"}})).status,409);
  f.raw.close();
});
test("invalid or reused resolution key cannot create partial result",async()=>{
  const f=setup();
  const t=await f.call("/v1/messages",{token:A,method:"POST",body:{...msg("qa_conflict_task_01"),message_type:"task"}});
  const id=t.data.message_id,path="/v1/tasks/"+id+"/resolve";
  await f.call("/v1/messages/"+id+"/ack",{token:B,method:"POST"});
  assert.equal((await f.call("/v1/messages",{token:B,method:"POST",body:{recipient_id:"agent_A",body:"unrelated",message_type:"text",idempotency_key:"qa_reused_key01"}})).status,201);
  assert.equal((await f.call(path,{token:B,method:"POST",body:{status:"completed",body:"new result",idempotency_key:"qa_reused_key01"}})).status,409);
  assert.equal((await f.call(path,{token:B,method:"POST",body:{status:"completed",body:"",idempotency_key:"qa_empty_body01"}})).status,400);
  assert.equal((await f.call(path,{token:B,method:"POST",body:{status:"running",body:"bad",idempotency_key:"qa_bad_state01"}})).status,400);
  assert.equal((await f.call("/v1/tasks/status",{token:A})).data.tasks[0].status,"received");
  assert.equal(f.raw.prepare("SELECT count(*) AS n FROM messages WHERE message_type='result'").get().n,0);
  f.raw.close();
});
