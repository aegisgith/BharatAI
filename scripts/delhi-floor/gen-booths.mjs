// Delhi 2027 (event 2): the 158 booths of Hall 2 (first floor, Bharat Mandapam), from the floor
// plan's own data. Until 12 Dec 2026 the event was drawn in Hall 1 (205 booths); the organiser
// then sent ITPO's Hall 2 stall plan as the right hall, and approved a plan of 157 booths the same
// day. Later that day the organiser had the four conference halls moved apart so no session hears
// another ("go"): the theatres' old block became booths, 158 in all.
//
//   node scripts/delhi-floor/gen-booths.mjs
//
// Writes three files from scripts/delhi-floor/data.json (made by gen.py from the floor plan):
//
// - src/data/delhi-booths.json: each booth's size, open sides, front and pavilion. The worker
//   reads it for the booth page (which walls carry artwork, and their sizes) and for checks.
// - scripts/sql/delhi-booths-2027.sql: the booths table rows for event 2, and the three booths
//   the organiser gave to the Aegis group (8 Dec 2026). INSERT OR IGNORE, so running it twice
//   changes nothing, and a booth already sold is never touched. For a database with no Delhi
//   booths yet (the local test database).
// - scripts/sql/delhi-booths-hall2-switch.sql: brings production's Delhi booths to this plan. It
//   removes every Delhi booth nobody holds, moves held booths to their new codes (MOVED below), and
//   adds this plan's booths. Run once, after a backup:
//     npx wrangler d1 time-travel info bharatai-production
//     npx wrangler d1 execute bharatai-production --remote --file=scripts/sql/delhi-booths-hall2-switch.sql
//
// The type keys follow Mumbai's floor plan, whose quirk is documented in public/js/floor-plan.js:
// 'accelerator' is the 4 x 2 m Enterprise Booth, 'standard' the 3 x 3 m Accelerator Booth and
// 'enterprise' the 6 x 2 m Flagship Pavilion. 'startup' is new: the Startup Booth (walls on
// three sides), beside the open Startup Pod.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..', '..')
const data = JSON.parse(fs.readFileSync(path.join(HERE, 'data.json'), 'utf8'))

export const KINDS = {
  pod: { type: 'pod', name: 'Startup Pod', price: 25000 },
  sbo: { type: 'startup', name: 'Startup Booth', price: 48000 },
  exp: { type: 'explorer', name: 'Explorer Booth', price: 129000 },
  inn: { type: 'innovator', name: 'Innovator Booth', price: 195000 },
  ent: { type: 'accelerator', name: 'Enterprise Booth', price: 258000 },
  acc: { type: 'standard', name: 'Accelerator Booth', price: 291000 },
  flag: { type: 'enterprise', name: 'Flagship Pavilion', price: 387000 },
  mega: { type: 'mega', name: 'Mega Pavilion', price: 1740000 },
}
// The organiser, 8 Dec 2026: "u can alocate some booth to assessfy, aegis school of dta science
// and ai; and aegis super intellegence lab and use the bharat ai innovation booth design".
// Three booths together beside the café, in the middle of the hall. Complimentary: listed at the
// booth's price with all of it as the discount, so the sales figures stay true.
export const HOUSE = [
  { code: 'D3-01', company: 'Aegis School of Data Science and AI', logo: '/images/exhibitors/aegis-school-of-data-science-and-ai.webp', website: '' },
  { code: 'D3-03', company: 'Assessfy', logo: '/images/exhibitors/assessfy.webp', website: 'https://assessfy.com' },
  { code: 'D3-04', company: 'Aegis Super Intelligence Lab', logo: '/images/exhibitors/aegis-super-intelligence-lab.webp', website: '' },
]
// Held booths whose code changes, for the switch on production: { old code: new code }, the same
// size. Hall 1 to Hall 2 moved the house booths (A4-06 -> D3-01, A4-10 -> D3-03, A4-11 -> D3-04);
// the halls-apart plan kept every held booth's code, so nothing moves this time.
export const MOVED = {}

