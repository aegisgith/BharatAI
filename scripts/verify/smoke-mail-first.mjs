// One-to-one mail: our Outlook mailbox first, Elastic Email after, and a failure that is written down
// (25 Dec 2026). The rule of 15 Dec 2026 held for what goes through sendAdminEmail only; the senders that
// write Elastic's own request (oneToOneFetch in src/index.tsx) are checked here, each through its real route,
// on the built worker with real SQLite. Nothing leaves this computer: both mail services are played.
// Run: npm run build, then node scripts/verify/smoke-mail-first.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildSync } from 'esbuild';
import { makeWorld, check, done, mail } from './inquiry-world.mjs';

const W = makeWorld({ pipeline: true });
const { call, rows, insert, db, env } = W;
const played = globalThis.fetch;
const graph = [];
let outlookOk = true, elasticSays = 200;
globalThis.fetch = async (url, init) => {
  const u = String(url);
  if (u.startsWith('https://login.microsoftonline.com/')) return Response.json({ access_token: 'tok-1', expires_in: 3600 });
  if (u.startsWith('https://graph.microsoft.com/')) {
    if (!outlookOk) return new Response('{"error":{"code":"ErrorServerBusy"}}', { status: 503 });
    graph.push({ url: u, m: JSON.parse(init.body).message }); return new Response(null, { status: 202 });
  }
  if (u.includes('elasticemail.com') && elasticSays !== 200) return new Response(JSON.stringify({ Error: 'Access Denied.' }), { status: elasticSays });
  return played(url, init);
};
const MS = { MS_TENANT_ID: 'tenant-1', MS_CLIENT_ID: 'client-1', MS_CLIENT_SECRET: 'secret-1' };
Object.assign(env, MS);
const boxTo = (a) => graph.filter((g) => g.m.toRecipients.some((t) => t.emailAddress.address.toLowerCase() === a.toLowerCase()));
const elasticTo = (a) => mail.filter((m) => (m.Recipients?.To || []).some((t) => String(t).toLowerCase() === a.toLowerCase()));
const failed = () => rows("SELECT detail FROM admin_audit WHERE action = 'mail.failed' ORDER BY id").map((r) => JSON.parse(r.detail));
const clear = () => { graph.length = 0; mail.length = 0; };
const TEAM = 'team@bharataiinnovation.com';

// ---- a new enquiry: the team is told ----
const ask = (n, extra = {}) => call('/api/inquiries', { method: 'POST', ip: '203.0.113.' + n, body: { inquiry_type: 'sponsorship', name: 'Asha Rao', email: 'asha' + n + '@buyer.example', phone: '9820000001', organization: 'Buyer Co', subject: 'Partnering', message: 'Please send me the partnership options for Delhi.', ...extra } });
let r = await ask(1);
let g = boxTo(TEAM)[0];
check('a new enquiry: the team\'s note goes from our Outlook mailbox, not Elastic', r.status < 300 && !!g && elasticTo(TEAM).length === 0, r.text + ' ' + JSON.stringify({ box: graph.length, elastic: mail.length }));
check('...and Reply writes to the person who asked', g?.m.replyTo?.[0]?.emailAddress?.address === 'asha1@buyer.example', JSON.stringify(g?.m.replyTo));
check('...with the partners in it, once, as every email has', (g?.m.body.content.match(/data-partners-block/g) || []).length === 1);
clear(); outlookOk = false;
r = await ask(2);
check('our mailbox refuses: the same note goes by Elastic', elasticTo(TEAM).length === 1 && elasticTo(TEAM)[0].Content.ReplyTo === 'asha2@buyer.example' && failed().length === 0, JSON.stringify(failed()));
clear(); elasticSays = 400;
r = await ask(3);
let f = failed()[0];
check('both refuse: the enquiry is saved, and the failure is written down with the reason', r.status < 300 && rows("SELECT id FROM inquiries WHERE email = 'asha3@buyer.example'").length === 1 && failed().length === 1 && f.to === TEAM && f.status === 400 && f.error === 'Access Denied.' && /sponsorship enquiry/.test(f.subject) && f.outlook === 'http 503', JSON.stringify(failed()));
outlookOk = true; elasticSays = 200; clear();
env.ELASTIC_EMAIL_API_KEY = '';
r = await ask(4);
check('no Elastic key at all: our mailbox still sends it', boxTo(TEAM).length === 1 && mail.length === 0, JSON.stringify({ box: graph.length, elastic: mail.length }));
clear(); outlookOk = false;
r = await ask(5);
check('no Elastic key and our mailbox refuses: written down, nothing sent', r.status < 300 && failed().length === 2 && failed()[1].status === 503 && mail.length === 0, JSON.stringify(failed()[1]));
env.ELASTIC_EMAIL_API_KEY = 'played'; outlookOk = true; clear();

