import { Hono } from 'hono'
import { netWhoAmI } from './networking-plus'
import { cleanFacts as cleanAppFacts, type Fact } from './app-plus'
import { numbersIn } from './admin-assist'
import { titledName } from '../lib/greet'
import { humanText } from '../lib/human-text'
// @ts-ignore: plain JavaScript shared with site-live.ts and the tests.
import { boothPhaseText, boothPhaseAt } from '../../scripts/lib/booth-phases.mjs'

// ==================== BHARTI, THE VIRTUAL ASSISTANT (15 Dec 2026) ====================
//
// The organiser, 14 Dec 2026: "create a chat app like eva ... in bharat ai innovation website
// integrated with app and admin. name this app as Bharti", then "this chat app / virtual
// assistant will help in sales, inquiry, fulfilment, everything" and "user can carry
// conversation from this chat to whatsapp of bharat ai". EVA is Eventscase's event assistant
// (it answers attendees from the organiser's own material, on WhatsApp too).
//
// Where Bharti is:
//  - every page of the website that loads /js/main.js (a chat bubble, public/js/bharti.js),
//    and the worker's /passes, /register and /inquiry pages;
//  - the attendee app: the "Ask Bharti" tile on Home (public/js/app-plus.js opens it, and
//    sends the programme, stands and speakers the person can already see);
//  - WhatsApp: "Continue on WhatsApp" opens our number with the chat's code typed in. The
//    webhook (routes/whatsapp.ts) hands every text to bhartiWhatsapp(): the code joins the
//    WhatsApp thread to the website chat for the team, and when Admin has switched it on
//    Bharti answers there too (OFF until then: it writes from the official number);
//  - Admin -> Bharti (public/js/admin-bharti.js): switches, what Bharti knows, every
//    question and answer, the ones it could not answer ("Teach Bharti"), leads, and a box to
//    try it.
//
// What Bharti answers from, and nothing else:
//  - the team's own notes (bharti_knowledge, Admin -> Bharti -> What Bharti knows), first;
//  - the website's own summary, /llms.txt, which the site already keeps in step with its
//    pages (dates, venue, passes and their prices, booths, sponsorship, pages, questions);
//  - a few house facts below (how to pay, what comes after paying, where email comes from);
//  - in the app, the programme lines the app sends (the same as Ask anything, app-plus.ts).
// Workers AI writes the answer from those lines only and names the lines it used. An answer
// with a number none of those lines (or the question) holds is held back, as in Admin's Ask:
// a wrong price said confidently is worse than "our team will tell you". So are discounts
// (never offered, memory discount-offers-email-only) and any government backing (never claimed).
//
// Sales, enquiries and help after buying are worked out by code, not by the model:
//  - the question's subject (booth, sponsorship, pass, speaking, buying AI, help with what I
//    bought, a person) decides the buttons under the answer: the right page, "Talk to our
//    team", "Continue on WhatsApp", "Email me my sign-in link";
//  - "Talk to our team" files an enquiry on Admin -> Inquiries (type by subject, subject line
//    "Delhi 2027 · Bharti chat · ...", the chat in its message), so the desk's owners,
//    follow-ups and replies work on it as on any other;
//  - someone signed in to the app who asks about their own pass gets a card with their pass
//    and whether it is paid. That card is built here from their row and never sent to the model.
//
// Kept: each question and answer (emails and mobile numbers masked), the page, the subject,
// whether it was answered, the thumbs. Never the connection: a salted hash for the hourly
// limit. Tables: bharti_messages, bharti_knowledge (migration 0077). Until it runs Bharti
// still answers (from the site and the house facts), keeps nothing, and Admin shows the command.
//
// A person from the team, live in the chat (the organiser, 15 Dec 2026: "do it"):
//  - "Chat with a person" (under an answer, or when someone asks for one) puts the chat on
//    Admin -> Bharti -> Live chats. A team member with that tab open is "at the desk"; when
//    nobody is, the visitor is told so and offered the form and WhatsApp, and the request
//    waits on the tab for whoever comes back.
//  - What the team types appears in the visitor's chat under their first name (the widget
//    asks every few seconds while the chat is open). While a team member is answering,
//    Bharti stays quiet: the visitor's messages go to that person, and are kept as typed,
//    apart from anything that looks like a card number. Bharti answers again when the team
//    member hands the chat back, the visitor taps "Ask Bharti instead", or 30 minutes pass
//    with no word from the team.
//  - A team member can also join any chat that is going on now ("Chatting with Bharti now").
//  - Each chat has a key, an HMAC of its code, given to the browser that started it: only that
//    browser reads the team's replies or writes into the chat once it is known.
//  Rows in bharti_messages (no new table): intent 'wait' (asked for a person), 'team' (a team
//  member's message, the answer column, facts = {"by": name}), 'live' (the visitor's message
//  to the team), 'handback'. None of them count as questions to Bharti.
//
// Public:  GET  /api/bharti/config   POST /api/bharti/chat   POST /api/bharti/lead   POST /api/bharti/feedback
//          POST /api/bharti/live (ask for a person)   GET /api/bharti/live (the team's replies)   POST /api/bharti/live/end
// Admin:   GET  /api/admin/bharti    GET /api/admin/bharti/chat/:chat   PUT /api/admin/bharti/settings
//          POST /api/admin/bharti/knowledge   PUT|DELETE /api/admin/bharti/knowledge/:id   POST /api/admin/bharti/try
//          GET  /api/admin/bharti/live   POST /api/admin/bharti/chat/:chat/reply   POST /api/admin/bharti/chat/:chat/handback
// Review (Bharti learns, 19 Dec 2026, Bearer BHARTI_REVIEW_SECRET): GET /api/bharti-review/questions   POST /api/bharti-review/drafts   POST /api/bharti-review/problem
//          Admin: GET /api/admin/bharti/review   PUT /api/admin/bharti/review/settings   POST /api/admin/bharti/review/:id/approve|reject
//                 GET /api/admin/bharti/review/count (the number on the sidebar)   POST /api/admin/bharti/review/:id/test (ask her with the draft, nothing kept)
// Test: scripts/verify/smoke-bharti.mjs (and browser-bharti.cjs on a phone).
//       scripts/verify/smoke-bharti-review.mjs (Bharti learns).

export type Lead = { type: string; name: string; email: string; phone: string; organization: string; subject: string; message: string; metadata: Record<string, any>; noAck?: boolean }
type Hooks = {
  // Files an enquiry as POST /api/inquiries does (owner rule, the team's email, the
  // acknowledgement where its switch says so) and gives back its id. index.tsx.
  fileInquiry?: (c: any, lead: Lead) => Promise<number>
  audit?: (c: any, action: string, entity?: string, entityId?: any, detail?: any) => Promise<void>
  // Which app "Email me my sign-in link" signs into: Delhi's once it is open, else Mumbai's.
  signinEvent?: (c: any) => Promise<number>
  // Delhi's booth sizes as the application form lists them: delhiBoothChoices(BOOTH_APP_BOOTHS)
  // from routes/delhi-booths.ts, with the prices the form's route checks (index.tsx).
  boothChoices?: () => { value: string; label: string; sample: string }[]
  // Who is using Admin: a named account's name, or the name typed into the panel (index.tsx adminActor).
  actor?: (c: any) => string
  // The app's mailer (index.tsx sendAdminEmail: Outlook first, Elastic after, register@ gets a
  // copy of anything sent from another of our addresses) and the emails' brand header.
  sendEmail?: (c: any, to: string, subject: string, html: string, opts: any) => Promise<{ ok: boolean; via?: string; error?: string }>
  emailHeader?: (title: string, subtitle: string) => string
  // Delhi 2027's passes as /delhi-register sells them (index.tsx DELHI_PASS_PRICES_INR), and the
  // industries its form lists: the chat's own Buy a pass form posts to /api/delhi/pay (16 Dec 2026).
  passChoices?: () => PassChoice[]
  industries?: () => string[]
  // "Show my pass" (16 Dec 2026, index.tsx bhartiDelhiPass): where a Delhi 2027 pass stands, found by
  // the signed-in row's email or the WhatsApp number it was registered with; and the pass emailed to an
  // address typed into the chat (only ever to that address).
  myDelhiPass?: (c: any, by: { attendeeId?: number; email?: string; mobile?: string }) => Promise<MyPass>
  emailDelhiPass?: (c: any, email: string) => Promise<{ state: string; sent: boolean }>
}
export type MyPass = { state: 'ready' | 'unpaid' | 'waitlisted' | 'refunded' | 'none'; id?: number; first?: string; badge?: string; key?: string; path?: string; token?: string; photo?: boolean; pass?: any; email?: string }
export type PassChoice = { type: string; key: string; price: number; total: number; includes: string }
let hooks: Hooks = {}
export function configureBharti(h: Hooks) { hooks = { ...hooks, ...h } }

