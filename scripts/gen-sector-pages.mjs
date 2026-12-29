// The sector pages (11 Dec 2026): /sectors and one page a sector of Delhi 2027, written from
// scripts/data/sector-pages.mjs. Also writes the sector lines of public/llms.txt and
// public/sitemap.xml, between <!-- sectors:start --> and <!-- sectors:end -->.
//
//   node scripts/gen-sector-pages.mjs           write the pages, llms.txt and the sitemap
//   node scripts/gen-sector-pages.mjs --check   write nothing; leave with 1 if anything is out of date
//
// Before writing, it refuses:
//   - a Mumbai 2026 speaker who is not in scripts/data/mumbai-2026-speakers.json (seen in the
//     event photos or confirmed by the organiser);
//   - a link to a page or an anchor that does not exist;
//   - a title over 80 characters or a description over 200;
//   - words the site does not use (the handbook): "largest", "No. 1", "5,000", "in the room",
//     "backed by", "supported by", "award", a booth count.
// The link-preview cards are drawn by scripts/gen-og-cards.mjs (it reads the same data).
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { SECTORS, EVENT, PARTNER_SLOTS } from './data/sector-pages.mjs'
import { SECTOR_ART } from './data/sector-art.mjs'
import { READY_MADE, SECTOR_PAGES } from './lib/segments.mjs'
import { withSiteMenu } from './lib/site-menu.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const PUB = (p) => join(ROOT, 'public', p)
const CHECK = process.argv.includes('--check')
const SITE = 'https://bharataiinnovation.com'
// The day these pages last changed in substance: the sitemap's lastmod and the pages'
// dateModified. Move it when the words change.
export const UPDATED = '2026-12-28'
const CSS_V = '20261228'
const PANEL_JS_V = '20261229'
const problems = []

