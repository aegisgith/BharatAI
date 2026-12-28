import { Hono } from 'hono'
import FLOOR_RAW from '../data/delhi-booths.json'
import { titledName } from '../lib/greet'
import { withInquiryPixel } from './inquiry-mail'
import { whatsappBoothApproval, whatsappBoothState, type BoothWa } from './whatsapp'
import { whatsappNumber, shownNumber } from './team-guests'
// @ts-ignore: plain JavaScript shared with site-live.ts, index.tsx and the tests.
import { boothPriceAt, appliedMs } from '../../scripts/lib/booth-phases.mjs'

// ==================== DELHI 2027 BOOTHS: APPLY, APPROVE, PAY, BRAND (9 Dec 2026) ====================
//
// The organiser, 8 Dec 2026: "end to end buying of booth starting from submitting request to
// approval and than making payments. alos once they buy we need to show dimamsion of thier booth
// and ask them for barding design upload based on dimension. meanwhile we can use thier company
// logo to show on thier booth name plate sinage."
//
// 1. Apply. /delhi-floor (the 3D hall) and /exhibition send a company to /delhi-exhibit, which
//    saves a booth_inquiry enquiry (metadata.edition 'delhi-2027', preferred_stand when a booth
//    was picked on the floor). Unchanged: index.tsx, POST /api/booth-application.
// 2. Approve. Admin -> Delhi booths lists every Delhi application. Approve picks the booth (the
//    one they chose, if it is free) and the price (the booth's list price, or less), holds the
//    booth for HOLD_DAYS (booth_allocations 'held', so the 3D floor shows it held) and emails a
//    signed link to /delhi-booth/pay. The link can also be copied for WhatsApp.
// 3. Pay. /delhi-booth/pay shows the booth, its size, what it includes and the price with GST,
//    asks for the GST invoice details and hands over to CCAvenue, the only gateway, exactly as a
//    pass does. The order is an event-2 payment_orders row whose pass_type is 'Booth <code>,
//    <name>' (isDelhiBoothOrder); the price is decided here, from the approval, never the page.
// 4. Settle. settlePaidOrder (index.tsx) hands a booth order to settleDelhiBoothOrder: the
//    allocation becomes 'confirmed' and paid, the company becomes a Delhi exhibitor, the contact's
//    pass becomes Exhibitor, the application is Won, and the receipt and both emails go out. The
//    3D floor then shows the booth as sold, with the company's name on its plate.
// 5. Brand. The paid email links to /delhi-booth, the booth's own page (signed, until the end of
//    August 2027): its exact size, a drawing from above, which walls take artwork and the print
//    size of each, the logo for the name board (shown on the 3D floor and in the app at once),
//    and an upload for each wall. The team sees every file on the desk and marks it approved or
//    asks for a change. Admin can make the same page for any confirmed booth (the Aegis group's,
//    or a sale closed offline).
//
// Not built yet (the organiser, "later"): branding ideas drawn from the company profile, the
// products it will show, its logo colours.
//
// Module rules (index.tsx): this file cannot import from index.tsx; everything comes through
// configureDelhiBooths() as closures. No migration: the approval and payment live on the
// application's metadata, the artwork list in app_settings ('delhi_booth_art:<code>'), the
// files in R2 (UPLOADS, booth-art/...), as the summit's packages do. The one table of its own is
// floor_use (0074): the 3D floor's daily use counts, shown on the desk.

type Hooks = {
  audit: (c: any, action: string, entity?: string, entityId?: any, detail?: any, actorOverride?: { actor: string; kind: string }) => Promise<void>
  // Who is signed in to the event app (Mumbai's cookie, or Delhi's from the Delhi app): their email.
  me?: (c: any) => Promise<{ email: string } | null>
  sendEmail: (c: any, to: string, subject: string, html: string, opts?: any) => Promise<any>
  settingValue: (c: any, key: string) => Promise<string>
  onlinePaymentsOn: (c: any) => Promise<any>
  payLinkToken: (c: any, orderId: string) => Promise<string>
  cleanBilling: (raw: any) => any
  saveBilling: (c: any, attendeeId: any, b: any) => Promise<void>
  savedBilling: (c: any, attendeeId: any) => Promise<any>
  payPage: (title: string, body: string) => string
  payH1: (t: string) => string
  payP: (t: string) => string
  payButton: (href: string, label: string) => string
  payRows: (rows: [string, string][]) => string
  payEsc: (v: any) => string
  rupees: (paise: number) => string
  istStamp: (v: any) => string
  sign: (c: any, message: string) => Promise<string>
  receiptForOrder: (c: any, order: any, a: any, trackingId: string) => Promise<{ invoice_no: string; url: string } | null>
  emailHeader: (title: string, subtitle: string) => string
  mobileHolder: (c: any, eventId: any, mobile: unknown, exceptId?: any) => Promise<{ id: number } | null>
  lifecycle: (c: any) => Promise<boolean>
  clearLapsedHold: (c: any, eventId: number, boothId: number, live: boolean) => Promise<any>
  adminActor: (c: any) => string
  // True for the team's own requests (the admin password, or a signed admin session): their look at a pay page is not counted.
  isAdmin?: (c: any) => boolean
  consts: () => { PASS_GST_RATE: number; PAY_ORDERS_PER_HOUR: number; FREE_BADGE_RE: RegExp }
}
let h: Hooks = {} as Hooks
export function configureDelhiBooths(hooks: Partial<Hooks>) { h = { ...h, ...hooks } as Hooks }

const app = new Hono<{ Bindings: any }>()
export default app

export const DELHI_BOOTH_EVENT = 2
const EVENT_NAME = 'Bharat AI Innovation Delhi 2027'
const WHEN = '28&ndash;29 July 2027 &middot; Bharat Mandapam, New Delhi'
const HOLD_DAYS = 5 // the organiser, 15 Dec 2026: "pay by time should be 5 days not 10 days"
const PAGE_UNTIL = Math.floor(Date.UTC(2027, 7, 31, 18, 30) / 1000)
const ART_BY = '30 June 2027'
const DESIGN_BY = '15 June 2027'
const ART_MAX = 40 * 1024 * 1024
const LOGO_MAX = 5 * 1024 * 1024
const ART_KEY = (code: string) => 'delhi_booth_art:' + code
const PAY_PATH = '/delhi-booth/pay'
const PAGE_PATH = '/delhi-booth'
// An order's pass_type. Until 12 Dec 2026 it named the booth ("Booth A4-08, Accelerator Booth");
// since then the size only ("Booth: Accelerator Booth"), and the booth code stays on the
// application (metadata.booth_order_code), because the receipt and CCAvenue show the pass_type.
const ORDER_RE = /^Booth ([A-Z0-9-]{2,12}), /
const ORDER_SIZE_RE = /^Booth: /
// The organiser, 12 Dec 2026: "lets not put number as we may change the number later as we fine
// tune the layout which vendor will do finally". A buyer books a booth SIZE. Admin still holds a
// real booth (so the floor never sells the same space twice), but no buyer is told its number or
// its place: not in an email, on the pay page, the receipt, the booth page, the app, the
// dashboard, the exhibitor list or the public floor. Those come with the final layout.
const PLACE_WORDS = 'Your booth number and its place on the floor are given once the final floor layout is ready, before the event.'
const boothName = (b: any): string => (kindOf(b?.type_key)?.name) || String(b?.name || 'booth')

// The booth kinds, by the type_key the booths table stores (Mumbai's keys, quirks and all:
// 'accelerator' is the 4 x 2 Enterprise Booth, 'standard' the 3 x 3 Accelerator Booth).
// What each includes is /exhibition's; the walls are the 3D floor's.
type Kind = { key: string; name: string; passes: number; talk: number; talkName: string; build: 'kiosk' | 'shell' | 'space' }
const KINDS: Record<string, Kind> = {
  pod: { key: 'pod', name: 'Startup Pod', passes: 1, talk: 10, talkName: 'Innovation Talk (5 minutes to talk, 5 to show)', build: 'kiosk' },
  startup: { key: 'sbo', name: 'Startup Booth', passes: 1, talk: 10, talkName: 'Innovation Talk (5 minutes to talk, 5 to show)', build: 'shell' },
  explorer: { key: 'exp', name: 'Explorer Booth', passes: 1, talk: 10, talkName: 'Innovation Talk', build: 'shell' },
  innovator: { key: 'inn', name: 'Innovator Booth', passes: 2, talk: 12, talkName: 'Innovation Talk', build: 'shell' },
  accelerator: { key: 'ent', name: 'Enterprise Booth', passes: 3, talk: 15, talkName: 'Innovation Talk', build: 'shell' },
  standard: { key: 'acc', name: 'Accelerator Booth', passes: 5, talk: 20, talkName: 'Innovation Talk', build: 'shell' },
  enterprise: { key: 'flag', name: 'Flagship Pavilion', passes: 8, talk: 30, talkName: 'Innovation Talk', build: 'shell' },
  mega: { key: 'mega', name: 'Mega Pavilion', passes: 15, talk: 40, talkName: 'Innovation Talk', build: 'space' },
}
const kindOf = (typeKey: any): Kind | null => KINDS[String(typeKey || '')] || null
// The sample pictures of each booth size, 3D and the plan with every size (public/images/booths,
// scripts/delhi-floor/gen-booth-samples.py): '/images/booths/startup-pod', then -3d-600.webp / .jpg, -2d.svg
// SAMPLE_V: the pictures keep their names, so a new set (15 Dec 2026: no booth numbers on them) gets a
// new tag here and in public/exhibition.html, public/delhi-exhibit.html and the 3D page (src/main.js).
const SAMPLE_V = '?v=20261215b'
const sampleOf = (typeKey: any): string => { const k = kindOf(typeKey); return k ? '/images/booths/' + k.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') : '' }
function sampleFigure(typeKey: any, site = ''): string {
  const shot = sampleOf(typeKey), k = kindOf(typeKey)
  if (!shot || !k) return ''
  return `<figure style="margin:0 0 14px;"><img src="${site}${shot}-3d-600.${site ? 'jpg' : 'webp'}${SAMPLE_V}" width="600" height="450" alt="A sample ${esc(k.name)} with the event branding" style="display:block;width:100%;max-width:600px;height:auto;border-radius:12px;background:#eef1f6;">` +
    `<figcaption style="font-size:13px;line-height:1.55;color:#5b6178;margin-top:6px;">A sample of this booth size with the event branding. Your own logo and artwork go on it. <a href="${site}${shot}-2d.svg" target="_blank" rel="noopener" style="color:#c84f00;font-weight:bold;">See the plan with sizes</a></figcaption></figure>`
}

// The floor plan's own record of each booth: [kind, width m, depth m, open sides, front, pavilion, phase].
const FLOOR = FLOOR_RAW as Record<string, [string, number, number, string, string, string, number]>
const SIDE_LEN = (f: [string, number, number, string, string, string, number], side: string) => (side === 'N' || side === 'S' ? f[1] : f[2])
const OPP: Record<string, string> = { N: 'S', S: 'N', E: 'W', W: 'E' }
// Standing in the aisle at the front and looking in: what is on the left and on the right.
const LEFT: Record<string, string> = { N: 'E', S: 'W', E: 'S', W: 'N' }
const RIGHT: Record<string, string> = { N: 'W', S: 'E', E: 'N', W: 'S' }
const m1 = (v: number) => (Math.round(v * 100) / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 })
const mm = (v: number) => Math.round(v * 1000).toLocaleString('en-IN')
// feet and square feet beside every metre size (the organiser, 9 Dec 2026: "give dimensions in sq ft as well")
const ft1 = (v: number) => (Math.round(v * 3.28084 * 10) / 10).toLocaleString('en-IN', { maximumFractionDigits: 1 })
const sqft = (v: number) => Math.round(v * 10.7639).toLocaleString('en-IN')
const sizePlain = (s: { width: number; depth: number }) => `${m1(s.width)} × ${m1(s.depth)} m (${ft1(s.width)} × ${ft1(s.depth)} ft), ${m1(s.width * s.depth)} sq m (${sqft(s.width * s.depth)} sq ft)`
const px75 = (metres: number) => Math.round(metres * 1000 / 25.4 * 75).toLocaleString('en-IN')

export type Panel = { id: string; label: string; w: number; h: number; what: string }
// What the team prints, wall by wall, for one booth: shell booths take a print on every wall
// that is not open to an aisle, and a counter front; the pod is one branded panel and its
// desk; a Mega Pavilion is bare space, built to the company's own design. The sizes match the
// sample drawings (scripts/delhi-floor/gen-booth-samples.py) and the 3D model: change them together.
export function boothShape(code: string): { width: number; depth: number; walls: { back: boolean; left: boolean; right: boolean }; open: number; pavilion: string; phase: number; kind: string } | null {
  const f = FLOOR[code]
  if (!f) return null
  const front = f[4] || 'N'
  const open = String(f[3] || front)
  const width = SIDE_LEN(f, front), depth = SIDE_LEN(f, LEFT[front])
  const closed = (side: string) => !open.includes(side)
  return { width, depth, walls: { back: closed(OPP[front]), left: closed(LEFT[front]), right: closed(RIGHT[front]) },
    open: open.length, pavilion: f[5] || '', phase: Number(f[6] || 1), kind: f[0] }
}
export function boothPanels(code: string, typeKey: string): Panel[] {
  const k = kindOf(typeKey), s = boothShape(code)
  if (!k || !s) return []
  if (k.build === 'space') {
    return [{ id: 'design', label: 'Your stand design', w: s.width, h: s.depth, what: 'Drawings with sizes, and 3D views, as a PDF: how your stand is built on this space. Up to 4 m high. We check it with the venue before build-up.' }]
  }
  if (k.build === 'kiosk') {
    return [
      { id: 'panel', label: 'Branded panel', w: 1.35, h: 2.75, what: 'The tall arrow-shaped panel behind your desk: your name, your logo and one line on what you do. We send you its outline to design on.' },
      { id: 'counter', label: 'Desk front', w: 1.0, h: 0.9, what: 'The front of your desk, facing the aisle.' },
    ]
  }
  const out: Panel[] = []
  if (s.walls.back) out.push({ id: 'back', label: 'Back wall', w: s.width, h: 2.4, what: 'The wall facing the aisle: the first thing visitors see.' })
  if (s.walls.left) out.push({ id: 'left', label: 'Left wall', w: s.depth, h: 2.4, what: 'On your left as you stand in the aisle and look in.' })
  if (s.walls.right) out.push({ id: 'right', label: 'Right wall', w: s.depth, h: 2.4, what: 'On your right as you stand in the aisle and look in.' })
  out.push({ id: 'counter', label: 'Counter front', w: 1.0, h: 0.9, what: 'The front of your counter.' })
  return out
}

// ---------- small helpers ----------
const esc = (v: any) => h.payEsc(v)
const parseMeta = (v: any): any => { try { return JSON.parse(String(v || '{}')) || {} } catch { return {} } }
const text = (v: unknown, n: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n)
const isDelhiApp = (r: any) => !!r && r.inquiry_type === 'booth_inquiry' && parseMeta(r.metadata).edition === 'delhi-2027'
const refOf = (id: any) => 'BHAI-INQ-' + String(id ?? '').padStart(5, '0')
function sameText(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let d = 0
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return d === 0
}
async function origin(c: any): Promise<string> {
  return ((await h.settingValue(c, 'app_url')) || 'https://bharataiinnovation.com/app').replace(/\/app\/?$/, '')
}
async function teamAddress(c: any): Promise<string> {
  return (await h.settingValue(c, 'inquiry_notify_email')) || 'info@bharataiinnovation.com'
}
function amountsOf(inr: number): { base: number; gst: number; total: number } {
  const base = Math.round(inr) * 100
  const gst = Math.round(base * h.consts().PASS_GST_RATE / 100)
  return { base, gst, total: base + gst }
}
const inrWords = (inr: number) => '&#8377;' + Math.round(inr).toLocaleString('en-IN')
// A total in paise, in rupees without ".00" when it is whole (the approval email's button).
const paiseWords = (pz: number) => '&#8377;' + (pz % 100 === 0 ? (pz / 100).toLocaleString('en-IN') : h.rupees(pz))
const sizeWords = (s: { width: number; depth: number }) => m1(s.width) + ' m &times; ' + m1(s.depth) + ' m (' + ft1(s.width) + ' &times; ' + ft1(s.depth) + ' ft), ' + m1(s.width * s.depth) + ' sq m (' + sqft(s.width * s.depth) + ' sq ft)'
const dateWords = (d: Date) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' })

// Signed links. The pay link names the application; the booth page names the allocation.
async function token(c: any, kind: string, id: number, exp: number): Promise<string> {
  const sig = await h.sign(c, kind + ':' + id + ':' + exp)
  return id + '.' + exp + '.' + sig.slice(0, 32)
}
async function tokenId(c: any, kind: string, t: unknown): Promise<number> {
  const m = /^(\d{1,9})\.(\d{9,11})\.([0-9a-f]{32})$/.exec(String(t || ''))
  if (!m || Number(m[2]) * 1000 < Date.now()) return 0
  const want = (await h.sign(c, kind + ':' + m[1] + ':' + m[2])).slice(0, 32)
  return want && sameText(want, m[3]) ? Number(m[1]) : 0
}
// A pay link lasts as long as the hold it pays for: to the end of the pay-by day (India time).
// Without that day, HOLD_DAYS from now (the retry after a failed payment).
export async function delhiBoothPayLink(c: any, inquiryId: number, untilDay = ''): Promise<string> {
  const end = /^\d{4}-\d{2}-\d{2}$/.test(untilDay) ? Math.floor(Date.parse(untilDay + 'T23:59:59+05:30') / 1000) : 0
  const exp = end > Date.now() / 1000 ? end : Math.floor(Date.now() / 1000) + HOLD_DAYS * 86400
  return (await origin(c)) + PAY_PATH + '?t=' + encodeURIComponent(await token(c, 'delhi-booth-pay', inquiryId, exp))
}
export async function delhiBoothPageLink(c: any, allocationId: number): Promise<string> {
  return (await origin(c)) + PAGE_PATH + '?t=' + encodeURIComponent(await token(c, 'delhi-booth-page', allocationId, PAGE_UNTIL))
}

async function application(c: any, id: number): Promise<any | null> {
  if (!id) return null
  const r = await c.env.DB.prepare("SELECT * FROM inquiries WHERE id = ? AND inquiry_type = 'booth_inquiry'").bind(id).first().catch(() => null) as any
  return isDelhiApp(r) ? r : null
}
async function setMeta(c: any, id: number, patch: Record<string, any>) {
  const keys = Object.keys(patch)
  if (!keys.length) return
  const path = keys.map(() => '?, ?').join(', ')
  const args: any[] = []
  for (const k of keys) args.push('$.' + k, patch[k] === null || patch[k] === undefined ? null : (typeof patch[k] === 'object' ? JSON.stringify(patch[k]) : patch[k]))
  await c.env.DB.prepare(`UPDATE inquiries SET metadata = json_set(COALESCE(metadata, '{}'), ${path}) WHERE id = ?`).bind(...args, id).run()
}
const offerOf = (m: any): any => { const o = m.booth_offer; if (!o) return null; if (typeof o === 'string') { try { return JSON.parse(o) } catch { return null } } return o }
async function boothRow(c: any, code: string): Promise<any | null> {
  return await c.env.DB.prepare('SELECT * FROM booths WHERE event_id = ? AND code = ?').bind(DELHI_BOOTH_EVENT, String(code || '').toUpperCase()).first().catch(() => null)
}
// The allocation standing on a booth now (released ones are history).
async function liveAllocation(c: any, boothId: number): Promise<any | null> {
  const live = await h.lifecycle(c)
  return await c.env.DB.prepare(
    `SELECT * FROM booth_allocations WHERE event_id = ? AND booth_id = ?${live ? ' AND released_at IS NULL' : ''} ORDER BY id DESC LIMIT 1`
  ).bind(DELHI_BOOTH_EVENT, boothId).first().catch(() => null)
}
const appMark = (inquiryId: number) => '[APP-' + inquiryId + ']'
const holdLapsed = (a: any) => a && a.status === 'held' && a.hold_expires_at && String(a.hold_expires_at).slice(0, 10) < new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10)
// The last day a new hold lasts (India date): the "pay by" day of the approval email. The hold
// lapses the day after it (holdLapsed), and the pay link stops at its end.
const holdUntil = () => new Date(Date.now() + 5.5 * 3600000 + HOLD_DAYS * 86400000).toISOString().slice(0, 10)
const dayWords = (day: string) => dateWords(new Date(String(day).slice(0, 10) + 'T12:00:00+05:30'))

