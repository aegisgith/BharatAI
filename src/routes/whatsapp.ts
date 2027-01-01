import { Hono } from 'hono'
import { DESK_MIGRATION, REPLIES_KEY, RETRY_KEY, autoRetry, chatChange, chatShape, cleanReplies, deskChats, deskInbound, deskNotes, deskReady, deskReplyFor, deskReport, deskSetup, deskTeam,
  fetchMedia, inboundWords, laterTime, mediaFor, mediaResponse, owedSql, readReplies, saveChat, scheduleTimes, startDue } from './whatsapp-desk'
import more, { MORE_MIGRATION, batchLine, lineOfChats, lineOfMessages, linePhone, lineSeen, linesOn, moreAlert, moreFormAnswer, moreInbound, moreSetup, moreState, stopFlowFor, tidyRuns, type PayHooks } from './whatsapp-more'
export { isWaPayOrder, settleWaPayOrder, waPayCheckout, waPayResult } from './whatsapp-more'
import { titledName } from '../lib/greet'
import { fetchLink, linkProblem, typeOf } from '../lib/wa-link'
import { whatsappNumber, shownNumber, isNoEmail } from './team-guests'
import { pageUrl, hiddenPhotos, personFor as albumFor, NOT_ME, OPT_OUT, ATT_SENT, AUDIT_ACTION } from './photos'
import { photoLink } from './photo-store'
import { boothAlbumOf } from './exhibitor-photos'
import { repsFor, saveRep, sameName } from './photo-reps'
import { readTogether } from '../lib/read-together'
import { LIST_BLANKS, MIGRATION_0081, buttonCounts, listNames, listPeople, listRoutes, listsReady, noteTap, valsOf } from './whatsapp-lists'
import ATTENDEES from '../data/attendee-photos.json'
import PHOTO_CHECKS from '../data/photo-checks.json'

// Weaker face matches (check: true) go on WhatsApp only once someone has looked: the album
// was emailed (the email asks "have you checked?") or is on the eye-checked list. Albums on
// the hold list never go (24 Nov 2026: a3552 is someone else, the rest unsure).
const PHOTO_OK = new Set<string>((PHOTO_CHECKS as any).ok || [])
const PHOTO_HOLD = new Set<string>((PHOTO_CHECKS as any).hold || [])
async function emailedAlbums(c: any): Promise<Set<string>> {
  try { return new Set((await all(c, 'SELECT DISTINCT entity_id FROM admin_audit WHERE action = ?', ATT_SENT)).map((r: any) => String(r.entity_id))) } catch { return new Set() }
}
// Why an attendee album may not go on WhatsApp now, or ''.
function photoHeld(key: string, emailed: Set<string>): string {
  if (PHOTO_HOLD.has(key)) return 'held'
  const al = (ATTENDEES as any).albums?.[key]
  if (al && al.check && !PHOTO_OK.has(key) && !emailed.has(key)) return 'check'
  return ''
}

// ==================== WHATSAPP (23 Nov 2026) ====================
//
// The organiser: "build utility so we can send msg using whatsapp, photos, pass, social
// media creative". Until now the only WhatsApp in the platform was a wa.me link opened on
// a team member's own phone, one guest at a time (routes/team-guests.ts). This sends from
// the event's own WhatsApp Business number, through Meta's WhatsApp Cloud API.
//
// What can be sent (Admin -> WhatsApp, public/js/admin-whatsapp.js):
//   photos  each person found in the event photos gets one photo of themselves and a
//           button to their own album page (/photos/a<id>, routes/photos.ts)
//   pass    "your pass is ready" with a button that opens it
//   custom  a picture or an announcement the team writes (a social media creative, a
//           date, a thank-you), to everyone, to who came, to one pass, or to a pasted list
//   reply   an answer to someone who wrote to us (free text, for 24 hours after they wrote)
//
// How WhatsApp works, in four rules this file is built around:
// 1. We may only START a conversation with a message Meta has approved (a "template").
//    Each of ours is submitted from the screen and can be sent once Meta says APPROVED.
// 2. Free text is allowed only for 24 hours after the person last wrote to us.
// 3. A new number may write to a limited number of people a day (250 at first). We count
//    and hold the rest for tomorrow, so nothing fails for that reason.
// 4. Anyone can say STOP. We never write to them again, from any send.
//
// Sending: a bulk send writes one 'queued' row per person in wa_messages (migration 0065).
// The minute clock (POST /api/cron/tick -> whatsappTick) and the Admin page while it is
// open send them, a few a minute, only between 9 am and 9 pm in India. A row is claimed
// (queued -> sending) before the call to Meta, so two clocks cannot send one twice.
// Meta's webhook (POST /api/whatsapp/webhook) then reports delivered, read or failed, and
// brings replies in.
//
// Every button goes through /w/<row id>-<signature>, which notes the tap and sends them
// on; a pass button signs them in to the app there, for seven days after the send, as
// the links in our emails do.
//
// The five values from Meta are read from Worker secrets first (WHATSAPP_TOKEN,
// WHATSAPP_PHONE_ID, WHATSAPP_WABA_ID, WHATSAPP_APP_SECRET, WHATSAPP_APP_ID) and then
// from app_settings (whatsapp_token ...), where Admin -> WhatsApp -> Setup saves them.
// No route ever sends a value back: only whether each one is there.
// Every /api/admin/* route here is behind the admin middleware in index.tsx.

type Hooks = {
  audit?: (c: any, action: string, entity?: string, entityId?: any, detail?: any, actor?: { actor: string; kind: string }) => Promise<void>
  actor?: (c: any) => string
  account?: (c: any) => number // the signed-in staff account's id, 0 for the shared password
  columns?: (c: any) => Promise<Set<string>>
  passToken?: (c: any, id: number) => Promise<string>
  // The app link that signs this person in and opens `action` (index.tsx).
  signIn?: (c: any, eventId: number, email: string, action: string) => Promise<string>
  appUrl?: (c: any) => Promise<string>
  // The summit's pass page (/summit-pass/<token>) and each event's name (30 Nov 2026: the
  // admin's event tab; a summit pass is not in the Bharat AI app).
  summitPass?: (c: any, id: number) => Promise<string>
  eventName?: (id: number) => string
  // Delhi 2027 (25 Dec 2026): its pass is its own signed page (/delhi-pass/<token>), and Delhi has
  // its own rule for whose pass is confirmed. The same two its emails use, and its two days in words.
  delhiPass?: { ready: (a: any) => boolean; link: (c: any, id: number) => Promise<string>; days: string }
  // Networking alerts (6 Dec 2026): the events still to come, and the one-tap answer link
  // for a connection ('c') or meeting ('m') request (index.tsx, routes/networking-plus.ts).
  eventsAhead?: () => number[]
  netAnswerUrl?: (c: any, kind: 'c' | 'm', id: number, personId: number, ev: number) => Promise<string>
  // Bharti (15 Dec 2026, routes/bharti.ts): each text someone sends us, except STOP and START.
  // It joins a chat carried over from the website, and answers when Admin -> Bharti says so,
  // through reply(), which sends nothing to someone who said STOP.
  inbound?: (c: any, x: { from: string; text: string; name: string; type: string; reply: (text: string, image?: string, person?: boolean) => Promise<boolean> }) => Promise<any>
  // A payment asked for in a chat (24 Dec 2026, routes/whatsapp-more.ts): the checkout pages and emails of index.tsx.
  pay?: PayHooks
}
const DELHI_EVENT = 2
const SUMMIT_EVENT = 3
// Where the button of a TEST pass message goes: the event's own page. A test is typed to any
// number, and a real pass page carries that person's name and the QR code the desk scans.
const TEST_PASS_PAGE: Record<number, string> = { 1: 'https://bharataiinnovation.com/app', 2: 'https://bharataiinnovation.com/delhi', 3: 'https://aiagentssummit.org/' }
let hooks: Hooks = {}
export function configureWhatsapp(h: Hooks) { hooks = { ...hooks, ...h } }

const wa = new Hono<{ Bindings: any }>()
export { DESK_MIGRATION, MORE_MIGRATION }
const SITE = 'https://bharataiinnovation.com'
const GRAPH = 'https://graph.facebook.com'
export const DEFAULT_GRAPH_VERSION = 'v27.0'
export const FOOTER = 'Reply STOP to stop these messages'
export const DEFAULT_PER_MINUTE = 20
export const DEFAULT_DAILY_LIMIT = 250
export const DEFAULT_HOURS: [number, number] = [9, 21]
export const SIGN_IN_DAYS = 7
export const BATCH_MAX = 5000
const MIGRATION = 'npx wrangler d1 execute bharatai-production --remote --file=./migrations/0065_whatsapp.sql'

const one = async (c: any, sql: string, ...args: any[]) => (await c.env.DB.prepare(sql).bind(...args).first()) as any
const all = async (c: any, sql: string, ...args: any[]) => (((await c.env.DB.prepare(sql).bind(...args).all()) as any).results || []) as any[]
const run = async (c: any, sql: string, ...args: any[]) => (await c.env.DB.prepare(sql).bind(...args).run()) as any
const changed = (r: any) => Number(r?.meta?.changes ?? 0)
deskSetup({ one, all, run, changed })
const oneLine = (v: unknown, max: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max)
// amp_by: a team member working in AImailPilot (ampMake below). Nobody is signed in here then.
const ampWho = (c: any): string => { try { return String(c.get('amp_by') || '') } catch { return '' } }
const actorOf = (c: any) => { try { return ampWho(c) || (hooks.actor ? hooks.actor(c) : '') } catch { return '' } }
const note = async (c: any, action: string, id: any, detail: any) => { if (hooks.audit) { const by = ampWho(c); try { await hooks.audit(c, action, 'whatsapp', id, by ? { ...detail, by } : detail) } catch { /* a log line never fails a send */ } } }

// ---------- pure helpers (scripts/verify/smoke-whatsapp.mjs checks them through the routes) ----------

// The built-in messages. The name carries a version: Meta does not let an approved
// message's words change freely, so a new wording is a new name (_v2).
// A message's top part: a picture, a video, a PDF, a line of words, or nothing.
export type Header = { type: 'none' | 'image' | 'video' | 'document' | 'text'; url?: string; filename?: string; text?: string }
// A button: a link (each one's tap is noted), a call, or a quick reply that comes back as their answer.
export type Btn = { type: 'url' | 'phone' | 'reply' | 'form'; text: string; url?: string; phone?: string; form_id?: number; flow_id?: string }
export type Tpl = { name: string; builtin: boolean; kind: 'photos' | 'pass' | 'custom' | 'auto'; title: string; category: 'MARKETING' | 'UTILITY'; text: string;
  image: boolean; imageUrl: string; button: string; buttonUrl: string; samples: string[]; what: string
  lang: 'en' | 'hi'; header: Header; buttons: Btn[]; fields: string[]; greet: boolean; body: string }
export const BUILT_IN: Record<string, Tpl> = {
  bhai_event_photos_v1: { name: 'bhai_event_photos_v1', builtin: true, kind: 'photos', title: 'Your photos from the event', category: 'UTILITY',
    text: 'Hello {{1}}, we found {{2}} of you at Bharat AI Innovation 2026 in Mumbai. Tap the button to see them and save the ones you like.',
    image: true, imageUrl: '/images/og/gallery.jpg', button: 'See my photos', buttonUrl: '', samples: ['Asha', '12 photos'],
    what: 'One photo of the person, and a button to their own album.',
    lang: 'en', header: { type: 'image', url: '/images/og/gallery.jpg' }, buttons: [{ type: 'url', text: 'See my photos', url: '' }], fields: [], greet: true, body: '' },
  bhai_event_pass_v1: { name: 'bhai_event_pass_v1', builtin: true, kind: 'pass', title: 'Your pass is ready', category: 'UTILITY',
    text: 'Hello {{1}}, your {{2}} for {{3}} is ready. Tap the button to open it on your phone, and show the QR code at the entry desk.',
    image: false, imageUrl: '', button: 'Open my pass', buttonUrl: '', samples: ['Asha', 'Delegate Pass', 'Bharat AI Innovation 2026'],
    what: 'Tells them their pass is ready, with a button that opens it.',
    lang: 'en', header: { type: 'none' }, buttons: [{ type: 'url', text: 'Open my pass', url: '' }], fields: [], greet: true, body: '' },
  // The automatic messages (Admin -> WhatsApp -> Automatic). Each goes only when its rule is on.
  bhai_auto_enquiry_v1: { name: 'bhai_auto_enquiry_v1', builtin: true, kind: 'auto', title: 'Thank you for your enquiry', category: 'UTILITY',
    text: 'Hello {{1}}, thank you for writing to Bharat AI Innovation about {{2}}. Our team has your message and will get back to you soon. You can also reply here.',
    image: false, imageUrl: '', button: '', buttonUrl: '', samples: ['Asha', 'sponsorship'],
    what: 'Sent by itself to anyone who sends an enquiry with a mobile number.',
    lang: 'en', header: { type: 'none' }, buttons: [], fields: [], greet: true, body: '' },
  bhai_auto_delhi_paid_v1: { name: 'bhai_auto_delhi_paid_v1', builtin: true, kind: 'auto', title: 'Your Delhi 2027 pass is confirmed', category: 'UTILITY',
    text: 'Hello {{1}}, your {{2}} for Bharat AI Innovation Delhi 2027 is confirmed. See you on 28 and 29 July 2027 at Bharat Mandapam, New Delhi. Your entry pass comes closer to the event.',
    image: false, imageUrl: '', button: 'See Delhi 2027', buttonUrl: SITE + '/delhi', samples: ['Asha', 'Delegate Pass'],
    what: 'Sent by itself when a Delhi 2027 pass is paid for.',
    lang: 'en', header: { type: 'none' }, buttons: [{ type: 'url', text: 'See Delhi 2027', url: SITE + '/delhi' }], fields: [], greet: true, body: '' },
  bhai_auto_listing_live_v1: { name: 'bhai_auto_listing_live_v1', builtin: true, kind: 'auto', title: 'Your marketplace listing is live', category: 'UTILITY',
    text: 'Hello {{1}}, your listing {{2}} is now live on the Bharat AI Marketplace. Tap the button to see it and share it with your customers.',
    image: false, imageUrl: '', button: 'See my listing', buttonUrl: SITE + '/marketplace', samples: ['Asha', 'AI Copilot'],
    what: 'Sent by itself to the seller when the team approves their listing.',
    lang: 'en', header: { type: 'none' }, buttons: [{ type: 'url', text: 'See my listing', url: SITE + '/marketplace' }], fields: [], greet: true, body: '' },
  bhai_auto_listing_lead_v1: { name: 'bhai_auto_listing_lead_v1', builtin: true, kind: 'auto', title: 'A buyer asked about your product', category: 'UTILITY',
    text: 'Hello {{1}}, a buyer asked about {{2}} on the Bharat AI Marketplace. Tap the button to read the question and reply to them.',
    image: false, imageUrl: '', button: 'Read the question', buttonUrl: SITE + '/marketplace/dashboard#leads', samples: ['Asha', 'AI Copilot'],
    what: 'Sent by itself to the seller when a buyer asks about their listing. The buyer is not named in it.',
    lang: 'en', header: { type: 'none' }, buttons: [{ type: 'url', text: 'Read the question', url: SITE + '/marketplace/dashboard#leads' }], fields: [], greet: true, body: '' },
  bhai_auto_net_request_v1: { name: 'bhai_auto_net_request_v1', builtin: true, kind: 'auto', title: 'Someone asked to connect or meet', category: 'UTILITY',
    text: 'Hello {{1}}, {{2}} asked to {{3}} at {{4}}. Tap the button to answer. It takes one tap, and saying no is fine too.',
    image: false, imageUrl: '', button: 'Answer', buttonUrl: SITE + '/app#inbox', samples: ['Asha', 'Rahul Mehta, CIO at Example Bank', 'meet you', 'Bharat AI Innovation Delhi 2027'],
    what: 'Sent by itself to someone who said yes to WhatsApp, when another attendee asks to connect with them or meet them. At most one in 12 hours to a person.',
    lang: 'en', header: { type: 'none' }, buttons: [{ type: 'url', text: 'Answer', url: SITE + '/app#inbox' }], fields: [], greet: true, body: '' },
  // A Delhi booth approval (the organiser, 15 Dec 2026: "build option so approval can be sent with whatsapp
  // as well"). Sent by the team from the Delhi booth card on Inquiries. The size, never the booth number.
  bhai_booth_approved_v1: { name: 'bhai_booth_approved_v1', builtin: true, kind: 'auto', title: 'Your Delhi 2027 booth is approved', category: 'UTILITY',
    text: 'Hello {{1}}, {{2}} is approved to exhibit at Bharat AI Innovation Delhi 2027 with a {{3}}. The price is {{4}} including GST. Please pay by {{5}} to keep it: after that day the link stops working and the booth goes back on sale. Your reference is {{6}}. Tap the button to pay by card, UPI or net banking.',
    image: false, imageUrl: '', button: 'Pay for my booth', buttonUrl: '', samples: ['Asha', 'Acme AI', 'Startup Booth', '₹56,640', '20 December 2026', 'BHAI-INQ-00663'],
    what: 'Sent by the team from an approved Delhi booth application (Inquiries, the Delhi booth card): the booth size, the price with GST, the pay-by day and a button to the payment page. Never the booth number.',
    lang: 'en', header: { type: 'none' }, buttons: [{ type: 'url', text: 'Pay for my booth', url: '' }], fields: [], greet: true, body: '' },
  // A reply or a message the team types to one person (the organiser, 15 Dec 2026: "build sending reply, msg
  // through whatsapp on inqury, delagte registraion everywhare"): from an enquiry on the Inquiries desk, or to
  // the attendees ticked on Attendees. Within 24 hours of the person writing to us it goes as typed words instead.
  bhai_team_message_v1: { name: 'bhai_team_message_v1', builtin: true, kind: 'auto', title: 'A message from our team', category: 'UTILITY',
    text: 'Hello {{1}}, this is the Bharat AI Innovation team, writing about {{2}}.\n\n{{3}}\n\nYou can reply to this message with any question.',
    image: false, imageUrl: '', button: '', buttonUrl: '', samples: ['Asha', 'your enquiry BHAI-INQ-00663', 'Thank you for your interest in a Startup Booth at Delhi 2027. Our team will call you tomorrow at 11 am to go through the sizes and the price.'],
    what: 'Sent by the team to one person: a reply to an enquiry (Inquiries), or a message to the attendees ticked on Attendees. The team types the words.',
    lang: 'en', header: { type: 'none' }, buttons: [], fields: [], greet: true, body: '' },
}
export const TEAM_TPL = 'bhai_team_message_v1'
// Meta takes up to 1,024 letters in the whole message; the fixed words use about 130.
export const TEAM_TEXT_MAX = 850
export const BOOTH_TPL = 'bhai_booth_approved_v1'
export const TEMPLATE_FOR: Record<string, string> = { photos: 'bhai_event_photos_v1', pass: 'bhai_event_pass_v1' }

// The blanks a team member can put in a message besides the greeting, and how they read
// in Meta's sample. In the words they are written [Name], [Pass], [Event].
// The rest ([Company], [Amount], [Date] ...) come from a saved list's columns (whatsapp-lists.ts),
// in the words or in a button's link; someone without that value is left out.
export const FIELDS: Record<string, string> = { name: 'Asha', pass: 'Delegate Pass', event: 'Bharat AI Innovation 2026', ...LIST_BLANKS }
const TOKENS = '(' + Object.keys(FIELDS).join('|') + ')'
const TOKEN_RE = new RegExp('\\[' + TOKENS + '\\]', 'gi')
const TOKEN_LAST = new RegExp('\\[' + TOKENS + '\\]\\s*[.!?]?$', 'i'), TOKEN_FIRST = new RegExp('^\\[' + TOKENS + '\\]', 'i')
export const linkFor = (url: string, vals: Record<string, string>) => String(url || '').replace(TOKEN_RE, (_m, f) => encodeURIComponent(String(vals[String(f).toLowerCase()] ?? '')))
// The list columns a message cannot go without.
export function needsOf(t: Tpl): string[] {
  const link = (t.buttons || []).flatMap(b => [...String(b.url || '').matchAll(TOKEN_RE)].map(m => m[1].toLowerCase()))
  return [...new Set([...(t.fields || []), ...link])].filter(f => LIST_BLANKS[f] !== undefined)
}
export const GREETING: Record<string, string> = { en: 'Hello {{1}},\n\n', hi: 'नमस्ते {{1}},\n\n' }
export const FOOTERS: Record<string, string> = { en: 'Reply STOP to stop these messages', hi: 'ये संदेश बंद करने के लिए STOP लिखें' }
// Meta's rule: quick replies stay together; links and a call follow. The order Meta gets is
// the order of the button indexes when we send.
export function orderedButtons(list: Btn[]): Btn[] { return [...list.filter(b => b.type === 'reply'), ...list.filter(b => b.type === 'url'), ...list.filter(b => b.type === 'phone'), ...list.filter(b => b.type === 'form')] }

// A picture or announcement the team wrote, as a template. With greet, the words Meta
// approves start "Hello {{1}}," and [Name] / [Pass] / [Event] become the next blanks.
// `spec` (migration 0066) holds the language, a video, PDF or words on top, and the buttons.
export function customTpl(r: any): Tpl {
  let spec: any = {}
  try { spec = r.spec ? JSON.parse(r.spec) || {} : {} } catch { spec = {} }
  const lang: 'en' | 'hi' = spec.lang === 'hi' ? 'hi' : 'en'
  const greet = Number(r.greet ?? 1) === 1
  const body = String(r.body || '').trim()
  const fields: string[] = []
  let n = greet ? 1 : 0
  const numbered = body.replace(TOKEN_RE, (_m, f) => { fields.push(String(f).toLowerCase()); return '{{' + (++n) + '}}' })
  const header: Header = spec.header && ['image', 'video', 'document', 'text'].includes(spec.header.type) ? spec.header
    : r.image_url ? { type: 'image', url: String(r.image_url) } : { type: 'none' }
  const buttons: Btn[] = Array.isArray(spec.buttons) ? spec.buttons : r.button_text ? [{ type: 'url', text: String(r.button_text), url: String(r.button_url || '') }] : []
  const firstUrl = orderedButtons(buttons).find(b => b.type === 'url')
  return { name: String(r.name), builtin: false, kind: 'custom', title: String(r.title || r.name), category: String(r.category) === 'UTILITY' ? 'UTILITY' : 'MARKETING',
    text: (greet ? GREETING[lang] : '') + numbered, image: header.type === 'image', imageUrl: header.type === 'image' ? String(header.url || '') : '',
    button: firstUrl ? firstUrl.text : '', buttonUrl: firstUrl ? String(firstUrl.url || '') : '',
    samples: [...(greet ? [FIELDS.name] : []), ...fields.map(f => FIELDS[f])], what: '', lang, header, buttons, fields, greet, body }
}

// The words with the blanks filled, as the person reads them.
export function fill(text: string, params: string[]): string { return text.replace(/\{\{(\d+)\}\}/g, (_m, n) => String(params[Number(n) - 1] ?? '')) }

// A value for a blank: Meta refuses a new line, a tab or four spaces in a row.
export const blank = (v: unknown, max = 60) => oneLine(v, max) || '-'
export const photoWords = (n: number) => (n === 1 ? '1 photo' : n + ' photos')

// What we send Meta to have a message approved.
export function metaTemplate(t: Tpl, handle: string) {
  const comps: any[] = []
  const h = t.header?.type || (t.image ? 'image' : 'none')
  if (h === 'image' || h === 'video' || h === 'document') comps.push({ type: 'HEADER', format: h.toUpperCase(), example: { header_handle: [handle] } })
  else if (h === 'text' && t.header.text) comps.push({ type: 'HEADER', format: 'TEXT', text: String(t.header.text) })
  const body: any = { type: 'BODY', text: t.text }
  if (t.samples.length) body.example = { body_text: [t.samples] }
  comps.push(body, { type: 'FOOTER', text: FOOTERS[t.lang] || FOOTER })
  const list = orderedButtons(t.buttons || [])
  if (list.length) comps.push({ type: 'BUTTONS', buttons: list.map(b => b.type === 'reply' ? { type: 'QUICK_REPLY', text: b.text }
    : b.type === 'phone' ? { type: 'PHONE_NUMBER', text: b.text, phone_number: String(b.phone || '') }
    : b.type === 'form' ? { type: 'FLOW', text: b.text, flow_id: String(b.flow_id || ''), flow_action: 'navigate', navigate_screen: 'FORM' }
    : { type: 'URL', text: b.text, url: SITE + '/w/{{1}}', example: ['1-abc123def456'] }) })
  return { name: t.name, language: t.lang || 'en', category: t.category, components: comps }
}
// Where each link button sits among the buttons, and where it leads: the first link's
// tap is /w/<code>, the second's /w/<code>b1.
export function urlButtons(t: Tpl): { index: number; n: number; target: string }[] {
  const out: { index: number; n: number; target: string }[] = []
  orderedButtons(t.buttons || []).forEach((b, i) => { if (b.type === 'url') out.push({ index: i, n: out.length, target: String(b.url || '') }) })
  return out
}

export function formButtons(t: Tpl): { index: number; form_id: number }[] {
  const out: { index: number; form_id: number }[] = []
  orderedButtons(t.buttons || []).forEach((b, i) => { if (b.type === 'form' && b.form_id) out.push({ index: i, form_id: Number(b.form_id) }) })
  return out
}

// What we send Meta to send one message.
export function metaMessage(row: any, code: string) {
  let p: any = {}
  try { p = JSON.parse(row.payload || '{}') } catch { p = {} }
  const base = { messaging_product: 'whatsapp', recipient_type: 'individual', to: String(row.wa_number) }
  if (row.template) {
    const comps: any[] = []
    if (p.header?.type === 'video') comps.push({ type: 'header', parameters: [{ type: 'video', video: { link: p.header.link } }] })
    else if (p.header?.type === 'document') comps.push({ type: 'header', parameters: [{ type: 'document', document: { link: p.header.link, filename: String(p.header.filename || 'document.pdf') } }] })
    else if (p.image) comps.push({ type: 'header', parameters: [{ type: 'image', image: { link: p.image } }] })
    if (Array.isArray(p.params) && p.params.length) comps.push({ type: 'body', parameters: p.params.map((t: string) => ({ type: 'text', text: String(t) })) })
    if (Array.isArray(p.urls) && p.urls.length) {
      for (const u of p.urls) comps.push({ type: 'button', sub_type: 'url', index: String(u.index), parameters: [{ type: 'text', text: code + (u.n ? 'b' + u.n : '') }] })
    } else if (p.button) comps.push({ type: 'button', sub_type: 'url', index: '0', parameters: [{ type: 'text', text: code }] })
    // A button that opens a form: the token says which form, and which message it came with.
    for (const f of (Array.isArray(p.forms) ? p.forms : [])) comps.push({ type: 'button', sub_type: 'flow', index: String(f.index), parameters: [{ type: 'action', action: { flow_token: 'form:' + Number(f.form_id) + ':m' + String(row.id || 0) } }] })
    return { ...base, type: 'template', template: { name: row.template, language: { code: String(p.lang || 'en') }, components: comps } }
  }
  // Buttons, a list, a form or a pay button in an open chat (24 Dec 2026). p.text holds the same words for our own screen.
  if (p.interactive && typeof p.interactive === 'object') return { ...base, type: 'interactive', interactive: p.interactive }
  if (p.image) return { ...base, type: 'image', image: { link: p.image, caption: String(p.text || '').slice(0, 1024) } }
  return { ...base, type: 'text', text: { preview_url: false, body: String(p.text || '').slice(0, 4096) } }
}

// Meta's error numbers in plain words. stop: the fault is ours or the account's, so the
// send pauses and the person stays in the queue. soft: Meta is busy; the next minute
// tries again by itself. Anything else is about that one person.
// person: about that one person and never about the send, so it does not count towards
// "five in a row refused" (24 Nov 2026: Meta held back about 1 in 4 of the first photos).
// retry: worth sending again later ("Try again for these" on the send).
export const ERRORS: Record<number, { words: string; stop?: boolean; soft?: boolean; mine?: boolean; person?: boolean; retry?: boolean }> = {
  131026: { words: 'This number is not on WhatsApp, or their WhatsApp is too old to receive it.', person: true },
  131049: { words: 'WhatsApp held it back: this person has had many business messages lately. Try again in a day or two.', person: true, retry: true },
  131050: { words: 'This person has turned off marketing messages from businesses on WhatsApp.', person: true },
  130472: { words: 'Meta is running a trial that holds back some marketing messages to this number. Nothing to fix on our side: send it by email instead.', person: true },
  131047: { words: 'More than 24 hours have passed since they wrote to us, so a typed reply is not allowed. Send them an approved message instead.' },
  131056: { words: 'Too many messages to this one number in a short time. Try again later.' },
  131021: { words: 'That is our own WhatsApp number.' },
  132012: { words: 'WhatsApp did not accept the details for this person (their name has something unusual in it).' },
  131048: { words: 'WhatsApp is limiting how many messages our number may send. Open WhatsApp Manager and look at the number: it may have been reported.', stop: true },
  131064: { words: 'WhatsApp is limiting our number because of how its messages were classified. Open WhatsApp Manager to see why.', stop: true },
  // Meta's causes: no payment account, the card declined, the credit limit reached, the
  // account deleted or suspended, no time zone or currency. retry: the people it stopped
  // can be sent again once it is fixed.
  131042: { words: 'Meta could not charge for this message: no card is set up, the card was declined, or the credit limit was reached. Open WhatsApp Manager, then Payment settings, and fix it.', stop: true, retry: true },
  134011: { words: 'Meta is waiting for us to accept WhatsApp\'s payment terms. Open WhatsApp Manager and accept them.', stop: true },
  131037: { words: 'Our number has no approved display name, so WhatsApp will not send from it. Open WhatsApp Manager, then Phone numbers.', stop: true },
  131045: { words: 'Our number has a registration problem. Register it again in Setup, with its 6-digit PIN.', stop: true },
  131063: { words: 'Marketing messages are switched off for our number on Meta\'s side. Open WhatsApp Manager to switch them on.', stop: true },
  33: { words: 'Meta says our business phone number has been deleted. Open WhatsApp Manager and look at the number.', stop: true },
  3: { words: 'The access key from Meta is not allowed to send WhatsApp messages. Give the system user the two WhatsApp permissions and make a new key.', stop: true },
  131005: { words: 'The access key from Meta is not allowed to send WhatsApp messages. Give the system user the two WhatsApp permissions and make a new key.', stop: true },
  130497: { words: 'Our WhatsApp account may not send to people in this person\'s country.', person: true },
  130403: { words: 'This person is blocked on our WhatsApp number. Unblock them in WhatsApp Manager to send to them.', person: true },
  131053: { words: 'WhatsApp could not load the picture for this message. Tell the developer: it must be a JPG or a PNG.' },
  // From March 2027 Meta answers this, not 131049, when it holds back a marketing message.
  131066: { words: 'WhatsApp held it back: Meta judged this marketing message, or its price, not right for this person now. Try again in a day or two.', person: true, retry: true },
  131031: { words: 'Meta has locked the WhatsApp account. Open WhatsApp Manager to see why.', stop: true },
  368: { words: 'Meta has restricted the WhatsApp account for breaking a rule. Open WhatsApp Manager to see why.', stop: true },
  133010: { words: 'Our number is not registered with WhatsApp yet. Register it once in Setup, with a 6-digit PIN.', stop: true },
  133016: { words: 'Too many tries to register our number: Meta allows 10 in 3 days. Try again after 72 hours.', stop: true },
  133005: { words: 'That is not the PIN our number has. If nobody knows it, tick "I do not know the PIN" and choose a new one.' },
  133006: { words: 'Meta wants our number confirmed with a code first. Open WhatsApp Manager, then Phone numbers.' },
  133008: { words: 'Too many wrong PINs. Meta makes us wait before the next try: leave it for a few hours.' },
  133009: { words: 'The PIN was tried again too quickly. Wait a few minutes, then try once more.' },
  190: { words: 'The access key from Meta has expired or is wrong. Paste a new one in Setup.', stop: true },
  10: { words: 'The access key from Meta is not allowed to send WhatsApp messages. Give the system user the two WhatsApp permissions and make a new key.', stop: true },
  200: { words: 'The access key from Meta is not allowed to send WhatsApp messages. Give the system user the two WhatsApp permissions and make a new key.', stop: true },
  132000: { words: 'The message does not match what Meta approved. Tell the developer: the number of blanks differs.', stop: true, mine: true },
  132001: { words: 'Meta has not approved this message yet, or it has been removed.', stop: true, mine: true },
  132015: { words: 'Meta has paused this message because people reacted badly to it. It cannot be sent for now.', stop: true, mine: true },
  132016: { words: 'Meta has switched this message off for good. Write a new one.', stop: true, mine: true },
  130429: { words: 'Sending too fast for WhatsApp. It carries on by itself in a minute.', soft: true },
  80007: { words: 'Sending too fast for WhatsApp. It carries on by itself in a minute.', soft: true },
  131000: { words: 'WhatsApp had a problem of its own. It tries again by itself.', soft: true },
  131016: { words: 'WhatsApp is not available just now. It tries again by itself.', soft: true },
  131057: { words: 'The WhatsApp account is in maintenance. It tries again by itself.', soft: true },
  2494100: { words: 'The WhatsApp account is in maintenance. It tries again by itself.', soft: true },
  4: { words: 'Our Meta app made too many calls just now. It carries on by itself in a minute.', soft: true },
}
// The refusals about our account (a way to pay, a lock, the key, the number): one of these
// stops every send, not just one message, so the desk shows it in red at the top.
export const ACCOUNT_CODES = Object.keys(ERRORS).map(Number).filter(k => ERRORS[k].stop && !ERRORS[k].mine)
// Held back for now, worth trying again on another day.
export const RETRY_CODES = Object.keys(ERRORS).map(Number).filter(k => ERRORS[k].retry)
export function errorWords(code: number, message: string): string {
  const e = ERRORS[code]
  return e ? e.words : (oneLine(message, 220) || 'WhatsApp refused this message.') + (code > 0 ? ' (WhatsApp error ' + code + ')' : '')
}

export const STOP_RE = /^\s*(stop|stop messages?|unsubscribe|opt\s*-?\s*out|band karo|बंद|बंद करो)\s*[.!]*\s*$/i
export const START_RE = /^\s*(start|subscribe|unstop)\s*[.!]*\s*$/i

// India's hour of the day, 0 to 23.
export const indiaHour = (now = Date.now()) => new Date(now + 5.5 * 3600000).getUTCHours()
export function hoursOf(v: string): [number, number] {
  const m = /^(\d{1,2})-(\d{1,2})$/.exec(String(v || '').trim())
  if (!m) return DEFAULT_HOURS
  const a = Number(m[1]), b = Number(m[2])
  return a >= 0 && b <= 24 && a < b ? [a, b] : DEFAULT_HOURS
}
// TIER_250 -> 250, TIER_2K -> 2000, TIER_UNLIMITED -> 100000 (ours: more than we will ever send in a day).
export function tierNumber(tier: unknown): number {
  const t = String(tier || '').toUpperCase().replace(/^TIER_/, '')
  if (t === 'UNLIMITED') return 100000
  const m = /^(\d+)(K?)$/.exec(t)
  return m ? Number(m[1]) * (m[2] ? 1000 : 1) : 0
}