const esc = (v) => String(v == null ? '' : v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
const url = (slug) => SITE + '/' + slug

// ---- Who may be named as a Mumbai 2026 speaker -------------------------------------------
const mumbai = JSON.parse(readFileSync(join(ROOT, 'scripts/data/mumbai-2026-speakers.json'), 'utf8'))
const norm = (n) => String(n || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
  .replace(/\(ias\)/g, '').replace(/\b(hon.?ble|shri|smt|mr|ms|mrs|dr|prof)\b\.?/g, '').replace(/[^a-z]/g, '')
const confirmed = new Set([
  ...mumbai.speakers.map((s) => norm(s.name)),
  ...mumbai.talks.map((t) => norm(t.name)),
  ...(mumbai.talks_listed_above || []).map(norm),
])
const notSeen = new Set([...(mumbai.not_seen || []), ...(mumbai.talks_not_seen || []).map((t) => t.name || t)].map(norm))
function mayName(name, where) {
  const n = norm(name)
  if (notSeen.has(n)) problems.push(`${where}: ${name} is on the not-seen list of mumbai-2026-speakers.json; never named as a Mumbai speaker`)
  else if (!confirmed.has(n)) problems.push(`${where}: ${name} is not a confirmed Mumbai 2026 speaker (scripts/data/mumbai-2026-speakers.json)`)
}

// ---- The order of the tracks: the app's segment order; a page within a track (sub: insurance,
// cybersecurity, sovereign AI, robotics) after its track's own page -------------------------
const segOrder = READY_MADE.map((s) => s.id)
const ordered = [...SECTORS].sort((a, b) => {
  const ia = segOrder.indexOf(a.segment), ib = segOrder.indexOf(b.segment)
  return ia - ib || (a.sub ? 1 : 0) - (b.sub ? 1 : 0)
})
// How many sector tracks and pavilions: Admin -> Segments' ready-made list (12 Dec 2026: 17 and 4).
const NS = READY_MADE.filter((r) => r.group === 'sector').length, NP = READY_MADE.filter((r) => r.group === 'pavilion').length
const WORD = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen', 'Twenty', 'Twenty-one', 'Twenty-two', 'Twenty-three', 'Twenty-four', 'Twenty-five', 'Twenty-six', 'Twenty-seven', 'Twenty-eight', 'Twenty-nine', 'Thirty']
const SECTOR_NAMES = (() => { const n = READY_MADE.filter((r) => r.group === 'sector').map((r) => r.name); return n.slice(0, -1).join('; ') + '; and ' + n[n.length - 1] })()
const lineOf = (s) => s.line || (READY_MADE.find((r) => r.id === s.segment) || {}).line || ''

// Every sector page is the link from its segment card on /exhibition (scripts/lib/segments.mjs).
for (const s of SECTORS) {
  if (!READY_MADE.some((r) => r.id === s.segment)) problems.push(`${s.slug}: segment ${s.segment} is not in scripts/lib/segments.mjs`)
  if (!s.sub && (SECTOR_PAGES[s.segment] || {}).href !== '/' + s.slug) problems.push(`scripts/lib/segments.mjs SECTOR_PAGES['${s.segment}'].href should be '/${s.slug}'`)
  if (s.partner && !PARTNER_SLOTS.includes(s.partner)) problems.push(`${s.slug}: unknown partner slot ${s.partner}`)
}

// ---- Shared pieces ------------------------------------------------------------------------
const ORG = {
  '@type': 'Organization', '@id': SITE + '/#organization', name: 'Bharat AI Innovation', alternateName: ['भारत एआई इनोवेशन', 'Bharat AI Innovation Conference & Exhibition'], url: SITE,
  logo: SITE + '/images/Bharat%20AI%20Innovation%20Logo.png', email: 'register@bharataiinnovation.com', telephone: '+91-89765-80367',
  parentOrganization: { '@type': 'Organization', name: 'Aegis Knowledge Trust' },
  sameAs: ['https://www.linkedin.com/showcase/bharat-ai-innovation', 'https://www.facebook.com/BharatAIInnovation/', 'https://www.instagram.com/BharatAIInnovation.ai/', 'https://www.youtube.com/@Bharat_AI_Innovation'],
}
const PLACE = { '@type': 'Place', name: 'Bharat Mandapam', address: { '@type': 'PostalAddress', streetAddress: 'Pragati Maidan', addressLocality: 'New Delhi', postalCode: '110001', addressRegion: 'Delhi', addressCountry: 'IN' } }
const MAIN_EVENT = {
  '@type': 'Event', '@id': SITE + '/#event', name: EVENT.name, alternateName: ['Bharat AI Innovation 2027', 'भारत एआई इनोवेशन दिल्ली 2027'],
  description: 'The Delhi edition of Bharat AI Innovation, an international AI conference and exhibition: keynotes, panel discussions, Innovation Talks and Showcase, AI workshops, hackathons, closed-door roundtables, an exhibition organised by sector, and B2B networking at Bharat Mandapam, New Delhi.',
  startDate: EVENT.start, endDate: EVENT.end, eventStatus: 'https://schema.org/EventScheduled', eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
  inLanguage: 'en-IN', image: SITE + '/images/og/delhi.jpg', url: SITE + '/', location: PLACE, organizer: { '@id': SITE + '/#organization' },
  offers: { '@type': 'Offer', availability: 'https://schema.org/InStock', url: SITE + '/delhi-register', validFrom: '2026-11-06' },
}

// The Mumbai recordings, as /white-papers marks them up (upload date, length, picture): one
// record, read from there, so a sector page never says something else about the same video.
const RECORDINGS = new Map()
for (const m of readFileSync(PUB('white-papers.html'), 'utf8').matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
  const walk = (o) => {
    if (Array.isArray(o)) return o.forEach(walk)
    if (!o || typeof o !== 'object') return
    if (o['@type'] === 'VideoObject' && o.embedUrl) RECORDINGS.set(o.embedUrl.split('/').pop(), o)
    Object.values(o).forEach(walk)
  }
  walk(JSON.parse(m[1]))
}
function recordingLD(se, where) {
  const r = RECORDINGS.get(se.video)
  if (!r) { problems.push(`${where}: the recording ${se.video} is not marked up on /white-papers`); return null }
  return { '@type': 'VideoObject', name: `${se.title}: ${se.when.split(' ·')[0].toLowerCase()} recording, Bharat AI Innovation Mumbai 2026`,
    description: `The recording of "${se.title}" at Bharat AI Innovation Mumbai, ${se.when.split('· ').pop()}${se.people.length ? `, with ${se.people.map(([n]) => n).join(', ')}` : ''}.`,
    thumbnailUrl: r.thumbnailUrl, uploadDate: r.uploadDate, duration: r.duration, embedUrl: r.embedUrl, contentUrl: `https://www.youtube.com/watch?v=${se.video}`, inLanguage: 'en-IN' }
}

function jsonLd(graph) {
  // Pretty, and safe inside <script>: no "</" can close the tag early.
  const text = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2).replace(/<\//g, '<\\/')
  return '    <script type="application/ld+json">\n' + text.split('\n').map((l) => '    ' + l).join('\n') + '\n    </script>'
}

async function dims(src) {
  const m = await sharp(PUB(src)).metadata()
  return { w: m.width, h: m.height }
}

function head({ slug, title, description, ogTitle, ogDescription, ogAlt, ld, css = '' }) {
  const u = slug ? url(slug) : SITE + '/'
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}">
    <link rel="canonical" href="${u}">
    <!-- Made by scripts/gen-sector-pages.mjs from scripts/data/sector-pages.mjs. Do not edit by hand. -->
    <!-- Link previews (WhatsApp, LinkedIn, X, Slack): the card is drawn by scripts/gen-og-cards.mjs. -->
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="Bharat AI Innovation">
    <meta property="og:locale" content="en_IN">
    <meta property="og:url" content="${u}">
    <meta property="og:title" content="${esc(ogTitle)}">
    <meta property="og:description" content="${esc(ogDescription)}">
    <meta property="og:image" content="${SITE}/images/og/${slug}.jpg">
    <meta property="og:image:secure_url" content="${SITE}/images/og/${slug}.jpg">
    <meta property="og:image:type" content="image/jpeg">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="${esc(ogAlt)}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${esc(ogTitle)}">
    <meta name="twitter:description" content="${esc(ogDescription)}">
    <meta name="twitter:image" content="${SITE}/images/og/${slug}.jpg">
    <meta name="twitter:image:alt" content="${esc(ogAlt)}">
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">

${ld}

    <link rel="preload" href="/fonts/manrope-latin-300-800.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="preload" href="/fonts/bricolage-grotesque-latin-400-800.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="stylesheet" href="/css/fonts.css?v=2">
    <link rel="stylesheet" href="/css/fa-subset.css?v=2">
    <link rel="stylesheet" href="/css/style.css?v=20261218b">
    <link rel="stylesheet" href="/css/sector-pages.css?v=${CSS_V}">${css}
    <link rel="icon" type="image/png" sizes="64x64" href="/images/favicon-64.png">
</head>
<body>
    <a href="#main-content" class="skip-link">Skip to main content</a>
`
}

const NAV = (from) => `
    <!-- NAVBAR -->
    <nav class="navbar dark-nav nav-over-hero" id="navbar">
        <div class="nav-container">
            <a href="/" class="nav-logo">
                <img width="120" height="50" loading="eager" fetchpriority="high" decoding="async" src="/images/logo-nav.webp?v=20261208" alt="Bharat AI Innovation Logo" style="height:44px;width:auto;border-radius:12px;padding:6px;background:rgba(255,255,255,0.95);box-shadow:0 2px 8px rgba(0,0,0,0.08);">
            </a>
            <div class="nav-menu" id="nav-menu">
                <!-- the menu groups: scripts/lib/site-menu.mjs, put in by withSiteMenu() below -->
                <a href="/delhi-register?from=${from}" class="nav-cta">Get your pass <i class="fas fa-arrow-right"></i></a>
            </div>
            <div class="nav-toggle" id="nav-toggle">
                <span class="bar"></span><span class="bar"></span><span class="bar"></span>
            </div>
        </div>
    </nav>
`

const FOOTER = `
    <!-- FOOTER -->
    <footer class="footer">
        <div class="container">
            <div class="footer-content">
                <div class="footer-section">
                    <div class="footer-logo">
                        <img width="132" height="56" loading="lazy" decoding="async" src="/images/logo-dark.webp" alt="Bharat AI Innovation Logo" style="height:56px;width:auto;">
                    </div>
                    <p class="footer-description">Advancing India's Future Through AI Innovation. Join us in creating a Viksit Bharat by 2047.</p>
                    <div class="social-links">
                        <a href="https://www.linkedin.com/showcase/bharat-ai-innovation" class="social-link" target="_blank" rel="noopener noreferrer" aria-label="Bharat AI Innovation on LinkedIn"><i class="fab fa-linkedin"></i></a>
                        <a href="https://www.facebook.com/BharatAIInnovation/" class="social-link" target="_blank" rel="noopener noreferrer" aria-label="Bharat AI Innovation on Facebook"><i class="fab fa-facebook"></i></a>
                        <a href="https://www.instagram.com/BharatAIInnovation.ai/" class="social-link" target="_blank" rel="noopener noreferrer" aria-label="Bharat AI Innovation on Instagram"><i class="fab fa-instagram"></i></a>
                        <a href="https://www.youtube.com/@Bharat_AI_Innovation" class="social-link" target="_blank" rel="noopener noreferrer" aria-label="Bharat AI Innovation on YouTube"><svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" focusable="false"><path fill="currentColor" d="M23.5 7.2a3 3 0 0 0-2.1-2.1C19.5 4.6 12 4.6 12 4.6s-7.5 0-9.4.5A3 3 0 0 0 .5 7.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-4.8zM9.6 15.1V8.9l6.2 3.1z"/></svg></a>
                    </div>
                </div>
                <div class="footer-section">
                    <h4>Quick Links</h4>
                    <ul class="footer-links">
                        <li><a href="/about">About Us</a></li>
                        <li><a href="/conference">Conference</a></li>
                        <li><a href="/exhibition">Exhibition</a></li>
                        <li><a href="/sectors">AI by sector</a></li>
                        <li><a href="/campus-series">Campus Series</a></li>
                        <li><a href="/past-speakers">Past Speakers</a></li>
                        <li><a href="/white-papers">White Papers</a></li>
                        <li><a href="/delhi-register">Passes &amp; Registration</a></li>
                        <li><a href="/training-workshop">Workshops</a></li>
                        <li><a href="/partner">Partner</a></li>
                        <li><a href="https://bellaward.com/" target="_blank" rel="noopener noreferrer">Aegis Graham Bell Awards</a></li>
                    </ul>
                </div>
                <div class="footer-section">
                    <h4>Event Info</h4>
                    <ul class="footer-links">
                        <li><a href="/conference#schedule">Schedule</a></li>
                        <li><a href="/conference">Programme</a></li>
                        <li><a href="/exhibition">Exhibition Zones</a></li>
                        <li><a href="/delhi-accommodation">Hotels near Bharat Mandapam</a></li>
                        <li><a href="/delhi-visa">Visa letter for Delhi</a></li>
                    </ul>
                </div>
                <div class="footer-section">
                    <h4>Contact Us</h4>
                    <div class="contact-info">
                        <p><i class="fas fa-envelope"></i> register@bharataiinnovation.com</p>
                        <p><i class="fas fa-phone"></i> +91 89765 80367</p>
                        <p><i class="fas fa-map-marker-alt"></i> Delhi edition: Bharat Mandapam, Pragati Maidan, New Delhi</p>
                    </div>
                </div>
            </div>
            <div class="footer-bottom">
                <p>&copy; 2026 Bharat AI Innovation. All rights reserved. | Organized by Aegis Knowledge Trust</p>
                <div class="footer-bottom-links">
                    <a href="/privacy">Privacy Policy</a>
                    <a href="/terms">Terms of Service</a>
                    <a href="/refund">Refund &amp; Cancellation</a>
                    <a href="/shipping">Shipping &amp; Delivery</a>
                    <a href="/code-of-conduct">Code of Conduct</a>
                </div>
            </div>
        </div>
    </footer>

    <script src="/js/main.js?v=20261217a"></script>
    <script src="/js/site-use.js?v=20261224" defer></script>
</body>
</html>
`

const ARROW = ' <i class="fas fa-arrow-right" aria-hidden="true"></i>'
const OUT_ICON = ' <i class="fas fa-arrow-up-right-from-square" aria-hidden="true"></i>'
// "bharataiinnovation.com/x" in an answer becomes a link to /x.
const linkify = (text) => esc(text).replace(/bharataiinnovation\.com(\/[a-z0-9\-#?=]*)/g, '<a href="$1">bharataiinnovation.com$1</a>')

// "Can my company host a session?", asked on every page (28 Dec 2026). No price here: /host-a-panel has it.
const HOST_ANSWER = 'Yes. AI and technology companies can host a leadership panel on stage or a leaders round table behind closed doors: you set the theme and one of your senior leaders moderates. It is a paid partner package. Send a proposal at bharataiinnovation.com/host-a-panel.'
function commonFaq(s) {
  const out = [
    ['When and where is Bharat AI Innovation Delhi 2027?', `On ${EVENT.datesLong}, at ${EVENT.venue}.`],
    ['How do I get a pass?', 'Buy one on the passes page, bharataiinnovation.com/delhi-register, which lists every pass and what it includes.'],
  ]
  if (s && !s.pavilion) out.push([`How do I exhibit in the ${s.floor || s.track + ' zone'}?`, 'Choose a booth size on the 3D floor plan at bharataiinnovation.com/delhi-floor, from a Startup Pod to a Mega Pavilion, and apply. The team reviews every application and replies by email.'])
  if (s) out.push([`Can my company host a panel or a round table ${s.pavilion ? 'here' : 'in this track'}?`, HOST_ANSWER])
  if (s && s.partner) out.push([`Can my company sponsor this track?`, `Yes. The Associate Partner package has one slot for ${s.partner}, with category exclusivity, a keynote, a leadership panel, an Innovation Talk and exhibition space. See bharataiinnovation.com/partner.`])
  out.push(['Is Bharat AI Innovation a government event?', 'No. It is organised by Aegis Knowledge Trust. Government departments are invited to show their AI work, like any other organisation.'])
  return out
}

function faqHTML(items) {
  return items.map(([q, a]) => `                <details>
                    <summary>${esc(q)} <i class="fas fa-chevron-down" aria-hidden="true"></i></summary>
                    <p>${linkify(a)}</p>
                </details>`).join('\n')
}
const faqLD = (items) => ({ '@type': 'FAQPage', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) })

function heroImg(p, d, eager = true) {
  const srcset = p.small ? ` srcset="/${p.small} 720w, /${p.src} ${d.w}w" sizes="(min-width: 900px) 62vw, 100vw"` : ''
  return `<img src="/${p.small || p.src}"${srcset} width="${d.w}" height="${d.h}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async" alt="${esc(p.alt)}">`
}

// ---- Photos -------------------------------------------------------------------------------
// The alt text of every Mumbai photo is written once, in scripts/data/gallery.json.
const GALLERY = new Map()
for (const p of JSON.parse(readFileSync(join(ROOT, 'scripts/data/gallery.json'), 'utf8')).mumbai2026) {
  if (p.slug) GALLERY.set(p.slug, { base: 'img/gallery/mumbai-2026/' + p.slug, alt: p.alt })
  if (p.site) GALLERY.set(p.site, { base: 'img/mumbai-2026/' + p.site, alt: p.alt })
}
async function pic(name, { sizes, pos = '', cls = '' }) {
  const g = GALLERY.get(name)
  if (!g) { problems.push(`photo ${name} is not in scripts/data/gallery.json`); return '' }
  const d = await dims(g.base + '.webp')
  return `<img src="/${g.base}-720.webp" srcset="/${g.base}-720.webp 720w, /${g.base}.webp ${d.w}w" sizes="${sizes}" width="${d.w}" height="${d.h}" loading="lazy" decoding="async"${cls ? ` class="${cls}"` : ''}${pos ? ` style="object-position:${pos}"` : ''} alt="${esc(g.alt)}">`
}
// Beside "Where AI is at work": the photo of the sector's own Mumbai session where there is one,
// else the exhibition floor. [photo, where to centre the crop].
const WORK_PHOTO = {
  'ai-in-healthcare': ['praimaan-launch', '62% 50%'], 'ai-in-banking': ['talk-powered-by-idfc', '45% 50%'], 'ai-in-insurance': ['guests-visit-booth', '50% 50%'],
  'ai-in-agriculture': ['networking', '50% 50%'], 'ai-in-manufacturing': ['booth-jade-global', '50% 50%'], 'ai-in-education': ['talk-bharat-ai-screen', '48% 50%'],
  'ai-in-governance': ['panel-governance-speaker', '40% 50%'], 'ai-for-social-good': ['networking', '50% 50%'], 'ai-in-telecom': ['booth-yarnit', '45% 50%'],
  'ai-in-media': ['fireside-ai-filmmaking', '50% 50%'], 'ai-in-retail': ['booth-yarnit', '45% 50%'], 'ai-in-energy': ['expo-busy-aisle', '40% 50%'],
  'ai-in-transport-and-logistics': ['guests-expo-tour', '38% 50%'], 'ai-in-defence': ['expo-branded-aisle', '45% 50%'], 'ai-in-smart-cities': ['startup-pavilion-booths', '45% 50%'],
  'ai-in-science-and-space': ['booth-robot-crowd', '42% 50%'], 'ai-infrastructure-and-cloud': ['booth-xjoins', '50% 50%'], 'ai-in-gccs': ['guests-booth-tour', '45% 50%'],
  'ai-in-cybersecurity': ['expo-branded-aisle', '45% 50%'], 'sovereign-ai': ['talk-sovereign-ai', '52% 50%'], 'ai-in-robotics': ['booth-robot', '50% 50%'], 'generative-ai': ['booth-xjoins', '50% 50%'],
}
const HALL_PHOTOS = [['hall-full-house', '50% 60%'], ['hall-every-seat', '50% 55%'], ['hall-full-rows', '50% 60%'], ['full-hall', '50% 60%'], ['hall-full-side', '50% 55%'], ['opening-front-row', '50% 55%'], ['hall-listening', '50% 60%']]
// The three panels that companies hosted at Mumbai 2026 (the organiser, 3 Dec 2026).
const HOSTED = [
  ['panel-beyond-pilots', 'Jade Global'],
  ['panel-exeni-five', 'EXENI'],
  ['panel-learning-outcomes', 'Assessfy'],
]
const HOST_LOGOS = [
  ['powered-jade-global.webp', 'Jade Global', 214, 80], ['powered-exeni.webp', 'EXENI', 292, 128], ['powered-assessfy.webp', 'Assessfy', 220, 80],
]
// A photo for a Mumbai session that has no recording, by the first words of its title.
const SESSION_PHOTO = [['Transforming Indian Agriculture', 'panel-agriculture'], ['The launch of PrAImaan', 'praimaan-launch'], ['AI-Driven Growth Engines', 'panel-growth-engines'], ['Adi Vaani', 'talk-sovereign-ai'], ['Keynote: IDFC FIRST Bank', 'talk-powered-by-idfc']]

// ---- The line (scripts/data/sector-art.mjs) -----------------------------------------------
function heroLine(slug) {
  const a = SECTOR_ART[slug]
  return `<svg class="sx-line" viewBox="0 0 1440 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><path class="sx-line-a" pathLength="1" d="${a.line}"/>${a.sign ? `<path class="sx-line-b" pathLength="1" d="${a.sign}"/>` : ''}</svg>`
}
const signSvg = (slug) => { const a = SECTOR_ART[slug]; return `<svg class="sx-sign" viewBox="470 0 500 196" aria-hidden="true" focusable="false"><path d="${a.line}"/>${a.sign ? `<path d="${a.sign}"/>` : ''}</svg>` }
for (const s of SECTORS) if (!SECTOR_ART[s.slug]) problems.push(`scripts/data/sector-art.mjs: no line for ${s.slug}`)

// The h1 is as large as its longest word allows, in the 590px column of a 1440px screen and in
// the 358px of a phone: a page's own size, so "AI in Healthcare" fills the screen and
// "AI in Media & Entertainment" does not break.
function titleSize(name) {
  const longest = Math.max(...name.split(/\s+/).map((w) => w.length))
  const wide = Math.round(Math.min(name.length > 32 ? 72 : name.length > 22 ? 84 : 104, 590 / (0.55 * longest)))
  const phone = Math.round(Math.min(name.length > 22 ? 46 : 58, 352 / (0.55 * longest)))
  return `--t:${wide};--tp:${phone}`
}

// "E-commerce" stays on one line.
const nm = (name) => esc(name).replace('E-commerce', '<i class="sx-nb">E-commerce</i>')

function sectorTabs(current) {
  const items = ordered.map((s) => `<li><a href="/${s.slug}"${s.slug === current ? ' aria-current="page"' : ''}><span>${nm(s.name)}</span></a></li>`).join('\n                    ')
  return `
    <!-- ===== EVERY SECTOR ===== -->
    <section class="sx-tabs sx-sec" id="all-sectors" aria-labelledby="sx-tabs-h">
        <div class="container">
            <div class="sx-head">
                <h2 class="section-title" id="sx-tabs-h">Every sector at Delhi 2027</h2>
                <p><a class="sx-go" href="/sectors">All sectors on one page${ARROW}</a></p>
            </div>
            <nav aria-label="AI by sector">
                <ul class="sx-tablist">
                    ${items}
                </ul>
            </nav>
        </div>
    </section>
`
}

// The band that offers a company its own session. No price here: /host-a-panel has it.
async function hostBand({ slug, heading, photo, host }) {
  const q = slug ? '?sector=' + slug : ''
  return `
    <!-- ===== HOST A SESSION ===== -->
    <section class="sx-host" aria-labelledby="sx-host-h">
        <figure class="sx-host-photo">
            ${await pic(photo, { sizes: '(min-width: 900px) 78vw, 100vw' })}
            <figcaption>${esc(host)} hosted this panel at Mumbai 2026.</figcaption>
        </figure>
        <div class="sx-host-copy">
            <h2 class="sx-host-h" id="sx-host-h">${heading}</h2>
            <p class="sx-host-p">For AI and technology companies that want to lead the discussion in their market. You set the theme, one of your senior leaders moderates, and you bring the people you want to talk to.</p>
            <dl class="sx-formats">
                <div><dt>Leadership panel, on stage</dt><dd>A panel presented by your company, in front of the conference audience.</dd></div>
                <div><dt>Round table, behind closed doors</dt><dd>A co-branded discussion by invitation, with leaders from business and government at one table.</dd></div>
            </dl>
            <p class="sx-host-btns"><a class="sx-btn-w" href="/host-a-panel${q}#proposal">Send a hosting proposal${ARROW}</a> <a class="sx-host-more" href="/host-a-panel${q}">What hosting includes</a></p>
            <p class="sx-host-note">Hosting is a paid partner package. Speaking is free: <a href="/conference#speak">apply to speak</a>.</p>
        </div>
    </section>
`
}

// ---- A sector page ----------------------------------------------------------------------
async function sectorPage(s) {
  const where = `scripts/data/sector-pages.mjs ${s.slug}`
  const at = ordered.indexOf(s)
  const d = await dims(s.photo.src)
  const sessions = s.mumbai ? s.mumbai.sessions : []
  for (const se of sessions) for (const [n] of se.people) mayName(n, where)
  for (const [n] of (s.mumbai ? s.mumbai.talks : [])) mayName(n, where)
  const faq = [...s.faq, ...commonFaq(s)]
  const u = url(s.slug)

  const subEvent = {
    '@type': 'Event', '@id': u + '#track', name: `${s.name} at ${EVENT.name}`,
    description: s.answer, startDate: EVENT.start, endDate: EVENT.end,
    eventStatus: 'https://schema.org/EventScheduled', eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    inLanguage: 'en-IN', url: u, image: [SITE + '/images/og/' + s.slug + '.jpg', SITE + '/' + s.photo.src],
    location: PLACE, organizer: { '@id': SITE + '/#organization' }, superEvent: { '@id': SITE + '/#event' },
    about: { '@type': 'Thing', name: s.name }, keywords: s.keywords.join(', '),
    offers: { '@type': 'Offer', availability: 'https://schema.org/InStock', url: SITE + '/delhi-register', validFrom: '2026-11-06' },
  }
  const ld = jsonLd([
    { '@type': 'WebPage', '@id': u + '#page', url: u, name: s.title, description: s.description, inLanguage: 'en-IN',
      isPartOf: { '@type': 'WebSite', '@id': SITE + '/#website', name: 'Bharat AI Innovation', url: SITE + '/' },
      about: { '@id': u + '#track' }, primaryImageOfPage: { '@type': 'ImageObject', url: SITE + '/' + s.photo.src },
      breadcrumb: { '@id': u + '#breadcrumb' }, publisher: { '@id': SITE + '/#organization' }, dateModified: UPDATED },
    { '@type': 'BreadcrumbList', '@id': u + '#breadcrumb', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE + '/' },
      { '@type': 'ListItem', position: 2, name: 'AI by sector', item: SITE + '/sectors' },
      { '@type': 'ListItem', position: 3, name: s.name, item: u },
    ] },
    ...sessions.filter((se) => se.video).map((se) => recordingLD(se, where)).filter(Boolean),
    subEvent, MAIN_EVENT, ORG, faqLD(faq),
  ])

  const trackQ = encodeURIComponent(s.track)
  const shortName = s.short.toLowerCase() === 'generative ai' ? 'generative AI' : s.short
  const work = s.work.map(([t, x]) => `                <li><h3>${esc(t)}</h3><p>${esc(x)}</p></li>`).join('\n')
  const themes = s.themes.map((t, i) => `                <li><p>${esc(t.replace(/\.$/, ''))}</p><a href="/host-a-panel?sector=${s.slug}&amp;theme=${i + 1}#proposal">Host this session<span class="sr-only">: ${esc(t.replace(/\.$/, ''))}</span>${ARROW}</a></li>`).join('\n')

  // ---- From the Mumbai stage, near the end of the page (the organiser, 28 Dec 2026) ----
  let mumbaiHTML = ''
  if (s.mumbai && (sessions.length || s.mumbai.talks.length)) {
    const rows = []
    for (const se of sessions) {
      const people = se.people.map(([n, r]) => `<li><b>${esc(n)}</b><span>${esc(r)}</span></li>`).join('')
      const findings = se.findings ? `\n                        <h4>What the panel found</h4>\n                        <ul class="sx-found">${se.findings.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>` : ''
      const links = []
      if (se.video) links.push(`<a class="sx-link" href="https://www.youtube.com/watch?v=${se.video}" target="_blank" rel="noopener noreferrer">Watch the panel${OUT_ICON}</a>`)
      if (se.paper) links.push(`<a class="sx-link" href="/white-papers#paper-${se.paper}">Read the free white paper${ARROW}</a>`)
      const shot = SESSION_PHOTO.find(([t]) => se.title.startsWith(t))
      const cover = se.paper && existsSync(PUB(`images/white-papers/${se.paper}-video.webp`)) ? se.paper : ''
      let media = ''
      if (se.video && cover) {
        const v = await dims(`images/white-papers/${cover}-video.webp`)
        media = `<a class="sx-play" href="https://www.youtube.com/watch?v=${se.video}" target="_blank" rel="noopener noreferrer" aria-label="Watch the recording: ${esc(se.title)}"><img src="/images/white-papers/${cover}-video-480.webp" srcset="/images/white-papers/${cover}-video-480.webp 480w, /images/white-papers/${cover}-video.webp ${v.w}w" sizes="(min-width: 900px) 460px, 100vw" width="${v.w}" height="${v.h}" loading="lazy" decoding="async" alt=""><span class="sx-play-dot" aria-hidden="true"><i class="fas fa-play"></i></span></a>`
      } else if (shot) media = `<div class="sx-still">${await pic(shot[1], { sizes: '(min-width: 900px) 460px, 100vw' })}</div>`
      rows.push(`                <article class="sx-session${media ? '' : ' sx-session-text'}">
                    ${media}<div class="sx-session-body">
                        <p class="sx-when">${esc(se.when)}</p>
                        <h3>${esc(se.title)}</h3>${se.note ? `\n                        <p class="sx-note">${esc(se.note)}</p>` : ''}
                        <ul class="sx-people">${people}</ul>${findings}${links.length ? '\n                        <p class="sx-links">' + links.join('') + '</p>' : ''}
                    </div>
                </article>`)
    }
    const talks = s.mumbai.talks.length ? `
            <div class="sx-talks">
                <h3>Innovation Talks</h3>
                <ul>
${s.mumbai.talks.map(([n, org, topic]) => `                    <li><b>${esc(n)}</b>, ${esc(org)}: ${esc(topic)}</li>`).join('\n')}
                </ul>
            </div>` : ''
    const extra = s.mumbai.extra ? `<a class="sx-link" href="${s.mumbai.extra.href}">${esc(s.mumbai.extra.label)}${ARROW}</a>` : ''
    mumbaiHTML = `
    <!-- ===== FROM MUMBAI 2026 ===== -->
    <section class="sx-mumbai sx-sec" id="mumbai" aria-labelledby="sx-mumbai-h">
        <div class="container">
            <div class="sx-head">
                <h2 class="section-title" id="sx-mumbai-h">From the Mumbai 2026 stage</h2>
                <p>${esc(s.mumbai.intro)} Bharat AI Innovation Mumbai was held on 20–21 November 2026 at World Trade Center Mumbai.</p>
            </div>${rows.length ? `\n            <div class="sx-sessions">\n${rows.join('\n')}\n            </div>` : ''}${talks}
            <p class="sx-links sx-links-end">${extra}<a class="sx-link" href="/past-speakers">All our past speakers${ARROW}</a></p>
        </div>
    </section>
`
  }

  const who = s.who.map(([k, v]) => `                <li><b>${esc(k)}</b><span>${esc(v)}</span></li>`).join('\n')
  const take = [
    ['Attend', 'Passes for both days: the conference, the exhibition and the networking app.', `/delhi-register?from=${s.slug}`, 'See the passes'],
    ['Exhibit', `Show your product in the ${s.pavilion ? 'Generative AI & Agents pavilion' : s.floor || s.track + ' zone'}. Booths run from a Startup Pod to a Mega Pavilion.`, `/delhi-floor?from=${s.slug}`, 'See the booth sizes on the 3D floor'],
    ['Speak', `Propose a talk, a panel or a case study for the ${s.pavilion ? 'programme' : s.track + ' track'}. The team reads every proposal.`, `/conference?track=${trackQ}#speak-form`, 'Propose a talk'],
    ['Host a session', 'Lead a panel on stage or a round table behind closed doors, on a theme your company chooses. A paid partner package.', `/host-a-panel?sector=${s.slug}`, 'How hosting works'],
    s.govt
      ? ['Showcase government AI', 'Ministries, states and PSUs: an Innovation Talk, a demonstration, a launch or a place in the Government Pavilion.', '/government', 'For government']
      : s.partner
        ? ['Sponsor', `The Associate Partner package has one ${s.partner} slot, with category exclusivity, a keynote and a leadership panel.`, '/partner#delhi', 'Partnership packages']
        : ['Sponsor', 'Brand the track, the networking lounge or the evening. Every package is on the Partner page.', '/partner#delhi', 'Partnership packages'],
    ['Buying AI?', 'Senior buyers can apply to be a Hosted Buyer: a complimentary VIP Pass and meetings set up with exhibitors.', '/hosted-buyers', 'Hosted Buyer Programme'],
  ].map(([h, p, href, label]) => `                <li><h3>${esc(h)}</h3><p>${esc(p)}</p><a href="${href}">${esc(label)}${ARROW}</a></li>`).join('\n')

  const hosted = HOSTED.filter(([p]) => !s.photo.src.includes(p + '.'))
  const [hostPhoto, hostName] = s.slug === 'ai-in-education' ? ['panel-beyond-pilots', 'Jade Global'] : hosted[at % hosted.length]
  const [workPhoto, workPos] = WORK_PHOTO[s.slug]
  const [hallPhoto, hallPos] = HALL_PHOTOS[at % HALL_PHOTOS.length]

  const html = head({
    slug: s.slug, title: s.title, description: s.description,
    ogTitle: `${s.name} · ${EVENT.name}`, ogDescription: s.description,
    ogAlt: `${s.name} at ${EVENT.name}, ${EVENT.dates}, ${EVENT.venueShort}`, ld,
  }) + NAV(s.slug) + `
    <!-- ===== HERO ===== -->
    <header class="sx-hero" id="main-content">
        <div class="sx-top">
            <div class="sx-copy">
                <nav class="sx-crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">/</span> <a href="/sectors">AI by sector</a></nav>
                <h1 class="sx-title" style="${titleSize(s.name)}">${nm(s.name)}</h1>
                <p class="sx-desc">${esc(s.lead)}</p>
                <div class="sx-actions">
                    <a href="/delhi-register?from=${s.slug}" class="btn btn-primary btn-lg">Get your pass${ARROW}</a>
                    <a href="/delhi-floor?from=${s.slug}" class="btn btn-ghost btn-lg">Exhibit in this ${s.pavilion ? 'pavilion' : 'sector'}</a>
                </div>
            </div>
            <div class="sx-shot">
                ${heroImg(s.photo, d)}
            </div>
        </div>
        ${heroLine(s.slug)}
        <div class="sx-foot">
            <dl class="sx-facts">
                <div><dt>When</dt><dd>${EVENT.datesLong}</dd></div>
                <div><dt>Where</dt><dd>${EVENT.venue}</dd></div>
                <div><dt>${s.pavilion ? 'On the floor' : 'Track'}</dt><dd>${s.pavilion ? 'Generative AI &amp; Agents pavilion' : esc(s.track)}</dd></div>
            </dl>
            <p class="sx-credit">Photo: ${esc(s.photo.caption.charAt(0).toLowerCase() + s.photo.caption.slice(1))}</p>
        </div>
    </header>

    <main>
    <!-- ===== THE ANSWER ===== -->
    <section class="sx-say sx-sec" aria-label="${esc(s.name)} at ${EVENT.name}">
        <div class="container">
            <p class="sx-answer">${esc(s.answer)}</p>
        </div>
    </section>

    <!-- ===== WHERE AI IS AT WORK ===== -->
    <section class="sx-work sx-sec" aria-labelledby="sx-work-h">
        <div class="container sx-work-grid">
            <div class="sx-work-side">
                <h2 class="section-title" id="sx-work-h">Where AI is at work in ${esc(shortName)}</h2>
                <p class="sx-lead">What is already happening in India, and what the people in this ${s.pavilion ? 'pavilion' : 'track'} work on.</p>
                <div class="sx-work-photo">${await pic(workPhoto, { sizes: '(min-width: 900px) 600px, 100vw', pos: workPos })}</div>
            </div>
            <ul class="sx-worklist">
${work}
            </ul>
        </div>
    </section>

    <!-- ===== THE TRACK ===== -->
    <section class="sx-themes sx-sec" id="themes" aria-labelledby="sx-themes-h">
        <div class="container">
            <div class="sx-head">
                <h2 class="section-title" id="sx-themes-h">What the ${s.pavilion ? 'programme' : 'track'} will take up</h2>
                <p>Each of these can be a panel, a round table behind closed doors, an Innovation Talk or a live demonstration. Sessions are listed on the <a href="/conference#delhi-tracks">conference page</a> as they are confirmed.</p>
            </div>
            <ol class="sx-list">
${themes}
            </ol>
            <p class="sx-themes-end"><a class="btn btn-primary" href="/conference?track=${trackQ}#speak-form">Propose a session${ARROW}</a><span>Speaking is free. Hosting a session is a paid partner package.</span></p>
        </div>
    </section>
${await hostBand({ slug: s.slug, heading: `Host a session on ${esc(s.name)}`, photo: hostPhoto, host: hostName })}
    <!-- ===== WHO IT IS FOR ===== -->
    <section class="sx-who sx-sec" aria-labelledby="sx-who-h">
        <div class="container">
            <div class="sx-head">
                <h2 class="section-title" id="sx-who-h">Who it is for</h2>
                <p>The people who buy AI, the people who build it, and the public bodies that shape the sector.</p>
            </div>
            <div class="sx-hall">${await pic(hallPhoto, { sizes: '(min-width: 1280px) 1216px, 100vw', pos: hallPos })}</div>
            <ul class="sx-rows">
${who}
            </ul>
        </div>
    </section>

    <!-- ===== TAKE PART ===== -->
    <section class="sx-take sx-sec" id="take-part" aria-labelledby="sx-take-h">
        <div class="container">
            <div class="sx-head">
                <h2 class="section-title" id="sx-take-h">Six ways to take part</h2>
                <p>${EVENT.datesLong}, ${EVENT.venueShort}.</p>
            </div>
            <ul class="sx-take-grid">
${take}
            </ul>
        </div>
    </section>

    <!-- ===== QUESTIONS ===== -->
    <section class="sx-qs sx-sec" aria-labelledby="sx-qs-h">
        <div class="container sx-qs-grid">
            <h2 class="section-title" id="sx-qs-h">Questions</h2>
            <div class="sx-faq">
${faqHTML(faq)}
            </div>
        </div>
    </section>
${mumbaiHTML}${sectorTabs(s.slug)}    </main>
` + FOOTER
  return html
}

