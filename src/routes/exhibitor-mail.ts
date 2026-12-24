import { Hono } from 'hono'
import { titledName } from '../lib/greet'
import { signInLink, ensureExhibitorAccount } from './marketplace'

// ==================== EXHIBITORS EMAIL ATTENDEES (8 Dec 2026) ====================
//
// The organiser, 8 Dec 2026: IDFC FIRST Bank (and every other exhibitor) should reach the
// startups and other attendees from "their account", "we can limit no of emails they can
// send", then "we should provide interface where they can send emails to selected
// contacts". Asked what the industry does, the answer was: never hand a partner the list;
// let them message people through the platform with the addresses hidden, with a cap, and
// let anyone stop it in one tap. That is what this is.
//
// The exhibitor dashboard, Email attendees (public/static/exhibitor-mail.js):
//  - choose people of its own edition by name, job title, company, "I am a" (startups
//    first), sector and city, or its own booth leads. Never an email address or a number;
//  - write a subject, a message, an optional button with a link, and its own name;
//  - we send it from our address (register@) with the writer's name on it ("Priya Menon
//    from IDFC FIRST Bank via Bharat AI Innovation"), and Reply-To an address the writer
//    picks: the account's own, or another one confirmed with a 6-digit code sent to it
//    (exh_mail_reply), so nobody can point replies at someone else's inbox. An attendee's
//    address reaches the exhibitor only if the attendee replies.
// Sending from the exhibitor's own Gmail or Outlook was asked for next; it needs Google's
// and Microsoft's app checks and each company's IT to allow it (a bank will not), so the
// organiser chose this instead, 8 Dec 2026: "send using register@ ... with their name ...
// and they can select the reply address to their own email id".
// The limits:
//  - a company's emails go out at most DAY_MAX a day (exh_mail_day; the organiser, 8 Dec:
//    "can not send more than 20 email per day"); a bigger email goes out over several days;
//  - a company may email EXH_LIMIT people in an edition (app_settings exh_mail_limit for
//    everyone, exh_mail_limit:<company key> for one company, set in Admin);
//  - one person gets at most PERSON_WEEK such emails in seven days from all companies
//    together (exh_mail_person_week), and the same company at most once in SAME_COMPANY_DAYS;
//  - nobody who unsubscribed, said no to updates, stopped this company or all exhibitors,
//    registered for a campus panel only, has no email, or is on the organising team, or on
//    the company's own team;
//  - we read a company's FIRST email before it goes; once one has gone through, its next
//    emails go straight out. The organiser, 10 Dec 2026: "let exhibitors start sending
//    emails", then, from the ideas after the end-to-end check ("read only each company's
//    first email ... to protect our sending reputation without slowing them down"): "build".
//    Admin -> Exhibitor emails chooses: first only (exh_mail_review unset or 'first'), every
//    email ('on'), or none ('off'). An email being read waits there to be approved or sent
//    back with a note. Admin can stop any email that is going out.
// Who to reach: a company says which sectors, kinds of people, seniority and job title
// words it wants (exh_mail_target:<company key> in app_settings); "Suggested for you" puts
// those people first and says so under each name.
// Opened and clicked: each email carries a 1x1 picture and its button goes through us
// (/exh-mail/o.gif, /exh-mail/go), as the photos email does (routes/photo-tracking.ts):
// admin_audit rows, one per person and kind. A company sees TOTALS only, never who, and
// only once an email has reached STATS_MIN people.
// Sending: the minute clock (exhibitorMailTick in /api/cron/tick), TICK_BATCH a minute,
// 9 am to 9 pm in India. Each person is checked again just before their email goes.
// Every email ends with "Stop emails from <company>" and "Stop all exhibitor emails"
// (/exh-mail/stop, signed per person; List-Unsubscribe with one-click POST too).
//
// The company key: the lowest exhibitors.id with the same company name in the event, so a
// company with several rows (IDFC FIRST Bank has ten) has one limit, one stop list and one
// history whichever of its accounts signs in. Tables: migration 0073_exhibitor_mail.sql.

type Ex = { id: number; company_name: string; booth: string; event_id: number; by: string }
type Hooks = {
  exhibitor?: (c: any) => Promise<{ signedIn: boolean; ex: Ex | null }>
  audit?: (c: any, action: string, entity?: string, entityId?: any, detail?: any, actorOverride?: { actor: string; kind: string }) => Promise<void>
  emailHeader?: (title: string, subtitle: string) => string
  // One Elastic Email transactional call (index.tsx: the key, elasticFetch). ok:false with
  // fatal:true means our own setup is wrong (no key), transient:true that the service is busy
  // or out of reach; either way the clock puts the person back and stops until next minute.
  elastic?: (c: any, payload: any) => Promise<{ ok: boolean; error?: string; fatal?: boolean; transient?: boolean }>
  sender?: (c: any) => Promise<{ email: string; name: string }>
  secret?: (c: any) => string
  // A note to the organisers' inbox (index.tsx teamNetAlert).
  teamAlert?: (c: any, subject: string, rows: [string, string][], link: string) => Promise<void>
  // An ordinary email from us (index.tsx sendAdminEmail), for approved / sent back.
  notify?: (c: any, to: string, subject: string, html: string) => Promise<any>
  adminActor?: (c: any) => string
}
let hooks: Hooks = {}
export function configureExhibitorMail(h: Hooks) { hooks = { ...hooks, ...h } }

const xm = new Hono<{ Bindings: any }>()
export default xm

const SITE = 'https://bharataiinnovation.com'
export const EXH_LIMIT = 50            // people a company may email in an edition, unless Admin says more
export const PERSON_WEEK = 2           // exhibitor emails one person may get in 7 days, all companies together
export const SAME_COMPANY_DAYS = 30    // the same company to the same person: once in this many days
export const PER_EMAIL_MAX = 500       // people in one email
export const TEST_PER_DAY = 10         // "Send me a test", per company per day
export const TICK_BATCH = 20           // emails a minute from the clock
export const DAY_MAX = 20              // emails a company's emails may reach in a day (India time), unless Admin says otherwise
export const CODES_PER_DAY = 5         // reply-address codes a company may ask for in a day
export const CODE_TRIES = 5            // wrong codes before a new one must be asked for
export const CODE_MINUTES = 30         // how long a code works
export const PAGE = 40                 // people per page on the dashboard
const SUBJECT_MAX = 120, BODY_MIN = 30, BODY_MAX = 3000, LINK_MAX = 300, LABEL_MAX = 40, NAME_MAX = 80, TITLE_MAX = 100
const STUCK_MINUTES = 15

const EVENT_NAMES: Record<number, string> = {
  1: 'Bharat AI Innovation 2026 in Mumbai',
  2: 'Bharat AI Innovation 2027 in New Delhi',
}
const eventName = (ev: number) => EVENT_NAMES[ev] || 'Bharat AI Innovation'

// "I am a ..." (attendees.attendee_type, 0063). A startup is also anyone whose sector is
// "Startup / Early stage", because the question is newer than most registrations.
export const WHO: Record<string, string> = {
  startup: 'Startups',
  corporate: 'Business professionals',
  government: 'Government',
  faculty: 'Teachers',
  student: 'Students',
  media: 'Media',
}
const STARTUP_SECTOR = 'Startup / Early stage'

