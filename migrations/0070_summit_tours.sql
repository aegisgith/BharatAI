-- AI Agent Summit 2027: staff-led walks of the showcase floor (29 Nov 2026).
-- The team sets walks on Admin -> AI Agent Summit -> Tours; Delegate, VIP and confirmed
-- Buyer and Investor pass holders book one at /ai-agent-summit/tours (one walk a person).
-- Safe to run twice. Apply: npx wrangler d1 execute bharatai-production --remote --file=migrations/0070_summit_tours.sql
CREATE TABLE IF NOT EXISTS summit_tours (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  theme TEXT NOT NULL,
  starts_at TEXT NOT NULL,                 -- 'HH:MM' IST on 16 April 2027
  minutes INTEGER NOT NULL DEFAULT 45,
  capacity INTEGER NOT NULL DEFAULT 12,
  meet_at TEXT NOT NULL DEFAULT '',
  guide TEXT NOT NULL DEFAULT '',
  open INTEGER NOT NULL DEFAULT 1,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS summit_tour_bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tour_id INTEGER NOT NULL,
  attendee_id INTEGER NOT NULL UNIQUE,     -- one walk a person
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_summit_tour_bookings_tour ON summit_tour_bookings (tour_id);
