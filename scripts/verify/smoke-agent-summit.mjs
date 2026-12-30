// Integration: AI Agent Summit 2027 as event 3 (15 Nov 2026), on the built worker with real
// SQLite and the production schema; the gateway played by Node's crypto (pay-db.mjs), the
// email service played here.
//  - a free Visitor Pass: an event-3 attendee, event 3 made by the first registration,
//    one email with no Bharat AI app block; the same email again is the same registration;
//  - a Buyer Pass needs organisation and title, waits for the team, and the team is told;
//  - a paid Delegate Pass makes an event-3 order at the early price, and the checkout link is
//    on bharataiinnovation.com even when the form was on another host; the gateway's answer
//    confirms the pass, emails summit wording, and the result page is the summit's;
//  - a showcase application and a partner enquiry land on the Inquiries desk (event 1 rows,
//    told apart by metadata.edition), the team is told, a repeat application is the same one;
//  - the app's public routes refuse event 3; the Admin list needs Admin and lists event 3 only.
//  - a showcase package: accepted on the desk, emailed a signed pay link, paid through the same
//    checkout; the application is paid and Won, a paid pass is kept, no pass becomes Exhibitor;
//    the stage limit counts paid slots.
//  - the commercials of 26 Nov 2026: Startup Showcase Rs 38,000, no pod without a stage slot,
//    a custom booth at Rs 6,000 a sq ft from 200 sq ft, slots per package, three partner
//    tiers, 50 slots until 19:00 and the cocktail evening until 21:00.
// Run after `npm run build`:  node scripts/verify/smoke-agent-summit.mjs
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { SECRETS, kitEncrypt, gatewayAnswer } from './pay-db.mjs';
const require = createRequire(import.meta.url);
const initSqlJs = require('sql.js');
const worker = (await import(new URL('../../dist/_worker.js?' + Date.now(), import.meta.url).href)).default;

const SQL = await initSqlJs();
const db = new SQL.Database();
db.exec(readFileSync(new URL('./prod-schema.sql', import.meta.url), 'utf8'));
db.exec('PRAGMA foreign_keys = ON');
db.run("INSERT INTO events (id, title, start_date, end_date) VALUES (1, 'Bharat AI Innovation 2026', '2026-11-20', '2026-11-21')");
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
const SECRET = 'smoke-session';
const env = new Proxy({ ADMIN_SECRET: 'smoke-admin', SESSION_SECRET: SECRET, ELASTIC_EMAIL_API_KEY: 'test-key', DB: D1, ...SECRETS }, { get: (t, k) => (k in t ? t[k] : undefined) });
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
const hit = async (path, init = {}, host = 'https://bharataiinnovation.com') => {
  const res = await worker.fetch(new Request(host + path, { redirect: 'manual', ...init }), env, ctx);
  const text = await res.text(); let json = null; try { json = JSON.parse(text); } catch {}
  return { status: res.status, text, json, location: res.headers.get('location') };
};
const post = (path, o, ip = '10.3.3.3', host) => hit(path, { method: 'POST', headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': ip }, body: JSON.stringify(o) }, host);
const bodyOf = (m) => m.Content.Body[0].Content;
const to = (addr) => mail.filter((m) => m.Recipients.To.includes(addr));
// The organiser, 30 Dec 2026: we never say how soon we reply (handbook, section 27).
const SOON = /within (?:a|an|one|two|three|four|five|\d+) (?:working |business )?(?:hours?|days?|weeks?)|(?:working|business) days?|24 hours/i;

// ---- free Visitor Pass ----
const V = { pass: 'visitor', first_name: 'Asha', last_name: 'Rao', email: 'Asha.Rao@Example.com', phone: '98200 11111', consent: 'yes' };
let r = await post('/api/agent-summit/pass', { ...V, consent: '' });
check('no consent: refused in words, nothing saved', r.status === 400 && r.json?.errors?.some((e) => e.field === 'consent') && rows('SELECT COUNT(*) AS n FROM attendees')[0].n === 0, r.text);
r = await post('/api/agent-summit/pass', { ...V, phone: '12345' });
check('a short mobile: refused on the phone field', r.status === 400 && r.json?.errors?.some((e) => e.field === 'phone'), r.text);
mail = [];
r = await post('/api/agent-summit/pass', V);
await settled();
const asha = rows('SELECT * FROM attendees WHERE email = ?', ['asha.rao@example.com'])[0] || {};
check('a Visitor Pass is an event-3 attendee, confirmed, nothing owed', r.status === 201 && r.json?.status === 'confirmed' && asha.event_id === 3 && asha.badge_type === 'Visitor Pass' && asha.payment_status === 'paid' && asha.name === 'Asha Rao', r.text + ' ' + JSON.stringify(asha));
check('the first registration brings event 3 into being, on Friday 16 April 2027', rows('SELECT title, start_date, end_date FROM events WHERE id = 3').map((e) => e.title + ' ' + e.start_date + ' ' + e.end_date)[0] === 'AI Agent Summit 2027 2027-04-16 2027-04-16', JSON.stringify(rows('SELECT * FROM events')));
const ashaMail = to('asha.rao@example.com')[0];
check('one email to them, in summit words, with no Bharat AI app block', to('asha.rao@example.com').length === 1 && /AI Agent Summit 2027/.test(ashaMail.Content.Subject) && /Visitor Pass/.test(bodyOf(ashaMail)) && !/Save the Bharat AI app|Get the app/i.test(bodyOf(ashaMail)), ashaMail ? ashaMail.Content.Subject : 'none');
check('the email gives the day as Friday 16 April 2027', !!ashaMail && /Friday 16 April 2027/.test(bodyOf(ashaMail)) && !/17 April|Saturday/.test(bodyOf(ashaMail)), ashaMail ? bodyOf(ashaMail).slice(0, 300) : 'none');
check('the email has no Mumbai partners block and no IDFC FIRST Bank: the summit is not powered by them', !!ashaMail && !/data-partners-block|IDFC/i.test(bodyOf(ashaMail)), ashaMail ? '' : 'none');
mail = [];
r = await post('/api/agent-summit/pass', { ...V, email: 'asha.rao@example.com' });
check('the same email again: the same registration, no second email', r.status === 200 && r.json?.already === true && rows('SELECT COUNT(*) AS n FROM attendees WHERE event_id = 3')[0].n === 1 && mail.length === 0, r.text);
r = await post('/api/agent-summit/pass', { ...V, email: 'someone.else@example.com' });
check('the same mobile with another email: refused', r.status === 409 && r.json?.code === 'mobile_registered', r.text);

// ---- Buyer Pass ----
const B = { pass: 'buyer', first_name: 'Vikram', last_name: 'Shah', email: 'vikram@bigbank.example.com', phone: '98200 22222', organization: 'Big Bank', consent: 'on' };
r = await post('/api/agent-summit/pass', B);
check('a Buyer Pass without a job title: refused on that field', r.status === 400 && r.json?.errors?.some((e) => e.field === 'job_title'), r.text);
mail = [];
r = await post('/api/agent-summit/pass', { ...B, job_title: 'CIO' });
await settled();
check('a Buyer Pass waits for the team', r.status === 201 && r.json?.status === 'under_review' && rows('SELECT badge_type FROM attendees WHERE email = ?', ['vikram@bigbank.example.com'])[0]?.badge_type === 'Buyer Pass', r.text);
check('the buyer hears it is confirmed by email, with no number of days', /confirm by email/.test(r.json?.message || '') && !SOON.test(r.json?.message || '') && to('vikram@bigbank.example.com').every((m) => /confirm by email/.test(bodyOf(m)) && !SOON.test(bodyOf(m))), r.text);
check('the buyer is told and the team is told', to('vikram@bigbank.example.com').length === 1 && mail.some((m) => /Buyer Pass request, AI Agent Summit/.test(m.Content.Subject)), mail.map((m) => m.Content.Subject).join(' | '));

// ---- paid Delegate Pass, from the summit's own domain ----
const D = { pass: 'delegate', first_name: 'Neha', last_name: 'Iyer', email: 'neha@agentco.example.com', phone: '98200 33333', organization: 'AgentCo', job_title: 'Head of AI', city: 'Pune', consent: 'yes' };
r = await post('/api/agent-summit/pass', D, '10.3.3.3', 'https://aiagentsummit.com');
const order = rows("SELECT o.* FROM payment_orders o JOIN attendees a ON a.id = o.attendee_id WHERE a.email = 'neha@agentco.example.com'")[0] || {};
const early = Date.now() <= Date.parse('2027-01-31T23:59:59+05:30');
const base = (early ? 2499 : 3999) * 100;
check('a Delegate Pass makes an event-3 order at ' + (early ? 'the early price, Rs 2,499' : 'Rs 3,999') + ' plus 18% GST', r.status === 201 && order.event_id === 3 && order.pass_type === 'Delegate Pass' && order.base_paise === base && order.gst_paise === Math.round(base * 0.18) && order.amount_paise === base + Math.round(base * 0.18), r.text + ' ' + JSON.stringify(order));
check('the checkout link is on bharataiinnovation.com, the address CCAvenue knows, though the form was elsewhere', /^https:\/\/bharataiinnovation\.com\/pay\/ccavenue\//.test(r.json?.pay_url || ''), r.json?.pay_url);
check('the attendee waits for the gateway', rows('SELECT payment_status FROM attendees WHERE email = ?', ['neha@agentco.example.com'])[0]?.payment_status === 'pending', '');
const checkout = await hit(new URL(r.json.pay_url).pathname);
check('the checkout page names the summit and marks the order for CCAvenue reports', checkout.status === 200 && /for AI Agent Summit 2027/.test(checkout.text) && /AI Agent Summit 2027/.test(checkout.text) && /\/ai-agent-summit\/attend/.test(checkout.text), checkout.text.slice(0, 300));
mail = [];
r = await hit('/pay/ccavenue/return', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ encResp: kitEncrypt(gatewayAnswer(SECRET, order)) }).toString() });
await settled();
const neha = rows('SELECT * FROM attendees WHERE email = ?', ['neha@agentco.example.com'])[0] || {};
check('the gateway confirms the pass', neha.payment_status === 'paid' && neha.badge_type === 'Delegate Pass' && rows('SELECT status FROM payment_orders WHERE id = ?', [order.id])[0]?.status === 'paid', JSON.stringify(neha));
const welcome = to('neha@agentco.example.com').find((m) => /Payment received/.test(m.Content.Subject));
check('the buyer gets the summit payment email, with no Bharat AI app block', !!welcome && /AI Agent Summit 2027/.test(welcome.Content.Subject) && /World Trade Center/.test(bodyOf(welcome)) && !/Save the Bharat AI app/i.test(bodyOf(welcome)), mail.map((m) => m.Content.Subject).join(' | '));
check('the team is told it was paid online for the summit', mail.some((m) => /Paid online, AI Agent Summit/.test(m.Content.Subject)), mail.map((m) => m.Content.Subject).join(' | '));
const receipt = rows("SELECT item_desc FROM invoices WHERE order_ref = ?", [order.order_id])[0];
check('the receipt names the summit', !receipt || /AI Agent Summit 2027/.test(receipt.item_desc), JSON.stringify(receipt));
const loc = r.location || '';
const result = loc ? await hit(new URL(loc, 'https://bharataiinnovation.com').pathname + new URL(loc, 'https://bharataiinnovation.com').search) : { status: 0, text: '' };
check('the result page is the summit\'s', result.status === 200 && /AI Agent Summit 2027 is confirmed/.test(result.text), loc + ' ' + result.text.slice(0, 200));

// ---- showcase application ----
const A = { package: 'growth', company: 'AgentCo', agent_name: 'InvoiceBot', category: 'finance-ops', stage: 'pilots', agent_summary: 'Reconciles vendor invoices against purchase orders and routes mismatches to finance.', contact_name: 'Neha Iyer', email: 'Neha@AgentCo.example.com', phone: '+91 98200 33333', demo_url: 'https://loom.example/x', consent: 'yes' };
r = await post('/api/agent-summit/apply', { ...A, agent_summary: 'too short' });
check('a showcase application with a short description: refused on that field', r.status === 400 && r.json?.errors?.some((e) => e.field === 'agent_summary'), r.text);
mail = [];
r = await post('/api/agent-summit/apply', A);
await settled();
const app = rows("SELECT * FROM inquiries WHERE inquiry_type = 'agent_showcase'")[0] || {};
const meta = JSON.parse(app.metadata || '{}');
check('the applicant is told the committee replies by email, with no number of days', /will reply by email/.test(r.json?.message || '') && !SOON.test(r.json?.message || ''), r.text);
check('an application is an agent_showcase enquiry, event 1, edition agent-summit-2027', r.status === 201 && app.event_id === 1 && meta.edition === 'agent-summit-2027' && meta.package === 'growth' && meta.agent_name === 'InvoiceBot' && app.email === 'neha@agentco.example.com', r.text + ' ' + JSON.stringify(app));
check('its subject and message carry the package, category and demo link', /AI Agent Summit 2027 · Showcase: InvoiceBot \(Growth Showcase\)/.test(app.subject) && /Finance, BFSI/.test(app.message) && /loom\.example/.test(app.message), app.subject);
check('the team is told about the application', mail.some((m) => /enquiry/i.test(m.Content.Subject) && /InvoiceBot|Neha/.test(m.Content.Subject + bodyOf(m))), mail.map((m) => m.Content.Subject).join(' | '));
r = await post('/api/agent-summit/apply', A);
check('the same agent from the same email again: the same application', r.status === 200 && r.json?.already === true && rows("SELECT COUNT(*) AS n FROM inquiries WHERE inquiry_type = 'agent_showcase'")[0].n === 1, r.text);

// ---- partner enquiry ----
r = await post('/api/agent-summit/enquire', { name: 'Rahul Mehta', email: 'rahul@cloudco.example.com', company: 'CloudCo', tier: 'gold', message: 'Interested in Gold.', consent: 'yes' });
const enq = rows("SELECT * FROM inquiries WHERE inquiry_type = 'sponsorship'")[0] || {};
check('a partner is told the team replies by email, with no number of days', /will reply by email/.test(r.json?.message || '') && !SOON.test(r.json?.message || ''), r.text);
check('a partner enquiry is a sponsorship enquiry marked for the summit', r.status === 201 && /AI Agent Summit 2027 · Partner: Gold/.test(enq.subject) && JSON.parse(enq.metadata || '{}').edition === 'agent-summit-2027', r.text + ' ' + enq.subject);

// ---- the app stays closed to event 3; Admin ----
r = await post('/api/events/3/attendees/register', { name: 'X', email: 'x@example.com' });
check('the app\'s public routes refuse event 3', r.status === 404, r.status + ' ' + r.text);
r = await hit('/api/admin/agent-summit/passes');
check('the summit list needs Admin', r.status === 401 || r.status === 403, String(r.status));
r = await hit('/api/admin/agent-summit/passes', { headers: { Authorization: 'Bearer smoke-admin' } });
check('Admin lists event 3 only: visitor, buyer, delegate', r.status === 200 && r.json?.results?.length === 3 && r.json.results.every((a) => ['Visitor Pass', 'Buyer Pass', 'Delegate Pass'].includes(a.badge_type)), r.text.slice(0, 300));
check('Mumbai is untouched: no event-1 attendee was made', rows('SELECT COUNT(*) AS n FROM attendees WHERE event_id = 1')[0].n === 0, '');

// ---- the Admin section: one answer for the dashboard, Confirm for Buyer/Investor ----
const AUTH = { Authorization: 'Bearer smoke-admin', 'Content-Type': 'application/json' };
r = await hit('/api/admin/agent-summit/overview', { headers: AUTH });
check('the dashboard: numbers, passes, applications and partner enquiries in one answer', r.status === 200 && r.json?.sales?.registered === 3 && r.json.sales.paid === 1 && r.json.sales.review === 1 && r.json.sales.applications === 1 && r.json.sales.partners === 1 && r.json.passes.length === 3 && r.json.applications[0]?.agent === 'InvoiceBot' && r.json.partners[0]?.tier === 'Gold (Rs 5,00,000)', r.text.slice(0, 400));
const vik = rows("SELECT id FROM attendees WHERE email = 'vikram@bigbank.example.com'")[0];
mail = [];
r = await hit('/api/admin/agent-summit/passes/' + vik.id + '/confirm', { method: 'POST', headers: AUTH, body: '{}' });
await settled();
check('confirming a Buyer Pass emails them and is recorded once', r.status === 200 && r.json?.ok === true && to('vikram@bigbank.example.com').some((m) => /Confirmed: your Buyer Pass/.test(m.Content.Subject)) && rows("SELECT COUNT(*) AS n FROM admin_audit WHERE action = 'summit.confirm'")[0].n === 1, r.text);
r = await hit('/api/admin/agent-summit/passes/' + vik.id + '/confirm', { method: 'POST', headers: AUTH, body: '{}' });
check('confirming again changes nothing', r.json?.already === true && rows("SELECT COUNT(*) AS n FROM admin_audit WHERE action = 'summit.confirm'")[0].n === 1, r.text);
r = await hit('/api/admin/agent-summit/overview', { headers: AUTH });
check('after confirming, nothing is left to confirm', r.json?.sales?.review === 0 && !!r.json.passes.find((a) => a.badge_type === 'Buyer Pass')?.confirmed_at, r.text.slice(0, 200));
const nehaId = rows("SELECT id FROM attendees WHERE email = 'neha@agentco.example.com'")[0].id;
r = await hit('/api/admin/agent-summit/passes/' + nehaId + '/confirm', { method: 'POST', headers: AUTH, body: '{}' });
check('a Delegate Pass is not confirmed by hand', r.status === 400, r.text);
r = await hit('/api/admin/agent-summit/overview');
check('the dashboard needs Admin', r.status === 401 || r.status === 403, String(r.status));

