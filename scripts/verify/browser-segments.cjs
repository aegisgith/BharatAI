// Admin -> Segments (8 Dec 2026) in a real browser (Edge), on the real built worker and real
// SQLite (conference-harness.mjs). On a laptop: the screen in the sidebar after Conference;
// the ready-made list with its counts and that every industry and ministry has a segment;
// a sector opened, a chair added and confirmed (then "Show on the website" unlocks), a
// co-chair invited, a campus roundtable planned, saved, and the row says so; the database
// and the public list agree (the invited co-chair is not public); the invitation's words
// with Copy and Open in my email; a save from an older copy refused and the newer one shown;
// the filters; a pavilion removed and added back from the ready-made list; a new segment.
// On a phone: nothing wider than the screen, the editor too. No page errors.
// Needs conference-harness.mjs (HARNESS_PORT, default 8897). Run by run-all.mjs.
const pw = require('./playwright.cjs');
const BASE = 'http://localhost:' + (process.env.HARNESS_PORT || 8897);
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
let fails = 0, passes = 0;
const check = (n, ok, d) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  <- ' + String(typeof d === 'string' ? d : JSON.stringify(d)).slice(0, 300))); if (ok) passes++; else fails++; };
const until = async (fn, ms = 8000) => { const t = Date.now() + ms; while (Date.now() < t) { try { if (await fn()) return true; } catch {} await sleep(150); } return false; };
const dbq = async (q) => (await fetch(BASE + '/__db?q=' + encodeURIComponent(q))).json();
const stored = async () => { const r = await dbq("SELECT value FROM app_settings WHERE key = 'segments'"); return r.length ? JSON.parse(r[0].value).segments : null; };
const adminInit = () => { if (window.top !== window) return; sessionStorage.setItem('tc_admin_token', 'h-admin'); localStorage.setItem('tc_admin', '1'); localStorage.setItem('tc_admin_operator', 'Harness'); };

