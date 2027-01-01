// WhatsApp for a team (24 Dec 2026). The parts of Admin -> WhatsApp that are not sending:
// who looks after a chat, notes, labels, done or not, the files people send us, the
// welcome / away / keyword answers, a send set for later, trying again by itself, and the
// answer-time report. Tables: migration 0079. whatsapp.ts calls in here; this file never
// imports it, so the helpers it needs are handed over by deskSetup().
//
// Without migration 0079 every part here does nothing and the rest works as before.

export type DeskDeps = {
  one: (c: any, sql: string, ...args: any[]) => Promise<any>
  all: (c: any, sql: string, ...args: any[]) => Promise<any[]>
  run: (c: any, sql: string, ...args: any[]) => Promise<any>
  changed: (r: any) => number
}
let d: DeskDeps
export function deskSetup(deps: DeskDeps) { d = deps }

export const DESK_MIGRATION = 'npx wrangler d1 execute bharatai-production --remote --file=./migrations/0079_whatsapp_inbox.sql'
let tables = false
export async function deskReady(c: any): Promise<boolean> {
  if (tables) return true
  try {
    await Promise.all(['wa_chats', 'wa_notes', 'wa_media', 'wa_schedules', 'wa_retries'].map(t => d.one(c, `SELECT 1 FROM ${t} LIMIT 1`)))
    tables = true
  } catch { tables = false }
  return tables
}
const line = (v: unknown, max: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max)
const digits = (v: unknown) => String(v ?? '').replace(/\D/g, '')

// ---------- labels ----------
export const LABELS_MAX = 8
export function cleanLabels(raw: unknown): string[] {
  const out: string[] = []
  for (const x of Array.isArray(raw) ? raw : []) {
    const v = line(x, 24)
    if (v && !out.some(o => o.toLowerCase() === v.toLowerCase())) out.push(v)
    if (out.length >= LABELS_MAX) break
  }
  return out
}
export function readLabels(v: unknown): string[] { try { return cleanLabels(JSON.parse(String(v || '[]'))) } catch { return [] } }

// ---------- who the team is ----------
export async function deskTeam(c: any): Promise<string[]> {
  try { return (await d.all(c, 'SELECT name FROM staff WHERE active = 1 ORDER BY name')).map(r => line(r.name, 60)).filter(Boolean) } catch { return [] }
}

// ---------- one chat ----------
export async function deskChats(c: any, numbers: string[]): Promise<Map<string, any>> {
  const out = new Map<string, any>()
  if (!(await deskReady(c))) return out
  for (let i = 0; i < numbers.length; i += 90) {
    const part = numbers.slice(i, i + 90)
    if (!part.length) break
    for (const r of await d.all(c, `SELECT * FROM wa_chats WHERE wa_number IN (${part.map(() => '?').join(',')})`, ...part)) out.set(String(r.wa_number), r)
  }
  return out
}
export function chatShape(r: any) {
  let ad: any = null
  try { ad = r?.ad ? JSON.parse(r.ad) : null } catch { ad = null }
  return { assigned_to: String(r?.assigned_to || ''), closed: String(r?.state || 'open') === 'closed', labels: readLabels(r?.labels), ad }
}
export async function deskNotes(c: any, n: string): Promise<any[]> {
  if (!(await deskReady(c))) return []
  return (await d.all(c, 'SELECT id, body, created_by, created_at FROM wa_notes WHERE wa_number = ? ORDER BY id DESC LIMIT 50', n))
    .map(r => ({ id: Number(r.id), text: String(r.body), by: String(r.created_by || ''), at: r.created_at }))
}
// ---------- Bharti said that a person will reply ----------
// Her message carries "person":1 (routes/whatsapp.ts writes it). Before 26 Dec 2026 it carried
// only the words. Marking the chat Done sets "person":0: the promise is dealt with.
// instr, not LIKE: D1 refuses a LIKE pattern over 50 bytes, and the whole list with it.
const promiseSql = (m: string) => `${m}.direction = 'out' AND ${m}.created_by = 'bharti' AND (instr(${m}.payload, '"person":1') > 0
  OR (instr(${m}.payload, 'Someone from our team will also reply to you here.') > 0 AND instr(${m}.payload, '"person":') = 0))`
