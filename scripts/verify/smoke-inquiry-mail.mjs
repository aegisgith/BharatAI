// Emails to an enquiry: delivered? opened? (15 Dec 2026; src/routes/inquiry-mail.ts).
// The organiser: "we replied to pavan.nanda@riskhawk.net email is not delivired to him",
// "we need to see whom we have reloned as well", "and if they have opened or not".
// Run: npm run build, then node scripts/verify/smoke-inquiry-mail.mjs
import { makeWorld, check, done, mail, bodyOf } from './inquiry-world.mjs';

const W = makeWorld({ pipeline: true });
const { call, insert, rows, ago } = W;

// The email service, played with its event log: the reply gets tid-1, held back by their server;
// an older email (no tid kept) is found by its address and time and was delivered.
const played = globalThis.fetch;
let oldSentAt = '';
const graph = []; let graphAnswer = 202, tokenAsks = 0;
globalThis.fetch = async (url, init) => {
  const u = String(url);
  if (u.includes('/v4/emails/transactional')) { mail.push(JSON.parse(init.body)); return new Response(JSON.stringify({ TransactionID: 'tid-1', MessageID: 'm-1' }), { status: 200 }); }
  if (u.includes('/v4/events/tid-1')) return Response.json([
    { TransactionID: 'tid-1', To: 'pavan@riskhawk.example', EventType: 'Submission', EventDate: '2026-11-12T04:30:00' },
    { TransactionID: 'tid-1', To: 'pavan@riskhawk.example', EventType: 'FailedAttempt', EventDate: '2026-11-12T04:31:00', NextTryOn: '2026-11-12T05:31:00', Message: '451 4.7.500 Server busy. Throttled' },
    { TransactionID: 'tid-1', To: 'pavan@riskhawk.example', EventType: 'FailedAttempt', EventDate: '2026-11-12T05:31:00', NextTryOn: '2026-11-12T06:31:00', Message: '451 4.7.500 Server busy. Throttled' },
  ]);
  if (u.includes('/v4/events?')) return Response.json([
    { TransactionID: 'tid-other', To: 'someone@else.example', EventType: 'Submission', EventDate: oldSentAt.replace(' ', 'T') },
    { TransactionID: 'tid-old', To: 'old@buyer.example', EventType: 'Submission', EventDate: oldSentAt.replace(' ', 'T') },
  ]);
  if (u.includes('/v4/events/tid-old')) return Response.json([{ TransactionID: 'tid-old', To: 'old@buyer.example', EventType: 'Sent', EventDate: '2026-11-12T03:00:05' }]);
  // Our Outlook mailbox (src/lib/outlook-mail.ts), played: a token, then sendMail answers graphAnswer.
  if (u.startsWith('https://login.microsoftonline.com/')) { tokenAsks++; return Response.json({ access_token: 'tok-1', expires_in: 3600 }); }
  if (u.startsWith('https://graph.microsoft.com/')) { graph.push({ url: u, auth: init.headers.Authorization, body: JSON.parse(init.body) }); return new Response(graphAnswer === 202 ? null : '{"error":{"code":"ErrorServerBusy"}}', { status: graphAnswer }); }
  return played(url, init);
};

const id = insert('inquiries', { event_id: 1, status: 'new', inquiry_type: 'sponsorship', name: 'Pavan Nanda', email: 'pavan@riskhawk.example', organization: 'RiskHawk', subject: 'Sponsor', message: 'Tell me more', metadata: '{}', created_at: ago(5) });
let r = await call('/api/admin/inquiries/' + id + '/reply', { method: 'POST', admin: true, actor: 'Raj Kadam', body: { subject: 'Re: your enquiry', message: 'Here are the details.' } });
const m = mail.find((x) => (x.Recipients?.To || []).includes('pavan@riskhawk.example'));
const px = /\/iq\/o\.gif\?i=(\d+)&e=([0-9a-z]+)&s=([0-9a-f]{32})/.exec(bodyOf(m));
check('a reply goes, with one small open-mark picture tied to this enquiry', r.status === 200 && !!px && Number(px[1]) === id, r.text);
const a = rows("SELECT detail FROM admin_audit WHERE action = 'inquiry.reply' AND entity_id = ?", [String(id)])[0];
const d = JSON.parse(a?.detail || '{}');
check('the reply\'s history row keeps Elastic\'s id and the open mark\'s code', d.tid === 'tid-1' && px && d.e === px[2], a?.detail);

r = await call('/api/admin/inquiries', { admin: true });
let row = (r.json?.inquiries || []).find((x) => x.id === id);
check('the desk list: we replied, by whom, not opened yet', row?.mail?.n === 1 && row.mail.last_kind === 'reply' && row.mail.last_by === 'Raj Kadam' && row.mail.opened === false, JSON.stringify(row?.mail));