const m = (v) => Math.round(v * 100) / 100
// the size as a buyer reads it: frontage on the aisle first, then depth ('4m x 2m'). w runs across
// the 3D floor and h along it, so a booth facing E or W has h as its frontage.
const dimOf = (b) => (b.front === 'E' || b.front === 'W' ? m(b.d) + 'm x ' + m(b.w) : m(b.w) + 'm x ' + m(b.d)) + 'm'
const q = (v) => v == null ? 'NULL' : typeof v === 'number' ? String(v) : "'" + String(v).replace(/'/g, "''") + "'"

// Hall 3 is on the 3D floor since 20 Dec 2026 (gen.py, `h3`), but is booked only from Phase 3, 1 April 2027 (the
// organiser: "we sell only hall 2 not hall 3", "booking open in 3rd phase"). Its stands never go into the booking
// database from here: that needs its own plan, its own kinds (the custom stand) and the organiser's go-ahead.
const booths = data.booths.filter((b) => !b.h3).map((b, i) => {
  const k = KINDS[b.p]
  if (!k) throw new Error('unknown booth kind ' + b.p + ' on ' + b.c)
  return { code: b.c, kind: b.p, type_key: k.type, name: k.name, price: k.price, w: m(b.w), d: m(b.h), sqm: m(b.w * b.h),
    open: String(b.op || ''), front: String(b.fr || ''), pavilion: b.pv || '', phase: b.ph || 1, x: b.x, y: b.y, sort: i + 1 }
})
// The floor has 155 Hall 2 booths since 20 Dec 2026: A2-06, A3-01 and A4-01 became the two ways through to Hall 3.
// Production still lists all 158; the three are kept off the market with Admin -> Delhi Booths -> Block. Before
// running this again, decide with the organiser whether production drops the three; until then it stops here.
if (booths.length !== 158) throw new Error('expected 158 booths, found ' + booths.length + (booths.length === 155 ? ' (A2-06, A3-01 and A4-01 are the ways through to Hall 3 since 20 Dec 2026: see the note above)' : ''))
const codes = new Set(booths.map((b) => b.code))
if (codes.size !== booths.length) throw new Error('two booths share a code')
for (const h of HOUSE) if (!codes.has(h.code)) throw new Error('house booth ' + h.code + ' is not on the plan')
for (const [was, now] of Object.entries(MOVED)) {
  const h = booths.find((b) => b.code === now)
  if (!HOUSE.some((x) => x.code === now) || !h) throw new Error('moved booth ' + was + ' -> ' + now + ' is not a house booth')
}

// The worker's copy: short keys, one booth per entry.
const out = Object.fromEntries(booths.map((b) => [b.code, [b.kind, b.w, b.d, b.open, b.front, b.pavilion, b.phase]]))
fs.mkdirSync(path.join(ROOT, 'src', 'data'), { recursive: true })
fs.writeFileSync(path.join(ROOT, 'src', 'data', 'delhi-booths.json'), JSON.stringify(out) + '\n')

const lines = [
  '-- Delhi 2027 (event 2): the booths of Hall 2, Bharat Mandapam, and the Aegis group\'s three booths.',
  '-- Made by scripts/delhi-floor/gen-booths.mjs from the floor plan. Do not edit by hand: change the',
  '-- plan, run the generator again. Safe to run twice (INSERT OR IGNORE; a sold booth is never touched).',
  '--',
  '-- For a database with no Delhi booths yet. Production already has them: use',
  '-- scripts/sql/delhi-booths-hall2-switch.sql there.',
  '',
]
const row = (b) => '(' + [2, q(b.code), q(b.type_key), q(b.name), q(dimOf(b)), b.sqm, b.price, q(b.pavilion), 'NULL', 'NULL', 'NULL', 'NULL', b.sort].join(', ') + ')'
const COLS = 'INSERT OR IGNORE INTO booths (event_id, code, type_key, name, dim, sqm, list_price_inr, zone, fx, fy, fw, fh, sort_order) VALUES '
for (const b of booths) lines.push(COLS + row(b) + ';')
lines.push('', '-- The Aegis group (8 Dec 2026): an exhibitor each, on the Delhi list, then the booth, sold at no charge.')
for (const h of HOUSE) {
  const b = booths.find((x) => x.code === h.code)
  const marker = '[BOOTH-' + h.code + ']'
  lines.push(
    'INSERT INTO exhibitors (event_id, company_name, description, logo_url, category, booth_number, booth_size, website_url, contact_email, contact_phone) ' +
    'SELECT 2, ' + [q(h.company), q(marker + ' Bharat AI Innovation house booth'), q(h.logo), q(b.name), q(h.code), q(['flag', 'mega', 'acc'].includes(b.kind) ? 'premium' : 'standard'), q(h.website), "''", "''"].join(', ') +
    ' WHERE NOT EXISTS (SELECT 1 FROM exhibitors WHERE event_id = 2 AND description LIKE ' + q('%' + marker + '%') + ');',
    'INSERT OR IGNORE INTO exhibitor_team_settings (exhibitor_id) SELECT id FROM exhibitors WHERE event_id = 2 AND description LIKE ' + q('%' + marker + '%') + ';',
    'INSERT INTO booth_allocations (event_id, booth_id, exhibitor_id, company_name, contact_name, email, phone, status, amount_inr, list_price_inr, discount_inr, gst_inr, grand_total_inr, payment_status, notes, allocated_by) ' +
    'SELECT 2, b.id, (SELECT id FROM exhibitors WHERE event_id = 2 AND description LIKE ' + q('%' + marker + '%') + ' LIMIT 1), ' +
    [q(h.company), "''", "''", "''", q('confirmed'), 0, b.price, b.price, 0, 0, q('paid'), q('[HOUSE] Aegis group booth, Bharat AI Innovation design. Given by the organiser, 8 Dec 2026.'), q('organiser')].join(', ') +
    ' FROM booths b WHERE b.event_id = 2 AND b.code = ' + q(h.code) +
    " AND NOT EXISTS (SELECT 1 FROM booth_allocations a WHERE a.booth_id = b.id AND a.event_id = 2 AND a.status IN ('held', 'confirmed', 'blocked'));",
  )
}
fs.mkdirSync(path.join(ROOT, 'scripts', 'sql'), { recursive: true })
fs.writeFileSync(path.join(ROOT, 'scripts', 'sql', 'delhi-booths-2027.sql'), lines.join('\n') + '\n')

// ---- production: to this plan (12 Dec 2026: Hall 1 to Hall 2, then the halls apart) ----
// Only the three house booths were held both times (checked on production). A booth with any
// allocation row at all is kept, so nothing anyone holds can vanish. Before running, check which
// booths are held: if one is not on this plan, stop and give it a new code in MOVED.
const sw = [
  '-- Delhi 2027 (event 2): production\'s Delhi booths to the Hall 2 plan with the four halls apart',
  '-- (158 booths), approved by the organiser on 12 Dec 2026. Made by scripts/delhi-floor/gen-booths.mjs.',
  '-- Run ONCE on production, after a bookmark (npx wrangler d1 time-travel info bharatai-production):',
  '--   npx wrangler d1 execute bharatai-production --remote --file=scripts/sql/delhi-booths-hall2-switch.sql',
  '',
  '-- 1. Every Delhi booth nobody has ever held goes (a booth with any allocation row stays).',
  'DELETE FROM booths WHERE event_id = 2 AND id NOT IN (SELECT booth_id FROM booth_allocations WHERE event_id = 2);',
  '',
  '-- 2. Held booths whose code changes take the new code: the booth, the exhibitor row, its',
  '--    [BOOTH-...] mark, any marketplace listing that carries the number, and its artwork record.',
  '--    (An approved, unpaid offer keeps its code in inquiries.metadata: check there are none.)',
  ...(Object.keys(MOVED).length ? [] : ['--    None this time: the three house booths keep D3-01, D3-03 and D3-04.']),
]
for (const [was, now] of Object.entries(MOVED)) {
  sw.push(
    'UPDATE booths SET code = ' + q(now) + ' WHERE event_id = 2 AND code = ' + q(was) + ';',
    'UPDATE mp_listings SET booth_number = ' + q(now) + ' WHERE booth_number = ' + q(was) + ' AND exhibitor_id IN (SELECT id FROM exhibitors WHERE event_id = 2);',
    'UPDATE exhibitors SET booth_number = ' + q(now) + ', description = REPLACE(description, ' + q('[BOOTH-' + was + ']') + ', ' + q('[BOOTH-' + now + ']') + ') WHERE event_id = 2 AND booth_number = ' + q(was) + ';',
    // the booth's artwork and logo record is keyed by its code (the R2 keys inside it stay as they are)
    'UPDATE app_settings SET key = ' + q('delhi_booth_art:' + now) + ' WHERE key = ' + q('delhi_booth_art:' + was) + ' AND NOT EXISTS (SELECT 1 FROM app_settings WHERE key = ' + q('delhi_booth_art:' + now) + ');',
  )
}
sw.push('', '-- 3. This plan\'s booths. The held ones already exist: they take this plan\'s size, area and order (their',
  '--    type and price do not change, so their sale is unchanged).')
for (const b of booths) {
  sw.push('INSERT INTO booths (event_id, code, type_key, name, dim, sqm, list_price_inr, zone, fx, fy, fw, fh, sort_order) VALUES ' + row(b) +
    ' ON CONFLICT(event_id, code) DO UPDATE SET dim = excluded.dim, sqm = excluded.sqm, zone = excluded.zone, sort_order = excluded.sort_order;')
}
// 4. The app's Meeting Zone for Delhi is the meeting room beside the VIP Lounge: 8 tables. Production had
//    10 saved since 8 Dec, which outranks the default in routes/networking-plus.ts (ZONE_DEFAULTS).
sw.push('', '-- 4. The app\'s Meeting Zone for Delhi: the meeting room beside the VIP Lounge, 8 tables.',
  "INSERT INTO app_settings (key, value, updated_at) VALUES ('meeting_zone:2', " + q(JSON.stringify({ tables: 8, where: 'Meeting Zone, beside the VIP Lounge, Hall 2' })) + ", CURRENT_TIMESTAMP) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP;")
fs.writeFileSync(path.join(ROOT, 'scripts', 'sql', 'delhi-booths-hall2-switch.sql'), sw.join('\n') + '\n')

const by = {}
for (const b of booths) by[b.name] = (by[b.name] || 0) + 1
console.log(booths.length + ' booths:', JSON.stringify(by))
console.log('wrote src/data/delhi-booths.json, scripts/sql/delhi-booths-2027.sql and scripts/sql/delhi-booths-hall2-switch.sql')
