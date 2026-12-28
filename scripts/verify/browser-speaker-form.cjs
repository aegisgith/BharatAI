// The speaker form on /conference (28 Dec 2026, the organiser: salutation, degree, topic, a brief of it,
// LinkedIn, mobile, city, the organisation and its website, a past talk on YouTube or Vimeo; checked against
// TED's nomination form and SXSW's proposal guide, which also ask for a bio). Three steps, one button.
// Served by delhi-harness.mjs: the whole built worker on real SQLite, the email service played.
const { chromium } = require('./playwright.cjs');
const BASE = 'http://localhost:' + (process.env.HARNESS_PORT || 8786);
const SHOTS = process.env.SHOTS || '';
let fails = 0;
const check = (n, ok, d = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  <- ' + d)); if (!ok) fails++; };
const inquiries = async () => (await (await fetch(BASE + '/__inquiries')).json());
const mails = async () => (await (await fetch(BASE + '/__mail')).json());

const open = async (browser, w, path = '/conference#speak-form') => {
  const ctx = await browser.newContext(w < 700 ? { viewport: { width: w, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: 'reduce' } : { viewport: { width: w, height: 900 }, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  p.errors = [];
  p.on('pageerror', (e) => p.errors.push(e.message));
  await p.goto(BASE + path, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  return p;
};
const go = (p) => p.click('#speak-form button[type="submit"]');
const err = (p) => p.evaluate(() => { const e = document.querySelector('#speak-form .cv-err'); return e.hidden ? '' : e.textContent; });
const step = (p) => p.evaluate(() => [...document.querySelectorAll('#speak-form .cv-step')].filter((s) => !s.hidden).map((s) => s.dataset.step).join());
const shot = async (p, name) => { if (SHOTS) await (await p.$('#speak-form')).screenshot({ path: SHOTS + '/' + name + '.png' }); };
const fits = (p) => p.evaluate(() => {
  const f = document.getElementById('speak-form').getBoundingClientRect();
  const bad = [...document.querySelectorAll('#speak-form *')].filter((e) => !e.closest('.cv-hp')).filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > f.right + 1 || r.left < f.left - 1); }).map((e) => e.tagName + '#' + e.id);
  const small = [...document.querySelectorAll('#speak-form input:not([type=radio]):not([type=checkbox]),#speak-form select,#speak-form textarea,#speak-form button')].filter((e) => !e.closest('.cv-hp')).filter((e) => { const r = e.getBoundingClientRect(); return r.height && r.height < 44; }).map((e) => e.id || e.className);
  return { over: document.documentElement.scrollWidth - innerWidth, bad, small };
});
const ME = { 'sp-name': 'Asha Rao', 'sp-role': 'Head of AI', 'sp-org': 'Example Bank', 'sp-degree': 'PhD, IIT Bombay', 'sp-city': 'Pune, India', 'sp-email': 'Asha.Rao@example.com', 'sp-phone': '98765 43210', 'sp-linkedin': 'linkedin.com/in/asha-rao' };
const TALK = { 'sp-title': 'Fraud caught in four seconds', 'sp-brief': 'We put a model in front of every card payment. Losses fell by a third in one year.', 'sp-take': 'How to start with one product and one number.' };
const fill = async (p, o) => { for (const [k, v] of Object.entries(o)) await p.fill('#' + k, v); };

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    for (const w of [1366, 390, 320]) {
      const p = await open(browser, w);
      check(`${w}: opens on step 1, the later steps wait`, await step(p) === '1');
      check(`${w}: every box has a label`, await p.evaluate(() => [...document.querySelectorAll('#speak-form input,#speak-form select,#speak-form textarea')].every((e) => e.labels && e.labels.length)));
      let m = await fits(p); check(`${w}: step 1 fits, nothing small`, m.over <= 0 && !m.bad.length && !m.small.length, JSON.stringify(m)); await shot(p, w + '-1');
      check(`${w}: the help under LinkedIn shows, "Choose" is not cut, the two boxes are level`, await p.evaluate(() => { const t = document.getElementById('sp-linkedin-h'), s = document.getElementById('sp-sal'), n = document.getElementById('sp-name'); const c = document.createElement('canvas').getContext('2d'); const cs = getComputedStyle(s); c.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily; const room = s.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 24; const a = s.getBoundingClientRect(), b = n.getBoundingClientRect(); return t.getBoundingClientRect().height > 10 && c.measureText('Choose').width <= room && Math.abs(a.height - b.height) < 1.5 && Math.abs(a.top - b.top) < 1.5; }));
      await go(p); check(`${w}: an empty step 1 asks for the salutation and stays`, /salutation/.test(await err(p)) && await step(p) === '1', await err(p));
      await p.selectOption('#sp-sal', 'Dr.'); await fill(p, ME);
      for (const [id, words] of [['sp-degree', /highest degree/], ['sp-city', /city/], ['sp-linkedin', /LinkedIn/]]) {
        await p.fill('#' + id, ''); await go(p);
        check(`${w}: ${id} left empty is asked for, on its box`, words.test(await err(p)) && await p.evaluate(() => document.activeElement.id) === id, await err(p));
        await p.fill('#' + id, ME[id]);
      }
      for (const bad of ['asha rao', '@asha', 'javascript:alert(1)', 'asha']) { await p.fill('#sp-linkedin', bad); await go(p); check(`${w}: "${bad}" is no link`, /full link/.test(await err(p)), await err(p)); }
      await p.fill('#sp-linkedin', ME['sp-linkedin']); check(`${w}: the red goes as soon as it is put right`, !(await err(p)) && await p.getAttribute('#sp-linkedin', 'aria-invalid') === null);
      await p.fill('#sp-site', 'examplebank.in');
      await go(p); check(`${w}: step 2, the error gone`, await step(p) === '2' && !(await err(p)));
      m = await fits(p); check(`${w}: step 2 fits`, m.over <= 0 && !m.bad.length && !m.small.length, JSON.stringify(m));
      await p.selectOption('#sp-track', { index: 2 }); await p.selectOption('#sp-format', 'Keynote');
      await fill(p, { ...TALK, 'sp-brief': 'Too short' }); await go(p); check(`${w}: a brief of two words is asked again`, /more about the topic/.test(await err(p)), await err(p));
      await fill(p, TALK); await shot(p, w + '-2');
      check(`${w}: the counter counts`, await p.textContent('[data-for="sp-brief"]') === TALK['sp-brief'].length + ' / 600');
      await go(p); check(`${w}: step 3`, await step(p) === '3');
      m = await fits(p); check(`${w}: step 3 fits`, m.over <= 0 && !m.bad.length && !m.small.length, JSON.stringify(m));
      check(`${w}: the help under the bio and the video shows`, await p.evaluate(() => ['sp-bio-h', 'sp-video-h'].every((i) => document.getElementById(i).getBoundingClientRect().height > 10)));
      check(`${w}: the new step starts below the menu, not under it`, await p.evaluate(() => { const r = document.querySelector('#speak-form').getBoundingClientRect(); return r.top > 60 && r.top < innerHeight / 2; }), await p.evaluate(() => document.querySelector('#speak-form').getBoundingClientRect().top));
      if (SHOTS) await p.screenshot({ path: SHOTS + '/' + w + '-view.png' });
      await p.fill('#sp-bio', 'Asha leads AI at Example Bank and has built its fraud team since 2019.');
      await go(p); check(`${w}: no video and no tick is asked for`, /talk on video/.test(await err(p)), await err(p)); await shot(p, w + '-3');
      await p.click('#sp-back'); check(`${w}: Back keeps the answers`, await step(p) === '2' && await p.inputValue('#sp-title') === TALK['sp-title']);
      await go(p);
      if (w === 1366) await p.fill('#sp-video', 'https://youtu.be/abc123'); else await p.check('#sp-novideo');
      await p.fill('#sp-spoken', 'Data Science Congress 2025');
      const before = (await inquiries()).length;
      await go(p); await p.waitForSelector('#speak-form .cv-done:not([hidden])');
      const all = await inquiries(); const r = all.length === before + 1 ? [...all].sort((a, b) => b.id - a.id)[0] : null; const md = r ? JSON.parse(r.metadata) : {};
      check(`${w}: one proposal lands on the desk, named with the title`, r && r.name === 'Dr. Asha Rao' && r.email === 'asha.rao@example.com' && r.inquiry_type === 'speaking' && r.organization === 'Example Bank', JSON.stringify(r));
      check(`${w}: every answer is kept`, md.salutation === 'Dr.' && md.highest_degree === ME['sp-degree'] && md.city === 'Pune, India' && md.linkedin === 'https://linkedin.com/in/asha-rao' && md.organisation_website === 'https://examplebank.in/' && md.brief === TALK['sp-brief'] && md.takeaway === TALK['sp-take'] && /fraud team/.test(md.bio) && md.spoken_before && md.edition === 'delhi-2027' && md.past_talk_video === (w === 1366 ? 'https://youtu.be/abc123' : 'None yet'), JSON.stringify(md));
      check(`${w}: the message the team reads carries them too`, r && ['Highest degree: PhD, IIT Bombay', 'City: Pune, India', 'LinkedIn: https://linkedin.com/in/asha-rao', 'Topic: Fraud', 'Brief: We put', 'Bio: Asha', 'Past talk on video:'].every((x) => r.message.includes(x)), r && r.message);
      check(`${w}: thanked by the whole name`, /Thank you, Dr\. Asha Rao/.test(await p.textContent('#speak-form .cv-done h3')));
      await p.click('#speak-form .cv-again'); await p.waitForTimeout(80);
      check(`${w}: "Send another" starts at step 1, empty`, await step(p) === '1' && !(await p.inputValue('#sp-name')) && /Next/.test(await p.textContent('#speak-form button[type="submit"]')) && !(await p.isDisabled('#sp-video')));
      check(`${w}: no script error`, !p.errors.length, p.errors.join(' | '));
      await p.context().close();
    }

    // Someone else, on a phone: what was typed first moves to "about you", and back.
    const p = await open(browser, 390);
    await fill(p, { 'sp-name': 'Ravi Nair', 'sp-org': 'Pune University', 'sp-email': 'ravi@example.com', 'sp-phone': '9876500000' });
    await p.click('.cv-seg label:nth-child(2)');
    check('nomination: my own details move to my boxes', await p.inputValue('#sp-pname') === 'Ravi Nair' && await p.inputValue('#sp-pemail') === 'ravi@example.com' && !(await p.inputValue('#sp-name')));
    await p.click('.cv-seg label:nth-child(1)'); check('and back again', await p.inputValue('#sp-name') === 'Ravi Nair' && !(await p.inputValue('#sp-pname')));
    await p.click('.cv-seg label:nth-child(2)');
    const m = await fits(p); check('nomination: step 1 fits', m.over <= 0 && !m.bad.length && !m.small.length, JSON.stringify(m)); await shot(p, '390-other');
    await p.selectOption('#sp-nknows', 'Not yet'); await p.selectOption('#sp-sal', 'Prof.');
    await fill(p, { 'sp-name': 'Prof Meera Iyer', 'sp-role': 'Dean', 'sp-org': 'IISc', 'sp-linkedin': 'https://www.linkedin.com/in/meera' });
    await go(p); check('nomination: degree, city, email and mobile may wait', await step(p) === '2', await err(p));
    await p.selectOption('#sp-track', { index: 3 }); await p.selectOption('#sp-format', 'Panel speaker'); await fill(p, TALK); await go(p);
    await p.fill('#sp-bio', 'Meera runs the AI lab and advises two state governments on farming.'); await p.check('#sp-novideo');
    await go(p); await p.waitForSelector('#speak-form .cv-done:not([hidden])');
    const r = [...await inquiries()].sort((a, b) => b.id - a.id)[0]; const md = JSON.parse(r.metadata);
    check('nomination: the desk writes back to the proposer, the title is not doubled', r.name === 'Ravi Nair' && r.email === 'ravi@example.com' && md.nominee_name === 'Prof. Meera Iyer' && md.who === 'nomination' && md.nominee_knows === 'Not yet' && /Proposed by: Ravi Nair, Pune University/.test(r.message) && /nomination/.test(r.subject), JSON.stringify(r));
    await p.context().close();

    // A track link from a sector page, and the Enter key.
    const q = await open(browser, 1366, '/conference?track=' + encodeURIComponent('Cybersecurity') + '#speak-form');
    check('a sector page’s link still picks the track', await q.inputValue('#sp-track') === 'Cybersecurity');
    await q.selectOption('#sp-sal', 'None'); await fill(q, ME); const n = (await inquiries()).length;
    await q.press('#sp-linkedin', 'Enter'); check('Enter moves on and never sends early', await step(q) === '2' && (await inquiries()).length === n);
    const h = await q.evaluate(() => document.activeElement.tagName); check('the next step’s heading is read out', h === 'H4', h);
    await q.context().close();
    const team = (await mails()).filter((x) => /speaking enquiry/i.test(x.Content.Subject));
    check('the team’s email carries the new answers', team.length >= 4 && /Highest degree: PhD, IIT Bombay/.test(team[0].Content.Body[0].Content) && /youtu\.be/.test(team[0].Content.Body[0].Content), team.length);
  } finally { await browser.close(); }
  console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