// Booth prices rise in phases (17 Dec 2026, scripts/lib/booth-phases.mjs): booths.list_price_inr
// holds the Phase 1 price, and a booth's list price is that price in the phase of the day the
// application was sent (an application keeps its price). With no application: today's phase.
const listAt = (booth: any, r?: any): number => {
  const base = Number(booth?.list_price_inr || 0)
  return base ? boothPriceAt(base, r ? appliedMs(r.created_at) : Date.now()) : 0
}

// Holds a booth for an approved application: the existing hold when it is this application's,
// else a new one. Refuses a booth that somebody else has.
async function holdFor(c: any, r: any, booth: any, inr: number): Promise<{ id: number } | { error: string }> {
  const live = await h.lifecycle(c)
  await h.clearLapsedHold(c, DELHI_BOOTH_EVENT, booth.id, live)
  const cur = await liveAllocation(c, booth.id)
  const mark = appMark(r.id)
  const a = amountsOf(inr)
  const list = listAt(booth, r) || inr
  const until = holdUntil()
  if (cur) {
    if (!String(cur.notes || '').startsWith(mark)) {
      const verb = cur.status === 'confirmed' ? 'sold to' : cur.status === 'blocked' ? 'kept off the market as' : 'held for'
      return { error: 'Booth ' + booth.code + ' is ' + verb + ' ' + cur.company_name + '. Choose another booth.' }
    }
    if (cur.status === 'confirmed') return { error: 'Booth ' + booth.code + ' is already paid for by this company.' }
    await c.env.DB.prepare(
      `UPDATE booth_allocations SET status = 'held', amount_inr = ?, list_price_inr = ?, discount_inr = ?, gst_inr = ?, grand_total_inr = ?${live ? ', hold_expires_at = ?' : ''} WHERE id = ?`
    ).bind(Math.round(inr), list, Math.max(0, list - Math.round(inr)), a.gst / 100, a.total / 100, ...(live ? [until] : []), cur.id).run()
    return { id: Number(cur.id) }
  }
  const cols = ['event_id', 'booth_id', 'company_name', 'contact_name', 'email', 'phone', 'status', 'amount_inr', 'list_price_inr', 'discount_inr', 'gst_inr', 'grand_total_inr', 'payment_status', 'notes', 'allocated_by']
  const vals: any[] = [DELHI_BOOTH_EVENT, booth.id, text(r.organization, 160) || text(r.name, 120), text(r.name, 120), String(r.email || '').toLowerCase(), text(r.phone, 30), 'held',
    Math.round(inr), list, Math.max(0, list - Math.round(inr)), a.gst / 100, a.total / 100, 'pending', mark + ' Approved booth application ' + refOf(r.id), h.adminActor(c)]
  if (live) { cols.push('hold_expires_at'); vals.push(until) }
  try {
    const ins = await c.env.DB.prepare(`INSERT INTO booth_allocations (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`).bind(...vals).run()
    return { id: Number(ins.meta.last_row_id) }
  } catch (e: any) {
    if (/UNIQUE/i.test(String(e?.message || ''))) return { error: 'Somebody took booth ' + booth.code + ' a moment ago. Choose another booth.' }
    throw e
  }
}

// Lets a hold go back on the market (released, or deleted before the booth lifecycle). Never a sale.
async function releaseHold(c: any, allocId: any) {
  if (!allocId) return
  const live = await h.lifecycle(c)
  if (live) await c.env.DB.prepare("UPDATE booth_allocations SET released_at = datetime('now') WHERE id = ? AND status = 'held' AND released_at IS NULL").bind(allocId).run()
  else await c.env.DB.prepare("DELETE FROM booth_allocations WHERE id = ? AND status = 'held'").bind(allocId).run()
}

// Every Delhi booth with the allocation standing on it now (the desk's view of the floor).
async function floorNow(c: any): Promise<any[]> {
  const live = await h.lifecycle(c).catch(() => false)
  return ((await c.env.DB.prepare(
    `SELECT b.id, b.code, b.type_key, b.name, b.dim, b.list_price_inr, b.sort_order,
            ba.id AS alloc_id, ba.status AS alloc_status, ba.notes AS alloc_notes, ${live ? 'ba.hold_expires_at' : 'NULL AS hold_expires_at'}
       FROM booths b
       LEFT JOIN booth_allocations ba ON ba.booth_id = b.id AND ba.event_id = b.event_id${live ? ' AND ba.released_at IS NULL' : ''}
      WHERE b.event_id = ? ORDER BY b.sort_order, b.id`
  ).bind(DELHI_BOOTH_EVENT).all().catch(() => ({ results: [] }))).results || []) as any[]
}
// A booth this application may be given: nobody's, a hold that ran out, or its own hold.
const freeFor = (b: any, appId: number) => !b.alloc_id
  || (b.alloc_status === 'held' && (holdLapsed({ status: 'held', hold_expires_at: b.hold_expires_at }) || String(b.alloc_notes || '').startsWith(appMark(appId))))
// How many Delhi booths nobody has (for /exhibition's "Only N booths left", site-live.ts): free,
// or a hold that ran out. null when the floor cannot be read, so the line is left out.
export async function delhiBoothsFree(c: any): Promise<number | null> {
  const rows = await floorNow(c)
  if (!rows.length) return null
  return rows.filter((b) => freeFor(b, 0)).length
}
// The size an application asked for, as a type_key ('Startup Booth' -> 'startup'); '' when "Not sure yet".
const wantedKey = (wanted: unknown): string => {
  const w = String(wanted || '')
  for (const [key, k] of Object.entries(KINDS)) if (w === k.name || w.startsWith(k.name + ' - ')) return key
  return ''
}
// The organiser, 14 Dec 2026: approving on the enquiry desk must send the payment link at once,
// with the booth approved, its price and a deadline; never a second, manual link from accounts.
// The desk chooses a SIZE; this picks the booth: the one already held for this application, then
// the one they picked on the floor, then the first free one of that size in floor order.
function boothsToOffer(rows: any[], typeKey: string, r: any, m: any): any[] {
  const own = offerOf(m)
  const free = rows.filter((b) => b.type_key === typeKey && freeFor(b, Number(r.id)))
  const rank = (b: any) => own && b.code === own.code ? 0 : m.preferred_stand && b.code === String(m.preferred_stand).toUpperCase() ? 1 : 2
  return free.map((b, i) => ({ b, i })).sort((x, y) => rank(x.b) - rank(y.b) || x.i - y.i).map((x) => x.b)
}

