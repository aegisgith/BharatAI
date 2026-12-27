// Built-worker checks of networking groups 2 to 4 (6 Dec 2026, src/routes/networking-plus.ts),
// on real SQLite (sql.js) with the production schema plus migration 0072:
//  - before 0072 runs, the new parts say "being switched on" and nothing else changes;
//  - "Interested": private until both tap, then connected (free on every pass), and a free
//    pass taps only on someone it was shown;
//  - a badge scan connects two people (free on every pass); a forged, own or other-event pass
//    does nothing;
//  - block: what is open is settled, and neither can ask, message, meet, tap or scan the other,
//    nor see the other in the directory; report: the team is told and the person is blocked;
//  - withdrawing a request, and the cap on requests waiting for an answer;
//  - the Meeting Zone gives an accepted meeting a free table, never the same one twice at once;
//  - hosted buyers, "Here today", "Find people for me" (without the AI model: the guess),
//    "Usually replies within a few hours", the contacts download (never an email or a mobile),
//    and the people-you-met email after the event, once;
//  - the admin routes are admin only.
// Run after `npm run build`:  node scripts/verify/smoke-networking-plus.mjs
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { sessionCookie } from './pay-db.mjs';
const require = createRequire(import.meta.url);
const initSqlJs = require('sql.js');

// A clock the test can move (here today, the email after the event). Starts at the real time,
// so the database's own datetime('now') agrees with it until the test moves it.
const RealDate = Date;
let FAKE_NOW = RealDate.now();
globalThis.Date = class extends RealDate {
  constructor(...a) { super(...(a.length ? a : [FAKE_NOW])); }
  static now() { return FAKE_NOW; }
};
const worker = (await import(new URL('../../dist/_worker.js?' + RealDate.now(), import.meta.url).href)).default;