// ---------- our name in people's chats (27 Dec 2026) ----------
// People saw +91 91373 69984 at the top of our messages, not our name, though Meta had
// approved it, the business is verified and the daily limit is 2,000. Meta's page on display
// names: once a name is approved, the number is registered AGAIN (POST /<phone>/register) so
// that WhatsApp uses it; a CHANGED name has 14 days for that. Meta writes this for a changed
// name and does not say whether a first name needs it too. Ours was never registered again:
// our register route refused a number that was already connected. So this is the step that is
// left to try, not a promise. A person who saved our number always sees what they saved.
export type NameState = { state: 'unknown' | 'waiting' | 'refused' | 'limit' | 'apply' | 'applied'; name: string; words: string }
export function nameState(ck: any, applied: any): NameState {
  const up = (v: any) => String(v || '').toUpperCase()
  const name = String(ck?.name || ''), now = up(ck?.name_status), next = String(ck?.new_name || ''), nextIs = next ? up(ck?.new_name_status) : ''
  const out = (state: NameState['state'], n: string, words: string): NameState => ({ state, name: n, words })
  if (nextIs === 'APPROVED') return out('apply', next, 'Meta has approved the new name. WhatsApp uses it only after our number is registered again, within 14 days of the approval.')
  if (nextIs === 'PENDING_REVIEW') return out('waiting', next, 'Meta is still looking at the new name. Press "Check the connection" again tomorrow.')
  if (nextIs === 'DECLINED') return out('refused', next, 'Meta said no to the new name. Open WhatsApp Manager, then Phone numbers, to see why and send another.')
  if (!now) return out('unknown', name, 'Press "Check the connection" to ask Meta about our name.')
  if (now === 'DECLINED' || now === 'EXPIRED') return out('refused', name, now === 'EXPIRED' ? 'The approval of our name has run out. Open WhatsApp Manager, then Phone numbers, and send the name again.' : 'Meta said no to our name. Open WhatsApp Manager, then Phone numbers, to see why and send another.')
  if (now !== 'APPROVED') {
    const small = Number(ck?.daily_limit || 0) > 0 && Number(ck.daily_limit) < 2000
    return small ? out('limit', name, 'Meta reviews our name by itself once our daily limit is 2,000. It is ' + Number(ck.daily_limit) + ' now. Verifying the business in Meta Business settings raises it.')
      : out('waiting', name, 'Meta has not approved our name yet. Open WhatsApp Manager, then Phone numbers, to see where it stands.')
  }
  if (applied?.name && applied.name === name) return out('applied', name, 'The name was sent to WhatsApp. Send yourself a message to see it. Someone who saved our number sees what they saved.')
  return out('apply', name, 'Meta has approved the name. If phones still show our number, send the name to WhatsApp here: our number is registered again, which is how Meta says an approved name is put in use. Not done from here yet.')
}
const NAME_APPLIED = 'whatsapp_name_applied'
const appliedName = (cfg: { set: Record<string, string> }) => { try { return JSON.parse(cfg.set[NAME_APPLIED] || 'null') } catch { return null } }

async function hmacHex(secret: string, msg: string): Promise<string> {
  const enc = new TextEncoder()
  const k = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const s = new Uint8Array(await crypto.subtle.sign('HMAC', k, enc.encode(msg)))
  return Array.from(s).map(b => b.toString(16).padStart(2, '0')).join('')
}
function sameText(a: string, b: string): boolean {
  if (!a || a.length !== b.length) return false
  let d = 0
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return d === 0
}
const linkSecret = (c: any) => String(c.env?.WHATSAPP_LINK_SECRET || c.env?.SESSION_SECRET || c.env?.SIGNING_SECRET || c.env?.ADMIN_SECRET || '')
// The end of every button link: the row and a signature, so a link cannot be guessed.
export async function codeFor(c: any, id: number | string): Promise<string> {
  const s = linkSecret(c)
  return s ? `${id}-${(await hmacHex(s, 'wa:' + id)).slice(0, 12)}` : ''
}
// What Meta is told to say back when it first calls the webhook. Ours to choose, so it
// is made from the server's own secret: one value less for the organiser to carry.
export async function verifyToken(c: any): Promise<string> {
  const own = String(c.env?.WHATSAPP_VERIFY_TOKEN || '').trim()
  if (own) return own
  const s = String(c.env?.SIGNING_SECRET || c.env?.ADMIN_SECRET || c.env?.SESSION_SECRET || '')
  return s ? 'bhai' + (await hmacHex(s, 'wa-webhook-verify')).slice(0, 24) : ''
}

// ---------- the five values from Meta, and our own settings ----------

type Cfg = { token: string; phoneId: string; wabaId: string; appSecret: string; appId: string; version: string; from: Record<string, string>; set: Record<string, string> }
const VALUES: [keyof Cfg & string, string, string][] = [
  ['token', 'WHATSAPP_TOKEN', 'whatsapp_token'], ['phoneId', 'WHATSAPP_PHONE_ID', 'whatsapp_phone_id'], ['wabaId', 'WHATSAPP_WABA_ID', 'whatsapp_waba_id'],
  ['appSecret', 'WHATSAPP_APP_SECRET', 'whatsapp_app_secret'], ['appId', 'WHATSAPP_APP_ID', 'whatsapp_app_id']]
async function loadCfg(c: any): Promise<Cfg> {
  const set: Record<string, string> = {}
  try { for (const r of await all(c, "SELECT key, value FROM app_settings WHERE key LIKE 'whatsapp%'")) set[String(r.key)] = String(r.value ?? '') } catch { /* no settings table */ }
  const cfg: any = { from: {}, set, version: /^v\d{1,3}\.\d$/.test(set.whatsapp_graph_version || '') ? set.whatsapp_graph_version : DEFAULT_GRAPH_VERSION }
  for (const [name, env, key] of VALUES) {
    const e = String(c.env?.[env] || '').trim(), s = String(set[key] || '').trim()
    cfg[name] = e || s
    cfg.from[name] = e ? 'secret' : s ? 'saved' : ''
  }
  return cfg as Cfg
}
const connected = (cfg: Cfg) => !!(cfg.token && cfg.phoneId)
const numberSetting = (cfg: Cfg, key: string, dflt: number, min: number, max: number) => {
  const n = parseInt(String(cfg.set[key] ?? ''), 10)
  return Number.isFinite(n) && n >= min && n <= max ? n : dflt
}
const saveSetting = (c: any, key: string, value: string) => run(c,
  "INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at", key, value)

let tablesThere = false
async function ready(c: any): Promise<boolean> {
  if (tablesThere) return true
  try { await Promise.all([one(c, 'SELECT 1 FROM wa_messages LIMIT 1'), one(c, 'SELECT 1 FROM wa_templates LIMIT 1')]); tablesThere = true } catch { tablesThere = false }
  return tablesThere
}
const notReady = (c: any) => c.json({ ready: false, error: 'The WhatsApp tables are not in the database yet. Run migration 0065 once.', command: MIGRATION }, 409)

// ---------- talking to Meta ----------

type GraphOut = { ok: boolean; status: number; json: any; code: number; message: string }
async function graph(cfg: Cfg, method: string, path: string, body?: any, extra: { raw?: any; headers?: Record<string, string>; scheme?: string; timeoutMs?: number } = {}): Promise<GraphOut> {
  const url = /^https:/.test(path) ? path : `${GRAPH}/${cfg.version}/${path.replace(/^\//, '')}`
  const ctl = new AbortController()
  const timer = setTimeout(() => ctl.abort(), extra.timeoutMs || 12000)
  try {
    const headers: Record<string, string> = { Authorization: `${extra.scheme || 'Bearer'} ${cfg.token}`, ...(extra.headers || {}) }
    if (body !== undefined && extra.raw === undefined) headers['Content-Type'] = 'application/json'
    const res = await fetch(url, { method, headers, body: extra.raw !== undefined ? extra.raw : body !== undefined ? JSON.stringify(body) : undefined, signal: ctl.signal })
    const json: any = await res.json().catch(() => ({}))
    const e = json?.error
    if (!res.ok || e) return { ok: false, status: res.status, json, code: Number(e?.code || 0), message: oneLine(e?.error_data?.details || e?.error_user_msg || e?.message || 'HTTP ' + res.status, 300) }
    return { ok: true, status: res.status, json, code: 0, message: '' }
  } catch (err: any) {
    return { ok: false, status: 0, json: {}, code: -1, message: err?.name === 'AbortError' ? 'WhatsApp did not answer in time.' : 'WhatsApp could not be reached.' }
  } finally { clearTimeout(timer) }
}

// Sends one row that is already claimed ('sending'). Never throws.
async function deliver(c: any, cfg: Cfg, row: any, line?: string): Promise<{ ok: boolean; code: number; words: string; stop: boolean; soft: boolean; mine: boolean }> {
  // Which of our numbers it leaves from (24 Dec 2026): the main one unless a second number is switched on.
  const from = await linePhone(c, cfg, row, line).catch(() => cfg.phoneId)
  const r = await graph(cfg, 'POST', `${from}/messages`, metaMessage(row, await codeFor(c, row.id)))
  if (r.ok) {
    const id = String(r.json?.messages?.[0]?.id || '')
    await run(c, "UPDATE wa_messages SET status = 'sent', wamid = ?, sent_at = datetime('now'), updated_at = datetime('now'), error = NULL, error_code = NULL WHERE id = ? AND status = 'sending'", id || null, row.id)
    return { ok: true, code: 0, words: '', stop: false, soft: false, mine: false }
  }
  const e = ERRORS[r.code] || {}
  // No answer at all (a timeout, a dropped line): Meta may or may not have it, so it is
  // never sent again by itself.
  const soft = !!e.soft || (r.status >= 500 && r.code !== -1)
  return { ok: false, code: r.code, words: errorWords(r.code, r.message), stop: !!e.stop, soft, mine: !!e.mine }
}
const failRow = (c: any, id: number, words: string, code: number) =>
  run(c, "UPDATE wa_messages SET status = 'failed', error = ?, error_code = ?, updated_at = datetime('now') WHERE id = ?", words, code || null, id)

// One message now: a test, a reply, a single person. The row is written and sent in one go.
async function sendNow(c: any, cfg: Cfg, row: Record<string, any>, line?: string): Promise<{ ok: boolean; id: number; error?: string }> {
  const cols = Object.keys(row)
  const ins = await run(c, `INSERT INTO wa_messages (${cols.join(', ')}, status, updated_at) VALUES (${cols.map(() => '?').join(', ')}, 'sending', datetime('now'))`, ...cols.map(k => row[k] ?? null))
  const id = Number(ins?.meta?.last_row_id || 0)
  const out = await deliver(c, cfg, { ...row, id }, line)
  if (out.ok) return { ok: true, id }
  await failRow(c, id, out.words, out.code)
  return { ok: false, id, error: out.words }
}

// ---------- templates ----------

async function templateRows(c: any): Promise<any[]> { return all(c, 'SELECT * FROM wa_templates ORDER BY builtin DESC, created_at DESC, name') }
function shapeTemplates(rows: any[]): any[] {
  const by = new Map(rows.map(r => [String(r.name), r]))
  const out: any[] = []
  const shape = (t: Tpl, r: any) => ({ name: t.name, builtin: t.builtin, kind: t.kind, title: t.title, what: t.what, category: t.category, text: t.text, footer: FOOTERS[t.lang] || FOOTER,
    image: t.image, image_url: t.imageUrl, button: t.button, button_url: t.buttonUrl, samples: t.samples, preview: fill(t.text, t.samples),
    lang: t.lang, header: t.header, buttons: orderedButtons(t.buttons || []), greet: t.greet, body: t.body,
    needs: needsOf(t), status: String(r?.status || 'draft'), meta_category: r?.meta_category || '', rejected_reason: r?.rejected_reason || '', submitted_at: r?.submitted_at || '', created_at: r?.created_at || '' })
  for (const t of Object.values(BUILT_IN)) out.push(shape(t, by.get(t.name)))
  for (const r of rows) if (!Number(r.builtin) && !BUILT_IN[String(r.name)]) out.push(shape(customTpl(r), r))
  return out
}
async function templateBy(c: any, name: string): Promise<{ tpl: Tpl; row: any } | null> {
  const row = await one(c, 'SELECT * FROM wa_templates WHERE name = ?', name).catch(() => null)
  if (BUILT_IN[name]) return { tpl: BUILT_IN[name], row }
  return row ? { tpl: customTpl(row), row } : null
}
// What Meta says about each of our messages, copied into wa_templates.
async function refreshTemplates(c: any, cfg: Cfg): Promise<string> {
  if (!cfg.token || !cfg.wabaId) return ''
  const r = await graph(cfg, 'GET', `${cfg.wabaId}/message_templates?fields=name,status,category,rejected_reason,language&limit=250`)
  if (!r.ok) return errorWords(r.code, r.message)
  const mine = new Set((await templateRows(c)).map(x => String(x.name)))
  for (const t of (r.json?.data || []) as any[]) {
    const name = String(t.name || '')
    if (!/^(en|hi)/i.test(String(t.language || 'en'))) continue
    if (BUILT_IN[name] && !mine.has(name)) { await run(c, "INSERT OR IGNORE INTO wa_templates (name, builtin, title, category, status) VALUES (?, 1, ?, ?, 'draft')", name, BUILT_IN[name].title, BUILT_IN[name].category); mine.add(name) }
    if (!mine.has(name)) continue
    const why = String(t.rejected_reason || '')
    await run(c, "UPDATE wa_templates SET status = ?, meta_id = ?, meta_category = ?, rejected_reason = ?, updated_at = datetime('now') WHERE name = ?",
      String(t.status || 'PENDING'), String(t.id || '') || null, String(t.category || '') || null, why && why !== 'NONE' ? why : null, name)
  }
  return ''
}
// The picture's bytes: one we hold (the uploads bucket) or one of the site's own files.
async function pictureBytes(c: any, url: string): Promise<{ bytes: ArrayBuffer; type: string } | null> {
  try {
    if (url.startsWith('/api/uploads/')) {
      const obj = c.env.UPLOADS ? await c.env.UPLOADS.get(url.slice('/api/uploads/'.length)) : null
      if (!obj) return null
      return { bytes: await obj.arrayBuffer(), type: obj.httpMetadata?.contentType || MEDIA_TYPE[(/\.([a-z0-9]+)$/i.exec(url)?.[1] || 'jpg').toLowerCase()] || 'image/jpeg' }
    }
    const req = new Request(SITE + url)
    const res = c.env.ASSETS ? await c.env.ASSETS.fetch(req) : await fetch(req)
    if (!res.ok) return null
    return { bytes: await res.arrayBuffer(), type: /\.png$/i.test(url) ? 'image/png' : 'image/jpeg' }
  } catch { return null }
}
// The files a message may carry on top: WhatsApp's own limits, and what the file is.
const MEDIA_TYPE: Record<string, string> = { jpg: 'image/jpeg', png: 'image/png', mp4: 'video/mp4', pdf: 'application/pdf' }
const MEDIA_RULE: Record<string, { ext: string; header: Header['type']; max: number; words: string }> = {
  'image/jpeg': { ext: 'jpg', header: 'image', max: 5 * 1024 * 1024, words: 'a picture (5 MB at most)' },
  'image/png': { ext: 'png', header: 'image', max: 5 * 1024 * 1024, words: 'a picture (5 MB at most)' },
  'video/mp4': { ext: 'mp4', header: 'video', max: 16 * 1024 * 1024, words: 'a video (MP4, 16 MB at most)' },
  'application/pdf': { ext: 'pdf', header: 'document', max: 15 * 1024 * 1024, words: 'a PDF (15 MB at most)' },
}
const MEDIA_URL_RE = /^\/api\/uploads\/whatsapp\/[a-f0-9]{20}\.(jpg|png|mp4|pdf)$/
// Meta wants a sample of the picture, video or PDF uploaded to it before it reviews a message that has one.
async function uploadSample(c: any, cfg: Cfg, url: string): Promise<{ handle?: string; error?: string }> {
  const pic = await pictureBytes(c, url)
  if (!pic) return { error: 'The file on top of the message could not be read. Add it again.' }
  let appId = cfg.appId
  if (!appId) { const d = await graph(cfg, 'GET', `debug_token?input_token=${encodeURIComponent(cfg.token)}`); appId = String(d.json?.data?.app_id || '') }
  if (!appId) { const a = await graph(cfg, 'GET', 'app?fields=id'); appId = String(a.json?.id || '') }
  if (!appId) return { error: 'Meta needs the App ID for a message with a picture. Paste it in Setup (Meta: App settings, Basic).' }
  const start = await graph(cfg, 'POST', `${appId}/uploads?file_name=sample.${MEDIA_RULE[pic.type]?.ext || 'jpg'}&file_length=${pic.bytes.byteLength}&file_type=${encodeURIComponent(pic.type)}`, undefined, { scheme: 'OAuth', timeoutMs: 30000 })
  const session = String(start.json?.id || '')
  if (!start.ok || !session) return { error: 'Meta did not take the picture: ' + errorWords(start.code, start.message) }
  const up = await graph(cfg, 'POST', `${session}`, undefined, { raw: pic.bytes, scheme: 'OAuth', headers: { file_offset: '0', 'Content-Type': 'application/octet-stream' }, timeoutMs: 60000 })
  const handle = String(up.json?.h || '')
  return up.ok && handle ? { handle } : { error: 'Meta did not take the picture: ' + errorWords(up.code, up.message) }
}

// ---------- who gets it ----------

type AttAlbum = { group: number; came: boolean; check: boolean; photos: string[]; best: string[] }
const ATT = ATTENDEES as unknown as { albums: Record<string, AttAlbum> }
type Person = { attendee_id: number | null; person: string; name: string; number: string; params: string[]; image: string; target: string; signin?: { email: string; action: string }; text: string; vals?: Record<string, string> }
type Built = { people: Person[]; skipped: Record<string, number>; error?: string }
export type Spec = { kind: string; template?: string; event?: number; audience?: string; list?: string; only_new?: boolean; attendee_id?: number; number?: string; name?: string; only_yes?: boolean }
const SKIP_WORDS: Record<string, string> = { no_mobile: 'have no mobile number', bad_number: 'have a mobile number that is not complete', stopped: 'asked us to stop on WhatsApp',
  unsubscribed: 'unsubscribed from our updates', already: 'were already sent this', no_photo: 'have no photo left to show', no_value: 'have nothing on their list for a blank in this message', no_yes: 'have not ticked yes to our WhatsApp updates', photo_no: 'asked us not to match their photos', twice: 'share a number with someone above',
  held: 'have albums the team is not sure are them (held back)', check: 'are weaker matches nobody has looked at yet (send them from After the Event once checked)',
  held_recently: 'were held back by WhatsApp in the last day (too many business messages lately): use "Try again for these" on that send tomorrow' }
// Numbers Meta held back (131049) in the last 24 hours: sending again so soon only gets them
// held back again (24 Nov 2026: a second photos send at 10 am went to the same 55, 51 refused).
async function heldRecently(c: any): Promise<Set<string>> {
  try { return new Set((await all(c, "SELECT DISTINCT wa_number FROM wa_messages WHERE direction = 'out' AND status = 'failed' AND error_code = 131049 AND updated_at > datetime('now', '-1 day')")).map(r => String(r.wa_number))) } catch { return new Set() }
}

async function sentAlready(c: any, spec: Spec, tpl: Tpl): Promise<Set<string>> {
  try {
    const rows = spec.kind === 'custom'
      ? await all(c, "SELECT DISTINCT wa_number FROM wa_messages WHERE direction = 'out' AND test = 0 AND status NOT IN ('failed', 'skipped', 'cancelled') AND template = ?", tpl.name)
      : await all(c, "SELECT DISTINCT wa_number FROM wa_messages WHERE direction = 'out' AND test = 0 AND status NOT IN ('failed', 'skipped', 'cancelled') AND kind = ? AND event_id = ?", spec.kind, Number(spec.event || 1))
    return new Set(rows.map(r => String(r.wa_number)))
  } catch { return new Set() }
}
async function stoppedNumbers(c: any): Promise<Set<string>> {
  try { return new Set((await all(c, 'SELECT wa_number FROM wa_contacts WHERE opted_out_at IS NOT NULL')).map(r => String(r.wa_number))) } catch { return new Set() }
}

// The event a pass message names. Delhi's days are in it: its passes go out months ahead.
async function passEvent(c: any, eventId: number): Promise<string> {
  const ev = await one(c, 'SELECT title FROM events WHERE id = ?', eventId).catch(() => null)
  const name = (hooks.eventName && hooks.eventName(eventId)) || ev?.title || 'Bharat AI Innovation'
  return blank(eventId === DELHI_EVENT && hooks.delhiPass ? name + ' (' + hooks.delhiPass.days + ')' : name, 60)
}
// "your Exhibitor for ... is ready" reads badly: a badge that is not called a pass becomes one.
const passWords = (badge: unknown): string => { const b = oneLine(badge, 35) || 'pass'; return blank(/\b(pass|badge)\b/i.test(b) ? b : b + ' Pass', 40) }

// Everyone a send would reach, each with their own words, picture and link, and a count
// of everyone left out and why. links: false only counts (no signing, no extra reads).
async function build(c: any, spec: Spec, tpl: Tpl, links = true): Promise<Built> {
  const eventId = Number(spec.event || 1)
  const skipped: Record<string, number> = {}
  const skip = (why: string) => { skipped[why] = (skipped[why] || 0) + 1 }
  const people: Person[] = []
  const stopped = await stoppedNumbers(c)
  const already = spec.only_new === false ? new Set<string>() : await sentAlready(c, spec, tpl)
  // One person chosen by hand (a reply, Attendees, After the Event) is the team's call.
  const recent = spec.attendee_id || spec.audience === 'one' ? new Set<string>() : await heldRecently(c)
  const seen = new Set<string>()
  const cols = hooks.columns ? await hooks.columns(c).catch(() => new Set<string>()) : new Set<string>()
  const has = (col: string) => !cols.size || cols.has(col)
  // The checks every send shares. Returns the number as WhatsApp wants it, or ''.
  const numberFor = (a: any, checkConsent: boolean): string => {
    const raw = String(a.mobile || '').trim()
    if (!raw) { skip('no_mobile'); return '' }
    const n = whatsappNumber(raw)
    if (!n) { skip('bad_number'); return '' }
    if (stopped.has(n)) { skip('stopped'); return '' }
    if (checkConsent && (a.unsubscribed_at || String(a.marketing_consent ?? '') === '0')) { skip('unsubscribed'); return '' }
    if (already.has(n)) { skip('already'); return '' }
    if (recent.has(n)) { skip('held_recently'); return '' }
    if (seen.has(n)) { skip('twice'); return '' }
    seen.add(n)
    return n
  }
  const consent = (has('unsubscribed_at') ? ', unsubscribed_at' : '') + (has('marketing_consent') ? ', marketing_consent' : '')
  const greet = (name: unknown) => blank(titledName(name) || 'there', 60)
  const one1 = spec.attendee_id ? ' AND id = ' + Math.floor(Number(spec.attendee_id)) : ''

  if (spec.kind === 'photos') {
    const keys = Object.keys(ATT.albums || {})
    const ids = keys.map(k => Number(k.slice(1))).filter(n => Number.isInteger(n) && n > 0 && (!spec.attendee_id || n === Number(spec.attendee_id)))
    const rowsById = new Map<number, any>()
    for (let i = 0; i < ids.length; i += 90) {
      const ch = ids.slice(i, i + 90)
      for (const a of await all(c, `SELECT id, name, email, mobile${consent} FROM attendees WHERE event_id = 1 AND id IN (${ch.map(() => '?').join(',')})`, ...ch)) rowsById.set(Number(a.id), a)
    }
    const out = new Set<string>(), notMe = new Map<string, Set<string>>()
    try {
      for (const r of await all(c, 'SELECT action, entity_id, detail FROM admin_audit WHERE action IN (?, ?)', NOT_ME, OPT_OUT)) {
        const k = String(r.entity_id)
        if (r.action === OPT_OUT) { out.add(k); continue }
        try { const d = JSON.parse(r.detail || '{}'); if (d.photo) { const s = notMe.get(k) || new Set<string>(); s.add(String(d.photo)); notMe.set(k, s) } } catch { /* not JSON */ }
      }
    } catch { /* no audit table */ }
    const hidden = await hiddenPhotos(c)
    const emailed = await emailedAlbums(c)
    const chosen: { p: Person; pick: string[] }[] = []
    for (const id of ids) {
      const key = 'a' + id, al = ATT.albums[key], a = rowsById.get(id)
      if (!a || !al) continue // no longer registered
      if (out.has(key)) { skip('photo_no'); continue }
      const held = photoHeld(key, emailed)
      if (held) { skip(held); continue }
      const no = notMe.get(key)
      const keep = (d: string) => !(no && no.has(d)) && !(hidden && hidden.has(d))
      const mine = (al.photos || []).filter(keep)
      if (!mine.length) { skip('no_photo'); continue }
      const n = numberFor(a, true)
      if (!n) continue
      const params = [greet(a.name), photoWords(mine.length)]
      chosen.push({ p: { attendee_id: id, person: key, name: String(a.name || ''), number: n, params, image: '', target: '', text: fill(tpl.text, params) },
        pick: [...(al.best || []).filter(keep), ...mine].slice(0, 6) })
    }
    if (links && chosen.length) {
      // One read for every picture, then each link is signed for its own person.
      const want = [...new Set(chosen.flatMap(x => x.pick))], pid = new Map<string, string>()
      try {
        for (let i = 0; i < want.length; i += 90) {
          const ch = want.slice(i, i + 90)
          for (const r of await all(c, `SELECT pid, drive_id FROM event_photos WHERE event_id = 1 AND hidden = 0 AND drive_id IN (${ch.map(() => '?').join(',')})`, ...ch)) pid.set(String(r.drive_id), String(r.pid))
        }
      } catch { /* no event_photos table: nobody has a picture to send */ }
      for (const x of chosen) {
        const d = x.pick.find(q => pid.has(q))
        if (!d) { skip('no_photo'); continue }
        x.p.image = await photoLink(c, pid.get(d)!, 'm', x.p.person)
        x.p.target = await pageUrl(c, x.p.person)
        if (!x.p.image || !/[?&]k=[0-9a-f]+/.test(x.p.target)) { skip('no_photo'); continue }
        people.push(x.p)
      }
    } else for (const x of chosen) people.push(x.p)
    return { people, skipped }
  }

  if (spec.kind === 'pass') {
    const title = await passEvent(c, eventId)
    const delhi = eventId === DELHI_EVENT ? hooks.delhiPass : undefined
    if (eventId === DELHI_EVENT && !delhi) return { people, skipped, error: 'Delhi passes cannot be sent from this server.' }
    const rule = delhi ? ', payment_status' + (has('main_event') ? ', main_event' : '') + (has('entry_status') ? ', entry_status' : '') : ''
    const where = delhi ? "payment_status IN ('paid', 'waived')" : "payment_status IN ('paid', 'waived')" + (has('main_event') ? ' AND main_event = 1' : '') + (has('entry_status') ? " AND COALESCE(entry_status, '') <> 'waitlisted'" : '')
      // The summit: a Buyer or Investor Pass is a pass once the team has confirmed it.
      + (eventId === SUMMIT_EVENT ? " AND (COALESCE(badge_type, '') NOT IN ('Buyer Pass', 'Investor Pass') OR EXISTS (SELECT 1 FROM admin_audit au WHERE au.action = 'summit.confirm' AND CAST(au.entity_id AS TEXT) = CAST(attendees.id AS TEXT)))" : '')
    const appUrl = hooks.appUrl ? await hooks.appUrl(c).catch(() => SITE + '/app') : SITE + '/app'
    for (const a of await all(c, `SELECT id, name, email, mobile, badge_type, registration_source${consent}${rule} FROM attendees WHERE event_id = ? AND ${where}${one1} ORDER BY id`, eventId)) {
      if (delhi && !delhi.ready(a)) continue // not confirmed: the page itself would not open
      const n = numberFor(a, false) // their own pass: a service message, sent even to someone who left the mailing list
      if (!n) continue
      const params = [greet(a.name), passWords(a.badge_type), title]
      const p: Person = { attendee_id: Number(a.id), person: '', name: String(a.name || ''), number: n, params, image: '', target: '', text: fill(tpl.text, params) }
      const src = String(a.registration_source || '')
      if (delhi) p.target = links ? await delhi.link(c, Number(a.id)) : SITE
      else if (eventId === SUMMIT_EVENT && hooks.summitPass) p.target = links ? await hooks.summitPass(c, Number(a.id)) : SITE
      else if (isNoEmail(a.email) || /^(team|exhibitor):/.test(src)) p.target = links && hooks.passToken ? `${SITE}/pass/${await hooks.passToken(c, Number(a.id))}` : SITE
      else { p.target = `${appUrl}?email=${encodeURIComponent(String(a.email || ''))}&action=download-pass`; p.signin = { email: String(a.email || ''), action: 'download-pass' } }
      people.push(p)
    }
    return { people, skipped }
  }

  // A picture or an announcement. Its blanks: the greeting, then [Name] [Pass] [Event] in order.
  const evRow = (tpl.fields || []).includes('event') ? await one(c, 'SELECT title FROM events WHERE id = ?', eventId).catch(() => null) : null
  const evTitle = blank((hooks.eventName && hooks.eventName(eventId)) || evRow?.title || 'Bharat AI Innovation', 60)
  const needs = needsOf(tpl)
  // A blank from a list is never guessed: nobody gets "Amount due: -".
  const lacks = (vals: Record<string, string>) => needs.some(f => !String(vals[f] || '').trim())
  const mk = (id: number | null, name: string, n: string, pass = '', vals: Record<string, string> = {}): Person => {
    const params = [...(tpl.greet ? [greet(name)] : []),
      ...(tpl.fields || []).map(f => f === 'pass' ? blank(pass || 'pass', 40) : f === 'event' ? evTitle : LIST_BLANKS[f] !== undefined ? blank(vals[f], 80) : greet(name))]
    const v = { ...vals, name, pass, event: evTitle }
    return { attendee_id: id, person: '', name, number: n, params, image: tpl.imageUrl ? SITE + tpl.imageUrl : '', target: linkFor(tpl.buttonUrl, v), text: fill(tpl.text, params), vals: v }
  }
  const aud = String(spec.audience || 'everyone')
  // Everyone who ticked "Send me updates on WhatsApp" on one of our forms: that tick is
  // their yes, so an email unsubscribe does not leave them out (STOP still does).
  if (aud === 'said_yes') {
    for (const [n, y] of await yesNumbers(c)) {
      if (needs.length) { skip('no_value'); continue }
      const num = numberFor({ mobile: '+' + n }, false)
      if (num) people.push(mk(null, oneLine(y.name, 80), num))
    }
    return { people, skipped }
  }
  // A list the team keeps (Admin -> WhatsApp -> Lists). Being on it is the team's word, not the
  // person's yes: with only_yes, the ones who never ticked our box are left out.
  if (aud.startsWith('saved:')) {
    const list = await listPeople(c, Number(aud.slice(6)))
    if (!list) return { people, skipped, error: 'That list is not here any more. Choose another.' }
    const yes = spec.only_yes ? await yesNumbers(c) : null
    for (const p of list) {
      if (yes && !yes.has(p.number)) { skip('no_yes'); continue }
      if (lacks(p.vals)) { skip('no_value'); continue }
      const n = numberFor({ mobile: '+' + p.number }, false)
      if (n) people.push(mk(null, p.name, n, '', p.vals))
    }
    return { people, skipped }
  }
  if (aud === 'list') {
    for (const line of String(spec.list || '').split(/\r?\n/).slice(0, BATCH_MAX)) {
      if (!line.trim()) continue
      const m = /(\+?\d[\d\s().-]{7,}\d)/.exec(line)
      const name = oneLine(line.replace(m ? m[1] : '', '').replace(/[,;|\t]+/g, ' '), 80)
      if (needs.length) { skip('no_value'); continue }
      const n = numberFor({ mobile: m ? m[1] : 'x' }, false)
      if (n) people.push(mk(null, name, n))
    }
    return { people, skipped }
  }
  if (aud === 'one' && spec.number) {
    const n = numberFor({ mobile: spec.number }, false)
    // One person by hand: what our lists know about them fills the blanks.
    const known = n && needs.length ? await valsOf(c, n) : { name: '', vals: {} as Record<string, string> }
    if (n && lacks(known.vals)) skip('no_value')
    else if (n) people.push(mk(null, oneLine(spec.name, 80) || known.name, n, '', known.vals))
    return { people, skipped }
  }
  let where = has('main_event') ? 'a.main_event = 1' : '1 = 1'
  const args: any[] = [eventId]
  const cameSql = (withTable: boolean) => 'a.checked_in_at IS NOT NULL' + (withTable ? ' OR EXISTS (SELECT 1 FROM checkins ck WHERE ck.attendee_id = a.id)' : '')
  const paidOnly = " AND a.payment_status IN ('paid', 'waived')"
  const run1 = async (withTable: boolean) => {
    let w = where
    if (aud === 'came') w += ` AND (${cameSql(withTable)})`
    else if (aud === 'not_came') w += ` AND NOT (${cameSql(withTable)})`
    else if (aud.startsWith('pass:')) { w += ' AND a.badge_type = ?' + (/^visitor/i.test(aud.slice(5)) ? '' : paidOnly); if (args.length === 1) args.push(aud.slice(5)) }
    else if (aud !== 'everyone' && aud !== 'one') throw new Error('audience')
    return all(c, `SELECT a.id, a.name, a.mobile, a.badge_type${needs.includes('company') ? ', a.company' : ''}${consent.replace(/, /g, ', a.')} FROM attendees a WHERE a.event_id = ? AND ${w}${one1.replace('AND id', 'AND a.id')} ORDER BY a.id`, ...args)
  }
  let rows: any[]
  try { rows = await run1(true) } catch (e: any) {
    if (e?.message === 'audience') return { people, skipped, error: 'Choose who gets it.' }
    rows = await run1(false) // a database without the daily check-in table (migration 0051)
  }
  for (const a of rows) {
    const vals: Record<string, string> = a.company ? { company: oneLine(a.company, 80) } : {}
    if (lacks(vals)) { skip('no_value'); continue }
    const n = numberFor(a, true)
    if (n) people.push(mk(Number(a.id), String(a.name || ''), n, String(a.badge_type || ''), vals))
  }
  return { people, skipped }
}
const skippedWords = (s: Record<string, number>) => Object.keys(s).filter(k => s[k] > 0).map(k => ({ why: k, n: s[k], words: SKIP_WORDS[k] || k }))
const rowFor = (p: Person, spec: Spec, tpl: Tpl, by: string, extra: Record<string, any> = {}) => ({
  event_id: Number(spec.event || 1), direction: 'out', kind: spec.kind, wa_number: p.number, attendee_id: p.attendee_id, person: p.person, name: p.name.slice(0, 120), template: tpl.name,
  payload: JSON.stringify({ params: p.params, image: p.image, button: tpl.button ? 1 : 0, text: p.text, ...(p.signin ? { signin: p.signin } : {}),
    ...(tpl.lang && tpl.lang !== 'en' ? { lang: tpl.lang } : {}),
    // A video or a PDF on top is the same for everyone: it is the team's own file.
    ...(tpl.header && (tpl.header.type === 'video' || tpl.header.type === 'document') && tpl.header.url ? { header: { type: tpl.header.type, link: SITE + tpl.header.url, filename: tpl.header.filename || '' } } : {}),
    ...(!tpl.builtin && urlButtons(tpl).length ? { urls: urlButtons(tpl).map(u => ({ index: u.index, n: u.n, target: linkFor(u.target, p.vals || {}) })) } : {}),
    ...(!tpl.builtin && formButtons(tpl).length ? { forms: formButtons(tpl) } : {}) }),
  target_url: p.target, created_by: by, ...extra })