// ---------- email ----------
function mail(title: string, body: string): string {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0;background:#f5f5f5;font-family:Arial,sans-serif;">
    <div style="max-width:600px;margin:20px auto;background:#fff;border-radius:12px;overflow:hidden;">
      ${h.emailHeader(title, WHEN)}
      <div style="padding:26px 24px;">${body}</div>
    </div></body></html>`
}
const P = (t: string) => `<p style="margin:0 0 14px;font-size:14px;line-height:1.65;color:#444;">${t}</p>`
const BTN = (href: string, label: string) => `<div style="text-align:center;margin:8px 0 18px;"><a href="${esc(href)}" style="display:inline-block;padding:13px 26px;background:#C84F00;color:#fff;text-decoration:none;border-radius:10px;font-weight:bold;font-size:15px;">${label}</a></div>`
const ROWS = (rows: [string, string][]) => `<table style="width:100%;border-collapse:collapse;margin:0 0 16px;">${rows.map(([k, v]) => `<tr><td style="padding:7px 12px 7px 0;color:#666;font-size:13px;vertical-align:top;white-space:nowrap;">${k}</td><td style="padding:7px 0;font-size:13.5px;color:#1E2140;"><strong>${v}</strong></td></tr>`).join('')}</table>`

// ==================== ADMIN: the desk ====================

// An application's state: paid, declined, approved (its booth held), lapsed (the hold ran out) or new.
const stateOf = (r: any, m: any, o: any, held: { status: string; hold_expires_at: any } | null): string =>
  m.booth_paid_at ? 'paid'
    : ['lost', 'closed'].includes(String(r.status)) ? 'declined'
    : o ? (held && !holdLapsed(held) ? 'approved' : 'lapsed')
    : 'new'
const STATE_WORDS: Record<string, string> = { new: 'New', approved: 'Approved, waiting for payment', lapsed: 'Approved, hold ran out', paid: 'Paid', declined: 'Declined' }

app.get('/api/admin/delhi-booths', async (c) => {
  const live = await h.lifecycle(c).catch(() => false)
  let booths: any[] = []
  try {
    booths = ((await c.env.DB.prepare(
      `SELECT b.id, b.code, b.type_key, b.name, b.dim, b.sqm, b.list_price_inr, b.zone,
              ba.id AS alloc_id, ba.status AS alloc_status, ba.company_name, ba.notes, ba.exhibitor_id, ba.amount_inr, ba.payment_status,
              ${live ? 'ba.hold_expires_at' : 'NULL AS hold_expires_at'}, e.logo_url
         FROM booths b
         LEFT JOIN booth_allocations ba ON ba.booth_id = b.id AND ba.event_id = b.event_id${live ? ' AND ba.released_at IS NULL' : ''}
         LEFT JOIN exhibitors e ON e.id = ba.exhibitor_id
        WHERE b.event_id = ? ORDER BY b.sort_order, b.id`
    ).bind(DELHI_BOOTH_EVENT).all()).results || []) as any[]
  } catch (e: any) {
    if (!/no such (table|column)/i.test(String(e?.message || ''))) throw e
  }
  const apps = ((await c.env.DB.prepare(
    `SELECT id, name, email, phone, organization, status, subject, metadata, created_at FROM inquiries
      WHERE inquiry_type = 'booth_inquiry' AND json_extract(metadata, '$.edition') = 'delhi-2027'
      ORDER BY id DESC LIMIT 300`
  ).all()).results || []) as any[]
  const byAlloc = new Map<number, any>()
  for (const b of booths) if (b.alloc_id) byAlloc.set(Number(b.alloc_id), b)
  const applications = apps.map((r) => {
    const m = parseMeta(r.metadata)
    const o = offerOf(m)
    const held = o && o.alloc_id ? byAlloc.get(Number(o.alloc_id)) : null
    const state = stateOf(r, m, o, held ? { status: held.alloc_status, hold_expires_at: held.hold_expires_at } : null)
    return {
      id: r.id, ref: refOf(r.id), state, state_words: STATE_WORDS[state], created_at: r.created_at,
      company: r.organization, name: r.name, email: r.email, phone: r.phone, website: m.website || '',
      booth_wanted: m.booth_type || '', stand_wanted: m.preferred_stand || '', product: m.product || '', what: m.what_it_does || '',
      company_type: m.company_type || '', revenue: m.annual_revenue || '', stage: m.how_far_along || '', sells_to: m.sells_to || '', city: m.city || '',
      offer: o ? { code: o.code, inr: o.inr, list_inr: o.list_inr, at: o.at, by: o.by, until: held ? held.hold_expires_at : null } : null,
      paid_at: m.booth_paid_at || null, paid_paise: m.booth_paid_paise || null,
    }
  })
  const sold: any[] = []
  for (const b of booths) {
    if (b.alloc_status !== 'confirmed') continue
    const art = await readArt(c, b.code)
    const panels = boothPanels(b.code, b.type_key)
    sold.push({ code: b.code, name: b.name, company: b.company_name, house: /^\[HOUSE\]/.test(String(b.notes || '')), logo: b.logo_url || art.logo?.url || '',
      panels: panels.map((p) => ({ ...p, file: art.files[p.id] || null })), alloc_id: b.alloc_id })
  }
  return c.json({
    ready: booths.length > 0,
    applications,
    booths: booths.map((b) => ({ code: b.code, name: b.name, type_key: b.type_key, dim: b.dim, price: listAt(b), zone: b.zone,
      status: !b.alloc_id ? 'available' : b.alloc_status === 'held' && holdLapsed({ status: 'held', hold_expires_at: b.hold_expires_at }) ? 'available' : b.alloc_status,
      company: b.alloc_id ? b.company_name : '' })),
    sold,
    hold_days: HOLD_DAYS,
  })
})

app.post('/api/admin/delhi-booths/:id/approve', async (c) => {
  const id = Number(c.req.param('id'))
  const r = await application(c, id)
  if (!r) return c.json({ error: 'That is not a Delhi booth application.' }, 404)
  const m = parseMeta(r.metadata)
  if (m.booth_paid_at) return c.json({ error: 'This application is paid already.' }, 409)
  const b = await c.req.json().catch(() => ({})) as any
  if (!String(r.email || '').includes('@')) return c.json({ error: 'This application has no email address to send the link to.' }, 400)
  const priceOf = (list: number) => priceFrom(b.inr, list)
  // The words: the ones the desk sends (checked here, before a booth is held), else this offer's, the team's, the starter.
  let words: Wording, custom: Wording | undefined
  if (b.wording !== undefined && b.wording !== null) {
    const w = cleanWording(b.wording)
    if ('error' in w) return c.json({ error: w.error }, 400)
    words = w
    if (JSON.stringify(w) !== JSON.stringify((await savedWording(c)) || WORDING_START)) custom = w
  } else {
    words = await wordingOf(c, offerOf(m))
    const own = offerOf(m)
    if (own && own.wording) custom = words
  }
  // Admin, Delhi booths names the booth; the enquiry desk names a size and the booth is picked.
  let candidates: any[] = []
  if (b.code) {
    const one = await boothRow(c, String(b.code))
    if (one) candidates = [one]
  } else if (b.size) {
    const k = kindOf(b.size)
    if (!k) return c.json({ error: 'Choose a booth size.' }, 400)
    candidates = boothsToOffer(await floorNow(c), String(b.size), r, m).slice(0, 4)
    if (!candidates.length) return c.json({ error: 'Every ' + k.name + ' on the Delhi floor is sold or held for another company. Choose another size, or let a hold go in Admin, Delhi booths.' }, 409)
  }
  if (!candidates.length) return c.json({ error: 'Choose a booth from the Delhi floor.' }, 400)
  let booth: any = null, held: { id: number } | { error: string } = { error: '' }, inr = 0, list = 0
  for (const one of candidates) {
    list = listAt(one, r)
    const p = priceOf(list)
    if (typeof p === 'string') return c.json({ error: p }, 400)
    inr = p
    held = await holdFor(c, r, one, inr)
    if (!('error' in held)) { booth = one; break }
  }
  if (!booth || 'error' in held) return c.json({ error: ('error' in held && held.error) || 'That booth could not be held.' }, 409)
  // Approving a new size lets the old hold go, so one company never holds two booths.
  const before = offerOf(m)
  if (before && before.alloc_id && Number(before.alloc_id) !== Number(held.id)) await releaseHold(c, before.alloc_id)
  const until = holdUntil()
  const offer = { code: booth.code, name: booth.name, type_key: booth.type_key, inr, list_inr: list, alloc_id: held.id, until, at: new Date().toISOString().slice(0, 19).replace('T', ' '), by: h.adminActor(c), ...(custom ? { wording: custom } : {}) }
  await setMeta(c, id, { booth_offer: offer })
  if (['new', 'responded'].includes(String(r.status))) await c.env.DB.prepare("UPDATE inquiries SET status = 'in_progress' WHERE id = ?").bind(id).run()
  const link = await delhiBoothPayLink(c, id, until)
  let emailed = false, emailError = ''
  const mailMeta: any = {}
  if (b.send !== false) {
    const sent: any = await sendApproval(c, r, booth, offer, link, until, words)
    Object.assign(mailMeta, { subject: sent?.subject, tid: sent?.tid, e: sent?.e, via: sent?.via === 'outlook' ? 'outlook' : undefined })
    emailed = !!sent?.ok
    emailError = sent?.ok ? '' : String(sent?.error || 'The email did not go.')
    if (emailed) await setMeta(c, id, { booth_link_sent_at: new Date().toISOString().slice(0, 19).replace('T', ' ') })
  }
  await h.audit(c, 'delhi.booth.approve', 'inquiry', id, { code: booth.code, size: booth.type_key, inr, list_inr: list, alloc_id: held.id, until, emailed, email_error: emailError || undefined, from: b.code ? 'delhi-booths' : 'inquiries', own_words: custom ? true : undefined,
    to: r.email, subject: mailMeta.subject || undefined, tid: mailMeta.tid || undefined, via: mailMeta.via, e: mailMeta.e || undefined })
  return c.json({ ok: true, link, emailed, email_error: emailError, email: r.email, code: booth.code, name: boothName(booth), inr, list_inr: list, until, until_words: dayWords(until) })
})

// The price the team typed, or the list price: at least Rs 1,000 and never above the list.
function priceFrom(typed: any, list: number): number | string {
  const inr = typed === undefined || typed === null || typed === '' ? list : Math.round(Number(String(typed).replace(/[^\d.]/g, '')))
  if (!Number.isFinite(inr) || inr < 1000) return 'The price must be at least Rs 1,000.'
  if (list && inr > list) return 'The price cannot be more than the booth\'s list price, Rs ' + list.toLocaleString('en-IN') + '.'
  return inr
}

// The approval email as it would go, for the desk's "See the email": the booth that would be held,
// the price and the words given. Nothing is held and nothing is sent.
app.post('/api/admin/delhi-booths/:id/preview', async (c) => {
  c.header('Cache-Control', 'no-store')
  const id = Number(c.req.param('id'))
  const r = await application(c, id)
  if (!r) return c.json({ error: 'That is not a Delhi booth application.' }, 404)
  const m = parseMeta(r.metadata)
  const b = await c.req.json().catch(() => ({})) as any
  const o = offerOf(m)
  let words: Wording
  if (b.wording !== undefined && b.wording !== null) {
    const w = cleanWording(b.wording)
    if ('error' in w) return c.json({ error: w.error }, 400)
    words = w
  } else words = await wordingOf(c, o)
  const k = kindOf(b.size)
  if (!k) return c.json({ error: 'Choose the booth size first.' }, 400)
  const booth = boothsToOffer(await floorNow(c), String(b.size), r, m)[0]
  if (!booth) return c.json({ error: 'Every ' + k.name + ' on the Delhi floor is sold or held for another company. Choose another size.' }, 409)
  const list = listAt(booth, r)
  const inr = priceFrom(b.inr, list)
  if (typeof inr === 'string') return c.json({ error: inr }, 400)
  const link = o && o.code === booth.code ? await delhiBoothPayLink(c, id, o.until || '') : (await origin(c)) + '/delhi-booth/pay?t=preview'
  const mm = await approvalEmail(c, r, booth, { inr, list_inr: list }, link, holdUntil(), words)
  return c.json({ ok: true, subject: mm.subject, html: mm.html, to: r.email })
})

// The team's own wording for every approval email. The starter words saved = nothing saved.
app.post('/api/admin/delhi-booths/email-wording', async (c) => {
  const b = await c.req.json().catch(() => ({})) as any
  const w = cleanWording(b.wording)
  if ('error' in w) return c.json({ error: w.error }, 400)
  if (JSON.stringify(w) === JSON.stringify(WORDING_START)) {
    await c.env.DB.prepare("DELETE FROM app_settings WHERE key = ?").bind(WORDING_KEY).run()
    await h.audit(c, 'delhi.booth.email_wording', 'setting', 0, { starter: true })
    return c.json({ ok: true, wording: WORDING_START, saved: false })
  }
  await c.env.DB.prepare(
    "INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP"
  ).bind(WORDING_KEY, JSON.stringify(w)).run()
  await h.audit(c, 'delhi.booth.email_wording', 'setting', 0, { subject: w.subject })
  return c.json({ ok: true, wording: w, saved: true })
})

// One application for the enquiry desk's Delhi booth card (public/js/admin-inquiries.js): the size
// asked for, every size with its list price and how many are free, and the approval so far.
app.get('/api/admin/delhi-booths/:id/offer', async (c) => {
  c.header('Cache-Control', 'no-store')
  const id = Number(c.req.param('id'))
  const r = await application(c, id)
  if (!r) return c.json({ error: 'That is not a Delhi booth application.' }, 404)
  const m = parseMeta(r.metadata)
  const o = offerOf(m)
  const rows = await floorNow(c)
  const cur = o && o.alloc_id ? rows.find((b) => Number(b.alloc_id) === Number(o.alloc_id)) : null
  const state = stateOf(r, m, o, cur ? { status: cur.alloc_status, hold_expires_at: cur.hold_expires_at } : null)
  const sizes = Object.entries(KINDS).map(([key, k]) => {
    const all = rows.filter((b) => b.type_key === key)
    const free = boothsToOffer(rows, key, r, m)
    const first = free[0] || all[0]
    const shape = first ? boothShape(first.code) : null
    return { size: key, name: k.name, price: first ? listAt(first, r) : 0, free: free.length, dims: shape ? m1(shape.width) + ' × ' + m1(shape.depth) + ' m' : '',
      passes: k.passes, talk: k.talk }
  }).filter((x) => x.price > 0).sort((a, b) => a.price - b.price)
  const until = cur && cur.hold_expires_at ? String(cur.hold_expires_at).slice(0, 10) : (o && o.until) || ''
  return c.json({
    id, ref: refOf(id), state, state_words: STATE_WORDS[state], company: r.organization || '', name: r.name || '', email: r.email || '',
    wanted: m.booth_type || '', wanted_size: wantedKey(m.booth_type), stand_wanted: m.preferred_stand || '',
    sizes, hold_days: HOLD_DAYS, gst_rate: h.consts().PASS_GST_RATE, pay_by: holdUntil(), pay_by_words: dayWords(holdUntil()),
    offer: o ? { code: o.code, size: o.type_key, name: kindOf(o.type_key)?.name || o.name, inr: o.inr, list_inr: o.list_inr, at: o.at, by: o.by,
      until, until_words: until ? dayWords(until) : '', sent_at: m.booth_link_sent_at || '' } : null,
    pay_page: m.booth_link_n ? { first: m.booth_link_first || '', last: m.booth_link_last || '', n: Number(m.booth_link_n) || 0 } : null,
    paying: !!m.booth_order,
    // WhatsApp (15 Dec 2026): from our number once Meta approves the message, or from the team's own phone now.
    wa: await whatsappBoothState(c, id),
    wa_number: (() => { const w = whatsappNumber(m.booth_wa_number || r.phone); return w ? shownNumber(w) : String(r.phone || '') })(),
    wa_text: state === 'approved' && o ? waOwnText(waOf(r, o, until, await delhiBoothPayLink(c, id, until))) : '',
    link: state === 'approved' ? await delhiBoothPayLink(c, id, until) : '',
    paid_at: m.booth_paid_at || null, paid_paise: m.booth_paid_paise || null,
    // Paying by bank transfer (16 Dec 2026): how it was paid, our saved details, the email of them, the longest hold.
    paid_via: m.booth_paid_at ? (m.booth_paid_via || 'ccavenue') : null, bank_paid: m.booth_bank ? (typeof m.booth_bank === 'string' ? parseMeta(m.booth_bank) : m.booth_bank) : null,
    bank: await savedBank(c), bank_sent_at: m.booth_bank_sent_at || '', today: todayIst(), hold_max: addDays(todayIst(), HOLD_MAX_DAYS),
    total_inr: o ? amountsOf(Number(o.inr)).total / 100 : 0,
    // the email's words: the ones this application's email will use, the starter, and whether the team saved its own
    wording: await wordingOf(c, o), wording_start: WORDING_START, wording_saved: !!(await savedWording(c)), wording_own: !!(o && o.wording),
    wording_fields: WORDING_FIELDS,
  })
})

// ---------- The approval on WhatsApp (the organiser, 15 Dec 2026: "build option so approval can be sent with
// whatsapp as well"). Two ways from the booth card: from our WhatsApp number (the Meta-approved message
// bhai_booth_approved_v1 in routes/whatsapp.ts, with a Pay button; delivered, read and tapped come back),
// or from the team's own WhatsApp (wa.me with the words and the link filled in). The size, never the number.
const waOf = (r: any, o: any, until: string, link: string): BoothWa => ({
  name: String(r.name || ''), company: String(r.organization || r.name || ''), booth: kindOf(o.type_key)?.name || String(o.name || 'booth'),
  total: '₹' + h.rupees(amountsOf(Number(o.inr)).total), payBy: dayWords(until), ref: refOf(r.id), link,
})
const waOwnText = (w: BoothWa) =>
  'Hello ' + (titledName(w.name) || w.name || w.company) + ',\n\n' + w.company + ' is approved to exhibit at Bharat AI Innovation Delhi 2027 with a ' + w.booth + '. The price is ' + w.total + ' including GST.\n\n' +
  'Please pay by ' + w.payBy + ' to keep it. After that day the link stops working and the booth goes back on sale.\n\n' +
  'Pay by card, UPI or net banking here:\n' + w.link + '\n\nYour reference is ' + w.ref + '.\n\nWarm regards,\nTeam Bharat AI Innovation'

app.post('/api/admin/delhi-booths/:id/whatsapp', async (c) => {
  const id = Number(c.req.param('id'))
  const r = await application(c, id)
  if (!r) return c.json({ error: 'That is not a Delhi booth application.' }, 404)
  const m = parseMeta(r.metadata)
  const o = offerOf(m)
  if (m.booth_paid_at) return c.json({ error: 'This booth is paid for already.' }, 409)
  const cur = o && o.alloc_id ? (await floorNow(c)).find((b) => Number(b.alloc_id) === Number(o.alloc_id)) : null
  if (!o || stateOf(r, m, o, cur ? { status: cur.alloc_status, hold_expires_at: cur.hold_expires_at } : null) !== 'approved')
    return c.json({ error: 'Approve a booth first. The message carries the payment link, which works only while the booth is held.' }, 409)
  const until = cur && cur.hold_expires_at ? String(cur.hold_expires_at).slice(0, 10) : String(o.until || '')
  const b = await c.req.json().catch(() => ({})) as any
  const typed = String(b.number ?? '').trim() || m.booth_wa_number || r.phone
  const res = await whatsappBoothApproval(c, id, typed, waOf(r, o, until, await delhiBoothPayLink(c, id, until)), h.adminActor(c))
  await h.audit(c, res.ok ? 'delhi.booth.whatsapp' : 'delhi.booth.whatsapp-failed', 'inquiry', id, res.ok ? { number: res.number, wa_id: res.id } : { number: String(typed || '').slice(0, 24), why: res.why, error: res.error })
  if (!res.ok) return c.json({ error: res.error, why: res.why }, res.why === 'meta' ? 502 : 409)
  await setMeta(c, id, { booth_wa_number: whatsappNumber(typed), booth_wa_sent_at: new Date().toISOString().slice(0, 19).replace('T', ' ') })
  return c.json({ ok: true, number: res.number, wa: await whatsappBoothState(c, id) })
})

// The approval email (the organiser, 14 Dec 2026): the booth approved, its size, its price with
// GST, the date to pay by and the link to pay. One email; nobody sends a second link by hand.
// ---------- The approval email's words, which the team can change in Admin (the organiser, 15 Dec 2026:
// "can u gove option to edit the email replies if needed rther that teling you alyeas to edit").
// Three parts are words: the subject, the opening above the booth details and the closing under the
// pay button. What carries the deal is added by the app whatever the words say: the greeting, the
// booth, its size, what it includes, the price with GST, the pay-by date, the reference, the sample
// picture, the pay button with its link and the bank transfer line. So no edit can lose the link,
// the price or the date. The team's own default lives in app_settings 'delhi_booth_email' (Inquiries
// desk, the Delhi booth card, "Use this wording for every approval"); words changed for one company
// only ride on its offer (offer.wording), so "Email it again" sends the same words.
type Wording = { subject: string; opening: string; closing: string; signoff: string }
const WORDING_KEY = 'delhi_booth_email'
const WORDING_FIELDS = ['first_name', 'company', 'booth', 'total', 'pay_by', 'ref']
const WORDING_START: Wording = {
  subject: 'Approved: your {booth} at ' + EVENT_NAME + ', pay by {pay_by}',
  opening: 'Thank you for applying to exhibit at ' + EVENT_NAME + '. We are glad to confirm that {company} is approved to exhibit, with the booth below. We are holding it for you until {pay_by}.',
  closing: 'Please pay by {pay_by}. Until then the booth is kept for you alone. After that date this link stops working and the booth goes back on sale. If you need a few more days, reply to this email before {pay_by}.\n\n' +
    'You can pay by card, UPI or net banking. The booth is yours once it is paid, and you then get your receipt and your booth page: its size, and where to send your logo and artwork.',
  // the organiser, 15 Dec 2026: "shoudlw not put team bhrata ia innovation in signature"
  signoff: 'Warm regards,\nTeam Bharat AI Innovation',
}
const fieldKey = (f: string) => { const k = f.trim().toLowerCase(); return k === 'organisation' || k === 'organization' ? 'company' : k }
function cleanWording(v: any): Wording | { error: string } {
  if (!v || typeof v !== 'object') return { error: 'The email wording is missing.' }
  const one = (x: any) => String(x ?? '').replace(/\r\n?/g, '\n').trim()
  // Words saved before the sign-off existed (and a desk page opened before it) bring none: they get the starter one.
  const w: Wording = { subject: one(v.subject).replace(/\s*\n\s*/g, ' '), opening: one(v.opening), closing: one(v.closing),
    signoff: v.signoff === undefined || v.signoff === null ? WORDING_START.signoff : one(v.signoff) }
  if (w.subject.length < 3) return { error: 'Write a subject for the email.' }
  if (w.subject.length > 200) return { error: 'Keep the subject under 200 characters.' }
  if (!w.opening && !w.closing) return { error: 'Write the opening words or the closing words.' }
  if (w.signoff.length > 300) return { error: 'Keep the sign-off under 300 characters.' }
  const parts: [string, string][] = [['subject', w.subject], ['opening words', w.opening], ['closing words', w.closing], ['sign-off', w.signoff]]
  for (const [part, t] of parts) {
    if (t.length > 3000) return { error: 'Keep the ' + part + ' under 3,000 characters.' }
    const bad = [...t.matchAll(/\{([^{}]*)\}/g)].map((x) => x[1]).find((f) => !WORDING_FIELDS.includes(fieldKey(f)))
    if (bad !== undefined) return { error: '{' + bad + '} in the ' + part + ' is not one of the fields. Use ' + WORDING_FIELDS.map((f) => '{' + f + '}').join(', ') + '.' }
  }
  return w
}
async function savedWording(c: any): Promise<Wording | null> {
  const w = cleanWording(parseMeta(await h.settingValue(c, WORDING_KEY).catch(() => '')))
  return 'error' in w ? null : w
}
// The words this application's email uses when the request brings none: its own, the team's, the starter.
async function wordingOf(c: any, o: any): Promise<Wording> {
  const own = o && o.wording ? cleanWording(o.wording) : null
  return own && !('error' in own) ? own : (await savedWording(c)) || WORDING_START
}
// {field} becomes its value: plain for the subject, escaped and bold (except the name and the
// reference) for the body. A blank line starts a new paragraph.
const BOLD = new Set(['company', 'booth', 'total', 'pay_by'])
function fillWords(t: string, vals: Record<string, string>, html: boolean): string {
  return (html ? esc(t) : t).replace(/\{([^{}]*)\}/g, (all, f) => {
    const k = fieldKey(f), v = vals[k]
    return v === undefined ? all : html && BOLD.has(k) ? '<strong>' + v + '</strong>' : v
  })
}
const paras = (t: string) => t.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean).map((x) => P(x.replace(/\n/g, '<br>'))).join('')
const paisePlain = (pz: number) => '\u20b9' + (pz % 100 === 0 ? (pz / 100).toLocaleString('en-IN') : h.rupees(pz))

async function approvalEmail(c: any, r: any, booth: any, offer: any, link: string, untilDay: string, words: Wording): Promise<{ subject: string; html: string }> {
  const s = boothShape(booth.code)
  const k = kindOf(booth.type_key)
  const a = amountsOf(offer.inr)
  const payBy = dayWords(untilDay || holdUntil())
  const site = await origin(c)
  const name = boothName(booth)
  const wanted = String(parseMeta(r.metadata).booth_type || '')
  const asked = kindOf(wantedKey(wanted))
  const changed = !asked ? P(`You had not chosen a booth size yet, so we have approved a <strong>${esc(name)}</strong> for you.`)
    : asked.name !== name ? P(`You applied for a ${esc(asked.name)}. We have approved a <strong>${esc(name)}</strong> for you.`) : ''
  const off = offer.list_inr && offer.inr < offer.list_inr ? ' <span style="font-weight:normal;color:#777;">(list price ' + inrWords(offer.list_inr) + ')</span>' : ''
  const plain: Record<string, string> = { first_name: titledName(r.name) || 'there', company: String(r.organization || 'your company'), booth: name, total: paisePlain(a.total), pay_by: payBy, ref: refOf(r.id) }
  const safe: Record<string, string> = {}
  for (const [key, v] of Object.entries(plain)) safe[key] = esc(v)
  safe.total = paiseWords(a.total)
  const html = mail('Your booth application is approved',
    `<p style="margin:0 0 10px;font-size:15px;color:#1E2140;">Hello ${esc(titledName(r.name) || 'there')},</p>` +
    paras(fillWords(words.opening, safe, true)) +
    changed +
    ROWS([
      ['Booth approved', esc(name)],
      ['Size', s ? sizeWords(s) : esc(booth.dim || '')],
      ['Where', 'Bharat Mandapam, New Delhi. ' + PLACE_WORDS],
      ...(k ? [['Includes', k.passes + ' exhibitor pass' + (k.passes === 1 ? '' : 'es') + ' and a ' + k.talk + '-minute ' + esc(k.talkName)] as [string, string]] : []),
      ['Price', inrWords(offer.inr) + off + ' + GST (' + h.consts().PASS_GST_RATE + '%) = <strong>' + paiseWords(a.total) + '</strong>'],
      ['Pay by', '<span style="color:#B54800;">' + esc(payBy) + '</span>'],
      ['Reference', refOf(r.id)],
    ]) +
    sampleFigure(booth.type_key, site) +
    BTN(link, 'Pay ' + paiseWords(a.total) + ' for your booth') +
    paras(fillWords(words.closing, safe, true)) +
    paras(fillWords(words.signoff, safe, true)) +
    `<p style="margin:0;font-size:12.5px;line-height:1.6;color:#777;"><a href="${esc(site + '/delhi-floor')}" style="color:#C84F00;font-weight:bold;">Walk the hall in 3D</a> to see the booth sizes. For a bank transfer or a proforma invoice, reply to this email and quote ${refOf(r.id)}.</p>`)
  return { subject: fillWords(words.subject, plain, false), html }
}
async function sendApproval(c: any, r: any, booth: any, offer: any, link: string, untilDay: string, words: Wording) {
  const m = await approvalEmail(c, r, booth, offer, link, untilDay, words)
  // The open mark (routes/inquiry-mail.ts): the desk then says whether it was delivered and opened.
  const px = await withInquiryPixel(c, Number(r.id), m.html)
  const sent = await h.sendEmail(c, String(r.email), m.subject, px.html, { unsubscribe: false }).catch((e: any) => ({ ok: false, error: e?.message }))
  return { ...(sent || {}), e: px.e, subject: m.subject }
}

// Let the booth go back on the market (an approval not taken up). Never a paid one.
app.post('/api/admin/delhi-booths/:id/release', async (c) => {
  const id = Number(c.req.param('id'))
  const r = await application(c, id)
  if (!r) return c.json({ error: 'That is not a Delhi booth application.' }, 404)
  const m = parseMeta(r.metadata)
  if (m.booth_paid_at) return c.json({ error: 'This booth is paid for. Refunds and changes are made by hand in Admin, Booths.' }, 409)
  const o = offerOf(m)
  const decline = !!(await c.req.json().catch(() => ({})) as any).decline
  if (o && o.alloc_id) await releaseHold(c, o.alloc_id)
  await setMeta(c, id, { booth_offer: null, booth_released_at: new Date().toISOString().slice(0, 19).replace('T', ' ') })
  if (decline) await c.env.DB.prepare("UPDATE inquiries SET status = 'lost' WHERE id = ?").bind(id).run()
  await h.audit(c, decline ? 'delhi.booth.decline' : 'delhi.booth.release', 'inquiry', id, { code: o?.code || null })
  return c.json({ ok: true })
})

// ---------- Paying by bank transfer (the organiser, 16 Dec 2026: "what if some wats to bank tansfer the money
// instead of ccavenue payment gateway" ... "yes build it"). CCAvenue stays the only gateway; a transfer
// into our own account is not a gateway. From the Delhi booth card the team can:
//  - keep our bank details (app_settings BANK_KEY), checked here, every change audited;
//  - email them to one buyer who asked, with the amount, the reference to quote and the pay-by day;
//  - hold the booth longer while the transfer is on its way (up to HOLD_MAX_DAYS from today);
//  - record the transfer when it shows in the bank: the booth is confirmed, the buyer gets the
//    same confirmation, receipt and booth page as a card payer (settleDelhiBoothOrder with BankPaid).
// TDS: Indian companies keep back 2% (or 10%) for the government and send a Form 16A, so received
// plus TDS must cover the total. The amounts are the team's, typed from the bank statement.
const BANK_KEY = 'delhi_booth_bank'
const HOLD_MAX_DAYS = 30
type Bank = { account_name: string; bank: string; account_no: string; ifsc: string; branch: string }
function cleanBank(v: any): Bank | { error: string } {
  const b: Bank = {
    account_name: text(v?.account_name, 120), bank: text(v?.bank, 80),
    account_no: String(v?.account_no ?? '').replace(/[\s-]/g, ''), ifsc: String(v?.ifsc ?? '').replace(/\s/g, '').toUpperCase(), branch: text(v?.branch, 120),
  }
  if (b.account_name.length < 3) return { error: 'Type the account name, as the bank has it.' }
  if (b.bank.length < 3) return { error: 'Type the name of the bank.' }
  if (!/^\d{6,20}$/.test(b.account_no)) return { error: 'The account number must be 6 to 20 digits.' }
  if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(b.ifsc)) return { error: 'The IFSC must be 11 letters and digits, like HDFC0001234 (the fifth is a zero).' }
  return b
}
async function savedBank(c: any): Promise<Bank | null> {
  const b = cleanBank(parseMeta(await h.settingValue(c, BANK_KEY).catch(() => '')))
  return 'error' in b ? null : b
}
const todayIst = () => new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10)
const addDays = (day: string, n: number) => new Date(Date.parse(day + 'T12:00:00Z') + n * 86400000).toISOString().slice(0, 10)

app.get('/api/admin/delhi-booths/bank-details', async (c) => {
  c.header('Cache-Control', 'no-store')
  return c.json({ bank: await savedBank(c) })
})
app.post('/api/admin/delhi-booths/bank-details', async (c) => {
  const b = cleanBank(await c.req.json().catch(() => ({})))
  if ('error' in b) return c.json({ error: b.error }, 400)
  const before = await savedBank(c)
  await c.env.DB.prepare(
    "INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP"
  ).bind(BANK_KEY, JSON.stringify(b)).run()
  // The account number is money's address: who changed it, from what to what, is kept.
  await h.audit(c, 'delhi.booth.bank_details', 'setting', 0, { bank: b.bank, ifsc: b.ifsc, account_end: b.account_no.slice(-4), before_end: before ? before.account_no.slice(-4) : null, before_ifsc: before ? before.ifsc : null })
  return c.json({ ok: true, bank: b })
})

async function bankEmail(c: any, r: any, o: any, booth: any, bank: Bank, until: string): Promise<{ subject: string; html: string }> {
  const a = amountsOf(o.inr)
  const words = await wordingOf(c, o)
  const safe: Record<string, string> = { first_name: esc(titledName(r.name) || 'there'), company: esc(String(r.organization || 'your company')), booth: esc(boothName(booth)), total: paiseWords(a.total), pay_by: esc(dayWords(until)), ref: refOf(r.id) }
  const html = mail('Paying by bank transfer',
    `<p style="margin:0 0 10px;font-size:15px;color:#1E2140;">Hello ${safe.first_name},</p>` +
    P(`Here are our bank details for your <strong>${esc(boothName(booth))}</strong> at ${EVENT_NAME}.`) +
    ROWS([
      ['Amount to transfer', paiseWords(a.total) + ' <span style="font-weight:normal;color:#666;">(' + inrWords(o.inr) + ' + ' + h.consts().PASS_GST_RATE + '% GST)</span>'],
      ['Quote this reference', refOf(r.id)],
      ['Account name', esc(bank.account_name)],
      ['Bank', esc(bank.bank)],
      ['Account number', esc(bank.account_no)],
      ['IFSC', esc(bank.ifsc)],
      ...(bank.branch ? [['Branch', esc(bank.branch)] as [string, string]] : []),
      ['Transfer by', '<span style="color:#B54800;">' + esc(dayWords(until)) + '</span>'],
    ]) +
    P(`Please put <strong>${refOf(r.id)}</strong> in the transfer's remarks, so we can match it to your booth. Your booth is held for you until ${esc(dayWords(until))}. If you need a few more days, reply to this email and we will hold it longer.`) +
    P('If your company deducts TDS, transfer the rest and send us the TDS certificate (Form 16A) when it is ready.') +
    P('Once the money shows in our account, we email you the confirmation, the receipt and the link to your booth page. Need a proforma invoice first? Reply to this email.') +
    paras(fillWords(words.signoff, safe, true)))
  return { subject: 'Bank details for your booth at ' + EVENT_NAME + ' (' + refOf(r.id) + ')', html }
}
// The approval as it stands: the application, its offer, the booth and its hold. Null with the reason.
async function approved(c: any, id: number): Promise<{ r: any; m: any; o: any; booth: any; until: string } | { error: string; status: number }> {
  const r = await application(c, id)
  if (!r) return { error: 'That is not a Delhi booth application.', status: 404 }
  const m = parseMeta(r.metadata)
  if (m.booth_paid_at) return { error: 'This booth is paid for already.', status: 409 }
  const o = offerOf(m)
  if (!o) return { error: 'Approve a booth size first. The bank details and the payment belong to an approved booth.', status: 409 }
  const booth = await boothRow(c, o.code)
  if (!booth) return { error: 'The approved booth is not on the Delhi floor any more. Approve a size again.', status: 409 }
  return { r, m, o, booth, until: String(o.until || '') }
}

