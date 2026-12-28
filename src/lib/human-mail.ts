// Every email that leaves this app reads as if one of our people typed it (the organiser, 28 Dec 2026:
// "no ai slop, everywhere"): no long dashes, bullet points in lists, short month names. The rules are in
// human-text.ts; here they are put on an email as it goes out, so a template or a typed message can never
// miss them. Only visible text changes: links, addresses, pictures, styles and quoted mail stay byte for
// byte, and a plain hyphen between spaces stays (names people typed: "Assessfy - AI platform").
// Files (invoices, passes) are not touched.
import { humanHtml, humanText } from './human-text'

const KEEP = { hyphen: false }
export const humanSubject = (s: string): string => humanText(s, KEEP)
export const humanMailHtml = (h: string): string => humanHtml(h, KEEP)

// The body Elastic Email is sent (v4 transactional). Anything it cannot read goes on unchanged: a comma must
// never stop an email.
export function humanElasticBody(body: any): any {
  if (typeof body !== 'string') return body
  try {
    const o = JSON.parse(body), C = o && o.Content
    if (!C) return body
    let changed = false
    if (typeof C.Subject === 'string') {
      const s = humanSubject(C.Subject)
      if (s !== C.Subject) { C.Subject = s; changed = true }
    }
    for (const p of Array.isArray(C.Body) ? C.Body : []) {
      if (!p || typeof p.Content !== 'string') continue
      const next = String(p.ContentType || '').toUpperCase() === 'HTML' ? humanMailHtml(p.Content) : humanSubject(p.Content)
      if (next !== p.Content) { p.Content = next; changed = true }
    }
    return changed ? JSON.stringify(o) : body
  } catch { return body }
}