// ---- The hub: /sectors --------------------------------------------------------------------
async function hubPage() {
  const slug = 'sectors'
  const u = url(slug)
  const photo = { src: 'img/mumbai-2026/full-hall.webp', small: 'img/mumbai-2026/full-hall-720.webp', alt: 'A full conference hall, seen from the back, listening to a session on the stage' }
  const d = await dims(photo.src)
  const title = `AI Conference by Sector: ${NS} Industry Tracks · Bharat AI Innovation Delhi 2027`
  const description = `AI in healthcare, banking, agriculture, education, manufacturing, governance, cloud infrastructure, GCCs and more: the ${NS} sector tracks of Bharat AI Innovation Delhi 2027, 28–29 July, New Delhi.`
  const faq = [
    ['Which sectors does Bharat AI Innovation Delhi 2027 cover?', `${WORD[NS]} sector tracks: ${SECTOR_NAMES}. The exhibition also has pavilions for Cloud, Compute & Chips, startups and companies from abroad.`],
    ['What does a sector track include?', 'Its own panel discussions and roundtables, Innovation Talks by companies working in the sector, and its own zone on the exhibition floor.'],
    ['Is there an AI conference in India for my industry in 2027?', 'Very likely: Bharat AI Innovation Delhi 2027 has a track for every major part of India’s economy, on 28–29 July 2027 at Bharat Mandapam, New Delhi. Each track has its own page, listed here.'],
    ['Can my company host a session in one of the tracks?', HOST_ANSWER],
    ...commonFaq(null),
  ]
  const items = ordered.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.name, url: url(s.slug) }))
  const ld = jsonLd([
    { '@type': 'CollectionPage', '@id': u + '#page', url: u, name: title, description, inLanguage: 'en-IN',
      isPartOf: { '@type': 'WebSite', '@id': SITE + '/#website', name: 'Bharat AI Innovation', url: SITE + '/' },
      about: { '@id': SITE + '/#event' }, mainEntity: { '@type': 'ItemList', itemListElement: items },
      breadcrumb: { '@id': u + '#breadcrumb' }, publisher: { '@id': SITE + '/#organization' }, dateModified: UPDATED },
    { '@type': 'BreadcrumbList', '@id': u + '#breadcrumb', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE + '/' },
      { '@type': 'ListItem', position: 2, name: 'AI by sector', item: u },
    ] },
    MAIN_EVENT, ORG, faqLD(faq),
  ])
  const tiles = ordered.map((s) => `                <li><a href="/${s.slug}">${signSvg(s.slug)}<b>${nm(s.name)}</b><span>${esc(s.pavilion ? 'LLMs, AI agents, retrieval on private data, evaluation and cost' : lineOf(s))}</span></a></li>`).join('\n')
  const pav = READY_MADE.filter((r) => r.group === 'pavilion' && r.id !== 'generative-ai').map((r) => `                <li><b>${esc(r.name)}</b><span>${esc(r.line)}</span></li>`).join('\n')
  return head({
    slug, title, description,
    ogTitle: 'AI by sector · Bharat AI Innovation Delhi 2027', ogDescription: description,
    ogAlt: `The sector tracks of ${EVENT.name}, ${EVENT.dates}, ${EVENT.venueShort}`, ld,
  }) + NAV(slug) + `
    <!-- ===== HERO ===== -->
    <header class="sx-hero" id="main-content">
        <div class="sx-top">
            <div class="sx-copy">
                <nav class="sx-crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">/</span> <a href="/conference">Conference</a></nav>
                <h1 class="sx-title" style="--t:64;--tp:48">AI in every sector of India’s economy</h1>
                <p class="sx-desc">Bharat AI Innovation Delhi 2027 is built around sectors. Each of its ${NS} tracks follows one part of the economy: the companies building AI for it, the teams using it in business and in government, its own panels and roundtables, and its own zone on the exhibition floor.</p>
                <div class="sx-actions">
                    <a href="#sectors" class="btn btn-primary btn-lg">Find your sector${ARROW}</a>
                    <a href="/delhi-register?from=sectors" class="btn btn-ghost btn-lg">Get your pass</a>
                </div>
            </div>
            <div class="sx-shot">
                ${heroImg(photo, d)}
            </div>
        </div>
        ${heroLine(slug)}
        <div class="sx-foot">
            <dl class="sx-facts">
                <div><dt>When</dt><dd>${EVENT.datesLong}</dd></div>
                <div><dt>Where</dt><dd>${EVENT.venue}</dd></div>
                <div><dt>Tracks</dt><dd>${NS} sectors and ${NP} pavilions</dd></div>
            </dl>
            <p class="sx-credit">Photo: Bharat AI Innovation Mumbai, 20 November 2026.</p>
        </div>
    </header>

    <main>
    <!-- ===== THE SECTORS ===== -->
    <section class="sx-index sx-sec" id="sectors" aria-labelledby="sx-sectors-h">
        <div class="container">
            <div class="sx-head">
                <h2 class="section-title" id="sx-sectors-h">Find your sector</h2>
                <p>One page for each: what is happening in India, what the track will take up, how to take part, and what happened on the Mumbai 2026 stage.</p>
            </div>
            <ul class="sx-tiles">
${tiles}
                <li class="sx-tile-host"><a href="/host-a-panel">${signSvg('host-a-panel')}<b>Host a session in any sector</b><span>A leadership panel on stage or a round table behind closed doors, on a theme your company chooses.</span></a></li>
            </ul>
        </div>
    </section>

    <!-- ===== THE ANSWER ===== -->
    <section class="sx-say sx-sec" aria-label="The sector tracks of ${EVENT.name}">
        <div class="container">
            <p class="sx-answer">Bharat AI Innovation Delhi 2027 is an international AI conference and exhibition at Bharat Mandapam, New Delhi, on 28–29 July 2027. It has ${NS} sector tracks, from healthcare, banking and agriculture to education, manufacturing, governance, cloud infrastructure and GCCs, and pavilions for compute, startups and companies from abroad. 4,461 people registered for Mumbai 2026 and its two campus panels.</p>
        </div>
    </section>

    <!-- ===== HOW A TRACK WORKS ===== -->
    <section class="sx-who sx-how sx-sec" aria-labelledby="sx-how-h">
        <div class="container">
            <div class="sx-head">
                <h2 class="section-title" id="sx-how-h">What every track has</h2>
                <p>Each sector brings its companies and the public bodies that govern it together. See the <a href="/conference#delhi-tracks">conference tracks</a>, the <a href="/exhibition#zones">booths by sector</a> and the <a href="/partner#sectors">sponsorship by sector</a>.</p>
            </div>
            <div class="sx-hall">${await pic('hall-every-seat', { sizes: '(min-width: 1280px) 1216px, 100vw', pos: '50% 55%' })}</div>
            <ul class="sx-rows">
                <li><b>Panels</b><span>Leaders from business, government and research on the questions the sector is working on.</span></li>
                <li><b>Roundtables</b><span>Behind closed doors, by invitation: buyers, builders and officials planning what to do next.</span></li>
                <li><b>Innovation Talks</b><span>Companies show AI at work in the sector, on stage, with a live demonstration.</span></li>
                <li><b>A zone on the floor</b><span>Booths grouped by sector, so a buyer finds every company that serves them in one place.</span></li>
            </ul>
            <h3 class="sx-pav-h">Also on the floor: the pavilions</h3>
            <ul class="sx-pav">
${pav}
            </ul>
            <p><a class="sx-go" href="/exhibition#segments-pavilion">See them on the exhibition page${ARROW}</a></p>
        </div>
    </section>
${await hostBand({ slug: '', heading: 'Host a session in your sector', photo: 'panel-exeni-five', host: 'EXENI' })}
    <!-- ===== QUESTIONS ===== -->
    <section class="sx-qs sx-sec" aria-labelledby="sx-qs-h">
        <div class="container sx-qs-grid">
            <h2 class="section-title" id="sx-qs-h">Questions</h2>
            <div class="sx-faq">
${faqHTML(faq)}
            </div>
        </div>
    </section>
    </main>
` + FOOTER
}

