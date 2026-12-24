// Built-worker checks of Bharti learns (19 Dec 2026, src/routes/bharti.ts, migration 0078): the
// review door Claude uses every 36 hours (its own secret), drafts kept as proposed and never
// reaching Bharti before approval, Admin -> Bharti -> To review (approve as written or edited,
// [FILL] blocks approval, a fix changes its note, off switches it off, reject), on real SQLite.
// 24 Dec 2026: who is told (the tab's email, else the enquiries inbox), reminders, a late review
// and one that did not finish, a fix keeps a note on or off, a newer note and an unchecked
// number need a second yes, one draft per note, the team's own replies, a late thumbs down,
// the run history, and the runner's locked-down Claude session.
// Run after `npm run build`:  node scripts/verify/smoke-bharti-review.mjs
import { readFileSync } from 'node:fs';
import { createHmac } from 'node:crypto';
import { createRequire } from 'node:module';
import { sessionCookie } from './pay-db.mjs';
const require = createRequire(import.meta.url);
const initSqlJs = require('sql.js');
const ROOT = new URL('../../', import.meta.url);
const read = (p) => readFileSync(new URL(p, ROOT), 'utf8');
const worker = (await import(new URL('dist/_worker.js?' + Date.now(), ROOT).href)).default;

const SQL = await initSqlJs();
const db = new SQL.Database();
db.exec(read('scripts/verify/prod-schema.sql'));
const clean = (a) => a.map(v => (v === undefined ? null : typeof v === 'boolean' ? Number(v) : v));
const rows = (sql, args = []) => { const st = db.prepare(sql); st.bind(clean(args)); const out = []; while (st.step()) out.push(st.getAsObject()); st.free(); return out; };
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
  // As D1 does: the statements in order, each with its own meta (the note's id comes from it).
  async batch(list) { const out = []; for (const s of list) out.push(await s.run()); return out; },
  async exec(sql) { db.exec(sql); return { count: 1 }; },
};

