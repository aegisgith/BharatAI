import { Hono } from 'hono'
import { titledName } from '../lib/greet'
import { withPlace } from '../lib/place'
import { readTogether } from '../lib/read-together'

// ==================== AI AGENT SUMMIT 2027 (event 3), 15 Nov 2026 ====================
//
// The organiser: "use the same backend app for delegate registration, participants,
// booths; we have really everything built". The summit is event 3 the way Delhi 2027 is
// event 2: its people are rows in `attendees` with event_id = 3, its paid passes go through
// the same payment_orders, CCAvenue checkout, receipt and GST invoice, and its showcase
// applications and sponsor enquiries are rows on the Inquiries desk.
//
// Friday 16 April 2027, World Trade Center Mumbai. One day. Companies that have built AI
// agents apply for a 10-minute slot (7 minutes live demo, 3 minutes of questions) and a
// showcase spot on the floor.
//
// Pages: public/ai-agent-summit/ (its own design: dark "agent console"). They post here:
//   POST /api/agent-summit/pass         a pass: free ones are confirmed (Buyer/Investor wait
//                                        for the team), paid ones return a checkout link
//   POST /api/agent-summit/pass-again   Try again from the result page (signed link)
//   POST /api/agent-summit/apply        showcase application -> inquiry 'agent_showcase'
//   POST /api/agent-summit/enquire      sponsor enquiry -> inquiry 'sponsorship'
//   POST /api/agent-summit/challenge    AI Agent Challenge team -> inquiry 'agent_challenge'
//   POST /api/agent-summit/problem      a buyer's problem for the board -> inquiry 'agent_problem'
//   GET  /api/agent-summit/problems     the problems the team has published on the board
//   POST /api/agent-summit/vote-link    email my voting link; GET|POST /api/agent-summit/vote?t= the room's scores
//   GET  /api/agent-summit/leaderboard  the hall screens (/ai-agent-summit/screen); GET /api/agent-summit/report
//   GET  /api/agent-summit/companies    the agent directory: paid showcase companies the team has listed
//   POST /api/agent-summit/updates      the updates list (summit_updates, migration 0068)
//   GET|POST /api/agent-summit/group    group passes, 10% off from 5, 15% from 10 (group_orders, event 3)
//   POST /api/agent-summit/tours/sign-in, /tours/book   staff-led walks (summit_tours, migration 0070)
//   GET  /api/agent-summit/masterclasses, POST /api/agent-summit/masterclass   masterclass seats, Rs 4,999 + GST
//                                        on any pass (summit_masterclass_seats, migration 0071)
//   GET  /api/admin/agent-summit/passes Admin -> Overview card "AI Agent Summit passes"
//
// Rules this keeps (handbook §2, §14 6 Nov): every query on attendees / payment_orders
// names event 3; /api/events/3/* is refused in index.tsx next to Delhi's line; checkout
// always runs on bharataiinnovation.com, the address CCAvenue knows, even when the form
// was on the summit's own domain; emails carry no "Bharat AI app" block (noAppOnPhone).
//
// Inquiries keep event_id = 1 (the desk reads event 1 only, and Delhi's rows do the same);
// a summit row is told apart by metadata.edition = 'agent-summit-2027' and its subject.
//
// Module rules (index.tsx 478): this file cannot import from index.tsx. Everything it
// needs comes through configureAgentSummit(), as closures, because the mount runs before
// most of index.tsx's constants are declared.

type Hooks = {
  audit: (c: any, action: string, entity?: string, entityId?: any, detail?: any, actorOverride?: { actor: string; kind: string }) => Promise<void>
  sendEmail: (c: any, to: string, subject: string, html: string, opts?: any) => Promise<any>
  settingValue: (c: any, key: string) => Promise<string>
  onlinePaymentsOn: (c: any) => Promise<any>
  payLinkToken: (c: any, orderId: string) => Promise<string>
  orderFromLinkToken: (c: any, token: string) => Promise<any | null>
  mobileHolder: (c: any, eventId: any, mobile: unknown, exceptId?: any) => Promise<{ id: number; name: string; email: string } | null>
  emailTypo: (email: string) => { fixed?: string; reason: string } | null
  cleanBilling: (raw: any) => any
  saveBilling: (c: any, attendeeId: any, b: any) => Promise<void>
  sanitizeSource: (v: unknown) => string | null
  noAppOnPhone: (html: string) => string
  notifyTeam: (c: any, row: any) => Promise<any>
  settledPaidTier: (a: any) => string
  payPage: (title: string, body: string, edition?: any) => string
  payH1: (t: string) => string
  payP: (t: string) => string
  payButton: (href: string, label: string) => string
  payRows: (rows: [string, string][]) => string
  payEsc: (v: any) => string
  rupees: (paise: number) => string
  istStamp: (v: any) => string
  mobileKey: (v: unknown) => string
  maskEmail: (email: string) => string
  consts: () => { PAID_TIERS: string[]; FREE_BADGE_RE: RegExp; PASS_GST_RATE: number; PAY_ORDERS_PER_HOUR: number }
  sign: (c: any, message: string) => Promise<string>
  passToken: (c: any, attendeeId: number) => Promise<string>
  receiptForOrder: (c: any, order: any, a: any, trackingId: string) => Promise<{ invoice_no: string; url: string } | null>
  // What they want from the summit, ticked on the form; saved only where none is saved yet.
  saveGoals?: (c: any, attendeeId: any, raw: unknown) => Promise<void>
}
let h: Hooks = {} as Hooks
export function configureAgentSummit(hooks: Partial<Hooks>) { h = { ...h, ...hooks } as Hooks }

export const SUMMIT_EVENT_ID = 3
export const SUMMIT_EVENT_NAME = 'AI Agent Summit 2027'
export const SUMMIT_WHEN = 'Friday 16 April 2027 &bull; World Trade Center Mumbai'
export const SUMMIT_PAGE = '/ai-agent-summit/'
// The summit's own domain is aiagentssummit.org (15 Nov 2026): a Cloudflare zone in this account,
// attached to this Pages project (apex and www). Its home page is NOT served by this worker:
// two URL Rewrite Rules on that zone turn '/' (and '/?utm...') into /ai-agent-summit/, so
// bharataiinnovation.com's static home never runs through the worker. SUMMIT_HOSTS stays empty;
// GET / below only matters if '/' is ever added to FORCE_DYNAMIC in scripts/gen-routes.mjs.
export const SUMMIT_HOSTS: string[] = []

// Whole rupees before GST, as printed on /ai-agent-summit/attend. The names are Mumbai's,
// so PAID_TIERS, LUNCH_BY_PASS and settlePaidOrder work unchanged.
export const SUMMIT_PASS_PRICES_INR: Record<string, number> = { 'Delegate Pass': 3999, 'VIP Pass': 12999, 'Academic Pass': 999 }
const SUMMIT_EARLY_UNTIL = Date.parse('2027-01-31T23:59:59+05:30')
const SUMMIT_EARLY_PRICES_INR: Record<string, number> = { 'Delegate Pass': 2499 }
const SUMMIT_PER_IP_HOUR = 60
const SUMMIT_TEAM_FALLBACK = 'info@bharataiinnovation.com'

// The form's pass keys. Buyer and Investor are free once the team has checked who they are.
const FREE_PASSES: Record<string, { label: string; source: string; review: boolean }> = {
  visitor: { label: 'Visitor Pass', source: 'agent-summit', review: false },
  buyer: { label: 'Buyer Pass', source: 'agent-summit-buyer', review: true },
  investor: { label: 'Investor Pass', source: 'agent-summit-investor', review: true },
}
const PAID_PASSES: Record<string, string> = { delegate: 'Delegate Pass', vip: 'VIP Pass', academic: 'Academic Pass' }

// The commercials of 26 Nov 2026 (the organiser): three showcase choices, each with a stage
// slot, and a custom booth by the square foot, booked by 15 Feb 2027. The pod without a
// stage slot is no longer sold: the Startup Showcase is the pod with a stage slot, Rs 38,000.
const CUSTOM_RATE_INR = 6000
const CUSTOM_MIN_SQFT = 200
const CUSTOM_MAX_SQFT = 2000
const CUSTOM_BOOK_BY = Date.parse('2027-02-15T23:59:59+05:30')
const customSqft = (v: any) => Math.min(CUSTOM_MAX_SQFT, Math.max(CUSTOM_MIN_SQFT, Math.floor(Number(v) || 0)))
const SHOWCASE_PACKAGES: Record<string, { label: string; price: string }> = {
  startup: { label: 'Startup Showcase', price: 'Rs 38,000' },
  growth: { label: 'Growth Showcase', price: 'Rs 1,49,000' },
  enterprise: { label: 'Enterprise Showcase', price: 'Rs 2,95,000' },
  custom: { label: 'Custom Booth', price: 'Rs 6,000 per sq ft, 200 sq ft minimum' },
}
const AGENT_CATEGORIES: Record<string, string> = {
  'customer-support': 'Customer support and CX', 'sales-marketing': 'Sales and marketing',
  'finance-ops': 'Finance, BFSI and back office', 'hr-talent': 'HR and talent',
  'software-eng': 'Software engineering and IT ops', healthcare: 'Healthcare and life sciences',
  'legal-compliance': 'Legal, risk and compliance', 'supply-chain': 'Manufacturing and supply chain',
  'voice-indic': 'Voice and Indian-language agents', education: 'Education',
  'gov-public': 'Government and public services', 'agent-infra': 'Agent infrastructure (orchestration, evals, security)',
  other: 'Something else',
}
const STAGES: Record<string, string> = { 'live-paying': 'Live with paying customers', pilots: 'In pilots with named customers', beta: 'Working beta with real users' }
const EDITION = 'agent-summit-2027'

export function isSummitOrder(o: any): boolean { return Number(o?.event_id) === SUMMIT_EVENT_ID }

export function summitPrice(passType: string, now = Date.now()): number {
  if (now <= SUMMIT_EARLY_UNTIL && SUMMIT_EARLY_PRICES_INR[passType]) return SUMMIT_EARLY_PRICES_INR[passType]
  return SUMMIT_PASS_PRICES_INR[passType] || 0
}

export function summitPassAmounts(passType: string, now = Date.now()): { base: number; gst: number; total: number } | null {
  const price = summitPrice(passType, now)
  if (!price) return null
  const base = price * 100
  const gst = Math.round(base * h.consts().PASS_GST_RATE / 100)
  return { base, gst, total: base + gst }
}

// The list price, or the difference for a confirmed pass moving up, as in Mumbai and Delhi.
function summitOrderAmounts(a: any, passType: string) {
  const from = summitPrice(h.settledPaidTier(a))
  const to = summitPrice(passType)
  if (!from || to <= from) return summitPassAmounts(passType)
  const base = (to - from) * 100
  const gst = Math.round(base * h.consts().PASS_GST_RATE / 100)
  return { base, gst, total: base + gst }
}

function summitPayRefusal(a: any, passType: string): string | null {
  const { PAID_TIERS, FREE_BADGE_RE } = h.consts()
  const badge = String(a.badge_type || '').trim()
  const status = String(a.payment_status || '').trim().toLowerCase()
  if (!badge || FREE_BADGE_RE.test(badge) || badge === 'Buyer Pass' || badge === 'Investor Pass') return null
  if (PAID_TIERS.includes(badge)) {
    if (status === 'pending' || status === 'refunded') return null
    if (status === 'paid' && summitPrice(passType) > summitPrice(badge)) return null
    return 'Your ' + badge + ' for the AI Agent Summit is already confirmed, so there is nothing to pay. To change it, write to register@bharataiinnovation.com.'
  }
  return 'Your AI Agent Summit pass (' + badge + ') is arranged by the organisers and cannot be changed here. Write to register@bharataiinnovation.com and we will sort it out.'
}

// Checkout must open on the address registered with CCAvenue, never the summit's domain.
async function checkoutBase(c: any): Promise<string> {
  return ((await h.settingValue(c, 'app_url')) || 'https://bharataiinnovation.com/app').replace(/\/app\/?$/, '')
}

async function startSummitOrder(c: any, a: any, passType: string): Promise<{ order_id: string; amount: number; pay_url: string } | { error: string; status: number }> {
  const refused = summitPayRefusal(a, passType)
  if (refused) return { error: refused, status: 409 }
  const amounts = summitOrderAmounts(a, passType)
  if (!amounts) return { error: 'That pass cannot be bought online.', status: 400 }
  const recent = await c.env.DB.prepare(
    "SELECT COUNT(*) AS n FROM payment_orders WHERE attendee_id = ? AND event_id = ? AND created_at > datetime('now', '-1 hour')"
  ).bind(a.id, SUMMIT_EVENT_ID).first() as any
  if (Number(recent?.n || 0) >= h.consts().PAY_ORDERS_PER_HOUR) {
    return { error: 'That is a lot of payment attempts in one hour. Please wait a little, or write to register@bharataiinnovation.com.', status: 429 }
  }
  const rand = Array.from(crypto.getRandomValues(new Uint8Array(4))).map(b => (b % 36).toString(36)).join('')
  const orderId = ('BAI' + a.id + '-' + Date.now().toString(36) + rand).toUpperCase()
  await c.env.DB.prepare(
    'INSERT INTO payment_orders (order_id, attendee_id, event_id, pass_type, previous_badge, base_paise, gst_paise, amount_paise) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).bind(orderId, a.id, SUMMIT_EVENT_ID, passType, a.badge_type || '', amounts.base, amounts.gst, amounts.total).run()
  await h.audit(c, 'summit.pay', 'attendee', a.id, { order_id: orderId, pass_type: passType, amount_paise: amounts.total }, { actor: 'public registration', kind: 'public' })
  return { order_id: orderId, amount: amounts.total / 100, pay_url: (await checkoutBase(c)) + '/pay/ccavenue/' + await h.payLinkToken(c, orderId) }
}

// ---- emails ----

// SUMMIT_MAIL_MARK (2 Dec 2026): every summit email starts with one of the two headers below,
// and sendAdminEmail in index.tsx reads the mark to send it as "AI Agent Summit 2027".
export const SUMMIT_MAIL_MARK = '<!-- summit-mail -->'
function summitHeader(title: string): string {
  return `${SUMMIT_MAIL_MARK}<div style="background:#0d1013;padding:26px 30px;border-bottom:3px solid #c6ff3d;">
    <img src="https://bharataiinnovation.com/ai-agent-summit/images/brand/logo-horizontal-dark.png" width="220" height="32" alt="AI Agent Summit" style="display:block;border:0;width:220px;height:auto;">
    <div style="font-family:Arial,sans-serif;font-size:22px;font-weight:bold;color:#ffffff;margin-top:16px;">${title}</div>
    <div style="font-family:Arial,sans-serif;font-size:13px;color:#a4aeb9;margin-top:4px;">${SUMMIT_WHEN}</div>
  </div>`
}

// The top of a summit payment page (checkout, result, the package pay page): the summit's
// own logo bar, not Bharat AI's, though the page is on bharataiinnovation.com (26 Nov 2026).
export function summitPageHeader(): string {
  return `${SUMMIT_MAIL_MARK}<div style="background:#0d1013;padding:22px 24px;border-bottom:3px solid #c6ff3d;">
    <img src="https://bharataiinnovation.com/ai-agent-summit/images/brand/logo-horizontal-dark.png" width="200" height="29" alt="AI Agent Summit" style="display:block;border:0;width:200px;height:auto;">
    <div style="font-family:Arial,sans-serif;font-size:13px;color:#a4aeb9;margin-top:12px;">${SUMMIT_WHEN}</div>
  </div>`
}

export function summitMail(title: string, inner: string): string {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0;background:#f2f3f5;font-family:Arial,sans-serif;">
  <div style="max-width:600px;margin:20px auto;background:#fff;border-radius:10px;overflow:hidden;">
    ${summitHeader(title)}
    <div style="padding:28px 30px;">${inner}
      <p style="margin:22px 0 0;font-size:12.5px;line-height:1.6;color:#777;">AI Agent Summit 2027 is organised by Aegis Knowledge Trust, the team behind Bharat AI Innovation. Questions? Write to <a href="mailto:register@bharataiinnovation.com" style="color:#555;">register@bharataiinnovation.com</a> or call +91 89765 80367.</p>
    </div>
  </div></body></html>`
}

const P = (t: string) => `<p style="margin:0 0 16px;font-size:14px;line-height:1.7;color:#444;">${t}</p>`

async function teamAddress(c: any): Promise<string> {
  return (await h.settingValue(c, 'inquiry_notify_email')) || SUMMIT_TEAM_FALLBACK
}

// Called by sendPaymentEmails in index.tsx for an event-3 order. Never throws.
export async function sendSummitPaymentEmails(c: any, a: any, order: any, trackingId: string, paymentMode: string, unlocked: boolean,
    receipt: { invoice_no: string; url: string } | null = null, upgradeFrom = '') {
  try {
    const esc = h.payEsc
    const amount = h.rupees(Number(order.amount_paise))
    const rows = h.payRows([
      ['Pass', esc(order.pass_type) + (upgradeFrom ? ` <span style="font-weight:normal;color:#666;">(moved up from ${esc(upgradeFrom)})</span>` : '')],
      ['Event', SUMMIT_EVENT_NAME],
      ['Date', 'Friday 16 April 2027, doors 08:30 IST'],
      ['Venue', 'World Trade Center, Cuffe Parade, Mumbai'],
      ['Amount paid', `&#8377;${amount} <span style="font-weight:normal;color:#666;">(includes ${h.consts().PASS_GST_RATE}% GST)</span>`],
      ['Order number', esc(order.order_id)],
      ['CCAvenue reference', esc(trackingId)],
      ['Paid on', esc(h.istStamp(new Date().toISOString()))],
    ])
    const gstText = receipt
      ? `<strong>Payment receipt:</strong> receipt <strong>${esc(receipt.invoice_no)}</strong> is in a separate email, and here: <a href="${esc(receipt.url)}" style="color:#3b6d00;font-weight:bold;">view and download the receipt</a>. Your GST invoice follows separately from our accounts team. If it should be made out to your organisation, send its registered name, GSTIN and billing address to register@bharataiinnovation.com, quoting order ${esc(order.order_id)}.`
      : `<strong>GST invoice:</strong> we will email your tax invoice separately. If it should be made out to your organisation, send its registered name, GSTIN and billing address to register@bharataiinnovation.com, quoting order ${esc(order.order_id)}.`
    const html = summitMail('Payment received',
      `<p style="margin:0 0 6px;font-size:15px;color:#333;">Hi <strong>${esc(a.name)}</strong>,</p>` +
      P(upgradeFrom
        ? `Thank you. Your payment has arrived and your ${esc(upgradeFrom)} for ${SUMMIT_EVENT_NAME} is now a <strong>${esc(order.pass_type)}</strong>.`
        : `Thank you. Your payment has arrived and your <strong>${esc(order.pass_type)}</strong> for ${SUMMIT_EVENT_NAME} is confirmed.`) +
      rows +
      `<p style="margin:0 0 4px;font-size:14px;font-weight:bold;color:#0d1013;">What happens next</p>` +
      P('There is nothing more to do now. In the week before the summit we will email your entry pass and the final programme.') +
      `<div style="text-align:center;margin:0 0 20px;"><a href="https://bharataiinnovation.com/ai-agent-summit/ai-agent-summit-2027.ics" style="display:inline-block;padding:12px 26px;background:#c6ff3d;color:#07080a;text-decoration:none;border-radius:4px;font-weight:bold;font-size:14px;">Save the date</a></div>` +
      `<div style="padding:14px;background:#f6f8f2;border:1px solid #e1e8d2;border-radius:8px;"><p style="margin:0;font-size:12.5px;line-height:1.6;color:#333;">${gstText}</p></div>`)
    await h.sendEmail(c, a.email, 'Payment received: your ' + order.pass_type + ' for ' + SUMMIT_EVENT_NAME, h.noAppOnPhone(html), { unsubscribe: false })

    const teamHtml = `<div style="font-family:Arial,sans-serif;max-width:560px;">
      <p style="font-size:14px;line-height:1.6;color:#333;margin:0 0 14px;"><strong>${esc(a.name)}</strong> (${esc(a.email)}${a.company ? ', ' + esc(a.company) : ''}) has paid online for <strong>${SUMMIT_EVENT_NAME}</strong> through CCAvenue.</p>
      ${rows}
      <p style="font-size:13px;line-height:1.6;color:#555;margin:0;">${!unlocked
        ? 'Their pass was <strong>not</strong> changed, because it had been set to ' + esc(a.badge_type) + ' by hand. Decide what this payment was for, then raise the invoice from Admin, Payments.'
        : receipt
          ? 'The pass is confirmed and payment receipt <strong>' + esc(receipt.invoice_no) + '</strong> was emailed automatically. The GST tax invoice is still to raise: Admin, Payments, &ldquo;Paid online&rdquo;.'
          : 'The pass is confirmed. The payment receipt could <strong>not</strong> be sent automatically. The GST tax invoice is still to raise: Admin, Payments, &ldquo;Paid online&rdquo;.'}</p></div>`
    await h.sendEmail(c, await teamAddress(c), `Paid online, AI Agent Summit: ${a.name}, ${order.pass_type}${upgradeFrom ? ' (moved up from ' + upgradeFrom + ')' : ''}, Rs ${amount}`, teamHtml, { unsubscribe: false })
  } catch (e: any) {
    console.error('summit payment emails failed', order?.order_id, e?.message)
  }
}

async function sendFreePassEmail(c: any, a: any, kind: string) {
  try {
    const esc = h.payEsc
    const info = FREE_PASSES[kind]
    const body = info.review
      ? P(`Thank you for asking for a <strong>${info.label}</strong> for ${SUMMIT_EVENT_NAME}. ${info.label}es are complimentary for people who ${kind === 'buyer' ? 'evaluate AI agents for their organisation' : 'invest in applied AI'}. Our team will check your details and confirm by email.`)
      : P(`Your <strong>Visitor Pass</strong> for ${SUMMIT_EVENT_NAME} is confirmed. It covers the showcase floor all day, and seating in the main hall when seats are free.`)
    const html = summitMail(info.review ? 'Request received' : 'You are registered',
      `<p style="margin:0 0 6px;font-size:15px;color:#333;">Hi <strong>${esc(a.name)}</strong>,</p>` + body +
      h.payRows([['Event', SUMMIT_EVENT_NAME], ['Date', 'Friday 16 April 2027, doors 08:30 IST'], ['Venue', 'World Trade Center, Cuffe Parade, Mumbai']]) +
      P('In the week before the summit we will email your entry pass and the final programme. Want a reserved seat and lunch? The Delegate Pass is on the attend page.') +
      `<div style="text-align:center;margin:0 0 6px;"><a href="https://bharataiinnovation.com/ai-agent-summit/ai-agent-summit-2027.ics" style="display:inline-block;padding:12px 26px;background:#c6ff3d;color:#07080a;text-decoration:none;border-radius:4px;font-weight:bold;font-size:14px;">Save the date</a></div>`)
    await h.sendEmail(c, a.email, info.review ? `We have your ${info.label} request: ${SUMMIT_EVENT_NAME}` : `You are registered: ${SUMMIT_EVENT_NAME}`, h.noAppOnPhone(html), { unsubscribe: false })
    if (info.review) {
      await h.sendEmail(c, await teamAddress(c), `${info.label} request, AI Agent Summit: ${a.name}${a.company ? ', ' + a.company : ''}`,
        `<div style="font-family:Arial,sans-serif;max-width:560px;font-size:14px;line-height:1.6;color:#333;"><p><strong>${esc(a.name)}</strong> asked for a <strong>${info.label}</strong> for ${SUMMIT_EVENT_NAME}.</p>` +
        h.payRows([['Email', esc(a.email)], ['Mobile', esc(a.mobile)], ['Organisation', esc(a.company)], ['Title', esc(a.job_title)], ['City', esc(a.city)]]) +
        `<p style="font-size:13px;color:#555;">Check who they are and reply to confirm. They are listed in Admin, Overview, AI Agent Summit passes.</p></div>`, { unsubscribe: false })
    }
  } catch (e: any) {
    console.error('summit free pass email failed', a?.email, e?.message)
  }
}

// /pay/result for a summit order (index.tsx dispatches here).
export async function summitPayResult(c: any, order: any) {
  if (isSummitPackageOrder(order)) return packagePayResult(c, order)
  if (isSummitGroupOrder(order)) return summitGroupPayResult(c, order)
  if (isSummitMasterclassOrder(order)) return summitMasterclassPayResult(c, order)
  const esc = h.payEsc
  const no = esc(order.order_id)
  const page = (title: string, body: string) => c.html(h.payPage(title, body, 'summit'))
  const back = h.payButton(SUMMIT_PAGE, 'Back to the AI Agent Summit')
  const token = await h.payLinkToken(c, order.order_id)
  const retry = `<button id="again" type="button" style="padding:13px 24px;background:#FF6B00;color:#fff;border:0;border-radius:9px;font-size:15px;font-weight:bold;cursor:pointer;">Try again</button>` +
    `<a href="${SUMMIT_PAGE}" style="margin-left:14px;font-size:13px;color:#555;">Back to the summit page</a>` +
    `<p id="again-msg" style="font-size:13px;color:#B3261E;margin:12px 0 0;min-height:16px;"></p>` +
    `<script>document.getElementById("again").onclick=function(){var b=this,m=document.getElementById("again-msg");b.disabled=true;m.textContent="";` +
    `fetch("/api/agent-summit/pass-again",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({o:${JSON.stringify(token)}})})` +
    `.then(function(r){return r.json().catch(function(){return {};}).then(function(j){return {ok:r.ok,j:j};});})` +
    `.then(function(x){if(x.ok&&x.j.pay_url){location.href=x.j.pay_url;return;}b.disabled=false;m.textContent=x.j.error||"We could not start a new payment. Please try again from the summit page.";})` +
    `.catch(function(){b.disabled=false;m.textContent="Network error. Nothing was charged. Please try again.";});};</script>`

  if (order.status === 'paid') {
    return page('Payment received', h.payH1('Payment received. Thank you.') +
      h.payP(`Your <strong>${esc(order.pass_type)}</strong> for ${SUMMIT_EVENT_NAME} is confirmed.`) +
      h.payRows([
        ['Amount paid', `&#8377;${h.rupees(Number(order.amount_paise))} <span style="font-weight:normal;color:#666;">(includes GST)</span>`],
        ['Order number', no],
        ['CCAvenue reference', esc(order.tracking_id)],
      ]) +
      h.payP('A confirmation and your receipt are on their way to your email, and your GST invoice follows separately. In the week before the summit we will email your entry pass.') +
      h.payButton(SUMMIT_PAGE + 'ai-agent-summit-2027.ics', 'Save the date'))
  }
  if (order.status === 'aborted') {
    return page('Payment cancelled', h.payH1('You cancelled the payment.') +
      h.payP(`Nothing was charged and your ${esc(order.pass_type)} for the AI Agent Summit is still waiting. You can pay whenever you are ready.`) + retry)
  }
  if (order.status === 'awaited') {
    return page('Waiting for your bank', h.payH1('Your bank has not confirmed yet.') +
      h.payP('Please do not pay a second time. If the money has left your account, your pass is confirmed as soon as the bank reports it.') +
      h.payP(`If nothing has changed in a day, write to register@bharataiinnovation.com quoting order <strong>${no}</strong>.`) + back)
  }
  if (order.status === 'mismatch') {
    return page('We are checking this payment', h.payH1('We need to check this payment.') +
      h.payP('The amount the payment gateway reported is not the price of the pass, so the pass has not been issued automatically. Our team has been told and will write to you.') +
      h.payP(`Your order number is <strong>${no}</strong>.`) + back)
  }
  if (order.status === 'created') {
    return page('No answer yet', h.payH1('We have not heard back about this payment.') +
      h.payP('If you completed it, give it a minute and refresh this page. If you did not, nothing was charged.') +
      h.payP(`Your order number is <strong>${no}</strong>.`) + retry)
  }
  const why = String(order.status_message || '').trim()
  return page('Payment not completed', h.payH1('The payment did not go through.') +
    h.payP('No pass has been issued for it. If money left your account, your bank returns it on its own; if it has not come back within a week, write to register@bharataiinnovation.com quoting order <strong>' + no + '</strong>.') +
    (why && why.toLowerCase() !== 'null' ? h.payP('The payment gateway said: ' + esc(why)) : '') + retry)
}

// ---- input helpers ----

const text = (v: unknown, max: number) => String(v ?? '').replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, max)

async function ipOver(c: any, action: string, limit: number): Promise<boolean> {
  const ip = String(c.req.header('CF-Connecting-IP') || '').slice(0, 64)
  if (!ip) return false
  const recent = await c.env.DB.prepare(
    "SELECT COUNT(*) AS n FROM admin_audit WHERE action = ? AND ip = ? AND created_at > datetime('now', '-1 hour')"
  ).bind(action, ip).first().catch(() => null) as any
  return Number(recent?.n || 0) >= limit
}

async function ensureSummitEvent(c: any) {
  // attendees.event_id and inquiries.event_id have foreign keys in production: the first
  // registration brings event 3 into being, as Delhi's first buyer did for event 2.
  await c.env.DB.prepare(
    "INSERT OR IGNORE INTO events (id, title, event_type, venue, start_date, end_date) VALUES (?, ?, 'conference', 'World Trade Center Mumbai', '2027-04-16', '2027-04-16')"
  ).bind(SUMMIT_EVENT_ID, SUMMIT_EVENT_NAME).run()
}

function splitName(b: any): string {
  const full = text(b.name, 120)
  if (full) return full
  return (text(b.first_name, 60) + ' ' + text(b.last_name, 60)).trim()
}

const app = new Hono<{ Bindings: any }>()

// The summit's own domain shows the summit at its root. Reached only once '/' is in
// FORCE_DYNAMIC (see SUMMIT_HOSTS); every other host gets the static file unchanged.
app.get('/', async (c, next) => {
  const host = String(c.req.header('host') || '').toLowerCase().replace(/:\d+$/, '')
  if (!SUMMIT_HOSTS.includes(host)) {
    if (c.env.ASSETS) return c.env.ASSETS.fetch(c.req.raw)
    return next()
  }
  const url = new URL(c.req.url)
  url.pathname = SUMMIT_PAGE
  return c.env.ASSETS.fetch(new Request(url.toString(), c.req.raw))
})

// ---- passes ----

app.post('/api/agent-summit/pass', async (c) => {
  const b = await c.req.json().catch(() => ({})) as any
  const key = String(b.pass || '').toLowerCase()
  const free = FREE_PASSES[key]
  const paidType = PAID_PASSES[key]
  if (!free && !paidType) return c.json({ ok: false, error: 'Choose a pass.', errors: [{ field: 'pass', message: 'Choose a pass.' }] }, 400)
  if (paidType && !(await h.onlinePaymentsOn(c))) {
    return c.json({ ok: false, error: 'Online payment is not available just now. Nothing was charged. Please try again in a little while, or write to register@bharataiinnovation.com.', code: 'not_configured' }, 503)
  }
  const name = splitName(b)
  const email = text(b.email, 160).toLowerCase()
  const mobile = text(b.mobile || b.phone, 20)
  const company = text(b.organization || b.company, 160)
  const job_title = text(b.job_title, 120)
  const city = text(b.city, 80)
  const industry = text(b.industry, 80)
  const academic = paidType === 'Academic Pass'

  const errors: { field: string; message: string }[] = []
  if (!text(b.first_name, 60) && !text(b.name, 120)) errors.push({ field: 'first_name', message: 'First name is required.' })
  if (!text(b.last_name, 60) && !text(b.name, 120)) errors.push({ field: 'last_name', message: 'Last name is required.' })
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.push({ field: 'email', message: 'Please check your email. It should look like name@example.com.' })
  if (mobile.replace(/\D/g, '').length < 10) errors.push({ field: 'phone', message: 'Please check your mobile number. It needs at least 10 digits.' })
  if ((paidType || (free && free.review)) && !company) errors.push({ field: 'organization', message: academic ? 'Your college is required.' : 'Your organisation is required for this pass.' })
  if (((free && free.review) || (paidType && !academic)) && !job_title) errors.push({ field: 'job_title', message: 'Your job title is required for this pass.' })
  if (!['yes', 'on', 'true', '1'].includes(String(b.consent || '').toLowerCase())) errors.push({ field: 'consent', message: 'Please agree to the terms and privacy policy to continue.' })
  if (errors.length) return c.json({ ok: false, error: errors.length === 1 ? errors[0].message : 'Please check the highlighted fields.', errors }, 400)
  const typo = h.emailTypo(email)
  if (typo) return c.json({ ok: false, error: typo.reason, code: 'email_typo', suggestion: typo.fixed || '', errors: [{ field: 'email', message: typo.reason }] }, 400)
  if (await ipOver(c, paidType ? 'summit.pay' : 'summit.register', SUMMIT_PER_IP_HOUR)) {
    return c.json({ ok: false, error: 'Too many attempts from this connection. Please try again in an hour, or write to register@bharataiinnovation.com.' }, 429)
  }
  const billing = paidType && b.billing !== undefined ? h.cleanBilling(b.billing) : undefined
  if (billing && 'error' in billing) return c.json({ ok: false, error: billing.error }, 400)

  const pick = () => c.env.DB.prepare('SELECT * FROM attendees WHERE event_id = ? AND email = ?').bind(SUMMIT_EVENT_ID, email).first() as Promise<any>
  let a = await pick()
  const wantBadge = paidType || free.label
  if (a) {
    // No sign-in on this form: the mobile they registered with is what lets them go on.
    if (h.mobileKey(a.mobile) !== h.mobileKey(mobile)) {
      return c.json({ ok: false, error: email + ' is already registered for the AI Agent Summit with another mobile number. Please use that number, or write to register@bharataiinnovation.com.', code: 'email_registered' }, 409)
    }
    if (free) {
      return c.json({ ok: true, already: true, reference: 'AAS27-' + a.id, pass: a.badge_type, message: 'You are already registered for the AI Agent Summit with this email (' + a.badge_type + '). Your reference is AAS27-' + a.id + '.' })
    }
    const refused = summitPayRefusal(a, paidType)
    if (refused) return c.json({ ok: false, error: refused, code: 'already_confirmed' }, 409)
    if (String(a.payment_status || '').toLowerCase() !== 'paid' || h.consts().FREE_BADGE_RE.test(String(a.badge_type || '')) || /^(Buyer|Investor) Pass$/.test(String(a.badge_type || ''))) {
      await c.env.DB.prepare("UPDATE attendees SET badge_type = ?, payment_status = 'pending' WHERE id = ? AND event_id = ?").bind(paidType, a.id, SUMMIT_EVENT_ID).run()
      a = { ...a, badge_type: paidType, payment_status: 'pending' }
    }
  } else {
    const holder = await h.mobileHolder(c, SUMMIT_EVENT_ID, mobile)
    if (holder) return c.json({ ok: false, error: 'This mobile number is already registered for the AI Agent Summit with ' + h.maskEmail(holder.email) + '. Please use your own mobile number.', code: 'mobile_registered', errors: [{ field: 'phone', message: 'This mobile number is already registered with another email.' }] }, 409)
    await ensureSummitEvent(c)
    try {
      const made = await c.env.DB.prepare(
        `INSERT INTO attendees (event_id, name, email, company, job_title, mobile, city, industry, lunch_inclusion, badge_type, payment_status, registration_source, registration_date)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'No', ?, ?, ?, datetime('now'))`
      ).bind(SUMMIT_EVENT_ID, name, email, company, academic ? '' : job_title, mobile, city, industry, wantBadge,
        // A free pass owes nothing ('paid', as Mumbai's free Visitor rows); a paid one waits for the gateway.
        paidType ? 'pending' : 'paid',
        h.sanitizeSource(b.registration_source) || (paidType ? 'agent-summit' : free.source)).run()
      a = await c.env.DB.prepare('SELECT * FROM attendees WHERE id = ?').bind(made.meta.last_row_id).first()
    } catch (e: any) {
      if (!String(e?.message || '').includes('UNIQUE')) {
        console.error('summit register failed', email, e?.message)
        await h.audit(c, 'summit.register_failed', 'attendee', null, { email, error: String(e?.message || e).slice(0, 300) }, { actor: 'public registration', kind: 'public' })
        return c.json({ ok: false, error: 'We could not save your details. Nothing was charged. Please try again.' }, 500)
      }
      a = await pick()
    }
  }
  if (h.saveGoals) await h.saveGoals(c, a.id, b.networking_goals)

  if (free) {
    await h.audit(c, 'summit.register', 'attendee', a.id, { pass: free.label, review: free.review }, { actor: 'public registration', kind: 'public' })
    const mails = sendFreePassEmail(c, a, key)
    try { c.executionCtx.waitUntil(mails) } catch { await mails }
    return c.json({
      ok: true, reference: 'AAS27-' + a.id, pass: free.label, status: free.review ? 'under_review' : 'confirmed',
      message: free.review
        ? `Thank you. ${free.label}es are complimentary for people who ${key === 'buyer' ? 'evaluate AI agents for their organisation' : 'invest in applied AI'}. Our team will check your details and confirm by email. Your reference is AAS27-${a.id}.`
        : `Your Visitor Pass is confirmed. We will email your entry pass in the week before the summit. Your reference is AAS27-${a.id}.`,
    }, 201)
  }

  if (billing) await h.saveBilling(c, a.id, billing.billing)
  const r = await startSummitOrder(c, a, paidType)
  if ('error' in r) return c.json({ ok: false, error: r.error }, r.status as any)
  return c.json({ ok: true, reference: 'AAS27-' + a.id, pass: paidType, status: 'payment_pending', message: 'Taking you to secure checkout.', ...r }, 201)
})

