-- Bharti, the virtual assistant (15 Dec 2026): src/routes/bharti.ts, Admin -> Bharti.
--
-- bharti_messages: one row per question and its answer, on the website, in the app or on
-- WhatsApp, and one per "Talk to our team" (intent 'lead', with the enquiry it filed).
-- Emails and mobile numbers typed into a question are masked before it is kept; the
-- connection is kept only as a salted hash, for the hourly limit.
-- bharti_knowledge: the team's own notes, which Bharti answers from before anything else.
--
-- New tables only, IF NOT EXISTS throughout: safe to run twice. Until it runs, Bharti still
-- answers and keeps nothing, and Admin -> Bharti shows this command:
--   npx wrangler d1 execute bharatai-production --remote --file=./migrations/0077_bharti.sql
-- then record it:
--   npx wrangler d1 execute bharatai-production --remote --command "INSERT OR IGNORE INTO d1_migrations (name) VALUES ('0077_bharti.sql')"

CREATE TABLE IF NOT EXISTS bharti_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  chat TEXT NOT NULL,                     -- BH-XXXXXX, one conversation
  surface TEXT NOT NULL DEFAULT 'site',   -- site | app | whatsapp | try (Admin's test box)
  page TEXT,                              -- the path it was asked on
  attendee_id INTEGER,                    -- signed in to the app, or NULL
  wa_number TEXT,                         -- once the chat carried on to WhatsApp
  question TEXT NOT NULL,
  answer TEXT,
  answered INTEGER NOT NULL DEFAULT 0,    -- 1 = from what Bharti knows, 0 = it did not know
  intent TEXT,                            -- booth | sponsor | pass | speak | buyer | gov | travel | fulfil | human | info | lead
  facts TEXT,                             -- JSON: the lines it used, or why it did not answer
  helpful INTEGER,                        -- 1 thumbs up, -1 thumbs down
  inquiry_id INTEGER,                     -- the enquiry "Talk to our team" filed
  ip_hash TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_bharti_messages_chat ON bharti_messages (chat, id);
CREATE INDEX IF NOT EXISTS idx_bharti_messages_created ON bharti_messages (created_at);
CREATE INDEX IF NOT EXISTS idx_bharti_messages_ip ON bharti_messages (ip_hash, created_at);
CREATE INDEX IF NOT EXISTS idx_bharti_messages_wa ON bharti_messages (wa_number, id);

CREATE TABLE IF NOT EXISTS bharti_knowledge (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  question TEXT NOT NULL,                 -- what people ask, in their words
  answer TEXT NOT NULL,                   -- what Bharti should say
  link TEXT,                              -- a page to point to
  active INTEGER NOT NULL DEFAULT 1,
  from_message INTEGER,                   -- the unanswered question it was written for
  updated_by TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
