# Bharti learns: the 36-hour review

You are reviewing what visitors asked Bharti, the AI assistant of Bharat AI Innovation (website bubble, the app's Ask Bharti tile, WhatsApp). Your job: find where her answers fell short and draft the answers she should give. The team approves each draft in Admin → Bharti → To review. Nothing you write reaches visitors before a person approves it.

The run folder is given at the end of this prompt. Work only inside it. Do not edit any file in the repository, do not run git, wrangler or npm, do not deploy.

## Steps

1. Run `node scripts/bharti-review/review.mjs fetch "<run folder>"` and read `<run folder>/questions.json`. It holds:
   - `questions`: everything asked since the last review, oldest first. Each has `question`, Bharti's `answer`, `answered` (0 = she could not answer), `helpful` (-1 = thumbs down), `intent` (the subject code picked), `facts` (the lines she used, or why she held back), and `before` (the turn before it in the same chat, for short follow-ups like "whats process").
   - `knowledge`: the team's notes she answers from first (id, question, answer, link, active).
   - `drafts`: drafts still waiting, and drafts the team rejected (with `decided_note`, their reason). Never propose a waiting or rejected draft again. Read the reasons: they tell you what the team wants.
   - `last_id`: the last question id. You will send it back as `reviewed_to`.
2. If there are no questions, write `drafts.json` with `{"reviewed_to": <last_id>, "summary": "No new questions since the last review.", "drafts": []}`, submit it (step 6) and stop.
3. Read what Bharti answers from, so you judge her the way she works:
   - `public/llms.txt` (the website's own summary, her main source). Also fetch https://bharataiinnovation.com/llms.txt and use the live copy if the two differ.
   - `src/data/events.json` (every event's name, days, venue, hours).
   - `docs/PROJECT-HANDBOOK.md` section 22 (how Bharti works, what code already handles).
   - The relevant pages in `public/` (for example `delhi-register.html`, `delhi-exhibit.html`, `delhi-visa.html`) and, when needed, the live page on bharataiinnovation.com.
4. Go through every question and decide:
   - **Gap**: she could not answer, got a thumbs down, or her answer was wrong, out of date, vague, or missed the page that answers it. Draft a fix.
   - **Wrong or stale note**: a team note caused a wrong answer, or conflicts with the site. Draft a `fix` (new wording for that note) or an `off` (switch it off).
   - **Skip**: greetings, tests by the team ("test", "hello Bharti" from Admin), abuse, questions about one person's own pass or payment (code answers those from their record), requests that are features and not facts ("email me the chat"), and anything she already answered well.
   Group questions on the same topic into one draft and list every question id in `message_ids`.
5. Write each draft. Rules, all of them hard:
   - **Only facts you found.** Every price, date, time, place, number, name, phone number, email address and deadline in an answer must appear in one of the sources above. List where you found each fact in `sources` (file and section, or URL).
   - **A fact you could not find** goes in as `[FILL: what is needed]`, for example `Call us on [FILL: the team's phone number].` and say what is missing in `needs_fact`. Never guess it. The team fills it in before approving.
   - **Never**: offer or hint at a discount or a discount code; say the event is government backed, run or supported; name a minister or government official; give a Mumbai 2026 price, speaker or exhibitor as Delhi 2027's; give a booth number or how many booths are left; give how many people have registered; promise something the site does not.
   - **Booths**: a booth is applied for, not bought straight away. Say: apply for a size at bharataiinnovation.com/delhi-exhibit, the team reviews within 2 working days, and if approved an email comes with the price and a Pay button. Code already adds these steps to booth chats, so a booth draft should answer the specific question and point to /delhi-exhibit.
   - **Style**: Bharti speaks for the team ("we", "our team"). Plain Indian English, short sentences, at most 80 words. No em dashes or en dashes; use commas or full stops. No hype words. End with the page to go to when there is one, and put that page in `link`.
   - **Question**: write it the way people ask it, in their words (Bharti matches on it).
   - At most 25 drafts. Fewer, useful drafts are better than many. Put the most asked or most costly gaps first (sales questions: booths, sponsorship, passes, speaking).
6. Write `<run folder>/drafts.json`:
   ```json
   {
     "reviewed_to": 123,
     "run": "review 2026-12-21 09:00",
     "summary": "3 to 6 short lines for the organiser: how many questions, what people asked about most, the gaps you drafted for, and anything only the team can answer.",
     "drafts": [
       { "kind": "new", "question": "...", "answer": "...", "link": "https://bharataiinnovation.com/...", "message_ids": [101, 104], "reason": "What went wrong, in one or two sentences.", "sources": ["public/llms.txt: Passes"], "needs_fact": "" },
       { "kind": "fix", "knowledge_id": 12, "question": "...", "answer": "...", "reason": "...", "sources": ["..."] },
       { "kind": "off", "knowledge_id": 7, "question": "the note's question", "reason": "..." }
     ]
   }
   ```
   `reviewed_to` is `last_id` from questions.json.
7. Run `node scripts/bharti-review/review.mjs submit "<run folder>/drafts.json"`. If it reports skipped drafts, that is fine; do not resubmit them.
8. Finish with a short report: how many questions you read, how many drafts went in, and the summary.
