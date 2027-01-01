// WhatsApp chat flows (24 Dec 2026): a conversation the team draws in Admin -> WhatsApp ->
// Chat flows. Someone writes a word ("brochure"), or writes to us for the first time, or the
// team starts it, and the steps run: say something, ask with buttons or a list, ask for words,
// open a form, show the shop, put a label on the chat, hand it to a person.
//
// The top half is plain functions with no database and no network (the smoke and the
// "Try it" box run the same ones). Tables: migration 0080. whatsapp.ts calls in; this file
// never imports it.

import type { DeskDeps } from './whatsapp-desk'

let d: DeskDeps
export function flowSetup(deps: DeskDeps) { d = deps }
export const MORE_MIGRATION = 'npx wrangler d1 execute bharatai-production --remote --file=./migrations/0080_whatsapp_more.sql'
let tables = false
export async function moreReady(c: any): Promise<boolean> {
  if (tables) return true
  try {
    await Promise.all(['wa_flows', 'wa_flow_runs', 'wa_forms', 'wa_form_answers', 'wa_items', 'wa_pays', 'wa_lines', 'wa_push', 'wa_alerts'].map(t => d.one(c, `SELECT 1 FROM ${t} LIMIT 1`)))
    tables = true
  } catch { tables = false }
  return tables
}

// ---------- the shape ----------

export type FlowOption = { id: string; text: string; next: string }
export type FlowNode = {
  id: string; type: 'say' | 'choice' | 'ask' | 'form' | 'shop' | 'mark' | 'person' | 'end'
  x: number; y: number; text: string; next: string
  image?: string            // say: a picture we hold
  options?: FlowOption[]    // choice
  save?: string             // choice, ask: the name the answer is kept under
  check?: 'any' | 'email' | 'phone' | 'number'
  form_id?: number; button?: string
  label?: string; assign?: string
}
export type FlowGraph = { start: string; nodes: FlowNode[] }
export const STEP_TYPES = ['say', 'choice', 'ask', 'form', 'shop', 'mark', 'person', 'end'] as const
export const STEP_NAMES: Record<string, string> = { say: 'Say something', choice: 'Ask with buttons', ask: 'Ask for words', form: 'Open a form', shop: 'Show the shop', mark: 'Label the chat', person: 'Hand to a person', end: 'End' }
// Steps that wait for the person before going on.
export const WAITS = new Set(['choice', 'ask', 'form'])
export const FLOW_STEPS_MAX = 60
const MAX_IN_A_ROW = 12
const PICTURE_RE = /^\/api\/uploads\/whatsapp\/[a-f0-9]{20}\.(jpg|png)$/

const line = (v: unknown, max: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max)
const words = (v: unknown, max: number) => String(v ?? '').replace(/\r/g, '').trim().slice(0, max)
const idOf = (v: unknown) => (/^[a-z0-9]{1,12}$/i.test(String(v ?? '')) ? String(v) : '')
export const answerKey = (v: unknown) => line(v, 24).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '')

