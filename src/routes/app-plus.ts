import { Hono } from 'hono'
import { netWhoAmI, netAppShut, netAudit } from './networking-plus'
import { humanText } from '../lib/human-text'

// ==================== ASK ANYTHING (8 Dec 2026) ====================
//
// The organiser compared the app with GITEX's (8 Dec 2026: "check if we have all these
// features as gitex app has") and said "build app features". GITEX opens on six cards: AI
// Assistant, AI Plan, Exhibitors, Sessions, Connect, Products. We had the last four; this
// file and public/js/app-plus.js add the first two and the six-card "Start here" on Home.
//
// Ask anything: an attendee asks in their own words ("When is the IDFC keynote?", "Which
// stands do cybersecurity?", "Where is Kalam Theatre?"). The app already holds what they may
// see (the programme without drafts, the exhibitor list only while it is switched on, the
// speakers), so it picks the facts that match the question and sends those few lines here.
// Workers AI (Cloudflare, who host the app) writes the answer from them alone and names the
// facts it used; the app shows those as cards with their buttons. Nothing about the person
// goes to the model, only the question and the event's own public facts.
//
// Rules: signed in, the app open to them (the summit's pass rule, as networking-plus), 30
// questions a day (admin_audit 'app.ask'), facts at most 30 lines of 500 characters. When the
// model is missing or fails, the answer is { ai: false } and the app shows the facts it
// matched, so a question is never left with nothing.
//
// Plan my day needs no server: it is worked out on the phone from the same programme, the
// person's own profile and My Agenda (public/js/app-plus.js).
// Test: scripts/verify/smoke-app-plus.mjs.

const ap = new Hono<{ Bindings: any }>()
export const ASK_PER_DAY = 30
export const ASK_MODELS = ['@cf/meta/llama-3.3-70b-instruct-fp8-fast', '@cf/meta/llama-3.1-8b-instruct']
const FACT_ID = /^[A-Z][0-9]{1,7}$/
export type Fact = { id: string; text: string }

// The facts the app sent, as plain one-line text: at most 30, each at most 500 characters,
// 12,000 in all. Anything else is dropped, never trusted.
export function cleanFacts(v: unknown): Fact[] {
  const out: Fact[] = []
  let total = 0
  for (const f of Array.isArray(v) ? v : []) {
    if (out.length >= 30) break
    const id = String((f as any)?.id ?? '').trim()
    const text = String((f as any)?.text ?? '').replace(/[\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 500)
    if (!FACT_ID.test(id) || text.length < 3 || out.some((x) => x.id === id)) continue
    if (total + text.length > 12000) break
    total += text.length
    out.push({ id, text })
  }
  return out
}

// The fact ids an answer names, [S12] or [S12, E4], only ones that were sent, in order.
export function citesIn(answer: string, facts: Fact[]): string[] {
  const known = new Set(facts.map((f) => f.id))
  const out: string[] = []
  for (const m of String(answer || '').matchAll(/\[([A-Z][0-9]{1,7}(?:\s*,\s*[A-Z][0-9]{1,7})*)\]/g)) {
    for (const id of m[1].split(',').map((x) => x.trim())) if (known.has(id) && !out.includes(id)) out.push(id)
  }
  return out
}

export function askSystem(eventName: string, facts: Fact[]): string {
  return 'You answer questions from people attending ' + eventName + ', in its app. '
    + 'Use ONLY the facts below. Never invent a time, a place, a name, a price or a rule. '
    + 'After each thing you state, name the fact it came from in square brackets, for example [S12]. '
    + 'If the facts do not answer the question, say so in one sentence and say where in the app to look: Sessions (the programme), Exhibitors (the stands), Network (people to meet) or Profile (their pass). '
    + 'Write plain, short English for someone reading on a phone: at most 90 words, no headings, no tables, no markdown. '
    + 'Never use a dash as a pause or for a range (write "10 am to 11 am"), and start each line of a list with "• ". '
    + 'Times are Indian time, as written in the facts.\n\nFACTS:\n'
    + facts.map((f) => '[' + f.id + '] ' + f.text).join('\n')
}

// The model's words, cleaned for showing as plain text: no markdown, no long dashes (lib/human-text.ts), at most 900 characters.
export function tidyAnswer(raw: unknown): string {
  return humanText(String(raw ?? '').replace(/\*\*|__|`|^#+\s*/gm, '').replace(/\n{3,}/g, '\n\n').trim(), { hyphen: false }).slice(0, 900)
}

const one = async (c: any, sql: string, ...a: any[]) => (await c.env.DB.prepare(sql).bind(...a).first()) as any

ap.post('/api/app/ask', async (c) => {
  c.header('Cache-Control', 'no-store')
  const me = await netWhoAmI(c)
  if (!me) return c.json({ error: 'Please sign in again to ask.', code: 'signin' }, 401)
  const shut = await netAppShut(c, me)
  if (shut) return c.json({ error: shut, code: 'no_app' }, 403)
  const b = (await c.req.json().catch(() => ({}))) as any
  const q = String(b?.q ?? '').replace(/\s+/g, ' ').trim().slice(0, 300)
  if (q.length < 3) return c.json({ error: 'Type your question in a few words.' }, 400)
  const facts = cleanFacts(b?.facts)
  const used = Number((await one(c, "SELECT COUNT(*) AS n FROM admin_audit WHERE action = 'app.ask' AND entity = 'attendee' AND entity_id = ? AND created_at > datetime('now', '-1 day')", String(me.id)).catch(() => null))?.n || 0)
  if (used >= ASK_PER_DAY) return c.json({ error: 'That is ' + ASK_PER_DAY + ' questions today. The Sessions and Exhibitors tabs have everything too, or come back tomorrow.' }, 429)
  const eventName = String(b?.event || '').replace(/[^\w\s,.&()-]/g, '').trim().slice(0, 80) || 'Bharat AI Innovation'
  let answer = ''
  if (c.env?.AI && facts.length) {
    const system = askSystem(eventName, facts)
    for (const model of ASK_MODELS) {
      try {
        const out: any = await Promise.race([
          c.env.AI.run(model, { messages: [{ role: 'system', content: system }, { role: 'user', content: q }], max_tokens: 300, temperature: 0.1 }),
          new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 15000)),
        ])
        answer = tidyAnswer(out?.response ?? out?.result?.response ?? '')
        if (answer.length >= 8) break
      } catch { /* the next model, then the facts alone */ }
    }
  }
  const ai = answer.length >= 8
  try { await netAudit(c, 'app.ask', 'attendee', me.id, { ev: me.ev, ai, facts: facts.length }, { actor: 'attendee:' + me.id, kind: 'public' }) } catch { /* the answer stands either way */ }
  if (!ai) return c.json({ ai: false, left: Math.max(0, ASK_PER_DAY - used - 1) })
  return c.json({ ai: true, answer, cites: citesIn(answer, facts), left: Math.max(0, ASK_PER_DAY - used - 1) })
})

export default ap