// ---- Host a panel or a round table: /host-a-panel (28 Dec 2026) ------------------------------
// The organiser: "we need to mention option for some AI company or tech company which want to host
// the panel to establish the thought leadership ... on stage or close door round table ... a form to
// fill up the proposal ... this will be a commercial engagement, as in Mumbai Jade, EXENI and
// Assessfy did." The two packages and their price are those of /partner (AI Leadership Panel and
// Leaders Round Table): change them there and here together (scripts/verify/unit-host-a-panel.mjs).
const HOST_PRICE = '₹10 Lakhs'
const HOST_FORMATS = [
  {
    id: 'panel', name: 'Leadership panel', where: 'On stage', interest: 'AI Leadership Panel',
    line: 'A panel presented by your company, in front of the conference audience.',
    fit: 'Firms that need to be seen leading a sector conversation, with their named accounts in the audience.',
    items: [
      'A panel slot presented by you. You set the theme and the agenda.',
      'A senior leader from your organisation moderates.',
      '“Powered by [Your Company]” on the panel session, the stage backdrop and the screens.',
      'Your logo on the agenda and the website, and in our promotions before and after.',
      '5 VIP Passes and 10 Delegate Passes for your clients, prospects and team.',
    ],
  },
  {
    id: 'round-table', name: 'Leaders round table', where: 'Behind closed doors', interest: 'Leaders Round Table',
    line: 'A co-branded discussion by invitation, with leaders from business and government at one table.',
    fit: 'Companies that want a frank discussion with a small group: how AI policy gets written, or how a regulated sector takes up AI.',
    items: [
      'A co-branded round table with government and industry leaders.',
      'Your leadership at the table as a thought-leadership voice.',
      'Your brand on the round table and its listing in the agenda.',
      'By invitation only: the discussion is not open to the conference audience.',
    ],
  },
]
// The three sessions companies hosted at Mumbai 2026. Names and titles as on /white-papers.
const HOST_CASES = [
  { host: 'Jade Global', logo: ['powered-jade-global.webp', 214, 80], photo: 'panel-beyond-pilots', title: 'Beyond Pilots: turning enterprise AI investments into measurable business value', when: '20 November 2026', seats: 'With Whirlpool, Allvue Systems, Nilon’s and JioStar on the panel.', video: 'x6M25_48PDo', up: '2026-12-01T02:45:07+05:30', dur: 'PT1H1M10S', paper: 'beyond-pilots' },
  { host: 'EXENI', logo: ['powered-exeni.webp', 292, 128], photo: 'panel-exeni-five', title: 'Human × AI: the partnership powering the autonomous enterprise', when: '20 November 2026', seats: 'With Capgemini, Joget and Fynd on the panel.', video: 'H85i59jmxIg', up: '2026-12-01T15:30:30+05:30', dur: 'PT50M58S', paper: 'human-x-ai' },
  { host: 'Assessfy', logo: ['powered-assessfy.webp', 220, 80], photo: 'panel-learning-outcomes', title: 'Improving learning outcomes with AI: from assessment to measurable impact', when: '21 November 2026', seats: 'With Vidyalankar Institute of Technology, ITM Skills University and Universal AI University on the panel.', video: 'wS9pFt-94Nc', up: '2026-12-08T16:00:00+05:30', dur: 'PT48M22S', paper: 'learning-outcomes' },
]
const HOST_FAQ = [
  ['What does it mean to host a panel?', 'Your company presents the session. You choose the theme and the agenda, a senior leader from your company moderates, and your name is on the session, the stage and the agenda. You can suggest who else sits on the panel.'],
  ['What does it cost to host a panel or a round table?', `${HOST_PRICE} + GST for a leadership panel, and the same for a leaders round table. The panel comes with 5 VIP Passes and 10 Delegate Passes.`],
  ['Is this the same as applying to speak?', 'No. Speaking at Bharat AI Innovation is free, and anyone can send a talk at bharataiinnovation.com/conference#speak. Hosting is a paid partner package: a whole session that your company leads.'],
  ['Which companies have hosted a panel before?', 'Jade Global, EXENI and Assessfy each hosted a panel at Bharat AI Innovation Mumbai, on 20 and 21 November 2026. All three were recorded, and each has a free white paper at bharataiinnovation.com/white-papers.'],
  ['What is the difference between the panel and the round table?', 'A leadership panel is on stage, in front of the conference audience. A leaders round table is behind closed doors, by invitation, so people can speak more freely.'],
  ['Can we choose any theme?', 'Any theme that fits one of the sector tracks. Every sector page lists the questions its track will take up, and you can host one of those or write your own.'],
  ['When and where is Bharat AI Innovation Delhi 2027?', `On ${EVENT.datesLong}, at ${EVENT.venue}.`],
]

