// The updates list (10 Dec 2026, src/routes/subscribers.ts, migration 0075): the home page's
// "Subscribe for the latest updates" band. On the built worker with real SQLite and the
// production schema (login-world.mjs):
//  - before 0075 runs: joining answers 503 in plain words, Admin shows the command;
//  - an email only: a wrong address and a typo (gmial.com) are refused with the reason;
//  - joining saves the address in lower case with where it came from; nobody is emailed,
//    nothing goes on the Inquiries desk; the same address again is "already";
//  - a filled hidden box (a bot) is answered yes and nothing is kept;
//  - 20 new addresses an hour from one connection, then "too many";
//  - Admin needs the admin key, and lists the counts and the addresses, never the connection;
//  - an unsubscribe link from any of our emails takes the address off; asking again puts it back.
// Run after `npm run build`:  node scripts/verify/smoke-subscribers.mjs
import crypto from 'node:crypto';
import { readFileSync } from 'node:fs';
import { makeWorld, checker, ADMIN, SESSION_SECRET } from './login-world.mjs';
const { check, fails } = checker();

const w = await makeWorld();
const { hit, q, sent } = w;
const IP = (n) => ({ 'CF-Connecting-IP': '203.0.113.' + n });

// ---- before 0075 ----
let r = await hit('POST', '/api/subscribe', { email: 'early@example.com', source: 'home' }, IP(1));
check('before 0075: joining says it opens soon', r.status === 503 && /opens soon/.test(r.json?.error || ''), r.text);
r = await hit('GET', '/api/admin/subscribers', undefined, ADMIN);
check('before 0075: Admin shows the command', r.status === 200 && r.json?.ready === false && /0075_subscribers\.sql/.test(r.json.command || ''), r.text);

w.db.exec(readFileSync(new URL('../../migrations/0075_subscribers.sql', import.meta.url), 'utf8'));
w.db.exec(readFileSync(new URL('../../migrations/0075_subscribers.sql', import.meta.url), 'utf8')); // safe to run twice

// ---- what is refused ----
r = await hit('POST', '/api/subscribe', { email: 'not-an-email' }, IP(1));
check('a wrong address is refused with the reason', r.status === 400 && /name@example\.com/.test(r.json?.error || ''), r.text);
r = await hit('POST', '/api/subscribe', { email: 'asha@gmial.com' }, IP(1));
check('a typo is refused with the fix', r.status === 400 && r.json?.code === 'email_typo' && /gmail\.com/.test(r.json?.error || ''), r.text);
check('nothing kept for those', q('SELECT COUNT(*) AS n FROM subscribers')[0].n === 0, JSON.stringify(q('SELECT * FROM subscribers')));

// ---- joining ----
const inqBefore = q('SELECT COUNT(*) AS n FROM inquiries')[0].n;
r = await hit('POST', '/api/subscribe', { email: '  Asha.Rao@Example.com ', source: 'home' }, IP(1));
check('joining answers yes', r.status === 201 && r.json?.success === true && !r.json.already, r.text);
let row = q("SELECT * FROM subscribers WHERE email = 'asha.rao@example.com'")[0];
check('kept in lower case, from the home page', !!row && row.source === 'home' && !row.unsubscribed_at, JSON.stringify(row));
r = await hit('POST', '/api/subscribe', { email: 'ravi@example.com', source: 'home-hi' }, IP(2));
check('the Hindi page is counted apart', r.status === 201 && q("SELECT source FROM subscribers WHERE email = 'ravi@example.com'")[0]?.source === 'home-hi', r.text);
r = await hit('POST', '/api/subscribe', { email: 'meera@example.com', source: 'somewhere-else' }, IP(2));
check('an unknown source is kept as the home page', q("SELECT source FROM subscribers WHERE email = 'meera@example.com'")[0]?.source === 'home', r.text);
r = await hit('POST', '/api/subscribe', { email: 'asha.rao@example.com' }, IP(3));
check('the same address again is "already", one row', r.status === 200 && r.json?.already === true && q("SELECT COUNT(*) AS n FROM subscribers WHERE email = 'asha.rao@example.com'")[0].n === 1, r.text);
check('nobody is emailed on joining', sent.length === 0, JSON.stringify(sent.map(s => s?.Content?.Subject)));
check('nothing goes on the Inquiries desk', q('SELECT COUNT(*) AS n FROM inquiries')[0].n === inqBefore, '');

