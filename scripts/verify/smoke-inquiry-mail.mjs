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
done();