const one = async (c: any, sql: string, ...args: any[]) => (await c.env.DB.prepare(sql).bind(...args).first()) as any
const all = async (c: any, sql: string, ...args: any[]) => (((await c.env.DB.prepare(sql).bind(...args).all()) as any).results || []) as any[]
const run = (c: any, sql: string, ...args: any[]) => c.env.DB.prepare(sql).bind(...args).run()
const escH = (v: any) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const line = (v: unknown, max: number) => String(v ?? '').replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max)
const ints = (v: unknown): number[] => [...new Set((Array.isArray(v) ? v : []).map(Number).filter(n => Number.isInteger(n) && n > 0))]
const inList = (xs: number[]) => xs.length ? xs.join(',') : '0'
const nowIso = () => new Date(Date.now()).toISOString().replace('T', ' ').slice(0, 19)
const isoAgo = (ms: number) => new Date(Date.now() - ms).toISOString().replace('T', ' ').slice(0, 19)
// Midnight in India today, as a UTC time like sent_at, and today's date in India.
export const istDayStart = () => {
  const t = Date.now() + 330 * 60000
  return new Date(t - (t % 86400000) - 330 * 60000).toISOString().replace('T', ' ').slice(0, 19)
}
const istDate = () => new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10)
const EMAIL_RE = /^[^\s@<>"',;:\\]+@[^\s@<>"',;:\\]+\.[a-z]{2,}$/i
const normEmail = (v: unknown) => String(v ?? '').trim().toLowerCase().slice(0, 200)

async function setting(c: any, key: string): Promise<string> {
  try { return String((await one(c, 'SELECT value FROM app_settings WHERE key = ?', key))?.value ?? '') } catch { return '' }
}
async function putSetting(c: any, key: string, value: string) {
  await run(c, 'INSERT INTO app_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', key, value)
}
const numSetting = async (c: any, key: string, dflt: number, min: number, max: number) => {
  const s = (await setting(c, key)).trim()
  const n = Number(s)
  return s !== '' && Number.isInteger(n) && n >= min && n <= max ? n : dflt
}
// 'all': every email is read first. 'first': only a company's first. 'off': none.
// Stored as 'on', 'first' (or nothing) and 'off'.
export type ReviewMode = 'all' | 'first' | 'off'
export const reviewMode = async (c: any): Promise<ReviewMode> => {
  const v = (await setting(c, 'exh_mail_review')).trim()
  return v === 'on' ? 'all' : v === 'off' ? 'off' : 'first'
}
export const reviewOn = async (c: any) => (await reviewMode(c)) === 'all'
// Will this company's next email be read first? In 'first' mode, yes until one of its emails
// has gone through (approved, or sent while nothing was read), in any edition.
export async function needsReview(c: any, company: string): Promise<{ review: boolean; first: boolean }> {
  const mode = await reviewMode(c)
  if (mode !== 'first') return { review: mode === 'all', first: false }
  const through = await one(c, "SELECT 1 AS x FROM exh_mail WHERE lower(trim(company)) = lower(trim(?)) AND status IN ('sending', 'sent') LIMIT 1", company).catch(() => null)
  return { review: !through, first: !through }
}
const personWeek = (c: any) => numSetting(c, 'exh_mail_person_week', PERSON_WEEK, 1, 20)
const defaultLimit = (c: any) => numSetting(c, 'exh_mail_limit', EXH_LIMIT, 0, 100000)
export const dayLimit = (c: any) => numSetting(c, 'exh_mail_day', DAY_MAX, 1, 500)
async function limitFor(c: any, key: number): Promise<number> {
  const own = await setting(c, 'exh_mail_limit:' + key)
  const n = Number(own)
  return own !== '' && Number.isInteger(n) && n >= 0 && n <= 100000 ? n : defaultLimit(c)
}

// The tables exist (0073 ran).
async function ready(c: any): Promise<boolean> {
  try {
    await one(c, 'SELECT id, reply_to FROM exh_mail LIMIT 1')
    await one(c, 'SELECT attendee_id FROM exh_mail_stop LIMIT 1')
    await one(c, 'SELECT email FROM exh_mail_reply LIMIT 1')
    return true
  } catch { return false }
}
const NOT_READY = 'Email attendees is not switched on yet. The Bharat AI Innovation team has been told.'

// ---------- the company ----------

export async function companyKey(c: any, ev: number, name: string, fallback: number): Promise<number> {
  try {
    const r = await one(c, 'SELECT MIN(id) AS k FROM exhibitors WHERE event_id = ? AND lower(trim(company_name)) = lower(trim(?))', ev, name)
    return Number(r?.k) || fallback
  } catch { return fallback }
}
async function companyIds(c: any, ev: number, name: string, key: number): Promise<number[]> {
  try {
    const ids = (await all(c, 'SELECT id FROM exhibitors WHERE event_id = ? AND lower(trim(company_name)) = lower(trim(?))', ev, name)).map(r => Number(r.id))
    return ids.length ? ids : [key]
  } catch { return [key] }
}
async function teamIds(c: any, exIds: number[]): Promise<number[]> {
  try {
    return (await all(c, `SELECT attendee_id FROM exhibitor_team WHERE attendee_id IS NOT NULL AND exhibitor_id IN (${inList(exIds)})`)).map(r => Number(r.attendee_id)).filter(Boolean)
  } catch { return [] }
}
// Never emailed by a company: its own team, and anyone who blocked someone on it (a block
// means neither can message the other; net_blocks, 0072).
async function keepOutIds(c: any, exIds: number[]): Promise<number[]> {
  const team = await teamIds(c, exIds)
  if (!team.length) return team
  try {
    const blocked = (await all(c, `SELECT blocker_id FROM net_blocks WHERE blocked_id IN (${inList(team)})`)).map(r => Number(r.blocker_id)).filter(Boolean)
    return [...new Set([...team, ...blocked])]
  } catch { return team }
}
async function leadIds(c: any, exIds: number[]): Promise<number[]> {
  const out = new Set<number>()
  try { for (const r of await all(c, `SELECT attendee_id FROM exhibitor_leads WHERE exhibitor_id IN (${inList(exIds)})`)) out.add(Number(r.attendee_id)) } catch { /* before 0051 */ }
  try { for (const r of await all(c, `SELECT attendee_id FROM booth_visits WHERE exhibitor_id IN (${inList(exIds)})`)) out.add(Number(r.attendee_id)) } catch { /* no visits table */ }
  return [...out].filter(Boolean)
}

type Co = { ex: Ex; key: number; ids: number[]; event: number; company: string }
// The signed-in dashboard account's company, or the answer to send back.
async function companyOf(c: any): Promise<{ co: Co | null; res: Response | null }> {
  const who = hooks.exhibitor ? await hooks.exhibitor(c).catch(() => ({ signedIn: false, ex: null })) : { signedIn: false, ex: null }
  if (!who.signedIn) return { co: null, res: c.json({ error: 'Please sign in again.' }, 401) }
  if (!who.ex) return { co: null, res: c.json({ eligible: false }) }
  const ex = who.ex
  const event = Number(ex.event_id) || 1
  const key = await companyKey(c, event, ex.company_name, Number(ex.id))
  const ids = await companyIds(c, event, ex.company_name, key)
  return { co: { ex, key, ids, event, company: String(ex.company_name || '').trim() }, res: null }
}

async function usedBy(c: any, co: { key: number; event: number }): Promise<number> {
  const r = await one(c, "SELECT COUNT(*) AS n FROM exh_mail_to WHERE event_id = ? AND exhibitor_id = ? AND status IN ('queued', 'sending', 'sent')", co.event, co.key)
  return Number(r?.n) || 0
}
// Emails of this company that went out today (India time), and those still to go.
async function sentToday(c: any, key: number): Promise<number> {
  const r = await one(c, "SELECT COUNT(*) AS n FROM exh_mail_to WHERE exhibitor_id = ? AND status IN ('sending', 'sent') AND sent_at >= ?", key, istDayStart())
  return Number(r?.n) || 0
}
async function stillToGo(c: any, key: number): Promise<number> {
  const r = await one(c, "SELECT COUNT(*) AS n FROM exh_mail_to t JOIN exh_mail m ON m.id = t.mail_id WHERE t.exhibitor_id = ? AND t.status = 'queued' AND m.status IN ('review', 'sending')", key)
  return Number(r?.n) || 0
}

// ---------- where replies go ----------

// The account's own address, then every other address the company confirmed with a code.
async function replyOptions(c: any, co: Co): Promise<string[]> {
  const mine = normEmail(co.ex.by)
  const out = EMAIL_RE.test(mine) ? [mine] : []
  try {
    for (const r of await all(c, 'SELECT email FROM exh_mail_reply WHERE exhibitor_id = ? AND verified_at IS NOT NULL ORDER BY verified_at, email', co.key)) {
      const e = normEmail(r.email)
      if (e && !out.includes(e)) out.push(e)
    }
  } catch { /* before 0073 */ }
  return out
}
async function pickReply(c: any, co: Co, asked: unknown): Promise<{ email: string; error: string }> {
  const options = await replyOptions(c, co)
  const want = normEmail(asked)
  if (!want) return options[0] ? { email: options[0], error: '' } : { email: '', error: 'Please add an email address for replies first.' }
  if (options.includes(want)) return { email: want, error: '' }
  return { email: '', error: 'Please confirm that reply address first: we email it a 6-digit code.' }
}
const sixDigits = () => { const a = new Uint32Array(1); crypto.getRandomValues(a); return String(a[0] % 1000000).padStart(6, '0') }

// ---------- who the company wants to reach ----------

export type Target = { sectors: string[]; who: string[]; levels: string[]; words: string[] }
export const LEVELS: Record<string, string> = { top: 'Founders and company heads', head: 'Directors and heads of a team' }
export const TARGET_SECTORS = 8, TARGET_WORDS = 5
const WORD_RE = /^[\p{L}\p{N}][\p{L}\p{N} &+.\/-]{1,29}$/u
const strings = (v: unknown): string[] => (Array.isArray(v) ? v : typeof v === 'string' ? v.split(',') : []).map(x => line(x, 80)).filter(Boolean)
const uniq = (xs: string[]) => { const seen = new Set<string>(); return xs.filter(x => { const k = x.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true }) }
// What was saved, read leniently (anything odd is dropped).
function cleanTarget(src: any): Target {
  return {
    sectors: uniq(strings(src?.sectors)).slice(0, TARGET_SECTORS),
    who: uniq(strings(src?.who)).filter(k => Object.prototype.hasOwnProperty.call(WHO, k)),
    levels: uniq(strings(src?.levels)).filter(k => Object.prototype.hasOwnProperty.call(LEVELS, k)),
    words: uniq(strings(src?.words)).filter(w => WORD_RE.test(w)).slice(0, TARGET_WORDS),
  }
}
export async function targetFor(c: any, key: number): Promise<Target> {
  const raw = await setting(c, 'exh_mail_target:' + key)
  if (!raw) return cleanTarget(null)
  try { return cleanTarget(JSON.parse(raw)) } catch { return cleanTarget(null) }
}
const hasTarget = (t: Target) => t.sectors.length + t.who.length + t.levels.length + t.words.length > 0

// ---------- who may be emailed ----------

// The people of an edition this company may email at all. Ids are numbers we checked,
// written into the SQL; nothing from a request is put in it.
function audienceSql(co: Co, team: number[]): string {
  return `a.event_id = ${co.event}
    AND COALESCE(a.main_event, 1) = 1
    AND a.email IS NOT NULL AND TRIM(a.email) <> '' AND a.email NOT LIKE '%@no-email.invalid'
    AND a.unsubscribed_at IS NULL AND (a.marketing_consent IS NULL OR a.marketing_consent = 1)
    AND COALESCE(a.badge_type, '') <> 'Organiser'
    AND lower(COALESCE(a.role, '')) NOT IN ('organizer', 'organiser', 'admin', 'staff')
    AND a.id NOT IN (SELECT attendee_id FROM exh_mail_stop WHERE exhibitor_id IN (0, ${co.key}))
    AND a.id NOT IN (${inList(team)})`
}
// When this company last emailed the person (queued or sent) within SAME_COMPANY_DAYS.
function recentSql(co: Co): string {
  return `(SELECT MAX(COALESCE(t.sent_at, m.created_at)) FROM exh_mail_to t JOIN exh_mail m ON m.id = t.mail_id
    WHERE t.attendee_id = a.id AND t.exhibitor_id = ${co.key} AND t.status IN ('queued', 'sending', 'sent')
      AND (t.status <> 'sent' OR t.sent_at > datetime('now', '-${SAME_COMPANY_DAYS} days')))`
}

type Filters = { q: string; who: string; sector: string; city: string; leads: boolean }
function readFilters(src: any): Filters {
  return {
    q: line(src?.q, 80).toLowerCase(),
    who: Object.prototype.hasOwnProperty.call(WHO, String(src?.who || '')) ? String(src.who) : '',
    sector: line(src?.sector, 80),
    city: line(src?.city, 60).toLowerCase(),
    leads: src?.leads === true || src?.leads === '1' || src?.leads === 'true',
  }
}
function filterSql(f: Filters, leads: number[]): { sql: string; args: any[] } {
  const parts: string[] = [], args: any[] = []
  if (f.q) {
    parts.push("(lower(a.name) LIKE ? OR lower(COALESCE(a.job_title, '')) LIKE ? OR lower(COALESCE(a.company, '')) LIKE ?)")
    const like = '%' + f.q.replace(/[%_]/g, '') + '%'
    args.push(like, like, like)
  }
  if (f.who === 'startup') { parts.push("(a.attendee_type = 'startup' OR a.industry = ?)"); args.push(STARTUP_SECTOR) }
  else if (f.who) { parts.push('a.attendee_type = ?'); args.push(f.who) }
  if (f.sector) { parts.push('a.industry = ?'); args.push(f.sector) }
  if (f.city) { parts.push("lower(COALESCE(a.city, '')) LIKE ?"); args.push('%' + f.city.replace(/[%_]/g, '') + '%') }
  if (f.leads) parts.push(`a.id IN (${inList(leads)})`)
  return { sql: parts.length ? ' AND ' + parts.join(' AND ') : '', args }
}

const personOut = (r: any, leads: Set<number>) => ({
  id: Number(r.id), name: String(r.name || ''), job_title: String(r.job_title || ''), company: String(r.company || ''),
  who: WHO[String(r.attendee_type || '')] ? String(r.attendee_type) : (r.industry === STARTUP_SECTOR ? 'startup' : ''),
  sector: String(r.industry || ''), city: String(r.city || ''),
  photo: /^\/api\/uploads\//.test(String(r.avatar_url || '')) ? String(r.avatar_url) : '',
  lead: leads.has(Number(r.id)),
  emailed: r.recent ? String(r.recent).slice(0, 10) : '',
})

// ---------- who to email first ----------
//
// "Suggested for you". The organiser, 10 Dec 2026: "build a recommender system so that they
// get recommendations to who they should send emails". Each person gets points, and the
// reasons in plain words, strongest first. From what people did, in this edition or an
// earlier one (an earlier person is found again by their email):
//  - visited the booth or had their badge scanned (exhibitor_leads, booth_visits);
//  - asked about one of the company's products on the AI Marketplace (mp_inquiries);
//  - asked to meet or connect with the company's team, or agreed to (meetings, connections).
// And from fit: the sectors the company sells to (its marketplace listings), or else the
// sectors and kinds of people who already showed interest in it; interests that match its
// listings' tags; people who said they are buying or looking for partners; founders and
// heads; people who came to the event, or to an earlier one; people using the app.
// Never the "Interested" tap (net_interest): nobody is told about it until both tap.
// The same people as the list (audienceSql), less anyone the company emailed lately and
// anyone who has had their exhibitor emails for the week (they would be left out anyway).
//
// Checked on the masked copy of production, 10 Dec 2026: when buying, founder, came and the
// rest counted as much as a booth visit, the 50 companies' lists held only 240 people, the
// same 40 in every list, and those 40 would have had their 2 a week at once. So what ties a
// person to THIS company (PTS) decides the order; the rest (GENERAL) only breaks ties, capped
// at GENERAL_CAP, with a small shuffle of the company's own (jitter) so two companies with
// nothing else to go on are not shown the same people. Someone other companies emailed in
// the last 30 days goes down a little for each email.
// The company's own choice (Target: sectors, kinds of people, seniority, job title words)
// counts as a tie to it, a little above what we worked out from its listings and visitors.
export const SUGGEST_MAX = 40
const SUGGEST_POOL = 300
export const PTS = { booth: 60, enquiry: 50, meeting: 40, connect: 30, sector: 20, interest: 15, type: 10,
  // What the company itself chose (Target): a little above what we worked out for it.
  want_sector: 25, want_word: 20, want_who: 15, want_level: 12 }
export const GENERAL = { buying: 5, senior: 4, head: 3, partner: 3, came: 3, active: 2, photo: 1 }
const GENERAL_CAP = 10
const OTHERS_EMAIL_PENALTY = 4
// 0 to 1, the same for a company and a person every time, different between companies.
export const jitter = (key: number, id: number) => { let h = (Math.imul(key ^ 0x9e3779b1, 0x85ebca6b) ^ Math.imul(id, 0xc2b2ae35)) >>> 0; h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d) >>> 0; h ^= h >>> 12; return (h % 1000) / 1000 }
const EVENT_PLACES: Record<number, string> = { 1: 'Mumbai', 2: 'New Delhi' }
// AI Marketplace sectors (the listing form) in the words of the registration form.
const MARKET_SECTORS: Record<string, string[]> = {
  aerospace: ['Aerospace & Defence'], defense: ['Aerospace & Defence'], agriculture: ['Agriculture & Agritech'],
  automotive: ['Automotive'], banking: ['Banking & Financial Services'], 'financial services': ['Banking & Financial Services'],
  insurance: ['Insurance'], biotech: ['Pharma & Life Sciences'], pharma: ['Pharma & Life Sciences'],
  healthcare: ['Healthcare & Hospitals'], chemicals: ['Manufacturing'], manufacturing: ['Manufacturing'], mining: ['Manufacturing'],
  construction: ['Real Estate & Construction'], 'real estate': ['Real Estate & Construction'],
  'consumer goods': ['Retail & E-commerce'], retail: ['Retail & E-commerce'], 'food & beverage': ['Retail & E-commerce'],
  cybersecurity: ['IT Services & Consulting', 'Software & SaaS'], education: ['Education & Academia'],
  energy: ['Energy & Utilities'], utilities: ['Energy & Utilities'], entertainment: ['Media & Entertainment'],
  'media & publishing': ['Media & Entertainment'], government: ['Government & Public Sector'],
  legal: ['Consulting & Professional Services'], logistics: ['Logistics & Supply Chain'],
  transportation: ['Logistics & Supply Chain'], airline: ['Logistics & Supply Chain'], telecom: ['Telecom'],
}
const NOT_A_SECTOR = new Set(['industry agnostic', 'other', 'others', 'all', 'any'])
const NOT_A_KEYWORD = new Set(['ai', 'other', 'others', 'artificial intelligence', 'technology', 'tech', 'software', 'industry agnostic'])
// Founders and company heads, then directors and heads of a team: the job title, read the
// way the audience report reads it (seniorityOf in index.tsx), students and teachers first.
const NOT_SENIOR = /\b(student|scholar|intern|trainee|graduand|professor|lecturer|faculty)\b/
const TOP_TITLE = /\b(founder|co-?founder|owner|proprietor|promoter|chairman|chairperson|chairwoman|partner|ceo|cto|cio|coo|cfo|cmo|cdo|cso|chro|cxo|md|managing director|chief)\b|(?<!vice\s)\bpresident\b/
const HEAD_TITLE = /\b(vp|avp|evp|svp|vice president|director|head)\b/
const WHO_ONE: Record<string, string> = { startup: 'A startup', corporate: 'A business professional', government: 'In government', faculty: 'A teacher', student: 'A student', media: 'In the media' }
const whoOf = (r: any) => (WHO[String(r.attendee_type || '')] ? String(r.attendee_type) : (r.industry === STARTUP_SECTOR ? 'startup' : ''))
const escRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

