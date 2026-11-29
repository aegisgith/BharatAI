-- 0068: AI Agent Summit 2027, the updates list (27 Nov 2026).
-- The organiser said "go ahead" to the benchmark's suggestions; one of them is a short sign-up for
-- people who are not ready to register or apply: "be first to see the accepted companies, and the
-- running order when it is ready". One row per email address:
--   role        who they are: 'company' (has an agent), 'buyer', 'investor', 'attendee', 'press'
--   whatsapp    a mobile number, only when they ticked that updates may come on WhatsApp
--   page        the page the form was on
-- Nothing is sent from this table yet: Admin -> AI Agent Summit -> Updates list shows the counts
-- and downloads the list. Route: POST /api/agent-summit/updates (src/routes/agent-summit.ts).
-- Until this runs, that route answers 503 with a friendly line and the admin tab shows this command.
--
-- IF NOT EXISTS throughout: safe to run twice. Additive only: no existing table is touched.

CREATE TABLE IF NOT EXISTS summit_updates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'attendee',
  company TEXT NOT NULL DEFAULT '',
  whatsapp TEXT NOT NULL DEFAULT '',
  page TEXT NOT NULL DEFAULT '',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  unsubscribed_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_summit_updates_role ON summit_updates (role, created_at);
