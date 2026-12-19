-- Bharti learns (19 Dec 2026): src/routes/bharti.ts, Admin -> Bharti -> To review.
--
-- Every 36 hours Claude reads the questions Bharti was asked since its last review (the ones
-- she could not answer, the thumbs down, and answers that were wrong or weak), checks the
-- website and the team's notes, and drafts the answer she should give. Each draft lands here
-- as 'proposed'. Nothing reaches Bharti until someone on the team approves it in Admin:
-- approving a 'new' draft adds a note to bharti_knowledge, a 'fix' changes the note it names,
-- an 'off' switches that note off. Rejected drafts stay here, so the next review does not
-- propose them again.
--
-- New table only, IF NOT EXISTS throughout: safe to run twice. Until it runs, Bharti works as
-- before and Admin -> Bharti -> To review shows this command:
--   npx wrangler d1 execute bharatai-production --remote --file=./migrations/0078_bharti_review.sql
-- then record it:
--   npx wrangler d1 execute bharatai-production --remote --command "INSERT OR IGNORE INTO d1_migrations (name) VALUES ('0078_bharti_review.sql')"

CREATE TABLE IF NOT EXISTS bharti_suggestions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL DEFAULT 'new',        -- new (a new note) | fix (change note knowledge_id) | off (switch that note off)
  knowledge_id INTEGER,                    -- the note a fix or off is for
  question TEXT NOT NULL,                  -- the question as people ask it
  answer TEXT NOT NULL DEFAULT '',         -- what Bharti should say; may hold [FILL: ...] where a fact is missing
  link TEXT,                               -- a page to point to
  reason TEXT,                             -- why: what went wrong in the chats
  sources TEXT,                            -- JSON array: where each fact in the answer was found
  message_ids TEXT,                        -- JSON array: the bharti_messages rows it answers
  needs_fact TEXT,                         -- what the team must fill in before approving
  run TEXT,                                -- the review that proposed it
  status TEXT NOT NULL DEFAULT 'proposed', -- proposed | approving | approved | rejected
  decided_by TEXT,
  decided_at DATETIME,
  decided_note TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_bharti_suggestions_status ON bharti_suggestions (status, id);
