// The Mumbai 2026 white papers (11 Dec 2026, src/routes/white-papers.ts, migration 0076):
// /white-papers. On the built worker with real SQLite, the production schema
// (login-world.mjs) and a stand-in uploads bucket:
//  - nothing is on until the team switches a paper on, and only a paper whose PDF is in
//    the bucket; Admin needs the admin key;
//  - before 0076 runs: the form answers 503 in plain words, Admin shows the command;
//  - the form: every missing box named, a mistyped email in words, a robot kept out;
//  - asking saves the person once (a later form never wipes an answer, the first source
//    and the first paper are kept), answers with a link to every paper that is on and the
//    rest as "Coming soon", and emails the links once;
//  - a link: opening it records nothing (mail scanners), the page's post records one open,
//    then the PDF from the bucket, private and never indexed; a forged, swapped, stale link
//    and a paper switched off never get the file; /api/uploads never hands the PDFs out;
//  - a recording link from the email is counted, a broken one still plays;
//  - each speaker their own paper (12 Dec): a dry run sends nothing; a send goes once per
//    paper, never to an address that unsubscribed; Admin counts speakers apart;
//  - Admin: per paper, where people came from, who opened what; unsubscribing turns off
//    "keep me posted"; 30 forms an hour from one connection.
// Run after `npm run build`:  node scripts/verify/smoke-white-papers.mjs
import crypto from 'node:crypto';
import { readFileSync } from 'node:fs';
import { makeWorld, checker, ADMIN, SESSION_SECRET } from './login-world.mjs';
const { check, fails } = checker();

// The uploads bucket: two papers uploaded, and one ordinary picture.
const PDF = Buffer.from('%PDF-1.7 white paper stand-in');
const files = {
  'white-papers/beyond-pilots.pdf': PDF,
  'white-papers/human-x-ai.pdf': PDF,
  'logos/some-company.png': Buffer.from('png'),
};
const UPLOADS = {
  async get(k) {
    const b = files[k];
    if (!b) return null;
    return { body: new Blob([b]).stream(), size: b.length, httpEtag: '"e"', writeHttpMetadata(h) { h.set('content-type', k.endsWith('.pdf') ? 'application/pdf' : 'image/png'); } };
  },
  async head(k) { const b = files[k]; return b ? { size: b.length, uploaded: new Date('2026-12-11T10:00:00Z') } : null; },
};

const w = await makeWorld({ extraEnv: { UPLOADS } });
const { hit, q, sent, to, html, subject } = w;
const IP = (n) => ({ 'CF-Connecting-IP': '203.0.113.' + n });
const settle = () => new Promise(r => setTimeout(r, 30)); // the email goes after the answer
// The hop page posts a form, not JSON.
const post = async (path, fields, headers = {}) => {
  const res = await w.worker.fetch(new Request('https://bharataiinnovation.com' + path, {
    method: 'POST', redirect: 'manual',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', ...headers },
    body: new URLSearchParams(fields).toString(),
  }), w.env, w.ctx);
  return { status: res.status, location: res.headers.get('location') || '', text: await res.text() };
};
const sign = (slug, subj, exp) => subj + '.' + exp + '.' + crypto.createHmac('sha256', SESSION_SECRET).update(`wp:${slug}:${subj}:${exp}`).digest('hex').slice(0, 24);
const asha = { name: 'Asha Rao', email: 'Asha.Rao@Example.com', mobile: '+91 98200 12345', who: 'professional', company: 'Tata Steel',
  job_title: 'Head of Digital', city: 'Mumbai', industry: 'Manufacturing', consent: true, paper: 'human-x-ai', ref: 'pdf-beyond-pilots' };

// ---- nothing is on yet ----
let r = await hit('GET', '/api/white-papers');
check('the page lists the report and the ten, none on', r.status === 200 && r.json?.papers?.length === 11 && r.json.papers[0].slug === 'bharat-ai-report-2026' && r.json.papers.every(p => !p.live), r.text);
r = await hit('POST', '/api/white-papers/request', asha, IP(1));
check('with nothing on, the form says the papers are not out yet', r.status === 409 && /not out yet/.test(r.json?.error || ''), r.text);
r = await hit('PUT', '/api/admin/white-papers/live', { slug: 'beyond-pilots', live: true });
check('switching a paper on needs the admin key', r.status === 401, r.status + ' ' + r.text);
r = await hit('PUT', '/api/admin/white-papers/live', { slug: 'financial-inclusion', live: true }, ADMIN);
check('a paper whose PDF is not uploaded cannot go on', r.status === 409 && /not uploaded/.test(r.json?.error || ''), r.text);
r = await hit('PUT', '/api/admin/white-papers/live', { slug: 'beyond-pilots', live: true }, ADMIN);
check('an uploaded paper goes on', r.status === 200 && r.json?.on?.join() === 'beyond-pilots', r.text);
check('the switch is in the audit log', w.rows('white_papers.on').length === 1, JSON.stringify(w.rows('white_papers.on')));