type Signals = {
  hits: Map<number, Map<string, number>>  // person of this edition -> reason -> points
  sell: string[]                           // sectors the company sells to (its listings)
  like: string[]                           // sectors of people who showed interest in it
  likeWho: string[]                        // kinds of people who showed interest in it
  keywords: string[]                       // its listings' tags, to match interests with
  want: Target                             // who the company said it wants to reach
}
export async function signalsFor(c: any, co: Co): Promise<Signals> {
  const out: Signals = { hits: new Map(), sell: [], like: [], likeWho: [], keywords: [], want: await targetFor(c, co.key) }
  // The company in every edition.
  let ex: { id: number; ev: number }[] = []
  try { ex = (await all(c, 'SELECT id, event_id FROM exhibitors WHERE lower(trim(company_name)) = lower(trim(?))', co.company)).map(r => ({ id: Number(r.id), ev: Number(r.event_id) || 1 })) } catch { ex = [] }
  const exIds = [...new Set([...co.ids, ...ex.map(x => x.id)])]
  // What people did: attendee ids of any edition, with the reason.
  const raw: { src: number; pts: number; why: (ev: number) => string }[] = []
  const add = (src: unknown, pts: number, why: (ev: number) => string) => { if (Number(src) > 0) raw.push({ src: Number(src), pts, why }) }
  const booth = (ev: number) => (ev === co.event ? 'Visited your booth' : 'Visited your booth in ' + (EVENT_PLACES[ev] || 'an earlier edition'))
  try { for (const r of await all(c, `SELECT attendee_id FROM exhibitor_leads WHERE exhibitor_id IN (${inList(exIds)})`)) add(r.attendee_id, PTS.booth, booth) } catch { /* before 0051 */ }
  try { for (const r of await all(c, `SELECT attendee_id FROM booth_visits WHERE exhibitor_id IN (${inList(exIds)})`)) add(r.attendee_id, PTS.booth, booth) } catch { /* no visits table */ }
  let team: number[] = []
  try { team = (await all(c, `SELECT attendee_id FROM exhibitor_team WHERE attendee_id IS NOT NULL AND exhibitor_id IN (${inList(exIds)})`)).map(r => Number(r.attendee_id)).filter(Boolean) } catch { team = [] }
  if (team.length) {
    const ours = new Set(team)
    try {
      for (const r of await all(c, `SELECT requester_id AS a, requestee_id AS b, status FROM meetings WHERE status IN ('pending', 'accepted') AND (requester_id IN (${inList(team)}) OR requestee_id IN (${inList(team)}))`)) {
        if (!ours.has(Number(r.a))) add(r.a, PTS.meeting, () => 'Asked to meet your team')
        else if (r.status === 'accepted' && !ours.has(Number(r.b))) add(r.b, PTS.meeting, () => 'Agreed to meet your team')
      }
    } catch { /* no meetings table */ }
    try {
      for (const r of await all(c, `SELECT from_attendee_id AS a, to_attendee_id AS b, status FROM connections WHERE status IN ('pending', 'accepted') AND (from_attendee_id IN (${inList(team)}) OR to_attendee_id IN (${inList(team)}))`)) {
        if (!ours.has(Number(r.a))) add(r.a, PTS.connect, () => (r.status === 'accepted' ? 'Connected with your team' : 'Asked to connect with your team'))
        else if (r.status === 'accepted' && !ours.has(Number(r.b))) add(r.b, PTS.connect, () => 'Connected with your team')
      }
    } catch { /* no connections table */ }
  }
  // Their marketplace listings: what they sell, and to which sectors.
  // An account counts as the company's when the dashboard would open the company for it: linked
  // to one of its rows, or its email is one of its booth contacts' (resolveExhibitor).
  const listingWhere = `(l.exhibitor_id IN (${inList(exIds)}) OR l.company_id IN (SELECT id FROM mp_companies WHERE exhibitor_id IN (${inList(exIds)})
    OR (TRIM(COALESCE(email, '')) <> '' AND lower(trim(email)) IN (SELECT lower(trim(contact_email)) FROM exhibitors WHERE id IN (${inList(exIds)}) AND TRIM(COALESCE(contact_email, '')) <> ''))))`
  try {
    const sell = new Set<string>(), kw = new Map<string, string>()
    for (const l of await all(c, `SELECT l.target_industry, l.tags, l.ai_category FROM mp_listings l WHERE ${listingWhere} AND COALESCE(l.status, '') <> 'rejected'`)) {
      for (const s of String(l.target_industry || '').split(',').map(x => x.trim()).filter(Boolean)) {
        const k = s.toLowerCase()
        if (NOT_A_SECTOR.has(k)) continue
        for (const m of MARKET_SECTORS[k] || [s.slice(0, 80)]) sell.add(m)
      }
      for (const t of [l.tags, l.ai_category].join(',').split(',').map(x => x.trim()).filter(Boolean)) {
        const k = t.toLowerCase()
        if (k.length >= 3 && k.length <= 40 && !NOT_A_KEYWORD.has(k) && !kw.has(k)) kw.set(k, t)
      }
    }
    out.sell = [...sell].slice(0, 10)
    out.keywords = [...kw.values()].slice(0, 8)
  } catch { /* before the marketplace */ }
  // Who asked about a product: found by their email in this edition.
  try {
    for (const r of await all(c, `SELECT a.id, MIN(l.product_name) AS p FROM mp_inquiries q JOIN mp_listings l ON l.id = q.listing_id
        JOIN attendees a ON a.event_id = ${co.event} AND lower(a.email) = lower(trim(q.inquirer_email))
        WHERE ${listingWhere} GROUP BY a.id`)) {
      const p = line(r.p, 60)
      add(r.id, PTS.enquiry, () => (p ? 'Asked about ' + p : 'Asked about your products'))
    }
  } catch { /* before the marketplace */ }
  if (!raw.length) return out
  // Each of those people in this edition, and what they are like.
  const srcIds = [...new Set(raw.map(x => x.src))]
  const found = new Map<number, { ev: number; cur: number[]; industry: string; who: string }>()
  for (let i = 0; i < srcIds.length; i += 400) {
    const part = srcIds.slice(i, i + 400)
    try {
      for (const r of await all(c, `SELECT s.id AS src, s.event_id AS ev, s.industry, s.attendee_type, cur.id AS cur FROM attendees s
          LEFT JOIN attendees cur ON cur.event_id = ${co.event} AND cur.id <> s.id AND TRIM(COALESCE(s.email, '')) <> '' AND lower(cur.email) = lower(s.email)
          WHERE s.id IN (${inList(part)})`)) {
        const src = Number(r.src)
        const f = found.get(src) || { ev: Number(r.ev) || 1, cur: Number(r.ev) === co.event ? [src] : [], industry: String(r.industry || ''), who: whoOf(r) }
        if (Number(r.cur) && !f.cur.includes(Number(r.cur))) f.cur.push(Number(r.cur))
        found.set(src, f)
      }
    } catch { /* keep what was found */ }
  }
  for (const x of raw) {
    const f = found.get(x.src)
    if (!f) continue
    const why = x.why(f.ev)
    for (const cur of f.cur) {
      const m = out.hits.get(cur) || new Map<string, number>()
      if (!m.has(why)) m.set(why, x.pts)
      out.hits.set(cur, m)
    }
  }
  // Sectors and kinds of people who showed interest, once there are three such people.
  const people = [...found.values()]
  if (people.length >= 3) {
    const top = (pick: (f: typeof people[number]) => string, share: number, max: number) => {
      const n = new Map<string, number>()
      for (const f of people) { const k = pick(f); if (k && k !== 'Other') n.set(k, (n.get(k) || 0) + 1) }
      return [...n.entries()].filter(([, k]) => k >= 2 && k / people.length >= share).sort((a, b) => b[1] - a[1]).slice(0, max).map(([s]) => s)
    }
    out.like = top(f => f.industry, 0.2, 4)
    out.likeWho = top(f => f.who, 0.3, 2)
  }
  return out
}

// Points and reasons for one person: what ties them to this company (fit), and the rest
// (general, capped), each with its reasons, strongest first.
export function scorePerson(r: any, s: Signals, event: number, monthAgo: string): { fit: number; general: number; why: string[] } {
  const fit: [number, string][] = [], gen: [number, string][] = []
  const id = Number(r.id)
  for (const [w, p] of s.hits.get(id) || []) fit.push([p, w])
  const sector = String(r.industry || '')
  if (sector && s.want.sectors.includes(sector)) fit.push([PTS.want_sector, 'Works in ' + sector + ', a sector you chose'])
  else if (sector && s.sell.includes(sector)) fit.push([PTS.sector, 'Works in ' + sector + ', a sector you sell to'])
  else if (sector && s.like.includes(sector)) fit.push([PTS.sector, 'Works in ' + sector + ', like others who showed interest in you'])
  const interests = String(r.interests || '').toLowerCase()
  const kw = interests ? s.keywords.find(k => new RegExp('(^|[^a-z0-9])' + escRe(k.toLowerCase()) + '($|[^a-z0-9])').test(interests)) : ''
  if (kw) fit.push([PTS.interest, 'Interested in ' + kw])
  const who = whoOf(r)
  if (who && s.want.who.includes(who)) fit.push([PTS.want_who, (WHO_ONE[who] || 'Someone') + ', as you chose'])
  else if (who && s.likeWho.includes(who)) fit.push([PTS.type, (WHO_ONE[who] || 'Someone') + ', like others who showed interest in you'])
  const goals = String(r.networking_goals || '').toLowerCase().split(',').map(g => g.trim())
  if (goals.includes('buying')) gen.push([GENERAL.buying, 'Looking to buy'])
  const title = String(r.job_title || '').toLowerCase().replace(/[._/|]/g, ' ')
  const word = title ? s.want.words.find(w => new RegExp('(^|[^a-z0-9])' + escRe(w.toLowerCase().replace(/[._/|]/g, ' ').trim()) + '($|[^a-z0-9])').test(title)) : ''
  if (word) fit.push([PTS.want_word, 'Job title has "' + word + '"'])
  if (title && !NOT_SENIOR.test(title)) {
    if (TOP_TITLE.test(title)) {
      if (s.want.levels.includes('top')) fit.push([PTS.want_level, 'Founder or company head, as you chose'])
      else gen.push([GENERAL.senior, 'Founder or company head'])
    } else if (HEAD_TITLE.test(title)) {
      if (s.want.levels.includes('head')) fit.push([PTS.want_level, 'Director or head of a team, as you chose'])
      else gen.push([GENERAL.head, 'Director or head of a team'])
    }
  }
  if (goals.includes('partner')) gen.push([GENERAL.partner, 'Looking for partners'])
  if (r.checked_in_at) gen.push([GENERAL.came, 'Came to the event'])
  else if (Number(r.came_ev) && Number(r.came_ev) !== event) gen.push([GENERAL.came, 'Came to Bharat AI in ' + (EVENT_PLACES[Number(r.came_ev)] || 'an earlier edition')])
  if (r.last_login_at && String(r.last_login_at) >= monthAgo) gen.push([GENERAL.active, 'Used the app this month'])
  fit.sort((a, b) => b[0] - a[0]); gen.sort((a, b) => b[0] - a[0])
  const photo = /^\/api\/uploads\//.test(String(r.avatar_url || '')) ? GENERAL.photo : 0
  return {
    fit: fit.reduce((n, w) => n + w[0], 0),
    general: (fit.length || gen.length) ? Math.min(GENERAL_CAP, gen.reduce((n, w) => n + w[0], 0) + photo) : 0,
    why: [...fit, ...gen].map(w => w[1]),
  }
}

// ---------- the email ----------

export type Draft = { subject: string; body: string; link_url: string; link_label: string; sign_name: string; sign_title: string }
export function readDraft(b: any): { draft: Draft; error: string } {
  const subject = line(b?.subject, 1000)
  const body = String(b?.body ?? '').replace(/\r\n?/g, '\n').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim()
  const link = String(b?.link_url ?? '').trim()
  const label = line(b?.link_label, 200)
  const sign_name = line(b?.sign_name, 200)
  const sign_title = line(b?.sign_title, 300)
  const draft: Draft = { subject, body, link_url: link, link_label: label || (link ? 'Find out more' : ''), sign_name, sign_title }
  if (subject.length < 5) return { draft, error: 'Please write a subject (at least 5 letters).' }
  if (subject.length > SUBJECT_MAX) return { draft, error: `Please keep the subject under ${SUBJECT_MAX} letters.` }
  if (body.length < BODY_MIN) return { draft, error: `Please write your message (at least ${BODY_MIN} letters).` }
  if (body.length > BODY_MAX) return { draft, error: `Please keep the message under ${BODY_MAX} letters.` }
  if (link) {
    let u: URL | null = null
    try { u = new URL(link) } catch { u = null }
    if (!u || u.protocol !== 'https:' || !u.hostname.includes('.') || link.length > LINK_MAX) return { draft, error: 'The link must be a full web address starting with https://' }
    draft.link_url = u.toString()
  }
  if (label.length > LABEL_MAX) return { draft, error: `Please keep the button words under ${LABEL_MAX} letters.` }
  if (sign_name.length < 2) return { draft, error: 'Please write your name, so people know who the email is from.' }
  if (sign_name.length > NAME_MAX) return { draft, error: `Please keep your name under ${NAME_MAX} letters.` }
  if (sign_title.length > TITLE_MAX) return { draft, error: `Please keep your job title under ${TITLE_MAX} letters.` }
  return { draft, error: '' }
}

