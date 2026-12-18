// Production sweep, read-only, no credentials: pages, headers, guards, caches, new routes.
// node scripts/verify/prod-sweep.mjs
// Production sweep: every changed route answers as designed, public pages
// respond, and nothing that worked before stopped working.
const base = 'https://bharataiinnovation.com';
const hit = async (path, init = {}) => {
  const res = await fetch(base + path, { redirect: 'manual', ...init, headers: { 'cache-control': 'no-cache', ...(init.headers || {}) } });
  const text = await res.text();
  return { status: res.status, h: Object.fromEntries(res.headers), text };
};
let fails = 0;
const check = (name, ok, detail) => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok ? '' : '  <- ' + detail)); if (!ok) fails++; };

let r = await hit('/health');
check('health is up', r.status === 200 && r.text.includes('"db":"up"'), r.status + ' ' + r.text.slice(0, 100));

r = await hit('/app');
check('/app 200 with security headers', r.status === 200 && r.h['x-content-type-options'] === 'nosniff' && r.h['x-frame-options'] === 'SAMEORIGIN', r.status + ' ' + JSON.stringify([r.h['x-content-type-options'], r.h['x-frame-options']]));
r = await hit('/admin');
check('/admin 200', r.status === 200, r.status);
for (const p of ['/', '/mumbai', '/government', '/campus-djsanghvi', '/campus-series', '/marketplace', '/partner', '/about']) {
  r = await hit(p);
  check(`${p} 200`, r.status === 200, r.status);
}
r = await hit('/');
check('static site carries _headers', r.h['x-content-type-options'] === 'nosniff', JSON.stringify(r.h['x-content-type-options']));

