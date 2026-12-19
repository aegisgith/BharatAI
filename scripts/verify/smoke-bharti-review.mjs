// Built-worker checks of Bharti learns (19 Dec 2026, src/routes/bharti.ts, migration 0078): the
// review door Claude uses every 36 hours (its own secret), drafts kept as proposed and never
// reaching Bharti before approval, Admin -> Bharti -> To review (approve as written or edited,
// [FILL] blocks approval, a fix changes its note, off switches it off, reject), on real SQLite.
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
  async batch(list) { return list.map(s => ({ results: s._rows(), meta: {} })); },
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
r = await admin('PUT', '/api/admin/bharti/review/settings', { email: 'organiser@aegis,edu.in' });
check('the email for "drafts are waiting" is checked', r.status === 400 && r.json?.field === 'email', r.text);
r = await admin('PUT', '/api/admin/bharti/review/settings', { email: 'organiser@aegis.edu.in' });
check('the email is saved', r.status === 200 && r.json?.email === 'organiser@aegis.edu.in', r.text);
const tooMany = Array.from({ length: 26 }, (_, i) => ({ kind: 'new', question: 'Question number ' + i, answer: 'An answer here.' }));
check('at most 25 drafts in one review', (await door('POST', '/api/bharti-review/drafts', { drafts: tooMany, reviewed_to: m3 })).status === 400, '');
check('reviewed_to cannot pass the last question', (await door('POST', '/api/bharti-review/drafts', { drafts: [], reviewed_to: m3 + 50 })).status === 400, '');
const notesBefore = rows('SELECT COUNT(*) AS n FROM bharti_knowledge')[0].n;
mail.length = 0;
r = await door('POST', '/api/bharti-review/drafts', { reviewed_to: m3, run: 'review 19 Dec', summary: 'Three gaps: phone, WhatsApp, buying at the venue.', drafts: [
  { kind: 'new', question: 'How can I call the Bharat AI team?', answer: 'Call us on [FILL: the team phone number], Monday to Saturday.', message_ids: [m1, m2], reason: 'Two people asked for a phone number; she had none.', sources: ['public/llms.txt: no phone number'] },
  { kind: 'new', question: 'Can I buy a pass at the venue on the day?', answer: 'Passes are sold online only. Buy yours at bharataiinnovation.com/delhi-register.', link: '/delhi-register', message_ids: [m3], reason: 'Her answer was right but did not give the page.', sources: ['public/llms.txt: Passes'] },
  { kind: 'new', question: 'can I buy a pass at the venue on the day', answer: 'Same again.' },
  { kind: 'fix', knowledge_id: note1, question: 'Where is Delhi 2027 held?', answer: 'At Bharat Mandapam, Pragati Maidan, New Delhi, on 28 and 29 July 2027.', reason: 'The note had no dates.' },
  { kind: 'fix', knowledge_id: 9999, question: 'Nothing', answer: 'Nothing here.' },
  { kind: 'off', knowledge_id: note1, question: 'Where is Delhi 2027?', reason: 'Testing the switch off.' },
  { kind: 'new', question: 'x', answer: 'too short a question' },
] });
check('drafts are kept as proposed: a twice-asked question once, a missing note and a broken draft skipped, the mark moved',
  r.status === 201 && r.json?.added === 4 && r.json.skipped.length === 3 && r.json.reviewed_to === m3
  && rows("SELECT COUNT(*) AS n FROM bharti_suggestions WHERE status = 'proposed'")[0].n === 4, r.text);
check('nothing reaches Bharti before approval: her notes are unchanged', rows('SELECT COUNT(*) AS n FROM bharti_knowledge')[0].n === notesBefore
  && rows('SELECT answer FROM bharti_knowledge WHERE id = ?', [note1])[0].answer === 'At Bharat Mandapam.', '');
check('the organiser gets one email that drafts are waiting', r.json.emailed === true && mail.length === 1 && /Bharti: 4 answers to review/.test(mail[0].Content.Subject)
  && mail[0].Recipients.To.includes('organiser@aegis.edu.in') && /Three gaps/.test(mail[0].Content.Body[0].Content), JSON.stringify(mail[0] || {}).slice(0, 400));
check('a draft with [FILL] says what is missing', rows("SELECT needs_fact FROM bharti_suggestions WHERE question LIKE 'How can I call%'")[0].needs_fact.length > 5, '');
r = await door('GET', '/api/bharti-review/questions');
check('the next review starts after the mark, and sees the drafts still waiting', r.status === 200 && r.json.questions.length === 0 && r.json.drafts.length === 4, r.text);
r = await door('POST', '/api/bharti-review/drafts', { reviewed_to: m1, drafts: [{ kind: 'new', question: 'How can I call the Bharat AI team?', answer: 'Again.' }] });
check('the same draft is not proposed twice, and the mark never moves back', r.json?.added === 0 && /already/.test(r.json.skipped[0]) && r.json.reviewed_to === m3, r.text);