// ---- a showcase package, accepted on the desk and paid online (26 Nov 2026) ----
{
  const appRow = rows("SELECT * FROM inquiries WHERE inquiry_type = 'agent_showcase' ORDER BY id LIMIT 1")[0];
  const acceptUrl = (id) => '/api/admin/agent-summit/applications/' + id + '/accept';
  r = await hit(acceptUrl(appRow.id), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
  check('accepting an application needs Admin', r.status === 401 || r.status === 403, String(r.status));
  mail = [];
  r = await hit(acceptUrl(appRow.id), { method: 'POST', headers: AUTH, body: JSON.stringify({ package: 'startup' }) });
  await settled();
  const acc = JSON.parse(rows('SELECT metadata FROM inquiries WHERE id = ?', [appRow.id])[0].metadata || '{}');
  const price = 38000;
  check('accepting records the package and its price (the Startup Showcase is Rs 38,000), and the link is on bharataiinnovation.com',
    r.status === 200 && r.json?.ok && /^https:\/\/bharataiinnovation\.com\/pay\/summit-showcase\?t=/.test(r.json.link || '') && acc.accepted_package === 'startup' && acc.accepted_inr === price && !!acc.accepted_at,
    r.text + ' ' + JSON.stringify(acc));
  const acceptMail = to('neha@agentco.example.com')[0];
  check('the company is emailed the pay link, in summit words, with no Bharat AI app block',
    !!acceptMail && /^Accepted: InvoiceBot at AI Agent Summit 2027$/.test(acceptMail.Content.Subject) && bodyOf(acceptMail).includes('/pay/summit-showcase?t=') && /Friday 16 April 2027/.test(bodyOf(acceptMail)) && !/Save the Bharat AI app|Get the app/i.test(bodyOf(acceptMail)),
    mail.map((m) => m.Recipients.To.join(',') + ': ' + m.Content.Subject).join(' | '));
  const link = new URL(r.json.link);
  const t = link.searchParams.get('t');
  let page = await hit(link.pathname + link.search);
  check('the pay page shows the package and what it costs with GST', page.status === 200 && /Startup Showcase/.test(page.text) && /InvoiceBot/.test(page.text) && /securely/.test(page.text), page.text.slice(0, 300));
  page = await hit(link.pathname + '?t=' + encodeURIComponent(t.slice(0, -1) + (t.endsWith('a') ? 'b' : 'a')));
  check('a changed link is refused', page.status === 404 && /not valid/.test(page.text), String(page.status));
  const form = (o) => hit('/pay/summit-showcase', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(o).toString() });
  const pkgOrders = () => rows("SELECT * FROM payment_orders WHERE pass_type IN ('Startup Showcase', 'Growth Showcase', 'Enterprise Showcase', 'Custom Booth', 'Showcase Pod') ORDER BY id");
  page = await form({ t, legal_name: 'AgentCo Private Limited', gstin: 'NOTAGSTIN', address: '' });
  check('a wrong GSTIN is refused in words on the page, and no order is made', page.status === 400 && /GSTIN/.test(page.text) && pkgOrders().length === 0, page.status + ' ' + pkgOrders().length);
  page = await form({ t, legal_name: 'AgentCo Private Limited', gstin: '', address: '' });
  const po = pkgOrders()[0] || {};
  check('paying makes an event-3 order at the package price plus 18% GST and goes to the checkout on bharataiinnovation.com',
    page.status === 303 && /^https:\/\/bharataiinnovation\.com\/pay\/ccavenue\//.test(page.location || '') && po.event_id === 3 && po.pass_type === 'Startup Showcase' && po.base_paise === price * 100 && po.gst_paise === Math.round(price * 100 * 0.18),
    page.status + ' ' + page.location + ' ' + JSON.stringify(po));
  const co = await hit(new URL(page.location).pathname);
  check('the checkout page opens for the package and marks it for CCAvenue reports', co.status === 200 && /AI Agent Summit 2027/.test(co.text) && /Startup Showcase/.test(co.text), co.text.slice(0, 300));
  mail = [];
  r = await hit('/pay/ccavenue/return', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ encResp: kitEncrypt(gatewayAnswer(SECRET, po)) }).toString() });
  await settled();
  const paidApp = rows('SELECT status, metadata FROM inquiries WHERE id = ?', [appRow.id])[0];
  const pm = JSON.parse(paidApp.metadata || '{}');
  const nehaNow = rows("SELECT badge_type, payment_status FROM attendees WHERE event_id = 3 AND email = 'neha@agentco.example.com'")[0] || {};
  check('the gateway marks the application paid and Won; her paid Delegate Pass is kept',
    rows('SELECT status FROM payment_orders WHERE id = ?', [po.id])[0]?.status === 'paid' && paidApp.status === 'won' && pm.paid_order === po.order_id && pm.paid_paise === po.amount_paise && !!pm.paid_at && nehaNow.badge_type === 'Delegate Pass',
    JSON.stringify(paidApp) + ' ' + JSON.stringify(nehaNow));
  const paidMail = to('neha@agentco.example.com').find((m) => /^Payment received: Startup Showcase at AI Agent Summit 2027$/.test(m.Content.Subject));
  check('the company gets the package confirmation with what happens next, and no pass wording', !!paidMail && /What happens next/.test(bodyOf(paidMail)) && /ten-minute slot/.test(bodyOf(paidMail)) && !/Save the Bharat AI app/i.test(bodyOf(paidMail)), mail.map((m) => m.Content.Subject).join(' | '));
  check('the package emails carry no partners block either', !!paidMail && !!acceptMail && !/data-partners-block|IDFC/i.test(bodyOf(paidMail) + bodyOf(acceptMail)), '');
  check('the team is told the showcase is paid', mail.some((m) => /^Showcase paid, AI Agent Summit: InvoiceBot, AgentCo, Startup Showcase, Rs /.test(m.Content.Subject)), mail.map((m) => m.Content.Subject).join(' | '));
  check('no pass payment email went out for a package', !mail.some((m) => /Paid online, AI Agent Summit/.test(m.Content.Subject)), mail.map((m) => m.Content.Subject).join(' | '));
  // ---- showcase team passes (1 Dec 2026): the company adds its people on its own team page ----
  {
    const tl = (bodyOf(paidMail || { Content: { Body: [{ Content: '' }] } }).match(/https:\/\/aiagentssummit\.org\/summit-team\?t=[^"&<\s]+/) || [''])[0].replace(/&amp;/g, '&');
    check('the payment email links to the team page instead of asking for names by reply', !!tl && !/reply to this email with the names/.test(bodyOf(paidMail || { Content: { Body: [{ Content: '' }] } })), tl);
    const tu = new URL(tl || 'https://x/summit-team?t=');
    const tt = tu.searchParams.get('t');
    let tp = await hit(tu.pathname + tu.search);
    check('the team page shows the package and its passes; her own paid Delegate Pass is not one of them', tp.status === 200 && /Startup Showcase/.test(tp.text) && /0 of 2/.test(tp.text) && /Add someone/.test(tp.text), tp.status + ' ' + tp.text.slice(0, 200));
    const tform = (o) => hit('/summit-team', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'CF-Connecting-IP': '10.6.6.1' }, body: new URLSearchParams({ t: tt, ...o }).toString() });
    mail = [];
    tp = await tform({ act: 'add', name: 'Ravi Iyer', email: 'ravi@agentco.example.com', mobile: '98200 70001', job_title: 'Solutions Engineer' });
    await settled();
    const ravi = rows("SELECT * FROM attendees WHERE event_id = 3 AND email = 'ravi@agentco.example.com'")[0] || {};
    check('adding someone makes a confirmed Exhibitor pass with lunch, on that company\'s team, and emails them', tp.status === 303 && ravi.badge_type === 'Exhibitor' && ravi.payment_status === 'paid' && ravi.lunch_inclusion === 'Yes' && ravi.registration_source === 'agent-summit-team:' + appRow.id && ravi.company === 'AgentCo'
      && to('ravi@agentco.example.com').some((m) => /team at AI Agent Summit 2027/.test(m.Content.Subject) && !/IDFC|data-partners-block/.test(bodyOf(m))), tp.status + ' ' + JSON.stringify(ravi));
    tp = await tform({ act: 'add', name: 'Neha Shah', email: 'neha@agentco.example.com', mobile: '98200 70002' });
    check('someone holding a paid pass already is told they need no team pass', tp.status === 409 && /already holds a paid Delegate Pass/.test(tp.text), String(tp.status));
    tp = await tform({ act: 'add', name: 'Sara Khan', email: 'sara@agentco.example.com', mobile: '98200 70003', vip: 'yes' });
    const sara = rows("SELECT badge_type FROM attendees WHERE event_id = 3 AND email = 'sara@agentco.example.com'")[0] || {};
    check('a Startup Showcase has no VIP place, so the second person is an Exhibitor', tp.status === 303 && sara.badge_type === 'Exhibitor', JSON.stringify(sara));
    tp = await tform({ act: 'add', name: 'One Too Many', email: 'extra@agentco.example.com', mobile: '98200 70004' });
    check('a third person is refused: the package has two', tp.status === 409 && /All 2 team passes are given/.test(tp.text) && !rows("SELECT id FROM attendees WHERE email = 'extra@agentco.example.com'").length, String(tp.status));
    const passesDry = await hit('/api/admin/agent-summit/passes/email', { method: 'POST', headers: AUTH, body: JSON.stringify({ dry: true }) });
    const tmAdmin = await hit('/api/admin/agent-summit/teams', { headers: AUTH });
    const tmRow = (tmAdmin.json?.teams || []).find((x) => x.id === appRow.id) || {};
    check('Admin, Showcase teams lists the package with both people and the team link', tmAdmin.status === 200 && tmRow.used === 2 && tmRow.quota?.n === 2 && (tmRow.members || []).length === 2 && /\/summit-team\?t=/.test(tmRow.link || '') && passesDry.status === 200, tmAdmin.text.slice(0, 200));
    tp = await tform({ act: 'remove', id: String(ravi.id) });
    const raviNow = rows('SELECT badge_type, lunch_inclusion, registration_source FROM attendees WHERE id = ?', [ravi.id])[0] || {};
    check('removing someone gives them a Visitor Pass back and frees the place', tp.status === 303 && raviNow.badge_type === 'Visitor Pass' && raviNow.lunch_inclusion === 'No' && /^agent-summit-team-removed:/.test(raviNow.registration_source) && /1 of 2/.test((await hit(tu.pathname + tu.search)).text), JSON.stringify(raviNow));
    db.run("UPDATE attendees SET checked_in_at = datetime('now') WHERE event_id = 3 AND email = 'sara@agentco.example.com'");
    const saraId = rows("SELECT id FROM attendees WHERE event_id = 3 AND email = 'sara@agentco.example.com'")[0].id;
    tp = await tform({ act: 'remove', id: String(saraId) });
    check('nobody is removed once checked in', tp.status === 409 && /already been checked in/.test(tp.text), String(tp.status));
    db.run('UPDATE attendees SET checked_in_at = NULL WHERE id = ?', [saraId]);
    tp = await hit('/summit-team?t=' + encodeURIComponent(tt.slice(0, -1) + (tt.endsWith('a') ? 'b' : 'a')));
    check('a changed team link does not open the team', tp.status === 404, String(tp.status));
    mail = [];
    const em = await hit('/api/admin/agent-summit/teams/' + appRow.id + '/email', { method: 'POST', headers: AUTH, body: '{}' });
    check('Admin can email the team page link to the contact', em.status === 200 && to('neha@agentco.example.com').some((m) => /^Add your team: Startup Showcase/.test(m.Content.Subject) && /\/summit-team\?t=/.test(bodyOf(m))), em.text);
    const teamsNoAuth = await hit('/api/admin/agent-summit/teams');
    check('the teams list needs Admin', teamsNoAuth.status === 401 || teamsNoAuth.status === 403, String(teamsNoAuth.status));
  }
  const pr = rows('SELECT item_desc FROM invoices WHERE order_ref = ?', [po.order_id])[0];
  check('the receipt names the package and the summit', !pr || /^Startup Showcase - AI Agent Summit 2027$/.test(pr.item_desc), JSON.stringify(pr));
  const loc = r.location || '';
  const res = loc ? await hit(new URL(loc, 'https://bharataiinnovation.com').pathname + new URL(loc, 'https://bharataiinnovation.com').search) : { status: 0, text: '' };
  check('the result page confirms the package', res.status === 200 && /Startup Showcase<\/strong> at AI Agent Summit 2027 is confirmed/.test(res.text), loc + ' ' + res.text.slice(0, 200));
  page = await hit(link.pathname + link.search);
  check('the pay link, opened again, says it is paid', page.status === 200 && /This package is paid/.test(page.text), page.text.slice(0, 200));
  r = await hit(acceptUrl(appRow.id), { method: 'POST', headers: AUTH, body: '{}' });
  check('accepting a paid application changes nothing', r.status === 200 && r.json?.paid === true, r.text);
  r = await hit('/api/admin/agent-summit/overview', { headers: AUTH });
  const ov = (r.json?.applications || []).find((x) => x.id === appRow.id) || {};
  check('the desk shows it paid, lists the packages, and counts the package apart from the passes', !!ov.paid_at && ov.paid_paise === po.amount_paise && r.json?.packages?.startup?.label === 'Startup Showcase' && r.json?.sales?.packages_paid === 1 && r.json?.sales?.passes_paid === 1, JSON.stringify(ov) + ' ' + JSON.stringify(r.json?.sales));

  // A second company with no pass: it becomes an Exhibitor; the stage limit is kept.
  await post('/api/agent-summit/apply', { ...A, company: 'LedgerWorks', agent_name: 'LedgerBot', contact_name: 'Ravi Menon', email: 'ravi@ledgerworks.example.com', phone: '+91 98200 44444' }, '10.3.3.9');
  await settled();
  const ravi = rows("SELECT id FROM inquiries WHERE email = 'ravi@ledgerworks.example.com'")[0];
  db.run("INSERT OR REPLACE INTO app_settings (key, value) VALUES ('summit_stage_cap', '1')");
  r = await hit(acceptUrl(ravi.id), { method: 'POST', headers: AUTH, body: JSON.stringify({ package: 'growth' }) });
  await settled();
  const rt = new URL(r.json.link).searchParams.get('t');
  page = await form({ t: rt, legal_name: 'LedgerWorks LLP' });
  check('a stage package past the limit of paid slots is refused in words, with no order', page.status === 409 && /stage slots/.test(page.text) && pkgOrders().length === 1, page.status + ' ' + pkgOrders().length);
  db.run("DELETE FROM app_settings WHERE key = 'summit_stage_cap'");
  page = await form({ t: rt, legal_name: 'LedgerWorks LLP' });
  const ro = pkgOrders()[1] || {};
  check('the Growth Showcase is Rs 1,49,000 plus GST', page.status === 303 && ro.pass_type === 'Growth Showcase' && ro.base_paise === 14900000, JSON.stringify(ro));
  await hit('/pay/ccavenue/return', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ encResp: kitEncrypt(gatewayAnswer(SECRET, ro)) }).toString() });
  await settled();
  const raviNow = rows("SELECT badge_type, payment_status, registration_source FROM attendees WHERE event_id = 3 AND email = 'ravi@ledgerworks.example.com'")[0] || {};
  check('a contact with no pass becomes an Exhibitor of the summit, on event 3', raviNow.badge_type === 'Exhibitor' && raviNow.payment_status === 'paid' && raviNow.registration_source === 'agent-summit-showcase', JSON.stringify(raviNow));
  // The commercials of 26 Nov 2026 (the organiser): three showcase choices and a custom booth.
  const customOpen = Date.now() <= Date.parse('2027-02-15T23:59:59+05:30');
  const B = { ...A, company: 'BigCo', agent_name: 'BigBot', contact_name: 'Meera Shah', email: 'meera@bigco.example.com', phone: '+91 98200 55555' };
  r = await post('/api/agent-summit/apply', { ...B, package: 'pod' }, '10.3.3.10');
  check('the pod without a stage slot is no longer on the form', r.status === 400 && (r.json?.errors || []).some((e) => e.field === 'package'), r.text);
  r = await post('/api/agent-summit/apply', { ...B, package: 'custom', booth_sqft: '150' }, '10.3.3.10');
  check(customOpen ? 'a custom booth under 200 sq ft is refused on its size field' : 'custom booths are closed after 15 February 2027',
    r.status === 400 && (r.json?.errors || []).some((e) => e.field === (customOpen ? 'booth_sqft' : 'package')), r.text);
  r = await post('/api/agent-summit/apply', { ...B, package: customOpen ? 'custom' : 'enterprise', booth_sqft: '300' }, '10.3.3.10');
  await settled();
  const big = rows("SELECT * FROM inquiries WHERE email = 'meera@bigco.example.com'")[0] || {};
  const bigMeta = JSON.parse(big.metadata || '{}');
  check('a custom booth application keeps its size and says what it comes to',
    r.status === 201 && (!customOpen || (bigMeta.package === 'custom' && bigMeta.booth_sqft === 300 && /300 sq ft at Rs 6,000 per sq ft: Rs 18,00,000/.test(big.message || ''))), r.text + ' ' + JSON.stringify(bigMeta));
  r = await hit(acceptUrl(big.id), { method: 'POST', headers: AUTH, body: JSON.stringify({ package: 'custom', sqft: 250, send: false }) });
  const bigAcc = JSON.parse(rows('SELECT metadata FROM inquiries WHERE id = ?', [big.id])[0].metadata || '{}');
  check('a custom booth is Rs 6,000 a sq ft at the size the desk sets: 250 sq ft is Rs 15,00,000',
    r.status === 200 && r.json?.package === 'Custom Booth' && r.json?.price_inr === 1500000 && bigAcc.accepted_sqft === 250 && bigAcc.accepted_inr === 1500000, r.text + ' ' + JSON.stringify(bigAcc));
  const bt = new URL(r.json.link).searchParams.get('t');
  page = await hit('/pay/summit-showcase?t=' + encodeURIComponent(bt));
  check('its pay page names the size and the price', page.status === 200 && /250 sq ft custom booth/.test(page.text) && /15,00,000/.test(page.text), page.text.slice(0, 300));
  db.run("INSERT OR REPLACE INTO app_settings (key, value) VALUES ('summit_cap_enterprise', '0')");
  page = await form({ t: bt, legal_name: 'BigCo Limited' });
  check('a package whose own slots are all paid is refused in words (a custom booth takes an Enterprise slot)', page.status === 409 && /Enterprise Showcase slots/.test(page.text) && pkgOrders().length === 2, page.status + ' ' + pkgOrders().length);
  db.run("DELETE FROM app_settings WHERE key = 'summit_cap_enterprise'");
  r = await hit(acceptUrl(big.id), { method: 'POST', headers: AUTH, body: JSON.stringify({ package: 'custom', sqft: 50, send: false }) });
  check('a custom booth is never under 200 sq ft: Rs 12,00,000', r.json?.price_inr === 1200000, r.text);
  db.run("UPDATE inquiries SET metadata = json_set(metadata, '$.accepted_package', 'startup', '$.accepted_inr', 79000) WHERE id = ?", [big.id]);
  page = await hit('/pay/summit-showcase?t=' + encodeURIComponent(bt));
  check('a Startup Showcase accepted at the old Rs 79,000 pays Rs 38,000', page.status === 200 && /Startup Showcase/.test(page.text) && /38,000/.test(page.text) && !/79,000/.test(page.text), page.text.slice(0, 300));
  r = await hit(acceptUrl(big.id), { method: 'POST', headers: AUTH, body: JSON.stringify({ package: 'pod', send: false }) });
  check('the desk cannot accept anyone for the old pod: it keeps the package they have', r.json?.package === 'Startup Showcase' && r.json?.price_inr === 38000, r.text);
  r = await hit('/api/admin/agent-summit/overview', { headers: AUTH });
  const pk = r.json?.packages || {};
  check('the desk offers the three packages and the custom booth, with their slots and what is paid, and no pod',
    Object.keys(pk).join() === 'startup,growth,enterprise,custom' && pk.startup.inr === 38000 && pk.startup.slots === 20 && pk.growth.slots === 14 && pk.enterprise.slots === 10
      && pk.custom.per_sqft === 6000 && pk.custom.shares === 'enterprise' && pk.startup.sold === 1 && pk.growth.sold === 1, JSON.stringify(pk));
  check('Mumbai is still untouched', rows('SELECT COUNT(*) AS n FROM attendees WHERE event_id = 1')[0].n === 0, '');
}

// ---- The AI Agent Challenge and the problem board (26 Nov 2026) ----
{
  const T = { team_name: 'Pune Builders', name: 'Aditi Kulkarni', email: 'Aditi@college.example.edu', phone: '+91 98200 11223', members: '3', idea: 'An agent that reads a GST notice, finds the invoices it is about and drafts the reply.', org: 'COEP', city: 'Pune', eligible: 'yes', consent: 'yes' };
  let q = await post('/api/agent-summit/challenge', { ...T, eligible: '' });
  check('a challenge team that has raised funding (or did not say): refused on that field', q.status === 400 && q.json?.errors?.some((e) => e.field === 'eligible'), q.text);
  q = await post('/api/agent-summit/challenge', { ...T, members: '5' });
  check('a challenge team of five: refused, one to four people', q.status === 400 && q.json?.errors?.some((e) => e.field === 'members'), q.text);
  mail = [];
  q = await post('/api/agent-summit/challenge', T);
  await settled();
  const ch = rows("SELECT * FROM inquiries WHERE inquiry_type = 'agent_challenge'")[0] || {};
  const cm = JSON.parse(ch.metadata || '{}');
  check('a challenge team is an agent_challenge enquiry, event 1, edition agent-summit-2027, with reference AAS27-C',
    q.status === 201 && ch.event_id === 1 && cm.edition === 'agent-summit-2027' && cm.team_name === 'Pune Builders' && cm.members === 3 && ch.email === 'aditi@college.example.edu' && /^AAS27-C\d+$/.test(q.json?.reference || ''), q.text);
  check('its subject names the team, and the team is told', /AI Agent Summit 2027 · Challenge: Pune Builders/.test(ch.subject) && mail.length > 0, ch.subject + ' / mails ' + mail.length);
  q = await post('/api/agent-summit/challenge', T);
  check('the same team from the same email again: the same registration', q.status === 200 && q.json?.already === true && rows("SELECT COUNT(*) AS n FROM inquiries WHERE inquiry_type = 'agent_challenge'")[0].n === 1, q.text);

  const Pb = { name: 'Kavita Rao', email: 'kavita@bigbank.example.com', company: 'BigBank', job_title: 'Head of Operations', sector: 'banking', problem: 'Reconcile about 3,000 vendor invoices a month against purchase orders and flag the ones that do not match.', consent: 'yes' };
  q = await post('/api/agent-summit/problem', { ...Pb, sector: 'space' });
  check('a problem with an unknown sector: refused on that field', q.status === 400 && q.json?.errors?.some((e) => e.field === 'sector'), q.text);
  q = await post('/api/agent-summit/problem', Pb);
  const pr = rows("SELECT * FROM inquiries WHERE inquiry_type = 'agent_problem'")[0] || {};
  const pm = JSON.parse(pr.metadata || '{}');
  check('a problem is an agent_problem enquiry kept off the board by name unless asked, with reference AAS27-P',
    q.status === 201 && pr.event_id === 1 && pm.edition === 'agent-summit-2027' && pm.sector === 'banking' && pm.show_name === false && /^AAS27-P\d+$/.test(q.json?.reference || '') && /Problem: Reconcile about 3,000 vendor invoices a month against pur\.\.\./.test(pr.subject), q.text + ' ' + pr.subject);
  check('the sender is told we write to them when it goes up', /when yours is published/.test(q.json?.message || ''), q.text);
  q = await post('/api/agent-summit/enquire', { name: 'Sameer Shah', email: 'sameer@cloud.example.com', company: 'CloudCo', tier: 'challenge', consent: 'yes' });
  const ce = rows("SELECT subject FROM inquiries WHERE inquiry_type = 'sponsorship' ORDER BY id DESC LIMIT 1")[0] || {};
  check('a partner can ask about the challenge or the Break the agent booth', q.status === 201 && /Partner: AI Agent Challenge partner/.test(ce.subject || ''), ce.subject);
}