// Whatever the screen sends, kept to the fields and lengths WhatsApp allows.
export function cleanGraph(raw: any): FlowGraph {
  const nodes: FlowNode[] = [], seen = new Set<string>()
  for (const r of (Array.isArray(raw?.nodes) ? raw.nodes : []).slice(0, FLOW_STEPS_MAX)) {
    const id = idOf(r?.id), type = String(r?.type || '') as FlowNode['type']
    if (!id || seen.has(id) || !STEP_TYPES.includes(type)) continue
    seen.add(id)
    const at = (v: unknown) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.max(0, Math.min(6000, n)) : 0 }
    const n: FlowNode = { id, type, x: at(r.x), y: at(r.y), text: words(r.text, 1000), next: type === 'person' || type === 'end' ? '' : idOf(r.next) }
    if (type === 'say' && PICTURE_RE.test(String(r.image || ''))) n.image = String(r.image)
    if (type === 'choice') {
      n.next = ''
      n.button = line(r.button, 20)
      n.options = (Array.isArray(r.options) ? r.options : []).slice(0, 10).map((o: any, i: number) => ({ id: idOf(o?.id) || 'o' + (i + 1), text: line(o?.text, 24), next: idOf(o?.next) }))
    }
    if (type === 'choice' || type === 'ask') n.save = answerKey(r.save)
    if (type === 'ask') n.check = ['email', 'phone', 'number'].includes(r.check) ? r.check : 'any'
    if (type === 'form') { n.form_id = Math.max(0, Math.floor(Number(r.form_id) || 0)); n.button = line(r.button, 30) }
    if (type === 'mark') { n.label = line(r.label, 24); n.assign = line(r.assign, 60) }
    if (type === 'person') n.assign = line(r.assign, 60)
    nodes.push(n)
  }
  return { start: idOf(raw?.start) || (nodes[0]?.id || ''), nodes }
}
export function readGraph(v: unknown): FlowGraph { try { return cleanGraph(JSON.parse(String(v || '{}'))) } catch { return { start: '', nodes: [] } } }

// What must be put right before the flow can be switched on, in plain words, each with its step.
export function flowProblems(g: FlowGraph, facts: { forms?: number[]; shop?: boolean } = {}): { id: string; words: string }[] {
  const out: { id: string; words: string }[] = [], by = new Map(g.nodes.map(n => [n.id, n]))
  const bad = (id: string, w: string) => { out.push({ id, words: w }) }
  if (!g.nodes.length) return [{ id: '', words: 'Add the first step.' }]
  if (!by.has(g.start)) bad('', 'Choose which step comes first.')
  const go = (n: FlowNode, to: string, what: string) => { if (to && !by.has(to)) bad(n.id, what + ' leads to a step that is not there any more.') }
  for (const n of g.nodes) {
    const long = n.text.length
    if (['say', 'choice', 'ask', 'form', 'shop', 'person'].includes(n.type) && !long) bad(n.id, 'Write the words for this step.')
    if (n.type === 'choice') {
      const o = n.options || []
      if (o.length < 2) bad(n.id, 'Give at least two answers to choose from.')
      if (o.some(x => !x.text)) bad(n.id, 'One answer has no words.')
      if (o.some(x => takenWord(x.text))) bad(n.id, TAKEN_WORDS)
      if (new Set(o.map(x => x.text.toLowerCase())).size !== o.length) bad(n.id, 'Two answers have the same words.')
      if (new Set(o.map(x => x.id)).size !== o.length) bad(n.id, 'Two answers are mixed up. Remove one and add it again.')
      if (o.length <= 3 && o.some(x => x.text.length > 20)) bad(n.id, 'A button takes 20 letters at most. Make the answers shorter, or add a fourth so it becomes a list.')
      for (const x of o) { if (!x.next) bad(n.id, 'The answer "' + (x.text || '?') + '" leads nowhere. Join it to a step.'); else go(n, x.next, 'The answer "' + x.text + '"') }
    }
    if (n.type === 'form' && (!n.form_id || (facts.forms && !facts.forms.includes(n.form_id)))) bad(n.id, 'Choose a form that is live.')
    if (n.type === 'shop' && facts.shop === false) bad(n.id, 'The shop has nothing in it yet. Add something in Shop first.')
    if (n.type === 'mark' && !n.label && !n.assign) bad(n.id, 'Choose a label or a person.')
    go(n, n.next, 'This step')
  }
  // A ring of steps that never waits for the person would talk for ever.
  for (const n of g.nodes) {
    let at: FlowNode | undefined = n, hops = 0
    const been = new Set<string>()
    while (at && !WAITS.has(at.type) && at.next) {
      if (been.has(at.id)) { bad(n.id, 'These steps go round in a circle without waiting for an answer. Put a question in between.'); break }
      been.add(at.id)
      at = by.get(at.next)
      if (++hops > FLOW_STEPS_MAX) break
    }
    if (out.length > 20) break
  }
  // Said once per ring, not once per step in it.
  let ring = false
  return out.filter(p => { const r = /round in a circle/.test(p.words); if (r && ring) return false; if (r) ring = true; return true })
}
// Steps nobody can reach: a hint, never a refusal.
export function lostSteps(g: FlowGraph): string[] {
  const by = new Map(g.nodes.map(n => [n.id, n])), seen = new Set<string>(), todo = [g.start]
  while (todo.length) {
    const n = by.get(String(todo.pop()))
    if (!n || seen.has(n.id)) continue
    seen.add(n.id)
    todo.push(n.next, ...(n.options || []).map(o => o.next))
  }
  return g.nodes.filter(n => !seen.has(n.id)).map(n => n.id)
}