r = await call('/api/admin/inquiries/' + id + '/mail');
check('"Emails we sent" needs Admin', r.status === 401 || r.status === 403, String(r.status));
r = await call('/api/admin/inquiries/' + id + '/mail', { admin: true });
const one = r.json?.mails?.[0] || {};
check('"Emails we sent": held back by their server, when it is tried again, why, how many tries',
  one.delivery?.state === 'waiting' && one.delivery.next_try === '2026-11-12T06:31:00' && /Throttled/.test(one.delivery.reason) && one.delivery.tries === 2 && one.opened === false && one.by === 'Raj Kadam', JSON.stringify(one));

// The picture: a wrong signature counts nothing; the right one counts, every time.
let g = await call('/iq/o.gif?i=' + id + '&e=' + px[2] + '&s=' + '0'.repeat(32));
check('the picture answers a wrong signature, and counts nothing', g.status === 200 && rows("SELECT COUNT(*) AS n FROM admin_audit WHERE action = 'inquiry.mail.opened'")[0].n === 0);
const pic = await W.worker.fetch(new Request('https://bharataiinnovation.com' + px[0]), W.env, W.ctx); await W.settle();
check('the picture is a GIF that is never cached', pic.status === 200 && pic.headers.get('Content-Type') === 'image/gif' && /no-store/.test(pic.headers.get('Cache-Control') || ''));
await call(px[0]);
r = await call('/api/admin/inquiries', { admin: true });
row = (r.json?.inquiries || []).find((x) => x.id === id);
check('opened: the list says so', row?.mail?.opened === true && row.mail.opens === 2, JSON.stringify(row?.mail));
r = await call('/api/admin/inquiries/' + id + '/mail', { admin: true });
check('opened: "Emails we sent" says when and how often', r.json?.mails?.[0]?.opened?.n === 2 && !!r.json.mails[0].opened.first, JSON.stringify(r.json?.mails?.[0]?.opened));
const forged = await call('/iq/o.gif?i=' + (id + 1) + '&e=' + px[2] + '&s=' + px[3]);
check('the same signature on another enquiry counts nothing', forged.status === 200 && rows("SELECT COUNT(*) AS n FROM admin_audit WHERE action = 'inquiry.mail.opened' AND entity_id = ?", [String(id + 1)])[0].n === 0);

// An email sent before today: no id kept. It is found once by address and time, and the id is kept.
const old = insert('inquiries', { event_id: 1, status: 'responded', inquiry_type: 'sponsorship', name: 'Old Buyer', email: 'old@buyer.example', organization: 'Old Co', subject: 'Earlier', message: 'x', metadata: '{}', created_at: ago(30) });
oldSentAt = ago(2);
insert('admin_audit', { actor: 'Tushar', actor_kind: 'admin', action: 'inquiry.reply', entity: 'inquiry', entity_id: String(old), detail: JSON.stringify({ to: 'old@buyer.example', subject: 'Re: earlier' }), created_at: oldSentAt });
r = await call('/api/admin/inquiries/' + old + '/mail', { admin: true });
const o1 = r.json?.mails?.[0] || {};
check('an older email: found by its address and time, delivered, opens not tracked', o1.delivery?.state === 'delivered' && o1.opened === null && o1.subject === 'Re: earlier', JSON.stringify(o1));
check('...and its id is kept, so the next look is quick', JSON.parse(rows("SELECT detail FROM admin_audit WHERE action = 'inquiry.reply' AND entity_id = ?", [String(old)])[0].detail).tid === 'tid-old');
r = await call('/api/admin/inquiries', { admin: true });
row = (r.json?.inquiries || []).find((x) => x.id === old);
check('the list: an older reply is "We replied", opened not known', row?.mail?.n === 1 && row.mail.opened === null, JSON.stringify(row?.mail));
row = (r.json?.inquiries || []).find((x) => x.status === 'new' && x.mail);
check('an enquiry nobody wrote to carries no mail line', !row, JSON.stringify(row));

// Delivered? on the list itself (the organiser: "show if email opned / clicked or not"): the answer is
// kept on the history row, so the list does not ask the email service again and again.
row = (r.json?.inquiries || []).find((x) => x.id === id);
check('the list: the reply held back by their server says so', row?.mail?.delivery?.state === 'waiting', JSON.stringify(row?.mail));
row = (r.json?.inquiries || []).find((x) => x.id === old);
check('the list: the older email says delivered', row?.mail?.delivery?.state === 'delivered', JSON.stringify(row?.mail));
check('...and that answer is kept on its history row', JSON.parse(rows("SELECT detail FROM admin_audit WHERE action = 'inquiry.reply' AND entity_id = ?", [String(old)])[0].detail).dl?.state === 'delivered');

