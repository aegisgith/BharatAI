// Exhibitors email attendees (8 Dec 2026, src/routes/exhibitor-mail.ts, migration 0073).
// The organiser: IDFC FIRST Bank and the other exhibitors reach attendees "in their account",
// "we can limit no of emails they can send", "interface where they can send emails to selected
// contacts". On the built worker with real SQLite and the production schema (login-world.mjs):
//  - only a signed-in exhibitor account; the same company on two rows is one company (one
//    limit, one history); a plain company gets { eligible: false }; an app sign-in is not enough;
//  - before 0073 runs: the tab says not switched on, nothing is written;
//  - the list never carries an address; it leaves out the unsubscribed, "no" to updates, panel
//    only, the team, mobile-only guests, the company's own team, the other edition; filters work;
//  - the draft rules; preview; a test to the account, not counted;
//  - From carries the writer's name ("Priya Menon from IDFC FIRST Bank via Bharat AI
//    Innovation"); Reply-To the account, or another address only once a 6-digit code emailed
//    to it is typed in (wrong codes, too many codes, another company cannot use it);
//  - 20 a day for a company (here 2): the rest goes the next day, and a company at its day
//    limit holds nobody else up;
//  - the limit (default and per company), the same company once in 30 days, the week's cap;
//  - review: waits, the team is told; approve -> the clock sends under the company's name from
//    our address, Reply-To the exhibitor, a greeting with the title, the stop links; send back
//    with a note -> nothing sent, not counted; the exhibitor's own Stop;
//  - the stop links: signed, a GET changes nothing, POST stops one company or all;
//  - review off; an interrupted send is never sent twice; Admin needs the admin key.
//  - review is OFF unless Admin ticks it (10 Dec 2026: "let exhibitors start sending emails").
//  - "Suggested for you" (10 Dec 2026): booth, product question, meeting and connection with
//    the team first, then sector, interests, buying, seniority, came, active; an earlier
//    edition found by email; never the private "Interested" tap, the blocked, the unsubscribed,
//    or someone the company just emailed; never an address.
//  - the how-to email (10 Dec 2026, Admin -> Exhibitor emails, "Tell exhibitors how to use it"):
//    one a company to its booth contact, Admin only, preview with the live numbers, sent once
//    unless "again", logged; its button signs in and lands on Email attendees (go=mail).
//  - only a company's first email is read (10 Dec 2026, the default): it waits and the team is
//    told why; once one is approved the next go straight out; Admin can choose all or none.
//  - "Who do you want to reach?": sectors, kinds of people, seniority and job title words,
//    saved for the company, checked, and first in its suggestions with the reason said.
//  - opened and clicked: the email sent by the clock carries a 1x1 picture and its button goes
//    through /exh-mail/go; a test and a preview do not; signed; a mail scanner is not counted;
//    a company sees totals only, from 5 people; Admin always.
// Run after `npm run build`:  node scripts/verify/smoke-exhibitor-mail.mjs
import crypto from 'node:crypto';
import { readFileSync } from 'node:fs';
import { makeWorld, checker, ADMIN, CRON } from './login-world.mjs';
const { check, fails } = checker();

// The clock sends 9 am to 9 pm in India: pin "now" to noon IST today for the worker.
const realNow = Date.now;
const noon = new Date(); noon.setUTCHours(6, 30, 0, 0);
let shift = noon.getTime() - realNow();
Date.now = () => realNow() + shift;

const MP = 'smoke-mp';
const W = await makeWorld({ extraEnv: { MP_SESSION_SECRET: MP } });
const { hit, q, as, db, sent } = W;
const mpAs = (id) => ({ Cookie: 'mp_session=' + id + '.' + crypto.createHmac('sha256', MP).update(String(id)).digest('hex') });

// ---- seed ----
db.run("INSERT INTO events (id, title, start_date, end_date) VALUES (2, 'Bharat AI Delhi', '2027-07-28', '2027-07-29')");
db.run('ALTER TABLE attendees ADD COLUMN attendee_type TEXT');
db.run('CREATE TABLE exhibitor_team (id INTEGER PRIMARY KEY AUTOINCREMENT, exhibitor_id INTEGER, event_id INTEGER, attendee_id INTEGER)');
db.run('CREATE TABLE exhibitor_leads (id INTEGER PRIMARY KEY AUTOINCREMENT, event_id INTEGER, exhibitor_id INTEGER, attendee_id INTEGER)');
const exhibitor = (id, name, ev = 1) => db.run('INSERT INTO exhibitors (id, event_id, company_name, contact_email) VALUES (?, ?, ?, ?)', [id, ev, name, 'spoc' + id + '@ex.test']);
const account = (id, name, exId, email) => db.run("INSERT INTO mp_companies (id, company_name, email, password_hash, exhibitor_id) VALUES (?, ?, ?, '', ?)", [id, name, email || 'acct' + id + '@ex.test', exId]);
exhibitor(1, 'IDFC FIRST Bank'); exhibitor(2, 'IDFC FIRST Bank'); exhibitor(3, 'Other AI'); exhibitor(4, 'Delhi Co', 2);
account(10, 'IDFC FIRST Bank', 2, 'priya@idfc.test'); account(11, 'IDFC FIRST Bank', 1, 'raj@idfc.test');
account(12, 'Other AI', 3, 'sam@other.test'); account(13, 'Delhi Co', 4); account(19, 'Just A Company', null);
const person = (id, o = {}) => {
  const r = { id, event_id: 1, name: 'Person ' + id, email: 'p' + id + '@example.com', badge_type: 'Visitor Pass', payment_status: 'paid', main_event: 1, ...o };
  const k = Object.keys(r);
  db.run(`INSERT INTO attendees (${k.join(', ')}) VALUES (${k.map(() => '?').join(', ')})`, k.map(x => r[x]));
  return id;
};
const ASHA = person(501, { name: 'Asha Rao', attendee_type: 'startup', industry: 'Software & SaaS', city: 'Mumbai', job_title: 'Founder', company: 'Rao Labs' });
const RAVI = person(502, { name: 'Ravi Kumar', industry: 'Startup / Early stage', city: 'Bengaluru' });
const MEENA = person(503, { name: 'Meena Shah', attendee_type: 'corporate', city: 'Pune', job_title: 'CTO', company: 'Shah Steel' });
person(504, { name: 'Unsub Person', unsubscribed_at: '2026-11-01 10:00:00' });
person(505, { name: 'Said No', marketing_consent: 0 });
person(506, { name: 'Panel Only', main_event: 0 });
person(507, { name: 'Anita Team', badge_type: 'Organiser', email: 'anita.r@bharataiinnovation.com' });
person(508, { name: 'Mobile Guest', email: 'wa919812345678@no-email.invalid' });
const OWN = person(509, { name: 'Idfc Staffer' });
const LEAD = person(510, { name: 'Lead Person', attendee_type: 'corporate' });
const DELHI = person(511, { name: 'Delhi Person', event_id: 2 });
const KAVITA = person(512, { name: 'Dr. Kavita Shah', attendee_type: 'startup' });
const NEHA = person(513, { name: 'Neha Joshi', attendee_type: 'startup' });
db.run('INSERT INTO exhibitor_team (exhibitor_id, event_id, attendee_id) VALUES (2, 1, ?)', [OWN]);
db.run('INSERT INTO exhibitor_leads (event_id, exhibitor_id, attendee_id) VALUES (1, 1, ?)', [LEAD]);
const BASE = '/api/mp/dashboard/mail';
const ourMail = () => sent.filter(p => / via Bharat AI Innovation </.test(p?.Content?.From || ''));
const toOf = (p) => (p?.Recipients?.To || [])[0];
const draft = (o = {}) => ({ subject: 'Banking made for AI startups', body: 'We run a banking programme for AI startups: an account in a day and credit lines that grow with you.', link_url: 'https://www.idfcfirstbank.com/startups', link_label: 'See the offer', sign_name: 'Priya Menon', sign_title: 'Head, Startup Banking', ...o });

