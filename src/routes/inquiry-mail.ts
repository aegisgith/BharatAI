import { Hono } from 'hono'

// ==================== EMAILS TO AN ENQUIRY: DELIVERED? OPENED? (15 Dec 2026) ====================
//
// The organiser, 15 Dec 2026: "we replied to pavan.nanda@riskhawk.net email is not delivired to
// him", "replied email is not visibale in inqurieu it gone from there we need to see whom we have
// reloned as well", "and if they have opened or not".
//
// - Sent: the desk's replies ('inquiry.reply') and the Delhi booth approvals ('delhi.booth.approve',
//   emailed true) are admin_audit rows already. From now on their detail also keeps Elastic Email's
//   TransactionID (tid) and the open mark's code (e). An older one has no tid: it is looked up once
//   in Elastic's event log by its address and time, and the tid is written back.
// - Delivered: Elastic's events for that tid. Sent = their mail server took it; FailedAttempt = their
//   server held it back for now and Elastic tries again (NextTryOn); Bounce or Error = it will not
//   arrive. Read when the team opens the enquiry, never for the whole list.
// - Opened: a 1x1 picture in the email (/iq/o.gif?i=<enquiry>&e=<code>&s=<signature>), one
//   admin_audit row per email ('inquiry.mail.opened', entity_id the enquiry, detail {e, n, last}),
//   as the photos email does (photo-tracking.ts). Approximate: some mail apps block pictures, and
//   Apple Mail loads them for everyone. Elastic's own open tracking stays off (sendAdminEmail).

export const OPENED = 'inquiry.mail.opened'
export const SENT_ACTIONS = ['inquiry.reply', 'delhi.booth.approve']
const SITE = 'https://bharataiinnovation.com'
const EE = 'https://api.elasticemail.com/v4'
// A transparent 1x1 GIF.
const GIF = Uint8Array.from(atob('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'), ch => ch.charCodeAt(0))
const nowUtc = () => new Date().toISOString().slice(0, 19).replace('T', ' ')

type Hooks = { elasticKey: (c: any) => Promise<string> }
let h: Hooks = { elasticKey: async () => '' }
export function configureInquiryMail(hooks: Partial<Hooks>) { h = { ...h, ...hooks } as Hooks }

function sameText(a: string, b: string): boolean {
  if (!a || a.length !== b.length) return false
  let d = 0
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return d === 0
}
async function sig(c: any, id: number, e: string): Promise<string> {
  const secret = String(c.env?.SIGNING_SECRET || c.env?.ADMIN_SECRET || '')
  if (!secret) return ''
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode('inquiry-open|' + secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const s = new Uint8Array(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(id + ':' + e)))
  return [...s.slice(0, 16)].map((b) => b.toString(16).padStart(2, '0')).join('')
}
const parse = (v: any) => { try { return typeof v === 'object' && v ? v : JSON.parse(v || '{}') || {} } catch { return {} } }

// ---- the email: one small picture, and the code that ties an open to this email ----
export async function withInquiryPixel(c: any, id: number, html: string): Promise<{ html: string; e: string }> {
  const e = Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36).padStart(2, '0')
  const s = id > 0 ? await sig(c, id, e) : ''
  if (!s) return { html, e: '' }
  const img = `<img src="${SITE}/iq/o.gif?i=${id}&e=${e}&s=${s}" width="1" height="1" alt="" style="display:block;width:1px;height:1px;border:0;margin:0;padding:0">`
  const at = String(html || '').toLowerCase().lastIndexOf('</body>')
  return { html: at >= 0 ? html.slice(0, at) + img + html.slice(at) : html + img, e }
}

async function markOpen(c: any, id: number, e: string): Promise<void> {
  const db = c.env.DB, at = nowUtc()
  try {
    const row: any = await db.prepare("SELECT id, detail FROM admin_audit WHERE action = ? AND entity = 'inquiry' AND entity_id = ? AND json_extract(detail, '$.e') = ? ORDER BY id LIMIT 1")
      .bind(OPENED, String(id), e).first()
    if (row) {
      const n = Number(parse(row.detail).n) || 1
      await db.prepare('UPDATE admin_audit SET detail = ? WHERE id = ?').bind(JSON.stringify({ e, n: n + 1, last: at }), row.id).run()
    } else {
      await db.prepare("INSERT INTO admin_audit (actor, actor_kind, action, entity, entity_id, detail) VALUES ('recipient', 'public', ?, 'inquiry', ?, ?)")
        .bind(OPENED, String(id), JSON.stringify({ e, n: 1, last: at })).run()
    }
  } catch { /* a mark that cannot be written is lost; the picture still answers */ }
}

