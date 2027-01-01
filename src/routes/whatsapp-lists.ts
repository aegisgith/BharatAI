// ==================== WHATSAPP: LISTS AND BUTTONS (31 Dec 2026) ====================
//
// The team leaves Interakt and works from our own apps. What it had and this one did not:
//   saved lists   people kept under a name, from an Excel sheet or pasted (migration 0081);
//                 the sheet's columns fill a message's blanks: [Company], [Amount], [Date] ...
//   buttons       how many tapped each link, and how many gave each quick reply
//   one send      its words, its people and its buttons on one screen
//
// routes/whatsapp.ts builds and sends; this file only keeps, reads and counts. A list is the
// team's own record: being on one is not a yes to WhatsApp, and the screen says how many on it
// never ticked one. STOP is respected by every send, whatever list someone is on.
// The AGBA app has the same file (its migration 0078). Every route here is behind the admin
// middleware in index.tsx.
import { whatsappNumber, shownNumber } from './team-guests'

const one = async (c: any, sql: string, ...args: any[]) => (await c.env.DB.prepare(sql).bind(...args).first()) as any
const all = async (c: any, sql: string, ...args: any[]) => (((await c.env.DB.prepare(sql).bind(...args).all()) as any).results || []) as any[]
const run = async (c: any, sql: string, ...args: any[]) => (await c.env.DB.prepare(sql).bind(...args).run()) as any
const changed = (r: any) => Number(r?.meta?.changes ?? 0)
const oneLine = (v: unknown, max: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max)
export const MIGRATION_0081 = 'npx wrangler d1 execute bharatai-production --remote --file=./migrations/0081_whatsapp_lists.sql'

let there = false
export async function listsReady(c: any): Promise<boolean> {
  if (there) return true
  try { await Promise.all([one(c, 'SELECT 1 FROM wa_lists LIMIT 1'), one(c, 'SELECT 1 FROM wa_taps LIMIT 1')]); there = true } catch { there = false }
  return there
}
const missing = (c: any) => c.json({ error: 'One database step is left before lists work (migration 0081). Run this once in the project folder: ' + MIGRATION_0081, command: MIGRATION_0081 }, 409)

// ---------- what a list knows about each person ----------

