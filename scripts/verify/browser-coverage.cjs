// Admin -> Conference -> Coverage (8 Dec 2026) in a real browser (Edge), on the real built
// worker and real SQLite (conference-harness.mjs). On a laptop: the tab with its count; the
// three groups with how many of each are covered; a missing ministry opened, with the
// session that would cover it; "Add as a draft" opening the session form filled in and
// ticked as a draft, with the team note naming who to invite; saved, the ministry turns
// amber (planned), the suggestion leaves the list and the database has the draft and its
// note; a chip that is covered shows the session that counts; the download. On a phone:
// the tab fits the screen. No page errors. Needs conference-harness.mjs (HARNESS_PORT,
// default 8895). Run by run-all.mjs.
const fs = require('fs');
const pw = require('./playwright.cjs');
const BASE = 'http://localhost:' + (process.env.HARNESS_PORT || 8895);
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
let fails = 0, passes = 0;
const check = (n, ok, d) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  <- ' + String(typeof d === 'string' ? d : JSON.stringify(d)).slice(0, 300))); if (ok) passes++; else fails++; };
const until = async (fn, ms = 8000) => { const t = Date.now() + ms; while (Date.now() < t) { try { if (await fn()) return true; } catch {} await sleep(150); } return false; };
const dbq = async (q) => (await fetch(BASE + '/__db?q=' + encodeURIComponent(q))).json();
const adminInit = () => { if (window.top !== window) return; sessionStorage.setItem('tc_admin_token', 'h-admin'); localStorage.setItem('tc_admin', '1'); localStorage.setItem('tc_admin_operator', 'Harness'); };