// Try again, from the result page: the signed link stands in for a session.
app.post('/api/agent-summit/pass-again', async (c) => {
  if (!(await h.onlinePaymentsOn(c))) return c.json({ error: 'Online payment is not available just now. Nothing was charged. Please try again in a little while.' }, 503)
  const b = await c.req.json().catch(() => ({})) as any
  const order = await h.orderFromLinkToken(c, String(b.o || ''))
  if (!order || !isSummitOrder(order)) return c.json({ error: 'That link is not valid. Please start again from the summit page.' }, 400)
  const a = await c.env.DB.prepare('SELECT * FROM attendees WHERE id = ? AND event_id = ?').bind(order.attendee_id, SUMMIT_EVENT_ID).first() as any
  if (!a) return c.json({ error: 'That link is not valid. Please start again from the summit page.' }, 400)
  const r = await startSummitOrder(c, a, String(order.pass_type))
  if ('error' in r) return c.json({ error: r.error }, r.status as any)
  return c.json(r, 201)
})

// ---- showcase applications and sponsor enquiries: rows on the Inquiries desk ----

async function saveInquiry(c: any, row: { type: string; name: string; email: string; phone: string; organization: string; subject: string; message: string; metadata: any }) {
  const r = await c.env.DB.prepare(
    `INSERT INTO inquiries (event_id, inquiry_type, name, email, phone, organization, subject, message, metadata) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(row.type, row.name, row.email, row.phone, row.organization, row.subject, row.message, JSON.stringify(withPlace(c, row.metadata))).run()
  const id = r.meta.last_row_id
  const saved = { id, inquiry_type: row.type, name: row.name, email: row.email, phone: row.phone, organization: row.organization, subject: row.subject, message: row.message }
  const notify = h.notifyTeam(c, saved).catch((e: any) => console.error('summit notify failed', e?.message))
  try { c.executionCtx.waitUntil(notify) } catch { await notify }
  return id
}

app.post('/api/agent-summit/apply', async (c) => {
  const b = await c.req.json().catch(() => ({})) as any
  const pkg = String(b.package || '')
  const category = String(b.category || '')
  const errors: { field: string; message: string }[] = []
  const company = text(b.company, 120)
  const agent = text(b.agent_name, 80)
  const summary = text(b.agent_summary, 700)
  const contact = text(b.contact_name, 100)
  const email = text(b.email, 160).toLowerCase()
  const phone = text(b.phone, 30)
  const sqft = Math.floor(Number(String(b.booth_sqft ?? '').replace(/[^\d.]/g, '')) || 0)
  if (!SHOWCASE_PACKAGES[pkg]) errors.push({ field: 'package', message: 'Choose a showcase package.' })
  if (pkg === 'custom') {
    if (Date.now() > CUSTOM_BOOK_BY) errors.push({ field: 'package', message: 'Custom booths closed on 15 February 2027. Choose another package, or write to register@bharataiinnovation.com.' })
    else if (sqft < CUSTOM_MIN_SQFT || sqft > CUSTOM_MAX_SQFT) errors.push({ field: 'booth_sqft', message: 'Enter the booth size you want, from 200 to 2,000 sq ft. For a larger one, write to register@bharataiinnovation.com.' })
  }
  if (company.length < 2) errors.push({ field: 'company', message: 'Company name is required.' })
  if (agent.length < 2) errors.push({ field: 'agent_name', message: 'Agent or product name is required.' })
  if (!AGENT_CATEGORIES[category]) errors.push({ field: 'category', message: 'Choose the category that fits your agent best.' })
  if (summary.length < 30) errors.push({ field: 'agent_summary', message: summary ? 'The description of your agent needs at least 30 characters.' : 'The description of your agent is required.' })
  if (!STAGES[String(b.stage || '')]) errors.push({ field: 'stage', message: 'Tell us how far along the product is.' })
  if (contact.length < 2) errors.push({ field: 'contact_name', message: 'Your name is required.' })
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.push({ field: 'email', message: 'Enter a valid email address.' })
  if (phone.replace(/\D/g, '').length < 8) errors.push({ field: 'phone', message: 'Enter a valid phone number.' })
  if (!['yes', 'on', 'true', '1'].includes(String(b.consent || '').toLowerCase())) errors.push({ field: 'consent', message: 'Please agree to the terms and privacy policy to continue.' })
  if (errors.length) return c.json({ ok: false, error: errors.length === 1 ? errors[0].message : 'Please check the highlighted fields.', errors }, 400)
  if (text(b.website_confirm, 200)) return c.json({ ok: true, reference: 'AAS27-RECEIVED', message: 'Thank you.' })
  if (await ipOver(c, 'summit.apply', 20)) return c.json({ ok: false, error: 'Too many applications from this connection. Please try again in an hour, or write to register@bharataiinnovation.com.' }, 429)

  const dupe = await c.env.DB.prepare(
    "SELECT id FROM inquiries WHERE inquiry_type = 'agent_showcase' AND lower(email) = ? AND lower(COALESCE(json_extract(metadata, '$.agent_name'), '')) = lower(?) LIMIT 1"
  ).bind(email, agent).first().catch(() => null) as any
  if (dupe) {
    return c.json({ ok: true, already: true, reference: 'AAS27-A' + dupe.id, message: `We already have an application for ${agent} from this email (reference AAS27-A${dupe.id}). Reply to our email if you need to change anything.` })
  }
  const priceText = pkg === 'custom'
    ? `${inrText(sqft)} sq ft at Rs ${inrText(CUSTOM_RATE_INR)} per sq ft: Rs ${inrText(sqft * CUSTOM_RATE_INR)}`
    : SHOWCASE_PACKAGES[pkg].price
  const meta = {
    edition: EDITION, package: pkg, package_label: SHOWCASE_PACKAGES[pkg].label, package_price: priceText,
    booth_sqft: pkg === 'custom' ? sqft : undefined,
    agent_name: agent, category, category_label: AGENT_CATEGORIES[category], stage: String(b.stage), stage_label: STAGES[String(b.stage)],
    website: text(b.website, 300), demo_url: text(b.demo_url, 300), live_demo: text(b.live_demo, 700), customers: text(b.customers, 300),
    founded_year: text(b.founded_year, 4), team_size: text(b.team_size, 20), city: text(b.city, 80), contact_role: text(b.contact_role, 100),
    heard_from: text(b.heard_from, 120), page: 'ai-agent-summit/showcase',
    languages: (Array.isArray(b.languages) ? b.languages : b.languages ? [b.languages] : []).map(String).filter((k: string) => AGENT_LANGUAGES[k]).slice(0, 12),
    // The agent directory (27 Nov 2026): every package includes a listing once it is paid, so a
    // company is listed unless it ticks "Keep us out of the public directory".
    summary, directory_ok: !agreed(b.directory_off),
  }
  const message = [
    summary,
    '',
    'Package: ' + SHOWCASE_PACKAGES[pkg].label + ' (' + priceText + ' + GST)',
    'Category: ' + AGENT_CATEGORIES[category],
    'Stage: ' + STAGES[String(b.stage)],
    meta.live_demo ? 'Live demo plan: ' + meta.live_demo : '',
    meta.demo_url ? 'Demo link: ' + meta.demo_url : '',
    meta.website ? 'Website: ' + meta.website : '',
    meta.customers ? 'Customers or pilots: ' + meta.customers : '',
    meta.languages.length ? 'Languages: ' + meta.languages.map((k: string) => AGENT_LANGUAGES[k]).join(', ') : '',
    [meta.founded_year && 'Founded ' + meta.founded_year, meta.team_size && 'team ' + meta.team_size, meta.city].filter(Boolean).join(', '),
    meta.contact_role ? 'Contact role: ' + meta.contact_role : '',
    meta.directory_ok ? '' : 'Agent directory: keep us out of it',
  ].filter((l, i) => l !== '' || i === 1).join('\n').slice(0, 4000)
  const id = await saveInquiry(c, {
    type: 'agent_showcase', name: contact, email, phone, organization: company,
    subject: `AI Agent Summit 2027 · Showcase: ${agent} (${SHOWCASE_PACKAGES[pkg].label})`, message, metadata: meta,
  })
  await h.audit(c, 'summit.apply', 'inquiry', id, { package: pkg, agent }, { actor: 'public registration', kind: 'public' })
  return c.json({ ok: true, reference: 'AAS27-A' + id, message: `Application received for ${agent}. The evaluation committee reviews every application and will reply by email. Your reference is AAS27-A${id}.` }, 201)
})

const TIERS: Record<string, string> = { presenting: 'Presenting Partner (Rs 20,00,000)', platinum: 'Platinum (Rs 10,00,000)', gold: 'Gold (Rs 5,00,000)', 'add-on': 'An add-on or extra floor space', challenge: 'AI Agent Challenge partner', break: 'Break the agent booth partner' }

app.post('/api/agent-summit/enquire', async (c) => {
  const b = await c.req.json().catch(() => ({})) as any
  const name = text(b.name, 100)
  const email = text(b.email, 160).toLowerCase()
  const errors: { field: string; message: string }[] = []
  if (name.length < 2) errors.push({ field: 'name', message: 'Your name is required.' })
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.push({ field: 'email', message: 'Enter a valid email address.' })
  if (!['yes', 'on', 'true', '1'].includes(String(b.consent || '').toLowerCase())) errors.push({ field: 'consent', message: 'Please agree to the terms and privacy policy to continue.' })
  if (errors.length) return c.json({ ok: false, error: errors.length === 1 ? errors[0].message : 'Please check the highlighted fields.', errors }, 400)
  if (text(b.website_confirm, 200)) return c.json({ ok: true, reference: 'AAS27-RECEIVED', message: 'Thank you.' })
  if (await ipOver(c, 'summit.enquire', 20)) return c.json({ ok: false, error: 'Too many enquiries from this connection. Please try again in an hour.' }, 429)
  const tier = TIERS[String(b.tier || '')] || 'Not sure yet'
  const company = text(b.company, 120)
  const id = await saveInquiry(c, {
    type: 'sponsorship', name, email, phone: text(b.phone, 30), organization: company,
    subject: `AI Agent Summit 2027 · Partner: ${tier}`,
    message: [text(b.message, 2000), '', 'Interested in: ' + tier, text(b.job_title, 100) ? 'Title: ' + text(b.job_title, 100) : ''].filter(Boolean).join('\n'),
    metadata: { edition: EDITION, tier: String(b.tier || ''), job_title: text(b.job_title, 100), page: 'ai-agent-summit/partners' },
  })
  await h.audit(c, 'summit.enquire', 'inquiry', id, { tier: String(b.tier || '') }, { actor: 'public registration', kind: 'public' })
  return c.json({ ok: true, reference: 'AAS27-E' + id, message: `Thank you, ${titledName(name) || name}. Our partnerships team will reply by email with the partner deck and what is still open. Your reference is AAS27-E${id}.` }, 201)
})

// ---- The AI Agent Challenge and the problem board (26 Nov 2026) ----
// The organiser said yes to both: an online challenge before the summit, whose five
// finalists present free on the main stage at 19:00 on the day, and a board of real tasks
// that buyers want an agent for. A team is an inquiry 'agent_challenge', a problem an
// inquiry 'agent_problem', both on the Inquiries desk with the summit's other rows.
// Nothing goes on the public board until the team has read it and told the sender.
const CHALLENGE_REGISTER_BY = Date.parse('2027-01-31T23:59:59+05:30')
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const agreed = (v: unknown) => ['yes', 'on', 'true', '1'].includes(String(v || '').toLowerCase())
export const PROBLEM_SECTORS: Record<string, string> = {
  banking: 'Banking and financial services', insurance: 'Insurance', manufacturing: 'Manufacturing', retail: 'Retail and consumer goods',
  healthcare: 'Healthcare', it: 'IT and software', logistics: 'Logistics and travel', government: 'Government and public services', other: 'Another sector',
}

app.post('/api/agent-summit/challenge', async (c) => {
  const b = await c.req.json().catch(() => ({})) as any
  if (Date.now() > CHALLENGE_REGISTER_BY) {
    return c.json({ ok: false, error: 'Team registration for the AI Agent Challenge closed on 31 January 2027. For anything else, write to register@bharataiinnovation.com.' }, 400)
  }
  const team = text(b.team_name, 80)
  const name = text(b.name, 100)
  const email = text(b.email, 160).toLowerCase()
  const phone = text(b.phone, 30)
  const members = Math.floor(Number(b.members) || 0)
  const idea = text(b.idea, 700)
  const errors: { field: string; message: string }[] = []
  if (team.length < 2) errors.push({ field: 'team_name', message: 'Your team name is required.' })
  if (name.length < 2) errors.push({ field: 'name', message: 'Your name is required.' })
  if (!EMAIL_RE.test(email)) errors.push({ field: 'email', message: 'Enter a valid email address.' })
  if (phone.replace(/\D/g, '').length < 8) errors.push({ field: 'phone', message: 'Enter a valid phone number.' })
  if (members < 1 || members > 4) errors.push({ field: 'members', message: 'A team has one to four people.' })
  if (idea.length < 30) errors.push({ field: 'idea', message: idea ? 'Tell us a little more: at least 30 characters.' : 'Tell us what your agent will do.' })
  if (!agreed(b.eligible)) errors.push({ field: 'eligible', message: 'The challenge is for teams that have not raised outside funding.' })
  if (!agreed(b.consent)) errors.push({ field: 'consent', message: 'Please agree to the terms and privacy policy to continue.' })
  if (errors.length) return c.json({ ok: false, error: errors.length === 1 ? errors[0].message : 'Please check the highlighted fields.', errors }, 400)
  if (text(b.website_confirm, 200)) return c.json({ ok: true, reference: 'AAS27-RECEIVED', message: 'Thank you.' })
  if (await ipOver(c, 'summit.challenge', 20)) return c.json({ ok: false, error: 'Too many registrations from this connection. Please try again in an hour, or write to register@bharataiinnovation.com.' }, 429)
  const dupe = await c.env.DB.prepare(
    "SELECT id FROM inquiries WHERE inquiry_type = 'agent_challenge' AND lower(email) = ? AND lower(COALESCE(json_extract(metadata, '$.team_name'), '')) = lower(?) LIMIT 1"
  ).bind(email, team).first().catch(() => null) as any
  if (dupe) return c.json({ ok: true, already: true, reference: 'AAS27-C' + dupe.id, message: `Team ${team} is already registered from this email. Your reference is AAS27-C${dupe.id}.` })
  const meta = {
    edition: EDITION, kind: 'challenge', team_name: team, members, idea,
    org: text(b.org, 120), city: text(b.city, 80), problem: text(b.problem, 200), page: 'ai-agent-summit/challenge',
  }
  const message = [
    idea,
    '',
    'Team: ' + team + ' (' + members + (members === 1 ? ' person' : ' people') + ')',
    meta.org ? 'College or company: ' + meta.org : '',
    meta.city ? 'City: ' + meta.city : '',
    meta.problem ? 'Problem from the board: ' + meta.problem : '',
  ].filter((l, i) => l !== '' || i === 1).join('\n')
  const id = await saveInquiry(c, {
    type: 'agent_challenge', name, email, phone, organization: meta.org || team,
    subject: `AI Agent Summit 2027 · Challenge: ${team}`, message, metadata: meta,
  })
  await h.audit(c, 'summit.challenge', 'inquiry', id, { team, members }, { actor: 'public registration', kind: 'public' })
  return c.json({ ok: true, reference: 'AAS27-C' + id, message: `Team ${team} is registered for the AI Agent Challenge. We will email the full brief and how to submit to ${email}. Your reference is AAS27-C${id}.` }, 201)
})

app.post('/api/agent-summit/problem', async (c) => {
  const b = await c.req.json().catch(() => ({})) as any
  const name = text(b.name, 100)
  const email = text(b.email, 160).toLowerCase()
  const company = text(b.company, 120)
  const sector = String(b.sector || '')
  const problem = text(b.problem, 1500)
  const errors: { field: string; message: string }[] = []
  if (name.length < 2) errors.push({ field: 'name', message: 'Your name is required.' })
  if (!EMAIL_RE.test(email)) errors.push({ field: 'email', message: 'Enter a valid email address.' })
  if (company.length < 2) errors.push({ field: 'company', message: 'Your company is required. You can keep it off the board.' })
  if (!PROBLEM_SECTORS[sector]) errors.push({ field: 'sector', message: 'Choose the sector closest to yours.' })
  if (problem.length < 30) errors.push({ field: 'problem', message: problem ? 'Tell us a little more: at least 30 characters.' : 'Describe the task you want an agent to do.' })
  if (!agreed(b.consent)) errors.push({ field: 'consent', message: 'Please agree to the terms and privacy policy to continue.' })
  if (errors.length) return c.json({ ok: false, error: errors.length === 1 ? errors[0].message : 'Please check the highlighted fields.', errors }, 400)
  if (text(b.website_confirm, 200)) return c.json({ ok: true, reference: 'AAS27-RECEIVED', message: 'Thank you.' })
  if (await ipOver(c, 'summit.problem', 20)) return c.json({ ok: false, error: 'Too many problems from this connection. Please try again in an hour, or write to register@bharataiinnovation.com.' }, 429)
  const dupe = await c.env.DB.prepare(
    "SELECT id FROM inquiries WHERE inquiry_type = 'agent_problem' AND lower(email) = ? AND COALESCE(json_extract(metadata, '$.problem'), '') = ? LIMIT 1"
  ).bind(email, problem).first().catch(() => null) as any
  if (dupe) return c.json({ ok: true, already: true, reference: 'AAS27-P' + dupe.id, message: `We already have this problem from you. Your reference is AAS27-P${dupe.id}.` })
  const showName = agreed(b.show_name)
  const meta = {
    edition: EDITION, kind: 'problem', sector, sector_label: PROBLEM_SECTORS[sector], problem, volume: text(b.volume, 300),
    job_title: text(b.job_title, 100), show_name: showName, page: 'ai-agent-summit/problems',
  }
  const message = [
    problem,
    '',
    meta.volume ? 'How often or how much: ' + meta.volume : '',
    'Sector: ' + PROBLEM_SECTORS[sector],
    'Company name on the board: ' + (showName ? 'yes' : 'no, keep it off'),
    meta.job_title ? 'Title: ' + meta.job_title : '',
  ].filter((l, i) => l !== '' || i === 1).join('\n')
  const id = await saveInquiry(c, {
    type: 'agent_problem', name, email, phone: text(b.phone, 30), organization: company,
    subject: `AI Agent Summit 2027 · Problem: ${problem.length > 60 ? problem.slice(0, 57).trim() + '...' : problem}`, message, metadata: meta,
  })
  await h.audit(c, 'summit.problem', 'inquiry', id, { sector, show_name: showName }, { actor: 'public registration', kind: 'public' })
  return c.json({ ok: true, reference: 'AAS27-P' + id, message: `Thank you, ${titledName(name) || name}. We read every problem before it goes on the board, and we will email you when yours is published. Your reference is AAS27-P${id}.` }, 201)
})

// ==================== On the day (26 Nov 2026) ====================
// The organiser said "go ahead" to what the home page promises for 16 April:
// - Scored by the room: after a slot, everyone with a vote scores it on their phone, through a
//   personal link (no app needed). Who votes: Delegate, VIP, Academic, Buyer and Investor passes,
//   paid or (Buyer and Investor) confirmed; the same passes the Attend page gives a vote.
// - Break the agent: the team records each break a company confirms at the booth.
// - The hall screens: /ai-agent-summit/screen reads GET /api/agent-summit/leaderboard.
// - The problem board: the team publishes a problem from Admin; the page reads the published ones.
// - Agents of India 2027: totals from applications and challenge teams, public only once the
//   team switches it on (app_settings summit_report_public = '1'), on the day.
// Tables: migrations/0067_summit_day.sql. Until it runs, these routes answer ready: false.
const VOTER_BADGES = ['Delegate Pass', 'VIP Pass', 'Academic Pass', 'Buyer Pass', 'Investor Pass']
const SCORE_MIN_VOTES = 5
const REPORT_KEY = 'summit_report_public'
const REPORT_MIN = 3
export const AGENT_LANGUAGES: Record<string, string> = {
  en: 'English', hi: 'Hindi', mr: 'Marathi', ta: 'Tamil', te: 'Telugu', bn: 'Bengali', kn: 'Kannada',
  gu: 'Gujarati', ml: 'Malayalam', pa: 'Punjabi', or: 'Odia', ur: 'Urdu',
}
const VOTE_PAGE = 'https://aiagentssummit.org/ai-agent-summit/vote'
const noTable = (e: any) => /no such table/i.test(String(e?.message || e))
const firstName = (n: unknown) => String(n || '').trim().split(/\s+/)[0] || 'there'
// A pass that is settled (2 Dec 2026): paid for, or given free by the organisers ('waived',
// what Complimentary in Admin, Add Attendee and Bulk Upload write). Only 'paid' counted, so a
// complimentary Delegate or VIP got no entry pass, no app, no vote, no walk and was told
// "not paid yet" for a masterclass.
const SETTLED_PAY_SQL = "lower(trim(COALESCE(a.payment_status, ''))) IN ('paid', 'waived')"
const settledPay = (a: any): boolean => ['paid', 'waived'].includes(String(a?.payment_status || '').trim().toLowerCase())
const SETTLED_VOTER_SQL = `a.badge_type IN ('Delegate Pass', 'VIP Pass', 'Academic Pass', 'Buyer Pass', 'Investor Pass')
  AND ((a.badge_type IN ('Buyer Pass', 'Investor Pass') AND ${"EXISTS (SELECT 1 FROM admin_audit au WHERE au.action = 'summit.confirm' AND CAST(au.entity_id AS TEXT) = CAST(a.id AS TEXT))"})
    OR (a.badge_type NOT IN ('Buyer Pass', 'Investor Pass') AND ${SETTLED_PAY_SQL}))`

async function voterById(c: any, id: number): Promise<any | null> {
  if (!(id > 0)) return null
  return await c.env.DB.prepare(
    `SELECT a.id, a.name, a.email, a.badge_type FROM attendees a WHERE a.id = ? AND a.event_id = ? AND ${SETTLED_VOTER_SQL}`
  ).bind(id, SUMMIT_EVENT_ID).first().catch(() => null)
}
async function voteToken(c: any, id: number): Promise<string> {
  const sig = await h.sign(c, 'summit-vote:' + id)
  return sig ? id + '.' + sig.slice(0, 32) : ''
}
async function voterFromToken(c: any, t: unknown): Promise<any | null> {
  const m = /^(\d{1,9})\.([0-9a-f]{32})$/.exec(String(t || ''))
  if (!m) return null
  const want = await voteToken(c, Number(m[1]))
  if (!want || want.length !== m[0].length) return null
  let diff = 0
  for (let i = 0; i < want.length; i++) diff |= want.charCodeAt(i) ^ m[0].charCodeAt(i)
  return diff === 0 ? await voterById(c, Number(m[1])) : null
}
async function sendVoteLink(c: any, a: any): Promise<boolean> {
  const t = await voteToken(c, Number(a.id))
  if (!t) return false
  const url = VOTE_PAGE + '?t=' + t
  const esc = h.payEsc
  const html = summitMail('Your vote on the day',
    `<p style="margin:0 0 6px;font-size:15px;color:#333;">Hi <strong>${esc(firstName(a.name))}</strong>,</p>` +
    P(`Your ${esc(a.badge_type)} comes with a vote. After each ten-minute slot, open this link on your phone and score the demo on three questions: did it work, would you use it, and was it clear. The room's scores go up on the stage screens and count towards Best Agent of the Summit.`) +
    `<div style="text-align:center;margin:6px 0 18px;"><a href="${esc(url)}" style="display:inline-block;padding:13px 28px;background:#c6ff3d;color:#07080a;text-decoration:none;border-radius:4px;font-weight:bold;font-size:15px;">Open my voting page</a></div>` +
    P('The link is yours alone, so please do not forward it. Keep this email: the same link works all day.'))
  await h.sendEmail(c, a.email, `Your voting link: ${SUMMIT_EVENT_NAME}`, h.noAppOnPhone(html), { unsubscribe: false })
  return true
}

// Anyone can ask; only an email with a pass that votes gets a link, and the answer is the same either way.
app.post('/api/agent-summit/vote-link', async (c) => {
  const b = await c.req.json().catch(() => ({})) as any
  const email = text(b.email, 160).toLowerCase()
  if (!EMAIL_RE.test(email)) return c.json({ ok: false, error: 'Enter the email you registered with.', errors: [{ field: 'email', message: 'Enter the email you registered with.' }] }, 400)
  if (text(b.website_confirm, 200)) return c.json({ ok: true, message: 'Thank you.' })
  if (await ipOver(c, 'summit.vote_link', 10)) return c.json({ ok: false, error: 'Too many requests from this connection. Please try again in an hour.' }, 429)
  const rows = ((await c.env.DB.prepare('SELECT id FROM attendees WHERE event_id = ? AND lower(email) = ? ORDER BY id DESC LIMIT 5').bind(SUMMIT_EVENT_ID, email).all()) as any).results || []
  let sent = false
  for (const r of rows) {
    const v = await voterById(c, Number(r.id))
    if (v) { sent = await sendVoteLink(c, v).catch((e: any) => { console.error('vote link failed', e?.message); return false }); break }
  }
  await h.audit(c, 'summit.vote_link', 'attendee', null, { email: h.maskEmail(email), sent }, { actor: 'public registration', kind: 'public' })
  return c.json({ ok: true, message: 'If that email has a pass that comes with a vote, your voting link is on its way. Check your inbox in a minute.' })
})

app.get('/api/agent-summit/vote', async (c) => {
  c.header('Cache-Control', 'no-store')
  const v = await voterFromToken(c, c.req.query('t'))
  if (!v) return c.json({ ok: false, error: 'This voting link is not valid. Ask for a new one with the email you registered with.' }, 403)
  try {
    const open = ((await c.env.DB.prepare(
      `SELECT s.id, s.company, s.agent, sc.worked, sc.would_use, sc.clear FROM summit_slots s
         LEFT JOIN summit_scores sc ON sc.slot_id = s.id AND sc.attendee_id = ?
        WHERE s.state = 'open' ORDER BY s.position, s.id`
    ).bind(v.id).all()) as any).results || []
    const done = await c.env.DB.prepare('SELECT COUNT(*) AS n FROM summit_scores WHERE attendee_id = ?').bind(v.id).first() as any
    return c.json({ ok: true, ready: true, name: firstName(v.name), pass: v.badge_type, scored: Number(done?.n || 0),
      open: open.map((s: any) => ({ id: s.id, company: s.company, agent: s.agent, mine: s.worked ? { worked: s.worked, would_use: s.would_use, clear: s.clear } : null })) })
  } catch (e) {
    if (noTable(e)) return c.json({ ok: true, ready: false, name: firstName(v.name), pass: v.badge_type, scored: 0, open: [] })
    throw e
  }
})

app.post('/api/agent-summit/vote', async (c) => {
  const b = await c.req.json().catch(() => ({})) as any
  const v = await voterFromToken(c, b.t)
  if (!v) return c.json({ ok: false, error: 'This voting link is not valid. Ask for a new one with the email you registered with.' }, 403)
  const sid = Math.floor(Number(b.slot_id) || 0)
  const score = (x: unknown) => { const n = Math.floor(Number(x)); return n >= 1 && n <= 5 ? n : 0 }
  const w = score(b.worked), u = score(b.would_use), cl = score(b.clear)
  if (!w || !u || !cl) return c.json({ ok: false, error: 'Give each of the three questions a score from 1 to 5.' }, 400)
  try {
    const slot = await c.env.DB.prepare('SELECT id, state FROM summit_slots WHERE id = ?').bind(sid).first() as any
    if (!slot) return c.json({ ok: false, error: 'That slot is not on the list.' }, 404)
    if (slot.state !== 'open') return c.json({ ok: false, closed: true, error: 'Scoring for this slot has closed.' }, 409)
    await c.env.DB.prepare(
      `INSERT INTO summit_scores (slot_id, attendee_id, worked, would_use, clear) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(slot_id, attendee_id) DO UPDATE SET worked = excluded.worked, would_use = excluded.would_use, clear = excluded.clear, updated_at = CURRENT_TIMESTAMP`
    ).bind(sid, v.id, w, u, cl).run()
    return c.json({ ok: true })
  } catch (e) {
    if (noTable(e)) return c.json({ ok: false, error: 'Scoring is not open yet.' }, 409)
    throw e
  }
})

async function leaderboard(c: any) {
  const db = c.env.DB
  const rows = ((await db.prepare(
    `SELECT s.id, s.company, s.agent, s.state, COUNT(sc.attendee_id) AS votes,
            AVG(sc.worked) AS worked, AVG(sc.would_use) AS would_use, AVG(sc.clear) AS clear
       FROM summit_slots s LEFT JOIN summit_scores sc ON sc.slot_id = s.id GROUP BY s.id`
  ).all()) as any).results || []
  const r1 = (x: any) => Math.round(Number(x || 0) * 10) / 10
  const agents = rows.filter((r: any) => Number(r.votes) >= SCORE_MIN_VOTES)
    .map((r: any) => ({ company: r.company, agent: r.agent, votes: Number(r.votes), worked: r1(r.worked), would_use: r1(r.would_use), clear: r1(r.clear),
      score: r1((Number(r.worked) + Number(r.would_use) + Number(r.clear)) / 3) }))
    .sort((a: any, b: any) => b.score - a.score || b.votes - a.votes).slice(0, 10)
  const breakers = ((await db.prepare(
    'SELECT MIN(breaker) AS breaker, COUNT(*) AS n, MIN(created_at) AS first FROM summit_breaks GROUP BY lower(trim(breaker)) ORDER BY n DESC, first ASC LIMIT 10'
  ).all()) as any).results || []
  const recent = ((await db.prepare('SELECT breaker, agent, what, created_at FROM summit_breaks ORDER BY id DESC LIMIT 6').all()) as any).results || []
  const now = rows.filter((r: any) => r.state === 'open').map((r: any) => ({ company: r.company, agent: r.agent }))
  return { agents, breakers: breakers.map((b: any) => ({ breaker: b.breaker, breaks: Number(b.n) })), recent, voting_now: now, min_votes: SCORE_MIN_VOTES }
}

app.get('/api/agent-summit/leaderboard', async (c) => {
  c.header('Cache-Control', 'no-store')
  try { return c.json({ ok: true, ready: true, ...(await leaderboard(c)) }) } catch (e) {
    if (noTable(e)) return c.json({ ok: true, ready: false, agents: [], breakers: [], recent: [], voting_now: [], min_votes: SCORE_MIN_VOTES })
    throw e
  }
})

