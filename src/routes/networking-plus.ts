import { Hono } from 'hono'

// ==================== NETWORKING, GROUPS 2 TO 4 (6 Dec 2026) ====================
//
// The organiser asked what would make the networking app world class (5 Dec 2026), and on
// 6 Dec said "build it" to everything left, with "take best call as per industry
// standards" on the four open questions. The calls, the way Brella, Grip and Swapcard run
// B2B events:
//  - "Interested" (a private tap; a match when both tap) and scanning someone's badge are
//    FREE on every pass. Both people agree, so neither can be used to spam. A one-way
//    connection request, message or meeting request is still a paid pass's
//    (canInitiateNetworking), as decided on 11 Sep 2026.
//  - "Find people for me": only the words the person types go to an AI model, run by
//    Workers AI on Cloudflare, which already hosts all our data. Nobody's profile is sent to
//    it; the model turns the words into filters and the search runs on our own database.
//  - A Meeting Zone of numbered tables: an accepted meeting with no place of its own gets a
//    table. Delhi 2027 (8 tables) and the AI Agent Summit (10) by default; Admin ->
//    Analytics changes the number or switches it off (0 tables).
//  - Hosted buyers without a travel budget: a buyer the team approves gets a complimentary
//    VIP Pass (the existing Add Attendee steps) and the Hosted Buyer mark in the app, and
//    commits to at least six meetings with exhibitors. They apply on /hosted-buyers.
//
// Also here: block and report, withdrawing a request, a cap on requests waiting for an
// answer, "Usually replies within a day", "Here today", the people-you-met email after an
// event, and the download of your contacts (never an email address or a mobile number: the
// app promises "Your email address is never shared").
//
// Tables: migration 0072 (net_interest, net_blocks, net_reports). Until it runs, those three
// features answer "being switched on" and nothing else changes. Settings: app_settings
// 'meeting_zone:<event>' (JSON) and 'hosted_buyers:<event>' (a comma list of attendee ids).
// Test: scripts/verify/smoke-networking-plus.mjs.

type Viewer = { id: number | null; full: boolean; event: number | null }
type Hooks = {
  audit: (c: any, action: string, entity?: string, entityId?: any, detail?: any, actor?: { actor: string; kind: string }) => Promise<any>
  me: (c: any) => Promise<number | null>
  viewer: (c: any) => Promise<Viewer>
  canOpen: (c: any, viewerId: number, targetId: number, token: unknown) => Promise<boolean>
  targetProblem: (c: any, toId: any, ev: any) => Promise<{ status: number; message: string } | null>
  // An app for some passes only (the summit's, Delhi's): who has it, and what to say.
  appOk: (c: any, ev: any, id: any) => Promise<boolean>
  // Whose own pass decides whether they see the app at all (the summit's); elsewhere the free
  // and paid line holds for the person looking, and appSql decides only who is listed.
  viewerGated: (ev: any) => boolean
  noApp: (ev: any) => string
  notThere: (ev: any) => string
  passId: (c: any, token: string) => Promise<number | null>
  publicCols: string
  publicBadge: (prefix?: string) => string
  mainEventClause: (c: any) => Promise<string>
  appSql: (ev: any, t: string) => string
  teaser: (r: any) => any
  viewToken: (c: any, viewerId: any, targetId: any) => Promise<string>
  hasColumn: (c: any, name: string) => Promise<boolean>
  mail: (c: any, to: string, subject: string, html: string) => Promise<void>
  mailHTML: (o: { title: string; greeting: string; lead: string; detail?: string; cta: string; ctaUrl: string; ev?: any }) => string
  appUrl: (c: any, hash: string, ev: any) => Promise<string>
  firstName: (v: any) => string
  esc: (v: any) => string
  plain: (v: any, max?: number) => string
  eventName: (ev: any) => string
  eventDays: () => Record<number, string[]>
  istDate: () => string
  teamAlert: (c: any, subject: string, rows: [string, string][], link: string) => Promise<void>
  later: (c: any, work: Promise<void>) => Promise<void>
  goals: string[]
}
let H: Hooks = {} as Hooks
export function configureNetworkingPlus(h: Partial<Hooks>) { H = { ...H, ...h } as Hooks }

const r = new Hono<{ Bindings: any }>()
const all = async (c: any, sql: string, ...b: any[]) => (((await c.env.DB.prepare(sql).bind(...b).all()) as any).results || []) as any[]
const one = async (c: any, sql: string, ...b: any[]) => (await c.env.DB.prepare(sql).bind(...b).first()) as any
const run = async (c: any, sql: string, ...b: any[]) => (await c.env.DB.prepare(sql).bind(...b).run()) as any
const changes = (res: any) => Number(res?.meta?.changes || 0)
const line = (v: unknown, max: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max)
const idOf = (v: unknown) => { const n = parseInt(String(v ?? ''), 10); return Number.isFinite(n) && n > 0 ? n : 0 }
const bodyOf = async (c: any) => (await c.req.json().catch(() => ({}))) as any
const signInAgain = (c: any) => c.json({ error: 'Please sign in again to continue.' }, 401)
const setting = async (c: any, key: string): Promise<string> => String((await one(c, 'SELECT value FROM app_settings WHERE key = ?', key).catch(() => null))?.value ?? '')
const saveSetting = (c: any, key: string, value: string) => run(c,
  "INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at", key, value)
const istNowWall = (): string => new Date(Date.now() + 330 * 60000).toISOString().slice(0, 16)
const minuteOf = (t: any): number => { const m = String(t || '').match(/[T ](\d{2}):(\d{2})/); return m ? Number(m[1]) * 60 + Number(m[2]) : -1 }

// ---------- the three tables (migration 0072) ----------
let seen: { at: number; have: Set<string> } | null = null
async function tables(c: any): Promise<Set<string>> {
  if (seen && (seen.have.size === 3 || Date.now() - seen.at < 60000)) return seen.have
  const rows = await all(c, "SELECT name FROM sqlite_master WHERE type = 'table' AND name IN ('net_interest', 'net_blocks', 'net_reports')").catch(() => [] as any[])
  seen = { at: Date.now(), have: new Set(rows.map((x: any) => String(x.name))) }
  return seen.have
}
export async function netReady(c: any): Promise<boolean> { return (await tables(c)).size === 3 }
const NOT_READY = 'This is being switched on. Please try again later.'

// The person asking, with their event. Null when not signed in.
async function whoAmI(c: any): Promise<{ id: number; ev: number; name: string; job_title: string; company: string } | null> {
  const id = await H.me(c)
  if (!id) return null
  const row = await one(c, 'SELECT id, event_id, name, job_title, company FROM attendees WHERE id = ?', id).catch(() => null)
  return row ? { id: Number(row.id), ev: Number(row.event_id) || 1, name: String(row.name || ''), job_title: String(row.job_title || ''), company: String(row.company || '') } : null
}
async function summitShut(c: any, me: { id: number; ev: number }): Promise<string> {
  return H.viewerGated(me.ev) && !(await H.appOk(c, me.ev, me.id)) ? H.noApp(me.ev) : ''
}
// For routes/app-plus.ts (Ask anything, 8 Dec 2026): the same signed-in check, the same
// "is the app open to them" rule and the same audit as the networking routes.
export const netWhoAmI = (c: any) => whoAmI(c)
export const netAppShut = (c: any, me: { id: number; ev: number }) => summitShut(c, me)
export const netAudit = (c: any, action: string, entity?: string, entityId?: any, detail?: any, actor?: { actor: string; kind: string }) => H.audit(c, action, entity, entityId, detail, actor)

