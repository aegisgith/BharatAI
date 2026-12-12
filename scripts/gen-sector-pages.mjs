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
import { READY_MADE, SECTOR_PAGES } from './lib/segments.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const PUB = (p) => join(ROOT, 'public', p)
const CHECK = process.argv.includes('--check')
const SITE = 'https://bharataiinnovation.com'
// The day these pages last changed in substance: the sitemap's lastmod and the pages'
// dateModified. Move it when the words change.
export const UPDATED = '2026-12-12'
const CSS_V = '20261211'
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
const WORD = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen', 'Twenty']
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
  '@type': 'Organization', '@id': SITE + '/#organization', name: 'Bharat AI Innovation', url: SITE,
  logo: SITE + '/images/Bharat%20AI%20Innovation%20Logo.png', email: 'info@bharataiinnovation.com', telephone: '+91-89765-80367',
  parentOrganization: { '@type': 'Organization', name: 'Aegis Knowledge Trust' },
  sameAs: ['https://www.linkedin.com/showcase/bharat-ai-innovation', 'https://www.facebook.com/BharatAIInnovation/', 'https://www.instagram.com/BharatAIInnovation.ai/', 'https://www.youtube.com/@Bharat_AI_Innovation'],
}
const PLACE = { '@type': 'Place', name: 'Bharat Mandapam', address: { '@type': 'PostalAddress', streetAddress: 'Pragati Maidan', addressLocality: 'New Delhi', postalCode: '110001', addressRegion: 'Delhi', addressCountry: 'IN' } }
const MAIN_EVENT = {
  '@type': 'Event', '@id': SITE + '/#event', name: EVENT.name,
  description: 'The Delhi edition of Bharat AI Innovation, an international AI conference and exhibition: keynotes, panel discussions, Innovation Talks and Showcase, AI workshops, hackathons, closed-door roundtables, an exhibition organised by sector, and B2B networking at Bharat Mandapam, New Delhi.',
  startDate: EVENT.start, endDate: EVENT.end, eventStatus: 'https://schema.org/EventScheduled', eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
  inLanguage: 'en-IN', image: SITE + '/images/og/delhi.jpg', url: SITE + '/', location: PLACE, organizer: { '@id': SITE + '/#organization' },
  offers: { '@type': 'Offer', availability: 'https://schema.org/InStock', url: SITE + '/delhi-register', validFrom: '2026-11-06' },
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

function head({ slug, title, description, ogTitle, ogDescription, ogAlt, ld }) {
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
    <link rel="stylesheet" href="/css/fonts.css?v=1">
    <link rel="stylesheet" href="/css/fa-subset.css?v=2">
    <link rel="stylesheet" href="/css/style.css?v=20261211">
    <link rel="stylesheet" href="/css/sector-pages.css?v=${CSS_V}">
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
                <a href="/" class="nav-link">Home</a>
                <a href="/conference" class="nav-link">Conference</a>
                <a href="/exhibition" class="nav-link">Exhibition</a>
                <a href="/sectors" class="nav-link active">Sectors</a>
                <a href="/networking" class="nav-link">Networking</a>
                <a href="/partner" class="nav-link">Partner</a>
                <a href="/government" class="nav-link">Govt</a>
                <a href="/training-workshop" class="nav-link">Workshops</a>
                <a href="/marketplace" class="nav-link">AI Marketplace</a>
                <a href="/campus-series" class="nav-link">Campus Series</a>
                <a href="/mumbai" class="nav-link">Mumbai</a>
                <a href="/gallery" class="nav-link">Gallery</a>
                <a href="/ai-readiness" class="nav-link">AI Readiness</a>
                <a href="https://bellaward.com" target="_blank" rel="noopener noreferrer" class="nav-link">AGBA</a>
                <a href="/contact" class="nav-link">Contact</a>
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
                        <p><i class="fas fa-envelope"></i> info@bharataiinnovation.com</p>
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

    <script src="/js/main.js?v=20261112b"></script>
</body>
</html>
`

const ARROW = ' <i class="fas fa-arrow-right" aria-hidden="true"></i>'
const OUT_ICON = ' <i class="fas fa-arrow-up-right-from-square" aria-hidden="true"></i>'
// "bharataiinnovation.com/x" in an answer becomes a link to /x.
const linkify = (text) => esc(text).replace(/bharataiinnovation\.com(\/[a-z0-9\-#?=]*)/g, '<a href="$1">bharataiinnovation.com$1</a>')

function commonFaq(s) {
  const out = [
    ['When and where is Bharat AI Innovation Delhi 2027?', `On ${EVENT.datesLong}, at ${EVENT.venue}.`],
    ['How do I get a pass?', 'Buy one on the passes page, bharataiinnovation.com/delhi-register, which lists every pass and what it includes.'],
  ]
  if (s && !s.pavilion) out.push([`How do I exhibit in the ${s.floor || s.track + ' zone'}?`, 'Choose a booth size on the 3D floor plan at bharataiinnovation.com/delhi-floor, from a Startup Pod to a Mega Pavilion, and apply. The team reviews every application and replies within 2 working days.'])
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
  const srcset = p.small ? ` srcset="/${p.small} 720w, /${p.src} ${d.w}w" sizes="(min-width: 900px) 54vw, 100vw"` : ''
  return `<img src="/${p.small || p.src}"${srcset} width="${d.w}" height="${d.h}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async" alt="${esc(p.alt)}">`
}

function otherSectors(current) {
  const chips = ordered.filter((s) => s.slug !== current).map((s) => `<li><a href="/${s.slug}">${esc(s.name)}</a></li>`).join('\n                    ')
  return `
    <!-- ===== EVERY SECTOR ===== -->
    <section class="sx-more sx-sec" aria-labelledby="sx-more-h">
        <div class="container">
            <div class="section-header">
                <h2 class="section-title" id="sx-more-h">Every sector at <span class="accent">Delhi 2027</span></h2>
            </div>
            <ul class="sx-chips">
                    ${chips}
            </ul>
            <p class="sx-center"><a class="sx-go" href="/sectors">All sectors on one page${ARROW}</a></p>
        </div>
    </section>
`
}

// ---- A sector page ----------------------------------------------------------------------
async function sectorPage(s) {
  const where = `scripts/data/sector-pages.mjs ${s.slug}`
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
    subEvent, MAIN_EVENT, ORG, faqLD(faq),
  ])

  const trackQ = encodeURIComponent(s.track)
  const kicker = s.pavilion ? 'Delhi 2027 · Pavilion' : 'Delhi 2027 · Sector track'
  const work = s.work.map(([t, x], i) => `                <article class="sx-card reveal${i % 3 ? ' reveal-delay-' + (i % 3) : ''}"><h3>${esc(t)}</h3><p>${esc(x)}</p></article>`).join('\n')
  const themes = s.themes.map((t) => `                    <li>${esc(t)}</li>`).join('\n')

  let mumbaiHTML = ''
  if (s.mumbai && (sessions.length || s.mumbai.talks.length)) {
    const cards = sessions.map((se) => {
      const people = se.people.map(([n, r]) => `<li><b>${esc(n)}</b><span>${esc(r)}</span></li>`).join('')
      const findings = se.findings ? `<p class="sx-found-h">What the panel found</p><ul class="sx-found">${se.findings.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>` : ''
      const links = []
      if (se.video) links.push(`<a class="sx-link" href="https://www.youtube.com/watch?v=${se.video}" target="_blank" rel="noopener noreferrer">Watch the panel${OUT_ICON}</a>`)
      if (se.paper) links.push(`<a class="sx-link" href="/white-papers#paper-${se.paper}">Read the free white paper${ARROW}</a>`)
      return `                <article class="sx-session reveal">
                    <p class="sx-when">${esc(se.when)}</p>
                    <h3>${esc(se.title)}</h3>${se.note ? `\n                    <p class="sx-note">${esc(se.note)}</p>` : ''}
                    <ul class="sx-people">${people}</ul>${findings ? '\n                    ' + findings : ''}${links.length ? '\n                    <p class="sx-links">' + links.join('') + '</p>' : ''}
                </article>`
    }).join('\n')
    const talks = s.mumbai.talks.length ? `
            <div class="sx-talks reveal">
                <h3>Innovation Talks</h3>
                <ul>
${s.mumbai.talks.map(([n, org, topic]) => `                    <li><b>${esc(n)}</b>, ${esc(org)}: ${esc(topic)}</li>`).join('\n')}
                </ul>
            </div>` : ''
    const extra = s.mumbai.extra ? `\n            <p class="sx-center"><a class="sx-go sx-go-light" href="${s.mumbai.extra.href}">${esc(s.mumbai.extra.label)}${ARROW}</a></p>` : ''
    mumbaiHTML = `
    <!-- ===== FROM MUMBAI 2026 ===== -->
    <section class="sx-mumbai sx-sec" id="mumbai" aria-labelledby="sx-mumbai-h">
        <div class="container">
            <div class="section-header">
                <h2 class="section-title" id="sx-mumbai-h">From the <span class="accent">Mumbai 2026</span> stage</h2>
                <p class="section-subtitle">${esc(s.mumbai.intro)} Bharat AI Innovation Mumbai was held on 20–21 November 2026 at World Trade Center Mumbai.</p>
            </div>${cards ? `\n            <div class="sx-sessions">\n${cards}\n            </div>` : ''}${talks}${extra}
            <p class="sx-center"><a class="sx-go sx-go-light" href="/past-speakers">All our past speakers${ARROW}</a></p>
        </div>
    </section>
`
  }

  const who = s.who.map(([k, v]) => `                    <li><b>${esc(k)}</b><span>${esc(v)}</span></li>`).join('\n')
  const take = [
    ['fa-ticket', 'Attend', 'Passes for both days: the conference, the exhibition and the networking app.', `/delhi-register?from=${s.slug}`, 'See the passes'],
    s.pavilion
      ? ['fa-store', 'Exhibit', 'Show your product in the Generative AI & Agents pavilion. Booths run from a Startup Pod to a Mega Pavilion.', `/delhi-floor?from=${s.slug}`, 'See the booth sizes on the 3D floor']
      : ['fa-store', 'Exhibit', `Show your product in the ${s.floor || s.track + ' zone'}. Booths run from a Startup Pod to a Mega Pavilion.`, `/delhi-floor?from=${s.slug}`, 'See the booth sizes on the 3D floor'],
    ['fa-microphone', 'Speak', `Propose a talk, a panel or a case study for the ${s.pavilion ? 'programme' : s.track + ' track'}. The team reads every proposal.`, `/conference?track=${trackQ}#speak-form`, 'Propose a session'],
    s.govt
      ? ['fa-building-columns', 'Showcase government AI', 'Ministries, states and PSUs: an Innovation Talk, a demonstration, a launch or a place in the Government Pavilion.', '/government', 'For government']
      : s.partner
        ? ['fa-handshake', 'Sponsor', `The Associate Partner package has one ${s.partner} slot, with category exclusivity, a keynote and a leadership panel.`, '/partner#delhi', 'Partnership packages']
        : ['fa-handshake', 'Sponsor', 'Lead a panel, host a roundtable or brand the track. Every package is on the Partner page.', '/partner#delhi', 'Partnership packages'],
    ['fa-briefcase', 'Buying AI?', 'Senior buyers can apply to be a Hosted Buyer: a complimentary VIP Pass and meetings set up with exhibitors.', '/hosted-buyers', 'Hosted Buyer Programme'],
  ].map(([icon, h, p, href, label]) => `                <article class="sx-take-card reveal"><span class="sx-ic"><i class="fas ${icon}" aria-hidden="true"></i></span><h3>${esc(h)}</h3><p>${esc(p)}</p><a class="sx-go" href="${href}">${esc(label)}${ARROW}</a></article>`).join('\n')

  const html = head({
    slug: s.slug, title: s.title, description: s.description,
    ogTitle: `${s.name} · ${EVENT.name}`, ogDescription: s.description,
    ogAlt: `${s.name} at ${EVENT.name}, ${EVENT.dates}, ${EVENT.venueShort}`, ld,
  }) + NAV(s.slug) + `
    <!-- ===== HERO ===== -->
    <header class="sx-hero" id="main-content">
        <div class="sx-hero-grid">
            <figure class="sx-figure">
                ${heroImg(s.photo, d)}
                <figcaption>${esc(s.photo.caption)}</figcaption>
            </figure>
            <div class="sx-hero-copy">
                <nav class="sx-crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">/</span> <a href="/sectors">AI by sector</a></nav>
                <p class="sx-date"><span>${EVENT.dates}</span><span>${EVENT.venueShort}</span></p>
                <p class="sx-kicker">${kicker}</p>
                <h1 class="sx-title">${esc(s.name)}</h1>
                <p class="sx-desc">${esc(s.lead)}</p>
                <div class="sx-actions">
                    <a href="/delhi-register?from=${s.slug}" class="btn btn-primary btn-lg">Get your pass${ARROW}</a>
                    <a href="/delhi-floor?from=${s.slug}" class="btn btn-ghost btn-lg">Exhibit in this ${s.pavilion ? 'pavilion' : 'sector'}</a>
                </div>
            </div>
        </div>
    </header>

    <main>
    <!-- ===== IN SHORT ===== -->
    <section class="sx-short sx-sec" aria-labelledby="sx-short-h">
        <div class="container sx-short-grid">
            <div>
                <h2 class="sx-label" id="sx-short-h">In short</h2>
                <p class="sx-answer">${esc(s.answer)}</p>
            </div>
            <dl class="sx-facts">
                <div><dt>When</dt><dd>${EVENT.datesLong}</dd></div>
                <div><dt>Where</dt><dd>${EVENT.venue}</dd></div>
                <div><dt>${s.pavilion ? 'On the floor' : 'Track'}</dt><dd>${s.pavilion ? 'Generative AI &amp; Agents pavilion' : esc(s.track)}</dd></div>
                <div><dt>Organised by</dt><dd>Aegis Knowledge Trust</dd></div>
            </dl>
        </div>
    </section>

    <!-- ===== WHERE AI IS AT WORK ===== -->
    <section class="sx-work sx-sec" aria-labelledby="sx-work-h">
        <div class="container">
            <div class="section-header">
                <h2 class="section-title" id="sx-work-h">Where AI is at work in <span class="accent">${esc(s.short.toLowerCase() === 'generative ai' ? 'generative AI' : s.short)}</span></h2>
                <p class="section-subtitle">What is already happening in India, and what the people in this ${s.pavilion ? 'pavilion' : 'track'} work on.</p>
            </div>
            <div class="sx-cards">
${work}
            </div>
        </div>
    </section>

    <!-- ===== THE TRACK ===== -->
    <section class="sx-themes sx-sec" aria-labelledby="sx-themes-h">
        <div class="container sx-themes-grid">
            <div class="sx-left">
                <h2 class="section-title" id="sx-themes-h">What the ${s.pavilion ? 'programme' : 'track'} will <span class="accent">take up</span></h2>
                <p class="sx-lead">The themes we are building the ${s.pavilion ? 'generative AI sessions' : esc(s.track) + ' sessions'} around: panel discussions, roundtables behind closed doors, Innovation Talks and live demonstrations. Sessions are listed on the conference page as they are confirmed.</p>
                <p class="sx-btns"><a class="btn btn-primary" href="/conference?track=${trackQ}#speak-form">Propose a session${ARROW}</a> <a class="sx-go" href="/conference#delhi-tracks">The Delhi programme${ARROW}</a></p>
            </div>
            <ol class="sx-list">
${themes}
            </ol>
        </div>
    </section>
${mumbaiHTML}
    <!-- ===== WHO IT IS FOR ===== -->
    <section class="sx-who sx-sec" aria-labelledby="sx-who-h">
        <div class="container sx-who-grid">
            <div class="sx-left">
                <h2 class="section-title" id="sx-who-h">Who it is <span class="accent">for</span></h2>
                <p class="sx-lead">The people who buy AI, the people who build it, and the public bodies that shape the sector.</p>
            </div>
            <ul class="sx-rows">
${who}
            </ul>
        </div>
    </section>

    <!-- ===== TAKE PART ===== -->
    <section class="sx-take sx-sec" id="take-part" aria-labelledby="sx-take-h">
        <div class="container">
            <div class="section-header">
                <h2 class="section-title" id="sx-take-h">How to <span class="accent">take part</span></h2>
                <p class="section-subtitle">${EVENT.datesLong}, ${EVENT.venueShort}.</p>
            </div>
            <div class="sx-take-grid">
${take}
            </div>
        </div>
    </section>

    <!-- ===== QUESTIONS ===== -->
    <section class="sx-qs sx-sec" aria-labelledby="sx-qs-h">
        <div class="container">
            <div class="section-header">
                <h2 class="section-title" id="sx-qs-h">Questions</h2>
            </div>
            <div class="sx-faq">
${faqHTML(faq)}
            </div>
        </div>
    </section>
${otherSectors(s.slug)}    </main>
` + FOOTER
  return html
}

// ---- The hub: /sectors --------------------------------------------------------------------
async function hubPage() {
  const slug = 'sectors'
  const u = url(slug)
  const photo = { src: 'img/mumbai-2026/full-hall.webp', small: 'img/mumbai-2026/full-hall-720.webp', alt: 'A full conference hall, seen from the back, listening to a session on the stage', caption: 'Bharat AI Innovation Mumbai, 20 November 2026.' }
  const d = await dims(photo.src)
  const title = `AI Conference by Sector: ${NS} Industry Tracks · Bharat AI Innovation Delhi 2027`
  const description = `AI in healthcare, banking, agriculture, education, manufacturing, governance, cloud infrastructure, GCCs and more: the ${NS} sector tracks of Bharat AI Innovation Delhi 2027, 28–29 July, New Delhi.`
  const sectorsOnly = ordered.filter((s) => !s.pavilion)
  const faq = [
    ['Which sectors does Bharat AI Innovation Delhi 2027 cover?', `${WORD[NS]} sector tracks: ${SECTOR_NAMES}. The exhibition also has pavilions for Generative AI & Agents, Cloud, Compute & Chips, startups and companies from abroad.`],
    ['What does a sector track include?', 'Its own panel discussions and roundtables, Innovation Talks by companies working in the sector, and its own zone on the exhibition floor.'],
    ['Is there an AI conference in India for my industry in 2027?', 'Very likely: Bharat AI Innovation Delhi 2027 has a track for every major part of India’s economy, on 28–29 July 2027 at Bharat Mandapam, New Delhi. Each track has its own page, listed here.'],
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
  const cards = ordered.map((s) => `                <a class="sx-sector reveal" href="/${s.slug}"><span class="sx-sector-k">${s.pavilion ? 'Pavilion' : esc(s.track)}</span><b>${esc(s.name)}</b><span class="sx-sector-l">${esc(s.pavilion ? 'LLMs, AI agents, retrieval on private data, evaluation and cost' : lineOf(s))}</span><span class="sx-sector-go">Read more${ARROW}</span></a>`).join('\n')
  const pav = READY_MADE.filter((r) => r.group === 'pavilion' && r.id !== 'generative-ai').map((r) => `<li><b>${esc(r.name)}</b><span>${esc(r.line)}</span></li>`).join('')
  return head({
    slug, title, description,
    ogTitle: 'AI by sector · Bharat AI Innovation Delhi 2027', ogDescription: description,
    ogAlt: `The sector tracks of ${EVENT.name}, ${EVENT.dates}, ${EVENT.venueShort}`, ld,
  }) + NAV(slug) + `
    <!-- ===== HERO ===== -->
    <header class="sx-hero" id="main-content">
        <div class="sx-hero-grid">
            <figure class="sx-figure">
                ${heroImg(photo, d)}
                <figcaption>${esc(photo.caption)}</figcaption>
            </figure>
            <div class="sx-hero-copy">
                <p class="sx-date"><span>${EVENT.dates}</span><span>${EVENT.venueShort}</span></p>
                <p class="sx-kicker">Delhi 2027 · AI by sector</p>
                <h1 class="sx-title">AI in every sector of <span class="num">India’s economy</span></h1>
                <p class="sx-desc">Bharat AI Innovation Delhi 2027 is organised by sector. Each of its ${NS} tracks follows one part of the economy: the companies building AI for it, the teams using it in business and in government, its own panels and roundtables, and its own zone on the exhibition floor.</p>
                <div class="sx-actions">
                    <a href="#sectors" class="btn btn-primary btn-lg">Find your sector${ARROW}</a>
                    <a href="/delhi-register?from=sectors" class="btn btn-ghost btn-lg">Get your pass</a>
                </div>
            </div>
        </div>
    </header>

    <main>
    <!-- ===== IN SHORT ===== -->
    <section class="sx-short sx-sec" aria-labelledby="sx-short-h">
        <div class="container sx-short-grid">
            <div>
                <h2 class="sx-label" id="sx-short-h">In short</h2>
                <p class="sx-answer">Bharat AI Innovation Delhi 2027 is an international AI conference and exhibition at Bharat Mandapam, New Delhi, on 28–29 July 2027, organised by Aegis Knowledge Trust. It has ${NS} sector tracks, from healthcare, banking and agriculture to education, manufacturing, governance, cloud infrastructure and GCCs, and pavilions for generative AI, compute, startups and companies from abroad. 4,461 people registered for Mumbai 2026 and its two campus panels.</p>
            </div>
            <dl class="sx-facts">
                <div><dt>When</dt><dd>${EVENT.datesLong}</dd></div>
                <div><dt>Where</dt><dd>${EVENT.venue}</dd></div>
                <div><dt>Tracks</dt><dd>${NS} sectors and ${NP} pavilions</dd></div>
                <div><dt>Organised by</dt><dd>Aegis Knowledge Trust</dd></div>
            </dl>
        </div>
    </section>

    <!-- ===== THE SECTORS ===== -->
    <section class="sx-work sx-sec" id="sectors" aria-labelledby="sx-sectors-h">
        <div class="container">
            <div class="section-header">
                <h2 class="section-title" id="sx-sectors-h">Find your <span class="accent">sector</span></h2>
                <p class="section-subtitle">One page for each: what is happening in India, what the track will take up, what happened on the Mumbai 2026 stage, and how to take part.</p>
            </div>
            <div class="sx-sectors">
${cards}
            </div>
            <div class="sx-pav reveal">
                <h3>Also on the floor: the pavilions</h3>
                <ul>${pav}</ul>
                <p><a class="sx-go" href="/exhibition#segments-pavilion">Sectors and pavilions on the exhibition page${ARROW}</a></p>
            </div>
        </div>
    </section>

    <!-- ===== HOW A TRACK WORKS ===== -->
    <section class="sx-who sx-sec" aria-labelledby="sx-how-h">
        <div class="container sx-who-grid">
            <div class="sx-left">
                <h2 class="section-title" id="sx-how-h">How a track <span class="accent">works</span></h2>
                <p class="sx-lead">Each sector brings its companies and the public bodies that govern it together.</p>
                <p><a class="sx-go" href="/conference#delhi-tracks">The conference tracks${ARROW}</a></p>
                <p><a class="sx-go" href="/exhibition#zones">Booths by sector${ARROW}</a></p>
                <p><a class="sx-go" href="/partner#sectors">Sponsorship${ARROW}</a></p>
            </div>
            <ul class="sx-rows">
                    <li><b>Panels</b><span>Leaders from business, government and research on the questions the sector is working on.</span></li>
                    <li><b>Roundtables</b><span>Behind closed doors, by invitation: buyers, builders and officials planning what to do next.</span></li>
                    <li><b>Innovation Talks</b><span>Companies show AI at work in the sector, on stage, with a live demonstration.</span></li>
                    <li><b>A zone on the floor</b><span>Booths grouped by sector, so a buyer finds every company that serves them in one place.</span></li>
            </ul>
        </div>
    </section>

    <!-- ===== QUESTIONS ===== -->
    <section class="sx-qs sx-sec" aria-labelledby="sx-qs-h">
        <div class="container">
            <div class="section-header">
                <h2 class="section-title" id="sx-qs-h">Questions</h2>
            </div>
            <div class="sx-faq">
${faqHTML(faq)}
            </div>
        </div>
    </section>
    </main>
` + FOOTER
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
  return [entry('sectors', `AI by sector: the ${NS} tracks of ${EVENT.name}`), ...ordered.map((s) => entry(s.slug, `${s.name} at ${EVENT.name}, ${EVENT.dates}, ${EVENT.venueShort}`))].join('\n')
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
      const target = readFileSync(fileFor, 'utf8')
      if (!target.includes(`id="${hash}"`)) problems.push(`${file}: link to ${m[1]}: no id="${hash}" on that page`)
    }
  }
  for (const m of html.matchAll(/src="\/([^"?]+)/g)) if (!existsSync(PUB(m[1]))) problems.push(`${file}: picture ${m[1]} does not exist`)
  for (const m of html.matchAll(/class="fa[sb] (fa-[a-z0-9-]+)/g)) if (!FA.includes('.' + m[1] + ':')) problems.push(`${file}: icon ${m[1]} is not in public/css/fa-subset.css`)
}

// ---- Write ---------------------------------------------------------------------------------
const outputs = new Map()
for (const s of SECTORS) outputs.set(`public/${s.slug}.html`, await sectorPage(s))
outputs.set('public/sectors.html', await hubPage())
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
  console.log(`gen-sector-pages: ${SECTORS.length} sector pages, /sectors, llms.txt and the sitemap are up to date`)
} else {
  console.log(`gen-sector-pages: ${SECTORS.length} sector pages and /sectors written; llms.txt and the sitemap filled (${stale.length ? stale.length + ' changed' : 'see git diff'})`)
}
