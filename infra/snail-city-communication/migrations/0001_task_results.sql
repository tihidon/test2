-- Apply ONCE to the already deployed D1 schema. Check PRAGMA table_info before applying.
-- Result linkage belongs only to the communication transport, not to SC-DEC-01.
ALTER TABLE task_receipts ADD COLUMN result_message_id TEXT REFERENCES messages(message_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_task_result_message ON task_receipts(result_message_id);