app.get('/api/agent-summit/problems', async (c) => {
  const rows = ((await c.env.DB.prepare(
    `SELECT id, organization, metadata FROM inquiries WHERE inquiry_type = 'agent_problem' AND json_extract(metadata, '$.published_at') IS NOT NULL
      ORDER BY json_extract(metadata, '$.published_at') DESC LIMIT 60`
  ).all().catch(() => ({ results: [] }))) as any).results || []
  c.header('Cache-Control', 'public, max-age=120')
  return c.json({ ok: true, problems: rows.map((r: any) => { const m = parseMeta(r.metadata); return { id: r.id, sector: m.sector_label || '', text: m.board_text || m.problem || '', company: m.show_name ? r.organization : null,
    // A partner problem (29 Nov 2026): the partner's name and the prize it offers, set by the team.
    partner: text(m.partner, 120) || null, prize: text(m.prize, 200) || null } }) })
})

// Agents of India 2027: totals only. A group under REPORT_MIN is folded into "Other", and
// "Other" is dropped if it is still that small, so no company can be picked out.
function tally(values: string[]): { label: string; n: number }[] {
  const by: Record<string, number> = {}
  for (const v of values) if (v) by[v] = (by[v] || 0) + 1
  let other = 0
  const out: { label: string; n: number }[] = []
  for (const [label, n] of Object.entries(by)) { if (n < REPORT_MIN || label === 'Other') other += n; else out.push({ label, n }) }
  out.sort((a, b) => b.n - a.n || a.label.localeCompare(b.label))
  if (other >= REPORT_MIN) out.push({ label: 'Other', n: other })
  return out
}
const CITY_FIX: Record<string, string> = { bombay: 'Mumbai', 'navi mumbai': 'Mumbai', thane: 'Mumbai', bangalore: 'Bengaluru', bengaluru: 'Bengaluru', gurgaon: 'Gurugram', 'new delhi': 'Delhi', noida: 'Delhi NCR', poona: 'Pune' }
const cityOf = (v: unknown) => { const s = String(v || '').trim().toLowerCase().replace(/\s+/g, ' '); if (!s) return ''; return CITY_FIX[s] || s.replace(/\b\w/g, (ch) => ch.toUpperCase()) }
const teamBucket = (v: unknown) => { const n = parseInt(String(v || ''), 10); return !(n > 0) ? '' : n <= 10 ? '1 to 10 people' : n <= 50 ? '11 to 50 people' : n <= 200 ? '51 to 200 people' : 'More than 200 people' }
const foundedBucket = (v: unknown) => { const n = parseInt(String(v || ''), 10); return !(n > 1900) ? '' : n < 2015 ? 'Before 2015' : n < 2020 ? '2015 to 2019' : n < 2023 ? '2020 to 2022' : '2023 or later' }

async function reportData(c: any) {
  const db = c.env.DB
  const apps = ((((await db.prepare("SELECT metadata FROM inquiries WHERE inquiry_type = 'agent_showcase'").all()) as any).results || []) as any[]).map((r) => parseMeta(r.metadata))
  const teams = ((((await db.prepare("SELECT metadata FROM inquiries WHERE inquiry_type = 'agent_challenge'").all()) as any).results || []) as any[]).map((r) => parseMeta(r.metadata))
  return {
    applications: apps.length,
    teams: teams.length,
    categories: tally(apps.map((m) => m.category_label || '')),
    stages: tally(apps.map((m) => m.stage_label || '')),
    languages: tally(apps.flatMap((m) => (Array.isArray(m.languages) ? m.languages : []).map((k: string) => AGENT_LANGUAGES[k] || ''))),
    cities: tally([...apps.map((m) => cityOf(m.city)), ...teams.map((m) => cityOf(m.city))]).slice(0, 10),
    team_sizes: tally(apps.map((m) => teamBucket(m.team_size))),
    founded: tally(apps.map((m) => foundedBucket(m.founded_year))),
    challenge_sizes: tally(teams.map((m) => (Number(m.members) > 0 ? Number(m.members) + (Number(m.members) === 1 ? ' person' : ' people') : ''))),
    min_group: REPORT_MIN,
    as_of: new Date().toISOString(),
  }
}
async function reportPublic(c: any): Promise<boolean> {
  const r = await c.env.DB.prepare('SELECT value FROM app_settings WHERE key = ?').bind(REPORT_KEY).first().catch(() => null) as any
  return String(r?.value || '') === '1'
}

app.get('/api/agent-summit/report', async (c) => {
  c.header('Cache-Control', 'no-store')
  if (!(await reportPublic(c))) return c.json({ ok: true, published: false })
  return c.json({ ok: true, published: true, ...(await reportData(c)) })
})

// ---- admin (behind index.tsx's /api/admin/* guard) ----

app.get('/api/admin/agent-summit/passes', async (c) => {
  const { results } = await c.env.DB.prepare(
    `SELECT a.id, a.name, a.email, a.mobile, a.company, a.job_title, a.city, a.industry, a.badge_type, a.payment_status, a.registration_source, a.registration_date,
            (SELECT o.status FROM payment_orders o WHERE o.attendee_id = a.id AND o.event_id = ? ORDER BY o.id DESC LIMIT 1) AS last_order,
            (SELECT COALESCE(SUM(o.amount_paise), 0) FROM payment_orders o WHERE o.attendee_id = a.id AND o.event_id = ? AND o.status = 'paid') AS paid_paise
       FROM attendees a WHERE a.event_id = ? ORDER BY a.id DESC`
  ).bind(SUMMIT_EVENT_ID, SUMMIT_EVENT_ID, SUMMIT_EVENT_ID).all() as any
  return c.json({ results: results || [] })
})

// A Buyer or Investor Pass confirmed by the team is an admin_audit row (action
// 'summit.confirm'), not a column: attendees.entry_status is Mumbai's waiting list.
const CONFIRMED_SQL = "EXISTS (SELECT 1 FROM admin_audit au WHERE au.action = 'summit.confirm' AND CAST(au.entity_id AS TEXT) = CAST(a.id AS TEXT))"

export async function summitSales(c: any): Promise<{ registered: number; paid: number; passes_paid: number; packages_paid: number; paise: number; review: number; applications: number; applications_new: number; partners: number }> {
  const one = async (sql: string, ...v: any[]) => Number(((await c.env.DB.prepare(sql).bind(...v).first().catch(() => null)) as any)?.n || 0)
  // Asked side by side; the order of the fields is the order on the page's answer.
  const [registered, paid, paise, passes, groupPasses, packages, review, applications, applicationsNew, partners] = await Promise.all([
    one('SELECT COUNT(*) AS n FROM attendees WHERE event_id = ?', SUMMIT_EVENT_ID),
    one("SELECT COUNT(DISTINCT attendee_id) AS n FROM payment_orders WHERE event_id = ? AND status = 'paid'", SUMMIT_EVENT_ID),
    one("SELECT COALESCE(SUM(amount_paise), 0) AS n FROM payment_orders WHERE event_id = ? AND status = 'paid'", SUMMIT_EVENT_ID),
    // Showcase packages (26 Nov 2026) are in paid and paise; the desk shows them apart from the passes.
    one(`SELECT COUNT(DISTINCT attendee_id) AS n FROM payment_orders WHERE event_id = ? AND status = 'paid' AND pass_type NOT IN (${PACKAGE_LABELS_SQL}) AND pass_type NOT LIKE 'Group booking:%' AND pass_type NOT LIKE 'Masterclass seat:%'`, SUMMIT_EVENT_ID),
    // Group bookings (29 Nov 2026): one order, a pass for each person on it.
    one("SELECT COALESCE(SUM(qty), 0) AS n FROM group_orders WHERE event_id = ? AND status = 'paid'", SUMMIT_EVENT_ID),
    one(`SELECT COUNT(*) AS n FROM payment_orders WHERE event_id = ? AND status = 'paid' AND pass_type IN (${PACKAGE_LABELS_SQL})`, SUMMIT_EVENT_ID),
    one(`SELECT COUNT(*) AS n FROM attendees a WHERE a.event_id = ? AND a.badge_type IN ('Buyer Pass', 'Investor Pass') AND NOT ${CONFIRMED_SQL}`, SUMMIT_EVENT_ID),
    one("SELECT COUNT(*) AS n FROM inquiries WHERE inquiry_type = 'agent_showcase'"),
    one("SELECT COUNT(*) AS n FROM inquiries WHERE inquiry_type = 'agent_showcase' AND status = 'new'"),
    one(`SELECT COUNT(*) AS n FROM inquiries WHERE inquiry_type = 'sponsorship' AND subject LIKE 'AI Agent Summit 2027%'`),
  ])
  return { registered, paid, paise, passes_paid: passes + groupPasses, packages_paid: packages, review, applications, applications_new: applicationsNew, partners }
}

// Admin -> AI Agent Summit: everything the section shows, in one answer.
app.get('/api/admin/agent-summit/overview', async (c) => {
  const r = readTogether(c), db = r.env.DB // one trip for all of it
  const [passRows, applicationRows, partnerRows, sold, sales] = await Promise.all([db.prepare(
    `SELECT a.id, a.name, a.email, a.mobile, a.company, a.job_title, a.city, a.industry, a.badge_type, a.payment_status, a.registration_source, a.registration_date,
            (SELECT o.status FROM payment_orders o WHERE o.attendee_id = a.id AND o.event_id = ? ORDER BY o.id DESC LIMIT 1) AS last_order,
            (SELECT COALESCE(SUM(o.amount_paise), 0) FROM payment_orders o WHERE o.attendee_id = a.id AND o.event_id = ? AND o.status = 'paid') AS paid_paise,
            cf.at AS confirmed_at
       FROM attendees a
       LEFT JOIN (SELECT CAST(entity_id AS TEXT) AS who, MAX(created_at) AS at FROM admin_audit WHERE action = 'summit.confirm' GROUP BY 1) cf ON cf.who = CAST(a.id AS TEXT)
      WHERE a.event_id = ? ORDER BY a.id DESC LIMIT 3000`
  ).bind(SUMMIT_EVENT_ID, SUMMIT_EVENT_ID, SUMMIT_EVENT_ID).all(), db.prepare(
    `SELECT id, created_at, name, email, phone, organization, subject, message, status, metadata FROM inquiries WHERE inquiry_type = 'agent_showcase' ORDER BY id DESC LIMIT 1000`
  ).all(), db.prepare(
    `SELECT id, created_at, name, email, phone, organization, subject, status, metadata FROM inquiries WHERE inquiry_type = 'sponsorship' AND subject LIKE 'AI Agent Summit 2027%' ORDER BY id DESC LIMIT 500`
  ).all(), packagesSold(r), summitSales(r)]) as any[]
  const passes = passRows.results || []
  const parse = (m: any) => { try { return JSON.parse(m || '{}') || {} } catch { return {} } }
  const applications = ((applicationRows.results || []) as any[]).map((r) => {
    const m = parse(r.metadata)
    return { id: r.id, created_at: r.created_at, contact: r.name, email: r.email, phone: r.phone, company: r.organization, status: r.status,
      agent: m.agent_name || '', package: m.package_label || '', category: m.category_label || '', stage: m.stage_label || '',
      demo_url: m.demo_url || '', website: m.website || '', summary: String(r.message || '').split('\n')[0],
      package_key: m.package || '', accepted_at: m.accepted_at || null, accepted_package: m.accepted_package || '', link_sent_at: m.link_sent_at || null,
      sqft: Number(m.accepted_sqft || m.booth_sqft) || 0,
      price_inr: owedPrice(m, SUMMIT_PACKAGES[m.accepted_package] ? m.accepted_package : m.package || ''), paid_at: m.paid_at || null, paid_paise: Number(m.paid_paise) || 0 }
  })
  const partners = ((partnerRows.results || []) as any[]).map((r) => {
    const m = parse(r.metadata)
    return { id: r.id, created_at: r.created_at, name: r.name, email: r.email, phone: r.phone, company: r.organization, status: r.status,
      tier: String(r.subject || '').replace(/^AI Agent Summit 2027 · Partner: /, ''), job_title: m.job_title || '' }
  })
  const packages = Object.fromEntries(Object.entries(SUMMIT_PACKAGES).filter(([, p]) => !p.retired).map(([k, p]) => [k, {
    label: p.label, inr: p.inr, early: null, per_sqft: p.perSqft || null, min_sqft: p.perSqft ? CUSTOM_MIN_SQFT : null,
    slots: p.slots || null, shares: p.shares || null, sold: sold[p.label] || 0 }]))
  return c.json({ sales, passes, applications, partners, prices: SUMMIT_PASS_PRICES_INR, packages })
})

// The team confirms a Buyer or Investor Pass: the person is emailed, the audit row is the record.
app.post('/api/admin/agent-summit/passes/:id/confirm', async (c) => {
  const id = Number(c.req.param('id'))
  const a = await c.env.DB.prepare('SELECT * FROM attendees WHERE id = ? AND event_id = ?').bind(id, SUMMIT_EVENT_ID).first() as any
  if (!a) return c.json({ error: 'No AI Agent Summit registration with that id.' }, 404)
  if (!/^(Buyer|Investor) Pass$/.test(String(a.badge_type || ''))) return c.json({ error: 'Only Buyer and Investor passes are confirmed by hand.' }, 400)
  const done = await c.env.DB.prepare(`SELECT 1 AS y FROM attendees a WHERE a.id = ? AND ${CONFIRMED_SQL}`).bind(id).first()
  if (done) return c.json({ ok: true, already: true })
  await h.audit(c, 'summit.confirm', 'attendee', id, { pass: a.badge_type, email: a.email })
  const esc = h.payEsc
  const html = summitMail('Your pass is confirmed',
    `<p style="margin:0 0 6px;font-size:15px;color:#333;">Hi <strong>${esc(a.name)}</strong>,</p>` +
    P(`Your <strong>${esc(a.badge_type)}</strong> for ${SUMMIT_EVENT_NAME} is confirmed. It is complimentary and includes a reserved seat in the main hall, lunch, the VIP lounge, the cocktail evening and help meeting the companies you choose.`) +
    h.payRows([['Event', SUMMIT_EVENT_NAME], ['Date', 'Friday 16 April 2027, doors 08:30 IST'], ['Venue', 'World Trade Center, Cuffe Parade, Mumbai']]) +
    P('In the week before the summit we will email your entry pass and the final programme, with the list of companies on stage.') +
    `<div style="text-align:center;margin:0 0 6px;"><a href="https://bharataiinnovation.com/ai-agent-summit/ai-agent-summit-2027.ics" style="display:inline-block;padding:12px 26px;background:#c6ff3d;color:#07080a;text-decoration:none;border-radius:4px;font-weight:bold;font-size:14px;">Save the date</a></div>`)
  const sent = h.sendEmail(c, a.email, `Confirmed: your ${a.badge_type} for ${SUMMIT_EVENT_NAME}`, h.noAppOnPhone(html), { unsubscribe: false })
    .catch((e: any) => console.error('summit confirm email failed', a.email, e?.message))
  try { c.executionCtx.waitUntil(sent) } catch { await sent }
  return c.json({ ok: true })
})

// ==================== SHOWCASE PACKAGES: accepted, then paid online (26 Nov 2026) ====================
//
// The organiser, 26 Nov 2026: yes to online payment for accepted showcase packages, in this
// app. The team accepts an application on Admin -> AI Agent Summit; the company is emailed a
// signed link to /pay/summit-showcase, adds its GST details there and pays through the same
// CCAvenue checkout as the passes. The order is an event-3 payment_orders row whose pass_type
// is the package name: settlePaidOrder (index.tsx) hands it to settleSummitPackageOrder, never
// to the pass path. No new table: acceptance and payment are on the application's metadata
// (accepted_at, accepted_package, accepted_inr, link_sent_at, last_order, paid_at, paid_order,
// paid_paise) and in admin_audit (summit.accept, summit.package.order, payment.received).
// A link stays good for PACKAGE_LINK_DAYS; Resend on the desk makes a new one.

