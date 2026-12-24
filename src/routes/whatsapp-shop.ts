// The shop in the chat, and a payment asked for in a chat (24 Dec 2026).
//
// Meta's own catalogue does not allow event tickets or services, and paying inside
// WhatsApp in India needs Razorpay or PayU, which we do not use. So the list is our own
// (a WhatsApp list message, then a card for the one they tapped), and "Pay now" is a link
// button to our own CCAvenue checkout. Plain functions only. Tables: migration 0080.

export type Item = { id: number; name: string; short: string; details: string; base_paise: number; image_url: string; link: string; on: boolean; sort: number }
export const ITEMS_MAX = 30
export const GST_RATE = 18
const line = (v: unknown, max: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max)
const PICTURE_RE = /^\/api\/uploads\/whatsapp\/[a-f0-9]{20}\.(jpg|png)$/

// Rupees as typed ("25,000", "25000.50") -> paise. 0 for nothing or nonsense.
export function paiseOf(v: unknown): number {
  const s = String(v ?? '').replace(/[,\s₹]|rs\.?/gi, '')
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(s)) return 0
  return Math.round(Number(s) * 100)
}
export const PAY_MIN_PAISE = 100 * 100
export const PAY_MAX_PAISE = 2500000 * 100
export function amounts(basePaise: number): { base: number; gst: number; total: number } {
  const base = Math.round(basePaise), gst = Math.round(base * GST_RATE / 100)
  return { base, gst, total: base + gst }
}
export const rupeeWords = (paise: number) => 'Rs ' + (Math.round(paise) / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 })
export const priceWords = (basePaise: number) => basePaise > 0 ? `${rupeeWords(basePaise)} + ${GST_RATE}% GST = ${rupeeWords(amounts(basePaise).total)}` : 'Price on request'

export function cleanItem(raw: any): { item?: Omit<Item, 'id'>; error?: string; field?: string } {
  const name = line(raw?.name, 24), link = String(raw?.link ?? '').trim()
  if (name.length < 2) return { error: 'Give it a name (24 letters at most: WhatsApp shows no more in a list).', field: 'name' }
  const typed = String(raw?.price ?? '').trim()
  const base = typed ? paiseOf(typed) : 0
  if (typed && typed !== '0' && !base) return { error: 'Type the price as a number, for example 25000. Leave it empty for "price on request".', field: 'price' }
  if (base && (base < PAY_MIN_PAISE || base > PAY_MAX_PAISE)) return { error: 'The price must be between Rs 100 and Rs 25,00,000 before GST.', field: 'price' }
  if (link && !/^https:\/\/[^\s]{4,400}$/.test(link)) return { error: 'The link must start with https://', field: 'link' }
  const image = String(raw?.image_url ?? '')
  if (image && !PICTURE_RE.test(image)) return { error: 'Add the picture again.', field: 'image_url' }
  return { item: { name, short: line(raw?.short, 72), details: String(raw?.details ?? '').replace(/\r/g, '').trim().slice(0, 700), base_paise: base, image_url: image, link, on: raw?.on !== false, sort: Math.max(0, Math.min(999, Math.floor(Number(raw?.sort) || 0))) } }
}
export const shapeItem = (r: any): Item => ({ id: Number(r.id), name: String(r.name), short: String(r.short || ''), details: String(r.details || ''), base_paise: Number(r.base_paise || 0), image_url: String(r.image_url || ''),
  link: String(r.link || ''), on: Number(r.is_on) === 1, sort: Number(r.sort || 0) })

