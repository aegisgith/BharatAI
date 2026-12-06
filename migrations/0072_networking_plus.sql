-- Networking, groups 2 to 4 (6 Dec 2026; src/routes/networking-plus.ts). Three new tables,
-- nothing changed in an old one, safe to run twice. Until this runs the app works as before:
-- "Interested", block and report answer "being switched on" and nothing else is touched.
--
--   npx wrangler d1 execute bharatai-production --remote --file=./migrations/0072_networking_plus.sql
--   npx wrangler d1 execute bharatai-production --remote --command "INSERT OR IGNORE INTO d1_migrations (name) VALUES ('0072_networking_plus.sql')"

-- "Interested": a private tap. Nobody is told, until both have tapped each other; then the
-- two are connected and both are emailed.
CREATE TABLE IF NOT EXISTS net_interest (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id INTEGER NOT NULL,
  from_id INTEGER NOT NULL,
  to_id INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (from_id, to_id)
);
CREATE INDEX IF NOT EXISTS idx_net_interest_to ON net_interest (to_id);

-- Block: the two never see each other in the directory again, and neither can ask, message,
-- meet or scan the other. The blocked person is not told.
CREATE TABLE IF NOT EXISTS net_blocks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  blocker_id INTEGER NOT NULL,
  blocked_id INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (blocker_id, blocked_id)
);
CREATE INDEX IF NOT EXISTS idx_net_blocks_blocked ON net_blocks (blocked_id);

-- Report: goes to the team (an email and Admin -> Analytics), who look and mark it done.
CREATE TABLE IF NOT EXISTS net_reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id INTEGER NOT NULL,
  reporter_id INTEGER NOT NULL,
  reported_id INTEGER NOT NULL,
  reason TEXT NOT NULL DEFAULT '',
  detail TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'open',
  handled_by TEXT NOT NULL DEFAULT '',
  handled_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_net_reports_status ON net_reports (event_id, status);
