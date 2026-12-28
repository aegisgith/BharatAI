// End to end: /partner, redesigned again and live on 9 Dec 2026 (the organiser: "deploy new page"), on a
// phone and a laptop in a real browser, through delhi-harness.mjs (the real worker on real SQLite, email
// played). Every Delhi price of the page it replaced kept, the goal and budget filter, each Enquire button
// carried into the form, an enquiry saved and the team told, the photos (Mumbai 2026 only on the cards,
// Data Science Congress only in its own band, never OneVio), and animations off. Run by run-all.mjs.
const fs = require('fs');
const path = require('path');
const { chromium } = require('./playwright.cjs');
const BASE = 'http://localhost:' + (process.env.HARNESS_PORT || 8817);
const ROOT = path.join(__dirname, '..', '..');
let fails = 0;
const check = (n, ok, d = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  <- ' + d)); if (!ok) fails++; };
const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
const LAPTOP = { viewport: { width: 1366, height: 800 } };
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const dec = (v) => v.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&rsquo;/g, '’').replace(/&#8377;/g, '₹').replace(/\s+/g, ' ').trim();
const bodyOf = (html) => html.slice(html.indexOf('<body')).replace(/<script[\s\S]*?<\/script>/g, '').replace(/<!--[\s\S]*?-->/g, '');
const textOf = (html) => dec(bodyOf(html));

const open = async (ctx, at = '/partner') => {
  const p = await ctx.newPage();
  p.errs = [];
  p.on('pageerror', (e) => p.errs.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error' && !/40\d|500/.test(m.text())) p.errs.push(m.text()); });
  await p.goto(BASE + at, { waitUntil: 'networkidle' });
  await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; return document.fonts.ready; });
  await p.waitForTimeout(600);
  return p;
};
const box = (p, sel) => p.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, w: r.width, h: r.height }; }, sel);
const fits = (p) => p.evaluate(() => document.documentElement.scrollWidth <= 391);
const enquire = async (p, name) => { const a = p.locator(`.pv-card a[data-enquire="${name}"]`); await a.scrollIntoViewIfNeeded(); await a.tap(); await p.waitForTimeout(700); };
const shownCards = (p) => p.evaluate(() => [...document.querySelectorAll('.pv-card')].filter((c) => !c.hidden).map((c) => c.querySelector('h4').textContent));