// A tap on the list, on "Pay now" or on "Talk to us" comes back with one of these ids.
export const tapId = (kind: 's' | 'p' | 't', itemId: number) => `${kind}:${itemId}`
export function parseTap(v: unknown): { kind: 's' | 'p' | 't'; item: number } | null {
  const m = /^([spt]):(\d{1,9})$/.exec(String(v || ''))
  return m ? { kind: m[1] as any, item: Number(m[2]) } : null
}
// The list: ten rows at most, which is all a WhatsApp list holds.
export function shopMessage(items: Item[], body: string): any | null {
  const rows = items.filter(i => i.on).slice(0, 10).map(i => ({ id: tapId('s', i.id), title: i.name.slice(0, 24), ...((i.short || i.base_paise) ? { description: (i.short || priceWords(i.base_paise)).slice(0, 72) } : {}) }))
  if (!rows.length) return null
  return { type: 'list', body: { text: (body || 'Here is what we offer. Tap the button to see the list.').slice(0, 1024) }, action: { button: 'See the list', sections: [{ title: 'Choose one', rows }] } }
}
// One item: its picture, its words, its price, and what they can do next.
export function itemMessage(i: Item, site: string, canPay: boolean): { text: string; image: string; interactive: any; buttons: string[] } {
  // The words give way, never the price or the link: half a link opens nothing.
  const price = priceWords(i.base_paise), link = canPay && i.base_paise && i.link ? i.link : '', fixed = ['*' + i.name + '*', price, link].filter(Boolean).join('\n\n').length + 2
  const text = ['*' + i.name + '*', (i.details || i.short).slice(0, 1024 - fixed), price, link].filter(Boolean).join('\n\n')
  const image = i.image_url ? site + i.image_url : ''
  const head = image ? { header: { type: 'image', image: { link: image } } } : {}
  if (canPay && i.base_paise > 0) return { text, image, buttons: ['Pay now', 'Talk to us'], interactive: { type: 'button', ...head, body: { text },
    action: { buttons: [{ type: 'reply', reply: { id: tapId('p', i.id), title: 'Pay now' } }, { type: 'reply', reply: { id: tapId('t', i.id), title: 'Talk to us' } }] } } }
  if (i.link) return { text, image, buttons: ['See more'], interactive: { type: 'cta_url', ...head, body: { text }, action: { name: 'cta_url', parameters: { display_text: 'See more', url: i.link } } } }
  return { text, image, buttons: ['Talk to us'], interactive: { type: 'button', ...head, body: { text }, action: { buttons: [{ type: 'reply', reply: { id: tapId('t', i.id), title: 'Talk to us' } }] } } }
}
// The message that asks for a payment: the amount, and one button to our checkout.
export function payMessage(what: string, basePaise: number, url: string): { text: string; interactive: any } {
  const a = amounts(basePaise)
  const text = [what, `${rupeeWords(a.base)} + ${GST_RATE}% GST (${rupeeWords(a.gst)}) = *${rupeeWords(a.total)}*`, 'Tap the button to pay by card, UPI or net banking. The link is yours alone.'].join('\n\n').slice(0, 1024)
  return { text, interactive: { type: 'cta_url', body: { text }, action: { name: 'cta_url', parameters: { display_text: 'Pay now', url } } } }
}
export function cleanPay(raw: any): { what?: string; base?: number; error?: string; field?: string } {
  const what = line(raw?.what, 120), base = paiseOf(raw?.amount)
  if (what.length < 3) return { error: 'Say what the payment is for, as the person should read it.', field: 'what' }
  if (!base) return { error: 'Type the amount before GST as a number, for example 25000.', field: 'amount' }
  if (base < PAY_MIN_PAISE || base > PAY_MAX_PAISE) return { error: 'The amount must be between Rs 100 and Rs 25,00,000 before GST.', field: 'amount' }
  return { what, base }
}
// What the buyer types on the pay page.
export function cleanBuyer(raw: any): { buyer?: { name: string; email: string; company: string; gstin: string; address: string }; error?: string } {
  const t = (v: unknown, n: number) => String(v ?? '').replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n)
  const name = t(raw?.name, 100), email = t(raw?.email, 120).toLowerCase(), company = t(raw?.company, 160), address = t(raw?.address, 400)
  const gstin = String(raw?.gstin ?? '').replace(/\s+/g, '').toUpperCase().slice(0, 20)
  if (name.length < 2) return { error: 'Please type your name.' }
  if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(email)) return { error: 'Please type your email address, so the receipt can reach you.' }
  if (gstin && !/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z0-9]Z[A-Z0-9]$/.test(gstin)) return { error: 'That GSTIN does not look right. It has 15 letters and numbers, for example 27AAACA1234A1Z5. Leave it empty if you have none.' }
  if (gstin && (!company || !address)) return { error: 'With a GSTIN, please also give the registered company name and address for the invoice.' }
  return { buyer: { name, email, company, gstin, address } }
}
export const PAY_TYPE = 'WhatsApp payment '
export const payTypeOf = (payId: number) => PAY_TYPE + payId
export function payIdOf(order: any): number { const m = /^WhatsApp payment (\d{1,9})$/.exec(String(order?.pass_type || '')); return m ? Number(m[1]) : 0 }