(async () => {
  let up = false;
  for (let i = 0; i < 60 && !up; i++) { try { up = (await fetch(BASE + '/api/segments')).ok; } catch {} if (!up) await sleep(1000); }
  if (!up) { console.log('FAIL the harness never came up'); process.exit(1); }
  const browser = await pw.chromium.launch({ channel: 'msedge', headless: true });
  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block', permissions: ['clipboard-read', 'clipboard-write'] });
    await ctx.route(u => !u.hostname.startsWith('localhost'), r => r.abort());
    await ctx.addInitScript(adminInit);
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => { if (!/sandboxed/.test(String(e))) errors.push(String(e)); });
    page.on('dialog', d => (d.type() === 'prompt' ? d.accept('Pharma & Medical Devices') : d.accept()));
    await page.goto(BASE + '/admin#segments', { waitUntil: 'domcontentloaded' });
    check('the Segments screen opens', await until(() => page.locator('.sgd h2', { hasText: 'Segments, Delhi 2027' }).isVisible(), 20000));
    const nav = await page.evaluate(() => [...document.querySelectorAll('#sidebar [data-group="programme"] .sidebar-btn')].map(b => b.getAttribute('data-section')));
    check('in the sidebar, under Programme, right after Conference', nav[0] === 'sessions' && nav[1] === 'segments', nav);
    const head = await page.locator('.sgd-card').first().innerText();
    check('the ready-made list, said to be already on the website', /This is the ready-made list, already on the website/.test(head));
    check('15 sectors and 4 pavilions; no chair confirmed yet', /15\s*sectors, and 4 pavilions/.test(head) && /0 of 15\s*sectors with a confirmed chair/.test(head), head.slice(0, 400));
    check('every industry and every major ministry and department has a segment', /Every industry has a segment \(23\)/.test(head) && /Every major ministry and department has a segment \(50\)/.test(head), head.slice(0, 600));
    check('a row per segment, each sector saying nobody is chair yet', (await page.locator('.sgd-seg').count()) === 19 && (await page.locator('.sgd-pill--none').count()) === 30);

    // ---- a sector: chair, co-chair, a roundtable ----
    const row = page.locator('.sgd-seg[data-id="health"]');
    await row.locator('[data-sg="open"]').click();
    check('Health opens its editor with both lines', await until(async () => (await row.locator('[data-sf="line"]').inputValue()).includes('Hospitals') && (await row.locator('[data-sf="gov"]').inputValue()).includes('Public health')));
    check('...and what it covers, ticked (team only)', (await row.locator('.sgd-chip.is-on').count()) >= 5);
    await row.locator('[data-sg="add-person"][data-role="chair"]').click();
    let p = row.locator('.sgd-item[data-pi="0"]');
    await p.locator('[data-pf="name"]').fill('Shri A. B. Rao');
    await p.locator('[data-pf="title"]').fill('Former Secretary, Government of India');
    await p.locator('[data-pf="email"]').fill('ab.rao@example.test');
    check('"Show on the website" is locked until confirmed', await p.locator('[data-pf="show"]').isDisabled());
    await p.locator('[data-pf="status"]').selectOption('confirmed');
    p = row.locator('.sgd-item[data-pi="0"]');
    check('...and unlocks once confirmed, keeping what was typed', await until(async () => !(await p.locator('[data-pf="show"]').isDisabled())) && (await p.locator('[data-pf="name"]').inputValue()) === 'Shri A. B. Rao');
    await p.locator('[data-pf="show"]').check();
    await row.locator('[data-sg="add-person"][data-role="cochair"]').click();
    const c = row.locator('.sgd-item[data-pi="1"]');
    check('a co-chair starts as an industry leader', (await c.locator('[data-pf="side"]').inputValue()) === 'industry');
    await c.locator('[data-pf="name"]').fill('Ms. C. D. Shah');
    await c.locator('[data-pf="org"]').fill('Example Hospitals');
    await c.locator('[data-pf="email"]').fill('cd@example.test');
    await c.locator('[data-pf="status"]').selectOption('invited');
    // a partner (9 Dec 2026): an organisation, under its own heading
    await row.locator('[data-sg="add-person"][data-role="skill"]').click();
    const sp = row.locator('.sgd-item[data-pi="2"]');
    check('a skill partner asks for the organisation, with no "From"', (await sp.locator('[data-pf="role"]').inputValue()) === 'skill' && (await sp.locator('[data-pf="org"]').count()) === 1 && (await sp.locator('[data-pf="side"]').count()) === 0);
    await sp.locator('[data-pf="org"]').fill('Example Skill Council');
    await sp.locator('[data-pf="status"]').selectOption('confirmed');
    check('...and unlocks "Show on the website" once confirmed', await until(async () => !(await row.locator('.sgd-item[data-pi="2"] [data-pf="show"]').isDisabled())) && (await row.locator('.sgd-item[data-pi="2"] [data-pf="org"]').inputValue()) === 'Example Skill Council');
    await row.locator('.sgd-item[data-pi="2"] [data-pf="show"]').check();
    await row.locator('[data-sg="add-event"]').click();
    const e = row.locator('.sgd-item[data-ei="0"]');
    await e.locator('[data-ef="title"]').fill('AI in district hospitals');
    await e.locator('[data-ef="where"]').selectOption('campus');
    await e.locator('[data-ef="date"]').fill('2027-02-12');
    await e.locator('[data-ef="place"]').fill('IIT Delhi');
    await row.locator('[data-sf="focus"]').check();
    await row.locator('[data-sg="save"]').click();
    let segs = null;
    check('saved', await until(async () => { segs = await stored(); return segs && segs.find(s => s.id === 'health').rev === 1; }), segs && segs.find(s => s.id === 'health'));
    const h = segs.find(s => s.id === 'health');
    check('the database has the chair confirmed and shown, the co-chair invited, the skill partner, the roundtable, Recruit first', h.focus === true && h.people.length === 3 && h.people[0].status === 'confirmed' && h.people[0].show === true && h.people[1].status === 'invited' && h.people[2].role === 'skill' && h.people[2].org === 'Example Skill Council' && h.people[2].show === true && h.events[0].where === 'campus' && h.events[0].date === '2027-02-12', h);
    const rowText = await row.innerText();
    check('the row says it: chair confirmed, co-chair invited, skill partner confirmed, one roundtable on campus, Recruit first', /Chair: Confirmed, Shri A\. B\. Rao/.test(rowText) && /Co-chair: Invited, Ms\. C\. D\. Shah/.test(rowText) && /Skill partner: Confirmed, Example Skill Council/.test(rowText) && /AI partner: nobody yet/.test(rowText) && /1 roundtable or panel: 1 on campus/.test(rowText) && /Recruit first/.test(rowText), rowText.slice(0, 500));
    check('the count moves: 1 of 15 with a chair, 1 invited', /1 of 15\s*sectors with a confirmed chair/.test(await page.locator('.sgd-card').first().innerText()) && /1\s*invited, waiting/.test(await page.locator('.sgd-card').first().innerText()));
    const pub = await (await fetch(BASE + '/api/segments')).json();
    const ph = pub.segments.find(s => s.id === 'health');
    check('the public list shows the confirmed chair and the skill partner only, with no address', ph.chairs.length === 2 && ph.chairs[0].name === 'Shri A. B. Rao' && ph.chairs[1].role === 'Skill partner' && ph.chairs[1].name === 'Example Skill Council' && !JSON.stringify(pub).includes('example.test'), ph.chairs);

    // ---- the invitation ----
    await row.locator('.sgd-item[data-pi="1"] [data-sg="letter"]').click();
    check('the invitation opens with its subject and words', await until(async () => /Invitation to co-chair the Health & Life Sciences segment/.test(await row.locator('.sgd-letter input').inputValue()) && /^Dear Ms\. C\. D\. Shah,/.test(await row.locator('#sgd-letter-body').inputValue())));
    const mail = await row.locator('.sgd-letter a').getAttribute('href');
    check('"Open in my email" goes to her, with register@ in copy', /^mailto:cd%40example\.test\?subject=Invitation/.test(mail) && /bcc=register%40bharataiinnovation\.com/.test(mail), mail.slice(0, 120));
    await row.locator('[data-sg="copy"]').click();
    check('"Copy the words" copies subject and words', await until(async () => /^Subject: Invitation to co-chair[\s\S]*Dear Ms\. C\. D\. Shah/.test(await page.evaluate(() => navigator.clipboard.readText()))));
    check('it says nothing is sent from here', /Nothing is sent from here/.test(await row.locator('.sgd-letter').innerText()));

    // ---- someone else saved first ----
    const cur = (await stored()).find(s => s.id === 'health');
    await fetch(BASE + '/api/admin/segments/health', { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer h-admin', 'X-Admin-Actor': 'Someone' }, body: JSON.stringify({ segment: { ...cur, note: 'Saved by someone else' }, rev: cur.rev }) });
    await row.locator('[data-sf="note"]').fill('My note');
    await row.locator('[data-sg="save"]').click();
    check('a save from an older copy is refused, and the newer copy shown', await until(async () => (await row.locator('[data-sf="note"]').inputValue()) === 'Saved by someone else'));
    check('...nothing of theirs lost', (await stored()).find(s => s.id === 'health').note === 'Saved by someone else');
    await row.locator('[data-sg="open"]').first().click();

    // ---- filters ----
    await page.locator('[data-sg="filter"][data-f="nochair"]').click();
    check('"No chair yet": 14 sectors, Health not among them', (await page.locator('.sgd-seg').count()) === 14 && (await page.locator('.sgd-seg[data-id="health"]').count()) === 0);
    await page.locator('[data-sg="filter"][data-f="focus"]').click();
    check('"Recruit first": Health only', (await page.locator('.sgd-seg').count()) === 1 && (await page.locator('.sgd-seg[data-id="health"]').count()) === 1);
    await page.locator('[data-sg="filter"][data-f="pavilion"]').click();
    check('"Pavilions": 4, with no chair line, only the three partner kinds', (await page.locator('.sgd-seg').count()) === 4 && (await page.locator('.sgd-seg .sgd-pill--none').count()) === 0 && (await page.locator('.sgd-seg .sgd-pill--open').count()) === 12);

    // ---- remove, add back, a new one ----
    await page.locator('.sgd-seg[data-id="global-pavilion"] [data-sg="open"]').click();
    await page.locator('.sgd-seg[data-id="global-pavilion"] [data-sg="remove"]').click();
    check('a pavilion removed', await until(async () => (await page.locator('.sgd-seg[data-id="global-pavilion"]').count()) === 0 && !(await stored()).some(s => s.id === 'global-pavilion')));
    const back = page.locator('[data-sg="ready"][data-id="global-pavilion"]');
    check('...offered back from the ready-made list', await back.isVisible());
    await back.click();
    check('...and back', await until(async () => (await stored()).some(s => s.id === 'global-pavilion')));
    await page.locator('[data-sg="filter"][data-f="all"]').click();
    await page.locator('[data-sg="new"]').click();
    check('a new segment, opened to write its lines', await until(async () => (await page.locator('.sgd-seg.is-open[data-id="pharma-and-medical-devices"]').count()) === 1));
    check('no page errors on the laptop', errors.length === 0, errors);

    // ---- a phone ----
    const ph2 = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
    await ph2.route(u => !u.hostname.startsWith('localhost'), r => r.abort());
    await ph2.addInitScript(adminInit);
    const p2 = await ph2.newPage();
    const perr = [];
    p2.on('pageerror', e => { if (!/sandboxed/.test(String(e))) perr.push(String(e)); });
    await p2.goto(BASE + '/admin#segments', { waitUntil: 'domcontentloaded' });
    await until(() => p2.locator('.sgd-seg').first().isVisible(), 20000);
    const w1 = await p2.evaluate(() => document.documentElement.scrollWidth);
    check('on a phone the screen fits (390px)', w1 <= 390, w1);
    await p2.locator('.sgd-seg[data-id="health"] [data-sg="open"]').click();
    await until(() => p2.locator('.sgd-seg.is-open .sgd-ed').isVisible());
    const w2 = await p2.evaluate(() => ({ page: document.documentElement.scrollWidth, ed: Math.round(document.querySelector('.sgd-seg.is-open').getBoundingClientRect().right) }));
    check('...the editor too', w2.page <= 390 && w2.ed <= 390, w2);
    const bb = await p2.locator('.sgd-seg.is-open [data-sg="save"]').boundingBox();
    check('...Save is a finger’s size', bb && bb.height >= 34, bb);
    check('no page errors on the phone', perr.length === 0, perr);
    await ph2.close();
  } finally { await browser.close(); }
  console.log(`\n${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.log('FAIL ' + (e && e.stack || e)); process.exit(1); });
