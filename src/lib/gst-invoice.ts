// The rules a tax invoice follows, as the accounts team gave them on 28 Dec 2026.
//
//   1. The buyer has no GSTIN:            GST No. N/A, place of supply Delhi, IGST 18%.
//   2. A Maharashtra GSTIN (starts 27):   that GSTIN, Maharashtra, CGST 9% + SGST 9%.
//   3. A GSTIN of any other state:        that GSTIN, that state, IGST 18%.
//
// "Delhi" in rule 1 is where the event is held (Bharat Mandapam, 28 and 29 July 2027).
// An item for an event held in Mumbai (Bharat AI Innovation 2026, the AI Agent Summit)
// keeps the seller's own state there, as its invoices always had.
//
// Nothing in this file reads a database or a page, so unit-gst-invoice.mjs runs it as it is.

// GSTIN state codes, so a buyer's GSTIN alone settles the place of supply.
export const GST_STATES: Record<string, string> = {
  '01': 'Jammu & Kashmir', '02': 'Himachal Pradesh', '03': 'Punjab', '04': 'Chandigarh',
  '05': 'Uttarakhand', '06': 'Haryana', '07': 'Delhi', '08': 'Rajasthan', '09': 'Uttar Pradesh',
  '10': 'Bihar', '11': 'Sikkim', '12': 'Arunachal Pradesh', '13': 'Nagaland', '14': 'Manipur',
  '15': 'Mizoram', '16': 'Tripura', '17': 'Meghalaya', '18': 'Assam', '19': 'West Bengal',
  '20': 'Jharkhand', '21': 'Odisha', '22': 'Chhattisgarh', '23': 'Madhya Pradesh', '24': 'Gujarat',
  '26': 'Dadra & Nagar Haveli and Daman & Diu', '27': 'Maharashtra', '29': 'Karnataka',
  '30': 'Goa', '31': 'Lakshadweep', '32': 'Kerala', '33': 'Tamil Nadu', '34': 'Puducherry',
  '35': 'Andaman & Nicobar Islands', '36': 'Telangana', '37': 'Andhra Pradesh', '38': 'Ladakh',
  '97': 'Other Territory',
}

// The name printed above the legal name. The setting inv_brand_line still held the name of
// the awards, so every document sold here carried it.
export const INVOICE_BRAND = 'Bharat AI Innovation'
export const OLD_INVOICE_BRAND = 'Aegis Graham Bell Awards'
export const NO_GSTIN = 'N/A'

// ---- Which event, and which kind of income ----
// An invoice row says what it is for in its description only, so both are read from there.
export type InvoiceEvent = 'delhi' | 'mumbai' | 'summit'
export const INVOICE_EVENT_LABEL: Record<InvoiceEvent, string> = { delhi: 'Delhi 2027', mumbai: 'Mumbai 2026', summit: 'AI Agent Summit 2027' }
export const INVOICE_EVENT_IDS: Record<InvoiceEvent, number> = { mumbai: 1, delhi: 2, summit: 3 }
export function invoiceEventOf(itemDesc: any, attendeeEvent?: any, fallback: InvoiceEvent = 'delhi'): InvoiceEvent {
  const s = String(itemDesc ?? '')
  if (/agent summit/i.test(s)) return 'summit'
  if (/delhi|2027/i.test(s)) return 'delhi'
  if (/2026|mumbai/i.test(s)) return 'mumbai'
  const byId = (Object.keys(INVOICE_EVENT_IDS) as InvoiceEvent[]).find((k) => INVOICE_EVENT_IDS[k] === Number(attendeeEvent))
  return byId || fallback
}

export type IncomeKind = 'booth' | 'pass' | 'other'
// "Booth: Startup Pod - Bharat AI Innovation Delhi 2027". What stands before the event's name
// decides: every event name here has "Exhibition" or "Conference" in it somewhere.
export function invoiceItemOf(itemDesc: any): string {
  return String(itemDesc ?? '').split(/\s+-\s+|\s*@\s*/)[0].replace(/^booth:\s*/i, '').trim()
}
export function incomeKindOf(itemDesc: any): IncomeKind {
  const s = String(itemDesc ?? '').split(/\s+-\s+|\s*@\s*/)[0]
  if (/^\s*booth\b/i.test(s)) return 'booth'
  if (/\b(pass|passes|ticket|tickets|workshop|masterclass|seat|seats)\b/i.test(s)) return 'pass'
  if (/\b(booth|booths|stall|stand|pod|pavilion|showcase|exhibition space)\b/i.test(s)) return 'booth'
  return 'other'
}