// ---------- the walk ----------

export type Answers = Record<string, string>
// What to send: words, a question, a form, the shop.
export type FlowSend = { text: string; image?: string; interactive?: any; choices?: string[]; form_id?: number; button?: string; shop?: boolean }
export type FlowAct = { label?: string; assign?: string; open?: boolean }
export type FlowStepOut = { sends: FlowSend[]; acts: FlowAct[]; wait: string; end: '' | 'done' | 'person' }

// [Name] and [city] in the words become the person's name and what they answered.
export function fillWords(text: string, a: Answers): string {
  return text.replace(/\[([^\][\n]{1,80})\]/g, (whole, k) => { const v = a[answerKey(k)]; return v === undefined ? (answerKey(k) === 'name' ? 'there' : whole) : v })
}
// The tap comes back with this id, so an old button in the chat still says which step it was.
export const optionId = (flowId: number, node: string, opt: string) => `f:${flowId}:${node}:${opt}`
export function parseOptionId(v: unknown): { flow: number; node: string; opt: string } | null {
  const m = /^f:(\d{1,9}):([a-z0-9]{1,12}):([a-z0-9]{1,12})$/i.exec(String(v || ''))
  return m ? { flow: Number(m[1]), node: m[2], opt: m[3] } : null
}
export function choiceMessage(flowId: number, n: FlowNode, text: string): any {
  const o = n.options || []
  if (o.length <= 3) return { type: 'button', body: { text: text.slice(0, 1024) }, action: { buttons: o.map(x => ({ type: 'reply', reply: { id: optionId(flowId, n.id, x.id), title: x.text.slice(0, 20) } })) } }
  return { type: 'list', body: { text: text.slice(0, 1024) }, action: { button: n.button || 'Choose', sections: [{ title: 'Choose one', rows: o.map(x => ({ id: optionId(flowId, n.id, x.id), title: x.text.slice(0, 24) })) }] } }
}
// From this step on, until the flow must wait for the person or ends.
export function walk(g: FlowGraph, from: string, a: Answers, flowId = 0): FlowStepOut {
  const by = new Map(g.nodes.map(n => [n.id, n])), out: FlowStepOut = { sends: [], acts: [], wait: '', end: '' }
  let at = from
  for (let i = 0; i < MAX_IN_A_ROW; i++) {
    const n = by.get(at)
    if (!n) { out.end = 'done'; return out }
    const text = fillWords(n.text, a)
    if (n.type === 'say') out.sends.push({ text, ...(n.image ? { image: n.image } : {}) })
    else if (n.type === 'choice') { out.sends.push({ text, interactive: choiceMessage(flowId, n, text), choices: (n.options || []).map(o => o.text) }); out.wait = n.id; return out }
    else if (n.type === 'ask') { out.sends.push({ text }); out.wait = n.id; return out }
    else if (n.type === 'form') { out.sends.push({ text, form_id: n.form_id, button: n.button }); out.wait = n.id; return out }
    else if (n.type === 'shop') out.sends.push({ text, shop: true })
    else if (n.type === 'mark') out.acts.push({ ...(n.label ? { label: n.label } : {}), ...(n.assign ? { assign: n.assign } : {}) })
    else if (n.type === 'person') { if (text) out.sends.push({ text }); out.acts.push({ open: true, ...(n.assign ? { assign: n.assign } : {}) }); out.end = 'person'; return out }
    else { if (text) out.sends.push({ text }); out.end = 'done'; return out }
    if (!n.next) { out.end = 'done'; return out }
    at = n.next
  }
  out.end = 'done'
  return out
}