// ---------- a Delhi booth approval, one person, now (routes/delhi-booths.ts) ----------

export type BoothWa = { name: string; company: string; booth: string; total: string; payBy: string; ref: string; link: string }
export const boothWaParams = (o: BoothWa) => [blank(titledName(o.name) || o.name || o.company, 60), blank(o.company || o.name, 80), blank(o.booth, 60), blank(o.total, 30), blank(o.payBy, 40), blank(o.ref, 30)]
// Sends the approval on WhatsApp from our number. Refuses in words: not connected, Meta has not approved
// the message yet, a number that is not complete, a number that asked us to stop.
export async function whatsappBoothApproval(c: any, inquiryId: number, number: unknown, o: BoothWa, by: string): Promise<{ ok: true; id: number; number: string } | { ok: false; error: string; why: string }> {
  if (!(await ready(c))) return { ok: false, why: 'tables', error: 'WhatsApp is not set up in the database yet (migration 0065).' }
  const cfg = await loadCfg(c)
  const got = await templateBy(c, BOOTH_TPL)
  const no = refuseSend(cfg, got?.row)
  if (no) return { ok: false, why: connected(cfg) ? 'approval' : 'connect', error: no }
  const wa = whatsappNumber(number)
  if (!wa) return { ok: false, why: 'number', error: 'That mobile number is not complete. Type it with the country code, for example +91 98200 12345.' }
  if ((await stoppedNumbers(c)).has(wa)) return { ok: false, why: 'stopped', error: 'This number asked us to stop messages on WhatsApp. Send the link by email, or call them.' }
  if (!/^https:\/\//.test(o.link)) return { ok: false, why: 'link', error: 'There is no payment link to send.' }
  const params = boothWaParams(o)
  const p: Person = { attendee_id: null, person: 'inq:' + inquiryId, name: String(o.name || o.company || ''), number: wa, params, image: '', target: o.link, text: fill(BUILT_IN[BOOTH_TPL].text, params) }
  const sent = await sendNow(c, cfg, rowFor(p, { kind: 'booth', event: 2 }, got!.tpl, by))
  return sent.ok ? { ok: true, id: sent.id, number: shownNumber(wa) } : { ok: false, why: 'meta', error: sent.error || 'WhatsApp did not take it.' }
}
export type BoothWaState = { connected: boolean; template: string; last: null | { id: number; number: string; status: string; error: string; at: string; sent_at: string; delivered_at: string; read_at: string; clicked_at: string } }
// For the booth card: can our number send it, and the last booth message to this application.
export async function whatsappBoothState(c: any, inquiryId: number): Promise<BoothWaState> {
  if (!(await ready(c))) return { connected: false, template: 'tables', last: null }
  const cfg = await loadCfg(c)
  const got = await templateBy(c, BOOTH_TPL)
  const r = await one(c, "SELECT id, wa_number, status, error, created_at, sent_at, delivered_at, read_at, clicked_at FROM wa_messages WHERE direction = 'out' AND kind = 'booth' AND person = ? ORDER BY id DESC LIMIT 1", 'inq:' + inquiryId).catch(() => null)
  return { connected: connected(cfg), template: String(got?.row?.status || 'draft'),
    last: r ? { id: Number(r.id), number: shownNumber(String(r.wa_number || '')), status: String(r.status || ''), error: String(r.error || ''), at: r.created_at || '', sent_at: r.sent_at || '', delivered_at: r.delivered_at || '', read_at: r.read_at || '', clicked_at: r.clicked_at || '' } : null }
}
// For the desk's rows: the last booth message to each application.
export async function whatsappBoothMarks(c: any): Promise<Map<string, { status: string; read: boolean; clicked: boolean; at: string }>> {
  const out = new Map<string, any>()
  try {
    for (const r of await all(c, "SELECT person, status, read_at, clicked_at, created_at FROM wa_messages WHERE direction = 'out' AND kind = 'booth' AND person LIKE 'inq:%' ORDER BY id")) {
      out.set(String(r.person).slice(4), { status: String(r.status || ''), read: !!r.read_at, clicked: !!r.clicked_at, at: r.created_at || '' })
    }
  } catch { /* no WhatsApp tables */ }
  return out
}

// ---------- a message the team types to one person (Inquiries reply, Attendees) ----------

export type TeamMsg = { number: unknown; name: string; about: string; text: string; person?: string; attendeeId?: number | null; eventId?: number; kind: 'enquiry' | 'team' }
export type TeamWaState = { connected: boolean; template: string; open: boolean; stopped: boolean; number: string }
// The words as the person reads them when we may type freely (they wrote in the last 24 hours).
export const teamTypedText = (name: string, text: string) => 'Hello ' + (titledName(name) || name || 'there') + ',\n\n' + String(text || '').trim() + '\n\nTeam Bharat AI Innovation'
// Can our number send a typed message to this number now, and would the approved one go instead.
export async function whatsappTeamState(c: any, number: unknown): Promise<TeamWaState> {
  const n = whatsappNumber(number)
  if (!(await ready(c))) return { connected: false, template: 'tables', open: false, stopped: false, number: n ? shownNumber(n) : '' }
  const cfg = await loadCfg(c)
  const got = await templateBy(c, TEAM_TPL)
  const k = n ? await one(c, "SELECT opted_out_at, CASE WHEN last_in_at > datetime('now', '-1 day') THEN 1 ELSE 0 END AS open FROM wa_contacts WHERE wa_number = ?", n).catch(() => null) : null
  return { connected: connected(cfg), template: String(got?.row?.status || 'draft'), open: Number(k?.open || 0) === 1, stopped: !!k?.opted_out_at, number: n ? shownNumber(n) : '' }
}
// Sends it now. Typed words when they wrote to us in the last 24 hours (WhatsApp's rule); otherwise the
// approved message bhai_team_message_v1, with the words on one line (Meta refuses a new line in a blank).
export async function whatsappTeamMessage(c: any, o: TeamMsg, by: string): Promise<{ ok: true; id: number; number: string; typed: boolean } | { ok: false; error: string; why: string }> {
  if (!(await ready(c))) return { ok: false, why: 'tables', error: 'WhatsApp is not set up in the database yet (migration 0065).' }
  const text = String(o.text || '').trim()
  if (!text) return { ok: false, why: 'empty', error: 'Type the message first.' }
  const cfg = await loadCfg(c)
  if (!connected(cfg)) return { ok: false, why: 'connect', error: 'Our WhatsApp number is not connected yet. Admin, WhatsApp, Setup.' }
  const wa = whatsappNumber(o.number)
  if (!wa) return { ok: false, why: 'number', error: 'That mobile number is not complete. Type it with the country code, for example +91 98200 12345.' }
  const k = await one(c, "SELECT opted_out_at, CASE WHEN last_in_at > datetime('now', '-1 day') THEN 1 ELSE 0 END AS open FROM wa_contacts WHERE wa_number = ?", wa).catch(() => null)
  if (k?.opted_out_at) return { ok: false, why: 'stopped', error: 'This number asked us to stop messages on WhatsApp. Write by email, or call them.' }
  const base = { event_id: Number(o.eventId || 1), direction: 'out', kind: o.kind, wa_number: wa, attendee_id: o.attendeeId ?? null, person: o.person || '', name: oneLine(o.name, 120), created_by: by }
  if (Number(k?.open || 0) === 1) {
    await stopFlowFor(c, wa).catch(() => null)
    const sent = await sendNow(c, cfg, { ...base, template: '', payload: JSON.stringify({ text: teamTypedText(o.name, text).slice(0, 4096) }) })
    return sent.ok ? { ok: true, id: sent.id, number: shownNumber(wa), typed: true } : { ok: false, why: 'meta', error: sent.error || 'WhatsApp did not take it.' }
  }
  const got = await templateBy(c, TEAM_TPL)
  const no = refuseSend(cfg, got?.row)
  if (no) return { ok: false, why: 'approval', error: String(got?.row?.status || '') === 'REJECTED'
    ? 'Meta turned down the message "A message from our team". Admin, WhatsApp, Messages says why. Until then use "From my own WhatsApp".'
    : 'They have not written to us on WhatsApp in the last 24 hours, so WhatsApp needs our approved message "A message from our team", and Meta has not approved it yet. Send it for approval once: Admin, WhatsApp, Messages. Until then use "From my own WhatsApp".' }
  const line = oneLine(text, 100000)
  if (line.length > TEAM_TEXT_MAX) return { ok: false, why: 'long', error: 'WhatsApp takes up to ' + TEAM_TEXT_MAX + ' letters in this message; this one has ' + line.length + '. Make it shorter, or use "From my own WhatsApp".' }
  const params = [blank(titledName(o.name) || o.name || 'there', 60), blank(o.about || 'your registration', 80), line]
  const sent = await sendNow(c, cfg, { ...base, template: TEAM_TPL, payload: JSON.stringify({ params, image: '', button: 0, text: fill(BUILT_IN[TEAM_TPL].text, params) }) })
  return sent.ok ? { ok: true, id: sent.id, number: shownNumber(wa), typed: false } : { ok: false, why: 'meta', error: sent.error || 'WhatsApp did not take it.' }
}
// The last messages the team sent to one enquiry (person 'inq:<id>') or one attendee, newest first.
export async function whatsappTeamSent(c: any, where: { person?: string; attendeeId?: number }): Promise<any[]> {
  if (!(await ready(c))) return []
  const rows = where.person
    ? await all(c, "SELECT id, wa_number, template, status, error, created_at, sent_at, delivered_at, read_at, created_by FROM wa_messages WHERE direction = 'out' AND kind IN ('enquiry', 'booth') AND person = ? ORDER BY id DESC LIMIT 10", where.person).catch(() => [])
    : await all(c, "SELECT id, wa_number, template, status, error, created_at, sent_at, delivered_at, read_at, created_by FROM wa_messages WHERE direction = 'out' AND attendee_id = ? ORDER BY id DESC LIMIT 10", Number(where.attendeeId)).catch(() => [])
  return rows.map(r => ({ id: Number(r.id), number: shownNumber(String(r.wa_number || '')), how: r.template ? 'approved' : 'typed', status: String(r.status || ''), error: String(r.error || ''),
    at: r.created_at || '', sent_at: r.sent_at || '', delivered_at: r.delivered_at || '', read_at: r.read_at || '', by: String(r.created_by || '') }))
}

// ---------- the queue ----------

async function usedToday(c: any): Promise<number> {
  const r = await one(c, "SELECT COUNT(DISTINCT wa_number) AS n FROM wa_messages WHERE direction = 'out' AND template <> '' AND own = 0 AND sent_at > datetime('now', '-1 day')").catch(() => null)
  return Number(r?.n || 0)
}
async function pauseBatches(c: any, words: string, batchId: number | null) {
  const stamp = "status = 'paused', note = ?"
  if (batchId) await run(c, `UPDATE wa_batches SET ${stamp} WHERE id = ? AND status = 'running'`, words, batchId)
  else await run(c, `UPDATE wa_batches SET ${stamp} WHERE status = 'running'`, words)
}

// Sends what is waiting. Called every minute by the clock and by the Admin page while it
// is open; the per-minute number holds whoever calls.
export async function whatsappTick(c: any, o: { budgetMs?: number } = {}): Promise<any> {
  if (!(await ready(c))) return { ready: false }
  const cfg = await loadCfg(c)
  if (!connected(cfg)) return { connected: false }
  if (cfg.set.whatsapp_sending === 'off') return { off: true }
  const started = Date.now(), budget = Math.min(25000, Math.max(1000, o.budgetMs || 20000))
  await run(c, "UPDATE wa_messages SET status = 'failed', error = ?, updated_at = datetime('now') WHERE status = 'sending' AND updated_at < datetime('now', '-10 minutes')",
    'No answer came back from WhatsApp for this one. Check with the person before sending it again.')
  // Sends set for later whose time has come, files still to be fetched, and (when switched
  // on) the people Meta held back a day ago. A fault in one never stops the sending.
  const due = await startDue(c).catch(() => 0)
  await tidyRuns(c).catch(() => null)
  await fetchMedia(c, cfg, (p) => graph(cfg, 'GET', p)).catch(() => 0)
  const again = cfg.set[RETRY_KEY] === 'on' ? await autoRetry(c, RETRY_CODES).catch(() => 0) : 0
  // The automatic messages join the queue first; a fault in one never stops the sending.
  const auto = await runAutomations(c, cfg).catch(() => ({} as Record<string, number>))
  const perMinute = numberSetting(cfg, 'whatsapp_per_minute', DEFAULT_PER_MINUTE, 1, 60)
  const daily = numberSetting(cfg, 'whatsapp_daily_limit', DEFAULT_DAILY_LIMIT, 1, 1000000)
  const [from, to] = hoursOf(cfg.set.whatsapp_hours || '')
  const h = indiaHour()
  const open = h >= from && h < to
  const lastMinute = Number((await one(c, "SELECT COUNT(*) AS n FROM wa_messages WHERE direction = 'out' AND batch_id IS NOT NULL AND sent_at > datetime('now', '-60 seconds')"))?.n || 0)
  let used = await usedToday(c)
  let room = Math.max(0, perMinute - lastMinute)
  const out = { sent: 0, failed: 0, skipped: 0, held_for_tomorrow: 0, outside_hours: !open, paused: '', auto, started: due, tried_again: again }
  // One person's message (no bulk send behind it) goes at any hour and is never counted
  // against the minute; a bulk send's go inside the hours, up to the day's number.
  const rows = await all(c, `SELECT m.*, b.status AS batch_status FROM wa_messages m LEFT JOIN wa_batches b ON b.id = m.batch_id
     WHERE m.direction = 'out' AND m.status = 'queued' AND (m.batch_id IS NULL OR b.status = 'running')
     ORDER BY (m.batch_id IS NOT NULL), m.id LIMIT ?`, perMinute + 10)
  const stopped = rows.length ? await stoppedNumbers(c) : new Set<string>()
  // A photos row already waiting in a bulk send is checked again here, so an album held
  // back after the send was started never goes.
  const emailed = rows.some(r => r.kind === 'photos' && r.batch_id != null) ? await emailedAlbums(c) : new Set<string>()
  const fails = new Map<number, number>()
  for (const row of rows) {
    if (Date.now() - started > budget) break
    const bulk = row.batch_id != null
    if (bulk) {
      if (!open) continue
      if (used >= daily) { out.held_for_tomorrow++; continue }
      if (room <= 0) continue
    }
    if (changed(await run(c, "UPDATE wa_messages SET status = 'sending', updated_at = datetime('now') WHERE id = ? AND status = 'queued'", row.id)) !== 1) continue
    if (stopped.has(String(row.wa_number))) {
      await run(c, "UPDATE wa_messages SET status = 'skipped', error = 'Asked us to stop on WhatsApp', updated_at = datetime('now') WHERE id = ?", row.id)
      out.skipped++; continue
    }
    const held = bulk && row.kind === 'photos' ? photoHeld(String(row.person || ''), emailed) : ''
    if (held) {
      await run(c, "UPDATE wa_messages SET status = 'skipped', error = ?, updated_at = datetime('now') WHERE id = ?",
        held === 'held' ? 'Held back: the team is not sure these photos are them' : 'Held back: a weaker match nobody has looked at yet', row.id)
      out.skipped++; continue
    }
    const r = await deliver(c, cfg, row)
    if (r.ok) { out.sent++; if (bulk) { room--; used++; fails.set(row.batch_id, 0) } continue }
    if (r.stop || r.soft) {
      // Ours to fix, or Meta's: the person goes back in the queue. A stop keeps its reason on
      // the row, so the desk can say in red what is wrong; the next real send clears it.
      if (r.stop && bulk) await run(c, "UPDATE wa_messages SET status = 'queued', error = ?, error_code = ?, updated_at = datetime('now') WHERE id = ? AND status = 'sending'", r.words, r.code || null, row.id)
      else await run(c, "UPDATE wa_messages SET status = 'queued', updated_at = datetime('now') WHERE id = ? AND status = 'sending'", row.id)
      if (r.stop) {
        if (bulk) await pauseBatches(c, r.words, r.mine ? Number(row.batch_id) : null)
        else await failRow(c, row.id, r.words, r.code)
        out.paused = r.words
        await note(c, 'whatsapp.paused', row.batch_id, { code: r.code, why: r.words })
      }
      break
    }
    await failRow(c, row.id, r.words, r.code)
    out.failed++
    if (bulk && !ERRORS[Number(r.code)]?.person) {
      // Five in a row refused: something is wrong with the send itself, not with five people.
      const n = (fails.get(row.batch_id) || 0) + 1
      fails.set(row.batch_id, n)
      if (n >= 5) { const words = 'Five in a row were refused, so this send was paused. The last reason: ' + r.words; await pauseBatches(c, words, Number(row.batch_id)); out.paused = words; break }
    }
  }
  await run(c, `UPDATE wa_batches SET status = 'done', finished_at = datetime('now') WHERE status = 'running'
     AND NOT EXISTS (SELECT 1 FROM wa_messages m WHERE m.batch_id = wa_batches.id AND m.status IN ('queued', 'sending'))`)
  return out
}

// ---------- automatic messages ----------
//
// Each rule watches one thing that happens on the site and queues its built-in message
// to that person, once. A rule is off until the team switches it on, and only what
// happens AFTER it was switched on counts: nobody from the past gets a surprise.
// The minute clock runs them; STOP is respected; each one is a single message.
export const AUTO_KEY = 'whatsapp_auto'
export const ENQUIRY_WORDS: Record<string, string> = {
  sponsorship: 'sponsorship', sponsor: 'sponsorship', partnership: 'a partnership', booth: 'a booth', exhibit: 'a booth', exhibitor: 'a booth', booth_application: 'a booth',
  speaking: 'speaking at the event', speaker: 'speaking at the event', delhi_pass: 'the Delhi 2027 Visitor Pass', visa_letter: 'a visa letter',
  workshop_partner: 'a workshop partnership', government: 'government participation', media: 'media coverage', general: 'your question',
  hosted_buyer: 'the Hosted Buyer Programme',
}
type AutoRule = { key: string; title: string; when: string; template: string }
export const AUTO_RULES: AutoRule[] = [
  { key: 'enquiry', title: 'Thank you for your enquiry', when: 'Someone sends an enquiry (sponsorship, booth, speaking, Delhi pass, visa, workshop, government) with a mobile number.', template: 'bhai_auto_enquiry_v1' },
  { key: 'delhi_paid', title: 'Delhi 2027 pass confirmed', when: 'Someone pays for a Delhi 2027 pass.', template: 'bhai_auto_delhi_paid_v1' },
  { key: 'listing_live', title: 'Marketplace listing is live', when: 'The team approves a listing on the AI Marketplace (to the seller).', template: 'bhai_auto_listing_live_v1' },
  { key: 'listing_lead', title: 'A buyer asked about a product', when: 'A buyer asks about a listing on the AI Marketplace (to the seller; the buyer is not named).', template: 'bhai_auto_listing_lead_v1' },
  { key: 'net_request', title: 'Someone asked to connect or meet', when: 'An attendee of Delhi 2027 or the AI Agent Summit asks to connect with, or meet, someone who ticked yes to WhatsApp. At most one in 12 hours to a person; the button answers in one tap.', template: 'bhai_auto_net_request_v1' },
]
function autoSettings(cfg: Cfg): Record<string, { on?: boolean; since?: string }> {
  try { const v = JSON.parse(cfg.set[AUTO_KEY] || '{}'); return v && typeof v === 'object' ? v : {} } catch { return {} }
}
type AutoHit = { ref: string; name: string; mobile: string; params: string[]; target: string; event_id: number; attendee_id: number | null }
async function autoCandidates(c: any, key: string, since: string): Promise<AutoHit[]> {
  const greet = (name: unknown) => blank(titledName(name) || 'there', 60)
  const lim = 25
  if (key === 'enquiry') {
    const rows = await all(c, `SELECT id, event_id, name, phone, inquiry_type FROM inquiries WHERE created_at > ? AND COALESCE(phone, '') <> '' ORDER BY id LIMIT ?`, since, lim).catch(() => [] as any[])
    return rows.map(r => ({ ref: 'inq:' + r.id, name: String(r.name || ''), mobile: String(r.phone || ''), event_id: Number(r.event_id || 1), attendee_id: null,
      params: [greet(r.name), blank(ENQUIRY_WORDS[String(r.inquiry_type || '').toLowerCase()] || 'your enquiry', 60)], target: '' }))
  }
  if (key === 'delhi_paid') {
    // A payment the gateway confirmed (payment_orders.paid_at), not a record that changed:
    // someone who paid last month and edits their profile today is not told again.
    // Each paid order is its own message, so an upgrade is confirmed too.
    const rows = await all(c, `SELECT o.id AS oid, a.id, a.name, a.mobile, a.badge_type FROM payment_orders o JOIN attendees a ON a.id = o.attendee_id
       WHERE o.event_id = 2 AND o.status = 'paid' AND o.paid_at > ? AND COALESCE(a.mobile, '') <> '' ORDER BY o.id LIMIT ?`, since, lim).catch(() => [] as any[])
    return rows.map(r => ({ ref: 'pay:' + r.oid, name: String(r.name || ''), mobile: String(r.mobile || ''), event_id: 2, attendee_id: Number(r.id),
      params: [greet(r.name), blank(r.badge_type || 'pass', 40)], target: SITE + '/delhi' }))
  }
  if (key === 'listing_live') {
    // Approved after the switch: the approval the team made (admin_audit), or a listing
    // that is new since then. A live listing that is only edited later is not told again.
    const rows = await all(c, `SELECT id, company_slug, product_slug, product_name, contact_name, sales_contact_name, company_name, sales_contact_phone, company_phone FROM mp_listings l
       WHERE status = 'approved' AND COALESCE(NULLIF(sales_contact_phone, ''), NULLIF(company_phone, '')) IS NOT NULL
         AND ((created_at > ?1 AND updated_at > ?1) OR EXISTS (SELECT 1 FROM admin_audit a WHERE a.action = 'marketplace.listing-approved' AND a.entity_id = CAST(l.id AS TEXT) AND a.created_at > ?1))
       ORDER BY id LIMIT ?2`, since, lim).catch(() => [] as any[])
    return rows.map(r => ({ ref: 'mpl:' + r.id, name: String(r.sales_contact_name || r.contact_name || r.company_name || ''), mobile: String(r.sales_contact_phone || r.company_phone || ''), event_id: 1, attendee_id: null,
      params: [greet(r.sales_contact_name || r.contact_name || ''), blank(r.product_name, 60)],
      target: SITE + '/marketplace/listing/' + (r.company_slug && r.product_slug ? encodeURIComponent(r.company_slug) + '/' + encodeURIComponent(r.product_slug) : String(r.id)) }))
  }
  if (key === 'listing_lead') {
    const rows = await all(c, `SELECT q.id, l.product_name, l.contact_name, l.sales_contact_name, l.company_name, l.sales_contact_phone, l.company_phone FROM mp_inquiries q JOIN mp_listings l ON l.id = q.listing_id
       WHERE q.created_at > ? AND COALESCE(NULLIF(l.sales_contact_phone, ''), NULLIF(l.company_phone, '')) IS NOT NULL ORDER BY q.id LIMIT ?`, since, lim).catch(() => [] as any[])
    return rows.map(r => ({ ref: 'mpq:' + r.id, name: String(r.sales_contact_name || r.contact_name || r.company_name || ''), mobile: String(r.sales_contact_phone || r.company_phone || ''), event_id: 1, attendee_id: null,
      params: [greet(r.sales_contact_name || r.contact_name || ''), blank(r.product_name, 60)], target: SITE + '/marketplace/dashboard#leads' }))
  }
  if (key === 'net_request') {
    // Requests from the last six hours (an older one is past the moment), for events still to
    // come, to people who ticked yes to WhatsApp: a business message needs their yes. One a
    // person a minute, and none to someone who had one in the last 12 hours.
    const ahead = (hooks.eventsAhead ? hooks.eventsAhead() : []).filter((n) => Number.isFinite(n))
    if (!ahead.length) return []
    const marks = ahead.map(() => '?').join(', ')
    const pick = (k: string, sql: string) => all(c, sql, since, ...ahead).then((rows) => rows.map((r: any) => ({ ...r, k }))).catch(() => [] as any[])
    const rows = [
      ...(await pick('c', `SELECT cn.id, cn.created_at, b.id AS pid, b.name, b.mobile, b.event_id, a.name AS from_name, a.job_title AS from_title, a.company AS from_company
         FROM connections cn JOIN attendees a ON a.id = cn.from_attendee_id JOIN attendees b ON b.id = cn.to_attendee_id
        WHERE cn.status = 'pending' AND cn.created_at > ? AND cn.created_at > datetime('now', '-6 hours') AND b.event_id IN (${marks}) AND COALESCE(b.mobile, '') <> ''
        ORDER BY cn.id DESC LIMIT 200`)),
      ...(await pick('m', `SELECT m.id, m.created_at, b.id AS pid, b.name, b.mobile, b.event_id, a.name AS from_name, a.job_title AS from_title, a.company AS from_company
         FROM meetings m JOIN attendees a ON a.id = m.requester_id JOIN attendees b ON b.id = m.requestee_id
        WHERE m.status = 'pending' AND m.created_at > ? AND m.created_at > datetime('now', '-6 hours') AND b.event_id IN (${marks}) AND COALESCE(b.mobile, '') <> ''
        ORDER BY m.id DESC LIMIT 200`)),
    ].sort((x: any, y: any) => String(x.created_at).localeCompare(String(y.created_at)))
    if (!rows.length) return []
    const yes = await yesNumbers(c)
    const out: AutoHit[] = []
    const once = new Set<number>()
    for (const r of rows) {
      const pid = Number(r.pid)
      if (once.has(pid) || out.length >= lim) continue
      const n = ampNumber(r.mobile)
      if (!n || !yes.has(n)) continue
      const recent = await one(c, "SELECT 1 AS x FROM wa_messages WHERE template = 'bhai_auto_net_request_v1' AND attendee_id = ? AND created_at > datetime('now', '-12 hours') LIMIT 1", pid).catch(() => null)
      if (recent) continue
      once.add(pid)
      const at = [r.from_title, r.from_company].filter(Boolean).join(' at ')
      const ev = Number(r.event_id) || 1
      const target = hooks.netAnswerUrl ? await hooks.netAnswerUrl(c, r.k, Number(r.id), pid, ev).catch(() => SITE + '/app#inbox') : SITE + '/app#inbox'
      out.push({ ref: (r.k === 'c' ? 'conn:' : 'mtg:') + r.id, name: String(r.name || ''), mobile: String(r.mobile || ''), event_id: ev, attendee_id: pid,
        params: [greet(r.name), blank([r.from_name, at].filter(Boolean).join(', '), 90), r.k === 'c' ? 'connect with you' : 'meet you', blank((hooks.eventName && hooks.eventName(ev)) || 'Bharat AI Innovation', 60)],
        target })
    }
    return out
  }
  return []
}
// Queues what each rule that is on has found since it was switched on. Returns counts.
export async function runAutomations(c: any, cfg: Cfg): Promise<Record<string, number>> {
  const st = autoSettings(cfg), out: Record<string, number> = {}
  const on = AUTO_RULES.filter(r => st[r.key]?.on && st[r.key]?.since)
  if (!on.length) return out
  const approved = new Set((await all(c, "SELECT name FROM wa_templates WHERE status = 'APPROVED'")).map((r: any) => String(r.name)))
  const stopped = await stoppedNumbers(c)
  for (const rule of on) {
    if (!approved.has(rule.template)) continue // it waits for Meta
    const tpl = BUILT_IN[rule.template]
    const hits = await autoCandidates(c, rule.key, String(st[rule.key].since))
    if (!hits.length) continue
    const done = new Set((await all(c, `SELECT person FROM wa_messages WHERE template = ? AND person IN (${hits.map(() => '?').join(',')})`, rule.template, ...hits.map(h => h.ref))).map((r: any) => String(r.person)))
    let n = 0
    for (const h of hits) {
      if (done.has(h.ref)) continue
      const number = whatsappNumber(h.mobile)
      // A row is written even when it cannot go, so the same person is not looked at again.
      const why = !number ? 'The mobile number is not complete' : stopped.has(number) ? 'Asked us to stop on WhatsApp' : ''
      const p: Person = { attendee_id: h.attendee_id, person: h.ref, name: h.name, number: number || String(h.mobile).replace(/\D/g, '').slice(0, 15) || '0', params: h.params, image: '', target: h.target || tpl.buttonUrl, text: fill(tpl.text, h.params) }
      const row: any = rowFor(p, { kind: 'auto', event: h.event_id }, tpl, 'automatic')
      const cols = Object.keys(row)
      await run(c, `INSERT INTO wa_messages (${cols.join(', ')}, status, error, updated_at) VALUES (${cols.map(() => '?').join(', ')}, ?, ?, datetime('now'))`, ...cols.map(k => row[k] ?? null), why ? 'skipped' : 'queued', why || null)
      if (!why) n++
    }
    if (n) out[rule.key] = n
  }
  return out
}
function autoState(cfg: Cfg, tpls: any[], counts: any[]) {
  const st = autoSettings(cfg)
  return AUTO_RULES.map(r => {
    const t = tpls.find((x: any) => String(x.name) === r.template), k = counts.find((x: any) => String(x.template) === r.template) || {}
    return { key: r.key, title: r.title, when: r.when, template: r.template, status: String(t?.status || 'draft'), on: !!st[r.key]?.on, since: st[r.key]?.since || '',
      sent: Number(k.sent || 0), failed: Number(k.failed || 0), last_at: k.last_at || '' }
  })
}
wa.post('/api/admin/whatsapp/auto', async (c) => {
  if (!(await ready(c))) return notReady(c)
  const b = await c.req.json().catch(() => ({})) as any
  const rule = AUTO_RULES.find(r => r.key === String(b.key || ''))
  if (!rule) return c.json({ error: 'No such automatic message.' }, 400)
  const cfg = await loadCfg(c)
  const st = autoSettings(cfg)
  const on = b.on === true
  if (on) {
    const t = await one(c, 'SELECT status FROM wa_templates WHERE name = ?', rule.template)
    if (String(t?.status || '') !== 'APPROVED') return c.json({ error: 'Meta has not approved this message yet. Open Messages, find "' + BUILT_IN[rule.template].title + '" and send it for approval first.' }, 409)
  }
  // Switching on starts the clock now: only what happens from here on gets a message.
  st[rule.key] = on ? { on: true, since: (await one(c, "SELECT datetime('now') AS t"))?.t } : { on: false, since: st[rule.key]?.since || '' }
  await saveSetting(c, AUTO_KEY, JSON.stringify(st))
  await note(c, 'whatsapp.auto', rule.key, { on })
  return c.json({ success: true, ...(await overview(c)) })
})

// ---------- one person's photos, from After the Event and Attendees ----------
//
// The organiser, 24 Nov 2026: "give option of sending pictures whatsapp msg beside the
// registered users details". For an attendee (album a<id>) and for a speaker, Innovation
// Talk speaker or guest (their album key in routes/photos.ts). The number: the one typed
// on the screen, else the speaker list, else their own registration (found by the email
// shown on their row). { dry: true } says who, how many photos and which number, and sends
// nothing. Their "Not me" photos, hidden photos and "don't match my photos" are respected.
export const PHOTO_TPL = 'bhai_event_photos_v1'
type PhotoWho = { error?: string; status?: number; field?: string; name: string; count: number; number: string; source: string; attendee_id: number | null; pick: string[] }
async function photoPerson(c: any, key: string, hint: string, typed: string): Promise<PhotoWho> {
  const who: PhotoWho = { name: '', count: 0, number: '', source: '', attendee_id: null, pick: [] }
  const fail = (status: number, error: string, field = '') => ({ ...who, status, error, field })
  let mobile = '', photos: string[] = [], best: string[] = []
  if (/^a\d{1,9}$/.test(key)) {
    const al = ATT.albums[key]
    if (!al) return fail(404, 'No photos of this person were found.')
    if (PHOTO_HOLD.has(key)) return fail(409, 'The team is not sure these photos are this person, so they are held back. Check the album in After the Event first.')
    const cols = hooks.columns ? await hooks.columns(c).catch(() => new Set<string>()) : new Set<string>()
    const has = (col: string) => !cols.size || cols.has(col)
    const consent = (has('unsubscribed_at') ? ', unsubscribed_at' : '') + (has('marketing_consent') ? ', marketing_consent' : '')
    const a = await one(c, `SELECT id, name, mobile${consent} FROM attendees WHERE id = ?`, Number(key.slice(1)))
    if (!a) return fail(404, 'This person is not registered any more.')
    who.name = String(a.name || ''); who.attendee_id = Number(a.id)
    if (a.unsubscribed_at || String(a.marketing_consent ?? '') === '0') return fail(409, who.name + ' unsubscribed from our updates, so nothing is sent to them.')
    mobile = String(a.mobile || '').trim(); if (mobile) who.source = 'their registration'
    photos = al.photos || []; best = al.best || []
  } else if (/^x\d{1,9}$/.test(key)) {
    // A company's photos (its booth and its stage talk, routes/exhibitor-photos.ts), to a
    // number the team types: a company has no mobile of its own.
    const al = await boothAlbumOf(c, key)
    if (!al) return fail(404, 'No booth photos were found for that company.')
    who.name = al.name
    photos = al.photos; best = al.best
  } else {
    const p = albumFor(key)
    if (!p || p.key !== key) return fail(404, 'That person is not on the list any more.')
    photos = p.photos || []; best = p.best || []
    const ids = (p.speakers || []).map(Number).filter(n => n > 0), tids = (p.talks || []).map(Number).filter(n => n > 0)
    const sp = ids.length ? await all(c, `SELECT id, name, email, phone FROM speakers WHERE id IN (${ids.map(() => '?').join(',')}) ORDER BY id`, ...ids).catch(() => [] as any[]) : []
    const tk = tids.length ? await all(c, `SELECT speaker_name FROM innovation_talks WHERE id IN (${tids.map(() => '?').join(',')}) ORDER BY id`, ...tids).catch(() => [] as any[]) : []
    who.name = String(sp[0]?.name || tk[0]?.speaker_name || p.guest?.name || p.name || '')
    const ph = sp.map(s => String(s.phone || '').trim()).find(Boolean)
    if (ph) { mobile = ph; who.source = 'the speaker list' }
    const emails = [...new Set([...sp.map(s => s.email), p.guest?.email, hint].map(e => String(e || '').trim().toLowerCase()).filter(e => /^[^\s@]+@[^\s@]+$/.test(e)))]
    if (emails.length) {
      const a = await one(c, `SELECT id, mobile FROM attendees WHERE lower(email) IN (${emails.map(() => '?').join(',')}) ORDER BY (COALESCE(mobile, '') = ''), id DESC LIMIT 1`, ...emails).catch(() => null)
      if (a) { who.attendee_id = Number(a.id); if (!mobile && String(a.mobile || '').trim()) { mobile = String(a.mobile).trim(); who.source = 'their registration' } }
    }
  }
  // What they said on their page: "Not me" on a photo, or "don't match my photos".
  const notMe = new Set<string>()
  try {
    for (const r of await all(c, 'SELECT action, detail FROM admin_audit WHERE action IN (?, ?) AND entity_id = ?', NOT_ME, OPT_OUT, key)) {
      if (r.action === OPT_OUT) return fail(409, who.name + ' asked us not to match their photos.')
      try { const d = JSON.parse(r.detail || '{}'); if (d.photo) notMe.add(String(d.photo)) } catch { /* not JSON */ }
    }
  } catch { /* no audit table */ }
  const hidden = await hiddenPhotos(c)
  const keep = (d: string) => !notMe.has(d) && !(hidden && hidden.has(d))
  const mine = photos.filter(keep)
  if (!mine.length) return fail(409, 'No photos of ' + (who.name || 'this person') + ' were found.')
  who.count = mine.length
  who.pick = [...best.filter(keep), ...mine].slice(0, 6)
  if (typed.trim()) { mobile = typed.trim(); who.source = 'typed' }
  if (mobile) {
    who.number = whatsappNumber(mobile)
    if (!who.number) return fail(400, 'That mobile number is not complete: ' + oneLine(mobile, 30), 'number')
  }
  return who
}
// Did they look at their photos, and save any, after a photos message went? The page and the
// saves are the same whichever link brought them (email or WhatsApp): routes/photo-tracking.ts
// notes each visit (admin_audit photos.visited, detail {n, last}), the photo store each save
// (photo_downloads). "After" is judged by the last visit or save against the message's time.
type Marks = { looked: number; looked_last: string; saved: number; saved_last: string }
async function photoMarks(c: any, keys: string[]): Promise<Map<string, Marks>> {
  const out = new Map<string, Marks>()
  const ks = [...new Set(keys.filter(k => /^[a-z]\d{1,9}$/.test(k)))]
  const get = (k: string) => { let m = out.get(k); if (!m) { m = { looked: 0, looked_last: '', saved: 0, saved_last: '' }; out.set(k, m) } return m }
  const parts: string[][] = []
  for (let i = 0; i < ks.length; i += 90) parts.push(ks.slice(i, i + 90))
  await Promise.all(parts.flatMap(ch => {
    const q = ch.map(() => '?').join(',')
    return [(async () => { try {
      for (const r of await all(c, `SELECT entity_id, detail, created_at FROM admin_audit WHERE entity = 'photo_album' AND action = 'photos.visited' AND entity_id IN (${q})`, ...ch)) {
        let d: any = {}
        try { d = JSON.parse(r.detail || '{}') } catch { d = {} }
        const m = get(String(r.entity_id)), last = String(d.last || r.created_at || '')
        m.looked += Number(d.n) || 1
        if (last > m.looked_last) m.looked_last = last
      }
    } catch { /* no audit table */ } })(), (async () => { try {
      for (const r of await all(c, `SELECT person, COUNT(*) AS n, MAX(last_at) AS last_at FROM photo_downloads WHERE person IN (${q}) GROUP BY person`, ...ch)) {
        const m = get(String(r.person))
        m.saved += Number(r.n) || 0
        if (String(r.last_at || '') > m.saved_last) m.saved_last = String(r.last_at || '')
      }
    } catch { /* no photo store */ } })()]
  }))
  return out
}
const afterSend = (last: string, sent: unknown) => !!last && !!sent && last >= String(sent)

const PHOTO_LAST = `SELECT id, status, own, created_at, sent_at, read_at, clicked_at FROM wa_messages
   WHERE direction = 'out' AND test = 0 AND kind = 'photos' AND person = ? AND status NOT IN ('failed', 'skipped', 'cancelled') ORDER BY id DESC LIMIT 1`
wa.post('/api/admin/whatsapp/photos-one', async (c) => {
  if (!(await ready(c))) return notReady(c)
  const b = await c.req.json().catch(() => ({})) as any
  const key = oneLine(b.key, 40)
  const who = await photoPerson(c, key, String(b.email || ''), String(b.number || ''))
  if (who.error) return c.json({ error: who.error, ...(who.field ? { field: who.field } : {}) }, (who.status || 400) as any)
  if (who.number && (await stoppedNumbers(c)).has(who.number)) return c.json({ error: who.name + ' asked us to stop on WhatsApp, so nothing is sent to them.' }, 409)
  const last = await one(c, PHOTO_LAST, key)
  const lastOut = last ? { at: String(last.sent_at || last.created_at || ''), status: String(last.status), waiting: last.status === 'queued', own: Number(last.own) === 1 } : null
  const shown = who.number ? shownNumber(who.number) : ''
  if (b.dry) return c.json({ name: who.name, count: who.count, number: shown, source: who.source, last: lastOut })
  if (!who.number) return c.json({ error: 'There is no mobile number for ' + who.name + '. Type it to send.', field: 'number' }, 400)
  const got = await templateBy(c, PHOTO_TPL)
  const cfg = await loadCfg(c)
  const no = refuseSend(cfg, got?.row)
  if (no || !got) return c.json({ error: no || 'The photos message is missing.' }, 409)
  if (lastOut && !b.again) return c.json({ error: lastOut.waiting ? who.name + '’s photos are already waiting in a send that is going out.' : who.name + ' was already sent their photos on WhatsApp.', already: true, last: lastOut }, 409)
  // The picture on top: one of their photos from our own store, signed for them.
  const pid = new Map<string, string>()
  try {
    for (const r of await all(c, `SELECT pid, drive_id FROM event_photos WHERE event_id = 1 AND hidden = 0 AND drive_id IN (${who.pick.map(() => '?').join(',')})`, ...who.pick)) pid.set(String(r.drive_id), String(r.pid))
  } catch { /* no photo store */ }
  const d = who.pick.find(q => pid.has(q))
  if (!d) return c.json({ error: 'None of ' + who.name + '’s photos is in the photo store yet, so there is no picture to send.' }, 409)
  const image = await photoLink(c, pid.get(d)!, 'm', key)
  const target = await pageUrl(c, key)
  if (!image || !/[?&]k=[0-9a-f]+/.test(target)) return c.json({ error: 'Photo links cannot be signed on this server.' }, 503)
  // Their row still waiting in a bulk send would send it a second time: this one goes instead.
  if (b.again) await run(c, "UPDATE wa_messages SET status = 'skipped', error = 'Sent by hand instead', updated_at = datetime('now') WHERE direction = 'out' AND kind = 'photos' AND person = ? AND status = 'queued'", key)
  // A company's photos greet the person they go to (b.name, typed), or the company's team.
  const hello = /^x\d/.test(key) ? (titledName(oneLine(b.name, 60)) || who.name + ' team') : (titledName(who.name) || 'there')
  const params = [blank(hello, 60), photoWords(who.count)]
  const p: Person = { attendee_id: who.attendee_id, person: key, name: who.name, number: who.number, params, image, target, text: fill(got.tpl.text, params) }
  const sent = await sendNow(c, cfg, rowFor(p, { kind: 'photos', event: 1 }, got.tpl, actorOf(c)))
  if (!sent.ok) return c.json({ error: sent.error }, 502)
  await note(c, 'whatsapp.send.photos_one', sent.id, { key, again: !!b.again, number_from: who.source })
  // A typed number that is someone who looks after them (their PR, someone at the company):
  // who it is, said by the team with the send (b.rep), is kept for the Sent list.
  if (who.source === 'typed' && b.rep && typeof b.rep === 'object' && oneLine(b.rep.name, 120)) {
    try { await saveRep(c, key, { name: b.rep.name, title: b.rep.title, email: b.rep.email, mobile: '+' + who.number }) } catch { /* the message went either way */ }
  }
  return c.json({ success: true, to: who.name, number: shown })
})
// Every album's last photos message on WhatsApp, for the rows on those two screens.
wa.get('/api/admin/whatsapp/photo-status', async (c) => {
  if (!(await ready(c))) return c.json({ ready: false, people: {} })
  const cfg = await loadCfg(c)
  const t = await one(c, 'SELECT status FROM wa_templates WHERE name = ?', PHOTO_TPL).catch(() => null)
  const people: Record<string, any> = {}
  for (const r of await all(c, `SELECT person, status, own, error, created_at, sent_at, read_at, clicked_at FROM wa_messages
     WHERE direction = 'out' AND test = 0 AND kind = 'photos' AND person <> '' AND status NOT IN ('skipped', 'cancelled') ORDER BY id`)) {
    people[String(r.person)] = { status: String(r.status), own: Number(r.own) === 1, error: r.status === 'failed' ? String(r.error || '') : '', at: String(r.sent_at || r.created_at || ''), read_at: r.read_at || '', clicked_at: r.clicked_at || '' }
  }
  return c.json({ ready: true, connected: connected(cfg), approved: String(t?.status || '') === 'APPROVED', people })
})

// ---------- "Send me updates on WhatsApp" (24 Nov 2026) ----------
//
// The tick box on the Delhi forms (registration, pass, exhibit, home, partner, government,
// the Hindi page). A yes is kept once per number in admin_audit (action whatsapp.yes,
// entity_id = the number, detail = where and the name), so no migration is needed and no
// yes is lost while one waits to be run. Unticked records nothing; STOP still wins, as it
// does for every send. It is what a promotional message needs: Admin -> WhatsApp ->
// "Everyone who said yes to WhatsApp", and AImailPilot's sends count it as their yes.
export const WA_YES = 'whatsapp.yes'
export async function whatsappYes(c: any, raw: unknown, source: string, name = ''): Promise<boolean> {
  const n = ampNumber(raw)
  if (!n) return false
  try {
    const r = await run(c, `INSERT INTO admin_audit (actor, actor_kind, action, entity, entity_id, detail)
       SELECT 'visitor', 'public', ?, 'whatsapp', ?, ? WHERE NOT EXISTS (SELECT 1 FROM admin_audit WHERE action = ? AND entity_id = ?)`,
      WA_YES, n, JSON.stringify({ source: oneLine(source, 60), name: oneLine(name, 80) }), WA_YES, n)
    return changed(r) > 0
  } catch { return false }
}
async function yesNumbers(c: any): Promise<Map<string, { at: string; source: string; name: string }>> {
  const out = new Map<string, { at: string; source: string; name: string }>()
  try {
    for (const r of await all(c, 'SELECT entity_id, detail, created_at FROM admin_audit WHERE action = ? ORDER BY id', WA_YES)) {
      let d: any = {}
      try { d = JSON.parse(r.detail || '{}') } catch { d = {} }
      out.set(String(r.entity_id), { at: String(r.created_at || ''), source: String(d.source || ''), name: String(d.name || '') })
    }
  } catch { /* no audit table */ }
  return out
}

// ---------- AImailPilot sends through our number (24 Nov 2026) ----------
//
// The organiser: "let's integrate and give them the option to send through AImailPilot".
// The team works in AImailPilot (its server/routes/bharatai-whatsapp-routes.ts) and sends
// through THIS number by these routes, so the STOP list, the day's number, the hours, the
// approved messages and the reports stay in one place. A second system holding the same
// number would split all four. Auth: the shared secret AImailPilot already uses for the
// attendee export (ATTENDEE_EXPORT_SECRET), and the organiser's switch in Admin -> WhatsApp
// -> Setup, off until switched on. Only messages the team wrote here and Meta approved;
// a promotional (MARKETING) one only to people AImailPilot marks consent: true (they said
// yes to WhatsApp). Each person's row carries person = 'amp:<AImailPilot contact id>'.
export const AMP_KEY = 'whatsapp_aimailpilot'
const AMP_REF = 'amp:'
const AMP_SKIP: Record<string, string> = { no_number: 'have no mobile number', bad_number: 'have a mobile number that is not complete', stopped: 'asked us to stop on WhatsApp',
  twice: 'share a number with someone above', no_value: 'have nothing saved for a blank in this message', no_consent: 'have not said yes to WhatsApp messages (a promotional message needs that)' }
const ampBy = (b: any) => 'AImailPilot: ' + (oneLine(b?.by, 60) || 'a team member')
// Ten digits is an Indian mobile; 11 or more digits already carry a country code, after any
// 0 or 00 dialled in front of it (0091 98765 43210). A 0-prefixed landline stays incomplete.
const ampNumber = (raw: unknown) => { const s = String(raw ?? '').trim(), d = s.replace(/\D/g, '').replace(/^0+/, ''); return whatsappNumber(s) || (d.length >= 11 ? whatsappNumber('+' + d) : '') }
// Every time AImailPilot is given is UTC with its zone written: 2026-11-24T10:00:00Z.
const isoZ = (v: unknown) => { const s = String(v ?? ''); return /^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/.test(s) ? s.replace(' ', 'T') + 'Z' : s }
// request_id: one Send pressed in AImailPilot. The same one again within a day never sends again.
const ampRequestId = (v: unknown) => { const s = String(v ?? ''); return /^[A-Za-z0-9_-]{8,64}$/.test(s) ? s : '' }
async function ampGate(c: any): Promise<Response | null> {
  const want = String(c.env?.ATTENDEE_EXPORT_SECRET || '')
  if (!want) return c.json({ error: 'The link with AImailPilot is not set up on this server.' }, 503)
  const got = String(c.req.header('Authorization') || '').replace(/^Bearer\s+/i, '')
  if (!sameText(got, want)) return c.json({ error: 'unauthorized' }, 401)
  c.header('Cache-Control', 'no-store')
  if (!(await ready(c))) return c.json({ error: 'WhatsApp is not set up in Bharat AI yet.' }, 503)
  const cfg = await loadCfg(c)
  if (cfg.set[AMP_KEY] !== 'on') return c.json({ error: 'Sending from AImailPilot is switched off. The organiser switches it on in Bharat AI Admin → WhatsApp → Setup.', off: true }, 403)
  return null
}
function ampTemplate(r: any) {
  const t = customTpl(r)
  const category = String(r.meta_category || r.category) === 'UTILITY' ? 'UTILITY' : 'MARKETING'
  const h = t.header || { type: 'none' }
  return { name: t.name, title: t.title, category, lang: t.lang, text: t.text, preview: fill(t.text, t.samples), blanks: [...(t.greet ? ['name'] : []), ...t.fields], needs: needsOf(t),
    header: { type: h.type, ...(h.url ? { url: SITE + h.url } : {}), ...(h.text ? { text: h.text } : {}) }, buttons: orderedButtons(t.buttons || []).map(b => ({ type: b.type, text: b.text })),
    footer: FOOTERS[t.lang] || FOOTER, needs_consent: category === 'MARKETING' }
}
async function ampCounts(c: any, ids: number[]) {
  const per = ids.length ? await all(c, `SELECT batch_id, status, COUNT(*) AS n, SUM(CASE WHEN clicked_at IS NOT NULL THEN 1 ELSE 0 END) AS taps FROM wa_messages WHERE batch_id IN (${ids.map(() => '?').join(',')}) GROUP BY batch_id, status`, ...ids) : []
  const out = new Map<number, { counts: Record<string, number>; taps: number }>()
  for (const r of per) { const k = Number(r.batch_id), o = out.get(k) || { counts: {}, taps: 0 }; o.counts[String(r.status)] = Number(r.n); o.taps += Number(r.taps || 0); out.set(k, o) }
  return out
}
type AmpMore = { times: Map<number, string>; replied: Map<number, number>; why: any[] }
const ampMore = async (c: any, ids: number[]): Promise<AmpMore> => ({ times: await scheduleTimes(c, ids).catch(() => new Map<number, string>()), replied: await repliedTo(c, ids), why: await whyNot(c, ids) })
const ampBatch = (b: any, k?: { counts: Record<string, number>; taps: number }, m?: AmpMore) => ({ ...(m ? { template: String(b.template || ''), replied: m.replied.get(Number(b.id)) || 0, limited: limitedOf(m.why, Number(b.id)), reasons: reasonsOf(m.why, Number(b.id)),
    ...(b.status === 'scheduled' ? { send_at: isoZ(m.times.get(Number(b.id)) || '') } : {}) } : {}), id: Number(b.id), title: String(b.title || '').replace(/^AImailPilot: /, ''), status: String(b.status), total: Number(b.total || 0),
  counts: k?.counts || {}, taps: k?.taps || 0, note: b.note || '', created_at: isoZ(b.created_at), created_by: String(b.created_by || '').replace(/^AImailPilot: /, '') })
// A send from AImailPilot is a batch with audience 'aimailpilot' or 'aimailpilot:<request_id>'.
const AMP_AUD = "(audience = 'aimailpilot' OR audience LIKE 'aimailpilot:%')"
// ?all=1 (1 Jan 2027): every send of this number, the ones made on the screen here too, so the
// team sees one list in both places. Without it the answer is what it always was.
const wantsAll = (c: any) => c.req.query('all') === '1'
const ampFrom = async (c: any, b: any) => ({ kind: String(b.kind || ''), from: String(b.audience || '').startsWith('aimailpilot') ? 'aimailpilot' : 'app', audience_words: await audienceWords(c, b) })

wa.get('/api/external/whatsapp/status', async (c) => {
  const no = await ampGate(c); if (no) return no
  const cfg = await loadCfg(c)
  let checked: any = null
  try { checked = cfg.set.whatsapp_checked ? JSON.parse(cfg.set.whatsapp_checked) : null } catch { checked = null }
  const [from, to] = hoursOf(cfg.set.whatsapp_hours || '')
  const rows = await all(c, "SELECT * FROM wa_templates WHERE builtin = 0 AND status = 'APPROVED' ORDER BY created_at DESC, name")
  return c.json({ on: true, connected: connected(cfg), number: String(checked?.number || ''), name: String(checked?.name || ''), sending: cfg.set.whatsapp_sending === 'off' ? 'off' : 'on',
    daily_limit: numberSetting(cfg, 'whatsapp_daily_limit', DEFAULT_DAILY_LIMIT, 1, 1000000), used_today: await usedToday(c), hours: { from, to },
    // What AImailPilot may ask for: a send set for later, held back people tried again, the company in the words.
    can: { later: await deskReady(c), retry: true, company: true, make: true, all: true },
    // A message with a list's own blanks (an amount, a booth) goes only from the lists here.
    templates: rows.filter(r => !BUILT_IN[String(r.name)] && !needsOf(customTpl(r)).some(f => f !== 'company')).map(ampTemplate) })
})

wa.post('/api/external/whatsapp/send', async (c) => {
  const no = await ampGate(c); if (no) return no
  const b = await c.req.json().catch(() => ({})) as any
  const name = String(b.template || '')
  const row = BUILT_IN[name] ? null : await one(c, 'SELECT * FROM wa_templates WHERE name = ? AND builtin = 0', name).catch(() => null)
  if (!row) return c.json({ error: 'Choose one of the approved messages.' }, 400)
  const cfg = await loadCfg(c)
  const refuse = refuseSend(cfg, row)
  if (refuse) return c.json({ error: refuse }, 409)
  const tpl = customTpl(row), info = ampTemplate(row)
  const list: any[] = Array.isArray(b.people) ? b.people : []
  if (!list.length) return c.json({ error: 'Choose who gets it.' }, 400)
  if (list.length > BATCH_MAX) return c.json({ error: 'That is more than ' + BATCH_MAX + ' in one send. Choose a smaller group.' }, 409)
  const stopped = await stoppedNumbers(c)
  // A yes given on one of our forms counts as their yes too.
  const yes = info.needs_consent ? await yesNumbers(c) : new Map()
  const greet = (nm: unknown) => blank(titledName(nm) || 'there', 60)
  const seen = new Set<string>(), skipped: { ref: string; why: string; words: string }[] = [], people: Person[] = []
  for (const x of list) {
    const ref = oneLine(x?.ref, 64), raw = String(x?.number ?? '').trim(), n = raw ? ampNumber(raw) : ''
    const why = !raw ? 'no_number' : !n ? 'bad_number' : stopped.has(n) ? 'stopped' : info.needs_consent && x?.consent !== true && !yes.has(n) ? 'no_consent' : seen.has(n) ? 'twice' : ''
    if (why) { skipped.push({ ref, why, words: AMP_SKIP[why] }); continue }
    seen.add(n)
    const nm = oneLine(x?.name, 80), v = (x?.values && typeof x.values === 'object') ? x.values : {}
    if (info.needs.some(f => !oneLine(v[f], 80))) { skipped.push({ ref, why: 'no_value', words: AMP_SKIP.no_value }); seen.delete(n); continue }
    const params = [...(tpl.greet ? [greet(nm)] : []), ...(tpl.fields || []).map(f => f === 'pass' ? blank(v.pass || 'pass', 40) : f === 'event' ? blank(v.event || 'Bharat AI Innovation', 60) : LIST_BLANKS[f] !== undefined ? blank(v[f], 80) : greet(nm))]
    const vals: Record<string, string> = { name: nm, pass: oneLine(v.pass, 40), event: oneLine(v.event, 60) || 'Bharat AI Innovation' }
    for (const f of info.needs) vals[f] = oneLine(v[f], 80)
    people.push({ attendee_id: null, person: AMP_REF + ref, name: nm, number: n, params, image: tpl.imageUrl ? SITE + tpl.imageUrl : '', target: linkFor(tpl.buttonUrl, vals), text: fill(tpl.text, params), vals })
  }
  if (b.dry) return c.json({ count: people.length, skipped, sample: people.slice(0, 3).map(p => ({ ref: p.person.slice(AMP_REF.length), name: p.name, number: shownNumber(p.number), text: p.text })) })
  if (!people.length) return c.json({ error: 'There is nobody to send this to.', skipped }, 409)
  const by = ampBy(b), spec: Spec = { kind: 'custom', template: name, event: Math.max(1, Math.floor(Number(b.event) || 1)) }
  // How and when each person said yes, as AImailPilot recorded it: kept with their message.
  const evidence = new Map<string, { source: string; at: string }>()
  for (const x of list) if (x?.consent === true && (x.consent_source || x.consent_at)) evidence.set(AMP_REF + oneLine(x?.ref, 64), { source: oneLine(x.consent_source, 80), at: oneLine(x.consent_at, 30) })
  const rowOf = (p: Person, extra: Record<string, any> = {}) => {
    const row: any = rowFor(p, spec, tpl, by, extra), ev = evidence.get(p.person)
    if (ev) { try { row.payload = JSON.stringify({ ...JSON.parse(row.payload), consent: ev }) } catch { /* keep it as it is */ } }
    return row
  }
  // The same Send pressed again (no answer came back the first time): never a second message.
  const rid = ampRequestId(b.request_id)
  if (list.length === 1) {
    if (b.send_at) return c.json({ error: 'One person gets it at once. Choose two or more people to send later.', field: 'send_at' }, 400)
    if (rid) {
      const before = await one(c, `SELECT id, name FROM wa_messages WHERE batch_id IS NULL AND created_by LIKE 'AImailPilot:%' AND created_at > datetime('now', '-1 day')
         AND instr(payload, ?) > 0 ORDER BY id LIMIT 1`, '"rid":"' + rid + '"').catch(() => null)
      if (before) return c.json({ success: true, sent: 1, id: Number(before.id), to: String(before.name || ''), again: true })
    }
    const row = rowOf(people[0])
    if (rid) { try { row.payload = JSON.stringify({ ...JSON.parse(row.payload), rid }) } catch { /* keep it */ } }
    const sent = await sendNow(c, cfg, row)
    if (!sent.ok) return c.json({ error: sent.error }, 502)
    await note(c, 'whatsapp.aimailpilot.send_one', sent.id, { template: name, by })
    return c.json({ success: true, sent: 1, id: sent.id, to: people[0].name })
  }
  const sql = (cols: string[]) => `INSERT INTO wa_messages (${cols.join(', ')}, status, updated_at) VALUES (${cols.map(() => '?').join(', ')}, 'queued', datetime('now'))`
  const insert = async (batchId: number, list2: Person[]) => {
    if (!list2.length) return
    const rows = list2.map(p => rowOf(p, { batch_id: batchId }))
    const cols = Object.keys(rows[0]), q = sql(cols)
    for (let i = 0; i < rows.length; i += 40) await c.env.DB.batch(rows.slice(i, i + 40).map(r => c.env.DB.prepare(q).bind(...cols.map(k => (r as any)[k] ?? null))))
  }
  if (rid) {
    const before = await one(c, "SELECT id, status FROM wa_batches WHERE audience = ? AND created_at > datetime('now', '-1 day') ORDER BY id LIMIT 1", 'aimailpilot:' + rid).catch(() => null)
    if (before) {
      // A send cut off half-way (the connection dropped while its people were written) is completed.
      const have = new Set((await all(c, 'SELECT person FROM wa_messages WHERE batch_id = ?', Number(before.id))).map(r => String(r.person)))
      const missing = before.status === 'cancelled' ? [] : people.filter(p => !have.has(p.person))
      await insert(Number(before.id), missing)
      if (missing.length && before.status === 'done') await run(c, "UPDATE wa_batches SET status = 'running', finished_at = NULL WHERE id = ?", Number(before.id))
      if (missing.length) await note(c, 'whatsapp.aimailpilot.completed', Number(before.id), { added: missing.length })
      return c.json({ success: true, batch: Number(before.id), count: people.length, skipped, again: true, ...(missing.length ? { added: missing.length } : {}) })
    }
  }
  if (Number(b.expect) !== people.length) return c.json({ error: 'The list has changed: it is now ' + people.length + '. Look again, then send.', count: people.length, changed: true }, 409)
  // send_at: the day and time to start, in India time (2027-01-05T10:30). One person goes at once.
  let at = ''
  if (b.send_at) {
    if (!(await deskReady(c))) return c.json({ error: 'Sending later is not set up in Bharat AI yet.' }, 409)
    const t = laterTime(b.send_at, 'custom')
    if (!t.at) return c.json({ error: t.error, field: 'send_at' }, 400)
    at = t.at
  }
  const title = 'AImailPilot: ' + (oneLine(b.title, 100) || tpl.title)
  const ins = await run(c, "INSERT INTO wa_batches (event_id, kind, template, title, audience, status, total, created_by) VALUES (?, 'custom', ?, ?, ?, ?, ?, ?)",
    spec.event, name, title.slice(0, 120), rid ? 'aimailpilot:' + rid : 'aimailpilot', at ? 'scheduled' : 'running', people.length, by)
  const batchId = Number(ins?.meta?.last_row_id || 0)
  if (at) await run(c, 'INSERT OR REPLACE INTO wa_schedules (batch_id, send_at) VALUES (?, ?)', batchId, at)
  await insert(batchId, people)
  await note(c, 'whatsapp.aimailpilot.send', batchId, { template: name, by, count: people.length, skipped: skipped.length, ...(at ? { send_at: at } : {}) })
  return c.json({ success: true, batch: batchId, count: people.length, skipped, ...(at ? { send_at: isoZ(at) } : {}) })
})

wa.get('/api/external/whatsapp/batches', async (c) => {
  const no = await ampGate(c); if (no) return no
  const every = wantsAll(c), list = await all(c, `SELECT * FROM wa_batches${every ? '' : ' WHERE ' + AMP_AUD} ORDER BY id DESC LIMIT 50`)
  const ids = list.map(b => Number(b.id)), k = await ampCounts(c, ids), more = await ampMore(c, ids)
  const from = every ? await Promise.all(list.map(b => ampFrom(c, b))) : []
  return c.json({ rows: list.map((b, i) => ({ ...ampBatch(b, k.get(Number(b.id)), more), ...(from[i] || {}) })) })
})
wa.get('/api/external/whatsapp/batches/:id', async (c) => {
  const no = await ampGate(c); if (no) return no
  const id = Number(c.req.param('id'))
  const b = await one(c, `SELECT * FROM wa_batches WHERE id = ?${wantsAll(c) ? '' : ' AND ' + AMP_AUD}`, id)
  if (!b) return c.json({ error: 'That send is not here.' }, 404)
  const k = await ampCounts(c, [id])
  // ?since=<updated_at from the last answer> (2026-11-24T10:00:00Z, or the database's own
  // 2026-11-24 10:00:00): only the people whose state moved since.
  const sm = /^(\d{4}-\d\d-\d\d)[T ](\d\d:\d\d:\d\d)Z?$/.exec(String(c.req.query('since') || ''))
  const since = sm ? sm[1] + ' ' + sm[2] : ''
  const people = await all(c, `SELECT person, name, wa_number, status, error, sent_at, delivered_at, read_at, clicked_at, COALESCE(updated_at, created_at) AS updated_at FROM wa_messages
     WHERE batch_id = ?${since ? ' AND COALESCE(updated_at, created_at) > ?' : ''} ORDER BY id`, ...(since ? [id, since] : [id]))
  const stopped = await stoppedNumbers(c)
  // The words as they went and each button's count, for the page of one send (not when only news is asked for).
  const d = since ? null : await batchDetail(c, b)
  return c.json({ ...ampBatch(b, k.get(id), await ampMore(c, [id])), ...(d ? { message: d.message, buttons: d.buttons } : {}), ...(wantsAll(c) ? await ampFrom(c, b) : {}), ...(since ? { since: isoZ(since) } : {}), people: people.map(p => ({ ref: /^amp:/.test(String(p.person || '')) || !wantsAll(c) ? String(p.person || '').replace(/^amp:/, '') : '', name: p.name, number: shownNumber(String(p.wa_number)), status: p.status,
    error: p.error || '', sent_at: isoZ(p.sent_at), delivered_at: isoZ(p.delivered_at), read_at: isoZ(p.read_at), clicked_at: isoZ(p.clicked_at), updated_at: isoZ(p.updated_at),
    stopped: stopped.has(String(p.wa_number)) })) })
})
wa.post('/api/external/whatsapp/batches/:id/:what', async (c) => {
  const no = await ampGate(c); if (no) return no
  const id = Number(c.req.param('id')), what = String(c.req.param('what'))
  const b = await one(c, `SELECT * FROM wa_batches WHERE id = ?${wantsAll(c) ? '' : ' AND ' + AMP_AUD}`, id)
  if (!b) return c.json({ error: 'That send is not here.' }, 404)
  if (what === 'pause' && b.status === 'running') await run(c, "UPDATE wa_batches SET status = 'paused', note = NULL WHERE id = ?", id)
  else if (what === 'resume' && b.status === 'paused') await run(c, "UPDATE wa_batches SET status = 'running', note = NULL WHERE id = ?", id)
  else if (what === 'now' && b.status === 'scheduled') await run(c, "UPDATE wa_batches SET status = 'running' WHERE id = ? AND status = 'scheduled'", id)
  else if (what === 'cancel' && (b.status === 'running' || b.status === 'paused' || b.status === 'scheduled')) {
    await run(c, "UPDATE wa_messages SET status = 'cancelled', updated_at = datetime('now') WHERE batch_id = ? AND status = 'queued'", id)
    await run(c, "UPDATE wa_batches SET status = 'cancelled', finished_at = datetime('now') WHERE id = ?", id)
  } else if (what === 'retry' && b.status !== 'cancelled' && b.status !== 'scheduled') {
    const n = await tryAgain(c, id)
    return n ? c.json({ success: true, retried: n }) : c.json({ error: 'There is nobody to try again in this send.' }, 409)
  } else return c.json({ error: 'That cannot be done to this send now.' }, 409)
  await note(c, 'whatsapp.aimailpilot.' + what, id, {})
  return c.json({ success: true })
})
wa.get('/api/external/whatsapp/thread', async (c) => {
  const no = await ampGate(c); if (no) return no
  const n = ampNumber(c.req.query('number'))
  if (!n) return c.json({ error: 'That mobile number is not complete.' }, 400)
  const k = await one(c, "SELECT *, CASE WHEN last_in_at > datetime('now', '-1 day') THEN 1 ELSE 0 END AS open FROM wa_contacts WHERE wa_number = ?", n)
  const rows = await all(c, 'SELECT id, direction, kind, payload, status, error, created_at, created_by FROM wa_messages WHERE wa_number = ? AND test = 0 ORDER BY id DESC LIMIT 60', n)
  return c.json({ number: shownNumber(n), name: String(k?.name || ''), open: Number(k?.open || 0) === 1, stopped: !!k?.opted_out_at,
    messages: rows.reverse().map(r => { let p: any = {}; try { p = JSON.parse(r.payload || '{}') } catch { p = {} }
      return { id: r.id, out: r.direction === 'out', kind: r.kind, text: String(p.text || (p.type ? '[' + p.type + ']' : '')), status: r.status, error: r.error || '', at: isoZ(r.created_at), by: r.created_by || '' } }) })
})
wa.post('/api/external/whatsapp/reply', async (c) => {
  const no = await ampGate(c); if (no) return no
  const b = await c.req.json().catch(() => ({})) as any
  const n = ampNumber(b.number), text = String(b.text ?? '').trim()
  if (!n || !text) return c.json({ error: 'Type your reply.' }, 400)
  // Refused, never cut: a cut reply would be shown as sent in full.
  if (text.length > 2000) return c.json({ error: 'That reply is longer than 2,000 characters. Make it shorter, or send it in two parts.', field: 'text' }, 400)
  const cfg = await loadCfg(c)
  if (!connected(cfg)) return c.json({ error: 'WhatsApp is not connected yet in Bharat AI.' }, 409)
  const k = await one(c, "SELECT opted_out_at, name, CASE WHEN last_in_at > datetime('now', '-1 day') THEN 1 ELSE 0 END AS open FROM wa_contacts WHERE wa_number = ?", n)
  if (k?.opted_out_at) return c.json({ error: 'They asked us to stop on WhatsApp.' }, 409)
  if (!k || Number(k.open) !== 1) return c.json({ error: ERRORS[131047].words, closed: true }, 409)
  const last = await one(c, "SELECT attendee_id, name, event_id FROM wa_messages WHERE wa_number = ? AND name <> '' ORDER BY id DESC LIMIT 1", n).catch(() => null)
  const sent = await sendNow(c, cfg, { event_id: Number(last?.event_id || 1), direction: 'out', kind: 'reply', wa_number: n, attendee_id: last?.attendee_id ?? null,
    name: oneLine(last?.name || k.name, 120), template: '', payload: JSON.stringify({ text }), created_by: ampBy(b) })
  if (!sent.ok) return c.json({ error: sent.error }, 502)
  return c.json({ success: true })
})
// What is new for AImailPilot (24 Dec 2026). Read only: nothing here sends or changes a row.
// AImailPilot asks every ten minutes with the last ids it has seen, so that (1) a person who
// wrote to us on WhatsApp stops getting its follow-up emails and the message shows on their
// contact there, and (2) a yes ticked on one of our forms shows on their contact there too.
//   ?after=<id of the last message it has seen>      messages people sent us, oldest first
//   ?yes_after=<id of the last yes it has seen>      numbers that ticked "Send me updates on WhatsApp"
// number is the full number as WhatsApp gives it (digits, country code first). ref is the
// AImailPilot contact we last messaged on that number, when there is one: an exact match,
// with no guessing by number. Tests and a person known only by a username are never listed.
wa.get('/api/external/whatsapp/updates', async (c) => {
  const no = await ampGate(c); if (no) return no
  const whole = (v: unknown) => { const n = Math.floor(Number(v)); return Number.isFinite(n) && n > 0 ? n : 0 }
  const after = whole(c.req.query('after')), yesAfter = whole(c.req.query('yes_after'))
  const limit = Math.min(200, whole(c.req.query('limit')) || 100)
  const got = await all(c, "SELECT id, wa_number, name, payload, created_at FROM wa_messages WHERE direction = 'in' AND test = 0 AND id > ? ORDER BY id LIMIT ?", after, limit + 1)
  const rows = got.slice(0, limit)
  const numbers = [...new Set(rows.map(r => String(r.wa_number)))]
  const refs = new Map<string, string>()
  for (let i = 0; i < numbers.length; i += 50) {
    const part = numbers.slice(i, i + 50)
    for (const r of await all(c, `SELECT wa_number, person FROM wa_messages WHERE direction = 'out' AND person LIKE 'amp:%' AND wa_number IN (${part.map(() => '?').join(',')}) ORDER BY id`, ...part))
      refs.set(String(r.wa_number), String(r.person).slice(AMP_REF.length))
  }
  const stopped = rows.length ? await stoppedNumbers(c) : new Set<string>()
  const replies = rows.map(r => {
    let p: any = {}
    try { p = JSON.parse(r.payload || '{}') } catch { p = {} }
    const text = String(p.text || '')
    return { id: Number(r.id), number: String(r.wa_number), name: String(r.name || ''), type: String(p.type || ''), text: text.slice(0, 500), at: isoZ(r.created_at),
      ref: refs.get(String(r.wa_number)) || '', stop: STOP_RE.test(text), stopped: stopped.has(String(r.wa_number)) }
  })
  let yesGot: any[] = []
  try { yesGot = await all(c, 'SELECT id, entity_id, detail, created_at FROM admin_audit WHERE action = ? AND id > ? ORDER BY id LIMIT ?', WA_YES, yesAfter, limit + 1) } catch { yesGot = [] }
  const yesRows = yesGot.slice(0, limit)
  const yes = yesRows.map(r => {
    let d: any = {}
    try { d = JSON.parse(r.detail || '{}') } catch { d = {} }
    return { id: Number(r.id), number: String(r.entity_id || ''), at: isoZ(r.created_at), source: String(d.source || ''), name: String(d.name || '') }
  })
  return c.json({ replies, next_after: rows.length ? Number(rows[rows.length - 1].id) : after, more: got.length > limit,
    yes, next_yes_after: yesRows.length ? Number(yesRows[yesRows.length - 1].id) : yesAfter, yes_more: yesGot.length > limit })
})
// The people behind those yes ticks (27 Dec 2026). Read only, like the route above.
// Most people who tick yes on a Delhi form are not in AImailPilot at all, and it only had their
// number. This gives it the person as they wrote themselves on our own form: the enquiry or the
// registration with that number AND that name, the one nearest in time to the yes. No match, or
// a guest with no email address: email is empty and nothing is guessed.
//   ?after=<id of the last yes it has seen>&limit=<1 to 100, 50 if left out>
// opted_out = they told us to stop marketing emails; stopped = they said STOP on WhatsApp.
wa.get('/api/external/whatsapp/yes-people', async (c) => {
  const no = await ampGate(c); if (no) return no
  const whole = (v: unknown) => { const n = Math.floor(Number(v)); return Number.isFinite(n) && n > 0 ? n : 0 }
  const after = whole(c.req.query('after')), limit = Math.min(100, whole(c.req.query('limit')) || 50)
  const got = await all(c, 'SELECT id, entity_id, detail, created_at FROM admin_audit WHERE action = ? AND id > ? ORDER BY id LIMIT ?', WA_YES, after, limit + 1)
  const rows = got.slice(0, limit)
  const plain = (v: unknown) => oneLine(v, 120).toLowerCase()
  const last10 = (col: string) => `substr(replace(replace(replace(replace(replace(replace(${col}, ' ', ''), '-', ''), '+', ''), '(', ''), ')', ''), '.', ''), -10)`
  const have = hooks.columns ? await hooks.columns(c) : new Set<string>()
  const outParts = [have.has('marketing_consent') ? 'marketing_consent = 0' : '', have.has('unsubscribed_at') ? 'unsubscribed_at IS NOT NULL' : ''].filter(Boolean)
  const found = new Map<string, any[]>()
  const keep = (r: any) => { const n = ampNumber(r.phone); if (n) found.set(n, [...(found.get(n) || []), r]) }
  const keys = [...new Set(rows.map(r => String(r.entity_id).slice(-10)))]
  for (let i = 0; i < keys.length; i += 50) {
    const part = keys.slice(i, i + 50), marks = part.map(() => '?').join(',')
    for (const r of await all(c, `SELECT name, email, phone, organization AS company, metadata, created_at FROM inquiries WHERE ${last10('phone')} IN (${marks})`, ...part)) {
      let m: any = {}
      try { m = JSON.parse(r.metadata || '{}') || {} } catch { m = {} }
      keep({ ...r, job_title: m.designation || m.job_title || '', city: m.city || '', country: '' })
    }
    for (const r of await all(c, `SELECT name, email, mobile AS phone, company, job_title, city, country, created_at FROM attendees WHERE ${last10('mobile')} IN (${marks})`, ...part)) keep(r)
  }
  const ms = (v: unknown) => Date.parse(isoZ(v)) || 0
  const people = rows.map(r => {
    let d: any = {}
    try { d = JSON.parse(r.detail || '{}') } catch { d = {} }
    const best = (found.get(String(r.entity_id)) || []).filter(x => plain(x.name) === plain(d.name) && !isNoEmail(x.email))
      .sort((a, b) => Math.abs(ms(a.created_at) - ms(r.created_at)) - Math.abs(ms(b.created_at) - ms(r.created_at)))[0]
    return { id: Number(r.id), number: String(r.entity_id || ''), at: isoZ(r.created_at), source: String(d.source || ''), name: String(d.name || ''),
      email: String(best?.email || '').trim().toLowerCase(), company: oneLine(best?.company, 160), job_title: oneLine(best?.job_title, 120), city: oneLine(best?.city, 80), country: oneLine(best?.country, 60) }
  })
  const emails = [...new Set(people.map(p => p.email).filter(Boolean))], out = new Set<string>()
  if (outParts.length) for (let i = 0; i < emails.length; i += 50) {
    const part = emails.slice(i, i + 50)
    for (const r of await all(c, `SELECT DISTINCT lower(email) AS email FROM attendees WHERE lower(email) IN (${part.map(() => '?').join(',')}) AND (${outParts.join(' OR ')})`, ...part)) out.add(String(r.email))
  }
  const stopped = rows.length ? await stoppedNumbers(c) : new Set<string>()
  return c.json({ people: people.map(p => ({ ...p, opted_out: out.has(p.email), stopped: stopped.has(p.number) })),
    next_after: rows.length ? Number(rows[rows.length - 1].id) : after, more: got.length > limit })
})
// The organiser's switch (Admin -> WhatsApp -> Setup).
wa.post('/api/admin/whatsapp/aimailpilot', async (c) => {
  if (!(await ready(c))) return notReady(c)
  const b = await c.req.json().catch(() => ({})) as any
  await saveSetting(c, AMP_KEY, b.on === true ? 'on' : 'off')
  await note(c, 'whatsapp.aimailpilot.' + (b.on === true ? 'on' : 'off'), null, {})
  return c.json({ success: true, ...(await overview(c)) })
})

// ---------- Meta calls us: delivered, read, failed, and replies ----------

wa.get('/api/whatsapp/webhook', async (c) => {
  const want = await verifyToken(c)
  const got = String(c.req.query('hub.verify_token') || '')
  if (c.req.query('hub.mode') !== 'subscribe' || !want || !sameText(got, want)) return c.text('Forbidden', 403)
  return c.text(String(c.req.query('hub.challenge') || ''), 200)
})

const stamp = (seconds: unknown) => {
  const n = Number(seconds)
  const d = Number.isFinite(n) && n > 0 ? new Date(n * 1000) : new Date()
  return d.toISOString().slice(0, 19).replace('T', ' ')
}
async function applyStatus(c: any, s: any) {
  const id = String(s?.id || ''), st = String(s?.status || ''), when = stamp(s?.timestamp)
  if (!id) return
  const cat = s?.pricing?.category ? String(s.pricing.category).slice(0, 40) : null
  const typ = s?.pricing?.type ? String(s.pricing.type).slice(0, 40) : null
  const price = ', price_category = COALESCE(?, price_category), price_type = COALESCE(?, price_type)'
  if (st === 'sent') await run(c, `UPDATE wa_messages SET status = CASE WHEN status IN ('queued', 'sending', 'sent') THEN 'sent' ELSE status END, sent_at = COALESCE(sent_at, ?), updated_at = datetime('now')${price} WHERE wamid = ?`, when, cat, typ, id)
  else if (st === 'delivered') await run(c, `UPDATE wa_messages SET status = CASE WHEN status = 'read' THEN 'read' ELSE 'delivered' END, delivered_at = COALESCE(delivered_at, ?), error = NULL, error_code = NULL, updated_at = datetime('now')${price} WHERE wamid = ?`, when, cat, typ, id)
  else if (st === 'read') await run(c, `UPDATE wa_messages SET status = 'read', read_at = COALESCE(read_at, ?), delivered_at = COALESCE(delivered_at, ?), error = NULL, error_code = NULL, updated_at = datetime('now')${price} WHERE wamid = ?`, when, when, cat, typ, id)
  else if (st === 'failed') {
    const e = (s.errors || [])[0] || {}
    const code = Number(e.code || 0)
    const words = errorWords(code, e?.error_data?.details || e.message || e.title || '')
    // Meta took the message, then refused it for a reason that is ours or the account's (no
    // way to pay, a locked account, a paused message). As when Meta refuses at once: the
    // person goes back in the queue of their send, that send stops with the reason, and an
    // account fault stops every running send. Resume once it is fixed; nobody is lost.
    const ex = ERRORS[code]
    if (ex?.stop) {
      const row = await one(c, `SELECT m.id, m.batch_id, b.status AS batch_status FROM wa_messages m LEFT JOIN wa_batches b ON b.id = m.batch_id
         WHERE m.wamid = ? AND m.status NOT IN ('delivered', 'read')`, id).catch(() => null)
      if (!ex.mine) await pauseBatches(c, words, null)
      if (row && row.batch_id != null && row.batch_status !== 'cancelled') {
        await run(c, "UPDATE wa_messages SET status = 'queued', wamid = NULL, sent_at = NULL, error = ?, error_code = ?, updated_at = datetime('now') WHERE id = ? AND status NOT IN ('delivered', 'read')",
          words, code, row.id)
        // A send that had finished opens again, paused, so Resume can reach this person.
        await run(c, "UPDATE wa_batches SET status = 'paused', note = ?, finished_at = NULL WHERE id = ? AND status IN ('running', 'paused', 'done')", words, row.batch_id)
        await note(c, 'whatsapp.paused', Number(row.batch_id), { code, why: words, late: 1 })
        return
      }
    }
    await run(c, "UPDATE wa_messages SET status = CASE WHEN status IN ('delivered', 'read') THEN status ELSE 'failed' END, error = ?, error_code = ?, updated_at = datetime('now') WHERE wamid = ?",
      words, code || null, id)
  }
}
async function setStopped(c: any, number: string, on: boolean, by: string) {
  await run(c, `INSERT INTO wa_contacts (wa_number, opted_out_at, opted_out_by, updated_at) VALUES (?, ${on ? "datetime('now')" : 'NULL'}, ?, datetime('now'))
     ON CONFLICT(wa_number) DO UPDATE SET opted_out_at = excluded.opted_out_at, opted_out_by = excluded.opted_out_by, updated_at = excluded.updated_at`, number, on ? by : null)
  if (on) await run(c, "UPDATE wa_messages SET status = 'skipped', error = 'Asked us to stop on WhatsApp', updated_at = datetime('now') WHERE wa_number = ? AND direction = 'out' AND status = 'queued'", number)
}
async function applyInbound(c: any, cfg: Cfg, m: any, profile: string, phoneId = '') {
  const from = String(m?.from || '').replace(/\D/g, '')
  const id = String(m?.id || '')
  if (!from || !id) return // a person known only by a username: no number to file them under
  const type = String(m.type || '')
  const text = type === 'text' ? String(m.text?.body || '') : type === 'button' ? String(m.button?.text || '')
    : type === 'interactive' ? String(m.interactive?.button_reply?.title || m.interactive?.list_reply?.title || '')
    : type === 'reaction' ? String(m.reaction?.emoji || '') : ''
  // The id behind a tapped button or list row (a chat flow's answer, something in the shop),
  // and a form that came back filled in (24 Dec 2026).
  const tapId = type === 'interactive' ? String(m.interactive?.button_reply?.id || m.interactive?.list_reply?.id || '') : ''
  const form = await moreFormAnswer(c, m).catch(() => null)
  // What is kept: the words, or a photo's caption, a place, a contact card, a form's answers.
  const kept = text || (form ? form.words : '') || inboundWords(m)
  const last = await one(c, "SELECT attendee_id, name, event_id FROM wa_messages WHERE wa_number = ? AND direction = 'out' ORDER BY id DESC LIMIT 1", from).catch(() => null)
  const ins = await run(c, `INSERT OR IGNORE INTO wa_messages (event_id, direction, kind, wa_number, attendee_id, name, payload, status, wamid, created_at, updated_at)
     VALUES (?, 'in', 'in', ?, ?, ?, ?, 'received', ?, ?, datetime('now'))`,
    Number(last?.event_id || 1), from, last?.attendee_id ?? null, oneLine(last?.name || profile, 120),
    JSON.stringify({ type, text: kept.slice(0, 4000), reply_to: String(m.context?.id || '') }), id, stamp(m.timestamp))
  if (changed(ins) !== 1) return // Meta sends a message again when it is unsure we got it
  await run(c, `INSERT INTO wa_contacts (wa_number, name, last_in_at, unread, updated_at) VALUES (?, ?, datetime('now'), 1, datetime('now'))
     ON CONFLICT(wa_number) DO UPDATE SET name = CASE WHEN excluded.name <> '' THEN excluded.name ELSE wa_contacts.name END, last_in_at = excluded.last_in_at, unread = wa_contacts.unread + 1, updated_at = excluded.updated_at`,
    from, oneLine(profile, 120))
  const messageId = Number((ins as any)?.meta?.last_row_id || 0)
  await lineSeen(c, cfg, phoneId, from, messageId).catch(() => null)
  const later = async (job: Promise<any>) => { try { c.executionCtx.waitUntil(job) } catch { await job } }
  const desk = await deskInbound(c, m, from, messageId).catch(() => ({ media: false }))
  // The file is fetched after Meta has its answer; the minute clock tries again if it fails.
  if (desk.media && cfg.token) await later(fetchMedia(c, cfg, (p) => graph(cfg, 'GET', p), { messageId }).catch(() => 0))
  const stop = STOP_RE.test(text), start = !stop && START_RE.test(text)
  if (!stop && !start) {
    // Our own answers (keyword, away, welcome): only when Bharti did not answer and nobody on
    // the team is answering, so a person never gets two answers to one message.
    const deskAnswer = async () => {
      if (type === 'reaction' || !connected(cfg)) return
      const k = await one(c, 'SELECT opted_out_at FROM wa_contacts WHERE wa_number = ?', from).catch(() => null)
      if (k?.opted_out_at) return
      const a = await deskReplyFor(c, cfg.set[REPLIES_KEY], from, kept, messageId)
      if (a) await sendNow(c, cfg, { event_id: Number(last?.event_id || 1), direction: 'out', kind: 'reply', wa_number: from, attendee_id: last?.attendee_id ?? null,
        name: oneLine(last?.name || profile, 120), template: '', payload: JSON.stringify({ text: a.text, auto: 1, desk: a.kind }), created_by: 'automatic' })
    }
    // `person`: these words say that a person will reply, so the chat waits for one (owedSql).
    const reply = async (words: string, image?: string, person?: boolean) => {
      if (!connected(cfg) || !String(words || '').trim()) return false
      const k = await one(c, 'SELECT opted_out_at FROM wa_contacts WHERE wa_number = ?', from).catch(() => null)
      if (k?.opted_out_at) return false
      const payload = { text: words, ...(/^https:\/\//.test(String(image || '')) ? { image } : {}), auto: 1, ...(person ? { person: 1 } : {}) }
      const sent = await sendNow(c, cfg, { event_id: Number(last?.event_id || 1), direction: 'out', kind: 'reply', wa_number: from, attendee_id: last?.attendee_id ?? null,
        name: oneLine(last?.name || profile, 120), template: '', payload: JSON.stringify(payload), created_by: 'bharti' })
      return sent.ok
    }
    // After Meta has its answer: a flow's steps, or Bharti writing a reply, take some seconds.
    // One message gets one kind of answer: a chat flow, the shop or a form first (24 Dec 2026);
    // else Bharti; else the keyword, away or welcome words. Then the team's phones are told,
    // unless Bharti answered or a flow is still in the middle of its questions. Bharti saying
    // "someone from our team will reply to you here" is not an answer: the phones are told.
    const job = (async () => {
      const took: { took: boolean; person: boolean; ended?: boolean } = type === 'reaction' ? { took: false, person: false }
        : await moreInbound(c, cfg, { from, text, kept, tapId, type, messageId, form }).catch(() => ({ took: false, person: false }))
      let bharti = false, promised = false
      if (!took.took) {
        if (hooks.inbound && text.trim()) {
          const b = await hooks.inbound(c, { from, text, name: oneLine(profile, 120), type, reply }).catch(() => null)
          bharti = !!b?.replied
          promised = !!b?.person
        }
        if (!bharti) await deskAnswer().catch(() => null)
      }
      if (type !== 'reaction' && (took.person || took.ended || promised || (!took.took && !bharti)))
        await moreAlert(c, { from, name: oneLine(last?.name || profile, 80), text: kept.slice(0, 160), messageId, force: took.person }).catch(() => 0)
    })().catch(() => null)
    await later(job)
    return
  }
  const was = await one(c, 'SELECT opted_out_at FROM wa_contacts WHERE wa_number = ?', from).catch(() => null)
  await setStopped(c, from, stop, 'reply')
  // They are told once, when it changes. Someone sending STOP and START in turns gets
  // two answers a day and no more: each answer is a message we pay for.
  if ((stop ? !!was?.opted_out_at : !was?.opted_out_at) || !connected(cfg)) return
  const autos = await one(c, `SELECT COUNT(*) AS n FROM wa_messages WHERE wa_number = ? AND direction = 'out' AND created_by = 'automatic' AND payload NOT LIKE '%"desk":"%' AND payload NOT LIKE '%"flow":1%' AND created_at > datetime('now', '-1 day')`, from).catch(() => null)
  if (Number(autos?.n || 0) >= 2) return
  const words = stop ? 'Done. You will not get WhatsApp messages from Bharat AI Innovation any more. Reply START if you change your mind.'
    : 'Thank you. You will get WhatsApp messages from Bharat AI Innovation again. Reply STOP at any time to stop them.'
  await sendNow(c, cfg, { event_id: Number(last?.event_id || 1), direction: 'out', kind: 'reply', wa_number: from, attendee_id: last?.attendee_id ?? null, name: oneLine(last?.name || profile, 120),
    template: '', payload: JSON.stringify({ text: words, auto: 1 }), created_by: 'automatic' })
}

wa.post('/api/whatsapp/webhook', async (c) => {
  // Meta's calls are a few kilobytes. Anything huge is not Meta and is not read.
  if (Number(c.req.header('content-length') || 0) > 2000000) return c.json({ error: 'too large' }, 413)
  const raw = await c.req.text()
  const cfg = await loadCfg(c)
  // Without Meta's app secret nobody can prove a call is Meta's, so nothing is believed.
  if (!cfg.appSecret) return c.json({ error: 'not configured' }, 503)
  const sig = String(c.req.header('X-Hub-Signature-256') || '').replace(/^sha256=/i, '').toLowerCase()
  if (!sameText(sig, await hmacHex(cfg.appSecret, raw))) return c.json({ error: 'bad signature' }, 401)
  if (!(await ready(c))) return c.json({ error: 'not ready' }, 503)
  let body: any = null
  try { body = JSON.parse(raw) } catch { return c.json({ error: 'bad body' }, 400) }
  for (const entry of (body?.entry || []) as any[]) {
    for (const ch of (entry?.changes || []) as any[]) {
      const v = ch?.value || {}
      try {
        if (ch.field === 'message_template_status_update' && v.message_template_name) {
          await run(c, "UPDATE wa_templates SET status = ?, rejected_reason = ?, updated_at = datetime('now') WHERE name = ?",
            String(v.event || 'PENDING').toUpperCase(), v.reason && v.reason !== 'NONE' ? String(v.reason).slice(0, 200) : null, String(v.message_template_name))
          continue
        }
        if (ch.field !== 'messages') continue
        // Another number on the same Meta account is not ours to record, unless the team
        // switched it on as a second number (Setup, 24 Dec 2026).
        const pid = String(v.metadata?.phone_number_id || '')
        if (cfg.phoneId && pid && pid !== cfg.phoneId && !(await linesOn(c, cfg).catch(() => new Map())).has(pid)) continue
        for (const s of (v.statuses || []) as any[]) await applyStatus(c, s)
        const names = new Map<string, string>(((v.contacts || []) as any[]).map(p => [String(p?.wa_id || ''), String(p?.profile?.name || '')]))
        for (const m of (v.messages || []) as any[]) await applyInbound(c, cfg, m, names.get(String(m?.from || '')) || '', pid)
      } catch { /* one bad item never loses the rest of the call */ }
    }
  }
  return c.json({ ok: true })
})

// ---------- the button on every message ----------

wa.get('/w/:code', async (c, next) => {
  // /w/ is shared with the campus recording links (/w/jnu, /w/djsce in index.tsx, sent in
  // the reports email). Only our own shape is ours; anything else goes on to that route,
  // which before 23 Nov 2026 never ran: every recording link landed on the home page.
  // <row>-<signature>, and b1 for a message's second link button.
  const m = /^(\d{1,12})-([0-9a-f]{12})(?:b([1-9]))?$/.exec(String(c.req.param('code') || ''))
  if (!m) return next()
  c.header('Cache-Control', 'no-store')
  c.header('X-Robots-Tag', 'noindex, nofollow')
  if (!sameText(m[2], (await codeFor(c, m[1])).split('-')[1] || '')) return c.redirect(SITE + '/', 302)
  const row = await one(c, 'SELECT id, event_id, payload, target_url, sent_at, created_at FROM wa_messages WHERE id = ?', Number(m[1])).catch(() => null)
  let target = String(row?.target_url || '')
  if (row && m[3]) {
    let q: any = {}
    try { q = JSON.parse(row.payload || '{}') } catch { q = {} }
    target = String((Array.isArray(q.urls) ? q.urls.find((u: any) => Number(u.n) === Number(m[3])) : null)?.target || '')
  }
  if (!row || !/^https:\/\//.test(target)) return c.redirect(SITE + '/', 302)
  // A link checker is not the person: it is sent on, and nothing is noted or signed in.
  const robot = /facebookexternalhit|^WhatsApp\/|bot\b|crawler|spider|preview/i.test(c.req.header('User-Agent') || '')
  if (!robot) {
    try { await run(c, "UPDATE wa_messages SET clicked_at = COALESCE(clicked_at, datetime('now')) WHERE id = ?", row.id) } catch { /* the tap still works */ }
    await noteTap(c, Number(row.id), m[3] ? Number(m[3]) + 1 : 1)
    let p: any = {}
    try { p = JSON.parse(row.payload || '{}') } catch { p = {} }
    const sent = Date.parse(String(row.sent_at || row.created_at || '').replace(' ', 'T') + 'Z')
    if (!m[3] && p.signin?.email && hooks.signIn && Number.isFinite(sent) && Date.now() - sent < SIGN_IN_DAYS * 86400000) {
      try { const href = await hooks.signIn(c, Number(row.event_id || 1), String(p.signin.email), String(p.signin.action || 'download-pass')); if (/^https:\/\//.test(href)) target = href } catch { /* the plain link asks them to sign in */ }
    }
  }
  return c.redirect(target, 302)
})

// ---------- Admin -> WhatsApp ----------

// The team's saved answers for the Replies tab: [{ title, text }], kept in app_settings.
const QUICK_KEY = 'whatsapp_quick_replies'
function quickReplies(cfg: Cfg): { title: string; text: string }[] {
  try {
    const v = JSON.parse(cfg.set[QUICK_KEY] || '[]')
    return Array.isArray(v) ? v.filter(x => x && x.text).slice(0, 30).map(x => ({ title: oneLine(x.title || x.text, 40), text: String(x.text).slice(0, 1000) })) : []
  } catch { return [] }
}

// The newest refusal about our account (no way to pay, a lock, the key, the number) in the
// last 14 days, unless a message sent after it has reached someone: then it is fixed.
async function accountTrouble(c: any): Promise<{ words: string; code: number; at: string; test: boolean } | null> {
  try {
    const r = await one(c, `SELECT id, error, error_code, updated_at, test FROM wa_messages WHERE direction = 'out' AND error_code IN (${ACCOUNT_CODES.map(() => '?').join(',')})
       AND updated_at > datetime('now', '-14 days') ORDER BY updated_at DESC, id DESC LIMIT 1`, ...ACCOUNT_CODES)
    if (!r) return null
    // After it: a newer message, sent at or after the refusal (times are to the second).
    const since = await one(c, "SELECT 1 AS y FROM wa_messages WHERE direction = 'out' AND status IN ('delivered', 'read') AND id > ? AND sent_at >= ? LIMIT 1", r.id, r.updated_at)
    if (since) return null
    return { words: String(r.error || errorWords(Number(r.error_code), '')), code: Number(r.error_code), at: String(r.updated_at), test: !!Number(r.test) }
  } catch { return null }
}
// One message's state, for the screen to follow a test until WhatsApp says it arrived.
function messageState(r: any) {
  return { id: Number(r.id), number: shownNumber(String(r.wa_number || '')), status: String(r.status || ''), error: String(r.error || ''), code: Number(r.error_code || 0) || null,
    template: String(r.template || ''), created_at: r.created_at || '', sent_at: r.sent_at || '', delivered_at: r.delivered_at || '', read_at: r.read_at || '' }
}
async function recentTests(c: any) {
  try {
    return (await all(c, "SELECT id, wa_number, status, error, error_code, template, created_at, sent_at, delivered_at, read_at FROM wa_messages WHERE direction = 'out' AND test = 1 ORDER BY id DESC LIMIT 5")).map(messageState)
  } catch { return [] }
}

// What the team screen needs to know: is migration 0079 in, who is on the team, the answers
// that go by themselves, and whether held-back people are tried again.
async function deskState(c: any, cfgOrSoon: Cfg | Promise<Cfg>) {
  const [on, team, cfg] = await Promise.all([deskReady(c), deskTeam(c), cfgOrSoon])
  return { ready: on, command: on ? '' : DESK_MIGRATION, me: actorOf(c).replace(/^unnamed operator$/, ''), team, replies: readReplies(cfg.set[REPLIES_KEY]), auto_retry: cfg.set[RETRY_KEY] === 'on' }
}
// Why the ones that did not arrive did not arrive, for each send. Held back by WhatsApp itself
// (too many business messages lately) is counted apart: nothing is wrong with those people.
async function whyNot(c: any, ids: number[]): Promise<any[]> {
  return ids.length ? all(c, `SELECT batch_id, COALESCE(error, '') AS error, MAX(error_code) AS code, COUNT(*) AS n FROM wa_messages WHERE batch_id IN (${ids.map(() => '?').join(',')})
     AND status = 'failed' GROUP BY batch_id, error ORDER BY n DESC`, ...ids) : []
}
const reasonsOf = (why: any[], id: number) => why.filter(x => Number(x.batch_id) === id).slice(0, 6).map(x => ({ words: String(x.error || 'WhatsApp gave no reason'), n: Number(x.n), ...(ERRORS[Number(x.code)]?.retry ? { retry: true } : {}) }))
const limitedOf = (why: any[], id: number) => why.filter(x => Number(x.batch_id) === id && ERRORS[Number(x.code)]?.retry && ERRORS[Number(x.code)]?.person).reduce((s, x) => s + Number(x.n), 0)
async function repliedTo(c: any, ids: number[]): Promise<Map<number, number>> {
  const rows = ids.length ? await all(c, `SELECT o.batch_id, COUNT(DISTINCT o.wa_number) AS n FROM wa_messages o WHERE o.batch_id IN (${ids.map(() => '?').join(',')})
     AND EXISTS (SELECT 1 FROM wa_messages i WHERE i.direction = 'in' AND i.wa_number = o.wa_number AND i.id > o.id) GROUP BY o.batch_id`, ...ids) : []
  return new Map(rows.map(r => [Number(r.batch_id), Number(r.n)] as [number, number]))
}

// What the screen shows that does not depend on which sends are listed, asked side by side.
const firstReads = (c: any, cfg: Promise<Cfg>) => Promise.all([
  templateRows(c),
  all(c, 'SELECT * FROM wa_batches ORDER BY id DESC LIMIT 40'),
  all(c, "SELECT status, COUNT(*) AS n, SUM(CASE WHEN clicked_at IS NOT NULL THEN 1 ELSE 0 END) AS taps FROM wa_messages WHERE direction = 'out' AND test = 0 GROUP BY status"),
  one(c, 'SELECT COALESCE(SUM(unread), 0) AS n FROM wa_contacts'),
  all(c, 'SELECT id, title FROM events ORDER BY id').catch(() => [] as any[]),
  all(c, `SELECT template, SUM(CASE WHEN status IN ('sent', 'delivered', 'read') THEN 1 ELSE 0 END) AS sent, SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) AS failed, MAX(created_at) AS last_at
     FROM wa_messages WHERE kind = 'auto' AND direction = 'out' GROUP BY template`),
  one(c, 'SELECT COUNT(*) AS n FROM admin_audit WHERE action = ?', WA_YES).catch(() => null),
  listsReady(c), listNames(c).catch(() => []), deskState(c, cfg), usedToday(c), accountTrouble(c), recentTests(c)])
// The team waits for this one on every visit, and our database is far away: everything is asked
// in groups (lib/read-together.ts), a few trips in all, not one trip per question.
async function overview(asked: any) {
  const c = readTogether(asked), cfgSoon = loadCfg(c)
  const [cfg, isReady, early, extra] = await Promise.all([cfgSoon, ready(c), tablesThere ? firstReads(c, cfgSoon) : null,
    moreState(c, cfgSoon).catch(() => ({ ready: false, command: MORE_MIGRATION, lines: [], forms: [], flows: [], shop: 0, pay_on: false }))])
  const state = { token: !!cfg.token, phone_id: !!cfg.phoneId, waba_id: !!cfg.wabaId, app_secret: !!cfg.appSecret, app_id: !!cfg.appId }
  const [from, to] = hoursOf(cfg.set.whatsapp_hours || '')
  let checked: any = null
  try { checked = cfg.set.whatsapp_checked ? JSON.parse(cfg.set.whatsapp_checked) : null } catch { checked = null }
  const base: any = { ready: isReady, command: isReady ? '' : MIGRATION, connected: connected(cfg), config: state, config_from: cfg.from,
    webhook_url: SITE + '/api/whatsapp/webhook', verify_token: await verifyToken(c), checked, our_name: { ...nameState(checked, appliedName(cfg)), at: String(appliedName(cfg)?.at || '') },
    settings: { sending: cfg.set.whatsapp_sending === 'off' ? 'off' : 'on', per_minute: numberSetting(cfg, 'whatsapp_per_minute', DEFAULT_PER_MINUTE, 1, 60),
      daily_limit: numberSetting(cfg, 'whatsapp_daily_limit', DEFAULT_DAILY_LIMIT, 1, 1000000), hours_from: from, hours_to: to },
    open_now: indiaHour() >= from && indiaHour() < to, footer: FOOTER, mcp: mcpState(cfg),
    aimailpilot: { on: cfg.set[AMP_KEY] === 'on', linked: !!c.env?.ATTENDEE_EXPORT_SECRET } }
  base.more = extra
  if (!isReady) return { ...base, templates: shapeTemplates([]), batches: [], totals: {}, used_today: 0, unread: 0, events: [], passes: [], auto: [], lists: [] }
  const [tpls, batches, totals, unread, events, autoCounts, saidYes, haveLists, lists, desk, usedNow, trouble, tests] = early || await firstReads(c, cfgSoon)
  base.lists_ready = haveLists
  if (!haveLists) base.lists_command = MIGRATION_0081
  base.lists = lists
  base.auto = autoState(cfg, tpls, autoCounts)
  const ids = batches.map(b => Number(b.id))
  const sum: Record<string, number> = {}
  let taps = 0
  for (const t of totals) { sum[String(t.status)] = Number(t.n); taps += Number(t.taps || 0) }
  const photoIds = batches.filter(b => b.kind === 'photos').map(b => Number(b.id))
  const [per, replied, why, times, reached] = await Promise.all([
    ids.length ? all(c, `SELECT batch_id, status, COUNT(*) AS n, SUM(CASE WHEN clicked_at IS NOT NULL THEN 1 ELSE 0 END) AS taps FROM wa_messages WHERE batch_id IN (${ids.map(() => '?').join(',')}) GROUP BY batch_id, status`, ...ids) : [] as any[],
    repliedTo(c, ids),
    // Why the ones that did not arrive did not arrive, most common first.
    whyNot(c, ids),
    scheduleTimes(c, ids).catch(() => new Map<number, string>()),
    // A photos send: how many looked at their photos, and saved any, after it reached them.
    photoIds.length ? all(c, `SELECT batch_id, person, sent_at FROM wa_messages WHERE batch_id IN (${photoIds.map(() => '?').join(',')})
     AND status IN ('sent', 'delivered', 'read') AND person <> ''`, ...photoIds) : [] as any[]])
  const pm = reached.length ? await photoMarks(c, reached.map(r => String(r.person))) : new Map<string, Marks>()
  const after = new Map<number, { looked: number; saved: number }>()
  for (const r of reached) {
    const m = pm.get(String(r.person)), a = after.get(Number(r.batch_id)) || { looked: 0, saved: 0 }
    if (m && afterSend(m.looked_last, r.sent_at)) a.looked++
    if (m && afterSend(m.saved_last, r.sent_at)) a.saved++
    after.set(Number(r.batch_id), a)
  }
  return { ...base, desk, templates: shapeTemplates(tpls), used_today: usedNow, unread: Number(unread?.n || 0), events: events.map((e: any) => ({ id: Number(e.id), title: String(e.title || ''), over: hooks.eventsAhead ? !hooks.eventsAhead().includes(Number(e.id)) : false })), quick: quickReplies(cfg), said_yes: Number(saidYes?.n || 0),
    totals: { ...sum, taps }, trouble, tests,
    batches: batches.map(b => {
      const counts: Record<string, number> = {}
      let t = 0
      for (const p of per) if (Number(p.batch_id) === Number(b.id)) { counts[String(p.status)] = Number(p.n); t += Number(p.taps || 0) }
      return { ...b, counts, taps: t, ...(b.status === 'scheduled' ? { send_at: times.get(Number(b.id)) || '' } : {}), replied: replied.get(Number(b.id)) || 0, limited: limitedOf(why, Number(b.id)),
        ...(b.kind === 'photos' ? { looked_after: after.get(Number(b.id))?.looked || 0, saved_after: after.get(Number(b.id))?.saved || 0 } : {}),
        reasons: reasonsOf(why, Number(b.id)) }
    }) }
}
wa.get('/api/admin/whatsapp', async (c) => { c.header('Cache-Control', 'no-store'); return c.json(await overview(c)) })
listRoutes(wa, { ready, actor: actorOf, note, stopped: stoppedNumbers, yes: yesNumbers })

// Setup: the values from Meta. An empty box is left as it is; nothing is ever sent back.
wa.post('/api/admin/whatsapp/config', async (c) => {
  const b = await c.req.json().catch(() => ({})) as any
  const saved: string[] = []
  const was = await loadCfg(c)
  const rules: [string, string, RegExp, string][] = [
    ['token', 'whatsapp_token', /^[A-Za-z0-9_\-|.]{40,600}$/, 'The access key should be one long line of letters and numbers, with no spaces.'],
    ['phone_id', 'whatsapp_phone_id', /^\d{8,24}$/, 'The Phone number ID is digits only (it is not the phone number).'],
    ['waba_id', 'whatsapp_waba_id', /^\d{8,24}$/, 'The WhatsApp Business Account ID is digits only.'],
    ['app_secret', 'whatsapp_app_secret', /^[a-f0-9]{24,64}$/i, 'The App secret is 32 letters and numbers.'],
    ['app_id', 'whatsapp_app_id', /^\d{8,24}$/, 'The App ID is digits only.']]
  for (const [field, key, re, words] of rules) {
    const v = String(b[field] ?? '').trim()
    if (!v) continue
    if (!re.test(v)) return c.json({ error: words, field }, 400)
    await saveSetting(c, key, v)
    saved.push(field)
  }
  if (!saved.length) return c.json({ error: 'Paste at least one value.' }, 400)
  // A different WhatsApp account (moving from Meta's test number to our own) has approved
  // nothing yet: Meta approves each message per account. A different number has not been
  // checked or registered. Neither may go on showing what the old one said.
  const now = await loadCfg(c)
  if (was.wabaId && now.wabaId !== was.wabaId && (await ready(c))) {
    await run(c, "UPDATE wa_templates SET status = 'draft', meta_id = NULL, meta_category = NULL, rejected_reason = NULL, submitted_at = NULL, updated_at = datetime('now')")
    saved.push('templates_reset')
  }
  if (was.phoneId && now.phoneId !== was.phoneId) { await saveSetting(c, 'whatsapp_checked', ''); await saveSetting(c, NAME_APPLIED, '') }
  await note(c, 'whatsapp.config', null, { saved })
  return c.json({ success: true, saved, ...(await overview(c)) })
})

// Asks Meta who we are: the number, its name, its health, how many people a day, and
// whether Meta is set to call our webhook. Saves what it learns for the screen.
wa.post('/api/admin/whatsapp/check', async (c) => {
  const cfg = await loadCfg(c)
  if (!connected(cfg)) return c.json({ error: 'Paste the access key and the Phone number ID first.' }, 409)
  const a = await graph(cfg, 'GET', `${cfg.phoneId}?fields=display_phone_number,verified_name,quality_rating,code_verification_status`)
  if (!a.ok) return c.json({ error: errorWords(a.code, a.message) }, 502)
  const extra = await graph(cfg, 'GET', `${cfg.phoneId}?fields=whatsapp_business_manager_messaging_limit,status,name_status`)
  const tier = String(extra.json?.whatsapp_business_manager_messaging_limit || '')
  const limit = tierNumber(tier)
  const out: any = { at: new Date().toISOString(), number: String(a.json.display_phone_number || ''), name: String(a.json.verified_name || ''), quality: String(a.json.quality_rating || ''),
    number_status: String(extra.json?.status || ''), name_status: String(extra.json?.name_status || ''), tier, daily_limit: limit || null, webhook: '' }
  // Our name in people's chats: a new name waiting at Meta, and whether the business is
  // verified. Asked apart, so an answer Meta does not give costs nothing else.
  const [next, biz] = await Promise.all([
    graph(cfg, 'GET', `${cfg.phoneId}?fields=new_display_name,new_name_status`),
    cfg.wabaId ? graph(cfg, 'GET', `${cfg.wabaId}?fields=business_verification_status`) : null])
  if (next.ok && next.json?.new_display_name) { out.new_name = oneLine(next.json.new_display_name, 120); out.new_name_status = String(next.json.new_name_status || '') }
  out.business = biz?.ok ? String(biz.json?.business_verification_status || '') : ''
  if (limit) await saveSetting(c, 'whatsapp_daily_limit', String(limit))
  if (cfg.wabaId) {
    // Meta only calls our webhook for this account once the app is "subscribed" to it.
    // Another app (a vendor's) may be subscribed to the same account: only ours counts.
    const subs = await graph(cfg, 'GET', `${cfg.wabaId}/subscribed_apps`)
    const apps = (subs.json?.data || []) as any[]
    const ours = cfg.appId ? apps.some(x => String(x?.whatsapp_business_api_data?.id || x?.id || '') === cfg.appId) : apps.length > 0
    if (subs.ok && !ours) { const s = await graph(cfg, 'POST', `${cfg.wabaId}/subscribed_apps`); out.webhook = s.ok ? 'subscribed' : 'not subscribed: ' + errorWords(s.code, s.message) }
    else out.webhook = subs.ok ? 'subscribed' : 'could not be checked: ' + errorWords(subs.code, subs.message)
    if (await ready(c)) out.templates_error = await refreshTemplates(c, cfg)
  }
  await saveSetting(c, 'whatsapp_checked', JSON.stringify(out))
  return c.json({ success: true, check: out, ...(await overview(c)) })
})

// Registers our number with WhatsApp's Cloud API, once. Until then Meta answers every
// send with 133010 and the number's status is PENDING. The PIN is the number's two-step
// PIN: the organiser chooses it the first time (it becomes the PIN) or types the one already
// set. It goes to Meta and is kept nowhere, not even in the audit log. Meta allows 10 tries
// in 3 days, so a number that is already CONNECTED is not registered again, except on
// purpose (`again`): that is how an approved name reaches people's phones (27 Dec 2026).
// `new_pin`: nobody knows the PIN, so the one typed becomes the number's PIN first.
wa.post('/api/admin/whatsapp/register', async (c) => {
  const cfg = await loadCfg(c)
  if (!connected(cfg)) return c.json({ error: 'Paste the access key and the Phone number ID first.' }, 409)
  const b = await c.req.json().catch(() => ({})) as any
  const pin = String(b.pin ?? '').replace(/\s+/g, '')
  if (!/^\d{6}$/.test(pin)) return c.json({ error: 'The PIN is 6 digits.', field: 'pin' }, 400)
  const remember = async (status: string) => {
    let ck: any = {}
    try { ck = JSON.parse(cfg.set.whatsapp_checked || '{}') || {} } catch { ck = {} }
    ck.number_status = status
    ck.at = new Date().toISOString()
    await saveSetting(c, 'whatsapp_checked', JSON.stringify(ck))
  }
  const before = await graph(cfg, 'GET', `${cfg.phoneId}?fields=status`)
  const isOn = before.ok && String(before.json?.status || '').toUpperCase() === 'CONNECTED'
  if (b.again === true && isOn) return applyName(c, cfg, pin, b.new_pin === true)
  if (isOn) {
    await remember('CONNECTED')
    return c.json({ success: true, already: true, number_status: 'CONNECTED', ...(await overview(c)) })
  }
  // Meta took longer than 12 seconds on 23 Nov and still registered the number.
  const r = await graph(cfg, 'POST', `${cfg.phoneId}/register`, { messaging_product: 'whatsapp', pin }, { timeoutMs: 30000 })
  await note(c, 'whatsapp.register', null, { ok: r.ok, code: r.code || null })
  if (!r.ok && r.code === -1) {
    // No answer is not a no: ask Meta what the number's status is now.
    const now = await graph(cfg, 'GET', `${cfg.phoneId}?fields=status`)
    if (now.ok && String(now.json?.status || '').toUpperCase() === 'CONNECTED') {
      await remember('CONNECTED')
      return c.json({ success: true, number_status: 'CONNECTED', ...(await overview(c)) })
    }
  }
  if (!r.ok) return c.json({ error: errorWords(r.code, r.message) }, 502)
  const after = await graph(cfg, 'GET', `${cfg.phoneId}?fields=status`)
  const status = after.ok ? String(after.json?.status || '').toUpperCase() || 'CONNECTED' : 'CONNECTED'
  await remember(status)
  return c.json({ success: true, number_status: status, ...(await overview(c)) })
})

// Registers a number that already works once more, so that phones get its approved name.
// The number goes on sending whatever Meta answers here.
async function applyName(c: any, cfg: Cfg, pin: string, newPin: boolean) {
  const [who, next, app] = await Promise.all([
    graph(cfg, 'GET', `${cfg.phoneId}?fields=verified_name,name_status`),
    graph(cfg, 'GET', `${cfg.phoneId}?fields=new_display_name,new_name_status`),
    graph(cfg, 'GET', `${cfg.phoneId}?fields=is_on_biz_app`)])
  if (!who.ok) return c.json({ error: errorWords(who.code, who.message) }, 502)
  const yes = (v: any) => String(v || '').toUpperCase() === 'APPROVED'
  if (!yes(who.json?.name_status) && !(next.ok && yes(next.json?.new_name_status))) return c.json({ error: 'Meta has not approved our name yet, so registering again would change nothing.' }, 409)
  if (app.ok && app.json?.is_on_biz_app === true) return c.json({ error: 'This number is also used in the WhatsApp Business app on a phone, so it is not registered again from here. Tell the developer.' }, 409)
  if (newPin) {
    const p = await graph(cfg, 'POST', cfg.phoneId, { pin })
    if (!p.ok) { await note(c, 'whatsapp.register', null, { again: true, ok: false, new_pin: true, code: p.code || null }); return c.json({ error: 'The new PIN was not taken. ' + errorWords(p.code, p.message) }, 502) }
  }
  const r = await graph(cfg, 'POST', `${cfg.phoneId}/register`, { messaging_product: 'whatsapp', pin }, { timeoutMs: 30000 })
  await note(c, 'whatsapp.register', null, { again: true, ok: r.ok, code: r.code || null, ...(newPin ? { new_pin: true } : {}) })
  if (!r.ok) return c.json({ error: r.code === -1 ? 'Meta did not answer in time, so we do not know if the name was taken. Sending still works. Wait 5 minutes, then press it once more.' : errorWords(r.code, r.message) }, 502)
  const after = await graph(cfg, 'GET', `${cfg.phoneId}?fields=verified_name,name_status`)
  const name = String((after.ok && after.json?.verified_name) || next.json?.new_display_name || who.json?.verified_name || '')
  let ck: any = {}
  try { ck = JSON.parse(cfg.set.whatsapp_checked || '{}') || {} } catch { ck = {} }
  Object.assign(ck, { name, name_status: String((after.ok && after.json?.name_status) || 'APPROVED'), number_status: 'CONNECTED' })
  delete ck.new_name; delete ck.new_name_status
  await saveSetting(c, 'whatsapp_checked', JSON.stringify(ck))
  await saveSetting(c, NAME_APPLIED, JSON.stringify({ at: new Date().toISOString(), name }))
  return c.json({ success: true, again: true, number_status: 'CONNECTED', ...(await overview(c)) })
}

wa.post('/api/admin/whatsapp/settings', async (c) => {
  const b = await c.req.json().catch(() => ({})) as any
  if (b.sending === 'on' || b.sending === 'off') await saveSetting(c, 'whatsapp_sending', b.sending)
  const pm = parseInt(b.per_minute, 10)
  if (Number.isFinite(pm)) { if (pm < 1 || pm > 60) return c.json({ error: 'Between 1 and 60 a minute.' }, 400); await saveSetting(c, 'whatsapp_per_minute', String(pm)) }
  const dl = parseInt(b.daily_limit, 10)
  if (Number.isFinite(dl)) { if (dl < 1 || dl > 1000000) return c.json({ error: 'The number of people a day must be 1 or more.' }, 400); await saveSetting(c, 'whatsapp_daily_limit', String(dl)) }
  const hf = parseInt(b.hours_from, 10), ht = parseInt(b.hours_to, 10)
  if (Number.isFinite(hf) || Number.isFinite(ht)) {
    if (!(hf >= 0 && ht <= 24 && hf < ht)) return c.json({ error: 'The hours must be like 9 to 21.' }, 400)
    await saveSetting(c, 'whatsapp_hours', hf + '-' + ht)
  }
  await note(c, 'whatsapp.settings', null, { sending: b.sending, per_minute: b.per_minute, daily_limit: b.daily_limit, hours: [b.hours_from, b.hours_to] })
  return c.json({ success: true, ...(await overview(c)) })
})

const tplList = async (c: any): Promise<Response> => {
  if (!(await ready(c))) return notReady(c)
  let error = ''
  if (c.req.query('refresh')) error = await refreshTemplates(c, await loadCfg(c))
  return c.json({ templates: shapeTemplates(await templateRows(c)), error })
}
wa.get('/api/admin/whatsapp/templates', tplList)

// Migration 0066 added wa_templates.spec (the language, a video, PDF or words on top, the
// buttons). Until it runs, a message can still be words, a picture and one link.
let specThere = false
async function hasSpec(c: any): Promise<boolean> {
  if (specThere) return true
  try { specThere = (await all(c, 'PRAGMA table_info(wa_templates)')).some((x: any) => String(x.name) === 'spec') } catch { specThere = false }
  return specThere
}
export const MIGRATION_0066 = 'npx wrangler d1 execute bharatai-production --remote --file=./migrations/0066_whatsapp_template_spec.sql'

async function putFile(c: any, bytes: ArrayBuffer, mime: string): Promise<string> {
  const rand = Array.from(crypto.getRandomValues(new Uint8Array(10))).map(x => x.toString(16).padStart(2, '0')).join('')
  const key = `whatsapp/${rand}.${MEDIA_RULE[mime].ext}`
  await c.env.UPLOADS.put(key, bytes, { httpMetadata: { contentType: mime, cacheControl: 'public, max-age=31536000' } })
  return key
}
// A picture, video or PDF for the top of a message, sent as the file itself (not JSON).
const tplMedia = async (c: any): Promise<Response> => {
  if (!c.env.UPLOADS) return c.json({ error: 'Files cannot be stored on this server.' }, 503)
  const type = String(c.req.header('Content-Type') || '').split(';')[0].trim().toLowerCase()
  const rule = MEDIA_RULE[type]
  if (!rule) return c.json({ error: 'Add a JPG or PNG picture, an MP4 video or a PDF.' }, 400)
  if (Number(c.req.header('content-length') || 0) > rule.max) return c.json({ error: 'That file is too big. WhatsApp takes ' + rule.words + '.' }, 400)
  const buf = await c.req.arrayBuffer()
  if (buf.byteLength > rule.max) return c.json({ error: 'That file is too big. WhatsApp takes ' + rule.words + '.' }, 400)
  if (buf.byteLength < 64) return c.json({ error: 'That file is empty.' }, 400)
  // The file must be what it says it is.
  const h = new Uint8Array(buf.slice(0, 12))
  const isIt = type === 'image/jpeg' ? h[0] === 0xff && h[1] === 0xd8 : type === 'image/png' ? h[0] === 0x89 && h[1] === 0x50 && h[2] === 0x4e && h[3] === 0x47
    : type === 'application/pdf' ? String.fromCharCode(...h.slice(0, 4)) === '%PDF' : String.fromCharCode(...h.slice(4, 8)) === 'ftyp'
  if (!isIt) return c.json({ error: 'That file is not ' + rule.words.replace(/ \(.*$/, '') + '. Choose the file again.' }, 400)
  const key = await putFile(c, buf, type)
  let filename = ''
  try { filename = oneLine(decodeURIComponent(String(c.req.header('X-File-Name') || '')), 80) } catch { filename = '' }
  await note(c, 'whatsapp.media', key, { type, bytes: buf.byteLength })
  return c.json({ success: true, url: '/api/uploads/' + key, header: rule.header, filename, bytes: buf.byteLength })
}
wa.post('/api/admin/whatsapp/media', tplMedia)
// The same from a link the person pasted (1 Jan 2027): the file behind it is copied here. A
// YouTube link gives the video's picture and the link for a button that plays it.
wa.post('/api/admin/whatsapp/media-link', async (c) => {
  if (!c.env.UPLOADS) return c.json({ error: 'Files cannot be stored on this server.' }, 503)
  const body = await c.req.json().catch(() => ({})) as any, url = String(body?.url || '').trim().slice(0, 2000), no = linkProblem(url)
  if (no) return c.json({ error: no, field: 'header' }, 400)
  const at = new URL(url), here = new URL(SITE).hostname.replace(/^www\./, '')
  // A file of our own website: read where it is kept, the site does not call itself.
  const mine = at.hostname.replace(/^www\./, '') === here ? await pictureBytes(c, at.pathname) : null
  const got = mine ? { ok: true as const, bytes: mine.bytes, type: typeOf(mine.bytes), name: '', watch: '' } : await fetchLink(url)
  if (!got.ok) return c.json({ error: got.error, field: 'header' }, 400)
  const rule = MEDIA_RULE[got.type]
  if (!rule) return c.json({ error: 'That link opens a web page, not a file. Use the link of the picture, video or PDF itself, or choose the file from your computer.', field: 'header' }, 400)
  if (got.bytes.byteLength > rule.max) return c.json({ error: 'That file is too big. WhatsApp takes ' + rule.words + '.' + (rule.header === 'image' ? ' Download it and choose it from your computer: a big picture is made smaller there.' : ''), field: 'header' }, 400)
  const key = await putFile(c, got.bytes, got.type)
  await note(c, 'whatsapp.media', key, { type: got.type, bytes: got.bytes.byteLength, from: at.hostname })
  return c.json({ success: true, url: '/api/uploads/' + key, header: rule.header, filename: oneLine(got.name, 80), bytes: got.bytes.byteLength, ...(got.watch ? { watch: got.watch } : {}) })
})

// A picture or an announcement the team writes. Saved as a draft; Meta sees it on Submit.
const tplMake = async (c: any): Promise<Response> => {
  if (!(await ready(c))) return notReady(c)
  const b = await c.req.json().catch(() => ({})) as any
  const title = oneLine(b.title, 60)
  const body = String(b.body ?? '').replace(/\r/g, '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim()
  const lang: 'en' | 'hi' = b.lang === 'hi' ? 'hi' : 'en'
  const greet = !(b.greet === false || b.greet === 0)
  if (title.length < 3) return c.json({ error: 'Give it a short name, so you can find it later.', field: 'title' }, 400)
  if (body.length < 10) return c.json({ error: 'Write the message: at least a sentence.', field: 'body' }, 400)
  if (body.length > 900) return c.json({ error: 'The message is too long for WhatsApp. Keep it under 900 letters.', field: 'body' }, 400)
  if (/\{\{|\}\}/.test(body)) return c.json({ error: 'Take the curly brackets out of the message.', field: 'body' }, 400)
  const bare = body.replace(TOKEN_RE, '').trim()
  // Meta refuses a message that starts or ends with a blank, or is mostly blanks.
  if (TOKEN_LAST.test(body)) return c.json({ error: 'End the message with words, not a blank: add a sentence after the last blank, for example after [Name].', field: 'body' }, 400)
  if (!greet && TOKEN_FIRST.test(body)) return c.json({ error: 'Start the message with words, not a blank.', field: 'body' }, 400)
  if (bare.length < 10) return c.json({ error: 'Write the message: at least a sentence besides the blanks.', field: 'body' }, 400)

  // The buttons: the new list, or the old single link.
  const given: any[] = Array.isArray(b.buttons) ? b.buttons : (b.button_text || b.button_url) ? [{ type: 'url', text: b.button_text, url: b.button_url }] : []
  const bf = Array.isArray(b.buttons) ? 'buttons' : 'button_url' // the box the old form names
  if (given.length > 10) return c.json({ error: 'WhatsApp allows 10 buttons at most.', field: bf }, 400)
  const buttons: Btn[] = []
  for (const x of given) {
    const type = x?.type === 'phone' ? 'phone' : x?.type === 'reply' ? 'reply' : x?.type === 'form' ? 'form' : 'url'
    const text = oneLine(x?.text, 25)
    const url = String(x?.url ?? '').trim(), phone = String(x?.phone ?? '').replace(/[\s()-]/g, '')
    if (!text && !url && !phone && type !== 'form') continue
    if (!text) return c.json({ error: 'Each button needs its words (25 letters at most).', field: bf }, 400)
    if (type === 'form') {
      // A button that opens one of our live forms (24 Dec 2026). Meta's own id for the form is kept beside ours.
      const f = await one(c, "SELECT id, meta_id FROM wa_forms WHERE id = ? AND status = 'live'", Math.floor(Number(x?.form_id) || 0)).catch(() => null)
      if (!f?.meta_id) return c.json({ error: 'Choose a form that is live for the button "' + text + '". Forms are made in the Forms tab.', field: bf }, 400)
      buttons.push({ type, text, form_id: Number(f.id), flow_id: String(f.meta_id) })
      continue
    }
    if (bf === 'button_url' && type === 'url' && !url) return c.json({ error: 'A button needs both its words and its link, or leave both empty.', field: bf }, 400)
    // A link can carry a blank after the address: https://.../booth?ref=[Reference]
    if (type === 'url' && (!/^https:\/\/[^\s]{4,400}$/.test(url.replace(TOKEN_RE, 'x')) || !/^https:\/\/[a-z0-9.-]+(:\d+)?([/?#]|$)/i.test(url))) return c.json({ error: 'The link for "' + text + '" must start with https://', field: bf }, 400)
    if (type === 'phone' && !/^\+\d{10,15}$/.test(phone.startsWith('+') ? phone : /^\d{10}$/.test(phone) ? '+91' + phone : '+' + phone)) return c.json({ error: 'The number for "' + text + '" must be a full mobile or landline number, for example +91 91373 69984.', field: bf }, 400)
    buttons.push(type === 'url' ? { type, text, url } : type === 'phone' ? { type, text, phone: phone.startsWith('+') ? phone : /^\d{10}$/.test(phone) ? '+91' + phone : '+' + phone } : { type, text })
  }
  if (buttons.filter(x => x.type === 'url').length > 2) return c.json({ error: 'WhatsApp allows two link buttons at most.', field: bf }, 400)
  if (buttons.filter(x => x.type === 'phone').length > 1) return c.json({ error: 'WhatsApp allows one call button.', field: bf }, 400)
  if (buttons.some(x => x.type === 'form') && buttons.length > 1) return c.json({ error: 'A message that opens a form has that one button and no other.', field: bf }, 400)
  if (new Set(buttons.map(x => x.text.toLowerCase())).size !== buttons.length) return c.json({ error: 'Two buttons have the same words. Make each one different.', field: bf }, 400)

  // The top of the message.
  const hb = b.header && typeof b.header === 'object' ? b.header : null
  let header: Header = { type: 'none' }
  if (hb && ['image', 'video', 'document'].includes(hb.type)) {
    const url = String(hb.url || '')
    const want = hb.type === 'image' ? /\.(jpg|png)$/ : hb.type === 'video' ? /\.mp4$/ : /\.pdf$/
    if (!MEDIA_URL_RE.test(url) || !want.test(url)) return c.json({ error: 'Add the ' + (hb.type === 'image' ? 'picture' : hb.type === 'video' ? 'video' : 'PDF') + ' again.', field: 'header' }, 400)
    header = { type: hb.type, url, ...(hb.type === 'document' ? { filename: oneLine(hb.filename || 'Bharat AI Innovation.pdf', 60).replace(/(\.pdf)?$/i, '.pdf') } : {}) }
  } else if (hb && hb.type === 'text') {
    const text = oneLine(String(hb.text || '').replace(/[[\]{}*_~]/g, ''), 60)
    if (text.length < 2) return c.json({ error: 'Write the words for the top of the message (60 letters at most), or choose None.', field: 'header' }, 400)
    header = { type: 'text', text }
  }
  let imageUrl = header.type === 'image' ? String(header.url) : ''
  const img = String(b.image ?? '')
  if (img) {
    const m = /^data:(image\/(?:jpeg|png));base64,([A-Za-z0-9+/=]+)$/.exec(img)
    if (!m) return c.json({ error: 'The picture must be a JPG or a PNG.', field: 'image' }, 400)
    if (!c.env.UPLOADS) return c.json({ error: 'Pictures cannot be stored on this server.' }, 503)
    const bin = atob(m[2])
    if (bin.length > 5 * 1024 * 1024) return c.json({ error: 'The picture is over 5 MB, which is WhatsApp’s limit. Use a smaller one.', field: 'image' }, 400)
    const bytes = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
    const rand = Array.from(crypto.getRandomValues(new Uint8Array(10))).map(x => x.toString(16).padStart(2, '0')).join('')
    const key = `whatsapp/${rand}.${m[1] === 'image/png' ? 'png' : 'jpg'}`
    await c.env.UPLOADS.put(key, bytes, { httpMetadata: { contentType: m[1], cacheControl: 'public, max-age=31536000' } })
    imageUrl = '/api/uploads/' + key
  } else if (!imageUrl && /^\/api\/uploads\/whatsapp\/[a-f0-9]{20}\.(jpg|png)$/.test(String(b.image_url ?? ''))) imageUrl = String(b.image_url)
  if (imageUrl) header = { type: 'image', url: imageUrl }
  // Anything beyond words, a picture and one link needs migration 0066's column.
  const firstUrl = buttons.find(x => x.type === 'url')
  const needsSpec = lang !== 'en' || (header.type !== 'none' && header.type !== 'image') || buttons.length > 1 || buttons.some(x => x.type !== 'url') || TOKEN_RE.test(body)
  TOKEN_RE.lastIndex = 0
  const withSpec = await hasSpec(c)
  if (needsSpec && !withSpec) return c.json({ error: 'Video, PDF, words on top, more buttons, Hindi and blanks need one database step first (migration 0066). Run this once in the project folder: ' + MIGRATION_0066, command: MIGRATION_0066 }, 409)
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 28) || 'message'
  const name = `bhai_c_${slug}_${Array.from(crypto.getRandomValues(new Uint8Array(2))).map(x => x.toString(16).padStart(2, '0')).join('')}`
  // "Change" on a draft: the new one takes its place.
  const old = String(b.replace ?? '')
  if (old && !BUILT_IN[old]) await run(c, "DELETE FROM wa_templates WHERE name = ? AND builtin = 0 AND status = 'draft'", old)
  const cols = ['name', 'builtin', 'title', 'category', 'body', 'greet', 'image_url', 'button_text', 'button_url', 'status', 'created_by', ...(withSpec ? ['spec'] : [])]
  const vals: any[] = [name, 0, title, b.category === 'UTILITY' ? 'UTILITY' : 'MARKETING', body, greet ? 1 : 0, imageUrl, firstUrl?.text || '', firstUrl?.url || '', 'draft', actorOf(c),
    ...(withSpec ? [JSON.stringify({ v: 1, lang, header, buttons })] : [])]
  await run(c, `INSERT INTO wa_templates (${cols.join(', ')}, updated_at) VALUES (${cols.map(() => '?').join(', ')}, datetime('now'))`, ...vals)
  await note(c, 'whatsapp.template.create', name, { title, lang, header: header.type, buttons: buttons.length })
  return c.json({ success: true, name, templates: shapeTemplates(await templateRows(c)) })
}
wa.post('/api/admin/whatsapp/templates', tplMake)

const tplSubmit = async (c: any): Promise<Response> => {
  if (!(await ready(c))) return notReady(c)
  const cfg = await loadCfg(c)
  if (!cfg.token || !cfg.wabaId) return c.json({ error: 'Connect WhatsApp first: Setup needs the access key and the WhatsApp Business Account ID.' }, 409)
  const name = String(c.req.param('name'))
  const got = await templateBy(c, name)
  if (!got) return c.json({ error: 'That message is not here any more.' }, 404)
  const st = String(got.row?.status || 'draft')
  if (st !== 'draft') return c.json({ error: st === 'APPROVED' ? 'Meta has already approved this message.' : 'This message is already with Meta (' + st.toLowerCase() + ').' }, 409)
  let handle = ''
  const h = got.tpl.header
  const sampleUrl = got.tpl.image ? got.tpl.imageUrl : h && (h.type === 'video' || h.type === 'document') ? String(h.url || '') : ''
  if (sampleUrl) {
    const up = await uploadSample(c, cfg, sampleUrl)
    if (!up.handle) return c.json({ error: up.error }, 502)
    handle = up.handle
  }
  const r = await graph(cfg, 'POST', `${cfg.wabaId}/message_templates`, metaTemplate(got.tpl, handle))
  if (!r.ok) return c.json({ error: 'Meta did not take the message: ' + errorWords(r.code, r.json?.error?.error_user_msg || r.message) }, 502)
  await run(c, 'INSERT OR IGNORE INTO wa_templates (name, builtin, title, category) VALUES (?, 1, ?, ?)', name, got.tpl.title, got.tpl.category)
  await run(c, "UPDATE wa_templates SET status = ?, meta_id = ?, meta_category = ?, rejected_reason = NULL, submitted_at = datetime('now'), updated_at = datetime('now') WHERE name = ?",
    String(r.json?.status || 'PENDING'), String(r.json?.id || '') || null, String(r.json?.category || got.tpl.category), name)
  await note(c, 'whatsapp.template.submit', name, { status: r.json?.status, category: r.json?.category })
  return c.json({ success: true, status: String(r.json?.status || 'PENDING'), templates: shapeTemplates(await templateRows(c)) })
}
wa.post('/api/admin/whatsapp/templates/:name/submit', tplSubmit)

const tplDelete = async (c: any): Promise<Response> => {
  if (!(await ready(c))) return notReady(c)
  const name = String(c.req.param('name'))
  if (BUILT_IN[name]) return c.json({ error: 'This one is built in and cannot be removed.' }, 409)
  const row = await one(c, 'SELECT * FROM wa_templates WHERE name = ?', name)
  if (!row) return c.json({ error: 'That message is not here any more.' }, 404)
  const waiting = await one(c, "SELECT COUNT(*) AS n FROM wa_messages WHERE template = ? AND status IN ('queued', 'sending')", name)
  if (Number(waiting?.n || 0) > 0) return c.json({ error: 'A send is still using this message. Cancel that send first.' }, 409)
  const cfg = await loadCfg(c)
  if (String(row.status) !== 'draft' && cfg.token && cfg.wabaId) await graph(cfg, 'DELETE', `${cfg.wabaId}/message_templates?name=${encodeURIComponent(name)}`)
  await run(c, 'DELETE FROM wa_templates WHERE name = ?', name)
  await note(c, 'whatsapp.template.delete', name, { status: row.status })
  return c.json({ success: true, templates: shapeTemplates(await templateRows(c)) })
}
wa.delete('/api/admin/whatsapp/templates/:name', tplDelete)

// The team makes messages in AImailPilot too (1 Jan 2027, the organiser: "give option to create
// template / campaign like Interakt with image, video, url, which can also be submitted to Meta"):
// the same form rules, files and Meta calls as the screen here, behind the same key and switch as
// its sends. Who did it comes in X-By and is kept as 'AImailPilot: <name>'.
const ampMake = (h: (c: any) => Promise<Response>) => async (c: any): Promise<Response> => {
  const no = await ampGate(c); if (no) return no
  let by = ''
  try { by = decodeURIComponent(String(c.req.header('X-By') || '')) } catch { by = '' }
  c.set('amp_by', ampBy({ by }))
  return h(c)
}
wa.get('/api/external/whatsapp/templates', ampMake(tplList))
wa.post('/api/external/whatsapp/templates', ampMake(tplMake))
wa.post('/api/external/whatsapp/templates/:name/submit', ampMake(tplSubmit))
wa.delete('/api/external/whatsapp/templates/:name', ampMake(tplDelete))
wa.post('/api/external/whatsapp/media', ampMake(tplMedia))

// Reads a send request: what, with which message, to whom.
async function specOf(c: any, b: any): Promise<{ spec: Spec; tpl: Tpl; row: any } | { error: string; status: number }> {
  const kind = String(b.kind || '')
  if (!['photos', 'pass', 'custom'].includes(kind)) return { error: 'Choose what to send.', status: 400 }
  const name = kind === 'custom' ? String(b.template || '') : TEMPLATE_FOR[kind]
  const got = await templateBy(c, name)
  if (!got || got.tpl.kind !== kind) return { error: 'Choose the message to send.', status: 400 }
  const spec: Spec = { kind, template: name, event: kind === 'photos' ? 1 : Math.max(1, Math.floor(Number(b.event) || 1)), audience: String(b.audience || 'everyone'),
    list: String(b.list || ''), only_new: b.only_new !== false, attendee_id: Number(b.attendee_id) > 0 ? Math.floor(Number(b.attendee_id)) : undefined,
    number: b.number ? String(b.number) : undefined, name: b.name ? String(b.name) : undefined, only_yes: b.only_yes === true }
  if (kind === 'pass' && spec.attendee_id && !Number(b.event)) spec.event = Number((await one(c, 'SELECT event_id FROM attendees WHERE id = ?', spec.attendee_id).catch(() => null))?.event_id || 1)
  return { spec, tpl: got.tpl, row: got.row }
}
// The blanks to show when there is nobody to show them for.
const samplesFor = async (c: any, s: { spec: Spec; tpl: Tpl }): Promise<string[]> => s.spec.kind === 'pass' ? [s.tpl.samples[0], s.tpl.samples[1], await passEvent(c, Number(s.spec.event || 1))] : s.tpl.samples
const maskNumber = (n: string) => shownNumber(n).replace(/\d(?=(?:\D*\d){4})/g, (d, i) => (i < 4 ? d : '•'))

// How many, who is left out and why, and how it will read. Sends nothing.
wa.post('/api/admin/whatsapp/audience', async (c) => {
  if (!(await ready(c))) return notReady(c)
  const b = await c.req.json().catch(() => ({})) as any
  const s = await specOf(c, b)
  if ('error' in s) return c.json({ error: s.error }, s.status as any)
  const built = await build(c, s.spec, s.tpl, false)
  if (built.error) return c.json({ error: built.error }, 400)
  const first = built.people[0]
  let image = s.tpl.imageUrl ? SITE + s.tpl.imageUrl : ''
  if (first && s.spec.kind === 'photos') {
    // Only the first person's picture is signed, for the preview.
    const one1 = await build(c, { ...s.spec, attendee_id: first.attendee_id || undefined, only_new: false }, s.tpl, true)
    image = one1.people[0]?.image || ''
  }
  const cfg = await loadCfg(c)
  const daily = numberSetting(cfg, 'whatsapp_daily_limit', DEFAULT_DAILY_LIMIT, 1, 1000000)
  // News to people on a list: how many of them never said yes to it, so the team decides knowing.
  let noYes = 0
  if (/^(saved:|list$)/.test(String(s.spec.audience)) && s.spec.kind === 'custom' && String(s.row?.meta_category || s.tpl.category) !== 'UTILITY') { const yes = await yesNumbers(c); noYes = built.people.filter(p => !yes.has(p.number)).length }
  return c.json({ count: built.people.length, no_yes: noYes, skipped: skippedWords(built.skipped), sample: built.people.slice(0, 5).map(p => ({ name: p.name, number: maskNumber(p.number) })),
    preview: { name: first?.name || 'Asha', text: first ? first.text : fill(s.tpl.text, await samplesFor(c, s)), image, button: s.tpl.button, footer: FOOTER },
    status: String(s.row?.status || 'draft'), category: String(s.row?.meta_category || s.tpl.category), daily_limit: daily, used_today: await usedToday(c),
    days: Math.max(1, Math.ceil(built.people.length / daily)) })
})

// The number chosen on the Send tab: a second number's id, 'main', or nothing (the usual rule).
const lineChoice = (b: any): string | undefined => (b?.line === 'main' ? '' : /^\d{8,24}$/.test(String(b?.line || '')) ? String(b.line) : undefined)
function refuseSend(cfg: Cfg, row: any): string {
  if (!connected(cfg)) return 'WhatsApp is not connected yet. Open Setup and follow the steps.'
  if (String(row?.status || 'draft') !== 'APPROVED') return 'Meta has not approved this message yet. Open Messages and send it for approval; it usually takes a few minutes to a few hours.'
  return ''
}

// One message's state. The screen asks every few seconds after a test, because Meta says
// "taken" at once and only later whether it arrived or why not (a payment problem, a lock).
wa.get('/api/admin/whatsapp/message/:id', async (c) => {
  c.header('Cache-Control', 'no-store')
  if (!(await ready(c))) return notReady(c)
  const id = Number(c.req.param('id'))
  const r = Number.isInteger(id) && id > 0 ? await one(c, "SELECT id, wa_number, status, error, error_code, template, created_at, sent_at, delivered_at, read_at FROM wa_messages WHERE id = ? AND direction = 'out'", id) : null
  if (!r) return c.json({ error: 'That message is not in the list.' }, 404)
  return c.json({ message: messageState(r), trouble: await accountTrouble(c) })
})

// One message to a number the organiser types: their own phone, to see it before a send.
wa.post('/api/admin/whatsapp/test', async (c) => {
  if (!(await ready(c))) return notReady(c)
  const b = await c.req.json().catch(() => ({})) as any
  const s = await specOf(c, b)
  if ('error' in s) return c.json({ error: s.error }, s.status as any)
  const cfg = await loadCfg(c)
  const no = refuseSend(cfg, s.row)
  if (no) return c.json({ error: no }, 409)
  const to = whatsappNumber(b.to)
  if (!to) return c.json({ error: 'Type a full mobile number, for example 98765 43210.', field: 'to' }, 400)
  // The first real person's message, so the test reads exactly as theirs will.
  const built = await build(c, { ...s.spec, only_new: false }, s.tpl, false)
  let p: Person | undefined = built.people[0]
  if (p && s.spec.kind !== 'custom') p = (await build(c, { ...s.spec, attendee_id: p.attendee_id || undefined, only_new: false }, s.tpl, true)).people[0]
  if (!p) {
    if (s.tpl.image && !s.tpl.imageUrl) return c.json({ error: 'There is nobody to send this to yet, so there is no picture to test with.' }, 409)
    const samples = await samplesFor(c, s)
    p = { attendee_id: null, person: '', name: 'Asha', number: to, params: samples, image: s.tpl.imageUrl ? SITE + s.tpl.imageUrl : '', target: linkFor(s.tpl.buttonUrl, FIELDS) || SITE, text: fill(s.tpl.text, samples), vals: FIELDS }
  }
  const target = s.spec.kind === 'pass' ? TEST_PASS_PAGE[Number(s.spec.event || 1)] || SITE : p.target
  const sent = await sendNow(c, cfg, rowFor({ ...p, number: to, signin: undefined, target }, s.spec, s.tpl, actorOf(c), { test: 1, attendee_id: null }), lineChoice(b))
  if (!sent.ok) return c.json({ error: sent.error, id: sent.id }, 502)
  await note(c, 'whatsapp.test', sent.id, { kind: s.spec.kind, template: s.tpl.name })
  return c.json({ success: true, to: shownNumber(to), as: p.name, id: sent.id })
})

// The send. `expect` is the number the screen showed: if the list has changed since,
// nothing is sent and the screen shows the new number.
wa.post('/api/admin/whatsapp/send', async (c) => {
  if (!(await ready(c))) return notReady(c)
  const b = await c.req.json().catch(() => ({})) as any
  const s = await specOf(c, b)
  if ('error' in s) return c.json({ error: s.error }, s.status as any)
  const cfg = await loadCfg(c)
  const no = refuseSend(cfg, s.row)
  if (no) return c.json({ error: no }, 409)
  const built = await build(c, s.spec, s.tpl, true)
  if (built.error) return c.json({ error: built.error }, 400)
  const people = built.people
  const single = !!(s.spec.attendee_id || s.spec.audience === 'one')
  if (!people.length) { const left = skippedWords(built.skipped); return c.json({ error: single && left[0] ? 'Not sent: they ' + left[0].words + '.' : 'There is nobody to send this to.', skipped: left }, 409) }
  if (people.length > BATCH_MAX) return c.json({ error: 'That is more than ' + BATCH_MAX + ' in one send. Choose a smaller group.' }, 409)
  if (!single && Number(b.expect) !== people.length) return c.json({ error: 'The list has changed: it is now ' + people.length + '. Look again, then send.', count: people.length, changed: true }, 409)
  const by = actorOf(c)
  let at = ''
  if (b.send_at) {
    if (single) return c.json({ error: 'A message to one person goes now. Choose a group to send later.' }, 400)
    if (!(await deskReady(c))) return c.json({ error: 'Sending later needs one step first: run migration 0079 once.', command: DESK_MIGRATION }, 409)
    const t = laterTime(b.send_at, s.spec.kind)
    if (t.error) return c.json({ error: t.error }, 400)
    at = String(t.at)
  }
  if (single) {
    const sent = await sendNow(c, cfg, rowFor(people[0], s.spec, s.tpl, by), lineChoice(b))
    if (!sent.ok) return c.json({ error: sent.error }, 502)
    await note(c, 'whatsapp.send.one', sent.id, { kind: s.spec.kind, template: s.tpl.name, attendee: people[0].attendee_id })
    return c.json({ success: true, sent: 1, to: people[0].name })
  }
  // The team's own name for this send, else the message's.
  const title = oneLine(b.title, 100) || (s.spec.kind === 'custom' ? s.tpl.title : s.tpl.title + (s.spec.kind === 'pass' ? ': ' + (await passEvent(c, Number(s.spec.event || 1))).replace(/ \(.*$/, '') : ''))
  const ins = await run(c, "INSERT INTO wa_batches (event_id, kind, template, title, audience, status, total, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    s.spec.event, s.spec.kind, s.tpl.name, title.slice(0, 120), String(s.spec.audience || '').slice(0, 80), at ? 'scheduled' : 'running', people.length, by)
  const batchId = Number(ins?.meta?.last_row_id || 0)
  if (at) await run(c, 'INSERT OR REPLACE INTO wa_schedules (batch_id, send_at) VALUES (?, ?)', batchId, at)
  // "Send from": a second number chosen for this send. Nothing written = the main number.
  if (b.line) await batchLine(c, cfg, batchId, b.line).catch(() => false)
  const rows = people.map(p => rowFor(p, s.spec, s.tpl, by, { batch_id: batchId }))
  const cols = Object.keys(rows[0])
  const sql = `INSERT INTO wa_messages (${cols.join(', ')}, status, updated_at) VALUES (${cols.map(() => '?').join(', ')}, 'queued', datetime('now'))`
  for (let i = 0; i < rows.length; i += 40) await c.env.DB.batch(rows.slice(i, i + 40).map(r => c.env.DB.prepare(sql).bind(...cols.map(k => (r as any)[k] ?? null))))
  await note(c, 'whatsapp.send', batchId, { kind: s.spec.kind, template: s.tpl.name, audience: s.spec.audience, count: people.length, ...(at ? { send_at: at } : {}) })
  return c.json({ success: true, batch: batchId, count: people.length, ...(at ? { send_at: at } : {}), skipped: skippedWords(built.skipped) })
})

// One send on one screen: its words as they went, who it was for, and each button's count.
const AUDIENCE_WORDS: Record<string, string> = { everyone: 'Everyone registered', came: 'Everyone who came', not_came: 'Registered but did not come', said_yes: 'Everyone who ticked yes to WhatsApp updates', list: 'Numbers pasted by hand' }
async function audienceWords(c: any, b: any): Promise<string> {
  const a = String(b.audience || '')
  if (a.startsWith('saved:')) return 'The list "' + String((await one(c, 'SELECT name FROM wa_lists WHERE id = ?', Number(a.slice(6))).catch(() => null))?.name || 'deleted since') + '"'
  if (a.startsWith('pass:')) return 'Holders of the ' + a.slice(5)
  if (a.startsWith('aimailpilot')) return 'Chosen in AImailPilot'
  return b.kind === 'photos' ? 'People found in the event photos' : b.kind === 'pass' ? 'Holders of a confirmed pass' : AUDIENCE_WORDS[a] || a
}
async function batchDetail(c: any, b: any) {
  const id = Number(b.id), got = await templateBy(c, String(b.template))
  const row = await one(c, 'SELECT name, payload FROM wa_messages WHERE batch_id = ? ORDER BY id LIMIT 1', id)
  let p: any = {}
  try { p = JSON.parse(row?.payload || '{}') } catch { p = {} }
  const buttons = got ? orderedButtons(got.tpl.buttons || []) : []
  const why = await whyNot(c, [id])
  return { id, audience_words: await audienceWords(c, b), message: { name: String(row?.name || ''), text: String(p.text || (got ? fill(got.tpl.text, got.tpl.samples) : '')), image: String(p.image || ''),
      header: got?.tpl.header ? got.tpl.header : { type: 'none' }, footer: (got && FOOTERS[got.tpl.lang || 'en']) || FOOTER, buttons: buttons.map(x => ({ type: x.type, text: x.text })) },
    buttons: await buttonCounts(c, id, buttons.map(x => ({ type: x.type, text: x.text }))), replied: (await repliedTo(c, [id])).get(id) || 0, limited: limitedOf(why, id), reasons: reasonsOf(why, id) }
}
wa.get('/api/admin/whatsapp/batches/:id', async (c) => {
  if (!(await ready(c))) return notReady(c)
  c.header('Cache-Control', 'no-store')
  const b = await one(c, 'SELECT * FROM wa_batches WHERE id = ?', Number(c.req.param('id')))
  return b ? c.json(await batchDetail(c, b)) : c.json({ error: 'That send is not here.' }, 404)
})

// The people Meta held back (131049) go back in the queue; the clock checks STOP and held albums
// again before each one goes. Never twice: someone already waiting, or since sent this kind of
// message (another send, or "Try again" pressed on another send that held back the same people),
// is left alone.
async function tryAgain(c: any, id: number): Promise<number> {
  const codes = Object.keys(ERRORS).map(Number).filter(k => ERRORS[k].retry)
  const n = changed(await run(c, `UPDATE wa_messages SET status = 'queued', error = NULL, error_code = NULL, updated_at = datetime('now')
     WHERE batch_id = ? AND status = 'failed' AND error_code IN (${codes.map(() => '?').join(',')})
     AND NOT EXISTS (SELECT 1 FROM wa_messages o WHERE o.wa_number = wa_messages.wa_number AND o.template = wa_messages.template AND o.id <> wa_messages.id
       AND o.direction = 'out' AND o.test = 0 AND o.status IN ('queued', 'sending', 'sent', 'delivered', 'read'))`, id, ...codes))
  if (!n) return 0
  await run(c, "UPDATE wa_batches SET status = 'running', finished_at = NULL, note = NULL WHERE id = ?", id)
  await note(c, 'whatsapp.batch.retry', id, { count: n })
  return n
}

wa.post('/api/admin/whatsapp/batches/:id/:what', async (c) => {
  if (!(await ready(c))) return notReady(c)
  const id = Number(c.req.param('id')), what = String(c.req.param('what'))
  const b = await one(c, 'SELECT * FROM wa_batches WHERE id = ?', id)
  if (!b) return c.json({ error: 'That send is not here.' }, 404)
  if (what === 'pause' && b.status === 'running') await run(c, "UPDATE wa_batches SET status = 'paused', note = NULL WHERE id = ?", id)
  else if (what === 'resume' && b.status === 'paused') await run(c, "UPDATE wa_batches SET status = 'running', note = NULL WHERE id = ?", id)
  else if (what === 'now' && b.status === 'scheduled') await run(c, "UPDATE wa_batches SET status = 'running' WHERE id = ? AND status = 'scheduled'", id)
  else if (what === 'cancel' && (b.status === 'running' || b.status === 'paused' || b.status === 'scheduled')) {
    await run(c, "UPDATE wa_messages SET status = 'cancelled', updated_at = datetime('now') WHERE batch_id = ? AND status = 'queued'", id)
    await run(c, "UPDATE wa_batches SET status = 'cancelled', finished_at = datetime('now') WHERE id = ?", id)
  } else if (what === 'retry' && b.status !== 'cancelled' && b.status !== 'scheduled') {
    const n = await tryAgain(c, id)
    if (!n) return c.json({ error: 'There is nobody to try again in this send.' }, 409)
    return c.json({ success: true, retried: n, ...(await overview(c)) })
  } else return c.json({ error: 'That cannot be done to this send now.' }, 409)
  await note(c, 'whatsapp.batch.' + what, id, {})
  return c.json({ success: true, ...(await overview(c)) })
})

// The Admin page's own push while it is open, so a send moves without waiting a minute.
wa.post('/api/admin/whatsapp/tick', async (c) => {
  c.header('Cache-Control', 'no-store')
  return c.json({ tick: await whatsappTick(c, { budgetMs: 8000 }), ...(await overview(c)) })
})

// Who each message went to, as the team knows them (the organiser, 24 Nov 2026: "show
// their designation and company name, speaker, exhibitor, vip, delegate, premium
// delegate", then "organiser, exhibitor, pr team of who, workshop, premium delegate free,
// expo"). The registration behind the message: its attendee_id, or an attendee's album
// key a<id>. An album with no registration speaks for itself: s<id> the speakers table,
// t<id> the Innovation Talks, g<n> a guest's own title and role (Organiser, VIP guest...),
// x<id> a company's booth photos. A paid pass not paid for says so, and one given free
// says free (the Attendees grid's chip). Beside the pass, `tags`: Speaker (their email is
// on the speakers table), Exhibitor team (on a company's team), Workshop (holds a seat),
// and "PR of <name>" (a speaker's album was emailed to them as the person who looks after
// that speaker: speaker.photos_copy). Every lookup on its own: a missing table only loses
// its own words. ids and emails in chunks of 90: D1 binds at most 100 values a query.
// The organiser's words for the tags (24 Nov 2026: "representative, speaker, delegate, free
// any users participant"): someone on a company's team is its Representative, a workshop
// seat makes a Workshop participant, and the free Visitor Pass says free.
const WHO_PAID_TIERS = ['Delegate Pass', 'Premium Delegate Pass', 'VIP Pass', 'Academic Pass', 'Student Pass', 'Expo Pass']
type Who = { title: string; company: string; pass: string; tags: string[]; photo?: string }
// A picture they chose (profile, speaker card): a link only, never an old base64 one.
const pictureUrl = (v: unknown): string => { const s = String(v || '').trim(); return /^(https:\/\/|\/(?!\/))/.test(s) && s.length < 600 ? s : '' }
const chunks90 = <T>(xs: T[]): T[][] => { const r: T[][] = []; for (let i = 0; i < xs.length; i += 90) r.push(xs.slice(i, i + 90)); return r }
const qs = (n: number) => new Array(n).fill('?').join(',')
const lower = (v: unknown) => String(v || '').trim().toLowerCase()
const attOf = (r: any): number => Number(r.attendee_id) || (/^a\d+$/.test(String(r.person || '')) ? Number(String(r.person).slice(1)) : 0)
const albumOf = (r: any): any => (r.person && !/^[ax]\d/.test(String(r.person)) ? albumFor(String(r.person)) : null)
async function someRows(c: any, sql: string, list: any[]): Promise<any[]> {
  const out: any[] = []
  for (const ch of chunks90([...new Set(list.filter(v => v !== '' && v !== 0 && v != null))])) {
    try { out.push(...(await all(c, sql.replace('(?)', '(' + qs(ch.length) + ')'), ...ch))) } catch { /* that table is not here */ }
  }
  return out
}
async function whoTheyAre(c: any, rows: any[]): Promise<Map<number, Who>> {
  const out = new Map<number, Who>()
  const att = new Map<number, any>()
  for (const a of await someRows(c, 'SELECT id, job_title, company, badge_type, payment_status, email, avatar_url FROM attendees WHERE id IN (?)', rows.map(attOf))) att.set(Number(a.id), a)
  const emailOf = (r: any): string => { const a = att.get(attOf(r)); const g = albumOf(r)?.guest; const e = lower(a ? a.email : g ? g.email : ''); return e && !isNoEmail(e) ? e : '' }
  const emails = rows.map(emailOf)
  const onStage = new Set((await someRows(c, 'SELECT DISTINCT LOWER(TRIM(email)) AS e FROM speakers WHERE LOWER(TRIM(email)) IN (?)', emails)).map(s => String(s.e)))
  const workshop = new Set((await someRows(c, 'SELECT DISTINCT attendee_id FROM workshop_seats WHERE attendee_id IN (?)', [...att.keys()])).map(s => Number(s.attendee_id)))
  const team = new Map<string, any>()
  for (const t of await someRows(c, 'SELECT attendee_id, LOWER(TRIM(email)) AS e, designation, company, photo_url FROM exhibitor_team WHERE attendee_id IN (?)', [...att.keys()])) team.set('a' + t.attendee_id, t)
  for (const t of await someRows(c, 'SELECT attendee_id, LOWER(TRIM(email)) AS e, designation, company, photo_url FROM exhibitor_team WHERE LOWER(TRIM(email)) IN (?)', emails)) team.set('e' + t.e, t)
  // The person who looks after a speaker: the address a copy of that speaker's album went to.
  // A copy can be wrong: a later photos.rep { removed: true } for the same album and address
  // takes them off that speaker (24 Nov 2026: a shared government domain had tied a Defence
  // consultant to the Tribal Affairs speaker's album; photo-reps.ts reads the rows the same way).
  const tie = new Map<string, { to: string; name: string }>()
  for (const p of await all(c, "SELECT action, entity_id, detail FROM admin_audit WHERE action IN (?, 'photos.rep') AND entity = 'photo_album' ORDER BY id", AUDIT_ACTION + '_copy').catch(() => [] as any[])) {
    let d: any = {}
    try { d = JSON.parse(p.detail || '{}') } catch { d = {} }
    const k = String(p.entity_id || '')
    if (p.action === 'photos.rep') { if (d.removed && lower(d.email)) tie.delete(k + '|' + lower(d.email)); continue }
    const to = lower(d.to), nm = String(d.name || '').trim()
    if (to && nm) tie.set(k + '|' + to, { to, name: nm })
  }
  const prOf = new Map<string, string[]>()
  for (const t of tie.values()) prOf.set(t.to, [...new Set([...(prOf.get(t.to) || []), t.name])])
  const spk = new Map<number, any>(), talk = new Map<number, any>()
  for (const s of await someRows(c, 'SELECT id, role, organisation, photo_url FROM speakers WHERE id IN (?)', rows.map(r => Number(albumOf(r)?.speakers?.[0] || 0)))) spk.set(Number(s.id), s)
  for (const t of await someRows(c, 'SELECT id, speaker_title, company, speaker_photo_url FROM innovation_talks WHERE id IN (?)', rows.map(r => Number(albumOf(r)?.talks?.[0] || 0)))) talk.set(Number(t.id), t)
  for (const r of rows) {
    const a = att.get(attOf(r)), al = albumOf(r), e = emailOf(r), tags: string[] = []
    const t = (a && team.get('a' + a.id)) || (e && team.get('e' + e))
    let who: Who | null = null
    if (a) {
      const b = String(a.badge_type || '').trim(), pay = lower(a.payment_status), tier = WHO_PAID_TIERS.includes(b)
      const pass = tier && (pay === 'pending' || pay === 'refunded') ? b + ' · not paid' : tier && pay === 'waived' ? b + ' · free' : b === 'Visitor Pass' ? b + ' · free' : b
      who = { title: String(a.job_title || '').trim() || String(t?.designation || '').trim(), company: String(a.company || '').trim() || String(t?.company || '').trim(), pass, tags,
        photo: pictureUrl(a.avatar_url) || pictureUrl(t?.photo_url) }
      if (onStage.has(e) && !/speaker/i.test(b)) tags.push('Speaker')
      if (t && !/exhibitor/i.test(b)) tags.push('Representative')
      if (workshop.has(Number(a.id))) tags.push('Workshop participant')
    } else if (al && al.guest) {
      who = { title: String(al.guest.title || '').trim(), company: '', pass: String(al.guest.role || 'Guest').trim(), tags }
    } else if (al && spk.get(Number(al.speakers?.[0] || 0))) {
      const s = spk.get(Number(al.speakers[0]))
      who = { title: String(s.role || '').trim(), company: String(s.organisation || '').trim(), pass: 'Speaker', tags, photo: pictureUrl(s.photo_url) }
    } else if (al && talk.get(Number(al.talks?.[0] || 0))) {
      const s = talk.get(Number(al.talks[0]))
      who = { title: String(s.speaker_title || '').trim(), company: String(s.company || '').trim(), pass: 'Exhibition Speaker', tags, photo: pictureUrl(s.speaker_photo_url) }
    } else if (/^x\d/.test(String(r.person || ''))) {
      who = { title: '', company: '', pass: 'Exhibitor', tags }
    }
    if (!who) continue
    for (const nm of (e && prOf.get(e)) || []) if (lower(nm) !== lower(r.name)) tags.push('PR of ' + nm)
    out.set(Number(r.id), who)
  }
  return out
}

// Photos reach a person by WhatsApp OR by email (the organiser, 24 Nov 2026: "check if photo
// were delivered by email and downloaded ... photo should be delivered either whatsapp or
// email"). For each photos message: the photos email to the same album (attendee.photos,
// speaker.photos, booth_photos.sent; the first one's time), whether it was opened
// (photos.opened, since its picture went in on 23 Nov), a "more photos" email (photos.more),
// a copy to their PR (speaker.photos_copy), and whether ANY photos WhatsApp to them reached
// their phone, so a first try held back and a later one delivered is not called unreached.
type Mail = { sent: string; opened: boolean; more: boolean; pr: boolean }
async function photoMail(c: any, rows: any[]): Promise<{ mail: Map<string, Mail>; reached: Set<string>; keysOf: (r: any) => string[] }> {
  const keysOf = (r: any): string[] => [...new Set([String(r.person || ''), String(albumOf(r)?.key || ''), attOf(r) ? 'a' + attOf(r) : ''].filter(Boolean))]
  const photoRows = rows.filter(r => r.kind === 'photos')
  const keys = photoRows.flatMap(keysOf)
  const mail = new Map<string, Mail>()
  const get = (k: string) => { let m = mail.get(k); if (!m) { m = { sent: '', opened: false, more: false, pr: false }; mail.set(k, m) } return m }
  for (const r of await someRows(c, `SELECT action, entity_id, created_at FROM admin_audit WHERE entity IN ('photo_album', 'booth_photos')
       AND action IN ('${ATT_SENT}', '${AUDIT_ACTION}', '${AUDIT_ACTION}_copy', 'booth_photos.sent', 'photos.more', 'photos.opened') AND entity_id IN (?)`, keys)) {
    const m = get(String(r.entity_id)), at = String(r.created_at || '')
    if (r.action === 'photos.opened') m.opened = true
    else if (r.action === 'photos.more') m.more = true
    else if (r.action === AUDIT_ACTION + '_copy') m.pr = true
    else if (!m.sent || at < m.sent) m.sent = at
  }
  const reached = new Set((await someRows(c, "SELECT DISTINCT person FROM wa_messages WHERE direction = 'out' AND kind = 'photos' AND test = 0 AND status IN ('delivered', 'read') AND person IN (?)", keys)).map(r => String(r.person)))
  return { mail, reached, keysOf }
}

// A face to know them by, in a circle beside the name (the organiser, 24 Nov 2026: "put their
// photos in circle a thumbnail"). Their own album's best photo at the small size, signed for
// that album (the small size counts nothing: no visit, no save), with where their face is in
// it (focus, percent across and down) so the circle centres on it. A photo they marked "Not
// me", a hidden photo, or an album they asked us not to match is never used. With no album
// photo: the picture they chose (profile, team or speaker card). Nothing: no circle.
type Face = { src: string; x: number; y: number }
async function facesFor(c: any, rows: any[], who: Map<number, Who>): Promise<Map<number, Face>> {
  const out = new Map<number, Face>()
  const albumKey = (r: any): string => { for (const k of [String(r.person || ''), attOf(r) ? 'a' + attOf(r) : '']) { if (k && !/^x\d/.test(k) && albumFor(k)) return String(albumFor(k)!.key || k) } return '' }
  const keys = [...new Set(rows.map(albumKey).filter(Boolean))]
  const notMe = new Map<string, Set<string>>(), optedOut = new Set<string>()
  for (const r of await someRows(c, 'SELECT action, entity_id, detail FROM admin_audit WHERE action IN (\'' + NOT_ME + '\', \'' + OPT_OUT + '\') AND entity_id IN (?)', keys)) {
    const k = String(r.entity_id)
    if (r.action === OPT_OUT) { optedOut.add(k); continue }
    try { const d = JSON.parse(r.detail || '{}'); if (d.photo) { const s = notMe.get(k) || new Set<string>(); s.add(String(d.photo)); notMe.set(k, s) } } catch { /* not JSON */ }
  }
  const hidden = await hiddenPhotos(c)
  const pick = new Map<string, string[]>()
  for (const k of keys) {
    if (optedOut.has(k)) continue
    const al: any = albumFor(k), no = notMe.get(k)
    pick.set(k, [...new Set([...(al.best || []), ...(al.photos || [])])].filter((d: string) => !(no && no.has(d)) && !(hidden && hidden.has(d))).slice(0, 4))
  }
  const pid = new Map<string, string>()
  for (const r of await someRows(c, 'SELECT pid, drive_id FROM event_photos WHERE event_id = 1 AND hidden = 0 AND drive_id IN (?)', [...pick.values()].flat())) pid.set(String(r.drive_id), String(r.pid))
  const signed = new Map<string, Face | null>()
  for (const r of rows) {
    const k = albumKey(r)
    if (k && !signed.has(k)) {
      const d = (pick.get(k) || []).find(x => pid.has(x)), f = d ? (albumFor(k) as any)?.focus?.[d] : null
      const src = d ? await photoLink(c, pid.get(d)!, 's', k) : ''
      signed.set(k, src && /[?&]k=[0-9a-f]+/.test(src) ? { src, x: Number(f?.[0] ?? 50), y: Number(f?.[1] ?? 35) } : null)
    }
    const face = (k && signed.get(k)) || (who.get(Number(r.id))?.photo ? { src: who.get(Number(r.id))!.photo!, x: 50, y: 50 } : null)
    if (face) out.set(Number(r.id), face)
  }
  return out
}

wa.get('/api/admin/whatsapp/messages', async (c) => {
  if (!(await ready(c))) return notReady(c)
  const where: string[] = ["m.direction = 'out'"], args: any[] = []
  const st = String(c.req.query('status') || ''), batch = Number(c.req.query('batch') || 0), q = oneLine(c.req.query('q'), 60)
  // The same groups as the numbers at the top of the screen (each opens this list): "Sent"
  // counts the ones since delivered and read too, and a test to our own phone is not counted.
  if (st === 'tapped') where.push('m.clicked_at IS NOT NULL')
  else if (st === 'waiting') where.push("m.status IN ('queued', 'sending')")
  else if (st === 'gone') where.push("m.status IN ('sent', 'delivered', 'read')")
  else if (st === 'reached') where.push("m.status IN ('delivered', 'read')")
  else if (st) { where.push('m.status = ?'); args.push(st) }
  if (st) where.push('m.test = 0')
  if (batch) { where.push('m.batch_id = ?'); args.push(batch) }
  if (q) { where.push('(m.name LIKE ? OR m.wa_number LIKE ?)'); args.push('%' + q + '%', '%' + q.replace(/\D/g, '') + '%') }
  const rows = await all(c, `SELECT m.id, m.kind, m.wa_number, m.name, m.template, m.status, m.error, m.test, m.own, m.batch_id, m.created_at, m.sent_at, m.delivered_at, m.read_at, m.clicked_at, m.price_category, m.created_by, m.person
     FROM wa_messages m WHERE ${where.join(' AND ')} ORDER BY m.id DESC LIMIT 200`, ...args)
  // A photos message: did they look at their photos, and save any, after it went?
  const who = await whoTheyAre(c, rows)
  const pm = await photoMail(c, rows)
  const marks = await photoMarks(c, rows.filter(r => r.kind === 'photos').flatMap(pm.keysOf))
  const faces = await facesFor(c, rows, who)
  // Who looks after them (their PR, someone at the company), under the main name: the one
  // this message went to first (here), or everyone when it went to the person themselves.
  const repKeys = (r: any): string[] => [...new Set([String(r.person || ''), String(albumOf(r)?.key || '')].filter(Boolean))]
  const repMap = await repsFor(c, rows.flatMap(repKeys)).catch(() => new Map<string, any[]>())
  const repsOf = (r: any) => {
    const seen = new Set<string>(), list: any[] = []
    for (const p of repKeys(r).flatMap(k => repMap.get(k) || [])) {
      const id = p.number || p.email
      // A copy that went to the person's own address is not someone looking after them.
      if (seen.has(id) || sameName(p.name, r.name)) continue
      seen.add(id)
      list.push({ name: p.name, title: p.title, email: p.email, mobile: p.mobile, here: !!p.number && p.number === String(r.wa_number) })
    }
    const here = list.filter(p => p.here)
    return here.length ? here : list
  }
  return c.json({ rows: rows.map(r => {
    const sent = r.sent_at || r.created_at
    const { person: _p, ...rest } = r
    const { photo: _ph, ...them } = who.get(Number(r.id)) || ({} as any)
    const base = { ...rest, number: shownNumber(String(r.wa_number)), ...them, face: faces.get(Number(r.id)) || null, reps: repsOf(r) }
    if (r.kind !== 'photos') return base
    // The same album can sit under more than one key (a<id> and s<id>): add up the marks.
    const ks = pm.keysOf(r), ms = ks.map(k => marks.get(k)).filter(Boolean) as Marks[]
    const lookedLast = ms.reduce((x, m) => (m.looked_last > x ? m.looked_last : x), ''), savedLast = ms.reduce((x, m) => (m.saved_last > x ? m.saved_last : x), '')
    const mail = ks.reduce((x: Mail, k) => { const m = pm.mail.get(k); return m ? { sent: [x.sent, m.sent].filter(Boolean).sort()[0] || '', opened: x.opened || m.opened, more: x.more || m.more, pr: x.pr || m.pr } : x }, { sent: '', opened: false, more: false, pr: false })
    return { ...base, looked: ms.reduce((n, m) => n + m.looked, 0), looked_after: afterSend(lookedLast, sent), saved: ms.reduce((n, m) => n + m.saved, 0), saved_after: afterSend(savedLast, sent),
      mail, wa_reached: ks.some(k => pm.reached.has(k)) }
  }) })
})

// Replies: everyone who has written to us, newest first.
wa.get('/api/admin/whatsapp/inbox', async (asked) => {
  const c = readTogether(asked) as typeof asked
  if (!(await ready(c))) return notReady(asked)
  const [cfg, waiting, rows] = await Promise.all([loadCfg(c), all(c, "SELECT wa_number FROM wa_flow_runs WHERE state = 'waiting'").catch(() => [] as any[]), all(c, `SELECT k.wa_number, k.name, k.unread, k.last_in_at, k.opted_out_at,
       (SELECT payload FROM wa_messages m WHERE m.wa_number = k.wa_number AND m.direction = 'in' ORDER BY m.id DESC LIMIT 1) AS last,
       (SELECT name FROM wa_messages m WHERE m.wa_number = k.wa_number AND m.name <> '' ORDER BY m.id DESC LIMIT 1) AS known,
       (SELECT direction FROM wa_messages m WHERE m.wa_number = k.wa_number AND COALESCE(m.created_by, '') <> 'automatic' AND m.test = 0 ORDER BY m.id DESC LIMIT 1) AS last_dir,
       ${owedSql('k.wa_number')} AS owed,
       CASE WHEN k.last_in_at > datetime('now', '-1 day') THEN 1 ELSE 0 END AS open
     FROM wa_contacts k WHERE k.last_in_at IS NOT NULL ORDER BY k.last_in_at DESC LIMIT 200`)])
  // Each chat's labels and owner, which of our numbers it is on, and who is in the middle of a chat flow.
  const [chats, lines] = await Promise.all([deskChats(c, rows.map(r => String(r.wa_number))).catch(() => new Map<string, any>()),
    lineOfChats(c, cfg, rows.map(r => String(r.wa_number))).catch(() => new Map<string, string>())])
  const inFlow = new Set<string>(waiting.map(r => String(r.wa_number)))
  return asked.json({ rows: rows.map(r => { let t = ''; try { const p = JSON.parse(r.last || '{}'); t = String(p.text || (p.type ? '[' + p.type + ']' : '')) } catch { t = '' }
    return { number: String(r.wa_number), shown: shownNumber(String(r.wa_number)), name: String(r.known || r.name || ''), unread: Number(r.unread || 0), last_in_at: r.last_in_at, last: t.slice(0, 140), open: Number(r.open) === 1, stopped: !!r.opted_out_at,
      // They wrote last and nobody on the team has answered yet, or Bharti said a person will.
      waiting: String(r.last_dir || '') === 'in' || Number(r.owed) === 1, ...chatShape(chats.get(String(r.wa_number))),
      ...(lines.has(String(r.wa_number)) ? { line: lines.get(String(r.wa_number)) } : {}), ...(inFlow.has(String(r.wa_number)) ? { flow: true } : {}) } }) })
})
// Who is writing: the registration behind a number, from a message we sent them, or else
// the newest registration with the same ten digits. Null when nobody matches.
async function personFor(c: any, n: string): Promise<any> {
  try {
    const sentTo = await one(c, 'SELECT attendee_id FROM wa_messages WHERE wa_number = ? AND attendee_id IS NOT NULL ORDER BY id DESC LIMIT 1', n).catch(() => null)
    const cols = 'a.id, a.event_id, a.name, a.email, a.badge_type, a.payment_status, a.checked_in_at, e.title AS event'
    let a = sentTo ? await one(c, `SELECT ${cols} FROM attendees a LEFT JOIN events e ON e.id = a.event_id WHERE a.id = ?`, Number(sentTo.attendee_id)) : null
    const ten = n.slice(-10)
    if (!a && ten.length === 10) a = await one(c, `SELECT ${cols} FROM attendees a LEFT JOIN events e ON e.id = a.event_id
       WHERE REPLACE(REPLACE(REPLACE(REPLACE(COALESCE(a.mobile, ''), ' ', ''), '-', ''), '+', ''), '(', '') LIKE ? ORDER BY a.id DESC LIMIT 1`, '%' + ten)
    if (!a) return null
    return { attendee_id: Number(a.id), event_id: Number(a.event_id), name: String(a.name || ''), email: isNoEmail(a.email) ? '' : String(a.email || ''), pass: String(a.badge_type || ''),
      payment: String(a.payment_status || ''), came: !!a.checked_in_at, event: String(a.event || '') }
  } catch { return null }
}

// The confirmed passes behind a number, so a chat can send the right one: someone who came to
// Mumbai and has a Delhi pass asks for the Delhi one. The events still to come are first.
async function passesFor(c: any, n: string): Promise<{ attendee_id: number; event_id: number; event: string; name: string; pass: string }[]> {
  try {
    const ten = n.slice(-10)
    if (ten.length !== 10) return []
    const rows = await all(c, `SELECT a.*, e.title AS event_title FROM attendees a LEFT JOIN events e ON e.id = a.event_id
       WHERE REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(COALESCE(a.mobile, ''), ' ', ''), '-', ''), '+', ''), '(', ''), ')', '') LIKE ? AND a.payment_status IN ('paid', 'waived') ORDER BY a.id DESC LIMIT 12`, '%' + ten)
    const ahead = hooks.eventsAhead ? hooks.eventsAhead() : []
    // The pass goes to the number on the registration, so only one that is this very number.
    return rows.filter(a => whatsappNumber(a.mobile) === n && (Number(a.event_id) !== DELHI_EVENT || !!hooks.delhiPass?.ready(a)))
      .map(a => ({ attendee_id: Number(a.id), event_id: Number(a.event_id), event: String((hooks.eventName && hooks.eventName(Number(a.event_id))) || a.event_title || ''), name: String(a.name || ''), pass: String(a.badge_type || 'Pass') }))
      .sort((x, y) => Number(ahead.includes(y.event_id)) - Number(ahead.includes(x.event_id)))
  } catch { return [] }
}

wa.get('/api/admin/whatsapp/thread/:number', async (c) => {
  if (!(await ready(c))) return notReady(c)
  const n = String(c.req.param('number')).replace(/\D/g, '')
  const k = await one(c, "SELECT *, CASE WHEN last_in_at > datetime('now', '-1 day') THEN 1 ELSE 0 END AS open FROM wa_contacts WHERE wa_number = ?", n)
  const rows = await all(c, 'SELECT id, direction, kind, template, payload, status, error, created_at, created_by FROM wa_messages WHERE wa_number = ? ORDER BY id DESC LIMIT 60', n)
  await run(c, 'UPDATE wa_contacts SET unread = 0 WHERE wa_number = ?', n)
  const files = await mediaFor(c, rows.filter(r => r.direction === 'in').map(r => Number(r.id))).catch(() => new Map<number, any>())
  const chat = chatShape((await deskChats(c, [n]).catch(() => new Map<string, any>())).get(n))
  const tcfg = await loadCfg(c)
  const via = await lineOfMessages(c, tcfg, rows.map(r => Number(r.id))).catch(() => new Map<number, string>())
  const onLine = (await lineOfChats(c, tcfg, [n]).catch(() => new Map<string, string>())).get(n) || ''
  const flowRun = await one(c, "SELECT f.title FROM wa_flow_runs r JOIN wa_flows f ON f.id = r.flow_id WHERE r.wa_number = ? AND r.state = 'waiting'", n).catch(() => null)
  return c.json({ number: n, line: onLine, flow: flowRun ? String(flowRun.title) : '', shown: shownNumber(n), name: String(k?.name || ''), open: Number(k?.open || 0) === 1, stopped: !!k?.opted_out_at, person: await personFor(c, n), passes: await passesFor(c, n), ...chat, notes: await deskNotes(c, n).catch(() => []),
    messages: rows.reverse().map(r => { let p: any = {}; try { p = JSON.parse(r.payload || '{}') } catch { p = {} }
      return { id: r.id, out: r.direction === 'out', kind: r.kind, text: String(p.text || (p.type ? '[' + p.type + ']' : '')), image: String(p.image || ''), status: r.status, error: r.error || '', at: r.created_at, by: r.created_by || '', file: files.get(Number(r.id)) || null,
        ...(Array.isArray(p.buttons) && p.buttons.length ? { buttons: p.buttons.slice(0, 10).map((x: any) => String(x).slice(0, 30)) } : {}), ...(p.flow ? { flow: true } : {}), ...(via.has(Number(r.id)) ? { line: via.get(Number(r.id)) } : {}) } }) })
})

// ---------- the team's side of a chat (24 Dec 2026, migration 0079) ----------
const deskMissing = (c: any) => c.json({ error: 'One step is left: run migration 0079 once, then press Refresh.', command: DESK_MIGRATION }, 409)
wa.post('/api/admin/whatsapp/chat/:number', async (c) => {
  if (!(await ready(c)) || !(await deskReady(c))) return deskMissing(c)
  const n = String(c.req.param('number')).replace(/\D/g, ''), ch = chatChange(await c.req.json().catch(() => ({})))
  if (!(await one(c, 'SELECT 1 AS y FROM wa_contacts WHERE wa_number = ?', n))) return c.json({ error: 'That chat is not here.' }, 404)
  if (!Object.keys(ch).length) return c.json({ error: 'Nothing to change.' }, 400)
  if (ch.assigned_to && ch.assigned_to !== actorOf(c) && !(await deskTeam(c)).includes(ch.assigned_to)) return c.json({ error: 'Choose someone on the team.' }, 400)
  await saveChat(c, n, ch, actorOf(c))
  await note(c, 'whatsapp.chat', n.slice(-4), { changed: Object.keys(ch) })
  return c.json({ success: true, ...chatShape((await deskChats(c, [n])).get(n)) })
})
wa.post('/api/admin/whatsapp/chat/:number/notes', async (c) => {
  if (!(await ready(c)) || !(await deskReady(c))) return deskMissing(c)
  const n = String(c.req.param('number')).replace(/\D/g, ''), b = await c.req.json().catch(() => ({})) as any
  if (!(await one(c, 'SELECT 1 AS y FROM wa_contacts WHERE wa_number = ?', n))) return c.json({ error: 'That chat is not here.' }, 404)
  const words = String(b.text ?? '').trim().slice(0, 1000)
  if (Number(b.remove)) await run(c, 'DELETE FROM wa_notes WHERE id = ? AND wa_number = ?', Number(b.remove), n)
  else if (!words) return c.json({ error: 'Type the note.' }, 400)
  else await run(c, 'INSERT INTO wa_notes (wa_number, body, created_by) VALUES (?, ?, ?)', n, words, actorOf(c))
  await note(c, 'whatsapp.note', n.slice(-4), { removed: Number(b.remove) || undefined })
  return c.json({ success: true, notes: await deskNotes(c, n) })
})
wa.get('/api/admin/whatsapp/file/:id', async (c) => (await mediaResponse(c, Number(c.req.param('id')))) || c.json({ error: 'That file is not here.' }, 404))
wa.get('/api/admin/whatsapp/desk-report', async (c) => {
  if (!(await ready(c))) return notReady(c)
  c.header('Cache-Control', 'no-store')
  return c.json(await deskReport(c))
})
// The welcome, away and keyword answers, and trying held-back people again by itself.
wa.post('/api/admin/whatsapp/desk-replies', async (c) => {
  if (!(await ready(c))) return notReady(c)
  const b = await c.req.json().catch(() => ({})) as any
  if (typeof b.auto_retry === 'boolean') {
    if (b.auto_retry && !(await deskReady(c))) return deskMissing(c)
    await saveSetting(c, RETRY_KEY, b.auto_retry ? 'on' : 'off')
  }
  if (b.replies && typeof b.replies === 'object') await saveSetting(c, REPLIES_KEY, JSON.stringify(cleanReplies(b.replies)))
  await note(c, 'whatsapp.desk_replies', null, { replies: !!b.replies, auto_retry: b.auto_retry })
  return c.json({ success: true, desk: await deskState(c, await loadCfg(c)) })
})
wa.post('/api/admin/whatsapp/reply', async (c) => {
  if (!(await ready(c))) return notReady(c)
  const b = await c.req.json().catch(() => ({})) as any
  const n = String(b.number || '').replace(/\D/g, ''), text = String(b.text ?? '').trim().slice(0, 2000)
  if (!n || !text) return c.json({ error: 'Type your reply.' }, 400)
  const cfg = await loadCfg(c)
  if (!connected(cfg)) return c.json({ error: 'WhatsApp is not connected yet. Open Setup and follow the steps.' }, 409)
  const k = await one(c, "SELECT opted_out_at, name, CASE WHEN last_in_at > datetime('now', '-1 day') THEN 1 ELSE 0 END AS open FROM wa_contacts WHERE wa_number = ?", n)
  if (!k || Number(k.open) !== 1) return c.json({ error: ERRORS[131047].words, closed: true }, 409)
  const last = await one(c, "SELECT attendee_id, name, event_id FROM wa_messages WHERE wa_number = ? AND name <> '' ORDER BY id DESC LIMIT 1", n).catch(() => null)
  // A person is answering now, so a chat flow in the middle steps back.
  await stopFlowFor(c, n).catch(() => null)
  const sent = await sendNow(c, cfg, { event_id: Number(last?.event_id || 1), direction: 'out', kind: 'reply', wa_number: n, attendee_id: last?.attendee_id ?? null,
    name: oneLine(last?.name || k.name, 120), template: '', payload: JSON.stringify({ text }), created_by: actorOf(c) })
  if (!sent.ok) return c.json({ error: sent.error }, 502)
  return c.json({ success: true })
})
// Quick replies: the team's saved answers. The whole list is sent and kept as one value.
wa.post('/api/admin/whatsapp/quick-replies', async (c) => {
  const b = await c.req.json().catch(() => ({})) as any
  if (!Array.isArray(b.list)) return c.json({ error: 'Nothing to save.' }, 400)
  const list = b.list.filter((x: any) => x && String(x.text || '').trim()).slice(0, 30)
    .map((x: any) => ({ title: oneLine(x.title || x.text, 40), text: String(x.text).trim().slice(0, 1000) }))
  await saveSetting(c, QUICK_KEY, JSON.stringify(list))
  await note(c, 'whatsapp.quick_replies', null, { count: list.length })
  return c.json({ success: true, quick: list })
})

// One send as a spreadsheet: who, what happened and when (India time), and why not.
wa.get('/api/admin/whatsapp/batches/:id/report', async (c) => {
  if (!(await ready(c))) return notReady(c)
  const id = Number(c.req.param('id'))
  const b = await one(c, 'SELECT id, title, created_at FROM wa_batches WHERE id = ?', id)
  if (!b) return c.json({ error: 'That send is not here.' }, 404)
  const rows = await all(c, `SELECT m.name, m.wa_number, m.status, m.error, m.sent_at, m.delivered_at, m.read_at, m.clicked_at, m.price_category,
       (SELECT MIN(i.created_at) FROM wa_messages i WHERE i.direction = 'in' AND i.wa_number = m.wa_number AND i.id > m.id) AS replied_at,
       (SELECT json_extract(i.payload, '$.text') FROM wa_messages i WHERE i.direction = 'in' AND i.wa_number = m.wa_number AND i.id > m.id ORDER BY i.id LIMIT 1) AS answer
     FROM wa_messages m WHERE m.batch_id = ? ORDER BY m.id`, id)
  const ist = (t: unknown) => { const s = String(t || ''); if (!s) return ''; const d = Date.parse(s.replace(' ', 'T') + 'Z'); return Number.isFinite(d) ? new Date(d + 19800000).toISOString().slice(0, 16).replace('T', ' ') : '' }
  // A cell that starts like a formula is read as text by a spreadsheet, never run.
  const cell = (v: unknown) => { let s = String(v ?? '').replace(/\r?\n/g, ' '); if (/^[=+\-@\t]/.test(s)) s = "'" + s; return /[",]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s }
  const state: Record<string, string> = { queued: 'Waiting', sending: 'Sending', sent: 'Sent', delivered: 'Delivered', read: 'Read', failed: 'Not delivered', skipped: 'Left out', cancelled: 'Cancelled' }
  const lines = [['Name', 'Mobile', 'State', 'Sent', 'Delivered', 'Read', 'Tapped the button', 'Replied', 'Billed as', 'Why not delivered', 'Their first answer'].join(',')]
  for (const r of rows) lines.push([r.name, shownNumber(String(r.wa_number)).replace(/^\+/, ''), state[String(r.status)] || r.status, ist(r.sent_at), ist(r.delivered_at), ist(r.read_at),
    ist(r.clicked_at), ist(r.replied_at), r.price_category || '', r.error || '', String(r.answer || '').slice(0, 300)].map(cell).join(','))
  await note(c, 'whatsapp.report', id, { rows: rows.length })
  const file = 'whatsapp-' + String(b.title || 'send').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) + '-' + id + '.csv'
  return new Response('﻿' + lines.join('\r\n') + '\r\n', { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${file}"`, 'Cache-Control': 'no-store' } })
})

// Stop, or start again, by hand: someone asked on a call, or wrote "please remove me".
wa.post('/api/admin/whatsapp/stop', async (c) => {
  if (!(await ready(c))) return notReady(c)
  const b = await c.req.json().catch(() => ({})) as any
  // Ten digits is an Indian mobile; digits that already carry another country's code
  // (as the Replies list holds them) are read with a + in front.
  const n = whatsappNumber(b.number) || whatsappNumber('+' + String(b.number || '').replace(/\D/g, ''))
  if (!n) return c.json({ error: 'Type a full mobile number.' }, 400)
  await setStopped(c, n, b.on !== false, actorOf(c) || 'team')
  await note(c, 'whatsapp.stop', n.slice(-4), { on: b.on !== false })
  return c.json({ success: true, stopped: b.on !== false })
})

// One by one from a team member's own WhatsApp: works before Meta is connected. The
// same people a photos send would reach, each with a ready wa.me link; a tap marks them.
wa.get('/api/admin/whatsapp/own', async (c) => {
  if (!(await ready(c))) return notReady(c)
  const tpl = BUILT_IN[TEMPLATE_FOR.photos]
  const built = await build(c, { kind: 'photos', only_new: false }, tpl, false)
  for (const p of built.people) p.target = await pageUrl(c, p.person)
  const sent = new Map<string, number>()
  for (const r of await all(c, "SELECT id, wa_number FROM wa_messages WHERE direction = 'out' AND kind = 'photos' AND test = 0 AND status NOT IN ('failed', 'skipped', 'cancelled')")) sent.set(String(r.wa_number), Number(r.id))
  return c.json({ skipped: skippedWords(built.skipped), rows: built.people.map(p => {
    const text = encodeURIComponent(p.text.replace('Tap the button to see them', 'See them here') + '\n' + p.target + '\n\nBharat AI Innovation team')
    return { attendee_id: p.attendee_id, name: p.name, number: shownNumber(p.number), photos: p.params[1], sent: sent.has(p.number),
      wa_url: `https://wa.me/${p.number}?text=${text}`, web_url: `https://web.whatsapp.com/send?phone=${p.number}&text=${text}` } }) })
})
wa.post('/api/admin/whatsapp/own/mark', async (c) => {
  if (!(await ready(c))) return notReady(c)
  const b = await c.req.json().catch(() => ({})) as any
  const tpl = BUILT_IN[TEMPLATE_FOR.photos]
  const built = await build(c, { kind: 'photos', only_new: false, attendee_id: Number(b.attendee_id) || -1 }, tpl, false)
  const p = built.people[0]
  if (!p) return c.json({ error: 'That person is not on the list.' }, 404)
  p.target = await pageUrl(c, p.person)
  if (b.undo) { await run(c, "DELETE FROM wa_messages WHERE wa_number = ? AND kind = 'photos' AND own = 1", p.number); return c.json({ success: true, sent: false }) }
  const has = await one(c, "SELECT id FROM wa_messages WHERE wa_number = ? AND kind = 'photos' AND direction = 'out' AND test = 0 AND status NOT IN ('failed', 'skipped', 'cancelled') LIMIT 1", p.number)
  if (!has) await run(c, `INSERT INTO wa_messages (event_id, direction, kind, wa_number, attendee_id, person, name, template, payload, target_url, status, own, created_by, sent_at, updated_at)
     VALUES (1, 'out', 'photos', ?, ?, ?, ?, '', ?, ?, 'sent', 1, ?, datetime('now'), datetime('now'))`,
    p.number, p.attendee_id, p.person, p.name.slice(0, 120), JSON.stringify({ text: p.text, own: 1 }), p.target, actorOf(c))
  return c.json({ success: true, sent: true })
})

// ---------- Claude's own way in: an MCP server on our WhatsApp desk ----------
//
// The organiser makes a key in Admin -> WhatsApp -> Setup; it is shown once, inside the
// `claude mcp add` command they paste in a terminal. Only its SHA-256 is kept. Every tool
// runs through the same admin routes as the screen (so the same rules: approved messages
// only, STOP, the hours, the pace, the day's limit, a bulk send only with the count that
// was shown), signed in the audit log as "Claude (MCP)". Streamable HTTP, JSON answers.
const MCP_KEY = 'whatsapp_mcp_key'
const MCP_META = 'whatsapp_mcp_key_meta'
const MCP_ACTOR = 'Claude (MCP)'
const sha256 = async (s: string) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))).map(b => b.toString(16).padStart(2, '0')).join('')
const mcpMeta = (cfg: Cfg) => { try { return JSON.parse(cfg.set[MCP_META] || '{}') || {} } catch { return {} } }
export function mcpState(cfg: Cfg) { const m = mcpMeta(cfg); return { on: !!cfg.set[MCP_KEY], created_at: m.created_at || '', created_by: m.created_by || '', last_used_at: m.last_used_at || '' } }

wa.post('/api/admin/whatsapp/mcp-key', async (c) => {
  const b = await c.req.json().catch(() => ({})) as any
  if (b.off) {
    await saveSetting(c, MCP_KEY, '')
    await note(c, 'whatsapp.mcp.off', null, {})
    return c.json({ success: true, mcp: mcpState(await loadCfg(c)) })
  }
  const bytes = crypto.getRandomValues(new Uint8Array(32))
  const key = 'bwa_' + btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  await saveSetting(c, MCP_KEY, await sha256(key))
  await saveSetting(c, MCP_META, JSON.stringify({ created_at: new Date().toISOString(), created_by: actorOf(c) || 'team' }))
  await note(c, 'whatsapp.mcp.key', null, { made: true })
  const url = SITE + '/api/whatsapp/mcp'
  // The one time the key leaves the server: inside the command to paste.
  return c.json({ success: true, key, url, command: `claude mcp add --transport http bharat_whatsapp ${url} --header "Authorization: Bearer ${key}"`, mcp: mcpState(await loadCfg(c)) })
})

const MCP_TOOLS: { name: string; description: string; inputSchema: any }[] = [
  { name: 'whatsapp_status', description: 'Where WhatsApp stands: our sending number and whether it can send, today\'s count and limit, the sending hours, unread replies, every message template with its approval status (only APPROVED ones can be sent), and the latest sends with their numbers.', inputSchema: { type: 'object', properties: {} } },
  { name: 'whatsapp_audience', description: 'Count who a send would reach and who is left out and why, with how the message reads. Sends nothing. Always call this before whatsapp_send_bulk and pass its count as expect. kind: photos (each person\'s own event photos), pass (their pass for an event), custom (an approved announcement, named by template). audience for custom: everyone, came, not_came, pass:<Pass name>, list (with list: one "name, mobile" per line), one (with number and name).', inputSchema: { type: 'object', properties: { kind: { type: 'string', enum: ['photos', 'pass', 'custom'] }, template: { type: 'string', description: 'For custom: the template name from whatsapp_status' }, event: { type: 'number', description: 'Event id for pass and custom (1 = Mumbai 2026)' }, audience: { type: 'string' }, list: { type: 'string' }, number: { type: 'string' }, name: { type: 'string' }, only_new: { type: 'boolean', description: 'Leave out anyone already sent this (default true)' } }, required: ['kind'] } },
  { name: 'whatsapp_send_test', description: 'Send one test of a message to a mobile number (the organiser\'s own phone). It reads exactly as the first person\'s would, but never signs the tester in as anyone.', inputSchema: { type: 'object', properties: { kind: { type: 'string', enum: ['photos', 'pass', 'custom'] }, template: { type: 'string' }, event: { type: 'number' }, to: { type: 'string', description: 'Mobile number, for example 98765 43210' } }, required: ['kind', 'to'] } },
  { name: 'whatsapp_send_one', description: 'Send an approved message to one person now: an announcement to a typed number (kind custom, template, number, name), or someone\'s own pass or photos (kind pass or photos, attendee_id). Confirm the person and the message with the organiser first.', inputSchema: { type: 'object', properties: { kind: { type: 'string', enum: ['photos', 'pass', 'custom'] }, template: { type: 'string' }, event: { type: 'number' }, number: { type: 'string' }, name: { type: 'string' }, attendee_id: { type: 'number' } }, required: ['kind'] } },
  { name: 'whatsapp_send_bulk', description: 'Queue a send to a whole audience. It goes by itself from the minute clock, only between the sending hours, at the set pace and within the day\'s limit. expect must equal the count whatsapp_audience just returned and the organiser agreed to; if the list changed, nothing is sent and the new count comes back. Never call this without the organiser\'s explicit yes to that count.', inputSchema: { type: 'object', properties: { kind: { type: 'string', enum: ['photos', 'pass', 'custom'] }, template: { type: 'string' }, event: { type: 'number' }, audience: { type: 'string' }, list: { type: 'string' }, only_new: { type: 'boolean' }, expect: { type: 'number' } }, required: ['kind', 'expect'] } },
  { name: 'whatsapp_sends', description: 'The latest sends (campaigns): sent, delivered, read, tapped, replied, not delivered as numbers and rates, and why some did not arrive.', inputSchema: { type: 'object', properties: {} } },
  { name: 'whatsapp_send_people', description: 'The people in one send, or every message, with each one\'s state (sent, delivered, read, failed...) and the reason when it failed. Newest 200.', inputSchema: { type: 'object', properties: { batch_id: { type: 'number' }, status: { type: 'string', enum: ['', 'queued', 'sent', 'delivered', 'read', 'tapped', 'failed', 'skipped'] }, q: { type: 'string', description: 'Name or number' } } } },
  { name: 'whatsapp_control_send', description: 'Pause, resume or cancel (the rest of) a running send.', inputSchema: { type: 'object', properties: { batch_id: { type: 'number' }, action: { type: 'string', enum: ['pause', 'resume', 'cancel'] } }, required: ['batch_id', 'action'] } },
  { name: 'whatsapp_inbox', description: 'People who wrote to us, newest first: unread counts, whether they are waiting for our reply, whether the 24-hour reply window is open, STOP.', inputSchema: { type: 'object', properties: { filter: { type: 'string', enum: ['all', 'waiting', 'unread'] } } } },
  { name: 'whatsapp_chat', description: 'One conversation (by the number from whatsapp_inbox): every message both ways, and who the person is (registration, pass, payment, event). Reading it clears its unread mark.', inputSchema: { type: 'object', properties: { number: { type: 'string' } }, required: ['number'] } },
  { name: 'whatsapp_reply', description: 'Type a free-text reply to someone who wrote within the last 24 hours (WhatsApp refuses it after that; then use whatsapp_send_one with an approved message). Show the organiser the words first.', inputSchema: { type: 'object', properties: { number: { type: 'string' }, text: { type: 'string' } }, required: ['number', 'text'] } },
]

// A tool runs as one admin request on this same app, signed as Claude.
async function mcpCall(c: any, method: string, path: string, body?: any): Promise<{ status: number; json: any }> {
  const req = new Request(SITE + path, { method, headers: { 'Content-Type': 'application/json', 'X-Admin-Actor': MCP_ACTOR }, body: body === undefined ? undefined : JSON.stringify(body) })
  const res = await wa.fetch(req, c.env, c.executionCtx)
  return { status: res.status, json: await res.json().catch(() => ({})) }
}
const rateOf = (b: any) => {
  const k = b.counts || {}, gone = (k.sent || 0) + (k.delivered || 0) + (k.read || 0), failed = k.failed || 0, base = gone + failed
  const pct = (n: number) => base ? Math.round((n * 100) / base) + '%' : '-'
  return { id: b.id, title: b.title, status: b.status, note: b.note || '', total: b.total, started: b.created_at, by: b.created_by, waiting: (k.queued || 0) + (k.sending || 0), sent: gone,
    delivered: (k.delivered || 0) + (k.read || 0), read: k.read || 0, tapped: b.taps || 0, replied: b.replied || 0, failed, left_out: (k.skipped || 0) + (k.cancelled || 0),
    rates: { delivered: pct((k.delivered || 0) + (k.read || 0)), read: pct(k.read || 0), tapped: pct(b.taps || 0), replied: pct(b.replied || 0) }, why_not_delivered: b.reasons || [] }
}
async function mcpTool(c: any, name: string, a: any): Promise<{ status: number; json: any }> {
  const pick = (o: any, keys: string[]) => Object.fromEntries(keys.filter(k => o[k] !== undefined && o[k] !== null && o[k] !== '').map(k => [k, o[k]]))
  const spec = (x: any) => pick(x, ['kind', 'template', 'event', 'audience', 'list', 'number', 'name', 'only_new', 'attendee_id'])
  switch (name) {
    case 'whatsapp_status': {
      const r = await mcpCall(c, 'GET', '/api/admin/whatsapp')
      const d = r.json || {}, ck = d.checked || {}
      return { status: r.status, json: { connected: !!d.connected, number: ck.number || '', name: ck.name || '', can_send: !ck.number_status || String(ck.number_status).toUpperCase() === 'CONNECTED', number_health: ck.quality || '',
        sending: d.settings?.sending, today: { sent: d.used_today, limit: d.settings?.daily_limit }, hours_india: `${d.settings?.hours_from}:00-${d.settings?.hours_to}:00`, open_now: d.open_now, per_minute: d.settings?.per_minute,
        unread_replies: d.unread, templates: (d.templates || []).map((t: any) => ({ name: t.name, title: t.title, kind: t.kind, status: t.status, category: t.meta_category || t.category, reads: t.preview })),
        latest_sends: (d.batches || []).slice(0, 5).map(rateOf) } }
    }
    case 'whatsapp_audience': return mcpCall(c, 'POST', '/api/admin/whatsapp/audience', spec(a))
    case 'whatsapp_send_test': return mcpCall(c, 'POST', '/api/admin/whatsapp/test', { ...spec(a), to: a.to })
    case 'whatsapp_send_one': {
      const s: any = spec(a)
      if (s.kind === 'custom') { s.audience = 'one'; if (!s.number) return { status: 400, json: { error: 'Give the number (and the name) to send to.' } } }
      else if (!s.attendee_id) return { status: 400, json: { error: 'Give attendee_id: a pass or photos go to one registered person.' } }
      return mcpCall(c, 'POST', '/api/admin/whatsapp/send', { ...s, only_new: false })
    }
    case 'whatsapp_send_bulk': {
      if (!(Number(a.expect) > 0)) return { status: 400, json: { error: 'expect is the count from whatsapp_audience that the organiser agreed to.' } }
      if (a.audience === 'one') return { status: 400, json: { error: 'For one person use whatsapp_send_one.' } }
      return mcpCall(c, 'POST', '/api/admin/whatsapp/send', { ...spec(a), expect: Number(a.expect) })
    }
    case 'whatsapp_sends': { const r = await mcpCall(c, 'GET', '/api/admin/whatsapp'); return { status: r.status, json: { sends: (r.json?.batches || []).map(rateOf) } } }
    case 'whatsapp_send_people': {
      const q = new URLSearchParams(pick(a, ['status', 'q']) as any); if (Number(a.batch_id) > 0) q.set('batch', String(Math.floor(Number(a.batch_id))))
      return mcpCall(c, 'GET', '/api/admin/whatsapp/messages?' + q.toString())
    }
    case 'whatsapp_control_send': return mcpCall(c, 'POST', `/api/admin/whatsapp/batches/${Math.floor(Number(a.batch_id) || 0)}/${encodeURIComponent(String(a.action || ''))}`, {})
    case 'whatsapp_inbox': {
      const r = await mcpCall(c, 'GET', '/api/admin/whatsapp/inbox'), f = String(a.filter || 'all')
      const rows = (r.json?.rows || []).filter((x: any) => f === 'waiting' ? x.waiting : f === 'unread' ? x.unread > 0 : true)
      return { status: r.status, json: { chats: rows } }
    }
    case 'whatsapp_chat': return mcpCall(c, 'GET', '/api/admin/whatsapp/thread/' + encodeURIComponent(String(a.number || '').replace(/\D/g, '')))
    case 'whatsapp_reply': return mcpCall(c, 'POST', '/api/admin/whatsapp/reply', { number: String(a.number || '').replace(/\D/g, ''), text: a.text })
  }
  return { status: 404, json: { error: 'No such tool: ' + name } }
}

wa.get('/api/whatsapp/mcp', (c) => c.json({ error: 'This MCP server answers POST (Streamable HTTP, JSON).' }, 405))
wa.post('/api/whatsapp/mcp', async (c) => {
  c.header('Cache-Control', 'no-store')
  const cfg = await loadCfg(c)
  const given = (c.req.header('Authorization') || '').replace(/^Bearer\s+/i, '').trim()
  if (!cfg.set[MCP_KEY] || !given || !sameText(await sha256(given), cfg.set[MCP_KEY])) return c.json({ jsonrpc: '2.0', id: null, error: { code: -32001, message: 'Not allowed: make a key in Admin -> WhatsApp -> Setup.' } }, 401)
  if (Number(c.req.header('content-length') || 0) > 200000) return c.json({ jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Too large.' } }, 413)
  const body = await c.req.json().catch(() => null)
  if (!body) return c.json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }, 400)
  const m = mcpMeta(cfg)
  // Note the use at most once a minute; it is shown on the Setup tab.
  if (!m.last_used_at || Date.now() - Date.parse(m.last_used_at) > 60000) await saveSetting(c, MCP_META, JSON.stringify({ ...m, last_used_at: new Date().toISOString() }))
  const one1 = async (msg: any): Promise<any> => {
    if (!msg || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') return msg && msg.id !== undefined ? { jsonrpc: '2.0', id: msg.id, error: { code: -32600, message: 'Invalid request' } } : null
    const id = msg.id
    if (id === undefined) return null // a notification needs no answer
    const ok = (result: any) => ({ jsonrpc: '2.0', id, result })
    if (msg.method === 'initialize') return ok({ protocolVersion: String(msg.params?.protocolVersion || '2025-03-26'), capabilities: { tools: { listChanged: false } },
      serverInfo: { name: 'bharat-ai-whatsapp', version: '1.0.0' },
      instructions: 'Bharat AI Innovation\'s own WhatsApp desk (the same as Admin -> WhatsApp). Read with whatsapp_status first. Before any bulk send: whatsapp_audience, show the organiser the count, the left-out reasons and the wording, offer whatsapp_send_test, and only after an explicit yes call whatsapp_send_bulk with that count. Messages a business starts must be APPROVED templates; free text only within 24 hours of the person writing.' })
    if (msg.method === 'ping') return ok({})
    if (msg.method === 'tools/list') return ok({ tools: MCP_TOOLS })
    if (msg.method === 'tools/call') {
      const name = String(msg.params?.name || ''), args = msg.params?.arguments || {}
      if (!MCP_TOOLS.some(t => t.name === name)) return { jsonrpc: '2.0', id, error: { code: -32602, message: 'Unknown tool: ' + name } }
      const r = await mcpTool(c, name, args)
      const isError = r.status >= 400 || !!r.json?.error
      return ok({ content: [{ type: 'text', text: JSON.stringify(r.json ?? {}, null, 1).slice(0, 60000) }], isError })
    }
    return { jsonrpc: '2.0', id, error: { code: -32601, message: 'Method not found: ' + msg.method } }
  }
  if (Array.isArray(body)) {
    const out = (await Promise.all(body.slice(0, 20).map(one1))).filter(Boolean)
    return out.length ? c.json(out) : c.body(null, 202)
  }
  const out = await one1(body)
  return out ? c.json(out) : c.body(null, 202)
})

// The second set (24 Dec 2026, routes/whatsapp-more.ts): chat flows, forms, the shop and
// payments in a chat, a second number, the phone app. It is handed what it needs from here.
moreSetup({ one, all, run, changed, site: SITE, loadCfg, connected: (cfg: any) => connected(cfg), graph: (cfg: any, method: string, path: string, body?: any, extra?: any) => graph(cfg, method, path, body, extra),
  sendNow: (c: any, cfg: any, row: Record<string, any>, line?: string) => sendNow(c, cfg, row, line), actorOf, accountOf: (c: any) => { try { return Number(hooks.account?.(c)) || 0 } catch { return 0 } }, note, ready, errorWords, shownNumber, secret: linkSecret, hmacHex, sameText,
  pay: () => hooks.pay, closedWords: ERRORS[131047].words })
wa.route('/', more)

export default wa
