// /host-a-panel (28 Dec 2026): a company hosts a panel on stage or a round table behind closed doors,
// as Jade Global, EXENI and Assessfy did in Mumbai. On the files: the price and passes are those of
// /partner, the three hosts are those of /white-papers, every way in works, no promise nobody made.
//   node scripts/verify/unit-host-a-panel.mjs
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { SECTORS } from '../data/sector-pages.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const read = (p) => readFileSync(join(ROOT, p), 'utf8')
let fails = 0
const check = (n, ok, d = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  <- ' + String(d).slice(0, 300))); if (!ok) fails++ }
const text = (h) => h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ')
const html = read('public/host-a-panel.html'), t = text(html), partner = read('public/partner.html'), wp = read('public/white-papers.html'), js = read('public/js/host-panel.js')
const g = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => JSON.parse(m[1])['@graph'])

check('one h1, title, description, canonical, a card under 300 KB', (html.match(/<h1[\s>]/g) || []).length === 1 && /<title>[^<]{20,80}<\/title>/.test(html) && /<meta name="description" content="[^"]{60,200}">/.test(html) && html.includes('<link rel="canonical" href="https://bharataiinnovation.com/host-a-panel">') && readFileSync(join(ROOT, 'public/images/og/host-a-panel.jpg')).length < 300 * 1024)
check('says when and where', t.includes('28 and Thursday 29 July 2027') && t.includes('Bharat Mandapam'))

// The price, the passes and the names are the ones the partner page sells.
const card = (name) => { const at = partner.indexOf(`<h4>${name}</h4>`); return partner.slice(at, partner.indexOf('</article>', at)) }
const price = (name) => (card(name).match(/class="pv-price">(₹[^<]+?) <small>\+ GST/) || [])[1]
const own = [...html.matchAll(/<p class="hp-price"><b>([^<]+)<\/b> \+ GST<\/p>/g)].map((m) => m[1])
check('both prices are the partner page\'s', own.length === 2 && own[0] === price('AI Leadership Panel') && own[1] === price('Leaders Round Table'), own.join() + ' / ' + price('AI Leadership Panel') + ' / ' + price('Leaders Round Table'))
check('every ₹ on the page is that price', [...t.matchAll(/₹[\d.,]+ ?(?:Lakhs?|Cr|crore)?/g)].every((m) => m[0].trim() === own[0]))
check('the structured price is the printed one', g.find((n) => n['@type'] === 'Service').hasOfferCatalog.itemListElement.every((o) => '₹' + o.priceSpecification.price / 100000 + ' Lakhs' === own[0] && o.priceSpecification.valueAddedTaxIncluded === false))
check('the passes are the partner page\'s', /5 VIP \+ 10 Delegate passes/.test(card('AI Leadership Panel')) && t.includes('5 VIP Passes and 10 Delegate Passes'))

// The three hosts, as the white papers record them.
const films = g.filter((n) => n['@type'] === 'VideoObject')
for (const host of ['Jade Global', 'EXENI', 'Assessfy']) {
  const f = films.find((x) => x.name.endsWith('hosted by ' + host))
  const id = f && f.embedUrl.split('/').pop()
  check(`${host}: its panel is there, with the recording and its white paper`, f && wp.includes(id) && html.includes(`https://www.youtube.com/watch?v=${id}`) && t.includes(host))
}
check('three hosts, no fourth', films.length === 3 && (html.match(/class="hp-case"/g) || []).length === 3)
check('each paper link names a paper on /white-papers', [...html.matchAll(/\/white-papers#(paper-[a-z0-9-]+)/g)].every((m) => wp.includes(`id="${m[1]}"`)))

check('speaking stays free, and the page says hosting is something else', /Speaking at Bharat AI Innovation is free/.test(t) && html.includes('/conference#speak'))
check('no claim nobody can back: size, backing, a minister at the table, a sure place', !/largest|number one|5,000|in the room|backed by|supported by|guarantee|\bminister/i.test(t), t.match(/largest|number one|5,000|in the room|backed by|supported by|guarantee|\bminister/i)?.[0])
const faq = g.find((n) => n['@type'] === 'FAQPage')
check('every visible question is in the structured data', [...html.matchAll(/<summary>([^<]+?) <i/g)].length >= 5 && [...html.matchAll(/<summary>([^<]+?) <i/g)].every((m) => faq.mainEntity.some((q) => q.name === m[1].replace(/&amp;/g, '&'))))

// The form.
const themes = JSON.parse(html.match(/id="hp-themes">([\s\S]*?)<\/script>/)[1])
check('every sector can be chosen, with its own questions as suggestions', SECTORS.every((s) => html.includes(`<option value="${s.slug}">`) && themes[s.slug].length === s.themes.length))
check('every field has a label', [...html.slice(html.indexOf('id="hp-form"'), html.indexOf('</form>')).matchAll(/<(?:input|select|textarea)[^>]*\bid="([^"]+)"/g)].every((m) => html.includes(`for="${m[1]}"`) || new RegExp(`<label[^>]*><input id="${m[1]}"`).test(html)))
check('it goes to the enquiry desk as a sponsorship enquiry', js.includes("fetch('/api/inquiries'") && js.includes("inquiry_type: 'sponsorship'"))
check('nothing is sent before a proposal is complete', js.indexOf("return fail('Please enter a theme") < js.indexOf("fetch('/api/inquiries'"))

// The ways in.
check('/partner: both packages lead here, with the format chosen', partner.includes('/host-a-panel?format=round-table') && partner.includes('/host-a-panel?format=panel#proposal'))
check('/sectors leads here', read('public/sectors.html').includes('href="/host-a-panel'))
check('the menu has it under Take part, in both languages', /id="nav-drop-take-part"[\s\S]*?href="\/host-a-panel"[\s\S]*?id="nav-drop-visit"/.test(read('public/index.html')) && read('public/delhi-hi.html').includes('href="/host-a-panel"'))
console.log(fails ? fails + ' FAILED' : 'all passed')
process.exit(fails ? 1 : 0)
