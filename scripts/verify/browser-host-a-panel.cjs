// The proposal form on /host-a-panel (28 Dec 2026) and the ways to it, on a laptop, 390 and 320 px.
// Served by delhi-harness.mjs: the whole built worker on real SQLite, the email service played.
const { chromium } = require('./playwright.cjs');
const BASE = 'http://localhost:' + (process.env.HARNESS_PORT || 8786);
const SHOTS = process.env.SHOTS || '';
let fails = 0;
const check = (n, ok, d = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  <- ' + d)); if (!ok) fails++; };
const inquiries = async () => (await (await fetch(BASE + '/__inquiries')).json());
const newest = async () => [...await inquiries()].sort((a, b) => b.id - a.id)[0];
const open = async (browser, w, path) => {
  const ctx = await browser.newContext(w < 700 ? { viewport: { width: w, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: 'reduce' } : { viewport: { width: w, height: 900 }, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  p.errors = [];
  p.on('pageerror', (e) => p.errors.push(e.message));
  await p.goto(BASE + path, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  return p;
};
const send = (p) => p.click('#hp-submit');
const err = (p) => p.evaluate(() => { const e = document.getElementById('hp-error'); return e.hidden ? '' : e.textContent; });
const focus = (p) => p.evaluate(() => document.activeElement.id);
const fits = (p) => p.evaluate(() => {
  const small = [...document.querySelectorAll('#hp-form input:not([type=radio]):not([type=checkbox]),#hp-form select,#hp-form textarea,#hp-form button,#hp-form .hp-radio')].filter((e) => !e.closest('.hp-trap')).filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.height < 44; }).map((e) => (e.id || e.className) + ' ' + Math.round(e.getBoundingClientRect().height));
  return { over: document.documentElement.scrollWidth - innerWidth, small };
});
const ME = { 'hp-company': 'Example AI', 'hp-name': 'Asha Rao', 'hp-role': 'Chief Marketing Officer', 'hp-email': 'Asha.Rao@example.com', 'hp-mobile': '98765 43210' };
const fill = async (p, o) => { for (const [k, v] of Object.entries(o)) await p.fill('#' + k, v); };

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    for (const w of [1366, 390, 320]) {
      const p = await open(browser, w, '/host-a-panel');
      let m = await fits(p); check(`${w}: the page fits, nothing in the form is small`, m.over <= 0 && !m.small.length, JSON.stringify(m));
      check(`${w}: opens on the panel, no suggestions before a sector`, await p.isChecked('input[name="format"][value="panel"]') && !(await p.isVisible('#hp-ideas')));
      const before = (await inquiries()).length;
      await send(p); check(`${w}: an empty form asks for the theme first`, /theme/.test(await err(p)) && await focus(p) === 'hp-title', await err(p));
      await p.selectOption('#hp-sector', 'ai-in-banking');
      const ideas = await p.locator('#hp-idea-list button').count();
      check(`${w}: choosing a sector suggests its questions`, ideas >= 4, ideas);
      await p.locator('#hp-idea-list button').nth(1).click();
      const theme = await p.inputValue('#hp-title');
      check(`${w}: a press puts a suggestion in the title and clears the red`, theme.length > 10 && !(await err(p)) && await p.locator('#hp-idea-list button').nth(1).getAttribute('aria-pressed') === 'true');
      m = await fits(p); check(`${w}: still fits with the suggestions open`, m.over <= 0 && !m.small.length, JSON.stringify(m));
      await p.selectOption('#hp-sector', 'ai-in-retail');
      check(`${w}: another sector takes the old suggestion out of the title`, (await p.inputValue('#hp-title')) === '');
      await p.selectOption('#hp-sector', 'ai-in-banking'); await p.locator('#hp-idea-list button').nth(1).click();
      for (const [id, words] of [['hp-company', /company/], ['hp-name', /your name/], ['hp-role', /job title/], ['hp-email', /work email/], ['hp-mobile', /mobile/]]) {
        await send(p); check(`${w}: ${id} left empty is asked for, on its box`, words.test(await err(p)) && await focus(p) === id, await err(p) + ' / ' + await focus(p));
        if (id === 'hp-email') { await p.fill('#hp-email', 'asha@'); await send(p); check(`${w}: half an address is no address`, /work email/.test(await err(p))); }
        if (id === 'hp-mobile') { await p.fill('#hp-mobile', '12345'); await send(p); check(`${w}: five digits are no mobile`, /10 digits/.test(await err(p))); }
        await p.fill('#' + id, ME[id]);
      }
      check(`${w}: nothing was sent by all that`, (await inquiries()).length === before);
      await p.click('.hp-radio:nth-of-type(2)'); check(`${w}: the round table can be chosen`, await p.isChecked('input[name="format"][value="round-table"]'));
      await fill(p, { 'hp-about': 'What a bank must show before a model decides on a loan.', 'hp-moderator': 'Ravi Nair, CEO', 'hp-guests': 'Two banks and a regulator', 'hp-site': 'example.ai' });
      await p.selectOption('#hp-day', { index: 1 });
      if (SHOTS) await (await p.$('#hp-form')).screenshot({ path: SHOTS + '/host-' + w + '.png' });
      await send(p); await p.waitForSelector('#hp-done:not([hidden])');
      const r = await newest(); const md = JSON.parse(r.metadata);
      check(`${w}: one enquiry lands on the desk, as sponsorship, named by format and sector`, (await inquiries()).length === before + 1 && r.inquiry_type === 'sponsorship' && r.name === 'Asha Rao' && r.email === 'asha.rao@example.com' && r.organization === 'Example AI' && /^Delhi 2027 · Host a round table · /.test(r.subject), JSON.stringify(r));
      check(`${w}: the message the team reads has every answer`, [`Theme: ${theme}`, 'closed doors', 'What a bank must show', 'Moderator: Ravi Nair, CEO', 'Two banks and a regulator', 'Job title: Chief Marketing Officer', 'Website: example.ai', 'Day: '].every((x) => r.message.includes(x)), r.message);
      check(`${w}: the desk knows the package and the page`, md.interest === 'Leaders Round Table' && md.source_page === '/host-a-panel' && md.edition === 'delhi-2027' && md.sector === 'ai-in-banking', r.metadata);
      check(`${w}: thanked by name, the form gone`, /Thank you, Asha Rao/.test(await p.textContent('#hp-done')) && !(await p.isVisible('#hp-form')));
      check(`${w}: no script error`, !p.errors.length, p.errors.join(' | '));
      await p.context().close();
    }

    // From a sector page: "Host this session" brings the sector and the theme along.
    const p = await open(browser, 1366, '/ai-in-healthcare');
    const words = (await p.locator('.sx-themes li p').nth(2).textContent()).trim();
    await p.locator('.sx-themes li a').nth(2).click(); await p.waitForSelector('#hp-form');
    check('from a sector page: its sector and that theme are filled in', await p.inputValue('#hp-sector') === 'ai-in-healthcare' && await p.inputValue('#hp-title') === words, await p.inputValue('#hp-title'));
    await p.waitForTimeout(400);
    check('and the form is on the screen', await p.evaluate(() => { const r = document.getElementById('proposal').getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }));
    await p.context().close();
    // A made-up address in the link changes nothing, and a robot's proposal is not sent.
    const q = await open(browser, 390, '/host-a-panel?sector=%3Cimg%20src=x%3E&theme=99&format=zzz');
    check('a wrong link leaves the form as it was', await q.isChecked('input[name="format"][value="panel"]') && await q.inputValue('#hp-sector') === '' && await q.inputValue('#hp-title') === '');
    await fill(q, { ...ME, 'hp-title': 'Anything' }); await q.evaluate(() => { document.getElementById('hp-fax').value = 'x'; });
    const n = (await inquiries()).length; await send(q); await q.waitForSelector('#hp-done:not([hidden])');
    check('a robot that fills the hidden box sends nothing', (await inquiries()).length === n);
    await q.context().close();
    // The desk is down: the words stay, the button comes back.
    const d = await open(browser, 390, '/host-a-panel?format=round-table#proposal');
    check('a link can choose the round table', await d.isChecked('input[name="format"][value="round-table"]'));
    await d.route('**/api/inquiries', (x) => x.fulfill({ status: 500, contentType: 'application/json', body: '{"error":"Please try again in a minute."}' }));
    await fill(d, { ...ME, 'hp-title': 'Our theme' }); await send(d); await d.waitForFunction(() => !document.getElementById('hp-error').hidden);
    check('a failed send says so, keeps every word and can be pressed again', /again/.test(await err(d)) && await d.inputValue('#hp-title') === 'Our theme' && !(await d.isDisabled('#hp-submit')) && /Send the proposal/.test(await d.textContent('#hp-submit')), await err(d));
    await d.context().close();
    // The menu: Sectors opens a panel inside the screen with every sector.
    const s = await open(browser, 1280, '/host-a-panel');
    await s.click('#nav-menu button[aria-controls="nav-drop-sectors"]'); await s.waitForTimeout(250);
    const box = await s.evaluate(() => { const r = document.getElementById('nav-drop-sectors').getBoundingClientRect(); return { l: r.left, r: innerWidth - r.right, b: innerHeight - r.bottom, n: document.querySelectorAll('#nav-drop-sectors a').length }; });
    check('laptop: Sectors opens inside the screen with 22 sectors and "All sectors"', box.l >= 0 && box.r >= 0 && box.b >= 0 && box.n === 23, JSON.stringify(box));
    await s.context().close();
    const team = (await (await fetch(BASE + '/__mail')).json()).filter((x) => /sponsorship enquiry/i.test(x.Content.Subject));
    check('the team is told by email, with the theme in it', team.length >= 3 && /Theme: /.test(team[0].Content.Body[0].Content), team.length);
  } finally { await browser.close(); }
  console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