// ---- before 0076 ----
r = await hit('POST', '/api/white-papers/request', asha, IP(1));
check('before 0076: the form says the papers open soon', r.status === 503 && /open soon/.test(r.json?.error || ''), r.text);
r = await hit('GET', '/api/admin/white-papers', undefined, ADMIN);
check('before 0076: Admin shows the command and the eleven papers', r.status === 200 && r.json?.ready === false && /0076_white_papers\.sql/.test(r.json.command || '') && r.json.papers.length === 11, r.text.slice(0, 300));
const mig = readFileSync(new URL('../../migrations/0076_white_papers.sql', import.meta.url), 'utf8');
w.db.exec(mig);
w.db.exec(mig); // safe to run twice
check('0076 leaves an existing switch alone', q("SELECT value FROM app_settings WHERE key = 'white_papers_live'")[0]?.value === 'beyond-pilots', JSON.stringify(q("SELECT * FROM app_settings WHERE key = 'white_papers_live'")));
await hit('PUT', '/api/admin/white-papers/live', { slug: 'human-x-ai', live: true }, ADMIN);

// ---- what the form refuses ----
r = await hit('POST', '/api/white-papers/request', { name: 'Ravi' }, IP(1));
check('every missing box is named', r.status === 400 && ['email', 'mobile', 'who', 'company'].every(k => r.json?.missing?.includes(k)), r.text);
r = await hit('POST', '/api/white-papers/request', { ...asha, email: 'asha@gmial.com' }, IP(1));
check('a mistyped email is refused with the fix', r.status === 400 && r.json?.code === 'email_typo' && /gmail\.com/.test(r.json?.error || ''), r.text);
r = await hit('POST', '/api/white-papers/request', { ...asha, email: 'bot@example.com', website: 'http://spam.example' }, IP(1));
check('a filled hidden box is answered yes and kept nowhere', r.status === 200 && r.json?.ok === true && q('SELECT COUNT(*) AS n FROM paper_requests')[0].n === 0, r.text);
check('nobody emailed so far', sent.length === 0, JSON.stringify(sent.map(subject)));

// ---- asking ----
r = await hit('POST', '/api/white-papers/request', asha, IP(1));
await settle();
const answer = r.json || {};
check('asking answers with a link to every paper that is on, the chosen one first', r.status === 200 && answer.ok === true && answer.emailed === true
  && answer.papers?.map(p => p.slug).join() === 'human-x-ai,beyond-pilots' && answer.papers.every(p => /^\/wp\/[a-z-]+\?t=p\d+\.\d+\.[0-9a-f]{24}&from=site$/.test(p.url)), r.text);
check('the other nine are "Coming soon"', answer.soon?.length === 9 && !answer.soon.some(s => s.slug === 'beyond-pilots'), JSON.stringify(answer.soon));
let row = q("SELECT * FROM paper_requests WHERE email = 'asha.rao@example.com'")[0];
check('the person is kept once, in lower case, with every answer', !!row && row.name === 'Asha Rao' && row.company === 'Tata Steel' && row.who === 'professional'
  && row.industry === 'Manufacturing' && row.ref === 'pdf-beyond-pilots' && row.first_paper === 'human-x-ai' && row.marketing_consent === 1 && row.ip === '203.0.113.1', JSON.stringify(row));