// ==================== BLOCK ====================
export const NET_BLOCKED_SENTENCE = 'This person is not taking requests.'
export async function netBlocked(c: any, a: any, b: any): Promise<boolean> {
  if (!idOf(a) || !idOf(b) || !(await tables(c)).has('net_blocks')) return false
  return !!(await one(c, 'SELECT 1 AS x FROM net_blocks WHERE (blocker_id = ? AND blocked_id = ?) OR (blocker_id = ? AND blocked_id = ?) LIMIT 1', idOf(a), idOf(b), idOf(b), idOf(a)).catch(() => null))
}
// For a WHERE over attendees: nobody this person blocked, nobody who blocked them.
export async function netBlockClause(c: any, me: any, col = 'id'): Promise<{ sql: string; binds: any[] }> {
  if (!idOf(me) || !(await tables(c)).has('net_blocks')) return { sql: '', binds: [] }
  return { sql: ` AND ${col} NOT IN (SELECT blocked_id FROM net_blocks WHERE blocker_id = ?) AND ${col} NOT IN (SELECT blocker_id FROM net_blocks WHERE blocked_id = ?)`, binds: [idOf(me), idOf(me)] }
}
export async function netBlockedSet(c: any, me: any): Promise<Set<number>> {
  const out = new Set<number>()
  if (!idOf(me) || !(await tables(c)).has('net_blocks')) return out
  for (const x of await all(c, 'SELECT blocked_id AS o FROM net_blocks WHERE blocker_id = ? UNION SELECT blocker_id AS o FROM net_blocks WHERE blocked_id = ?', idOf(me), idOf(me)).catch(() => [] as any[])) out.add(Number(x.o))
  return out
}
async function block(c: any, me: number, them: number): Promise<void> {
  await run(c, 'INSERT OR IGNORE INTO net_blocks (blocker_id, blocked_id) VALUES (?, ?)', me, them)
  // What is open between them is settled, quietly: nobody is told.
  await run(c, "UPDATE connections SET status = 'declined' WHERE status = 'pending' AND ((from_attendee_id = ? AND to_attendee_id = ?) OR (from_attendee_id = ? AND to_attendee_id = ?))", me, them, them, me)
  await run(c, "UPDATE meetings SET status = 'cancelled' WHERE status IN ('pending', 'accepted') AND ((requester_id = ? AND requestee_id = ?) OR (requester_id = ? AND requestee_id = ?))", me, them, them, me)
  await run(c, 'DELETE FROM net_interest WHERE (from_id = ? AND to_id = ?) OR (from_id = ? AND to_id = ?)', me, them, them, me).catch(() => null)
}
r.post('/api/net/block', async (c) => {
  if (!(await tables(c)).has('net_blocks')) return c.json({ error: NOT_READY, code: 'not_ready' }, 503)
  const me = await whoAmI(c); if (!me) return signInAgain(c)
  const b = await bodyOf(c)
  const them = idOf(b.id)
  if (!them || them === me.id) return c.json({ error: 'Choose someone to block.' }, 400)
  if (b.on === false) {
    await run(c, 'DELETE FROM net_blocks WHERE blocker_id = ? AND blocked_id = ?', me.id, them)
    await H.audit(c, 'networking.unblock', 'attendee', them, { by: me.id }, { actor: 'attendee:' + me.id, kind: 'public' })
    return c.json({ blocked: false })
  }
  if (!(await one(c, 'SELECT id FROM attendees WHERE id = ?', them))) return c.json({ error: 'That person is not registered.' }, 404)
  await block(c, me.id, them)
  await H.audit(c, 'networking.block', 'attendee', them, { by: me.id, ev: me.ev }, { actor: 'attendee:' + me.id, kind: 'public' })
  return c.json({ blocked: true })
})

// ==================== REPORT ====================
export const REPORT_REASONS: Record<string, string> = {
  spam: 'Spam, or selling to everyone',
  harassment: 'Harassment or unwanted contact',
  inappropriate: 'Something inappropriate',
  fake: 'A fake profile, or pretending to be someone',
  other: 'Something else',
}
r.post('/api/net/report', async (c) => {
  if (!(await netReady(c))) return c.json({ error: NOT_READY, code: 'not_ready' }, 503)
  const me = await whoAmI(c); if (!me) return signInAgain(c)
  const b = await bodyOf(c)
  const them = idOf(b.id)
  if (!them || them === me.id) return c.json({ error: 'Choose someone to report.' }, 400)
  const reason = String(b.reason || '')
  if (!Object.prototype.hasOwnProperty.call(REPORT_REASONS, reason)) return c.json({ error: 'Choose what is wrong.', field: 'reason' }, 400)
  const detail = String(b.detail ?? '').trim().slice(0, 1000)
  const who = await one(c, `SELECT id, name, company, job_title, email, ${H.publicBadge('')} AS badge FROM attendees WHERE id = ?`, them)
  if (!who) return c.json({ error: 'That person is not registered.' }, 404)
  const wantBlock = b.block !== false
  // A second tap within a day is the same report.
  const again = await one(c, "SELECT id FROM net_reports WHERE reporter_id = ? AND reported_id = ? AND created_at > datetime('now', '-1 day') LIMIT 1", me.id, them)
  if (!again) {
    const ins = await run(c, 'INSERT INTO net_reports (event_id, reporter_id, reported_id, reason, detail) VALUES (?, ?, ?, ?, ?)', me.ev, me.id, them, reason, detail)
    await H.audit(c, 'networking.report', 'attendee', them, { by: me.id, ev: me.ev, reason, report: Number(ins?.meta?.last_row_id) || null }, { actor: 'attendee:' + me.id, kind: 'public' })
    await H.later(c, H.teamAlert(c, 'Networking report: ' + REPORT_REASONS[reason] + ' (' + H.eventName(me.ev) + ')', [
      ['About', [who.name, who.job_title, who.company].filter(Boolean).join(', ') + ' (attendee ' + who.id + ', ' + (who.badge || 'pass') + ')'],
      ['From', [me.name, me.job_title, me.company].filter(Boolean).join(', ') + ' (attendee ' + me.id + ')'],
      ['What is wrong', REPORT_REASONS[reason]],
      ['What they wrote', detail || '(nothing)'],
      ['Blocked them', wantBlock ? 'Yes' : 'No'],
    ], 'https://bharataiinnovation.com/admin#analytics'))
  }
  if (wantBlock) await block(c, me.id, them)
  return c.json({ reported: true, blocked: wantBlock })
})
r.get('/api/admin/net/reports', async (c) => {
  if (!(await tables(c)).has('net_reports')) return c.json({ ready: false, reports: [] })
  const ev = idOf(c.req.query('ev')) || 1
  const rows = await all(c, `SELECT r.id, r.reason, r.detail, r.status, r.created_at, r.handled_by, r.handled_at,
      a.id AS about_id, a.name AS about_name, a.company AS about_company, a.email AS about_email,
      b.id AS by_id, b.name AS by_name, b.company AS by_company, b.email AS by_email,
      (SELECT COUNT(*) FROM net_reports x WHERE x.reported_id = r.reported_id) AS about_reports
    FROM net_reports r LEFT JOIN attendees a ON a.id = r.reported_id LEFT JOIN attendees b ON b.id = r.reporter_id
    WHERE r.event_id = ? ORDER BY CASE r.status WHEN 'open' THEN 0 ELSE 1 END, r.id DESC LIMIT 200`, ev)
  return c.json({ ready: true, reports: rows.map((x: any) => ({ ...x, reason_words: REPORT_REASONS[String(x.reason)] || String(x.reason) })) })
})
r.post('/api/admin/net/reports/:id/done', async (c) => {
  if (!(await tables(c)).has('net_reports')) return c.json({ error: NOT_READY }, 503)
  const id = idOf(c.req.param('id'))
  const b = await bodyOf(c)
  const done = b.done !== false
  await run(c, `UPDATE net_reports SET status = ?, handled_by = ?, handled_at = ${done ? "datetime('now')" : 'NULL'} WHERE id = ?`, done ? 'done' : 'open', line(b.by || 'Admin', 80), id)
  await H.audit(c, done ? 'networking.report_done' : 'networking.report_open', 'net_report', id, { note: line(b.note, 300) })
  return c.json({ success: true })
})

