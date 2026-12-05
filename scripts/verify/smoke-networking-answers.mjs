// Built-worker checks of answering networking requests (6 Dec 2026), on real SQLite (sql.js)
// with the production schema:
//  - a meeting request email answers in one tap: /meet/<token> shows the request and changes
//    nothing; its buttons accept or decline; a forged or stale link does nothing; a clash is
//    refused; a meeting turned round by a new time cannot be answered from the old email;
//  - GET /api/attendees/:id/waiting lists what waits for this person's answer, and the unread
//    count (the red dot) counts it too;
//  - the "still waiting" email: one per person, listing everything with one-tap links, only for
//    an event still to come, never to someone unsubscribed, never twice for the same request,
//    and the two-day meeting nudge does not repeat what it listed;
//  - every answer is recorded, and Admin, Analytics reads how networking is going;
//  - goals ticked on a registration form are saved, and never overwrite chosen ones.
// Run after `npm run build`:  node scripts/verify/smoke-networking-answers.mjs
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { sessionCookie } from './pay-db.mjs';
const require = createRequire(import.meta.url);
const initSqlJs = require('sql.js');
const worker = (await import(new URL('../../dist/_worker.js?' + Date.now(), import.meta.url).href)).default;

const SQL = await initSqlJs();
const db = new SQL.Database();
db.exec(readFileSync(new URL('./prod-schema.sql', import.meta.url), 'utf8'));
const clean = (a) => a.map(v => (v === undefined ? null : typeof v === 'boolean' ? Number(v) : v));
const rows = (sql, args) => { const st = db.prepare(sql); st.bind(args); const out = []; while (st.step()) out.push(st.getAsObject()); st.free(); return out; };
const D1 = {
  prepare(sql) {
    let args = [];
    const s = {
      bind(...a) { args = clean(a); return s; },
      async first() { return rows(sql, args)[0] || null; },
      async all() { return { results: rows(sql, args) }; },
      async run() { db.run(sql, args); return { meta: { last_row_id: db.exec('SELECT last_insert_rowid()')[0].values[0][0], changes: db.getRowsModified() } }; },
      _rows() { return rows(sql, args); },
    };
    return s;
  },
  async batch(list) { return list.map(s => ({ results: s._rows(), meta: {} })); },
  async exec(sql) { db.exec(sql); return { count: 1 }; },
};
const sent = [];
globalThis.fetch = async (url, init) => {
  if (String(url).includes('elasticemail')) { try { const b = JSON.parse(init.body); sent.push({ to: b.Recipients.To[0], subject: b.Content.Subject, html: b.Content.Body[0].Content }); } catch {} }
  return new Response(JSON.stringify({ success: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
};
const SESSION = 'smoke-session';
const env = new Proxy({ ADMIN_SECRET: 'smoke-admin', SESSION_SECRET: SESSION, ELASTIC_EMAIL_API_KEY: 'smoke-key', DB: D1 }, { get: (t, k) => (k in t ? t[k] : undefined) });
const waits = [];
const ctx = { waitUntil(p) { waits.push(p); }, passThroughOnException() {} };
const settled = async () => { await Promise.allSettled(waits.splice(0)); };
const hit = async (method, path, body, headers = {}) => {
  const req = new Request('https://bharataiinnovation.com' + path, { method, headers: { 'Content-Type': 'application/json', ...headers }, body: body === undefined ? undefined : JSON.stringify(body) });
  const res = await worker.fetch(req, env, ctx);
  const text = await res.text(); let json = null; try { json = JSON.parse(text); } catch {}
  await settled();
  return { status: res.status, text, json };
};
const as = (id) => ({ Cookie: sessionCookie(SESSION, id) });
const ADMIN = { Authorization: 'Bearer smoke-admin' };
const q = (sql, ...a) => rows(sql, clean(a));
let fails = 0;
const check = (n, ok, d) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  <- ' + String(d).slice(0, 600))); if (!ok) fails++; };

db.run("INSERT INTO events (id, title, start_date, end_date) VALUES (1, 'Bharat AI Innovation 2026', '2026-11-20', '2026-11-21')");
db.run("INSERT INTO events (id, title, start_date, end_date) VALUES (2, 'Bharat AI Innovation Delhi 2027', '2027-07-28', '2027-07-29')");
const person = (id, name, ev = 2, extra = {}) => {
  const row = { id, event_id: ev, name, email: 'p' + id + '@example.com', mobile: '98300' + String(id).padStart(5, '0'), company: 'Co ' + id,
    job_title: 'Director', industry: 'Software & SaaS', interests: 'ml', badge_type: 'Delegate Pass', payment_status: 'paid', main_event: 1, ...extra };
  const cols = Object.keys(row);
  db.run(`INSERT INTO attendees (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`, clean(cols.map(k => row[k])));
};
person(1, 'Asha Sender');
person(2, 'Ravi Receiver');
person(3, 'Meera Third');
person(4, 'Kabir Busy');
const ask = (from, to, when) => hit('POST', '/api/meetings', { requester_id: from, requestee_id: to, title: 'Intro ' + from + '-' + to, meeting_time: when, duration_minutes: 30, location: 'Hall 5', notes: 'About claims AI' }, as(from));
const status = (id) => q('SELECT status FROM meetings WHERE id = ?', id)[0]?.status;
const linkIn = (html, kind) => { const m = String(html).match(new RegExp('https://[^"]+/' + kind + '/([^"]+)"')); return m ? decodeURIComponent(m[1]) : ''; };
const answers = () => q("SELECT entity, entity_id, detail FROM admin_audit WHERE action = 'networking.answered' ORDER BY id");

// ---- 1. the meeting email answers in one tap ----
sent.length = 0;
// Meera asks Ravi for 11:15 first: once he accepts 11:00, a new request for 11:15 is refused.
let r = await ask(3, 2, '2027-07-28T11:15');
const B = r.json?.id;
const tokB = linkIn(sent.find((m) => m.to === 'p2@example.com')?.html, 'meet');
sent.length = 0;
r = await ask(1, 2, '2027-07-28T11:00');
const A = r.json?.id;
const mail1 = sent.find((m) => m.to === 'p2@example.com' && m.subject.startsWith('Meeting request from'));
const tokA = linkIn(mail1?.html, 'meet');
check('a meeting request emails the person asked a one-tap link (/meet/), not the app inbox', r.status === 201 && !!tokA && !/#inbox/.test(mail1.html.split('Accept or decline')[2] || ''), r.status + ' ' + (mail1 ? mail1.html.slice(0, 300) : 'no mail'));
check('the email names Delhi 2027, not Mumbai', !!mail1 && /Bharat AI Innovation Delhi 2027/.test(mail1.html) && !/WTC Mumbai/.test(mail1.html), mail1 && mail1.html.slice(-900));
r = await hit('GET', '/meet/' + encodeURIComponent(tokA));
check('opening the link shows the request and who asked, and changes nothing (mail scanners open links)', r.status === 200 && /A meeting request/.test(r.text) && /Asha Sender/.test(r.text) && /28 Jul 2027, 11:00 am IST/.test(r.text) && status(A) === 'pending', r.status + ' ' + status(A));
r = await hit('GET', '/meet/' + encodeURIComponent(tokA.slice(0, -2) + (tokA.endsWith('00') ? '11' : '00')));
check('a forged link shows "no longer active" and nothing else', r.status === 410 && /no longer active/.test(r.text) && !/Asha/.test(r.text), r.status);
r = await hit('POST', '/api/meetings/respond', { token: tokA.replace(/^\d+\.2\./, A + '.3.'), action: 'accepted' });
check('a link changed to name someone else is refused', r.status === 403 && status(A) === 'pending', r.status + ' ' + r.text);
sent.length = 0;
r = await hit('POST', '/api/meetings/respond', { token: tokA, action: 'accepted' });
check('Accept on the page accepts it, with no sign-in', r.status === 200 && r.json?.status === 'accepted' && status(A) === 'accepted', r.status + ' ' + r.text);
check('the person who asked is told it is confirmed', sent.some((m) => m.to === 'p1@example.com' && /accepted|confirmed/i.test(m.subject + m.html)), JSON.stringify(sent.map((m) => m.to + ' ' + m.subject)));
const n1 = sent.length;
r = await hit('POST', '/api/meetings/respond', { token: tokA, action: 'accepted' });
check('a second tap says it is settled and mails nobody again', r.status === 200 && r.json?.repeated === true && sent.length === n1, r.status + ' ' + r.text);
r = await hit('GET', '/meet/' + encodeURIComponent(tokA));
check('the link now says the meeting is confirmed', r.status === 200 && /Your meeting is confirmed/.test(r.text), r.text.slice(0, 200));
check('the answer is recorded, as answered from the email', answers().some((a) => a.entity === 'meeting' && Number(a.entity_id) === A && /"via":"email"/.test(a.detail) && /"ev":2/.test(a.detail)), JSON.stringify(answers()));

// ---- 2. a clash, and a meeting turned round ----
sent.length = 0;
r = await hit('POST', '/api/meetings/respond', { token: tokB, action: 'accepted' });
check('accepting from the email a time that clashes with an accepted meeting is refused, in words', r.status === 409 && r.json?.code === 'meeting_clash' && /already have a meeting at 11:00/.test(r.json?.error || '') && status(B) === 'pending', r.status + ' ' + r.text);
r = await hit('POST', '/api/meetings/' + B + '/propose', { meeting_time: '2027-07-28T14:00' }, as(2));
check('Ravi proposes 2 pm in the app instead', r.status === 200 && q('SELECT requestee_id FROM meetings WHERE id = ?', B)[0].requestee_id === 3, r.status + ' ' + r.text);
r = await hit('POST', '/api/meetings/respond', { token: tokB, action: 'accepted' });
check('his old email can no longer answer it: the meeting is now waiting for Meera', r.status === 409 && r.json?.code === 'moved' && status(B) === 'pending', r.status + ' ' + r.text);
r = await hit('GET', '/meet/' + encodeURIComponent(tokB));
check('and its page says the meeting has changed', r.status === 200 && /This meeting has changed/.test(r.text), r.text.slice(0, 200));
const tokB2 = linkIn(sent.filter((m) => m.to === 'p3@example.com').pop()?.html, 'meet');
sent.length = 0;
r = await hit('POST', '/api/meetings/respond', { token: tokB2, action: 'declined' });
check('Meera declines the new time from her email', r.status === 200 && status(B) === 'declined', r.status + ' ' + r.text);
check('Ravi is told, so he can suggest another time', sent.some((m) => m.to === 'p2@example.com' && /declined|could not make/i.test(m.subject + m.html)), JSON.stringify(sent.map((m) => m.to + ' ' + m.subject)));

// ---- 3. what is waiting, and the red dot ----
db.run("INSERT INTO connections (event_id, from_attendee_id, to_attendee_id, status, message) VALUES (2, 3, 4, 'pending', 'We both work on claims')");
db.run("INSERT INTO connections (event_id, from_attendee_id, to_attendee_id, status, message) VALUES (2, 1, 4, 'accepted', 'Hello')");
db.run("INSERT INTO meetings (event_id, requester_id, requestee_id, title, meeting_time, duration_minutes, status) VALUES (2, 1, 4, 'Coffee', '2027-07-29T10:00', 15, 'pending')");
db.run("INSERT INTO meetings (event_id, requester_id, requestee_id, title, meeting_time, duration_minutes, status) VALUES (2, 3, 4, 'Long gone', '2026-11-20T10:00', 15, 'pending')");
db.run("INSERT INTO messages (event_id, sender_id, receiver_id, content, is_read) VALUES (2, 1, 4, 'Hi Kabir', 0)");
r = await hit('GET', '/api/attendees/4/waiting', undefined, as(4));
check('waiting for Kabir: one connection request and one meeting request (not the accepted one, not a time that has passed)',
  r.status === 200 && r.json?.total === 2 && r.json.connections.length === 1 && r.json.meetings.length === 1 && r.json.meetings[0].title === 'Coffee' && r.json.connections[0].name === 'Meera Third', r.status + ' ' + r.text);
check('the list carries no email address', !/@example\.com/.test(r.text), r.text);
r = await hit('GET', '/api/attendees/4/waiting', undefined, as(1));
check('nobody else can read what is waiting for Kabir', r.status === 403 || r.status === 401, r.status);
r = await hit('GET', '/api/attendees/4/unread', undefined, as(4));
check('the red dot counts the unread message and the two requests', r.status === 200 && r.json?.count === 3 && r.json?.messages === 1 && r.json?.requests === 2, r.text);
r = await hit('PUT', '/api/connections/' + q("SELECT id FROM connections WHERE to_attendee_id = 4 AND status = 'pending'")[0].id, { status: 'accepted' }, as(4));
check('accepting in the app is recorded as answered in the app', r.status === 200 && answers().some((a) => a.entity === 'connection' && /"via":"app"/.test(a.detail) && /"status":"accepted"/.test(a.detail)), r.status + ' ' + JSON.stringify(answers()));
r = await hit('GET', '/api/attendees/4/unread', undefined, as(4));
check('and the dot goes down by one', r.json?.count === 2 && r.json?.requests === 1, r.text);

// ---- 4. the "still waiting" email ----
person(5, 'Neha Waiting');
person(6, 'Old Mumbai', 1);
person(7, 'Gone Quiet', 2, { unsubscribed_at: '2026-12-01 10:00:00' });
person(8, 'Fresh Request');
db.run("INSERT INTO connections (event_id, from_attendee_id, to_attendee_id, status, message, created_at) VALUES (2, 1, 5, 'pending', 'Can we talk about underwriting?', datetime('now', '-1 day'))");
db.run("INSERT INTO meetings (event_id, requester_id, requestee_id, title, meeting_time, duration_minutes, status, created_at) VALUES (2, 3, 5, 'Partnership', '2027-07-29T15:00', 30, 'pending', datetime('now', '-3 days'))");
const neMeeting = q("SELECT id FROM meetings WHERE requestee_id = 5")[0].id;
db.run("INSERT INTO attendees (id, event_id, name, email, company, job_title, badge_type, payment_status, main_event) VALUES (9, 1, 'Mumbai Asker', 'p9@example.com', 'Co 9', 'CTO', 'Delegate Pass', 'paid', 1)");
db.run("INSERT INTO connections (event_id, from_attendee_id, to_attendee_id, status, message, created_at) VALUES (1, 9, 6, 'pending', 'Mumbai', datetime('now', '-2 days'))");
db.run("INSERT INTO connections (event_id, from_attendee_id, to_attendee_id, status, message, created_at) VALUES (2, 1, 7, 'pending', 'Hello', datetime('now', '-2 days'))");
db.run("INSERT INTO connections (event_id, from_attendee_id, to_attendee_id, status, message, created_at) VALUES (2, 1, 8, 'pending', 'Hello', datetime('now', '-2 hours'))");
const tick = () => hit('POST', '/api/cron/tick', {}, ADMIN);
sent.length = 0;
r = await tick();
const sums = sent.filter((m) => /waiting for your answer/.test(m.subject));
const neha = sums.find((m) => m.to === 'p5@example.com');
check('Neha gets one email: 2 people are waiting, for Delhi 2027', sums.filter((m) => m.to === 'p5@example.com').length === 1 && neha.subject === '2 people are waiting for your answer - Bharat AI Innovation Delhi 2027', JSON.stringify(sent.map((m) => m.to + ' ' + m.subject)));
check('it lists both, each with its one-tap link', !!neha && /Asha Sender/.test(neha.html) && /Meera Third/.test(neha.html) && /\/c\/\d+\.\d+\.[0-9a-f]{32}/.test(neha.html) && /\/meet\/\d+\.5\.\d+\.[0-9a-f]{32}/.test(neha.html), neha && neha.html.slice(0, 400));
check('the one-tap links in it work', !!neha && (await hit('GET', '/meet/' + encodeURIComponent(linkIn(neha.html, 'meet')))).status === 200 && (await hit('GET', '/c/' + encodeURIComponent(linkIn(neha.html, 'c')))).status === 200, 'links');
check('nothing for a Mumbai 2026 request: that event is over', !sent.some((m) => m.to === 'p6@example.com'), JSON.stringify(sent.map((m) => m.to)));
check('nothing for someone who unsubscribed', !sent.some((m) => m.to === 'p7@example.com'), JSON.stringify(sent.map((m) => m.to)));
check('nothing for a request two hours old', !sent.some((m) => m.to === 'p8@example.com'), JSON.stringify(sent.map((m) => m.to)));
check('the two-day meeting nudge does not repeat the meeting the email listed', !sent.some((m) => m.to === 'p5@example.com' && /^Still waiting:/.test(m.subject)), JSON.stringify(sent.map((m) => m.to + ' ' + m.subject)));
check('the minute clock reports it, for the events still to come (Delhi and the summit)', r.json?.waiting_summary?.sent >= 1 && JSON.stringify(r.json?.waiting_summary?.events) === '[2,3]', JSON.stringify(r.json?.waiting_summary));
sent.length = 0;
await tick();
check('the next minute sends Neha nothing more', !sent.some((m) => m.to === 'p5@example.com'), JSON.stringify(sent.map((m) => m.to + ' ' + m.subject)));
db.run("INSERT INTO connections (event_id, from_attendee_id, to_attendee_id, status, message, created_at) VALUES (2, 4, 5, 'pending', 'Kabir here', datetime('now', '-21 hours'))");
await tick();
check('a new request the same day waits: one such email a day at most', !sent.some((m) => m.to === 'p5@example.com'), JSON.stringify(sent.map((m) => m.to + ' ' + m.subject)));
db.run("UPDATE app_settings SET updated_at = datetime('now', '-1 day') WHERE key LIKE 'waiting_summary:5:%'");
await tick();
const again = sent.filter((m) => m.to === 'p5@example.com');
check('a day on, the new request brings one more email, listing all three', again.length === 1 && /^3 people are waiting/.test(again[0].subject) && /Kabir Busy/.test(again[0].html), JSON.stringify(again.map((m) => m.subject)));
check('the meeting it listed is marked so the nudge leaves it', q("SELECT value FROM app_settings WHERE key = ?", 'meeting_nudge:' + neMeeting)[0]?.value === 'waiting_summary', JSON.stringify(q("SELECT key, value FROM app_settings WHERE key LIKE 'meeting_nudge:%'")));

// ---- 5. Admin, Analytics ----
r = await hit('GET', '/api/admin/events/2/networking', undefined, ADMIN);
const nw = r.json || {};
const cnt = (sql) => q(sql)[0].n;
check('Admin reads how networking is going for Delhi: requests, answers, replies, emails sent',
  r.status === 200 && nw.meetings?.asked === cnt('SELECT COUNT(*) AS n FROM meetings WHERE event_id = 2') && nw.meetings?.accepted === cnt("SELECT COUNT(*) AS n FROM meetings WHERE event_id = 2 AND status = 'accepted'")
  && nw.connections?.waiting === cnt("SELECT COUNT(*) AS n FROM connections WHERE event_id = 2 AND status = 'pending'") && nw.chats?.started === 1 && nw.chats?.answered === 0
  && nw.answers?.recorded === answers().length && nw.answers?.by_email === 2 && nw.summaries === 2 && nw.ahead === true, r.text);
r = await hit('GET', '/api/admin/events/1/networking', undefined, ADMIN);
check('Mumbai reads as over, so no emails go for it', r.status === 200 && r.json?.ahead === false, r.text);
r = await hit('GET', '/api/admin/events/2/networking', undefined, as(1));
check('an attendee cannot read it', r.status === 401 || r.status === 403, r.status);

// ---- 6. goals ticked on the summit form ----
r = await hit('POST', '/api/agent-summit/pass', { pass: 'visitor', first_name: 'Goal', last_name: 'Setter', email: 'goal.setter@example.com', phone: '9876501234', consent: 'yes', networking_goals: ['buying', 'selling', 'nonsense'] });
const gs = q("SELECT networking_goals FROM attendees WHERE email = 'goal.setter@example.com'")[0];
check('goals ticked on the summit form are saved, known words only', (r.status === 201 || r.status === 200) && gs?.networking_goals === 'buying,selling', r.status + ' ' + r.text + ' ' + JSON.stringify(gs));

console.log(fails ? `\n${fails} check(s) failed` : '\nAll networking-answer checks passed.');
process.exit(fails ? 1 : 0);
