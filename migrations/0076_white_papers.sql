-- 0076: the Mumbai 2026 white papers (11 Dec 2026), given out on /white-papers.
--
-- Eight panel discussions from Bharat AI Innovation 2026 became eight white papers.
-- Anyone may read about them on /white-papers; the PDF itself is given for a short
-- form (name, email, mobile, who they are, organisation). One form opens every paper
-- that is switched on (Admin -> Delhi 2027 -> White papers). The files are in the
-- uploads bucket under white-papers/<slug>.pdf, never in the public repository, and
-- the worker hands one out only on a signed link (routes/white-papers.ts).
--
-- paper_requests: one row per email address. A later form fills in what was empty and
-- never wipes a detail given earlier; a "yes" to updates is never undone by a later
-- form. ref and first_paper are where the person first came from (a QR code in a PDF,
-- a speaker's share link, a LinkedIn post) and the paper they first asked for.
--
-- paper_events: one row per act: 'ask' (the form was sent), 'open' (a PDF opened
-- through a signed link) or 'watch' (a recording link from the email). The same act
-- by the same person within half an hour is one row.
--
-- A row here is never a registration: no pass, nothing in the directory, nothing on
-- the Inquiries desk. attendee_id is set when the address belongs to someone on the
-- attendees table, for the admin to join on, nothing more.
--
-- Additive only, IF NOT EXISTS throughout: running this file twice changes nothing.
CREATE TABLE IF NOT EXISTS paper_requests (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  email             TEXT    NOT NULL UNIQUE,          -- lower-case
  name              TEXT,
  mobile            TEXT,
  company           TEXT,
  job_title         TEXT,
  city              TEXT,
  industry          TEXT,
  who               TEXT,                             -- professional | student | faculty | government
  attendee_id       INTEGER,
  ref               TEXT,                             -- first touch: pdf-<slug>, a share code, utm source
  first_paper       TEXT,                             -- the slug they first asked for, if any
  marketing_consent INTEGER NOT NULL DEFAULT 0,
  opens             INTEGER NOT NULL DEFAULT 0,
  last_open_at      TEXT,
  last_paper        TEXT,
  email_sent_at     TEXT,
  email_error       TEXT,
  ip                TEXT,
  created_at        TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at        TEXT    NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_paper_requests_ip ON paper_requests(ip, created_at);
CREATE INDEX IF NOT EXISTS idx_paper_requests_created ON paper_requests(created_at);

CREATE TABLE IF NOT EXISTS paper_events (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  request_id  INTEGER,                                -- paper_requests.id
  kind        TEXT    NOT NULL,                       -- ask | open | watch
  paper       TEXT,                                   -- the paper's slug
  source      TEXT,                                   -- site | email
  ref         TEXT,
  ip          TEXT,
  created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_paper_events_request ON paper_events(request_id, kind);
CREATE INDEX IF NOT EXISTS idx_paper_events_paper ON paper_events(paper, kind);
CREATE INDEX IF NOT EXISTS idx_paper_events_ip ON paper_events(ip, created_at);

-- Which papers are on the website. Nothing is switched on here: the team does that in
-- Admin -> Delhi 2027 -> White papers, one paper at a time, once its PDF is uploaded and
-- cleared (three quote government officials, who approve first).
INSERT OR IGNORE INTO app_settings (key, value) VALUES ('white_papers_live', '');