// ==================== WITHDRAW, AND THE CAP ON WAITING REQUESTS ====================
// Mumbai 2026: the ten busiest senders sent 449 of 1,039 connection requests, 85% of which
// were never answered. A person may have this many waiting at once (made in the last 14
// days); withdrawing an old one, or an answer, makes room. The 30-a-day limit stays, and this
// is above it, so a full day can still be sent; the day after, answers are needed.
export const PENDING_CONNECTION_LIMIT = 50
export const PENDING_MEETING_LIMIT = 10
export async function pendingCapProblem(c: any, id: any, kind: 'connection' | 'meeting'): Promise<string | null> {
  if (kind === 'connection') {
    const n = Number((await one(c, "SELECT COUNT(*) AS n FROM connections WHERE from_attendee_id = ? AND status = 'pending' AND created_at > datetime('now', '-14 days')", id).catch(() => null))?.n || 0)
    return n >= PENDING_CONNECTION_LIMIT
      ? 'You have ' + n + ' connection requests still waiting for an answer. When some are answered, or you withdraw older ones in Inbox, Connections, you can send more.'
      : null
  }
  const n = Number((await one(c, "SELECT COUNT(*) AS n FROM meetings WHERE requester_id = ? AND status = 'pending' AND replace(meeting_time, ' ', 'T') >= ?", id, istNowWall()).catch(() => null))?.n || 0)
  return n >= PENDING_MEETING_LIMIT
    ? 'You have ' + n + ' meeting requests still waiting for an answer. When some are answered, or you cancel ones you no longer need in Inbox, Meetings, you can ask for more.'
    : null
}
r.post('/api/connections/:id/withdraw', async (c) => {
  const me = await H.me(c); if (!me) return signInAgain(c)
  const id = idOf(c.req.param('id'))
  const row = await one(c, 'SELECT from_attendee_id, status FROM connections WHERE id = ?', id)
  if (!row) return c.json({ error: 'That request no longer exists.' }, 404)
  if (Number(row.from_attendee_id) !== Number(me)) return c.json({ error: 'Only the person who asked can withdraw a request.' }, 403)
  if (row.status === 'withdrawn') return c.json({ success: true, repeated: true })
  if (row.status !== 'pending') return c.json({ error: 'They have answered already, so it cannot be withdrawn.', status: row.status }, 409)
  const u = await run(c, "UPDATE connections SET status = 'withdrawn' WHERE id = ? AND status = 'pending'", id)
  if (changes(u)) await H.audit(c, 'networking.withdrawn', 'connection', id, { by: me }, { actor: 'attendee:' + me, kind: 'public' })
  return c.json({ success: true })
})

// ==================== CONNECTING TWO PEOPLE (a match, a badge scan) ====================
export const MATCH_NOTE = 'You both tapped Interested.'
export const SCAN_NOTE = 'Met in person: badge scanned at the event.'
async function connectPair(c: any, ev: number, fromId: number, toId: number, note: string): Promise<{ id: number; already: boolean }> {
  const row = await one(c, `SELECT id, status FROM connections WHERE (from_attendee_id = ? AND to_attendee_id = ?) OR (from_attendee_id = ? AND to_attendee_id = ?)
     ORDER BY CASE status WHEN 'accepted' THEN 0 WHEN 'pending' THEN 1 ELSE 2 END, id LIMIT 1`, fromId, toId, toId, fromId)
  if (row && row.status === 'accepted') return { id: Number(row.id), already: true }
  if (row) {
    const u = await run(c, "UPDATE connections SET status = 'accepted' WHERE id = ? AND status <> 'accepted'", row.id)
    return { id: Number(row.id), already: changes(u) === 0 }
  }
  try {
    const ins = await run(c, "INSERT INTO connections (event_id, from_attendee_id, to_attendee_id, message, status) VALUES (?, ?, ?, ?, 'accepted')", ev, fromId, toId, note)
    return { id: Number(ins?.meta?.last_row_id) || 0, already: false }
  } catch {
    const again = await one(c, 'SELECT id FROM connections WHERE event_id = ? AND from_attendee_id = ? AND to_attendee_id = ?', ev, fromId, toId)
    return { id: Number(again?.id) || 0, already: true }
  }
}
async function tellConnected(c: any, toId: number, other: { name: string; job_title?: string; company?: string }, ev: number, how: 'match' | 'scan'): Promise<void> {
  const to = await one(c, 'SELECT name, email FROM attendees WHERE id = ?', toId).catch(() => null)
  if (!to?.email) return
  const at = [other.job_title, other.company].filter(Boolean).map(H.esc).join(', ')
  const who = '<strong>' + H.esc(other.name) + '</strong>' + (at ? ' (' + at + ')' : '')
  const html = H.mailHTML({
    title: how === 'match' ? 'You both want to meet' : 'You are connected',
    greeting: H.firstName(to.name),
    lead: how === 'match'
      ? who + ' tapped Interested on you, and you on them, so the two of you are now connected in the app. Say hello, or pick a time to meet.'
      : who + ' scanned your badge at the event, so the two of you are now connected in the app. If you did not meet them, you can block them from their profile.',
    cta: how === 'match' ? 'Say hello' : 'Open the app',
    ctaUrl: await H.appUrl(c, '#inbox', ev),
    ev,
  })
  await H.mail(c, String(to.email), (how === 'match' ? 'You and ' + H.plain(other.name, 60) + ' both want to meet' : 'You are connected with ' + H.plain(other.name, 60)) + ' - ' + H.eventName(ev), html)
}

// ==================== INTERESTED ====================
const INTEREST_PER_DAY = 60
r.post('/api/net/interest', async (c) => {
  if (!(await tables(c)).has('net_interest')) return c.json({ error: NOT_READY, code: 'not_ready' }, 503)
  const me = await whoAmI(c); if (!me) return signInAgain(c)
  const b = await bodyOf(c)
  const them = idOf(b.id)
  if (!them || them === me.id) return c.json({ error: 'Choose someone else.' }, 400)
  if (b.on === false) {
    await run(c, 'DELETE FROM net_interest WHERE from_id = ? AND to_id = ?', me.id, them)
    return c.json({ interested: false })
  }
  const shut = await summitShut(c, me); if (shut) return c.json({ error: shut, code: 'no_app' }, 403)
  const prob = await H.targetProblem(c, them, me.ev)
  if (prob) return c.json({ error: prob.message }, prob.status)
  if (await netBlocked(c, me.id, them)) return c.json({ error: NET_BLOCKED_SENTENCE }, 403)
  // A free pass taps Interested on the people it was shown (the directory teaser), as it
  // may open them; never on a guessed id.
  const v = await H.viewer(c)
  if (!v.full && !(await H.canOpen(c, me.id, them, b.v))) return c.json({ error: 'Open this person from the directory first.', locked: true }, 403)
  const today = Number((await one(c, "SELECT COUNT(*) AS n FROM net_interest WHERE from_id = ? AND created_at > datetime('now', '-1 day')", me.id))?.n || 0)
  if (today >= INTEREST_PER_DAY) return c.json({ error: 'That is ' + INTEREST_PER_DAY + ' people today. You can tap more tomorrow.' }, 429)
  const ins = await run(c, 'INSERT OR IGNORE INTO net_interest (event_id, from_id, to_id) VALUES (?, ?, ?)', me.ev, me.id, them)
  const fresh = changes(ins) === 1
  if (fresh) await H.audit(c, 'networking.interest', 'attendee', them, { by: me.id, ev: me.ev }, { actor: 'attendee:' + me.id, kind: 'public' })
  const back = await one(c, 'SELECT id FROM net_interest WHERE from_id = ? AND to_id = ?', them, me.id)
  if (!back) return c.json({ interested: true, match: false })
  // Both tapped: connected. The one who tapped first is the "from".
  const made = await connectPair(c, me.ev, them, me.id, MATCH_NOTE)
  const other = await one(c, 'SELECT id, name, job_title, company, avatar_url FROM attendees WHERE id = ?', them)
  if (!made.already) {
    await H.audit(c, 'networking.match', 'connection', made.id, { ev: me.ev, a: them, b: me.id }, { actor: 'attendee:' + me.id, kind: 'public' })
    await H.later(c, tellConnected(c, them, me, me.ev, 'match'))
  }
  return c.json({ interested: true, match: true, already: made.already, person: other ? { id: other.id, name: other.name, job_title: other.job_title, company: other.company, avatar_url: other.avatar_url } : null })
})

