// Phone check for Email attendees on the exhibitor dashboard (8 Dec 2026, routes/exhibitor-mail.ts,
// public/static/exhibitor-mail.js), and the organisers' Admin -> Exhibitor emails on a laptop.
// The bank's booth contact signs in on a phone, opens Email attendees from the folded menu,
// sees what is left of its limit, sees "Suggested for you" first with why under each name (the
// booth visitor on top), says who it wants to reach (kinds of people, seniority, a sector, a job
// title word) and sees the suggestions follow, switches to "Search everyone", picks Startups, chooses two people, writes the email, sees
// the From line with her name, picks "Another address" for replies and confirms it with the
// code we email (Enter asks for the code, never sends), sees the preview, sends it for
// review and finds it under Your emails, beside an earlier email with how many people opened
// it and clicked its button (totals only); nothing wider than the
// screen, no address anywhere on the page. Then the organiser opens Exhibitor emails, sees
// what is read before an email goes (first only, every email, none), reads it
// and approves it. No page errors. SHOTS=<folder> saves screenshots to look at.
// Needs exhibitor-mail-harness.mjs (HARNESS_PORT, default 8852). Started by run-all.mjs.
const crypto = require('crypto');
const path = require('path');
const pw = require('./playwright.cjs');
const BASE = 'http://localhost:' + (process.env.HARNESS_PORT || 8852);
const SHOTS = process.env.SHOTS || '';
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
let fails = 0;
const check = (n, ok, d) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  <- ' + String(typeof d === 'string' ? d : JSON.stringify(d)).slice(0, 300))); if (!ok) fails++; };
const until = async (fn, ms = 8000) => { const t = Date.now() + ms; while (Date.now() < t) { try { if (await fn()) return true; } catch {} await sleep(200); } return false; };
const hmac = (m) => crypto.createHmac('sha256', 'h-mp').update(m).digest('hex');
const signInLink = (id) => { const exp = Math.floor(Date.now() / 1000) + 3600; const fp = hmac('mplink-pw:').slice(0, 16); return `/marketplace/signin?t=${id}.${exp}.${fp}.${hmac(`mplink:${id}.${exp}.${fp}`)}&go=team`; };
const shot = async (pg, name, full) => { if (SHOTS) await pg.screenshot({ path: path.join(SHOTS, name + '.png'), fullPage: !!full }); };