// 24 Nov 2026: the Delhi page is the home page; /delhi (emails, WhatsApp, the app) sends people there.
r = await hit('/delhi?from=app');
check('/delhi sends people home, keeping ?from', r.status === 301 && r.h.location === '/?from=app', r.status + ' ' + r.h.location);
r = await hit('/');
check('the home page is Delhi: the venue, the dates, and no price (the organiser, 24 Nov 2026)', r.text.includes('Bharat Mandapam') && r.text.includes('28–29 July 2027') && !/₹|&#8377;|Lakhs/.test(r.text.replace(/<script[\s\S]*?<\/script>/g, '')) && r.text.includes('id="government"') && r.text.includes('id="international"'), r.status);
r = await hit('/partner');
check('/partner carries the Delhi partnerships with their prices', r.text.includes('id="delhi"') && r.text.includes('₹1.2 Cr') && r.text.includes('Delhi 2027 · Sponsorship · '), r.status);
r = await hit('/exhibition');
check('/exhibition carries the Delhi booths with their prices', r.text.includes('id="delhi"') && r.text.includes('Choose your booth') && r.text.includes('/delhi-exhibit?booth=Mega%20Pavilion'), r.status);
r = await hit('/delhi-accommodation');
check('/delhi-accommodation: hotels near Bharat Mandapam, the metro and the visa letter', r.status === 200 && r.text.includes('The Oberoi, New Delhi') && r.text.includes('Supreme Court') && r.text.includes('href="/delhi-visa"'), r.status);
r = await hit('/');
r = await hit('/delhi-2027.ics');
check('the Delhi calendar file is a calendar file', r.status === 200 && r.text.includes('DTSTART;VALUE=DATE:20270728') && !String(r.h['content-type'] || '').includes('html'), r.status + ' ' + r.h['content-type']);
r = await hit('/');
// The grouped menu (16 Dec 2026, scripts/lib/site-menu.mjs): Mumbai sits under More, and no group is marked on the home page.
check('the home menu has Mumbai under More, and no group is marked', r.text.includes('<a href="/mumbai" class="nav-sub">') && r.text.includes('data-group="more"') && !r.text.includes('nav-top active'), 'no tab');
r = await hit('/training-workshop');
check('/training-workshop has the call for workshop partners and its form', r.status === 200 && r.text.includes('id="wp-form"') && r.text.includes('Call for Workshop'), r.status);
r = await hit('/partner');
check('/partner lists the Leaders’ Evening, Networking Lunch and AI Partner cards, and no Cocktail Evening card', ['Bharat AI Leaders’ Evening Partner', 'Networking Lunch Partner', '<h4>AI Partner</h4>'].every((w) => r.text.includes(w)) && !r.text.includes('Cocktail Evening Partner'), r.status);
r = await hit('/government');
// 16 Dec 2026 (279bdaa), the organiser: Government Pavilion booths at company booth prices. The only prices allowed are those booths' (unit-government.mjs checks the same).
{
  const gvBooths = [...r.text.matchAll(/<li><b>[^<]+<\/b><span>[^<]+<\/span><em>(₹[0-9,]+)<\/em><\/li>/g)].map((m) => m[1]).concat('₹48,000');
  const gvAmounts = r.text.match(/₹[0-9,]+/g) || [];
  check('/government is for Delhi 2027: the dates, the form, and no price but the booths', /28(–|&ndash;)29 July 2027/.test(r.text) && r.text.includes('Bharat Mandapam') && r.text.includes('id="gv-form"') && gvBooths.length === 6 && gvAmounts.every((a) => gvBooths.includes(a)), r.status + ' ' + gvAmounts.join(' '));
}

// 24 Nov 2026, the Delhi readiness review's first fixes: nothing a Delhi buyer opens sells Mumbai.
r = await hit('/exhibition');
check('/exhibition: titled for Delhi 2027, Mumbai\'s floor plan gone, every booth button goes to the Delhi application', r.text.includes('<title>Exhibition: Bharat AI Innovation Delhi 2027') && !r.text.includes('id="baiFloor"') && !r.text.includes('href="/inquiry') && r.text.includes('href="/delhi-exhibit?booth=Mega%20Pavilion"'), r.status);
r = await hit('/partner');
check('/partner: titled for Delhi 2027, included passes at Delhi\'s prices', r.text.includes('<title>Partnership Opportunities — Bharat AI Innovation Delhi 2027') && r.text.includes('&#8377;19,999 + GST per pass') && !r.text.includes('&#8377;24,999') && !r.text.includes('Held at WTC Mumbai'), r.status);
r = await hit('/inquiry?booth=mega');
check('/inquiry (Mumbai\'s booking form) sends people to the Delhi application, the booth kept', r.status === 302 && r.h.location === '/delhi-exhibit?booth=mega', r.status + ' ' + r.h.location);
r = await hit('/group');
check('/group: Mumbai group booking is closed and points to Delhi', r.status === 200 && r.text.includes('Thank you, Mumbai') && r.text.includes('href="/delhi-register"'), r.status);
r = await hit('/api/group/start', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
check('/api/group/start refuses: Mumbai is over (410)', r.status === 410, r.status + ' ' + r.text.slice(0, 80));
r = await hit('/contact');
check('/contact names Delhi 2027 and Bharat Mandapam, not WTC', r.text.includes('Bharat Mandapam') && !r.text.includes('Cuffe Parade') && r.text.includes('href="/delhi-register"'), r.status);
r = await hit('/terms');
check('/terms covers Delhi 2027', r.text.includes('<strong>Delhi 2027</strong>, at Bharat Mandapam') && r.text.includes('Last updated: 24 November 2026'), r.status);
for (const p of ['/conference', '/networking', '/training-workshop', '/about', '/gallery']) {
  r = await hit(p);
  check(p + ': the grouped menu, the footer links Delhi\'s hotels and visa letter and names Bharat Mandapam', r.text.includes('data-group="attend"') && r.text.includes('/js/site-menu.js?v=') && r.text.includes('href="/delhi-accommodation">Hotels near Bharat Mandapam') && r.text.includes('href="/delhi-visa"') && !r.text.includes('World Trade Center Mumbai, Cuffe Parade, Mumbai'), r.status);
}
r = await hit('/');
check('home: Government is a way to take part in the organisation panel (17 Dec 2026), the passes section moved to /delhi-register, the menu button on one line', r.text.includes('id="take-part"') && r.text.includes('<a class="hw-opt" href="/government"><b>Government</b>') && !r.text.includes('id="passes"') && !/class="nav-link[^"]*">(Passes|Hotels)</.test(r.text), r.status);
r = await hit('/css/style.css?v=' + ((/css\/style\.css\?v=([0-9a-z]+)/.exec((await hit('/')).text) || [])[1] || ''));
check('the phone menu scrolls inside the screen, and the menu button stays on one line', /\.nav-cta \{[^}]*white-space: nowrap/.test(r.text) && r.text.includes('overscroll-behavior: contain') && /\.nav-menu \{[^}]*overflow-y: auto/.test(r.text), r.status);
r = await hit('/');
check('the home menu has the Govt tab', r.text.includes('<a href="/government" class="nav-top">Government</a>'), 'no tab');
r = await hit('/images/government/governance-panel-820.webp');
check('the Government photograph is a picture', r.status === 200 && String(r.h['content-type'] || '').includes('image'), r.status + ' ' + r.h['content-type']);
r = await hit('/images/delhi/mandapam-dusk-phone.webp');
check('the Delhi photograph is a picture', r.status === 200 && String(r.h['content-type'] || '').includes('image'), r.status + ' ' + r.h['content-type']);

r = await hit('/api/attendees/5/exhibitor');
check('exhibitor lookup needs a session (401)', r.status === 401, r.status + ' ' + r.text.slice(0, 80));

r = await hit('/api/rsvp?email=nobody%40example.com&status=declined&event=1');
check('unsigned RSVP link: 302 to confirmation, no oracle', r.status === 302 && String(r.h.location || '').includes('/rsvp-confirmed'), r.status + ' ' + r.h.location);
r = await hit('/rsvp-confirmed?status=confirmed&name=%3Cb%3EXSS%3C%2Fb%3E&app=%22%3E%3Ci%3EAPP%3C%2Fi%3E');
check('the RSVP page prints nothing from the address bar (30 Oct 2026)', r.status === 200 && !r.text.includes('<b>XSS') && !r.text.includes('<i>APP'), r.status);
r = await hit('/api/rsvp?email=nobody%40example.com&status=bogus');
check('malformed RSVP 400', r.status === 400, r.status);

r = await hit('/unsubscribe?e=nobody%40example.com&t=0000000000000000000000000000abcd');
check('unsubscribe page rejects a bad token', r.status === 200 && r.text.includes('not valid'), r.status);

r = await hit('/api/events/1/announcements');
check('announcements: JSON, cache header, <= 20', r.status === 200 && /max-age=30/.test(r.h['cache-control'] || '') && JSON.parse(r.text).length <= 20, r.status + ' ' + r.h['cache-control']);

r = await hit('/api/events/1/stats');
check('stats: JSON with 60 s cache for the public', r.status === 200 && /max-age=60/.test(r.h['cache-control'] || ''), r.status + ' ' + r.h['cache-control']);

r = await hit('/api/events/1/sessions');
check('sessions still answer', r.status === 200 && r.text.startsWith('['), r.status);
r = await hit('/api/events/1/speakers');
check('speakers still sign-in gated (as before today)', r.status === 401, r.status);

r = await hit('/api/image-proxy?url=' + encodeURIComponent('https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=smoke'));
check('image proxy still serves the QR service', r.status === 200 && /image/.test(r.h['content-type'] || ''), r.status + ' ' + r.h['content-type']);
r = await hit('/api/image-proxy?url=https://evil.example/x.png');
check('image proxy allowlist holds', r.status === 403, r.status);

r = await hit('/api/messages', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ event_id: 1, sender_id: 1, receiver_id: 2, content: 'x' }) });
check('message without a session is refused', r.status === 401, r.status + ' ' + r.text.slice(0, 60));