app.post('/api/admin/delhi-booths/:id/bank-details-email', async (c) => {
  const id = Number(c.req.param('id'))
  const x = await approved(c, id)
  if ('error' in x) return c.json({ error: x.error }, x.status as any)
  const bank = await savedBank(c)
  if (!bank) return c.json({ error: 'Add our bank details first (Our bank details, on this card).' }, 409)
  if (!String(x.r.email || '').includes('@')) return c.json({ error: 'This application has no email address.' }, 400)
  const b = await c.req.json().catch(() => ({})) as any
  const until = x.until && x.until >= todayIst() ? x.until : todayIst()
  const m = await bankEmail(c, x.r, x.o, x.booth, bank, until)
  if (b.preview) return c.json({ ok: true, preview: true, subject: m.subject, html: m.html, to: x.r.email })
  const px = await withInquiryPixel(c, id, m.html)
  const sent: any = await h.sendEmail(c, String(x.r.email), m.subject, px.html, { unsubscribe: false }).catch((e: any) => ({ ok: false, error: e?.message }))
  if (!sent?.ok) {
    await h.audit(c, 'delhi.booth.bank_email-failed', 'inquiry', id, { to: x.r.email, error: String(sent?.error || '').slice(0, 200) })
    return c.json({ error: 'The email did not go: ' + String(sent?.error || 'try again in a minute.') }, 502)
  }
  await setMeta(c, id, { booth_bank_sent_at: new Date().toISOString().slice(0, 19).replace('T', ' ') })
  await h.audit(c, 'delhi.booth.bank_email', 'inquiry', id, { to: x.r.email, subject: m.subject, e: px.e, via: sent?.via === 'outlook' ? 'outlook' : undefined, account_end: bank.account_no.slice(-4) })
  return c.json({ ok: true, email: x.r.email })
})

// Hold the booth longer while a transfer is on its way. The emailed payment link keeps its own end
// day; "Copy the payment link" on the card gives one that lasts to the new day.
app.post('/api/admin/delhi-booths/:id/hold', async (c) => {
  const id = Number(c.req.param('id'))
  const x = await approved(c, id)
  if ('error' in x) return c.json({ error: x.error }, x.status as any)
  const b = await c.req.json().catch(() => ({})) as any
  const until = String(b.until || '')
  const today = todayIst()
  if (!/^\d{4}-\d{2}-\d{2}$/.test(until) || until < today) return c.json({ error: 'Choose a day from today on.' }, 400)
  if (until > addDays(today, HOLD_MAX_DAYS)) return c.json({ error: 'A booth can be held for ' + HOLD_MAX_DAYS + ' days at most from today, to ' + dayWords(addDays(today, HOLD_MAX_DAYS)) + '.' }, 400)
  const held = await holdFor(c, x.r, x.booth, Number(x.o.inr))
  if ('error' in held) return c.json({ error: held.error.replace('Choose another booth.', 'Approve another size instead.') }, 409)
  if (await h.lifecycle(c)) await c.env.DB.prepare('UPDATE booth_allocations SET hold_expires_at = ? WHERE id = ?').bind(until, held.id).run()
  await setMeta(c, id, { booth_offer: { ...x.o, alloc_id: held.id, until } })
  await h.audit(c, 'delhi.booth.hold', 'inquiry', id, { code: x.o.code, from: x.until || null, until })
  return c.json({ ok: true, until, until_words: dayWords(until) })
})

// Record a transfer that has arrived. Received + TDS must cover the total (Rs 10 of bank rounding
// allowed); TDS at most 10% of the price before GST. Then the same path as a card payment.
app.post('/api/admin/delhi-booths/:id/bank-transfer', async (c) => {
  const id = Number(c.req.param('id'))
  const x = await approved(c, id)
  if ('error' in x) return c.json({ error: x.error }, x.status as any)
  const b = await c.req.json().catch(() => ({})) as any
  const num = (v: any) => { const t = String(v ?? '').replace(/[,\s₹]/g, ''); return t === '' ? 0 : /^\d+(\.\d{1,2})?$/.test(t) ? Number(t) : NaN }
  const received = num(b.received_inr), tds = num(b.tds_inr)
  const utr = text(b.utr, 40).toUpperCase().replace(/\s/g, '')
  const paidOn = String(b.paid_on || '')
  const a = amountsOf(Number(x.o.inr))
  const total = a.total / 100
  if (!(received > 0)) return c.json({ error: 'Type the amount that arrived in the bank, in rupees.', field: 'received' }, 400)
  if (!(tds >= 0)) return c.json({ error: 'TDS must be a number of rupees, or empty.', field: 'tds' }, 400)
  if (tds > Math.ceil(Number(x.o.inr) * 0.1)) return c.json({ error: 'TDS is at most 10% of the price before GST: ' + inrWords(Math.ceil(Number(x.o.inr) * 0.1)).replace('&#8377;', '₹') + '.', field: 'tds' }, 400)
  if (!/^[A-Z0-9/-]{6,40}$/.test(utr)) return c.json({ error: 'Type the bank reference (UTR) from the statement: 6 or more letters and digits.', field: 'utr' }, 400)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(paidOn) || paidOn > todayIst() || paidOn < addDays(todayIst(), -60)) return c.json({ error: 'Choose the day the money arrived: today or in the last 60 days.', field: 'paid_on' }, 400)
  const short = Math.round((total - received - tds) * 100) / 100
  if (short > 10) return c.json({ error: 'That is ₹' + short.toLocaleString('en-IN') + ' short of the ₹' + total.toLocaleString('en-IN') + ' due (received + TDS). Record it when the rest arrives, or check the amounts.', field: 'received' }, 400)
  const dup = await c.env.DB.prepare("SELECT order_id FROM payment_orders WHERE gateway = 'bank' AND tracking_id = ? LIMIT 1").bind(utr).first().catch(() => null) as any
  if (dup) return c.json({ error: 'This bank reference is already recorded (' + dup.order_id + '). Check the UTR.', field: 'utr' }, 409)

  // The booth must still be theirs: held for them, or free again after the hold ran out.
  const held = await holdFor(c, x.r, x.booth, Number(x.o.inr))
  if ('error' in held) return c.json({ error: held.error.replace('Choose another booth.', 'The money is in: approve another size for them, then record it.') }, 409)
  if (Number(held.id) !== Number(x.o.alloc_id)) await setMeta(c, id, { booth_offer: { ...x.o, alloc_id: held.id } })
  const att = await contactAttendee(c, x.r)
  if (!att || att === 'failed') return c.json({ error: 'Their record could not be made. Nothing was recorded. Try again.' }, 500)
  // The GST details for the receipt and invoice: the ones typed here, else what they gave before.
  if (b.legal_name || b.gstin || b.address) {
    const billed = h.cleanBilling({ legal_name: b.legal_name || x.r.organization, gstin: b.gstin, address: b.address })
    if ('error' in billed) return c.json({ error: billed.error, field: 'billing' }, 400)
    if (billed.billing) await h.saveBilling(c, att.id, billed.billing)
  } else if (!(await h.savedBilling(c, att.id).catch(() => null)) && x.r.organization) {
    await h.saveBilling(c, att.id, { legal_name: text(x.r.organization, 160), gstin: '', address: '' })
  }
  const orderId = ('BANK' + att.id + '-' + Date.now().toString(36)).toUpperCase()
  await c.env.DB.prepare(
    `INSERT INTO payment_orders (order_id, attendee_id, event_id, gateway, pass_type, previous_badge, base_paise, gst_paise, amount_paise, status, tracking_id, bank_ref_no, payment_mode, gateway_status, status_message, gateway_amount, responded_at, paid_at)
     VALUES (?, ?, ?, 'bank', ?, ?, ?, ?, ?, 'paid', ?, ?, 'Bank transfer', 'Recorded', ?, ?, datetime('now'), ?)`
  ).bind(orderId, att.id, DELHI_BOOTH_EVENT, 'Booth: ' + boothName(x.booth), att.badge_type || '', a.base, a.gst, a.total, utr, utr,
    'Recorded by ' + h.adminActor(c) + (tds ? '; TDS Rs ' + tds : ''), String(received), paidOn + ' 12:00:00').run()
  await setMeta(c, id, { booth_order: orderId, booth_order_code: x.booth.code })
  const order = await c.env.DB.prepare('SELECT * FROM payment_orders WHERE order_id = ?').bind(orderId).first()
  await h.audit(c, 'delhi.booth.bank_paid', 'inquiry', id, { order_id: orderId, utr, received_inr: received, tds_inr: tds, paid_on: paidOn, total_inr: total })
  await settleDelhiBoothOrder(c, order, utr, 'Bank transfer', { received_inr: received, tds_inr: tds, utr, paid_on: paidOn })
  return c.json({ ok: true, order_id: orderId, email: x.r.email })
})

// ---------- How the 3D floor is used (9 Dec 2026, migration 0074_floor_use.sql)
// The floor (scripts/delhi-floor/src/main.js, "how the floor is used") sends small batches of
// counts: { open: 1, phone: 1, booth: 2, booth_pod: 1 }. Only these keys, at most 50 each per
// batch, added to today's total (India date). Nothing about the person is kept. Shown only in
// Admin -> Delhi booths. Until the table exists the route answers 204 and keeps nothing.
const FLOOR_USE_KEYS = new Set([
  'open', 'no3d', 'lite', 'phone', 'desktop', 'evening',
  'from_app', 'from_exhibition', 'from_site', 'from_outside',
  'mode_tour', 'mode_explore', 'mode_walk', 'mode_plan', 'tour_end',
  'booth', 'booth_pod', 'booth_sbo', 'booth_exp', 'booth_inn', 'booth_ent', 'booth_acc', 'booth_flag', 'booth_mega',
  'apply', 'apply_page', 'find', 'find_miss', 'chip', 'copy', 'list', 'list_booth', 'music',
  // The website's own buttons (24 Dec 2026, public/js/site-use.js): the same table, the same rules.
  'site_pg_register', 'site_pg_exhibit', 'site_pass', 'site_booth', 'site_floor', 'site_speak', 'site_partner',
  'site_buyer', 'site_contact', 'site_phone', 'site_email', 'site_whatsapp',
])
const FLOOR_ORIGIN = /^https:\/\/(www\.)?bharataiinnovation\.com$|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/
const istDay = (ms = Date.now()) => new Date(ms + 5.5 * 3600e3).toISOString().slice(0, 10)

app.post('/api/floor3d/use', async (c) => {
  const done = () => c.body(null, 204)
  if (!FLOOR_ORIGIN.test(c.req.header('origin') || '')) return done()
  const raw = await c.req.text().catch(() => '')
  if (!raw || raw.length > 2000) return done()
  let got: any
  try { got = JSON.parse(raw) } catch { return done() }
  if (!got || typeof got !== 'object' || Array.isArray(got)) return done()
  const day = istDay()
  const rows = Object.keys(got).filter((k) => FLOOR_USE_KEYS.has(k)).map((k) => [k, Math.min(50, Math.floor(Number(got[k]) || 0))] as [string, number]).filter(([, n]) => n > 0)
  if (!rows.length) return done()
  const sql = 'INSERT INTO floor_use (day, k, n) VALUES (?, ?, ?) ON CONFLICT(day, k) DO UPDATE SET n = n + excluded.n'
  try {
    await c.env.DB.batch(rows.map(([k, n]) => c.env.DB.prepare(sql).bind(day, k, n)))
  } catch (e: any) {
    if (!/no such table/i.test(String(e?.message || ''))) console.error('floor_use', e?.message || e)
  }
  return done()
})

app.get('/api/admin/delhi-booths/floor-use', async (c) => {
  try {
    const rows = ((await c.env.DB.prepare('SELECT day, k, n FROM floor_use WHERE day >= ? ORDER BY day DESC, k').bind(istDay(Date.now() - 29 * 86400e3)).all()).results || []) as any[]
    return c.json({ ready: true, today: istDay(), rows })
  } catch (e: any) {
    if (/no such table/i.test(String(e?.message || ''))) return c.json({ ready: false, today: istDay(), rows: [] })
    throw e
  }
})

// The booth page for any confirmed Delhi booth: a paid application, the Aegis group's, or a sale
// closed offline and confirmed in Admin -> Booths.
app.post('/api/admin/delhi-booths/booth/:code/page-link', async (c) => {
  const booth = await boothRow(c, c.req.param('code'))
  if (!booth) return c.json({ error: 'No such booth on the Delhi floor.' }, 404)
  const a = await liveAllocation(c, booth.id)
  if (!a || a.status !== 'confirmed') return c.json({ error: 'Booth ' + booth.code + ' is not sold yet. Its page opens once it is confirmed.' }, 409)
  return c.json({ link: await delhiBoothPageLink(c, Number(a.id)) })
})

app.post('/api/admin/delhi-booths/booth/:code/art/:panel', async (c) => {
  const code = String(c.req.param('code')).toUpperCase(), panel = String(c.req.param('panel'))
  const b = await c.req.json().catch(() => ({})) as any
  const state = b.state === 'approved' ? 'approved' : b.state === 'change' ? 'change' : ''
  if (!state) return c.json({ error: 'Approve it, or ask for a change.' }, 400)
  const art = await readArt(c, code)
  const f = art.files[panel]
  if (!f) return c.json({ error: 'Nothing has been sent for this wall yet.' }, 404)
  f.state = state
  f.note = state === 'change' ? text(b.note, 500) : ''
  f.checked_by = h.adminActor(c)
  f.checked_at = new Date().toISOString().slice(0, 19).replace('T', ' ')
  await writeArt(c, code, art)
  await h.audit(c, 'delhi.booth.art.' + state, 'booth', code, { panel, note: f.note || undefined })
  // A change asked for is emailed to the company at once (17 Dec 2026), not only shown on its page.
  let emailed = ''
  if (state === 'change' && f.note) {
    const booth = await boothRow(c, code).catch(() => null)
    const label = (booth ? boothPanels(code, booth.type_key) : []).find((p) => p.id === panel)?.label || panel
    emailed = await nudgeChangeEmail(c, code, label, f.note).catch(() => '')
  }
  return c.json({ ok: true, file: f, emailed })
})

app.get('/api/admin/delhi-booths/booth/:code/art/:panel', async (c) => {
  const code = String(c.req.param('code')).toUpperCase(), panel = String(c.req.param('panel'))
  const f = (await readArt(c, code)).files[panel]
  if (!f || !c.env.UPLOADS) return c.json({ error: 'Not found' }, 404)
  const obj = await c.env.UPLOADS.get(f.key)
  if (!obj) return c.json({ error: 'Not found' }, 404)
  const hd = new Headers()
  obj.writeHttpMetadata(hd)
  hd.set('Content-Disposition', 'attachment; filename="' + String(f.name || 'artwork').replace(/[^\w. -]/g, '_') + '"')
  hd.set('Cache-Control', 'no-store')
  hd.set('Content-Security-Policy', "sandbox; default-src 'none'")
  return new Response(obj.body, { headers: hd })
})