(async () => {
  let up = false;
  for (let i = 0; i < 60 && !up; i++) { try { up = (await fetch(BASE + '/api/payments/config')).ok; } catch {} if (!up) await sleep(1000); }
  if (!up) { console.log('FAIL the harness never came up'); process.exit(1); }
  const browser = await pw.chromium.launch({ channel: 'msedge', headless: true });
  try {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36' });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(String(e)));
    page.on('dialog', d => d.accept());
    const noSideScroll = async (where) => {
      const w = await page.evaluate(() => document.documentElement.scrollWidth);
      check('nothing wider than the screen on ' + where, w <= 391, 'scrollWidth ' + w);
    };

    await page.goto(BASE + signInLink(1));
    check('the menu has Email attendees for an exhibitor', await until(async () => !(await page.locator('#dash-nav-mail').getAttribute('class')).includes('hidden')), '');
    // The first tap can land before the page's script is ready: tap again until the menu is open.
    const navInView = () => page.evaluate(() => { const r = document.getElementById('dash-nav-mail').getBoundingClientRect(); return r.width > 0 && r.left >= 0 && r.right <= innerWidth; });
    for (let i = 0; i < 4 && !(await navInView()); i++) { await page.locator('#dash-sidebar-toggle').click(); await sleep(600); }
    await page.locator('#dash-nav-mail').click();
    const root = page.locator('#xm-root');
    check('it opens: the limit left, how it works, 20 a day', await until(async () => /44 more people/.test(await root.innerText())) && /with your name/.test(await root.innerText()) && /20 emails a day/.test(await root.innerText()) && /never see their email address/.test(await root.innerText()), await root.innerText().catch(() => ''));
    check('people are listed', await until(async () => (await page.locator('.xm-person').count()) > 5));
    const whys = () => page.evaluate(() => [...document.querySelectorAll('.xm-person')].map(r => (r.querySelector('.xm-why') || {}).textContent || ''));
    check('Suggested for you first: why under every name, the booth visitor on top', await until(async () => { const w = await whys(); return w.length > 5 && w.every(Boolean) && /^Why: Visited your booth/.test(w[0]); }), JSON.stringify(await whys().catch(() => [])));
    check('it says how they were picked', /We picked these people for you/.test(await page.locator('#xm-basis').innerText()), await page.locator('#xm-basis').innerText().catch(() => ''));
    await noSideScroll('Email attendees');
    await shot(page, 'xm-phone-1-choose');
    await page.locator('#xm-basis').scrollIntoViewIfNeeded();
    await shot(page, 'xm-phone-1b-suggested');

    // "Who do you want to reach?" (10 Dec 2026): saved for the company, and the suggestions follow.
    check('it asks who they want to reach', /Tell us who you want to reach/.test(await page.locator('#xm-target').innerText()), await page.locator('#xm-target').innerText().catch(() => ''));
    await page.locator('#xm-target-open').click();
    const tform = page.locator('#xm-target-form');
    check('the form: kinds of people, seniority, sectors, job title words', await until(() => tform.isVisible()) && /Kinds of people/.test(await tform.innerText()) && /Seniority/.test(await tform.innerText()) && /Sectors \(up to 8\)/.test(await tform.innerText()) && await page.locator('#xm-t-words').isVisible(), await tform.innerText().catch(() => ''));
    await tform.locator('[data-xm-tw="government"]').click();
    await tform.locator('[data-xm-tl="top"]').click();
    await tform.locator('[data-xm-ts="Manufacturing"]').check();
    await page.fill('#xm-t-words', 'data');
    await noSideScroll('Who do you want to reach');
    await tform.scrollIntoViewIfNeeded();
    await shot(page, 'xm-phone-1c-reach');
    await page.locator('#xm-target-save').click();
    check('saved: the line says who they want to reach', await until(async () => /You want to reach: Government, Founders and company heads, Manufacturing, .data.\./.test(await page.locator('#xm-target').innerText())), await page.locator('#xm-target').innerText().catch(() => ''));
    check('and the suggestions follow, each saying why; the booth visitor stays on top', await until(async () => { const w = await whys(); return w.length > 5 && /^Why: Visited your booth/.test(w[0]) && w.some(x => /a sector you chose/.test(x)) && w.some(x => /as you chose/.test(x)) && w.some(x => /Job title has/.test(x)); }), JSON.stringify(await whys().catch(() => [])));
    check('it says the people they chose come next', /the people you said you want to reach/.test(await page.locator('#xm-basis').innerText()), await page.locator('#xm-basis').innerText().catch(() => ''));
    await page.locator('#xm-target').scrollIntoViewIfNeeded();
    await shot(page, 'xm-phone-1d-reach-saved');

    await page.getByRole('button', { name: 'Search everyone' }).click();
    check('Search everyone: the search and the filters', await until(() => page.locator('#xm-q').isVisible()), '');
    await page.getByRole('button', { name: 'Startups' }).click();
    const tagsOf = () => page.evaluate(() => [...document.querySelectorAll('.xm-person')].map(r => [...r.querySelectorAll('.xm-tag')].map(x => x.textContent)));
    check('Startups: every row a startup', await until(async () => { const t = await tagsOf(); return t.length > 3 && t.every(x => x.some(s => /^Startup/.test(s))); }), await tagsOf().catch(() => ''));
    // (The Leads tab shows a scanned visitor's address, as before: they handed over their badge.)
    const html = await root.innerHTML();
    check('no attendee address anywhere in Email attendees', !/person\d+@example\.test/.test(html), html.match(/person\d+@example\.test/));
    await page.locator('.xm-person').nth(0).click();
    await page.locator('.xm-person').nth(1).click();
    check('two chosen, shown in the bar', /2 people chosen/.test(await page.locator('#xm-count').innerText()), await page.locator('#xm-count').innerText());
    await shot(page, 'xm-phone-2-chosen');
    await page.locator('#xm-to-write').click();
    await until(() => page.locator('#xm-subject').isVisible());
    await page.fill('#xm-subject', 'Banking made for AI startups');
    await page.fill('#xm-body', 'IDFC FIRST Bank runs a programme for AI startups: an account opened in a day, and credit that grows with you.\n\nTell us what you are building and we will set up a call.');
    await page.fill('#xm-link_url', 'https://www.idfcfirstbank.com/startups');
    await page.fill('#xm-link_label', 'See the offer');
    await page.fill('#xm-sign_name', 'Priya Menon');
    await page.fill('#xm-sign_title', 'Head, Startup Banking');
    check('From: her name, the bank, our address', /^Priya Menon from IDFC FIRST Bank via Bharat AI Innovation$/.test(await page.locator('#xm-from').innerText()) && /@bharataiinnovation\.com/.test(await page.locator('#xm-form .xm-note').last().innerText()), await page.locator('#xm-from').innerText());
    check('replies go to her own address unless she picks another', (await page.locator('#xm-reply_to').inputValue()) === 'priya.menon@idfc.test' && await page.locator('#xm-reply-new').isHidden(), await page.locator('#xm-reply_to').inputValue());
    await noSideScroll('the email form');
    await shot(page, 'xm-phone-3-write', true);
    await page.selectOption('#xm-reply_to', '__new');
    check('"Another address" opens the code box', await until(() => page.locator('#xm-reply-email').isVisible()));
    await page.fill('#xm-reply-email', 'startups@idfc.test');
    await page.press('#xm-reply-email', 'Enter');
    check('Enter asks for a code (it does not send the email)', await until(() => page.locator('#xm-reply-code').isVisible()) && !/Waiting for our team/.test(await root.innerText()), await root.innerText().catch(() => ''));
    const mails = await (await fetch(BASE + '/__sent')).json();
    const code = ((mails.filter(m => (m.Recipients?.To || [])[0] === 'startups@idfc.test').pop()?.Content?.Subject || '').match(/(\d{6})$/) || [])[1] || '';
    check('the code went to that address', /^\d{6}$/.test(code), mails.map(m => m.Content?.Subject));
    await noSideScroll('the reply address box');
    await shot(page, 'xm-phone-3b-code', true);
    await page.fill('#xm-reply-code', code);
    await page.locator('#xm-reply-ok').click();
    check('confirmed: chosen, the box closes, what she typed is kept', await until(async () => (await page.locator('#xm-reply_to').inputValue()) === 'startups@idfc.test') && await page.locator('#xm-reply-new').isHidden() && (await page.inputValue('#xm-subject')) === 'Banking made for AI startups' && (await page.inputValue('#xm-sign_name')) === 'Priya Menon', await page.locator('#xm-reply_to').inputValue().catch(() => ''));
    await page.locator('#xm-preview-btn').click();
    const frame = page.frameLocator('#xm-preview iframe');
    check('the preview shows the email with a greeting and the button', await until(async () => /Dear /.test(await frame.locator('body').innerText()) && /See the offer/.test(await frame.locator('body').innerText())), '');
    check('and who it is from and where replies go', /Priya Menon from IDFC FIRST Bank via Bharat AI Innovation/.test(await page.locator('.xm-preview-head').innerText()) && /Replies to: startups@idfc\.test/.test(await page.locator('.xm-preview-head').innerText()), await page.locator('.xm-preview-head').innerText().catch(() => ''));
    await shot(page, 'xm-phone-4-preview', true);
    await page.locator('#xm-send-btn').click();
    check('sent for review, shown under Your emails', await until(async () => /Waiting for our team/.test(await root.innerText())), await root.innerText().catch(() => ''));
    check('and the limit went down', /42 more people/.test(await root.innerText()), await root.innerText());
    check('an earlier email shows how many opened and clicked, totals only', /Opened by about 3 people\. 1 person clicked your button\./.test(await root.innerText()) && /You see totals only, never who opened or clicked/.test(await root.innerText()), await root.innerText().catch(() => ''));
    await noSideScroll('Your emails');
    await shot(page, 'xm-phone-5-sent', true);
    // The smallest phones: the steps, the filters and the list still fit.
    await page.setViewportSize({ width: 320, height: 700 });
    await page.locator('[data-xm-step="choose"]').first().click();
    await until(async () => (await page.locator('.xm-person').count()) > 3);
    const w320 = await page.evaluate(() => document.documentElement.scrollWidth);
    check('nothing wider than a 320px screen', w320 <= 321, 'scrollWidth ' + w320);
    await shot(page, 'xm-phone-6-320');
    await page.getByRole('button', { name: 'Suggested for you' }).click();
    await until(() => page.locator('#xm-target-open').isVisible());
    await page.locator('#xm-target-open').click();
    await until(() => page.locator('#xm-target-form').isVisible());
    const t320 = await page.evaluate(() => document.documentElement.scrollWidth);
    check('"Who do you want to reach?" fits a 320px screen, with what was chosen still ticked', t320 <= 321 && (await page.locator('#xm-target-form [data-xm-tw="government"]').getAttribute('aria-pressed')) === 'true' && await page.locator('#xm-target-form [data-xm-ts="Manufacturing"]').isChecked() && (await page.inputValue('#xm-t-words')) === 'data', 'scrollWidth ' + t320);
    await page.locator('#xm-target-form').scrollIntoViewIfNeeded();
    await shot(page, 'xm-phone-7-320-reach');
    check('no page errors on the phone', errors.length === 0, errors.join(' | '));
    if (SHOTS) {
      const wide = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const lp = await wide.newPage();
      await lp.goto(BASE + signInLink(1));
      await until(async () => !(await lp.locator('#dash-nav-mail').getAttribute('class')).includes('hidden'));
      await lp.locator('#dash-nav-mail').click();
      await until(async () => (await lp.locator('.xm-person').count()) > 3);
      await shot(lp, 'xm-laptop-1-choose');
      await wide.close();
    }

    // ---- the organiser ----
    const lap = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const admin = await lap.newPage();
    const aerr = [];
    admin.on('pageerror', e => aerr.push(String(e)));
    admin.on('dialog', d => d.accept());
    await admin.goto(BASE + '/admin');
    await admin.fill('#admin-name', 'Harness'); // the sign-in screen asks for a name since 10 Dec 2026
    await admin.fill('#admin-password', 'h-admin');
    await admin.locator('#login-form button[type=submit]').click();
    await until(() => admin.locator('[data-section="exhmail"]').isVisible(), 15000);
    await admin.evaluate(() => switchSection('exhmail'));
    const sec = admin.locator('#section-exhmail');
    check('Admin: the email waits, with the company, the subject and where replies go', await until(async () => /Waiting for you \(1\)/.test(await sec.innerText()) && /IDFC FIRST Bank/.test(await sec.innerText()) && /Banking made for AI startups/.test(await sec.innerText()) && /Replies to startups@idfc\.test/.test(await sec.innerText()), 15000), await sec.innerText().catch(() => ''));
    check('Admin: emails a company may send in a day, 20', (await admin.locator('#xmd-day').inputValue()) === '20');
    check('Admin: what is read before an email goes (first only, every email, none)', (await admin.locator('#xmd-review-mode').inputValue()) === 'all' && (await admin.locator('#xmd-review-mode option').count()) === 3 && /first email only/.test(await admin.locator('#xmd-review-mode').innerText()), await admin.locator('#xmd-review-mode').innerText().catch(() => ''));
    check('Admin: the earlier email with its opens and clicks', /Opened by about 3 people, 1 clicked the button/.test(await sec.innerText()), '');
    await sec.getByRole('button', { name: 'Read it and see who' }).first().click();
    check('reading it shows the email and the two people', await until(async () => (await sec.locator('.xmd-who li').count()) === 2 && /Dear /.test(await admin.frameLocator('#xmd-open iframe').locator('body').innerText())), '');
    await shot(admin, 'xm-admin-1-review', true);
    await sec.getByRole('button', { name: 'Approve and send' }).first().click();
    check('approved: it moves out of Waiting', await until(async () => /Waiting for you \(0\)/.test(await sec.innerText())), await sec.innerText().catch(() => ''));
    // The how-to email for exhibitors (10 Dec 2026): Preview shows it for a company.
    check('Admin: "Tell exhibitors how to use it" lists the bank, not sent yet', /Tell exhibitors how to use it/.test(await sec.innerText()) && /spoc@idfc\.test/.test(await sec.innerText()) && /Not yet/.test(await sec.innerText()), '');
    await sec.getByRole('button', { name: 'Preview', exact: true }).first().click();
    check('Admin: Preview shows the how-to email with its button', await until(async () => /Open Email attendees/.test(await admin.frameLocator('#xmd-guide-open iframe').locator('body').innerText().catch(() => ''))), '');
    await admin.locator('#xmd-guide-open').scrollIntoViewIfNeeded();
    await shot(admin, 'xm-admin-3-guide');
    await shot(admin, 'xm-admin-2-after', true);
    check('no page errors in Admin', aerr.length === 0, aerr.join(' | '));
  } finally { await browser.close(); }
  console.log(fails ? `\n${fails} FAILED` : '\nall passed');
  process.exit(fails ? 1 : 0);
})();