// ---- The buyer ----
export type BuyerReg = 'india' | 'sez' | 'overseas'
export const buyerRegOf = (v: any): BuyerReg => (v === 'sez' || v === 'overseas' ? v : 'india')

// What people type when there is none.
export function cleanGstin(raw: any): string {
  const s = String(raw ?? '').replace(/\s+/g, '').toUpperCase().slice(0, 20)
  return /^(N\/?A\.?|NIL|NONE|NO|-+|UNREGISTERED|NOTAPPLICABLE)$/.test(s) ? '' : s
}
// What is wrong with it, or null. The state has to be one we can print.
export function gstinProblem(gstin: string): string | null {
  if (!gstin) return null
  if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][0-9A-Z]{3}$/.test(gstin)) return 'That GSTIN does not look right (' + gstin + '). A GSTIN is 15 characters, like 27AAACB1234C1Z5. Check it, or leave it empty.'
  if (!GST_STATES[gstin.slice(0, 2)]) return 'That GSTIN starts with ' + gstin.slice(0, 2) + ', which is not a state code we know. Check it with the buyer.'
  return null
}

// ---- Place of supply and the tax ----
export type GstPlace = { place: string; intra: boolean }
export function gstPlaceOf(o: { gstin: string; event: InvoiceEvent; sellerState: string; sellerCode: string; typedPlace?: string; forceIgst?: boolean }): GstPlace {
  const code = o.gstin.slice(0, 2)
  const venue = o.event === 'delhi' ? 'Delhi' : o.sellerState
  const place = String(o.typedPlace || '').trim() || (code && GST_STATES[code]) || venue
  const intra = o.forceIgst ? false
    : code ? code === o.sellerCode
    : place.toLowerCase() === o.sellerState.trim().toLowerCase()
  return { place, intra }
}

// ---- The two declarations ----
// The accounts team's own words. They name Delhi, so they print on Delhi's tax invoices only.
const ADMISSION_NOTE = 'As per Section 12(6) of the GST Act, services in relation to admission to events are taxable based on the place of supply of the service. ' +
  'Since the Bharat AI Innovation Event is being conducted in Delhi, accordingly, the transaction is not being treated as an export of services, and GST @18% is applicable.'
export type GstDeclaration = { ticked: boolean; title: string; note: string }
export function gstDeclarations(reg: BuyerReg): GstDeclaration[] {
  return [
    { ticked: reg !== 'overseas', title: 'Company Registered in India' + (reg === 'sez' ? ' (SEZ party)' : ''), note: 'If applicant is SEZ party: ' + ADMISSION_NOTE },
    { ticked: reg === 'overseas', title: 'Company Registered outside India', note: ADMISSION_NOTE },
  ]
}

// ---- What a tax invoice keeps beside its row ----
// The invoices table has no column for these, so they sit in app_settings under the invoice
// number (the billing:<id> rows set the precedent) and no migration is needed. A tax invoice
// without this record was issued before 29 Dec 2026 and is drawn as it was sent.
export type InvoiceExtra = { ship: string; reg: BuyerReg }
export const invoiceExtraKey = (invoiceNo: any): string => 'inv_doc:' + String(invoiceNo ?? '')
export function invoiceExtraOf(raw: any): InvoiceExtra | null {
  if (!raw) return null
  try {
    const d = JSON.parse(String(raw))
    return d && typeof d === 'object' ? { ship: String(d.ship || ''), reg: buyerRegOf(d.reg) } : null
  } catch { return null }
}

// Everything the page and the PDF print from the rules, worked out once for both.
export type InvoiceLook = {
  brand: string
  gstNo: string
  billing: string
  shipping: string
  declarations: GstDeclaration[]
}
export function invoiceLook(v: any, receipt: boolean, extra: InvoiceExtra | null, brandSetting: any): InvoiceLook {
  const billing = String(v?.buyer_address || '')
  const gstin = String(v?.buyer_gstin || '')
  if (!receipt && !extra) return { brand: OLD_INVOICE_BRAND, gstNo: gstin || 'Unregistered', billing, shipping: billing, declarations: [] }
  return {
    brand: invoiceBrandOf(brandSetting),
    gstNo: gstin || NO_GSTIN,
    billing,
    shipping: (extra && extra.ship) || billing,
    declarations: extra && invoiceEventOf(v?.item_desc) === 'delhi' ? gstDeclarations(extra.reg) : [],
  }
}
// The setting still counts when somebody writes a new name in it; the awards' name does not.
export function invoiceBrandOf(setting: any): string {
  const s = String(setting ?? '').trim()
  return s && s !== OLD_INVOICE_BRAND ? s : INVOICE_BRAND
}
