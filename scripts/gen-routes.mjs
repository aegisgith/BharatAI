// Post-build: generate dist/_routes.json for Cloudflare Pages.
//
// Why this exists: @hono/vite-build's cloudflare-pages plugin only writes
// _routes.json when one doesn't already exist, and it excludes exact
// filenames only (/conference.html) — not the clean-URL form (/conference)
// that Pages also serves. After merging the marketing site into public/, we
// need EVERY static path served by Pages (not intercepted by the Hono
// Worker), including clean URLs. This script writes the file deterministically.
//
// Rule: the Worker (include "/*") handles everything EXCEPT the exclude list.
// We exclude:
//   - every top-level directory in dist/ (assets: css, js, images, img, cdn, static)
//   - every top-level static file but the pages (SEO files, icons, the IndexNow key)
//   - every *.html page, by ONE rule, /*.html (12 Dec 2026: one rule a page put the
//     list at 128, over Cloudflare's 100; a wildcard before an extension matches at any
//     depth: https://developers.cloudflare.com/pages/functions/routing/)
//   - the extensionless clean-URL twin of every *.html page (/conference, etc.)
// So the Worker can never answer an address ending .html. The two it used to answer
// (/delhi.html and /startup-pitch.html, both to the home page) are public/_redirects,
// which Pages applies to exactly the requests excluded here.
// The Hono app keeps owning dynamic routes (/app, /register, /admin, /api/*,
// /marketplace, /contact) because those have no matching static file/dir.

import { readdirSync, writeFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const DIST = 'dist'
const WORKER = '_worker.js'
const ROUTES = '_routes.json'

// Routes the Hono Worker MUST keep handling even though a same-named static
// file exists. /contact and /register are app routes; their marketing stubs
// were intentionally not copied, but guard here in case they reappear.
// /conference is drawn by the Worker from the app's programme (src/routes/site-live.ts,
// 16 Nov 2026): the static file is its template and its fallback. /conference.html
// stays static, as every other page does.
// Since 18 Nov 2026 the home page, /exhibition and /partner too: their exhibitor wall,
// talk cards and speaker grid are drawn from the app on every request (site-live.ts),
// so a logo or photo uploaded in Admin shows within a minute. Their .html spellings
// stay static.
// Since 24 Nov 2026 the home page is the static Delhi 2027 page and the Mumbai page moved
// to /mumbai, drawn live in its place. /delhi has no file any more: the Worker sends it home.
// Since 17 Dec 2026 the four other places that show a booth price: /government, /delhi-exhibit,
// /delhi-floor and /llms.txt. Booth prices rise in phases at midnight IST (1 Feb and 1 Apr 2027,
// scripts/lib/booth-phases.mjs) and the Worker writes today's price into them as it serves them
// (site-live.ts), so no page can show an old price after a deadline. Their .html spellings stay
// static (Pages sends /government.html to /government).
const FORCE_DYNAMIC = new Set(['/contact', '/register', '/conference', '/mumbai', '/exhibition', '/partner', '/government', '/delhi-exhibit', '/delhi-floor', '/llms.txt'])

// Directories whose files the Worker must serve, never Pages directly. The
// Campus Series insights reports (public/reports/*.pdf) are given out only
// behind a signed link that the Worker checks (GET /reports/:file in
// src/index.tsx, which then reads the file through env.ASSETS). Excluding
// /reports/* here would hand every PDF to anyone who guessed its name.
const FORCE_DYNAMIC_DIRS = new Set(['reports'])

const entries = readdirSync(DIST)
const exclude = new Set()
// A page inside a folder the Worker guards would be handed out by /*.html: refuse.
for (const dir of FORCE_DYNAMIC_DIRS) {
  let names = []
  try { names = readdirSync(join(DIST, dir), { recursive: true }).map(String) } catch {}
  const html = names.filter((n) => n.endsWith('.html'))
  if (html.length) { console.error(`[gen-routes] ${dir}/ must hold no .html (/*.html would serve it without the Worker's check): ${html.join(', ')}`); process.exit(1) }
}

for (const name of entries) {
  if (name === WORKER || name === ROUTES) continue
  const full = join(DIST, name)
  if (statSync(full).isDirectory()) {
    if (FORCE_DYNAMIC_DIRS.has(name)) continue
    // Cloudflare reads /delhi-floor/* as covering /delhi-floor itself too (17 Dec 2026: the live
    // page kept coming from Pages). A folder named like a page the Worker serves is excluded by
    // its files' types instead, so the page reaches the Worker and its files stay on Pages.
    if (FORCE_DYNAMIC.has(`/${name}`)) {
      const types = new Set(readdirSync(full, { recursive: true }).map(String).filter((n) => /\.[a-z0-9]+$/i.test(n)).map((n) => n.slice(n.lastIndexOf('.'))))
      for (const t of types) exclude.add(`/${name}/*${t}`)
    } else exclude.add(`/${name}/*`)
  } else {
    if (name.endsWith('.html')) exclude.add('/*.html')
    else if (!FORCE_DYNAMIC.has(`/${name}`)) exclude.add(`/${name}`)
    // Add the clean-URL twin for HTML pages: /conference.html -> /conference
    if (name.endsWith('.html')) {
      const base = name.slice(0, -'.html'.length)
      // index.html is the site root: exclude "/" so Pages serves the
      // marketing home there instead of the Worker (which no longer has a
      // "/" route — the app landing moved to /app).
      const clean = base === 'index' ? '/' : `/${base}`
      if (!FORCE_DYNAMIC.has(clean)) exclude.add(clean)
    }
  }
}

// Cloudflare Pages allows 100 include and exclude rules combined, or the deploy fails.
const routes = { version: 1, include: ['/*'], exclude: [...exclude].sort() }
if (routes.include.length + routes.exclude.length > 100) {
  console.error(`[gen-routes] ${routes.include.length + routes.exclude.length} rules: over Cloudflare's 100. Group pages under a folder or a wildcard.`)
  process.exit(1)
}
writeFileSync(join(DIST, ROUTES), JSON.stringify(routes, null, 2) + '\n')

console.log(`[gen-routes] wrote ${ROUTES} with ${routes.exclude.length} exclude rules`)