// ==================== PAYING ====================

export function isDelhiBoothOrder(o: any): boolean { return Number(o?.event_id) === DELHI_BOOTH_EVENT && (ORDER_RE.test(String(o?.pass_type || '')) || ORDER_SIZE_RE.test(String(o?.pass_type || ''))) }

async function payFromToken(c: any, t: unknown): Promise<{ r: any; m: any; o: any; booth: any } | null> {
  const r = await application(c, await tokenId(c, 'delhi-booth-pay', t))
  if (!r) return null
  const m = parseMeta(r.metadata)
  const o = offerOf(m)
  if (!o && !m.booth_paid_at) return null
  const booth = await boothRow(c, o ? o.code : m.booth_paid_code)
  if (!booth) return null
  return { r, m, o, booth }
}
const linkGone = (c: any) => c.html(h.payPage('Link not valid', h.payH1('That payment link is not valid any more.') +
  h.payP('Nothing has been charged. A link works for ' + HOLD_DAYS + ' days. Write to register@bharataiinnovation.com or call +91 89765 80367 and we will send a new one.')), 404)

// The payment page opened (the organiser, 15 Dec 2026: "show if email opned / clicked or not paymenet
// made or not"): first time, last time, how many times. The email's button, the copied link and a
// WhatsApp link all land here, so this is the "clicked". Some company mail filters open links on
// their own before the person does; a payment is the only sure sign.
async function seenPayPage(c: any, id: number, m: any) {
  const at = new Date().toISOString().slice(0, 19).replace('T', ' ')
  await setMeta(c, id, { booth_link_first: m.booth_link_first || at, booth_link_last: at, booth_link_n: (Number(m.booth_link_n) || 0) + 1 })
}
export type BoothPay = { state: 'paid' | 'paying' | 'waiting' | 'lapsed'; paid_at?: string; until?: string; link_first?: string; link_last?: string; link_n?: number }
// Where an approved application stands with paying, for the desk's rows. Null when nothing was approved.
export function delhiBoothPayState(metadata: any): BoothPay | null {
  const m = parseMeta(metadata)
  const o = offerOf(m)
  if (!o && !m.booth_paid_at) return null
  const seen = m.booth_link_n ? { link_first: String(m.booth_link_first || ''), link_last: String(m.booth_link_last || ''), link_n: Number(m.booth_link_n) || 0 } : {}
  if (m.booth_paid_at) return { state: 'paid', paid_at: String(m.booth_paid_at), ...seen }
  const until = String(o.until || '')
  const today = new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10)
  return { state: until && until < today ? 'lapsed' : m.booth_order ? 'paying' : 'waiting', until, ...seen }
}

function boothSummary(booth: any, o: any): string {
  const s = boothShape(booth.code)
  const k = kindOf(booth.type_key)
  const a = amountsOf(o.inr)
  const rows: [string, string][] = [
    ['Booth', esc(boothName(booth))],
    ['Size', s ? sizeWords(s) : esc(booth.dim || '')],
    ['Where', 'Bharat Mandapam, New Delhi. ' + PLACE_WORDS],
  ]
  if (k) rows.push(['Includes', k.passes + ' exhibitor pass' + (k.passes === 1 ? '' : 'es') + ', a ' + k.talk + '-minute ' + esc(k.talkName) + ', your name board and a listing in the app'])
  rows.push(['Price', inrWords(o.inr) + (o.list_inr && o.inr < o.list_inr ? ' <s style="color:#999;font-weight:normal;">' + inrWords(o.list_inr) + '</s>' : '')])
  rows.push(['GST (' + h.consts().PASS_GST_RATE + '%)', '&#8377;' + h.rupees(a.gst)])
  rows.push(['To pay', '&#8377;' + h.rupees(a.total)])
  return sampleFigure(booth.type_key) + h.payRows(rows)
}

function payForm(t: string, x: { r: any; m: any; o: any; booth: any }, fill: any, err = ''): string {
  const field = 'display:block;width:100%;box-sizing:border-box;padding:11px 12px;margin:4px 0 12px;border:1px solid #ccd0dc;border-radius:9px;font-size:15px;font-family:inherit;'
  const label = 'display:block;font-size:13px;font-weight:bold;color:#1E2140;'
  const a = amountsOf(x.o.inr)
  return h.payH1('Pay for your ' + esc(boothName(x.booth))) +
    h.payP(`Approved for <strong>${esc(x.r.organization || x.r.name)}</strong>. The booth is held for you while this link works.`) +
    boothSummary(x.booth, x.o) +
    (err ? `<p role="alert" style="margin:0 0 14px;padding:10px 12px;border-radius:9px;background:#fdecea;color:#8a1c12;font-size:14px;">${esc(err)}</p>` : '') +
    `<form method="post" action="${PAY_PATH}" style="margin:6px 0 0;">` +
    `<input type="hidden" name="t" value="${esc(t)}">` +
    `<p style="margin:0 0 10px;font-size:14px;font-weight:bold;color:#1E2140;">For the GST invoice</p>` +
    `<label for="ln" style="${label}">Registered company name</label><input id="ln" name="legal_name" required maxlength="160" autocomplete="organization" value="${esc(fill.legal_name ?? x.r.organization ?? '')}" style="${field}">` +
    `<label for="rg" style="${label}">Where is the company registered?</label><select id="rg" name="reg" style="${field}background:#fff;">` +
      [['india', 'In India'], ['sez', 'In India, SEZ unit'], ['overseas', 'Outside India']].map(([v, t]) => `<option value="${v}"${fill.reg === v ? ' selected' : ''}>${t}</option>`).join('') + '</select>' +
    `<label for="gs" style="${label}">GSTIN <span style="font-weight:normal;color:#777;">(leave empty if you have none)</span></label><input id="gs" name="gstin" maxlength="20" placeholder="07AAACB1234C1Z5" value="${esc(fill.gstin ?? '')}" style="${field}text-transform:uppercase;">` +
    `<label for="ad" style="${label}">Billing address</label><textarea id="ad" name="address" required rows="3" maxlength="400" autocomplete="billing street-address" style="${field}">${esc(fill.address ?? '')}</textarea>` +
    `<label for="sh" style="${label}">Shipping address <span style="font-weight:normal;color:#666;">(leave empty if it is the same)</span></label><textarea id="sh" name="shipping" rows="2" maxlength="400" autocomplete="shipping street-address" style="${field}">${esc(fill.shipping ?? '')}</textarea>` +
    `<button type="submit" style="width:100%;min-height:48px;padding:14px 24px;background:#FF6B00;color:#fff;border:0;border-radius:9px;font-size:16px;font-weight:bold;cursor:pointer;">Pay &#8377;${h.rupees(a.total)} securely</button>` +
    `</form>` +
    `<p style="font-size:12px;line-height:1.6;color:#777;margin:14px 0 0;">Payments are handled by CCAvenue: card, UPI and net banking details are entered on their page and never reach this site. For a bank transfer or a proforma invoice, write to register@bharataiinnovation.com and quote ${refOf(x.r.id)}.</p>`
}

const paidAlready = async (c: any, x: { r: any; m: any; booth: any }) => {
  const a = await liveAllocation(c, x.booth.id)
  const page = a && a.status === 'confirmed' ? await delhiBoothPageLink(c, Number(a.id)) : ''
  return c.html(h.payPage('Paid', h.payH1('This booth is paid for. Thank you.') +
    h.payP('The payment for your ' + esc(boothName(x.booth)) + ' arrived' + (x.m.booth_paid_at ? ' on ' + esc(h.istStamp(x.m.booth_paid_at)) : '') + '. The confirmation and receipt went to your email.') +
    (page ? h.payButton(page, 'Open your booth page') : '')))
}

app.get(PAY_PATH, async (c) => {
  c.header('Cache-Control', 'no-store')
  const t = String(c.req.query('t') || '')
  const x = await payFromToken(c, t)
  if (!x) return linkGone(c)
  if (x.m.booth_paid_at) return paidAlready(c, x)
  const robot = /facebookexternalhit|WhatsApp\/|bot\b|crawler|spider|preview|Slack|Teams|Outlook-Safelinks/i.test(c.req.header('User-Agent') || '')
  if (!robot && !(h.isAdmin && h.isAdmin(c))) await seenPayPage(c, x.r.id, x.m).catch(() => null)
  return c.html(h.payPage('Pay for your booth', payForm(t, x, {})))
})

// The application's contact as a Delhi attendee (found by email, else made): the order, the
// receipt and the invoice hang off one. 'failed' when the database refused for another reason.
async function contactAttendee(c: any, r: any): Promise<any | null | 'failed'> {
  const email = String(r.email || '').trim().toLowerCase()
  const pick = () => c.env.DB.prepare('SELECT * FROM attendees WHERE event_id = ? AND lower(email) = ? ORDER BY id LIMIT 1').bind(DELHI_BOOTH_EVENT, email).first()
  let a = await pick() as any
  if (a) return a
  const mobile = text(r.phone, 30)
  const taken = mobile ? await h.mobileHolder(c, DELHI_BOOTH_EVENT, mobile).catch(() => null) : null
  const m = parseMeta(r.metadata)
  try {
    const made = await c.env.DB.prepare(
      `INSERT INTO attendees (event_id, name, email, company, job_title, mobile, city, industry, lunch_inclusion, badge_type, registration_source, registration_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'No', 'Visitor Pass', 'delhi-booth', datetime('now'))`
    ).bind(DELHI_BOOTH_EVENT, text(r.name, 100), email, text(r.organization, 120), text(m.designation, 100), taken ? '' : mobile, text(m.city, 80), text(m.sells_to, 80)).run()
    a = await c.env.DB.prepare('SELECT * FROM attendees WHERE id = ?').bind(made.meta.last_row_id).first()
  } catch (e: any) {
    if (!String(e?.message || '').includes('UNIQUE')) { console.error('delhi booth attendee failed', email, e?.message); return 'failed' }
    a = await pick()
  }
  return a || null
}

app.post(PAY_PATH, async (c) => {
  c.header('Cache-Control', 'no-store')
  const f = await c.req.parseBody().catch(() => ({})) as Record<string, any>
  const t = String(f.t || '')
  const x = await payFromToken(c, t)
  if (!x) return linkGone(c)
  if (x.m.booth_paid_at) return paidAlready(c, x)
  const { r, o, booth } = x
  const again = (msg: string, status = 400) => c.html(h.payPage('Pay for your booth', payForm(t, x, f, msg)), status)
  if (!(await h.onlinePaymentsOn(c))) return again('Online payment is not available just now. Please try again in a little while, or write to register@bharataiinnovation.com for a bank transfer.', 503)
  const billed = h.cleanBilling({ legal_name: f.legal_name, gstin: f.gstin, address: f.address, shipping: f.shipping, reg: f.reg })
  if ('error' in billed) return again(billed.error)
  if (!billed.billing || !billed.billing.legal_name) return again('Add the registered company name for the GST invoice.')
  // The accounts team, 28 Dec 2026: every tax invoice prints the billing address.
  if (!billed.billing.address) return again('Add the billing address: the GST invoice has to print it.')
  // The booth must still be this company's: held for it, or free again after the hold ran out.
  const held = await holdFor(c, r, booth, Number(o.inr))
  if ('error' in held) return again(held.error.replace('Choose another booth.', 'Write to register@bharataiinnovation.com and we will offer you another.'), 409)
  if (Number(held.id) !== Number(o.alloc_id)) await setMeta(c, r.id, { booth_offer: { ...o, alloc_id: held.id } })

  // The contact as a Delhi attendee: the order, receipt and invoice hang off one.
  const a = await contactAttendee(c, r)
  if (a === 'failed') return again('We could not start the payment. Nothing was charged. Please try again, or write to register@bharataiinnovation.com.', 500)
  if (!a) return again('We could not start the payment. Nothing was charged. Please try again.', 500)
  const recent = await c.env.DB.prepare(
    "SELECT COUNT(*) AS n FROM payment_orders WHERE attendee_id = ? AND event_id = ? AND created_at > datetime('now', '-1 hour')"
  ).bind(a.id, DELHI_BOOTH_EVENT).first() as any
  if (Number(recent?.n || 0) >= h.consts().PAY_ORDERS_PER_HOUR) return again('That is a lot of payment attempts in one hour. Please wait a little, or write to register@bharataiinnovation.com.', 429)
  await h.saveBilling(c, a.id, billed.billing)
  const amounts = amountsOf(Number(o.inr))
  const rand = Array.from(crypto.getRandomValues(new Uint8Array(4))).map((b) => (b % 36).toString(36)).join('')
  const orderId = ('BAI' + a.id + '-' + Date.now().toString(36) + rand).toUpperCase()
  await c.env.DB.prepare(
    'INSERT INTO payment_orders (order_id, attendee_id, event_id, pass_type, previous_badge, base_paise, gst_paise, amount_paise) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).bind(orderId, a.id, DELHI_BOOTH_EVENT, 'Booth: ' + boothName(booth), a.badge_type || '', amounts.base, amounts.gst, amounts.total).run()
  await setMeta(c, r.id, { booth_order: orderId, booth_order_code: booth.code })
  await h.audit(c, 'delhi.booth.order', 'inquiry', r.id, { order_id: orderId, code: booth.code, amount_paise: amounts.total, attendee: a.id }, { actor: 'booth pay link', kind: 'public' })
  return c.redirect((await origin(c)) + '/pay/ccavenue/' + await h.payLinkToken(c, orderId), 303)
})

// The money has arrived: the booth is sold, the company exhibits, then the receipt and the emails.
// A bank transfer the team records (Admin, Inquiries, the Delhi booth card): what arrived, the TDS the
// buyer kept back for the government, the bank's reference (UTR) and the day it arrived.
export type BankPaid = { received_inr: number; tds_inr: number; utr: string; paid_on: string }
export async function settleDelhiBoothOrder(c: any, order: any, trackingId: string, paymentMode: string, bank?: BankPaid) {
  const a = await c.env.DB.prepare('SELECT * FROM attendees WHERE id = ?').bind(order.attendee_id).first() as any
  if (!a) throw new Error('attendee ' + order.attendee_id + ' no longer exists')
  const r = await c.env.DB.prepare(
    "SELECT * FROM inquiries WHERE inquiry_type = 'booth_inquiry' AND json_extract(metadata, '$.booth_order') = ? LIMIT 1"
  ).bind(order.order_id).first().catch(() => null) as any
  const m = parseMeta(r?.metadata)
  const o = offerOf(m)
  const code = (ORDER_RE.exec(String(order.pass_type)) || [])[1] || String(m.booth_order_code || (o ? o.code : '') || '').toUpperCase()
  const booth = await boothRow(c, code)
  const paidInr = Math.round(Number(order.amount_paise) / 100)
  let allocId = 0, clash = ''
  if (booth) {
    const cur = await liveAllocation(c, booth.id)
    if (cur && r && String(cur.notes || '').startsWith(appMark(r.id))) allocId = Number(cur.id)
    else if (!cur && r) {
      // The hold ran out and nobody took the booth meanwhile: it is theirs.
      const held = await holdFor(c, r, booth, Number(o?.inr || order.base_paise / 100))
      if (!('error' in held)) allocId = held.id
      else clash = held.error
    } else clash = cur ? 'Booth ' + booth.code + ' is now with ' + cur.company_name + '.' : 'The application behind this order was not found.'
  } else clash = 'No booth ' + code + ' on the Delhi floor.'

  const bill = await h.savedBilling(c, a.id).catch(() => null)
  let exhibitorId: number | null = null
  if (allocId && booth) {
    const company = text(r?.organization, 160) || text(bill?.legal_name, 160) || text(a.company, 160) || text(a.name, 120)
    exhibitorId = await exhibitorFor(c, booth, company, r, m)
    const live = await h.lifecycle(c)
    await c.env.DB.prepare(
      `UPDATE booth_allocations SET status = 'confirmed', company_name = ?, exhibitor_id = COALESCE(?, exhibitor_id), payment_status = 'paid',
         amount_paid_inr = ?, paid_date = ${bank ? '?' : "datetime('now')"}, buyer_gstin = ?, buyer_legal_name = ?${live ? ', hold_expires_at = NULL' : ''}${live && bank ? ', tds_deducted_inr = ?' : ''} WHERE id = ?`
    ).bind(company, exhibitorId, bank ? bank.received_inr : paidInr, ...(bank ? [bank.paid_on] : []), bill?.gstin || null, bill?.legal_name || null, ...(live && bank ? [bank.tds_inr] : []), allocId).run()
  }
  const badge = String(a.badge_type || '').trim()
  const { FREE_BADGE_RE } = h.consts()
  if (!badge || FREE_BADGE_RE.test(badge) || badge === 'Visitor Pass') {
    await c.env.DB.prepare("UPDATE attendees SET badge_type = 'Exhibitor' WHERE id = ? AND event_id = ?").bind(a.id, DELHI_BOOTH_EVENT).run()
  }
  if (r) {
    await c.env.DB.prepare("UPDATE inquiries SET status = 'won' WHERE id = ?").bind(r.id).run()
    await setMeta(c, r.id, { booth_paid_at: new Date().toISOString().slice(0, 19).replace('T', ' '), booth_paid_order: order.order_id, booth_paid_paise: Number(order.amount_paise), booth_paid_code: code, booth_alloc_id: allocId || null,
      booth_paid_via: bank ? 'bank' : 'ccavenue', ...(bank ? { booth_bank: { received_inr: bank.received_inr, tds_inr: bank.tds_inr, utr: bank.utr, paid_on: bank.paid_on, by: h.adminActor(c) } } : {}) })
  }
  await h.audit(c, 'payment.received', 'attendee', a.id, {
    order_id: order.order_id, tracking_id: trackingId, pass_type: order.pass_type, amount_paise: order.amount_paise, payment_mode: paymentMode,
    booth: code, allocation: allocId || null, exhibitor: exhibitorId, application: r?.id ?? null, clash: clash || undefined,
    ...(bank ? { received_inr: bank.received_inr, tds_inr: bank.tds_inr, paid_on: bank.paid_on } : {}),
  }, bank ? undefined : { actor: 'CCAvenue', kind: 'gateway' })

  const mails = (async () => {
    const receipt = await h.receiptForOrder(c, order, a, trackingId)
    try {
      const page = allocId ? await delhiBoothPageLink(c, allocId) : ''
      const k = booth ? kindOf(booth.type_key) : null
      const s = booth ? boothShape(booth.code) : null
      const company = r?.organization || a.company || ''
      const next = [
        page ? `Your booth page has its exact size, a drawing from above and the print size of each wall: <a href="${esc(page)}" style="color:#C84F00;font-weight:bold;">open your booth page</a>. Keep the link to yourself.` : '',
        'Your logo: add it on your booth page now. It goes on your name board and in the event app.',
        'Your booth number and its place on the floor: we email them once the final floor layout is ready, before the event.',
        `Your artwork for the walls: send it on the same page by ${ART_BY}. Our team checks every file and tells you if anything needs a change.`,
        k ? `Your ${k.passes} exhibitor pass${k.passes === 1 ? '' : 'es'}: we email you how to add your team.` : '',
        k ? `Your ${k.talk}-minute ${esc(k.talkName)}: we email the time once the programme is set.` : '',
      ].filter(Boolean)
      const html = mail('Payment received',
        `<p style="margin:0 0 10px;font-size:15px;color:#1E2140;">Hello ${esc(titledName(r?.name || a.name) || 'there')},</p>` +
        P(`Thank you. The payment has arrived and <strong>${esc(company)}</strong>'s booth at ${EVENT_NAME} is confirmed.`) +
        (bank && bank.tds_inr ? P('Please send us the TDS certificate (Form 16A) for ' + inrWords(bank.tds_inr) + ' when it is ready: reply to this email and quote ' + (r ? refOf(r.id) : esc(order.order_id)) + '.') : '') +
        ROWS([
          ['Booth', booth ? esc(boothName(booth)) : 'Your booth'],
          ...(s ? [['Size', sizeWords(s)] as [string, string]] : []),
          ['Amount paid', '&#8377;' + h.rupees(Number(order.amount_paise)) + ' <span style="font-weight:normal;color:#666;">(includes ' + h.consts().PASS_GST_RATE + '% GST)</span>'],
          ...(bank ? [
            ['Paid by', 'Bank transfer on ' + esc(dayWords(bank.paid_on))] as [string, string],
            ['Received', inrWords(bank.received_inr) + (bank.tds_inr ? ', and TDS of ' + inrWords(bank.tds_inr) + ' kept back by you' : '')] as [string, string],
            ['Bank reference', esc(bank.utr)] as [string, string],
          ] : [
            ['Order number', esc(order.order_id)] as [string, string],
            ['CCAvenue reference', esc(trackingId)] as [string, string],
          ]),
        ]) +
        (page ? BTN(page, 'Open your booth page') : '') +
        P('<strong>What happens next</strong>') +
        `<ul style="margin:0 0 16px 18px;padding:0;font-size:14px;line-height:1.7;color:#444;">${next.map((l) => '<li>' + l + '</li>').join('')}</ul>` +
        (receipt ? P(`Receipt <strong>${esc(receipt.invoice_no)}</strong>: <a href="${esc(receipt.url)}" style="color:#C84F00;font-weight:bold;">view the receipt</a>. Your GST invoice follows separately.`) : P('Your receipt and GST invoice follow separately.')))
      await h.sendEmail(c, a.email, 'Booth confirmed: your ' + (booth ? boothName(booth) : 'booth') + ' at ' + EVENT_NAME, html, { unsubscribe: false })
      const team = `<div style="font-family:Arial,sans-serif;max-width:560px;font-size:14px;line-height:1.6;color:#333;">` +
        `<p style="margin:0 0 12px;"><strong>${esc(company)}</strong> has paid for booth <strong>${esc(code)}</strong>${booth ? ' (' + esc(booth.name) + ')' : ''}: &#8377;${h.rupees(Number(order.amount_paise))} including GST, order ${esc(order.order_id)}, ${bank ? 'bank transfer, UTR ' + esc(bank.utr) + ', ' + inrWords(bank.received_inr) + ' received on ' + esc(dayWords(bank.paid_on)) + (bank.tds_inr ? ' plus ' + inrWords(bank.tds_inr) + ' TDS (collect the Form 16A)' : '') + ', recorded by ' + esc(h.adminActor(c)) : 'CCAvenue ' + esc(trackingId) + (paymentMode ? ' (' + esc(paymentMode) + ')' : '')}.</p>` +
        (clash ? `<p style="margin:0 0 12px;color:#8a1c12;"><strong>CHECK THIS:</strong> ${esc(clash)} The money is in; the booth was NOT confirmed. Offer another booth or refund.</p>` : '') +
        `<p style="margin:0 0 12px;">Contact: ${esc(r?.name || a.name)}, ${esc(a.email)}${r?.phone ? ', ' + esc(r.phone) : ''}.${receipt ? ' Receipt ' + esc(receipt.invoice_no) + '.' : ' <strong>No receipt was raised automatically: raise it by hand.</strong>'}</p>` +
        `<p style="margin:0;color:#555;">Admin &rarr; Delhi booths shows it as paid${r ? ' (application ' + refOf(r.id) + ')' : ''}.</p></div>`
      await h.sendEmail(c, await teamAddress(c), (clash ? 'CHECK: ' : '') + 'Booth paid, Delhi 2027: ' + company + ', ' + code + ', Rs ' + h.rupees(Number(order.amount_paise)), team, { unsubscribe: false })
    } catch (e: any) { console.error('delhi booth emails failed', order?.order_id, e?.message) }
  })()
  let scheduled = false
  try { c.executionCtx.waitUntil(mails); scheduled = true } catch { /* no ctx */ }
  if (!scheduled) await mails
}

// One company is one Delhi exhibitor: found by its booth mark or its name on the Delhi list,
// else made, and put on the app's exhibitor list (exhibitor_team_settings).
async function exhibitorFor(c: any, booth: any, company: string, r: any, m: any): Promise<number | null> {
  const mark = '[BOOTH-' + booth.code + ']'
  try {
    const have = await c.env.DB.prepare(
      'SELECT id, booth_number FROM exhibitors WHERE event_id = ? AND (description LIKE ? OR lower(company_name) = lower(?)) ORDER BY id LIMIT 1'
    ).bind(DELHI_BOOTH_EVENT, '%' + mark + '%', company).first() as any
    let id = have ? Number(have.id) : 0
    // No booth number on the exhibitor (12 Dec 2026): the public exhibitor list, the app and the
    // marketplace show booth_number, and the number is not fixed until the final layout. The
    // allocation (booth_allocations.exhibitor_id) is the link; the description carries no mark.
    if (!have) {
      const site = String(m?.website || '')
      const ins = await c.env.DB.prepare(
        `INSERT INTO exhibitors (event_id, company_name, description, category, booth_number, booth_size, website_url, contact_email, contact_phone)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).bind(DELHI_BOOTH_EVENT, company, text(m?.what_it_does, 400), boothName(booth), '',
        ['enterprise', 'mega', 'standard'].includes(String(booth.type_key)) ? 'premium' : 'standard', /^https?:\/\//.test(site) ? site : '',
        String(r?.email || ''), text(r?.phone, 30)).run()
      id = Number(ins.meta.last_row_id)
    }
    await c.env.DB.prepare('INSERT OR IGNORE INTO exhibitor_team_settings (exhibitor_id) VALUES (?)').bind(id).run().catch(() => {})
    return id || null
  } catch (e: any) {
    console.error('delhi booth exhibitor failed', booth.code, e?.message)
    return null
  }
}

// /pay/result for a booth order (index.tsx sends it here, before Delhi's passes).
export async function delhiBoothPayResult(c: any, order: any) {
  const what = String(order.pass_type || '').replace(ORDER_RE, '').replace(ORDER_SIZE_RE, '') || 'booth'
  const r = await c.env.DB.prepare(
    "SELECT * FROM inquiries WHERE inquiry_type = 'booth_inquiry' AND json_extract(metadata, '$.booth_order') = ? LIMIT 1"
  ).bind(order.order_id).first().catch(() => null) as any
  if (order.status === 'paid') {
    const m = parseMeta(r?.metadata)
    const page = m.booth_alloc_id ? await delhiBoothPageLink(c, Number(m.booth_alloc_id)) : ''
    return c.html(h.payPage('Payment received', h.payH1('Payment received. Thank you.') +
      h.payP(`Your <strong>${esc(what)}</strong> at ${EVENT_NAME} is confirmed.`) +
      h.payRows([
        ['Amount paid', `&#8377;${h.rupees(Number(order.amount_paise))} <span style="font-weight:normal;color:#666;">(includes GST)</span>`],
        ['Order number', esc(order.order_id)],
        ['CCAvenue reference', esc(order.tracking_id)],
      ]) +
      h.payP('The confirmation and your receipt are on their way to your email. Your booth page has its size and where to send your logo and artwork. ' + PLACE_WORDS) +
      (page ? h.payButton(page, 'Open your booth page') : '')))
  }
  const retry = r ? h.payButton(await delhiBoothPayLink(c, Number(r.id)), 'Try again') : h.payP('Write to register@bharataiinnovation.com and we will send a new payment link.')
  const waiting = order.status === 'awaited' || order.status === 'created'
  return c.html(h.payPage(waiting ? 'Payment pending' : 'Payment not completed', h.payH1(waiting ? 'Your bank has not confirmed the payment yet.' : 'The payment did not go through.') +
    h.payP(waiting ? 'If money left your account, it is not lost: we confirm it as soon as the bank answers, and email you.' : 'Nothing has been charged. Your booth is still held for you while your payment link works.') +
    (waiting ? '' : retry)))
}