// 1 while nobody on the team has written to number `n` (a column) since. Bharti, the automatic
// answers, a chat flow, a send to many people and a message that did not go do not count.
export const owedSql = (n: string) => `EXISTS (SELECT 1 FROM wa_messages b WHERE b.wa_number = ${n} AND b.test = 0 AND ${promiseSql('b')}
  AND NOT EXISTS (SELECT 1 FROM wa_messages t WHERE t.wa_number = b.wa_number AND t.id > b.id AND t.direction = 'out' AND t.test = 0 AND t.batch_id IS NULL
    AND COALESCE(t.created_by, '') NOT IN ('automatic', 'bharti', 'chat flow') AND t.status IN ('queued', 'sending', 'sent', 'delivered', 'read')))`
export type ChatChange = { assigned_to?: string; closed?: boolean; labels?: string[] }
export function chatChange(b: any): ChatChange {
  const out: ChatChange = {}
  if (typeof b?.assigned_to === 'string') out.assigned_to = line(b.assigned_to, 60)
  if (typeof b?.closed === 'boolean') out.closed = b.closed
  if (Array.isArray(b?.labels)) out.labels = cleanLabels(b.labels)
  return out
}
export async function saveChat(c: any, n: string, ch: ChatChange, by: string) {
  await d.run(c, 'INSERT OR IGNORE INTO wa_chats (wa_number) VALUES (?)', n)
  const sets: string[] = [], args: any[] = []
  if (ch.assigned_to !== undefined) { sets.push('assigned_to = ?'); args.push(ch.assigned_to) }
  if (ch.closed !== undefined) { sets.push('state = ?'); args.push(ch.closed ? 'closed' : 'open') }
  if (ch.labels !== undefined) { sets.push('labels = ?'); args.push(JSON.stringify(ch.labels)) }
  if (!sets.length) return
  await d.run(c, `UPDATE wa_chats SET ${sets.join(', ')}, updated_by = ?, updated_at = datetime('now') WHERE wa_number = ?`, ...args, by, n)
  if (ch.closed) await d.run(c, `UPDATE wa_messages SET payload = json_set(payload, '$.person', 0) WHERE wa_number = ? AND ${promiseSql('wa_messages')}`, n).catch(() => null)
}

