// Unit: the GST rules of a tax invoice (src/lib/gst-invoice.ts), each alone, and the sums of
// the invoice list (public/static/invoice-desk.js). The accounts team's three conditions and two
// declarations of 28 Dec 2026. No server, no database.
// Run:  node scripts/verify/unit-gst-invoice.mjs
import { readFileSync } from 'node:fs';
import { transformSync } from 'esbuild';

const read = (p) => readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
const js = transformSync(read('src/lib/gst-invoice.ts'), { loader: 'ts', format: 'esm' }).code;
const G = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));
let fails = 0, passes = 0;
const check = (n, ok, d = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  <- ' + (typeof d === 'string' ? d : JSON.stringify(d)))); if (ok) passes++; else fails++; };

const seller = { sellerState: 'Maharashtra', sellerCode: '27' };
const place = (gstin, event = 'delhi', more = {}) => G.gstPlaceOf({ gstin, event, ...seller, ...more });

// ---- the three conditions ----
let p = place('');
check('1. no GSTIN: Delhi, IGST', p.place === 'Delhi' && !p.intra, p);
p = place('27AAACB1234C1Z5');
check('2. a Maharashtra GSTIN: Maharashtra, CGST and SGST', p.place === 'Maharashtra' && p.intra, p);
for (const [code, state] of [['29', 'Karnataka'], ['07', 'Delhi'], ['24', 'Gujarat'], ['36', 'Telangana']]) {
  p = place(code + 'AAACB1234C1Z5');
  check('3. a GSTIN of ' + state + ': that state, IGST', p.place === state && !p.intra, p);
}
check('every state code but the seller\'s own is IGST', Object.keys(G.GST_STATES).every((k) => place(k + 'AAACB1234C1Z5').intra === (k === '27')));
p = place('', 'mumbai');
check('an item for an event held in Mumbai keeps Maharashtra when there is no GSTIN, as its invoices had', p.place === 'Maharashtra' && p.intra, p);
check('so does the AI Agent Summit, held in Mumbai', place('', 'summit').place === 'Maharashtra');
check('a place typed by hand still counts, and IGST can still be forced', place('', 'delhi', { typedPlace: 'Goa' }).place === 'Goa' && place('27AAACB1234C1Z5', 'delhi', { forceIgst: true }).intra === false);

// ---- the GSTIN ----
check('a GSTIN is cleaned: spaces out, capitals', G.cleanGstin(' 27aaacb1234c 1z5 ') === '27AAACB1234C1Z5');
check('N/A, nil, none and a dash mean there is none', ['N/A', 'na', 'NIL', 'None', '-', 'Not applicable', '', null].every((x) => G.cleanGstin(x) === ''), ['N/A', 'na', 'NIL', 'None', '-', 'Not applicable'].map(G.cleanGstin));
check('a good one passes, a short one and an unknown state are named', G.gstinProblem('27AAACB1234C1Z5') === null && G.gstinProblem('') === null && /15 characters/.test(G.gstinProblem('27AAACB')) && /starts with 45/.test(G.gstinProblem('45AAACB1234C1Z5')));

// ---- what an item is ----
const items = [
  ['Booth: Startup Pod - Bharat AI Innovation Delhi 2027', 'booth', 'delhi', 'Startup Pod'],
  ['VIP Pass - Bharat AI Innovation Delhi 2027', 'pass', 'delhi', 'VIP Pass'],
  ['Delegate Pass - Bharat AI Innovation Conference & Exhibition 2026', 'pass', 'mumbai', 'Delegate Pass'],
  ['Delegate Pass @ Bharat AI Innovation 2026', 'pass', 'mumbai', 'Delegate Pass'],
  ['Upgrade from Delegate Pass to VIP Pass - Bharat AI Innovation Conference & Exhibition 2026', 'pass', 'mumbai', 'Upgrade from Delegate Pass to VIP Pass'],
  ['Startup Booth - Bharat AI Innovation Conference & Exhibition 2026', 'booth', 'mumbai', 'Startup Booth'],
  ['Masterclass seat: Developing AI agents - AI Agent Summit 2027', 'pass', 'summit', 'Masterclass seat: Developing AI agents'],
  ['Title partnership - Bharat AI Innovation Delhi 2027', 'other', 'delhi', 'Title partnership'],
];
for (const [text, kind, event, item] of items) check('"' + text + '" is ' + kind + ' income, ' + event, G.incomeKindOf(text) === kind && G.invoiceEventOf(text) === event && G.invoiceItemOf(text) === item, [G.incomeKindOf(text), G.invoiceEventOf(text), G.invoiceItemOf(text)]);
check('"Exhibition" in the event\'s name does not make a pass a booth', G.incomeKindOf('Delegate Pass - Bharat AI Innovation Conference & Exhibition 2026') === 'pass');
check('a description that names no event goes by the person\'s own', G.invoiceEventOf('Delegate Pass', 1) === 'mumbai' && G.invoiceEventOf('Delegate Pass', 3) === 'summit' && G.invoiceEventOf('Delegate Pass', null, 'delhi') === 'delhi');

// ---- the declarations ----
let d = G.gstDeclarations('india');
check('India: both are printed, the first ticked', d.length === 2 && d[0].ticked && !d[1].ticked && d[0].title === 'Company Registered in India' && d[1].title === 'Company Registered outside India');
check('the accounts team\'s words are in both, the SEZ note in the first only', d.every((x) => /Section 12\(6\) of the GST Act/.test(x.note) && /conducted in Delhi/.test(x.note) && /not being treated as an export of services/.test(x.note) && /GST @18% is applicable/.test(x.note)) && /^If applicant is SEZ party/.test(d[0].note) && !/SEZ/.test(d[1].note));
d = G.gstDeclarations('sez');
check('an SEZ unit: the first ticked, and it says so', d[0].ticked && !d[1].ticked && /SEZ party/.test(d[0].title));
d = G.gstDeclarations('overseas');
check('outside India: the second ticked', !d[0].ticked && d[1].ticked);

// ---- what is printed ----
const delhi = { item_desc: 'VIP Pass - Bharat AI Innovation Delhi 2027', buyer_address: 'A\nB', buyer_gstin: '' };
let look = G.invoiceLook(delhi, false, { ship: '', reg: 'india' }, 'Aegis Graham Bell Awards');
check('a new tax invoice: Bharat AI Innovation, N/A, the shipping address is the billing one, two declarations', look.brand === 'Bharat AI Innovation' && look.gstNo === 'N/A' && look.shipping === 'A\nB' && look.declarations.length === 2, look);
look = G.invoiceLook(delhi, false, { ship: 'C\nD', reg: 'india' }, '');
check('its own shipping address when they gave one', look.billing === 'A\nB' && look.shipping === 'C\nD');
look = G.invoiceLook({ ...delhi, item_desc: items[2][0] }, false, { ship: '', reg: 'india' }, '');
check('the declarations name Delhi, so a Mumbai item prints none', look.declarations.length === 0);
look = G.invoiceLook(delhi, false, null, 'Aegis Graham Bell Awards');
check('a tax invoice already sent (no record beside it) is drawn as it was sent', look.brand === 'Aegis Graham Bell Awards' && look.gstNo === 'Unregistered' && look.shipping === look.billing && look.declarations.length === 0, look);
look = G.invoiceLook(delhi, true, null, 'Aegis Graham Bell Awards');
check('a receipt prints the event\'s name and N/A, and no declaration', look.brand === 'Bharat AI Innovation' && look.gstNo === 'N/A' && look.declarations.length === 0, look);
check('a name an organiser sets in Settings still counts', G.invoiceBrandOf('Bharat AI Expo') === 'Bharat AI Expo' && G.invoiceBrandOf('Aegis Graham Bell Awards') === 'Bharat AI Innovation' && G.invoiceBrandOf('') === 'Bharat AI Innovation');
check('the record beside an invoice is read back, and a broken one is none', G.invoiceExtraOf('{"ship":"X","reg":"sez"}').reg === 'sez' && G.invoiceExtraOf('{"reg":"nonsense"}').reg === 'india' && G.invoiceExtraOf('{oops') === null && G.invoiceExtraOf('') === null);

// ---- the page that lists them ----
const desk = read('public/static/invoice-desk.js');
check('the list never works out a tax itself: no rate, no state in its code', !/0\.18|1\.18|Maharashtra|CGST/.test(desk));
const src = read('src/index.tsx');
check('both screens load the one list and form', (src.match(/\/static\/invoice-desk\.js\?v=\$\{INVOICE_DESK_VERSION\}/g) || []).length === 2 && (src.match(/\/css\/invoice-desk\.css\?v=\$\{INVOICE_DESK_VERSION\}/g) || []).length === 2);

console.log(`\n${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