// ==================== THE BOOTH PAGE ====================

type ArtFile = { key: string; name: string; size: number; type: string; at: string; state: string; note?: string; checked_by?: string; checked_at?: string }
type Art = { logo?: { url: string; name: string; at: string } | null; files: Record<string, ArtFile> }
async function readArt(c: any, code: string): Promise<Art> {
  const v = await h.settingValue(c, ART_KEY(code)).catch(() => '')
  const a = parseMeta(v)
  return { logo: a.logo || null, files: a.files && typeof a.files === 'object' ? a.files : {} }
}
async function writeArt(c: any, code: string, art: Art) {
  await c.env.DB.prepare(
    "INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP"
  ).bind(ART_KEY(code), JSON.stringify(art)).run()
}

// ---------- The exhibitor dashboard's Delhi booth card (routes/marketplace.ts, 9 Dec 2026)
// The organiser asked for the booth to be in the app and Admin, not only in the emails. The
// company's confirmed Delhi booths: those of the exhibitor its dashboard account is linked to,
// and any its contact address bought (a Mumbai exhibitor's account stays linked to Mumbai).
// Plain text and no money (the payment is on the card above it); the signed booth page is where
// the logo and artwork go, at the exact print sizes.
export type DashBooth = {
  code: string; name: string; size: string; area: string; sample: string; floor: string; page: string
  walls: number; received: number; approved: number; change: number; logo: boolean; art_by: string
}
export async function delhiBoothsForDashboard(c: any, exhibitorId: number, email: string): Promise<DashBooth[]> {
  const live = await h.lifecycle(c).catch(() => false)
  const mail = String(email || '').trim().toLowerCase()
  let rows: any[] = []
  try {
    rows = ((await c.env.DB.prepare(
      `SELECT ba.id AS alloc_id, b.code, b.type_key, b.name, b.zone, e.logo_url
         FROM booth_allocations ba JOIN booths b ON b.id = ba.booth_id
         LEFT JOIN exhibitors e ON e.id = ba.exhibitor_id
        WHERE ba.event_id = ? AND ba.status = 'confirmed'${live ? ' AND ba.released_at IS NULL' : ''}
          AND (ba.exhibitor_id = ? OR (? <> '' AND (lower(trim(ifnull(ba.email, ''))) = ? OR lower(trim(ifnull(e.contact_email, ''))) = ?)))
        ORDER BY b.sort_order, b.id LIMIT 12`
    ).bind(DELHI_BOOTH_EVENT, Number(exhibitorId) || 0, mail, mail, mail).all()).results || []) as any[]
  } catch (e: any) {
    if (!/no such (table|column)/i.test(String(e?.message || ''))) throw e
  }
  const out: DashBooth[] = []
  for (const r of rows) {
    const s = boothShape(String(r.code)), k = kindOf(r.type_key)
    const panels = boothPanels(String(r.code), String(r.type_key))
    const art = await readArt(c, String(r.code))
    const states = panels.map((p) => (art.files[p.id] ? String(art.files[p.id].state || 'received') : ''))
    const page = await delhiBoothPageLink(c, Number(r.alloc_id))
    out.push({
      code: '', name: k ? k.name : String(r.name || ''),
      size: s ? sizePlain(s) : '',
      area: '',
      sample: sampleOf(r.type_key) ? sampleOf(r.type_key) + '-3d-600.webp' + SAMPLE_V : '',
      floor: '/delhi-floor?from=dashboard',
      page: page.replace(/^https?:\/\/[^/]+/, ''),
      walls: panels.length, received: states.filter(Boolean).length,
      approved: states.filter((x) => x === 'approved').length, change: states.filter((x) => x === 'change').length,
      logo: !!((art.logo && art.logo.url) || r.logo_url), art_by: k && k.build === 'space' ? DESIGN_BY : ART_BY,
    })
  }
  return out
}

// ---------- The applicant's own view: the app and the exhibitor dashboard (9 Dec 2026)
// The organiser asked for booking and paying inside the app, not only on the website and in the
// emails. Every Delhi application made with this email, and what can be done next: wait for the
// review, pay (the same signed pay link as the approval email, to the CCAvenue page), or open the
// booth. Declined ones are left out (the email said so). No money here: the pay page shows it.
export type MyBoothApplication = {
  ref: string; state: string; state_words: string; wanted: string; at: string
  code: string; name: string; size: string; until: string | null; pay: string; page: string; floor: string
}
export async function delhiApplicationsFor(c: any, email: string, from: 'app' | 'dashboard'): Promise<MyBoothApplication[]> {
  const mail = String(email || '').trim().toLowerCase()
  if (!mail) return []
  const live = await h.lifecycle(c).catch(() => false)
  const apps = ((await c.env.DB.prepare(
    `SELECT id, status, metadata, created_at FROM inquiries
      WHERE inquiry_type = 'booth_inquiry' AND lower(trim(email)) = ? AND json_extract(metadata, '$.edition') = 'delhi-2027'
      ORDER BY id DESC LIMIT 10`
  ).bind(mail).all().catch(() => ({ results: [] }))).results || []) as any[]
  const out: MyBoothApplication[] = []
  for (const r of apps) {
    const m = parseMeta(r.metadata), o = offerOf(m)
    const held = o && o.alloc_id ? await c.env.DB.prepare(
      `SELECT id, status${live ? ', hold_expires_at' : ', NULL AS hold_expires_at'} FROM booth_allocations WHERE id = ?${live ? ' AND released_at IS NULL' : ''}`
    ).bind(Number(o.alloc_id)).first().catch(() => null) as any : null
    const state = stateOf(r, m, o, held ? { status: held.status, hold_expires_at: held.hold_expires_at } : null)
    if (state === 'declined') continue
    const code = o ? String(o.code || '').toUpperCase() : ''
    const booth = code ? await boothRow(c, code) : null
    const s = code ? boothShape(code) : null, k = booth ? kindOf(booth.type_key) : null
    const path = (u: string) => u.replace(/^https?:[/][/][^/]+/, '')
    out.push({
      ref: refOf(r.id), state, state_words: STATE_WORDS[state] || '', wanted: String(m.booth_type || ''), at: String(r.created_at || ''),
      code: '', name: k ? k.name : '', size: s ? sizePlain(s) : '',
      until: state === 'approved' && held && held.hold_expires_at ? String(held.hold_expires_at).slice(0, 10) : null,
      pay: state === 'approved' ? path(await delhiBoothPayLink(c, Number(r.id), held && held.hold_expires_at ? String(held.hold_expires_at).slice(0, 10) : '')) : '',
      page: state === 'paid' && held ? path(await delhiBoothPageLink(c, Number(held.id))) : '',
      floor: '',
    })
  }
  return out
}

// The booth sizes for the application form inside the app, worded as /delhi-exhibit words them:
// the size each one has on most of the floor (larger side first), with its price as /exhibition
// lists it. The prices come from the route that checks the form (BOOTH_APP_BOOTHS, index.tsx).
export function delhiBoothChoices(prices: Record<string, number>): { value: string; label: string; sample: string }[] {
  const dims = new Map<string, Map<string, number>>()
  for (const f of Object.values(FLOOR)) {
    const by = dims.get(f[0]) || new Map<string, number>()
    const key = Math.max(f[1], f[2]) + 'x' + Math.min(f[1], f[2])
    by.set(key, (by.get(key) || 0) + 1)
    dims.set(f[0], by)
  }
  const out: { value: string; label: string; sample: string; price: number }[] = []
  for (const [typeKey, k] of Object.entries(KINDS)) {
    const price = prices[k.name]
    if (!price) continue
    const top = [...(dims.get(k.key) || new Map()).entries()].sort((a, b) => b[1] - a[1])[0]
    const [w, d] = top ? top[0].split('x').map(Number) : [0, 0]
    const size = w && d ? `, ${m1(w)} × ${m1(d)} m (${sqft(w * d)} sq ft)${k.build === 'kiosk' ? ' open kiosk' : ''}` : ''
    out.push({ value: k.name, label: `${k.name}${size}, ₹${Math.round(price).toLocaleString('en-IN')} + GST`, sample: sampleOf(typeKey) + '-3d-600.webp' + SAMPLE_V, price })
  }
  return out.sort((a, b) => a.price - b.price).map(({ value, label, sample }) => ({ value, label, sample }))
}

// GET /api/app/delhi-booth/mine: the signed-in app person's Delhi booth applications ("Book a booth").
app.get('/api/app/delhi-booth/mine', async (c) => {
  const me = h.me ? await h.me(c).catch(() => null) : null
  if (!me || !me.email) return c.json({ error: 'Please sign in to see your booth application.' }, 401)
  c.header('Cache-Control', 'private, no-store')
  return c.json({ applications: await delhiApplicationsFor(c, me.email, 'app') })
})

async function pageFromToken(c: any, t: unknown): Promise<{ alloc: any; booth: any; exhibitor: any } | null> {
  const id = await tokenId(c, 'delhi-booth-page', t)
  if (!id) return null
  const alloc = await c.env.DB.prepare("SELECT * FROM booth_allocations WHERE id = ? AND event_id = ? AND status = 'confirmed'").bind(id, DELHI_BOOTH_EVENT).first().catch(() => null) as any
  if (!alloc || alloc.released_at) return null
  const booth = await c.env.DB.prepare('SELECT * FROM booths WHERE id = ?').bind(alloc.booth_id).first() as any
  if (!booth) return null
  const exhibitor = alloc.exhibitor_id ? await c.env.DB.prepare('SELECT id, company_name, logo_url FROM exhibitors WHERE id = ?').bind(alloc.exhibitor_id).first().catch(() => null) : null
  return { alloc, booth, exhibitor }
}

// The booth from above, the aisle at the bottom: walls in navy, open sides dashed.
function drawing(s: NonNullable<ReturnType<typeof boothShape>>, build: string): string {
  const W = 300, scale = Math.min(W / s.width, 190 / s.depth), bw = s.width * scale, bd = s.depth * scale
  const x0 = (360 - bw) / 2, y0 = 34
  const wall = (x1: number, y1: number, x2: number, y2: number, on: boolean) => on
    ? `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#12306e" stroke-width="7" stroke-linecap="square"/>`
    : `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#9aa3b8" stroke-width="2" stroke-dasharray="6 6"/>`
  const shell = build === 'shell'
  return `<svg viewBox="0 0 360 ${y0 + bd + 70}" role="img" aria-label="Your booth from above: ${m1(s.width)} by ${m1(s.depth)} metres" style="width:100%;max-width:420px;display:block;margin:0 auto;">
  <rect x="${x0}" y="${y0}" width="${bw}" height="${bd}" fill="#fff6ee" stroke="none"/>
  ${wall(x0, y0, x0 + bw, y0, shell && s.walls.back)}
  ${wall(x0, y0, x0, y0 + bd, shell && s.walls.left)}
  ${wall(x0 + bw, y0, x0 + bw, y0 + bd, shell && s.walls.right)}
  ${wall(x0, y0 + bd, x0 + bw, y0 + bd, false)}
  <text x="${x0 + bw / 2}" y="${y0 - 12}" text-anchor="middle" font-size="13" font-weight="700" fill="#1e2140">${m1(s.width)} m (${ft1(s.width)} ft)</text>
  <text x="${x0 - 10}" y="${y0 + bd / 2}" text-anchor="middle" font-size="13" font-weight="700" fill="#1e2140" transform="rotate(-90 ${x0 - 10} ${y0 + bd / 2})">${m1(s.depth)} m (${ft1(s.depth)} ft)</text>
  <text x="${x0 + bw / 2}" y="${y0 + bd / 2 + 5}" text-anchor="middle" font-size="14" font-weight="800" fill="#c84f00">${m1(s.width * s.depth)} sq m (${sqft(s.width * s.depth)} sq ft)</text>
  <text x="${x0 + bw / 2}" y="${y0 + bd + 26}" text-anchor="middle" font-size="12" fill="#5b6178">Aisle: visitors come from here</text>
  <path d="M ${x0 + bw / 2 - 7} ${y0 + bd + 46} L ${x0 + bw / 2} ${y0 + bd + 36} L ${x0 + bw / 2 + 7} ${y0 + bd + 46}" fill="none" stroke="#c84f00" stroke-width="2.5"/>
</svg>`
}

