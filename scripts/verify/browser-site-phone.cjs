// The site's pages on a phone (from 11 Dec 2026, the organiser: "world class" on a phone, less
// text, small speaker photos, rows that swipe, nothing cut off). For each page in PAGES, at 390,
// 360 and 320 px: the page stays inside its budget of screens, nothing runs past the screen's
// edge, every swipe row starts at its first card, no text is under 12 px, the phone's short lines
// show and their laptop twins wait. On a laptop the short lines hide and the long ones show.
// Pages with their own browser suite (government, training-workshop, partner) are checked there.
// Served by delhi-harness.mjs: public/ with clean URLs, as Cloudflare Pages serves it.
const { chromium } = require('./playwright.cjs');
const BASE = 'http://localhost:' + (process.env.HARNESS_PORT || 8911);
let fails = 0;
const check = (n, ok, d = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  <- ' + d)); if (!ok) fails++; };
const PHONE = (w) => ({ viewport: { width: w, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });

// screens: the most phone screens (844 px tall at 390 px wide) the page may take.
// rows: selectors of the rows that swipe on a phone. m / d: the phone-only and laptop-only lines.
// fine: a picture drawn in HTML (a specimen certificate) whose small print is the document's own.
const PAGES = [
  { path: '/past-speakers', screens: 11, rows: ['.ps-grid', '.ps-chips'], m: '.ps-m', d: '.ps-d' },
  { path: '/ai-readiness', screens: 19, rows: ['.air-row', '.air-chips'], m: '.air-m', d: '.air-d', fine: '.air-cert' },
  { path: '/mumbai', screens: 16, rows: ['#confirmed-speakers .speakers-grid', '.b2b-aud'], m: '.mb-hint', d: '.mb-faq, .mb-seo' },
  { path: '/gallery', screens: 8, rows: ['.gx-bar-in'], m: '.gx-m', d: '.gx-d' },
  { path: '/campus-series', screens: 9, rows: ['.cs-panel-row', '.cs-watch', '.cs-format-grid'], m: '.cs-m', d: '.cs-d' },
  { path: '/campus-jnu', screens: 10, rows: ['.cp-points', '.cp-spk-grid', '.cp-related'], m: '.cp-m', d: '.cp-d' },
  { path: '/campus-djsanghvi', screens: 10, rows: ['.cp-points', '.cp-spk-grid', '.cp-related'], m: '.cp-m', d: '.cp-d' },
  { path: '/networking', screens: 10, rows: ['#connect .benefits-grid', '.nw-3', '.nw-rooms'], m: '.nw-m', d: '.nw-d', fine: '.nw-phone' },
  { path: '/insights', screens: 9, rows: ['.ir-grid', '.ir-videos'], m: '.cp-m', d: '.cp-d' },
  { path: '/about', screens: 8, rows: ['.advantage-grid'], m: '.ab-m', d: '.ab-d' },
  { path: '/hosted-buyers', screens: 9, rows: ['.hb-gifts'], m: '.hb-m', d: '.hb-d' },
  { path: '/share', screens: 8, rows: ['.sh-bgs'], m: '.sh-m', d: '.sh-d' },
  // 24 Dec 2026: /conference 20 -> 21.5 (eight confirmed Delhi speakers, 20.9 live), /exhibition 16 -> 16.5 (the Hindi name on it).
  // 28 Dec 2026: /exhibition 16.5 -> 18.5 (what every booth gets, before the prices, and the exhibitor's path as a moving story; 18.4 measured).
  { path: '/conference', screens: 21.5, rows: ['.sp-row', '.cv-formats', '.cv-aud', '.cv-passes', '.cv-ptiles', '.cv-bento', '.cv-dsc ul', '.cv-two-b'], m: '.cv-m', d: '.cv-d' },
  { path: '/exhibition', screens: 18.5, rows: ['.xh-bento', '.xb-picks', '.xv-grid', '#zones .zone-grid', '#xt-rail .speakers-grid'], m: '.xh-m', d: '.xh-d' },
  { path: '/white-papers', screens: 8, rows: ['.wp-grid'], m: '.cp-m', d: '.cp-d' },
  { path: '/delhi-accommodation', screens: 5, rows: ['.ha-list'], m: '.ha-hint' },
];

// Everything the page shows that runs past the screen's edge, outside a row that scrolls or clips.
const measure = (fine) => {
  const out = { screens: +(document.documentElement.scrollHeight / innerHeight).toFixed(1), over: document.documentElement.scrollWidth - innerWidth, past: [], tiny: [] };
  for (const e of document.querySelectorAll('body *')) {
    const r = e.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    const cs = getComputedStyle(e);
    if (cs.visibility === 'hidden' || cs.position === 'fixed' || e.closest('.sr-only,[aria-hidden="true"],[class$="-hp"],.pr-hp')) continue;
    let held = false;
    for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) if (getComputedStyle(a).overflowX !== 'visible') { held = true; break; }
    if (!held && (r.right > innerWidth + 1 || r.left < -1)) out.past.push(e.tagName.toLowerCase() + '.' + String(e.className).split(' ')[0]);
    const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (own && parseFloat(cs.fontSize) < 11.95 && !(fine && e.closest(fine))) out.tiny.push(cs.fontSize + ' ' + e.tagName.toLowerCase() + '.' + String(e.className).split(' ')[0]);
  }
  out.past = [...new Set(out.past)].slice(0, 6);
  out.tiny = [...new Set(out.tiny)].slice(0, 6);
  return out;
};

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    for (const pg of PAGES) {
      for (const w of [390, 360, 320]) {
        const ctx = await browser.newContext(PHONE(w));
        const p = await ctx.newPage();
        const errors = [];
        p.on('pageerror', (e) => errors.push(e.message));
        await p.goto(BASE + pg.path, { waitUntil: 'load' });
        await p.evaluate(() => document.fonts.ready);
        // walk down the page, so every lazy picture and reveal has its turn
        await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } scrollTo(0, 0); });
        await p.waitForTimeout(300);
        const m = await p.evaluate(measure, pg.fine || '');
        const tag = `${pg.path} at ${w}px`;
        if (w === 390) check(`${tag}: at most ${pg.screens} screens`, m.screens <= pg.screens, m.screens);
        check(`${tag}: no sideways scroll, nothing past the edge`, m.over <= 0 && m.past.length === 0, JSON.stringify(m.past) + ' over ' + m.over);
        if (w === 390) check(`${tag}: no text under 12 px`, m.tiny.length === 0, JSON.stringify(m.tiny));
        const rows = await p.evaluate((sels) => sels.map((s) => [...document.querySelectorAll(s)].map((r) => {
          const first = [...r.children].find((c) => c.getBoundingClientRect().width > 0);
          return { s, auto: getComputedStyle(r).overflowX === 'auto', more: r.scrollWidth > r.clientWidth, start: r.scrollLeft === 0 && !!first && first.getBoundingClientRect().left >= r.getBoundingClientRect().left - 1 };
        })).flat(), pg.rows);
        check(`${tag}: every row swipes and starts at its first card`, rows.length > 0 && rows.every((r) => r.auto && r.start), JSON.stringify(rows.filter((r) => !(r.auto && r.start))));
        if (pg.m) check(`${tag}: the short lines show, the long ones wait for a laptop`, await p.evaluate(([m, d]) => [...document.querySelectorAll(m)].every((e) => getComputedStyle(e).display !== 'none') && [...document.querySelectorAll(d)].every((e) => getComputedStyle(e).display === 'none'), [pg.m, pg.d]));
        check(`${tag}: no script errors`, errors.length === 0, errors.join('; '));
        if (pg.path === '/past-speakers' && w === 390) {
          // a search still finds one person, in a row that starts at them
          await p.fill('#ps-search-input', 'vint cerf');
          await p.waitForTimeout(150);
          const found = await p.evaluate(() => { const c = [...document.querySelectorAll('.ps-card')].filter((x) => !x.hidden); const r = c[0] && c[0].getBoundingClientRect(); return { n: c.length, name: c[0] && c[0].querySelector('h4').textContent, onScreen: !!r && r.left >= 0 && r.right <= innerWidth, count: document.getElementById('ps-count').textContent }; });
          check(`${tag}: a search finds the one person, on screen`, found.n === 1 && /Vint Cerf/.test(found.name) && found.onScreen && found.count === '1 speaker', JSON.stringify(found));
          const photo = await p.evaluate(() => { const c = document.querySelector('.ps-card'); return Math.round(c.querySelector('.speaker-photo').getBoundingClientRect().width) >= Math.round(c.getBoundingClientRect().width) - 20; });
          check(`${tag}: each photo fills its small card`, photo);
        }
        if (pg.path === '/gallery' && w === 390) {
          // each event shows whole rows and a button for the rest; the button, then a filter, show every photo
          const seen = () => p.evaluate(() => [...document.querySelectorAll('.gx-sec')].map((s) => { const t = [...s.querySelectorAll('.gx-t')], b = s.querySelector('.gx-more'); return { id: s.id, shown: t.filter((x) => x.getBoundingClientRect().width > 0).length, all: t.length, btn: b && getComputedStyle(b).display !== 'none' ? b.textContent.trim() : '' }; }));
          const g = await seen();
          check(`${tag}: each event shows its first photos and a See all button`, g.length === 2 && g.every((x) => x.shown < x.all && x.btn === 'See all ' + x.all + ' photos'), JSON.stringify(g));
          await p.evaluate(() => document.querySelector('#mumbai-2026 .gx-more').click());
          const m1 = (await seen())[0];
          check(`${tag}: See all shows every Mumbai photo`, m1.shown === m1.all && m1.btn === '', JSON.stringify(m1));
          await p.evaluate(() => document.querySelector('.gx-chip[data-kind="panel"]').click());
          await p.waitForTimeout(900);
          const pan = await p.evaluate(() => ({ want: +document.querySelector('.gx-chip[data-kind="panel"] span').textContent, shown: [...document.querySelectorAll('.gx-t')].filter((x) => x.getBoundingClientRect().width > 0 && x.dataset.kind === 'panel').length }));
          check(`${tag}: the Panels filter shows every panel photo`, pan.shown === pan.want && pan.want > 0, JSON.stringify(pan));
        }
        if (pg.path === '/ai-readiness') {
          // the sample result's level sits inside its ring; the specimen's score reads 72.4 on one line
          const a = await p.evaluate(() => {
            const g = document.querySelector('.air-gauge').getBoundingClientRect(), l = document.querySelector('.air-gauge .g-lvl').getBoundingClientRect();
            const r = document.createRange(); r.selectNodeContents(document.querySelector('.air-cert-sval'));
            return { inRing: l.left >= g.left && l.right <= g.right, lines: r.getClientRects().length };
          });
          check(`${tag}: the sample level fits its ring, the specimen score is on one line`, a.inRing && a.lines === 1, JSON.stringify(a));
        }
        await ctx.close();
      }
      // a laptop: the long lines, no phone lines
      const lap = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      const lp = await lap.newPage();
      await lp.goto(BASE + pg.path, { waitUntil: 'load' });
      if (pg.m) check(`${pg.path} on a laptop: the long lines show, the phone lines do not`, await lp.evaluate(([m, d]) => [...document.querySelectorAll(m)].every((e) => getComputedStyle(e).display === 'none') && [...document.querySelectorAll(d)].every((e) => getComputedStyle(e).display !== 'none'), [pg.m, pg.d]));
      check(`${pg.path} on a laptop: nothing past the edge`, await lp.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await lap.close();
    }
  } finally {
    await browser.close();
  }
  console.log(fails ? fails + ' FAILED' : 'ALL PASS');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
