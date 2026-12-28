// ==================== OUR OWN OUTLOOK MAILBOX FIRST, ELASTIC EMAIL AFTER (15 Dec 2026) ====================
//
// The organiser, 15 Dec 2026: "we should build in such way that first email should be tried with
// outlook smtp rather than elastic emails, once quota is finished it should try elastic email".
// Why: a reply to pavan.nanda@riskhawk.net sat for hours at Microsoft 365 ("4.7.500 Server busy")
// because it came from Elastic's shared servers. Our domain's mail is on Microsoft 365 already
// (MX bharataiinnovation-com.mail.protection.outlook.com; SPF includes both).
//
// How: Microsoft Graph's sendMail as the sending mailbox (register@), with an app registration's
// client secret (Mail.Send, application permission). Not SMTP: Microsoft switched off password
// sign-in for SMTP in 2026, and a Worker speaks HTTP. The email lands in that mailbox's Sent Items.
//
// - On only when the three secrets are set: MS_TENANT_ID, MS_CLIENT_ID, MS_CLIENT_SECRET.
// - app_settings 'outlook_mail_mode': 'personal' (the default) sends one-to-one mail this way
//   (replies to an enquiry, booth approvals, sign-in links, receipts: the mail that carries no
//   unsubscribe line, or asks for it); 'all' sends every email this way until the day's quota is
//   used; 'off' sends nothing this way.
// - app_settings 'outlook_daily_cap' (default 1500 recipients a day, India time). Microsoft's own
//   limit is 10,000 recipients a day per mailbox, and at that limit it stops the mailbox sending for
//   24 hours, people included; so the cap stays well below it. Past the cap, Elastic sends.
// - Any refusal (no token, 4xx, 5xx, throttled) also falls back to Elastic, so an email is never lost
//   to this. Outlook tells us nothing about delivery: the desk says "Sent from our Outlook".

import { humanMailHtml, humanSubject } from './human-mail'

const GRAPH = 'https://graph.microsoft.com/v1.0'
const DEFAULT_CAP = 1500
let cached: { key: string; token: string; until: number } | null = null

type Env = { MS_TENANT_ID?: string; MS_CLIENT_ID?: string; MS_CLIENT_SECRET?: string }
const creds = (c: any) => {
  const e = (c.env || {}) as Env
  const t = String(e.MS_TENANT_ID || '').trim(), id = String(e.MS_CLIENT_ID || '').trim(), s = String(e.MS_CLIENT_SECRET || '').trim()
  return t && id && s ? { t, id, s } : null
}
export const outlookConfigured = (c: any) => !!creds(c)

async function setting(c: any, key: string): Promise<string> {
  try { return String(((await c.env.DB.prepare('SELECT value FROM app_settings WHERE key = ?').bind(key).first()) as any)?.value || '') } catch { return '' }
}
export async function outlookMode(c: any): Promise<'personal' | 'all' | 'off'> {
  if (!outlookConfigured(c)) return 'off'
  const v = (await setting(c, 'outlook_mail_mode')).trim().toLowerCase()
  return v === 'all' || v === 'off' ? v : 'personal'
}
async function capOf(c: any): Promise<number> {
  const v = (await setting(c, 'outlook_daily_cap')).trim()
  return v === '' ? DEFAULT_CAP : Math.max(0, Math.floor(Number(v)) || 0)
}
const istDay = () => new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10)

// Today's count so far and the cap, for Admin.
export async function outlookToday(c: any): Promise<{ sent: number; cap: number }> {
  const cap = await capOf(c)
  return { sent: Number(await setting(c, 'outlook_sent:' + istDay())) || 0, cap }
}

// Takes n recipients from today's allowance; false when that would pass the cap.
async function takeQuota(c: any, n: number): Promise<boolean> {
  const cap = await capOf(c)
  const key = 'outlook_sent:' + istDay()
  try {
    const row: any = await c.env.DB.prepare(
      `INSERT INTO app_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = CAST(value AS INTEGER) + ? RETURNING value`
    ).bind(key, String(n), n).first()
    const now = Number(row?.value) || n
    if (now === n) await c.env.DB.prepare("DELETE FROM app_settings WHERE key LIKE 'outlook_sent:%' AND key <> ?").bind(key).run().catch(() => null)
    if (now > cap) {
      await c.env.DB.prepare('UPDATE app_settings SET value = CAST(value AS INTEGER) - ? WHERE key = ?').bind(n, key).run().catch(() => null)
      return false
    }
    return true
  } catch { return false }
}
async function giveBack(c: any, n: number) {
  await c.env.DB.prepare('UPDATE app_settings SET value = MAX(0, CAST(value AS INTEGER) - ?) WHERE key = ?').bind(n, 'outlook_sent:' + istDay()).run().catch(() => null)
}

async function token(c: any): Promise<string> {
  const k = creds(c)
  if (!k) return ''
  const key = k.t + '|' + k.id
  if (cached && cached.key === key && cached.until > Date.now() + 60000) return cached.token
  try {
    const r = await fetch('https://login.microsoftonline.com/' + encodeURIComponent(k.t) + '/oauth2/v2.0/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ grant_type: 'client_credentials', client_id: k.id, client_secret: k.s, scope: 'https://graph.microsoft.com/.default' }).toString(),
    })
    const j: any = await r.json().catch(() => ({}))
    if (!r.ok || !j.access_token) { lastTokenError = (String(j.error || 'HTTP ' + r.status) + ': ' + String(j.error_description || '').split('\r')[0]).slice(0, 220); console.error('outlook token refused', r.status, lastTokenError); return '' }
    cached = { key, token: String(j.access_token), until: Date.now() + (Number(j.expires_in) || 3000) * 1000 }
    return cached.token
  } catch (e: any) { console.error('outlook token failed', e?.message); return '' }
}