const SQL = await initSqlJs();
const db = new SQL.Database();
db.exec(readFileSync(new URL('./prod-schema.sql', import.meta.url), 'utf8'));
// Daily check-ins (migration 0051), for "Here today".
const m51 = readFileSync(new URL('../../migrations/0051_leads_and_daily_checkins.sql', import.meta.url), 'utf8');
db.exec(m51.slice(m51.indexOf('CREATE TABLE IF NOT EXISTS checkins')));
const clean = (a) => a.map(v => (v === undefined ? null : typeof v === 'boolean' ? Number(v) : v));
const rows = (sql, args) => { const st = db.prepare(sql); st.bind(args); const out = []; while (st.step()) out.push(st.getAsObject()); st.free(); return out; };
// D1 refuses a LIKE pattern over 50 bytes; the SQLite here takes any length (27 Dec 2026).
const asD1 = (sql, args) => { if (/\bLIKE\s+\?/i.test(sql) && args.some(v => typeof v === 'string' && v.includes('%') && Buffer.byteLength(v) > 50)) throw new Error('D1_ERROR: LIKE or GLOB pattern too complex: SQLITE_ERROR'); };
const D1 = {
  prepare(sql) {
    let args = [];
    const s = {
      bind(...a) { args = clean(a); return s; },
      async first() { asD1(sql, args); return rows(sql, args)[0] || null; },
      async all() { asD1(sql, args); return { results: rows(sql, args) }; },
      async run() { asD1(sql, args); db.run(sql, args); return { meta: { last_row_id: db.exec('SELECT last_insert_rowid()')[0].values[0][0], changes: db.getRowsModified() } }; },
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
  return { status: res.status, text, json, headers: res.headers };
};
const as = (id) => ({ Cookie: sessionCookie(SESSION, id) });
const ADMIN = { Authorization: 'Bearer smoke-admin' };
const q = (sql, ...a) => rows(sql, clean(a));
let fails = 0;
const check = (n, ok, d) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  <- ' + String(d).slice(0, 600))); if (!ok) fails++; };
const mails = () => JSON.stringify(sent.map((m) => m.to + ' | ' + m.subject));
const listOf = (j) => (Array.isArray(j) ? j : (j?.attendees || j?.results || j?.data || []));
// Delhi has no app yet (its directory is shut: /api/events/2/* is admin only), so the
// directory checks run on the AI Agent Summit's app, which is open.
const dirIds = async (viewer, qs = '') => listOf((await hit('GET', '/api/events/3/attendees?limit=100' + qs, undefined, as(viewer))).json).map((p) => Number(p.id));

db.run("INSERT INTO events (id, title, start_date, end_date) VALUES (1, 'Bharat AI Innovation 2026', '2026-11-20', '2026-11-21')");
db.run("INSERT INTO events (id, title, start_date, end_date) VALUES (2, 'Bharat AI Innovation Delhi 2027', '2027-07-28', '2027-07-29')");
db.run("INSERT INTO events (id, title, start_date, end_date) VALUES (3, 'AI Agent Summit 2027', '2027-04-16', '2027-04-16')");
const person = (id, name, ev = 2, extra = {}) => {
  const row = { id, event_id: ev, name, email: 'p' + id + '@example.com', mobile: '98300' + String(id).padStart(5, '0'), company: 'Co ' + id,
    job_title: 'Director', industry: 'Software & SaaS', interests: 'ml', badge_type: 'Delegate Pass', payment_status: 'paid', main_event: 1, ...extra };
  const cols = Object.keys(row);
  db.run(`INSERT INTO attendees (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`, clean(cols.map(k => row[k])));
};
person(1, 'Asha Sender');
person(2, 'Ravi Receiver', 2, { linkedin_url: 'https://www.linkedin.com/in/ravi', city: 'Delhi' });
person(3, 'Meera Visitor', 2, { badge_type: 'Visitor Pass', payment_status: 'free' });
person(4, 'Kabir Pushy');
person(5, 'Bina Buyer', 2, { job_title: 'CIO', industry: 'Banking', networking_goals: 'buying', interests: 'fraud detection', company: 'Big Bank' });
person(6, 'Vikram Vendor', 2, { job_title: 'Founder', networking_goals: 'selling', interests: 'computer vision', company: 'Vision Labs' });
person(7, 'Mumbai Person', 1);
person(8, 'Neel Eight');
person(9, 'Nisha Nine');
// The summit: two with its app (a paid Delegate Pass), one without (a Visitor Pass).
person(31, 'Sara Summit', 3);
person(32, 'Tara Summit', 3, { job_title: 'CTO' });
person(33, 'Uma NoApp', 3, { badge_type: 'Visitor Pass', payment_status: 'free' });

// ---- 0. before migration 0072 ----
let r = await hit('POST', '/api/net/interest', { id: 2 }, as(1));
check('before 0072 runs, Interested says it is being switched on', r.status === 503 && r.json?.code === 'not_ready', r.status + ' ' + r.text);
r = await hit('GET', '/api/net/me', undefined, as(1));
check('…the app still gets what it needs, marked not ready', r.status === 200 && r.json?.ready === false && Array.isArray(r.json?.interested), r.status + ' ' + r.text);
check('…and the directory works as before', (await dirIds(31)).includes(32), 'dir');
r = await hit('GET', '/api/net/me');
check('signed out, it asks you to sign in', r.status === 401, r.status);
db.exec(readFileSync(new URL('../../migrations/0072_networking_plus.sql', import.meta.url), 'utf8'));
db.exec(readFileSync(new URL('../../migrations/0072_networking_plus.sql', import.meta.url), 'utf8'));
FAKE_NOW += 61000; // the worker looks for the tables again after a minute
r = await hit('GET', '/api/net/me', undefined, as(1));
check('0072 runs twice without harm, and the app sees it within a minute', r.json?.ready === true, r.text);

// ---- 1. Interested ----
sent.length = 0;
r = await hit('POST', '/api/net/interest', { id: 2 }, as(1));
check('Asha taps Interested on Ravi: saved, no match yet, and nobody is emailed', r.status === 200 && r.json?.interested === true && r.json?.match === false && !sent.length, r.status + ' ' + r.text + ' ' + mails());
r = await hit('GET', '/api/net/me', undefined, as(2));
check('Ravi sees that one person would like to meet him, never who', r.json?.liked_me === 1 && !JSON.stringify(r.json).includes('Asha'), r.text);
r = await hit('POST', '/api/net/interest', { id: 2 }, as(1));
check('a second tap changes nothing', r.status === 200 && q('SELECT COUNT(*) AS n FROM net_interest')[0].n === 1, r.text);
r = await hit('POST', '/api/net/interest', { id: 1 }, as(2));
const match = q("SELECT * FROM connections WHERE (from_attendee_id = 1 AND to_attendee_id = 2) OR (from_attendee_id = 2 AND to_attendee_id = 1)");
check('Ravi taps back: a match, and the two are connected (Asha, who tapped first, is "from")', r.status === 200 && r.json?.match === true && r.json?.person?.name === 'Asha Sender'
  && match.length === 1 && match[0].status === 'accepted' && match[0].from_attendee_id === 1 && match[0].message === 'You both tapped Interested.', r.text + ' ' + JSON.stringify(match));
check('Asha is emailed that they both want to meet', sent.some((m) => m.to === 'p1@example.com' && /both want to meet/.test(m.subject) && /Ravi Receiver/.test(m.html)), mails());
check('the match is recorded for the numbers', q("SELECT COUNT(*) AS n FROM admin_audit WHERE action = 'networking.match'")[0].n === 1, '');
const n1 = sent.length;
r = await hit('POST', '/api/net/interest', { id: 1 }, as(2));
check('tapping again says already, and emails nobody', r.json?.match === true && r.json?.already === true && sent.length === n1, r.text);
r = await hit('GET', '/api/net/me', undefined, as(2));
check('once matched, Ravi has nobody waiting for him to tap back', r.json?.liked_me === 0 && r.json?.interested?.includes(1), r.text);
r = await hit('POST', '/api/net/interest', { id: 3 }, as(3));
check('nobody taps Interested on themselves', r.status === 400, r.status);
r = await hit('POST', '/api/net/interest', { id: 7 }, as(1));
check('nor on someone at another event', r.status >= 400 && !q('SELECT 1 FROM net_interest WHERE to_id = 7').length, r.status + ' ' + r.text);
r = await hit('POST', '/api/net/interest', { id: 6 }, as(3));
check('a free Visitor Pass cannot tap on a guessed id', r.status === 403 && r.json?.locked === true, r.status + ' ' + r.text);
r = await hit('POST', '/api/net/concierge', { q: 'founders in computer vision' }, as(3));
check('"Find people for me" on a free Visitor Pass gives the teaser, with the token to open each one', r.status === 200 && r.json?.limited === true && r.json.people.length > 0 && r.json.people.every((p) => p.view_token) && Number(r.json.people[0].id) === 6, r.text.slice(0, 400));
const teaser = (r.json?.people || []).find((p) => Number(p.id) === 6);
r = await hit('POST', '/api/net/interest', { id: 6, v: teaser?.view_token }, as(3));
check('…and the free pass taps Interested on someone it was shown, for free', !!teaser && r.status === 200 && r.json?.interested === true, r.status + ' ' + r.text);
r = await hit('POST', '/api/net/interest', { id: 32 }, as(33));
check('a summit pass without the app cannot tap', r.status === 403 && r.json?.code === 'no_app', r.status + ' ' + r.text);
r = await hit('POST', '/api/net/interest', { id: 6, on: false }, as(3));
check('a tap can be taken back', r.json?.interested === false && !q('SELECT 1 FROM net_interest WHERE from_id = 3 AND to_id = 6').length, r.text);

// ---- 2. Badge scan ----
const passOf = async (id) => (await hit('GET', '/api/my-pass-token?id=' + id, undefined, ADMIN)).json?.token;
const kabirPass = await passOf(4);
sent.length = 0;
r = await hit('POST', '/api/net/scan', { token: 'https://bharataiinnovation.com/verify/' + encodeURIComponent(kabirPass) }, as(3));
const scanRow = q('SELECT * FROM connections WHERE from_attendee_id = 3 AND to_attendee_id = 4');
check('a free Visitor Pass scans Kabir\'s badge (the QR is a /verify/ link): connected', !!kabirPass && r.status === 200 && r.json?.connected === true && r.json?.person?.name === 'Kabir Pushy'
  && scanRow.length === 1 && scanRow[0].status === 'accepted' && /badge scanned/.test(scanRow[0].message), r.status + ' ' + r.text);
check('Kabir is emailed who scanned him, and how to block them if he did not meet them', sent.some((m) => m.to === 'p4@example.com' && /You are connected with Meera Visitor/.test(m.subject) && /block/.test(m.html)), mails());
const n2 = sent.length;
r = await hit('POST', '/api/net/scan', { token: kabirPass }, as(3));
check('scanning again says already, and emails nobody', r.json?.already === true && sent.length === n2 && q('SELECT COUNT(*) AS n FROM connections WHERE from_attendee_id = 3')[0].n === 1, r.text);
r = await hit('POST', '/api/net/scan', { token: '4.' + '0'.repeat(24) }, as(3));
check('a forged pass does nothing', r.status === 400, r.status + ' ' + r.text);
r = await hit('POST', '/api/net/scan', { token: await passOf(3) }, as(3));
check('your own pass says so', r.status === 400 && r.json?.own === true, r.text);
r = await hit('POST', '/api/net/scan', { token: await passOf(7) }, as(3));
check('a pass for another event does nothing', r.status === 400 && /another event/.test(r.json?.error || ''), r.text);

// ---- 3. Block and report ----
r = await hit('POST', '/api/connections', { from_attendee_id: 4, to_attendee_id: 2, message: 'I would like to show you my product' }, as(4));
const kc = r.json?.id || q('SELECT id FROM connections WHERE from_attendee_id = 4 AND to_attendee_id = 2')[0]?.id;
r = await hit('POST', '/api/meetings', { requester_id: 4, requestee_id: 2, title: 'Pitch', meeting_time: '2027-07-28T15:00', duration_minutes: 30, location: '', notes: '' }, as(4));
const km = r.json?.id;
check('(Kabir asks Ravi to connect and to meet)', !!kc && !!km, r.status + ' ' + r.text);
r = await hit('POST', '/api/net/block', { id: 4 }, as(2));
check('Ravi blocks Kabir: his request is declined and the meeting cancelled, quietly', r.status === 200 && r.json?.blocked === true
  && q('SELECT status FROM connections WHERE id = ?', kc)[0].status === 'declined' && q('SELECT status FROM meetings WHERE id = ?', km)[0].status === 'cancelled', r.text);
r = await hit('POST', '/api/connections', { from_attendee_id: 4, to_attendee_id: 2, message: 'Asking again about my product' }, as(4));
check('Kabir cannot ask to connect again', r.status === 403 && q("SELECT COUNT(*) AS n FROM connections WHERE from_attendee_id = 4 AND to_attendee_id = 2 AND status = 'pending'")[0].n === 0, r.status + ' ' + r.text);
r = await hit('POST', '/api/messages', { sender_id: 4, receiver_id: 2, content: 'Hello?' }, as(4));
check('nor message him', r.status === 403 && !q('SELECT 1 FROM messages WHERE sender_id = 4').length, r.status + ' ' + r.text);
r = await hit('POST', '/api/meetings', { requester_id: 4, requestee_id: 2, title: 'Pitch 2', meeting_time: '2027-07-29T15:00', duration_minutes: 30 }, as(4));
check('nor ask to meet', r.status === 403, r.status + ' ' + r.text);
r = await hit('POST', '/api/net/interest', { id: 2 }, as(4));
check('nor tap Interested', r.status === 403, r.status);
r = await hit('POST', '/api/net/scan', { token: await passOf(2) }, as(4));
check('nor scan his badge', r.status === 403, r.status);
r = await hit('POST', '/api/connections', { from_attendee_id: 2, to_attendee_id: 4, message: 'Hello Kabir, shall we talk later?' }, as(2));
check('and Ravi cannot ask Kabir either, while he blocks him', r.status === 403, r.status);
await hit('POST', '/api/net/block', { id: 32 }, as(31));
check('neither sees the other in the directory (the summit\'s)', !(await dirIds(31)).includes(32) && !(await dirIds(32)).includes(31), JSON.stringify([await dirIds(31), await dirIds(32)]));
r = await hit('GET', '/api/net/me', undefined, as(2));
check('Ravi\'s app knows whom he blocked', JSON.stringify(r.json?.blocked) === '[4]', r.text);
r = await hit('POST', '/api/net/block', { id: 4, on: false }, as(2));
check('Ravi unblocks Kabir', r.json?.blocked === false && !q('SELECT 1 FROM net_blocks WHERE blocker_id = 2').length, r.text);
r = await hit('POST', '/api/net/block', { id: 32, on: false }, as(31));
check('unblocking puts her back in the directory', r.json?.blocked === false && (await dirIds(31)).includes(32), r.text);

sent.length = 0;
r = await hit('POST', '/api/net/report', { id: 4, reason: 'nonsense' }, as(1));
check('a report needs a reason from the list', r.status === 400 && r.json?.field === 'reason', r.text);
r = await hit('POST', '/api/net/report', { id: 4, reason: 'spam', detail: 'Sent the same pitch to everyone' }, as(1));
check('Asha reports Kabir for spam: saved, and he is blocked', r.status === 200 && r.json?.reported === true && r.json?.blocked === true
  && q('SELECT COUNT(*) AS n FROM net_reports WHERE reporter_id = 1 AND reported_id = 4')[0].n === 1 && q('SELECT 1 FROM net_blocks WHERE blocker_id = 1 AND blocked_id = 4').length === 1, r.text);
check('the team is emailed the report, with both names', sent.some((m) => /^Networking report: Spam/.test(m.subject) && /Kabir Pushy/.test(m.html) && /Asha Sender/.test(m.html) && /same pitch/.test(m.html)), mails());
r = await hit('POST', '/api/net/report', { id: 4, reason: 'spam' }, as(1));
check('a second report the same day is the same report', r.status === 200 && q('SELECT COUNT(*) AS n FROM net_reports')[0].n === 1, '');
r = await hit('GET', '/api/admin/net/reports?ev=2');
check('the reports list is admin only', r.status === 401, r.status);
r = await hit('GET', '/api/admin/net/reports?ev=2', undefined, ADMIN);
const rep = r.json?.reports?.[0];
check('Admin sees the report, in words, with who and about whom', r.status === 200 && r.json?.ready === true && rep?.reason_words === 'Spam, or selling to everyone' && rep?.about_name === 'Kabir Pushy' && rep?.by_name === 'Asha Sender' && rep?.status === 'open', r.text);
r = await hit('POST', '/api/admin/net/reports/' + rep?.id + '/done', { by: 'Tushar' }, ADMIN);
check('…and marks it done', r.status === 200 && q('SELECT status, handled_by FROM net_reports')[0].status === 'done' && q('SELECT handled_by FROM net_reports')[0].handled_by === 'Tushar', r.text);

// ---- 4. Withdraw, and the cap on waiting requests ----
r = await hit('POST', '/api/connections', { from_attendee_id: 1, to_attendee_id: 6, message: 'Hello Vikram, can we talk about vision?' }, as(1));
const ac = r.json?.id || q('SELECT id FROM connections WHERE from_attendee_id = 1 AND to_attendee_id = 6')[0]?.id;
r = await hit('POST', '/api/connections/' + ac + '/withdraw', {}, as(6));
check('only the person who asked can withdraw a request', r.status === 403, r.status);
r = await hit('POST', '/api/connections/' + ac + '/withdraw', {}, as(1));
check('Asha withdraws hers', r.status === 200 && q('SELECT status FROM connections WHERE id = ?', ac)[0].status === 'withdrawn', r.text);
r = await hit('POST', '/api/connections/' + ac + '/withdraw', {}, as(1));
check('withdrawing twice is fine', r.status === 200 && r.json?.repeated === true, r.text);
r = await hit('GET', '/api/attendees/6/connections', undefined, as(6));
check('Vikram no longer sees it', r.status === 200 && !JSON.stringify(r.json).includes('Hello Vikram'), r.status + ' ' + r.text.slice(0, 300));
r = await hit('POST', '/api/connections/' + match[0].id + '/withdraw', {}, as(1));
check('an answered request cannot be withdrawn', r.status === 409, r.status);
for (let i = 0; i < 50; i++) { person(200 + i, 'Waiting ' + i); db.run("INSERT INTO connections (event_id, from_attendee_id, to_attendee_id, status, message, created_at) VALUES (2, 8, ?, 'pending', 'hi', datetime('now', '-2 days'))", [200 + i]); }
for (let i = 0; i < 25; i++) person(100 + i, 'Filler ' + i);
r = await hit('POST', '/api/connections', { from_attendee_id: 8, to_attendee_id: 9, message: 'One more request about ml' }, as(8));
check('with 50 requests waiting (from earlier days), a 51st is refused, saying how to make room', r.status === 429 && r.json?.error === 'pending_limit' && /withdraw/.test(r.json?.message || ''), r.status + ' ' + r.text);
const oldest = q('SELECT id FROM connections WHERE from_attendee_id = 8 ORDER BY id LIMIT 1')[0].id;
await hit('POST', '/api/connections/' + oldest + '/withdraw', {}, as(8));
r = await hit('POST', '/api/connections', { from_attendee_id: 8, to_attendee_id: 9, message: 'One more request about ml' }, as(8));
check('withdrawing one makes room', r.status === 200 || r.status === 201, r.status + ' ' + r.text);
for (let i = 0; i < 10; i++) db.run("INSERT INTO meetings (event_id, requester_id, requestee_id, title, meeting_time, duration_minutes, status) VALUES (2, 9, ?, 'x', ?, 15, 'pending')", [100 + i, '2027-07-29T' + String(9 + i).padStart(2, '0') + ':00']);
r = await hit('POST', '/api/meetings', { requester_id: 9, requestee_id: 6, title: 'Eleventh', meeting_time: '2027-07-28T16:00', duration_minutes: 15 }, as(9));
check('with 10 meeting requests waiting, an 11th is refused', r.status === 429 && r.json?.code === 'pending_limit', r.status + ' ' + r.text);
db.run("DELETE FROM meetings WHERE requester_id = 9");

// ---- 5. The Meeting Zone ----
r = await hit('GET', '/api/admin/net/zone?ev=2');
check('the Meeting Zone settings are admin only', r.status === 401, r.status);
r = await hit('GET', '/api/admin/net/zone?ev=2', undefined, ADMIN);
check('Delhi has a Meeting Zone of 8 tables beside the VIP Lounge by default', r.json?.on === true && r.json?.tables === 8 && r.json?.where === 'Meeting Zone, beside the VIP Lounge, Hall 2', r.text);
r = await hit('PUT', '/api/admin/net/zone', { ev: 2, tables: 2, where: 'Meeting Zone, Hall 5' }, ADMIN);
check('Admin sets it to 2 tables', r.json?.tables === 2 && r.json?.where === 'Meeting Zone, Hall 5', r.text);
const meet = async (from, to, when, location, mins = 30) => (await hit('POST', '/api/meetings', { requester_id: from, requestee_id: to, title: 'M ' + from + '-' + to, meeting_time: when, duration_minutes: mins, location }, as(from))).json?.id;
const accept = (id, by) => hit('PUT', '/api/meetings/' + id, { status: 'accepted' }, as(by));
const placeOf = (id) => q('SELECT location FROM meetings WHERE id = ?', id)[0]?.location;
const z1 = await meet(2, 1, '2027-07-28T11:00', '');
await accept(z1, 1);
check('an accepted meeting with no place gets Table 1', placeOf(z1) === 'Meeting Zone, Table 1', placeOf(z1));
const z2 = await meet(5, 6, '2027-07-28T11:15', 'Meeting Zone');
await accept(z2, 6);
check('one that overlaps it gets Table 2', placeOf(z2) === 'Meeting Zone, Table 2', placeOf(z2));
const z3 = await meet(8, 9, '2027-07-28T11:20', '');
await accept(z3, 9);
check('with both tables taken, it says to ask at the desk', /^Meeting Zone \(every table is taken/.test(placeOf(z3) || ''), placeOf(z3));
const z4 = await meet(8, 9, '2027-07-28T12:00', '');
await accept(z4, 9);
check('after the first ones end, Table 1 is free again', placeOf(z4) === 'Meeting Zone, Table 1', placeOf(z4));
const z5 = await meet(5, 6, '2027-07-28T14:00', 'Booth 12');
await accept(z5, 6);
check('a meeting with its own place keeps it', placeOf(z5) === 'Booth 12', placeOf(z5));
const meetMail = sent.filter((m) => m.to === 'p2@example.com' && /Table 1/.test(m.html));
check('the person who asked is told the table', meetMail.length >= 1, mails());
await hit('PUT', '/api/admin/net/zone', { ev: 2, tables: 0 }, ADMIN);
const z6 = await meet(8, 9, '2027-07-28T16:00', '');
await accept(z6, 9);
check('with the zone switched off (0 tables), no table is given', !placeOf(z6), placeOf(z6));

// ---- 6. Hosted buyers ----
r = await hit('POST', '/api/admin/net/hosted', { ev: 2, who: 'p5@example.com' });
check('hosted buyers are admin only', r.status === 401, r.status);
r = await hit('POST', '/api/admin/net/hosted', { ev: 2, who: 'P5@Example.com ' }, ADMIN);
check('Admin marks Bina a Hosted Buyer by her email', r.status === 200 && r.json?.name === 'Bina Buyer' && r.json?.count === 1, r.text);
r = await hit('POST', '/api/admin/net/hosted', { ev: 2, who: 'nobody@example.com' }, ADMIN);
check('an unknown email says how to add them first', r.status === 404 && /Add Attendee/.test(r.json?.error || ''), r.text);
r = await hit('POST', '/api/admin/net/hosted', { ev: 2, who: '7' }, ADMIN);
check('someone at another event is refused', r.status === 400, r.status);
r = await hit('GET', '/api/admin/net/hosted?ev=2', undefined, ADMIN);
check('the list shows her', r.json?.people?.length === 1 && r.json.people[0].name === 'Bina Buyer', r.text);
await hit('POST', '/api/admin/net/hosted', { ev: 3, who: '32' }, ADMIN);
check('the directory\'s Hosted Buyers filter shows only hosted buyers (the summit\'s)', JSON.stringify(await dirIds(31, '&hosted=1')) === '[32]', JSON.stringify(await dirIds(31, '&hosted=1')));
r = await hit('GET', '/api/net/about/5', undefined, as(1));
check('her profile says Hosted Buyer', r.json?.hosted_buyer === true, r.text);
r = await hit('GET', '/api/net/me', undefined, as(5));
check('and her own app knows', r.json?.i_am_hosted === true && r.json?.hosted_count === 1, r.text);

// ---- 7. Find people for me (no AI model here: the guess from the words) ----
r = await hit('POST', '/api/net/concierge', { q: 'hi' }, as(1));
check('a search of a word or two asks for more', r.status === 400, r.status);
r = await hit('POST', '/api/net/concierge', { q: 'I want to meet bank CIOs who buy fraud detection' }, as(1));
const found = r.json?.people || [];
check('"bank CIOs who buy fraud detection" finds Bina first, says why, and never Asha herself', r.status === 200 && r.json?.ai === false && Number(found[0]?.id) === 5
  && /Hosted Buyer/.test(found[0]?.why || '') && !found.some((p) => Number(p.id) === 1), r.text.slice(0, 600));
check('it never carries an email address or a mobile number', !/@example\.com|98300/.test(r.text), r.text.slice(0, 300));
r = await hit('POST', '/api/net/concierge', { q: 'directors working on ml' }, as(1));
check('nobody Asha blocked (Kabir, by her report) is ever suggested', r.status === 200 && (r.json?.people || []).length > 0 && !(r.json?.people || []).some((p) => Number(p.id) === 4), r.text.slice(0, 400));
check('every search is counted', q("SELECT COUNT(*) AS n FROM admin_audit WHERE action = 'networking.concierge'")[0].n === 3, '');

// ---- 8. Your contacts ----
db.run("UPDATE attendees SET company = '=HYPERLINK(\"http://x\")' WHERE id = 2");
r = await hit('GET', '/api/net/contacts?format=csv', undefined, as(1));
check('the CSV lists Ravi (matched) and his LinkedIn', r.status === 200 && /text\/csv/.test(r.headers.get('content-type')) && /Ravi Receiver/.test(r.text) && /linkedin\.com\/in\/ravi/.test(r.text), r.status + ' ' + r.text.slice(0, 300));
check('it never carries an email address or a mobile number', !/@example\.com|98300/.test(r.text), r.text);
check('a cell that starts with = cannot run as a formula', /"'=HYPERLINK/.test(r.text), r.text);
check('it leaves out the person Asha blocked', !/Kabir/.test(r.text), r.text);
r = await hit('GET', '/api/net/contacts?format=vcf', undefined, as(1));
check('the vCard file has one card for Ravi, with no email', /BEGIN:VCARD/.test(r.text) && /FN:Ravi Receiver/.test(r.text) && !/EMAIL|@example\.com/.test(r.text), r.text.slice(0, 300));
r = await hit('GET', '/api/net/contacts', undefined, as(3));
check('Meera\'s list has Kabir, from the badge scan', r.json?.contacts?.some((x) => x.name === 'Kabir Pushy') && !JSON.stringify(r.json).includes('@example.com'), r.text);
db.run("UPDATE attendees SET company = 'Co 2' WHERE id = 2");

// ---- 9. "Usually replies within a few hours" ----
for (let i = 0; i < 3; i++) {
  db.run("INSERT INTO connections (event_id, from_attendee_id, to_attendee_id, status, message, created_at) VALUES (2, ?, 6, 'accepted', 'hi', datetime('now', '-3 days'))", [110 + i]);
  const cid = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
  db.run("INSERT INTO admin_audit (action, entity, entity_id, detail, created_at) VALUES ('networking.answered', 'connection', ?, '{}', datetime('now', '-3 days', '+2 hours'))", [String(cid)]);
}
r = await hit('GET', '/api/net/about/6', undefined, as(1));
check('Vikram answered 3 of 3 in about two hours: "Usually replies within a few hours"', r.json?.reply === 'Usually replies within a few hours', r.text);
r = await hit('GET', '/api/net/about/9', undefined, as(1));
check('Nisha, who accepted three meetings within minutes, gets it too', r.json?.reply === 'Usually replies within a few hours', r.text);
r = await hit('GET', '/api/net/about/3', undefined, as(1));
check('someone with too little to go on gets no line at all', r.json?.reply === '', r.text);
for (let i = 0; i < 4; i++) db.run("INSERT INTO connections (event_id, from_attendee_id, to_attendee_id, status, message, created_at) VALUES (2, ?, 6, 'pending', 'hi', datetime('now', '-3 days'))", [115 + i]);
r = await hit('GET', '/api/net/about/6', undefined, as(1));
check('with 4 more left unanswered, the line goes (it is only said when it is good news)', r.json?.reply === '', r.text);
r = await hit('GET', '/api/net/about/7', undefined, as(1));
check('a profile at another event is not found', r.status === 404, r.status);

// ---- 10. Here today (the clock moves to the summit's day, 10:30 am in India) ----
FAKE_NOW = RealDate.parse('2027-04-16T05:00:00Z');
db.run("INSERT INTO checkins (event_id, attendee_id, day) VALUES (3, 32, '2027-04-16'), (2, 2, '2027-04-16')");
const here = await dirIds(31, '&here=1');
check('the directory\'s Here today shows only who checked in today', JSON.stringify(here) === '[32]', JSON.stringify(here));
check('…and without the filter, everyone', (await dirIds(31)).includes(31) || (await dirIds(31)).length >= 1, '');
r = await hit('GET', '/api/net/about/32', undefined, as(31));
check('her profile says Here today', r.json?.here_today === true, r.text);
r = await hit('GET', '/api/net/me', undefined, as(31));
check('the app knows it is an event day (the Scan a badge button)', r.json?.event_day === true, r.text);
r = await hit('GET', '/api/net/me', undefined, as(1));
check('…for the summit only: it is not Delhi\'s day', r.json?.event_day === false, r.text);
r = await hit('GET', '/api/net/here-today', undefined, as(31));
check('the here-today list', JSON.stringify(r.json?.ids) === '[32]', r.text);
r = await hit('GET', '/api/admin/net/zone?ev=3', undefined, ADMIN);
check('the summit has a Meeting Zone of 10 tables at the World Trade Center by default', r.json?.tables === 10 && /World Trade Center Mumbai/.test(r.json?.where || ''), r.text);

// ---- 11. The email after the event (two days after Delhi) ----
FAKE_NOW = RealDate.parse('2027-07-31T05:00:00Z');
db.run('UPDATE attendees SET unsubscribed_at = datetime(\'now\') WHERE id = 8');
sent.length = 0;
r = await hit('POST', '/api/cron/tick', {}, ADMIN);
const after = sent.filter((m) => /^The people you met at/.test(m.subject));
const asha = after.find((m) => m.to === 'p1@example.com');
check('the minute clock sends the people-you-met email for Delhi', r.status === 200 && r.json?.net_followups?.sent >= 1 && JSON.stringify(r.json?.net_followups?.events) === '[2]', JSON.stringify(r.json?.net_followups));
check('Asha\'s names Ravi with his LinkedIn, and no email address of anyone\'s', !!asha && asha.subject === 'The people you met at Bharat AI Innovation Delhi 2027' && /Ravi Receiver/.test(asha.html) && /linkedin\.com\/in\/ravi/.test(asha.html) && !/p2@example\.com/.test(asha.html), asha ? asha.html.slice(0, 400) : mails());
check('Meera (a badge scan) gets one too; Kabir, whom Asha blocked, is not on Asha\'s', after.some((m) => m.to === 'p3@example.com') && !!asha && !/Kabir/.test(asha.html), mails());
check('nobody unsubscribed, and nobody with no connection, is emailed', !after.some((m) => ['p8@example.com', 'p7@example.com', 'p124@example.com', 'p249@example.com'].includes(m.to)), mails());
sent.length = 0;
await hit('POST', '/api/cron/tick', {}, ADMIN);
check('the next minute sends nobody a second one', !sent.some((m) => /^The people you met at/.test(m.subject)), mails());

// ---- 12. The numbers in Admin ----
r = await hit('GET', '/api/admin/net/summary?ev=2');
check('the numbers are admin only', r.status === 401, r.status);
r = await hit('GET', '/api/admin/net/summary?ev=2', undefined, ADMIN);
const s = r.json || {};
check('Admin reads: 1 match, 1 scan, 3 searches, 0 open reports, 2 withdrawn, 3 tables given, 1 hosted buyer, followups sent',
  s.ready === true && s.matches === 1 && s.scans === 1 && s.concierge === 3 && s.reports_open === 0 && s.withdrawn === 2 && s.zone_tables_given === 3 && s.hosted === 1 && s.followups >= 2, r.text);

// ---- 13. Approve a Hosted Buyer application in one step (Admin -> Inquiries) ----
db.run("INSERT INTO app_settings (key, value) VALUES ('inquiry_autoack', '1')");
const apply = async (email, name) => {
  sent.length = 0;
  const res = await hit('POST', '/api/inquiries', { inquiry_type: 'hosted_buyer', name, email, phone: '9876500111', organization: 'Big Bank',
    subject: 'Hosted Buyer application', message: 'Designation: CIO', metadata: { edition: 'delhi-2027', designation: 'Chief Information Officer', city: 'Pune', page: '/hosted-buyers' } });
  return Number(res.json?.id);
};
const hb1 = await apply('newbuyer@bank.example', 'Dr. Anil Kapoor');
const ack = sent.find((m) => m.to === 'newbuyer@bank.example');
check('the automatic reply to a hosted buyer says what the page says: reviewed within two working days', !!ack && /review it within two working days/.test(ack.html) && !/one working day/.test(ack.html), ack ? ack.html.replace(/<[^>]+>/g, ' ').slice(0, 500) : mails());
r = await hit('POST', '/api/admin/hosted-buyers/approve', { inquiry_id: hb1 });
check('approving is admin only', r.status === 401, r.status);
r = await hit('POST', '/api/admin/hosted-buyers/approve', { inquiry_id: hb1, dry: true }, ADMIN);
check('the dry run says a free VIP Pass, the mark and one email, and changes nothing', r.json?.plan === 'add' && /free VIP Pass/.test(r.json?.confirm || '') && /one welcome email/.test(r.json?.confirm || '')
  && !q("SELECT id FROM attendees WHERE email = 'newbuyer@bank.example'").length, r.text);
sent.length = 0;
r = await hit('POST', '/api/admin/hosted-buyers/approve', { inquiry_id: hb1 }, ADMIN);
const nb = q("SELECT * FROM attendees WHERE email = 'newbuyer@bank.example'")[0] || {};
check('Approve adds them to Delhi with a VIP Pass given free, their designation and city', r.status === 200 && r.json?.plan === 'add' && nb.event_id === 2 && nb.badge_type === 'VIP Pass' && nb.payment_status === 'waived' && nb.job_title === 'Chief Information Officer' && nb.city === 'Pune', r.text + ' ' + JSON.stringify(nb));
const r2 = await hit('GET', '/api/admin/net/hosted?ev=2', undefined, ADMIN);
check('…marks them a Hosted Buyer', (r2.json?.people || []).some((p) => p.email === 'newbuyer@bank.example'), r2.text);
const welcome = sent.find((m) => m.to === 'newbuyer@bank.example');
check('…and emails one welcome with the entry pass link, greeting them by title', !!welcome && /^You are a Hosted Buyer/.test(welcome.subject) && new RegExp('/delhi-pass/' + nb.id + '\\.').test(welcome.html) && /Meet at least six exhibitors/.test(welcome.html) && /Dr\. Anil/.test(welcome.html) && /free for you/.test(welcome.html), welcome ? welcome.html.replace(/<[^>]+>/g, ' ').slice(0, 600) : mails());
check('…the application is Won, and Email entry passes will not send them a second', q('SELECT status FROM inquiries WHERE id = ?', hb1)[0]?.status === 'won'
  && q("SELECT 1 FROM admin_audit WHERE action = 'delhi.pass_sent' AND CAST(entity_id AS TEXT) = ?", String(nb.id)).length === 1, 'status/audit');
check('…and the answer says it plainly', /^Approved\. Dr\. Anil Kapoor now has a free VIP Pass/.test(r.json?.message || '') && /welcome email with the entry pass went to newbuyer@bank\.example/.test(r.json?.message || ''), r.json?.message);
sent.length = 0;
r = await hit('POST', '/api/admin/hosted-buyers/approve', { inquiry_id: hb1, dry: true }, ADMIN);
check('pressing it again says it is done, and sends nothing', r.json?.done === true && !sent.some((m) => m.to === 'newbuyer@bank.example'), r.text);
const hb1b = await apply('newbuyer@bank.example', 'Dr. Anil Kapoor');
sent.length = 0;
r = await hit('POST', '/api/admin/hosted-buyers/approve', { inquiry_id: hb1b, dry: true }, ADMIN);
check('a second application from someone approved asks only to set it to Won', !r.json?.done && /already a Hosted Buyer.*Won as well/s.test(r.json?.confirm || ''), r.text);
r = await hit('POST', '/api/admin/hosted-buyers/approve', { inquiry_id: hb1b }, ADMIN);
check('…and doing it sets it Won, with no second email and no second pass', q('SELECT status FROM inquiries WHERE id = ?', hb1b)[0]?.status === 'won' && !sent.some((m) => m.to === 'newbuyer@bank.example' && /Hosted Buyer/.test(m.subject))
  && q("SELECT COUNT(*) AS n FROM attendees WHERE email = 'newbuyer@bank.example'")[0].n === 1 && /welcome email went earlier/.test(r.json?.message || ''), r.text);
// Meera holds a free Delhi Visitor Pass: it is raised. Vikram paid for a Delegate Pass: it is kept.
const hb2 = await apply('p3@example.com', 'Meera Visitor');
r = await hit('POST', '/api/admin/hosted-buyers/approve', { inquiry_id: hb2 }, ADMIN);
const meera = q('SELECT badge_type, payment_status FROM attendees WHERE id = 3')[0];
check('a free Visitor Pass is raised to a free VIP Pass', r.json?.plan === 'raise' && meera.badge_type === 'VIP Pass' && meera.payment_status === 'waived' && /Visitor Pass is now a free VIP Pass/.test(r.json?.message || ''), r.text);
const hb3 = await apply('p6@example.com', 'Vikram Vendor');
sent.length = 0;
r = await hit('POST', '/api/admin/hosted-buyers/approve', { inquiry_id: hb3 }, ADMIN);
const vik = q('SELECT badge_type, payment_status FROM attendees WHERE id = 6')[0];
check('a Delegate Pass someone paid for is kept, and they still get the mark and the email', r.json?.plan === 'keep' && vik.badge_type === 'Delegate Pass' && vik.payment_status === 'paid'
  && sent.some((m) => m.to === 'p6@example.com' && /^You are a Hosted Buyer/.test(m.subject)) && /keeps their Delegate Pass/.test(r.json?.message || ''), r.text);
r = await hit('POST', '/api/admin/hosted-buyers/approve', { inquiry_id: q("SELECT id FROM inquiries WHERE inquiry_type <> 'hosted_buyer' LIMIT 1")[0]?.id || 999999 }, ADMIN);
check('anything but a Hosted Buyer application is refused', r.status === 400 || r.status === 404, r.status);

// ---- Searching the app for people and exhibitors with long words (27 Dec 2026) ----
{
  const NAME = 'Venkatanarasimharajuvaripeta Subrahmanyam Chandrasekaran', ORG = 'National Institute for Advanced Semiconductor Research and Education', HINDI = 'भारतीय कृत्रिम बुद्धिमत्ता अनुसंधान संस्थान नई दिल्ली';
  const LONG = 'early detection of crop disease with artificial intelligence';
  person(34, NAME, 3, { company: ORG, job_title: 'Dean 100% online', interests: LONG + ', robotics' });
  person(35, 'Hari Hindi', 3, { company: HINDI, interests: LONG });
  const find = async (qs) => { const x = await hit('GET', '/api/events/3/attendees?limit=100&' + qs, undefined, as(31)); return x.status === 200 ? listOf(x.json).map((p) => Number(p.id)).sort((a, b) => a - b).join() : 'status ' + x.status; };
  const by = (k, v) => find(k + '=' + encodeURIComponent(v));
  const got = { name: await by('search', NAME), org: await by('search', ORG.toUpperCase()), hindi: await by('search', HINDI), interest: await by('interest', LONG), none: await by('search', 'nobody at this event has a name or a company anything like this one') };
  check('a long name, a long organisation in capitals and one in Hindi each find their person; nobody is an empty list', got.name === '34' && got.org === '34' && got.hindi === '35' && got.interest === '34,35' && got.none === '', JSON.stringify(got));
  const short = { part: await by('search', 'CHANDRASEK'), title: await by('search', 'DEAN'), pass: await by('role', 'delegate pass'), percent: await by('search', '100%'), wild: await by('search', 'S%a Summit') };
  check('short words work as before in any case, and a percent sign is only a percent sign', short.part === '34' && short.title === '34' && short.pass.split(',').includes('32') && short.percent === '34' && short.wild === '', JSON.stringify(short));
  let x = await hit('GET', '/api/events/3/suggested-attendees', undefined, as(35));
  check('someone with a long interest gets their suggested people, the one who shares it among them', x.status === 200 && listOf(x.json).some((p) => Number(p.id) === 34), x.status + ' ' + x.text.slice(0, 200));
  db.run("INSERT INTO exhibitors (event_id, company_name, products, category) VALUES (3, ?, 'Wafer inspection', 'Hardware')", [ORG]);
  const stand = async (w) => { const e = await hit('GET', '/api/events/3/exhibitors?search=' + encodeURIComponent(w), undefined, ADMIN); return e.status === 200 ? listOf(e.json).map((v) => v.company_name).join('|') : 'status ' + e.status; };
  const st = { long: await stand(ORG.toLowerCase()), short: await stand('WAFER'), none: await stand('no stand in the hall sells anything that sounds at all like this') };
  check('an exhibitor is found by its long name and by a product; none is an empty list', st.long === ORG && st.short === ORG && st.none === '', JSON.stringify(st));
  env.AI = { async run() { return { response: JSON.stringify({ goals: [], industries: [], roles: [], keywords: [HINDI], city: '' }) }; } };
  person(36, 'Lata Lab', 2, { company: HINDI });
  x = await hit('POST', '/api/net/concierge', { q: HINDI }, as(1));
  delete env.AI;
  check('"Find people for me" in Hindi answers with the person', x.status === 200 && (x.json?.people || []).some((p) => Number(p.id) === 36), x.status + ' ' + x.text.slice(0, 200));
}

console.log(fails ? `\n${fails} FAILED` : '\nall passed');
process.exit(fails ? 1 : 0);