// ==================== BADGE SCAN ====================
const SCANS_PER_DAY = 150
const VERIFY_RE = /\/verify\/([A-Za-z0-9._%-]+)/
r.post('/api/net/scan', async (c) => {
  const me = await whoAmI(c); if (!me) return signInAgain(c)
  const b = await bodyOf(c)
  const raw = String(b.token || '').trim().slice(0, 400)
  let token = raw
  const m = VERIFY_RE.exec(raw)
  if (m) { try { token = decodeURIComponent(m[1]) } catch { token = m[1] } }
  const them = await H.passId(c, token)
  if (them === null) return c.json({ error: 'That is not a Bharat AI Innovation pass.' }, 400)
  if (them === me.id) return c.json({ error: 'That is your own pass. Scan the other person\u2019s badge.', own: true }, 400)
  const shut = await summitShut(c, me); if (shut) return c.json({ error: shut, code: 'no_app' }, 403)
  const other = await one(c, `SELECT id, event_id, name, job_title, company, avatar_url, ${H.publicBadge('')} AS badge FROM attendees WHERE id = ?`, them)
  if (!other || (Number(other.event_id) || 1) !== me.ev) return c.json({ error: 'That pass is for another event.' }, 400)
  if (H.appSql(me.ev, 'a') && !(await H.appOk(c, me.ev, them))) return c.json({ error: H.notThere(me.ev) + ' Swap cards instead.' }, 400)
  if (await netBlocked(c, me.id, them)) return c.json({ error: NET_BLOCKED_SENTENCE }, 403)
  const today = Number((await one(c, "SELECT COUNT(*) AS n FROM connections WHERE from_attendee_id = ? AND message = ? AND created_at > datetime('now', '-1 day')", me.id, SCAN_NOTE))?.n || 0)
  if (today >= SCANS_PER_DAY) return c.json({ error: 'That is a great many scans for one day. Please speak to the organisers.' }, 429)
  const made = await connectPair(c, me.ev, me.id, them, SCAN_NOTE)
  if (!made.already) {
    await H.audit(c, 'networking.scan', 'connection', made.id, { ev: me.ev, by: me.id, of: them }, { actor: 'attendee:' + me.id, kind: 'public' })
    await H.later(c, tellConnected(c, them, me, me.ev, 'scan'))
  }
  return c.json({ connected: true, already: made.already, person: { id: other.id, name: other.name, job_title: other.job_title, company: other.company, avatar_url: other.avatar_url, badge: other.badge } })
})

// ==================== HERE TODAY ====================
export function isEventDay(ev: any, day = H.istDate()): boolean {
  return ((H.eventDays() || {})[Number(ev)] || []).includes(day)
}
export function hereTodayClause(ev: any, col = 'id'): { sql: string; binds: any[] } {
  return { sql: ` AND ${col} IN (SELECT attendee_id FROM checkins WHERE event_id = ? AND day = ?)`, binds: [Number(ev) || 1, H.istDate()] }
}
async function hereToday(c: any, ev: number): Promise<Set<number>> {
  if (!isEventDay(ev)) return new Set()
  const rows = await all(c, 'SELECT attendee_id FROM checkins WHERE event_id = ? AND day = ? LIMIT 10000', ev, H.istDate()).catch(() => [] as any[])
  return new Set(rows.map((x: any) => Number(x.attendee_id)))
}

// ==================== HOSTED BUYERS ====================
export async function hostedBuyerIds(c: any, ev: any): Promise<number[]> {
  return Array.from(new Set((await setting(c, 'hosted_buyers:' + (Number(ev) || 1))).split(',').map(idOf).filter(Boolean)))
}
export async function hostedClause(c: any, ev: any, col = 'id'): Promise<string> {
  const ids = await hostedBuyerIds(c, ev)
  return ids.length ? ` AND ${col} IN (${ids.join(', ')})` : ' AND 0'
}
// Puts one attendee on an event's hosted buyer list, or takes them off. Also used by the
// "Approve as Hosted Buyer" button of Admin -> Inquiries (index.tsx).
export async function setHostedBuyer(c: any, ev: number, id: number, on = true): Promise<{ count: number; already: boolean }> {
  const ids = new Set(await hostedBuyerIds(c, ev))
  const already = ids.has(id)
  if (on) ids.add(id); else ids.delete(id)
  if (already !== on) await saveSetting(c, 'hosted_buyers:' + ev, Array.from(ids).join(','))
  return { count: ids.size, already }
}
r.get('/api/admin/net/hosted', async (c) => {
  const ev = idOf(c.req.query('ev')) || 1
  const ids = await hostedBuyerIds(c, ev)
  const rows = ids.length ? await all(c, `SELECT id, name, email, job_title, company, badge_type, payment_status FROM attendees WHERE id IN (${ids.join(', ')})`) : []
  return c.json({ event_id: ev, people: rows })
})
r.post('/api/admin/net/hosted', async (c) => {
  const b = await bodyOf(c)
  const ev = idOf(b.ev) || 1
  const who = String(b.who ?? '').trim()
  const row = /^\d+$/.test(who)
    ? await one(c, 'SELECT id, name, event_id FROM attendees WHERE id = ?', Number(who))
    : await one(c, 'SELECT id, name, event_id FROM attendees WHERE lower(trim(email)) = lower(?) AND event_id = ? ORDER BY id DESC LIMIT 1', who, ev)
  if (!row) return c.json({ error: 'Nobody registered for this event with that email or number. For an application, use "Approve as Hosted Buyer" in Inquiries; otherwise add them first (Attendees, Add Attendee, VIP Pass, then Complimentary).' }, 404)
  if ((Number(row.event_id) || 1) !== ev) return c.json({ error: 'That person is registered for another event.' }, 400)
  const { count } = await setHostedBuyer(c, ev, Number(row.id), b.on !== false)
  await H.audit(c, b.on === false ? 'networking.hosted_off' : 'networking.hosted_on', 'attendee', row.id, { ev })
  return c.json({ success: true, name: row.name, count })
})

