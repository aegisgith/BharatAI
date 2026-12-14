// Parses the inline <script> of every page the worker serves.
//
// This exists because of an outage. A `\'` written inside one of the *PageHTML
// template literals is consumed by the template literal itself, so the source
// looks right, tsc is happy, vite builds, and the emitted page contains
// `onclick="f('' + x + '')"` — a SyntaxError that kills the ENTIRE inline script.
// Not one handler: the whole app. Sign-in, tabs, everything, on every page that
// block serves. Nothing in the build caught it and nothing could, because the
// broken string is only assembled when the page is rendered.
//
// So the check renders the pages the way a browser gets them and parses what
// comes back. It needs no database: these routes return HTML before touching D1.
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

// /verify/<token> is the badge-desk screen. A bad token still renders the whole
// page and its script, with no database, so it can be parsed here too - and on
// 14 Sep 2026 it was the one page that was not, when a \n inside its template
// literal broke the script in production and took Check in down with it.
// /app/delhi is Delhi 2027's app (6 Dec 2026): Mumbai's page with Delhi's words and a script of its own.
const PAGES = ['/app', '/app/delhi', '/admin', '/verify/check-inline-js-probe']
const worker = (await import('../dist/_worker.js')).default

// Enough of an environment to render HTML. Anything that reaches for D1 or R2
// here is a bug in its own right — these routes must not need them.
const env = new Proxy({}, { get: () => undefined })
const ctx = { waitUntil() {}, passThroughOnException() {} }

let failed = 0

// A value from the URL must never be able to end a <script> block. /verify/:token
// once wrote the raw path segment into its script, so this link ran code on our
// origin as whoever opened it. The probe is that link; the page must render the
// marker as inert text, never as a script tag of its own.
{
  const probe = '/verify/' + encodeURIComponent('</script><script>INJECTED_PROBE()</script>')
  const res = await worker.fetch(new Request('https://bharataiinnovation.com' + probe), env, ctx)
  const html = await res.text()
  if (/<script>INJECTED_PROBE/.test(html)) {
    console.error('[check-inline-js] /verify: a crafted token opens a <script> block of its own (script injection).')
    failed++
  } else {
    console.log('[check-inline-js] /verify: a crafted token cannot open a script block')
  }
}

for (const path of PAGES) {
  let html
  try {
    const res = await worker.fetch(new Request('https://bharataiinnovation.com' + path), env, ctx)
    html = await res.text()
    // Hono turns a thrown handler into a plain-text 500, which has no script to
    // parse, and "0 blocks parse" used to count as a pass.
    if (res.status >= 400) {
      console.error(`[check-inline-js] ${path} answered ${res.status}, not the page`)
      failed++
      continue
    }
  } catch (e) {
    console.error(`[check-inline-js] ${path} did not render: ${e.message}`)
    failed++
    continue
  }

  const blocks = [...html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)]
  let checked = 0
  for (const [, attrs, body] of blocks) {
    // JSON-LD and friends are data, not script.
    if (/type\s*=\s*["'](?!text\/javascript|module)/i.test(attrs)) continue
    if (!body.trim()) continue
    try {
      new vm.Script(body)
      checked++
    } catch (e) {
      const line = Number((/(\d+)/.exec(e.stack?.split('\n')[0] ?? '') || [])[1])
      const near = body.split('\n')[(line || 1) - 1] ?? ''
      console.error(`[check-inline-js] ${path}: ${e.message}`)
      console.error(`   near: ${near.trim().slice(0, 140)}`)
      failed++
    }
  }
  // /app and /admin keep their code in a file of their own (GET /app.js since 27
  // Oct 2026, /admin.js since 28 Oct; mainPageScript and adminPageScript in
  // src/index.tsx). Still a template literal, with the same ways to die, so the
  // file the page names is fetched and parsed whole, like an inline block.
  const files = []
  for (const [, src] of html.matchAll(/<script src="(\/(?:app|admin)\.js\?v=[0-9a-f]+)"><\/script>/g)) {
    const res = await worker.fetch(new Request('https://bharataiinnovation.com' + src), env, ctx)
    const body = await res.text()
    const type = res.headers.get('content-type') || ''
    if (res.status !== 200 || !/javascript/.test(type)) {
      console.error(`[check-inline-js] ${path}: ${src} answered ${res.status} ${type}, not the script`)
      failed++
      continue
    }
    try {
      new vm.Script(body)
      files.push(`${src.split('?')[0]} (${Math.round(body.length / 1024)} KB)`)
    } catch (e) {
      const line = Number((/(\d+)/.exec(e.stack?.split('\n')[0] ?? '') || [])[1])
      console.error(`[check-inline-js] ${path}: ${src.split('?')[0]}: ${e.message}`)
      console.error(`   near: ${(body.split('\n')[(line || 1) - 1] ?? '').trim().slice(0, 140)}`)
      failed++
    }
  }
  if (checked === 0 && files.length === 0) {
    console.error(`[check-inline-js] ${path}: rendered no script at all, so nothing was checked`)
    failed++
    continue
  }
  if (!failed) console.log(`[check-inline-js] ${path}: ${checked} inline block(s)${files.length ? ' and ' + files.join(', ') : ''} parse`)
}

// The static site. public/*.html is served as-is, never rendered by the worker,
// so the loop above never saw it: on 17 Sep 2026 an edit left a string
// unterminated in the campus pages' inline script, the registration handler
// never attached, and a submit fell through to a GET reload for hours before
// anyone noticed. Same parse, every page.
{
  const { readdirSync } = await import('node:fs')
  let pages = 0, blocksChecked = 0, staticFailed = 0
  for (const file of readdirSync('public').filter(f => f.endsWith('.html'))) {
    const html = readFileSync('public/' + file, 'utf8')
    pages++
    for (const [, attrs, body] of html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)) {
      if (/type\s*=\s*["'](?!text\/javascript|module)/i.test(attrs)) continue
      if (!body.trim()) continue
      try {
        new vm.Script(body)
        blocksChecked++
      } catch (e) {
        console.error(`[check-inline-js] public/${file}: ${e.message}`)
        staticFailed++
      }
    }
  }
  if (!staticFailed) console.log(`[check-inline-js] public/*.html: ${blocksChecked} inline block(s) across ${pages} pages parse`)
  failed += staticFailed
}

// The site's own script files, which the pages and Admin load (/js/admin-delhi-booths.js and
// the like). On 12 Dec 2026 "company's" inside a '...' string left Admin -> Delhi Booths
// blank, live, for three days: nothing above reads these files. Same parse, every file.
{
  const { readdirSync, existsSync } = await import('node:fs')
  let files = 0, filesFailed = 0
  for (const dir of ['public', 'public/js', 'public/static', 'public/delhi-floor']) {
    if (!existsSync(dir)) continue
    for (const file of readdirSync(dir).filter(f => f.endsWith('.js'))) {
      files++
      try {
        new vm.Script(readFileSync(dir + '/' + file, 'utf8'), { filename: dir + '/' + file })
      } catch (e) {
        console.error(`[check-inline-js] ${dir}/${file}: ${e.message}`)
        filesFailed++
      }
    }
  }
  if (!filesFailed) console.log(`[check-inline-js] public script files: ${files} parse`)
  failed += filesFailed
}

if (failed) {
  console.error('[check-inline-js] FAILED — a page would ship with dead JavaScript.')
  process.exit(1)
}
