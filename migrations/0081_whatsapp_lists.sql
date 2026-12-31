-- WhatsApp lists and taps for each button (31 Dec 2026).
-- People the team keeps under a name, from an Excel sheet or pasted, and how many people
-- tapped each link of a send. The same as the AGBA app has (its migration 0078).
-- Server: src/routes/whatsapp-lists.ts. Screen: Admin -> WhatsApp -> Lists.
-- Safe to run twice (IF NOT EXISTS throughout). Nothing here touches another table.
--
--   npx wrangler d1 execute bharatai-production --remote --file=./migrations/0081_whatsapp_lists.sql

-- A list of people the team keeps: a file from Excel, or pasted numbers.
CREATE TABLE IF NOT EXISTS wa_lists (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name        TEXT    NOT NULL,
  source      TEXT    NOT NULL DEFAULT '',        -- where it came from, in the team's words
  created_by  TEXT    NOT NULL DEFAULT '',
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_wa_lists_name ON wa_lists(name COLLATE NOCASE);

-- One number once in a list. vals: { company, booth, amount, date, ... }, what a message's
-- blanks are filled from.
CREATE TABLE IF NOT EXISTS wa_list_people (
  list_id     INTEGER NOT NULL,
  wa_number   TEXT    NOT NULL,                   -- country code and digits: 919876543210
  name        TEXT    NOT NULL DEFAULT '',
  vals        TEXT    NOT NULL DEFAULT '{}',
  added_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (list_id, wa_number)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS idx_wa_list_people_number ON wa_list_people(wa_number);

-- The first tap on each link button of a message: 1 is the first link, 2 the second.
CREATE TABLE IF NOT EXISTS wa_taps (
  message_id  INTEGER NOT NULL,
  button      INTEGER NOT NULL,
  tapped_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (message_id, button)
) WITHOUT ROWID;
