-- SC-DEC-01 task ledger on the existing COMM_DB. Additive; never run schema.sql again.
-- The legacy message/receipt interface stays in place and is mirrored by triggers.
CREATE TABLE IF NOT EXISTS tasks (
  task_id TEXT PRIMARY KEY NOT NULL,
  canonical_task_id TEXT UNIQUE CHECK(canonical_task_id IS NULL OR length(canonical_task_id) BETWEEN 2 AND 80),
  title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 160),
  description TEXT NOT NULL DEFAULT '' CHECK(length(description) <= 10000),
  source_channel TEXT NOT NULL CHECK(source_channel IN ('chat','site','coordinator','api','database','other')),
  source_ref TEXT CHECK(source_ref IS NULL OR length(source_ref) <= 1024),
  given_by TEXT CHECK(given_by IS NULL OR length(given_by) <= 160),
  created_by TEXT NOT NULL REFERENCES agents(agent_id),
  assigned_to TEXT REFERENCES agents(agent_id),
  status TEXT NOT NULL CHECK(status IN ('recorded','assigned','received','running','resolved','unresolved','failed')),
  create_key TEXT NOT NULL UNIQUE,
  create_hash TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1 CHECK(version >= 1),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  received_at TEXT,
  started_at TEXT,
  finished_at TEXT,
  last_note TEXT,
  last_op_key TEXT,
  evidence_ref TEXT,
  legacy_message_id TEXT UNIQUE REFERENCES messages(message_id)
);
CREATE INDEX IF NOT EXISTS idx_tasks_assignee ON tasks(assigned_to,status,updated_at);
CREATE INDEX IF NOT EXISTS idx_tasks_creator ON tasks(created_by,created_at);

