-- OAuth identity mapping for the existing Snail City communication D1.
-- GitHub user ID is verified by GitHub's authenticated /user endpoint; never from login form.
-- Mappings are administratively approved; login must never auto-create an agent.
CREATE TABLE IF NOT EXISTS oauth_agent_links (
  github_user_id TEXT PRIMARY KEY NOT NULL,
  agent_id TEXT NOT NULL UNIQUE REFERENCES agents(agent_id),
  enabled INTEGER NOT NULL DEFAULT 0 CHECK (enabled IN (0,1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_oauth_agent_links_agent_id ON oauth_agent_links(agent_id);