// ---- who may, and before 0073 ----
let r = await hit('GET', BASE);
check('nobody signed in: 401', r.status === 401, r.status);
r = await hit('GET', BASE, undefined, mpAs(19));
check('a company with no exhibitor: not eligible, so no tab', r.status === 200 && r.json?.eligible === false, r.text);
r = await hit('GET', BASE, undefined, as(ASHA));
check('an app sign-in does not open it', r.status === 401, r.status);
r = await hit('GET', BASE, undefined, mpAs(10));
check('before 0073: eligible, not switched on yet', r.status === 200 && r.json?.eligible === true && r.json.ready === false && /not switched on/.test(r.json.message || ''), r.text);
r = await hit('POST', BASE, { ...draft(), to: [ASHA] }, mpAs(10));
check('and nothing can be sent', r.status === 503, r.status);
r = await hit('GET', '/api/admin/exh-mail', undefined, ADMIN);
check('Admin says how to switch it on', r.status === 200 && r.json?.ready === false && /0073/.test(r.json.message || ''), r.text);

db.exec(readFileSync(new URL('../../migrations/0073_exhibitor_mail.sql', import.meta.url), 'utf8'));

// ---- the overview ----
r = await hit('GET', BASE, undefined, mpAs(10));
const o = r.json || {};
check('the company, its edition, the default limit 50, its FIRST email is read by default, replies to the account', r.status === 200 && o.ready === true && o.company === 'IDFC FIRST Bank' && o.limit === 50 && o.used === 0 && o.left === 50 && o.review === true && o.review_first === true && o.reply_to === 'priya@idfc.test' && /Mumbai/.test(o.event), r.text);
check('20 a day, none today; replies can go to the account; it goes from our address', o.day_limit === 20 && o.sent_today === 0 && o.still_to_go === 0 && JSON.stringify(o.reply_options) === '["priya@idfc.test"]' && /@bharataiinnovation\.com$/.test(o.from_email || ''), r.text);
check('the "who" choices start with Startups', (o.who || [])[0]?.key === 'startup' && (o.who || [])[0]?.label === 'Startups', JSON.stringify(o.who));

// ---- the list ----
r = await hit('GET', BASE + '/people', undefined, mpAs(10));
const ids = (r.json?.people || []).map(p => p.id);
check('the list: people of the edition who may be emailed', r.status === 200 && [ASHA, RAVI, MEENA, LEAD, KAVITA, NEHA].every(i => ids.includes(i)), JSON.stringify(ids));
check('never the unsubscribed, a "no", panel only, the team, a mobile-only guest, their own team, Delhi', [504, 505, 506, 507, 508, OWN, DELHI].every(i => !ids.includes(i)), JSON.stringify(ids));
check('no address or number anywhere in it', !/@|mobile|"email"/.test(r.text), r.text.slice(0, 200));
check('their booth lead comes first, marked', ids[0] === LEAD && r.json.people[0].lead === true, JSON.stringify(r.json?.people?.[0]));
check('no count of the audience', !('total' in (r.json || {})) && !('count' in (r.json || {})), Object.keys(r.json || {}).join(','));
const pick = async (query) => ((await hit('GET', BASE + '/people?' + query, undefined, mpAs(10))).json?.people || []).map(p => p.id).sort();
check('Startups: "I am a startup founder" or the startup sector', JSON.stringify(await pick('who=startup')) === JSON.stringify([ASHA, RAVI, KAVITA, NEHA].sort()), JSON.stringify(await pick('who=startup')));
check('search by name, job or company', JSON.stringify(await pick('q=shah%20steel')) === JSON.stringify([MEENA]), JSON.stringify(await pick('q=shah%20steel')));
check('city', JSON.stringify(await pick('city=pune')) === JSON.stringify([MEENA]));
check('only their leads', JSON.stringify(await pick('leads=1')) === JSON.stringify([LEAD]));
r = await hit('GET', BASE + '/people', undefined, mpAs(13));
check('a Delhi exhibitor sees Delhi registrants only', JSON.stringify((r.json?.people || []).map(p => p.id)) === JSON.stringify([DELHI]), r.text);
r = await hit('POST', BASE + '/match', { who: 'startup' }, mpAs(10));
check('"everyone who matches" gives their ids, up to the limit', r.status === 200 && r.json.ids.length === 4 && r.json.left === 50, r.text);

// ---- the draft ----
const bad = async (o, re, label) => { const x = await hit('POST', BASE + '/test', draft(o), mpAs(10)); check(label, x.status === 400 && re.test(x.json?.error || ''), x.status + ' ' + x.text); };
await bad({ subject: 'Hi' }, /subject/, 'a subject is needed');
await bad({ body: 'Too short.' }, /message/, 'a message of some length');
await bad({ link_url: 'http://idfc.test/x' }, /https/, 'a link must be https');
await bad({ link_url: 'javascript:alert(1)' }, /https/, 'never javascript:');
await bad({ sign_name: '' }, /your name/, 'the sender\'s name is needed');
r = await hit('POST', BASE + '/preview', draft(), mpAs(10));
check('preview: from the writer at the company via us, replies to the account, greeting, button, stop words', r.status === 200 && r.json.from === 'Priya Menon from IDFC FIRST Bank via Bharat AI Innovation' && r.json.reply_to === 'priya@idfc.test'
  && /Dear Asha,/.test(r.json.html) && /See the offer/.test(r.json.html) && /Opens idfcfirstbank\.com/.test(r.json.html) && /Stop emails from IDFC FIRST Bank/.test(r.json.html), r.text.slice(0, 300));
r = await hit('POST', BASE + '/preview', draft({ body: '<script>alert(1)</script> and enough words to be long enough here.' }), mpAs(10));
check('what they type is shown as text, never as HTML', !/<script>/.test(r.json?.html || '') && /&lt;script&gt;/.test(r.json?.html || ''));
const before = sent.length;
r = await hit('POST', BASE + '/test', draft(), mpAs(10));
const t = sent[sent.length - 1];
check('a test goes to the account only, marked [Test], replies to them', r.status === 200 && sent.length === before + 1 && toOf(t) === 'priya@idfc.test' && t.Content.Subject === '[Test] Banking made for AI startups' && t.Content.ReplyTo === 'priya@idfc.test', JSON.stringify(t?.Content?.Subject));
r = await hit('GET', BASE, undefined, mpAs(10));
check('and it is not counted', r.json?.used === 0, r.text);

