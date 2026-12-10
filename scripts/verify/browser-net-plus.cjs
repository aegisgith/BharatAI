// Playwright, a phone (390px): the networking screens of 6 Dec 2026 (public/js/net-plus.js) in
// the real /app, against app-harness.mjs, with /api/net/* answered here:
//  - Home: "2 people would like to meet you" under the waiting card, with Scan a badge on an
//    event day and the Meeting Zone line;
//  - Network: "Find people for me" above the match rail, its results (a hostile name stays
//    text), the Scan, Here today and Hosted Buyers chips;
//  - a profile: Here today, Hosted Buyer, "Usually replies within a day", Interested, and the
//    match sheet with Say hello; Block or report opens its sheet;
//  - Inbox: "Keep the people you connected with or met" with both downloads;
//  - every new tap target at least 44px, nothing wider than the phone, no script error.
// Needs app-harness.mjs (HARNESS_PORT, default 8770).
const { chromium } = require('./playwright.cjs');

const BASE = 'http://localhost:' + (process.env.HARNESS_PORT || 8770);
const USER = { id: 5, event_id: 1, name: 'Asha Rao', email: 'asha@example.com', company: 'Acme AI', job_title: 'CTO', badge_type: 'Delegate Pass', payment_status: 'paid', industry: 'Software & SaaS', interests: 'ml,fintech', networking_goals: 'hire' };
const HOSTILE = 'Ravi <img src=x onerror="window.__xss90=1">';
let fails = 0;
const check = (name, ok, detail) => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok ? '' : '  <- ' + detail)); if (!ok) fails++; };
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