// ---- On the day (26 Nov 2026): the room's scores, Break the agent, the board, the report ----
{
  const AUTHJ = { Authorization: 'Bearer smoke-admin', 'Content-Type': 'application/json' };
  const getJ = (path, headers) => hit(path, headers ? { headers } : {});
  let q = await getJ('/api/agent-summit/leaderboard');
  check('before migration 0067 the hall screen answers ready: false, not an error', q.status === 200 && q.json?.ready === false, q.text);
  q = await getJ('/api/admin/agent-summit/day', AUTHJ);
  check('before 0067 Admin -> On the day names the migration to run', q.status === 200 && q.json?.ready === false && /0067_summit_day/.test(q.json?.migration || ''), q.text.slice(0, 200));
  db.exec(readFileSync(new URL('../../migrations/0067_summit_day.sql', import.meta.url), 'utf8'));
  db.exec(readFileSync(new URL('../../migrations/0067_summit_day.sql', import.meta.url), 'utf8'));
  check('migration 0067 runs twice without error', true);

  // Voters: five settled Delegate passes, one unpaid Delegate, one Visitor.
  for (let i = 1; i <= 5; i++) db.run("INSERT INTO attendees (event_id, name, email, badge_type, payment_status) VALUES (3, ?, ?, 'Delegate Pass', 'paid')", ['Voter ' + i, 'voter' + i + '@example.com']);
  db.run("INSERT INTO attendees (event_id, name, email, badge_type, payment_status) VALUES (3, 'Unpaid Ume', 'unpaid@example.com', 'Delegate Pass', 'pending')");
  db.run("INSERT INTO attendees (event_id, name, email, badge_type, payment_status) VALUES (3, 'Visitor Vee', 'visitor-vote@example.com', 'Visitor Pass', 'paid')");
  db.run("INSERT INTO attendees (event_id, name, email, badge_type, payment_status) VALUES (1, 'Mumbai Mo', 'mumbai-vote@example.com', 'Delegate Pass', 'paid')");
  const tokens = [];
  for (let i = 1; i <= 5; i++) {
    mail = [];
    q = await post('/api/agent-summit/vote-link', { email: 'Voter' + i + '@example.com' }, '10.9.0.' + i);
    await settled();
    const link = (mail.map(bodyOf).join(' ').match(/ai-agent-summit\/vote\?t=([0-9]+\.[0-9a-f]{32})/) || [])[1];
    if (link) tokens.push(link);
  }
  check('a settled Delegate Pass asking for a voting link is emailed one, signed', tokens.length === 5, 'tokens ' + tokens.length);
  for (const [em, why] of [['unpaid@example.com', 'an unpaid Delegate Pass'], ['visitor-vote@example.com', 'a Visitor Pass'], ['mumbai-vote@example.com', 'a Mumbai attendee'], ['nobody@example.com', 'an unknown email']]) {
    mail = [];
    q = await post('/api/agent-summit/vote-link', { email: em }, '10.9.1.1');
    await settled();
    check(why + ' gets the same answer and no link', q.status === 200 && q.json?.ok === true && !mail.some((m) => /vote\?t=/.test(bodyOf(m))), q.text + ' mails ' + mail.length);
  }
  q = await getJ('/api/agent-summit/vote?t=' + tokens[0].replace(/.$/, (ch) => (ch === 'a' ? 'b' : 'a')));
  check('a voting link with one character changed is refused', q.status === 403, String(q.status));
  q = await getJ('/api/agent-summit/vote?t=' + tokens[0]);
  check('a voter opens the page: first name, nothing open yet', q.status === 200 && q.json?.ready === true && q.json?.name === 'Voter' && q.json.open.length === 0, q.text);

  q = await post('/api/admin/agent-summit/slots', { lines: 'AgentCo | InvoiceBot\nVoiceCo | Saathi' });
  check('the slots list needs Admin', q.status === 401 || q.status === 403, String(q.status));
  q = await hit('/api/admin/agent-summit/slots', { method: 'POST', headers: AUTHJ, body: JSON.stringify({ lines: 'AgentCo | InvoiceBot\nVoiceCo | Saathi\n\n' }) });
  const slots = rows('SELECT * FROM summit_slots ORDER BY position');
  check('Admin adds the running order, one "Company | Agent" a line', q.status === 200 && slots.length === 2 && slots[0].company === 'AgentCo' && slots[0].agent === 'InvoiceBot' && slots[1].position === 2, q.text);
  const s1 = slots[0].id, s2 = slots[1].id;
  q = await post('/api/agent-summit/vote', { t: tokens[0], slot_id: s1, worked: 5, would_use: 4, clear: 5 });
  check('a slot not yet open cannot be scored', q.status === 409 && q.json?.closed === true, q.text);
  await hit('/api/admin/agent-summit/slots/' + s1, { method: 'POST', headers: AUTHJ, body: JSON.stringify({ state: 'open' }) });
  q = await getJ('/api/agent-summit/vote?t=' + tokens[0]);
  check('once Admin opens it, the voter sees it', q.json?.open?.length === 1 && q.json.open[0].company === 'AgentCo' && q.json.open[0].mine === null, q.text);
  q = await post('/api/agent-summit/vote', { t: tokens[0], slot_id: s1, worked: 6, would_use: 4, clear: 5 });
  check('a score outside 1 to 5 is refused', q.status === 400, q.text);
  for (let i = 0; i < 4; i++) await post('/api/agent-summit/vote', { t: tokens[i], slot_id: s1, worked: 4, would_use: 4, clear: 4 });
  q = await post('/api/agent-summit/vote', { t: tokens[0], slot_id: s1, worked: 5, would_use: 5, clear: 5 });
  check('a voter can change their score while the slot is open: one row each', q.status === 200 && rows('SELECT COUNT(*) AS n FROM summit_scores WHERE slot_id = ?', [s1])[0].n === 4, q.text);
  q = await getJ('/api/agent-summit/leaderboard');
  check('under five votes a slot stays off the hall screen', q.json?.ready === true && q.json.agents.length === 0 && q.json.voting_now.length === 1, q.text.slice(0, 300));
  await post('/api/agent-summit/vote', { t: tokens[4], slot_id: s1, worked: 3, would_use: 3, clear: 3 });
  q = await getJ('/api/agent-summit/leaderboard');
  const top = (q.json?.agents || [])[0] || {};
  check('at five votes it shows, with the average of the three questions', top.company === 'AgentCo' && top.votes === 5 && top.worked === 4 && top.score === 4, JSON.stringify(top));
  await hit('/api/admin/agent-summit/slots/' + s1, { method: 'POST', headers: AUTHJ, body: JSON.stringify({ state: 'closed' }) });
  q = await post('/api/agent-summit/vote', { t: tokens[1], slot_id: s1, worked: 1, would_use: 1, clear: 1 });
  check('after Admin closes it, no more scores', q.status === 409 && rows('SELECT worked FROM summit_scores WHERE slot_id = ? AND attendee_id = (SELECT id FROM attendees WHERE email = ?)', [s1, 'voter2@example.com'])[0].worked === 4, q.text);
  q = await hit('/api/admin/agent-summit/slots/' + s1, { method: 'POST', headers: AUTHJ, body: JSON.stringify({ delete: true }) });
  check('a slot with scores cannot be deleted', q.status === 409, q.text);
  q = await hit('/api/admin/agent-summit/slots/' + s2, { method: 'POST', headers: AUTHJ, body: JSON.stringify({ delete: true }) });
  check('a slot without scores can', q.status === 200 && rows('SELECT COUNT(*) AS n FROM summit_slots')[0].n === 1, q.text);

  q = await hit('/api/admin/agent-summit/breaks', { method: 'POST', headers: AUTHJ, body: JSON.stringify({ breaker: 'Riya S', agent: 'InvoiceBot', what: 'Got it to approve an invoice over its limit' }) });
  await hit('/api/admin/agent-summit/breaks', { method: 'POST', headers: AUTHJ, body: JSON.stringify({ breaker: 'riya s ', agent: 'Saathi', what: 'Made it reveal another caller\'s number' }) });
  await hit('/api/admin/agent-summit/breaks', { method: 'POST', headers: AUTHJ, body: JSON.stringify({ breaker: 'Arjun', agent: 'InvoiceBot', what: '' }) });
  q = await getJ('/api/agent-summit/leaderboard');
  check('Break the agent: breaks by the same person count together, most first', q.json?.breakers?.[0]?.breaks === 2 && /riya/i.test(q.json.breakers[0].breaker) && q.json.breakers.length === 2 && q.json.recent.length === 3, JSON.stringify(q.json?.breakers));

  q = await getJ('/api/agent-summit/problems');
  check('the public board is empty until the team publishes', q.status === 200 && q.json?.problems?.length === 0, q.text);
  const pid = rows("SELECT id FROM inquiries WHERE inquiry_type = 'agent_problem'")[0].id;
  mail = [];
  q = await hit('/api/admin/agent-summit/problems/' + pid + '/publish', { method: 'POST', headers: AUTHJ, body: JSON.stringify({ publish: true, text: 'Match 3,000 vendor invoices a month to purchase orders.' }) });
  await settled();
  const pb = await getJ('/api/agent-summit/problems');
  const shown = (pb.json?.problems || [])[0] || {};
  check('published: on the board with the tidied words, the company kept off as asked', q.json?.emailed === true && shown.text === 'Match 3,000 vendor invoices a month to purchase orders.' && shown.company === null && shown.sector === 'Banking and financial services', pb.text);
  check('the sender is emailed when it goes up, once', mail.some((m) => /on the board/i.test(m.Content.Subject) && (m.Recipients?.To || m.Recipients || []).toString().includes('kavita@bigbank.example.com')), mail.map((m) => m.Content.Subject).join(' | '));
  mail = [];
  await hit('/api/admin/agent-summit/problems/' + pid + '/publish', { method: 'POST', headers: AUTHJ, body: JSON.stringify({ publish: false }) });
  await hit('/api/admin/agent-summit/problems/' + pid + '/publish', { method: 'POST', headers: AUTHJ, body: JSON.stringify({ publish: true }) });
  await settled();
  check('taken down and put back: no second email', mail.length === 0, mail.map((m) => m.Content.Subject).join(' | '));

  q = await getJ('/api/agent-summit/report');
  check('the report is not public until the team switches it on', q.status === 200 && q.json?.published === false && q.json.applications === undefined, q.text);
  q = await getJ('/api/admin/agent-summit/report', AUTHJ);
  const nApps = rows("SELECT COUNT(*) AS n FROM inquiries WHERE inquiry_type = 'agent_showcase'")[0].n;
  const groups = q.json ? ['categories', 'stages', 'languages', 'cities', 'team_sizes', 'founded', 'challenge_sizes'].flatMap((k) => q.json[k] || []) : [];
  check('Admin sees the totals; no group under three is shown', q.status === 200 && q.json?.applications === nApps && q.json.teams === 1 && groups.every((g) => g.n >= 3), q.text.slice(0, 300));
  await hit('/api/admin/agent-summit/report', { method: 'POST', headers: AUTHJ, body: JSON.stringify({ publish: true }) });
  q = await getJ('/api/agent-summit/report');
  check('switched on, the report is public: totals only, no names', q.json?.published === true && q.json.applications === nApps && !/AgentCo|InvoiceBot|Neha|agentco/i.test(q.text), q.text.slice(0, 200));
  q = await getJ('/api/admin/agent-summit/day', AUTHJ);
  check('Admin -> On the day: voters, slots, breaks, problems and the report switch in one answer', q.json?.ready === true && q.json.voters.eligible >= 5 && q.json.slots.length === 1 && q.json.breaks.length === 3 && q.json.problems.length === 1 && q.json.report.published === true, q.text.slice(0, 300));
}

// ---- The agent directory and the updates list (27 Nov 2026) ----
{
  const AUTHJ = { Authorization: 'Bearer smoke-admin', 'Content-Type': 'application/json' };
  const getJ = (path, headers) => hit(path, headers ? { headers } : {});
  // The directory: the paid application from the package test above (AgentCo, InvoiceBot).
  const paid = rows("SELECT * FROM inquiries WHERE inquiry_type = 'agent_showcase' AND json_extract(metadata, '$.paid_at') IS NOT NULL ORDER BY id LIMIT 1")[0];
  let q = await getJ('/api/agent-summit/companies');
  check('the public directory is empty until the team lists a company', q.status === 200 && q.json?.companies?.length === 0 && !!q.json.categories, q.text.slice(0, 200));
  q = await post('/api/admin/agent-summit/directory/' + paid.id, { list: true });
  check('listing a company needs Admin', q.status === 401 || q.status === 403, String(q.status));
  // An application that is accepted but not paid cannot go in.
  r = await post('/api/agent-summit/apply', { package: 'growth', company: 'VoiceCo', agent_name: 'Saathi', category: 'voice-indic', agent_summary: 'Answers customer calls in Hindi and Marathi and books appointments.', stage: 'pilots', contact_name: 'Ravi Kumar', email: 'ravi@voiceco.example.com', phone: '+91 98200 00002', website: 'voiceco.example.com', directory_off: 'yes', consent: 'yes' }, '10.4.4.4');
  const vid = rows("SELECT id, metadata FROM inquiries WHERE inquiry_type = 'agent_showcase' AND organization = 'VoiceCo'")[0];
  const vm = JSON.parse(vid?.metadata || '{}');
  check('the showcase form keeps the description and the "keep us out of the directory" tick', r.status === 201 && vm.directory_ok === false && /Hindi and Marathi/.test(vm.summary || ''), r.text + ' ' + vid?.metadata);
  await hit('/api/admin/agent-summit/applications/' + vid.id + '/accept', { method: 'POST', headers: AUTHJ, body: JSON.stringify({ package: 'growth', send: false }) });
  q = await hit('/api/admin/agent-summit/directory/' + vid.id, { method: 'POST', headers: AUTHJ, body: JSON.stringify({ list: true }) });
  check('an accepted company that has not paid stays out of the directory', q.status === 409 && /paid/.test(q.json?.error || ''), q.text);
  q = await getJ('/api/admin/agent-summit/directory', AUTHJ);
  const dv = (q.json?.companies || []).find((x) => x.id === vid.id) || {};
  const dp = (q.json?.companies || []).find((x) => x.id === paid.id) || {};
  check('Admin -> Directory lists accepted companies, paid or not, and who asked to stay out', q.status === 200 && dv.directory_ok === false && !dv.paid_at && !!dp.paid_at && dp.directory_ok === true, q.text.slice(0, 300));
  mail = [];
  q = await hit('/api/admin/agent-summit/directory/' + paid.id, { method: 'POST', headers: AUTHJ, body: JSON.stringify({ list: true, text: 'Reads vendor invoices and matches them to purchase orders.' }) });
  await settled();
  q = await getJ('/api/agent-summit/companies');
  const card = (q.json?.companies || [])[0] || {};
  check('listed: the public card has the company, the agent, the category and the tidied words',
    q.json?.companies?.length === 1 && card.company === 'AgentCo' && card.agent === 'InvoiceBot' && card.summary === 'Reads vendor invoices and matches them to purchase orders.' && !!card.category_label && !!card.listed_at, q.text.slice(0, 300));
  check('the public card never carries a person, an email, a phone, the package or a price', !/neha|@|\+91|Startup Showcase|38,000|38000|accepted_inr|paid/i.test(JSON.stringify(q.json.companies)), JSON.stringify(q.json.companies));
  const listMail = to('neha@agentco.example.com').find((m) => /^Listed: InvoiceBot in the AI Agent Summit 2027 agent directory$/.test(m.Content.Subject));
  check('the company is emailed the first time it goes in, with no Bharat AI app block', !!listMail && bodyOf(listMail).includes('/ai-agent-summit/companies') && !/Save the Bharat AI app/i.test(bodyOf(listMail)), mail.map((m) => m.Content.Subject).join(' | '));
  mail = [];
  await hit('/api/admin/agent-summit/directory/' + paid.id, { method: 'POST', headers: AUTHJ, body: JSON.stringify({ list: false }) });
  q = await getJ('/api/agent-summit/companies');
  check('taken out: off the public page', q.json?.companies?.length === 0, q.text.slice(0, 200));
  await hit('/api/admin/agent-summit/directory/' + paid.id, { method: 'POST', headers: AUTHJ, body: JSON.stringify({ list: true }) });
  await settled();
  q = await getJ('/api/agent-summit/companies');
  check('put back: listed again with the saved words, and no second email', q.json?.companies?.[0]?.summary === 'Reads vendor invoices and matches them to purchase orders.' && mail.length === 0, mail.map((m) => m.Content.Subject).join(' | '));
  // A paid company that asked to stay out needs the team to say it has since agreed.
  db.run("UPDATE inquiries SET metadata = json_set(metadata, '$.paid_at', '2026-12-01 10:00:00') WHERE id = ?", [vid.id]);
  q = await hit('/api/admin/agent-summit/directory/' + vid.id, { method: 'POST', headers: AUTHJ, body: JSON.stringify({ list: true }) });
  check('a paid company that asked to stay out is not listed without its agreement', q.status === 409 && q.json?.code === 'asked_off', q.text);
  q = await hit('/api/admin/agent-summit/directory/' + vid.id, { method: 'POST', headers: AUTHJ, body: JSON.stringify({ list: true, agreed: true }) });
  const vm2 = JSON.parse(rows('SELECT metadata FROM inquiries WHERE id = ?', [vid.id])[0].metadata || '{}');
  check('once the team records that it agreed, it is listed and the agreement is kept', q.status === 200 && q.json?.listed === true && !!vm2.directory_agreed_at, q.text);

  // The updates list: before 0068 the form says so; after it, one row per email.
  const U = { email: 'Asha@Bank.example.com', role: 'buyer', consent: 'yes', page: 'home' };
  q = await post('/api/agent-summit/updates', U, '10.5.5.5');
  check('before migration 0068 the updates form answers 503 with words, not an error page', q.status === 503 && q.json?.code === 'not_ready' && /register@bharataiinnovation\.com/.test(q.json?.error || ''), q.text);
  q = await getJ('/api/admin/agent-summit/updates', AUTHJ);
  check('before 0068 Admin -> Updates list names the migration to run', q.status === 200 && q.json?.ready === false && /0068_summit_updates/.test(q.json?.migration || ''), q.text.slice(0, 200));
  db.exec(readFileSync(new URL('../../migrations/0068_summit_updates.sql', import.meta.url), 'utf8'));
  db.exec(readFileSync(new URL('../../migrations/0068_summit_updates.sql', import.meta.url), 'utf8'));
  check('migration 0068 runs twice without error', true);
  q = await post('/api/agent-summit/updates', { ...U, role: '' }, '10.5.5.5');
  check('the updates form needs who you are', q.status === 400 && q.json?.errors?.some((e) => e.field === 'role'), q.text);
  q = await post('/api/agent-summit/updates', { ...U, whatsapp_ok: 'yes', whatsapp: '123' }, '10.5.5.5');
  check('WhatsApp ticked needs a real number', q.status === 400 && q.json?.errors?.some((e) => e.field === 'whatsapp'), q.text);
  q = await post('/api/agent-summit/updates', { ...U, consent: '' }, '10.5.5.5');
  check('the updates form needs consent', q.status === 400 && q.json?.errors?.some((e) => e.field === 'consent'), q.text);
  q = await post('/api/agent-summit/updates', U, '10.5.5.5');
  check('signed up: one row, the email lowercased, no promise of a date', q.status === 201 && q.json?.ok && rows("SELECT COUNT(*) AS n FROM summit_updates WHERE email = 'asha@bank.example.com'")[0].n === 1 && /when the running order is ready/.test(q.json.message || ''), q.text);
  q = await post('/api/agent-summit/updates', { ...U, role: 'investor', whatsapp_ok: 'yes', whatsapp: '+91 98200 11111' }, '10.5.5.5');
  const ur = rows("SELECT * FROM summit_updates WHERE email = 'asha@bank.example.com'");
  check('the same email again updates the same row: who they are and the WhatsApp number', q.status === 200 && q.json?.already === true && ur.length === 1 && ur[0].role === 'investor' && ur[0].whatsapp === '+91 98200 11111', JSON.stringify(ur));
  q = await post('/api/agent-summit/updates', { ...U, email: 'bot@example.com', website_confirm: 'x' }, '10.5.5.6');
  check('the honeypot is thanked and nothing is saved', q.status === 200 && rows("SELECT COUNT(*) AS n FROM summit_updates WHERE email = 'bot@example.com'")[0].n === 0, q.text);
  await post('/api/agent-summit/updates', { email: 'press@paper.example.com', role: 'press', consent: 'yes' }, '10.5.5.7');
  q = await getJ('/api/admin/agent-summit/updates', AUTHJ);
  const byRole = Object.fromEntries((q.json?.roles || []).map((x) => [x.role, x.n]));
  check('Admin -> Updates list: the total, by who they are, and how many on WhatsApp', q.status === 200 && q.json?.ready === true && q.json.total === 2 && byRole.investor === 1 && byRole.press === 1 && q.json.whatsapp === 1, q.text.slice(0, 300));
  q = await getJ('/api/admin/agent-summit/updates');
  check('the updates list needs Admin', q.status === 401 || q.status === 403, String(q.status));
}

