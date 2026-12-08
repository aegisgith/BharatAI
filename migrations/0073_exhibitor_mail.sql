-- 0073_exhibitor_mail.sql  (written 8 Dec 2026)
--
-- Exhibitors and partners email attendees from their dashboard (Email attendees).
-- The organiser, 8 Dec 2026: IDFC FIRST Bank and the other exhibitors should reach the
-- attendees "in their account", "we can limit no of emails they can send", "we should
-- provide interface where they can send emails to selected contacts".
--
-- The exhibitor picks people by name, job title, company, sector and city. It never sees
-- an email address or a mobile number: we send the email from register@ with the writer's
-- name on it ("Priya Menon from IDFC FIRST Bank via Bharat AI Innovation") and Reply-To an
-- address the writer picks (its own, or another confirmed with a code: exh_mail_reply), so
-- an address reaches the exhibitor only when the attendee chooses to reply. A company's
-- emails go out at most 20 a day (app_settings exh_mail_day), it has a limit for the
-- edition (exh_mail_limit, or exh_mail_limit:<company key> for one company), each attendee
-- gets at most a few such emails a week, and the organisers read each email before it
-- goes (Admin -> Exhibitor emails) unless they switch that off.
-- The server is src/routes/exhibitor-mail.ts.
--
-- exhibitor_id below is the company key: the lowest exhibitors.id of the rows with the
-- same company name in that event (IDFC FIRST Bank has ten rows, one limit).
--
-- Until it runs, the dashboard tab and the Admin screen say the feature is not switched on
-- yet, and nothing else changes.
--
-- Run it ONCE:
--   npx wrangler d1 execute bharatai-production --remote --file=./migrations/0073_exhibitor_mail.sql
-- then record it (the migrations ledger stops at 0043, see the handbook, section 3):
--   npx wrangler d1 execute bharatai-production --remote --command "INSERT OR IGNORE INTO d1_migrations (name) VALUES ('0073_exhibitor_mail.sql')"

-- One email an exhibitor wrote.
CREATE TABLE IF NOT EXISTS exh_mail (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id      INTEGER NOT NULL,
  exhibitor_id  INTEGER NOT NULL,              -- the company key
  company       TEXT    NOT NULL,
  sent_by       TEXT    NOT NULL,              -- the dashboard account that wrote it
  reply_to      TEXT    NOT NULL DEFAULT '',   -- Reply-To: sent_by, or an address in exh_mail_reply
  sign_name     TEXT    NOT NULL DEFAULT '',
  sign_title    TEXT    NOT NULL DEFAULT '',
  subject       TEXT    NOT NULL,
  body          TEXT    NOT NULL,
  link_url      TEXT    NOT NULL DEFAULT '',
  link_label    TEXT    NOT NULL DEFAULT '',
  status        TEXT    NOT NULL DEFAULT 'review', -- review | sending | sent | rejected | cancelled
  review_note   TEXT    NOT NULL DEFAULT '',
  reviewed_by   TEXT    NOT NULL DEFAULT '',
  reviewed_at   TEXT,
  total         INTEGER NOT NULL DEFAULT 0,
  created_at    TEXT    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  finished_at   TEXT
);
CREATE INDEX IF NOT EXISTS idx_exh_mail_company ON exh_mail(event_id, exhibitor_id, id);
CREATE INDEX IF NOT EXISTS idx_exh_mail_status ON exh_mail(status, id);

-- One person an email goes to.
CREATE TABLE IF NOT EXISTS exh_mail_to (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  mail_id       INTEGER NOT NULL,
  event_id      INTEGER NOT NULL,
  exhibitor_id  INTEGER NOT NULL,              -- the company key, as on exh_mail
  attendee_id   INTEGER NOT NULL,
  status        TEXT    NOT NULL DEFAULT 'queued', -- queued | sending | sent | skipped | failed | cancelled
  reason        TEXT    NOT NULL DEFAULT '',
  sent_at       TEXT,
  UNIQUE (mail_id, attendee_id)
);
CREATE INDEX IF NOT EXISTS idx_exh_mail_to_queue ON exh_mail_to(status, mail_id, id);
CREATE INDEX IF NOT EXISTS idx_exh_mail_to_person ON exh_mail_to(attendee_id, status, sent_at);
CREATE INDEX IF NOT EXISTS idx_exh_mail_to_company ON exh_mail_to(event_id, exhibitor_id, status);
CREATE INDEX IF NOT EXISTS idx_exh_mail_to_day ON exh_mail_to(exhibitor_id, status, sent_at);

-- "Stop emails from this company" (exhibitor_id = the company key) and "Stop all
-- exhibitor emails" (exhibitor_id = 0), from the links in every such email.
CREATE TABLE IF NOT EXISTS exh_mail_stop (
  attendee_id   INTEGER NOT NULL,
  exhibitor_id  INTEGER NOT NULL,
  created_at    TEXT    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (attendee_id, exhibitor_id)
);

-- Other addresses a company may have replies sent to. Each is confirmed with a 6-digit
-- code emailed to it (code_hash is an HMAC, never the code); the dashboard account's own
-- address needs no row. codes_day / codes_today count the codes asked for in a day.
CREATE TABLE IF NOT EXISTS exh_mail_reply (
  exhibitor_id  INTEGER NOT NULL,              -- the company key
  email         TEXT    NOT NULL,              -- lower case
  code_hash     TEXT    NOT NULL DEFAULT '',
  code_sent_at  TEXT,
  code_tries    INTEGER NOT NULL DEFAULT 0,
  codes_day     TEXT    NOT NULL DEFAULT '',   -- date in India, YYYY-MM-DD
  codes_today   INTEGER NOT NULL DEFAULT 0,
  verified_at   TEXT,
  added_by      TEXT    NOT NULL DEFAULT '',
  created_at    TEXT    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (exhibitor_id, email)
);