check('the ask is recorded against the paper chosen', q("SELECT COUNT(*) AS n FROM paper_events WHERE kind = 'ask' AND paper = 'human-x-ai' AND request_id = ?", row.id)[0].n === 1, JSON.stringify(q('SELECT * FROM paper_events')));
const mail = sent[0];
check('one email, to the person', sent.length === 1 && JSON.stringify(mail?.Recipients || {}).includes('asha.rao@example.com'), JSON.stringify(mail?.Recipients));
check('the email says white papers and carries a signed link and a recording link for each', /Your white papers/.test(subject(mail))
  && /https:\/\/bharataiinnovation\.com\/wp\/beyond-pilots\?t=p\d+\.\d+\.[0-9a-f]{24}&amp;from=email/.test(html(mail))
  && /\/wp\/human-x-ai\/watch\?t=/.test(html(mail)) && /Hi Asha/.test(html(mail)) && /Delhi 2027/.test(html(mail)), subject(mail) + ' ' + html(mail).slice(0, 400));
check('the email went out from the official address', JSON.stringify(mail).includes('register@'), JSON.stringify(mail?.From || mail?.Content?.From));
check('its footer says why it came, with an unsubscribe link, not the registered line', /because you asked for the white papers/.test(html(mail)) && !/because you registered/.test(html(mail)) && /\/unsubscribe\?e=/.test(html(mail)), html(mail).slice(-700));
check('the send is marked done', !!q("SELECT email_sent_at FROM paper_requests WHERE id = ?", row.id)[0].email_sent_at, '');

r = await hit('POST', '/api/white-papers/request', { ...asha, email: 'asha.rao@example.com', job_title: '', city: '', consent: false, paper: 'beyond-pilots', ref: 'linkedin' }, IP(2));
await settle();
row = q("SELECT * FROM paper_requests WHERE email = 'asha.rao@example.com'")[0];
check('asking again shows the links but emails nothing', r.status === 200 && r.json?.emailed === false && r.json.papers.length === 2 && sent.length === 1, r.text);
check('a later form never wipes an answer, the first source, the first paper or the yes', row.job_title === 'Head of Digital' && row.city === 'Mumbai'
  && row.ref === 'pdf-beyond-pilots' && row.first_paper === 'human-x-ai' && row.marketing_consent === 1 && q('SELECT COUNT(*) AS n FROM paper_requests')[0].n === 1, JSON.stringify(row));
r = await hit('POST', '/api/white-papers/request', { name: 'Meera', email: 'meera@example.gov.in', mobile: '9820012345', who: 'government', company: 'Department of Telecommunications', industry: 'Software & SaaS' }, IP(3));
const meera = q("SELECT * FROM paper_requests WHERE email = 'meera@example.gov.in'")[0];
check('government is kept as government, whatever industry was sent', r.status === 200 && meera?.who === 'government' && meera.industry === 'Government & Public Sector' && meera.marketing_consent === 0, JSON.stringify(meera));

// ---- the links ----
const link = answer.papers.find(p => p.slug === 'beyond-pilots').url;
const t = new URL('https://x' + link).searchParams.get('t');
const opens = () => q("SELECT COUNT(*) AS n FROM paper_events WHERE kind = 'open'")[0].n;
r = await hit('GET', link);
check('opening a link shows a page that posts itself, and records nothing', r.status === 200 && /<form method="post" action="\/wp\/beyond-pilots"/.test(r.text)
  && /noindex/.test(r.text) && r.headers.get('x-robots-tag') === 'noindex' && opens() === 0, r.status + ' ' + r.text.slice(0, 200));
let p = await post('/wp/beyond-pilots', { t, from: 'site' }, IP(1));
check('the post records one open and goes to the file', p.status === 303 && p.location === '/wp/beyond-pilots/pdf?t=' + encodeURIComponent(t) && opens() === 1
  && q("SELECT opens, last_paper FROM paper_requests WHERE id = ?", row.id)[0].opens === 1, p.status + ' ' + p.location);
p = await post('/wp/beyond-pilots', { t, from: 'site' }, IP(1));
check('the same open again within half an hour is still one', p.status === 303 && opens() === 1, String(opens()));
r = await hit('GET', '/wp/beyond-pilots/pdf?t=' + encodeURIComponent(t));
check('the file comes from the bucket, as a private PDF never indexed', r.status === 200 && r.headers.get('content-type') === 'application/pdf' && r.text === PDF.toString()
  && /no-store/.test(r.headers.get('cache-control') || '') && r.headers.get('x-robots-tag') === 'noindex' && /inline; filename="bharat-ai-2026-white-paper-beyond-pilots\.pdf"/.test(r.headers.get('content-disposition') || ''), r.status + ' ' + [...r.headers].join(' | '));