export type FlowInput = { text: string; id?: string; form?: Answers | null; formId?: number; button?: boolean }
// Words WhatsApp messages already use for something else: they never reach a flow.
const TAKEN_RE = /^\s*(stop|stop messages?|unsubscribe|opt\s*-?\s*out|band karo|बंद|बंद करो|start|subscribe|unstop)\s*[.!]*\s*$/i
export const takenWord = (v: unknown) => TAKEN_RE.test(String(v ?? ''))
export const TAKEN_WORDS = 'STOP takes a person off our messages and START puts them back, so these words cannot be used here. Use other words.'
const same = (a: string, b: string) => a.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim() === b.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim()
// Is this an answer to the step we are waiting on? `old`: a button from further up the chat
// (another step, another flow, an earlier message). It is never the answer, whatever its
// words are, and it is not counted against them as a wrong one.
export function answerFor(n: FlowNode, x: FlowInput, flowId = 0): { ok: true; next: string; saved: Answers; } | { ok: false; words: string; old?: boolean } {
  const tap = parseOptionId(x.id), here = !!tap && tap.node === n.id && tap.flow === flowId
  const old = !!(x.id || x.button) && !here
  if (n.type === 'choice') {
    const o = n.options || [], typed = x.text.trim()
    const hit = here ? o.find(q => q.id === tap!.opt) : x.id ? undefined
      : typed ? o.find(q => same(q.text, typed)) || (/^\d{1,2}$/.test(typed) ? o[Number(typed) - 1] : undefined) : undefined
    return hit ? { ok: true, next: hit.next, saved: n.save ? { [n.save]: hit.text } : {} } : { ok: false, words: 'Please tap one of the answers below.', old: old || here }
  }
  if (n.type === 'ask') {
    if (old || here) return { ok: false, words: 'Please type your answer.', old: true }
    const v = x.text.replace(/\s+/g, ' ').trim().slice(0, 400), digits = v.replace(/\D/g, '')
    if (!v) return { ok: false, words: 'Please type your answer.' }
    if (n.check === 'email' && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v)) return { ok: false, words: 'That does not look like an email address. Please type it again.' }
    if (n.check === 'phone' && (digits.length < 10 || digits.length > 15)) return { ok: false, words: 'Please type the full mobile number.' }
    if (n.check === 'number' && !/^[\d,]+(\.\d+)?$/.test(v)) return { ok: false, words: 'Please type a number.' }
    return { ok: true, next: n.next, saved: n.save ? { [n.save]: v } : {} }
  }
  if (n.type === 'form') return x.form && (!x.formId || !n.form_id || x.formId === n.form_id) ? { ok: true, next: n.next, saved: x.form } : { ok: false, words: 'Please tap the button and fill in the form.', old }
  return { ok: false, words: '' }
}
export const HAND_OVER = 'Thank you. Someone from our team will answer you here.'
export const MISSES_MAX = 2

// Does this message start a flow? A word beats "their first message".
export function startsWith(text: string, list: { id: number; starts: string; words: string[] }[], first: boolean): number {
  const said = ' ' + text.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim() + ' '
  // A long message is a real question for a person, not a word that starts a flow.
  if (said.trim() && said.length <= 80) for (const f of list) if (f.starts === 'words' && f.words.some(k => { const q = k.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim(); return q && said.includes(' ' + q + ' ') })) return f.id
  if (first) for (const f of list) if (f.starts === 'first') return f.id
  return 0
}
export const cleanWords = (v: unknown): string[] => {
  const out: string[] = []
  for (const x of (Array.isArray(v) ? v : String(v ?? '').split(','))) { const w = line(x, 40); if (w && !out.some(o => o.toLowerCase() === w.toLowerCase())) out.push(w); if (out.length >= 15) break }
  return out
}
const readJson = (v: unknown, dflt: any) => { try { const x = JSON.parse(String(v || '')); return x ?? dflt } catch { return dflt } }

