// Integration: Delhi 2027 booth prices in phases (17 Dec 2026) through the WHOLE built worker on
// real SQLite with the 158 booths, the clock pinned to each phase. The organiser: Phase 1 = today's
// prices until 31 January 2027; Phase 2 = 15% higher from 1 February; Phase 3 = 25% higher than
// Phase 1 from 1 April. The price changes at midnight IST on every page at once; an application
// keeps the price of the day it was sent; "Only N booths left" shows only below 60.
//  - /exhibition, /government, /partner, /delhi-exhibit, /delhi-floor and /llms.txt as served
//    in each phase (words, prices, llms.txt without its markers and still text/plain);
//  - the application form's choices and the price an application stores;
//  - Admin's approval: an application sent in Phase 1 and approved in Phase 2 keeps Phase 1's
//    list price; one sent in Phase 2 is priced Phase 2; the desk's sizes follow the application;
//  - the booths-left line once fewer than 60 booths are free.
// Run after `npm run build`:  node scripts/verify/smoke-booth-phases.mjs
import { readFileSync, existsSync } from 'node:fs';
import { extname } from 'node:path';
import { makeWorld, ADMIN, settle } from './login-world.mjs';
import { SECRETS } from './pay-db.mjs';

let fails = 0, passes = 0;
const check = (n, ok, d = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  <- ' + String(typeof d === 'string' ? d : JSON.stringify(d)).slice(0, 400))); if (ok) passes++; else fails++; };
const read = (p) => readFileSync(new URL('../../' + p, import.meta.url), 'utf8');

// Cloudflare's static files, played: /exhibition -> public/exhibition.html, /llms.txt as it is.
const TYPES = { '.html': 'text/html; charset=utf-8', '.txt': 'text/plain; charset=utf-8' };
const ASSETS = { fetch: async (req) => {
  const p = new URL(req.url).pathname;
  for (const f of [p, p + '.html']) {
    const file = new URL('../../public' + f, import.meta.url);
    if (f !== '/' && existsSync(file) && extname(f)) return new Response(readFileSync(file), { status: 200, headers: { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream', ETag: '"x"', 'Content-Length': '1' } });
  }
  return new Response('not here', { status: 404 });
} };

const W = await makeWorld({ extraEnv: { ...SECRETS, ASSETS } });
const { hit, q, db, worker, env, ctx } = W;
db.run("INSERT INTO events (id, title, start_date, end_date) VALUES (2, 'Bharat AI Innovation Delhi 2027', '2027-07-28', '2027-07-29')");
db.exec(read('migrations/0050_exhibitor_team.sql'));
db.exec(read('scripts/sql/delhi-booths-2027.sql'));
const get = async (path) => {
  const res = await worker.fetch(new Request('https://bharataiinnovation.com' + path, { redirect: 'manual' }), env, ctx);
  return { status: res.status, text: await res.text(), headers: res.headers };
};

// The clock, pinned. Everything in the worker reads Date.now (and new Date() through it).
const realNow = Date.now.bind(Date);
const RealDate = Date;
const pin = (iso) => {
  const at = RealDate.parse(iso);
  const start = realNow();
  Date.now = () => at + (realNow() - start);
};
const unpin = () => { Date.now = realNow; };

const PAGES = ['/exhibition', '/government', '/partner', '/delhi-exhibit', '/delhi-floor', '/llms.txt'];
const base = (t, inr) => new RegExp('(₹|&#8377;|Rs\\.? ?)' + inr + '(?![0-9]|,[0-9])').test(t);

// ---- Phase 1, today ----
unpin();
let ex = await get('/exhibition');
check('Phase 1: /exhibition is served by the worker, phased', ex.status === 200 && /live|static/.test(ex.headers.get('x-site-live') || ''), ex.headers.get('x-site-live'));
check('Phase 1: /exhibition says Phase 1 until 31 January, then 15% higher', /Phase 1 prices end 31 January 2027\./.test(ex.text) && /rates are 15% higher/.test(ex.text) && base(ex.text, '1,29,000'));
check('Phase 1: no copy kept at the edge says "must revalidate" missing', /max-age=0, must-revalidate/.test(ex.headers.get('cache-control') || ''), ex.headers.get('cache-control'));
check('Phase 1: 155 booths free, so no "booths left" line', /<p class="xp-left-floor" data-booths-left><\/p>/.test(ex.text), (ex.text.match(/data-booths-left>[^<]*/) || [''])[0]);
for (const p of PAGES.slice(1)) {
  const r = await get(p);
  check('Phase 1: ' + p + ' served, phased, with a stripped ETag and length', r.status === 200 && /phased|live|static/.test(r.headers.get('x-site-live') || '') && !r.headers.get('etag') && !r.headers.get('content-length'), [r.status, r.headers.get('x-site-live'), r.headers.get('etag')]);
}
let llms = await get('/llms.txt');
check('Phase 1: /llms.txt is still text/plain, without the block markers, with the Phase 1 line', /^text\/plain/.test(llms.headers.get('content-type') || '') && !llms.text.includes('booth-phase') && /Phase 1 prices, until 31 January 2027/.test(llms.text));

// An application sent today (Phase 1).
const APPLY = { event: 'delhi', booth: 'Explorer Booth', company: 'Acme AI', website: 'www.acme.example', company_type: 'Startup', revenue: '₹1 to 10 crore', product: 'Acme Vision',
  what: 'Spots defects on a production line', stage: 'Live, with paying customers', users: 'We sell it to other organisations', market: 'India and overseas', industry: 'Manufacturing',
  talk: 'Live defect detection', name: 'Kavya Iyer', designation: 'Founder', email: 'kavya@acme.example', mobile: '98450 12345', city: 'Bengaluru', message: '', source: 'site' };
let r = await hit('POST', '/api/booth-application', APPLY);
await settle(120);
const early = Number(q('SELECT id FROM inquiries ORDER BY id DESC LIMIT 1')[0].id);
const earlyMeta = JSON.parse(q('SELECT metadata FROM inquiries WHERE id = ?', early)[0].metadata);
check('Phase 1: an application stores the Phase 1 price', r.status === 201 && Number(earlyMeta.estimated_total) === 129000, [r.status, earlyMeta.estimated_total]);
db.run("UPDATE inquiries SET created_at = '2027-01-31 18:20:00' WHERE id = ?", [early]); // 31 Jan, 11:50 PM IST

// ---- Phase 2: 1 February 2027, a minute past midnight IST ----
pin('2027-02-01T00:01:00+05:30');
ex = await get('/exhibition');
check('Phase 2: /exhibition says Phase 2 until 31 March, a further 8.7%', /Phase 2 prices end 31 March 2027\./.test(ex.text) && /a further 8\.7%/.test(ex.text) && !/Phase 1 price/.test(ex.text), (ex.text.match(/Phase \d prices end[^<]*/) || [''])[0]);
check('Phase 2: /exhibition prices are 15% up, no base figure left', base(ex.text, '1,48,350') && base(ex.text, '28,750') && base(ex.text, '20,01,000') && !base(ex.text, '1,29,000') && !base(ex.text, '25,000') && !base(ex.text, '17,40,000'));
check('Phase 2: the budget line is still there (pay by 31 March)', /Pay by 31 March 2027/.test(ex.text));
for (const p of ['/government', '/partner', '/delhi-exhibit', '/delhi-floor']) {
  const t = (await get(p)).text;
  const left = [['1,29,000', 129000], ['25,000', 25000], ['48,000', 48000], ['3,87,000', 387000], ['17,40,000', 1740000]].filter(([s, n]) => base(t, s) || new RegExp('"price"\\s*:\\s*"?' + n + '(?![0-9])').test(t));
  check('Phase 2: ' + p + ' shows no Phase 1 booth price', left.length === 0, left.map((x) => x[0]));
}
const floor = (await get('/delhi-floor')).text;
check('Phase 2: the floor\'s booth data carries Phase 2 prices', /"price":"?148350/.test(floor) && /"price":"?28750/.test(floor));
const exhibit = (await get('/delhi-exhibit')).text;
check('Phase 2: the application form says Phase 2 until 31 March', /Phase 2 prices until 31 March 2027\./.test(exhibit));
llms = await get('/llms.txt');
check('Phase 2: /llms.txt has Phase 2 words and prices, no markers', /Phase 2 prices, until 31 March 2027/.test(llms.text) && llms.text.includes('1,48,350') && !llms.text.includes('booth-phase'));

r = await hit('GET', '/api/booth-application/options');
const explorer = (r.json?.booths || []).find((b) => /^Explorer Booth/.test(b.value || b.label || ''));
check('Phase 2: the app form\'s choices show the Phase 2 price, kept 5 minutes at most', r.status === 200 && explorer && /1,48,350/.test(explorer.label) && /max-age=300/.test(r.headers.get('cache-control') || ''), [explorer && explorer.label, r.headers.get('cache-control')]);

// The Phase 1 application, approved in Phase 2: its list price is still Phase 1's.
r = await hit('POST', '/api/admin/delhi-booths/' + early + '/offer', undefined, ADMIN);
r = await hit('GET', '/api/admin/delhi-booths/' + early + '/offer', undefined, ADMIN);
const eSize = (r.json?.sizes || []).find((s) => s.size === 'explorer');
check('Phase 2: the desk prices a Phase 1 application at Phase 1 (129,000)', r.status === 200 && eSize && eSize.price === 129000, eSize);
r = await hit('POST', '/api/admin/delhi-booths/' + early + '/approve', { size: 'explorer', inr: 148350 }, ADMIN);
check('Phase 2: approving a Phase 1 application above its Phase 1 price is refused', r.status === 400 && /list price, Rs 1,29,000/.test(r.json?.error || ''), r.text.slice(0, 200));
r = await hit('POST', '/api/admin/delhi-booths/' + early + '/approve', { size: 'explorer' }, ADMIN);
await settle(120);
let hold = q("SELECT a.amount_inr, a.list_price_inr, a.discount_inr FROM booth_allocations a WHERE a.notes LIKE ?", '[APP-' + early + ']%')[0];
check('Phase 2: approved at the Phase 1 price, no discount shown', r.status === 200 && hold && Number(hold.amount_inr) === 129000 && Number(hold.list_price_inr) === 129000 && Number(hold.discount_inr) === 0, [r.status, hold]);

// An application sent in Phase 2.
r = await hit('POST', '/api/booth-application', { ...APPLY, company: 'Beta Robotics', name: 'Ravi Shah', email: 'ravi@beta.example', mobile: '98200 44556' });
await settle(120);
const late = Number(q('SELECT id FROM inquiries ORDER BY id DESC LIMIT 1')[0].id);
const lateMeta = JSON.parse(q('SELECT metadata FROM inquiries WHERE id = ?', late)[0].metadata);
check('Phase 2: an application stores the Phase 2 price', r.status === 201 && Number(lateMeta.estimated_total) === 148350, lateMeta.estimated_total);
db.run("UPDATE inquiries SET created_at = '2027-01-31 18:31:00' WHERE id = ?", [late]); // 1 Feb, 12:01 AM IST
r = await hit('GET', '/api/admin/delhi-booths/' + late + '/offer', undefined, ADMIN);
const lSize = (r.json?.sizes || []).find((s) => s.size === 'explorer');
check('Phase 2: the desk prices a Phase 2 application at Phase 2 (148,350)', lSize && lSize.price === 148350, lSize);
r = await hit('POST', '/api/admin/delhi-booths/' + late + '/approve', { size: 'explorer', inr: 140000 }, ADMIN);
await settle(120);
hold = q("SELECT a.amount_inr, a.list_price_inr, a.discount_inr FROM booth_allocations a WHERE a.notes LIKE ?", '[APP-' + late + ']%')[0];
check('Phase 2: a lower price agreed by the team keeps the Phase 2 list price, the discount between', r.status === 200 && hold && Number(hold.amount_inr) === 140000 && Number(hold.list_price_inr) === 148350 && Number(hold.discount_inr) === 8350, [r.status, hold]);
r = await hit('GET', '/api/admin/delhi-booths', undefined, ADMIN);
const listed = (r.json?.booths || []).find((b) => b.type_key === 'explorer');
check('Phase 2: Admin\'s floor shows today\'s list price', listed && listed.price === 148350, listed);

// ---- fewer than 60 booths free ----
db.run('DELETE FROM booths WHERE event_id = 2 AND id NOT IN (SELECT booth_id FROM booth_allocations WHERE event_id = 2) AND id NOT IN (SELECT id FROM booths WHERE event_id = 2 ORDER BY id LIMIT 50)');
const free = Number(q("SELECT COUNT(*) AS n FROM booths b WHERE b.event_id = 2 AND NOT EXISTS (SELECT 1 FROM booth_allocations a WHERE a.booth_id = b.id AND a.event_id = 2)")[0].n);
ex = await get('/exhibition');
check('fewer than 60 free: /exhibition says how many are left (' + free + ')', free < 60 && ex.text.includes('Only ' + free + ' booths left on the floor.'), (ex.text.match(/data-booths-left>[^<]*/) || [''])[0]);

// ---- Phase 3: 1 April 2027 ----
pin('2027-04-01T00:00:30+05:30');
ex = await get('/exhibition');
check('Phase 3: no phase deadline words, 25% over Phase 1', !/Phase [123] price/.test(ex.text) && !/data-phase-until="/.test(ex.text) && base(ex.text, '1,61,250') && base(ex.text, '31,250') && !base(ex.text, '1,48,350'));
check('Phase 3: the Mega and Flagship scarcity lines stay', ex.text.includes('Only 2 on the floor') && ex.text.includes('Only 7 on the floor'));
check('Phase 3: the booths-left line stays too (the two holds have lapsed by then)', ex.text.includes('Only ' + (free + 2) + ' booths left on the floor.'), (ex.text.match(/data-booths-left>[^<]*/) || [''])[0]);
llms = await get('/llms.txt');
check('Phase 3: /llms.txt has no phase line and Phase 3 prices', !/rise in phases/.test(llms.text) && llms.text.includes('1,61,250') && !llms.text.includes('booth-phase'));
unpin();

console.log('\n' + passes + ' passed, ' + fails + ' failed');
process.exit(fails ? 1 : 0);