// ---------- what someone sent us ----------
// Words for a message that is not text: a caption, a place, a contact card.
export function inboundWords(m: any): string {
  const t = String(m?.type || '')
  if (['image', 'video', 'document'].includes(t)) return String(m[t]?.caption || '').slice(0, 4000)
  if (t === 'location') {
    const l = m.location || {}, la = Number(l.latitude), lo = Number(l.longitude)
    const where = [line(l.name, 120), line(l.address, 200)].filter(Boolean).join(', ')
    return ['Location: ' + (where || 'a pin'), Number.isFinite(la) && Number.isFinite(lo) ? `https://maps.google.com/?q=${la},${lo}` : ''].filter(Boolean).join('\n')
  }
  if (t === 'contacts') return 'Contact card: ' + (m.contacts || []).slice(0, 5).map((x: any) => [line(x?.name?.formatted_name, 80), line(x?.phones?.[0]?.phone, 30)].filter(Boolean).join(' ')).join(', ')
  return ''
}
export const MEDIA_TYPES = ['image', 'video', 'audio', 'document', 'sticker']
export const MEDIA_MAX = 20 * 1024 * 1024
const MEDIA_TRIES = 4
export function inboundMedia(m: any): { id: string; mime: string; filename: string } | null {
  const t = String(m?.type || '')
  if (!MEDIA_TYPES.includes(t)) return null
  const x = m[t] || {}, id = String(x.id || '')
  if (!/^[A-Za-z0-9_-]{3,120}$/.test(id)) return null
  return { id, mime: String(x.mime_type || '').split(';')[0].trim().toLowerCase().slice(0, 100), filename: line(x.filename, 120) }
}
// The person came from a Facebook or Instagram ad ("click to WhatsApp"): Meta says which.
export function inboundAd(m: any): any {
  const r = m?.referral
  if (!r || typeof r !== 'object') return null
  const url = String(r.source_url || '')
  return { id: line(r.source_id, 60), type: line(r.source_type, 20), title: line(r.headline || r.body, 120), url: /^https:\/\//.test(url) ? url.slice(0, 400) : '' }
}
// Called once per new message. Opens a finished chat again and notes the ad and the file.
export async function deskInbound(c: any, m: any, from: string, messageId: number): Promise<{ media: boolean }> {
  if (!(await deskReady(c))) return { media: false }
  const ad = inboundAd(m)
  if (ad) {
    await d.run(c, `INSERT INTO wa_chats (wa_number, ad, updated_at) VALUES (?, ?, datetime('now'))
       ON CONFLICT(wa_number) DO UPDATE SET state = 'open', ad = excluded.ad, updated_at = excluded.updated_at`, from, JSON.stringify(ad))
  } else await d.run(c, "UPDATE wa_chats SET state = 'open', updated_at = datetime('now') WHERE wa_number = ? AND state = 'closed'", from)
  const f = inboundMedia(m)
  if (!f || !messageId) return { media: false }
  await d.run(c, 'INSERT OR IGNORE INTO wa_media (message_id, media_id, mime, filename) VALUES (?, ?, ?, ?)', messageId, f.id, f.mime, f.filename)
  return { media: true }
}

// ---------- fetching the files ----------
// Meta gives an address that lives five minutes; the file is asked for with our key and
// kept in our own store. The key only ever goes to Meta's own hosts.
export const META_FILE_HOST = /^https:\/\/([a-z0-9-]+\.)*(fbsbx\.com|facebook\.com|fbcdn\.net|whatsapp\.net)\//i
type FileCfg = { token: string }
export async function fetchMedia(c: any, cfg: FileCfg, graph: (path: string) => Promise<{ ok: boolean; json: any }>, o: { messageId?: number; limit?: number } = {}): Promise<number> {
  if (!c.env.UPLOADS || !cfg.token || !(await deskReady(c))) return 0
  const rows = o.messageId ? await d.all(c, "SELECT * FROM wa_media WHERE message_id = ? AND state = 'waiting'", o.messageId)
    : await d.all(c, "SELECT * FROM wa_media WHERE state = 'waiting' AND (tries = 0 OR updated_at < datetime('now', '-5 minutes')) ORDER BY message_id DESC LIMIT ?", o.limit || 4)
  let saved = 0
  for (const r of rows) {
    // Taken by this caller only: the webhook and the clock can both be looking.
    if (d.changed(await d.run(c, "UPDATE wa_media SET tries = tries + 1, updated_at = datetime('now') WHERE message_id = ? AND state = 'waiting' AND tries = ?", r.message_id, r.tries)) !== 1) continue
    let done = false, never = false
    try {
      const info = await graph(String(r.media_id))
      const url = String(info.json?.url || ''), size = Number(info.json?.file_size || 0)
      if (size > MEDIA_MAX) never = true
      else if (info.ok && META_FILE_HOST.test(url)) {
        const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 25000)
        try {
          const res = await fetch(url, { headers: { Authorization: 'Bearer ' + cfg.token, 'User-Agent': 'bharatai-desk/1.0' }, signal: ctl.signal })
          const buf = res.ok ? await res.arrayBuffer() : null
          if (buf && buf.byteLength > MEDIA_MAX) never = true
          else if (buf && buf.byteLength > 0) {
            const key = 'whatsapp-in/' + Array.from(crypto.getRandomValues(new Uint8Array(20))).map(x => x.toString(16).padStart(2, '0')).join('')
            const mime = String(r.mime || info.json?.mime_type || 'application/octet-stream').split(';')[0].trim().toLowerCase()
            await c.env.UPLOADS.put(key, buf, { httpMetadata: { contentType: mime } })
            await d.run(c, "UPDATE wa_media SET state = 'saved', r2_key = ?, mime = ?, bytes = ?, updated_at = datetime('now') WHERE message_id = ?", key, mime, buf.byteLength, r.message_id)
            done = true; saved++
          }
        } finally { clearTimeout(timer) }
      }
    } catch { done = false }
    if (!done && (never || Number(r.tries) + 1 >= MEDIA_TRIES)) await d.run(c, "UPDATE wa_media SET state = 'failed', updated_at = datetime('now') WHERE message_id = ?", r.message_id)
  }
  return saved
}
export async function mediaFor(c: any, ids: number[]): Promise<Map<number, any>> {
  const out = new Map<number, any>()
  if (!ids.length || !(await deskReady(c))) return out
  for (const r of await d.all(c, `SELECT * FROM wa_media WHERE message_id IN (${ids.slice(0, 90).map(() => '?').join(',')})`, ...ids.slice(0, 90)))
    out.set(Number(r.message_id), { id: Number(r.message_id), mime: String(r.mime || ''), name: String(r.filename || ''), bytes: Number(r.bytes || 0), state: String(r.state) })
  return out
}
// Shown in the page only when it is a plain picture, sound, video or PDF; anything else is
// a download, so a file someone sent can never run as a page of this site.
export const SAFE_VIEW = /^(image\/(jpeg|png|webp)|audio\/(ogg|mpeg|mp4|aac|amr)|video\/(mp4|3gpp)|application\/pdf)$/
export async function mediaResponse(c: any, id: number): Promise<Response | null> {
  if (!(await deskReady(c)) || !c.env.UPLOADS) return null
  const r = await d.one(c, "SELECT * FROM wa_media WHERE message_id = ? AND state = 'saved'", id)
  const obj = r?.r2_key ? await c.env.UPLOADS.get(String(r.r2_key)) : null
  if (!obj) return null
  const mime = String(r.mime || ''), safe = SAFE_VIEW.test(mime)
  const name = String(r.filename || 'whatsapp-file-' + id).replace(/[^\w. -]+/g, '_').slice(0, 100)
  return new Response(obj.body, { headers: { 'Content-Type': safe ? mime : 'application/octet-stream', 'Content-Disposition': `${safe ? 'inline' : 'attachment'}; filename="${name}"`,
    'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "sandbox; default-src 'none'", 'Cache-Control': 'private, no-store' } })
}

// ---------- answers that go by themselves ----------
export const REPLIES_KEY = 'whatsapp_desk_replies'
export type DeskReplies = { welcome: { on: boolean; text: string }; away: { on: boolean; text: string; from: number; to: number; sunday: boolean }; rules: { words: string[]; text: string }[] }
const hourOf = (v: unknown, dflt: number, max: number) => { const n = Number(v); return v !== '' && v != null && Number.isInteger(n) && n >= 0 && n <= max ? n : dflt }
export function cleanReplies(v: any): DeskReplies {
  const text = (t: unknown) => String(t ?? '').trim().slice(0, 1000)
  const from = hourOf(v?.away?.from, 10, 23), to = hourOf(v?.away?.to, 19, 24)
  return {
    welcome: { on: v?.welcome?.on === true && !!text(v?.welcome?.text), text: text(v?.welcome?.text) },
    away: { on: v?.away?.on === true && !!text(v?.away?.text), text: text(v?.away?.text), ...(to > from ? { from, to } : { from: 10, to: 19 }), sunday: v?.away?.sunday === true },
    rules: (Array.isArray(v?.rules) ? v.rules : []).map((r: any) => ({
      words: (Array.isArray(r?.words) ? r.words : String(r?.words || '').split(',')).map((x: unknown) => line(x, 40)).filter(Boolean).slice(0, 10), text: text(r?.text) }))
      .filter((r: any) => r.words.length && r.text).slice(0, 20),
  }
}
export function readReplies(v: unknown): DeskReplies { try { return cleanReplies(JSON.parse(String(v || '{}'))) } catch { return cleanReplies({}) } }
const plain = (s: string) => ' ' + String(s || '').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim() + ' '
export function ruleFor(text: string, rules: DeskReplies['rules']): string {
  const said = plain(text)
  // A long message is a real question for a person, not a keyword.
  if (said.length > 200) return ''
  for (const r of rules) if (r.words.some(w => plain(w).trim() && said.includes(plain(w)))) return r.text
  return ''
}
// Are we at our desks (India time)?
export function atDesk(a: DeskReplies['away'], now = Date.now()): boolean {
  const t = new Date(now + 5.5 * 3600000), h = t.getUTCHours()
  if (t.getUTCDay() === 0 && !a.sunday) return false
  return h >= a.from && h < a.to
}
export type ReplyFacts = { text: string; firstTime: boolean; weWroteFirst: boolean; personAnswering: boolean; awayLately: boolean; autosToday: number; now?: number }
export const AUTOS_A_DAY = 4
// One message gets one answer at most: the keyword, else the away words, else the welcome.
export function pickReply(s: DeskReplies, f: ReplyFacts): { kind: 'keyword' | 'away' | 'welcome'; text: string } | null {
  if (f.personAnswering || f.autosToday >= AUTOS_A_DAY) return null
  const k = ruleFor(f.text, s.rules)
  if (k) return { kind: 'keyword', text: k }
  if (s.away.on && !atDesk(s.away, f.now) && !f.awayLately) return { kind: 'away', text: s.away.text }
  if (s.welcome.on && f.firstTime && !f.weWroteFirst) return { kind: 'welcome', text: s.welcome.text }
  return null
}
export async function deskReplyFor(c: any, setting: unknown, from: string, text: string, messageId: number): Promise<{ kind: string; text: string } | null> {
  const s = readReplies(setting)
  if (!s.welcome.on && !s.away.on && !s.rules.length) return null
  const f = await d.one(c, `SELECT
      SUM(CASE WHEN direction = 'in' AND id <> ? THEN 1 ELSE 0 END) AS before_in,
      SUM(CASE WHEN direction = 'out' AND created_by NOT IN ('automatic', 'bharti') THEN 1 ELSE 0 END) AS ours,
      SUM(CASE WHEN direction = 'out' AND kind = 'reply' AND created_by NOT IN ('automatic', 'bharti') AND created_at > datetime('now', '-12 hours') THEN 1 ELSE 0 END) AS person,
      SUM(CASE WHEN direction = 'out' AND payload LIKE '%"desk":"away"%' AND created_at > datetime('now', '-12 hours') THEN 1 ELSE 0 END) AS away,
      SUM(CASE WHEN direction = 'out' AND payload LIKE '%"desk":"%' AND created_at > datetime('now', '-1 day') THEN 1 ELSE 0 END) AS autos
    FROM wa_messages WHERE wa_number = ? AND test = 0 AND created_at > datetime('now', '-30 days')`, messageId, from)
  return pickReply(s, { text, firstTime: !Number(f?.before_in || 0), weWroteFirst: Number(f?.ours || 0) > 0, personAnswering: Number(f?.person || 0) > 0,
    awayLately: Number(f?.away || 0) > 0, autosToday: Number(f?.autos || 0) })
}

// ---------- a send set for later ----------
export const LATER_DAYS: Record<string, number> = { custom: 30, photos: 3, pass: 3 }
// '2026-12-28T10:30' as typed, in India time -> the UTC time the database keeps.
export function laterTime(raw: unknown, kind: string, now = Date.now()): { at?: string; error?: string } {
  const m = /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)$/.exec(String(raw || ''))
  if (!m) return { error: 'Choose the day and time to send it.' }
  const ist = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5])
  if (new Date(ist).toISOString().slice(0, 16) !== `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}`) return { error: 'That day does not exist. Choose another.' }
  const t = ist - 5.5 * 3600000, days = LATER_DAYS[kind] || 3
  if (t < now + 2 * 60000) return { error: 'That time has passed. Choose a later one, or send it now.' }
  // A photos or pass button signs the person in for seven days from when it was made.
  if (t > now + days * 86400000) return { error: `Choose a time in the next ${days} days.` }
  return { at: new Date(t).toISOString().slice(0, 19).replace('T', ' ') }
}
// The clock: the ones whose time has come start. Paused and cancelled ones are left alone.
export async function startDue(c: any): Promise<number> {
  if (!(await deskReady(c))) return 0
  return d.changed(await d.run(c, `UPDATE wa_batches SET status = 'running' WHERE status = 'scheduled'
     AND id IN (SELECT batch_id FROM wa_schedules WHERE send_at <= datetime('now'))`))
}
export async function scheduleTimes(c: any, ids: number[]): Promise<Map<number, string>> {
  const out = new Map<number, string>()
  if (!ids.length || !(await deskReady(c))) return out
  for (const r of await d.all(c, `SELECT batch_id, send_at FROM wa_schedules WHERE batch_id IN (${ids.map(() => '?').join(',')})`, ...ids)) out.set(Number(r.batch_id), String(r.send_at))
  return out
}