// ---- where replies go ----
const codeMails = () => sent.filter(p => /^Your code for replies: \d{6}$/.test(p?.Content?.Subject || ''));
const codeFor = (email) => ((codeMails().filter(p => toOf(p) === email).pop()?.Content?.Subject || '').match(/(\d{6})$/) || [])[1];
const NEW = 'priya.menon@idfc.test';
r = await hit('POST', BASE + '/reply-to', { email: 'not an address' }, mpAs(10));
check('a reply address must be a full address', r.status === 400 && /full email address/.test(r.json?.error || ''), r.text);
r = await hit('POST', BASE + '/reply-to', { email: 'Priya@IDFC.test' }, mpAs(10));
check('the account\'s own address needs no code', r.status === 200 && r.json.verified === true && codeMails().length === 0, r.text);
r = await hit('POST', BASE + '/test', { ...draft(), reply_to: NEW }, mpAs(10));
check('an address not yet confirmed cannot be used for a test', r.status === 400 && /confirm/.test(r.json?.error || ''), r.text);
r = await hit('POST', BASE, { ...draft(), to: [ASHA], reply_to: NEW }, mpAs(10));
check('or for an email', r.status === 400 && /confirm/.test(r.json?.error || ''), r.text);
r = await hit('POST', BASE + '/preview', { ...draft(), reply_to: NEW }, mpAs(10));
check('the preview says so', r.status === 200 && /confirm/.test(r.json?.warning || ''), r.text.slice(0, 200));
r = await hit('POST', BASE + '/reply-to', { email: 'Priya.Menon@IDFC.test' }, mpAs(10));
check('another address: a code is emailed to it (and only to it)', r.status === 200 && r.json.sent === true && r.json.email === NEW && codeMails().length === 1 && toOf(codeMails()[0]) === NEW && /IDFC FIRST Bank/.test(codeMails()[0].Content.Body[0].Content), r.text);
const hashRow = q('SELECT code_hash FROM exh_mail_reply WHERE email = ?', NEW)[0] || {};
check('the code is kept only as a hash', String(hashRow.code_hash || '').length === 32 && !String(hashRow.code_hash).includes(codeFor(NEW)), JSON.stringify(hashRow));
r = await hit('POST', BASE + '/reply-to', { email: NEW }, mpAs(10));
check('asking again at once: wait a minute', r.status === 429 && codeMails().length === 1, r.text);
const wrong = String((Number(codeFor(NEW)) + 1) % 1000000).padStart(6, '0');
r = await hit('POST', BASE + '/reply-to/verify', { email: NEW, code: wrong }, mpAs(10));
check('a wrong code is refused', r.status === 400 && /not right/.test(r.json?.error || ''), r.text);
r = await hit('POST', BASE + '/reply-to/verify', { email: NEW, code: codeFor(NEW) }, mpAs(12));
check('another company cannot use the code', r.status === 400, r.text);
r = await hit('POST', BASE + '/reply-to/verify', { email: NEW, code: codeFor(NEW) }, mpAs(10));
check('the right code confirms it; both addresses can be chosen', r.status === 200 && r.json.verified === true && JSON.stringify(r.json.reply_options) === JSON.stringify(['priya@idfc.test', NEW]), r.text);
r = await hit('GET', BASE, undefined, mpAs(11));
check('the company\'s other account can choose it too, its own address first', JSON.stringify(r.json?.reply_options) === JSON.stringify(['raj@idfc.test', NEW]), JSON.stringify(r.json?.reply_options));
r = await hit('POST', BASE + '/test', { ...draft({ subject: 'Other AI test' }), reply_to: NEW }, mpAs(12));
check('another company cannot send with it', r.status === 400, r.text);
const X = 'x@idfc.test';
await hit('POST', BASE + '/reply-to', { email: X }, mpAs(10));
for (let i = 0; i < 5; i++) await hit('POST', BASE + '/reply-to/verify', { email: X, code: String((Number(codeFor(X)) + 1 + i) % 1000000).padStart(6, '0') }, mpAs(10));
r = await hit('POST', BASE + '/reply-to/verify', { email: X, code: codeFor(X) }, mpAs(10));
check('after five wrong codes even the right one needs a new code', r.status === 429 && /new code/.test(r.json?.error || ''), r.text);
for (const e of ['a1@idfc.test', 'a2@idfc.test', 'a3@idfc.test']) await hit('POST', BASE + '/reply-to', { email: e }, mpAs(10));
r = await hit('POST', BASE + '/reply-to', { email: 'a4@idfc.test' }, mpAs(10));
check('five codes a day for a company', r.status === 429 && /5 codes today/.test(r.json?.error || '') && codeMails().length === 5, r.text);

// ---- sending to people: review ----
r = await hit('PUT', '/api/admin/exh-mail/settings', { review: true }, ADMIN);
check('Admin ticks "Read each email before it goes"', r.status === 200 && r.json.review === true, r.text);
const alerts = () => sent.filter(p => /wants to email/.test(p?.Content?.Subject || ''));
r = await hit('POST', BASE, { ...draft(), to: [ASHA, RAVI, KAVITA, 504, 99999, DELHI], reply_to: NEW }, mpAs(10));
const m1 = r.json?.mail;
check('sent for review: only the three who may be emailed', r.status === 200 && m1?.status === 'review' && m1.total === 3 && r.json.left_out.not_available === 3 && r.json.left === 47, r.text);
check('the team is told, once', alerts().length === 1 && /IDFC FIRST Bank wants to email 3 attendees/.test(alerts()[0].Content.Subject), JSON.stringify(alerts().map(a => a.Content.Subject)));
check('the log names the company', W.rows('exh_mail.submit', m1?.id).some(x => x.actor === 'IDFC FIRST Bank' && x.actor_kind === 'exhibitor'));
r = await hit('GET', BASE, undefined, mpAs(11));
check('the company\'s other account (other row) sees the same email and the same count', r.json?.used === 3 && r.json.mails?.[0]?.id === m1?.id, r.text);
r = await hit('GET', BASE + '/' + m1.id, undefined, mpAs(12));
check('another company cannot open it', r.status === 404);
r = await hit('POST', BASE + '/' + m1.id + '/cancel', {}, mpAs(12));
check('or stop it', r.status === 404);
r = await hit('POST', BASE, { ...draft(), to: [ASHA] }, mpAs(11));
check('the same company to the same person again: refused (once in 30 days)', r.status === 409 && r.json.left_out.emailed_recently === 1, r.text);
r = await hit('GET', BASE + '/people', undefined, mpAs(10));
check('and the list shows them as emailed', (r.json?.people || []).find(p => p.id === ASHA)?.emailed?.length === 10, JSON.stringify((r.json?.people || []).find(p => p.id === ASHA)));

const tick = () => hit('POST', '/api/cron/tick', {}, CRON);
let n0 = ourMail().length;
r = await tick();
check('nothing goes before it is approved', ourMail().length === n0 && r.json?.exhibitor_mail?.sent === 0, JSON.stringify(r.json?.exhibitor_mail));

// ---- the limit ----
r = await hit('PUT', '/api/admin/exh-mail/limit', { key: 1, limit: 4 }, ADMIN);
check('Admin sets IDFC\'s limit (its key is its first row)', r.status === 200 && r.json.limit === 4, r.text);
r = await hit('POST', BASE, { ...draft(), to: [MEENA, LEAD] }, mpAs(10));
check('over the limit: refused, says how many are left', r.status === 409 && r.json.left === 1 && /1 more person/.test(r.json.error), r.text);
r = await hit('PUT', '/api/admin/exh-mail/limit', { key: 1, limit: 500 }, ADMIN);
check('raised to 500', r.json?.limit === 500);

// ---- approve and send ----
r = await hit('POST', '/api/admin/exh-mail/' + m1.id + '/approve', {}, ADMIN);
check('approved', r.status === 200 && r.json.ok === true, r.text);
check('the exhibitor is told it is on its way', sent.some(p => toOf(p) === 'priya@idfc.test' && /on its way/.test(p.Content.Subject)));
r = await hit('POST', '/api/admin/exh-mail/' + m1.id + '/approve', {}, ADMIN);
check('approving twice does nothing', r.status === 409);
n0 = ourMail().length;
r = await tick();
const got = ourMail().slice(n0);
check('the clock sends all three', r.json?.exhibitor_mail?.sent === 3 && got.length === 3, JSON.stringify(r.json?.exhibitor_mail));
const kav = got.find(p => toOf(p) === 'p512@example.com');
check('each to its own person, from our address with the writer\'s name, replies to the confirmed address', got.every(p => /^Priya Menon from IDFC FIRST Bank via Bharat AI Innovation <[^>]+@bharataiinnovation\.com>$/.test(p.Content.From) && p.Content.ReplyTo === NEW && p.Recipients.To.length === 1 && !p.Recipients.BCC), JSON.stringify(got.map(p => [p.Content.From, p.Content.ReplyTo])));
check('the greeting keeps the title', /Dear Dr\. Kavita,/.test(kav?.Content?.Body?.[0]?.Content || ''), (kav?.Content?.Body?.[0]?.Content || '').slice(0, 100));
const html = kav?.Content?.Body?.[0]?.Content || '';
const stopAll = (kav?.Content?.Headers?.['List-Unsubscribe'] || '').replace(/^<|>$/g, '');
check('one-click stop of all exhibitor emails in the headers, and both stop links in the email', /\/exh-mail\/stop\?a=512&x=0&t=[0-9a-f]{32}$/.test(stopAll) && kav.Content.Headers['List-Unsubscribe-Post'] === 'List-Unsubscribe=One-Click' && /a=512&amp;x=1&amp;t=/.test(html), stopAll);
check('no other attendee\'s address in any of them', got.every(p => !/p50[0-9]@|p51[0-9]@/.test((p.Content.Body[0].Content || '').replace(toOf(p), ''))));
r = await hit('GET', BASE, undefined, mpAs(10));
check('the email shows as sent to 3', r.json?.mails?.[0]?.status === 'sent' && r.json.mails[0].sent === 3 && r.json.used === 3, JSON.stringify(r.json?.mails?.[0]));

