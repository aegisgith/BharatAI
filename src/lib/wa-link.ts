// A picture, video or PDF for the top of a WhatsApp message, read from a link somebody in the
// team pasted (1 Jan 2027). THE SAME FILE in the Bharat AI app and the AGBA app.
//
// https and public names only, looked at again on every redirect; 16 MB and 40 seconds at most;
// nothing of ours goes along; what the file is, is read from its bytes, never from what the
// website says. A YouTube link gives the video's picture, and the link for a button that plays it
// (WhatsApp plays a video itself only from an MP4 file).

export type LinkFile = { ok: true; bytes: ArrayBuffer; type: string; name: string; watch?: string } | { ok: false; error: string }
const MAX = 16 * 1024 * 1024, HOPS = 4, WAIT = 40000
const PAGE = 'That link opens a web page, not a file. Use the link of the picture, video or PDF itself, or choose the file from your computer.'
const PLAYER = 'WhatsApp cannot play a video from that website on top of a message. Add the MP4 file instead, or put this link on a button.'

export function youTubeId(raw: string): string {
  try {
    const u = new URL(raw), h = u.hostname.toLowerCase().replace(/^(www|m)\./, '')
    const id = h === 'youtu.be' ? u.pathname.slice(1) : h === 'youtube.com' ? u.searchParams.get('v') || /^\/(?:shorts|embed|live)\/([\w-]+)/.exec(u.pathname)?.[1] || '' : ''
    return /^[\w-]{11}$/.test(id) ? id : ''
  } catch { return '' }
}
function videoPage(u: URL): boolean {
  return /(^|\.)(youtube\.com|youtube-nocookie\.com|youtu\.be|vimeo\.com|instagram\.com|facebook\.com|fb\.watch|linkedin\.com|tiktok\.com)$/.test(u.hostname.toLowerCase())
}
// A Google Drive or Dropbox share link opens their page; this is the file behind it.
function direct(u: URL): URL {
  const id = u.hostname === 'drive.google.com' ? /^\/file\/d\/([\w-]{10,})/.exec(u.pathname)?.[1] || (u.pathname === '/open' ? u.searchParams.get('id') : '') : ''
  if (id) return new URL('https://drive.google.com/uc?export=download&id=' + encodeURIComponent(id))
  if (/(^|\.)dropbox\.com$/.test(u.hostname)) { const d = new URL(u.toString()); d.searchParams.delete('dl'); d.searchParams.set('raw', '1'); return d }
  return u
}
// What is wrong with an address, or ''. A number or a name without a dot is never a public website.
export function linkProblem(raw: string): string {
  let u: URL
  try { u = new URL(raw) } catch { return 'That is not a link. It starts with https://' }
  if (u.protocol !== 'https:') return 'The link must start with https://'
  const h = u.hostname.toLowerCase()
  if (u.username || u.password || (u.port && u.port !== '443') || !h.includes('.') || h.startsWith('[') || /^[\d.]+$/.test(h) || /\.(local|localhost|internal|lan|home|arpa|test|invalid)$/.test(h)) return 'The link must be a public web address.'
  return ''
}
export function typeOf(bytes: ArrayBuffer): string {
  const h = new Uint8Array(bytes.slice(0, 12)), s = (a: number, b: number) => String.fromCharCode(...h.slice(a, b))
  if (h[0] === 0xff && h[1] === 0xd8 && h[2] === 0xff) return 'image/jpeg'
  if (h[0] === 0x89 && s(1, 4) === 'PNG') return 'image/png'
  if (s(0, 4) === '%PDF') return 'application/pdf'
  if (s(0, 4) === 'RIFF' && s(8, 12) === 'WEBP') return 'image/webp'
  if (s(4, 8) === 'ftyp' && !/^(heic|heix|mif1|avif|qt  )$/.test(s(8, 12))) return 'video/mp4'
  return ''
}
// The bytes, never more than MAX of them.
async function readBytes(res: Response): Promise<ArrayBuffer | null> {
  if (Number(res.headers.get('content-length') || 0) > MAX) return null
  if (!res.body) return new ArrayBuffer(0)
  const reader = res.body.getReader(), parts: Uint8Array[] = []
  let n = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    n += value.byteLength
    if (n > MAX) { await reader.cancel().catch(() => {}); return null }
    parts.push(value)
  }
  const out = new Uint8Array(n)
  let at = 0
  for (const p of parts) { out.set(p, at); at += p.byteLength }
  return out.buffer
}

export async function fetchLink(raw: string, get: typeof fetch = (a: any, b?: any) => fetch(a, b)): Promise<LinkFile> {
  const given = String(raw || '').trim()
  const wrong = linkProblem(given)
  if (wrong) return { ok: false, error: wrong }
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), WAIT)
  try {
    const id = youTubeId(given)
    if (id) {
      for (const size of ['maxresdefault', 'hqdefault']) {
        const res = await get(`https://i.ytimg.com/vi/${id}/${size}.jpg`, { signal: ctl.signal })
        const bytes = res.ok ? await readBytes(res) : null
        if (bytes && typeOf(bytes) === 'image/jpeg') return { ok: true, bytes, type: 'image/jpeg', name: 'YouTube video', watch: 'https://youtu.be/' + id }
      }
      return { ok: false, error: 'YouTube did not give a picture for that video. Is the link right, and is the video public?' }
    }
    let at = direct(new URL(given))
    for (let hop = 0; hop <= HOPS; hop++) {
      if (videoPage(at)) return { ok: false, error: PLAYER }
      const res = await get(at.toString(), { redirect: 'manual', signal: ctl.signal, headers: { Accept: 'image/*,video/mp4,application/pdf,*/*;q=0.5', 'User-Agent': 'Mozilla/5.0 (compatible; file-fetch/1.0)' } })
      if (res.status >= 300 && res.status < 400) {
        const to = res.headers.get('location')
        if (!to) return { ok: false, error: PAGE }
        const next = new URL(to, at).toString(), no = linkProblem(next)
        if (no) return { ok: false, error: no }
        at = new URL(next)
        continue
      }
      if (!res.ok) return { ok: false, error: res.status === 404 ? 'There is nothing at that link (error 404).' : `That website did not give the file (error ${res.status}). Download it and choose it from your computer.` }
      const bytes = await readBytes(res)
      if (!bytes) return { ok: false, error: 'That file is over 16 MB, which is too big for WhatsApp.' }
      const type = typeOf(bytes)
      if (type === 'image/webp') return { ok: false, error: 'That picture is a WebP, which WhatsApp does not take. Download it and choose it from your computer: it is made a JPG there.' }
      if (!type) return { ok: false, error: /^\s*(<!doctype|<html|<\?xml|<head|<!--)/i.test(new TextDecoder().decode(bytes.slice(0, 300))) ? PAGE : 'WhatsApp takes a JPG or PNG picture, an MP4 video or a PDF. That file is something else.' }
      let name = ''
      try { name = decodeURIComponent(new URL(given).pathname.split('/').pop() || '') } catch { name = '' }
      return { ok: true, bytes, type, name: /\.[a-z0-9]{3,4}$/i.test(name) ? name : '' }
    }
    return { ok: false, error: 'That link sends us on and on. Use the link of the file itself.' }
  } catch {
    return { ok: false, error: ctl.signal.aborted ? 'That website was too slow. Download the file and choose it from your computer.' : 'That website could not be reached. Check the link.' }
  } finally { clearTimeout(timer) }
}
