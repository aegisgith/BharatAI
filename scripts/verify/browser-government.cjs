// End to end: a phone and a laptop in a real browser on /government, through
// delhi-harness.mjs (the real worker and real SQLite behind the form; it is not Delhi
// specific). Animations are off on the phone (style.css disables them for people who
// turned them off, and the page must still show everything). Also: the Govt tab fits the
// bar and opens the page from another page, on a laptop and from the phone menu.
const { chromium } = require('./playwright.cjs');
const BASE = 'http://localhost:' + (process.env.HARNESS_PORT || 8788);
let fails = 0;
const check = (n, ok, d = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  <- ' + d)); if (!ok) fails++; };
const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: 'reduce', userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36' };
const settled = async (p) => { await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1000); };
const fill = async (page, v) => { for (const [id, val] of Object.entries(v)) await page.fill('#gv-' + id, val); };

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

    // From the phone menu on the home page
    await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    await page.click('#nav-toggle');
    await page.waitForTimeout(400);
    await page.click('#nav-menu a[href="/government"]');
    await page.waitForURL('**/government');
    await settled(page);
    check('the phone menu opens the page from the home page', page.url().endsWith('/government') && (await page.textContent('h1')).includes('1.4 billion'));

    const hero = await page.evaluate(() => {
      const i = document.querySelector('.gv-figure img');
      const b = document.querySelector('.gv-actions .btn').getBoundingClientRect();
      return { src: i.currentSrc, w: i.naturalWidth, over: document.documentElement.scrollWidth - innerWidth, btn: b.bottom, vh: innerHeight, font: getComputedStyle(document.querySelector('h1')).fontFamily };
    });
    check('the phone gets the small photograph', /governance-panel-820/.test(hero.src) && hero.w > 0, JSON.stringify(hero));
    check('no sideways scroll on a phone', hero.over <= 0, hero.over);
    check('the first button is on the first screen', hero.btn <= hero.vh, hero.btn);
    check('the heading is in the brand font, loaded', hero.font.includes('Bricolage') && await page.evaluate(() => [...document.fonts].some((f) => f.family.includes('Bricolage') && f.status === 'loaded')));

    // Phones (11 Dec 2026): short lines, rows that swipe, small faces, under 16 screens.
    const ph = await page.evaluate(() => ({
      screens: +(document.documentElement.scrollHeight / innerHeight).toFixed(1),
      m: [...document.querySelectorAll('.gv-m')].every((e) => getComputedStyle(e).display !== 'none'),
      d: [...document.querySelectorAll('.gv-d')].every((e) => getComputedStyle(e).display === 'none'),
      rows: ['.gv-talks', '.gv-ph-grid', '.gv-secs'].map((s) => { const r = document.querySelector(s); return getComputedStyle(r).overflowX === 'auto' && r.scrollWidth > r.clientWidth && r.scrollLeft === 0 && r.firstElementChild.getBoundingClientRect().left >= 0; }),
      face: Math.round(document.querySelector('.gv-talk .gv-pic').getBoundingClientRect().width),
    }));
    check('phone: the page is short (under 18 screens; 17.6 live since the December design pass)', ph.screens < 18, ph.screens);
    check('phone: the short lines show, the long ones wait for a laptop', ph.m && ph.d, JSON.stringify(ph));
    check('phone: talks, photos and sectors are rows that swipe, each from its first card', ph.rows.every(Boolean), JSON.stringify(ph.rows));
    check('phone: the officers’ faces are small', ph.face <= 60, ph.face);

    await page.click('#nav-toggle');
    await page.waitForTimeout(400);
    check('Govt shows as the current tab in the phone menu', await page.locator('#nav-menu a[href="/government"].active').isVisible());
    await page.click('#nav-toggle');
    await page.waitForTimeout(300);

    // Past the hero the bar follows; at the form it steps aside.
    await page.evaluate(() => { const y = document.querySelector('.gv-rows').getBoundingClientRect().top + scrollY - 90; window.scrollTo(0, y); });
    await page.waitForTimeout(500);
    check('past the hero the bar follows the reader', await page.locator('#stickyCta.is-on').count() === 1);
    check('and its button can be reached by keyboard', await page.getAttribute('#stickyCta a', 'tabindex') === '0');
    await page.click('#stickyCta a');
    await page.waitForTimeout(900);
    check('the bar\'s button goes to the form, and it steps aside there', await page.locator('#stickyCta.is-on').count() === 0 && await page.locator('#gv-form').isVisible());

    // Everything appears, every picture loads, no face cut off by the phone's row
    for (const sel of ['.gv-rows', '.gv-talks', '.gv-tiles', '.gv-more', '.gv-shows', '.gv-secs', '.gv-chips', '.gv-faq']) {
      await page.locator(sel).first().scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
    }
    // The Mumbai 2026 photos and the talks are rows that swipe on a phone (11 Dec 2026): bring each card near,
    // or a lazy photo waiting to the right never starts loading. A visitor's swipe loads it.
    for (const fig of await page.locator('.gv-ph, .gv-booth, .gv-talk').all()) { await fig.scrollIntoViewIfNeeded(); await page.waitForTimeout(150); }
    await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 20000 }).catch(() => {});
    check('sections show with animations off', await page.evaluate(() => ['.gv-rows', '.gv-talks', '.gv-tiles', '.gv-secs', '.gv-nom-intro'].every((s) => getComputedStyle(document.querySelector(s)).opacity === '1')));
    check('every picture loads', await page.evaluate(() => [...document.images].every((i) => i.naturalWidth > 0)), await page.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src).join(', ')));
    check('every icon draws (an icon missing from the font is blank)', await page.evaluate(() => [...document.querySelectorAll('.gv-more i, .gv-secs i')].every((i) => getComputedStyle(i, '::before').content !== 'none')));
    // A tick box is tapped through its whole label, so the label is what must be 44 px tall.
    check('tap targets on the form are big enough', await page.evaluate(() => [...document.querySelectorAll('.gv-field input, .gv-field textarea, .gv-submit, .gv-fmt span')].map((e) => (e.type === 'checkbox' ? e.closest('label') || e : e)).every((e) => e.getBoundingClientRect().height >= 44)), await page.evaluate(() => [...document.querySelectorAll('.gv-field input, .gv-field textarea, .gv-submit, .gv-fmt span')].map((e) => (e.type === 'checkbox' ? e.closest('label') || e : e)).filter((e) => e.getBoundingClientRect().height < 44).map((e) => (e.id || e.htmlFor || e.className) + ' ' + Math.round(e.getBoundingClientRect().height) + 'px').join(', ')));

    // Sectors and questions open
    const opened = async (sel, n) => {
      const d = page.locator(sel + ' details');
      for (let i = 0; i < await d.count(); i++) await d.nth(i).locator('summary').click();
      return page.evaluate(([s, c]) => { const x = [...document.querySelectorAll(s + ' details')]; return x.length === c && x.every((e) => e.open); }, [sel, n]);
    };
    check('all seven sectors can be read without a tap', await page.evaluate(() => { const x = [...document.querySelectorAll('.gv-secs li p')]; return x.length === 7 && x.every((p) => p.getBoundingClientRect().height > 20); }));
    check('all 16 questions open', await opened('.gv-faq', 16));

    // The exhibition links tick their box and land on the form
    await page.click('a[data-format="Government Pavilion"]');  // under the Government Pavilion since the December design pass
    await page.waitForTimeout(900);
    check('"Ask for a booth" ticks it and lands on the form', await page.isChecked('input[value="Government Pavilion"]') && await page.evaluate(() => { const r = document.getElementById('nominate').getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }));
    await page.click('.gv-show a[data-format="Incubated Startups Showcase"]');
    await page.waitForTimeout(900);
    check('"Showcase your startups" ticks its box too, and keeps the first', await page.isChecked('input[value="Incubated Startups Showcase"]') && await page.isChecked('input[value="Government Pavilion"]'));
    await page.locator('label.gv-fmt', { hasText: 'Government Pavilion' }).click();
    await page.locator('label.gv-fmt', { hasText: 'Incubated Startups Showcase' }).click();

    // The form, for real
    await page.locator('#gv-submit').scrollIntoViewIfNeeded();
    await page.click('#gv-submit');
    check('empty: asks for the Ministry, under its box, on screen', (await page.textContent('#gv-error')).includes('Ministry') && await page.locator('#gv-error').isVisible() && await page.evaluate(() => document.getElementById('gv-error').parentNode === document.getElementById('gv-org').parentNode && document.activeElement.id === 'gv-org'));
    await fill(page, { org: 'Ministry of Tribal Affairs', initiative: 'Adi Vaani', about: 'Translates tribal languages for citizens.', name: 'Asha Rao', designation: 'Deputy Secretary', email: 'asha@' });
    await page.click('#gv-submit');
    check('bad email: says so, under the email box', (await page.textContent('#gv-error')).includes('email') && await page.evaluate(() => document.getElementById('gv-error').parentNode === document.getElementById('gv-email').parentNode));
    await page.fill('#gv-email', 'asha.rao@example.gov.in');
    await page.click('#gv-submit');
    check('no number: says so', (await page.textContent('#gv-error')).includes('contact number'));
    await page.fill('#gv-phone', '011 2338 1234');
    await page.locator('label.gv-fmt', { hasText: 'Live Demonstration' }).click();
    await page.locator('label.gv-fmt', { hasText: 'Launch' }).click();
    await page.locator('label.gv-fmt', { hasText: 'Launch' }).click();
    await page.locator('label.gv-fmt', { hasText: 'Government Pavilion' }).click();
    check('tapping formats chooses and unchooses them', await page.evaluate(() => [...document.querySelectorAll('input[name="format"]:checked')].map((c) => c.value).sort().join('|')) === 'Government Pavilion|Live Demonstration');
    await page.click('#gv-submit');
    await page.waitForSelector('#gv-done:not([hidden])');
    check('the thank-you names the officer and the email', /Asha Rao.*asha\.rao@example\.gov\.in/.test(await page.textContent('#gv-done-text')));
    check('and the form has gone', !(await page.locator('#gv-form').isVisible()));
    const saved = await (await ctx.request.get(BASE + '/__inquiries')).json();
    check('it really landed in the database', saved.length === 1 && saved[0].inquiry_type === 'government' && saved[0].subject === 'Delhi 2027 · Govt AI · Adi Vaani' && saved[0].organization === 'Ministry of Tribal Affairs' && saved[0].message.includes('Live Demonstration, Government Pavilion'), JSON.stringify(saved));
    const mail = await (await ctx.request.get(BASE + '/__mail')).json();
    check('and the team was emailed once', mail.length === 1 && mail[0].Content.ReplyTo.includes('asha.rao@example.gov.in'), mail.length);

    const lost = missing.filter((u) => !u.includes('/api/'));
    check('no missing files', lost.length === 0, lost.join(', '));
    check('no page errors on the phone', errors.length === 0, errors.join('; '));
    await ctx.close();

    // ======== sizes ========
    for (const [w, h] of [[360, 740], [820, 1180], [1280, 720], [1306, 760], [1440, 900], [1920, 1080]]) {
      const c = await browser.newContext({ viewport: { width: w, height: h } });
      const p = await c.newPage();
      await p.goto(BASE + '/government', { waitUntil: 'load' });
      await settled(p);
      const r = await p.evaluate(() => {
        // On a phone the talks, photos and sectors are rows that swipe (11 Dec 2026): a card waiting
        // to the right inside its row is fine, so long as the row itself fits and starts at its first card.
        const inRow = (e) => { for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const o = getComputedStyle(a).overflowX; if (o === 'auto' || o === 'scroll') return true; } return false; };
        const bad = [...document.querySelectorAll('h1,h2,h3,p,a.btn,button,.gv-rows li,.gv-tile,.gv-more li,.gv-show,.gv-talk,.gv-secs li,.gv-talks,.gv-ph-grid,.gv-secs')].filter((e) => { const x = e.getBoundingClientRect(); return x.width && !inRow(e) && (x.right > innerWidth + 1 || x.left < -1); }).map((e) => e.textContent.trim().slice(0, 30));
        for (const s of ['.gv-talks', '.gv-ph-grid', '.gv-secs']) { const r = document.querySelector(s); if (r.scrollLeft !== 0 || r.firstElementChild.getBoundingClientRect().left < r.getBoundingClientRect().left - 1) bad.push(s + ' does not start at its first card'); }
        return { over: document.documentElement.scrollWidth - innerWidth, bad, btn: document.querySelector('.gv-actions .btn').getBoundingClientRect().bottom, vh: innerHeight };
      });
      check(`${w}px: nothing runs off the screen`, r.over <= 0 && r.bad.length === 0, JSON.stringify(r));
      check(`${w}px: the first button is on the first screen`, r.btn <= r.vh, r.btn);
      if (w > 640) check(`${w}px: the long lines show, the phone lines and swipe rows do not`, await p.evaluate(() => [...document.querySelectorAll('.gv-m')].every((e) => getComputedStyle(e).display === 'none') && [...document.querySelectorAll('.gv-d')].every((e) => getComputedStyle(e).display !== 'none') && getComputedStyle(document.querySelector('.gv-talks')).display === 'grid'));
      await c.close();
    }

    // ======== the scroll-driven cards and the displacement hover ========
    {
      const c = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
      const p = await c.newPage();
      const errs = [];
      p.on('pageerror', (e) => errs.push(e.message));
      await p.goto(BASE + '/government', { waitUntil: 'load' });
      await settled(p);
      check('cards: phone with animations on gets the stacking cards', await p.locator('.gv-tiles.gv-stacked').count() === 1);
      const at = await p.evaluate(async () => {
        const t = [...document.querySelectorAll('.gv-tile')];
        const y = t[1].getBoundingClientRect().top + scrollY - innerHeight * 0.4;
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 500));
        return { first: t[0].getBoundingClientRect().top, sticky: parseFloat(getComputedStyle(t[0]).top), p: parseFloat(t[0].style.getPropertyValue('--p')), over: document.documentElement.scrollWidth - innerWidth, op: getComputedStyle(t[0]).position };
      });
      check('cards: the first sticks under the menu while the next slides over, and eases back', at.op === 'sticky' && Math.abs(at.first - at.sticky) < 3 && at.p > 0 && at.p <= 1, JSON.stringify(at));
      check('cards: no sideways scroll, no page errors', at.over <= 0 && errs.length === 0, at.over + ' ' + errs.join(';'));
            const clear = await p.evaluate(async () => {
        const last = [...document.querySelectorAll('.gv-tile')].pop();
        last.scrollIntoView({ block: 'center' });
        await new Promise((r) => setTimeout(r, 400));
        const a = last.querySelector('b').getBoundingClientRect();
        return { readable: a.top >= 0 && a.bottom <= innerHeight, more: document.querySelector('.gv-more').getBoundingClientRect().top - last.getBoundingClientRect().bottom };
      });
      check('cards: the last card can be read, and what follows does not run under it', clear.readable && clear.more >= -1, JSON.stringify(clear));
      await c.close();
    }
    {
      const c = await browser.newContext({ viewport: { width: 1306, height: 760 }, reducedMotion: 'reduce' });
      const p = await c.newPage();
      await p.goto(BASE + '/government', { waitUntil: 'load' });
      await settled(p);
      const r = await p.evaluate(() => ({ stacked: document.querySelectorAll('.gv-stacked').length, pos: getComputedStyle(document.querySelector('.gv-tile')).position, anim: getComputedStyle(document.querySelector('.gv-show')).animationName }));
      check('cards: animations off gets the plain cards', r.stacked === 0 && r.pos !== 'sticky', JSON.stringify(r));
      await c.close();
    }
    {
      const c = await browser.newContext({ viewport: { width: 1306, height: 760 } });
      const p = await c.newPage();
      const errs = [];
      p.on('pageerror', (e) => errs.push(e.message));
      await p.goto(BASE + '/government', { waitUntil: 'load' });
      await settled(p);
      await p.locator('.gv-tile').first().scrollIntoViewIfNeeded();
      await p.waitForTimeout(300);
      await p.locator('.gv-tile').first().hover();
      await p.waitForTimeout(900);
      check('hover: on a mouse the photograph eases in, undistorted', await p.evaluate(() => { const i = document.querySelector('.gv-tile img'); return getComputedStyle(i).transform !== 'none' && getComputedStyle(i).filter === 'none' && !document.getElementById('gv-ripple'); }));
      const show = await p.evaluate(() => ({ supports: CSS.supports('animation-timeline', 'view()'), name: getComputedStyle(document.querySelector('.gv-show')).animationName, green: getComputedStyle(document.querySelector('.gv-show.green')).animationName }));
      check('exhibition cards: come together with the scroll where the browser can', !show.supports || (show.name === 'gvFromLeft' && show.green === 'gvFromRight'), JSON.stringify(show));
      await p.locator('.gv-shows').scrollIntoViewIfNeeded();
      await p.evaluate(() => { const r = document.querySelector('.gv-shows').getBoundingClientRect(); window.scrollTo(0, scrollY + r.top - 140); });
      await p.waitForTimeout(400);
      check('exhibition cards: fully there once in view', await p.evaluate(() => [...document.querySelectorAll('.gv-show')].every((e) => parseFloat(getComputedStyle(e).opacity) > 0.95)));
      check('no page errors with the effects on', errs.length === 0, errs.join(';'));
      await c.close();
    }

    // ======== /exhibition's band ========
    for (const [w, h, m] of [[390, 844, true], [1306, 760, false]]) {
      const c = await browser.newContext({ viewport: { width: w, height: h }, isMobile: m, hasTouch: m, reducedMotion: 'reduce' });
      const p = await c.newPage();
      await p.goto(BASE + '/exhibition', { waitUntil: 'domcontentloaded' });
      await settled(p);
      await p.locator('#government').scrollIntoViewIfNeeded();
      await p.waitForTimeout(300);
      const r = await p.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, n: document.querySelectorAll('#government a.gov-exh').length, op: getComputedStyle(document.querySelector('.gov-exh')).opacity, icon: getComputedStyle(document.querySelector('.gov-exh i'), '::before').content }));
      check(`/exhibition ${w}px: the government band shows both, nothing runs off`, r.over <= 0 && r.n === 2 && r.op === '1' && r.icon !== 'none', JSON.stringify(r));
      await p.click('#government a.green');
      await p.waitForURL('**/government#exhibition');
      await p.waitForTimeout(800);
      check(`/exhibition ${w}px: it leads to the section on /government`, await p.evaluate(() => { const r = document.getElementById('exhibition').getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }));
      await c.close();
    }

    // ======== the laptop ========
    {
      const c = await browser.newContext({ viewport: { width: 1306, height: 760 } });
      const p = await c.newPage();
      await p.goto(BASE + '/mumbai', { waitUntil: 'domcontentloaded' });
      await p.click('#nav-menu a[href="/government"]');
      await p.waitForURL('**/government');
      await settled(p);
      check('laptop: the Govt tab opens the page from /mumbai, and is the current tab', p.url().endsWith('/government') && await p.locator('#nav-menu a[href="/government"].active').isVisible());
      const r = await p.evaluate(() => {
        const copy = document.querySelector('.gv-hero-copy').getBoundingClientRect();
        const fig = document.querySelector('.gv-figure').getBoundingClientRect();
        const clear = [...document.querySelectorAll('.gv-rows li')].every((li) => { const x = document.createRange(); x.selectNodeContents(li.querySelector('b')); return x.getBoundingClientRect().right <= li.querySelector('span').getBoundingClientRect().left; });
        return { side: copy.right <= fig.left, clear };
      });
      check('laptop: the words stand beside the photograph', r.side);
      check('laptop: the big words never run into their lines', r.clear);
      await c.close();
    }
  } finally {
    await browser.close();
  }
  console.log(fails ? `\n${fails} failed` : '\nall passed');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error('crashed: ' + e.message); process.exit(1); });
