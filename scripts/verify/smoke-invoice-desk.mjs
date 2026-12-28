// Integration: tax invoices as the accounts team asked for them on 28 Dec 2026, on the built
// worker with real SQLite. Each kind of buyer is invoiced through the real route and the page and
// the PDF are read back; then the "Invoices issued" list: booth income apart from pass income,
// the company on every row, the event filter. Every buyer here is made up.
// Run: npm run build, then node scripts/verify/smoke-invoice-desk.mjs
// With INVOICE_OUT=<folder> it leaves the pages and PDFs there to be looked at.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PDFArray, PDFDocument, PDFRawStream, decodePDFRawStream } from 'pdf-lib';
import { at, makeWorld, check, done, mailTo, bodyOf } from './inquiry-world.mjs';

at('2026-12-29', '11:00');
const { call, rows, insert, db, D1, env, worker } = makeWorld({ pipeline: true });
// D1's batch gives each statement's own result, the new row's id among them.
D1.batch = async (list) => { const out = []; for (const s of list) out.push({ results: [], ...(await s.run()) }); return out; };
const set = (k, v) => db.run('INSERT OR REPLACE INTO app_settings (key, value) VALUES (?, ?)', [k, v]);
db.run("INSERT INTO events (id, title, start_date, end_date) VALUES (2, 'Bharat AI Innovation Delhi 2027', '2027-07-28', '2027-07-29')");
for (const [k, v] of Object.entries({ inv_legal_name: 'Aegis Knowledge Trust', inv_brand_line: 'Aegis Graham Bell Awards', inv_address: 'Powai, Mumbai 400076', inv_gstin: '27AAATA1234B1Z5',
  inv_state: 'Maharashtra', inv_state_code: '27', inv_sac: '998596', inv_prefix: 'AKT', inv_next_number: '135', rcpt_next_number: '184', inv_accounts_email: 'accounts@aegis.example',
  // as long as the real ones: the bank's five lines and the footer are what fill the page
  inv_bank: 'Account name: Aegis Knowledge Trust\nBank: Example Bank Limited, Powai Branch, Mumbai\nAccount number: 00000000000000\nIFSC: EXAM0000000, Current account\nSend the UTR to the accounts team after the transfer', inv_footer_note: 'This is a computer generated invoice. Subject to Mumbai jurisdiction. Write to the accounts team for help.' })) set(k, v);

