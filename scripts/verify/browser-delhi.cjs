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
    check('the phone menu shows Home as the current tab (Delhi is the home page)', await page.locator('#nav-menu a[href="/"].active').isVisible());
    await page.click('#nav-toggle');
    await page.waitForTimeout(300);

    // Past the hero the bar follows; at the form it steps aside.
    await page.evaluate(() => { const y = document.querySelector('.dl-tiles').getBoundingClientRect().top + scrollY - 90; window.scrollTo(0, y); });
    await page.waitForTimeout(500);
    check('past the hero the offer bar follows the reader', await page.locator('#stickyCta.is-on').count() === 1);
    check('and its button can be reached by keyboard', await page.getAttribute('#stickyCta a', 'tabindex') === '0');
    // 24 Nov 2026: the bar's button goes straight to the pass form, where the prices are.
    check('the bar\'s button goes to the pass form', await page.getAttribute('#stickyCta a', 'href') === '/delhi-register?source=home-bar');
    // 24 Nov 2026: the passes section moved to /delhi-register; the bar steps aside at the form.
    await page.locator('#updates').scrollIntoViewIfNeeded();
    await page.waitForTimeout(900);
    check('and it steps aside at the form', await page.locator('#stickyCta.is-on').count() === 0 && await page.locator('#updates').isVisible());

    // Everything appears, every picture loads
    for (const sel of ['.dl-collage', '.dl-past', '.dl-tiles', '.dl-rows', '.dl-faq']) {
      await page.locator(sel).scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
    }
    // the faces of past speakers swipe sideways on a phone: swipe each row to its end
    for (let i = 0; i < await page.locator('.dl-faces').count(); i++) {
      const row = page.locator('.dl-faces').nth(i);
      await row.scrollIntoViewIfNeeded();
      for (let k = 0; k < 12; k++) { await row.evaluate((r) => { r.scrollLeft += 160; }); await page.waitForTimeout(120); }
      await page.waitForTimeout(300);
    }
    check('who has spoken: three rows of faces that swipe on a phone, inside the screen', await page.evaluate(() => { const rows = [...document.querySelectorAll('.dl-faces')]; return rows.length === 3 && rows.every((r) => r.scrollWidth > r.clientWidth && getComputedStyle(r).overflowX === 'auto' && r.getBoundingClientRect().right <= innerWidth + 1); }));
    await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 20000 }).catch(() => {});
    check('sections show with animations off', await page.evaluate(() => ['.dl-collage', '.dl-tiles', '.dl-rows'].every((s) => getComputedStyle(document.querySelector(s)).opacity === '1')));
    check('every picture that shows loads', await page.evaluate(() => [...document.images].filter((i) => i.getClientRects().length).every((i) => i.naturalWidth > 0)), await page.evaluate(() => [...document.images].filter((i) => i.getClientRects().length && !i.naturalWidth).map((i) => i.src).join(', ')));
    check('all ten programme boxes show a picture', await page.evaluate(() => { const t = [...document.querySelectorAll('.dl-tile')]; return t.length === 10 && t.every((x) => { const i = x.querySelector('img'); return i && i.naturalWidth > 0 && i.getBoundingClientRect().height > 80; }); }));
    check('the form is a small strip on a phone (under 680px tall, the WhatsApp tick included)', await page.evaluate(() => document.getElementById('updates').getBoundingClientRect().height) < 680, await page.evaluate(() => document.getElementById('updates').getBoundingClientRect().height));
    check('tap targets on the form are big enough', await page.evaluate(() => [...document.querySelectorAll('.dl-field input:not([type="checkbox"]), .dl-submit, .dl-way > span, label.wa-yes')].every((e) => e.getBoundingClientRect().height >= 44)));

    // The form, for real
    await page.evaluate(() => window.scrollTo(0, 0));
    check('the hero has one button; what a Delegate Pass gets you sits under it', await page.locator('.dl-hero .btn').count() === 1 && await page.locator('.dl-gets li').count() === 4);
    await page.click('.dl-hero-alt a');
    await page.waitForTimeout(900);
    check('"Exhibit, partner or speak" goes to the ways to take part', await page.evaluate(() => { const r = document.getElementById('take-part').getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }));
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
    check('the passes are on the registration page, not here; Government is a way to take part', await page.locator('#passes').count() === 0 && await page.locator('#take-part h3', { hasText: 'Government' }).count() === 1);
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

    // Questions
    const qs = page.locator('.dl-faq details');
    for (let i = 0; i < await qs.count(); i++) await qs.nth(i).locator('summary').click();
    check('all thirteen questions open', await page.evaluate(() => { const d = [...document.querySelectorAll('.dl-faq details')]; return d.length === 13 && d.every((x) => x.open); }));

    // Mumbai in 30 seconds: tapped, it opens and plays in a box; closed, the film stops (its frame is emptied)
    await page.locator('.dl-film').scrollIntoViewIfNeeded();
    check('the Mumbai film card shows our photo, loaded, with nothing from YouTube yet', await page.evaluate(() => { const i = document.querySelector('.dl-film img'); return i.naturalWidth > 0 && !document.querySelector('iframe'); }));
    await page.locator('.dl-film').click();
    await page.waitForTimeout(500);
    const film = await page.evaluate(() => { const d = document.getElementById('dl-film-box'); const f = d.querySelector('iframe'); const r = d.querySelector('.dl-film-frame').getBoundingClientRect(); const c = d.querySelector('.dl-film-close').getBoundingClientRect(); return { open: d.open, src: f ? f.src : '', w: r.width, h: r.height, fits: r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth, close: c.width >= 44 && c.top >= 0 && c.right <= innerWidth }; });
    check('tapped, the film opens in a box that fits the phone, upright, from youtube-nocookie', film.open && film.src.startsWith('https://www.youtube-nocookie.com/embed/IoHVCGPxaLY') && film.fits && film.h > film.w * 1.6 && film.close, JSON.stringify(film));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    check('closed, the film stops', await page.evaluate(() => !document.getElementById('dl-film-box').open && !document.querySelector('.dl-film-frame iframe')));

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
        const bad = [...document.querySelectorAll('h1,h2,h3,p,li,a.btn,button,.dl-faces')].filter((e) => !e.parentElement.closest('.dl-faces')).filter((e) => { const x = e.getBoundingClientRect(); return x.width && (x.right > innerWidth + 1 || x.left < -1); }).map((e) => e.textContent.trim().slice(0, 30));
        const roof = document.querySelector('.dl-hero-alt').getBoundingClientRect().bottom;
        const img = document.querySelector('.dl-photo img').getBoundingClientRect();
        return { over: document.documentElement.scrollWidth - innerWidth, bad, src: document.querySelector('.dl-photo img').currentSrc, btn: document.querySelector('.dl-hero-actions .btn').getBoundingClientRect().bottom, words: roof, imgTop: img.top, imgH: img.height, vh: innerHeight };
      });
      check(`${w}px: nothing runs off the screen`, r.over <= 0 && r.bad.length === 0, JSON.stringify(r.bad));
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
      check(`motion ${label}: the sentence keeps every word, split into 45`, await p.evaluate(() => { const l = document.querySelector('.dl-who-lead'); return l.classList.contains('dl-lit') && l.querySelectorAll('span').length === 45 && l.textContent === 'India’s ministries, public sector companies and leading enterprises make their AI decisions in Delhi. Bharat AI Innovation brings together the people who buy AI, the people who build it and the people who write its rules, so that good ideas become real projects across India.'; }));
      // Stop each thing in the middle of the screen: by then it must be fully there.
      const middle = (sel) => p.evaluate((s) => { const e = document.querySelector(s); const r = e.getBoundingClientRect(); window.scrollTo({ top: r.top + scrollY - (innerHeight - r.height) / 2, behavior: 'instant' }); }, sel);
      await middle('.dl-tiles .dl-tile:nth-child(2)');
      await p.waitForTimeout(500);
      check(`motion ${label}: a tile mid-screen is fully visible`, await p.evaluate(() => getComputedStyle(document.querySelector('.dl-tiles .dl-tile:nth-child(2)')).opacity === '1'));
      await middle('.dl-feature .dl-tile');
      await p.waitForTimeout(500);
      check(`motion ${label}: a large tile mid-screen has fully opened`, await p.evaluate(() => { const s = getComputedStyle(document.querySelector('.dl-feature .dl-tile')); return s.opacity === '1' && /inset\(0(%|px)? /.test(s.clipPath); }), await p.evaluate(() => getComputedStyle(document.querySelector('.dl-feature .dl-tile')).clipPath));
      await middle('.dl-who-lead');
      await p.waitForTimeout(500);
      check(`motion ${label}: the sentence mid-screen is fully lit`, await p.evaluate(() => [...document.querySelectorAll('.dl-who-lead span')].every((w) => getComputedStyle(w).opacity === '1')));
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
      // The pointer's light on the passes.
      await p.locator('.dl-pass.is-lead').scrollIntoViewIfNeeded();
      await p.waitForTimeout(900);
      const box = await p.locator('.dl-pass.is-lead').boundingBox();
      await p.mouse.move(box.x + 40, box.y + 60);
      await p.waitForTimeout(450);
      const lit = await p.evaluate(() => { const cs = [...document.querySelectorAll('.dl-pass')]; const l = document.querySelector('.dl-pass.is-lead'); return { on: document.querySelector('.dl-pass-grid').classList.contains('is-lit'), x: l.style.getPropertyValue('--dl-x'), glow: getComputedStyle(l, '::before').opacity, others: cs.filter((n) => n.style.getPropertyValue('--dl-x')).length, all: cs.length, top: document.elementFromPoint(l.getBoundingClientRect().left + 40, l.getBoundingClientRect().top + 60).closest('.dl-pass') === l }; });
      check('effects: the light follows the pointer and reaches every card', lit.on && lit.x === '40px' && Number(lit.glow) > 0.9 && lit.others === lit.all && lit.all >= 4, JSON.stringify(lit));
      const btn = await p.locator('.dl-pass.is-lead .btn').boundingBox();
      check('effects: the light lies under the button, which can still be pressed', await p.evaluate(([x, y]) => !!document.elementFromPoint(x, y).closest('a.btn'), [btn.x + btn.width / 2, btn.y + btn.height / 2]));
      await p.mouse.move(2, 2);
      await p.waitForTimeout(450);
      check('effects: and goes out when the pointer leaves', await p.evaluate(() => !document.querySelector('.dl-pass-grid').classList.contains('is-lit')));
      check('effects: the star runs round the Delegate Pass while it shows', await p.evaluate(() => { const b = document.querySelector('.dl-pass.is-lead .dl-beam'); return b.classList.contains('is-on') && getComputedStyle(b).pointerEvents === 'none'; }));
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
      check('effects, phone: no pointer light without a mouse, and the shine runs by itself', await p.evaluate(() => !document.querySelector('.dl-pass-grid').classList.contains('is-lit') && getComputedStyle(document.querySelector('.dl-hero-actions .dl-shine'), '::after').animationName === 'dlShine'));
      await p.locator('#updates').scrollIntoViewIfNeeded();
      await p.locator('label.dl-way', { hasText: 'Sponsor' }).tap();
      await p.waitForTimeout(450);
      check('effects, phone: the glider lands on the tapped choice', await p.evaluate(() => { const a = document.querySelector('.dl-glider').getBoundingClientRect(); const b = document.querySelector('input[value="sponsor"] + span').getBoundingClientRect(); return Math.abs(a.left - b.left) + Math.abs(a.right - b.right) < 4; }));
      let wide = 0;
      await p.locator('#partner').scrollIntoViewIfNeeded();
      for (let i = 0; i < 8; i++) { wide = Math.max(wide, await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)); await p.waitForTimeout(350); }
      check('effects, phone: nothing widens the page', wide <= 0, wide);
      await c.close();
    }
    {
      const c = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
      const p = await c.newPage();
      await p.goto(BASE + '/', { waitUntil: 'load' });
      await p.waitForTimeout(600);
      const off = await p.evaluate(() => ({ aurora: getComputedStyle(document.querySelector('.dl-aurora'), '::before').animationName, shine: getComputedStyle(document.querySelector('.dl-hero-actions .dl-shine'), '::after').content, ed: getComputedStyle(document.querySelector('.dl-title .ed > span')).webkitTextFillColor, beam: getComputedStyle(document.querySelector('.dl-pass .dl-beam')).display, row: getComputedStyle(document.querySelector('#partner .dl-chips li')).color }));
      check('animations off: no aurora movement, no shine, no star, "Delhi 2027" in plain colour, the dark section still reads', off.aurora === 'none' && off.shine === 'none' && !/rgba\(0, 0, 0, 0\)|transparent/.test(off.ed) && off.beam === 'none' && off.row === 'rgb(255, 255, 255)', JSON.stringify(off));
      await p.locator('label.dl-way', { hasText: 'Speak' }).tap();
      await p.waitForTimeout(150);
      check('animations off: the glider still shows the choice', await p.evaluate(() => { const a = document.querySelector('.dl-glider').getBoundingClientRect(); const b = document.querySelector('input[value="speak"] + span').getBoundingClientRect(); return Math.abs(a.left - b.left) + Math.abs(a.right - b.right) < 4; }), await p.evaluate(() => { const a = document.querySelector('.dl-glider').getBoundingClientRect(); const b = document.querySelector('input[value="speak"] + span').getBoundingClientRect(); return [a.left, a.right, b.left, b.right, getComputedStyle(document.querySelector('.dl-glider')).transform, document.querySelector('input[name="interest"]:checked').value].join(' '); }));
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
        const first = menu.querySelector('.nav-link').getBoundingClientRect();
        const cta = menu.querySelector('.nav-cta').getBoundingClientRect();
        const tops = new Set([...menu.querySelectorAll('.nav-link')].map((a) => Math.round(a.getBoundingClientRect().top)));
        return { over: Math.round(cta.right - inner), spare: Math.round(first.left - logo.right), rows: tops.size };
      });
      if (r.over > 0 || r.rows > 1 || r.spare < 12) tight.push(u + ' ' + JSON.stringify(r));
    }
    check(`the menu fits one row at 1280px with room to spare on all ${pages.length} pages`, pages.length >= 21 && tight.length === 0, tight.join('; '));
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