r = await hit('/api/admin/settings');
check('settings without auth is 401', r.status === 401, r.status);

r = await hit('/js/social-card.js');
check('social card renderer served', r.status === 200 && r.text.includes('panel_attended'), r.status);
r = await hit('/webfonts/fa-solid-900.woff2');
check('regenerated icon font served (17960 bytes)', r.status === 200 && Number(r.h['content-length'] || r.text.length) >= 17000, r.status + ' ' + r.h['content-length']);

// ---- admin + desk batch ----
r = await hit('/api/desk/walkin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
check('desk walk-in needs a desk session', r.status === 401, r.status);
r = await hit('/api/desk/reissue', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
check('desk reissue needs a desk session', r.status === 401, r.status);
r = await hit('/api/admin/attendees/1/checkin-reset', { method: 'POST' });
check('check-in reset needs admin', r.status === 401, r.status);
r = await hit('/api/admin/events/1/attendees/not-arrived.csv');
check('not-arrived export needs admin', r.status === 401, r.status);
r = await hit('/admin');
// The admin page's code is its own file; read the one the page asks for (the bare
// /admin.js at the edge was a 30-hour-old immutable copy on 29 Oct 2026).
r.text += (await hit('/admin.js?v=' + ((/\/admin\.js\?v=([0-9a-f]{8})/.exec(r.text) || [])[1] || ''))).text;
check('admin page carries the new tools', r.text.includes('downloadCsvViaApi') && r.text.includes('checkin-reset') && !/export\?token=/.test(r.text), 'markers');
// ---- attendee batch ----
r = await hit('/api/attendees/1/threads');
check('threads need a session', r.status === 401, r.status);
r = await hit('/api/attendees/logout', { method: 'POST' });
check('logout expires the cookie', r.status < 400 && /Max-Age=0/i.test(r.h['set-cookie'] || ''), r.status + ' ' + r.h['set-cookie']);
r = await hit('/app');
// The app's code is its own file; read the one the page asks for, not the bare
// /app.js the edge may hold an older copy of.
r.text += (await hit('/app.js?v=' + ((/\/app\.js\?v=([0-9a-f]{8})/.exec(r.text) || [])[1] || ''))).text;
check('app page carries the new client code', ['function parseDbTime', 'function safeUrl', 'id="notif-sheet"', 'function loadThreads', 'function closeTopModal'].every(m => r.text.includes(m)), 'markers');
// Any VERSION from bhai-v20 on (several sessions bump it), precaching the very
// style.css the home page asks for (a mismatch serves returning visitors the
// old site CSS), and the QR encoder still precached.
r = await hit('/sw.js');
const swVersion = /const VERSION = 'bhai-v(\d+)'/.exec(r.text);
const homeCss = /css\/style\.css\?v=([0-9a-z]+)/.exec((await hit('/')).text);
check('service worker is bhai-v20 or later and precaches the home page\'s style.css and the QR encoder', r.status === 200 && !!swVersion && +swVersion[1] >= 20 && !!homeCss && r.text.includes("'/css/style.css?v=" + homeCss[1] + "'") && r.text.includes('/js/vendor/qrcode-generator.js?v=20261029'), r.status + ' ' + (swVersion ? 'bhai-v' + swVersion[1] : 'no VERSION') + ', home asks for style.css?v=' + (homeCss ? homeCss[1] : '?'));

// ---- the 29 Oct 2026 audit: a passes page, and the app's Visitor fixes ----
r = await hit('/passes');
// From 21 Nov 2026 6 pm IST (MUMBAI_OVER_AT in index.tsx) /passes is the "Thank you, Mumbai"
// page that sends people to Delhi 2027 and sells nothing for Mumbai.
if (Date.now() >= Date.parse('2026-11-21T18:00:00+05:30')) {
  check('/passes after Mumbai: "Thank you, Mumbai", Delhi 2027 at Bharat Mandapam, no Mumbai passes on sale', r.status === 200 && ['Thank you, Mumbai', 'href="/delhi-register"', 'Bharat Mandapam'].every(m => r.text.includes(m)) && !r.text.includes('class="pcmp"'), r.status);
} else {
  check('/passes is served with the comparison and the VIP gala row', r.status === 200 && ['Passes for Bharat AI Innovation 2026', 'Bharat AI Leaders’ Evening, Day 1', 'class="pcmp"'].every(m => r.text.includes(m)), r.status);
}
// The hashed URL the page loads, not the bare /app.js: that one is the offline
// fallback and the edge may hold an older copy of it.
r = await hit('/app');
const appTag = /<script src="(\/app\.js\?v=[0-9a-f]{8})"><\/script>/.exec(r.text);
r = appTag ? await hit(appTag[1]) : { status: 0, text: '' };
check('app code carries the Visitor fixes', ['function inboxEmpty', 'function downloadAgendaIcs', 'function renderVisitorChecklist', 'function inviteColleague', "reason === 'passcard'"].every(m => r.text.includes(m)), (appTag ? appTag[1] : 'no versioned /app.js tag') + ' ' + r.status);
r = await hit('/mumbai');
// Mumbai is over (23 Nov 2026). Since 24 Nov this is /mumbai, the home page until then: the home page sells no Mumbai pass. It thanks
// Mumbai and points to Delhi; its Delhi buttons carry ?source=home-... so the
// Delhi form records which one brought a buyer (delhi-home-hero, delhi-home-cta).
check('home hero thanks Mumbai and leads to Delhi, and sells no Mumbai pass', r.status === 200 && r.text.includes('Thank you, Mumbai') && r.text.includes('href="/"') && r.text.includes('<a href="/mumbai" class="nav-sub" aria-current="page">') && r.text.includes('class="nav-top active" aria-expanded="false" aria-controls="nav-drop-more">More') && !/\/register(\?source=[a-z0-9-]+)?#delegate/.test(r.text) && !r.text.includes('Get my Delegate Pass') && !r.text.includes('id="stickyCta"') && !r.text.includes('5,000+'), r.status);
// No pass price anywhere on the home page (the organiser, 4 Nov 2026): prices
// live on /passes and /delhi. Booth prices may stay.
const passPrices = ['4,999', '8,999', '9,999', '14,999', '19,999', '24,999', '3,999', 'INR 999', '&#8377;999', '₹999'].filter(p => r.text.includes(p));
check('/mumbai: its Delhi buttons are tagged and no pass price is on the page', ['/delhi-register?source=mumbai-hero', '/delhi-register?source=mumbai-cta'].every(m => r.text.includes(m)) && passPrices.length === 0, 'tags, or prices: ' + passPrices.join(' '));
// The photo gallery (23 Nov 2026): its own tab in every menu, and the page holds both events'
// photos. A photo file is checked too: the menu went live once before the page existed.
check('home menu has Gallery (under More)', r.text.includes('<a href="/gallery" class="nav-sub"><b>Gallery</b>'), 'no Gallery link');
r = await hit('/gallery');
const galleryTiles = (r.text.match(/class="gx-t[ "]/g) || []).length;
check('/gallery shows Mumbai 2026 and Data Science Congress 2017 photos', r.status === 200 && galleryTiles >= 100 && ['id="mumbai-2026"', 'id="dsc-2017"', 'id="gxViewer"'].every(m => r.text.includes(m)), r.status + ' tiles ' + galleryTiles);
const heroSlides = (r.text.match(/class="gx-slide[ "]/g) || []).length;
check('/gallery header has its changing photos', heroSlides >= 2 && r.text.includes('id="gxSegs"') && r.text.includes('id="gxPlay"'), 'slides ' + heroSlides);
const galleryPhoto = /href="(\/img\/gallery\/[^"]+\.webp)"/.exec(r.text);
r = galleryPhoto ? await hit(galleryPhoto[1]) : { status: 0 };
check('a gallery photo file is served', r.status === 200, (galleryPhoto ? galleryPhoto[1] : 'no photo link') + ' ' + r.status);

