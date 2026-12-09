-- 0074_floor_use.sql  (written 9 Dec 2026)
--
-- How the 3D floor (/delhi-floor) is used, as daily totals only: how many visits opened it,
-- on a phone or a computer, how many fell back to the 2D plan, how many booths were opened,
-- how many pressed Apply, searched, used the list. No name, no address, no device id,
-- nothing about the person: one row per day and per thing counted.
--
-- The organiser, 9 Dec 2026 ("go ahead take best call") on the SWOT of the 3D floor: count
-- what people do there, so the next changes follow real use. Shown only in Admin -> Delhi
-- booths ("3D floor use"), never on a public page.
--
-- Not app_settings: the App Settings form reads every row and saves back what it showed,
-- so a counter there would be rolled back whenever someone saves the settings.
--
-- The server is src/routes/delhi-booths.ts (POST /api/floor3d/use, GET
-- /api/admin/delhi-booths/floor-use). Until this table exists both do nothing.
--
-- Production (the ledger is behind, so run the file, not "migrations apply"):
--   npx wrangler d1 execute bharatai-production --remote --file=migrations/0074_floor_use.sql

CREATE TABLE IF NOT EXISTS floor_use (
  day TEXT NOT NULL,            -- India date, YYYY-MM-DD
  k   TEXT NOT NULL,            -- what was counted (open, phone, booth, apply, ...)
  n   INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, k)
);
