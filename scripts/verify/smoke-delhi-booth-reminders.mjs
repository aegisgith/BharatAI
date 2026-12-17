// Integration: reminders for a sold Delhi booth's logo and artwork, and the GST invoice ready for
// one click (17 Dec 2026). The organiser, after the first Delhi booth was paid online: "automate
// this process". On the built worker with real SQLite, the production schema, the booths SQL file
// and the clock moved:
//  - switched off, the minute clock sends nothing; switched on, a sold booth with no logo gets one
//    email 2 days and 7 days after the sale, with the booth page link, 9 am to 9 pm India only;
//  - the logo in, the 21-day reminder asks for the walls only; nothing within 3 days of the last;
//  - a booth whose steps all came due while the switch was off gets ONE email, not a pile;
//  - a failed send is not counted and is tried again an hour later;
//  - the Aegis group's booths and a booth with no contact address are left out;
//  - "Ask for a change" emails the company the note at once; everything in = no reminder; after
//    the deadline, none; the preview sends nothing; a hand send within the hour is refused;
//  - the "Paid online" row carries the GST details given at checkout, for the invoice form.
// Run after `npm run build`:  node scripts/verify/smoke-delhi-booth-reminders.mjs
import { readFileSync } from 'node:fs';
import { clockAt } from './clock.mjs';
import { makeWorld, ADMIN, CRON, settle } from './login-world.mjs';
import { SECRETS } from './pay-db.mjs';