// The widget (public/js/bharti.js, its styles inside it) is asked for with this version,
// which /api/bharti/config hands out: bump it whenever that file changes. The pages
// themselves never name it, so a change needs no edit to every page.
export const BHARTI_ASSET_V = '20261224a'
export const BHARTI_MODELS = ['@cf/meta/llama-3.3-70b-instruct-fp8-fast', '@cf/meta/llama-3.1-8b-instruct']
export const PER_HOUR = 40          // questions from one connection in an hour
export const LEADS_PER_DAY = 5      // "Talk to our team" from one connection in a day
export const WA_PER_DAY = 30        // Bharti's own WhatsApp answers to one number in a day
export const MAX_FACTS = 26
export const MAX_FACT_CHARS = 9000
export const TEAM_QUIET_MINUTES = 30 // after a team member's last message, Bharti leaves the chat to them this long
export const WAIT_HOURS = 2           // "Chat with a person" stays open on the Live tab this long
export const DESK_SECONDS = 150       // a team member who had Live chats open this recently is "at the desk"
export const LIVE_PER_HOUR = 6        // "Chat with a person" from one connection in an hour
export const COMMAND = 'npx wrangler d1 execute bharatai-production --remote --file=./migrations/0077_bharti.sql'
const SITE = 'https://bharataiinnovation.com'
const SETTINGS_KEY = 'bharti_settings'
const CHAT_RE = /^BH-[A-HJ-NP-Z2-9]{6}$/
const CHAT_IN_TEXT = /\bBH-[A-HJ-NP-Z2-9]{6}\b/i
// Letters, digits and . _ % + ' - before the @; dot-separated names after it. A comma or a space
// ("name@aegis.edu,in", 15 Dec 2026) is refused here, before Outlook refuses the email.
const EMAIL_RE = /^[A-Za-z0-9._%+'-]+@(?:[A-Za-z0-9-]+\.)+[A-Za-z]{2,}$/
export const emailProblem = (e: string) => /,/.test(e) ? 'Please check your email: it has a comma where a dot should be. It should look like name@example.com.' : 'Please check your email. It should look like name@example.com.'
const missing = (e: any) => /no such table|no such column/i.test(String(e?.message || e))

// ---------- settings ----------

export type BhartiSettings = { site: boolean; app: boolean; whatsapp: boolean; live: boolean; welcome: string; chips: string[]; wa_number: string; face: string }
// Her picture (organiser, 15 Dec 2026): the caricature in front of an LED wall that shows the
// Bharat AI Innovation logo. The round one carries the logo's mark behind her head (the whole
// lockup cannot be read at 38 px); the chat's welcome shows the whole lockup beside her.
// No headset (organiser, 15 Dec 2026: "remove head phone"): a new ?v= with every redraw.
export const BHARTI_FACE = '/images/bharti/bharti-192.webp?v=20261215c'
export const BHARTI_WELCOME = { src: '/images/bharti/bharti-welcome-640.webp?v=20261215c', x2: '/images/bharti/bharti-welcome-960.webp?v=20261215c' }
const OWN_FACE_RE = /^\/images\/bharti\/bharti-\d+\.webp(\?|$)/
export const DEFAULTS: BhartiSettings = {
  site: true,
  app: true,
  // Bharti writing on WhatsApp by itself is the organiser's switch: it is the official number.
  // (The organiser switched it on, 15 Dec 2026: "u switch on".)
  whatsapp: false,
  // "Chat with a person": a team member answers in the chat itself (Admin -> Bharti -> Live chats).
  live: true,
  welcome: 'Namaste! I am Bharti, the assistant of Bharat AI Innovation. Ask me about Delhi 2027: passes, booths, sponsorship, the programme, travel, or help with something you have bought from us.',
  chips: ['Book a booth', 'Pass prices', 'Become a sponsor', 'Dates and venue', 'I paid. Where is my pass?'],
  // The event's WhatsApp Business number (Admin -> WhatsApp sends from it), digits only.
  wa_number: '919137369984',
  // Her picture, a file on this site (/images/... or /api/uploads/...): the caricature with the
  // logo's mark behind her (organiser, 15 Dec 2026). Masters in Downloads, "Bharti caricature ...".
  face: BHARTI_FACE,
}
const line = (v: unknown, max: number) => String(v ?? '').replace(/[\u0000-\u001f<>]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max)
const FACE_RE = /^\/(images|api\/uploads)\/[\w\-./%]+\.(jpe?g|png|webp)(\?v=[\w.-]{1,20})?$/i
export function cleanSettings(raw: any): BhartiSettings {
  const s: any = raw && typeof raw === 'object' ? raw : {}
  const chips = Array.isArray(s.chips) ? s.chips.map((x: any) => line(x, 60)).filter((x: string) => x.length >= 2).slice(0, 6) : DEFAULTS.chips
  const wa = String(s.wa_number ?? DEFAULTS.wa_number).replace(/\D/g, '')
  return {
    site: s.site === undefined ? DEFAULTS.site : s.site === true,
    app: s.app === undefined ? DEFAULTS.app : s.app === true,
    whatsapp: s.whatsapp === true,
    live: s.live === undefined ? DEFAULTS.live : s.live === true,
    welcome: line(s.welcome, 400) || DEFAULTS.welcome,
    chips: chips.length ? chips : DEFAULTS.chips,
    wa_number: /^\d{10,15}$/.test(wa) ? wa : '',
    // Empty (or never set) is her own picture; "none" is the saffron badge with her initial.
    // An older copy of her own picture is today's.
    face: String(s.face || '') === 'none' ? 'none' : FACE_RE.test(String(s.face || '')) && !OWN_FACE_RE.test(String(s.face)) ? String(s.face) : BHARTI_FACE,
  }
}
async function loadSettings(c: any): Promise<BhartiSettings> {
  try {
    const r = await c.env.DB.prepare('SELECT value FROM app_settings WHERE key = ?').bind(SETTINGS_KEY).first() as any
    return cleanSettings(r?.value ? JSON.parse(r.value) : {})
  } catch { return cleanSettings({}) }
}

// ---------- what Bharti knows ----------

// The house facts: true of every sale, each from a decision recorded in the handbook.
export const HOUSE_FACTS: Fact[] = [
  { id: 'H1', text: '(Paying) Passes and booths are paid online on bharataiinnovation.com through CCAvenue, the only way Bharat AI Innovation takes payment online. Nobody from the team asks for card details, a PIN or an OTP on WhatsApp, email, a phone call or this chat.' },
  { id: 'H2', text: '(After buying a Delhi 2027 pass) An email with the payment receipt and GST invoice comes straight after paying. The entry pass with its QR code, and the event app, come closer to the event.' },
  { id: 'H3', text: '(Emails) Emails about passes and registrations come from register@bharataiinnovation.com. If one has not arrived, look in Spam or Promotions, then ask the team, giving the email address you used.' },
  { id: 'H4', text: '(Refunds) Cancellations and refunds follow the policy at https://bharataiinnovation.com/refund' },
  { id: 'H6', text: '(Booking a Delhi 2027 booth) Booths are applied for first, then bought. Apply at https://bharataiinnovation.com/delhi-exhibit, choosing a booth size and saying what you will show. The team reviews every application, so the floor stays relevant for the people who come to buy AI. If it is approved, one email from register@bharataiinnovation.com gives the booth size, what it includes, the price + GST, a pay-by date 5 days later and a Pay button; after that date the link stops and the booth goes back on sale. Pay online through CCAvenue: the receipt comes straight after, then a booth page for your logo and artwork. You apply for a size, not a numbered booth.' },
  { id: 'H5', text: '(Talking to the team) Bharti is an AI assistant. For anything it cannot answer, or to be called back, the Bharat AI Innovation team replies: use Talk to our team in this chat, carry on with us on WhatsApp, or write to bharti@bharataiinnovation.com, which the team reads. Sponsorship: partner@bharataiinnovation.com.' },
]

// /llms.txt, cut into one line per bullet or paragraph, each with its heading in front.
// A section about the last edition (its heading names 2026 and not 2027, or the paragraph it
// opens with is "... at Bharat AI Innovation 2026": Mumbai's speakers, exhibitors, Innovation Talks) gets "Mumbai 2026, the last
// edition" in front, so neither the ranking nor the model takes it for Delhi 2027.
export const PAST_HEAD = 'Mumbai 2026, the last edition'
export function chunkLlms(text: string): Fact[] {
  const out: Fact[] = []
  let h2 = '', h3 = ''
  let past: boolean | null = null
  let para: string[] = []
  const tidy = (t: string) => t.replace(/\*\*/g, '').replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '$1 ($2)').replace(/\s+/g, ' ').trim()
  const push = (t: string, isPara = false) => {
    t = tidy(t)
    if (t.length < 12) return
    if (past === null && h2) past = isPara && /\b(at|of|for) Bharat AI Innovation 2026\b/.test(t) && !/2027/.test(t)
    let head = [h2, h3].filter(Boolean).join(' / ')
    if (past && !/Mumbai 2026/.test(head)) head = PAST_HEAD + ' / ' + head
    out.push({ id: 'L' + (out.length + 1), text: ((head ? '(' + head + ') ' : '') + t).slice(0, 700) })
  }
  const flush = () => { if (para.length) push(para.join(' '), true); para = [] }
  for (const raw of String(text || '').split(/\r?\n/)) {
    const l = raw.replace(/^>\s?/, '')
    if (/^#\s/.test(l)) { flush(); h2 = ''; h3 = ''; past = null; continue }
    if (/^##\s/.test(l)) { flush(); h2 = tidy(l.replace(/^##\s*/, '')); h3 = ''; past = /2026/.test(h2) && !/2027/.test(h2) ? true : null; continue }
    if (/^###\s/.test(l)) { flush(); h3 = tidy(l.replace(/^###\s*/, '')); continue }
    if (/^\s*[-*]\s+/.test(l)) { flush(); push(l.replace(/^\s*[-*]\s+/, '')); continue }
    if (!l.trim()) { flush(); continue }
    para.push(l.trim())
  }
  flush()
  return out
}
// The booth prices in llms.txt are Phase 1; they are read as they stand today (booth price
// phases, scripts/lib/booth-phases.mjs), and a new phase drops the kept copy at once.
let llmsCache: { at: number; phase: number; facts: Fact[] } | null = null
async function siteFacts(c: any): Promise<Fact[]> {
  const now = Date.now(), phase = boothPhaseAt(now).n
  if (llmsCache && llmsCache.phase === phase && now - llmsCache.at < 10 * 60000) return llmsCache.facts
  let facts: Fact[] = []
  try {
    if (c.env?.ASSETS?.fetch) {
      const r = await c.env.ASSETS.fetch(new Request(new URL('/llms.txt', c.req.url).toString()))
      if (r.ok) {
        let text = await r.text()
        try { text = boothPhaseText(text, now) } catch { /* the file as it is */ }
        facts = chunkLlms(text)
      }
    }
  } catch { facts = [] }
  // A failed read is tried again in a minute, not kept for ten.
  llmsCache = { at: facts.length ? now : now - 9 * 60000, phase, facts }
  return facts
}
export function _resetSiteFacts() { llmsCache = null }

async function knowledgeFacts(c: any): Promise<Fact[]> {
  try {
    const rows = ((await c.env.DB.prepare('SELECT id, question, answer, link FROM bharti_knowledge WHERE active = 1 ORDER BY id').all()).results || []) as any[]
    return rows.map(noteFact)
  } catch { return [] }
}
// A team note as Bharti reads it. Also used to test a draft before it is approved (24 Dec 2026).
function noteFact(r: { id: number | string; question: unknown; answer: unknown; link?: unknown }): Fact {
  return { id: 'K' + r.id, text: ('(From the Bharat AI Innovation team) Q: ' + line(r.question, 300) + ' A: ' + String(r.answer || '').replace(/\s+/g, ' ').trim().slice(0, 1200) + (r.link ? ' Link: ' + line(r.link, 200) : '')).slice(0, 1600) }
}

// ---------- booth types, their Innovation Talk, their 3D pictures ----------
//
// The organiser, 15 Dec 2026: "booth types, feature innovation talk and showcase time. 3d design
// of booth walls should be able to push on chat". A question about booths, the Innovation Talk
// or the showcase brings the booth cards into the chat: the 3D sample of each size with the
// event branding on its walls (public/images/booths, scripts/delhi-floor/gen-booth-samples.py),
// its plan, its size and price as /delhi-exhibit lists them, and what it includes. The cards
// are drawn by code; the same lines go to the model as facts B1..B8, so an answer that names a
// talk's minutes is checked against them. Sizes only, never a booth number or how many are free
// (memories delhi-booth-buying, delhi-3d-walkthrough).
//
// What each size includes: a copy of KINDS in routes/delhi-booths.ts, which the booth page and
// its emails use. smoke-bharti.mjs reads that file and fails if the two ever differ.
export const BOOTH_INCLUDES: Record<string, { passes: number; talk: number; talkName: string; build: 'kiosk' | 'shell' | 'space' }> = {
  'Startup Pod': { passes: 1, talk: 10, talkName: 'Innovation Talk (5 minutes to talk, 5 to show)', build: 'kiosk' },
  'Startup Booth': { passes: 1, talk: 10, talkName: 'Innovation Talk (5 minutes to talk, 5 to show)', build: 'shell' },
  'Explorer Booth': { passes: 1, talk: 10, talkName: 'Innovation Talk', build: 'shell' },
  'Innovator Booth': { passes: 2, talk: 12, talkName: 'Innovation Talk', build: 'shell' },
  'Enterprise Booth': { passes: 3, talk: 15, talkName: 'Innovation Talk', build: 'shell' },
  'Accelerator Booth': { passes: 5, talk: 20, talkName: 'Innovation Talk', build: 'shell' },
  'Flagship Pavilion': { passes: 8, talk: 30, talkName: 'Innovation Talk', build: 'shell' },
  'Mega Pavilion': { passes: 15, talk: 40, talkName: 'Innovation Talk', build: 'space' },
}
export type BoothCard = { name: string; size: string; price: string; includes: string; talk: number; build: string; image: string; image_big: string; image_jpg: string; plan: string; apply: string }
export function boothCards(choices: { value: string; label: string; sample: string }[]): BoothCard[] {
  const out: BoothCard[] = []
  for (const ch of choices || []) {
    const name = String(ch?.value || '')
    const inc = BOOTH_INCLUDES[name]
    // '/images/booths/<size>-3d-600.webp?v=<tag>': the tag is the picture set's (SAMPLE_V in routes/delhi-booths.ts)
    const sm = String(ch?.sample || '').match(/^(\/images\/booths\/[a-z0-9-]+)-3d-600\.webp(\?v=\w+)?$/)
    if (!inc || !sm) continue
    const base = sm[1], v = sm[2] || ''
    const label = String(ch.label || '')
    const at = label.indexOf(', ₹')
    const size = (at > 0 ? label.slice(name.length, at) : label.slice(name.length)).replace(/^,\s*/, '').trim()
    const price = at > 0 ? label.slice(at + 2).trim() : ''
    out.push({ name, size, price, talk: inc.talk,
      includes: inc.passes + ' exhibitor pass' + (inc.passes === 1 ? '' : 'es') + ' and a ' + inc.talk + '-minute ' + inc.talkName,
      build: inc.build === 'kiosk' ? 'Open kiosk, no walls' : inc.build === 'space' ? 'Open space you design and build' : 'Walls with the event branding and your artwork',
      image: base + '-3d-600.webp' + v, image_big: base + '-3d.webp' + v, image_jpg: base + '-3d-600.jpg' + v, plan: base + '-2d.svg',
      apply: '/delhi-exhibit?booth=' + encodeURIComponent(name) })
  }
  return out
}
export function boothFacts(cards: BoothCard[]): Fact[] {
  return cards.map((b, i) => ({ id: 'B' + (i + 1), text: '(Delhi 2027 booth types, Innovation Talk and showcase time) ' + b.name + ': ' + (b.size ? b.size + ', ' : '') + (b.price ? b.price + '. ' : '')
    + 'Includes ' + b.includes + '. ' + b.build + '. See it in 3D and apply at https://bharataiinnovation.com' + b.apply }))
}
function boothChoicesNow(): { value: string; label: string; sample: string }[] {
  try { return hooks.boothChoices ? hooks.boothChoices() : [] } catch { return [] }
}
const TALK_RE = /\b(innovation talks?|showcase|stage (time|slot)|demo (time|slot)|talk (time|slot|minutes))\b/i
// Which booth a question names ("show me the Explorer Booth", "accelerator in 3d").
export function boothNamed(q: string, cards: BoothCard[]): BoothCard | null {
  const t = String(q || '').toLowerCase()
  for (const b of cards) if (t.includes(b.name.toLowerCase())) return b
  for (const b of cards) {
    const [first, second] = b.name.toLowerCase().split(' ')
    // "startup" alone names two sizes; "pod" or "startup booth" picks one.
    if (first === 'startup') { if ((second === 'pod' && /\bpods?\b/.test(t)) || (second === 'booth' && /\bstartup booth\b/.test(t))) return b; continue }
    if (new RegExp('\\b' + first + '\\b').test(t)) return b
  }
  return null
}

// ---------- matching a question to the lines ----------

const STOP = new Set(('a an and are as at be been by can could do does did for from get got have has how i im i\'m in is it its me my of on or our please '
  + 'tell the there this to us was what when where which who whom why will with you your would like want need know about hi hello hey namaste '
  + 'bharti bharat ai innovation event any some there their them they then than that these those am so if just also more much many give show').split(' '))
// Everyday words people use, and the words the site uses for them.
const SYN: Record<string, string[]> = {
  stall: ['booth'], stalls: ['booth'], stand: ['booth'], stands: ['booth'], space: ['booth'], exhibit: ['exhibition', 'booth'], exhibitor: ['exhibition', 'booth'],
  ticket: ['pass'], tickets: ['pass'], entry: ['pass'], register: ['pass', 'registration'], cost: ['inr', 'price'], price: ['inr'], prices: ['inr'], fee: ['inr', 'price'],
  fees: ['inr', 'price'], charge: ['inr'], charges: ['inr'], rate: ['inr'], rates: ['inr'], much: ['inr'], date: ['dates', 'july'], dates: ['july'], when: ['dates', 'july'],
  venue: ['mandapam', 'pragati'], where: ['venue', 'mandapam'], location: ['venue', 'mandapam'], place: ['venue'], address: ['venue', 'pragati'], sponsor: ['sponsorship', 'partner'],
  sponsoring: ['sponsorship', 'partner'], partnership: ['partner', 'sponsorship'], speaker: ['speak', 'speakers'], speaking: ['speak'], talk: ['speak', 'talks'],
  hotel: ['hotels', 'accommodation'], hotels: ['accommodation'], stay: ['hotels', 'accommodation'], student: ['academic', 'students'], students: ['academic'],
  college: ['academic', 'campus'], startup: ['startups', 'pod'], startups: ['startup', 'pod'], government: ['governance', 'ministries'], ministry: ['government'],
  invoice: ['gst', 'receipt'], receipt: ['invoice'], refund: ['refunds', 'cancellations'], cancel: ['refunds', 'cancellations'], pay: ['paying', 'ccavenue'],
  payment: ['paying', 'ccavenue'], paid: ['paying', 'receipt'], mail: ['email'], email: ['emails'], qr: ['pass'], badge: ['pass'], buyer: ['buyers', 'hosted'],
  buyers: ['hosted'], visa: ['visa'], metro: ['travel'], airport: ['travel'], workshop: ['workshops', 'training'], hackathon: ['hackathons'], papers: ['white'],
  photos: ['gallery'], photo: ['gallery'], delhi: ['2027'], mumbai: ['2026'],
  // Hindi and Hinglish
  'बूथ': ['booth'], 'स्टॉल': ['booth'], 'पास': ['pass'], 'टिकट': ['pass'], 'कीमत': ['inr', 'price'], 'दाम': ['inr', 'price'], 'तारीख': ['dates'], 'कब': ['dates'],
  'कहाँ': ['venue'], 'कहां': ['venue'], 'प्रायोजक': ['sponsorship'], 'होटल': ['hotels'], kitna: ['inr', 'price'], kab: ['dates'], kahan: ['venue'],
}
export function words(s: string): string[] {
  const out: string[] = []
  const t = String(s || '').toLowerCase().replace(/₹/g, ' inr ').replace(/rs\.?\s?(?=\d)/g, ' inr ')
  for (let w of t.split(/[^a-z0-9ऀ-ॿ]+/)) {
    if (w.length < 2) continue
    // "when", "where", "much" are not words to match on, but say what is asked: dates, the venue, a price.
    if (STOP.has(w)) { for (const x of SYN[w] || []) if (!out.includes(x)) out.push(x); continue }
    // A plural to its word: passes -> pass, booths -> booth, categories -> category.
    if (/^[a-z]+$/.test(w) && w.length > 4) w = w.replace(/ies$/, 'y').replace(/sses$/, 'ss').replace(/(?<!s)s$/, '')
    if (!out.includes(w)) out.push(w)
    for (const x of SYN[w] || []) if (!out.includes(x)) out.push(x)
  }
  return out
}
// Words in nearly every heading and question about the next edition: they count a little,
// never as a heading's word, so "Delhi 2027" does not pull every Delhi line up. Nor does "(INR)"
// in a heading make every price list the answer to every price question.
const COMMON = new Set(['delhi', '2027', 'edition'])
const PAST_Q = /\b(mumbai|2026|last (year|edition|time|event)|previous|past (edition|event|speakers?)|wtc|world trade|white papers?|gallery|photos?|who (spoke|exhibited))\b/i
// The page someone asks from says what "how much is it?" is about.
const PAGE_WORDS: [RegExp, string][] = [
  [/^\/(exhibition|delhi-floor|delhi-exhibit|inquiry)/, 'booth exhibition'], [/^\/partner/, 'sponsorship partner'], [/^\/(delhi-register|passes|register)/, 'pass passes'],
  [/^\/conference/, 'speak conference programme'], [/^\/hosted-buyers/, 'hosted buyer'], [/^\/government/, 'government ministries'],
  [/^\/(delhi-accommodation|accommodation)/, 'hotels accommodation'], [/^\/(white-papers|insights)/, 'white papers'], [/^\/mumbai/, 'mumbai 2026'],
]
const tokenCache = new WeakMap<Fact, Set<string>>()
function tokensOf(f: Fact): Set<string> {
  let t = tokenCache.get(f)
  if (!t) { t = new Set(words(f.text)); tokenCache.set(f, t) }
  return t
}
// The lines that answer a question best, within the model's budget. The team's notes count
// double; the event's own facts (dates, venue) come along when nothing else matches.
export function pickFacts(q: string, opts: { history?: string[]; page?: string; knowledge?: Fact[]; site?: Fact[]; app?: Fact[]; booths?: Fact[] } = {}): Fact[] {
  const main = words(q)
  const side = (opts.history || []).flatMap(h => words(h)).filter(w => !main.includes(w))
  const pageW = PAGE_WORDS.find(([re]) => re.test(String(opts.page || '')))
  const pageWords = pageW ? words(pageW[1]).filter(w => !main.includes(w)) : []
  const score = (f: Fact, weight: number) => {
    const tk = tokensOf(f)
    const head = (/^\(([^)]*)\)/.exec(f.text)?.[1] || '').toLowerCase()
    let s = 0
    for (const w of main) if (tk.has(w)) s += COMMON.has(w) ? 0.5 : head.includes(w) && w !== 'inr' ? 3 : 1.5
    for (const w of side) if (tk.has(w)) s += 0.5
    for (const w of pageWords) if (tk.has(w)) s += 0.4
    return s * weight
  }
  // The last edition's lines count for a third unless the question is about it.
  const askPast = PAST_Q.test([q, ...(opts.history || [])].join(' ')) || /^\/(mumbai|white-papers|gallery|past-speakers)/.test(String(opts.page || ''))
  const pool: { f: Fact; s: number }[] = []
  for (const f of opts.knowledge || []) pool.push({ f, s: score(f, 2) })
  for (const f of opts.app || []) pool.push({ f, s: score(f, 1.2) + (f.id === 'V1' ? 0.3 : 0) })
  for (const f of opts.booths || []) pool.push({ f, s: score(f, 1.2) })
  for (const f of HOUSE_FACTS) pool.push({ f, s: score(f, 1) })
  for (const f of opts.site || []) {
    const core = /^\((Delhi 2027: event facts|Common questions)\)/.test(f.text) || /^Bharat AI Innovation is an international/.test(f.text)
    const s = score(f, /^\([^)]*Mumbai 2026/.test(f.text) && !askPast ? 0.33 : 1)
    pool.push({ f, s: s + (core ? (s > 0 ? 1 : 0.25) : 0) })
  }
  pool.sort((a, b) => b.s - a.s)
  const out: Fact[] = []
  let chars = 0
  for (const x of pool) {
    if (x.s <= 0 || out.length >= MAX_FACTS) continue
    if (chars + x.f.text.length > MAX_FACT_CHARS) continue
    out.push(x.f)
    chars += x.f.text.length
  }
  return out
}

// ---------- what the question is about ----------

export type Intent = 'human' | 'fulfil' | 'network' | 'booth' | 'sponsor' | 'buyer' | 'speak' | 'pass' | 'gov' | 'travel' | 'info'
const INTENTS: [Intent, RegExp][] = [
  ['human', /\b(human|real person|some ?one from|executive|representative|call (me|back)|callback|talk to (a |an |your |the )?(team|person|someone|human|executive)|speak (to|with) (a |an |your |the )?(team|person|someone|human)|contact (number|details|person)|phone (number|no)|mobile (number|no)|helpline|customer (care|support)|over (a |the )?(phone )?(call|phone)|on (a )?call|reach out|reach (to )?(your|the|our)?( ?bharat ai( innovation)?)? ?team)\b|^\W*(our |the |your )?team\W*$|किसी से बात/i],
  ['fulfil', /\b(my (pass|ticket|badge|booking|order|payment|registration|invoice|receipt|certificate|photos?|booth)|download|qr|receipt|invoice|refund|paid|payment (failed|fail|issue|problem|stuck|pending)|money (was |got )?deducted|deducted|sign ?in|log ?in|login|magic link|did ?n[o']?t (get|receive)|not (got|received|getting|receive)|resend|confirmation|where is my)\b|मेरा पास|पैसे कट/i],
  // Networking before booths (16 Dec 2026 review): "book meetings with exhibitors" is the app, not a booth.
  ['network', /\b(networking|network app|matchmak\w*|meet(ings?)? (with|an?) (exhibitors?|buyers?|speakers?|people)|book (a )?meetings?|1:1|one[- ]on[- ]one|bharat ai connect|connection requests?)\b/i],
  ['booth', /\b(booths?|stalls?|stands?|exhibit(ing|ion space|or|ors)?|pavilions?|floor ?plan|startup pod|pods?|innovation talks?|showcase|stage (time|slot)|demo (time|slot)|talk (time|slot|minutes))\b|बूथ|स्टॉल/i],
  ['sponsor', /\b(sponsor(s|ship|ing)?|partner(ship|ing)?s?|branding|title partner|brand visibility)\b|प्रायोजक/i],
  ['buyer', /\b(hosted buyers?|buying ai|buy ai|procure(ment)?|cio|cdo)\b/i],
  ['speak', /\b(speak(er|ers|ing)?|keynote slot|panel(ist)?|present (our|my)|call for speakers|talk slot|propose a talk)\b/i],
  ['pass', /\b(pass(es)?|tickets?|register|registration|delegate|vip|premium|academic|students?|entry fee|attend(ing)?)\b|पास|टिकट/i],
  ['gov', /\b(government|ministry|ministries|department|psu|state govt|state government)\b/i],
  ['travel', /\b(visa|hotels?|stay|accommodation|travel|metro|airport|how to reach|parking)\b/i],
]
export function intentOf(q: string): Intent {
  for (const [k, re] of INTENTS) if (re.test(q)) return k
  return 'info'
}
export type Action = { label: string; href?: string; do?: 'lead' | 'whatsapp' | 'signin' | 'app' | 'live' | 'buy' | 'mypass'; interest?: string; tab?: string; pass?: string }
const P = { floor: '/delhi-floor', apply: '/delhi-exhibit', boothPrices: '/exhibition#delhi', partner: '/partner#delhi', passes: '/delhi-register', speak: '/conference#speak',
  buyers: '/hosted-buyers', gov: '/government', hotels: '/delhi-accommodation', visa: '/delhi-visa', refund: '/refund' }
// Which pass a question names: the pass page's own keys (delegate, premium, vip, academic).
export function passKeyIn(q: string): string {
  if (/\bvip\b/i.test(q)) return 'vip'
  if (/\bpremium\b/i.test(q)) return 'premium'
  if (/\b(academic|students?|faculty|college|university|professor|teacher)\b|छात्र/i.test(q)) return 'academic'
  if (/\bdelegate\b/i.test(q)) return 'delegate'
  return ''
}
const INFO_PAGES: [RegExp, string, string][] = [
  [/\bworkshops?\b|कार्यशाला/i, 'Workshops', '/training-workshop'],
  [/\bcampus\b/i, 'Campus Series', '/campus-series'],
  [/\bwhite ?papers?\b|\breports?\b/i, 'White papers', '/white-papers'],
  [/\bmumbai\b|last (edition|year)|मुंबई/i, 'Mumbai 2026', '/mumbai'],
  [/\b(gallery|photos?|pictures)\b/i, 'Photos', '/gallery'],
  [/\bpast speakers\b|\bspeakers? (of|at|from) (mumbai|last)\b/i, 'Past speakers', '/past-speakers'],
  [/\b(programme|program|agenda|schedule|sessions?|tracks?|speakers?|keynotes?)\b|कार्यक्रम/i, 'The programme', '/conference'],
  [/\b(healthcare|health|banking|bfsi|finance|insurance|manufacturing|retail|education|agri\w*|sectors?|industr(y|ies)|telecom|automotive|pharma)\b/i, 'AI by sector', '/sectors'],
  [/\b(free|cost|price|prices|fees?|charges?|kitne|kitna)\b|कीमत|फ्री/i, 'See the passes', '/delhi-register'],
]
export function actionsFor(intent: Intent, q: string, o: { signedIn?: boolean; answered?: boolean; surface?: string; booth?: BoothCard | null; live?: boolean } = {}): Action[] {
  const lead = (interest: string): Action => ({ label: 'Talk to our team', do: 'lead', interest })
  const a: Action[] = []
  if (intent === 'booth') a.push(o.booth ? { label: 'Apply for the ' + o.booth.name, href: o.booth.apply } : { label: 'Apply for a booth', href: P.apply }, { label: 'Walk the 3D floor', href: P.floor }, lead('booth'))
  else if (intent === 'sponsor') a.push({ label: 'Sponsorship packages', href: P.partner }, lead('sponsor'))
  else if (intent === 'buyer') a.push({ label: 'Hosted Buyer Programme', href: P.buyers }, lead('buyer'))
  else if (intent === 'speak') a.push({ label: 'Propose a talk', href: P.speak }, lead('speak'))
  // Buy a pass here (16 Dec 2026): the chat's own form, then CCAvenue; on WhatsApp the href, the pass page with it chosen.
  else if (intent === 'pass') a.push({ label: o.surface === 'whatsapp' ? 'Buy your pass' : 'Buy a pass here', do: 'buy', pass: passKeyIn(q), href: P.passes + '#' + (passKeyIn(q) || 'delegate') }, ...(/\b(group|team|bulk|colleagues|\d{2,} (people|passes))\b/i.test(q) ? [lead('pass')] : []))
  else if (intent === 'gov') a.push({ label: 'For government', href: P.gov }, lead('gov'))
  else if (intent === 'network') a.push({ label: 'How networking works', href: '/networking' })
  else if (intent === 'travel') a.push(/\bvisa\b/i.test(q) ? { label: 'Ask for a visa letter', href: P.visa } : { label: 'Hotels near the venue', href: P.hotels })
  else if (intent === 'fulfil') {
    if (!o.signedIn && /\b(app|sign ?in|log ?in|login|link|photos?|certificate)\b/i.test(q)) a.push({ label: 'Email me my sign-in link', do: 'signin' })
    if (/\b(refund|cancel)/i.test(q)) a.push({ label: 'Refund policy', href: P.refund })
    a.push(lead('help'))
  } else if (intent === 'human') a.push(lead('other'))
  // A plain answer gets the page it is about (16 Dec review: 8 of 32 answers had no button).
  if (intent === 'info') for (const [re, label, href] of INFO_PAGES) if (re.test(q) && a.length < 2 && !a.some(x => x.href === href)) a.push({ label, href })
  if (!o.answered && !a.some(x => x.do === 'lead')) a.push(lead(intent === 'info' ? 'other' : intent))
  // Someone asking for a person, or a question Bharti could not answer: a person, in this chat,
  // just before the form (after the page the question is about).
  if (o.live && o.surface !== 'whatsapp' && (intent === 'human' || !o.answered)) {
    const at = a.findIndex(x => x.do === 'lead')
    a.splice(at < 0 ? a.length : at, 0, { label: 'Chat with a person', do: 'live' })
  }
  if ((intent === 'human' || intent === 'fulfil' || !o.answered) && o.surface !== 'whatsapp') a.push({ label: 'Continue on WhatsApp', do: 'whatsapp' })
  return a.slice(0, 4)
}

// ---------- on WhatsApp ----------
// WhatsApp has no "Talk to our team" button. Until 26 Dec 2026 she wrote "tap our team" there.
// Someone who wants a person writes it, and the team answers in the same chat.
export const WA_ASK = 'reply "talk to the team" here'
export const WA_PERSON = 'Someone from our team will reply to you here.'
export const WA_PERSON_HI = 'हमारी टीम से कोई आपको यहीं जवाब देगा।'
// Only that, and no question with it ("talk to the team", "I want to speak to a person please").
export const WA_BARE_RE = /^\W*(?:(?:hi|hello|please|pls|ok|yes|i|we|want|need|would|like|can|could|may|let|me|to|you)\W+)*(?:talk|speak|chat|connect)(?: me)? (?:to|with) (?:a |an |the |your |our )?(?:real )?(?:team|person|human|someone|executive)(?: (?:from|in|on|of) (?:the |your )?team)?(?:\W+(?:please|pls|now|here|thanks|thank you))*\W*$|^\W*(?:please |pls )?(?:(?:our |the |your |a )?(?:team|human|person|agent|executive)|call me(?: back)?)(?: please| pls)?\W*$/i
// The house facts name the website chat's own button and its own pass form.
const waFact = (f: Fact): Fact => f.id === 'H5' || f.id === 'H8'
  ? { ...f, text: f.text.replace('use Talk to our team in this chat, carry on with us on WhatsApp, or write to', WA_ASK + ' and a person answers, or write to').replace(' or in this chat, and paid', ', and paid') }
  : f
// Whatever the model still says about tapping a button becomes what a person can do here.
export function waWords(s: string): string {
  const up = (m: string, w: string) => (/^["“']?[A-Z]/.test(m) ? w.charAt(0).toUpperCase() + w.slice(1) : w)
  return String(s || '')
    .replace(/["“”']?Talk to our team["“”']?(?: बटन)?(?: पर)? ?(?:दबाइए|दबाएँ|दबाएं|दबाये|दबाओ|टैप (?:करें|कीजिए))/gi, 'यहाँ "talk to the team" लिखिए')
    .replace(/\b(?:please )?(?:tap|click|press)(?: on)?(?: the)? ["“']?(?:talk to )?our team["”']?(?: button)?/gi, m => up(m, WA_ASK))
    .replace(/\b(?:please )?(?:use|choose|select)(?: the)? ["“']?talk to our team["”']?(?: button)?/gi, m => up(m, WA_ASK))
    .replace(/(^|[.!?:]\s+|\n\s*(?:[-•] )?)["“]?Talk to our team["”]?/g, (_m, before) => before + up('T', WA_ASK))
    .replace(/Talk to our team/g, 'our team')
}

// ---------- the model ----------

export function bhartiSystem(facts: Fact[], surface: string): string {
  const wa = surface === 'whatsapp'
  return [
    'You are Bharti, the virtual assistant of Bharat AI Innovation, an international AI conference and exhibition in India organised by Aegis Knowledge Trust. You help visitors, buyers, exhibitors, sponsors, speakers and attendees' + (surface === 'whatsapp' ? ', on WhatsApp.' : surface === 'app' ? ', inside the event app.' : ', on the event website.'),
    'Answer ONLY from the FACTS below. Never invent a date, a time, a price, a number, a name, a place, a person or a rule.',
    'If the FACTS do not answer the question, reply with the single word NOANSWER and nothing else.',
    'The next edition is Bharat AI Innovation Delhi 2027. FACTS whose heading starts with "Mumbai 2026" are about the last edition, held in November 2026: use them only when the person asks about Mumbai 2026 or the last edition, and then say it was Mumbai 2026. Never give a Mumbai 2026 price, speaker or exhibitor as Delhi 2027\'s.',
    'Give every price with its name ("Delegate Pass ₹4,999 + 18% GST", never a bare list of amounts) and always add "+ GST" ("+ 18% GST" for passes) unless a FACT says the price includes GST. Never say what a pass, booth or package does or does not include unless a FACT says so.',
    'Copy prices exactly as the FACTS write them, in rupees, and say "+ 18% GST" or "+ GST" where the FACTS say so. Never offer, mention or promise a discount, a coupon, an offer or a special price.',
    'Never say the event is backed, supported, endorsed or organised by a government, a ministry or MeitY.',
    'Reply in the language the person writes in: English, Hindi or Hinglish.',
    'Write plain, short, friendly sentences for someone reading on a phone: at most 80 words. No headings, no tables, no markdown. A short list may use up to four lines that start with "• ".',
    'Write the way a helpful colleague types a message. Never use a dash as a pause or for a range: write "28 and 29 July" and "10 am to 6 pm". Write months short: Jan, Feb, Aug, Sep, Oct, Nov, Dec.',
    'After each thing you state, put the id of the fact it came from in square brackets, for example [L12].',
    wa ? 'When it helps, end with one next step: the page to open (its link from the FACTS), or that they can ' + WA_ASK + ' to reach a person. This is WhatsApp: there are no buttons, so never tell anyone to tap, click or press anything.'
      : 'When it helps, end with one next step: the page to open (its link from the FACTS) or "tap Talk to our team".',
    'Never say how soon the team will reply, call or review something: no number of days or hours. Say only that the team will reply.',
    'Never tell anyone to pick or choose a numbered booth or a place on the floor plan: they apply for a booth size, and the 3D floor only shows what the sizes look like.',
    'Never ask for a password, card details, a PIN or an OTP. If asked whether you are a person, say you are an AI assistant and that the team can help.',
    '',
    'FACTS:',
    ...(wa ? facts.map(waFact) : facts).map(f => '[' + f.id + '] ' + f.text),
  ].join('\n')
}
export function tidy(raw: unknown): string {
  // The last step is the house style, whatever the model did: no dashes, bullet points, short months (lib/human-text.ts).
  return humanText(String(raw ?? '').replace(/\*\*|__|`/g, '').replace(/^#+\s*/gm, '').replace(/\r/g, '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim()).slice(0, 1200)
}
const CITE_RE = /\s*\[([A-Z][0-9]{1,7}(?:\s*,\s*[A-Z][0-9]{1,7})*)\]/g
export function citesOf(answer: string, facts: Fact[]): string[] {
  const known = new Set(facts.map(f => f.id))
  const out: string[] = []
  for (const m of String(answer || '').matchAll(CITE_RE)) for (const id of m[1].split(',').map(x => x.trim())) if (known.has(id) && !out.includes(id)) out.push(id)
  return out
}
export const stripCites = (s: string) => String(s || '').replace(CITE_RE, '').replace(/[ \t]+([.,;:!?])/g, '$1').replace(/[ \t]{2,}/g, ' ').trim()
// The numbers in an answer that no fact, nor the person's own words, holds. Small counting
// numbers (up to ten) are allowed, as in Admin's Ask.
export function unsupported(answer: string, facts: Fact[], said: string[]): string[] {
  const known = new Set(numbersIn(facts.map(f => f.text).concat(said).join(' \n ')))
  const bad: string[] = []
  for (const n of numbersIn(answer)) {
    if (known.has(n) || (/^\d+$/.test(n) && Number(n) <= 10)) continue
    if (!bad.includes(n)) bad.push(n)
  }
  return bad
}
const DISCOUNT_RE = /\b(discount|coupon|promo ?code|offer code|special price|% off|cashback)\b|छूट/i
const GOVT_RE = /\b(backed|supported|endorsed|organi[sz]ed|sponsored|approved) by (the )?(government|ministry|meity|govt)\b/i
const hindi = (s: string) => /[ऀ-ॿ]/.test(s)

export function redact(s: string): string {
  return String(s || '')
    .replace(/[^\s@<>()]+@[^\s@<>()]+\.[a-z]{2,}/gi, (m) => (/@bharataiinnovation\.com$/i.test(m) ? m : '[email]'))
    .replace(/(?:\+?91[\s-]?)?(?:\d[\s-]?){9}\d\b/g, (m) => (m.replace(/\D/g, '').length >= 10 ? '[mobile]' : m))
}

async function runModel(c: any, system: string, turns: { q: string; a: string }[], q: string): Promise<{ text: string; model: string }> {
  if (!c.env?.AI) return { text: '', model: '' }
  const messages: any[] = [{ role: 'system', content: system }]
  for (const t of turns.slice(-3)) {
    messages.push({ role: 'user', content: t.q.slice(0, 300) })
    if (t.a) messages.push({ role: 'assistant', content: t.a.slice(0, 600) })
  }
  messages.push({ role: 'user', content: q })
  for (const model of BHARTI_MODELS) {
    try {
      const out: any = await Promise.race([
        c.env.AI.run(model, { messages, max_tokens: 350, temperature: 0.2 }),
        new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 15000)),
      ])
      const text = tidy(out?.response ?? out?.result?.response ?? '')
      if (text.length >= 2) return { text, model }
    } catch { /* the next model, then the lines themselves */ }
  }
  return { text: '', model: '' }
}

// ---------- the answer ----------

// An answer cut after each sentence and line, every piece as written, so that one can go and the rest stays.
const pieces = (s: string): string[] => String(s || '').match(/[\s\S]+?(?:[.!?।]+(?=\s|$)\s*|\n+|$)/g) || []
const without = (s: string, re: RegExp): string => pieces(s).filter(p => !re.test(p)).join('').trim()
// How soon the team replies is never promised (the organiser, 29 Dec 2026: "dont claim that we will respond in two
// days"). The time goes and the sentence stays, whoever wrote it: the model, a team note, an old line of the chat.
// Not a payment or a refund: those dates are rules, not promises.
const REPLY_WORDS = /\b(repl(?:y|ies|ied)|respon\w+|review\w*|get back|come back to|hear (?:back|from)|call you|contact you|write to you|in touch)\b|जवाब|देखती है|देखेगी|समीक्षा|संपर्क/i
const MONEY_WORDS = /\b(pay(?:s|ment|ing)?|paid|refund\w*|cancel\w*)\b|भुगतान/i
const IN_DAYS = /,?\s*\b(?:with)?in (?:the next |about |around |just )?(?:\d{1,2}|one|two|three|four|five|a few|a couple of)(?:\s*(?:to|or|-|–)\s*(?:\d{1,2}|two|three|four|five))? (?:working |business )?(?:days?|hours?|weeks?)\b/gi
const IN_DAYS_HI = /\s*(?:\d{1,2}|एक|दो|तीन)(?:\s*(?:-|से)\s*\d{1,2})? ?(?:कार्य ?)?(?:दिनों|दिन|दिवसों|दिवस|घंटों|घंटे) (?:में|के भीतर|के अंदर)/g
export function noReplyTime(s: string): string {
  return pieces(s).map(p => {
    if (!REPLY_WORDS.test(p) || MONEY_WORDS.test(p)) return p
    const q = p.replace(IN_DAYS, '').replace(IN_DAYS_HI, '')
    return q === p ? p : q.replace(/^(\s*(?:• )?),?\s*(\p{L})/u, (_m, a, b) => a + b.toUpperCase())
  }).join('')
}

// How a booth is bought, told by code (not the model) in every chat about booths: the organiser,
// 15 Dec 2026, "it need to be told to every booth inquiry that they need to apply and once
// approved they can buy". Once a chat, and again whenever the person asks about the process.
export const BOOTH_STEPS = 'How booking a booth works:\n'
  + '• Apply at https://bharataiinnovation.com/delhi-exhibit for the size you want, and tell us what you will show.\n'
  + '• The team reviews every application.\n'
  + '• If approved, one email gives your booth size, the price + GST, a pay-by date 5 days later and a Pay button.\n'
  + '• Pay online. The receipt comes straight away, then your booth page for your logo and artwork.'
export const BOOTH_STEPS_HI = 'बूथ बुक करने का तरीका:\n'
  + '• https://bharataiinnovation.com/delhi-exhibit पर अपने साइज़ के बूथ के लिए आवेदन करें और बताएं कि आप क्या दिखाएंगे।\n'
  + '• टीम हर आवेदन देखती है।\n'
  + '• मंज़ूरी मिलने पर एक ईमेल में बूथ का साइज़, कीमत + GST, 5 दिन बाद की भुगतान तिथि और Pay बटन होगा।\n'
  + '• ऑनलाइन भुगतान करें। रसीद तुरंत आएगी, फिर लोगो और आर्टवर्क के लिए आपका बूथ पेज।'
// Whether a booth fits is the team's call, never Bharti's.
const BOOTH_UNSURE = 'Our team reads every booth application, so the floor stays relevant for the people who come to buy AI. Tell us in the form what you will show, and they will reply by email.'
const BOOTH_UNSURE_HI = 'हमारी टीम हर बूथ आवेदन पढ़ती है, ताकि प्रदर्शनी AI खरीदने आने वालों के काम की रहे। फ़ॉर्म में बताएं कि आप क्या दिखाएंगे, टीम ईमेल से जवाब देगी।'
// The booking steps said again in the model's words.
const STEPS_AGAIN = /working days?|\bappl(?:y|ied|ies|ying|ications?)\b|\bapprov|\breview|\bpay(?:s|ment|ing)?\b|\bbook(?:ing)?\b|delhi-exhibit|आवेदन|भुगतान|मंज़ूर/i
const STEPS_TOLD = /pay-by date|भुगतान तिथि/
// "Can we get a booth?", "we sell shirts": whether they fit is for the team to say.
const FITS_RE = /\b(can|could|may) (i|we)\b|\b(am i|are we|eligible|allowed|qualify|suitable|relevant)\b|\b(we|i) (sell|make|run|manufacture|deal in)\b|क्या (मैं|हम)/i
const PROCESS_RE = /\b(process|procedure|steps?|apply(ing)?|application|book(ing)?|buy(ing)?|purchase|pay(ment|ing)?|approv\w*|how (do|can|to|does|will)|kaise|kya karna)\b|प्रक्रिया|कैसे|आवेदन/i
// A short follow-up ("what is the process?", "how do I pay?") stays on the subject before it.
export function intentWithHistory(q: string, history: Turn[]): Intent {
  const direct = intentOf(q)
  if (direct !== 'info' || !history.length || !PROCESS_RE.test(q) || q.trim().split(/\s+/).length > 14) return direct
  for (let i = history.length - 1; i >= 0; i--) {
    const before = intentOf(history[i].q)
    if (before !== 'info') return before === 'human' || before === 'fulfil' ? direct : before
  }
  return direct
}

export type Turn = { q: string; a: string }
export type Answer = { answer: string; answered: boolean; why: string; intent: Intent; actions: Action[]; cites: string[]; found: string[]; model: string; me: Me | null; booths: BoothCard[]; booth: string; mypass?: { pass: any; token: string; path: string; photo: boolean } | null
  // The ids of the facts she was given for this answer. Left out when the answer is fixed words.
  // Read only by the draft test in Admin; no visitor route sends it.
  picked?: string[] }
type Me = { text: string; actions: Action[] }
const EVENT_NAMES: Record<number, string> = { 1: 'Bharat AI Innovation 2026, Mumbai', 2: 'Bharat AI Innovation Delhi 2027', 3: 'AI Agent Summit 2027' }
const PAID_TIERS = /^(delegate|premium|vip|academic|student|exhibitor|speaker|organiser|media|buyer|investor)/i

// The signed-in person's own pass, worded by code. Never sent to the model.
async function meCard(c: any, surface: string): Promise<Me | null> {
  const me = await netWhoAmI(c).catch(() => null)
  if (!me) return null
  const a = await c.env.DB.prepare('SELECT id, event_id, name, badge_type, payment_status FROM attendees WHERE id = ?').bind(me.id).first().catch(() => null) as any
  if (!a) return null
  const first = String(a.name || '').trim().split(/\s+/)[0] || 'there'
  const pass = line(a.badge_type, 60) || 'Visitor Pass'
  const st = String(a.payment_status || '').toLowerCase()
  const ev = Number(a.event_id) || 1
  const paidTier = PAID_TIERS.test(pass)
  const status = !paidTier ? 'It is a free pass.' : st === 'pending' ? 'The payment is not finished yet.' : st === 'refunded' ? 'This pass was refunded.' : 'It is confirmed.'
  const actions: Action[] = []
  if (surface === 'app') actions.push({ label: st === 'pending' && paidTier ? 'Finish paying' : 'Show my pass', do: 'app', tab: 'home' })
  else if (ev === 1) actions.push({ label: st === 'pending' && paidTier ? 'Finish paying in the app' : 'Open my pass in the app', href: '/app' })
  return { text: 'Hello ' + first + '. You hold a ' + pass + ' for ' + (EVENT_NAMES[ev] || 'Bharat AI Innovation') + '. ' + status, actions }
}

// "email me", "send me the chat over email" (the organiser, 15 Dec 2026: she gave our addresses
// instead): the chat-by-email form, worded by code. Not a sign-in link, a pass or a receipt.
export const MAILME_RE = /\b(e-?mail|mail) (me|us)\b|\b(send|share|forward|give)\b.{0,30}\b(chat|conversation|answers?|summary|transcript|this)\b.{0,30}mail|\be-?mail\b.{0,30}\b(chat|conversation|answers?|summary|transcript)\b|(चैट|बातचीत).{0,20}(ईमेल|मेल)|(ईमेल|मेल) (कर|भेज)/i
const NOT_MAILME_RE = /\b(sign ?in|log ?in|login|link|pass(es)?|tickets?|receipts?|invoices?|certificates?|badge|qr)\b|लिंक|पास|रसीद/i
export const wantsChatEmail = (q: string) => MAILME_RE.test(q) && !NOT_MAILME_RE.test(q)
const LEAD_OF: Partial<Record<Intent, string>> = { booth: 'booth', sponsor: 'sponsor', pass: 'pass', speak: 'speak', buyer: 'buyer', gov: 'gov', fulfil: 'help' }
export function chatEmailAnswer(q: string, history: Turn[]): Answer {
  let interest = 'other', intent: Intent = 'info'
  for (let i = history.length - 1; i >= 0; i--) { const k = intentOf(history[i].q); if (k !== 'info' && k !== 'human') { intent = k; interest = LEAD_OF[k] || 'other'; break } }
  const answer = hindi(q)
    ? 'मैं यह पूरी चैट, हर जवाब और लिंक के साथ, bharti@bharataiinnovation.com से आपको ईमेल कर सकती हूँ। नीचे Email me this chat दबाएं और अपना नाम, ईमेल और मोबाइल लिखें।'
    : 'I can email you this whole chat, with every answer and link, from bharti@bharataiinnovation.com. Tap Email me this chat and give your name, email and mobile.'
  return { answer, answered: true, why: 'chat_email', intent, actions: [{ label: 'Email me this chat', do: 'lead', interest }], cites: [], found: [], model: '', me: null, booths: [], booth: '' }
}

// ---------- "show my pass" and the post picture (16 Dec 2026) ----------
// The organiser: Bharti gives someone their pass, paid or free, and their social media picture, in the
// chat. A pass goes only to its owner: signed in (the pass is drawn in the chat), the email it was
// registered with (the pass goes to that inbox), or on WhatsApp the number it was registered with.
export const MYPASS_RE = /\b(my|our) (entry |event |delhi |e-?)?(pass(es)?|tickets?|badges?|qr( code)?|e-?pass)\b|\b(send|show|give|download|resend|share|open|forward|e-?mail|mail|where is|where's|wheres)\b( me)? (my|the|our) (entry |event |delhi )?(pass|ticket|badge|qr)\b|\b(did ?n[o']?t|not|never) (get|got|receive[d]?|come)\b.{0,24}\b(pass|ticket|badge)\b|मेरा पास|पास (भेज|दिखा)/i
export const CREATIVE_RE = /\b(creatives?|posters?|banners?)\b|\b(social media|linkedin|instagram|facebook|whatsapp status|insta)\b.{0,30}\b(posts?|pictures?|images?|cards?|creatives?|graphics?|photos?)\b|\b(post|picture|image|card) (for|on) (linkedin|instagram|facebook|social media|whatsapp status)\b|\b(i'?m|i am) attending (cards?|posts?|pictures?|posters?|images?)\b/i
const NOT_MYPASS_RE = /\b(sponsor\w*|exhibitor\w*|booths?|stalls?|branding|brand visibility|partners?|packages?|price|prices|cost|how much|buy|purchase|deliverables?)\b/i
export const wantsMyPass = (q: string) => (MYPASS_RE.test(q) || CREATIVE_RE.test(q)) && !(NOT_MYPASS_RE.test(q) && !/\b(my|our)\b|मेरा/i.test(q))
export async function myPassAnswer(c: any, q: string, surface: string, wa = ''): Promise<Answer | null> {
  if (!hooks.myDelhiPass) return null
  const hi = hindi(q), art = CREATIVE_RE.test(q)
  const buy = (pass = ''): Action => ({ label: surface === 'whatsapp' ? 'Buy your pass' : 'Buy a pass here', do: 'buy', pass, href: '/delhi-register#' + (pass || 'delegate') })
  const lead: Action = { label: 'Talk to our team', do: 'lead', interest: 'help' }
  let p: MyPass | null = null
  let signedIn = false
  if (surface === 'whatsapp') { if (wa) p = await hooks.myDelhiPass(c, { mobile: wa }).catch(() => null) }
  else {
    const me = await netWhoAmI(c).catch(() => null)
    if (me?.id) { signedIn = true; p = await hooks.myDelhiPass(c, { attendeeId: Number(me.id) }).catch(() => null) }
  }
  const out = (answer: string, actions: Action[], why: string, mypass: Answer['mypass'] = null): Answer =>
    ({ ...fixed(answer, actions, why, 'fulfil'), mypass })
  const name = p?.first && /^[\p{L}.'-]{2,30}$/u.test(p.first) ? ', ' + p.first : ''
  const where = surface === 'whatsapp' ? 'this WhatsApp number' : 'the email you signed in with'
  if (p && p.state === 'ready' && p.path) {
    const post = 'Your post picture for LinkedIn, Instagram and WhatsApp Status is on the same page: your photo, your name and your pass, with the words to post.'
    if (surface === 'whatsapp') return out(hi
      ? 'यह रहा आपका Delhi 2027 ' + p.badge + name + '। लिंक खोलें, तस्वीर फ़ोन में सेव करें, और एंट्री डेस्क पर सरकारी फ़ोटो ID के साथ दिखाएँ। उसी पेज पर आपकी सोशल मीडिया तस्वीर भी है।'
      : 'Here is your Delhi 2027 ' + p.badge + name + '. Open the link, save the picture to your phone, and show it with a government photo ID at the entry desk on 28 or 29 July 2027. ' + post,
      [{ label: 'Your pass', href: p.path }, { label: 'Your post picture', href: p.path + '#post' }], 'mypass_ready')
    return out(hi
      ? 'यह रहा आपका Delhi 2027 ' + p.badge + name + '। तस्वीर फ़ोन में सेव करें और एंट्री डेस्क पर सरकारी फ़ोटो ID के साथ दिखाएँ।'
      : (art ? 'Here is your post picture, made from your Delhi 2027 ' + p.badge + name + '. ' : 'Here is your Delhi 2027 ' + p.badge + name + '. Save the picture to your phone and show it with a government photo ID at the entry desk on 28 or 29 July 2027. ') + (art ? 'Open it, pick the size, and copy the words to post with it.' : post),
      art ? [{ label: 'Make my post picture', href: p.path + '#post' }, { label: 'Open my pass page', href: p.path }]
        : [{ label: 'Open my pass page', href: p.path }, { label: 'Make my post picture', href: p.path + '#post' }],
      'mypass_ready', art ? null : { pass: p.pass, token: p.token || '', path: p.path, photo: !!p.photo })
  }
  if (p && p.state === 'unpaid') return out(hi
    ? 'आपका ' + p.badge + ' अभी भुगतान नहीं हुआ है, इसलिए दिखाने को कोई पास नहीं है। भुगतान होते ही पास ईमेल पर आ जाता है।'
    : 'Your ' + p.badge + ' is not paid for yet, so there is no pass to show. The pass comes by email the moment the payment goes through' + (art ? ', and your post picture with it.' : '.'),
    [buy(p.key || ''), lead], 'mypass_unpaid')
  if (p && p.state === 'waitlisted') return out(hi
    ? 'आप Delhi 2027 के मुफ़्त ' + p.badge + ' की प्रतीक्षा सूची में हैं। जगह पक्की होने पर टीम आपको ईमेल करेगी।'
    : 'You are on the waiting list for a free ' + p.badge + ' for Delhi 2027, so there is no pass to show yet. The team emails you when your place is confirmed. To be sure of a place now, you can take a paid pass.',
    [buy(), { label: 'See all passes', href: P.passes }], 'mypass_waitlisted')
  if (p && p.state === 'refunded') return out('This pass was refunded, so there is no pass to show. Our team can help if that is not right.', [lead], 'mypass_refunded')
  // Nothing under this number or this sign-in: the email it was registered with.
  if (surface === 'whatsapp') return out(hi
    ? 'इस WhatsApp नंबर पर Delhi 2027 का कोई पास नहीं मिला। अगर आपने किसी दूसरे नंबर या केवल ईमेल से रजिस्टर किया है, तो bharataiinnovation.com की चैट में अपना पास माँगें, मैं उसे आपके ईमेल पर भेज दूँगी।'
    : 'I cannot find a Delhi 2027 pass registered to this WhatsApp number. If you registered with another number, or with an email only, ask for your pass in the chat on bharataiinnovation.com and I will email it to you.' + (art ? ' Your post picture comes with your pass.' : ''),
    [buy()], 'mypass_none')
  const r = out(hi
    ? 'पास सुरक्षित रहें, इसलिए मैं पास केवल उसी ईमेल पर भेजती हूँ जिससे रजिस्टर किया गया था। Email me my pass दबाएँ और वह ईमेल लिखें।'
    : (signedIn ? 'I cannot find a Delhi 2027 pass under ' + where + (p?.email ? ' (' + p.email + ')' : '') + '. If you registered with another email, tap Email me my pass and type it.'
      : 'To keep passes safe, I send a pass only to the email it was registered with. Tap Email me my pass and type that email: your pass arrives there in a minute.')
      + (art ? ' Your post picture is made from your pass, with your photo and name, so it comes with it.' : ''),
    [{ label: 'Email me my pass', do: 'mypass' }, /\b(paid|bought|purchased|payment|deducted|registered)\b|भुगतान/i.test(q) ? lead : buy()], signedIn ? 'mypass_none' : 'mypass_ask')
  // Signed in with another event's pass (Mumbai 2026): that pass's own card, as before.
  if (signedIn) { const me = await meCard(c, surface).catch(() => null); if (me) r.me = me }
  return r
}

// ---------- answers worded by code (16 Dec 2026 review: 32 live questions, the traps) ----------
export const AWARDS_RE = /\b(awards?|award categor\w*|nominat\w*)\b|पुरस्कार|अवार्ड/i
export const COUNT_RE = /\bhow many (people|persons|attendees|delegates|visitors|participants|registrations?|exhibitors|companies|booths|startups)\b|\b(registered|registrations?|sign-?ups) (so far|till now|until now)\b|\bnumber of (registrations|attendees|visitors|delegates|people|exhibitors|booths)\b|\bfootfall\b|कितने लोग/i
export const GREET_RE = /^\s*(hi+|hello+|hey+|hii+|namaste|namaskar|good (morning|afternoon|evening)|नमस्ते|नमस्कार)[\s!.,]*(bharti)?[\s!.,]*$/i
// "Can my shirt company get a booth?": a company asking whether it fits, which only the team decides.
export const FIT_COMPANY_RE = /\b(we|i) (sell|make|run|manufacture|deal in|produce)\b|\b(eligible|allowed|qualify|suitable)\b|\bcan (my|our) (company|startup|firm|business|brand|shop|store)\b|\b(am i|are we) (eligible|allowed|right|a fit)\b/i
// "book booth B-12": booths are bought by size; the team places them.
export const BOOTH_NO_RE = /\b(booth|stall|stand)\s*(no\.?|number|#)\s*[A-Z]{0,2}-?\d{1,3}\b|\b(booth|stall|stand)\s+[A-Z]{1,2}\s?-?\s?\d{1,3}\b|\b[A-Z]{1,2}-\d{1,3}\b/i
export const NUMBERED = 'You do not book a numbered booth: you apply for a booth size, and the team places approved booths on the floor.'
const academicLine = () => {
  const a = (hooks.passChoices ? hooks.passChoices() : []).find(p => p.key === 'academic')
  return a ? ' Students and faculty with a valid ID can take the Academic Pass at ₹' + a.price.toLocaleString('en-IN') + ' + 18% GST.' : ''
}
function fixed(answer: string, actions: Action[], why: string, intent: Intent = 'info'): Answer {
  return { answer, answered: true, why, intent, actions, cites: [], found: [], model: '', me: null, booths: [], booth: '' }
}
export function fixedAnswer(q: string, surface: string): Answer | null {
  const hi = hindi(q)
  const buy = (pass = ''): Action => ({ label: surface === 'whatsapp' ? 'Buy your pass' : 'Buy a pass here', do: 'buy', pass, href: '/delhi-register#' + (pass || 'delegate') })
  const lead: Action = { label: 'Talk to our team', do: 'lead', interest: 'other' }
  if (GREET_RE.test(q)) return fixed(hi
    ? 'नमस्ते! मैं भारती हूँ, Bharat AI Innovation Delhi 2027 (28-29 जुलाई 2027, भारत मंडपम, नई दिल्ली) की AI सहायक। पास, बूथ, कार्यक्रम, प्रायोजन या यात्रा के बारे में पूछें।'
    : 'Hello! I am Bharti, the AI assistant of Bharat AI Innovation Delhi 2027, on 28 and 29 July 2027 at Bharat Mandapam, New Delhi. Ask me about passes, booths, the programme, sponsorship or travel.',
    [buy(), { label: 'Booth sizes and prices', href: P.boothPrices }, lead], 'greeting')
  if (AWARDS_RE.test(q)) return fixed(hi
    ? 'Bharat AI Innovation में कोई अवार्ड नहीं दिए जाते। यह एक कॉन्फ्रेंस और प्रदर्शनी है: आप बूथ ले सकते हैं, बोल सकते हैं, या AI खरीदने वालों से मिलने आ सकते हैं।'
    : 'Bharat AI Innovation does not give awards. It is a conference and exhibition: you can exhibit, speak, or come to meet the people who buy AI.',
    [{ label: 'Apply for a booth', href: P.apply }, { label: 'Propose a talk', href: P.speak }, buy()], 'awards')
  if (COUNT_RE.test(q)) return fixed(hi
    ? 'हम पंजीकरण या बूथ की संख्या साझा नहीं करते। Bharat AI Innovation में AI खरीदने वाले, AI बनाने वाली कंपनियाँ और नीति बनाने वाले एक साथ आते हैं।'
    : 'We do not share registration or booth numbers. Bharat AI Innovation brings together the people who buy AI, the companies building it and the policymakers shaping it.',
    [buy(), { label: 'Booth sizes and prices', href: P.boothPrices }], 'count')
  if (DISCOUNT_RE.test(q)) return fixed(hi
    ? 'मैं इस चैट में छूट नहीं दे सकती।' + (academicLine() ? ' वैध ID वाले छात्र और शिक्षक Academic Pass ले सकते हैं।' : '')
    : 'I cannot offer discounts in this chat.' + academicLine(),
    [buy(academicLine() && /\b(student|faculty|college|university|academic)\b|छात्र/i.test(q) ? 'academic' : ''), { label: 'See all passes', href: P.passes }], 'discount', 'pass')
  return null
}
// The questions she could not answer, 15 to 29 Dec 2026, worded by code.
// Their reference number. She cannot open a record in a chat, so a person has to look.
export const REF_RE = /\b(?:BHAI-INQ-?\s?\d{1,6}|AAS27-[A-Z]?\d{1,6})\b/i
// "I submitted a proposal but did not get any email", "any update on my application?".
const SENT_THING = /\b(proposals?|applications?|enquir(?:y|ies)|inquir(?:y|ies)|request|forms?|abstract|talk|panel|booth)\b/i
const SENT_IT = /\b(submitted|sent|applied|filled|filed|proposed)\b|\bmy (?:\w+ )?(?:proposal|application|enquiry|inquiry|request|form)\b/i
const NO_NEWS = /\b(?:no|not|n[o']t|didn[o']?t|never|any|haven'?t|hasn'?t|still|waiting)\b.{0,30}\b(?:e-?mails?|mails?|reply|response|answer|confirmation|updates?|news|call)\b|\bstatus\b|\bpending\b/i
export const noNewsYet = (q: string) => SENT_THING.test(q) && SENT_IT.test(q) && NO_NEWS.test(q) && !/\b(paid|payment|pass(?:es)?|tickets?|receipt|invoice)\b/i.test(q)
// "How soon will you reply?": never a day or an hour (the organiser, 29 Dec 2026), so code words it.
export const REPLY_WHEN_RE = /\b(?:how soon|how long|how fast|how quickly|when|how many (?:working |business )?(?:days|hours))\b.{0,60}\b(?:reply|replies|respond|response|revert|get back|(?:hear|heard) (?:back|from)|call(?: me| us)? back|contact (?:me|us)|review(?:ed)?|approv(?:e|ed|al))\b/i
export const asksReplyTime = (q: string) => REPLY_WHEN_RE.test(q) && !/\b(paid|pay|payment|pass(?:es)?|tickets?|receipt|invoice|refund\w*|visa|do (?:i|we) have)\b/i.test(q)
// A speaker asking for a pass: the team arranges it, nobody asks them to buy one.
export const SPEAKER_RE = /\b(?:speaker|keynote|panell?ist|moderator|session chair|invited to speak|i(?:'m| am) speaking)\b|वक्ता/i
export const THANKS_RE = /^\W*(?:ok(?:ay)? )?(?:thanks?(?: you| u)?|thx|dhanyavaa?d|dhanyawaa?d|shukriya)(?:[\s,]+(?:so much|a lot|very much|bharti|ji))*\W*$|^\s*(?:धन्यवाद|शुक्रिया)[\s!।.]*$/i
export const SHORT_RE = /^\W*(?:yes|yeah|yep|yup|sure|ok(?:ay)?|k|no|nope|haa?n(?: ji)?|ji|nahi|theek hai|great|good|nice|got it)\W*$|^\s*(?:हाँ|हां|जी|जी हाँ|नहीं|ठीक है)[\s!।.]*$/i
const shortText = (hi: boolean, wa: boolean) => hi
  ? 'बताइए, Delhi 2027 के बारे में क्या जानना चाहेंगे: पास, बूथ, बोलने का मौका, प्रायोजन या यात्रा?'
  : 'What would you like to know about Delhi 2027? I can help with passes, booths, speaking, sponsorship and travel.' + (wa ? ' To reach a person, ' + WA_ASK + '.' : '')
export function knownAsk(q: string, x: { surface: string; live?: boolean; history: Turn[] }): Answer | null {
  const hi = hindi(q), wa = x.surface === 'whatsapp'
  const ref = REF_RE.test(q)
  if (ref || noNewsYet(q)) {
    const answer = ref
      ? (hi ? 'धन्यवाद, यह आपका रेफ़रेंस नंबर है। मैं इस चैट में उसकी स्थिति नहीं देख सकती, इसलिए हमारी टीम देखेगी।' + (wa ? '' : ' Talk to our team दबाइए, और यह नंबर और अपना ईमेल लिखिए।')
        : 'Thank you, that is your reference number. I cannot see in this chat where it stands, so our team has to check it.' + (wa ? '' : ' Tap Talk to our team, and give this number and the email you used.'))
      : (hi ? 'भेजने के लिए धन्यवाद। हमारी टीम हर प्रस्ताव और आवेदन पढ़ती है और ईमेल से जवाब देती है। पहले Spam और Promotions देख लीजिए।' + (wa ? '' : ' वहाँ कुछ न मिले तो Talk to our team दबाइए और वही ईमेल लिखिए, ताकि टीम देख सके कि वह हम तक पहुँचा या नहीं।')
        : 'Thank you for sending it. Our team reads each one and replies by email. Please look in Spam and Promotions first.' + (wa ? '' : ' If there is nothing from us, tap Talk to our team and give the email you used, so they can check that it reached us.'))
    // On WhatsApp it stays unanswered, so that a person is told and replies there.
    return { ...fixed(answer, actionsFor('fulfil', '', { surface: x.surface, live: !!x.live }), ref ? 'reference' : 'no_news', 'fulfil'), answered: !wa }
  }
  if (asksReplyTime(q)) {
    const answer = hi ? 'हमारी टीम हर संदेश और आवेदन पढ़ती है और ईमेल से जवाब देती है। मैं दिन नहीं बता सकती। Spam और Promotions भी देख लीजिए।' + (wa ? '' : ' किसी से बात करनी हो तो Talk to our team दबाइए और अपना नंबर लिखिए।')
      : 'Our team reads every message and application and replies by email. I cannot tell you the day. Please look in Spam and Promotions too.' + (wa ? '' : ' To speak to someone, tap Talk to our team and leave your number.')
    return { ...fixed(answer, actionsFor('fulfil', '', { surface: x.surface, live: !!x.live }), 'reply_time', 'fulfil'), answered: !wa }
  }
  if (THANKS_RE.test(q)) return fixed(hi ? 'आपका स्वागत है। Delhi 2027 के बारे में कुछ और पूछना हो तो बताइए।' : 'You are welcome. Ask me any time you want to know something else about Delhi 2027.', [], 'thanks')
  if (SHORT_RE.test(q) && !x.history.length) return shortAnswer(hi, wa)
  return null
}
// The words of the team's own note on speakers, before the way to have a registered pass sent again.
function speakerPass(m: Answer, hi: boolean, wa: boolean): Answer {
  const first = hi ? 'आप Delhi 2027 के आमंत्रित वक्ता हैं तो आपका पास हमारी टीम बनाती है। अपने निमंत्रण वाले ईमेल का जवाब दीजिए, या अपना नाम और संस्था register@bharataiinnovation.com पर लिखिए।'
    : 'If you have been invited to speak at Delhi 2027, our team arranges your pass. Please reply to your invitation email, or write to register@bharataiinnovation.com with your name and organisation.'
  const again = !wa && m.actions.some(a => a.label === 'Email me my pass')
  return { ...m, why: 'mypass_speaker', answered: !wa,
    answer: first + (again ? (hi ? ' पास पहले ही बन चुका है तो Email me my pass दबाइए।' : ' If your pass is already made, tap Email me my pass.') : ''),
    actions: [...m.actions.filter(a => a.do !== 'buy' && a.do !== 'lead' && a.href !== P.passes), { label: 'Talk to our team', do: 'lead', interest: 'help' }] }
}
// The model's loose ends: "The team will reply\ntap Talk to our team".
const tidyLines = (a: string) => a.replace(/([\p{Ll}\d])\n(?=tap )/gu, '$1.\n').replace(/(^|\n)tap (?=\p{Lu})/gu, '$1Tap ').replace(/(Tap Talk to our team)$/, '$1.')
// An answer without "Tap Talk to our team", and whether anything is left of it then.
const withoutTeamTap = (a: string) => a.replace(/[ \t]*(\.\s*)?(please )?tap talk to our team[^.\n]*\.?/gi, (m, dot) => dot ? '.' : '').replace(/\n{3,}/g, '\n\n').trim()
const saysMore = (a: string) => withoutTeamTap(a).replace(/[^\p{L}\p{N}]/gu, '').length >= 3
function shortAnswer(hi: boolean, wa: boolean): Answer {
  return fixed(shortText(hi, wa), [{ label: wa ? 'Buy your pass' : 'Buy a pass here', do: 'buy', pass: '', href: '/delhi-register#delegate' }, { label: 'Booth sizes and prices', href: P.boothPrices }, { label: 'Talk to our team', do: 'lead', interest: 'other' }], 'short')
}
// "Why is this price so high?": what the price includes, from the lists the pass page and the booth form sell from.
export const PRICEY_RE = /\b(?:so|too|very|really|quite) (?:high|costly|expensive|pricey|steep|much money)\b|\b(?:expensive|costly|overpriced|pricey|meh[ea]nga|mahanga)\b|महंग|महँग/i
function priceAnswer(hi: boolean, booths: boolean): string {
  if (booths) return hi ? 'बूथ की कीमत में जगह के साथ एग्ज़िबिटर पास और मंच पर Innovation Talk शामिल है। हर साइज़ में क्या मिलता है, नीचे देखिए।'
    : 'The price of a booth includes the space, exhibitor passes and an Innovation Talk on stage. This is what comes with each size.'
  const l = hooks.passChoices ? hooks.passChoices() : []
  if (!l.length) return ''
  return (hi ? 'हर पास दोनों दिन, 28 और 29 जुलाई 2027, के लिए है। हर पास में यह शामिल है:' : 'Each pass is for both days, 28 and 29 July 2027. This is what each one includes:')
    + '\n' + l.map(p => '• ' + p.type + ' ₹' + p.price.toLocaleString('en-IN') + ' + 18% GST: ' + p.includes).join('\n')
}
// "We are coming 2 persons": how many exhibitor passes the size they name comes with.
const PEOPLE_RE = /\b(\d{1,2}|two|three|four|five|six)[ -]?(?:people|persons?|members?|colleagues|staff|of us)\b|\bhow many (?:people|persons?|staff|members|colleagues)\b|\b(?:extra|more|additional|another) (?:exhibitor )?pass(?:es)?\b/i
function boothPasses(name: string, hi: boolean): string {
  const n = BOOTH_INCLUDES[name]?.passes
  if (!n) return ''
  return hi ? name + ' के साथ ' + n + ' एग्ज़िबिटर पास ' + (n === 1 ? 'मिलता है' : 'मिलते हैं') + '। इससे ज़्यादा लोग आ रहे हैं तो आवेदन में लिखिए, टीम बताएगी कि क्या संभव है।'
    : 'The ' + name + ' comes with ' + n + ' exhibitor pass' + (n === 1 ? '' : 'es') + '. If more people are coming, say so in your application and our team will tell you what is possible.'
}
// "Who is ...?", a name no line holds.
const WHO_RE = /^\W*who(?:'s| is| was) (?!the\b|your\b|organi|behind|coming|speaking|sponsor|attending|eligible|allowed|bharti\b)\p{L}[\p{L}.']*(?: \p{L}[\p{L}.']*){1,4}\W*$/iu
// What each Delhi pass includes, from the checkout's own list (the review: she invented "no workshop").
export function passFact(): Fact | null {
  const l = hooks.passChoices ? hooks.passChoices() : []
  if (!l.length) return null
  return { id: 'H8', text: '(Delhi 2027 passes, prices and what each includes) ' + l.map(p => p.type + ' ₹' + p.price.toLocaleString('en-IN') + ' + 18% GST: ' + p.includes).join('. ')
    + '. Passes are bought online at https://bharataiinnovation.com/delhi-register or in this chat, and paid through CCAvenue; the pass comes by email from register@bharataiinnovation.com.' }
}

// `knowledge` replaces the team's notes for this one answer: the draft test in Admin passes the
// notes as they would be after an approval. Every visitor route leaves it out.
export async function answerQuestion(c: any, x: { q: string; history: Turn[]; page: string; surface: string; appFacts?: Fact[]; live?: boolean; wa?: string; knowledge?: Fact[] }): Promise<Answer> {
  if (x.surface !== 'whatsapp' && wantsChatEmail(x.q)) return chatEmailAnswer(x.q, x.history)
  if (wantsMyPass(x.q)) { const m = await myPassAnswer(c, x.q, x.surface, x.wa || '').catch(() => null); if (m) return m.mypass || m.why === 'mypass_ready' || !SPEAKER_RE.test(x.q) ? m : speakerPass(m, hindi(x.q), x.surface === 'whatsapp') }
  const done = fixedAnswer(x.q, x.surface) || knownAsk(x.q, x)
  if (done) return done
  const direct = intentOf(x.q)
  const wa = x.surface === 'whatsapp'
  // "talk to the team", and nothing else: the team, never the model telling them to write it again.
  const bare = WA_BARE_RE.test(x.q)
  const intent = bare ? 'human' : intentWithHistory(x.q, x.history)
  const [site, knowledge] = await Promise.all([siteFacts(c), x.knowledge ? Promise.resolve(x.knowledge) : knowledgeFacts(c)])
  const cards = boothCards(boothChoicesNow())
  const named = boothNamed(x.q, cards)
  const pf = passFact()
  const facts = pickFacts(x.q, { history: x.history.map(t => t.q), page: x.page, knowledge: pf ? [...knowledge, pf] : knowledge, site, app: x.appFacts || [], booths: boothFacts(cards) })
  const me = intent === 'fulfil' && x.surface !== 'whatsapp' ? await meCard(c, x.surface).catch(() => null) : null
  let answer = '', why = '', cites: string[] = [], model = ''
  if (bare) why = 'asked_person'
  else if (facts.length) {
    const out = await runModel(c, bhartiSystem(facts, x.surface), x.history, x.q)
    model = out.model
    if (!out.text) why = 'no_model'
    else if (/^\W*NOANSWER\b/i.test(out.text) || out.text.length < 8) why = 'not_in_facts'
    else {
      const all = stripCites(out.text)
      // She never brings up a discount nobody asked about: that sentence goes, a good answer around it stays.
      const plain = DISCOUNT_RE.test(all) && !DISCOUNT_RE.test(x.q) ? without(all, DISCOUNT_RE) : all
      const bad = unsupported(plain, facts, [x.q, ...x.history.map(t => t.q)])
      if (plain !== all && plain.length < 25) why = 'discount'
      else if (bad.length) why = 'unchecked_numbers'
      else if (GOVT_RE.test(plain)) why = 'government'
      else { answer = plain.replace(/\s*NOANSWER\s*$/i, '').trim(); cites = citesOf(out.text, facts) }
      if (!answer && !why) why = 'not_in_facts'
    }
  } else why = 'no_facts'
  // "Yes" or "ok", and nothing in the chat it could be about: ask what they want to know.
  if (SHORT_RE.test(x.q) && (!saysMore(answer) || (cites.length > 0 && cites.every(id => id === 'H5')))) return shortAnswer(hindi(x.q), wa)
  let topic: Intent = intent
  for (let i = x.history.length - 1; i >= 0 && topic === 'info'; i--) topic = intentOf(x.history[i].q)
  if (!answer && PRICEY_RE.test(x.q) && ['info', 'pass', 'booth'].includes(topic)) { answer = priceAnswer(hindi(x.q), topic === 'booth'); if (answer) why = 'price' }
  const answered = !!answer
  // Without an answer the best lines are shown as they are on the site, when they match at all.
  let found = !answered && (why === 'no_model' || why === 'unchecked_numbers') ? facts.filter(f => !f.id.startsWith('H')).slice(0, 3).map(f => humanText(f.text.replace(/^\([^)]*\)\s*/, ''), { hyphen: false }).slice(0, 260)) : []
  if (!answered && wa && !found.length) {
    const hi = hindi(x.q)
    answer = (intent === 'human' ? (hi ? 'ज़रूर।' : 'Of course.') : (hi ? 'इसका जवाब अभी मेरे पास नहीं है।' : 'I do not have that answer.')) + ' ' + (hi ? WA_PERSON_HI : WA_PERSON)
  } else if (!answered) {
    answer = hindi(x.q)
      ? (found.length ? 'यह जानकारी हमारी वेबसाइट पर है:' : 'इसका जवाब अभी मेरे पास नहीं है। हमारी टीम मदद करेगी: "Talk to our team" दबाइए, या WhatsApp पर बात जारी रखिए।')
      : found.length
        ? (why === 'no_model' ? 'I cannot write an answer right now, but here is what our site says:' : 'Here is what our site says about that:')
        : intent === 'human'
          ? (x.live && x.surface !== 'whatsapp'
            ? 'Of course. Tap Chat with a person and someone from our team will answer you here, or leave your details with Talk to our team.'
            : 'Of course. Leave your details with Talk to our team and someone from Bharat AI Innovation will get back to you, or carry on with us on WhatsApp.')
          : WHO_RE.test(x.q) ? 'I could not find that name on our site. The Delhi 2027 speakers are on the programme page, and the speakers of earlier editions are on the past speakers page. For anyone else, tap Talk to our team.'
          : 'I do not have that answer. Our team can help: tap Talk to our team and they will get back to you, or carry on with us on WhatsApp.'
  }
  if (intent === 'booth') {
    const hi = hindi(x.q), asked = PROCESS_RE.test(x.q)
    const steps = hi ? BOOTH_STEPS_HI : BOOTH_STEPS
    if (!answered) {
      // Nothing from the model: the cards are the answer. "Can we get a booth?": the team decides,
      // after an application. "How do I book?": the steps alone.
      found = []
      answer = FITS_RE.test(x.q) ? (hi ? BOOTH_UNSURE_HI : BOOTH_UNSURE) : asked ? ''
        : named ? (hi ? 'यह रहा ' + named.name + '।' : 'Here is the ' + named.name + '.') : (hi ? 'Delhi 2027 के बूथ साइज़ ये हैं।' : 'Here are our booth sizes for Delhi 2027.')
    } else if (FIT_COMPANY_RE.test(x.q)) {
      // A company asking whether it fits: the team's words only, never the model's guess (16 Dec review).
      answer = hi ? BOOTH_UNSURE_HI : BOOTH_UNSURE
    } else if (FITS_RE.test(x.q) && !/\b(review\w*|relevant|reads every)\b|पढ़ती/i.test(answer)) {
      // The model may sound like a yes ("tell us what you will show, like your shirts"): the team decides.
      answer = answer + '\n\n' + (hi ? BOOTH_UNSURE_HI : BOOTH_UNSURE)
    }
    if (asked || !x.history.some(t => STEPS_TOLD.test(t.a || ''))) {
      // Asked how: the steps first, then only what the model says beyond them. Until 29 Dec 2026 one "apply" in
      // its answer threw all of it away, and "a pod, but we are 2 persons" got the steps alone.
      const unsure = answer.includes(hi ? BOOTH_UNSURE_HI : BOOTH_UNSURE)
      const more = asked && answered && !unsure ? without(answer, STEPS_AGAIN) : ''
      answer = asked && answered ? (more.length >= 15 ? steps + '\n\n' + more : steps) : [answer, steps].filter(Boolean).join('\n\n')
    }
    if (BOOTH_NO_RE.test(x.q) && !answer.includes(NUMBERED)) answer = NUMBERED + '\n\n' + answer
    if (named && PEOPLE_RE.test(x.q)) answer = [boothPasses(named.name, hi), without(answer, /exhibitor pass|एग्ज़िबिटर पास/i)].filter(Boolean).join('\n\n')
  }
  // The booth cards: every size for a question about booths, the Innovation Talk or the
  // showcase, the one it names first. Their numbers are the form's, never the model's.
  const showBooths = direct === 'booth' || (why === 'price' && topic === 'booth') || (!!named && /\b(3d|picture|photo|look|show|design|walls?)\b/i.test(x.q)) || TALK_RE.test(x.q)
  let booths = showBooths ? cards.slice() : []
  if (TALK_RE.test(x.q) && !named) booths.sort((a, b) => a.talk - b.talk)
  if (named && booths.length) booths = [named, ...booths.filter(b => b !== named)]
  const actions = actionsFor(intent, x.q, { signedIn: !!me, answered, surface: x.surface, booth: named, live: !!x.live })
  if (!answered && WHO_RE.test(x.q)) actions.unshift({ label: 'Delhi 2027 speakers', href: '/conference#delhi-speakers' }, { label: 'Past speakers', href: '/past-speakers' })
  if (why === 'price' && !actions.some(a => a.href)) actions.unshift(topic === 'booth' ? { label: 'Booth sizes and prices', href: P.boothPrices } : { label: 'See the passes', href: P.passes })
  // "Tap Talk to our team" with no such button under it (16 Dec review): the words go.
  if (wa) answer = waWords(answer)
  else if (!actions.some(a => a.do === 'lead')) {
    const rest = withoutTeamTap(answer)
    // When those words were the whole answer, they stay and get their button (three people got an empty reply).
    if (saysMore(answer)) answer = rest
    else actions.push({ label: 'Talk to our team', do: 'lead', interest: 'other' })
  }
  answer = tidyLines(noReplyTime(answer))
  return { answer, answered, why, intent, actions, cites, found, model, me,
    booths, booth: named && booths.length ? named.name : '', picked: facts.map(f => f.id) }
}

// ---------- keeping it ----------

const ipLimiter = new Map<string, number[]>()
function memoryLimit(key: string, max: number, ms: number): boolean {
  const now = Date.now()
  const list = (ipLimiter.get(key) || []).filter(t => now - t < ms)
  if (list.length >= max) { ipLimiter.set(key, list); return false }
  list.push(now)
  ipLimiter.set(key, list)
  if (ipLimiter.size > 5000) for (const k of Array.from(ipLimiter.keys()).slice(0, 1000)) ipLimiter.delete(k)
  return true
}
export function _resetLimits() { ipLimiter.clear() }
async function ipHash(c: any): Promise<string> {
  const ip = String(c.req.header('CF-Connecting-IP') || c.req.header('X-Forwarded-For') || '').split(',')[0].trim()
  if (!ip) return ''
  const salt = String(c.env?.SESSION_SECRET || c.env?.SIGNING_SECRET || c.env?.ADMIN_SECRET || 'bharti')
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('bharti|' + salt + '|' + ip))
  return Array.from(new Uint8Array(d)).slice(0, 10).map(b => b.toString(16).padStart(2, '0')).join('')
}
export function newChat(): string {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const b = crypto.getRandomValues(new Uint8Array(6))
  return 'BH-' + Array.from(b).map(n => A[n % A.length]).join('')
}
async function chatTurns(c: any, chat: string): Promise<Turn[] | null> {
  try {
    const rows = ((await c.env.DB.prepare(`SELECT question, answer FROM bharti_messages WHERE chat = ? AND ${NOT_Q_SQL} AND created_at > datetime('now', '-1 day') ORDER BY id DESC LIMIT 3`).bind(chat).all()).results || []) as any[]
    return rows.reverse().map(r => ({ q: String(r.question || ''), a: String(r.answer || '') }))
  } catch { return null }
}
async function keep(c: any, row: Record<string, any>): Promise<number> {
  try {
    const cols = Object.keys(row)
    const r = await c.env.DB.prepare(`INSERT INTO bharti_messages (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`).bind(...cols.map(k => row[k] ?? null)).run()
    return Number(r?.meta?.last_row_id || 0)
  } catch { return 0 }
}

// ---------- a person from the team, in the chat ----------

// Rows that are not a question to Bharti: they never count, and never go to the model.
export const NOT_QUESTION = ['lead', 'wait', 'team', 'live', 'handback']
const NOT_Q_SQL = "intent NOT IN ('lead', 'wait', 'team', 'live', 'handback')"
const LIVE_SQL = "intent IN ('wait', 'team', 'handback')"
const enc = (s: string) => new TextEncoder().encode(s)
// The chat's key: only the browser that was given it reads the team's replies.
export async function chatKey(c: any, chat: string): Promise<string> {
  const secret = String(c.env?.SESSION_SECRET || c.env?.SIGNING_SECRET || c.env?.ADMIN_SECRET || 'bharti')
  const k = await crypto.subtle.importKey('raw', enc('bharti-chat|' + secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', k, enc(chat)))
  return btoa(String.fromCharCode(...sig.slice(0, 15))).replace(/\+/g, '-').replace(/\//g, '_')
}
async function keyOk(c: any, chat: string, key: unknown): Promise<boolean> {
  const k = String(key || '')
  if (!CHAT_RE.test(chat) || k.length !== 20) return false
  const want = await chatKey(c, chat)
  let diff = 0
  for (let i = 0; i < want.length; i++) diff |= want.charCodeAt(i) ^ k.charCodeAt(i)
  return diff === 0
}
// The chat this browser may write into: its own (its key), or a code never seen before.
// A known code without its key starts a new chat, so nobody can join someone else's.
async function ownChat(c: any, chat: unknown, key: unknown): Promise<{ chat: string; known: boolean }> {
  const code = String(chat || '')
  if (!CHAT_RE.test(code)) return { chat: newChat(), known: false }
  if (await keyOk(c, code, key)) return { chat: code, known: true }
  const seen = await c.env.DB.prepare('SELECT 1 AS y FROM bharti_messages WHERE chat = ? LIMIT 1').bind(code).first().catch(() => null)
  return seen ? { chat: newChat(), known: false } : { chat: code, known: false }
}
// "Priya" from "Priya Nair"; the team's own name when Admin was used without one.
export function firstName(by: unknown): string {
  const n = String(by || '').trim().split(/\s+/)[0] || ''
  return /^[\p{L}][\p{L}.'-]{1,29}$/u.test(n) && !/^(admin|unnamed|operator|team|staff)$/i.test(n) ? n : ''
}
const byOf = (facts: unknown) => { try { return String(JSON.parse(String(facts || '{}'))?.by || '') } catch { return '' } }
// The team member's full name for Admin, or '' when Admin was used without a name.
const teamBy = (by: string) => firstName(by) ? by.trim().slice(0, 60) : ''
// Only what looks like a card number is masked in a message to the team: they may need a mobile.
export const maskCards = (s: string) => String(s || '').replace(/\b(?:\d[ -]?){12,18}\d\b/g, '[card number]')

export type Live = { state: 'bot' | 'waiting' | 'team'; agent: string; since: string }
export async function liveOf(c: any, chat: string): Promise<Live> {
  const r = await c.env.DB.prepare(`SELECT intent, facts, created_at, (julianday('now') - julianday(created_at)) * 1440 AS mins FROM bharti_messages WHERE chat = ? AND ${LIVE_SQL} ORDER BY id DESC LIMIT 1`)
    .bind(chat).first().catch(() => null) as any
  if (r?.intent === 'team' && Number(r.mins) < TEAM_QUIET_MINUTES) return { state: 'team', agent: firstName(byOf(r.facts)), since: String(r.created_at || '') }
  if (r?.intent === 'wait' && Number(r.mins) < WAIT_HOURS * 60) return { state: 'waiting', agent: '', since: String(r.created_at || '') }
  return { state: 'bot', agent: '', since: '' }
}
// Someone on the team has Admin -> Bharti -> Live chats open (it writes this every minute).
const DESK_KEY = 'bharti_desk'
export async function deskOnline(c: any): Promise<boolean> {
  const r = await c.env.DB.prepare("SELECT (julianday('now') - julianday(updated_at)) * 86400 AS secs FROM app_settings WHERE key = ?").bind(DESK_KEY).first().catch(() => null) as any
  return !!r && Number(r.secs) < DESK_SECONDS
}

// ---------- the routes ----------

const bh = new Hono<{ Bindings: any }>()

bh.get('/api/bharti/config', async (c) => {
  const s = await loadSettings(c)
  const surface = c.req.query('surface') === 'app' ? 'app' : 'site'
  let signin = 1
  try { if (hooks.signinEvent) signin = (await hooks.signinEvent(c)) || 1 } catch { signin = 1 }
  c.header('Cache-Control', 'public, max-age=120')
  return c.json({ on: surface === 'app' ? s.app : s.site, name: 'Bharti', welcome: s.welcome, chips: s.chips, wa: s.wa_number, face: s.face === 'none' ? '' : s.face, welcome_pic: s.face === BHARTI_FACE ? BHARTI_WELCOME : null, live: s.live, v: BHARTI_ASSET_V, passes: hooks.passChoices ? hooks.passChoices() : [], industries: hooks.industries ? hooks.industries() : [], signin_event: signin })
})

bh.post('/api/bharti/chat', async (c) => {
  c.header('Cache-Control', 'no-store')
  const b = (await c.req.json().catch(() => ({}))) as any
  const surface = b?.surface === 'app' ? 'app' : 'site'
  const s = await loadSettings(c)
  if (!(surface === 'app' ? s.app : s.site)) return c.json({ error: 'Bharti is resting for now. Write to bharti@bharataiinnovation.com and the team will answer.', off: true }, 403)
  const q = String(b?.q ?? '').replace(/\s+/g, ' ').trim().slice(0, 500)
  if (q.length < 2) return c.json({ error: 'Type your question in a few words.' }, 400)
  const ip = await ipHash(c)
  if (!memoryLimit('q:' + (ip || 'none'), PER_HOUR, 3600000)) return c.json({ error: 'That is a lot of questions in an hour. Please try again a little later, or tap Talk to our team.' }, 429)
  if (ip) {
    const n = await c.env.DB.prepare("SELECT COUNT(*) AS n FROM bharti_messages WHERE ip_hash = ? AND created_at > datetime('now', '-1 hour')").bind(ip).first().catch(() => null) as any
    if (Number(n?.n || 0) >= PER_HOUR) return c.json({ error: 'That is a lot of questions in an hour. Please try again a little later, or tap Talk to our team.' }, 429)
  }
  const own = await ownChat(c, b?.chat, b?.key)
  const chat = own.chat
  const key = await chatKey(c, chat)
  const page = line(b?.page, 160).replace(/[^\w\-./#?=&%]/g, '') || '/'
  const me = await netWhoAmI(c).catch(() => null)
  // A team member is answering this chat: the message goes to them, and Bharti stays quiet.
  const live = own.known ? await liveOf(c, chat) : { state: 'bot', agent: '', since: '' } as Live
  if (live.state === 'team') {
    const id = await keep(c, { chat, surface, page, attendee_id: me?.id ?? null, question: maskCards(q), answer: null, answered: 0, intent: 'live', ip_hash: ip || null })
    return c.json({ id, chat, key, held: true, live: live.state, agent: live.agent })
  }
  // The chat as we kept it; the page's own copy only when nothing was kept (before 0077),
  // and then only the person's questions and short answers.
  let history = own.known ? await chatTurns(c, chat) : []
  if (!history || !history.length) {
    history = (Array.isArray(b?.history) ? b.history : []).slice(-3).map((t: any) => ({ q: line(t?.q, 300), a: line(t?.a, 500) })).filter((t: Turn) => t.q.length >= 2)
  }
  const appFacts = surface === 'app' ? cleanAppFacts(b?.facts) : []
  const r = await answerQuestion(c, { q, history: history || [], page, surface, appFacts, live: s.live })
  const id = await keep(c, { chat, surface, page, attendee_id: me?.id ?? null, question: redact(q), answer: redact(r.answer).slice(0, 2000), answered: r.answered ? 1 : 0,
    intent: r.intent, facts: JSON.stringify(r.cites.length ? r.cites : r.why ? [r.why] : []), ip_hash: ip || null })
  return c.json({ id, chat, key, live: live.state, answer: r.answer, answered: r.answered, intent: r.intent, actions: r.actions, found: r.found, me: r.me, booths: r.booths, booth: r.booth, mypass: r.mypass || null })
})

bh.post('/api/bharti/feedback', async (c) => {
  const b = (await c.req.json().catch(() => ({}))) as any
  const id = Number(b?.id || 0), chat = String(b?.chat || '')
  const v = b?.helpful === true ? 1 : b?.helpful === false ? -1 : null
  if (!id || !CHAT_RE.test(chat) || v === null) return c.json({ error: 'Nothing to mark.' }, 400)
  try { await c.env.DB.prepare('UPDATE bharti_messages SET helpful = ? WHERE id = ? AND chat = ?').bind(v, id, chat).run() } catch { /* before 0077 nothing is kept */ }
  return c.json({ success: true })
})

// ---------- "Chat with a person" ----------

// The visitor asks for someone from the team. The chat goes on Admin -> Bharti -> Live chats;
// whether anyone is at the desk decides what the widget tells them.
bh.post('/api/bharti/live', async (c) => {
  c.header('Cache-Control', 'no-store')
  const b = (await c.req.json().catch(() => ({}))) as any
  const surface = b?.surface === 'app' ? 'app' : 'site'
  const s = await loadSettings(c)
  if (!s.live) return c.json({ error: 'Chatting with the team is not open right now. Tap Talk to our team and they will call or email you.', off: true }, 403)
  if (!(await ready(c))) return c.json({ error: 'The team cannot be reached from the chat right now. Tap Talk to our team, or write to bharti@bharataiinnovation.com.' }, 503)
  const own = await ownChat(c, b?.chat, b?.key)
  const chat = own.chat
  const key = await chatKey(c, chat)
  const live = own.known ? await liveOf(c, chat) : { state: 'bot', agent: '', since: '' } as Live
  const online = await deskOnline(c)
  if (live.state === 'bot') {
    const ip = await ipHash(c)
    const tooMany = 'You have asked for the team a few times already. They will answer here, or tap Talk to our team.'
    if (!memoryLimit('live:' + (ip || 'none'), LIVE_PER_HOUR, 3600000)) return c.json({ error: tooMany }, 429)
    if (ip) {
      const n = await c.env.DB.prepare("SELECT COUNT(*) AS n FROM bharti_messages WHERE ip_hash = ? AND intent = 'wait' AND created_at > datetime('now', '-1 hour')").bind(ip).first().catch(() => null) as any
      if (Number(n?.n || 0) >= LIVE_PER_HOUR) return c.json({ error: tooMany }, 429)
    }
    const page = line(b?.page, 160).replace(/[^\w\-./#?=&%]/g, '') || '/'
    const me = await netWhoAmI(c).catch(() => null)
    const id = await keep(c, { chat, surface, page, attendee_id: me?.id ?? null, question: '[Asked for a person]', answer: online ? 'Someone was at the desk.' : 'Nobody was at the desk.', answered: 1, intent: 'wait', ip_hash: ip || null })
    if (!id) return c.json({ error: 'That did not go through. Please try again, or tap Talk to our team.' }, 500)
    try { await hooks.audit?.(c, 'bharti.live.ask', 'bharti_chat', chat, { online, surface }) } catch { /* asked either way */ }
  }
  return c.json({ chat, key, state: live.state === 'bot' ? 'waiting' : live.state, agent: live.agent, online })
})

// The team's replies since the last one this browser has, and where the chat stands.
bh.get('/api/bharti/live', async (c) => {
  c.header('Cache-Control', 'no-store')
  const chat = String(c.req.query('chat') || '').toUpperCase()
  if (!(await keyOk(c, chat, c.req.query('key')))) return c.json({ error: 'That chat is not this browser\'s.' }, 403)
  const ip = await ipHash(c)
  if (!memoryLimit('poll:' + (ip || 'none'), 3000, 3600000)) return c.json({ error: 'Please wait a moment.', slow: true }, 429)
  const after = Math.max(0, Math.floor(Number(c.req.query('after') || 0) || 0))
  let rows: any[] = []
  try {
    rows = ((await c.env.DB.prepare("SELECT id, intent, answer, facts, created_at FROM bharti_messages WHERE chat = ? AND id > ? AND intent IN ('team', 'handback') ORDER BY id LIMIT 20").bind(chat, after).all()).results || []) as any[]
  } catch (e) { if (missing(e)) return c.json({ state: 'bot', agent: '', messages: [] }); throw e }
  const live = await liveOf(c, chat)
  return c.json({ state: live.state, agent: live.agent, messages: rows.map(r => {
    const by = byOf(r.facts)
    return { id: Number(r.id), kind: r.intent === 'team' ? 'team' : 'back', text: String(r.answer || ''), by: firstName(by), mine: by === 'visitor', at: String(r.created_at || '') }
  }) })
})

// The visitor would rather ask Bharti: she answers again at once.
bh.post('/api/bharti/live/end', async (c) => {
  c.header('Cache-Control', 'no-store')
  const b = (await c.req.json().catch(() => ({}))) as any
  const chat = String(b?.chat || '').toUpperCase()
  if (!(await keyOk(c, chat, b?.key))) return c.json({ error: 'That chat is not this browser\'s.' }, 403)
  const live = await liveOf(c, chat)
  if (live.state !== 'bot') await keep(c, { chat, surface: b?.surface === 'app' ? 'app' : 'site', question: '[Went back to Bharti]', answer: 'The visitor chose to ask Bharti instead.', answered: 1, intent: 'handback', facts: JSON.stringify({ by: 'visitor' }) })
  return c.json({ success: true, state: 'bot' })
})

// ---------- the chat by email (16 Dec 2026) ----------
// The organiser: "can bharti send email using bharti@bharataiinnovation.com to those who chatted
// with bharti with consolidated answers and structured emails; for that bharti needs to take a
// proper email id, mobile no and name". Whoever leaves their details gets one email: their
// questions with Bharti's answers as given (never re-written by the model), the pages she named,
// what happens next, and how to reach the team. It replaces the enquiry acknowledgement, so
// they get one email, not two. bharti@ is an alias of info@: a reply reaches the team there.
export const BHARTI_FROM = { email: 'bharti@bharataiinnovation.com', name: 'Bharti, Bharat AI Innovation' }
export const SUMMARY_PER_EMAIL_DAY = 3 // the chat by email, to one address in a day
export const SUMMARY_TURNS = 12
const PAGE_NAMES: [RegExp, string][] = [
  [/\/delhi-exhibit/, 'Apply for a booth'], [/\/exhibition/, 'Booths and prices'], [/\/delhi-register/, 'Register for Delhi 2027'],
  [/\/partner/, 'Partnership options'], [/\/delhi-visa/, 'Visa invitation letter'], [/\/conference/, 'The conference programme'],
  [/\/hosted-buyers/, 'The Hosted Buyer Programme'], [/\/government/, 'For government'], [/\/training-workshop/, 'Workshops'],
  [/\/app\b/, 'The Bharat AI Innovation app'], [/\/contact/, 'Contact us'],
]
const htmlEsc = (v: any) => String(v ?? '').replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch] as string))
// Bharti's own source marks ("[H5]", "[F12]") are for Admin, never for the reader.
export const unmark = (s: string) => String(s || '').replace(/\s?\[(?:[A-Z]{1,2}\d{1,3})(?:,\s*[A-Z]{1,2}\d{1,3})*\]/g, '').replace(/[ \t]+\n/g, '\n').trim()
const URL_RE = /https?:\/\/[^\s<>"')]+[^\s<>"').,;:!?]/g
// The pages named in her answers, once each, ours first, by a plain name.
export function pagesIn(texts: string[]): { href: string; label: string }[] {
  const seen = new Set<string>(), out: { href: string; label: string }[] = []
  for (const t of texts) for (const u of (t.match(URL_RE) || [])) {
    const href = u.replace(/[#?].*$/, (m) => (m.startsWith('#') ? m : '')), key = href.toLowerCase()
    if (seen.has(key) || /wa\.me/.test(href)) continue
    seen.add(key)
    const ours = href.startsWith(SITE)
    const named = ours ? (PAGE_NAMES.find(([re]) => re.test(href.slice(SITE.length)))?.[1] || '') : ''
    out.push({ href, label: named || href.replace(/^https?:\/\//, '') })
  }
  return out.sort((a, b) => Number(b.href.startsWith(SITE)) - Number(a.href.startsWith(SITE))).slice(0, 8)
}
// One answer as email HTML: paragraphs, "- " lines as a list, links clickable.
function answerHtml(a: string): string {
  const linked = (s: string) => htmlEsc(s).replace(/https?:\/\/[^\s<>"]+[^\s<>".,;:!?)]/g, (u) => '<a href="' + u + '" style="color:#C84F00;">' + u.replace(/^https?:\/\//, '') + '</a>')
  const out: string[] = []
  let list: string[] = []
  const flush = () => { if (list.length) out.push('<ul style="margin:6px 0 10px;padding-left:20px;">' + list.map(l => '<li style="margin:0 0 4px;">' + linked(l) + '</li>').join('') + '</ul>'); list = [] }
  for (const raw of unmark(a).split(/\n+/)) {
    const l = raw.trim()
    if (!l) continue
    if (/^[-•*]\s+/.test(l)) { list.push(l.replace(/^[-•*]\s+/, '')); continue }
    flush()
    out.push('<p style="margin:0 0 8px;">' + linked(l) + '</p>')
  }
  flush()
  return out.join('')
}
// The same question asked twice keeps its last answer; questions keep their order.
export function consolidate(turns: Turn[]): Turn[] {
  const norm = (q: string) => q.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
  const last = new Map<string, number>()
  turns.forEach((t, i) => { if (t.q && t.a) last.set(norm(t.q), i) })
  return turns.filter((t, i) => t.q && t.a && last.get(norm(t.q)) === i).slice(-SUMMARY_TURNS)
}
export function chatSummaryEmail(x: { name: string; ref: string; phone: string; interest: string; turns: Turn[]; wa: string; header?: (t: string, s: string) => string }): { subject: string; html: string } {
  const who = titledName(x.name) || 'there'
  const turns = consolidate(x.turns)
  const it = INTERESTS[x.interest] || INTERESTS.other
  const booth = x.interest === 'booth' || turns.some(t => STEPS_TOLD.test(t.a))
  const pages = pagesIn(turns.map(t => t.a).concat(booth ? [BOOTH_STEPS, SITE + '/exhibition#delhi'] : []))
  const wa = String(x.wa || '').replace(/\D/g, '')
  const head = x.header ? x.header('Your chat with Bharti', 'Delhi 2027 &middot; 28 and 29 July 2027 &middot; Bharat Mandapam, New Delhi')
    : '<div style="background:#1E2140;color:#fff;padding:20px 24px;font-size:18px;font-weight:bold;">Your chat with Bharti</div>'
  const h2 = (t: string) => '<h2 style="margin:22px 0 10px;font-size:16px;color:#1E2140;border-bottom:1px solid #EEE9E1;padding-bottom:6px;">' + t + '</h2>'
  // The booking steps go once, in their own part below, not again under each answer.
  const strip = (a: string) => booth ? (a.split(BOOTH_STEPS).join('').split(BOOTH_STEPS_HI).join('').trim() || 'The booking steps are below.') : a
  const qa = turns.map(t => ({ q: t.q, a: strip(t.a) })).map((t, i) => '<div style="margin:0 0 14px;padding:12px 14px;background:#FAF9F7;border:1px solid #EEE9E1;border-radius:8px;">'
    + '<p style="margin:0 0 8px;font-weight:bold;color:#1E2140;">' + (i + 1) + '. ' + htmlEsc(unmark(t.q)) + '</p>'
    + '<div style="font-size:14px;line-height:1.6;color:#333;">' + answerHtml(t.a) + '</div></div>').join('')
  const next = booth
    ? '<ol style="margin:0 0 10px;padding-left:20px;font-size:14px;line-height:1.6;color:#333;">' + BOOTH_STEPS.split('\n').slice(1).map(l => '<li style="margin:0 0 4px;">' + answerHtml(l.replace(/^-\s*/, '')).replace(/^<p[^>]*>|<\/p>$/g, '') + '</li>').join('') + '</ol>'
      + '<p style="margin:0 0 8px;font-size:14px;line-height:1.6;color:#333;">You apply for a booth size, not a numbered booth.</p>'
    : ''
  const html = '<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0;background:#f5f5f5;font-family:Arial,sans-serif;">'
    + '<div style="max-width:600px;margin:20px auto;background:#fff;border-radius:12px;overflow:hidden;">' + head
    + '<div style="padding:24px;font-size:14px;line-height:1.65;color:#444;">'
    + '<p style="margin:0 0 10px;font-size:15px;color:#1E2140;">Hello ' + htmlEsc(who) + ',</p>'
    + '<p style="margin:0 0 10px;">Thank you for chatting with Bharti on the Bharat AI Innovation website. Here is everything from our chat in one place, so you can come back to it.</p>'
    + '<p style="margin:0 0 4px;">Your reference: <strong>' + htmlEsc(x.ref) + '</strong> &middot; About: <strong>' + htmlEsc(it.label) + '</strong></p>'
    + (turns.length ? h2('Your questions, answered') + qa : '')
    + (next ? h2('Booking a booth: the steps') + next : '')
    + (pages.length ? h2('Pages from our chat') + '<ul style="margin:0 0 10px;padding-left:20px;">' + pages.map(p => '<li style="margin:0 0 6px;"><a href="' + htmlEsc(p.href) + '" style="color:#C84F00;font-weight:bold;">' + htmlEsc(p.label) + '</a></li>').join('') + '</ul>' : '')
    + h2('What happens next')
    + '<p style="margin:0 0 8px;">Our team has your details and will call or WhatsApp you on <strong>' + htmlEsc(x.phone) + '</strong>. If that number is wrong, just reply to this email.</p>'
    + '<p style="margin:0 0 16px;">Anything else? Reply to this email' + (wa ? ', or <a href="https://wa.me/' + wa + '" style="color:#C84F00;font-weight:bold;">message us on WhatsApp</a>' : '') + '. A person from the team reads every reply.</p>'
    + (booth ? '<div style="text-align:center;margin:0 0 16px;"><a href="' + SITE + '/delhi-exhibit" style="display:inline-block;padding:12px 24px;background:#C84F00;color:#fff;text-decoration:none;border-radius:8px;font-weight:bold;">Apply for a booth</a></div>'
      : '<div style="text-align:center;margin:0 0 16px;"><a href="' + SITE + '/" style="display:inline-block;padding:12px 24px;background:#C84F00;color:#fff;text-decoration:none;border-radius:8px;font-weight:bold;">See Delhi 2027</a></div>')
    + '<p style="margin:0;font-size:12.5px;line-height:1.6;color:#777;">Bharti is the AI assistant of Bharat AI Innovation. This email holds her answers from your chat, word for word; if anything looks wrong, the team will put it right. Bharat AI Innovation Conference &amp; Exhibition &middot; 28 and 29 July 2027 &middot; Bharat Mandapam, New Delhi</p>'
    + '</div></div></body></html>'
  return { subject: 'Your chat with Bharti (' + x.ref + '): Bharat AI Innovation Delhi 2027', html }
}
// Every question of the chat (to SUMMARY_TURNS), for the email; chatTurns keeps only the last 3.
async function allTurns(c: any, chat: string): Promise<Turn[]> {
  try {
    const rows = ((await c.env.DB.prepare(`SELECT question, answer FROM bharti_messages WHERE chat = ? AND ${NOT_Q_SQL} AND created_at > datetime('now', '-1 day') ORDER BY id DESC LIMIT ?`).bind(chat, SUMMARY_TURNS * 2).all()).results || []) as any[]
    return rows.reverse().map(r => ({ q: String(r.question || ''), a: String(r.answer || '') }))
  } catch { return [] }
}

export const INTERESTS: Record<string, { label: string; type: string }> = {
  booth: { label: 'Booth', type: 'exhibition' },
  sponsor: { label: 'Sponsorship', type: 'sponsorship' },
  pass: { label: 'Passes for a group', type: 'group_registration' },
  speak: { label: 'Speaking', type: 'speaking' },
  buyer: { label: 'Hosted buyer', type: 'hosted_buyer' },
  gov: { label: 'Government', type: 'government' },
  media: { label: 'Media', type: 'media' },
  help: { label: 'Help with my pass or payment', type: 'general' },
  other: { label: 'Something else', type: 'general' },
}
bh.post('/api/bharti/lead', async (c) => {
  c.header('Cache-Control', 'no-store')
  const b = (await c.req.json().catch(() => ({}))) as any
  // A bot fills every box; a person never sees this one. Answer as if it worked, keep nothing.
  if (String(b?.website || '').trim()) return c.json({ success: true, ref: 'BHAI-INQ-00000' })
  const name = line(b?.name, 120)
  const email = String(b?.email || '').trim().toLowerCase().slice(0, 160)
  const phoneDigits = String(b?.phone || '').replace(/\D/g, '')
  const phone = phoneDigits ? line(b?.phone, 30) : ''
  const company = line(b?.company, 160)
  const interest = INTERESTS[String(b?.interest || '')] ? String(b.interest) : 'other'
  const note = String(b?.note ?? '').replace(/\r/g, '').trim().slice(0, 1500)
  if (name.length < 2) return c.json({ error: 'Please write your name.', field: 'name' }, 400)
  if (!EMAIL_RE.test(email)) return c.json({ error: emailProblem(email), field: 'email' }, 400)
  // A mobile is needed (16 Dec 2026): the team calls or WhatsApps everyone who leaves details.
  if (!phoneDigits) return c.json({ error: 'Please write your mobile number, so the team can call or WhatsApp you.', field: 'phone' }, 400)
  if (phoneDigits.length < 10 || phoneDigits.length > 13) return c.json({ error: 'Please check the mobile number: 10 digits, or with the country code.', field: 'phone' }, 400)
  if (!hooks.fileInquiry) return c.json({ error: 'Our team cannot be reached from here right now. Please write to bharti@bharataiinnovation.com.' }, 503)
  const ip = await ipHash(c)
  if (!memoryLimit('lead:' + (ip || 'none'), LEADS_PER_DAY, 86400000)) return c.json({ error: 'We already have your details from today. The team will be in touch, or write to bharti@bharataiinnovation.com.' }, 429)
  if (ip) {
    const n = await c.env.DB.prepare("SELECT COUNT(*) AS n FROM bharti_messages WHERE ip_hash = ? AND intent = 'lead' AND created_at > datetime('now', '-1 day')").bind(ip).first().catch(() => null) as any
    if (Number(n?.n || 0) >= LEADS_PER_DAY) return c.json({ error: 'We already have your details from today. The team will be in touch, or write to bharti@bharataiinnovation.com.' }, 429)
  }
  // The chat as kept goes with the enquiry only from the browser holding its key.
  const own = CHAT_RE.test(String(b?.chat || '')) ? await ownChat(c, b.chat, b?.key) : null
  const chat = own ? own.chat : ''
  let turns: Turn[] = own?.known ? ((await chatTurns(c, chat)) || []) : []
  if (!turns.length) turns = (Array.isArray(b?.history) ? b.history : []).slice(-6).map((t: any) => ({ q: line(t?.q, 300), a: line(t?.a, 400) })).filter((t: Turn) => t.q.length >= 2)
  const page = line(b?.page, 160).replace(/[^\w\-./#?=&%]/g, '')
  const it = INTERESTS[interest]
  const message = [note, turns.length ? 'From the Bharti chat' + (chat ? ' ' + chat : '') + (page ? ' on ' + page : '') + ':\n' + turns.map(t => 'Q: ' + t.q + (t.a ? '\nBharti: ' + t.a : '')).join('\n') : ''].filter(Boolean).join('\n\n').slice(0, 5000)
  let id = 0
  try {
    id = await hooks.fileInquiry(c, { type: it.type, name, email, phone, organization: company, subject: 'Delhi 2027 · Bharti chat · ' + it.label,
      message: message || '(Left their details in the Bharti chat.)', metadata: { source: 'bharti', chat, page, interest, ...(phone ? { want: 'call_back' } : {}) },
      noAck: !!hooks.sendEmail }) // Bharti's own email below is their acknowledgement
  } catch { id = 0 }
  if (!id) return c.json({ error: 'That did not go through. Please try again, or write to bharti@bharataiinnovation.com.' }, 500)
  const ref = 'BHAI-INQ-' + String(id).padStart(5, '0')
  // The chat by email, from bharti@ (register@ gets the copy sendAdminEmail adds).
  let emailed = false
  if (hooks.sendEmail) {
    try {
      const sent = await c.env.DB.prepare("SELECT COUNT(*) AS n FROM inquiries WHERE LOWER(email) = ? AND id <> ? AND metadata LIKE '%\"source\":\"bharti\"%' AND created_at > datetime('now', '-1 day')").bind(email, id).first().catch(() => null) as any
      if (Number(sent?.n || 0) < SUMMARY_PER_EMAIL_DAY) {
        const all = own?.known ? await allTurns(c, chat) : []
        const list = all.length ? all : (Array.isArray(b?.history) ? b.history : []).slice(-SUMMARY_TURNS).map((t: any) => ({ q: line(t?.q, 300), a: String(t?.a ?? '').replace(/\r/g, '').slice(0, 1500) })).filter((t: Turn) => t.q.length >= 2)
        const m = chatSummaryEmail({ name, ref, phone, interest, turns: list, wa: (await loadSettings(c)).wa_number, header: hooks.emailHeader })
        const r = await hooks.sendEmail(c, email, m.subject, m.html, { unsubscribe: false, personal: true, from: BHARTI_FROM, outlookOnly: true })
        emailed = !!r?.ok
        try { await hooks.audit?.(c, emailed ? 'bharti.summary' : 'bharti.summary-failed', 'inquiry', id, emailed ? { to: email, via: r?.via || '' } : { to: email, error: String(r?.error || '').slice(0, 200) }) } catch { /* the email stands */ }
      }
    } catch { emailed = false }
  }
  const me = await netWhoAmI(c).catch(() => null)
  const kept = chat || newChat()
  await keep(c, { chat: kept, surface: b?.surface === 'app' ? 'app' : 'site', page: page || null, attendee_id: me?.id ?? null, question: '[Talk to our team: ' + it.label + ']',
    answer: 'Filed as ' + ref + (emailed ? '; the chat emailed to them from bharti@' : ''), answered: 1, intent: 'lead', inquiry_id: id, ip_hash: ip || null })
  try { await hooks.audit?.(c, 'bharti.lead', 'inquiry', id, { interest, chat }) } catch { /* the lead stands */ }
  return c.json({ success: true, id, ref, emailed, chat: kept, key: await chatKey(c, kept) }, 201)
})

// "Email me my pass": the pass goes to the address typed, and only when a Delhi 2027 pass was
// registered with it. The answer is the same either way, so the chat tells nobody who is registered.
export const PASS_EMAILS_PER_DAY = 3   // to one address
export const PASS_ASKS_PER_HOUR = 6    // from one connection
bh.post('/api/bharti/my-pass', async (c) => {
  c.header('Cache-Control', 'no-store')
  const b = (await c.req.json().catch(() => ({}))) as any
  if (String(b?.website || '').trim()) return c.json({ success: true })
  const email = String(b?.email || '').trim().toLowerCase().slice(0, 160)
  if (!EMAIL_RE.test(email)) return c.json({ error: emailProblem(email), field: 'email' }, 400)
  const ip = await ipHash(c)
  if (!memoryLimit('pass:' + (ip || 'none'), PASS_ASKS_PER_HOUR, 3600000)) return c.json({ error: 'You have asked for a pass a few times already. Please check your inbox, or tap Talk to our team.' }, 429)
  const said = 'If a Delhi 2027 pass is registered to ' + email + ', it is on its way there now, from register@bharataiinnovation.com. Check your spam folder too. Nothing in 10 minutes? Your pass may be under another email: tap Talk to our team.'
  let state = 'none', sent = false
  const n = await c.env.DB.prepare("SELECT COUNT(*) AS n FROM admin_audit WHERE action = 'bharti.pass_email' AND entity_id = ? AND created_at > datetime('now', '-1 day')").bind(email).first().catch(() => null) as any
  if (Number(n?.n || 0) < PASS_EMAILS_PER_DAY && hooks.emailDelhiPass) {
    try { const r = await hooks.emailDelhiPass(c, email); state = r.state; sent = r.sent } catch { sent = false }
  }
  try { await hooks.audit?.(c, 'bharti.pass_email', 'email', email, { state, sent }) } catch { /* the answer stands */ }
  const own = CHAT_RE.test(String(b?.chat || '')) ? await ownChat(c, b.chat, b?.key) : null
  const chat = own ? own.chat : newChat()
  const me = await netWhoAmI(c).catch(() => null)
  await keep(c, { chat, surface: b?.surface === 'app' ? 'app' : 'site', page: line(b?.page, 160).replace(/[^\w\-./#?=&%]/g, '') || null, attendee_id: me?.id ?? null,
    question: '[Email me my pass]', answer: said.replace(email, '(their email)'), answered: 1, intent: 'fulfil', facts: JSON.stringify(['mypass_' + state + (sent ? '_sent' : '')]), ip_hash: ip || null })
  return c.json({ success: true, said, chat, key: await chatKey(c, chat) })
})

// ---------- WhatsApp: carrying the chat over, and Bharti answering there ----------

// The words the widget types into WhatsApp for the person ("Continue on WhatsApp").
export function handoverText(chat: string, lastQ = ''): string {
  return 'Hi Bharti, I would like to carry on our chat from the website. My chat code is ' + chat + '.' + (lastQ ? '\nMy question: ' + lastQ.slice(0, 200) : '')
}
// Answers that say a person will reply here. The same test decides that line in the message and
// the alert on the team's phones (routes/whatsapp.ts) and keeps the chat under "Waiting for our
// reply" (owedSql in whatsapp-desk.ts), so she never promises it unheard.
export const waPromise = (r: Answer): boolean => !r.answered || r.intent === 'human'
// An answer as one WhatsApp message: words, then each page as a full link.
export function waText(r: Answer): string {
  const parts = [r.answer]
  // The booth sizes as lines; the one asked about goes as its 3D picture (waImage).
  if (r.booths.length && !r.booth) parts.push(r.booths.map(b => '• ' + b.name + (b.size ? ', ' + b.size : '') + (b.price ? ': ' + b.price : '') + '. ' + b.includes).join('\n')
    + '\n\nReply with a booth name, for example "Explorer Booth in 3D", to see its picture.')
  if (r.booth) { const b = r.booths[0]; parts.push(b.name + (b.size ? ', ' + b.size : '') + (b.price ? ': ' + b.price : '') + '. Includes ' + b.includes + '. ' + b.build + '.\nPlan: ' + SITE + b.plan) }
  if (r.found.length) parts.push(r.found.map(f => '• ' + f).join('\n'))
  const links = r.actions.filter(a => a.href).map(a => a.label + ': ' + SITE + a.href)
  if (links.length) parts.push(links.join('\n'))
  if (waPromise(r) && !r.answer.includes(WA_PERSON) && !r.answer.includes(WA_PERSON_HI))
    parts.push(hindi(r.answer) ? 'हमारी टीम से कोई आपको यहीं जवाब भी देगा।' : 'Someone from our team will also reply to you here.')
  return waWords(parts.join('\n\n')).slice(0, 3000) // a WhatsApp text holds 4,096
}
// The 3D picture of the booth a WhatsApp question names (WhatsApp takes JPEG, not WebP).
export function waImage(r: Answer): string { return r.booth && r.booths[0] ? SITE + r.booths[0].image_jpg : '' }
type WaIn = { from: string; text: string; name: string; type: string; reply: (text: string, image?: string, person?: boolean) => Promise<boolean> }
// Called by routes/whatsapp.ts for each text someone sends our number (never STOP or START).
// `person`: her reply said that a person will reply, so the team's phones are told.
export async function bhartiWhatsapp(c: any, x: WaIn): Promise<{ linked: string; answered: boolean; replied: boolean; person: boolean; why: string }> {
  const out = { linked: '', answered: false, replied: false, person: false, why: '' }
  const from = String(x.from || '').replace(/\D/g, '')
  const text = String(x.text || '').trim()
  if (!from || !text) { out.why = 'empty'; return out }
  const code = (CHAT_IN_TEXT.exec(text)?.[0] || '').toUpperCase()
  let chat = code
  try {
    if (code) {
      await c.env.DB.prepare('UPDATE bharti_messages SET wa_number = ? WHERE chat = ? AND wa_number IS NULL').bind(from, code).run()
      out.linked = code
    } else {
      const r = await c.env.DB.prepare("SELECT chat FROM bharti_messages WHERE wa_number = ? AND created_at > datetime('now', '-30 days') ORDER BY id DESC LIMIT 1").bind(from).first() as any
      chat = String(r?.chat || '')
    }
  } catch (e) { if (missing(e)) { out.why = 'no_tables'; return out } }
  const s = await loadSettings(c)
  if (!s.whatsapp) { out.why = 'off'; return out }
  if (x.type !== 'text') { out.why = 'not_text'; return out }
  // A person on the team answered by hand in the last 12 hours: the conversation is theirs.
  const human = await c.env.DB.prepare("SELECT 1 AS y FROM wa_messages WHERE wa_number = ? AND direction = 'out' AND kind = 'reply' AND COALESCE(created_by, '') NOT IN ('automatic', 'bharti') AND created_at > datetime('now', '-12 hours') LIMIT 1").bind(from).first().catch(() => null)
  if (human) { out.why = 'team_answering'; return out }
  const today = await c.env.DB.prepare("SELECT COUNT(*) AS n FROM wa_messages WHERE wa_number = ? AND direction = 'out' AND created_by = 'bharti' AND created_at > datetime('now', '-1 day')").bind(from).first().catch(() => null) as any
  if (Number(today?.n || 0) >= WA_PER_DAY) { out.why = 'day_limit'; return out }
  if (!chat) chat = newChat()
  // The hand-over message itself: their question, if it came with it, or a hello.
  let q = text
  if (code) {
    const m = /my question:\s*([\s\S]+)$/i.exec(text)
    q = m ? m[1].trim() : ''
  }
  const first = String(x.name || '').trim().split(/\s+/)[0]
  if (!q || q.length < 2) {
    const hello = 'Hello' + (first && /^[\p{L}.'-]{2,30}$/u.test(first) ? ' ' + first : '') + '! I am Bharti, the assistant of Bharat AI Innovation. I have our chat from the website. What would you like to know? You can ask for a person from our team at any time.'
    out.replied = await x.reply(hello).catch(() => false)
    await keep(c, { chat, surface: 'whatsapp', wa_number: from, question: redact(text).slice(0, 500), answer: hello, answered: 1, intent: 'info' })
    out.why = 'hello'
    return out
  }
  let turns: Turn[] = []
  try {
    const rows = ((await c.env.DB.prepare(`SELECT question, answer FROM bharti_messages WHERE (chat = ? OR wa_number = ?) AND ${NOT_Q_SQL} AND created_at > datetime('now', '-1 day') ORDER BY id DESC LIMIT 3`).bind(chat, from).all()).results || []) as any[]
    turns = rows.reverse().map(r => ({ q: String(r.question || ''), a: String(r.answer || '') }))
  } catch { turns = [] }
  const r = await answerQuestion(c, { q: q.slice(0, 500), history: turns, page: 'whatsapp', surface: 'whatsapp', wa: from })
  const words = waText(r), person = waPromise(r)
  const img = waImage(r)
  // A picture's caption holds 1,024 characters: a longer answer goes first, the picture after it.
  if (img && words.length > 1000) {
    out.replied = await x.reply(words, undefined, person).catch(() => false)
    if (out.replied) await x.reply('The ' + r.booths[0].name + ' in 3D, with the event branding on its walls.', img).catch(() => false)
  } else out.replied = await x.reply(words, img || undefined, person).catch(() => false)
  out.answered = r.answered
  out.person = out.replied && person
  await keep(c, { chat, surface: 'whatsapp', wa_number: from, question: redact(q).slice(0, 500), answer: redact(words).slice(0, 2000), answered: r.answered ? 1 : 0, intent: r.intent,
    facts: JSON.stringify(r.cites.length ? r.cites : r.why ? [r.why] : []) })
  out.why = r.why || 'answered'
  return out
}

// ---------- Admin -> Bharti ----------

const actorOf = (c: any) => line(hooks.actor ? hooks.actor(c) : c.req.header('X-Admin-Actor'), 80) || 'admin'
async function ready(c: any): Promise<boolean> {
  try { await c.env.DB.prepare('SELECT 1 FROM bharti_messages LIMIT 1').first(); await c.env.DB.prepare('SELECT 1 FROM bharti_knowledge LIMIT 1').first(); return true } catch { return false }
}
const notReady = (c: any) => c.json({ ready: false, error: 'Bharti\'s tables are not in the database yet. Run migration 0077 once.', command: COMMAND }, 409)

const VIEWS: Record<string, string> = {
  all: '1 = 1',
  unanswered: "answered = 0 AND intent <> 'lead'",
  unhelpful: 'helpful = -1',
  leads: "intent = 'lead'",
  whatsapp: "(surface = 'whatsapp' OR wa_number IS NOT NULL)",
  sales: "intent IN ('booth', 'sponsor', 'buyer', 'pass', 'speak', 'gov')",
  help: "intent IN ('fulfil', 'human')",
}
bh.get('/api/admin/bharti', async (c) => {
  const settings = await loadSettings(c)
  if (!(await ready(c))) return c.json({ ready: false, command: COMMAND, settings, stats: null, messages: [], knowledge: [], ai: !!c.env?.AI })
  const view = VIEWS[String(c.req.query('view') || 'all')] ? String(c.req.query('view') || 'all') : 'all'
  const qq = line(c.req.query('q'), 80)
  const where = ["surface NOT IN ('try', 'team')", "intent NOT IN ('wait', 'team', 'live', 'handback')", VIEWS[view]]
  const binds: any[] = []
  // instr, not LIKE (27 Dec 2026): D1 refuses a LIKE pattern over 50 bytes, so a pasted question
  // of 49 letters or more brought an error instead of the list.
  if (qq) { where.push('(instr(lower(question), lower(?)) > 0 OR instr(lower(answer), lower(?)) > 0 OR chat = ?)'); binds.push(qq, qq, qq.toUpperCase()) }
  const st = await c.env.DB.prepare(`SELECT
      COALESCE(SUM(CASE WHEN created_at > datetime('now', '-1 day') AND ${NOT_Q_SQL} THEN 1 ELSE 0 END), 0) AS today,
      COALESCE(SUM(CASE WHEN ${NOT_Q_SQL} THEN 1 ELSE 0 END), 0) AS week,
      COALESCE(SUM(CASE WHEN ${NOT_Q_SQL} AND answered = 1 THEN 1 ELSE 0 END), 0) AS answered,
      COALESCE(SUM(CASE WHEN ${NOT_Q_SQL} AND answered = 0 THEN 1 ELSE 0 END), 0) AS unanswered,
      COALESCE(SUM(CASE WHEN intent = 'lead' THEN 1 ELSE 0 END), 0) AS leads,
      COALESCE(SUM(CASE WHEN helpful = 1 THEN 1 ELSE 0 END), 0) AS up,
      COALESCE(SUM(CASE WHEN helpful = -1 THEN 1 ELSE 0 END), 0) AS down,
      COUNT(DISTINCT chat) AS chats,
      COUNT(DISTINCT CASE WHEN surface = 'whatsapp' OR wa_number IS NOT NULL THEN chat END) AS whatsapp,
      COUNT(DISTINCT CASE WHEN intent = 'wait' THEN chat END) AS asked_person,
      COUNT(DISTINCT CASE WHEN intent = 'team' THEN chat END) AS team_chats
    FROM bharti_messages WHERE surface <> 'try' AND created_at > datetime('now', '-7 days')`).first() as any
  const topics = ((await c.env.DB.prepare(`SELECT intent, COUNT(*) AS n FROM bharti_messages WHERE surface <> 'try' AND ${NOT_Q_SQL} AND created_at > datetime('now', '-7 days') GROUP BY intent ORDER BY n DESC`).all()).results || []) as any[]
  const messages = ((await c.env.DB.prepare(`SELECT m.id, m.chat, m.surface, m.page, m.attendee_id, m.wa_number, m.question, m.answer, m.answered, m.intent, m.helpful, m.inquiry_id, m.created_at,
      i.name AS lead_name, i.organization AS lead_company, i.status AS lead_status, i.inquiry_type AS lead_type
    FROM bharti_messages m LEFT JOIN inquiries i ON i.id = m.inquiry_id
    WHERE ${where.map(w => w.replace(/\b(surface|answered|intent|helpful|wa_number|question|answer|chat)\b/g, 'm.$1')).join(' AND ')} ORDER BY m.id DESC LIMIT 300`).bind(...binds).all().catch(async () =>
      // The enquiries table missing in a bare database: the list without the lead's name.
      c.env.DB.prepare(`SELECT * FROM bharti_messages WHERE ${where.join(' AND ')} ORDER BY id DESC LIMIT 300`).bind(...binds).all())).results || []) as any[]
  const knowledge = ((await c.env.DB.prepare('SELECT id, question, answer, link, active, from_message, updated_by, created_at, updated_at FROM bharti_knowledge ORDER BY active DESC, id DESC').all()).results || []) as any[]
  return c.json({ ready: true, settings, ai: !!c.env?.AI, view, stats: { ...st, topics }, messages: messages.map(m => ({ ...m, wa_number: m.wa_number ? String(m.wa_number).replace(/^(\d+)(\d{4})$/, (_x: string, a: string, b: string) => '+' + a.replace(/\d(?=\d{2})/g, '•') + b) : null })), knowledge })
})

bh.get('/api/admin/bharti/chat/:chat', async (c) => {
  if (!(await ready(c))) return notReady(c)
  const chat = String(c.req.param('chat') || '').toUpperCase()
  if (!CHAT_RE.test(chat)) return c.json({ error: 'That is not a chat code.' }, 400)
  const rows = ((await c.env.DB.prepare('SELECT id, surface, page, attendee_id, wa_number, question, answer, answered, intent, helpful, inquiry_id, facts, created_at FROM bharti_messages WHERE chat = ? ORDER BY id').bind(chat).all()).results || []) as any[]
  const wa = rows.find(r => r.wa_number)?.wa_number || ''
  const live = await liveOf(c, chat)
  const web = rows.some(r => r.surface === 'site' || r.surface === 'app')
  return c.json({ chat, wa_linked: !!wa, wa_number: wa ? '+' + String(wa) : '', live, can_reply: web,
    messages: rows.map(r => {
      const team = r.intent === 'team' || r.intent === 'handback'
      return { ...r, facts: undefined, by: team ? (byOf(r.facts) === 'visitor' ? 'visitor' : teamBy(byOf(r.facts)) || 'The team') : '' }
    }) })
})

bh.put('/api/admin/bharti/settings', async (c) => {
  const b = (await c.req.json().catch(() => ({}))) as any
  const now = await loadSettings(c)
  const next = cleanSettings({ ...now, ...b })
  if (b.wa_number !== undefined && String(b.wa_number).replace(/\D/g, '') && !next.wa_number) return c.json({ error: 'The WhatsApp number needs the country code and the number, 10 to 15 digits, for example 919137369984.', field: 'wa_number' }, 400)
  const faceIn = String(b.face ?? '').trim()
  if (b.face !== undefined && faceIn && faceIn !== 'none' && !FACE_RE.test(faceIn)) return c.json({ error: 'The picture should be a file on this site, for example /images/bharti/bharti-192.webp (JPG, PNG or WebP), or the word none for her initial.', field: 'face' }, 400)
  try {
    await c.env.DB.prepare("INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at").bind(SETTINGS_KEY, JSON.stringify(next)).run()
  } catch { return c.json({ error: 'The settings could not be saved. Please try again.' }, 500) }
  const changed = Object.keys(next).filter(k => JSON.stringify((now as any)[k]) !== JSON.stringify((next as any)[k]))
  try { await hooks.audit?.(c, 'bharti.settings', 'setting', SETTINGS_KEY, { changed, by: actorOf(c) }) } catch { /* saved either way */ }
  return c.json({ success: true, settings: next })
})

function cleanEntry(b: any): { question: string; answer: string; link: string } | { error: string; field: string } {
  const question = line(b?.question, 300)
  const answer = String(b?.answer ?? '').replace(/\r/g, '').trim().slice(0, 1200)
  let link = line(b?.link, 200)
  if (question.length < 4) return { error: 'Write the question as people would ask it.', field: 'question' }
  if (answer.length < 4) return { error: 'Write the answer Bharti should give.', field: 'answer' }
  if (link && link.startsWith('/')) link = SITE + link
  if (link && !/^https:\/\/[\w.-]+\.[a-z]{2,}(\/\S*)?$/i.test(link)) return { error: 'The link should be a page address, for example https://bharataiinnovation.com/partner', field: 'link' }
  return { question, answer, link }
}
bh.post('/api/admin/bharti/knowledge', async (c) => {
  if (!(await ready(c))) return notReady(c)
  const b = (await c.req.json().catch(() => ({}))) as any
  const e = cleanEntry(b)
  if ('error' in e) return c.json(e, 400)
  const from = Number(b?.from_message || 0) || null
  const r = await c.env.DB.prepare("INSERT INTO bharti_knowledge (question, answer, link, active, from_message, updated_by, updated_at) VALUES (?, ?, ?, 1, ?, ?, datetime('now'))")
    .bind(e.question, e.answer, e.link || null, from, actorOf(c)).run()
  const id = Number(r?.meta?.last_row_id || 0)
  try { await hooks.audit?.(c, 'bharti.knowledge.add', 'bharti_knowledge', id, { question: e.question, by: actorOf(c) }) } catch { /* saved */ }
  return c.json({ success: true, id }, 201)
})
bh.put('/api/admin/bharti/knowledge/:id', async (c) => {
  if (!(await ready(c))) return notReady(c)
  const id = Number(c.req.param('id') || 0)
  const was = await c.env.DB.prepare('SELECT * FROM bharti_knowledge WHERE id = ?').bind(id).first() as any
  if (!was) return c.json({ error: 'That note is not there any more.' }, 404)
  const b = (await c.req.json().catch(() => ({}))) as any
  if (b && Object.keys(b).length === 1 && 'active' in b) {
    await c.env.DB.prepare("UPDATE bharti_knowledge SET active = ?, updated_by = ?, updated_at = datetime('now') WHERE id = ?").bind(b.active === true ? 1 : 0, actorOf(c), id).run()
  } else {
    const e = cleanEntry({ question: was.question, answer: was.answer, link: was.link, ...b })
    if ('error' in e) return c.json(e, 400)
    await c.env.DB.prepare("UPDATE bharti_knowledge SET question = ?, answer = ?, link = ?, active = ?, updated_by = ?, updated_at = datetime('now') WHERE id = ?")
      .bind(e.question, e.answer, e.link || null, b.active === false ? 0 : b.active === true ? 1 : Number(was.active), actorOf(c), id).run()
  }
  try { await hooks.audit?.(c, 'bharti.knowledge.edit', 'bharti_knowledge', id, { was: { question: was.question, answer: was.answer, link: was.link, active: was.active }, by: actorOf(c) }) } catch { /* saved */ }
  return c.json({ success: true })
})
bh.delete('/api/admin/bharti/knowledge/:id', async (c) => {
  if (!(await ready(c))) return notReady(c)
  const id = Number(c.req.param('id') || 0)
  const was = await c.env.DB.prepare('SELECT * FROM bharti_knowledge WHERE id = ?').bind(id).first() as any
  if (!was) return c.json({ success: true })
  await c.env.DB.prepare('DELETE FROM bharti_knowledge WHERE id = ?').bind(id).run()
  // The words stay in the audit log, so a note removed by mistake can be written again.
  try { await hooks.audit?.(c, 'bharti.knowledge.delete', 'bharti_knowledge', id, { was: { question: was.question, answer: was.answer, link: was.link }, by: actorOf(c) }) } catch { /* gone either way */ }
  return c.json({ success: true })
})
// Try Bharti from Admin: the same answer a visitor would get, kept apart from the numbers.
bh.post('/api/admin/bharti/try', async (c) => {
  const b = (await c.req.json().catch(() => ({}))) as any
  const q = String(b?.q ?? '').replace(/\s+/g, ' ').trim().slice(0, 500)
  if (q.length < 2) return c.json({ error: 'Type a question first.' }, 400)
  const history = (Array.isArray(b?.history) ? b.history : []).slice(-3).map((t: any) => ({ q: line(t?.q, 300), a: line(t?.a, 500) })).filter((t: Turn) => t.q.length >= 2)
  const surface = b?.surface === 'whatsapp' ? 'whatsapp' : 'site'
  const s = await loadSettings(c)
  const r = await answerQuestion(c, { q, history, page: line(b?.page, 160) || '/', surface, live: s.live })
  await keep(c, { chat: CHAT_RE.test(String(b?.chat || '')) ? String(b.chat) : newChat(), surface: 'try', page: 'admin', question: redact(q), answer: redact(r.answer).slice(0, 2000), answered: r.answered ? 1 : 0, intent: r.intent })
  return c.json({ answer: r.answer, answered: r.answered, why: r.why, intent: r.intent, actions: r.actions, found: r.found, cites: r.cites, model: r.model, ai: !!c.env?.AI,
    booths: r.booths, booth: r.booth, whatsapp: surface === 'whatsapp' ? waText(r) : '', whatsapp_image: surface === 'whatsapp' ? waImage(r) : '' })
})

// ---------- Admin -> Bharti -> Live chats ----------

async function rowsByIds(c: any, ids: number[]): Promise<any[]> {
  const out: any[] = []
  const list = Array.from(new Set(ids.filter(n => Number.isFinite(n) && n > 0)))
  // D1 takes 100 values a query.
  for (let i = 0; i < list.length; i += 90) {
    const part = list.slice(i, i + 90)
    const r = await c.env.DB.prepare(`SELECT id, chat, surface, page, attendee_id, question, answer, intent, facts, created_at, (julianday('now') - julianday(created_at)) * 1440 AS mins FROM bharti_messages WHERE id IN (${part.map(() => '?').join(', ')})`).bind(...part).all()
    out.push(...((r.results || []) as any[]))
  }
  return out
}
// Who asked for a person, who the team is answering, and who is talking to Bharti right now.
// Asking for it marks this team member as at the desk (once a minute at most).
bh.get('/api/admin/bharti/live', async (c) => {
  c.header('Cache-Control', 'no-store')
  if (!(await ready(c))) return notReady(c)
  const by = actorOf(c)
  if (c.req.query('away') !== '1') {
    await c.env.DB.prepare(`INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, datetime('now'))
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at WHERE (julianday('now') - julianday(app_settings.updated_at)) * 86400 >= 60`)
      .bind(DESK_KEY, JSON.stringify({ by })).run().catch(() => null)
  }
  const groups = ((await c.env.DB.prepare(`SELECT chat,
      MAX(id) AS last_id,
      MAX(CASE WHEN ${LIVE_SQL} THEN id END) AS live_id,
      MAX(CASE WHEN intent = 'team' THEN id END) AS team_id,
      MAX(CASE WHEN surface IN ('site', 'app') AND intent NOT IN ('wait', 'handback', 'lead') THEN id END) AS them_id,
      SUM(CASE WHEN surface IN ('site', 'app') AND intent NOT IN ('wait', 'handback', 'lead') THEN 1 ELSE 0 END) AS said,
      MAX(CASE WHEN wa_number IS NOT NULL THEN 1 ELSE 0 END) AS wa,
      MAX(created_at) AS last_at
    FROM bharti_messages WHERE surface IN ('site', 'app', 'team') AND created_at > datetime('now', '-1 day')
    GROUP BY chat
    HAVING live_id IS NOT NULL OR MAX(created_at) > datetime('now', '-20 minutes')
    ORDER BY last_id DESC LIMIT 60`).all()).results || []) as any[]
  const rows = await rowsByIds(c, groups.flatMap(g => [Number(g.live_id), Number(g.them_id)]))
  const byId = new Map(rows.map(r => [Number(r.id), r]))
  const chats = groups.map(g => {
    const lv = byId.get(Number(g.live_id))
    const them = byId.get(Number(g.them_id))
    let state: Live['state'] = 'bot', agent = '', waited = 0
    if (lv?.intent === 'team' && Number(lv.mins) < TEAM_QUIET_MINUTES) { state = 'team'; agent = teamBy(byOf(lv.facts)) }
    else if (lv?.intent === 'wait' && Number(lv.mins) < WAIT_HOURS * 60) { state = 'waiting'; waited = Math.max(0, Math.round(Number(lv.mins))) }
    const unread = state === 'waiting' || (state === 'team' && Number(g.them_id || 0) > Number(g.team_id || 0))
    return { chat: g.chat, state, agent, waited_minutes: waited, unread, said: Number(g.said || 0), wa_linked: !!Number(g.wa),
      // The page they are on now: where they asked for a person, or their last question.
      surface: them?.surface || lv?.surface || 'site', page: (lv?.page && (!them || Number(lv.id) > Number(them.id)) ? lv.page : them?.page || lv?.page) || '', attendee_id: them?.attendee_id ?? null,
      last_text: them ? String(them.question || '').slice(0, 200) : '', last_at: String(g.last_at || '') }
  }).filter(x => x.state !== 'bot' || x.said > 0)
  const rank = (x: any) => x.state === 'waiting' ? 0 : x.unread ? 1 : x.state === 'team' ? 2 : 3
  chats.sort((a, b) => rank(a) - rank(b) || (a.state === 'waiting' ? b.waited_minutes - a.waited_minutes : 0))
  return c.json({ chats, waiting: chats.filter(x => x.state === 'waiting').length, unread: chats.filter(x => x.unread).length, me: firstName(by) })
})

// A team member writes into the visitor's chat. Bharti stays quiet in it for 30 minutes.
bh.post('/api/admin/bharti/chat/:chat/reply', async (c) => {
  if (!(await ready(c))) return notReady(c)
  const chat = String(c.req.param('chat') || '').toUpperCase()
  if (!CHAT_RE.test(chat)) return c.json({ error: 'That is not a chat code.' }, 400)
  const b = (await c.req.json().catch(() => ({}))) as any
  const text = String(b?.text ?? '').replace(/\r/g, '').replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, 1000)
  if (!text) return c.json({ error: 'Write the message first.', field: 'text' }, 400)
  const web = await c.env.DB.prepare("SELECT 1 AS y FROM bharti_messages WHERE chat = ? AND surface IN ('site', 'app') LIMIT 1").bind(chat).first().catch(() => null)
  if (!web) return c.json({ error: 'This chat is not on the website or in the app, so a reply cannot reach it here. If it carried on to WhatsApp, answer in Admin → WhatsApp.' }, 404)
  const by = actorOf(c)
  const id = await keep(c, { chat, surface: 'team', question: '', answer: text, answered: 1, intent: 'team', facts: JSON.stringify({ by }) })
  if (!id) return c.json({ error: 'That was not sent. Please try again.' }, 500)
  try { await hooks.audit?.(c, 'bharti.live.reply', 'bharti_chat', chat, { by, id }) } catch { /* sent either way */ }
  return c.json({ success: true, id, as: firstName(by) || 'Our team' }, 201)
})

// The team member is done: Bharti answers the visitor again.
bh.post('/api/admin/bharti/chat/:chat/handback', async (c) => {
  if (!(await ready(c))) return notReady(c)
  const chat = String(c.req.param('chat') || '').toUpperCase()
  if (!CHAT_RE.test(chat)) return c.json({ error: 'That is not a chat code.' }, 400)
  const by = actorOf(c)
  const name = firstName(by) || 'Our team'
  const id = await keep(c, { chat, surface: 'team', question: '', answer: name + ' handed the chat back to Bharti. Ask her anything, or tap Chat with a person to reach the team again.', answered: 1, intent: 'handback', facts: JSON.stringify({ by }) })
  try { await hooks.audit?.(c, 'bharti.live.handback', 'bharti_chat', chat, { by }) } catch { /* done either way */ }
  return c.json({ success: true, id })
})

// ---------- Bharti learns: Claude's review every 36 hours (19 Dec 2026) ----------
//
// The organiser, 19 Dec 2026: "make bharti in self learning mode ... after every 24 hrs or 36 hrs
// claude can analyse the answers and questions asked and gaps, than draft the right answers, show
// it to me, than update it so bharti remains updated". They chose: Claude drafts on the organiser's
// PC every 36 hours (scripts/bharti-review/), the team approves in Admin -> Bharti -> To review.
//
//  - Claude's door is /api/bharti-review/*, Bearer BHARTI_REVIEW_SECRET (its own secret, not the
//    admin one: the job runs unattended, so it can read questions and propose drafts, nothing else).
//    Without the secret on the site both answer 503.
//  - GET  /api/bharti-review/questions: the questions after the last review (or ?after=), the
//    team's notes, and the drafts still waiting or rejected, so a draft is never proposed twice.
//  - POST /api/bharti-review/drafts: up to 25 drafts, kept as 'proposed'; the review's mark moves
//    to reviewed_to. Nothing reaches Bharti here.
//  - Admin approves, edits or rejects each draft. Approving writes the note exactly as "What Bharti
//    knows" does (audit included). A draft whose answer still holds [FILL: ...] cannot be approved
//    until the team writes the missing fact in.
// Table: bharti_suggestions (migration 0078). Until it runs, everything else works as before.
//
// 24 Dec 2026, after the first three reviews (six drafts had waited four days, none decided):
//  - the note that drafts are waiting goes to the email saved on the tab, else to the enquiries
//    inbox; drafts older than two days get a reminder; a review that is late, or that did not
//    finish on the PC (POST /api/bharti-review/problem), is said on the tab and emailed once;
//  - approving a fix leaves the note on or off as the team left it; a note changed after its
//    draft was written, and a number no source holds, each need a second yes (409 `confirm`);
//  - the note and the draft's mark are written in one batch; one waiting draft per note;
//  - the review also gets the chats a team member answered in, a thumbs down given after its
//    question was reviewed, and the site's facts as Bharti reads them live; the last 12 runs
//    are kept with their summaries (app_settings.bharti_review.history).
//
// 25 Dec 2026, WhatsApp chat flows. A message that starts a chat flow (the greeting flow, or a
// flow started by a word) is answered by the flow and never reaches Bharti: whatsapp.ts calls
// her only when the flow, form and shop code did not take the message. Such a message is in
// wa_messages only, so the review could not see what people ask first on WhatsApp. The door now
// also returns those opening messages (`flow_questions`: the words, when, which flow, how it
// ended; never the number or the name). Read only: nothing is written to a WhatsApp table. The
// review's mark for them is its own (`flow_to`, the last wa_flow_runs id a finished review was
// shown). Before migration 0080, or when the read fails, the list is empty and the rest of the
// review works as before.

export const REVIEW_COMMAND = 'npx wrangler d1 execute bharatai-production --remote --file=./migrations/0078_bharti_review.sql'
const REVIEW_KEY = 'bharti_review'
export const REVIEW_MAX_DRAFTS = 25
export const REVIEW_EVERY_HOURS = 36
const REVIEW_OVERDUE_HOURS = 60   // no review for this long: Admin says so, and one email goes
const REVIEW_REMIND_HOURS = 48    // drafts waiting this long get a reminder, at most this often
const FILL_RE = /\[FILL\b[^\]]*\]/i
type ReviewRun = { run: string; at: string; added: number; read: number; summary: string }
type ReviewState = { reviewed_to: number; last_run_at: string; last_run: string; last_summary: string; last_count: number; email: string
  history: ReviewRun[]; seen_down: number[]; reminded_at: string; problem: string; problem_at: string; problem_mailed_at: string; overdue_mailed_at: string; flow_to: number }

function reviewSecretOk(c: any): 'ok' | 'unset' | 'bad' {
  const want = String(c.env?.BHARTI_REVIEW_SECRET || '')
  if (want.length < 24) return 'unset'
  const h = c.req.header('Authorization') || ''
  const got = h.startsWith('Bearer ') ? h.slice(7) : ''
  if (got.length !== want.length) return 'bad'
  let diff = 0
  for (let i = 0; i < want.length; i++) diff |= want.charCodeAt(i) ^ got.charCodeAt(i)
  return diff === 0 ? 'ok' : 'bad'
}
function reviewGate(c: any): Response | null {
  const s = reviewSecretOk(c)
  if (s === 'unset') return c.json({ error: 'The review door is closed: BHARTI_REVIEW_SECRET is not set on the site.' }, 503)
  if (s === 'bad') return c.json({ error: 'unauthorized' }, 401)
  return null
}
async function reviewReady(c: any): Promise<boolean> {
  try { await c.env.DB.prepare('SELECT 1 FROM bharti_suggestions LIMIT 1').first(); return true } catch { return false }
}
async function loadReview(c: any): Promise<ReviewState> {
  const d: ReviewState = { reviewed_to: 0, last_run_at: '', last_run: '', last_summary: '', last_count: 0, email: '', history: [], seen_down: [], reminded_at: '', problem: '', problem_at: '', problem_mailed_at: '', overdue_mailed_at: '', flow_to: 0 }
  try {
    const r = await c.env.DB.prepare('SELECT value FROM app_settings WHERE key = ?').bind(REVIEW_KEY).first() as any
    const v = r?.value ? JSON.parse(String(r.value)) : {}
    return { ...d, ...v, reviewed_to: Number(v?.reviewed_to || 0) || 0, flow_to: Math.max(0, Math.floor(Number(v?.flow_to || 0))) || 0, last_count: Number(v?.last_count || 0) || 0, email: String(v?.email || ''),
      history: Array.isArray(v?.history) ? v.history.slice(0, 12) : [], seen_down: Array.isArray(v?.seen_down) ? v.seen_down.map(Number).filter((n: number) => n > 0) : [] }
  } catch { return d }
}
async function saveReview(c: any, s: ReviewState): Promise<void> {
  await c.env.DB.prepare("INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at")
    .bind(REVIEW_KEY, JSON.stringify(s)).run()
}
const ids = (v: any, max: number) => (Array.isArray(v) ? v : []).map((x: any) => Math.floor(Number(x))).filter((n: number) => n > 0).slice(0, max)
const strs = (v: any, n: number, len: number) => (Array.isArray(v) ? v : []).map((x: any) => line(x, len)).filter(Boolean).slice(0, n)
const parseList = (v: any) => { try { const a = JSON.parse(String(v || '[]')); return Array.isArray(a) ? a : [] } catch { return [] } }
const qKey = (q: string) => String(q || '').toLowerCase().replace(/[^a-z0-9ऀ-ॿ]+/g, ' ').trim()
const escH = (s: unknown) => String(s ?? '').replace(/[&<>"]/g, (ch: string) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' } as any)[ch])
// Hours since a time the database wrote ("2026-12-24 09:00:00", UTC) or an ISO time. Unknown = 0.
export function hoursSince(t: unknown, now = Date.now()): number {
  const s = String(t || '').trim()
  if (!s) return 0
  const ms = Date.parse(/[zZ]|[+-]\d\d:?\d\d$/.test(s) ? s : s.replace(' ', 'T') + 'Z')
  return Number.isFinite(ms) ? Math.max(0, (now - ms) / 3600000) : 0
}

// Who hears about drafts, a late review or a failed one: the email saved on the tab, else the
// team's enquiries inbox (24 Dec 2026: six drafts waited four days because no email was saved).
async function reviewRecipient(c: any, st: ReviewState): Promise<{ to: string; fallback: boolean }> {
  if (st.email && EMAIL_RE.test(st.email)) return { to: st.email, fallback: false }
  try {
    const r = await c.env.DB.prepare("SELECT value FROM app_settings WHERE key = 'inquiry_notify_email'").first() as any
    const v = String(r?.value || '').split(/[,;\s]+/).map((x: string) => x.trim().toLowerCase()).find((x: string) => EMAIL_RE.test(x)) || ''
    return { to: v, fallback: !!v }
  } catch { return { to: '', fallback: false } }
}
async function reviewMail(c: any, to: string, subject: string, badge: string, body: string): Promise<boolean> {
  if (!to || !EMAIL_RE.test(to) || !hooks.sendEmail) return false
  const head = hooks.emailHeader ? hooks.emailHeader('Bharti learns', badge) : ''
  const html = head + '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#1e2140;padding:20px">' + body
    + '<p><a href="' + SITE + '/admin" style="color:#c84f00;font-weight:bold">Open Admin &rarr; Bharti &rarr; To review</a></p></div>'
  try { const r = await hooks.sendEmail(c, to, subject, html, { unsubscribe: false, personal: true }); return !!r?.ok } catch { return false }
}

// What a draft's numbers are checked against: everything Bharti herself answers from today
// (the live website summary, the notes that are switched on, the house facts, the booth sizes).
// A number in a draft that none of them holds is shown to the team, and approving asks first:
// she repeats any number a note holds, so a wrong one would go straight to visitors.
// null = the website summary could not be read, so nothing is checked (and the screen says so).
async function reviewCorpus(c: any): Promise<Fact[] | null> {
  try {
    const [site, notes] = await Promise.all([siteFacts(c), knowledgeFacts(c)])
    if (!site.length) return null
    return [...site, ...notes, ...HOUSE_FACTS, ...boothFacts(boothCards(boothChoicesNow()))]
  } catch { return null }
}
export const unverifiedIn = (answer: string, corpus: Fact[] | null): string[] => (corpus ? unsupported(String(answer || '').replace(FILL_RE, ' '), corpus, []) : [])
// A note changed after the draft about it was written: the draft was made from older words.
const noteChangedSince = (note: any, draft: any) => !!note && !!draft && String(note.updated_at || '') > String(draft.created_at || '')

// The draft as Claude sent it, checked. An answer may hold [FILL: ...]; approving needs it gone.
export function cleanDraft(d: any, notes: Map<number, any>): { ok: any } | { error: string } {
  const kind = ['new', 'fix', 'off'].includes(String(d?.kind)) ? String(d.kind) : 'new'
  const knowledge_id = Math.floor(Number(d?.knowledge_id || 0)) || null
  if (kind !== 'new' && (!knowledge_id || !notes.has(knowledge_id))) return { error: 'a ' + kind + ' draft names a note that is not there (' + knowledge_id + ')' }
  const was = knowledge_id ? notes.get(knowledge_id) : null
  const question = line(d?.question || was?.question, 300)
  const answer = String(d?.answer ?? (kind === 'off' ? '' : '')).replace(/\r/g, '').trim().slice(0, 1200)
  let link = line(d?.link, 200)
  if (link && link.startsWith('/')) link = SITE + link
  if (link && !/^https:\/\/[\w.-]+\.[a-z]{2,}(\/\S*)?$/i.test(link)) link = ''
  if (question.length < 4) return { error: 'a draft has no question' }
  if (kind !== 'off' && answer.length < 4) return { error: 'a draft has no answer: ' + question }
  return { ok: { kind, knowledge_id, question, answer, link: link || null, reason: line(d?.reason, 400), needs_fact: line(d?.needs_fact, 300) || (FILL_RE.test(answer) ? 'Write the missing fact where it says [FILL].' : ''),
    sources: JSON.stringify(strs(d?.sources, 8, 200)), message_ids: JSON.stringify(ids(d?.message_ids, 20)) } }
}

const REVIEW_Q_COLS = 'id, chat, surface, page, question, answer, answered, intent, helpful, facts, created_at'
const factsOf = (v: any) => { try { return JSON.parse(String(v || '[]')) } catch { return [] } }

// What people wrote first on WhatsApp when a chat flow answered instead of Bharti (25 Dec 2026).
// One entry per flow run that a person's own message started (started_by is '' then; a run the
// team started has their name). Typed words only: a tapped button's label is not a question.
// The window is the flow's own rule, "what came in the minute before counts as the same hello";
// an inbound row's updated_at is the moment the site received it. CROSS JOIN keeps the new
// runs as the outer loop (SQLite does not reorder it), so the inbox is read by number and is
// never scanned. Read only, and it never fails the review: no WhatsApp tables, or a read that
// goes wrong, gives an empty list.
export const FLOW_Q_MAX = 200
const FLOW_ENDED: Record<string, string> = { waiting: 'still in the flow', done: 'finished the flow', person: 'handed to the team', stopped: 'the team took over', left: 'left the flow' }
export async function flowOpeners(c: any, after: number): Promise<{ rows: any[]; last: number }> {
  try {
    const top = Number(((await c.env.DB.prepare('SELECT MAX(id) AS m FROM wa_flow_runs').first()) as any)?.m || 0)
    if (top <= after) return { rows: [], last: after }
    const got = ((await c.env.DB.prepare(`SELECT r.id AS run_id, r.state, f.title AS flow, f.starts, m.id AS mid, m.payload, m.created_at AS at
        FROM wa_flow_runs r
        CROSS JOIN wa_messages m ON m.wa_number = r.wa_number AND m.direction = 'in'
          AND datetime(m.updated_at) >= datetime(r.created_at, '-75 seconds') AND datetime(m.updated_at) <= datetime(r.created_at, '+5 seconds')
        LEFT JOIN wa_flows f ON f.id = r.flow_id
        WHERE r.id > ? AND r.started_by = '' ORDER BY r.id, m.id LIMIT ?`).bind(after, FLOW_Q_MAX + 1).all()).results || []) as any[]
    // Cut at a run's edge, so a run is shown whole to one review and never twice.
    let last = top, use = got
    if (got.length > FLOW_Q_MAX) {
      const next = Number(got[FLOW_Q_MAX].run_id)
      last = next - 1
      use = got.filter(g => Number(g.run_id) <= last)
      if (!use.length) { last = next; use = got.slice(0, FLOW_Q_MAX) }
    }
    const runs = new Map<number, any>()
    for (const g of use) {
      let p: any = {}
      try { p = JSON.parse(String(g.payload || '{}')) } catch { p = {} }
      const text = line(p?.text, 600)
      if (String(p?.type || '') !== 'text' || !text) continue
      const had = runs.get(Number(g.run_id))
      if (had) { had.text = (had.text + ' | ' + text).slice(0, 900); continue }
      runs.set(Number(g.run_id), { id: 'W' + Number(g.mid), text, at: String(g.at || ''), flow: line(g.flow, 80) || 'a chat flow',
        starts: g.starts === 'words' ? 'a word in the message' : 'their first message', outcome: FLOW_ENDED[String(g.state)] || 'unknown' })
    }
    return { rows: [...runs.values()], last: Math.max(after, last) }
  } catch { return { rows: [], last: after } }
}

bh.get('/api/bharti-review/questions', async (c) => {
  const no = reviewGate(c); if (no) return no
  if (!(await ready(c))) return notReady(c)
  if (!(await reviewReady(c))) return c.json({ ready: false, error: 'Run migration 0078 once.', command: REVIEW_COMMAND }, 409)
  const st = await loadReview(c)
  const after = c.req.query('after') !== undefined ? Math.max(0, Math.floor(Number(c.req.query('after')) || 0)) : st.reviewed_to
  const questions = ((await c.env.DB.prepare(`SELECT ${REVIEW_Q_COLS} FROM bharti_messages
      WHERE id > ? AND surface NOT IN ('try', 'team') AND ${NOT_Q_SQL} ORDER BY id LIMIT 400`).bind(after).all()).results || []) as any[]
  const lastQ = questions.length ? Number(questions[questions.length - 1].id) : after
  // The turn before each question in its chat, so a short follow-up ("whats process") can be read.
  const chats = [...new Set(questions.map(q => q.chat))].slice(0, 200)
  const before: Record<string, any[]> = {}
  for (const ch of chats) {
    before[ch] = ((await c.env.DB.prepare(`SELECT id, question, answer FROM bharti_messages WHERE chat = ? AND surface NOT IN ('try', 'team') AND ${NOT_Q_SQL} ORDER BY id`).bind(ch).all()).results || []) as any[]
  }
  // Chats a team member answered in since the last review: what a person said is the best source
  // for the answer Bharti should have given. Read up to the last question when the list was cut at 400.
  const teamTo = questions.length === 400 ? lastQ : Number.MAX_SAFE_INTEGER
  const teamRows = ((await c.env.DB.prepare("SELECT id, chat FROM bharti_messages WHERE id > ? AND id <= ? AND intent = 'team' ORDER BY id LIMIT 300").bind(after, teamTo).all()).results || []) as any[]
  const lastTeam = teamRows.length ? Number(teamRows[teamRows.length - 1].id) : after
  const team_chats: any[] = []
  for (const ch of [...new Set(teamRows.map(t => String(t.chat)))].slice(0, 40)) {
    const turns = ((await c.env.DB.prepare('SELECT id, question, answer, intent, facts, created_at FROM bharti_messages WHERE chat = ? ORDER BY id DESC LIMIT 40').bind(ch).all()).results || []) as any[]
    const out: any[] = []
    for (const t of turns.reverse()) {
      const at = String(t.created_at || '')
      if (t.intent === 'team') { const by = byOf(t.facts); if (by !== 'visitor') out.push({ id: Number(t.id), who: 'team', by: firstName(by), text: String(t.answer || '').slice(0, 800), at }) }
      else if (t.intent === 'live') out.push({ id: Number(t.id), who: 'visitor', text: String(t.question || '').slice(0, 600), at })
      else if (t.intent === 'wait') out.push({ id: Number(t.id), who: 'visitor', text: '[asked for a person]', at })
      else if (t.intent === 'handback' || t.intent === 'lead') continue
      else { out.push({ id: Number(t.id), who: 'visitor', text: String(t.question || '').slice(0, 600), at }); if (t.answer) out.push({ id: Number(t.id), who: 'bharti', text: String(t.answer).slice(0, 600), at }) }
    }
    team_chats.push({ chat: ch, turns: out })
  }
  // A thumbs down given after its question was already reviewed (the mark goes by id, so the
  // next review would never see it). Each is shown to one review, then remembered.
  const seenDown = new Set(st.seen_down)
  const late_feedback = after > 0 ? (((await c.env.DB.prepare(`SELECT ${REVIEW_Q_COLS} FROM bharti_messages
      WHERE helpful = -1 AND id <= ? AND surface NOT IN ('try', 'team') AND ${NOT_Q_SQL} ORDER BY id DESC LIMIT 200`).bind(after).all()).results || []) as any[])
    .filter(q => !seenDown.has(Number(q.id))).slice(0, 50).reverse().map(q => ({ ...q, facts: factsOf(q.facts) })) : []
  const knowledge = ((await c.env.DB.prepare('SELECT id, question, answer, link, active, updated_at FROM bharti_knowledge ORDER BY id').all()).results || []) as any[]
  const drafts = ((await c.env.DB.prepare("SELECT id, kind, knowledge_id, question, status, decided_note, created_at FROM bharti_suggestions WHERE status IN ('proposed', 'approving', 'rejected') ORDER BY id DESC LIMIT 300").all()).results || []) as any[]
  // What Bharti answers from, as the live site gives it to her now (not the files on anyone's PC).
  const site = (await siteFacts(c).catch(() => [] as Fact[])).map(f => f.text)
  const house = [...HOUSE_FACTS, ...boothFacts(boothCards(boothChoicesNow()))].map(f => f.text)
  const flowAfter = c.req.query('flow_after') !== undefined ? Math.max(0, Math.floor(Number(c.req.query('flow_after')) || 0)) : st.flow_to
  const flow = await flowOpeners(c, flowAfter)
  return c.json({ after, reviewed_to: st.reviewed_to, last_run_at: st.last_run_at, last_id: Math.max(lastQ, lastTeam, after),
    flow_after: flowAfter, flow_last: flow.last, flow_questions: flow.rows,
    questions: questions.map(q => {
      const turns = before[q.chat] || []
      const i = turns.findIndex(t => t.id === q.id)
      const prev = i > 0 ? turns[i - 1] : null
      return { ...q, facts: factsOf(q.facts), before: prev ? { question: prev.question, answer: String(prev.answer || '').slice(0, 600) } : null }
    }),
    late_feedback, team_chats, knowledge, drafts, site, house, max_drafts: REVIEW_MAX_DRAFTS })
})

bh.post('/api/bharti-review/drafts', async (c) => {
  const no = reviewGate(c); if (no) return no
  if (!(await ready(c))) return notReady(c)
  if (!(await reviewReady(c))) return c.json({ ready: false, error: 'Run migration 0078 once.', command: REVIEW_COMMAND }, 409)
  const b = (await c.req.json().catch(() => ({}))) as any
  const list = Array.isArray(b?.drafts) ? b.drafts : []
  if (list.length > REVIEW_MAX_DRAFTS) return c.json({ error: 'At most ' + REVIEW_MAX_DRAFTS + ' drafts in one review.' }, 400)
  const reviewedTo = Math.max(0, Math.floor(Number(b?.reviewed_to) || 0))
  const lastId = Number(((await c.env.DB.prepare('SELECT MAX(id) AS m FROM bharti_messages').first()) as any)?.m || 0)
  if (reviewedTo > lastId) return c.json({ error: 'reviewed_to is past the last question (' + lastId + ').' }, 400)
  // The mark for chat-flow openers: never past the last run there is, never back, and a wrong
  // value never loses a review's drafts (it is cut down, not refused).
  const flowAsked = Math.max(0, Math.floor(Number(b?.flow_to) || 0))
  let flowTop = 0
  if (flowAsked > 0) { try { flowTop = Number(((await c.env.DB.prepare('SELECT MAX(id) AS m FROM wa_flow_runs').first()) as any)?.m || 0) } catch { flowTop = 0 } }
  const run = line(b?.run, 60) || new Date().toISOString().slice(0, 16)
  const notes = new Map<number, any>((((await c.env.DB.prepare('SELECT id, question, answer, link, active FROM bharti_knowledge').all()).results || []) as any[]).map(k => [Number(k.id), k]))
  const open = ((await c.env.DB.prepare("SELECT kind, knowledge_id, question, status FROM bharti_suggestions WHERE status IN ('proposed', 'approving', 'rejected')").all()).results || []) as any[]
  const seen = new Set(open.map(o => o.kind + '|' + (o.knowledge_id || '') + '|' + qKey(o.question)))
  // One waiting draft per note: two rewordings of the same note would overwrite each other.
  const busyNotes = new Set(open.filter(o => o.status !== 'rejected' && o.kind !== 'new' && o.knowledge_id).map(o => Number(o.knowledge_id)))
  const added: number[] = [], skipped: string[] = []
  for (const d of list) {
    const r = cleanDraft(d, notes)
    if ('error' in r) { skipped.push(r.error); continue }
    const k = r.ok.kind + '|' + (r.ok.knowledge_id || '') + '|' + qKey(r.ok.question)
    if (seen.has(k)) { skipped.push('already proposed or rejected: ' + r.ok.question); continue }
    if (r.ok.kind !== 'new' && busyNotes.has(Number(r.ok.knowledge_id))) { skipped.push('a draft for note ' + r.ok.knowledge_id + ' is already waiting: ' + r.ok.question); continue }
    seen.add(k)
    if (r.ok.kind !== 'new') busyNotes.add(Number(r.ok.knowledge_id))
    const res = await c.env.DB.prepare(`INSERT INTO bharti_suggestions (kind, knowledge_id, question, answer, link, reason, sources, message_ids, needs_fact, run, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'proposed')`).bind(r.ok.kind, r.ok.knowledge_id, r.ok.question, r.ok.answer, r.ok.link, r.ok.reason || null, r.ok.sources, r.ok.message_ids, r.ok.needs_fact || null, run).run()
    added.push(Number(res?.meta?.last_row_id || 0))
  }
  const st = await loadReview(c)
  const nowIso = new Date().toISOString()
  const summary = String(b?.summary ?? '').replace(/\r/g, '').trim().slice(0, 1500)
  const read = Math.max(0, Math.floor(Number(b?.read) || 0))
  const next: ReviewState = { ...st, reviewed_to: Math.max(st.reviewed_to, reviewedTo), flow_to: Math.max(st.flow_to, Math.min(flowAsked, flowTop)), last_run_at: nowIso, last_run: run, last_summary: summary, last_count: added.length,
    history: [{ run, at: nowIso, added: added.length, read, summary }, ...st.history].slice(0, 12),
    seen_down: [...new Set([...st.seen_down, ...ids(b?.seen_down, 400)])].sort((x, y) => y - x).slice(0, 500),
    problem: '', problem_at: '', overdue_mailed_at: '' }
  try { await saveReview(c, next) } catch { return c.json({ error: 'The drafts were kept but the review mark was not saved.', added: added.length }, 500) }
  // The note that drafts are waiting: when this review added some, or as a reminder when older
  // ones have sat for two days (at most one reminder in two days).
  let emailed = false, reminded = false
  const wait = (await c.env.DB.prepare("SELECT COUNT(*) AS n, MIN(created_at) AS oldest FROM bharti_suggestions WHERE status IN ('proposed', 'approving')").first().catch(() => null)) as any
  const waiting = Number(wait?.n || 0)
  const who = await reviewRecipient(c, next)
  const s2 = (n: number) => n + ' answer' + (n === 1 ? '' : 's')
  if (added.length && who.to) {
    emailed = await reviewMail(c, who.to, 'Bharti: ' + s2(added.length) + ' to review', added.length + ' new',
      '<p>Claude read Bharti&rsquo;s latest questions and drafted ' + s2(added.length) + ' for you to check.' + (waiting > added.length ? ' ' + waiting + ' are waiting in all.' : '') + '</p>'
      + (summary ? '<p style="white-space:pre-line">' + escH(summary) + '</p>' : '')
      + '<p>Nothing changes for visitors until you approve them.</p>')
  } else if (!added.length && waiting && who.to && hoursSince(wait?.oldest) >= REVIEW_REMIND_HOURS && (!st.reminded_at || hoursSince(st.reminded_at) >= REVIEW_REMIND_HOURS)) {
    reminded = await reviewMail(c, who.to, 'Bharti: ' + s2(waiting) + ' still waiting for you', waiting + ' waiting',
      '<p>' + s2(waiting) + ' Claude drafted for Bharti ' + (waiting === 1 ? 'is' : 'are') + ' still waiting. The oldest has waited ' + Math.floor(hoursSince(wait?.oldest) / 24) + ' days.</p>'
      + '<p>Until someone approves or rejects them, Bharti keeps giving the old answers.</p>')
  }
  if (emailed || reminded) { try { await saveReview(c, { ...next, reminded_at: nowIso }) } catch { /* the note went; the next reminder may come a little early */ } }
  return c.json({ success: true, added: added.length, ids: added, skipped, reviewed_to: next.reviewed_to, flow_to: next.flow_to, waiting, emailed, reminded }, 201)
})

// The runner on the organiser's PC says a review did not finish (Claude was signed out, the
// drafts file was not written, the site refused it). Kept for the tab, and emailed once a day.
bh.post('/api/bharti-review/problem', async (c) => {
  const no = reviewGate(c); if (no) return no
  const b = (await c.req.json().catch(() => ({}))) as any
  const problem = line(b?.problem, 400) || 'The review did not finish.'
  const st = await loadReview(c)
  const nowIso = new Date().toISOString()
  const next: ReviewState = { ...st, problem, problem_at: nowIso }
  let emailed = false
  if (!st.problem_mailed_at || hoursSince(st.problem_mailed_at) >= 24) {
    const who = await reviewRecipient(c, st)
    emailed = await reviewMail(c, who.to, 'Bharti: the last review did not finish', 'needs a look',
      '<p>The 36-hour review of Bharti&rsquo;s questions did not finish on the organiser&rsquo;s PC.</p><p style="white-space:pre-line">' + escH(problem) + '</p>'
      + '<p>Bharti keeps working as before. The review tries again at its next time. The run&rsquo;s log is in the folder .bharti-review\\runs on that PC.</p>')
    if (emailed) next.problem_mailed_at = nowIso
  }
  try { await saveReview(c, next) } catch { return c.json({ error: 'Not saved.' }, 500) }
  return c.json({ success: true, emailed })
})

// ---------- Admin -> Bharti -> To review ----------

bh.get('/api/admin/bharti/review', async (c) => {
  let st = await loadReview(c)
  const secret = reviewSecretOk(c) !== 'unset'
  const who = await reviewRecipient(c, st)
  const since = st.last_run_at ? hoursSince(st.last_run_at) : 0
  const overdue = secret && !!st.last_run_at && since >= REVIEW_OVERDUE_HOURS
  const problem = st.problem && (!st.last_run_at || st.problem_at > st.last_run_at) ? { text: st.problem, at: st.problem_at } : null
  // A review that is late is emailed once (the next finished review clears the mark).
  if (overdue && who.to && !st.overdue_mailed_at) {
    const sent = await reviewMail(c, who.to, 'Bharti: no review for ' + Math.floor(since / 24) + ' days', 'late',
      '<p>Claude reviews Bharti&rsquo;s questions every ' + REVIEW_EVERY_HOURS + ' hours from the organiser&rsquo;s PC. The last review finished ' + Math.floor(since / 24) + ' days ago.</p>'
      + '<p>Please check that the PC is on and that Claude is signed in there. The Windows task is called &ldquo;Bharti learns&rdquo;.</p>')
    if (sent) { st = { ...st, overdue_mailed_at: new Date().toISOString() }; try { await saveReview(c, st) } catch { /* it may be sent once more */ } }
  }
  const pub = { reviewed_to: st.reviewed_to, last_run_at: st.last_run_at, last_run: st.last_run, last_summary: st.last_summary, last_count: st.last_count, email: st.email, history: st.history }
  const top = { state: pub, secret, notify: who, overdue, hours_since: Math.floor(since), every_hours: REVIEW_EVERY_HOURS, problem }
  if (!(await ready(c)) || !(await reviewReady(c))) return c.json({ ready: false, command: REVIEW_COMMAND, ...top, waiting: [], decided: [] })
  const all = ((await c.env.DB.prepare(`SELECT s.*, k.question AS note_question, k.answer AS note_answer, k.link AS note_link, k.active AS note_active, k.updated_at AS note_updated_at, k.updated_by AS note_updated_by
      FROM bharti_suggestions s LEFT JOIN bharti_knowledge k ON k.id = s.knowledge_id
      ORDER BY CASE WHEN s.status IN ('proposed', 'approving') THEN 0 ELSE 1 END, s.id DESC LIMIT 120`).all()).results || []) as any[]
  const asked = new Map<number, any>()
  const want = [...new Set(all.flatMap(s => parseList(s.message_ids).map(Number)))].slice(0, 400)
  for (let i = 0; i < want.length; i += 50) {
    const part = want.slice(i, i + 50)
    const rows = ((await c.env.DB.prepare(`SELECT id, chat, surface, question, answer, answered, helpful, created_at FROM bharti_messages WHERE id IN (${part.map(() => '?').join(',')})`).bind(...part).all()).results || []) as any[]
    for (const r of rows) asked.set(Number(r.id), { ...r, answer: String(r.answer || '').slice(0, 700) })
  }
  const open = (s: any) => s.status === 'proposed' || s.status === 'approving'
  const corpus = all.some(open) ? await reviewCorpus(c) : null
  const shape = (s: any) => ({ ...s, sources: parseList(s.sources), message_ids: undefined, asked: parseList(s.message_ids).map(Number).map((id: number) => asked.get(id)).filter(Boolean), has_fill: FILL_RE.test(String(s.answer || '')),
    ...(open(s) ? { unverified: s.kind === 'off' ? [] : unverifiedIn(s.answer, corpus), note_changed: s.kind !== 'new' && noteChangedSince({ updated_at: s.note_updated_at }, s), waited_hours: Math.floor(hoursSince(s.created_at)) } : {}) })
  return c.json({ ready: true, ...top, numbers_checked: corpus !== null || !all.some(open),
    // The draft that has waited longest comes first.
    waiting: all.filter(open).sort((x, y) => Number(x.id) - Number(y.id)).map(shape),
    decided: all.filter(s => s.status === 'approved' || s.status === 'rejected').slice(0, 40).map(shape) })
})

bh.put('/api/admin/bharti/review/settings', async (c) => {
  const b = (await c.req.json().catch(() => ({}))) as any
  const email = String(b?.email ?? '').trim().toLowerCase().slice(0, 160)
  if (email && !EMAIL_RE.test(email)) return c.json({ error: emailProblem(email), field: 'email' }, 400)
  const st = await loadReview(c)
  try { await saveReview(c, { ...st, email }) } catch { return c.json({ error: 'Not saved. Please try again.' }, 500) }
  try { await hooks.audit?.(c, 'bharti.review.settings', 'setting', REVIEW_KEY, { email: email ? 'set' : 'none', by: actorOf(c) }) } catch { /* saved */ }
  return c.json({ success: true, email, notify: await reviewRecipient(c, { ...st, email }) })
})

bh.post('/api/admin/bharti/review/:id/approve', async (c) => {
  if (!(await ready(c))) return notReady(c)
  if (!(await reviewReady(c))) return c.json({ error: 'Run migration 0078 once.', command: REVIEW_COMMAND }, 409)
  const id = Math.floor(Number(c.req.param('id') || 0))
  const s = await c.env.DB.prepare('SELECT * FROM bharti_suggestions WHERE id = ?').bind(id).first() as any
  if (!s) return c.json({ error: 'That draft is not there any more.' }, 404)
  if (s.status === 'approved' || s.status === 'rejected') return c.json({ error: 'Someone has already ' + s.status + ' this draft.', status: s.status }, 409)
  const b = (await c.req.json().catch(() => ({}))) as any
  const by = actorOf(c)
  const kind = String(s.kind || 'new')
  let e: { question: string; answer: string; link: string } | null = null
  if (kind !== 'off') {
    const r = cleanEntry({ question: b?.question ?? s.question, answer: b?.answer ?? s.answer, link: b?.link ?? s.link ?? '' })
    if ('error' in r) return c.json(r, 400)
    if (FILL_RE.test(r.answer)) return c.json({ error: 'The answer still says [FILL]. Write the missing fact in first, or reject the draft.', field: 'answer' }, 400)
    e = r
  }
  const note = s.knowledge_id ? await c.env.DB.prepare('SELECT * FROM bharti_knowledge WHERE id = ?').bind(s.knowledge_id).first() as any : null
  if (kind !== 'new' && !note) return c.json({ error: 'The note this draft changes has been removed. Reject the draft, or add it as a new note.' }, 409)
  // Two things a person must see before the note is written. Each answers 409 with `confirm`;
  // the screen asks, then sends the same approval again with stale_ok / numbers_ok.
  if (kind !== 'new' && noteChangedSince(note, s) && b?.stale_ok !== true) {
    return c.json({ confirm: 'stale', error: 'This note was changed' + (note.updated_by ? ' by ' + line(note.updated_by, 60) : '') + ' after Claude drafted this. Approving replaces the newer words.', note: { question: note.question, answer: note.answer, updated_at: note.updated_at } }, 409)
  }
  if (e) {
    const bad = unverifiedIn(e.answer, await reviewCorpus(c))
    if (bad.length && b?.numbers_ok !== true) return c.json({ confirm: 'numbers', unverified: bad, error: 'Not found on the website summary or in the notes: ' + bad.join(', ') + '. Check ' + (bad.length === 1 ? 'it' : 'them') + ' before Bharti repeats ' + (bad.length === 1 ? 'it' : 'them') + '.' }, 409)
  }
  // One approval only, even with two people on the tab: the row is claimed first.
  const claim = await c.env.DB.prepare("UPDATE bharti_suggestions SET status = 'approving', decided_by = ?, decided_at = datetime('now') WHERE id = ? AND (status = 'proposed' OR (status = 'approving' AND decided_at < datetime('now', '-2 minutes')))").bind(by, id).run()
  if (Number(claim?.meta?.changes || 0) !== 1) return c.json({ error: 'Someone else is approving this draft right now.' }, 409)
  const edited = !!e && (e.question !== s.question || e.answer !== s.answer || (e.link || '') !== (s.link || ''))
  // The note and the draft's "approved" mark are written together or not at all, so a claim
  // that is taken over after two minutes can never add the same note twice.
  let write: any
  if (kind === 'new' && e) {
    const from = parseList(s.message_ids).map(Number).filter((n: number) => n > 0)[0] || null
    write = c.env.DB.prepare("INSERT INTO bharti_knowledge (question, answer, link, active, from_message, updated_by, updated_at) VALUES (?, ?, ?, 1, ?, ?, datetime('now'))").bind(e.question, e.answer, e.link || null, from, by)
  } else if (kind === 'fix' && e) {
    // The words change; whether the note is on or off stays as the team left it.
    write = c.env.DB.prepare("UPDATE bharti_knowledge SET question = ?, answer = ?, link = ?, updated_by = ?, updated_at = datetime('now') WHERE id = ?").bind(e.question, e.answer, e.link || null, by, Number(s.knowledge_id))
  } else {
    write = c.env.DB.prepare("UPDATE bharti_knowledge SET active = 0, updated_by = ?, updated_at = datetime('now') WHERE id = ?").bind(by, Number(s.knowledge_id))
  }
  const finish = c.env.DB.prepare("UPDATE bharti_suggestions SET status = 'approved', question = ?, answer = ?, link = ?, decided_note = ?, decided_at = datetime('now') WHERE id = ? AND status = 'approving'")
    .bind(e ? e.question : s.question, e ? e.answer : s.answer, e ? e.link || null : s.link, edited ? 'edited before approving' : null, id)
  let noteId = Number(s.knowledge_id || 0)
  try {
    const out = await c.env.DB.batch([write, finish]) as any[]
    if (kind === 'new') {
      noteId = Number(out?.[0]?.meta?.last_row_id || 0)
      if (!noteId) noteId = Number(((await c.env.DB.prepare('SELECT id FROM bharti_knowledge WHERE question = ? AND updated_by = ? ORDER BY id DESC LIMIT 1').bind(e!.question, by).first().catch(() => null)) as any)?.id || 0)
      if (noteId) await c.env.DB.prepare('UPDATE bharti_suggestions SET knowledge_id = ? WHERE id = ?').bind(noteId, id).run().catch(() => null)
    }
  } catch (err) {
    await c.env.DB.prepare("UPDATE bharti_suggestions SET status = 'proposed', decided_by = NULL, decided_at = NULL WHERE id = ? AND status = 'approving'").bind(id).run().catch(() => null)
    return c.json({ error: 'The note was not saved. Please try again.' }, 500)
  }
  try {
    if (kind === 'new') await hooks.audit?.(c, 'bharti.knowledge.add', 'bharti_knowledge', noteId, { question: e!.question, by, via: 'review', draft: id })
    else if (kind === 'fix') await hooks.audit?.(c, 'bharti.knowledge.edit', 'bharti_knowledge', noteId, { was: { question: note.question, answer: note.answer, link: note.link, active: note.active }, by, via: 'review', draft: id })
    else await hooks.audit?.(c, 'bharti.knowledge.edit', 'bharti_knowledge', noteId, { was: { active: note.active }, active: 0, by, via: 'review', draft: id })
  } catch { /* saved */ }
  return c.json({ success: true, knowledge_id: noteId, kind, edited, active: kind === 'new' ? 1 : kind === 'off' ? 0 : Number(note.active) })
})

bh.post('/api/admin/bharti/review/:id/reject', async (c) => {
  if (!(await reviewReady(c))) return c.json({ error: 'Run migration 0078 once.', command: REVIEW_COMMAND }, 409)
  const id = Math.floor(Number(c.req.param('id') || 0))
  const b = (await c.req.json().catch(() => ({}))) as any
  // A draft left half-approved (its claim older than two minutes) can be rejected too.
  const r = await c.env.DB.prepare("UPDATE bharti_suggestions SET status = 'rejected', decided_by = ?, decided_note = ?, decided_at = datetime('now') WHERE id = ? AND (status = 'proposed' OR (status = 'approving' AND decided_at < datetime('now', '-2 minutes')))")
    .bind(actorOf(c), line(b?.why, 300) || null, id).run()
  if (Number(r?.meta?.changes || 0) !== 1) return c.json({ error: 'That draft has already been decided.' }, 409)
  try { await hooks.audit?.(c, 'bharti.review.reject', 'bharti_suggestion', id, { by: actorOf(c) }) } catch { /* rejected either way */ }
  return c.json({ success: true })
})

// The number beside "Bharti" on the Admin sidebar (24 Dec 2026): drafts waiting for a decision.
// Six drafts waited four days because the count was only on a tab inside the section. Two small
// reads, no email, and 0 before migration 0078. `alert` says a review is late or did not finish.
bh.get('/api/admin/bharti/review/count', async (c) => {
  let waiting = 0
  try { waiting = Number(((await c.env.DB.prepare("SELECT COUNT(*) AS n FROM bharti_suggestions WHERE status IN ('proposed', 'approving')").first()) as any)?.n || 0) } catch { /* before 0078 */ }
  let alert = ''
  try {
    const st = await loadReview(c)
    if (st.problem && (!st.last_run_at || st.problem_at > st.last_run_at)) alert = 'problem'
    else if (reviewSecretOk(c) !== 'unset' && st.last_run_at && hoursSince(st.last_run_at) >= REVIEW_OVERDUE_HOURS) alert = 'late'
  } catch { /* the count alone */ }
  return c.json({ waiting, alert })
})

// "Test this draft" (24 Dec 2026): ask Bharti one question twice, with her notes as they are
// today and as they would be once this draft is approved, and show both. A new draft is added
// as a note, a fix replaces its note's words, an "off" draft takes its note away. Nothing is
// written: no note, no message row, and the draft stays as it is. The words tested are the
// ones on screen (edited or not), so a wording can be tried before it is approved.
//  - `picked`: the draft was among the facts she was given for this question. When it is not,
//    the draft's question is worded too far from what people ask, and approving changes nothing.
//  - `cited`: she quoted it.
// A fix on a switched-off note is tested as if the note were on, and `note_off` says so.
const TEST_DRAFT = 'K0'   // no real note has id 0
bh.post('/api/admin/bharti/review/:id/test', async (c) => {
  if (!(await reviewReady(c))) return c.json({ error: 'Run migration 0078 once.', command: REVIEW_COMMAND }, 409)
  const id = Math.floor(Number(c.req.param('id') || 0))
  const b = (await c.req.json().catch(() => ({}))) as any
  const s = await c.env.DB.prepare('SELECT * FROM bharti_suggestions WHERE id = ?').bind(id).first() as any
  if (!s) return c.json({ error: 'That draft is not there any more.' }, 404)
  if (s.status !== 'proposed' && s.status !== 'approving') return c.json({ error: 'That draft has already been decided. Use Try Bharti to ask her now.' }, 409)
  const kind = String(s.kind || 'new')
  let e: { question: string; answer: string; link: string } | null = null
  if (kind !== 'off') {
    const r = cleanEntry({ question: b?.question ?? s.question, answer: b?.answer ?? s.answer, link: b?.link ?? s.link ?? '' })
    if ('error' in r) return c.json(r, 400)
    if (FILL_RE.test(r.answer)) return c.json({ error: 'The answer still says [FILL]. Write the missing fact in first, then test it.', field: 'answer' }, 400)
    e = r
  }
  const q = String(b?.q ?? '').replace(/\s+/g, ' ').trim().slice(0, 500) || line(s.question, 300)
  if (q.length < 2) return c.json({ error: 'Type a question to test with.', field: 'q' }, 400)
  const noteId = Number(s.knowledge_id || 0)
  const notes = ((await c.env.DB.prepare('SELECT id, question, answer, link, active FROM bharti_knowledge ORDER BY id').all()).results || []) as any[]
  const note = noteId ? notes.find(k => Number(k.id) === noteId) : null
  if (kind !== 'new' && !note) return c.json({ error: 'The note this draft is about has been removed. Reject the draft.' }, 409)
  const today = notes.filter(k => Number(k.active) === 1).map(noteFact)
  const draftId = kind === 'new' ? TEST_DRAFT : 'K' + noteId
  const after = kind === 'new' ? [...today, noteFact({ id: 0, ...e! })]
    : kind === 'fix' ? [...today.filter(f => f.id !== draftId), noteFact({ id: noteId, ...e! })]
    : today.filter(f => f.id !== draftId)
  const st = await loadSettings(c)
  const ask = (knowledge: Fact[]) => answerQuestion(c, { q, history: [], page: '/', surface: 'site', live: st.live, knowledge })
  let now: Answer, then: Answer
  try { [now, then] = await Promise.all([ask(today), ask(after)]) }
  catch { return c.json({ error: 'Bharti did not answer just now. Try the test again.' }, 502) }
  const side = (r: Answer) => ({ answer: r.answer, answered: r.answered, why: r.why, found: r.found })
  return c.json({ q, kind, now: side(now), draft: { ...side(then),
    // null: she answered with fixed words, so no note is read for this question.
    picked: kind === 'off' ? null : then.picked ? then.picked.includes(draftId) : null,
    cited: kind !== 'off' && then.cites.includes(draftId) },
    note_was_used: kind === 'off' ? (now.picked ? now.picked.includes(draftId) : null) : undefined,
    note_off: kind === 'fix' && Number(note?.active) !== 1, ai: !!c.env?.AI })
})

export default bh
