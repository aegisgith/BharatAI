// WhatsApp, the second set (24 Dec 2026): chat flows, forms, the shop and a payment asked
// for in a chat, our other numbers, and the Replies screen as a phone app with alerts.
// The parts with no database live in whatsapp-flows.ts, whatsapp-forms.ts, whatsapp-shop.ts
// and whatsapp-phone.ts; this file is the routes and what happens when a message arrives.
// whatsapp.ts hands its helpers over (moreSetup) and mounts these routes; nothing here
// imports it. Tables: migration 0080. Until it runs, every route here says so and
// everything that was there before works as before.

import { Hono } from 'hono'
import type { DeskDeps } from './whatsapp-desk'
import { chatShape, cleanLabels, deskChats, deskReady, deskTeam, saveChat } from './whatsapp-desk'
import { HAND_OVER, MORE_MIGRATION, STEP_NAMES, TAKEN_WORDS, cleanGraph, cleanWords, flowInbound, flowList, flowProblems, flowSetup, lostSteps, moreReady, readGraph, shapeFlow, startFlow, stopFlowFor, takenWord, tidyRuns, tryFlow,
  type FlowAct, type FlowSend, type FlowTools } from './whatsapp-flows'
import { FIELD_TYPES, answerMap, answerWords, cleanForm, formJson, formMessage, formMetaName, formProblems, formToken, parseFormToken, readAnswers, readFields, refusalWords, shapeForm } from './whatsapp-forms'
import { ITEMS_MAX, PAY_TYPE, amounts, cleanBuyer, cleanItem, cleanPay, itemMessage, parseTap, payIdOf, payMessage, payTypeOf, rupeeWords, shapeItem, shopMessage, type Item } from './whatsapp-shop'
import { PHONE_MANIFEST, PHONE_SW, cleanSub, phonePage, phoneSetup, pushChat, pushOne, vapidFor } from './whatsapp-phone'

export { MORE_MIGRATION, moreReady, stopFlowFor, tidyRuns }
export const MORE_VERSION = '20261225a'

// What index.tsx lends us for the pay page: its checkout is the only one there is.
export type PayHooks = {
  on: (c: any) => Promise<boolean>
  linkToken: (c: any, orderId: string) => Promise<string>
  page: (title: string, body: string) => string
  h1: (t: string) => string; p: (t: string) => string; button: (href: string, label: string) => string
  rows: (r: [string, string][]) => string; esc: (v: any) => string; rupees: (paise: number) => string
  email: (c: any, to: string, subject: string, html: string) => Promise<any>
  teamEmail: (c: any) => Promise<string>
  header: (title: string, sub: string) => string
  ist: (v: any) => string
}
export type MoreDeps = DeskDeps & {
  site: string
  loadCfg: (c: any) => Promise<any>
  connected: (cfg: any) => boolean
  graph: (cfg: any, method: string, path: string, body?: any, extra?: any) => Promise<{ ok: boolean; status: number; json: any; code: number; message: string }>
  sendNow: (c: any, cfg: any, row: Record<string, any>, line?: string) => Promise<{ ok: boolean; id: number; error?: string }>
  actorOf: (c: any) => string
  accountOf: (c: any) => number // the signed-in staff account, 0 for the shared password
  note: (c: any, action: string, id: any, detail: any) => Promise<void>
  ready: (c: any) => Promise<boolean>
  errorWords: (code: number, message: string) => string
  shownNumber: (n: string) => string
  secret: (c: any) => string
  hmacHex: (secret: string, msg: string) => Promise<string>
  sameText: (a: string, b: string) => boolean
  pay: () => PayHooks | undefined
  closedWords: string
}
let M: MoreDeps
export function moreSetup(deps: MoreDeps) { M = deps; flowSetup(deps); phoneSetup(deps) }