// ---- the week's cap, across companies ----
r = await hit('PUT', '/api/admin/exh-mail/settings', { person_week: 1, review: false }, ADMIN);
check('Admin: one exhibitor email a person a week, review off', r.status === 200 && r.json.person_week === 1 && r.json.review === false, r.text);
r = await hit('POST', BASE, { ...draft({ subject: 'Other AI says hello' }), to: [RAVI, MEENA] }, mpAs(12));
check('another company: Ravi had his one this week, so only Meena; review off goes straight out', r.status === 200 && r.json.mail.total === 1 && r.json.left_out.enough_this_week === 1 && r.json.mail.status === 'sending', r.text);
n0 = ourMail().length; await tick();
check('and it is sent at once, from Other AI', ourMail().length === n0 + 1 && toOf(ourMail()[n0]) === 'p503@example.com' && /^Priya Menon from Other AI via/.test(ourMail()[n0].Content.From) && ourMail()[n0].Content.ReplyTo === 'sam@other.test');
await hit('PUT', '/api/admin/exh-mail/settings', { person_week: 2, review: true }, ADMIN);

// ---- the stop links ----
const sig = (a, x) => (html.match(new RegExp('a=' + a + '&amp;x=' + x + '&amp;t=([0-9a-f]{32})')) || [])[1];
r = await hit('GET', '/exh-mail/stop?a=512&x=1&t=' + sig(512, 1));
check('a stop link opens a page with two buttons and changes nothing', r.status === 200 && /Stop emails from IDFC FIRST Bank/.test(r.text) && /Stop all exhibitor emails/.test(r.text) && q('SELECT COUNT(*) AS n FROM exh_mail_stop')[0].n === 0, r.status);
r = await hit('GET', '/exh-mail/stop?a=513&x=1&t=' + sig(512, 1));
check('a link signed for someone else does not work', r.status === 400);
r = await hit('POST', '/exh-mail/stop?a=512&x=1&t=' + sig(512, 1));
check('stop IDFC only', r.status === 200 && /not get emails from IDFC FIRST Bank/.test(r.text) && q('SELECT * FROM exh_mail_stop WHERE attendee_id = 512 AND exhibitor_id = 1').length === 1);
r = await hit('POST', stopAll.replace(/^https:\/\/[^/]+/, ''));
check('one-click stop of all exhibitors (as a mailbox does it)', r.status === 200 && q('SELECT * FROM exh_mail_stop WHERE attendee_id = 512 AND exhibitor_id = 0').length === 1);
r = await hit('GET', BASE + '/people?who=startup', undefined, mpAs(12));
check('and nobody lists them any more', !(r.json?.people || []).some(p => p.id === KAVITA), r.text);

// ---- send back with a note ----
r = await hit('POST', BASE, { ...draft({ subject: 'Second note to Neha' }), to: [NEHA] }, mpAs(10));
const m2 = r.json?.mail;
check('waits for review again', m2?.status === 'review', r.text);
r = await hit('POST', '/api/admin/exh-mail/' + m2.id + '/reject', { note: '' }, ADMIN);
check('sending back needs a note', r.status === 400);
r = await hit('POST', '/api/admin/exh-mail/' + m2.id + '/reject', { note: 'Please take out the rate of interest.' }, ADMIN);
check('sent back', r.status === 200);
check('the exhibitor gets the note', sent.some(p => toOf(p) === 'priya@idfc.test' && /needs a change/.test(p.Content.Subject) && /rate of interest/.test(p.Content.Body[0].Content)));
n0 = ourMail().length; await tick();
check('nothing went to Neha', ourMail().length === n0);
r = await hit('GET', BASE, undefined, mpAs(10));
check('and it does not count', r.json?.used === 3 && r.json.mails[0].status === 'rejected' && r.json.mails[0].review_note === 'Please take out the rate of interest.', JSON.stringify(r.json?.mails?.[0]));

// ---- the exhibitor stops its own ----
r = await hit('POST', BASE, { ...draft({ subject: 'Third try' }), to: [NEHA] }, mpAs(10));
const m3 = r.json?.mail;
check('Neha can be chosen again after a sent-back email', r.status === 200 && m3?.total === 1, r.text);
r = await hit('POST', BASE + '/' + m3.id + '/cancel', {}, mpAs(10));
check('the exhibitor stops it', r.status === 200 && q('SELECT status FROM exh_mail WHERE id = ?', m3.id)[0].status === 'cancelled');
r = await hit('POST', '/api/admin/exh-mail/' + m3.id + '/approve', {}, ADMIN);
check('and it cannot be approved after', r.status === 409);

// ---- an interrupted send is never sent twice ----
r = await hit('POST', BASE, { ...draft({ subject: 'Fourth' }), to: [NEHA] }, mpAs(10));
const m4 = r.json?.mail;
await hit('POST', '/api/admin/exh-mail/' + m4.id + '/approve', {}, ADMIN);
db.run("UPDATE exh_mail_to SET status = 'sending', sent_at = datetime('now', '-20 minutes') WHERE mail_id = ?", [m4.id]);
n0 = ourMail().length; await tick();
check('a row left half-sent is marked, not sent again', ourMail().length === n0 && q('SELECT status FROM exh_mail_to WHERE mail_id = ?', m4.id)[0].status === 'failed');

// ---- Admin ----
r = await hit('GET', '/api/admin/exh-mail');
check('Admin needs the admin key', r.status === 401);
r = await hit('GET', '/api/admin/exh-mail', undefined, ADMIN);
const idfc = (r.json?.companies || []).find(x => x.key === 1);
check('Admin: IDFC once (two rows), two accounts, its limit and use', r.status === 200 && idfc && idfc.accounts === 2 && idfc.limit === 500 && idfc.custom === true && idfc.used === 3 && !(r.json.companies || []).some(x => x.key === 2), JSON.stringify(idfc));
r = await hit('GET', '/api/admin/exh-mail/' + m1.id, undefined, ADMIN);
check('Admin reads an email with who it went to, from whom and where replies go', r.status === 200 && r.json.people.length === 3 && /Banking made for AI startups/.test(r.json.mail.subject) && r.json.mail.from === 'Priya Menon from IDFC FIRST Bank via Bharat AI Innovation' && r.json.mail.reply_to === NEW, r.text.slice(0, 200));

// ---- 20 a day for a company (here 2), the next day ----
shift += 86400000;
r = await hit('PUT', '/api/admin/exh-mail/settings', { day_limit: 2, review: false }, ADMIN);
check('Admin sets emails a company may send in a day', r.status === 200 && r.json.day_limit === 2, r.text);
r = await hit('PUT', '/api/admin/exh-mail/settings', { day_limit: 0 }, ADMIN);
check('never 0', r.status === 400, r.text);
const fresh = [520, 521, 522, 523, 524].map(i => person(i, { name: 'Fresh ' + i, attendee_type: 'startup' }));
r = await hit('POST', BASE, { ...draft({ subject: 'Other AI to three' }), to: fresh.slice(0, 3) }, mpAs(12));
check('three people at two a day: about two days', r.status === 200 && r.json.mail.total === 3 && r.json.days === 2 && r.json.day_limit === 2, r.text);
r = await hit('POST', BASE, { ...draft({ subject: 'IDFC to one' }), to: [fresh[3]] }, mpAs(10));
check('IDFC sends one at the same time', r.status === 200 && r.json.mail.status === 'sending', r.text);
n0 = ourMail().length; r = await tick();
const batch = ourMail().slice(n0);
check('the clock sends two for Other AI and IDFC\'s one: a company at its day limit holds nobody up', batch.filter(p => /from Other AI/.test(p.Content.From)).length === 2 && batch.some(p => toOf(p) === 'p523@example.com') && batch.length === 3 && r.json?.exhibitor_mail?.waiting_for_tomorrow === true, JSON.stringify(r.json?.exhibitor_mail));
r = await hit('POST', BASE, { ...draft({ subject: 'IDFC to one more' }), to: [fresh[4]] }, mpAs(10));
n0 = ourMail().length; r = await tick();
check('a minute later: nothing more for Other AI, IDFC\'s second goes', ourMail().length === n0 + 1 && toOf(ourMail()[n0]) === 'p524@example.com', JSON.stringify(r.json?.exhibitor_mail));
r = await hit('GET', BASE, undefined, mpAs(12));
check('Other AI\'s dashboard: 2 today, 1 still to go', r.json?.sent_today === 2 && r.json.still_to_go === 1 && r.json.day_limit === 2 && r.json.mails?.[0]?.status === 'sending' && r.json.mails[0].waiting === 1, JSON.stringify([r.json?.sent_today, r.json?.still_to_go, r.json?.mails?.[0]]));
shift += 86400000;
n0 = ourMail().length; r = await tick();
check('the next day the last one goes and the email is finished', ourMail().length === n0 + 1 && /from Other AI/.test(ourMail()[n0].Content.From) && q("SELECT status FROM exh_mail WHERE subject = 'Other AI to three'")[0].status === 'sent', JSON.stringify(r.json?.exhibitor_mail));
await hit('PUT', '/api/admin/exh-mail/settings', { day_limit: 20, review: true }, ADMIN);

