const JSON_HEADERS = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" };
function response(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), { status, headers: { ...JSON_HEADERS, ...extra } });
}
function validId(value) { return typeof value === "string" && /^[a-zA-Z0-9][a-zA-Z0-9_-]{1,79}$/.test(value); }
function bearer(request) {
  const h = request.headers.get("Authorization") || "";
  const m = /^Bearer ([A-Za-z0-9_-]{32,160})$/.exec(h);
  return m ? m[1] : null;
}
async function sha256(input) {
  const dig = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return [...new Uint8Array(dig)].map(v => v.toString(16).padStart(2, "0")).join("");
}
async function identify(request, db) {
  const token = bearer(request);
  if (!token) return null;
  const digest = await sha256(token);
  return await db.prepare("SELECT agent_id,display_name,role FROM agents WHERE credential_hash=? AND enabled=1").bind(digest).first();
}
async function readJson(request) {
  if (!(request.headers.get("Content-Type") || "").toLowerCase().startsWith("application/json")) return null;
  if (Number(request.headers.get("Content-Length") || 0) > 24000) return null;
  const text = await request.text();
  if (text.length > 24000 || !text.length) return null;
  try { return JSON.parse(text); } catch { return null; }
}
function stripMessage(m) {
  return { message_id:m.message_id, sender_id:m.sender_id, recipient_id:m.recipient_id, body:m.body, message_type:m.message_type, created_at:m.created_at, received_at:m.received_at };
}
export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    const method = request.method;
    if (!env.COMM_DB) return response({ error:"database_binding_missing" }, 503);
    if (path === "/health" && method === "GET") {
      try { await env.COMM_DB.prepare("SELECT 1 AS ok").first(); return response({ ok:true, service:"snail-city-communication", storage:"d1" }); }
      catch { return response({ ok:false, error:"database_unavailable" }, 503); }
    }
    if (path === "/health") return response({ error:"method_not_allowed" }, 405);
    if (!path.startsWith("/v1/")) return response({ error:"not_found" }, 404);
    const agent = await identify(request, env.COMM_DB);
    if (!agent) return response({ error:"unauthorized" }, 401, { "www-authenticate": 'Bearer realm="snail-city-communication"' });
    if (path === "/v1/me" && method === "GET") return response({ agent_id:agent.agent_id, display_name:agent.display_name, role:agent.role });
    if (path === "/v1/agents" && method === "GET") {
      const rows = await env.COMM_DB.prepare("SELECT agent_id, display_name, role FROM agents WHERE enabled=1 ORDER BY agent_id LIMIT 100").all();
      return response({ agents:rows.results });
    }
    if (path === "/v1/inbox" && method === "GET") {
      const rows = await env.COMM_DB.prepare("SELECT message_id,sender_id,recipient_id,body,message_type,created_at,received_at FROM messages WHERE recipient_id=? ORDER BY created_at DESC, message_id DESC LIMIT 100").bind(agent.agent_id).all();
      return response({ messages: rows.results.map(stripMessage) });
    }
    if (path === "/v1/outbox" && method === "GET") {
      const rows = await env.COMM_DB.prepare("SELECT message_id,sender_id,recipient_id,body,message_type,created_at,received_at FROM messages WHERE sender_id=? ORDER BY created_at DESC, message_id DESC LIMIT 100").bind(agent.agent_id).all();
      return response({ messages:rows.results.map(stripMessage) });
    }
    if (path === "/v1/messages" && method === "POST") {
      const d = await readJson(request);
      if (!d || !validId(d.recipient_id) || typeof d.body !== "string" || d.body.length < 1 || d.body.length > 20000 ||
          !["text","task","result"].includes(d.message_type) || typeof d.idempotency_key !== "string" ||
          !/^[A-Za-z0-9_-]{8,128}$/.test(d.idempotency_key)) return response({ error:"invalid_payload" },400);
      if (d.recipient_id === agent.agent_id) return response({ error:"self_message_forbidden" },400);
      const target = await env.COMM_DB.prepare("SELECT agent_id FROM agents WHERE agent_id=? AND enabled=1").bind(d.recipient_id).first();
      if (!target) return response({ error:"recipient_not_found" },404);
      const existing = await env.COMM_DB.prepare("SELECT message_id,sender_id,recipient_id,body,message_type FROM messages WHERE idempotency_key=?").bind(d.idempotency_key).first();
      if (existing) {
        if (existing.sender_id !== agent.agent_id || existing.recipient_id !== d.recipient_id || existing.body !== d.body || existing.message_type !== d.message_type) return response({error:"idempotency_key_conflict"},409);
        return response({message_id:existing.message_id,created:false},200);
      }
      const messageId = crypto.randomUUID();
      try {
        const insert = env.COMM_DB.prepare("INSERT INTO messages(message_id,sender_id,recipient_id,body,message_type,idempotency_key) VALUES(?,?,?,?,?,?)")
          .bind(messageId,agent.agent_id,d.recipient_id,d.body,d.message_type,d.idempotency_key);
        if (d.message_type === "task") {
          const receipt = env.COMM_DB.prepare("INSERT INTO task_receipts(task_id,message_id,status) VALUES(?,?,'queued')").bind(messageId,messageId);
          await env.COMM_DB.batch([insert,receipt]);
        } else {
          await insert.run();
        }
      } catch (e) {
        const retry = await env.COMM_DB.prepare("SELECT message_id,sender_id,recipient_id,body,message_type FROM messages WHERE idempotency_key=?").bind(d.idempotency_key).first();
        if (retry && retry.sender_id === agent.agent_id && retry.recipient_id === d.recipient_id && retry.body === d.body && retry.message_type === d.message_type) return response({message_id:retry.message_id,created:false},200);
        return response({error:"write_failed"},409);
      }
      return response({message_id:messageId,created:true},201);
    }
    const ack = /^\/v1\/messages\/([0-9a-f-]{36})\/ack$/.exec(path);
    if (ack && method === "POST") {
      const msg = await env.COMM_DB.prepare("SELECT message_id,message_type FROM messages WHERE message_id=? AND recipient_id=?").bind(ack[1],agent.agent_id).first();
      if (!msg) return response({error:"message_not_found"},404);
      const stamp = env.COMM_DB.prepare("UPDATE messages SET received_at=COALESCE(received_at,CURRENT_TIMESTAMP) WHERE message_id=? AND recipient_id=?").bind(ack[1],agent.agent_id);
      if (msg.message_type === "task") {
        const receipt = env.COMM_DB.prepare("UPDATE task_receipts SET status=CASE WHEN status='queued' THEN 'received' ELSE status END,updated_at=CURRENT_TIMESTAMP WHERE message_id=?").bind(ack[1]);
        await env.COMM_DB.batch([stamp,receipt]);
      } else {
        await stamp.run();
      }
      return response({acknowledged:true,message_id:ack[1]});
    }
    // Task state changes are recipient-only. An ACK must precede work or resolution.
    const taskAction = /^\/v1\/tasks\/([0-9a-f-]{36})\/(start|resolve)$/.exec(path);
    if (taskAction && method === "POST") {
      const [, taskId, action] = taskAction;
      const task = await env.COMM_DB.prepare(
        "SELECT t.task_id,t.status,t.result_message_id,m.sender_id,m.recipient_id FROM task_receipts t JOIN messages m ON m.message_id=t.message_id WHERE t.task_id=? AND m.recipient_id=?"
      ).bind(taskId,agent.agent_id).first();
      if (!task) return response({ error:"task_not_found" },404);
      if (action === "start") {
        if (task.status === "running") return response({ task_id:taskId, status:"running", changed:false });
        if (task.status !== "received") return response({ error:"invalid_task_state", current:task.status },409);
        const changed = await env.COMM_DB.prepare(
          "UPDATE task_receipts SET status='running',updated_at=CURRENT_TIMESTAMP WHERE task_id=? AND status='received'"
        ).bind(taskId).run();
        if (changed.meta?.changes === 1) return response({ task_id:taskId, status:"running", changed:true });
        const current = await env.COMM_DB.prepare("SELECT status FROM task_receipts WHERE task_id=?").bind(taskId).first();
        return current?.status === "running" ? response({ task_id:taskId,status:"running",changed:false }) : response({error:"invalid_task_state",current:current?.status},409);
      }
      const d = await readJson(request);
      if (!d || !["completed","failed"].includes(d.status) || typeof d.body !== "string" ||
          d.body.length < 1 || d.body.length > 20000 || typeof d.idempotency_key !== "string" ||
          !/^[A-Za-z0-9_-]{8,128}$/.test(d.idempotency_key)) return response({ error:"invalid_payload" },400);
      const previousResult = async () => {
        const current = await env.COMM_DB.prepare("SELECT status,result_message_id FROM task_receipts WHERE task_id=?").bind(taskId).first();
        if (!current || current.status !== d.status || !current.result_message_id) return null;
        const saved = await env.COMM_DB.prepare(
          "SELECT message_id,body,idempotency_key FROM messages WHERE message_id=? AND sender_id=? AND recipient_id=? AND message_type='result'"
        ).bind(current.result_message_id,agent.agent_id,task.sender_id).first();
        return saved?.body === d.body && saved.idempotency_key === d.idempotency_key ? saved.message_id : null;
      };
      const replay = await previousResult();
      if (replay) return response({ task_id:taskId,status:d.status,result_message_id:replay,created:false });
      if (!["received","running"].includes(task.status)) return response({ error:"invalid_task_state",current:task.status },409);
      const resultId = crypto.randomUUID();
      try {
        const [insert,update] = await env.COMM_DB.batch([
          env.COMM_DB.prepare(
            "INSERT INTO messages(message_id,sender_id,recipient_id,body,message_type,idempotency_key) " +
            "SELECT ?,m.recipient_id,m.sender_id,?,'result',? FROM task_receipts t JOIN messages m ON m.message_id=t.message_id " +
            "WHERE t.task_id=? AND m.recipient_id=? AND t.status IN ('received','running') AND t.result_message_id IS NULL"
          ).bind(resultId,d.body,d.idempotency_key,taskId,agent.agent_id),
          env.COMM_DB.prepare(
            "UPDATE task_receipts SET status=?,result_message_id=?,updated_at=CURRENT_TIMESTAMP " +
            "WHERE task_id=? AND status IN ('received','running') AND result_message_id IS NULL " +
            "AND EXISTS (SELECT 1 FROM messages WHERE message_id=?)"
          ).bind(d.status,resultId,taskId,resultId)
        ]);
        if (insert.meta?.changes === 1 && update.meta?.changes === 1)
          return response({ task_id:taskId,status:d.status,result_message_id:resultId,created:true },201);
      } catch {
        // A concurrent resolution or duplicate key may have won the transaction.
      }
      const existingResult = await previousResult();
      if (existingResult) return response({ task_id:taskId,status:d.status,result_message_id:existingResult,created:false });
      return response({ error:"task_resolution_conflict" },409);
    }
    if (path === "/v1/tasks/status" && method === "GET") {
      const rows = await env.COMM_DB.prepare("SELECT t.task_id,t.status,t.result_message_id,t.updated_at FROM task_receipts t JOIN messages m ON m.message_id=t.message_id WHERE m.sender_id=? OR m.recipient_id=? ORDER BY t.updated_at DESC LIMIT 100").bind(agent.agent_id,agent.agent_id).all();
      return response({tasks:rows.results});
    }
    return response({error:"not_found"},404);
  }
};
