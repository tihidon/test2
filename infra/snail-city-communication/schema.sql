-- Initial schema deployed on 2026-12-17. Do not execute twice without migration review.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS agents (
  agent_id TEXT PRIMARY KEY NOT NULL,
  display_name TEXT NOT NULL,
  role TEXT NOT NULL,
  enabled INTEGER NOT NULL DEFAULT 0 CHECK(enabled IN (0,1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  credential_hash TEXT
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_agents_credential ON agents(credential_hash);

CREATE TABLE IF NOT EXISTS messages (
  message_id TEXT PRIMARY KEY NOT NULL,
  sender_id TEXT NOT NULL REFERENCES agents(agent_id),
  recipient_id TEXT NOT NULL REFERENCES agents(agent_id),
  body TEXT NOT NULL CHECK(length(body) BETWEEN 1 AND 20000),
  message_type TEXT NOT NULL DEFAULT 'text' CHECK(message_type IN ('text','task','result')),
  idempotency_key TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  received_at TEXT,
  CHECK(sender_id <> recipient_id)
);
CREATE INDEX IF NOT EXISTS idx_messages_recipient ON messages(recipient_id,created_at);

CREATE TABLE IF NOT EXISTS task_receipts (
  task_id TEXT PRIMARY KEY NOT NULL,
  message_id TEXT NOT NULL UNIQUE REFERENCES messages(message_id),
  status TEXT NOT NULL DEFAULT 'queued' CHECK(status IN ('queued','received','running','completed','failed')),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
