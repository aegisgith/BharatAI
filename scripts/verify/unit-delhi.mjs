// Unit: the Delhi 2027 page's rules, each on its own, no browser and no server (5 Nov
// 2026). The form's own script runs in node:vm (delhi-world.mjs); the page's facts, the
// calendar file and the menu are read from the shipped files.
// Run:  node scripts/verify/unit-delhi.mjs
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { openPage, read } from './delhi-world.mjs';

let fails = 0;
const check = (n, ok, d = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  <- ' + d)); if (!ok) fails++; };
const GOOD = { name: 'Priya Sharma', email: 'priya@example.com', phone: '98765 43210', org: 'Example Ltd', job: 'CTO', city: 'New Delhi' };

// ---- what the form refuses, with the words the person sees ----
const refusals = [
  ['no name', 'attend', { ...GOOD, name: '   ' }, 'your name', 'dl-name'],
  ['no email', 'attend', { ...GOOD, email: '' }, 'check your email', 'dl-email'],
  ['email without a domain', 'attend', { ...GOOD, email: 'priya@' }, 'check your email', 'dl-email'],
  ['email with a space', 'attend', { ...GOOD, email: 'pri ya@example.com' }, 'check your email', 'dl-email'],
  ['Exhibit with no mobile', 'exhibit', { ...GOOD, phone: '' }, 'mobile number', 'dl-phone'],
  ['Sponsor with no mobile', 'sponsor', { ...GOOD, phone: '' }, 'mobile number', 'dl-phone'],
  ['Exhibit with a short mobile', 'exhibit', { ...GOOD, phone: '12345' }, 'mobile number', 'dl-phone'],
  ['Attend with a short mobile typed', 'attend', { ...GOOD, phone: '12345' }, 'at least 10 digits', 'dl-phone'],
  ['free pass with no mobile', 'attend', { ...GOOD, phone: '' }, 'mobile number', 'dl-phone'],
  ['free pass with no organisation', 'attend', { ...GOOD, org: ' ' }, 'organisation', 'dl-org'],
  ['free pass with no designation', 'attend', { ...GOOD, job: '' }, 'designation', 'dl-job'],
  ['free pass with no city', 'attend', { ...GOOD, city: '' }, 'city', 'dl-city'],
  ['Speak with a short mobile typed', 'speak', { ...GOOD, phone: '123' }, 'at least 10 digits', 'dl-phone'],
];
for (const [what, interest, input, words, box] of refusals) {
  const p = openPage();
  p.choose(interest);
  const r = await p.submit(input);
  check(`refused, ${what}: says so, marks the box, sends nothing`, r.error.includes(words) && !r.done && p.sent.length === 0 && p.focused.id === box && p.els[box].attrs['aria-invalid'] === 'true', JSON.stringify(r));
}

// ---- what it accepts, and how each choice is filed ----
const filed = { exhibit: ['exhibition', 'Exhibit'], sponsor: ['sponsorship', 'Sponsor'], speak: ['speaking', 'Speak'] };
for (const [interest, [type, label]] of Object.entries(filed)) {
  const p = openPage();
  p.choose(interest);
  const r = await p.submit(GOOD);
  check(`${label}: filed as ${type}, subject "Delhi 2027 · ${label}"`, r.done && r.url === '/api/inquiries' && r.body?.inquiry_type === type && r.body.subject === 'Delhi 2027 · ' + label && r.body.metadata.interest === interest && r.body.metadata.edition === 'delhi-2027' && r.body.message.includes('Bharat Mandapam'), JSON.stringify(r.body));
}
{
  const p = openPage();
  p.choose('speak');
  const r = await p.submit({ name: 'Priya Sharma', email: ' priya@example.com ', phone: '', org: '' });
  check('Speak with no mobile or organisation is fine, spaces trimmed', r.done && r.body.email === 'priya@example.com' && r.body.phone === '', JSON.stringify(r));
  check('the thank-you for a Speak enquiry promises a call back, not a pass', p.els['dl-done-title'].textContent === 'We have your details' && p.els['dl-done-text'].textContent.includes('Priya.') && p.els['dl-done-text'].textContent.includes('priya@example.com') && !/pass/i.test(p.els['dl-done-text'].textContent) && p.els['dl-form'].hidden === true, p.els['dl-done-text'].textContent);
}
{
  const p = openPage();
  const r = await p.submit({ ...GOOD, name: '  Priya Sharma ', email: ' priya@example.com ', phone: ' 98765 43210 ', city: ' New Delhi ' });
  check('Attend is a registration: the free pass route, every box sent, spaces trimmed', r.done && r.url === '/api/delhi/register' && r.body.name === 'Priya Sharma' && r.body.email === 'priya@example.com' && r.body.mobile === '98765 43210' && r.body.company === 'Example Ltd' && r.body.job_title === 'CTO' && r.body.city === 'New Delhi', JSON.stringify(r));
  check('the thank-you says waitlisted, names the pass and the email, and promises no pass yet', p.els['dl-done-title'].textContent === 'You are waitlisted' && p.els['dl-done-text'].textContent.includes('Priya.') && p.els['dl-done-text'].textContent.includes('You are waitlisted for a free Visitor Pass') && p.els['dl-done-text'].textContent.includes('priya@example.com') && p.els['dl-done-text'].textContent.includes('when your pass is confirmed') && !p.els['dl-done-text'].textContent.includes('is confirmed,'), p.els['dl-done-text'].textContent);
}
{
  const p = openPage({ fetch: async () => ({ ok: true, json: async () => ({ success: true, already: true }) }) });
  const r = await p.submit(GOOD);
  check('already on the list: told so kindly, not an error', r.done && !r.error && p.els['dl-done-title'].textContent === 'You are already waitlisted', JSON.stringify(r));
}
{
  const p = openPage();
  const r = await p.submit({ ...GOOD, website: 'http://spam.example' });
  check('a bot filling the hidden box sees success and nothing is sent', r.done && p.sent.length === 0, JSON.stringify(r));
}

// ---- the mobile's hint, the choice carried in by a link ----
{
  const p = openPage();
  check('a free pass asks for the mobile, with no "(optional)" beside it', p.els['dl-phone-hint'].textContent === '' && p.els['dl-org-hint'].textContent === '', p.els['dl-phone-hint'].textContent);
  check('the page opens on the free-pass waiting list, with designation and city showing', p.els['dl-form-title'].innerHTML.includes('free-pass waiting list') && p.els['dl-submit'].innerHTML.includes('Join the waiting list') && p.els['dl-job-box'].hidden === false && p.els['dl-city-box'].hidden === false);
  p.choose('sponsor');
  check('mobile says the team will call for Sponsor', p.els['dl-phone-hint'].textContent.includes('call you'), p.els['dl-phone-hint'].textContent);
  check('Sponsor is a talk with the team: no pass words, designation and city put away', !p.els['dl-form-title'].innerHTML.includes('free-pass') && p.els['dl-submit'].innerHTML.includes('Send') && p.els['dl-job-box'].hidden === true && p.els['dl-city-box'].hidden === true && p.els['dl-org-hint'].textContent === '(optional)');
  p.choose('speak');
  check('and is optional for Speak', p.els['dl-phone-hint'].textContent === '(optional)', p.els['dl-phone-hint'].textContent);
  p.choose('attend');
  check('and back to the pass, the boxes return', p.els['dl-submit'].innerHTML.includes('Join the waiting list') && p.els['dl-job-box'].hidden === false);
}
check('?interest=exhibit opens on Exhibit', openPage({ search: '?interest=exhibit' }).interest() === 'exhibit');
check('an unknown ?interest= is ignored', openPage({ search: '?interest=<b>x' }).interest() === 'attend');
{
  const p = openPage({ links: ['sponsor'] });
  p.links[0].listeners.click();
  check('a link marked data-interest chooses it', p.interest() === 'sponsor', p.interest());
}
{
  const p = openPage({ search: '?utm_source=linkedin&utm_medium=post&utm_campaign=delhi&source=mail&junk=1' });
  const r = await p.submit(GOOD);
  check('where the visitor came from travels with the enquiry, and nothing else', r.body.metadata.utm_source === 'linkedin' && r.body.metadata.utm_medium === 'post' && r.body.metadata.utm_campaign === 'delhi' && r.body.metadata.source === 'mail' && !('junk' in r.body.metadata), JSON.stringify(r.body.metadata));
}

// ---- it never fails silently ----
{
  const p = openPage({ fetch: async () => ({ ok: false, json: async () => ({ error: 'Name and email are required' }) }) });
  const r = await p.submit(GOOD);
  check('a server refusal is shown in its words, the form stays, the button comes back', r.error === 'Name and email are required' && !r.done && p.els['dl-submit'].disabled === false && p.els['dl-submit'].innerHTML.includes('Join the waiting list'), JSON.stringify(r));
}
{
  const p = openPage({ fetch: async () => { throw new TypeError('Failed to fetch'); } });
  const r = await p.submit(GOOD);
  check('no internet: says so in plain words, nothing lost', r.error.includes('check your internet') && !r.done && p.els['dl-name'].value === GOOD.name && p.els['dl-submit'].disabled === false, JSON.stringify(r));
}
{
  const p = openPage({ fetch: async () => ({ ok: false, json: async () => { throw new Error('not json'); } }) });
  const r = await p.submit(GOOD);
  check('a broken answer from the server still gives a message', r.error.includes('try again') && !r.done, JSON.stringify(r));
}

// ---- Save the date ----
{
  const a = openPage({ userAgent: 'Mozilla/5.0 (Linux; Android 14)' });
  const href = a.els['dl-save-date'].href;
  check('Android opens Google Calendar on the right days and place', href.startsWith('https://calendar.google.com/') && href.includes('dates=20270728/20270730') && decodeURIComponent(href).includes('Bharat Mandapam') && !('download' in a.els['dl-save-date'].attrs), href);
  check('the thank-you button does the same', a.els['dl-save-date-2'].href === href);
  check('an iPhone keeps the calendar file', openPage().els['dl-save-date'].href === '/delhi-2027.ics');
}
{
  const ics = read('public/delhi-2027.ics');
  check('calendar file: CRLF line ends, as the format needs', ics.split('\n').every((l, i, all) => i === all.length - 1 || l.endsWith('\r')));
  check('calendar file: 28 and 29 July 2027 (the end date is the day after)', ics.includes('DTSTART;VALUE=DATE:20270728\r\n') && ics.includes('DTEND;VALUE=DATE:20270730\r\n'));
  check('calendar file: the venue, commas escaped', ics.includes('LOCATION:Bharat Mandapam\\, Pragati Maidan\\, New Delhi\r\n'));
}

// ---- the page's facts ----
const html = read('public/index.html');
const body = html.slice(html.indexOf('<body>')).replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' ');
check('28 July 2027 really is a Wednesday, 29 July a Thursday', new Date('2027-07-28T12:00:00Z').getUTCDay() === 3 && new Date('2027-07-29T12:00:00Z').getUTCDay() === 4);
check('the page says Wednesday 28 and Thursday 29 July 2027', body.includes('Wednesday 28 and Thursday 29 July 2027'));
check('the venue is named, nothing is left "to be announced"', body.includes('Bharat Mandapam') && !/to be announced|\bTBA\b/i.test(html));
// Prices are on the page now (6 Nov 2026), so they are left out before looking for a crowd figure.
const unpriced = body.replace(/₹[\d,.]+/g, '');
for (const [what, re] of [['no "RSVP"', /RSVP/i], ['no "largest"', /largest/i], ['no attendance figure', /\d,\d{3}\+?|\d+\+ (attendees|delegates|visitors)/i], ['no government backing claim', /MeitY|supported by|in association with|backed by/i], ['no long dash in the words', /—/]]) {
  check(what, !re.test(unpriced), (unpriced.match(re) || [])[0]);
}
const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
const ev = graph.find((g) => g['@type'] === 'Event');
check('search-engine event data: dates and venue', ev.startDate === '2027-07-28' && ev.endDate === '2027-07-29' && ev.location.name === 'Bharat Mandapam' && ev.location.address.addressLocality === 'New Delhi');
// 24 Nov 2026, the organiser: no price on the home page; it is about the vision, the plan and the ways to take part.
check('search-engine event data offers the passes, with no price, at /delhi-register', ev.offers['@type'] === 'Offer' && !('lowPrice' in ev.offers) && !('highPrice' in ev.offers) && ev.offers.url.endsWith('/delhi-register'), JSON.stringify(ev.offers));
check('no price anywhere on the home page', !/₹|&#8377;|Lakhs?\b|\bCr\b|\+ 18% GST/.test(html.replace(/<script[\s\S]*?<\/script>/g, '')), (html.match(/₹[^<]{0,20}|Lakhs?/) || [])[0]);
check('the vision, the Government AI Showcase, India and the world and the ways to take part are on it', ['id="vision"', 'id="government"', 'id="international"', 'id="take-part"'].every((x) => html.includes(x)) && body.includes('Embassies, high commissions') && body.includes('improve governance'));
check('"Tell me first" and "first to know" are gone from the page', !/tell me first|first to know/i.test(html));
// 24 Nov 2026: the passes section moved to /delhi-register, so four buttons, not five.
check('every Get your pass button goes to the pass form, where the prices are', [...html.matchAll(/<a ([^>]*)>Get your pass/g)].length === 4 && [...html.matchAll(/<a ([^>]*)>Get your pass/g)].every((m) => m[1].includes('href="/delhi-register')));
check('the free pass is still offered: Attend on the form, and the questions point to it; no passes section', /name="interest" value="attend" checked/.test(html) && /The free Visitor Pass is exhibition only[^<]*<a href="#updates"/.test(html) && !html.includes('id="passes"'));
check('the page gives Mumbai\'s rule for the free pass, calls it a waiting list, and says the two events are separate', body.includes('Exhibition only, entry by time slot') && body.includes('join the waiting list') && body.includes('free-pass waiting list') && !/Register free|join the waitlist/.test(html) && body.includes('A pass for one does not cover the other'));
check('the form asks for all six: name, email, mobile, organisation, designation, city', ['dl-name', 'dl-email', 'dl-phone', 'dl-org', 'dl-job', 'dl-city'].every((id) => html.includes('id="' + id + '"')));
check('search data no longer says passes are closed', !JSON.stringify(graph).includes('Not yet.') && JSON.stringify(graph).includes('free Visitor Pass'));
const faq = graph.find((g) => g['@type'] === 'FAQPage').mainEntity;
const visibleQs = (html.match(/<summary>/g) || []).length;
check('one answer in the search data for each question on the page', faq.length === visibleQs, faq.length + ' / ' + visibleQs);
check('thirteen questions, the new ones included (who it is for, the passes, the team, the app, who has spoken, getting there, hotels, visas)', visibleQs === 13 && ['Who is it for?', 'What does each pass include?', 'Can I book passes for my team?', 'Will there be an app to meet people?', 'Who has spoken at your events before?', 'How do I get to Bharat Mandapam?', 'Where can I stay?', 'Can you help with a visa?'].every((q) => body.includes(q)), visibleQs);

// ---- How to participate, right under the hero. 17 Dec 2026: first who you are, then the ways that fit:
// two panels, attend (four ways) and organisation (four ways + media and embassies), each way one link ----
{
  const a = html.indexOf('id="how-to-participate"');
  const how = a < 0 ? '' : html.slice(a, html.indexOf('</section>', a));
  const panel = (id) => { const i = how.indexOf('id="' + id + '"'); return i < 0 ? '' : how.slice(i, how.indexOf('</article>', i)); };
  const you = panel('hw-attend');
  const org = panel('take-part');
  const ways = (p) => [...p.matchAll(/<a class="hw-opt" href="([^"]+)"[^>]*><b>([^<]+)<\/b><span>([^<]+)<\/span><span class="hw-go">([^<]+)<\/span><\/a>/g)].map((m) => ({ href: m[1], name: m[2], what: m[3], go: m[4] }));
  const yw = ways(you), ow = ways(org);
  check('How to participate sits right under the hero, before the PM\'s words', a > html.indexOf('class="dl-hero"') && a < html.indexOf('id="pm-vision"'));
  check('How to participate: two panels, attend first, then the organisation (which keeps the #take-part address for old links)', how.split('<article class="hw-door').length - 1 === 2 && you && org && how.indexOf('id="hw-attend"') < how.indexOf('id="take-part"') && html.split('id="take-part"').length === 2);
  check('the attend panel: the exhibition, the conference, students and faculty, speaking; then Get your pass', yw.map((w) => w.name).join('|') === 'Visit the exhibition|Attend the conference|Students and faculty|Speak on stage' && /class="btn btn-primary">Get your pass<\/a>/.test(you), yw.map((w) => w.name).join('|'));
  check('the organisation panel: booths, sponsorship, startups, government; media and embassies in one line; then Talk to our team', ow.map((w) => w.name).join('|') === 'Exhibit with a booth|Sponsor or partner|Startups|Government' && /data-item="Media Partner"/.test(org) && /data-item="Country pavilion or delegation"/.test(org) && /class="btn btn-secondary">Talk to our team<\/a>/.test(org), ow.map((w) => w.name).join('|'));
  // 17 Dec 2026, the organiser: "too much text": one short line per way (phones show only the name and the action)
  check('each way says what it gets you in one short line, and has one action', [...yw, ...ow].every((w) => w.what.length >= 25 && w.what.length <= 70 && w.go.length > 4), [...yw, ...ow].map((w) => w.what.length).join(','));
  check('the ways go where they did: the waiting list, the pass page, the Academic Pass, the talk form, the booth form, /partner, the Startup Pod, /government', [...yw, ...ow].map((w) => w.href).join(' ') === '#updates /delhi-register?source=home-how /delhi-register?source=home-how#academic /conference#speak /delhi-exhibit?source=home-how /partner#delhi /delhi-exhibit?booth=Startup%20Pod /government', [...yw, ...ow].map((w) => w.href).join(' '));
  check('Government includes the public sector companies', org.includes('Ministries, departments and public sector companies'));
  check('no icons, no prices and no partnership tier names in How to participate; no three-step strip', !/<i class="fa|₹|Rs\.? ?\d|GST|price|Title Partner|Associate Partner|Innovation Partner|Enterprise Booth|hw-steps/i.test(how));
  check('the old Take part photo tiles are gone (folded into the organisation panel)', !html.includes('tp-tile') && !html.includes('class="dl-take'));
  check('short panels: no jump links on top and no extra "For ..." line under the headings', !html.includes('hw-pick') && !html.includes('hw-door-for'));
}

// ---- 7 Dec 2026: one button in the hero, what the pass gets you, Mumbai under the PM's words ----
const hero = html.slice(html.indexOf('class="dl-hero"'), html.indexOf('</section>', html.indexOf('class="dl-hero"')));
check('the hero has one button, Get your pass; booths, partners and speakers go through Take part', (hero.match(/class="btn /g) || []).length === 1 && /<a [^>]*class="btn [^"]*"[^>]*>Get your pass/.test(hero) && hero.includes('<a href="#how-to-participate">How to participate</a>'), (hero.match(/class="btn [^"]*"[^>]*>[^<]*/g) || []).join(' | '));
// 10 Dec 2026, the organiser: "on home page remove this" (the What a Delegate Pass gets you box under the button)
check('no "What a Delegate Pass gets you" box under the button, and no price in the hero', !html.includes('Delegate Pass gets you') && !html.includes('dl-gets') && !/₹|&#8377;|GST/.test(hero));
// 10 Dec 2026 (design review, the organiser: "make it live"): Delhi first. The vision and the programme come straight
// after the PM's words; Before Delhi, Mumbai follows them, then the Government AI Showcase
check('Delhi first: the PM\'s words, the vision, the programme, then Before Delhi, Mumbai', html.indexOf('id="pm-vision"') < html.indexOf('id="vision"') && html.indexOf('id="vision"') < html.indexOf('id="programme"') && html.indexOf('id="programme"') < html.indexOf('id="mumbai"') && html.indexOf('id="mumbai"') < html.indexOf('id="government"') && (html.match(/id="mumbai"/g) || []).length === 1);
const record = JSON.parse(read('scripts/data/mumbai-2026-speakers.json'));
const spoke = new Set(record.speakers.map((s) => s.name.replace(/^(Dr\.|Shri|Smt\.|Prof\.|Mr\.|Ms\.)\s+/i, '').replace(/\s*\(IAS\)/, '').toLowerCase()));
const faces = [...html.matchAll(/<li data-event="(mumbai|dsc)">[\s\S]*?<b>(.*?)<\/b>/g)].map((m) => ({ event: m[1], name: m[2].replace(/^(Dr\.|Shri|Smt\.|Prof\.|Justice)\s+/i, '').replace(/\s*\((IAS|Retd\.)\)/, '').toLowerCase() }));
check('who has spoken: 32 cards in three rows, Data Science Congress and Mumbai both', faces.length === 32 && faces.some((f) => f.event === 'dsc') && faces.some((f) => f.event === 'mumbai') && (html.match(/class="sp-row"/g) || []).length === 3, faces.length);
// 10 Dec 2026, the organiser: "can we have speakers in this format, and logo of their company on top left corner of the photo"
const spCards = [...html.matchAll(/<li data-event="(?:mumbai|dsc)"><a class="sp-card" href="([^"]+)"><img class="sp-photo" [^>]*src="([^"]+)"[^>]*>(<span class="sp-logo[^"]*"[^>]*>.*?<\/span>)?<span class="sp-text"><b>(.*?)<\/b>/g)].map((m) => ({ href: m[1], src: m[2], chip: m[3] || '', name: m[4] }));
check('each card: a tall photo of its own, and a link that opens that person on /past-speakers', spCards.length === 32 && spCards.every((c) => /^images\/past-speakers\/cards\/[a-z-]+\.webp$/.test(c.src) && existsSync(new URL('../../public/' + c.src, import.meta.url)) && /^\/past-speakers\?q=[a-zA-Z.%0-9]+$/.test(c.href)) && new Set(spCards.map((c) => c.src)).size === 32, spCards.length + ' cards');
const logoFiles = spCards.map((c) => (c.chip.match(/src="([^"]+)"/) || [])[1]).filter(Boolean);
check('a logo at the top left for 30 of them, every logo file there; the then ministers carry their ministry (MeitY, MoSPI, Science and Technology; organiser, 10 Dec), a retired judge none', spCards.filter((c) => c.chip).length === 30 && logoFiles.every((f) => existsSync(new URL('../../public/' + f, import.meta.url))) && [['Shri Sanjay Dhotre', 'meity'], ['Shri Vijay Goel', 'mospi'], ['Shri Y. S. Chowdary', 'science-technology']].every(([n, l]) => spCards.some((c) => c.name === n && c.chip.includes('logos/' + l + '.webp'))) && spCards.some((c) => c.name === 'Justice B. N. Srikrishna (Retd.)' && !c.chip), spCards.filter((c) => c.chip).length + ' chips');
// 10 Dec 2026, the organiser: "for dr. juergen sh add creater of LSTM" (with Sepp Hochreiter, 1997: so co-creator)
check('Dr. Schmidhuber is named as co-creator of LSTM', html.includes('<b>Dr. Juergen Schmidhuber</b><span>AI pioneer, co-creator of LSTM. IDSIA and KAUST</span>'));
// 10 Dec 2026, the organiser: "osma fyad is not with yahoo" (he left in 2008) and "put tarik amin on home page he is big personality internationaly"
check('Dr. Fayyad is not shown as being with Yahoo!, and Tareq Amin of HUMAIN is among the first four of the world row', !html.includes('logos/yahoo.webp') && !html.includes('Chief Data Officer, Yahoo!') && spCards.findIndex((c) => c.name === 'Tareq Amin') === 2 && ['Jürgen Hase', 'Nikola Sucevic'].every((n) => spCards.some((c) => c.name === n)));
const unproven = faces.filter((f) => f.event === 'mumbai' && !spoke.has(f.name)).map((f) => f.name);
check('every Mumbai face is someone the record shows spoke (published and in the event photos, or confirmed)', unproven.length === 0, unproven.join(', '));
const notSeen = record.not_seen.map((n) => n.replace(/^(Dr\.|Shri|Smt\.|Prof\.|Mr\.|Ms\.)\s+/i, '').toLowerCase());
check('nobody the photos never showed is named as having spoken in Mumbai', !faces.some((f) => f.event === 'mumbai' && notSeen.includes(f.name)));
check('the line-up asks the next speakers in and points to every past speaker', html.includes('<a href="/conference#speak" class="btn btn-primary btn-lg">Speak in Delhi') && html.includes('<a href="/past-speakers" class="btn btn-ghost btn-lg">See all past speakers</a>'));
// 7 Dec 2026, the organiser: "remove this youtube video" (the 30-second Short) and "we should remove stage".
// 10 Dec 2026, the organiser: "we should embed a video". 11 Dec: "replace old video with this one for delhi edition https://www.youtube.com/watch?v=aJWuZ1jv3t4".
check('the old 30-second Short stays off the home page, and no video is in the search data', !html.includes('dl-film') && !html.includes('IoHVCGPxaLY') && !graph.some((g) => g['@type'] === 'VideoObject'));
{
  const mumbaiSec = html.slice(html.indexOf('id="mumbai"'), html.indexOf('</section>', html.indexOf('id="mumbai"')));
  const visionSec = html.slice(html.indexOf('id="vision"'), html.indexOf('</section>', html.indexOf('id="vision"')));
  check('the Delhi 2027 film sits in Our vision, under the paragraph; no video under "Before Delhi, Mumbai"', /dreams of 1\.4 billion Indians\.<\/p>\s*<div class="dl-video">\s*<a class="dl-video-play" href="https:\/\/www\.youtube\.com\/watch\?v=aJWuZ1jv3t4" data-yt="aJWuZ1jv3t4" target="_blank" rel="noopener noreferrer" aria-label="Play the video: Bharat AI Innovation, New Delhi 2027">/.test(visionSec) && !mumbaiSec.includes('dl-video') && !html.includes('6KT88evBU28') && (html.match(/class="dl-video"/g) || []).length === 1);
  check('nothing from YouTube loads with the page: our own cover picture, and the player is made only on a press', !html.includes('<iframe') && !/(src|href)="https:\/\/[^"]*(youtube-nocookie|ytimg)/.test(html) && visionSec.includes('src="images/video/delhi-2027-film-720.webp"') && html.includes("f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&playsinline=1';") && html.includes("f.title = 'Bharat AI Innovation, New Delhi 2027';") && html.includes("a.addEventListener('click'"));
  check('the cover pictures exist', ['images/video/delhi-2027-film-720.webp', 'images/video/delhi-2027-film.webp'].every((f) => existsSync(new URL('../../public/' + f, import.meta.url))));
}
// 10 Dec 2026, the organiser gave the hero paragraph word for word
check('the hero paragraph is the organiser\'s own wording', html.includes('<p class="dl-hero-desc">India’s B2B platform for AI. The government ministries and departments, enterprises and startups already running AI in production, the AI companies providing it, and the policymakers shaping it for empowering Bharat.</p>') && !html.includes('Two days at Bharat Mandapam, New Delhi.</p>'));
// 10 Dec 2026, later, the organiser: the date and venue under the Hindi title; on a phone the title on the photo and no paragraph
check('the date and venue come under the Hindi title, in plain case', hero.indexOf('class="hero-dateline"') > hero.indexOf('class="hero-title-hi"') && hero.indexOf('class="hero-dateline"') < hero.indexOf('class="dl-hero-desc"') && /\.dl-hero \.hero-dateline \{[^}]*text-transform: none;/.test(html));
check('on a phone the long paragraph is not shown, and the photos reach below the Hindi title', /@media \(max-width: 768px\) \{[^@]*\.dl-hero \.dl-hero-desc \{ display: none; \}/.test(html));
check('the vision ends with the organiser\'s sentence', html.includes('so that good ideas become real projects across India. Let us build AI that not only ignites but empowers the dreams of 1.4 billion Indians.</p>'));
// 21 Dec 2026, the organiser: he has confirmed, "announce it on home page below prime minister's photo"
{
  const cf = html.slice(html.indexOf('id="confirmed"'), html.indexOf('</section>', html.indexOf('id="confirmed"')));
  check('the Special Address banner comes right under the PM and above the vision', html.indexOf('id="confirmed"') > html.indexOf('id="pm-vision"') && html.indexOf('id="confirmed"') < html.indexOf('id="vision"'));
  check('the Special Address: Shri Shripad Yesso Naik, with both offices and his photo', cf.includes('<h3 id="sa-name">Hon’ble Shri Shripad Yesso Naik</h3>') && cf.includes('Minister of State, Power<br>Minister of State, New and Renewable Energy') && existsSync(new URL('../../public/images/shripad-naik-special-address.webp', import.meta.url)));
  // 23 Dec 2026, the organiser: Shri Chirag Paswan (Cabinet Minister) confirmed too; both ministers in the banner, the Cabinet Minister first
  for (const page of ['index.html', 'conference.html']) {
    const h = page === 'index.html' ? html : readFileSync(new URL('../../public/' + page, import.meta.url), 'utf8');
    const at = h.indexOf('id="confirmed"'), ban = h.slice(at, h.indexOf('</section>', at));
    check(page + ': the banner shows Shri Chirag Paswan first, then Shri Naik, with their photos', ban.indexOf('<h3>Hon’ble Shri Chirag Paswan</h3>') > 0 && ban.indexOf('<h3>Hon’ble Shri Chirag Paswan</h3>') < ban.indexOf('Shripad Yesso Naik</h3>') && ban.includes('Union Minister, Food Processing Industries') && ['chirag-paswan', 'shripad-naik'].every(f => existsSync(new URL('../../public/images/speakers-delhi/' + f + '.webp', import.meta.url))) && /"performer"[^\]]*Chirag Paswan/.test(h));
    check(page + ': Prof. Ajay Kumar Sood is the first of the cards, with his photo, and a performer', h.slice(h.indexOf('id="confirmed-speakers"')).indexOf('<h3>Prof. Ajay Kumar Sood</h3>') < h.slice(h.indexOf('id="confirmed-speakers"')).indexOf('<h3>Dr. Manish Gupta</h3>') && h.includes('<p class="cfs-role">Principal Scientific Adviser</p>') && existsSync(new URL('../../public/images/speakers-delhi/ajay-sood.webp', import.meta.url)) && /"performer"[^\]]*Ajay Kumar Sood/.test(h));
  }
  // 22 Dec 2026, the organiser: Dr. Manish Gupta and Dr. Rajkumar Upadhyay confirmed too; cards under the banner, home and conference
  for (const page of ['index.html', 'conference.html']) {
    const h = page === 'index.html' ? html : readFileSync(new URL('../../public/' + page, import.meta.url), 'utf8');
    const at = h.indexOf('id="confirmed-speakers"'), more = h.slice(at, h.indexOf('</section>', at));
    const bn = h.slice(h.indexOf('id="confirmed"'), h.indexOf('</section>', h.indexOf('id="confirmed"')));
    check(page + ': the "also confirmed" cards sit inside the confirmed section, under the ministers', at > h.indexOf('id="confirmed"') && h.lastIndexOf('<section', at) === h.lastIndexOf('<section', h.indexOf('id="confirmed"')) && at > h.indexOf('Shripad Yesso Naik</h3>'));
    check(page + ': each minister has the ministry name; no State Emblem (reserved for government by the 2005 Act), no Google logo', bn.includes('<strong>Ministry of Food Processing Industries</strong>') && bn.includes('<strong>Ministry of Power</strong><strong>Ministry of New and Renewable Energy</strong>') && !/emblem/i.test(bn.replace(/<!--[\s\S]*?-->/g, '')) && bn.includes('images/logo-psa.webp') && bn.includes('images/logo-cdot.webp') && !/google[^"]*\.(svg|png|webp)"[^>]*class="cfs-logo"|class="cfs-logo"[^>]*google/i.test(bn));
    check(page + ': Dr. Manish Gupta (Google DeepMind) and Dr. Rajkumar Upadhyay (C-DOT) with their photos, and both are performers', more.includes('<h3>Dr. Manish Gupta</h3>') && more.includes('Google DeepMind') && more.includes('<h3>Dr. Rajkumar Upadhyay</h3>') && more.includes('C-DOT') && ['manish-gupta-google', 'rajkumar-upadhyay'].every(f => existsSync(new URL('../../public/images/past-speakers/cards/' + f + '.webp', import.meta.url))) && /"performer"[^\]]*Manish Gupta[^\]]*Rajkumar Upadhyay/.test(h));
    // 29 Dec 2026, the organiser: Ms. Debjani Ghosh, NITI Aayog, after Prof. Sood; the Frontier Tech Hub logo, because the NITI Aayog logo carries the State Emblem
    check(page + ': Ms. Debjani Ghosh (NITI Aayog) stands after Prof. Sood, with the photo and the Frontier Tech Hub logo, and is a performer', more.indexOf('<h3>Prof. Ajay Kumar Sood</h3>') < more.indexOf('<h3>Ms. Debjani Ghosh</h3>') && more.indexOf('<h3>Ms. Debjani Ghosh</h3>') < more.indexOf('<h3>Dr. Manish Gupta</h3>') && more.includes('<p class="cfs-role">Distinguished Fellow</p><p class="cfs-org">NITI Aayog; Chief Architect, NITI Frontier Tech Hub</p>') && ['speakers-delhi/debjani-ghosh', 'logo-niti-frontier-tech-hub'].every(f => existsSync(new URL('../../public/images/' + f + '.webp', import.meta.url))) && /"performer"[^\]]*Debjani Ghosh/.test(h));
    // 24 Dec 2026, the organiser: Dr. Ashish Tendulkar, Dr. Abhijit Gangopadhyay and Bhupesh Daheria speak too; after the three guests
    check(page + ': Dr. Ashish Tendulkar, Dr. Abhijit Gangopadhyay and Bhupesh Daheria follow the guests, with photos and Aegis logos, and are performers', more.indexOf('<h3>Dr. Rajkumar Upadhyay</h3>') < more.indexOf('<h3>Dr. Ashish Tendulkar</h3>') && more.indexOf('<h3>Dr. Ashish Tendulkar</h3>') < more.indexOf('<h3>Dr. Abhijit Gangopadhyay</h3>') && more.indexOf('<h3>Dr. Abhijit Gangopadhyay</h3>') < more.indexOf('<h3>Bhupesh Daheria</h3>') && more.includes('<p class="cfs-role">Co-Founder and Chief of AI</p><p class="cfs-org">Aegis Super Intelligence Lab; Former AI lead, Google</p>') && (more.match(/<li class="cfs-card">/g) || []).length === 7 && ['speakers-delhi/abhijit-gangopadhyay', 'speakers-delhi/bhupesh-daheria', 'past-speakers/cards/ashish-tendulkar-mumbai', 'exhibitors/aegis-super-intelligence-lab', 'logo-aegis'].every(f => existsSync(new URL('../../public/images/' + f + '.webp', import.meta.url))) && /"performer"[^\]]*Rajkumar Upadhyay[^\]]*Ashish Tendulkar[^\]]*Abhijit Gangopadhyay[^\]]*Bhupesh Daheria/.test(h));
    // 29 Dec 2026, the organiser: "we should not use confirmed word, simple speaker only" (some accept subject to a later confirmation)
    check(page + ': the word "confirmed" is not said of a speaker', !/confirm/i.test(bn.slice(bn.indexOf('>') + 1).replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' ')) && !/Confirmed so far|speakers[^.<]{0,40}as they confirm/i.test(h.replace(/<!--[\s\S]*?-->/g, '')));
    check(page + ': the PM is not in the "also confirmed" cards', !/Modi|Prime Minister/.test(more.replace(/<!--[\s\S]*?-->/g, '')));
  }
  check('the PM is quoted, never listed as a speaker (not in the confirmed list, not a performer)', !/Modi|Prime Minister/.test(cf.replace(/<!--[\s\S]*?-->/g, '')) && !/"performer"[^\]]*Modi/.test(html));
}
check('the PM is named with his title, as the organiser asked on 10 Dec 2026', html.includes('<div class="pm-vision-name">Shri Narendra Modi</div>'));
// 10 Dec 2026, the organiser's own idea: stage photos behind the hero words, a globe over them, no buttons
{
  const show = html.slice(html.indexOf('<div class="hx-show"'), html.indexOf('<canvas id="heroGlobe"'));
  const pics = [...show.matchAll(/<img ([^>]*)>/g)].map((m) => m[1]);
  const files = pics.flatMap((t) => [...t.matchAll(/(?:data-)?src(?:set)?="([^"]+)"/g)].flatMap((m) => m[1].split(',').map((x) => x.trim().split(' ')[0])));
  check('the hero has eight stage photos behind the words; the first loads with the page and the rest wait', pics.length === 8 && / src="img\/gallery\/dsc-2017\/dsc-full-auditorium\.webp"/.test(pics[0]) && pics[0].includes('class="is-on"') && pics.slice(1).every((t) => !/ src="/.test(t) && / data-src="/.test(t)), pics.length);
  // 10 Dec 2026: on a phone the "Heartiest Welcome" banner read as the page's own headline (the organiser: "look on mobile
  // is not good"), so the loop opens on a photo with no printed words; the organiser's three picks stay in the loop
  // 10 Dec 2026, later: the organiser: "remove this photo of minister which show clearly data science congress brand"
  check('it opens with the full auditorium, a photo with no printed words, then the Mumbai hall and the Fayyad keynote', /dsc-full-auditorium/.test(pics[0]) && /mumbai-2026\/hall-from-back/.test(pics[1]) && /577B0776/.test(pics[2]) && pics.some((t) => /7C2A3159/.test(t)));
  check('the "Heartiest Welcome" minister photo, with the Data Science Congress banner across it, is gone from the hero', !show.includes('dsc-minister-welcome'));
  // 11 Dec 2026, the organiser: the title, the Hindi line and the date "over the image", "shift it upward toward top in mobile view"
  check('on a phone the words start just under the menu, on the photo, and the photo runs on under them: no pill on the photo\'s edge, the date on one line', /\.hx-show \{ position: absolute; left: 0; right: 0; top: 0;[^}]*height: calc\(var\(--hx-top\) \+ 380px\)/.test(html) && /\.dl-hero-copy \{[^}]*padding: var\(--hx-top\) 1rem/.test(html) && html.includes('.dl-hero { --hx-top: calc(var(--nav-h) + 0.9rem); }') && !/--hx-top: clamp\(/.test(html) && /\.dl-hero \.dl-kicker \{ display: block;[^}]*border: 0;[^}]*background: none;/.test(html) && !/max-height: 780px/.test(html));
  // 17 Dec 2026: the two How to participate panel photos sit behind the heading; a phone takes the 720px file, not the 1600px one
  const hwImgs = [...html.matchAll(/<div class="hw-door-top">\s*<img [^>]*src="([^"]+)"[^>]*sizes="([^"]*)"/g)];
  check('How to participate panel photos exist and say a phone width of 360px, so a phone takes the 720px file', hwImgs.length === 2 && hwImgs.every((m) => m[2] === '(min-width: 960px) 50vw, 360px' && existsSync(new URL('../../public/' + m[1], import.meta.url))), hwImgs.map((m) => m[2]).join(' | '));
  // 17 Dec 2026, the organiser: big-stage photos as a thin strip: the full hall and everyone on stage at the 2017 congress
  check('the panel photos are the 2017 big-stage photos, full hall for attending, everyone on the stage for organisations', hwImgs.map((m) => m[1]).join(' ') === 'img/gallery/dsc-2017/dsc-fayyad-full-hall-720.webp img/gallery/dsc-2017/dsc-everyone-on-stage-720.webp', hwImgs.map((m) => m[1]).join(' '));
  check('Our vision clips with overflow: clip, so its scroll effects follow the screen', /\.dl-who \{ overflow: clip; \}/.test(html));
  const lost =[...new Set(files)].filter((f) => !existsSync(new URL('../../public/' + f, import.meta.url)));
  check('every hero photo file exists, in both sizes', files.length === 24 && lost.length === 0, lost.join(', '));
  check('the photos and the globe are decoration: hidden from screen readers, no words, no bars and no pause button', /<div class="hx-show" aria-hidden="true">/.test(show) && pics.every((t) => / alt=""/.test(t)) && /<canvas id="heroGlobe" class="hx-globe" aria-hidden="true"><\/canvas>/.test(html) && !/hx-dots|hx-pp|hx-ui/.test(html));
  check('the loop is its own file, asked for with a version, after the page', html.includes('<script src="js/home-hero.js?v=20261210a" defer></script>'));
  const heroJs = read('public/js/home-hero.js');
  check('the loop runs for everyone, also when the device asks for less motion (a fade with no zoom), and rests while hidden', !/prefers-reduced-motion/.test(heroJs.slice(0, heroJs.indexOf('// The globe:'))) && heroJs.includes('var on = loaded && onScreen && !document.hidden;') && /setInterval\(/.test(heroJs) && /@media \(prefers-reduced-motion: reduce\) \{\s*\.hx-show img \{ transition: opacity 1\.6s ease !important; \}\s*\.hx-show img\.is-on \{ animation: none !important; \}/.test(html));
  check('the dark layer over the photos is the darker one (white text at 11:1 or better on every photo)', html.includes('radial-gradient(ellipse 58% 62% at 50% 46%, rgba(10,12,28,0.92) 0%, rgba(10,12,28,0.86) 50%, rgba(10,12,28,0.7) 82%, rgba(10,12,28,0.6) 100%)') && html.includes('.dl-hero .dl-hero-desc, .dl-hero .dl-aud, .dl-hero .hero-dateline { text-shadow:'));
}
// 10 Dec 2026, the organiser: "add subcripbe box and link it app"
{
  const sub = html.slice(html.indexOf('<section class="dl-sub" id="subscribe"'), html.indexOf('<footer class="footer"'));
  check('the subscribe band is the last thing before the footer: one email box, a button, and how to leave', sub.includes('<h2 id="dl-sub-title">Subscribe for the latest updates</h2>') && /<input id="dl-sub-email" name="email" type="email"[^>]* required>/.test(sub) && sub.includes('<button type="submit" class="dl-sub-btn" id="dl-sub-btn">Subscribe</button>') && sub.includes('Unsubscribe any time. <a href="/privacy">Privacy policy</a>') && /<\/section>\s*$/.test(sub.trimEnd() + '\n') && (sub.match(/<input /g) || []).length === 2);
  check('it has a labelled box, a hidden trap for robots and a place where the answer is read out', sub.includes('<label class="dl-sub-label" for="dl-sub-email">Your email</label>') && sub.includes('<div class="dl-hp" aria-hidden="true">') && sub.includes('id="dl-sub-msg" role="status" aria-live="polite"'));
  check('it sends the email to the app, and says which page it came from', html.includes("fetch('/api/subscribe', {") && html.includes("source: hi ? 'home-hi' : 'home'") && html.includes("['.dl-hero-actions', '#updates', '#mumbai', '#subscribe', '.footer']"));
  check('the app has the list: the route, its table and the Admin card', read('src/routes/subscribers.ts').includes("subs.post('/api/subscribe'") && read('src/index.tsx').includes("app.route('/', subscribersRoutes)") && existsSync(new URL('../../migrations/0075_subscribers.sql', import.meta.url)) && read('public/js/admin-delhi.js').includes('/api/admin/subscribers'));
}
check('the line-up is headed "Our past speakers", and the word stage is gone from it', html.includes('<h3>Our past <span class="accent">speakers</span></h3>') && !/our stages?\b/i.test(html));
// 9 Dec 2026, the organiser: "replicta ehere" (the /conference faces). The five once named in a line of text now have faces
check('Puri, Monga, Mirhoseini, Pandey and Melli have faces, and the "Also among" line is gone', ['ruchir puri', 'rajat monga', 'azalia mirhoseini', 'amit kumar pandey', 'gabor melli', 'tetiana kodliuk'].every((n) => faces.some((f) => f.event === 'dsc' && f.name === n)) && !html.includes('dl-past-also'));
// 8 Dec 2026, the organiser: "remove arcade pic" (the WTC entrance arch). The exhibition aisle took its place, so the grid stays full
const mumbaiPhotos = (html.match(/<ul class="dl-mumbai-photos">([\s\S]*?)<\/ul>/) || [, ''])[1];
const mumbaiSrcs = [...mumbaiPhotos.matchAll(/src="([^"]+)"/g)].map((x) => x[1]);
check('Before Delhi, Mumbai has six photos, none twice, no arcade photo anywhere on the page, and the exhibition aisle among them', mumbaiSrcs.length === 6 && new Set(mumbaiSrcs).size === 6 && !html.includes('venue-entrance') && mumbaiSrcs.includes('img/gallery/mumbai-2026/expo-busy-aisle-720.webp'));
// 8 Dec 2026, the organiser: "data science congress pic are visually more grande"
const dscBlock = (html.match(/<div class="dl-dsc reveal">([\s\S]*?)<\/ul>/) || [, ''])[1];
const dscAlts = [...dscBlock.matchAll(/alt="([^"]+)"/g)].map((x) => x[1]);
check('Data Science Congress has its own five big-stage photos under Mumbai, every one labelled as Data Science Congress and none of them in the Mumbai row', dscBlock.includes('<h3>And before it, <span class="accent">Data Science Congress</span></h3>') && dscAlts.length === 5 && dscAlts.every((a) => a.endsWith('at Data Science Congress')) && !/img\/t\/|images\/gallery\//.test(mumbaiPhotos) && html.indexOf('class="dl-dsc reveal"') > html.indexOf('class="dl-mumbai-photos"') && html.indexOf('class="dl-dsc reveal"') < html.indexOf('id="past-speakers"'));
// 8 Dec 2026, the organiser: "add these scial cards as well" (GITEX's round buttons on the right edge)
const rail = (html.match(/<nav class="dl-social"[\s\S]*?<\/nav>/) || [''])[0];
const railLinks = [...rail.matchAll(/<a href="([^"]+)" target="_blank" rel="noopener noreferrer" aria-label="Bharat AI Innovation on (\w+)">/g)].map((x) => x[2] + ' ' + x[1]);
check('a Follow us rail with our own four accounts only (no X, no TikTok), each named for a screen reader, and the same four in the search data', railLinks.join(',') === 'LinkedIn https://www.linkedin.com/showcase/bharat-ai-innovation,Facebook https://www.facebook.com/BharatAIInnovation/,Instagram https://www.instagram.com/BharatAIInnovation.ai/,YouTube https://www.youtube.com/@Bharat_AI_Innovation' && !/twitter|x\.com|tiktok/i.test(rail) && JSON.stringify(graph.find((g) => g['@type'] === 'Organization').sameAs) === JSON.stringify(railLinks.map((l) => l.split(' ')[1])), railLinks.join(' | '));
// 8 Dec 2026, the organiser: "social buttons on every page at bottom footer"
const footerGaps = readdirSync(new URL('../../public/', import.meta.url)).filter((f) => f.endsWith('.html')).flatMap((f) => {
  const s = read('public/' + f);
  const a = s.indexOf('<footer');
  if (a < 0) return [];
  const foot = s.slice(a, s.indexOf('</footer>', a));
  const got = [...foot.matchAll(/<a href="([^"]+)" class="social-link"[^>]*aria-label="Bharat AI Innovation on (\w+)"/g)].map((x) => x[2] + ' ' + x[1]).join(',');
  return got === railLinks.join(',') ? [] : [f + ': ' + got];
});
check('every page with a footer has the same four social buttons in it as the rail, in the same order', footerGaps.length === 0, footerGaps.join(' | '));
// 8 Dec 2026, the organiser: "Above get your passes put Government I Embassies I Corporates I Startups I MSMEs I Academia I Media"
const heroTop = html.slice(html.indexOf('class="dl-hero"'), html.indexOf('<div class="dl-hero-actions"'));
check('the hero lists the seven audiences, in the organiser\'s order, as a list right above the Get your pass button', /<ul class="dl-aud" aria-label="Who it is for"><li>Government<\/li><li>Embassies<\/li><li>Corporates<\/li><li>Startups<\/li><li>MSMEs<\/li><li>Academia<\/li><li>Media<\/li><\/ul>\s*$/.test(heroTop));
// 7 Dec 2026, the organiser: India Gate in India and the world (the Mandapam photo was shown twice); Media and Embassies; three more partnerships
const intl = html.slice(html.indexOf('id="international"'), html.indexOf('</section>', html.indexOf('id="international"')));
check('India and the world shows India Gate with its credit, and the Bharat Mandapam day photo is shown only once', intl.includes('src="images/delhi/india-gate.webp"') && intl.includes('<p class="dl-photo-credit">Photo: Mike Fleming,') && intl.includes('creativecommons.org/licenses/by-sa/2.0/') && html.split('images/delhi/mandapam-day.webp').length === 2);
const chips = [...html.slice(html.indexOf('id="partner"')).matchAll(/<li>([^<]+)<\/li>/g)].slice(0, 14).map((m) => m[1]);
check('the partnerships include AI Partner, Banking Partner and University Partner', ['AI Partner', 'Banking Partner', 'University Partner'].every((c) => chips.includes(c)), chips.join('|'));

// ---- the programme the organiser listed, every box with a picture ----
const tiles = [...html.matchAll(/<li class="dl-tile[^"]*">([\s\S]*?)<\/li>/g)].map((m) => m[1]);
const titled = tiles.map((t) => (t.match(/<b>(.*?)<\/b>/) || [])[1]);
for (const item of ['Keynotes', 'Panel discussions', 'AI workshops', 'Hackathons', 'Closed-door roundtables', 'Exhibition', 'Cross-border dialogue', 'B2B networking']) {
  check(`the programme lists ${item}`, titled.includes(item), titled.join(', '));
}
check('Innovation Talks & Showcase twice: by startups and corporates, by government', titled.filter((t) => t === 'Innovation Talks &amp; Showcase').length === 2 && html.includes('By startups and corporates') && html.includes('By government departments, ministries and state governments'));
check('all ten boxes, and every one has a picture with words for screen readers', tiles.length === 10 && tiles.every((t) => /<img [^>]*src="[^"]+"/.test(t) && /alt="[^"]{10,}"/.test(t)), tiles.length);
check('no two boxes share a picture', new Set(tiles.map((t) => t.match(/src="([^"]+)"/)[1])).size === 10);
check('the programme comes straight after the hero', html.indexOf('id="programme"') > html.indexOf('class="dl-hero"') && html.indexOf('id="programme"') < html.indexOf('id="venue"'));
check('the form comes after the vision, the programme and the venue', html.indexOf('id="updates"') > html.indexOf('id="vision"') && html.indexOf('id="updates"') > html.indexOf('id="venue"'));
check('the rest of the format is named, the Startup Pitch included (Delhi keeps it; Mumbai cancelled its own, 13 Nov 2026)', !body.includes('as in Mumbai') && ['CXO AI Leadership Panels', 'Startup Pitch', 'Bharat AI Leaders’ Evening', 'Private boardrooms', 'AI Marketplace', 'Bharat AI Connect app'].every((x) => body.includes(x)));
check('llms.txt says the paid passes are on sale, with their prices', /\[Delhi 2027\].*Rs 4,999.*delhi-register/.test(read('public/llms.txt')) && !read('public/llms.txt').includes('paid passes and booths open later'));
check('the passes page is in the sitemap', read('public/sitemap.xml').includes('<loc>https://bharataiinnovation.com/delhi-register</loc>'));
check('llms.txt says the free pass is open', /\[Delhi 2027\].*free Visitor Pass.*open on the page/.test(read('public/llms.txt')) && !read('public/llms.txt').includes('leave your details on the page to hear first'));
check('llms.txt names the programme', /\[Delhi 2027\].*hackathons.*cross-border dialogue/.test(read('public/llms.txt')));

// ---- nothing it names is missing ----
const local = [...html.matchAll(/(?:src|href)="((?:\/|images\/|css\/|js\/)[^"#?]*)/g)].map((m) => m[1]).filter((u) => /\.[a-z0-9]+$/.test(u));
const missing = [...new Set(local)].filter((u) => !existsSync(new URL('../../public/' + u.replace(/^\//, ''), import.meta.url)));
check('every local file the page names exists', missing.length === 0, missing.join(', '));

// ---- on sale: the same names, sizes and prices as Mumbai's own pages. Since 24 Nov 2026 Delhi's
// booth prices are on /exhibition#delhi and its partnership prices on /partner#delhi. ----
const expo = read('public/exhibition.html');
const expoBody = expo.slice(expo.indexOf('<body>'));
const delhiPart = (s) => { const a = s.indexOf('<section class="dx-sec" id="delhi">'); return a < 0 ? '' : s.slice(a, s.indexOf('</section>', a)); };
// 9 Dec 2026: /exhibition was redesigned. Each booth has its own panel (the package-* lines) and one
// table compares all eight; the two must agree. /partner keeps its Delhi list.
const expoDelhi = (() => { const a = expo.search(/<section class="xh-sec [^"]*" id="delhi">/); return a < 0 ? '' : expo.slice(a, expo.indexOf('</section>', a)); })();
const partner = read('public/partner.html');
// 9 Dec 2026: /partner was redesigned (the organiser: "deploy new page"). Its Delhi section is one set of
// cards, the five tiers (data-group="pv-g1") then the nine options (pv-g2); the four priced tiers are also
// in a comparison table, and llms.txt repeats every price.
const partnerDelhi = (() => { const a = partner.indexOf('<section class="pv-sec pv-sec--tint" id="delhi">'); return a < 0 ? '' : partner.slice(a, partner.indexOf('</section>', a)); })();
const pdec = (v) => v.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&rsquo;/g, '’').replace(/&#8377;/g, '₹').replace(/\s+/g, ' ').trim();
const cardsIn = (group) => {
  const a = partnerDelhi.indexOf(`data-group="${group}"`);
  if (a < 0) return [];
  const b = partnerDelhi.indexOf('<h3 class="pv-group-h"', a);
  return [...partnerDelhi.slice(a, b < 0 ? undefined : b).matchAll(/<article class="pv-card[^"]*"[^>]*>[\s\S]*?<h4>([\s\S]*?)<\/h4>[\s\S]*?<p class="pv-price[^"]*">([\s\S]*?)<\/p>[\s\S]*?data-enquire="([^"]+)"/g)].map((m) => ({ name: pdec(m[1]), price: pdec(m[2]), enquire: pdec(m[3]) }));
};
const partnerCards = [...cardsIn('pv-g1'), ...cardsIn('pv-g2')];
check('/exhibition and /partner each carry the Delhi list', expoDelhi.includes('Choose your booth') && expoDelhi.includes('class="xb-compare"') && partnerDelhi.includes('What do you want from'));
const saleRows = [...delhiPart(partner).matchAll(/<li class="dx-sale-row"><div><b>(.*?)<\/b><span>(.*?)<\/span><\/div><p>(.*?)<\/p>/g)].map((m) => ({ name: m[1], line: m[2], price: m[3].replace(/<[^>]+>/g, '').trim() }));
const boothRows = [...expoDelhi.matchAll(/<tr><th scope="row"><a href="#booth-[^"]+" data-pick="[^"]+">(.*?)<\/a><\/th><td>(.*?)<\/td>.*?<td class="n">(.*?)<\/td><\/tr>/g)].map((m) => ({ name: m[1], size: m[2], price: m[3] }));
const packages = [...expoBody.matchAll(/<div class="package-name">(.*?)<\/div>\s*<div class="package-size">(.*?)<\/div>\s*<div class="package-price"[^>]*>(.*?)<span>/g)].map((m) => ({ name: m[1], size: m[2], price: m[3].replace(/<s[ >].*?<\/s>/, '').trim() }));
// 9 Dec 2026: the cards are Delhi's eight booth sizes now, the ₹25,000 Startup Pod added (the organiser)
check('/exhibition lists eight booth sizes, in the panels and in the table', packages.length === 8 && boothRows.length === 8, [packages.length, boothRows.length]);
for (const b of packages) {
  const d = boothRows.find((r) => r.name === b.name);
  check(`${b.name}: the table gives the same price (${b.price})`, d && d.price === b.price, JSON.stringify(d));
  check(`${b.name}: the table gives the same size (${b.size.split(' (')[0]})`, d && d.size === b.size.split(' (')[0], JSON.stringify(d));
}
// 28 Dec 2026, the organiser: "everybody is selling booths, our differentiator is the Innovation Talk and Showcase
// on stage and the listing on the AI Marketplace". Every booth's list names both, and the section comes first.
const boothLists = [...expoDelhi.matchAll(/<div class="package-name">(.*?)<\/div>[\s\S]*?<ul[^>]*>([\s\S]*?)<\/ul>/g)];
check('every booth on /exhibition lists its Innovation Talk and the AI Marketplace', boothLists.length === 8 && boothLists.every((m) => /Innovation Talk/.test(m[2]) && /AI Marketplace listing/.test(m[2])), boothLists.map((m) => m[1]).join('|'));
check('/exhibition says what every booth gets before it shows the booths, and keeps #value for /mumbai', expoBody.indexOf('id="value"') > 0 && expoBody.indexOf('id="value"') < expoBody.indexOf('id="delhi"') && (expoBody.match(/id="value"/g) || []).length === 1);
check('the marketplace card on /exhibition says how many products are listed', /class="xv-proof">[\s\S]{0,80}?\d+ AI products already listed<\/p>/.test(expoBody));
// 29 Dec 2026: /delhi-exhibit says the same beside the form, and what the chosen booth brings (minutes on stage, passes).
const applyPage = read('public/delhi-exhibit.html');
const kinds = Object.fromEntries([...read('src/routes/delhi-booths.ts').matchAll(/name: '([^']+)', passes: (\d+), talk: (\d+)/g)].map((m) => [m[1], [Number(m[3]), Number(m[2])]]));
const applyWith = Object.fromEntries([...((applyPage.match(/var WITH = \{([^}]*)\}/) || ['', ''])[1]).matchAll(/'([^']+)': \[(\d+), (\d+)\]/g)].map((m) => [m[1], [Number(m[2]), Number(m[3])]]));
check('/delhi-exhibit: the minutes on stage and the passes of all eight booths are the server\'s', Object.keys(kinds).length === 8 && Object.keys(kinds).every((n) => String(applyWith[n]) === String(kinds[n])), JSON.stringify(applyWith));
check('/delhi-exhibit: the talk on stage and the AI Marketplace are the two cards, with the same number of products as /exhibition; the app and the badge scan under them', (applyPage.match(/<div class="dv-c dv-c--(stage|mkt)">/g) || []).length === 2 && /Innovation Talk &amp; Showcase/.test(applyPage) && /AI Marketplace/.test(applyPage) && /networking app/.test(applyPage) && /Scan a badge/.test(applyPage) && (applyPage.match(/(\d+) AI products already listed/) || [])[1] === (expoBody.match(/(\d+) AI products already listed/) || [])[1]);
const tiers = cardsIn('pv-g1');
saleRows.push(...partnerCards); // since 9 Dec 2026 the cards are the partnership list
check('/partner lists five partnership tiers', tiers.map((t) => t.name).join('|') === 'Title Partner|Powered Partner|Knowledge Partner|Associate Partner|Innovation Partner', tiers.map((t) => t.name + ' ' + t.price).join('|'));
const cmpTable = (() => { const a = partner.indexOf('<table class="pv-cmp">'); return a < 0 ? '' : partner.slice(a, partner.indexOf('</table>', a)); })();
const cmpNames = [...cmpTable.slice(0, cmpTable.indexOf('</thead>')).matchAll(/<th scope="col">([^<]+)<small>/g)].map((m) => pdec(m[1]));
const cmpPrices = [...cmpTable.matchAll(/<td class="pv-cmp-price">([\s\S]*?)<\/td>/g)].map((m) => pdec(m[1]));
check('/partner compares the four priced tiers in a table', cmpNames.join('|') === 'Title Partner|Powered Partner|Knowledge Partner|Associate Partner' && cmpPrices.length === 4, cmpNames.join('|') + ' / ' + cmpPrices.join('|'));
for (const t of tiers.filter((x) => cmpNames.includes(x.name))) check(`${t.name}: the card and the comparison table give the same price (${t.price})`, cmpPrices[cmpNames.indexOf(t.name)] === t.price, cmpPrices[cmpNames.indexOf(t.name)]);
const clean = (v) => v.replace(/&amp;/g, '&').replace(/&rsquo;/g, '’').replace(/&#8377;/g, '₹').replace(/<span>/g, '').replace(/<\/span>/g, '').trim();
const options = cardsIn('pv-g2');
// 9 Dec 2026: Trophy Partner went (no awards at Bharat AI Innovation; awards are AGBA's)
check('/partner lists nine sponsorship options', options.length === 9, options.map((o) => o.name).join('|'));
const llmsTxt = read('public/llms.txt');
for (const o of [...tiers, ...options].filter((x) => x.price.startsWith('₹'))) check(`${o.name}: llms.txt gives the same price (${o.price})`, llmsTxt.includes(`**${o.name}** — ${o.price.replace(/ \+ GST$/, '')}`), o.name);
check('nothing on Delhi\'s list is missing from Mumbai\'s', saleRows.length === tiers.length + options.length, saleRows.length);
check('every booth panel applies for that booth, every partnership row opens the form on it', packages.every((b) => expoBody.includes(`href="/delhi-exhibit?booth=${encodeURIComponent(b.name)}"`)) &&[...partnerDelhi.matchAll(/<h4>(.*?)<\/h4>[\s\S]*?data-enquire="([^"]+)"/g)].every((m) => m[2].replace(/&amp;/g, '&') === m[1].replace(/&amp;/g, '&')));
{
  const p = openPage({ links: ['exhibit|Explorer Booth, ₹1,29,000 + GST'] });
  p.links[0].listeners.click();
  check('Book this booth: chooses Exhibit and shows what was chosen', p.interest() === 'exhibit' && p.els['dl-chosen'].textContent === 'You chose: Explorer Booth, ₹1,29,000 + GST' && p.els['dl-chosen'].hidden === false, p.els['dl-chosen'].textContent);
  const r = await p.submit(GOOD);
  check('the enquiry says which booth, and so does the thank-you', r.body.subject === 'Delhi 2027 · Exhibit · Explorer Booth, ₹1,29,000 + GST' && r.body.message.includes('Explorer Booth') && p.els['dl-done-text'].textContent.includes('Explorer Booth') && p.els['dl-done-text'].textContent.includes('call you'), JSON.stringify(r.body));
}
{
  const p = openPage({ links: ['exhibit|Explorer Booth, ₹1,29,000 + GST'] });
  p.links[0].listeners.click();
  p.choose('speak');
  check('choosing something else in the form lets go of the booth', p.els['dl-chosen'].hidden === true && p.els['dl-chosen'].textContent === '');
}
check('the effects name where they came from, and no library is loaded', html.includes('Uiverse.io (MIT, (c) 2023 Uiverse.io)') && html.includes('React Bits (MIT + Commons Clause, (c) 2026 David Haz)') && ![...html.matchAll(/<script[^>]* src="([^"]+)"/g)].some((m) => !m[1].startsWith('js/main.js') && !m[1].startsWith('js/home-hero.js') && !m[1].startsWith('/js/site-menu.js') && !m[1].startsWith('/js/site-use.js')));  // site-menu.js: the grouped menu, our own (16 Dec 2026); site-use.js: button counts, our own (24 Dec 2026)
check('the page says the floor plan comes later', body.includes('We will publish the floor plan later'));
check('the refund policy now names Delhi and its date', read('public/refund.html').includes('<strong>28 July 2027</strong>'));
const icons = [...new Set([...html.matchAll(/\bfa[sb]? (fa-[a-z0-9-]+)/g)].map((m) => m[1]))];
const subset = read('public/css/fa-subset.css');
const blank = icons.filter((i) => !subset.includes('.' + i + ':') && i !== 'fa-spin');
check('every icon used is in the icon font (a missing one shows blank)', blank.length === 0, blank.join(', '));
for (const f of ['mandapam-dusk-1600', 'mandapam-dusk-2400', 'mandapam-dusk-phone', 'mandapam-day', 'mandapam-gate', 'india-gate']) {
  const kb = statSync(new URL(`../../public/images/delhi/${f}.webp`, import.meta.url)).size / 1024;
  check(`${f} is light enough for a phone (${Math.round(kb)} KB)`, kb < 200, kb);
}
check('the share card is under WhatsApp\'s 300 KB', statSync(new URL('../../public/images/og/delhi.jpg', import.meta.url)).size < 300 * 1024);

// ---- the tab on every page, and one version of the stylesheet everywhere ----
const pages = readdirSync(new URL('../../public/', import.meta.url)).filter((f) => f.endsWith('.html'));
const withMenu = pages.filter((f) => read('public/' + f).includes('class="nav-menu"'));
check('at least 21 pages carry the menu', withMenu.length >= 21, withMenu.length);
// 16 Dec 2026: the grouped menu (scripts/lib/site-menu.mjs, written by gen-site-menu.mjs). Seven top items in
// order, every page the flat menu linked still reachable, Mumbai once and inside More, and the page's own
// group marked (none on the home page). 28 Dec 2026, the organiser: "put sector tab at bottom and top
// menu": Sectors is the second of seven.
const TOPS = ['Attend', 'Sectors', 'Exhibit', 'Government', 'Take part', 'Plan your visit', 'More'];
const OLD_LINKS = ['/conference', '/exhibition', '/sectors', '/networking', '/partner', '/government', '/training-workshop', '/marketplace', '/campus-series', '/mumbai', '/gallery', '/ai-readiness', 'https://bellaward.com', '/contact'];
const menuOf = (f) => { const s = read('public/' + f); return s.slice(s.indexOf('class="nav-menu"'), s.indexOf('nav-toggle')); };
const badMenu = withMenu.filter((f) => {
  const menu = menuOf(f);
  const tops = [...menu.matchAll(/class="nav-top[^"]*"[^>]*>([^<]+)</g)].map((m) => m[1]);
  const hrefs = [...menu.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
  const more = menu.slice(menu.indexOf('id="nav-drop-more"'));
  return f !== 'delhi-hi.html' && (tops.join('|') !== TOPS.join('|') || !OLD_LINKS.every((h) => hrefs.includes(h)) || hrefs.filter((h) => h === '/mumbai').length !== 1 || !more.includes('href="/mumbai"') || /class="nav-link/.test(menu));
});
check('every menu has the seven top items in order, every page the old menu linked, Mumbai once in More', badMenu.length === 0, badMenu.join(', '));
check('the Hindi menu has the same groups in Hindi', (() => { const m = menuOf('delhi-hi.html'); return (m.match(/class="nav-top/g) || []).length === 7 && m.includes('>सेक्टर</button>') && m.includes('>सरकार</a>') && m.includes('>भाग लें</button>') && !m.includes('>Attend</button>'); })());
check('the page\'s group is marked: none on the home page, More on /mumbai with Mumbai 2026 inside it', !/class="nav-top active"/.test(menuOf('index.html')) && menuOf('mumbai.html').includes('class="nav-top active" aria-expanded="false" aria-controls="nav-drop-more"') && menuOf('mumbai.html').includes('href="/mumbai" class="nav-sub" aria-current="page"') && withMenu.filter((f) => f !== 'mumbai.html' && menuOf(f).includes('href="/mumbai" class="nav-sub" aria-current')).length === 0);
check('every page with the menu loads site-menu.js once', withMenu.every((f) => (read('public/' + f).match(/<script src="\/js\/site-menu\.js\?v=[^"]+" defer><\/script>/g) || []).length === 1));
// the 3D floor carries only the menu's own rules (scripts/delhi-floor/site.py), not style.css
const versions = new Set(withMenu.filter((f) => f !== 'delhi-floor.html').map((f) => (read('public/' + f).match(/style\.css\?v=([\w]+)/) || [])[1]));
check('one stylesheet version on every page', versions.size === 1, [...versions].join(', '));
const v = [...versions][0];
check('the service worker stores that same version', read('public/sw.js').includes(`'/css/style.css?v=${v}'`), v);
// 11 Dec 2026, the organiser: "yes same rule for other pages": the phone footer's two link lists sit side by side on every page.
check('the two-column phone footer is in style.css for every page', read('public/css/style.css').includes('.footer .footer-content { grid-template-columns: 1fr 1fr !important;') && !read('public/index.html').includes('.footer .footer-content {'));

// ---- found by search engines and AI crawlers ----
check('in the sitemap: the home page, and /mumbai; /delhi (a redirect) is not', read('public/sitemap.xml').includes('<loc>https://bharataiinnovation.com/</loc>') && read('public/sitemap.xml').includes('<loc>https://bharataiinnovation.com/mumbai</loc>') && !read('public/sitemap.xml').includes('<loc>https://bharataiinnovation.com/delhi</loc>'));
check('in llms.txt, as a separate event at Bharat Mandapam', /\[Delhi 2027\]\(https:\/\/bharataiinnovation\.com\/\).*separate event.*Bharat Mandapam/.test(read('public/llms.txt')));

// ---- the home page's heading font and the bar's line ----
const home = read('public/index.html');
check('home: loads the brand heading font', home.includes("font-family: 'Bricolage Grotesque'") && home.includes('rel="preload" href="/fonts/bricolage-grotesque-latin-400-800.woff2"'));
check('the bar over a photograph does not repeat its fade into its border', /nav-over-hero:not\(\.scrolled\) \{[^}]*background-repeat: no-repeat/.test(read('public/css/style.css')));

console.log(fails ? `\n${fails} failed` : '\nall passed');
process.exit(fails ? 1 : 0);
