import { Hono } from 'hono'

// ==================== THE UPDATES LIST (10 Dec 2026) ====================
//
// The organiser, 10 Dec 2026, of the home page: "add subcripbe box and link it app". An
// email-only list for news of Delhi 2027, from the "Subscribe for the latest updates" band
// above the footer (public/index.html #subscribe, and the Hindi page, source 'home-hi').
//
// Not a registration and not an enquiry: no name, no mobile, no pass, nothing on the Inquiries
// desk, and nobody is emailed when they join. Admin -> Delhi 2027 -> "Updates list" shows it
// and downloads it. An unsubscribe link in any of our emails also takes the address off
// (GET /unsubscribe in index.tsx calls leaveSubscribers()).
//
// Table: subscribers (migration 0075). Until it runs, joining answers 503 in plain words and
// Admin shows the command.
//
// Public: POST /api/subscribe { email, source, website }   (website: empty; a bot fills it)
// Admin:  GET /api/admin/subscribers   (counts, and every address with when and where from)

type Hooks = { emailTypo?: (email: string) => { reason: string; fixed?: string } | null }
let hooks: Hooks = {}
export function configureSubscribers(h: Hooks) { hooks = { ...hooks, ...h } }

export const SUBSCRIBE_PER_IP_HOUR = 20
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const SOURCES = ['home', 'home-hi']
const COMMAND = 'npx wrangler d1 execute bharatai-production --remote --file=./migrations/0075_subscribers.sql'
const missing = (e: any) => /no such table/i.test(String(e?.message || e))

const subs = new Hono<{ Bindings: any }>()

subs.post('/api/subscribe', async (c) => {
  let body: any = {}
  try { body = await c.req.json() } catch { body = {} }
  // A bot fills every box; a person never sees this one. Answer as if it worked, keep nothing.
  if (String(body?.website || '').trim()) return c.json({ success: true })
  const email = String(body?.email || '').trim().toLowerCase().slice(0, 160)
  if (!EMAIL_RE.test(email)) return c.json({ error: 'Please check your email. It should look like name@example.com.' }, 400)
  const typo = hooks.emailTypo ? hooks.emailTypo(email) : null
  if (typo) return c.json({ error: typo.reason, code: 'email_typo', suggestion: typo.fixed || '' }, 400)
  const source = SOURCES.includes(String(body?.source || '')) ? String(body.source) : 'home'
  const ip = String(c.req.header('CF-Connecting-IP') || '').slice(0, 64)
  try {
    const had = await c.env.DB.prepare('SELECT id, unsubscribed_at FROM subscribers WHERE email = ?').bind(email).first() as any
    if (had && !had.unsubscribed_at) return c.json({ success: true, already: true })
    if (had) {
      // They left once and asked again: back on the list, from the day they first joined.
      await c.env.DB.prepare('UPDATE subscribers SET unsubscribed_at = NULL WHERE id = ?').bind(had.id).run()
      return c.json({ success: true })
    }
    if (ip) {
      const recent = await c.env.DB.prepare(
        "SELECT COUNT(*) AS n FROM subscribers WHERE ip = ? AND created_at > datetime('now', '-1 hour')"
      ).bind(ip).first() as any
      if (Number(recent?.n || 0) >= SUBSCRIBE_PER_IP_HOUR) {
        return c.json({ error: 'Too many from this connection. Please try again in an hour, or write to register@bharataiinnovation.com.' }, 429)
      }
    }
    await c.env.DB.prepare('INSERT INTO subscribers (email, source, ip) VALUES (?, ?, ?) ON CONFLICT(email) DO NOTHING').bind(email, source, ip || null).run()
  } catch (e) {
    if (missing(e)) return c.json({ error: 'Subscribing opens soon. Please try again tomorrow, or write to register@bharataiinnovation.com.' }, 503)
    throw e
  }
  return c.json({ success: true }, 201)
})

// For the team: the counts and the whole list, newest first (never the connection).
subs.get('/api/admin/subscribers', async (c) => {
  try {
    const n = await c.env.DB.prepare(
      `SELECT COUNT(*) AS total,
         COALESCE(SUM(CASE WHEN unsubscribed_at IS NULL THEN 1 ELSE 0 END), 0) AS active,
         COALESCE(SUM(CASE WHEN unsubscribed_at IS NULL AND created_at > datetime('now', '-7 days') THEN 1 ELSE 0 END), 0) AS week
       FROM subscribers`
    ).first() as any
    const rows = ((await c.env.DB.prepare(
      'SELECT email, source, created_at, unsubscribed_at FROM subscribers ORDER BY id DESC LIMIT 20000'
    ).all()).results || []) as any[]
    const total = Number(n?.total || 0), active = Number(n?.active || 0)
    return c.json({ ready: true, total, active, week: Number(n?.week || 0), left: total - active, rows })
  } catch (e) {
    if (missing(e)) return c.json({ ready: false, command: COMMAND, total: 0, active: 0, week: 0, left: 0, rows: [] })
    throw e
  }
})

// An unsubscribe link from any of our emails takes the address off this list too.
export async function leaveSubscribers(c: any, email: string): Promise<void> {
  try {
    await c.env.DB.prepare("UPDATE subscribers SET unsubscribed_at = COALESCE(unsubscribed_at, datetime('now')) WHERE email = ?")
      .bind(String(email || '').trim().toLowerCase()).run()
  } catch { /* before 0075 there is no list to leave */ }
}

export default subs