// A name for a From header: no quotes, brackets, commas or line breaks.
const headerName = (s: string) => String(s || '').replace(/["<>,;:\\()\[\]@\r\n]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 70)
// "Priya Menon from IDFC FIRST Bank via Bharat AI Innovation": the writer first, as the
// organiser asked; the company and our name after it, because the address is ours.
export function fromName(m: { sign_name?: string; company: string }): string {
  const who = headerName(m.sign_name || '').slice(0, 40)
  const co = headerName(m.company).slice(0, 50)
  return (who ? who + ' from ' : '') + co + ' via Bharat AI Innovation'
}

function paragraphs(text: string): string {
  return text.split(/\n{2,}/).map(p =>
    `<p style="font-size:15px;line-height:1.65;margin:0 0 14px">${escH(p).replace(/\n/g, '<br>')}</p>`).join('')
}

export function exhMailHTML(o: { header: string; company: string; event: number; name: string; draft: Draft; stopOne: string; stopAll: string; open?: string; click?: string }): string {
  const d = o.draft
  const n = titledName(o.name)
  const greet = n ? `Dear ${n},` : 'Hello,'
  let host = ''
  try { host = d.link_url ? new URL(d.link_url).hostname.replace(/^www\./, '') : '' } catch { host = '' }
  const button = d.link_url
    ? `<p style="margin:6px 0 4px;text-align:center"><a href="${escH(o.click || d.link_url)}" style="display:inline-block;padding:13px 26px;background:#C84F00;color:#fff;text-decoration:none;border-radius:10px;font-weight:bold;font-size:15px">${escH(d.link_label || 'Find out more')}</a></p>
       <p style="margin:0 0 18px;text-align:center;font-size:12px;color:#6b7280">Opens ${escH(host)}</p>`
    : ''
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;background:#f6f7fb;padding:24px 12px;font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#1e2140">
  <div style="max-width:600px;margin:0 auto;background:#fff;border-radius:14px;overflow:hidden;border:1px solid #e7e9f5">
    ${o.header}
    <div style="padding:26px 26px 8px">
      <p style="margin:0 0 18px;font-size:12px;letter-spacing:.04em;text-transform:uppercase;color:#6b7280">A message from <strong style="color:#1e2140">${escH(o.company)}</strong></p>
      <p style="font-size:15px;line-height:1.65;margin:0 0 14px">${escH(greet)}</p>
      ${paragraphs(d.body)}
      ${button}
      <p style="font-size:15px;line-height:1.65;margin:8px 0 4px">${escH(d.sign_name)}</p>
      <p style="font-size:14px;line-height:1.5;margin:0 0 18px;color:#555">${escH([d.sign_title, o.company].filter(Boolean).join(', '))}</p>
      <p style="font-size:13px;line-height:1.6;margin:0 0 22px;padding:12px 14px;background:#f6f7fb;border-radius:10px;color:#444">Reply to this email to write to ${escH(d.sign_name)} at ${escH(o.company)} directly.</p>
    </div>
    <div style="padding:16px 26px 22px;border-top:1px solid #eef0f6">
      <p style="margin:0;font-size:11px;line-height:1.6;color:#888">${escH(o.company)} sent this through Bharat AI Innovation to people who registered for ${escH(eventName(o.event))}. We have not given ${escH(o.company)} your email address: they see it only if you reply.<br>
      <a href="${escH(o.stopOne)}" style="color:#888">Stop emails from ${escH(o.company)}</a> &middot; <a href="${escH(o.stopAll)}" style="color:#888">Stop all exhibitor emails</a></p>
    </div>
  </div>${o.open ? `<img src="${escH(o.open)}" width="1" height="1" alt="" style="display:block;width:1px;height:1px;border:0;margin:0;padding:0">` : ''}
</body></html>`
}

async function hmac(secret: string, text: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(text))
  return [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 32)
}
const stopSecret = (c: any) => (hooks.secret ? hooks.secret(c) : '') || String(c.env?.SESSION_SECRET || c.env?.SIGNING_SECRET || c.env?.ADMIN_SECRET || '') || 'exh-mail'
export async function stopSig(c: any, attendeeId: number, key: number) { return hmac(stopSecret(c), `exhstop:${attendeeId}:${key}`) }
async function stopUrl(c: any, attendeeId: number, key: number) {
  return `${SITE}/exh-mail/stop?a=${attendeeId}&x=${key}&t=${await stopSig(c, attendeeId, key)}`
}

function headerFor(co: { company: string; event: number }) {
  return hooks.emailHeader ? hooks.emailHeader(escH(co.company), escH('A message sent through ' + eventName(co.event).replace(/ in .*/, ''))) : ''
}

// ---------- opened, and clicked the button ----------
//
// As the photos email does it (routes/photo-tracking.ts): admin_audit rows, entity
// 'exh_mail_to', entity_id the recipient row, one per person and kind, detail {n, last}.
// Rough by nature: some mail apps block pictures, Apple Mail loads them for everyone, and a
// company's mail scanner may follow a link. A click also counts as an open. The address a
// click goes on to is read from the email in our database, never from the link.
export const OPENED = 'exh_mail.opened', CLICKED = 'exh_mail.clicked'
const MARK_ENTITY = 'exh_mail_to'
const MARKS_FROM = 'exh_mail_marks_from'   // the first email (id) that carried the marks
export const STATS_MIN = 5                 // a company sees totals once an email reached this many
const GIF = Uint8Array.from(atob('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'), ch => ch.charCodeAt(0))
const NOT_A_READER = /bot|crawl|spider|scan|preview|monitor|curl|wget|python|headless|fetch|safelinks|proofpoint|mimecast|barracuda/i
export async function markSig(c: any, tid: number) { return hmac(stopSecret(c), `exhmark:${tid}`) }
async function markUrls(c: any, tid: number) {
  const t = await markSig(c, tid)
  return { open: `${SITE}/exh-mail/o.gif?i=${tid}&t=${t}`, click: `${SITE}/exh-mail/go?i=${tid}&t=${t}` }
}
async function markTarget(c: any): Promise<number> {
  const tid = Number(c.req.query('i')), t = String(c.req.query('t') || '')
  if (!Number.isInteger(tid) || tid < 1 || !/^[0-9a-f]{32}$/.test(t)) return 0
  return t === await markSig(c, tid) ? tid : 0
}
async function mark(c: any, action: string, tid: number): Promise<void> {
  const at = nowIso()
  try {
    const row = await one(c, 'SELECT id, detail FROM admin_audit WHERE action = ? AND entity = ? AND entity_id = ? ORDER BY id LIMIT 1', action, MARK_ENTITY, String(tid))
    if (row) {
      let n = 1
      try { n = Number(JSON.parse(row.detail || '{}').n) || 1 } catch { /* not JSON */ }
      await run(c, 'UPDATE admin_audit SET detail = ? WHERE id = ?', JSON.stringify({ n: n + 1, last: at }), row.id)
    } else {
      await run(c, "INSERT INTO admin_audit (actor, actor_kind, action, entity, entity_id, detail) VALUES ('recipient', 'public', ?, ?, ?, ?)", action, MARK_ENTITY, String(tid), JSON.stringify({ n: 1, last: at }))
    }
  } catch { /* a mark that cannot be written is lost; the picture and the link still answer */ }
}
// People who opened (or clicked, which is also an open) and who clicked, for each email.
async function marksByMail(c: any, mailIds: number[]): Promise<Map<number, { opened: number; clicked: number }>> {
  const out = new Map<number, { opened: number; clicked: number }>()
  if (!mailIds.length) return out
  try {
    for (const r of await all(c, `SELECT t.mail_id AS id, COUNT(DISTINCT t.id) AS opened,
        COUNT(DISTINCT CASE WHEN au.action = '${CLICKED}' THEN t.id END) AS clicked
      FROM admin_audit au JOIN exh_mail_to t ON t.id = CAST(au.entity_id AS INTEGER)
      WHERE au.entity = '${MARK_ENTITY}' AND au.action IN ('${OPENED}', '${CLICKED}') AND t.mail_id IN (${inList(mailIds)})
      GROUP BY t.mail_id`)) out.set(Number(r.id), { opened: Number(r.opened) || 0, clicked: Number(r.clicked) || 0 })
  } catch { /* no marks yet */ }
  return out
}
// Adds opened / clicked to each email that carried the marks; null where they are not shown
// (an email from before the marks, or, for a company, one that reached fewer than `min`).
async function withMarks<T extends { id: any; sent: number }>(c: any, mails: T[], min: number): Promise<(T & { opened: number | null; clicked: number | null; marked: boolean })[]> {
  const from = Number(await setting(c, MARKS_FROM)) || 0
  const marks = from ? await marksByMail(c, mails.map(m => Number(m.id)).filter(id => id >= from)) : new Map()
  return mails.map(m => {
    const marked = from > 0 && Number(m.id) >= from
    const show = marked && m.sent >= min
    const k = marks.get(Number(m.id)) || { opened: 0, clicked: 0 }
    return { ...m, marked, opened: show ? k.opened : null, clicked: show ? k.clicked : null }
  })
}

xm.get('/exh-mail/o.gif', async (c) => {
  const tid = await markTarget(c)
  if (tid && c.req.method === 'GET') await mark(c, OPENED, tid)
  return new Response(GIF, { status: 200, headers: { 'Content-Type': 'image/gif', 'Content-Length': String(GIF.length), 'Cache-Control': 'no-store, private' } })
})
xm.get('/exh-mail/go', async (c) => {
  c.header('Cache-Control', 'no-store')
  const tid = await markTarget(c)
  if (!tid) return c.redirect(SITE, 302)
  const r = await one(c, 'SELECT m.link_url FROM exh_mail_to t JOIN exh_mail m ON m.id = t.mail_id WHERE t.id = ?', tid).catch(() => null)
  const url = String(r?.link_url || '')
  if (!/^https:\/\//i.test(url)) return c.redirect(SITE, 302)
  if (c.req.method === 'GET' && !NOT_A_READER.test(c.req.header('user-agent') || '')) await mark(c, CLICKED, tid)
  return c.redirect(url, 302)
})

// `tid` is the recipient's row (exh_mail_to.id): with it the email carries the marks.
async function buildMail(c: any, m: any, person: { id: number; name: string }, tid = 0) {
  const draft: Draft = { subject: m.subject, body: m.body, link_url: m.link_url, link_label: m.link_label, sign_name: m.sign_name, sign_title: m.sign_title }
  const co = { company: String(m.company), event: Number(m.event_id) }
  const stopOne = await stopUrl(c, person.id, Number(m.exhibitor_id))
  const stopAll = await stopUrl(c, person.id, 0)
  const marks = tid ? await markUrls(c, tid) : { open: '', click: '' }
  const html = exhMailHTML({ header: headerFor(co), company: co.company, event: co.event, name: person.name, draft, stopOne, stopAll, open: marks.open, click: draft.link_url ? marks.click : '' })
  return { subject: m.subject, html, stopAll }
}

async function sendOne(c: any, m: any, to: string, person: { id: number; name: string }, subjectPrefix = '', tid = 0) {
  if (!hooks.elastic) return { ok: false, fatal: true, error: 'Email is not set up.' }
  const own = hooks.sender ? await hooks.sender(c) : { email: 'register@bharataiinnovation.com', name: 'Bharat AI Innovation' }
  const built = await buildMail(c, m, person, tid)
  const oneClick = built.stopAll
  return hooks.elastic(c, {
    Recipients: { To: [to] },
    Content: {
      Body: [{ ContentType: 'HTML', Content: built.html, Charset: 'utf-8' }],
      From: `${fromName(m)} <${own.email}>`,
      ReplyTo: String(m.reply_to || m.sent_by),
      Subject: subjectPrefix + built.subject,
      Headers: { 'List-Unsubscribe': `<${oneClick}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
    },
    Options: { TrackClicks: false, TrackOpens: false },
  })
}

// ---------- the dashboard ----------

xm.get('/api/mp/dashboard/mail', async (c) => {
  c.header('Cache-Control', 'no-store')
  const { co, res } = await companyOf(c)
  if (!co) return res!
  if (!(await ready(c))) return c.json({ eligible: true, ready: false, message: NOT_READY, company: co.company })
  const limit = await limitFor(c, co.key)
  const used = await usedBy(c, co)
  const mails = await all(c, `SELECT m.id, m.subject, m.status, m.review_note, m.total, m.created_at, m.finished_at, m.sign_name, m.sent_by, m.reply_to,
      CASE WHEN TRIM(COALESCE(m.link_url, '')) <> '' THEN 1 ELSE 0 END AS has_link,
      SUM(CASE WHEN t.status = 'sent' THEN 1 ELSE 0 END) AS sent,
      SUM(CASE WHEN t.status IN ('queued', 'sending') THEN 1 ELSE 0 END) AS waiting,
      SUM(CASE WHEN t.status IN ('skipped', 'failed') THEN 1 ELSE 0 END) AS not_sent
    FROM exh_mail m LEFT JOIN exh_mail_to t ON t.mail_id = m.id
    WHERE m.event_id = ? AND m.exhibitor_id = ? GROUP BY m.id ORDER BY m.id DESC LIMIT 50`, co.event, co.key)
  let sectors: string[] = []
  try {
    sectors = (await all(c, `SELECT a.industry AS s FROM attendees a WHERE a.event_id = ? AND TRIM(COALESCE(a.industry, '')) <> '' GROUP BY a.industry HAVING COUNT(*) >= 3 ORDER BY a.industry LIMIT 40`, co.event)).map(r => String(r.s))
  } catch { sectors = [] }
  const own = hooks.sender ? await hooks.sender(c).catch(() => null) : null
  const rv = await needsReview(c, co.company)
  const counted = await withMarks(c, mails.map(m => ({ ...m, has_link: Number(m.has_link) === 1, sent: Number(m.sent) || 0, waiting: Number(m.waiting) || 0, not_sent: Number(m.not_sent) || 0 })), STATS_MIN)
  return c.json({
    eligible: true, ready: true, company: co.company, event: eventName(co.event),
    limit, used, left: Math.max(0, limit - used), review: rv.review, review_first: rv.first, reply_to: String(co.ex.by || ''),
    target: await targetFor(c, co.key), levels: Object.entries(LEVELS).map(([k, label]) => ({ key: k, label })),
    target_max: { sectors: TARGET_SECTORS, words: TARGET_WORDS }, stats_min: STATS_MIN,
    reply_options: await replyOptions(c, co), from_email: own?.email || 'register@bharataiinnovation.com',
    day_limit: await dayLimit(c), sent_today: await sentToday(c, co.key), still_to_go: await stillToGo(c, co.key),
    person_week: await personWeek(c), same_company_days: SAME_COMPANY_DAYS, per_email_max: PER_EMAIL_MAX,
    who: Object.entries(WHO).map(([k, label]) => ({ key: k, label })), sectors,
    mails: counted,
  })
})

// Who the company wants to reach: saved for the company (all its accounts), used by
// "Suggested for you". Sectors are kept only if someone of the edition works in them.
xm.put('/api/mp/dashboard/mail/target', async (c) => {
  const { co, res } = await companyOf(c)
  if (!co) return res!
  if (!(await ready(c))) return c.json({ error: NOT_READY }, 503)
  const b = await c.req.json().catch(() => ({})) as any
  const raw = { sectors: uniq(strings(b?.sectors)), who: uniq(strings(b?.who)), levels: uniq(strings(b?.levels)), words: uniq(strings(b?.words)) }
  if (raw.sectors.length > TARGET_SECTORS) return c.json({ error: `Please choose up to ${TARGET_SECTORS} sectors.` }, 400)
  if (raw.words.length > TARGET_WORDS) return c.json({ error: `Please write up to ${TARGET_WORDS} job title words.` }, 400)
  if (raw.words.some(w => !WORD_RE.test(w))) return c.json({ error: 'Job title words: 2 to 30 letters each, like CTO, data or procurement.' }, 400)
  if (raw.who.some(k => !Object.prototype.hasOwnProperty.call(WHO, k)) || raw.levels.some(k => !Object.prototype.hasOwnProperty.call(LEVELS, k))) return c.json({ error: 'That choice is not on the list. Please refresh the page and choose again.' }, 400)
  let known: string[] = []
  if (raw.sectors.length) {
    try { known = (await all(c, `SELECT DISTINCT industry AS s FROM attendees WHERE event_id = ? AND industry IN (${raw.sectors.map(() => '?').join(', ')})`, co.event, ...raw.sectors)).map(r => String(r.s)) } catch { known = [] }
  }
  const t = cleanTarget({ ...raw, sectors: raw.sectors.filter(x => known.includes(x)) })
  if (hasTarget(t)) await putSetting(c, 'exh_mail_target:' + co.key, JSON.stringify(t))
  else await run(c, 'DELETE FROM app_settings WHERE key = ?', 'exh_mail_target:' + co.key)
  if (hooks.audit) await hooks.audit(c, 'exh_mail.target', 'exhibitor', co.key, { ...t, by: co.ex.by }, { actor: co.company, kind: 'exhibitor' })
  return c.json({ ok: true, target: t })
})

xm.get('/api/mp/dashboard/mail/people', async (c) => {
  c.header('Cache-Control', 'no-store')
  const { co, res } = await companyOf(c)
  if (!co) return res!
  if (!(await ready(c))) return c.json({ error: NOT_READY }, 503)
  const f = readFilters(c.req.query())
  const offset = Math.max(0, Math.min(100000, Number(c.req.query('offset')) || 0))
  const team = await keepOutIds(c, co.ids)
  const leads = await leadIds(c, co.ids)
  const w = filterSql(f, leads)
  const rows = await all(c, `SELECT a.id, a.name, a.job_title, a.company, a.attendee_type, a.industry, a.city, a.avatar_url, ${recentSql(co)} AS recent
    FROM attendees a WHERE ${audienceSql(co, team)}${w.sql}
    ORDER BY CASE WHEN a.id IN (${inList(leads)}) THEN 0 ELSE 1 END, a.name COLLATE NOCASE, a.id LIMIT ${PAGE + 1} OFFSET ${offset}`, ...w.args)
  const leadSet = new Set(leads)
  return c.json({ people: rows.slice(0, PAGE).map(r => personOut(r, leadSet)), more: rows.length > PAGE, next: offset + PAGE })
})

// "Choose everyone who matches": their ids, up to what the company has left. No count of
// the whole audience is ever given (the registration count is withheld).
xm.post('/api/mp/dashboard/mail/match', async (c) => {
  const { co, res } = await companyOf(c)
  if (!co) return res!
  if (!(await ready(c))) return c.json({ error: NOT_READY }, 503)
  const b = await c.req.json().catch(() => ({})) as any
  const f = readFilters(b)
  const left = Math.max(0, (await limitFor(c, co.key)) - (await usedBy(c, co)))
  const cap = Math.min(left, PER_EMAIL_MAX, Math.max(1, Number(b?.max) || PER_EMAIL_MAX))
  if (!cap) return c.json({ ids: [], left })
  const team = await keepOutIds(c, co.ids)
  const leads = await leadIds(c, co.ids)
  const w = filterSql(f, leads)
  const rows = await all(c, `SELECT a.id FROM attendees a WHERE ${audienceSql(co, team)}${w.sql} AND ${recentSql(co)} IS NULL
    ORDER BY CASE WHEN a.id IN (${inList(leads)}) THEN 0 ELSE 1 END, a.name COLLATE NOCASE, a.id LIMIT ${cap}`, ...w.args)
  return c.json({ ids: rows.map(r => Number(r.id)), left })
})

