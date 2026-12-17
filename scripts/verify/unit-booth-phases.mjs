// Unit: Delhi 2027 booth prices in phases (17 Dec 2026), each rule alone (scripts/lib/booth-phases.mjs).
// The organiser: Phase 1 = today's prices until 31 January 2027; Phase 2 = 15% higher, 1 February to
// 31 March; Phase 3 = 25% higher than Phase 1 from 1 April. A phase ends at midnight IST, a date never
// moves, an application keeps the price of the day it was sent, a coming rise is shown as % only.
// Run: node scripts/verify/unit-booth-phases.mjs
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as P from '../lib/booth-phases.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (f) => readFileSync(join(root, 'public', f), 'utf8');
let fails = 0, passes = 0;
const check = (n, ok, d = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  <- ' + (typeof d === 'string' ? d : JSON.stringify(d)).slice(0, 300))); if (ok) passes++; else fails++; };
const ist = (s) => Date.parse(s + '+05:30');

const pages_ex_left = () => /<!-- \/booth-phase:notice --><p class="xp-left-floor" data-booths-left><\/p>/.test(read('exhibition.html'));
const TODAY = ist('2026-12-17T12:00:00');
const P1_LAST = ist('2027-01-31T23:59:59');
const P2_FIRST = ist('2027-02-01T00:00:00');
const P2_LAST = ist('2027-03-31T23:59:59');
const P3_FIRST = ist('2027-04-01T00:00:00');
const LATER = ist('2027-07-20T10:00:00');

// ---- the phase at a moment, midnight IST ----
check('today is Phase 1', P.boothPhaseAt(TODAY).n === 1);
check('31 Jan 23:59:59 IST is still Phase 1', P.boothPhaseAt(P1_LAST).n === 1);
check('1 Feb 00:00 IST is Phase 2', P.boothPhaseAt(P2_FIRST).n === 2);
check('1 Feb 00:00 IST is 31 Jan 18:30 UTC (the change is at Indian midnight, not UTC)', P.boothPhaseAt(Date.parse('2027-01-31T18:30:00Z')).n === 2 && P.boothPhaseAt(Date.parse('2027-01-31T18:29:59Z')).n === 1);
check('31 Mar 23:59:59 IST is still Phase 2', P.boothPhaseAt(P2_LAST).n === 2);
check('1 Apr 00:00 IST is Phase 3, and it stays', P.boothPhaseAt(P3_FIRST).n === 3 && P.boothPhaseAt(LATER).n === 3);
check('the phases are 0, 15 and 25% above Phase 1, and never go down', JSON.stringify(P.BOOTH_PHASES.map((p) => p.rise)) === '[0,15,25]');

// ---- the prices ----
const want = {
  'Startup Pod': [25000, 28750, 31250], 'Startup Booth': [48000, 55200, 60000], 'Explorer Booth': [129000, 148350, 161250],
  'Innovator Booth': [195000, 224250, 243750], 'Enterprise Booth': [258000, 296700, 322500], 'Accelerator Booth': [291000, 334650, 363750],
  'Flagship Pavilion': [387000, 445050, 483750], 'Mega Pavilion': [1740000, 2001000, 2175000],
};
for (const [name, [a, b, c]] of Object.entries(want)) {
  const base = P.BOOTH_BASE[name];
  check(name + ': ' + a + ' / ' + b + ' / ' + c, base === a && P.boothPriceAt(base, TODAY) === a && P.boothPriceAt(base, P2_FIRST) === b && P.boothPriceAt(base, P3_FIRST) === c,
    [base, P.boothPriceAt(base, TODAY), P.boothPriceAt(base, P2_FIRST), P.boothPriceAt(base, P3_FIRST)]);
}
check('the base prices are the ones the application form prices (src/index.tsx BOOTH_APP_BOOTHS)', (() => {
  const src = readFileSync(join(root, 'src', 'index.tsx'), 'utf8');
  const m = src.match(/const BOOTH_APP_BOOTHS: Record<string, number> = \{([\s\S]*?)\}/);
  if (!m) return false;
  const got = Object.fromEntries([...m[1].matchAll(/'([^']+)': (\d+)/g)].map((x) => [x[1], Number(x[2])]));
  return JSON.stringify(Object.keys(got).sort()) === JSON.stringify(Object.keys(P.BOOTH_BASE).sort()) && Object.entries(got).every(([k, v]) => P.BOOTH_BASE[k] === v);
})());
check('the base prices are the ones on the Delhi floor (src/data/delhi-booths.json via the 3D floor data)', (() => {
  const floor = read('delhi-floor.html');
  const prices = [...floor.matchAll(/"price":"?(\d+)/g)].map((x) => Number(x[1]));
  return prices.length >= 8 && prices.every((p) => Object.values(P.BOOTH_BASE).includes(p));
})());

// ---- the application date ----
check('appliedMs reads D1 UTC dates', P.appliedMs('2027-01-31 18:29:00', LATER) === Date.parse('2027-01-31T18:29:00Z'));
check('an application sent 31 Jan 11:59 PM IST keeps the Phase 1 price', P.boothPriceAt(129000, P.appliedMs('2027-01-31 18:29:00', LATER)) === 129000);
check('one sent 1 Feb 12:01 AM IST is priced Phase 2', P.boothPriceAt(129000, P.appliedMs('2027-01-31 18:31:00', LATER)) === 148350);
check('an unreadable or empty date counts as now (never an older, lower price)', P.appliedMs('', LATER) === LATER && P.appliedMs('nonsense', LATER) === LATER);
check('a date in the future counts as now', P.appliedMs('2030-01-01 00:00:00', LATER) === LATER);

// ---- the words ----
const n1 = P.boothPhaseBlock('notice', TODAY), n2 = P.boothPhaseBlock('notice', P2_FIRST);
check('Phase 1 notice: end date, 15% next, 25% from 1 April, lock-in, budget line',
  /Phase 1 prices end 31 January 2027\./.test(n1) && /From 1 February, rates are 15% higher/.test(n1) && /from 1 April 2027 they are 25% higher than today/.test(n1)
  && /lock in this price/.test(n1) && /Pay by 31 March 2027/.test(n1) && !/data-booths-left/.test(n1), n1);
check('/exhibition: the booths-left line sits outside the phase block (a live fill the block redraw must not erase)', pages_ex_left());
check('Phase 2 notice: end 31 March, a further 8.7%, budget line still there', /Phase 2 prices end 31 March 2027\./.test(n2) && /a further 8\.7%/.test(n2) && /Pay by 31 March 2027/.test(n2), n2);
check('Phase 3: no deadline words anywhere', ['hero', 'notice', 'tag', 'form', 'llms'].every((b) => P.boothPhaseBlock(b, P3_FIRST) === ''));
check('no block shows a future rupee figure (only the % rise)', ['hero', 'notice', 'tag', 'form', 'llms'].every((b) => !/₹|&#8377;|Rs\.? ?\d/.test(P.boothPhaseBlock(b, TODAY) + P.boothPhaseBlock(b, P2_FIRST))));
check('no block uses an em or en dash', ['hero', 'notice', 'tag', 'form', 'llms'].every((b) => !/[—–]/.test(P.boothPhaseBlock(b, TODAY) + P.boothPhaseBlock(b, P2_FIRST))));
check('no block names Hall 1 or a second hall', ['hero', 'notice', 'tag', 'form', 'llms'].every((b) => !/hall/i.test(P.boothPhaseBlock(b, TODAY) + P.boothPhaseBlock(b, P2_FIRST))));

// ---- the rewrite ----
const sample = 'Explorer ₹1,29,000 + GST, Pod &#8377;25,000, "price":129000, "price": "1740000", Rs 48,000, Rs.3,87,000, hotel ₹2,500, pass ₹25,0001, ₹1,29,0000, total ₹12,90,000';
check('Phase 1: the rewrite changes nothing', P.rewriteBoothPrices(sample, TODAY) === sample);
const r2 = P.rewriteBoothPrices(sample, P2_FIRST);
check('Phase 2: the eight base figures in every form', r2.includes('₹1,48,350') && r2.includes('&#8377;28,750') && r2.includes('"price":148350') && r2.includes('"price": "2001000"') && r2.includes('Rs 55,200') && r2.includes('Rs.4,45,050'), r2);
check('Phase 2: other rupee figures and longer numbers are left alone', r2.includes('hotel ₹2,500') && r2.includes('₹25,0001') && r2.includes('₹1,29,0000') && r2.includes('₹12,90,000'), r2);
check('the rewrite is not applied twice by accident (Phase 2 figures are not base figures)', P.rewriteBoothPrices(r2, P2_FIRST) === r2);
const r3 = P.rewriteBoothPrices(sample, P3_FIRST);
check('Phase 3: from the base, 25% (never 15% on 15%)', r3.includes('₹1,61,250') && r3.includes('"price":161250'), r3);

// ---- the pages ----
const pages = { exhibition: read('exhibition.html'), exhibit: read('delhi-exhibit.html'), llms: read('llms.txt'), government: read('government.html'), floor: read('delhi-floor.html'), partner: read('partner.html') };
check('/exhibition carries the hero, notice and 8 tag blocks', (pages.exhibition.match(/<!-- booth-phase:tag -->/g) || []).length === 8 && pages.exhibition.includes('<!-- booth-phase:hero -->') && pages.exhibition.includes('<!-- booth-phase:notice -->'));
check('/delhi-exhibit carries the form block, llms.txt its line', pages.exhibit.includes('<!-- booth-phase:form -->') && pages.llms.includes('<!-- booth-phase:llms -->'));
check('the static pages hold the Phase 1 words (gen-booth-phases.mjs --check)', (() => {
  try { execFileSync(process.execPath, [join(root, 'scripts', 'gen-booth-phases.mjs'), '--check'], { stdio: 'pipe' }); return true } catch (e) { return false }
})());
check('the page anchor the notice is linked by exists (#phase-prices)', pages.exhibition.includes('id="phase-prices"'));
const ex2 = P.boothPhasePage(pages.exhibition, P2_FIRST);
check('/exhibition in Phase 2: Phase 2 words and prices, no Phase 1 words, no base figure left', /Phase 2 prices end 31 March 2027/.test(ex2) && !/Phase 1 price/.test(ex2) && ex2.includes('₹1,48,350')
  && !/(₹|&#8377;)1,29,000(?![0-9]|,[0-9])/.test(ex2) && !/(₹|&#8377;)17,40,000(?![0-9]|,[0-9])/.test(ex2), (ex2.match(/.{40}1,29,000.{20}/) || [''])[0]);
const ex3 = P.boothPhasePage(pages.exhibition, P3_FIRST);
check('/exhibition in Phase 3: no phase words, Phase 3 prices', !/Phase [123] price/.test(ex3) && ex3.includes('₹1,61,250') && !/data-phase-until="/.test(ex3));
check('/exhibition: the Mega and Flagship scarcity lines stay in every phase', [pages.exhibition, ex2, ex3].every((h) => h.includes('Only 2 on the floor') && h.includes('Only 7 on the floor')));
for (const [k, h] of Object.entries({ government: pages.government, floor: pages.floor, partner: pages.partner, exhibit: pages.exhibit })) {
  const out = P.boothPhasePage(h, P2_FIRST);
  check('/' + k + ' in Phase 2: no base booth price left', Object.values(P.BOOTH_BASE).every((b) => !new RegExp('(₹|&#8377;)' + b.toLocaleString('en-IN') + '(?![0-9]|,[0-9])').test(out) && !new RegExp('"price"\\s*:\\s*"?' + b + '(?![0-9])').test(out)),
    Object.values(P.BOOTH_BASE).filter((b) => out.includes(b.toLocaleString('en-IN'))));
}
const l2 = P.boothPhaseText(pages.llms, P2_FIRST);
check('llms.txt as served: no markers, Phase 2 words and prices', !l2.includes('booth-phase') && /Phase 2 prices, until 31 March 2027/.test(l2) && l2.includes('1,48,350'));
check('llms.txt in Phase 3: no markers, no phase line', !P.boothPhaseText(pages.llms, P3_FIRST).includes('booth-phase') && !/Booth prices rise in phases/.test(P.boothPhaseText(pages.llms, P3_FIRST)));

// ---- the worker wiring (source) ----
const live = readFileSync(join(root, 'src', 'routes', 'site-live.ts'), 'utf8');
check('site-live: /exhibition, /government and /partner go out phased on every path', /live\.get\('\/exhibition'[^\n]*, true\)\)/.test(live) && /live\.get\('\/government'[^\n]*, true\)\)/.test(live) && /live\.get\('\/partner'[^\n]*, true\)\)/.test(live)
  && /return out\(hit, 'live \(kept\)'\)/.test(live) && /return out\(fresh, 'live'\)/.test(live) && /return out\(page, 'static'\)/.test(live));
check('site-live: /delhi-exhibit, /delhi-floor and /llms.txt are served phased', /live\.get\('\/delhi-exhibit', \(c\) => servePhased/.test(live) && /live\.get\('\/delhi-floor', \(c\) => servePhased/.test(live) && /live\.get\('\/llms\.txt', \(c\) => servePhased\(c, \['\/llms\.txt'\], true\)\)/.test(live));
check('site-live: booths left only below 60', /BOOTHS_LEFT_BELOW = 60/.test(live) && /n >= BOOTHS_LEFT_BELOW\) return src/.test(live));
const routes = readFileSync(join(root, 'scripts', 'gen-routes.mjs'), 'utf8');
check('gen-routes: the four price pages go to the worker', ['/government', '/delhi-exhibit', '/delhi-floor', '/llms.txt'].every((p) => new RegExp("FORCE_DYNAMIC = new Set\\([^)]*'" + p.replace('.', '\\.') + "'").test(routes)));
const booths = readFileSync(join(root, 'src', 'routes', 'delhi-booths.ts'), 'utf8');
check('delhi-booths: every list price goes through listAt (the application\'s phase)', !/Number\((one|booth|first|b)\.list_price_inr/.test(booths) && (booths.match(/listAt\(/g) || []).length >= 5);
const idx = readFileSync(join(root, 'src', 'index.tsx'), 'utf8');
check('index.tsx: the form and the application price Delhi at today\'s phase', /delhiBoothChoices\(boothAppPricesNow\(\)\)/.test(idx) && /boothAppPricesNow\(eventKey\)\[boothName\]/.test(idx) && !/delhiBoothChoices\(BOOTH_APP_BOOTHS\)/.test(idx));

console.log('\n' + passes + ' passed, ' + fails + ' failed');
process.exit(fails ? 1 : 0);
