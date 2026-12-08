// Delhi 2027 (event 2): the 205 booths of Hall 1, from the floor plan's own data.
//
//   node scripts/delhi-floor/gen-booths.mjs
//
// Writes two files from scripts/delhi-floor/data.json (made by gen.py from the floor plan):
//
// - src/data/delhi-booths.json: each booth's size, open sides, front and pavilion. The worker
//   reads it for the booth page (which walls carry artwork, and their sizes) and for checks.
// - scripts/sql/delhi-booths-2027.sql: the booths table rows for event 2, and the three booths
//   the organiser gave to the Aegis group (8 Dec 2026). INSERT OR IGNORE, so running it twice
//   changes nothing, and a booth already sold is never touched.
//
// Run on production once, after a backup:
//   npx wrangler d1 export bharatai-production --remote --output=backup-pre-delhi-booths.sql
//   npx wrangler d1 execute bharatai-production --remote --file=scripts/sql/delhi-booths-2027.sql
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
// Three booths back to back, just inside the second visitor entry. Complimentary: listed at the
// booth's price with all of it as the discount, so the sales figures stay true.
export const HOUSE = [
  { code: 'A4-06', company: 'Aegis School of Data Science and AI', logo: '/images/exhibitors/aegis-school-of-data-science-and-ai.webp', website: '' },
  { code: 'A4-10', company: 'Assessfy', logo: '/images/exhibitors/assessfy.webp', website: 'https://assessfy.com' },
  { code: 'A4-11', company: 'Aegis Super Intelligence Lab', logo: '/images/exhibitors/aegis-super-intelligence-lab.webp', website: '' },
]

const m = (v) => Math.round(v * 100) / 100
const dimOf = (b) => m(b.w) + 'm x ' + m(b.h) + 'm'
const q = (v) => v == null ? 'NULL' : typeof v === 'number' ? String(v) : "'" + String(v).replace(/'/g, "''") + "'"

const booths = data.booths.map((b, i) => {
  const k = KINDS[b.p]
  if (!k) throw new Error('unknown booth kind ' + b.p + ' on ' + b.c)
  return { code: b.c, kind: b.p, type_key: k.type, name: k.name, price: k.price, w: m(b.w), d: m(b.h), sqm: m(b.w * b.h),
    open: String(b.op || ''), front: String(b.fr || ''), pavilion: b.pv || '', phase: b.ph || 1, x: b.x, y: b.y, sort: i + 1 }
})
if (booths.length !== 205) throw new Error('expected 205 booths, found ' + booths.length)
const codes = new Set(booths.map((b) => b.code))
if (codes.size !== booths.length) throw new Error('two booths share a code')
for (const h of HOUSE) if (!codes.has(h.code)) throw new Error('house booth ' + h.code + ' is not on the plan')

// The worker's copy: short keys, one booth per entry.
const out = Object.fromEntries(booths.map((b) => [b.code, [b.kind, b.w, b.d, b.open, b.front, b.pavilion, b.phase]]))
fs.mkdirSync(path.join(ROOT, 'src', 'data'), { recursive: true })
fs.writeFileSync(path.join(ROOT, 'src', 'data', 'delhi-booths.json'), JSON.stringify(out) + '\n')

const lines = [
  '-- Delhi 2027 (event 2): the booths of Hall 1, Bharat Mandapam, and the Aegis group\'s three booths.',
  '-- Made by scripts/delhi-floor/gen-booths.mjs from the floor plan. Do not edit by hand: change the',
  '-- plan, run the generator again. Safe to run twice (INSERT OR IGNORE; a sold booth is never touched).',
  '--',
  '-- Production, after a backup:',
  '--   npx wrangler d1 export bharatai-production --remote --output=backup-pre-delhi-booths.sql',
  '--   npx wrangler d1 execute bharatai-production --remote --file=scripts/sql/delhi-booths-2027.sql',
  '',
]
for (const b of booths) {
  lines.push('INSERT OR IGNORE INTO booths (event_id, code, type_key, name, dim, sqm, list_price_inr, zone, fx, fy, fw, fh, sort_order) VALUES (' +
    [2, q(b.code), q(b.type_key), q(b.name), q(dimOf({ w: b.w, h: b.d })), b.sqm, b.price, q(b.pavilion), 'NULL', 'NULL', 'NULL', 'NULL', b.sort].join(', ') + ');')
}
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
const by = {}
for (const b of booths) by[b.name] = (by[b.name] || 0) + 1
console.log('205 booths:', JSON.stringify(by))
console.log('wrote src/data/delhi-booths.json and scripts/sql/delhi-booths-2027.sql')
