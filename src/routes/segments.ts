import { Hono } from 'hono'
// @ts-ignore: plain JavaScript shared with scripts/gen-segments.mjs and the tests.
import { READY_MADE, GROUPS, LIMITS, ROLES, PARTNER_ROLES, isPartner, SIDES, PERSON_STATUS, EVENT_KINDS, EVENT_WHERE, EVENT_STATUS, cleanSegment, segmentsFrom, publicSegments, slugOf, invitationText } from '../../scripts/lib/segments.mjs'

// ==================== SEGMENTS (8 Dec 2026) ====================
//
// Admin -> Segments: the areas of industry and government that Delhi 2027 is organised in,
// each with a chair and a co-chair (shortlisted, invited, confirmed), its skill, university and
// AI partners (organisations, 9 Dec 2026) and its roundtables and panel discussions (on
// campuses and over Zoom before the event, on the ground in Delhi).
// The website's /exhibition shows the list from here (site-live.ts), so nothing is hard-coded.
//
// Kept as one JSON value in app_settings ('segments'), so no migration. Each segment carries
// a revision: a save made from an older copy of that segment is refused, so two people
// editing different segments never undo each other, and the same one never silently.
//
// Public: GET /api/segments (no email, no mobile, no notes, no one unconfirmed).
// Admin:  GET /api/admin/segments, POST /api/admin/segments (add), PUT /api/admin/segments/:id,
//         DELETE /api/admin/segments/:id, POST /api/admin/segments/order,
//         GET /api/admin/segments/:id/letter/:pid (an invitation's words; nothing is sent).

type Hooks = { audit?: (c: any, action: string, entity?: string, id?: any, detail?: any) => Promise<void> }
let hooks: Hooks = {}
export function configureSegments(h: Hooks) { hooks = { ...hooks, ...h } }

const KEY = 'segments'
const seg = new Hono<{ Bindings: any }>()

export async function readSegments(c: any): Promise<{ segments: any[]; stored: boolean; updated_at: string | null }> {
  let row: any = null
  try { row = await c.env.DB.prepare('SELECT value, updated_at FROM app_settings WHERE key = ?').bind(KEY).first() } catch { row = null }
  const r = segmentsFrom(row ? row.value : null)
  return { ...r, updated_at: row ? row.updated_at || null : null }
}

async function writeSegments(c: any, segments: any[]) {
  const value = JSON.stringify({ v: 1, segments })
  await c.env.DB.prepare(
    "INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP"
  ).bind(KEY, value).run()
}

const audit = (c: any, action: string, id: any, detail?: any) => (hooks.audit ? hooks.audit(c, action, 'segment', id, detail).catch(() => undefined) : Promise.resolve())

// What the website and anyone may read.
seg.get('/api/segments', async (c) => {
  const { segments } = await readSegments(c)
  c.header('Cache-Control', 'public, max-age=60')
  return c.json({ groups: GROUPS.map((g: any) => ({ key: g.key, title: g.title, note: g.note })), segments: publicSegments(segments) })
})

// Everything, for the team.
seg.get('/api/admin/segments', async (c) => {
  const r = await readSegments(c)
  return c.json({ segments: r.segments, stored: r.stored, updated_at: r.updated_at, ready_made: READY_MADE, groups: GROUPS, limits: LIMITS,
    partner_roles: PARTNER_ROLES,
    labels: { roles: ROLES, sides: SIDES, person_status: PERSON_STATUS, event_kinds: EVENT_KINDS, event_where: EVENT_WHERE, event_status: EVENT_STATUS } })
})

// The invitation for one saved person, as words to copy into an email. Nothing is sent.
seg.get('/api/admin/segments/:id/letter/:pid', async (c) => {
  const { segments } = await readSegments(c)
  const s = segments.find((x: any) => x.id === c.req.param('id'))
  const p = s && (s.people || []).find((x: any) => x.id === c.req.param('pid'))
  if (!s || !p) return c.json({ error: 'Save the segment first, then open the invitation.' }, 404)
  const text = invitationText(s, p)
  const lines = text.split(String.fromCharCode(10))
  return c.json({ to: p.email || '', subject: lines[0].replace(/^Subject: /, ''), body: lines.slice(2).join(String.fromCharCode(10)) })
})

