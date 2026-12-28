// Unit: the /government page's rules, each on its own, no browser and no server (5 Nov
// 2026). The nomination form's own script runs in node:vm (government-world.mjs); the
// page's words, the people it names and the menu are read from the shipped files.
// Run:  node scripts/verify/unit-government.mjs
import { existsSync, readdirSync, statSync } from 'node:fs';
import { GOOD, openPage, read } from './government-world.mjs';

let fails = 0;
const check = (n, ok, d = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  <- ' + d)); if (!ok) fails++; };

// ---- what the form refuses, with the words the person sees, under the box ----
const refusals = [
  ['no Ministry', { org: '  ' }, 'Ministry', 'gv-org'],
  ['no initiative', { initiative: '' }, 'name of the initiative', 'gv-initiative'],
  ['no description', { about: '   ' }, 'describe', 'gv-about'],
  ['no officer', { name: '' }, 'officer’s name', 'gv-name'],
  ['no designation', { designation: '' }, 'designation', 'gv-designation'],
  ['no email', { email: '' }, 'email address', 'gv-email'],
  ['email without a domain', { email: 'asha@' }, 'email address', 'gv-email'],
  ['email with a space', { email: 'as ha@example.gov.in' }, 'email address', 'gv-email'],
  ['no contact number', { phone: '' }, 'contact number', 'gv-phone'],
  ['a short contact number', { phone: '12345' }, 'at least 10 digits', 'gv-phone'],
];
for (const [what, change, words, box] of refusals) {
  const p = openPage();
  const r = await p.submit({ ...GOOD, ...change });
  check(`refused, ${what}: says so, marks the box, sends nothing`, r.error.includes(words) && !r.done && p.sent.length === 0 && p.focused.id === box && p.els[box].attrs['aria-invalid'] === 'true', JSON.stringify(r));
  check(`refused, ${what}: the message stands under that box`, p.moved()?.under === box, JSON.stringify(p.moved()));
}
{
  const p = openPage();
  await p.submit({ ...GOOD, name: '' });
  const r = await p.submit(GOOD);
  check('fixing the box clears the mark and sends', r.done && !('aria-invalid' in p.els['gv-name'].attrs) && p.sent.length === 1, JSON.stringify(r));
}

// ---- what it sends ----
{
  const p = openPage();
  const r = await p.submit({ ...GOOD, email: ' asha.rao@example.gov.in ', org: ' Ministry of Tribal Affairs ' }, ['Live Demonstration', 'Exhibition Pavilion']);
  const b = r.body;
  check('filed as a government enquiry', r.done && b.inquiry_type === 'government', JSON.stringify(b));
  check('the subject names Delhi 2027 and the initiative', b.subject === 'Delhi 2027 · Govt AI · Adi Vaani', b.subject);
  check('the officer is the person, the Ministry the organisation, spaces trimmed', b.name === 'Asha Rao' && b.email === 'asha.rao@example.gov.in' && b.organization === 'Ministry of Tribal Affairs' && b.phone === GOOD.phone, JSON.stringify(b));
  for (const [what, words] of [['the initiative', 'Initiative: Adi Vaani'], ['the description', 'Translates tribal languages'], ['the officer and designation', 'Asha Rao, Deputy Secretary'], ['every format chosen', 'Live Demonstration, Exhibition Pavilion']]) {
    check(`the message carries ${what}`, b.message.includes(words), b.message);
  }
  check('Admin can read the details beside it', b.metadata.initiative === 'Adi Vaani' && b.metadata.designation === 'Deputy Secretary' && b.metadata.formats === 'Live Demonstration, Exhibition Pavilion' && b.metadata.page === '/government', JSON.stringify(b.metadata));
  check('the thank-you names the officer and the email', p.els['gv-done-text'].textContent.includes('Asha Rao') && p.els['gv-done-text'].textContent.includes('asha.rao@example.gov.in') && p.els['gv-form'].hidden === true, p.els['gv-done-text'].textContent);
}
{
  const r = await openPage().submit(GOOD);
  check('no format chosen is fine, and says so', r.done && r.body.metadata.formats === 'Not chosen' && r.body.message.includes('Preferred format: Not chosen'), JSON.stringify(r.body));
}
{
  const p = openPage();
  const r = await p.submit({ ...GOOD, website: 'http://spam.example' });
  check('a bot filling the hidden box sees success and nothing is sent', r.done && p.sent.length === 0, JSON.stringify(r));
}
{
  const p = openPage({ search: '?utm_source=mail&utm_medium=email&utm_campaign=ministries&source=letter&junk=1' });
  const m = (await p.submit(GOOD)).body.metadata;
  check('where the visitor came from travels with it, and nothing else', m.utm_source === 'mail' && m.utm_medium === 'email' && m.utm_campaign === 'ministries' && m.source === 'letter' && !('junk' in m), JSON.stringify(m));
}

// ---- it never fails silently ----
{
  const p = openPage({ fetch: async () => ({ ok: false, json: async () => ({ error: 'Invalid inquiry type' }) }) });
  const r = await p.submit(GOOD);
  check('a server refusal is shown in its words, the form stays, the button comes back', r.error === 'Invalid inquiry type' && !r.done && p.els['gv-submit'].disabled === false && p.els['gv-submit'].innerHTML.includes('Send the nomination') && p.moved()?.under === 'the button', JSON.stringify(r));
}
{
  const p = openPage({ fetch: async () => { throw new TypeError('Failed to fetch'); } });
  const r = await p.submit(GOOD);
  check('no internet: says so in plain words, nothing lost', r.error.includes('check your internet') && !r.done && p.els['gv-about'].value === GOOD.about && p.els['gv-submit'].disabled === false, JSON.stringify(r));
}
{
  const p = openPage({ fetch: async () => ({ ok: false, json: async () => { throw new Error('not json'); } }) });
  const r = await p.submit(GOOD);
  check('a broken answer from the server still gives a message', r.error.includes('try again') && !r.done, JSON.stringify(r));
}

// ---- the page's words ----
const html = read('public/government.html');
const body = html.slice(html.indexOf('<body>')).replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const has = (words) => body.includes(words);
check('20 November 2026 really is a Friday, 21 a Saturday (the page gives the dates only)', new Date('2026-11-20T12:00:00Z').getUTCDay() === 5 && new Date('2026-11-21T12:00:00Z').getUTCDay() === 6);
// 24 Nov 2026: the page is for Delhi 2027; Mumbai is named only as the edition that was held.
check('the dates and the venue: Delhi 2027', has('28–29 July 2027') && has('Bharat Mandapam'));
check('the 1.4 billion line, in English and Hindi', has('1.4 billion') && body.includes('1.4 अरब') && body.includes('भारतवासियों'));
for (const theme of ['Better governance', 'Public policy', 'Citizens’ daily lives', 'Fighting corruption', 'Safety and security', 'Health', 'Women and child safety']) check(`names what the organiser asked for: ${theme}`, has(theme));
for (const f of ['Innovation Talk & Showcase', 'Keynote & Panel Discussion', 'Closed-Door Roundtable', 'Live Demonstration', 'Launch of a New Initiative', 'Government Pavilion', 'Government-Incubated Startups']) check(`offers: ${f}`, has(f));
check('the talk is 10 minutes', has('10 minutes on stage'));
check('the pavilion is for Ministries and Departments', has('For Ministries and Departments') && has('A dedicated space in the exhibition area during both days') && read('public/exhibition.html').includes('A dedicated space in the exhibition area for Ministries'));
check('the startups come from incubation centres under Ministries', has('For incubation centres under Ministries') && has('incubation centres'));
const formats = [...html.matchAll(/name="format" value="([^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, '&'));
check('the form offers both exhibition choices', formats.includes('Government Pavilion') && formats.includes('Incubated Startups Showcase'), formats.join(', '));
const links = [...html.matchAll(/data-format="([^"]+)"/g)].map((m) => m[1]);
check('each exhibition link names a box that exists', links.length >= 2 && links.every((l) => formats.includes(l)), links.join(', '));
const exh = read('public/exhibition.html');
check('/exhibition shows both, and sends people to the details', exh.includes('Government Pavilion') && exh.includes('Government-Incubated Startups') && (exh.match(/href="\/government#exhibition"/g) || []).length === 2 && html.includes('id="exhibition"'));
// 8 Dec 2026: the zones became Delhi's segments, kept in Admin -> Segments (scripts/lib/segments.mjs). 17 Dec 2026: 22 sectors + 3 pavilions = 25.
check('/exhibition’s sectors and pavilions come from Admin; the two are not counted among them', exh.includes('<!-- segments:start') && (exh.match(/class="zone-card/g) || []).length === 25 && !/class="zone-card[^"]*"[^>]*><h3>Government(-Incubated| Pavilion)/.test(exh));
check('complimentary means only what the organiser wrote', has('Complimentary for Secretary-level officers') && has('Complimentary · 60–90 minutes') && (body.match(/[Cc]omplimentary/g) || []).length === 3, (body.match(/[Cc]omplimentary/g) || []).length);
for (const s of ['Governance and Public Services', 'Agriculture and Rural Development', 'Healthcare and Social Welfare', 'Education, Skills and Science', 'Industry and Economic Development', 'Infrastructure and Environment', 'Digital Public Infrastructure and AI']) check(`names the sector: ${s}`, has(s));
check('the sectors have the organiser\'s heading, and are open to read', has('AI Opportunities Across Every Ministry and Govt Department') && has('We welcome initiatives across all sectors, including:') && !html.includes('gv-acc') && (html.split('<ul class="gv-secs">')[1] || '').split('</ul>')[0].split('<li').length - 1 === 7);
check('the closing line is the organiser\'s, word for word', has('Whether your Ministry has an AI solution already deployed, a successful pilot, an innovative use case or a new initiative under development, we welcome the opportunity to bring it to the national stage.'));
for (const a of ['grievance redressal', 'weather forecasting', 'disability inclusion', 'Indian languages', 'pharmaceuticals', 'smart cities', 'compute infrastructure', 'e-Courts', 'land records', 'AYUSH', 'atomic energy', 'MSMEs', 'renewable energy', 'responsible AI']) check(`keeps the organiser's detail: ${a}`, has(a));
check('the mail-merge placeholder from the letter did not come along', !/\{\{|\}\}|company\}/.test(body));
check('says plainly it is not a government event, and who runs it', has('Is this a government event?') && has('No. Bharat AI Innovation is organised by Aegis Knowledge Trust'));
// 16 Dec 2026, the organiser: government booths at the same sizes and prices as company booths.
// The only prices on the page are booth prices, and each matches /delhi-exhibit's form.
const dx = read('public/delhi-exhibit.html');
const sizes = [...html.matchAll(/<li><b>([^<]+)<\/b><span>([^<]+)<\/span><em>(₹[0-9,]+)<\/em><\/li>/g)].map((m) => m.slice(1));
check('the Government Pavilion lists five booth sizes', sizes.length === 5, sizes.map((s) => s[0]).join(', '));
for (const [name, dims, price] of sizes) check(`${name} is ${dims} at ${price} + GST, as on /delhi-exhibit`, dx.includes('>' + name + ', ' + dims + ' (') && dx.includes(name + ', ' + dims) && new RegExp(name + ', ' + dims.replace(/ /g, ' ') + ' \\([^)]*\\)[^,<]*, ' + price + ' \\+ GST').test(dx));
check('the startup booth price is /delhi-exhibit\'s', has('Startup Booth (1.5 × 1.5 m, ₹48,000 + GST)') && dx.includes('Startup Booth, 1.5 × 1.5 m (24 sq ft), ₹48,000 + GST'));
check('says the prices are plus GST', has('All prices are plus GST'));
const amounts = (body.match(/₹[0-9,]+/g) || []);
check('every price on the page is a booth price', amounts.every((a) => sizes.some((s) => s[2] === a) || a === '₹48,000'), amounts.join(' '));
const bodyNoPrices = body.replace(/₹[0-9,]+/g, '₹');
// Workshops for officers and state delegations (16 Dec 2026).
check('six workshops for government officers, and the form can ask for them', (html.split('<ul class="gv-ws">')[1] || '').split('</ul>')[0].split('<h3>').length - 1 === 6 && formats.includes('Workshops for Officers'));
check('names the four states that sent delegations to Mumbai 2026, and sends to the group form', ['Madhya Pradesh', 'Gujarat', 'Bihar', 'Maharashtra'].every((s) => has('Government of ' + s)) && html.includes('href="/conference#delegations"') && read('public/conference.html').includes('id="delegations"'));
const find = (html.split('<!-- gov-sectors:start -->')[1] || '').split('<!-- gov-sectors:end -->')[0];
check('Find your sector is drawn from Admin -> Segments, with examples', (find.match(/id="gov-sector-/g) || []).length >= 10 && (find.match(/class="gv-find-uses"/g) || []).length >= 10);
check('the sector examples name no Ministry', !/Ministry|Department of/i.test(find));
check('each sector nominates with its name', (find.match(/data-sector="/g) || []).length === (find.match(/id="gov-sector-/g) || []).length && html.includes('id="gv-sector"'));
for (const [what, re] of [['no government backing claim', /supported by|in association with|backed by|government partner|endorsed by|under the aegis/i], ['no price outside the booths', /\bINR\b|\bRs\b/], ['no "RSVP"', /RSVP/i], ['no "largest"', /largest/i], ['no attendance figure', /\d,\d{3}\+?|\d+\+ (attendees|delegates|visitors)/i], ['no long dash in the words', /—/]]) {
  check(what, !re.test(bodyNoPrices), (bodyNoPrices.match(re) || [])[0]);
}
const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
const faq = graph.find((g) => g['@type'] === 'FAQPage').mainEntity;
const shownQs = [...html.matchAll(/<summary>([^<]+?) <i/g)].map((m) => m[1]);
check('each question on the page has its answer in the search data', faq.length === shownQs.length && shownQs.every((q) => faq.some((f) => f.name === q)), shownQs.join(' | '));
check('no search-engine event or price of its own', !graph.some((g) => g['@type'] === 'Event' || 'offers' in g));

// ---- the people it names are still on the site, as what the page says they are ----
const home = read('public/mumbai.html');
const llms = read('public/llms.txt');
const count = (cls) => (html.split('<ul class="' + cls)[1] || '').split('</ul>')[0].split('<li>').length - 1;
// 24 Nov 2026: the organiser took the Ministers and the Government speakers lists off; the talks stay.
check('no Ministers list and no Government speakers list; the talks stay', !/gv-mins|gv-offs|>Ministers<\/h3>|>Government speakers<\/h3>/.test(html) && html.includes('Innovation Talk &amp; Showcase by</h3>'));
check('the talks are the five of the final programme (Dr. K. Mahesh dropped out, 13 Nov 2026; Shri Ravi Ranjan Singh joined after)', (html.match(/<article class="gv-talk/g) || []).length === 5);
for (const w of ['Prashant Mehra', 'Srinivas Kancharla Program Specialist', 'Office of the Principal Scientific Adviser to the Government of India', 'MANTHAN–UTTHAN', 'Ravi Ranjan Singh']) check(`the talks name: ${w}`, has(w));
for (const l of ['logo-psa.webp', 'logo-midc.webp', 'logo-agriculture-goi.webp', 'exhibitors/ministry-of-tribal-affairs.webp']) check(`shows the department's logo: ${l}`, html.includes('src="images/' + l + '"'));
{
  const conf = read('public/conference.html');
  const block = conf.slice(conf.indexOf('<!-- talks:start'), conf.indexOf('<!-- talks:end'));
  const gov = block.slice(block.indexOf('>Government</h3>'), block.indexOf('>Exhibitors</h3>'));
  const named = [...gov.matchAll(/<h4>([^<]+)<\/h4>/g)].map((m) => m[1]);
  check('/conference shows the five government talks first, in the organiser\'s order', named.join('|') === 'Ganesh Nagarajan|Dr. Kunal Khemnar (IAS)|Shri Ravi Ranjan Singh|Prashant Mehra|Srinivas Kancharla', named.join('|'));
  check('/conference shows each with its department\'s logo', ['exhibitors/ministry-of-tribal-affairs.webp', 'logo-agriculture-goi.webp', 'logo-midc.webp', 'logo-psa.webp'].every((l) => gov.includes('src="images/' + l + '"')));
  check('and nobody twice in that section', new Set(named).size === named.length, named.length);
}
check('Ganesh Nagarajan and Adi Vaani are in the talks list', has('Ganesh Nagarajan') && has('Adi Vaani') && /Ganesh Nagarajan.*Adi Vaani/.test(llms));
const hidden = read('scripts/data/hidden-speakers.md');
for (const gone of ['Rajiv Kumar', 'Nilesh Shah']) check(`${gone} (off the site) is not named here`, !has(gone) && (gone !== 'Nilesh Shah' || hidden.includes(gone)));

// ---- nothing it names is missing ----
const local = [...html.matchAll(/(?:src|href)="((?:\/|images\/|css\/|js\/)[^"#?]*)/g)].map((m) => m[1]).filter((u) => /\.[a-z0-9]+$/.test(u));
const missing = [...new Set(local)].filter((u) => !existsSync(new URL('../../public/' + u.replace(/^\//, ''), import.meta.url)));
check('every local file the page names exists', missing.length === 0, missing.join(', '));
const icons = [...new Set([...html.matchAll(/\bfa[sb]? (fa-[a-z0-9-]+)/g)].map((m) => m[1]))];
const subset = read('public/css/fa-subset.css');
const blank = icons.filter((i) => !subset.includes('.' + i + ':') && i !== 'fa-spin');
check('every icon used is in the icon font (a missing one shows blank)', blank.length === 0, blank.join(', '));
for (const f of ['governance-panel-820', 'governance-panel-1400']) {
  const kb = statSync(new URL(`../../public/images/government/${f}.webp`, import.meta.url)).size / 1024;
  check(`${f} is light enough for a phone (${Math.round(kb)} KB)`, kb < 150, kb);
}
check('the share card is under WhatsApp\'s 300 KB', statSync(new URL('../../public/images/og/government.jpg', import.meta.url)).size < 300 * 1024);
check('no photograph here shows another event\'s sponsors or a named past speaker', !/OMY_4001|577B0776|7C2A2823/.test(html));
check('past photographs are named as past', (body.match(/Data Science Congress, the predecessor to Bharat AI Innovation/g) || []).length === 3);

// ---- the tab on every page ----
const pages = readdirSync(new URL('../../public/', import.meta.url)).filter((f) => f.endsWith('.html'));
const withMenu = pages.filter((f) => read('public/' + f).includes('class="nav-menu"'));
check('at least 22 pages carry the menu', withMenu.length >= 22, withMenu.length);
// 16 Dec 2026: Government is a top tab of its own in the grouped menu, between Exhibit and Take part
// (the fourth since Sectors joined on 28 Dec 2026).
const badMenu = withMenu.filter((f) => {
  const s = read('public/' + f);
  const menu = s.slice(s.indexOf('class="nav-menu"'), s.indexOf('nav-toggle'));
  const tops = [...menu.matchAll(/class="nav-top[^"]*"[^>]*>([^<]+)</g)].map((m) => m[1]);
  const at = tops.findIndex((t) => t === 'Government' || t === 'सरकार');
  return (menu.match(/href="\/government"/g) || []).length !== 1 || at !== 3 || !/<a href="\/government" class="nav-top[^"]*"[^>]*>(Government|सरकार)<\/a>/.test(menu);
});
check('every menu has Government once, as its own tab between Exhibit and Take part', badMenu.length === 0, badMenu.join(', '));
check('Government is the current tab only on its own page', html.includes('<a href="/government" class="nav-top active" aria-current="page">Government</a>') && withMenu.filter((f) => f !== 'government.html' && read('public/' + f).includes('href="/government" class="nav-top active"')).length === 0);
// the 3D floor carries only the menu's own rules (scripts/delhi-floor/site.py), not style.css
const versions = new Set(withMenu.filter((f) => f !== 'delhi-floor.html').map((f) => (read('public/' + f).match(/style\.css\?v=(\w+)/) || [])[1]));
check('one stylesheet version on every page, the new menu\'s', versions.size === 1 && !versions.has('20261105'), [...versions].join(', '));
check('the service worker stores that same version', read('public/sw.js').includes(`'/css/style.css?v=${[...versions][0]}'`));

// ---- found by search engines and AI crawlers, and Admin knows the type ----
check('in the sitemap', read('public/sitemap.xml').includes('<loc>https://bharataiinnovation.com/government</loc>'));
check('in llms.txt, not called a government event', /\[Government\]\(https:\/\/bharataiinnovation\.com\/government\).*not a government event/.test(llms));
const src = read('src/index.tsx');
check('the worker accepts the type', /INQUIRY_TYPES = \[[^\]]*'government'/.test(src));
// Since 12 Nov 2026 the Inquiries screen is its own file (public/js/admin-inquiries.js).
check('Admin labels the type', /government:\s*\{ label: 'Government', icon: 'fa-building-columns'/.test(read('public/js/admin-inquiries.js')));

console.log(fails ? `\n${fails} failed` : '\nall passed');
process.exit(fails ? 1 : 0);
