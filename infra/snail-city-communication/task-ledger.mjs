// Unified Snail City task ledger. It records tasks received outside the API
// as well as tasks assigned through the existing communication transport.
// Authorization is supplied by worker.mjs AFTER agent identity verification.
const HEADERS = {"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff"};
const VALID_KEY = /^[A-Za-z0-9_-]{8,128}$/;
const VALID_ID = /^[A-Za-z0-9][A-Za-z0-9_-]{1,79}$/;
const SOURCE = new Set(["chat", "site", "coordinator", "api", "database", "other"]);
const FINAL = new Set(["resolved", "unresolved", "failed"]);
const TASK_COLUMNS = "task_id,canonical_task_id,title,description,source_channel,source_ref,given_by,created_by,assigned_to,status,version,created_at,updated_at,received_at,started_at,finished_at,last_note,evidence_ref,legacy_message_id";
function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:HEADERS});}
function str(v,max){return typeof v==="string" && v.length<=max ? v.trim() : null;}
function key(v){return typeof v==="string" && VALID_KEY.test(v);}
async function readBody(request){
  if(!(request.headers.get("content-type")||"").toLowerCase().startsWith("application/json"))return null;
  const raw=await request.text();
  if(!raw||raw.length>24000)return null;
  try{const obj=JSON.parse(raw);return obj&&!Array.isArray(obj)&&typeof obj==="object"?obj:null;}catch{return null;}
}
async function fingerprint(data){
  const bytes=new TextEncoder().encode(JSON.stringify(data));
  const hash=await crypto.subtle.digest("SHA-256",bytes);
  return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,"0")).join("");
}
function canRead(task,agent){return agent.role==="coordinator"||task.created_by===agent.agent_id||task.assigned_to===agent.agent_id;}
async function load(db,id){return db.prepare(`SELECT ${TASK_COLUMNS} FROM tasks WHERE task_id=?`).bind(id).first();}
async function replay(db,opKey,hash,taskId,agent){
  const old=await db.prepare("SELECT task_id,actor_id,detail_hash,to_status FROM task_events WHERE idempotency_key=?").bind(opKey).first();
  if(!old)return null;
  if(old.detail_hash!==hash||old.actor_id!==agent.agent_id||(taskId&&old.task_id!==taskId))return json({error:"idempotency_key_conflict"},409);
  const task=await load(db,old.task_id);
  if(!task||!canRead(task,agent))return json({error:"not_found"},404);
  return json({task,event_status:old.to_status,created:false,replayed:true});
}
async function createTask(db,agent,request){
  const p=await readBody(request);
  if(!p||!key(p.idempotency_key))return json({error:"invalid_payload"},400);
  const title=str(p.title,160),description=str(p.description??"",10000);
  const sourceChannel=p.source_channel;
  const sourceRef=p.source_ref==null?null:str(p.source_ref,1024);
  const givenBy=p.given_by==null?null:str(p.given_by,160);
  const assignedTo=p.assigned_to==null?null:p.assigned_to;
  const canonicalId=p.canonical_task_id==null?null:p.canonical_task_id;
  if(!title||description===null||!SOURCE.has(sourceChannel)||
     (p.source_ref!=null&&!sourceRef)||(p.given_by!=null&&!givenBy)||
     (assignedTo!==null&&(!VALID_ID.test(assignedTo)))||
     (canonicalId!==null&&(!VALID_ID.test(canonicalId))))return json({error:"invalid_payload"},400);
  if(assignedTo){
    const target=await db.prepare("SELECT agent_id FROM agents WHERE agent_id=? AND enabled=1").bind(assignedTo).first();
    if(!target)return json({error:"assignee_not_found"},404);
  }
  const normalized=[title,description,sourceChannel,sourceRef,givenBy,assignedTo,canonicalId];
  const hash=await fingerprint(normalized);
  const prev=await replay(db,p.idempotency_key,hash,null,agent);
  if(prev)return prev;
  if(canonicalId){
    const existing=await db.prepare("SELECT task_id FROM tasks WHERE canonical_task_id=?").bind(canonicalId).first();
    if(existing)return json({error:"task_identity_already_recorded"},409);
  }
  const id=crypto.randomUUID(),eventId=crypto.randomUUID(),status=assignedTo?"assigned":"recorded";
  try{
    await db.batch([
      db.prepare("INSERT INTO tasks(task_id,canonical_task_id,title,description,source_channel,source_ref,given_by,created_by,assigned_to,status,create_key,create_hash) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)")
        .bind(id,canonicalId,title,description,sourceChannel,sourceRef,givenBy,agent.agent_id,assignedTo,status,p.idempotency_key,hash),
      db.prepare("INSERT INTO task_events(event_id,task_id,actor_id,action,from_status,to_status,note,evidence_ref,idempotency_key,detail_hash) VALUES(?,?,?,'created',NULL,?,NULL,NULL,?,?)")
        .bind(eventId,id,agent.agent_id,status,p.idempotency_key,hash)
    ]);
  }catch{
    const prevAfter=await replay(db,p.idempotency_key,hash,null,agent);
    if(prevAfter)return prevAfter;
    if(canonicalId && await db.prepare("SELECT task_id FROM tasks WHERE canonical_task_id=?").bind(canonicalId).first())return json({error:"task_identity_already_recorded"},409);
    return json({error:"write_failed"},409);
  }
  return json({task:await load(db,id),created:true},201);
}
async function assign(db,agent,id,request){
  const task=await load(db,id);
  if(!task)return json({error:"task_not_found"},404);
  if(agent.role!=="coordinator"&&task.created_by!==agent.agent_id)return json({error:"forbidden"},403);
  if(task.legacy_message_id)return json({error:"legacy_task_use_original_transport"},409);
  const p=await readBody(request);
  if(!p||!key(p.idempotency_key)||!Number.isSafeInteger(p.expected_version)||p.expected_version<1||
    typeof p.assigned_to!=="string"||!VALID_ID.test(p.assigned_to))return json({error:"invalid_payload"},400);
  const note=p.note==null?null:str(p.note,2000);
  if(p.note!=null&&!note)return json({error:"invalid_payload"},400);
  const hash=await fingerprint([id,p.assigned_to,p.expected_version,note]);
  const existing=await replay(db,p.idempotency_key,hash,id,agent);
  if(existing)return existing;
  if(!["recorded","assigned","resolved","unresolved","failed"].includes(task.status)||task.version!==p.expected_version)
    return json({error:"version_or_state_conflict",current:task.status,version:task.version},409);
  const target=await db.prepare("SELECT agent_id FROM agents WHERE agent_id=? AND enabled=1").bind(p.assigned_to).first();
  if(!target)return json({error:"assignee_not_found"},404);
  const eventId=crypto.randomUUID();
  try{
    const rows=await db.batch([
      db.prepare("UPDATE tasks SET assigned_to=?,status='assigned',version=version+1,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now'),received_at=NULL,started_at=NULL,finished_at=NULL,last_note=?,last_op_key=? WHERE task_id=? AND version=? AND status=? AND legacy_message_id IS NULL")
        .bind(p.assigned_to,note,p.idempotency_key,id,p.expected_version,task.status),
      db.prepare("INSERT INTO task_events(event_id,task_id,actor_id,action,from_status,to_status,note,evidence_ref,idempotency_key,detail_hash) SELECT ?,task_id,?,'assigned',?,'assigned',?,NULL,?,? FROM tasks WHERE task_id=? AND version=? AND status='assigned' AND assigned_to=? AND last_op_key=?")
        .bind(eventId,agent.agent_id,task.status,note,p.idempotency_key,hash,id,p.expected_version+1,p.assigned_to,p.idempotency_key)
    ]);
    if(rows[0].meta?.changes===1&&rows[1].meta?.changes===1)return json({task:await load(db,id),changed:true});
  }catch{
    const prev=await replay(db,p.idempotency_key,hash,id,agent);
    if(prev)return prev;
  }
  return json({error:"version_or_state_conflict"},409);
}
async function statusChange(db,agent,id,request){
  const task=await load(db,id);
  if(!task)return json({error:"task_not_found"},404);
  if(task.assigned_to!==agent.agent_id)return json({error:"forbidden"},403);
  if(task.legacy_message_id)return json({error:"legacy_task_use_original_transport"},409);
  const p=await readBody(request);
  if(!p||!key(p.idempotency_key)||!Number.isSafeInteger(p.expected_version)||p.expected_version<1||
     !["received","running","resolved","unresolved","failed"].includes(p.status))return json({error:"invalid_payload"},400);
  const note=p.note==null?null:str(p.note,5000);
  const evidenceRef=p.evidence_ref==null?null:str(p.evidence_ref,1024);
  if((p.note!=null&&!note)||(p.evidence_ref!=null&&!evidenceRef)||
     (FINAL.has(p.status)&&!note))return json({error:"invalid_payload"},400);
  const hash=await fingerprint([id,p.status,p.expected_version,note,evidenceRef]);
  const prev=await replay(db,p.idempotency_key,hash,id,agent);
  if(prev)return prev;
  const valid=(task.status==="assigned"&&p.status==="received")||
    (task.status==="received"&&p.status==="running")||
    (task.status==="running"&&FINAL.has(p.status));
  if(!valid||task.version!==p.expected_version)return json({error:"version_or_state_conflict",current:task.status,version:task.version},409);
  const eventId=crypto.randomUUID();
  try{
    const rs=await db.batch([
      db.prepare("UPDATE tasks SET status=?,version=version+1,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now'),received_at=CASE WHEN ?='received' THEN strftime('%Y-%m-%dT%H:%M:%fZ','now') ELSE received_at END,started_at=CASE WHEN ?='running' THEN strftime('%Y-%m-%dT%H:%M:%fZ','now') ELSE started_at END,finished_at=CASE WHEN ? IN ('resolved','unresolved','failed') THEN strftime('%Y-%m-%dT%H:%M:%fZ','now') ELSE finished_at END,last_note=?,evidence_ref=COALESCE(?,evidence_ref),last_op_key=? WHERE task_id=? AND version=? AND status=? AND assigned_to=?")
        .bind(p.status,p.status,p.status,p.status,note,evidenceRef,p.idempotency_key,id,p.expected_version,task.status,agent.agent_id),
      db.prepare("INSERT INTO task_events(event_id,task_id,actor_id,action,from_status,to_status,note,evidence_ref,idempotency_key,detail_hash) SELECT ?,task_id,?,?,?, ?,?,?,?,? FROM tasks WHERE task_id=? AND version=? AND status=? AND last_op_key=?")
        .bind(eventId,agent.agent_id,p.status,task.status,p.status,note,evidenceRef,p.idempotency_key,hash,id,p.expected_version+1,p.status,p.idempotency_key)
    ]);
    if(rs[0].meta?.changes===1&&rs[1].meta?.changes===1)return json({task:await load(db,id),changed:true});
  }catch{
    const after=await replay(db,p.idempotency_key,hash,id,agent);
    if(after)return after;
  }
  return json({error:"version_or_state_conflict"},409);
}
export async function handleLedger(request,db,agent){
  const url=new URL(request.url),path=url.pathname,method=request.method;
  if(path==="/v1/ledger/tasks"&&method==="POST")return createTask(db,agent,request);
  if(path==="/v1/ledger/tasks"&&method==="GET"){
    const state=url.searchParams.get("status");
    if(state&&!new Set(["recorded","assigned","received","running","resolved","unresolved","failed"]).has(state))return json({error:"invalid_status"},400);
    const rows=await db.prepare(`SELECT ${TASK_COLUMNS} FROM tasks WHERE (?='coordinator' OR created_by=? OR assigned_to=?) AND (? IS NULL OR status=?) ORDER BY created_at DESC,task_id DESC LIMIT 100`)
      .bind(agent.role,agent.agent_id,agent.agent_id,state,state).all();
    return json({tasks:rows.results});
  }
  const match=/^\/v1\/ledger\/tasks\/([0-9a-f-]{36})(?:\/(assign|status))?$/.exec(path);
  if(!match)return json({error:"not_found"},404);
  const [,id,action]=match;
  if(method==="POST"&&action==="assign")return assign(db,agent,id,request);
  if(method==="POST"&&action==="status")return statusChange(db,agent,id,request);
  if(method==="GET"&&!action){
    const task=await load(db,id);
    if(!task||!canRead(task,agent))return json({error:"task_not_found"},404);
    const events=await db.prepare("SELECT event_id,task_id,actor_id,action,from_status,to_status,note,evidence_ref,occurred_at FROM task_events WHERE task_id=? ORDER BY occurred_at ASC,event_id ASC LIMIT 200").bind(id).all();
    return json({task,events:events.results});
  }
  return json({error:"method_not_allowed"},405);
}