// Our own Outlook mailbox first, Elastic after (the organiser, 15 Dec 2026).
const elasticBefore = mail.length;
Object.assign(W.env, { MS_TENANT_ID: 'tenant-1', MS_CLIENT_ID: 'client-1', MS_CLIENT_SECRET: 'secret-1' });
const o2 = insert('inquiries', { event_id: 1, status: 'new', inquiry_type: 'sponsorship', name: 'Asha Rao', email: 'asha@buyer.example', organization: 'Buyer Co', subject: 'Booth', message: 'Price?', metadata: '{}', created_at: ago(3) });
r = await call('/api/admin/inquiries/' + o2 + '/reply', { method: 'POST', admin: true, actor: 'Raj Kadam', body: { subject: 'Re: booth', message: 'Here it is.' } });
const gm = graph[0];
check('a reply goes from our Outlook mailbox, not Elastic', r.status === 200 && graph.length === 1 && mail.length === elasticBefore && /\/users\/[^/]+%40bharataiinnovation\.com\/sendMail$/.test(gm?.url || '') && gm.auth === 'Bearer tok-1', JSON.stringify({ status: r.status, url: gm?.url, el: mail.length - elasticBefore }));
check('...to them, with the subject, the open mark, kept in Sent Items',
  gm?.body?.message?.toRecipients?.[0]?.emailAddress?.address === 'asha@buyer.example' && gm.body.message.subject === 'Re: booth' && /\/iq\/o\.gif\?i=/.test(gm.body.message.body.content) && gm.body.saveToSentItems === true, JSON.stringify(gm?.body?.message?.toRecipients));
check('...its history row says Outlook', JSON.parse(rows("SELECT detail FROM admin_audit WHERE action = 'inquiry.reply' AND entity_id = ?", [String(o2)])[0].detail).via === 'outlook');
check('...and today\'s count is 1', rows("SELECT value FROM app_settings WHERE key LIKE 'outlook_sent:%'")[0]?.value === '1');
r = await call('/api/admin/inquiries/' + o2 + '/mail', { admin: true });
check('"Emails we sent": sent from our Outlook mailbox', r.json?.mails?.[0]?.delivery?.state === 'outlook', JSON.stringify(r.json?.mails?.[0]));
r = await call('/api/admin/inquiries', { admin: true });
check('the list: sent from our Outlook', (r.json?.inquiries || []).find((x) => x.id === o2)?.mail?.delivery?.state === 'outlook');

const again = async (n) => { await call('/api/admin/inquiries/' + o2 + '/reply', { method: 'POST', admin: true, actor: 'Raj Kadam', body: { subject: 'Re: booth ' + n, message: 'Again.' } }); };
graphAnswer = 503;
let g0 = graph.length, e0 = mail.length;
await again(2);
check('Outlook refuses: the same email goes by Elastic, nothing lost', graph.length === g0 + 1 && mail.length === e0 + 1, JSON.stringify({ g: graph.length - g0, e: mail.length - e0 }));
check('...and the refused one is not counted', rows("SELECT value FROM app_settings WHERE key LIKE 'outlook_sent:%'")[0]?.value === '1');
graphAnswer = 202;
r = await call('/api/admin/mail-route', { method: 'POST', admin: true, body: { cap: 1 } });
g0 = graph.length; e0 = mail.length;
await again(3);
check('the day\'s Outlook quota used: Elastic sends', r.status === 200 && graph.length === g0 && mail.length === e0 + 1, JSON.stringify({ s: r.status, g: graph.length - g0, e: mail.length - e0 }));
await call('/api/admin/mail-route', { method: 'POST', admin: true, body: { cap: 100, mode: 'off' } });
g0 = graph.length; e0 = mail.length;
await again(4);
check('Outlook switched off in Admin: Elastic sends', graph.length === g0 && mail.length === e0 + 1);
r = await call('/api/admin/mail-route', { method: 'POST', admin: true, body: { mode: 'personal' } });
g0 = graph.length;
await again(5);
r = await call('/api/admin/mail-route', { admin: true });
check('the mail route reads back: on, personal, 2 of 100 today', graph.length === g0 + 1 && r.json?.outlook === true && r.json.mode === 'personal' && r.json.today?.sent === 2 && r.json.today.cap === 100 && tokenAsks === 1, JSON.stringify({ ...r.json, tokenAsks }));
r = await call('/api/admin/mail-route?check=1', { admin: true });
check('the token check: Microsoft gives a token, nothing is sent', r.json?.check?.ok === true, JSON.stringify(r.json?.check));
check('the mail route needs Admin', [401, 403].includes((await call('/api/admin/mail-route')).status));
check('a cap past Microsoft\'s own stop is refused', (await call('/api/admin/mail-route', { method: 'POST', admin: true, body: { cap: 20000 } })).status === 400);
done();
