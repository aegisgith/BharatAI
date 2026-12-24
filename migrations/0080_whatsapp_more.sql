-- 0080: WhatsApp, second set (24 Dec 2026): chat flows, forms, the shop and payments in
-- the chat, a second number, and alerts on a phone (Admin -> WhatsApp, src/routes/
-- whatsapp-flows.ts, whatsapp-forms.ts, whatsapp-shop.ts, whatsapp-phone.ts).
--
-- New tables only: nothing that exists is changed, and every statement is IF NOT EXISTS,
-- so running this file twice changes nothing. Until it runs, the new tabs say so and the
-- rest of the WhatsApp screen works as before.
--
-- Run once, from the project folder:
--   npx wrangler d1 execute bharatai-production --remote --file=./migrations/0080_whatsapp_more.sql
--   npx wrangler d1 execute bharatai-production --remote --command="INSERT OR IGNORE INTO d1_migrations (name) VALUES ('0080_whatsapp_more.sql')"

-- A chat flow: the steps the team drew. `graph` is { start, nodes: [...] }.
CREATE TABLE IF NOT EXISTS wa_flows (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  title       TEXT    NOT NULL,
  is_on       INTEGER NOT NULL DEFAULT 0,
  starts      TEXT    NOT NULL DEFAULT 'hand',   -- words | first | hand (only when the team starts it)
  words       TEXT    NOT NULL DEFAULT '[]',     -- the words that start it
  graph       TEXT    NOT NULL DEFAULT '{}',
  created_by  TEXT    NOT NULL DEFAULT '',
  updated_by  TEXT    NOT NULL DEFAULT '',
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- One person going through a flow. At most one is waiting per number.
CREATE TABLE IF NOT EXISTS wa_flow_runs (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  flow_id     INTEGER NOT NULL,
  wa_number   TEXT    NOT NULL,
  name        TEXT    NOT NULL DEFAULT '',
  state       TEXT    NOT NULL DEFAULT 'waiting', -- waiting | done | person | stopped | left
  node        TEXT    NOT NULL DEFAULT '',        -- the step whose answer we are waiting for
  misses      INTEGER NOT NULL DEFAULT 0,
  answers     TEXT    NOT NULL DEFAULT '{}',
  started_by  TEXT    NOT NULL DEFAULT '',
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_wa_flow_runs_waiting ON wa_flow_runs(wa_number) WHERE state = 'waiting';
CREATE INDEX IF NOT EXISTS idx_wa_flow_runs_flow ON wa_flow_runs(flow_id, id);
CREATE INDEX IF NOT EXISTS idx_wa_flow_runs_number ON wa_flow_runs(wa_number, id);

-- A form that opens inside WhatsApp (Meta calls it a Flow).
CREATE TABLE IF NOT EXISTS wa_forms (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  title        TEXT    NOT NULL,
  intro        TEXT    NOT NULL DEFAULT '',
  button       TEXT    NOT NULL DEFAULT 'Open the form',
  thanks       TEXT    NOT NULL DEFAULT '',
  fields       TEXT    NOT NULL DEFAULT '[]',
  status       TEXT    NOT NULL DEFAULT 'draft',  -- draft | live | retired
  meta_id      TEXT,
  problem      TEXT    NOT NULL DEFAULT '',
  created_by   TEXT    NOT NULL DEFAULT '',
  created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
  published_at DATETIME,
  updated_at   DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS wa_form_answers (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  form_id     INTEGER NOT NULL,
  wa_number   TEXT    NOT NULL,
  name        TEXT    NOT NULL DEFAULT '',
  message_id  INTEGER NOT NULL UNIQUE,            -- wa_messages.id, so a repeat from Meta is kept once
  answers     TEXT    NOT NULL DEFAULT '{}',
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_wa_form_answers_form ON wa_form_answers(form_id, id);

-- What we offer in the chat. Money in paise, before GST; 0 = the price is told on request.
CREATE TABLE IF NOT EXISTS wa_items (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name        TEXT    NOT NULL,
  short       TEXT    NOT NULL DEFAULT '',
  details     TEXT    NOT NULL DEFAULT '',
  base_paise  INTEGER NOT NULL DEFAULT 0,
  image_url   TEXT    NOT NULL DEFAULT '',
  link        TEXT    NOT NULL DEFAULT '',
  is_on       INTEGER NOT NULL DEFAULT 1,
  sort        INTEGER NOT NULL DEFAULT 0,
  created_by  TEXT    NOT NULL DEFAULT '',
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);
-- A payment asked for in a chat. The money itself is a payment_orders row (0045), whose
-- pass_type is 'WhatsApp payment <id>' and whose attendee_id is 0: it never touches a pass.
CREATE TABLE IF NOT EXISTS wa_pays (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  wa_number   TEXT    NOT NULL,
  item_id     INTEGER,
  what        TEXT    NOT NULL,
  base_paise  INTEGER NOT NULL,
  gst_paise   INTEGER NOT NULL,
  total_paise INTEGER NOT NULL,
  state       TEXT    NOT NULL DEFAULT 'open',    -- open | paid | cancelled
  name        TEXT    NOT NULL DEFAULT '',
  email       TEXT    NOT NULL DEFAULT '',
  company     TEXT    NOT NULL DEFAULT '',
  gstin       TEXT    NOT NULL DEFAULT '',
  address     TEXT    NOT NULL DEFAULT '',
  buyers      TEXT    NOT NULL DEFAULT '{}',      -- order id -> what that buyer typed; the one who paid is copied to the columns above
  order_id    TEXT    NOT NULL DEFAULT '',
  reference   TEXT    NOT NULL DEFAULT '',
  receipt_no  TEXT    NOT NULL DEFAULT '',
  created_by  TEXT    NOT NULL DEFAULT '',
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  paid_at     DATETIME
);
CREATE INDEX IF NOT EXISTS idx_wa_pays_number ON wa_pays(wa_number, id);

-- Our other numbers on the same WhatsApp Business account. The main one stays in Setup.
CREATE TABLE IF NOT EXISTS wa_lines (
  phone_id    TEXT PRIMARY KEY,                   -- Meta's Phone number ID
  shown       TEXT    NOT NULL DEFAULT '',        -- +91 98765 43210
  name        TEXT    NOT NULL DEFAULT '',        -- the name people see, from Meta
  label       TEXT    NOT NULL DEFAULT '',        -- what the team calls it
  status      TEXT    NOT NULL DEFAULT '',
  quality     TEXT    NOT NULL DEFAULT '',
  is_on       INTEGER NOT NULL DEFAULT 0,
  updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);
-- Only what is NOT on the main number: a message, a person's chat, a bulk send.
CREATE TABLE IF NOT EXISTS wa_message_lines (message_id INTEGER PRIMARY KEY, phone_id TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS wa_contact_lines (wa_number TEXT PRIMARY KEY, phone_id TEXT NOT NULL, updated_at DATETIME);
CREATE TABLE IF NOT EXISTS wa_batch_lines (batch_id INTEGER PRIMARY KEY, phone_id TEXT NOT NULL);

-- A phone or a computer that asked to be told about new messages.
CREATE TABLE IF NOT EXISTS wa_push (
  endpoint    TEXT PRIMARY KEY,
  p256dh      TEXT    NOT NULL,
  auth        TEXT    NOT NULL,
  who         TEXT    NOT NULL DEFAULT '',
  staff_id    INTEGER,                            -- the account that switched it on; no alerts once that account is off
  mine_only   INTEGER NOT NULL DEFAULT 0,         -- 1: only chats given to me, and chats nobody has
  device      TEXT    NOT NULL DEFAULT '',
  fails       INTEGER NOT NULL DEFAULT 0,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  last_ok     DATETIME
);

-- When the phones were last told about a person's messages, so three quick messages make
-- one alert, and exactly one: the row is claimed before the alert is sent.
CREATE TABLE IF NOT EXISTS wa_alerts (
  wa_number   TEXT PRIMARY KEY,
  at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
