-- 0075_subscribers.sql  (written 10 Dec 2026)
--
-- The updates list: email addresses given in the "Subscribe for the latest updates" band on
-- the home page (and the Hindi home page), for news of Delhi 2027 by email. The organiser,
-- 10 Dec 2026: "add subcripbe box and link it app".
--
-- Not a registration and not an enquiry: no name, no mobile, no pass. Nobody is emailed when
-- they join. Admin -> Delhi 2027 -> "Updates list" shows the list and downloads it.
-- An unsubscribe link in any of our emails also takes the address off (GET /unsubscribe).
-- The server is src/routes/subscribers.ts. Until this runs, joining answers "not open yet"
-- and Admin shows this command.
--
-- ip is kept only to slow down a bot (20 new addresses an hour from one connection); it is
-- never shown.
--
-- IF NOT EXISTS throughout: safe to run twice. Production (the ledger is behind, so not
-- `migrations apply`). Run these one at a time, pressing Enter after each:
--   npx wrangler d1 execute bharatai-production --remote --file=./migrations/0075_subscribers.sql
--   npx wrangler d1 execute bharatai-production --remote --command "INSERT OR IGNORE INTO d1_migrations (name) VALUES ('0075_subscribers.sql')"

CREATE TABLE IF NOT EXISTS subscribers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  source TEXT,
  ip TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  unsubscribed_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_subscribers_ip_created ON subscribers(ip, created_at);
