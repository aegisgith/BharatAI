// A reply to an enquiry, and a message to the ticked attendees, on WhatsApp (15 Dec 2026, the organiser:
// "build sending reply, msg through whatsapp on inqury, delagte registraion everywhare"). Built worker on
// the talks world (real SQLite, the production schema); Meta is played, so what we would send is read back.
// Covers: before the WhatsApp tables; not connected; Meta has not approved "A message from our team";
// the approved message with the reply on one line and the enquiry reference; typed words inside the
// 24 hours; too long; STOP; the enquiry marked replied with a note; the team's own WhatsApp; Attendees:
// who is left out and why, the pass and event named, at most 50, admin only.
// Run after `npm run build`:  node scripts/verify/smoke-team-whatsapp.mjs
import { talksWorld, checker } from './talks-world.mjs';

const { check, done } = checker();
const W = await talksWorld({ seedTalks: false });
const { db, rows, hit, read } = W;
const PHONE = '106540352242922', WABA = '102290129340398';
const TOKEN = 'EAAG' + 'x9Zq'.repeat(40), SECRET = '0123456789abcdef0123456789abcdef';

const calls = [];
let wam = 0;
const worldFetch = globalThis.fetch;
globalThis.fetch = async (url, init = {}) => {
  const u = String(url && url.url ? url.url : url);
  if (!u.startsWith('https://graph.facebook.com/')) return worldFetch(url, init);
  const call = { path: u.replace(/^https:\/\/graph\.facebook\.com\/v\d+\.\d\//, ''), method: init.method || 'GET', body: typeof init.body === 'string' ? JSON.parse(init.body) : init.body };
  calls.push(call);
  const json = (b, status = 200) => new Response(JSON.stringify(b), { status, headers: { 'Content-Type': 'application/json' } });
  if (call.path === `${PHONE}/messages`) return json({ messaging_product: 'whatsapp', contacts: [{ input: call.body.to, wa_id: call.body.to }], messages: [{ id: 'wamid.T' + (++wam) }] });
  if (call.path.startsWith(`${WABA}/message_templates`)) return call.method === 'GET' ? json({ data: [] }) : json({ id: 'T1', status: 'PENDING', category: call.body.category });
  return json({ error: { message: 'unexpected call in this test: ' + call.path, code: 1 } }, 400);
};
const sends = () => calls.filter(c => c.path === `${PHONE}/messages`);
const as = (m, p, b) => W.as(m, p, b);
const audits = (action) => rows('SELECT * FROM admin_audit WHERE action = ? ORDER BY id', [action]);

db.run("INSERT INTO inquiries (id, event_id, inquiry_type, name, email, phone, organization, subject, message, status) VALUES (41, 2, 'booth_inquiry', 'Asha Rao', 'asha@acme.test', '98200 12345', 'Acme AI', 'Startup booth', 'Price for a startup booth?', 'new')");
const LONG = 'Thank you for asking. '.repeat(45);

// ---------- before the WhatsApp tables ----------
let r = await as('GET', '/api/admin/inquiries/41/whatsapp');
check('before the WhatsApp tables: the enquiry still opens, saying not connected', r.status === 200 && r.json?.connected === false && r.json.template === 'tables' && r.json.number === '+91 98200 12345', r.text);
r = await as('POST', '/api/admin/inquiries/41/whatsapp', { message: 'Hello' });
check('and sending says why, in words', r.status === 409 && /migration 0065/.test(r.json?.error || ''), r.text);

db.exec(read('migrations/0065_whatsapp.sql'));
r = await as('POST', '/api/admin/inquiries/41/whatsapp', { message: 'Hello' });
check('not connected: refused, nothing goes to Meta', r.status === 409 && r.json?.why === 'connect' && sends().length === 0, r.text);
await as('POST', '/api/admin/whatsapp/config', { token: TOKEN, phone_id: PHONE, waba_id: WABA, app_secret: SECRET });

// ---------- the message Meta approves ----------
r = await as('GET', '/api/admin/whatsapp/templates');
const tpl = (r.json?.templates || []).find(t => t.name === 'bhai_team_message_v1');
check('"A message from our team" is on Admin, WhatsApp, Messages: a service message, three blanks, none at the start or end', !!tpl && tpl.category === 'UTILITY' && tpl.status === 'draft'
  && (tpl.text.match(/\{\{\d\}\}/g) || []).length === 3 && !/^\{\{|\}\}$/.test(tpl.text.trim()) && tpl.samples.length === 3, JSON.stringify(tpl));
r = await as('POST', '/api/admin/whatsapp/templates/bhai_team_message_v1/submit', {});
const made = calls.filter(c => c.path === `${WABA}/message_templates` && c.method === 'POST').pop()?.body;
check('it can be sent to Meta for approval, with its samples and the stop line', r.status === 200 && made?.name === 'bhai_team_message_v1' && made.category === 'UTILITY'
  && made.components.find(x => x.type === 'BODY').example.body_text[0].length === 3 && !!made.components.find(x => x.type === 'FOOTER'), JSON.stringify(made));

r = await as('GET', '/api/admin/inquiries/41/whatsapp');
check('the desk sees: connected, waiting for Meta, they have not written to us, their number', r.status === 200 && r.json?.connected === true && r.json.template === 'PENDING' && r.json.open === false && r.json.number === '+91 98200 12345' && r.json.max === 850, r.text);
r = await as('POST', '/api/admin/inquiries/41/whatsapp', { message: 'Hello' });
check('not approved yet: refused in words that point to Messages and to my own WhatsApp', r.status === 409 && r.json?.why === 'approval' && /Messages/.test(r.json.error) && /own WhatsApp/.test(r.json.error) && sends().length === 0, r.text);

db.run("UPDATE wa_templates SET status = 'APPROVED' WHERE name = 'bhai_team_message_v1'");
r = await as('POST', '/api/admin/inquiries/41/whatsapp', { message: 'Dear {first_name},\nYour reference is {ref}.\n\nWe will call you at 11 am.' });
let m = sends().pop()?.body;
const params = m?.template?.components?.find(x => x.type === 'body')?.parameters?.map(p => p.text) || [];
check('approved: the message goes with their first name, the enquiry reference and the reply on one line (Meta refuses a new line in a blank)', r.status === 200 && r.json?.typed === false && r.json.number === '+91 98200 12345'
  && m.type === 'template' && m.template.name === 'bhai_team_message_v1' && m.to === '919820012345' && params[0] === 'Asha' && params[1] === 'your enquiry BHAI-INQ-00041'
  && params[2] === 'Dear Asha, Your reference is BHAI-INQ-00041. We will call you at 11 am.' && !params.some(p => /\n/.test(p)), JSON.stringify(m));
let inq = rows('SELECT status, admin_notes FROM inquiries WHERE id = 41')[0];
check('the enquiry counts as replied, with a note saying WhatsApp, the number and the words', inq.status === 'responded' && /\[WhatsApp to \+91 98200 12345 .*\] Dear Asha/.test(inq.admin_notes) && audits('inquiry.whatsapp').length === 1, JSON.stringify(inq));
const row = rows("SELECT kind, person, event_id, template, payload FROM wa_messages WHERE direction = 'out' ORDER BY id DESC LIMIT 1")[0];
check('the message is kept on the WhatsApp list under this enquiry, with the words as they read', row.kind === 'enquiry' && row.person === 'inq:41' && row.event_id === 2
  && JSON.parse(row.payload).text.startsWith('Hello Asha, this is the Bharat AI Innovation team, writing about your enquiry BHAI-INQ-00041.'), JSON.stringify(row));

r = await as('POST', '/api/admin/inquiries/41/whatsapp', { message: LONG });
check('too long for the approved message: refused with the count, nothing sent', r.status === 409 && r.json?.why === 'long' && /850/.test(r.json.error) && sends().length === 1, r.json?.error);
r = await as('POST', '/api/admin/inquiries/41/whatsapp', { message: '   ' });
check('an empty reply is refused', r.status === 400, r.text);
r = await as('POST', '/api/admin/inquiries/41/whatsapp', { message: 'Hi', number: '12345' });
check('a number that is not complete is refused in words', r.status === 409 && r.json?.why === 'number', r.text);

// They wrote to us: within 24 hours the reply goes as typed, new lines and all, and may be long.
db.run("INSERT INTO wa_contacts (wa_number, name, last_in_at) VALUES ('919820012345', 'Asha', datetime('now', '-2 hours'))");
r = await as('GET', '/api/admin/inquiries/41/whatsapp');
check('the desk sees they wrote in the last 24 hours', r.json?.open === true, r.text);
r = await as('POST', '/api/admin/inquiries/41/whatsapp', { message: 'Line one.\n\nLine two. ' + LONG });
m = sends().pop()?.body;
check('inside the 24 hours: typed words, greeting and sign-off, new lines kept, longer is fine', r.status === 200 && r.json?.typed === true && m.type === 'text'
  && m.text.body.startsWith('Hello Asha,\n\nLine one.\n\nLine two.') && m.text.body.endsWith('\n\nTeam Bharat AI Innovation'), JSON.stringify(m).slice(0, 300));
r = await as('GET', '/api/admin/inquiries/41/whatsapp');
check('the desk lists what went: newest first, typed or approved, who sent it', r.json?.sent?.length === 2 && r.json.sent[0].how === 'typed' && r.json.sent[1].how === 'approved' && r.json.sent[0].number === '+91 98200 12345', JSON.stringify(r.json?.sent));

db.run("UPDATE wa_contacts SET opted_out_at = datetime('now'), opted_out_by = 'reply' WHERE wa_number = '919820012345'");
r = await as('POST', '/api/admin/inquiries/41/whatsapp', { message: 'Hello again' });
check('a number that said STOP is never written to', r.status === 409 && r.json?.why === 'stopped' && sends().length === 2, r.text);

r = await as('POST', '/api/admin/inquiries/41/whatsapp', { own: true, number: '919820012345', message: 'Hello {first_name}' });
check('from my own WhatsApp: only logged, nothing sent from our number', r.status === 200 && r.json?.text === 'Hello Asha,\n\nHello Asha\n\nTeam Bharat AI Innovation' && audits('inquiry.whatsapp-own').length === 1 && sends().length === 2, r.text);
check('a refused send is logged with the reason', audits('inquiry.whatsapp-failed').length >= 4, audits('inquiry.whatsapp-failed').length);
check('an enquiry that is not there: 404', (await as('GET', '/api/admin/inquiries/999/whatsapp')).status === 404 && (await as('POST', '/api/admin/inquiries/999/whatsapp', { message: 'x' })).status === 404, '');

// ---------- Attendees: the ticked ones ----------
db.run("INSERT INTO events (id, title, venue, start_date, end_date, status) VALUES (2, 'Bharat AI Innovation Delhi 2027', 'Bharat Mandapam', '2027-07-28', '2027-07-29', 'upcoming')");
db.run("INSERT INTO attendees (id, event_id, name, email, mobile, badge_type, payment_status) VALUES (501, 2, 'Jagdeep Singh', 'j@x.test', '+91 98200 55501', 'Delegate Pass', 'pending'), (502, 2, 'No Phone', 'n@x.test', '', 'Visitor Pass', 'paid'), (503, 2, 'Short Number', 's@x.test', '12345', 'Visitor Pass', 'paid'), (504, 2, 'Said Stop', 'st@x.test', '9820099999', 'Visitor Pass', 'paid')");
db.run("INSERT INTO wa_contacts (wa_number, opted_out_at, opted_out_by) VALUES ('919820099999', datetime('now'), 'reply')");
r = await as('POST', '/api/admin/attendees/whatsapp', { ids: [501, 502, 503, 504], dry: true });
const by = Object.fromEntries((r.json?.people || []).map(p => [p.id, p]));
check('the check: who it reaches, and each person left out with the reason', r.status === 200 && r.json.connected === true && r.json.template === 'APPROVED' && by[501].number === '+91 98200 55501' && by[501].how === 'approved'
  && by[502].why === 'No mobile number' && by[503].why === 'The mobile number is not complete' && by[504].why === 'Asked us to stop WhatsApp messages' && sends().length === 2, JSON.stringify(r.json));
r = await as('POST', '/api/admin/attendees/whatsapp', { ids: [501, 502, 503, 504], message: 'Your pass is not paid yet.' });
m = sends().pop()?.body;
const ap = m?.template?.components?.find(x => x.type === 'body')?.parameters?.map(p => p.text) || [];
check('the send: one message, naming their pass and the event; the others say why not', r.status === 200 && r.json?.sent === 1 && sends().length === 3 && m.to === '919820055501'
  && ap[0] === 'Jagdeep' && ap[1] === 'your Delegate Pass for Bharat AI Innovation Delhi 2027' && ap[2] === 'Your pass is not paid yet.'
  && r.json.people.filter(p => !p.ok).length === 3, JSON.stringify(r.json));
const arow = rows("SELECT kind, attendee_id, event_id FROM wa_messages WHERE direction = 'out' ORDER BY id DESC LIMIT 1")[0];
check('kept on the WhatsApp list under that attendee and their event, and logged', arow.kind === 'team' && arow.attendee_id === 501 && arow.event_id === 2 && audits('attendees.whatsapp').length === 1, JSON.stringify(arow));
r = await as('POST', '/api/admin/attendees/whatsapp', { ids: [501], message: '' });
check('an empty message is refused', r.status === 400, r.text);
r = await as('POST', '/api/admin/attendees/whatsapp', { ids: Array.from({ length: 51 }, (_, i) => i + 1), dry: true });
check('more than 50 is refused, pointing to Admin, WhatsApp', r.status === 400 && /Admin, WhatsApp/.test(r.json?.error || ''), r.text);
r = await as('POST', '/api/admin/attendees/whatsapp', { ids: [] });
check('nobody ticked is refused', r.status === 400, r.text);
db.run("UPDATE wa_templates SET status = 'PENDING' WHERE name = 'bhai_team_message_v1'");
r = await as('POST', '/api/admin/attendees/whatsapp', { ids: [501, 502], message: 'Hello' });
check('not approved: nobody gets it, each says why, nothing goes to Meta', r.status === 200 && r.json?.sent === 0 && r.json.people.every(p => !p.ok) && sends().length === 3, JSON.stringify(r.json));

// ---------- admin only ----------
check('without admin every route is refused', (await hit('GET', '/api/admin/inquiries/41/whatsapp')).status === 401 && (await hit('POST', '/api/admin/inquiries/41/whatsapp', { message: 'x' })).status === 401
  && (await hit('POST', '/api/admin/attendees/whatsapp', { ids: [501], message: 'x' })).status === 401, '');

done();