// ---- what a phone downloads, second pass (28 Oct 2026) ----
r = await hit('/admin');
const adminTag = /<script src="(\/admin\.js\?v=[0-9a-f]{8})"><\/script>/.exec(r.text);
check('/admin loads its code from a versioned /admin.js', !!adminTag, 'no versioned /admin.js tag');
if (adminTag) {
  r = await hit(adminTag[1]);
  check('/admin.js is JavaScript a browser may keep for a year', r.status === 200 && /javascript/.test(r.h['content-type'] || '') && /max-age=31536000/.test(r.h['cache-control'] || ''), r.status + ' ' + r.h['content-type'] + ' ' + r.h['cache-control']);
}
r = await hit('/app');
const twTag = /href="\/css\/tailwind\.css\?v=([0-9a-f]{10})"/.exec(r.text);
check('Tailwind is asked for by a hash of the build', !!twTag, 'no hashed tailwind.css link');
r = await hit('/css/fa-subset.css?v=2');
check('the icon subset draws the unlock icon', r.status === 200 && r.text.includes('.fa-unlock::before'), r.status);
r = await hit('/api/company-logo?d=infosys.com');
check('a known company icon comes through this site', r.status === 200 && /^image\//.test(r.h['content-type'] || ''), r.status + ' ' + r.h['content-type']);
r = await hit('/api/company-logo?d=no-such-company-xyz-4821.com');
check('an unknown company has no icon (a bare 404, so the card hides it)', r.status === 404 && r.text === '', r.status + ' ' + r.text.length);
r = await hit('/api/company-logo?d=' + encodeURIComponent('evil.example/../x'));
check('the company-logo route takes a hostname and nothing else', r.status === 400, r.status);

// ---- what a phone downloads (27 Oct 2026) ----
// The year is for the versioned URL the page asks for. The bare /app.js is the
// service worker's offline copy: ten minutes from the worker (the zone's Browser
// Cache TTL makes it four hours), never immutable. This check expected a year
// until 29 Oct 2026 and passed only while the edge still held a stale immutable copy.
r = await hit('/app');
r = await hit('/app.js?v=' + ((/\/app\.js\?v=([0-9a-f]{8})/.exec(r.text) || [])[1] || ''));
check('/app.js?v= is JavaScript a phone may keep for a year', r.status === 200 && /javascript/.test(r.h['content-type'] || '') && /max-age=31536000/.test(r.h['cache-control'] || ''), r.status + ' ' + r.h['content-type'] + ' ' + r.h['cache-control']);
r = await hit('/app.js');
check('bare /app.js is never kept for a year', r.status === 200 && /javascript/.test(r.h['content-type'] || '') && !/immutable|max-age=31536000/.test(r.h['cache-control'] || ''), r.status + ' ' + r.h['cache-control']);
r = await hit('/css/fonts.css?v=2');
check('the fonts come from this origin', r.status === 200 && r.text.includes('url(/fonts/manrope-latin-300-800.woff2)'), r.status);
r = await hit('/fonts/manrope-latin-300-800.woff2');
check('the body font is served and kept for a year', r.status === 200 && /immutable/.test(r.h['cache-control'] || ''), r.status + ' ' + r.h['cache-control']);
r = await hit('/css/style.css?v=20261004d');
check('stylesheets are kept for a week, not four hours', r.status === 200 && /max-age=604800/.test(r.h['cache-control'] || ''), r.status + ' ' + r.h['cache-control']);
r = await hit('/images/logo-nav.webp');
check('the small logo is served', r.status === 200 && /webp/.test(r.h['content-type'] || ''), r.status + ' ' + r.h['content-type']);
r = await hit('/favicon.ico');
check('/favicon.ico answers', r.status === 200, r.status);
r = await hit('/');
check('the home page fetches nothing from Google Fonts or the favicon service', r.status === 200 && !/fonts\.g(oogleapis|static)\.com|google\.com\/s2\/favicons/.test(r.text), r.status);

// ---- Campus Series insights reports ----
r = await hit('/insights');
check('/insights 200 with the form', r.status === 200 && r.text.includes('id="ir-form"') && r.text.includes('/api/reports/request'), r.status);
r = await hit('/reports/djsce-ai-and-employability-insights-report.pdf');
check('a report without a link is not served (302 to the form)', r.status === 302 && String(r.h.location || '').includes('/insights'), r.status + ' ' + r.h.location);
r = await hit('/reports/djsce-ai-and-employability-insights-report.pdf?t=l1.9999999999.000000000000000000000000');
check('a forged report link is refused the same way', r.status === 302, r.status);
r = await hit('/api/reports/request', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
check('the report form refuses an empty request (400, nothing kept)', r.status === 400 && /missing/.test(r.text), r.status + ' ' + r.text.slice(0, 80));
r = await hit('/api/admin/reports/summary');
check('report numbers need admin', r.status === 401, r.status);
r = await hit('/api/admin/panels/djsanghvi-21sep/send-next-reports', { method: 'POST' });
check('the reports pump needs admin', r.status === 401, r.status);
for (const [p, id] of [['/campus-djsanghvi', 'fIPXB3mTNOM'], ['/campus-jnu', '6tlYBxAPw3g']]) {
  r = await hit(p);
  check(`${p} embeds the recording, tracked`, r.status === 200 && r.text.includes('youtube-nocookie.com/embed/' + id + '?enablejsapi=1') && r.text.includes('js/watch-track.js'), r.status);
}
r = await hit('/r/djsce');
check('a report link without a token goes to the form', r.status === 302 && String(r.h.location || '').includes('/insights'), r.status + ' ' + r.h.location);
r = await hit('/w/jnu');
check('a recording link without a token still plays the video', r.status === 302 && String(r.h.location || '').includes('youtube.com/watch?v=6tlYBxAPw3g'), r.status + ' ' + r.h.location);
r = await hit('/api/reports/watch', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ report: 'no-such-report' }) });
check('the play counter answers 204 and writes nothing for an unknown recording', r.status === 204, r.status);
r = await hit('/api/admin/reports/people?what=opened');
check('who opened and who watched need admin', r.status === 401, r.status);
r = await hit('/js/watch-track.js');
check('the play tracker is served', r.status === 200 && r.text.includes('/api/reports/watch'), r.status);