(async () => {
  // ======== the source ========
  const now = read('public/partner.html');
  const before = read('docs/page-backups/partner-before-v2-2026-12-09.html');
  const body = textOf(now);

  // Every Delhi item and price of the page this replaced (its Delhi list) is a card here, at the same price.
  const oldRows = [...before.matchAll(/<li class="dx-sale-row"><div><b>(.*?)<\/b><span>.*?<\/span><\/div><p>(.*?)<\/p>/g)].map((m) => dec(m[1]) + ' = ' + dec(m[2]));
  const cards = [...now.matchAll(/<article class="pv-card[^"]*"[^>]*>[\s\S]*?<h4>([\s\S]*?)<\/h4>[\s\S]*?<p class="pv-price[^"]*">([\s\S]*?)<\/p>/g)].map((m) => dec(m[1]) + ' = ' + dec(m[2]));
  check('the old page is kept, and its Delhi list is read', oldRows.length === 14, oldRows.length);
  check('every Delhi item and price of the old page is a card, nothing more', oldRows.length === cards.length && oldRows.every((r) => cards.includes(r)), oldRows.filter((r) => !cards.includes(r)).join(' | ') + ' / ' + cards.filter((c) => !oldRows.includes(c)).join(' | '));
  check('the filter starts by counting them all', now.includes(`<span id="pv-count">All ${cards.length} packages</span>`));

  // What may never be on it
  check('no awards: they are AGBA\'s, not Bharat AI Innovation\'s (the organiser, 9 Dec 2026)', !/trophy|trophies|award categor|awards moment|winners/i.test(body));
  check('no government backing claim, and no MeitY', !/backed by|supported by|government partner|endorsed by|under the aegis|meity/i.test(body));
  check('no attendance figure from Mumbai', !/\b673\b/.test(body));
  // Who comes, and the path to business (the organiser, 10 Dec 2026): the registered total is shown,
  // how many came is never said (the desk let people in unscanned), shares say where they come from.
  const aud = (now.match(/<section class="pv-sec bz-aud" id="audience">[\s\S]*?<\/section>/) || [''])[0];
  const biz = (now.match(/<section class="pv-sec pv-sec--tint bz-path" id="business">[\s\S]*?<\/section>/) || [''])[0];
  check('who comes: the buyers are called prospective buyers (the organiser, 10 Dec 2026)', aud.includes('22% prospective AI buyers') && !/22% buy AI/.test(aud));
  check('no page says 5,000+ beside the 4,461 registered (the organiser, 10 Dec 2026: "change it")', ['exhibition.html', 'conference.html', 'campus-djsanghvi.html', 'campus-jnu.html', 'campus-series.html', 'insights.html', 'past-speakers.html', 'partner.html', 'llms.txt'].every((f) => !/5,000\+ (visitors|researchers|AI professionals)/.test(read('public/' + f))) && read('public/exhibition.html').includes('<b>4,461 registered</b><span>for Mumbai 2026 and its campus panels</span>') && read('public/campus-series.html').includes('4,461 people registered for Mumbai 2026 and its two campus panels.'));
  check('who comes: no words that put people in the room or the hall (the organiser, 10 Dec 2026)', aud.includes('Who registered <em>for Mumbai 2026</em>') && !/in the room|in the hall|in one hall|who came|turned up/i.test(aud));
  check('who comes: the registered total, said as registered', /<b>4,461<\/b><span>people registered for the Mumbai conference and exhibition, and its two campus panels\.<\/span>/.test(aud));
  check('who comes: no count of who came, scanned or checked in', !/\b67[37]\b|checked in|attended|footfall/i.test(aud + biz));
  check('who comes: each chart says it is from scanned badges', (aud.match(/scanned (at the entrance|badges)/g) || []).length === 3);
  check('who comes: the job bars and the sector columns each add up', [...aud.matchAll(/<ul class="bz-bars"[\s\S]*?<\/ul>|<ol class="bz-cols"[\s\S]*?<\/ol>/g)].map((m) => [...m[0].matchAll(/<b>(\d+)%<\/b>/g)].reduce((t, x) => t + Number(x[1]), 0)).join() === '101,101');
  check('who comes: companies in four groups, no government department, no OneVio', (aud.match(/class="bz-org-g"/g) || []).length === 4 && (aud.match(/<ul class="bz-chips">[\s\S]*?<\/ul>/g) || []).join('').split('<li>').length - 1 >= 40 && !/ministry|department of|government of|onevio/i.test((aud.match(/<div class="bz-org-groups">[\s\S]*?<\/div>\s*<\/div>\s*<\/div>/) || [''])[0]));
  check('who comes: Hosted Buyers and the Campus Series are linked', aud.includes('href="/hosted-buyers"') && aud.includes('href="/campus-series"'));
  check('the path: eight numbered steps in three parts, then the form', (biz.match(/class="bz-num">\d</g) || []).map((x) => x.slice(-2, -1)).join('') === '12345678' && (biz.match(/class="bz-phase"/g) || []).length === 3 && biz.includes('href="#enquire"'));
  check('the path: the small screens are pictures, hidden from screen readers', (biz.match(/class="bz-glimpse" aria-hidden="true"/g) || []).length === 7);
  check('the section menu opens both', now.includes('<a href="#audience">Who comes</a>') && now.includes('<a href="#business">How you get business</a>') && now.includes('/css/partner-biz.css?v='));
  check('no dash used as punctuation in what people read', !/—/.test(body));
  check('no preview leftovers', !/noindex|pv-todo|PREVIEW ONLY/.test(now) && now.includes('<meta name="robots" content="index, follow'));

  // The form, the buttons and the address
  const chosen = [...now.matchAll(/data-enquire="([^"]+)"/g)].map((m) => m[1]);
  const offered = [...now.matchAll(/<option value="([^"]+)"/g)].map((m) => m[1]);
  check('every Enquire button has its line in the form', chosen.length >= 20 && chosen.every((c) => offered.includes(c)), chosen.filter((c) => !offered.includes(c)).join(','));
  check('without the script, each button still reaches the sponsorship form', [...now.matchAll(/<a href="([^"]+)"[^>]*data-enquire=/g)].every((m) => m[1] === '/contact#sponsorship'));
  check('the form offers the sponsorship deck', offered.includes('Sponsorship deck'));
  check('sponsors write to the sponsorship address', /mailto:partner@bharataiinnovation\.com/.test(now));
  check('the home page\'s links still land: #delhi and #enquire', now.includes('id="delhi"') && now.includes('id="enquire"'));
  // Pass worths at Delhi's own prices (/delhi-register), not Mumbai's later ones in llms.txt.
  const reg = read('public/delhi-register.html');
  const priceOf = (name) => (reg.match(new RegExp(name + ' ₹([0-9]+(?:,[0-9]+)*)')) || [])[1];
  check('the VIP pass worth matches Delhi\'s price', !!priceOf('VIP') && now.includes('&#8377;' + priceOf('VIP') + ' + GST per pass'), priceOf('VIP'));
  check('the Delegate pass worth matches Delhi\'s price', !!priceOf('Delegate') && now.includes('&#8377;' + priceOf('Delegate') + ' + GST per pass'), priceOf('Delegate'));

  // The generated blocks stay where their generators and the worker fill them
  const strip = (h) => { const s = h.replace(/\r\n/g, '\n'); return s.slice(s.indexOf('<!-- exhibitors:start'), s.indexOf('<!-- exhibitors:end -->')); };
  check('the exhibitor strip is the same block the Mumbai page carries', strip(now).length > 1000 && strip(now) === strip(read('public/mumbai.html')));
  check('the logo generator keeps this copy up to date', read('scripts/gen-exhibitor-logos.mjs').includes("fill('public/partner.html', home)"));
  check('the partners strip keeps its markers', now.includes('<!-- partners-strip:start -->') && now.includes('<!-- partners-strip:end -->'));

  // Photos: Mumbai 2026 from the approved lists only (never OneVio); Data Science Congress only in its band
  const gallery = JSON.parse(read('scripts/data/gallery.json'));
  const site = JSON.parse(read('scripts/data/mumbai-2026-photos.json')).photos.map((x) => '/img/mumbai-2026/' + x.slug);
  const ok = new Set([...site, ...gallery.mumbai2026.filter((x) => x.slug).map((x) => '/img/gallery/mumbai-2026/' + x.slug), ...gallery.mumbai2026.filter((x) => x.site).map((x) => '/img/mumbai-2026/' + x.site)]);
  const mumbai = [...new Set([...now.matchAll(/\/img\/(?:gallery\/)?mumbai-2026\/[a-z0-9-]+?(?=(?:-720)?\.webp)/g)].map((m) => m[0]))];
  check('every Mumbai photo is on an approved list', mumbai.length >= 25 && mumbai.every((u) => ok.has(u)), mumbai.filter((u) => !ok.has(u)).join(', '));
  check('no photo the gallery keeps out (OneVio asked)', !/startup-pavilion-aisle|startup-pavilion-sign/.test(now));
  const dscAt = now.indexOf('<section class="pv-dsc"');
  const dscEnd = now.indexOf('</section>', dscAt);
  const dscPics = [...now.matchAll(/(?:images\/gallery|img\/t)\/[A-Z0-9_]+\.webp/g)];
  check('Data Science Congress photos sit only in their own band', dscPics.length >= 5 && dscPics.every((m) => m.index > dscAt && m.index < dscEnd), dscPics.length);
  check('and the band says whose they are', /aria-label="Data Science Congress, the predecessor to Bharat AI Innovation"/.test(now) && now.slice(dscAt, dscEnd).includes('Data Science Congress 2017, the main stage'));

  const browser = await chromium.launch({ channel: 'msedge', headless: true });

  // ======== on a phone ========
  const phone = await browser.newContext(PHONE);
  let p = await open(phone);
  check('phone: the title reads whole', (await p.locator('h1').innerText()).replace(/\s+/g, ' ').trim() === 'Sponsor Bharat AI', await p.locator('h1').innerText());
  check('phone: the main button shows at once', (await box(p, '.pv-hero-actions .btn')).bottom < 844);
  check('phone: no sideways scroll', await fits(p));
  check('phone: the Mumbai photo wall swipes sideways', await p.evaluate(() => { const m = document.querySelector('.pv-mosaic'); return m.scrollWidth > m.clientWidth + 100 && m.getBoundingClientRect().width <= 391; }));
  check('phone: no bar over the hero', !(await p.evaluate(() => document.getElementById('pr-bar').classList.contains('is-up'))));

  // The phone page (11 Dec 2026, the organiser: "world class for mobile view ... not too much text, speakers'
  // photos small, credibility, a relevant picture for each option"): half as long, nothing cut at the edge.
  const ph = await p.evaluate(() => {
    const total = document.documentElement.scrollHeight;
    const cut = [];
    document.querySelectorAll('section *, .pstrip *').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (!r.width || (r.right <= 391 && r.left >= -1) || el.closest('.pr-hp, .sr-only')) return;
      for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) { if (getComputedStyle(a).overflowX !== 'visible') return; }
      cut.push(el.tagName.toLowerCase() + '.' + String(el.className).split(' ')[0]);
    });
    const vis = (el) => !!el && getComputedStyle(el).display !== 'none';
    return {
      screens: total / innerHeight, cut: [...new Set(cut)].slice(0, 6),
      stats: [...document.querySelectorAll('.pv-hero-stats b')].map((b) => b.textContent).join('|'),
      short: vis(document.querySelector('.pv-hero-lead.pv-m')) && !vis(document.querySelector('.pv-hero-lead.pv-d')),
      speaker: Math.round(document.querySelector('#sp-row-partner li').getBoundingClientRect().width),
      cards: [...document.querySelectorAll('.pv-card')].map((c) => ({ n: c.querySelector('h4').textContent, h: Math.round(c.getBoundingClientRect().height), pic: !!c.querySelector('.pv-card-photo img[src*="mumbai-2026"]') })),
      kind: [...document.querySelectorAll('.pv-kind > div')].map((d) => !!d.querySelector('img.pv-kind-img[src*="mumbai-2026"]')),
    };
  });
  check('phone: the page is about half as long as before (it was 39 screens)', ph.screens < 21, ph.screens.toFixed(1));
  check('phone: nothing runs off the right edge outside a row you swipe', ph.cut.length === 0, ph.cut.join(', '));
  check('phone: the hero says it short and shows the numbers that make the case', ph.short && ph.stats === '4,461|4 in 10|100+', ph.stats);
  check('phone: speakers\' photos are small, as on the home page', ph.speaker <= 180, ph.speaker);
  check('phone: every package card shows a Mumbai photo, its name and price at a glance', ph.cards.every((c) => c.pic && c.h <= 230), JSON.stringify(ph.cards.filter((c) => !c.pic || c.h > 230)));
  check('phone: every in-kind option has its photo too', ph.kind.length === 3 && ph.kind.every(Boolean));

  // Choose by budget
  await p.locator('.pv-chip[data-band="hi"]').scrollIntoViewIfNeeded();
  await p.locator('.pv-chip[data-band="hi"]').tap();
  let shown = await shownCards(p);
  check('filter: ₹50 Lakhs and above shows Title and Powered Partner, and what is priced on request', shown.includes('Title Partner') && shown.includes('Powered Partner') && shown.includes('Custom Activation') && !shown.includes('Lanyard') && !shown.includes('Knowledge Partner'), shown.join('|'));
  check('filter: it says how many match', /^\d+ of \d+ packages match$/.test(await p.locator('#pv-count').innerText()), await p.locator('#pv-count').innerText());
  await p.locator('.pv-chip[data-goal="launch"]').tap();
  shown = await shownCards(p);
  check('filter: goal and budget together', shown.length >= 1 && shown.every((n) => ['Title Partner', 'Innovation Partner', 'Custom Activation'].includes(n)), shown.join('|'));
  await p.locator('#pv-reset').tap();
  check('filter: Show all brings every card back', (await shownCards(p)).length === cards.length && /^All \d+ packages$/.test(await p.locator('#pv-count').innerText()));

  // An Enquire button, then the form, on the real worker
  await enquire(p, 'Knowledge Partner');
  check('phone: Enquire on a tier stays on this page', p.url().endsWith('/partner'), p.url());
  check('phone: the form already says which tier', (await p.inputValue('#pr-interest')) === 'Knowledge Partner', await p.inputValue('#pr-interest'));
  const sec = await box(p, '#enquire');
  check('phone: and is on the screen', sec.top < 200 && sec.bottom > 400, JSON.stringify(sec));
  await enquire(p, 'Conference Bag');
  check('phone: Enquire on an option does the same', (await p.inputValue('#pr-interest')) === 'Conference Bag', await p.inputValue('#pr-interest'));

  const send = () => p.locator('#pr-submit').tap();
  const says = async () => { await p.waitForTimeout(150); return p.locator('#pr-error').innerText(); };
  await send();
  check('form: no name is named, under the box', /your name/.test(await says()) && (await p.locator('#pr-name').getAttribute('aria-invalid')) === 'true');
  await p.fill('#pr-name', 'Test Sponsor');
  await send();
  check('form: no company is named', /your company/.test(await says()));
  await p.fill('#pr-company', 'Test Bank');
  await p.fill('#pr-email', 'not-an-email');
  await send();
  check('form: a bad email is named', /work email/.test(await says()));
  await p.fill('#pr-email', 'head@testbank.example');
  await p.fill('#pr-mobile', '12345');
  await send();
  check('form: a short mobile is named', /10 digits/.test(await says()));
  await p.fill('#pr-mobile', '+91 90000 00000');
  await p.fill('#pr-message', 'Reach CIOs in banking');
  const countBefore = (await (await fetch(BASE + '/__inquiries')).json()).length;
  await send();
  await p.waitForSelector('#pr-done:not([hidden])', { timeout: 8000 }).catch(() => {});
  check('form: it thanks them and says where the reply goes', /Thank you, Test Sponsor/.test(await p.locator('#pr-done').innerText()) && /head@testbank\.example/.test(await p.locator('#pr-done').innerText()));
  check('form: the form is gone once sent', !(await p.locator('#pr-form').isVisible()));
  const rows = await (await fetch(BASE + '/__inquiries')).json();
  const row = rows[rows.length - 1] || {};
  check('form: one enquiry reached the database', rows.length === countBefore + 1, rows.length - countBefore);
  check('form: as a sponsorship enquiry', row.inquiry_type === 'sponsorship', row.inquiry_type);
  check('form: its subject names what they chose', row.subject === 'Delhi 2027 · Sponsorship · Conference Bag', row.subject);
  check('form: with their details', row.name === 'Test Sponsor' && row.email === 'head@testbank.example' && row.organization === 'Test Bank' && row.phone === '+91 90000 00000', JSON.stringify(row));
  check('form: and their goals', /Interested in, for Delhi 2027 \(28–29 July 2027, Bharat Mandapam\): Conference Bag/.test(row.message) && /Reach CIOs in banking/.test(row.message), row.message);
  const mail = await (await fetch(BASE + '/__mail')).json();
  check('form: the team is emailed', JSON.stringify(mail).includes('Conference Bag') || JSON.stringify(mail).includes('Test Sponsor'), JSON.stringify(mail).slice(0, 200));
  check('phone: no script errors', p.errs.length === 0, p.errs.join(' | '));
  await p.close();

  // A robot fills the hidden box; a failed send
  p = await open(phone);
  const countA = (await (await fetch(BASE + '/__inquiries')).json()).length;
  await p.fill('#pr-name', 'Robot'); await p.fill('#pr-company', 'Robot Co'); await p.fill('#pr-email', 'r@example.org'); await p.fill('#pr-mobile', '9000000000');
  await p.evaluate(() => { document.getElementById('pr-website').value = 'spam'; });
  await p.locator('#pr-submit').tap();
  await p.waitForTimeout(500);
  check('form: a robot sees thanks and nothing is saved', (await p.locator('#pr-done').isVisible()) && (await (await fetch(BASE + '/__inquiries')).json()).length === countA);
  await p.close();
  const down = await browser.newContext(PHONE);
  await down.route('**/api/inquiries', (r) => r.abort());
  p = await open(down);
  await p.fill('#pr-name', 'Test'); await p.fill('#pr-company', 'Co'); await p.fill('#pr-email', 't@example.org'); await p.fill('#pr-mobile', '9000000000');
  await p.locator('#pr-submit').tap();
  await p.waitForTimeout(600);
  const txt = await p.locator('#pr-error').innerText();
  check('form: no connection says so, with the number to call', /check your internet/.test(txt) && /89765 80367/.test(txt) && !/Failed to fetch/.test(txt), txt);
  check('form: what they typed stays, and the button works again', (await p.inputValue('#pr-name')) === 'Test' && !(await p.locator('#pr-submit').isDisabled()) && /Start the Conversation/.test(await p.locator('#pr-submit').innerText()));
  await p.close();
  await down.close();

  // Call me back (11 Dec 2026): from the hero and from the bar, a short sheet; saved as a sponsorship enquiry
  p = await open(phone);
  await p.locator('.pv-hero [data-callback]').tap();
  await p.waitForTimeout(400);
  check('call back: the hero button opens the sheet', await p.evaluate(() => document.getElementById('cb-sheet').open));
  await p.locator('#cb-send').tap();
  check('call back: no name is named, under the box', /your name/.test(await p.locator('#cb-err').innerText()) && (await p.locator('#cb-name').getAttribute('aria-invalid')) === 'true');
  await p.fill('#cb-name', 'Call Sponsor'); await p.fill('#cb-company', 'Call Bank');
  await p.fill('#cb-mobile', '98765');
  await p.locator('#cb-send').tap();
  check('call back: a short mobile is named', /10 digits/.test(await p.locator('#cb-err').innerText()));
  await p.fill('#cb-mobile', '+91 98765 43210'); await p.fill('#cb-email', 'cfo@callbank.example');
  const cbBefore = (await (await fetch(BASE + '/__inquiries')).json()).length;
  await p.locator('#cb-send').tap();
  await p.waitForSelector('#cb-done:not([hidden])', { timeout: 8000 }).catch(() => {});
  check('call back: it thanks them and says which number we will call', /Thank you, Call Sponsor/.test(await p.locator('#cb-done').innerText()) && /\+91 98765 43210/.test(await p.locator('#cb-done').innerText()));
  const cbRows = await (await fetch(BASE + '/__inquiries')).json();
  const cb = cbRows[cbRows.length - 1] || {};
  check('call back: one sponsorship enquiry, marked as a call back', cbRows.length === cbBefore + 1 && cb.inquiry_type === 'sponsorship' && cb.subject === 'Delhi 2027 · Sponsorship · Call me back' && /call_back/.test(String(cb.metadata)) && cb.phone === '+91 98765 43210' && cb.organization === 'Call Bank', JSON.stringify(cb).slice(0, 300));
  await p.locator('#cb-done [data-cb-close]').tap();
  await p.waitForTimeout(300);
  check('call back: Close shuts the sheet and the page scrolls again', !(await p.evaluate(() => document.getElementById('cb-sheet').open)) && !(await p.evaluate(() => document.documentElement.classList.contains('cb-lock'))));
  await p.locator('#delhi').scrollIntoViewIfNeeded();
  await p.waitForTimeout(500);
  check('call back: the bar under the packages offers it too', await p.evaluate(() => document.getElementById('pr-bar').classList.contains('is-up')) && (await p.locator('.pr-bar [data-callback]').innerText()).includes('Call me back'));
  await p.locator('.pr-bar [data-callback]').tap();
  await p.waitForTimeout(400);
  check('call back: and opens the same sheet', await p.evaluate(() => document.getElementById('cb-sheet').open));
  check('call back: no script errors', p.errs.length === 0, p.errs.join(' | '));
  await p.close();
  await phone.close();

  // ======== on a laptop ========
  const laptop = await browser.newContext(LAPTOP);
  p = await open(laptop);
  check('laptop: words and photo sit side by side in the hero', (await box(p, '.pv-hero-photo')).left > (await box(p, '.pv-hero h1')).left + 200);
  check('laptop: three cards to a row, the top tier across two', await p.evaluate(() => { const c = [...document.querySelectorAll('[data-group="pv-g1"] .pv-card')]; const w = c.map((x) => x.getBoundingClientRect().width); return c.length === 5 && w[0] > w[1] * 1.8 && c[2].getBoundingClientRect().top === c[3].getBoundingClientRect().top && c[3].getBoundingClientRect().top === c[4].getBoundingClientRect().top; }));
  check('laptop: the top tier\'s list is open', await p.locator('[data-group="pv-g1"] .pv-card--wide details').evaluate((d) => d.open));
  check('laptop: the comparison table fits without sideways scroll', await p.evaluate(() => { const w = document.querySelector('.pv-cmp-wrap'); return w.scrollWidth <= w.clientWidth + 1; }));
  check('laptop: the Data Science Congress main stage spreads across', (await box(p, '.pv-dsc-main img')).w > 1000);
  check('laptop: no bar', !(await p.locator('#pr-bar').isVisible()));
  // "Your path to business" as a moving story (28 Dec 2026, js/partner-path.js): the words are the page's own
  const story = await p.evaluate(() => { const card = [...document.querySelectorAll('#business .bz-step:not(.bz-step--cta)')].map((x) => x.querySelector('h3').textContent + x.querySelector('p').textContent), told = [...document.querySelectorAll('.px-step')].map((x) => x.querySelector('.px-tit').textContent + x.querySelector('.px-body p').textContent); return { same: card.join('|') === told.join('|'), n: document.querySelectorAll('.px-step').length, end: !!document.querySelector('.px-end a[href="#enquire"]'), hidden: document.querySelector('.px-view').getAttribute('aria-hidden') === 'true' }; });
  check('the path story: eight steps, in the page\'s own words, then the form; the drawing hidden from screen readers', story.same && story.n === 8 && story.end && story.hidden, JSON.stringify(story));
  await p.evaluate(() => { const s = document.querySelector('.px-stage'); scrollTo(0, s.getBoundingClientRect().top + scrollY - 140); });
  await p.locator('.px-step button').nth(4).click();
  await p.waitForTimeout(900);
  check('the path story: a step you choose is shown, and only that one', await p.evaluate(() => document.querySelectorAll('.px-step')[4].classList.contains('is-on') && [...document.querySelectorAll('.px-screen')].filter((x) => !x.hidden).map((x) => x.dataset.s).join() === '4'));
  await p.locator('.px-play').click();
  await p.waitForTimeout(1700); // the backdrop photo ends its fade
  const moving = await p.evaluate(() => document.querySelector('.px').getAnimations({ subtree: true }).filter((a) => a.playState === 'running').map((a) => a.effect.target.className + ' ' + (a.transitionProperty || '')));
  check('the path story: Pause stops every movement', moving.length === 0 && await p.locator('.px-play').getAttribute('aria-label') === 'Play the story', moving.join(', '));
  check('laptop: keeps its long lines; the phone\'s short ones and numbers stay hidden', await p.evaluate(() => getComputedStyle(document.querySelector('.pv-hero-lead.pv-d')).display !== 'none' && getComputedStyle(document.querySelector('.pv-hero-lead.pv-m')).display === 'none' && getComputedStyle(document.querySelector('.pv-hero-stats')).display === 'none'));
  check('laptop: no sideways scroll', await p.evaluate(() => document.documentElement.scrollWidth <= 1366));
  check('laptop: no script errors', p.errs.length === 0, p.errs.join(' | '));
  await p.close();

  // ======== /exhibition: the same story for a booth, and what every booth gets, before the prices (28 Dec 2026) ========
  p = await open(laptop, '/exhibition');
  const booth = await p.evaluate(() => { const card = [...document.querySelectorAll('#business .bz-step:not(.bz-step--cta)')].map((x) => x.querySelector('h3').textContent + x.querySelector('p').textContent), told = [...document.querySelectorAll('.px-step')].map((x) => x.querySelector('.px-tit').textContent + x.querySelector('.px-body p').textContent); return { same: card.join('|') === told.join('|'), n: told.length, end: !!document.querySelector('.px-end a[href="#packages"]') }; });
  check('/exhibition: the story has eight steps in the page\'s own words, then the booths', booth.same && booth.n === 8 && booth.end, JSON.stringify(booth));
  check('/exhibition: the stage and the AI Marketplace are the two big cards, the app and the badge scan under them, all above the booths', await p.evaluate(() => { const top = (s) => document.querySelector(s).getBoundingClientRect().top; const big = [...document.querySelectorAll('#value .xv-b h3')].map((x) => x.textContent), small = [...document.querySelectorAll('#value .xv-item h3')].map((x) => x.textContent); return big.length === 2 && /Innovation Talk/.test(big[0]) && /AI Marketplace/.test(big[1]) && small.length === 2 && /networking app/.test(small[0]) && /badge/i.test(small[1]) && top('#value') < top('#delhi'); }));
  await p.evaluate(() => { const s = document.querySelector('.px-stage'); scrollTo(0, s.getBoundingClientRect().top + scrollY - 140); });
  for (const [i, s, what] of [[0, '8', 'the AI Marketplace'], [4, '9', 'the talk on stage'], [5, '4', 'the badge scan']]) {
    await p.locator('.px-step button').nth(i).click();
    await p.waitForTimeout(900);
    check('/exhibition: step ' + (i + 1) + ' shows ' + what, await p.evaluate(([n, want]) => document.querySelectorAll('.px-step')[n].classList.contains('is-on') && [...document.querySelectorAll('.px-screen')].filter((x) => !x.hidden).map((x) => x.dataset.s).join() === want, [i, s]));
  }
  check('/exhibition: no sideways scroll, no script errors', await p.evaluate(() => document.documentElement.scrollWidth <= 1366) && p.errs.length === 0, p.errs.join(' | '));
  await p.close();
  await laptop.close();

  // ======== animations off (the organiser's own setting) ========
  const calm = await browser.newContext({ ...PHONE, reducedMotion: 'reduce' });
  p = await open(calm);
  await enquire(p, 'Powered Partner');
  check('animations off: Enquire still carries the choice', (await p.inputValue('#pr-interest')) === 'Powered Partner');
  check('animations off: no sideways scroll', await fits(p));
  check('animations off: the path story stands still and offers full motion', await p.evaluate(() => !document.querySelector('.px').classList.contains('is-moving') && document.querySelector('.px-full').textContent === 'Play full motion' && !document.querySelector('.px-full').hidden));
  await p.close();
  await calm.close();

  await browser.close();
  console.log(fails ? `\n${fails} check(s) failed` : '\nall partner page checks passed');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