const expired = '/white-papers?link=expired#get';
r = await hit('GET', '/wp/beyond-pilots/pdf');
check('no link, no file', r.status === 302 && r.headers.get('location') === expired, r.status + ' ' + r.headers.get('location'));
r = await hit('GET', '/wp/human-x-ai/pdf?t=' + encodeURIComponent(t));
check('one paper\'s link does not open another', r.status === 302 && r.headers.get('location') === expired, r.status + ' ' + r.headers.get('location'));
r = await hit('GET', '/wp/beyond-pilots/pdf?t=' + encodeURIComponent(t.slice(0, -1) + (t.endsWith('0') ? '1' : '0')));
check('a changed link is refused', r.status === 302 && r.headers.get('location') === expired, r.status + ' ' + r.headers.get('location'));
r = await hit('GET', '/wp/beyond-pilots/pdf?t=' + encodeURIComponent(sign('beyond-pilots', 'p' + row.id, Math.floor(Date.now() / 1000) - 60)));
check('a link past its 90 days goes back to the form', r.status === 302 && r.headers.get('location') === expired, r.status + ' ' + r.headers.get('location'));
p = await post('/wp/beyond-pilots', { t: 'p1.1999999999.' + 'a'.repeat(24) });
check('a forged post records nothing', p.status === 303 && p.location === expired && opens() === 1, p.status + ' ' + p.location);
r = await hit('GET', '/api/uploads/white-papers/beyond-pilots.pdf');
check('the uploads route never hands out a white paper', r.status === 404 && r.text !== PDF.toString(), r.status + ' ' + r.text.slice(0, 80));
r = await hit('GET', '/api/uploads/logos/some-company.png');
check('the uploads route still serves other files', r.status === 200 && r.text === 'png', r.status + ' ' + r.text.slice(0, 80));

