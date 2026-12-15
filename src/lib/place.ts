// Where an enquiry came from (16 Dec 2026). The organiser: "auto pick up location of the
// inquiry by integrating location API and IP address". Cloudflare already works out, for
// every request, the city, region and country of the visitor's internet connection
// (request.cf), so no outside service is asked and the IP address itself is never kept:
// only the place, in the enquiry's metadata as `location`. It is the connection's place,
// so a phone on mobile data or a company network can show a nearby big city.

export type Place = { city: string; region: string; country: string; country_code: string; postal: string; timezone: string; source: 'ip' }

const clip = (v: unknown, n = 80) => String(v ?? '').replace(/[\u0000-\u001f<>]+/g, ' ').trim().slice(0, n)

let names: Intl.DisplayNames | null = null
function countryName(code: string): string {
  if (!/^[A-Z]{2}$/.test(code) || code === 'XX' || code === 'T1') return ''
  try {
    names = names || new Intl.DisplayNames(['en'], { type: 'region' })
    return names.of(code) || code
  } catch { return code }
}

export function requestPlace(c: any): Place | null {
  const cf = (c?.req?.raw?.cf || {}) as Record<string, unknown>
  const code = clip(cf.country, 2).toUpperCase()
  const city = clip(cf.city), region = clip(cf.region), country = countryName(code)
  if (!city && !region && !country) return null
  return { city, region, country, country_code: country ? code : '', postal: clip(cf.postalCode, 12), timezone: clip(cf.timezone, 40), source: 'ip' }
}

// The enquiry's metadata with `location` added; a location already there is kept.
export function withPlace<T extends Record<string, any>>(c: any, meta: T | null | undefined): T & { location?: Place } {
  const m = (meta && typeof meta === 'object' ? meta : {}) as T & { location?: Place }
  if (m.location) return m
  const p = requestPlace(c)
  return p ? { ...m, location: p } : m
}

// "Pune, Maharashtra, India": for the desk and the team's email.
export function placeLine(loc: any): string {
  if (!loc || typeof loc !== 'object') return ''
  const parts = [loc.city, loc.region, loc.country].map((x: any) => clip(x)).filter(Boolean)
  return parts.filter((x, i) => parts.indexOf(x) === i).join(', ')
}