// "Suggested for you": up to SUGGEST_MAX people, best first, each with their reasons.
xm.get('/api/mp/dashboard/mail/suggested', async (c) => {
  c.header('Cache-Control', 'no-store')
  const { co, res } = await companyOf(c)
  if (!co) return res!
  if (!(await ready(c))) return c.json({ error: NOT_READY }, 503)
  const team = await keepOutIds(c, co.ids)
  const s = await signalsFor(c, co)
  const hitIds = [...s.hits.keys()]
  const monthAgo = isoAgo(30 * 86400000)
  // Exhibitor emails each person has: this week (at the cap: left out) and in 30 days from
  // other companies (each one moves them down a little).
  const week = await personWeek(c)
  const full: number[] = [], others = new Map<number, number>()
  try {
    for (const r of await all(c, `SELECT attendee_id AS id,
        SUM(CASE WHEN status <> 'sent' OR sent_at > datetime('now', '-7 days') THEN 1 ELSE 0 END) AS week,
        SUM(CASE WHEN exhibitor_id <> ${co.key} THEN 1 ELSE 0 END) AS others
      FROM exh_mail_to WHERE status IN ('queued', 'sending', 'sent') AND (status <> 'sent' OR sent_at > datetime('now', '-30 days')) GROUP BY attendee_id`)) {
      if (Number(r.week) >= week) full.push(Number(r.id))
      if (Number(r.others) > 0) others.set(Number(r.id), Number(r.others))
    }
  } catch { /* nothing sent yet */ }
  // A rough score in SQL picks the pool; scorePerson() orders it and gives the reasons.
  // Each piece adds its own values as it is written into the SQL, so the ?s and the values
  // stay in the same order (on 10 Dec two pieces were swapped in the SQL and not in the list).
  const args: any[] = []
  const anyOf = (col: string, xs: string[]) => { args.push(...xs); return xs.length ? `${col} IN (${xs.map(() => '?').join(', ')})` : '0' }
  const likeAny = (col: string, xs: string[]) => { args.push(...xs.map(k => '%' + k.toLowerCase().replace(/[%_]/g, '') + '%')); return xs.length ? '(' + xs.map(() => `${col} LIKE ?`).join(' OR ') + ')' : '0' }
  const kindsOf = (xs: string[]) => (xs.length ? '(' + anyOf('a.attendee_type', xs) + (xs.includes('startup') ? ` OR a.industry = '${STARTUP_SECTOR}'` : '') + ')' : '0')
  const goal = (g: string) => `(',' || lower(replace(COALESCE(a.networking_goals, ''), ' ', '')) || ',') LIKE '%,${g},%'`
  const title = "lower(COALESCE(a.job_title, ''))"
  const titled = (ws: string[]) => '(' + ws.map(w => `${title} LIKE '%${w}%'`).join(' OR ') + ')'
  const TOP_WORDS = ['founder', 'ceo', 'chief', 'owner', 'president', 'managing', 'partner', 'cto', 'cfo', 'coo', 'chairman', 'proprietor']
  const HEAD_WORDS = ['director', 'head', 'vp', 'vice president']
  const cameBefore = `lower(a.email) IN (SELECT lower(p.email) FROM attendees p WHERE p.event_id <> ${co.event} AND p.checked_in_at IS NOT NULL)`
  const w = s.want
  let rows: any[] = []
  try {
    const rough = `CASE WHEN a.id IN (${inList(hitIds)}) THEN 1000 ELSE 0 END
          + CASE WHEN ${anyOf('a.industry', w.sectors)} THEN 250 ELSE 0 END
          + CASE WHEN ${likeAny(title, w.words)} THEN 220 ELSE 0 END
          + CASE WHEN ${anyOf('a.industry', [...s.sell, ...s.like])} THEN 200 ELSE 0 END
          + CASE WHEN ${likeAny("lower(COALESCE(a.interests, ''))", s.keywords)} THEN 150 ELSE 0 END
          + CASE WHEN ${kindsOf(w.who)} THEN 140 ELSE 0 END
          + CASE WHEN ${w.levels.includes('top') ? titled(TOP_WORDS) : '0'} THEN 120 ELSE 0 END
          + CASE WHEN ${w.levels.includes('head') ? titled(HEAD_WORDS) : '0'} THEN 120 ELSE 0 END
          + CASE WHEN ${kindsOf(s.likeWho)} THEN 100 ELSE 0 END
          + CASE WHEN ${goal('buying')} THEN 5 ELSE 0 END + CASE WHEN ${goal('partner')} THEN 3 ELSE 0 END
          + CASE WHEN ${titled([...TOP_WORDS, ...HEAD_WORDS])} THEN 4 ELSE 0 END + CASE WHEN a.checked_in_at IS NOT NULL OR ${cameBefore} THEN 3 ELSE 0 END
          + CASE WHEN a.last_login_at >= ${(args.push(monthAgo), '?')} THEN 2 ELSE 0 END
          + ((a.id * 7919 + ${co.key} * 104729) % 13)`
    rows = await all(c, `SELECT a.id, a.name, a.job_title, a.company, a.attendee_type, a.industry, a.city, a.avatar_url, a.interests, a.networking_goals,
        a.checked_in_at, a.last_login_at, (${rough}) AS rough
      FROM attendees a WHERE ${audienceSql(co, team)} AND ${recentSql(co)} IS NULL AND a.id NOT IN (${inList(full)})
      ORDER BY rough DESC, a.id DESC LIMIT ${SUGGEST_POOL}`, ...args)
  } catch (err: any) {
    console.error('exh-mail suggested:', err?.message || err)
    return c.json({ error: 'Suggestions did not load. Please try again, or search everyone.' }, 500)
  }
  // Which earlier edition each of them came to, for the pool only.
  try {
    const came = new Map<number, number>()
    for (const r of await all(c, `SELECT cur.id, MIN(p.event_id) AS ev FROM attendees cur JOIN attendees p ON p.event_id <> ${co.event}
        AND p.checked_in_at IS NOT NULL AND lower(p.email) = lower(cur.email) WHERE cur.id IN (${inList(rows.map(r => Number(r.id)))}) GROUP BY cur.id`)) came.set(Number(r.id), Number(r.ev))
    for (const r of rows) r.came_ev = came.get(Number(r.id)) || 0
  } catch { /* without it */ }
  const leadSet = new Set(await leadIds(c, co.ids))
  // Fit decides; the general signals and the company's own shuffle break ties (a wider shuffle
  // where there is no fit at all); emails from other companies move a person down.
  const people = rows.map(r => {
    const sc = scorePerson(r, s, co.event, monthAgo)
    const id = Number(r.id)
    const order = sc.fit + sc.general + jitter(co.key, id) * (sc.fit ? 4 : 8) - OTHERS_EMAIL_PENALTY * (others.get(id) || 0)
    return { r, sc, order }
  }).filter(x => x.sc.why.length)
    .sort((a, b) => (b.sc.fit > 0 ? 1 : 0) - (a.sc.fit > 0 ? 1 : 0) || b.order - a.order || Number(b.r.id) - Number(a.r.id)).slice(0, SUGGEST_MAX)
    .map(x => ({ ...personOut({ ...x.r, recent: null }, leadSet), why: x.sc.why.slice(0, 3) }))
  return c.json({
    people,
    basis: { activity: hitIds.length > 0, sells_to: s.sell, keywords: s.keywords, like: s.like, chose: hasTarget(s.want) },
  })
})

// What the email looks like, to an example person.
xm.post('/api/mp/dashboard/mail/preview', async (c) => {
  const { co, res } = await companyOf(c)
  if (!co) return res!
  const b = await c.req.json().catch(() => ({})) as any
  const { draft, error } = readDraft(b)
  const reply = await pickReply(c, co, b?.reply_to)
  const own = hooks.sender ? await hooks.sender(c).catch(() => null) : null
  const html = exhMailHTML({ header: headerFor(co), company: co.company, event: co.event, name: 'Asha Rao', draft, stopOne: '#', stopAll: '#' })
  return c.json({ subject: draft.subject, html, warning: error || reply.error,
    from: fromName({ sign_name: draft.sign_name, company: co.company }), from_email: own?.email || 'register@bharataiinnovation.com',
    reply_to: reply.email || normEmail(b?.reply_to) })
})

// A copy to the signed-in account's own address, not counted.
xm.post('/api/mp/dashboard/mail/test', async (c) => {
  const { co, res } = await companyOf(c)
  if (!co) return res!
  if (!(await ready(c))) return c.json({ error: NOT_READY }, 503)
  const b = await c.req.json().catch(() => ({})) as any
  const { draft, error } = readDraft(b)
  if (error) return c.json({ error }, 400)
  const reply = await pickReply(c, co, b?.reply_to)
  if (reply.error) return c.json({ error: reply.error }, 400)
  const to = normEmail(co.ex.by)
  if (!EMAIL_RE.test(to)) return c.json({ error: 'Your account has no email address to send a test to.' }, 400)
  const today = await one(c, "SELECT COUNT(*) AS n FROM admin_audit WHERE action = 'exh_mail.test' AND entity_id = ? AND created_at > ?", String(co.key), isoAgo(86400000)).catch(() => ({ n: 0 }))
  if ((Number(today?.n) || 0) >= TEST_PER_DAY) return c.json({ error: `That is ${TEST_PER_DAY} tests today. Please try again tomorrow.` }, 429)
  const m = { ...draft, company: co.company, event_id: co.event, exhibitor_id: co.key, sent_by: to, reply_to: reply.email }
  const r = await sendOne(c, m, to, { id: 0, name: draft.sign_name }, '[Test] ')
  if (!r.ok) return c.json({ error: 'The test could not be sent: ' + (r.error || 'unknown error') }, 502)
  if (hooks.audit) await hooks.audit(c, 'exh_mail.test', 'exhibitor', co.key, { to, subject: draft.subject }, { actor: co.company, kind: 'exhibitor' })
  return c.json({ ok: true, to })
})