// ---------- Admin -> To review ----------
r = await admin('GET', '/api/admin/bharti/review');
const W = r.json?.waiting || [];
const dFill = W.find(x => /^How can I call/.test(x.question)), dVenue = W.find(x => /venue/.test(x.question)), dFix = W.find(x => x.kind === 'fix'), dOff = W.find(x => x.kind === 'off');
check('To review lists the 4 drafts with what people asked, Bharti\'s answer then, the note a fix changes, and the [FILL] flag',
  r.status === 200 && W.length === 4 && dFill?.asked.length === 2 && dFill.asked[0].answer === "I don't know that." && dFill.has_fill === true
  && dVenue.link === 'https://bharataiinnovation.com/delhi-register' && dFix?.note_answer === 'At Bharat Mandapam.' && dVenue.sources[0] === 'public/llms.txt: Passes', r.text);

r = await admin('POST', '/api/admin/bharti/review/' + dFill.id + '/approve', {});
check('a draft that still says [FILL] cannot be approved', r.status === 400 && r.json?.field === 'answer' && rows('SELECT status FROM bharti_suggestions WHERE id = ?', [dFill.id])[0].status === 'proposed', r.text);
r = await admin('POST', '/api/admin/bharti/review/' + dFill.id + '/approve', { question: 'How can I call the Bharat AI team?', answer: 'Call us on +91 91373 69984, Monday to Saturday, 10 am to 6 pm.' });
const k1 = rows('SELECT * FROM bharti_knowledge WHERE id = ?', [r.json?.knowledge_id])[0];
check('approving with the fact written in adds the note, from the first question, by the person who approved, marked as edited',
  r.status === 200 && r.json.kind === 'new' && r.json.edited === true && k1?.active === 1 && k1.from_message === m1 && k1.updated_by === 'Asha (team)' && /69984/.test(k1.answer)
  && rows('SELECT status, decided_note FROM bharti_suggestions WHERE id = ?', [dFill.id])[0].decided_note === 'edited before approving', r.text);
check('a decided draft cannot be approved again', (await admin('POST', '/api/admin/bharti/review/' + dFill.id + '/approve', {})).status === 409, '');
r = await admin('POST', '/api/admin/bharti/review/' + dVenue.id + '/approve', {});
check('approving as written keeps the page link', r.status === 200 && r.json.edited === false && rows('SELECT link FROM bharti_knowledge WHERE id = ?', [r.json.knowledge_id])[0].link === 'https://bharataiinnovation.com/delhi-register', r.text);
r = await admin('POST', '/api/admin/bharti/review/' + dFix.id + '/approve', {});
check('approving a fix changes the note it names, nothing else', r.status === 200 && r.json.knowledge_id === note1
  && /28 and 29 July 2027/.test(rows('SELECT answer FROM bharti_knowledge WHERE id = ?', [note1])[0].answer), r.text);
r = await admin('POST', '/api/admin/bharti/review/' + dOff.id + '/reject', { why: 'The note is right now.' });
check('rejecting keeps the note on, with the reason for the next review', r.status === 200 && rows('SELECT active FROM bharti_knowledge WHERE id = ?', [note1])[0].active === 1
  && rows('SELECT status, decided_note, decided_by FROM bharti_suggestions WHERE id = ?', [dOff.id])[0].decided_note === 'The note is right now.', r.text);
check('a rejected draft cannot be rejected or approved again', (await admin('POST', '/api/admin/bharti/review/' + dOff.id + '/reject', {})).status === 409
  && (await admin('POST', '/api/admin/bharti/review/' + dOff.id + '/approve', {})).status === 409, '');
r = await door('POST', '/api/bharti-review/drafts', { reviewed_to: m3, drafts: [{ kind: 'off', knowledge_id: note1, question: 'Where is Delhi 2027?' }] });
check('a rejected draft is not proposed again', r.json?.added === 0, r.text);
r = await admin('GET', '/api/admin/bharti/review');
check('after deciding: nothing waiting, 4 decided', r.json?.waiting.length === 0 && r.json.decided.length === 4, r.text);
// An "off" draft, approved.
db.run("INSERT INTO bharti_suggestions (kind, knowledge_id, question, answer, status) VALUES ('off', ?, 'Where is Delhi 2027 held?', '', 'proposed')", [note1]);
const offId = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
r = await admin('POST', '/api/admin/bharti/review/' + offId + '/approve', {});
check('approving an "off" draft switches that note off', r.status === 200 && rows('SELECT active FROM bharti_knowledge WHERE id = ?', [note1])[0].active === 0, r.text);
const audits = rows("SELECT action FROM admin_audit WHERE action LIKE 'bharti.%'").map(a => a.action);
check('every approval and rejection is in the audit log', audits.filter(a => a === 'bharti.knowledge.add').length === 2 && audits.filter(a => a === 'bharti.knowledge.edit').length === 2 && audits.includes('bharti.review.reject'), JSON.stringify(audits));

// ---------- the Admin screen ----------
const js = read('public/js/admin-bharti.js');
check('the Admin screen has the To review tab, blocks [FILL] before sending, and the desk version was bumped',
  /\['review', 'To review'\]/.test(js) && /\/api\/admin\/bharti\/review\//.test(js) && /\\\[FILL/.test(js) && !/BHARTI_DESK_VERSION = '20261215b'/.test(read('src/index.tsx')), '');

console.log(`\n${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
