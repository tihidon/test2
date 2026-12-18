import test from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {readFileSync,mkdtempSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {createHash} from "node:crypto";
import worker, {authorizedMcp} from "../worker.mjs";
const A="a".repeat(48),B="b".repeat(48);
function adapter(database){function q(sql,params=[]){return {bind(...p){return q(sql,p)},async first(){return database.prepare(sql).get(...params)||null},async all(){return {results:database.prepare(sql).all(...params)}},async run(){const r=database.prepare(sql).run(...params);return {meta:{changes:r.changes}}}}}return {prepare(sql){return q(sql)},async batch(stmts){database.exec("BEGIN");try{const out=[];for(const stmt of stmts)out.push(await stmt.run());database.exec("COMMIT");return out}catch(e){database.exec("ROLLBACK");throw e}}}}
function setup(filename=":memory:"){const raw=new DatabaseSync(filename);raw.exec(readFileSync(new URL("../schema.sql",import.meta.url),"utf8"));raw.exec(readFileSync(new URL("../migrations/0001_task_results.sql",import.meta.url),"utf8"));raw.exec(readFileSync(new URL("../migrations/0002_oauth_identity_links.sql",import.meta.url),"utf8"));raw.exec(readFileSync(new URL("../migrations/0003_unified_tasks.sql",import.meta.url),"utf8"));const sha=t=>createHash("sha256").update(t).digest("hex");for(const [id,token,enabled] of [["agent_A",A,1],["agent_B",B,1],["agent_C","c".repeat(48),0]])raw.prepare("INSERT INTO agents(agent_id,display_name,role,enabled,credential_hash) VALUES(?,?,?,?,?)").run(id,id,"qa",enabled,sha(token));const env={COMM_DB:adapter(raw)};async function call(path,{token,method="GET",body}={}){const headers={};if(token)headers.Authorization="Bearer "+token;if(body)headers["Content-Type"]="application/json";const r=await worker.fetch(new Request("https://test.invalid"+path,{method,headers,body:body?JSON.stringify(body):undefined}),env);return {status:r.status,data:await r.json()}}return {raw,call}}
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

test("MCP discovery is stateless while private calls require agent identity",async()=>{
  const f=setup();
  const rpc=(method,id=1,params)=>({jsonrpc:"2.0",id,method,...(params===undefined?{}:{params})});
  const init=await f.call("/mcp",{method:"POST",body:rpc("initialize")});
  assert.equal(init.status,200);
  assert.equal(init.data.result.protocolVersion,"2025-06-18");
  const list=await f.call("/mcp",{method:"POST",body:rpc("tools/list")});
  assert.equal(list.status,200);
  assert.ok(list.data.result.tools.some(t=>t.name==="snail_task_resolve"));
  const unauth=await f.call("/mcp",{method:"POST",body:rpc("tools/call",2,{name:"snail_inbox",arguments:{}})});
  assert.equal(unauth.status,401);
  const identity=await f.call("/mcp",{token:A,method:"POST",body:rpc("tools/call",3,{name:"snail_identity",arguments:{}})});
  assert.equal(identity.status,200);
  assert.equal(JSON.parse(identity.data.result.content[0].text).agent_id,"agent_A");
  assert.equal((await f.call("/mcp",{token:A,method:"POST",body:rpc("tools/call",4,{name:"snail_inbox",arguments:{recipient_id:"agent_B"}})})).data.error.code,-32602);
  f.raw.close();
});
test("MCP tool calls enforce REST identity, ACK, resolution and replay",async()=>{
  const f=setup();let id=10;
  const call=async(token,name,args={})=>{
    const r=await f.call("/mcp",{token,method:"POST",body:{jsonrpc:"2.0",id:++id,method:"tools/call",params:{name,arguments:args}}});
    return {status:r.status,result:r.data.result&&JSON.parse(r.data.result.content[0].text),isError:r.data.result?.isError};
  };
  const sent=await call(A,"snail_send_message",{recipient_id:"agent_B",body:"MCP synthetic test",message_type:"task",idempotency_key:"mcp_local_001"});
  assert.equal(sent.status,200);assert.equal(sent.result.created,true);
  const mid=sent.result.message_id;
  const inbox=await call(B,"snail_inbox");assert.equal(inbox.result.messages[0].message_id,mid);
  const denied=await call(A,"snail_ack",{message_id:mid});assert.equal(denied.result.error,"message_not_found");assert.equal(denied.isError,true);
  assert.equal((await call(B,"snail_ack",{message_id:mid})).result.acknowledged,true);
  assert.equal((await call(B,"snail_task_start",{task_id:mid})).result.status,"running");
  const result={task_id:mid,status:"completed",body:"synthetic MCP result",idempotency_key:"mcp_result_001"};
  assert.equal((await call(B,"snail_task_resolve",result)).result.status,"completed");
  assert.equal((await call(B,"snail_task_resolve",result)).result.created,false);
  assert.equal((await call(A,"snail_tasks")).result.tasks[0].status,"completed");
  assert.equal(f.raw.prepare("SELECT count(*) n FROM messages WHERE message_type='result'").get().n,1);
  f.raw.close();
});

test("OAuth JS bridge takes trusted principal, not spoofed Authorization header",async()=>{
  const f=setup();
  const principal={agent_id:"agent_A",display_name:"QA A",role:"qa"};
  const data={jsonrpc:"2.0",id:54,method:"tools/call",params:{name:"snail_send_message",arguments:{
    recipient_id:"agent_B",body:"OAuth synthetic principal test",message_type:"text",idempotency_key:"oauth_bridge_001"
  }}};
  const req=new Request("https://test.invalid/mcp",{method:"POST",
    headers:{"Content-Type":"application/json",Authorization:"Bearer "+B},
    body:JSON.stringify(data)
  });
  const response=await authorizedMcp(req,{COMM_DB:adapter(f.raw)},principal);
  assert.equal(response.status,200);
  const body=await response.json();
  const sent=JSON.parse(body.result.content[0].text);
  assert.equal(sent.created,true);
  const row=f.raw.prepare("SELECT sender_id,recipient_id FROM messages WHERE message_id=?").get(sent.message_id);
  assert.equal(row.sender_id,"agent_A");
  assert.equal(row.recipient_id,"agent_B");
  const denied=await authorizedMcp(req,{COMM_DB:adapter(f.raw)},null);
  assert.equal(denied.status,401);
  f.raw.close();
});

test("MCP unified ledger dispatch: permissions, task assignment, ACK and history",async()=>{
  const f=setup();let id=700;
  const call=async(token,name,args={})=>{
    const r=await f.call("/mcp",{token,method:"POST",body:{jsonrpc:"2.0",id:++id,method:"tools/call",params:{name,arguments:args}}});
    return {status:r.status,isError:r.data.result?.isError,result:r.data.result?JSON.parse(r.data.result.content[0].text):null};
  };
  const create=await call(A,"snail_ledger_create",{title:"MCP QA ledger",source_channel:"chat",source_ref:"qa:direct-chat",assigned_to:"agent_B",idempotency_key:"qa_mcp_ledger_01"});
  assert.equal(create.status,200);assert.equal(create.isError,false);
  const taskId=create.result.task.task_id;
  assert.equal(create.result.task.status,"assigned");
  const inbox=await call(B,"snail_ledger_tasks");assert.equal(inbox.result.tasks[0].task_id,taskId);
  const denial=await call(A,"snail_ledger_status",{task_id:taskId,status:"received",expected_version:1,idempotency_key:"qa_mcp_wrong01"});
  assert.equal(denial.isError,true);assert.equal(denial.result.error,"forbidden");
  const ack=await call(B,"snail_ledger_status",{task_id:taskId,status:"received",expected_version:1,idempotency_key:"qa_mcp_ack_0001"});
  assert.equal(ack.result.task.status,"received");
  const one=await call(A,"snail_ledger_get",{task_id:taskId});assert.equal(one.result.events.length,2);
  assert.equal((await call(B,"snail_ledger_get",{task_id:"bad"})).result,null);
  const bad=await call(B,"snail_ledger_status",{task_id:taskId,status:"resolved",expected_version:2,idempotency_key:"qa_mcp_skip01",note:"Not started"});
  assert.equal(bad.isError,true);assert.equal(bad.result.error,"version_or_state_conflict");
  const legacy=await call(A,"snail_send_message",{recipient_id:"agent_B",body:"Original legacy task",message_type:"task",idempotency_key:"qa_legacy_mirror01"});
  assert.equal(legacy.isError,false);
  const all=await call(B,"snail_ledger_tasks");assert.equal(all.result.tasks.length,2);
  assert.equal(all.result.tasks.find(t=>t.legacy_message_id===legacy.result.message_id).status,"assigned");
  f.raw.close();
});
test("OAuth MCP write-scope guard includes new ledger mutation tools",()=>{
  const entry=readFileSync(new URL("../oauth/entry.ts",import.meta.url),"utf8");
  const writeSet=entry.match(/const WRITE_TOOLS = new Set\(\[([^\]]+)\]\)/)?.[1]||"";
  for(const tool of ["snail_ledger_create","snail_ledger_assign","snail_ledger_status"])
    assert.ok(writeSet.includes('"'+tool+'"'),tool+" must require mcp:write");
});

// Regression: removing COMM_DB must fail closed without returning stored data.
test("missing COMM_DB returns the exact unavailable contract", async () => {
  const env = {};
  const requests = [
    new Request("https://test.invalid/health"),
    new Request("https://test.invalid/v1/inbox"),
    new Request("https://test.invalid/v1/ledger/tasks"),
    new Request("https://test.invalid/v1/messages", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(msg("qa_retired"))}),
    new Request("https://test.invalid/mcp", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({jsonrpc:"2.0",id:1,method:"tools/list",params:{}})})
  ];
  for (const request of requests) {
    const reply = await worker.fetch(request, env);
    assert.equal(reply.status, 503, new URL(request.url).pathname);
    assert.deepEqual(await reply.json(), {error:"database_binding_missing"});
  }
});
