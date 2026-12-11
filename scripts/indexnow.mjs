// Tell Bing (and through it Yahoo, DuckDuckGo and ChatGPT search), Yandex, Seznam and Naver
// that pages changed, with IndexNow (https://www.indexnow.org). One call reaches them all.
// Google does not take IndexNow: it reads the sitemap (Search Console) on its own schedule.
//
//   node scripts/indexnow.mjs                  every page in public/sitemap.xml
//   node scripts/indexnow.mjs /sectors /ai-in-healthcare     just these
//   node scripts/indexnow.mjs --dry            print what would be sent
//
// Run it AFTER the pages are live (push, wait for the deploy, check one page): the engines
// fetch each URL soon after. The key is the file public/<key>.txt, served at the site root;
// IndexNow checks the file before it accepts a list. A 200 or 202 answer means accepted.
// 11 Dec 2026, for the organiser's ask to be found by every search engine and AI assistant.
import { readFileSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const HOST = 'bharataiinnovation.com'
const SITE = 'https://' + HOST
const keyFile = readdirSync(join(ROOT, 'public')).find((f) => /^[0-9a-f]{32}\.txt$/.test(f))
if (!keyFile) { console.error('indexnow: no public/<32 hex>.txt key file'); process.exit(1) }
const key = readFileSync(join(ROOT, 'public', keyFile), 'utf8').trim()
if (key + '.txt' !== keyFile) { console.error('indexnow: the key file must hold its own name'); process.exit(1) }

const args = process.argv.slice(2)
const dry = args.includes('--dry')
const paths = args.filter((a) => a.startsWith('/'))
const urls = paths.length
  ? paths.map((p) => SITE + p)
  : [...readFileSync(join(ROOT, 'public/sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
const body = { host: HOST, key, keyLocation: `${SITE}/${keyFile}`, urlList: [...new Set(urls)].slice(0, 10000) }

if (dry) { console.log(JSON.stringify(body, null, 2)); process.exit(0) }
const live = await fetch(body.keyLocation, { signal: AbortSignal.timeout(20000) }).then((r) => r.ok && r.text()).catch(() => '')
if (String(live).trim() !== key) { console.error(`indexnow: ${body.keyLocation} does not answer with the key yet; deploy first`); process.exit(1) }
const r = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify(body), signal: AbortSignal.timeout(30000),
})
console.log(`indexnow: ${body.urlList.length} URLs sent, answer ${r.status} ${r.statusText}${r.status === 200 || r.status === 202 ? ' (accepted)' : ': ' + (await r.text()).slice(0, 300)}`)
if (r.status !== 200 && r.status !== 202) process.exit(1)
