// Bharti on a phone (15 Dec 2026): the chat bubble on a site page at 390 and 320 px, served by
// bharti-harness.mjs (public/ as Pages serves it, the built worker on real SQLite for the rest).
//  - the bubble loads by itself (main.js asks /api/bharti/config, then /js/bharti.js?v=) and
//    sits inside the screen; it opens to the whole screen, nothing past the edge;
//  - a chip asks; the answer comes with its buttons; a booth question brings the eight booth
//    cards in a swipe row, each picture loaded; a card opens the 3D view, its Plan tab, Back;
//  - Talk to our team: the form, its checks, then an enquiry filed with the chat in it;
//  - Continue on WhatsApp opens our number with the chat code typed in;
//  - Escape closes it and gives the focus back; the chat is there again after a reload;
//  - her picture; Chat with a person (nobody at the desk yet), a team member's reply appearing
//    under their first name, "Sent to Asha", Ask Bharti instead, and a reply while the chat is
//    closed showing as a count on the bubble;
//  - the pass, booth and visa pages, which do not load main.js, show the bubble too.
// Screenshots go to the scratch folder given as SHOTS (none without it).
// Run: node scripts/verify/bharti-harness.mjs (HARNESS_PORT=9431), then node scripts/verify/browser-bharti.cjs
const { chromium } = require('./playwright.cjs');
const path = require('path');
const BASE = 'http://localhost:' + (process.env.HARNESS_PORT || 9431);
const SHOTS = process.env.SHOTS || '';
let fails = 0;
const check = (n, ok, d = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  <- ' + String(d).slice(0, 400))); if (!ok) fails++; };
const PHONE = (w) => ({ viewport: { width: w, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
const shot = async (page, name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, name + '.png') }); };
const overflow = (page) => page.evaluate(() => {
  const w = document.documentElement.clientWidth;
  const root = document.getElementById('bharti')?.shadowRoot;
  const wide = root ? [...root.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > w + 1 || r.left < -1) && !e.closest('.booths') && !e.closest('.chips'); }).map(e => e.className || e.tagName) : [];
  return { page: document.scrollingElement.scrollWidth > w + 1, wide: wide.slice(0, 5) };
});

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  for (const w of [390, 320]) {
    const ctx = await browser.newContext(PHONE(w));
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(BASE + '/exhibition', { waitUntil: 'load' });
    const launch = page.locator('#bharti .launch');
    await launch.waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
    const lb = await launch.boundingBox();
    check(w + ' px: the bubble loads by itself and sits inside the screen, a big enough target', !!lb && lb.x >= 0 && lb.x + lb.width <= w && lb.y + lb.height <= 844 && lb.height >= 44, JSON.stringify(lb));
    const src = await page.evaluate(() => [...document.scripts].map(s => s.src).find(s => /\/js\/bharti\.js\?v=\d{8}[a-z]$/.test(s)) || '');
    check(w + ' px: ...loaded as /js/bharti.js?v=<version> from main.js', !!src, src);
    if (w === 390) await shot(page, 'bharti-1-bubble');

    await launch.click();
    const panel = page.locator('#bharti .panel');
    await panel.waitFor({ state: 'visible' });
    const pb = await panel.boundingBox();
    let o = await overflow(page);
    check(w + ' px: open, it takes the screen and nothing runs past its edge', !!pb && pb.x >= 0 && pb.x + pb.width <= w + 1 && !o.page && !o.wide.length, JSON.stringify({ pb, o }));
    const chips = await page.locator('#bharti .chip').allTextContents();
    check(w + ' px: the welcome and its chips', chips.length >= 3 && chips.some(c => /booth/i.test(c)), JSON.stringify(chips));
    if (w === 390) await shot(page, 'bharti-2-open');

    await page.locator('#bharti .chip', { hasText: /booth/i }).first().click();
    await page.locator('#bharti .bc').first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
    const cards = page.locator('#bharti .bc');
    const n = await cards.count();
    await page.waitForTimeout(600);
    const pics = await page.evaluate(() => [...document.getElementById('bharti').shadowRoot.querySelectorAll('.bc img')].slice(0, 2).map(i => i.complete && i.naturalWidth > 0));
    const firstCard = await cards.first().innerText().catch(() => '');
    check(w + ' px: a booth question brings the eight booth cards, the first pictures loaded, size, price and talk minutes on each', n === 8 && pics.every(Boolean) && /₹[\d,]+ \+ GST/.test(firstCard) && /\d+-minute Innovation Talk/.test(firstCard), n + ' ' + JSON.stringify(pics) + ' ' + firstCard);
    const row = await page.evaluate(() => { const r = document.getElementById('bharti').shadowRoot.querySelector('.booths'); return r ? { sw: r.scrollWidth, cw: r.clientWidth, sl: r.scrollLeft, ox: getComputedStyle(r).overflowX } : null; });
    check(w + ' px: ...in a row that swipes, starting at the first card', !!row && row.sw > row.cw && row.sl === 0 && /auto|scroll/.test(row.ox), JSON.stringify(row));
    const acts = await page.locator('#bharti .msg.bh').last().locator('.acts .go').allTextContents();
    check(w + ' px: ...and the answer\'s buttons: apply, the 3D floor, our team', acts.join('|').includes('Apply for a booth') && acts.some(a => /3D floor/.test(a)) && acts.some(a => /Talk to our team/.test(a)), JSON.stringify(acts));
    o = await overflow(page);
    check(w + ' px: nothing past the edge with the cards in', !o.page && !o.wide.length, JSON.stringify(o));
    if (w === 390) await shot(page, 'bharti-3-booths');

    // As a person does: swipe the row to the third card, then tap it.
    await page.evaluate(() => { const r = document.getElementById('bharti').shadowRoot; const c = r.querySelectorAll('.bc')[2]; c.scrollIntoView({ block: 'nearest', inline: 'start' }); });
    await page.waitForTimeout(500);
    await cards.nth(2).locator('button.pic').click();
    const viewer = page.locator('#bharti .viewer');
    await viewer.waitFor({ state: 'visible' });
    await page.waitForTimeout(500);
    const v = await page.evaluate(() => { const r = document.getElementById('bharti').shadowRoot.querySelector('.viewer'); const img = r.querySelector('img'); return { h: r.querySelector('h3')?.textContent, img: img && img.complete && img.naturalWidth > 0, src: img?.getAttribute('src'), apply: [...r.querySelectorAll('a.go')].map(a => a.textContent) }; });
    check(w + ' px: a card opens its 3D view, with Apply for that booth and the whole floor', /Booth|Pod|Pavilion/.test(v.h || '') && v.img && /-3d\.webp(\?v=\w+)?$|-3d-600\.webp(\?v=\w+)?$/.test(v.src || '') && v.apply.some(a => a === 'Apply for the ' + v.h) && v.apply.some(a => /whole floor/.test(a)), JSON.stringify(v));
    if (w === 390) await shot(page, 'bharti-4-3d');
    await page.locator('#bharti [data-vtab="plan"]').click();
    await page.waitForTimeout(400);
    const plan = await page.evaluate(() => { const img = document.getElementById('bharti').shadowRoot.querySelector('.viewer img'); return { src: img?.getAttribute('src'), ok: img && img.complete && img.naturalWidth > 0 }; });
    check(w + ' px: ...its Plan tab shows the plan', /-2d\.svg$/.test(plan.src || '') && plan.ok, JSON.stringify(plan));
    if (w === 390) await shot(page, 'bharti-5-plan');
    await page.locator('#bharti [data-vclose]').first().click();
    check(w + ' px: ...Back returns to the chat', await viewer.isHidden(), '');

    const mailme = page.locator('#bharti .msg.bh').last().locator('.mailme');
    const mb = await mailme.boundingBox().catch(() => null);
    check(w + ' px: "Email me this chat" sits under her newest answer, big enough to tap', !!mb && mb.height >= 36 && mb.x + mb.width <= w, JSON.stringify(mb));
    await mailme.click();
    const form = page.locator('#bharti form[data-form="lead"]');
    check(w + ' px: ...it opens the details form, filed under the chat\'s topic (a booth)', await form.locator('select[name="interest"]').inputValue().catch(() => '') === 'booth', '');
    await form.waitFor({ state: 'visible' });
    await form.locator('button[type="submit"]').click();
    const err = await form.locator('.err').innerText().catch(() => '');
    check(w + ' px: Talk to our team: the form, and sending it empty says what is missing', /name/i.test(err), err);
    await form.locator('input[name="name"]').fill('Rohan Shah ' + w);
    await form.locator('input[name="email"]').fill('rohan' + w + '@acme.in');
    await form.locator('input[name="phone"]').fill('98200 12345');
    await form.locator('input[name="company"]').fill('Acme AI');
    if (w === 390) await shot(page, 'bharti-6-form');
    await form.locator('button[type="submit"]').click();
    await page.locator('#bharti .note', { hasText: 'BHAI-INQ-' }).waitFor({ timeout: 10000 }).catch(() => {});
    const done = await page.locator('#bharti .note', { hasText: 'BHAI-INQ-' }).last().innerText().catch(() => '');
    const inq = (await (await page.request.get(BASE + '/__inquiries')).json()).filter(x => x.email === 'rohan' + w + '@acme.in').pop();
    check(w + ' px: ...filled in: told the chat is emailed from bharti@, thanked with the reference, and an enquiry is filed with the chat in it', /Thank you, Rohan\. Bharti has emailed this chat to rohan\d+@acme\.in from bharti@bharataiinnovation\.com.*BHAI-INQ-\d{5}/.test(done)
      && await page.locator('#bharti .mailme').count() === 0 && inq && inq.inquiry_type === 'exhibition' && /Bharti chat/.test(inq.subject) && /From the Bharti chat BH-/.test(inq.message), done + ' ' + JSON.stringify(inq || {}).slice(0, 200));
    if (w === 390) await shot(page, 'bharti-7-filed');
    // "email me" again (15 Dec 2026): the form opens with what they gave before, to check or correct.
    await page.locator('#bharti #bharti-q').fill('email me');
    await page.locator('#bharti form.ask button').click();
    const again = page.locator('#bharti .msg.bh').last().locator('[data-lead]', { hasText: 'Email me this chat' });
    await again.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
    check(w + ' px: typing "email me" offers Email me this chat', await again.isVisible().catch(() => false), '');
    await again.click().catch(() => {});
    const form2 = page.locator('#bharti form[data-form="lead"]').last();
    const pre = { email: await form2.locator('input[name="email"]').inputValue().catch(() => ''), phone: await form2.locator('input[name="phone"]').inputValue().catch(() => '') };
    check(w + ' px: ...and its form has their email and mobile from before, ready to correct', pre.email === 'rohan' + w + '@acme.in' && pre.phone === '98200 12345', JSON.stringify(pre));
    // Buy a pass in the chat (16 Dec 2026): the chat's own form, the checkout's prices, then /api/delhi/pay.
    await page.locator('#bharti #bharti-q').fill('How much is the VIP pass?');
    await page.locator('#bharti form.ask button').click();
    const buy = page.locator('#bharti .msg.bh').last().locator('[data-buy]');
    await buy.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
    check(w + ' px: a pass question offers Buy a pass here', await buy.isVisible().catch(() => false), '');
    await buy.click().catch(() => {});
    const bf = page.locator('#bharti form[data-form="buy"]').last();
    await bf.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
    const b1 = { pass: await bf.locator('select[name="pass"]').inputValue().catch(() => ''), btn: await bf.locator('button[type="submit"]').innerText().catch(() => ''), email: await bf.locator('input[name="email"]').inputValue().catch(() => '') };
    check(w + ' px: ...its form opens on the VIP Pass, the full price with GST on the button, their details from before', b1.pass === 'vip' && /Pay ₹23,598\.82 securely/.test(b1.btn) && b1.email === 'rohan' + w + '@acme.in', JSON.stringify(b1));
    await bf.locator('select[name="pass"]').selectOption('academic');
    const bf2 = page.locator('#bharti form[data-form="buy"]').last();
    const b2 = { btn: await bf2.locator('button[type="submit"]').innerText().catch(() => ''), job: await bf2.locator('input[name="job"]').count(), email: await bf2.locator('input[name="email"]').inputValue().catch(() => '') };
    check(w + ' px: ...choosing the Academic Pass changes the price and drops Designation, keeping what was typed', /Pay ₹1,178\.82 securely/.test(b2.btn) && b2.job === 0 && b2.email === 'rohan' + w + '@acme.in', JSON.stringify(b2));
    const box = await bf2.locator('button[type="submit"]').boundingBox().catch(() => null);
    check(w + ' px: ...the pay button fits the phone and is big enough to tap', !!box && box.height >= 40 && box.x >= 0 && box.x + box.width <= w, JSON.stringify(box));
    await bf2.locator('button[type="submit"]').click();
    const be = await page.locator('#bharti form[data-form="buy"]').last().locator('.err').innerText().catch(() => '');
    check(w + ' px: ...sent without a city, it says what is missing', /college|city|industry/i.test(be), be);
    if (w === 390) await shot(page, 'bharti-8-buy');

    const wa = await page.locator('#bharti .wa-top').getAttribute('href');
    const waText = decodeURIComponent((wa || '').split('?text=')[1] || '');
    check(w + ' px: Continue on WhatsApp opens our number with the chat code typed in', /^https:\/\/wa\.me\/919137369984\?text=/.test(wa || '') && /My chat code is BH-[A-HJ-NP-Z2-9]{6}\./.test(waText), wa);

    await page.keyboard.press('Escape');
    const closed = await panel.isHidden();
    const focus = await page.evaluate(() => document.getElementById('bharti').shadowRoot.activeElement?.className || '');
    check(w + ' px: Escape closes it and the focus goes back to the bubble', closed && /launch/.test(focus), focus);
    await page.reload({ waitUntil: 'load' });
    await page.locator('#bharti .launch').waitFor({ state: 'visible', timeout: 15000 });
    await page.locator('#bharti .launch').click();
    const kept = await page.locator('#bharti .bc').count();
    check(w + ' px: after a reload the chat is still there', kept === 8, kept);

    // ---------- a person from the team, in the chat ----------
    const pic = await page.evaluate(() => { const r = document.getElementById('bharti').shadowRoot; const ok = (i) => !!i && i.complete && i.naturalWidth > 0; return { intro: ok(r.querySelector('.intro img')), badge: ok(r.querySelector('header .badge img')) }; });
    check(w + ' px: her picture at the top of the chat and in the header', pic.intro && pic.badge, JSON.stringify(pic));
    await page.locator('#bharti #bharti-q').fill('Can I talk to a person please?');
    await page.locator('#bharti form.ask button').click();
    const liveBtn = page.locator('#bharti [data-live]').last();
    await liveBtn.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
    check(w + ' px: asking for a person offers Chat with a person', await liveBtn.isVisible(), '');
    await liveBtn.click();
    await page.locator('#bharti .livebar:not([hidden])').waitFor({ timeout: 8000 }).catch(() => {});
    const bar1 = await page.locator('#bharti .livebar').innerText().catch(() => '');
    check(w + ' px: ...tapped: waiting for the team, Ask Bharti instead, and told nobody is at the desk yet', /Waiting for someone from our team/.test(bar1) && /Ask Bharti instead/.test(bar1)
      && (await page.locator('#bharti .msg.bh', { hasText: 'Nobody from the team is at the desk' }).count()) === 1, bar1);
    o = await overflow(page);
    check(w + ' px: ...nothing past the edge', !o.page && !o.wide.length, JSON.stringify(o));
    const chat = await page.evaluate(() => window.Bharti._t.store().chat);
    const ADMIN = { 'Authorization': 'Bearer bh-admin', 'X-Admin-Actor': 'Asha Rao', 'Content-Type': 'application/json' };
    let rr = await page.request.post(BASE + '/api/admin/bharti/chat/' + chat + '/reply', { headers: ADMIN, data: { text: 'Hello, Asha here. How can I help?' } });
    const tm = page.locator('#bharti .msg.tm').last();
    await tm.waitFor({ state: 'visible', timeout: 12000 }).catch(() => {});
    const tmText = await tm.innerText().catch(() => '');
    const bar2 = await page.locator('#bharti .livebar').innerText().catch(() => '');
    const sub = await page.locator('#bharti header p').innerText().catch(() => '');
    check(w + ' px: a team member\'s reply appears in the chat under their first name, and the chat says who is here', rr.status() === 201 && /Asha, Bharat AI Innovation team/.test(tmText) && /How can I help/.test(tmText)
      && /Asha from our team is in this chat/.test(bar2) && /Asha/.test(sub), JSON.stringify({ s: rr.status(), tmText, bar2, sub }));
    o = await overflow(page);
    check(w + ' px: ...nothing past the edge', !o.page && !o.wide.length, JSON.stringify(o));
    if (w === 390) await shot(page, 'bharti-8-team');
    const bhBefore = await page.locator('#bharti .msg.bh').count();
    await page.locator('#bharti #bharti-q').fill('A corner booth, please call me');
    await page.locator('#bharti form.ask button').click();
    await page.locator('#bharti .sent').last().waitFor({ timeout: 8000 }).catch(() => {});
    const sent = await page.locator('#bharti .sent').last().innerText().catch(() => '');
    check(w + ' px: ...the visitor\'s message goes to them ("Sent to Asha"), and Bharti stays quiet', /Sent to Asha/.test(sent) && (await page.locator('#bharti .msg.bh').count()) === bhBefore, sent);
    await page.locator('#bharti .livebar [data-back]').click();
    await page.waitForTimeout(300);
    check(w + ' px: Ask Bharti instead: the bar goes and Bharti answers again', await page.locator('#bharti .livebar').isHidden() && (await page.locator('#bharti .note', { hasText: 'Bharti is answering again' }).count()) === 1, '');
    await page.keyboard.press('Escape');
    rr = await page.request.post(BASE + '/api/admin/bharti/chat/' + chat + '/reply', { headers: ADMIN, data: { text: 'Asha again: we have a corner booth for you.' } });
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    const count = page.locator('#bharti .launch .count');
    await page.locator('#bharti .launch .count:not([hidden])').waitFor({ timeout: 15000 }).catch(() => {});
    check(w + ' px: a reply while the chat is closed shows as a count on the bubble', (await count.isVisible()) && (await count.innerText()) === '1', await count.innerText().catch(() => ''));
    if (w === 390) await shot(page, 'bharti-9-count');
    await page.locator('#bharti .launch').click();
    check(w + ' px: ...opened: the count goes and the reply is in the chat', await count.isHidden() && /corner booth for you/.test(await page.locator('#bharti .msg.tm').last().innerText()), '');
    check(w + ' px: no script errors', !errors.length, errors.join(' | '));

    // ---------- the pages that do not load main.js ----------
    await page.keyboard.press('Escape'); // closed, so the next page shows the bubble, not the open chat
    for (const p of ['/delhi-register', '/delhi-exhibit', '/delhi-visa']) {
      const pg = await ctx.newPage();
      const errs = [];
      pg.on('pageerror', e => errs.push(e.message));
      await pg.goto(BASE + p, { waitUntil: 'load' });
      const l = pg.locator('#bharti .launch');
      await l.waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
      const box = await l.boundingBox();
      const ov = await overflow(pg);
      check(w + ' px: ' + p + ' shows Bharti too, inside the screen, no script errors', !!box && box.x >= 0 && box.x + box.width <= w + 1 && !ov.page && !errs.length, JSON.stringify({ box, ov, errs }));
      if (w === 390 && p === '/delhi-register') await shot(pg, 'bharti-10-register');
      await pg.close();
    }
    await ctx.close();
  }
  // ---------- "Show my pass" and the post picture (16 Dec 2026) ----------
  for (const w of [390, 320]) {
    const ctx = await browser.newContext(PHONE(w));
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(BASE + '/__signin?id=23');
    await page.goto(BASE + '/exhibition', { waitUntil: 'load' });
    await page.locator('#bharti .launch').click();
    await page.locator('#bharti #bharti-q').fill('show my pass');
    await page.keyboard.press('Enter');
    const pic = page.locator('#bharti .card.pass img');
    await pic.waitFor({ state: 'visible', timeout: 20000 }).catch(() => {});
    const pb = await pic.boundingBox().catch(() => null);
    const nat = await pic.evaluate(i => [i.naturalWidth, i.naturalHeight]).catch(() => [0, 0]);
    const saveA = page.locator('#bharti .card.pass a[download]');
    check(w + ' px: signed in, "show my pass": the pass is drawn in the chat, inside the screen, with Save my pass and Make my post picture',
      !!pb && pb.x >= 0 && pb.x + pb.width <= w + 1 && nat[0] > 300 && (await saveA.count()) === 1 && /\.png$/.test(await saveA.getAttribute('download') || '')
      && (await page.locator('#bharti .card.pass a', { hasText: 'Make my post picture' }).count()) === 1, JSON.stringify({ pb, nat }));
    if (w === 390) await shot(page, 'bharti-11-mypass');
    const href = await page.locator('#bharti .card.pass a', { hasText: 'Make my post picture' }).getAttribute('href');
    check(w + ' px: ...no script errors', !errors.length, errors.join(' | '));

    // The pass page's post picture: no photo on the pass, so they choose one (never uploaded).
    const pg = await ctx.newPage();
    const errs = [], ups = [];
    pg.on('pageerror', e => errs.push(e.message));
    pg.on('request', r => { if (r.method() === 'POST') ups.push(r.url()); });
    await pg.goto(BASE + href, { waitUntil: 'load' });
    await pg.locator('#gp-img').waitFor({ state: 'visible', timeout: 20000 }).catch(() => {});
    check(w + ' px: the pass page: the pass, then the post picture asking for a photo, and the words to post', await pg.locator('#gp-img').isVisible()
      && /Choose a photo of yourself/.test(await pg.locator('#pp-wait').innerText()) && /Delhi/.test(await pg.locator('#pp-cap').inputValue()) && /#BharatAIInnovation/.test(await pg.locator('#pp-cap').inputValue()), await pg.locator('#pp-wait').innerText().catch(() => ''));
    await pg.locator('#pp-photo').setInputFiles(path.join(__dirname, '..', '..', 'public', 'images', 'bharti', 'bharti-1024.webp'));
    const pp = pg.locator('#pp-img');
    await pp.waitFor({ state: 'visible', timeout: 20000 }).catch(() => {});
    let pn = await pp.evaluate(i => [i.naturalWidth, i.naturalHeight]).catch(() => [0, 0]);
    const ov = await overflow(pg);
    check(w + ' px: ...a photo chosen: the square picture (1080 x 1080), Save the picture, nothing uploaded, nothing wider than the screen',
      pn[0] === 1080 && pn[1] === 1080 && await pg.locator('#pp-save').isVisible() && !ups.length && !ov.page && /Use another photo/.test(await pg.locator('#pp-photo-t').innerText()), JSON.stringify({ pn, ups, ov }));
    if (w === 390) { await pg.locator('#post').scrollIntoViewIfNeeded(); await shot(pg, 'bharti-12-post'); }
    await pg.locator('[data-size="story"]').click();
    await pg.waitForFunction(() => { const i = document.getElementById('pp-img'); return i && !i.hidden && i.naturalHeight === 1920; }, null, { timeout: 20000 }).catch(() => {});
    pn = await pp.evaluate(i => [i.naturalWidth, i.naturalHeight]).catch(() => [0, 0]);
    const tap = await pg.locator('[data-size="story"]').boundingBox();
    check(w + ' px: ...Status, tall: 1080 x 1920; the size buttons are at least 44 px high', pn[0] === 1080 && pn[1] === 1920 && tap && tap.height >= 44, JSON.stringify({ pn, tap }));
    check(w + ' px: ...no script errors on the pass page', !errs.length, errs.join(' | '));
    await pg.close();

    // Signed out: Email me my pass, with the email typed.
    const c2 = await browser.newContext(PHONE(w));
    const p2 = await c2.newPage();
    await p2.goto(BASE + '/exhibition', { waitUntil: 'load' });
    await p2.locator('#bharti .launch').click();
    await p2.locator('#bharti #bharti-q').fill('please send my pass');
    await p2.keyboard.press('Enter');
    const btn = p2.locator('#bharti button[data-mypass]').last();
    await btn.waitFor({ timeout: 15000 }).catch(() => {});
    await btn.click();
    await p2.locator('#bharti form[data-form="mypass"] input[name="email"]').fill('asha@example.com');
    await p2.locator('#bharti form[data-form="mypass"] button[type="submit"]').click();
    const done = p2.locator('#bharti .note', { hasText: 'If a Delhi 2027 pass is registered to asha@example.com' });
    await done.waitFor({ timeout: 15000 }).catch(() => {});
    check(w + ' px: signed out: Email me my pass opens the email form, and sending says where it went (the same words for anyone)', await done.isVisible(), '');
    await c2.close();
    await ctx.close();
  }
  await browser.close();
  console.log(fails ? `\n${fails} failed` : '\nall passed');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