// ---- a bot ----
r = await hit('POST', '/api/subscribe', { email: 'bot@example.com', website: 'http://spam.example' }, IP(4));
check('a filled hidden box is answered yes and kept nowhere', r.status === 200 && r.json?.success === true && q("SELECT COUNT(*) AS n FROM subscribers WHERE email = 'bot@example.com'")[0].n === 0, r.text);

// ---- one connection, 20 new an hour ----
let last = null;
for (let i = 0; i < 20; i++) last = await hit('POST', '/api/subscribe', { email: 'flood' + i + '@example.com' }, IP(9));
check('20 new from one connection are kept', last.status === 201 && q("SELECT COUNT(*) AS n FROM subscribers WHERE ip = '203.0.113.9'")[0].n === 20, last.text);
r = await hit('POST', '/api/subscribe', { email: 'flood20@example.com' }, IP(9));
check('the 21st in the hour is "too many"', r.status === 429 && /Too many/.test(r.json?.error || ''), r.text);
r = await hit('POST', '/api/subscribe', { email: 'other@example.com' }, IP(10));
check('another connection still joins', r.status === 201, r.text);

// ---- Admin ----
r = await hit('GET', '/api/admin/subscribers');
check('Admin needs the admin key', r.status === 401, r.status + ' ' + r.text);
r = await hit('GET', '/api/admin/subscribers', undefined, ADMIN);
const total = q('SELECT COUNT(*) AS n FROM subscribers')[0].n;
check('Admin lists the counts and every address, newest first', r.status === 200 && r.json?.ready === true && r.json.active === total && r.json.total === total && r.json.week === total
  && r.json.rows.length === total && r.json.rows[0].email === 'other@example.com', r.text.slice(0, 300));
check('the list never carries the connection', !r.text.includes('203.0.113') && !('ip' in (r.json?.rows?.[0] || {})), r.text.slice(0, 200));

// ---- unsubscribe, and back ----
const email = 'asha.rao@example.com';
const t = crypto.createHmac('sha256', SESSION_SECRET).update('unsubscribe:' + email).digest('hex').slice(0, 32);
r = await hit('GET', '/unsubscribe?e=' + encodeURIComponent(email) + '&t=' + t);
row = q('SELECT * FROM subscribers WHERE email = ?', email)[0];
check('an unsubscribe link takes the address off the list', r.status === 200 && /unsubscribed/i.test(r.text) && !!row?.unsubscribed_at, r.status + ' ' + JSON.stringify(row));
r = await hit('GET', '/unsubscribe?e=' + encodeURIComponent('ravi@example.com') + '&t=' + 'f'.repeat(32));
check('a wrong link changes nothing', !q("SELECT unsubscribed_at FROM subscribers WHERE email = 'ravi@example.com'")[0].unsubscribed_at, r.text.slice(0, 120));
r = await hit('GET', '/api/admin/subscribers', undefined, ADMIN);
check('Admin counts the one who left', r.json?.active === total - 1 && r.json.left === 1 && r.json.rows.some(x => x.email === email && x.unsubscribed_at), r.text.slice(0, 200));
r = await hit('POST', '/api/subscribe', { email }, IP(11));
check('asking again puts them back on the list', r.status === 200 && r.json?.success === true && !q('SELECT unsubscribed_at FROM subscribers WHERE email = ?', email)[0].unsubscribed_at, r.text);

console.log(fails() ? `\n${fails()} FAILED` : '\nall passed');
process.exit(fails() ? 1 : 0);