// ---- Elastic Email's event log ----
async function ee(c: any, path: string): Promise<any> {
  const key = await h.elasticKey(c)
  if (!key) return null
  try {
    const r = await fetch(EE + path, { headers: { 'X-ElasticEmail-ApiKey': key } })
    if (!r.ok) return null
    return await r.json().catch(() => null)
  } catch { return null }
}
const eeDate = (ms: number) => new Date(ms).toISOString().slice(0, 19)
const utcMs = (v: string) => Date.parse(String(v || '').replace(' ', 'T') + (/[zZ]|[+-]\d\d:?\d\d$/.test(String(v || '')) ? '' : 'Z'))
// An email sent before tids were kept: its Submission in the minutes around the send, to that address.
async function findTid(c: any, to: string, sentAt: string): Promise<string> {
  const t = utcMs(sentAt)
  if (!to || !Number.isFinite(t)) return ''
  const list = await ee(c, `/events?eventTypes=Submission&from=${eeDate(t - 5 * 60000)}&to=${eeDate(t + 10 * 60000)}&limit=1000`)
  const hits = (Array.isArray(list) ? list : []).filter((x: any) => String(x?.To || '').toLowerCase() === to.toLowerCase() && x?.TransactionID)
  if (!hits.length) return ''
  hits.sort((a: any, b: any) => Math.abs(utcMs(a.EventDate) - t) - Math.abs(utcMs(b.EventDate) - t))
  return String(hits[0].TransactionID)
}
export type Delivery = { state: 'delivered' | 'waiting' | 'failed' | 'sending' | 'unknown' | 'outlook'; at?: string; next_try?: string; reason?: string; tries?: number }
export function deliveryOf(events: any[] | null, to: string): Delivery {
  if (!Array.isArray(events)) return { state: 'unknown' }
  const mine = events.filter((x) => !x?.To || String(x.To).toLowerCase() === to.toLowerCase())
  const last = (type: string) => mine.filter((x) => x?.EventType === type).sort((a, b) => utcMs(b.EventDate) - utcMs(a.EventDate))[0]
  const sent = last('Sent'), bounce = last('Bounce') || last('Error'), retry = last('FailedAttempt')
  const tries = mine.filter((x) => x?.EventType === 'FailedAttempt').length
  if (sent) return { state: 'delivered', at: sent.EventDate, tries }
  if (bounce) return { state: 'failed', at: bounce.EventDate, reason: String(bounce.Message || ''), tries }
  if (retry) return { state: 'waiting', at: retry.EventDate, next_try: retry.NextTryOn || '', reason: String(retry.Message || ''), tries }
  if (last('Submission')) return { state: 'sending' }
  return { state: 'unknown' }
}

// A delivery answer kept on the audit row (dl), or what the row says by itself (sent from Outlook).
function savedDelivery(d: any): Delivery | null {
  if (d && d.via === 'outlook') return { state: 'outlook', at: '' } as any
  return d && d.dl && d.dl.state ? { state: d.dl.state, ...(d.dl.at ? { at: d.dl.at } : {}) } : null
}
// Asks Elastic about one sent email and keeps the answer (and a tid found late) on its audit row.
async function checkDelivery(c: any, L: { id: number; d: any; to: string; at: string }): Promise<Delivery | null> {
  let tid = String(L.d.tid || '')
  if (!tid) tid = await findTid(c, L.to, L.at)
  const dl = tid ? deliveryOf(await ee(c, '/events/' + encodeURIComponent(tid) + '?limit=100'), L.to) : null
  const keep = { ...L.d, ...(tid ? { tid } : {}), dl: { state: dl ? dl.state : 'unknown', ...(dl && dl.at ? { at: dl.at } : {}), checked: nowUtc() } }
  await c.env.DB.prepare('UPDATE admin_audit SET detail = ? WHERE id = ?').bind(JSON.stringify(keep).slice(0, 2000), L.id).run().catch(() => null)
  return dl
}

