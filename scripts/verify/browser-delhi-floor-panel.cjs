// /delhi-floor: a booth tapped on the 2D plan shows its picture, its size and its price at once,
// on a laptop and on a phone, for every booth size (the organiser, 16 Dec 2026: "just like bellaward,
// when someone clicks on the 2D booth layout they are able to see the pic, dimension, price of the booth").
// The pictures start as the website's samples (/images/booths/<size>-3d-600.jpg) and are replaced by the
// model's own shots once taken; before 16 Dec a booth tapped before those shots had no picture.
// Hall 3 (20 Dec 2026) is on the plan but booked only from Phase 3: a custom stand there shows its size, the
// opening date and a way to book in Hall 2 instead, and no price.
// Through delhi-harness.mjs. Run by run-all.mjs.
const { chromium } = require('./playwright.cjs');
const BASE = 'http://localhost:' + (process.env.HARNESS_PORT || 8913);
let fails = 0;
const check = (n, ok, d = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  <- ' + d)); if (!ok) fails++; };
const SLUG = { pod: 'startup-pod', sbo: 'startup-booth', exp: 'explorer-booth', inn: 'innovator-booth', ent: 'enterprise-booth', acc: 'accelerator-booth', flag: 'flagship-pavilion', mega: 'mega-pavilion' };
const SCREENS = [
  ['laptop', { viewport: { width: 1366, height: 850 } }],
  ['phone', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }],
];

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    for (const [name, opts] of SCREENS) {
      const ctx = await browser.newContext(opts);
      const p = await ctx.newPage();
      const errors = [];
      p.on('pageerror', (e) => errors.push(e.message));
      await p.goto(BASE + '/delhi-floor', { waitUntil: 'load', timeout: 120000 });
      await p.waitForFunction(() => { const l = document.getElementById('load'); return !l || l.hidden || getComputedStyle(l).display === 'none'; }, null, { timeout: 180000 }).catch(() => {});
      await p.evaluate(() => document.getElementById('m-plan').click());
      await p.waitForSelector('#plansvg .pb', { timeout: 20000 });
      const kinds = await p.$$eval('#plansvg .pb', (ns) => { const seen = {}; ns.forEach((n) => { if (!seen[n.dataset.k]) seen[n.dataset.k] = n.dataset.b; }); return seen; });
      check(name + ': the 2D plan has all eight booth sizes', Object.keys(SLUG).every((k) => kinds[k]), Object.keys(kinds).join(' '));
      for (const [k, code] of Object.entries(kinds)) {
        if (k === 'cst') continue;   // Hall 3: checked below
        // closed and tapped from the page itself: under load a Playwright click waits for a still frame that the 3D may not give
        await p.evaluate((c) => { const x = document.getElementById('pclose'); if (!document.getElementById('panel').hidden && x) x.click(); document.querySelector('#plansvg .pb[data-b="' + c + '"]').dispatchEvent(new MouseEvent('click', { bubbles: true })); }, code);
        await p.waitForFunction(() => { const i = document.querySelector('#pbody img.p-img'); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 15000 }).catch(() => {});
        const r = await p.evaluate(() => {
          const pb = document.getElementById('pbody'), i = pb.querySelector('img.p-img'), t = pb.innerText;
          return { code: (pb.querySelector('.p-code') || {}).textContent, src: i ? i.src.slice(0, 80) : '', w: i ? i.naturalWidth : 0, size: /Size\s+[\d.]+ × [\d.]+ m/.test(t), price: /Price\s+₹[\d,]+ \+ GST/.test(t) };
        });
        const own = r.src.startsWith('data:image') || r.src.includes('/images/booths/' + (SLUG[k] || '?') + '-3d-600');
        check(name + ': tapping ' + code + ' (' + k + ') shows its picture, size and price', r.code === code && r.w > 0 && own && r.size && r.price, JSON.stringify(r));
      }
      // Hall 3: a custom stand's card says when booking opens, has no price and points to Hall 2
      check(name + ': the 2D plan has Hall 3 custom stands', !!kinds.cst, Object.keys(kinds).join(' '));
      if (kinds.cst) {
        await p.evaluate((c) => { const x = document.getElementById('pclose'); if (!document.getElementById('panel').hidden && x) x.click(); document.querySelector('#plansvg .pb[data-b="' + c + '"]').dispatchEvent(new MouseEvent('click', { bubbles: true })); }, kinds.cst);
        await p.waitForTimeout(400);
        const h = await p.evaluate(() => { const pb = document.getElementById('pbody'), t = pb.innerText, a = pb.querySelector('a.btn'); return { t, href: a ? a.getAttribute('href') : '' }; });
        check(name + ': Hall 3 stand ' + kinds.cst + ' says booking opens in Phase 3, with no price', /Custom stand, Hall 3/.test(h.t) && /Booking opens in Phase 3, from 1 April 2027/.test(h.t) && !/Price/.test(h.t) && /Size\s+[\d.]+ × [\d.]+ m/.test(h.t), h.t.slice(0, 300));
        check(name + ': Hall 3 stand card sends people to book in Hall 2', /Book a booth in Hall 2 now/.test(h.t) && /delhi-exhibit\?booth=undecided&source=3d-hall3/.test(h.href), h.href);
      }
      check(name + ': no script errors', errors.length === 0, errors.join(' | '));
      await ctx.close();
    }
  } finally {
    await browser.close();
  }
  console.log(fails ? fails + ' FAILED' : 'all passed');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.log('FAIL the check stopped: ' + (e && e.message ? e.message.split('\n')[0] : e)); process.exit(1); });