async function hostPage() {
  const slug = 'host-a-panel'
  const u = url(slug)
  const title = 'Host an AI Leadership Panel or Round Table · Bharat AI Innovation Delhi 2027'
  const description = 'For AI and technology companies: host a leadership panel on stage or a round table behind closed doors, 28–29 July 2027, Bharat Mandapam, New Delhi. Send your proposal.'
  const photo = { src: 'img/gallery/mumbai-2026/panel-exeni-day1.webp', small: 'img/gallery/mumbai-2026/panel-exeni-day1-720.webp', alt: GALLERY.get('panel-exeni-day1').alt }
  const d = await dims(photo.src)
  const ld = jsonLd([
    { '@type': 'WebPage', '@id': u + '#page', url: u, name: title, description, inLanguage: 'en-IN',
      isPartOf: { '@type': 'WebSite', '@id': SITE + '/#website', name: 'Bharat AI Innovation', url: SITE + '/' },
      about: { '@id': u + '#service' }, primaryImageOfPage: { '@type': 'ImageObject', url: SITE + '/' + photo.src },
      breadcrumb: { '@id': u + '#breadcrumb' }, publisher: { '@id': SITE + '/#organization' }, dateModified: UPDATED },
    { '@type': 'BreadcrumbList', '@id': u + '#breadcrumb', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE + '/' },
      { '@type': 'ListItem', position: 2, name: 'Partner', item: SITE + '/partner' },
      { '@type': 'ListItem', position: 3, name: 'Host a panel or a round table', item: u },
    ] },
    { '@type': 'Service', '@id': u + '#service', name: `Host a leadership panel or a leaders round table at ${EVENT.name}`, serviceType: 'Event session sponsorship',
      description, provider: { '@id': SITE + '/#organization' }, areaServed: 'IN', audience: { '@type': 'BusinessAudience', name: 'AI and technology companies' },
      hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Hosted sessions', itemListElement: HOST_FORMATS.map((f) => ({ '@type': 'Offer', name: `${f.name}, ${f.where.toLowerCase()}`, description: f.line, url: u + '#formats', availability: 'https://schema.org/LimitedAvailability',
        priceSpecification: { '@type': 'PriceSpecification', price: 1000000, priceCurrency: 'INR', valueAddedTaxIncluded: false } })) } },
    ...HOST_CASES.map((h) => ({ '@type': 'VideoObject', name: `${h.title}, hosted by ${h.host}`, description: `The panel ${h.host} hosted at Bharat AI Innovation Mumbai, ${h.when}. ${h.seats}`, thumbnailUrl: `${SITE}/images/white-papers/${h.paper}-video.webp`, uploadDate: h.up, duration: h.dur, embedUrl: `https://www.youtube.com/embed/${h.video}`, contentUrl: `https://www.youtube.com/watch?v=${h.video}` })),
    MAIN_EVENT, ORG, faqLD(HOST_FAQ),
  ])
  const formats = HOST_FORMATS.map((f) => `                <article class="hp-format">
                    <p class="hp-where">${f.where}</p>
                    <h3>${f.name}</h3>
                    <p class="hp-line">${esc(f.line)}</p>
                    <p class="hp-price"><b>${HOST_PRICE}</b> + GST</p>
                    <ul>
${f.items.map((i) => `                        <li>${esc(i)}</li>`).join('\n')}
                    </ul>
                    <p class="hp-fit"><b>Best for:</b> ${esc(f.fit.charAt(0).toLowerCase() + f.fit.slice(1))}</p>
                    <p><a class="btn btn-primary" href="#proposal" data-format="${f.id}">Propose a ${f.id === 'panel' ? 'panel' : 'round table'}${ARROW}</a></p>
                </article>`).join('\n')
  const cases = []
  for (const h of HOST_CASES) {
    cases.push(`                <article class="hp-case">
                    <a class="sx-play" href="https://www.youtube.com/watch?v=${h.video}" target="_blank" rel="noopener noreferrer" aria-label="Watch the recording: ${esc(h.title)}">${(await pic(h.photo, { sizes: '(min-width: 900px) 600px, 100vw' })).replace(/ alt="[^"]*"/, ' alt=""')}<span class="sx-play-dot" aria-hidden="true"><i class="fas fa-play"></i></span></a>
                    <p class="hp-case-host"><span>Hosted by</span> <img src="/images/white-papers/${h.logo[0]}" width="${h.logo[1]}" height="${h.logo[2]}" loading="lazy" decoding="async" alt="${h.host}"></p>
                    <h3>${esc(h.title)}</h3>
                    <p class="hp-case-p">${h.when}. ${esc(h.seats)}</p>
                    <p class="sx-links"><a class="sx-link" href="https://www.youtube.com/watch?v=${h.video}" target="_blank" rel="noopener noreferrer">Watch the panel${OUT_ICON}</a><a class="sx-link" href="/white-papers#paper-${h.paper}">Read the white paper${ARROW}</a></p>
                </article>`)
  }
  const options = ordered.map((s) => `<option value="${s.slug}">${esc(s.name)}</option>`).join('')
  const themes = JSON.stringify(Object.fromEntries(ordered.map((s) => [s.slug, s.themes.map((t) => t.replace(/\.$/, ''))]))).replace(/</g, '\\u003c')

  return head({
    slug, title, description,
    ogTitle: 'Host a panel or a round table · Bharat AI Innovation Delhi 2027', ogDescription: description,
    ogAlt: `Host a leadership panel or a round table at ${EVENT.name}, ${EVENT.dates}, ${EVENT.venueShort}`, ld,
    css: `\n    <link rel="stylesheet" href="/css/host-panel.css?v=${CSS_V}">`,
  }) + NAV(slug) + `
    <!-- ===== HERO ===== -->
    <header class="sx-hero" id="main-content">
        <div class="sx-top">
            <div class="sx-copy">
                <nav class="sx-crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">/</span> <a href="/partner">Partner</a></nav>
                <h1 class="sx-title" style="--t:80;--tp:46">Host a panel or a round table</h1>
                <p class="sx-desc">For AI and technology companies that want to lead the discussion in their market. Choose the theme, let one of your senior leaders moderate, and bring the customers and experts you want to talk to: on stage, or behind closed doors.</p>
                <div class="sx-actions">
                    <a href="#proposal" class="btn btn-primary btn-lg">Send your proposal${ARROW}</a>
                    <a href="#formats" class="btn btn-ghost btn-lg">See the two formats</a>
                </div>
            </div>
            <div class="sx-shot">
                ${heroImg(photo, d)}
            </div>
        </div>
        ${heroLine(slug)}
        <div class="sx-foot">
            <dl class="sx-facts">
                <div><dt>When</dt><dd>${EVENT.datesLong}</dd></div>
                <div><dt>Where</dt><dd>${EVENT.venue}</dd></div>
                <div><dt>Price</dt><dd>${HOST_PRICE} + GST for each format</dd></div>
            </dl>
            <p class="sx-credit">Photo: the panel EXENI hosted at Bharat AI Innovation Mumbai, 20 November 2026.</p>
        </div>
    </header>

    <main>
    <!-- ===== THE TWO FORMATS ===== -->
    <section class="hp-formats sx-sec" id="formats" aria-labelledby="hp-formats-h">
        <div class="container">
            <div class="sx-head">
                <h2 class="section-title" id="hp-formats-h">Two formats</h2>
                <p>A panel gives you an audience. A round table gives you a frank discussion with a few people. Both are paid partner packages, and both put your company’s name on the session.</p>
            </div>
            <div class="hp-format-grid">
${formats}
            </div>
            <p class="hp-aside">Would you like to speak and not host? <a href="/conference#speak">Speaking is free</a>. Would you like more than one session? See <a href="/partner#delhi">every partnership package</a>.</p>
        </div>
    </section>

    <!-- ===== MUMBAI HOSTS ===== -->
    <section class="hp-cases sx-mumbai sx-sec" id="hosted" aria-labelledby="hp-cases-h">
        <div class="container">
            <div class="sx-head">
                <h2 class="section-title" id="hp-cases-h">Three companies hosted panels in Mumbai</h2>
                <p>Bharat AI Innovation Mumbai, 20–21 November 2026. Each of these panels was recorded, and each became a free white paper.</p>
            </div>
            <div class="hp-case-grid">
${cases.join('\n')}
            </div>
        </div>
    </section>

    <!-- ===== HOW IT WORKS ===== -->
    <section class="hp-steps sx-sec" aria-labelledby="hp-steps-h">
        <div class="container">
            <h2 class="section-title" id="hp-steps-h">From proposal to programme</h2>
            <ol class="hp-steplist">
                <li><b>You send a proposal</b><span>A format and a theme are enough to start. The rest can stay open.</span></li>
                <li><b>We come back to you</b><span>We work out the theme, the moderator, the panel and the day with you.</span></li>
                <li><b>You confirm the package</b><span>Your session goes on the programme with your company’s name on it.</span></li>
                <li><b>You host it</b><span>28 or 29 July 2027, at Bharat Mandapam, New Delhi.</span></li>
            </ol>
        </div>
    </section>

    <!-- ===== THE PROPOSAL ===== -->
    <section class="hp-propose sx-sec" id="proposal" aria-labelledby="hp-form-h">
        <div class="container hp-form-grid">
            <div class="hp-form-side">
                <h2 class="section-title" id="hp-form-h">Send your hosting proposal</h2>
                <p class="sx-lead">Tell us the format and the theme, and our team will write to you.</p>
                <p class="hp-side-note">Hosting is a paid partner package: ${HOST_PRICE} + GST for a panel or a round table. Sending this form does not commit you to anything.</p>
                <p class="hp-side-note">Would you rather talk? Call <a href="tel:+918976580367">+91 89765 80367</a> or write to <a href="mailto:partner@bharataiinnovation.com">partner@bharataiinnovation.com</a>.</p>
            </div>
            <div class="hp-form-main">
                <form id="hp-form" novalidate>
                    <fieldset>
                        <legend>The session</legend>
                        <div class="hp-radios" role="radiogroup" aria-labelledby="hp-format-l">
                            <p class="hp-l" id="hp-format-l">Which format?</p>
                            <label class="hp-radio"><input type="radio" name="format" value="panel" checked><span><b>Leadership panel</b><small>On stage</small></span></label>
                            <label class="hp-radio"><input type="radio" name="format" value="round-table"><span><b>Leaders round table</b><small>Behind closed doors</small></span></label>
                            <label class="hp-radio"><input type="radio" name="format" value="advise"><span><b>Not sure yet</b><small>Advise me</small></span></label>
                        </div>
                        <div class="hp-two">
                            <div class="hp-field"><label for="hp-sector">Sector</label><select id="hp-sector" name="sector"><option value="">Across sectors, or something else</option>${options}</select></div>
                            <div class="hp-field"><label for="hp-day">Day <span class="hp-opt">(optional)</span></label><select id="hp-day" name="day"><option value="">Either day</option><option>Wednesday 28 July 2027</option><option>Thursday 29 July 2027</option></select></div>
                        </div>
                        <div class="hp-field">
                            <label for="hp-title">Theme or working title</label>
                            <input id="hp-title" name="title" autocomplete="off" maxlength="200" required>
                            <div class="hp-ideas" id="hp-ideas" hidden><p id="hp-ideas-l">Questions this track will take up. Pick one, or write your own.</p><div id="hp-idea-list"></div></div>
                        </div>
                        <div class="hp-field"><label for="hp-about">What should the session answer? <span class="hp-opt">(optional)</span></label><textarea id="hp-about" name="about" rows="4" maxlength="2000" autocomplete="off"></textarea></div>
                    </fieldset>
                    <fieldset>
                        <legend>The people</legend>
                        <div class="hp-field"><label for="hp-moderator">Who would moderate? <span class="hp-opt">(name and job title, if you know)</span></label><input id="hp-moderator" name="moderator" maxlength="200" autocomplete="off"></div>
                        <div class="hp-field"><label for="hp-guests">Who would you like at the table? <span class="hp-opt">(companies, roles or names, optional)</span></label><textarea id="hp-guests" name="guests" rows="3" maxlength="1500" autocomplete="off"></textarea></div>
                    </fieldset>
                    <fieldset>
                        <legend>Your company</legend>
                        <div class="hp-two">
                            <div class="hp-field"><label for="hp-company">Company</label><input id="hp-company" name="company" autocomplete="organization" maxlength="160" required></div>
                            <div class="hp-field"><label for="hp-site">Website <span class="hp-opt">(optional)</span></label><input id="hp-site" name="site" type="text" inputmode="url" autocomplete="url" autocapitalize="none" spellcheck="false" maxlength="200"></div>
                        </div>
                        <div class="hp-two">
                            <div class="hp-field"><label for="hp-name">Your name</label><input id="hp-name" name="name" autocomplete="name" autocapitalize="words" maxlength="120" required></div>
                            <div class="hp-field"><label for="hp-role">Job title</label><input id="hp-role" name="role" autocomplete="organization-title" maxlength="160" required></div>
                        </div>
                        <div class="hp-two">
                            <div class="hp-field"><label for="hp-email">Work email</label><input id="hp-email" name="email" type="email" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false" maxlength="200" required></div>
                            <div class="hp-field"><label for="hp-mobile">Mobile</label><input id="hp-mobile" name="mobile" type="tel" inputmode="tel" autocomplete="tel" maxlength="30" required></div>
                        </div>
                        <label class="hp-check"><input id="hp-whatsapp" type="checkbox"><span>Send me updates on WhatsApp (reply STOP any time)</span></label>
                    </fieldset>
                    <div class="hp-trap" aria-hidden="true"><label for="hp-fax">Leave this empty</label><input id="hp-fax" name="fax" type="text" tabindex="-1" autocomplete="off"></div>
                    <button type="submit" class="btn btn-primary btn-lg" id="hp-submit">Send the proposal${ARROW}</button>
                    <p class="hp-error" id="hp-error" role="alert" hidden></p>
                </form>
                <div class="hp-done" id="hp-done" tabindex="-1" hidden>
                    <h3>Your proposal is with us</h3>
                    <p id="hp-done-text"></p>
                    <p>While you wait: <a href="/white-papers#paper-beyond-pilots">read what came out of a hosted panel</a>, or see <a href="/partner#delhi">every partnership package</a>.</p>
                </div>
                <noscript><p class="hp-side-note">This form needs JavaScript. You can write to partner@bharataiinnovation.com instead.</p></noscript>
            </div>
        </div>
    </section>

    <!-- ===== QUESTIONS ===== -->
    <section class="sx-qs sx-sec" aria-labelledby="sx-qs-h">
        <div class="container sx-qs-grid">
            <h2 class="section-title" id="sx-qs-h">Questions</h2>
            <div class="sx-faq">
${faqHTML(HOST_FAQ)}
            </div>
        </div>
    </section>
${sectorTabs('')}    </main>
    <script type="application/json" id="hp-themes">${themes}</script>
` + FOOTER.replace('    <script src="/js/site-use.js', `    <script src="/js/host-panel.js?v=${PANEL_JS_V}" defer></script>\n    <script src="/js/site-use.js`)
}

