-- AI Agent Summit 2027 masterclass seats (30 Nov 2026). A seat is a paid add-on to any summit
-- pass: Rs 4,999 + GST, 60 seats in each masterclass (SUMMIT_MASTERCLASSES in
-- src/routes/agent-summit.ts). One row a seat, one CCAvenue order a row: 'held' while the payment
-- is open (counts against the 60 for an hour), 'paid' once the money lands, 'replaced' when the
-- same person starts a new payment for the same masterclass. Safe to run twice.
CREATE TABLE IF NOT EXISTS summit_masterclass_seats (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id INTEGER NOT NULL DEFAULT 3,
  masterclass TEXT NOT NULL,
  attendee_id INTEGER NOT NULL,
  order_id TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'held',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  paid_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_summit_mc_class ON summit_masterclass_seats (event_id, masterclass, status);
CREATE INDEX IF NOT EXISTS idx_summit_mc_attendee ON summit_masterclass_seats (attendee_id);