// ==================== MEETING ZONE ====================
const ZONE_DEFAULTS: Record<number, { tables: number; where: string }> = {
  // Delhi 2027: the meeting room beside the VIP Lounge in Hall 2 (8 tables), from the floor plan the
  // organiser approved on 12 Dec 2026. Production also has it saved (app_settings meeting_zone:2).
  2: { tables: 8, where: 'Meeting Zone, beside the VIP Lounge, Hall 2' },
  3: { tables: 10, where: 'Meeting Zone, World Trade Center Mumbai' },
}
export const ZONE_RE = /^meeting zone\b/i
export async function zoneOf(c: any, ev: any): Promise<{ on: boolean; tables: number; where: string }> {
  const n = Number(ev) || 1
  let z = ZONE_DEFAULTS[n] || { tables: 0, where: 'Meeting Zone' }
  try { const v = JSON.parse((await setting(c, 'meeting_zone:' + n)) || 'null'); if (v && typeof v === 'object') z = { tables: Number(v.tables) || 0, where: line(v.where || z.where, 120) } } catch { /* the default */ }
  const tables = Math.max(0, Math.min(500, Math.floor(z.tables || 0)))
  return { on: tables > 0, tables, where: z.where || 'Meeting Zone' }
}
// An accepted meeting with no place of its own (or "Meeting Zone") gets the lowest table free
// for its whole time. A table it already holds is kept while it is still free (a meeting
// moved to another time is checked again). Returns the place written, or null.
export async function assignZoneTable(c: any, meetingId: any): Promise<string | null> {
  try {
    const m = await one(c, 'SELECT id, event_id, meeting_time, duration_minutes, location, status FROM meetings WHERE id = ?', meetingId)
    if (!m || m.status !== 'accepted') return null
    const loc = String(m.location || '').trim()
    if (loc && !ZONE_RE.test(loc)) return null
    const z = await zoneOf(c, m.event_id)
    if (!z.on) return null
    const day = String(m.meeting_time || '').replace(' ', 'T').slice(0, 10)
    const start = minuteOf(m.meeting_time), end = start + Math.max(5, parseInt(m.duration_minutes, 10) || 15)
    if (start < 0) return null
    const taken = new Set<number>()
    for (const o of await all(c, "SELECT meeting_time, duration_minutes, location FROM meetings WHERE event_id = ? AND status = 'accepted' AND id <> ? AND substr(replace(meeting_time, ' ', 'T'), 1, 10) = ? AND location LIKE 'Meeting Zone, Table %'", m.event_id, m.id, day)) {
      const s = minuteOf(o.meeting_time), e = s + Math.max(5, parseInt(o.duration_minutes, 10) || 15)
      const t = parseInt(String(o.location).replace(/^Meeting Zone, Table /, ''), 10)
      if (s >= 0 && start < e && s < end && t) taken.add(t)
    }
    const held = parseInt((loc.match(/^Meeting Zone, Table (\d+)$/) || [])[1] || '', 10)
    let place = ''
    if (held && held <= z.tables && !taken.has(held)) place = loc
    else { for (let t = 1; t <= z.tables; t++) if (!taken.has(t)) { place = 'Meeting Zone, Table ' + t; break } }
    if (!place) place = 'Meeting Zone (every table is taken at that time: ask at the Meeting Zone desk)'
    if (place !== loc) await run(c, "UPDATE meetings SET location = ? WHERE id = ? AND status = 'accepted'", place, m.id)
    return place
  } catch { return null }
}
r.get('/api/admin/net/zone', async (c) => c.json(await zoneOf(c, idOf(c.req.query('ev')) || 1)))
r.put('/api/admin/net/zone', async (c) => {
  const b = await bodyOf(c)
  const ev = idOf(b.ev) || 1
  const tables = Math.max(0, Math.min(500, parseInt(String(b.tables ?? ''), 10) || 0))
  const where = line(b.where, 120) || 'Meeting Zone'
  await saveSetting(c, 'meeting_zone:' + ev, JSON.stringify({ tables, where }))
  await H.audit(c, 'networking.zone', 'event', ev, { tables, where })
  return c.json(await zoneOf(c, ev))
})

// ==================== "USUALLY REPLIES WITHIN A DAY" ====================
// From what this person has had: connection and meeting requests made to them (answer times
// from 'networking.answered', recorded since 6 Dec 2026) and conversations others started
// with them (from the messages). Said only when it is good news and rests on at least three.
const median = (xs: number[]) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : null }
const hoursBetween = (a: any, b: any) => {
  const x = Date.parse(String(a || '').replace(' ', 'T') + (/[zZ]|[+-]\d\d:?\d\d$/.test(String(a || '')) ? '' : 'Z'))
  const y = Date.parse(String(b || '').replace(' ', 'T') + (/[zZ]|[+-]\d\d:?\d\d$/.test(String(b || '')) ? '' : 'Z'))
  return Number.isFinite(x) && Number.isFinite(y) && y >= x ? (y - x) / 3600000 : null
}
export async function replyHint(c: any, id: any): Promise<{ hint: string; received: number; answered: number; median_hours: number | null }> {
  const hours: number[] = []
  let received = 0, answered = 0
  const dayAgo = Date.now() - 86400000
  const old = (t: any) => { const ms = Date.parse(String(t || '').replace(' ', 'T') + 'Z'); return Number.isFinite(ms) && ms < dayAgo }
  try {
    const asks = [
      ...(await all(c, `SELECT cn.status, cn.created_at, (SELECT MIN(a.created_at) FROM admin_audit a WHERE a.entity = 'connection' AND a.entity_id = CAST(cn.id AS TEXT) AND a.action = 'networking.answered') AS answered_at
          FROM connections cn WHERE cn.to_attendee_id = ? AND COALESCE(cn.message, '') NOT IN (?, ?) ORDER BY cn.id DESC LIMIT 60`, id, MATCH_NOTE, SCAN_NOTE)),
      ...(await all(c, `SELECT m.status, m.created_at, (SELECT MIN(a.created_at) FROM admin_audit a WHERE a.entity = 'meeting' AND a.entity_id = CAST(m.id AS TEXT) AND a.action = 'networking.answered') AS answered_at
          FROM meetings m WHERE m.requestee_id = ? ORDER BY m.id DESC LIMIT 30`, id)),
    ]
    for (const a of asks) {
      if (a.status === 'accepted' || a.status === 'declined') {
        received++; answered++
        const h = a.answered_at ? hoursBetween(a.created_at, a.answered_at) : null
        if (h !== null) hours.push(h)
      } else if (a.status === 'pending' && old(a.created_at)) received++
    }
    const chats = await all(c, `SELECT f.first_in, (SELECT MIN(m2.created_at) FROM messages m2 WHERE m2.sender_id = ? AND m2.receiver_id = f.other AND m2.created_at >= f.first_in) AS first_out
        FROM (SELECT sender_id AS other, MIN(created_at) AS first_in FROM messages WHERE receiver_id = ? GROUP BY sender_id) f
       WHERE NOT EXISTS (SELECT 1 FROM messages m0 WHERE m0.sender_id = ? AND m0.receiver_id = f.other AND m0.created_at < f.first_in)
       ORDER BY f.first_in DESC LIMIT 40`, id, id, id)
    for (const t of chats) {
      if (t.first_out) { received++; answered++; const h = hoursBetween(t.first_in, t.first_out); if (h !== null) hours.push(h) }
      else if (old(t.first_in)) received++
    }
  } catch { /* no hint */ }
  const med = hours.length >= 2 ? median(hours) : null
  const rate = received ? answered / received : 0
  let hint = ''
  if (received >= 3) {
    if (med !== null && rate >= 0.7 && med <= 4) hint = 'Usually replies within a few hours'
    else if (med !== null && rate >= 0.6 && med <= 24) hint = 'Usually replies within a day'
    else if (med === null && rate >= 0.8) hint = 'Answers most requests'
  }
  return { hint, received, answered, median_hours: med === null ? null : Math.round(med * 10) / 10 }
}

