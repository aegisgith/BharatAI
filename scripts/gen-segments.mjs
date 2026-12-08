// Writes /exhibition's static copy of the sectors and pavilions (8 Dec 2026), between
// <!-- segments:start --> and <!-- segments:end --> in public/exhibition.html.
//
// The live page never needs this: the worker redraws the block from Admin -> Segments on
// every visit (src/routes/site-live.ts). This copy is what shows if the live drawing is
// switched off (app_settings.site_live_pages = 'off') or fails, so it should be close to
// the app's list. It reads the public list from the live site; with --ready-made, or when
// the site cannot be reached, it writes the ready-made list (scripts/lib/segments.mjs).
//
//   node scripts/gen-segments.mjs              # from https://bharataiinnovation.com/api/segments
//   node scripts/gen-segments.mjs --ready-made # the ready-made list
//   node scripts/gen-segments.mjs --check      # exit 1 if the page's copy differs, write nothing
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { segmentsFrom, publicSegments, renderSegments, fillSegments } from './lib/segments.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const PAGE = path.join(ROOT, 'public', 'exhibition.html')
const args = process.argv.slice(2)
const BASE = process.env.SITE_BASE || 'https://bharataiinnovation.com'

async function list() {
  if (!args.includes('--ready-made')) {
    try {
      const r = await fetch(BASE + '/api/segments', { signal: AbortSignal.timeout(15000) })
      if (r.ok) {
        const j = await r.json()
        if (Array.isArray(j.segments) && j.segments.length) { console.log('[gen-segments] ' + j.segments.length + ' segments from ' + BASE); return j.segments }
      }
      console.log('[gen-segments] ' + BASE + '/api/segments answered ' + r.status + '; using the ready-made list')
    } catch (e) { console.log('[gen-segments] could not reach ' + BASE + ' (' + (e?.message || e) + '); using the ready-made list') }
  }
  return publicSegments(segmentsFrom(null).segments)
}

const raw = fs.readFileSync(PAGE, 'utf8')
const eol = raw.includes('\r\n') ? '\r\n' : '\n'
const lf = raw.split('\r\n').join('\n')
if (!lf.includes('<!-- segments:start -->')) { console.error('[gen-segments] no segments markers in public/exhibition.html'); process.exit(1) }
const out = fillSegments(lf, renderSegments(await list()))
if (args.includes('--check')) {
  if (out !== lf) { console.error('[gen-segments] public/exhibition.html differs from the list: run node scripts/gen-segments.mjs'); process.exit(1) }
  console.log('[gen-segments] public/exhibition.html matches'); process.exit(0)
}
if (out === lf) { console.log('[gen-segments] public/exhibition.html already up to date'); process.exit(0) }
fs.writeFileSync(PAGE, out.split('\n').join(eol))
console.log('[gen-segments] wrote public/exhibition.html')