// The blanks a list fills, as they read in Meta's sample.
export const LIST_BLANKS: Record<string, string> = { company: 'Asha Technologies', booth: 'B12', reference: 'BAI-1204', amount: 'Rs 25,000', date: '28 Jul 2027', time: '3:30 PM' }
// The name a column goes by in a sheet, on the left what we call it.
const COLUMNS: [string, string[]][] = [
  ['number', ['mobile', 'mobile no', 'mobile number', 'whatsapp', 'whatsapp no', 'whatsapp number', 'phone', 'phone no', 'phone number', 'contact no', 'contact number', 'cell', 'number', 'mobile 1', 'phone 1']],
  ['name', ['name', 'full name', 'contact person', 'contact name', 'person', 'speaker', 'speaker name', 'first name']],
  ['last name', ['last name', 'surname']],
  ['code', ['country code', 'countrycode', 'cc']],
  ['company', ['company', 'company name', 'organisation', 'organization', 'organisation name', 'organization name', 'college', 'college name', 'institute', 'institution', 'university', 'startup', 'startup name', 'name of the exhibitor', 'exhibitor']],
  ['booth', ['booth', 'booth no', 'booth number', 'stall', 'stall no', 'stall number']],
  ['reference', ['reference', 'reference no', 'reference id', 'ref', 'registration id', 'registration no', 'booking id', 'booking no', 'order id', 'invoice no', 'invoice number']],
  ['amount', ['amount', 'amount due', 'pending amount', 'amount pending', 'pending fee', 'fee', 'fee due']],
  ['date', ['date', 'session date', 'pay by']],
  ['time', ['time', 'session time', 'slot', 'time slot']],
  ['email', ['email', 'email id', 'e mail', 'mail', 'email address']],
  ['designation', ['designation', 'title', 'job title', 'job', 'role']],
  ['city', ['city']], ['state', ['state']],
]
const COLUMN_OF = new Map<string, string>(COLUMNS.flatMap(([f, names]) => names.map(n => [n, f] as [string, string])))
export const KEPT = ['company', 'booth', 'reference', 'amount', 'date', 'time', 'email', 'designation', 'city', 'state']
const headOf = (v: unknown) => String(v ?? '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

// A sheet as text: commas, semicolons or tabs (a paste from Excel), with quoted cells.
export function cellsOf(text: string): string[][] {
  const s = String(text || '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
  const first = s.slice(0, s.indexOf('\n') < 0 ? s.length : s.indexOf('\n'))
  const many = (ch: string) => first.split(ch).length - 1
  const by = many('\t') ? '\t' : many(';') > many(',') ? ';' : ','
  const out: string[][] = []
  let row: string[] = [], cell = '', quoted = false
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]
    if (quoted) { if (ch === '"') { if (s[i + 1] === '"') { cell += '"'; i++ } else quoted = false } else cell += ch; continue }
    if (ch === '"' && !cell.trim()) { quoted = true; cell = ''; continue }
    if (ch === by) { row.push(cell); cell = ''; continue }
    if (ch === '\n') { row.push(cell); out.push(row); row = []; cell = ''; continue }
    cell += ch
  }
  if (cell || row.length) { row.push(cell); out.push(row) }
  return out.map(r => r.map(x => x.replace(/\s+/g, ' ').trim())).filter(r => r.some(x => x))
}
// Ten digits is an Indian mobile; 11 or more already carry a country code. A sheet that turned
// a number into 9.87654E+09 has lost it: that is not guessed at.
export function numberOf(raw: unknown, code = ''): string {
  let s = String(raw ?? '').trim().replace(/\.0+$/, '')
  if (/e\+?\d+$/i.test(s)) return ''
  const cc = code.replace(/\D/g, '')
  const d = s.replace(/\D/g, '').replace(/^0+/, '')
  if (cc && cc !== '91' && !s.startsWith('+') && !d.startsWith(cc)) return whatsappNumber('+' + cc + d)
  return whatsappNumber(s) || (d.length >= 11 ? whatsappNumber('+' + d) : '')
}

export type ListPerson = { number: string; name: string; vals: Record<string, string> }
export type ReadSheet = { people: ListPerson[]; columns: { column: string; as: string }[]; unused: string[]; skipped: { no_number: number; bad_number: number; same_number: number }; bad: string[] }
const personOf = (number: string, name: string, vals: Record<string, unknown>): ListPerson => {
  const v: Record<string, string> = {}
  for (const k of KEPT) { const x = oneLine(vals[k], 120); if (x && !/^(null|undefined|n\/?a|-)$/i.test(x)) v[k] = x }
  return { number, name: oneLine(name, 80), vals: v }
}
export function readSheet(text: string): ReadSheet {
  const rows = cellsOf(text), out: ReadSheet = { people: [], columns: [], unused: [], skipped: { no_number: 0, bad_number: 0, same_number: 0 }, bad: [] }
  if (!rows.length) return out
  const head = rows[0].map(headOf), hasHead = head.some(h => COLUMN_OF.has(h)) && !rows[0].some(x => numberOf(x))
  const at: Record<string, number> = {}
  if (hasHead) {
    // The names are tried in our order, so "Mobile" is taken before "Phone" when a sheet has both.
    for (const [f, names] of COLUMNS) for (const n of names) { const i = head.indexOf(n); if (i >= 0 && at[f] === undefined) { at[f] = i; break } }
    out.columns = Object.keys(at).filter(f => f !== 'code').map(f => ({ column: rows[0][at[f]], as: f }))
    const used = new Set(Object.values(at))
    out.unused = rows[0].filter((x, i) => x && !used.has(i))
  }
  const seen = new Set<string>()
  for (const r of hasHead ? rows.slice(1) : rows) {
    const got = (f: string) => (at[f] === undefined ? '' : r[at[f]] || '')
    let raw = '', name = '', vals: Record<string, unknown> = {}
    if (hasHead) {
      raw = got('number')
      name = [got('name'), got('last name')].filter(Boolean).join(' ')
      for (const k of KEPT) vals[k] = got(k)
    } else {
      // No headings: the cell that reads as a mobile is the number, the first one with words the name.
      const i = r.findIndex(x => numberOf(x))
      raw = i >= 0 ? r[i] : r.find(x => /\d{6,}/.test(x)) || ''
      name = r.find((x, j) => j !== i && x !== raw && /\p{L}/u.test(x) && !/@/.test(x)) || ''
      vals = { email: r.find(x => /^\S+@\S+\.\S+$/.test(x)) || '' }
    }
    if (!raw) { out.skipped.no_number++; continue }
    const n = numberOf(raw, got('code'))
    if (!n) { out.skipped.bad_number++; if (out.bad.length < 8) out.bad.push(oneLine(raw, 30)); continue }
    if (seen.has(n)) { out.skipped.same_number++; continue }
    seen.add(n)
    out.people.push(personOf(n, name, vals))
  }
  return out
}