const NET = {
  me: { ready: true, event_id: 1, interested: [], liked_me: 2, blocked: [], zone: { on: true, tables: 20, where: 'Meeting Zone, Bharat Mandapam' }, hosted: [10], hosted_count: 1, i_am_hosted: false, event_day: true,
    reasons: { spam: 'Spam, or selling to everyone', harassment: 'Harassment or unwanted contact', other: 'Something else' } },
  about: { reply: 'Usually replies within a day', here_today: true, hosted_buyer: true, interested: false, blocked: false },
  interest: { interested: true, match: true, already: false, person: { id: 9, name: HOSTILE, job_title: 'VP', company: 'Beta' } },
  concierge: { ai: true, understood: { goals: ['Wants to buy'], roles: ['cio'], industries: ['banking'] }, people: [{ id: 9, name: HOSTILE, job_title: 'CIO', company: 'Bank "One"', why: 'Wants to buy · CIO' }] },
};

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource|ERR_|net::/i.test(m.text())) errors.push('console: ' + m.text()); });
  page.on('dialog', d => d.accept());
  await page.route('**/api/net/**', async (route) => {
    const u = new URL(route.request().url());
    const p = u.pathname;
    const body = p === '/api/net/me' ? NET.me : p.startsWith('/api/net/about/') ? NET.about : p === '/api/net/interest' ? NET.interest
      : p === '/api/net/concierge' ? NET.concierge : { success: true };
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  });
  await page.addInitScript((u) => {
    localStorage.setItem('agba_user', JSON.stringify(u));
    localStorage.setItem('agba_social_card_offered', '1');
  }, USER);
  await page.goto(BASE + '/app', { waitUntil: 'domcontentloaded' });
  await sleep(3000);
  const small = (sel) => page.evaluate((s) => Array.from(document.querySelectorAll(s)).filter((el) => el.offsetParent !== null)
    .map((el) => ({ t: (el.innerText || el.getAttribute('aria-label') || el.tagName).trim().slice(0, 30), h: Math.round(el.getBoundingClientRect().height) })).filter((x) => x.h < 44), sel);
  const wide = () => page.evaluate(() => document.documentElement.scrollWidth);

  // ---- Home ----
  const home = await page.evaluate(() => {
    const el = document.getElementById('net-plus-home');
    return el ? { shown: !el.classList.contains('hidden') && el.offsetParent !== null, text: el.innerText, prev: el.previousElementSibling && el.previousElementSibling.id } : null;
  });
  check('Home: "2 people would like to meet you", right under the waiting card', !!home && home.shown && /2 people would like to meet you/.test(home.text) && home.prev === 'waiting-card', JSON.stringify(home));
  check('Home: on an event day it offers Scan a badge and names the Meeting Zone', !!home && /Scan a badge/.test(home.text) && /Meeting Zone, Bharat Mandapam/.test(home.text), home && home.text);
  check('Home: its buttons are at least 44px', !(await small('#net-plus-home button')).length, JSON.stringify(await small('#net-plus-home button')));

  // ---- Network ----
  await page.evaluate(() => switchTab('networking'));
  await sleep(2000);
  const tools = await page.evaluate(() => { const el = document.getElementById('net-plus-tools'); return el ? { text: el.innerText, next: el.nextElementSibling && el.nextElementSibling.id } : null; });
  check('Network: "Find people for me" sits above the match rail', !!tools && /Find people for me/.test(tools.text) && tools.next === 'match-rail', JSON.stringify(tools));
  check('Network: the Scan a badge, Here today and Hosted Buyers chips', !!tools && /Scan a badge to connect/.test(tools.text) && /Here today/.test(tools.text) && /Hosted Buyers/.test(tools.text), tools && tools.text);
  check('Network: says only the typed words go to the AI model', !!tools && /Only the words you type/.test(tools.text), '');
  await page.fill('#np-ask', 'bank CIOs who want to buy fraud detection');
  await page.click('#np-ask-form button[type="submit"]');
  await sleep(1200);
  const out = await page.evaluate(() => document.getElementById('np-ask-out').innerText);
  check('Network: the results say what was looked for, and why each person', /Looked for:.*cio/i.test(out) && /Wants to buy/.test(out), out);
  check('Network: a hostile name in the results stays text', out.includes(HOSTILE) && !(await page.evaluate(() => window.__xss90)), out.slice(0, 200));
  check('Network: every new button is at least 44px', !(await small('#net-plus-tools button, #net-plus-tools a')).length, JSON.stringify(await small('#net-plus-tools button, #net-plus-tools a')));
  check('Network: nothing wider than the phone', (await wide()) <= 390, String(await wide()));

  // ---- A profile ----
  await page.evaluate(() => viewProfile(9));
  await sleep(1500);
  const prof = await page.evaluate(() => { const el = document.getElementById('np-prof'); return el ? el.innerText : ''; });
  check('Profile: Here today, Hosted Buyer and "Usually replies within a day"', /Here today/.test(prof) && /Hosted Buyer/.test(prof) && /Usually replies within a day/.test(prof), prof);
  check('Profile: an Interested button, free on every pass', (await page.locator('#np-prof [data-np-int]').count()) === 1 && /Free on every pass/.test(prof), prof);
  check('Profile: its buttons are at least 44px', !(await small('#np-prof button')).length, JSON.stringify(await small('#np-prof button')));
  await page.click('#np-prof [data-np-int]');
  await sleep(800);
  const matchText = await page.evaluate(() => document.body.innerText);
  check('Interested back: "You both want to meet" with Say hello', /You both want to meet/.test(matchText) && (await page.locator('[data-np-hello]').count()) >= 1, matchText.slice(0, 200));
  check('the match sheet shows a hostile name as text', matchText.includes(HOSTILE) && !(await page.evaluate(() => window.__xss90)), '');
  if (await page.locator('[data-np-close]').count()) await page.locator('[data-np-close]').first().click();
  await sleep(400);
  await page.evaluate(() => viewProfile(9));
  await sleep(1200);
  await page.click('#np-prof [data-np-safety]');
  await sleep(600);
  const safe = await page.evaluate(() => { const el = document.querySelector('#np-reasons'); return el ? el.closest('.np-body').innerText : ''; });
  check('Block or report opens: Block, the reasons, Send the report', /Block/.test(safe) && /Spam, or selling to everyone/.test(safe) && /Send the report/.test(safe), safe.slice(0, 300));
  check('Block or report: every choice is at least 44px', !(await small('#np-reasons label, [data-np-block], [data-np-report]')).length, JSON.stringify(await small('#np-reasons label, [data-np-block], [data-np-report]')));
  check('Block or report: nothing wider than the phone', (await wide()) <= 390, String(await wide()));
  await page.keyboard.press('Escape');
  if (await page.locator('[data-np-close]:visible').count()) await page.locator('[data-np-close]:visible').first().click();

  // ---- Inbox ----
  await page.evaluate(() => { if (typeof closeProfileModal === 'function') closeProfileModal(); switchTab('inbox'); });
  await sleep(1500);
  const keep = await page.evaluate(() => { const el = document.getElementById('np-contacts'); return el ? { text: el.innerText, links: Array.from(el.querySelectorAll('a')).map((a) => a.getAttribute('href')) } : null; });
  check('Inbox: download my contacts, to the phone or as a spreadsheet, never an email or mobile', !!keep && /Keep the people/.test(keep.text) && keep.links.includes('/api/net/contacts?format=vcf') && keep.links.includes('/api/net/contacts?format=csv') && /Never anyone/.test(keep.text), JSON.stringify(keep));
  check('Inbox: both links at least 44px', !(await small('#np-contacts a')).length, JSON.stringify(await small('#np-contacts a')));

  // ---- Inbox, 10 Dec 2026: whose turn it is, answers in words, and the next step after a yes ----
  let said = false;
  const json = (route, body) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  await page.route('**/api/attendees/*/connections', (route) => json(route, [
    { id: 77, from_attendee_id: 9, to_attendee_id: 5, status: said ? 'accepted' : 'pending', other_id: 9, other_name: HOSTILE, other_job_title: 'VP', other_company: 'Beta', message: 'Could we talk for 15 minutes?' },
    { id: 78, from_attendee_id: 5, to_attendee_id: 12, status: 'pending', other_id: 12, other_name: 'Asha Rao', other_job_title: 'CIO', other_company: 'CityCare' },
  ]));
  await page.route('**/api/connections/77', (route) => { said = true; return json(route, { success: true }); });
  await page.route('**/api/attendees/*/meetings', (route) => json(route, [{ id: 31, requester_id: 9, requestee_id: 5, requester_name: 'Asha Rao', requester_company: 'CityCare', requestee_name: 'Me', title: 'Radiology AI', status: 'pending', meeting_time: '2027-07-28 11:30:00', duration_minutes: 15 }]));
  await page.evaluate(() => switchInboxTab('connections'));
  await sleep(1500);
  const conns = await page.evaluate(() => { const el = document.getElementById('inbox-connections'); return { text: el.innerText, buttons: Array.from(el.querySelectorAll('button')).map((b) => b.innerText.trim()) }; });
  check('Inbox: a request says whose turn it is, never "pending"', /Waiting for you/.test(conns.text) && /Waiting for them/.test(conns.text) && !/pending/i.test(conns.text), conns.text);
  check('Inbox: the answers are words: Accept, Not now, Withdraw', ['Accept', 'Not now', 'Withdraw'].every((w) => conns.buttons.includes(w)), JSON.stringify(conns.buttons));
  check('Inbox: every answer button is at least 44px', !(await small('#inbox-connections button')).length, JSON.stringify(await small('#inbox-connections button')));
  check('Inbox: the request cards fit the phone', (await wide()) <= 390, String(await wide()));
  await page.evaluate(() => { const b = Array.from(document.querySelectorAll('#inbox-connections button')).find((x) => /Accept/.test(x.innerText)); if (b) b.click(); });
  await sleep(1800);
  const next = await page.evaluate(() => { const el = document.getElementById('np-match'); return el ? { text: el.innerText, hello: el.querySelectorAll('[data-np-hello="9"]').length, meet: el.querySelectorAll('[data-np-meet="9"]').length, paid: !isVisitorPass() } : null; });
  check('after Accept: "You are connected" with Say hello', !!next && /You are connected/.test(next.text) && next.hello === 1, JSON.stringify(next));
  check('after Accept: a paid pass is offered a time to meet, a free pass is not', !!next && next.meet === (next.paid ? 1 : 0), JSON.stringify(next));
  check('after Accept: a hostile name stays text', !!next && next.text.includes(HOSTILE) && !(await page.evaluate(() => window.__xss90)), '');
  check('after Accept: its buttons are at least 44px', !(await small('#np-match [data-np-hello], #np-match [data-np-meet]')).length, '');
  if (await page.locator('#np-match [data-np-close]').count()) await page.locator('#np-match [data-np-close]').first().click();
  await page.evaluate(() => switchInboxTab('meetings'));
  await sleep(1500);
  const meets = await page.evaluate(() => document.getElementById('inbox-meetings').innerText);
  check('Inbox: a meeting shows "28 Jul, 11:30 am", whose turn it is, and Accept in words', /28 Jul, 11:30 am/.test(meets) && !/11:30:00/.test(meets) && /Waiting for you/.test(meets) && /Accept/.test(meets) && /Decline/.test(meets), meets);
  check('Inbox: every meeting button is at least 44px', !(await small('#inbox-meetings button')).length, JSON.stringify(await small('#inbox-meetings button')));

  // ---- Network: filters that leave nobody say so, with one tap back ----
  // The list is fetched by the page itself; a filter nobody has is answered here with an empty list.
  await page.evaluate(() => { const real = window.fetch; window.fetch = function (u, o) { return /industry=Nobody/.test(String(u)) ? Promise.resolve(new Response('[]', { status: 200, headers: { 'Content-Type': 'application/json', 'X-Has-More': '0' } })) : real.call(window, u, o); }; });
  await page.evaluate(() => { switchTab('networking'); });
  await sleep(1500);
  await page.evaluate(() => { setDirectoryFilter('industry', 'Nobody'); });
  await sleep(1800);
  const none = await page.evaluate(() => document.getElementById('attendee-grid').innerText);
  check('Network: filters with nobody say so and offer Clear the filters', /Nobody matches all of these filters/.test(none) && /Clear the filters/.test(none), none);
  await page.evaluate(() => { const b = Array.from(document.querySelectorAll('#attendee-grid button')).find((x) => /Clear the filters/.test(x.innerText)); if (b) b.click(); });
  await sleep(1500);
  check('Network: Clear the filters empties all three', await page.evaluate(() => !directoryFilters.industry && !directoryFilters.city && !directoryFilters.goal), '');

  check('no script error', !errors.length, errors.join(' | '));
  await browser.close();
  console.log(fails ? `\n${fails} failed` : '\nall passed');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.log('FAIL crashed: ' + e.message); process.exit(1); });
