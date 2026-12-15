// Built-worker checks of Bharti, the virtual assistant (15 Dec 2026, src/routes/bharti.ts,
// migration 0077), on real SQLite (sql.js) with the production schema. Workers AI, the
// site's /llms.txt (the real file) and Meta are played; every call to Meta is kept.
// Covers:
//  - the widget's config (on, welcome, chips, WhatsApp number, version) and the switches;
//  - before 0077: Bharti still answers and keeps nothing; Admin shows the command;
//  - an answer only from the lines sent, cites taken out; NOANSWER; no model: the site's lines;
//    a number no line holds, a discount, a government backing: held back;
//  - booth cards: every size with its 3D picture, plan, price and Innovation Talk minutes,
//    the one named first; the copy of what each includes matches routes/delhi-booths.ts;
//  - "Talk to our team" files an enquiry (type, subject, the chat in it, Admin -> Inquiries),
//    the honeypot, the checks, 5 a day; the hourly limit; thumbs;
//  - Admin: the list and its views, a chat, settings, what Bharti knows (a note wins), Try;
//  - WhatsApp: the chat code joins the website chat; off by default; on: a hello, an answer,
//    a booth's 3D picture; the team answering by hand quiets her; STOP is never answered.
// Run after `npm run build`:  node scripts/verify/smoke-bharti.mjs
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
let wam = 0;
globalThis.fetch = async (url, init = {}) => {
  const u = String(url && url.url ? url.url : url);
  if (u.includes('elasticemail.com')) { mail.push(JSON.parse(init.body)); return new Response(JSON.stringify({ MessageID: 'm' + mail.length }), { status: 200 }); }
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

const base = { ADMIN_SECRET: 'bh-admin', SESSION_SECRET: 'bh-session', ELASTIC_EMAIL_API_KEY: 'played', DB: D1, ASSETS,
  WHATSAPP_TOKEN: 'EAAG' + 'x9Zq'.repeat(20), WHATSAPP_PHONE_ID: PHONE, WHATSAPP_APP_SECRET: SECRET };
let envNow = { ...base };
const env = new Proxy({}, { get: (t, k) => envNow[k], has: (t, k) => k in envNow });
const pending = [];
const ctx = { waitUntil(p) { pending.push(Promise.resolve(p).catch(() => {})); }, passThroughOnException() {} };
const settle = async () => { while (pending.length) await pending.shift(); };
let ipN = 0;
const hit = async (method, path, body, headers = {}) => {
  const res = await worker.fetch(new Request(SITE + path, { method, headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': headers.ip || '203.0.113.' + (++ipN % 250), ...headers },
    body: body === undefined ? undefined : JSON.stringify(body) }), env, ctx);
  await settle();
  const text = await res.text(); let json = null; try { json = JSON.parse(text); } catch {}
  return { status: res.status, text, json, headers: res.headers };
};
const admin = (method, path, body) => hit(method, path, body, { Authorization: 'Bearer bh-admin', 'X-Admin-Actor': 'Asha (team)' });
const ask = (q, extra = {}, headers = {}) => hit('POST', '/api/bharti/chat', { q, page: '/', ...extra }, headers);
let fails = 0, passes = 0;
const check = (n, ok, d) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  <- ' + String(d).slice(0, 600))); if (ok) passes++; else fails++; };

db.run("INSERT INTO events (id, title, start_date, end_date) VALUES (1, 'Bharat AI Innovation 2026', '2026-11-20', '2026-11-21')");
db.run("INSERT INTO attendees (id, event_id, name, email, company, job_title, badge_type, payment_status, main_event) VALUES (7, 1, 'Meera Paid', 'meera@example.com', 'Co', 'CIO', 'Delegate Pass', 'paid', 1)");
db.run("INSERT INTO attendees (id, event_id, name, email, company, job_title, badge_type, payment_status, main_event) VALUES (8, 1, 'Kabir Pending', 'kabir@example.com', 'Co', 'CTO', 'VIP Pass', 'pending', 1)");
db.run("INSERT INTO app_settings (key, value) VALUES ('inquiry_notify_email', 'team@bharataiinnovation.com')");

// ---------- the copy of what each booth includes ----------
const kindsSrc = read('src/routes/delhi-booths.ts');
const kinds = [...kindsSrc.matchAll(/\{ key: '[a-z]+', name: '([^']+)', passes: (\d+), talk: (\d+), talkName: '([^']+)', build: '([a-z]+)' \}/g)].map(m => ({ name: m[1], passes: +m[2], talk: +m[3], talkName: m[4], build: m[5] }));
const bharSrc = read('src/routes/bharti.ts');
const mine = [...bharSrc.matchAll(/'([A-Z][A-Za-z ]+)': \{ passes: (\d+), talk: (\d+), talkName: '([^']+)', build: '([a-z]+)' \}/g)].map(m => ({ name: m[1], passes: +m[2], talk: +m[3], talkName: m[4], build: m[5] }));
check('what each booth includes in Bharti is the booth page\'s own (KINDS in routes/delhi-booths.ts): 8 sizes, same passes, talk minutes and build',
  kinds.length === 8 && JSON.stringify(mine) === JSON.stringify(kinds), JSON.stringify({ kinds, mine }));

// ---------- the widget's config ----------
let r = await hit('GET', '/api/bharti/config');
check('config: on, her name, a welcome, the chips, our WhatsApp number, the widget version, cached two minutes',
  r.status === 200 && r.json?.on === true && r.json.name === 'Bharti' && /Bharti/.test(r.json.welcome) && r.json.chips.length >= 3 && r.json.wa === '919137369984'
  && /^\d{8}[a-z]$/.test(r.json.v) && r.json.signin_event === 1 && /max-age=120/.test(r.headers.get('Cache-Control') || ''), r.text);
check('every site page loads Bharti through main.js, and the worker\'s own pages name the same version', /\/api\/bharti\/config/.test(read('public/js/main.js'))
  && (await hit('GET', '/passes')).text.includes('/js/bharti.js?v=' + r.json.v), '');
const V = r.json.v;

// ---------- before migration 0077 ----------
r = await ask('When is Delhi 2027?');
check('before 0077: Bharti still answers (no model: the site\'s own lines), with a chat code, and keeps nothing',
  r.status === 200 && /^BH-[A-HJ-NP-Z2-9]{6}$/.test(r.json?.chat || '') && r.json.id === 0 && r.json.answered === false && r.json.found.some(f => /July 2027/.test(f)) && /here is what our site says/i.test(r.json.answer), r.text);
r = await admin('GET', '/api/admin/bharti');
check('before 0077: Admin says so and shows the command to run', r.status === 200 && r.json?.ready === false && /0077_bharti\.sql/.test(r.json.command) && r.json.settings.whatsapp === false, r.text);
check('Admin -> Bharti is for the team only', (await hit('GET', '/api/admin/bharti')).status === 401, '');
db.exec(read('migrations/0077_bharti.sql'));
db.exec(read('migrations/0077_bharti.sql'));
check('migration 0077 runs twice without harm', rows("SELECT name FROM sqlite_master WHERE name IN ('bharti_messages', 'bharti_knowledge')").length === 2, '');

// ---------- answers ----------
r = await ask('x');
check('a question needs a few words', r.status === 400 && /few words/.test(r.json?.error || ''), r.text);
envNow = { ...base, AI };
reply = (sys) => { const l = factWith(sys, /Dates:\*{0,2} ?.*July 2027/); return '**Delhi 2027** is on Wednesday 28 and Thursday 29 July 2027 [' + idOf(l) + '] at Bharat Mandapam [' + idOf(factWith(sys, /Venue:.*Bharat Mandapam/)) + '].'; };
r = await ask('When and where is Delhi 2027?', { page: '/' });
const c1 = calls[calls.length - 1];
check('an answer from the site\'s lines: markdown and the ids taken out, kept with the ids it used', r.json?.answered === true && /^Delhi 2027 is on Wednesday 28 and Thursday 29 July 2027 at Bharat Mandapam\.$/.test(r.json.answer)
  && rows('SELECT facts FROM bharti_messages WHERE id = ?', [r.json.id])[0]?.facts.includes('"L'), r.text);
check('the model is told: facts only, NOANSWER, no discounts, no government backing, prices as written, the person\'s language', /Answer ONLY from the FACTS/.test(c1.sys) && /NOANSWER/.test(c1.sys)
  && /Never offer, mention or promise a discount/.test(c1.sys) && /MeitY/.test(c1.sys) && /Copy prices exactly/.test(c1.sys) && /Hindi or Hinglish/.test(c1.sys) && c1.model.includes('llama-3.3-70b'), c1.sys.slice(0, 300));
check('...and gets the event\'s dates and venue lines, at most 26 lines', /Dates:.*July 2027/.test(c1.sys) && /Venue:.*Bharat Mandapam/.test(c1.sys) && c1.sys.split('\n').filter(l => /^\[[A-Z]\d+\] /.test(l)).length <= 26, '');
const chat1 = r.json.chat;
reply = (sys) => 'You pay online through CCAvenue [' + idOf(factWith(sys, /CCAvenue/)) + '].';
r = await ask('How do I pay?');
check('the house facts come when they fit: paying is through CCAvenue, and nobody asks for card details', r.json?.answered === true && /^\[H1\] \(Paying\)/.test(factWith(calls.at(-1).sys, /CCAvenue, the only way/)), r.text);
const factLines = (sys) => sys.split('\n').filter(l => /^\[[A-Z]\d+\] /.test(l));
reply = 'NOANSWER';
await ask('How much is a delegate pass for Delhi 2027?');
let fl = factLines(calls.at(-1).sys);
check('a Delhi price question: Delhi\'s own pass prices first, never Mumbai 2026\'s ahead of them', /\(Delhi 2027: event facts\) Passes:/.test(fl[0] || '') && fl.findIndex(l => /Mumbai 2026: pass types/.test(l)) !== 0
  && /Never give a Mumbai 2026 price, speaker or exhibitor as Delhi 2027/.test(calls.at(-1).sys), fl.slice(0, 3).join('\n'));
await ask('Which companies exhibited at Mumbai 2026?');
fl = factLines(calls.at(-1).sys);
check('...Mumbai\'s exhibitors, speakers and Innovation Talks are marked as the last edition, and come when asked about', fl.some(l => /^\[L\d+\] \(Mumbai 2026, the last edition \/ Exhibitors\)/.test(l)), fl.slice(0, 3).join('\n'));
reply = (sys, q) => 'It runs both days [' + idOf(factWith(sys, /July 2027/)) + '].';
r = await ask('And the timings?', { chat: chat1 });
const c2 = calls[calls.length - 1];
check('the same chat carries on: the model sees the last question and answer', r.json?.chat === chat1 && c2.messages.some(m => m.role === 'user' && /When and where is Delhi 2027/.test(m.content)) && c2.messages.some(m => m.role === 'assistant'), JSON.stringify(c2.messages.map(m => m.role)));
reply = 'NOANSWER';
r = await ask('Is there a dress code?');
check('NOANSWER: a plain "I do not have that answer yet", Talk to our team and WhatsApp offered', r.json?.answered === false && /do not have that answer yet/.test(r.json.answer)
  && r.json.actions.some(a => a.do === 'lead') && r.json.actions.some(a => a.do === 'whatsapp'), r.text);
reply = (sys) => 'A Delegate Pass costs ₹7,777 + GST [' + idOf(factWith(sys, /July 2027/)) + '].';
r = await ask('How much is the delegate pass?');
check('a number no line holds is held back (a wrong price said confidently): the site\'s lines instead', r.json?.answered === false && !/7,777/.test(r.json.answer) && r.json.found.length > 0, r.text);
reply = (sys) => 'Book this week and get a 20% discount [' + idOf(factWith(sys, /July 2027/)) + '].';
r = await ask('Any booking tips for Delhi 2027?');
check('a discount the person never asked about is held back', r.json?.answered === false && !/discount/i.test(r.json.answer), r.text);
reply = (sys) => 'Delhi 2027 is supported by the Ministry. It is backed by the government [' + idOf(factWith(sys, /July 2027/)) + '].';
r = await ask('Who is behind Delhi 2027?');
check('a government backing is held back', r.json?.answered === false && !/backed by the government/.test(r.json.answer), r.text);
reply = () => new Error('busy');
r = await ask('Where is the venue for Delhi 2027?');
check('both models failing: the site\'s own lines, said plainly', r.json?.answered === false && /cannot write an answer right now/.test(r.json.answer) && r.json.found.some(f => /Bharat Mandapam/.test(f)), r.text);
reply = 'NOANSWER';
r = await ask('बूथ की कीमत क्या है?');
check('a question in Hindi gets its plain words in Hindi', /[ऀ-ॿ]/.test(r.json?.answer || '') && r.json.intent === 'booth', r.text);

// ---------- sales: the booth cards ----------
reply = (sys) => { const l = factWith(sys, /Explorer Booth:/); return 'The Explorer Booth includes a 10-minute Innovation Talk [' + idOf(l) + '].'; };
r = await ask('What booth types do you have?');
const bs = r.json?.booths || [];
check('a booth question: every size as a card, each with its 3D picture, plan, size, price, passes and talk minutes, and Apply for it',
  bs.length === 8 && bs.every(b => /^\/images\/booths\/[a-z-]+-3d-600\.webp\?v=\w+$/.test(b.image) && /-3d-600\.jpg\?v=\w+$/.test(b.image_jpg) && /-2d\.svg$/.test(b.plan) && /^₹[\d,]+ \+ GST$/.test(b.price)
    && /\d+-minute Innovation Talk/.test(b.includes) && /^\/delhi-exhibit\?booth=/.test(b.apply)) && bs[0].name === 'Startup Pod' && bs.find(b => b.name === 'Mega Pavilion').talk === 40, JSON.stringify(bs[0]));
check('...the pictures and plans are real files', bs.every(b => ['image', 'image_big', 'image_jpg', 'plan'].every(k => { try { readFileSync(new URL('public' + b[k].replace(/\?.*$/, ''), ROOT)); return true; } catch { return false; } })), '');
check('...the buttons: Apply for a booth, the 3D floor, Talk to our team', r.json.intent === 'booth' && r.json.actions.map(a => a.label).join('|') === 'Apply for a booth|Walk the 3D floor|Talk to our team', JSON.stringify(r.json.actions));
check('...sizes and prices only: never a booth number or how many are left', !/\b[A-D]\d-\d{2}\b|left|available|sold/i.test(JSON.stringify(bs)), JSON.stringify(bs).slice(0, 200));
const boothLine = factWith(calls[calls.length - 1].sys, /Explorer Booth:/);
check('...the model gets the same lines, so the talk minutes it says are checked', /Explorer Booth: .*₹[\d,]+ \+ GST\. Includes 1 exhibitor pass and a 10-minute Innovation Talk/.test(boothLine) && r.json.answered === true, boothLine);
reply = 'NOANSWER';
r = await ask('Show me the Accelerator Booth in 3D');
check('a booth named: its card first, Apply for that booth', r.json?.booth === 'Accelerator Booth' && r.json.booths[0].name === 'Accelerator Booth' && r.json.actions[0].label === 'Apply for the Accelerator Booth'
  && r.json.actions[0].href === '/delhi-exhibit?booth=Accelerator%20Booth', JSON.stringify(r.json?.actions));
r = await ask('How much showcase time do I get with the innovation talk?');
check('a question about the Innovation Talk or showcase: the cards by talk minutes, shortest first', r.json?.booths?.length === 8 && r.json.booths.every((b, i, a) => !i || a[i - 1].talk <= b.talk) && r.json.booths[7].talk === 40, JSON.stringify(r.json?.booths?.map(b => b.talk)));
r = await ask('Tell me about the startup pod');
check('"startup pod" picks the pod, not the Startup Booth', r.json?.booth === 'Startup Pod' && r.json.booths[0].name === 'Startup Pod', r.json?.booth + ' ' + r.json?.booths?.[0]?.name);
r = await ask('Sponsorship packages please');
check('sponsorship: the packages page and Talk to our team, no booth cards', r.json?.intent === 'sponsor' && r.json.booths.length === 0 && r.json.actions[0].href === '/partner#delhi' && r.json.actions.some(a => a.do === 'lead' && a.interest === 'sponsor'), JSON.stringify(r.json?.actions));

// ---------- fulfilment: my pass ----------
r = await ask('I paid but where is my pass?', { surface: 'site' });
check('help after buying, not signed in: Email me my sign-in link is offered only when it fits, Talk to our team and WhatsApp', r.json?.intent === 'fulfil' && r.json.me === null
  && r.json.actions.some(a => a.do === 'lead' && a.interest === 'help') && r.json.actions.some(a => a.do === 'whatsapp'), JSON.stringify(r.json?.actions));
r = await ask('How do I log in to the app?');
check('...a sign-in question offers the sign-in link', r.json.actions.some(a => a.do === 'signin'), JSON.stringify(r.json.actions));
reply = (sys) => { calls.at(-1).leak = /meera|Delegate Pass for Bharat/.test(sys); return 'NOANSWER'; };
r = await ask('Where is my pass?', { surface: 'app' }, { Cookie: sessionCookie('bh-session', 7) });
check('signed in: a card with their own pass, worded by code; the model never sees it', /^Hello Meera\. You hold a Delegate Pass for Bharat AI Innovation 2026, Mumbai\. It is confirmed\.$/.test(r.json?.me?.text || '')
  && !calls.at(-1).leak && rows('SELECT attendee_id FROM bharti_messages WHERE id = ?', [r.json.id])[0]?.attendee_id === 7, r.text);
r = await ask('my payment is stuck', { surface: 'app' }, { Cookie: sessionCookie('bh-session', 8) });
check('...a paid pass not paid yet: "not finished yet" and Finish paying', /VIP Pass .* The payment is not finished yet\./.test(r.json?.me?.text || '') && r.json.me.actions[0].label === 'Finish paying', JSON.stringify(r.json?.me));
r = await ask('Call me, my number is 98765 43210 and mail asha@corp.in', {});
const kept = rows('SELECT question FROM bharti_messages WHERE id = ?', [r.json.id])[0]?.question || '';
check('a person asking for a human gets Talk to our team; their email and mobile are masked in what is kept', r.json?.intent === 'human' && r.json.actions[0].do === 'lead' && kept.includes('[mobile]') && kept.includes('[email]') && !/98765|asha@/.test(kept), kept);
check('the connection is never kept, only a hash of it', !rows("SELECT * FROM bharti_messages").some(x => /203\.0\.113/.test(JSON.stringify(x))) && rows('SELECT ip_hash FROM bharti_messages WHERE ip_hash IS NOT NULL').every(x => /^[0-9a-f]{20}$/.test(x.ip_hash)), '');

// ---------- thumbs ----------
r = await hit('POST', '/api/bharti/feedback', { id: 1, chat: 'BH-NOPE00', helpful: true });
check('thumbs need the chat\'s own code', r.status === 400, r.text);
const last = rows('SELECT id, chat FROM bharti_messages ORDER BY id DESC LIMIT 1')[0];
await hit('POST', '/api/bharti/feedback', { id: last.id, chat: 'BH-AAAAAA', helpful: false });
check('...another chat cannot mark it', rows('SELECT helpful FROM bharti_messages WHERE id = ?', [last.id])[0].helpful === null, '');
await hit('POST', '/api/bharti/feedback', { id: last.id, chat: last.chat, helpful: false });
check('...its own chat can', rows('SELECT helpful FROM bharti_messages WHERE id = ?', [last.id])[0].helpful === -1, '');

// ---------- Talk to our team: an enquiry ----------
r = await hit('POST', '/api/bharti/lead', { name: 'R', email: 'x@y.co', interest: 'booth' });
check('a lead needs a name', r.status === 400 && r.json?.field === 'name', r.text);
r = await hit('POST', '/api/bharti/lead', { name: 'Rohan Shah', email: 'rohan', interest: 'booth' });
check('...a real email', r.status === 400 && r.json?.field === 'email', r.text);
r = await hit('POST', '/api/bharti/lead', { name: 'Rohan Shah', email: 'rohan@acme.in', phone: '12345', interest: 'booth' });
check('...a mobile of 10 digits or with the country code', r.status === 400 && r.json?.field === 'phone', r.text);
r = await hit('POST', '/api/bharti/lead', { name: 'Bot', email: 'bot@spam.io', website: 'http://spam', interest: 'booth' });
check('a bot filling the hidden box is told yes and nothing is filed', r.json?.success === true && rows("SELECT id FROM inquiries WHERE email = 'bot@spam.io'").length === 0, r.text);
const boothChat = rows("SELECT chat FROM bharti_messages WHERE question LIKE 'Show me the Accelerator%'")[0].chat;
mail.length = 0;
r = await hit('POST', '/api/bharti/lead', { chat: boothChat, page: '/exhibition', name: 'Rohan Shah', email: 'Rohan@Acme.in', phone: '+91 98200 12345', company: 'Acme AI', interest: 'booth', note: 'We want a corner.' });
const inq = rows('SELECT * FROM inquiries WHERE id = ?', [r.json?.id || 0])[0];
const md = JSON.parse(inq?.metadata || '{}');
check('a lead is an enquiry on Admin -> Inquiries: type exhibition, the subject says Bharti, their note and the chat in it, a call back asked for',
  r.status === 201 && /^BHAI-INQ-\d{5}$/.test(r.json.ref) && inq.inquiry_type === 'exhibition' && inq.subject === 'Delhi 2027 · Bharti chat · Booth' && inq.email === 'rohan@acme.in'
  && inq.organization === 'Acme AI' && /We want a corner\./.test(inq.message) && /From the Bharti chat BH-.* on \/exhibition:\nQ: Show me the Accelerator Booth in 3D/.test(inq.message)
  && md.source === 'bharti' && md.chat === boothChat && md.want === 'call_back', JSON.stringify(inq));
check('...the team is told by email, as for any enquiry', mail.some(m => (m.Recipients?.To || []).some(t => /team@bharataiinnovation\.com/.test(t))), JSON.stringify(mail.map(m => m.Recipients)));
check('...and the chat shows it was filed', rows("SELECT inquiry_id FROM bharti_messages WHERE intent = 'lead' AND chat = ?", [boothChat])[0]?.inquiry_id === inq.id, '');
let lim = null;
for (let i = 0; i < 6; i++) lim = await hit('POST', '/api/bharti/lead', { name: 'Same Person', email: 'same@acme.in', interest: 'other' }, { ip: '198.51.100.9' });
check('five leads a day from one connection, then a plain no', lim.status === 429 && rows("SELECT COUNT(*) AS n FROM inquiries WHERE email = 'same@acme.in'")[0].n === 5, lim.text);
reply = 'NOANSWER';
let hr = null;
for (let i = 0; i < 41; i++) hr = await ask('question number ' + i, {}, { ip: '198.51.100.77' });
check('forty questions an hour from one connection, then a plain no', hr.status === 429 && /a lot of questions/.test(hr.json?.error || ''), hr.text);

// ---------- Admin -> Bharti ----------
r = await admin('GET', '/api/admin/bharti');
check('Admin: the numbers for the week, the topics, the questions with their leads', r.status === 200 && r.json.ready === true && r.json.stats.week > 10 && r.json.stats.leads >= 1 && r.json.stats.down === 1
  && r.json.stats.topics.some(t => t.intent === 'booth') && r.json.messages.some(m => m.intent === 'lead' && m.lead_name === 'Rohan Shah' && m.lead_type === 'exhibition') && r.json.ai === true, JSON.stringify(r.json?.stats));
r = await admin('GET', '/api/admin/bharti?view=unanswered');
check('...the ones she could not answer, to teach her', r.json.messages.length > 0 && r.json.messages.every(m => m.answered === 0 && m.intent !== 'lead'), '');
r = await admin('GET', '/api/admin/bharti?view=sales');
check('...the sales questions', r.json.messages.length > 0 && r.json.messages.every(m => ['booth', 'sponsor', 'buyer', 'pass', 'speak', 'gov'].includes(m.intent)), '');
r = await admin('GET', '/api/admin/bharti?q=' + encodeURIComponent(boothChat));
check('...a chat found by its code', r.json.messages.length >= 2 && r.json.messages.every(m => m.chat === boothChat), r.json.messages.length);
r = await admin('GET', '/api/admin/bharti/chat/' + boothChat.toLowerCase());
check('...the whole chat, in order', r.status === 200 && r.json.messages.length >= 2 && r.json.messages[0].question.startsWith('Show me') && r.json.messages.at(-1).intent === 'lead', r.text.slice(0, 300));

r = await admin('PUT', '/api/admin/bharti/settings', { wa_number: '12345' });
check('settings: a WhatsApp number needs the country code', r.status === 400 && r.json?.field === 'wa_number', r.text);
r = await admin('PUT', '/api/admin/bharti/settings', { face: 'https://evil.example/x.jpg' });
check('...her picture must be a file on this site', r.status === 400 && r.json?.field === 'face', r.text);
r = await admin('PUT', '/api/admin/bharti/settings', { welcome: 'Namaste! Ask me about Delhi 2027.', chips: ['Book a booth', '<b>x</b>', 'Pass prices'], site: false });
check('...saved and cleaned, and the change is in the audit log with who', r.status === 200 && r.json.settings.welcome === 'Namaste! Ask me about Delhi 2027.' && r.json.settings.chips.length === 3 && !/</.test(JSON.stringify(r.json.settings.chips))
  && rows("SELECT detail FROM admin_audit WHERE action = 'bharti.settings'").some(a => /site/.test(a.detail) && /Asha/.test(a.detail)), r.text);
r = await hit('GET', '/api/bharti/config');
const off = await ask('Hello there');
check('the website switch off: the bubble is not offered and a question is answered "resting"', r.json?.on === false && off.status === 403 && off.json?.off === true, off.text);
check('...the app has its own switch, still on', (await hit('GET', '/api/bharti/config?surface=app')).json?.on === true && (await ask('Hello there', { surface: 'app' })).status === 200, '');
await admin('PUT', '/api/admin/bharti/settings', { site: true });

r = await admin('POST', '/api/admin/bharti/knowledge', { question: 'Is there parking?', answer: 'x' });
check('a note needs an answer', r.status === 400 && r.json?.field === 'answer', r.text);
r = await admin('POST', '/api/admin/bharti/knowledge', { question: 'Is there a dress code?', answer: 'Business casual for both days.', link: '/delhi-register', from_message: 3 });
const kid = r.json?.id;
check('a note is saved, its link made a full address', r.status === 201 && rows('SELECT link FROM bharti_knowledge WHERE id = ?', [kid])[0].link === SITE + '/delhi-register', r.text);
reply = (sys) => { const l = factWith(sys, /dress code/); return l ? 'Business casual for both days [' + idOf(l) + '].' : 'NOANSWER'; };
r = await ask('Is there a dress code?');
check('...and Bharti answers from it, the team\'s own words first', r.json?.answered === true && r.json.answer === 'Business casual for both days.' && /^\[K\d+\] \(From the Bharat AI Innovation team\)/.test(factWith(calls.at(-1).sys, /dress code/)), r.text);
await admin('PUT', '/api/admin/bharti/knowledge/' + kid, { active: false });
r = await ask('Is there a dress code?');
check('a note switched off is not used', r.json?.answered === false, r.text);
await admin('PUT', '/api/admin/bharti/knowledge/' + kid, { answer: 'Smart casual.', active: true });
await admin('DELETE', '/api/admin/bharti/knowledge/' + kid);
check('a note changed then removed: gone, its words kept in the audit log', rows('SELECT * FROM bharti_knowledge').length === 0 && rows("SELECT detail FROM admin_audit WHERE action = 'bharti.knowledge.delete'").some(a => /Smart casual/.test(a.detail)), '');
const before = rows("SELECT COUNT(*) AS n FROM bharti_messages WHERE surface <> 'try'")[0].n;
reply = 'NOANSWER';
r = await admin('POST', '/api/admin/bharti/try', { q: 'Explorer Booth in 3D', surface: 'whatsapp' });
check('Try: the answer a visitor would get, and on WhatsApp the message and the booth\'s 3D picture (JPEG)', r.status === 200 && r.json.booth === 'Explorer Booth' && /Explorer Booth, [\s\S]*Plan: https:\/\/bharataiinnovation\.com\/images\/booths\/explorer-booth-2d\.svg/.test(r.json.whatsapp)
  && /^https:\/\/bharataiinnovation\.com\/images\/booths\/explorer-booth-3d-600\.jpg\?v=\w+$/.test(r.json.whatsapp_image || '') && /Someone from our team will also reply to you here/.test(r.json.whatsapp), r.text);
check('...kept apart from the numbers', rows("SELECT COUNT(*) AS n FROM bharti_messages WHERE surface <> 'try'")[0].n === before && (await admin('GET', '/api/admin/bharti')).json.messages.every(m => m.surface !== 'try'), '');

// ---------- WhatsApp ----------
db.exec(read('migrations/0065_whatsapp.sql'));
try { db.exec(read('migrations/0066_whatsapp_template_spec.sql')); } catch { /* columns already there */ }
const hooked = async (payload) => {
  const raw = JSON.stringify(payload);
  const sig = 'sha256=' + createHmac('sha256', SECRET).update(raw).digest('hex');
  const res = await worker.fetch(new Request(SITE + '/api/whatsapp/webhook', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Hub-Signature-256': sig }, body: raw }), env, ctx);
  await settle();
  return res.status;
};
let wid = 0;
const inMsg = (from, text, name = 'Priya Nair', type = 'text') => ({ object: 'whatsapp_business_account', entry: [{ id: 'W', changes: [{ field: 'messages', value: { messaging_product: 'whatsapp', metadata: { phone_number_id: PHONE },
  contacts: [{ profile: { name }, wa_id: from }], messages: [type === 'text' ? { from, id: 'wamid.IN' + (++wid), timestamp: String(Math.floor(Date.now() / 1000)), type, text: { body: text } } : { from, id: 'wamid.IN' + (++wid), timestamp: String(Math.floor(Date.now() / 1000)), type, image: { id: 'x' } }] } }] }] });
const sentTo = (n) => meta.filter(m => m.path === PHONE + '/messages' && m.body?.to === n);
const webChat = chat1;
const handover = 'Hi Bharti, I would like to carry on our chat from the website. My chat code is ' + webChat + '.';
check('the website hands over with the chat code typed in (the widget builds wa.me with it)', /wa\.me\/'\s*\+|https:\/\/wa\.me\//.test(read('public/js/bharti.js')) && read('public/js/bharti.js').includes('My chat code is'), '');
let st = await hooked(inMsg('919820011111', handover));
check('WhatsApp, Bharti off (the default): the chat code joins the website chat, and nothing is sent', st === 200 && rows('SELECT DISTINCT wa_number FROM bharti_messages WHERE chat = ?', [webChat]).every(x => x.wa_number === '919820011111') && sentTo('919820011111').length === 0, st);
r = await admin('GET', '/api/admin/bharti?view=whatsapp');
check('...the team sees that chat under WhatsApp, the number masked', r.json.messages.some(m => m.chat === webChat && /^\+[•\d]+1111$/.test(m.wa_number) && m.wa_number.includes('•')), JSON.stringify(r.json.messages.slice(0, 2)));
await admin('PUT', '/api/admin/bharti/settings', { whatsapp: true });
st = await hooked(inMsg('919820011111', handover));
let out = sentTo('919820011111');
check('Bharti on: the hand-over alone gets a hello by name, as a reply from Bharti', out.length === 1 && out[0].body.type === 'text' && /^Hello Priya! I am Bharti/.test(out[0].body.text.body)
  && rows("SELECT created_by FROM wa_messages WHERE wa_number = '919820011111' AND direction = 'out'")[0]?.created_by === 'bharti', JSON.stringify(out.map(o => o.body)));
reply = (sys, q, model) => { calls.at(-1).wa = /on WhatsApp/.test(sys); const l = factWith(sys, /Venue:.*Bharat Mandapam/); return 'At Bharat Mandapam, New Delhi [' + idOf(l) + '].'; };
st = await hooked(inMsg('919820011111', 'Where is it held?'));
out = sentTo('919820011111');
check('...a question is answered on WhatsApp, told it is on WhatsApp, kept in the same chat', out.length === 2 && out[1].body.text.body.startsWith('At Bharat Mandapam, New Delhi.') && calls.at(-1).wa
  && rows("SELECT chat FROM bharti_messages WHERE surface = 'whatsapp' ORDER BY id DESC LIMIT 1")[0].chat === webChat, JSON.stringify(out[1]?.body));
reply = 'NOANSWER';
st = await hooked(inMsg('919820011111', 'Show me the Innovator Booth in 3D'));
out = sentTo('919820011111');
check('...a booth asked for goes as its 3D picture, with its size, price, talk and plan in the caption', out.length === 3 && out[2].body.type === 'image' && /^https:\/\/bharataiinnovation\.com\/images\/booths\/innovator-booth-3d-600\.jpg\?v=\w+$/.test(out[2].body.image.link || '')
  && /Innovator Booth, .*₹[\d,]+ \+ GST\. Includes 2 exhibitor passes and a 12-minute Innovation Talk/.test(out[2].body.image.caption) && out[2].body.image.caption.length <= 1024, JSON.stringify(out[2]?.body));
st = await hooked(inMsg('919820011111', '', 'Priya Nair', 'image'));
check('...a picture sent to us gets no answer from her', sentTo('919820011111').length === 3, '');
db.run("INSERT INTO wa_messages (direction, kind, wa_number, payload, status, created_by, created_at) VALUES ('out', 'reply', '919820011111', '{\"text\":\"Hi Priya, Rahul here\"}', 'sent', 'Rahul', datetime('now'))");
st = await hooked(inMsg('919820011111', 'Thanks Rahul, what are the dates?'));
check('the team answering by hand: she keeps quiet for 12 hours', sentTo('919820011111').length === 3, sentTo('919820011111').length);
st = await hooked(inMsg('919820022222', 'STOP'));
const afterStop = sentTo('919820022222').length;
st = await hooked(inMsg('919820022222', 'When is the event?'));
check('someone who said STOP is never answered by her', sentTo('919820022222').length === afterStop && !rows("SELECT created_by FROM wa_messages WHERE wa_number = '919820022222' AND direction = 'out'").some(x => x.created_by === 'bharti'), JSON.stringify(sentTo('919820022222').map(m => m.body)));
for (let i = 0; i < 30; i++) db.run("INSERT INTO wa_messages (direction, kind, wa_number, payload, status, created_by, created_at) VALUES ('out', 'reply', '919820033333', '{}', 'sent', 'bharti', datetime('now'))");
st = await hooked(inMsg('919820033333', 'When is the event?'));
check('thirty answers a day to one number, then the team takes it', sentTo('919820033333').length === 0, '');
r = await admin('GET', '/api/admin/bharti');
check('Admin counts the chats that went to WhatsApp', r.json.stats.whatsapp >= 1, JSON.stringify(r.json.stats));

console.log(`\n${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