let fails = 0;
const check = (n, ok, d = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  <- ' + d)); if (!ok) fails++; };
const read = (p) => readFileSync(new URL('../../' + p, import.meta.url), 'utf8');

const T0 = clockAt('2026-12-17T05:00:00Z'); // 10:30 am in India, the day of the sale
const DAY = 86400000;
const at = (ms) => clockAt(new Date(ms).toISOString());

const store = new Map();
const UPLOADS = {
  async put(key, value, opts = {}) { store.set(key, { bytes: new Uint8Array(value), meta: opts.httpMetadata || {} }); return { key }; },
  async get(key) { const o = store.get(key); return o ? { body: o.bytes, httpMetadata: o.meta, writeHttpMetadata(h) { if (o.meta.contentType) h.set('Content-Type', o.meta.contentType); }, async arrayBuffer() { return o.bytes.buffer; } } : null; },
  async head(key) { return store.has(key) ? { key } : null; },
};
const W = await makeWorld({ extraEnv: { ...SECRETS, UPLOADS } });
const { hit, q, sent, db, worker, env, ctx } = W;
db.run("INSERT INTO events (id, title, start_date, end_date) VALUES (2, 'Bharat AI Innovation Delhi 2027', '2027-07-28', '2027-07-29')");
db.exec(read('migrations/0050_exhibitor_team.sql'));
db.exec(read('scripts/sql/delhi-booths-2027.sql'));
const raw = async (method, path, body, headers = {}) => {
  const res = await worker.fetch(new Request('https://bharataiinnovation.com' + path, { method, redirect: 'manual', headers, body }), env, ctx);
  const text = await res.text(); let json = null; try { json = JSON.parse(text); } catch {}
  return { status: res.status, text, json };
};
const toOf = (p) => ((p && p.Recipients && p.Recipients.To) || [])[0] || '';
const bodyOf = (p) => (p && p.Content && p.Content.Body && p.Content.Body[0] ? p.Content.Body[0].Content : '');
const subjOf = (p) => (p && p.Content ? p.Content.Subject : '');
const mailsTo = (to) => sent.filter((p) => toOf(p) === to);
const tokenIn = (html) => { const m = String(html).match(/\/delhi-booth\?t=([^"&<\s]+)/); return m ? decodeURIComponent(m[1]) : ''; };
const tick = async () => { const r = await hit('POST', '/api/cron/tick', {}, CRON); await settle(); return r.json ? r.json.booth_art_reminders : null; };

// Two sold Startup Booths (shell: back wall, side walls as the floor says, counter), one without an address.
const free = q("SELECT b.id, b.code FROM booths b WHERE b.event_id = 2 AND b.type_key = 'startup' AND NOT EXISTS (SELECT 1 FROM booth_allocations a WHERE a.booth_id = b.id) ORDER BY b.id LIMIT 3");
check('the booths SQL file has free Startup Booths', free.length === 3, JSON.stringify(free));
const sold = (b, company, name, email, when) => db.run(
  "INSERT INTO booth_allocations (event_id, booth_id, company_name, contact_name, email, status, amount_inr, payment_status, created_at, updated_at) VALUES (2, ?, ?, ?, ?, 'confirmed', 48000, 'paid', ?, ?)",
  [b.id, company, name, email, when, when]);
const stamp = (ms) => new Date(ms).toISOString().slice(0, 19).replace('T', ' ');
sold(free[0], 'Risk Lab Pvt Ltd', 'Pavan Rao', 'pavan@risklab.example', stamp(T0));
sold(free[1], 'No Mail Co', 'Nobody', '', stamp(T0));
const A = free[0].code, NOADDR = free[1].code;

// ---- off by default ----
let t = await tick();
check('switched off, the clock sends nothing', t && t.on === false && t.sent === 0 && mailsTo('pavan@risklab.example').length === 0, JSON.stringify(t));
let v = (await hit('GET', '/api/admin/delhi-booths/reminders', undefined, ADMIN)).json;
const va = v && v.booths && v.booths[A];
check('the desk shows the booth: logo and walls missing, whom it goes to, the first reminder in 2 days', v && v.on === false && va && va.to === 'pavan@risklab.example' && va.missing.logo === true && va.missing.walls.length >= 2 && va.next && va.next.step === 'd2', JSON.stringify(va));
check('the Aegis group booths are left out', v && v.booths['D3-01'] && /Aegis group/.test(v.booths['D3-01'].why), JSON.stringify(v && v.booths['D3-01']));
check('a booth with no contact address is left out', v && v.booths[NOADDR] && /No contact email/.test(v.booths[NOADDR].why), JSON.stringify(v && v.booths[NOADDR]));
let r = await hit('GET', '/api/admin/delhi-booths/reminders', undefined, {});
check('the reminders view is for the team only', r.status === 401 || r.status === 403, String(r.status));
r = await hit('POST', '/api/admin/delhi-booths/reminders', { on: true }, {});
check('a stranger cannot switch them on', r.status === 401 || r.status === 403, String(r.status));

// ---- switched on: not due on the day of the sale ----
r = await hit('POST', '/api/admin/delhi-booths/reminders', { on: true }, ADMIN);
check('Turn reminders on', r.status === 200 && r.json.on === true, r.text.slice(0, 200));
t = await tick();
check('on the day of the sale nothing is due', t && t.on === true && t.sent === 0 && mailsTo('pavan@risklab.example').length === 0, JSON.stringify(t));

// ---- day 2, after 9 pm: waits; next morning: the logo reminder ----
at(T0 + 2 * DAY + 11 * 3600000); // 9:30 pm in India
t = await tick();
check('after 9 pm India it waits', t && t.sent === 0 && /9 am to 9 pm/.test(t.waiting || ''), JSON.stringify(t));
at(T0 + 3 * DAY); // 10:30 am
t = await tick();
let m = mailsTo('pavan@risklab.example');
check('day 2: one email, about the logo', t && t.sent === 1 && t.step === 'd2' && m.length === 1 && /Your logo for your booth/.test(subjOf(m[0])), JSON.stringify(t) + ' ' + m.map(subjOf));
const page = tokenIn(bodyOf(m[0]));
check('it carries the booth page link, greets by name and lists the walls', !!page && /Hello Pavan/.test(bodyOf(m[0])) && /Artwork for/.test(bodyOf(m[0])) && /30 June 2027/.test(bodyOf(m[0])), bodyOf(m[0]).slice(0, 300));
r = await hit('GET', '/delhi-booth?t=' + encodeURIComponent(page));
check('the link opens the booth page', r.status === 200, String(r.status));
t = await tick();
check('a second tick sends nothing more', t && t.sent === 0 && mailsTo('pavan@risklab.example').length === 1, JSON.stringify(t));
r = await hit('POST', '/api/admin/delhi-booths/booth/' + A + '/reminder', {}, ADMIN);
check('a hand reminder within the hour is refused', r.status === 409 && /less than an hour/.test(r.json.error || ''), r.text.slice(0, 200));

// ---- day 7: the second logo reminder; a failed send is not counted ----
at(T0 + 7 * DAY);
const realFetch = globalThis.fetch;
let failOnce = true;
globalThis.fetch = async (url, init) => {
  if (failOnce && String(url).includes('elasticemail.com')) { failOnce = false; return new Response('{"Error":"down"}', { status: 500 }); }
  return realFetch(url, init);
};
t = await tick();
check('day 7, the email service down: not sent, not counted', t && t.sent === 0 && t.error && mailsTo('pavan@risklab.example').length === 1, JSON.stringify(t));
v = (await hit('GET', '/api/admin/delhi-booths/reminders', undefined, ADMIN)).json;
check('the desk says the last send failed', v.booths[A].failed && v.booths[A].sent.length === 1, JSON.stringify(v.booths[A]));
t = await tick();
check('it does not try again at once', t && t.sent === 0 && mailsTo('pavan@risklab.example').length === 1, JSON.stringify(t));
at(T0 + 7 * DAY + 61 * 60000);
t = await tick();
check('an hour later it goes', t && t.sent === 1 && t.step === 'd7' && mailsTo('pavan@risklab.example').length === 2, JSON.stringify(t));
globalThis.fetch = realFetch;

// ---- the logo arrives; day 21 asks for the walls only ----
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 73, 72, 68, 82, 1, 2, 3, 4]);
const PDF = new TextEncoder().encode('%PDF-1.4\n% booth art\n');
const up = (panel, bytes, name) => raw('POST', '/api/delhi-booth/upload?t=' + encodeURIComponent(page) + '&panel=' + panel, bytes, { 'Content-Type': 'application/octet-stream', 'X-File-Name': name });
r = await up('logo', PNG, 'logo.png');
check('the company sends its logo from the page', r.status === 200, r.text.slice(0, 200));
at(T0 + 21 * DAY);
t = await tick();
m = mailsTo('pavan@risklab.example');
const last = m[m.length - 1];
check('day 21: one email about the artwork, not the logo', t && t.sent === 1 && t.step === 'd21' && m.length === 3 && /Artwork for your booth/.test(subjOf(last)) && !/Your logo<\/strong>/.test(bodyOf(last)), JSON.stringify(t) + ' ' + subjOf(last));

// ---- Ask for a change: emailed at once ----
r = await up('back', PDF, 'back.pdf');
check('a wall file arrives', r.status === 200, r.text.slice(0, 200));
const before = mailsTo('pavan@risklab.example').length;
r = await hit('POST', '/api/admin/delhi-booths/booth/' + A + '/art/back', { state: 'change', note: 'Please keep 50 mm clear at the edges' }, ADMIN);
await settle();
m = mailsTo('pavan@risklab.example');
check('Ask for a change emails the company the note at once', r.status === 200 && r.json.emailed === 'pavan@risklab.example' && m.length === before + 1 && /new file for your Back wall/.test(subjOf(m[m.length - 1])) && /50 mm clear/.test(bodyOf(m[m.length - 1])), r.text.slice(0, 200) + ' ' + subjOf(m[m.length - 1]));
r = await hit('GET', '/api/admin/delhi-booths/booth/' + A + '/reminder', undefined, ADMIN);
check('the preview lists the file sent back and sends nothing', r.status === 200 && /A new file for Back wall/.test(r.json.html) && /50 mm clear/.test(r.json.html) && mailsTo('pavan@risklab.example').length === m.length, r.text.slice(0, 200));

// ---- a booth sold earlier, switch turned on late: one email, not a pile ----
// Sold 8 days before the first booth, so at the current clock (21 days after it) d2, d7 and d21 are all past.
sold(free[2], 'Late Switch Labs', 'Asha Iyer', 'asha@lateswitch.example', stamp(T0 - 8 * DAY));
t = await tick();
let mb = mailsTo('asha@lateswitch.example');
check('steps that came due together give one email (the latest), not three', t && t.sent === 1 && t.step === 'd21' && mb.length === 1, JSON.stringify(t) + ' n=' + mb.length);
at(T0 + 21 * DAY + 3600000);
t = await tick();
check('and no more after it', mailsTo('asha@lateswitch.example').length === 1, JSON.stringify(t));
v = (await hit('GET', '/api/admin/delhi-booths/reminders', undefined, ADMIN)).json;
check('the next one for it is 30 days before the deadline', v.booths[free[2].code].next && v.booths[free[2].code].next.step === 'due30', JSON.stringify(v.booths[free[2].code]));

// ---- everything in: no reminder; after the deadline: none ----
const walls = (await hit('GET', '/api/admin/delhi-booths', undefined, ADMIN)).json.sold.find((s) => s.code === A).panels.map((p) => p.id);
for (const w of walls) await up(w, PDF, w + '.pdf');
v = (await hit('GET', '/api/admin/delhi-booths/reminders', undefined, ADMIN)).json;
check('every wall and the logo in: the desk says so', v.booths[A].why === 'everything is in' && !v.booths[A].missing.logo && v.booths[A].missing.walls.length === 0 && v.booths[A].missing.changes.length === 0, JSON.stringify(v.booths[A]));
at(Date.parse('2027-06-01T05:00:00Z'));
const nA = mailsTo('pavan@risklab.example').length;
t = await tick(); t = await tick();
check('30 days before the deadline: the complete booth gets nothing, the other one is reminded', mailsTo('pavan@risklab.example').length === nA && mailsTo('asha@lateswitch.example').length === 2, JSON.stringify(t));
at(Date.parse('2027-07-01T05:00:00Z'));
const nB = mailsTo('asha@lateswitch.example').length;
t = await tick();
check('after the deadline nothing goes', mailsTo('asha@lateswitch.example').length === nB && t.sent === 0, JSON.stringify(t));
r = await hit('POST', '/api/admin/delhi-booths/reminders', { on: false }, ADMIN);
check('Turn reminders off', r.status === 200 && r.json.on === false, r.text.slice(0, 200));
check('the audit log has each automatic reminder', Number(q("SELECT COUNT(*) AS n FROM admin_audit WHERE action = 'delhi.booth.art.reminder'")[0].n) >= 5, JSON.stringify(q("SELECT action, detail FROM admin_audit WHERE action LIKE 'delhi.booth.art%'")));

// ---- the GST invoice, ready for one click ----
at(T0);
db.run("INSERT INTO attendees (event_id, name, email, company, badge_type, payment_status) VALUES (2, 'Pavan Rao', 'pavan@risklab.example', 'Risk Lab', 'Exhibitor', 'paid')");
const aid = Number(q("SELECT id FROM attendees WHERE email = 'pavan@risklab.example'")[0].id);
db.run("INSERT INTO payment_orders (order_id, attendee_id, event_id, gateway, pass_type, base_paise, gst_paise, amount_paise, status, tracking_id, paid_at) VALUES (?, ?, 2, 'ccavenue', 'Booth: Startup Booth', 4800000, 864000, 5664000, 'paid', '115087608774', '2026-12-17 07:12:23')", ['BAI' + aid + '-TESTORDER', aid]);
db.run("INSERT INTO app_settings (key, value) VALUES (?, ?)", ['billing:' + aid, JSON.stringify({ legal_name: 'Risk Lab Private Limited', gstin: '36AAECD9160D1ZR', address: '1 Hitech City, Hyderabad 500081' })]);
r = await hit('GET', '/api/admin/payments-pending?event_id=2', undefined, ADMIN);
const row = r.json && (r.json.paid_online || []).find((o) => o.order_id === 'BAI' + aid + '-TESTORDER');
check('the Paid online row carries the GST details given at checkout', row && row.billing && row.billing.gstin === '36AAECD9160D1ZR' && row.billing.legal_name === 'Risk Lab Private Limited' && /Hitech/.test(row.billing.address), r.text.slice(0, 300));
const page2 = q("SELECT 1 FROM app_settings WHERE key = 'billing:' || ?", aid).length;
check('reading it changed nothing', page2 === 1);

console.log(fails ? `\n${fails} FAILED` : '\nall passed');
process.exit(fails ? 1 : 0);