// ==================== WHAT THE APP NEEDS ====================
r.get('/api/net/me', async (c) => {
  c.header('Cache-Control', 'no-store')
  const me = await whoAmI(c); if (!me) return signInAgain(c)
  const have = await tables(c)
  const interested = have.has('net_interest') ? (await all(c, 'SELECT to_id FROM net_interest WHERE from_id = ? ORDER BY id DESC LIMIT 1000', me.id)).map((x: any) => Number(x.to_id)) : []
  // People who tapped Interested on me and are still waiting for me to tap back. Never who.
  const likedMe = have.has('net_interest') ? Number((await one(c, `SELECT COUNT(*) AS n FROM net_interest i WHERE i.to_id = ? AND i.event_id = ?
      AND NOT EXISTS (SELECT 1 FROM net_interest j WHERE j.from_id = ? AND j.to_id = i.from_id)${have.has('net_blocks') ? ' AND i.from_id NOT IN (SELECT blocked_id FROM net_blocks WHERE blocker_id = ?)' : ''}`,
    ...(have.has('net_blocks') ? [me.id, me.ev, me.id, me.id] : [me.id, me.ev, me.id])))?.n || 0) : 0
  const blocked = have.has('net_blocks') ? (await all(c, 'SELECT blocked_id FROM net_blocks WHERE blocker_id = ? LIMIT 1000', me.id)).map((x: any) => Number(x.blocked_id)) : []
  const hosted = await hostedBuyerIds(c, me.ev)
  return c.json({
    ready: have.size === 3, event_id: me.ev, interested, liked_me: likedMe, blocked,
    zone: await zoneOf(c, me.ev), hosted, hosted_count: hosted.length, i_am_hosted: hosted.includes(me.id),
    event_day: isEventDay(me.ev), reasons: REPORT_REASONS,
  })
})
r.get('/api/net/about/:id', async (c) => {
  c.header('Cache-Control', 'no-store')
  const me = await whoAmI(c); if (!me) return signInAgain(c)
  const them = idOf(c.req.param('id'))
  const row = them ? await one(c, 'SELECT id, event_id FROM attendees WHERE id = ?', them) : null
  if (!row || (Number(row.event_id) || 1) !== me.ev) return c.json({ error: 'Not found.' }, 404)
  const have = await tables(c)
  const here = isEventDay(me.ev) ? !!(await one(c, 'SELECT 1 AS x FROM checkins WHERE attendee_id = ? AND day = ?', them, H.istDate()).catch(() => null)) : false
  return c.json({
    id: them,
    reply: (await replyHint(c, them)).hint,
    here_today: here,
    hosted_buyer: (await hostedBuyerIds(c, me.ev)).includes(them),
    interested: have.has('net_interest') ? !!(await one(c, 'SELECT 1 AS x FROM net_interest WHERE from_id = ? AND to_id = ?', me.id, them)) : false,
    blocked: have.has('net_blocks') ? !!(await one(c, 'SELECT 1 AS x FROM net_blocks WHERE blocker_id = ? AND blocked_id = ?', me.id, them)) : false,
  })
})
r.get('/api/net/here-today', async (c) => {
  c.header('Cache-Control', 'no-store')
  const me = await whoAmI(c); if (!me) return signInAgain(c)
  return c.json({ day: H.istDate(), event_day: isEventDay(me.ev), ids: Array.from(await hereToday(c, me.ev)) })
})