// ---------- trying again by itself ----------
export const RETRY_KEY = 'whatsapp_auto_retry'
export const RETRY_TRIES = 2
// Someone Meta held back "to keep WhatsApp healthy" is tried again a day later, twice at
// most, only in a finished send of the last five days, and never someone since written to.
export async function autoRetry(c: any, codes: number[]): Promise<number> {
  if (!codes.length || !(await deskReady(c))) return 0
  const rows = await d.all(c, `SELECT m.id, m.batch_id FROM wa_messages m JOIN wa_batches b ON b.id = m.batch_id LEFT JOIN wa_retries t ON t.message_id = m.id
     WHERE m.status = 'failed' AND m.direction = 'out' AND m.error_code IN (${codes.map(() => '?').join(',')}) AND m.updated_at < datetime('now', '-1 day')
       AND b.status = 'done' AND b.created_at > datetime('now', '-5 days') AND COALESCE(t.tries, 0) < ${RETRY_TRIES}
       AND NOT EXISTS (SELECT 1 FROM wa_messages o WHERE o.wa_number = m.wa_number AND o.template = m.template AND o.id <> m.id
         AND o.direction = 'out' AND o.test = 0 AND o.status IN ('queued', 'sending', 'sent', 'delivered', 'read')) ORDER BY m.id LIMIT 50`, ...codes)
  let n = 0
  for (const r of rows) {
    await d.run(c, "INSERT INTO wa_retries (message_id, tries, updated_at) VALUES (?, 1, datetime('now')) ON CONFLICT(message_id) DO UPDATE SET tries = wa_retries.tries + 1, updated_at = excluded.updated_at", r.id)
    if (d.changed(await d.run(c, "UPDATE wa_messages SET status = 'queued', error = NULL, error_code = NULL, updated_at = datetime('now') WHERE id = ? AND status = 'failed'", r.id)) !== 1) continue
    await d.run(c, "UPDATE wa_batches SET status = 'running', finished_at = NULL WHERE id = ? AND status = 'done'", r.batch_id)
    n++
  }
  return n
}