// The commercials of 26 Nov 2026: the day has 50 ten-minute slots, 44 of them for showcase
// companies (the other 6 are the Platinum keynotes and the Gold talks). `slots` is how many
// of the 44 a package may take; a custom booth takes an Enterprise slot (`shares`). The
// Startup Showcase was Rs 79,000 (Rs 64,000 early) until that day. `retired` keeps a package
// that was sold before then payable and settleable, and off the form and the desk.
export const SUMMIT_PACKAGES: Record<string, { label: string; inr: number; stage: boolean; space: string; passes: string; slots?: number; shares?: string; perSqft?: number; retired?: boolean }> = {
  startup: { label: 'Startup Showcase', inr: 38000, stage: true, space: '24 sq ft pod', passes: '2 team passes', slots: 20 },
  growth: { label: 'Growth Showcase', inr: 149000, stage: true, space: '43 sq ft booth', passes: '4 team passes (1 VIP)', slots: 14 },
  enterprise: { label: 'Enterprise Showcase', inr: 295000, stage: true, space: '65 sq ft booth', passes: '6 team passes (2 VIP)', slots: 10 },
  custom: { label: 'Custom Booth', inr: CUSTOM_RATE_INR * CUSTOM_MIN_SQFT, perSqft: CUSTOM_RATE_INR, stage: true, space: 'custom booth', passes: '6 team passes (2 VIP)', shares: 'enterprise' },
  pod: { label: 'Showcase Pod', inr: 38000, stage: false, space: '24 sq ft pod', passes: '1 team pass', retired: true },
}
const PACKAGE_BY_LABEL: Record<string, string> = Object.fromEntries(Object.entries(SUMMIT_PACKAGES).map(([k, p]) => [p.label, k]))
const PACKAGE_LABELS_SQL = Object.values(SUMMIT_PACKAGES).map((p) => "'" + p.label.replace(/'/g, "''") + "'").join(', ')
const PACKAGE_LINK_DAYS = 30
const STAGE_CAP_KEY = 'summit_stage_cap'
const STAGE_CAP_DEFAULT = 44
const PACKAGE_PAY_PATH = '/pay/summit-showcase'

export function isSummitPackageOrder(o: any): boolean { return isSummitOrder(o) && !!PACKAGE_BY_LABEL[String(o?.pass_type || '')] }

// The list price: fixed, or for a custom booth its size (200 sq ft at least) at Rs 6,000 a sq ft.
export function packagePrice(key: string, sqft?: any): number {
  const p = SUMMIT_PACKAGES[key]
  if (!p) return 0
  return p.perSqft ? p.perSqft * customSqft(sqft) : p.inr
}
// What an accepted application pays: the price it was accepted at, and for a fixed package
// never more than today's list price (a Startup Showcase accepted at Rs 79,000 pays Rs 38,000).
function owedPrice(m: any, key: string): number {
  const p = SUMMIT_PACKAGES[key]
  if (!p) return 0
  const list = packagePrice(key, m?.accepted_sqft || m?.booth_sqft)
  const agreed = Number(m?.accepted_inr) || 0
  if (!agreed) return list
  return p.perSqft ? agreed : Math.min(agreed, list)
}
function packageAmounts(inr: number) {
  const base = inr * 100
  const gst = Math.round(base * h.consts().PASS_GST_RATE / 100)
  return { base, gst, total: base + gst }
}
const inrText = (n: number) => Number(n).toLocaleString('en-IN')
const parseMeta = (m: any) => { try { return JSON.parse(m || '{}') || {} } catch { return {} } }
function sameText(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let d = 0
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return d === 0
}

async function packageToken(c: any, inquiryId: number): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + PACKAGE_LINK_DAYS * 86400
  const sig = await h.sign(c, 'summit-package:' + inquiryId + ':' + exp)
  return inquiryId + '.' + exp + '.' + sig.slice(0, 32)
}
async function packageTokenId(c: any, token: unknown): Promise<number> {
  const m = /^(\d{1,9})\.(\d{9,11})\.([0-9a-f]{32})$/.exec(String(token || ''))
  if (!m || Number(m[2]) * 1000 < Date.now()) return 0
  const want = (await h.sign(c, 'summit-package:' + m[1] + ':' + m[2])).slice(0, 32)
  return want && sameText(want, m[3]) ? Number(m[1]) : 0
}
async function packageLink(c: any, inquiryId: number): Promise<string> {
  return (await checkoutBase(c)) + PACKAGE_PAY_PATH + '?t=' + encodeURIComponent(await packageToken(c, inquiryId))
}
async function applicationRow(c: any, id: number): Promise<any | null> {
  if (!id) return null
  return await c.env.DB.prepare("SELECT * FROM inquiries WHERE id = ? AND inquiry_type = 'agent_showcase'").bind(id).first().catch(() => null)
}
async function stageCap(c: any): Promise<number> {
  const v = parseInt(await h.settingValue(c, STAGE_CAP_KEY), 10)
  return Number.isFinite(v) && v >= 0 ? v : STAGE_CAP_DEFAULT
}
async function stagePaid(c: any): Promise<number> {
  const labels = Object.values(SUMMIT_PACKAGES).filter((p) => p.stage).map((p) => p.label)
  const r = await c.env.DB.prepare(
    `SELECT COUNT(*) AS n FROM payment_orders WHERE event_id = ? AND status = 'paid' AND pass_type IN (${labels.map(() => '?').join(', ')})`
  ).bind(SUMMIT_EVENT_ID, ...labels).first() as any
  return Number(r?.n || 0)
}
// A package's own slots are all paid for (Startup 20, Growth 14, Enterprise with custom booths
// 10): app_settings.summit_cap_<package> changes a number without a deploy.
async function tierFull(c: any, key: string): Promise<boolean> {
  const group = SUMMIT_PACKAGES[key]?.shares || key
  const slots = SUMMIT_PACKAGES[group]?.slots
  if (!slots) return false
  const set = parseInt(await h.settingValue(c, 'summit_cap_' + group), 10)
  const limit = Number.isFinite(set) && set >= 0 ? set : slots
  const labels = Object.entries(SUMMIT_PACKAGES).filter(([k, p]) => k === group || p.shares === group).map(([, p]) => p.label)
  const r = await c.env.DB.prepare(
    `SELECT COUNT(*) AS n FROM payment_orders WHERE event_id = ? AND status = 'paid' AND pass_type IN (${labels.map(() => '?').join(', ')})`
  ).bind(SUMMIT_EVENT_ID, ...labels).first() as any
  return Number(r?.n || 0) >= limit
}
async function packagesSold(c: any): Promise<Record<string, number>> {
  const out = await c.env.DB.prepare(
    `SELECT pass_type, COUNT(*) AS n FROM payment_orders WHERE event_id = ? AND status = 'paid' AND pass_type IN (${PACKAGE_LABELS_SQL}) GROUP BY pass_type`
  ).bind(SUMMIT_EVENT_ID).all().catch(() => ({ results: [] })) as any
  return Object.fromEntries(((out?.results || []) as any[]).map((r) => [String(r.pass_type), Number(r.n) || 0]))
}
function includesLine(key: string, sqft: any = 0): string {
  const p = SUMMIT_PACKAGES[key]
  const space = p.perSqft ? inrText(customSqft(sqft)) + ' sq ft custom booth' : p.space
  // Every team pass includes lunch and the cocktail evening (the organiser, 26 Nov 2026).
  return p.stage
    ? `A ten-minute slot on the main stage, a ${space} for the day, ${p.passes} with lunch and the cocktail evening, and the edited video of your demo`
    : `A ${p.space} on the showcase floor for the day, and ${p.passes} with lunch and the cocktail evening`
}

// Admin: accept an application, or send its link again. Body: { package?: key, sqft?: number, send?: false }.
app.post('/api/admin/agent-summit/applications/:id/accept', async (c) => {
  const id = Number(c.req.param('id'))
  const r = await applicationRow(c, id)
  if (!r) return c.json({ error: 'No AI Agent Summit showcase application with that id.' }, 404)
  const m = parseMeta(r.metadata)
  if (m.paid_at) return c.json({ ok: true, paid: true, error: 'This application is paid already.' })
  const b = await c.req.json().catch(() => ({})) as any
  const onSale = (k: any) => !!SUMMIT_PACKAGES[String(k || '')] && !SUMMIT_PACKAGES[String(k)].retired
  const key = onSale(b.package) ? String(b.package)
    : SUMMIT_PACKAGES[m.accepted_package] ? String(m.accepted_package)
    : onSale(m.package) ? String(m.package) : ''
  if (!key) return c.json({ error: 'Choose the package to accept them for.' }, 400)
  const sqft = SUMMIT_PACKAGES[key].perSqft ? customSqft(b.sqft ?? m.accepted_sqft ?? m.booth_sqft) : 0
  const price = packagePrice(key, sqft)
  const link = await packageLink(c, id)
  const resend = !!m.accepted_at
  const send = b.send !== false
  await c.env.DB.prepare(
    `UPDATE inquiries SET metadata = json_set(COALESCE(metadata, '{}'), '$.accepted_at', COALESCE(json_extract(metadata, '$.accepted_at'), datetime('now')),
       '$.accepted_package', ?, '$.accepted_inr', ?, '$.accepted_sqft', ?, '$.link_sent_at', datetime('now')),
       status = CASE WHEN status IN ('new', 'responded') THEN 'in_progress' ELSE status END
     WHERE id = ?`
  ).bind(key, price, sqft || null, id).run()
  await h.audit(c, 'summit.accept', 'inquiry', id, { package: key, price_inr: price, sqft: sqft || undefined, resend, emailed: send })
  if (send) {
    const esc = h.payEsc
    const p = SUMMIT_PACKAGES[key]
    const a = packageAmounts(price)
    const agent = String(m.agent_name || r.organization || 'your agent')
    const html = summitMail(resend ? 'Your payment link' : 'You are on the stage',
      `<p style="margin:0 0 6px;font-size:15px;color:#333;">Hi <strong>${esc(titledName(r.name) || 'there')}</strong>,</p>` +
      P(resend
        ? `Here is the link again to pay for <strong>${esc(agent)}</strong>'s ${esc(p.label)} at ${SUMMIT_EVENT_NAME}.`
        : `Good news: <strong>${esc(agent)}</strong> is accepted for ${SUMMIT_EVENT_NAME}, with the ${esc(p.label)}. Your place is confirmed when the payment arrives.`) +
      h.payRows([
        ['Company', esc(r.organization || '')],
        ['Package', esc(p.label)],
        ['Includes', esc(includesLine(key, sqft))],
        ['Price', `&#8377;${inrText(price)} + ${h.consts().PASS_GST_RATE}% GST = <strong>&#8377;${h.rupees(a.total)}</strong>`],
        ['Date', 'Friday 16 April 2027, World Trade Center Mumbai'],
      ]) +
      `<div style="text-align:center;margin:0 0 20px;"><a href="${esc(link)}" style="display:inline-block;padding:13px 28px;background:#c6ff3d;color:#07080a;text-decoration:none;border-radius:4px;font-weight:bold;font-size:15px;">Pay online and confirm</a></div>` +
      P(`The link works for ${PACKAGE_LINK_DAYS} days. You add your GST details on the page, and the GST invoice is made out to your company. If your finance team needs a proforma invoice or prefers a bank transfer, reply to this email and we will send one.`))
    const sent = h.sendEmail(c, r.email, (resend ? 'Payment link: ' : 'Accepted: ') + agent + ' at ' + SUMMIT_EVENT_NAME, h.noAppOnPhone(html), { unsubscribe: false })
      .catch((e: any) => console.error('summit accept email failed', r.email, e?.message))
    try { c.executionCtx.waitUntil(sent) } catch { await sent }
  }
  return c.json({ ok: true, link, package: SUMMIT_PACKAGES[key].label, sqft: sqft || null, price_inr: price, total_inr: packageAmounts(price).total / 100, resend, emailed: send })
})

// The pay page the email links to, and its form.
function packagePage(c: any, title: string, body: string, status = 200) {
  c.header('Cache-Control', 'no-store')
  c.header('X-Robots-Tag', 'noindex')
  return c.html(h.payPage(title, body, 'summit'), status)
}
function packageForm(token: string, r: any, m: any, key: string, price: number, fill: any, error = ''): string {
  const esc = h.payEsc
  const p = SUMMIT_PACKAGES[key]
  const a = packageAmounts(price)
  const field = 'width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #cfd3da;border-radius:8px;font-size:14px;margin:0 0 12px;font-family:inherit;'
  const label = 'display:block;font-size:13px;font-weight:bold;color:#333;margin:0 0 5px;'
  return h.payH1('Pay for your ' + esc(p.label)) +
    h.payP(`<strong>${esc(m.agent_name || r.organization || '')}</strong> is accepted for ${SUMMIT_EVENT_NAME}, Friday 16 April 2027 at World Trade Center Mumbai.`) +
    h.payRows([
      ['Company', esc(r.organization || '')],
      ['Package', esc(p.label)],
      ['Includes', esc(includesLine(key, m.accepted_sqft))],
      ['Price', `&#8377;${inrText(price)}`],
      [`GST (${h.consts().PASS_GST_RATE}%)`, `&#8377;${h.rupees(a.gst)}`],
      ['To pay', `&#8377;${h.rupees(a.total)}`],
    ]) +
    (error ? `<p role="alert" style="margin:0 0 14px;padding:10px 12px;border-radius:8px;background:#fdecea;color:#8a1c12;font-size:14px;line-height:1.5;">${esc(error)}</p>` : '') +
    `<form method="post" action="${PACKAGE_PAY_PATH}" style="margin:6px 0 0;">` +
    `<input type="hidden" name="t" value="${esc(token)}">` +
    `<p style="margin:0 0 12px;font-size:14px;color:#444;line-height:1.6;">The GST invoice is made out to these details.</p>` +
    `<label for="ln" style="${label}">Registered company name</label><input id="ln" name="legal_name" required maxlength="160" autocomplete="organization" value="${esc(fill.legal_name ?? r.organization ?? '')}" style="${field}">` +
    `<label for="gs" style="${label}">GSTIN <span style="font-weight:normal;color:#777;">(leave empty if you have none)</span></label><input id="gs" name="gstin" maxlength="20" placeholder="27AAACB1234C1Z5" value="${esc(fill.gstin ?? '')}" style="${field}text-transform:uppercase;">` +
    `<label for="ad" style="${label}">Billing address <span style="font-weight:normal;color:#777;">(needed with a GSTIN)</span></label><textarea id="ad" name="address" rows="3" maxlength="400" autocomplete="street-address" style="${field}">${esc(fill.address ?? '')}</textarea>` +
    `<button type="submit" style="width:100%;padding:14px 24px;background:#c6ff3d;color:#07080a;border:0;border-radius:9px;font-size:16px;font-weight:bold;cursor:pointer;">Pay &#8377;${h.rupees(a.total)} securely</button>` +
    `</form>` +
    `<p style="font-size:12px;line-height:1.6;color:#777;margin:14px 0 0;">Payments are handled by CCAvenue: card, UPI and net banking details are entered on their page and never reach this site. For a proforma invoice or a bank transfer, write to register@bharataiinnovation.com.</p>`
}
async function packageFromToken(c: any, token: unknown): Promise<{ r: any; m: any; key: string; price: number } | null> {
  const r = await applicationRow(c, await packageTokenId(c, token))
  if (!r) return null
  const m = parseMeta(r.metadata)
  const key = String(m.accepted_package || '')
  if (!m.accepted_at || !SUMMIT_PACKAGES[key]) return null
  return { r, m, key, price: owedPrice(m, key) }
}
const linkGone = (c: any) => packagePage(c, 'Link not valid', h.payH1('That payment link is not valid any more.') +
  h.payP('Nothing has been charged. Links work for ' + PACKAGE_LINK_DAYS + ' days: write to register@bharataiinnovation.com or call +91 89765 80367 and we will send a new one.'), 404)
const paidAlready = (c: any, m: any) => packagePage(c, 'Paid', h.payH1('This package is paid. Thank you.') +
  h.payP('The payment for ' + h.payEsc(m.agent_name || 'this application') + ' arrived' + (m.paid_at ? ' on ' + h.istStamp(m.paid_at) : '') + '. The confirmation and receipt went to your email.') +
  h.payButton(SUMMIT_PAGE, 'Back to the AI Agent Summit'))

app.get(PACKAGE_PAY_PATH, async (c) => {
  const t = String(c.req.query('t') || '')
  const x = await packageFromToken(c, t)
  if (!x) return linkGone(c)
  if (x.m.paid_at) return paidAlready(c, x.m)
  return packagePage(c, 'Pay for your showcase', packageForm(t, x.r, x.m, x.key, x.price, {}))
})

app.post(PACKAGE_PAY_PATH, async (c) => {
  const f = await c.req.parseBody().catch(() => ({})) as Record<string, any>
  const t = String(f.t || '')
  const x = await packageFromToken(c, t)
  if (!x) return linkGone(c)
  const { r, m, key, price } = x
  if (m.paid_at) return paidAlready(c, m)
  const again = (msg: string, status = 400) => packagePage(c, 'Pay for your showcase', packageForm(t, r, m, key, price, f, msg), status)
  if (!(await h.onlinePaymentsOn(c))) return again('Online payment is not available just now. Please try again in a little while, or write to register@bharataiinnovation.com for a bank transfer.', 503)
  const billed = h.cleanBilling({ legal_name: f.legal_name, gstin: f.gstin, address: f.address })
  if ('error' in billed) return again(billed.error)
  if (!billed.billing) return again('Add the registered company name for the GST invoice.')
  if (SUMMIT_PACKAGES[key].stage && (await stagePaid(c)) >= (await stageCap(c))) {
    return again('All the stage slots have been paid for. Write to register@bharataiinnovation.com: we will tell you if one comes free.', 409)
  }
  if (await tierFull(c, key)) {
    return again('All the ' + SUMMIT_PACKAGES[SUMMIT_PACKAGES[key].shares || key].label + ' slots have been paid for. Write to register@bharataiinnovation.com: we will tell you if one comes free, or offer another package.', 409)
  }
  // The contact as an event-3 attendee: the order, receipt and invoice hang off one.
  const email = String(r.email || '').trim().toLowerCase()
  const pick = () => c.env.DB.prepare('SELECT * FROM attendees WHERE event_id = ? AND lower(email) = ? ORDER BY id LIMIT 1').bind(SUMMIT_EVENT_ID, email).first()
  let a = await pick() as any
  if (!a) {
    await ensureSummitEvent(c)
    try {
      const made = await c.env.DB.prepare(
        `INSERT INTO attendees (event_id, name, email, company, job_title, mobile, city, industry, lunch_inclusion, badge_type, payment_status, registration_source, registration_date)
         VALUES (?, ?, ?, ?, ?, ?, ?, '', 'No', 'Visitor Pass', 'paid', 'agent-summit-showcase', datetime('now'))`
      ).bind(SUMMIT_EVENT_ID, text(r.name, 100), email, text(r.organization, 120), text(m.contact_role, 100), text(r.phone, 30), text(m.city, 80)).run()
      a = await c.env.DB.prepare('SELECT * FROM attendees WHERE id = ?').bind(made.meta.last_row_id).first()
    } catch (e: any) {
      if (!String(e?.message || '').includes('UNIQUE')) {
        console.error('summit package attendee failed', email, e?.message)
        return again('We could not start the payment. Nothing was charged. Please try again, or write to register@bharataiinnovation.com.', 500)
      }
      a = await pick()
    }
  }
  if (!a) return again('We could not start the payment. Nothing was charged. Please try again.', 500)
  const recent = await c.env.DB.prepare(
    "SELECT COUNT(*) AS n FROM payment_orders WHERE attendee_id = ? AND event_id = ? AND created_at > datetime('now', '-1 hour')"
  ).bind(a.id, SUMMIT_EVENT_ID).first() as any
  if (Number(recent?.n || 0) >= h.consts().PAY_ORDERS_PER_HOUR) return again('That is a lot of payment attempts in one hour. Please wait a little, or write to register@bharataiinnovation.com.', 429)
  await h.saveBilling(c, a.id, billed.billing)
  const amounts = packageAmounts(price)
  const rand = Array.from(crypto.getRandomValues(new Uint8Array(4))).map(b => (b % 36).toString(36)).join('')
  const orderId = ('BAI' + a.id + '-' + Date.now().toString(36) + rand).toUpperCase()
  await c.env.DB.prepare(
    'INSERT INTO payment_orders (order_id, attendee_id, event_id, pass_type, previous_badge, base_paise, gst_paise, amount_paise) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).bind(orderId, a.id, SUMMIT_EVENT_ID, SUMMIT_PACKAGES[key].label, a.badge_type || '', amounts.base, amounts.gst, amounts.total).run()
  await c.env.DB.prepare("UPDATE inquiries SET metadata = json_set(COALESCE(metadata, '{}'), '$.last_order', ?) WHERE id = ?").bind(orderId, r.id).run()
  await h.audit(c, 'summit.package.order', 'inquiry', r.id, { order_id: orderId, package: key, amount_paise: amounts.total, attendee: a.id }, { actor: 'showcase pay link', kind: 'public' })
  return c.redirect((await checkoutBase(c)) + '/pay/ccavenue/' + await h.payLinkToken(c, orderId), 303)
})

// The money has arrived for a package: the application is marked paid (Won on the Enquiries
// desk), the contact's free pass becomes Exhibitor, then the receipt and both emails.
export async function settleSummitPackageOrder(c: any, order: any, trackingId: string, paymentMode: string) {
  const a = await c.env.DB.prepare('SELECT * FROM attendees WHERE id = ?').bind(order.attendee_id).first() as any
  if (!a) throw new Error('attendee ' + order.attendee_id + ' no longer exists')
  const key = PACKAGE_BY_LABEL[String(order.pass_type)]
  const p = SUMMIT_PACKAGES[key]
  const badge = String(a.badge_type || '').trim()
  const { FREE_BADGE_RE } = h.consts()
  const freeLike = !badge || FREE_BADGE_RE.test(badge) || ['Visitor Pass', 'Buyer Pass', 'Investor Pass'].includes(badge)
  if (freeLike) {
    await c.env.DB.prepare("UPDATE attendees SET badge_type = 'Exhibitor', payment_status = 'paid' WHERE id = ? AND event_id = ?").bind(a.id, SUMMIT_EVENT_ID).run()
  }
  const app_ = await c.env.DB.prepare(
    "SELECT * FROM inquiries WHERE inquiry_type = 'agent_showcase' AND json_extract(metadata, '$.last_order') = ? LIMIT 1"
  ).bind(order.order_id).first().catch(() => null) as any
  const m = parseMeta(app_?.metadata)
  if (app_) {
    await c.env.DB.prepare(
      `UPDATE inquiries SET status = 'won', metadata = json_set(COALESCE(metadata, '{}'), '$.paid_at', datetime('now'), '$.paid_order', ?, '$.paid_paise', ?) WHERE id = ?`
    ).bind(order.order_id, Number(order.amount_paise), app_.id).run()
  }
  await h.audit(c, 'payment.received', 'attendee', a.id, {
    order_id: order.order_id, tracking_id: trackingId, pass_type: order.pass_type, amount_paise: order.amount_paise,
    payment_mode: paymentMode, badge: freeLike ? [badge || null, 'Exhibitor'] : 'left as ' + badge, summit_application: app_?.id ?? null,
  }, { actor: 'CCAvenue', kind: 'gateway' })

  const mails = (async () => {
    const receipt = await h.receiptForOrder(c, order, a, trackingId)
    try {
      const esc = h.payEsc
      const amount = h.rupees(Number(order.amount_paise))
      const agent = String(m.agent_name || app_?.organization || a.company || '')
      // Team passes (1 Dec 2026): the company adds its people on its own team page.
      const teamLink = app_ ? await summitTeamLink(c, Number(app_.id)) : ''
      const next = [
        p.stage ? 'Your block and time on stage: we email them by early March, once the programme is set.' : 'Your pod position: we email the floor plan by early March.',
        teamLink
          ? `Your ${p.passes}, each with lunch and the cocktail evening: <a href="${esc(teamLink)}" style="color:#3a5a00;font-weight:bold;">add your team here</a>. Each person gets an email at once, and their entry pass in the week before the summit. Keep the link to yourself.`
          : `Your ${p.passes}, each with lunch and the cocktail evening: reply to this email with the names, and we send each person their entry pass in the week before the summit.`,
        p.stage ? 'Early April: an online rehearsal with our A/V team. Please send us a backup screen recording of your demo by 10 April.' : '',
        'Your logo and a two-line description for the summit\'s agent directory: reply with them when you can.',
      ].filter(Boolean)
      const html = summitMail('Payment received',
        `<p style="margin:0 0 6px;font-size:15px;color:#333;">Hi <strong>${esc(titledName(app_?.name || a.name) || 'there')}</strong>,</p>` +
        P(`Thank you. The payment has arrived and <strong>${esc(agent)}</strong>'s ${esc(p.label)} at ${SUMMIT_EVENT_NAME} is confirmed.`) +
        h.payRows([
          ['Package', esc(p.label)],
          ['Includes', esc(includesLine(key, m.accepted_sqft))],
          ['Date', 'Friday 16 April 2027, doors 08:30 IST'],
          ['Venue', 'World Trade Center, Cuffe Parade, Mumbai'],
          ['Amount paid', `&#8377;${amount} <span style="font-weight:normal;color:#666;">(includes ${h.consts().PASS_GST_RATE}% GST)</span>`],
          ['Order number', esc(order.order_id)],
          ['CCAvenue reference', esc(trackingId)],
        ]) +
        P('<strong>What happens next</strong>') +
        `<ul style="margin:0 0 16px 18px;padding:0;font-size:14px;line-height:1.7;color:#444;">${next.map((l) => '<li>' + l + '</li>').join('')}</ul>` +
        (receipt
          ? P(`Receipt <strong>${esc(receipt.invoice_no)}</strong>: <a href="${esc(receipt.url)}" style="color:#3a5a00;font-weight:bold;">view the receipt</a>. Your GST invoice follows separately.`)
          : P('Your receipt and GST invoice follow separately.')) +
        `<div style="text-align:center;margin:0 0 6px;"><a href="https://bharataiinnovation.com/ai-agent-summit/ai-agent-summit-2027.ics" style="display:inline-block;padding:12px 26px;background:#c6ff3d;color:#07080a;text-decoration:none;border-radius:4px;font-weight:bold;font-size:14px;">Save the date</a></div>`)
      await h.sendEmail(c, a.email, `Payment received: ${p.label} at ${SUMMIT_EVENT_NAME}`, h.noAppOnPhone(html), { unsubscribe: false })
      await h.sendEmail(c, await teamAddress(c), `Showcase paid, AI Agent Summit: ${agent}${app_?.organization ? ', ' + app_.organization : ''}, ${p.label}, Rs ${amount}`,
        `<div style="font-family:Arial,sans-serif;max-width:560px;font-size:14px;line-height:1.6;color:#333;"><p style="margin:0 0 12px;"><strong>${esc(app_?.organization || a.company || '')}</strong> has paid for the <strong>${esc(p.label)}</strong> (${esc(agent)}): &#8377;${amount} including GST, order ${esc(order.order_id)}, CCAvenue ${esc(trackingId)}${paymentMode ? ' (' + esc(paymentMode) + ')' : ''}.</p>` +
        `<p style="margin:0 0 12px;">Contact: ${esc(app_?.name || a.name)}, ${esc(a.email)}${app_?.phone ? ', ' + esc(app_.phone) : ''}.${receipt ? ' Receipt ' + esc(receipt.invoice_no) + '.' : ' <strong>No receipt was raised automatically: raise it by hand.</strong>'}</p>` +
        `<p style="margin:0;color:#555;">Admin &rarr; AI Agent Summit &rarr; Showcase applications shows it as paid${app_ ? ' (application #' + esc(app_.id) + ')' : ''}.</p></div>`, { unsubscribe: false })
    } catch (e: any) { console.error('summit package emails failed', order?.order_id, e?.message) }
  })()
  let scheduled = false
  try { c.executionCtx.waitUntil(mails); scheduled = true } catch { /* no ctx */ }
  if (!scheduled) await mails
}

// The result page for a package order (summitPayResult sends it here).
async function packagePayResult(c: any, order: any) {
  const esc = h.payEsc
  const no = esc(order.order_id)
  const page = (title: string, body: string) => c.html(h.payPage(title, body, 'summit'))
  const app_ = await c.env.DB.prepare(
    "SELECT id FROM inquiries WHERE inquiry_type = 'agent_showcase' AND json_extract(metadata, '$.last_order') = ? LIMIT 1"
  ).bind(order.order_id).first().catch(() => null) as any
  const retry = app_ ? h.payButton(await packageLink(c, Number(app_.id)), 'Try again') : h.payP('Write to register@bharataiinnovation.com and we will send a new payment link.')
  if (order.status === 'paid') {
    return page('Payment received', h.payH1('Payment received. Thank you.') +
      h.payP(`Your <strong>${esc(order.pass_type)}</strong> at ${SUMMIT_EVENT_NAME} is confirmed.`) +
      h.payRows([
        ['Amount paid', `&#8377;${h.rupees(Number(order.amount_paise))} <span style="font-weight:normal;color:#666;">(includes GST)</span>`],
        ['Order number', no],
        ['CCAvenue reference', esc(order.tracking_id)],
      ]) +
      h.payP('The confirmation, with what happens next, and your receipt are on their way to your email. The GST invoice follows separately.') +
      h.payButton(SUMMIT_PAGE + 'ai-agent-summit-2027.ics', 'Save the date'))
  }
  if (order.status === 'awaited') {
    return page('Waiting for your bank', h.payH1('Your bank has not confirmed yet.') +
      h.payP('Please do not pay a second time. If the money has left your account, the package is confirmed as soon as the bank reports it.') +
      h.payP(`If nothing has changed in a day, write to register@bharataiinnovation.com quoting order <strong>${no}</strong>.`))
  }
  if (order.status === 'mismatch') {
    return page('We are checking this payment', h.payH1('We need to check this payment.') +
      h.payP(`The amount the payment gateway reported is not the package price. Our team has been told and will write to you. Your order number is <strong>${no}</strong>.`))
  }
  return page('Payment not completed', h.payH1(order.status === 'aborted' ? 'You cancelled the payment.' : order.status === 'created' ? 'We have not heard back about this payment.' : 'The payment did not go through.') +
    h.payP('Nothing has been confirmed for this order. If money left your account, your bank returns it on its own; if it has not come back within a week, write to register@bharataiinnovation.com quoting order <strong>' + no + '</strong>.') + retry)
}

// ---- Admin, On the day (26 Nov 2026): stage slots, voting links, breaks, the board, the report ----
const VOTE_LINKS_PER_CLICK = 40
const MIGRATION_0067 = 'npx wrangler d1 execute bharatai-production --remote --file=migrations/0067_summit_day.sql'

app.get('/api/admin/agent-summit/day', async (c) => {
  const db = c.env.DB
  const eligible = await db.prepare(`SELECT COUNT(*) AS n FROM attendees a WHERE a.event_id = ? AND ${SETTLED_VOTER_SQL}`).bind(SUMMIT_EVENT_ID).first().catch(() => null) as any
  const sent = await db.prepare("SELECT COUNT(DISTINCT CAST(entity_id AS TEXT)) AS n FROM admin_audit WHERE action = 'summit.vote_link_sent'").first().catch(() => null) as any
  const problems = ((((await db.prepare(
    "SELECT id, created_at, name, email, organization, metadata FROM inquiries WHERE inquiry_type = 'agent_problem' ORDER BY id DESC LIMIT 300"
  ).all()) as any).results || []) as any[]).map((r) => {
    const m = parseMeta(r.metadata)
    return { id: r.id, created_at: r.created_at, name: r.name, email: r.email, company: r.organization, sector: m.sector_label || '', problem: m.problem || '',
      board_text: m.board_text || '', show_name: !!m.show_name, published_at: m.published_at || null, volume: m.volume || '',
      partner: m.partner || '', prize: m.prize || '' }
  })
  const base = { voters: { eligible: Number(eligible?.n || 0), sent: Number(sent?.n || 0), per_click: VOTE_LINKS_PER_CLICK }, problems, report: { published: await reportPublic(c) }, min_votes: SCORE_MIN_VOTES }
  try {
    const slots = ((await db.prepare(
      `SELECT s.id, s.position, s.company, s.agent, s.state, s.opened_at, s.closed_at, COUNT(sc.attendee_id) AS votes,
              ROUND((AVG(sc.worked) + AVG(sc.would_use) + AVG(sc.clear)) / 3.0, 2) AS score
         FROM summit_slots s LEFT JOIN summit_scores sc ON sc.slot_id = s.id GROUP BY s.id ORDER BY s.position, s.id`
    ).all()) as any).results || []
    const breaks = ((await db.prepare('SELECT id, breaker, agent, what, created_at FROM summit_breaks ORDER BY id DESC LIMIT 300').all()) as any).results || []
    return c.json({ ok: true, ready: true, ...base, slots, breaks })
  } catch (e) {
    if (noTable(e)) return c.json({ ok: true, ready: false, migration: MIGRATION_0067, ...base, slots: [], breaks: [] })
    throw e
  }
})

// One slot per line: "Company | Agent" (the agent part is optional). Added at the end of the running order.
app.post('/api/admin/agent-summit/slots', async (c) => {
  const b = await c.req.json().catch(() => ({})) as any
  const lines = String(b.lines || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean).slice(0, 80)
  if (!lines.length) return c.json({ ok: false, error: 'Write one company per line, as "Company | Agent".' }, 400)
  try {
    const last = await c.env.DB.prepare('SELECT COALESCE(MAX(position), 0) AS p FROM summit_slots').first() as any
    let pos = Number(last?.p || 0)
    for (const l of lines) {
      const [company, agent] = l.split('|').map((x) => text(x, 120))
      if (!company) continue
      pos += 1
      await c.env.DB.prepare('INSERT INTO summit_slots (position, company, agent) VALUES (?, ?, ?)').bind(pos, company, agent || '').run()
    }
    await h.audit(c, 'summit.slots_add', 'summit_slots', null, { lines: lines.length })
    return c.json({ ok: true, added: lines.length })
  } catch (e) {
    if (noTable(e)) return c.json({ ok: false, error: 'Run migration 0067 first: ' + MIGRATION_0067 }, 409)
    throw e
  }
})

// Open or close the room's scoring for a slot, or rename or move it.
app.post('/api/admin/agent-summit/slots/:id', async (c) => {
  const id = Number(c.req.param('id'))
  const b = await c.req.json().catch(() => ({})) as any
  try {
    const s = await c.env.DB.prepare('SELECT * FROM summit_slots WHERE id = ?').bind(id).first() as any
    if (!s) return c.json({ ok: false, error: 'No such slot.' }, 404)
    if (b.delete) {
      const v = await c.env.DB.prepare('SELECT COUNT(*) AS n FROM summit_scores WHERE slot_id = ?').bind(id).first() as any
      if (Number(v?.n || 0) > 0) return c.json({ ok: false, error: 'This slot has scores, so it stays. Close it instead.' }, 409)
      await c.env.DB.prepare('DELETE FROM summit_slots WHERE id = ?').bind(id).run()
      await h.audit(c, 'summit.slot_delete', 'summit_slots', id, { company: s.company })
      return c.json({ ok: true, deleted: true })
    }
    const state = ['waiting', 'open', 'closed'].includes(String(b.state)) ? String(b.state) : s.state
    const company = b.company !== undefined ? text(b.company, 120) || s.company : s.company
    const agent = b.agent !== undefined ? text(b.agent, 120) : s.agent
    const position = Number.isFinite(Number(b.position)) && b.position !== undefined ? Math.floor(Number(b.position)) : s.position
    await c.env.DB.prepare(
      `UPDATE summit_slots SET state = ?, company = ?, agent = ?, position = ?,
         opened_at = CASE WHEN ? = 'open' AND state != 'open' THEN CURRENT_TIMESTAMP ELSE opened_at END,
         closed_at = CASE WHEN ? = 'closed' AND state != 'closed' THEN CURRENT_TIMESTAMP ELSE closed_at END
       WHERE id = ?`
    ).bind(state, company, agent, position, state, state, id).run()
    await h.audit(c, 'summit.slot', 'summit_slots', id, { state, company })
    return c.json({ ok: true })
  } catch (e) {
    if (noTable(e)) return c.json({ ok: false, error: 'Run migration 0067 first: ' + MIGRATION_0067 }, 409)
    throw e
  }
})

// Email voting links to the next people with a vote who have not had one. A few dozen a click,
// so one click stays inside the Worker's limits; the answer says how many are left.
app.post('/api/admin/agent-summit/vote-links', async (c) => {
  const db = c.env.DB
  const todo = ((await db.prepare(
    `SELECT a.id, a.name, a.email, a.badge_type FROM attendees a WHERE a.event_id = ? AND ${SETTLED_VOTER_SQL}
        AND NOT EXISTS (SELECT 1 FROM admin_audit x WHERE x.action = 'summit.vote_link_sent' AND CAST(x.entity_id AS TEXT) = CAST(a.id AS TEXT))
      ORDER BY a.id LIMIT ?`
  ).bind(SUMMIT_EVENT_ID, VOTE_LINKS_PER_CLICK).all()) as any).results || []
  let sent = 0, failed = 0
  for (const a of todo) {
    const ok = await sendVoteLink(c, a).catch((e: any) => { console.error('vote link failed', a.id, e?.message); return false })
    if (ok) { sent++; await h.audit(c, 'summit.vote_link_sent', 'attendee', a.id, { email: h.maskEmail(a.email) }) } else failed++
  }
  const left = await db.prepare(
    `SELECT COUNT(*) AS n FROM attendees a WHERE a.event_id = ? AND ${SETTLED_VOTER_SQL}
        AND NOT EXISTS (SELECT 1 FROM admin_audit x WHERE x.action = 'summit.vote_link_sent' AND CAST(x.entity_id AS TEXT) = CAST(a.id AS TEXT))`
  ).bind(SUMMIT_EVENT_ID).first() as any
  return c.json({ ok: true, sent, failed, left: Number(left?.n || 0) })
})

app.post('/api/admin/agent-summit/breaks', async (c) => {
  const b = await c.req.json().catch(() => ({})) as any
  const breaker = text(b.breaker, 80), agent = text(b.agent, 120), what = text(b.what, 200)
  if (breaker.length < 2 || agent.length < 2) return c.json({ ok: false, error: 'Write who broke it and which agent.' }, 400)
  try {
    const r = await c.env.DB.prepare('INSERT INTO summit_breaks (breaker, agent, what) VALUES (?, ?, ?)').bind(breaker, agent, what).run()
    await h.audit(c, 'summit.break', 'summit_breaks', r.meta.last_row_id, { breaker, agent })
    return c.json({ ok: true, id: r.meta.last_row_id })
  } catch (e) {
    if (noTable(e)) return c.json({ ok: false, error: 'Run migration 0067 first: ' + MIGRATION_0067 }, 409)
    throw e
  }
})

app.post('/api/admin/agent-summit/breaks/:id/delete', async (c) => {
  const id = Number(c.req.param('id'))
  try {
    await c.env.DB.prepare('DELETE FROM summit_breaks WHERE id = ?').bind(id).run()
    await h.audit(c, 'summit.break_delete', 'summit_breaks', id, {})
    return c.json({ ok: true })
  } catch (e) {
    if (noTable(e)) return c.json({ ok: false, error: 'Run migration 0067 first.' }, 409)
    throw e
  }
})

// Put a problem on the board (or take it off). The words shown can be tidied first; the sender
// is emailed the first time it goes up, as the Problems page says.
app.post('/api/admin/agent-summit/problems/:id/publish', async (c) => {
  const id = Number(c.req.param('id'))
  const b = await c.req.json().catch(() => ({})) as any
  const row = await c.env.DB.prepare("SELECT id, name, email, metadata FROM inquiries WHERE id = ? AND inquiry_type = 'agent_problem'").bind(id).first() as any
  if (!row) return c.json({ ok: false, error: 'No such problem.' }, 404)
  const m = parseMeta(row.metadata)
  const publish = !!b.publish
  const first = publish && !m.published_at && !m.published_once
  if (b.text !== undefined) m.board_text = text(b.text, 1500)
  // A partner problem (29 Nov 2026): the partner's name and the prize it offers. Empty clears them.
  if (b.partner !== undefined) { const v = text(b.partner, 120); if (v) m.partner = v; else delete m.partner }
  if (b.prize !== undefined) { const v = text(b.prize, 200); if (v) m.prize = v; else delete m.prize }
  if (publish) { m.published_at = m.published_at || new Date().toISOString(); m.published_once = true } else delete m.published_at
  await c.env.DB.prepare('UPDATE inquiries SET metadata = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').bind(JSON.stringify(m), id).run()
  await h.audit(c, publish ? 'summit.problem_publish' : 'summit.problem_hide', 'inquiry', id, {})
  if (first) {
    const esc = h.payEsc
    const html = summitMail('Your problem is on the board',
      `<p style="margin:0 0 6px;font-size:15px;color:#333;">Hi <strong>${esc(firstName(row.name))}</strong>,</p>` +
      P('The task you sent us is now on the AI Agent Summit problem board, where showcase companies and AI Agent Challenge teams can pick it up and show an agent doing it on 16 April.') +
      P(`<em>${esc(m.board_text || m.problem || '')}</em>`) +
      P(m.show_name ? 'Your company is named on the board, as you asked.' : 'Your company is not named on the board.') +
      P('To change the words or take it down, reply to this email.') +
      `<div style="text-align:center;margin:0 0 6px;"><a href="https://aiagentssummit.org/ai-agent-summit/problems#board" style="display:inline-block;padding:12px 26px;background:#c6ff3d;color:#07080a;text-decoration:none;border-radius:4px;font-weight:bold;font-size:14px;">See the board</a></div>`)
    const sent = h.sendEmail(c, row.email, `Your problem is on the board: ${SUMMIT_EVENT_NAME}`, h.noAppOnPhone(html), { unsubscribe: false }).catch((e: any) => console.error('problem email failed', e?.message))
    try { c.executionCtx.waitUntil(sent) } catch { await sent }
  }
  return c.json({ ok: true, published: publish, emailed: first })
})

app.get('/api/admin/agent-summit/report', async (c) => c.json({ ok: true, published: await reportPublic(c), ...(await reportData(c)) }))

app.post('/api/admin/agent-summit/report', async (c) => {
  const b = await c.req.json().catch(() => ({})) as any
  const on = !!b.publish
  await c.env.DB.prepare(
    "INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP"
  ).bind(REPORT_KEY, on ? '1' : '0').run()
  await h.audit(c, on ? 'summit.report_publish' : 'summit.report_hide', 'app_settings', null, {})
  return c.json({ ok: true, published: on })
})

// ==================== The agent directory and the updates list (27 Nov 2026) ====================
// From the benchmark against MWC, CES, GITEX, Web Summit and the AI agent conferences (the
// organiser: "go ahead implement your suggestions"). None of the four agent conferences lists the
// agents that will demo, and every package on the home page already promises "Listing in the
// summit's agent directory".
// - Directory: a showcase company is listed only when its package is paid, it did not tick "Keep us
//   out of the public directory" on the form (metadata.directory_ok === false), and the team pressed
//   List on Admin -> AI Agent Summit -> Directory. Shown: company, agent, category, the words the team
//   approved, website, city and languages. Never a person, an email, a phone, the package or a price.
//   The company is emailed the first time it goes up. No table: listed_at and directory_text sit on
//   the application's metadata, like the problem board.
// - Updates list: one row per email in summit_updates (migration 0068). Nothing is sent from it yet;
//   the admin tab shows the counts and downloads the list.
const MIGRATION_0068 = 'npx wrangler d1 execute bharatai-production --remote --file=migrations/0068_summit_updates.sql'
export const UPDATE_ROLES: Record<string, string> = {
  company: 'A company with an AI agent', buyer: 'Buying AI for my organisation', investor: 'Investing in AI',
  attendee: 'Coming to watch and learn', press: 'Press and media',
}
const domainOf = (u: unknown) => {
  const s = String(u || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split(/[\/?#:\s]/)[0]
  return /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/.test(s) ? s : ''
}
const firstLine = (r: any) => String(r.message || '').split('\n')[0]
const listedWords = (r: any, m: any) => text(m.directory_text || m.summary || firstLine(r), 700)

function directoryCard(r: any) {
  const m = parseMeta(r.metadata)
  const site = text(m.website, 300)
  const d = domainOf(site)
  return {
    id: r.id, company: String(r.organization || ''), agent: String(m.agent_name || ''), category: String(m.category || ''), category_label: String(m.category_label || ''),
    summary: listedWords(r, m), domain: d, website: d ? (/^https?:\/\//i.test(site) ? site : 'https://' + site) : '',
    city: text(m.city, 80), languages: (Array.isArray(m.languages) ? m.languages : []).map((k: string) => AGENT_LANGUAGES[k]).filter(Boolean),
    listed_at: m.listed_at || null,
    // The logo the company sent (Admin -> Submissions, 1 Dec 2026), else the site draws its website's icon.
    logo: /^https:\/\/[^\s"'<>]+$/.test(String(m.logo_url || '')) ? String(m.logo_url) : '',
  }
}

app.get('/api/agent-summit/companies', async (c) => {
  const rows = ((await c.env.DB.prepare(
    `SELECT id, organization, message, metadata FROM inquiries WHERE inquiry_type = 'agent_showcase' AND json_extract(metadata, '$.listed_at') IS NOT NULL
      ORDER BY json_extract(metadata, '$.listed_at') DESC LIMIT 200`
  ).all().catch(() => ({ results: [] }))) as any).results || []
  c.header('Cache-Control', 'public, max-age=120')
  return c.json({ ok: true, companies: rows.map(directoryCard), categories: AGENT_CATEGORIES })
})

app.post('/api/agent-summit/updates', async (c) => {
  const b = await c.req.json().catch(() => ({})) as any
  const email = text(b.email, 160).toLowerCase()
  const role = String(b.role || '')
  const wantWa = agreed(b.whatsapp_ok)
  const wa = wantWa ? text(b.whatsapp, 20) : ''
  const errors: { field: string; message: string }[] = []
  if (!EMAIL_RE.test(email)) errors.push({ field: 'email', message: 'Enter a valid email address.' })
  if (!UPDATE_ROLES[role]) errors.push({ field: 'role', message: 'Tell us who you are, so we send you the right news.' })
  if (wantWa && wa.replace(/\D/g, '').length < 10) errors.push({ field: 'whatsapp', message: 'Enter your WhatsApp number, with at least 10 digits.' })
  if (!agreed(b.consent)) errors.push({ field: 'consent', message: 'Please agree to the privacy policy to continue.' })
  if (errors.length) return c.json({ ok: false, error: errors.length === 1 ? errors[0].message : 'Please check the highlighted fields.', errors }, 400)
  if (text(b.website_confirm, 200)) return c.json({ ok: true, message: 'Thank you.' })
  const typo = h.emailTypo(email)
  if (typo) return c.json({ ok: false, error: typo.reason, code: 'email_typo', suggestion: typo.fixed || '', errors: [{ field: 'email', message: typo.reason }] }, 400)
  if (await ipOver(c, 'summit.updates', 30)) return c.json({ ok: false, error: 'Too many sign-ups from this connection. Please try again in an hour.' }, 429)
  const page = text(b.page, 60).replace(/[^a-z0-9/-]/gi, '')
  let id = 0, already = false
  try {
    const prev = await c.env.DB.prepare('SELECT id FROM summit_updates WHERE email = ?').bind(email).first() as any
    already = !!prev
    await c.env.DB.prepare(
      `INSERT INTO summit_updates (email, name, role, company, whatsapp, page) VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(email) DO UPDATE SET role = excluded.role, page = excluded.page, updated_at = CURRENT_TIMESTAMP, unsubscribed_at = NULL,
         name = CASE WHEN excluded.name != '' THEN excluded.name ELSE summit_updates.name END,
         company = CASE WHEN excluded.company != '' THEN excluded.company ELSE summit_updates.company END,
         whatsapp = CASE WHEN excluded.whatsapp != '' THEN excluded.whatsapp ELSE summit_updates.whatsapp END`
    ).bind(email, text(b.name, 100), role, text(b.company, 120), wa, page).run()
    const row = await c.env.DB.prepare('SELECT id FROM summit_updates WHERE email = ?').bind(email).first() as any
    id = Number(row?.id || 0)
  } catch (e) {
    if (noTable(e)) return c.json({ ok: false, error: 'The updates list opens in a day or two. Until then, write to register@bharataiinnovation.com and we will add you by hand.', code: 'not_ready' }, 503)
    throw e
  }
  await h.audit(c, 'summit.updates', 'summit_updates', id, { role, whatsapp: !!wa, again: already }, { actor: 'public registration', kind: 'public' })
  return c.json({ ok: true, already, message: (already ? 'You were already on the list, and we have updated your details. ' : 'You are on the list. ')
    + 'We will email ' + email + ' when the first accepted companies are announced, and when the running order is ready' + (wa ? ', with a short WhatsApp message to the same effect.' : '.') }, already ? 200 : 201)
})

// Admin: the companies that may go in the directory (accepted ones), and whether each is listed.
app.get('/api/admin/agent-summit/directory', async (c) => {
  const rows = ((await c.env.DB.prepare(
    `SELECT id, created_at, name, email, organization, message, metadata FROM inquiries WHERE inquiry_type = 'agent_showcase' AND json_extract(metadata, '$.accepted_at') IS NOT NULL
      ORDER BY id DESC LIMIT 500`
  ).all()) as any).results || []
  return c.json({ ok: true, companies: rows.map((r: any) => {
    const m = parseMeta(r.metadata)
    return { ...directoryCard(r), as_sent: text(m.summary || firstLine(r), 700), directory_text: m.directory_text || '', directory_ok: m.directory_ok !== false,
      agreed_at: m.directory_agreed_at || null, paid_at: m.paid_at || null, accepted_at: m.accepted_at || null, contact: r.name, email: r.email }
  }) })
})

// List a company (or take it off), and set the words shown. Body: { list: boolean, text?: string, agreed?: boolean }.
app.post('/api/admin/agent-summit/directory/:id', async (c) => {
  const id = Number(c.req.param('id'))
  const b = await c.req.json().catch(() => ({})) as any
  const row = await c.env.DB.prepare("SELECT id, name, email, organization, message, metadata FROM inquiries WHERE id = ? AND inquiry_type = 'agent_showcase'").bind(id).first() as any
  if (!row) return c.json({ ok: false, error: 'No such showcase application.' }, 404)
  const m = parseMeta(row.metadata)
  const list = !!b.list
  if (b.text !== undefined) m.directory_text = text(b.text, 700)
  if (list) {
    if (!m.paid_at) return c.json({ ok: false, error: 'A company goes in the directory once its package is paid.' }, 409)
    if (m.directory_ok === false && !m.directory_agreed_at) {
      if (!b.agreed) return c.json({ ok: false, code: 'asked_off', error: 'This company asked to be kept out of the directory. List it only if it has since agreed in writing.' }, 409)
      m.directory_agreed_at = new Date().toISOString()
    }
  }
  const first = list && !m.listed_at && !m.listed_once
  if (list) { m.listed_at = m.listed_at || new Date().toISOString(); m.listed_once = true } else if (b.list !== undefined) delete m.listed_at
  await c.env.DB.prepare('UPDATE inquiries SET metadata = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').bind(JSON.stringify(m), id).run()
  await h.audit(c, b.list === undefined ? 'summit.directory_words' : list ? 'summit.directory_list' : 'summit.directory_hide', 'inquiry', id, { agreed: !!b.agreed || undefined })
  if (first) {
    const esc = h.payEsc
    const agent = String(m.agent_name || row.organization || 'your agent')
    const html = summitMail('You are in the agent directory',
      `<p style="margin:0 0 6px;font-size:15px;color:#333;">Hi <strong>${esc(firstName(row.name))}</strong>,</p>` +
      P(`<strong>${esc(agent)}</strong> is now listed in the ${SUMMIT_EVENT_NAME} agent directory, where buyers, investors and visitors see the companies on the showcase floor.`) +
      P(`<em>${esc(listedWords(row, m))}</em>`) +
      P('To change the words, your website or anything else, reply to this email.') +
      `<div style="text-align:center;margin:0 0 6px;"><a href="https://aiagentssummit.org/ai-agent-summit/companies" style="display:inline-block;padding:12px 26px;background:#c6ff3d;color:#07080a;text-decoration:none;border-radius:4px;font-weight:bold;font-size:14px;">See the directory</a></div>`)
    const sent = h.sendEmail(c, row.email, `Listed: ${agent} in the ${SUMMIT_EVENT_NAME} agent directory`, h.noAppOnPhone(html), { unsubscribe: false }).catch((e: any) => console.error('directory email failed', e?.message))
    try { c.executionCtx.waitUntil(sent) } catch { await sent }
  }
  return c.json({ ok: true, listed: !!m.listed_at, emailed: first })
})

app.get('/api/admin/agent-summit/updates', async (c) => {
  try {
    const rows = ((await c.env.DB.prepare(
      'SELECT id, email, name, role, company, whatsapp, page, created_at, updated_at FROM summit_updates WHERE unsubscribed_at IS NULL ORDER BY id DESC LIMIT 5000'
    ).all()) as any).results || []
    const by: Record<string, number> = {}
    for (const r of rows) by[r.role] = (by[r.role] || 0) + 1
    return c.json({ ok: true, ready: true, total: rows.length, whatsapp: rows.filter((r: any) => r.whatsapp).length,
      roles: Object.entries(UPDATE_ROLES).map(([k, label]) => ({ role: k, label, n: by[k] || 0 })), rows })
  } catch (e) {
    if (noTable(e)) return c.json({ ok: true, ready: false, migration: MIGRATION_0068, total: 0, whatsapp: 0, roles: [], rows: [] })
    throw e
  }
})

// ==================== THE ENTRY PASS (29 Nov 2026) ====================
//
// The organiser: "go ahead" on the entry pass. Every confirmed summit pass gets one by
// email: a signed link (not the QR token itself, so a badge someone else holds does not
// open their details) to /summit-pass/<link>, which draws the pass with
// public/js/pass-render.js (summit name, day and logo for event 3) through the guest
// page's script, /static/guest-pass.js. The door scanner already refuses a pass of
// another event on 16 April 2027 (otherEventPass in index.tsx).
// Who gets one: event 3, payment_status 'paid' (a pending or refunded pass does not),
// main_event not 0, and a Buyer or Investor Pass only once the team has confirmed it.
// Admin -> AI Agent Summit -> Passes: Email entry passes (dry run first, each person
// once, audit summit.pass_sent; again: true sends to everyone again), and Pass link
// on a row for WhatsApp.

const PASS_LINK_UNTIL = Math.floor(Date.parse('2027-04-30T23:59:59+05:30') / 1000)
const PASS_BATCH = 80
const PASS_ELIGIBLE_SQL = `a.event_id = ${SUMMIT_EVENT_ID} AND ${SETTLED_PAY_SQL} AND COALESCE(a.main_event, 1) <> 0
  AND (a.badge_type NOT IN ('Buyer Pass', 'Investor Pass') OR ${CONFIRMED_SQL})`
const PASS_SENT_SQL = "EXISTS (SELECT 1 FROM admin_audit au WHERE au.action = 'summit.pass_sent' AND CAST(au.entity_id AS TEXT) = CAST(a.id AS TEXT))"

async function passLinkToken(c: any, id: number): Promise<string> {
  const sig = await h.sign(c, 'summit-pass:' + id + ':' + PASS_LINK_UNTIL)
  return id + '.' + PASS_LINK_UNTIL + '.' + sig.slice(0, 32)
}
async function passLinkId(c: any, token: unknown): Promise<number> {
  const m = /^(\d{1,9})\.(\d{9,11})\.([0-9a-f]{32})$/.exec(String(token || ''))
  if (!m || Number(m[2]) * 1000 < Date.now()) return 0
  const want = (await h.sign(c, 'summit-pass:' + m[1] + ':' + m[2])).slice(0, 32)
  return want && sameText(want, m[3]) ? Number(m[1]) : 0
}
export async function summitPassLink(c: any, id: number): Promise<string> {
  return SUMMIT_ORIGIN_FOR_PASS + '/summit-pass/' + await passLinkToken(c, id)
}
const SUMMIT_ORIGIN_FOR_PASS = 'https://aiagentssummit.org'
async function passHolder(c: any, id: number): Promise<any | null> {
  if (!id) return null
  return await c.env.DB.prepare(`SELECT a.* FROM attendees a WHERE a.id = ? AND ${PASS_ELIGIBLE_SQL}`).bind(id).first().catch(() => null)
}

function passPageHTML(p: any | null, qrToken: string): string {
  const esc = h.payEsc
  const first = p ? String(p.name || '').trim().split(/\s+/)[0] : ''
  const data = p ? JSON.stringify({ pass: p, token: qrToken }).replace(/</g, '\\u003c') : ''
  return `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow">
<meta name="theme-color" content="#08090c">
<title>${p ? 'Your entry pass' : 'Pass link'} - ${SUMMIT_EVENT_NAME}</title>
<link rel="icon" href="/ai-agent-summit/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/css/fonts-app.css?v=1">
<link rel="stylesheet" href="/static/guest-pass.css?v=20261116">
<style>body{background:#08090c}.gp-head{background:#0d1013;border-bottom:3px solid #c6ff3d}.gp-title,.gp-foot,.gp-hint{color:#e9eef3}.gp-when{color:#a4aeb9}.gp-btn{background:#c6ff3d;color:#07080a}</style>
</head><body>
<main class="gp">
  <header class="gp-head"><img src="/ai-agent-summit/images/brand/logo-horizontal-dark.png" alt="AI Agent Summit" class="gp-logo" width="200" height="29"></header>
  ${p ? `
  <h1 class="gp-title">Your pass, ${esc(first || p.name)}</h1>
  <p class="gp-when">Friday 16 April 2027 &middot; World Trade Center Mumbai, Cuffe Parade &middot; doors 08:30</p>
  <div class="gp-card" id="gp-card" aria-live="polite">
    <p class="gp-wait" id="gp-wait">Getting your pass ready&hellip;</p>
    <img id="gp-img" class="gp-img" alt="Your ${esc(p.badge_type || 'summit')} for ${esc(p.name)}, with the QR code the entry desk scans" hidden>
  </div>
  <button type="button" id="gp-save" class="gp-btn" hidden>Save the picture</button>
  <p class="gp-hint" id="gp-hint" hidden></p>
  <ol class="gp-steps">
    <li>Save the picture now, so it opens without the internet.</li>
    <li>At the entry desk, show this pass and a government photo ID with this name.</li>
    <li>The pass is for you only and works on 16 April 2027.</li>
  </ol>
  <p class="gp-foot">Questions? Write to register@bharataiinnovation.com or call +91 89765 80367.</p>
  <script type="application/json" id="gp-data">${data}</script>
  <script src="/js/vendor/qrcode-generator.js?v=20261029"></script>
  <script src="/js/pass-render.js?v=20261202d"></script>
  <script src="/static/guest-pass.js?v=20261116"></script>` : `
  <h1 class="gp-title">This pass link does not open</h1>
  <p class="gp-when">Check that the whole link was copied. If your pass is not confirmed yet, it opens once it is. Write to register@bharataiinnovation.com for help.</p>`}
</main>
</body></html>`
}

app.get('/summit-pass/:t', async (c) => {
  c.header('Cache-Control', 'no-store')
  c.header('X-Robots-Tag', 'noindex, nofollow')
  const a = await passHolder(c, await passLinkId(c, c.req.param('t')))
  if (!a) return c.html(passPageHTML(null, ''), 404)
  const pass = { id: Number(a.id), event_id: SUMMIT_EVENT_ID, name: a.name, company: a.company || '', job_title: a.job_title || '',
    badge_type: a.badge_type || 'Visitor Pass', role: a.role || 'attendee', avatar_url: a.avatar_url || '' }
  return c.html(passPageHTML(pass, await h.passToken(c, a.id)))
})

async function emailPass(c: any, a: any): Promise<boolean> {
  const esc = h.payEsc
  const link = await summitPassLink(c, Number(a.id))
  const html = summitMail('Your entry pass',
    `<p style="margin:0 0 6px;font-size:15px;color:#333;">Hi <strong>${esc(titledName(a.name) || 'there')}</strong>,</p>` +
    P(`Here is your entry pass for ${SUMMIT_EVENT_NAME}. Open it, save the picture to your phone, and show it with a government photo ID at the entry desk.`) +
    h.payRows([['Pass', esc(a.badge_type || 'Visitor Pass')], ['Date', 'Friday 16 April 2027, doors 08:30 IST'], ['Venue', 'World Trade Center, Cuffe Parade, Mumbai']]) +
    `<div style="text-align:center;margin:0 0 20px;"><a href="${esc(link)}" style="display:inline-block;padding:13px 28px;background:#c6ff3d;color:#07080a;text-decoration:none;border-radius:4px;font-weight:bold;font-size:15px;">Open your entry pass</a></div>` +
    P('The pass is for you only. If the button does not open, copy this link: ' + esc(link)))
  const r = await h.sendEmail(c, a.email, `Your entry pass: ${SUMMIT_EVENT_NAME}, 16 April 2027`, h.noAppOnPhone(html), { unsubscribe: false }).catch(() => null) as any
  return !(r && r.ok === false)
}

// Admin: email the entry passes. { dry?: true, only?: [ids], again?: true }. A batch at a time;
// the answer says how many are left, and the desk asks again until none are.
app.post('/api/admin/agent-summit/passes/email', async (c) => {
  const b = await c.req.json().catch(() => ({})) as any
  const only = Array.isArray(b.only) ? b.only.map(Number).filter((n: number) => n > 0).slice(0, 500) : []
  const where = `${PASS_ELIGIBLE_SQL}${b.again || only.length ? '' : ' AND NOT ' + PASS_SENT_SQL}${only.length ? ` AND a.id IN (${only.map(() => '?').join(', ')})` : ''}`
  const rows = ((((await c.env.DB.prepare(`SELECT a.id, a.name, a.email, a.badge_type FROM attendees a WHERE ${where} ORDER BY a.id`).bind(...only).all()) as any).results) || []) as any[]
  const held = (((await c.env.DB.prepare(`SELECT COUNT(*) AS n FROM attendees a WHERE a.event_id = ? AND NOT (${PASS_ELIGIBLE_SQL})`).bind(SUMMIT_EVENT_ID).first()) as any)?.n) || 0
  if (b.dry) return c.json({ ok: true, dry: true, to_send: rows.length, not_ready: Number(held) })
  let sent = 0, failed = 0
  for (const a of rows.slice(0, PASS_BATCH)) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(a.email || ''))) { failed++; continue }
    if (await emailPass(c, a)) { sent++; await h.audit(c, 'summit.pass_sent', 'attendee', a.id, { badge: a.badge_type, again: !!b.again }) } else failed++
  }
  return c.json({ ok: true, sent, failed, left: Math.max(0, rows.length - PASS_BATCH), not_ready: Number(held) })
})

// Admin: one person's pass link, to send on WhatsApp.
app.get('/api/admin/agent-summit/passes/:id/link', async (c) => {
  const a = await passHolder(c, Number(c.req.param('id')))
  if (!a) return c.json({ error: 'This pass is not confirmed yet (unpaid, refunded, or a Buyer or Investor Pass waiting for the team).' }, 409)
  return c.json({ ok: true, link: await summitPassLink(c, Number(a.id)), name: a.name })
})

// ==================== REMINDERS AND ANNOUNCEMENTS (30 Nov 2026) ====================
//
// The organiser: "take best call and finish the job". Mumbai had reminders for a payment
// left half-way and campaigns to its registrants; the summit had neither. Both are buttons
// on Admin -> AI Agent Summit -> Passes, never automatic:
//  - Remind unpaid: a Delegate, VIP or Academic Pass still 'pending' with an order. One
//    click in the email (/pay/summit-again) opens a new checkout at today's price. At most
//    REMIND_MAX reminders a person, REMIND_GAP_DAYS apart (audit summit.pay_reminder).
//  - Email registrants: a subject and a plain message to the confirmed passes (all, or one
//    pass type), with the unsubscribe line; nobody who has unsubscribed. A test goes to the
//    team address first. Each person gets a message once (audit summit.announce, keyed by
//    the subject), so a batch that stops can be pressed again.

const REMIND_GAP_DAYS = 3
const REMIND_MAX = 3
const MAIL_BATCH = 80
const UNPAID_SQL = `a.event_id = ${SUMMIT_EVENT_ID} AND lower(COALESCE(a.payment_status, '')) = 'pending' AND a.badge_type IN ('Delegate Pass', 'VIP Pass', 'Academic Pass')`

// From the email: a new checkout for the same pass, straight to CCAvenue.
app.get('/pay/summit-again', async (c) => {
  c.header('Cache-Control', 'no-store')
  const page = (title: string, body: string, status = 200) => c.html(h.payPage(title, body, 'summit'), status as any)
  const order = await h.orderFromLinkToken(c, String(c.req.query('o') || ''))
  // Only a plain pass order (Delegate, VIP, Academic): never a showcase package, group booking or masterclass seat, which have their own pages.
  if (!order || !isSummitOrder(order) || !SUMMIT_PASS_PRICES_INR[String(order.pass_type)]) {
    return page('Link not valid', h.payH1('That payment link is not valid.') + h.payP('Nothing has been charged. Start again from the summit page.') + h.payButton(SUMMIT_PAGE + 'attend', 'Get a pass'), 404)
  }
  const a = await c.env.DB.prepare('SELECT * FROM attendees WHERE id = ? AND event_id = ?').bind(order.attendee_id, SUMMIT_EVENT_ID).first() as any
  if (!a) return page('Link not valid', h.payH1('That payment link is not valid.') + h.payButton(SUMMIT_PAGE + 'attend', 'Get a pass'), 404)
  if (settledPay(a)) {
    return page('Already paid', h.payH1(String(a.payment_status || '').trim().toLowerCase() === 'waived' ? 'Your pass is already confirmed. There is nothing to pay.' : 'Your pass is already paid. Thank you.') + h.payP(`Your <strong>${h.payEsc(a.badge_type)}</strong> for ${SUMMIT_EVENT_NAME} is confirmed. We email your entry pass in the week before the summit.`) + h.payButton(SUMMIT_PAGE, 'Back to the AI Agent Summit'))
  }
  if (!(await h.onlinePaymentsOn(c))) return page('Try again later', h.payH1('Online payment is not available just now.') + h.payP('Nothing was charged. Please try the link again in a little while, or write to register@bharataiinnovation.com.'), 503)
  const r = await startSummitOrder(c, a, String(order.pass_type))
  if ('error' in r) return page('Not started', h.payH1('We could not start the payment.') + h.payP(h.payEsc(r.error)), r.status)
  return c.redirect(r.pay_url, 303)
})

async function unpaidToRemind(c: any): Promise<any[]> {
  const rows = ((((await c.env.DB.prepare(
    `SELECT a.id, a.name, a.email, a.badge_type,
            (SELECT o.order_id FROM payment_orders o WHERE o.attendee_id = a.id AND o.event_id = ? AND o.status <> 'paid' AND o.pass_type = a.badge_type ORDER BY o.id DESC LIMIT 1) AS last_order,
            (SELECT COUNT(*) FROM admin_audit au WHERE au.action = 'summit.pay_reminder' AND au.entity_id = CAST(a.id AS TEXT)) AS reminded,
            (SELECT MAX(au.created_at) FROM admin_audit au WHERE au.action = 'summit.pay_reminder' AND au.entity_id = CAST(a.id AS TEXT)) AS last_reminder
       FROM attendees a WHERE ${UNPAID_SQL} ORDER BY a.id`
  ).bind(SUMMIT_EVENT_ID).all()) as any).results) || []) as any[]
  const gap = Date.now() - REMIND_GAP_DAYS * 86400000
  return rows.filter((r) => r.last_order && Number(r.reminded) < REMIND_MAX &&
    (!r.last_reminder || Date.parse(String(r.last_reminder).replace(' ', 'T') + 'Z') < gap))
}

app.post('/api/admin/agent-summit/remind-unpaid', async (c) => {
  const b = await c.req.json().catch(() => ({})) as any
  const rows = await unpaidToRemind(c)
  if (b.dry) return c.json({ ok: true, dry: true, to_send: rows.length })
  const base = await checkoutBase(c)
  let sent = 0, failed = 0
  for (const a of rows.slice(0, MAIL_BATCH)) {
    const amounts = summitPassAmounts(String(a.badge_type))
    const link = base + '/pay/summit-again?o=' + encodeURIComponent(await h.payLinkToken(c, a.last_order))
    const esc = h.payEsc
    const html = summitMail('Your pass is waiting',
      `<p style="margin:0 0 6px;font-size:15px;color:#333;">Hi <strong>${esc(titledName(a.name) || 'there')}</strong>,</p>` +
      P(`You started a <strong>${esc(a.badge_type)}</strong> for ${SUMMIT_EVENT_NAME}, but the payment did not go through, so the pass is not confirmed yet. Nothing was charged for it.`) +
      h.payRows([['Pass', esc(a.badge_type)], ...(amounts ? [['To pay', `&#8377;${h.rupees(amounts.total)} <span style="font-weight:normal;color:#666;">(includes GST, today's price)</span>`] as [string, string]] : []), ['Date', 'Friday 16 April 2027, World Trade Center Mumbai']]) +
      `<div style="text-align:center;margin:0 0 20px;"><a href="${esc(link)}" style="display:inline-block;padding:13px 28px;background:#c6ff3d;color:#07080a;text-decoration:none;border-radius:4px;font-weight:bold;font-size:15px;">Complete the payment</a></div>` +
      P('If you have paid already, or have changed your mind, you can ignore this email.'))
    const r = await h.sendEmail(c, a.email, `Your ${a.badge_type} is waiting: ${SUMMIT_EVENT_NAME}`, h.noAppOnPhone(html), { unsubscribe: false }).catch(() => null) as any
    if (r && r.ok === false) { failed++; continue }
    sent++
    await h.audit(c, 'summit.pay_reminder', 'attendee', a.id, { order_id: a.last_order, badge: a.badge_type })
  }
  return c.json({ ok: true, sent, failed, left: Math.max(0, rows.length - MAIL_BATCH) })
})

// The message: plain text the team types. Blank lines make paragraphs, links work.
function announceHTML(message: string): string {
  const esc = h.payEsc
  return String(message).replace(/\r\n/g, '\n').trim().split(/\n{2,}/).map((para) =>
    P(esc(para).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" style="color:#3a5a00;font-weight:bold;">$1</a>').replace(/\n/g, '<br>'))).join('')
}
async function announceKey(subject: string): Promise<string> {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(subject.trim().toLowerCase())))
  return Array.from(d.slice(0, 8)).map((x) => x.toString(16).padStart(2, '0')).join('')
}
const AUDIENCES = ['all', 'Visitor Pass', 'Delegate Pass', 'VIP Pass', 'Academic Pass', 'Buyer Pass', 'Investor Pass', 'Exhibitor']

app.post('/api/admin/agent-summit/announce', async (c) => {
  const b = await c.req.json().catch(() => ({})) as any
  const subject = text(b.subject, 140)
  const message = String(b.message ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, 6000)
  const audience = AUDIENCES.includes(String(b.audience)) ? String(b.audience) : 'all'
  if (subject.length < 4) return c.json({ error: 'Write a subject.' }, 400)
  if (message.length < 20) return c.json({ error: 'Write the message (at least a sentence).' }, 400)
  const html = summitMail(h.payEsc(subject), `<p style="margin:0 0 6px;font-size:15px;color:#333;">Hi,</p>` + announceHTML(message))
  if (b.test) {
    const to = await teamAddress(c)
    await h.sendEmail(c, to, '[Test] ' + subject, h.noAppOnPhone(html), { unsubscribe: false })
    return c.json({ ok: true, test: true, to })
  }
  const key = await announceKey(subject)
  let unsub = ''
  try { await c.env.DB.prepare('SELECT unsubscribed_at FROM attendees LIMIT 1').first(); unsub = ' AND a.unsubscribed_at IS NULL' } catch { /* pre-0042 */ }
  const rows = ((((await c.env.DB.prepare(
    `SELECT a.id, a.name, a.email FROM attendees a WHERE ${PASS_ELIGIBLE_SQL}${unsub}${audience === 'all' ? '' : ' AND a.badge_type = ?'}
       AND NOT EXISTS (SELECT 1 FROM admin_audit au WHERE au.action = 'summit.announce' AND au.entity_id = CAST(a.id AS TEXT) AND json_extract(au.detail, '$.key') = ?)
     ORDER BY a.id`
  ).bind(...(audience === 'all' ? [] : [audience]), key).all()) as any).results) || []) as any[]
  if (b.dry) return c.json({ ok: true, dry: true, to_send: rows.length })
  let sent = 0, failed = 0
  for (const a of rows.slice(0, MAIL_BATCH)) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(a.email || ''))) { failed++; continue }
    const personal = html.replace('<p style="margin:0 0 6px;font-size:15px;color:#333;">Hi,</p>', `<p style="margin:0 0 6px;font-size:15px;color:#333;">Hi <strong>${h.payEsc(titledName(a.name) || 'there')}</strong>,</p>`)
    const r = await h.sendEmail(c, a.email, subject, h.noAppOnPhone(personal), {}).catch(() => null) as any
    if (r && r.ok === false) { failed++; continue }
    sent++
    await h.audit(c, 'summit.announce', 'attendee', a.id, { key, subject, audience })
  }
  return c.json({ ok: true, sent, failed, left: Math.max(0, rows.length - MAIL_BATCH) })
})

// ==================== Group passes and agent tours (29 Nov 2026) ====================
// The organiser, 29 Nov 2026, on the benchmark's open items: groups get 10% off from 5 passes and
// 15% off from 10, paid online; agent tours both ways, self-guided theme routes for everyone (the
// tours page builds them from the agent directory) and staff-led walks that Delegate, VIP and
// confirmed Buyer and Investor pass holders book. A walk's time is shown only once a pass holder
// has signed in, so nothing here publishes a schedule.
//
// Group passes. One CCAvenue order for the whole group, under the person paying (who may or may not
// be coming). payment_orders.pass_type is 'Group booking: <n> x <pass>', which Mumbai's
// GROUP_ORDER_RE ('^Group: ') never matches; settlePaidOrder (index.tsx) sends it to
// settleSummitGroupOrder before Mumbai's group check. The people wait in group_orders (0059, the
// Mumbai table, applied in November) with event_id 3, and nobody is registered before the money
// lands. Delegate or VIP only: the Academic Pass is already a concession. One pass costs today's
// price (the Delegate early price until 31 Jan 2027) less the tier, to the rupee, + 18% GST.
export const SUMMIT_GROUP_TIERS: { min: number; pct: number }[] = [{ min: 10, pct: 15 }, { min: 5, pct: 10 }]
const SGROUP_MIN = SUMMIT_GROUP_TIERS[SUMMIT_GROUP_TIERS.length - 1].min
const SGROUP_MAX = 50
const SGROUP_PASSES: Record<string, string> = { delegate: 'Delegate Pass', vip: 'VIP Pass' }
const SGROUP_RE = /^Group booking: (\d{1,3}) x (Delegate Pass|VIP Pass)$/
const sgroupPct = (n: number) => (SUMMIT_GROUP_TIERS.find((t) => n >= t.min) || { pct: 0 }).pct
const sgroupUnitInr = (pass: string, n: number) => { const p = sgroupPct(n); const list = summitPrice(pass); return p && list ? Math.round(list * (100 - p) / 100) : 0 }
function sgroupAmounts(pass: string, n: number) {
  const unit = sgroupUnitInr(pass, n)
  if (!unit) return null
  const unitBase = unit * 100
  const base = unitBase * n
  const gst = Math.round(base * h.consts().PASS_GST_RATE / 100)
  return { unit, unitBase, unitTotal: unitBase + Math.round(unitBase * h.consts().PASS_GST_RATE / 100), base, gst, total: base + gst }
}
export function isSummitGroupOrder(o: any): boolean { return isSummitOrder(o) && SGROUP_RE.test(String(o?.pass_type || '')) }
const sgroupOf = (o: any) => { const m = SGROUP_RE.exec(String(o?.pass_type || '')); return m ? { qty: Number(m[1]), pass: m[2] } : null }
const plural = (n: number, pass: string) => n + ' ' + pass + (n === 1 ? '' : 'es')
const GROUP_PAGE = '/ai-agent-summit/group'
const SG_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

let _sgroupTable = false
async function sgroupReady(c: any): Promise<boolean> {
  if (_sgroupTable) return true
  try { await c.env.DB.prepare('SELECT id FROM group_orders LIMIT 1').first(); _sgroupTable = true } catch { /* 0059 has not run */ }
  return _sgroupTable
}

// A pass this person already holds for the summit that a group pass must not replace: a paid
// Delegate, VIP or Academic Pass, or anything the organisers set (Exhibitor, Speaker ...).
// A free Visitor Pass, a Buyer or Investor Pass, or a pass still waiting for payment is fine.
function holdsPass(a: any): boolean {
  if (!a) return false
  const badge = String(a.badge_type || '').trim()
  const { PAID_TIERS, FREE_BADGE_RE } = h.consts()
  if (!badge || FREE_BADGE_RE.test(badge) || ['Visitor Pass', 'Buyer Pass', 'Investor Pass'].includes(badge)) return false
  if (PAID_TIERS.includes(badge) || badge === 'Academic Pass') return settledPay(a)
  return true
}

app.get('/api/agent-summit/group', async (c) => {
  c.header('Cache-Control', 'no-store')
  const prices = Object.fromEntries(Object.entries(SGROUP_PASSES).map(([k, p]) => [k, { label: p, list: summitPrice(p), early: summitPrice(p) !== (SUMMIT_PASS_PRICES_INR[p] || 0) }]))
  return c.json({ ok: true, ready: await sgroupReady(c), pay: !!(await h.onlinePaymentsOn(c)), tiers: SUMMIT_GROUP_TIERS, min: SGROUP_MIN, max: SGROUP_MAX, gst: h.consts().PASS_GST_RATE, prices })
})

app.post('/api/agent-summit/group', async (c) => {
  const b = await c.req.json().catch(() => ({})) as any
  const pass = SGROUP_PASSES[String(b.pass || '').toLowerCase()]
  const bad = (error: string, field = '', row?: number, status = 400) => c.json({ ok: false, error, field, row }, status)
  if (!pass) return bad('Choose the pass for your group: Delegate or VIP.', 'pass')
  if (!(await sgroupReady(c))) return bad('Group booking opens shortly. Write to register@bharataiinnovation.com and we will hold your places.', '', undefined, 503)
  if (!(await h.onlinePaymentsOn(c))) return bad('Online payment is not available just now. Nothing was charged. Please try again in a little while, or write to register@bharataiinnovation.com.', '', undefined, 503)
  const by = b.buyer || {}
  const buyer = {
    name: text(by.name, 120), email: text(by.email, 160).toLowerCase(), mobile: text(by.mobile, 20),
    company: text(by.organization || by.company, 160), job_title: text(by.job_title, 120),
  }
  if (!buyer.name) return bad('Your name is required.', 'buyer_name')
  if (!SG_EMAIL_RE.test(buyer.email)) return bad('Please check your email. It should look like name@example.com.', 'buyer_email')
  if (buyer.mobile.replace(/\D/g, '').length < 10) return bad('Please check your mobile number. It needs at least 10 digits.', 'buyer_mobile')
  if (!buyer.company) return bad('Your organisation is required.', 'buyer_org')
  const typo = h.emailTypo(buyer.email)
  if (typo) return bad(typo.reason, 'buyer_email')
  if (!agreed(b.consent)) return bad('Please agree to the terms and privacy policy to continue.', 'consent')

  const raw: any[] = Array.isArray(b.members) ? b.members.slice(0, SGROUP_MAX * 2) : []
  const people = raw.map((p) => ({ name: text(p?.name, 120), email: text(p?.email, 160).toLowerCase(), mobile: text(p?.mobile, 20), designation: text(p?.job_title || p?.designation, 120) }))
    .filter((p) => p.name || p.email || p.mobile)
  if (people.length < SGROUP_MIN) return bad(`A group booking is ${SGROUP_MIN} passes or more. Add everyone who is coming, with their own email and mobile.`, 'members')
  if (people.length > SGROUP_MAX) return bad(`One booking takes up to ${SGROUP_MAX} people. For more, make a second booking, or write to register@bharataiinnovation.com.`, 'members')
  const seenE = new Set<string>(), seenM = new Set<string>()
  for (let i = 0; i < people.length; i++) {
    const p = people[i], n = i + 1
    if (!p.name) return bad(`Person ${n}: add their name.`, 'members', n)
    if (!SG_EMAIL_RE.test(p.email)) return bad(`Person ${n}: check the email. It should look like name@example.com.`, 'members', n)
    const t = h.emailTypo(p.email)
    if (t) return bad(`Person ${n}: ${t.reason}`, 'members', n)
    if (p.mobile.replace(/\D/g, '').length < 10) return bad(`Person ${n}: check the mobile number. It needs at least 10 digits.`, 'members', n)
    const mk = h.mobileKey(p.mobile)
    if (seenE.has(p.email)) return bad(`Person ${n} has the same email as someone above. Each person needs their own.`, 'members', n)
    if (seenM.has(mk)) return bad(`Person ${n} has the same mobile number as someone above. Each person needs their own.`, 'members', n)
    seenE.add(p.email); seenM.add(mk)
  }
  const billing = b.billing !== undefined ? h.cleanBilling(b.billing) : undefined
  if (billing && 'error' in billing) return bad(billing.error, 'billing')
  if (await ipOver(c, 'summit.group', 20)) return bad('Too many attempts from this connection. Please try again in an hour, or write to register@bharataiinnovation.com.', '', undefined, 429)

  // Someone on the list who already has a pass, or whose mobile belongs to another registration.
  const members: any[] = []
  for (let i = 0; i < people.length; i++) {
    const p = people[i], n = i + 1
    const a = await c.env.DB.prepare('SELECT * FROM attendees WHERE event_id = ? AND lower(email) = ? ORDER BY id LIMIT 1').bind(SUMMIT_EVENT_ID, p.email).first() as any
    if (holdsPass(a)) return bad(`Person ${n} (${p.email}) already has a ${a.badge_type} for the AI Agent Summit. Take them off this booking.`, 'members', n, 409)
    if (a && h.mobileKey(a.mobile) && h.mobileKey(a.mobile) !== h.mobileKey(p.mobile)) {
      return bad(`Person ${n} (${p.email}) is registered for the AI Agent Summit with another mobile number. Use that number for them.`, 'members', n, 409)
    }
    if (!a) {
      const holder = await h.mobileHolder(c, SUMMIT_EVENT_ID, p.mobile)
      if (holder) return bad(`Person ${n}: this mobile number is registered for the AI Agent Summit with ${h.maskEmail(holder.email)}. Each person needs their own number.`, 'members', n, 409)
    }
    members.push({ ...p, attendee_id: a ? a.id : null })
  }
  const amounts = sgroupAmounts(pass, people.length)
  if (!amounts) return bad('That pass cannot be booked as a group.', 'pass')

  // The person paying, as an event-3 attendee: the order, receipt and invoice hang off one. A new
  // contact gets the free Visitor Pass, as a showcase contact does; one on the list gets theirs at payment.
  await ensureSummitEvent(c)
  const pick = () => c.env.DB.prepare('SELECT * FROM attendees WHERE event_id = ? AND lower(email) = ? ORDER BY id LIMIT 1').bind(SUMMIT_EVENT_ID, buyer.email).first()
  let payer = await pick() as any
  if (!payer) {
    const holder = await h.mobileHolder(c, SUMMIT_EVENT_ID, buyer.mobile)
    if (holder) return bad('Your mobile number is already registered for the AI Agent Summit with ' + h.maskEmail(holder.email) + '. Use that email for yourself.', 'buyer_mobile', undefined, 409)
    try {
      const made = await c.env.DB.prepare(
        `INSERT INTO attendees (event_id, name, email, company, job_title, mobile, city, industry, lunch_inclusion, badge_type, payment_status, registration_source, registration_date)
         VALUES (?, ?, ?, ?, ?, ?, '', '', 'No', 'Visitor Pass', 'paid', 'agent-summit-group', datetime('now'))`
      ).bind(SUMMIT_EVENT_ID, buyer.name, buyer.email, buyer.company, buyer.job_title, buyer.mobile).run()
      payer = await c.env.DB.prepare('SELECT * FROM attendees WHERE id = ?').bind(made.meta.last_row_id).first()
    } catch (e: any) {
      if (!String(e?.message || '').includes('UNIQUE')) {
        console.error('summit group payer failed', buyer.email, e?.message)
        return bad('We could not start the booking. Nothing was charged. Please try again.', '', undefined, 500)
      }
      payer = await pick()
    }
  } else if (h.mobileKey(payer.mobile) && h.mobileKey(payer.mobile) !== h.mobileKey(buyer.mobile)) {
    return bad(buyer.email + ' is registered for the AI Agent Summit with another mobile number. Please use that number.', 'buyer_mobile', undefined, 409)
  }
  if (!payer) return bad('We could not start the booking. Nothing was charged. Please try again.', '', undefined, 500)
  const recent = await c.env.DB.prepare(
    "SELECT COUNT(*) AS n FROM payment_orders WHERE attendee_id = ? AND event_id = ? AND created_at > datetime('now', '-1 hour')"
  ).bind(payer.id, SUMMIT_EVENT_ID).first() as any
  if (Number(recent?.n || 0) >= h.consts().PAY_ORDERS_PER_HOUR) return bad('That is a lot of payment attempts in one hour. Please wait a little, or write to register@bharataiinnovation.com.', '', undefined, 429)
  if (billing && billing.billing) await h.saveBilling(c, payer.id, billing.billing)

  const rand = Array.from(crypto.getRandomValues(new Uint8Array(4))).map((x) => (x % 36).toString(36)).join('')
  const orderId = ('BAI' + payer.id + '-' + Date.now().toString(36) + rand).toUpperCase()
  const label = 'Group booking: ' + people.length + ' x ' + pass
  await c.env.DB.prepare(
    'INSERT INTO group_orders (event_id, order_id, buyer_attendee_id, pass_type, qty, unit_base_paise, members, buyer, billing) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  ).bind(SUMMIT_EVENT_ID, orderId, payer.id, pass, people.length, amounts.unitBase, JSON.stringify(members), JSON.stringify(buyer), billing && billing.billing ? JSON.stringify(billing.billing) : '').run()
  await c.env.DB.prepare(
    'INSERT INTO payment_orders (order_id, attendee_id, event_id, pass_type, previous_badge, base_paise, gst_paise, amount_paise) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).bind(orderId, payer.id, SUMMIT_EVENT_ID, label, '', amounts.base, amounts.gst, amounts.total).run()
  await h.audit(c, 'summit.group.order', 'attendee', payer.id, { order_id: orderId, pass, qty: people.length, pct: sgroupPct(people.length), amount_paise: amounts.total }, { actor: 'group booking', kind: 'public' })
  return c.json({ ok: true, order_id: orderId, qty: people.length, unit_inr: amounts.unit, pct: sgroupPct(people.length), amount: amounts.total / 100,
    pay_url: (await checkoutBase(c)) + '/pay/ccavenue/' + await h.payLinkToken(c, orderId) })
})

// The money has arrived for a group: each person gets the pass, paid, with lunch; someone who got
// a pass of their own meanwhile is passed over, and the payer and the team are told so the team
// can refund or swap it. The payer gets the receipt and a summary; the team is told.
export async function settleSummitGroupOrder(c: any, order: any, trackingId: string, paymentMode: string) {
  const g = await c.env.DB.prepare('SELECT * FROM group_orders WHERE order_id = ? AND event_id = ?').bind(order.order_id, SUMMIT_EVENT_ID).first() as any
  if (!g) throw new Error('no group_orders row for ' + order.order_id)
  const kind = sgroupOf(order) || { qty: Number(g.qty), pass: String(g.pass_type) }
  const pass = kind.pass
  const unitTotal = Number(g.unit_base_paise) + Math.round(Number(g.unit_base_paise) * h.consts().PASS_GST_RATE / 100)
  const buyer = parseMeta(g.buyer)
  let members: any[] = []
  try { members = JSON.parse(g.members || '[]') || [] } catch { members = [] }
  const done: any[] = [], skipped: any[] = []
  for (const p of members) {
    const email = String(p.email || '').toLowerCase()
    let a = await c.env.DB.prepare('SELECT * FROM attendees WHERE event_id = ? AND lower(email) = ? ORDER BY id LIMIT 1').bind(SUMMIT_EVENT_ID, email).first() as any
    if (holdsPass(a)) { skipped.push({ ...p, why: 'already had a ' + a.badge_type }); continue }
    if (a) {
      await c.env.DB.prepare("UPDATE attendees SET badge_type = ?, payment_status = 'paid', payment_amount = ?, lunch_inclusion = 'Yes', company = CASE WHEN COALESCE(company, '') = '' THEN ? ELSE company END WHERE id = ? AND event_id = ?")
        .bind(pass, (unitTotal / 100).toFixed(2), String(buyer.company || ''), a.id, SUMMIT_EVENT_ID).run()
    } else {
      const holder = await h.mobileHolder(c, SUMMIT_EVENT_ID, p.mobile)
      if (holder) { skipped.push({ ...p, why: 'their mobile number was registered meanwhile with ' + h.maskEmail(holder.email) }); continue }
      try {
        const made = await c.env.DB.prepare(
          `INSERT INTO attendees (event_id, name, email, company, job_title, mobile, city, industry, lunch_inclusion, badge_type, payment_status, payment_amount, registration_source, registration_date)
           VALUES (?, ?, ?, ?, ?, ?, '', '', 'Yes', ?, 'paid', ?, 'agent-summit-group', datetime('now'))`
        ).bind(SUMMIT_EVENT_ID, String(p.name || ''), email, String(buyer.company || ''), String(p.designation || ''), String(p.mobile || ''), pass, (unitTotal / 100).toFixed(2)).run()
        a = await c.env.DB.prepare('SELECT * FROM attendees WHERE id = ?').bind(made.meta.last_row_id).first()
      } catch (e: any) {
        skipped.push({ ...p, why: 'could not be registered (' + String(e?.message || e).slice(0, 80) + ')' }); continue
      }
    }
    done.push({ ...p, attendee_id: a.id })
  }
  const status = (p: any) => done.some((d) => d.email === p.email) ? 'confirmed' : 'passed over'
  await c.env.DB.prepare("UPDATE group_orders SET status = 'paid', paid_at = datetime('now'), members = ? WHERE id = ?")
    .bind(JSON.stringify(members.map((p) => ({ ...p, attendee_id: (done.find((d) => d.email === p.email) || p).attendee_id || null, status: status(p) }))), g.id).run()
  await h.audit(c, 'payment.received', 'attendee', order.attendee_id, {
    order_id: order.order_id, tracking_id: trackingId, pass_type: order.pass_type, amount_paise: order.amount_paise, payment_mode: paymentMode,
    group: { pass, qty: members.length, confirmed: done.length, passed_over: skipped.map((s) => s.email) },
  }, { actor: 'CCAvenue', kind: 'gateway' })

  const mails = (async () => {
    const esc = h.payEsc
    const payer = await c.env.DB.prepare('SELECT * FROM attendees WHERE id = ?').bind(order.attendee_id).first() as any
    const receipt = payer ? await h.receiptForOrder(c, order, payer, trackingId).catch(() => null) : null
    const lines = SUMMIT_PASS_LINES[pass] || ''
    try {
      for (const p of done) {
        const html = summitMail('Your pass is confirmed',
          `<p style="margin:0 0 6px;font-size:15px;color:#333;">Hi <strong>${esc(titledName(p.name) || 'there')}</strong>,</p>` +
          P(`${esc(buyer.name || 'Your colleague')}${buyer.company ? ' of ' + esc(buyer.company) : ''} has booked you a <strong>${esc(pass)}</strong> for ${SUMMIT_EVENT_NAME}. It is paid, so there is nothing for you to do.`) +
          h.payRows([['Pass', esc(pass)], ['Includes', esc(lines)], ['Date', 'Friday 16 April 2027, doors 08:30 IST'], ['Venue', 'World Trade Center, Cuffe Parade, Mumbai'], ['Reference', 'AAS27-' + esc(p.attendee_id)]]) +
          P('In the week before the summit we will email your entry pass. You can sign in to the summit app at aiagentssummit.org/app with this email.') +
          `<div style="text-align:center;margin:0 0 6px;"><a href="https://aiagentssummit.org/ai-agent-summit/ai-agent-summit-2027.ics" style="display:inline-block;padding:12px 26px;background:#c6ff3d;color:#07080a;text-decoration:none;border-radius:4px;font-weight:bold;font-size:14px;">Save the date</a></div>`)
        await h.sendEmail(c, p.email, `Your ${pass} for ${SUMMIT_EVENT_NAME} is confirmed`, h.noAppOnPhone(html), { unsubscribe: false }).catch((e: any) => console.error('group member mail', p.email, e?.message))
      }
      const amount = h.rupees(Number(order.amount_paise))
      const list = members.map((p) => `<li>${esc(p.name)}, ${esc(p.email)}: ${status(p)}${skipped.find((s) => s.email === p.email) ? ' (' + esc(skipped.find((s) => s.email === p.email).why) + ')' : ''}</li>`).join('')
      const html = summitMail('Payment received',
        `<p style="margin:0 0 6px;font-size:15px;color:#333;">Hi <strong>${esc(titledName(buyer.name) || 'there')}</strong>,</p>` +
        P(`Thank you. The payment has arrived and ${done.length === members.length ? 'all ' + plural(members.length, pass) : plural(done.length, pass) + ' of ' + members.length} for ${SUMMIT_EVENT_NAME} ${done.length === 1 ? 'is' : 'are'} confirmed. Each person has their own email from us.`) +
        h.payRows([
          ['Passes', esc(plural(members.length, pass)) + ' at ' + sgroupPct(members.length) + '% off'],
          ['Amount paid', `&#8377;${amount} <span style="font-weight:normal;color:#666;">(includes ${h.consts().PASS_GST_RATE}% GST)</span>`],
          ['Order number', esc(order.order_id)], ['CCAvenue reference', esc(trackingId)],
        ]) +
        `<ul style="margin:0 0 16px 18px;padding:0;font-size:14px;line-height:1.7;color:#444;">${list}</ul>` +
        (skipped.length ? P('<strong>Someone was passed over</strong> because they got a pass of their own after you started the booking. Our team has been told and will write to you about a refund or a swap.') : '') +
        (receipt ? P(`Receipt <strong>${esc(receipt.invoice_no)}</strong>: <a href="${esc(receipt.url)}" style="color:#3a5a00;font-weight:bold;">view the receipt</a>. Your GST invoice follows separately.`) : P('Your receipt and GST invoice follow separately.')))
      if (buyer.email) await h.sendEmail(c, buyer.email, `Payment received: ${plural(members.length, pass)} for ${SUMMIT_EVENT_NAME}`, h.noAppOnPhone(html), { unsubscribe: false })
      await h.sendEmail(c, await teamAddress(c), `Group paid, AI Agent Summit: ${buyer.company || buyer.name}, ${plural(members.length, pass)}, Rs ${amount}${skipped.length ? ' (CHECK: ' + skipped.length + ' passed over)' : ''}`,
        `<div style="font-family:Arial,sans-serif;max-width:560px;font-size:14px;line-height:1.6;color:#333;"><p style="margin:0 0 12px;"><strong>${esc(buyer.company || '')}</strong> paid &#8377;${amount} including GST for ${esc(plural(members.length, pass))} at ${sgroupPct(members.length)}% off: order ${esc(order.order_id)}, CCAvenue ${esc(trackingId)}${paymentMode ? ' (' + esc(paymentMode) + ')' : ''}. Booked by ${esc(buyer.name)}, ${esc(buyer.email)}, ${esc(buyer.mobile)}.${receipt ? ' Receipt ' + esc(receipt.invoice_no) + '.' : ' <strong>No receipt was raised automatically: raise it by hand.</strong>'}</p>` +
        `<ul style="margin:0 0 12px 18px;padding:0;">${list}</ul>` +
        (skipped.length ? '<p style="margin:0;color:#8a1c12;"><strong>Passed over: refund or swap these places with the buyer.</strong></p>' : '') + '</div>', { unsubscribe: false })
    } catch (e: any) { console.error('summit group emails failed', order?.order_id, e?.message) }
  })()
  let scheduled = false
  try { c.executionCtx.waitUntil(mails); scheduled = true } catch { /* no ctx */ }
  if (!scheduled) await mails
}
const SUMMIT_PASS_LINES: Record<string, string> = {
  'Delegate Pass': 'A reserved seat in the main hall, lunch, the summit app and the demo video library',
  'VIP Pass': 'Everything in Delegate, front-row seating, the VIP lounge and the cocktail evening',
}

// The result page for a group order (summitPayResult sends it here).
export async function summitGroupPayResult(c: any, order: any) {
  const esc = h.payEsc
  const no = esc(order.order_id)
  const kind = sgroupOf(order)
  const page = (title: string, body: string) => c.html(h.payPage(title, body, 'summit'))
  const again = h.payButton(GROUP_PAGE, 'Start the booking again')
  if (order.status === 'paid') {
    return page('Payment received', h.payH1('Payment received. Thank you.') +
      h.payP(`Your ${esc(kind ? plural(kind.qty, kind.pass) : 'group passes')} for ${SUMMIT_EVENT_NAME} ${kind && kind.qty === 1 ? 'is' : 'are'} confirmed. Each person gets their own email, and you get the receipt and a summary.`) +
      h.payRows([['Amount paid', `&#8377;${h.rupees(Number(order.amount_paise))} <span style="font-weight:normal;color:#666;">(includes GST)</span>`], ['Order number', no], ['CCAvenue reference', esc(order.tracking_id)]]) +
      h.payButton(SUMMIT_PAGE + 'ai-agent-summit-2027.ics', 'Save the date'))
  }
  if (order.status === 'awaited') {
    return page('Waiting for your bank', h.payH1('Your bank has not confirmed yet.') +
      h.payP('Please do not pay a second time. If the money has left your account, the passes are confirmed as soon as the bank reports it.') +
      h.payP(`If nothing has changed in a day, write to register@bharataiinnovation.com quoting order <strong>${no}</strong>.`))
  }
  if (order.status === 'mismatch') {
    return page('We are checking this payment', h.payH1('We need to check this payment.') +
      h.payP(`The amount the payment gateway reported is not the price of the booking, so no passes have been issued yet. Our team has been told and will write to you. Your order number is <strong>${no}</strong>.`))
  }
  return page('Payment not completed', h.payH1(order.status === 'aborted' ? 'You cancelled the payment.' : order.status === 'created' ? 'We have not heard back about this payment.' : 'The payment did not go through.') +
    h.payP('No passes have been issued for this booking. If money left your account, your bank returns it on its own; if it has not come back within a week, write to register@bharataiinnovation.com quoting order <strong>' + no + '</strong>.') + again)
}

app.get('/api/admin/agent-summit/groups', async (c) => {
  if (!(await sgroupReady(c))) return c.json({ ok: true, ready: false, groups: [] })
  const rows = ((await c.env.DB.prepare(
    `SELECT g.id, g.order_id, g.pass_type, g.qty, g.unit_base_paise, g.members, g.buyer, g.status, g.created_at, g.paid_at, o.status AS order_status, o.amount_paise
       FROM group_orders g LEFT JOIN payment_orders o ON o.order_id = g.order_id WHERE g.event_id = ? ORDER BY g.id DESC LIMIT 500`
  ).bind(SUMMIT_EVENT_ID).all()) as any).results || []
  return c.json({ ok: true, ready: true, tiers: SUMMIT_GROUP_TIERS, groups: rows.map((r: any) => {
    let members: any[] = []
    try { members = JSON.parse(r.members || '[]') || [] } catch { members = [] }
    return { id: r.id, order_id: r.order_id, pass: r.pass_type, qty: r.qty, pct: sgroupPct(Number(r.qty)), unit_inr: Number(r.unit_base_paise) / 100, status: r.status, order_status: r.order_status || '',
      amount_paise: Number(r.amount_paise) || 0, created_at: r.created_at, paid_at: r.paid_at, buyer: parseMeta(r.buyer),
      members: members.map((p) => ({ name: p.name, email: p.email, mobile: p.mobile, designation: p.designation || '', status: p.status || '' })) }
  }) })
})

// ---- Agent tours: staff-led walks (migration 0070) ----
// The team sets walks on Admin -> AI Agent Summit -> Tours: a theme, a time on 16 April, how long,
// how many people, where to meet and who leads it. A Delegate, VIP or confirmed Buyer or Investor
// pass holder signs in on /ai-agent-summit/tours with their email and mobile, sees the walks with
// their times and seats left, and books one (one walk a person; they can change or cancel it).
const MIGRATION_0070 = 'npx wrangler d1 execute bharatai-production --remote --file=migrations/0070_summit_tours.sql'
const TOUR_TOKEN_HOURS = 12
const TOUR_PASSES_SQL = `a.badge_type IN ('Delegate Pass', 'VIP Pass', 'Buyer Pass', 'Investor Pass')
  AND ((a.badge_type IN ('Buyer Pass', 'Investor Pass') AND ${CONFIRMED_SQL})
    OR (a.badge_type IN ('Delegate Pass', 'VIP Pass') AND ${SETTLED_PAY_SQL}))`
const TOUR_TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/

async function tourToken(c: any, id: number): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + TOUR_TOKEN_HOURS * 3600
  return id + '.' + exp + '.' + (await h.sign(c, 'summit-tour:' + id + ':' + exp)).slice(0, 32)
}
async function tourHolder(c: any, token: unknown): Promise<any | null> {
  const m = /^(\d{1,9})\.(\d{9,11})\.([0-9a-f]{32})$/.exec(String(token || ''))
  if (!m || Number(m[2]) * 1000 < Date.now()) return null
  const want = (await h.sign(c, 'summit-tour:' + m[1] + ':' + m[2])).slice(0, 32)
  if (!want || !sameText(want, m[3])) return null
  return await c.env.DB.prepare(`SELECT a.* FROM attendees a WHERE a.id = ? AND a.event_id = ? AND ${TOUR_PASSES_SQL}`).bind(Number(m[1]), SUMMIT_EVENT_ID).first()
}
async function toursFor(c: any, attendeeId: number) {
  const tours = ((await c.env.DB.prepare(
    `SELECT t.id, t.theme, t.starts_at, t.minutes, t.capacity, t.meet_at, t.guide, t.open, (SELECT COUNT(*) FROM summit_tour_bookings b WHERE b.tour_id = t.id) AS booked
       FROM summit_tours t ORDER BY t.starts_at, t.id`
  ).all()) as any).results || []
  const mine = await c.env.DB.prepare('SELECT tour_id FROM summit_tour_bookings WHERE attendee_id = ?').bind(attendeeId).first() as any
  return {
    tours: tours.filter((t: any) => t.open || (mine && mine.tour_id === t.id)).map((t: any) => ({
      id: t.id, theme: t.theme, starts_at: t.starts_at, minutes: t.minutes, meet_at: t.meet_at, guide: t.guide,
      seats_left: Math.max(0, Number(t.capacity) - Number(t.booked)), mine: !!(mine && mine.tour_id === t.id) })),
    booked: mine ? Number(mine.tour_id) : null,
  }
}

app.post('/api/agent-summit/tours/sign-in', async (c) => {
  const b = await c.req.json().catch(() => ({})) as any
  const email = text(b.email, 160).toLowerCase()
  const mobile = text(b.mobile, 20)
  if (!SG_EMAIL_RE.test(email) || mobile.replace(/\D/g, '').length < 10) return c.json({ ok: false, error: 'Enter the email and mobile number your pass is registered with.' }, 400)
  if (await ipOver(c, 'summit.tours', 30)) return c.json({ ok: false, error: 'Too many attempts from this connection. Please try again in an hour.' }, 429)
  const a = await c.env.DB.prepare('SELECT * FROM attendees a WHERE a.event_id = ? AND lower(a.email) = ? ORDER BY a.id LIMIT 1').bind(SUMMIT_EVENT_ID, email).first() as any
  const same = a && h.mobileKey(a.mobile) === h.mobileKey(mobile)
  if (!same) return c.json({ ok: false, error: 'We could not find an AI Agent Summit pass with that email and mobile number.' }, 404)
  const ok = await c.env.DB.prepare(`SELECT 1 AS y FROM attendees a WHERE a.id = ? AND ${TOUR_PASSES_SQL}`).bind(a.id).first()
  if (!ok) return c.json({ ok: false, code: 'not_eligible', error: 'Guided walks are for Delegate, VIP, Buyer and Investor pass holders (a Buyer or Investor Pass once it is confirmed). The self-guided routes on this page are open to everyone.' }, 403)
  try {
    return c.json({ ok: true, ready: true, token: await tourToken(c, a.id), name: firstName(a.name), pass: a.badge_type, ...(await toursFor(c, a.id)) })
  } catch (e) {
    if (noTable(e)) return c.json({ ok: true, ready: false, name: firstName(a.name), tours: [], booked: null })
    throw e
  }
})

app.post('/api/agent-summit/tours/book', async (c) => {
  const b = await c.req.json().catch(() => ({})) as any
  const a = await tourHolder(c, b.t)
  if (!a) return c.json({ ok: false, code: 'signed_out', error: 'Please sign in again with your email and mobile number.' }, 401)
  const cancel = !!b.cancel
  try {
    if (cancel) {
      await c.env.DB.prepare('DELETE FROM summit_tour_bookings WHERE attendee_id = ?').bind(a.id).run()
      await h.audit(c, 'summit.tour.cancel', 'attendee', a.id, {}, { actor: 'tour booking', kind: 'public' })
      return c.json({ ok: true, ...(await toursFor(c, a.id)) })
    }
    const id = Number(b.tour_id)
    const t = await c.env.DB.prepare('SELECT t.*, (SELECT COUNT(*) FROM summit_tour_bookings x WHERE x.tour_id = t.id AND x.attendee_id != ?) AS booked FROM summit_tours t WHERE t.id = ?').bind(a.id, id).first() as any
    if (!t || !t.open) return c.json({ ok: false, error: 'That walk is not open for booking.' }, 404)
    if (Number(t.booked) >= Number(t.capacity)) return c.json({ ok: false, code: 'full', error: 'That walk is full. Choose another.', ...(await toursFor(c, a.id)) }, 409)
    await c.env.DB.prepare(
      "INSERT INTO summit_tour_bookings (tour_id, attendee_id) VALUES (?, ?) ON CONFLICT(attendee_id) DO UPDATE SET tour_id = excluded.tour_id, created_at = datetime('now')"
    ).bind(id, a.id).run()
    await h.audit(c, 'summit.tour.book', 'attendee', a.id, { tour_id: id }, { actor: 'tour booking', kind: 'public' })
    const esc = h.payEsc
    const html = summitMail('Your walk is booked',
      `<p style="margin:0 0 6px;font-size:15px;color:#333;">Hi <strong>${esc(firstName(a.name))}</strong>,</p>` +
      P(`You are booked on a guided walk of the showcase floor at ${SUMMIT_EVENT_NAME}.`) +
      h.payRows([['Walk', esc(t.theme)], ['Starts', esc(t.starts_at) + ' IST, Friday 16 April 2027'], ['Length', esc(t.minutes) + ' minutes'], ['Meet at', esc(t.meet_at || 'the information desk')], ...(t.guide ? [['Led by', esc(t.guide)] as [string, string]] : [])]) +
      P('Please be there five minutes early. To change or cancel, sign in again at aiagentssummit.org/ai-agent-summit/tours.'))
    const sent = h.sendEmail(c, a.email, `Booked: ${t.theme}, ${t.starts_at} at ${SUMMIT_EVENT_NAME}`, h.noAppOnPhone(html), { unsubscribe: false }).catch((e: any) => console.error('tour mail', e?.message))
    try { c.executionCtx.waitUntil(sent) } catch { await sent }
    return c.json({ ok: true, ...(await toursFor(c, a.id)) })
  } catch (e) {
    if (noTable(e)) return c.json({ ok: false, error: 'Booking opens shortly.' }, 503)
    throw e
  }
})

app.get('/api/admin/agent-summit/tours', async (c) => {
  try {
    const tours = ((await c.env.DB.prepare('SELECT * FROM summit_tours ORDER BY starts_at, id').all()) as any).results || []
    const people = ((await c.env.DB.prepare(
      'SELECT b.tour_id, a.id, a.name, a.email, a.mobile, a.company, a.badge_type FROM summit_tour_bookings b JOIN attendees a ON a.id = b.attendee_id ORDER BY b.created_at'
    ).all()) as any).results || []
    return c.json({ ok: true, ready: true, tours: tours.map((t: any) => ({ ...t, people: people.filter((p: any) => p.tour_id === t.id) })) })
  } catch (e) {
    if (noTable(e)) return c.json({ ok: true, ready: false, migration: MIGRATION_0070, tours: [] })
    throw e
  }
})

app.post('/api/admin/agent-summit/tours', async (c) => {
  const b = await c.req.json().catch(() => ({})) as any
  const theme = text(b.theme, 120), starts = text(b.starts_at, 5), meet = text(b.meet_at, 160), guide = text(b.guide, 120)
  const minutes = Math.min(180, Math.max(10, Math.floor(Number(b.minutes) || 45)))
  const capacity = Math.min(200, Math.max(1, Math.floor(Number(b.capacity) || 12)))
  if (!theme) return c.json({ ok: false, error: 'Give the walk a theme, for example "Finance agents".' }, 400)
  if (!TOUR_TIME_RE.test(starts)) return c.json({ ok: false, error: 'Start time as HH:MM, for example 11:30.' }, 400)
  try {
    const id = Number(b.id) || 0
    if (id) {
      await c.env.DB.prepare('UPDATE summit_tours SET theme = ?, starts_at = ?, minutes = ?, capacity = ?, meet_at = ?, guide = ?, open = ? WHERE id = ?')
        .bind(theme, starts, minutes, capacity, meet, guide, b.open === false ? 0 : 1, id).run()
    } else {
      await c.env.DB.prepare('INSERT INTO summit_tours (theme, starts_at, minutes, capacity, meet_at, guide) VALUES (?, ?, ?, ?, ?, ?)').bind(theme, starts, minutes, capacity, meet, guide).run()
    }
    await h.audit(c, id ? 'summit.tour.edit' : 'summit.tour.add', 'summit_tours', id || null, { theme, starts, capacity })
    return c.json({ ok: true })
  } catch (e) {
    if (noTable(e)) return c.json({ ok: false, error: 'Run migration 0070 first: ' + MIGRATION_0070 }, 503)
    throw e
  }
})

app.post('/api/admin/agent-summit/tours/:id/delete', async (c) => {
  const id = Number(c.req.param('id'))
  try {
    const n = await c.env.DB.prepare('SELECT COUNT(*) AS n FROM summit_tour_bookings WHERE tour_id = ?').bind(id).first() as any
    if (Number(n?.n || 0) > 0) return c.json({ ok: false, error: 'People are booked on this walk. Close it instead, and tell them.' }, 409)
    await c.env.DB.prepare('DELETE FROM summit_tours WHERE id = ?').bind(id).run()
    await h.audit(c, 'summit.tour.delete', 'summit_tours', id, {})
    return c.json({ ok: true })
  } catch (e) {
    if (noTable(e)) return c.json({ ok: false, error: 'Run migration 0070 first: ' + MIGRATION_0070 }, 503)
    throw e
  }
})

// ==================== Masterclass seats (30 Nov 2026) ====================
// The organiser, 27 Nov 2026: masterclasses on AI agents on the summit day, in a second room, as
// a paid add-on to any summit pass; Rs 4,999 + GST a seat, 60 seats each, 90 minutes (30 Nov 2026).
// Five of them (masterclasses.html), one after another in the one room.
//
// Someone with a summit pass (any pass, the free Visitor Pass too; a paid pass must be paid) books
// with the email and mobile on that pass. One CCAvenue order a seat, under that attendee:
// payment_orders.pass_type is 'Masterclass seat: <title>', and settlePaidOrder (index.tsx) hands
// it to settleSummitMasterclassOrder, so the pass itself is never touched. The seat is a row in
// summit_masterclass_seats (migration 0071): 'held' while the payment is open (it counts against
// the 60 for an hour, as long as a payment link lasts), 'paid' once the money lands. A payment
// that lands after the room filled is still a seat (the money is taken), and the team is told.
// The running order (organiser, 30 Nov 2026, "u decide"; handbook): 90 minutes each, one room.
// `time` goes only to people with a seat (their email and result page), never on a public page or
// the public API: there is no published schedule.
export const SUMMIT_MASTERCLASSES: { key: string; title: string; lead: string; time: string }[] = [
  { key: 'sheets', title: 'Developing AI agents with Excel and Google Sheets', lead: 'Dr. Ashish Tendulkar', time: '11:15 to 12:45' },
  { key: 'leaders', title: 'AI agents for business leaders', lead: '', time: '09:30 to 11:00' },
  { key: 'building', title: 'Building agentic AI', lead: '', time: '13:30 to 15:00' },
  { key: 'bfsi', title: 'Agents in banking and insurance', lead: '', time: '15:15 to 16:45' },
  { key: 'voice', title: 'Voice agents in Indian languages', lead: '', time: '17:00 to 18:30' },
]
export const MASTERCLASS_PRICE_INR = 4999
export const MASTERCLASS_SEATS = 60
const MC_HOLD_MINUTES = 60
const MC_PREFIX = 'Masterclass seat: '
const MC_PAGE = '/ai-agent-summit/masterclasses'
const MIGRATION_0071 = 'npx wrangler d1 execute bharatai-production --remote --file=migrations/0071_summit_masterclasses.sql'
const mcByKey = (k: unknown) => SUMMIT_MASTERCLASSES.find((m) => m.key === String(k || '').toLowerCase()) || null
const mcByTitle = (t: string) => SUMMIT_MASTERCLASSES.find((m) => m.title === t) || null
export function isSummitMasterclassOrder(o: any): boolean {
  const t = String(o?.pass_type || '')
  return isSummitOrder(o) && t.startsWith(MC_PREFIX) && !!mcByTitle(t.slice(MC_PREFIX.length))
}
function mcAmounts() {
  const base = MASTERCLASS_PRICE_INR * 100
  const gst = Math.round(base * h.consts().PASS_GST_RATE / 100)
  return { base, gst, total: base + gst }
}

let _mcTable = false
async function mcReady(c: any): Promise<boolean> {
  if (_mcTable) return true
  try { await c.env.DB.prepare('SELECT id FROM summit_masterclass_seats LIMIT 1').first(); _mcTable = true } catch { /* 0071 has not run */ }
  return _mcTable
}
const MC_TAKEN_SQL = `(status = 'paid' OR (status = 'held' AND created_at > datetime('now', '-${MC_HOLD_MINUTES} minutes')))`
async function mcTaken(c: any): Promise<Record<string, number>> {
  const out: Record<string, number> = {}
  if (!(await mcReady(c))) return out
  const rows = ((await c.env.DB.prepare(`SELECT masterclass, COUNT(*) AS n FROM summit_masterclass_seats WHERE event_id = ? AND ${MC_TAKEN_SQL} GROUP BY masterclass`)
    .bind(SUMMIT_EVENT_ID).all()) as any).results || []
  for (const r of rows) out[r.masterclass] = Number(r.n) || 0
  return out
}

// Why this person cannot add a seat to their pass, or null. Any summit pass will do, but a paid
// pass has to be paid: the seat is an add-on, not a way round the pass.
function mcRefusal(a: any): string | null {
  const badge = String(a?.badge_type || '').trim()
  if (!badge) return 'We cannot find a summit pass for you. Get a pass first (the Visitor Pass is free), then book your seat.'
  const { PAID_TIERS } = h.consts()
  if ((PAID_TIERS.includes(badge) || badge === 'Academic Pass') && !settledPay(a)) {
    return 'Your ' + badge + ' is not paid yet. Finish paying for it first (the link is in the email we sent you), then book your seat.'
  }
  return null
}

app.get('/api/agent-summit/masterclasses', async (c) => {
  c.header('Cache-Control', 'no-store')
  const taken = await mcTaken(c)
  const a = mcAmounts()
  return c.json({ ok: true, ready: await mcReady(c), pay: !!(await h.onlinePaymentsOn(c)), price_inr: MASTERCLASS_PRICE_INR, gst: h.consts().PASS_GST_RATE,
    total_inr: a.total / 100, seats: MASTERCLASS_SEATS,
    masterclasses: (await mcList(c)).map((m) => ({ key: m.key, title: m.title, lead: m.lead, seats_left: Math.max(0, MASTERCLASS_SEATS - (taken[m.key] || 0)) })) })
})

app.post('/api/agent-summit/masterclass', async (c) => {
  const b = await c.req.json().catch(() => ({})) as any
  const bad = (error: string, field = '', status = 400, extra: any = {}) => c.json({ ok: false, error, field, ...extra }, status)
  const mc = mcByKey(b.masterclass)
  if (!mc) return bad('Choose a masterclass.', 'masterclass')
  const email = text(b.email, 160).toLowerCase()
  const mobile = text(b.mobile, 20)
  if (!SG_EMAIL_RE.test(email)) return bad('Please check your email. It should look like name@example.com.', 'email')
  if (mobile.replace(/\D/g, '').length < 10) return bad('Please check your mobile number. It needs at least 10 digits.', 'mobile')
  if (!agreed(b.consent)) return bad('Please agree to the terms, the refund policy and the privacy policy to continue.', 'consent')
  if (!(await mcReady(c))) return bad('Masterclass seats open shortly. Nothing was charged. Write to register@bharataiinnovation.com and we will tell you when they open.', '', 503)
  if (!(await h.onlinePaymentsOn(c))) return bad('Online payment is not available just now. Nothing was charged. Please try again in a little while, or write to register@bharataiinnovation.com.', '', 503)
  const billing = b.billing !== undefined ? h.cleanBilling(b.billing) : undefined
  if (billing && 'error' in billing) return bad(billing.error, 'billing')
  if (await ipOver(c, 'summit.masterclass', 20)) return bad('Too many attempts from this connection. Please try again in an hour, or write to register@bharataiinnovation.com.', '', 429)

  // The pass: the email and the mobile on it must both match, so nobody learns who holds a pass.
  const a = await c.env.DB.prepare('SELECT * FROM attendees WHERE event_id = ? AND lower(email) = ? ORDER BY id LIMIT 1').bind(SUMMIT_EVENT_ID, email).first() as any
  if (!a || !h.mobileKey(a.mobile) || h.mobileKey(a.mobile) !== h.mobileKey(mobile)) {
    await h.audit(c, 'summit.masterclass', 'attendee', a ? a.id : null, { masterclass: mc.key, found: false }, { actor: 'masterclass booking', kind: 'public' })
    return bad('We cannot find a summit pass with that email and mobile. Use the ones you registered with, or get a pass first (the Visitor Pass is free).', 'email', 404, { code: 'no_pass' })
  }
  const refused = mcRefusal(a)
  if (refused) return bad(refused, '', 409, { code: 'pass_unpaid' })
  const mine = await c.env.DB.prepare("SELECT id FROM summit_masterclass_seats WHERE event_id = ? AND attendee_id = ? AND masterclass = ? AND status = 'paid' LIMIT 1")
    .bind(SUMMIT_EVENT_ID, a.id, mc.key).first()
  if (mine) return bad('You already have a seat in ' + mc.title + '. To book a seat for a colleague, use their pass email and mobile.', 'masterclass', 409, { code: 'has_seat' })
  // A payment this person left open for the same masterclass gives its seat back first.
  await c.env.DB.prepare("UPDATE summit_masterclass_seats SET status = 'replaced' WHERE event_id = ? AND attendee_id = ? AND masterclass = ? AND status = 'held'")
    .bind(SUMMIT_EVENT_ID, a.id, mc.key).run()
  const taken = (await mcTaken(c))[mc.key] || 0
  if (taken >= MASTERCLASS_SEATS) return bad(mc.title + ' is full. Choose another masterclass, or write to register@bharataiinnovation.com to hear if a seat comes free.', 'masterclass', 409, { code: 'full' })
  const recent = await c.env.DB.prepare(
    "SELECT COUNT(*) AS n FROM payment_orders WHERE attendee_id = ? AND event_id = ? AND created_at > datetime('now', '-1 hour')"
  ).bind(a.id, SUMMIT_EVENT_ID).first() as any
  if (Number(recent?.n || 0) >= h.consts().PAY_ORDERS_PER_HOUR) return bad('That is a lot of payment attempts in one hour. Please wait a little, or write to register@bharataiinnovation.com.', '', 429)
  if (billing && billing.billing) await h.saveBilling(c, a.id, billing.billing)

  const amounts = mcAmounts()
  const rand = Array.from(crypto.getRandomValues(new Uint8Array(4))).map((x) => (x % 36).toString(36)).join('')
  const orderId = ('BAI' + a.id + '-' + Date.now().toString(36) + rand).toUpperCase()
  await c.env.DB.prepare('INSERT INTO summit_masterclass_seats (event_id, masterclass, attendee_id, order_id) VALUES (?, ?, ?, ?)')
    .bind(SUMMIT_EVENT_ID, mc.key, a.id, orderId).run()
  await c.env.DB.prepare(
    'INSERT INTO payment_orders (order_id, attendee_id, event_id, pass_type, previous_badge, base_paise, gst_paise, amount_paise) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).bind(orderId, a.id, SUMMIT_EVENT_ID, MC_PREFIX + mc.title, a.badge_type || '', amounts.base, amounts.gst, amounts.total).run()
  await h.audit(c, 'summit.masterclass', 'attendee', a.id, { order_id: orderId, masterclass: mc.key, amount_paise: amounts.total }, { actor: 'masterclass booking', kind: 'public' })
  return c.json({ ok: true, order_id: orderId, masterclass: mc.key, amount: amounts.total / 100,
    pay_url: (await checkoutBase(c)) + '/pay/ccavenue/' + await h.payLinkToken(c, orderId) })
})

// The money has arrived for a seat: the seat is the person's, whatever the room count says by now
// (the team is told if it went past 60). The pass is left as it is.
export async function settleSummitMasterclassOrder(c: any, order: any, trackingId: string, paymentMode: string) {
  const s = await c.env.DB.prepare('SELECT * FROM summit_masterclass_seats WHERE order_id = ? AND event_id = ?').bind(order.order_id, SUMMIT_EVENT_ID).first() as any
  if (!s) throw new Error('no summit_masterclass_seats row for ' + order.order_id)
  const mc = await mcWithLead(c, mcByKey(s.masterclass) || mcByTitle(String(order.pass_type || '').slice(MC_PREFIX.length))) || { key: s.masterclass, title: String(order.pass_type || '').slice(MC_PREFIX.length), lead: '', time: '' }
  await c.env.DB.prepare("UPDATE summit_masterclass_seats SET status = 'paid', paid_at = datetime('now') WHERE id = ?").bind(s.id).run()
  const paid = Number(((await c.env.DB.prepare("SELECT COUNT(*) AS n FROM summit_masterclass_seats WHERE event_id = ? AND masterclass = ? AND status = 'paid'")
    .bind(SUMMIT_EVENT_ID, mc.key).first()) as any)?.n || 0)
  const over = paid > MASTERCLASS_SEATS
  await h.audit(c, 'payment.received', 'attendee', order.attendee_id, {
    order_id: order.order_id, tracking_id: trackingId, pass_type: order.pass_type, amount_paise: order.amount_paise, payment_mode: paymentMode,
    masterclass: { key: mc.key, seats_paid: paid, over },
  }, { actor: 'CCAvenue', kind: 'gateway' })

  const mails = (async () => {
    const esc = h.payEsc
    try {
      const a = await c.env.DB.prepare('SELECT * FROM attendees WHERE id = ?').bind(order.attendee_id).first() as any
      const receipt = a ? await h.receiptForOrder(c, order, a, trackingId).catch(() => null) : null
      const amount = h.rupees(Number(order.amount_paise))
      if (a && a.email) {
        const html = summitMail('Your masterclass seat',
          `<p style="margin:0 0 6px;font-size:15px;color:#333;">Hi <strong>${esc(titledName(a.name) || 'there')}</strong>,</p>` +
          P(`Thank you. Your seat in <strong>${esc(mc.title)}</strong> at ${SUMMIT_EVENT_NAME} is confirmed. It goes with your ${esc(a.badge_type || 'summit pass')}, which stays as it is.`) +
          h.payRows([
            ['Masterclass', esc(mc.title) + (mc.lead ? ', with ' + esc(mc.lead) : '')],
            ['When', 'Friday 16 April 2027, ' + (mc.time ? mc.time + ' IST' : 'time to follow by email') + '. Please be in the room 10 minutes before.'],
            ['Where', 'The masterclass room, World Trade Center, Cuffe Parade, Mumbai'],
            ['Amount paid', `&#8377;${amount} <span style="font-weight:normal;color:#666;">(includes ${h.consts().PASS_GST_RATE}% GST)</span>`],
            ['Order number', esc(order.order_id)], ['CCAvenue reference', esc(trackingId)],
          ]) +
          (receipt ? P(`Receipt <strong>${esc(receipt.invoice_no)}</strong>: <a href="${esc(receipt.url)}" style="color:#3a5a00;font-weight:bold;">view the receipt</a>. Your GST invoice follows separately.`) : P('Your receipt and GST invoice follow separately.')) +
          P('Bring a laptop if you have one: most of the masterclasses are hands on.'))
        await h.sendEmail(c, a.email, `Your seat in ${mc.title}: ${SUMMIT_EVENT_NAME}`, h.noAppOnPhone(html), { unsubscribe: false })
      }
      await h.sendEmail(c, await teamAddress(c), `Masterclass seat paid: ${mc.title}, ${a ? a.name : 'attendee ' + order.attendee_id}, seat ${paid} of ${MASTERCLASS_SEATS}${over ? ' (CHECK: over capacity)' : ''}`,
        `<div style="font-family:Arial,sans-serif;max-width:560px;font-size:14px;line-height:1.6;color:#333;"><p style="margin:0 0 12px;"><strong>${esc(a ? a.name : '')}</strong>${a && a.company ? ', ' + esc(a.company) : ''} (${esc(a ? a.badge_type : '')}) paid &#8377;${amount} including GST for a seat in <strong>${esc(mc.title)}</strong>: order ${esc(order.order_id)}, CCAvenue ${esc(trackingId)}${paymentMode ? ' (' + esc(paymentMode) + ')' : ''}. ${esc(a ? a.email : '')}, ${esc(a ? a.mobile : '')}.${receipt ? ' Receipt ' + esc(receipt.invoice_no) + '.' : ' <strong>No receipt was raised automatically: raise it by hand.</strong>'}</p>` +
        `<p style="margin:0;">${paid} of ${MASTERCLASS_SEATS} seats in this masterclass are now paid.</p>` +
        (over ? `<p style="margin:12px 0 0;color:#8a1c12;"><strong>This payment landed after the room was full. Add a seat or refund it.</strong></p>` : '') + '</div>', { unsubscribe: false })
    } catch (e: any) { console.error('summit masterclass emails failed', order?.order_id, e?.message) }
  })()
  let scheduled = false
  try { c.executionCtx.waitUntil(mails); scheduled = true } catch { /* no ctx */ }
  if (!scheduled) await mails
}

// The result page for a seat (summitPayResult sends it here).
export async function summitMasterclassPayResult(c: any, order: any) {
  const esc = h.payEsc
  const no = esc(order.order_id)
  const mc = await mcWithLead(c, mcByTitle(String(order.pass_type || '').slice(MC_PREFIX.length)))
  const title = esc(String(order.pass_type || '').slice(MC_PREFIX.length))
  const page = (t: string, body: string) => c.html(h.payPage(t, body, 'summit'))
  const again = h.payButton(MC_PAGE + '#book', 'Book the seat again')
  if (order.status === 'paid') {
    return page('Payment received', h.payH1('Payment received. Thank you.') +
      h.payP(`Your seat in <strong>${title}</strong> at ${SUMMIT_EVENT_NAME} is confirmed. We have emailed you the details and the receipt.`) +
      h.payRows([...(mc ? [['When', 'Friday 16 April 2027, ' + mc.time + ' IST, in the masterclass room'] as [string, string]] : []),['Amount paid', `&#8377;${h.rupees(Number(order.amount_paise))} <span style="font-weight:normal;color:#666;">(includes GST)</span>`], ['Order number', no], ['CCAvenue reference', esc(order.tracking_id)]]) +
      h.payButton(SUMMIT_PAGE + 'ai-agent-summit-2027.ics', 'Save the date'))
  }
  if (order.status === 'awaited') {
    return page('Waiting for your bank', h.payH1('Your bank has not confirmed yet.') +
      h.payP('Please do not pay a second time. If the money has left your account, the seat is confirmed as soon as the bank reports it.') +
      h.payP(`If nothing has changed in a day, write to register@bharataiinnovation.com quoting order <strong>${no}</strong>.`))
  }
  if (order.status === 'mismatch') {
    return page('We are checking this payment', h.payH1('We need to check this payment.') +
      h.payP(`The amount the payment gateway reported is not the price of the seat, so the seat is not confirmed yet. Our team has been told and will write to you. Your order number is <strong>${no}</strong>.`))
  }
  return page('Payment not completed', h.payH1(order.status === 'aborted' ? 'You cancelled the payment.' : order.status === 'created' ? 'We have not heard back about this payment.' : 'The payment did not go through.') +
    h.payP('The seat is not booked. If money left your account, your bank returns it on its own; if it has not come back within a week, write to register@bharataiinnovation.com quoting order <strong>' + no + '</strong>.') + again)
}

app.get('/api/admin/agent-summit/masterclasses', async (c) => {
  const base = { ok: true, seats: MASTERCLASS_SEATS, price_inr: MASTERCLASS_PRICE_INR, migration: MIGRATION_0071 }
  if (!(await mcReady(c))) return c.json({ ...base, ready: false, masterclasses: (await mcList(c)).map((m) => ({ ...m, paid: 0, held: 0, people: [] })) })
  const rows = ((await c.env.DB.prepare(
    `SELECT s.masterclass, s.status, s.order_id, s.created_at, s.paid_at, a.id AS attendee_id, a.name, a.email, a.mobile, a.company, a.job_title, a.badge_type, o.amount_paise
       FROM summit_masterclass_seats s LEFT JOIN attendees a ON a.id = s.attendee_id LEFT JOIN payment_orders o ON o.order_id = s.order_id
      WHERE s.event_id = ? AND (s.status = 'paid' OR (s.status = 'held' AND s.created_at > datetime('now', '-${MC_HOLD_MINUTES} minutes'))) ORDER BY s.id`
  ).bind(SUMMIT_EVENT_ID).all()) as any).results || []
  return c.json({ ...base, ready: true, masterclasses: (await mcList(c)).map((m) => {
    const mine = rows.filter((r: any) => r.masterclass === m.key)
    return { ...m, paid: mine.filter((r: any) => r.status === 'paid').length, held: mine.filter((r: any) => r.status === 'held').length,
      seats_left: Math.max(0, MASTERCLASS_SEATS - mine.length),
      people: mine.filter((r: any) => r.status === 'paid').map((r: any) => ({ attendee_id: r.attendee_id, name: r.name, email: r.email, mobile: r.mobile, company: r.company || '', job_title: r.job_title || '',
        badge_type: r.badge_type || '', order_id: r.order_id, paid_at: r.paid_at, amount_paise: Number(r.amount_paise) || 0 })) }
  }) })
})

// ---- Admin -> Workshops on the summit tab (30 Nov 2026): the masterclasses ----
// The organiser: every feature Mumbai's Workshops screen had. Mumbai's gave seats free with a pass;
// here every seat is paid for on its own, so the screen moves a paid seat to another masterclass
// with room (no removing: that is a refund), names the lead (app_settings summit_masterclass_leads,
// so the four leads still to be named need no code change), and downloads the list. The times are
// the ones above. A move keeps the order, the receipt and the invoice as they were.
// For the badge desk's screen (2 Dec 2026): the masterclass seats this person has paid for,
// "Building agentic AI (13:30 to 15:00)". '' when none, or before migration 0071.
export async function summitMasterclassSeats(c: any, attendeeId: any): Promise<string> {
  try {
    const r = await c.env.DB.prepare("SELECT masterclass FROM summit_masterclass_seats WHERE event_id = ? AND attendee_id = ? AND status = 'paid' ORDER BY id")
      .bind(SUMMIT_EVENT_ID, attendeeId).all() as any
    const keys = ((r?.results || []) as any[]).map((x) => String(x.masterclass))
    return SUMMIT_MASTERCLASSES.filter((m) => keys.includes(m.key)).map((m) => m.title + (m.time ? ' (' + m.time + ')' : '')).join('; ')
  } catch { return '' }
}
const MC_LEADS_KEY = 'summit_masterclass_leads'
async function mcLeads(c: any): Promise<Record<string, string>> {
  try { const v = JSON.parse((await h.settingValue(c, MC_LEADS_KEY)) || '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {} } catch { return {} }
}
// The masterclasses with any lead named in Admin.
async function mcList(c: any): Promise<{ key: string; title: string; lead: string; time: string }[]> {
  const L = await mcLeads(c)
  return SUMMIT_MASTERCLASSES.map((m) => ({ ...m, lead: typeof L[m.key] === 'string' ? L[m.key] : m.lead }))
}
async function mcWithLead(c: any, mc: any): Promise<any> {
  if (!mc) return mc
  const L = await mcLeads(c)
  return typeof L[mc.key] === 'string' ? { ...mc, lead: L[mc.key] } : mc
}

app.post('/api/admin/agent-summit/masterclasses/lead', async (c) => {
  const b = await c.req.json().catch(() => ({})) as any
  const mc = mcByKey(b.key)
  if (!mc) return c.json({ error: 'That masterclass is not on the list.' }, 400)
  const lead = String(b.lead ?? '').replace(/\s+/g, ' ').trim().slice(0, 120)
  const L = await mcLeads(c)
  L[mc.key] = lead
  await c.env.DB.prepare("INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at")
    .bind(MC_LEADS_KEY, JSON.stringify(L)).run()
  await h.audit(c, 'summit.masterclass_lead', 'masterclass', mc.key, { lead })
  return c.json({ ok: true, key: mc.key, lead })
})

app.post('/api/admin/agent-summit/masterclasses/move', async (c) => {
  if (!(await mcReady(c))) return c.json({ error: 'Masterclass seats need migration 0071 first: ' + MIGRATION_0071 }, 409)
  const b = await c.req.json().catch(() => ({})) as any
  const from = mcByKey(b.from), to = mcByKey(b.to)
  const attendeeId = parseInt(String(b.attendee_id || ''), 10)
  if (!from || !to || from.key === to.key) return c.json({ error: 'Choose another masterclass to move the seat to.' }, 400)
  const seat = await c.env.DB.prepare("SELECT * FROM summit_masterclass_seats WHERE event_id = ? AND attendee_id = ? AND masterclass = ? AND status = 'paid' ORDER BY id LIMIT 1")
    .bind(SUMMIT_EVENT_ID, attendeeId, from.key).first() as any
  if (!seat) return c.json({ error: 'That paid seat is not on the list any more. Reload the screen.' }, 404)
  const has = await c.env.DB.prepare(`SELECT 1 AS x FROM summit_masterclass_seats WHERE event_id = ? AND attendee_id = ? AND masterclass = ? AND ${MC_TAKEN_SQL} LIMIT 1`)
    .bind(SUMMIT_EVENT_ID, attendeeId, to.key).first()
  if (has) return c.json({ error: 'They already have a seat in ' + to.title + '.' }, 409)
  const taken = (await mcTaken(c))[to.key] || 0
  if (taken >= MASTERCLASS_SEATS) return c.json({ error: to.title + ' is full (' + MASTERCLASS_SEATS + ' seats).' }, 409)
  await c.env.DB.prepare('UPDATE summit_masterclass_seats SET masterclass = ? WHERE id = ?').bind(to.key, seat.id).run()
  await h.audit(c, 'summit.masterclass_move', 'attendee', attendeeId, { from: from.key, to: to.key, order_id: seat.order_id })
  let emailed = false
  if (b.email !== false) {
    const a = await c.env.DB.prepare('SELECT name, email FROM attendees WHERE id = ?').bind(attendeeId).first() as any
    const t = await mcWithLead(c, to)
    if (a?.email) {
      const esc = h.payEsc
      const html = summitMail('Your masterclass seat has moved',
        `<p style="margin:0 0 6px;font-size:15px;color:#333;">Hi <strong>${esc(titledName(a.name) || 'there')}</strong>,</p>` +
        P(`Your paid masterclass seat at ${SUMMIT_EVENT_NAME} is now in <strong>${esc(t.title)}</strong>${t.lead ? ', with ' + esc(t.lead) : ''}, instead of ${esc(from.title)}. Nothing more to pay, and your receipt stays as it is.`) +
        h.payRows([['Masterclass', esc(t.title)], ['Time', esc(t.time) + ' IST'], ['Date', 'Friday 16 April 2027, World Trade Center Mumbai']]) +
        P('If this does not suit you, reply to this email and we will sort it out.'))
      const r = await h.sendEmail(c, a.email, `Your masterclass seat has moved: ${t.title}`, h.noAppOnPhone(html), { unsubscribe: false }).catch(() => null) as any
      emailed = !(r && r.ok === false) && !!r
    }
  }
  return c.json({ ok: true, emailed })
})

// ==================== SHOWCASE TEAM PASSES (1 Dec 2026) ====================
//
// The organiser: every feature Mumbai had ("Your Team"). A paid package includes team passes:
// Startup 2, Growth 4 (1 VIP), Enterprise and Custom 6 (2 VIP), each with lunch and the cocktail
// evening. The company adds its people on its own team page (/summit-team?t=<signed>), linked from
// the payment email and from Admin -> AI Agent Summit -> Showcase teams, which can also email it.
// A member is an event-3 row with registration_source agent-summit-team:<application id>: an
// Exhibitor pass, or a VIP Pass for a VIP place, paid (free), role Exhibitor, so the app, the door
// and the entry pass emails (PASS_ELIGIBLE_SQL) treat them as any confirmed pass. The contact who
// paid counts as one of the passes when payment made them an Exhibitor. Someone holding a paid pass
// already is in and needs no team pass; a free Visitor Pass is raised. Removing a member gives them a
// Visitor Pass back, as Mumbai's team did; nobody is removed once checked in. No new table.
const TEAM_PASSES: Record<string, { n: number; vip: number }> = { startup: { n: 2, vip: 0 }, growth: { n: 4, vip: 1 }, enterprise: { n: 6, vip: 2 }, custom: { n: 6, vip: 2 }, pod: { n: 1, vip: 0 } }
const teamSrc = (appId: number) => 'agent-summit-team:' + appId
const TEAM_REMOVED = (appId: number) => 'agent-summit-team-removed:' + appId

async function teamToken(c: any, appId: number): Promise<string> {
  return appId + '.' + PASS_LINK_UNTIL + '.' + (await h.sign(c, 'summit-team:' + appId + ':' + PASS_LINK_UNTIL)).slice(0, 32)
}
async function teamTokenId(c: any, token: unknown): Promise<number> {
  const m = /^(\d{1,9})\.(\d{9,11})\.([0-9a-f]{32})$/.exec(String(token || ''))
  if (!m || Number(m[2]) * 1000 < Date.now()) return 0
  const want = (await h.sign(c, 'summit-team:' + m[1] + ':' + m[2])).slice(0, 32)
  return want && sameText(want, m[3]) ? Number(m[1]) : 0
}
export async function summitTeamLink(c: any, appId: number): Promise<string> {
  return SUMMIT_ORIGIN_FOR_PASS + '/summit-team?t=' + encodeURIComponent(await teamToken(c, appId))
}

// A paid application's team: the package, the allowance and who holds the passes. null when unpaid.
async function teamOf(c: any, appId: number): Promise<any | null> {
  const app_ = await applicationRow(c, appId)
  if (!app_) return null
  const m = parseMeta(app_.metadata)
  if (!m.paid_order) return null
  const order = await c.env.DB.prepare('SELECT order_id, attendee_id, pass_type, status FROM payment_orders WHERE order_id = ?').bind(String(m.paid_order)).first().catch(() => null) as any
  if (!order || order.status !== 'paid') return null
  const key = PACKAGE_BY_LABEL[String(order.pass_type)]
  const quota = TEAM_PASSES[key]
  if (!quota) return null
  const rows = ((await c.env.DB.prepare(
    "SELECT * FROM attendees WHERE event_id = ? AND (registration_source = ? OR (id = ? AND badge_type = 'Exhibitor')) ORDER BY id"
  ).bind(SUMMIT_EVENT_ID, teamSrc(appId), order.attendee_id).all()) as any).results || []
  const members = (rows as any[]).map((r) => ({ id: Number(r.id), name: String(r.name || ''), email: String(r.email || ''), mobile: String(r.mobile || ''), job_title: String(r.job_title || ''),
    badge_type: String(r.badge_type || ''), vip: r.badge_type === 'VIP Pass', contact: Number(r.id) === Number(order.attendee_id), checked_in: !!r.checked_in_at }))
  return { app: app_, meta: m, key, label: SUMMIT_PACKAGES[key].label, quota, contactId: Number(order.attendee_id), members,
    company: String(app_.organization || m.agent_name || ''), agent: String(m.agent_name || ''), used: members.length, vipUsed: members.filter((x) => x.vip).length }
}

async function addTeamMember(c: any, team: any, x: any, actor: { actor: string; kind: string }): Promise<{ ok: true; name: string } | { error: string; status: number }> {
  const bad = (error: string, status = 400) => ({ error, status })
  const name = text(x.name, 100), email = text(x.email, 160).toLowerCase(), mobile = text(x.mobile, 20), job = text(x.job_title, 100)
  if (name.length < 2) return bad('Add their full name.')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return bad('Add their email address. Their entry pass is sent there.')
  const typo = h.emailTypo(email)
  if (typo) return bad(typo.reason)
  if ((mobile || !x.mobileOptional) && mobile.replace(/\D/g, '').length < 10) return bad('Add their mobile number, at least 10 digits.')
  if (team.used >= team.quota.n) return bad('All ' + team.quota.n + ' team passes are given. Remove someone to add another.', 409)
  const vip = (x.vip === true || x.vip === 'yes' || x.vip === 'on') && team.quota.vip > 0
  if (vip && team.vipUsed >= team.quota.vip) return bad('The VIP ' + (team.quota.vip === 1 ? 'pass is' : 'passes are') + ' given. Add them with a team pass, or remove a VIP first.', 409)
  const badge = vip ? 'VIP Pass' : 'Exhibitor'
  const appId = Number(team.app.id)
  const have = await c.env.DB.prepare('SELECT * FROM attendees WHERE event_id = ? AND lower(email) = ? ORDER BY id LIMIT 1').bind(SUMMIT_EVENT_ID, email).first() as any
  const holder = mobile ? await h.mobileHolder(c, SUMMIT_EVENT_ID, mobile, have ? have.id : null).catch(() => null) as any : null
  if (holder && String(holder.email || '').toLowerCase() !== email) return bad('That mobile number is already registered for the summit with ' + h.maskEmail(holder.email) + '. Each person needs their own number.', 409)
  if (have) {
    const src = String(have.registration_source || ''), b = String(have.badge_type || ''), paid = settledPay(have)
    if (src === teamSrc(appId) || team.members.some((m: any) => m.id === Number(have.id))) return bad(name + ' is already on your team.', 409)
    if (src.startsWith('agent-summit-team:')) return bad(name + ' is already on another company’s team. Write to register@bharataiinnovation.com if that is a mistake.', 409)
    if (['Delegate Pass', 'VIP Pass', 'Academic Pass'].includes(b) && paid) return bad(name + ' already holds a paid ' + b + ' for the summit, so they are in already and need no team pass.', 409)
    if (b === 'Exhibitor' || b === 'Speaker' || ['Buyer Pass', 'Investor Pass', 'Media Pass', 'Influencer Pass'].includes(b)) return bad(name + ' already holds ' + (b === 'Exhibitor' ? 'an Exhibitor pass' : 'a ' + b) + ' for the summit. Write to register@bharataiinnovation.com to change it.', 409)
    // A free Visitor Pass, or a pass never paid for: raised to the team pass.
    await c.env.DB.prepare(
      `UPDATE attendees SET badge_type = ?, payment_status = 'paid', lunch_inclusion = 'Yes', role = 'Exhibitor', registration_source = ?,
         company = CASE WHEN COALESCE(company, '') = '' THEN ? ELSE company END, job_title = CASE WHEN COALESCE(job_title, '') = '' THEN ? ELSE job_title END,
         mobile = CASE WHEN COALESCE(mobile, '') = '' THEN ? ELSE mobile END WHERE id = ?`
    ).bind(badge, teamSrc(appId), team.company, job, mobile, have.id).run()
    await h.audit(c, 'summit.team_add', 'attendee', have.id, { application: appId, badge: [b || null, badge] }, actor)
  } else {
    await ensureSummitEvent(c)
    const made = await c.env.DB.prepare(
      `INSERT INTO attendees (event_id, name, email, mobile, company, job_title, badge_type, payment_status, lunch_inclusion, role, registration_source, registration_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'paid', 'Yes', 'Exhibitor', ?, datetime('now'))`
    ).bind(SUMMIT_EVENT_ID, name, email, mobile, team.company, job, badge, teamSrc(appId)).run()
    await h.audit(c, 'summit.team_add', 'attendee', made.meta.last_row_id, { application: appId, badge }, actor)
  }
  const esc = h.payEsc
  const html = summitMail('You are on the team',
    `<p style="margin:0 0 6px;font-size:15px;color:#333;">Hi <strong>${esc(titledName(name) || 'there')}</strong>,</p>` +
    P(`<strong>${esc(team.company)}</strong> has added you to its team for the ${esc(team.label)} at ${SUMMIT_EVENT_NAME}. Your <strong>${badge === 'VIP Pass' ? 'VIP Pass' : 'Exhibitor pass'}</strong> is confirmed, with lunch and the cocktail evening.`) +
    h.payRows([['Pass', badge === 'VIP Pass' ? 'VIP Pass (team)' : 'Exhibitor'], ['Date', 'Friday 16 April 2027, doors 08:30 IST'], ['Venue', 'World Trade Center, Cuffe Parade, Mumbai']]) +
    P('We email your entry pass in the week before the summit. Meanwhile you can sign in to the summit app at <a href="https://aiagentssummit.org/app" style="color:#3a5a00;font-weight:bold;">aiagentssummit.org/app</a> with this email address to add your photo and see who is coming.'))
  const sent = h.sendEmail(c, email, `You are on ${team.company}'s team at ${SUMMIT_EVENT_NAME}`, h.noAppOnPhone(html), { unsubscribe: false }).catch(() => null)
  try { c.executionCtx.waitUntil(sent) } catch { await sent }
  return { ok: true, name }
}

async function removeTeamMember(c: any, team: any, attendeeId: number, actor: { actor: string; kind: string }): Promise<{ ok: true; name: string } | { error: string; status: number }> {
  const mem = team.members.find((x: any) => x.id === Number(attendeeId))
  if (!mem) return { error: 'That person is not on the team any more.', status: 404 }
  if (mem.checked_in) return { error: mem.name + ' has already been checked in, so the pass stays.', status: 409 }
  await c.env.DB.prepare("UPDATE attendees SET badge_type = 'Visitor Pass', lunch_inclusion = 'No', role = 'attendee', registration_source = ? WHERE id = ? AND event_id = ?")
    .bind(TEAM_REMOVED(Number(team.app.id)), mem.id, SUMMIT_EVENT_ID).run()
  await h.audit(c, 'summit.team_remove', 'attendee', mem.id, { application: team.app.id, badge: [mem.badge_type, 'Visitor Pass'], contact: mem.contact }, actor)
  return { ok: true, name: mem.name }
}

// ---- the company's team page ----
function teamPage(c: any, title: string, body: string, status = 200) {
  c.header('Cache-Control', 'no-store')
  c.header('X-Robots-Tag', 'noindex')
  return c.html(h.payPage(title, body, 'summit'), status as any)
}
function teamPageBody(team: any, token: string, note = '', error = ''): string {
  const esc = h.payEsc
  const left = team.quota.n - team.used, vipLeft = team.quota.vip - team.vipUsed
  const box = 'width:100%;box-sizing:border-box;padding:11px 12px;border:1px solid #cfd4dc;border-radius:8px;font-size:15px;margin:4px 0 10px;'
  const lab = 'display:block;font-size:13px;font-weight:bold;color:#1E2140;'
  const rows = team.members.map((m: any) =>
    `<li style="display:flex;gap:10px;align-items:flex-start;justify-content:space-between;padding:10px 0;border-bottom:1px solid #eceef2;">` +
    `<span style="min-width:0;"><strong style="color:#1E2140;">${esc(m.name)}</strong>${m.contact ? ' <span style="font-size:12px;color:#666;">(contact)</span>' : ''}<br>` +
    `<span style="font-size:13px;color:#555;">${esc(m.vip ? 'VIP Pass' : 'Exhibitor')} &middot; ${esc(m.email)}</span></span>` +
    (m.checked_in ? '<span style="font-size:12px;color:#3a5a00;white-space:nowrap;">Checked in</span>'
      : `<form method="post" action="/summit-team" style="margin:0;"><input type="hidden" name="t" value="${esc(token)}"><input type="hidden" name="act" value="remove"><input type="hidden" name="id" value="${m.id}">` +
        `<button type="submit" style="padding:7px 12px;border:1px solid #cfd4dc;border-radius:8px;background:#fff;color:#333;font-size:13px;cursor:pointer;">Remove</button></form>`) +
    `</li>`).join('')
  return h.payH1('Your team at the AI Agent Summit') +
    h.payP(`<strong>${esc(team.company)}</strong>${team.agent && team.agent !== team.company ? ' (' + esc(team.agent) + ')' : ''}, ${esc(team.label)}. Each pass includes lunch and the cocktail evening. Everyone you add gets an email now, and their entry pass in the week before the summit.`) +
    `<p style="margin:0 0 12px;font-size:14px;color:#1E2140;"><strong>${team.used} of ${team.quota.n}</strong> team passes given${team.quota.vip ? ` (${team.vipUsed} of ${team.quota.vip} VIP)` : ''}.</p>` +
    (note ? `<p role="status" style="margin:0 0 14px;padding:10px 12px;border-radius:8px;background:#eef8dc;color:#2f4a00;font-size:14px;">${esc(note)}</p>` : '') +
    (error ? `<p role="alert" style="margin:0 0 14px;padding:10px 12px;border-radius:8px;background:#fdecea;color:#8a1c12;font-size:14px;">${esc(error)}</p>` : '') +
    (rows ? `<ul style="list-style:none;margin:0 0 18px;padding:0;">${rows}</ul>` : h.payP('Nobody yet.')) +
    (left > 0
      ? `<form method="post" action="/summit-team" style="margin:0;"><input type="hidden" name="t" value="${esc(token)}"><input type="hidden" name="act" value="add">` +
        `<p style="margin:0 0 8px;font-size:16px;font-weight:bold;color:#1E2140;">Add someone</p>` +
        `<label style="${lab}" for="tm-name">Full name</label><input id="tm-name" name="name" required maxlength="100" autocomplete="name" style="${box}">` +
        `<label style="${lab}" for="tm-email">Email</label><input id="tm-email" name="email" type="email" required maxlength="160" autocomplete="email" style="${box}">` +
        `<label style="${lab}" for="tm-mobile">Mobile</label><input id="tm-mobile" name="mobile" type="tel" required maxlength="20" autocomplete="tel" style="${box}">` +
        `<label style="${lab}" for="tm-title">Designation <span style="font-weight:normal;color:#666;">(optional)</span></label><input id="tm-title" name="job_title" maxlength="100" style="${box}">` +
        (vipLeft > 0 ? `<label style="display:flex;gap:8px;font-size:14px;color:#333;margin:2px 0 14px;"><input type="checkbox" name="vip" value="yes"> Give them ${vipLeft === 1 ? 'the' : 'a'} VIP pass (${vipLeft} left)</label>` : '') +
        `<button type="submit" style="width:100%;padding:14px 24px;background:#c6ff3d;color:#07080a;border:0;border-radius:9px;font-size:16px;font-weight:bold;cursor:pointer;">Add to the team</button></form>`
      : h.payP('All your team passes are given. To change someone, remove them first.')) +
    `<p style="margin:16px 0 0;font-size:12.5px;color:#777;">Keep this page's link to yourself: anyone with it can change your team. Questions? Write to register@bharataiinnovation.com.</p>`
}

app.get('/summit-team', async (c) => {
  const t = String(c.req.query('t') || '')
  const id = await teamTokenId(c, t)
  const team = id ? await teamOf(c, id) : null
  if (!team) return teamPage(c, 'Link not valid', h.payH1('That team link is not valid.') + h.payP('Ask us for a new one at register@bharataiinnovation.com.'), 404)
  const done = String(c.req.query('done') || '')
  return teamPage(c, 'Your team', teamPageBody(team, t, done === 'added' ? 'Added. They have been emailed.' : done === 'removed' ? 'Removed. Their pass is now a Visitor Pass.' : ''))
})

app.post('/summit-team', async (c) => {
  const f = await c.req.parseBody().catch(() => ({})) as Record<string, any>
  const t = String(f.t || '')
  const id = await teamTokenId(c, t)
  const team = id ? await teamOf(c, id) : null
  if (!team) return teamPage(c, 'Link not valid', h.payH1('That team link is not valid.'), 404)
  if (await ipOver(c, 'summit.team', 120)) return teamPage(c, 'Your team', teamPageBody(team, t, '', 'Too many changes from this connection. Please try again in an hour.'), 429)
  const actor = { actor: 'team page ' + id, kind: 'public' }
  const act = String(f.act || '')
  const r = act === 'remove' ? await removeTeamMember(c, team, Number(f.id), actor)
    : act === 'add' ? await addTeamMember(c, team, f, actor) : { error: 'Choose what to do.', status: 400 }
  if ('error' in r) return teamPage(c, 'Your team', teamPageBody((await teamOf(c, id)) || team, t, '', r.error), r.status)
  return c.redirect('/summit-team?t=' + encodeURIComponent(t) + '&done=' + (act === 'remove' ? 'removed' : 'added'), 303)
})

// ---- Admin -> AI Agent Summit -> Showcase teams ----
async function paidApplicationIds(c: any): Promise<number[]> {
  const rows = ((await c.env.DB.prepare(
    "SELECT id FROM inquiries WHERE inquiry_type = 'agent_showcase' AND json_valid(metadata) AND json_extract(metadata, '$.paid_order') IS NOT NULL ORDER BY id"
  ).all().catch(() => null)) as any)?.results || []
  return (rows as any[]).map((r) => Number(r.id))
}
app.get('/api/admin/agent-summit/teams', async (c) => {
  const teams = []
  for (const id of await paidApplicationIds(c)) {
    const t = await teamOf(c, id)
    if (!t) continue
    teams.push({ id, company: t.company, agent: t.agent, package: t.label, quota: t.quota, used: t.used, vip_used: t.vipUsed,
      contact: { name: String(t.app.name || ''), email: String(t.app.email || '') }, members: t.members, link: await summitTeamLink(c, id) })
  }
  return c.json({ ok: true, teams })
})
app.post('/api/admin/agent-summit/teams/:id/email', async (c) => {
  const id = Number(c.req.param('id'))
  const t = await teamOf(c, id)
  if (!t) return c.json({ error: 'No paid showcase package with that id.' }, 404)
  const to = String(t.app.email || '').trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(to)) return c.json({ error: 'The application has no email address to send to.' }, 400)
  const link = await summitTeamLink(c, id)
  const esc = h.payEsc
  const html = summitMail('Add your team',
    `<p style="margin:0 0 6px;font-size:15px;color:#333;">Hi <strong>${esc(titledName(t.app.name) || 'there')}</strong>,</p>` +
    P(`Your ${esc(t.label)} at ${SUMMIT_EVENT_NAME} includes <strong>${t.quota.n} team passes${t.quota.vip ? ' (' + t.quota.vip + ' VIP)' : ''}</strong>, each with lunch and the cocktail evening. Add your people on your team page: they get an email at once, and their entry pass in the week before the summit. ${t.used} of ${t.quota.n} are given so far.`) +
    `<div style="text-align:center;margin:0 0 20px;"><a href="${esc(link)}" style="display:inline-block;padding:13px 28px;background:#c6ff3d;color:#07080a;text-decoration:none;border-radius:4px;font-weight:bold;font-size:15px;">Open my team page</a></div>` +
    P('Keep the link to yourself: anyone with it can change your team.'))
  const r = await h.sendEmail(c, to, `Add your team: ${t.label} at ${SUMMIT_EVENT_NAME}`, h.noAppOnPhone(html), { unsubscribe: false }).catch(() => null) as any
  if (r && r.ok === false) return c.json({ error: 'The email could not be sent: ' + (r.error || 'unknown') }, 502)
  await h.audit(c, 'summit.team_link', 'inquiry', id, { to })
  return c.json({ ok: true, to })
})

// ---- Admin -> Submissions on the summit tab (1 Dec 2026) ----
// Showcase companies reply by email with their logo and their team (the payment email asks for
// both). Submissions (INBOX SUBMISSIONS in index.tsx) files such an email under the summit when
// its sender is a showcase contact or on a showcase team, and offers the same buttons as Mumbai's:
// the logo goes on the company (metadata.logo_url, shown in the agent directory) and can be undone;
// the people go on the company's team passes (addTeamMember above). The companies are given to that
// screen as exhibitors with negative ids (-application id), so they never meet Mumbai's.
export async function summitSubmissionWorld(c: any): Promise<{ exhibitors: any[]; team: any[] }> {
  const apps = ((((await c.env.DB.prepare(
    "SELECT id, email, organization, metadata FROM inquiries WHERE inquiry_type = 'agent_showcase' AND COALESCE(status, '') NOT IN ('lost', 'closed') ORDER BY organization"
  ).all().catch(() => null)) as any)?.results) || []) as any[]
  const exhibitors = apps.map((a) => { const m = parseMeta(a.metadata); return { id: -Number(a.id), company_name: String(a.organization || m.agent_name || ''), contact_email: String(a.email || '').trim().toLowerCase(), website_url: text(m.website, 300), logo_url: String(m.logo_url || '') } })
  const mem = ((((await c.env.DB.prepare(
    "SELECT name, email, registration_source FROM attendees WHERE event_id = ? AND registration_source LIKE 'agent-summit-team:%'"
  ).bind(SUMMIT_EVENT_ID).all().catch(() => null)) as any)?.results) || []) as any[]
  const team = mem.map((r) => { const parts = String(r.name || '').trim().split(/\s+/); return { exhibitor_id: -Number(String(r.registration_source).split(':')[1] || 0), email: String(r.email || '').trim().toLowerCase(), first_name: parts[0] || '', last_name: parts.slice(1).join(' ') } })
  return { exhibitors, team }
}
export async function summitSubmissionLogo(c: any, appId: number, url: string): Promise<{ company: string; prev: string } | null> {
  const r = await applicationRow(c, appId)
  if (!r) return null
  const m = parseMeta(r.metadata)
  await c.env.DB.prepare("UPDATE inquiries SET metadata = json_set(COALESCE(metadata, '{}'), '$.logo_url', ?) WHERE id = ?").bind(url, appId).run()
  return { company: String(r.organization || m.agent_name || ''), prev: String(m.logo_url || '') }
}
export async function summitSubmissionLogoUndo(c: any, appId: number, url: string, prev: string): Promise<void> {
  const r = await applicationRow(c, appId)
  if (!r || String(parseMeta(r.metadata).logo_url || '') !== url) return
  await c.env.DB.prepare("UPDATE inquiries SET metadata = json_set(COALESCE(metadata, '{}'), '$.logo_url', ?) WHERE id = ?").bind(prev || '', appId).run()
}
export async function summitSubmissionTeam(c: any, appId: number, people: any[], by: string): Promise<{ company: string; added: { name: string; email: string }[]; skipped: string[] } | { error: string; status: number }> {
  let team = await teamOf(c, appId)
  if (!team) return { error: 'Team passes come with a paid showcase package, and this company has not paid yet.', status: 409 }
  const added: { name: string; email: string }[] = [], skipped: string[] = []
  for (const p of (Array.isArray(people) ? people : []).slice(0, 30)) {
    const name = [p?.first_name, p?.last_name].map((x) => String(x || '').trim()).filter(Boolean).join(' ')
    if (!name) continue
    const email = String(p?.email || '').trim().toLowerCase()
    if (!email) { skipped.push(name + ': no email address, and the entry pass goes by email'); continue }
    const r = await addTeamMember(c, team, { name, email, mobile: p?.mobile, job_title: p?.designation, mobileOptional: true }, { actor: 'submissions: ' + by, kind: 'admin' })
    if ('error' in r) { skipped.push(name + ': ' + r.error); continue }
    added.push({ name, email })
    team = (await teamOf(c, appId)) || team
  }
  return { company: team.company, added, skipped }
}

// ---- Booth leads for showcase teams (1 Dec 2026) ----
// Mumbai's lead scanning, for the summit: someone on a showcase team (or the contact who paid and
// holds an Exhibitor pass) taps Scan a badge in the summit app and scans a visitor's pass; the lead
// is kept in exhibitor_leads under the company's negative id (-application id), the convention
// Submissions uses, so it never meets a Mumbai exhibitor. The lead console, ratings, notes and CSV
// are Mumbai's own (index.tsx: leadActor -> exhibitorForAttendee -> summitExhibitorFor). Admin ->
// Booth Leads on the summit tab lists the companies, their leads and the scanning guide.
async function summitAppOfAttendee(c: any, attendeeId: any): Promise<number> {
  const a = await c.env.DB.prepare('SELECT id, event_id, badge_type, registration_source FROM attendees WHERE id = ?').bind(attendeeId).first().catch(() => null) as any
  if (!a || Number(a.event_id) !== SUMMIT_EVENT_ID) return 0
  const m = /^agent-summit-team:(\d+)$/.exec(String(a.registration_source || ''))
  if (m) return Number(m[1])
  if (a.badge_type !== 'Exhibitor') return 0
  const o = await c.env.DB.prepare(`SELECT order_id FROM payment_orders WHERE attendee_id = ? AND event_id = ? AND status = 'paid' AND pass_type IN (${PACKAGE_LABELS_SQL}) ORDER BY id DESC LIMIT 1`)
    .bind(a.id, SUMMIT_EVENT_ID).first().catch(() => null) as any
  if (!o) return 0
  const app_ = await c.env.DB.prepare("SELECT id FROM inquiries WHERE inquiry_type = 'agent_showcase' AND json_valid(metadata) AND json_extract(metadata, '$.paid_order') = ? LIMIT 1")
    .bind(o.order_id).first().catch(() => null) as any
  return app_ ? Number(app_.id) : 0
}
export async function summitExhibitorFor(c: any, attendeeId: any): Promise<{ id: number; company_name: string; booth_number: string; event_id: number } | null> {
  const appId = await summitAppOfAttendee(c, attendeeId)
  const t = appId ? await teamOf(c, appId) : null
  if (!t || !t.members.some((m: any) => m.id === Number(attendeeId))) return null
  return { id: -appId, company_name: t.agent || t.company, booth_number: String(t.meta.booth || ''), event_id: SUMMIT_EVENT_ID }
}
export async function summitOnOwnTeam(c: any, appId: number, attendeeId: any): Promise<boolean> {
  const t = await teamOf(c, appId)
  return !!t && t.members.some((m: any) => m.id === Number(attendeeId))
}
// The Booth Leads rows for the summit tab, in the shape Mumbai's screen draws.
export async function summitBoothLeadRows(c: any, onlyAppId: number, dayStartUtc: string, guideAction: string): Promise<any[]> {
  const ids = onlyAppId ? [onlyAppId] : await paidApplicationIds(c)
  const all = async (sql: string, ...b: any[]): Promise<any[]> => { try { return (((await c.env.DB.prepare(sql).bind(...b).all()) as any).results || []) as any[] } catch { return [] } }
  const out: any[] = []
  for (const id of ids) {
    const t = await teamOf(c, id)
    if (!t) continue
    const memberIds = t.members.map((m: any) => m.id)
    const signedIn = memberIds.length ? Number((await all(`SELECT COUNT(*) AS n FROM attendees WHERE id IN (${memberIds.map(() => '?').join(',')}) AND last_login_at IS NOT NULL`, ...memberIds))[0]?.n || 0) : 0
    const l = (await all("SELECT COUNT(*) AS n, SUM(CASE WHEN rating = 'hot' THEN 1 ELSE 0 END) AS hot, SUM(CASE WHEN created_at >= ? THEN 1 ELSE 0 END) AS today, MAX(created_at) AS last FROM exhibitor_leads WHERE exhibitor_id = ?", dayStartUtc, -id))[0] || {}
    const g = (await all("SELECT MAX(created_at) AS at, COUNT(*) AS n FROM admin_audit WHERE action = ? AND entity = 'exhibitor' AND entity_id = ?", guideAction, String(-id)))[0] || {}
    out.push({
      id: -id, company: t.agent && t.agent !== t.company ? t.agent + ' (' + t.company + ')' : t.company, booth: String(t.meta.booth || ''),
      owner_name: String(t.app.name || ''), owner_email: String(t.app.email || ''),
      team: t.members.length, with_account: t.members.length, signed_in: signedIn, no_account_yet: 0, dashboard: 0,
      leads: Number(l.n) || 0, hot: Number(l.hot) || 0, today: Number(l.today) || 0, last_scan: l.last ? h.istStamp(l.last) : '',
      guide_sent_at: Number(g.n) ? h.istStamp(g.at) : '', guide_sent_count: Number(g.n) || 0,
    })
  }
  return out
}
// Who gets the scanning guide: everyone on the team, once each.
export async function summitLeadsGuideTo(c: any, appId: number): Promise<{ email: string; first: string }[]> {
  const t = await teamOf(c, appId)
  const seen = new Set<string>()
  return (t ? t.members : []).map((m: any) => ({ email: String(m.email || '').trim().toLowerCase(), first: String(m.name || '').trim().split(/\s+/)[0] || '' }))
    .filter((r: any) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(r.email) && !seen.has(r.email) && (seen.add(r.email), true))
}
export function summitLeadsGuideMail(company: string, first: string): { subject: string; html: string } {
  const esc = h.payEsc
  const step = (n: number, t: string) => `<tr><td valign="top" width="34" style="padding:0 10px 12px 0;"><div style="width:24px;height:24px;border-radius:12px;background:#c6ff3d;color:#07080a;font-weight:bold;font-size:13px;line-height:24px;text-align:center;">${n}</div></td><td valign="top" style="padding:0 0 12px;font-size:14px;line-height:1.6;color:#444;">${t}</td></tr>`
  const html = summitMail('Capture leads at your booth',
    `<p style="margin:0 0 6px;font-size:15px;color:#333;">Hi <strong>${esc(titledName(first) || 'there')}</strong>,</p>` +
    P(`At ${SUMMIT_EVENT_NAME} your phone is your lead scanner for <strong>${esc(company)}</strong>. Every visitor's pass has a QR code; scan it and the visitor is saved to your company's list, with their name, company and title.`) +
    `<table cellpadding="0" cellspacing="0" style="margin:0 0 16px;">` +
    step(1, 'Open <a href="https://aiagentssummit.org/app" style="color:#3a5a00;font-weight:bold;">aiagentssummit.org/app</a> and sign in with the email this message came to. Add it to your home screen.') +
    step(2, 'Tap <strong>Scan a badge</strong>, allow the camera, and point it at the visitor\'s QR code.') +
    step(3, 'Mark the lead hot, warm or cold and add a note while you talk. Scans made with no signal are kept on the phone and saved when it is back.') +
    step(4, '<strong>Lead console</strong> shows everyone your team scanned, and downloads them as a spreadsheet.') +
    `</table>` +
    P('Try it before the day: scan a colleague\'s pass. The app says they are on your own team (so they are not saved as a lead), which shows the scanner works. Questions? Write to register@bharataiinnovation.com.'))
  return { subject: `Capture leads at your booth: ${SUMMIT_EVENT_NAME}`, html }
}

// ---- After the Event: each showcase company's results (1 Dec 2026) ----
// Mumbai's exhibitor results for the summit: what each paid showcase company's team did on the day
// (leads scanned, by rating; meetings held through the app), emailed to its contact once (again on
// purpose), with the way to its leads in the summit app.
export async function summitResultRows(c: any): Promise<any[]> {
  const all = async (sql: string, ...b: any[]): Promise<any[]> => { try { return (((await c.env.DB.prepare(sql).bind(...b).all()) as any).results || []) as any[] } catch { return [] } }
  const meetingsAll = await all("SELECT requester_id, requestee_id FROM meetings WHERE status = 'accepted' AND event_id = ?", SUMMIT_EVENT_ID)
  const out: any[] = []
  for (const id of await paidApplicationIds(c)) {
    const t = await teamOf(c, id)
    if (!t) continue
    const l = (await all("SELECT COUNT(*) AS n, SUM(CASE WHEN rating = 'hot' THEN 1 ELSE 0 END) AS hot, SUM(CASE WHEN rating = 'warm' THEN 1 ELSE 0 END) AS warm, SUM(CASE WHEN rating = 'cold' THEN 1 ELSE 0 END) AS cold FROM exhibitor_leads WHERE exhibitor_id = ?", -id))[0] || {}
    const mine = new Set(t.members.map((m: any) => Number(m.id)))
    const meetings = meetingsAll.filter((m) => mine.has(Number(m.requester_id)) || mine.has(Number(m.requestee_id))).length
    const s = (await all("SELECT MAX(created_at) AS at, COUNT(*) AS n FROM admin_audit WHERE action = 'summit.results_sent' AND entity = 'inquiry' AND entity_id = ?", String(id)))[0] || {}
    out.push({ id, company: t.agent && t.agent !== t.company ? t.agent + ' (' + t.company + ')' : t.company, package: t.label,
      contact_name: String(t.app.name || ''), email: String(t.app.email || '').trim().toLowerCase(), team: t.members.length,
      scanned: Number(l.n) || 0, hot: Number(l.hot) || 0, warm: Number(l.warm) || 0, cold: Number(l.cold) || 0, meetings,
      sent_at: Number(s.n) ? h.istStamp(s.at) : '', sent_count: Number(s.n) || 0 })
  }
  return out
}
function summitResultsMail(r: any): { subject: string; html: string } {
  const esc = h.payEsc
  const tile = (n: number, label: string, sub = '') => `<td valign="top" style="width:50%;padding:6px;"><div style="background:#F4F6F0;border-radius:10px;padding:16px 10px;text-align:center;"><div style="font-size:30px;line-height:1.1;font-weight:bold;color:#07080a;">${n}</div><div style="margin-top:6px;font-size:13px;line-height:1.4;color:#555;">${label}</div>${sub ? `<div style="margin-top:4px;font-size:12px;color:#888;">${sub}</div>` : ''}</div></td>`
  const rated = [r.hot ? r.hot + ' hot' : '', r.warm ? r.warm + ' warm' : '', r.cold ? r.cold + ' cold' : ''].filter(Boolean).join(' &middot; ')
  const html = summitMail('Your results',
    `<p style="margin:0 0 6px;font-size:15px;color:#333;">Dear <strong>${esc(titledName(r.contact_name) || 'team')}</strong>,</p>` +
    P(`Thank you for showcasing at ${SUMMIT_EVENT_NAME}. Here is what <strong>${esc(r.company)}</strong>'s team did on the day.`) +
    `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse;margin:0 0 14px;"><tr>${tile(r.scanned, 'passes your team scanned', rated)}${tile(r.meetings, 'meetings your team held through the app')}</tr></table>` +
    (r.scanned > 0
      ? P('Every pass your team scanned is in the lead console of the summit app, with your ratings and notes, and downloads as a spreadsheet. Follow up this week, while the conversations are fresh.') +
        `<div style="text-align:center;margin:0 0 18px;"><a href="https://aiagentssummit.org/app?action=leads" style="display:inline-block;padding:13px 28px;background:#c6ff3d;color:#07080a;text-decoration:none;border-radius:4px;font-weight:bold;font-size:15px;">Open your leads</a></div>`
      : P('Your team did not scan any passes this time. At the next summit, scan each visitor\'s pass with Scan a badge in the summit app: their name, company and title come to you, with your notes.')) +
    P('Reply to this email with one thing we should do better for showcase companies. It reaches the organising team.'))
  return { subject: `Your results from ${SUMMIT_EVENT_NAME}: ${r.company}`, html }
}
app.get('/api/admin/agent-summit/results', async (c) => c.json({ ok: true, results: await summitResultRows(c) }))
app.get('/api/admin/agent-summit/results/:id/preview', async (c) => {
  const r = (await summitResultRows(c)).find((x) => x.id === Number(c.req.param('id')))
  if (!r) return c.json({ error: 'No paid showcase package with that id.' }, 404)
  const mail = summitResultsMail(r)
  return c.json({ to: r.email, subject: mail.subject, html: mail.html })
})
app.post('/api/admin/agent-summit/results/:id/send', async (c) => {
  const b = await c.req.json().catch(() => ({})) as any
  const r = (await summitResultRows(c)).find((x) => x.id === Number(c.req.param('id')))
  if (!r) return c.json({ error: 'No paid showcase package with that id.' }, 404)
  if (r.sent_count && b.again !== true) return c.json({ error: 'Already sent on ' + r.sent_at + '. Choose Send again to send it once more.', already: true }, 409)
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(r.email)) return c.json({ error: 'The application has no contact email.' }, 400)
  const mail = summitResultsMail(r)
  const sent = await h.sendEmail(c, r.email, mail.subject, h.noAppOnPhone(mail.html), { unsubscribe: false }).catch(() => null) as any
  if (sent && sent.ok === false) return c.json({ error: sent.error || 'The email could not be sent.' }, 502)
  await h.audit(c, 'summit.results_sent', 'inquiry', r.id, { to: r.email, scanned: r.scanned, meetings: r.meetings, again: b.again === true })
  return c.json({ ok: true, sent_at: h.istStamp(new Date().toISOString()) })
})

// ==================== JOIN WITH ONE TAP (30 Nov 2026) ====================
//
// The organiser: "one event registration and access to all, but they need to make payment and
// re-opt into the other event, no re-account creation". Someone already registered for another
// event (Bharat AI Innovation Mumbai or Delhi) joins the summit from a link sent to that same
// email: they pick a pass, their details carry over (name, company, title, mobile, city,
// industry; the app copies the photo and the rest on sign-in), a free pass is confirmed at
// once and a paid one goes straight to checkout. Still one pass row per event underneath
// (payment, GST invoice and check-in are per event); the person never fills the form again.
// Offered by POST /api/agent-summit/join (the attend page's "Registered before?" box) and
// by the summit app's sign-in (send-magic-link in index.tsx calls summitJoinOffer for an
// address with no summit pass). Replies stay neutral: nothing says which addresses exist.

const JOIN_DAYS = 7
const JOIN_PASSES: Record<string, { label: string; paid: boolean }> = {
  visitor: { label: 'Visitor Pass', paid: false },
  delegate: { label: 'Delegate Pass', paid: true },
  vip: { label: 'VIP Pass', paid: true },
  academic: { label: 'Academic Pass', paid: true },
}
const JOIN_NEUTRAL = 'If that email is registered with us, a link to join the summit is on its way. It works for 7 days.'
const hexOf = (s: string) => Array.from(new TextEncoder().encode(s)).map((b) => b.toString(16).padStart(2, '0')).join('')
const textOfHex = (hx: string) => { try { return new TextDecoder().decode(new Uint8Array((hx.match(/../g) || []).map((x) => parseInt(x, 16)))) } catch { return '' } }

async function joinToken(c: any, email: string): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + JOIN_DAYS * 86400
  return hexOf(email) + '.' + exp + '.' + (await h.sign(c, 'summit-join:' + email + ':' + exp)).slice(0, 32)
}
async function joinTokenEmail(c: any, token: unknown): Promise<string> {
  const m = /^((?:[0-9a-f]{2}){3,200})\.(\d{9,11})\.([0-9a-f]{32})$/.exec(String(token || ''))
  if (!m || Number(m[2]) * 1000 < Date.now()) return ''
  const email = textOfHex(m[1])
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return ''
  const want = (await h.sign(c, 'summit-join:' + email + ':' + m[2])).slice(0, 32)
  return want && sameText(want, m[3]) ? email : ''
}
// The person's most recent registration for another event, or null. Delhi's free Visitor
// Pass is a waitlist row in inquiries (type delhi_pass), so that counts too, read into the
// same shape.
async function priorRegistration(c: any, email: string): Promise<any | null> {
  const a = await c.env.DB.prepare(
    'SELECT * FROM attendees WHERE lower(email) = ? AND event_id <> ? ORDER BY id DESC LIMIT 1'
  ).bind(email, SUMMIT_EVENT_ID).first().catch(() => null)
  if (a) return a
  const q = await c.env.DB.prepare(
    "SELECT id, name, phone, organization, metadata FROM inquiries WHERE inquiry_type = 'delhi_pass' AND lower(email) = ? ORDER BY id DESC LIMIT 1"
  ).bind(email).first().catch(() => null) as any
  if (!q) return null
  let m: any = {}
  try { m = JSON.parse(String(q.metadata || '{}')) || {} } catch { m = {} }
  return { id: null, event_id: 2, name: q.name, email, company: q.organization, job_title: m.designation || '', mobile: q.phone, city: m.city || '', industry: '' }
}
async function summitRow(c: any, email: string): Promise<any | null> {
  return await c.env.DB.prepare('SELECT * FROM attendees WHERE event_id = ? AND lower(email) = ? ORDER BY id LIMIT 1')
    .bind(SUMMIT_EVENT_ID, email).first().catch(() => null)
}

// The join link for a known address with no summit pass, or null. The app's join card
// (GET /api/my-join-links in index.tsx) uses it for the signed-in person.
export async function summitJoinLink(c: any, rawEmail: string): Promise<string | null> {
  const email = String(rawEmail || '').trim().toLowerCase()
  if (!email || await summitRow(c, email)) return null
  if (!(await priorRegistration(c, email))) return null
  return SUMMIT_ORIGIN_FOR_PASS + '/summit-join?t=' + encodeURIComponent(await joinToken(c, email))
}

// Sends the join link to a known address with no summit pass. Returns whether it sent.
export async function summitJoinOffer(c: any, rawEmail: string): Promise<boolean> {
  const email = String(rawEmail || '').trim().toLowerCase()
  const link = await summitJoinLink(c, email)
  if (!link) return false
  const prior = await priorRegistration(c, email)
  if (!prior) return false
  const esc = h.payEsc
  const html = summitMail('Join with one tap',
    `<p style="margin:0 0 6px;font-size:15px;color:#333;">Hi <strong>${esc(titledName(prior.name) || 'there')}</strong>,</p>` +
    P(`You are already registered with us, so there is nothing to fill in again. Tap below, pick your pass for ${SUMMIT_EVENT_NAME} (Friday 16 April 2027, World Trade Center Mumbai), and your details carry over. The Visitor Pass is free; paid passes go straight to payment.`) +
    `<div style="text-align:center;margin:0 0 20px;"><a href="${esc(link)}" style="display:inline-block;padding:13px 28px;background:#c6ff3d;color:#07080a;text-decoration:none;border-radius:4px;font-weight:bold;font-size:15px;">Join the AI Agent Summit</a></div>` +
    P(`The link works for ${JOIN_DAYS} days. If you did not ask for it, you can ignore this email.`))
  const r = await h.sendEmail(c, email, `Join ${SUMMIT_EVENT_NAME} with one tap`, h.noAppOnPhone(html), { unsubscribe: false }).catch(() => null) as any
  await h.audit(c, 'summit.join_offer', 'attendee', prior.id, { from_event: prior.event_id }, { actor: 'public registration', kind: 'public' })
  return !(r && r.ok === false)
}

app.post('/api/agent-summit/join', async (c) => {
  const b = await c.req.json().catch(() => ({})) as any
  const email = text(b.email, 160).toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return c.json({ ok: false, error: 'Enter the email you registered with.', errors: [{ field: 'email', message: 'Enter the email you registered with.' }] }, 400)
  if (await ipOver(c, 'summit.join', 20)) return c.json({ ok: false, error: 'Too many requests from this connection. Please try again in an hour.' }, 429)
  const send = summitJoinOffer(c, email).catch((e: any) => { console.error('summit join offer failed', e?.message); return false })
  try { c.executionCtx.waitUntil(send) } catch { await send }
  return c.json({ ok: true, message: JOIN_NEUTRAL })
})

function joinPage(c: any, title: string, body: string, status = 200) {
  c.header('Cache-Control', 'no-store')
  c.header('X-Robots-Tag', 'noindex')
  return c.html(h.payPage(title, body, 'summit'), status as any)
}
function joinForm(token: string, prior: any, error = ''): string {
  const esc = h.payEsc
  const price = (label: string) => { const a = summitPassAmounts(label); return a ? '&#8377;' + h.rupees(a.total) + ' incl. GST' : 'Free' }
  const opt = (k: string, first: boolean) => `<label style="display:flex;gap:10px;align-items:flex-start;padding:12px;border:1px solid #d6dae1;border-radius:10px;margin:0 0 8px;cursor:pointer;">` +
    `<input type="radio" name="pass" value="${k}"${first ? ' checked' : ''} style="margin-top:3px;"><span><strong style="color:#1E2140;">${esc(JOIN_PASSES[k].label)}</strong> <span style="color:#555;">&middot; ${price(JOIN_PASSES[k].label)}</span></span></label>`
  return h.payH1('Join the AI Agent Summit') +
    h.payP(`<strong>${esc(prior.name || '')}</strong>${prior.company ? ', ' + esc(prior.company) : ''}: your details carry over from your earlier registration. Pick your pass for Friday 16 April 2027, World Trade Center Mumbai.`) +
    (error ? `<p role="alert" style="margin:0 0 14px;padding:10px 12px;border-radius:8px;background:#fdecea;color:#8a1c12;font-size:14px;">${esc(error)}</p>` : '') +
    `<form method="post" action="/summit-join"><input type="hidden" name="t" value="${esc(token)}">` +
    Object.keys(JOIN_PASSES).map((k, i) => opt(k, i === 0)).join('') +
    `<p style="font-size:12px;color:#777;margin:4px 0 14px;">The Academic Pass is for students and faculty with a college ID. Buyer and Investor passes are on the summit's Get a pass page.</p>` +
    `<label style="display:flex;gap:8px;font-size:13px;color:#444;margin:0 0 14px;"><input type="checkbox" name="consent" value="yes" required> I agree to the summit's terms and privacy policy.</label>` +
    `<button type="submit" style="width:100%;padding:14px 24px;background:#c6ff3d;color:#07080a;border:0;border-radius:9px;font-size:16px;font-weight:bold;cursor:pointer;">Join</button></form>`
}

app.get('/summit-join', async (c) => {
  const t = String(c.req.query('t') || '')
  const email = await joinTokenEmail(c, t)
  const prior = email ? await priorRegistration(c, email) : null
  if (!email || !prior) return joinPage(c, 'Link not valid', h.payH1('That link is not valid any more.') + h.payP('Links work for 7 days. Ask for a new one on the summit page.') + h.payButton(SUMMIT_PAGE + 'attend', 'Get a pass'), 404)
  const have = await summitRow(c, email)
  if (have) return joinPage(c, 'Already registered', h.payH1('You are already registered for the summit.') + h.payP(`Your ${h.payEsc(have.badge_type || 'pass')} is on the summit app.`) + h.payButton('https://aiagentssummit.org/app', 'Open the summit app'))
  return joinPage(c, 'Join the AI Agent Summit', joinForm(t, prior))
})

app.post('/summit-join', async (c) => {
  const f = await c.req.parseBody().catch(() => ({})) as Record<string, any>
  const t = String(f.t || '')
  const email = await joinTokenEmail(c, t)
  const prior = email ? await priorRegistration(c, email) : null
  if (!email || !prior) return joinPage(c, 'Link not valid', h.payH1('That link is not valid any more.') + h.payButton(SUMMIT_PAGE + 'attend', 'Get a pass'), 404)
  const k = String(f.pass || '')
  if (!JOIN_PASSES[k]) return joinPage(c, 'Join the AI Agent Summit', joinForm(t, prior, 'Pick a pass.'), 400)
  if (!['yes', 'on', 'true', '1'].includes(String(f.consent || '').toLowerCase())) return joinPage(c, 'Join the AI Agent Summit', joinForm(t, prior, 'Please agree to the terms and privacy policy.'), 400)
  const label = JOIN_PASSES[k].label, paid = JOIN_PASSES[k].paid
  let a = await summitRow(c, email)
  if (!a) {
    await ensureSummitEvent(c)
    try {
      const made = await c.env.DB.prepare(
        `INSERT INTO attendees (event_id, name, email, company, job_title, mobile, city, industry, lunch_inclusion, badge_type, payment_status, registration_source, registration_date)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'No', ?, ?, 'agent-summit-join', datetime('now'))`
      ).bind(SUMMIT_EVENT_ID, text(prior.name, 100), email, text(prior.company, 120), text(prior.job_title, 100), text(prior.mobile, 30), text(prior.city, 80), text(prior.industry, 80),
        label, paid ? 'pending' : 'paid').run()
      a = await c.env.DB.prepare('SELECT * FROM attendees WHERE id = ?').bind(made.meta.last_row_id).first()
    } catch (e: any) {
      if (!String(e?.message || '').includes('UNIQUE')) {
        console.error('summit join failed', email, e?.message)
        return joinPage(c, 'Not joined', h.payH1('We could not join you just now.') + h.payP('Nothing was charged. Please try the link again, or write to register@bharataiinnovation.com.'), 500)
      }
      a = await summitRow(c, email)
    }
    await h.audit(c, 'summit.join', 'attendee', a?.id, { pass: label, from_attendee: prior.id, from_event: prior.event_id }, { actor: 'public registration', kind: 'public' })
    if (a && !paid) {
      const sent = sendFreePassEmail(c, a, 'visitor').catch(() => null)
      try { c.executionCtx.waitUntil(sent) } catch { await sent }
    }
  }
  if (!a) return joinPage(c, 'Not joined', h.payH1('We could not join you just now.') + h.payP('Nothing was charged. Please try again.'), 500)
  if (paid && String(a.payment_status || '').toLowerCase() !== 'paid') {
    if (!(await h.onlinePaymentsOn(c))) return joinPage(c, 'Pay later', h.payH1('You are registered; payment is not available just now.') + h.payP('Online payment is off for a little while. We will email you a link to pay, or write to register@bharataiinnovation.com.'))
    const r = await startSummitOrder(c, a, String(a.badge_type || label))
    if ('error' in r) return joinPage(c, 'Not started', h.payH1('We could not start the payment.') + h.payP(h.payEsc(r.error)), r.status)
    return c.redirect(r.pay_url, 303)
  }
  return joinPage(c, 'You are in', h.payH1('You are registered for the AI Agent Summit.') +
    h.payP(`Your <strong>${h.payEsc(a.badge_type || label)}</strong> is confirmed, and an email with the details is on its way. Your pass, photo and share card are on the summit app.`) +
    h.payButton('https://aiagentssummit.org/app', 'Open the summit app'))
})

export default app
