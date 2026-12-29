// Integration: buying a Delhi 2027 booth end to end (9 Dec 2026), on the built worker with real
// SQLite, the production schema, the booths SQL file and the gateway played as CCAvenue's kits
// write it (pay-db.mjs). The organiser: "end to end buying of booth starting from submitting
// request to approval and than making payments ... show dimension of their booth and ask them
// for branding design upload ... use their company logo on their booth name plate".
//  - scripts/sql/delhi-booths-2027.sql loads 158 booths and the Aegis group's 3 booths, twice safely;
//  - the public booths list shows a sold booth's logo but never money;
//  - apply on /delhi-exhibit -> Admin approves a booth at a price -> held, the pay link emailed
//    with the sample picture; another company cannot be offered the same booth;
//  - the pay page: the booth, its size in metres and feet, the sample, GST; the form makes a
//    CCAvenue order for event 2 at our own price;
//  - the gateway answers: the booth is sold, the company exhibits, receipt and emails;
//  - the booth page: sizes, the plan, the sample, every wall to print; logo and artwork uploads,
//    artwork never public; Admin approves; a forged or old link opens nothing;
//  - the exhibitor dashboard: the Delhi booth card (size, the 3D floor, the booth page, how far
//    the artwork has got), no money on it, the right number of passes, no Mumbai branding sizes;
//    a company at Mumbai and Delhi picks which one the dashboard manages (Delhi once Mumbai is over);
//  - Book a booth inside the app: the website form's choices, the person's own applications (in
//    review, approved with Pay now, paid with the booth page), nobody else's, never signed out.
// Run after `npm run build`:  node scripts/verify/smoke-delhi-booths.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import crypto from 'node:crypto';
import { makeWorld, ADMIN, ADMIN_SECRET, SESSION_SECRET, settle } from './login-world.mjs';
import { SECRETS, kitEncrypt, gatewayAnswer } from './pay-db.mjs';

