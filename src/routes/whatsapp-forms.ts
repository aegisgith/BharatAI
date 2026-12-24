// WhatsApp forms (24 Dec 2026): a short form that opens inside the chat. Meta calls it a
// "Flow"; here a Flow is only ever a form, and "chat flow" means our own steps
// (whatsapp-flows.ts). The team writes the questions in Admin -> WhatsApp -> Forms, Meta
// keeps the form, and the answers come back to our webhook as one message.
//
// Plain functions only: no database, no network. Tables: migration 0080.

export type FormField = { key: string; type: 'short' | 'long' | 'email' | 'phone' | 'number' | 'one' | 'many' | 'date' | 'agree'; label: string; required: boolean; options?: string[] }
export type FormDraft = { title: string; intro: string; button: string; thanks: string; fields: FormField[] }
export const FIELD_TYPES: [FormField['type'], string][] = [['short', 'A short answer'], ['long', 'A long answer'], ['email', 'An email address'], ['phone', 'A phone number'], ['number', 'A number'],
  ['one', 'Choose one'], ['many', 'Choose any'], ['date', 'A date'], ['agree', 'A tick box']]
export const FORM_FIELDS_MAX = 20
const AGREE_MAX = 5 // Meta: five on one screen
export const FORM_SCREEN = 'FORM'
export const FORM_VERSION = '7.3'
const line = (v: unknown, max: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max)
// Meta refuses an emoji on the button that opens the form.
// (What an emoji leaves behind, its joiner and its "show as a picture" mark, goes too.)
const plainWords = (v: unknown, max: number) => line(String(v ?? '').replace(/[\uFE00-\uFE0F\u200D\u20E3]/g, '').replace(/[^\p{L}\p{M}\p{N}\p{P}\p{Zs}]/gu, ''), max)

export function cleanForm(raw: any): FormDraft {
  const fields: FormField[] = []
  for (const r of (Array.isArray(raw?.fields) ? raw.fields : []).slice(0, FORM_FIELDS_MAX)) {
    const type = (FIELD_TYPES.find(t => t[0] === r?.type)?.[0] || 'short') as FormField['type']
    const f: FormField = { key: 'q' + (fields.length + 1), type, label: line(r?.label, type === 'agree' ? 120 : 200), required: r?.required !== false }
    if (type === 'one' || type === 'many') {
      const o: string[] = []
      for (const x of (Array.isArray(r?.options) ? r.options : String(r?.options ?? '').split('\n'))) { const v = line(x, 30); if (v && !o.some(q => q.toLowerCase() === v.toLowerCase())) o.push(v); if (o.length >= 20) break }
      f.options = o
    }
    fields.push(f)
  }
  return { title: line(raw?.title, 60), intro: String(raw?.intro ?? '').replace(/\r/g, '').trim().slice(0, 900), button: plainWords(raw?.button, 30) || 'Open the form', thanks: String(raw?.thanks ?? '').replace(/\r/g, '').trim().slice(0, 900), fields }
}
export function readFields(v: unknown): FormField[] { try { return cleanForm({ fields: JSON.parse(String(v || '[]')) }).fields } catch { return [] } }
export function formProblems(f: FormDraft): string[] {
  const out: string[] = []
  if (f.title.length < 3) out.push('Give the form a name.')
  if (f.intro.length < 5) out.push('Write the words that go above the button, so people know what the form is for.')
  if (!f.fields.length) out.push('Add at least one question.')
  if (f.fields.filter(q => q.type === 'agree').length > AGREE_MAX) out.push('WhatsApp allows ' + AGREE_MAX + ' tick boxes in one form. Take some out.')
  f.fields.forEach((q, i) => {
    if (!q.label) out.push('Question ' + (i + 1) + ' has no words.')
    if ((q.type === 'one' || q.type === 'many') && (q.options || []).length < 2) out.push('Question ' + (i + 1) + ' needs at least two answers to choose from.')
  })
  return out
}

