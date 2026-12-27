import { Hono } from 'hono'
import { titledName } from '../lib/greet'

// ==================== THE MUMBAI 2026 WHITE PAPERS (11 Dec 2026) ====================
//
// The organiser, 11 Dec 2026: "white papers ... related to panel discussion ... where we
// should put these so users can download it, we can track who has downloaded it.
// Objective: thought leadership, brand, seriousness, user engagement, new user data",
// then "lets put it on bharat ai innovation website".
//
// Ten panels from Mumbai 2026 became ten white papers (eight on 11 Dec, insurance and media
// on 12 Dec), and the Bharat AI Report 2026 (15 Dec) reads the whole event: panels and talks. /white-papers (public/white-papers.html) shows all ten; a paper the team has
// switched on gets a button, the
// rest say "Coming soon". One short form (name, email, mobile, who you are, organisation)
// opens every paper that is on, shows the links at once and emails them once.
//
// The PDFs are NOT in the repository (it is public on GitHub). They are in the uploads
// bucket under white-papers/<slug>.pdf; /api/uploads refuses that folder (index.tsx), and
// this file hands a PDF out only on a signed link, and only while the paper is switched on.
// Switching a paper off stops every link to it at once (an official asks for a change).
//
// Who asked, which papers they opened, which recording links they used and where they
// came from (?from=pdf-<slug> on the QR code inside every PDF, ?ref=<code> on a speaker's
// share link, utm_source) are kept in paper_requests and paper_events (migration 0076).
// A row there is never a registration: no pass, nothing in the directory.
//
// Public: GET  /api/white-papers                 which papers are on
//         POST /api/white-papers/request         the form; answers with the links
//         GET  /wp/:slug?t=&from=site|email      a page that posts itself (mail scanners
//         POST /wp/:slug                           follow links but never post), records the
//         GET  /wp/:slug/pdf?t=                    open, then the PDF from the bucket
//         GET|POST /wp/:slug/watch?t=            a recording link from the email, counted
// Admin:  GET  /api/admin/white-papers           per paper, where from, everyone who asked
//         PUT  /api/admin/white-papers/live      { slug, live } a paper on or off
//         POST /api/admin/white-papers/speakers  { people:[{name,email,papers}], send } each
//                                                  speaker their own paper (a preview unless send)

export type WhitePaper = {
  slug: string; title: string; subtitle: string; dateLabel: string
  pages: number; mb: number; video: string; minutes: number
}

// The order is the page's. pages and mb are the PDFs of 11 Dec 2026; change them with the files.
export const WHITE_PAPERS: WhitePaper[] = [
  // Added 15 Dec 2026 (the organiser: "one consolidated bharat ai white paper considering all
  // innovation talks, speeches, panels"). The report of the whole event, not of one panel: it has
  // no recording of its own (video ''), so its watch link opens the channel and its email card
  // says Report, with no "Watch the panel" line.
  { slug: 'bharat-ai-report-2026', title: 'The Bharat AI Report 2026', subtitle: 'We need to build our own intelligence: build for Bharat, to the world', dateLabel: '20-21 November 2026', pages: 30, mb: 4.6, video: '', minutes: 0 },
  { slug: 'ai-for-viksit-bharat', title: 'AI for Viksit Bharat', subtitle: 'Igniting 1.4 billion dreams and transforming governance', dateLabel: '20 November 2026', pages: 25, mb: 6.3, video: '59nQ6cDj79A', minutes: 56 },
  { slug: 'beyond-pilots', title: 'Beyond Pilots', subtitle: 'Turning enterprise AI investments into measurable business value', dateLabel: '20 November 2026', pages: 23, mb: 4.7, video: 'x6M25_48PDo', minutes: 60 },
  { slug: 'financial-inclusion', title: 'AI for Financial Inclusion', subtitle: 'Reaching the Indians the financial system cannot yet see', dateLabel: '20 November 2026', pages: 24, mb: 5.2, video: 'vH4xwsRty4I', minutes: 50 },
  { slug: 'democratizing-healthcare', title: 'Democratizing Healthcare', subtitle: 'Access, affordability and outcomes with AI', dateLabel: '20 November 2026', pages: 22, mb: 4.1, video: '06jkpUg1mWk', minutes: 50 },
  { slug: 'human-x-ai', title: 'Human × AI', subtitle: 'The partnership powering the autonomous enterprise', dateLabel: '20 November 2026', pages: 24, mb: 5.3, video: 'H85i59jmxIg', minutes: 51 },
  { slug: 'intelligent-connectivity', title: 'Intelligent Connectivity', subtitle: 'AI in telecom, from the network to fraud defence', dateLabel: '21 November 2026', pages: 25, mb: 4.1, video: 'nI_iHQPBTN4', minutes: 72 },
  { slug: 'enterprise-ai-workforce', title: 'Building the Enterprise AI Workforce', subtitle: 'Talent, delivery and forward-deployed engineering', dateLabel: '21 November 2026', pages: 26, mb: 6.1, video: 'bwfxRoJ0ILQ', minutes: 48 },
  { slug: 'learning-outcomes', title: 'Learning Outcomes', subtitle: 'Improving learning outcomes with AI, from assessment to impact', dateLabel: '21 November 2026', pages: 26, mb: 5.0, video: 'wS9pFt-94Nc', minutes: 48 },
  // Added 12 Dec 2026 (the organiser: "insurance and media panel white paper are also there in
  // drive add them on page as well and videos"). The insurance recording is private on YouTube
  // until 14 Dec 2026, 11:00 IST; its card on the page says so until then.
  { slug: 'reinventing-insurance', title: 'Reinventing Insurance for Bharat', subtitle: 'Expanding access, trust and inclusion with AI, measured in claims paid', dateLabel: '21 November 2026', pages: 24, mb: 4.5, video: '-sjgezWgwik', minutes: 48 },
  { slug: 'future-of-media', title: 'The Future of Media', subtitle: 'How AI is reshaping media and digital content, and why the story still decides', dateLabel: '21 November 2026', pages: 24, mb: 6.0, video: '_C9BB4FuvSU', minutes: 61 },
]
const BY_SLUG: Record<string, WhitePaper> = Object.fromEntries(WHITE_PAPERS.map(p => [p.slug, p]))

