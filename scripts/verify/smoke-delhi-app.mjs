// Integration: Delhi 2027's app at /app/delhi (6 Dec 2026), on the built worker with real SQLite
// and the production schema; email played here.
//  - the page: Delhi's words, dates and meeting days, its own manifest, and the script that marks
//    every request X-Bhai-Event: 2 first in <head>; Mumbai's /app is unchanged;
//  - a Delhi sign-in is its own cookie (bai_session_2) and never replaces Mumbai's: with both on
//    one phone, the Delhi app's requests are the Delhi person, every other request the Mumbai one;
//    signing out of Delhi leaves Mumbai signed in;
//  - closed (the default) only the organising team signs in; Admin -> Delhi 2027 opens it;
//  - Mumbai's free and paid line (CLAUDE.md): a free Visitor is listed, sees the teaser and may
//    answer; asking first is a paid pass. A paid pass never paid is not coming (Delhi's free pass
//    is a waiting list), so it signs in to pay and sees the teaser but is never listed, opened,
//    asked or messaged; nobody reaches Mumbai's people from Delhi, or Delhi's from Mumbai;
//  - meetings on 28 and 29 July only; a request's email links to the Delhi app;
//  - Pay now from the Delhi app is a Delhi order at Delhi's price, never Mumbai's;
//  - a Mumbai sign-in brings its photo and details to Delhi; an address registered for Mumbai only
//    is sent the one-tap link to join Delhi;
//  - "the Delhi app is open" (Admin -> Delhi 2027 -> The Delhi app -> Email everyone): refused while
//    closed; a preview and a test mint no sign-in link; it goes once to each person in the directory,
//    never to an unpaid pass, a free pass on a waiting list or anyone who unsubscribed; a paid pass is
//    told it can ask, a free pass that it can answer, and is sold nothing; its button signs them in
//    to Delhi with Delhi's cookie;
//  - Delhi's programme (7 Dec 2026): a draft never shows, takes no questions and gives out no
//    title; one published session puts the schedule in the app, with Delhi's days, its own agenda
//    and calendar file, and the same four halls as Mumbai; closed, only the team sees it; "scan to
//    ask" opens the Delhi app;
//  - Delhi's exhibitor list (7 Dec 2026): a confirmed Delhi stand while the list is switched on,
//    never one on hold or Mumbai's, no floor plan or booth sales; closed, only the team sees it.
// Run after `npm run build`:  node scripts/verify/smoke-delhi-app.mjs
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import crypto from 'node:crypto';
import { SECRETS } from './pay-db.mjs';
const require = createRequire(import.meta.url);
const initSqlJs = require('sql.js');