// What Meta keeps: one screen, the questions, a Send button. A question longer than the
// little label WhatsApp allows is written above its box, and the box says "Your answer".
export function formJson(f: FormDraft): any {
  const kids: any[] = []
  const payload: Record<string, string> = {}
  for (const q of f.fields) {
    payload[q.key] = '${form.' + q.key + '}'
    const drop = q.type === 'one' && (q.options || []).length > 8 // a long list opens as a drop-down, whose label is shorter
    const max = drop ? 20 : q.type === 'one' || q.type === 'many' ? 30 : q.type === 'date' ? 40 : q.type === 'agree' ? 120 : 20
    const long = q.label.length > max
    if (long) kids.push({ type: 'TextBody', text: q.label })
    const label = long ? (q.type === 'one' || q.type === 'many' ? 'Choose' : q.type === 'date' ? 'The date' : 'Your answer') : q.label
    const src = (q.options || []).map((t, i) => ({ id: 'o' + (i + 1), title: t }))
    if (q.type === 'long') kids.push({ type: 'TextArea', name: q.key, label, required: q.required })
    else if (q.type === 'one') kids.push({ type: drop ? 'Dropdown' : 'RadioButtonsGroup', name: q.key, label, required: q.required, 'data-source': src })
    else if (q.type === 'many') kids.push({ type: 'CheckboxGroup', name: q.key, label, required: q.required, 'data-source': src })
    else if (q.type === 'date') kids.push({ type: 'DatePicker', name: q.key, label, required: q.required })
    else if (q.type === 'agree') kids.push({ type: 'OptIn', name: q.key, label, required: q.required })
    else kids.push({ type: 'TextInput', name: q.key, label, required: q.required, 'input-type': q.type === 'email' ? 'email' : q.type === 'phone' ? 'phone' : q.type === 'number' ? 'number' : 'text' })
  }
  kids.push({ type: 'Footer', label: 'Send', 'on-click-action': { name: 'complete', payload } })
  return { version: FORM_VERSION, screens: [{ id: FORM_SCREEN, title: f.title.slice(0, 30), terminal: true, success: true, data: {}, layout: { type: 'SingleColumnLayout', children: kids } }] }
}
// The name Meta files it under: one of a kind on the account, and never shown to people.
export const formMetaName = (id: number, now = Date.now()) => 'bai_form_' + id + '_' + now.toString(36)
// The button that opens it, as a message in an open chat.
export const formToken = (formId: number, messageKey: string) => `form:${formId}:${messageKey}`
export function parseFormToken(v: unknown): number { const m = /^form:(\d{1,9}):/.exec(String(v || '')); return m ? Number(m[1]) : 0 }
export function formMessage(metaId: string, body: string, button: string, token: string): any {
  return { type: 'flow', body: { text: body.slice(0, 1024) }, action: { name: 'flow', parameters: { flow_message_version: '3', flow_id: metaId, flow_cta: plainWords(button, 30) || 'Open the form',
    flow_token: token, mode: 'published', flow_action: 'navigate', flow_action_payload: { screen: FORM_SCREEN } } } }
}

// What came back, as question and answer in the team's own words.
export function readAnswers(fields: FormField[], raw: any): { label: string; value: string; key: string }[] {
  const out: { label: string; value: string; key: string }[] = []
  for (const q of fields) {
    let v = raw?.[q.key]
    if (v === undefined || v === null || v === '') continue
    const title = (id: unknown) => { const m = /^o(\d+)$/.exec(String(id)); return (m && q.options?.[Number(m[1]) - 1]) || String(id) }
    if (q.type === 'many') v = (Array.isArray(v) ? v : [v]).map(title).join(', ')
    else if (q.type === 'one') v = title(v)
    else if (q.type === 'agree') v = v === true || v === 'true' ? 'Yes' : 'No'
    else if (q.type === 'date' && /^\d{11,14}$/.test(String(v))) v = new Date(Number(v)).toISOString().slice(0, 10)
    const value = String(v).replace(/\s+/g, ' ').trim().slice(0, 600)
    if (value) out.push({ key: q.key, label: q.label, value })
  }
  return out
}
// The answers as the words of a message in the chat, and as what a chat flow keeps.
export const answerWords = (title: string, a: { label: string; value: string }[]) => ['Filled in the form: ' + title, ...a.map(x => x.label + ': ' + x.value)].join('\n').slice(0, 3800)
export function answerMap(a: { label: string; value: string; key: string }[]): Record<string, string> {
  const out: Record<string, string> = {}
  // The same cut as a chat flow's [name in brackets] (answerKey in whatsapp-flows.ts): 24 letters, then tidied.
  for (const x of a) { const k = line(x.label, 24).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || x.key; out[k] = x.value; out[x.key] = x.value }
  return out
}
// Meta's reasons a form was refused, in one plain line.
export function refusalWords(errors: any[]): string {
  const e = (Array.isArray(errors) ? errors : [])[0]
  if (!e) return ''
  return ('WhatsApp did not take the form: ' + String(e.message || e.error || 'it gave no reason').replace(/\s+/g, ' ').trim()).slice(0, 300)
}
export const shapeForm = (r: any) => ({ id: Number(r.id), title: String(r.title), intro: String(r.intro || ''), button: String(r.button || ''), thanks: String(r.thanks || ''), fields: readFields(r.fields),
  status: String(r.status || 'draft'), problem: String(r.problem || ''), by: String(r.created_by || ''), published_at: r.published_at || '', updated_at: r.updated_at || r.created_at || '' })