export const WP_LINK_DAYS = 90
export const WP_REQUESTS_PER_IP_HOUR = 30
export const WP_ACTS_PER_IP_HOUR = 120
export const WP_LIVE_KEY = 'white_papers_live'
const WHO = ['professional', 'student', 'faculty', 'government']
const COMMAND = 'npx wrangler d1 execute bharatai-production --remote --file=./migrations/0076_white_papers.sql'
export const wpFileKey = (slug: string) => 'white-papers/' + slug + '.pdf'
const wpFileName = (slug: string) => slug === 'bharat-ai-report-2026' ? 'bharat-ai-report-2026.pdf' : 'bharat-ai-2026-white-paper-' + slug + '.pdf'
// A paper with no recording of its own (the report) opens the channel, where every session is.
const youtube = (id: string) => id ? 'https://www.youtube.com/watch?v=' + id : 'https://www.youtube.com/@Bharat_AI_Innovation/videos'
const EMAIL_RE = /^[^\s@<>"']{1,64}@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,24}$/
const missingTable = (e: any) => /no such table/i.test(String(e?.message || e))
const text = (v: any, max: number): string =>
  String(v ?? '').replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max)
// Where someone came from: a QR code (pdf-beyond-pilots), a share code, a utm source.
export const cleanRef = (v: any): string => String(v ?? '').toLowerCase().replace(/[^a-z0-9._:-]/g, '').slice(0, 60)
const esc = (v: any) => String(v ?? '').replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch] as string))

type Hooks = {
  secret?: (c: any) => string
  emailTypo?: (email: string) => { reason: string; fixed?: string } | null
  sendEmail?: (c: any, to: string, subject: string, html: string) => Promise<{ ok: boolean; error?: string }>
  brandHeader?: (title: string, subtitle: string) => string
  firstName?: (name: string) => string
  audit?: (c: any, action: string, entity?: string, id?: any, detail?: any) => Promise<any>
  industries?: () => string[]
  unsubscribeUrl?: (c: any, email: string) => Promise<string>
}
let hooks: Hooks = {}
export function configureWhitePapers(h: Hooks) { hooks = { ...hooks, ...h } }

// ---- which papers are on ----
export async function livePapers(c: any): Promise<WhitePaper[]> {
  let v = ''
  try { v = String(((await c.env.DB.prepare('SELECT value FROM app_settings WHERE key = ?').bind(WP_LIVE_KEY).first()) as any)?.value || '') } catch { v = '' }
  const on = new Set(v.split(',').map(s => s.trim()).filter(Boolean))
  return WHITE_PAPERS.filter(p => on.has(p.slug))
}

// ---- signed links: "<subject>.<expiry>.<24 hex>", subject p<paper_requests.id> ----
async function hmacHex(secret: string, message: string): Promise<string> {
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message))
  return Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, '0')).join('')
}
const secretOf = (c: any) => (hooks.secret && hooks.secret(c)) || String(c.env?.SIGNING_SECRET || c.env?.ADMIN_SECRET || '') || 'white-papers'
async function wpToken(c: any, slug: string, subject: string, exp: number): Promise<string> {
  return subject + '.' + exp + '.' + (await hmacHex(secretOf(c), `wp:${slug}:${subject}:${exp}`)).slice(0, 24)
}
export async function wpSubject(c: any, slug: string, token: any): Promise<string | null> {
  const t = String(token || '')
  const m = /^(p\d{1,10})\.(\d{9,11})\.([0-9a-f]{24})$/.exec(t)
  if (!m || Number(m[2]) * 1000 < Date.now()) return null
  const want = await wpToken(c, slug, m[1], Number(m[2]))
  if (want.length !== t.length) return null
  let diff = 0
  for (let i = 0; i < t.length; i++) diff |= t.charCodeAt(i) ^ want.charCodeAt(i)
  return diff === 0 ? m[1] : null
}
async function siteBase(c: any): Promise<string> {
  let url = ''
  try { url = String(((await c.env.DB.prepare("SELECT value FROM app_settings WHERE key = 'app_url'").first()) as any)?.value || '') } catch { url = '' }
  return (url || 'https://bharataiinnovation.com/app').replace(/\/app\/?$/, '')
}
async function wpLink(c: any, slug: string, subject: string, o: { kind?: 'open' | 'watch'; from?: 'site' | 'email'; absolute?: boolean } = {}): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + WP_LINK_DAYS * 86400
  const t = await wpToken(c, slug, subject, exp)
  const path = '/wp/' + slug + (o.kind === 'watch' ? '/watch' : '') + '?t=' + t + (o.kind === 'watch' ? '' : '&from=' + (o.from || 'email'))
  return o.absolute ? (await siteBase(c)) + path : path
}

