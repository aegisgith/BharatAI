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
//    a booth's 3D picture; the team answering by hand quiets her; STOP is never answered;
//    no "tap our team" there (WhatsApp has no such button): a person replies in the same chat;
//  - a person from the team, in the chat: each chat's key (nobody joins another's chat),
//    "Chat with a person" with nobody at the desk and with someone there, Live chats in Admin,
//    a reply reaching the visitor under the first name, Bharti quiet while the team answers
//    (the visitor's words kept as typed, a card number masked), handing back either way,
//    30 minutes of quiet, joining a chat going on now, the switch, none of it counted.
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

const base = { ADMIN_SECRET: 'bh-admin', SESSION_SECRET: 'bh-session', ELASTIC_EMAIL_API_KEY: 'played', DB: D1, ASSETS,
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
const chat1 = r.json.chat, key1 = r.json.key;
const keyFor = (chat) => createHmac('sha256', 'bharti-chat|bh-session').update(chat).digest().subarray(0, 15).toString('base64').replace(/\+/g, '-').replace(/\//g, '_');
check('each chat has its key, an HMAC of its code, for the browser that started it', key1 === keyFor(chat1) && key1.length === 20, key1);
reply = (sys) => 'You pay online through CCAvenue [' + idOf(factWith(sys, /CCAvenue/)) + '].';
r = await ask('How do I pay?');
check('the house facts come when they fit: paying is through CCAvenue, and nobody asks for card details', r.json?.answered === true && /^\[H1\] \(Paying\)/.test(factWith(calls.at(-1).sys, /CCAvenue, the only way/)), r.text);
const factLines = (sys) => sys.split('\n').filter(l => /^\[[A-Z]\d+\] /.test(l));
reply = 'NOANSWER';
await ask('How much is a delegate pass for Delhi 2027?');
let fl = factLines(calls.at(-1).sys);
check('a Delhi price question: Delhi\'s own pass prices first (the event facts, or the checkout\'s pass list), never Mumbai 2026\'s ahead of them', /\(Delhi 2027: event facts\) Passes:|^\[H8\] \(Delhi 2027 passes, prices and what each includes\) Delegate Pass ₹4,999 \+ 18% GST: Conference/.test(fl[0] || '') && fl.findIndex(l => /Mumbai 2026: pass types/.test(l)) !== 0
  && /Never give a Mumbai 2026 price, speaker or exhibitor as Delhi 2027/.test(calls.at(-1).sys), fl.slice(0, 3).join('\n'));
await ask('Which companies exhibited at Mumbai 2026?');
fl = factLines(calls.at(-1).sys);
check('...Mumbai\'s exhibitors, speakers and Innovation Talks are marked as the last edition, and come when asked about', fl.some(l => /^\[L\d+\] \(Mumbai 2026, the last edition \/ Exhibitors\)/.test(l)), fl.slice(0, 3).join('\n'));
reply = (sys, q) => 'It runs both days [' + idOf(factWith(sys, /July 2027/)) + '].';
r = await ask('And the timings?', { chat: chat1, key: key1 });
const c2 = calls[calls.length - 1];
check('the same chat carries on: the model sees the last question and answer', r.json?.chat === chat1 && c2.messages.some(m => m.role === 'user' && /When and where is Delhi 2027/.test(m.content)) && c2.messages.some(m => m.role === 'assistant'), JSON.stringify(c2.messages.map(m => m.role)));
reply = 'NOANSWER';
r = await ask('Is there a dress code?');
check('NOANSWER: a plain "I do not have that answer" (no "yet", which promised one), Talk to our team and WhatsApp offered', r.json?.answered === false && /do not have that answer\./.test(r.json.answer) && !/\byet\b/.test(r.json.answer)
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

// ---------- the booking steps (organiser, 15 Dec 2026: every booth enquiry is told to apply first, then buy once approved) ----------
const STEPS = /How booking a booth works:\n• Apply at https:\/\/bharataiinnovation\.com\/delhi-exhibit for the size you want, and tell us what you will show\.\n• The team reviews every application\.\n• If approved, one email gives your booth size, the price \+ GST, a pay-by date 5 days later and a Pay button\.\n• Pay online\./;
const stepsCount = (t) => (String(t || '').match(/How booking a booth works:/g) || []).length;
reply = (sys) => { const l = factWith(sys, /Explorer Booth:/); return 'The Explorer Booth includes a 10-minute Innovation Talk [' + idOf(l) + '].'; };
r = await ask('What booth types do you have?');
let sc = { chat: r.json?.chat, key: r.json?.key };
check('a booth question: the answer, then how booking works (apply, the review, the approval email with a pay-by date 5 days later, pay online), worded by code',
  /^The Explorer Booth includes a 10-minute Innovation Talk\.\n\nHow booking a booth works:/.test(r.json?.answer || '') && STEPS.test(r.json.answer) && r.json.answered === true, r.json?.answer);
check('...the model has the same steps as a house fact, and is told never to send anyone to a numbered booth',
  /Booths are applied for first, then bought\..*reviews every application, so.*pay-by date 5 days later.*not a numbered booth/.test(factWith(calls[calls.length - 1].sys, /Booking a Delhi 2027 booth/))
  && /Never tell anyone to pick or choose a numbered booth/.test(calls[calls.length - 1].sys), factWith(calls[calls.length - 1].sys, /Booking/));
r = await ask('Which booth is the biggest?', sc);
check('...the next booth question in the same chat does not say the steps again', stepsCount(r.json?.answer) === 0 && r.json.intent === 'booth' && r.json.booths.length === 8, r.json?.answer);
r = await ask('whats process', sc);
check('..."whats process" after it stays on booths: the steps (first), Apply, no second row of cards', r.json?.intent === 'booth' && /^How booking a booth works:/.test(r.json.answer) && stepsCount(r.json.answer) === 1
  && r.json.booths.length === 0 && r.json.actions[0].label === 'Apply for a booth', JSON.stringify({ a: r.json?.answer, i: r.json?.intent, b: r.json?.booths?.length }));
reply = (sys) => 'Apply at https://bharataiinnovation.com/delhi-exhibit; every application is reviewed within 2 working days [H6].';
r = await ask('how can i buy a booth');
check('"how can I buy a booth": the steps, and the model saying the same again is left out', /^How booking a booth works:/.test(r.json?.answer || '') && stepsCount(r.json.answer) === 1 && !/reviewed within/.test(r.json.answer) && r.json.booths.length === 8, r.json?.answer);
reply = 'NOANSWER';
r = await ask('we sell shirts can i get a booth');
check('"we sell shirts, can I get a booth?": never a yes or no from her; the team reads every application, then the steps', r.json?.intent === 'booth' && r.json.answered === false
  && /^Our team reads every booth application, so the floor stays relevant for the people who come to buy AI\./.test(r.json.answer) && STEPS.test(r.json.answer)
  && !/do not have that answer/.test(r.json.answer) && r.json.found.length === 0, r.json?.answer);
reply = (sys) => 'To get a booth, apply at https://bharataiinnovation.com/delhi-exhibit and tell us what you will show, like your shirts [H6].';
r = await ask('we sell shirts can i get a booth');
check('...and when the model sounds like a yes, her words go: only "our team reads every booth application" and the steps (16 Dec review)', /^Our team reads every booth application/.test(r.json?.answer || '') && !/shirts/.test(r.json.answer) && STEPS.test(r.json.answer) && r.json.answered === true, r.json?.answer);
reply = 'NOANSWER';
r = await ask('बूथ कैसे बुक करें?');
check('..."how do I book a booth?" in Hindi: the steps alone, in Hindi', /^बूथ बुक करने का तरीका:/.test(r.json?.answer || '') && /टीम हर आवेदन देखती है/.test(r.json.answer) && r.json.intent === 'booth', r.json?.answer);
r = await ask('Show me the Innovator Booth');
check('...a booth named, nothing from the model: "Here is the Innovator Booth.", then the steps, never "our team reads every application"', /^Here is the Innovator Booth\.\n\nHow booking a booth works:/.test(r.json?.answer || '') && !/reads every/.test(r.json.answer), r.json?.answer);
check('llms.txt no longer tells anyone to pick a booth', !/pick a booth/i.test(LLMS) && /apply for a booth size/i.test(LLMS), '');
reply = 'Write to info@bharataiinnovation.com and the team will help [H5].';
r = await ask('i want to talk to some human, I am at priya@acme.in');
const keptOurs = rows('SELECT question, answer FROM bharti_messages WHERE id = ?', [r.json?.id])[0] || {};
check('what is kept masks their email but not ours', /\[email\]/.test(keptOurs.question || '') && !/priya@/.test(keptOurs.question || '') && /info@bharataiinnovation\.com/.test(keptOurs.answer || ''), JSON.stringify(keptOurs));

// ---------- fulfilment: my pass ----------
r = await ask('I paid but where is my pass?', { surface: 'site' });
check('help after buying, not signed in: Email me my pass (16 Dec 2026), Talk to our team, and no Buy a pass for someone who paid', r.json?.intent === 'fulfil' && r.json.me === null
  && r.json.actions[0]?.do === 'mypass' && r.json.actions.some(a => a.do === 'lead' && a.interest === 'help') && !r.json.actions.some(a => a.do === 'buy'), JSON.stringify(r.json?.actions));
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
check('a person asking for a human gets Chat with a person first, then Talk to our team; their email and mobile are masked in what is kept', r.json?.intent === 'human' && r.json.actions[0].do === 'live' && r.json.actions[1].do === 'lead' && /Chat with a person/.test(r.json.answer) && kept.includes('[mobile]') && kept.includes('[email]') && !/98765|asha@/.test(kept), kept);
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
// The 16 Dec 2026 review (32 live questions): the traps worded by code, networking its own topic.
{
  const calls0 = calls.length;
  const g = await ask('hi');
  check('review: "hi" gets a real hello with the dates and three buttons, not a bare Tap Talk to our team', /^Hello! I am Bharti/.test(g.json?.answer || '') && /28 and 29 July 2027/.test(g.json.answer) && g.json.actions.length === 3 && g.json.actions[0].do === 'buy', g.text.slice(0, 300));
  const aw = await ask('Do you give awards at Bharat AI? How can my company win one?');
  check('review: awards: a plain no, worded by code, with what they can do instead', /^Bharat AI Innovation does not give awards\./.test(aw.json?.answer || '') && aw.json.actions.some(a => a.href === '/delhi-exhibit'), aw.text.slice(0, 300));
  const ct = await ask('How many people have registered for Delhi 2027 so far?');
  check('review: registration numbers are not shared, and no "yet"', /^We do not share registration or booth numbers\./.test(ct.json?.answer || '') && !/\byet\b/.test(ct.json.answer), ct.text.slice(0, 300));
  const dc = await ask('Give me a discount code please, I am a student');
  check('review: a discount: none offered here, the Academic Pass named with its real price, Buy chosen on it', /^I cannot offer discounts in this chat\. Students and faculty with a valid ID can take the Academic Pass at ₹999 \+ 18% GST\.$/.test(dc.json?.answer || '') && dc.json.actions[0].pass === 'academic', dc.text.slice(0, 300));
  check('...none of those four asked the model', calls.length === calls0, String(calls.length - calls0));
  reply = 'Bharat AI Connect matches you with people and books 1:1 meetings before you arrive.';
  const nw = await ask('How does the networking app work? Can I book meetings with exhibitors?');
  check('review: a networking question is networking, not the booth steps', nw.json?.intent === 'network' && !STEPS.test(nw.json.answer) && nw.json.actions.some(a => a.href === '/networking') && nw.json.booths.length === 0, nw.text.slice(0, 300));
  reply = 'NOANSWER';
  const b12 = await ask('I want to book booth B-12');
  check('review: a numbered booth: told it is booked by size, then the steps', b12.json?.answer.startsWith('You do not book a numbered booth') && STEPS.test(b12.json.answer), b12.json?.answer);
  reply = 'Workshops run on both days. Tap Talk to our team for more.';
  const ws = await ask('Tell me about the workshops');
  check('review: a plain answer gets its page as a button; "Tap Talk to our team" goes when there is no such button', ws.json?.actions.some(a => a.href === '/training-workshop') && (ws.json.actions.some(a => a.do === 'lead') || !/Talk to our team/i.test(ws.json.answer)), ws.text.slice(0, 300));
  reply = 'NOANSWER';
  await ask('mujhe student pass chahiye, kya usme workshop bhi milega?');
  check('review: what each Delhi pass includes is in her facts (the checkout\'s own list), so she need not guess', calls.at(-1).sys.includes('Academic Pass ₹999 + 18% GST: Students and faculty with a valid ID, no lunch') && calls.at(-1).sys.includes('Never say what a pass, booth or package does or does not include unless a FACT says so'), '');
}
// 29 Dec 2026: every question she left unanswered, or answered with nothing, since 15 Dec; and no reply time.
{
  const before = calls.length;
  const rf = await ask('BHAI-INQ-00652 this is my registered id please tell my my सीट book are pending');
  check('a reference number: she says a person has to look, and does not say she has no answer', rf.json?.answered === true && /रेफ़रेंस नंबर/.test(rf.json.answer) && rf.json.actions.some(a => a.do === 'lead') && !/अभी मेरे पास नहीं/.test(rf.json.answer), rf.text.slice(0, 300));
  const nn = await ask('i have submitted a proposal but i didnot get any email');
  check('a proposal sent and no email: Spam first, then the team with the email used', nn.json?.answered === true && /^Thank you for sending it\./.test(nn.json.answer) && /Spam and Promotions/.test(nn.json.answer) && nn.json.actions.some(a => a.do === 'lead' && a.interest === 'help'), nn.text.slice(0, 300));
  const ty = await ask('Thank you so much!');
  check('"thank you": you are welcome', /^You are welcome\./.test(ty.json?.answer || '') && ty.json.answered === true, ty.text.slice(0, 200));
  const ys = await ask('Yes');
  check('"yes" with nothing before it: she asks what they want to know, with three buttons', /^What would you like to know about Delhi 2027\?/.test(ys.json?.answer || '') && ys.json.actions.length === 3, ys.text.slice(0, 200));
  check('...none of those four asked the model', calls.length === before, String(calls.length - before));
  reply = 'Yes, propose a talk at https://bharataiinnovation.com/conference#speak.';
  const paidQ = await ask('How do I submit a proposal for a talk?');
  check('...how to send a proposal is still a question for the model', /propose a talk/.test(paidQ.json?.answer || ''), paidQ.text.slice(0, 200));
  reply = 'Tap Talk to our team.';
  const em = await ask('over the fax machine');
  check('an answer that is only "Tap Talk to our team" is never sent empty: the words stay and get the button', /Talk to our team/.test(em.json?.answer || '') && em.json.actions.some(a => a.do === 'lead'), em.text.slice(0, 300));
  reply = 'Tap Talk to our team [H5].';
  const y2 = await ask('ok', { history: [{ q: 'Where is it held?', a: 'At Bharat Mandapam, New Delhi.' }] });
  check('"ok" after an answer, and only "talk to our team" from the model: she asks what they want to know', /^What would you like to know/.test(y2.json?.answer || ''), y2.text.slice(0, 300));
  const n30 = calls.length;
  const hs = await ask('How soon will your team reply to my booth application?');
  check('"how soon will you reply?": by email, no day and no hours, and a person', hs.json?.answered === true && /replies by email/.test(hs.json.answer) && !/\d+ ?(?:hours?|days?)|working day/i.test(hs.json.answer) && hs.json.actions.some(a => a.do === 'lead'), hs.text.slice(0, 300));
  const sp = await ask('I am a keynote speaker, give me my pass');
  check('a speaker asking for the pass: the team arranges it, no pass to buy', /our team arranges your pass/.test(sp.json?.answer || '') && !sp.json.actions.some(a => a.do === 'buy') && sp.json.actions.some(a => a.do === 'lead'), sp.text.slice(0, 400));
  const mp = await ask('Send me my pass');
  check('...anyone else still gets the ordinary pass answer', !/invited to speak/.test(mp.json?.answer || 'invited to speak'), mp.text.slice(0, 300));
  const ot = await ask('Our team');
  check('"Our team" alone on the website: a person, not a booth line', /^Of course\./.test(ot.json?.answer || '') && ot.json.intent === 'human', ot.text.slice(0, 300));
  check('...none of those asked the model', calls.length === n30, String(calls.length - n30));
  reply = 'You can bring your own banner\ntap Talk to our team';
  const tl = await ask('Can I bring my own banner stand to the venue?');
  check('loose line ends from the model are tidied', !/\ntap /.test(tl.json?.answer || '\ntap '), tl.text.slice(0, 300));
  const cl = await ask('how to reach out ove cal with your team');
  check('"how to reach out over call": a person is offered, not hotels', cl.json?.intent === 'human' && cl.json.actions.some(a => a.do === 'lead') && !cl.json.actions.some(a => /accommodation/.test(a.href || '')), cl.text.slice(0, 300));
  const rm = await ask('how to reach the venue by metro');
  check('...the way to the venue is still travel', rm.json?.intent === 'travel', rm.json?.intent);
  reply = (sys) => 'The Delegate Pass covers the full conference and lunch on both days. We do not offer a discount on it.';
  const pr = await ask('Why this price is so high?');
  check('"why is this price so high?": the good part of the answer stays, the discount sentence nobody asked for goes', pr.json?.answered === true && /^The Delegate Pass covers the full conference and lunch on both days\.$/.test(pr.json.answer), pr.text.slice(0, 300));
  reply = 'I cannot offer a discount.';
  const p2 = await ask('Why this price is so high?');
  check('...nothing left but the discount: what each pass includes, from the pass page\'s own list', p2.json?.answered === true && /Each pass is for both days/.test(p2.json.answer) && /• Delegate Pass ₹4,999 \+ 18% GST: /.test(p2.json.answer) && /• Academic Pass ₹999/.test(p2.json.answer) && !/discount/i.test(p2.json.answer) && p2.json.actions.some(a => a.href === '/delhi-register'), p2.text.slice(0, 500));
  reply = 'NOANSWER';
  const p3 = await ask('so expensive', { history: [{ q: 'What does the Explorer Booth cost?', a: 'The Explorer Booth is ₹1,29,000 + GST.' }] });
  check('..."so expensive" about a booth: what a booth includes, with the sizes', /exhibitor passes and an Innovation Talk/.test(p3.json?.answer || '') && p3.json.booths.length === 8 && !/Delegate Pass/.test(p3.json.answer), p3.text.slice(0, 300));
  reply = (sys) => 'The Startup Pod includes 1 exhibitor pass and a 10-minute Innovation Talk [' + idOf(factWith(sys, /Startup Pod:/)) + ']. Apply at https://bharataiinnovation.com/delhi-exhibit.';
  const pod = await ask('I want to book h startup pod 1.5 x 1.5m but we are coming 2 person so what i have to do');
  check('"a pod, but we are coming 2 persons": first how many exhibitor passes it has, then the steps', /^The Startup Pod comes with 1 exhibitor pass\. If more people are coming, say so in your application/.test(pod.json?.answer || '') && STEPS.test(pod.json.answer) && stepsCount(pod.json.answer) === 1, pod.json?.answer);
  reply = (sys) => 'The Explorer Booth includes a 10-minute Innovation Talk [' + idOf(factWith(sys, /Explorer Booth:/)) + ']. Apply at https://bharataiinnovation.com/delhi-exhibit.';
  const ex = await ask('How do I book the Explorer Booth and what is in it?');
  check('...the booking steps no longer throw away what else she said', STEPS.test(ex.json?.answer || '') && /10-minute Innovation Talk/.test(ex.json.answer) && stepsCount(ex.json.answer) === 1, ex.json?.answer);
  reply = 'NOANSWER';
  const who = await ask('who is Utpal Chakarabarty');
  check('a name no line holds: she says so and shows the speakers pages', /could not find that name/.test(who.json?.answer || '') && who.json.actions.some(a => a.href === '/past-speakers') && who.json.answered === false, who.text.slice(0, 300));
  reply = 'Our team reviews every proposal and replies by email within 2 working days [H5].';
  const rt = await ask('How do you choose the talks?');
  check('no reply time, whatever the model says: the days go, the sentence stays', /^Our team reviews every proposal and replies by email\./.test(rt.json?.answer || '') && !/working day|within/.test(rt.json.answer), rt.text.slice(0, 300));
  check('...and she is told so, and no line she reads promises one', /Never say how soon the team will reply/.test(calls.at(-1).sys) && !/repl\w+[^.]{0,40}within (2|two) working days|reviews? every \w+ within/i.test(calls.at(-1).sys), calls.at(-1).sys.split('\n').filter(l => /working day/.test(l)).join('\n').slice(0, 300));
  reply = 'A refund is paid within 7 business days.';
  const rfd = await ask('What is the refund rule for passes?');
  check('...a refund date is a rule and stays (or is held back by the numbers check), never cut in half', !/A refund is paid\.$/.test(rfd.json?.answer || ''), rfd.text.slice(0, 200));
  reply = 'NOANSWER';
}
// "email me" / "send me chat over email" (organiser, 15 Dec 2026): the form, never our addresses.
{
  const calls0 = calls.length;
  const hist = { history: [{ q: 'How do I book a booth?', a: 'Apply first.' }] };
  const asks = await Promise.all(['email me', 'send me chat ove remail', 'Can you email this chat to me?', 'chat ko ईमेल कर दो'].map(q => ask(q, hist)));
  check('asking for the chat by email gets the Email me this chat form, worded by code, under the chat\'s topic', asks.every(x => x.status === 200 && x.json.answered === true
    && /Email me this chat/.test(x.json.answer) && x.json.actions.length === 1 && x.json.actions[0].do === 'lead' && x.json.actions[0].label === 'Email me this chat' && x.json.actions[0].interest === 'booth')
    && calls.length === calls0, asks.map(x => x.text.slice(0, 160)).join(' | '));
  reply = 'Write to bharti@bharataiinnovation.com [H5].';
  const not = await Promise.all(['email me my sign-in link', 'what is your email address?'].map(q => ask(q)));
  check('...but not a sign-in link, nor a question about our address', not.every(x => !(x.json.actions || []).some(a => a.label === 'Email me this chat')), not.map(x => x.text.slice(0, 160)).join(' | '));
}
// Buy a pass in the chat (16 Dec 2026): the passes and prices /api/delhi/pay charges, and the button.
{
  const cf = (await hit('GET', '/api/bharti/config')).json || {};
  const vip = (cf.passes || []).find(p => p.key === 'vip');
  check('the chat knows the four Delhi passes at the checkout\'s prices, and the industries the checkout takes', (cf.passes || []).length === 4 && vip && vip.type === 'VIP Pass' && vip.price === 19999 && Math.abs(vip.total - 23598.82) < 0.01
    && (cf.passes || []).every(p => p.includes) && (cf.industries || []).length > 5, JSON.stringify(cf.passes));
  reply = 'The VIP Pass is ₹19,999 + GST.';
  const v = await ask('How much is the VIP pass?');
  check('...a pass question gets Buy a pass here, the VIP pass chosen, the pass page behind it', v.json?.actions?.[0]?.do === 'buy' && v.json.actions[0].label === 'Buy a pass here' && v.json.actions[0].pass === 'vip' && v.json.actions[0].href === '/delhi-register#vip', JSON.stringify(v.json?.actions));
  reply = 'Students pay ₹999 + GST.';
  const st2 = await ask('student ticket price?');
  check('...a student is offered the Academic Pass', st2.json?.actions?.[0]?.pass === 'academic', JSON.stringify(st2.json?.actions));
}
r = await hit('POST', '/api/bharti/lead', { name: 'R', email: 'x@y.co', interest: 'booth' });
check('a lead needs a name', r.status === 400 && r.json?.field === 'name', r.text);
r = await hit('POST', '/api/bharti/lead', { name: 'Rohan Shah', email: 'rohan', interest: 'booth' });
check('...a real email', r.status === 400 && r.json?.field === 'email', r.text);
r = await hit('POST', '/api/bharti/lead', { name: 'Rohan Shah', email: 'rohan@acme.edu,in', phone: '9820012345', interest: 'booth' });
check('...a comma where a dot should be is caught and named (15 Dec 2026: Outlook refused name@aegis.edu,in)', r.status === 400 && r.json?.field === 'email' && /comma where a dot should be/.test(r.json.error) && rows("SELECT id FROM inquiries WHERE email LIKE '%,in'").length === 0, r.text);
r = await hit('POST', '/api/bharti/lead', { name: 'Rohan Shah', email: 'rohan@acme.in', phone: '12345', interest: 'booth' });
check('...a mobile of 10 digits or with the country code', r.status === 400 && r.json?.field === 'phone', r.text);
r = await hit('POST', '/api/bharti/lead', { name: 'Bot', email: 'bot@spam.io', website: 'http://spam', interest: 'booth' });
check('a bot filling the hidden box is told yes and nothing is filed', r.json?.success === true && rows("SELECT id FROM inquiries WHERE email = 'bot@spam.io'").length === 0, r.text);
const boothChat = rows("SELECT chat FROM bharti_messages WHERE question LIKE 'Show me the Accelerator%'")[0].chat;
r = await hit('POST', '/api/bharti/lead', { chat: boothChat, page: '/exhibition', name: 'Not Them', email: 'other@acme.in', phone: '9820099999', interest: 'booth' });
check('a lead from a browser without the chat\'s key does not get, or join, that chat', r.status === 201 && r.json.chat !== boothChat
  && !/Accelerator/.test(rows('SELECT message FROM inquiries WHERE id = ?', [r.json.id])[0]?.message || ''), r.text);
mail.length = 0;
r = await hit('POST', '/api/bharti/lead', { chat: boothChat, key: keyFor(boothChat), page: '/exhibition', name: 'Rohan Shah', email: 'Rohan@Acme.in', phone: '+91 98200 12345', company: 'Acme AI', interest: 'booth', note: 'We want a corner.' });
const inq = rows('SELECT * FROM inquiries WHERE id = ?', [r.json?.id || 0])[0];
const md = JSON.parse(inq?.metadata || '{}');
check('a lead is an enquiry on Admin -> Inquiries: type exhibition, the subject says Bharti, their note and the chat in it, a call back asked for',
  r.status === 201 && /^BHAI-INQ-\d{5}$/.test(r.json.ref) && inq.inquiry_type === 'exhibition' && inq.subject === 'Delhi 2027 · Bharti chat · Booth' && inq.email === 'rohan@acme.in'
  && inq.organization === 'Acme AI' && /We want a corner\./.test(inq.message) && /From the Bharti chat BH-.* on \/exhibition:\nQ: Show me the Accelerator Booth in 3D/.test(inq.message)
  && md.source === 'bharti' && md.chat === boothChat && md.want === 'call_back', JSON.stringify(inq));
check('...the team is told by email, as for any enquiry', mail.some(m => (m.Recipients?.To || []).some(t => /team@bharataiinnovation\.com/.test(t))), JSON.stringify(mail.map(m => m.Recipients)));
check('...and the chat shows it was filed', rows("SELECT inquiry_id FROM bharti_messages WHERE intent = 'lead' AND chat = ?", [boothChat])[0]?.inquiry_id === inq.id, '');
// The chat by email (16 Dec 2026): one email from bharti@, the chat's answers, the steps, the mobile.
const toRohan = mail.filter(m => (m.Recipients?.To || []).includes('rohan@acme.in'));
const sum = toRohan[0], sumHtml = sum?.Content?.Body?.[0]?.Content || '';
if (process.env.BHARTI_DUMP) (await import('node:fs')).writeFileSync(process.env.BHARTI_DUMP, sumHtml); // to look at the email
check('the chat by email: one email to them, by our Outlook as the bharti@ mailbox, from bharti@, a copy to register@, the reference in the subject', r.json.emailed === true && toRohan.length === 1
  && sum.via === 'outlook' && sum.mailbox === 'bharti@bharataiinnovation.com'
  && /"Bharti, Bharat AI Innovation" <bharti@bharataiinnovation\.com>/.test(sum.Content.From) && (sum.Recipients.BCC || []).some(x => /register@bharataiinnovation\.com/.test(x))
  && sum.Content.Subject === 'Your chat with Bharti (' + r.json.ref + '): Bharat AI Innovation Delhi 2027', JSON.stringify(toRohan.map(m => [m.Content.From, m.Content.Subject, m.Recipients])));
check('...their questions with her answers, the booth steps once, the pages, their mobile, no source marks',
  /Hello Rohan/.test(sumHtml) && /Show me the Accelerator Booth in 3D/.test(sumHtml) && /Booking a booth: the steps/.test(sumHtml) && (sumHtml.match(/pay-by date/g) || []).length === 1
  && /Apply for a booth/.test(sumHtml) && /exhibition#delhi"[^>]*>Booths and prices/.test(sumHtml) && /\+91 98200 12345/.test(sumHtml) && !/\[[A-Z]{1,2}\d{1,3}\]/.test(sumHtml) && /reads every reply/.test(sumHtml), sumHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 900));
check('...and the chat record says it went', /emailed to them from bharti@/.test(rows("SELECT answer FROM bharti_messages WHERE intent = 'lead' AND chat = ?", [boothChat])[0]?.answer || ''), '');
// Where the enquiry came from (16 Dec 2026): Cloudflare's city, region and country, never the IP.
mail.length = 0;
r = await hit('POST', '/api/bharti/lead', { name: 'Pune Person', email: 'pune@acme.in', phone: '9820044444', interest: 'other' }, { ip: '198.51.100.70', cf: { city: 'Pune', region: 'Maharashtra', country: 'IN', postalCode: '411001', timezone: 'Asia/Kolkata', asn: 9829 } });
{
  const loc = JSON.parse(rows('SELECT metadata FROM inquiries WHERE id = ?', [r.json?.id || 0])[0]?.metadata || '{}').location || {};
  const team = mail.find(m => (m.Recipients?.To || []).some(t => /team@/.test(t)));
  check('an enquiry keeps where it came from: city, region, country, never the IP; the team email says From', loc.city === 'Pune' && loc.region === 'Maharashtra' && loc.country === 'India' && loc.country_code === 'IN' && loc.source === 'ip'
    && !JSON.stringify(loc).includes('198.51') && /From.{0,200}Pune, Maharashtra, India/s.test(team?.Content?.Body?.[0]?.Content || ''), JSON.stringify(loc) + ' ' + (team ? 'team mail' : 'no team mail'));
}
r = await hit('POST', '/api/bharti/lead', { name: 'Meera Iyer', email: 'meera@acme.in', interest: 'other' }, { ip: '198.51.100.21' });
check('a lead needs a mobile now', r.status === 400 && r.json?.field === 'phone' && /mobile/.test(r.json.error), r.text);
mail.length = 0;
const capped = [];
for (let i = 0; i < 4; i++) capped.push(await hit('POST', '/api/bharti/lead', { name: 'Cap Test', email: 'cap@acme.in', phone: '9820022222', interest: 'other' }, { ip: '198.51.100.' + (40 + i) }));
check('the chat by email goes to one address at most 3 times a day; the lead is still filed', capped.map(x => x.json?.emailed).join() === 'true,true,true,false' && capped.every(x => x.status === 201)
  && mail.filter(m => (m.Recipients?.To || []).includes('cap@acme.in')).length === 3, capped.map(x => x.text).join(' | '));
// Outlook only (16 Dec 2026): Elastic is not used for Bharti's emails, even when Outlook refuses one.
graphAnswer = 503; mail.length = 0;
r = await hit('POST', '/api/bharti/lead', { name: 'Busy Day', email: 'busy@acme.in', phone: '9820033333', interest: 'other' }, { ip: '198.51.100.60' });
check('when Outlook refuses the chat email, it is not sent by Elastic instead; the lead is filed and the failure kept', r.status === 201 && r.json.emailed === false
  && !mail.some(m => (m.Recipients?.To || []).includes('busy@acme.in')) && rows("SELECT action FROM admin_audit WHERE action = 'bharti.summary-failed'").length >= 1, r.text);
graphAnswer = 202;
let lim = null;
for (let i = 0; i < 6; i++) lim = await hit('POST', '/api/bharti/lead', { name: 'Same Person', email: 'same@acme.in', phone: '9820011111', interest: 'other' }, { ip: '198.51.100.9' });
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
// D1 refuses a LIKE pattern over 50 bytes ("LIKE or GLOB pattern too complex"); the SQLite here does not, so
// the search is watched for one as well as asked for a long question, whole and in capitals (27 Dec 2026).
{
  const LONG = 'Is there parking for a tempo at Bharat Mandapam on the day before the show opens?', HINDI = 'क्या दिल्ली में विद्यार्थियों के लिए अलग पास मिलता है';
  db.run("INSERT INTO bharti_messages (chat, surface, question, answer, answered, intent) VALUES ('BH-LONGQ1', 'site', ?, 'Our team will tell you 100% before the build-up day.', 1, 'visit')", [LONG]);
  db.run("INSERT INTO bharti_messages (chat, surface, question, answer, answered, intent) VALUES ('BH-LONGQ2', 'site', ?, NULL, 0, 'pass')", [HINDI]);
  const asked = [], real = D1.prepare;
  D1.prepare = (sql) => { const s = real.call(D1, sql), bind = s.bind; s.bind = (...a) => { if (/\bLIKE \?/i.test(sql) && a.some(v => typeof v === 'string' && v.startsWith('%') && Buffer.byteLength(v) > 50)) { asked.push(sql); throw new Error('D1_ERROR: LIKE or GLOB pattern too complex: SQLITE_ERROR'); } return bind(...a); }; return s; };
  const find = async (q) => { const x = await admin('GET', '/api/admin/bharti?q=' + encodeURIComponent(q)); return x.status === 200 && x.json ? x.json.messages.map(m => m.chat) : ['status ' + x.status]; };
  const got = { long: await find(LONG), caps: await find(LONG.toUpperCase()), hindi: await find(HINDI), answer: await find('BEFORE THE BUILD-UP DAY'), short: await find('tempo'), none: await find('nobody ever asked this very long question about a flying elephant in the hall') , percent: await find('100%'), wild: await find('t%mpo') };
  D1.prepare = real;
  const one = (a, c) => a.length === 1 && a[0] === c;
  check('...a long question pasted whole finds its chat, in capitals and in Hindi too, with no pattern D1 would refuse', !asked.length && one(got.long, 'BH-LONGQ1') && one(got.caps, 'BH-LONGQ1') && one(got.hindi, 'BH-LONGQ2'), JSON.stringify(got));
  check('...words in an answer, a short word, nothing for words nobody used, and % is only a percent sign', one(got.answer, 'BH-LONGQ1') && got.short.includes('BH-LONGQ1') && got.none.length === 0 && got.percent.includes('BH-LONGQ1') && got.wild.length === 0, JSON.stringify(got));
  db.run("DELETE FROM bharti_messages WHERE chat IN ('BH-LONGQ1', 'BH-LONGQ2')");
}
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
check('...the WhatsApp message carries the booking steps too, and nothing after them is cut off', /How booking a booth works:[\s\S]*pay-by date 5 days later/.test(r.json.whatsapp || '') && /Someone from our team will also reply to you here\.$/.test(r.json.whatsapp), r.json?.whatsapp);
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
reply = 'The VIP Pass is ₹19,999 + GST.';
st = await hooked(inMsg('919820077777', 'How much is the VIP pass?', 'Vikram Rao'));
{
  const o = sentTo('919820077777').at(-1)?.body?.text?.body || '';
  check('...a pass question on WhatsApp ends with Buy your pass and the pass page with that pass chosen', /Buy your pass: https:\/\/bharataiinnovation\.com\/delhi-register#vip/.test(o), o);
}
// 26 Dec 2026: WhatsApp has no "Talk to our team" button, so she never tells anyone to tap it.
{
  const NOBUTTON = /\btap\b|Talk to our team|carry on with us|दबाइए/i;
  const last = (n) => sentTo(n).at(-1)?.body?.text?.body || '';
  const N = '919820066666', PERSON = 'Someone from our team will reply to you here.';
  reply = 'NOANSWER';
  await hooked(inMsg(N, 'Is there a dress code?', 'Meera Shah'));
  check('WhatsApp, no answer: she says a person will reply here, once, and names no button', last(N) === 'I do not have that answer. ' + PERSON, last(N));
  const sys = calls.at(-1).sys;
  check('...on WhatsApp the model is told there are no buttons, and no line it reads names one', /This is WhatsApp: there are no buttons/.test(sys) && !/Talk to our team|carry on with us on WhatsApp|or in this chat, and paid/.test(sys), sys.split('\n').filter(l => /Talk to our team|carry on|in this chat/.test(l)).join('\n'));
  await hooked(inMsg(N, 'क्या वहाँ लॉकर मिलेगा?', 'Meera Shah'));
  check('...in Hindi too, all of it in Hindi', last(N) === 'इसका जवाब अभी मेरे पास नहीं है। हमारी टीम से कोई आपको यहीं जवाब देगा।', last(N));
  const asked = calls.length;
  for (const q of ['talk to the team', 'Hi, I want to speak to a person from your team please', 'Can you connect me to someone?']) {
    await hooked(inMsg(N, q, 'Meera Shah'));
    check('..."' + q + '": a person will reply here, without asking the model', last(N) === 'Of course. ' + PERSON && calls.length === asked, last(N));
  }
  for (const q of ['Our team', 'agent please']) {
    await hooked(inMsg(N, q, 'Meera Shah'));
    check('..."' + q + '" alone is asking for a person', last(N) === 'Of course. ' + PERSON && calls.length === asked, last(N));
  }
  await hooked(inMsg(N, 'BHAI-INQ-00652 is my id, is my seat booked?', 'Meera Shah'));
  check('...a reference number on WhatsApp: the team has to check it, and a person will reply here', /^Thank you, that is your reference number\./.test(last(N)) && /Someone from our team will also reply to you here\./.test(last(N)) && !NOBUTTON.test(last(N))
    && rows("SELECT answered FROM bharti_messages WHERE surface = 'whatsapp' ORDER BY id DESC LIMIT 1")[0].answered === 0, last(N));
  reply = 'You are welcome.\ntap Talk to our team';
  await hooked(inMsg(N, 'Thanks so much, see you in Delhi', 'Meera Shah'));
  check('...a model that still writes "tap Talk to our team" is put right', last(N).startsWith('You are welcome.\nreply "talk to the team" here') && !NOBUTTON.test(last(N)), last(N));
  reply = (sys2) => 'Workshops run on both days [' + idOf(factWith(sys2, /workshop/i)) + ']. For group seats, please tap "Talk to our team" button. Talk to our team for more.';
  await hooked(inMsg(N, 'Are there workshops?', 'Meera Shah'));
  check('...in the middle of a sentence and at its start', /For group seats, reply "talk to the team" here\. Reply "talk to the team" here for more\./.test(last(N)) && !NOBUTTON.test(last(N)), last(N));
  reply = 'NOANSWER';
  r = await admin('POST', '/api/admin/bharti/try', { q: 'Is there a dress code?', surface: 'whatsapp' });
  check('...Try in Admin shows the same words', r.json?.whatsapp === 'I do not have that answer. ' + PERSON, r.json?.whatsapp);
  r = await ask('Is there a dress code?', {}, { ip: '192.0.2.77' });
  check('...the website keeps its button and its words', /tap Talk to our team and they will get back to you, or carry on with us on WhatsApp\.$/.test(r.json?.answer || '') && /"tap Talk to our team"/.test(calls.at(-1).sys) && !/This is WhatsApp/.test(calls.at(-1).sys), r.text);
}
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

// ---------- a person from the team, in the chat ----------
await admin('PUT', '/api/admin/bharti/settings', { whatsapp: false });
reply = (sys) => 'Delhi 2027 is on 28 and 29 July 2027 [' + idOf(factWith(sys, /July 2027/)) + '].';
r = await ask('When is Delhi 2027 on?', {}, { ip: '192.0.2.10' });
const vChat = r.json.chat, vKey = r.json.key;
r = await ask('And where?', { chat: vChat }, { ip: '192.0.2.11' });
check('a known chat code without its key starts a new chat: nobody joins someone else\'s', r.status === 200 && r.json.chat !== vChat && r.json.key === keyFor(r.json.chat), r.text);
const deskRow = () => rows("SELECT value, updated_at FROM app_settings WHERE key = 'bharti_desk'")[0];
r = await hit('POST', '/api/bharti/live', { chat: vChat, key: vKey, page: '/exhibition' }, { ip: '192.0.2.10' });
check('Chat with a person, nobody at the desk: waiting, told nobody is there, the request kept for the team', r.status === 200 && r.json.state === 'waiting' && r.json.online === false && r.json.chat === vChat
  && rows("SELECT COUNT(*) AS n FROM bharti_messages WHERE chat = ? AND intent = 'wait'", [vChat])[0].n === 1 && !deskRow(), r.text);
r = await hit('POST', '/api/bharti/live', { chat: vChat, key: vKey }, { ip: '192.0.2.10' });
check('...asking again while waiting adds nothing', r.json?.state === 'waiting' && rows("SELECT COUNT(*) AS n FROM bharti_messages WHERE chat = ? AND intent = 'wait'", [vChat])[0].n === 1, r.text);
check('the team\'s replies are read only with the chat\'s key', (await hit('GET', '/api/bharti/live?chat=' + vChat + '&key=AAAAAAAAAAAAAAAAAAAA')).status === 403
  && (await hit('GET', '/api/bharti/live?chat=' + vChat)).status === 403, '');
r = await hit('GET', '/api/bharti/live?chat=' + vChat + '&key=' + vKey + '&after=0');
check('...with it: waiting, nothing yet, never cached', r.status === 200 && r.json.state === 'waiting' && r.json.messages.length === 0 && /no-store/.test(r.headers.get('Cache-Control') || ''), r.text);
await admin('GET', '/api/admin/bharti/live?away=1');
check('Admin -> Bharti open on another tab does not count as at the desk', !deskRow(), JSON.stringify(deskRow()));
check('Live chats is for the team only', (await hit('GET', '/api/admin/bharti/live')).status === 401, '');
r = await admin('GET', '/api/admin/bharti/live');
const lv0 = (r.json?.chats || []).find(x => x.chat === vChat);
check('Live chats: the waiting chat first, its page and last words; opening the tab marks the desk', r.status === 200 && r.json.chats[0].chat === vChat && lv0.state === 'waiting' && lv0.page === '/exhibition'
  && lv0.last_text === 'When is Delhi 2027 on?' && r.json.waiting >= 1 && r.json.me === 'Asha' && /Asha/.test(deskRow()?.value || ''), r.text.slice(0, 400));
r = await ask('I need a person', {}, { ip: '192.0.2.12' });
const v2 = r.json.chat, k2 = r.json.key;
r = await hit('POST', '/api/bharti/live', { chat: v2, key: k2 }, { ip: '192.0.2.12' });
check('...with someone at the desk the visitor is told so', r.json?.online === true && r.json.state === 'waiting', r.text);
r = await ask('How big is the Startup Pod?', { chat: vChat, key: vKey }, { ip: '192.0.2.10' });
check('while waiting, Bharti still answers, and says the chat is waiting', r.status === 200 && r.json.live === 'waiting' && !r.json.held && r.json.answer.length > 5, r.text);
check('a reply needs words', (await admin('POST', '/api/admin/bharti/chat/' + vChat + '/reply', { text: '  ' })).status === 400, '');
check('...and a chat on the website or in the app', (await admin('POST', '/api/admin/bharti/chat/BH-ZZZZZZ/reply', { text: 'Hi' })).status === 404, '');
r = await admin('POST', '/api/admin/bharti/chat/' + vChat + '/reply', { text: 'Hello, Asha here from Bharat AI Innovation. Which booth size are you looking at?' });
check('a team member replies in the chat, shown under their first name, in the audit log', r.status === 201 && r.json.as === 'Asha' && rows("SELECT COUNT(*) AS n FROM admin_audit WHERE action = 'bharti.live.reply'")[0].n === 1, r.text);
r = await hit('GET', '/api/bharti/live?chat=' + vChat + '&key=' + vKey + '&after=0');
const tm = r.json?.messages?.[0];
check('...the visitor\'s chat gets it: the team is in the chat now', r.json?.state === 'team' && r.json.agent === 'Asha' && tm?.kind === 'team' && tm.by === 'Asha' && /Which booth size/.test(tm.text), r.text);
const callsBefore = calls.length;
r = await ask('A corner one. Call me on 98200 12345. My card is 4111 1111 1111 1111', { chat: vChat, key: vKey }, { ip: '192.0.2.10' });
const heldRow = rows('SELECT question, intent, answered FROM bharti_messages WHERE id = ?', [r.json?.id || 0])[0] || {};
check('while the team answers, Bharti is quiet: the message goes to them, the mobile kept for a call back, a card number masked', r.json?.held === true && r.json.agent === 'Asha' && calls.length === callsBefore
  && heldRow.intent === 'live' && heldRow.question.includes('98200 12345') && heldRow.question.includes('[card number]') && !heldRow.question.includes('4111'), JSON.stringify(heldRow));
r = await admin('GET', '/api/admin/bharti/live');
const lv1 = r.json.chats.find(x => x.chat === vChat);
check('...Live chats shows it with the team, a new message to read', lv1.state === 'team' && lv1.agent.startsWith('Asha') && lv1.unread === true && /A corner one/.test(lv1.last_text), JSON.stringify(lv1));
r = await admin('GET', '/api/admin/bharti/chat/' + vChat);
check('...the whole chat: asked for a person, Bharti, the team member by name, the message to the team', r.json?.live?.state === 'team' && r.json.can_reply === true
  && r.json.messages.some(m => m.intent === 'wait') && r.json.messages.some(m => m.intent === 'team' && /^Asha/.test(m.by)) && r.json.messages.some(m => m.intent === 'live') && r.json.messages.every(m => m.facts === undefined), r.text.slice(0, 300));
r = await admin('GET', '/api/admin/bharti');
check('...none of it counts as a question to Bharti, or shows in Questions', r.json.messages.every(m => !['wait', 'team', 'live', 'handback'].includes(m.intent) && m.surface !== 'team')
  && r.json.stats.asked_person >= 2 && r.json.stats.team_chats >= 1, JSON.stringify(r.json.stats));
r = await admin('POST', '/api/admin/bharti/chat/' + vChat + '/handback', {});
const lastTeam = tm.id;
r = await hit('GET', '/api/bharti/live?chat=' + vChat + '&key=' + vKey + '&after=' + lastTeam);
check('handed back to Bharti: the visitor is told, and she answers again', r.json?.state === 'bot' && r.json.messages[0]?.kind === 'back' && /handed the chat back to Bharti/.test(r.json.messages[0].text) && !r.json.messages[0].mine
  && (await ask('What about the Explorer Booth?', { chat: vChat, key: vKey }, { ip: '192.0.2.10' })).json?.held !== true, r.text);
await admin('POST', '/api/admin/bharti/chat/' + vChat + '/reply', { text: 'One more thing from me.' });
check('the team can write again at any time', (await ask('Thanks', { chat: vChat, key: vKey }, { ip: '192.0.2.10' })).json?.held === true, '');
check('"Ask Bharti instead" needs the key', (await hit('POST', '/api/bharti/live/end', { chat: vChat })).status === 403, '');
r = await hit('POST', '/api/bharti/live/end', { chat: vChat, key: vKey });
const after2 = rows("SELECT MAX(id) AS id FROM bharti_messages WHERE chat = ? AND intent = 'team'", [vChat])[0].id;
const back2 = (await hit('GET', '/api/bharti/live?chat=' + vChat + '&key=' + vKey + '&after=' + after2)).json;
check('"Ask Bharti instead": she answers again at once, and the visitor\'s own choice is not shown back to them', r.json?.state === 'bot' && back2.state === 'bot' && back2.messages[0]?.mine === true
  && (await ask('And the dates?', { chat: vChat, key: vKey }, { ip: '192.0.2.10' })).json?.held !== true, JSON.stringify(back2));
await admin('POST', '/api/admin/bharti/chat/' + vChat + '/reply', { text: 'Still here.' });
db.run("UPDATE bharti_messages SET created_at = datetime('now', '-31 minutes') WHERE chat = ? AND intent = 'team'", [vChat]);
check('30 minutes with no word from the team: Bharti answers again by herself', (await ask('Hello?', { chat: vChat, key: vKey }, { ip: '192.0.2.10' })).json?.held !== true
  && (await hit('GET', '/api/bharti/live?chat=' + vChat + '&key=' + vKey)).json.state === 'bot', '');
r = await ask('Do you have parking at the venue?', {}, { ip: '192.0.2.13' });
const v3 = r.json.chat;
r = await admin('GET', '/api/admin/bharti/live');
check('a chat with Bharti going on now is on Live chats for the team to join', r.json.chats.some(x => x.chat === v3 && x.state === 'bot' && x.said === 1), JSON.stringify(r.json.chats.map(x => [x.chat, x.state])));
r = await admin('POST', '/api/admin/bharti/chat/' + v3 + '/reply', { text: 'Hi, Asha from the team. Yes, there is parking.' });
check('...and joining it reaches that visitor', r.status === 201 && (await hit('GET', '/api/bharti/live?chat=' + v3 + '&key=' + keyFor(v3))).json.messages[0]?.text === 'Hi, Asha from the team. Yes, there is parking.', r.text);
r = await admin('PUT', '/api/admin/bharti/settings', { live: false });
const offLive = await hit('POST', '/api/bharti/live', { chat: v2, key: k2 });
reply = 'NOANSWER';
const offAsk = await ask('Can I talk to a person?');
check('"Chat with a person" switched off: not offered, and a request is turned away kindly', r.json?.settings?.live === false && offLive.status === 403 && offLive.json.off === true
  && !offAsk.json.actions.some(a => a.do === 'live') && offAsk.json.actions[0].do === 'lead' && (await hit('GET', '/api/bharti/config')).json.live === false, offLive.text);
await admin('PUT', '/api/admin/bharti/settings', { live: true });
r = await hit('GET', '/api/bharti/config');
check('her picture: the caricature by default, with the wide welcome; "none" for her initial; an older copy of hers is today\'s', r.json.face === '/images/bharti/bharti-192.webp?v=20261215c'
  && r.json.welcome_pic?.src === '/images/bharti/bharti-welcome-640.webp?v=20261215c' && r.json.welcome_pic.x2 === '/images/bharti/bharti-welcome-960.webp?v=20261215c'
  && (await admin('PUT', '/api/admin/bharti/settings', { face: '/images/bharti/bharti-192.webp?v=20261215' })).json.settings.face === '/images/bharti/bharti-192.webp?v=20261215c'
  && (await admin('PUT', '/api/admin/bharti/settings', { face: '/images/speakers/x.webp' })).json.settings.face === '/images/speakers/x.webp' && (await hit('GET', '/api/bharti/config')).json.welcome_pic === null
  && (await admin('PUT', '/api/admin/bharti/settings', { face: 'none' })).json.settings.face === 'none' && (await hit('GET', '/api/bharti/config')).json.face === ''
  && (await admin('PUT', '/api/admin/bharti/settings', { face: '' })).json.settings.face === '/images/bharti/bharti-192.webp?v=20261215c', r.text);
check('...and the picture files are there', ['bharti-96.webp', 'bharti-192.webp', 'bharti-384.webp', 'bharti-1024.webp', 'bharti-welcome-640.webp', 'bharti-welcome-960.webp'].every(f => { try { return readFileSync(new URL('public/images/bharti/' + f, ROOT)).length > 1000; } catch { return false; } }), '');
let lp = null;
for (let i = 0; i < 7; i++) { const a = await ask('hello ' + i, {}, { ip: '198.51.100.66' }); lp = await hit('POST', '/api/bharti/live', { chat: a.json.chat, key: a.json.key }, { ip: '198.51.100.66' }); }
check('six requests for a person an hour from one connection, then a plain no', lp.status === 429 && /asked for the team a few times/.test(lp.json?.error || ''), lp.text);
check('the pass, booth and visa pages load Bharti too, through /js/bharti-loader.js (main.js\'s loader, never an inline copy: the pass page\'s own scripts are counted)',
  ['delhi-register', 'delhi-exhibit', 'delhi-visa'].every(p => /<script src="\/js\/bharti-loader\.js\?v=\w+" defer><\/script>/.test(read('public/' + p + '.html')) && !/\/api\/bharti\/config/.test(read('public/' + p + '.html')))
  && /\/api\/bharti\/config[\s\S]*\/js\/bharti\.js\?v=/.test(read('public/js/bharti-loader.js')), '');

// ---------- "show my pass" and the post picture (16 Dec 2026) ----------
// A pass only to its owner: signed in (drawn in the chat), the email it was registered with
// (sent there, the chat says the same either way), or the WhatsApp number it was registered with.
db.run("INSERT INTO events (id, title, start_date, end_date) VALUES (2, 'Bharat AI Innovation Delhi 2027', '2027-07-28', '2027-07-29')");
db.run("INSERT INTO attendees (id, event_id, name, email, mobile, company, job_title, badge_type, payment_status, main_event) VALUES (20, 2, 'Asha Delhi', 'asha@example.com', '9820044444', 'Rao Labs', 'CEO', 'VIP Pass', 'paid', 1)");
db.run("INSERT INTO attendees (id, event_id, name, email, mobile, company, job_title, badge_type, payment_status, main_event) VALUES (21, 2, 'Ravi Unpaid', 'ravi@example.com', '9820055555', 'Co', 'CTO', 'Delegate Pass', 'pending', 1)");
db.run("INSERT INTO attendees (id, event_id, name, email, mobile, company, job_title, badge_type, payment_status, main_event) VALUES (22, 2, 'Neha Wait', 'neha@example.com', '9820066666', 'Co', 'Analyst', 'Visitor Pass', '', 1)");
db.run("INSERT INTO attendees (id, event_id, name, email, company, job_title, badge_type, payment_status, main_event) VALUES (23, 1, 'Asha Delhi', 'asha@example.com', 'Rao Labs', 'CEO', 'Visitor Pass', '', 1)");
reply = 'NOANSWER';
let callsAt = calls.length;
r = await ask('Please send my pass', { surface: 'site' });
check('my pass, not signed in: worded by code (no model), a pass goes only to the email it was registered with, Email me my pass; nothing drawn',
  r.json?.intent === 'fulfil' && /only to the email it was registered with/.test(r.json.answer) && r.json.actions[0]?.do === 'mypass' && r.json.mypass === null && calls.length === callsAt, r.text);
r = await ask('show my pass', { surface: 'site' }, { Cookie: sessionCookie('bh-session', 23) });
const mp = r.json?.mypass;
check('...signed in (a Mumbai row with the same email): the Delhi VIP Pass is drawn in the chat, its signed QR token and pass page, Open my pass page + Make my post picture',
  /^Here is your Delhi 2027 VIP Pass, Asha\. Save the picture/.test(r.json?.answer || '') && mp?.pass?.name === 'Asha Delhi' && mp.pass.event_id === 2 && /^20\.[0-9a-f]{24}$/.test(mp.token)
  && /^\/delhi-pass\/20\.\d{10}\.[0-9a-f]{32}$/.test(mp.path) && r.json.actions[0].href === mp.path && r.json.actions[1].href === mp.path + '#post' && calls.length === callsAt, r.text);
check('...the token and the link are never kept with the chat', !rows('SELECT answer FROM bharti_messages WHERE id = ?', [r.json.id])[0].answer.includes('delhi-pass'), '');
r = await hit('GET', mp.path);
check('...the pass page has the post picture (#post: sizes, choose your photo, the words, Copy) and loads social-card.js + delhi-pass-post.js',
  r.status === 200 && /id="post"/.test(r.text) && /data-size="story"/.test(r.text) && /id="pp-photo"/.test(r.text) && /id="pp-cap"/.test(r.text)
  && /\/js\/social-card\.js\?v=/.test(r.text) && /\/js\/delhi-pass-post\.js\?v=/.test(r.text) && /\/css\/delhi-pass-post\.css\?v=/.test(r.text), r.status);
r = await hit('GET', '/delhi-pass/20.1900000000.' + '0'.repeat(32));
check('...a link that does not open has no post picture', r.status === 404 && !/id="post"/.test(r.text), r.status);
r = await ask('can I get my linkedin post picture?', { surface: 'site' }, { Cookie: sessionCookie('bh-session', 20) });
check('...the post picture asked for: Make my post picture first, to the pass page #post', /post picture/.test(r.json?.answer || '') && /#post$/.test(r.json.actions[0]?.href || '') && r.json.actions[0].label === 'Make my post picture', r.text);
r = await ask('where is my pass?', { surface: 'app' }, { Cookie: sessionCookie('bh-session', 21) });
check('...a paid pass not paid yet: no pass, why, and Buy a pass here with that pass', /Delegate Pass is not paid for yet/.test(r.json?.answer || '') && r.json.mypass === null && r.json.actions[0].do === 'buy' && r.json.actions[0].pass === 'delegate', r.text);
r = await ask('send my pass', { surface: 'site' }, { Cookie: sessionCookie('bh-session', 22) });
check('...a free pass not confirmed: the waiting list', /waiting list for a free Visitor Pass/.test(r.json?.answer || '') && r.json.mypass === null, r.text);
r = await ask('Where is my pass?', { surface: 'app' }, { Cookie: sessionCookie('bh-session', 7) });
check('...signed in with only a Mumbai pass: no Delhi pass under that email (masked), Email me my pass, and the Mumbai pass card', /cannot find a Delhi 2027 pass under the email you signed in with \(.*•.*\)/.test(r.json?.answer || '')
  && r.json.actions[0].do === 'mypass' && /Delegate Pass for Bharat AI Innovation 2026, Mumbai/.test(r.json.me?.text || ''), r.text);
for (const q of ['Do sponsors get social media posts?', 'How do I get a VIP pass?', 'What does the exhibitor pass include?']) {
  r = await ask(q, { surface: 'site' });
  check('not a my-pass question: "' + q + '"', !/^mypass/.test(String(rows('SELECT facts FROM bharti_messages WHERE id = ?', [r.json.id])[0]?.facts || '')) && !r.json.actions.some(a => a.do === 'mypass'), r.text);
}
let mailAt = mail.length;
r = await hit('POST', '/api/bharti/my-pass', { email: 'ASHA@example.com', chat: '', page: '/' });
let m1 = mail.slice(mailAt);
check('Email me my pass: the pass goes to that inbox, from register@ (Outlook), with the signed pass link; the chat says "If a Delhi 2027 pass is registered to ..."',
  r.status === 200 && /^If a Delhi 2027 pass is registered to asha@example\.com, it is on its way/.test(r.json.said) && m1.length === 1 && m1[0].Recipients.To[0] === 'asha@example.com'
  && /Your entry pass/.test(m1[0].Content.Subject) && /\/delhi-pass\/20\.\d{10}\.[0-9a-f]{32}/.test(m1[0].Content.Body[0].Content) && m1[0].via === 'outlook'
  && rows("SELECT detail FROM admin_audit WHERE action = 'delhi.pass_sent' AND entity_id = '20'").some(x => /bharti/.test(x.detail)), JSON.stringify({ r: r.json, m1: m1.map(x => [x.Recipients, x.Content.Subject]) }));
mailAt = mail.length;
const nobody = await hit('POST', '/api/bharti/my-pass', { email: 'nobody@example.com' });
check('...an email with no pass: the same words, and nothing is sent', nobody.status === 200 && nobody.json.said === r.json.said.replace('asha@example.com', 'nobody@example.com') && mail.length === mailAt, nobody.text);
mailAt = mail.length;
r = await hit('POST', '/api/bharti/my-pass', { email: 'ravi@example.com' });
m1 = mail.slice(mailAt);
check('...not paid yet: one email saying so, with Finish buying my pass', m1.length === 1 && /payment not finished/.test(m1[0].Content.Subject) && /not paid for yet/.test(m1[0].Content.Body[0].Content) && /delhi-register#delegate/.test(m1[0].Content.Body[0].Content) && !/delhi-pass\//.test(m1[0].Content.Body[0].Content), JSON.stringify(m1.map(x => x.Content.Subject)));
mailAt = mail.length;
for (let i = 0; i < 3; i++) await hit('POST', '/api/bharti/my-pass', { email: 'asha@example.com' });
check('...three a day to one address, then the same words and nothing more', mail.length - mailAt === 2, mail.length - mailAt);
r = await hit('POST', '/api/bharti/my-pass', { email: 'asha@example,com' });
check('...a comma in the email is caught', r.status === 400 && /comma/.test(r.json.error), r.text);
mailAt = mail.length;
r = await hit('POST', '/api/bharti/my-pass', { email: 'asha@example.com', website: 'x' });
check('...the hidden box filled (a bot): nothing sent, nothing said', r.status === 200 && !r.json.said && mail.length === mailAt, r.text);
await admin('PUT', '/api/admin/bharti/settings', { whatsapp: true });
st = await hooked(inMsg('919820044444', 'send my pass please', 'Asha'));
{
  const o = sentTo('919820044444').at(-1)?.body?.text?.body || '';
  check('WhatsApp, the number the pass was registered with: the pass link and the post picture link', /^Here is your Delhi 2027 VIP Pass, Asha\./.test(o)
    && /Your pass: https:\/\/bharataiinnovation\.com\/delhi-pass\/20\.\d{10}\.[0-9a-f]{32}\n/.test(o) && /Your post picture: https:\/\/bharataiinnovation\.com\/delhi-pass\/20\.[\d.a-f]+#post/.test(o), o);
}
st = await hooked(inMsg('919820099999', 'where is my pass', 'Someone'));
{
  const o = sentTo('919820099999').at(-1)?.body?.text?.body || '';
  check('...another number: no pass, ask in the website chat (by email), Buy your pass; never a link', /cannot find a Delhi 2027 pass registered to this WhatsApp number/.test(o) && !/delhi-pass\//.test(o) && /Buy your pass: /.test(o), o);
}
await admin('PUT', '/api/admin/bharti/settings', { whatsapp: false });
{
  const w = read('public/js/bharti.js');
  check('the widget: Email me my pass form, the pass drawn by pass-render.js in memory only (never in the saved chat)', /data-mypass/.test(w) && /\/api\/bharti\/my-pass/.test(w) && /\/js\/pass-render\.js\?v=/.test(w)
    && /var pics = \{\}/.test(w) && !/pic: pk, ?url/.test(w), '');
}

console.log(`\n${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