// ---- llms.txt and the sitemap ---------------------------------------------------------------
function llmsBlock() {
  const lines = ordered.map((s) => `- [${s.name}](${url(s.slug)}): ${s.answer}`)
  return `## AI by sector at Delhi 2027

Bharat AI Innovation Delhi 2027 (${EVENT.dates}, ${EVENT.venue}) is organised in ${NS} sector tracks and ${NP} pavilions. Each track has its own panel discussions, roundtables, Innovation Talks and zone on the exhibition floor. All of them: ${SITE}/sectors

${lines.join('\n')}
`
}

function sitemapBlock() {
  const entry = (slug, title) => `    <url>
        <loc>${url(slug)}</loc>
        <lastmod>${UPDATED}</lastmod>
        <image:image>
            <image:loc>${SITE}/images/og/${slug}.jpg</image:loc>
            <image:title>${esc(title)}</image:title>
        </image:image>
    </url>`
  return [entry('sectors', `AI by sector: the ${NS} tracks of ${EVENT.name}`), entry('host-a-panel', `Host a leadership panel or a round table at ${EVENT.name}, ${EVENT.dates}, ${EVENT.venueShort}`), ...ordered.map((s) => entry(s.slug, `${s.name} at ${EVENT.name}, ${EVENT.dates}, ${EVENT.venueShort}`))].join('\n')
}