// ==================== FIND PEOPLE FOR ME ====================
const CONCIERGE_PER_DAY = 20
const CONCIERGE_MODELS = ['@cf/meta/llama-3.3-70b-instruct-fp8-fast', '@cf/meta/llama-3.1-8b-instruct']
const GOAL_WORDS: Record<string, string> = {
  selling: 'Selling', buying: 'Wants to buy', raising: 'Raising money', investing: 'Investing', hiring: 'Hiring',
  jobseeking: 'Looking for a job', partner: 'Looking for partners', networking: 'Networking', learning: 'Learning',
}
const STOP = new Set(('a an and are at be by can for from have i i\'m im in into is it like looking me meet meeting more my of on or our people person please some someone that the their them they this to us want wants we who with work working would you event events find help need talk know get connect connecting').split(' '))
type Ask = { goals: string[]; industries: string[]; roles: string[]; keywords: string[]; city: string }
const clean = (v: unknown, n = 6): string[] => (Array.isArray(v) ? v : typeof v === 'string' ? [v] : [])
  .map((x) => String(x ?? '').toLowerCase().replace(/[%_"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40)).filter((x) => x.length >= 2).slice(0, n)
function tidyAsk(v: any): Ask {
  return {
    goals: clean(v?.goals, 4).filter((g) => (H.goals || []).includes(g)),
    industries: clean(v?.industries), roles: clean(v?.roles), keywords: clean(v?.keywords, 8),
    city: clean(v?.city, 1)[0] || '',
  }
}
// Without the model, a fair guess from the words themselves.
export function guessAsk(q: string): Ask {
  const t = ' ' + q.toLowerCase().replace(/[^a-z0-9+ ]+/g, ' ') + ' '
  const goals: string[] = []
  if (/ (buyers?|customers?|clients?|procurement|purchase) /.test(t)) goals.push('buying')
  if (/ (vendors?|suppliers?|providers?|sellers?|solutions?|products?) /.test(t)) goals.push('selling')
  if (/ (investors?|vcs?|venture|angels?|funds?) /.test(t)) goals.push('investing')
  if (/ (startups?|founders?) .*(raising|funding)| raising /.test(t)) goals.push('raising')
  if (/ (partners?|partnerships?|collaborat\w*) /.test(t)) goals.push('partner')
  const ROLE = /^(cio|cto|ceo|cfo|coo|cxo|cdo|ciso|chro|cmo|founder|cofounder|director|head|vp|president|professor|dean|minister|secretary|officer|manager|engineer|scientist|architect|consultant|partner)s?$/
  const words = t.trim().split(/\s+/).filter(Boolean)
  const roles = words.filter((w) => ROLE.test(w)).map((w) => w.replace(/s$/, ''))
  const keywords = words.filter((w) => w.length >= 3 && !STOP.has(w) && !ROLE.test(w) && !/^(buyers?|customers?|clients?|vendors?|suppliers?|providers?|sellers?|investors?|startups?|founders?|partners?)$/.test(w))
  return tidyAsk({ goals, roles, keywords, industries: [], city: '' })
}
async function understand(c: any, q: string): Promise<Ask & { ai: boolean }> {
  if (c.env?.AI) {
    const system = 'You turn one conference attendee\'s request into filters for searching the event\'s attendee directory. Reply with one JSON object and nothing else, shaped {"goals":[],"industries":[],"roles":[],"keywords":[],"city":""}. '
      + 'goals: why the PEOPLE THEY WANT TO MEET are at the event, only words from this list: selling (they sell a product or service), buying (they want to buy), raising (a startup raising money), investing (an investor), hiring (they are hiring), jobseeking (looking for a job), partner (looking for partners), networking, learning. '
      + 'industries: sectors in plain words, for example banking, healthcare, government, manufacturing, education, retail. roles: job titles or levels, for example cio, cto, founder, head of data. keywords: technologies or topics, for example computer vision, fraud detection, ai agents. city: a city only if one is named. '
      + 'Short lowercase words. Leave a list empty when the request says nothing about it. Never invent names of people or companies.'
    for (const model of CONCIERGE_MODELS) {
      try {
        const out: any = await Promise.race([
          c.env.AI.run(model, { messages: [{ role: 'system', content: system }, { role: 'user', content: q }], max_tokens: 250, temperature: 0 }),
          new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 12000)),
        ])
        const raw = out?.response ?? out?.result?.response ?? null
        const obj = raw && typeof raw === 'object' ? raw : JSON.parse((String(raw || '').match(/\{[\s\S]*\}/) || ['null'])[0])
        if (obj && typeof obj === 'object') {
          const a = tidyAsk(obj)
          if (a.goals.length + a.industries.length + a.roles.length + a.keywords.length + (a.city ? 1 : 0) > 0) return { ...a, ai: true }
        }
      } catch { /* the next model, then the guess */ }
    }
  }
  return { ...guessAsk(q), ai: false }
}
r.post('/api/net/concierge', async (c) => {
  const me = await whoAmI(c); if (!me) return signInAgain(c)
  const shut = await summitShut(c, me); if (shut) return c.json({ error: shut, code: 'no_app' }, 403)
  const b = await bodyOf(c)
  const q = line(b.q, 300)
  if (q.length < 4) return c.json({ error: 'Tell us in a few words who you would like to meet.' }, 400)
  const used = Number((await one(c, "SELECT COUNT(*) AS n FROM admin_audit WHERE action = 'networking.concierge' AND entity = 'attendee' AND entity_id = ? AND created_at > datetime('now', '-1 day')", String(me.id)).catch(() => null))?.n || 0)
  if (used >= CONCIERGE_PER_DAY) return c.json({ error: 'That is ' + CONCIERGE_PER_DAY + ' searches today. Try the directory\u2019s filters, or come back tomorrow.' }, 429)
  const ask = await understand(c, q)
  const ors: string[] = [], binds: any[] = []
  // instr, not LIKE: D1 refuses a LIKE pattern over 50 bytes (about 16 letters of Hindi).
  const like = (col: string, v: string) => { ors.push(`instr(lower(${col}), lower(?)) > 0`); binds.push(v) }
  ask.goals.forEach((g) => like('networking_goals', g))
  ask.industries.forEach((v) => like('industry', v))
  ask.roles.forEach((v) => like('job_title', v))
  ask.keywords.forEach((v) => { like('interests', v); like('job_title', v); like('company', v); like('bio', v) })
  if (ask.city) like('city', ask.city)
  const understood = { goals: ask.goals.map((g) => GOAL_WORDS[g] || g), industries: ask.industries, roles: ask.roles, keywords: ask.keywords, city: ask.city }
  await H.audit(c, 'networking.concierge', 'attendee', me.id, { ev: me.ev, ai: ask.ai, filters: ors.length }, { actor: 'attendee:' + me.id, kind: 'public' })
  if (!ors.length) return c.json({ ai: ask.ai, understood, people: [] })
  const bc = await netBlockClause(c, me.id)
  const summit = H.appSql(me.ev, 'attendees') ? ' AND ' + H.appSql(me.ev, 'attendees') : ''
  const rows = await all(c, `SELECT ${H.publicCols} FROM attendees WHERE event_id = ?${await H.mainEventClause(c)}${summit}${bc.sql} AND id <> ? AND (${ors.join(' OR ')}) LIMIT 300`,
    me.ev, ...bc.binds, me.id, ...binds)
  const hosted = new Set(await hostedBuyerIds(c, me.ev))
  const here = await hereToday(c, me.ev)
  const has = (v: any, w: string) => String(v || '').toLowerCase().includes(w)
  const scored = rows.map((p: any) => {
    let s = 0
    const why: string[] = []
    for (const g of ask.goals) if (has(p.networking_goals, g)) { s += 30; why.push(GOAL_WORDS[g] || g) }
    for (const v of ask.roles) if (has(p.job_title, v)) { s += 25; if (!why.includes(p.job_title)) why.push(String(p.job_title)) }
    for (const v of ask.industries) if (has(p.industry, v)) { s += 15; if (!why.includes(p.industry)) why.push(String(p.industry)) }
    for (const v of ask.keywords) {
      if (has(p.interests, v)) { s += 12; why.push(v) } else if (has(p.job_title, v) || has(p.company, v) || has(p.bio, v)) s += 6
    }
    if (ask.city && has(p.city, ask.city)) { s += 5; why.push(String(p.city)) }
    if (hosted.has(Number(p.id))) { s += ask.goals.includes('buying') ? 12 : 4; why.unshift('Hosted Buyer') }
    if (here.has(Number(p.id))) { s += 5; why.push('Here today') }
    if (p.avatar_url) s += 2
    return { p, s, why: Array.from(new Set(why)).slice(0, 3).join(' \u00b7 ') }
  }).filter((x: any) => x.s > 0).sort((a: any, b: any) => b.s - a.s)
  const v = await H.viewer(c)
  if (!v.full) {
    const few = scored.slice(0, 8)
    return c.json({ ai: ask.ai, understood, limited: true, people: await Promise.all(few.map(async (x: any) => ({ ...H.teaser(x.p), why: x.why, view_token: await H.viewToken(c, me.id, x.p.id) }))) })
  }
  return c.json({ ai: ask.ai, understood, people: scored.slice(0, 12).map((x: any) => ({ ...x.p, why: x.why })) })
})

// ==================== YOUR CONTACTS, AND THE EMAIL AFTER THE EVENT ====================
// Never an email address or a mobile number: the app promises "Your email address is never
// shared". Name, designation, organisation, city, LinkedIn and website, as the profile shows.
async function contactsOf(c: any, me: number, limit = 500): Promise<any[]> {
  const rows = await all(c, `SELECT a.id, a.name, a.job_title, a.company, a.city, a.linkedin_url, a.website_url, x.how, x.at FROM (
      SELECT CASE WHEN from_attendee_id = ? THEN to_attendee_id ELSE from_attendee_id END AS other, 'Connected in the app' AS how, created_at AS at
        FROM connections WHERE status = 'accepted' AND (from_attendee_id = ? OR to_attendee_id = ?)
      UNION ALL
      SELECT CASE WHEN requester_id = ? THEN requestee_id ELSE requester_id END, 'Met at the event', meeting_time
        FROM meetings WHERE status = 'accepted' AND (requester_id = ? OR requestee_id = ?)
    ) x JOIN attendees a ON a.id = x.other ORDER BY x.at DESC LIMIT ?`, me, me, me, me, me, me, limit * 2)
  const blocked = await netBlockedSet(c, me)
  const out = new Map<number, any>()
  for (const x of rows) {
    const id = Number(x.id)
    if (blocked.has(id) || id === me) continue
    const was = out.get(id)
    if (!was) out.set(id, x)
    else if (x.how === 'Met at the event') was.how = 'Met at the event'
  }
  return Array.from(out.values()).slice(0, limit)
}
const csvCell = (v: unknown) => { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s }
const vcf = (v: unknown) => String(v ?? '').replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1')
const safeLink = (v: unknown) => { const s = String(v ?? '').trim(); return /^https?:\/\/[^\s"<>]+$/i.test(s) ? s : '' }
r.get('/api/net/contacts', async (c) => {
  c.header('Cache-Control', 'no-store')
  const me = await whoAmI(c); if (!me) return signInAgain(c)
  const list = await contactsOf(c, me.id)
  const ev = H.eventName(me.ev)
  const format = String(c.req.query('format') || 'json')
  if (format === 'csv') {
    const lines = [['Name', 'Designation', 'Organisation', 'City', 'LinkedIn', 'Website', 'How you met'].join(',')]
    for (const x of list) lines.push([x.name, x.job_title, x.company, x.city, safeLink(x.linkedin_url), safeLink(x.website_url), x.how + ', ' + ev].map(csvCell).join(','))
    await H.audit(c, 'networking.contacts', 'attendee', me.id, { n: list.length, format }, { actor: 'attendee:' + me.id, kind: 'public' })
    return new Response('\ufeff' + lines.join('\r\n'), { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="my-contacts.csv"', 'Cache-Control': 'no-store' } })
  }
  if (format === 'vcf') {
    const cards = list.map((x) => ['BEGIN:VCARD', 'VERSION:3.0', 'FN:' + vcf(x.name), 'N:' + vcf(x.name) + ';;;;', x.company ? 'ORG:' + vcf(x.company) : '', x.job_title ? 'TITLE:' + vcf(x.job_title) : '',
      safeLink(x.linkedin_url) ? 'URL:' + safeLink(x.linkedin_url) : (safeLink(x.website_url) ? 'URL:' + safeLink(x.website_url) : ''), 'NOTE:' + vcf(x.how + ', ' + ev), 'END:VCARD'].filter(Boolean).join('\r\n'))
    await H.audit(c, 'networking.contacts', 'attendee', me.id, { n: list.length, format }, { actor: 'attendee:' + me.id, kind: 'public' })
    return new Response(cards.join('\r\n') + '\r\n', { headers: { 'Content-Type': 'text/vcard; charset=utf-8', 'Content-Disposition': 'attachment; filename="my-contacts.vcf"', 'Cache-Control': 'no-store' } })
  }
  return c.json({ event: ev, contacts: list.map((x) => ({ id: x.id, name: x.name, job_title: x.job_title, company: x.company, city: x.city, linkedin_url: safeLink(x.linkedin_url), how: x.how })) })
})

// The day after an event, and for a week after it: everyone who connected with or met
// someone gets one email naming them, with the way to keep in touch. From the minute clock;
// once a person an event (the claim is app_settings 'net_followup:<event>:<id>').
const FOLLOWUP_PER_TICK = 30
const FOLLOWUP_SHOWN = 12
export async function autoNetFollowups(c: any): Promise<any> {
  const today = H.istDate()
  const weekAgo = new Date(Date.parse(today + 'T00:00:00Z') - 7 * 86400000).toISOString().slice(0, 10)
  const evs = Object.entries(H.eventDays() || {}).filter(([, d]) => d.length && d[d.length - 1] < today && d[d.length - 1] >= weekAgo).map(([e]) => Number(e))
  if (!evs.length) return { sent: 0, events: [] }
  const unsub = (await H.hasColumn(c, 'unsubscribed_at')) ? ' AND p.unsubscribed_at IS NULL' : ''
  let sent = 0
  for (const ev of evs) {
    const people = await all(c, `SELECT p.id, p.name, p.email FROM attendees p WHERE p.event_id = ?${unsub}
        AND (EXISTS (SELECT 1 FROM connections cn WHERE cn.status = 'accepted' AND (cn.from_attendee_id = p.id OR cn.to_attendee_id = p.id))
          OR EXISTS (SELECT 1 FROM meetings m WHERE m.status = 'accepted' AND (m.requester_id = p.id OR m.requestee_id = p.id)))
        AND NOT EXISTS (SELECT 1 FROM app_settings s WHERE s.key = 'net_followup:' || ? || ':' || p.id)
      ORDER BY p.id LIMIT ?`, ev, ev, FOLLOWUP_PER_TICK - sent)
    for (const p of people) {
      if (sent >= FOLLOWUP_PER_TICK) break
      const claim = await run(c, "INSERT OR IGNORE INTO app_settings (key, value, updated_at) VALUES (?, ?, datetime('now'))", 'net_followup:' + ev + ':' + p.id, new Date().toISOString())
      if (changes(claim) !== 1) continue
      const list = await contactsOf(c, Number(p.id), 200)
      if (!list.length || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(p.email || '').trim())) continue
      const rows = list.slice(0, FOLLOWUP_SHOWN).map((x) => {
        const at = [x.job_title, x.company].filter(Boolean).map(H.esc).join(', ')
        const li = safeLink(x.linkedin_url)
        return `<tr><td style="padding:10px 14px;border-top:1px solid #ECEEF4;"><div style="font-size:14px;font-weight:bold;color:#1E2140;">${H.esc(x.name)}</div>` +
          (at ? `<div style="font-size:12.5px;color:#666;margin-top:2px;">${at}</div>` : '') +
          `<div style="font-size:12px;color:#888;margin-top:4px;">${H.esc(x.how)}${li ? ` &middot; <a href="${H.esc(li)}" style="color:#C84F00;">LinkedIn</a>` : ''}</div></td></tr>`
      }).join('')
      const more = list.length - Math.min(list.length, FOLLOWUP_SHOWN)
      const html = H.mailHTML({
        title: 'The people you met',
        greeting: H.firstName(p.name),
        lead: (list.length === 1 ? 'You made one connection' : 'You made ' + list.length + ' connections') + ' at ' + H.esc(H.eventName(ev)) + '. The week after an event is when a conversation turns into business, so here they are in one place. Your messages in the app stay open, and you can download them all as contacts for your phone.',
        detail: `<table style="width:100%;border-collapse:collapse;background:#F8F9FB;border-radius:10px;">${rows}</table>` + (more > 0 ? `<p style="margin:10px 0 0;font-size:13px;color:#666;">And ${more} more in the app.</p>` : ''),
        cta: 'Message them, or download my contacts',
        ctaUrl: await H.appUrl(c, '#inbox', ev),
        ev,
      })
      await H.mail(c, String(p.email).trim(), 'The people you met at ' + H.eventName(ev), html)
      await H.audit(c, 'networking.followup', 'attendee', p.id, { ev, contacts: list.length }, { actor: 'automatic', kind: 'system' })
      sent++
    }
  }
  return { sent, events: evs }
}

// ==================== ADMIN: THE NUMBERS FOR THIS PART ====================
r.get('/api/admin/net/summary', async (c) => {
  const ev = idOf(c.req.query('ev')) || 1
  const have = await tables(c)
  const n = async (sql: string, ...b: any[]) => Number((await one(c, sql, ...b).catch(() => null))?.n || 0)
  const audits = async (action: string) => n("SELECT COUNT(*) AS n FROM admin_audit WHERE action = ? AND json_valid(detail) AND json_extract(detail, '$.ev') = ?", action, ev)
  return c.json({
    event_id: ev, ready: have.size === 3, migration: 'npx wrangler d1 execute bharatai-production --remote --file=./migrations/0072_networking_plus.sql',
    interested: have.has('net_interest') ? await n('SELECT COUNT(*) AS n FROM net_interest WHERE event_id = ?', ev) : 0,
    matches: await audits('networking.match'),
    scans: await audits('networking.scan'),
    concierge: await audits('networking.concierge'),
    blocks: await audits('networking.block'),
    reports_open: have.has('net_reports') ? await n("SELECT COUNT(*) AS n FROM net_reports WHERE event_id = ? AND status = 'open'", ev) : 0,
    withdrawn: await n("SELECT COUNT(*) AS n FROM connections WHERE event_id = ? AND status = 'withdrawn'", ev),
    zone: await zoneOf(c, ev),
    zone_tables_given: await n("SELECT COUNT(*) AS n FROM meetings WHERE event_id = ? AND status = 'accepted' AND location LIKE 'Meeting Zone, Table %'", ev),
    hosted: (await hostedBuyerIds(c, ev)).length,
    followups: await n("SELECT COUNT(*) AS n FROM admin_audit WHERE action = 'networking.followup' AND json_valid(detail) AND json_extract(detail, '$.ev') = ?", ev),
  })
})

export default r
