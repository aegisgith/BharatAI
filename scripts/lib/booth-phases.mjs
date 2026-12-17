// Delhi 2027 booth prices in phases (the organiser, 17 Dec 2026). Plain JavaScript, shared by
// the worker (src/routes/site-live.ts rewrites the pages, src/routes/delhi-booths.ts and
// src/index.tsx price an application), the generator that writes the Phase 1 words into the
// static pages (scripts/gen-booth-phases.mjs) and the tests.
//
// The organiser: push buyers to book now rather than later, without losing face or credibility.
// Agreed after looking at how Indian and overseas shows step their prices (10 to 25% in total):
//   Phase 1, today's prices, until 31 January 2027;
//   Phase 2, 15% higher, 1 February to 31 March 2027 (the end of India's financial year);
//   Phase 3, 25% higher than Phase 1, from 1 April 2027 onwards.
// The pages show a coming rise as a percentage only, never its rupee figure ("for a startup
// booth the rupee step is too small to move anyone"). A phase ends at midnight IST.
//
// Rules that keep it credible: a date never moves; the price really changes that day on every
// page at once (this file, read at the moment a page is served); an application keeps the
// price of the day it was sent; no price ever goes down later.
//
// The static pages always hold Phase 1 (the base prices, and these words for Phase 1). The worker
// turns them into the current phase as it serves them, so nothing has to be edited on 1 February.

// The base (Phase 1) price of each size, as booths.list_price_inr holds it in the database.
export const BOOTH_BASE = {
  'Startup Pod': 25000, 'Startup Booth': 48000, 'Explorer Booth': 129000, 'Innovator Booth': 195000,
  'Enterprise Booth': 258000, 'Accelerator Booth': 291000, 'Flagship Pavilion': 387000, 'Mega Pavilion': 1740000,
};

// `ends` is the last day of the phase (IST); the last phase has none. `rise` is % above Phase 1.
export const BOOTH_PHASES = [
  { n: 1, ends: '2027-01-31', rise: 0 },
  { n: 2, ends: '2027-03-31', rise: 15 },
  { n: 3, ends: null, rise: 25 },
];

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const phaseEndMs = (day) => Date.parse(day + 'T23:59:59.999+05:30');
const words = (day) => { const [y, m, d] = day.split('-').map(Number); return d + ' ' + MONTHS[m - 1] + ' ' + y; };
const dayAfter = (day) => { const t = new Date(Date.parse(day + 'T12:00:00Z') + 86400000); return t.getUTCDate() + ' ' + MONTHS[t.getUTCMonth()]; };

// The phase in force at a moment (ms since 1970).
export function boothPhaseAt(ms) {
  for (const p of BOOTH_PHASES) if (!p.ends || ms <= phaseEndMs(p.ends)) return p;
  return BOOTH_PHASES[BOOTH_PHASES.length - 1];
}

// A base (Phase 1) price as it stands at a moment. Every figure is an exact whole rupee.
export function boothPriceAt(base, ms) {
  const b = Number(base) || 0;
  return Math.round(b * (100 + boothPhaseAt(ms).rise) / 100);
}

// The moment an application was sent, from inquiries.created_at ('YYYY-MM-DD HH:MM:SS', UTC in D1).
// Unreadable = now, so a broken date never gives an older, lower price.
export function appliedMs(createdAt, now = Date.now()) {
  const s = String(createdAt || '').trim();
  if (!s) return now;
  const t = Date.parse(s.includes('T') ? s : s.replace(' ', 'T') + 'Z');
  return Number.isFinite(t) && t <= now ? t : now;
}

// The next rise, measured from the current phase's price, as a percentage with one decimal at most
// (15 from Phase 1; 8.7 from Phase 2, since 125 / 115 = 1.087).
function nextRise(p) {
  const i = BOOTH_PHASES.indexOf(p), q = BOOTH_PHASES[i + 1];
  if (!q) return null;
  const pct = ((100 + q.rise) / (100 + p.rise) - 1) * 100;
  return String(Math.round(pct * 10) / 10);
}

const inr = (n) => Math.round(n).toLocaleString('en-IN');