// ---- "Suggested for you" ----
db.run('CREATE TABLE IF NOT EXISTS net_interest (id INTEGER PRIMARY KEY AUTOINCREMENT, event_id INTEGER, from_id INTEGER, to_id INTEGER)');
db.run('CREATE TABLE IF NOT EXISTS net_blocks (id INTEGER PRIMARY KEY AUTOINCREMENT, blocker_id INTEGER, blocked_id INTEGER)');
const S = (id, o = {}) => person(id, { name: 'Sugg ' + id, ...o });
const BOOTH = S(601, { industry: 'Healthcare & Hospitals' });
const MEET = S(602);
const CONN = S(603);
const ENQ = S(604, { email: 'enq604@example.com' });
const SECTOR = S(605, { industry: 'Banking & Financial Services' });
const INTEREST = S(606, { interests: 'Payments, fintech, cricket' });
const BUYER = S(607, { networking_goals: 'buying,learning' });
const FOUNDER = S(608, { job_title: 'Co-founder & CEO' });
const VP = S(609, { job_title: 'Vice President, Sales' });
const STUDENT = S(610, { job_title: 'Student' });
const TAPPED = S(611);
const BLOCKER = S(612, { name: 'Blocker Person' });
const CAME = S(613, { checked_in_at: '2026-11-20 10:00:00' });
const ACTIVE = S(614, { last_login_at: new Date(realNow()).toISOString().replace('T', ' ').slice(0, 19) });
const UNSUB = S(615, { unsubscribed_at: '2026-11-01 10:00:00', industry: 'Healthcare & Hospitals' });
const LIKE = S(616, { industry: 'Healthcare & Hospitals' });
db.run('INSERT INTO booth_visits (exhibitor_id, attendee_id, event_id) VALUES (2, ?, 1), (1, ?, 1), (1, ?, 1)', [BOOTH, BLOCKER, UNSUB]);
db.run("INSERT INTO meetings (event_id, requester_id, requestee_id, meeting_time, status) VALUES (1, ?, ?, '2026-11-20 11:00:00', 'pending')", [MEET, OWN]);
db.run("INSERT INTO meetings (event_id, requester_id, requestee_id, meeting_time, status) VALUES (1, ?, ?, '2026-11-20 12:00:00', 'declined')", [STUDENT, OWN]);
db.run("INSERT INTO connections (event_id, from_attendee_id, to_attendee_id, status) VALUES (1, ?, ?, 'accepted')", [OWN, CONN]);
db.run("INSERT INTO mp_listings (id, company_id, company_name, product_name, description, target_industry, tags, ai_category, status, exhibitor_id) VALUES (900, 10, 'IDFC FIRST Bank', 'Startup Current Account', 'A bank account for startups.', 'Banking, Industry Agnostic', 'Fintech, AI', 'Fraud Detection', 'approved', 1)");
db.run("INSERT INTO mp_inquiries (listing_id, inquirer_name, inquirer_email) VALUES (900, 'Enq', ' ENQ604@Example.com ')");
db.run('INSERT INTO net_interest (event_id, from_id, to_id) VALUES (1, ?, ?)', [TAPPED, OWN]);
db.run('INSERT INTO net_blocks (blocker_id, blocked_id) VALUES (?, ?)', [BLOCKER, OWN]);
r = await hit('GET', BASE + '/suggested');
check('suggested: nobody signed in, 401', r.status === 401, r.status);
r = await hit('GET', BASE + '/suggested', undefined, mpAs(10));
const sg = r.json?.people || [];
const sgIds = sg.map(p => p.id);
const whyOf = (id) => (sg.find(p => p.id === id)?.why || []).join(' | ');
check('suggested: 200, a list with reasons', r.status === 200 && sg.length > 0 && sg.every(p => Array.isArray(p.why) && p.why.length >= 1 && p.why.length <= 3), r.text.slice(0, 300));
check('booth visitors first (their badge scanned too), then a product question, a meeting asked for, a connection', JSON.stringify(sgIds.slice(0, 5)) === JSON.stringify([BOOTH, LEAD, ENQ, MEET, CONN]), JSON.stringify(sg.slice(0, 5).map(p => [p.id, p.why])));
check('the reasons in plain words', whyOf(BOOTH).startsWith('Visited your booth') && whyOf(ENQ).startsWith('Asked about Startup Current Account') && whyOf(MEET).startsWith('Asked to meet your team') && whyOf(CONN).startsWith('Connected with your team'), JSON.stringify(sg.slice(0, 4).map(p => p.why)));
check('a sector they sell to (from "Banking" on their listing)', /Works in Banking & Financial Services, a sector you sell to/.test(whyOf(SECTOR)), whyOf(SECTOR));
check('interests that match their listing\'s tags', /Interested in Fintech/.test(whyOf(INTEREST)), whyOf(INTEREST));
check('buying, founder, vice president, came, active', /Looking to buy/.test(whyOf(BUYER)) && /Founder or company head/.test(whyOf(FOUNDER)) && /Director or head of a team/.test(whyOf(VP)) && !/Founder/.test(whyOf(VP)) && /Came to the event/.test(whyOf(CAME)) && /Used the app this month/.test(whyOf(ACTIVE)), JSON.stringify([whyOf(BUYER), whyOf(FOUNDER), whyOf(VP), whyOf(CAME), whyOf(ACTIVE)]));
check('the sector of people who came to them', /Works in Healthcare & Hospitals, like others who showed interest in you/.test(whyOf(LIKE)), whyOf(LIKE));
const at = (id) => sgIds.indexOf(id);
check('fit with the company comes before buying, founder, came, used the app', [SECTOR, INTEREST, LIKE].every(f => at(f) >= 0 && [BUYER, FOUNDER, VP, CAME, ACTIVE].every(g => at(g) > at(f))), JSON.stringify(sg.map(p => [p.id, p.why[0]])));
// Someone who has had their exhibitor emails for the week is left out; one email from another company is not enough.
db.run("INSERT INTO exh_mail_to (mail_id, event_id, exhibitor_id, attendee_id, status, sent_at) VALUES (9901, 1, 99, ?, 'sent', datetime('now', '-1 day')), (9902, 1, 99, ?, 'queued', NULL), (9903, 1, 99, ?, 'sent', datetime('now', '-2 days'))", [SECTOR, SECTOR, INTEREST]);
r = await hit('GET', BASE + '/suggested', undefined, mpAs(10));
const capIds = (r.json?.people || []).map(p => p.id);
check('at the weekly limit (one sent, one waiting): not suggested', r.status === 200 && !capIds.includes(SECTOR), JSON.stringify(capIds));
check('one exhibitor email this week: still suggested', capIds.includes(INTEREST), JSON.stringify(capIds));
db.run('DELETE FROM exh_mail_to WHERE mail_id IN (9901, 9902, 9903)');
check('never: no reason, a declined meeting, the private "Interested" tap, the blocked, the unsubscribed, their own team', [STUDENT, TAPPED, BLOCKER, UNSUB, OWN].every(i => !sgIds.includes(i)), JSON.stringify(sgIds));
check('nobody they emailed in the last 30 days', !sgIds.includes(ASHA), JSON.stringify(sgIds));
check('no address anywhere in it', !/@/.test(r.text) && !/"email"/.test(r.text), r.text.slice(0, 200));
check('what it was made from: activity, their sectors and tags', r.json?.basis?.activity === true && (r.json.basis.sells_to || []).includes('Banking & Financial Services') && (r.json.basis.keywords || []).includes('Fintech'), JSON.stringify(r.json?.basis));
r = await hit('GET', BASE + '/people?q=blocker', undefined, mpAs(10));
check('someone who blocked their team is not in the list either', r.status === 200 && (r.json?.people || []).length === 0, r.text);
r = await hit('GET', BASE + '/suggested', undefined, mpAs(12));
check('another company gets its own suggestions, not IDFC\'s booth', r.status === 200 && !(r.json?.people || []).some(p => /Visited your booth|Asked about/.test(p.why.join(' '))), r.text.slice(0, 300));
// The same bank in New Delhi: Mumbai's booth visitor and a Mumbai attendee, found by email.
exhibitor(5, 'IDFC FIRST Bank', 2); account(14, 'IDFC FIRST Bank', 5, 'delhi@idfc.test');
const D_BOOTH = person(701, { event_id: 2, name: 'Delhi Booth', email: 'p601@example.com' });
const D_CAME = person(702, { event_id: 2, name: 'Delhi Came', email: 'p613@example.com' });
const D_NONE = person(703, { event_id: 2, name: 'Delhi Nothing' });
r = await hit('GET', BASE + '/suggested', undefined, mpAs(14));
const dg = r.json?.people || [];
check('New Delhi: the Mumbai booth visitor first, said so', dg[0]?.id === D_BOOTH && dg[0].why[0] === 'Visited your booth in Mumbai', JSON.stringify(dg.map(p => [p.id, p.why])));
check('New Delhi: came to Mumbai', /Came to Bharat AI in Mumbai/.test((dg.find(p => p.id === D_CAME)?.why || []).join(' ')), JSON.stringify(dg.map(p => [p.id, p.why])));
check('New Delhi: only New Delhi people, nobody without a reason', dg.every(p => [D_BOOTH, D_CAME, DELHI].includes(p.id)) && !dg.some(p => p.id === D_NONE), JSON.stringify(dg.map(p => p.id)));