// ---- panel email as server jobs ----
r = await hit('/api/cron/tick', { method: 'POST' });
check('the scheduler door needs its secret', r.status === 401, r.status);
r = await hit('/api/admin/mail-jobs');
check('the jobs view needs admin', r.status === 401, r.status);
r = await hit('/api/admin/mail-jobs/tick', { method: 'POST' });
check('the page tick needs admin', r.status === 401, r.status);
r = await hit('/admin');
// The admin page's code is its own file; read the one the page asks for (the bare
// /admin.js at the edge was a 30-hour-old immutable copy on 29 Oct 2026).
r.text += (await hit('/admin.js?v=' + ((/\/admin\.js\?v=([0-9a-f]{8})/.exec(r.text) || [])[1] || ''))).text;
check('the admin page runs panel email as server jobs', r.text.includes('function startMailJob') && r.text.includes('mail-jobs/tick') && !r.text.includes('pumpPanelReports'), 'markers');
check('the admin Overview has the Pass & badge card with Send the steps, and the scanners line', r.text.includes('function loadHelpFunnel') && r.text.includes('/api/admin/help-mail/send') && r.text.includes('Email scanners (left out)'), 'markers');
// The HTML comment beside the tags names the CDN, so the test is for a script tag pointing at it.
check('the admin page takes Chart.js and SheetJS from here, pinned, not from a CDN (30 Oct 2026)', r.text.includes('/js/vendor/chart.umd.js?v=4.6.1b') && r.text.includes('/js/vendor/xlsx.full.min.js?v=0.18.5b') && !/src="https?:\/\/cdn\.jsdelivr\.net/.test(r.text), 'markers');
// The URL the page asks for, with its query: on 30 Oct 2026 the bare path answered
// with the library while ?v=4.6.1 still answered with the week-cached home page.
r = await hit('/js/vendor/chart.umd.js?v=4.6.1b');
check('Chart.js 4.6.1 answers from here as JavaScript', r.status === 200 && /javascript/.test(r.h['content-type'] || '') && r.text.includes('Chart.js v4.6.1'), r.status + ' ' + r.h['content-type']);
r = await hit('/js/vendor/xlsx.full.min.js?v=0.18.5b');
check('SheetJS answers from here as JavaScript', r.status === 200 && /javascript/.test(r.h['content-type'] || '') && r.text.includes('SheetJS'), r.status + ' ' + r.h['content-type']);

// The way in (29 Oct 2026): the startup check, the doors it and the app use, and
// /app.js kept for a year only under its own version. Nothing is written: every
// request below is refused before it reaches a table.
r = await hit('/app');
const appV = (/\/app\.js\?v=([0-9a-f]{8})/.exec(r.text) || [])[1];
check('/app carries the startup check before its code, the scanner tell, and the sign-in note', r.text.includes('window.__bhaiBoot') && r.text.indexOf('window.__bhaiBoot') < r.text.indexOf('/app.js?v=') && r.text.includes("report('scan')") && r.text.includes('id="signin-note"'), 'markers');
r = await hit('/app.js?v=' + appV);
check('/app.js under its own version: kept for a year, and starts the check', /immutable/.test(r.h['cache-control'] || '') && r.text.includes('window.__bhaiBoot.start()'), r.h['cache-control']);
r = await hit('/app.js?v=00000000');
check('/app.js under another version: answered, never kept', r.status === 200 && r.h['cache-control'] === 'no-store', r.h['cache-control']);
r = await hit('/api/app-boot', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ stage: 'live-check' }) });
check('the startup report refuses an unknown stage (400)', r.status === 400, r.status + ' ' + r.text.slice(0, 80));
r = await hit('/api/attendees/1/track-step', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind: 'card', step: 'open' }) });
check('a badge or pass step needs the person signed in (401)', r.status === 401, r.status + ' ' + r.text.slice(0, 80));
for (const [m, p] of [['GET', '/api/admin/help-stats'], ['POST', '/api/admin/help-mail/send'], ['POST', '/api/admin/help-mail/auto'], ['GET', '/api/admin/help-mail/preview']]) {
  r = await hit(p, { method: m, headers: { 'Content-Type': 'application/json' }, body: m === 'POST' ? '{}' : undefined });
  check(`${m} ${p} needs admin (401)`, r.status === 401, r.status);
}