// ---------- the lists ----------

export async function listNames(c: any): Promise<{ id: number; name: string; people: number }[]> {
  if (!(await listsReady(c))) return []
  return (await all(c, 'SELECT l.id, l.name, (SELECT COUNT(*) FROM wa_list_people p WHERE p.list_id = l.id) AS people FROM wa_lists l ORDER BY l.name COLLATE NOCASE')).map(r => ({ id: Number(r.id), name: String(r.name), people: Number(r.people || 0) }))
}
const readVals = (v: unknown): Record<string, string> => { try { const o = JSON.parse(String(v || '{}')); return o && typeof o === 'object' ? o : {} } catch { return {} } }
// Everyone on a list, or null when it is not there any more.
export async function listPeople(c: any, id: number): Promise<ListPerson[] | null> {
  if (!(id > 0) || !(await listsReady(c)) || !(await one(c, 'SELECT id FROM wa_lists WHERE id = ?', id))) return null
  return (await all(c, 'SELECT wa_number, name, vals FROM wa_list_people WHERE list_id = ? ORDER BY wa_number', id)).map(r => ({ number: String(r.wa_number), name: String(r.name || ''), vals: readVals(r.vals) }))
}
// What our lists say about one number: the newest list wins where two disagree.
export async function valsOf(c: any, number: string): Promise<{ name: string; vals: Record<string, string> }> {
  const out = { name: '', vals: {} as Record<string, string> }
  if (!(await listsReady(c))) return out
  for (const r of await all(c, 'SELECT name, vals FROM wa_list_people WHERE wa_number = ? ORDER BY added_at, list_id', number)) { if (r.name) out.name = String(r.name); Object.assign(out.vals, readVals(r.vals)) }
  return out
}
export const LIST_MAX = 20000
async function savePeople(c: any, id: number, people: ListPerson[]) {
  const put: any[] = []
  for (let i = 0; i < people.length; i += 20) {
    const part = people.slice(i, i + 20)
    // Added again: a new name or value replaces the old one, and an empty cell changes nothing.
    put.push(c.env.DB.prepare(`INSERT INTO wa_list_people (list_id, wa_number, name, vals) VALUES ${part.map(() => '(?, ?, ?, ?)').join(', ')}
      ON CONFLICT(list_id, wa_number) DO UPDATE SET name = CASE WHEN excluded.name <> '' THEN excluded.name ELSE wa_list_people.name END, vals = json_patch(wa_list_people.vals, excluded.vals)`)
      .bind(...part.flatMap(p => [id, p.number, p.name, JSON.stringify(p.vals)])))
  }
  for (let i = 0; i < put.length; i += 40) await c.env.DB.batch(put.slice(i, i + 40))
  await run(c, "UPDATE wa_lists SET updated_at = datetime('now') WHERE id = ?", id)
}