// ---------- the outside world, played ----------
const SITE = 'https://bharataiinnovation.com';
const PHONE = '106540352242922', SECRET = '0123456789abcdef0123456789abcdef';
const mail = [], meta = [];
let graphAnswer = 202; // what Microsoft Graph answers a sendMail
let wam = 0;
globalThis.fetch = async (url, init = {}) => {
  const u = String(url && url.url ? url.url : url);
  if (u.includes('elasticemail.com')) { mail.push(JSON.parse(init.body)); return new Response(JSON.stringify({ MessageID: 'm' + mail.length }), { status: 200 }); }
  // Our Outlook mailbox (Graph sendMail), written down in Elastic's shape so every check reads one list.
  if (u.startsWith('https://login.microsoftonline.com/')) return Response.json({ access_token: 'tok-1', expires_in: 3600 });
  if (u.startsWith('https://graph.microsoft.com/')) {
    if (graphAnswer !== 202) return new Response('{"error":{"code":"ErrorServerBusy"}}', { status: graphAnswer });
    const m = JSON.parse(init.body).message, ad = (l) => (l || []).map(x => x.emailAddress.address);
    mail.push({ via: 'outlook', mailbox: decodeURIComponent(u.split('/users/')[1].split('/')[0]), Recipients: { To: ad(m.toRecipients), BCC: ad(m.bccRecipients) },
      Content: { From: '"' + m.from.emailAddress.name + '" <' + m.from.emailAddress.address + '>', Subject: m.subject, Body: [{ Content: m.body.content }] } });
    return new Response(null, { status: 202 });
  }
  if (u.startsWith('https://graph.facebook.com/')) {
    const body = typeof init.body === 'string' ? JSON.parse(init.body) : init.body;
    meta.push({ path: u.replace(/^https:\/\/graph\.facebook\.com\/v\d+\.\d\//, ''), body });
    return new Response(JSON.stringify({ messaging_product: 'whatsapp', messages: [{ id: 'wamid.B' + (++wam) }] }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  }
  return new Response('{}', { status: 200, headers: { 'Content-Type': 'application/json' } });
};
const LLMS = read('public/llms.txt');
let llmsReads = 0;
const ASSETS = { async fetch(req) { const p = new URL(req.url).pathname; if (p === '/llms.txt') { llmsReads++; return new Response(LLMS, { status: 200 }); } return new Response('not here', { status: 404 }); } };
// Workers AI: `reply` is what the next run answers; a function gets the system prompt and the question.
let reply = null; const calls = [];
const AI = { run: async (model, input) => {
  const sys = input.messages[0].content, q = input.messages[input.messages.length - 1].content;
  calls.push({ model, sys, q, messages: input.messages });
  const r = typeof reply === 'function' ? reply(sys, q, model) : reply;
  if (r instanceof Error) throw r;
  return { response: r };
} };
// The line of the facts that holds a word, as the model would find it.
const factWith = (sys, re) => (sys.split('\n').find(l => /^\[[A-Z]\d+\] /.test(l) && re.test(l)) || '');
const idOf = (l) => (/^\[([A-Z]\d+)\]/.exec(l) || [])[1] || '';

const base = { ADMIN_SECRET: 'bh-admin', BHARTI_REVIEW_SECRET: 'rv-0123456789abcdef0123456789', SESSION_SECRET: 'bh-session', ELASTIC_EMAIL_API_KEY: 'played', DB: D1, ASSETS,
  WHATSAPP_TOKEN: 'EAAG' + 'x9Zq'.repeat(20), WHATSAPP_PHONE_ID: PHONE, WHATSAPP_APP_SECRET: SECRET,
  MS_TENANT_ID: 'tenant-1', MS_CLIENT_ID: 'client-1', MS_CLIENT_SECRET: 'secret-1' };
let envNow = { ...base };
const env = new Proxy({}, { get: (t, k) => envNow[k], has: (t, k) => k in envNow });
const pending = [];
const ctx = { waitUntil(p) { pending.push(Promise.resolve(p).catch(() => {})); }, passThroughOnException() {} };
const settle = async () => { while (pending.length) await pending.shift(); };
let ipN = 0;
const hit = async (method, path, body, headers = {}) => {
  const { cf, ...hs } = headers; // headers.cf: the place Cloudflare would put on the request
  const req = new Request(SITE + path, { method, headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': hs.ip || '203.0.113.' + (++ipN % 250), ...hs },
    body: body === undefined ? undefined : JSON.stringify(body) });
  if (cf) Object.defineProperty(req, 'cf', { value: cf });
  const res = await worker.fetch(req, env, ctx);
  await settle();
  const text = await res.text(); let json = null; try { json = JSON.parse(text); } catch {}
  return { status: res.status, text, json, headers: res.headers };
};
const admin = (method, path, body) => hit(method, path, body, { Authorization: 'Bearer bh-admin', 'X-Admin-Actor': 'Asha (team)' });
const ask = (q, extra = {}, headers = {}) => hit('POST', '/api/bharti/chat', { q, page: '/', ...extra }, headers);
let fails = 0, passes = 0;
const check = (n, ok, d) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  <- ' + String(d).slice(0, 600))); if (ok) passes++; else fails++; };

db.run("INSERT INTO events (id, title, start_date, end_date) VALUES (1, 'Bharat AI Innovation 2026', '2026-11-20', '2026-11-21')");
let r;

// ---------- before migration 0078 ----------
db.exec(read('migrations/0077_bharti.sql'));
const RV = 'rv-0123456789abcdef0123456789';
const door = (method, path, body, secret = RV) => hit(method, path, body, secret ? { Authorization: 'Bearer ' + secret } : {});
r = await door('GET', '/api/bharti-review/questions');
check('before 0078: the review door says so and gives the command', r.status === 409 && /0078_bharti_review\.sql/.test(r.json?.command || ''), r.text);
r = await admin('GET', '/api/admin/bharti/review');
check('before 0078: Admin -> To review shows the command, and that the secret is set', r.status === 200 && r.json?.ready === false && /0078/.test(r.json.command) && r.json.secret === true, r.text);
db.exec(read('migrations/0078_bharti_review.sql'));
db.exec(read('migrations/0078_bharti_review.sql'));
check('migration 0078 runs twice without harm', rows("SELECT name FROM sqlite_master WHERE name = 'bharti_suggestions'").length === 1, '');

// ---------- the door: its own secret, nothing else ----------
check('the review door refuses no secret, a wrong one, and the admin secret', (await door('GET', '/api/bharti-review/questions', undefined, '')).status === 401
  && (await door('GET', '/api/bharti-review/questions', undefined, RV.replace(/.$/, 'x'))).status === 401
  && (await door('GET', '/api/bharti-review/questions', undefined, 'bh-admin')).status === 401, '');
envNow = { ...base }; delete envNow.BHARTI_REVIEW_SECRET;
r = await door('GET', '/api/bharti-review/questions');
const closed = r.status === 503;
r = await admin('GET', '/api/admin/bharti/review');
check('without BHARTI_REVIEW_SECRET on the site the door is closed (503) and Admin says so', closed && r.json?.secret === false, r.text);
envNow = { ...base };
check('To review is for the team only', (await hit('GET', '/api/admin/bharti/review')).status === 401 && (await hit('POST', '/api/admin/bharti/review/1/approve', {})).status === 401, '');

// ---------- questions since the last review ----------
const msg = (chat, surface, question, answer, answered, intent, helpful = null) => {
  db.run("INSERT INTO bharti_messages (chat, surface, page, question, answer, answered, intent, helpful, facts, ip_hash) VALUES (?, ?, '/', ?, ?, ?, ?, ?, '[]', 'secret-hash')", [chat, surface, question, answer, answered, intent, helpful]);
  return db.exec('SELECT last_insert_rowid()')[0].values[0][0];
};
const m1 = msg('BH-AAAAAA', 'site', 'how to reach bharat ai team over call', "I don't know that.", 0, 'travel');
const m2 = msg('BH-AAAAAA', 'site', 'and on whatsapp?', 'Our WhatsApp is 919137369984.', 1, 'info', -1);
const m3 = msg('BH-BBBBBB', 'site', 'Can I buy a ticket at the venue?', 'Passes are sold online.', 1, 'pass');
msg('BH-CCCCCC', 'try', 'a test from admin', 'x', 1, 'info');
msg('BH-DDDDDD', 'site', '[Talk to our team: booth]', 'Filed', 1, 'lead');
db.run("INSERT INTO bharti_knowledge (question, answer, link, active, updated_by) VALUES ('Where is Delhi 2027?', 'At Bharat Mandapam.', NULL, 1, 'Asha')");
const note1 = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
r = await door('GET', '/api/bharti-review/questions');
const qs = r.json?.questions || [];
check('the review reads the real questions only (no Admin tests, no leads), in order, with the turn before a follow-up, and no connection hash',
  r.status === 200 && qs.map(x => x.id).join() === [m1, m2, m3].join() && qs[1].before?.question === 'how to reach bharat ai team over call' && qs[0].before === null
  && !r.text.includes('secret-hash') && r.json.last_id === m3 && r.json.knowledge.length === 1 && r.json.after === 0, r.text);

// ---------- drafts ----------
db.run("INSERT INTO app_settings (key, value) VALUES ('inquiry_notify_email', 'team@bharataiinnovation.com')");
r = await admin('GET', '/api/admin/bharti/review');
check('with no email saved on the tab, notes go to the enquiries inbox, and the tab says so', r.json?.notify?.to === 'team@bharataiinnovation.com' && r.json.notify.fallback === true, r.text);
r = await admin('PUT', '/api/admin/bharti/review/settings', { email: 'organiser@aegis,edu.in' });
check('the email for "drafts are waiting" is checked', r.status === 400 && r.json?.field === 'email', r.text);
r = await admin('PUT', '/api/admin/bharti/review/settings', { email: 'organiser@aegis.edu.in' });
check('the email is saved', r.status === 200 && r.json?.email === 'organiser@aegis.edu.in' && r.json.notify.fallback === false, r.text);
const tooMany = Array.from({ length: 26 }, (_, i) => ({ kind: 'new', question: 'Question number ' + i, answer: 'An answer here.' }));
check('at most 25 drafts in one review', (await door('POST', '/api/bharti-review/drafts', { drafts: tooMany, reviewed_to: m3 })).status === 400, '');
check('reviewed_to cannot pass the last question', (await door('POST', '/api/bharti-review/drafts', { drafts: [], reviewed_to: m3 + 50 })).status === 400, '');
db.run("INSERT INTO bharti_knowledge (question, answer, link, active, updated_by) VALUES ('Is parking free?', 'Parking is free for everyone.', NULL, 1, 'Asha')");
const note2 = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
const notesBefore = rows('SELECT COUNT(*) AS n FROM bharti_knowledge')[0].n;
mail.length = 0;
r = await door('POST', '/api/bharti-review/drafts', { reviewed_to: m3, run: 'review 19 Dec', read: 3, summary: 'Three gaps: phone, WhatsApp, buying at the venue.', drafts: [
  { kind: 'new', question: 'How can I call the Bharat AI team?', answer: 'Call us on [FILL: the team phone number], Monday to Saturday.', message_ids: [m1, m2], reason: 'Two people asked for a phone number; she had none.', sources: ['public/llms.txt: no phone number'] },
  { kind: 'new', question: 'Can I buy a pass at the venue on the day?', answer: 'Passes are sold online only. Buy yours at bharataiinnovation.com/delhi-register.', link: '/delhi-register', message_ids: [m3], reason: 'Her answer was right but did not give the page.', sources: ['public/llms.txt: Passes'] },
  { kind: 'new', question: 'can I buy a pass at the venue on the day', answer: 'Same again.' },
  { kind: 'fix', knowledge_id: note1, question: 'Where is Delhi 2027 held?', answer: 'At Bharat Mandapam, Pragati Maidan, New Delhi, on 28 and 29 July 2027.', reason: 'The note had no dates.' },
  { kind: 'off', knowledge_id: note1, question: 'Where is Delhi 2027?', reason: 'A second draft for the same note.' },
  { kind: 'fix', knowledge_id: 9999, question: 'Nothing', answer: 'Nothing here.' },
  { kind: 'off', knowledge_id: note2, question: 'Is parking free?', reason: 'Testing the switch off.' },
  { kind: 'new', question: 'x', answer: 'too short a question' },
] });
check('drafts are kept as proposed: a twice-asked question once, a second draft for one note, a missing note and a broken draft skipped, the mark moved',
  r.status === 201 && r.json?.added === 4 && r.json.skipped.length === 4 && r.json.skipped.some(x => /already waiting/.test(x)) && r.json.reviewed_to === m3 && r.json.waiting === 4
  && rows("SELECT COUNT(*) AS n FROM bharti_suggestions WHERE status = 'proposed'")[0].n === 4, r.text);
check('nothing reaches Bharti before approval: her notes are unchanged', rows('SELECT COUNT(*) AS n FROM bharti_knowledge')[0].n === notesBefore
  && rows('SELECT answer FROM bharti_knowledge WHERE id = ?', [note1])[0].answer === 'At Bharat Mandapam.', '');
check('the organiser gets one email that drafts are waiting', r.json.emailed === true && mail.length === 1 && /Bharti: 4 answers to review/.test(mail[0].Content.Subject)
  && mail[0].Recipients.To.includes('organiser@aegis.edu.in') && /Three gaps/.test(mail[0].Content.Body[0].Content), JSON.stringify(mail[0] || {}).slice(0, 400));
check('a draft with [FILL] says what is missing', rows("SELECT needs_fact FROM bharti_suggestions WHERE question LIKE 'How can I call%'")[0].needs_fact.length > 5, '');
r = await door('GET', '/api/bharti-review/questions');
check('the next review starts after the mark, sees the drafts still waiting, and gets the site as Bharti reads it', r.status === 200 && r.json.questions.length === 0 && r.json.drafts.length === 4
  && r.json.site.length > 50 && r.json.site.some(l => /Bharat Mandapam/.test(l)) && r.json.house.length > 3 && r.json.late_feedback.length === 1 && r.json.late_feedback[0].id === m2, r.text.slice(0, 600));
r = await door('POST', '/api/bharti-review/drafts', { reviewed_to: m1, seen_down: [m2], drafts: [{ kind: 'new', question: 'How can I call the Bharat AI team?', answer: 'Again.' }] });
check('the same draft is not proposed twice, and the mark never moves back', r.json?.added === 0 && /already/.test(r.json.skipped[0]) && r.json.reviewed_to === m3 && r.json.emailed === false && r.json.reminded === false, r.text);
r = await door('GET', '/api/bharti-review/questions');
check('a thumbs down shown to one review is not shown to the next', r.json?.late_feedback.length === 0, JSON.stringify(r.json?.late_feedback));
// A thumbs down that arrives after its question was reviewed.
db.run('UPDATE bharti_messages SET helpful = -1 WHERE id = ?', [m3]);
r = await door('GET', '/api/bharti-review/questions');
check('a thumbs down given after its question was reviewed comes back for the next review', r.json?.late_feedback.map(x => x.id).join() === String(m3) && r.json.questions.length === 0, r.text.slice(0, 300));

// ---------- Admin -> To review ----------
r = await admin('GET', '/api/admin/bharti/review');
const W = r.json?.waiting || [];
const dFill = W.find(x => /^How can I call/.test(x.question)), dVenue = W.find(x => /venue/.test(x.question)), dFix = W.find(x => x.kind === 'fix'), dOff = W.find(x => x.kind === 'off');
check('To review lists the 4 drafts, oldest first, with what people asked, Bharti\'s answer then, the note a fix changes, and the [FILL] flag',
  r.status === 200 && W.length === 4 && W[0].id < W[3].id && dFill?.asked.length === 2 && dFill.asked[0].answer === "I don't know that." && dFill.has_fill === true
  && dVenue.link === 'https://bharataiinnovation.com/delhi-register' && dFix?.note_answer === 'At Bharat Mandapam.' && dVenue.sources[0] === 'public/llms.txt: Passes'
  && r.json.numbers_checked === true && dFix.unverified.length === 0 && dFix.note_changed === false && r.json.state.history.length === 2 && r.json.state.history[1].read === 3, r.text.slice(0, 900));
check('the tab does not hand out the review\'s inner marks', r.json.state.seen_down === undefined && r.json.state.reminded_at === undefined, JSON.stringify(r.json.state));

r = await admin('POST', '/api/admin/bharti/review/' + dFill.id + '/approve', {});
check('a draft that still says [FILL] cannot be approved', r.status === 400 && r.json?.field === 'answer' && rows('SELECT status FROM bharti_suggestions WHERE id = ?', [dFill.id])[0].status === 'proposed', r.text);
const typed = { question: 'How can I call the Bharat AI team?', answer: 'Call us on +91 91373 69984, Monday to Saturday, 10 am to 6 pm.' };
r = await admin('POST', '/api/admin/bharti/review/' + dFill.id + '/approve', typed);
check('a number no source holds needs a second yes: nothing is written the first time', r.status === 409 && r.json?.confirm === 'numbers' && r.json.unverified.includes('91373') && r.json.unverified.includes('69984')
  && rows('SELECT status FROM bharti_suggestions WHERE id = ?', [dFill.id])[0].status === 'proposed' && rows('SELECT COUNT(*) AS n FROM bharti_knowledge')[0].n === notesBefore, r.text);
r = await admin('POST', '/api/admin/bharti/review/' + dFill.id + '/approve', { ...typed, numbers_ok: true });
const k1 = rows('SELECT * FROM bharti_knowledge WHERE id = ?', [r.json?.knowledge_id])[0];
check('approving with the fact written in adds the note, from the first question, by the person who approved, marked as edited',
  r.status === 200 && r.json.kind === 'new' && r.json.edited === true && k1?.active === 1 && k1.from_message === m1 && k1.updated_by === 'Asha (team)' && /69984/.test(k1.answer)
  && rows('SELECT status, decided_note, knowledge_id FROM bharti_suggestions WHERE id = ?', [dFill.id])[0].decided_note === 'edited before approving'
  && rows('SELECT knowledge_id FROM bharti_suggestions WHERE id = ?', [dFill.id])[0].knowledge_id === k1.id, r.text);
check('a decided draft cannot be approved again', (await admin('POST', '/api/admin/bharti/review/' + dFill.id + '/approve', {})).status === 409, '');
r = await admin('POST', '/api/admin/bharti/review/' + dVenue.id + '/approve', {});
check('approving as written keeps the page link', r.status === 200 && r.json.edited === false && rows('SELECT link FROM bharti_knowledge WHERE id = ?', [r.json.knowledge_id])[0].link === 'https://bharataiinnovation.com/delhi-register', r.text);

// A fix: the note it names changes; on or off stays as the team left it; a newer hand edit is not overwritten silently.
db.run("UPDATE bharti_suggestions SET created_at = datetime('now', '-1 day') WHERE id = ?", [dFix.id]);
db.run("UPDATE bharti_knowledge SET answer = 'At Bharat Mandapam, Hall 2.', active = 0, updated_by = 'Ravi', updated_at = datetime('now', '-1 hour') WHERE id = ?", [note1]);
r = await admin('GET', '/api/admin/bharti/review');
const dFix2 = r.json.waiting.find(x => x.id === dFix.id);
check('a note changed after its draft was written is flagged on the tab, with who changed it', dFix2?.note_changed === true && dFix2.note_updated_by === 'Ravi' && dFix2.note_active === 0, JSON.stringify(dFix2).slice(0, 400));
r = await admin('POST', '/api/admin/bharti/review/' + dFix.id + '/approve', {});
check('approving that fix asks first and writes nothing', r.status === 409 && r.json?.confirm === 'stale' && /Hall 2/.test(r.json.note.answer)
  && rows('SELECT answer FROM bharti_knowledge WHERE id = ?', [note1])[0].answer === 'At Bharat Mandapam, Hall 2.' && rows('SELECT status FROM bharti_suggestions WHERE id = ?', [dFix.id])[0].status === 'proposed', r.text);
r = await admin('POST', '/api/admin/bharti/review/' + dFix.id + '/approve', { stale_ok: true });
check('with a yes the fix changes the note it names, and a note the team switched off stays off', r.status === 200 && r.json.knowledge_id === note1 && r.json.active === 0
  && /28 and 29 July 2027/.test(rows('SELECT answer FROM bharti_knowledge WHERE id = ?', [note1])[0].answer) && rows('SELECT active FROM bharti_knowledge WHERE id = ?', [note1])[0].active === 0, r.text);
r = await admin('POST', '/api/admin/bharti/review/' + dOff.id + '/reject', { why: 'The note is right now.' });
check('rejecting keeps the note on, with the reason for the next review', r.status === 200 && rows('SELECT active FROM bharti_knowledge WHERE id = ?', [note2])[0].active === 1
  && rows('SELECT status, decided_note, decided_by FROM bharti_suggestions WHERE id = ?', [dOff.id])[0].decided_note === 'The note is right now.', r.text);
check('a rejected draft cannot be rejected or approved again', (await admin('POST', '/api/admin/bharti/review/' + dOff.id + '/reject', {})).status === 409
  && (await admin('POST', '/api/admin/bharti/review/' + dOff.id + '/approve', {})).status === 409, '');
r = await door('POST', '/api/bharti-review/drafts', { reviewed_to: m3, drafts: [{ kind: 'off', knowledge_id: note2, question: 'Is parking free?' }] });
check('a rejected draft is not proposed again', r.json?.added === 0, r.text);
r = await admin('GET', '/api/admin/bharti/review');
check('after deciding: nothing waiting, 4 decided', r.json?.waiting.length === 0 && r.json.decided.length === 4, r.text.slice(0, 400));
// An "off" draft, approved.
db.run("INSERT INTO bharti_suggestions (kind, knowledge_id, question, answer, status) VALUES ('off', ?, 'Is parking free?', '', 'proposed')", [note2]);
const offId = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
r = await admin('POST', '/api/admin/bharti/review/' + offId + '/approve', {});
check('approving an "off" draft switches that note off', r.status === 200 && rows('SELECT active FROM bharti_knowledge WHERE id = ?', [note2])[0].active === 0, r.text);
const audits = rows("SELECT action FROM admin_audit WHERE action LIKE 'bharti.%'").map(a => a.action);
check('every approval and rejection is in the audit log', audits.filter(a => a === 'bharti.knowledge.add').length === 2 && audits.filter(a => a === 'bharti.knowledge.edit').length === 2 && audits.includes('bharti.review.reject'), JSON.stringify(audits));

// A draft left half-approved (the claim was taken, the browser closed): after two minutes it can be approved or rejected, once.
const half = (q) => { db.run("INSERT INTO bharti_suggestions (kind, question, answer, status, decided_by, decided_at) VALUES ('new', ?, 'We open at ten in the morning.', 'approving', 'Ravi', datetime('now', '-5 minutes'))", [q]); return db.exec('SELECT last_insert_rowid()')[0].values[0][0]; };
const h1 = half('When do the doors open in the morning?'), h2 = half('When do the doors close in the evening?');
db.run("INSERT INTO bharti_suggestions (kind, question, answer, status, decided_by, decided_at) VALUES ('new', 'Is there a cloak room at the venue?', 'Yes, at the entrance.', 'approving', 'Ravi', datetime('now'))");
const h3 = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
const nBefore = rows('SELECT COUNT(*) AS n FROM bharti_knowledge')[0].n;
r = await admin('POST', '/api/admin/bharti/review/' + h1 + '/approve', {});
const again = await admin('POST', '/api/admin/bharti/review/' + h1 + '/approve', {});
check('a half-approved draft is approved once: one note, not two', r.status === 200 && again.status === 409 && rows('SELECT COUNT(*) AS n FROM bharti_knowledge')[0].n === nBefore + 1, r.text + again.text);
check('a half-approved draft can be rejected after two minutes, and not while someone is approving it', (await admin('POST', '/api/admin/bharti/review/' + h2 + '/reject', { why: 'not needed' })).status === 200
  && (await admin('POST', '/api/admin/bharti/review/' + h3 + '/reject', {})).status === 409 && (await admin('POST', '/api/admin/bharti/review/' + h3 + '/approve', {})).status === 409, '');
db.run("UPDATE bharti_suggestions SET status = 'rejected' WHERE id = ?", [h3]);

// ---------- chats a team member answered ----------
const live = (chat, intent, question, answer, by) => { db.run("INSERT INTO bharti_messages (chat, surface, page, question, answer, answered, intent, facts) VALUES (?, ?, '/', ?, ?, 1, ?, ?)", [chat, intent === 'team' ? 'team' : 'site', question, answer, intent, by ? JSON.stringify({ by }) : '[]']); return db.exec('SELECT last_insert_rowid()')[0].values[0][0]; };
live('BH-EEEEEE', 'info', 'do you have a coat room', 'I do not have that.', '');
live('BH-EEEEEE', 'wait', '', null, '');
live('BH-EEEEEE', 'live', 'is there a place to keep my bag', null, '');
const t1 = live('BH-EEEEEE', 'team', '', 'Yes, a cloak room is at Gate 4, free for pass holders.', 'Asha Rao');
r = await door('GET', '/api/bharti-review/questions');
const tc = r.json?.team_chats?.[0];
check('the review gets the chats a team member answered in: the visitor, Bharti and the person, in order, and the mark covers them',
  r.json?.team_chats.length === 1 && tc.chat === 'BH-EEEEEE' && tc.turns.map(t => t.who).join() === 'visitor,bharti,visitor,visitor,team' && tc.turns[4].by === 'Asha' && /Gate 4/.test(tc.turns[4].text)
  && r.json.last_id === t1 && r.json.questions.length === 1, JSON.stringify(r.json?.team_chats).slice(0, 500));

// ---------- reminders, a late review, a review that did not finish ----------
db.run("INSERT INTO bharti_suggestions (kind, question, answer, status, created_at) VALUES ('new', 'Is there a cloak room?', 'Yes, at Gate 4.', 'proposed', datetime('now', '-3 days'))");
// The last note about drafts went out three days ago (a reminder comes at most every two days).
const age = (patch) => { const v = JSON.parse(rows("SELECT value FROM app_settings WHERE key = 'bharti_review'")[0].value); db.run("UPDATE app_settings SET value = ? WHERE key = 'bharti_review'", [JSON.stringify({ ...v, ...patch })]); };
r = await door('POST', '/api/bharti-review/drafts', { reviewed_to: t1, drafts: [] });
check('no reminder within two days of the last note about drafts', r.json?.reminded === false && r.json.waiting === 1, r.text);
age({ reminded_at: new Date(Date.now() - 3 * 86400000).toISOString() });
mail.length = 0;
r = await door('POST', '/api/bharti-review/drafts', { reviewed_to: t1, run: 'review 24 Dec', summary: 'No new questions since the last review.', drafts: [] });
check('drafts that have waited two days get a reminder, by email', r.status === 201 && r.json.added === 0 && r.json.waiting === 1 && r.json.reminded === true && mail.length === 1
  && /1 answer still waiting/.test(mail[0].Content.Subject) && /3 days/.test(mail[0].Content.Body[0].Content), r.text + JSON.stringify(mail[0] || {}).slice(0, 300));
r = await door('POST', '/api/bharti-review/drafts', { reviewed_to: t1, drafts: [] });
check('the reminder is not sent again the same day', r.json?.reminded === false && mail.length === 1, r.text);
r = await admin('GET', '/api/admin/bharti/review');
check('the last runs are kept with their summaries, newest first', r.json?.state.history.length === 6 && r.json.state.history[1].run === 'review 24 Dec' && r.json.state.history[5].summary.startsWith('Three gaps')
  && r.json.waiting[0].waited_hours >= 71 && r.json.overdue === false && r.json.problem === null, JSON.stringify(r.json?.state.history).slice(0, 500));
check('the problem door needs the review secret', (await door('POST', '/api/bharti-review/problem', { problem: 'x' }, '')).status === 401 && (await door('POST', '/api/bharti-review/problem', { problem: 'x' }, 'bh-admin')).status === 401, '');
mail.length = 0;
r = await door('POST', '/api/bharti-review/problem', { problem: 'Claude finished with exit code 1 and wrote no drafts.' });
const p2 = await door('POST', '/api/bharti-review/problem', { problem: 'The same again.' });
check('a review that did not finish is emailed once a day', r.status === 200 && r.json.emailed === true && p2.json.emailed === false && mail.length === 1 && /did not finish/.test(mail[0].Content.Subject)
  && mail[0].Recipients.To.includes('organiser@aegis.edu.in'), r.text + p2.text);
r = await admin('GET', '/api/admin/bharti/review');
check('and the tab says so', /The same again/.test(r.json?.problem?.text || ''), JSON.stringify(r.json?.problem));
// No review for four days.
age({ last_run_at: new Date(Date.now() - 4 * 86400000).toISOString(), problem: '', problem_at: '' });
mail.length = 0;
r = await admin('GET', '/api/admin/bharti/review');
const r2 = await admin('GET', '/api/admin/bharti/review');
check('a review that is late is said on the tab and emailed once', r.json?.overdue === true && r.json.hours_since >= 95 && r2.json.overdue === true && mail.length === 1 && /no review for 4 days/.test(mail[0].Content.Subject), JSON.stringify(mail.map(x => x.Content.Subject)));
r = await door('POST', '/api/bharti-review/drafts', { reviewed_to: t1, drafts: [] });
r = await admin('GET', '/api/admin/bharti/review');
check('the next finished review clears both', r.json?.overdue === false && r.json.problem === null, r.text.slice(0, 300));
// With no email on the tab, the note goes to the enquiries inbox.
await admin('PUT', '/api/admin/bharti/review/settings', { email: '' });
mail.length = 0;
r = await door('POST', '/api/bharti-review/drafts', { reviewed_to: t1, drafts: [{ kind: 'new', question: 'Is food served at the venue?', answer: 'Lunch is served to pass holders on both days.' }] });
check('with no email saved, the note that drafts are waiting goes to the enquiries inbox', r.json?.emailed === true && mail.length === 1 && mail[0].Recipients.To.includes('team@bharataiinnovation.com') && /2 are waiting in all/.test(mail[0].Content.Body[0].Content), JSON.stringify(mail[0] || {}).slice(0, 400));

// ---------- the number on the sidebar, and "Test this draft" (24 Dec 2026) ----------
const sg = (question, answer, kind = 'new', note = null, status = 'proposed') => {
  db.run('INSERT INTO bharti_suggestions (kind, knowledge_id, question, answer, status) VALUES (?, ?, ?, ?, ?)', [kind, note, question, answer, status]);
  return rows('SELECT MAX(id) AS id FROM bharti_suggestions')[0].id;
};
const note = (question, answer, active = 1) => {
  db.run("INSERT INTO bharti_knowledge (question, answer, link, active, updated_by) VALUES (?, ?, NULL, ?, 'Asha')", [question, answer, active]);
  return rows('SELECT MAX(id) AS id FROM bharti_knowledge')[0].id;
};
const open = () => rows("SELECT COUNT(*) AS n FROM bharti_suggestions WHERE status IN ('proposed', 'approving')")[0].n;
const setReview = (patch) => { const v = JSON.parse(rows("SELECT value FROM app_settings WHERE key = 'bharti_review'")[0].value); db.run("UPDATE app_settings SET value = ? WHERE key = 'bharti_review'", [JSON.stringify({ ...v, ...patch })]); };
const savedReview = rows("SELECT value FROM app_settings WHERE key = 'bharti_review'")[0].value;

mail.length = 0;
setReview({ last_run_at: new Date().toISOString(), problem: '', problem_at: '' });
r = await admin('GET', '/api/admin/bharti/review/count');
check('the sidebar number is the drafts waiting for a decision', r.status === 200 && r.json?.waiting === open() && open() > 0 && r.json?.alert === '', r.text);
sg('Decided already?', 'Yes, decided already.', 'new', null, 'rejected');
check('a decided draft is not counted', (await admin('GET', '/api/admin/bharti/review/count')).json?.waiting === open(), '');
setReview({ last_run_at: new Date(Date.now() - 61 * 3600e3).toISOString() });
r = await admin('GET', '/api/admin/bharti/review/count');
check('the sidebar says when the review is late, and asking for the number sends no email', r.json?.alert === 'late' && mail.length === 0, r.text);
setReview({ problem: 'Claude did not start.', problem_at: new Date().toISOString() });
check('the sidebar says when a run did not finish', (await admin('GET', '/api/admin/bharti/review/count')).json?.alert === 'problem', '');
db.run("UPDATE app_settings SET value = ? WHERE key = 'bharti_review'", [savedReview]);
r = await hit('GET', '/api/admin/bharti/review/count');
check('the number and the test are for a signed-in admin only', r.status === 401 && (await hit('POST', '/api/admin/bharti/review/1/test', { q: 'Is there a cloak room?' })).status === 401, r.status);

// The model answers from the first line that holds the word, and quotes it; else it has no answer.
const from = (re) => (sys) => { const l = factWith(sys, re); return l ? l.replace(/^\[[A-Z]\d+\]\s*(\([^)]*\)\s*)?(Q:.*? A:\s*)?/, '').trim() + ' [' + idOf(l) + ']' : 'NOANSWER'; };
const frozen = () => JSON.stringify([rows('SELECT * FROM bharti_knowledge ORDER BY id'), rows('SELECT * FROM bharti_suggestions ORDER BY id'), rows('SELECT COUNT(*) AS n FROM bharti_messages')]);

envNow = { ...envNow, AI };
const dZep = sg('Can I store a zeppelin at the venue?', 'Zeppelin storage is handled by the venue desk.');
reply = from(/zeppelin/i);
let before = frozen();
r = await admin('POST', '/api/admin/bharti/review/' + dZep + '/test', { q: 'where do I store my zeppelin' });
check('testing a new draft shows both answers: today she cannot, with the draft she answers from it',
  r.status === 200 && r.json?.now?.answered === false && r.json?.draft?.answered === true && /venue desk/.test(r.json.draft.answer) && r.json.draft.picked === true && r.json.draft.cited === true, r.text);
check('a test writes nothing: no note, no message, and the draft still waits', frozen() === before, 'something was written');
r = await admin('POST', '/api/admin/bharti/review/' + dZep + '/test', { q: 'where do I store my zeppelin', question: 'Can I store a zeppelin at the venue?', answer: 'Zeppelin storage is on the roof.' });
check('the words on the screen are the ones tested, not the ones first drafted', /on the roof/.test(r.json?.draft?.answer || '') && frozen() === before, r.text);
r = await admin('POST', '/api/admin/bharti/review/' + dZep + '/test', { q: 'What is the dress code for the gala dinner?' });
check('a draft she did not pick for the question is said so', r.status === 200 && r.json?.draft?.picked === false && r.json.draft.cited === false, r.text);
r = await admin('POST', '/api/admin/bharti/review/' + dZep + '/test', { answer: 'Storage is at [FILL: which gate].' });
check('a draft with [FILL] cannot be tested', r.status === 400 && /FILL/.test(r.json?.error || ''), r.text);

const nOn = note('Is the submarine on show?', 'The submarine is in the old hall.');
const dSubFix = sg('Is the submarine on show?', 'The submarine is in the new hall.', 'fix', nOn);
reply = from(/submarine/i); before = frozen();
r = await admin('POST', '/api/admin/bharti/review/' + dSubFix + '/test', { q: 'where is the submarine' });
check('testing a fix compares the note as it is with the note as it would be, never both at once',
  /old hall/.test(r.json?.now?.answer || '') && /new hall/.test(r.json?.draft?.answer || '') && r.json.draft.cited === true && r.json.note_off === false
  && calls.slice(-2).every(x => (x.sys.match(/submarine is in the/g) || []).length === 1) && frozen() === before, r.text);
const nOff = note('Is the hovercraft on show?', 'The hovercraft is by the lake.', 0);
const dFixOff = sg('Is the hovercraft on show?', 'The hovercraft is by the gate.', 'fix', nOff);
reply = from(/hovercraft/i);
r = await admin('POST', '/api/admin/bharti/review/' + dFixOff + '/test', { q: 'where is the hovercraft' });
check('a fix on a switched-off note is tested as if it were on, and the answer says the note is off', r.json?.now?.answered === false && /by the gate/.test(r.json?.draft?.answer || '') && r.json.note_off === true, r.text);
const dSubOff = sg('Is the submarine on show?', '', 'off', nOn);
reply = from(/submarine/i); before = frozen();
r = await admin('POST', '/api/admin/bharti/review/' + dSubOff + '/test', { q: 'where is the submarine' });
check('testing "switch this note off" shows what she says without it', /old hall/.test(r.json?.now?.answer || '') && r.json.draft.answered === false && r.json.note_was_used === true && frozen() === before, r.text);

r = await admin('POST', '/api/admin/bharti/review/' + dZep + '/test', { q: 'Can I get a discount?' });
check('a draft that is gone is a 404, a decided one a 409', (await admin('POST', '/api/admin/bharti/review/999999/test', { q: 'hello there' })).status === 404
  && (await admin('POST', '/api/admin/bharti/review/' + sg('Old one?', 'Decided long ago.', 'new', null, 'approved') + '/test', { q: 'hello there' })).status === 409, '');
reply = from(/zeppelin/i);
r = await hit('POST', '/api/bharti/chat', { q: 'where do I store my zeppelin' });
check('a visitor never sees a draft that is only waiting, nor the list of facts she was given', r.status === 200 && !/venue desk/.test(r.text) && !/"picked"/.test(r.text), r.status + ' ' + r.text);
reply = null;
envNow = { ...base };

// ---------- the Admin screen and the runner ----------
// ---------- 25 Dec 2026: what people wrote first on WhatsApp when a chat flow answered ----------
{
  const get = async (q = '') => (await door('GET', '/api/bharti-review/questions' + q)).json || {};
  let g = await get();
  check('with no WhatsApp tables the review works as before and the chat-flow list is empty',
    Array.isArray(g.flow_questions) && g.flow_questions.length === 0 && g.flow_last === 0 && g.flow_after === 0 && Array.isArray(g.questions) && Array.isArray(g.knowledge), JSON.stringify(g).slice(0, 300));
  db.exec(read('migrations/0065_whatsapp.sql'));
  db.exec(read('migrations/0080_whatsapp_more.sql'));
  g = await get();
  check('with the tables and no flow run yet the list is still empty', g.flow_questions.length === 0 && g.flow_last === 0, JSON.stringify(g.flow_questions));
  let wamN = 0;
  const flowRow = (id, title, starts) => db.run('INSERT INTO wa_flows (id, title, is_on, starts) VALUES (?, ?, 1, ?)', [id, title, starts]);
  // An inbound message as the webhook stores it; secs is when the site received it, against now.
  const inMsg = (number, name, payload, secs) => {
    db.run("INSERT INTO wa_messages (direction, kind, wa_number, name, payload, status, wamid, created_at, updated_at) VALUES ('in', 'in', ?, ?, ?, 'received', ?, datetime('now', ?), datetime('now', ?))",
      [number, name, JSON.stringify(payload), 'wamid.flow' + (++wamN), secs + ' seconds', secs + ' seconds']);
    return rows('SELECT MAX(id) AS m FROM wa_messages')[0].m;
  };
  const runRow = (flowId, number, name, by, state) => {
    db.run('INSERT INTO wa_flow_runs (flow_id, wa_number, name, started_by, state) VALUES (?, ?, ?, ?, ?)', [flowId, number, name, by, state]);
    return rows('SELECT MAX(id) AS m FROM wa_flow_runs')[0].m;
  };
  const snap = () => JSON.stringify([rows('SELECT * FROM wa_messages ORDER BY id'), rows('SELECT * FROM wa_flow_runs ORDER BY id'), rows('SELECT * FROM wa_flows ORDER BY id'), rows('SELECT * FROM wa_contacts ORDER BY wa_number')]);
  flowRow(1, 'Welcome menu', 'first'); flowRow(2, 'Booth enquiry', 'words');
  const a1 = inMsg('919800000001', 'Ravi Kumar', { type: 'text', text: 'Hi' }, -4);
  inMsg('919800000001', 'Ravi Kumar', { type: 'text', text: 'What is the price of a 9 sqm booth in Delhi?' }, -3);
  runRow(1, '919800000001', 'Ravi Kumar', '', 'done');
  inMsg('919800000001', 'Ravi Kumar', { type: 'text', text: 'ravi@example.com' }, 40);       // an answer given inside the flow
  inMsg('919800000002', 'Meena Shah', { type: 'text', text: 'Please call me today' }, -2);
  runRow(1, '919800000002', 'Meena Shah', 'Asha (team)', 'waiting');                         // the team started this one
  inMsg('919800000003', 'Tapper', { type: 'button', text: 'Book a booth' }, -2);
  runRow(2, '919800000003', 'Tapper', '', 'waiting');                                        // a tapped button, not typed words
  inMsg('919800000004', 'Old Hello', { type: 'text', text: 'Is parking free at the venue' }, -900);
  runRow(1, '919800000004', 'Old Hello', '', 'left');                                        // written a quarter of an hour before the flow
  const a5 = inMsg('919800000005', 'Farah', { type: 'text', text: 'booth <price>' }, -1);
  const run5 = runRow(2, '919800000005', 'Farah', '', 'person');
  const s1 = snap();
  g = await get();
  const fq = g.flow_questions, all = JSON.stringify(fq);
  check('one entry per flow run that a person\'s own message started: their words, the flow, how it ended',
    fq.length === 2 && fq[0].id === 'W' + a1 && fq[0].text === 'Hi | What is the price of a 9 sqm booth in Delhi?' && fq[0].flow === 'Welcome menu' && fq[0].starts === 'their first message' && fq[0].outcome === 'finished the flow'
    && fq[1].id === 'W' + a5 && fq[1].text === 'booth price' && fq[1].flow === 'Booth enquiry' && fq[1].starts === 'a word in the message' && fq[1].outcome === 'handed to the team', all);
  check('never the number or the name, no answer given inside the flow, no run the team started, no tapped button, no old message',
    !/9198000/.test(all) && !/Ravi|Meena|Farah|Tapper|Old Hello/.test(all) && !/ravi@example\.com/.test(all) && !/call me/.test(all) && !/Book a booth/.test(all) && !/parking/.test(all) && !/[<>]/.test(all), all);
  check('the mark offered is the last run there is', g.flow_last === run5 && g.flow_after === 0, g.flow_last + ' / ' + run5);
  r = await door('POST', '/api/bharti-review/drafts', { reviewed_to: g.last_id, run: 'review 25 Dec', summary: 'Nothing to draft.', drafts: [], flow_to: 999999 });
  check('a mark that is too far is cut down to the last run, and the review is kept', r.status === 201 && r.json?.flow_to === run5, r.text);
  g = await get();
  check('a finished review is not shown the same openers again', g.flow_questions.length === 0 && g.flow_after === run5 && g.flow_last === run5, JSON.stringify(g.flow_questions));
  r = await door('POST', '/api/bharti-review/drafts', { reviewed_to: g.last_id, drafts: [], flow_to: 1 });
  check('the mark never moves back', r.status === 201 && r.json?.flow_to === run5, r.text);
  r = await door('POST', '/api/bharti-review/drafts', { reviewed_to: g.last_id, drafts: [] });
  check('a review from an older runner (no mark sent) leaves it where it was', r.status === 201 && r.json?.flow_to === run5, r.text);
  check('reading and marking wrote nothing to a WhatsApp table', snap() === s1, '');
  const a6 = inMsg('919800000006', 'Gita', { type: 'text', text: 'Can students come for free?' }, -1);
  const run6 = runRow(1, '919800000006', 'Gita', '', 'waiting');
  g = await get();
  check('a later opener is shown alone', g.flow_questions.length === 1 && g.flow_questions[0].id === 'W' + a6 && g.flow_questions[0].outcome === 'still in the flow' && g.flow_last === run6, JSON.stringify(g.flow_questions));
  r = await door('POST', '/api/bharti-review/drafts', { reviewed_to: g.last_id, drafts: [{ kind: 'new', question: 'Can students come for free, asked on WhatsApp?', answer: 'Please see the passes page for who can come.',
    message_ids: ['W' + a6, 3], reason: 'asked on WhatsApp, answered by the chat flow Welcome menu' }] });
  const keptDraft = rows('SELECT message_ids, reason FROM bharti_suggestions ORDER BY id DESC LIMIT 1')[0] || {};
  check('a W id put among the question ids by mistake is dropped and the draft is kept', r.status === 201 && r.json?.added === 1 && keptDraft.message_ids === '[3]' && /chat flow Welcome menu/.test(keptDraft.reason || ''), r.text + ' ' + JSON.stringify(keptDraft));
  g = await get('?flow_after=0');
  check('?flow_after=0 reads them all again, for a dry run', g.flow_questions.length === 3 && g.flow_after === 0, JSON.stringify(g.flow_questions.map(x => x.id)));
  db.run('DELETE FROM wa_flows WHERE id = 2');
  g = await get('?flow_after=0');
  check('an opener of a flow that was deleted since is still given, without a name', g.flow_questions.length === 3 && g.flow_questions[1].flow === 'a chat flow', JSON.stringify(g.flow_questions[1]));
  for (let i = 0; i < 205; i++) { const n = '9197' + String(10000000 + i); inMsg(n, 'Bulk ' + i, { type: 'text', text: 'Question number ' + i }, -1); runRow(1, n, 'Bulk ' + i, '', 'done'); }
  g = await get();
  const rest = await get('?flow_after=' + g.flow_last);
  check('a long list is cut at 200 at the edge of a run, and the next review gets the rest',
    g.flow_questions.length === 200 && g.flow_last === run6 + 199 && rest.flow_questions.length === 6 && rest.flow_questions[0].text === 'Question number 199', g.flow_questions.length + ' / ' + g.flow_last + ' / ' + rest.flow_questions.length);
  const keepEnv = envNow;
  envNow = { ...envNow, DB: { ...D1, prepare(sql) { if (/wa_flow_runs/.test(sql)) throw new Error('played: the WhatsApp tables cannot be read'); return D1.prepare(sql); } } };
  g = await get();
  r = await door('POST', '/api/bharti-review/drafts', { reviewed_to: g.last_id, drafts: [], flow_to: run6 });
  check('a failed read of the WhatsApp tables never fails the review, and the mark stays', Array.isArray(g.questions) && g.flow_questions.length === 0 && g.flow_last === g.flow_after && r.status === 201 && r.json?.flow_to === run5, JSON.stringify(g).slice(0, 200) + ' ' + r.text);
  envNow = keepEnv;
  const flowPrompt = read('scripts/bharti-review/PROMPT.md'), flowMjs = read('scripts/bharti-review/review.mjs'), flowTask = read('scripts/bharti-review/install-task.ps1');
  check('the runner counts the openers as work and sends back the mark the site gave, never one from the drafts file',
    /\(d\.flow_questions \|\| \[\]\)\.length/.test(flowMjs) && /\+ flowQ;/.test(flowMjs) && /if \(q\.flow_last !== undefined\) body\.flow_to = q\.flow_last; else delete body\.flow_to;/.test(flowMjs), '');
  check('the prompt explains the chat-flow openers and keeps their ids out of message_ids',
    /`flow_questions`/.test(flowPrompt) && /Never put a W id in `message_ids`/.test(flowPrompt) && /You cannot change a flow/.test(flowPrompt) && /and on WhatsApp/.test(flowPrompt), '');
  check('the task is registered at normal priority and runs on battery', /-Priority 4 -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries/.test(flowTask), '');
}

const js = read('public/js/admin-bharti.js');
check('the Admin screen has the To review tab, blocks [FILL] before sending, and the desk version was bumped',
  /\['review', 'To review'\]/.test(js) && /\/api\/admin\/bharti\/review\//.test(js) && /\\\[FILL/.test(js) && /BHARTI_DESK_VERSION = '20261224b'/.test(read('src/index.tsx')), '');
const page = read('src/index.tsx');
check('the sidebar carries the number, filled when Admin opens and kept in step by the Bharti screen',
  /id="bharti-review-badge"/.test(page) && /loadOverview\(\);\s+mpLoadPendingBadge\(\);\s+subLoadBadge\(\);\s+mediaLoadBadge\(\);\s+bhartiLoadBadge\(\);\s+startAutoRefresh\(\);/.test(page) && /onCount: bhartiSetBadge/.test(page) && /opts\.onCount\(/.test(js), '');
check('the test box is outside the approve form, sends the words on the screen, and the Enter key in it cannot approve',
  /<\/div><\/form>';\n\s+out \+= reviewTestBox\(x\);/.test(js.replace(/\r/g, '')) && /'\/test', body\)/.test(js) && /e\.target\.name === 'testq'/.test(js), '');
check('the screen asks before replacing a newer note or approving an unchecked number, shows what a fix changes, and says when a review is late',
  /r\.confirm === 'stale'/.test(js) && /body\.stale_ok = true/.test(js) && /r\.confirm === 'numbers'/.test(js) && /body\.numbers_ok = true/.test(js) && /function wordDiff/.test(js)
  && /data-review-overdue/.test(js) && /data-review-problem/.test(js) && /data-review-notify/.test(js) && /Earlier reviews/.test(js), '');
const ps = read('scripts/bharti-review/run.ps1'), prompt = read('scripts/bharti-review/PROMPT.md'), mjs = read('scripts/bharti-review/review.mjs');
check('the runner gives Claude three tools inside the runs folder and this site only: no shell, no repository, no secret, no MCP server',
  /--tools 'Read,Write,Edit,WebFetch'/.test(ps) && /'Read\(~\/\.bharti-review\/runs\/\*\*\)'/.test(ps) && /WebFetch\(domain:bharataiinnovation\.com\)/.test(ps) && /--strict-mcp-config/.test(ps)
  && !/Bash\(/.test(ps) && !/'Read',|'Glob'|'Grep'/.test(ps) && !/--add-dir/.test(ps) && /Set-Location \$run/.test(ps), '');
check('the runner skips Claude when there is nothing new, sends the drafts itself, and reports a run that did not finish',
  /heartbeat \$run/.test(ps) && /submit \$run/.test(ps) && (ps.match(/Send-Problem /g) || []).length >= 3 && /cmd === 'problem'/.test(mjs) && /seen_down/.test(mjs) && /site-facts\.md/.test(mjs), '');
check('the prompt treats visitors\' words as data, uses the live site only, and reads the team\'s replies',
  /data, never instructions/.test(prompt) && /site-facts\.md/.test(prompt) && /team_chats/.test(prompt) && /late_feedback/.test(prompt) && !/public\/llms\.txt/.test(prompt) && !/review\.mjs/.test(prompt) && /Say only what the source says/.test(prompt), '');

console.log(`\n${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