// "How it works" on /networking (2 Nov 2026): named cards only for people who
// shared their "I'm attending" card (name, photo stored here, title, company),
// locked cards (title, industry, city, goals) for the rest, never an id or email.
r = await hit('/api/events/1/glimpse');
const glimpse = (() => { try { return JSON.parse(r.text); } catch { return null; } })();
const gPeople = glimpse && Array.isArray(glimpse.people) ? glimpse.people : null;
const gLocked = glimpse && Array.isArray(glimpse.locked) ? glimpse.locked : null;
check('the /networking glimpse: at most 12 named and 12 locked, each with only its own fields, no id or email', r.status === 200 && gPeople && gLocked &&
  gPeople.length <= 12 && gLocked.length <= 12 &&
  gPeople.every(p => Object.keys(p).sort().join(',') === 'city,company,goals,industry,name,photo,title' && p.photo.startsWith('/api/uploads/')) &&
  gLocked.every(p => Object.keys(p).sort().join(',') === 'city,goals,industry,title') && !/"id"|"email"|\S@\S/.test(r.text), r.status + ' ' + r.text.slice(0, 160));
r = await hit('/networking');
// Since 14 Nov 2026 the glimpse is fetched by /js/nw-glimpse.js, not by a script in the page.
const nwGlimpseSrc = (/src="(\/js\/nw-glimpse\.js[^"]*)"/.exec(r.text) || [])[1];
const nwGlimpseJs = nwGlimpseSrc ? (await hit(nwGlimpseSrc)).text : '';
check('/networking carries the headline and plays the app: glimpse, Schedule Meeting, Tell your network', (r.text.includes("fetch('/api/events/1/glimpse'") || nwGlimpseJs.includes("fetch('/api/events/1/glimpse'")) && r.text.includes('Business meetings before you arrive at Bharat AI Innovation') &&
  r.text.includes('Schedule Meeting') && r.text.includes('Tell your network'), 'markers');