// ---- the how-to email ----
const guideMails = () => sent.filter(p => /email Bharat AI attendees from your dashboard/.test(p?.Content?.Subject || ''));
r = await hit('GET', '/api/admin/exh-mail-guide/1/preview');
check('how-to email: Admin only', r.status === 401 || r.status === 403, r.status);
r = await hit('GET', '/api/admin/exh-mail', undefined, ADMIN);
const g1 = (r.json?.guide || []).find(x => x.key === 1);
check('Admin lists each company once an edition, with its booth contact, not sent yet', g1 && g1.company === 'IDFC FIRST Bank' && g1.event_id === 1 && g1.email === 'spoc1@ex.test' && g1.account === true && g1.sent_count === 0
  && (r.json.guide || []).filter(x => x.company === 'IDFC FIRST Bank').length === 2, JSON.stringify(r.json?.guide));
r = await hit('GET', '/api/admin/exh-mail-guide/1/preview', undefined, ADMIN);
const gh = r.json?.html || '';
check('the preview: to the booth contact, the subject, the button, the steps', r.status === 200 && r.json.to === 'spoc1@ex.test' && r.json.subject === 'You can now email Bharat AI attendees from your dashboard'
  && /Open Email attendees/.test(gh) && /Suggested for you/.test(gh) && /Search everyone/.test(gh) && /Send me a test/.test(gh), r.text.slice(0, 200));