// ---- for the desk list: who we wrote to, when, and whether that email was opened ----
export async function inquiryMailMarks(c: any): Promise<Map<string, any>> {
  const out = new Map<string, any>()
  try {
    const { results } = await c.env.DB.prepare(
      `SELECT a.id, a.entity_id, a.action, a.actor, a.detail, a.created_at, i.email FROM admin_audit a LEFT JOIN inquiries i ON i.id = CAST(a.entity_id AS INTEGER)
        WHERE a.entity = 'inquiry' AND a.action IN (?, ?, ?) ORDER BY a.id`
    ).bind(SENT_ACTIONS[0], SENT_ACTIONS[1], OPENED).all() as any
    const opens = new Map<string, any>()
    for (const r of results || []) {
      const d = parse(r.detail)
      if (r.action === OPENED) { if (d.e) opens.set(r.entity_id + ':' + d.e, { n: Number(d.n) || 1, first: r.created_at, last: d.last || r.created_at }); continue }
      if (r.action === 'delhi.booth.approve' && !d.emailed) continue
      const m = out.get(r.entity_id) || { n: 0 }
      m.n++; m.last_at = r.created_at; m.last_by = r.actor || ''; m.last_kind = r.action === 'inquiry.reply' ? 'reply' : 'booth'; m.last_e = d.e || ''
      m.last_row = { id: r.id, d, to: String(d.to || r.email || ''), at: r.created_at }
      out.set(r.entity_id, m)
    }
    // Delivered? for the last email of each: a final answer is kept on its audit row; a recent email
    // still without one is asked of Elastic at most every 10 minutes, a few per list load.
    const ask: any[] = []
    for (const m of out.values()) {
      const L = m.last_row
      const known = savedDelivery(L.d)
      if (known) m.delivery = known
      if ((!known || known.state === 'waiting' || known.state === 'sending' || known.state === 'unknown') && L.d.via !== 'outlook'
          && Date.now() - utcMs(L.at) < 14 * 86400000 && !(L.d.dl && Date.now() - utcMs(L.d.dl.checked) < 10 * 60000)) ask.push(m)
    }
    await Promise.all(ask.slice(0, 6).map(async (m) => { const dl = await checkDelivery(c, m.last_row); if (dl) m.delivery = dl }))
    for (const m of out.values()) delete m.last_row
    for (const [id, m] of out) {
      const o = m.last_e ? opens.get(id + ':' + m.last_e) : null
      m.opened = m.last_e ? !!o : null // null: sent before opens were marked
      if (o) { m.opened_at = o.first; m.opens = o.n }
      delete m.last_e
    }
  } catch { /* no audit table */ }
  return out
}

export const inquiryMail = new Hono<any>()

inquiryMail.get('/iq/o.gif', async (c) => {
  const id = Number(c.req.query('i')), e = String(c.req.query('e') || ''), s = String(c.req.query('s') || '')
  if (id > 0 && /^[0-9a-z]{6,14}$/.test(e) && /^[0-9a-f]{32}$/.test(s) && sameText(await sig(c, id, e), s)) await markOpen(c, id, e)
  return new Response(GIF, { headers: { 'Content-Type': 'image/gif', 'Cache-Control': 'no-store, max-age=0', 'X-Robots-Tag': 'noindex' } })
})

// Every email we sent to one enquiry, newest first: when, by whom, delivered or not, opened or not.
inquiryMail.get('/api/admin/inquiries/:id/mail', async (c) => {
  c.header('Cache-Control', 'no-store')
  const id = Number(c.req.param('id'))
  const db = c.env.DB
  const inq: any = await db.prepare('SELECT id, email FROM inquiries WHERE id = ?').bind(id).first()
  if (!inq) return c.json({ error: 'Inquiry not found' }, 404)
  const { results } = await db.prepare(
    `SELECT id, action, actor, detail, created_at FROM admin_audit WHERE entity = 'inquiry' AND entity_id = ? AND action IN (?, ?, ?) ORDER BY id`
  ).bind(String(id), SENT_ACTIONS[0], SENT_ACTIONS[1], OPENED).all() as any
  const rows: any[] = results || []
  const opens = new Map<string, any>()
  for (const r of rows) if (r.action === OPENED) { const d = parse(r.detail); if (d.e) opens.set(d.e, { n: Number(d.n) || 1, first: r.created_at, last: d.last || r.created_at }) }
  const mails: any[] = []
  for (const r of rows) {
    if (r.action === OPENED) continue
    const d = parse(r.detail)
    if (r.action === 'delhi.booth.approve' && !d.emailed) continue
    const to = String(d.to || inq.email || '')
    let tid = String(d.tid || '')
    if (!tid) {
      tid = await findTid(c, to, r.created_at)
      if (tid) await db.prepare('UPDATE admin_audit SET detail = ? WHERE id = ?').bind(JSON.stringify({ ...d, tid }).slice(0, 2000), r.id).run().catch(() => null)
    }
    const o = d.e ? opens.get(d.e) : null
    mails.push({
      kind: r.action === 'inquiry.reply' ? 'reply' : 'booth', at: r.created_at, by: r.actor || '', to,
      subject: d.subject || (r.action === 'delhi.booth.approve' ? 'Booth approved, with the payment link' : ''),
      delivery: await (async () => {
        const known = savedDelivery({ ...d, tid })
        if (known && (known.state === 'delivered' || known.state === 'failed' || (known as any).state === 'outlook')) return known
        return (await checkDelivery(c, { id: r.id, d: { ...d, tid }, to, at: r.created_at })) || { state: 'unknown' }
      })(),
      opened: d.e ? (o ? { first: o.first, last: o.last, n: o.n } : false) : null,
    })
  }
  mails.reverse()
  return c.json({ mails })
})