// ---- the Delhi free pass waiting list ----
const pass = (n) => call('/api/delhi/register', { method: 'POST', ip: '203.0.114.' + n, body: { name: 'Ravi Iyer', email: 'ravi' + n + '@example.com', mobile: '982000100' + n, company: 'Iyer Ltd', job_title: 'CTO', city: 'Pune' } });
r = await pass(1);
check('Delhi waiting list: the confirmation goes from our mailbox', r.status === 201 && boxTo('ravi1@example.com').length === 1 && /waitlisted/i.test(boxTo('ravi1@example.com')[0].m.subject) && mail.length === 0, r.text);
clear(); outlookOk = false; elasticSays = 400;
r = await pass(2);
check('...both refuse: the place is saved and the old mark is still written', r.status === 201 && rows("SELECT id FROM admin_audit WHERE action = 'delhi.mail_failed'").length === 1, r.text);
outlookOk = true; elasticSays = 200; clear();

// ---- a sign-in link ----
insert('attendees', { event_id: 1, name: 'Meera Shah', email: 'meera@example.com', badge_type: 'Delegate Pass', payment_status: 'paid' });
const before = failed().length;
r = await call('/api/events/1/attendees/send-magic-link', { method: 'POST', body: { email: 'Meera@example.com' }, ip: '203.0.115.1' });
check('a sign-in link goes from our mailbox', r.status === 200 && boxTo('meera@example.com').length === 1 && /token=/.test(boxTo('meera@example.com')[0].m.body.content) && mail.length === 0, r.text + JSON.stringify({ box: graph.length, elastic: mail.length }));
clear(); outlookOk = false; elasticSays = 400;
r = await call('/api/events/1/attendees/send-magic-link', { method: 'POST', body: { email: 'meera@example.com' }, ip: '203.0.115.2' });
const last = rows("SELECT detail FROM admin_audit WHERE action = 'mail.failed' ORDER BY id DESC LIMIT 1")[0]?.detail || '';
check('...both refuse: the person is told, and the history never holds the link', r.status === 500 && failed().length === before + 1 && /meera@example\.com/.test(last) && !/token|https?:/.test(last), r.status + ' ' + last);
outlookOk = true; elasticSays = 200; clear();

// ---- an invoice, with its PDF ----
// D1's batch gives each statement's own result, the new row's id among them; this world's gives rows only.
W.D1.batch = async (list) => { const out = []; for (const s of list) { const r = await s.run(); out.push({ results: [], ...r }); } return out; };
for (const [k, v] of [['inv_legal_name', 'Aegis Knowledge Trust'], ['inv_gstin', '27AAATA1234B1Z5'], ['inv_state', 'Maharashtra'], ['inv_state_code', '27'], ['inv_accounts_email', 'accounts@aegis.example']]) db.run('INSERT OR REPLACE INTO app_settings (key, value) VALUES (?, ?)', [k, v]);
const bill = (n) => call('/api/admin/invoices', { method: 'POST', admin: true, actor: 'Accounts', body: { buyer_name: 'Kiran Rao', buyer_email: 'kiran' + n + '@example.com', order_ref: 'ORD-' + n, payment_ref: 'REF-' + n, total_amount: 11800, buyer_address: 'Powai, Mumbai', item_desc: 'Delegate Pass - Bharat AI Innovation 2026' } });
r = await bill(1);
g = boxTo('kiran1@example.com')[0];
const file = g?.m.attachments?.[0];
check('an invoice goes from our mailbox with its PDF', r.status === 201 && !!g && file?.['@odata.type'] === '#microsoft.graph.fileAttachment' && file.contentType === 'application/pdf' && /\.pdf$/i.test(file.name) && Buffer.from(file.contentBytes, 'base64').subarray(0, 5).toString() === '%PDF-', r.text + JSON.stringify(file?.name));
check('...the accounts team has its blind copy', g?.m.bccRecipients?.[0]?.emailAddress?.address === 'accounts@aegis.example', JSON.stringify(g?.m.bccRecipients));
check('...and it is marked as emailed', !!rows('SELECT emailed_at FROM invoices WHERE id = ?', [r.json?.id])[0]?.emailed_at);
clear(); outlookOk = false; elasticSays = 400;
r = await bill(2);
const inv = r.json?.id;
check('both refuse: the invoice is there, and NOT marked as emailed', r.status === 201 && !!inv && !rows('SELECT emailed_at FROM invoices WHERE id = ?', [inv])[0]?.emailed_at, r.text);
r = await call('/api/admin/invoices/' + inv + '/email', { method: 'POST', admin: true, body: {} });
check('"Email it again" says it did not go, and why', r.status === 502 && /Access Denied/.test(r.json?.error || '') && !rows('SELECT emailed_at FROM invoices WHERE id = ?', [inv])[0]?.emailed_at, r.status + r.text);
outlookOk = true; elasticSays = 200; clear();
r = await call('/api/admin/invoices/' + inv + '/email', { method: 'POST', admin: true, body: {} });
check('...and once the mail works again it goes and is marked', r.status === 200 && boxTo('kiran2@example.com').length === 1 && !!rows('SELECT emailed_at FROM invoices WHERE id = ?', [inv])[0]?.emailed_at, r.text);
clear();