// ---------- how fast we answer ----------
export type TalkRow = { wa_number: string; direction: string; created_by: string; at: number }
// A wait starts with their first unanswered message and ends with a person's reply. An
// automatic answer or Bharti does not end it.
export function answerTimes(rows: TalkRow[]): { waits: { by: string; minutes: number }[]; waiting: number; bharti: number } {
  const since = new Map<string, number>(), waits: { by: string; minutes: number }[] = []
  let bharti = 0
  for (const r of rows) {
    if (r.direction === 'in') { if (!since.has(r.wa_number)) since.set(r.wa_number, r.at); continue }
    if (r.created_by === 'bharti') { bharti++; continue }
    if (r.created_by === 'automatic') continue
    const s = since.get(r.wa_number)
    if (s === undefined) continue
    waits.push({ by: r.created_by || 'The team', minutes: Math.max(0, Math.round((r.at - s) / 60000)) })
    since.delete(r.wa_number)
  }
  return { waits, waiting: since.size, bharti }
}
export const middle = (list: number[]) => { if (!list.length) return null; const s = [...list].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2) }
export async function deskReport(c: any) {
  const rows = (await d.all(c, `SELECT wa_number, direction, created_by, created_at FROM wa_messages WHERE test = 0 AND created_at > datetime('now', '-30 days')
     AND (direction = 'in' OR (kind = 'reply' AND status IN ('sent', 'delivered', 'read'))) ORDER BY id DESC LIMIT 8000`)).reverse()
    .map(r => ({ wa_number: String(r.wa_number), direction: String(r.direction), created_by: String(r.created_by || ''), at: Date.parse(String(r.created_at).replace(' ', 'T') + 'Z') }))
  const t = answerTimes(rows), by = new Map<string, number[]>()
  for (const w of t.waits) by.set(w.by, [...(by.get(w.by) || []), w.minutes])
  const labels: Record<string, number> = {}, ads: Record<string, number> = {}
  let open = 0, unassigned = 0
  if (await deskReady(c)) {
    for (const r of await d.all(c, 'SELECT k.wa_number, h.assigned_to, h.state, h.labels, h.ad FROM wa_contacts k LEFT JOIN wa_chats h ON h.wa_number = k.wa_number WHERE k.last_in_at IS NOT NULL LIMIT 5000')) {
      const s = chatShape(r)
      if (!s.closed) { open++; if (!s.assigned_to) unassigned++ }
      for (const l of s.labels) labels[l] = (labels[l] || 0) + 1
      if (s.ad) { const k = s.ad.title || s.ad.id || 'An ad'; ads[k] = (ads[k] || 0) + 1 }
    }
  }
  const top = (o: Record<string, number>) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([name, n]) => ({ name, n }))
  return { days: 30, messages_in: rows.filter(r => r.direction === 'in').length, people: new Set(rows.filter(r => r.direction === 'in').map(r => r.wa_number)).size,
    answered: t.waits.length, waiting: t.waiting, bharti: t.bharti, middle: middle(t.waits.map(w => w.minutes)), within_hour: t.waits.filter(w => w.minutes <= 60).length, open, unassigned,
    team: [...by.entries()].map(([name, m]) => ({ name, answered: m.length, middle: middle(m) })).sort((a, b) => b.answered - a.answered), labels: top(labels), ads: top(ads) }
}
export const deskNumber = digits