// Add one or more: from the ready-made list ({ ready: [ids] }) or new ones ({ add: [segment] }).
seg.post('/api/admin/segments', async (c) => {
  const b = await c.req.json().catch(() => ({})) as any
  const { segments } = await readSegments(c)
  const ids = new Set(segments.map((s: any) => s.id))
  const added: any[] = []
  try {
    for (const id of (Array.isArray(b.ready) ? b.ready : [])) {
      const r = READY_MADE.find((x: any) => x.id === id)
      if (r && !ids.has(r.id)) { const s = cleanSegment({ ...r, people: [], events: [] }); ids.add(s.id); added.push(s) }
    }
    for (const x of (Array.isArray(b.add) ? b.add : [])) {
      const s = cleanSegment({ ...x, rev: 0 })
      let id = s.id, n = 2
      while (ids.has(id)) id = slugOf(s.name) + '-' + n++
      s.id = id; ids.add(id); added.push(s)
    }
  } catch (e: any) { return c.json({ error: e?.message || 'That segment could not be added.' }, 400) }
  if (!added.length) return c.json({ error: 'Nothing to add: those segments are already on the list.' }, 400)
  if (segments.length + added.length > LIMITS.segments) return c.json({ error: 'The list can hold at most ' + LIMITS.segments + ' segments.' }, 400)
  const next = segments.concat(added)
  await writeSegments(c, next)
  await audit(c, 'segments.add', added.map((s) => s.id).join(','), { names: added.map((s) => s.name) })
  return c.json({ ok: true, added: added.map((s) => s.id), segments: next })
})

// Save one segment, as the person last saw it.
seg.put('/api/admin/segments/:id', async (c) => {
  const id = c.req.param('id')
  const b = await c.req.json().catch(() => ({})) as any
  const { segments } = await readSegments(c)
  const i = segments.findIndex((s: any) => s.id === id)
  if (i < 0) return c.json({ error: 'That segment is no longer on the list. Someone may have removed it: reload to see.' }, 404)
  const cur = segments[i]
  if (Number(b.rev) !== Number(cur.rev || 0)) {
    return c.json({ error: 'Someone else saved ' + cur.name + ' a moment ago. Reload to see their changes, then make yours again.', conflict: true, segment: cur }, 409)
  }
  let s: any
  try { s = cleanSegment({ ...(b.segment || {}), id: cur.id }, { keepId: true }) } catch (e: any) { return c.json({ error: e?.message || 'That segment could not be saved.' }, 400) }
  s.rev = Number(cur.rev || 0) + 1
  segments[i] = s
  await writeSegments(c, segments)
  const conf = (r: string) => s.people.filter((p: any) => p.role === r && p.status === 'confirmed').map((p: any) => p.name)
  const partners = s.people.filter((p: any) => isPartner(p.role) && p.status === 'confirmed').map((p: any) => ROLES[p.role] + ': ' + (p.org || p.name))
  await audit(c, 'segments.save', s.id, { name: s.name, chair: conf('chair'), cochair: conf('cochair'), partners, people: s.people.length, events: s.events.length })
  return c.json({ ok: true, segment: s })
})

seg.delete('/api/admin/segments/:id', async (c) => {
  const id = c.req.param('id')
  const { segments } = await readSegments(c)
  const gone = segments.find((s: any) => s.id === id)
  if (!gone) return c.json({ ok: true, segments })
  const next = segments.filter((s: any) => s.id !== id)
  await writeSegments(c, next)
  await audit(c, 'segments.remove', id, { name: gone.name, people: (gone.people || []).length, events: (gone.events || []).length })
  return c.json({ ok: true, segments: next })
})

// A new order: the ids as shown; any left out keep their place at the end.
seg.post('/api/admin/segments/order', async (c) => {
  const b = await c.req.json().catch(() => ({})) as any
  const want: string[] = Array.isArray(b.ids) ? b.ids.map(String) : []
  const { segments } = await readSegments(c)
  const byId = new Map(segments.map((s: any) => [s.id, s]))
  const next: any[] = []
  for (const id of want) { const s = byId.get(id); if (s) { next.push(s); byId.delete(id) } }
  for (const s of byId.values()) next.push(s)
  await writeSegments(c, next)
  await audit(c, 'segments.order', null, { first: next.slice(0, 3).map((s) => s.name) })
  return c.json({ ok: true, segments: next })
})

export default seg