const OUT = process.env.INVOICE_OUT || '';
if (OUT) mkdirSync(OUT, { recursive: true });
const DELHI_PASS = 'VIP Pass - Bharat AI Innovation Delhi 2027', DELHI_BOOTH = 'Booth: Startup Booth - Bharat AI Innovation Delhi 2027';
let n = 0;
const issue = (body) => { n++; return call('/api/admin/invoices', { method: 'POST', admin: true, actor: 'Accounts', body: { buyer_name: 'Buyer ' + n, buyer_email: 'buyer' + n + '@example.com', order_ref: 'BAI-T' + n, payment_ref: 'CCAvenue 11500000' + n, total_amount: 11800, item_desc: DELHI_PASS, buyer_address: '12 Test Street, Pune 411001', ...body } }); };
// Where the lowest line of text on the sheet stands, in points from its bottom edge.
const lowest = (pdf) => {
  const pg = pdf.getPage(0), c = pg.node.Contents();
  const list = c instanceof PDFArray ? c.asArray().map((x) => pdf.context.lookup(x)) : [c];
  const text = list.filter((x) => x instanceof PDFRawStream).map((x) => Buffer.from(decodePDFRawStream(x).decode()).toString('latin1')).join('\n');
  const low = Math.min(...[...text.matchAll(/1 0 0 1 [\d.-]+ ([\d.-]+) Tm/g)].map((m) => Number(m[1])));
  const k = Number((text.match(/([\d.]+) 0 0 [\d.]+ 0 0 cm/) || [0, 1])[1]);
  return k < 1 ? low * k + pg.getHeight() * (1 - k) : low;
};
const look = async (r, name) => {
  const page = await call(r.json.url);
  const res = await worker.fetch(new Request('https://bharataiinnovation.com' + r.json.url + '/pdf'), env, { waitUntil() {}, passThroughOnException() {} });
  const bytes = new Uint8Array(await res.arrayBuffer());
  const pdf = await PDFDocument.load(bytes);
  if (OUT) { writeFileSync(join(OUT, name + '.html'), page.text); writeFileSync(join(OUT, name + '.pdf'), bytes); }
  return { low: lowest(pdf), html: page.text, words: page.text.replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&#10003;/g, '✓').replace(/\s+/g, ' '), pages: pdf.getPageCount(), subject: pdf.getSubject() };
};
const row = (r) => rows('SELECT * FROM invoices WHERE id = ?', [r.json.id])[0];

// ---- the three conditions, each on paper ----
let r = await issue({});
let v = row(r), p = await look(r, '1-no-gstin');
check('1. no GSTIN: place of supply Delhi, IGST 18%', r.status === 201 && v.place_of_supply === 'Delhi' && v.igst_paise === 180000 && v.cgst_paise === 0 && v.taxable_paise === 1000000, JSON.stringify(v));
check('...GST No. prints N/A, never "Unregistered"', /GST No: - N\/A/.test(p.words) && !/Unregistered/i.test(p.words), p.words.slice(0, 900));
check('...the invoice says Bharat AI Innovation and nowhere the awards\' name', /Bharat AI Innovation/.test(p.words) && !/Graham Bell/.test(p.html), p.words.slice(0, 300));
r = await issue({ buyer_company: 'Pune Robotics Pvt Ltd', buyer_gstin: '27aaacb1234c1z5' });
v = row(r); p = await look(r, '2-maharashtra');
check('2. a Maharashtra GSTIN: Maharashtra, CGST 9% + SGST 9%', v.place_of_supply === 'Maharashtra' && v.cgst_paise === 90000 && v.sgst_paise === 90000 && v.igst_paise === 0 && v.buyer_gstin === '27AAACB1234C1Z5' && p.words.includes('27AAACB1234C1Z5'), JSON.stringify(v));
r = await issue({ buyer_company: 'Bengaluru Vision Labs', buyer_gstin: '29AAACB1234C1Z5', shipping_address: 'Plant 4, Hosur Road\nBengaluru 560068', item_desc: DELHI_BOOTH });
v = row(r); p = await look(r, '3-karnataka-shipping');
check('3. a GSTIN of another state: that state, IGST 18%', v.place_of_supply === 'Karnataka' && v.igst_paise === 180000 && v.cgst_paise + v.sgst_paise === 0, JSON.stringify(v));
check('...billing and shipping address each in its own place', /12 Test Street, Pune 411001/.test(p.words) && /Plant 4, Hosur Road/.test(p.words) && (p.html.match(/Plant 4, Hosur Road/g) || []).length === 1);

// ---- the two declarations ----
check('India: both declarations are printed, the first ticked', /GST Declaration ✓ 1\. Company Registered in India If applicant is SEZ party: As per Section 12\(6\) of the GST Act/.test(p.words) && /applicable\. 2\. Company Registered outside India As per Section 12\(6\)/.test(p.words), p.words.slice(-1600));
r = await issue({ buyer_company: 'Kandla Zone Systems', buyer_gstin: '24AAACB1234C1Z5', buyer_reg: 'sez' });
p = await look(r, '4-sez');
check('an SEZ unit: the first ticked, naming the SEZ party', /✓ 1\. Company Registered in India \(SEZ party\)/.test(p.words) && !/✓ 2\./.test(p.words));
r = await issue({ buyer_company: 'Nordic Sensors Oy', buyer_reg: 'overseas', buyer_address: 'Mannerheimintie 1\n00100 Helsinki\nFinland' });
v = row(r); p = await look(r, '5-outside-india');
check('outside India: the second ticked, N/A, Delhi, IGST', /✓ 2\. Company Registered outside India/.test(p.words) && !/✓ 1\./.test(p.words) && v.place_of_supply === 'Delhi' && v.igst_paise === 180000 && /GST No: - N\/A/.test(p.words));
r = await issue({ buyer_company: 'A Company With A Very Long Registered Name For Testing The Page Private Limited', buyer_gstin: '09AAACB1234C1Z5', buyer_reg: 'sez',
  buyer_address: 'Unit 1204, Tower B, Example Business Park, Sector 62, Near The Very Long Landmark Name, Noida, Gautam Buddha Nagar, Uttar Pradesh 201309, India', shipping_address: 'Warehouse 7, Plot 18, Example Industrial Area Phase II, Behind The Second Landmark, Greater Noida, Uttar Pradesh 201306, India', item_desc: DELHI_BOOTH });
p = await look(r, '6-longest');
check('the PDF stays on its one page, long names, two addresses, declarations and bank details included', p.pages === 1 && p.low > 14 && !/2026/.test(p.subject), p.pages + ', lowest line ' + p.low + ', ' + p.subject);
r = await issue({ buyer_company: 'Many Lines Limited', buyer_gstin: '09AAACB1234C1Z5', buyer_address: Array.from({ length: 16 }, (_, i) => 'Address line ' + (i + 1)).join('\n'), item_desc: DELHI_BOOTH });
p = await look(r, '9-sixteen-lines');
check('an address of sixteen lines: drawn smaller, still nothing off the bottom', p.pages === 1 && p.low > 14, 'lowest line ' + p.low);

// ---- what is refused, and nothing written ----
const count = () => rows('SELECT COUNT(*) AS n FROM invoices')[0].n;
const next = () => rows("SELECT value FROM app_settings WHERE key = 'inv_next_number'")[0].value;
const before = count() + '|' + next();
for (const [what, body, says] of [
  ['no billing address', { buyer_address: ' ' }, /billing address/i],
  ['a GSTIN that is not one', { buyer_gstin: '27ABC' }, /15 characters/],
  ['a GSTIN of no state', { buyer_gstin: '45AAACB1234C1Z5' }, /not a state code/],
  ['outside India with a GSTIN', { buyer_reg: 'overseas', buyer_gstin: '29AAACB1234C1Z5' }, /outside India has no GSTIN/],
]) { r = await issue(body); check('refused: ' + what, r.status === 400 && says.test(r.json?.error || ''), r.text); }
check('a refusal writes nothing and uses no number', count() + '|' + next() === before);

// ---- the line under the form, before Issue ----
r = await call('/api/admin/invoices/check', { method: 'POST', admin: true, body: { total_amount: 11800, item_desc: DELHI_PASS, buyer_address: 'x', buyer_gstin: '27AAACB1234C1Z5' } });
check('the check says what will be printed', r.json?.ok === true && r.json.place_of_supply === 'Maharashtra' && r.json.tax === 'CGST @ 9% + SGST @ 9%' && r.json.gst_no === '27AAACB1234C1Z5' && r.json.taxable === '10,000.00', r.text);
r = await call('/api/admin/invoices/check', { method: 'POST', admin: true, body: { total_amount: 11800, item_desc: DELHI_PASS, buyer_address: 'x', buyer_gstin: 'n/a' } });
check('...and N/A typed as a GSTIN is none', r.json?.gst_no === 'N/A' && r.json.place_of_supply === 'Delhi' && r.json.tax === 'IGST @ 18%', r.text);
check('it stores nothing', count() + '|' + next() === before);
r = await call('/api/admin/invoices/check', { method: 'POST', body: {} });
check('it is for signed-in people only, at /admin and at /finance', r.status === 401 && (await call('/api/finance/invoices/check', { method: 'POST', body: {} })).status === 401, r.status);

// ---- the email ----
let m = mailTo('buyer3@example.com')[0];
check('a booth\'s email does not call it a pass', !!m && />For<\/td>/.test(bodyOf(m)) && !/>Pass<\/td>/.test(bodyOf(m)) && !/Section 12\(6\)/.test(bodyOf(m)), bodyOf(m).slice(0, 400));

// ---- an invoice settles the right person ----
for (const [ev, id] of [[1, 501], [2, 502]]) insert('attendees', { id, event_id: ev, name: 'Same Person', email: 'same@example.com', company: 'Same Co', badge_type: 'VIP Pass', payment_status: 'pending' });
await issue({ buyer_name: 'Same Person', buyer_email: 'same@example.com' });
const paid = (id) => rows('SELECT payment_status FROM attendees WHERE id = ?', [id])[0].payment_status;
check('a Delhi invoice confirms the Delhi registration of that email, not the Mumbai one', paid(502) === 'paid' && paid(501) === 'pending', paid(501) + ' ' + paid(502));
insert('attendees', { id: 503, event_id: 2, name: 'Booth Contact', email: 'booth@example.com', company: 'Booth Co', badge_type: 'VIP Pass', payment_status: 'pending' });
await issue({ buyer_name: 'Booth Contact', buyer_email: 'booth@example.com', item_desc: DELHI_BOOTH });
check('a booth\'s invoice confirms nobody\'s pass', paid(503) === 'pending');

// ---- documents that went out before stay as they were ----
const old = (no, more) => insert('invoices', { invoice_no: no, buyer_name: 'Old Buyer', buyer_email: 'old@example.com', buyer_company: '', buyer_gstin: '', buyer_address: 'Old Street 1', buyer_phone: '', item_desc: 'Delegate Pass - Bharat AI Innovation Conference & Exhibition 2026',
  order_ref: 'BAI-OLD', payment_ref: 'CCAvenue 1', paid_at: '2026-11-02 08:00:00', gst_rate: 18, taxable_paise: 499900, cgst_paise: 44991, sgst_paise: 44991, igst_paise: 0, total_paise: 589882, place_of_supply: 'Maharashtra', created_at: '2026-11-02 08:00:00', ...more });
insert('attendees', { id: 504, event_id: 1, name: 'Old Buyer', email: 'old@example.com', company: 'Old Buyer Industries', badge_type: 'Delegate Pass', payment_status: 'paid' });
const oldInv = old('AKT/26-27/120', { attendee_id: 504 });
old('RCT/26-27/90', { attendee_id: 504 });
let list = (await call('/api/admin/invoices', { admin: true })).json;
const byNo = (no) => list.find((x) => x.invoice_no === no);
p = await look({ json: byNo('AKT/26-27/120') }, '7-old-invoice');
check('a tax invoice sent before is still drawn as it was sent', /Aegis Graham Bell Awards/.test(p.words) && /Unregistered/.test(p.words) && !/GST Declaration/.test(p.words) && /CGST/.test(p.words));
p = await look({ json: byNo('RCT/26-27/90') }, '8-receipt');
check('a receipt says Bharat AI Innovation and N/A, with its own figures', !/Graham Bell/.test(p.html) && /N\/A/.test(p.words) && !/Unregistered/.test(p.words) && !/GST Declaration/.test(p.words) && /4,999\.00/.test(p.words));

// ---- the list ----
check('every row says its kind of income', byNo('AKT/26-27/137').income === 'booth' && byNo('AKT/26-27/135').income === 'pass' && list.every((x) => ['booth', 'pass', 'other'].includes(x.income)), JSON.stringify(list.map((x) => [x.invoice_no, x.income])));
check('...its item without the word Booth in front, its event, receipt or tax invoice', byNo('AKT/26-27/137').item === 'Startup Booth' && byNo('AKT/26-27/137').event_label === 'Delhi 2027' && byNo('RCT/26-27/90').doc === 'receipt' && byNo('AKT/26-27/120').doc === 'invoice' && byNo('AKT/26-27/120').event_label === 'Mumbai 2026');
check('the company is on the row: the one invoiced, else the one they registered with', byNo('AKT/26-27/136').company === 'Pune Robotics Pvt Ltd' && byNo('RCT/26-27/90').company === 'Old Buyer Industries' && byNo('AKT/26-27/135').company === '');
check('amounts in paise, the day for the month filter, the date as printed', byNo('RCT/26-27/90').total_paise === 589882 && byNo('RCT/26-27/90').day === '2026-11-02' && !!byNo('RCT/26-27/90').date);
check('the link on a row opens that document and no other', (await call(byNo('RCT/26-27/90').url)).status === 200 && (await call('/invoice/' + oldInv + '.' + byNo('RCT/26-27/90').url.split('.')[1])).status === 404);
const delhi = (await call('/api/admin/invoices?event_id=2', { admin: true })).json, mumbai = (await call('/api/admin/invoices?event_id=1', { admin: true })).json;
check('the event tab: Delhi\'s on Delhi, Mumbai\'s on Mumbai, all of them together', delhi.every((x) => x.event === 'delhi') && mumbai.length === 2 && delhi.length + mumbai.length === list.length, delhi.length + ' + ' + mumbai.length + ' of ' + list.length);
for (let i = 0; i < 260; i++) old('RCT/26-27/' + (1000 + i), { order_ref: 'BAI-M' + i });
list = (await call('/api/admin/invoices', { admin: true })).json;
check('more than 200 documents are all listed (it stopped at 200 before)', list.length === count(), list.length + ' of ' + count());

// ---- Settings ----
r = await call('/api/admin/settings', { admin: true });
check('Settings shows the name that prints', r.json?.inv_brand_line === 'Bharat AI Innovation', r.json?.inv_brand_line);
done();