// ---- one act: an ask, a PDF opened, a recording link used ----
async function recordAct(c: any, kind: 'ask' | 'open' | 'watch', paper: string, requestId: number | null, source: string, ref: string = ''): Promise<void> {
  try {
    const ip = String(c.req.header('CF-Connecting-IP') || '').slice(0, 64)
    if (ip) {
      const n = await c.env.DB.prepare("SELECT COUNT(*) AS n FROM paper_events WHERE ip = ? AND created_at > datetime('now', '-1 hour')").bind(ip).first() as any
      if (Number(n?.n || 0) >= WP_ACTS_PER_IP_HOUR) return
    }
    if (kind !== 'ask') {
      const again = await c.env.DB.prepare(
        "SELECT id FROM paper_events WHERE kind = ? AND paper = ? AND request_id IS ? AND COALESCE(ip, '') = ? AND created_at > datetime('now', '-30 minutes') LIMIT 1"
      ).bind(kind, paper, requestId, ip).first()
      if (again) return
    }
    await c.env.DB.prepare('INSERT INTO paper_events (request_id, kind, paper, source, ref, ip) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(requestId, kind, paper || null, source, ref || null, ip || null).run()
    if (kind === 'open' && requestId) {
      await c.env.DB.prepare("UPDATE paper_requests SET opens = opens + 1, last_open_at = datetime('now'), last_paper = ? WHERE id = ?").bind(paper, requestId).run()
    }
  } catch (e: any) { console.error('white paper act not recorded', kind, e?.message) }
}

// The page a link lands on: it posts itself at once, so a mail scanner that follows the
// link records nothing (the same reasoning as /r/ for the insights reports).
function hopPage(what: string, action: string, fields: Record<string, string>, fallback = ''): string {
  const inputs = Object.entries(fields).map(([k, v]) => `<input type="hidden" name="${esc(k)}" value="${esc(v)}">`).join('')
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Opening ${esc(what)}</title></head>
<body style="margin:0;padding:0 16px;background:#FAF9F7;font-family:Arial,sans-serif;"><div style="max-width:520px;margin:48px auto;background:#fff;border:1px solid #E7E4DE;border-radius:14px;padding:28px 24px;text-align:center;">
<p style="font-size:16px;color:#1E2140;margin:0 0 18px;">Opening ${esc(what)}&hellip;</p>
<form method="post" action="${esc(action)}">${inputs}<button type="submit" style="padding:13px 24px;min-height:44px;background:#C84F00;color:#fff;border:0;border-radius:9px;font-size:15px;font-weight:bold;">Open ${esc(what)}</button></form>
${fallback ? `<p style="font-size:13px;color:#666;margin:16px 0 0;">Nothing happening? <a href="${esc(fallback)}" style="color:#1a4fa0;">Open it here</a>.</p>` : ''}
</div><script>document.forms[0].submit()</script></body></html>`
}

// ---- the email: every paper that is on, once per address ----
async function sendPapersEmail(c: any, person: { email: string; name: string }, papers: WhitePaper[], subject: string): Promise<{ ok: boolean; error?: string }> {
  if (!hooks.sendEmail) return { ok: false, error: 'no mailer' }
  const base = 'https://bharataiinnovation.com'
  const first = esc((hooks.firstName ? hooks.firstName(person.name) : '') || String(person.name || '').split(' ')[0] || 'there')
  const cards: string[] = []
  for (const p of papers) {
    const open = await wpLink(c, p.slug, subject, { absolute: true, from: 'email' })
    const watch = await wpLink(c, p.slug, subject, { absolute: true, kind: 'watch' })
    cards.push(`<tr><td style="padding:0 0 14px;"><table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e6e6ef;border-radius:12px;border-collapse:separate;"><tr>
      <td width="98" valign="top" style="padding:14px 0 14px 14px;"><img src="${base}/images/white-papers/${p.slug}-cover.jpg" alt="${esc(p.title)}, cover" width="84" style="display:block;width:84px;height:auto;border:1px solid #ddd;border-radius:4px;"></td>
      <td valign="top" style="padding:14px 16px 14px 14px;">
        <div style="font-size:11px;font-weight:bold;letter-spacing:0.08em;text-transform:uppercase;color:#B54800;">${p.video ? 'Panel' : 'Report'} &bull; ${esc(p.dateLabel)}</div>
        <div style="margin:4px 0;font-size:16px;line-height:1.3;font-weight:bold;color:#1E2140;">${esc(p.title)}</div>
        <div style="font-size:13px;line-height:1.5;color:#555;">${esc(p.subtitle)}</div>
        <div style="margin:10px 0 0;"><a href="${esc(open)}" style="display:inline-block;padding:11px 18px;background:#C84F00;color:#fff;text-decoration:none;border-radius:8px;font-size:14px;font-weight:bold;">Read the white paper</a>
          <span style="font-size:12px;color:#777;white-space:nowrap;">PDF &middot; ${p.pages} pages</span></div>
        ${p.video ? `<div style="margin:8px 0 0;font-size:13px;"><a href="${esc(watch)}" style="color:#1a4fa0;text-decoration:none;font-weight:bold;">&#9654;&nbsp; Watch the panel</a> <span style="color:#888;font-size:12px;">${p.minutes} minutes</span></div>` : `<div style="margin:8px 0 0;font-size:13px;"><a href="${esc(watch)}" style="color:#1a4fa0;text-decoration:none;font-weight:bold;">&#9654;&nbsp; Watch the talks and panels</a> <span style="color:#888;font-size:12px;">on YouTube</span></div>`}
      </td></tr></table></td></tr>`)
  }
  const header = hooks.brandHeader ? hooks.brandHeader('Your white papers', 'Bharat AI Innovation 2026 &bull; World Trade Center Mumbai') : ''
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0;background:#f5f5f5;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;padding:28px 12px;"><tr><td align="center">
    <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#fff;border-radius:14px;overflow:hidden;">
      <tr><td style="padding:0;">${header}</td></tr>
      <tr><td style="padding:24px 28px 6px;">
        <p style="margin:0 0 12px;font-size:15px;color:#1E2140;">Hi ${first},</p>
        <p style="margin:0 0 18px;font-size:14px;line-height:1.65;color:#444;">Here ${papers.length === 1 ? 'is the white paper' : 'are the white papers'} you asked for on bharataiinnovation.com. Each one sets out what a panel at Bharat AI Innovation 2026 found, in the speakers&rsquo; own examples, where views differed, and an agenda for action.</p>
        <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">${cards.join('')}</table>
      </td></tr>
      <tr><td style="padding:4px 28px 6px;"><div style="background:#F3F2EF;border:1px solid #E7E4DE;border-radius:10px;padding:12px 16px;">
        <p style="margin:0;font-size:13px;line-height:1.6;color:#1E2140;"><strong>Use them, share them.</strong> The papers are free to read and to pass on to your team. To quote one, please credit Bharat AI Innovation 2026. The links work for ${WP_LINK_DAYS} days; after that, fresh ones are a minute away at <a href="${base}/white-papers" style="color:#1a4fa0;">bharataiinnovation.com/white-papers</a>, where new papers appear as they are released.</p>
      </div></td></tr>
      <tr><td style="padding:14px 28px 24px;">
        <p style="margin:0 0 12px;font-size:14px;line-height:1.65;color:#444;">The conversation continues at <strong>Bharat AI Innovation 2027</strong>, Bharat Mandapam, New Delhi, on 28 and 29 July 2027.</p>
        <a href="${base}/delhi-register?source=white-papers-email" style="display:inline-block;padding:12px 22px;background:#1E2140;color:#fff;text-decoration:none;border-radius:8px;font-size:14px;font-weight:bold;">Get your Delhi 2027 pass</a>
      </td></tr>
      <tr><td style="background:#fafafa;padding:14px 28px;font-size:11px;color:#999;line-height:1.6;">
        Bharat AI Innovation &middot; Organised by Aegis Knowledge Trust &middot; register@bharataiinnovation.com
      </td></tr>
    </table>
  </td></tr></table></body></html>`
  // The shared footer says "because you registered"; these people asked for papers instead.
  let unsub = ''
  try { unsub = hooks.unsubscribeUrl ? await hooks.unsubscribeUrl(c, person.email) : '' } catch { unsub = '' }
  const footer = '<p style="margin:18px 0 0;font-size:11px;line-height:1.6;color:#999;font-family:Arial,sans-serif;text-align:center;">'
    + 'You are receiving this because you asked for the white papers on bharataiinnovation.com.'
    + (unsub ? ' <a href="' + esc(unsub) + '" style="color:#999;">Unsubscribe from event updates</a>.' : '') + '</p>'
  const withFooter = html.replace(/<\/body><\/html>$/, footer + '</body></html>')
  const subjectLine = papers.length === 1 ? 'Your white paper from Bharat AI Innovation 2026' : 'Your white papers from Bharat AI Innovation 2026'
  return hooks.sendEmail(c, person.email, subjectLine, withFooter)
}

// ---- the speakers' own email (12 Dec 2026) ----
// The organiser: "send emails to respective speaker to download the whitepaper". Each
// speaker gets the paper of their own panel (two, for someone on two panels), on a signed
// link of their own, a link to share it, and an invitation to reply if they want a quote
// changed. A speaker becomes a paper_requests row with ref 'speaker', so their opens count
// like anyone's; the send is a paper_events row of kind 'speaker' (once per paper), which
// also stops a second send. Admin's "asked" numbers leave these rows out.
export const WP_SPEAKER_REF = 'speaker'
export function speakerSubject(papers: WhitePaper[]): string {
  return papers.length === 1 ? 'Your panel is now a white paper: ' + papers[0].title : 'Your panels are now white papers'
}
// subject: 'p<id>' for the real email; null for the preview, whose links go nowhere.
export async function speakerEmailHtml(c: any, person: { name: string; email: string }, papers: WhitePaper[], subject: string | null): Promise<string> {
  const base = 'https://bharataiinnovation.com'
  const dear = esc(titledName(person.name) || 'there')
  const one = papers.length === 1
  const cards: string[] = []
  for (const p of papers) {
    const open = subject ? await wpLink(c, p.slug, subject, { absolute: true, from: 'email' }) : '#preview'
    const watch = subject ? await wpLink(c, p.slug, subject, { absolute: true, kind: 'watch' }) : '#preview'
    cards.push(`<tr><td style="padding:0 0 14px;"><table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e6e6ef;border-radius:12px;border-collapse:separate;"><tr>
      <td width="98" valign="top" style="padding:14px 0 14px 14px;"><img src="${base}/images/white-papers/${p.slug}-cover.jpg" alt="${esc(p.title)}, cover" width="84" style="display:block;width:84px;height:auto;border:1px solid #ddd;border-radius:4px;"></td>
      <td valign="top" style="padding:14px 16px 14px 14px;">
        <div style="font-size:11px;font-weight:bold;letter-spacing:0.08em;text-transform:uppercase;color:#B54800;">Your panel &bull; ${esc(p.dateLabel)}</div>
        <div style="margin:4px 0;font-size:16px;line-height:1.3;font-weight:bold;color:#1E2140;">${esc(p.title)}</div>
        <div style="font-size:13px;line-height:1.5;color:#555;">${esc(p.subtitle)}</div>
        <div style="margin:10px 0 0;"><a href="${esc(open)}" style="display:inline-block;padding:11px 18px;background:#C84F00;color:#fff;text-decoration:none;border-radius:8px;font-size:14px;font-weight:bold;">Download the white paper</a>
          <span style="font-size:12px;color:#777;white-space:nowrap;">PDF &middot; ${p.pages} pages</span></div>
        <div style="margin:8px 0 0;font-size:13px;"><a href="${esc(watch)}" style="color:#1a4fa0;text-decoration:none;font-weight:bold;">&#9654;&nbsp; Watch the panel</a> <span style="color:#888;font-size:12px;">${p.minutes} minutes</span></div>
      </td></tr></table></td></tr>`)
  }
  // A share link per speaker: the paper's card on the page, and the visit counted as theirs.
  const share = base + '/white-papers?paper=' + papers[0].slug + '&ref=' + (subject ? 'spk' + subject.slice(1) : 'speaker')
  const header = hooks.brandHeader ? hooks.brandHeader(one ? 'Your panel, now a white paper' : 'Your panels, now white papers', 'Bharat AI Innovation 2026 &bull; World Trade Center Mumbai') : ''
  let unsub = ''
  try { unsub = subject && hooks.unsubscribeUrl ? await hooks.unsubscribeUrl(c, person.email) : '' } catch { unsub = '' }
  return `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0;background:#f5f5f5;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;padding:28px 12px;"><tr><td align="center">
    <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#fff;border-radius:14px;overflow:hidden;">
      <tr><td style="padding:0;">${header}</td></tr>
      <tr><td style="padding:24px 28px 6px;">
        <p style="margin:0 0 12px;font-size:15px;color:#1E2140;">Dear ${dear},</p>
        <p style="margin:0 0 12px;font-size:14px;line-height:1.65;color:#444;">Thank you for speaking at Bharat AI Innovation 2026 in Mumbai. ${one ? 'Your panel is now a white paper.' : 'Both of your panels are now white papers.'}</p>
        <p style="margin:0 0 18px;font-size:14px;line-height:1.65;color:#444;">${one ? 'It sets' : 'Each one sets'} out what the panel found, in the speakers&rsquo; own examples, where views differed, and an agenda for action.</p>
        <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">${cards.join('')}</table>
      </td></tr>
      <tr><td style="padding:4px 28px 6px;"><div style="background:#F3F2EF;border:1px solid #E7E4DE;border-radius:10px;padding:12px 16px;">
        <p style="margin:0 0 8px;font-size:13px;line-height:1.6;color:#1E2140;"><strong>Please share it.</strong> Your colleagues and network can get ${one ? 'it' : 'them'} free from this link: <a href="${esc(share)}" style="color:#1a4fa0;">bharataiinnovation.com/white-papers</a></p>
        <p style="margin:0;font-size:13px;line-height:1.6;color:#1E2140;"><strong>Anything to change?</strong> If you would like a change to how you are quoted, simply reply to this email and we will update the paper.</p>
      </div></td></tr>
      <tr><td style="padding:14px 28px 24px;">
        <p style="margin:0 0 12px;font-size:14px;line-height:1.65;color:#444;">We hope to welcome you again at <strong>Bharat AI Innovation 2027</strong>, Bharat Mandapam, New Delhi, on 28 and 29 July 2027.</p>
        <p style="margin:0;font-size:14px;line-height:1.65;color:#444;">Warm regards,<br>Team Bharat AI Innovation</p>
      </td></tr>
      <tr><td style="background:#fafafa;padding:14px 28px;font-size:11px;color:#999;line-height:1.6;">
        Bharat AI Innovation &middot; Organised by Aegis Knowledge Trust &middot; register@bharataiinnovation.com
      </td></tr>
    </table>
  </td></tr></table>
  <p style="margin:18px 0 0;font-size:11px;line-height:1.6;color:#999;font-family:Arial,sans-serif;text-align:center;">You are receiving this because you spoke at Bharat AI Innovation 2026.${unsub ? ' <a href="' + esc(unsub) + '" style="color:#999;">Unsubscribe from event updates</a>.' : ''}</p>
</body></html>`
}

const wp = new Hono<{ Bindings: any }>()

// Which papers are on: the page draws its buttons from this.
wp.get('/api/white-papers', async (c) => {
  const live = new Set((await livePapers(c)).map(p => p.slug))
  c.header('Cache-Control', 'public, max-age=60')
  return c.json({ papers: WHITE_PAPERS.map(p => ({ slug: p.slug, title: p.title, live: live.has(p.slug) })) })
})

// The form. Name, email, mobile, who you are and the organisation are the price of the
// papers; the answer carries a link to every paper that is on, and the same links are
// emailed once per address.
wp.post('/api/white-papers/request', async (c) => {
  c.header('Cache-Control', 'no-store')
  const b = await c.req.json().catch(() => ({})) as any
  // A bot fills every box; a person never sees this one. Answer as if it worked, keep nothing.
  if (String(b?.website || '').trim()) return c.json({ ok: true, papers: [], soon: [], emailed: false })
  const email = String(b.email || '').trim().toLowerCase()
  const name = text(b.name, 120), mobile = text(b.mobile, 30), company = text(b.company, 160)
  const who = WHO.includes(String(b.who || '')) ? String(b.who) : ''
  const industries = (hooks.industries && hooks.industries()) || []
  const missing: string[] = []
  if (!name) missing.push('name')
  if (email.length > 254 || !EMAIL_RE.test(email)) missing.push('email')
  if (mobile.replace(/\D/g, '').length < 8) missing.push('mobile')
  if (!who) missing.push('who')
  if (!company) missing.push('company')
  if (missing.length) return c.json({ error: 'Please check the highlighted fields.', missing }, 400)
  const typo = hooks.emailTypo ? hooks.emailTypo(email) : null
  if (typo) return c.json({ error: typo.reason, code: 'email_typo', suggestion: typo.fixed || '', missing: ['email'] }, 400)
  const industry = who === 'professional' ? (industries.includes(String(b.industry || '')) ? String(b.industry) : '')
    : who === 'government' ? 'Government & Public Sector' : 'Education & Academia'
  const consent = b.consent === true || b.consent === 1 || b.consent === '1' ? 1 : 0
  const ref = cleanRef(b.ref)
  const asked = BY_SLUG[String(b.paper || '')] ? String(b.paper) : ''
  const ip = String(c.req.header('CF-Connecting-IP') || '').slice(0, 64)

  const live = await livePapers(c)
  if (!live.length) return c.json({ error: 'The first white papers are not out yet. Please come back in a few days.' }, 409)

  let row: any = null
  try {
    if (ip) {
      const n = await c.env.DB.prepare("SELECT COUNT(*) AS n FROM paper_requests WHERE ip = ? AND created_at > datetime('now', '-1 hour')").bind(ip).first() as any
      if (Number(n?.n || 0) >= WP_REQUESTS_PER_IP_HOUR) return c.json({ error: 'Too many requests from this connection. Please try again in an hour.' }, 429)
    }
    let attendeeId: any = null
    try { attendeeId = ((await c.env.DB.prepare('SELECT id FROM attendees WHERE LOWER(email) = ? ORDER BY event_id DESC, id DESC LIMIT 1').bind(email).first()) as any)?.id ?? null } catch { attendeeId = null }
    // A field left empty never wipes one given earlier; where someone first came from and
    // the first paper they asked for are kept; a "yes" to updates is never undone.
    await c.env.DB.prepare(
      `INSERT INTO paper_requests (email, name, mobile, company, job_title, city, industry, who, attendee_id, ref, first_paper, marketing_consent, ip)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(email) DO UPDATE SET
         name = COALESCE(NULLIF(excluded.name, ''), paper_requests.name),
         mobile = COALESCE(NULLIF(excluded.mobile, ''), paper_requests.mobile),
         company = COALESCE(NULLIF(excluded.company, ''), paper_requests.company),
         job_title = COALESCE(NULLIF(excluded.job_title, ''), paper_requests.job_title),
         city = COALESCE(NULLIF(excluded.city, ''), paper_requests.city),
         industry = COALESCE(NULLIF(excluded.industry, ''), paper_requests.industry),
         who = COALESCE(NULLIF(excluded.who, ''), paper_requests.who),
         attendee_id = COALESCE(paper_requests.attendee_id, excluded.attendee_id),
         ref = COALESCE(NULLIF(paper_requests.ref, ''), excluded.ref),
         first_paper = COALESCE(NULLIF(paper_requests.first_paper, ''), excluded.first_paper),
         marketing_consent = CASE WHEN excluded.marketing_consent = 1 THEN 1 ELSE paper_requests.marketing_consent END,
         updated_at = datetime('now')`
    ).bind(email, name, mobile, company, text(b.job_title, 120), text(b.city, 80), industry, who, attendeeId,
      ref || null, asked || null, consent, ip || null).run()
    row = await c.env.DB.prepare('SELECT id, email_sent_at FROM paper_requests WHERE email = ?').bind(email).first()
  } catch (e) {
    if (missingTable(e)) return c.json({ error: 'The white papers open soon. Please try again tomorrow, or write to register@bharataiinnovation.com.' }, 503)
    throw e
  }
  const subject = 'p' + row.id
  await recordAct(c, 'ask', asked, Number(row.id), 'site', ref)

  const papers = []
  for (const p of live) papers.push({ slug: p.slug, title: p.title, subtitle: p.subtitle, dateLabel: p.dateLabel, pages: p.pages, mb: p.mb, url: await wpLink(c, p.slug, subject, { from: 'site' }) })
  if (asked) papers.sort((x, y) => (x.slug === asked ? -1 : y.slug === asked ? 1 : 0))
  const liveSet = new Set(live.map(p => p.slug))
  const soon = WHITE_PAPERS.filter(p => !liveSet.has(p.slug)).map(p => ({ slug: p.slug, title: p.title }))

  // Once per address: a repeat visit shows the links but does not mail again.
  let emailed = false
  if (!row.email_sent_at) {
    emailed = true
    const send = sendPapersEmail(c, { email, name }, live, subject).then(async r => {
      try {
        if (r.ok) await c.env.DB.prepare("UPDATE paper_requests SET email_sent_at = datetime('now'), email_error = NULL WHERE id = ?").bind(row.id).run()
        else await c.env.DB.prepare('UPDATE paper_requests SET email_error = ? WHERE id = ?').bind(String(r.error || 'failed').slice(0, 200), row.id).run()
      } catch (e: any) { console.error('white papers email not recorded', e?.message) }
    })
    try { c.executionCtx.waitUntil(send) } catch { await send }
  }
  return c.json({ ok: true, emailed, papers, soon })
})

// A link from the page or the email. Opening it records nothing; the page posts itself.
wp.get('/wp/:slug', async (c) => {
  const p = BY_SLUG[c.req.param('slug')]
  if (!p) return c.redirect('/white-papers', 302)
  const t = String(c.req.query('t') || '')
  if (!(await wpSubject(c, p.slug, t))) return c.redirect('/white-papers?link=expired#get', 302)
  if (!(await livePapers(c)).some(x => x.slug === p.slug)) return c.redirect('/white-papers#papers', 302)
  c.header('Cache-Control', 'no-store')
  c.header('X-Robots-Tag', 'noindex')
  return c.html(hopPage('the white paper', '/wp/' + p.slug, { t, from: c.req.query('from') === 'site' ? 'site' : 'email' }))
})
wp.post('/wp/:slug', async (c) => {
  const p = BY_SLUG[c.req.param('slug')]
  const b = await c.req.parseBody().catch(() => ({})) as any
  const t = String(b.t || '')
  const subject = p ? await wpSubject(c, p.slug, t) : null
  if (!p || !subject) return c.redirect('/white-papers?link=expired#get', 303)
  if (!(await livePapers(c)).some(x => x.slug === p.slug)) return c.redirect('/white-papers#papers', 303)
  await recordAct(c, 'open', p.slug, Number(subject.slice(1)), b.from === 'site' ? 'site' : 'email')
  return c.redirect('/wp/' + p.slug + '/pdf?t=' + encodeURIComponent(t), 303)
})

// The file, from the bucket. A bad or stale link and a paper switched off get the page.
wp.get('/wp/:slug/pdf', async (c) => {
  const p = BY_SLUG[c.req.param('slug')]
  if (!p || !(await wpSubject(c, p.slug, c.req.query('t')))) return c.redirect('/white-papers?link=expired#get', 302)
  if (!(await livePapers(c)).some(x => x.slug === p.slug)) return c.redirect('/white-papers#papers', 302)
  const obj = c.env.UPLOADS ? await c.env.UPLOADS.get(wpFileKey(p.slug)) : null
  if (!obj) return c.text('This white paper is not available just now. Please try again later.', 404)
  const h = new Headers()
  h.set('Content-Type', 'application/pdf')
  h.set('Content-Disposition', `inline; filename="${wpFileName(p.slug)}"`)
  h.set('Cache-Control', 'private, no-store')
  h.set('X-Robots-Tag', 'noindex')
  if (obj.size) h.set('Content-Length', String(obj.size))
  return new Response(obj.body, { status: 200, headers: h })
})

// A recording link from the email. A broken or expired link still plays the video,
// uncounted.
wp.get('/wp/:slug/watch', async (c) => {
  const p = BY_SLUG[c.req.param('slug')]
  if (!p) return c.redirect('/white-papers', 302)
  const t = String(c.req.query('t') || '')
  if (!(await wpSubject(c, p.slug, t))) return c.redirect(youtube(p.video), 302)
  c.header('Cache-Control', 'no-store')
  c.header('X-Robots-Tag', 'noindex')
  return c.html(hopPage('the recording', '/wp/' + p.slug + '/watch', { t }, youtube(p.video)))
})
wp.post('/wp/:slug/watch', async (c) => {
  const p = BY_SLUG[c.req.param('slug')]
  if (!p) return c.redirect('/white-papers', 303)
  const b = await c.req.parseBody().catch(() => ({})) as any
  const subject = await wpSubject(c, p.slug, b.t)
  if (subject) await recordAct(c, 'watch', p.slug, Number(subject.slice(1)), 'email')
  return c.redirect(youtube(p.video), 303)
})

// ---- for the team ----
wp.get('/api/admin/white-papers', async (c) => {
  const live = new Set((await livePapers(c)).map(p => p.slug))
  const files: Record<string, any> = {}
  for (const p of WHITE_PAPERS) {
    try {
      const h = c.env.UPLOADS ? await c.env.UPLOADS.head(wpFileKey(p.slug)) : null
      files[p.slug] = h ? { size: Number(h.size || 0), uploaded: h.uploaded ? new Date(h.uploaded).toISOString() : '' } : null
    } catch { files[p.slug] = null }
  }
  const base = WHITE_PAPERS.map(p => ({ slug: p.slug, title: p.title, live: live.has(p.slug), file: files[p.slug], asked: 0, opened: 0, openers: 0, watched: 0 }))
  try {
    const n = await c.env.DB.prepare(
      `SELECT COUNT(*) AS total,
         COALESCE(SUM(CASE WHEN created_at > datetime('now', '-7 days') THEN 1 ELSE 0 END), 0) AS week,
         COALESCE(SUM(marketing_consent), 0) AS consent,
         COALESCE(SUM(CASE WHEN opens > 0 THEN 1 ELSE 0 END), 0) AS opened
       FROM paper_requests WHERE COALESCE(ref, '') != ?`
    ).bind(WP_SPEAKER_REF).first() as any
    // The speakers we emailed their own paper: not people who asked, so counted apart.
    const spk = await c.env.DB.prepare("SELECT COUNT(DISTINCT request_id) AS n FROM paper_events WHERE kind = 'speaker'").first() as any
    const acts = ((await c.env.DB.prepare(
      'SELECT paper, kind, COUNT(*) AS n, COUNT(DISTINCT request_id) AS people FROM paper_events WHERE paper IS NOT NULL GROUP BY paper, kind'
    ).all()).results || []) as any[]
    for (const a of acts) {
      const row = base.find(x => x.slug === a.paper)
      if (!row) continue
      if (a.kind === 'ask') row.asked = Number(a.people || 0)
      if (a.kind === 'open') { row.opened = Number(a.n || 0); row.openers = Number(a.people || 0) }
      if (a.kind === 'watch') row.watched = Number(a.people || 0)
    }
    const sources = ((await c.env.DB.prepare(
      "SELECT COALESCE(NULLIF(ref, ''), '') AS ref, COUNT(*) AS n FROM paper_requests GROUP BY 1 ORDER BY n DESC LIMIT 40"
    ).all()).results || []) as any[]
    const rows = ((await c.env.DB.prepare(
      `SELECT r.id, r.email, r.name, r.mobile, r.company, r.job_title, r.city, r.industry, r.who, r.ref, r.first_paper,
              r.marketing_consent, r.opens, r.attendee_id, r.email_sent_at, r.email_error, r.created_at,
              (SELECT GROUP_CONCAT(DISTINCT e.paper) FROM paper_events e WHERE e.request_id = r.id AND e.kind = 'open') AS opened,
              (SELECT GROUP_CONCAT(DISTINCT e.paper) FROM paper_events e WHERE e.request_id = r.id AND e.kind = 'watch') AS watched
         FROM paper_requests r ORDER BY r.id DESC LIMIT 5000`
    ).all()).results || []) as any[]
    return c.json({ ready: true, total: Number(n?.total || 0), week: Number(n?.week || 0), consent: Number(n?.consent || 0), opened: Number(n?.opened || 0), speakers: Number(spk?.n || 0), papers: base, sources, rows })
  } catch (e) {
    if (missingTable(e)) return c.json({ ready: false, command: COMMAND, total: 0, week: 0, consent: 0, opened: 0, papers: base, sources: [], rows: [] })
    throw e
  }
})

// A paper on or off. On needs its PDF in the bucket; off stops every link to it at once.
wp.put('/api/admin/white-papers/live', async (c) => {
  const b = await c.req.json().catch(() => ({})) as any
  const p = BY_SLUG[String(b.slug || '')]
  if (!p) return c.json({ error: 'No such white paper.' }, 400)
  const on = b.live === true
  if (on) {
    const h = c.env.UPLOADS ? await c.env.UPLOADS.head(wpFileKey(p.slug)).catch(() => null) : null
    if (!h) return c.json({ error: 'The PDF of ' + p.title + ' is not uploaded yet, so it cannot go on the website.' }, 409)
  }
  const set = new Set((await livePapers(c)).map(x => x.slug))
  if (on) set.add(p.slug); else set.delete(p.slug)
  const value = WHITE_PAPERS.filter(x => set.has(x.slug)).map(x => x.slug).join(',')
  await c.env.DB.prepare(
    "INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at"
  ).bind(WP_LIVE_KEY, value).run()
  if (hooks.audit) { try { await hooks.audit(c, on ? 'white_papers.on' : 'white_papers.off', 'white_paper', p.slug, { live: value }) } catch { /* the switch stands */ } }
  return c.json({ ok: true, slug: p.slug, live: on, on: value ? value.split(',') : [] })
})

// Each speaker their own paper. Without send: true it sends nothing and answers with who
// would get what, the greeting, who already had theirs, and the first email to look at.
// With it: one email per speaker, never twice for the same paper, never to an address that
// unsubscribed. Up to 60 people a call; the script that calls it sends one at a time.
wp.post('/api/admin/white-papers/speakers', async (c) => {
  const b = await c.req.json().catch(() => ({})) as any
  const list = Array.isArray(b.people) ? b.people.slice(0, 60) : []
  if (!list.length) return c.json({ error: 'No speakers given.' }, 400)
  const live = new Set((await livePapers(c)).map(p => p.slug))
  const people: { name: string; email: string; papers: string[] }[] = []
  const bad: { name: string; email: string; why: string }[] = []
  for (const x of list) {
    const email = String(x?.email || '').trim().toLowerCase()
    const name = text(x?.name, 120)
    const papers = [...new Set((Array.isArray(x?.papers) ? x.papers : []).map((s: any) => String(s)))].filter(s => BY_SLUG[s])
    const why = !name ? 'no name' : (email.length > 254 || !EMAIL_RE.test(email)) ? 'not an email address' : !papers.length ? 'no such paper'
      : papers.some(s => !live.has(s)) ? 'paper switched off: ' + papers.filter(s => !live.has(s)).join(', ') : ''
    if (why) bad.push({ name, email, why }); else people.push({ name, email, papers })
  }
  const sentAt: Record<string, string> = {}
  const unsubscribed = new Set<string>()
  try {
    for (const p of people) {
      const r = await c.env.DB.prepare(
        "SELECT MAX(e.created_at) AS at FROM paper_events e JOIN paper_requests r ON r.id = e.request_id WHERE e.kind = 'speaker' AND r.email = ?"
      ).bind(p.email).first() as any
      if (r?.at) sentAt[p.email] = String(r.at)
      try {
        const u = await c.env.DB.prepare('SELECT 1 AS x FROM attendees WHERE LOWER(email) = ? AND unsubscribed_at IS NOT NULL LIMIT 1').bind(p.email).first()
        if (u) unsubscribed.add(p.email)
      } catch { /* before 0042 nobody had unsubscribed */ }
    }
  } catch (e) {
    if (missingTable(e)) return c.json({ error: 'Run migration 0076 first: ' + COMMAND }, 503)
    throw e
  }
  const papersOf = (p: { papers: string[] }) => p.papers.map(s => BY_SLUG[s])
  if (b.send !== true) {
    const first = people[0]
    return c.json({
      ok: true, dry: true, bad,
      people: people.map(p => ({ ...p, greeting: 'Dear ' + (titledName(p.name) || 'there') + ',', subject: speakerSubject(papersOf(p)),
        sentAt: sentAt[p.email] || '', unsubscribed: unsubscribed.has(p.email) })),
      preview: first ? { to: first.email, subject: speakerSubject(papersOf(first)), html: await speakerEmailHtml(c, first, papersOf(first), null) } : null,
    })
  }
  const results: any[] = []
  for (const p of people) {
    if (unsubscribed.has(p.email)) { results.push({ email: p.email, ok: false, skipped: 'unsubscribed' }); continue }
    if (sentAt[p.email]) { results.push({ email: p.email, ok: false, skipped: 'already sent ' + sentAt[p.email] }); continue }
    await c.env.DB.prepare(
      `INSERT INTO paper_requests (email, name, ref, first_paper) VALUES (?, ?, ?, ?)
       ON CONFLICT(email) DO UPDATE SET name = COALESCE(NULLIF(paper_requests.name, ''), excluded.name), updated_at = datetime('now')`
    ).bind(p.email, p.name, WP_SPEAKER_REF, p.papers[0]).run()
    const row = await c.env.DB.prepare('SELECT id FROM paper_requests WHERE email = ?').bind(p.email).first() as any
    const html = await speakerEmailHtml(c, p, papersOf(p), 'p' + row.id)
    const r = hooks.sendEmail ? await hooks.sendEmail(c, p.email, speakerSubject(papersOf(p)), html) : { ok: false, error: 'no mailer' }
    if (r.ok) {
      for (const s of p.papers) {
        await c.env.DB.prepare("INSERT INTO paper_events (request_id, kind, paper, source, ref) VALUES (?, 'speaker', ?, 'email', ?)").bind(row.id, s, WP_SPEAKER_REF).run()
      }
      if (hooks.audit) { try { await hooks.audit(c, 'white_papers.speaker_mail', 'paper_request', row.id, { email: p.email, papers: p.papers }) } catch { /* the email is sent */ } }
    }
    results.push({ email: p.email, ok: !!r.ok, error: r.ok ? undefined : r.error })
  }
  return c.json({ ok: true, sent: results.filter(x => x.ok).length, results, bad })
})

// An unsubscribe link from any of our emails also turns off the "keep me posted" yes here.
export async function leavePaperRequests(c: any, email: string): Promise<void> {
  try {
    await c.env.DB.prepare('UPDATE paper_requests SET marketing_consent = 0 WHERE email = ?').bind(String(email || '').trim().toLowerCase()).run()
  } catch { /* before 0076 there is nothing to change */ }
}

export default wp