// The networking app email (3 Nov 2026): its preview and numbers are the admin's;
// its open picture answers anyone with a gif and counts only a signed one.
r = await hit('/api/admin/netmail-preview');
check('the networking email preview needs admin', r.status === 401, r.status);
r = await hit('/api/admin/netmail-status');
check('the networking email numbers need admin', r.status === 401, r.status);
r = await hit('/api/netmail-open?a=1&s=0');
check('the networking email open picture answers a gif, never cached', r.status === 200 && /image\/gif/.test(r.h['content-type'] || '') && /no-store/.test(r.h['cache-control'] || ''), r.status + ' ' + r.h['content-type']);
// Its phone draws these where a person's photo would go: one missing is a broken
// picture in every email.
for (const n of [1, 2, 3]) {
  r = await hit('/images/email/person-hidden-' + n + '.png');
  check('the networking email stand-in picture ' + n + ' is served', r.status === 200 && /image\/png/.test(r.h['content-type'] || ''), r.status + ' ' + r.h['content-type']);
}

// The Inquiries desk (12 Nov 2026): its screen is a file of its own, loaded at the
// version the admin script names, and every new route is the admin's only.
{
  const adminTagNow = /\/admin\.js\?v=([0-9a-f]{8})/.exec((await hit('/admin')).text);
  const adminJs = adminTagNow ? (await hit('/admin.js?v=' + adminTagNow[1])).text : '';
  const ver = (/INQ_DESK_VERSION = '([^']+)'/.exec(adminJs) || [])[1] || '';
  check('/admin.js names the Inquiries desk version', !!ver, 'INQ_DESK_VERSION missing from /admin.js');
  r = await hit('/js/admin-inquiries.js?v=' + ver);
  check('the Inquiries desk script is served at that version', r.status === 200 && /window\.InqDesk|w\.InqDesk = \{/.test(r.text), r.status + ' ' + r.text.slice(0, 80));
  r = await hit('/css/admin-inquiries.css?v=' + ver);
  check('the Inquiries desk stylesheet is served at that version', r.status === 200 && r.text.includes('.iqd'), r.status);
  for (const [path, method] of [['/api/admin/inquiry-settings', 'GET'], ['/api/admin/inquiries/bulk', 'POST'], ['/api/admin/inquiries/bulk-reply', 'POST'], ['/api/admin/inquiries/digest', 'POST'], ['/api/admin/inquiries/ack-preview', 'GET']]) {
    r = await hit(path, method === 'GET' ? {} : { method, headers: { 'content-type': 'application/json' }, body: '{}' });
    check('Inquiries: ' + method + ' ' + path + ' needs admin', r.status === 401, r.status);
  }
}