// ---- the marketplace's sign-in link ----
const co = insert('mp_companies', { company_name: 'Iyer Robotics', email: 'mp@iyer.example', password_hash: 'x' });
r = await call('/api/mp/auth/link', { method: 'POST', body: { email: 'mp@iyer.example' }, ip: '203.0.116.1' });
check('a marketplace sign-in link goes from our mailbox', boxTo('mp@iyer.example').length === 1 && mail.length === 0, r.status + r.text.slice(0, 200) + co);
clear();

// ---- the reminder to a Delhi buyer who stopped at the payment page: about their own order ----
db.run("INSERT OR IGNORE INTO events (id, title, start_date, end_date) VALUES (2, 'Bharat AI Innovation Delhi 2027', '2027-07-28', '2027-07-29')");
const buyer = insert('attendees', { event_id: 2, name: 'Nikhil Sen', email: 'nikhil@example.com', badge_type: 'Delegate Pass', payment_status: 'pending' });
insert('payment_orders', { order_id: 'BAI-T1', attendee_id: buyer, event_id: 2, gateway: 'ccavenue', pass_type: 'Delegate Pass', base_paise: 499900, gst_paise: 89982, amount_paise: 589882, currency: 'INR', status: 'created', created_at: W.ago(0.4) });
r = await call('/api/cron/tick', { method: 'POST', admin: true });
g = boxTo('nikhil@example.com')[0];
check('the Delhi pay reminder goes from our mailbox, its unsubscribe line kept', r.json?.delhi_pay_reminders?.sent === 1 && !!g && /unsubscribe/i.test(g.m.body.content) && elasticTo('nikhil@example.com').length === 0, JSON.stringify(r.json?.delhi_pay_reminders));
clear();

// ---- the switch in Admin still rules, and rounds stay with Elastic ----
await call('/api/admin/mail-route', { method: 'POST', admin: true, body: { mode: 'off' } });
r = await ask(6);
check('Outlook switched off in Admin: these go by Elastic too', graph.length === 0 && elasticTo(TEAM).length === 1);
await call('/api/admin/mail-route', { method: 'POST', admin: true, body: { mode: 'personal' } });
clear();

// ---- the reader of an Elastic request, on its own ----
const js = buildSync({ entryPoints: [fileURLToPath(new URL('../../src/lib/outlook-mail.ts', import.meta.url))], bundle: true, write: false, format: 'esm', platform: 'neutral', logLevel: 'silent' }).outputFiles[0].text;
const { outlookFromElastic: read } = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));
const E = (over = {}, rec = {}) => JSON.stringify({ Recipients: { To: ['a@b.example'], ...rec }, Content: { Body: [{ ContentType: 'HTML', Content: '<p>Hi</p>' }], From: 'Bharat AI <register@bharataiinnovation.com>', Subject: 'S', ...over } });
check('reads one email: from, to, subject, text', JSON.stringify(read(E())) === JSON.stringify({ from: { name: 'Bharat AI', email: 'register@bharataiinnovation.com' }, to: 'a@b.example', cc: [], bcc: [], subject: 'S', html: '<p>Hi</p>', personal: true }), JSON.stringify(read(E())));
check('two people, an unsubscribe line, no HTML, nonsense: left to Elastic', read(E({}, { To: ['a@b.example', 'c@d.example'] })) === null && read(E({ Headers: { 'List-Unsubscribe': '<https://x>' } })) === null && read(E({ Body: [{ ContentType: 'PlainText', Content: 'x' }] })) === null && read('{') === null && read(undefined) === null);
check('a file too big for one Microsoft call: left to Elastic', read(E({ Attachments: [{ BinaryContent: 'A'.repeat(3100000), Name: 'x.pdf', ContentType: 'application/pdf' }] })) === null);
check('a reply address that is not one is dropped, not sent', !('replyTo' in read(E({ ReplyTo: 'asha@buyer.example,in x' }))) && read(E({ ReplyTo: 'asha@buyer.example' })).replyTo === 'asha@buyer.example' && !('replyTo' in read(E({ ReplyTo: 'register@bharataiinnovation.com' }))));

// ---- no sender is left that forgets the rule ----
const src = readFileSync(new URL('../../src/index.tsx', import.meta.url), 'utf8');
const direct = [...src.matchAll(/(?<!function )elasticFetch\('https:\/\/api\.elasticemail\.com\/v4\/emails\/transactional'/g)].length;
check('six senders write to Elastic directly: the shared one, exhibitors\' mail, two rounds, the test email and the key check. A new one-to-one email calls oneToOneFetch or sendAdminEmail', direct === 6, String(direct));
done();
