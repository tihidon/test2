import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {handleLedger} from '../task-ledger.mjs';
const BASE_FILES=['../schema.sql','../migrations/0001_task_results.sql','../migrations/0002_oauth_identity_links.sql'];
function initBase(raw){for(const file of BASE_FILES)raw.exec(readFileSync(new URL(file,import.meta.url),'utf8'));}
function setup(){
  const raw=new DatabaseSync(':memory:');initBase(raw);
  for(const [id,role,enabled] of [['coord','coordinator',1],['master','3d',1],['qa','qa',1],['off','qa',0]])
    raw.prepare('INSERT INTO agents(agent_id,display_name,role,enabled) VALUES(?,?,?,?)').run(id,id,role,enabled);
  raw.exec(readFileSync(new URL('../migrations/0003_unified_tasks.sql',import.meta.url),'utf8'));
  function prep(sql,params=[]){return {bind(...p){return prep(sql,p)},async first(){return raw.prepare(sql).get(...params)??null},async all(){return {results:raw.prepare(sql).all(...params)}},async run(){return {meta:{changes:raw.prepare(sql).run(...params).changes}}}}}
  const db={prepare(sql){return prep(sql)},async batch(stmts){raw.exec('BEGIN');try{const out=[];for(const x of stmts)out.push(await x.run());raw.exec('COMMIT');return out}catch(e){raw.exec('ROLLBACK');throw e}}};
  const call=async(path,who='coord',method='GET',body)=>{const req=new Request('https://local.test'+path,{method,headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined});const res=await handleLedger(req,db,{agent_id:who,role:who==='coord'?'coordinator':'qa'});return {status:res.status,data:await res.json()}};
  return {raw,db,call};
}
const make=(key='qa_create_001',extra={})=>({title:'Provera modela',description:'Direktno iz chat sesije',source_channel:'chat',source_ref:'chatgpt:c/abc',given_by:'vlasnik',assigned_to:'master',idempotency_key:key,...extra});
test('Direct chat task: unique ID UTC timestamps, visible to sender/assignee, event trail',async()=>{
  const f=setup();const created=await f.call('/v1/ledger/tasks','coord','POST',make());
  assert.equal(created.status,201);const t=created.data.task;
  assert.match(t.task_id,/^[0-9a-f-]{36}$/);assert.match(t.created_at,/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/);
  assert.equal(t.source_channel,'chat');assert.equal(t.status,'assigned');assert.equal(t.assigned_to,'master');
  assert.equal((await f.call('/v1/ledger/tasks','master')).data.tasks.length,1);
  assert.equal((await f.call('/v1/ledger/tasks','qa')).data.tasks.length,0);
  assert.equal((await f.call('/v1/ledger/tasks/'+t.task_id,'qa')).status,404);
  assert.equal((await f.call('/v1/ledger/tasks/'+t.task_id,'master')).data.events[0].to_status,'assigned');
  f.raw.close();
});
test('Idempotent creation and collision cannot silently duplicate tasks',async()=>{
  const f=setup(),payload=make('qa_create_repeat_01');
  assert.equal((await f.call('/v1/ledger/tasks','coord','POST',payload)).status,201);
  const same=await f.call('/v1/ledger/tasks','coord','POST',payload);
  assert.equal(same.status,200);assert.equal(same.data.replayed,true);
  assert.equal((await f.call('/v1/ledger/tasks','coord','POST',{...payload,title:'Different'})).status,409);
  assert.equal(f.raw.prepare('SELECT count(*) AS n FROM tasks').get().n,1);
  assert.equal(f.raw.prepare('SELECT count(*) AS n FROM task_events').get().n,1);
  f.raw.close();
});
test('Assignment, ACK, running, resolved require correct role/version and preserve events',async()=>{
  const f=setup();const create=await f.call('/v1/ledger/tasks','coord','POST',make('task_draft_0001',{assigned_to:null,source_channel:'site'}));
  let t=create.data.task;assert.equal(t.status,'recorded');
  assert.equal((await f.call(`/v1/ledger/tasks/${t.task_id}/status`,'qa','POST',{status:'received',idempotency_key:'wrong_qa_001',expected_version:1})).status,403);
  const a=await f.call(`/v1/ledger/tasks/${t.task_id}/assign`,'coord','POST',{assigned_to:'master',expected_version:t.version,idempotency_key:'assign_master_001'});
  assert.equal(a.status,200);assert.equal(a.data.task.status,'assigned');t=a.data.task;
  assert.equal((await f.call(`/v1/ledger/tasks/${t.task_id}/status`,'master','POST',{status:'running',expected_version:t.version,idempotency_key:'skip_ack_0001'})).status,409);
  for(const [status,idKey,note] of [['received','state_receive_001',undefined],['running','state_running_001',undefined],['resolved','state_resolve_001','model SHA-256 verified']]){
    const body={status,idempotency_key:idKey,expected_version:t.version,...(note?{note,evidence_ref:'sha256:fake_synthetic'}:{})};
    const res=await f.call(`/v1/ledger/tasks/${t.task_id}/status`,'master','POST',body);
    assert.equal(res.status,200);assert.equal(res.data.task.status,status);t=res.data.task;
    assert.equal((await f.call(`/v1/ledger/tasks/${t.task_id}/status`,'master','POST',body)).data.replayed,true);
  }
  assert.ok(t.finished_at);assert.equal(t.version,5);
  assert.equal((await f.call(`/v1/ledger/tasks/${t.task_id}`,'coord')).data.events.length,5);
  assert.equal((await f.call(`/v1/ledger/tasks/${t.task_id}/status`,'master','POST',{status:'failed',idempotency_key:'fake_failed_001',expected_version:t.version,note:'cannot'})).status,409);
  f.raw.close();
});
test('Failed/unresolved require explanation; no impersonation or disabled recipients',async()=>{
  const f=setup();
  assert.equal((await f.call('/v1/ledger/tasks','coord','POST',make('qa_disabled_01',{assigned_to:'off'}))).status,404);
  assert.equal((await f.call('/v1/ledger/tasks','coord','POST',make('qa_invalidsrc_01',{source_channel:'shell-command'}))).status,400);
  const id=(await f.call('/v1/ledger/tasks','coord','POST',make('qa_failed_01'))).data.task.task_id;
  assert.equal((await f.call(`/v1/ledger/tasks/${id}/status`,'qa','POST',{status:'received',expected_version:1,idempotency_key:'qa_as_001'})).status,403);
  await f.call(`/v1/ledger/tasks/${id}/status`,'master','POST',{status:'received',expected_version:1,idempotency_key:'qa_received_01'});
  await f.call(`/v1/ledger/tasks/${id}/status`,'master','POST',{status:'running',expected_version:2,idempotency_key:'qa_running_01'});
  assert.equal((await f.call(`/v1/ledger/tasks/${id}/status`,'master','POST',{status:'failed',expected_version:3,idempotency_key:'qa_failed_02'})).status,400);
  assert.equal((await f.call(`/v1/ledger/tasks/${id}/status`,'master','POST',{status:'failed',note:'Unable to complete',expected_version:3,idempotency_key:'qa_failed_03'})).status,200);
  f.raw.close();
});
test('Legacy task receipts mirrored by D1 triggers, no second task register',()=>{
  const f=setup(),id='11111111-1111-4111-8111-111111111111';
  f.raw.prepare('INSERT INTO messages(message_id,sender_id,recipient_id,body,message_type,idempotency_key) VALUES(?,?,?,?,?,?)').run(id,'coord','master','Legacy task','task','legacy_qa_key01');
  f.raw.prepare('INSERT INTO task_receipts(task_id,message_id,status) VALUES(?,?,?)').run(id,id,'queued');
  assert.equal(f.raw.prepare('SELECT status FROM tasks WHERE task_id=?').get(id).status,'assigned');
  f.raw.prepare("UPDATE task_receipts SET status='received' WHERE task_id=?").run(id);
  f.raw.prepare("UPDATE task_receipts SET status='running' WHERE task_id=?").run(id);
  f.raw.prepare("UPDATE task_receipts SET status='completed',result_message_id=NULL WHERE task_id=?").run(id);
  assert.equal(f.raw.prepare('SELECT status FROM tasks WHERE task_id=?').get(id).status,'resolved');
  assert.equal(f.raw.prepare('SELECT COUNT(*) n FROM task_events WHERE task_id=?').get(id).n,4);
  f.raw.close();
});