// ---------- the buttons ----------

// A tap on a link: button 1 is the first link, 2 the second. The first tap is kept.
export async function noteTap(c: any, messageId: number, button: number): Promise<void> {
  try { if (await listsReady(c)) await run(c, 'INSERT OR IGNORE INTO wa_taps (message_id, button) VALUES (?, ?)', messageId, button) } catch { /* the tap still works */ }
}
export type ButtonCount = { type: string; text: string; people: number | null }
// For each button of a send: how many people. A quick reply is counted from the answer Meta
// ties to our message; Meta tells nobody about a tap on "Call", so that one stays unknown.
export async function buttonCounts(c: any, batchId: number, buttons: { type: string; text: string }[]): Promise<ButtonCount[]> {
  if (!buttons.length) return []
  const taps = new Map<number, number>()
  if (await listsReady(c)) for (const r of await all(c, 'SELECT t.button, COUNT(*) AS n FROM wa_taps t JOIN wa_messages m ON m.id = t.message_id WHERE m.batch_id = ? AND m.test = 0 GROUP BY t.button', batchId)) taps.set(Number(r.button), Number(r.n))
  const said = new Map<string, number>()
  if (buttons.some(b => b.type === 'reply')) {
    for (const r of await all(c, `SELECT LOWER(json_extract(i.payload, '$.text')) AS words, COUNT(DISTINCT i.wa_number) AS n FROM wa_messages o JOIN wa_messages i ON i.wa_number = o.wa_number AND i.id > o.id
       WHERE o.batch_id = ? AND o.wamid IS NOT NULL AND i.direction = 'in' AND json_extract(i.payload, '$.type') = 'button' AND json_extract(i.payload, '$.reply_to') = o.wamid GROUP BY words`, batchId)) said.set(String(r.words || '').trim(), Number(r.n))
  }
  let link = 0
  return buttons.map(b => ({ type: b.type, text: b.text, people: b.type === 'url' ? taps.get(++link) || 0 : b.type === 'reply' ? said.get(b.text.toLowerCase().trim()) || 0 : null }))
}

// ---------- the routes ----------