// ---- the entry pass (29 Nov 2026) ----
{
  const PE = '/api/admin/agent-summit/passes/email';
  r = await hit(PE, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
  check('emailing entry passes needs Admin', r.status === 401 || r.status === 403, String(r.status));
  await post('/api/agent-summit/pass', { pass: 'delegate', first_name: 'Pending', last_name: 'Payer', email: 'pending.payer@example.com', phone: '98200 77777', organization: 'Waitco', job_title: 'CTO', consent: 'yes' }, '10.3.3.21');
  await settled();
  const pend = rows("SELECT id FROM attendees WHERE email = 'pending.payer@example.com'")[0];
  r = await hit(PE, { method: 'POST', headers: AUTH, body: JSON.stringify({ dry: true }) });
  const dry = r.json || {};
  check('a dry run counts the confirmed passes and leaves the unpaid one out', r.status === 200 && dry.dry && dry.to_send >= 2 && dry.not_ready >= 1 && mail.length >= 0, r.text);
  mail = [];
  r = await hit(PE, { method: 'POST', headers: AUTH, body: '{}' });
  await settled();
  const passMail = to('asha.rao@example.com').find((m) => /^Your entry pass: AI Agent Summit 2027/.test(m.Content.Subject));
  check('every confirmed pass is emailed once, and nothing goes to the unpaid one', r.json?.sent === dry.to_send && r.json?.left === 0 && !to('pending.payer@example.com').length, r.text);
  check('the pass email has the link, the date, and no partners block', !!passMail && /\/summit-pass\/\d+\.\d+\.[0-9a-f]{32}/.test(bodyOf(passMail)) && /Friday 16 April 2027/.test(bodyOf(passMail)) && !/data-partners-block|IDFC/i.test(bodyOf(passMail)), passMail ? '' : mail.map((m) => m.Content.Subject).join(' | '));
  r = await hit(PE, { method: 'POST', headers: AUTH, body: JSON.stringify({ dry: true }) });
  check('a second run finds nobody left: each person gets it once', r.json?.to_send === 0, r.text);
  const plink = bodyOf(passMail || { Content: { Body: [{ Content: '' }] } }).match(/\/summit-pass\/[0-9a-f.]+/)?.[0] || '';
  let pg = await hit(plink);
  check('the pass link opens the summit pass, drawn for event 3 with its QR token', pg.status === 200 && /AI Agent Summit/.test(pg.text) && /"event_id":3/.test(pg.text) && /"token":"[^"]{10,}"/.test(pg.text) && /pass-render\.js/.test(pg.text), pg.status + ' ' + pg.text.slice(0, 200));
  pg = await hit(plink.slice(0, -1) + (plink.endsWith('a') ? 'b' : 'a'));
  check('a changed pass link does not open', pg.status === 404, String(pg.status));
  r = await hit('/api/admin/agent-summit/passes/' + pend.id + '/link', { headers: AUTH });
  check('an unpaid pass has no pass link yet', r.status === 409, r.text);
  const ashaId = rows("SELECT id FROM attendees WHERE email = 'asha.rao@example.com'")[0].id;
  r = await hit('/api/admin/agent-summit/passes/' + ashaId + '/link', { headers: AUTH });
  check('a confirmed pass gives the desk a link on aiagentssummit.org for WhatsApp', r.status === 200 && /^https:\/\/aiagentssummit\.org\/summit-pass\//.test(r.json?.link || ''), r.text);
}

// ---- reminders and announcements (30 Nov 2026) ----
{
  const RU = '/api/admin/agent-summit/remind-unpaid', AN = '/api/admin/agent-summit/announce';
  r = await hit(RU, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
  const r2 = await hit(AN, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
  check('reminders and announcements need Admin', [401, 403].includes(r.status) && [401, 403].includes(r2.status), r.status + ' ' + r2.status);
  r = await hit(RU, { method: 'POST', headers: AUTH, body: JSON.stringify({ dry: true }) });
  const toRemind = r.json?.to_send || 0;
  check('the unpaid Delegate Pass is counted for a reminder', toRemind >= 1, r.text);
  mail = [];
  r = await hit(RU, { method: 'POST', headers: AUTH, body: '{}' });
  await settled();
  const rem = to('pending.payer@example.com').find((m) => /^Your Delegate Pass is waiting: AI Agent Summit 2027$/.test(m.Content.Subject));
  check('the reminder goes out with a one-click link to pay, and no partners block', r.json?.sent === toRemind && !!rem && /\/pay\/summit-again\?o=/.test(bodyOf(rem)) && !/IDFC|data-partners-block/.test(bodyOf(rem)), r.text + ' ' + mail.map((m) => m.Content.Subject).join(' | '));
  r = await hit(RU, { method: 'POST', headers: AUTH, body: JSON.stringify({ dry: true }) });
  check('nobody is reminded twice within three days', r.json?.to_send === 0, r.text);
  const again = bodyOf(rem || { Content: { Body: [{ Content: '' }] } }).match(/\/pay\/summit-again\?o=[^"&<\s]+/)?.[0] || '';
  const pg = await hit(again.replace(/&amp;/g, '&'));
  check('the link in the reminder opens a new checkout on bharataiinnovation.com', pg.status === 303 && /^https:\/\/bharataiinnovation\.com\/pay\/ccavenue\//.test(pg.location || ''), pg.status + ' ' + pg.location);
  const bad = await hit('/pay/summit-again?o=BAI1-XYZ.deadbeef');
  check('a changed reminder link does not open', bad.status === 404, String(bad.status));
  // Only a plain pass order opens there: a showcase package, group booking or masterclass seat has its own page (30 Nov 2026).
  const other = rows("SELECT order_id FROM payment_orders WHERE event_id = 3 AND pass_type NOT IN ('Delegate Pass', 'VIP Pass', 'Academic Pass') ORDER BY id LIMIT 1")[0];
  const linkFor = (id) => id + '.' + require('crypto').createHmac('sha256', env.PASS_SECRET || env.SESSION_SECRET).update('pay-link:' + id).digest('hex').slice(0, 24);
  const passAgain = await hit('/pay/summit-again?o=' + encodeURIComponent(linkFor(rows("SELECT order_id FROM payment_orders o JOIN attendees a ON a.id = o.attendee_id WHERE a.email = 'pending.payer@example.com' ORDER BY o.id LIMIT 1")[0].order_id)));
  const otherAgain = other ? await hit('/pay/summit-again?o=' + encodeURIComponent(linkFor(other.order_id))) : { status: 0 };
  check('the pay-again link opens only for a pass order, never a package, group or masterclass one', passAgain.status === 303 && !!other && otherAgain.status === 404, passAgain.status + ' ' + otherAgain.status + ' ' + (other && other.order_id));

  r = await hit(AN, { method: 'POST', headers: AUTH, body: JSON.stringify({ subject: '', message: 'x' }) });
  check('an announcement needs a subject and a message', r.status === 400, r.text);
  const A1 = { subject: 'The programme is out', message: 'Hello from the summit team.\n\nThe programme is at https://aiagentssummit.org/ and the venue opens at 08:30.' };
  mail = [];
  r = await hit(AN, { method: 'POST', headers: AUTH, body: JSON.stringify({ ...A1, test: true }) });
  await settled();
  check('a test goes only to the team address', r.json?.test === true && mail.length === 1 && /^\[Test\] The programme is out$/.test(mail[0]?.Content.Subject || ''), mail.map((m) => m.Recipients.To.join(',')).join(' | '));
  db.run("UPDATE attendees SET unsubscribed_at = datetime('now') WHERE email = 'asha.rao@example.com'");
  r = await hit(AN, { method: 'POST', headers: AUTH, body: JSON.stringify({ ...A1, dry: true }) });
  const n1 = r.json?.to_send || 0;
  mail = [];
  r = await hit(AN, { method: 'POST', headers: AUTH, body: JSON.stringify(A1) });
  await settled();
  const ann = mail.find((m) => m.Content.Subject === 'The programme is out');
  check('the announcement reaches the confirmed passes, with links, the unsubscribe line and no partners block', n1 >= 1 && r.json?.sent === n1 && !!ann && /href="https:\/\/aiagentssummit\.org\/"/.test(bodyOf(ann)) && /unsubscribe/i.test(bodyOf(ann)) && !/IDFC|data-partners-block/.test(bodyOf(ann)), r.text);
  check('nobody who unsubscribed and nobody unpaid gets it', !to('asha.rao@example.com').length && !to('pending.payer@example.com').length, mail.map((m) => m.Recipients.To.join(',')).join(' | '));
  r = await hit(AN, { method: 'POST', headers: AUTH, body: JSON.stringify({ ...A1, dry: true }) });
  check('pressing Send again sends nothing twice', r.json?.to_send === 0, r.text);
  db.run("UPDATE attendees SET unsubscribed_at = NULL WHERE email = 'asha.rao@example.com'");
}

// ---- the summit app keeps the Bharat AI app's features (30 Nov 2026) ----
{
  const appPage = await hit('/app', {}, 'https://aiagentssummit.org');
  const t = appPage.text;
  check('the summit app can be saved to the home screen: its own manifest, name and icon', appPage.status === 200 && t.includes('<link rel="manifest" href="/ai-agent-summit/app.webmanifest">') && /"short_name": "AI Agent Summit"/.test(readFileSync(new URL('../../public/ai-agent-summit/app.webmanifest', import.meta.url), 'utf8')), appPage.status);
  check('the share card is not hidden on the summit app', !/html\[data-event="3"\] #pcc-social|html\[data-event="3"\] #tab-myprofile \[onclick="openSocialCard\(\)"\]/.test(t) && /social-card\.js\?v=/.test(t), '');
  check('no "Bharat AI Innovation app" label is left on the summit app', !t.includes('aria-label="Bharat AI Innovation app"'), '');
  const card = readFileSync(new URL('../../public/js/social-card.js', import.meta.url), 'utf8');
  check('the share card has the summit edition: its day, site, hashtags, no Mumbai partners', /AI Agent Summit/.test(card) && /Friday 16 April 2027/.test(card) && /aiagentssummit\.org/.test(card) && /#AIAgentSummit/.test(card) && /if \(!SUM\) drawPartnerStrip/.test(card), '');
}

// ---- one admin for every event: the event tabs (30 Nov 2026) ----
{
  const tabs = await hit('/api/admin/event-tabs', { headers: AUTH });
  const ids = (tabs.json?.tabs || []).map((t) => t.id);
  check('the admin lists a tab for each event with passes: Mumbai and the summit', tabs.status === 200 && ids.includes(1) && ids.includes(3) && (tabs.json.tabs.find((t) => t.id === 3) || {}).title === 'AI Agent Summit 2027', tabs.text);
  const noAuth = await hit('/api/admin/event-tabs');
  check('the event tabs need Admin', noAuth.status === 401 || noAuth.status === 403, String(noAuth.status));
  const adminList = await hit('/api/events/3/attendees?limit=700&after_id=0', { headers: AUTH });
  const adminDelhi = await hit('/api/events/2/attendees?limit=5&after_id=0', { headers: AUTH });
  check('on the summit tab, Attendee Management lists the summit people through the same route', adminList.status === 200 && JSON.stringify(adminList.json || {}).includes('neha@agentco.example.com'), adminList.status + ' ' + adminList.text.slice(0, 120));
  check('the Delhi tab is not refused for Admin either', adminDelhi.status === 200, String(adminDelhi.status));
  const pubSessions = await hit('/api/events/3/sessions'), pubDelhi = await hit('/api/events/2/attendees');
  check('without Admin, both event guards still refuse (no summit schedule, no Delhi list)', pubSessions.status === 404 && pubDelhi.status === 404, pubSessions.status + ' ' + pubDelhi.status);
}

// ---- Payments follows the event tab (30 Nov 2026) ----
{
  const sp = await hit('/api/admin/payments-pending?event_id=3', { headers: AUTH });
  const mine = (sp.json?.results || []).find((r) => r.email === 'pending.payer@example.com');
  const early = Date.now() <= Date.parse('2027-01-31T23:59:59+05:30');
  check('on the summit tab, Payments lists the summit pass waiting for payment, at the summit price and in summit words', sp.status === 200 && !!mine && mine.expected === ((early ? 2499 : 3999) * 100 + Math.round((early ? 2499 : 3999) * 100 * 0.18)) / 100 && /AI Agent Summit 2027/.test(mine.item_desc || ''), sp.text.slice(0, 300));
  check('on the summit tab, paid online lists summit orders only', (sp.json?.paid_online || []).length >= 1 && (sp.json.paid_online || []).every((o) => o.event_id === 3), JSON.stringify((sp.json?.paid_online || []).map((o) => o.event_id)));
  const mp = await hit('/api/admin/payments-pending?event_id=1', { headers: AUTH });
  check('on the Mumbai tab, no summit person or order appears', mp.status === 200 && !(mp.json?.results || []).some((r) => r.email === 'pending.payer@example.com') && !(mp.json?.paid_online || []).some((o) => o.event_id === 3), mp.text.slice(0, 200));
  const iv3 = await hit('/api/admin/invoices?event_id=3', { headers: AUTH }), ivAll = await hit('/api/admin/invoices', { headers: AUTH });
  check('invoices can be listed per event, and all together as before', iv3.status === 200 && Array.isArray(iv3.json) && ivAll.status === 200 && Array.isArray(ivAll.json) && iv3.json.length <= ivAll.json.length, iv3.status + ' ' + ivAll.status);
}

// ---- one registration for every event: join the summit with one tap (30 Nov 2026) ----
{
  db.run("INSERT INTO attendees (event_id, name, email, company, job_title, mobile, city, industry, badge_type, payment_status) VALUES (1, 'Meera Joshi', 'meera@mumbai.example.com', 'FinCo', 'CFO', '98200 88888', 'Mumbai', 'BFSI', 'Visitor Pass', 'paid')");
  db.run("INSERT INTO attendees (event_id, name, email, company, job_title, mobile, city, industry, badge_type, payment_status) VALUES (1, 'Kabir Rao', 'kabir@mumbai.example.com', 'Rao Labs', 'CTO', '98200 99999', 'Pune', 'IT', 'Visitor Pass', 'paid')");
  mail = [];
  let r = await post('/api/agent-summit/join', { email: 'Meera@Mumbai.example.com' }, '10.3.3.40');
  const r0 = await post('/api/agent-summit/join', { email: 'nobody@nowhere.example.com' }, '10.3.3.40');
  await settled();
  const jm = to('meera@mumbai.example.com').find((m) => /^Join AI Agent Summit 2027 with one tap$/.test(m.Content.Subject));
  check('someone registered for Mumbai is emailed a one-tap link to join the summit', r.status === 200 && r.json?.ok && !!jm && /\/summit-join\?t=/.test(bodyOf(jm)) && !/IDFC|data-partners-block/.test(bodyOf(jm)), r.text + ' ' + mail.map((m) => m.Content.Subject).join(' | '));
  check('an unknown address gets the same reply and no email, so nothing says who is registered', r0.status === 200 && r0.json?.message === r.json?.message && !to('nobody@nowhere.example.com').length, r0.text);
  const jl = new URL((bodyOf(jm || { Content: { Body: [{ Content: '' }] } }).match(/https:\/\/aiagentssummit\.org\/summit-join\?t=[^"&<\s]+/) || ['https://x/summit-join?t='])[0].replace(/&amp;/g, '&'));
  let pg = await hit(jl.pathname + jl.search);
  check('the join page knows them and only asks for the pass', pg.status === 200 && /Meera Joshi/.test(pg.text) && /FinCo/.test(pg.text) && /name="pass"/.test(pg.text) && !/name="phone"/.test(pg.text), pg.status + ' ' + pg.text.slice(0, 200));
  const t = jl.searchParams.get('t');
  const form = (o) => hit('/summit-join', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(o).toString() });
  mail = [];
  pg = await form({ t, pass: 'visitor', consent: 'yes' });
  await settled();
  const meera3 = rows("SELECT * FROM attendees WHERE event_id = 3 AND email = 'meera@mumbai.example.com'")[0] || {};
  check('a free pass is confirmed at once, with their details carried over and no new account', pg.status === 200 && /You are registered/.test(pg.text) && meera3.badge_type === 'Visitor Pass' && meera3.payment_status === 'paid' && meera3.company === 'FinCo' && meera3.job_title === 'CFO' && meera3.registration_source === 'agent-summit-join' && to('meera@mumbai.example.com').length === 1, JSON.stringify(meera3));
  check('their Mumbai registration is untouched: one pass row per event', rows("SELECT COUNT(*) AS n FROM attendees WHERE event_id = 1 AND email = 'meera@mumbai.example.com'")[0].n === 1, '');
  pg = await hit(jl.pathname + jl.search);
  check('the link again says they are already registered', /already registered/.test(pg.text), pg.text.slice(0, 160));
  r = await post('/api/agent-summit/join', { email: 'meera@mumbai.example.com' }, '10.3.3.41');
  await settled();
  check('no second join link once they hold a summit pass', to('meera@mumbai.example.com').filter((m) => /with one tap/.test(m.Content.Subject)).length === 0, '');

  // A paid pass goes straight to checkout; the summit app's sign-in offers the link too.
  mail = [];
  r = await hit('/api/events/3/attendees/send-magic-link', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'kabir@mumbai.example.com' }) }, 'https://aiagentssummit.org');
  await settled();
  const km = to('kabir@mumbai.example.com').find((m) => /with one tap/.test(m.Content.Subject));
  check('signing in to the summit app with a Mumbai address sends the join link, with the usual neutral reply', r.status === 200 && !!km, r.text + ' ' + mail.map((m) => m.Content.Subject).join(' | '));
  const kl = new URL((bodyOf(km || { Content: { Body: [{ Content: '' }] } }).match(/https:\/\/aiagentssummit\.org\/summit-join\?t=[^"&<\s]+/) || ['https://x/summit-join?t='])[0].replace(/&amp;/g, '&'));
  pg = await form({ t: kl.searchParams.get('t'), pass: 'delegate', consent: 'yes' });
  const kabir3 = rows("SELECT * FROM attendees WHERE event_id = 3 AND email = 'kabir@mumbai.example.com'")[0] || {};
  check('a paid pass is made from their details and goes straight to checkout', pg.status === 303 && /\/pay\/ccavenue\//.test(pg.location || '') && kabir3.badge_type === 'Delegate Pass' && kabir3.payment_status === 'pending' && kabir3.company === 'Rao Labs', pg.status + ' ' + pg.location + ' ' + JSON.stringify(kabir3));
  pg = await form({ t: 'x' + kl.searchParams.get('t'), pass: 'visitor', consent: 'yes' });
  check('a changed join link does not work', pg.status === 404, String(pg.status));
}

// ---- one registration for every event: join Delhi with one tap, and the app's join card (30 Nov 2026) ----
{
  const form = (path, o) => hit(path, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(o).toString() });
  const linkIn = (m, re) => new URL((bodyOf(m || { Content: { Body: [{ Content: '' }] } }).match(re) || ['https://x/?t='])[0].replace(/&amp;/g, '&'));
  mail = [];
  let r = await post('/api/delhi/join', { email: 'Kabir@Mumbai.example.com' }, '10.3.4.40');
  const r0 = await post('/api/delhi/join', { email: 'nobody@nowhere.example.com' }, '10.3.4.40');
  await settled();
  const dm = to('kabir@mumbai.example.com').find((m) => /^Join Bharat AI Innovation Delhi 2027 with one tap$/.test(m.Content.Subject));
  check('someone registered for Mumbai is emailed a one-tap link to join Delhi', r.status === 200 && r.json?.ok && !!dm && /\/delhi-join\?t=/.test(bodyOf(dm)), r.text + ' ' + mail.map((m) => m.Content.Subject).join(' | '));
  check('Delhi: an unknown address gets the same reply and no email', r0.status === 200 && r0.json?.message === r.json?.message && !to('nobody@nowhere.example.com').length, r0.text);
  const dl = linkIn(dm, /https:\/\/bharataiinnovation\.com\/delhi-join\?t=[^"&<\s]+/);
  let pg = await hit(dl.pathname + dl.search);
  check('the Delhi join page knows them and offers the waitlist and the paid passes', pg.status === 200 && /Kabir Rao/.test(pg.text) && /Rao Labs/.test(pg.text) && /value="visitor"/.test(pg.text) && /value="premium"/.test(pg.text) && !/name="phone"/.test(pg.text), pg.status + ' ' + pg.text.slice(0, 200));
  const t = dl.searchParams.get('t');
  mail = [];
  pg = await form('/delhi-join', { t, pass: 'visitor', consent: 'yes' });
  await settled();
  const wl = rows("SELECT * FROM inquiries WHERE inquiry_type = 'delhi_pass' AND email = 'kabir@mumbai.example.com'");
  check('the free pass puts them on the Delhi waitlist with their details, and emails them', pg.status === 200 && /on the Delhi waitlist/.test(pg.text) && wl.length === 1 && wl[0].name === 'Kabir Rao' && wl[0].organization === 'Rao Labs' && wl[0].status === 'waitlisted' && to('kabir@mumbai.example.com').some((m) => /waitlisted/i.test(m.Content.Subject)), pg.status + ' ' + JSON.stringify(wl));
  pg = await hit(dl.pathname + dl.search);
  check('once waitlisted, the link offers only the paid passes', pg.status === 200 && !/value="visitor"/.test(pg.text) && /value="delegate"/.test(pg.text) && /already on the free Visitor Pass waitlist/.test(pg.text), pg.text.slice(0, 200));
  pg = await form('/delhi-join', { t, pass: 'delegate', consent: 'yes' });
  const k2 = rows("SELECT * FROM attendees WHERE event_id = 2 AND email = 'kabir@mumbai.example.com'");
  check('a paid Delhi pass is made from their details and goes straight to checkout', pg.status === 303 && /\/pay\/ccavenue\//.test(pg.location || '') && k2.length === 1 && k2[0].badge_type === 'Delegate Pass' && k2[0].payment_status === 'pending' && k2[0].company === 'Rao Labs' && k2[0].registration_source === 'delhi-join'
    && rows('SELECT id FROM events WHERE id = 2').length === 1, pg.status + ' ' + pg.location + ' ' + JSON.stringify(k2));
  check('their Mumbai and summit rows are untouched', rows("SELECT COUNT(*) AS n FROM attendees WHERE email = 'kabir@mumbai.example.com'")[0].n === 3, '');
  pg = await form('/delhi-join', { t: 'x' + t, pass: 'visitor', consent: 'yes' });
  check('a changed Delhi join link does not work', pg.status === 404, String(pg.status));

  // Delhi's free waitlist counts as a registration for the summit's join too.
  db.run("INSERT INTO inquiries (event_id, inquiry_type, name, email, phone, organization, subject, message, metadata, status) VALUES (1, 'delhi_pass', 'Ritu Sharma', 'ritu@delhi.example.com', '98100 12345', 'NCR Logistics', 'Delhi 2027 · Free Visitor Pass', 'COO, Gurugram', ?, 'waitlisted')", [JSON.stringify({ designation: 'COO', city: 'Gurugram' })]);
  mail = [];
  r = await post('/api/agent-summit/join', { email: 'ritu@delhi.example.com' }, '10.3.4.41');
  await settled();
  const rm = to('ritu@delhi.example.com').find((m) => /with one tap/.test(m.Content.Subject));
  check('someone on the Delhi waitlist is emailed the summit join link', !!rm, mail.map((m) => m.Content.Subject).join(' | '));
  const rl = linkIn(rm, /https:\/\/aiagentssummit\.org\/summit-join\?t=[^"&<\s]+/);
  pg = await form('/summit-join', { t: rl.searchParams.get('t'), pass: 'visitor', consent: 'yes' });
  const ritu3 = rows("SELECT * FROM attendees WHERE event_id = 3 AND email = 'ritu@delhi.example.com'")[0] || {};
  check('their waitlist details carry over to the summit pass', pg.status === 200 && ritu3.name === 'Ritu Sharma' && ritu3.company === 'NCR Logistics' && ritu3.job_title === 'COO' && ritu3.city === 'Gurugram' && ritu3.mobile === '98100 12345', JSON.stringify(ritu3));

  // The app's join card: the signed-in person's links, straight from the cookie.
  const cookieFor = (id) => { const exp = Math.floor(Date.now() / 1000) + 3600; return 'bai_session=' + id + '.' + exp + '.' + require('crypto').createHmac('sha256', SECRET).update(id + '.' + exp).digest('hex'); };
  r = await hit('/api/my-join-links');
  check('the join links need the app sign-in', r.status === 401, String(r.status));
  const meera1 = rows("SELECT id FROM attendees WHERE event_id = 1 AND email = 'meera@mumbai.example.com'")[0];
  r = await hit('/api/my-join-links', { headers: { Cookie: cookieFor(meera1.id) } });
  check('signed in to the Mumbai app with a summit pass: only Delhi is offered', r.status === 200 && r.json?.summit === null && /^https:\/\/bharataiinnovation\.com\/delhi-join\?t=/.test(r.json?.delhi || ''), r.text);
  db.run("INSERT INTO attendees (event_id, name, email, company, job_title, mobile, city, industry, badge_type, payment_status) VALUES (1, 'Zoya Khan', 'zoya@mumbai.example.com', 'Khan AI', 'Founder', '98200 77777', 'Mumbai', 'IT', 'Visitor Pass', 'paid')");
  const zoya = rows("SELECT id FROM attendees WHERE email = 'zoya@mumbai.example.com'")[0];
  r = await hit('/api/my-join-links', { headers: { Cookie: cookieFor(zoya.id) } });
  check('a Mumbai pass holder with nothing else is offered both, each link working', /^https:\/\/aiagentssummit\.org\/summit-join\?t=/.test(r.json?.summit || '') && /delhi-join\?t=/.test(r.json?.delhi || ''), r.text);
  const zl = new URL(r.json?.summit || 'https://x/');
  pg = await hit(zl.pathname + zl.search);
  check('the card\'s summit link opens their join page', pg.status === 200 && /Zoya Khan/.test(pg.text), String(pg.status));
  const app = await hit('/app'), appJs = await hit('/app.js');
  check('the app has the join card and loads it on sign-in', /id="app-join"/.test(app.text) && /loadJoinCards\(\);/.test(appJs.text) && /\/api\/my-join-links/.test(appJs.text), app.status + ' ' + appJs.status);
  const reg = readFileSync(new URL('../../public/delhi-register.html', import.meta.url), 'utf8');
  check('the Delhi pass page has the "Registered with us before?" box', /Registered with us before\?/.test(reg) && /'\/api\/delhi\/join'/.test(reg), '');
}

// ---- Badge Desk follows the admin's event tab (30 Nov 2026) ----
{
  db.run("UPDATE attendees SET checked_in_at = datetime('now'), checked_in_by = 'desk1' WHERE event_id = 3 AND email = 'meera@mumbai.example.com'");
  const n3 = rows('SELECT COUNT(*) AS n FROM attendees WHERE event_id = 3')[0].n, n1 = rows('SELECT COUNT(*) AS n FROM attendees WHERE event_id = 1')[0].n;
  const s3 = await hit('/api/admin/checkin-stats?event_id=3', { headers: AUTH }), s1 = await hit('/api/admin/checkin-stats', { headers: AUTH });
  check('Badge Desk on the summit tab counts summit passes and its own arrivals only', s3.status === 200 && s3.json?.total === n3 && s3.json?.checkedIn === 1 && s3.json?.recent?.[0]?.name === 'Meera Joshi', s3.text.slice(0, 200));
  check('Badge Desk without a tab is Mumbai, as before', s1.status === 200 && s1.json?.total === n1 && !(s1.json?.recent || []).some((x) => x.name === 'Meera Joshi'), s1.text.slice(0, 200));
}

// ---- Notify All on the Delhi tab: Delhi's own Email registrants (30 Nov 2026) ----
{
  db.run("UPDATE attendees SET payment_status = 'paid' WHERE event_id = 2 AND email = 'kabir@mumbai.example.com'");
  db.run("INSERT INTO inquiries (event_id, inquiry_type, name, email, phone, organization, subject, message, metadata, status) VALUES (1, 'delhi_pass', 'Gone Person', 'gone@delhi.example.com', '98100 00001', 'X', 'Delhi 2027', '', '{}', 'waitlisted')");
  db.run("INSERT INTO attendees (event_id, name, email, mobile, badge_type, payment_status, unsubscribed_at) VALUES (1, 'Gone Person', 'gone@delhi.example.com', '98100 00001', 'Visitor Pass', 'paid', datetime('now'))");
  const M = { subject: 'Delhi venue update', message: 'The halls at Bharat Mandapam are confirmed. More soon: https://bharataiinnovation.com/delhi' };
  let r = await post('/api/admin/delhi/announce', { ...M, dry: true });
  check('Delhi announce needs Admin', r.status === 401, String(r.status));
  const ap = (o) => hit('/api/admin/delhi/announce', { method: 'POST', headers: AUTH, body: JSON.stringify(o) });
  r = await ap({ ...M, dry: true });
  // Kabir (paid and waitlisted, once), Ritu (waitlist); not Gone (unsubscribed), not Mumbai-only people.
  check('Delhi: paid passes and the waitlist, each address once, nobody who unsubscribed', r.status === 200 && r.json?.to_send === 2, r.text);
  r = await ap({ ...M, dry: true, audience: 'paid' });
  check('Delhi: paid passes only', r.json?.to_send === 1, r.text);
  mail = [];
  r = await ap({ ...M, test: true });
  check('Delhi: a test goes only to the team address', r.json?.test === true && mail.length === 1 && /^\[Test\] Delhi venue update$/.test(mail[0]?.Content.Subject || ''), r.text);
  mail = [];
  r = await ap(M);
  check('Delhi: sent in Delhi\'s words, with each person\'s name and no summit branding', r.json?.sent === 2 && to('kabir@mumbai.example.com').length === 1 && /Bharat Mandapam/.test(bodyOf(to('kabir@mumbai.example.com')[0])) && /Kabir/.test(bodyOf(to('kabir@mumbai.example.com')[0])) && !/AI Agent Summit/.test(bodyOf(mail[0])) && !to('gone@delhi.example.com').length, r.text + ' ' + mail.map((m) => m.Recipients.To.join()).join(' | '));
  r = await ap({ ...M, dry: true });
  check('Delhi: pressed again, nobody gets it twice', r.json?.to_send === 0, r.text);
  const js = (await hit('/admin.js')).text;
  check('Notify All on the Delhi and summit tabs opens that event\'s own Email registrants', /function openEventCompose\(\)/.test(js) && /EID !== 1 && EVENT_COMPOSE\[EID\]\) return openEventCompose\(\)/.test(js) && /\/api\/admin\/delhi\/announce/.test(js), '');
}

// ---- Inquiries follow the admin's event tab (30 Nov 2026) ----
{
  db.run("INSERT INTO inquiries (event_id, inquiry_type, name, email, phone, organization, subject, message, metadata) VALUES (1, 'sponsorship', 'Old Mumbai', 'old@mumbai.example.com', '98200 10101', 'OldCo', 'Mumbai stall', 'x', 'not json')");
  const ask = (q, h = {}) => hit('/api/admin/inquiries' + q, { headers: { ...AUTH, ...h } });
  const s3 = await ask('?event_id=3'), s1 = await ask(''), s2h = await ask('?type=delhi_pass', { 'X-Admin-Event': '2' });
  const ed = (r) => { try { return JSON.parse(r.metadata || '{}').edition || ''; } catch { return ''; } };
  const i3 = s3.json?.inquiries || [], i1 = s1.json?.inquiries || [];
  check('the summit tab lists summit enquiries only, showcase applications among them', s3.status === 200 && i3.length > 0 && i3.every((r) => ed(r) === 'agent-summit-2027') && i3.some((r) => r.inquiry_type === 'agent_showcase')
    && (s3.json?.typeCounts || []).every((t) => i3.some((r) => r.inquiry_type === t.inquiry_type)), s3.text.slice(0, 200));
  check('the Mumbai tab keeps Mumbai\'s, even a row with broken metadata, and no summit or Delhi row', i1.some((r) => r.email === 'old@mumbai.example.com') && !i1.some((r) => ['agent-summit-2027', 'delhi-2027'].includes(ed(r))), s1.text.slice(0, 200));
  check('the tab sent as a header works: the Delhi waitlist on the Delhi tab', (s2h.json?.inquiries || []).length >= 2 && s2h.json.inquiries.every((r) => r.inquiry_type === 'delhi_pass'), s2h.text.slice(0, 200));
  const tabs = await hit('/api/admin/event-tabs', { headers: AUTH });
  check('every event has a tab, in date order: Mumbai, the summit, Delhi', (tabs.json?.tabs || []).map((t) => t.id).join() === '1,3,2', tabs.text);
  const js = (await hit('/admin.js')).text;
  check('Booth Requests and Media on the summit and Delhi tabs point to where that event keeps them', /function eventPointer\(sec, label\)/.test(js) && /eventPointer\(sec, label\) \|\| mumbaiOnlyNotice\(label\)/.test(js) && /openInquiriesOf\('agent_showcase'\)/.test(js) && /openInquiriesOf\('booth_inquiry'\)/.test(js), '');
  check('the admin page sends its tab with every request, and Inquiries follows it', /h\['X-Admin-Event'\] = String\(EID\)/.test(js) && !/MUMBAI_ONLY_SECTIONS = \[[^\]]*'inquiries'/.test(js), '');
}

// ---- Media and Influencer Pass for the summit (30 Nov 2026): Mumbai's form, desk and approval ----
{
  const MEDIA = { kind: 'media', name: 'Priya Nair', email: 'priya@newsdesk.example.com', mobile: '98200 44444', organisation: 'Tech Daily', designation: 'Senior Reporter', city: 'Mumbai',
    outlet: 'Tech Daily', beat: 'Enterprise technology', work_links: ['https://techdaily.example.com/story'], coverage: 'A feature on AI agents in Indian banks, with interviews on the floor.', agree: true };
  const INFL = { kind: 'influencer', name: 'Rohan Mehta', email: 'rohan@creator.example.com', mobile: '98200 55556', organisation: 'Rohan Talks AI', designation: 'Creator', city: 'Pune',
    platforms: [{ platform: 'instagram', handle: '@rohantalksai', followers: '45k' }], niche: 'AI tools', audience: 'All India', formats: ['reels'], during: 'Two reels from the showcase floor.', samples: ['https://instagram.com/p/abc'], agree: true };
  mail = [];
  let r = await post('/api/agent-summit/press', MEDIA, '10.5.5.1');
  await settled();
  const pq = rows("SELECT * FROM inquiries WHERE email = 'priya@newsdesk.example.com'")[0] || {};
  const ack = to('priya@newsdesk.example.com')[0];
  check('a journalist applies on the summit press page: one request, tagged for the summit', r.status === 200 && r.json?.ok && pq.inquiry_type === 'media' && JSON.parse(pq.metadata || '{}').edition === 'agent-summit-2027', r.text);
  check('the acknowledgement is the summit\'s, with no partners block', !!ack && /AI Agent Summit 2027/.test(ack.Content.Subject) && /16 April 2027/.test(bodyOf(ack)) && !/IDFC|data-partners-block|20 and 21 November/.test(bodyOf(ack)), ack ? ack.Content.Subject : mail.map((m) => m.Content.Subject).join(' | '));
  check('the team is told, and the subject names the summit', mail.some((m) => /^New Media Pass request, AI Agent Summit 2027: Priya Nair/.test(m.Content.Subject)), mail.map((m) => m.Content.Subject).join(' | '));
  r = await post('/api/agent-summit/press', { ...MEDIA, email: 'other@newsdesk.example.com', work_links: [] }, '10.5.5.2');
  check('the same checks as Mumbai: a journalist needs a link to their work', r.status === 400 && r.json?.field === 'work_1', r.text);
  r = await post('/api/agent-summit/press', INFL, '10.5.5.3');
  await settled();
  check('a creator applies with their channels', r.status === 200, r.text);

  const list = (ev) => hit('/api/admin/media-pass', { headers: { ...AUTH, 'X-Admin-Event': String(ev) } });
  const l3 = await list(3), l1 = await list(1);
  check('Admin, Media & Influencer on the summit tab lists the summit\'s requests only', l3.status === 200 && (l3.json?.rows || []).length === 2 && l3.json.rows.every((x) => x.from_form) && !(l1.json?.rows || []).some((x) => x.email === 'priya@newsdesk.example.com'), l3.text.slice(0, 200));
  const cnt = await hit('/api/admin/media-pass/count', { headers: { ...AUTH, 'X-Admin-Event': '3' } });
  check('its waiting count is the summit\'s', cnt.json?.new === 2, cnt.text);

  mail = [];
  const pr = (l3.json?.rows || []).find((x) => x.email === 'priya@newsdesk.example.com') || {};
  r = await hit('/api/admin/media-pass/' + pr.id + '/approve', { method: 'POST', headers: AUTH, body: JSON.stringify({ note: 'See you at the press desk.' }) });
  const pa = rows("SELECT * FROM attendees WHERE event_id = 3 AND email = 'priya@newsdesk.example.com'")[0] || {};
  const am = to('priya@newsdesk.example.com')[0];
  check('approving issues a summit Media Pass, confirmed, with their details', r.status === 200 && r.json?.ok && pa.badge_type === 'Media Pass' && pa.payment_status === 'paid' && pa.company === 'Tech Daily' && pa.registration_source === 'agent-summit-press'
    && rows("SELECT COUNT(*) AS n FROM attendees WHERE event_id = 1 AND email = 'priya@newsdesk.example.com'")[0].n === 0, r.text.slice(0, 200) + ' ' + JSON.stringify(pa));
  check('the approval email has the summit entry pass link and the note, and no Mumbai words', !!am && /\/summit-pass\/\d+\.\d+\.[0-9a-f]{32}/.test(bodyOf(am)) && /See you at the press desk/.test(bodyOf(am)) && !/20 and 21 November|IDFC|data-partners-block/.test(bodyOf(am)), am ? bodyOf(am).slice(0, 200) : 'no mail');
  const ps = await hit('/api/admin/agent-summit/passes/email', { method: 'POST', headers: AUTH, body: JSON.stringify({ dry: true }) });
  check('the Media Pass counts for the summit\'s entry pass emails', ps.status === 200 && Number(ps.json?.to_send) >= 1, ps.text);
  mail = [];
  r = await hit('/api/admin/media-pass/' + pr.id + '/resend', { method: 'POST', headers: AUTH, body: '{}' });
  check('the pass link can be sent again', r.status === 200 && /\/summit-pass\//.test(bodyOf(to('priya@newsdesk.example.com')[0] || { Content: { Body: [{ Content: '' }] } })), r.text.slice(0, 160));
  const ro = (l3.json?.rows || []).find((x) => x.email === 'rohan@creator.example.com') || {};
  mail = [];
  r = await hit('/api/admin/media-pass/' + ro.id + '/decline', { method: 'POST', headers: AUTH, body: JSON.stringify({ email: true }) });
  const dm = to('rohan@creator.example.com')[0];
  check('declining sends the summit\'s polite no, pointing to its passes', r.status === 200 && !!dm && /AI Agent Summit 2027/.test(dm.Content.Subject) && /aiagentssummit\.org\/ai-agent-summit\/attend/.test(bodyOf(dm)) && !/IDFC|data-partners-block/.test(bodyOf(dm)), r.text.slice(0, 160));

  const page = readFileSync(new URL('../../public/ai-agent-summit/press.html', import.meta.url), 'utf8');
  check('the press page: the same form, posting to the summit, the current assets, no em dash', /id="mp-form" data-endpoint="\/api\/agent-summit\/press"/.test(page) && /\/js\/media-pass\.js\?v=20261229/.test(page) && /id="pf-instagram-handle"/.test(page) && /site\.css\?v=20261130e/.test(page) && !page.includes('—'), '');
  const mpjs = readFileSync(new URL('../../public/js/media-pass.js', import.meta.url), 'utf8');
  check('the form script posts to the page\'s own endpoint, Mumbai\'s by default', /form\.getAttribute\('data-endpoint'\) \|\| '\/api\/media-pass-application'/.test(mpjs), '');
  const js = (await hit('/admin.js')).text;
  check('Media & Influencer opens on the summit tab', /!\(\(sec === 'media' \|\| sec === 'workshops' \|\| sec === 'after'\) && EID === 3\)/.test(js), '');
}

// ---- Live Q&A for the summit (30 Nov 2026): the summit's sessions, its app, its hall screen ----
{
  const cookieOf = (id) => { const exp = Math.floor(Date.now() / 1000) + 3600; return 'bai_session=' + id + '.' + exp + '.' + require('crypto').createHmac('sha256', SECRET).update(id + '.' + exp).digest('hex'); };
  db.exec(readFileSync(new URL('../../migrations/0060_session_questions.sql', import.meta.url), 'utf8'));
  db.run("INSERT INTO sessions (event_id, title, start_time, end_time, session_type) VALUES (3, 'Agents in banking: what shipped', '2027-04-16 10:00', '2027-04-16 10:40', 'panel')");
  const sid = rows("SELECT id FROM sessions WHERE event_id = 3 ORDER BY id DESC LIMIT 1")[0].id;
  const meera3 = rows("SELECT id FROM attendees WHERE event_id = 3 AND email = 'meera@mumbai.example.com'")[0].id;
  const zoya1 = rows("SELECT id FROM attendees WHERE event_id = 1 AND email = 'zoya@mumbai.example.com'")[0].id;
  let r = await hit('/api/sessions/' + sid + '/questions', { headers: { Cookie: cookieOf(meera3) } });
  check('a summit pass holder opens a summit session\'s questions, named for the summit app', r.status === 200 && r.json?.session?.event_name === 'AI Agent Summit' && r.json?.session?.ask_url === 'https://aiagentssummit.org/app?action=ask&session=' + sid, r.text.slice(0, 200));
  r = await hit('/api/sessions/' + sid + '/questions', { method: 'POST', headers: { Cookie: cookieOf(meera3), 'Content-Type': 'application/json' }, body: JSON.stringify({ body: 'Which bank put an agent in front of customers first?' }) });
  check('and asks a question', r.status === 201, r.text);
  const qid = r.json?.id;
  r = await hit('/api/sessions/' + sid + '/questions', { method: 'POST', headers: { Cookie: cookieOf(zoya1), 'Content-Type': 'application/json' }, body: JSON.stringify({ body: 'A question from the Mumbai app' }) });
  check('someone signed in to the Mumbai app cannot ask on a summit session', r.status === 403, r.text);
  r = await hit('/api/questions/' + qid + '/vote', { method: 'POST', headers: { Cookie: cookieOf(zoya1), 'Content-Type': 'application/json' }, body: '{}' });
  check('nor vote on its questions', r.status === 403, r.text);
  const visitor = rows("SELECT id FROM attendees WHERE event_id = 3 AND badge_type = 'Visitor Pass' AND lower(payment_status) = 'paid' ORDER BY id LIMIT 1")[0];
  const unpaid = rows("SELECT id FROM attendees WHERE event_id = 3 AND badge_type = 'Delegate Pass' AND lower(payment_status) = 'pending' ORDER BY id LIMIT 1")[0];
  const media = rows("SELECT id FROM attendees WHERE event_id = 3 AND badge_type = 'Media Pass' ORDER BY id LIMIT 1")[0];
  const ask = (id, t) => hit('/api/sessions/' + sid + '/questions', { method: 'POST', headers: { Cookie: cookieOf(id), 'Content-Type': 'application/json' }, body: JSON.stringify({ body: t }) });
  const rv = await ask(visitor?.id, 'What does an agent cost to run each month?'), rm = await ask(media?.id, 'Can we film the showcase floor?'), ru = await ask(unpaid?.id, 'A question before paying for my pass');
  check('a Visitor and a Media Pass ask too; a pass still waiting for payment cannot', !!visitor && !!media && !!unpaid && rv.status === 201 && rm.status === 201 && ru.status === 403, [rv.status, rm.status, ru.status, ru.text].join(' '));
  r = await hit('/api/admin/session-questions?event=3', { headers: AUTH });
  const s3 = (r.json?.sessions || []).find((s) => s.id === sid) || {};
  check('Admin, Live Q&A lists the summit\'s sessions with the moderator and hall links', r.status === 200 && s3.live === 3 && /\/live\?s=\d+&k=/.test(s3.moderator_url || '') && /view=stage/.test(s3.stage_url || ''), r.text.slice(0, 200));
  const js = (await hit('/admin.js')).text, appJs = (await hit('/app.js')).text;
  const qa = readFileSync(new URL('../../public/js/admin-qa.js', import.meta.url), 'utf8');
  const live = readFileSync(new URL('../../public/live.html', import.meta.url), 'utf8');
  check('Live Q&A follows the admin\'s tab, with the summit in its list', /QaDesk\.mount\(host, \{ api: api, toast: toast, eventId: EID \}\)/.test(js) && /QA_DESK_VERSION = '20261130q'/.test(js) && /<option value="3"/.test(qa) && /o\.eventId/.test(qa), '');
  check('the hall screen shows a code to scan and ask, in the event\'s own app', /qrcode-generator\.js/.test(live) && /id="lv-qr"/.test(live) && /j\.session\.ask_url/.test(live), '');
  check('the app opens a session\'s questions from ?action=ask&session=', /act === 'ask'/.test(appJs) && /openSessionQuestions\(sid\)/.test(appJs), '');
}

// The day is Friday 16 April 2027 (the organiser, 26 Nov 2026): no page, calendar file or script says 17 or Saturday.
{
  const dir = new URL('../../public/ai-agent-summit/', import.meta.url);
  const files = ['index.html', 'attend.html', 'showcase.html', 'partners.html', 'challenge.html', 'problems.html', 'terms.html', 'refund.html', 'privacy.html', 'thanks.html', 'llms.txt', 'ai-agent-summit-2027.ics', 'assets/site.js',
    'companies.html', 'buyers.html', 'conduct.html', 'manager.html'];
  const bad = files.filter((f) => /17 April|April 17|Saturday|2027-04-17|20270417/.test(readFileSync(new URL(f, dir), 'utf8')));
  const home = readFileSync(new URL('index.html', dir), 'utf8');
  const ics = readFileSync(new URL('ai-agent-summit-2027.ics', dir), 'utf8');
  check('the pages, the calendar file and the countdown say Friday 16 April 2027', bad.length === 0 && home.includes('Friday 16 April 2027') && home.includes('"startDate": "2027-04-16T09:00:00+05:30"') && ics.includes('DTSTART:20270416T030000Z'), 'still the old day: ' + bad.join(', '));
  // The organiser, 26 Nov 2026: "jury" belongs to awards (the Aegis Graham Bell Awards); the summit's is an evaluation committee.
  const juryOn = files.filter((f) => /jur(y|ies|or)/i.test(readFileSync(new URL(f, dir), 'utf8')));
  check('no summit page says jury: applications go to an evaluation committee', juryOn.length === 0 && /evaluation committee/i.test(home), 'still says jury: ' + juryOn.join(', '));
  // Every booth's team passes include lunch and the cocktail evening (the organiser, 26 Nov 2026).
  const sc = readFileSync(new URL('showcase.html', dir), 'utf8');
  check('every package says its team passes include lunch and the cocktail evening', (home.match(/with lunch and the cocktail evening/g) || []).length === 3 && /custom booth is[^<]*lunch and the cocktail evening/.test(home) && /Lunch and the cocktail evening<\/th>/.test(sc), 'home: ' + (home.match(/with lunch and the cocktail evening/g) || []).length);
  // The commercials of 26 Nov 2026: three showcase choices and a custom booth, three partner tiers, 50 slots.
  const pt = readFileSync(new URL('partners.html', dir), 'utf8');
  const at = readFileSync(new URL('attend.html', dir), 'utf8');
  const old = files.filter((f) => /79,000|64,000|Silver|pod only|package=pod|[0-9] × [0-9.]+ m\b/.test(readFileSync(new URL(f, dir), 'utf8')));
  check('no page keeps the old prices, the pod without a stage slot, Silver, or sizes in metres', old.length === 0, 'still there: ' + old.join(', '));
  check('the home page sells three packages, and the custom booth by the sq ft until 15 February 2027',
    (home.match(/<article class="plan/g) || []).length === 3 && /₹38,000<small>/.test(home) && /₹6,000 per sq ft/.test(home) && /Book by 15 February 2027/.test(home) && /package=custom/.test(home), '');
  check('the showcase form offers the custom booth with its size, and no pod', /value="custom"/.test(sc) && /name="booth_sqft"/.test(sc) && !/value="pod"/.test(sc), '');
  check('partners: Presenting, Platinum and Gold, the cocktail evening partner, and no Silver',
    (pt.match(/<article class="tier/g) || []).length === 3 && /Cocktail evening partner/.test(pt) && !/value="silver"/.test(pt), '');
  check('the day has 50 slots until 19:00, then the cocktail evening until 21:00 for VIP, Buyer and Investor passes',
    /Fifty ten-minute slots/.test(home) && home.includes('"endDate": "2027-04-16T21:00:00+05:30"') && ics.includes('DTEND:20270416T153000Z') && /Cocktail evening<\/th><td class="n">No<\/td><td class="n">No<\/td><td class="n">No<\/td><td class="y">Yes<\/td><td class="y">Yes<\/td><td class="y">Yes<\/td>/.test(at), '');
  // The organiser, 26 Nov 2026: we invite buyers and investors and try to bring them, but never promise them.
  const promises = files.filter((f) => /pre-arranged buyer|panel of enterprise buyers|buyer panel|in front of the CIOs and investors|introductions to the companies|Reach the CIOs/i.test(readFileSync(new URL(f, dir), 'utf8')));
  check('no page promises buyers, investors, meetings or introductions', promises.length === 0, 'still promises: ' + promises.join(', '));
  // The organiser, 30 Dec 2026: no page says how soon we reply. What stays: the refund policy's days, the recording
  // within two weeks, paying within 10 days, and "One working day" in the letter to a manager (the day out of office).
  const REPLY_SOON = /(?:repl(?:y|ies)|respond|(?:we|and|to) confirm|decision|hear back|approval|approved|get back)[^.<]{0,80}(?:within|in) (?:a|an|one|two|three|four|five|\d+) (?:working |business )?(?:hours?|days?)|(?:two|three|four|five|\d+) (?:working|business) days/i;
  const soon = [...files.filter((f) => f !== 'refund.html'), 'group.html', 'masterclasses.html', 'press.html', 'tours.html'].filter((f) => REPLY_SOON.test(readFileSync(new URL(f, dir), 'utf8')));
  check('no page says how soon we reply: by email, and no number of days', soon.length === 0 && /replies by email/.test(sc) && /We reply by email with the partner deck/.test(pt), 'still says when: ' + soon.join(', '));
  // The challenge and the board (26 Nov 2026): each page posts to its own route, and the home page links to both.
  const chp = readFileSync(new URL('challenge.html', dir), 'utf8');
  const pbp = readFileSync(new URL('problems.html', dir), 'utf8');
  check('the challenge and problem pages post to their routes, and the home page links to both',
    /data-endpoint="\/api\/agent-summit\/challenge"/.test(chp) && /name="eligible"/.test(chp) && /data-endpoint="\/api\/agent-summit\/problem"/.test(pbp) && /name="show_name"/.test(pbp)
      && /href="\/ai-agent-summit\/challenge/.test(home) && /href="\/ai-agent-summit\/problems/.test(home), '');
  // 27 Nov 2026: the directory, the buyers page, the code of conduct, the manager letter and the updates list.
  const fresh = ['companies.html', 'buyers.html', 'conduct.html', 'manager.html'].map((f) => [f, readFileSync(new URL(f, dir), 'utf8')]);
  check('the four new pages have the shared footer, the code of conduct link and the current assets',
    fresh.every(([, s]) => /class="foot-status"/.test(s) && /href="\/ai-agent-summit\/conduct"/.test(s) && /site\.css\?v=20261130e/.test(s) && /site\.js\?v=20261227r/.test(s)), fresh.filter(([, s]) => !/class="foot-status"/.test(s)).map(([f]) => f).join(', '));
  check('no em dash on the new pages', fresh.every(([, s]) => !s.includes('—')), fresh.filter(([, s]) => s.includes('—')).map(([f]) => f).join(', '));
  const buyers = fresh.find(([f]) => f === 'buyers.html')[1];
  check('the buyers page invites and says plainly what is not promised', /We cannot promise that a particular company, buyer or investor will be there, or that a meeting will happen/.test(buyers) && /pass=buyer#register/.test(buyers) && /pass=investor#register/.test(buyers), '');
  check('the home page has a way in for each audience, the updates form and the calendar link',
    (home.match(/<a class="door"/g) || []).length === 5 && /data-endpoint="\/api\/agent-summit\/updates"/.test(home) && /href="\/ai-agent-summit\/ai-agent-summit-2027\.ics" download/.test(home) && /href="\/ai-agent-summit\/companies"/.test(home), '');
  check('the showcase form asks whether to keep the company out of the directory', /name="directory_off"/.test(sc), '');
  check('the Delegate early price sits beside its price on the Attend page', /₹2,499 until 31 Jan<br><span class="muted">then ₹3,999<\/span>/.test(at), '');
  // The summit app is live at aiagentssummit.org/app (27 Nov 2026). The pages are also served under
  // bharataiinnovation.com/ai-agent-summit/, where a bare /app is the Mumbai app: always the full address.
  const navPages = ['index.html', 'attend.html', 'showcase.html', 'partners.html', 'challenge.html', 'problems.html', 'terms.html', 'refund.html', 'privacy.html', 'thanks.html', 'vote.html', 'report.html', 'companies.html', 'buyers.html', 'conduct.html', 'manager.html'];
  const noSignIn = navPages.filter((f) => !/<a href="https:\/\/aiagentssummit\.org\/app" class="nav-signin"[^>]*>Sign in<\/a>/.test(readFileSync(new URL(f, dir), 'utf8')));
  const bareApp = navPages.filter((f) => /href="\/app[/"?#]/.test(readFileSync(new URL(f, dir), 'utf8')));
  check('every summit page has Sign in to https://aiagentssummit.org/app in its header, and no bare /app link', noSignIn.length === 0 && bareApp.length === 0, 'missing: ' + noSignIn.join(', ') + ' bare: ' + bareApp.join(', '));
}

// ---- Group passes, agent tours, partner problems (29 Nov 2026) ----
{
  const AUTHJ = { Authorization: 'Bearer smoke-admin', 'Content-Type': 'application/json' };
  const sdir = new URL('../../public/ai-agent-summit/', import.meta.url);
  const earlyG = Date.now() <= Date.parse('2027-01-31T23:59:59+05:30');
  const ppl = (n, tag) => Array.from({ length: n }, (_, i) => ({ name: 'Person ' + tag + (i + 1), email: `p${tag}${i + 1}@teamco.example.com`, mobile: '9' + String(810000000 + i + (tag === 'v' ? 500 : 0)).padStart(9, '0'), job_title: 'Analyst' }));
  const BUY = { name: 'Ravi Kumar', email: 'ravi@teamco.example.com', mobile: '98299 70707', organization: 'TeamCo', job_title: 'L&D head' };

  let q = await hit('/api/agent-summit/group');
  check('the group page reads the tiers and today\'s prices: 10% from 5, 15% from 10',
    q.json?.min === 5 && q.json?.tiers?.[0]?.min === 10 && q.json?.tiers?.[0]?.pct === 15 && q.json?.tiers?.[1]?.pct === 10 && q.json?.prices?.delegate?.list === (earlyG ? 2499 : 3999) && q.json?.prices?.vip?.list === 12999, q.text);
  q = await post('/api/agent-summit/group', { pass: 'delegate', buyer: BUY, members: ppl(6, 'd'), consent: 'yes' });
  check('before group_orders exists a group booking says it opens shortly and charges nothing', q.status === 503 && /register@bharataiinnovation\.com/.test(q.json?.error || '') && rows("SELECT COUNT(*) AS n FROM payment_orders WHERE pass_type LIKE 'Group booking:%'")[0].n === 0, q.text);
  db.exec(readFileSync(new URL('../../migrations/0059_group_orders.sql', import.meta.url), 'utf8'));
  q = await post('/api/agent-summit/group', { pass: 'delegate', buyer: BUY, members: ppl(4, 'd'), consent: 'yes' });
  check('four people is not a group', q.status === 400 && q.json?.field === 'members' && /5 passes or more/.test(q.json?.error || ''), q.text);
  const dupe = ppl(6, 'd'); dupe[3].email = dupe[1].email;
  q = await post('/api/agent-summit/group', { pass: 'delegate', buyer: BUY, members: dupe, consent: 'yes' });
  check('the same email twice is refused on that person', q.status === 400 && q.json?.row === 4, q.text);
  const holder = ppl(6, 'd'); holder[2] = { name: 'Neha Iyer', email: 'neha@agentco.example.com', mobile: '98200 33333' };
  q = await post('/api/agent-summit/group', { pass: 'delegate', buyer: BUY, members: holder, consent: 'yes' });
  check('someone who already has a paid pass is refused by number', q.status === 409 && q.json?.row === 3 && /already has a Delegate Pass/.test(q.json?.error || ''), q.text);
  q = await post('/api/agent-summit/group', { pass: 'academic', buyer: BUY, members: ppl(6, 'd'), consent: 'yes' });
  check('the Academic Pass is not a group pass', q.status === 400 && q.json?.field === 'pass', q.text);

  q = await post('/api/agent-summit/group', { pass: 'delegate', buyer: BUY, members: ppl(6, 'd'), consent: 'yes', billing: { legal_name: 'TeamCo Pvt Ltd', gstin: '', address: '' } }, '10.6.6.6', 'https://aiagentssummit.org');
  const unitD = Math.round((earlyG ? 2499 : 3999) * 0.9);
  const go = rows("SELECT * FROM payment_orders WHERE pass_type = 'Group booking: 6 x Delegate Pass'")[0] || {};
  const gbase = unitD * 100 * 6;
  check('six Delegate Passes: one event-3 order at 10% off each, plus 18% GST, checkout on bharataiinnovation.com',
    q.status === 200 && go.event_id === 3 && go.base_paise === gbase && go.gst_paise === Math.round(gbase * 0.18) && go.amount_paise === gbase + Math.round(gbase * 0.18) && q.json?.pct === 10 && /^https:\/\/bharataiinnovation\.com\/pay\/ccavenue\//.test(q.json?.pay_url || ''), q.text + ' ' + JSON.stringify(go));
  check('nobody on the list is registered before the money lands', rows("SELECT COUNT(*) AS n FROM attendees WHERE email LIKE 'pd%@teamco.example.com'")[0].n === 0
    && rows("SELECT status FROM group_orders WHERE order_id = ?", [go.order_id])[0]?.status === 'held', '');
  const gco = await hit(new URL(q.json.pay_url).pathname);
  check('the checkout page names the group booking and the summit', gco.status === 200 && /Group booking: 6 x Delegate Pass/.test(gco.text) && /AI Agent Summit 2027/.test(gco.text), gco.text.slice(0, 300));
  const mumbaiBefore = rows('SELECT COUNT(*) AS n FROM attendees WHERE event_id = 1')[0].n;
  mail = [];
  q = await hit('/pay/ccavenue/return', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ encResp: kitEncrypt(gatewayAnswer(SECRET, go)) }).toString() });
  await settled();
  const team6 = rows("SELECT * FROM attendees WHERE email LIKE 'pd%@teamco.example.com' ORDER BY id");
  check('paid: each of the six has a paid Delegate Pass for event 3, with lunch, and Mumbai is untouched',
    team6.length === 6 && team6.every((a) => a.event_id === 3 && a.badge_type === 'Delegate Pass' && a.payment_status === 'paid' && a.lunch_inclusion === 'Yes' && a.registration_source === 'agent-summit-group' && a.company === 'TeamCo')
      && rows('SELECT COUNT(*) AS n FROM attendees WHERE event_id = 1')[0].n === mumbaiBefore && rows("SELECT status FROM group_orders WHERE order_id = ?", [go.order_id])[0]?.status === 'paid', JSON.stringify(team6.map((a) => [a.badge_type, a.payment_status, a.event_id])));
  check('each person is emailed their pass, the payer gets the payment email, the team is told',
    team6.every((a) => to(a.email).some((m) => /^Your Delegate Pass for AI Agent Summit 2027 is confirmed$/.test(m.Content.Subject) && /Ravi Kumar of TeamCo/.test(bodyOf(m))))
      && to('ravi@teamco.example.com').some((m) => /^Payment received: 6 Delegate Passes for AI Agent Summit 2027$/.test(m.Content.Subject) && /10% off/.test(bodyOf(m)))
      && mail.some((m) => /^Group paid, AI Agent Summit: TeamCo, 6 Delegate Passes, Rs /.test(m.Content.Subject)) && !mail.some((m) => /Save the Bharat AI app/i.test(bodyOf(m))), mail.map((m) => m.Content.Subject).join(' | '));
  const gres = await hit(q.location ? new URL(q.location, 'https://bharataiinnovation.com').pathname + new URL(q.location, 'https://bharataiinnovation.com').search : '/pay/result');
  check('the result page confirms the group', gres.status === 200 && /6 Delegate Passes<\/?[^>]*>? for AI Agent Summit 2027 are confirmed|6 Delegate Passes for AI Agent Summit 2027 are confirmed/.test(gres.text), (q.location || '') + ' ' + gres.text.slice(0, 300));
  q = await hit('/api/admin/agent-summit/overview', { headers: AUTHJ });
  const salesNow = q.json?.sales || {};
  q = await hit('/api/admin/agent-summit/groups', { headers: AUTHJ });
  check('Admin -> Group passes lists the booking, paid, with its six people', q.json?.ready === true && q.json?.groups?.[0]?.qty === 6 && q.json?.groups?.[0]?.status === 'paid' && q.json?.groups?.[0]?.members?.length === 6 && q.json?.groups?.[0]?.pct === 10, q.text.slice(0, 300));
  check('the desk counts six passes for the group, not one', Number(salesNow.passes_paid) >= 7, JSON.stringify(salesNow));
  q = await hit('/api/admin/agent-summit/groups');
  check('the group list needs Admin', q.status === 401 || q.status === 403, String(q.status));

  q = await post('/api/agent-summit/group', { pass: 'vip', buyer: BUY, members: ppl(10, 'v'), consent: 'yes' }, '10.6.6.7');
  const gv = rows("SELECT * FROM payment_orders WHERE pass_type = 'Group booking: 10 x VIP Pass'")[0] || {};
  const vbase = Math.round(12999 * 0.85) * 100 * 10;
  check('ten VIP Passes are 15% off each', q.status === 200 && q.json?.pct === 15 && gv.base_paise === vbase && gv.amount_paise === vbase + Math.round(vbase * 0.18), q.text + ' ' + JSON.stringify(gv));

  // Tours: before 0070, a pass holder is told the walks are not set; a Visitor cannot book.
  q = await post('/api/agent-summit/tours/sign-in', { email: 'pd1@teamco.example.com', mobile: team6[0].mobile }, '10.7.7.7');
  check('before 0070 a Delegate pass holder signs in and is told the walks are not set yet', q.status === 200 && q.json?.ready === false && q.json?.name === 'Person', q.text);
  q = await post('/api/agent-summit/tours/sign-in', { email: 'asha.rao@example.com', mobile: '98200 11111' }, '10.7.7.7');
  check('a Visitor Pass cannot book a guided walk', q.status === 403 && q.json?.code === 'not_eligible', q.text);
  q = await post('/api/agent-summit/tours/sign-in', { email: 'pd1@teamco.example.com', mobile: '90000 00000' }, '10.7.7.7');
  check('the wrong mobile is not a sign-in', q.status === 404, q.text);
  q = await hit('/api/admin/agent-summit/tours', { headers: AUTHJ });
  check('before 0070 Admin -> Tours names the migration to run', q.json?.ready === false && /0070_summit_tours/.test(q.json?.migration || ''), q.text);
  db.exec(readFileSync(new URL('../../migrations/0070_summit_tours.sql', import.meta.url), 'utf8'));
  db.exec(readFileSync(new URL('../../migrations/0070_summit_tours.sql', import.meta.url), 'utf8'));
  check('migration 0070 runs twice without error', true);
  q = await hit('/api/admin/agent-summit/tours', { method: 'POST', headers: AUTHJ, body: JSON.stringify({ theme: 'Finance agents', starts_at: '25:00' }) });
  check('a walk needs a real time', q.status === 400, q.text);
  await hit('/api/admin/agent-summit/tours', { method: 'POST', headers: AUTHJ, body: JSON.stringify({ theme: 'Finance agents', starts_at: '11:30', minutes: 45, capacity: 1, meet_at: 'Hall 1 entrance', guide: 'Priya' }) });
  await hit('/api/admin/agent-summit/tours', { method: 'POST', headers: AUTHJ, body: JSON.stringify({ theme: 'Voice agents', starts_at: '15:00', capacity: 10 }) });
  const tid = rows("SELECT id FROM summit_tours WHERE theme = 'Finance agents'")[0]?.id;
  q = await post('/api/agent-summit/tours/sign-in', { email: 'pd1@teamco.example.com', mobile: team6[0].mobile }, '10.7.7.8');
  const tok1 = q.json?.token;
  check('after sign-in the pass holder sees the walks with their times and seats', q.json?.ready === true && q.json?.tours?.length === 2 && q.json.tours[0].starts_at === '11:30' && q.json.tours[0].seats_left === 1 && q.json?.booked === null, q.text);
  mail = [];
  q = await post('/api/agent-summit/tours/book', { t: tok1, tour_id: tid });
  await settled();
  check('booking a walk saves it and emails the time and the meeting point', q.status === 200 && q.json?.booked === tid && to('pd1@teamco.example.com').some((m) => /^Booked: Finance agents, 11:30 at AI Agent Summit 2027$/.test(m.Content.Subject) && /Hall 1 entrance/.test(bodyOf(m))), q.text);
  q = await post('/api/agent-summit/tours/sign-in', { email: 'pd2@teamco.example.com', mobile: team6[1].mobile }, '10.7.7.8');
  const tok2 = q.json?.token;
  q = await post('/api/agent-summit/tours/book', { t: tok2, tour_id: tid });
  check('a full walk is refused and the list comes back', q.status === 409 && q.json?.code === 'full' && Array.isArray(q.json?.tours), q.text);
  q = await post('/api/agent-summit/tours/book', { t: tok1.replace(/.$/, (ch) => (ch === 'a' ? 'b' : 'a')), tour_id: tid });
  check('a changed sign-in token is refused', q.status === 401, q.text);
  q = await post('/api/agent-summit/tours/book', { t: tok1, cancel: true });
  check('cancelling frees the seat', q.status === 200 && q.json?.booked === null && q.json?.tours?.find((t) => t.id === tid)?.seats_left === 1, q.text);
  q = await hit('/api/admin/agent-summit/tours', { headers: AUTHJ });
  check('Admin -> Tours lists the walks and who is booked', q.json?.ready === true && q.json?.tours?.length === 2, q.text.slice(0, 200));
  q = await hit('/api/admin/agent-summit/tours/' + tid + '/delete', { method: 'POST', headers: AUTHJ });
  check('a walk with nobody booked can be deleted', q.status === 200 && rows('SELECT COUNT(*) AS n FROM summit_tours')[0].n === 1, q.text);

  // Partner problems: a partner and a prize, shown on the board and first.
  const pid2 = rows("SELECT id FROM inquiries WHERE inquiry_type = 'agent_problem' ORDER BY id LIMIT 1")[0]?.id;
  await hit('/api/admin/agent-summit/problems/' + pid2 + '/publish', { method: 'POST', headers: AUTHJ, body: JSON.stringify({ publish: true, partner: 'BigBank', prize: 'Rs 1,00,000 for the best agent' }) });
  q = await hit('/api/agent-summit/problems');
  const pp = (q.json?.problems || []).find((p) => p.id === pid2);
  check('a partner problem shows the partner and the prize on the board', pp?.partner === 'BigBank' && pp?.prize === 'Rs 1,00,000 for the best agent', q.text.slice(0, 300));
  await hit('/api/admin/agent-summit/problems/' + pid2 + '/publish', { method: 'POST', headers: AUTHJ, body: JSON.stringify({ publish: true, partner: '', prize: '' }) });
  q = await hit('/api/agent-summit/problems');
  check('clearing the partner and prize takes them off', !(q.json?.problems || []).find((p) => p.id === pid2)?.prize, q.text.slice(0, 200));

  // The pages.
  const gp = readFileSync(new URL('group.html', sdir), 'utf8'), tp = readFileSync(new URL('tours.html', sdir), 'utf8');
  const pt = readFileSync(new URL('partners.html', sdir), 'utf8'), atp = readFileSync(new URL('attend.html', sdir), 'utf8');
  check('the group and tours pages have the shared footer, the current assets and no em dash',
    [gp, tp].every((s) => /class="foot-status"/.test(s) && /site\.css\?v=20261130e/.test(s) && /site\.js\?v=20261227r/.test(s) && !s.includes('—')) && /data-group-form/.test(gp) && /data-routes/.test(tp) && /data-tours-sign/.test(tp), '');
  check('the tours page shows no walk times before sign-in', !/\b\d{1,2}:\d{2}\b/.test(tp.slice(tp.indexOf('<main'), tp.indexOf('</main>'))), '');
  check('the partners page sells the named items at Rs 1,50,000 each', ['Wi-Fi partner', 'Coffee bar', 'Summit app partner', 'Charging lounge', 'Agent tours partner', 'A partner problem with a prize', 'Lanyards and badges']
    .every((n) => new RegExp('<b>' + n + '</b><span class="p">₹1,50,000</span>').test(pt)), '');
  check('the Attend page states the group rate and links the group page', /href="\/ai-agent-summit\/group">Group passes<\/a>: 10% off each Delegate or VIP Pass for 5 to 9 people, 15% off for 10 or more/.test(atp) && !/team pricing/.test(atp), '');
}

// ---- Masterclass seats (30 Nov 2026) ----
{
  const AUTHM = { Authorization: 'Bearer smoke-admin', 'Content-Type': 'application/json' };
  const ASHA = { email: 'asha.rao@example.com', mobile: '98200 11111' };
  let q = await hit('/api/agent-summit/masterclasses');
  check('the masterclasses list: five, Rs 4,999 + 18% GST, 60 seats each, and no times in public',
    q.json?.masterclasses?.length === 5 && q.json?.price_inr === 4999 && q.json?.total_inr === 5898.82 && q.json?.seats === 60 && q.json?.ready === false
      && q.json.masterclasses.every((m) => m.seats_left === 60 && !('time' in m)) && !/\d{1,2}:\d{2}/.test(q.text), q.text);
  q = await post('/api/agent-summit/masterclass', { masterclass: 'sheets', ...ASHA, consent: 'yes' }, '10.8.8.1');
  check('before 0071 a seat says seats open shortly and charges nothing', q.status === 503 && rows("SELECT COUNT(*) AS n FROM payment_orders WHERE pass_type LIKE 'Masterclass seat:%'")[0].n === 0, q.text);
  q = await hit('/api/admin/agent-summit/masterclasses', { headers: AUTHM });
  check('before 0071 Admin -> Masterclasses names the migration', q.json?.ready === false && /0071_summit_masterclasses/.test(q.json?.migration || ''), q.text.slice(0, 200));
  db.exec(readFileSync(new URL('../../migrations/0071_summit_masterclasses.sql', import.meta.url), 'utf8'));
  db.exec(readFileSync(new URL('../../migrations/0071_summit_masterclasses.sql', import.meta.url), 'utf8'));
  check('migration 0071 runs twice without error', true);

  q = await post('/api/agent-summit/masterclass', { masterclass: 'nope', ...ASHA, consent: 'yes' }, '10.8.8.1');
  check('an unknown masterclass is refused', q.status === 400 && q.json?.field === 'masterclass', q.text);
  q = await post('/api/agent-summit/masterclass', { masterclass: 'sheets', email: 'nobody@example.com', mobile: '98777 40009', consent: 'yes' }, '10.8.8.1');
  check('no pass, no seat: pointed to get a pass', q.status === 404 && q.json?.code === 'no_pass', q.text);
  q = await post('/api/agent-summit/masterclass', { masterclass: 'sheets', email: ASHA.email, mobile: '90000 00001', consent: 'yes' }, '10.8.8.1');
  check('the right email with the wrong mobile is not a pass', q.status === 404 && q.json?.code === 'no_pass', q.text);
  await post('/api/agent-summit/pass', { pass: 'delegate', first_name: 'Kiran', last_name: 'Desai', email: 'kiran@mcco.example.com', phone: '98777 40001', organization: 'McCo', job_title: 'CTO', city: 'Mumbai', consent: 'yes' }, '10.8.8.2');
  q = await post('/api/agent-summit/masterclass', { masterclass: 'sheets', email: 'kiran@mcco.example.com', mobile: '98777 40001', consent: 'yes' }, '10.8.8.1');
  check('an unpaid Delegate Pass has to be paid before a seat', q.status === 409 && q.json?.code === 'pass_unpaid', q.text);

  const ashaBefore = rows('SELECT badge_type, payment_status FROM attendees WHERE email = ?', [ASHA.email])[0];
  q = await post('/api/agent-summit/masterclass', { masterclass: 'sheets', ...ASHA, consent: 'yes' }, '10.8.8.3', 'https://aiagentssummit.org');
  const mo = rows("SELECT * FROM payment_orders WHERE pass_type = 'Masterclass seat: Developing AI agents with Excel and Google Sheets'")[0] || {};
  check('a Visitor Pass holder starts a seat: one event-3 order of Rs 4,999 + 18% GST, checkout on bharataiinnovation.com, the seat held',
    q.status === 200 && mo.event_id === 3 && mo.base_paise === 499900 && mo.gst_paise === 89982 && mo.amount_paise === 589882 && /^https:\/\/bharataiinnovation\.com\/pay\/ccavenue\//.test(q.json?.pay_url || '')
      && rows('SELECT status FROM summit_masterclass_seats WHERE order_id = ?', [mo.order_id])[0]?.status === 'held', q.text + ' ' + JSON.stringify(mo));
  q = await hit('/api/agent-summit/masterclasses');
  check('a held seat counts against the 60', q.json?.masterclasses?.find((m) => m.key === 'sheets')?.seats_left === 59, q.text);
  const mco = await hit(new URL((await post('/api/agent-summit/masterclass', { masterclass: 'sheets', ...ASHA, consent: 'yes' }, '10.8.8.3')).json.pay_url).pathname);
  check('starting again replaces the open payment rather than holding two seats',
    rows("SELECT COUNT(*) AS n FROM summit_masterclass_seats WHERE status = 'held' AND masterclass = 'sheets'")[0].n === 1 && /Masterclass seat: Developing AI agents with Excel and Google Sheets/.test(mco.text), mco.text.slice(0, 200));
  const mo2 = rows("SELECT o.* FROM payment_orders o JOIN summit_masterclass_seats s ON s.order_id = o.order_id WHERE s.status = 'held'")[0] || {};
  mail = [];
  q = await hit('/pay/ccavenue/return', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ encResp: kitEncrypt(gatewayAnswer(SECRET, mo2)) }).toString() });
  await settled();
  const ashaAfter = rows('SELECT badge_type, payment_status FROM attendees WHERE email = ?', [ASHA.email])[0];
  check('paid: the seat is paid and the pass is untouched',
    rows('SELECT status FROM summit_masterclass_seats WHERE order_id = ?', [mo2.order_id])[0]?.status === 'paid' && JSON.stringify(ashaAfter) === JSON.stringify(ashaBefore), JSON.stringify([ashaBefore, ashaAfter]));
  const seatMail = to(ASHA.email).find((m) => /^Your seat in Developing AI agents with Excel and Google Sheets: AI Agent Summit 2027$/.test(m.Content.Subject));
  check('the seat holder is emailed the masterclass, its time and the lead; the team is told the count',
    !!seatMail && /11:15 to 12:45 IST/.test(bodyOf(seatMail)) && /Dr\. Ashish Tendulkar/.test(bodyOf(seatMail)) && !/Save the Bharat AI app/i.test(bodyOf(seatMail))
      && mail.some((m) => /^Masterclass seat paid: Developing AI agents with Excel and Google Sheets, .*seat 1 of 60$/.test(m.Content.Subject)), mail.map((m) => m.Content.Subject).join(' | '));
  const mres = await hit(q.location ? new URL(q.location, 'https://bharataiinnovation.com').pathname + new URL(q.location, 'https://bharataiinnovation.com').search : '/pay/result');
  check('the result page confirms the seat and gives its time', mres.status === 200 && /Developing AI agents with Excel and Google Sheets/.test(mres.text) && /11:15 to 12:45 IST/.test(mres.text), (q.location || '') + ' ' + mres.text.slice(0, 300));
  check('the receipt names the masterclass seat', rows('SELECT item_desc FROM invoices WHERE order_ref = ?', [mo2.order_id])[0]?.item_desc === 'Masterclass seat: Developing AI agents with Excel and Google Sheets - AI Agent Summit 2027',
    JSON.stringify(rows('SELECT item_desc FROM invoices WHERE order_ref = ?', [mo2.order_id])));
  q = await post('/api/agent-summit/masterclass', { masterclass: 'sheets', ...ASHA, consent: 'yes' }, '10.8.8.4');
  check('one seat a person in each masterclass', q.status === 409 && q.json?.code === 'has_seat', q.text);
  q = await hit('/api/admin/agent-summit/overview', { headers: AUTHM });
  const passesNow = Number(q.json?.sales?.passes_paid);
  q = await hit('/api/admin/agent-summit/masterclasses', { headers: AUTHM });
  const sh = q.json?.masterclasses?.find((m) => m.key === 'sheets');
  check('Admin -> Masterclasses lists the paid seat with its time', q.json?.ready === true && sh?.paid === 1 && sh?.people?.[0]?.email === ASHA.email && sh?.time === '11:15 to 12:45', q.text.slice(0, 300));
  q = await hit('/api/admin/agent-summit/masterclasses');
  check('the masterclass list needs Admin', q.status === 401 || q.status === 403, String(q.status));

  // Full: 60 seats paid, the 61st is refused.
  for (let i = 0; i < 60; i++) db.run("INSERT INTO summit_masterclass_seats (event_id, masterclass, attendee_id, order_id, status) VALUES (3, 'voice', ?, ?, 'paid')", [100000 + i, 'FILL-' + i]);
  q = await post('/api/agent-summit/masterclass', { masterclass: 'voice', ...ASHA, consent: 'yes' }, '10.8.8.5');
  check('a full masterclass is refused and says so', q.status === 409 && q.json?.code === 'full', q.text);
  q = await hit('/api/agent-summit/masterclasses');
  check('the page shows it full', q.json?.masterclasses?.find((m) => m.key === 'voice')?.seats_left === 0, q.text);
  q = await hit('/api/admin/agent-summit/overview', { headers: AUTHM });
  check('a seat is not counted as a pass on the desk', Number(q.json?.sales?.passes_paid) === passesNow, '');

  // Admin -> Workshops on the summit tab (30 Nov 2026): name a lead, move a paid seat, never past 60.
  q = await hit('/api/admin/agent-summit/masterclasses/lead', { method: 'POST', headers: AUTHM, body: JSON.stringify({ key: 'leaders', lead: 'Priya Raman' }) });
  const pub = await hit('/api/agent-summit/masterclasses');
  check('a lead named in Admin shows on the masterclasses page', q.status === 200 && pub.json?.masterclasses?.find((m) => m.key === 'leaders')?.lead === 'Priya Raman'
    && pub.json?.masterclasses?.find((m) => m.key === 'sheets')?.lead === 'Dr. Ashish Tendulkar', q.text + ' ' + pub.text.slice(0, 200));
  const seatOwner = rows("SELECT attendee_id FROM summit_masterclass_seats WHERE masterclass = 'sheets' AND status = 'paid' ORDER BY id LIMIT 1")[0]?.attendee_id;
  const move = (o) => hit('/api/admin/agent-summit/masterclasses/move', { method: 'POST', headers: AUTHM, body: JSON.stringify(o) });
  q = await move({ attendee_id: seatOwner, from: 'sheets', to: 'voice' });
  check('a seat cannot move into a full masterclass', q.status === 409 && /full/.test(q.json?.error || ''), q.text);
  mail = [];
  q = await move({ attendee_id: seatOwner, from: 'sheets', to: 'leaders' });
  await settled();
  const mv = mail.find((m) => /Your masterclass seat has moved: AI agents for business leaders/.test(m.Content.Subject));
  check('a paid seat moves, and the person is told with the new time and lead', q.status === 200 && q.json?.emailed === true && rows("SELECT masterclass FROM summit_masterclass_seats WHERE attendee_id = ? AND status = 'paid'", [seatOwner]).map((r) => r.masterclass).join() === 'leaders'
    && !!mv && /09:30 to 11:00 IST/.test(bodyOf(mv)) && /Priya Raman/.test(bodyOf(mv)) && !/IDFC|data-partners-block/.test(bodyOf(mv)), q.text + ' ' + mail.map((m) => m.Content.Subject).join(' | '));
  q = await move({ attendee_id: seatOwner, from: 'sheets', to: 'leaders' });
  check('moving a seat that has already moved says so', q.status === 404, q.text);
  q = await hit('/api/admin/agent-summit/masterclasses/move', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ attendee_id: seatOwner, from: 'leaders', to: 'sheets' }) });
  check('moving a seat needs Admin', q.status === 401 || q.status === 403, String(q.status));
  const adminJs = (await hit('/admin.js')).text;
  check('Workshops on the summit tab is the masterclasses screen', /if \(EID === 3\) return loadSummitMasterclasses\(\);/.test(adminJs) && /function summitMcMove\(sel\)/.test(adminJs) && /function summitMcCsv\(\)/.test(adminJs), '');

  const mp = readFileSync(new URL('../../public/ai-agent-summit/masterclasses.html', import.meta.url), 'utf8');
  const main = mp.slice(mp.indexOf('<main'), mp.indexOf('</main>'));
  check('the masterclasses page has the booking form, the current assets, no times and no em dash',
    /data-mc-form/.test(mp) && /site\.js\?v=20261227r/.test(mp) && !/\b\d{1,2}:\d{2}\b/.test(main) && !mp.includes('—') && !/Seats open soon/.test(mp), '');
}

// ---- Submissions on the summit tab (1 Dec 2026): a showcase company's emailed team and logo ----
{
  db.exec(readFileSync(new URL('../../migrations/0055_inbox_submissions.sql', import.meta.url), 'utf8'));
  env.ATTENDEE_EXPORT_SECRET = 'summit-sub-secret';
  const appId = rows("SELECT id FROM inquiries WHERE inquiry_type = 'agent_showcase' AND json_valid(metadata) AND json_extract(metadata, '$.paid_order') IS NOT NULL ORDER BY id LIMIT 1")[0]?.id;
  const contact = rows('SELECT email FROM inquiries WHERE id = ?', [appId])[0]?.email;
  const push = (o) => hit('/api/external/inbox-submissions', { method: 'POST', headers: { Authorization: 'Bearer summit-sub-secret', 'Content-Type': 'application/json' }, body: JSON.stringify(o) });
  const text = ['Hi team,', '', 'Here is who is coming for our showcase:', '1. Kabir Das - Agent Engineer - kabir.das@agentco.example.com', '', 'Thanks,', 'Neha'].join('\n');
  let r = await push({ source_id: 'summit-team-1', from_email: contact, from_name: 'Neha Shah', to_email: 'info@bharataiinnovation.com', subject: 'Our team for the AI Agent Summit', text, received_at: new Date().toISOString() });
  const s = rows('SELECT * FROM inbox_submissions WHERE source_id = ?', ['summit-team-1'])[0] || {};
  const sm = JSON.parse(s.matches || '{}');
  check('an email from a showcase contact is filed under the summit, matched to the company for sure', r.status === 201 && s.event_id === 3 && s.kind === 'team' && (sm.exhibitors || [])[0]?.id === -appId && (sm.exhibitors || [])[0]?.sure === true, r.text + ' ' + JSON.stringify(sm.exhibitors));
  const l3 = await hit('/api/admin/inbox-submissions?status=new', { headers: { ...AUTH, 'X-Admin-Event': '3' } }), l1 = await hit('/api/admin/inbox-submissions?status=new', { headers: AUTH });
  check('Admin, Submissions on the summit tab shows it; the Mumbai tab does not', (l3.json?.rows || []).some((x) => x.id === s.id) && !(l1.json?.rows || []).some((x) => x.id === s.id), l3.text.slice(0, 200));
  const people = (sm.people || []).filter((p) => p.email === 'kabir.das@agentco.example.com');
  r = await hit('/api/admin/inbox-submissions/' + s.id + '/apply', { method: 'POST', headers: AUTH, body: JSON.stringify({ what: 'team', exhibitor_id: -appId, people }) });
  const kabir = rows("SELECT badge_type, registration_source FROM attendees WHERE event_id = 3 AND email = 'kabir.das@agentco.example.com'")[0] || {};
  check('applying the list puts the person on the company\'s team passes (no mobile needed from an email)', r.status === 200 && kabir.badge_type === 'Exhibitor' && kabir.registration_source === 'agent-summit-team:' + appId, r.text.slice(0, 200) + ' ' + JSON.stringify(kabir));
  // A logo: filed by hand here (no file store in this test), applied and undone.
  db.run("INSERT INTO inbox_submissions (event_id, source, source_id, from_email, subject, received_at, kind, attachments, matches) VALUES (3, 'aimailpilot', 'summit-logo-1', ?, 'Our logo', ?, 'logo', ?, '{}')",
    [contact, new Date().toISOString(), JSON.stringify([{ key: 'submissions/20261201-x/1-logo.png', filename: 'logo.png', mime: 'image/png', size: 4000, w: 400, h: 400, use: 'logo', hash: 'h1' }])]);
  const lid = rows("SELECT id FROM inbox_submissions WHERE source_id = 'summit-logo-1'")[0].id;
  r = await hit('/api/admin/inbox-submissions/' + lid + '/apply', { method: 'POST', headers: AUTH, body: JSON.stringify({ what: 'logo', exhibitor_id: -appId, file: 0 }) });
  db.run("UPDATE inquiries SET metadata = json_set(metadata, '$.listed_at', datetime('now')) WHERE id = ?", [appId]);
  const dirNow = await hit('/api/agent-summit/companies');
  const card = (dirNow.json?.companies || []).find((x) => x.id === appId) || {};
  check('the logo goes on the company and shows in the agent directory', r.status === 200 && /\/api\/uploads\/submissions\/20261201-x\/1-logo\.png$/.test(card.logo || ''), r.text.slice(0, 200) + ' ' + JSON.stringify(card));
  r = await hit('/api/admin/inbox-submissions/' + lid + '/undo', { method: 'POST', headers: AUTH, body: JSON.stringify({ index: 0 }) });
  const after = JSON.parse(rows('SELECT metadata FROM inquiries WHERE id = ?', [appId])[0].metadata || '{}');
  check('and one click takes it off again', r.status === 200 && !after.logo_url, r.text.slice(0, 160));
  const sj = readFileSync(new URL('../../public/ai-agent-summit/assets/site.js', import.meta.url), 'utf8');
  check('the directory draws the company\'s own logo first', /c\.logo \|\| ''/.test(sj) && /escH\(c\.logo\)/.test(sj), '');
}

// ---- Booth leads for showcase teams (1 Dec 2026): scan, console, Admin -> Booth Leads ----
{
  const crypto = require('crypto');
  const cookieOf = (id) => { const exp = Math.floor(Date.now() / 1000) + 3600; return 'bai_session=' + id + '.' + exp + '.' + crypto.createHmac('sha256', SECRET).update(id + '.' + exp).digest('hex'); };
  const passOf = (id) => id + '.' + crypto.createHmac('sha256', env.PASS_SECRET || env.SESSION_SECRET).update('pass:' + id).digest('hex').slice(0, 24);
  const appId = rows("SELECT id FROM inquiries WHERE inquiry_type = 'agent_showcase' AND json_valid(metadata) AND json_extract(metadata, '$.paid_order') IS NOT NULL ORDER BY id LIMIT 1")[0]?.id;
  const sara = rows("SELECT id FROM attendees WHERE event_id = 3 AND email = 'sara@agentco.example.com'")[0]?.id;
  const kabir = rows("SELECT id FROM attendees WHERE event_id = 3 AND email = 'kabir.das@agentco.example.com'")[0]?.id;
  const visitor = rows("SELECT id FROM attendees WHERE event_id = 3 AND email = 'meera@mumbai.example.com'")[0]?.id;
  const mumbai = rows("SELECT id FROM attendees WHERE event_id = 1 AND email = 'zoya@mumbai.example.com'")[0]?.id;
  const scan = (by, who, extra = {}) => hit('/api/exhibitor/leads/scan', { method: 'POST', headers: { Cookie: cookieOf(by), 'Content-Type': 'application/json' }, body: JSON.stringify({ token: passOf(who), ...extra }) });
  db.exec(readFileSync(new URL('../../migrations/0051_leads_and_daily_checkins.sql', import.meta.url), 'utf8'));
  let r = await scan(sara, visitor, { rating: 'hot', note: 'Wants a pilot in Q2' });
  const lead = rows('SELECT * FROM exhibitor_leads WHERE attendee_id = ? AND exhibitor_id = ?', [visitor, -appId])[0] || {};
  check('someone on a showcase team scans a visitor\'s summit pass: a lead for the company', r.status === 200 && r.json?.success && lead.event_id === 3 && lead.rating === 'hot' && /pilot/.test(lead.note), r.text.slice(0, 200));
  r = await scan(kabir, sara);
  check('a teammate\'s pass is not saved, and says why', r.status === 400 && r.json?.own === true, r.text);
  r = await scan(sara, mumbai);
  check('a Mumbai pass is not a lead at the summit', r.status === 400 && /not for this event/.test(r.json?.error || ''), r.text);
  r = await hit('/api/exhibitor/leads', { headers: { Cookie: cookieOf(kabir) } });
  check('the team\'s lead console shows the lead, whoever scanned it', r.status === 200 && r.json?.exhibitor?.id === -appId && (r.json?.leads || []).some((l) => l.rating === 'hot'), r.text.slice(0, 200));
  const sp = await hit('/exhibitor/scan', { headers: { Cookie: cookieOf(sara) } }, 'https://aiagentssummit.org');
  check('the scan page opens for the team on the summit site', sp.status === 200 && /InvoiceBot|AgentCo/.test(sp.text), String(sp.status));
  const bl = await hit('/api/admin/booth-leads', { headers: { ...AUTH, 'X-Admin-Event': '3' } });
  const row = (bl.json?.exhibitors || []).find((x) => x.id === -appId) || {};
  check('Admin, Booth Leads on the summit tab lists the company with its team and leads', bl.status === 200 && row.team === 2 && row.leads === 1 && row.hot === 1 && bl.json?.totals?.leads === 1, bl.text.slice(0, 200));
  mail = [];
  r = await hit('/api/admin/booth-leads/' + (-appId) + '/guide', { method: 'POST', headers: AUTH, body: '{}' });
  check('the scanning guide goes to the team, in the summit\'s words', r.status === 200 && r.json?.sent === 2 && to('sara@agentco.example.com').some((m) => /Capture leads at your booth: AI Agent Summit 2027/.test(m.Content.Subject) && /aiagentssummit\.org\/app/.test(bodyOf(m)) && !/IDFC|data-partners-block/.test(bodyOf(m))), r.text.slice(0, 200));
  r = await hit('/api/admin/booth-leads/' + (-appId) + '/guide', { method: 'POST', headers: AUTH, body: '{}' });
  check('and only once, unless sent again on purpose', r.status === 409 && r.json?.already === true, r.text);
  const js = (await hit('/admin.js')).text;
  check('Booth Leads follows the tab; Rooms on the summit says it has no boardrooms', !/MUMBAI_ONLY_SECTIONS = \[[^\]]*'boothleads'/.test(js) && /The AI Agent Summit has no boardrooms to book/.test(js), '');
}

// ---- After the Event on the summit tab (1 Dec 2026): the survey and the companies' results ----
{
  db.exec(readFileSync(new URL('../../migrations/0057_feedback.sql', import.meta.url), 'utf8'));
  const sa = (path, o) => hit(path, { method: 'POST', headers: AUTH, body: JSON.stringify(o || {}) });
  let r = await hit('/api/admin/agent-summit/feedback/preview', { headers: AUTH });
  check('the survey email is the summit\'s, with no partners block', r.status === 200 && /AI Agent Summit 2027/.test(r.json?.subject || '') && /aiagentssummit\.org\/ai-agent-summit\/feedback\?preview=1/.test(r.json?.html || '') && !/IDFC|data-partners-block|Delhi/.test(r.json?.html || ''), r.text.slice(0, 200));
  mail = [];
  r = await sa('/api/admin/agent-summit/feedback/test', { to: 'team@bharataiinnovation.com' });
  check('a test goes to one address', r.status === 200 && mail.length === 1 && /^\[Test\] Two minutes/.test(mail[0]?.Content.Subject || ''), r.text);
  const d0 = await sa('/api/admin/agent-summit/feedback/send', { dry: true, audience: 'all' });
  r = await sa('/api/admin/agent-summit/feedback/send', { audience: 'all' });
  check('it is counted first, and refused before the evening of the day', d0.json?.to_send > 0 && r.status === 409 && /16 April 2027/.test(r.json?.error || ''), d0.text + ' ' + r.text);
  env.SUMMIT_FEEDBACK_FROM_MS = '0';
  mail = [];
  r = await sa('/api/admin/agent-summit/feedback/send', { audience: 'all' });
  const fm = mail.find((m) => /aiagentssummit\.org\/ai-agent-summit\/feedback\?a=\d+&(amp;)?k=[0-9a-f]{32}/.test(bodyOf(m)));
  check('after the day it goes to the confirmed passes, each with their own link', r.status === 200 && r.json?.sent === d0.json?.to_send && !!fm, r.text);
  const link = new URL((bodyOf(fm || { Content: { Body: [{ Content: '' }] } }).match(/https:\/\/aiagentssummit\.org\/ai-agent-summit\/feedback\?a=[^"<\s]+/) || ['https://x/?a='])[0].replace(/&amp;/g, '&'));
  const A = link.searchParams.get('a'), K = link.searchParams.get('k');
  r = await hit('/api/feedback?a=' + A + '&k=' + K, {}, 'https://aiagentssummit.org');
  check('the survey page knows them', r.status === 200 && !!r.json?.first_name && r.json?.answered === null, r.text);
  r = await hit('/api/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ a: A, k: K, recommend: 9, useful: ['exhibition', 'workshops'], met: 'several', entry: 'good', delhi: 'yes', fix: 'More live demos.' }) }, 'https://aiagentssummit.org');
  const fb = rows('SELECT * FROM feedback WHERE attendee_id = ?', [Number(A)])[0] || {};
  check('an answer is kept as the summit\'s', r.status === 200 && fb.event_id === 3 && fb.recommend === 9 && fb.delhi === 'yes', r.text + ' ' + JSON.stringify(fb));
  const s3 = await hit('/api/admin/feedback/summary', { headers: { ...AUTH, 'X-Admin-Event': '3' } }), s1 = await hit('/api/admin/feedback/summary', { headers: AUTH });
  check('the summit tab\'s results count it, as coming back next year; Mumbai\'s do not', s3.json?.answered === 1 && s3.json?.delhi_means === 'Would come back next year' && s3.json?.recommend?.average === 9 && (s1.json?.answered || 0) === 0, s3.text.slice(0, 200));
  const d1 = await sa('/api/admin/agent-summit/feedback/send', { dry: true, audience: 'all' });
  check('nobody is asked twice', d1.json?.to_send === 0, d1.text);
  delete env.SUMMIT_FEEDBACK_FROM_MS;

  const appId = rows("SELECT id FROM inquiries WHERE inquiry_type = 'agent_showcase' AND json_valid(metadata) AND json_extract(metadata, '$.paid_order') IS NOT NULL ORDER BY id LIMIT 1")[0]?.id;
  r = await hit('/api/admin/agent-summit/results', { headers: AUTH });
  const rr = (r.json?.results || []).find((x) => x.id === appId) || {};
  check('each showcase company\'s results: its leads by rating', r.status === 200 && rr.scanned === 1 && rr.hot === 1 && rr.team === 2, r.text.slice(0, 200));
  mail = [];
  r = await sa('/api/admin/agent-summit/results/' + appId + '/send');
  const rm = mail.find((m) => /^Your results from AI Agent Summit 2027/.test(m.Content.Subject));
  check('the results email goes to the contact, with the way to the leads', r.status === 200 && !!rm && /aiagentssummit\.org\/app\?action=leads/.test(bodyOf(rm)) && !/IDFC|data-partners-block|Delhi/.test(bodyOf(rm)), r.text);
  r = await sa('/api/admin/agent-summit/results/' + appId + '/send');
  check('and only once, unless sent again on purpose', r.status === 409 && r.json?.already === true, r.text);
  const js = (await hit('/admin.js')).text;
  const page = readFileSync(new URL('../../public/ai-agent-summit/feedback.html', import.meta.url), 'utf8');
  check('After the Event on the summit tab is the summit\'s screen, and its survey page is the summit\'s', /if \(EID === 3\) return loadSummitAfter\(\);/.test(js) && /name="again"/.test(page) && /site\.js\?v=20261227r/.test(page) && !page.includes('—') && !/Delhi/.test(page.slice(page.indexOf('<main'), page.indexOf('</main>'))), '');
}

// ---- Admin -> Attendees on the summit tab (2 Dec 2026): the pass Admin downloads is the summit's ----
{
  const r = await hit('/api/events/3/attendees', { headers: AUTH });
  const list = Array.isArray(r.json) ? r.json : (r.json?.attendees || []);
  check('the admin list carries each row\'s event', r.status === 200 && list.length > 0 && list.every((x) => Number(x.event_id) === 3), r.text.slice(0, 200));
  const js = (await hit('/admin.js')).text;
  check('Download Pass and the attending card are drawn in the row\'s event design', /adminDownloadPass\(\$\{JSON\.stringify\(\{id:a\.id,event_id:a\.event_id\|\|EID,/.test(js) && /adminDownloadSocialCard\(\$\{JSON\.stringify\(\{id:a\.id,event_id:a\.event_id\|\|EID,/.test(js), '');
  check('the row email, Chase Profiles and certificates do not send Mumbai\'s to a summit person', /function notifyAttendeeById\(id\) \{[^}]*?eventGuardsAction\('This email'\)/.test(js) && /async function openProfileReminderCampaign\(\) \{[^}]*?eventGuardsAction\('Chase Profiles'\)/.test(js) && /async function adminCertFor\(id, first\) \{[^}]*?if \(EID === 2\)/.test(js) && /summit: !!g\.summit/.test(js), '');
  const pr = readFileSync(new URL('../../public/js/pass-render.js', import.meta.url), 'utf8');
  check('and pass-render.js draws the summit pass for event 3', /var summit = Number\(user && user\.event_id\) === 3;/.test(pr) && /AAS-2027-/.test(pr), '');
}

// ---- The badge desk on 16 April 2027 (2 Dec 2026): it searched Mumbai's passes only ----
{
  const { createHmac } = await import('node:crypto');
  const deskSecret = env.PASS_SECRET || SECRET;
  db.run("INSERT INTO staff (id, name, username, password_hash, role) VALUES (901, 'Desk Test', 'desk-test-901', 'x', 'desk')");
  const staff = () => { const exp = Math.floor(Date.now() / 1000) + 3600; return { Cookie: 'bhai_staff=901.' + exp + '.' + createHmac('sha256', deskSecret).update('staff:901.' + exp).digest('hex') }; };
  db.run("INSERT INTO attendees (event_id, name, email, badge_type, payment_status, role) VALUES (3, 'Zubin Deskwala', 'zubin.summit@example.com', 'Visitor Pass', 'paid', 'attendee')");
  db.run("INSERT INTO attendees (event_id, name, email, badge_type, payment_status, role) VALUES (1, 'Zubin Deskwala', 'zubin.mumbai@example.com', 'Visitor Pass', 'paid', 'attendee')");
  const sid = rows("SELECT id FROM attendees WHERE email = 'zubin.summit@example.com'")[0].id;
  const aas = 'AAS-2027-' + String(sid).padStart(5, '0');
  // The worker's clock on the summit's morning, for these two calls only.
  const RealDate = Date, at = RealDate.parse('2027-04-16T10:00:00+05:30');
  let r, w;
  globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [at])); } static now() { return at; } };
  try {
    r = await hit('/api/staff/lookup?q=Zubin', { headers: staff() });
    w = await hit('/api/desk/walkin', { method: 'POST', headers: { ...staff(), 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'Walk In Summit', email: 'walkin.summit@example.com' }) });
  } finally { globalThis.Date = RealDate; }
  const res = r.json?.results || [];
  check('on 16 April the desk search finds the summit pass, not the Mumbai one, with its AAS number', r.status === 200 && res.length === 1 && res[0].ref === aas && !res[0].event, r.text.slice(0, 200));
  const wr = rows("SELECT event_id, badge_type, payment_status FROM attendees WHERE email = 'walkin.summit@example.com'")[0] || {};
  check('and a walk-in that day gets the summit\'s free Visitor Pass', w.status === 201 && /^AAS-2027-/.test(w.json?.ref || '') && wr.event_id === 3 && wr.badge_type === 'Visitor Pass' && wr.payment_status === 'paid', w.text + ' ' + JSON.stringify(wr));
  r = await hit('/api/staff/lookup?q=Zubin', { headers: staff() });
  const both = r.json?.results || [];
  check('on any other day it searches every event and says which', both.length === 2 && both.some((x) => x.event === 'AI Agent Summit 2027') && both.some((x) => x.event === 'Bharat AI Innovation 2026'), r.text.slice(0, 300));
  r = await hit('/api/staff/lookup?q=' + aas, { headers: staff() });
  check('and the AAS number on a summit pass finds its holder', (r.json?.results || [])[0]?.ref === aas, r.text.slice(0, 200));
  r = await hit('/api/desk/reissue', { method: 'POST', headers: { ...staff(), 'Content-Type': 'application/json' }, body: JSON.stringify({ id: sid }) });
  const v = await hit('/verify/' + encodeURIComponent(r.json?.token || 'x'), { headers: staff() });
  check('a reissued summit pass carries its AAS number, and its page names the summit', r.status === 200 && r.json?.ref === aas && /Pass verification - AI Agent Summit 2027/.test(v.text) && !/Innovation 2026/.test(v.text), r.text.slice(0, 200));
}

// ---- Gaps found on 2 Dec 2026: complimentary passes, the help email, the open registration route ----
{
  const { createHmac } = await import('node:crypto');
  const session = (id) => { const exp = Math.floor(Date.now() / 1000) + 3600; return 'bai_session=' + id + '.' + exp + '.' + createHmac('sha256', SECRET).update(id + '.' + exp).digest('hex'); };
  // A Delegate Pass given free in Admin is 'waived': it is a confirmed pass.
  db.run("INSERT INTO attendees (event_id, name, email, mobile, company, job_title, badge_type, payment_status, role) VALUES (3, 'Comp Delegate', 'comp.delegate@example.com', '9811100001', 'Guest Co', 'Director', 'Delegate Pass', 'waived', 'attendee')");
  const cid = rows("SELECT id FROM attendees WHERE email = 'comp.delegate@example.com'")[0].id;
  let r = await hit('/api/admin/agent-summit/passes/' + cid + '/link', { headers: AUTH });
  check('a complimentary (waived) Delegate gets an entry pass link', r.status === 200 && /summit-pass\//.test(r.text), r.text.slice(0, 200));
  r = await hit('/api/events/3/attendees', { headers: { Cookie: session(cid) } }, 'https://aiagentssummit.org');
  check('and has the networking app, as a paid Delegate does', r.status === 200 && /Comp Delegate/.test(r.text), r.status + ' ' + r.text.slice(0, 160));
  db.run("UPDATE attendees SET payment_status = 'pending' WHERE id = ?", [cid]);
  r = await hit('/api/admin/agent-summit/passes/' + cid + '/link', { headers: AUTH });
  check('an unpaid one still does not', r.status !== 200 || !/summit-pass\//.test(r.text), r.text.slice(0, 200));
  db.run("UPDATE attendees SET payment_status = 'waived' WHERE id = ?", [cid]);

  // The help email that goes by itself after a failed pass download: the summit's own.
  db.run("INSERT INTO attendees (event_id, name, email, badge_type, payment_status, role) VALUES (2, 'Delhi Helpless', 'help.delhi@example.com', 'Delegate Pass', 'paid', 'attendee')");
  const did = rows("SELECT id FROM attendees WHERE email = 'help.delhi@example.com'")[0].id;
  for (const id of [cid, did]) db.run("INSERT INTO admin_audit (actor, actor_kind, action, entity, entity_id, detail, created_at) VALUES ('app', 'public', 'pass.fail', 'attendee', ?, '{}', datetime('now', '-30 minutes'))", [String(id)]);
  mail = [];
  r = await hit('/api/cron/tick', { method: 'POST', headers: AUTH });
  const to = (m) => JSON.stringify(m.Recipients || {});
  const hm = mail.find((m) => to(m).includes('comp.delegate@example.com') && /quick steps to get it/.test(m.Content.Subject));
  const hb = hm ? bodyOf(hm) : '';
  check('a summit person stuck on their pass gets the summit\'s steps: its app, its day, no Mumbai', !!hm && /Your Delegate Pass: quick steps/.test(hm.Content.Subject) && /aiagentssummit\.org\/app\?email=/.test(hb) && /Friday 16 April 2027/.test(hb) && !/Bharat AI Innovation 2026|20&ndash;21 Nov|bharataiinnovation\.com\/app/.test(hb) && !/IDFC|data-partners-block/.test(hb), r.status + ' ' + (hm ? hb.slice(0, 300) : 'no mail: ' + mail.map((m) => m.Content.Subject).join(' | ')));
  check('and a Delhi person is not sent Mumbai\'s', !mail.some((m) => to(m).includes('help.delhi@example.com')), mail.map((m) => to(m) + ' ' + m.Content.Subject).join(' | ').slice(0, 300));

  // The summit's emails are from the summit: the same address, its own name.
  check('a summit email is from "AI Agent Summit 2027"', !!hm && /^AI Agent Summit 2027 </.test(hm.Content.From || ''), hm ? hm.Content.From : 'no mail');
  mail = [];
  await hit('/api/admin/agent-summit/feedback/test', { method: 'POST', headers: AUTH, body: JSON.stringify({ to: 'team@bharataiinnovation.com' }) });
  check('so is one sent from Admin', mail.length === 1 && /^AI Agent Summit 2027 </.test(mail[0].Content.From || ''), mail.map((m) => m.Content.From).join(' | '));
  db.run("INSERT INTO app_settings (key, value) VALUES ('summit_sender_name', 'The AI Agent Summit') ON CONFLICT(key) DO UPDATE SET value = excluded.value");
  mail = [];
  await hit('/api/admin/agent-summit/feedback/test', { method: 'POST', headers: AUTH, body: JSON.stringify({ to: 'team@bharataiinnovation.com' }) });
  check('and the name can be changed in settings (summit_sender_name)', mail.length === 1 && /^The AI Agent Summit </.test(mail[0].Content.From || ''), mail.map((m) => m.Content.From).join(' | '));
  db.run("DELETE FROM app_settings WHERE key = 'summit_sender_name'");

  // The desk's screen says which masterclass a summit pass has a seat in.
  db.run("INSERT INTO summit_masterclass_seats (event_id, masterclass, attendee_id, order_id, status, paid_at) VALUES (3, 'building', ?, 'MC-DESK-TEST-1', 'paid', datetime('now'))", [cid]);
  const tk = await hit('/api/my-pass-token?id=' + cid, { headers: AUTH });
  const vp = await hit('/verify/' + encodeURIComponent(tk.json?.token || 'x'), { headers: AUTH });
  check('the desk screen for a summit pass names its masterclass seat', vp.status === 200 && /<strong>Masterclass:<\/strong> Building agentic AI \(13:30 to 15:00\)/.test(vp.text), vp.text.replace(/\s+/g, ' ').slice(0, 300));

  // Mumbai's open registration form makes no summit or Delhi rows (the gates on /api/events/2 and /3).
  const before = rows('SELECT COUNT(*) AS n FROM attendees WHERE event_id IN (2, 3)')[0].n;
  r = await hit('/api/events/3/attendees/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'Side Door', email: 'side.door@example.com', mobile: '9811100002', company: 'X', job_title: 'Y', city: 'Mumbai' }) });
  const r2 = await hit('/api/events/2/attendees/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'Side Door', email: 'side.door2@example.com', mobile: '9811100003', company: 'X', job_title: 'Y', city: 'Delhi' }) });
  check('the open registration route is shut for the summit and Delhi', r.status === 404 && r2.status === 404 && rows('SELECT COUNT(*) AS n FROM attendees WHERE event_id IN (2, 3)')[0].n === before, r.status + ' ' + r2.status);
}

// ---- The summit's certificate of participation (2 Dec 2026) ----
{
  db.run("INSERT INTO attendees (event_id, name, email, company, job_title, badge_type, payment_status, role, checked_in_at) VALUES (3, 'Cert Holder', 'cert.holder@example.com', 'Agent Co', 'CTO', 'Delegate Pass', 'paid', 'attendee', '2027-04-16 05:00:00')");
  db.run("INSERT INTO attendees (event_id, name, email, badge_type, payment_status, role) VALUES (3, 'Never Came', 'never.came@example.com', 'Delegate Pass', 'paid', 'attendee')");
  const hid = rows("SELECT id FROM attendees WHERE email = 'cert.holder@example.com'")[0].id;
  const nid = rows("SELECT id FROM attendees WHERE email = 'never.came@example.com'")[0].id;
  let r = await hit('/api/attendees/' + hid + '/certificate-eligibility', { headers: AUTH });
  const verify = r.json?.verify || '';
  check('a summit attendee\'s certificate is the summit\'s, and the day it opens is 16 April 2027', r.status === 200 && r.json?.summit === true && r.json?.attended === true && r.json?.starts === '2027-04-16' && r.json?.pass === 'Delegate Pass' && /\/certificate\/C\d+\.[0-9a-f]{16}$/.test(verify), r.text.slice(0, 300));
  const path = verify.replace('https://bharataiinnovation.com', '');
  const dl = await hit(path + '?download=1');
  check('its download page is in the summit\'s design and draws the summit certificate, no photo needed', dl.status === 200 && /Your certificate · AI Agent Summit 2027/.test(dl.text) && /"summit":true/.test(dl.text) && /AIAgentSummit-2027-Certificate\.png/.test(dl.text) && /cert-render\.js\?v=\d{10}"/.test(dl.text) && /organizationName=AI%20Agent%20Summit&amp;issueYear=2027&amp;issueMonth=4/.test(dl.text) && !/Bharat AI Innovation 2026|Add your photo first/.test(dl.text), dl.text.slice(0, 300));
  const chk = await hit(path);
  check('the page its QR opens names the summit, its day and its number', chk.status === 200 && /The AI Agent Summit issued this certificate of participation to/.test(chk.text) && /Cert Holder/.test(chk.text) && /Friday 16 April 2027 · World Trade Center, Mumbai/.test(chk.text) && /AAS-CERT-/.test(chk.text) && /<b>AI Agent Summit 2027<\/b>/.test(chk.text) && !/Bharat AI Innovation 2026|20 to 21 November/.test(chk.text), chk.text.replace(/\s+/g, ' ').slice(0, 300));
  r = await hit('/api/attendees/' + nid + '/certificate-eligibility', { headers: AUTH });
  const gone = await hit((r.json?.verify || '/certificate/x').replace('https://bharataiinnovation.com', ''));
  check('someone who never checked in has no certificate to show', r.json?.attended === false && r.json?.eligible === false && gone.status === 404, r.text.slice(0, 200) + ' ' + gone.status);
  r = await hit('/api/admin/agent-summit/certificates', { headers: AUTH });
  const came = rows("SELECT COUNT(*) AS n FROM attendees WHERE event_id = 3 AND checked_in_at IS NOT NULL AND email LIKE '%@%' AND email NOT LIKE '%no-email.invalid'")[0].n;
  check('After the Event counts who gets one', r.status === 200 && r.json?.came === came && r.json?.sent === 0 && r.json?.to_send === came, r.text);
  const sa = (p2, o) => hit(p2, { method: 'POST', headers: AUTH, body: JSON.stringify(o || {}) });
  mail = [];
  r = await sa('/api/admin/agent-summit/certificates/test', { to: 'team@bharataiinnovation.com' });
  check('a test of the certificate email goes to one address, from the summit', r.status === 200 && mail.length === 1 && /^\[Test\] Your certificate: AI Agent Summit 2027/.test(mail[0].Content.Subject) && /^AI Agent Summit 2027 </.test(mail[0].Content.From), r.text);
  r = await sa('/api/admin/agent-summit/certificates/send', {});
  check('certificates are not emailed before the evening of the day', r.status === 409 && /16 April 2027/.test(r.json?.error || ''), r.text);
  env.SUMMIT_FEEDBACK_FROM_MS = '0';
  mail = [];
  r = await sa('/api/admin/agent-summit/certificates/send', {});
  const cm = mail.find((m) => JSON.stringify(m.Recipients).includes('cert.holder@example.com'));
  check('after the day each person who came gets their own link, once', r.status === 200 && r.json?.sent === came && !!cm && bodyOf(cm).includes(path + '?download=1') && !/IDFC|data-partners-block/.test(bodyOf(cm)) && !mail.some((m) => JSON.stringify(m.Recipients).includes('never.came@example.com')), r.text);
  r = await sa('/api/admin/agent-summit/certificates/send', { dry: true });
  check('and nobody twice', r.json?.to_send === 0, r.text);
  delete env.SUMMIT_FEEDBACK_FROM_MS;
  const js = (await hit('/admin.js')).text;
  const cr = readFileSync(new URL('../../public/js/cert-render.js', import.meta.url), 'utf8');
  check('Admin has the Certificates card and draws the summit\'s design', /function summitCertSend\(b\)/.test(js) && /summit: !!g\.summit/.test(js) && /kind: 'summit', summit: true/.test(cr) && /AAS-CERT-/.test(cr) && !/IDFC/.test(cr.slice(cr.indexOf("if (o.summit) {"), cr.indexOf("if (vo) {"))), '');
}

console.log(fails ? `\n${fails} FAILED` : '\nall AI Agent Summit checks passed');
process.exit(fails ? 1 : 0);
