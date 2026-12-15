// The admin made easier for the team (10 Dec 2026), in a real browser (Edge) on the real
// built worker and real SQLite (board-harness.mjs):
//   - the sign-in screen asks for your name with the shared password, fills it in next
//     time, and every request then carries it (X-Admin-Actor), so the audit log stops
//     saying "unnamed operator";
//   - the top bar says "Add your name" while there is none, and opens a box to type it;
//   - My screens: each person pins the screens they use under Overview;
//   - on the Delhi tab, the four screens with nothing on that event fold under one line;
//   - the event buttons are readable on the light page, short on a phone, and a past
//     event says Ended, on its button and on the Overview's event card.
// Needs board-harness.mjs (HARNESS_PORT, default 8782). Started by run-all.mjs.
// SHOTS=<folder> saves pictures of each step.
const pw = require('./playwright.cjs');
const path = require('path');
const BASE = 'http://127.0.0.1:' + (process.env.HARNESS_PORT || 8782);
const SHOTS = process.env.SHOTS || '';
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
let fails = 0, passes = 0;
const check = (n, ok, d) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  <- ' + String(typeof d === 'string' ? d : JSON.stringify(d)).slice(0, 400))); if (ok) passes++; else fails++; };
const until = async (fn, ms) => { const t = Date.now() + ms; while (Date.now() < t) { try { if (await fn()) return true; } catch {} await sleep(200); } return false; };
const shot = async (page, name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'team-' + name + '.png') }); };
const quiet = () => { localStorage.setItem('tc_admin_autorefresh', '0'); };
// Signed in with the shared password; `set` and `del` are localStorage keys for this browser.
const signedIn = (ctx, set, del) => ctx.addInitScript((a) => { sessionStorage.setItem('tc_admin_token', 'h-admin'); localStorage.setItem('tc_admin', '1'); localStorage.setItem('tc_admin_autorefresh', '0'); Object.keys(a.set).forEach(k => localStorage.setItem(k, a.set[k])); a.del.forEach(k => localStorage.removeItem(k)); }, { set: set || {}, del: del || [] });
const ready = (page) => until(() => page.evaluate(() => typeof AdminShell === 'object' && document.getElementById('login-overlay').classList.contains('hidden') && !!document.querySelector('#event-tabs .evt-tab')), 30000);
// Relative luminance of a CSS rgb() colour, 0 (black) to 1 (white).
const lum = (rgb) => { const m = String(rgb).match(/\d+(\.\d+)?/g) || [0, 0, 0]; const c = m.slice(0, 3).map(v => { v = Number(v) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };

(async () => {
  let up = false;
  for (let i = 0; i < 60 && !up; i++) { try { const r = await fetch(BASE + '/api/events/1'); up = r.ok; } catch {} if (!up) await sleep(1000); }
  if (!up) { console.log('FAIL the harness never came up'); process.exit(1); }
  const browser = await pw.chromium.launch({ channel: 'msedge', headless: true });
  const errors = [];
  try {
    // ================= signing in with the shared password =================
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 860 } });
    await ctx.addInitScript(quiet);
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push('sign-in: ' + e.message));
    await page.goto(BASE + '/admin', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#admin-name', { state: 'visible' });
    const form = await page.evaluate(() => ({
      title: document.querySelector('#login-overlay h2').textContent.trim(),
      nameLabel: document.querySelector('label[for="admin-name"]').textContent.trim(),
      user: !!document.getElementById('admin-username').offsetParent,
      pass: !!document.getElementById('admin-password').offsetParent,
      focus: document.activeElement && document.activeElement.id,
      button: document.querySelector('#login-form button[type=submit]').textContent.trim(),
    }));
    check('the sign-in screen asks for Your name and the password; the username waits behind a link', form.title === 'Sign in to Admin' && form.nameLabel === 'Your name' && !form.user && form.pass && form.button === 'Sign in', form);
    check('...the cursor starts in Your name', form.focus === 'admin-name', form.focus);
    await shot(page, '1-sign-in');
    await page.fill('#admin-password', 'h-admin');
    await page.click('#login-form button[type=submit]');
    const noName = await page.evaluate(() => ({ err: document.getElementById('login-error').textContent, shown: !document.getElementById('login-error').classList.contains('hidden'), still: !document.getElementById('login-overlay').classList.contains('hidden'), focus: document.activeElement.id }));
    check('the password alone is not enough: "Type your name first", still on the sign-in screen', noName.shown && /Type your name first/.test(noName.err) && noName.still && noName.focus === 'admin-name', noName);
    await page.click('#admin-own-toggle');
    const own = await page.evaluate(() => ({ user: !!document.getElementById('admin-username').offsetParent, name: !!document.getElementById('admin-name').offsetParent, link: document.getElementById('admin-own-toggle').textContent.trim(), focus: document.activeElement.id }));
    check('"I have my own admin username" shows Username in place of Your name', own.user && !own.name && own.link === 'Use the shared password instead' && own.focus === 'admin-username', own);
    await page.click('#admin-own-toggle');
    check('...and the link turns back', await page.evaluate(() => !!document.getElementById('admin-name').offsetParent && !document.getElementById('admin-username').offsetParent));

    const actors = [];
    // /api/admin/verify checks the password itself, before there is anything to attribute.
    page.on('request', r => { if (r.url().includes('/api/admin/') && !r.url().includes('/api/admin/verify')) actors.push(r.headers()['x-admin-actor'] || ''); });
    await page.fill('#admin-name', '  Anita   Test ');
    await page.click('#login-form button[type=submit]');
    check('with a name, the dashboard opens', await ready(page));
    await until(() => page.evaluate(() => /Anita Test/.test(document.getElementById('admin-identity').textContent)), 8000);
    const after = await page.evaluate(() => ({ kept: localStorage.getItem('tc_admin_operator'), chip: document.getElementById('admin-identity').textContent.trim(), missing: document.getElementById('admin-identity').classList.contains('as-id-missing') }));
    check('the name is kept tidy on this computer and shown in the top bar', after.kept === 'Anita Test' && after.chip === 'Anita Test' && !after.missing, after);
    await until(() => actors.length > 2, 8000);
    check('every admin request carries the name (X-Admin-Actor), so the audit log says who', actors.length > 2 && actors.every(a => a === 'Anita Test'), actors.slice(0, 6));

    // Next time on this computer: the name is there, the cursor in the password.
    const page2 = await ctx.newPage();
    await page2.goto(BASE + '/admin', { waitUntil: 'domcontentloaded' });
    await page2.waitForSelector('#admin-name', { state: 'visible' });
    await until(() => page2.evaluate(() => document.activeElement && document.activeElement.id === 'admin-password'), 3000);
    const again = await page2.evaluate(() => ({ name: document.getElementById('admin-name').value, focus: document.activeElement.id }));
    check('next time the name is filled in and the cursor is in the password', again.name === 'Anita Test' && again.focus === 'admin-password', again);
    await page2.close();
    await page.close();
    await ctx.close();

    // ================= no name yet: the top bar asks =================
    const ctx2 = await browser.newContext({ viewport: { width: 1366, height: 860 } });
    await signedIn(ctx2);
    const p = await ctx2.newPage();
    p.on('pageerror', e => errors.push('laptop: ' + e.message));
    await p.goto(BASE + '/admin', { waitUntil: 'domcontentloaded' });
    await ready(p);
    await until(() => p.evaluate(() => document.getElementById('admin-identity').classList.contains('as-id-missing')), 8000);
    const chip = await p.evaluate(() => { const c = document.getElementById('admin-identity'); return { text: c.textContent.trim(), role: c.getAttribute('role'), cls: c.className }; });
    check('with no name the top bar says "Add your name", as a button', chip.text === 'Add your name' && chip.role === 'button', chip);
    await shot(p, '2-add-your-name');
    await p.click('#admin-identity');
    await p.waitForSelector('#as-name:not([hidden])');
    check('it opens a box titled Your name, the cursor in it', await p.evaluate(() => document.activeElement.id === 'as-name-input' && /Your name/.test(document.getElementById('as-name-h').textContent)));
    await p.click('#as-name button[type=submit]');
    check('saving it empty says "Type your name first."', await p.evaluate(() => !document.querySelector('#as-name .as-sheet-err').hidden));
    await p.fill('#as-name-input', 'Ram');
    await shot(p, '3-name-box');
    await p.click('#as-name button[type=submit]');
    await until(() => p.evaluate(() => /Ram/.test(document.getElementById('admin-identity').textContent)), 5000);
    const saved = await p.evaluate(() => ({ kept: localStorage.getItem('tc_admin_operator'), chip: document.getElementById('admin-identity').textContent.trim(), boxGone: document.getElementById('as-name').hasAttribute('hidden'), scroll: document.documentElement.classList.contains('as-sheet-open') }));
    check('Save: the box closes, the top bar says Ram, the page scrolls again', saved.kept === 'Ram' && saved.chip === 'Ram' && saved.boxGone && !saved.scroll, saved);
    await p.evaluate(() => setOperator());
    check('Change in the audit log card (setOperator) opens the same box, with the name in it', await until(() => p.evaluate(() => !document.getElementById('as-name').hasAttribute('hidden') && document.getElementById('as-name-input').value === 'Ram'), 3000));
    await p.keyboard.press('Escape');
    check('Escape closes it, nothing changed', await p.evaluate(() => document.getElementById('as-name').hasAttribute('hidden') && localStorage.getItem('tc_admin_operator') === 'Ram'));

    // ================= My screens =================
    const g0 = await p.evaluate(() => ({ first: document.querySelector('#sidebar .as-nav-group').id, label: document.querySelector('#as-pins .as-group-label span').textContent, rows: [...document.querySelectorAll('#as-pins .sidebar-btn')].map(b => b.textContent.trim()) }));
    check('My screens sits first, under Overview, and starts with one line: Pin the screens you use', g0.first === 'as-pins' && g0.label === 'My screens' && JSON.stringify(g0.rows) === '["Pin the screens you use"]', g0);
    for (const s of ['attendees', 'payments', 'attendees', 'inquiries', 'attendees', 'payments', 'inquiries', 'sessions']) { await p.evaluate((s) => switchSection(s), s); await sleep(150); }
    await p.evaluate(() => switchSection('overview'));
    await p.click('#as-pins [data-as-pins-edit]');
    await p.waitForSelector('#as-pins-sheet:not([hidden])');
    const pre = await p.evaluate(() => ({ ticked: [...document.querySelectorAll('#as-pins-sheet input:checked')].map(b => b.value), all: document.querySelectorAll('#as-pins-sheet input').length, note: document.querySelector('#as-pins-sheet .as-pin-note').textContent, groups: [...document.querySelectorAll('#as-pins-sheet .as-pin-grp')].map(g => g.textContent) }));
    check('the box offers every screen but Overview (29 since Bharti, 15 Dec 2026), by group, the ones opened twice or more already ticked', pre.all === 29 && JSON.stringify(pre.ticked.slice().sort()) === JSON.stringify(['attendees', 'inquiries', 'payments']) && /open most/.test(pre.note) && pre.groups[0] === 'People', pre);
    await shot(p, '4-my-screens-box');
    await p.check('#as-pins-sheet input[value="segments"]');
    await p.click('#as-pins-sheet button[type=submit]');
    const pinned = await p.evaluate(() => ({ rows: [...document.querySelectorAll('#as-pins .as-pin')].map(b => b.getAttribute('data-as-go')), noSection: document.querySelectorAll('#as-pins [data-section]').length === 0, first: [...document.querySelectorAll('#sidebar .sidebar-btn[data-section]')].every(b => document.querySelector('[data-section="' + b.getAttribute('data-section') + '"]') === b), stored: JSON.parse(localStorage.getItem('as_pins')) }));
    check('Save: four screens under My screens, in the menu order, kept on this computer', JSON.stringify(pinned.rows) === JSON.stringify(['attendees', 'segments', 'inquiries', 'payments']) && pinned.stored.length === 4, pinned);
    check('...the copies never carry data-section: each real button is still the first on the page', pinned.noSection && pinned.first, pinned);
    await p.click('#as-pins [data-as-go="payments"]');
    await until(() => p.evaluate(() => currentSection === 'payments'), 5000);
    const went = await p.evaluate(() => ({ sec: currentSection, on: document.querySelector('#as-pins [data-as-go="payments"]').classList.contains('sidebar-active'), others: document.querySelectorAll('#as-pins .as-pin.sidebar-active').length }));
    check('a pinned screen opens it and lights up', went.sec === 'payments' && went.on && went.others === 1, went);
    await shot(p, '5-my-screens');
    await p.click('#as-pins [data-as-pins-edit]');
    await p.waitForSelector('#as-pins-sheet:not([hidden])');
    for (const v of ['badge-desk', 'workshops', 'rooms', 'media']) await p.check('#as-pins-sheet input[value="' + v + '"]');
    await p.locator('#as-pins-sheet input[value="liveqa"]').click();
    const capped = await p.evaluate(() => ({ n: document.querySelectorAll('#as-pins-sheet input:checked').length, seg: document.querySelector('#as-pins-sheet input[value="liveqa"]').checked, note: document.querySelector('#as-pins-sheet .as-pin-note').textContent }));
    check('a ninth is refused: "Up to 8. Untick one first."', capped.n === 8 && !capped.seg && /Up to 8/.test(capped.note), capped);
    await p.click('#as-pins-sheet [data-as-sheet-close].as-btn');
    await p.reload({ waitUntil: 'domcontentloaded' });
    await ready(p);
    check('Cancel keeps the four, and they are there after a reload', await until(() => p.evaluate(() => document.querySelectorAll('#as-pins .as-pin').length === 4), 5000));
    const palette = async (q) => { await p.evaluate(() => AdminShell.open()); await p.fill('#as-pal-input', q); let t = ''; await until(async () => { t = await p.evaluate(() => (document.getElementById('as-pal-list') || {}).textContent || ''); return /Do/.test(t); }, 5000); await p.keyboard.press('Escape'); return t; };
    const a1 = await palette('my screens'), a2 = await palette('my name');
    check('Ask finds "Choose my screens" and "Change my name"', /Choose my screens/.test(a1) && /Change my name/.test(a2), a1 + ' / ' + a2);

    // ================= the event buttons and the event card =================
    const tabs = await p.evaluate(() => [...document.querySelectorAll('#event-tabs .evt-tab')].map(b => ({ text: b.innerText.replace(/\s+/g, ' ').trim(), on: b.classList.contains('evt-on'), ended: !!b.querySelector('.evt-ended'), color: getComputedStyle(b).color, bg: getComputedStyle(b).backgroundColor })));
    const mumbai = tabs.find(t => t.on);
    const others = tabs.filter(t => !t.on);
    check('Mumbai 2026, the event chosen, says Ended on its button', mumbai && /Mumbai 2026/.test(mumbai.text) && mumbai.ended && mumbai.bg === 'rgb(200, 79, 0)', tabs);
    check('the other events read as buttons: dark words, full names on a laptop, not Ended', others.length >= 2 && others.every(t => lum(t.color) < 0.2 && !t.ended && /Delhi 2027|Summit 2027/.test(t.text)), others);
    const badge = await p.evaluate(() => { switchSection('overview'); const s = [...document.querySelectorAll('#section-overview span')].find(x => /^(UPCOMING|LIVE|ENDED|COMPLETED)$/.test(x.textContent.trim())); return s ? s.textContent.trim() : ''; });
    check('the Overview event card says ENDED beside "The event has ended", not UPCOMING', badge === 'ENDED', badge);
    await ctx2.close();

    // ================= the Delhi tab: four screens fold away =================
    const ctx3 = await browser.newContext({ viewport: { width: 1366, height: 860 } });
    await signedIn(ctx3, { admin_event: '2', tc_admin_operator: 'Tushar' }, ['as_off_shown']);
    const d = await ctx3.newPage();
    d.on('pageerror', e => errors.push('delhi: ' + e.message));
    await d.goto(BASE + '/admin', { waitUntil: 'domcontentloaded' });
    await ready(d);
    const OFF = ['rooms', 'media', 'booth-requests', 'after'];
    const folded = await d.evaluate((OFF) => ({
      hidden: OFF.filter(id => !document.querySelector('[data-section="' + id + '"]').offsetParent),
      shown: ['attendees', 'workshops', 'delhibooths', 'sessions'].filter(id => !!document.querySelector('[data-section="' + id + '"]').offsetParent),
      line: (document.getElementById('as-off-toggle') || {}).textContent || '',
    }), OFF);
    check('on the Delhi tab, Boardrooms, Media, Booth Requests and After the Event are folded away', folded.hidden.length === 4, folded);
    check('...the screens Delhi uses stay (Attendees, Workshop Seats, Delhi booths, Conference)', folded.shown.length === 4, folded);
    check('...one line at the foot says so: "4 screens are not used for this event. Show them"', /4 screens are not used for this event\. Show them/.test(folded.line), folded.line);
    await shot(d, '6-delhi-menu');
    await d.click('#as-off-toggle');
    const shownAll = await d.evaluate((OFF) => ({ n: OFF.filter(id => !!document.querySelector('[data-section="' + id + '"]').offsetParent).length, line: document.getElementById('as-off-toggle').textContent, op: getComputedStyle(document.querySelector('[data-section="rooms"]')).opacity }), OFF);
    check('Show them: all four come back, dimmed; the line says Hide', shownAll.n === 4 && Number(shownAll.op) < 1 && /Hide the 4 screens/.test(shownAll.line), shownAll);
    await d.click('#as-off-toggle');
    await d.evaluate(() => switchSection('media'));
    const media = await d.evaluate(() => ({ btn: !!document.querySelector('[data-section="media"]').offsetParent, sub: document.getElementById('page-subtitle').textContent }));
    check('opened anyway (a link, Ask), the screen shows in the menu while you are on it, with its note', media.btn && media.sub === 'Not on this event yet', media);
    await ctx3.close();

    // ================= a phone =================
    const ctx4 = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
    await signedIn(ctx4, { tc_admin_operator: 'Priya' });
    const ph = await ctx4.newPage();
    ph.on('pageerror', e => errors.push('phone: ' + e.message));
    await ph.goto(BASE + '/admin', { waitUntil: 'domcontentloaded' });
    await ready(ph);
    const row = await ph.evaluate(() => {
      const bs = [...document.querySelectorAll('#event-tabs .evt-tab')];
      return { tops: [...new Set(bs.map(b => Math.round(b.getBoundingClientRect().top)))].length, texts: bs.map(b => b.innerText.replace(/\s+/g, ' ').trim()), h: Math.min.apply(null, bs.map(b => b.getBoundingClientRect().height)), wide: document.documentElement.scrollWidth };
    });
    check('a phone: the events sit in one row, short names (Mumbai 2026 Ended, Delhi 2027), 40px tall', row.tops === 1 && row.texts.every(t => !/Bharat AI Innovation/.test(t)) && row.texts.some(t => /^Delhi 2027$/.test(t)) && row.h >= 40, row);
    check('...and nothing is wider than the phone', row.wide <= 390, row.wide);
    await shot(ph, '7-phone-events');
    await ph.evaluate(() => AdminShell.openMenu());
    await sleep(400);
    check('the phone menu opens with My screens first', await ph.evaluate(() => !!document.querySelector('#as-pins [data-as-pins-edit]').offsetParent && document.querySelector('#sidebar .as-nav-group').id === 'as-pins'));
    await ph.locator('#as-pins [data-as-pins-edit]').tap();
    await ph.waitForSelector('#as-pins-sheet:not([hidden])');
    const sh = await ph.evaluate(() => { const b = document.querySelector('#as-pins-sheet .as-sheet-box').getBoundingClientRect(); const rows = [...document.querySelectorAll('#as-pins-sheet .as-pin-opt')].map(r => r.getBoundingClientRect().height); return { bottom: Math.round(b.bottom), width: Math.round(b.width), minRow: Math.min.apply(null, rows) }; });
    check('...the box rises from the bottom, full width, each line a finger tall', sh.bottom === 844 && sh.width === 390 && sh.minRow >= 44, sh);
    await shot(ph, '8-phone-my-screens');
    await ph.locator('#as-pins-sheet input[value="attendees"]').tap();
    await ph.locator('#as-pins-sheet button[type=submit]').tap();
    await ph.evaluate(() => AdminShell.openMenu());
    await sleep(300);
    await ph.locator('#as-pins [data-as-go="attendees"]').tap();
    const closed = await until(() => ph.evaluate(() => currentSection === 'attendees' && !document.getElementById('sidebar').classList.contains('mobile-open')), 5000);
    check('a pinned screen opens from the phone menu, and the menu closes', closed);
    await ctx4.close();

    check('no page errors', errors.length === 0, errors);
  } catch (e) {
    check('the run finished', false, e && e.stack || String(e));
  } finally {
    await browser.close();
  }
  console.log('\n' + passes + ' passed, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})();