function fill(text, block, file) {
  const a = text.indexOf('<!-- sectors:start')
  const b = text.indexOf('<!-- sectors:end -->')
  if (a < 0 || b < a) { problems.push(`${file}: the <!-- sectors:start --> / <!-- sectors:end --> markers are missing`); return text }
  const headEnd = text.indexOf('-->', a) + 3
  return text.slice(0, headEnd) + '\n' + block + '\n' + text.slice(b)
}

// ---- Checks on the words and the links ------------------------------------------------------
const FA = readFileSync(PUB('css/fa-subset.css'), 'utf8')
const APP_ROUTES = new Set(['/marketplace', '/contact', '/register', '/passes', '/group', '/media-pass', '/inquiry', '/app'])
const BANNED = [/largest/i, /\bno\.? ?1\b/i, /number one/i, /5,000/, /in the room/i, /backed by/i, /supported by/i, /\baward/i, /\b\d+ booths\b/i, /\bmeity\b/i]
function checkPage(file, html) {
  const text = html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ')
  const visibleAndLd = text + ' ' + (html.match(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g) || []).join(' ')
  for (const re of BANNED) {
    const footerless = visibleAndLd.replace(/Aegis Graham Bell Awards/g, '')
    if (re.test(footerless)) problems.push(`${file}: uses words the site does not use: ${re}`)
  }
  const t = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || ''
  const dsc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || ''
  if (t.length > 80) problems.push(`${file}: title is ${t.length} characters (80 at most)`)
  if (dsc.replace(/&amp;/g, '&').length > 200) problems.push(`${file}: description is ${dsc.length} characters (200 at most)`)
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(m[1]) } catch (e) { problems.push(`${file}: JSON-LD does not parse: ${e.message}`) }
  }
  for (const m of html.matchAll(/href="(\/[^"]*)"/g)) {
    const [pathAndQuery, hash] = m[1].split('#')
    const path = pathAndQuery.split('?')[0]
    if (path === '/' || path.startsWith('/css/') || path.startsWith('/fonts/') || path.startsWith('/images/')) continue
    const page = path.replace(/^\//, '')
    const fileFor = existsSync(PUB(page + '.html')) ? PUB(page + '.html') : null
    if (!fileFor && !APP_ROUTES.has(path) && !existsSync(PUB(page)) && !SECTORS.some((s) => s.slug === page) && page !== 'sectors') {
      problems.push(`${file}: link to ${m[1]}: no such page`)
      continue
    }
    if (hash && fileFor) {
      const target = outputs.get(`public/${page}.html`) || readFileSync(fileFor, 'utf8')
      if (!target.includes(`id="${hash}"`)) problems.push(`${file}: link to ${m[1]}: no id="${hash}" on that page`)
    }
  }
  for (const m of html.matchAll(/src="\/([^"?]+)/g)) if (!existsSync(PUB(m[1]))) problems.push(`${file}: picture ${m[1]} does not exist`)
  for (const m of html.matchAll(/class="fa[sb] (fa-[a-z0-9-]+)/g)) if (!FA.includes('.' + m[1] + ':')) problems.push(`${file}: icon ${m[1]} is not in public/css/fa-subset.css`)
}

// ---- Write ---------------------------------------------------------------------------------
const outputs = new Map()
for (const s of SECTORS) outputs.set(`public/${s.slug}.html`, withSiteMenu(await sectorPage(s), `${s.slug}.html`))
outputs.set('public/sectors.html', withSiteMenu(await hubPage(), 'sectors.html'))
outputs.set('public/host-a-panel.html', withSiteMenu(await hostPage(), 'host-a-panel.html'))
for (const [file, html] of outputs) checkPage(file, html)

const llmsPath = join(ROOT, 'public/llms.txt'), mapPath = join(ROOT, 'public/sitemap.xml')
const llms = readFileSync(llmsPath, 'utf8'), map = readFileSync(mapPath, 'utf8')
const eolOf = (t) => (t.includes('\r\n') ? '\r\n' : '\n')
const lf = (t) => t.replace(/\r\n/g, '\n')
outputs.set('public/llms.txt', fill(lf(llms), llmsBlock(), 'public/llms.txt').replace(/\n/g, eolOf(llms)))
outputs.set('public/sitemap.xml', fill(lf(map), sitemapBlock(), 'public/sitemap.xml').replace(/\n/g, eolOf(map)))

if (problems.length) {
  console.error('gen-sector-pages: nothing written. Fix these:\n  ' + problems.join('\n  '))
  process.exit(1)
}
const stale = []
for (const [file, text] of outputs) {
  const p = join(ROOT, file)
  const have = existsSync(p) ? readFileSync(p, 'utf8') : ''
  if (lf(have) === lf(text)) continue
  if (CHECK) stale.push(file)
  else writeFileSync(p, text)
}
if (CHECK) {
  if (stale.length) { console.error(`gen-sector-pages: out of date (run node scripts/gen-sector-pages.mjs): ${stale.join(', ')}`); process.exit(1) }
  console.log(`gen-sector-pages: ${SECTORS.length} sector pages, /sectors, /host-a-panel, llms.txt and the sitemap are up to date`)
} else {
  console.log(`gen-sector-pages: ${SECTORS.length} sector pages and /sectors and /host-a-panel written; llms.txt and the sitemap filled (${stale.length ? stale.length + ' changed' : 'see git diff'})`)
}