// ---------------------------------------------------------------- the words on the pages
// Each block sits between <!-- booth-phase:NAME --> and <!-- /booth-phase:NAME --> in a page.
// The countdown and the hiding after the deadline are done in the page by the script that reads
// data-phase-left / data-phase-until (exhibition.html); the date is the phase's last day.
export function boothPhaseBlock(name, ms) {
  const p = boothPhaseAt(ms);
  if (!p.ends) return '';                              // the last phase: no deadline to show
  const until = words(p.ends), from = dayAfter(p.ends), rise = nextRise(p);
  const label = 'Phase ' + p.n;
  const budget = Date.parse('2027-03-31T23:59:59.999+05:30') >= ms
    ? '<p>Using this year\'s budget? Pay by 31 March 2027 and your invoice falls in the 2026-27 financial year.</p>' : '';
  switch (name) {
    case 'hero':
      return '<p class="xh-phase-line" data-phase-until="' + p.ends + '"><i class="fas fa-clock" aria-hidden="true"></i><span>' + label + ' prices end ' + until + '. From ' + from + ', rates are ' + rise + '% higher.</span></p>';
    case 'notice': {
      const later = p.n === 1
        ? 'From ' + from + ', rates are ' + rise + '% higher, and from 1 April 2027 they are ' + BOOTH_PHASES[2].rise + '% higher than today.'
        : 'From ' + from + ', rates go up a further ' + rise + '%.';
      return '<div class="xp-phase" id="phase-prices" data-phase-until="' + p.ends + '" role="note">'
        + '<i class="fas fa-hourglass-half" aria-hidden="true"></i><div>'
        + '<p><strong>' + label + ' prices end ' + until + '.</strong> <span class="xp-left" data-phase-left="' + p.ends + '"></span> ' + later + ' Apply by ' + until.replace(/ \d{4}$/, '') + ' to lock in this price.</p>'
        + budget + '</div></div>';
    }
    case 'tag':
      return '<p class="xp-tag" data-phase-until="' + p.ends + '">' + label + ' price, until ' + until + '</p>';
    case 'form':
      return '<p class="dx-phase" data-phase-until="' + p.ends + '"><strong>' + label + ' prices until ' + until + '.</strong> From ' + from + ', rates are ' + rise + '% higher. Your price is fixed on the day you apply.</p>';
    case 'llms':
      return '- **Booth prices rise in phases.** The prices above are ' + label + ' prices, until ' + until + '. '
        + (p.n === 1 ? 'From ' + from + ' 2027 they are ' + rise + '% higher, and from 1 April 2027 ' + BOOTH_PHASES[2].rise + '% higher than Phase 1.' : 'From ' + from + ' 2027 they are ' + rise + '% higher.')
        + ' An application keeps the price of the day it is sent. All prices are plus 18% GST.';
    default:
      return '';
  }
}

const BLOCK_RE = /<!-- booth-phase:([a-z]+) -->[\s\S]*?<!-- \/booth-phase:\1 -->/g;
// Every block in a page, drawn for a moment. A block whose name is unknown is left as it is.
export function fillBoothPhaseBlocks(text, ms) {
  return String(text).replace(BLOCK_RE, (all, name) => {
    if (!['hero', 'notice', 'tag', 'form', 'llms'].includes(name)) return all;
    return '<!-- booth-phase:' + name + ' -->' + boothPhaseBlock(name, ms) + '<!-- /booth-phase:' + name + ' -->';
  });
}

// Every base booth price in a page, as it stands at a moment: "₹1,29,000", "&#8377;1,29,000",
// "Rs 1,29,000" and the machine forms "price": "129000" / "price":129000 (search data, the 3D
// floor's data). Only these eight figures change; any other rupee figure is left alone.
export function rewriteBoothPrices(text, ms) {
  const p = boothPhaseAt(ms);
  if (!p.rise) return String(text);
  let out = String(text);
  for (const base of Object.values(BOOTH_BASE)) {
    const now = boothPriceAt(base, ms), from = inr(base), to = inr(now);
    out = out.replace(new RegExp('(₹|&#8377;|Rs\\.? ?)' + from + '(?![0-9]|,[0-9])', 'g'), '$1' + to);
    out = out.replace(new RegExp('("price"\\s*:\\s*"?)' + base + '(?![0-9])', 'g'), '$1' + now);
  }
  return out;
}

// What the worker does to a page on its way out: the words, then the prices.
export function boothPhasePage(text, ms) {
  return rewriteBoothPrices(fillBoothPhaseBlocks(text, ms), ms);
}

// The same for a plain text file (llms.txt): the block markers are HTML comments, which mean
// nothing to the AI readers of that file, so they are taken out on the way out.
export function boothPhaseText(text, ms) {
  return boothPhasePage(text, ms).replace(/<!-- \/?booth-phase:[a-z]+ -->/g, '');
}
