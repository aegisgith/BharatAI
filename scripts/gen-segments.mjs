// Writes /exhibition's static copy of the sectors and pavilions (8 Dec 2026), between
// <!-- segments:start --> and <!-- segments:end --> in public/exhibition.html, and
// /government's "Find your sector" between <!-- gov-sectors:start/end --> (16 Dec 2026).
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
import { segmentsFrom, publicSegments, renderSegments, fillSegments, renderGovSectors, fillGovSectors } from './lib/segments.mjs'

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

// /exhibition's sectors and pavilions, and /government's "Find your sector" (16 Dec 2026).
const PAGES = [
  { file: PAGE, name: 'public/exhibition.html', start: '<!-- segments:start -->', fill: (lf, pub) => fillSegments(lf, renderSegments(pub)) },
  { file: path.join(ROOT, 'public', 'government.html'), name: 'public/government.html', start: '<!-- gov-sectors:start -->', fill: (lf, pub) => fillGovSectors(lf, renderGovSectors(pub)) },
]
const pub = await list()
let bad = 0
for (const p of PAGES) {
  const raw = fs.readFileSync(p.file, 'utf8')
  const eol = raw.includes('\r\n') ? '\r\n' : '\n'
  const lf = raw.split('\r\n').join('\n')
  if (!lf.includes(p.start)) { console.error('[gen-segments] no ' + p.start + ' marker in ' + p.name); process.exit(1) }
  const out = p.fill(lf, pub)
  if (args.includes('--check')) {
    if (out !== lf) { console.error('[gen-segments] ' + p.name + ' differs from the list: run node scripts/gen-segments.mjs'); bad++ } else console.log('[gen-segments] ' + p.name + ' matches')
    continue
  }
  if (out === lf) { console.log('[gen-segments] ' + p.name + ' already up to date'); continue }
  fs.writeFileSync(p.file, out.split('\n').join(eol))
  console.log('[gen-segments] wrote ' + p.name)
}
process.exit(bad ? 1 : 0)