// "Try it": the whole talk again from the start with the answers given so far. Sends nothing.
export function tryFlow(g: FlowGraph, name: string, said: FlowInput[], flowId = 0): { talk: { out: boolean; text: string; choices?: string[]; form?: boolean; shop?: boolean; image?: string }[]; wait: string; end: string; answers: Answers } {
  const a: Answers = name ? { name } : {}, talk: any[] = []
  const show = (r: FlowStepOut) => { for (const s of r.sends) talk.push({ out: true, text: s.text, ...(s.choices ? { choices: s.choices } : {}), ...(s.form_id !== undefined ? { form: true, choices: [s.button || 'Open the form'] } : {}), ...(s.shop ? { shop: true } : {}), ...(s.image ? { image: s.image } : {}) }) }
  let r = walk(g, g.start, a, flowId), misses = 0
  show(r)
  for (const x of said.slice(0, 60)) {
    if (!r.wait) break
    talk.push({ out: false, text: x.text })
    const n = g.nodes.find(q => q.id === r.wait)
    const got = n ? answerFor(n, x, flowId) : { ok: false as const, words: '' }
    if (!got.ok) {
      if (++misses >= MISSES_MAX) { talk.push({ out: true, text: HAND_OVER }); return { talk, wait: '', end: 'person', answers: a } }
      const again = walk(g, r.wait, a, flowId)
      if (again.sends[0]) again.sends[0] = { ...again.sends[0], text: got.words + '\n\n' + again.sends[0].text }
      show(again)
      continue
    }
    misses = 0
    Object.assign(a, got.saved)
    r = got.next ? walk(g, got.next, a, flowId) : { sends: [], acts: [], wait: '', end: 'done' }
    show(r)
  }
  return { talk, wait: r.wait, end: r.end, answers: a }
}

// ---------- the database side ----------