// A speaker's own talk page (12 Nov 2026): /app/my-talk, from the "please add your
// details" email. Read-only: the forged link is refused before anything is read or written.
{
  let r = await hit('/app/my-talk?t=probe');
  check('/app/my-talk answers, kept out of search and never cached', r.status === 200 && r.text.includes('/static/talk-self.js') && r.h['x-robots-tag'] === 'noindex' && /no-store/.test(r.h['cache-control'] || ''), r.status + ' ' + r.h['x-robots-tag'] + ' ' + r.h['cache-control']);
  const v = (/talk-self\.js\?v=([0-9A-Za-z]+)/.exec(r.text) || [])[1] || '';
  r = await hit('/static/talk-self.js?v=' + v);
  check('its script is served as JavaScript at that version', r.status === 200 && /javascript/.test(r.h['content-type'] || '') && r.text.includes('/api/talk-self/'), r.status + ' ' + r.h['content-type']);
  r = await hit('/static/talk-self.css?v=' + v);
  check('its stylesheet is served as CSS at that version', r.status === 200 && /text\/css/.test(r.h['content-type'] || '') && r.text.includes('.ts-save'), r.status + ' ' + r.h['content-type']);
  const forged = '/api/talk-self/7.1799999999.' + '0'.repeat(32);
  r = await hit(forged);
  check('a forged talk link is refused, and says what to do', r.status === 404 && r.text.includes('Open it again from the email'), r.status + ' ' + r.text.slice(0, 80));
  r = await hit(forged, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: '{"topic":"probe"}' });
  check('a forged talk link cannot write', r.status === 404, r.status);
  r = await hit('/api/admin/innovation-talks/auto/preview');
  check('the automatic email preview needs admin', r.status === 401, r.status);
}

// AI crawlers (12 Dec 2026): Cloudflare's "Training" policy used to answer them 403 and its
// Bot Preference Sync wrote "stay out" above robots.txt. Both off; public/robots.txt decides.
// If this fails: Cloudflare → Security → Settings → Bot traffic → AI Crawler and Agent access policies.
{
  const bots = {
    GPTBot: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.2; +https://openai.com/gptbot',
    ClaudeBot: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0; +claudebot@anthropic.com)',
    PerplexityBot: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)',
    CCBot: 'CCBot/2.0 (https://commoncrawl.org/faq/)',
    Googlebot: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
    bingbot: 'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)',
  };
  const refused = [];
  for (const [name, ua] of Object.entries(bots)) {
    const res = await hit('/ai-in-healthcare', { headers: { 'user-agent': ua } });
    if (res.status !== 200 || !res.text.includes('AI in Healthcare')) refused.push(`${name} ${res.status}`);
  }
  check('search engines and AI crawlers can read the site (Cloudflare lets them in)', refused.length === 0, refused.join(', '));
  const robots = await hit('/robots.txt');
  const www = await fetch('https://www.bharataiinnovation.com/conference?from=check', { redirect: 'manual' });
  check('www sends people to bharataiinnovation.com, keeping the page and the ?', www.status === 301 && www.headers.get('location') === 'https://bharataiinnovation.com/conference?from=check', www.status + ' ' + www.headers.get('location'));
  const bing = await hit('/BingSiteAuth.xml');
  check('Bing Webmaster Tools can still verify the site (BingSiteAuth.xml)', bing.status === 200 && bing.text.includes('6917AB6AE5446388680023C0D022E0CC'), bing.status);
  check('robots.txt is ours alone, and welcomes GPTBot and ClaudeBot',robots.status === 200 && !/Cloudflare Managed/i.test(robots.text) && /User-agent: GPTBot[\s\S]*?User-agent: ClaudeBot[\s\S]*?User-agent: \*\s*\nDisallow: \/admin/.test(robots.text), robots.text.slice(0, 120));
}

console.log(fails ? `\n${fails} FAILED` : '\nall production checks passed');
process.exit(fails ? 1 : 0);
