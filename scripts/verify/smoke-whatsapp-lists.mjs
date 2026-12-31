// Built-worker checks for WhatsApp lists, named sends, sends for later, blanks filled from a
// list, and each button's count (31 Dec 2026, src/routes/whatsapp-lists.ts, migration 0081), on
// real SQLite. Sending later is older (0079); here it goes with a list and a name. Meta is played here: nothing leaves this machine.
// Run after `npm run build`:  node scripts/verify/smoke-whatsapp-lists.mjs
import { createHmac } from 'node:crypto';
import { talksWorld, checker } from './talks-world.mjs';

const { check, done } = checker();
const W = await talksWorld({ seedTalks: false });
const { db, rows, hit, as, read } = W;
const SITE = 'https://bharataiinnovation.com';
const PHONE = '106540352242922', WABA = '102290129340398', SECRET = '0123456789abcdef0123456789abcdef', TOKEN = 'EAAG' + 'x9Zq'.repeat(40);
const calls = [];
let wam = 0, refuse = {};
const worldFetch = globalThis.fetch;
globalThis.fetch = async (url, init = {}) => {
  const u = String(url && url.url ? url.url : url);
  if (!u.startsWith('https://graph.facebook.com/')) return worldFetch(url, init);
  const call = { path: u.replace(/^https:\/\/graph\.facebook\.com\/v\d+\.\d\//, ''), method: init.method || 'GET', body: typeof init.body === 'string' ? JSON.parse(init.body) : init.body };
  calls.push(call);
  const json = (b, status = 200) => new Response(JSON.stringify(b), { status, headers: { 'Content-Type': 'application/json' } });
  if (call.path === `${PHONE}/messages`) {
    const code = refuse[call.body.to];
    if (code) return json({ error: { message: 'no', code } }, 400);
    return json({ messages: [{ id: 'wamid.L' + (++wam) }] });
  }
  if (call.path.startsWith(`${WABA}/message_templates`) && call.method === 'POST') return json({ id: 'T1', status: 'PENDING', category: call.body.category });
  return json({ data: [] });
};
const sends = () => calls.filter(c => c.path === `${PHONE}/messages`);
const hook = async (value) => {
  const raw = JSON.stringify({ object: 'whatsapp_business_account', entry: [{ id: WABA, changes: [{ field: 'messages', value: { messaging_product: 'whatsapp', metadata: { phone_number_id: PHONE }, ...value } }] }] });
  return (await W.fetchRaw(new Request(SITE + '/api/whatsapp/webhook', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Hub-Signature-256': 'sha256=' + createHmac('sha256', SECRET).update(raw).digest('hex') }, body: raw }))).status;
};
const tick = () => as('POST', '/api/admin/whatsapp/tick', {});
const tapped = async (path) => (await W.fetchRaw(new Request(SITE + path, { redirect: 'manual', headers: { 'User-Agent': 'Mozilla/5.0 (Android 15)' } }))).headers.get('location');
// The time in India, n minutes from now, as the screen's box gives it.
const ist = (min) => new Date(Date.now() + min * 60000 + 5.5 * 3600000).toISOString().slice(0, 16);

for (const m of ['0051_leads_and_daily_checkins', '0064_event_photos', '0065_whatsapp', '0066_whatsapp_template_spec', '0079_whatsapp_inbox', '0080_whatsapp_more']) db.exec(read(`migrations/${m}.sql`));
await as('POST', '/api/admin/whatsapp/config', { token: TOKEN, phone_id: PHONE, waba_id: WABA, app_secret: SECRET });
db.run("INSERT OR REPLACE INTO app_settings (key, value) VALUES ('whatsapp_hours', '0-24'), ('whatsapp_per_minute', '60')");

// ---------- before the migration ----------
let r = await as('GET', '/api/admin/whatsapp');
check('before migration 0081 the screen works and says what is left', r.status === 200 && r.json.ready === true && r.json.lists_ready === false && /0081/.test(r.json.lists_command) && r.json.lists.length === 0, r.text.slice(0, 200));
r = await as('GET', '/api/admin/whatsapp/lists');
check('the Lists tab says the same, and nothing breaks', r.status === 409 && /0081/.test(r.json.error), r.text.slice(0, 200));
check('a minute of the clock still runs', (await tick()).status === 200, '');
db.exec(read('migrations/0081_whatsapp_lists.sql'));
db.exec(read('migrations/0081_whatsapp_lists.sql'));
check('the migration can run twice', rows('SELECT COUNT(*) AS n FROM wa_lists')[0].n === 0, '');
check('nobody outside the team reads or changes a list', (await hit('GET', '/api/admin/whatsapp/lists')).status === 401 && (await hit('POST', '/api/admin/whatsapp/lists', { name: 'x', text: '9820070001' })).status === 401, '');

// ---------- reading a sheet ----------
const SHEET = 'Full Name,Mobile No.,Company Name,Booth No,Amount Due,Registration ID,Session Date,Slot,Kitty\r\n'
  + 'Rina Shah,98200 70001,"Shah, Rao & Co",B12,"Rs 25,000",BAI-1201,28 Jul 2027,3:30 PM,x\r\n'
  + 'Amit Rao,+91 98200 70002,Rao Labs,B13,,BAI-1202,28 Jul 2027,4:00 PM,x\r\n'
  + 'Lee Wong,+65 9123 4567,Wong Pte,B14,"Rs 45,000",BAI-1203,29 Jul 2027,4:30 PM,x\r\n'
  + 'Rina Again,9820070001,Other,B15,"Rs 1",x,x,x,x\r\nLandline,022 2345 6789,Old Co,,,,,,\r\nBig,9.82007E+09,Lost,,,,,,\r\nNobody,,Empty,,,,,,\r\n';
r = await as('POST', '/api/admin/whatsapp/lists', { text: SHEET, dry: true });
check('a look at the sheet keeps nothing', r.status === 200 && rows('SELECT COUNT(*) AS n FROM wa_lists')[0].n === 0, r.text.slice(0, 200));
check('it finds three people and says why the others are out', r.json.count === 3 && r.json.skipped.same_number === 1 && r.json.skipped.bad_number === 2 && r.json.skipped.no_number === 1, JSON.stringify(r.json.skipped));
check('it says which columns it used and which it did not', r.json.columns.some(x => x.column === 'Amount Due' && x.as === 'amount') && r.json.unused.join() === 'Kitty', JSON.stringify([r.json.columns, r.json.unused]));
r = await as('POST', '/api/admin/whatsapp/lists', { text: SHEET });
check('a list needs a name', r.status === 400 && r.json.field === 'name', r.text.slice(0, 200));
r = await as('POST', '/api/admin/whatsapp/lists', { text: SHEET, name: 'Finalists', source: 'The sheet of 30 Dec' });
const L = r.json?.id;
check('the list is saved', r.status === 200 && r.json.added === 3 && r.json.lists.length === 1 && r.json.lists[0].people === 3, r.text.slice(0, 300));
const kept = rows("SELECT * FROM wa_list_people WHERE wa_number = '919820070001'")[0];
check('a comma inside quotes stays, the first row of a number wins', JSON.parse(kept.vals).company === 'Shah, Rao & Co' && JSON.parse(kept.vals).amount === 'Rs 25,000' && kept.name === 'Rina Shah', JSON.stringify(kept));
check('a number of another country keeps its code', !!rows("SELECT 1 FROM wa_list_people WHERE wa_number = '6591234567'").length, '');
r = await as('POST', '/api/admin/whatsapp/lists', { text: '9820070009', name: 'finalists' });
check('the same name twice is refused, and it says which list', r.status === 409 && r.json.same === L, r.text.slice(0, 200));
r = await as('POST', '/api/admin/whatsapp/lists', { text: 'Name\tMobile\tCompany\nAmit K Rao\t9820070002\t\nNew One\t9820070003\tNew Co', add_to: L });
check('a paste from Excel adds to a list: one new, one already there', r.status === 200 && r.json.added === 1 && r.json.already === 1, r.text.slice(0, 200));
const amit = rows("SELECT * FROM wa_list_people WHERE wa_number = '919820070002'")[0];
check('an empty cell wipes nothing', amit.name === 'Amit K Rao' && JSON.parse(amit.vals).company === 'Rao Labs', JSON.stringify(amit));
r = await as('POST', '/api/admin/whatsapp/lists', { text: 'Asha Mehta, 98765 43210\n98765 43211\nasha@x.in, 9876543212, Meera', name: 'Pasted' });
const P = r.json?.id;
check('lines without headings work', r.json.added === 3 && rows("SELECT name FROM wa_list_people WHERE wa_number = '919876543212'")[0].name === 'Meera', r.text.slice(0, 300));
check('a file with no mobile in it is refused in plain words', /No mobile number/.test((await as('POST', '/api/admin/whatsapp/lists', { text: 'Name,City\nA,B', name: 'z' })).json.error), '');

// ---------- a message with a list's blanks ----------
r = await as('POST', '/api/admin/whatsapp/templates', { title: 'Payment', category: 'UTILITY', greet: true,
  body: 'the payment of [Amount] for [Company] ([Reference]) for booth [Booth] is still open. If you have paid, please ignore this message.',
  buttons: [{ type: 'url', text: 'Pay now', url: 'https://bharataiinnovation.com/pay?ref=[Reference]' }, { type: 'url', text: 'Floor plan', url: 'https://bharataiinnovation.com/delhi-exhibit' }, { type: 'reply', text: 'Already paid' }] });
const T = r.json?.name;
check('a message with blanks from a list is saved', r.status === 200 && !!T, r.text.slice(0, 300));
check('it says what a list must have', r.json.templates.find(t => t.name === T).needs.sort().join() === 'amount,booth,company,reference', JSON.stringify(r.json.templates.find(t => t.name === T).needs));
check('a blank in the site name of a link is refused', (await as('POST', '/api/admin/whatsapp/templates', { title: 'Bad', body: 'Look at this page of ours today.', buttons: [{ type: 'url', text: 'Go', url: 'https://[Company].com/x' }] })).status === 400, '');
check('a message cannot end with a blank', (await as('POST', '/api/admin/whatsapp/templates', { title: 'Bad', body: 'Your jury time is at [Time]' })).json.field === 'body', '');
r = await as('POST', `/api/admin/whatsapp/templates/${T}/submit`, {});
const asked = calls.find(c => c.method === 'POST' && c.path.startsWith(`${WABA}/message_templates`))?.body;
const bodyPart = asked?.components.find(x => x.type === 'BODY');
check('Meta gets the words numbered, with a sample for each blank', /Hello \{\{1\}\},\n\nthe payment of \{\{2\}\} for \{\{3\}\} \(\{\{4\}\}\) for booth \{\{5\}\}/.test(bodyPart?.text || '') && bodyPart.example.body_text[0].length === 5 && !/\[/.test(JSON.stringify(bodyPart.text)), JSON.stringify(bodyPart));
db.run("UPDATE wa_templates SET status = 'APPROVED', meta_category = category WHERE builtin = 0");

const spec = { kind: 'custom', template: T, audience: 'saved:' + L, only_new: true };
r = await as('POST', '/api/admin/whatsapp/audience', spec);
check('someone with an empty blank is left out, never sent a dash', r.json.count === 2 && r.json.skipped.some(s => s.why === 'no_value' && s.n === 2), r.text.slice(0, 300));
check('a service message says nothing about yes', r.json.no_yes === 0, '');
check('the preview reads as the first person gets it', /Shah, Rao & Co|Wong Pte/.test(r.json.preview.text) && !/\[/.test(r.json.preview.text), r.json.preview.text);
r = await as('POST', '/api/admin/whatsapp/audience', { ...spec, audience: 'everyone' });
check('everyone registered cannot get a message with a list blank', r.json.count === 0, r.text.slice(0, 200));
r = await as('POST', '/api/admin/whatsapp/audience', { ...spec, audience: 'saved:999' });
check('a list that is gone is said so', r.status === 400 && /not here/.test(r.json.error), r.text.slice(0, 200));
r = await as('POST', '/api/admin/whatsapp/send', { ...spec, expect: 2, title: 'Fees, first call' });
const B = r.json?.batch;
check('the send starts, under the name the team gave it', r.status === 200 && rows('SELECT title, status, audience FROM wa_batches WHERE id = ?', [B])[0].title === 'Fees, first call', r.text.slice(0, 200));
await tick();
const toRina = sends().find(x => x.body.to === '919820070001')?.body.template;
check('each person gets their own words', toRina?.components.find(x => x.type === 'body').parameters.map(p => p.text).join('|') === 'Rina|Rs 25,000|Shah, Rao & Co|BAI-1201|B12', JSON.stringify(toRina));
const rowOf = (n) => rows('SELECT * FROM wa_messages WHERE batch_id = ? AND wa_number = ?', [B, n])[0];
const btns = toRina.components.filter(x => x.type === 'button');
check('the link buttons sit after the quick reply', btns.map(b => b.index).join() === '1,2', JSON.stringify(btns));
const go = await tapped('/w/' + btns[0].parameters[0].text);
check('the link carries their own reference', go === 'https://bharataiinnovation.com/pay?ref=BAI-1201', String(go));
await tapped('/w/' + btns[0].parameters[0].text);
const toLee = sends().find(x => x.body.to === '6591234567').body.template.components.filter(x => x.type === 'button');
await tapped('/w/' + toLee[1].parameters[0].text);
await hook({ statuses: [{ id: rowOf('919820070001').wamid, status: 'delivered', timestamp: String(Math.floor(Date.now() / 1000)) }] });
await hook({ contacts: [{ profile: { name: 'Rina' }, wa_id: '919820070001' }], messages: [{ from: '919820070001', id: 'wamid.IN1', timestamp: String(Math.floor(Date.now() / 1000) + 2), type: 'button', button: { text: 'Already paid' }, context: { id: rowOf('919820070001').wamid } }] });
r = await as('GET', '/api/admin/whatsapp/batches/' + B);
check('one send opened: its list, its words, each button counted once per person', r.json.audience_words === 'The list "Finalists"' && r.json.buttons.map(b => b.text + ':' + b.people).join() === 'Already paid:1,Pay now:1,Floor plan:1' && r.json.replied === 1 && /Hello/.test(r.json.message.text), r.text.slice(0, 500));
r = await W.as('GET', '/api/admin/whatsapp/batches/' + B + '/report');
check('the report says what they answered', /Their first answer/.test(r.text) && /Already paid/.test(r.text), r.text.slice(0, 300));
r = await as('POST', '/api/admin/whatsapp/send', { kind: 'custom', template: T, audience: 'one', number: '98200 70003', name: 'New One' });
check('one person with an empty blank is refused, with the reason', r.status === 409 && /Not sent: they have nothing on their list/.test(r.json.error), r.text.slice(0, 200));
r = await as('POST', '/api/admin/whatsapp/send', { kind: 'custom', template: T, audience: 'one', number: '98200 70001', name: '', only_new: false });
check('one person by hand is filled from our lists', r.status === 200 && sends().slice(-1)[0].body.template.components.find(x => x.type === 'body').parameters[1].text === 'Rs 25,000', r.text.slice(0, 200));

// ---------- news, and who said yes ----------
r = await as('POST', '/api/admin/whatsapp/templates', { title: 'Booths open', category: 'MARKETING', greet: true, body: 'booths for Bharat AI Innovation in New Delhi are open. See the floor plan and choose your place.' });
const N = r.json.name;
db.run("UPDATE wa_templates SET status = 'APPROVED', meta_category = category WHERE builtin = 0");
db.run("INSERT INTO admin_audit (actor, actor_kind, action, entity, entity_id, detail) VALUES ('visitor', 'public', 'whatsapp.yes', 'whatsapp', '919876543210', '{}')");
const news = { kind: 'custom', template: N, audience: 'saved:' + P };
r = await as('POST', '/api/admin/whatsapp/audience', news);
check('news to a list says how many never said yes', r.json.count === 3 && r.json.no_yes === 2, r.text.slice(0, 200));
r = await as('POST', '/api/admin/whatsapp/audience', { ...news, only_yes: true });
check('and can go only to the ones who did', r.json.count === 1 && r.json.no_yes === 0 && r.json.skipped.some(s => s.why === 'no_yes' && s.n === 2), r.text.slice(0, 200));
await as('POST', '/api/admin/whatsapp/stop', { number: '9876543211' });
r = await as('POST', '/api/admin/whatsapp/audience', news);
check('STOP is respected on a list', r.json.count === 2 && r.json.skipped.some(s => s.why === 'stopped'), r.text.slice(0, 200));

// ---------- later ----------
for (const [at, why] of [['', null], ['2020-01-01T10:00', /passed/], [ist(60 * 24 * 40), /next 30 days/], ['2027-02-31T10:00', /does not exist/]]) if (why) {
  const x = await as('POST', '/api/admin/whatsapp/send', { ...news, expect: 2, send_at: at });
  check('a time that cannot be is refused: ' + at.slice(0, 10).replace(/\d{4}-\d\d-\d\d/, (d) => (d.startsWith('2020') || d.startsWith('2027-02-31') ? d : 'far off')), x.status === 400 && why.test(x.json.error), x.text.slice(0, 200));
}
let before = sends().length;
r = await as('POST', '/api/admin/whatsapp/send', { ...news, expect: 2, send_at: ist(90), title: 'Tomorrow' });
const S = r.json?.batch;
await tick(); await tick();
check('a send for later waits', r.status === 200 && /Z?$/.test(r.json.send_at) && sends().length === before && rows('SELECT status FROM wa_batches WHERE id = ?', [S])[0].status === 'scheduled', r.text.slice(0, 200));
r = await as('GET', '/api/admin/whatsapp');
check('the screen shows when it goes', r.json.batches.find(b => b.id === S).send_at.length === 19 && r.json.lists.length === 2, JSON.stringify(r.json.batches.find(b => b.id === S)));
await as('POST', '/api/admin/whatsapp/stop', { number: '9876543212' });
db.run("UPDATE wa_schedules SET send_at = datetime('now', '-1 minute') WHERE batch_id = ?", [S]);
await tick(); await tick();
check('its time comes: it goes, without the one who said STOP since', sends().length === before + 1 && sends().slice(-1)[0].body.to === '919876543210' && rows('SELECT status FROM wa_batches WHERE id = ?', [S])[0].status === 'done', String(sends().length - before));
before = sends().length;
r = await as('POST', '/api/admin/whatsapp/send', { ...news, only_new: false, expect: 1, send_at: ist(90) });
const C = r.json?.batch;
r = await as('POST', `/api/admin/whatsapp/batches/${C}/cancel`, {});
db.run("UPDATE wa_schedules SET send_at = datetime('now', '-1 minute') WHERE batch_id = ?", [C]);
await tick();
check('cancelled before its time: nothing goes', sends().length === before && rows('SELECT status FROM wa_batches WHERE id = ?', [C])[0].status === 'cancelled', '');
r = await as('POST', '/api/admin/whatsapp/send', { ...news, only_new: false, expect: 1, send_at: ist(90) });
await as('POST', `/api/admin/whatsapp/batches/${r.json.batch}/now`, {});
await tick();
check('Send now does not wait', sends().length === before + 1, String(sends().length - before));

// ---------- held back by WhatsApp, apart from the rest ----------
refuse = { 919820070011: 131049, 919820070012: 131026 };
r = await as('POST', '/api/admin/whatsapp/lists', { text: '9820070011\n9820070012\n9820070013', name: 'Three' });
r = await as('POST', '/api/admin/whatsapp/send', { ...news, audience: 'saved:' + r.json.id, expect: 3 });
const H = r.json.batch;
await tick(); await tick();
let b = (await as('GET', '/api/admin/whatsapp')).json.batches.find(x => x.id === H);
check('held back by WhatsApp is counted apart', b.limited === 1 && b.counts.failed === 2 && b.reasons.filter(x => x.retry).length === 1, JSON.stringify(b));
refuse = {};
r = await as('POST', `/api/admin/whatsapp/batches/${H}/retry`, {});
await tick();
check('Try again reaches only that one', r.json.retried === 1 && rows("SELECT status FROM wa_messages WHERE batch_id = ? AND wa_number = '919820070011'", [H])[0].status === 'sent' && rows("SELECT status FROM wa_messages WHERE batch_id = ? AND wa_number = '919820070012'", [H])[0].status === 'failed', r.text.slice(0, 100));

// ---------- AImailPilot sees the same ----------
const key = 'amp-shared-secret-0123456789abcdef';
W.env.ATTENDEE_EXPORT_SECRET = key;
await as('POST', '/api/admin/whatsapp/aimailpilot', { on: true });
const amp = (method, path, body) => hit(method, '/api/external/whatsapp/' + path, body, { Authorization: 'Bearer ' + key });
r = await amp('GET', 'status');
check('AImailPilot is offered the news, not the message only a list can fill', r.json.templates.map(t => t.name).join() === N, JSON.stringify(r.json.templates.map(t => t.name)));
const who = [{ ref: 'k1', number: '9820070021', name: 'K One', consent: true }, { ref: 'k2', number: '9820070022', name: 'K Two', consent: true }];
r = await amp('POST', 'send', { template: N, people: who, expect: 2, send_at: ist(120), title: 'Later', by: 'Anita', request_id: 'later-0001' });
const Q = r.json?.batch;
before = sends().length; await tick();
check('it can set a send for later', r.status === 200 && /Z$/.test(r.json.send_at) && sends().length === before, r.text.slice(0, 200));
r = await amp('POST', 'send', { template: N, people: who, expect: 2, send_at: ist(120), title: 'Later', by: 'Anita', request_id: 'later-0001' });
check('the same press again is still one send', r.json.again === true && r.json.batch === Q, r.text.slice(0, 200));
r = await amp('GET', 'batches');
check('its list says when, how many replied and how many were held back', r.json.rows[0].status === 'scheduled' && /Z$/.test(r.json.rows[0].send_at) && r.json.rows[0].replied === 0 && r.json.rows[0].limited === 0 && r.json.rows[0].title === 'Later', JSON.stringify(r.json.rows[0]));
r = await amp('POST', `batches/${Q}/now`, {});
await tick();
r = await amp('GET', 'batches/' + Q);
check('one send of its own opens with its words and buttons', r.json.status === 'done' && /booths for Bharat AI/.test(r.json.message.text) && Array.isArray(r.json.buttons) && r.json.people.length === 2, r.text.slice(0, 300));
check('it cannot open a send made here', (await amp('GET', 'batches/' + B)).status === 404, '');

// ---------- looking after a list ----------
r = await as('GET', `/api/admin/whatsapp/lists/${L}?q=rao`);
check('a list is searched by name and company', r.json.count === 4 && r.json.found === 2, r.text.slice(0, 200));
r = await W.as('GET', `/api/admin/whatsapp/lists/${L}/csv`);
check('and downloaded whole', /Rina Shah,91 98200 70001,"Shah, Rao & Co",B12,BAI-1201,"Rs 25,000"/.test(r.text), r.text.slice(0, 400));
await as('POST', `/api/admin/whatsapp/lists/${L}/rename`, { name: 'Finalists 2027' });
await as('POST', `/api/admin/whatsapp/lists/${L}/remove`, { number: '919820070003' });
r = await as('GET', '/api/admin/whatsapp/lists');
check('renamed, and one person taken off', r.json.lists.find(x => x.id === L).name === 'Finalists 2027' && r.json.lists.find(x => x.id === L).people === 3, r.text.slice(0, 300));
r = await as('DELETE', `/api/admin/whatsapp/lists/${L}`);
check('deleting a list keeps what was sent', r.status === 200 && !r.json.lists.some(x => x.id === L) && rows('SELECT COUNT(*) AS n FROM wa_list_people WHERE list_id = ?', [L])[0].n === 0 && rows('SELECT COUNT(*) AS n FROM wa_messages WHERE batch_id = ?', [B])[0].n === 2, r.text.slice(0, 200));
check('a send to it still opens', /deleted since/.test((await as('GET', '/api/admin/whatsapp/batches/' + B)).json.audience_words), '');
let big = 'Name,Mobile\n'; for (let i = 0; i < 4500; i++) big += `P ${i},98${String(10000000 + i)}\n`;
r = await as('POST', '/api/admin/whatsapp/lists', { text: big, name: 'Big' });
check('a list of thousands is saved in one go', r.json.added === 4500, r.text.slice(0, 200));
done();