export type FlowTools = {
  // Sends one message in this chat; false when it did not go (they said STOP, Meta refused).
  send: (s: FlowSend) => Promise<boolean>
  act: (a: FlowAct) => Promise<void>
  name: string
}
export const shapeFlow = (r: any) => ({ id: Number(r.id), title: String(r.title), on: Number(r.is_on) === 1, starts: String(r.starts), words: cleanWords(readJson(r.words, [])), graph: readGraph(r.graph), updated_at: r.updated_at || r.created_at || '', by: String(r.updated_by || r.created_by || '') })
export async function flowList(c: any): Promise<any[]> {
  const rows = await d.all(c, 'SELECT * FROM wa_flows ORDER BY is_on DESC, id DESC LIMIT 100')
  const n = await d.all(c, "SELECT flow_id, state, COUNT(*) AS n FROM wa_flow_runs GROUP BY flow_id, state")
  return rows.map(r => { const s = shapeFlow(r), k: Record<string, number> = {}; for (const x of n) if (Number(x.flow_id) === s.id) k[String(x.state)] = Number(x.n); return { ...s, counts: k } })
}
async function finish(c: any, runId: number, state: string, a: Answers, node = '') {
  await d.run(c, "UPDATE wa_flow_runs SET state = ?, node = ?, answers = ?, updated_at = datetime('now') WHERE id = ? AND state = 'waiting'", state, node, JSON.stringify(a), runId)
}
// Sends what the walk asked for and writes down where the person now stands.
async function play(c: any, runId: number, r: FlowStepOut, a: Answers, t: FlowTools): Promise<boolean> {
  for (const s of r.sends) if (!(await t.send(s))) { await finish(c, runId, 'left', a); return false }
  for (const x of r.acts) await t.act(x)
  if (r.wait) await d.run(c, "UPDATE wa_flow_runs SET node = ?, misses = 0, answers = ?, updated_at = datetime('now') WHERE id = ? AND state = 'waiting'", r.wait, JSON.stringify(a), runId)
  else await finish(c, runId, r.end || 'done', a)
  return true
}
// `by`: the person on the team who starts it, or '' when a message started it. Only the team
// ends a flow that is already running: two quick messages must not throw each other out.
export async function startFlow(c: any, flowId: number, number: string, t: FlowTools, by: string): Promise<boolean> {
  const row = await d.one(c, 'SELECT * FROM wa_flows WHERE id = ?', flowId)
  if (!row) return false
  const f = shapeFlow(row), a: Answers = t.name ? { name: t.name } : {}
  if (by) await d.run(c, "UPDATE wa_flow_runs SET state = 'left', updated_at = datetime('now') WHERE wa_number = ? AND state = 'waiting'", number)
  // Two messages arriving together cannot both start it: one waiting row per number.
  const ins = await d.run(c, 'INSERT OR IGNORE INTO wa_flow_runs (flow_id, wa_number, name, answers, started_by) VALUES (?, ?, ?, ?, ?)', flowId, number, t.name.slice(0, 120), JSON.stringify(a), by)
  if (d.changed(ins) !== 1) return false
  return play(c, Number((ins as any)?.meta?.last_row_id || 0), walk(f.graph, f.graph.start, a, flowId), a, t)
}
// The team wrote to them: a person is talking now, so the flow steps back.
export async function stopFlowFor(c: any, number: string) {
  if (await moreReady(c)) await d.run(c, "UPDATE wa_flow_runs SET state = 'stopped', updated_at = datetime('now') WHERE wa_number = ? AND state = 'waiting'", number)
}
export const RUN_HOURS = 24
const STARTS_A_DAY = 5
const BUSY_SECONDS = 90
// One message from a person. True: a flow took it, so nobody else (Bharti, the keyword
// answers) should.
export async function flowInbound(c: any, x: FlowInput & { from: string; messageId: number; button: boolean }, t: FlowTools): Promise<boolean> {
  if (!(await moreReady(c))) return false
  const run = await d.one(c, `SELECT r.*, CASE WHEN r.updated_at > datetime('now', '-${RUN_HOURS} hours') THEN 1 ELSE 0 END AS fresh,
      CASE WHEN r.updated_at > datetime('now', '-${BUSY_SECONDS} seconds') THEN 1 ELSE 0 END AS busy FROM wa_flow_runs r WHERE r.wa_number = ? AND r.state = 'waiting'`, x.from)
  if (run && Number(run.fresh) !== 1) await d.run(c, "UPDATE wa_flow_runs SET state = 'left', updated_at = datetime('now') WHERE id = ? AND state = 'waiting'", run.id)
  if (run && Number(run.fresh) === 1) {
    const row = await d.one(c, 'SELECT * FROM wa_flows WHERE id = ?', run.flow_id), f = row ? shapeFlow(row) : null
    const n = f?.graph.nodes.find(q => q.id === String(run.node)), a: Answers = readJson(run.answers, {})
    // The message before this one is being answered right now and the next question is on its
    // way. This one stays in the chat, and nobody else answers it. A run left half-way (the
    // work was cut short) frees itself after a minute and a half.
    if (f && !String(run.node) && Number(run.busy) === 1) return !x.form // a form that came back is thanked as any form is
    // The step was taken out while they were reading it: the flow ends and they are answered as usual.
    if (!f || !n) { await finish(c, Number(run.id), 'left', a); return false }
    // Only one of two quick messages is the answer to this step.
    const mine = async () => d.changed(await d.run(c, "UPDATE wa_flow_runs SET node = '', updated_at = datetime('now') WHERE id = ? AND state = 'waiting' AND node = ?", run.id, n.id)) === 1
    const got = answerFor(n, x, f.id)
    // A form they opened earlier comes back while we wait for something else: it is thanked
    // and shown to the team as any form is, and the question we asked still stands.
    if (x.form && !got.ok) return false
    if (got.ok) {
      if (!(await mine())) return true
      Object.assign(a, got.saved)
      await play(c, Number(run.id), got.next ? walk(f.graph, got.next, a, f.id) : { sends: [], acts: [], wait: '', end: 'done' }, a, t)
      return true
    }
    if (!(await mine())) return true
    if (!got.old && Number(run.misses) + 1 >= MISSES_MAX) {
      await t.send({ text: HAND_OVER })
      await t.act({ open: true })
      await finish(c, Number(run.id), 'person', a, n.id)
      return true
    }
    const again = walk(f.graph, n.id, a, f.id)
    for (const s of again.sends) await t.send({ ...s, text: got.words + '\n\n' + s.text, ...(s.interactive ? { interactive: { ...s.interactive, body: { text: (got.words + '\n\n' + s.text).slice(0, 1024) } } } : {}) })
    await d.run(c, "UPDATE wa_flow_runs SET node = ?, misses = misses + ?, updated_at = datetime('now') WHERE id = ? AND state = 'waiting'", n.id, got.old ? 0 : 1, run.id)
    return true
  }
  // An old button from a flow that is over says its words again as a message; it starts nothing.
  if (parseOptionId(x.id)) return false
  const on = (await d.all(c, "SELECT id, starts, words FROM wa_flows WHERE is_on = 1 AND starts IN ('words', 'first') ORDER BY id")).map(r => ({ id: Number(r.id), starts: String(r.starts), words: cleanWords(readJson(r.words, [])) }))
  if (!on.length || !x.text.trim()) return false
  // "Their first message" may be two messages sent together ("Hi", "I want a booth"): what came
  // in the minute before counts as the same hello, and the greeting is only ever given once.
  const s = await d.one(c, `SELECT
      SUM(CASE WHEN direction = 'in' AND id <> ? AND datetime(created_at) < (SELECT datetime(x.created_at, '-60 seconds') FROM wa_messages x WHERE x.id = ?) THEN 1 ELSE 0 END) AS before_in,
      (SELECT COUNT(*) FROM wa_flow_runs r WHERE r.wa_number = ?) AS runs,
      SUM(CASE WHEN direction = 'out' AND test = 0 AND created_by NOT IN ('automatic', 'bharti', 'chat flow') THEN 1 ELSE 0 END) AS ours,
      SUM(CASE WHEN direction = 'out' AND kind = 'reply' AND created_by NOT IN ('automatic', 'bharti', 'chat flow') AND created_at > datetime('now', '-12 hours') THEN 1 ELSE 0 END) AS person
    FROM wa_messages WHERE wa_number = ?`, x.messageId, x.messageId, x.from, x.from)
  const id = startsWith(x.text, on, !Number(s?.before_in || 0) && !Number(s?.ours || 0) && !Number(s?.runs || 0))
  // A tapped button always starts its flow; typed words do not cut in on a person who is answering.
  if (!id || (!x.button && Number(s?.person || 0) > 0)) return false
  const today = await d.one(c, "SELECT COUNT(*) AS n FROM wa_flow_runs WHERE wa_number = ? AND created_at > datetime('now', '-1 day')", x.from)
  if (Number(today?.n || 0) >= STARTS_A_DAY) return false
  // The same word twice in a few seconds is one wish, not two.
  if (await d.one(c, "SELECT id FROM wa_flow_runs WHERE wa_number = ? AND flow_id = ? AND state IN ('done', 'person') AND created_at > datetime('now', '-10 seconds') LIMIT 1", x.from, id)) return true
  if (await startFlow(c, id, x.from, t, '')) return true
  // Another message sent together with this one has just started a flow: that one answers.
  return !!(await d.one(c, "SELECT id FROM wa_flow_runs WHERE wa_number = ? AND state = 'waiting' LIMIT 1", x.from))
}
export async function tidyRuns(c: any) {
  if (await moreReady(c)) await d.run(c, `UPDATE wa_flow_runs SET state = 'left', updated_at = datetime('now') WHERE state = 'waiting' AND updated_at < datetime('now', '-${RUN_HOURS} hours')`)
}