const more = new Hono<{ Bindings: any }>()
const line = (v: unknown, max: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max)
const digits = (v: unknown) => String(v ?? '').replace(/\D/g, '')
const missing = (c: any) => c.json({ error: 'One step is left: run migration 0080 once, then press Refresh.', command: MORE_MIGRATION }, 409)
const me = (c: any) => M.actorOf(c).replace(/^unnamed operator$/, '')
const body = async (c: any) => (await c.req.json().catch(() => ({}))) as any
// A cell that starts like a formula is read as text by a spreadsheet, never run.
const cell = (v: unknown) => { let s = String(v ?? '').replace(/\r?\n/g, ' '); if (/^[=+\-@\t]/.test(s)) s = "'" + s; return /[",]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s }
const csv = (name: string, lines: string[][]) => new Response('﻿' + lines.map(l => l.map(cell).join(',')).join('\r\n') + '\r\n',
  { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'whatsapp'}.csv"`, 'Cache-Control': 'no-store' } })
const ist = (t: unknown) => { const s = String(t || ''); if (!s) return ''; const x = Date.parse(s.replace(' ', 'T') + 'Z'); return Number.isFinite(x) ? new Date(x + 19800000).toISOString().slice(0, 16).replace('T', ' ') : '' }

// ---------- one chat ----------
type Who = { open: boolean; stopped: boolean; name: string; last: any }
async function chatOf(c: any, n: string): Promise<Who | null> {
  const k = await M.one(c, "SELECT opted_out_at, name, CASE WHEN last_in_at > datetime('now', '-1 day') THEN 1 ELSE 0 END AS open FROM wa_contacts WHERE wa_number = ?", n).catch(() => null)
  if (!k) return null
  const last = await M.one(c, "SELECT attendee_id, name, event_id FROM wa_messages WHERE wa_number = ? AND name <> '' ORDER BY id DESC LIMIT 1", n).catch(() => null)
  return { open: Number(k.open) === 1, stopped: !!k.opted_out_at, name: String(last?.name || k.name || ''), last }
}
const sendTo = (c: any, cfg: any, n: string, who: Who, payload: any, by: string) => M.sendNow(c, cfg, { event_id: Number(who.last?.event_id || 1), direction: 'out', kind: 'reply', wa_number: n,
  attendee_id: who.last?.attendee_id ?? null, name: who.name.slice(0, 120), template: '', payload: JSON.stringify(payload), created_by: by })
// A message the team sends by hand in a chat: only to someone who wrote in the last day.
async function teamChat(c: any, raw: unknown): Promise<{ n: string; who: Who; cfg: any } | Response> {
  const n = digits(raw), cfg = await M.loadCfg(c)
  if (!M.connected(cfg)) return c.json({ error: 'WhatsApp is not connected yet. Open Setup and follow the steps.' }, 409)
  const who = n ? await chatOf(c, n) : null
  if (!who) return c.json({ error: 'That chat is not here.' }, 404)
  if (who.stopped) return c.json({ error: 'This person said STOP, so nothing can be sent to them until they write START.' }, 409)
  if (!who.open) return c.json({ error: M.closedWords, closed: true }, 409)
  return { n, who, cfg }
}
async function itemsOn(c: any): Promise<Item[]> { return (await M.all(c, 'SELECT * FROM wa_items WHERE is_on = 1 ORDER BY sort, id LIMIT 10')).map(shapeItem) }
const payOn = async (c: any) => { try { const h = M.pay(); return !!h && (await h.on(c)) } catch { return false } }
async function markChat(c: any, n: string, a: FlowAct, by: string) {
  if (!(await deskReady(c))) return
  const cur = chatShape((await deskChats(c, [n])).get(n))
  const ch: any = {}
  if (a.label) ch.labels = cleanLabels([...cur.labels, a.label])
  if (a.assign && (await deskTeam(c)).includes(a.assign)) ch.assigned_to = a.assign
  if (a.open) ch.closed = false
  if (Object.keys(ch).length) await saveChat(c, n, ch, by)
}

// ---------- our other numbers ----------
// The numbers switched on, other than the main one. Read once per request.
export async function linesOn(c: any, cfg: any): Promise<Map<string, any>> {
  if (cfg._lines) return cfg._lines
  const m = new Map<string, any>()
  if (await moreReady(c)) for (const r of await M.all(c, 'SELECT phone_id, label, shown, name FROM wa_lines WHERE is_on = 1').catch(() => [] as any[])) if (String(r.phone_id) !== String(cfg.phoneId)) m.set(String(r.phone_id), r)
  cfg._lines = m
  return m
}
const lineName = (r: any) => String(r?.label || r?.shown || r?.name || 'Second number')
// Which of our numbers a message leaves from. A bulk send: the one chosen for it. One
// person: the number they last wrote to, because WhatsApp's free 24 hours belong to that
// number. `forced`: chosen on the screen ('' is the main number, on purpose).
export async function linePhone(c: any, cfg: any, row: any, forced?: string): Promise<string> {
  const on = await linesOn(c, cfg)
  if (!on.size) return String(cfg.phoneId)
  let pid = ''
  if (forced !== undefined) pid = forced
  else {
    const had = row.id ? await M.one(c, 'SELECT phone_id FROM wa_message_lines WHERE message_id = ?', row.id) : null
    if (had) pid = String(had.phone_id)
    else if (row.batch_id != null) pid = String((await M.one(c, 'SELECT phone_id FROM wa_batch_lines WHERE batch_id = ?', row.batch_id))?.phone_id || '')
    else if (!Number(row.test)) pid = String((await M.one(c, 'SELECT phone_id FROM wa_contact_lines WHERE wa_number = ?', String(row.wa_number)))?.phone_id || '')
  }
  if (!pid || !on.has(pid)) {
    if (row.id) await M.run(c, 'DELETE FROM wa_message_lines WHERE message_id = ?', row.id)
    return String(cfg.phoneId)
  }
  if (row.id) await M.run(c, 'INSERT OR REPLACE INTO wa_message_lines (message_id, phone_id) VALUES (?, ?)', row.id, pid)
  return pid
}
// Someone wrote to us: remember which of our numbers they wrote to.
export async function lineSeen(c: any, cfg: any, pid: string, from: string, messageId: number) {
  if (!pid || !(await moreReady(c))) return
  if (pid !== String(cfg.phoneId) && (await linesOn(c, cfg)).has(pid)) {
    await M.run(c, "INSERT INTO wa_contact_lines (wa_number, phone_id, updated_at) VALUES (?, ?, datetime('now')) ON CONFLICT(wa_number) DO UPDATE SET phone_id = excluded.phone_id, updated_at = excluded.updated_at", from, pid)
    if (messageId) await M.run(c, 'INSERT OR REPLACE INTO wa_message_lines (message_id, phone_id) VALUES (?, ?)', messageId, pid)
  } else await M.run(c, 'DELETE FROM wa_contact_lines WHERE wa_number = ?', from)
}
// For the screen: the number each chat is on, and each message went through.
export async function lineOfChats(c: any, cfg: any, numbers: string[]): Promise<Map<string, string>> {
  const out = new Map<string, string>(), on = await linesOn(c, cfg).catch(() => new Map<string, any>())
  if (!on.size) return out
  for (let i = 0; i < numbers.length; i += 90) {
    const part = numbers.slice(i, i + 90)
    for (const r of await M.all(c, `SELECT wa_number, phone_id FROM wa_contact_lines WHERE wa_number IN (${part.map(() => '?').join(',')})`, ...part)) if (on.has(String(r.phone_id))) out.set(String(r.wa_number), lineName(on.get(String(r.phone_id))))
  }
  return out
}
export async function lineOfMessages(c: any, cfg: any, ids: number[]): Promise<Map<number, string>> {
  const out = new Map<number, string>(), on = await linesOn(c, cfg).catch(() => new Map<string, any>())
  if (!on.size || !ids.length) return out
  for (const r of await M.all(c, `SELECT message_id, phone_id FROM wa_message_lines WHERE message_id IN (${ids.slice(0, 90).map(() => '?').join(',')})`, ...ids.slice(0, 90))) out.set(Number(r.message_id), lineName(on.get(String(r.phone_id)) || { label: 'A number now switched off' }))
  return out
}
export async function batchLine(c: any, cfg: any, batchId: number, pid: unknown): Promise<boolean> {
  const id = String(pid || '')
  if (!id || !(await linesOn(c, cfg)).has(id)) return false
  await M.run(c, 'INSERT OR REPLACE INTO wa_batch_lines (batch_id, phone_id) VALUES (?, ?)', batchId, id)
  return true
}
// What the main screen needs to know at every refresh. Never throws.
// `cfgOrSoon`: the settings, or the promise of them, so the screen can ask for all of it at once.
export async function moreState(c: any, cfgOrSoon: any) {
  const on = await moreReady(c).catch(() => false)
  if (!on) return { ready: false, command: MORE_MIGRATION, lines: [], forms: [], flows: [], shop: 0, pay_on: false }
  const [lines, forms, flows, shop, pay, cfg] = await Promise.all([
    M.all(c, 'SELECT * FROM wa_lines ORDER BY is_on DESC, shown').catch(() => [] as any[]),
    M.all(c, "SELECT id, title, button FROM wa_forms WHERE status = 'live' ORDER BY id DESC LIMIT 50").catch(() => [] as any[]),
    M.all(c, 'SELECT id, title, is_on FROM wa_flows ORDER BY id DESC LIMIT 50').catch(() => [] as any[]),
    M.one(c, 'SELECT COUNT(*) AS n FROM wa_items WHERE is_on = 1').catch(() => null), payOn(c), cfgOrSoon])
  return { ready: true, command: '', pay_on: pay, shop: Number(shop?.n || 0),
    lines: lines.filter(r => String(r.phone_id) !== String(cfg.phoneId)).map(r => ({ id: String(r.phone_id), shown: String(r.shown || ''), name: String(r.name || ''), label: String(r.label || ''), status: String(r.status || ''), quality: String(r.quality || ''), on: Number(r.is_on) === 1 })),
    forms: forms.map(r => ({ id: Number(r.id), title: String(r.title), button: String(r.button || '') })), flows: flows.map(r => ({ id: Number(r.id), title: String(r.title), on: Number(r.is_on) === 1 })) }
}

more.post('/api/admin/whatsapp/lines/find', async (c) => {
  if (!(await moreReady(c))) return missing(c)
  const cfg = await M.loadCfg(c)
  if (!cfg.token || !cfg.wabaId) return c.json({ error: 'Paste the access key and the WhatsApp Business Account ID in Setup first.' }, 409)
  const r = await M.graph(cfg, 'GET', `${cfg.wabaId}/phone_numbers?fields=id,display_phone_number,verified_name,quality_rating,status&limit=50`)
  if (!r.ok) return c.json({ error: M.errorWords(r.code, r.message) }, 502)
  const found = ((r.json?.data || []) as any[]).filter(x => /^\d{8,24}$/.test(String(x?.id || '')) && String(x.id) !== String(cfg.phoneId))
  for (const x of found) await M.run(c, `INSERT INTO wa_lines (phone_id, shown, name, status, quality, updated_at) VALUES (?, ?, ?, ?, ?, datetime('now'))
     ON CONFLICT(phone_id) DO UPDATE SET shown = excluded.shown, name = excluded.name, status = excluded.status, quality = excluded.quality, updated_at = excluded.updated_at`,
    String(x.id), line(x.display_phone_number, 30), line(x.verified_name, 80), line(x.status, 30).toUpperCase(), line(x.quality_rating, 20).toUpperCase())
  // A number taken off the account is switched off here, so nothing is sent through it.
  const ids = found.map(x => String(x.id))
  for (const old of await M.all(c, 'SELECT phone_id FROM wa_lines WHERE is_on = 1')) if (!ids.includes(String(old.phone_id))) await M.run(c, "UPDATE wa_lines SET is_on = 0, status = 'NOT ON THE ACCOUNT' WHERE phone_id = ?", old.phone_id)
  await M.note(c, 'whatsapp.lines.find', null, { found: found.length })
  return c.json({ success: true, found: found.length, more: await moreState(c, await M.loadCfg(c)) })
})
more.post('/api/admin/whatsapp/lines/:id', async (c) => {
  if (!(await moreReady(c))) return missing(c)
  const id = String(c.req.param('id')), b = await body(c)
  const row = await M.one(c, 'SELECT * FROM wa_lines WHERE phone_id = ?', id)
  if (!row) return c.json({ error: 'That number is not on the list. Press "Look for our numbers" first.' }, 404)
  if (typeof b.label === 'string') await M.run(c, "UPDATE wa_lines SET label = ?, updated_at = datetime('now') WHERE phone_id = ?", line(b.label, 30), id)
  if (typeof b.on === 'boolean') {
    if (b.on && String(row.status || '').toUpperCase() !== 'CONNECTED') return c.json({ error: 'WhatsApp says this number is not connected yet. Register it with its PIN first, then switch it on.' }, 409)
    await M.run(c, "UPDATE wa_lines SET is_on = ?, updated_at = datetime('now') WHERE phone_id = ?", b.on ? 1 : 0, id)
  }
  await M.note(c, 'whatsapp.lines.change', id.slice(-4), { on: b.on, label: typeof b.label === 'string' ? true : undefined })
  return c.json({ success: true, more: await moreState(c, await M.loadCfg(c)) })
})
// The same one step as the main number: the PIN goes to Meta and is kept nowhere.
more.post('/api/admin/whatsapp/lines/:id/register', async (c) => {
  if (!(await moreReady(c))) return missing(c)
  const id = String(c.req.param('id')), b = await body(c), cfg = await M.loadCfg(c)
  const row = await M.one(c, 'SELECT * FROM wa_lines WHERE phone_id = ?', id)
  if (!row || !cfg.token) return c.json({ error: 'That number is not on the list.' }, 404)
  const pin = String(b.pin ?? '').replace(/\s+/g, '')
  if (!/^\d{6}$/.test(pin)) return c.json({ error: 'The PIN is 6 digits.', field: 'pin' }, 400)
  const status = async () => { const s = await M.graph(cfg, 'GET', `${id}?fields=status`); return s.ok ? String(s.json?.status || '').toUpperCase() : '' }
  let st = await status()
  if (st !== 'CONNECTED') {
    const r = await M.graph(cfg, 'POST', `${id}/register`, { messaging_product: 'whatsapp', pin }, { timeoutMs: 30000 })
    await M.note(c, 'whatsapp.lines.register', id.slice(-4), { ok: r.ok, code: r.code || null })
    st = await status()
    if (!r.ok && st !== 'CONNECTED') return c.json({ error: M.errorWords(r.code, r.message) }, 502)
  }
  await M.run(c, "UPDATE wa_lines SET status = ?, updated_at = datetime('now') WHERE phone_id = ?", st || 'CONNECTED', id)
  return c.json({ success: true, number_status: st || 'CONNECTED', more: await moreState(c, await M.loadCfg(c)) })
})

// ---------- chat flows ----------
const flowFacts = async (c: any) => ({
  forms: (await M.all(c, "SELECT id FROM wa_forms WHERE status = 'live'").catch(() => [] as any[])).map(r => Number(r.id)),
  shop: Number((await M.one(c, 'SELECT COUNT(*) AS n FROM wa_items WHERE is_on = 1').catch(() => null))?.n || 0) > 0 })
// Only one flow can greet people who write for the first time.
const GREETER_WORDS = 'Another flow already greets people who write for the first time. Switch that one off first.'
const greeter = (c: any, but: number) => M.one(c, "SELECT id FROM wa_flows WHERE is_on = 1 AND starts = 'first' AND id <> ?", but)
// Every row for a download, read in parts; the screen shows the latest ones and the true total.
const DOWNLOAD_MAX = 20000
async function latest(c: any, table: 'wa_flow_runs' | 'wa_form_answers', col: 'flow_id' | 'form_id', id: number, max: number): Promise<any[]> {
  const out: any[] = []
  for (let below = Number.MAX_SAFE_INTEGER; out.length < max;) {
    const want = Math.min(2000, max - out.length), part = await M.all(c, `SELECT * FROM ${table} WHERE ${col} = ? AND id < ? ORDER BY id DESC LIMIT ?`, id, below, want)
    out.push(...part)
    if (part.length < want) break
    below = Number(part[part.length - 1].id)
  }
  return out
}
more.get('/api/admin/whatsapp/flows', async (c) => {
  c.header('Cache-Control', 'no-store')
  if (!(await M.ready(c)) || !(await moreReady(c))) return c.json({ ready: false, command: MORE_MIGRATION, flows: [] })
  const facts = await flowFacts(c)
  await tidyRuns(c).catch(() => null)
  return c.json({ ready: true, steps: STEP_NAMES, team: await deskTeam(c), flows: (await flowList(c)).map(f => ({ ...f, problems: flowProblems(f.graph, facts), lost: lostSteps(f.graph) })) })
})
more.post('/api/admin/whatsapp/flows', async (c) => {
  if (!(await moreReady(c))) return missing(c)
  const b = await body(c), title = line(b.title, 60), graph = cleanGraph(b.graph)
  const starts = ['words', 'first', 'hand'].includes(b.starts) ? String(b.starts) : 'hand', words = cleanWords(b.words)
  if (title.length < 3) return c.json({ error: 'Give the flow a name, so you can find it later.', field: 'title' }, 400)
  if (starts === 'words' && !words.length) return c.json({ error: 'Type the word or words that start this flow, or choose another way to start it.', field: 'words' }, 400)
  if (starts === 'words' && words.some(takenWord)) return c.json({ error: TAKEN_WORDS, field: 'words' }, 400)
  let id = Number(b.id) || 0
  const by = M.actorOf(c)
  if (id) {
    const row = await M.one(c, 'SELECT id, is_on FROM wa_flows WHERE id = ?', id)
    if (!row) return c.json({ error: 'That flow is not here any more.' }, 404)
    if (starts === 'first' && Number(row.is_on) === 1 && (await greeter(c, id))) return c.json({ error: GREETER_WORDS, field: 'starts' }, 409)
    // A flow that is on must stay sound: a broken one is saved, and switched off.
    const bad = flowProblems(graph, await flowFacts(c))
    await M.run(c, "UPDATE wa_flows SET title = ?, starts = ?, words = ?, graph = ?, is_on = CASE WHEN ? = 1 THEN 0 ELSE is_on END, updated_by = ?, updated_at = datetime('now') WHERE id = ?",
      title, starts, JSON.stringify(words), JSON.stringify(graph), bad.length ? 1 : 0, by, id)
  } else {
    if (Number((await M.one(c, 'SELECT COUNT(*) AS n FROM wa_flows'))?.n || 0) >= 50) return c.json({ error: 'There are 50 flows already. Delete one you no longer use.' }, 409)
    const ins = await M.run(c, 'INSERT INTO wa_flows (title, starts, words, graph, created_by, updated_by) VALUES (?, ?, ?, ?, ?, ?)', title, starts, JSON.stringify(words), JSON.stringify(graph), by, by)
    id = Number(ins?.meta?.last_row_id || 0)
  }
  await M.note(c, 'whatsapp.flow.save', id, { steps: graph.nodes.length, starts })
  const f = shapeFlow(await M.one(c, 'SELECT * FROM wa_flows WHERE id = ?', id))
  return c.json({ success: true, flow: { ...f, problems: flowProblems(f.graph, await flowFacts(c)), lost: lostSteps(f.graph) } })
})
more.post('/api/admin/whatsapp/flows/try', async (c) => {
  const b = await body(c), g = cleanGraph(b.graph)
  const said = (Array.isArray(b.said) ? b.said : []).slice(0, 60).map((x: any) => ({ text: String(x?.text ?? '').slice(0, 400), form: x?.form ? {} : null }))
  return c.json({ ...tryFlow(g, line(b.name, 40) || 'Asha', said), problems: flowProblems(g, await flowFacts(c).catch(() => ({}))) })
})
more.post('/api/admin/whatsapp/flows/:id/:what', async (c) => {
  if (!(await moreReady(c))) return missing(c)
  const id = Number(c.req.param('id')), what = String(c.req.param('what')), b = await body(c)
  const row = await M.one(c, 'SELECT * FROM wa_flows WHERE id = ?', id)
  if (!row) return c.json({ error: 'That flow is not here any more.' }, 404)
  const f = shapeFlow(row)
  if (what === 'on') {
    if (b.on !== false) {
      const bad = flowProblems(f.graph, await flowFacts(c))
      if (bad.length) return c.json({ error: 'Put this right first: ' + bad[0].words, problems: bad }, 409)
      if (f.starts === 'first' && (await greeter(c, id))) return c.json({ error: GREETER_WORDS }, 409)
    }
    await M.run(c, "UPDATE wa_flows SET is_on = ?, updated_by = ?, updated_at = datetime('now') WHERE id = ?", b.on !== false ? 1 : 0, M.actorOf(c), id)
    if (b.on === false) await M.run(c, "UPDATE wa_flow_runs SET state = 'stopped', updated_at = datetime('now') WHERE flow_id = ? AND state = 'waiting'", id)
  } else if (what === 'delete') {
    await M.run(c, 'DELETE FROM wa_flow_runs WHERE flow_id = ?', id)
    await M.run(c, 'DELETE FROM wa_flows WHERE id = ?', id)
  } else if (what === 'start') {
    const t = await teamChat(c, b.number)
    if (t instanceof Response) return t
    const bad = flowProblems(f.graph, await flowFacts(c))
    if (bad.length) return c.json({ error: 'This flow is not ready: ' + bad[0].words }, 409)
    const ok = await startFlow(c, id, t.n, flowTools(c, t.cfg, t.n, t.who), M.actorOf(c))
    if (!ok) return c.json({ error: 'The first message did not go. Look at the chat for the reason.' }, 502)
  } else return c.json({ error: 'That cannot be done.' }, 400)
  await M.note(c, 'whatsapp.flow.' + what, id, what === 'on' ? { on: b.on !== false } : {})
  return c.json({ success: true })
})
more.get('/api/admin/whatsapp/flows/:id/results', async (c) => {
  if (!(await moreReady(c))) return missing(c)
  const id = Number(c.req.param('id')), row = await M.one(c, 'SELECT * FROM wa_flows WHERE id = ?', id)
  if (!row) return c.json({ error: 'That flow is not here any more.' }, 404)
  const all = !!c.req.query('csv'), runs = await latest(c, 'wa_flow_runs', 'flow_id', id, all ? DOWNLOAD_MAX : 1000)
  const STATE: Record<string, string> = { waiting: 'In the middle', done: 'Finished', person: 'Handed to a person', stopped: 'A person took over', left: 'Did not finish' }
  const keys: string[] = []
  const rows = runs.map(r => { let a: any = {}; try { a = JSON.parse(r.answers || '{}') || {} } catch { a = {} }
    for (const k of Object.keys(a)) if (k !== 'name' && !/^q\d+$/.test(k) && !keys.includes(k) && keys.length < 30) keys.push(k)
    return { number: String(r.wa_number), shown: M.shownNumber(String(r.wa_number)), name: String(r.name || ''), state: STATE[String(r.state)] || String(r.state), at: r.created_at, answers: a } })
  if (c.req.query('csv')) {
    await M.note(c, 'whatsapp.flow.report', id, { rows: rows.length })
    return csv('chat-flow-' + row.title, [['Name', 'Mobile', 'How it ended', 'Started (India time)', ...keys], ...rows.map(r => [r.name, r.shown.replace(/^\+/, ''), r.state, ist(r.at), ...keys.map(k => r.answers[k] ?? '')])])
  }
  return c.json({ title: String(row.title), keys, rows: rows.slice(0, 200), total: Number((await M.one(c, 'SELECT COUNT(*) AS n FROM wa_flow_runs WHERE flow_id = ?', id))?.n || 0) })
})

// What a running flow may do in one chat.
function flowTools(c: any, cfg: any, n: string, who: Who, seen?: { person: boolean }): FlowTools {
  return {
    name: line(who.name, 60),
    send: async (s: FlowSend) => {
      const k = await M.one(c, 'SELECT opted_out_at FROM wa_contacts WHERE wa_number = ?', n).catch(() => null)
      if (k?.opted_out_at || !M.connected(cfg)) return false
      const p: any = { text: s.text, auto: 1, flow: 1 }
      if (s.form_id !== undefined) {
        const f = await M.one(c, "SELECT * FROM wa_forms WHERE id = ? AND status = 'live'", Number(s.form_id) || 0)
        if (!f?.meta_id) return false
        p.interactive = formMessage(String(f.meta_id), s.text || String(f.intro), s.button || String(f.button), formToken(Number(f.id), Date.now().toString(36)))
        p.buttons = [s.button || String(f.button)]
      } else if (s.shop) {
        const msg = shopMessage(await itemsOn(c), s.text)
        if (!msg) return false
        p.interactive = msg; p.buttons = ['See the list']
      } else if (s.interactive) { p.interactive = s.interactive; p.buttons = s.choices || [] }
      else if (s.image) p.image = M.site + s.image
      return (await sendTo(c, cfg, n, who, p, 'automatic')).ok
    },
    act: async (a: FlowAct) => { if (a.open && seen) seen.person = true; await markChat(c, n, a, 'chat flow').catch(() => null) },
  }
}

// ---------- forms ----------
more.get('/api/admin/whatsapp/forms', async (c) => {
  c.header('Cache-Control', 'no-store')
  if (!(await M.ready(c)) || !(await moreReady(c))) return c.json({ ready: false, command: MORE_MIGRATION, forms: [] })
  const counts = await M.all(c, 'SELECT form_id, COUNT(*) AS n, MAX(created_at) AS last FROM wa_form_answers GROUP BY form_id')
  const cfg = await M.loadCfg(c)
  return c.json({ ready: true, types: FIELD_TYPES, can_publish: !!(cfg.token && cfg.wabaId),
    forms: (await M.all(c, 'SELECT * FROM wa_forms ORDER BY id DESC LIMIT 100')).map(r => { const s = shapeForm(r), k = counts.find(x => Number(x.form_id) === s.id); return { ...s, answers: Number(k?.n || 0), last_answer: k?.last || '', problems: formProblems(s) } }) })
})
more.post('/api/admin/whatsapp/forms', async (c) => {
  if (!(await moreReady(c))) return missing(c)
  const b = await body(c), f = cleanForm(b)
  if (f.title.length < 3) return c.json({ error: 'Give the form a name.', field: 'title' }, 400)
  let id = Number(b.id) || 0
  if (id) {
    const row = await M.one(c, 'SELECT status FROM wa_forms WHERE id = ?', id)
    if (!row) return c.json({ error: 'That form is not here any more.' }, 404)
    // WhatsApp does not let a form change once people can open it.
    if (String(row.status) !== 'draft') return c.json({ error: 'A form that is live cannot be changed. Make a copy, change the copy, and publish that.' }, 409)
    await M.run(c, "UPDATE wa_forms SET title = ?, intro = ?, button = ?, thanks = ?, fields = ?, problem = '', updated_at = datetime('now') WHERE id = ?", f.title, f.intro, f.button, f.thanks, JSON.stringify(f.fields), id)
  } else {
    const ins = await M.run(c, 'INSERT INTO wa_forms (title, intro, button, thanks, fields, created_by) VALUES (?, ?, ?, ?, ?, ?)', f.title, f.intro, f.button, f.thanks, JSON.stringify(f.fields), M.actorOf(c))
    id = Number(ins?.meta?.last_row_id || 0)
  }
  await M.note(c, 'whatsapp.form.save', id, { fields: f.fields.length })
  const s = shapeForm(await M.one(c, 'SELECT * FROM wa_forms WHERE id = ?', id))
  return c.json({ success: true, form: { ...s, answers: 0, problems: formProblems(s) } })
})
more.post('/api/admin/whatsapp/forms/:id/:what', async (c) => {
  if (!(await moreReady(c))) return missing(c)
  const id = Number(c.req.param('id')), what = String(c.req.param('what')), b = await body(c)
  const row = await M.one(c, 'SELECT * FROM wa_forms WHERE id = ?', id)
  if (!row) return c.json({ error: 'That form is not here any more.' }, 404)
  const f = shapeForm(row), cfg = await M.loadCfg(c)
  if (what === 'publish') {
    if (f.status !== 'draft') return c.json({ error: 'This form is already ' + (f.status === 'live' ? 'live.' : 'retired.') }, 409)
    const bad = formProblems(f)
    if (bad.length) return c.json({ error: bad[0], problems: bad }, 400)
    if (!cfg.token || !cfg.wabaId) return c.json({ error: 'Connect WhatsApp first: Setup needs the access key and the WhatsApp Business Account ID.' }, 409)
    const fail = async (words: string, status: number) => { await M.run(c, "UPDATE wa_forms SET problem = ?, updated_at = datetime('now') WHERE id = ?", words.slice(0, 300), id); return c.json({ error: words }, status as any) }
    const r = await M.graph(cfg, 'POST', `${cfg.wabaId}/flows`, { name: formMetaName(id), categories: ['OTHER'], flow_json: JSON.stringify(formJson(f)), publish: true }, { timeoutMs: 25000 })
    if (!r.ok) return fail(M.errorWords(r.code, r.message), 502)
    const metaId = String(r.json?.id || ''), errs = (r.json?.validation_errors || []) as any[]
    if (!/^\d{6,30}$/.test(metaId)) return fail('WhatsApp gave no form back. Try again in a minute.', 502)
    if (errs.length) { await M.graph(cfg, 'DELETE', metaId).catch(() => null); return fail(refusalWords(errs), 400) }
    const st = await M.graph(cfg, 'GET', `${metaId}?fields=status`)
    if (String(st.json?.status || '').toUpperCase() !== 'PUBLISHED') {
      const p = await M.graph(cfg, 'POST', `${metaId}/publish`)
      if (!p.ok) { await M.graph(cfg, 'DELETE', metaId).catch(() => null); return fail(M.errorWords(p.code, p.message), 502) }
    }
    await M.run(c, "UPDATE wa_forms SET status = 'live', meta_id = ?, problem = '', published_at = datetime('now'), updated_at = datetime('now') WHERE id = ? AND status = 'draft'", metaId, id)
  } else if (what === 'retire') {
    if (f.status !== 'live') return c.json({ error: 'Only a live form can be retired.' }, 409)
    for (const fl of await M.all(c, 'SELECT title, graph FROM wa_flows WHERE is_on = 1')) if (readGraph(fl.graph).nodes.some(n => n.type === 'form' && n.form_id === id)) return c.json({ error: 'The chat flow "' + fl.title + '" opens this form. Switch that flow off first.' }, 409)
    const r = row.meta_id && cfg.token ? await M.graph(cfg, 'POST', `${row.meta_id}/deprecate`) : { ok: true, code: 0, message: '' }
    if (!r.ok) return c.json({ error: M.errorWords(r.code, r.message) }, 502)
    await M.run(c, "UPDATE wa_forms SET status = 'retired', updated_at = datetime('now') WHERE id = ?", id)
  } else if (what === 'copy') {
    await M.run(c, 'INSERT INTO wa_forms (title, intro, button, thanks, fields, created_by) VALUES (?, ?, ?, ?, ?, ?)', ('Copy of ' + f.title).slice(0, 60), f.intro, f.button, f.thanks, JSON.stringify(f.fields), M.actorOf(c))
  } else if (what === 'delete') {
    if (f.status === 'live') return c.json({ error: 'Retire the form first. Its answers are kept.' }, 409)
    if (Number((await M.one(c, 'SELECT COUNT(*) AS n FROM wa_form_answers WHERE form_id = ?', id))?.n || 0)) return c.json({ error: 'This form has answers, so it is kept. Download them first if you need them.' }, 409)
    await M.run(c, 'DELETE FROM wa_forms WHERE id = ?', id)
  } else if (what === 'send') {
    if (f.status !== 'live' || !row.meta_id) return c.json({ error: 'Publish the form first.' }, 409)
    const t = await teamChat(c, b.number)
    if (t instanceof Response) return t
    await stopFlowFor(c, t.n)
    const sent = await sendTo(c, t.cfg, t.n, t.who, { text: f.intro, interactive: formMessage(String(row.meta_id), f.intro, f.button, formToken(id, Date.now().toString(36))), buttons: [f.button] }, M.actorOf(c))
    if (!sent.ok) return c.json({ error: sent.error }, 502)
  } else return c.json({ error: 'That cannot be done.' }, 400)
  await M.note(c, 'whatsapp.form.' + what, id, {})
  return c.json({ success: true })
})
more.get('/api/admin/whatsapp/forms/:id/answers', async (c) => {
  if (!(await moreReady(c))) return missing(c)
  const id = Number(c.req.param('id')), row = await M.one(c, 'SELECT * FROM wa_forms WHERE id = ?', id)
  if (!row) return c.json({ error: 'That form is not here any more.' }, 404)
  const fields = readFields(row.fields)
  const rows = (await latest(c, 'wa_form_answers', 'form_id', id, c.req.query('csv') ? DOWNLOAD_MAX : 200)).map(r => { let a: any = {}; try { a = JSON.parse(r.answers || '{}') || {} } catch { a = {} }
    const got = readAnswers(fields, a)
    return { number: String(r.wa_number), shown: M.shownNumber(String(r.wa_number)), name: String(r.name || ''), at: r.created_at, values: fields.map(q => got.find(x => x.key === q.key)?.value || '') } })
  if (c.req.query('csv')) {
    await M.note(c, 'whatsapp.form.report', id, { rows: rows.length })
    return csv('form-' + row.title, [['Name', 'Mobile', 'Sent (India time)', ...fields.map(q => q.label)], ...rows.map(r => [r.name, r.shown.replace(/^\+/, ''), ist(r.at), ...r.values])])
  }
  return c.json({ title: String(row.title), questions: fields.map(q => q.label), rows: rows.slice(0, 200), total: Number((await M.one(c, 'SELECT COUNT(*) AS n FROM wa_form_answers WHERE form_id = ?', id))?.n || 0) })
})
// A form came back: Meta sends the answers as one message. Read before the message is
// kept, so the chat shows the questions and answers in words.
export type FormIn = { formId: number; title: string; thanks: string; list: { label: string; value: string; key: string }[]; raw: any; words: string }
export async function moreFormAnswer(c: any, m: any): Promise<FormIn | null> {
  const r = m?.interactive?.nfm_reply
  if (String(m?.type) !== 'interactive' || !r || !(await moreReady(c))) return null
  let raw: any = null
  try { raw = typeof r.response_json === 'string' ? JSON.parse(r.response_json) : r.response_json } catch { raw = null }
  const id = parseFormToken(raw?.flow_token)
  const row = id ? await M.one(c, 'SELECT * FROM wa_forms WHERE id = ?', id).catch(() => null) : null
  if (!row || !raw || typeof raw !== 'object') return null
  const list = readAnswers(readFields(row.fields), raw)
  return { formId: id, title: String(row.title), thanks: String(row.thanks || ''), list, raw, words: answerWords(String(row.title), list) }
}

// ---------- the shop, and asking for a payment ----------
const payToken = async (c: any, id: number) => id + '-' + (await M.hmacHex(M.secret(c), 'wa-pay:' + id)).slice(0, 20)
async function payFromToken(c: any, token: string): Promise<any | null> {
  const m = /^(\d{1,9})-([0-9a-f]{20})$/.exec(String(token || ''))
  if (!m || !M.secret(c) || !M.sameText(token, await payToken(c, Number(m[1]))) || !(await moreReady(c))) return null
  return healPay(c, await M.one(c, 'SELECT * FROM wa_pays WHERE id = ?', Number(m[1])).catch(() => null))
}
// Who is paying belongs to the checkout they opened, not to the request: a link can be
// opened by two people, and the receipt goes to the one who paid.
type Buyer = { name: string; email: string; company: string; gstin: string; address: string }
function buyerOf(p: any, orderId?: string): Buyer {
  let all: any = {}
  try { all = JSON.parse(String(p?.buyers || '{}')) || {} } catch { all = {} }
  const b = all[orderId || Object.keys(all).pop() || ''] || {}
  return { name: String(b.name || p?.name || ''), email: String(b.email || ''), company: String(b.company || ''), gstin: String(b.gstin || ''), address: String(b.address || '') }
}
// The bank's answer was written down but finishing it failed half-way: finish it now, so the
// request never asks for the same money again.
async function healPay(c: any, p: any): Promise<any | null> {
  if (!p || p.state === 'paid') return p
  const o = await M.one(c, "SELECT * FROM payment_orders WHERE pass_type = ? AND status = 'paid' ORDER BY id LIMIT 1", payTypeOf(Number(p.id))).catch(() => null)
  if (!o) return p
  await settleWaPayOrder(c, o, String(o.tracking_id || ''), String(o.payment_mode || ''))
  return M.one(c, 'SELECT * FROM wa_pays WHERE id = ?', p.id)
}
const PAYS_A_DAY = 5
// Writes the request down and sends the button. `by` is a team member, or '' when the
// person tapped "Pay now" themselves.
async function askPay(c: any, cfg: any, n: string, who: Who, what: string, base: number, itemId: number | null, by: string): Promise<{ ok: boolean; error?: string; id?: number }> {
  const a = amounts(base)
  const ins = await M.run(c, 'INSERT INTO wa_pays (wa_number, item_id, what, base_paise, gst_paise, total_paise, name, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', n, itemId, what, a.base, a.gst, a.total, who.name.slice(0, 100), by)
  const id = Number(ins?.meta?.last_row_id || 0)
  const msg = payMessage(what, base, M.site + '/pay/w/' + (await payToken(c, id)))
  const sent = await sendTo(c, cfg, n, who, { text: msg.text, interactive: msg.interactive, buttons: ['Pay now'], ...(by ? {} : { auto: 1, flow: 1 }) }, by || 'automatic')
  if (!sent.ok) { await M.run(c, "UPDATE wa_pays SET state = 'cancelled' WHERE id = ?", id); return { ok: false, error: sent.error } }
  return { ok: true, id }
}
const shapePay = (r: any, b: Buyer = r.state === 'paid' ? r : buyerOf(r)) => ({ id: Number(r.id), number: String(r.wa_number), name: String(b.name || r.name || ''), what: String(r.what), base: Number(r.base_paise), total: Number(r.total_paise), state: String(r.state),
  email: String(b.email || ''), company: String(b.company || ''), gstin: String(b.gstin || ''), address: String(b.address || ''), order_id: String(r.order_id || ''), reference: String(r.reference || ''), by: String(r.created_by || ''), at: r.created_at, paid_at: r.paid_at || '' })
more.get('/api/admin/whatsapp/shop', async (c) => {
  c.header('Cache-Control', 'no-store')
  if (!(await M.ready(c)) || !(await moreReady(c))) return c.json({ ready: false, command: MORE_MIGRATION, items: [], pays: [] })
  const rows = await M.all(c, 'SELECT * FROM wa_pays ORDER BY id DESC LIMIT 100')
  // The money that has arrived for them. A second payment for one request is shown in red, to be sent back.
  const got = await M.all(c, "SELECT pass_type, order_id, tracking_id FROM payment_orders WHERE attendee_id = 0 AND status = 'paid' AND pass_type LIKE ? ORDER BY id DESC LIMIT 1000", PAY_TYPE + '%').catch(() => [] as any[])
  for (let i = 0; i < rows.length; i++) if (rows[i].state !== 'paid' && got.some(o => payIdOf(o) === Number(rows[i].id))) rows[i] = (await healPay(c, rows[i]).catch(() => null)) || rows[i]
  const twice = (r: any) => got.filter(o => payIdOf(o) === Number(r.id) && r.state === 'paid' && String(o.order_id) !== String(r.order_id)).map(o => ({ order_id: String(o.order_id), reference: String(o.tracking_id || '') }))
  return c.json({ ready: true, pay_on: await payOn(c), gst: 18, items: (await M.all(c, 'SELECT * FROM wa_items ORDER BY sort, id LIMIT 100')).map(shapeItem),
    pays: rows.map(r => ({ ...shapePay(r), twice: twice(r), shown: M.shownNumber(String(r.wa_number)) })) })
})
more.post('/api/admin/whatsapp/shop/items', async (c) => {
  if (!(await moreReady(c))) return missing(c)
  const b = await body(c), got = cleanItem(b)
  if (!got.item) return c.json({ error: got.error, field: got.field }, 400)
  const i = got.item, id = Number(b.id) || 0
  if (id) {
    if (!(await M.one(c, 'SELECT id FROM wa_items WHERE id = ?', id))) return c.json({ error: 'That is not on the list any more.' }, 404)
    await M.run(c, "UPDATE wa_items SET name = ?, short = ?, details = ?, base_paise = ?, image_url = ?, link = ?, is_on = ?, sort = ?, updated_at = datetime('now') WHERE id = ?", i.name, i.short, i.details, i.base_paise, i.image_url, i.link, i.on ? 1 : 0, i.sort, id)
  } else {
    if (Number((await M.one(c, 'SELECT COUNT(*) AS n FROM wa_items'))?.n || 0) >= ITEMS_MAX) return c.json({ error: 'The list holds ' + ITEMS_MAX + ' at most. Remove one first.' }, 409)
    await M.run(c, 'INSERT INTO wa_items (name, short, details, base_paise, image_url, link, is_on, sort, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', i.name, i.short, i.details, i.base_paise, i.image_url, i.link, i.on ? 1 : 0, i.sort, M.actorOf(c))
  }
  await M.note(c, 'whatsapp.shop.item', id || null, { name: i.name, priced: i.base_paise > 0 })
  return c.json({ success: true })
})
more.post('/api/admin/whatsapp/shop/items/:id/delete', async (c) => {
  if (!(await moreReady(c))) return missing(c)
  await M.run(c, 'DELETE FROM wa_items WHERE id = ?', Number(c.req.param('id')))
  await M.note(c, 'whatsapp.shop.item.delete', Number(c.req.param('id')), {})
  return c.json({ success: true })
})
// In a chat: the whole list, or one thing from it.
more.post('/api/admin/whatsapp/shop/send', async (c) => {
  if (!(await moreReady(c))) return missing(c)
  const b = await body(c), t = await teamChat(c, b.number)
  if (t instanceof Response) return t
  let p: any
  if (Number(b.item_id)) {
    const r = await M.one(c, 'SELECT * FROM wa_items WHERE id = ? AND is_on = 1', Number(b.item_id))
    if (!r) return c.json({ error: 'That is not on the list any more.' }, 404)
    const m = itemMessage(shapeItem(r), M.site, await payOn(c))
    p = { text: m.text, image: m.image, interactive: m.interactive, buttons: m.buttons }
  } else {
    const msg = shopMessage(await itemsOn(c), line(b.text, 900))
    if (!msg) return c.json({ error: 'The shop has nothing in it yet. Add something first.' }, 409)
    p = { text: msg.body.text, interactive: msg, buttons: ['See the list'] }
  }
  await stopFlowFor(c, t.n)
  const sent = await sendTo(c, t.cfg, t.n, t.who, p, M.actorOf(c))
  if (!sent.ok) return c.json({ error: sent.error }, 502)
  return c.json({ success: true })
})
more.post('/api/admin/whatsapp/shop/pay', async (c) => {
  if (!(await moreReady(c))) return missing(c)
  const b = await body(c), got = cleanPay(b)
  if (!got.what || !got.base) return c.json({ error: got.error, field: got.field }, 400)
  if (!(await payOn(c))) return c.json({ error: 'Paying online is switched off on this site, so a pay button cannot be sent.' }, 409)
  const t = await teamChat(c, b.number)
  if (t instanceof Response) return t
  await stopFlowFor(c, t.n)
  const r = await askPay(c, t.cfg, t.n, t.who, got.what, got.base, null, M.actorOf(c) || 'the team')
  if (!r.ok) return c.json({ error: r.error }, 502)
  await M.note(c, 'whatsapp.pay.ask', r.id, { base_paise: got.base })
  return c.json({ success: true, id: r.id })
})
more.post('/api/admin/whatsapp/shop/pay/:id/cancel', async (c) => {
  if (!(await moreReady(c))) return missing(c)
  const id = Number(c.req.param('id'))
  if (M.changed(await M.run(c, "UPDATE wa_pays SET state = 'cancelled' WHERE id = ? AND state = 'open'", id)) !== 1) return c.json({ error: 'Only a request still waiting can be cancelled.' }, 409)
  await M.note(c, 'whatsapp.pay.cancel', id, {})
  return c.json({ success: true })
})
// A tap on the list, on "Pay now", on "Talk to us".
async function shopTap(c: any, cfg: any, n: string, who: Who, tap: { kind: 's' | 'p' | 't'; item: number }): Promise<{ took: boolean; person: boolean }> {
  const r = await M.one(c, 'SELECT * FROM wa_items WHERE id = ?', tap.item).catch(() => null)
  const item = r && Number(r.is_on) === 1 ? shapeItem(r) : null
  const auto = (p: any) => sendTo(c, cfg, n, who, { ...p, auto: 1, flow: 1 }, 'automatic')
  const canPay = await payOn(c)
  if (item && tap.kind === 's') { const m = itemMessage(item, M.site, canPay); await auto({ text: m.text, image: m.image, interactive: m.interactive, buttons: m.buttons }); return { took: true, person: false } }
  if (item && tap.kind === 'p' && canPay && item.base_paise > 0) {
    const today = await M.one(c, "SELECT COUNT(*) AS n FROM wa_pays WHERE wa_number = ? AND created_at > datetime('now', '-1 day')", n)
    if (Number(today?.n || 0) < PAYS_A_DAY) { await askPay(c, cfg, n, who, item.name, item.base_paise, item.id, ''); return { took: true, person: false } }
  }
  // "Talk to us", something no longer on the list, or too many pay buttons in a day.
  await auto({ text: HAND_OVER })
  await markChat(c, n, { open: true }, 'the shop').catch(() => null)
  return { took: true, person: true }
}

// The pay page: who is paying and for what, then on to the same checkout as a pass.
const payLost = (h: PayHooks) => h.page('Link not valid', h.h1('That payment link is not valid.') + h.p('Nothing has been charged. Please tap the Pay button in our WhatsApp message again, or write to us there.'))
function payForm(h: PayHooks, p: any, token: string, v: any = {}, error = ''): string {
  const box = (name: string, label: string, o: { type?: string; need?: boolean; max?: number; hint?: string } = {}) =>
    `<label style="display:block;font-size:13px;color:#444;margin:0 0 12px;">${label}${o.need ? '' : ' <span style="color:#888;">(optional)</span>'}` +
    `<input name="${name}" type="${o.type || 'text'}" value="${h.esc(v[name] || '')}" maxlength="${o.max || 160}"${o.need ? ' required' : ''} autocomplete="${name === 'email' ? 'email' : name === 'name' ? 'name' : name === 'company' ? 'organization' : 'off'}" ` +
    `style="display:block;width:100%;box-sizing:border-box;margin-top:4px;padding:11px;border:1px solid #c9cbd8;border-radius:8px;font-size:16px;">${o.hint ? `<span style="display:block;font-size:12px;color:#888;margin-top:3px;">${o.hint}</span>` : ''}</label>`
  return h.page('Pay', h.h1('Payment to Bharat AI Innovation') + h.rows([['For', h.esc(p.what)], ['Amount', `&#8377;${h.rupees(Number(p.base_paise))}`], ['GST (18%)', `&#8377;${h.rupees(Number(p.gst_paise))}`], ['To pay', `&#8377;${h.rupees(Number(p.total_paise))}`]]) +
    (error ? `<p role="alert" style="font-size:14px;color:#B3261E;margin:0 0 14px;">${h.esc(error)}</p>` : '') +
    `<form method="post" action="/pay/w/${h.esc(token)}">` + box('name', 'Your name', { need: true, max: 100 }) + box('email', 'Email for the receipt', { need: true, type: 'email', max: 120 }) +
    box('company', 'Company name for the invoice') + box('gstin', 'GSTIN', { max: 20, hint: 'Only if the invoice should carry it.' }) + box('address', 'Billing address', { max: 400 }) +
    `<button type="submit" style="padding:13px 24px;background:#FF6B00;color:#fff;border:0;border-radius:9px;font-size:15px;font-weight:bold;cursor:pointer;min-height:46px;">Continue to secure payment</button></form>` +
    `<p style="font-size:12px;line-height:1.6;color:#888;margin:16px 0 0;">Payments are handled by CCAvenue. Card and bank details are entered on their page and never reach this site.</p>`)
}
const paidPage = (h: PayHooks, p: any) => h.page('Payment received', h.h1('Payment received. Thank you.') + h.rows([['For', h.esc(p.what)], ['Amount paid', `&#8377;${h.rupees(Number(p.total_paise))} <span style="font-weight:normal;color:#666;">(includes GST)</span>`],
  ['Order number', h.esc(p.order_id)], ['CCAvenue reference', h.esc(p.reference)]]) + h.p('A confirmation is on its way to your email. Your GST invoice follows from our accounts team. You can go back to WhatsApp now.'))
more.get('/pay/w/:token', async (c) => {
  c.header('Cache-Control', 'no-store'); c.header('X-Robots-Tag', 'noindex, nofollow')
  const h = M.pay()
  if (!h) return c.text('Not found', 404)
  const token = String(c.req.param('token')), p = await payFromToken(c, token)
  if (!p) return c.html(payLost(h), 404)
  if (p.state === 'paid') return c.html(paidPage(h, p))
  if (p.state !== 'open') return c.html(h.page('Request closed', h.h1('This payment request was cancelled.') + h.p('Nothing has been charged. Please write to us on WhatsApp if you still want to pay.')), 410)
  if (!(await payOn(c))) return c.html(h.page('Not available', h.h1('Online payment is not available just now.') + h.p('Nothing has been charged. Please write to us on WhatsApp and we will help.')), 503)
  return c.html(payForm(h, p, token, { name: p.name }))
})
more.post('/pay/w/:token', async (c) => {
  c.header('Cache-Control', 'no-store')
  const h = M.pay()
  if (!h) return c.text('Not found', 404)
  const token = String(c.req.param('token')), p = await payFromToken(c, token)
  if (!p) return c.html(payLost(h), 404)
  if (p.state === 'paid') return c.html(paidPage(h, p))
  if (p.state !== 'open' || !(await payOn(c))) return c.redirect('/pay/w/' + token, 303)
  const f = await c.req.parseBody().catch(() => ({})) as any, got = cleanBuyer(f)
  if (!got.buyer) return c.html(payForm(h, p, token, f, got.error), 400)
  const type = payTypeOf(Number(p.id))
  const recent = await M.one(c, "SELECT COUNT(*) AS n FROM payment_orders WHERE pass_type = ? AND created_at > datetime('now', '-1 hour')", type)
  if (Number(recent?.n || 0) >= 10) return c.html(payForm(h, p, token, f, 'Too many tries in the last hour. Please wait a little and try again. Nothing has been charged.'), 429)
  const b = got.buyer
  const rand = Array.from(crypto.getRandomValues(new Uint8Array(4))).map(x => x.toString(36).padStart(2, '0')).join('').slice(0, 6)
  const orderId = ('BAI0-' + Date.now().toString(36) + rand).toUpperCase()
  await M.run(c, `UPDATE wa_pays SET buyers = json_set(COALESCE(buyers, '{}'), '$."' || ? || '"', json(?)) WHERE id = ?`, orderId, JSON.stringify(b), p.id)
  // attendee 0 and event 0: the money is counted, and no pass or event total is touched.
  await M.run(c, 'INSERT INTO payment_orders (order_id, attendee_id, event_id, pass_type, previous_badge, base_paise, gst_paise, amount_paise) VALUES (?, 0, 0, ?, NULL, ?, ?, ?)', orderId, type, Number(p.base_paise), Number(p.gst_paise), Number(p.total_paise))
  return c.redirect('/pay/ccavenue/' + (await h.linkToken(c, orderId)), 303)
})
// For index.tsx: is this order one of ours, who is paying, what happens when it is paid,
// and the page they land on afterwards.
export const isWaPayOrder = (order: any) => payIdOf(order) > 0
// `open`: this checkout may still take money. Only the newest checkout of a request that is
// still waiting: not one that was paid or cancelled since, and not an older tab. `go`: the
// page that says so.
export async function waPayCheckout(c: any, order: any): Promise<{ what: string; open: boolean; go: string; buyer: { name: string; email: string; mobile: string; city: string } }> {
  const p = await healPay(c, await M.one(c, 'SELECT * FROM wa_pays WHERE id = ?', payIdOf(order)).catch(() => null)).catch(() => null)
  const newest = p ? await M.one(c, 'SELECT order_id FROM payment_orders WHERE pass_type = ? ORDER BY id DESC LIMIT 1', String(order.pass_type)).catch(() => null) : null
  const b = buyerOf(p, String(order.order_id))
  return { what: String(p?.what || 'Payment'), open: p?.state === 'open' && String(newest?.order_id || '') === String(order.order_id), go: p && p.state !== 'open' ? '/pay/w/' + (await payToken(c, Number(p.id))) : '',
    buyer: { name: b.name, email: b.email, mobile: String(p?.wa_number || ''), city: '' } }
}
export async function settleWaPayOrder(c: any, order: any, trackingId: string, paymentMode: string) {
  const id = payIdOf(order), was = await M.one(c, 'SELECT * FROM wa_pays WHERE id = ?', id)
  if (!was) throw new Error('WhatsApp payment ' + id + ' is not in the table')
  const b = buyerOf(was, String(order.order_id))
  const up = await M.run(c, "UPDATE wa_pays SET state = 'paid', order_id = ?, reference = ?, paid_at = datetime('now'), name = ?, email = ?, company = ?, gstin = ?, address = ? WHERE id = ? AND state <> 'paid'",
    String(order.order_id), trackingId, b.name, b.email, b.company, b.gstin, b.address, id)
  const p = await M.one(c, 'SELECT * FROM wa_pays WHERE id = ?', id)
  const first = M.changed(up) === 1
  if (!first && String(p.order_id) === String(order.order_id)) return // the same money, told to us twice
  await M.note(c, first ? 'whatsapp.pay.received' : 'whatsapp.pay.twice', id, { order_id: order.order_id, tracking_id: trackingId, amount_paise: order.amount_paise, payment_mode: paymentMode })
  const h = M.pay(), n = String(p.wa_number)
  if (!first) {
    // Two checkouts of one request were both paid. Never quiet: the person is told, and the
    // team gets the order to send back.
    const second = (async () => {
      const what = `${rupeeWords(Number(order.amount_paise))} for ${p.what}`
      try {
        const cfg = await M.loadCfg(c), who = await chatOf(c, n)
        if (who && who.open && !who.stopped && M.connected(cfg)) await sendTo(c, cfg, n, who, { text: `We received this payment a second time.\n\n${p.what}\n${rupeeWords(Number(order.amount_paise))}\nOrder ${order.order_id}\n\nOur team has been told and will write to you about the second payment.`, auto: 1, flow: 1 }, 'automatic')
        await markChat(c, n, { open: true, label: 'Paid twice' }, 'CCAvenue').catch(() => null)
        await pushChat(c, '', { title: 'PAID TWICE: ' + (b.name || M.shownNumber(n)), body: what, url: '/whatsapp-app#chat/' + n, tag: 'pay' + id + 'x' }).catch(() => 0)
      } catch { /* the email below still goes */ }
      if (!h) return
      try {
        await h.email(c, await h.teamEmail(c), `PAID TWICE on WhatsApp: ${b.name || M.shownNumber(n)}, send back order ${order.order_id}`,
          `<p style="font-family:Arial,sans-serif;font-size:14px;line-height:1.6;"><strong>${h.esc(b.name || M.shownNumber(n))}</strong> (${h.esc(b.email || '-')}, WhatsApp ${h.esc(M.shownNumber(n))}) paid the same request twice: ${h.esc(what)}.<br><br>The first payment is order <strong>${h.esc(p.order_id)}</strong>, CCAvenue reference ${h.esc(p.reference)}.<br>The second is order <strong>${h.esc(order.order_id)}</strong>, CCAvenue reference ${h.esc(trackingId)}.<br><br>Nothing has been sent back automatically. Refund the second one in the CCAvenue dashboard and tell the person.</p>`)
      } catch (e: any) { console.error('whatsapp second payment email failed', order?.order_id, e?.message) }
    })()
    try { c.executionCtx.waitUntil(second) } catch { await second }
    return
  }
  const after = (async () => {
    try {
      const cfg = await M.loadCfg(c), who = await chatOf(c, n)
      if (who && who.open && !who.stopped && M.connected(cfg)) await sendTo(c, cfg, n, who, { text: `Payment received. Thank you.\n\n${p.what}\n${rupeeWords(Number(p.total_paise))} (includes GST)\nOrder ${order.order_id}\n\nA confirmation is in your email. Your GST invoice follows from our accounts team.`, auto: 1, flow: 1 }, 'automatic')
      await markChat(c, n, { open: true, label: 'Paid' }, 'CCAvenue').catch(() => null)
      await pushChat(c, '', { title: 'Paid: ' + (p.name || M.shownNumber(n)), body: `${rupeeWords(Number(p.total_paise))} for ${p.what}`, url: '/whatsapp-app#chat/' + n, tag: 'pay' + id }).catch(() => 0)
    } catch { /* the money is written down already */ }
    if (!h) return
    try {
      const rows = h.rows([['For', h.esc(p.what)], ['Amount paid', `&#8377;${h.rupees(Number(p.total_paise))} <span style="font-weight:normal;color:#666;">(includes 18% GST)</span>`], ['Order number', h.esc(order.order_id)], ['CCAvenue reference', h.esc(trackingId)], ['Paid on', h.esc(h.ist(new Date().toISOString()))]])
      const wrap = (inner: string) => `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0;background:#f5f5f5;font-family:Arial,sans-serif;"><div style="max-width:600px;margin:20px auto;background:#fff;border-radius:12px;overflow:hidden;">${h.header('Payment received', 'Bharat AI Innovation')}<div style="padding:30px;">${inner}</div></div></body></html>`
      if (p.email) await h.email(c, String(p.email), 'Payment received: ' + String(p.what).slice(0, 80), wrap(`<p style="margin:0 0 6px;font-size:15px;color:#333;">Hi <strong>${h.esc(p.name)}</strong>,</p><p style="margin:0 0 20px;font-size:14px;line-height:1.7;color:#555;">Thank you. Your payment has arrived.</p>${rows}<p style="margin:16px 0 0;font-size:13px;line-height:1.65;color:#555;">Your GST invoice follows separately from our accounts team. To change the billing details, reply to this email quoting order ${h.esc(order.order_id)}.</p>`))
      await h.email(c, await h.teamEmail(c), `Paid on WhatsApp: ${p.name || M.shownNumber(n)}, Rs ${h.rupees(Number(p.total_paise))}`, wrap(`<p style="font-size:14px;line-height:1.6;color:#333;margin:0 0 14px;"><strong>${h.esc(p.name)}</strong> (${h.esc(p.email)}, WhatsApp ${h.esc(M.shownNumber(n))}) has paid through the pay button in a WhatsApp chat.${was.state === 'cancelled' ? ' <strong>This request had been cancelled by the team while their payment page was open.</strong> Decide whether to keep the payment or send it back.' : ''}</p>${rows}` +
        h.rows([['Company', h.esc(p.company || '-')], ['GSTIN', h.esc(p.gstin || '-')], ['Billing address', h.esc(p.address || '-')], ['Asked for by', h.esc(p.created_by || 'the person, from the shop')]]) +
        `<p style="font-size:13px;line-height:1.6;color:#555;margin:0;">No receipt or invoice was made automatically. Raise the GST invoice from the finance page, with the order number and the CCAvenue reference above.</p>`))
    } catch (e: any) { console.error('whatsapp pay emails failed', order?.order_id, e?.message) }
  })()
  try { c.executionCtx.waitUntil(after) } catch { await after }
}
export async function waPayResult(c: any, order: any) {
  const h = M.pay()
  if (!h) return c.text('Not found', 404)
  const p = await M.one(c, 'SELECT * FROM wa_pays WHERE id = ?', payIdOf(order)).catch(() => null)
  const again = p ? h.button('/pay/w/' + (await payToken(c, Number(p.id))), 'Try again') : ''
  const no = h.esc(order.order_id)
  if (order.status === 'paid') return c.html(paidPage(h, { ...(p || {}), what: p?.what || 'Payment', total_paise: order.amount_paise, order_id: order.order_id, reference: order.tracking_id }))
  if (order.status === 'aborted') return c.html(h.page('Payment cancelled', h.h1('You cancelled the payment.') + h.p('Nothing was charged. You can pay whenever you are ready.') + again))
  if (order.status === 'awaited') return c.html(h.page('Waiting for your bank', h.h1('Your bank has not confirmed yet.') + h.p('Please do not pay a second time. If the money has left your account, we are told as soon as the bank reports it.') + h.p(`If nothing has changed in a day, write to us on WhatsApp quoting order <strong>${no}</strong>.`)))
  if (order.status === 'mismatch') return c.html(h.page('We are checking this payment', h.h1('We need to check this payment.') + h.p('The amount the payment gateway reported is not the amount asked for. Our team has been told and will write to you.') + h.p(`Your order number is <strong>${no}</strong>.`)))
  if (order.status === 'created') return c.html(h.page('No answer yet', h.h1('We have not heard back about this payment.') + h.p('If you completed it, give it a minute and refresh this page. If you did not, nothing was charged.') + h.p(`Your order number is <strong>${no}</strong>.`) + again))
  return c.html(h.page('Payment not completed', h.h1('The payment did not go through.') + h.p('If money left your account, your bank returns it on its own. If it has not come back within a week, write to us on WhatsApp quoting order <strong>' + no + '</strong>.') + again))
}

// ---------- when a message arrives ----------
export type MoreIn = { from: string; text: string; kept: string; tapId: string; type: string; messageId: number; form: FormIn | null }
// True in `took`: a chat flow, the shop or a form answered, so Bharti and the keyword
// answers stay quiet. `person`: someone on the team is needed now. `ended`: a chat flow
// has just finished with this person, so the team should look at what they answered.
export async function moreInbound(c: any, cfg: any, x: MoreIn): Promise<{ took: boolean; person: boolean; ended?: boolean }> {
  const none = { took: false, person: false }
  if (!(await moreReady(c))) return none
  const who = await chatOf(c, x.from)
  // Kept first, also from someone who said STOP: they filled it in, we only send nothing back.
  if (x.form) await M.run(c, 'INSERT OR IGNORE INTO wa_form_answers (form_id, wa_number, name, message_id, answers) VALUES (?, ?, ?, ?, ?)', x.form.formId, x.from, String(who?.name || '').slice(0, 120), x.messageId, JSON.stringify(x.form.raw).slice(0, 20000))
  if (!who || who.stopped) return none
  const tap = parseTap(x.tapId)
  if (tap) return shopTap(c, cfg, x.from, who, tap)
  const seen = { person: false }
  const took = await flowInbound(c, { from: x.from, text: x.text, id: x.tapId, form: x.form ? answerMap(x.form.list) : null, formId: x.form?.formId, messageId: x.messageId, button: x.type === 'button' }, flowTools(c, cfg, x.from, who, seen))
  if (took) return { took: true, person: seen.person, ended: !(await M.one(c, "SELECT id FROM wa_flow_runs WHERE wa_number = ? AND state = 'waiting'", x.from).catch(() => null)) }
  if (x.form) {
    // A form sent by hand or in a bulk message: thank them, and the team takes it from here.
    if (x.form.thanks && M.connected(cfg)) await sendTo(c, cfg, x.from, who, { text: x.form.thanks, auto: 1, flow: 1 }, 'automatic')
    await markChat(c, x.from, { open: true }, 'a form').catch(() => null)
    return { took: true, person: true }
  }
  return none
}
// The alert on the team's phones. A burst of messages from one person buzzes once.
export async function moreAlert(c: any, x: { from: string; name: string; text: string; messageId: number; force?: boolean }) {
  if (!(await moreReady(c).catch(() => false))) return 0
  // One alert for a burst of messages. The claim is one statement, so of two messages that
  // arrive together exactly one alerts: comparing the messages themselves let each see the
  // other and neither alert.
  const claim = await M.run(c, `INSERT INTO wa_alerts (wa_number, at) VALUES (?, datetime('now')) ON CONFLICT(wa_number) DO UPDATE SET at = datetime('now')${x.force ? '' : " WHERE wa_alerts.at <= datetime('now', '-45 seconds')"}`, x.from).catch(() => null)
  if (claim && Number(claim?.meta?.changes ?? 1) === 0) return 0
  const chat = (await deskReady(c)) ? chatShape((await deskChats(c, [x.from])).get(x.from)) : { assigned_to: '' }
  return pushChat(c, chat.assigned_to, { title: x.name || M.shownNumber(x.from), body: x.text || 'Sent a file', url: '/whatsapp-app#chat/' + x.from, tag: 'wa' + x.from.slice(-8) })
}

// ---------- the phone app and its alerts ----------
more.get('/whatsapp-app', (c) => { c.header('Cache-Control', 'no-store'); c.header('X-Robots-Tag', 'noindex, nofollow'); c.header('X-Frame-Options', 'DENY'); return c.html(phonePage(MORE_VERSION)) })
more.get('/whatsapp-app.webmanifest', (c) => new Response(JSON.stringify(PHONE_MANIFEST), { headers: { 'Content-Type': 'application/manifest+json', 'Cache-Control': 'public, max-age=3600' } }))
more.get('/wa-sw.js', (c) => new Response(PHONE_SW, { headers: { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-cache', 'Service-Worker-Allowed': '/whatsapp-app' } }))
const pushId = async (endpoint: string) => (await M.hmacHex('wa-push', endpoint)).slice(0, 16)
more.get('/api/admin/whatsapp/push', async (c) => {
  c.header('Cache-Control', 'no-store')
  if (!(await moreReady(c))) return c.json({ ready: false, command: MORE_MIGRATION })
  const v = await vapidFor(c, true)
  const rows = await M.all(c, 'SELECT endpoint, who, mine_only, device, created_at, last_ok FROM wa_push ORDER BY created_at DESC LIMIT 100')
  return c.json({ ready: !!v, key: v?.publicKey || '', me: me(c), devices: await Promise.all(rows.map(async r => ({ id: await pushId(String(r.endpoint)), who: String(r.who || ''), mine_only: Number(r.mine_only) === 1, device: String(r.device || ''), at: r.created_at, last_ok: r.last_ok || '' }))) })
})
more.post('/api/admin/whatsapp/push', async (c) => {
  if (!(await moreReady(c))) return missing(c)
  const b = await body(c)
  if (b.remove) {
    const rows = await M.all(c, 'SELECT endpoint FROM wa_push')
    for (const r of rows) if (String(r.endpoint) === String(b.remove) || (await pushId(String(r.endpoint))) === String(b.remove)) await M.run(c, 'DELETE FROM wa_push WHERE endpoint = ?', r.endpoint)
    return c.json({ success: true })
  }
  const sub = cleanSub(b.subscription)
  if (!sub) return c.json({ error: 'This phone or browser did not give an address for alerts. Try again, or use Chrome.' }, 400)
  if (Number((await M.one(c, 'SELECT COUNT(*) AS n FROM wa_push'))?.n || 0) >= 200) await M.run(c, 'DELETE FROM wa_push WHERE endpoint IN (SELECT endpoint FROM wa_push ORDER BY COALESCE(last_ok, created_at) LIMIT 20)')
  await M.run(c, `INSERT INTO wa_push (endpoint, p256dh, auth, who, staff_id, mine_only, device) VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(endpoint) DO UPDATE SET p256dh = excluded.p256dh, auth = excluded.auth, who = excluded.who, staff_id = excluded.staff_id, mine_only = excluded.mine_only, device = excluded.device, fails = 0`,
    sub.endpoint, sub.p256dh, sub.auth, me(c), M.accountOf(c) || null, b.mine_only ? 1 : 0, line(b.device, 60))
  await M.note(c, 'whatsapp.push.on', null, { device: line(b.device, 60) })
  return c.json({ success: true, id: await pushId(sub.endpoint) })
})
more.post('/api/admin/whatsapp/push/test', async (c) => {
  if (!(await moreReady(c))) return missing(c)
  const b = await body(c), v = await vapidFor(c, false)
  const r = await M.one(c, 'SELECT * FROM wa_push WHERE endpoint = ?', String(b.endpoint || ''))
  if (!v || !r) return c.json({ error: 'Alerts are not switched on for this phone yet.' }, 404)
  const out = await pushOne(v, { endpoint: String(r.endpoint), p256dh: String(r.p256dh), auth: String(r.auth) }, { title: 'Alerts are on', body: 'You will hear here when someone is waiting for a reply.', url: '/whatsapp-app', tag: 'test' })
  if (out.gone) await M.run(c, 'DELETE FROM wa_push WHERE endpoint = ?', r.endpoint)
  if (!out.ok) return c.json({ error: out.gone ? 'This phone no longer accepts alerts from us. Switch them on again.' : 'The alert did not go (' + (out.status || 'no answer') + '). Try again in a minute.' }, 502)
  return c.json({ success: true })
})

export default more