// For Admin: can we get a token from Microsoft? Sends nothing. The words of Microsoft's refusal, never the secret.
export async function outlookCheck(c: any): Promise<{ ok: boolean; error?: string }> {
  if (!creds(c)) return { ok: false, error: 'The three MS_* secrets are not set.' }
  cached = null
  const t = await token(c)
  return t ? { ok: true } : { ok: false, error: lastTokenError || 'Microsoft did not give a token.' }
}
let lastTokenError = ''

export type OutlookFile = { name: string; type: string; base64: string }
export type OutlookMail = { from: { email: string; name: string }; to: string; cc?: string[]; bcc?: string[]; replyTo?: string; files?: OutlookFile[]; subject: string; html: string; personal: boolean }

// Microsoft takes at most 4 MB in one sendMail call, the email's own text included.
const FILES_MAX = 3000000
const ADDRESS = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/

// Several senders still write their email the way Elastic Email takes it (its v4 "transactional" body). This
// reads such a body as one email for our mailbox, so they can go this way first too (25 Dec 2026). null: it is
// not one-to-one mail (more than one person, or it carries an unsubscribe line), or it does not fit here; then
// Elastic sends it as before.
export function outlookFromElastic(body: any): OutlookMail | null {
  try {
    const o = typeof body === 'string' ? JSON.parse(body) : body
    const C = o && o.Content, R = o && o.Recipients
    const to: string[] = (R && R.To) || []
    if (!C || to.length !== 1 || !ADDRESS.test(String(to[0]).trim())) return null
    if (C.Headers && Object.keys(C.Headers).some((k) => k.toLowerCase() === 'list-unsubscribe')) return null
    const part = (C.Body || []).find((x: any) => String(x?.ContentType || '').toUpperCase() === 'HTML' && typeof x.Content === 'string')
    if (!part) return null
    const f = /^(.*)<([^>]+)>\s*$/.exec(String(C.From || ''))
    const from = f ? { name: f[1].trim().replace(/^"|"$/g, ''), email: f[2].trim() } : { name: '', email: String(C.From || '').trim() }
    if (!ADDRESS.test(from.email)) return null
    const files: OutlookFile[] = (C.Attachments || []).map((a: any) => ({ name: String(a.Name || 'file'), type: String(a.ContentType || 'application/octet-stream'), base64: String(a.BinaryContent || '') }))
    if (files.reduce((n, x) => n + x.base64.length, part.Content.length) > FILES_MAX) return null
    const reply = String(C.ReplyTo || '').trim()
    return { from, to: String(to[0]).trim(), cc: R.CC || [], bcc: R.BCC || [], subject: String(C.Subject || ''), html: part.Content, personal: true,
      ...(ADDRESS.test(reply) && reply.toLowerCase() !== from.email.toLowerCase() ? { replyTo: reply } : {}), ...(files.length ? { files } : {}) }
  } catch { return null }
}

// Sends through our Outlook mailbox when it may; { ok: false } means "use Elastic", never "lost".
export async function outlookSend(c: any, m: OutlookMail): Promise<{ ok: true } | { ok: false; why: string }> {
  m = { ...m, subject: humanSubject(m.subject), html: humanMailHtml(m.html) } // as elasticFetch does for Elastic (lib/human-mail.ts)
  const mode = await outlookMode(c)
  if (mode === 'off') return { ok: false, why: 'off' }
  if (mode === 'personal' && !m.personal) return { ok: false, why: 'bulk' }
  const addr = (x: string) => ({ emailAddress: { address: x } })
  const cc = (m.cc || []).filter((x) => x && x !== m.to), bcc = (m.bcc || []).filter((x) => x && x !== m.to && x !== m.from.email)
  const n = 1 + cc.length + bcc.length
  if (!(await takeQuota(c, n))) return { ok: false, why: 'quota' }
  const tk = await token(c)
  if (!tk) { await giveBack(c, n); return { ok: false, why: 'token' } }
  try {
    const r = await fetch(GRAPH + '/users/' + encodeURIComponent(m.from.email) + '/sendMail', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + tk, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: {
          subject: m.subject,
          body: { contentType: 'HTML', content: m.html },
          from: { emailAddress: { address: m.from.email, name: m.from.name } },
          toRecipients: [addr(m.to)],
          ...(cc.length ? { ccRecipients: cc.map(addr) } : {}),
          ...(bcc.length ? { bccRecipients: bcc.map(addr) } : {}),
          ...(m.replyTo ? { replyTo: [addr(m.replyTo)] } : {}),
          ...(m.files && m.files.length ? { attachments: m.files.map((x) => ({ '@odata.type': '#microsoft.graph.fileAttachment', name: x.name, contentType: x.type, contentBytes: x.base64 })) } : {}),
        },
        saveToSentItems: true,
      }),
    })
    if (r.status === 202) return { ok: true }
    const j: any = await r.json().catch(() => ({}))
    console.error('outlook send refused', r.status, String(j?.error?.code || ''), String(j?.error?.message || '').slice(0, 200))
    await giveBack(c, n)
    return { ok: false, why: 'http ' + r.status }
  } catch (e: any) {
    await giveBack(c, n)
    return { ok: false, why: e?.message || 'unreachable' }
  }
}
