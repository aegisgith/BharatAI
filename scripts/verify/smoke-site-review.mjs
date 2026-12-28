// Integration: the website review fixes of 24 Dec 2026, on the built worker.
//  - an address nobody serves gives the designed page with a real 404; the common guesses go to the
//    page they mean; /api and missing files keep a plain 404; only /404 is ever asked of ASSETS
//    (never the address itself, so a guarded report PDF cannot leak out this way);
//  - after Mumbai, /register and /passes go to /delhi-register and keep the ?source= tag;
//  - the website's button counts use the 3D floor's table, known names only;
//  - /contact ties every label to its field and promises what the team keeps;
//  - no State Emblem of India on the ministers' cards, and it is not shipped;
//  - a campus recording costs nothing until someone presses play.
// Run after `npm run build`:  node scripts/verify/smoke-site-review.mjs
import { readFileSync, existsSync } from 'node:fs';
delete process.env.MUMBAI_SALES_OPEN;
const pub = (f) => readFileSync(new URL('../../public/' + f, import.meta.url), 'utf8');
const worker = (await import(new URL('../../dist/_worker.js?' + Date.now(), import.meta.url).href)).default;
let passes = 0, fails = 0;
const check = (n, ok, d = '') => { if (ok) { passes++; console.log('PASS ' + n); } else { fails++; console.log('FAIL ' + n + '  ' + d); } };

const asked = [], sqls = [];
const stmt = (sql) => { const s = { sql, args: [], bind(...a) { s.args = a; return s; }, async first() { return null; }, async all() { return { results: [] }; }, async run() { return { meta: {} }; } }; return s; };
const env = {
  DB: { prepare: stmt, async batch(l) { for (const s of l) sqls.push([s.sql, s.args]); return l.map(() => ({ results: [] })); } },
  ASSETS: { async fetch(r) { const p = new URL(r.url).pathname; asked.push(p); return p === '/404' ? new Response(pub('404.html'), { headers: { 'content-type': 'text/html' } }) : new Response('SECRET', { status: 200 }); } },
};
const ctx = { waitUntil() {}, passThroughOnException() {} };
const hit = async (path, o = {}) => { const r = await worker.fetch(new Request('https://bharataiinnovation.com' + path, { redirect: 'manual', ...o }), env, ctx); return { status: r.status, to: r.headers.get('location') || '', text: await r.text() }; };

let r = await hit('/no-such-page');
check('an unknown address: the designed page, a real 404, asking only for /404', r.status === 404 && r.text.includes('That page isn&rsquo;t here') && asked.join() === '/404', r.status + ' ' + asked);
asked.length = 0;
r = await hit('/api/nothing');
check('an unknown /api address stays plain', r.status === 404 && r.text === '404 Not Found', r.text.slice(0, 60));
r = await hit('/images/none.png');
check('a missing picture stays plain', r.status === 404 && r.text === '404 Not Found' && !asked.length, r.text.slice(0, 60));
r = await hit('/no-such-page', { method: 'POST' });
check('a POST to nowhere stays plain', r.status === 404 && r.text === '404 Not Found', r.status);
for (const [from, to] of [['/speakers', '/conference#delhi-speakers'], ['/Agenda/', '/conference#programme'], ['/visa', '/delhi-visa'], ['/tickets', '/delhi-register'], ['/exhibitors', '/exhibition']]) {
  r = await hit(from); check(`${from} goes to ${to}`, r.status === 302 && r.to === to, r.status + ' ' + r.to);
}
const conf = pub('conference.html');
check('the places those guesses go to exist', ['delhi-speakers', 'speak', 'programme'].every((id) => conf.includes(`id="${id}"`)) && pub('index.html').includes('id="venue"'));
r = await hit('/register?source=mail');
check('/register goes to the Delhi passes and keeps its source', r.status === 301 && r.to === '/delhi-register?source=mail', r.to);
r = await hit('/passes');
check('/passes goes to the Delhi passes', r.status === 301 && r.to === '/delhi-register', r.to);
check('neither is in the sitemap', !/innovation\.com\/(register|passes)</.test(pub('sitemap.xml')));

r = await hit('/api/floor3d/use', { method: 'POST', headers: { origin: 'https://bharataiinnovation.com' }, body: '{"site_pass":1,"site_secret":1}' });
check('a pass button is counted, an unknown name is not', r.status === 204 && sqls.length === 1 && sqls[0][1][1] === 'site_pass', JSON.stringify(sqls));
const use = pub('js/site-use.js'), booths = readFileSync(new URL('../../src/routes/delhi-booths.ts', import.meta.url), 'utf8'), desk = pub('js/admin-delhi-booths.js');
const names = [...new Set(use.match(/site_[a-z_]+/g))];
check('every count the pages send is accepted and shown in Admin', names.length === 12 && names.every((k) => booths.includes(`'${k}'`) && desk.includes(`'${k}'`)), names.join());
check('the counter keeps nothing about the person', !/cookie\s*=|localStorage|sessionStorage|userAgent/.test(use));

r = await hit('/contact');
const ids = [...r.text.matchAll(/<(?:input|textarea)[^>]*id="(cf-(?:name|email|phone|org|subject|message))"/g)].map((m) => m[1]);
check('/contact: every field has its label', ids.length === 6 && ids.every((id) => r.text.includes(`<label for="${id}"`)), ids.join());
check('/contact: replies in 2 working days, the website menu, a menu on phones', r.text.includes('within 2 working days') && !r.text.includes('24 hours') && r.text.includes('href="/sectors"') && r.text.includes('class="sn-menu'));

check('no State Emblem beside a minister, and it is not shipped', ['index.html', 'conference.html', 'delhi-hi.html'].every((f) => !/<img[^>]+emblem/i.test(pub(f))) && !existsSync(new URL('../../public/images/speakers-delhi/emblem-white.webp', import.meta.url)));
check('llms.txt names the confirmed Delhi speakers', ['Chirag Paswan', 'Shripad Yesso Naik', 'Ajay Kumar Sood', 'Debjani Ghosh', 'Manish Gupta', 'Rajkumar Upadhyay', 'Ashish Tendulkar', 'Abhijit Gangopadhyay', 'Bhupesh Daheria'].every((n) => pub('llms.txt').split('## Confirmed speakers, Delhi 2027')[1].split('\n## ')[0].includes(n)));
for (const f of ['campus-series', 'campus-jnu', 'campus-djsanghvi', 'insights']) check(f + ': the player waits for a press', !/<iframe src="https:\/\/www\.youtube/.test(pub(f + '.html')) && /<iframe data-src="https:\/\/www\.youtube-nocookie[^>]*data-cover="\/images\//.test(pub(f + '.html')));
check('the policy pages name Delhi, not Cuffe Parade', ['terms', 'privacy', 'refund', 'shipping', 'code-of-conduct'].every((f) => !pub(f + '.html').includes('Cuffe Parade')));

console.log(`\n${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