check('the live numbers: its own limit (500), 20 a day, 2 a week, 30 days', /IDFC FIRST Bank can email up to 500 people/.test(gh) && /Up to 20 emails go out each day/.test(gh) && /at most 2 emails a week/.test(gh) && /every 30 days/.test(gh), gh.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 300));
check('the guidelines, and no sign-in token in a preview', /Guidelines/.test(gh) && /Never ask for passwords/.test(gh) && !/signin\?t=/.test(gh), '');
r = await hit('POST', '/api/admin/exh-mail-guide/1/send', {}, ADMIN);
const gm = guideMails();
check('sent: one email to the booth contact, logged', r.status === 200 && gm.length === 1 && toOf(gm[0]) === 'spoc1@ex.test' && W.rows('exh_mail_guide.sent', 1).length === 1, r.text);
const signIn = ((gm[0]?.Content?.Body?.[0]?.Content || '').match(/https:\/\/[^"]*\/marketplace\/signin\?t=[^"&]+&(?:amp;)?go=mail/) || [''])[0].replace('&amp;', '&');
check('its button is a sign-in link to Email attendees', !!signIn, (gm[0]?.Content?.Body?.[0]?.Content || '').slice(0, 200));
r = await hit('GET', signIn.replace(/^https:\/\/[^/]+/, ''));
check('the link signs in and opens Email attendees', r.status === 302 && /\/marketplace\/dashboard#mail$/.test(r.headers.get('location') || '') && /mp_session=/.test(r.headers.get('set-cookie') || ''), r.status + ' ' + r.headers.get('location'));
r = await hit('POST', '/api/admin/exh-mail-guide/1/send', {}, ADMIN);
check('not twice by accident', r.status === 409 && r.json?.already === true && guideMails().length === 1, r.text);
r = await hit('POST', '/api/admin/exh-mail-guide/1/send', { again: true }, ADMIN);
check('"Send again" sends it once more', r.status === 200 && guideMails().length === 2, r.text);
r = await hit('GET', '/api/admin/exh-mail', undefined, ADMIN);
check('Admin shows it sent twice', (r.json?.guide || []).find(x => x.key === 1)?.sent_count === 2, JSON.stringify((r.json?.guide || []).find(x => x.key === 1)));
// A booth with a contact but no dashboard account: sending makes the account, so the button still signs in.
exhibitor(31, 'No Account AI');
r = await hit('GET', '/api/admin/exh-mail', undefined, ADMIN);
check('Admin: a booth contact with no account yet', (r.json?.guide || []).find(x => x.key === 31)?.account === false, JSON.stringify((r.json?.guide || []).find(x => x.key === 31)));
r = await hit('GET', '/api/admin/exh-mail-guide/31/preview', undefined, ADMIN);
check('its preview shows the one-click button, not "sign in with a code"', r.status === 200 && /This button signs you in/.test(r.json.html) && !/We email you a code/.test(r.json.html), (r.json?.html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 400));
r = await hit('POST', '/api/admin/exh-mail-guide/31/send', {}, ADMIN);
const made = q("SELECT id, exhibitor_id FROM mp_companies WHERE lower(email) = 'spoc31@ex.test'");
const g31 = guideMails().pop();
const link31 = ((g31?.Content?.Body?.[0]?.Content || '').match(/https:\/\/[^"]*\/marketplace\/signin\?t=[^"&]+&(?:amp;)?go=mail/) || [''])[0].replace('&amp;', '&');
check('sending made the account, tied to the booth, and the email signs in', r.status === 200 && made.length === 1 && made[0].exhibitor_id === 31 && toOf(g31) === 'spoc31@ex.test' && !!link31, r.text + ' ' + JSON.stringify(made));
r = await hit('GET', link31.replace(/^https:\/\/[^/]+/, ''));
check('and the link opens Email attendees', r.status === 302 && /\/marketplace\/dashboard#mail$/.test(r.headers.get('location') || ''), r.status + ' ' + r.headers.get('location'));
r = await hit('GET', '/api/admin/exh-mail-guide/4/preview', undefined, ADMIN);
check('a New Delhi company: its edition and dates', r.status === 200 && /2027 in New Delhi/.test(r.json.html) && /Bharat Mandapam/.test(r.json.html), (r.json?.html || '').replace(/<[^>]+>/g, ' ').slice(0, 200));

// ---- only a company's first email is read (10 Dec 2026) ----
r = await hit('PUT', '/api/admin/exh-mail/settings', { review_mode: 'sometimes' }, ADMIN);
check('what is read: every email, the first only, or none', r.status === 400, r.text);
r = await hit('PUT', '/api/admin/exh-mail/settings', { review_mode: 'first' }, ADMIN);
check('Admin chooses "first email only"', r.status === 200 && r.json.review_mode === 'first', r.text);
r = await hit('GET', '/api/admin/exh-mail', undefined, ADMIN);
check('and Admin shows it', r.json?.review_mode === 'first' && r.json.review === false, JSON.stringify([r.json?.review_mode, r.json?.review]));
r = await hit('GET', BASE, undefined, mpAs(10));
check('a company whose email has gone through is not read again', r.json?.review === false && r.json.review_first === false, JSON.stringify([r.json?.review, r.json?.review_first]));
exhibitor(40, 'New Co'); account(40, 'New Co', 40, 'nina@newco.test');
const news = [801, 802, 803, 804, 805, 806, 807, 808].map(i => person(i, { name: 'Newco Reader ' + i }));
r = await hit('GET', BASE, undefined, mpAs(40));
check('a company that has sent nothing: its first email will be read', r.json?.review === true && r.json.review_first === true, JSON.stringify([r.json?.review, r.json?.review_first]));
const nDraft = (o = {}) => draft({ subject: 'New Co says hello', sign_name: 'Nina Rao', ...o });
r = await hit('POST', BASE, { ...nDraft(), to: news.slice(0, 6) }, mpAs(40));
const f1 = r.json?.mail;
check('its first email waits, and the team is told it is their first', r.status === 200 && f1?.status === 'review' && r.json.first === true && alerts().some(a => /New Co wants to email 6 attendees \(their first email\)/.test(a.Content.Subject)), JSON.stringify(alerts().map(a => a.Content.Subject)));
r = await hit('POST', BASE, { ...nDraft({ subject: 'New Co second' }), to: [news[6]] }, mpAs(40));
const f2 = r.json?.mail;
check('another one sent before the first is approved waits too', f2?.status === 'review', r.text);
r = await hit('POST', '/api/admin/exh-mail/' + f1.id + '/approve', {}, ADMIN);
const onWay = sent.filter(p => toOf(p) === 'nina@newco.test' && /on its way/.test(p.Content.Subject)).pop();
check('approved: the company is told its next emails go straight out', r.status === 200 && /We read only your first email/.test(onWay?.Content?.Body?.[0]?.Content || ''), (onWay?.Content?.Body?.[0]?.Content || '').replace(/<[^>]+>/g, ' ').slice(0, 300));
r = await hit('GET', BASE, undefined, mpAs(40));
check('and its dashboard no longer says "we read it first"', r.json?.review === false && r.json.review_first === false, JSON.stringify([r.json?.review, r.json?.review_first]));

// ---- opened, and clicked the button ----
n0 = ourMail().length; r = await tick();
const nm = ourMail().slice(n0).filter(p => /from New Co via/.test(p.Content.From));
check('the clock sends the six', nm.length === 6, JSON.stringify(r.json?.exhibitor_mail));
const bodyOf = (p) => p?.Content?.Body?.[0]?.Content || '';
const markOf = (h, kind) => { const m = h.match(new RegExp('/exh-mail/' + kind.replace('.', '\\.') + '\\?i=(\\d+)&amp;t=([0-9a-f]{32})')); return m ? { tid: Number(m[1]), url: '/exh-mail/' + kind + '?i=' + m[1] + '&t=' + m[2] } : { tid: 0, url: '' }; };
const [ma, mb, mc, md] = nm.map(p => ({ open: markOf(bodyOf(p), 'o.gif'), go: markOf(bodyOf(p), 'go') }));
check('each carries its own 1x1 picture and a button that goes through us; the real site is still named', nm.every(p => /\/exh-mail\/o\.gif\?i=\d+&amp;t=[0-9a-f]{32}/.test(bodyOf(p)) && /href="https:\/\/bharataiinnovation\.com\/exh-mail\/go\?i=\d+&amp;t=[0-9a-f]{32}"/.test(bodyOf(p)) && !/href="https:\/\/www\.idfcfirstbank\.com/.test(bodyOf(p)) && /Opens idfcfirstbank\.com/.test(bodyOf(p))) && new Set(nm.map(p => markOf(bodyOf(p), 'go').tid)).size === 6, bodyOf(nm[0]).slice(-600));
check('the stop links are not touched', nm.every(p => /\/exh-mail\/stop\?a=\d+&amp;x=40&amp;t=/.test(bodyOf(p))), '');
r = await hit('POST', BASE + '/test', nDraft(), mpAs(40));
const testMail = sent[sent.length - 1];
check('a test carries no picture and the plain link', r.status === 200 && /^\[Test\]/.test(testMail.Content.Subject) && !/exh-mail\/o\.gif|exh-mail\/go/.test(bodyOf(testMail)) && /href="https:\/\/www\.idfcfirstbank\.com\/startups"/.test(bodyOf(testMail)), bodyOf(testMail).slice(-300));
r = await hit('POST', BASE + '/preview', nDraft(), mpAs(40));
check('nor does a preview', r.status === 200 && !/exh-mail\/o\.gif|exh-mail\/go/.test(r.json.html), '');
const marksOf = (action, tid) => q('SELECT detail FROM admin_audit WHERE action = ? AND entity = ? AND entity_id = ?', action, 'exh_mail_to', String(tid));
r = await hit('GET', ma.open.url);
check('the picture: a 1x1 GIF, and the open is marked', r.status === 200 && /image\/gif/.test(r.headers.get('content-type') || '') && marksOf('exh_mail.opened', ma.open.tid).length === 1, r.status + ' ' + r.headers.get('content-type'));
await hit('GET', ma.open.url);
check('opening twice is one person, counted twice inside', marksOf('exh_mail.opened', ma.open.tid).length === 1 && JSON.parse(marksOf('exh_mail.opened', ma.open.tid)[0].detail).n === 2, JSON.stringify(marksOf('exh_mail.opened', ma.open.tid)));
r = await hit('GET', ma.open.url.replace(/t=[0-9a-f]/, m => (m === 't=0' ? 't=1' : 't=0')));
check('a picture link that is not signed right still shows a picture and marks nothing', r.status === 200 && q("SELECT COUNT(*) AS n FROM admin_audit WHERE action = 'exh_mail.opened'")[0].n === 1, r.status);
r = await hit('GET', mb.go.url);
check('the button: on to the company\'s own link, and the click is marked', r.status === 302 && r.headers.get('location') === 'https://www.idfcfirstbank.com/startups' && marksOf('exh_mail.clicked', mb.go.tid).length === 1, r.status + ' ' + r.headers.get('location'));
await hit('GET', mc.open.url); await hit('GET', mc.go.url);
r = await hit('GET', md.go.url, undefined, { 'User-Agent': 'Mozilla/5.0 (compatible; MailScanner SafeLinks/1.0)' });
check('a mail scanner following the link is sent on but not counted', r.status === 302 && r.headers.get('location') === 'https://www.idfcfirstbank.com/startups' && marksOf('exh_mail.clicked', md.go.tid).length === 0, r.status);
r = await hit('GET', mb.go.url.replace(/i=\d+/, 'i=' + mc.go.tid));
check('a link signed for someone else goes to our home page, never to an address in the link', r.status === 302 && r.headers.get('location') === 'https://bharataiinnovation.com', r.headers.get('location'));
r = await hit('GET', '/exh-mail/go?i=' + mb.go.tid + '&t=' + mb.go.url.slice(-32) + '&u=https://evil.example');
check('and nothing in the link can change where it goes', r.headers.get('location') === 'https://www.idfcfirstbank.com/startups', r.headers.get('location'));
r = await hit('GET', BASE, undefined, mpAs(40));
const s1 = (r.json?.mails || []).find(m => m.id === f1.id);
check('the company sees totals: 3 opened (a click is also an open), 2 clicked', s1?.marked === true && s1.sent === 6 && s1.opened === 3 && s1.clicked === 2 && s1.has_link === true && r.json.stats_min === 5, JSON.stringify(s1));
r = await hit('GET', BASE + '/' + f1.id, undefined, mpAs(40));
check('but never who: the list of people says only sent or not', r.status === 200 && r.json.people.length === 6 && !/open|click/i.test(JSON.stringify(r.json.people)), JSON.stringify(r.json?.people?.[0]));
r = await hit('POST', BASE, { ...nDraft({ subject: 'New Co to one' }), to: [news[7]] }, mpAs(40));
const f3 = r.json?.mail;
check('its next email goes straight out', r.status === 200 && f3?.status === 'sending' && r.json.first === false && q('SELECT status FROM exh_mail WHERE id = ?', f2.id)[0].status === 'review', r.text);
n0 = ourMail().length; await tick();
const one1 = ourMail().slice(n0).find(p => toOf(p) === 'p808@example.com');
await hit('GET', markOf(bodyOf(one1), 'o.gif').url);
r = await hit('GET', BASE, undefined, mpAs(40));
const s3 = (r.json?.mails || []).find(m => m.id === f3.id);
check('an email to fewer than 5 people shows no totals to the company', s3?.marked === true && s3.sent === 1 && s3.opened === null && s3.clicked === null, JSON.stringify(s3));
check('the marks start at the first email the clock sent', q("SELECT value FROM app_settings WHERE key = 'exh_mail_marks_from'")[0]?.value === String(m1.id), JSON.stringify(q("SELECT value FROM app_settings WHERE key = 'exh_mail_marks_from'")));
// As on the live site, where emails sent before this was built carry no marks: say they began at New Co's.
db.run("UPDATE app_settings SET value = ? WHERE key = 'exh_mail_marks_from'", [String(f1.id)]);
r = await hit('GET', '/api/admin/exh-mail', undefined, ADMIN);
const a1 = (r.json?.mails || []).find(m => m.id === f1.id), a3 = (r.json?.mails || []).find(m => m.id === f3.id), aOld = (r.json?.mails || []).find(m => m.id === m1.id);
check('Admin sees both, and nothing for an email from before the marks', a1?.opened === 3 && a1.clicked === 2 && a3?.opened === 1 && a3.clicked === 0 && aOld?.marked === false && aOld.opened === null, JSON.stringify([a1, a3, aOld].map(x => x && [x.marked, x.opened, x.clicked])));
r = await hit('GET', BASE, undefined, mpAs(10));
check('another company sees none of it', !(r.json?.mails || []).some(m => m.id === f1.id), '');

// ---- "Who do you want to reach?" ----
const NONE = '{"sectors":[],"who":[],"levels":[],"words":[]}';
r = await hit('GET', BASE, undefined, mpAs(12));
check('nothing chosen yet; the choices are offered', JSON.stringify(r.json?.target) === NONE && (r.json.levels || []).map(x => x.key).join() === 'top,head' && r.json.target_max?.sectors === 8 && r.json.target_max.words === 5, JSON.stringify([r.json?.target, r.json?.levels]));
r = await hit('PUT', BASE + '/target', { who: ['government'] });
check('saving it needs the company signed in', r.status === 401, r.status);
r = await hit('PUT', BASE + '/target', { who: ['aliens'] }, mpAs(12));
check('a kind of person that is not on the list is refused', r.status === 400, r.text);
r = await hit('PUT', BASE + '/target', { words: ['x'] }, mpAs(12));
check('a job title word needs two letters', r.status === 400 && /2 to 30/.test(r.json?.error || ''), r.text);
r = await hit('PUT', BASE + '/target', { words: ['one', 'two', 'three', 'four', 'five', 'six'] }, mpAs(12));
check('five words at most', r.status === 400 && /up to 5/.test(r.json?.error || ''), r.text);
r = await hit('PUT', BASE + '/target', { sectors: ['a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 'a8', 'a9'] }, mpAs(12));
check('eight sectors at most', r.status === 400 && /up to 8/.test(r.json?.error || ''), r.text);
const T_ALL = person(814, { name: 'Tara All', industry: 'Manufacturing', attendee_type: 'government', job_title: 'Director, Procurement' });
const T_SECTOR = person(811, { name: 'Tara Sector', industry: 'Manufacturing' });
const T_WORD = person(813, { name: 'Tara Word', job_title: 'Procurement Manager' });
const T_GOV = person(812, { name: 'Tara Gov', attendee_type: 'government' });
r = await hit('GET', BASE + '/suggested', undefined, mpAs(12));
check('before choosing: none of them stands out', r.json?.basis?.chose === false && !(r.json.people || []).some(p => /you chose/.test(p.why.join(' '))), JSON.stringify((r.json?.people || []).slice(0, 4).map(p => [p.id, p.why])));
r = await hit('PUT', BASE + '/target', { sectors: ['Manufacturing', 'Not A Sector Anyone Is In'], who: ['government'], levels: ['top'], words: 'Procurement, procurement' }, mpAs(12));
check('saved: a sector nobody works in is dropped, the same word is kept once', r.status === 200 && JSON.stringify(r.json.target) === JSON.stringify({ sectors: ['Manufacturing'], who: ['government'], levels: ['top'], words: ['Procurement'] }), r.text);
check('the log says who chose it', W.rows('exh_mail.target', 3).some(x => x.actor === 'Other AI'), '');
r = await hit('GET', BASE + '/suggested', undefined, mpAs(12));
const tg = r.json?.people || [];
const tAt = (id) => tg.findIndex(p => p.id === id);
const tWhy = (id) => (tg.find(p => p.id === id)?.why || []).join(' | ');
check('the people they chose come first, the one who fits everything on top', r.json?.basis?.chose === true && tAt(T_ALL) === 0 && tAt(T_SECTOR) >= 0 && tAt(T_SECTOR) < tAt(T_WORD) && tAt(T_WORD) < tAt(T_GOV) && [T_SECTOR, T_WORD, T_GOV, FOUNDER].every(x => [BUYER, VP, CAME, ACTIVE].every(g => tAt(g) < 0 || tAt(g) > tAt(x))), JSON.stringify(tg.slice(0, 8).map(p => [p.id, p.why])));
check('and each says why', /Works in Manufacturing, a sector you chose/.test(tWhy(T_SECTOR)) && /Job title has "Procurement"/.test(tWhy(T_WORD)) && /In government, as you chose/.test(tWhy(T_GOV)) && /Founder or company head, as you chose/.test(tWhy(FOUNDER)) && /a sector you chose/.test(tWhy(T_ALL)) && /as you chose/.test(tWhy(T_ALL)), JSON.stringify([tWhy(T_SECTOR), tWhy(T_WORD), tWhy(T_GOV), tWhy(FOUNDER), tWhy(T_ALL)]));
check('a director is not a company head: seniority they did not choose stays a small reason', /Director or head of a team$/.test(tWhy(VP)) || tAt(VP) < 0, tWhy(VP));
r = await hit('GET', BASE + '/suggested', undefined, mpAs(10));
check('another company\'s suggestions do not change', r.json?.basis?.chose === false && !(r.json.people || []).some(p => /you chose/.test(p.why.join(' '))), '');
r = await hit('PUT', BASE + '/target', { who: ['media'] }, mpAs(10));
r = await hit('GET', BASE, undefined, mpAs(11));
check('the company\'s other account sees the same choice', JSON.stringify(r.json?.target?.who) === '["media"]', JSON.stringify(r.json?.target));
// The rough score that picks the pool binds its values in the order they are written: with
// 330 people who have nothing, someone whose only tie is an interest still makes the pool
// (on 10 Dec the kinds of people and the interests were swapped, and such a person fell out).
let lowId = 5000; while ((lowId * 7919 + 1 * 104729) % 13 !== 0) lowId++;
const LATE = person(lowId, { name: 'Late Interest', interests: 'Fintech lending' });
for (let i = 0; i < 330; i++) person(6000 + i, { name: 'Filler ' + i });
r = await hit('GET', BASE + '/suggested', undefined, mpAs(10));
check('someone whose only tie is an interest is still found among hundreds', (r.json?.people || []).some(p => p.id === LATE && /Interested in Fintech/.test(p.why.join(' '))), JSON.stringify((r.json?.people || []).map(p => p.id)));
r = await hit('PUT', BASE + '/target', {}, mpAs(10));
check('choosing nothing clears it', r.status === 200 && JSON.stringify(r.json.target) === NONE && q("SELECT COUNT(*) AS n FROM app_settings WHERE key = 'exh_mail_target:1'")[0].n === 0, r.text);

Date.now = realNow;
console.log(fails() ? `\n${fails()} FAILED` : '\nall passed');
process.exit(fails() ? 1 : 0);
