// The sector pages and what makes the site findable (11 Dec 2026): /sectors and /ai-in-*,
// the links into them (home, /conference, /exhibition, the footers), llms.txt, the sitemap,
// the passes page's structured data and the IndexNow key. Each rule alone, on the files.
//   node scripts/verify/unit-sector-pages.mjs
import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { SECTORS, PARTNER_SLOTS } from '../data/sector-pages.mjs'
import { SECTOR_LINKS } from '../lib/site-menu.mjs'
import { READY_MADE, SECTOR_PAGES, renderSegments, publicSegments, segmentsFrom } from '../lib/segments.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const read = (p) => readFileSync(join(ROOT, p), 'utf8')
let fails = 0, passes = 0
const check = (n, ok, d = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  <- ' + String(d).slice(0, 300))); ok ? passes++ : fails++ }
const SITE = 'https://bharataiinnovation.com'
const lds = (html) => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]))
const graph = (html) => lds(html).flatMap((j) => j['@graph'] || [j])
const text = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ')

// ---- Who may be named --------------------------------------------------------------------
const mumbai = JSON.parse(read('scripts/data/mumbai-2026-speakers.json'))
const norm = (n) => String(n || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/\(ias\)/g, '').replace(/\b(hon.?ble|shri|smt|mr|ms|mrs|dr|prof)\b\.?/g, '').replace(/[^a-z]/g, '')
const ok = new Set([...mumbai.speakers.map((s) => norm(s.name)), ...mumbai.talks.map((t) => norm(t.name)), ...(mumbai.talks_listed_above || []).map(norm)])