xm.post('/api/mp/dashboard/mail', async (c) => {
  const { co, res } = await companyOf(c)
  if (!co) return res!
  if (!(await ready(c))) return c.json({ error: NOT_READY }, 503)
  const b = await c.req.json().catch(() => ({})) as any
  const { draft, error } = readDraft(b)
  if (error) return c.json({ error }, 400)
  const reply = await pickReply(c, co, b?.reply_to)
  if (reply.error) return c.json({ error: reply.error }, 400)
  const asked = ints(b?.to)
  if (!asked.length) return c.json({ error: 'Please choose who to send it to.' }, 400)
  if (asked.length > PER_EMAIL_MAX) return c.json({ error: `One email can go to at most ${PER_EMAIL_MAX} people. Please choose fewer.` }, 400)
  const limit = await limitFor(c, co.key)
  const left = Math.max(0, limit - (await usedBy(c, co)))
  if (!left) return c.json({ error: `You have emailed ${limit} people, your limit for this event. To send more, write to register@bharataiinnovation.com.` }, 409)
  if (asked.length > left) return c.json({ error: `You can email ${left} more ${left === 1 ? 'person' : 'people'}. Please choose ${left} or fewer.`, left }, 409)

  // Who of those may be emailed now, checked here, not trusted from the page.
  const team = await keepOutIds(c, co.ids)
  const week = await personWeek(c)
  const ok: number[] = []
  let recent = 0, full = 0, gone = 0
  for (let i = 0; i < asked.length; i += 100) {
    const part = asked.slice(i, i + 100)
    const rows = await all(c, `SELECT a.id, ${recentSql(co)} AS recent,
        (SELECT COUNT(*) FROM exh_mail_to w WHERE w.attendee_id = a.id AND w.status = 'sent' AND w.sent_at > datetime('now', '-7 days')) AS week
      FROM attendees a WHERE a.id IN (${inList(part)}) AND ${audienceSql(co, team)}`)
    const byId = new Map(rows.map(r => [Number(r.id), r]))
    for (const id of part) {
      const r = byId.get(id)
      if (!r) { gone++; continue }
      if (r.recent) { recent++; continue }
      if (Number(r.week) >= week) { full++; continue }
      ok.push(id)
    }
  }
  const left_out = { emailed_recently: recent, enough_this_week: full, not_available: gone }
  if (!ok.length) return c.json({ error: 'None of the people you chose can be emailed now: you emailed them recently, they had enough emails this week, or they have asked not to get these emails.', left_out }, 409)

  const rv = await needsReview(c, co.company)
  const review = rv.review
  const ins = await run(c, `INSERT INTO exh_mail (event_id, exhibitor_id, company, sent_by, reply_to, sign_name, sign_title, subject, body, link_url, link_label, status, total)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    co.event, co.key, co.company, normEmail(co.ex.by), reply.email, draft.sign_name, draft.sign_title, draft.subject, draft.body, draft.link_url, draft.link_label,
    review ? 'review' : 'sending', ok.length)
  const mailId = Number(ins?.meta?.last_row_id)
  if (!mailId) return c.json({ error: 'The email could not be saved. Please try again.' }, 500)
  const stmts = ok.map(id => c.env.DB.prepare('INSERT OR IGNORE INTO exh_mail_to (mail_id, event_id, exhibitor_id, attendee_id) VALUES (?, ?, ?, ?)').bind(mailId, co.event, co.key, id))
  for (let i = 0; i < stmts.length; i += 50) await c.env.DB.batch(stmts.slice(i, i + 50))
  // Two sends at the same moment cannot pass the limit together: whoever went over gives way.
  if ((await usedBy(c, co)) > limit) {
    await run(c, "UPDATE exh_mail_to SET status = 'cancelled', reason = 'Over the limit' WHERE mail_id = ?", mailId)
    await run(c, "UPDATE exh_mail SET status = 'cancelled', finished_at = ? WHERE id = ?", nowIso(), mailId)
    return c.json({ error: 'That would go over your limit. Please refresh the page and choose again.' }, 409)
  }
  if (hooks.audit) await hooks.audit(c, 'exh_mail.submit', 'exh_mail', mailId, { company: co.company, key: co.key, people: ok.length, subject: draft.subject, left_out }, { actor: co.company, kind: 'exhibitor' })
  if (review && hooks.teamAlert) {
    await hooks.teamAlert(c, `${co.company} wants to email ${ok.length} ${ok.length === 1 ? 'attendee' : 'attendees'}${rv.first ? ' (their first email)' : ''}`,
      [['Company', co.company], ['Written by', `${draft.sign_name} (${co.ex.by})`], ['Replies to', reply.email], ['Subject', draft.subject], ['People', String(ok.length)],
        ...(rv.first ? [['Why you are reading it', 'It is their first email. Once you approve one, their next emails go straight out.'] as [string, string]] : []),
        ['Where', 'Admin, Exhibitor emails: read it, then Approve or Send back']],
      SITE + '/admin')
  }
  const perDay = await dayLimit(c)
  return c.json({ ok: true, mail: { id: mailId, status: review ? 'review' : 'sending', total: ok.length }, first: rv.first, left_out, left: left - ok.length,
    day_limit: perDay, days: Math.max(1, Math.ceil((await stillToGo(c, co.key)) / perDay)) })
})

// Another address for replies: we email it a 6-digit code, and it can be chosen once the
// code is typed in. The company's own sign-in address needs no code.
function codeMail(company: string, code: string): string {
  const header = hooks.emailHeader ? hooks.emailHeader('Your code', escH(company)) : ''
  return `<!DOCTYPE html><html><body style="margin:0;background:#f6f7fb;padding:24px 12px;font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#1e2140">
  <div style="max-width:600px;margin:0 auto;background:#fff;border-radius:14px;overflow:hidden;border:1px solid #e7e9f5">${header}
  <div style="padding:26px 26px 8px">
  <p style="font-size:15px;line-height:1.65;margin:0 0 14px">Hello,</p>
  <p style="font-size:15px;line-height:1.65;margin:0 0 14px">Someone at <strong>${escH(company)}</strong> wants replies to their emails to Bharat AI Innovation attendees to come to this address. To allow it, type this code on the dashboard:</p>
  <p style="font-size:32px;letter-spacing:.3em;font-weight:800;text-align:center;margin:8px 0 18px">${escH(code)}</p>
  <p style="font-size:14px;line-height:1.6;margin:0 0 14px;color:#555">It works for ${CODE_MINUTES} minutes. If you did not ask for this, ignore this email: nothing changes.</p>
  <p style="margin:0 0 24px;font-size:14px;color:#555">Team Bharat AI Innovation</p></div></div></body></html>`
}

xm.post('/api/mp/dashboard/mail/reply-to', async (c) => {
  const { co, res } = await companyOf(c)
  if (!co) return res!
  if (!(await ready(c))) return c.json({ error: NOT_READY }, 503)
  const b = await c.req.json().catch(() => ({})) as any
  const email = normEmail(b?.email)
  if (!EMAIL_RE.test(email)) return c.json({ error: 'Please write a full email address, like name@company.com.' }, 400)
  if (/@no-email\.invalid$/.test(email)) return c.json({ error: 'Please write a real email address.' }, 400)
  if ((await replyOptions(c, co)).includes(email)) return c.json({ ok: true, verified: true, email, reply_options: await replyOptions(c, co) })
  const today = istDate()
  const day = await one(c, 'SELECT COALESCE(SUM(codes_today), 0) AS n FROM exh_mail_reply WHERE exhibitor_id = ? AND codes_day = ?', co.key, today)
  if ((Number(day?.n) || 0) >= CODES_PER_DAY) return c.json({ error: `That is ${CODES_PER_DAY} codes today. Please try again tomorrow.` }, 429)
  const row = await one(c, 'SELECT * FROM exh_mail_reply WHERE exhibitor_id = ? AND email = ?', co.key, email)
  if (row?.code_sent_at && String(row.code_sent_at) > isoAgo(60000)) return c.json({ error: 'We sent a code a moment ago. Please look in that inbox, or ask again in a minute.' }, 429)
  if (!hooks.notify) return c.json({ error: 'Email is not set up.' }, 503)
  const code = sixDigits()
  const hash = await hmac(stopSecret(c), `exhreply:${co.key}:${email}:${code}`)
  const sent: any = await hooks.notify(c, email, `Your code for replies: ${code}`, codeMail(co.company, code)).catch((e: any) => ({ ok: false, error: String(e?.message || e) }))
  if (!sent || sent.ok === false) return c.json({ error: 'The code could not be sent' + (sent?.error ? ': ' + sent.error : '.') }, 502)
  await run(c, `INSERT INTO exh_mail_reply (exhibitor_id, email, code_hash, code_sent_at, code_tries, codes_day, codes_today, added_by)
      VALUES (?, ?, ?, ?, 0, ?, 1, ?)
    ON CONFLICT(exhibitor_id, email) DO UPDATE SET code_hash = excluded.code_hash, code_sent_at = excluded.code_sent_at, code_tries = 0,
      codes_today = CASE WHEN exh_mail_reply.codes_day = excluded.codes_day THEN exh_mail_reply.codes_today + 1 ELSE 1 END,
      codes_day = excluded.codes_day, added_by = excluded.added_by`,
    co.key, email, hash, nowIso(), today, normEmail(co.ex.by))
  if (hooks.audit) await hooks.audit(c, 'exh_mail.reply_code', 'exhibitor', co.key, { email, by: co.ex.by }, { actor: co.company, kind: 'exhibitor' })
  return c.json({ ok: true, sent: true, email, minutes: CODE_MINUTES })
})

xm.post('/api/mp/dashboard/mail/reply-to/verify', async (c) => {
  const { co, res } = await companyOf(c)
  if (!co) return res!
  if (!(await ready(c))) return c.json({ error: NOT_READY }, 503)
  const b = await c.req.json().catch(() => ({})) as any
  const email = normEmail(b?.email)
  const code = String(b?.code ?? '').replace(/\D/g, '')
  if (!EMAIL_RE.test(email)) return c.json({ error: 'Please write a full email address, like name@company.com.' }, 400)
  if (!/^\d{6}$/.test(code)) return c.json({ error: 'Please type the 6-digit code from the email.' }, 400)
  const row = await one(c, 'SELECT * FROM exh_mail_reply WHERE exhibitor_id = ? AND email = ?', co.key, email)
  if (row?.verified_at) return c.json({ ok: true, verified: true, email, reply_options: await replyOptions(c, co) })
  if (!row || !row.code_hash) return c.json({ error: 'Please ask for a code first.' }, 400)
  if ((Number(row.code_tries) || 0) >= CODE_TRIES) return c.json({ error: 'That was too many wrong codes. Please ask for a new code.' }, 429)
  if (!row.code_sent_at || String(row.code_sent_at) < isoAgo(CODE_MINUTES * 60000)) return c.json({ error: 'That code has run out. Please ask for a new one.' }, 400)
  if (await hmac(stopSecret(c), `exhreply:${co.key}:${email}:${code}`) !== row.code_hash) {
    await run(c, 'UPDATE exh_mail_reply SET code_tries = code_tries + 1 WHERE exhibitor_id = ? AND email = ?', co.key, email)
    return c.json({ error: 'That code is not right. Please check the email and try again.' }, 400)
  }
  await run(c, "UPDATE exh_mail_reply SET verified_at = ?, code_hash = '', code_tries = 0 WHERE exhibitor_id = ? AND email = ?", nowIso(), co.key, email)
  if (hooks.audit) await hooks.audit(c, 'exh_mail.reply_confirmed', 'exhibitor', co.key, { email, by: co.ex.by }, { actor: co.company, kind: 'exhibitor' })
  return c.json({ ok: true, verified: true, email, reply_options: await replyOptions(c, co) })
})

xm.get('/api/mp/dashboard/mail/:id', async (c) => {
  c.header('Cache-Control', 'no-store')
  const { co, res } = await companyOf(c)
  if (!co) return res!
  if (!(await ready(c))) return c.json({ error: NOT_READY }, 503)
  const m = await one(c, 'SELECT * FROM exh_mail WHERE id = ? AND event_id = ? AND exhibitor_id = ?', Number(c.req.param('id')) || 0, co.event, co.key)
  if (!m) return c.json({ error: 'Email not found.' }, 404)
  const people = await all(c, `SELECT a.name, a.job_title, a.company, t.status, t.reason, t.sent_at FROM exh_mail_to t JOIN attendees a ON a.id = t.attendee_id
    WHERE t.mail_id = ? ORDER BY a.name COLLATE NOCASE LIMIT 600`, m.id)
  const built = exhMailHTML({ header: headerFor(co), company: co.company, event: co.event, name: 'Asha Rao', draft: m, stopOne: '#', stopAll: '#' })
  return c.json({ mail: m, people, html: built })
})

xm.post('/api/mp/dashboard/mail/:id/cancel', async (c) => {
  const { co, res } = await companyOf(c)
  if (!co) return res!
  if (!(await ready(c))) return c.json({ error: NOT_READY }, 503)
  const m = await one(c, 'SELECT * FROM exh_mail WHERE id = ? AND event_id = ? AND exhibitor_id = ?', Number(c.req.param('id')) || 0, co.event, co.key)
  if (!m) return c.json({ error: 'Email not found.' }, 404)
  if (!['review', 'sending'].includes(String(m.status))) return c.json({ error: 'This email can no longer be stopped.' }, 409)
  await run(c, "UPDATE exh_mail_to SET status = 'cancelled', reason = 'Stopped by you' WHERE mail_id = ? AND status = 'queued'", m.id)
  await run(c, "UPDATE exh_mail SET status = 'cancelled', finished_at = ? WHERE id = ?", nowIso(), m.id)
  if (hooks.audit) await hooks.audit(c, 'exh_mail.cancel', 'exh_mail', m.id, { by: co.ex.by }, { actor: co.company, kind: 'exhibitor' })
  return c.json({ ok: true })
})

// ---------- the "stop" links ----------

async function stopTarget(c: any): Promise<{ a: number; x: number; company: string } | null> {
  const a = Number(c.req.query('a')), x = Number(c.req.query('x')), t = String(c.req.query('t') || '')
  if (!Number.isInteger(a) || a < 1 || !Number.isInteger(x) || x < 0 || !/^[0-9a-f]{32}$/.test(t)) return null
  if (t !== await stopSig(c, a, x)) return null
  let company = ''
  if (x) { try { company = String((await one(c, 'SELECT company_name FROM exhibitors WHERE id = ?', x))?.company_name || '') } catch { company = '' } }
  return { a, x, company }
}
function stopPage(title: string, inner: string, status = 200, c?: any) {
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>${escH(title)} | Bharat AI Innovation</title>
<style>body{margin:0;background:#f6f7fb;font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#1e2140}
.box{max-width:520px;margin:48px auto;padding:28px 24px;background:#fff;border:1px solid #e7e9f5;border-radius:16px}
h1{font-size:22px;margin:0 0 12px}p{font-size:16px;line-height:1.6;margin:0 0 16px}
button{width:100%;min-height:48px;margin:0 0 10px;border:0;border-radius:12px;font:inherit;font-weight:700;cursor:pointer;background:#C84F00;color:#fff}
button.alt{background:#fff;color:#1e2140;border:1px solid #d6daea}a{color:#C84F00}img{height:36px;margin:0 0 18px}</style></head>
<body><div class="box"><img src="/images/logo-nav.webp?v=20261208" alt="Bharat AI Innovation">${inner}</div></body></html>`
  return c ? c.html(html, status) : new Response(html, { status, headers: { 'Content-Type': 'text/html; charset=utf-8' } })
}
const BAD_LINK = '<h1>This link does not work</h1><p>It may have been copied only in part. To stop these emails, write to <a href="mailto:register@bharataiinnovation.com">register@bharataiinnovation.com</a> and we will do it for you.</p>'

xm.get('/exh-mail/stop', async (c) => {
  c.header('Cache-Control', 'no-store')
  const t = await stopTarget(c)
  if (!t) return stopPage('Stop emails', BAD_LINK, 400, c)
  // A mail scanner opens links: nothing changes until a button is pressed.
  const thisOne = t.x && t.company
    ? `<form method="post" action="/exh-mail/stop?a=${t.a}&x=${t.x}&t=${await stopSig(c, t.a, t.x)}"><button type="submit">Stop emails from ${escH(t.company)}</button></form>` : ''
  const every = `<form method="post" action="/exh-mail/stop?a=${t.a}&x=0&t=${await stopSig(c, t.a, 0)}"><button type="submit" class="${thisOne ? 'alt' : ''}">Stop all exhibitor emails</button></form>`
  return stopPage('Stop emails', `<h1>Stop these emails?</h1><p>${thisOne ? `Choose whether to stop emails from ${escH(t.company)} only, or from every exhibitor.` : 'You will get no more emails from exhibitors through Bharat AI Innovation.'} Emails about your own pass and the event still arrive.</p>${thisOne}${every}`, 200, c)
})
xm.post('/exh-mail/stop', async (c) => {
  c.header('Cache-Control', 'no-store')
  const t = await stopTarget(c)
  if (!t) return stopPage('Stop emails', BAD_LINK, 400, c)
  if (!(await ready(c))) return stopPage('Stop emails', BAD_LINK, 503, c)
  await run(c, 'INSERT OR IGNORE INTO exh_mail_stop (attendee_id, exhibitor_id) VALUES (?, ?)', t.a, t.x)
  // Anything of theirs still waiting to go is dropped.
  await run(c, `UPDATE exh_mail_to SET status = 'skipped', reason = 'Asked to stop' WHERE attendee_id = ? AND status = 'queued'${t.x ? ' AND exhibitor_id = ' + t.x : ''}`, t.a)
  if (hooks.audit) await hooks.audit(c, 'exh_mail.stop', 'attendee', t.a, { exhibitor: t.x }, { actor: 'attendee ' + t.a, kind: 'attendee' })
  return stopPage('Stopped', `<h1>Done</h1><p>${t.x && t.company ? `You will not get emails from ${escH(t.company)} through Bharat AI Innovation again.` : 'You will not get emails from exhibitors through Bharat AI Innovation again.'}</p><p>Emails about your own pass and the event still arrive. <a href="${SITE}">Back to Bharat AI Innovation</a></p>`, 200, c)
})

// ---------- the minute clock ----------

const istHour = () => { const d = new Date(Date.now() + 330 * 60000); return d.getUTCHours() + d.getUTCMinutes() / 60 }
export const sendingHours = () => { const h = istHour(); return h >= 9 && h < 21 }

export async function exhibitorMailTick(c: any, o: { budgetMs?: number; force?: boolean } = {}): Promise<any> {
  if (!(await ready(c))) return { ready: false }
  if (!o.force && !sendingHours()) return { waiting: 'outside 9 am to 9 pm in India' }
  const until = Date.now() + (o.budgetMs || 15000)
  // A row claimed by a run that died is never sent twice: it is marked and left.
  await run(c, `UPDATE exh_mail_to SET status = 'failed', reason = 'Interrupted while sending; not sent again' WHERE status = 'sending' AND sent_at < datetime('now', '-${STUCK_MINUTES} minutes')`)
  const week = await personWeek(c)
  // DAY_MAX a day for each company (India time). A company that has had its day is left out
  // of the query, so its waiting emails never hold up another company's.
  const perDay = await dayLimit(c)
  const today = new Map<number, number>((await all(c, "SELECT exhibitor_id, COUNT(*) AS n FROM exh_mail_to WHERE status IN ('sending', 'sent') AND sent_at >= ? GROUP BY exhibitor_id", istDayStart()))
    .map(r => [Number(r.exhibitor_id), Number(r.n) || 0]))
  const done = [...today].filter(([, n]) => n >= perDay).map(([k]) => k)
  const rows = await all(c, `SELECT t.id AS tid, t.attendee_id, m.* FROM exh_mail_to t JOIN exh_mail m ON m.id = t.mail_id
    WHERE t.status = 'queued' AND m.status = 'sending' AND t.exhibitor_id NOT IN (${inList(done)}) ORDER BY t.id LIMIT ${TICK_BATCH}`)
  let sent = 0, skipped = 0, failed = 0, error = '', later = 0
  for (const r of rows) {
    if (Date.now() > until) break
    const key = Number(r.exhibitor_id)
    if ((today.get(key) || 0) >= perDay) { later++; continue }
    const claim = await run(c, "UPDATE exh_mail_to SET status = 'sending', sent_at = ? WHERE id = ? AND status = 'queued'", nowIso(), r.tid)
    if (claim?.meta?.changes !== 1) continue
    const a = await one(c, 'SELECT id, name, email, unsubscribed_at, marketing_consent, main_event FROM attendees WHERE id = ?', r.attendee_id)
    const skip = async (why: string) => { skipped++; await run(c, "UPDATE exh_mail_to SET status = 'skipped', reason = ?, sent_at = NULL WHERE id = ?", why, r.tid) }
    if (!a || !a.email || /@no-email\.invalid$/i.test(String(a.email))) { await skip('No email address'); continue }
    // NULL consent means never asked (they stay in, as for every event email); only a 0 is a no.
    if (a.unsubscribed_at || (a.marketing_consent != null && Number(a.marketing_consent) === 0)) { await skip('Asked not to get these emails'); continue }
    const stop = await one(c, 'SELECT 1 AS x FROM exh_mail_stop WHERE attendee_id = ? AND exhibitor_id IN (0, ?)', a.id, r.exhibitor_id)
    if (stop) { await skip('Asked to stop'); continue }
    const got = await one(c, "SELECT COUNT(*) AS n FROM exh_mail_to WHERE attendee_id = ? AND status = 'sent' AND sent_at > datetime('now', '-7 days')", a.id)
    if ((Number(got?.n) || 0) >= week) { await skip('Had enough emails from exhibitors this week'); continue }
    const res = await sendOne(c, r, String(a.email).trim(), { id: Number(a.id), name: String(a.name || '') }, '', Number(r.tid)).catch((e: any) => ({ ok: false, error: String(e?.message || e) }))
    // The first email that carries the marks: opens and clicks are shown from it on.
    if (res.ok && !sent) await run(c, 'INSERT OR IGNORE INTO app_settings (key, value) VALUES (?, ?)', MARKS_FROM, String(r.id)).catch(() => null)
    if (res.ok) { sent++; today.set(key, (today.get(key) || 0) + 1); await run(c, "UPDATE exh_mail_to SET status = 'sent', sent_at = ? WHERE id = ?", nowIso(), r.tid); continue }
    if ((res as any).fatal || (res as any).transient) {
      await run(c, "UPDATE exh_mail_to SET status = 'queued', sent_at = NULL WHERE id = ?", r.tid)
      error = res.error || 'Email is not set up'
      break
    }
    failed++
    await run(c, "UPDATE exh_mail_to SET status = 'failed', reason = ? WHERE id = ?", String(res.error || 'Could not send').slice(0, 200), r.tid)
  }
  // An email with nobody left to send to is finished.
  await run(c, `UPDATE exh_mail SET status = 'sent', finished_at = ? WHERE status = 'sending'
    AND NOT EXISTS (SELECT 1 FROM exh_mail_to t WHERE t.mail_id = exh_mail.id AND t.status IN ('queued', 'sending'))`, nowIso())
  return { sent, skipped, failed, ...(done.length || later ? { waiting_for_tomorrow: true } : {}), ...(error ? { error } : {}) }
}

// ---------- the organisers: Admin -> Exhibitor emails ----------

const actorOf = (c: any) => (hooks.adminActor ? hooks.adminActor(c) : 'admin')

xm.get('/api/admin/exh-mail', async (c) => {
  c.header('Cache-Control', 'no-store')
  if (!(await ready(c))) return c.json({ ready: false, message: 'Run migration 0073_exhibitor_mail.sql to switch this on.' })
  const mails = await all(c, `SELECT m.id, m.event_id, m.exhibitor_id, m.company, m.sent_by, m.reply_to, m.sign_name, m.sign_title, m.subject, m.status, m.review_note, m.reviewed_by, m.reviewed_at, m.total, m.created_at, m.finished_at,
      CASE WHEN TRIM(COALESCE(m.link_url, '')) <> '' THEN 1 ELSE 0 END AS has_link,
      SUM(CASE WHEN t.status = 'sent' THEN 1 ELSE 0 END) AS sent,
      SUM(CASE WHEN t.status IN ('queued', 'sending') THEN 1 ELSE 0 END) AS waiting,
      SUM(CASE WHEN t.status IN ('skipped', 'failed') THEN 1 ELSE 0 END) AS not_sent
    FROM exh_mail m LEFT JOIN exh_mail_to t ON t.mail_id = m.id
    GROUP BY m.id ORDER BY CASE WHEN m.status = 'review' THEN 0 ELSE 1 END, m.id DESC LIMIT 80`)
  const companies = await all(c, `SELECT MIN(e.id) AS key, MAX(e.company_name) AS company, e.event_id,
      (SELECT COUNT(*) FROM mp_companies mc WHERE mc.exhibitor_id IN (SELECT id FROM exhibitors e2 WHERE e2.event_id = e.event_id AND lower(trim(e2.company_name)) = lower(trim(e.company_name)))) AS accounts
    FROM exhibitors e WHERE TRIM(COALESCE(e.company_name, '')) <> '' GROUP BY e.event_id, lower(trim(e.company_name)) ORDER BY e.event_id, lower(trim(e.company_name)) LIMIT 400`)
  const usedRows = await all(c, "SELECT event_id, exhibitor_id, COUNT(*) AS n FROM exh_mail_to WHERE status IN ('queued', 'sending', 'sent') GROUP BY event_id, exhibitor_id")
  const used = new Map(usedRows.map(r => [r.event_id + ':' + r.exhibitor_id, Number(r.n) || 0]))
  const own = new Map((await all(c, "SELECT key, value FROM app_settings WHERE key LIKE 'exh_mail_limit:%'")).map(r => [Number(String(r.key).split(':')[1]), String(r.value)]))
  const dflt = await defaultLimit(c)
  const mode = await reviewMode(c)
  const counted = await withMarks(c, mails.map(m => ({ ...m, has_link: Number(m.has_link) === 1, event: eventName(Number(m.event_id)), sent: Number(m.sent) || 0, waiting: Number(m.waiting) || 0, not_sent: Number(m.not_sent) || 0 })), 0)
  return c.json({
    ready: true, review: mode === 'all', review_mode: mode, limit: dflt, person_week: await personWeek(c), same_company_days: SAME_COMPANY_DAYS,
    day_limit: await dayLimit(c), sending_now: sendingHours(),
    guide: (await guideRows(c)).map(r => ({ key: r.key, event_id: r.event_id, event: r.event, company: r.company, email: r.email, account: r.account > 0, sent_at: r.sent_at, sent_count: r.sent_count })),
    mails: counted,
    companies: companies.map(r => {
      const k = Number(r.key)
      const set = own.has(k) && own.get(k) !== '' ? Number(own.get(k)) : null
      return { key: k, company: String(r.company || ''), event_id: Number(r.event_id), event: eventName(Number(r.event_id)), accounts: Number(r.accounts) || 0,
        limit: set == null ? dflt : set, custom: set != null, used: used.get(r.event_id + ':' + k) || 0 }
    }),
  })
})

xm.get('/api/admin/exh-mail/:id', async (c) => {
  c.header('Cache-Control', 'no-store')
  if (!(await ready(c))) return c.json({ error: 'Not switched on yet.' }, 503)
  const m = await one(c, 'SELECT * FROM exh_mail WHERE id = ?', Number(c.req.param('id')) || 0)
  if (!m) return c.json({ error: 'Email not found.' }, 404)
  const people = await all(c, `SELECT a.id, a.name, a.job_title, a.company, a.attendee_type, a.industry, a.city, t.status, t.reason, t.sent_at
    FROM exh_mail_to t JOIN attendees a ON a.id = t.attendee_id WHERE t.mail_id = ? ORDER BY a.name COLLATE NOCASE LIMIT 600`, m.id)
  const first = people[0]
  const html = exhMailHTML({ header: headerFor({ company: m.company, event: Number(m.event_id) }), company: m.company, event: Number(m.event_id), name: first ? String(first.name) : 'Asha Rao', draft: m, stopOne: '#', stopAll: '#' })
  const own = hooks.sender ? await hooks.sender(c).catch(() => null) : null
  return c.json({ mail: { ...m, event: eventName(Number(m.event_id)), from: fromName(m), from_email: own?.email || 'register@bharataiinnovation.com', reply_to: m.reply_to || m.sent_by }, people, html })
})

function exhibitorNote(m: any, approved: boolean, note: string, perDay = DAY_MAX, firstOnly = false) {
  const header = hooks.emailHeader ? hooks.emailHeader(approved ? 'Your email is on its way' : 'Your email needs a change', escH(m.company)) : ''
  const total = Number(m.total) || 0
  const pace = total > perDay
    ? `Up to ${perDay} go out each day, from 9 am to 9 pm, so it reaches everyone over about ${Math.ceil(total / perDay)} days.`
    : 'It goes out between 9 am and 9 pm.'
  const body = approved
    ? `<p style="font-size:15px;line-height:1.65;margin:0 0 14px">We have read your email <strong>${escH(m.subject)}</strong> and it is going out to the ${escH(String(total))} ${total === 1 ? 'person' : 'people'} you chose. ${escH(pace)} Replies come straight to you at ${escH(m.reply_to || m.sent_by)}.</p>${firstOnly ? '<p style="font-size:15px;line-height:1.65;margin:0 0 14px">We read only your first email. From now on your emails go straight out.</p>' : ''}`
    : `<p style="font-size:15px;line-height:1.65;margin:0 0 14px">We have read your email <strong>${escH(m.subject)}</strong> and could not send it as it is. Nothing went out, and it does not count against your limit.</p>
       ${note ? `<p style="font-size:15px;line-height:1.65;margin:0 0 14px;padding:12px 14px;background:#fff7ed;border-radius:10px">${escH(note)}</p>` : ''}
       <p style="font-size:15px;line-height:1.65;margin:0 0 14px">Please change it and send it again from your dashboard.</p>`
  return `<!DOCTYPE html><html><body style="margin:0;background:#f6f7fb;padding:24px 12px;font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#1e2140">
  <div style="max-width:600px;margin:0 auto;background:#fff;border-radius:14px;overflow:hidden;border:1px solid #e7e9f5">${header}
  <div style="padding:26px 26px 8px"><p style="font-size:15px;line-height:1.65;margin:0 0 14px">${escH(titledName(m.sign_name) ? 'Dear ' + titledName(m.sign_name) + ',' : 'Hello,')}</p>${body}
  <p style="margin:0 0 20px;text-align:center"><a href="${SITE}/marketplace/dashboard#mail" style="display:inline-block;padding:12px 24px;background:#C84F00;color:#fff;text-decoration:none;border-radius:10px;font-weight:bold;font-size:15px">Open Email attendees</a></p>
  <p style="margin:0 0 24px;font-size:14px;color:#555">Team Bharat AI Innovation</p></div></div></body></html>`
}

xm.post('/api/admin/exh-mail/:id/approve', async (c) => {
  if (!(await ready(c))) return c.json({ error: 'Not switched on yet.' }, 503)
  const m = await one(c, 'SELECT * FROM exh_mail WHERE id = ?', Number(c.req.param('id')) || 0)
  if (!m) return c.json({ error: 'Email not found.' }, 404)
  if (m.status !== 'review') return c.json({ error: 'This email is not waiting for review any more.' }, 409)
  const who = actorOf(c)
  const r = await run(c, "UPDATE exh_mail SET status = 'sending', reviewed_by = ?, reviewed_at = ? WHERE id = ? AND status = 'review'", who, nowIso(), m.id)
  if (r?.meta?.changes !== 1) return c.json({ error: 'Someone else has just answered this one.' }, 409)
  if (hooks.audit) await hooks.audit(c, 'exh_mail.approve', 'exh_mail', m.id, { company: m.company, people: m.total })
  if (hooks.notify) await hooks.notify(c, m.sent_by, 'Your email to attendees is on its way', exhibitorNote(m, true, '', await dayLimit(c), (await reviewMode(c)) === 'first')).catch(() => null)
  return c.json({ ok: true, sending_now: sendingHours() })
})

xm.post('/api/admin/exh-mail/:id/reject', async (c) => {
  if (!(await ready(c))) return c.json({ error: 'Not switched on yet.' }, 503)
  const m = await one(c, 'SELECT * FROM exh_mail WHERE id = ?', Number(c.req.param('id')) || 0)
  if (!m) return c.json({ error: 'Email not found.' }, 404)
  if (m.status !== 'review') return c.json({ error: 'This email is not waiting for review any more.' }, 409)
  const note = String(((await c.req.json().catch(() => ({}))) as any)?.note ?? '').trim().slice(0, 1000)
  if (note.length < 5) return c.json({ error: 'Please say what to change, so the exhibitor can fix it.' }, 400)
  const who = actorOf(c)
  const r = await run(c, "UPDATE exh_mail SET status = 'rejected', review_note = ?, reviewed_by = ?, reviewed_at = ?, finished_at = ? WHERE id = ? AND status = 'review'", note, who, nowIso(), nowIso(), m.id)
  if (r?.meta?.changes !== 1) return c.json({ error: 'Someone else has just answered this one.' }, 409)
  await run(c, "UPDATE exh_mail_to SET status = 'cancelled', reason = 'Sent back by the organisers' WHERE mail_id = ? AND status = 'queued'", m.id)
  if (hooks.audit) await hooks.audit(c, 'exh_mail.reject', 'exh_mail', m.id, { company: m.company, note })
  if (hooks.notify) await hooks.notify(c, m.sent_by, 'Your email to attendees needs a change', exhibitorNote(m, false, note)).catch(() => null)
  return c.json({ ok: true })
})

// Stop an email that is going out (the organisers' brake).
xm.post('/api/admin/exh-mail/:id/stop', async (c) => {
  if (!(await ready(c))) return c.json({ error: 'Not switched on yet.' }, 503)
  const m = await one(c, 'SELECT * FROM exh_mail WHERE id = ?', Number(c.req.param('id')) || 0)
  if (!m) return c.json({ error: 'Email not found.' }, 404)
  if (!['review', 'sending'].includes(String(m.status))) return c.json({ error: 'This email has finished.' }, 409)
  await run(c, "UPDATE exh_mail_to SET status = 'cancelled', reason = 'Stopped by the organisers' WHERE mail_id = ? AND status = 'queued'", m.id)
  await run(c, "UPDATE exh_mail SET status = 'cancelled', reviewed_by = ?, finished_at = ? WHERE id = ?", actorOf(c), nowIso(), m.id)
  if (hooks.audit) await hooks.audit(c, 'exh_mail.stop_sending', 'exh_mail', m.id, { company: m.company })
  return c.json({ ok: true })
})

xm.put('/api/admin/exh-mail/settings', async (c) => {
  if (!(await ready(c))) return c.json({ error: 'Not switched on yet.' }, 503)
  const b = await c.req.json().catch(() => ({})) as any
  const changed: any = {}
  // review_mode: 'all' | 'first' | 'off'. The older `review: true / false` means all / off.
  if (b.review_mode !== undefined) {
    if (!['all', 'first', 'off'].includes(String(b.review_mode))) return c.json({ error: 'Choose: read every email, only a company\u2019s first, or none.' }, 400)
    await putSetting(c, 'exh_mail_review', b.review_mode === 'all' ? 'on' : String(b.review_mode)); changed.review_mode = String(b.review_mode); changed.review = b.review_mode === 'all'
  } else if (b.review !== undefined) { await putSetting(c, 'exh_mail_review', b.review ? 'on' : 'off'); changed.review = !!b.review; changed.review_mode = b.review ? 'all' : 'off' }
  if (b.limit !== undefined) {
    const n = Number(b.limit)
    if (!Number.isInteger(n) || n < 0 || n > 100000) return c.json({ error: 'The limit must be a whole number from 0.' }, 400)
    await putSetting(c, 'exh_mail_limit', String(n)); changed.limit = n
  }
  if (b.person_week !== undefined) {
    const n = Number(b.person_week)
    if (!Number.isInteger(n) || n < 1 || n > 20) return c.json({ error: 'Emails a person may get in a week: a whole number from 1 to 20.' }, 400)
    await putSetting(c, 'exh_mail_person_week', String(n)); changed.person_week = n
  }
  if (b.day_limit !== undefined) {
    const n = Number(b.day_limit)
    if (!Number.isInteger(n) || n < 1 || n > 500) return c.json({ error: 'Emails a company may send in a day: a whole number from 1 to 500.' }, 400)
    await putSetting(c, 'exh_mail_day', String(n)); changed.day_limit = n
  }
  if (hooks.audit) await hooks.audit(c, 'exh_mail.settings', 'app_settings', null, changed)
  return c.json({ ok: true, ...changed })
})

xm.put('/api/admin/exh-mail/limit', async (c) => {
  if (!(await ready(c))) return c.json({ error: 'Not switched on yet.' }, 503)
  const b = await c.req.json().catch(() => ({})) as any
  const key = Number(b.key)
  if (!Number.isInteger(key) || key < 1) return c.json({ error: 'Unknown company.' }, 400)
  const ex = await one(c, 'SELECT id, company_name FROM exhibitors WHERE id = ?', key)
  if (!ex) return c.json({ error: 'Unknown company.' }, 404)
  if (b.limit === null || b.limit === '') {
    await run(c, 'DELETE FROM app_settings WHERE key = ?', 'exh_mail_limit:' + key)
  } else {
    const n = Number(b.limit)
    if (!Number.isInteger(n) || n < 0 || n > 100000) return c.json({ error: 'The limit must be a whole number from 0.' }, 400)
    await putSetting(c, 'exh_mail_limit:' + key, String(n))
  }
  if (hooks.audit) await hooks.audit(c, 'exh_mail.limit', 'exhibitor', key, { company: ex.company_name, limit: b.limit === '' ? null : b.limit })
  return c.json({ ok: true, limit: await limitFor(c, key) })
})

// ---------- the how-to email to exhibitors ----------
//
// The organiser, 10 Dec 2026: "we need to simply write email to exhibitors how to use the
// platform and guideline for using this service", then "first create and show me". One email
// a company and edition, to its booth contact, from Admin -> Exhibitor emails ("Tell
// exhibitors how to use it": Preview, Send, Send to everyone not sent yet). Its button signs
// the company's dashboard account in and opens Email attendees (go=mail); a company with no
// account yet signs in with the booth contact's address and a code, which makes one. Once
// only, unless "Send again"; the audit log (exh_mail_guide.sent) says who has it. The numbers
// in it are the live settings and the company's own limit.
const EVENT_DATES: Record<number, string> = { 1: '20&ndash;21 Nov 2026 &bull; WTC Mumbai', 2: '28&ndash;29 July 2027 &bull; Bharat Mandapam, New Delhi' }
export const GUIDE_ACTION = 'exh_mail_guide.sent'

export type GuideRow = { key: number; event_id: number; event: string; company: string; email: string; name: string; account: number; sent_at: string; sent_count: number }
export async function guideRows(c: any): Promise<GuideRow[]> {
  const ex = await all(c, "SELECT id, event_id, company_name, contact_email FROM exhibitors WHERE TRIM(COALESCE(company_name, '')) <> '' ORDER BY id")
  const names = new Map<number, string>()
  try { for (const r of await all(c, "SELECT exhibitor_id, contact_name FROM exhibitor_team_settings WHERE TRIM(COALESCE(contact_name, '')) <> ''")) names.set(Number(r.exhibitor_id), String(r.contact_name)) } catch { /* no names yet */ }
  let accts: any[] = []
  try { accts = await all(c, "SELECT id, exhibitor_id, lower(trim(email)) AS email FROM mp_companies WHERE COALESCE(role, '') <> 'admin' ORDER BY id") } catch { accts = [] }
  const sent = new Map<string, { at: string; n: number }>()
  try { for (const r of await all(c, `SELECT entity_id, MAX(created_at) AS at, COUNT(*) AS n FROM admin_audit WHERE action = '${GUIDE_ACTION}' AND entity = 'exhibitor' GROUP BY entity_id`)) sent.set(String(r.entity_id), { at: String(r.at || ''), n: Number(r.n) || 0 }) } catch { /* no audit table */ }
  const groups = new Map<string, any[]>()
  for (const r of ex) {
    const k = (Number(r.event_id) || 1) + ':' + String(r.company_name).trim().toLowerCase()
    if (!groups.has(k)) groups.set(k, [])
    groups.get(k)!.push(r)
  }
  const out: GuideRow[] = []
  for (const list of groups.values()) {
    const key = Number(list[0].id), ev = Number(list[0].event_id) || 1
    const ids = new Set(list.map(r => Number(r.id)))
    const email = normEmail(list.map(r => r.contact_email).find(e => EMAIL_RE.test(normEmail(e))) || '')
    const name = list.map(r => names.get(Number(r.id)) || '').find(Boolean) || ''
    const mine = accts.filter(a => ids.has(Number(a.exhibitor_id)))
    const acct = mine.find(a => email && a.email === email) || mine[0] || (email ? accts.find(a => a.email === email) : null)
    const s = sent.get(String(key))
    out.push({ key, event_id: ev, event: eventName(ev), company: String(list[0].company_name).trim(), email, name, account: acct ? Number(acct.id) : 0, sent_at: s ? s.at : '', sent_count: s ? s.n : 0 })
  }
  return out.sort((a, b) => a.event_id - b.event_id || a.company.localeCompare(b.company))
}

// A booth contact with no account yet gets one when the email goes (as Admin's sign-in link
// does), so every email carries the one-click button; the preview shows it that way.
export async function guideMail(c: any, r: GuideRow, preview = false): Promise<{ subject: string; html: string }> {
  const oneClick = r.account > 0 || (preview && EMAIL_RE.test(r.email))
  let link = SITE + '/marketplace?signin=1'
  if (oneClick) link = preview ? SITE + '/marketplace/dashboard#mail' : await signInLink(c, r.account, 'mail').catch(() => SITE + '/marketplace/dashboard#mail')
  const day = await dayLimit(c), week = await personWeek(c), limit = await limitFor(c, r.key)
  const mode = await reviewMode(c)
  const co = escH(r.company)
  const who = titledName(r.name)
  const p = (t: string) => `<p style="margin:0 0 14px;font-size:14px;line-height:1.7;color:#555;">${t}</p>`
  const h = (t: string) => `<p style="margin:24px 0 10px;font-size:16px;line-height:1.4;font-weight:bold;color:#1E2140;">${t}</p>`
  const item = (t: string) => `<li style="margin:0 0 8px;font-size:14px;line-height:1.6;color:#555;">${t}</li>`
  const ul = (xs: string[]) => `<ul style="margin:0;padding:0 0 0 20px;">${xs.map(item).join('')}</ul>`
  const ol = (xs: string[]) => `<ol style="margin:0;padding:0 0 0 20px;">${xs.map(item).join('')}</ol>`
  const b = (t: string) => `<strong style="color:#1E2140;">${t}</strong>`
  const button = `<div style="text-align:center;margin:22px 0 8px;"><a href="${escH(link)}" style="display:inline-block;padding:13px 32px;background:#C84F00;color:#ffffff;text-decoration:none;border-radius:10px;font-weight:bold;font-size:15px;">Open Email attendees</a></div>`
    + `<p style="margin:0 0 6px;font-size:12.5px;line-height:1.6;color:#888;text-align:center;">${oneClick ? 'This button signs you in to your exhibitor dashboard.' : 'Sign in with ' + (r.email ? escH(r.email) : 'your booth contact address') + '. We email you a 6-digit code.'}</p>`
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;background:#f5f5f5;font-family:Arial,sans-serif;">
    <div style="max-width:600px;margin:20px auto;background:#fff;border-radius:12px;overflow:hidden;">
      ${hooks.emailHeader ? hooks.emailHeader('Email attendees from your dashboard', EVENT_DATES[r.event_id] || '') : ''}
      <div style="padding:26px 22px;">
        <p style="margin:0 0 14px;font-size:15px;color:#333;">Dear ${b(who ? escH(who) : co + ' team')},</p>
        ${p(`You can now email attendees of ${escH(eventName(r.event_id))} from your exhibitor dashboard. Here is how it works, and a few simple rules.`)}
        ${button}
        ${h('How to send an email')}
        ${ol([
          `Tap ${b('Open Email attendees')} above.`,
          `Choose people. Start with ${b('Suggested for you')}. We put first the people who visited your booth, asked about your products or met your team. Each name shows why we picked them. Tap ${b('Who do you want to reach?')} to choose your sectors, kinds of people and job titles, and the suggestions follow. Or tap ${b('Search everyone')} and search by name, job, company, sector or city.`,
          'Write your email: a subject, a short message, and one button with a link if you want one. Add your name and job title.',
          'Choose where replies go. Your sign-in address is already filled in. To use a different address, we first email it a 6-digit code.',
          `Tap ${b('Preview')}, then ${b('Send me a test')}. Check it, then send.`,
        ])}
        ${h('What happens next')}
        ${ul([
          ...(mode === 'first' ? ['We read your first email before it goes, usually within one working day. After that, your emails go straight out.'] : mode === 'all' ? ['We read each email before it goes, usually within one working day.'] : []),
          `Your email goes from register@bharataiinnovation.com with your name and company on it, like this: &ldquo;Your Name from ${co} via Bharat AI Innovation&rdquo;.`,
          'Replies come straight to you.',
          `Up to ${day} emails go out each day, between 9 am and 9 pm. A bigger email goes out over a few days.`,
          `${b('Your emails')} shows each one, and how many people opened it and clicked your button. You can stop one that is still going out.`,
          'You don&rsquo;t see attendees&rsquo; email addresses or phone numbers. When someone replies, you get their address.',
        ])}
        ${h('Limits')}
        ${ul([
          `${co} can email up to ${limit} people for this event. If you need more, reply to this email.`,
          `Each attendee gets at most ${week} ${week === 1 ? 'email' : 'emails'} a week from all exhibitors together, and at most one from you every ${SAME_COMPANY_DAYS} days.`,
          'Every email has a link to stop emails from your company, or from all exhibitors.',
        ])}
        <div style="margin:24px 0 0;padding:18px 18px 10px;border:1px solid #F0D9C7;border-radius:12px;background:#FFF8F2;">
          <p style="margin:0 0 10px;font-size:16px;font-weight:bold;color:#1E2140;">Guidelines</p>
          ${ul([
            'Write to people who will find your offer useful. A short email to the right people works better than a long one to everyone.',
            'In the first two lines, say who you are and why you are writing to them.',
            'Keep it short: one offer, one link.',
            'Be honest. No claims you can&rsquo;t back up, no false deadlines, no prizes.',
            'Links must start with https and go to your own website.',
            'Never ask for passwords, OTPs, bank details or payment.',
            'When someone replies, carry on the conversation. Don&rsquo;t add them to your mailing lists unless they agree.',
          ])}
          <p style="margin:6px 0 8px;font-size:13px;line-height:1.6;color:#555;">We may stop an email, or switch this off for a company, if these guidelines are not followed.</p>
        </div>
        <p style="margin:22px 0 14px;font-size:14px;line-height:1.7;color:#555;">${b('Tip:')} list your products on the AI Marketplace with the sectors you sell to. Your suggestions get better.</p>
        ${p('Any questions? Just reply to this email. It reaches the organising team.')}
        <p style="margin:0;font-size:14px;line-height:1.7;color:#555;">Warm regards,<br>Team Bharat AI Innovation</p>
        <p style="margin:22px 0 0;font-size:11.5px;line-height:1.6;color:#999;text-align:center;">You are getting this because ${co} exhibits at ${escH(eventName(r.event_id))}.</p>
      </div>
    </div></body></html>`
  return { subject: 'You can now email Bharat AI attendees from your dashboard', html }
}

xm.get('/api/admin/exh-mail-guide/:key/preview', async (c) => {
  c.header('Cache-Control', 'no-store')
  const r = (await guideRows(c)).find(x => x.key === Number(c.req.param('key')))
  if (!r) return c.json({ error: 'Unknown company.' }, 404)
  const mail = await guideMail(c, r, true)
  return c.json({ to: r.email, subject: mail.subject, html: mail.html })
})
xm.post('/api/admin/exh-mail-guide/:key/send', async (c) => {
  if (!(await ready(c))) return c.json({ error: 'Not switched on yet.' }, 503)
  const b = await c.req.json().catch(() => ({})) as any
  const r = (await guideRows(c)).find(x => x.key === Number(c.req.param('key')))
  if (!r) return c.json({ error: 'Unknown company.' }, 404)
  if (r.sent_count && b.again !== true) return c.json({ error: 'Already sent on ' + r.sent_at.slice(0, 16) + '. Choose "Send again" to send it once more.', already: true }, 409)
  if (!EMAIL_RE.test(r.email)) return c.json({ error: 'This company has no booth contact email. Add one under Exhibitors first.' }, 400)
  if (!hooks.notify) return c.json({ error: 'Email is not set up.' }, 503)
  if (!r.account) r.account = await ensureExhibitorAccount(c, { id: r.key, company_name: r.company, contact_email: r.email }).catch(() => null) || 0
  const mail = await guideMail(c, r)
  const sent = await hooks.notify(c, r.email, mail.subject, mail.html)
  if (sent && sent.ok === false) return c.json({ error: sent.error || 'The email did not go.' }, 502)
  if (hooks.audit) await hooks.audit(c, GUIDE_ACTION, 'exhibitor', r.key, { to: r.email, company: r.company, event: r.event_id, again: b.again === true })
  return c.json({ ok: true, sent_at: nowIso() })
})