test('Backfill preserves legacy creation, receipt and completion dates',()=>{
  const raw=new DatabaseSync(':memory:');initBase(raw);
  for(const [id,role] of [['coord','coordinator'],['master','3d']])raw.prepare('INSERT INTO agents(agent_id,display_name,role,enabled) VALUES(?,?,?,1)').run(id,id,role);
  const id='11111111-1111-4111-8111-222222222222';
  raw.prepare('INSERT INTO messages(message_id,sender_id,recipient_id,body,message_type,idempotency_key,created_at,received_at) VALUES(?,?,?,?,?,?,?,?)')
    .run(id,'coord','master','Original source message','task','backfill_legacy_task01','2026-12-01 08:30:00','2026-12-02 09:45:00');
  raw.prepare('INSERT INTO task_receipts(task_id,message_id,status,updated_at) VALUES(?,?,?,?)')
    .run(id,id,'completed','2026-12-03 12:10:00');
  raw.exec(readFileSync(new URL('../migrations/0003_unified_tasks.sql',import.meta.url),'utf8'));
  const task=raw.prepare('SELECT * FROM tasks WHERE task_id=?').get(id);
  assert.equal(task.created_at,'2026-12-01T08:30:00.000Z');
  assert.equal(task.received_at,'2026-12-02T09:45:00.000Z');
  assert.equal(task.finished_at,'2026-12-03T12:10:00.000Z');
  assert.equal(task.status,'resolved');
  assert.equal(raw.prepare('SELECT COUNT(*) AS n FROM task_events WHERE task_id=?').get(id).n,1);
  raw.close();
});
test('Resolved requires result text, not merely a green status flag',async()=>{
  const f=setup(),id=(await f.call('/v1/ledger/tasks','coord','POST',make('resolve_note_001'))).data.task.task_id;
  await f.call('/v1/ledger/tasks/'+id+'/status','master','POST',{status:'received',expected_version:1,idempotency_key:'qa_received_77'});
  await f.call('/v1/ledger/tasks/'+id+'/status','master','POST',{status:'running',expected_version:2,idempotency_key:'qa_running_77'});
  const denied=await f.call('/v1/ledger/tasks/'+id+'/status','master','POST',{status:'resolved',expected_version:3,idempotency_key:'qa_bare_done_77'});
  assert.equal(denied.status,400);
  assert.equal(f.raw.prepare('SELECT status FROM tasks WHERE task_id=?').get(id).status,'running');
  f.raw.close();
});

test('Canonical task ID prevents duplicate logical tasks across sources',async()=>{
  const f=setup();const first=await f.call('/v1/ledger/tasks','coord','POST',make('canonical_chat_001',{canonical_task_id:'SC-2026-001'}));
  assert.equal(first.status,201);assert.equal(first.data.task.canonical_task_id,'SC-2026-001');
  const again=await f.call('/v1/ledger/tasks','coord','POST',make('canonical_site_002',{canonical_task_id:'SC-2026-001',source_channel:'site'}));
  assert.equal(again.status,409);assert.equal(again.data.error,'task_identity_already_recorded');
  assert.equal(f.raw.prepare('SELECT COUNT(*) AS n FROM tasks').get().n,1);
  f.raw.close();
});