// ---- Every sector page -------------------------------------------------------------------
const slugs = [...SECTORS.map((s) => s.slug), 'sectors']
for (const slug of slugs) {
  const file = `public/${slug}.html`
  if (!existsSync(join(ROOT, file))) { check(`${slug}: the page exists`, false); continue }
  const html = read(file)
  const s = SECTORS.find((x) => x.slug === slug)
  const g = graph(html)
  const t = text(html)
  check(`${slug}: one h1, a title, a description, its own canonical`, (html.match(/<h1[\s>]/g) || []).length === 1 && /<title>[^<]{20,80}<\/title>/.test(html) && /<meta name="description" content="[^"]{60,}">/.test(html) && html.includes(`<link rel="canonical" href="${SITE}/${slug}">`))
  check(`${slug}: its link-preview card exists and is under 300 KB`, existsSync(join(ROOT, `public/images/og/${slug}.jpg`)) && readFileSync(join(ROOT, `public/images/og/${slug}.jpg`)).length < 300 * 1024)
  check(`${slug}: structured data parses, with the Delhi event, a breadcrumb and questions`, g.some((n) => n['@type'] === 'Event' && n.startDate === '2027-07-28' && n.location?.name === 'Bharat Mandapam') && g.some((n) => n['@type'] === 'BreadcrumbList') && g.some((n) => n['@type'] === 'FAQPage' && n.mainEntity.length >= 4))
  check(`${slug}: every visible question is in the structured data, word for word`, [...html.matchAll(/<summary>([^<]+?) <i/g)].every((m) => g.find((n) => n['@type'] === 'FAQPage').mainEntity.some((q) => q.name === m[1].replace(/&amp;/g, '&'))))
  check(`${slug}: says when and where`, t.includes('28 and Thursday 29 July 2027') && t.includes('Bharat Mandapam, Pragati Maidan, New Delhi'))
  check(`${slug}: never claims backing, size or an award`, !/largest|number one|\bno\.? ?1\b|5,000|in the room|backed by|supported by|\bawards?\b(?! *<)/i.test(t.replace(/Aegis Graham Bell Awards/g, '')), t.match(/largest|number one|5,000|in the room|backed by|supported by|award/i)?.[0])
  check(`${slug}: no booth count and no price (prices live on /delhi-register)`, !/\b\d+ booths\b/i.test(t) && !/₹/.test(t))
  check(`${slug}: says it is organised by Aegis Knowledge Trust`, t.includes('Aegis Knowledge Trust'))
  if (s) {
    const people = [...html.matchAll(/<ul class="sx-people">([\s\S]*?)<\/ul>/g)].flatMap((m) => [...m[1].matchAll(/<b>([^<]+)<\/b>/g)].map((x) => x[1]))
    const talkers = [...html.matchAll(/<div class="sx-talks[\s\S]*?<\/div>/g)].flatMap((m) => [...m[0].matchAll(/<li><b>([^<]+)<\/b>/g)].map((x) => x[1]))
    const bad = [...people, ...talkers].filter((n) => !ok.has(norm(n.replace(/&amp;/g, '&'))))
    check(`${slug}: names only confirmed Mumbai 2026 speakers (${people.length + talkers.length})`, bad.length === 0, bad.join(', '))
    check(`${slug}: the track Event points to the Delhi event`, g.some((n) => n['@id'] === `${SITE}/${slug}#track` && n.superEvent?.['@id'] === `${SITE}/#event`))
    check(`${slug}: "Propose a session" names a track the speaker form offers`, html.includes(`/conference?track=${encodeURIComponent(s.track)}#speak-form`) && read('public/conference.html').includes(`<option>${s.track.replace(/&/g, '&amp;')}</option>`))
    check(`${slug}: links to every other sector page`, SECTORS.filter((o) => o.slug !== slug).every((o) => html.includes(`href="/${o.slug}"`)))
    check(`${slug}: a white paper link names a paper on /white-papers`, [...html.matchAll(/\/white-papers#(paper-[a-z0-9-]+)/g)].every((m) => read('public/white-papers.html').includes(`id="${m[1]}"`)))
    // 28 Dec 2026, the organiser: no "In short" title and no "Organised by" fact, the Mumbai stage near the
    // end, the sector tabs last, and a way for a company to host a session of the track.
    const at = (x) => html.indexOf(x)
    check(`${slug}: no "In short" heading and no "Organised by" fact at the top`, !/>\s*In short\s*</i.test(html) && !/Organi[sz]ed by/i.test(text(html.slice(at('<main'), at('id="themes"')))))
    check(`${slug}: every theme can be hosted, on the proposal form with sector and theme filled in`, s.themes.every((_, i) => html.includes(`href="/host-a-panel?sector=${slug}&amp;theme=${i + 1}#proposal"`)))
    check(`${slug}: the sector tabs are the last thing before the footer, this page marked`, at('id="all-sectors"') > at('id="sx-qs-h"') && at('id="all-sectors"') > at('id="mumbai"') && !/<section/.test(html.slice(at('id="all-sectors"'), at('</main>'))) && html.slice(at('id="all-sectors"')).includes(`href="/${slug}" aria-current="page"`), [at('id="themes"'), at('id="mumbai"'), at('id="sx-qs-h"'), at('id="all-sectors"')].join(' '))
    if (at('id="mumbai"') > 0) check(`${slug}: the Mumbai stage comes after the themes and how to take part`, at('id="mumbai"') > at('id="themes"') && at('id="mumbai"') > at('id="take-part"'))
    const films = (s.mumbai ? s.mumbai.sessions : []).filter((x) => x.video)
    check(`${slug}: each recording it links (${films.length}) is marked up as a video with its date and length`, films.every((x) => g.some((n) => n['@type'] === 'VideoObject' && n.contentUrl.endsWith('=' + x.video) && /^20\d\d-\d\d-\d\dT/.test(n.uploadDate) && /^PT/.test(n.duration))))
    if (s.partner) check(`${slug}: its Associate Partner slot is one /partner sells`, PARTNER_SLOTS.includes(s.partner) && read('public/llms.txt').includes(s.partner))
  }
}

// ---- The way in: home, /sectors, /conference, /exhibition, footers --------------------------
const home = read('public/index.html')
check('home: the title says AI conference and exhibition in India', /<title>[^<]*AI Conference &amp; Exhibition in India[^<]*<\/title>/.test(home))
check('home: the sector strip links every sector page', SECTORS.every((s) => home.includes(`<li><a href="/${s.slug}">`)) && home.includes('<a href="/sectors">All sector tracks and pavilions'))
check('home: the footer links /sectors', /<h4>Quick Links<\/h4>[\s\S]*?href="\/sectors">AI by sector<\/a>/.test(home))
check('the menu holds every sector page, once and in the order of /sectors', JSON.stringify(SECTOR_LINKS.map((x) => x[1])) === JSON.stringify([...(read('public/sectors.html').match(/<ul class="sx-tiles">([\s\S]*?)<\/ul>/) || ['', ''])[1].matchAll(/<li><a href="(\/[^"]+)"/g)].map((m) => m[1])))
const footed = readdirSync(join(ROOT, 'public')).filter((f) => f.endsWith('.html') && read('public/' + f).includes('<li><a href="/exhibition">Exhibition</a></li>'))
const unlinked = footed.filter((f) => !/<li><a href="\/exhibition">Exhibition<\/a><\/li>\r?\n[ \t]*<li><a href="\/sectors">AI by sector<\/a><\/li>/.test(read('public/' + f)))
check(`every site footer (${footed.length} pages) links "AI by sector" after Exhibition`, footed.length >= 40 && unlinked.length === 0, unlinked.join(', '))
check('/delhi-hi: the strip is in Hindi, its links the English pages', read('public/delhi-hi.html').includes('में एआई</h2>') && read('public/delhi-hi.html').includes('<li><a href="/ai-in-agriculture">कृषि</a></li>'))
const hub = read('public/sectors.html')
check('/sectors: links every sector page', SECTORS.every((s) => hub.includes(`href="/${s.slug}"`)))
const conf = read('public/conference.html')
check('/conference: each Delhi track name links its page', READY_MADE.filter((r) => r.group === 'sector').every((r) => conf.includes(`<a class="cv-tn" href="${SECTOR_PAGES[r.id].href}">`)))
check('/conference: a ?track= link picks the track in the speaker form', /params\.get\('track'\)[\s\S]{0,200}sp-track/.test(conf))
const exh = read('public/exhibition.html')
check('/exhibition: every sector card links its page (the static copy)', Object.values(SECTOR_PAGES).every((p) => exh.includes(`<a class="seg-more" href="${p.href}">`)))
const live = renderSegments(publicSegments(segmentsFrom(null).segments))
check('/exhibition: the live drawing links them too', Object.values(SECTOR_PAGES).every((p) => live.includes(`href="${p.href}"`)))
check('every sector segment has a page, and every page a segment', READY_MADE.filter((r) => r.id !== 'startup-pavilion' && r.id !== 'global-pavilion').every((r) => SECTOR_PAGES[r.id]) && Object.keys(SECTOR_PAGES).every((id) => READY_MADE.some((r) => r.id === id)))

// ---- What search engines and AI assistants read -------------------------------------------
const llms = read('public/llms.txt')
const heads = [...llms.matchAll(/^## (.+)$/gm)].map((m) => m[1])
check('llms.txt: Delhi 2027 comes first', heads[0] === 'Delhi 2027: event facts' && llms.indexOf('28–29 July 2027') < llms.indexOf('20–21 November 2026'))
check('llms.txt: every sector page, with its summary', SECTORS.every((s) => llms.includes(`- [${s.name}](${SITE}/${s.slug}): Bharat AI Innovation Delhi 2027`)))
check('llms.txt: Mumbai is a past edition, its speakers labelled as its programme', heads.includes('Mumbai 2026, the last edition') && !/^## Confirmed speakers(?!, Delhi 2027)/m.test(llms) && /## Speakers on the programme of Bharat AI Innovation 2026 \(20–21 November 2026/.test(llms))
check('llms.txt: no MeitY or IndiaAI promise for Delhi', !/representatives from MeitY/i.test(llms) && !/\(MeitY, Maharashtra MITRA/.test(llms))
check('llms.txt: says it is not a government event', llms.includes('It is not a government event'))
const map = read('public/sitemap.xml')
check('sitemap and llms.txt: the page for companies that want to host a session', map.includes(`<loc>${SITE}/host-a-panel</loc>`) && llms.includes(`(${SITE}/host-a-panel)`) && /Can my company host a panel or a round table\?/.test(llms))
check('sitemap: every sector page, /sectors, /delhi-hi and /delhi-visa', slugs.every((s) => map.includes(`<loc>${SITE}/${s}</loc>`)) && map.includes(`<loc>${SITE}/delhi-hi</loc>`) && map.includes(`<loc>${SITE}/delhi-visa</loc>`))
check('sitemap: no address twice', (() => { const l = [...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]); return l.length === new Set(l).size })())
check('sitemap: every lastmod is a real date, none in the future', [...map.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].every((m) => /^\d{4}-\d{2}-\d{2}$/.test(m[1]) && m[1] <= '2027-01-01'))
const robots = read('public/robots.txt')
check('robots.txt: the main group blocks no public page, and names the sitemap', !/^Disallow: \/\s*$/m.test(robots.split('# SEO-tool crawlers')[0]) && robots.includes('Sitemap: https://bharataiinnovation.com/sitemap.xml'))
const key = readdirSync(join(ROOT, 'public')).filter((f) => /^[0-9a-f]{32}\.txt$/.test(f))
check('IndexNow: one key file, holding its own name', key.length === 1 && read('public/' + key[0]).trim() + '.txt' === key[0])

// ---- The passes page's event data matches the printed prices ------------------------------
const reg = read('public/delhi-register.html')
const ev = graph(reg).find((n) => n['@type'] === 'Event')
check('/delhi-register: the event has the four passes', ev && ev.offers.length === 4 && ev.offers.every((o) => o.priceCurrency === 'INR' && o.priceSpecification.valueAddedTaxIncluded === false))
check('/delhi-register: each structured price is the price printed on the page', ev && ev.offers.every((o) => reg.includes('₹' + Number(o.price).toLocaleString('en-IN') + ' + GST')))

console.log(`\n${passes} passed, ${fails} failed`)
if (fails) process.exit(1)
