-- WhatsApp inbox for a team (24 Dec 2026): who looks after a chat, notes only the team
-- sees, labels, done or not, the files people send us, a send set for later, and the
-- people Meta held back being tried again by itself.
-- Server: src/routes/whatsapp-desk.ts and whatsapp.ts. Screen: Admin -> WhatsApp.
-- New tables only, safe to run twice. Without them the old screen works as before.
--
--   npx wrangler d1 execute bharatai-production --remote --file=./migrations/0079_whatsapp_inbox.sql
--   npx wrangler d1 execute bharatai-production --remote --command "INSERT OR IGNORE INTO d1_migrations (name) VALUES ('0079_whatsapp_inbox.sql')"

-- One row per chat the team has done something with, or that came from an ad.
CREATE TABLE IF NOT EXISTS wa_chats (
  wa_number    TEXT PRIMARY KEY,
  assigned_to  TEXT    NOT NULL DEFAULT '',        -- the team member's name; '' = nobody
  state        TEXT    NOT NULL DEFAULT 'open',    -- open | closed (a new message opens it again)
  labels       TEXT    NOT NULL DEFAULT '[]',      -- a JSON list of short words
  ad           TEXT,                               -- the Facebook or Instagram ad they came from (JSON)
  updated_by   TEXT    NOT NULL DEFAULT '',
  updated_at   DATETIME
);
CREATE INDEX IF NOT EXISTS idx_wa_chats_assigned ON wa_chats(assigned_to);

-- Notes the team writes on a chat. Never sent to the person.
CREATE TABLE IF NOT EXISTS wa_notes (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  wa_number   TEXT    NOT NULL,
  body        TEXT    NOT NULL,
  created_by  TEXT    NOT NULL DEFAULT '',
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_wa_notes_number ON wa_notes(wa_number, id);

-- A file someone sent us. Kept in the uploads bucket under whatsapp-in/, which the public
-- /api/uploads route refuses: only the signed-in team can open it.
CREATE TABLE IF NOT EXISTS wa_media (
  message_id  INTEGER PRIMARY KEY,                 -- wa_messages.id
  media_id    TEXT    NOT NULL,                    -- Meta's id for the file
  mime        TEXT    NOT NULL DEFAULT '',
  filename    TEXT    NOT NULL DEFAULT '',
  r2_key      TEXT,
  bytes       INTEGER NOT NULL DEFAULT 0,
  state       TEXT    NOT NULL DEFAULT 'waiting',  -- waiting | saved | failed
  tries       INTEGER NOT NULL DEFAULT 0,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME
);
CREATE INDEX IF NOT EXISTS idx_wa_media_state ON wa_media(state, message_id);

-- When a send set for later starts (UTC). Its wa_batches row says 'scheduled' until then.
CREATE TABLE IF NOT EXISTS wa_schedules (
  batch_id    INTEGER PRIMARY KEY,
  send_at     DATETIME NOT NULL,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_wa_schedules_at ON wa_schedules(send_at);

-- How often one message was tried again by itself after Meta held it back.
CREATE TABLE IF NOT EXISTS wa_retries (
  message_id  INTEGER PRIMARY KEY,
  tries       INTEGER NOT NULL DEFAULT 0,
  updated_at  DATETIME
);
