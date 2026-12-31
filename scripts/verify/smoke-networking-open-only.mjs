// Built-worker checks of the networking fixes of 31 Dec 2026, on real SQLite (sql.js) with the
// production schema plus migration 0072:
//  - only a request that is still open can be answered from the app: a withdrawn or declined
//    connection, a declined or cancelled meeting and a blocked
//    pair are refused, and a second tap mails nobody;
//  - the "accepted" email and the page after Accept name Mumbai's days and boardrooms only for
//    Mumbai while it is still ahead: Delhi gets its own days;
//  - the sender's LinkedIn is a link on the one-tap page only when it is a web address, and a
//    profile link is saved only as a web address;
//  - an open chat marks only unread messages as read;
//  - the page script shortens a name without a pattern and shows no "Offline".
// Run after `npm run build`:  node scripts/verify/smoke-networking-open-only.mjs
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { sessionCookie } from './pay-db.mjs';
const require = createRequire(import.meta.url);
const initSqlJs = require('sql.js');
const worker = (await import(new URL('../../dist/_worker.js?' + Date.now(), import.meta.url).href)).default;

const SQL = await initSqlJs();
const db = new SQL.Database();
db.exec(readFileSync(new URL('./prod-schema.sql', import.meta.url), 'utf8'));
// The block table (migration 0072), in place before the first request: the worker remembers for a
// minute which tables exist.
db.exec(readFileSync(new URL('../../migrations/0072_networking_plus.sql', import.meta.url), 'utf8'));
const clean = (a) => a.map(v => (v === undefined ? null : typeof v === 'boolean' ? Number(v) : v));
const rows = (sql, args) => { const st = db.prepare(sql); st.bind(args); const out = []; while (st.step()) out.push(st.getAsObject()); st.free(); return out; };
const readMarks = [];
const D1 = {
  prepare(sql) {
    let args = [];
    const s = {
      bind(...a) { args = clean(a); return s; },
      async first() { return rows(sql, args)[0] || null; },
      async all() { return { results: rows(sql, args) }; },
      async run() {
        db.run(sql, args);
        const changes = db.getRowsModified();
        if (/UPDATE messages SET is_read/.test(sql)) readMarks.push(changes);
        return { meta: { last_row_id: db.exec('SELECT last_insert_rowid()')[0].values[0][0], changes } };
      },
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
const q = (sql, ...a) => rows(sql, clean(a));
let fails = 0;
const check = (n, ok, d) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  <- ' + String(d).slice(0, 700))); if (!ok) fails++; };

db.run("INSERT INTO events (id, title, start_date, end_date) VALUES (1, 'Bharat AI Innovation 2026', '2026-11-20', '2026-11-21')");
db.run("INSERT INTO events (id, title, start_date, end_date) VALUES (2, 'Bharat AI Innovation Delhi 2027', '2027-07-28', '2027-07-29')");
const person = (id, name, ev = 2, extra = {}) => {
  const row = { id, event_id: ev, name, email: 'p' + id + '@example.com', mobile: '98300' + String(id).padStart(5, '0'), company: 'Co ' + id,
    job_title: 'Director', industry: 'Software & SaaS', interests: 'ml', badge_type: 'Delegate Pass', payment_status: 'paid', main_event: 1, ...extra };
  const cols = Object.keys(row);
  db.run(`INSERT INTO attendees (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`, clean(cols.map(k => row[k])));
};
// Delhi (event 2)
person(1, 'Asha Sender');
person(2, 'Ravi Receiver');
person(3, 'Meera Third');
person(4, 'Kabir Fourth');
person(5, 'Neha Fifth', 2, { linkedin_url: 'javascript:alert(1)' });
person(6, 'Arjun Sixth', 2, { linkedin_url: 'https://www.linkedin.com/in/arjun-sixth' });
// Mumbai (event 1), which is over
person(11, 'Mumbai Sender', 1);
person(12, 'Mumbai Receiver', 1);

const NOTE = 'I would like to compare notes on how your team applies machine learning to claims, and where it goes next year.';
const connect = (from, to) => hit('POST', '/api/connections', { from_attendee_id: from, to_attendee_id: to, message: NOTE }, as(from));
const connStatus = (id) => q('SELECT status FROM connections WHERE id = ?', id)[0]?.status;
const meetStatus = (id) => q('SELECT status FROM meetings WHERE id = ?', id)[0]?.status;
const answerConn = (id, status, who) => hit('PUT', '/api/connections/' + id, { status }, as(who));
const answerMeet = (id, status, who) => hit('PUT', '/api/meetings/' + id, { status }, as(who));
const linkIn = (html, kind) => { const m = String(html).match(new RegExp('https://[^"]+/' + kind + '/([^"]+)"')); return m ? decodeURIComponent(m[1]) : ''; };
const connId = (from, to) => q('SELECT id FROM connections WHERE from_attendee_id = ? AND to_attendee_id = ?', from, to)[0]?.id;

// ---- 1. a connection request is answered only while it is open ----
sent.length = 0;
let r = await connect(1, 2);
const c12 = connId(1, 2);
const tok12 = linkIn(sent.find((m) => m.to === 'p2@example.com')?.html, 'c');
check('a request is made and its email carries a one-tap link', r.status < 300 && !!c12 && !!tok12, r.status + ' ' + r.text.slice(0, 200));
sent.length = 0;
r = await answerConn(c12, 'accepted', 2);
check('the person asked accepts an open request in the app', r.status === 200 && connStatus(c12) === 'accepted', r.status + ' ' + r.text);
const acceptedMail = sent.find((m) => m.to === 'p1@example.com');
check('the sender is told once', sent.filter((m) => m.to === 'p1@example.com').length === 1, JSON.stringify(sent.map((m) => m.to + ' ' + m.subject)));
check('a Delhi sender is told Delhi\'s days, not Mumbai\'s days or rooms', !!acceptedMail && /28 or 29 July/.test(acceptedMail.html) && !/20th or 21st/.test(acceptedMail.html) && !/WTC boardrooms/.test(acceptedMail.html), acceptedMail && acceptedMail.html.slice(0, 900));
const n1 = sent.length;
r = await answerConn(c12, 'accepted', 2);
check('a second tap on Accept is a quiet yes and mails nobody', r.status === 200 && sent.length === n1, r.status + ' ' + sent.length);
r = await answerConn(c12, 'declined', 2);
check('an accepted request cannot be declined afterwards', r.status === 409 && r.json?.code === 'not_open' && connStatus(c12) === 'accepted', r.status + ' ' + r.text);

await connect(3, 2);
const c32 = connId(3, 2);
db.run("UPDATE connections SET status = 'withdrawn' WHERE id = ?", [c32]);
sent.length = 0;
r = await answerConn(c32, 'accepted', 2);
check('a withdrawn request cannot be accepted, and nobody is mailed', r.status === 409 && r.json?.code === 'not_open' && connStatus(c32) === 'withdrawn' && sent.length === 0, r.status + ' ' + r.text + ' ' + sent.length);

await connect(4, 2);
const c42 = connId(4, 2);
r = await answerConn(c42, 'declined', 2);
check('an open request can be declined', r.status === 200 && connStatus(c42) === 'declined', r.status + ' ' + r.text);
sent.length = 0;
r = await answerConn(c42, 'accepted', 2);
check('a declined request cannot be accepted later', r.status === 409 && connStatus(c42) === 'declined' && sent.length === 0, r.status + ' ' + r.text);
r = await answerConn(c42, 'accepted', 4);
check('the sender still cannot answer their own request', r.status === 403, r.status + ' ' + r.text);

await connect(1, 3);
const c13 = connId(1, 3);
db.run("INSERT INTO net_blocks (blocker_id, blocked_id) VALUES (3, 1)");
sent.length = 0;
r = await answerConn(c13, 'accepted', 3);
check('a request between two people with a block cannot be accepted', r.status === 403 && connStatus(c13) === 'pending' && sent.length === 0, r.status + ' ' + r.text);
r = await answerConn(c13, 'declined', 3);
check('it can still be declined', r.status === 200 && connStatus(c13) === 'declined', r.status + ' ' + r.text);
db.run('DELETE FROM net_blocks');
r = await answerConn(999999, 'accepted', 2);
check('a request that does not exist is "not found"', r.status === 404, r.status + ' ' + r.text);

// ---- 2. Mumbai, now over: no days, no boardrooms ----
await connect(11, 12);
const cM = connId(11, 12);
sent.length = 0;
r = await answerConn(cM, 'accepted', 12);
const mumbaiMail = sent.find((m) => m.to === 'p11@example.com');
check('a Mumbai request can still be accepted', r.status === 200 && connStatus(cM) === 'accepted', r.status + ' ' + r.text);
check('its email no longer names the two days or the boardrooms', !!mumbaiMail && /accepted your connection request\. You can message them now\./.test(mumbaiMail.html) && !/20th or 21st/.test(mumbaiMail.html) && !/WTC boardrooms/.test(mumbaiMail.html) && !/pick a time/.test(mumbaiMail.html), mumbaiMail && mumbaiMail.html.slice(0, 900));

// ---- 3. the page after Accept, and the sender's LinkedIn ----
r = await hit('GET', '/c/' + encodeURIComponent(tok12));
check('the Delhi page after Accept has no Mumbai boardrooms', r.status === 200 && /You are connected with Asha Sender/.test(r.text) && !/WTC boardrooms/.test(r.text) && !/private boardroom/.test(r.text) && /Message them/.test(r.text), r.status + ' ' + r.text.slice(0, 300));
sent.length = 0;
await connect(5, 2);
const tok52 = linkIn(sent.find((m) => m.to === 'p2@example.com')?.html, 'c');
r = await hit('GET', '/c/' + encodeURIComponent(tok52));
check('a sender\'s link that is not a web address is not printed as a link', r.status === 200 && /Neha Fifth/.test(r.text) && !/javascript:alert/.test(r.text) && !/View their LinkedIn/.test(r.text), r.status + ' ' + (r.text.match(/.{80}javascript.{80}/) || [''])[0]);
sent.length = 0;
await connect(6, 2);
const tok62 = linkIn(sent.find((m) => m.to === 'p2@example.com')?.html, 'c');
r = await hit('GET', '/c/' + encodeURIComponent(tok62));
check('a web address is', r.status === 200 && /href="https:\/\/www\.linkedin\.com\/in\/arjun-sixth"/.test(r.text) && /View their LinkedIn/.test(r.text), r.status);

// ---- 4. profile links are saved as web addresses ----
const save = (id, body) => hit('PUT', '/api/attendees/' + id + '/profile', body, as(id));
const link = (id, col) => q(`SELECT ${col} AS v FROM attendees WHERE id = ?`, id)[0]?.v;
r = await save(1, { linkedin_url: 'javascript:alert(1)' });
check('a script link is refused', r.status === 400 && /https:\/\//.test(r.json?.error || '') && !link(1, 'linkedin_url'), r.status + ' ' + r.text + ' ' + link(1, 'linkedin_url'));
r = await save(1, { website_url: 'data:text/html,hello' });
check('so is a data link', r.status === 400, r.status + ' ' + r.text);
r = await save(1, { linkedin_url: 'linkedin.com/in/asha-sender', website_url: 'www.example.org' });
check('an address typed without https:// gets it', r.status === 200 && link(1, 'linkedin_url') === 'https://linkedin.com/in/asha-sender' && link(1, 'website_url') === 'https://www.example.org', r.status + ' ' + link(1, 'linkedin_url') + ' ' + link(1, 'website_url'));
r = await save(1, { twitter_url: 'https://x.com/asha', website_url: 'http://example.org/a?b=1' });
check('a full web address is kept as typed', r.status === 200 && link(1, 'twitter_url') === 'https://x.com/asha' && link(1, 'website_url') === 'http://example.org/a?b=1', r.status + ' ' + link(1, 'twitter_url'));
r = await save(1, { twitter_url: '', bio: 'Builds claims models.' });
check('a link can be emptied, and other fields still save', r.status === 200 && link(1, 'twitter_url') === '' && link(1, 'bio') === 'Builds claims models.', r.status + ' ' + r.text);

// ---- 5. a meeting is answered only while it is open ----
const ask = (from, to, when) => hit('POST', '/api/meetings', { requester_id: from, requestee_id: to, title: 'Intro ' + from + '-' + to, meeting_time: when, duration_minutes: 30, location: 'Hall 5', notes: 'About claims AI' }, as(from));
r = await ask(1, 2, '2027-07-28T11:00');
const mA = r.json?.id;
sent.length = 0;
r = await answerMeet(mA, 'accepted', 2);
check('the person asked accepts an open meeting request', r.status === 200 && meetStatus(mA) === 'accepted' && sent.some((m) => m.to === 'p1@example.com'), r.status + ' ' + r.text);
const n2 = sent.length;
r = await answerMeet(mA, 'accepted', 2);
check('a second tap is a quiet yes and mails nobody', r.status === 200 && sent.length === n2, r.status + ' ' + sent.length);
r = await answerMeet(mA, 'declined', 2);
check('an accepted meeting cannot be declined, only cancelled', r.status === 409 && meetStatus(mA) === 'accepted', r.status + ' ' + r.text);
r = await answerMeet(mA, 'cancelled', 1);
check('either side can cancel an accepted meeting', r.status === 200 && meetStatus(mA) === 'cancelled', r.status + ' ' + r.text);
sent.length = 0;
r = await answerMeet(mA, 'accepted', 2);
check('a cancelled meeting cannot be accepted, and nobody is mailed', r.status === 409 && r.json?.code === 'not_open' && meetStatus(mA) === 'cancelled' && sent.length === 0, r.status + ' ' + r.text);

r = await ask(3, 2, '2027-07-28T14:00');
const mB = r.json?.id;
r = await answerMeet(mB, 'declined', 2);
check('an open meeting request can be declined', r.status === 200 && meetStatus(mB) === 'declined', r.status + ' ' + r.text);
r = await answerMeet(mB, 'accepted', 2);
check('a declined one cannot be accepted later', r.status === 409 && meetStatus(mB) === 'declined', r.status + ' ' + r.text);
r = await answerMeet(mB, 'cancelled', 3);
check('nor cancelled', r.status === 409 && meetStatus(mB) === 'declined', r.status + ' ' + r.text);

r = await ask(4, 2, '2027-07-29T10:00');
const mC = r.json?.id;
r = await answerMeet(mC, 'cancelled', 4);
check('the person who asked can cancel an open request', r.status === 200 && meetStatus(mC) === 'cancelled', r.status + ' ' + r.text);

r = await ask(4, 3, '2027-07-29T15:00');
const mD = r.json?.id;
r = await answerMeet(mD, 'declined', 3);
check('an open request can be declined', r.status === 200 && meetStatus(mD) === 'declined', r.status + ' ' + r.text);

r = await ask(6, 4, '2027-07-29T16:00');
const mE = r.json?.id;
db.run("INSERT INTO net_blocks (blocker_id, blocked_id) VALUES (4, 6)");
r = await answerMeet(mE, 'accepted', 4);
check('a meeting between two people with a block cannot be accepted', r.status === 403 && meetStatus(mE) === 'pending', r.status + ' ' + r.text);
db.run('DELETE FROM net_blocks');
r = await answerMeet(999999, 'accepted', 2);
check('a meeting that does not exist is "not found"', r.status === 404, r.status + ' ' + r.text);

// ---- 6. an open chat marks only what is unread ----
const say = (from, to, text) => hit('POST', '/api/messages', { sender_id: from, receiver_id: to, content: text }, as(from));
await say(1, 2, 'Hello Ravi');
await say(1, 2, 'Are you free at eleven');
readMarks.length = 0;
r = await hit('GET', '/api/messages/2/1', undefined, as(2));
check('opening a chat marks its unread messages as read', r.status === 200 && readMarks[0] === 2 && q('SELECT COUNT(*) AS n FROM messages WHERE receiver_id = 2 AND is_read = 0')[0].n === 0, r.status + ' ' + JSON.stringify(readMarks));
r = await hit('GET', '/api/messages/2/1', undefined, as(2));
check('the next look writes nothing', r.status === 200 && readMarks[1] === 0, JSON.stringify(readMarks));
await say(1, 2, 'One more');
r = await hit('GET', '/api/messages/2/1', undefined, as(2));
check('a new message is marked, and only that one', r.status === 200 && readMarks[2] === 1, JSON.stringify(readMarks));
r = await hit('GET', '/api/messages/1/2', undefined, as(1));
check('the sender opening the chat does not mark the receiver\'s messages', r.status === 200, r.status);

// ---- 7. the page and its script ----
r = await hit('GET', '/app.js');
check('the page script shortens a name without a pattern', r.status === 200 && !/split\(\/s\+\/\)/.test(r.text) && /nameWords/.test(r.text), r.status);
check('it shows no "Offline" and no grey dot', !/'Offline'/.test(r.text) && !/'offline-dot'/.test(r.text) && /online-dot/.test(r.text), (r.text.match(/.{60}offline-dot.{60}/) || [''])[0]);
r = await hit('GET', '/app');
check('the page asks for the corrected style file', r.status === 200 && /app-design\.css\?v=20261231/.test(r.text), r.status);
const css = readFileSync(new URL('../../public/css/app-design.css', import.meta.url), 'utf8');
check('on a phone the "Make my picture" span gets the whole row, like a button', /\.ap-card-body > p, \.ap-card-body > button, \.ap-card-body > span \{ grid-column: 1 \/ -1;/.test(css), 'rule not found');

console.log(fails ? `\n${fails} FAILED` : '\nall passed');
process.exit(fails ? 1 : 0);