app.get(PAGE_PATH, async (c) => {
  c.header('Cache-Control', 'no-store')
  c.header('X-Robots-Tag', 'noindex')
  const t = String(c.req.query('t') || '')
  const x = await pageFromToken(c, t)
  if (!x) return c.html(h.payPage('Link not valid', h.payH1('That booth link is not valid.') + h.payP('Write to register@bharataiinnovation.com or call +91 89765 80367 and we will send it again.')), 404)
  const { alloc, booth, exhibitor } = x
  const s = boothShape(booth.code)
  const k = kindOf(booth.type_key)
  const art = await readArt(c, booth.code)
  const panels = boothPanels(booth.code, booth.type_key)
  const company = String(alloc.company_name || exhibitor?.company_name || '')
  const logo = String(exhibitor?.logo_url || art.logo?.url || '')
  const stateWords = (f: ArtFile | null) => !f ? '<span class="st st-none">Not sent yet</span>'
    : f.state === 'approved' ? '<span class="st st-ok">Approved by our team</span>'
    : f.state === 'change' ? '<span class="st st-change">Please send a new file</span>'
    : '<span class="st st-wait">Received ' + esc(h.istStamp(f.at)) + ', we are checking it</span>'
  const panelHtml = panels.map((p) => {
    const f = art.files[p.id] || null
    const isDesign = p.id === 'design'
    return `<li class="panel">
      <div class="panel-top"><h3>${esc(p.label)}</h3>${stateWords(f)}</div>
      <p class="what">${esc(p.what)}</p>
      ${isDesign ? `<p class="size">Your space: <b>${m1(p.w)} m &times; ${m1(p.h)} m</b> (${ft1(p.w)} &times; ${ft1(p.h)} ft, ${sqft(p.w * p.h)} sq ft). Send it by ${DESIGN_BY}.</p>`
        : `<p class="size">Print size: <b>${mm(p.w)} &times; ${mm(p.h)} mm</b> (${m1(p.w)} m wide, ${m1(p.h)} m high; ${ft1(p.w)} &times; ${ft1(p.h)} ft)<br><span>As an image: at least ${px75(p.w)} &times; ${px75(p.h)} pixels.</span></p>`}
      ${f ? `<p class="file">Your file: ${esc(f.name)}${f.state === 'change' && f.note ? `<br><b>What to change:</b> ${esc(f.note)}` : ''}</p>` : ''}
      <label class="up"><input type="file" data-panel="${esc(p.id)}" accept=".pdf,.ai,.eps,.psd,.tif,.tiff,.png,.jpg,.jpeg"><span>${f ? 'Send a new file' : 'Send your file'}</span></label>
      <p class="msg" data-msg="${esc(p.id)}" role="status"></p>
    </li>`
  }).join('')
  const name = boothName(booth)
  const page = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Your booth - ${EVENT_NAME}</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f4f5f9;font-family:Arial,Helvetica,sans-serif;color:#1e2140;line-height:1.5}
.wrap{max-width:760px;margin:0 auto;padding:0 12px 40px}.card{background:#fff;border-radius:16px;padding:22px 20px;margin:14px 0;border:1px solid #e3e6ef}
h1{font-size:24px;margin:0 0 4px;line-height:1.25}h2{font-size:18px;margin:0 0 10px}h3{font-size:15px;margin:0}
.kick{color:#c84f00;font-weight:800;font-size:13px;letter-spacing:.04em;text-transform:uppercase;margin:0 0 6px}.lead{color:#5b6178;margin:0}
.facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:16px 0 0}.fact{background:#f6f7fb;border-radius:12px;padding:12px}
.fact b{display:block;font-size:18px}.fact span{font-size:12.5px;color:#5b6178}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:12px 20px;border-radius:10px;background:#c84f00;color:#fff;font-weight:800;text-decoration:none;border:0;font-size:15px;cursor:pointer}
.btn.ghost{background:#fff;color:#c84f00;border:2px solid #c84f00}
.plate{display:flex;align-items:center;gap:14px;background:#fff;border:1px solid #d8dbe6;border-radius:12px;padding:14px 16px;box-shadow:0 10px 24px rgba(18,48,110,.12);max-width:460px;margin:10px 0 14px}
.plate img{max-height:56px;max-width:150px;object-fit:contain}.plate .nm{font-weight:800;font-size:18px}.plate .cd{font-size:12px;color:#5b6178}
.plate .ph{width:120px;height:56px;border:2px dashed #c4c9d8;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:12px;color:#8a90a6;text-align:center}
.panels{list-style:none;padding:0;margin:0;display:grid;gap:12px}.panel{border:1px solid #e3e6ef;border-radius:12px;padding:14px;min-width:0}
.panel-top{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap}.what{margin:6px 0;color:#5b6178;font-size:14px}
.size{margin:6px 0;font-size:14px}.size span{color:#5b6178;font-size:13px}.file{margin:6px 0;font-size:13.5px}
.st{font-size:12.5px;font-weight:700;padding:3px 9px;border-radius:12px;max-width:100%}.st-none{background:#f1f2f6;color:#5b6178}.st-ok{background:#e6f6ec;color:#16632f}.st-change{background:#fdecea;color:#8a1c12}.st-wait{background:#fff4e0;color:#7a4a00}
.up{display:inline-flex;align-items:center;min-height:46px;margin-top:6px;padding:10px 18px;border-radius:10px;border:2px solid #c84f00;color:#c84f00;font-weight:800;cursor:pointer;font-size:14px}
.up input{position:absolute;width:1px;height:1px;opacity:0}.up:focus-within{outline:3px solid #ffb27a;outline-offset:2px}.msg{margin:6px 0 0;font-size:13.5px;min-height:1px}.msg.err{color:#8a1c12}.msg.ok{color:#16632f}
ul.rules{margin:0;padding-left:18px;font-size:14px;color:#3a3f57}ul.rules li{margin:4px 0}
.foot{font-size:12.5px;color:#5b6178;text-align:center;margin-top:18px}
</style></head><body>
${h.emailHeader('', WHEN)}
<main class="wrap" data-t="${esc(t)}">
  <section class="card">
    <p class="kick">Your booth</p>
    <h1>${esc(name)}</h1>
    <p class="lead">${esc(company)} &middot; Bharat Mandapam, New Delhi</p>
    <p class="lead" style="margin-top:6px;font-size:14px">${PLACE_WORDS}</p>
    <div class="facts">
      <div class="fact"><b>${s ? m1(s.width) + ' &times; ' + m1(s.depth) + ' m' : esc(booth.dim || '')}</b><span>wide &times; deep (${s ? ft1(s.width) + ' &times; ' + ft1(s.depth) + ' ft' : ''})</span></div>
      <div class="fact"><b>${s ? m1(s.width * s.depth) + ' sq m' : esc(booth.sqm || '')}</b><span>${s ? sqft(s.width * s.depth) + ' sq ft of ' : ''}floor area</span></div>
      <div class="fact"><b>${k && k.build === 'shell' && s ? (3 - (s.open - 1)) + (3 - (s.open - 1) === 1 ? ' wall' : ' walls') : k && k.build === 'kiosk' ? 'Open kiosk' : 'Bare space'}</b><span>${k && k.build === 'shell' ? '2.5 m (8.2 ft) high, ' + (s && s.open > 1 ? 'open on ' + s.open + ' sides' : 'open at the front') : k && k.build === 'kiosk' ? 'a panel, a screen and a desk' : 'built to your own design'}</span></div>
      ${k ? `<div class="fact"><b>${k.passes} pass${k.passes === 1 ? '' : 'es'}</b><span>and a ${k.talk}-min talk slot</span></div>` : ''}
    </div>
  </section>
  ${sampleOf(booth.type_key) ? `<section class="card"><h2>What it looks like</h2>${sampleFigure(booth.type_key)}</section>` : ''}
  ${s ? `<section class="card"><h2>From above</h2>${drawing(s, k ? k.build : 'shell')}<p class="what" style="margin:10px 0 0;">Drawn as the layout stands today. If the final layout opens or closes a side of your booth, we tell you before anything is printed.</p></section>` : ''}
  <section class="card">
    <h2>Your name board</h2>
    <p class="lead">We print your name board${k && k.build === 'shell' ? ', which hangs over the front of your booth,' : ''} with your company name and logo. Your logo also shows in the event app.</p>
    <div class="plate">${logo ? `<img src="${esc(logo)}" alt="${esc(company)} logo">` : '<div class="ph">Your logo<br>goes here</div>'}<div><div class="nm">${esc(company)}</div><div class="cd">${esc(name)}</div></div></div>
    <label class="up"><input type="file" data-panel="logo" accept=".png,.jpg,.jpeg,.webp"><span>${logo ? 'Change your logo' : 'Add your logo'}</span></label>
    <p class="msg" data-msg="logo" role="status"></p>
    <p class="what">PNG with a clear background is best, at least 600 pixels wide. Up to 5 MB.</p>
  </section>
  <section class="card">
    <h2>${k && k.build === 'space' ? 'Your stand design' : 'Your artwork'}</h2>
    <p class="lead">${k && k.build === 'space' ? 'Your Mega Pavilion is bare space. Your builder designs the stand; send us the design so we can check it with the venue.' : 'We print and fit your artwork on these walls before the doors open. Send one file for each. If the final layout changes which walls your booth has, we tell you before anything is printed.'} Send everything by <b>${k && k.build === 'space' ? DESIGN_BY : ART_BY}</b>.</p>
    <ul class="panels">${panelHtml}</ul>
  </section>
  <section class="card">
    <h2>Getting the artwork right</h2>
    <ul class="rules">
      <li>A PDF with the text and logos as vector shapes prints sharpest. Images work too: PNG, JPG or TIFF.</li>
      <li>Make each file the exact print size above. Keep text and logos 100 mm in from every edge.</li>
      <li>The bottom 300 mm of a wall can be hidden by furniture: keep it plain.</li>
      <li>Big and simple reads from the aisle: your name, what you do in one line, and one picture.</li>
      <li>Up to 40 MB a file. A bigger file: write to register@bharataiinnovation.com and we send you a link.</li>
    </ul>
  </section>
  <p class="foot">Questions about your booth? Write to register@bharataiinnovation.com or call +91 89765 80367.<br>Keep this page's link to yourself: anyone with it can send files for your booth.</p>
</main>
<script src="/js/delhi-booth.js?v=20261227r" defer></script>
</body></html>`
  return c.html(page)
})

// Uploads from the booth page: the raw file as the body. A logo goes to R2 and becomes the
// exhibitor's logo (the app and the 3D floor show it); artwork goes to R2 under booth-art/,
// which /api/uploads never serves, and is listed for the team.
const sniff = (b: Uint8Array): { ext: string; type: string } | null => {
  const s = (i: number, n: number) => String.fromCharCode(...b.slice(i, i + n))
  if (s(0, 4) === '%PDF') return { ext: 'pdf', type: 'application/pdf' }
  if (b[0] === 0x89 && s(1, 3) === 'PNG') return { ext: 'png', type: 'image/png' }
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: 'jpg', type: 'image/jpeg' }
  if (s(0, 4) === 'RIFF' && s(8, 4) === 'WEBP') return { ext: 'webp', type: 'image/webp' }
  if ((b[0] === 0x49 && b[1] === 0x49 && b[2] === 0x2a && b[3] === 0) || (b[0] === 0x4d && b[1] === 0x4d && b[2] === 0 && b[3] === 0x2a)) return { ext: 'tif', type: 'image/tiff' }
  if (s(0, 4) === '%!PS') return { ext: 'eps', type: 'application/postscript' }
  if (b[0] === 0xc5 && b[1] === 0xd0 && b[2] === 0xd3 && b[3] === 0xc6) return { ext: 'eps', type: 'application/postscript' }
  if (s(0, 4) === '8BPS') return { ext: 'psd', type: 'image/vnd.adobe.photoshop' }
  return null
}

app.post('/api/delhi-booth/upload', async (c) => {
  c.header('Cache-Control', 'no-store')
  const x = await pageFromToken(c, c.req.query('t'))
  if (!x) return c.json({ error: 'This booth link is not valid any more. Write to register@bharataiinnovation.com and we will send it again.' }, 401)
  if (!c.env.UPLOADS) return c.json({ error: 'Uploads are not available just now. Please email the file to register@bharataiinnovation.com.' }, 503)
  const panel = String(c.req.query('panel') || '')
  const isLogo = panel === 'logo'
  const panels = boothPanels(x.booth.code, x.booth.type_key)
  if (!isLogo && !panels.some((p) => p.id === panel)) return c.json({ error: 'Choose which wall the file is for.' }, 400)
  const max = isLogo ? LOGO_MAX : ART_MAX
  const len = Number(c.req.header('Content-Length') || 0)
  if (len > max) return c.json({ error: 'That file is too big: ' + (isLogo ? 'a logo can be up to 5 MB.' : 'up to 40 MB a file. Write to register@bharataiinnovation.com for a bigger one.') }, 413)
  const buf = new Uint8Array(await c.req.arrayBuffer())
  if (!buf.length) return c.json({ error: 'The file was empty. Please choose it again.' }, 400)
  if (buf.length > max) return c.json({ error: 'That file is too big.' }, 413)
  const kind = sniff(buf)
  const okLogo = kind && ['png', 'jpg', 'webp'].includes(kind.ext)
  if (isLogo ? !okLogo : !kind) return c.json({ error: isLogo ? 'Please send the logo as PNG, JPG or WebP.' : 'Please send a PDF, AI, EPS, PSD, TIFF, PNG or JPG file.' }, 415)
  const name = text(decodeURIComponent(String(c.req.header('X-File-Name') || '')), 120).replace(/[\\/:*?"<>|]/g, '_') || (panel + '.' + kind!.ext)
  const rand = Array.from(crypto.getRandomValues(new Uint8Array(6))).map((b) => (b % 36).toString(36)).join('')
  const stamp = Date.now().toString(36)
  const code = x.booth.code
  const art = await readArt(c, code)
  if (isLogo) {
    // Named by the sale, not the booth number: the logo's address is public (the exhibitor list).
    const key = 'exhibitor-logos/delhi-' + Number(x.alloc.id) + '-' + stamp + rand + '.' + kind!.ext
    await c.env.UPLOADS.put(key, buf, { httpMetadata: { contentType: kind!.type, cacheControl: 'public, max-age=31536000' } })
    const url = '/api/uploads/' + key
    art.logo = { url, name, at: new Date().toISOString().slice(0, 19).replace('T', ' ') }
    await writeArt(c, code, art)
    if (x.alloc.exhibitor_id) await c.env.DB.prepare('UPDATE exhibitors SET logo_url = ? WHERE id = ?').bind(url, x.alloc.exhibitor_id).run()
    await h.audit(c, 'delhi.booth.logo', 'booth', code, { name, bytes: buf.length }, { actor: 'booth page', kind: 'public' })
    return c.json({ ok: true, url })
  }
  const key = 'booth-art/' + DELHI_BOOTH_EVENT + '/' + code + '/' + panel + '-' + stamp + rand + '.' + kind!.ext
  await c.env.UPLOADS.put(key, buf, { httpMetadata: { contentType: kind!.type } })
  const prev = art.files[panel]
  art.files[panel] = { key, name, size: buf.length, type: kind!.type, at: new Date().toISOString().slice(0, 19).replace('T', ' '), state: 'received' }
  await writeArt(c, code, art)
  await h.audit(c, 'delhi.booth.art', 'booth', code, { panel, name, bytes: buf.length, replaced: prev ? prev.name : undefined }, { actor: 'booth page', kind: 'public' })
  const note = (async () => {
    const p = panels.find((q) => q.id === panel)
    await h.sendEmail(c, await teamAddress(c), 'Booth artwork, Delhi 2027: ' + (x.alloc.company_name || code) + ', ' + code + ', ' + (p ? p.label : panel),
      `<div style="font-family:Arial,sans-serif;font-size:14px;line-height:1.6;color:#333;"><p><strong>${esc(x.alloc.company_name || '')}</strong> sent artwork for booth <strong>${esc(code)}</strong>, ${esc(p ? p.label : panel)}${p ? ' (' + mm(p.w) + ' x ' + mm(p.h) + ' mm)' : ''}: ${esc(name)}, ${Math.round(buf.length / 1024).toLocaleString('en-IN')} KB.</p><p>Open it, then approve it or ask for a change, in Admin &rarr; Delhi booths.</p></div>`,
      { unsubscribe: false }).catch(() => {})
  })()
  try { c.executionCtx.waitUntil(note) } catch { await note }
  return c.json({ ok: true })
})

// ==================== REMINDERS: THE LOGO AND THE ARTWORK (17 Dec 2026) ====================
//
// The organiser, 17 Dec 2026, after the first Delhi booth was sold online (C3-02): "automate this
// process". The paid email already links the booth page, but nobody chased a company that never
// sent its files. The minute clock (POST /api/cron/tick -> delhiBoothArtTick) now emails the
// booth contact what is still missing, with the booth page link:
//   - 2 and 7 days after the sale, only while the logo is missing (the name board on the 3D floor
//     and in the app needs it now);
//   - 21 days after the sale, then 30 and 7 days before the deadline (ART_BY, or DESIGN_BY for
//     bare space), for anything missing: the logo, a wall with no file, a file sent back.
// At most one email a booth in NUDGE_GAP_DAYS, one email a minute in all, 9 am to 9 pm India.
// When several steps are due at once (the switch was off), only the latest is sent and the
// others are skipped: switching on never sends a pile. Nothing after the deadline. Booths of the
// Aegis group ([HOUSE]) and booths with no contact address are left out.
// Off until switched on in Admin -> Delhi booths (app_settings delhi_booth_art_reminders = 'on').
// "Ask for a change" on a file emails the company at once, switch or not: a person asked for it.
// State: app_settings delhi_booth_art_nudges, written by compare-and-swap, so of two clocks in
// the same minute one sends and the other does nothing. No migration.

const NUDGE_SWITCH = 'delhi_booth_art_reminders'
const NUDGE_LOG = 'delhi_booth_art_nudges'
const NUDGE_DAY = 86400000
const NUDGE_GAP_DAYS = 3
const NUDGE_RETRY_MIN = 60
const NUDGE_HAND_GAP_MIN = 60
const ART_BY_MS = Date.parse('2027-06-30T23:59:59+05:30')
const DESIGN_BY_MS = Date.parse('2027-06-15T23:59:59+05:30')
const NUDGE_EMAIL_RE = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/

export type NudgeStep = { id: string; logoOnly: boolean; at: (since: number, deadline: number) => number; words: string }
export const NUDGE_STEPS: NudgeStep[] = [
  { id: 'd2', logoOnly: true, at: (s) => s + 2 * NUDGE_DAY, words: '2 days after the sale' },
  { id: 'd7', logoOnly: true, at: (s) => s + 7 * NUDGE_DAY, words: '7 days after the sale' },
  { id: 'd21', logoOnly: false, at: (s) => s + 21 * NUDGE_DAY, words: '21 days after the sale' },
  { id: 'due30', logoOnly: false, at: (_s, d) => d - 30 * NUDGE_DAY, words: '30 days before the deadline' },
  { id: 'due7', logoOnly: false, at: (_s, d) => d - 7 * NUDGE_DAY, words: '7 days before the deadline' },
]
export type NudgeEntry = { since?: string; sent?: { step: string; at: string }[]; skipped?: string[]; failed_at?: string; error?: string }
export type NudgeMissing = { logo: boolean; walls: string[]; changes: { label: string; note: string }[] }
export type NudgeDecision =
  | { send: NudgeStep; skip: string[] }
  | { send: null; next: { step: string; at: number } | null; why: string }

// What is still missing for one booth. Pure.
export function nudgeMissing(panels: Panel[], files: Record<string, { state?: string; note?: string }>, hasLogo: boolean): NudgeMissing {
  const walls: string[] = []
  const changes: { label: string; note: string }[] = []
  for (const p of panels) {
    const f = files[p.id]
    if (!f) walls.push(p.label)
    else if (f.state === 'change') changes.push({ label: p.label, note: String(f.note || '') })
  }
  return { logo: !hasLogo, walls, changes }
}
export const nudgeMissingAny = (m: NudgeMissing) => m.logo || m.walls.length > 0 || m.changes.length > 0

// Which step to send now, or why none. Pure: the tests drive it with a clock.
export function nudgeDecide(e: NudgeEntry | undefined, since: number, deadline: number, m: NudgeMissing, now: number): NudgeDecision {
  if (!nudgeMissingAny(m)) return { send: null, next: null, why: 'everything is in' }
  if (now > deadline) return { send: null, next: null, why: 'the deadline has passed' }
  const sent = e?.sent || []
  const done = new Set([...sent.map((x) => x.step), ...(e?.skipped || [])])
  const open = NUDGE_STEPS.filter((s) => !done.has(s.id) && (!s.logoOnly || m.logo))
    .map((s) => ({ s, at: s.at(since, deadline) }))
    .sort((a, b) => a.at - b.at)
  const due = open.filter((x) => x.at <= now)
  const later = open.find((x) => x.at > now)
  const next = later ? { step: later.s.id, at: later.at } : null
  if (!due.length) return { send: null, next, why: next ? 'not due yet' : 'no reminder left' }
  const pick = due[due.length - 1]
  const last = Math.max(0, ...sent.map((x) => Date.parse(x.at) || 0))
  if (last && now - last < NUDGE_GAP_DAYS * NUDGE_DAY) {
    return { send: null, next: { step: pick.s.id, at: last + NUDGE_GAP_DAYS * NUDGE_DAY }, why: 'a reminder went in the last ' + NUDGE_GAP_DAYS + ' days' }
  }
  const failed = e?.failed_at ? Date.parse(e.failed_at) || 0 : 0
  if (failed && now - failed < NUDGE_RETRY_MIN * 60000) {
    return { send: null, next: { step: pick.s.id, at: failed + NUDGE_RETRY_MIN * 60000 }, why: 'the last send failed: ' + String(e?.error || 'no answer') }
  }
  return { send: pick.s, skip: due.slice(0, -1).map((x) => x.s.id) }
}

function nudgeParse(raw: string): Record<string, NudgeEntry> {
  try { const v = JSON.parse(raw || '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {} } catch { return {} }
}
async function nudgeRaw(c: any): Promise<string> {
  const r = await c.env.DB.prepare('SELECT value FROM app_settings WHERE key = ?').bind(NUDGE_LOG).first().catch(() => null) as any
  return r ? String(r.value || '') : ''
}
// Writes the log only if it is still what was read.
async function nudgeSwap(c: any, expectRaw: string, next: string): Promise<boolean> {
  const r = await c.env.DB.prepare(
    "UPDATE app_settings SET value = ?, updated_at = CURRENT_TIMESTAMP WHERE key = ? AND value = ?"
  ).bind(next, NUDGE_LOG, expectRaw).run()
  if ((r.meta?.changes ?? 0) > 0) return true
  if (expectRaw) return false
  const ins = await c.env.DB.prepare(
    "INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP) ON CONFLICT(key) DO NOTHING"
  ).bind(NUDGE_LOG, next).run()
  return (ins.meta?.changes ?? 0) > 0
}
// Read, change, swap; three tries. For the failure note and the hand send.
async function nudgeUpdate(c: any, id: string, f: (e: NudgeEntry) => NudgeEntry): Promise<boolean> {
  for (let i = 0; i < 3; i++) {
    const raw = await nudgeRaw(c)
    const log = nudgeParse(raw)
    log[id] = f(log[id] || {})
    if (await nudgeSwap(c, raw, JSON.stringify(log))) return true
  }
  return false
}

const nudgeUtc = (v: any): number => {
  const t = String(v || '').trim()
  if (!t) return 0
  const ms = Date.parse(/[zZ]|[+-]\d\d:?\d\d$/.test(t) ? t : t.replace(' ', 'T') + 'Z')
  return Number.isFinite(ms) ? ms : 0
}

export type NudgeBooth = {
  alloc_id: number; code: string; type_key: string; company: string; contact_name: string; email: string
  house: boolean; build: string; panels: Panel[]; missing: NudgeMissing; since: number; deadline: number; by: string
}
// Every sold Delhi booth with what it still lacks. Three reads in all (booths, every artwork row,
// nothing per booth), because the clock asks every minute.
async function nudgeBooths(c: any): Promise<NudgeBooth[]> {
  const live = await h.lifecycle(c).catch(() => false)
  let rows: any[] = []
  try {
    rows = ((await c.env.DB.prepare(
      `SELECT ba.id AS alloc_id, ba.company_name, ba.contact_name, ba.email, ba.notes, ba.created_at, ba.updated_at,
              b.code, b.type_key, e.logo_url, e.contact_email
         FROM booth_allocations ba JOIN booths b ON b.id = ba.booth_id
         LEFT JOIN exhibitors e ON e.id = ba.exhibitor_id
        WHERE ba.event_id = ? AND ba.status = 'confirmed'${live ? ' AND ba.released_at IS NULL' : ''}
        ORDER BY ba.id LIMIT 300`
    ).bind(DELHI_BOOTH_EVENT).all()).results || []) as any[]
  } catch (e: any) {
    if (!/no such (table|column)/i.test(String(e?.message || ''))) throw e
    return []
  }
  if (!rows.length) return []
  const arts = new Map<string, Art>()
  const artRows = ((await c.env.DB.prepare("SELECT key, value FROM app_settings WHERE key LIKE 'delhi_booth_art:%'").all().catch(() => ({ results: [] }))).results || []) as any[]
  for (const r of artRows) {
    const a = parseMeta(r.value)
    arts.set(String(r.key).slice(ART_KEY('').length), { logo: a.logo || null, files: a.files && typeof a.files === 'object' ? a.files : {} })
  }
  return rows.map((r) => {
    const code = String(r.code)
    const art = arts.get(code) || { logo: null, files: {} }
    const panels = boothPanels(code, String(r.type_key))
    const k = kindOf(r.type_key)
    const space = !!k && k.build === 'space'
    const addr = [r.email, r.contact_email].map((v) => String(v || '').trim().toLowerCase()).find((v) => NUDGE_EMAIL_RE.test(v)) || ''
    return {
      alloc_id: Number(r.alloc_id), code, type_key: String(r.type_key || ''), company: String(r.company_name || ''),
      contact_name: String(r.contact_name || ''), email: addr, house: /^\[HOUSE\]/.test(String(r.notes || '')),
      build: k ? k.build : '', panels,
      missing: nudgeMissing(panels, art.files, !!((art.logo && art.logo.url) || r.logo_url)),
      since: nudgeUtc(r.updated_at) || nudgeUtc(r.created_at) || Date.now(),
      deadline: space ? DESIGN_BY_MS : ART_BY_MS, by: space ? DESIGN_BY : ART_BY,
    }
  })
}

// The email: what is missing, the booth page button, the deadline.
async function nudgeEmail(c: any, b: NudgeBooth): Promise<{ subject: string; html: string }> {
  const link = await delhiBoothPageLink(c, b.alloc_id)
  const m = b.missing
  const name = boothName({ type_key: b.type_key, name: '' })
  const items: string[] = []
  if (m.logo) items.push('<strong>Your logo</strong>, for the name board on your booth. PNG, JPG or WebP, up to 5 MB. It shows on the 3D floor and in the app as soon as you send it.')
  if (m.walls.length) {
    items.push(b.build === 'space'
      ? '<strong>Your stand design</strong>: drawings with sizes and 3D views, as a PDF. We check it with the venue.'
      : '<strong>Artwork for ' + esc(m.walls.join(', ')) + '</strong>. Your booth page gives the exact print size of each.')
  }
  for (const ch of m.changes) items.push('<strong>A new file for ' + esc(ch.label) + '</strong>.' + (ch.note ? ' Our team asked: &ldquo;' + esc(ch.note) + '&rdquo;' : ''))
  const subject = m.logo
    ? 'Your logo for your booth at ' + EVENT_NAME
    : 'Artwork for your booth at ' + EVENT_NAME + ', due by ' + b.by
  const html = mail('Your booth: ' + (items.length > 1 ? 'a few things left' : 'one thing left'),
    `<p style="margin:0 0 10px;font-size:15px;color:#1E2140;">Hello ${esc(titledName(b.contact_name) || b.contact_name || 'there')},</p>` +
    P('Thank you for booking your ' + esc(name) + ' at ' + EVENT_NAME + '. To get ' + esc(b.company || 'your booth') + ' ready, we still need:') +
    `<ul style="margin:0 0 16px 18px;padding:0;font-size:14px;line-height:1.7;color:#444;">${items.map((l) => '<li style="margin:0 0 6px;">' + l + '</li>').join('')}</ul>` +
    BTN(link, 'Open your booth page') +
    P('Everything goes up on that page. ' + (b.build === 'space' ? 'Please send the design by ' : 'Please send the artwork by ') + esc(b.by) + '. Our team checks every file and tells you if anything needs a change.') +
    P('Questions? Reply to this email or call +91 89765 80367.'))
  return { subject, html }
}

// The minute clock's part. One email per call at most.
export async function delhiBoothArtTick(c: any): Promise<Record<string, any>> {
  if ((await h.settingValue(c, NUDGE_SWITCH).catch(() => '')) !== 'on') return { on: false, sent: 0 }
  const now = Date.now()
  const hour = new Date(now + 5.5 * 3600000).getUTCHours()
  if (hour < 9 || hour >= 21) return { on: true, sent: 0, waiting: 'outside 9 am to 9 pm India' }
  const booths = (await nudgeBooths(c)).filter((b) => !b.house && b.email)
  if (!booths.length) return { on: true, sent: 0, booths: 0 }
  const raw = await nudgeRaw(c)
  const log = nudgeParse(raw)
  // The sale time is kept the first time the clock sees a booth, so a later edit of the
  // allocation (which moves updated_at) never moves the reminders.
  let pinned = false
  for (const b of booths) {
    const id = String(b.alloc_id)
    if (!log[id] || !log[id].since) { log[id] = { ...(log[id] || {}), since: new Date(b.since).toISOString() }; pinned = true }
  }
  for (const b of booths) {
    const id = String(b.alloc_id)
    const e = log[id]
    const d = nudgeDecide(e, nudgeUtc(e.since) || b.since, b.deadline, b.missing, now)
    if (!d.send) continue
    const step = d.send.id
    const at = new Date(now).toISOString()
    log[id] = { ...e, sent: [...(e.sent || []), { step, at }], skipped: [...(e.skipped || []), ...d.skip], failed_at: undefined, error: undefined }
    // Marked before it is sent, and only if the log is still what was read.
    if (!(await nudgeSwap(c, raw, JSON.stringify(log)))) return { on: true, sent: 0, waiting: 'another clock is sending' }
    let res: any
    try {
      const em = await nudgeEmail(c, b)
      res = await h.sendEmail(c, b.email, em.subject, em.html, { unsubscribe: false })
    } catch (err: any) { res = { ok: false, error: String(err?.message || err) } }
    if (res && res.ok === false) {
      // Not counted: the same step is tried again in an hour.
      await nudgeUpdate(c, id, (x) => ({ ...x, sent: (x.sent || []).filter((s) => !(s.step === step && s.at === at)), failed_at: at, error: String(res.error || '').slice(0, 160) }))
      return { on: true, sent: 0, booth: b.code, error: res.error }
    }
    await h.audit(c, 'delhi.booth.art.reminder', 'booth', b.code,
      { to: b.email, step, skipped: d.skip.length ? d.skip : undefined, logo: b.missing.logo, walls: b.missing.walls.length, changes: b.missing.changes.length },
      { actor: 'automatic', kind: 'system' })
    return { on: true, sent: 1, booth: b.code, step }
  }
  if (pinned) await nudgeSwap(c, raw, JSON.stringify(log)).catch(() => false)
  return { on: true, sent: 0, booths: booths.length }
}

// For the desk: per booth, whom it goes to, what was sent, what comes next and why.
async function nudgeView(c: any): Promise<{ on: boolean; booths: Record<string, any> }> {
  const [on, booths, raw] = await Promise.all([h.settingValue(c, NUDGE_SWITCH).catch(() => ''), nudgeBooths(c), nudgeRaw(c)])
  const log = nudgeParse(raw)
  const now = Date.now()
  const out: Record<string, any> = {}
  for (const b of booths) {
    const e = log[String(b.alloc_id)]
    const sent = (e?.sent || []).map((s) => ({ step: s.step, at: s.at, words: s.step === 'hand' ? 'sent by hand' : (NUDGE_STEPS.find((x) => x.id === s.step)?.words || s.step) }))
    let next: any = null, why = ''
    if (b.house) why = 'Aegis group booth: no reminders'
    else if (!b.email) why = 'No contact email on this booth'
    else {
      const d = nudgeDecide(e, nudgeUtc(e?.since) || b.since, b.deadline, b.missing, now)
      if (d.send) { next = { step: d.send.id, at: new Date(now).toISOString(), words: d.send.words }; why = 'due now' }
      else {
        why = d.why
        const n = d.next
        // Held by the 3-day gap or a failed send: say that, not the step's own reason.
        const held = /^a reminder went/.test(d.why) ? NUDGE_GAP_DAYS + ' days after the last one' : /^the last send failed/.test(d.why) ? 'trying again after a failed send' : ''
        if (n) next = { step: n.step, at: new Date(n.at).toISOString(), words: held || NUDGE_STEPS.find((x) => x.id === n.step)?.words || '' }
      }
    }
    out[b.code] = { to: b.email, missing: b.missing, sent, next, why, failed: e?.failed_at ? { at: e.failed_at, error: e.error || '' } : null }
  }
  return { on: on === 'on', booths: out }
}

app.get('/api/admin/delhi-booths/reminders', async (c) => {
  c.header('Cache-Control', 'no-store')
  return c.json(await nudgeView(c))
})
app.post('/api/admin/delhi-booths/reminders', async (c) => {
  const b = await c.req.json().catch(() => ({})) as any
  const on = b.on === true || b.on === 'on' || b.on === 1
  await c.env.DB.prepare(
    "INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP"
  ).bind(NUDGE_SWITCH, on ? 'on' : 'off').run()
  await h.audit(c, 'delhi.booth.art.reminders', 'setting', NUDGE_SWITCH, { on })
  return c.json(await nudgeView(c))
})
// The email the booth would get now, exactly. Sends nothing.
app.get('/api/admin/delhi-booths/booth/:code/reminder', async (c) => {
  c.header('Cache-Control', 'no-store')
  const code = String(c.req.param('code')).toUpperCase()
  const b = (await nudgeBooths(c)).find((x) => x.code === code)
  if (!b) return c.json({ error: 'Booth ' + code + ' is not sold.' }, 404)
  if (!nudgeMissingAny(b.missing)) return c.json({ none: true, why: 'Everything is in: nothing to remind.' })
  const em = await nudgeEmail(c, b)
  return c.json({ to: b.email, subject: em.subject, html: em.html })
})
// Send one now, by hand. Counts as a reminder (the 3-day gap starts again).
app.post('/api/admin/delhi-booths/booth/:code/reminder', async (c) => {
  const code = String(c.req.param('code')).toUpperCase()
  const b = (await nudgeBooths(c)).find((x) => x.code === code)
  if (!b) return c.json({ error: 'Booth ' + code + ' is not sold.' }, 404)
  if (!b.email) return c.json({ error: 'This booth has no contact email. Add it in Admin -> Booths first.' }, 400)
  if (!nudgeMissingAny(b.missing)) return c.json({ error: 'Everything is in: nothing to remind.' }, 409)
  const e = nudgeParse(await nudgeRaw(c))[String(b.alloc_id)]
  const last = Math.max(0, ...(e?.sent || []).map((s) => Date.parse(s.at) || 0))
  if (last && Date.now() - last < NUDGE_HAND_GAP_MIN * 60000) return c.json({ error: 'A reminder went to ' + b.email + ' less than an hour ago.' }, 409)
  const em = await nudgeEmail(c, b)
  const res = await h.sendEmail(c, b.email, em.subject, em.html, { unsubscribe: false }).catch((err: any) => ({ ok: false, error: String(err?.message || err) }))
  if (res && res.ok === false) return c.json({ error: 'The email did not go: ' + String(res.error || 'no answer') }, 502)
  const at = new Date().toISOString()
  await nudgeUpdate(c, String(b.alloc_id), (x) => ({ ...x, since: x.since || new Date(b.since).toISOString(), sent: [...(x.sent || []), { step: 'hand', at }] }))
  await h.audit(c, 'delhi.booth.art.reminder', 'booth', code, { to: b.email, step: 'hand' })
  return c.json({ ok: true, to: b.email })
})

// "Ask for a change": the company hears at once (the art/:panel route calls this).
async function nudgeChangeEmail(c: any, code: string, label: string, note: string): Promise<string> {
  const b = (await nudgeBooths(c)).find((x) => x.code === code)
  if (!b || !b.email) return ''
  const link = await delhiBoothPageLink(c, b.alloc_id)
  const html = mail('Please send a new file',
    `<p style="margin:0 0 10px;font-size:15px;color:#1E2140;">Hello ${esc(titledName(b.contact_name) || b.contact_name || 'there')},</p>` +
    P('Thank you for the file for your <strong>' + esc(label) + '</strong>. Our team checked it and asked for one change:') +
    `<p style="margin:0 0 16px;padding:12px 14px;background:#fff7f0;border-left:3px solid #C84F00;font-size:14px;line-height:1.6;color:#1E2140;">${esc(note)}</p>` +
    P('Please send the new file from your booth page. It replaces the old one.') +
    BTN(link, 'Open your booth page') +
    P('Questions? Reply to this email or call +91 89765 80367.'))
  const res = await h.sendEmail(c, b.email, 'Please send a new file for your ' + label + ': ' + EVENT_NAME, html, { unsubscribe: false }).catch(() => ({ ok: false }))
  return res && res.ok === false ? '' : b.email
}