type Deps = {
  ready: (c: any) => Promise<boolean>; actor: (c: any) => string; note: (c: any, action: string, id: any, detail: any) => Promise<void>
  stopped: (c: any) => Promise<Set<string>>; yes: (c: any) => Promise<Map<string, unknown>>
}
export function csvCell(v: unknown): string { let s = String(v ?? '').replace(/\r?\n/g, ' '); if (/^[=+\-@\t]/.test(s)) s = "'" + s; return /[",]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s }

export function listRoutes(wa: any, d: Deps) {
  const gate = async (c: any): Promise<any> => { c.header('Cache-Control', 'no-store'); return (await d.ready(c)) && (await listsReady(c)) ? null : missing(c) }
  const everyList = async (c: any) => {
    const rows = await all(c, `SELECT l.*, COUNT(p.wa_number) AS people, SUM(CASE WHEN k.opted_out_at IS NOT NULL THEN 1 ELSE 0 END) AS stopped
       FROM wa_lists l LEFT JOIN wa_list_people p ON p.list_id = l.id LEFT JOIN wa_contacts k ON k.wa_number = p.wa_number GROUP BY l.id ORDER BY l.name COLLATE NOCASE`)
    return rows.map(r => ({ id: Number(r.id), name: String(r.name), source: String(r.source || ''), people: Number(r.people || 0), stopped: Number(r.stopped || 0), created_at: r.created_at || '', created_by: r.created_by || '' }))
  }
  wa.get('/api/admin/whatsapp/lists', async (c: any) => { const no = await gate(c); return no || c.json({ lists: await everyList(c) }) })

  // Reads a sheet and says what it found; with dry nothing is kept. add_to puts the people on a
  // list that is already there.
  wa.post('/api/admin/whatsapp/lists', async (c: any) => {
    const no = await gate(c); if (no) return no
    if (Number(c.req.header('content-length') || 0) > 6000000) return c.json({ error: 'That file is too big (5 MB at most). Split it into smaller lists.' }, 413)
    const b = await c.req.json().catch(() => ({})) as any
    const got = readSheet(String(b.text || ''))
    const answer = { count: got.people.length, columns: got.columns, unused: got.unused, skipped: got.skipped, bad: got.bad, sample: got.people.slice(0, 3).map(p => ({ name: p.name, number: shownNumber(p.number), vals: p.vals })) }
    if (!got.people.length) return c.json({ error: 'No mobile number was found. The sheet needs a column called Mobile, or a mobile number on each line.', ...answer }, 400)
    if (got.people.length > LIST_MAX) return c.json({ error: 'That is too long for one list. Split it in two.', ...answer }, 409)
    if (b.dry) return c.json(answer)
    let id = Math.floor(Number(b.add_to) || 0), name = oneLine(b.name, 80)
    if (id) {
      const l = await one(c, 'SELECT id, name FROM wa_lists WHERE id = ?', id)
      if (!l) return c.json({ error: 'That list is not here any more.' }, 404)
      name = String(l.name)
    } else {
      if (name.length < 2) return c.json({ error: 'Give the list a name.', field: 'name' }, 400)
      const same = await one(c, 'SELECT id, name FROM wa_lists WHERE name = ? COLLATE NOCASE', name)
      if (same) return c.json({ error: 'There is already a list called "' + same.name + '". Choose another name, or add these people to it.', field: 'name', same: Number(same.id) }, 409)
      id = Number((await run(c, "INSERT INTO wa_lists (name, source, created_by, updated_at) VALUES (?, ?, ?, datetime('now'))", name, oneLine(b.source, 120), d.actor(c)))?.meta?.last_row_id || 0)
    }
    const before = Number((await one(c, 'SELECT COUNT(*) AS n FROM wa_list_people WHERE list_id = ?', id))?.n || 0)
    await savePeople(c, id, got.people)
    const after = Number((await one(c, 'SELECT COUNT(*) AS n FROM wa_list_people WHERE list_id = ?', id))?.n || 0)
    await d.note(c, 'whatsapp.list.save', id, { name, added: after - before, read: got.people.length })
    return c.json({ success: true, id, name, added: after - before, already: got.people.length - (after - before), ...answer, lists: await everyList(c) })
  })

  wa.get('/api/admin/whatsapp/lists/:id', async (c: any) => {
    const no = await gate(c); if (no) return no
    const id = Number(c.req.param('id')), l = await one(c, 'SELECT * FROM wa_lists WHERE id = ?', id)
    if (!l) return c.json({ error: 'That list is not here any more.' }, 404)
    const people = (await listPeople(c, id)) || [], stopped = await d.stopped(c), yes = await d.yes(c)
    const q = oneLine(c.req.query('q'), 60).toLowerCase(), digits = q.replace(/\D/g, '')
    const hit = !q ? people : people.filter(p => (p.name + ' ' + Object.values(p.vals).join(' ')).toLowerCase().includes(q) || (digits.length >= 4 && p.number.includes(digits)))
    const has: Record<string, number> = {}
    for (const p of people) for (const k of Object.keys(p.vals)) has[k] = (has[k] || 0) + 1
    return c.json({ id, name: String(l.name), source: String(l.source || ''), count: people.length, found: hit.length, stopped: people.filter(p => stopped.has(p.number)).length, said_yes: people.filter(p => yes.has(p.number)).length, has,
      people: hit.slice(0, 200).map(p => ({ number: p.number, shown: shownNumber(p.number), name: p.name, vals: p.vals, stopped: stopped.has(p.number), yes: yes.has(p.number) })) })
  })
  wa.get('/api/admin/whatsapp/lists/:id/csv', async (c: any) => {
    const no = await gate(c); if (no) return no
    const id = Number(c.req.param('id')), l = await one(c, 'SELECT name FROM wa_lists WHERE id = ?', id)
    if (!l) return c.json({ error: 'That list is not here any more.' }, 404)
    const people = (await listPeople(c, id)) || [], keys = KEPT.filter(k => people.some(p => p.vals[k])), stopped = await d.stopped(c)
    const title = (k: string) => k.charAt(0).toUpperCase() + k.slice(1)
    const lines = [['Name', 'Mobile', ...keys.map(title), 'Said STOP'].join(',')]
    for (const p of people) lines.push([p.name, shownNumber(p.number).replace(/^\+/, ''), ...keys.map(k => p.vals[k] || ''), stopped.has(p.number) ? 'Yes' : ''].map(csvCell).join(','))
    await d.note(c, 'whatsapp.list.download', id, { rows: people.length })
    const file = 'whatsapp-list-' + (String(l.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || id) + '.csv'
    return new Response('\uFEFF' + lines.join('\r\n') + '\r\n', { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${file}"`, 'Cache-Control': 'no-store' } })
  })
  wa.post('/api/admin/whatsapp/lists/:id/rename', async (c: any) => {
    const no = await gate(c); if (no) return no
    const id = Number(c.req.param('id')), b = await c.req.json().catch(() => ({})) as any, name = oneLine(b.name, 80)
    if (name.length < 2) return c.json({ error: 'Give the list a name.', field: 'name' }, 400)
    if (await one(c, 'SELECT id FROM wa_lists WHERE name = ? COLLATE NOCASE AND id <> ?', name, id)) return c.json({ error: 'There is already a list with that name.', field: 'name' }, 409)
    if (changed(await run(c, "UPDATE wa_lists SET name = ?, updated_at = datetime('now') WHERE id = ?", name, id)) !== 1) return c.json({ error: 'That list is not here any more.' }, 404)
    await d.note(c, 'whatsapp.list.rename', id, { name })
    return c.json({ success: true, lists: await everyList(c) })
  })
  wa.post('/api/admin/whatsapp/lists/:id/remove', async (c: any) => {
    const no = await gate(c); if (no) return no
    const id = Number(c.req.param('id')), b = await c.req.json().catch(() => ({})) as any
    if (changed(await run(c, 'DELETE FROM wa_list_people WHERE list_id = ? AND wa_number = ?', id, String(b.number || '').replace(/\D/g, ''))) !== 1) return c.json({ error: 'That person is not on this list.' }, 404)
    await d.note(c, 'whatsapp.list.remove', id, { number: String(b.number || '').slice(-4) })
    return c.json({ success: true, lists: await everyList(c) })
  })
  // Sends already made keep their own rows: deleting a list changes nothing that went out or waits.
  wa.delete('/api/admin/whatsapp/lists/:id', async (c: any) => {
    const no = await gate(c); if (no) return no
    const id = Number(c.req.param('id')), l = await one(c, 'SELECT name FROM wa_lists WHERE id = ?', id)
    if (!l) return c.json({ error: 'That list is not here any more.' }, 404)
    await c.env.DB.batch([c.env.DB.prepare('DELETE FROM wa_list_people WHERE list_id = ?').bind(id), c.env.DB.prepare('DELETE FROM wa_lists WHERE id = ?').bind(id)])
    await d.note(c, 'whatsapp.list.delete', id, { name: l.name })
    return c.json({ success: true, lists: await everyList(c) })
  })
}
