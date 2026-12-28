// End to end: a phone and a laptop in a real browser on the Delhi 2027 page, through
// delhi-harness.mjs (the real worker and real SQLite behind the form). Animations are
// off on the phone (style.css disables them for people who turned them off, and the
// page must still show everything). Also: the menu fits on one row on every page, and
// the home page's heading font and Hindi line. Run by run-all.mjs.
const fs = require('fs');
const path = require('path');
const { chromium } = require('./playwright.cjs');
const BASE = 'http://localhost:' + (process.env.HARNESS_PORT || 8786);
let fails = 0;
const check = (n, ok, d = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  <- ' + d)); if (!ok) fails++; };
const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: 'reduce', userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36' };
const settled = async (p) => { await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1200); };

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    // ======== the phone, top to bottom ========
    const ctx = await browser.newContext(PHONE);
    const page = await ctx.newPage();
    const errors = [];
    const missing = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('response', (r) => { if (r.status() >= 400 && r.url().startsWith(BASE)) missing.push(r.url()); });
    await page.goto(BASE + '/', { waitUntil: 'load' });
    await settled(page);
    // the Bharat Mandapam photo rises in over 1.5s from when it is drawn; on a cold first load that can end after settled()
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.dl-photo img')).opacity === '1', null, { timeout: 5000 }).catch(() => {});

    const hero = await page.evaluate(() => {
      const i = document.querySelector('.dl-photo img');
      const h1 = document.querySelector('h1').getBoundingClientRect();
      const b = document.querySelector('.dl-hero-actions .btn').getBoundingClientRect();
      return { src: i.currentSrc, w: i.naturalWidth, op: getComputedStyle(i).opacity, over: document.documentElement.scrollWidth - innerWidth, h1Top: h1.top, btnBottom: b.bottom, vh: innerHeight, font: getComputedStyle(document.querySelector('h1')).fontFamily, bg: getComputedStyle(document.getElementById('navbar')).backgroundRepeat };
    });
    check('the phone gets the phone photograph, fully visible', /mandapam-dusk-phone/.test(hero.src) && hero.w === 1170 && hero.op === '1', JSON.stringify(hero));
    check('no sideways scroll on a phone', hero.over <= 0, hero.over);
    check('the first button is on the first screen', hero.btnBottom <= hero.vh, hero.btnBottom);
    check('the heading is in the brand font, loaded', hero.font.includes('Bricolage') && await page.evaluate(() => [...document.fonts].some((f) => f.family.includes('Bricolage') && f.status === 'loaded')));
    const words = await page.evaluate(() => document.body.innerText);
    check('date and venue on the page', /28–29 July 2027/i.test(words) && /Bharat Mandapam/.test(words));
    check('Save the date on Android goes to Google Calendar', (await page.getAttribute('#dl-save-date', 'href')).includes('calendar.google.com'));

    await page.click('#nav-toggle');
    await page.waitForTimeout(400);
    // 16 Dec 2026: the grouped menu. On the home page no group is marked; a group opens in place,
    // one at a time, and choosing a link inside it closes the phone menu.
    check('the phone menu shows the seven top items and no group marked on the home page', await page.locator('#nav-menu > .nav-group > .nav-top, #nav-menu > a.nav-top').count() === 7 && await page.locator('#nav-menu .nav-top.active').count() === 0 && await page.locator('#nav-menu a.nav-top[href="/government"]').isVisible());
    await page.click('#nav-menu button[aria-controls="nav-drop-attend"]');
    await page.waitForTimeout(200);
    check('phone menu: Attend opens in place and shows Passes', await page.locator('#nav-drop-attend a', { hasText: 'Passes' }).isVisible() && (await page.getAttribute('#nav-menu button[aria-controls="nav-drop-attend"]', 'aria-expanded')) === 'true');
    await page.click('#nav-menu button[aria-controls="nav-drop-take-part"]');
    await page.waitForTimeout(200);
    check('phone menu: opening Take part closes Attend', !(await page.locator('#nav-drop-attend').isVisible()) && await page.locator('#nav-drop-take-part a', { hasText: 'How to participate' }).isVisible());
    await page.click('#nav-drop-take-part a[href="/#how-to-participate"]');
    await page.waitForTimeout(900);
    check('phone menu: How to participate closes the menu and goes to the section', (await page.getAttribute('#nav-toggle', 'aria-expanded')) === 'false' && await page.evaluate(() => { const r = document.getElementById('how-to-participate').getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }));
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);

    // Past the hero the bar follows; at the form it steps aside.
    await page.evaluate(() => { const y = document.querySelector('.dl-tiles').getBoundingClientRect().top + scrollY - 90; window.scrollTo(0, y); });
    await page.waitForTimeout(500);
    check('past the hero the offer bar follows the reader', await page.locator('#stickyCta.is-on').count() === 1);
    check('and its button can be reached by keyboard', await page.getAttribute('#stickyCta a', 'tabindex') === '0');
    // Bharti's button covered it on phones from 15 to 24 Dec 2026: she looked only for a bar on the very edge, and this one floats.
    check('and a finger reaches it: the chat button sits above the bar', await page.waitForFunction(() => {
      const b = document.querySelector('#bharti'), a = document.querySelector('#stickyCta a'), r = a.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return b && b.shadowRoot.querySelector('.launch').getBoundingClientRect().bottom <= r.top && (hit === a || a.contains(hit));
    }, null, { timeout: 20000 }).then(() => true, () => false));
    // 24 Nov 2026: the bar's button goes straight to the pass form, where the prices are.
    check('the bar\'s button goes to the pass form', await page.getAttribute('#stickyCta a', 'href') === '/delhi-register?source=home-bar');
    // 24 Nov 2026: the passes section moved to /delhi-register; the bar steps aside at the form.
    await page.locator('#updates').scrollIntoViewIfNeeded();
    await page.waitForTimeout(900);
    check('and it steps aside at the form', await page.locator('#stickyCta.is-on').count() === 0 && await page.locator('#updates').isVisible());

    // Everything appears, every picture loads
    for (const sel of ['.dl-collage', '.dl-past', '.dl-tiles', '.dl-rows', '#international .dl-split-media']) { // no '.dl-faq': hidden on a phone since 11 Dec 2026
      await page.locator(sel).scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
    }
    // the How to participate panel photos load as each panel comes near (17 Dec 2026)
    for (const sel of ['#hw-attend', '#take-part']) {
      await page.locator(sel).scrollIntoViewIfNeeded();
      await page.waitForTimeout(200);
    }
    await page.locator('.dl-video').scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    // the ministers' tall cards, one under the other on a phone (23 Dec 2026): each photo loads as its card comes near
    for (let i = 0; i < await page.locator('.sa-min').count(); i++) {
      await page.locator('.sa-min').nth(i).scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
    }
    // the past speakers' cards swipe sideways on a phone (10 Dec 2026: tall cards, were round faces): swipe each row to its end
    for (let i = 0; i < await page.locator('.sp-row').count(); i++) {
      const row = page.locator('.sp-row').nth(i);
      await row.scrollIntoViewIfNeeded();
      for (let k = 0; k < 12; k++) { await row.evaluate((r) => { r.scrollLeft += 160; }); await page.waitForTimeout(120); }
      await page.waitForTimeout(300);
    }
    check('who has spoken: three rows of cards that swipe on a phone, inside the screen', await page.evaluate(() => { const rows = [...document.querySelectorAll('.sp-row')]; return rows.length === 3 && rows.every((r) => r.scrollWidth > r.clientWidth && getComputedStyle(r).overflowX === 'auto' && r.getBoundingClientRect().right <= innerWidth + 1); }));
    await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 20000 }).catch(() => {});
    check('sections show with animations off', await page.evaluate(() => ['.dl-collage', '.dl-tiles', '.dl-rows'].every((s) => getComputedStyle(document.querySelector(s)).opacity === '1')));
    check('every picture that shows loads', await page.evaluate(() => [...document.images].filter((i) => i.getClientRects().length).every((i) => i.naturalWidth > 0)), await page.evaluate(() => [...document.images].filter((i) => i.getClientRects().length && !i.naturalWidth).map((i) => i.src).join(', ')));
    check('all ten programme boxes show a picture', await page.evaluate(() => { const t = [...document.querySelectorAll('.dl-tile')]; return t.length === 10 && t.every((x) => { const i = x.querySelector('img'); return i && i.naturalWidth > 0 && i.getBoundingClientRect().height > 80; }); }));
    check('the form is a small strip on a phone (under 680px tall, the WhatsApp tick included)', await page.evaluate(() => document.getElementById('updates').getBoundingClientRect().height) < 680, await page.evaluate(() => document.getElementById('updates').getBoundingClientRect().height));
    check('tap targets on the form are big enough', await page.evaluate(() => [...document.querySelectorAll('.dl-field input:not([type="checkbox"]), .dl-submit, .dl-way > span, label.wa-yes')].every((e) => e.getBoundingClientRect().height >= 44)));

    // The form, for real
    await page.evaluate(() => window.scrollTo(0, 0));
    check('the hero has one button, and no Delegate Pass box under it (removed 10 Dec 2026)', await page.locator('.dl-hero .btn').count() === 1 && await page.locator('.dl-gets').count() === 0);
    await page.click('.dl-hero-alt a');
    await page.waitForTimeout(900);
    check('"How to participate" goes to the ways to participate (16 Dec 2026)', await page.evaluate(() => { const r = document.getElementById('how-to-participate').getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }));
    check('the booths go to the application, and to the sizes and prices on /exhibition', (await page.locator('#booths a', { hasText: 'Apply for a booth' }).getAttribute('href')) === '/delhi-exhibit' && (await page.locator('#booths a', { hasText: 'See all booths' }).getAttribute('href')) === '/exhibition#delhi');
    check('no price anywhere on the home page', await page.evaluate(() => !/₹|Lakhs/.test(document.body.innerText)));
    await page.locator('#international a', { hasText: 'Bring a delegation' }).click();
    await page.waitForTimeout(900);
    check('Bring a delegation chooses Exhibit and says which', await page.evaluate(() => document.querySelector('input[name="interest"]:checked').value) === 'exhibit' && (await page.textContent('#dl-chosen')).includes('Country pavilion or delegation'));
    await page.click('#dl-submit');
    check('empty: asks for the name, on screen', (await page.textContent('#dl-error')).includes('name') && await page.locator('#dl-error').isVisible());
    await page.fill('#dl-name', 'Priya Sharma');
    await page.fill('#dl-email', 'priya@');
    await page.click('#dl-submit');
    check('bad email: says so', (await page.textContent('#dl-error')).includes('email'));
    await page.fill('#dl-email', 'priya@example.com');
    await page.click('#dl-submit');
    check('a delegation with no mobile: asks for it', (await page.textContent('#dl-error')).includes('mobile'));
    await page.fill('#dl-phone', '98765 43210');
    await page.fill('#dl-org', 'Example Ltd');
    // Tapping the label of another choice works, then back
    await page.click('#dl-submit');
    await page.waitForSelector('#dl-done:not([hidden])');
    check('the thank-you names their email', (await page.textContent('#dl-done-text')).includes('priya@example.com'));
    const saved = await (await ctx.request.get(BASE + '/__inquiries')).json();
    check('it really landed in the database', saved.length === 1 && saved[0].inquiry_type === 'exhibition' && saved[0].subject === 'Delhi 2027 · Exhibit · Country pavilion or delegation' && saved[0].email === 'priya@example.com', JSON.stringify(saved));
    const mail = await (await ctx.request.get(BASE + '/__mail')).json();
    check('and the team was emailed once', mail.length === 1 && mail[0].Content.ReplyTo.includes('priya@example.com'), mail.length);

    // The free pass, as a person on a phone does it: the hero's button, the form, done.
    await page.goto(BASE + '/', { waitUntil: 'load' });
    await settled(page);
    check('Get your pass goes to the pass form', (await page.getAttribute('.dl-hero-actions .btn-primary', 'href')) === '/delhi-register?source=home-hero');
    check('the passes are on the registration page, not here; Government is a way to take part', await page.locator('#passes').count() === 0 && await page.locator('#take-part .hw-opt b', { hasText: 'Government' }).count() === 1);
    if (await page.locator('#passes').count()) check('the passes are named, with no price, and the button goes to the form', await page.evaluate(() => { const t = document.getElementById('passes').innerText; return t.includes('Premium Delegate') && t.includes('Academic') && !/₹/.test(t); }) && (await page.getAttribute('#passes .btn-primary', 'href')) === '/delhi-register?source=home-passes');
    await page.locator('#updates').scrollIntoViewIfNeeded();
    await page.locator('label.dl-way', { hasText: 'Attend' }).click();
    await page.waitForTimeout(900);
    check('the form offers the free pass on Attend', await page.locator('#dl-form').isVisible() && await page.evaluate(() => document.querySelector('input[name="interest"]:checked').value) === 'attend' && (await page.textContent('#dl-form-title')).includes('free-pass waiting list'));
    await page.locator('label.dl-way', { hasText: 'Exhibit' }).click();
    check('choosing Exhibit puts away designation and city and says Send', !(await page.locator('#dl-job').isVisible()) && !(await page.locator('#dl-city').isVisible()) && (await page.textContent('#dl-submit')).includes('Send'));
    await page.locator('label.dl-way', { hasText: 'Attend' }).click();
    check('back to Attend they return', await page.locator('#dl-job').isVisible() && await page.locator('#dl-city').isVisible() && (await page.textContent('#dl-submit')).includes('Join the waiting list'));
    await page.fill('#dl-name', 'Asha Rao');
    await page.fill('#dl-email', 'asha.rao@example.com');
    await page.click('#dl-submit');
    check('no mobile: asks for it, on screen', (await page.textContent('#dl-error')).includes('mobile') && await page.locator('#dl-error').isVisible());
    await page.fill('#dl-phone', '98200 77777');
    await page.fill('#dl-org', 'Example Ltd');
    await page.fill('#dl-job', 'CIO');
    await page.fill('#dl-city', 'New Delhi');
    await page.click('#dl-submit');
    await page.waitForSelector('#dl-done:not([hidden])');
    check('it says waitlisted and names the email', (await page.textContent('#dl-done-title')) === 'You are waitlisted' && (await page.textContent('#dl-done-text')).includes('asha.rao@example.com'));
    check('Save the date is there on the thank-you', await page.locator('#dl-save-date-2').isVisible());
    const held = await (await ctx.request.get(BASE + '/__inquiries')).json();
    check('the pass really landed, apart from the enquiry', held.length === 2 && held[1].inquiry_type === 'delhi_pass' && held[1].status === 'waitlisted' && held[1].email === 'asha.rao@example.com', JSON.stringify(held[1]));
    const mailed = await (await ctx.request.get(BASE + '/__mail')).json();
    check('and they were emailed, once', mailed.length === 2 && mailed[1].Recipients.To[0] === 'asha.rao@example.com', mailed.length);
    await page.goto(BASE + '/', { waitUntil: 'load' });
    await settled(page);

    // Questions: not on a phone (the organiser, 11 Dec 2026: "remove fnq on mobile phone"); they open on a laptop, below.
    // A phone shows each section's short line, not the long text (11 Dec 2026: "be taciturn").
    check('phone: no Questions section', await page.evaluate(() => getComputedStyle(document.querySelector('.dl-qs')).display === 'none'));
    check('phone: the short lines show and the long texts they stand for do not', await page.evaluate(() => {
      const shown = (s) => [...document.querySelectorAll(s)].every((e) => getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 0);
      const gone = (s) => [...document.querySelectorAll(s)].every((e) => getComputedStyle(e).display === 'none');
      return document.querySelectorAll('.m-only').length === 4 && // 4 since the white papers' short line (15 Dec 2026)
         shown('.m-only, .dl-who-short') && gone('.dl-who-lead, .pm-vision-inspired, .dl-rows span, .tp-for, .dl-gov .dl-checks, .dl-intl .dl-checks, .dl-apply-words') && document.querySelectorAll('#partner .dl-chips li:not([style*="none"])').length >= 6;
    }));

    // The links out and the calendar file
    const ics = await ctx.request.get(BASE + '/delhi-2027.ics');
    check('the calendar file downloads', ics.status() === 200 && (await ics.text()).includes('DTSTART;VALUE=DATE:20270728'));
    const og = await ctx.request.get(BASE + '/images/og/delhi.jpg');
    check('the share card is there', og.status() === 200);

    const lost = missing.filter((u) => !u.includes('/api/'));
    check('no missing files', lost.length === 0, lost.join(', '));
    check('no page errors on the phone', errors.length === 0, errors.join('; '));
    await ctx.close();

    // ======== sizes ========
    for (const [w, h, photo] of [[360, 740, 'phone'], [820, 1180, '1600|2400'], [1000, 700, '1600|2400'], [1280, 720, '1600|2400'], [1440, 900, '1600|2400'], [1920, 1080, '2400|1600']]) {
      const c = await browser.newContext({ viewport: { width: w, height: h } });
      const p = await c.newPage();
      await p.goto(BASE + '/', { waitUntil: 'load' });
      await settled(p);
      const r = await p.evaluate(() => {
        // the speaker rows are a swipe row: what waits off to the side is meant to (How to participate stacks its two panels since 17 Dec 2026)
        // and so is the row of sector names in the phone footer (28 Dec 2026)
        const bad = [...document.querySelectorAll('h1,h2,h3,p,li,a.btn,button,.sp-row')].filter((e) => !e.parentElement.closest('.sp-row, .footer-sectors ul')).filter((e) => { const x = e.getBoundingClientRect(); return x.width && (x.right > innerWidth + 1 || x.left < -1); }).map((e) => e.textContent.trim().slice(0, 30));
        const roof = document.querySelector('.dl-hero-alt').getBoundingClientRect().bottom;
        const img = document.querySelector('.dl-photo img').getBoundingClientRect();
        return { over: document.documentElement.scrollWidth - innerWidth, bad, src: document.querySelector('.dl-photo img').currentSrc, btn: document.querySelector('.dl-hero-actions .btn').getBoundingClientRect().bottom, words: roof, imgTop: img.top, imgH: img.height, vh: innerHeight };
      });
      check(`${w}px: nothing runs off the screen`, r.over <= 0 && r.bad.length === 0, JSON.stringify(r.bad));
      if (w < 640) {
        // 11 Dec 2026 (the organiser: "mobile responsive view need to be world class"): the Our vision row pictures finish
        // wiping in; the footer's two link lists sit side by side. 17 Dec 2026: How to participate is two panels, one under
        // the other, each the container's width, each a thin photo strip with the four ways as a 2 x 2 grid of name and action ("too much text").
        const hw = await p.evaluate(() => { const d = [...document.querySelectorAll('#how-to-participate .hw-door')].map((e) => e.getBoundingClientRect()); const k = document.querySelector('#how-to-participate .container'); const kr = k.getBoundingClientRect(); const pad = parseFloat(getComputedStyle(k).paddingLeft); const o = [...document.querySelectorAll('#hw-attend .hw-opt')].map((e) => e.getBoundingClientRect()); const top = document.querySelector('.hw-door-top').getBoundingClientRect().height; return { n: d.length, stacked: d.length === 2 && d[1].top >= d[0].bottom, fit: d.every((r) => Math.abs(r.left - (kr.left + pad)) <= 1 && Math.abs(r.right - (kr.right - pad)) <= 1), grid: o.length === 4 && Math.abs(o[0].top - o[1].top) < 1 && o[2].top >= o[0].bottom, strip: top <= 120, words: [...document.querySelectorAll('#how-to-participate .hw-opt > span:not(.hw-go)')].filter((s) => s.getBoundingClientRect().height > 0).length, tap: [...document.querySelectorAll('#how-to-participate .hw-opt, .hw-door-foot .btn')].filter((a) => a.getBoundingClientRect().height < 44).length }; });
        check(`${w}px: How to participate is two panels, one under the other, the container's width, a thin photo strip, the ways two by two with no descriptions, every link big enough to tap`, hw.n === 2 && hw.stacked && hw.fit && hw.grid && hw.strip && hw.words === 0 && hw.tap === 0, JSON.stringify(hw));
        check(`${w}px: Our vision is clipped without being its own scroll box`, await p.evaluate(() => getComputedStyle(document.querySelector('.dl-who')).overflowY === 'clip'));
        const ft = await p.evaluate(() => [...document.querySelectorAll('.footer-content > .footer-section')].slice(1, 3).map((e) => Math.round(e.getBoundingClientRect().top)));
        check(`${w}px: the footer's Quick Links and Event Info side by side`, ft[0] === ft[1], ft.join(','));
      }
      const cut = await p.evaluate(() => [...document.querySelectorAll('.dl-field label, .dl-way > span, .dl-tile > div')].filter((e) => e.scrollWidth > e.clientWidth + 1 || (e.matches('.dl-tile > div') && e.getBoundingClientRect().height > e.parentElement.getBoundingClientRect().height)).map((e) => e.textContent.trim().slice(0, 24)));
      check(`${w}px: no form label or programme words cut off`, cut.length === 0, cut.join(', '));
      check(`${w}px: the right photograph (${photo})`, new RegExp(photo).test(r.src), r.src);
      check(`${w}px: the first button is on the first screen`, r.btn <= r.vh, r.btn);
      // On a wide screen the words stop above the roof, which is 22% down the picture.
      if (w > 768) check(`${w}px: the words stop above the building's roof`, r.words <= r.imgTop + r.imgH * 0.235, r.words + ' / ' + (r.imgTop + r.imgH * 0.235));
      await c.close();
    }

    // ======== the laptop: tiles, and "Policymakers" clear of its words ========
    {
      const c = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const p = await c.newPage();
      await p.goto(BASE + '/', { waitUntil: 'load' });
      await settled(p);
      check('laptop: the hero fits the first screen and shows the building', await p.evaluate(() => { const i = document.querySelector('.dl-photo img').getBoundingClientRect(); return i.top + i.height * 0.5 < innerHeight; }));
      const clear = await p.evaluate(() => [...document.querySelectorAll('.dl-rows li')].every((li) => { const r = document.createRange(); r.selectNodeContents(li.querySelector('b')); return r.getBoundingClientRect().right <= li.querySelector('span').getBoundingClientRect().left; }));
      check('laptop: the big words never run into their descriptions', clear);
      const qs = p.locator('.dl-faq details');
      for (let i = 0; i < await qs.count(); i++) await qs.nth(i).locator('summary').click();
      check('laptop: all thirteen questions open', await p.evaluate(() => { const d = [...document.querySelectorAll('.dl-faq details')]; return d.length === 13 && d.every((x) => x.open); }));
      check('laptop: every long text shows and no phone short line does', await p.evaluate(() => [...document.querySelectorAll('.dl-who-lead, .pm-vision-inspired, .tp-for, .dl-gov .dl-checks, .dl-apply-words')].every((e) => getComputedStyle(e).display !== 'none') && [...document.querySelectorAll('.m-only, .dl-who-short')].every((e) => getComputedStyle(e).display === 'none')));
      const strip = await p.evaluate(() => { const u = document.getElementById('updates').getBoundingClientRect(); const f = [...document.querySelectorAll('.dl-field input:not(#dl-website):not(#dl-whatsapp)')].map((i) => Math.round(i.getBoundingClientRect().top)); return { h: u.height, rows: new Set(f).size }; });
      check('laptop: the form stays slim (under 380px with the WhatsApp tick, the boxes on two rows)', strip.h < 380 && strip.rows === 2, JSON.stringify(strip));
      await c.close();
    }

    // ======== the motion: with animations on, and with them off ========
    for (const [label, opts] of [
      ['phone', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: 'no-preference' }],
      ['laptop', { viewport: { width: 1366, height: 768 }, reducedMotion: 'no-preference' }],
    ]) {
      const c = await browser.newContext(opts);
      const p = await c.newPage();
      const errs = [];
      p.on('pageerror', (e) => errs.push(e.message));
      await p.goto(BASE + '/', { waitUntil: 'load' });
      await p.waitForTimeout(1500);
      check(`motion ${label}: the title has finished rising and reads in full`, await p.evaluate(() => {
        const t = document.querySelector('.dl-title').textContent.replace(/\s+/g, ' ').trim();
        const still = [...document.querySelectorAll('.dl-l > span')].every((s) => { const a = s.getBoundingClientRect(), b = s.parentNode.getBoundingClientRect(); return a.top >= b.top - 1 && a.bottom <= b.bottom + 1; });
        return t === 'Bharat AI Innovation Delhi 2027' && still;
      }));
      check(`motion ${label}: the rays are decoration only`, await p.evaluate(() => { const r = document.querySelector('.dl-rays'); return r.getAttribute('aria-hidden') === 'true' && getComputedStyle(r).pointerEvents === 'none' && !r.textContent; }));
      check(`motion ${label}: the hero buttons can be pressed, nothing lies over them`, await p.evaluate(() => { const b = document.querySelector('.dl-hero-actions .btn').getBoundingClientRect(); const e = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return !!e && !!e.closest('.dl-hero-actions'); }));
      check(`motion ${label}: the sentence keeps every word, split into 61`, await p.evaluate(() => { const l = document.querySelector('.dl-who-lead'); return l.classList.contains('dl-lit') && l.querySelectorAll('span').length === 61 && l.textContent === 'India’s ministries, public sector companies and leading enterprises make their AI decisions in Delhi. Bharat AI Innovation brings together the people who buy AI, the people who build it and the people who write its rules, so that good ideas become real projects across India. Let us build AI that not only ignites but empowers the dreams of 1.4 billion Indians.'; }));
      // Stop each thing in the middle of the screen: by then it must be fully there.
      const middle = (sel) => p.evaluate((s) => { const e = document.querySelector(s); const r = e.getBoundingClientRect(); window.scrollTo({ top: r.top + scrollY - (innerHeight - r.height) / 2, behavior: 'instant' }); }, sel);
      await middle('.dl-tiles .dl-tile:nth-child(2)');
      await p.waitForTimeout(500);
      check(`motion ${label}: a tile mid-screen is fully visible`, await p.evaluate(() => getComputedStyle(document.querySelector('.dl-tiles .dl-tile:nth-child(2)')).opacity === '1'));
      await middle('.dl-feature .dl-tile');
      await p.waitForTimeout(500);
      check(`motion ${label}: a large tile mid-screen has fully opened`, await p.evaluate(() => { const s = getComputedStyle(document.querySelector('.dl-feature .dl-tile')); return s.opacity === '1' && /inset\(0(%|px)? /.test(s.clipPath); }), await p.evaluate(() => getComputedStyle(document.querySelector('.dl-feature .dl-tile')).clipPath));
      if (label === 'laptop') { // a phone shows the one short line instead (11 Dec 2026)
        await middle('.dl-who-lead');
        await p.waitForTimeout(500);
        check(`motion ${label}: the sentence mid-screen is fully lit`, await p.evaluate(() => [...document.querySelectorAll('.dl-who-lead span')].every((w) => getComputedStyle(w).opacity === '1')));
      } else {
        await middle('.dl-who-short');
        await p.waitForTimeout(500);
        check(`motion ${label}: the short vision line shows in full`, await p.evaluate(() => { const e = document.querySelector('.dl-who-short'); const r = e.getBoundingClientRect(); return getComputedStyle(e).opacity === '1' && r.height > 20 && r.top >= 0 && r.bottom <= innerHeight; }));
      }
      await middle('#updates');
      await p.waitForTimeout(500);
      check(`motion ${label}: the light runs round the form only while it shows, and adds no height`, await p.evaluate(() => { const b = document.querySelector('#updates .dl-beam'); return b.classList.contains('is-on') && getComputedStyle(b).position === 'absolute' && getComputedStyle(b).pointerEvents === 'none'; }));
      // The light takes 8 seconds to go round. Watch a whole lap: it must never widen the page.
      let widest = 0;
      for (let i = 0; i < 18; i++) {
        widest = Math.max(widest, await p.evaluate(() => document.documentElement.scrollWidth - innerWidth));
        await p.waitForTimeout(450);
      }
      check(`motion ${label}: a whole lap of the light never widens the page`, widest <= 0, widest);
      await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await p.waitForTimeout(500);
      check(`motion ${label}: and stops when the form is off the screen`, await p.evaluate(() => !document.querySelector('#updates .dl-beam').classList.contains('is-on')));
      check(`motion ${label}: no sideways scroll, no errors`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth) && errs.length === 0, errs.join(' | '));
      await c.close();
    }
    {
      const c = await browser.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: 'no-preference' });
      const p = await c.newPage();
      await p.goto(BASE + '/', { waitUntil: 'load' });
      await p.locator('.dl-rows li:nth-child(1)').scrollIntoViewIfNeeded();
      await p.hover('.dl-rows li:nth-child(1)');
      await p.waitForTimeout(900);
      check('motion laptop: a row\'s picture wipes in under the pointer, behind its words', await p.evaluate(() => { const li = document.querySelector('.dl-rows li'); const i = li.querySelector('img'); const s = getComputedStyle(i); return i.naturalWidth > 0 && /inset\(0(%|px)? /.test(s.clipPath) && s.zIndex === '-1' && i.alt === ''; }));
      await c.close();
    }
    {
      const c = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
      const p = await c.newPage();
      await p.goto(BASE + '/', { waitUntil: 'load' });
      await settled(p);
      check('animations off: the sentence is left whole, the row pictures and the light are not shown', await p.evaluate(() => !document.querySelector('.dl-who-lead.dl-lit') && document.querySelectorAll('.dl-who-lead span').length === 0 && [...document.querySelectorAll('.dl-rows li > img')].every((i) => getComputedStyle(i).display === 'none') && getComputedStyle(document.querySelector('#updates .dl-beam')).display === 'none'));
      check('animations off: the tiles do not wait on the scroll', await p.evaluate(() => getComputedStyle(document.querySelector('.dl-tiles .dl-tile')).animationTimeline === 'auto'));
      await c.close();
    }

    // ======== the effects after Uiverse and React Bits ========
    {
      const c = await browser.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: 'no-preference' });
      const p = await c.newPage();
      const errs = [];
      p.on('pageerror', (e) => errs.push(e.message));
      await p.goto(BASE + '/', { waitUntil: 'load' });
      await p.waitForTimeout(600);
      check('effects: no library or React is loaded', await p.evaluate(() => !window.React && ![...document.scripts].some((s) => /react|uiverse|framer|gsap/i.test(s.src))));
      // The glider stops on the choice, whichever is chosen.
      await p.locator('#updates').scrollIntoViewIfNeeded();
      for (const name of ['Exhibit', 'Sponsor', 'Speak', 'Attend']) {
        await p.locator('label.dl-way', { hasText: name }).click();
        await p.waitForTimeout(450);
        const g = await p.evaluate((n) => { const a = document.querySelector('.dl-glider').getBoundingClientRect(); const b = [...document.querySelectorAll('.dl-way > span')].find((s) => s.textContent === n).getBoundingClientRect(); return Math.abs(a.left - b.left) + Math.abs(a.right - b.right); }, name);
        check('effects: the glider lands on ' + name, g < 4, g);
      }
      check('effects: the glider is decoration only', await p.evaluate(() => { const g = document.querySelector('.dl-glider'); return g.getAttribute('aria-hidden') === 'true' && getComputedStyle(g).pointerEvents === 'none'; }));
      await p.focus('input[name="interest"][value="attend"]');
      await p.keyboard.press('ArrowRight');
      check('effects: the choices still work from the keyboard', await p.evaluate(() => document.querySelector('input[name="interest"]:checked').value) === 'exhibit');
      // How to participate (17 Dec 2026): on a laptop the two panels side by side, the same height, no jump links;
      // each way is one link, tinted under the pointer, outlined on keyboard focus.
      await p.locator('#how-to-participate').scrollIntoViewIfNeeded();
      await p.waitForTimeout(600);
      const side = await p.evaluate(() => { const d = [...document.querySelectorAll('#how-to-participate .hw-door')].map((e) => e.getBoundingClientRect()); return { n: d.length, row: d.length === 2 && Math.abs(d[0].top - d[1].top) < 1 && d[1].left > d[0].right, same: d.length === 2 && Math.abs(d[0].height - d[1].height) < 1, words: [...document.querySelectorAll('#how-to-participate .hw-opt > span:not(.hw-go)')].filter((s) => s.getBoundingClientRect().height > 0).length, icons: document.querySelectorAll('#how-to-participate i[class*="fa-"]').length, pics: [...document.querySelectorAll('.hw-door-top img')].filter((i) => i.complete && i.naturalWidth > 0).length }; });
      check('effects: How to participate is two panels side by side, the same height, photos in, no icons, one short line per way', side.row && side.same && side.words === 8 && side.icons === 0 && side.pics === 2, JSON.stringify(side));
      const way = p.locator('#take-part .hw-opt').first();
      await p.mouse.move(2, 2);
      await p.waitForTimeout(400);
      const tintBefore = await way.evaluate((a) => getComputedStyle(a).backgroundColor);
      await way.hover();
      await p.waitForTimeout(400);
      const tintAfter = await way.evaluate((a) => getComputedStyle(a).backgroundColor);
      check('effects: a way is tinted under the pointer', tintBefore !== tintAfter && tintAfter !== 'rgba(0, 0, 0, 0)', tintBefore + ' -> ' + tintAfter);
      await p.mouse.move(2, 2);
      await p.locator('#hw-attend .hw-opt').nth(1).focus();
      check('effects: the keyboard shows which way it is on', await p.evaluate(() => getComputedStyle(document.activeElement).outlineStyle) === 'solid');
      await p.evaluate(() => document.activeElement.blur());
      // The aurora, watched for a while: it must not widen the page, and the words stay readable.
      await p.locator('#partner').scrollIntoViewIfNeeded();
      let wide = 0;
      for (let i = 0; i < 10; i++) { wide = Math.max(wide, await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)); await p.waitForTimeout(400); }
      check('effects: the aurora never widens the page', wide <= 0, wide);
      check('effects: the partner names stay light on dark', await p.evaluate(() => getComputedStyle(document.querySelector('#partner .dl-chips li')).color === 'rgb(255, 255, 255)' && getComputedStyle(document.querySelector('#partner .section-title')).color === 'rgb(255, 255, 255)'));
      const shiny = await p.evaluate(() => { const s = getComputedStyle(document.querySelector('.dl-title .ed > span')); return { fill: s.webkitTextFillColor, names: s.animationName, text: document.querySelector('.dl-title').textContent.replace(/\s+/g, ' ').trim() }; });
      check('effects: "Delhi 2027" carries its sheen after rising, and the title reads in full', /dlShiny/.test(shiny.names) && /dlLineUp/.test(shiny.names) && shiny.text === 'Bharat AI Innovation Delhi 2027', JSON.stringify(shiny));
      check('effects: no errors', errs.length === 0, errs.join(' | '));
      await p.screenshot({ path: require('path').join(require('os').tmpdir(), 'delhi-effects-laptop.jpg'), type: 'jpeg', quality: 50 });
      await c.close();
    }
    {
      const c = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: 'no-preference' });
      const p = await c.newPage();
      await p.goto(BASE + '/', { waitUntil: 'load' });
      await p.waitForTimeout(600);
      check('effects, phone: every way to take part is a link big enough to tap, and the shine runs by itself', await p.evaluate(() => [...document.querySelectorAll('#how-to-participate .hw-opt')].length === 8 && [...document.querySelectorAll('#how-to-participate .hw-opt')].every((a) => a.getBoundingClientRect().height >= 44) && getComputedStyle(document.querySelector('.dl-hero-actions .dl-shine'), '::after').animationName === 'dlShine'));
      await p.locator('#updates').scrollIntoViewIfNeeded();
      await p.locator('label.dl-way', { hasText: 'Sponsor' }).tap();
      await p.waitForTimeout(450);
      check('effects, phone: the glider lands on the tapped choice', await p.evaluate(() => { const a = document.querySelector('.dl-glider').getBoundingClientRect(); const b = document.querySelector('input[value="sponsor"] + span').getBoundingClientRect(); return Math.abs(a.left - b.left) + Math.abs(a.right - b.right) < 4; }));
      let wide = 0;
      await p.locator('#partner').scrollIntoViewIfNeeded();
      for (let i = 0; i < 8; i++) { wide = Math.max(wide, await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)); await p.waitForTimeout(350); }
      check('effects, phone: nothing widens the page', wide <= 0, wide);
      // a finger, no mouse: each Our vision row's picture has wiped all the way in once the row's middle passes the
      // middle of the screen (11 Dec 2026: with the section overflow: hidden they stuck at 80%, 42%, 5% and 0%)
      const rows = await p.evaluate(async () => { const out = []; for (const li of document.querySelectorAll('.dl-rows li')) { scrollTo({ top: li.getBoundingClientRect().top + scrollY - innerHeight * 0.45 + li.offsetHeight / 2, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 150)); out.push(parseFloat(getComputedStyle(li.querySelector('img')).clipPath.split(' ')[1]) || 0); } return out; });
      check("effects, phone: each Our vision row's picture wipes all the way in", rows.length === 4 && rows.every((x) => x < 2), rows.join(','));
      await c.close();
    }
    {
      const c = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
      const p = await c.newPage();
      await p.goto(BASE + '/', { waitUntil: 'load' });
      await p.waitForTimeout(600);
      const off = await p.evaluate(() => ({ aurora: getComputedStyle(document.querySelector('.dl-aurora'), '::before').animationName, shine: getComputedStyle(document.querySelector('.dl-hero-actions .dl-shine'), '::after').content, ed: getComputedStyle(document.querySelector('.dl-title .ed > span')).webkitTextFillColor, beam: getComputedStyle(document.querySelector('#updates .dl-beam')).display, row: getComputedStyle(document.querySelector('#partner .dl-chips li')).color }));
      check('animations off: no aurora movement, no shine, no star, "Delhi 2027" in plain colour, the dark section still reads', off.aurora === 'none' && off.shine === 'none' && !/rgba\(0, 0, 0, 0\)|transparent/.test(off.ed) && off.beam === 'none' && off.row === 'rgb(255, 255, 255)', JSON.stringify(off));
      await p.locator('label.dl-way', { hasText: 'Speak' }).tap();
      await p.waitForFunction(() => { const a = document.querySelector('.dl-glider').getBoundingClientRect(); const b = document.querySelector('input[value="speak"] + span').getBoundingClientRect(); return Math.abs(a.left - b.left) + Math.abs(a.right - b.right) < 4; }, null, { timeout: 10000 }).catch(() => {});
      check('animations off: the glider still shows the choice', await p.evaluate(() => { const a = document.querySelector('.dl-glider').getBoundingClientRect(); const b = document.querySelector('input[value="speak"] + span').getBoundingClientRect(); return Math.abs(a.left - b.left) + Math.abs(a.right - b.right) < 4; }), await p.evaluate(() => { const a = document.querySelector('.dl-glider').getBoundingClientRect(); const b = document.querySelector('input[value="speak"] + span').getBoundingClientRect(); return [a.left, a.right, b.left, b.right, getComputedStyle(document.querySelector('.dl-glider')).transform, document.querySelector('input[name="interest"]:checked').value].join(' '); }));
      await c.close();
    }

    // ======== the hero's photos, the video and the subscribe band (10 Dec 2026) ========
    // The organiser's own PC asks for less motion, and the photos must still change there.
    for (const [label, opts] of [
      ['laptop, less motion asked', { viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' }],
      ['phone, animations on', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: 'no-preference' }],
    ]) {
      const c = await browser.newContext(opts);
      const p = await c.newPage();
      const errs = [];
      const tube = [];
      p.on('pageerror', (e) => errs.push(e.message));
      p.on('request', (r) => { if (/youtube|ytimg|googlevideo/.test(r.url())) tube.push(r.url()); });
      await p.route(/youtube-nocookie\.com|youtube\.com|ytimg\.com/, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>player</title>' }));
      await p.goto(BASE + '/', { waitUntil: 'load' });
      await p.waitForTimeout(1500);
      const h = await p.evaluate(() => { const im = [...document.querySelectorAll('.hx-show img')]; const cv = document.getElementById('heroGlobe'); const b = document.querySelector('.dl-hero-actions .btn').getBoundingClientRect(); const top = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return { n: im.length, on: im.findIndex((i) => i.classList.contains('is-on')), first: im[0].complete && im[0].naturalWidth > 0, op: getComputedStyle(im[0]).opacity, controls: document.querySelectorAll('.dl-hero button, .hx-dots, .hx-pp').length, globe: cv.width > 100 && cv.height > 50, btn: !!top && !!top.closest('.dl-hero-actions'), btnBottom: Math.round(b.bottom), vh: innerHeight, over: document.documentElement.scrollWidth - innerWidth, hidden: document.querySelector('.hx-show').getAttribute('aria-hidden') }; });
      check(`hero, ${label}: the first of eight stage photos shows behind the words, the globe is drawn, no buttons on the photos`, h.n === 8 && h.on === 0 && h.first && h.op === '1' && h.controls === 0 && h.globe && h.hidden === 'true', JSON.stringify(h));
      check(`hero, ${label}: Get your pass is on the first screen and can be pressed; nothing runs off the side`, h.btn && h.btnBottom <= h.vh && h.over <= 0, JSON.stringify(h));
      await p.waitForFunction(() => document.querySelectorAll('.hx-show img')[1].classList.contains('is-on'), null, { timeout: 12000 }).catch(() => {});
      await p.waitForTimeout(1900);
      const h2 = await p.evaluate(() => { const im = [...document.querySelectorAll('.hx-show img')]; return { on: im.findIndex((i) => i.classList.contains('is-on')), loaded: im[1].complete && im[1].naturalWidth > 0, op1: getComputedStyle(im[1]).opacity, op0: getComputedStyle(im[0]).opacity }; });
      check(`hero, ${label}: the next photo comes on by itself and the first fades out`, h2.on === 1 && h2.loaded && h2.op1 === '1' && h2.op0 === '0', JSON.stringify(h2));
      // the video: our own cover until it is pressed
      await p.locator('.dl-video').scrollIntoViewIfNeeded();
      await p.waitForFunction(() => { const i = document.querySelector('.dl-video-play img'); return i.complete && i.naturalWidth > 0; }, null, { timeout: 10000 }).catch(() => {});
      await p.waitForTimeout(300);
      const v = await p.evaluate(() => { const a = document.querySelector('.dl-video-play'); const i = a.querySelector('img'); const r = document.querySelector('.dl-video').getBoundingClientRect(); const k = document.querySelector('.dl-video-btn').getBoundingClientRect(); return { cover: i.complete && i.naturalWidth > 0 && /images\/video\/delhi-2027-film(-720)?\.webp$/.test(i.currentSrc), ratio: +(r.width / r.height).toFixed(2), btn: Math.round(k.width), frames: document.querySelectorAll('iframe').length, label: a.getAttribute('aria-label') }; });
      check(`video, ${label}: the Delhi 2027 film's cover with a play button, and nothing asked of YouTube yet`, v.cover && v.ratio === 1.78 && v.btn >= 76 && v.frames === 0 && tube.length === 0 && /^Play the video: /.test(v.label), JSON.stringify(v) + ' ' + tube.join(' '));
      await p.click('.dl-video-play');
      await p.waitForTimeout(600);
      const f = await p.evaluate(() => { const x = document.querySelector('.dl-video iframe'); const r = x && x.getBoundingClientRect(); const o = document.querySelector('.dl-video').getBoundingClientRect(); return x ? { src: x.src, title: x.title, fills: Math.abs(r.width - o.width) < 2 && Math.abs(r.height - o.height) < 2, cover: !!document.querySelector('.dl-video-play'), full: x.hasAttribute('allowfullscreen') } : null; });
      check(`video, ${label}: a press plays it in place, in YouTube's privacy mode, filling the frame`, !!f && f.src === 'https://www.youtube-nocookie.com/embed/aJWuZ1jv3t4?autoplay=1&rel=0&playsinline=1' && f.title === 'Bharat AI Innovation, New Delhi 2027' && f.fills && !f.cover && f.full, JSON.stringify(f));
      // the subscribe band, on the real worker
      await p.locator('#subscribe').scrollIntoViewIfNeeded();
      await p.waitForTimeout(700);
      const band = await p.evaluate(() => { const s = document.getElementById('subscribe'); const b = document.getElementById('dl-sub-btn').getBoundingClientRect(); const i = document.getElementById('dl-sub-email').getBoundingClientRect(); return { next: s.nextElementSibling && s.nextElementSibling.className, btn: Math.round(b.height), box: Math.round(i.height), bar: document.querySelectorAll('#stickyCta.is-on').length, over: document.documentElement.scrollWidth - innerWidth, inside: b.right <= innerWidth && i.left >= 0 }; });
      check(`subscribe, ${label}: the band is right above the footer, the box and button are big enough, the offer bar steps aside`, /footer/.test(band.next || '') && band.btn >= 54 && band.box >= 54 && band.bar === 0 && band.over <= 0 && band.inside, JSON.stringify(band));
      const said = async () => { await p.waitForFunction(() => !document.getElementById('dl-sub-btn').disabled && document.getElementById('dl-sub-msg').textContent, null, { timeout: 8000 }).catch(() => {}); return p.evaluate(() => ({ t: document.getElementById('dl-sub-msg').textContent, bad: document.getElementById('dl-sub-msg').classList.contains('is-bad'), inv: document.getElementById('dl-sub-email').getAttribute('aria-invalid'), val: document.getElementById('dl-sub-email').value })); };
      const who = (label.startsWith('laptop') ? 'laptop' : 'phone') + '.reader@example.com';
      await p.fill('#dl-sub-email', 'not-an-email');
      await p.click('#dl-sub-btn');
      let m = await said();
      check(`subscribe, ${label}: a wrong email is refused in words, and the box is marked`, /Please check your email/.test(m.t) && m.bad && m.inv === 'true', JSON.stringify(m));
      await p.fill('#dl-sub-email', 'reader@gmial.com');
      await p.click('#dl-sub-btn');
      m = await said();
      check(`subscribe, ${label}: a mistyped address is caught by the app, with the likely one`, /gmail\.com/.test(m.t) && m.bad && m.val === 'reader@gmial.com', JSON.stringify(m));
      await p.fill('#dl-sub-email', who);
      await p.click('#dl-sub-btn');
      m = await said();
      check(`subscribe, ${label}: a real email is thanked by name and the box is cleared`, m.t === 'Thank you. We will email Delhi 2027 updates to ' + who + '.' && !m.bad && m.inv === null && m.val === '', JSON.stringify(m));
      await p.fill('#dl-sub-email', who);
      await p.click('#dl-sub-btn');
      m = await said();
      check(`subscribe, ${label}: the same email again is told it is already on the list`, m.t === 'You are already on the list: ' + who + '.' && !m.bad, JSON.stringify(m));
      check(`hero, video, subscribe, ${label}: no errors`, errs.length === 0, errs.join(' | '));
      await c.close();
    }
    // The Hindi page: the same band in Hindi, counted apart.
    {
      const c = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
      const p = await c.newPage();
      await p.goto(BASE + '/delhi-hi', { waitUntil: 'load' });
      await p.locator('#subscribe').scrollIntoViewIfNeeded();
      const sent = p.waitForRequest((r) => r.url().endsWith('/api/subscribe') && r.method() === 'POST');
      await p.fill('#dl-sub-email', 'hindi.reader@example.com');
      await p.click('#dl-sub-btn');
      const body = JSON.parse((await sent).postData());
      await p.waitForFunction(() => document.getElementById('dl-sub-msg').textContent, null, { timeout: 8000 }).catch(() => {});
      const hi = await p.evaluate(() => ({ h: document.getElementById('dl-sub-title').textContent, b: document.getElementById('dl-sub-btn').textContent, m: document.getElementById('dl-sub-msg').textContent, photos: document.querySelectorAll('.hx-show img').length, ways: document.querySelectorAll('#how-to-participate .hw-opt').length, video: document.querySelector('.dl-video-play').getAttribute('aria-label') }));
      check('Hindi page: the subscribe band is in Hindi, says it came from the Hindi page, and thanks in Hindi', body.source === 'home-hi' && body.email === 'hindi.reader@example.com' && hi.h === 'ताज़ा अपडेट के लिए सब्सक्राइब करें' && hi.b === 'सब्सक्राइब करें' && hi.m === 'धन्यवाद। हम दिल्ली 2027 के अपडेट hindi.reader@example.com पर ईमेल करेंगे।', JSON.stringify([body, hi]));
      check('Hindi page: the same hero photos, the eight ways to take part and the video', hi.photos === 8 && hi.ways === 8 && /^वीडियो चलाएँ: /.test(hi.video), JSON.stringify(hi));
      await c.close();
    }

    // ======== the menu on one row, on every page with one ========
    const root = path.join(__dirname, '..', '..', 'public');
    const pages = fs.readdirSync(root).filter((f) => f.endsWith('.html') && fs.readFileSync(path.join(root, f), 'utf8').includes('class="nav-menu"')).map((f) => (f === 'index.html' ? '/' : '/' + f.replace(/\.html$/, '')));
    const c = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const p = await c.newPage();
    const tight = [];
    for (const u of pages) {
      await p.goto(BASE + u, { waitUntil: 'domcontentloaded' });
      await p.evaluate(() => document.fonts.ready);
      const r = await p.evaluate(() => {
        const box = document.querySelector('.nav-container');
        const inner = box.getBoundingClientRect().right - parseFloat(getComputedStyle(box).paddingRight);
        const menu = document.getElementById('nav-menu');
        const logo = document.querySelector('.nav-logo').getBoundingClientRect();
        const first = menu.querySelector('.nav-top').getBoundingClientRect();
        const cta = menu.querySelector('.nav-cta').getBoundingClientRect();
        const tops = new Set([...menu.querySelectorAll('#nav-menu > .nav-group > .nav-top, #nav-menu > a.nav-top')].map((a) => Math.round(a.getBoundingClientRect().top)));
        return { over: Math.round(cta.right - inner), spare: Math.round(first.left - logo.right), rows: tops.size };
      });
      if (r.over > 0 || r.rows > 1 || r.spare < 12) tight.push(u + ' ' + JSON.stringify(r));
    }
    check(`the menu fits one row at 1280px with room to spare on all ${pages.length} pages`, pages.length >= 21 && tight.length === 0, tight.join('; '));
    // The groups on a laptop: hover opens one as a panel under the bar, inside the screen; a click
    // keeps it; Escape closes it; a click outside closes it; the page's group is marked.
    await p.goto(BASE + '/conference', { waitUntil: 'domcontentloaded' });
    await p.evaluate(() => document.fonts.ready);
    check('laptop: on /conference the Attend group is marked and Conference inside it', await p.locator('#nav-menu button.nav-top.active[aria-controls="nav-drop-attend"]').count() === 1 && (await p.getAttribute('#nav-drop-attend a[href="/conference"]', 'aria-current')) === 'page');
    await p.hover('#nav-menu button[aria-controls="nav-drop-more"]');
    await p.waitForTimeout(300);
    const more = await p.evaluate(() => { const d = document.getElementById('nav-drop-more').getBoundingClientRect(); const bar = document.getElementById('navbar').getBoundingClientRect(); return { shown: d.height > 0, inside: d.left >= 0 && d.right <= innerWidth, below: d.top >= bar.bottom - 2 }; });
    check('laptop: hovering More opens its panel under the bar, inside the screen', more.shown && more.inside && more.below, JSON.stringify(more));
    await p.click('#nav-menu button[aria-controls="nav-drop-more"]');
    await p.mouse.move(640, 600);
    await p.waitForTimeout(400);
    check('laptop: a click keeps the hovered group open after the mouse leaves', await p.locator('#nav-drop-more').isVisible());
    await p.keyboard.press('Escape');
    await p.waitForTimeout(150);
    check('laptop: Escape closes it and gives the focus back to its button', !(await p.locator('#nav-drop-more').isVisible()) && await p.evaluate(() => document.activeElement.getAttribute('aria-controls') === 'nav-drop-more'));
    await p.click('#nav-menu button[aria-controls="nav-drop-exhibit"]');
    await p.waitForTimeout(150);
    const open1 = await p.locator('#nav-drop-exhibit').isVisible();
    await p.mouse.click(640, 600);
    await p.waitForTimeout(150);
    check('laptop: a click opens Exhibit and a click outside closes it', open1 && !(await p.locator('#nav-drop-exhibit').isVisible()));
    await c.close();

    // ======== the home page ========
    for (const [w, h, m] of [[1440, 900, false], [390, 844, true]]) {
      const hc = await browser.newContext({ viewport: { width: w, height: h }, isMobile: m, hasTouch: m, deviceScaleFactor: m ? 2 : 1 });
      const hp = await hc.newPage();
      const herr = [];
      hp.on('pageerror', (e) => herr.push(e.message));
      await hp.goto(BASE + '/mumbai', { waitUntil: 'load' }); // the old home page, since 24 Nov 2026
      await settled(hp);
      const r = await hp.evaluate(() => {
        const span = (el) => { const x = document.createRange(); x.selectNodeContents(el); return x.getBoundingClientRect(); };
        const t = document.querySelector('.hero-title');
        return { font: [...document.fonts].some((f) => f.family.includes('Bricolage') && f.status === 'loaded'), en: span(t.querySelector('.line-gradient')).width, hi: span(t.querySelector('.hero-title-hi')).width, over: document.documentElement.scrollWidth - innerWidth, repeat: getComputedStyle(document.getElementById('navbar')).backgroundRepeat };
      });
      check(`home ${w}px: the headings are in the brand font`, r.font);
      check(`home ${w}px: the Hindi line sits flush with "Innovation" (within 3%)`, Math.abs(r.en - r.hi) / r.en < 0.03, r.en + ' / ' + r.hi);
      check(`home ${w}px: no sideways scroll, no line under the menu, no errors`, r.over <= 0 && r.repeat === 'no-repeat' && herr.length === 0, JSON.stringify(r) + herr.join(';'));
      await hc.close();
    }
  } finally {
    await browser.close();
  }
  console.log(fails ? `\n${fails} failed` : '\nall passed');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error('crashed: ' + e.message); process.exit(1); });