let fails = 0;
const check = (n, ok, d = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  <- ' + d)); if (!ok) fails++; };
const read = (p) => readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
// DUMP=<folder> keeps the pages as served, to look at them in a browser
const dump = (name, html) => { if (process.env.DUMP) writeFileSync(process.env.DUMP + '/' + name, html); };

// R2 played here: what is put is kept, and given back as R2 gives it.
const store = new Map();
const UPLOADS = {
  async put(key, value, opts = {}) { store.set(key, { bytes: new Uint8Array(value), meta: opts.httpMetadata || {} }); return { key }; },
  async get(key) {
    const o = store.get(key); if (!o) return null;
    return { body: o.bytes, httpMetadata: o.meta, writeHttpMetadata(h) { if (o.meta.contentType) h.set('Content-Type', o.meta.contentType); }, async arrayBuffer() { return o.bytes.buffer; } };
  },
  async head(key) { return store.has(key) ? { key } : null; },
};
const W = await makeWorld({ extraEnv: { ...SECRETS, UPLOADS } });
const { hit, q, sent, db, worker, env, ctx, as } = W;
db.run("INSERT INTO events (id, title, start_date, end_date) VALUES (2, 'Bharat AI Innovation Delhi 2027', '2027-07-28', '2027-07-29')");
for (const [k, v] of [['inv_legal_name', 'Aegis Knowledge Trust'], ['inv_gstin', '27AAATA1234B1Z5'], ['inv_state', 'Maharashtra'], ['inv_state_code', '27']]) db.run('INSERT OR REPLACE INTO app_settings (key, value) VALUES (?, ?)', [k, v]);
const raw = async (method, path, body, headers = {}) => {
  const res = await worker.fetch(new Request('https://bharataiinnovation.com' + path, { method, redirect: 'manual', headers, body }), env, ctx);
  const text = await res.text(); let json = null; try { json = JSON.parse(text); } catch {}
  return { status: res.status, text, json, headers: res.headers };
};
const bodyOf = (p) => (p && p.Content && p.Content.Body && p.Content.Body[0] ? p.Content.Body[0].Content : '');
const toOf = (p) => ((p && p.Recipients && p.Recipients.To) || [])[0] || '';
const tokenIn = (html, path) => { const m = String(html).match(new RegExp(path.replace(/\//g, '\\/') + '\\?t=([^"&<\\s]+)')); return m ? decodeURIComponent(m[1]) : ''; };

// ---- the booths SQL file (production has 0050, the exhibitor teams, since Mumbai) ----
db.exec(read('migrations/0050_exhibitor_team.sql'));
const SQLFILE = read('scripts/sql/delhi-booths-2027.sql');
db.exec(SQLFILE);
db.exec(SQLFILE);
const n = (sql, ...a) => Number(Object.values(q(sql, ...a)[0] || { n: 0 })[0]);
check('the SQL file loads 158 booths for event 2, and twice is the same as once', n('SELECT COUNT(*) FROM booths WHERE event_id = 2') === 158, String(n('SELECT COUNT(*) FROM booths WHERE event_id = 2')));
const house = q("SELECT b.code, a.company_name, a.status, a.payment_status, a.amount_inr, e.logo_url FROM booth_allocations a JOIN booths b ON b.id = a.booth_id LEFT JOIN exhibitors e ON e.id = a.exhibitor_id WHERE a.event_id = 2 ORDER BY b.code");
check('the Aegis group\'s three booths are theirs, at no charge, each with its logo', house.length === 3 && house.map((x) => x.code).join() === 'D3-01,D3-03,D3-04' && house.every((x) => x.status === 'confirmed' && Number(x.amount_inr) === 0 && /^\/images\/exhibitors\//.test(x.logo_url)) && house.some((x) => x.company_name === 'Assessfy'), JSON.stringify(house));
check('one exhibitor row each, for Delhi only', n("SELECT COUNT(*) FROM exhibitors WHERE event_id = 2") === 3 && n("SELECT COUNT(*) FROM exhibitors WHERE event_id = 1") === 0);
const kinds = Object.fromEntries(q('SELECT type_key, COUNT(*) AS n, MIN(list_price_inr) AS p FROM booths WHERE event_id = 2 GROUP BY type_key').map((x) => [x.type_key, [x.n, x.p]]));
check('the eight sizes at their list prices (Startup Pod 25,000, Startup Booth 48,000)', kinds.pod?.[1] === 25000 && kinds.startup?.[1] === 48000 && kinds.explorer?.[1] === 129000 && kinds.mega?.[1] === 1740000 && Object.keys(kinds).length === 8, JSON.stringify(kinds));

// ---- the public list: logos, never money ----
let r = await hit('GET', '/api/events/2/booths');
const list = r.json && (r.json.booths || r.json.data || r.json);
const d303 = Array.isArray(list) ? list.find((b) => b.code === 'D3-03') : null;
check('the public list shows a house booth as sold, with its logo', r.status === 200 && !!d303 && d303.status === 'sold' && /assessfy/.test(String(d303.logo || '')), r.text.slice(0, 300));
check('the public list carries no money taken, discount or totals', !/amount_inr|amount_paid|grand_total|discount|revenue|gst_inr/i.test(r.text), (r.text.match(/amount_inr|amount_paid|grand_total|discount|revenue|gst_inr/i) || [])[0]);

// ---- apply, then Admin approves ----
const APPLY = { event: 'delhi', booth: 'Explorer Booth', stand: 'B3-11', company: 'Acme AI', website: 'www.acme.example', company_type: 'Startup', revenue: '₹1 to 10 crore', product: 'Acme Vision',
  what: 'Spots defects on a production line', stage: 'Live, with paying customers', users: 'We sell it to other organisations', market: 'India and overseas', industry: 'Manufacturing',
  talk: 'Live defect detection', name: 'Kavya Iyer', designation: 'Founder', email: 'kavya@acme.example', mobile: '98450 12345', city: 'Bengaluru', message: '', source: '3d' };
r = await hit('POST', '/api/booth-application', APPLY);
await settle(120);
const appId = Number(q('SELECT id FROM inquiries ORDER BY id DESC LIMIT 1')[0].id);
check('an application from the 3D floor keeps the booth chosen there', r.status === 201 && JSON.parse(q('SELECT metadata FROM inquiries WHERE id = ?', appId)[0].metadata).preferred_stand === 'B3-11', r.text);
r = await hit('POST', '/api/booth-application', { ...APPLY, company: 'Beta Robotics', name: 'Ravi Shah', email: 'ravi@beta.example', mobile: '98200 44556', stand: 'B3-11' });
await settle(120);
const otherId = Number(q('SELECT id FROM inquiries ORDER BY id DESC LIMIT 1')[0].id);

r = await hit('GET', '/api/admin/delhi-booths');
check('Admin → Delhi Booths needs Admin', r.status === 401 || r.status === 403, String(r.status));
r = await hit('GET', '/api/admin/delhi-booths', undefined, ADMIN);
const listed = r.json && (r.json.applications || []).find((x) => Number(x.id) === appId);
check('Admin sees the application as new, with the booth they chose', r.status === 200 && !!listed && listed.state === 'new' && listed.stand_wanted === 'B3-11', r.text.slice(0, 400));

r = await hit('POST', '/api/admin/delhi-booths/' + appId + '/approve', { code: 'B3-11', inr: 200000 }, ADMIN);
check('a price above the list price is refused in words', r.status === 400 && /list price/.test(r.json?.error || ''), r.text);
r = await hit('POST', '/api/admin/delhi-booths/' + appId + '/approve', { code: 'D3-03', inr: 100000 }, ADMIN);
check('a house booth cannot be offered: it is sold', r.status === 409 && /sold to Assessfy/.test(r.json?.error || ''), r.text);
sent.length = 0;
r = await hit('POST', '/api/admin/delhi-booths/' + appId + '/approve', { code: 'B3-11', inr: 120000 }, ADMIN);
await settle(120);
const hold = q("SELECT a.* FROM booth_allocations a JOIN booths b ON b.id = a.booth_id WHERE b.code = 'B3-11' AND a.event_id = 2")[0];
check('approving holds the booth for them at the agreed price', r.status === 200 && !!hold && hold.status === 'held' && Number(hold.amount_inr) === 120000 && String(hold.notes).startsWith('[APP-' + appId + ']') && !!hold.hold_expires_at, r.text);
const approval = sent.find((p) => toOf(p) === 'kavya@acme.example');
const ab = bodyOf(approval);
const payT = tokenIn(ab, '/delhi-booth/pay');
// The organiser, 12 Dec 2026: a buyer books a size and is never told the booth number (the layout is
// fine-tuned by the venue's vendor). Admin still holds B3-11; the buyer never reads it anywhere.
check('the approval email: the booth size, never its number, its size in feet too, the price with GST, the pay link', !!approval && /Approved: your Explorer Booth/.test(approval.Content.Subject) && ab.includes('Explorer Booth') && !/B3-11|delhi-floor\?booth/.test(approval.Content.Subject + ab) && /final floor layout/.test(ab) && /sq ft/.test(ab) && ab.includes('1,41,600') && !!payT, approval && approval.Content.Subject);
check('the approval email shows the sample picture (JPEG for every mail app) and the plan', /https:\/\/bharataiinnovation\.com\/images\/booths\/explorer-booth-3d-600\.jpg/.test(ab) && /explorer-booth-2d\.svg/.test(ab), (ab.match(/images\/booths\/[^"]+/) || [])[0]);
check('the approval email comes from register@', approval && String(approval.Content.From).includes('register@bharataiinnovation.com'), approval && approval.Content.From);
r = await hit('POST', '/api/admin/delhi-booths/' + otherId + '/approve', { code: 'B3-11', inr: 129000 }, ADMIN);
check('another company cannot be offered a booth held for someone', r.status === 409 && /held for Acme AI/.test(r.json?.error || ''), r.text);

// ---- the pay page ----
// The desk's row before anyone opens the link (the organiser, 15 Dec 2026: "show if email opned /
// clicked or not paymenet made or not etc").
const deskRow = async () => ((await hit('GET', '/api/admin/inquiries?event_id=2', undefined, ADMIN)).json?.inquiries || []).find((x) => Number(x.id) === appId);
let dr = await deskRow();
check('the desk row: approved, payment page not opened, not paid, with the pay-by day', dr?.booth_pay?.state === 'waiting' && !dr.booth_pay.link_n && /^\d{4}-\d\d-\d\d$/.test(dr.booth_pay.until || ''), JSON.stringify(dr?.booth_pay));
await hit('GET', '/delhi-booth/pay?t=' + encodeURIComponent(payT), undefined, ADMIN);
check('the team opening the pay link is not counted', !(await deskRow())?.booth_pay?.link_n);
r = await hit('GET', '/delhi-booth/pay?t=' + encodeURIComponent(payT));
dump('pay.html', r.text);
await hit('GET', '/delhi-booth/pay?t=' + encodeURIComponent(payT));
dr = await deskRow();
check('the desk row: they opened the payment page twice, first and last kept', dr?.booth_pay?.link_n === 2 && !!dr.booth_pay.link_first && !!dr.booth_pay.link_last && dr.booth_pay.state === 'waiting', JSON.stringify(dr?.booth_pay));
r = await hit('GET', '/api/admin/delhi-booths/' + appId + '/offer', undefined, ADMIN);
check('the booth card: payment page opened 2 times, not paying yet', r.json?.pay_page?.n === 2 && r.json.paying === false, JSON.stringify({ p: r.json?.pay_page, paying: r.json?.paying }));
// ---- the approval on WhatsApp too (the organiser, 15 Dec 2026) ----
r = await hit('POST', '/api/admin/delhi-booths/' + appId + '/whatsapp', { number: '98450 12345' });
check('WhatsApp from the booth card needs Admin', r.status === 401 || r.status === 403, String(r.status));
r = await hit('POST', '/api/admin/delhi-booths/' + appId + '/whatsapp', { number: '98450 12345' }, ADMIN);
check('not connected / no tables yet: refused in words, nothing sent', r.status === 409 && /WhatsApp|migration/i.test(r.json?.error || ''), r.text);
for (const f of ['0065_whatsapp.sql', '0066_whatsapp_template_spec.sql']) { try { db.exec(read('migrations/' + f)); } catch (e) { /* already there */ } }
Object.assign(env, { WHATSAPP_TOKEN: 'EAAGtest', WHATSAPP_PHONE_ID: '1065400', WHATSAPP_WABA_ID: '1022900' });
const metaSends = [];
const beforeFetch = globalThis.fetch;
globalThis.fetch = async (url, init = {}) => {
  const u = String(url && url.url ? url.url : url);
  if (u.startsWith('https://graph.facebook.com/') && /\/1065400\/messages$/.test(u)) { metaSends.push(JSON.parse(init.body)); return Response.json({ messaging_product: 'whatsapp', messages: [{ id: 'wamid.B' + metaSends.length }] }); }
  return beforeFetch(url, init);
};
r = await hit('POST', '/api/admin/delhi-booths/' + appId + '/whatsapp', { number: '98450 12345' }, ADMIN);
check('connected, but Meta has not approved the message: refused, pointing to Messages', r.status === 409 && /Meta has not approved/.test(r.json?.error || '') && metaSends.length === 0, r.text);
let off = (await hit('GET', '/api/admin/delhi-booths/' + appId + '/offer', undefined, ADMIN)).json;
check('the booth card offers WhatsApp: the number from the application, own-WhatsApp words with the link, no booth number',
  off?.wa?.connected === true && off.wa.template !== 'APPROVED' && off.wa_number === '+91 98450 12345' && off.wa_text.includes('/delhi-booth/pay?t=') && off.wa_text.includes('Explorer Booth') && off.wa_text.includes('1,41,600') && !/B3-11/.test(off.wa_text), JSON.stringify({ wa: off?.wa, n: off?.wa_number, t: off?.wa_text }));
db.run("INSERT OR REPLACE INTO wa_templates (name, builtin, title, category, status) VALUES ('bhai_booth_approved_v1', 1, 'Your Delhi 2027 booth is approved', 'UTILITY', 'APPROVED')");
r = await hit('POST', '/api/admin/delhi-booths/' + appId + '/whatsapp', { number: '12345' }, ADMIN);
check('a number that is not complete is refused in words', r.status === 409 && /not complete/.test(r.json?.error || ''), r.text);
r = await hit('POST', '/api/admin/delhi-booths/' + appId + '/whatsapp', { number: '+91 98450 12345' }, ADMIN);
const ms = metaSends[0] || {};
const prm = (ms.template?.components || []).find((x) => x.type === 'body')?.parameters?.map((x) => x.text) || [];
const btn = (ms.template?.components || []).find((x) => x.type === 'button');
check('approved: one WhatsApp message from our number, the booth approval, to their number', r.status === 200 && metaSends.length === 1 && ms.to === '919845012345' && ms.template?.name === 'bhai_booth_approved_v1' && r.json.number === '+91 98450 12345', r.text);
check('...its words: the company, the size, the price with GST, the pay-by day, the reference; never the booth number',
  prm.length === 6 && prm[1] === 'Acme AI' && prm[2] === 'Explorer Booth' && /1,41,600/.test(prm[3]) && /BHAI-INQ-/.test(prm[5]) && !/B3-11/.test(JSON.stringify(ms)), JSON.stringify(prm));
const wrow = q("SELECT * FROM wa_messages WHERE kind = 'booth' ORDER BY id DESC LIMIT 1")[0];
check('...its Pay button leads to the payment page', !!btn && wrow && /\/delhi-booth\/pay\?t=/.test(wrow.target_url) && wrow.person === 'inq:' + appId && wrow.status === 'sent', JSON.stringify(wrow));
off = (await hit('GET', '/api/admin/delhi-booths/' + appId + '/offer', undefined, ADMIN)).json;
check('the booth card: sent to the number, and the audit row', off?.wa?.last?.status === 'sent' && off.wa.last.number === '+91 98450 12345' && n("SELECT COUNT(*) FROM admin_audit WHERE action = 'delhi.booth.whatsapp'") === 1, JSON.stringify(off?.wa));
const code = btn.parameters[0].text;
r = await hit('GET', '/w/' + code);
check('tapping Pay: straight to the payment page, the tap noted', (r.status === 302) && /\/delhi-booth\/pay\?t=/.test(r.headers.get('location') || '') && !!q('SELECT clicked_at FROM wa_messages WHERE id = ?', wrow.id)[0].clicked_at, r.status + ' ' + r.headers.get('location'));
check('the desk row: WhatsApp tapped Pay', (await deskRow())?.wa_booth?.clicked === true, JSON.stringify((await deskRow())?.wa_booth));
globalThis.fetch = beforeFetch;

r = await hit('GET', '/delhi-booth/pay?t=' + encodeURIComponent(payT));
check('the pay page: the booth size (no number), its size in metres and feet, the sample, GST and the total', r.status === 200 && r.text.includes('Pay for your Explorer Booth') && !r.text.includes('B3-11') && /final floor layout/.test(r.text) && /sq ft/.test(r.text) && r.text.includes('/images/booths/explorer-booth-3d-600.webp') && r.text.includes('1,41,600') && r.text.includes('name="legal_name"'), r.text.slice(0, 200));
r = await hit('GET', '/delhi-booth/pay?t=' + encodeURIComponent(payT.replace(/.$/, (c) => (c === 'a' ? 'b' : 'a'))));
check('a forged pay link opens nothing', r.status !== 200 || !r.text.includes('name="legal_name"'), String(r.status));
const form = (o) => raw('POST', '/delhi-booth/pay', new URLSearchParams(o).toString(), { 'Content-Type': 'application/x-www-form-urlencoded' });
r = await form({ t: payT, legal_name: '', gstin: '', address: '' });
check('the company name for the invoice is asked for', r.status === 400 && /registered company name/i.test(r.text), String(r.status));
r = await form({ t: payT, legal_name: 'Acme AI Private Limited', gstin: '', address: '' });
check('the billing address is asked for, with or without a GSTIN (28 Dec 2026)', r.status === 400 && /Add the billing address/.test(r.text) && q("SELECT COUNT(*) AS n FROM payment_orders WHERE event_id = 2 AND pass_type LIKE 'Booth%'")[0].n === 0, String(r.status));
r = await form({ t: payT, legal_name: 'Acme AI Inc', gstin: '29AAACA1234A1Z5', address: '1 Main St, Austin', reg: 'overseas' });
check('a company outside India with a GSTIN is asked which it is, and the form keeps what was typed', r.status === 400 && /outside India has no GSTIN/.test(r.text) && r.text.includes('value="overseas" selected') && r.text.includes('1 Main St, Austin'), String(r.status));
r = await form({ t: payT, legal_name: 'Acme AI Private Limited', gstin: '29AAACA1234A1Z5', address: '12 Residency Road, Bengaluru 560025', shipping: 'Hall 2 store, Hosur Road, Bengaluru 560068', reg: 'sez' });
const order = q("SELECT * FROM payment_orders WHERE event_id = 2 ORDER BY id DESC LIMIT 1")[0];
check('Pay goes to CCAvenue with an order for event 2 at our own price, named by its size only (the receipt and CCAvenue show it); the code stays on the application', r.status === 303 && /\/pay\/ccavenue\//.test(r.headers.get('location') || '') && !!order && order.pass_type === 'Booth: Explorer Booth' && JSON.parse(q('SELECT metadata FROM inquiries WHERE id = ?', appId)[0].metadata).booth_order_code === 'B3-11' && Number(order.amount_paise) === 14160000 && Number(order.base_paise) === 12000000, r.status + ' ' + JSON.stringify(order));
check('the shipping address and where they are registered are kept for the invoice', (() => { const b = JSON.parse(q("SELECT value FROM app_settings WHERE key = 'billing:' || ?", order.attendee_id)[0].value); return b.shipping === 'Hall 2 store, Hosur Road, Bengaluru 560068' && b.reg === 'sez' && b.legal_name === 'Acme AI Private Limited'; })());
check('the desk row: started paying, not finished', (await deskRow())?.booth_pay?.state === 'paying');
const buyer = q('SELECT * FROM attendees WHERE id = ?', order.attendee_id)[0];
check('the buyer is a Delhi attendee, not a Mumbai one', buyer && Number(buyer.event_id) === 2 && buyer.email === 'kavya@acme.example' && buyer.registration_source === 'delhi-booth', JSON.stringify(buyer));

// ---- the gateway answers ----
sent.length = 0;
r = await raw('POST', '/pay/ccavenue/return', new URLSearchParams({ encResp: kitEncrypt(gatewayAnswer(SESSION_SECRET, order)) }).toString(), { 'Content-Type': 'application/x-www-form-urlencoded' });
await settle(200);
const loc = r.headers.get('location') || '';
const paidOrder = q('SELECT * FROM payment_orders WHERE id = ?', order.id)[0];
check('the gateway\'s answer is accepted and the order is paid', (r.status === 302 || r.status === 303 || r.status === 200) && paidOrder.status === 'paid', r.status + ' ' + paidOrder.status + ' ' + r.text.slice(0, 200));
const sold = q("SELECT a.* FROM booth_allocations a JOIN booths b ON b.id = a.booth_id WHERE b.code = 'B3-11' AND a.event_id = 2" + " AND a.released_at IS NULL")[0];
check('the booth is sold to them and paid', sold && sold.status === 'confirmed' && sold.payment_status === 'paid' && Number(sold.exhibitor_id) > 0, JSON.stringify(sold));
const ex = sold ? q('SELECT * FROM exhibitors WHERE id = ?', sold.exhibitor_id)[0] : null;
check('the company is a Delhi exhibitor', ex && Number(ex.event_id) === 2 && /Acme AI/.test(ex.company_name), JSON.stringify(ex));
check('the exhibitor list gets no booth number: none on the row, no mark in the description', ex && !String(ex.booth_number || '') && !/BOOTH-|B3-11/.test(String(ex.description || '')), JSON.stringify(ex));
const inq = q('SELECT status, metadata FROM inquiries WHERE id = ?', appId)[0];
check('the application is won, and records the payment', inq.status === 'won' && !!JSON.parse(inq.metadata).booth_paid_at, inq.status);
dr = await deskRow();
check('the desk row: paid, with the day', dr?.booth_pay?.state === 'paid' && !!dr.booth_pay.paid_at, JSON.stringify(dr?.booth_pay));
if (loc) {
  const res = await raw('GET', loc.replace('https://bharataiinnovation.com', ''));
  check('the result page says the booth is theirs, by its size, not its number', res.status === 200 && /Explorer Booth/.test(res.text) && !/B3-11/.test(res.text) && /final floor layout/.test(res.text), res.status + ' ' + res.text.slice(0, 160));
}
const paidMail = sent.find((p) => toOf(p) === 'kavya@acme.example' && /Booth confirmed: your Explorer Booth/.test(p.Content.Subject));
const pageT = tokenIn(bodyOf(paidMail), '/delhi-booth');
check('the buyer is emailed the booth page link', !!paidMail && !!pageT, sent.map((p) => toOf(p) + ': ' + p.Content.Subject).join(' | '));
check('none of the buyer\'s emails names the booth number', sent.filter((p) => toOf(p) === 'kavya@acme.example').length >= 1 && !sent.filter((p) => toOf(p) === 'kavya@acme.example').some((p) => /B3-11/.test(p.Content.Subject + bodyOf(p))), sent.map((p) => toOf(p) + ': ' + p.Content.Subject).join(' | '));
check('the team is told, with the booth number', sent.some((p) => toOf(p) !== 'kavya@acme.example' && /B3-11/.test(p.Content.Subject)), sent.map((p) => toOf(p) + ': ' + p.Content.Subject).join(' | '));
r = await hit('GET', '/delhi-booth/pay?t=' + encodeURIComponent(payT));
check('the pay link, opened again, says it is paid and opens the booth page', r.status === 200 && /paid for/.test(r.text) && r.text.includes('/delhi-booth?t='), r.text.slice(0, 200));

// ---- the booth page ----
r = await hit('GET', '/delhi-booth?t=' + encodeURIComponent(pageT));
check('the booth page: the size (no number, no spot on the floor), in metres and feet, the plan, the sample picture', r.status === 200 && r.text.includes('<h1>Explorer Booth</h1>') && !r.text.includes('B3-11') && !r.text.includes('delhi-floor?booth') && /final floor layout/.test(r.text) && /sq ft/.test(r.text) && r.text.includes('What it looks like') && r.text.includes('explorer-booth-3d-600.webp') && /<svg/.test(r.text), r.text.slice(0, 200));
check('every wall to print, with its size in mm and pixels; nothing indexed', /Counter front/.test(r.text) && /mm/.test(r.text) && /pixels/.test(r.text) && /noindex/.test(r.text));
r = await hit('GET', '/delhi-booth?t=' + encodeURIComponent(pageT.slice(0, -2) + 'zz'));
check('a forged booth page link opens nothing', !r.text.includes('Counter front'), String(r.status));

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
const up = (panel, bytes, name, t = pageT) => raw('POST', '/api/delhi-booth/upload?t=' + encodeURIComponent(t) + '&panel=' + panel, bytes, { 'Content-Type': 'application/octet-stream', 'X-File-Name': encodeURIComponent(name), 'Content-Length': String(bytes.length) });
r = await up('logo', PNG, 'acme-logo.png');
const logoUrl = r.json && r.json.url;
check('the logo goes on the name plate: saved, public, and on the exhibitor', r.status === 200 && /^\/api\/uploads\/exhibitor-logos\/delhi-[0-9]+-/.test(logoUrl || '') && !/a4-09/i.test(logoUrl || '') && q('SELECT logo_url FROM exhibitors WHERE id = ?', sold.exhibitor_id)[0].logo_url === logoUrl, r.text);
r = await hit('GET', '/api/events/2/booths');
const a411 = (r.json && (r.json.booths || r.json.data || r.json) || []).find((b) => b.code === 'B3-11');
check('the public list shows their booth as booked, without their name or logo (Delhi pins no buyer to a spot)', !!a411 && a411.status === 'sold' && !a411.company && !a411.logo, JSON.stringify(a411));
r = await up('logo', Buffer.from('%PDF-1.4 hello'), 'logo.pdf');
check('a logo must be a picture', r.status === 415, String(r.status));
r = await up('ceiling', PNG, 'x.png');
check('a wall the booth does not have is refused', r.status === 400, String(r.status));
r = await up('counter', Buffer.from('hello there'), 'notes.txt');
check('artwork must be a print file', r.status === 415, String(r.status));
sent.length = 0;
r = await up('counter', PNG, 'counter.png');
await settle(120);
const art = JSON.parse(q("SELECT value FROM app_settings WHERE key = 'delhi_booth_art:B3-11'")[0]?.value || '{}');
check('artwork is saved for that wall, and the team is told', r.status === 200 && art.files && art.files.counter && art.files.counter.state === 'received' && /^booth-art\/2\/B3-11\//.test(art.files.counter.key) && sent.some((p) => /Booth artwork/.test(p.Content.Subject)), r.text);
r = await hit('GET', '/api/uploads/' + art.files.counter.key);
check('artwork is never public', r.status !== 200, String(r.status));
r = await raw('GET', '/api/admin/delhi-booths/booth/B3-11/art/counter', undefined, ADMIN);
check('Admin can open it', r.status === 200 && /attachment/.test(r.headers.get('content-disposition') || ''), String(r.status));
r = await hit('POST', '/api/admin/delhi-booths/booth/B3-11/art/counter', { state: 'change', note: 'Logo too close to the edge' }, ADMIN);
r = await hit('GET', '/delhi-booth?t=' + encodeURIComponent(pageT));
dump('booth.html', r.text);
dump('approval-email.html', ab);
check('asking for a change shows them what to change', r.text.includes('Logo too close to the edge'), '');
r = await up('counter', PNG, 'counter-v2.png', 'not.a.token');
check('an upload without a working link is refused', r.status === 401 || r.status === 403 || r.status === 404, String(r.status));

// ---- The exhibitor dashboard (9 Dec 2026): the Delhi booth card ----
const MPS = env.MP_SESSION_SECRET || ADMIN_SECRET;
const mpAs = (id) => ({ Cookie: 'mp_session=' + id + '.' + crypto.createHmac('sha256', MPS).update(String(id)).digest('hex') });
db.run("INSERT INTO mp_companies (id, company_name, email, password_hash) VALUES (501, 'Acme AI', 'Kavya@Acme.example', '')");
db.run("INSERT INTO mp_companies (id, company_name, email, password_hash) VALUES (502, 'Someone Else', 'other@else.example', '')");
r = await hit('GET', '/api/mp/dashboard/booth', undefined, mpAs(501));
const dd = (r.json && r.json.delhi) || [];
const d0 = dd[0] || {};
check('dashboard: the buyer sees their Delhi booth by its size, in metres and feet, and the sample picture; no number, no area',
  r.status === 200 && dd.length === 1 && !d0.code && d0.name === 'Explorer Booth' && / m \(/.test(d0.size) && /sq ft/.test(d0.size) && !d0.area && !/B3-11/.test(r.text) && /^\/images\/booths\/explorer-booth-3d-600\.webp\?v=\w+$/.test(d0.sample || ''), r.text.slice(0, 400));
check('dashboard: the 3D link opens the hall, not a booth; Logo and artwork opens their booth page',
  d0.floor === '/delhi-floor?from=dashboard' && /^\/delhi-booth\?t=/.test(d0.page || ''), JSON.stringify(d0));
check('dashboard: how far the artwork has got (one file in, one to change, the logo in)',
  d0.walls >= 1 && d0.received === 1 && d0.change === 1 && d0.approved === 0 && d0.logo === true && !!d0.art_by, JSON.stringify(d0));
check('dashboard: no money on the Delhi card', !/amount|price|paise|inr|gst|\u20b9/i.test(JSON.stringify(dd)), JSON.stringify(dd));
r = await hit('GET', d0.page || '/delhi-booth?t=x');
check('dashboard: the booth page link works', r.status === 200 && r.text.includes('Counter front'), String(r.status));
r = await hit('GET', '/api/mp/dashboard/team', undefined, mpAs(501));
check('dashboard: an Explorer Booth gives one pass, and Mumbai\'s branding sizes are not shown for Delhi',
  r.status === 200 && r.json && r.json.passes === 1 && r.json.branding === null, r.text.slice(0, 300));
r = await hit('GET', '/api/mp/dashboard/booth', undefined, mpAs(502));
check('dashboard: another company sees no Delhi booth', !(r.json && r.json.delhi && r.json.delhi.length), r.text.slice(0, 200));
r = await hit('GET', '/marketplace/dashboard');
check('dashboard: the page has the Delhi booth card and the new script', r.text.includes('id="dash-delhi-booth"') && r.text.includes('marketplace-dashboard.js?v=19'), '');

// ---- A company at Mumbai and Delhi (9 Dec 2026): the dashboard manages one event at a time ----
db.run("INSERT INTO exhibitors (id, event_id, company_name, contact_email) VALUES (801, 1, 'Acme AI', 'kavya@acme.example')");
db.run('UPDATE mp_companies SET exhibitor_id = 801 WHERE id = 501');
const withEvent = (ev) => ({ Cookie: mpAs(501).Cookie + '; mp_event=' + ev });
r = await hit('GET', '/api/mp/dashboard/booth', undefined, mpAs(501));
const evs = (r.json && r.json.events) || [];
check('two events: Mumbai is over, so the dashboard opens on Delhi, and offers both',
  r.status === 200 && Number(r.json.event && r.json.event.id) === 2 && evs.length === 2 && evs.find((e) => e.id === 2)?.current === true && evs.find((e) => e.id === 1)?.over === true, r.text.slice(0, 300));
r = await hit('GET', '/api/mp/dashboard/team', undefined, mpAs(501));
check('...and its team and passes are Delhi\'s (the Explorer Booth\'s one pass), with no booth number', r.status === 200 && r.json.passes === 1 && !r.json.booth && !/B3-11/.test(r.text), r.text.slice(0, 200));
r = await hit('GET', '/api/mp/dashboard/booth', undefined, withEvent(1));
check('picking Mumbai: the dashboard manages Mumbai, and the Delhi booth card stays', r.status === 200 && Number(r.json.event && r.json.event.id) === 1 && (r.json.delhi || []).length === 1, r.text.slice(0, 200));
r = await hit('GET', '/api/mp/dashboard/team', undefined, withEvent(1));
check('...its team is Mumbai\'s', r.status === 200 && r.json.passes !== 1, r.text.slice(0, 200));
r = await hit('GET', '/api/mp/dashboard/booth', undefined, withEvent(7));
check('an event the company is not at cannot be picked: Delhi again', Number(r.json && r.json.event && r.json.event.id) === 2, r.text.slice(0, 120));
r = await hit('GET', '/api/mp/dashboard/booth', undefined, { Cookie: mpAs(502).Cookie + '; mp_event=2' });
check('another company cannot pick its way to this one', !(r.json && r.json.company_name) && !(r.json && r.json.delhi && r.json.delhi.length), r.text.slice(0, 120));

// ---- Book a booth inside the app (9 Dec 2026) ----
r = await hit('GET', '/api/booth-application/options');
const opt = r.json || {};
const site = read('public/delhi-exhibit.html');
const noDims = (s) => String(s).replace(/[0-9.]+ × [0-9.]+ m/, 'D');
const siteBooths = [...site.matchAll(/<option value="([^"]+)">([^<]+)<\/option>/g)].filter((m) => m[1] !== 'Undecided' && / \+ GST$/.test(m[2]));
check('app form: the eight sizes, worded and priced as the website form words them',
  r.status === 200 && (opt.booths || []).length === 8 && siteBooths.length === 8 && siteBooths.every((m) => (opt.booths || []).some((b) => b.value === m[1] && noDims(b.label) === noDims(m[2]))),
  JSON.stringify((opt.booths || []).map((b) => b.label)));
check('app form: every list the application route checks', ['company_types', 'revenues', 'stages', 'users', 'markets', 'industries'].every((k) => Array.isArray(opt[k]) && opt[k].length > 1) && opt.revenues.includes(APPLY.revenue) && opt.industries.includes(APPLY.industry), r.text.slice(0, 200));
r = await hit('GET', '/api/app/delhi-booth/mine');
check('app: signed out, nobody\'s applications are shown', r.status === 401, String(r.status));
db.run("INSERT INTO attendees (id, event_id, name, email, badge_type, payment_status) VALUES (7101, 1, 'Meera Rao', 'meera@gamma.example', 'Visitor Pass', 'paid'), (7102, 1, 'Nobody Else', 'nobody@else.example', 'Visitor Pass', 'paid')");
r = await hit('POST', '/api/booth-application', { ...APPLY, company: 'Gamma Vision', name: 'Meera Rao', email: 'meera@gamma.example', mobile: '98200 77881', booth: 'Innovator Booth', stand: '', source: 'app' });
await settle(120);
const gammaId = Number(q('SELECT id FROM inquiries ORDER BY id DESC LIMIT 1')[0].id);
check('app: the application sent from the app is an ordinary Delhi application, marked as from the app',
  r.status === 201 && JSON.parse(q('SELECT metadata FROM inquiries WHERE id = ?', gammaId)[0].metadata).edition === 'delhi-2027' && JSON.parse(q('SELECT metadata FROM inquiries WHERE id = ?', gammaId)[0].metadata).source === 'app', r.text);
r = await hit('GET', '/api/app/delhi-booth/mine', undefined, as(7101));
let mine = (r.json && r.json.applications) || [];
check('app: in review, with nothing to pay yet', r.status === 200 && mine.length === 1 && mine[0].state === 'new' && mine[0].ref === 'BHAI-INQ-' + String(gammaId).padStart(5, '0') && mine[0].wanted === 'Innovator Booth' && !mine[0].pay && !mine[0].page, r.text);
r = await hit('POST', '/api/admin/delhi-booths/' + gammaId + '/approve', { code: 'B3-07', inr: 195000 }, ADMIN);
await settle(120);
r = await hit('GET', '/api/app/delhi-booth/mine', undefined, as(7101));
mine = (r.json && r.json.applications) || [];
check('app: approved, it carries Pay now, the booth size (never its number), its size and how long it is held',
  mine.length === 1 && mine[0].state === 'approved' && /^\/delhi-booth\/pay\?t=/.test(mine[0].pay) && !mine[0].code && !mine[0].floor && !/B3-07/.test(r.text) && mine[0].name === 'Innovator Booth' && /sq ft/.test(mine[0].size) && /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(mine[0].until || ''), r.text);
check('app: no money in the list (the pay page shows it)', !/amount|price|inr|paise|gst|\u20b9/i.test(JSON.stringify(mine)), JSON.stringify(mine));
r = await hit('GET', mine[0].pay || '/delhi-booth/pay?t=x');
check('app: Pay now opens the pay page for that booth', r.status === 200 && r.text.includes('Innovator Booth') && !r.text.includes('B3-07') && r.text.includes('name="legal_name"'), String(r.status));
r = await hit('GET', '/api/app/delhi-booth/mine', undefined, as(7102));
check('app: somebody else sees none of it', r.status === 200 && (r.json.applications || []).length === 0, r.text);
db.run("INSERT OR REPLACE INTO app_settings (key, value) VALUES ('delhi_app', 'on')");
const asDelhi = (id) => ({ Cookie: as(id).Cookie.replace('bai_session=', 'bai_session_2='), 'X-Bhai-Event': '2' });
r = await hit('GET', '/api/app/delhi-booth/mine', undefined, asDelhi(buyer.id));
mine = (r.json && r.json.applications) || [];
check('app (Delhi): the buyer sees the booth as paid, with the booth page for the logo and artwork',
  r.status === 200 && mine.length === 1 && mine[0].state === 'paid' && !mine[0].code && !/B3-11/.test(r.text) && /^\/delhi-booth\?t=/.test(mine[0].page) && !mine[0].pay, r.text);
r = await hit('GET', mine[0] ? mine[0].page : '/delhi-booth?t=x');
check('app (Delhi): that booth page opens', r.status === 200 && r.text.includes('Counter front'), String(r.status));
r = await hit('POST', '/api/booth-application', { ...APPLY, booth: 'Startup Pod', stand: '', source: 'app' });
await settle(120);
r = await hit('GET', '/api/mp/dashboard/booth', undefined, mpAs(501));
const pending = (r.json && r.json.delhi_apps) || [];
check('dashboard: an application not yet paid shows above the booth, in review, with nothing to pay', r.status === 200 && pending.length === 1 && pending[0].state === 'new' && pending[0].wanted === 'Startup Pod' && !pending[0].pay && (r.json.delhi || []).length === 1, r.text.slice(0, 300));

// ---- Admin, after the sale ----
r = await hit('GET', '/api/admin/delhi-booths', undefined, ADMIN);
const paidApp = r.json && (r.json.applications || []).find((x) => Number(x.id) === appId);
check('Admin sees it paid', paidApp && paidApp.state === 'paid', JSON.stringify(paidApp));
r = await hit('POST', '/api/admin/delhi-booths/' + appId + '/release', {}, ADMIN);
check('a paid booth cannot be released here', r.status === 409, r.text);

// ---- Approve on the enquiry desk, by size (the organiser, 14 Dec 2026) ----
// "no deadline for making payment, no payment link ... we need to automate this process, no details
// of booth type approved as per request and price of booth." The desk's Delhi booth card names a
// size; the server picks the booth and sends one email with all of it.
{
  r = await hit('POST', '/api/booth-application', { ...APPLY, booth: 'Startup Booth', stand: '', company: 'Delta Labs', name: 'Meera Rao', email: 'meera@delta.example', mobile: '98100 77881', source: '' });
  await settle(120);
  const dId = Number(q('SELECT id FROM inquiries ORDER BY id DESC LIMIT 1')[0].id);
  r = await hit('GET', '/api/admin/delhi-booths/' + dId + '/offer');
  check('desk card: needs Admin', r.status === 401 || r.status === 403, String(r.status));
  r = await hit('GET', '/api/admin/delhi-booths/' + dId + '/offer', undefined, ADMIN);
  const d = r.json || {};
  const payBy = new Date(Date.now() + 5.5 * 3600e3 + 5 * 86400e3).toISOString().slice(0, 10);
  const sb = (d.sizes || []).find((z) => z.size === 'startup');
  check('desk card: the size applied for, every size with its list price and how many are free, the pay-by date 5 days on',
    r.status === 200 && d.state === 'new' && d.wanted === 'Startup Booth' && d.wanted_size === 'startup' && !!sb && sb.price === 48000 && sb.free > 0 && (d.sizes || []).length === 8 && d.pay_by === payBy && !d.offer && !d.link && d.gst_rate === 18,
    r.text.slice(0, 500));
  r = await hit('POST', '/api/admin/delhi-booths/' + dId + '/approve', { size: 'startup', inr: 60000 }, ADMIN);
  check('desk card: a price above the size\'s list price is refused in words', r.status === 400 && /list price/.test(r.json?.error || ''), r.text);
  r = await hit('POST', '/api/admin/delhi-booths/' + dId + '/approve', { size: 'castle' }, ADMIN);
  check('desk card: an unknown size is refused', r.status === 400, r.text);
  sent.length = 0;
  r = await hit('POST', '/api/admin/delhi-booths/' + dId + '/approve', { size: 'startup' }, ADMIN);
  await settle(120);
  const got = r.json || {};
  const firstCode = got.code;
  const held1 = q("SELECT a.*, b.type_key FROM booth_allocations a JOIN booths b ON b.id = a.booth_id WHERE a.event_id = 2 AND a.notes LIKE ? AND a.released_at IS NULL", '[APP-' + dId + ']%');
  check('desk card: approving a size holds one free booth of that size, at the list price, until the pay-by day',
    r.status === 200 && got.emailed === true && held1.length === 1 && held1[0].type_key === 'startup' && held1[0].status === 'held' && Number(held1[0].amount_inr) === 48000 && String(held1[0].hold_expires_at).slice(0, 10) === payBy && got.until === payBy,
    r.text + ' ' + JSON.stringify(held1));
  const mail1 = sent.find((p) => toOf(p) === 'meera@delta.example');
  const mb = bodyOf(mail1);
  const words = new Date(payBy + 'T12:00:00+05:30').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });
  const mailWords = words.replace(/ (Jan|Feb|Aug|Sep|Oct|Nov|Dec)[a-z]+ /, ' $1 '); // an email writes the month short (28 Dec 2026)
  check('the approval email: the booth approved, the price with GST, the pay-by date (subject and body), the pay link, what happens after the date',
    !!mail1 && mail1.Content.Subject === 'Approved: your Startup Booth at Bharat AI Innovation Delhi 2027, pay by ' + mailWords &&
    mb.includes('Booth approved') && mb.includes('Startup Booth') && mb.includes('&#8377;48,000') && mb.includes('56,640') && mb.includes('Pay by') && mb.includes(mailWords) &&
    /\/delhi-booth\/pay\?t=/.test(mb) && mb.includes('goes back on sale') && mb.includes('Pay &#8377;56,640 for your booth'),
    mail1 ? mail1.Content.Subject + ' | ' + mb.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 700) : 'no email');
  check('the approval email never names the booth number', !!mail1 && !new RegExp(firstCode).test(mail1.Content.Subject + mb), firstCode);
  check('the approval email: the size asked for is the size approved, so no "you applied for" line', !/You applied for/.test(mb) && !/had not chosen/.test(mb));
  const tk = tokenIn(mb, '/delhi-booth/pay');
  check('the pay link stops at the end of the pay-by day (India time), as the hold does', Number(tk.split('.')[1]) === Math.floor(Date.parse(payBy + 'T23:59:59+05:30') / 1000), tk);
  r = await hit('GET', '/delhi-booth/pay?t=' + encodeURIComponent(tk));
  check('that link opens the pay page for a Startup Booth', r.status === 200 && r.text.includes('Pay for your Startup Booth') && !r.text.includes(firstCode), String(r.status));
  r = await hit('GET', '/api/admin/delhi-booths/' + dId + '/offer', undefined, ADMIN);
  const d2 = r.json || {};
  check('desk card after: approved, the booth held (its number for the team), the pay-by day, when the link went, a link to copy',
    d2.state === 'approved' && d2.offer && d2.offer.code === firstCode && d2.offer.size === 'startup' && d2.offer.until === payBy && d2.offer.until_words === words && !!d2.offer.sent_at && /^https:\/\/[^/]+\/delhi-booth\/pay\?t=/.test(d2.link || ''),
    r.text.slice(0, 600));
  check('the application moved to In progress', q('SELECT status FROM inquiries WHERE id = ?', dId)[0].status === 'in_progress');
  sent.length = 0;
  r = await hit('POST', '/api/admin/delhi-booths/' + dId + '/approve', { size: 'startup', inr: 48000 }, ADMIN);
  await settle(120);
  const held2 = q("SELECT a.id FROM booth_allocations a WHERE a.event_id = 2 AND a.notes LIKE ? AND a.released_at IS NULL", '[APP-' + dId + ']%');
  check('"Email it again" keeps the same booth, still one hold, and sends the email again', r.status === 200 && r.json.code === firstCode && held2.length === 1 && sent.some((p) => toOf(p) === 'meera@delta.example'), r.text);
  sent.length = 0;
  r = await hit('POST', '/api/admin/delhi-booths/' + dId + '/approve', { size: 'pod' }, ADMIN);
  await settle(120);
  const held3 = q("SELECT a.*, b.type_key, b.code FROM booth_allocations a JOIN booths b ON b.id = a.booth_id WHERE a.event_id = 2 AND a.notes LIKE ? AND a.released_at IS NULL", '[APP-' + dId + ']%');
  const mail3 = sent.find((p) => toOf(p) === 'meera@delta.example');
  check('another size: a Startup Pod is held, the Startup Booth goes back on sale, and the email says what changed',
    r.status === 200 && held3.length === 1 && held3[0].type_key === 'pod' && Number(held3[0].amount_inr) === 25000 && !!mail3 && /You applied for a Startup Booth\. We have approved a <strong>Startup Pod<\/strong>/.test(bodyOf(mail3)),
    r.text + ' ' + JSON.stringify(held3.map((x) => x.code)));
  r = await hit('GET', '/api/admin/delhi-booths', undefined, ADMIN);
  const back = ((r.json && r.json.booths) || []).find((b) => b.code === firstCode);
  check('the Startup Booth held before is free again on the floor', !!back && back.status === 'available', JSON.stringify(back));
  // None of a size free: the team is told, nothing is held.
  db.run("INSERT INTO booth_allocations (event_id, booth_id, company_name, status) SELECT 2, id, 'Kept back', 'blocked' FROM booths WHERE event_id = 2 AND type_key = 'mega'");
  r = await hit('POST', '/api/booth-application', { ...APPLY, booth: 'Undecided', stand: '', company: 'Epsilon AI', name: 'Arjun Das', email: 'arjun@epsilon.example', mobile: '98100 77882', source: '' });
  await settle(120);
  const eId = Number(q('SELECT id FROM inquiries ORDER BY id DESC LIMIT 1')[0].id);
  r = await hit('GET', '/api/admin/delhi-booths/' + eId + '/offer', undefined, ADMIN);
  check('desk card: "Not sure yet" starts on no size; a size with none free shows 0', r.json && r.json.wanted_size === '' && (r.json.sizes || []).find((z) => z.size === 'mega').free === 0, r.text.slice(0, 300));
  r = await hit('POST', '/api/admin/delhi-booths/' + eId + '/approve', { size: 'mega' }, ADMIN);
  check('desk card: a size with none free is refused in words, nothing held', r.status === 409 && /Every Mega Pavilion/.test(r.json?.error || '') && n("SELECT COUNT(*) FROM booth_allocations WHERE notes LIKE ?", '[APP-' + eId + ']%') === 0, r.text);
  sent.length = 0;
  r = await hit('POST', '/api/admin/delhi-booths/' + eId + '/approve', { size: 'explorer' }, ADMIN);
  await settle(120);
  const mail4 = sent.find((p) => toOf(p) === 'arjun@epsilon.example');
  check('"Not sure yet" approved as an Explorer Booth: the email says the size was chosen for them', r.status === 200 && !!mail4 && /had not chosen a booth size yet, so we have approved a <strong>Explorer Booth<\/strong>/.test(bodyOf(mail4)), r.text);
  // The email's words, which the team can change (the organiser, 15 Dec 2026: "can u gove option to edit
  // the email replies if needed rther that teling you alyeas to edit"). The deal is always added by the app.
  r = await hit('GET', '/api/admin/delhi-booths/' + eId + '/offer', undefined, ADMIN);
  const start = r.json && r.json.wording_start;
  check('desk card: the email words come with the card (the starter words, nothing saved yet, the fields)',
    !!start && JSON.stringify(r.json.wording) === JSON.stringify(start) && r.json.wording_saved === false && r.json.wording_own === false &&
    /\{pay_by\}/.test(start.subject) && (r.json.wording_fields || []).join() === 'first_name,company,booth,total,pay_by,ref', r.text.slice(-700));
  check('the starter words end with the sign-off "Warm regards, Team Bharat AI Innovation"', !!start && start.signoff === 'Warm regards,\nTeam Bharat AI Innovation', JSON.stringify(start && start.signoff));
  const own = { subject: 'Hi {company}: your {booth}', opening: 'Custom opening for {company}, <b>bold?</b>\n\nSecond paragraph.', closing: 'Custom closing. Pay {total} by {pay_by}. Ref {ref}.' };
  const allocs = () => n("SELECT COUNT(*) FROM booth_allocations WHERE notes LIKE ? AND released_at IS NULL", '[APP-' + eId + ']%');
  const before = allocs();
  sent.length = 0;
  r = await hit('POST', '/api/admin/delhi-booths/' + eId + '/preview', { size: 'explorer', wording: own });
  check('"See the email": needs Admin', r.status === 401 || r.status === 403, String(r.status));
  r = await hit('POST', '/api/admin/delhi-booths/' + eId + '/preview', { size: 'explorer', wording: own }, ADMIN);
  const pv = r.json || {};
  check('"See the email": the words filled in, the booth details, price and Pay button still there, typed tags shown as text',
    r.status === 200 && pv.subject === 'Hi Epsilon AI: your Explorer Booth' && pv.to === 'arjun@epsilon.example' &&
    (pv.html || '').includes('Custom opening for <strong>Epsilon AI</strong>, &lt;b&gt;bold?&lt;/b&gt;') && (pv.html || '').includes('Second paragraph.') &&
    (pv.html || '').includes('Booth approved') && (pv.html || '').includes('Pay by') && /for your booth/.test(pv.html || '') && /BHAI-INQ-0*\d+/.test(pv.html || ''),
    r.text.slice(0, 400));
  await settle(60);
  check('"See the email" sends nothing and holds nothing', sent.length === 0 && allocs() === before, sent.length + ' ' + allocs());
  r = await hit('POST', '/api/admin/delhi-booths/' + eId + '/preview', { size: 'explorer', wording: { ...own, closing: 'Pay {price} now.' } }, ADMIN);
  check('a field that does not exist is refused in words', r.status === 400 && /\{price\} in the closing words is not one of the fields/.test(r.json?.error || ''), r.text);
  // The sign-off (the organiser, 15 Dec 2026: "shoudlw not put team bhrata ia innovation in signature").
  r = await hit('POST', '/api/admin/delhi-booths/' + eId + '/preview', { size: 'explorer', wording: { ...own, signoff: 'Thanks,\nPuja, for {company}' } }, ADMIN);
  const sh = (r.json && r.json.html) || '';
  check('the sign-off goes at the end: after the closing words, before the 3D and bank transfer line, fields filled',
    r.status === 200 && sh.includes('Thanks,<br>Puja, for <strong>Epsilon AI</strong>') && sh.indexOf('Custom closing.') < sh.indexOf('Thanks,<br>Puja') && sh.indexOf('Thanks,<br>Puja') < sh.indexOf('Walk the hall in 3D'), sh.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(-400));
  r = await hit('POST', '/api/admin/delhi-booths/' + eId + '/preview', { size: 'explorer', wording: { ...own, signoff: 'x'.repeat(301) } }, ADMIN);
  check('a sign-off over 300 characters is refused in words', r.status === 400 && /sign-off/.test(r.json?.error || ''), r.text);
  r = await hit('POST', '/api/admin/delhi-booths/' + eId + '/approve', { size: 'explorer', wording: { subject: '', opening: 'x', closing: '' } }, ADMIN);
  check('an approval with no subject is refused before any booth is held', r.status === 400 && /subject/.test(r.json?.error || '') && allocs() === before, r.text);
  sent.length = 0;
  r = await hit('POST', '/api/admin/delhi-booths/' + eId + '/approve', { size: 'explorer', wording: own }, ADMIN);
  await settle(120);
  const mail5 = sent.find((p) => toOf(p) === 'arjun@epsilon.example');
  const b5 = bodyOf(mail5);
  check('approved with words changed for this company: they go, and the booth, price, pay-by date and pay link are still in',
    r.status === 200 && !!mail5 && mail5.Content.Subject === 'Hi Epsilon AI: your Explorer Booth' && b5.includes('Custom opening for <strong>Epsilon AI</strong>') &&
    b5.includes('Custom closing. Pay <strong>&#8377;') && b5.includes('Booth approved') && b5.includes('Pay by') && /\/delhi-booth\/pay\?t=/.test(b5) && !b5.includes('goes back on sale') &&
    b5.includes('Warm regards,<br>Team Bharat AI Innovation'),
    mail5 ? mail5.Content.Subject + ' | ' + b5.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 500) : r.text);
  check('the approval email carries the open mark; the preview never does', /\/iq\/o\.gif\?i=\d+&e=[0-9a-z]+&s=[0-9a-f]{32}/.test(b5) && !(pv.html || '').includes('/iq/o.gif'), '');
  check('its history row keeps the address, subject and open mark code', (() => { const d = JSON.parse(q("SELECT detail FROM admin_audit WHERE action = 'delhi.booth.approve' AND entity_id = ? ORDER BY id DESC", String(eId))[0]?.detail || '{}'); return d.to === 'arjun@epsilon.example' && d.subject === 'Hi Epsilon AI: your Explorer Booth' && /^[0-9a-z]+$/.test(d.e || ''); })(), '');
  r = await hit('GET', '/api/admin/delhi-booths/' + eId + '/offer', undefined, ADMIN);
  check('desk card after: this company\'s own words are kept for "Email it again"', r.json && r.json.wording_own === true && r.json.wording.subject === own.subject, r.text.slice(-500));
  sent.length = 0;
  r = await hit('POST', '/api/admin/delhi-booths/' + eId + '/approve', { size: 'explorer' }, ADMIN);
  await settle(120);
  const mail6 = sent.find((p) => toOf(p) === 'arjun@epsilon.example');
  check('an approval that brings no words (Admin, Delhi booths) uses this company\'s own words', r.status === 200 && !!mail6 && mail6.Content.Subject === 'Hi Epsilon AI: your Explorer Booth', mail6 ? mail6.Content.Subject : r.text);
  // The team's own words for every approval, and back to the starter words.
  const team = { subject: 'Your {booth} is approved, pay by {pay_by}', opening: 'Dear team at {company}, good news.', closing: 'Pay by {pay_by}, please.' };
  r = await hit('POST', '/api/admin/delhi-booths/email-wording', { wording: team });
  check('saving the team\'s words: needs Admin', r.status === 401 || r.status === 403, String(r.status));
  r = await hit('POST', '/api/admin/delhi-booths/email-wording', { wording: { ...team, opening: 'Hi {nme}' } }, ADMIN);
  check('saving the team\'s words: a wrong field is refused, nothing saved', r.status === 400 && n("SELECT COUNT(*) FROM app_settings WHERE key = 'delhi_booth_email'") === 0, r.text);
  r = await hit('POST', '/api/admin/delhi-booths/email-wording', { wording: team }, ADMIN);
  check('saving the team\'s words', r.status === 200 && r.json.saved === true && n("SELECT COUNT(*) FROM app_settings WHERE key = 'delhi_booth_email'") === 1, r.text);
  r = await hit('GET', '/api/admin/delhi-booths/' + dId + '/offer', undefined, ADMIN);
  check('another company\'s card now starts on the team\'s words', r.json && r.json.wording_saved === true && r.json.wording_own === false && r.json.wording.subject === team.subject, r.text.slice(-500));
  sent.length = 0;
  r = await hit('POST', '/api/admin/delhi-booths/' + dId + '/approve', { size: 'pod', wording: team }, ADMIN);
  await settle(120);
  const mail7 = sent.find((p) => toOf(p) === 'meera@delta.example');
  check('approved with the team\'s words: they go, and are not kept as that company\'s own',
    r.status === 200 && !!mail7 && /^Your Startup Pod is approved, pay by /.test(mail7.Content.Subject) && bodyOf(mail7).includes('Dear team at <strong>Delta Labs</strong>, good news.') &&
    !JSON.parse(q('SELECT metadata FROM inquiries WHERE id = ?', dId)[0].metadata || '{}').booth_offer.wording, mail7 ? mail7.Content.Subject : r.text);
  r = await hit('POST', '/api/admin/delhi-booths/email-wording', { wording: start }, ADMIN);
  check('the starter words saved: the team\'s words are gone, the starter words are back', r.status === 200 && n("SELECT COUNT(*) FROM app_settings WHERE key = 'delhi_booth_email'") === 0 && JSON.stringify(r.json.wording) === JSON.stringify(start), r.text);
  // The old saved reply can no longer approve a Delhi booth.
  r = await hit('POST', '/api/admin/inquiries/' + eId + '/reply', { message: 'Approved.', subject: 'Approved', template_id: 'booth-approved-delhi' }, ADMIN);
  check('the old "approved (Delhi)" saved reply is refused, pointing to the Delhi booth card', r.status === 409 && /Delhi booth card/.test(r.json?.error || ''), r.text);
  r = await hit('POST', '/api/admin/inquiries/bulk-reply', { ids: [eId], message: 'Approved.', subject: 'Approved', template_id: 'booth-approved-delhi' }, ADMIN);
  check('...and in a reply to many', r.status === 409, r.text);
}

// ---- Paying by bank transfer (the organiser, 16 Dec 2026: "what if some wats to bank tansfer the money instead of
// ccavenue payment gateway"). Our details emailed on request, the booth held longer, the transfer recorded by the team.
{
  r = await hit('POST', '/api/booth-application', { ...APPLY, booth: 'Startup Booth', stand: '', company: 'Gamma Bank AI', name: 'Neha Kapoor', email: 'neha@gamma.example', mobile: '98110 22334', source: '' });
  await settle(120);
  const gId = Number(q('SELECT id FROM inquiries ORDER BY id DESC LIMIT 1')[0].id);
  r = await hit('POST', '/api/admin/delhi-booths/' + gId + '/bank-details-email', {}, ADMIN);
  check('bank: nothing to send before a booth is approved', r.status === 409 && /Approve a booth size first/.test(r.json?.error || ''), r.text);
  r = await hit('POST', '/api/admin/delhi-booths/' + gId + '/approve', { size: 'startup' }, ADMIN);
  await settle(120);
  const offerNow = () => { const o = JSON.parse(q('SELECT metadata FROM inquiries WHERE id = ?', gId)[0].metadata).booth_offer; return typeof o === 'string' ? JSON.parse(o) : o; };
  const gOffer = offerNow();
  r = await hit('GET', '/api/admin/delhi-booths/' + gId + '/offer', undefined, ADMIN);
  check('bank: the card has no bank details yet, the total with GST and the longest hold', r.status === 200 && r.json.bank === null && r.json.total_inr === 56640 && !!r.json.hold_max, JSON.stringify({ b: r.json?.bank, t: r.json?.total_inr }));
  r = await hit('POST', '/api/admin/delhi-booths/' + gId + '/bank-details-email', {}, ADMIN);
  check('bank: emailing them is refused until our details are saved', r.status === 409 && /Add our bank details first/.test(r.json?.error || ''), r.text);
  const BANK = { account_name: 'Aegis Knowledge Trust', bank: 'Test Bank', account_no: '1234 5678 9012', ifsc: 'test0001234', branch: 'Andheri East' };
  r = await hit('POST', '/api/admin/delhi-booths/bank-details', BANK);
  check('bank: saving our details needs Admin', r.status === 401 || r.status === 403, String(r.status));
  r = await hit('POST', '/api/admin/delhi-booths/bank-details', { ...BANK, ifsc: 'TEST1234' }, ADMIN);
  check('bank: a wrong IFSC is refused in words, nothing saved', r.status === 400 && /IFSC/.test(r.json?.error || '') && n("SELECT COUNT(*) FROM app_settings WHERE key = 'delhi_booth_bank'") === 0, r.text);
  r = await hit('POST', '/api/admin/delhi-booths/bank-details', BANK, ADMIN);
  check('bank: our details saved, cleaned (no spaces, IFSC in capitals), the change audited with the last 4 digits only',
    r.status === 200 && r.json.bank.account_no === '123456789012' && r.json.bank.ifsc === 'TEST0001234' &&
    (() => { const d = JSON.parse(q("SELECT detail FROM admin_audit WHERE action = 'delhi.booth.bank_details' ORDER BY id DESC")[0]?.detail || '{}'); return d.account_end === '9012' && !JSON.stringify(d).includes('123456789012'); })(), r.text);
  r = await hit('POST', '/api/admin/delhi-booths/' + gId + '/bank-details-email', { preview: true }, ADMIN);
  check('bank: the preview sends nothing', r.status === 200 && r.json.preview === true && /123456789012/.test(r.json.html) && n("SELECT COUNT(*) FROM admin_audit WHERE action = 'delhi.booth.bank_email'") === 0, r.text.slice(0, 200));
  sent.length = 0;
  r = await hit('POST', '/api/admin/delhi-booths/' + gId + '/bank-details-email', {}, ADMIN);
  await settle(120);
  const bm = sent.find((p) => toOf(p) === 'neha@gamma.example');
  const bb = bodyOf(bm);
  check('bank: the email has the amount with GST, the reference, our account, IFSC, the transfer-by day, TDS and proforma lines; never the booth number',
    r.status === 200 && !!bm && /Bank details for your booth/.test(bm.Content.Subject) && bb.includes('56,640') && bb.includes('BHAI-INQ-' + String(gId).padStart(5, '0')) && bb.includes('123456789012') && bb.includes('TEST0001234') &&
    /Form 16A/.test(bb) && /proforma/.test(bb) && !bb.includes(gOffer.code) && String(bm.Content.From).includes('register@'), bm ? bm.Content.Subject : r.text);
  r = await hit('GET', '/api/admin/delhi-booths/' + gId + '/offer', undefined, ADMIN);
  check('bank: the card says when the details went', !!r.json.bank_sent_at && r.json.bank && r.json.bank.bank === 'Test Bank', JSON.stringify(r.json.bank_sent_at));

  const day = (n) => new Date(Date.now() + 5.5 * 3600e3 + n * 86400e3).toISOString().slice(0, 10);
  r = await hit('POST', '/api/admin/delhi-booths/' + gId + '/hold', { until: day(-1) }, ADMIN);
  check('hold longer: a day in the past is refused', r.status === 400, r.text);
  r = await hit('POST', '/api/admin/delhi-booths/' + gId + '/hold', { until: day(31) }, ADMIN);
  check('hold longer: more than 30 days is refused in words', r.status === 400 && /30 days/.test(r.json?.error || ''), r.text);
  r = await hit('POST', '/api/admin/delhi-booths/' + gId + '/hold', { until: day(14) }, ADMIN);
  const gHold = q('SELECT * FROM booth_allocations WHERE id = ?', gOffer.alloc_id)[0];
  check('hold longer: the booth and the card both say the new day', r.status === 200 && String(gHold.hold_expires_at).slice(0, 10) === day(14) && offerNow().until === day(14), r.text + ' ' + gHold.hold_expires_at);
  r = await hit('GET', '/api/admin/delhi-booths/' + gId + '/offer', undefined, ADMIN);
  check('hold longer: the payment link now lasts to the new day', r.json.state === 'approved' && r.json.offer.until === day(14) && !!r.json.link, JSON.stringify(r.json.offer));

  const rec = (b) => hit('POST', '/api/admin/delhi-booths/' + gId + '/bank-transfer', { utr: 'HDFCN52026121612345', paid_on: day(0), ...b }, ADMIN);
  r = await hit('POST', '/api/admin/delhi-booths/' + gId + '/bank-transfer', { received_inr: '56640', utr: 'HDFCN52026121612345', paid_on: day(0) });
  check('record a transfer: needs Admin', r.status === 401 || r.status === 403, String(r.status));
  r = await rec({ received_inr: '50,000' });
  check('record a transfer: short money is refused, saying how much is missing', r.status === 400 && /6,640 short/.test(r.json?.error || ''), r.text);
  r = await rec({ received_inr: '50000', tds_inr: '6640' });
  check('record a transfer: TDS above 10% of the price is refused', r.status === 400 && /TDS is at most 10%/.test(r.json?.error || ''), r.text);
  r = await rec({ received_inr: '56640', utr: '12' });
  check('record a transfer: a UTR too short is refused', r.status === 400 && r.json.field === 'utr', r.text);
  r = await rec({ received_inr: '56640', paid_on: day(1) });
  check('record a transfer: a day in the future is refused', r.status === 400 && r.json.field === 'paid_on', r.text);
  check('record a transfer: nothing recorded by the refusals', n("SELECT COUNT(*) FROM payment_orders WHERE gateway = 'bank'") === 0 && !JSON.parse(q('SELECT metadata FROM inquiries WHERE id = ?', gId)[0].metadata).booth_paid_at, '');
  sent.length = 0;
  r = await rec({ received_inr: '55,680', tds_inr: '960', utr: 'hdfcn 52026121612345', gstin: '', legal_name: 'Gamma Bank AI Private Limited', address: '' });
  await settle(200);
  const bo = q("SELECT * FROM payment_orders WHERE gateway = 'bank' ORDER BY id DESC LIMIT 1")[0];
  check('record a transfer: 2% TDS kept back is accepted; a bank order for the full total, paid, with the UTR and the day',
    r.status === 200 && !!bo && bo.status === 'paid' && Number(bo.amount_paise) === 5664000 && bo.tracking_id === 'HDFCN52026121612345' && bo.payment_mode === 'Bank transfer' && String(bo.paid_at).startsWith(day(0)) && bo.pass_type === 'Booth: Startup Booth' && Number(bo.event_id) === 2, r.text + ' ' + JSON.stringify(bo));
  const gSold = q('SELECT * FROM booth_allocations WHERE id = ?', gOffer.alloc_id)[0];
  check('record a transfer: the booth is sold to them, with what arrived and the TDS on the booth record', gSold.status === 'confirmed' && gSold.payment_status === 'paid' && Number(gSold.amount_paid_inr) === 55680 && Number(gSold.tds_deducted_inr) === 960 && String(gSold.paid_date).startsWith(day(0)) && Number(gSold.exhibitor_id) > 0, JSON.stringify(gSold));
  const gm = JSON.parse(q('SELECT status, metadata FROM inquiries WHERE id = ?', gId)[0].metadata);
  if (typeof gm.booth_bank === 'string') gm.booth_bank = JSON.parse(gm.booth_bank);
  check('record a transfer: the application is paid by bank, with who recorded it', gm.booth_paid_via === 'bank' && gm.booth_bank && Number(gm.booth_bank.tds_inr) === 960 && !!gm.booth_bank.by && q('SELECT status FROM inquiries WHERE id = ?', gId)[0].status === 'won', JSON.stringify(gm.booth_bank));
  const cm = sent.find((p) => toOf(p) === 'neha@gamma.example' && /Booth confirmed/.test(p.Content.Subject));
  const cb = bodyOf(cm);
  check('record a transfer: they get the confirmation: paid by bank transfer, what arrived, the TDS and the Form 16A ask, the UTR, the booth page; no CCAvenue line, no booth number',
    !!cm && /Bank transfer on/.test(cb) && cb.includes('55,680') && cb.includes('960') && /Form 16A/.test(cb) && cb.includes('HDFCN52026121612345') && /\/delhi-booth\?t=/.test(cb) && !/CCAvenue reference/.test(cb) && !cb.includes(gOffer.code), cm ? cm.Content.Subject : JSON.stringify(sent.map((p) => p.Content.Subject)));
  const tm = sent.find((p) => /Booth paid, Delhi 2027: Gamma Bank AI/.test(p.Content.Subject));
  check('record a transfer: the team email says bank transfer, the UTR and to collect the Form 16A', !!tm && /bank transfer, UTR HDFCN52026121612345/.test(bodyOf(tm)) && /Form 16A/.test(bodyOf(tm)), tm ? bodyOf(tm).slice(0, 300) : 'none');
  const rcp = q('SELECT * FROM invoices WHERE order_ref = ?', bo.order_id)[0];
  check('record a transfer: the receipt (when invoicing is set up) names the bank transfer, not CCAvenue', !rcp || /^Bank transfer, UTR HDFCN52026121612345$/.test(String(rcp.payment_ref || '')), JSON.stringify(rcp && rcp.payment_ref));
  r = await rec({ received_inr: '56640', utr: 'ICIC0000999888777' });
  check('record a transfer: a second time is refused, it is paid', r.status === 409 && /paid for already/.test(r.json?.error || ''), r.text);
  r = await hit('GET', '/api/admin/delhi-booths/' + gId + '/offer', undefined, ADMIN);
  check('record a transfer: the card says paid by bank, with what arrived', r.json.state === 'paid' && r.json.paid_via === 'bank' && Number(r.json.bank_paid.received_inr) === 55680, JSON.stringify({ s: r.json.state, v: r.json.paid_via }));
  const gRow = ((await hit('GET', '/api/admin/inquiries?event_id=2', undefined, ADMIN)).json?.inquiries || []).find((x) => Number(x.id) === gId);
  check('record a transfer: the desk row says paid', gRow?.booth_pay?.state === 'paid', JSON.stringify(gRow?.booth_pay));
}

// ---- How the 3D floor is used (9 Dec 2026, 0074_floor_use.sql): daily totals only, Admin only ----
const use = (body, origin = 'https://bharataiinnovation.com') => raw('POST', '/api/floor3d/use', typeof body === 'string' ? body : JSON.stringify(body), { 'Content-Type': 'application/json', ...(origin ? { Origin: origin } : {}) });
r = await use({ open: 1, phone: 1 });
check('floor use: before the table exists, the page gets 204 and nothing is kept', r.status === 204, String(r.status));
r = await hit('GET', '/api/admin/delhi-booths/floor-use', undefined, ADMIN);
check('floor use: the desk says the table is not loaded yet', r.status === 200 && r.json && r.json.ready === false, r.text);
db.exec(read('migrations/0074_floor_use.sql'));
db.exec(read('migrations/0074_floor_use.sql'));
r = await use({ open: 1, phone: 1, booth: 999, booth_pod: 2, name: 5, email: 1, apply: 'x' });
check('floor use: a batch is taken', r.status === 204, String(r.status));
await use({ open: 1, desktop: 1 });
await use({ open: 1 }, 'https://elsewhere.example');
await use({ open: 1 }, '');
await use('{"open":' + '1'.repeat(2100) + '}');
await use('[1,2]');
const used = Object.fromEntries(q('SELECT k, n FROM floor_use').map((x) => [x.k, Number(x.n)]));
check('floor use: only the known counts, added up (open 2, phone 1, desktop 1, booth capped at 50, booth_pod 2); other sites, bad bodies and unknown keys add nothing',
  used.open === 2 && used.phone === 1 && used.desktop === 1 && used.booth === 50 && used.booth_pod === 2 && Object.keys(used).length === 5, JSON.stringify(used));
const istToday = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
check('floor use: one row per day and count, on the India date', n('SELECT COUNT(DISTINCT day) FROM floor_use') === 1 && q('SELECT day FROM floor_use')[0].day === istToday, JSON.stringify(q('SELECT DISTINCT day FROM floor_use')));
r = await hit('GET', '/api/admin/delhi-booths/floor-use', undefined, ADMIN);
check('floor use: Admin reads the totals', r.status === 200 && r.json && r.json.ready === true && r.json.today === istToday && r.json.rows.length === 5, r.text);
r = await hit('GET', '/api/admin/delhi-booths/floor-use');
check('floor use: nobody else can read them', r.status === 401 || r.status === 403, String(r.status));

console.log(fails ? `\n${fails} failed` : '\nall passed');
process.exit(fails ? 1 : 0);