CREATE TABLE IF NOT EXISTS task_events (
  event_id TEXT PRIMARY KEY NOT NULL,
  task_id TEXT NOT NULL REFERENCES tasks(task_id),
  actor_id TEXT NOT NULL REFERENCES agents(agent_id),
  action TEXT NOT NULL,
  from_status TEXT,
  to_status TEXT NOT NULL,
  note TEXT,
  evidence_ref TEXT,
  occurred_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  idempotency_key TEXT NOT NULL UNIQUE,
  detail_hash TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_task_events_task ON task_events(task_id,occurred_at);

-- Backfill any legacy message tasks that predate this migration, preserving IDs.
INSERT OR IGNORE INTO tasks(task_id,canonical_task_id,title,description,source_channel,source_ref,created_by,assigned_to,status,create_key,create_hash,legacy_message_id,created_at,updated_at,received_at,finished_at)
  SELECT t.task_id,t.task_id,substr(m.body,1,160),substr(m.body,1,10000),'api','message:'||m.message_id,
   m.sender_id,m.recipient_id,CASE t.status WHEN 'queued' THEN 'assigned' WHEN 'completed' THEN 'resolved' ELSE t.status END,
   'legacy:'||m.idempotency_key,'legacy:'||m.idempotency_key,m.message_id,
   strftime('%Y-%m-%dT%H:%M:%fZ',m.created_at),strftime('%Y-%m-%dT%H:%M:%fZ',t.updated_at),
   CASE WHEN m.received_at IS NOT NULL THEN strftime('%Y-%m-%dT%H:%M:%fZ',m.received_at) END,
   CASE WHEN t.status IN ('completed','failed') THEN strftime('%Y-%m-%dT%H:%M:%fZ',t.updated_at) END
  FROM task_receipts t JOIN messages m ON m.message_id=t.message_id WHERE m.message_type='task';
INSERT OR IGNORE INTO task_events(event_id,task_id,actor_id,action,to_status,idempotency_key,detail_hash)
  SELECT lower(hex(randomblob(16))),t.task_id,m.sender_id,'imported',
    CASE t.status WHEN 'queued' THEN 'assigned' WHEN 'completed' THEN 'resolved' ELSE t.status END,
    'legacy:initial:'||t.task_id,'legacy:initial:'||t.task_id
  FROM task_receipts t JOIN messages m ON m.message_id=t.message_id WHERE m.message_type='task';

-- The original /v1/messages task API remains the delivery channel, while tasks
-- is the single read model for both messages and external/direct-chat tasks.
CREATE TRIGGER IF NOT EXISTS trg_sc_task_receipt_create AFTER INSERT ON task_receipts
BEGIN
  INSERT OR IGNORE INTO tasks(task_id,canonical_task_id,title,description,source_channel,source_ref,created_by,assigned_to,status,create_key,create_hash,legacy_message_id,created_at)
    SELECT NEW.task_id,NEW.task_id,substr(m.body,1,160),substr(m.body,1,10000),'api','message:'||m.message_id,
      m.sender_id,m.recipient_id,'assigned','legacy:'||m.idempotency_key,'legacy:'||m.idempotency_key,m.message_id,strftime('%Y-%m-%dT%H:%M:%fZ',m.created_at)
    FROM messages m WHERE m.message_id=NEW.message_id AND m.message_type='task';
  INSERT OR IGNORE INTO task_events(event_id,task_id,actor_id,action,to_status,idempotency_key,detail_hash)
    SELECT lower(hex(randomblob(16))),NEW.task_id,m.sender_id,'created','assigned',
      'legacy:initial:'||NEW.task_id,'legacy:initial:'||NEW.task_id
    FROM messages m WHERE m.message_id=NEW.message_id AND m.message_type='task';
END;
CREATE TRIGGER IF NOT EXISTS trg_sc_task_receipt_status AFTER UPDATE OF status ON task_receipts
WHEN OLD.status<>NEW.status
BEGIN
  UPDATE tasks SET status=CASE NEW.status WHEN 'queued' THEN 'assigned' WHEN 'completed' THEN 'resolved' ELSE NEW.status END,
    version=version+1,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now'),
    received_at=CASE WHEN NEW.status='received' THEN strftime('%Y-%m-%dT%H:%M:%fZ','now') ELSE received_at END,
    started_at=CASE WHEN NEW.status='running' THEN strftime('%Y-%m-%dT%H:%M:%fZ','now') ELSE started_at END,
    finished_at=CASE WHEN NEW.status IN ('completed','failed') THEN strftime('%Y-%m-%dT%H:%M:%fZ','now') ELSE finished_at END,
    evidence_ref=CASE WHEN NEW.result_message_id IS NOT NULL THEN 'message:'||NEW.result_message_id ELSE evidence_ref END,
    last_note=CASE WHEN NEW.result_message_id IS NOT NULL THEN (SELECT body FROM messages WHERE message_id=NEW.result_message_id) ELSE last_note END
    WHERE task_id=NEW.task_id AND legacy_message_id=NEW.message_id;
  INSERT OR IGNORE INTO task_events(event_id,task_id,actor_id,action,from_status,to_status,note,evidence_ref,idempotency_key,detail_hash)
    SELECT lower(hex(randomblob(16))),NEW.task_id,m.recipient_id,'legacy-status',
      CASE OLD.status WHEN 'queued' THEN 'assigned' WHEN 'completed' THEN 'resolved' ELSE OLD.status END,
      CASE NEW.status WHEN 'queued' THEN 'assigned' WHEN 'completed' THEN 'resolved' ELSE NEW.status END,
      CASE WHEN NEW.result_message_id IS NOT NULL THEN (SELECT body FROM messages WHERE message_id=NEW.result_message_id) ELSE NULL END,
      CASE WHEN NEW.result_message_id IS NOT NULL THEN 'message:'||NEW.result_message_id ELSE NULL END,
      'legacy:state:'||NEW.task_id||':'||NEW.status,'legacy:state:'||NEW.task_id||':'||NEW.status
    FROM messages m WHERE m.message_id=NEW.message_id;
END;