(async () => {
  let up = false;
  for (let i = 0; i < 60 && !up; i++) { try { up = (await fetch(BASE + '/api/events/1/sessions')).ok; } catch {} if (!up) await sleep(1000); }
  if (!up) { console.log('FAIL the harness never came up'); process.exit(1); }
  const browser = await pw.chromium.launch({ channel: 'msedge', headless: true });
  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block', acceptDownloads: true });
    await ctx.route(u => !u.hostname.startsWith('localhost'), r => r.abort());
    await ctx.addInitScript(adminInit);
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => { if (!/sandboxed/.test(String(e))) errors.push(String(e)); });
    page.on('dialog', d => d.accept());
    await page.goto(BASE + '/admin#sessions', { waitUntil: 'domcontentloaded' });
    check('Conference opens', await until(() => page.locator('[data-cm="stat-attention"]').isVisible(), 20000));
    const tab = page.locator('[data-cm="tab"][data-k="coverage"]');
    check('a Coverage tab, with the number still missing', await tab.isVisible() && /Coverage\s*\d+/.test(await tab.innerText()), await tab.innerText().catch(() => ''));
    await tab.click();
    check('three counts: business functions, industries, ministries and departments', await until(async () => {
      const t = await page.locator('.cv-sum').innerText();
      return /of 14\s*business functions covered/i.test(t) && /of 23\s*industries covered/i.test(t) && /of 50\s*ministries and departments covered/i.test(t);
    }), await page.locator('.cv-sum').innerText().catch(() => ''));
    check('it says how a session counts, and to name a ministry only in the team note until it confirms', /A ministry counts when someone who works there is on a session/.test(await page.locator('#cm-body').innerText()) && /never in a title/.test(await page.locator('#cm-body').innerText()));
    check('a chip for every item: 14 + 23 + 50', (await page.locator('.cv-chip').count()) === 87, await page.locator('.cv-chip').count());

    // A missing ministry, opened.
    const chip = page.locator('.cv-group', { hasText: 'Ministries and departments' }).locator('.cv-chip.is-gap', { hasText: 'Railways' });
    check('Railways is missing (red)', (await chip.count()) === 1);
    await chip.click();
    const det = page.locator('.cv-detail');
    check('opened: nothing covers it yet, and a session that would', await until(async () => /Nothing on the programme covers this yet/.test(await det.innerText()) && /Moving India/.test(await det.innerText())), await det.innerText().catch(() => ''));
    const title = 'Moving India: AI for Rail, Road, Air and Ports';
    await det.locator('.cv-sug', { hasText: 'Moving India' }).locator('[data-cm="cov-add"]').click();
    check('"Add as a draft" opens the session form filled in', await until(async () => (await page.locator('#cm-s-title').inputValue()) === title));
    check('as a panel, ticked as a draft, with the description and the track', (await page.locator('#cm-s-type').inputValue()) === 'panel' && await page.locator('#cm-s-draft').isChecked() &&
      /Safer roads/.test(await page.locator('#cm-s-desc').inputValue()) && (await page.locator('#cm-s-track').inputValue()) === 'Logistics and transport');
    const note = await page.locator('#cm-s-note').inputValue();
    check('the team note says what it covers and who to invite, in full', /^Covers: .*Ministry of Railways/.test(note) && /Speakers to invite from: .*Ministry of Civil Aviation/.test(note), note);
    check('the title names no ministry', !/ministry/i.test(await page.locator('#cm-s-title').inputValue()));
    await page.locator('#cm-s-start').fill('16:00'); await page.locator('#cm-s-end').fill('16:45');
    await page.locator('#cm-s-save').click();
    check('saved: the form closes, back on Coverage', await until(async () => !(await page.evaluate(() => { const d = document.getElementById('cm-drawer'); return !!(d && d.classList.contains('is-open')); })) && await page.locator('.cv-sum').isVisible()));
    const rail = page.locator('.cv-group', { hasText: 'Ministries and departments' }).locator('.cv-chip', { hasText: 'Railways' });
    check('Railways is now planned (amber)', await until(async () => /is-plan/.test(await rail.getAttribute('class'))), await rail.getAttribute('class').catch(() => ''));
    check('the session left the suggestions', (await page.locator('.cv-sug', { hasText: 'Moving India' }).count()) === 0);
    const row = await dbq(`SELECT s.title, a.status, a.note FROM sessions s JOIN session_admin a ON a.session_id = s.id WHERE s.title = '${title.replace(/'/g, "''")}'`);
    check('the database has it as a draft with the note', row.length === 1 && row[0].status === 'draft' && /Ministry of Railways/.test(row[0].note), row);
    // Railways stays open after the save (the screen keeps what was open).
    if (!/is-open/.test(await rail.getAttribute('class'))) await rail.click();
    check('Railways open: the draft counts, from the team note', await until(async () => /Moving India/.test(await page.locator('.cv-detail').innerText()) && /\(draft\)/.test(await page.locator('.cv-detail').innerText()) && /counted from the team note/.test(await page.locator('.cv-detail').innerText())));

    // A covered chip shows the session that counts, and opens it.
    const green = page.locator('.cv-chip.is-ok').first();
    if (await green.count()) {
      await green.click();
      check('a green chip shows the published session that counts', await until(async () => /counted from/.test(await page.locator('.cv-detail').innerText()) && !/Nothing on the programme/.test(await page.locator('.cv-detail').innerText())));
      await page.locator('.cv-detail [data-cm="edit-session"]').first().click();
      check('and its title opens that session', await until(() => page.locator('#cm-s-title').isVisible()));
      await page.locator('[data-cm="close"]').first().click();
    } else check('the harness programme covers something', false, 'no green chip');

    // The download.
    const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('[data-cm="cov-csv"]').click()]);
    const csv = fs.readFileSync(await dl.path(), 'utf8');
    check('"Download the coverage" gives a sheet with a row for each of the 87', /^﻿?Group,Name,Status,Sessions that count,How it counts/.test(csv) && csv.trim().split(/\r\n/).length === 88 && /Railways,Planned,"?Moving India/.test(csv), csv.slice(0, 200));

    // On a phone.
    const ph = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
    await ph.route(u => !u.hostname.startsWith('localhost'), r => r.abort());
    await ph.addInitScript(adminInit);
    const p2 = await ph.newPage();
    p2.on('pageerror', e => { if (!/sandboxed/.test(String(e))) errors.push(String(e)); });
    await p2.goto(BASE + '/admin#sessions', { waitUntil: 'domcontentloaded' });
    await until(() => p2.locator('[data-cm="tab"][data-k="coverage"]').isVisible(), 20000);
    await p2.locator('[data-cm="tab"][data-k="coverage"]').click();
    await until(() => p2.locator('.cv-sum').isVisible());
    const over = await p2.evaluate(() => { const g = document.querySelector('.cv-group'); const r = g.getBoundingClientRect(); return { right: Math.round(r.right), w: window.innerWidth }; });
    check('on a phone the groups fit the screen', over.right <= over.w, over);
    const pageW = await p2.evaluate(() => ({ page: document.documentElement.scrollWidth, tabs: Math.round(document.querySelector('.cm-tabs').getBoundingClientRect().right), w: window.innerWidth }));
    check('on a phone the Conference page, tabs and all, is no wider than the screen', pageW.page <= pageW.w && pageW.tabs <= pageW.w, pageW);
    await p2.locator('.cv-chip.is-gap').first().click();
    const btn = p2.locator('.cv-detail [data-cm="cov-add"]').first();
    const bb = await btn.boundingBox();
    check('a suggestion\'s button is a finger\'s size and on screen', bb && bb.height >= 30 && bb.x + bb.width <= 390, bb);
    await ph.close();
    check('no page errors', errors.length === 0, errors);
  } finally { await browser.close(); }
  console.log(`\n${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.log('FAIL ' + (e && e.stack || e)); process.exit(1); });