// ---- a recording link ----
const watch = (html(mail).match(/\/wp\/human-x-ai\/watch\?t=([^"&]+)/) || [])[1] || '';
r = await hit('GET', '/wp/human-x-ai/watch?t=' + watch);
check('a recording link shows a page that posts itself', r.status === 200 && /action="\/wp\/human-x-ai\/watch"/.test(r.text) && /youtube\.com\/watch\?v=H85i59jmxIg/.test(r.text), r.status + ' ' + r.text.slice(0, 200));
p = await post('/wp/human-x-ai/watch', { t: decodeURIComponent(watch) }, IP(1));
check('the post is counted and plays the panel', p.status === 303 && p.location === 'https://www.youtube.com/watch?v=H85i59jmxIg'
  && q("SELECT COUNT(*) AS n FROM paper_events WHERE kind = 'watch' AND paper = 'human-x-ai'")[0].n === 1, p.status + ' ' + p.location);
r = await hit('GET', '/wp/human-x-ai/watch?t=broken');
check('a broken recording link still plays, uncounted', r.status === 302 && r.headers.get('location') === 'https://www.youtube.com/watch?v=H85i59jmxIg', r.status + ' ' + r.headers.get('location'));
r = await hit('GET', '/wp/bharat-ai-report-2026/watch?t=broken');
check('the report has no recording of its own: its link opens the channel', r.status === 302 && r.headers.get('location') === 'https://www.youtube.com/@Bharat_AI_Innovation/videos', r.status + ' ' + r.headers.get('location'));

// ---- Admin ----
r = await hit('GET', '/api/admin/white-papers');
check('Admin needs the admin key', r.status === 401, r.status + ' ' + r.text);
r = await hit('GET', '/api/admin/white-papers', undefined, ADMIN);
const ad = r.json || {};
const bp = (ad.papers || []).find(x => x.slug === 'beyond-pilots') || {};
const fi = (ad.papers || []).find(x => x.slug === 'financial-inclusion') || {};
check('Admin counts people, opens and the yes to updates', r.status === 200 && ad.ready === true && ad.total === 2 && ad.week === 2 && ad.opened === 1 && ad.consent === 1, r.text.slice(0, 300));
check('per paper: on, the file, asked, opened, watched', bp.live === true && bp.file?.size === PDF.length && bp.openers === 1 && bp.opened === 1
  && fi.live === false && fi.file === null && (ad.papers.find(x => x.slug === 'human-x-ai') || {}).asked === 1 && (ad.papers.find(x => x.slug === 'human-x-ai') || {}).watched === 1, JSON.stringify(ad.papers));
check('where people came from', (ad.sources || []).some(s => s.ref === 'pdf-beyond-pilots' && s.n === 1) && (ad.sources || []).some(s => s.ref === '' && s.n === 1), JSON.stringify(ad.sources));
const arow = (ad.rows || []).find(x => x.email === 'asha.rao@example.com') || {};
check('each person with what they opened and watched', arow.opened === 'beyond-pilots' && arow.watched === 'human-x-ai' && arow.mobile === '+91 98200 12345', JSON.stringify(arow));

// ---- each speaker their own paper (12 Dec 2026) ----
const SPK = '/api/admin/white-papers/speakers';
const speakers = [
  { name: 'Dr. Alexey Gvintovkin', email: 'Alexey@Exeni.example', papers: ['human-x-ai', 'beyond-pilots'] },
  { name: 'Arun Menon', email: 'arun@jade.example', papers: ['beyond-pilots'] },
  { name: 'Gone Speaker', email: 'gone@example.com', papers: ['human-x-ai'] },
  { name: 'No Address', email: 'not-an-email', papers: ['beyond-pilots'] },
  { name: 'Off Paper', email: 'off@example.com', papers: ['financial-inclusion'] },
];
w.db.exec("INSERT INTO attendees (event_id, name, email, mobile, unsubscribed_at) VALUES (1, 'Gone Speaker', 'gone@example.com', '9000000001', datetime('now'))");
r = await hit('POST', SPK, { people: speakers });
check('the speakers\' email needs the admin key', r.status === 401, r.status + ' ' + r.text);
const before = sent.length;
r = await hit('POST', SPK, { people: speakers }, ADMIN);
const dry = r.json || {};
const alexey = (dry.people || []).find(x => x.email === 'alexey@exeni.example') || {};
check('without send: nothing goes, and it says who would get what', r.status === 200 && dry.dry === true && sent.length === before && dry.people?.length === 3
  && alexey.greeting === 'Dear Dr. Alexey,' && alexey.subject === 'Your panels are now white papers' && alexey.papers?.join() === 'human-x-ai,beyond-pilots'
  && (dry.people.find(x => x.email === 'arun@jade.example') || {}).subject === 'Your panel is now a white paper: Beyond Pilots'
  && (dry.people.find(x => x.email === 'gone@example.com') || {}).unsubscribed === true, r.text.slice(0, 600));
check('a bad address and a paper switched off are named, not sent', (dry.bad || []).length === 2 && dry.bad.some(x => x.why === 'not an email address')
  && dry.bad.some(x => /switched off: financial-inclusion/.test(x.why)), JSON.stringify(dry.bad));
check('the preview is the first speaker\'s email, its links going nowhere', dry.preview?.to === 'alexey@exeni.example' && /Dear Dr\. Alexey,/.test(dry.preview.html)
  && /#preview/.test(dry.preview.html) && !/\/wp\/[a-z-]+\?t=/.test(dry.preview.html) && /Both of your panels/.test(dry.preview.html), (dry.preview?.html || '').slice(0, 300));
check('a dry run keeps nobody', q("SELECT COUNT(*) AS n FROM paper_requests WHERE ref = 'speaker'")[0].n === 0, '');

r = await hit('POST', SPK, { people: speakers, send: true }, ADMIN);
await settle();
const spkMail = sent.slice(before);
const am = spkMail.find(m => JSON.stringify(m?.Recipients || {}).includes('alexey@exeni.example'));
check('send: one email each to the two who can have it, none to the one who unsubscribed', r.status === 200 && r.json?.sent === 2 && spkMail.length === 2
  && !spkMail.some(m => JSON.stringify(m?.Recipients || {}).includes('gone@example.com'))
  && (r.json.results || []).some(x => x.email === 'gone@example.com' && x.skipped === 'unsubscribed'), r.text);
const arow2 = q("SELECT * FROM paper_requests WHERE email = 'alexey@exeni.example'")[0] || {};
check('his email has a signed link of his own to each paper, the recording, a share link and the unsubscribe', !!am && subject(am) === 'Your panels are now white papers'
  && new RegExp('/wp/human-x-ai\\?t=p' + arow2.id + '\\.\\d+\\.[0-9a-f]{24}&amp;from=email').test(html(am)) && new RegExp('/wp/beyond-pilots\\?t=p' + arow2.id + '\\.').test(html(am))
  && /\/wp\/human-x-ai\/watch\?t=/.test(html(am)) && new RegExp('ref=spk' + arow2.id).test(html(am)) && /because you spoke at Bharat AI Innovation 2026/.test(html(am))
  && /\/unsubscribe\?e=/.test(html(am)) && /reply to this email/.test(html(am)) && JSON.stringify(am).includes('register@'), subject(am) + ' ' + html(am || '').slice(0, 300));
check('each speaker is kept once as "speaker", and each paper sent is recorded', arow2.ref === 'speaker' && arow2.name === 'Dr. Alexey Gvintovkin'
  && q("SELECT COUNT(*) AS n FROM paper_events WHERE kind = 'speaker'")[0].n === 3 && w.rows('white_papers.speaker_mail').length === 2, JSON.stringify(arow2));
r = await hit('POST', SPK, { people: speakers, send: true }, ADMIN);
await settle();
check('sending again sends nothing twice', r.status === 200 && r.json?.sent === 0 && sent.length === before + 2
  && (r.json.results || []).filter(x => /^already sent/.test(x.skipped || '')).length === 2, r.text);
const st = (html(am).match(/\/wp\/beyond-pilots\?t=([^"&]+)/) || [])[1] || '';
p = await post('/wp/beyond-pilots', { t: decodeURIComponent(st), from: 'email' }, IP(4));
check('a speaker\'s link opens the paper and counts as his open', p.status === 303 && /^\/wp\/beyond-pilots\/pdf\?t=/.test(p.location)
  && q("SELECT opens FROM paper_requests WHERE id = ?", arow2.id)[0].opens === 1, p.status + ' ' + p.location);
r = await hit('GET', '/api/admin/white-papers', undefined, ADMIN);
check('Admin counts the speakers apart from the people who asked', r.status === 200 && r.json?.total === 2 && r.json.speakers === 2 && r.json.opened === 1, r.text.slice(0, 300));

// ---- switched off ----
r = await hit('PUT', '/api/admin/white-papers/live', { slug: 'beyond-pilots', live: false }, ADMIN);
check('a paper goes off', r.status === 200 && r.json?.on?.join() === 'human-x-ai' && w.rows('white_papers.off').length === 1, r.text);
r = await hit('GET', '/wp/beyond-pilots/pdf?t=' + encodeURIComponent(t));
check('every link to a paper switched off stops at once', r.status === 302 && r.headers.get('location') === '/white-papers#papers', r.status + ' ' + r.headers.get('location'));
r = await hit('GET', '/api/white-papers');
check('the page shows it as "Coming soon" again', r.json?.papers?.find(x => x.slug === 'beyond-pilots')?.live === false && r.json.papers.find(x => x.slug === 'human-x-ai')?.live === true, r.text);

// ---- unsubscribe ----
const email = 'asha.rao@example.com';
const ut = crypto.createHmac('sha256', SESSION_SECRET).update('unsubscribe:' + email).digest('hex').slice(0, 32);
r = await hit('GET', '/unsubscribe?e=' + encodeURIComponent(email) + '&t=' + ut);
check('an unsubscribe link turns off "keep me posted"', r.status === 200 && q('SELECT marketing_consent FROM paper_requests WHERE email = ?', email)[0].marketing_consent === 0, r.status + ' ' + r.text.slice(0, 120));

// ---- one connection, 30 forms an hour ----
let last = null;
for (let i = 0; i < 29; i++) last = await hit('POST', '/api/white-papers/request', { ...asha, email: 'flood' + i + '@example.com' }, IP(9));
check('30 forms from one connection are kept', last.status === 200 && q("SELECT COUNT(*) AS n FROM paper_requests WHERE ip = '203.0.113.9'")[0].n === 29, last.text);
r = await hit('POST', '/api/white-papers/request', { ...asha, email: 'flood-last@example.com' }, IP(9));
check('the next one is the 30th, still kept', r.status === 200, r.text);
r = await hit('POST', '/api/white-papers/request', { ...asha, email: 'flood-over@example.com' }, IP(9));
check('the 31st in the hour is "too many"', r.status === 429 && /Too many/.test(r.json?.error || ''), r.text);

console.log(fails() ? `\n${fails()} FAILED` : '\nall passed');
process.exit(fails() ? 1 : 0);
