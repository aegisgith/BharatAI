// UNIT for the hand-written pages after the price rise (6 Nov 2026). The worker's pages
// read the price tables and change by themselves; these pages do not, and on the morning
// of 6 Nov three of them still promised 4,999 while checkout charged 8,999.
// Each page must carry today's price beside the old one struck through, and none may
// still offer the old price or count down to a day that has gone.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'public');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
let fails = 0;
const check = (n, ok, d = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  <- ' + d)); if (!ok) fails++; };
const struck = (html, was, now) => new RegExp('&#8377;' + was + '</s> &#8377;' + now).test(html);
// Every old figure on a page must be inside the <s> that strikes it through.
const plainOld = (html, figure) => (html.replace(/<s\b[^>]*>[\s\S]*?<\/s>/g, '').match(new RegExp('(&#8377;|₹)' + figure + '(?![0-9,])', 'g')) || []).length;

// 24 Nov 2026: Mumbai is over. /conference, /networking and /training-workshop sell Delhi through
// /delhi-register and show no Mumbai pass price at all.
const noMumbaiPrice = (html) => !/(&#8377;|₹)(4,999|8,999|9,999|14,999|19,999|24,999|999)(?![0-9,])/.test(html);
const conference = read('conference.html');
check('/conference: no Mumbai pass price', noMumbaiPrice(conference));
check('/conference: no countdown to a day that has gone', !conference.includes('data-days-left'));

const networking = read('networking.html');
check('/networking: no Mumbai pass price, and no countdown', noMumbaiPrice(networking) && !networking.includes('data-days-left'));

const workshops = read('training-workshop.html');
check('/training-workshop: no Mumbai pass price', noMumbaiPrice(workshops));
for (const old of ['4,999', '9,999', '19,999']) check('/training-workshop: ' + old + ' is never offered plainly', plainOld(workshops, old) === 0);

for (const f of ['mumbai.html']) {
  check(f + ': what search engines are told is the top price is today\'s', read(f).includes('"highPrice": "24999"') && !read(f).includes('"highPrice": "19999"'));
}
for (const f of ['conference.html', 'networking.html', 'training-workshop.html', 'delegation.html']) {
  check(f + ': does not say a price holds until 5 Nov', !/until 5 Nov/.test(read(f)));
}
check('/delegation link previews say the prices went up', (read('delegation.html').match(/Prices went up on 6 Nov 2026\./g) || []).length === 2);

const terms = read('terms.html');
// 24 Nov 2026: the terms cover Delhi 2027 too; Mumbai's dated prices are told in the past.
check('terms: Mumbai\'s standard price is in the past, a Delhi order keeps its price', terms.includes('the standard price applied to orders') && terms.includes('An order kept the price it was placed at.') && terms.includes('an order keeps the price it was placed at'));
const llms = read('llms.txt');
check('llms.txt: lists today\'s prices', ['Academic Pass** — ₹3,999', 'Delegate Pass** — ₹8,999', 'Premium Delegate Pass** — ₹14,999', 'VIP Pass** — ₹24,999'].every(s => llms.includes(s)));
check('llms.txt: says what they were, in the past', llms.includes('Until 5 November they were Academic ₹999, Delegate ₹4,999, Premium Delegate ₹9,999, VIP ₹19,999'));

// The Startup Pod, struck through on the pages that choose a booth (6 Nov 2026). The figure
// search engines and link previews read stays plain.
const exhibition = read('exhibition.html');
// 9 Dec 2026: Delhi's prices replaced Mumbai's on /exhibition. The Startup Pod is a new ₹25,000 open kiosk and the
// walled 1.5 m Startup Booth is ₹48,000 (the organiser); no old price is struck through, as nothing went up.
check('/exhibition: the Startup Pod and the Startup Booth at their Delhi prices on the cards and in the table, nothing struck through', (exhibition.match(/>₹25,000 </g) || []).length >= 1 && (exhibition.match(/>₹25,000</g) || []).length >= 1 && (exhibition.match(/>₹48,000 </g) || []).length >= 1 && (exhibition.match(/>₹48,000</g) || []).length >= 1 && !exhibition.includes('₹38,000</s>'));
check('/exhibition: what search engines read is the plain price', exhibition.includes('"name": "Startup Pod", "price": "25000"') && exhibition.includes('"name": "Startup Booth", "price": "48000"'));
const fpVersion = (exhibition.match(/js\/floor-plan\.js\?v=([0-9a-z-]+)/) || [])[1] || '';
// 24 Nov 2026: Mumbai's floor plan left /exhibition (Delhi's plan comes later), so no script version to check.
check('/exhibition: Mumbai\'s floor plan is gone, or its script is a new version', !read('exhibition.html').includes('js/floor-plan.js?v=') || fpVersion >= '2026-11-06b', fpVersion);
check('floor plan: the panel strikes the old price for a pod only', read('js/floor-plan.js').includes("it.type==='pod'") && read('js/floor-plan.js').includes('inr(38000)'));
// 9 Dec 2026: the redesigned /partner names the Startup Pod at its Delhi price (nothing went up); /mumbai keeps Mumbai's.
check('/partner gives the Startup Pod its Delhi price, and /mumbai still strikes Mumbai\'s', read('partner.html').includes('Startup Pod with a 10-minute Innovation Talk is ₹25,000 + GST') && !read('partner.html').includes('38,000') && /<s>₹38,000<\/s> ₹48,000/.test(read('mumbai.html')));
check('the home page (Delhi, a different event) is not touched', !read('index.html').includes('38,000'));

console.log(fails ? `\n${fails} FAILED` : '\nall unit checks passed');
process.exit(fails ? 1 : 0);