const worker = (await import(new URL('../../dist/_worker.js?' + Date.now(), import.meta.url).href)).default;
const SQL = await initSqlJs();
const db = new SQL.Database();
db.exec(readFileSync(new URL('./prod-schema.sql', import.meta.url), 'utf8'));
db.exec('PRAGMA foreign_keys = ON');
db.run("INSERT INTO events (id, title, start_date, end_date) VALUES (1, 'Bharat AI Innovation 2026', '2026-11-20', '2026-11-21')");
db.run("INSERT INTO events (id, title, start_date, end_date) VALUES (2, 'Bharat AI Innovation Delhi 2027', '2027-07-28', '2027-07-29')");
// Admin -> Conference's halls and drafts (0054) and the questions (0060), for Delhi's programme.
db.exec(readFileSync(new URL('../../migrations/0054_conference_manager.sql', import.meta.url), 'utf8'));
db.exec(readFileSync(new URL('../../migrations/0060_session_questions.sql', import.meta.url), 'utf8'));
// The booking sheet's table (0050), which decides with a confirmed stand who the exhibitor list shows.
db.exec(readFileSync(new URL('../../migrations/0050_exhibitor_team.sql', import.meta.url), 'utf8'));
for (const [k, v] of [['inv_legal_name', 'Aegis Knowledge Trust'], ['inv_gstin', '27AAATA1234B1Z5'], ['inv_state', 'Maharashtra'], ['inv_state_code', '27']]) db.run('INSERT INTO app_settings (key, value) VALUES (?, ?)', [k, v]);
const clean = (a) => a.map(v => (v === undefined ? null : typeof v === 'boolean' ? Number(v) : v));
const rows = (sql, args = []) => { const st = db.prepare(sql); st.bind(args); const out = []; while (st.step()) out.push(st.getAsObject()); st.free(); return out; };
const D1 = {
  prepare(sql) {
    let args = [];
    const s = {
      sql,
      bind(...a) { args = clean(a); return s; },
      async first() { return rows(sql, args)[0] || null; },
      async all() { return { results: rows(sql, args) }; },
      async run() { db.run(sql, args); return { meta: { last_row_id: db.exec('SELECT last_insert_rowid()')[0].values[0][0], changes: db.getRowsModified() } }; },
    };
    return s;
  },
  async batch(list) { const out = []; for (const s of list) out.push(/^\s*select/i.test(s.sql) ? await s.all() : await s.run()); return out; },
};
const ADMIN = 'smoke-admin';
const base = { ADMIN_SECRET: ADMIN, SESSION_SECRET: 'smoke-session', ELASTIC_EMAIL_API_KEY: 'test-key', DB: D1, ...SECRETS };
const SECRET = base.SESSION_SECRET || base.ADMIN_SECRET;
const env = new Proxy(base, { get: (t, k) => (k in t ? t[k] : undefined) });
const waits = [];
const ctx = { waitUntil(p) { waits.push(p); }, passThroughOnException() {} };
const settled = async () => { await Promise.allSettled(waits.splice(0)); };
let fails = 0;
const check = (n, ok, d = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  <- ' + d)); if (!ok) fails++; };
let mail = [];
globalThis.fetch = async (url, init) => {
  if (String(url).includes('elasticemail.com')) { mail.push(JSON.parse(init.body)); return new Response('{}', { status: 200 }); }
  throw new Error('no outside calls in this test: ' + url);
};
const signed = (id) => { const exp = Math.floor(Date.now() / 1000) + 3600; const body = `${id}.${exp}`; return body + '.' + crypto.createHmac('sha256', SECRET).update(body).digest('hex'); };
// as: a Mumbai sign-in (bai_session); d: a Delhi sign-in (bai_session_2); delhi: the request comes from the Delhi app.
const hit = async (path, { as, d, delhi = false, method = 'GET', body, admin = false } = {}) => {
  const headers = { 'CF-Connecting-IP': '10.9.9.' + (1 + Math.floor(Math.random() * 200)) };
  const jar = [];
  if (as) jar.push('bai_session=' + signed(as));
  if (d) jar.push('bai_session_2=' + signed(d));
  if (jar.length) headers.Cookie = jar.join('; ');
  if (delhi) headers['X-Bhai-Event'] = '2';
  if (admin) headers.Authorization = 'Bearer ' + ADMIN;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const res = await worker.fetch(new Request('https://bharataiinnovation.com' + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body), redirect: 'manual' }), env, ctx);
  const text = await res.text(); let json = null; try { json = JSON.parse(text); } catch {}
  return { status: res.status, text, json, cookie: res.headers.get('set-cookie') || '' };
};
const bodyOf = (m) => m.Content.Body[0].Content;
const to = (addr) => mail.filter((m) => m.Recipients.To.includes(addr));
const codeIn = (m) => (bodyOf(m).match(/letter-spacing:6px;font-weight:bold;color:#1E2140;">(\d{6})</) || [])[1] || '';
const ids = (list) => (list || []).map((a) => a.id).sort((a, b) => a - b);

// ---- the people ----
const full = { company: 'Acme Labs', job_title: 'CTO', industry: 'Software & SaaS', interests: 'agents, evals', bio: 'Builds agents', avatar_url: '/img/p.png', linkedin_url: 'https://linkedin.com/in/p' };
const blank = { company: '', job_title: '', industry: '', interests: '', bio: '', avatar_url: '', linkedin_url: '' };
const people = [
  // id, event, name, email, badge, payment, profile, role
  [1, 1, 'Priya Shah', 'priya@example.com', 'Delegate Pass', 'paid', { ...full, avatar_url: '/img/priya.png', job_title: 'Head of AI', company: 'Shah Fintech', city: 'Pune' }],
  [2, 1, 'Ravi Kumar', 'ravi@example.com', 'Delegate Pass', 'paid', full],
  [3, 1, 'Mo Ali', 'mo@example.com', 'Delegate Pass', 'paid', full],
  [20, 2, 'Priya Shah', 'priya@example.com', 'Delegate Pass', 'paid', blank],
  [21, 2, 'Dev Malhotra', 'dev@example.com', 'VIP Pass', 'waived', { ...full, company: 'Bank of Delhi', job_title: 'CIO' }],
  [22, 2, 'Una Paid-Not', 'una@example.com', 'Delegate Pass', 'pending', full],
  [23, 2, 'Tara Team', 'tara@example.com', 'Organiser', 'waived', full, 'organiser'],
  [24, 2, 'Vic Guest', 'vic@example.com', 'Visitor Pass', 'waived', full],
];
for (const [id, ev, name, email, badge, pay, p, role] of people) {
  db.run(`INSERT INTO attendees (id, event_id, name, email, badge_type, payment_status, role, company, job_title, industry, interests, bio, avatar_url, linkedin_url, city)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, ev, name, email, badge, pay, role || 'attendee', p.company, p.job_title, p.industry, p.interests, p.bio, p.avatar_url, p.linkedin_url, p.city || '']);
}

// ---- the page ----
let r = await hit('/app/delhi');
const page = r.text;
const headPart = page.slice(0, page.indexOf('</head>'));
check('/app/delhi is a page', r.status === 200 && /<html lang="en" data-event="2" data-closed="1">/.test(page), r.status + ' ' + page.slice(0, 120));
check('its first script marks every request X-Bhai-Event: 2', headPart.indexOf("h.set('X-Bhai-Event','2')") > 0 && headPart.indexOf('<script') === headPart.indexOf("<script>(function(){try{var f=window.fetch"), headPart.slice(0, 300));
check('Delhi title, canonical and its own manifest', /<title>Bharat AI Innovation Delhi 2027/.test(page) && /rel="canonical" href="https:\/\/bharataiinnovation\.com\/app\/delhi"/.test(page) && /href="\/delhi-app\.webmanifest"/.test(page), '');
check('the front screen is Delhi\'s: dates, venue, "opens closer to the event" while closed', /28&ndash;29 July 2027 &middot; Bharat Mandapam, New Delhi/.test(page) && /The Delhi app opens closer to the event/.test(page) && /Organising team\?/.test(page), '');
check('no Mumbai date or venue left where it shows: loading screen, sign-in box, footer', !/>Bharat AI Innovation 2026</.test(page) && !/<p>20&ndash;21 November 2026, World Trade Center Mumbai<\/p>/.test(page) && !/Thank you, Mumbai/.test(page), '');
check('meetings are offered on 28 and 29 July only', /<option value="2027-07-28">Wed 28 Jul<\/option><option value="2027-07-29">Thu 29 Jul<\/option>/.test(page) && !/<option value="2026-11-20">/.test(page), '');
check('the schedule (until a session is published), workshops (until one is open), exhibition (until a stand is confirmed) and registering are hidden', /html\[data-event="2"\]:not\(\[data-programme="1"\]\) \[data-tab="schedule"\], html\[data-event="2"\]:not\(\[data-workshops="1"\]\) \[data-tab="workshops"\], html\[data-event="2"\]:not\(\[data-exhibitors="1"\]\) \[data-tab="exhibition"\]/.test(page) && /html\[data-event="2"\] #auth-tab-register/.test(page), '');
check('the logo opens the Delhi app, and the Mumbai group offer is not on it', !/<a href="\/app" class="flex items-center/.test(page) && /<a href="\/app\/delhi" class="flex items-center/.test(page) && !/Bringing a colleague? Five passes go for the price of four/.test(page), '');
const appJs = (await hit('/app.js')).text;
check('"Invite a colleague" invites to Delhi from the Delhi app (and to the summit from the summit app)', /IS_DELHI \? 'I am going to Bharat AI Innovation Delhi 2027 at Bharat Mandapam/.test(appJs) && /delhi-register\?source=delhi-app-invite/.test(appJs) && /IS_SUMMIT \? 'I am going to the AI Agent Summit 2027/.test(appJs), '');
check('the pass card: a Delhi Visitor Pass is ready (no Mumbai "entry not guaranteed"), and an unpaid Delhi pass has no Download', appJs.includes("visitor && !IS_DELHI ? ' is a free pass: entry not guaranteed'") && appJs.includes("waitlisted || (IS_DELHI && pending)"), '');
check('28 July 2027 is a Wednesday and 29 a Thursday', new Date('2027-07-28T12:00:00Z').getUTCDay() === 3 && new Date('2027-07-29T12:00:00Z').getUTCDay() === 4);
r = await hit('/app');
check('Mumbai\'s /app is unchanged: no event mark, no request script, its own title', r.status === 200 && /<html lang="en">/.test(r.text) && !/X-Bhai-Event/.test(r.text) && /<title>Bharat AI Innovation 2026/.test(r.text), r.text.slice(0, 100));
const manifest = JSON.parse(readFileSync(new URL('../../public/delhi-app.webmanifest', import.meta.url), 'utf8'));
check('the Delhi manifest starts at /app/delhi', manifest.start_url === '/app/delhi' && manifest.id === '/app/delhi', JSON.stringify(manifest).slice(0, 120));

// ---- Admin: the switch ----
r = await hit('/api/admin/delhi/app');
check('the switch is admin only', r.status === 401 || r.status === 403, r.status);
r = await hit('/api/admin/delhi/app', { admin: true });
check('Admin sees it closed, with who it is for', r.status === 200 && r.json?.open === false && r.json?.everyone === 5 && r.json?.networking === 4 && r.json?.to_pay === 1 && r.json?.team === 1 && /\/app\/delhi$/.test(r.json?.url || ''), r.text);
r = await hit('/api/admin/delhi/app', { admin: true, method: 'POST', body: { open: 'yes' } });
check('the switch takes true or false only', r.status === 400, r.status);

// ---- closed: the organising team only ----
mail = [];
r = await hit('/api/events/2/attendees/send-magic-link', { method: 'POST', body: { email: 'una@example.com' } });
await settled();
check('closed: a Delhi pass holder gets the neutral reply and no email', r.status === 200 && r.json?.success === true && to('una@example.com').length === 0, r.text + ' mails ' + mail.length);
r = await hit('/api/events/2/attendees/send-magic-link', { method: 'POST', body: { email: 'mo@example.com' } });
await settled();
check('closed: a Mumbai-only address is not sent the Delhi join link from here', to('mo@example.com').length === 0, mail.length);
r = await hit('/api/events/2/attendees/send-magic-link', { method: 'POST', body: { email: 'tara@example.com' } });
await settled();
const taraMail = to('tara@example.com')[0];
check('closed: the organising team gets the Delhi sign-in email', !!taraMail && taraMail.Content.Subject === 'Your sign-in link for the Delhi 2027 app' && /https:\/\/bharataiinnovation\.com\/app\/delhi\?email=tara%40example\.com&amp;action=magic-login&amp;token=|https:\/\/bharataiinnovation\.com\/app\/delhi\?email=tara%40example\.com&action=magic-login&token=/.test(bodyOf(taraMail)), taraMail ? bodyOf(taraMail).slice(0, 300) : 'none');
check('the Delhi sign-in email names Delhi, never Mumbai', !!taraMail && /28 and 29 July 2027/.test(bodyOf(taraMail)) && !/20(?:&ndash;| and )21 Nov|WTC Mumbai|World Trade Center/.test(bodyOf(taraMail)), '');
r = await hit('/api/events/2/attendees/login', { method: 'POST', body: { email: 'tara@example.com', code: taraMail ? codeIn(taraMail) : '' } });
check('closed: the team signs in, and the cookie is Delhi\'s own', r.status === 200 && r.json?.id === 23 && /^bai_session_2=23\./.test(r.cookie) && !/(^|[ ,])bai_session=/.test(r.cookie), r.status + ' ' + r.cookie.slice(0, 40));
r = await hit('/api/events/2/attendees', { d: 23, delhi: true });
check('closed: the team sees the Delhi directory (paid, complimentary, the free Visitor; not the unpaid)', r.status === 200 && JSON.stringify(ids(r.json).filter((x) => x !== 23)) === JSON.stringify([20, 21, 24]), r.status + ' ' + JSON.stringify(ids(r.json)));
r = await hit('/api/events/2/attendees', { d: 20, delhi: true });
check('closed: a paid Delhi pass is not let in yet', r.status === 404, r.status);
r = await hit('/api/events/2/attendees/login', { method: 'POST', body: { email: 'priya@example.com', code: '000000' } });
check('closed: a wrong code is still refused', r.status !== 200 && !/bai_session/.test(r.cookie), r.status);

// ---- "the Delhi app is open", while it is closed ----
const tokens = () => rows('SELECT COUNT(*) AS n FROM login_tokens')[0].n;
// Two who must never get it: a Delhi Visitor who unsubscribed, and a free pass on a waiting list.
db.run("INSERT INTO attendees (id, event_id, name, email, badge_type, payment_status, role, unsubscribed_at) VALUES (26, 2, 'Una Subscribed', 'unsub@example.com', 'Visitor Pass', 'waived', 'attendee', datetime('now'))");
db.run("INSERT INTO attendees (id, event_id, name, email, badge_type, payment_status, role, marketing_consent) VALUES (27, 2, 'Nora No-Mail', 'nomail@example.com', 'Delegate Pass', 'paid', 'attendee', 0)");
r = await hit('/api/admin/delhi/app/email', { method: 'POST', body: { dry: true } });
check('the app-open email is admin only', r.status === 401 || r.status === 403, r.status);
r = await hit('/api/admin/delhi/app/email', { admin: true, method: 'POST', body: { dry: true } });
check('closed: Admin can count who would be told (paid, complimentary, the team, the free Visitor; not the unpaid, not who said no)', r.status === 200 && r.json?.open === false && r.json?.to_send === 4 && r.json?.can_ask === 3 && r.json?.answer_only === 1, r.text);
mail = [];
r = await hit('/api/admin/delhi/app/email', { admin: true, method: 'POST', body: {} });
check('closed: sending is refused, and nothing goes', r.status === 409 && /Open the Delhi app first/.test(r.text) && mail.length === 0, r.status + ' ' + r.text.slice(0, 100));
const tokensBefore = tokens();
r = await hit('/api/admin/delhi/app/email', { admin: true, method: 'POST', body: { preview: true } });
const pv = r.json || {};
check('the preview draws a real person of each kind', r.status === 200 && pv.ask?.name === 'Priya Shah' && pv.answer?.name === 'Vic Guest' && pv.subject === 'The Delhi 2027 app is open: see who is coming', r.text.slice(0, 160));
check('the paid version says they can ask; the free version that they can answer, and sells nothing', /Ask to connect, send a message/.test(pv.ask?.html || '') && /With your Visitor Pass you can/.test(pv.answer?.html || '') && /Answering is free/.test(pv.answer?.html || '') && !/Ask to connect|[Uu]pgrade|&#8377;|\u20b9|Delegate Pass/.test(pv.answer?.html || ''), '');
check('the preview mints no sign-in link', !/token=/.test((pv.ask?.html || '') + (pv.answer?.html || '')) && tokens() === tokensBefore, tokens() + ' vs ' + tokensBefore);
mail = [];
r = await hit('/api/admin/delhi/app/email', { admin: true, method: 'POST', body: { test: true } });
check('the test sends both kinds to the team address, with no sign-in link', r.status === 200 && mail.length === 2 && mail.every((m) => m.Recipients.To[0] === r.json?.to && /^\[Test, (Delegate|Visitor) Pass\] The Delhi 2027 app is open/.test(m.Content.Subject) && !/token=/.test(bodyOf(m))) && tokens() === tokensBefore, r.text + ' ' + mail.map((m) => m.Content.Subject).join(' | '));

// ---- open it ----
r = await hit('/api/admin/delhi/app', { admin: true, method: 'POST', body: { open: true } });
check('Admin opens the Delhi app', r.status === 200 && r.json?.open === true && rows("SELECT value FROM app_settings WHERE key = 'delhi_app'")[0]?.value === 'on', r.text);
check('opening it is in the audit log', rows("SELECT COUNT(*) AS n FROM admin_audit WHERE action = 'delhi.app'")[0].n === 1);
r = await hit('/app/delhi');
check('open: the page offers Sign in and the Delhi passes', /<html lang="en" data-event="2">/.test(r.text) && /onclick="showRegistration\(\)"[^>]*>Sign in/.test(r.text) && /\/delhi-register\?source=delhi-app/.test(r.text) && !/opens closer to the event/.test(r.text), '');

// ---- "the Delhi app is open", sent ----
mail = [];
r = await hit('/api/admin/delhi/app/email', { admin: true, method: 'POST', body: {} });
check('open: Admin emails everyone in the directory once', r.status === 200 && r.json?.sent === 4 && r.json?.failed === 0 && r.json?.left === 0, r.text);
const toldTo = mail.map((m) => m.Recipients.To[0]).sort();
check('...the four in the directory, and not the unpaid pass, the unsubscribed or the one who said no to email', JSON.stringify(toldTo) === JSON.stringify(['dev@example.com', 'priya@example.com', 'tara@example.com', 'vic@example.com']), JSON.stringify(toldTo));
const openMail = to('priya@example.com')[0];
check('its subject, and its button opens the Delhi app with a sign-in link of its own', !!openMail && openMail.Content.Subject === 'The Delhi 2027 app is open: see who is coming' && /\/app\/delhi\?email=priya%40example\.com&amp;action=magic-login&amp;token=[0-9a-f]+/.test(bodyOf(openMail)), openMail ? bodyOf(openMail).match(/href="[^"]*app\/delhi[^"]*"/)?.[0] : 'none');
check('it carries no Mumbai app and no Mumbai dates', !!openMail && !/bharataiinnovation\.com\/app(?!\/delhi)\b/.test(bodyOf(openMail)) && !/20(?:&ndash;| and )21 Nov|WTC Mumbai|World Trade Center/.test(bodyOf(openMail)) && /28 and 29 July 2027/.test(bodyOf(openMail)), '');
const vicOpen = to('vic@example.com')[0];
check('the free Visitor is told it can answer, and is sold nothing', !!vicOpen && /Answering is free/.test(bodyOf(vicOpen)) && !/Ask to connect|[Uu]pgrade/.test(bodyOf(vicOpen)), '');
const openTok = openMail ? (bodyOf(openMail).match(/action=magic-login&amp;token=([0-9a-f]+)/) || [])[1] : '';
r = await hit('/api/events/2/attendees/login', { delhi: true, method: 'POST', body: { email: 'priya@example.com', token: openTok } });
check('its button signs the person in to Delhi, with Delhi\'s cookie', r.status === 200 && r.json?.id === 20 && /^bai_session_2=20\./.test(r.cookie), r.status + ' ' + r.text.slice(0, 120));
check('each one is in the audit log', rows("SELECT COUNT(*) AS n FROM admin_audit WHERE action = 'delhi.app_email'")[0].n === 4);
mail = [];
r = await hit('/api/admin/delhi/app/email', { admin: true, method: 'POST', body: {} });
check('pressing again sends nobody a second copy', r.status === 200 && r.json?.sent === 0 && mail.length === 0, r.text);
r = await hit('/api/admin/delhi/app/email', { admin: true, method: 'POST', body: { preview: true } });
check('with nobody left to tell, the preview says its person is an example', r.json?.ask?.example === true && r.json?.answer?.example === true && r.json?.to_send === 0, r.text.slice(0, 120));
r = await hit('/api/admin/delhi/app', { admin: true });
check('Admin sees how many were told and how many are left', r.json?.told === 4 && r.json?.to_tell === 0, r.text);
db.run('DELETE FROM attendees WHERE id IN (26, 27)');

mail = [];
r = await hit('/api/events/2/attendees/send-magic-link', { method: 'POST', body: { email: 'priya@example.com' } });
await settled();
const priyaMail = to('priya@example.com')[0];
check('open: a Delhi pass holder gets the Delhi sign-in email', !!priyaMail && /\/app\/delhi\?email=priya%40example\.com/.test(bodyOf(priyaMail)), priyaMail ? priyaMail.Content.Subject : 'none');
r = await hit('/api/events/2/attendees/login', { method: 'POST', body: { email: 'priya@example.com', code: priyaMail ? codeIn(priyaMail) : '' } });
check('open: the code signs the Delhi Delegate in, with the Delhi cookie', r.status === 200 && r.json?.id === 20 && /^bai_session_2=20\./.test(r.cookie), r.status + ' ' + r.text.slice(0, 120));
check('their Mumbai photo and details came with them', r.json?.avatar_url === '/img/priya.png' && r.json?.job_title === 'Head of AI' && r.json?.company === 'Shah Fintech', JSON.stringify(r.json || {}).slice(0, 200));
check('the Mumbai row is untouched', rows('SELECT job_title, event_id FROM attendees WHERE id = 1')[0].job_title === 'Head of AI');
mail = [];
r = await hit('/api/events/2/attendees/send-magic-link', { method: 'POST', body: { email: 'mo@example.com' } });
await settled();
const join = to('mo@example.com')[0];
check('open: an address registered for Mumbai only is sent the one-tap Delhi join link, with the same neutral reply', r.json?.success === true && !!join && /delhi-join\?t=/.test(bodyOf(join)) && /Join/.test(join.Content.Subject), join ? join.Content.Subject : 'none');
r = await hit('/api/events/2/attendees/send-magic-link', { method: 'POST', body: { email: 'nobody@example.com' } });
await settled();
check('an unknown address: the same neutral reply, nothing sent', r.json?.success === true && to('nobody@example.com').length === 0);

// ---- two sign-ins on one phone ----
r = await hit('/api/events/1/attendees', { as: 1, d: 20 });
check('with both cookies, a Mumbai request is the Mumbai person', r.status === 200 && ids(r.json).includes(2) && !ids(r.json).includes(21), r.status);
r = await hit('/api/events/2/attendees', { as: 1, d: 20, delhi: true });
check('with both cookies, a Delhi app request is the Delhi person', r.status === 200 && JSON.stringify(ids(r.json).filter((x) => x !== 20)) === JSON.stringify([21, 23, 24]), r.status + ' ' + JSON.stringify(ids(r.json)));
r = await hit('/api/events/2/attendees', { as: 1, d: 20 });
check('without the Delhi mark, the Mumbai sign-in cannot list Delhi', r.status === 403 && r.json?.code === 'wrong_event', r.status + ' ' + r.text.slice(0, 80));
r = await hit('/api/auth/status', { d: 20 });
check('a Delhi cookie alone is not a sign-in for Mumbai\'s pages', r.json?.session_valid === false, r.text);
r = await hit('/api/auth/status', { d: 20, delhi: true });
check('...and is one for the Delhi app', r.json?.session_valid === true, r.text);
r = await hit('/api/attendees/20?appev=2', { d: 20 });
check('a plain link (a download) names the Delhi sign-in with ?appev=2', r.status === 200 && r.json?.id === 20, r.status);
r = await hit('/api/attendees/logout', { as: 1, d: 20, delhi: true, method: 'POST' });
check('signing out of Delhi clears the Delhi cookie only', /^bai_session_2=;/.test(r.cookie) && /Max-Age=0/.test(r.cookie), r.cookie);
r = await hit('/api/attendees/logout', { as: 1, method: 'POST' });
check('signing out of Mumbai clears Mumbai\'s, as before', /^bai_session=;/.test(r.cookie), r.cookie);

// ---- who networks ----
r = await hit('/api/events/2/attendees', { d: 22, delhi: true });
const teaser22 = r.json || [];
check('an unpaid Delhi pass sees the teaser (as a free pass does in Mumbai), never itself listed', r.status === 200 && teaser22.length > 0 && teaser22.every((a) => a.limited === 1 || a.locked === 1), r.status + ' ' + r.text.slice(0, 160));
r = await hit('/api/events/2/attendees', { d: 24, delhi: true });
check('a free Visitor sees the teaser too', r.status === 200 && (r.json || []).every((a) => a.limited === 1 || a.locked === 1 || a.id === 24), r.status);
r = await hit('/api/events/2/suggested-attendees', { d: 20, delhi: true });
check('suggestions are people who are coming', r.status === 200 && (r.json || []).length > 0 && (r.json || []).every((a) => [21, 23, 24].includes(a.id)), JSON.stringify(ids(r.json)));
r = await hit('/api/attendees/21', { d: 20, delhi: true });
check('a paid Delhi pass opens a complimentary VIP\'s profile', r.status === 200 && r.json?.name === 'Dev Malhotra', r.status);
r = await hit('/api/attendees/22', { d: 20, delhi: true });
check('an unpaid pass is not openable', r.status === 404, r.status);
r = await hit('/api/attendees/1', { d: 20, delhi: true });
check('a Delhi sign-in cannot open a Mumbai profile', r.status === 404, r.status);
r = await hit('/api/attendees/21', { as: 2 });
check('a Mumbai sign-in cannot open a Delhi profile', r.status === 404, r.status);
r = await hit('/api/attendees/20', { d: 20, delhi: true });
check('my own Delhi row comes back whole (the app restores a saved sign-in from it)', r.status === 200 && r.json?.email === 'priya@example.com', r.status);

// ---- connections, messages, meetings ----
const reason = 'I would like to talk about fraud detection for banks.';
mail = [];
r = await hit('/api/connections', { d: 20, delhi: true, method: 'POST', body: { event_id: 1, from_attendee_id: 20, to_attendee_id: 21, message: reason } });
await settled();
check('Delhi to Delhi: a request is made, in Delhi', (r.status === 200 || r.status === 201) && rows('SELECT event_id FROM connections WHERE from_attendee_id = 20 AND to_attendee_id = 21')[0]?.event_id === 2, r.status + ' ' + r.text.slice(0, 120));
const devMail = to('dev@example.com')[0];
check('the request email names Delhi and links to the Delhi app, never Mumbai\'s', !!devMail && /bharataiinnovation\.com\/(app\/delhi|c\/)/.test(bodyOf(devMail)) && !/bharataiinnovation\.com\/app#|bharataiinnovation\.com\/app"/.test(bodyOf(devMail)), devMail ? bodyOf(devMail).match(/href="[^"]+"/g)?.slice(0, 6).join(' ') : 'none');
const tok = devMail ? (bodyOf(devMail).match(/\/c\/([A-Za-z0-9._-]+)/) || [])[1] : '';
if (tok) {
  r = await hit('/c/' + tok);
  check('the one-tap page\'s "open the app" goes to the Delhi app', r.status === 200 && /\/app\/delhi#inbox/.test(r.text), r.status);
}
r = await hit('/api/connections', { d: 20, delhi: true, method: 'POST', body: { from_attendee_id: 20, to_attendee_id: 22, message: reason } });
check('to an unpaid pass: "not on the Delhi app yet"', r.status === 404 && /not on the Delhi app yet/.test(r.text), r.status + ' ' + r.text.slice(0, 100));
r = await hit('/api/connections', { d: 20, delhi: true, method: 'POST', body: { from_attendee_id: 20, to_attendee_id: 2, message: reason } });
check('Delhi to a Mumbai person: refused', r.status === 404, r.status + ' ' + r.text.slice(0, 100));
r = await hit('/api/connections', { d: 22, delhi: true, method: 'POST', body: { from_attendee_id: 22, to_attendee_id: 21, message: reason } });
check('an unpaid pass cannot ask, and is told to pay', r.status === 402 && /not paid yet/.test(r.text), r.status + ' ' + r.text.slice(0, 160));
r = await hit('/api/connections', { d: 24, delhi: true, method: 'POST', body: { from_attendee_id: 24, to_attendee_id: 21, message: reason } });
check('a free Visitor cannot ask first', r.status === 402 && /upgrade_required/.test(r.text), r.status + ' ' + r.text.slice(0, 160));
r = await hit('/api/connections', { d: 21, delhi: true, method: 'POST', body: { from_attendee_id: 21, to_attendee_id: 24, message: reason } });
check('...but can be asked', r.status === 200 || r.status === 201, r.status + ' ' + r.text.slice(0, 160));
r = await hit('/api/messages', { d: 20, delhi: true, method: 'POST', body: { sender_id: 20, receiver_id: 21, content: 'Hello from Delhi' } });
check('Delhi to Delhi: a message', r.status === 200 || r.status === 201, r.status + ' ' + r.text.slice(0, 100));
r = await hit('/api/messages', { d: 20, delhi: true, method: 'POST', body: { sender_id: 20, receiver_id: 22, content: 'Hello' } });
check('no message to an unpaid pass', r.status === 404, r.status + ' ' + r.text.slice(0, 100));
const meet = (time) => hit('/api/meetings', { d: 20, delhi: true, method: 'POST', body: { requester_id: 20, requestee_id: 21, title: 'Fraud detection', meeting_time: time, duration_minutes: 15, location: 'Meeting Zone' } });
r = await meet('2026-11-20T11:00');
check('a meeting on a Mumbai day: refused', r.status === 400, r.status + ' ' + r.text.slice(0, 100));
r = await meet('2027-07-28T11:00');
check('a meeting on 28 July: made', (r.status === 200 || r.status === 201) && rows("SELECT event_id FROM meetings WHERE meeting_time = '2027-07-28T11:00'")[0]?.event_id === 2, r.status + ' ' + r.text.slice(0, 120));

// ---- Pay now from the Delhi app ----
r = await hit('/api/payments/ccavenue/start', { d: 22, delhi: true, method: 'POST', body: { pass_type: 'Delegate Pass' } });
const order = rows('SELECT * FROM payment_orders WHERE attendee_id = 22 ORDER BY id DESC')[0];
check('an unpaid Delhi Delegate pays at Delhi\'s price, as a Delhi order', r.status === 201 && !!order && order.event_id === 2 && order.amount_paise === 589882 && /^\/pay\/ccavenue\//.test(r.json?.pay_url || ''), r.status + ' ' + r.text.slice(0, 160) + ' ' + JSON.stringify(order || {}));
check('...and it is in the audit log as a Delhi payment', rows("SELECT COUNT(*) AS n FROM admin_audit WHERE action = 'delhi.pay' AND entity_id = '22'")[0].n === 1);
r = await hit('/api/payments/ccavenue/start', { d: 22, delhi: true, method: 'POST', body: { pass_type: 'Student Pass' } });
check('a pass Delhi does not sell is refused', r.status === 400, r.status + ' ' + r.text.slice(0, 100));
r = await hit('/api/payments/ccavenue/start', { as: 2, method: 'POST', body: { pass_type: 'VIP Pass' } });
// run-all sets MUMBAI_SALES_OPEN=1 for the suites written before the event; then Mumbai sells, but as Mumbai.
const mumbaiOrder = rows('SELECT * FROM payment_orders WHERE attendee_id = 2 ORDER BY id DESC')[0];
check('Mumbai stays closed for sale, as before (or, with MUMBAI_SALES_OPEN, a Mumbai order, never a Delhi one)', process.env.MUMBAI_SALES_OPEN === '1' ? (r.status === 201 && !!mumbaiOrder && Number(mumbaiOrder.event_id || 1) === 1) : (r.status === 410 || r.status === 409), r.status + ' ' + r.text.slice(0, 100));

// ---- the event 2 allowlist ----
// /api/events/2/booths opened on 9 Dec 2026: the 3D floor reads Available or Booked from it (no money: smoke-delhi-booths)
for (const path of ['/api/events/2/registered-count', '/api/events/2/glimpse', '/api/events/2/stats', '/api/events/2/sessions/rooms']) {
  r = await hit(path, { d: 20, delhi: true });
  check(path + ' stays shut', r.status === 404, r.status);
}
r = await hit('/api/events/2/attendees/register', { method: 'POST', body: { name: 'X', email: 'x@example.com' } });
check('registering for Delhi here stays shut (passes are sold on /delhi-register)', r.status === 404, r.status);
r = await hit('/api/events/2/announcements', { d: 20, delhi: true });
check('Delhi announcements are open to the app', r.status === 200 && Array.isArray(r.json), r.status);

// ---- Delhi's programme (7 Dec 2026): a draft never shows; a published session opens the tab ----
db.run("INSERT INTO sessions (id, event_id, title, session_type, track, room, start_time, end_time) VALUES (901, 2, 'Copied from Mumbai: the opening', 'keynote', 'Drafts', 'Kalam Theatre', '2027-07-28 10:00', '2027-07-28 10:30')");
db.run("INSERT INTO session_admin (session_id, status, note) VALUES (901, 'draft', 'Copied from Mumbai')");
r = await hit('/api/events/2/sessions', { d: 20, delhi: true });
check('only drafts: the app\'s programme is empty', r.status === 200 && Array.isArray(r.json) && r.json.length === 0, r.status + ' ' + r.text.slice(0, 120));
r = await hit('/app/delhi');
check('only drafts: no programme tab', /<html lang="en" data-event="2">/.test(r.text) && !/>The programme</.test(r.text), r.text.slice(0, 120));
r = await hit('/api/sessions/901/questions', { d: 20, delhi: true });
check('a draft takes no questions, and its title is not given out', r.status === 404 && !/Copied from Mumbai/.test(r.text), r.status + ' ' + r.text.slice(0, 120));
r = await hit('/api/sessions/901/questions', { d: 20, delhi: true, method: 'POST', body: { body: 'What is the plan?' } });
check('...nor can one be sent to it', r.status === 404, r.status);
db.run("INSERT INTO sessions (id, event_id, title, session_type, track, room, start_time, end_time) VALUES (902, 2, 'AI in governance', 'panel', 'Government', 'Homi J. Bhabha Hall', '2027-07-28 11:00', '2027-07-28 12:00')");
db.run("INSERT INTO sessions (id, event_id, title, session_type, track, room, start_time, end_time) VALUES (903, 2, 'Startup clinic', 'talk', 'Startups', 'Aryabhata Theatre', '2027-07-29 15:00', '2027-07-29 15:45')");
r = await hit('/app/delhi');
const progPage = r.text;
check('published: the page says so, and the signed-in front screen offers The programme', /<html lang="en" data-event="2" data-programme="1">/.test(progPage) && /onclick="switchTab\('schedule'\)"[^>]*>The programme</.test(progPage), progPage.slice(0, 120));
check('...with Delhi\'s dates over the schedule, never Mumbai\'s', /28-29 July 2027 &middot; Bharat Mandapam, New Delhi &middot; tap/.test(progPage) && !/20-21 Nov 2026 &middot; World Trade Center, Mumbai/.test(progPage), '');
check('...and its tab for everyone while the app is open', !/auth-gated hidden[^"]*" data-tab="schedule"/.test(progPage) && /data-tab="schedule"/.test(progPage), '');
r = await hit('/api/events/2/sessions?date=2027-07-28', { d: 20, delhi: true });
check('the first day: the published session, never the draft', r.status === 200 && JSON.stringify((r.json || []).map((s) => s.id)) === '[902]', r.status + ' ' + r.text.slice(0, 160));
r = await hit('/api/events/2/sessions/tracks', { d: 20, delhi: true });
check('the track filter leaves a draft\'s track out', JSON.stringify(r.json) === JSON.stringify(['Government', 'Startups']), r.text);
r = await hit('/api/events/2/sessions');
check('while the app is open, the programme shows before signing in, as Mumbai\'s did', r.status === 200 && (r.json || []).length === 2, r.status);
r = await hit('/api/sessions/902/questions', { d: 20, delhi: true });
check('a Delhi session\'s questions are named for Delhi, and "scan to ask" opens the Delhi app', r.status === 200 && r.json?.session?.event_name === 'Bharat AI Innovation Delhi' && r.json?.session?.ask_url === 'https://bharataiinnovation.com/app/delhi?action=ask&session=902', r.text.slice(0, 200));
r = await hit('/api/sessions/902/questions', { d: 20, delhi: true, method: 'POST', body: { body: 'How will the states buy AI?' } });
check('a Delhi pass holder asks a question there', r.status === 201, r.status + ' ' + r.text.slice(0, 120));
r = await hit('/api/sessions/902/questions', { as: 2, method: 'POST', body: { body: 'A question from Mumbai' } });
check('a Mumbai sign-in cannot ask in a Delhi session', r.status === 403, r.status + ' ' + r.text.slice(0, 120));
check("Delhi has Mumbai's four halls, by the same names (the organiser, 7 Dec 2026)", appJs.includes("{ key: 'Homi J. Bhabha Hall', short: 'Bhabha Hall'") && appJs.includes("{ key: 'Aryabhata Theatre',") && appJs.includes("let selectedHall = 'Homi J. Bhabha Hall';"), '');
check('the app code: Delhi\'s two days, its own agenda and calendar file, and no Mumbai sale on a session', appJs.includes("IS_DELHI ? '2027-07-28' : '2026-11-20'") && appJs.includes("{ val:'2027-07-29', label:'Day 2 · 29 Jul 2027' }") && appJs.includes("IS_DELHI ? 'bhai_agenda_2' : 'bhai_agenda'") && appJs.includes("'Bharat Mandapam, New Delhi' : 'World Trade Center, Mumbai'") && appJs.includes("if (IS_DELHI) return '';") && appJs.includes("DELHI_PROGRAMME ? ['schedule'] : []"), '');

// ---- Delhi's exhibitor list (7 Dec 2026): a confirmed Delhi stand, while the list is switched on ----
db.run("INSERT INTO app_settings (key, value) VALUES ('exhibitor_directory_public', '1')");
r = await hit('/app/delhi');
check('no confirmed Delhi stand: no Exhibitors tab', !/data-exhibitors/.test(r.text.slice(0, 400)) && !/data-tab="exhibition" onclick/.test(r.text), r.text.slice(0, 120));
db.run("INSERT INTO exhibitors (id, event_id, company_name, category, booth_size, description) VALUES (501, 2, 'Delhi Robotics', 'Robotics', 'premium', 'Robots for factories'), (502, 2, 'Held Stand Co', 'Secret Sector', 'standard', ''), (503, 1, 'Mumbai Only Ltd', 'Fintech', 'standard', '')");
db.run("INSERT INTO booths (id, event_id, code, type_key, name, sqm) VALUES (61, 2, 'D1', 'premium', 'Premium Booth', 18), (62, 2, 'D2', 'standard', 'Standard Booth', 9)");
db.run("INSERT INTO booth_allocations (event_id, booth_id, exhibitor_id, company_name, status) VALUES (2, 61, 501, 'Delhi Robotics', 'confirmed'), (2, 62, 502, 'Held Stand Co', 'held')");
r = await hit('/app/delhi');
const exhPage = r.text;
check('a confirmed Delhi stand: the page says so, with Exhibitors in both bars and on the front screen', /<html lang="en" data-event="2" data-programme="1" data-exhibitors="1">/.test(exhPage) && (exhPage.match(/data-tab="exhibition" onclick="switchTab\('exhibition'\)"/g) || []).length === 2 && /onclick="switchTab\('exhibition'\)"[^>]*>Exhibitors</.test(exhPage), exhPage.slice(0, 140));
check('...in Delhi\'s words, without Mumbai\'s floor plan, booth catalogue or requests', /Who is exhibiting at Bharat Mandapam on 28 and 29 July 2027/.test(exhPage) && !/Explore booths, book your exhibition space/.test(exhPage) && /html\[data-event="2"\] \[data-exh-tab="booth-catalog"\], html\[data-event="2"\] \[data-exh-tab="my-requests"\], html\[data-event="2"\] div:has\(> #floor-plan\)/.test(exhPage), '');
r = await hit('/api/events/2/exhibitors', { d: 20, delhi: true });
check('the list: the confirmed Delhi stand only (not one on hold, not Mumbai\'s)', r.status === 200 && JSON.stringify((r.json || []).map((e) => e.id)) === '[501]', r.status + ' ' + r.text.slice(0, 160));
r = await hit('/api/events/2/exhibitors/categories', { d: 20, delhi: true });
check('its categories name only what the list shows', JSON.stringify(r.json) === JSON.stringify(['Robotics']), r.text);
r = await hit('/api/exhibitors/501/visit', { d: 20, delhi: true, method: 'POST', body: { attendee_id: 20, event_id: 2, interested: true } });
check('Visit Booth shares a Delhi pass holder\'s details with a Delhi exhibitor', r.status === 201 && rows('SELECT event_id FROM booth_visits WHERE exhibitor_id = 501 AND attendee_id = 20')[0]?.event_id === 2, r.status + ' ' + r.text.slice(0, 120));
check('the app code: no floor plan for Delhi, and its empty list books a booth in Delhi', appJs.includes('if (!IS_DELHI) renderAppFloorPlan();') && appJs.includes('/delhi-floor?from=delhi-app') && appJs.includes("DELHI_EXHIBITORS ? ['exhibition'] : []"), '');
// 9 Dec 2026: the toggle becomes the 3D floor link, and a card whose booth is a Delhi floor code
// gets "Find on the floor" (/delhi-floor?booth=CODE). Mumbai's numbers ("12") get no link.
const dcSrc = (appJs.match(/function delhiCode\(v\) \{[^]*?return m \? m\[0\] : '';\s*\}/) || [''])[0];
let delhiCode = () => 'missing';
try { delhiCode = new Function(dcSrc + '; return delhiCode;')(); } catch {}
check('the app code: the Delhi floor link above the list, and Find on the floor for a Delhi booth code only',
  appJs.includes('else delhiFloorLink();') && appJs.includes('function delhiFloorLink()') && appJs.includes('/delhi-floor?booth=') && appJs.includes('Find on the floor')
  && delhiCode('A3-02') === 'A3-02' && delhiCode('b2-14') === 'B2-14' && delhiCode('Booth E3-10') === 'E3-10' && delhiCode('F1-01') === 'F1-01' && delhiCode('12') === '' && delhiCode('') === '' && delhiCode(null) === '' && delhiCode('G1-01') === '',
  dcSrc.slice(0, 120));
check('the app page: the floor toggle Delhi swaps is there (the box around #floor-plan)', /<div class="mb-6">[^<]*<button onclick="document.getElementById\('floor-plan'\)/.test(exhPage) && exhPage.includes('id="floor-plan"'), '');
db.run("UPDATE app_settings SET value = '0' WHERE key = 'exhibitor_directory_public'");
r = await hit('/app/delhi');
check('the exhibitor list switched off: no Exhibitors tab', !/data-exhibitors/.test(r.text.slice(0, 400)), r.text.slice(0, 120));
r = await hit('/api/events/2/exhibitors', { d: 20, delhi: true });
check('...and an empty list', r.status === 200 && Array.isArray(r.json) && r.json.length === 0, r.text.slice(0, 100));
db.run("UPDATE app_settings SET value = '1' WHERE key = 'exhibitor_directory_public'");

// ---- Delhi's workshops (7 Dec 2026): written in Admin on the Delhi tab, in the app once one is open ----
db.run("INSERT INTO workshops (id, event_id, slug, title, speaker, capacity, is_open, sort_order) VALUES (1, 1, 'cxo-guide', 'Mumbai CXO workshop', 'Dr. V', 100, 1, 1)");
db.run("INSERT INTO attendees (id, event_id, name, email, badge_type, payment_status) VALUES (25, 2, 'Pia Pending', 'pia@example.com', 'Premium Delegate Pass', 'pending')");
r = await hit('/api/admin/workshops', { admin: true, method: 'POST', body: { event: 2, title: 'Agents in production', speaker: 'Asha Rao, Delhi AI Lab', summary: 'Build one live.', starts_at: '2027-07-28 14:00', ends_at: '2027-07-28 15:30', room: 'Raman Theatre', capacity: 2 } });
const wsId = Number(r.json?.id || 0);
const wsRow = () => rows('SELECT event_id, is_open, title FROM workshops WHERE id = ?', [wsId])[0] || {};
check('Admin adds a Delhi workshop, made closed', r.status === 200 && wsId > 1 && wsRow().event_id === 2 && wsRow().is_open === 0, r.status + ' ' + r.text.slice(0, 120));
r = await hit('/api/admin/workshops', { admin: true, method: 'POST', body: { event: 2, title: '  ', capacity: 10 } });
check('...a workshop needs a title', r.status === 400, r.status);
r = await hit('/app/delhi');
check('a closed Delhi workshop: no Workshops tab', !/data-workshops/.test(r.text.slice(0, 400)), r.text.slice(0, 120));
r = await hit('/api/workshops', { d: 21, delhi: true });
check('...and the app is not offered it', r.status === 200 && r.json?.ready === true && (r.json.workshops || []).length === 0, r.text.slice(0, 160));
r = await hit('/api/admin/workshops/' + wsId, { admin: true, method: 'POST', body: { starts_at: '2027-07-28 14:00', ends_at: '2027-07-28 15:30', room: 'Raman Theatre', capacity: 2, is_open: true, title: 'Agents in production, hands-on', speaker: 'Asha Rao', summary: 'Build one live.' } });
check('Admin opens it and edits its words', r.status === 200 && wsRow().is_open === 1 && wsRow().title === 'Agents in production, hands-on', r.status + ' ' + r.text.slice(0, 120));
r = await hit('/app/delhi');
const wsPage = r.text;
check('one open: the page says so, Workshops in both bars, in Delhi\'s words, without Mumbai\'s workshop pages', /data-exhibitors="1" data-workshops="1">/.test(wsPage.slice(0, 400)) && (wsPage.match(/data-tab="workshops" onclick="switchTab\('workshops'\)"/g) || []).length === 2 && /Hands-on workshops at Bharat Mandapam on 28 and 29 July 2027/.test(wsPage) && wsPage.includes('html[data-event="2"] #tab-workshops > div:last-child > :not(#ws-panel)') && wsPage.includes('html[data-event="2"]:not([data-workshops="1"]) #pcc-workshop'), wsPage.slice(0, 160));
check('the app code: a Workshops tab for Delhi, and no Mumbai move-up or price on it', appJs.includes("DELHI_WORKSHOPS ? ['workshops'] : []") && appJs.includes('/delhi-register?source=delhi-app-workshops') && appJs.includes("s.why === 'tier' && !IS_DELHI"), '');
r = await hit('/api/workshops', { d: 21, delhi: true });
check('a Delhi VIP Pass is offered Delhi\'s workshop, not Mumbai\'s, with Delhi\'s cut-off', r.json?.entitled === true && JSON.stringify((r.json.workshops || []).map((w) => w.id)) === JSON.stringify([wsId]) && r.json.switch_closes === '2027-07-26 23:59', r.text.slice(0, 200));
r = await hit('/api/workshops/choose', { d: 21, delhi: true, method: 'POST', body: { workshop_id: 1 } });
check('...cannot take a seat in Mumbai\'s', r.status === 400, r.status + ' ' + r.text.slice(0, 100));
r = await hit('/api/workshops/choose', { d: 21, delhi: true, method: 'POST', body: { workshop_id: wsId } });
check('...takes a seat in Delhi\'s', r.status === 200 && r.json?.mine === wsId && rows('SELECT event_id FROM workshop_seats WHERE attendee_id = 21')[0]?.event_id === 2, r.status + ' ' + r.text.slice(0, 120));
r = await hit('/api/workshops/choose', { d: 20, delhi: true, method: 'POST', body: { workshop_id: wsId } });
check('a Delhi Delegate Pass is told which Delhi passes include one (no Student Pass)', r.status === 403 && r.json?.error === 'A workshop seat comes with the Premium Delegate and VIP passes.', r.status + ' ' + r.text.slice(0, 120));
r = await hit('/api/workshops', { d: 25, delhi: true });
check('an unpaid Delhi Premium Delegate Pass chooses once it is paid', r.json?.entitled === false && r.json?.why === 'unpaid', r.text.slice(0, 120));
r = await hit('/api/workshops', { delhi: true });
check('signed out in the open Delhi app: Delhi\'s workshop, nothing to book', r.json?.entitled === false && r.json?.why === 'signin' && (r.json.workshops || []).length === 1, r.text.slice(0, 120));
r = await hit('/api/workshops', { as: 2 });
check('Mumbai\'s app still gets Mumbai\'s workshops only', r.status === 200 && JSON.stringify((r.json?.workshops || []).map((w) => w.id)) === '[1]', r.text.slice(0, 120));
r = await hit('/api/admin/workshops?event=2', { admin: true });
check('Admin on the Delhi tab: the Delhi workshop and its seat, nobody from Mumbai', r.json?.event === 2 && (r.json.workshops || []).length === 1 && JSON.stringify((r.json.seats || []).map((s) => s.id)) === '[21]' && (r.json.unchosen || []).length === 0, r.text.slice(0, 200));
r = await hit('/api/admin/workshops', { admin: true });
check('...and Mumbai\'s tab is still Mumbai\'s', r.json?.event === 1 && JSON.stringify((r.json.workshops || []).map((w) => w.id)) === '[1]', r.text.slice(0, 120));
r = await hit('/api/admin/workshop-seat', { admin: true, method: 'POST', body: { attendee_id: 21, workshop_id: 1 } });
check('Admin cannot seat a Delhi pass in a Mumbai workshop', r.status === 404, r.status);
r = await hit('/api/admin/workshop-settings', { admin: true, method: 'POST', body: { event: 2, switch_closes: '2027-07-20 23:59' } });
check('Delhi\'s cut-off is its own, Mumbai\'s untouched', r.status === 200 && rows("SELECT value FROM app_settings WHERE key = 'workshop_choice_closes_2'")[0]?.value === '2027-07-20 23:59' && !rows("SELECT value FROM app_settings WHERE key = 'workshop_choice_closes'").length, r.text.slice(0, 100));
// Mumbai's "Email about workshops" panel (every statement event 1) is not drawn on the Delhi tab.
const adminHtml = (await hit('/admin')).text;
check('Admin: Mumbai\'s workshop emails panel stays off the Delhi tab', /if \(Number\(_adminWs\.event \|\| 1\) !== 1\) return;/.test(readFileSync(new URL('../../public/static/workshop-reminder.js', import.meta.url), 'utf8')) && /workshop-reminder\.js\?v=2026120701/.test(adminHtml || ''), '');
r = await hit('/api/admin/workshops/' + wsId + '/remove', { admin: true, method: 'POST', body: {} });
check('a workshop someone holds a seat in cannot be removed', r.status === 409, r.status);
r = await hit('/api/admin/workshop-seat', { admin: true, method: 'POST', body: { attendee_id: 21, workshop_id: 'none' } });
check('Admin takes the Delhi seat away', r.status === 200 && !rows('SELECT 1 FROM workshop_seats WHERE attendee_id = 21').length, r.status);
r = await hit('/api/admin/workshops/' + wsId + '/remove', { admin: true, method: 'POST', body: {} });
check('...then the workshop can be removed', r.status === 200 && !rows('SELECT 1 FROM workshops WHERE id = ?', [wsId]).length, r.status + ' ' + r.text.slice(0, 100));
db.run('DELETE FROM attendees WHERE id = 25');
// One open Delhi workshop stays for the closed-app checks below.
db.run("INSERT INTO workshops (event_id, slug, title, capacity, is_open, sort_order) VALUES (2, 'delhi-open', 'Delhi open workshop', 50, 1, 1)");

// ---- Mumbai's own sign-in is unchanged ----
mail = [];
r = await hit('/api/events/1/attendees/send-magic-link', { method: 'POST', body: { email: 'ravi@example.com' } });
await settled();
const raviMail = to('ravi@example.com')[0];
const raviCode = raviMail ? (bodyOf(raviMail).match(/letter-spacing:6px;font-weight:bold;color:#1E2140;">(\d{6})</) || [])[1] : '';
check('Mumbai\'s sign-in email still points to /app', !!raviMail && /bharataiinnovation\.com\/app\?email=ravi/.test(bodyOf(raviMail)), raviMail ? raviMail.Content.Subject : 'none');
r = await hit('/api/events/1/attendees/login', { method: 'POST', body: { email: 'ravi@example.com', code: raviCode } });
check('a Mumbai sign-in still sets bai_session', r.status === 200 && /^bai_session=2\./.test(r.cookie), r.status + ' ' + r.cookie.slice(0, 30));

// ---- close it again ----
r = await hit('/api/admin/delhi/app', { admin: true, method: 'POST', body: { open: false } });
check('Admin closes it again', r.json?.open === false && rows("SELECT value FROM app_settings WHERE key = 'delhi_app'")[0]?.value === 'off');
r = await hit('/api/events/2/attendees', { d: 20, delhi: true });
check('closed again: a pass holder already signed in is out of the directory', r.status === 404, r.status);
r = await hit('/app/delhi');
check('closed with a programme, exhibitors and workshops: their tabs show only after signing in (only the team can)', /<html lang="en" data-event="2" data-closed="1" data-programme="1" data-exhibitors="1" data-workshops="1">/.test(r.text) && (r.text.match(/class="nav-btn auth-gated hidden[^"]*" data-tab="workshops"/g) || []).length === 2 && (r.text.match(/class="nav-btn auth-gated hidden[^"]*" data-tab="schedule"/g) || []).length === 2 && (r.text.match(/class="nav-btn auth-gated hidden[^"]*" data-tab="exhibition"/g) || []).length === 2, r.text.slice(0, 120));
r = await hit('/api/events/2/exhibitors', { d: 20, delhi: true });
check('closed: a pass holder cannot read the exhibitor list yet', r.status === 404, r.status);
r = await hit('/api/events/2/sessions', { d: 20, delhi: true });
check('closed: a pass holder cannot read the programme yet', r.status === 404, r.status);
r = await hit('/api/workshops', { d: 20, delhi: true });
check('closed: a pass holder is not offered Delhi\'s workshops yet', r.status === 200 && r.json?.ready === false, r.text.slice(0, 100));
r = await hit('/api/workshops', { d: 23, delhi: true });
check('closed: the team sees them', r.json?.ready === true && (r.json.workshops || []).length === 1, r.text.slice(0, 100));
r = await hit('/api/events/2/sessions', { d: 23, delhi: true });
check('closed: the team can', r.status === 200 && (r.json || []).length === 2, r.status + ' ' + r.text.slice(0, 100));

console.log(fails ? `\n${fails} failed` : '\nall passed');
process.exit(fails ? 1 : 0);
