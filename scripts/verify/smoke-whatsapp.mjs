// Built-worker checks for WhatsApp (23 Nov 2026, src/routes/whatsapp.ts, migration 0065) on
// the talks world (real SQLite, the production schema). Meta is played here: every call to
// graph.facebook.com is answered and kept, so what we would send Meta is read back exactly.
// Covers: before the migration; the values from Meta never coming back out; the webhook
// handshake and signature; messages sent for approval (words, picture upload, button);
// who a photos, pass or announcement send reaches and who is left out and why; the queue
// (hours, a minute's number, the day's number, never twice); delivered, read and failed;
// replies, the 24 hours, STOP and START; the button link; a send pausing itself; a message
// Meta took and refused later (a test followed to its end, a payment refusal stopping sends).
// Run after `npm run build`:  node scripts/verify/smoke-whatsapp.mjs
import { createHmac } from 'node:crypto';
import { talksWorld, checker, ADMIN } from './talks-world.mjs';

const { check, done } = checker();
const W = await talksWorld({ seedTalks: false });
const { db, rows, hit, env, read } = W;
const SITE = 'https://bharataiinnovation.com';
const PHONE = '106540352242922', WABA = '102290129340398', APP = '777000111222';
const SECRET = '0123456789abcdef0123456789abcdef', TOKEN = 'EAAG' + 'x9Zq'.repeat(40);

// Every admin answer is kept, to prove at the end that no value from Meta came back out.
const answers = [];
const as = async (method, path, body) => { const r = await W.as(method, path, body); answers.push(r.text); return r; };

// ---------- Meta, played ----------
const calls = [];
let failWith = null;          // { code, message, times } for the next sends
let templatesAtMeta = [];
let wam = 0;
let subsData = [];            // the apps Meta says are subscribed to the account
let numberStatus = 'PENDING'; // the number's status until it is registered
let loseRegister = false;     // Meta registers the number but its answer never arrives
let nameNow = 'APPROVED';     // what Meta says about our name
let nameNext = null;          // a new name sent to Meta: { new_display_name, new_name_status }
let tierNow = 'TIER_2K';
let onPhoneApp = false;       // the number is also used in the WhatsApp Business app
let realPin = '482913';       // the PIN Meta holds for our number
const worldFetch = globalThis.fetch;
globalThis.fetch = async (url, init = {}) => {
  const u = String(url && url.url ? url.url : url);
  if (!u.startsWith('https://graph.facebook.com/')) return worldFetch(url, init);
  const call = { url: u, path: u.replace(/^https:\/\/graph\.facebook\.com\/v\d+\.\d\//, ''), method: init.method || 'GET', headers: init.headers || {},
    body: typeof init.body === 'string' ? JSON.parse(init.body) : init.body };
  calls.push(call);
  const json = (b, status = 200) => new Response(JSON.stringify(b), { status, headers: { 'Content-Type': 'application/json' } });
  if (call.path === `${PHONE}/messages`) {
    if (failWith && failWith.times > 0) { failWith.times--; return json({ error: { message: `(#${failWith.code}) ${failWith.message}`, type: 'OAuthException', code: failWith.code, error_data: { messaging_product: 'whatsapp', details: failWith.message } } }, 400); }
    return json({ messaging_product: 'whatsapp', contacts: [{ input: call.body.to, wa_id: call.body.to }], messages: [{ id: 'wamid.T' + (++wam) }] });
  }
  if (call.path.startsWith(`${PHONE}?fields=display_phone_number`)) return json({ display_phone_number: '+91 22 5555 0100', verified_name: 'Bharat AI Innovation', quality_rating: 'GREEN', code_verification_status: 'VERIFIED', id: PHONE });
  if (call.path.startsWith(`${PHONE}?fields=whatsapp_business_manager`)) return json({ whatsapp_business_manager_messaging_limit: tierNow, status: 'CONNECTED', name_status: nameNow, id: PHONE });
  if (call.path === `${WABA}/subscribed_apps`) return json(call.method === 'GET' ? { data: subsData } : { success: true });
  if (call.path.startsWith(`${PHONE}?fields=verified_name,name_status`)) return json({ verified_name: nameNext?.applied ? nameNext.new_display_name : 'Bharat AI Innovation', name_status: nameNow, id: PHONE });
  if (call.path.startsWith(`${PHONE}?fields=new_display_name`)) return json(nameNext && !nameNext.applied ? { new_display_name: nameNext.new_display_name, new_name_status: nameNext.new_name_status, id: PHONE } : { id: PHONE });
  if (call.path.startsWith(`${PHONE}?fields=is_on_biz_app`)) return json({ is_on_biz_app: onPhoneApp, id: PHONE });
  if (call.path.startsWith(`${WABA}?fields=business_verification_status`)) return json({ business_verification_status: 'verified', id: WABA });
  if (call.path === PHONE && call.method === 'POST') { realPin = call.body.pin; return json({ success: true }); }
  if (call.path.startsWith(`${PHONE}?fields=status`)) return json({ status: numberStatus, id: PHONE });
  if (call.path === `${PHONE}/register`) {
    if (call.body?.pin === '999999') return json({ error: { message: '(#133016) Too many registration attempts', code: 133016 } }, 400);
    if (numberStatus === 'CONNECTED' && call.body?.pin !== realPin) return json({ error: { message: '(#133005) Two step verification PIN Mismatch', code: 133005 } }, 400);
    numberStatus = 'CONNECTED'; realPin = call.body?.pin;
    if (nameNext) nameNext.applied = true;
    if (loseRegister) throw new Error('socket hang up');
    return json({ success: true });
  }
  if (call.path.startsWith(`${WABA}/message_templates`)) {
    if (call.method === 'GET') return json({ data: templatesAtMeta });
    if (call.method === 'DELETE') return json({ success: true });
    return json({ id: 'T' + calls.length, status: 'PENDING', category: call.body.category });
  }
  if (call.path.startsWith('debug_token')) return json({ data: { app_id: APP } });
  if (call.path.startsWith(`${APP}/uploads`)) return json({ id: 'upload:SESSION1' });
  if (call.path === 'upload:SESSION1') return json({ h: '4::HANDLE' });
  return json({ error: { message: 'unexpected call in this test: ' + call.path, code: 1 } }, 400);
};
const sends = () => calls.filter(c => c.path === `${PHONE}/messages`);
const tick = async () => (await as('POST', '/api/admin/whatsapp/tick', {})).json?.tick;
const hooked = async (payload, secret = SECRET, sigOverride) => {
  const raw = JSON.stringify(payload);
  const sig = sigOverride ?? 'sha256=' + createHmac('sha256', secret).update(raw).digest('hex');
  const res = await W.fetchRaw(new Request(SITE + '/api/whatsapp/webhook', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Hub-Signature-256': sig }, body: raw }));
  return { status: res.status, text: await res.text() };
};
const envelope = (value, field = 'messages') => ({ object: 'whatsapp_business_account', entry: [{ id: WABA, changes: [{ value: { messaging_product: 'whatsapp', metadata: { display_phone_number: '912255550100', phone_number_id: PHONE }, ...value }, field }] }] });
const now = () => String(Math.floor(Date.now() / 1000));
const get = (path, headers = {}) => W.fetchRaw(new Request(SITE + path, { redirect: 'manual', headers }));

// ---------- the people ----------
db.exec(read('migrations/0051_leads_and_daily_checkins.sql'));
db.exec(read('migrations/0064_event_photos.sql'));
db.exec(read('migrations/0056_free_pass_waitlist.sql')); // the live table has the waiting list columns
const ATT = JSON.parse(read('src/data/attendee-photos.json'));
// Strong matches only: a weaker match (check) goes only once looked at (src/data/photo-checks.json).
const keys = Object.keys(ATT.albums).filter(k => !ATT.albums[k].check).slice(0, 7);
const CHECKS = JSON.parse(read('src/data/photo-checks.json'));
const idOf = (k) => Number(k.slice(1));
const person = (id, name, mobile, extra = {}) => {
  const row = { id, event_id: 1, name, email: `p${id}@example.com`, mobile, badge_type: 'Visitor Pass', payment_status: 'paid', ...extra };
  const cols = Object.keys(row);
  db.run(`INSERT INTO attendees (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`, cols.map(k => row[k]));
};
person(idOf(keys[0]), 'Dr. Asha Mehta', '98765 43210');
person(idOf(keys[1]), 'Ravi Kumar', '+91 98111 22233');
person(idOf(keys[2]), 'No Mobile', '');
person(idOf(keys[3]), 'Bad Number', '12345');
person(idOf(keys[4]), 'Left The List', '98222 00004', { unsubscribed_at: '2026-11-22 10:00:00' });
person(idOf(keys[5]), 'No Matching', '98222 00005');
person(idOf(keys[6]), 'Sunita Rao', '98222 00006');
db.run("INSERT INTO admin_audit (actor, actor_kind, action, entity, entity_id, detail) VALUES (?, 'attendee', 'photos.opt_out', 'photo_album', ?, '{}')", [keys[5], keys[5]]);
// Their pictures in the store (one each is enough for a message).
keys.forEach((k, i) => {
  const al = ATT.albums[k];
  const d = [...(al.best || []), ...(al.photos || [])][0];
  db.run('INSERT OR IGNORE INTO event_photos (event_id, pid, drive_id, title, day) VALUES (1, ?, ?, ?, ?)', [('W' + String(i).padStart(2, '0') + 'abcdefghi').slice(0, 12), d, 'IMG' + i + '.JPG', '2026-11-20']);
});
person(990001, 'Neha Shah', '90000 00001', { badge_type: 'Delegate Pass', checked_in_at: '2026-11-20 05:00:00' });
person(990002, 'Arun Rao', '90000 00002');
person(990003, 'Pending Paid', '90000 00003', { badge_type: 'VIP Pass', payment_status: 'pending' });
person(990004, 'Guest Of Team', '90000 00004', { email: 'wa919000000004@no-email.invalid', registration_source: 'team:5' });
person(990005, 'Said No', '90000 00005', { marketing_consent: 0 });
person(990006, 'Same Phone', '9000000001', { badge_type: 'Delegate Pass', payment_status: 'pending' });
db.run("INSERT INTO checkins (event_id, attendee_id, day) VALUES (1, 990002, '2026-11-21')");
const nPhotos = (k) => { const n = ATT.albums[k].photos.length; return n === 1 ? '1 photo' : n + ' photos'; };
const msgs = (where = '1 = 1', args = []) => rows('SELECT * FROM wa_messages WHERE ' + where + ' ORDER BY id', args);

// ---------- before the migration ----------
let r = await as('GET', '/api/admin/whatsapp');
check('before migration 0065: the screen says so and shows the command', r.status === 200 && r.json?.ready === false && /0065_whatsapp\.sql/.test(r.json?.command || ''), r.text.slice(0, 200));
r = await as('POST', '/api/admin/whatsapp/send', { kind: 'photos', expect: 1 });
check('before the migration nothing can be sent', r.status === 409 && r.json?.ready === false, r.status);
r = await hit('POST', '/api/cron/tick', {}, { Authorization: 'Bearer ' + ADMIN });
check('the minute clock is safe without the tables', r.status === 200 && r.json?.whatsapp?.ready === false, JSON.stringify(r.json?.whatsapp));
check('without admin every screen route is refused', (await hit('GET', '/api/admin/whatsapp')).status === 401 && (await hit('POST', '/api/admin/whatsapp/send', {})).status === 401 && (await hit('POST', '/api/admin/whatsapp/config', { token: TOKEN })).status === 401, '');

db.exec(read('migrations/0065_whatsapp.sql'));
db.exec(read('migrations/0065_whatsapp.sql'));
r = await as('GET', '/api/admin/whatsapp');
const verify = r.json?.verify_token || '';
check('after the migration (run twice): ready, not connected, nothing saved', r.json?.ready === true && r.json?.connected === false && Object.values(r.json?.config || { x: 1 }).every(v => v === false)
  && r.json?.webhook_url === SITE + '/api/whatsapp/webhook' && /^bhai[0-9a-f]{24}$/.test(verify), JSON.stringify(r.json?.config));

// ---------- the webhook's handshake ----------
let g = await get('/api/whatsapp/webhook?hub.mode=subscribe&hub.verify_token=' + verify + '&hub.challenge=11223344');
check('Meta’s first call: the right token gets the challenge back', g.status === 200 && (await g.text()) === '11223344', g.status);
g = await get('/api/whatsapp/webhook?hub.mode=subscribe&hub.verify_token=guess&hub.challenge=11223344');
check('a wrong token is refused', g.status === 403, g.status);
check('until the app secret is saved, nothing Meta says is believed', (await hooked(envelope({ statuses: [] }))).status === 503, '');

// ---------- not connected yet ----------
r = await as('POST', '/api/admin/whatsapp/audience', { kind: 'photos' });
check('who gets the photos can be counted before Meta is connected', r.status === 200 && r.json?.count === 3 && r.json?.status === 'draft', JSON.stringify(r.json).slice(0, 300));
r = await as('POST', '/api/admin/whatsapp/send', { kind: 'photos', expect: 3 });
check('sending is refused, in plain words, until connected', r.status === 409 && /not connected/i.test(r.json?.error || ''), r.json?.error);
r = await as('GET', '/api/admin/whatsapp/own');
const ownRow = (r.json?.rows || []).find(x => x.attendee_id === idOf(keys[0]));
const ownText = decodeURIComponent((ownRow?.wa_url || '').split('?text=')[1] || '');
check('one by one from my own WhatsApp works today: the number, the words and their own album link', r.status === 200 && r.json.rows.length === 3 && ownRow.wa_url.startsWith('https://wa.me/919876543210?text=')
  && ownRow.web_url.startsWith('https://web.whatsapp.com/send?phone=919876543210') && ownText.startsWith('Hello Dr. Asha, we found ' + nPhotos(keys[0]))
  && new RegExp('/photos/' + keys[0] + '\\?k=[0-9a-f]{32}').test(ownText) && !/button/i.test(ownText), ownText);
r = await as('POST', '/api/admin/whatsapp/own/mark', { attendee_id: idOf(keys[0]) });
let again = await as('POST', '/api/admin/whatsapp/audience', { kind: 'photos' });
check('a tap marks them sent, and a later send leaves them out', r.json?.sent === true && again.json?.count === 2 && again.json.skipped.some(s => s.why === 'already' && s.n === 1), JSON.stringify(again.json?.skipped));
await as('POST', '/api/admin/whatsapp/own/mark', { attendee_id: idOf(keys[0]), undo: true });
check('Undo takes the mark off', (await as('POST', '/api/admin/whatsapp/audience', { kind: 'photos' })).json?.count === 3, '');

// ---------- the five values ----------
r = await as('POST', '/api/admin/whatsapp/config', { phone_id: '+91 98765 43210' });
check('a phone number typed where the Phone number ID goes is caught', r.status === 400 && r.json?.field === 'phone_id', r.json?.error);
r = await as('POST', '/api/admin/whatsapp/config', { token: TOKEN, phone_id: PHONE, waba_id: WABA, app_secret: SECRET });
check('saved: connected, each value shown only as there or not', r.status === 200 && r.json?.connected === true && r.json.config.token && r.json.config.app_secret && r.json.config.app_id === false && r.json.config_from.token === 'saved', JSON.stringify(r.json?.config));
r = await as('GET', '/api/admin/settings');
check('Settings masks the key and the secret', r.status === 200 && !r.text.includes(TOKEN) && !r.text.includes(SECRET) && r.json?.whatsapp_phone_id === PHONE, '');
r = await as('POST', '/api/admin/whatsapp/check', {});
const sub = calls.find(c => c.path === `${WABA}/subscribed_apps` && c.method === 'POST');
check('check the connection: our number, its health, people a day from Meta, and delivery reports switched on', r.status === 200 && r.json?.check?.number === '+91 22 5555 0100' && r.json.check.quality === 'GREEN'
  && r.json.check.daily_limit === 2000 && r.json.settings.daily_limit === 2000 && r.json.check.webhook === 'subscribed' && !!sub && calls.every(c => c.headers.Authorization === 'Bearer ' + TOKEN), JSON.stringify(r.json?.check));

// ---------- messages for approval ----------
r = await as('GET', '/api/admin/whatsapp/templates');
check('nine built-in messages (photos, pass, the five automatic ones, the Delhi booth approval and the team message), not yet with WhatsApp', r.json?.templates?.length === 9 && r.json.templates.every(t => t.builtin && t.status === 'draft')
  && r.json.templates.filter(t => t.kind === 'auto').length === 7 && r.json.templates.filter(t => t.kind === 'auto').every(t => t.category === 'UTILITY'), JSON.stringify(r.json?.templates?.map(t => [t.name, t.kind])));
r = await as('POST', '/api/admin/whatsapp/templates/bhai_event_pass_v1/submit', {});
let made = calls.filter(c => c.path === `${WABA}/message_templates` && c.method === 'POST').pop()?.body;
const comp = (m, type) => (m?.components || []).find(x => x.type === type);
check('the pass message as Meta gets it: service, three blanks with samples, the stop line, a button to /w/', r.status === 200 && r.json?.status === 'PENDING' && made.name === 'bhai_event_pass_v1' && made.category === 'UTILITY' && made.language === 'en'
  && (comp(made, 'BODY').text.match(/\{\{\d\}\}/g) || []).length === 3 && comp(made, 'BODY').example.body_text[0].length === 3 && !/^\{\{|\}\}$/.test(comp(made, 'BODY').text)
  && comp(made, 'FOOTER').text.length <= 60 && comp(made, 'BUTTONS').buttons[0].url === SITE + '/w/{{1}}' && comp(made, 'BUTTONS').buttons[0].text.length <= 25 && !comp(made, 'HEADER'), JSON.stringify(made));
check('it cannot be sent to Meta twice', (await as('POST', '/api/admin/whatsapp/templates/bhai_event_pass_v1/submit', {})).status === 409, '');
r = await as('POST', '/api/admin/whatsapp/templates/bhai_event_photos_v1/submit', {});
made = calls.filter(c => c.path === `${WABA}/message_templates` && c.method === 'POST').pop()?.body;
const up1 = calls.find(c => c.path.startsWith(`${APP}/uploads?`)), up2 = calls.find(c => c.path === 'upload:SESSION1');
check('the photos message: its sample picture is uploaded to Meta first (the App ID found by itself)', r.status === 200 && /file_length=\d+&file_type=image%2Fjpeg/.test(up1?.path || '') && up2?.headers.Authorization === 'OAuth ' + TOKEN && up2.headers.file_offset === '0'
  && comp(made, 'HEADER').format === 'IMAGE' && comp(made, 'HEADER').example.header_handle[0] === '4::HANDLE' && comp(made, 'BODY').example.body_text[0].length === 2, JSON.stringify(made).slice(0, 300));
r = await as('POST', '/api/admin/whatsapp/send', { kind: 'photos', expect: 3 });
check('a message still waiting for approval cannot be sent', r.status === 409 && /not approved/i.test(r.json?.error || ''), r.json?.error);
templatesAtMeta = [{ name: 'bhai_event_pass_v1', status: 'APPROVED', category: 'UTILITY', language: 'en', id: '1' }, { name: 'bhai_event_photos_v1', status: 'APPROVED', category: 'MARKETING', language: 'en', id: '2' },
  { name: 'someone_elses', status: 'APPROVED', category: 'MARKETING', language: 'en', id: '3' }];
r = await as('GET', '/api/admin/whatsapp/templates?refresh=1');
const photosTpl = r.json?.templates.find(t => t.name === 'bhai_event_photos_v1');
check('ask WhatsApp: both approved, and the kind Meta chose is shown (it made photos a marketing message)', r.json?.templates.length === 9 && r.json.templates.filter(t => t.status === 'APPROVED').map(t => t.name).sort().join() === 'bhai_event_pass_v1,bhai_event_photos_v1'
  && photosTpl.meta_category === 'MARKETING', JSON.stringify(r.json?.templates.map(t => [t.name, t.status, t.meta_category])));

// A picture or announcement the team writes.
const store = new Map();
env.UPLOADS = { async put(key, bytes, o) { store.set(key, { bytes: bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes), type: o?.httpMetadata?.contentType }); },
  async get(key) { const b = store.get(key); return b ? { arrayBuffer: async () => b.bytes.buffer, httpMetadata: { contentType: b.type }, body: new Response(b.bytes).body, httpEtag: '"e"', writeHttpMetadata() {} } : null; } };
const JPG = 'data:image/jpeg;base64,' + Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4]).toString('base64');
const good = { title: 'Delhi 2027 dates', body: 'Thank you for being part of Bharat AI Innovation 2026.\n\n\n\nThe next edition is in Delhi on 28 and 29 July 2027.', image: JPG, button_text: 'See Delhi 2027', button_url: SITE + '/delhi' };
const bad = [[{ ...good, body: 'Short' }, 'body'], [{ ...good, body: good.body + ' {{2}}' }, 'body'], [{ ...good, button_url: '' }, 'button_url'], [{ ...good, button_url: 'http://example.com' }, 'button_url'],
  [{ ...good, title: 'x' }, 'title'], [{ ...good, image: 'data:image/svg+xml;base64,AAAA' }, 'image']];
let refusals = 0;
for (const [b, field] of bad) { r = await as('POST', '/api/admin/whatsapp/templates', b); if (r.status === 400 && r.json?.field === field) refusals++; }
check('an announcement is refused with the box named: too short, curly brackets, half a button, an http link, no name, an SVG', refusals === bad.length, refusals);
r = await as('POST', '/api/admin/whatsapp/templates', good);
const custom = r.json?.name || '';
const mine = r.json?.templates?.find(t => t.name === custom);
check('saved as a draft: a name Meta accepts, "Hello <name>," first, extra blank lines closed up, the picture in our store', r.status === 200 && /^bhai_c_delhi_2027_dates_[0-9a-f]{4}$/.test(custom) && mine.status === 'draft'
  && mine.text.startsWith('Hello {{1}},\n\nThank you') && !/\n{3}/.test(mine.text) && /^\/api\/uploads\/whatsapp\/[0-9a-f]{20}\.jpg$/.test(mine.image_url) && store.size === 1 && mine.category === 'MARKETING', JSON.stringify(mine));
r = await as('POST', `/api/admin/whatsapp/templates/${custom}/submit`, {});
made = calls.filter(c => c.path === `${WABA}/message_templates` && c.method === 'POST').pop()?.body;
check('sent for approval: marketing, the name as the one blank, never a blank first or last', r.status === 200 && made.category === 'MARKETING' && comp(made, 'BODY').example.body_text[0].length === 1 && !/^\{\{|\}\}$/.test(comp(made, 'BODY').text) && !!comp(made, 'HEADER'), JSON.stringify(made).slice(0, 200));
check('a built-in message cannot be deleted', (await as('DELETE', '/api/admin/whatsapp/templates/bhai_event_pass_v1')).status === 409, '');

// ---------- the webhook, signed ----------
check('a call with a wrong signature is refused', (await hooked(envelope({ statuses: [] }), 'not-the-secret')).status === 401 && (await hooked(envelope({ statuses: [] }), SECRET, '')).status === 401, '');
r = await hooked(envelope({ event: 'APPROVED', message_template_name: custom, message_template_id: 9, reason: 'NONE' }, 'message_template_status_update'));
check('Meta approving a message reaches us by itself', r.status === 200 && rows('SELECT status FROM wa_templates WHERE name = ?', [custom])[0].status === 'APPROVED', r.text);

// ---------- the photos send ----------
r = await as('POST', '/api/admin/whatsapp/audience', { kind: 'photos' });
const why = Object.fromEntries((r.json?.skipped || []).map(s => [s.why, s.n]));
check('who gets the photos: three, and each person left out is counted with the reason', r.json?.count === 3 && why.no_mobile === 1 && why.bad_number === 1 && why.unsubscribed === 1 && why.photo_no === 1 && r.json.status === 'APPROVED', JSON.stringify(r.json?.skipped));
check('how it reads: their title kept, their own number of photos, their own picture, masked numbers in the list', r.json.preview.text.startsWith('Hello Dr. Asha, we found ' + nPhotos(keys[0]) + ' of you')
  && new RegExp('/photo/[A-Za-z0-9_-]{12}/m\\.jpg\\?u=' + keys[0] + '&e=\\d+&k=').test(r.json.preview.image) && r.json.preview.button === 'See my photos' && r.json.sample.every(p => /•/.test(p.number) && !/43210 ?$/.test(p.number.replace(/•/g, '')) === true), JSON.stringify(r.json.preview) + JSON.stringify(r.json.sample));
r = await as('POST', '/api/admin/whatsapp/send', { kind: 'photos', expect: 5 });
check('a list that changed since the screen counted it is not sent', r.status === 409 && r.json?.changed === true && r.json.count === 3 && msgs().length === 0, r.text);
r = await as('POST', '/api/admin/whatsapp/send', { kind: 'photos', expect: 3 });
const batch1 = r.json?.batch;
check('the send: one waiting row each, nothing at Meta yet', r.status === 200 && r.json.count === 3 && msgs("status = 'queued'").length === 3 && sends().length === 0, r.text);

const h = new Date(Date.now() + 5.5 * 3600000).getUTCHours();
await as('POST', '/api/admin/whatsapp/settings', h < 12 ? { hours_from: 13, hours_to: 24 } : { hours_from: 0, hours_to: 12 });
let t = await tick();
check('outside the hours a bulk send waits', t?.sent === 0 && t.outside_hours === true && sends().length === 0, JSON.stringify(t));
await as('POST', '/api/admin/whatsapp/settings', { hours_from: 0, hours_to: 24, daily_limit: 1 });
db.run("INSERT INTO wa_messages (direction, kind, wa_number, template, status, sent_at) VALUES ('out', 'custom', '919333300001', 'x', 'sent', datetime('now'))");
t = await tick();
check('past the day’s number of people, the rest are held for tomorrow', t?.sent === 0 && t.held_for_tomorrow === 3 && sends().length === 0, JSON.stringify(t));
db.run("DELETE FROM wa_messages WHERE wa_number = '919333300001'");
await as('POST', '/api/admin/whatsapp/settings', { daily_limit: 2000 });
t = await tick();
const first = sends()[0]?.body, row1 = msgs('attendee_id = ?', [idOf(keys[0])])[0];
const parts = Object.fromEntries((first?.template?.components || []).map(x => [x.type, x]));
check('inside the hours all three go; each is the approved message with that person’s picture, words and own button', t?.sent === 3 && sends().length === 3 && first.to === '919876543210' && first.type === 'template' && first.template.name === 'bhai_event_photos_v1'
  && first.template.language.code === 'en' && /\/m\.jpg\?u=/.test(parts.header.parameters[0].image.link) && parts.body.parameters.map(p => p.text).join('|') === 'Dr. Asha|' + nPhotos(keys[0])
  && parts.button.sub_type === 'url' && parts.button.index === '0' && new RegExp('^' + row1.id + '-[0-9a-f]{12}$').test(parts.button.parameters[0].text), JSON.stringify(first));
check('each row is marked sent with Meta’s id, and the send is finished', msgs("status = 'sent' AND wamid LIKE 'wamid.T%'").length === 3 && rows('SELECT status FROM wa_batches WHERE id = ?', [batch1])[0].status === 'done', '');
await tick();
check('a second clock tick sends nobody twice', sends().length === 3, sends().length);
r = await as('POST', '/api/admin/whatsapp/audience', { kind: 'photos' });
check('asked again, the same people are left out as already sent', r.json?.count === 0 && r.json.skipped.some(s => s.why === 'already' && s.n === 3), JSON.stringify(r.json?.skipped));

// ---------- delivered, read, failed ----------
const [m1, m2, m3] = msgs('batch_id = ?', [batch1]);
await hooked(envelope({ statuses: [{ id: m1.wamid, status: 'delivered', timestamp: now(), recipient_id: m1.wa_number, pricing: { billable: true, pricing_model: 'PMP', type: 'regular', category: 'marketing' } }] }));
await hooked(envelope({ statuses: [{ id: m1.wamid, status: 'read', timestamp: now(), recipient_id: m1.wa_number }] }));
await hooked(envelope({ statuses: [{ id: m1.wamid, status: 'delivered', timestamp: now(), recipient_id: m1.wa_number }] }));
await hooked(envelope({ statuses: [{ id: m2.wamid, status: 'failed', timestamp: now(), recipient_id: m2.wa_number, errors: [{ code: 131026, title: 'Message undeliverable', message: 'Message undeliverable' }] }] }));
await hooked({ object: 'whatsapp_business_account', entry: [{ id: WABA, changes: [{ field: 'messages', value: { metadata: { phone_number_id: '999' }, statuses: [{ id: m3.wamid, status: 'read', timestamp: now() }] } }] }] });
const a1 = msgs('id = ?', [m1.id])[0], a2 = msgs('id = ?', [m2.id])[0], a3 = msgs('id = ?', [m3.id])[0];
check('Meta’s reports: read stays read when "delivered" arrives late, what it was billed as is kept, a failure is in plain words, another number’s report is ignored',
  a1.status === 'read' && !!a1.delivered_at && !!a1.read_at && a1.price_category === 'marketing' && a2.status === 'failed' && /not on WhatsApp/.test(a2.error) && a2.error_code === 131026 && a3.status === 'sent', JSON.stringify([a1.status, a2.error, a3.status]));

// ---------- the button ----------
const code1 = parts.button.parameters[0].text;
g = await get('/w/' + code1, { 'User-Agent': 'facebookexternalhit/1.1' });
check('a link checker is sent on but not counted as a tap', g.status === 302 && msgs('id = ?', [row1.id])[0].clicked_at === null, g.status);
g = await get('/w/' + code1, { 'User-Agent': 'Mozilla/5.0 (Linux; Android 14) Chrome/130 Mobile' });
check('the button opens their own album and the tap is noted', g.status === 302 && new RegExp('^' + SITE + '/photos/' + keys[0] + '\\?k=[0-9a-f]{32}$').test(g.headers.get('location')) && !!msgs('id = ?', [row1.id])[0].clicked_at, g.headers.get('location'));
g = await get('/w/' + row1.id + '-000000000000');
const g2 = await get('/w/' + (row1.id + 1) + '-' + code1.split('-')[1]);
check('a guessed or altered link goes to the home page, never to someone’s album', g.headers.get('location') === SITE + '/' && g2.headers.get('location') === SITE + '/', g.headers.get('location'));
// /w/ is shared with the campus recording links: those must still reach their own route.
g = await get('/w/jnu');
const g3 = await get('/w/not-a-report');
check('a campus recording link (/w/jnu) still plays its video, and an unknown one goes to /insights', g.status === 302 && /youtube\.com\/watch\?v=6tlYBxAPw3g$/.test(g.headers.get('location') || '') && /\/insights#watch$/.test(g3.headers.get('location') || ''), g.headers.get('location') + ' | ' + g3.headers.get('location'));

// ---------- replies, the 24 hours, STOP ----------
const inMsg = (from, text, id, name = 'Ravi K') => envelope({ contacts: [{ profile: { name }, wa_id: from }], messages: [{ from, id, timestamp: now(), type: 'text', text: { body: text } }] });
await hooked(inMsg('919811122233', 'Thank you, lovely photos!', 'wamid.IN1'));
await hooked(inMsg('919811122233', 'Thank you, lovely photos!', 'wamid.IN1'));
r = await as('GET', '/api/admin/whatsapp/inbox');
check('a reply arrives once (Meta repeats itself), under the name we know them by, unread', r.json?.rows.length === 1 && r.json.rows[0].name === 'Ravi Kumar' && r.json.rows[0].unread === 1 && r.json.rows[0].open === true && /lovely/.test(r.json.rows[0].last)
  && msgs("direction = 'in'").length === 1 && (await as('GET', '/api/admin/whatsapp')).json.unread === 1, JSON.stringify(r.json?.rows));
r = await as('GET', '/api/admin/whatsapp/thread/919811122233');
check('the conversation shows what we sent and what they wrote, and reading it clears the unread mark', r.json?.messages.length === 2 && r.json.messages[0].out === true && r.json.messages[1].out === false && r.json.open === true
  && rows("SELECT unread FROM wa_contacts WHERE wa_number = '919811122233'")[0].unread === 0, JSON.stringify(r.json?.messages));
const before = sends().length;
r = await as('POST', '/api/admin/whatsapp/reply', { number: '919811122233', text: 'Glad you liked them.' });
const reply = sends()[before]?.body;
check('a typed reply goes as plain text while the 24 hours are open', r.status === 200 && reply.type === 'text' && reply.text.body === 'Glad you liked them.' && reply.to === '919811122233' && !reply.template, JSON.stringify(reply));
db.run("UPDATE wa_contacts SET last_in_at = datetime('now', '-25 hours') WHERE wa_number = '919811122233'");
r = await as('POST', '/api/admin/whatsapp/reply', { number: '919811122233', text: 'Too late' });
check('after 24 hours a typed reply is refused, with the reason', r.status === 409 && r.json?.closed === true && sends().length === before + 1, r.json?.error);

r = await as('POST', '/api/admin/whatsapp/send', { kind: 'custom', template: custom, audience: 'list', list: 'Sunita Rao, 98222 00006\nMr. Imran Khan; +91 90000 11111\nno number here\n98222 00006', expect: 2 });
const batch2 = r.json?.batch;
check('a pasted list: names and numbers read, a line without a number and a repeat left out', r.status === 200 && r.json.count === 2 && r.json.skipped.some(s => s.why === 'bad_number') && r.json.skipped.some(s => s.why === 'twice'), r.text);
const sBefore = sends().length;
await hooked(inMsg('919822200006', ' Stop. ', 'wamid.IN2', 'Sunita'));
const conf = sends()[sBefore]?.body;
const stopped = msgs("wa_number = '919822200006' AND batch_id = ?", [batch2])[0];
check('STOP: they are taken off, told so once, and their waiting message is dropped', rows("SELECT opted_out_at, opted_out_by FROM wa_contacts WHERE wa_number = '919822200006'")[0].opted_out_by === 'reply'
  && conf?.type === 'text' && /will not get WhatsApp messages/.test(conf.text.body) && stopped.status === 'skipped', JSON.stringify([conf, stopped?.status]));
await as('POST', '/api/admin/whatsapp/settings', { per_minute: 60 });
db.run("UPDATE wa_messages SET sent_at = datetime('now', '-5 minutes') WHERE batch_id = ?", [batch1]);
t = await tick();
const ann = sends().filter(c => c.body.template?.name === custom).pop()?.body;
const annParts = Object.fromEntries((ann?.template?.components || []).map(x => [x.type, x]));
check('the announcement goes to the other one: our picture, "Imran" (Mr. dropped), a button', t?.sent === 1 && ann.to === '919000011111' && annParts.header.parameters[0].image.link === SITE + mine.image_url
  && annParts.body.parameters[0].text === 'Imran' && !!annParts.button, JSON.stringify(ann));
r = await as('POST', '/api/admin/whatsapp/audience', { kind: 'photos', only_new: false });
check('nobody who said STOP is in any later send', r.json?.count === 2 && r.json.skipped.some(s => s.why === 'stopped' && s.n === 1), JSON.stringify(r.json?.skipped));
await hooked(inMsg('919822200006', 'please dont stop the photos', 'wamid.IN3', 'Sunita'));
check('a sentence that only contains the word "stop" changes nothing', rows("SELECT opted_out_at FROM wa_contacts WHERE wa_number = '919822200006'")[0].opted_out_at !== null, '');
await hooked(inMsg('919822200006', 'START', 'wamid.IN4', 'Sunita'));
check('START brings them back', rows("SELECT opted_out_at FROM wa_contacts WHERE wa_number = '919822200006'")[0].opted_out_at === null, '');
r = await as('POST', '/api/admin/whatsapp/stop', { number: '90000 00002', on: true });
check('the team can stop a number by hand (ten digits read as an Indian mobile)', r.status === 200 && rows("SELECT opted_out_by FROM wa_contacts WHERE wa_number = '919000000002'").length === 1, r.text);

// ---------- who an announcement reaches ----------
const n = async (audience, extra = {}) => (await as('POST', '/api/admin/whatsapp/audience', { kind: 'custom', template: custom, audience, only_new: false, ...extra })).json;
const everyone = await n('everyone');
const whyE = Object.fromEntries((everyone?.skipped || []).map(s => [s.why, s.n]));
// Registered with a good mobile: 4 album people + 990001, 990003, 990004 = 7 (990002 stopped, 990005 said no, 990006 shares a number, one unsubscribed).
check('everyone registered: not the stopped, the unsubscribed, the one who said no to updates, or a number twice', everyone?.count === 7 && whyE.stopped === 1 && whyE.unsubscribed === 2 && whyE.twice === 1 && whyE.no_mobile === 1 && whyE.bad_number === 1, JSON.stringify(everyone?.skipped) + everyone?.count);
await as('POST', '/api/admin/whatsapp/stop', { number: '90000 00002', on: false });
// Came: 990001 (the desk's stamp) and 990002 (the daily check-in table). Did not: four album people, the unpaid VIP,
// the team's guest, and 990006, whose shared number is free here because 990001 is not in this list.
const came = await n('came'), notCame = await n('not_came');
check('who came (the desk scan or the daily check-in), and who did not', came?.count === 2 && notCame?.count === 7, came?.count + ' ' + notCame?.count);
check('holders of one pass: a paid Delegate, not the one still to pay', (await n('pass:Delegate Pass'))?.count === 1 && (await n('pass:VIP Pass'))?.count === 0, '');
check('one typed number', (await n('one', { number: '90000 22222', name: 'Meera' }))?.count === 1 && (await n('nonsense'))?.count === undefined, '');

// ---------- the pass ----------
r = await as('POST', '/api/admin/whatsapp/audience', { kind: 'pass', event: 1 });
// Five album people with a good mobile (one of them unsubscribed) + 990001, 990002, 990004, 990005; never 990003 or 990006 (still to pay).
check('the pass goes to confirmed passes only (not one waiting for payment), even to someone off the mailing list', r.json?.sample && r.json.count === 9 && /^Hello (Dr\. Asha|Ravi), your Visitor Pass for Bharat AI Innovation 2026 is ready/.test(r.json.preview.text), r.json?.count + ' ' + r.json?.preview?.text);
r = await as('POST', '/api/admin/whatsapp/send', { kind: 'pass', event: 1, attendee_id: 990001 });
const passRow = msgs("kind = 'pass' AND attendee_id = 990001")[0];
check('one person’s pass goes at once; its button is kept as their app link', r.status === 200 && r.json?.sent === 1 && passRow.status === 'sent' && passRow.batch_id === null && /\/app\?email=p990001%40example\.com&action=download-pass$/.test(passRow.target_url), JSON.stringify(passRow));
const passCode = sends().pop().body.template.components.find(x => x.type === 'button').parameters[0].text;
g = await get('/w/' + passCode, { 'User-Agent': 'Mozilla/5.0 (iPhone)' });
check('tapping it opens the app on their pass', g.status === 302 && /\/app\?email=p990001%40example\.com&action=download-pass/.test(g.headers.get('location')), g.headers.get('location'));
r = await as('POST', '/api/admin/whatsapp/send', { kind: 'pass', event: 1, attendee_id: 990004 });
const guestRow = msgs("kind = 'pass' AND attendee_id = 990004")[0];
check('a guest with only a mobile number gets the pass page itself', r.status === 200 && new RegExp('^' + SITE + '/pass/990004\\.[0-9a-f]{24}$').test(guestRow.target_url), guestRow?.target_url);
r = await as('POST', '/api/admin/whatsapp/test', { kind: 'pass', event: 1, to: '98200 12345' });
const testRow = msgs('test = 1')[0];
check('a test to my own phone reads as the first person’s, but its button never signs me in as them', r.status === 200 && testRow.wa_number === '919820012345' && testRow.target_url === SITE + '/app' && !/signin/.test(testRow.payload) && testRow.attendee_id === null, JSON.stringify(testRow));
check('a test needs a full number', (await as('POST', '/api/admin/whatsapp/test', { kind: 'pass', to: '12345' })).status === 400, '');

// ---------- the summit's passes (30 Nov 2026: the admin's event tab) ----------
db.run("INSERT INTO attendees (id, event_id, name, email, mobile, badge_type, payment_status) VALUES (990301, 3, 'Sam Summit', 'sam@summit.test', '+91 98444 00001', 'Visitor Pass', 'paid')");
db.run("INSERT INTO attendees (id, event_id, name, email, mobile, badge_type, payment_status) VALUES (990302, 3, 'Bina Buyer', 'bina@summit.test', '+91 98444 00002', 'Buyer Pass', 'paid')");
db.run("INSERT INTO attendees (id, event_id, name, email, mobile, badge_type, payment_status) VALUES (990303, 3, 'Dev Delegate', 'dev@summit.test', '+91 98444 00003', 'Delegate Pass', 'pending')");
r = await as('POST', '/api/admin/whatsapp/audience', { kind: 'pass', event: 3 });
check('the summit tab: its confirmed passes only, named for the summit (no unconfirmed Buyer Pass, nothing unpaid)', r.json?.count === 1 && /AI Agent Summit 2027/.test(r.json?.preview?.text || ''), JSON.stringify(r.json).slice(0, 300));
r = await as('POST', '/api/admin/whatsapp/send', { kind: 'pass', event: 3, attendee_id: 990301 });
const summitRow = msgs("kind = 'pass' AND attendee_id = 990301")[0] || {};
check('a summit pass links to the summit pass page, never the Bharat AI app', r.status === 200 && /^https:\/\/aiagentssummit\.org\/summit-pass\/990301\.\d+\.[0-9a-f]{32}$/.test(summitRow.target_url || '') && !/signin/.test(summitRow.payload || '') && summitRow.event_id === 3, summitRow.target_url);

// ---------- a send that stops itself ----------
r = await as('POST', '/api/admin/whatsapp/send', { kind: 'custom', template: custom, audience: 'list', list: 'A, 9111100001\nB, 9111100002\nC, 9111100003', expect: 3 });
const batch3 = r.json?.batch;
failWith = { code: 190, message: 'Error validating access token: Session has expired', times: 9 };
t = await tick();
let b3 = rows('SELECT status, note FROM wa_batches WHERE id = ?', [batch3])[0];
check('an expired key pauses the send with the reason; nobody is marked failed or lost', b3.status === 'paused' && /access key/i.test(b3.note) && msgs("batch_id = ? AND status = 'queued'", [batch3]).length === 3 && /access key/i.test(t.paused), JSON.stringify(b3));
failWith = { code: 131026, message: 'Message undeliverable', times: 1 };
r = await as('POST', `/api/admin/whatsapp/batches/${batch3}/resume`, {});
t = await tick();
check('carried on: one number not on WhatsApp is marked so, the others go', r.status === 200 && t.sent === 2 && t.failed === 1 && msgs("batch_id = ? AND status = 'failed'", [batch3])[0].error_code === 131026 && rows('SELECT status FROM wa_batches WHERE id = ?', [batch3])[0].status === 'done', JSON.stringify(t));
r = await as('POST', '/api/admin/whatsapp/send', { kind: 'custom', template: custom, audience: 'list', list: Array.from({ length: 7 }, (_, i) => 'X, 912220000' + i).join('\n'), expect: 7 });
const batch4 = r.json?.batch;
failWith = { code: 100, message: 'Invalid parameter', times: 99 };
t = await tick();
b3 = rows('SELECT status, note FROM wa_batches WHERE id = ?', [batch4])[0];
check('five refused in a row pauses the send instead of failing everyone', b3.status === 'paused' && /Five in a row/.test(b3.note) && msgs("batch_id = ? AND status = 'failed'", [batch4]).length === 5 && msgs("batch_id = ? AND status = 'queued'", [batch4]).length === 2, JSON.stringify(b3));
failWith = null;
r = await as('POST', `/api/admin/whatsapp/batches/${batch4}/cancel`, {});
check('cancel drops whoever is still waiting', r.status === 200 && msgs("batch_id = ? AND status = 'cancelled'", [batch4]).length === 2 && rows('SELECT status FROM wa_batches WHERE id = ?', [batch4])[0].status === 'cancelled', '');
// 24 Nov 2026: Meta held back about 1 in 4 of the first real photos (131049, about that person).
r = await as('POST', '/api/admin/whatsapp/send', { kind: 'custom', template: custom, audience: 'list', list: Array.from({ length: 7 }, (_, i) => 'Y, 912230000' + i).join('\n'), expect: 7 });
const batch5 = r.json?.batch;
failWith = { code: 131049, message: 'This message was not delivered to maintain healthy ecosystem engagement.', times: 6 };
t = await tick();
failWith = null;
check('six people in a row held back by Meta do not pause the send: that is about each person, not the send', rows('SELECT status FROM wa_batches WHERE id = ?', [batch5])[0].status !== 'paused'
  && msgs("batch_id = ? AND status = 'failed' AND error_code = 131049", [batch5]).length === 6 && msgs("batch_id = ? AND status IN ('sent', 'delivered', 'read')", [batch5]).length === 1, JSON.stringify(t));
r = await as('POST', '/api/admin/whatsapp/audience', { kind: 'custom', template: custom, audience: 'list', list: 'Y, 9122300000\nNew Person, 9122399999' });
check('a new send leaves out anyone Meta held back in the last day, and says to use "Try again" tomorrow', r.json?.count === 1 && r.json.skipped.some(s => s.why === 'held_recently' && s.n === 1 && /Try again/.test(s.words)), JSON.stringify(r.json?.skipped));
let ovR = (await as('GET', '/api/admin/whatsapp')).json?.batches?.find(b => b.id === batch5);
check('the send offers "Try again" for the people Meta held back', ovR?.reasons?.some(x => x.retry === true && x.n === 6), JSON.stringify(ovR?.reasons));
const sb5 = sends().length;
r = await as('POST', `/api/admin/whatsapp/batches/${batch5}/retry`, {});
t = await tick();
check('try again: only those six go again, and the send finishes', r.status === 200 && r.json.retried === 6 && sends().slice(sb5).length === 6
  && msgs("batch_id = ? AND status IN ('sent', 'delivered', 'read')", [batch5]).length === 7 && rows('SELECT status FROM wa_batches WHERE id = ?', [batch5])[0].status === 'done', r.text.slice(0, 200));
check('try again with nobody left to try is refused', (await as('POST', `/api/admin/whatsapp/batches/${batch5}/retry`, {})).status === 409, '');
// A second send that Meta held back for the same person: "Try again" there never sends twice.
db.run("INSERT INTO wa_batches (event_id, kind, template, title, audience, status, total, created_by) VALUES (1, 'custom', ?, 'Again', 'list', 'done', 1, 'test')", [custom]);
const batch6 = rows('SELECT MAX(id) AS id FROM wa_batches')[0].id;
db.run("INSERT INTO wa_messages (event_id, direction, kind, wa_number, person, name, template, payload, target_url, status, error, error_code, batch_id, created_by) VALUES (1, 'out', 'custom', '919122300000', '', 'Y', ?, '{}', '', 'failed', 'held', 131049, ?, 'test')", [custom, batch6]);
r = await as('POST', `/api/admin/whatsapp/batches/${batch6}/retry`, {});
check('try again on a second send skips someone already sent the same message since: nobody gets it twice', r.status === 409 && msgs('batch_id = ?', [batch6])[0].status === 'failed', r.text.slice(0, 160));

// ---------- reports and the inbox (23 Nov 2026, evening) ----------
r = await as('GET', '/api/admin/whatsapp');
const b3o = (r.json?.batches || []).find(b => b.id === batch3);
check('a send says why some did not arrive, in plain words, counted', b3o?.reasons?.length === 1 && b3o.reasons[0].n === 1 && /not on WhatsApp/.test(b3o.reasons[0].words), JSON.stringify(b3o?.reasons));
db.run("INSERT INTO wa_messages (event_id, direction, kind, wa_number, name, template, payload, status, batch_id, test, updated_at) VALUES (1, 'out', 'custom', '919111100009', ?, ?, '{}', 'skipped', ?, 0, datetime('now'))", ['=HYPERLINK("http://x")', custom, batch3]);
const rep = await W.fetchRaw(new Request(SITE + `/api/admin/whatsapp/batches/${batch3}/report`, { headers: W.admin }));
const repText = await rep.text();
const repLines = repText.replace(/^\uFEFF/, '').trim().split(/\r\n/);
check('a send downloads as a spreadsheet: one line each, the state and the reason in words, India time', rep.status === 200 && /text\/csv/.test(rep.headers.get('content-type') || '') && /attachment; filename="whatsapp-.+-\d+\.csv"/.test(rep.headers.get('content-disposition') || '')
  && repLines[0].startsWith('Name,Mobile,State,Sent,Delivered,Read') && repLines.length === 5 && repLines.some(l => /Not delivered/.test(l) && /not on WhatsApp/.test(l)) && repLines.some(l => /,Sent,\d{4}-\d\d-\d\d \d\d:\d\d,/.test(l)), repLines.slice(0, 3).join(' | '));
check('a name that looks like a formula is written as text, never run by the spreadsheet', repLines.some(l => l.startsWith(`"'=HYPERLINK(""http://x"")"`)), repLines.find(l => /HYPERLINK/.test(l)));
check('the report is for the team only', (await hit('GET', `/api/admin/whatsapp/batches/${batch3}/report`)).status === 401 && (await as('GET', '/api/admin/whatsapp/batches/99999/report')).status === 404, '');
await hooked(inMsg('919876543210', 'Is the Delhi pass open?', 'wamid.IN9', 'Asha'));
r = await as('GET', '/api/admin/whatsapp/inbox');
const asha = r.json?.rows.find(x => x.number === '919876543210'), ravi = r.json?.rows.find(x => x.number === '919811122233');
check('the inbox marks who is waiting for our reply (they wrote last), and not someone we answered', asha?.waiting === true && ravi?.waiting === false, JSON.stringify([asha?.waiting, ravi?.waiting]));
r = await as('GET', '/api/admin/whatsapp/thread/919876543210');
check('a chat shows who is writing: their registration, pass, payment and event', r.json?.person?.attendee_id === idOf(keys[0]) && r.json.person.name === 'Dr. Asha Mehta' && r.json.person.pass === 'Visitor Pass' && r.json.person.payment === 'paid' && r.json.person.email === 'p' + idOf(keys[0]) + '@example.com', JSON.stringify(r.json?.person));
r = await as('GET', '/api/admin/whatsapp/thread/449999999999');
check('a number on no registration says so, and nothing breaks', r.status === 200 && r.json?.person === null, JSON.stringify(r.json?.person));
r = await as('POST', '/api/admin/whatsapp/quick-replies', { list: [{ title: 'Delhi', text: 'Delhi 2027 passes open soon: bharataiinnovation.com/delhi' }, { text: '' }, { title: '', text: 'Thank you for writing to us.' }] });
const quick = (await as('GET', '/api/admin/whatsapp')).json?.quick;
check('quick replies: saved for the whole team, an empty one dropped, a missing title taken from the words', r.status === 200 && quick?.length === 2 && quick[0].title === 'Delhi' && quick[1].title === 'Thank you for writing to us.', JSON.stringify(quick));
check('quick replies need a list', (await as('POST', '/api/admin/whatsapp/quick-replies', { list: 'x' })).status === 400, '');

// ---------- Claude's own way in: the MCP server on the desk ----------
const mcp = async (key, body) => {
  const res = await W.fetchRaw(new Request(SITE + '/api/whatsapp/mcp', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(key ? { Authorization: 'Bearer ' + key } : {}) }, body: JSON.stringify(body) }));
  return { status: res.status, json: await res.json().catch(() => null) };
};
const call = async (key, name, args = {}) => { const r = await mcp(key, { jsonrpc: '2.0', id: 7, method: 'tools/call', params: { name, arguments: args } }); const t = r.json?.result?.content?.[0]?.text; return { ...r, data: t ? JSON.parse(t) : null, isError: r.json?.result?.isError }; };
check('MCP: nothing without a key (none made yet)', (await mcp('bwa_guess', { jsonrpc: '2.0', id: 1, method: 'tools/list' })).status === 401 && (await mcp('', { jsonrpc: '2.0', id: 1, method: 'tools/list' })).status === 401, '');
r = await as('POST', '/api/admin/whatsapp/mcp-key', {});
const mkey = r.json?.key;
const ovm = (await as('GET', '/api/admin/whatsapp')).text;
check('MCP: the key is shown once inside the command to paste; afterwards only "on" and its dates', r.status === 200 && /^bwa_[A-Za-z0-9_-]{43}$/.test(mkey || '') && r.json.command === `claude mcp add --transport http bharat_whatsapp ${SITE}/api/whatsapp/mcp --header "Authorization: Bearer ${mkey}"`
  && !ovm.includes(mkey) && JSON.parse(ovm).mcp.on === true && !rows("SELECT value FROM app_settings WHERE key LIKE 'whatsapp%'").some(x => String(x.value).includes(mkey)), r.text.slice(0, 120));
r = await mcp(mkey, { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'claude-code', version: '2' } } });
check('MCP: initialize answers with tools and the rules for a send', r.status === 200 && r.json?.result?.protocolVersion === '2025-06-18' && !!r.json.result.capabilities.tools && /explicit yes/.test(r.json.result.instructions), JSON.stringify(r.json).slice(0, 200));
check('MCP: a notification gets no body', (await W.fetchRaw(new Request(SITE + '/api/whatsapp/mcp', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + mkey }, body: JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) }))).status === 202, '');
r = await mcp(mkey, { jsonrpc: '2.0', id: 2, method: 'tools/list' });
const toolNames = (r.json?.result?.tools || []).map(x => x.name);
check('MCP: the tools are listed, each with its input', toolNames.length === 11 && ['whatsapp_status', 'whatsapp_audience', 'whatsapp_send_bulk', 'whatsapp_reply', 'whatsapp_chat'].every(x => toolNames.includes(x)) && r.json.result.tools.every(x => x.inputSchema?.type === 'object'), toolNames.join(','));
let mc = await call(mkey, 'whatsapp_status');
check('MCP: status reads the number, the day, and every template with its approval', !mc.isError && mc.data.connected === true && mc.data.templates.some(x => x.name === custom && x.status === 'APPROVED') && Array.isArray(mc.data.latest_sends) && typeof mc.data.today.limit === 'number', JSON.stringify(mc.data).slice(0, 200));
mc = await call(mkey, 'whatsapp_audience', { kind: 'custom', template: custom, audience: 'list', list: 'Meera, 9555500001\nJoy, 9555500002', only_new: false });
check('MCP: an audience is counted without sending anything', !mc.isError && mc.data.count === 2, JSON.stringify(mc.data).slice(0, 200));
const sentBeforeMcp = sends().length;
mc = await call(mkey, 'whatsapp_send_bulk', { kind: 'custom', template: custom, audience: 'list', list: 'Meera, 9555500001\nJoy, 9555500002', only_new: false, expect: 3 });
check('MCP: a bulk send with a count that does not match is refused and nothing is queued', mc.isError === true && /changed/.test(mc.data.error) && mc.data.count === 2 && msgs("wa_number IN ('919555500001', '919555500002')").length === 0, JSON.stringify(mc.data));
mc = await call(mkey, 'whatsapp_send_bulk', { kind: 'custom', template: custom, audience: 'one', number: '9555500001', expect: 1 });
check('MCP: one person is never a bulk send', mc.isError === true && /send_one/.test(mc.data.error), JSON.stringify(mc.data));
mc = await call(mkey, 'whatsapp_reply', { number: '+91 98765 43210', text: 'Delhi passes open in January. We will write to you first.' });
const mreply = msgs("wa_number = '919876543210' AND kind = 'reply'").pop();
check('MCP: a reply within the 24 hours goes, signed as "Claude (MCP)" on the message', !mc.isError && sends().length === sentBeforeMcp + 1 && mreply?.created_by === 'Claude (MCP)', JSON.stringify(mreply));
mc = await call(mkey, 'whatsapp_inbox', { filter: 'waiting' });
check('MCP: the inbox filter: Asha is no longer waiting once answered', !mc.isError && !mc.data.chats.some(x => x.number === '919876543210'), JSON.stringify(mc.data.chats.map(x => x.number)));
mc = await call(mkey, 'whatsapp_sends');
check('MCP: sends come back with rates and the reasons', !mc.isError && mc.data.sends.some(x => x.id === batch3 && x.failed === 1 && x.why_not_delivered.length === 1 && /%$/.test(x.rates.delivered)), JSON.stringify(mc.data.sends.find(x => x.id === batch3)));
check('MCP: an unknown tool and an unknown method say so', (await mcp(mkey, { jsonrpc: '2.0', id: 9, method: 'tools/call', params: { name: 'drop_tables' } })).json?.error?.code === -32602 && (await mcp(mkey, { jsonrpc: '2.0', id: 9, method: 'resources/list' })).json?.error?.code === -32601, '');
r = await as('POST', '/api/admin/whatsapp/mcp-key', {});
check('MCP: a new key stops the old one', (await mcp(mkey, { jsonrpc: '2.0', id: 1, method: 'tools/list' })).status === 401 && (await mcp(r.json.key, { jsonrpc: '2.0', id: 1, method: 'tools/list' })).status === 200, '');
r = await as('POST', '/api/admin/whatsapp/mcp-key', { off: true });
check('MCP: switched off, nothing gets in', r.json?.mcp?.on === false && (await mcp(mkey, { jsonrpc: '2.0', id: 1, method: 'tools/list' })).status === 401, '');
check('MCP: making a key is for the team only', (await hit('POST', '/api/admin/whatsapp/mcp-key', {})).status === 401, '');

// ---------- the message builder: video, PDF, words on top, buttons, Hindi, blanks (migration 0066) ----------
const rawPost = async (path, bytes, type, name) => W.fetchRaw(new Request(SITE + path, { method: 'POST', headers: { ...W.admin, 'Content-Type': type, ...(name ? { 'X-File-Name': encodeURIComponent(name) } : {}) }, body: bytes }));
const MP4 = new Uint8Array([0, 0, 0, 24, 0x66, 0x74, 0x79, 0x70, ...Array(120).fill(1)]);
const PDF = new Uint8Array([...Buffer.from('%PDF-1.7\n'), ...Array(120).fill(32)]);
let up = await rawPost('/api/admin/whatsapp/media', MP4, 'video/mp4', 'Delhi teaser.mp4');
let upj = await up.json();
const videoUrl = upj.url;
check('builder: a video for the top of a message is kept, checked to be a video', up.status === 200 && /^\/api\/uploads\/whatsapp\/[a-f0-9]{20}\.mp4$/.test(upj.url || '') && upj.header === 'video', JSON.stringify(upj));
up = await rawPost('/api/admin/whatsapp/media', PDF, 'application/pdf', 'Sponsorship deck.pdf');
upj = await up.json();
const pdfUrl = upj.url;
check('builder: a PDF is kept with its name', up.status === 200 && /\.pdf$/.test(upj.url || '') && upj.filename === 'Sponsorship deck.pdf', JSON.stringify(upj));
check('builder: a file that is not what it says, or another kind, is refused; only the team may add one', (await rawPost('/api/admin/whatsapp/media', PDF, 'video/mp4')).status === 400
  && (await rawPost('/api/admin/whatsapp/media', PDF, 'text/html')).status === 400 && (await hit('POST', '/api/admin/whatsapp/media', {})).status === 401, '');
const delhi = { title: 'Delhi invite Hindi', lang: 'hi', greet: true, category: 'MARKETING', body: 'आपका [Pass] [Event] के लिए तैयार है। दिल्ली 2027 में मिलते हैं।', header: { type: 'video', url: videoUrl },
  buttons: [{ type: 'url', text: 'दिल्ली 2027 देखें', url: SITE + '/delhi' }, { type: 'reply', text: 'हाँ, आऊँगा' }, { type: 'phone', text: 'कॉल करें', phone: '91373 69984' }, { type: 'url', text: 'Brochure', url: SITE + '/brochure.pdf' }] };
r = await as('POST', '/api/admin/whatsapp/templates', delhi);
check('builder: before migration 0066, video, Hindi, more buttons and blanks are refused with the command to run', r.status === 409 && /0066_whatsapp_template_spec\.sql/.test(r.json?.command || ''), r.text.slice(0, 200));
db.exec(read('migrations/0066_whatsapp_template_spec.sql'));
r = await as('POST', '/api/admin/whatsapp/templates', delhi);
const hindi = r.json?.name;
const ht = (r.json?.templates || []).find(x => x.name === hindi);
check('builder: a Hindi message with a video, blanks and four kinds of button is saved, quick replies first', r.status === 200 && ht?.lang === 'hi' && ht.header.type === 'video' && ht.buttons.map(x => x.type).join() === 'reply,url,url,phone'
  && ht.preview.startsWith('नमस्ते Asha,\n\nआपका Delegate Pass Bharat AI Innovation 2026 के लिए') && ht.footer === 'ये संदेश बंद करने के लिए STOP लिखें', JSON.stringify(ht).slice(0, 300));
const badB = [[{ ...delhi, buttons: [0, 1, 2].map(i => ({ type: 'url', text: 'L' + i, url: SITE + '/x' + i })) }, /two link/], [{ ...delhi, buttons: [{ type: 'phone', text: 'A', phone: '9137369984' }, { type: 'phone', text: 'B', phone: '9137369985' }] }, /one call/],
  [{ ...delhi, buttons: Array.from({ length: 11 }, (_, i) => ({ type: 'reply', text: 'R' + i })) }, /10 buttons/], [{ ...delhi, buttons: [{ type: 'reply', text: 'Yes' }, { type: 'reply', text: 'yes' }] }, /same words/],
  [{ ...delhi, body: 'We will see you at [Event]' }, /End the message/], [{ ...delhi, header: { type: 'video', url: pdfUrl } }, /video again/], [{ ...delhi, header: { type: 'text', text: '' } }, /top of the message/]];
let bOk = 0;
for (const [b, re] of badB) { const x = await as('POST', '/api/admin/whatsapp/templates', b); if (x.status === 400 && re.test(x.json?.error || '')) bOk++; }
check('builder: refused as Meta would: three links, two calls, eleven buttons, twins, a blank at the end, the wrong file, empty words on top', bOk === badB.length, bOk + ' of ' + badB.length);
r = await as('POST', `/api/admin/whatsapp/templates/${hindi}/submit`, {});
const madeH = calls.filter(x => x.path === `${WABA}/message_templates` && x.method === 'POST').pop()?.body;
const upCall = calls.filter(x => x.path.startsWith(`${APP}/uploads?`)).pop();
check('builder: Meta gets it in Hindi: the video sample uploaded first, the blanks with samples, the Hindi STOP line, the buttons in order, each link tracked',
  r.status === 200 && madeH.language === 'hi' && comp(madeH, 'HEADER').format === 'VIDEO' && comp(madeH, 'HEADER').example.header_handle[0] === '4::HANDLE' && /file_type=video%2Fmp4/.test(upCall?.path || '')
  && comp(madeH, 'BODY').text === 'नमस्ते {{1}},\n\nआपका {{2}} {{3}} के लिए तैयार है। दिल्ली 2027 में मिलते हैं।' && JSON.stringify(comp(madeH, 'BODY').example.body_text[0]) === JSON.stringify(['Asha', 'Delegate Pass', 'Bharat AI Innovation 2026'])
  && comp(madeH, 'FOOTER').text === 'ये संदेश बंद करने के लिए STOP लिखें' && comp(madeH, 'BUTTONS').buttons.map(x => x.type).join() === 'QUICK_REPLY,URL,URL,PHONE_NUMBER'
  && comp(madeH, 'BUTTONS').buttons[1].url === SITE + '/w/{{1}}' && comp(madeH, 'BUTTONS').buttons[3].phone_number === '+919137369984', JSON.stringify(madeH).slice(0, 500));
db.run("UPDATE wa_templates SET status = 'APPROVED' WHERE name = ?", [hindi]);
let sb = sends().length;
r = await as('POST', '/api/admin/whatsapp/send', { kind: 'custom', template: hindi, audience: 'one', number: '90000 44444', name: 'Kiran' });
const hm = sends()[sb]?.body;
const hbtn = (hm?.template?.components || []).filter(x => x.type === 'button');
const hrow = msgs("wa_number = '919000044444'").pop();
check('builder: it goes in Hindi: the video on top, the blanks filled for the person, each link button with its own code', r.status === 200 && hm.template.language.code === 'hi'
  && hm.template.components[0].parameters[0].video.link === SITE + videoUrl && JSON.stringify(hm.template.components.find(x => x.type === 'body').parameters.map(x => x.text)) === JSON.stringify(['Kiran', 'pass', 'Bharat AI Innovation 2026'])
  && hbtn.length === 2 && hbtn[0].index === '1' && hbtn[1].index === '2' && new RegExp('^' + hrow.id + '-[0-9a-f]{12}$').test(hbtn[0].parameters[0].text) && hbtn[1].parameters[0].text === hbtn[0].parameters[0].text + 'b1', JSON.stringify(hm?.template).slice(0, 500));
g = await get('/w/' + hbtn[1].parameters[0].text, { 'User-Agent': 'Mozilla/5.0 (iPhone)' });
check('builder: the second link button leads to its own page, and the tap is noted', g.status === 302 && g.headers.get('location') === SITE + '/brochure.pdf' && !!msgs('id = ?', [hrow.id])[0].clicked_at, g.headers.get('location'));
g = await get('/w/' + hbtn[0].parameters[0].text + 'b7');
check('builder: a made-up button number goes to the home page', g.headers.get('location') === SITE + '/', g.headers.get('location'));
r = await as('POST', '/api/admin/whatsapp/templates', { title: 'Sponsor deck', greet: true, body: 'Here is our sponsorship deck for Delhi 2027. Reply here with any question.', header: { type: 'document', url: pdfUrl, filename: 'Sponsorship deck' }, buttons: [] });
const deck = r.json?.name;
db.run("UPDATE wa_templates SET status = 'APPROVED' WHERE name = ?", [deck]);
sb = sends().length;
await as('POST', '/api/admin/whatsapp/send', { kind: 'custom', template: deck, audience: 'one', number: '90000 55555', name: 'Ritu' });
const dm = sends()[sb]?.body;
check('builder: a PDF on top goes as a document with its file name', dm?.template?.components?.[0]?.parameters?.[0]?.document?.link === SITE + pdfUrl && dm.template.components[0].parameters[0].document.filename === 'Sponsorship deck.pdf' && dm.template.language.code === 'en', JSON.stringify(dm?.template?.components?.[0]));
r = await as('POST', '/api/admin/whatsapp/templates', { title: 'Words on top', greet: false, body: 'Delhi 2027 passes open in January. Watch this space for the dates.', header: { type: 'text', text: 'Delhi 2027 *is coming*' } });
await as('POST', `/api/admin/whatsapp/templates/${r.json?.name}/submit`, {});
const tmade = calls.filter(x => x.path === `${WABA}/message_templates` && x.method === 'POST').pop()?.body;
check('builder: words on top go as a text header (formatting marks taken out); no greeting means no blanks', comp(tmade, 'HEADER')?.format === 'TEXT' && comp(tmade, 'HEADER').text === 'Delhi 2027 is coming' && !comp(tmade, 'BODY').example && !/\{\{/.test(comp(tmade, 'BODY').text), JSON.stringify(tmade).slice(0, 300));
await as('POST', '/api/admin/whatsapp/settings', { sending: 'off' });
await as('POST', '/api/admin/whatsapp/send', { kind: 'custom', template: custom, audience: 'one', number: '90000 33333', name: 'Kiran' });
const off = (await as('POST', '/api/admin/whatsapp/send', { kind: 'custom', template: custom, audience: 'list', list: 'Z, 9444400001', expect: 1 })).json?.batch;
t = await tick();
check('with sending switched off the queue holds', t?.off === true && msgs("batch_id = ? AND status = 'queued'", [off]).length === 1, JSON.stringify(t));
await as('POST', '/api/admin/whatsapp/settings', { sending: 'on' });

// ---------- automatic messages (Admin -> WhatsApp -> Automatic) ----------
const AUTO_TPLS = ['bhai_auto_enquiry_v1', 'bhai_auto_delhi_paid_v1', 'bhai_auto_listing_live_v1', 'bhai_auto_listing_lead_v1', 'bhai_auto_net_request_v1'];
const autoOf = (o, key) => (o?.auto || []).find(a => a.key === key);
let ovA = (await as('GET', '/api/admin/whatsapp')).json;
check('automatic: five rules, every one off until the team switches it on', ovA?.auto?.length === 5 && ovA.auto.every(a => a.on === false && a.status === 'draft' && a.title && a.when), JSON.stringify(ovA?.auto));
r = await as('POST', '/api/admin/whatsapp/auto', { key: 'enquiry', on: true });
check('automatic: it cannot be switched on before Meta approves its message', r.status === 409 && /approved/i.test(r.json?.error || '') && !autoOf((await as('GET', '/api/admin/whatsapp')).json, 'enquiry').on, r.json?.error);
check('automatic: a rule that does not exist is refused', (await as('POST', '/api/admin/whatsapp/auto', { key: 'everyone', on: true })).status === 400, '');
r = await as('POST', '/api/admin/whatsapp/templates/bhai_auto_enquiry_v1/submit', {});
const madeA = calls.filter(x => x.path === `${WABA}/message_templates` && x.method === 'POST').pop()?.body;
check('automatic: the enquiry thank-you goes to Meta as a service message with two blanks and their samples, no button', r.status === 200 && madeA?.name === 'bhai_auto_enquiry_v1' && madeA.category === 'UTILITY'
  && comp(madeA, 'BODY').example.body_text[0].length === 2 && !comp(madeA, 'BUTTONS') && !/\}\}\.?$/.test(comp(madeA, 'BODY').text), JSON.stringify(madeA).slice(0, 300));
for (const n of AUTO_TPLS) db.run("INSERT OR IGNORE INTO wa_templates (name, builtin, title, category, status) VALUES (?, 1, ?, 'UTILITY', 'draft')", [n, n]);
db.run(`UPDATE wa_templates SET status = 'APPROVED' WHERE name IN (${AUTO_TPLS.map(() => '?').join(',')})`, AUTO_TPLS);
// What happened before the rules were switched on: never messaged.
const AGO = '2026-01-01 00:00:00';
const enquiry = (type, name, phone, at = "datetime('now', '+1 minute')") => db.run(`INSERT INTO inquiries (event_id, inquiry_type, name, email, phone, created_at) VALUES (1, ?, ?, ?, ?, ${at})`, [type, name, name.replace(/\W/g, '').toLowerCase() + '@example.com', phone]);
enquiry('booth', 'Old Enquiry', '98200 11111', `'${AGO}'`);
person(990101, 'Kavita Joshi', '98200 55555', { event_id: 2, badge_type: 'Delegate Pass' });
person(990102, 'Paid Long Ago', '98200 66666', { event_id: 2, badge_type: 'VIP Pass' });
const order = (id, att, status, paidAt) => db.run(`INSERT INTO payment_orders (order_id, attendee_id, event_id, pass_type, base_paise, gst_paise, amount_paise, status, paid_at) VALUES (?, ?, 2, 'delegate', 100, 18, 118, ?, ${paidAt})`, [id, att, status]);
order('BAI990102-1', 990102, 'paid', `'${AGO}'`);
const listing = (id, product, slug, seller, phone, created, updated) => db.run(`INSERT INTO mp_listings (id, company_id, company_name, company_slug, product_name, product_slug, description, sales_contact_name, sales_contact_phone, status, created_at, updated_at)
  VALUES (?, 1, 'Acme AI', ?, ?, ?, 'An AI product.', ?, ?, 'approved', ${created}, ${updated})`, [id, slug ? 'acme-ai' : null, product, slug, seller, phone]);
listing(7701, 'Acme Copilot', 'acme-copilot', 'Rohit Sen', '98200 77777', `'${AGO}'`, `'${AGO}'`);
listing(7702, 'Old Product', null, 'Old Seller', '98200 88888', `'${AGO}'`, "datetime('now', '+1 minute')"); // live since January, only edited now
for (const k of ['enquiry', 'delhi_paid', 'listing_live', 'listing_lead', 'net_request']) r = await as('POST', '/api/admin/whatsapp/auto', { key: k, on: true });
check('automatic: once approved each one switches on, and notes the time it was switched on', r.status === 200 && r.json?.auto?.every(a => a.on && /^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/.test(a.since) && a.status === 'APPROVED'), JSON.stringify(r.json?.auto));
// What happens after.
enquiry('sponsorship', 'Dr. Meera Iyer', '+91 98200 22222');
enquiry('booth', 'Short Number', '12345');
enquiry('speaking', 'No Phone', '');
enquiry('general', 'Said Stop', '98200 44444');
db.run("INSERT INTO wa_contacts (wa_number, opted_out_at, opted_out_by) VALUES ('919820044444', datetime('now'), 'reply')");
order('BAI990101-1', 990101, 'paid', "datetime('now', '+1 minute')");
order('BAI990102-2', 990102, 'created', 'NULL'); // started paying again, did not finish
db.run("INSERT INTO admin_audit (actor, actor_kind, action, entity, entity_id, detail, created_at) VALUES ('Team', 'admin', 'marketplace.listing-approved', 'mp_listing', '7701', '{}', datetime('now', '+1 minute'))");
db.run("INSERT INTO mp_inquiries (listing_id, inquirer_name, inquirer_email, inquirer_message, created_at) VALUES (7701, 'Secret Buyer', 'buyer@example.com', 'What does it cost?', datetime('now', '+1 minute'))");
sb = sends().length;
t = await tick();
const autoSent = sends().slice(sb).map(x => x.body).filter(b => AUTO_TPLS.includes(b?.template?.name));
const sentAs = (name) => autoSent.find(b => b.template.name === name);
const bodyOf = (b) => ((b?.template?.components || []).find(x => x.type === 'body')?.parameters || []).map(p => p.text);
const codeOf = (b) => (b?.template?.components || []).find(x => x.type === 'button')?.parameters?.[0]?.text;
check('automatic: one minute sends each new one once: an enquiry, a Delhi payment, an approval, a buyer’s question', t?.auto?.enquiry === 1 && t.auto.delhi_paid === 1 && t.auto.listing_live === 1 && t.auto.listing_lead === 1 && autoSent.length === 4,
  JSON.stringify(t?.auto) + ' ' + autoSent.map(b => b.template.name + '>' + b.to).join());
const eq = sentAs('bhai_auto_enquiry_v1');
check('automatic: the enquiry thank-you names what they wrote about, and has no button', eq?.to === '919820022222' && bodyOf(eq)[1] === 'sponsorship' && /Meera|Iyer/.test(bodyOf(eq)[0]) && !codeOf(eq), JSON.stringify(eq?.template));
const dp = sentAs('bhai_auto_delhi_paid_v1');
g = dp ? await get('/w/' + codeOf(dp), { 'User-Agent': 'Mozilla/5.0 (iPhone)' }) : null;
check('automatic: the Delhi confirmation names their pass, and its button opens Delhi 2027', dp?.to === '919820055555' && bodyOf(dp)[1] === 'Delegate Pass' && g?.status === 302 && g.headers.get('location') === SITE + '/delhi', JSON.stringify(dp?.template) + ' ' + g?.headers.get('location'));
const ll = sentAs('bhai_auto_listing_live_v1');
g = ll ? await get('/w/' + codeOf(ll), { 'User-Agent': 'Mozilla/5.0 (iPhone)' }) : null;
check('automatic: "your listing is live" goes to the seller and opens their own listing', ll?.to === '919820077777' && bodyOf(ll)[1] === 'Acme Copilot' && g?.headers.get('location') === SITE + '/marketplace/listing/acme-ai/acme-copilot', g?.headers.get('location'));
const lq = sentAs('bhai_auto_listing_lead_v1');
g = lq ? await get('/w/' + codeOf(lq), { 'User-Agent': 'Mozilla/5.0 (iPhone)' }) : null;
check('automatic: a buyer’s question goes to the seller without the buyer’s name, and opens their leads', lq?.to === '919820077777' && bodyOf(lq)[1] === 'Acme Copilot' && !JSON.stringify(lq).includes('Secret Buyer')
  && !msgs("kind = 'auto'").some(x => String(x.payload).includes('Secret Buyer')) && g?.headers.get('location') === SITE + '/marketplace/dashboard#leads', g?.headers.get('location'));
const autoRows = msgs("kind = 'auto'");
check('automatic: nobody from before it was switched on, no edited listing and no unfinished payment; a short number and a STOP are written down as left out',
  !autoSent.some(b => ['919820011111', '919820066666', '919820088888'].includes(b.to)) && autoRows.length === 6 && autoRows.every(x => x.created_by === 'automatic' && x.batch_id === null)
  && autoRows.filter(x => x.status === 'skipped').map(x => x.error).sort().join('|') === 'Asked us to stop on WhatsApp|The mobile number is not complete', JSON.stringify(autoRows.map(x => [x.name, x.status, x.error])));
t = await tick();
check('automatic: the next minute sends nobody twice', !Object.keys(t?.auto || {}).length && msgs("kind = 'auto'").length === 6, JSON.stringify(t?.auto));
ovA = (await as('GET', '/api/admin/whatsapp')).json;
check('automatic: the screen counts what each one sent, and when', autoOf(ovA, 'enquiry')?.sent === 1 && autoOf(ovA, 'listing_lead')?.sent === 1 && !!autoOf(ovA, 'enquiry').last_at, JSON.stringify(ovA?.auto));
r = await as('POST', '/api/admin/whatsapp/auto', { key: 'enquiry', on: false });
enquiry('general', 'After Off', '98200 99999', "datetime('now', '+2 minutes')");
sb = sends().length;
t = await tick();
check('automatic: switched off, a new enquiry gets nothing (and the others stay on)', r.status === 200 && !autoOf(r.json, 'enquiry').on && autoOf(r.json, 'delhi_paid').on && sends().length === sb && !msgs("name = 'After Off'").length, '');
db.run("UPDATE wa_templates SET status = 'PAUSED' WHERE name = 'bhai_auto_delhi_paid_v1'");
person(990103, 'Paused Payer', '98200 12121', { event_id: 2, badge_type: 'VIP Pass' });
order('BAI990103-1', 990103, 'paid', "datetime('now', '+2 minutes')");
t = await tick();
check('automatic: a message Meta has paused waits (nothing written, so it goes once Meta lets it)', !msgs("name = 'Paused Payer'").length, '');
db.run("UPDATE wa_templates SET status = 'APPROVED' WHERE name = 'bhai_auto_delhi_paid_v1'");
t = await tick();
check('automatic: …and goes once Meta approves it again', msgs("name = 'Paused Payer' AND kind = 'auto'").length === 1 && t?.auto?.delhi_paid === 1, JSON.stringify(t?.auto));

// ---------- automatic: someone asked to connect or meet (6 Dec 2026) ----------
person(990601, 'Asker One', '98200 30001', { event_id: 2, badge_type: 'Delegate Pass', job_title: 'CTO', company: 'Acme' });
person(990602, 'Said Yes', '98200 30002', { event_id: 2, badge_type: 'Delegate Pass' });
person(990603, 'Never Said', '98200 30003', { event_id: 2, badge_type: 'Delegate Pass' });
person(990604, 'Mumbai Yes', '98200 30004', { event_id: 1 });
person(990605, 'Old Ask', '98200 30005', { event_id: 2, badge_type: 'Delegate Pass' });
for (const n of ['919820030002', '919820030004', '919820030005']) db.run("INSERT INTO admin_audit (actor, actor_kind, action, entity, entity_id, detail) VALUES ('public', 'public', 'whatsapp.yes', 'wa_number', ?, '{}')", [n]);
const ask = (table, to, ev, at = "datetime('now', '+3 minutes')") => table === 'c'
  ? db.run(`INSERT INTO connections (event_id, from_attendee_id, to_attendee_id, status, message, created_at) VALUES (?, 990601, ?, 'pending', 'Can we talk about AI?', ${at})`, [ev, to])
  : db.run(`INSERT INTO meetings (event_id, requester_id, requestee_id, title, meeting_time, duration_minutes, status, created_at) VALUES (?, 990601, ?, 'Intro', '2027-07-28T11:00', 15, 'pending', ${at})`, [ev, to]);
ask('c', 990602, 2); ask('m', 990602, 2); ask('c', 990603, 2); ask('c', 990604, 1); ask('c', 990605, 2, "datetime('now', '-7 hours')");
sb = sends().length;
t = await tick();
const nr = sends().slice(sb).map(x => x.body).filter(b => b?.template?.name === 'bhai_auto_net_request_v1');
g = nr[0] ? await get('/w/' + codeOf(nr[0]), { 'User-Agent': 'Mozilla/5.0 (iPhone)' }) : null;
check('automatic: a request to someone who ticked yes sends one WhatsApp, naming who asked and the event', t?.auto?.net_request === 1 && nr.length === 1 && nr[0].to === '919820030002'
  && bodyOf(nr[0])[1] === 'Asker One, CTO at Acme' && bodyOf(nr[0])[2] === 'connect with you' && /Delhi 2027/.test(bodyOf(nr[0])[3]), JSON.stringify(t?.auto) + ' ' + JSON.stringify(nr.map(b => [b.to, bodyOf(b)])));
check('automatic: its button opens the one-tap answer page', g?.status === 302 && /\/c\/\d+\.\d+\./.test(g.headers.get('location') || ''), g?.status + ' ' + g?.headers.get('location'));
check('automatic: nobody who did not tick yes, nobody at an event that is over, nothing older than six hours', !sends().slice(sb).some(x => ['919820030003', '919820030004', '919820030005'].includes(x.body?.to)), JSON.stringify(sends().slice(sb).map(x => x.body?.to)));
sb = sends().length;
t = await tick();
check('automatic: the meeting request in the same minute does not send a second one within 12 hours', !t?.auto?.net_request && !sends().slice(sb).some(x => x.body?.to === '919820030002'), JSON.stringify(t?.auto));

// ---------- weaker matches and held albums (24 Nov 2026) ----------
const HELD = CHECKS.hold[0], OKD = CHECKS.ok.find(k => ATT.albums[k]), UNSEEN = Object.keys(ATT.albums).find(k => ATT.albums[k].check && !CHECKS.ok.includes(k) && !CHECKS.hold.includes(k));
person(idOf(HELD), 'Held Album', '98200 60001'); person(idOf(OKD), 'Looked At', '98200 60002'); person(idOf(UNSEEN), 'Not Looked At', '98200 60003');
for (const [i, k] of [HELD, OKD, UNSEEN].entries()) db.run('INSERT OR IGNORE INTO event_photos (event_id, pid, drive_id, title, day) VALUES (1, ?, ?, ?, ?)', ['H' + i + 'abcdefghijk'.slice(0, 11), (ATT.albums[k].best || ATT.albums[k].photos)[0], 'H' + i + '.JPG', '2026-11-20']);
r = await as('POST', '/api/admin/whatsapp/audience', { kind: 'photos' });
check('a photos send leaves out a held album and a weaker match nobody looked at, and takes one the team looked at', r.json?.skipped?.some(s => s.why === 'held') && r.json.skipped.some(s => s.why === 'check')
  && !(r.json.sample || []).some(x => /Held Album|Not Looked At/.test(x.name)), JSON.stringify(r.json?.skipped));
r = await as('POST', '/api/admin/whatsapp/send', { kind: 'photos', expect: r.json?.count, only_new: true });
const heldBatch = r.json?.batch;
check('the send made from it has nobody held back in it', !!heldBatch && !msgs('batch_id = ? AND person IN (?, ?)', [heldBatch, HELD, UNSEEN]).length && msgs('batch_id = ? AND person = ?', [heldBatch, OKD]).length === 1, r.text.slice(0, 200));
// Someone held back AFTER their row joined a send is still not sent.
db.run("INSERT INTO wa_messages (event_id, direction, kind, wa_number, attendee_id, person, name, template, payload, target_url, status, batch_id, created_by) VALUES (1, 'out', 'photos', '919820060001', ?, ?, 'Held Album', 'bhai_event_photos_v1', '{}', '', 'queued', ?, 'test')", [idOf(HELD), HELD, heldBatch]);
sb = sends().length;
t = await tick();
check('a held album already waiting in a send is skipped by the clock, never sent', msgs("person = ? AND batch_id = ?", [HELD, heldBatch])[0]?.status === 'skipped' && /Held back/.test(msgs("person = ? AND batch_id = ?", [HELD, heldBatch])[0]?.error || '') && !sends().slice(sb).some(x => x.body.to === '919820060001'), JSON.stringify(msgs("person = ?", [HELD])));
r = await as('POST', '/api/admin/whatsapp/photos-one', { key: HELD, dry: true });
check('a held album cannot be sent to one person either', r.status === 409 && /not sure/.test(r.json?.error || ''), r.json?.error);

// ---------- one person's photos, from After the Event and Attendees (24 Nov 2026) ----------
const one1 = (body) => as('POST', '/api/admin/whatsapp/photos-one', body);
sb = sends().length;
r = await one1({ key: keys[0], dry: true });
check('photos to one: the check says who, how many photos, the number from their registration, and that they had them already', r.status === 200 && r.json?.name === 'Dr. Asha Mehta' && r.json.count === ATT.albums[keys[0]].photos.length
  && r.json.number === '+91 98765 43210' && r.json.source === 'their registration' && !!r.json.last && sends().length === sb, r.text.slice(0, 300));
sb = sends().length;
r = await one1({ key: keys[0] });
check('photos to one: already sent, so it asks before sending again', r.status === 409 && r.json?.already === true && sends().length === sb, r.text.slice(0, 200));
r = await one1({ key: keys[0], again: true });
const p1 = sends()[sb]?.body;
const p1row = msgs("kind = 'photos' AND person = ?", [keys[0]]).pop();
g = p1 ? await get('/w/' + codeOf(p1), { 'User-Agent': 'Mozilla/5.0 (iPhone)' }) : null;
check('photos to one: sent again at once: one of their photos on top, their count, and the button opens their own album', r.status === 200 && p1?.to === '919876543210' && p1.template.name === 'bhai_event_photos_v1'
  && /\/m\.jpg\?u=a\d+/.test(p1.template.components[0]?.parameters?.[0]?.image?.link || '') && bodyOf(p1)[1] === nPhotos(keys[0]) && p1row?.batch_id === null && p1row.created_by
  && /\/photos\/a\d+\?k=[0-9a-f]+/.test(g?.headers.get('location') || ''), JSON.stringify(p1?.template).slice(0, 400) + ' ' + g?.headers.get('location'));
r = await one1({ key: keys[4], dry: true });
check('photos to one: someone who unsubscribed is refused in plain words', r.status === 409 && /unsubscribed/.test(r.json?.error || ''), r.json?.error);
r = await one1({ key: keys[5], dry: true });
check('photos to one: someone who asked not to be matched is refused', r.status === 409 && /not to match/.test(r.json?.error || ''), r.json?.error);
r = await one1({ key: keys[1], number: '12345', dry: true });
check('photos to one: a typed number that is not complete is caught', r.status === 400 && r.json?.field === 'number', r.json?.error);
r = await one1({ key: 'a999999999', dry: true });
check('photos to one: someone with no photos', r.status === 404 && /No photos/.test(r.json?.error || ''), r.json?.error);
// A speaker: their album key, their number from their own registration (the email on their row).
const SPK = 's108';
person(990201, 'Abhishek Talwar', '98200 31313', { email: 'abhishek.t@example.com' });
r = await one1({ key: SPK, email: 'Abhishek.T@example.com', dry: true });
check('photos to one: a speaker’s number is found from their registration by the email on their row', r.status === 200 && r.json?.name === 'Abhishek Talwar' && r.json.number === '+91 98200 31313' && r.json.source === 'their registration' && !r.json.last && r.json.count > 0, r.text.slice(0, 300));
r = await one1({ key: SPK, email: 'abhishek.t@example.com' });
check('photos to one: with none of their photos in the store yet, it says so instead of sending without a picture', r.status === 409 && /photo store/.test(r.json?.error || ''), r.json?.error);
const spBest = JSON.parse(read('src/data/speaker-photos.json')).people.find(x => x.key === SPK).best[0];
db.run("INSERT OR IGNORE INTO event_photos (event_id, pid, drive_id, title, day) VALUES (1, 'SPK108abcdef', ?, 'S.JPG', '2026-11-20')", [spBest]);
sb = sends().length;
r = await one1({ key: SPK, email: 'abhishek.t@example.com', number: '+91 98200 47474' });
const p2 = sends()[sb]?.body;
g = p2 ? await get('/w/' + codeOf(p2), { 'User-Agent': 'Mozilla/5.0 (iPhone)' }) : null;
check('photos to one: a speaker, to a number typed on the screen: their photos page behind the button', r.status === 200 && p2?.to === '919820047474' && /Abhishek/.test(bodyOf(p2)[0]) && /\/photos\/s108\?k=[0-9a-f]+/.test(g?.headers.get('location') || ''), (g?.headers.get('location') || '') + ' ' + r.text.slice(0, 200));
db.run("INSERT INTO wa_contacts (wa_number, opted_out_at, opted_out_by) VALUES ('919820031313', datetime('now'), 'reply')");
r = await one1({ key: SPK, email: 'abhishek.t@example.com', dry: true });
check('photos to one: a number that said STOP is refused', r.status === 409 && /stop/i.test(r.json?.error || ''), r.json?.error);
r = await as('GET', '/api/admin/whatsapp/photo-status');
check('photos to one: the rows on the screens learn who was sent their photos on WhatsApp', r.status === 200 && r.json?.approved === true && r.json.people[keys[0]]?.status === 'sent' && r.json.people[SPK]?.status === 'sent', JSON.stringify(r.json?.people?.[keys[0]]));
check('photos to one: both routes need an admin', (await hit('POST', '/api/admin/whatsapp/photos-one', { key: keys[0], dry: true })).status === 401 && (await hit('GET', '/api/admin/whatsapp/photo-status')).status === 401, '');

// ---------- AImailPilot sends through our number (24 Nov 2026) ----------
const AMPS = 'amp-shared-secret-0123456789abcdef';
env.ATTENDEE_EXPORT_SECRET = AMPS;
const amp = (method, path, body, secret = AMPS) => hit(method, path, body, secret ? { Authorization: 'Bearer ' + secret } : {});
r = await amp('GET', '/api/external/whatsapp/status', undefined, 'amp-shared-secret-0123456789abcdeX');
check('AImailPilot: a wrong key is refused', r.status === 401 && (await amp('GET', '/api/external/whatsapp/status', undefined, '')).status === 401, r.status);
r = await amp('GET', '/api/external/whatsapp/status');
check('AImailPilot: off until the organiser switches it on, and it says where', r.status === 403 && r.json?.off === true && /Setup/.test(r.json.error || ''), r.text.slice(0, 200));
r = await as('POST', '/api/admin/whatsapp/aimailpilot', { on: true });
check('AImailPilot: the switch, on the Setup screen', r.status === 200 && r.json?.aimailpilot?.on === true && r.json.aimailpilot.linked === true, JSON.stringify(r.json?.aimailpilot));
r = await amp('GET', '/api/external/whatsapp/status');
const ampT = r.json?.templates || [];
const MK = ampT.find(x => x.name === custom);
check('AImailPilot: it sees only approved messages the team wrote, each with its blanks, its picture and whether it needs a yes', r.status === 200 && r.json.connected === true && ampT.length >= 1 && ampT.every(x => !/^bhai_(event|auto)_/.test(x.name))
  && MK?.needs_consent === true && MK.blanks.join() === 'name' && MK.header.type === 'image' && MK.header.url.startsWith(SITE + '/api/uploads/') && MK.buttons[0]?.text === 'See Delhi 2027' && !r.text.includes(TOKEN), JSON.stringify(MK));
const ppl = [
  { ref: 'c1', number: '98200 70001', name: 'Rina Shah', consent: true, consent_source: 'Said yes on a call', consent_at: '2026-11-20 10:00:00' },
  { ref: 'c2', number: '98200 70002', name: 'No Yes' },
  { ref: 'c3', number: '12345', name: 'Short', consent: true },
  { ref: 'c4', number: '', name: 'Nothing', consent: true },
  { ref: 'c5', number: '+91 98200 70001', name: 'Same Number', consent: true },
  { ref: 'c6', number: '98200 44444', name: 'Said Stop', consent: true },
  { ref: 'c7', number: '447700900123', name: 'London Lead', consent: true }];
r = await amp('POST', '/api/external/whatsapp/send', { template: MK?.name, title: 'Delhi early bird', by: 'Anita', dry: true, people: ppl });
check('AImailPilot: the check counts who gets it and says why each other one is left out (a promotional message needs their yes)', r.status === 200 && r.json.count === 2
  && ['no_consent', 'bad_number', 'no_number', 'twice', 'stopped'].every(w => r.json.skipped.some(s => s.why === w)) && r.json.sample.map(s => s.ref).join() === 'c1,c7' && r.json.sample[0].text.startsWith('Hello Rina,'), JSON.stringify(r.json));
sb = sends().length;
r = await amp('POST', '/api/external/whatsapp/send', { template: MK?.name, title: 'Delhi early bird', by: 'Anita', expect: 7, people: ppl });
check('AImailPilot: a send whose count changed is refused, as on the screen', r.status === 409 && r.json?.changed === true && r.json.count === 2 && sends().length === sb, r.text.slice(0, 200));
r = await amp('POST', '/api/external/whatsapp/send', { template: 'bhai_event_photos_v1', by: 'Anita', dry: true, people: ppl });
check('AImailPilot: a built-in message (photos, pass) cannot be used', r.status === 400, r.status);
r = await amp('POST', '/api/external/whatsapp/send', { template: MK?.name, title: 'Delhi early bird', by: 'Anita', expect: 2, people: ppl });
const ampB = r.json?.batch, ampRows = msgs('batch_id = ?', [ampB]);
check('AImailPilot: the send joins our queue, named for AImailPilot, each row carrying its contact', r.status === 200 && ampRows.length === 2 && ampRows.every(x => x.status === 'queued' && x.created_by === 'AImailPilot: Anita' && /^amp:c[17]$/.test(x.person))
  && rows('SELECT title, audience FROM wa_batches WHERE id = ?', [ampB])[0]?.title === 'AImailPilot: Delhi early bird', JSON.stringify(ampRows.map(x => [x.person, x.status, x.created_by])));
t = await tick();
const ampSent = sends().slice(sb).map(x => x.body).filter(x => x.template?.name === MK?.name);
check('AImailPilot: the minute clock sends them like any send: our picture, their name, our tracked button', ampSent.map(x => x.to).sort().join() === '447700900123,919820070001'
  && ampSent.every(x => /\/api\/uploads\//.test(x.template.components[0].parameters[0].image.link)) && ampSent.some(x => bodyOf(x)[0] === 'Rina'), JSON.stringify(ampSent.map(x => [x.to, bodyOf(x)])));
const ampW = rows('SELECT wamid FROM wa_messages WHERE batch_id = ? AND person = ?', [ampB, 'amp:c1'])[0]?.wamid;
await hooked(envelope({ statuses: [{ id: ampW, status: 'read', timestamp: now(), recipient_id: '919820070001' }] }));
r = await amp('GET', '/api/external/whatsapp/batches/' + ampB);
check('AImailPilot: it reads its send back: counts, and each contact’s state', r.status === 200 && r.json.title === 'Delhi early bird' && r.json.created_by === 'Anita' && r.json.counts.read === 1 && r.json.people.find(p => p.ref === 'c1')?.status === 'read' && !!r.json.people.find(p => p.ref === 'c1').read_at, JSON.stringify(r.json).slice(0, 300));
check('AImailPilot: how and when a person said yes is kept with their message', JSON.parse(msgs("person = 'amp:c1' AND batch_id = ?", [ampB])[0].payload).consent?.source === 'Said yes on a call'
  && !JSON.parse(msgs("person = 'amp:c7' AND batch_id = ?", [ampB])[0].payload).consent, msgs("person = 'amp:c1'")[0]?.payload);
const ampAll = (await amp('GET', '/api/external/whatsapp/batches/' + ampB)).json;
const lastSeen = ampAll.people.map(p => p.updated_at).sort().pop();
r = await amp('GET', '/api/external/whatsapp/batches/' + ampB + '?since=' + encodeURIComponent(lastSeen));
check('AImailPilot: each person carries when they last moved and whether they said STOP; since= returns only what moved', ampAll.people.every(p => p.updated_at && p.stopped === false)
  && r.status === 200 && r.json.people.length === 0 && r.json.since === lastSeen, JSON.stringify(r.json?.people));
r = await amp('GET', '/api/external/whatsapp/batches');
check('AImailPilot: its list of sends has only its own', r.status === 200 && r.json.rows.length === 1 && r.json.rows[0].id === ampB, JSON.stringify(r.json?.rows?.map(x => x.id)));
check('AImailPilot: it cannot see or stop a send made here', (await amp('GET', '/api/external/whatsapp/batches/' + batch1)).status === 404 && (await amp('POST', '/api/external/whatsapp/batches/' + batch1 + '/pause')).status === 404, '');
sb = sends().length;
r = await amp('POST', '/api/external/whatsapp/send', { template: MK?.name, by: 'Kiran', people: [{ ref: 'c9', number: '98200 70009', name: 'Single Lead', consent: true }] });
check('AImailPilot: one person goes at once', r.status === 200 && r.json.sent === 1 && sends().slice(sb).some(x => x.body.to === '919820070009') && msgs("person = 'amp:c9'")[0]?.created_by === 'AImailPilot: Kiran', r.text.slice(0, 200));
await hooked(envelope({ contacts: [{ profile: { name: 'Rina' }, wa_id: '919820070001' }], messages: [{ from: '919820070001', id: 'wamid.AMP1', timestamp: now(), type: 'text', text: { body: 'Yes, tell me about Delhi passes' } }] }));
r = await amp('GET', '/api/external/whatsapp/thread?number=' + encodeURIComponent('98200 70001'));
check('AImailPilot: the chat with a contact, with their reply, and whether a free reply is allowed', r.status === 200 && r.json.open === true && r.json.messages.some(m => !m.out && /Delhi passes/.test(m.text)) && r.json.messages.some(m => m.out), JSON.stringify(r.json).slice(0, 300));
sb = sends().length;
r = await amp('POST', '/api/external/whatsapp/reply', { number: '98200 70001', text: 'Passes open in January. I will send you the link.', by: 'Anita' });
check('AImailPilot: a reply inside the 24 hours goes, signed for AImailPilot', r.status === 200 && sends().slice(sb).some(x => x.body.to === '919820070001' && x.body.text?.body === 'Passes open in January. I will send you the link.'), r.text.slice(0, 200));
r = await amp('POST', '/api/external/whatsapp/reply', { number: '447700900123', text: 'Hello', by: 'Anita' });
check('AImailPilot: no free reply to someone who has not written in 24 hours', r.status === 409 && r.json?.closed === true, r.text.slice(0, 200));
r = await amp('POST', '/api/external/whatsapp/reply', { number: '98200 70001', text: 'x'.repeat(2001), by: 'Anita' });
check('AImailPilot: a reply over 2,000 characters is refused, never cut', r.status === 400 && r.json?.field === 'text', r.text.slice(0, 160));
// The same Send pressed again after no answer came back (24 Nov 2026 review): never twice.
const rppl = [{ ref: 'r1', number: '0091 98200 72001', name: 'Zero Zero', consent: true }, { ref: 'r2', number: '98200 72002', name: 'Two', consent: true }, { ref: 'r3', number: '98200 72003', name: 'Three', consent: true }];
r = await amp('POST', '/api/external/whatsapp/send', { template: MK?.name, title: 'Once only', by: 'Anita', expect: 3, people: rppl, request_id: 'req-once-0001' });
const rb = r.json?.batch;
check('AImailPilot: 0091 before a mobile is read as India', r.status === 200 && r.json.count === 3 && msgs('batch_id = ?', [rb]).some(x => x.wa_number === '919820072001'), r.text.slice(0, 200));
const rowsBefore = msgs('batch_id = ?', [rb]).length;
r = await amp('POST', '/api/external/whatsapp/send', { template: MK?.name, title: 'Once only', by: 'Anita', expect: 3, people: rppl, request_id: 'req-once-0001' });
check('AImailPilot: the same request_id again returns the same send and sends nobody twice', r.status === 200 && r.json.again === true && r.json.batch === rb && msgs('batch_id = ?', [rb]).length === rowsBefore
  && rows("SELECT COUNT(*) AS n FROM wa_batches WHERE audience = 'aimailpilot:req-once-0001'")[0].n === 1, r.text.slice(0, 200));
db.run("DELETE FROM wa_messages WHERE batch_id = ? AND person = 'amp:r3'", [rb]);
r = await amp('POST', '/api/external/whatsapp/send', { template: MK?.name, title: 'Once only', by: 'Anita', expect: 3, people: rppl, request_id: 'req-once-0001' });
check('AImailPilot: a send cut off half-way is completed by pressing Send again', r.json?.again === true && r.json.added === 1 && msgs('batch_id = ?', [rb]).length === 3 && msgs("batch_id = ? AND person = 'amp:r3'", [rb]).length === 1, r.text.slice(0, 200));
sb = sends().length;
const one1p = { template: MK?.name, by: 'Kiran', people: [{ ref: 'r9', number: '98200 72009', name: 'One Only', consent: true }], request_id: 'req-single-01' };
await amp('POST', '/api/external/whatsapp/send', one1p);
r = await amp('POST', '/api/external/whatsapp/send', one1p);
check('AImailPilot: one person with the same request_id again gets one message', r.status === 200 && r.json.again === true && sends().slice(sb).filter(x => x.body.to === '919820072009').length === 1, r.text.slice(0, 200));
r = await amp('GET', '/api/external/whatsapp/batches/' + rb);
const th = (await amp('GET', '/api/external/whatsapp/thread?number=' + encodeURIComponent('98200 70001'))).json;
check('AImailPilot: every time comes with its zone (UTC, ending in Z)', /Z$/.test(r.json?.created_at || '') && r.json.people.every(p => /Z$/.test(p.updated_at)) && th.messages.every(m => /T.*Z$/.test(m.at)), (r.json?.created_at || '') + ' ' + (th.messages?.[0]?.at || ''));
r = await amp('GET', '/api/external/whatsapp/batches');
check('AImailPilot: a send made with a request_id is in its list', r.json?.rows?.some(x => x.id === rb), '');
// ---------- "Send me updates on WhatsApp" on the Delhi forms (24 Nov 2026) ----------
const yesRows = () => rows("SELECT entity_id, detail FROM admin_audit WHERE action = 'whatsapp.yes'");
r = await hit('POST', '/api/inquiries', { inquiry_type: 'sponsorship', name: 'Tick Yes', email: 'tick.yes@example.com', phone: '98200 81001', subject: 'Delhi 2027', message: 'Hello', whatsapp_yes: true });
await hit('POST', '/api/inquiries', { inquiry_type: 'sponsorship', name: 'No Tick', email: 'no.tick@example.com', phone: '98200 81002', subject: 'Delhi 2027', message: 'Hello' });
await hit('POST', '/api/inquiries', { inquiry_type: 'general', name: 'Tick Yes', email: 'tick.yes@example.com', phone: '+91 98200 81001', subject: 'Again', message: 'Again', whatsapp_yes: true });
check('the tick: a ticked enquiry keeps their yes once per number, with where and their name; an unticked one keeps nothing', (r.status === 200 || r.status === 201)
  && yesRows().filter(x => x.entity_id === '919820081001').length === 1 && JSON.parse(yesRows().find(x => x.entity_id === '919820081001').detail).source === 'enquiry:sponsorship'
  && JSON.parse(yesRows().find(x => x.entity_id === '919820081001').detail).name === 'Tick Yes' && !yesRows().some(x => x.entity_id === '919820081002'), JSON.stringify(yesRows()));
r = await hit('POST', '/api/delhi/register', { name: 'Delhi Yes', email: 'delhi.yes@example.com', mobile: '98200 81003', company: 'Acme', job_title: 'CTO', city: 'Pune', whatsapp_yes: true });
check('the tick on the Delhi registration keeps their yes', yesRows().some(x => x.entity_id === '919820081003' && JSON.parse(x.detail).source === 'delhi-register'), r.status + ' ' + r.text.slice(0, 160));
r = await hit('POST', '/api/inquiries', { inquiry_type: 'sponsorship', name: 'Bad Yes', email: 'bad.yes@example.com', phone: '12345', subject: 'x', message: 'x', whatsapp_yes: 'yes' });
check('only a real tick counts (true), and an incomplete number keeps nothing', !yesRows().some(x => /12345$/.test(x.entity_id)), JSON.stringify(yesRows().map(x => x.entity_id)));
r = await as('POST', '/api/admin/whatsapp/audience', { kind: 'custom', template: custom, audience: 'said_yes' });
check('Admin: "Everyone who ticked" reaches the people who said yes, with their name', r.status === 200 && r.json.count >= 2 && /Tick|Delhi/.test(r.json.preview?.text || ''), r.text.slice(0, 300));
check('Admin: the screen counts who said yes', ((await as('GET', '/api/admin/whatsapp')).json?.said_yes || 0) >= 2, '');
r = await amp('POST', '/api/external/whatsapp/send', { template: MK?.name, by: 'Anita', dry: true, people: [{ ref: 'y1', number: '98200 81001', name: 'Tick Yes' }, { ref: 'y2', number: '98200 81002', name: 'No Tick' }] });
check('AImailPilot: a yes given on our form counts as their yes; no yes, no promotional message', r.status === 200 && r.json.count === 1 && r.json.sample[0].ref === 'y1' && r.json.skipped.some(s => s.ref === 'y2' && s.why === 'no_consent'), JSON.stringify(r.json));

// ---------- what is new for AImailPilot: who wrote to us, who ticked yes (24 Dec 2026) ----------
await hooked(envelope({ contacts: [{ profile: { name: 'Stranger' }, wa_id: '919820099001' }], messages: [{ from: '919820099001', id: 'wamid.UPD1', timestamp: now(), type: 'text', text: { body: 'What does a booth cost?' } }] }));
await hooked(envelope({ contacts: [{ profile: { name: 'London Lead' }, wa_id: '447700900123' }], messages: [{ from: '447700900123', id: 'wamid.UPD2', timestamp: now(), type: 'text', text: { body: 'STOP' } }] }));
const updRowsBefore = rows('SELECT COUNT(*) AS n FROM wa_messages')[0].n, updAuditBefore = rows('SELECT COUNT(*) AS n FROM admin_audit')[0].n;
sb = sends().length;
r = await amp('GET', '/api/external/whatsapp/updates');
const upd = r.json?.replies || [];
check('AImailPilot updates: every message people sent us, oldest first, with the full number, the time in UTC and the AImailPilot contact we last messaged there',
  r.status === 200 && upd.length >= 3 && upd.every((x, i) => i === 0 || x.id > upd[i - 1].id) && upd.every(x => /^\d{11,15}$/.test(x.number) && /T.*Z$/.test(x.at))
  && upd.some(x => x.number === '919820070001' && x.ref === 'c1' && /Delhi passes/.test(x.text)) && upd.some(x => x.number === '919820099001' && x.ref === '' && x.name === 'Stranger' && x.stop === false && x.stopped === false)
  && r.json.next_after === upd[upd.length - 1].id && r.json.more === false && !r.text.includes(TOKEN) && !r.text.includes(AMPS), JSON.stringify(upd).slice(0, 400));
check('AImailPilot updates: a STOP is marked, and so is everyone who has stopped', upd.some(x => x.number === '447700900123' && x.ref === 'c7' && x.stop === true && x.stopped === true), JSON.stringify(upd.filter(x => x.number === '447700900123')));
check('AImailPilot updates: the yes ticks, with where and the name', (r.json.yes || []).some(y => y.number === '919820081001' && y.source === 'enquiry:sponsorship' && y.name === 'Tick Yes' && /Z$/.test(y.at))
  && r.json.yes.some(y => y.number === '919820081003') && !r.json.yes.some(y => y.number === '919820081002') && r.json.yes_more === false, JSON.stringify(r.json?.yes));
check('AImailPilot updates: reading changes nothing and sends nothing', rows('SELECT COUNT(*) AS n FROM wa_messages')[0].n === updRowsBefore && rows('SELECT COUNT(*) AS n FROM admin_audit')[0].n === updAuditBefore && sends().length === sb, '');
const updNext = r.json.next_after, updYesNext = r.json.next_yes_after;
r = await amp('GET', '/api/external/whatsapp/updates?after=' + updNext + '&yes_after=' + updYesNext);
check('AImailPilot updates: asked again with the last ids it saw, nothing comes twice', r.status === 200 && r.json.replies.length === 0 && r.json.yes.length === 0 && r.json.next_after === updNext && r.json.next_yes_after === updYesNext, JSON.stringify(r.json));
r = await amp('GET', '/api/external/whatsapp/updates?limit=1');
check('AImailPilot updates: a page at a time, and it says when there is more', r.json?.replies?.length === 1 && r.json.replies[0].id === upd[0].id && r.json.more === true && r.json.next_after === upd[0].id && r.json.yes.length === 1 && r.json.yes_more === true, JSON.stringify(r.json).slice(0, 300));
db.run("INSERT INTO wa_messages (event_id, direction, kind, wa_number, name, payload, status, wamid, test, created_at, updated_at) VALUES (1, 'in', 'in', '919820099777', 'Test Row', '{\"type\":\"text\",\"text\":\"a test\"}', 'received', 'wamid.UPDTEST', 1, datetime('now'), datetime('now'))");
r = await amp('GET', '/api/external/whatsapp/updates?after=' + updNext);
check('AImailPilot updates: a test message is never listed', r.status === 200 && !r.json.replies.some(x => x.number === '919820099777'), JSON.stringify(r.json?.replies));
check('AImailPilot updates: a wrong key is refused', (await amp('GET', '/api/external/whatsapp/updates', undefined, 'amp-shared-secret-0123456789abcdeX')).status === 401, '');

// ---------- the people behind the yes ticks (27 Dec 2026) ----------
await hit('POST', '/api/inquiries', { inquiry_type: 'speaking', name: 'Stage Yes', email: 'Stage.Yes@example.com', phone: '+91 98200-81011', organization: 'Stage Labs', subject: 'Delhi', message: 'x', metadata: { designation: 'CEO', city: 'Pune' }, whatsapp_yes: true });
await hit('POST', '/api/inquiries', { inquiry_type: 'speaking', name: 'Someone Else', email: 'someone.else@example.com', phone: '98200 81011', organization: 'Other Co', subject: 'Delhi', message: 'x' });
db.run("INSERT INTO attendees (event_id, name, email, mobile, company, job_title, city, unsubscribed_at) VALUES (1, 'Quiet Yes', 'quiet.yes@example.com', '9820081012', 'Quiet Co', 'CTO', 'Delhi', datetime('now'))");
for (const [n, nm, src] of [['919820081012', 'Quiet Yes', 'delhi-pay:VIP Pass'], ['919820081013', 'Nobody Known', 'delhi-pay:VIP Pass'], ['447700900123', 'London Lead', 'enquiry:speaking']])
  db.run("INSERT INTO admin_audit (actor, actor_kind, action, entity, entity_id, detail) VALUES ('visitor', 'public', 'whatsapp.yes', 'whatsapp', ?, ?)", [n, JSON.stringify({ source: src, name: nm })]);
const ypAudit = rows('SELECT COUNT(*) AS n FROM admin_audit')[0].n, ypSends = sends().length;
r = await amp('GET', '/api/external/whatsapp/yes-people');
const yp = r.json?.people || [], ypOf = n => yp.find(x => x.number === n) || {};
check('AImailPilot yes people: the person as they wrote themselves on our form, by number and name together', r.status === 200 && ypOf('919820081011').email === 'stage.yes@example.com' && ypOf('919820081011').company === 'Stage Labs'
  && ypOf('919820081011').job_title === 'CEO' && ypOf('919820081011').city === 'Pune' && ypOf('919820081011').source === 'enquiry:speaking' && ypOf('919820081011').opted_out === false && !r.text.includes('someone.else'), JSON.stringify(ypOf('919820081011')));
check('AImailPilot yes people: a Delhi registration comes with its company and designation', ypOf('919820081003').email === 'delhi.yes@example.com' && ypOf('919820081003').company === 'Acme' && ypOf('919820081003').job_title === 'CTO' && ypOf('919820081003').city === 'Pune', JSON.stringify(ypOf('919820081003')));
check('AImailPilot yes people: an email opt-out and a WhatsApp STOP are marked', ypOf('919820081012').email === 'quiet.yes@example.com' && ypOf('919820081012').opted_out === true && ypOf('447700900123').stopped === true && ypOf('919820081012').stopped === false, JSON.stringify([ypOf('919820081012'), ypOf('447700900123')]));
check('AImailPilot yes people: a number we cannot tie to a person has no email, nothing is guessed', ypOf('919820081013').name === 'Nobody Known' && ypOf('919820081013').email === '', JSON.stringify(ypOf('919820081013')));
check('AImailPilot yes people: reading changes nothing and sends nothing', rows('SELECT COUNT(*) AS n FROM admin_audit')[0].n === ypAudit && sends().length === ypSends && !r.text.includes(TOKEN) && !r.text.includes(AMPS), '');
r = await amp('GET', '/api/external/whatsapp/yes-people?limit=1');
check('AImailPilot yes people: a page at a time, and it says when there is more', r.json?.people?.length === 1 && r.json.more === true && r.json.next_after === yp[0].id, r.text.slice(0, 200));
r = await amp('GET', '/api/external/whatsapp/yes-people?after=' + yp[yp.length - 1].id);
check('AImailPilot yes people: asked again with the last id, nothing comes twice', r.status === 200 && r.json.people.length === 0 && r.json.more === false && r.json.next_after === yp[yp.length - 1].id, r.text.slice(0, 200));
check('AImailPilot yes people: a wrong key is refused', (await amp('GET', '/api/external/whatsapp/yes-people', undefined, 'amp-shared-secret-0123456789abcdeX')).status === 401, '');

// ---------- messages made in AImailPilot (1 Jan 2027) ----------
{
  const ext = (method, path, body, k = AMPS) => W2(new Request(SITE + '/api/external/whatsapp/' + path, { method, headers: { ...(k ? { Authorization: 'Bearer ' + k } : {}), 'X-By': encodeURIComponent('Anita Rao'), 'Content-Type': 'application/json', ...(body?.head || {}) }, body: body === undefined ? undefined : body.bytes || JSON.stringify(body) }));
  const W2 = async (req) => { const x = await W.fetchRaw(req); return { status: x.status, json: await x.json().catch(() => null) }; };
  const PIC = new Uint8Array(200); PIC.set([0xff, 0xd8, 0xff, 0xe0]);
  const file = (bytes, type, name) => ({ bytes, head: { 'Content-Type': type, 'X-File-Name': encodeURIComponent(name) } });
  const own = () => rows('SELECT COUNT(*) AS n FROM wa_templates')[0].n, was = own(), went = sends().length;
  const T1 = { title: 'Delhi stage talk', body: 'talk on the stage of Bharat AI Innovation in Delhi on 28 and 29 July 2027.', category: 'MARKETING' };
  let x = await Promise.all([ext('GET', 'templates', undefined, 'no'), ext('POST', 'templates', T1, 'no'), ext('DELETE', 'templates/' + custom, undefined, 'no'), ext('POST', `templates/${custom}/submit`, {}, 'no'), ext('POST', 'media', file(PIC, 'image/jpeg', 'a.jpg'), 'no')]);
  check('messages from AImailPilot: a wrong key can do none of it', x.every(y => y.status === 401) && own() === was, JSON.stringify(x.map(y => y.status)));
  check('messages from AImailPilot: the link says it can', (await amp('GET', '/api/external/whatsapp/status')).json?.can?.make === true, '');
  x = await ext('POST', 'media', file(PIC, 'video/mp4', 'a.mp4'));
  check('messages from AImailPilot: a file that is not what it says is refused', x.status === 400, JSON.stringify(x.json));
  x = await ext('POST', 'media', file(PIC, 'image/jpeg', 'Stage.jpg'));
  const pic = x.json?.url;
  check('messages from AImailPilot: a picture is stored here', x.status === 200 && /^\/api\/uploads\/whatsapp\/[a-f0-9]{20}\.jpg$/.test(pic || '') && x.json.filename === 'Stage.jpg', JSON.stringify(x.json));
  x = await ext('POST', 'templates', { ...T1, body: 'short' });
  check('messages from AImailPilot: the same form rules, with the box named', x.status === 400 && x.json?.field === 'body', JSON.stringify(x.json));
  x = await ext('POST', 'templates', { ...T1, header: { type: 'image', url: pic }, buttons: [{ type: 'url', text: 'Watch the video', url: 'https://youtu.be/abcdefghijk' }, { type: 'reply', text: 'Tell me more' }] });
  const nm = x.json?.name, row = () => rows('SELECT * FROM wa_templates WHERE name = ?', [nm])[0];
  check('messages from AImailPilot: a draft with a picture and a video link, under the name of the person', x.status === 200 && row()?.status === 'draft' && row().created_by === 'AImailPilot: Anita Rao' && !(await amp('GET', '/api/external/whatsapp/status')).json.templates.some(t => t.name === nm), JSON.stringify(x.json).slice(0, 300));
  x = await ext('POST', `templates/${nm}/submit`, {});
  const madeAt = calls.filter(c => c.path === `${WABA}/message_templates` && c.method === 'POST').pop()?.body;
  check('messages from AImailPilot: sent to Meta with the picture and both buttons', x.status === 200 && row().status === 'PENDING' && madeAt?.name === nm && !!comp(madeAt, 'HEADER')?.example?.header_handle?.[0] && comp(madeAt, 'BUTTONS')?.buttons.length === 2, JSON.stringify(x.json).slice(0, 200) + JSON.stringify(madeAt).slice(0, 300));
  x = await ext('POST', `templates/${nm}/submit`, {});
  check('messages from AImailPilot: pressed twice, it is with Meta once', x.status === 409, JSON.stringify(x.json));
  x = await ext('DELETE', 'templates/' + nm);
  check('messages from AImailPilot: deleted again, a built-in one never', x.status === 200 && !row() && own() === was && (await ext('DELETE', 'templates/bhai_event_pass_v1')).status === 409, JSON.stringify(x.json).slice(0, 200));
  check('messages from AImailPilot: nothing was sent to anybody', sends().length === went, '');
}

await as('POST', '/api/admin/whatsapp/aimailpilot', { on: false });
check('AImailPilot: switched off, it can do nothing', (await amp('GET', '/api/external/whatsapp/status')).status === 403 && (await amp('POST', '/api/external/whatsapp/send', { template: MK?.name, people: ppl, dry: true })).status === 403
  && (await amp('GET', '/api/external/whatsapp/updates')).status === 403 && (await amp('GET', '/api/external/whatsapp/yes-people')).status === 403
  && (await amp('GET', '/api/external/whatsapp/templates')).status === 403 && (await amp('POST', '/api/external/whatsapp/templates', { title: 'Any name', body: 'A whole sentence of words.' })).status === 403, '');

// ---------- did they look at their photos, and save any, after the WhatsApp? (24 Nov 2026) ----------
db.run("INSERT INTO admin_audit (actor, actor_kind, action, entity, entity_id, detail) VALUES ('visitor', 'public', 'photos.visited', 'photo_album', ?, ?)", [keys[0], JSON.stringify({ n: 2, last: '2099-01-01 10:00:00' })]);
db.run("INSERT INTO admin_audit (actor, actor_kind, action, entity, entity_id, detail) VALUES ('visitor', 'public', 'photos.visited', 'photo_album', ?, ?)", [keys[1], JSON.stringify({ n: 1, last: '2026-01-01 10:00:00' })]);
db.run("INSERT INTO photo_downloads (person, photo_id, first_at, last_at, times) VALUES (?, 1, '2099-01-01 10:01:00', '2099-01-01 10:01:00', 1), (?, 2, '2099-01-01 10:02:00', '2099-01-01 10:02:00', 3)", [keys[0], keys[0]]);
r = await as('GET', '/api/admin/whatsapp/messages?batch=' + batch1);
const ashaRow = (r.json?.rows || []).find(x => x.name === 'Dr. Asha Mehta'), raviRow = (r.json?.rows || []).find(x => x.name === 'Ravi Kumar');
check('the Sent list says who looked at their photos and saved how many after the WhatsApp (a look from before it does not count)', ashaRow?.looked_after === true && ashaRow.saved === 2 && ashaRow.saved_after === true
  && raviRow?.looked_after === false && !('person' in (ashaRow || {})), JSON.stringify([ashaRow && { l: ashaRow.looked_after, s: ashaRow.saved, sa: ashaRow.saved_after }, raviRow && { l: raviRow.looked_after }]));
// Who they are (24 Nov 2026): designation, company and pass beside each name, a pass given
// free says free, and beside it Speaker (on the speakers table), Exhibitor team, Workshop
// and "PR of <speaker>" (a copy of that speaker's album was emailed to them).
db.exec(read('migrations/0049_workshop_seats.sql'));
db.run("UPDATE attendees SET job_title = 'Chief Data Officer', company = 'Tata Steel', badge_type = 'Premium Delegate Pass', payment_status = 'waived' WHERE id = ?", [idOf(keys[0])]);
db.run("INSERT INTO speakers (event_id, slug, name, role, organisation, email) VALUES (1, 'ravi-kumar-wa', 'Ravi Kumar', 'Director', 'NIC', ?)", ['P' + idOf(keys[1]) + '@Example.com ']);
db.run("INSERT INTO workshops (event_id, slug, title) VALUES (1, 'wa-ws', 'Build with AI')");
db.run("INSERT INTO workshop_seats (event_id, attendee_id, workshop_id) VALUES (1, ?, (SELECT id FROM workshops WHERE slug = 'wa-ws'))", [idOf(keys[0])]);
db.run("INSERT INTO exhibitor_team (event_id, exhibitor_id, first_name, email, designation, company) VALUES (1, 7, 'Ravi', ?, 'Solutions Lead', 'Acme AI')", ['p' + idOf(keys[1]) + '@example.com']);
db.run("INSERT INTO admin_audit (actor, actor_kind, action, entity, entity_id, detail) VALUES ('t', 'admin', 'speaker.photos_copy', 'photo_album', 's999', ?)", [JSON.stringify({ name: 'Tarun Chugh', to: 'Akanksha.Tiwari@bajajlife.com', count: 9 })]);
// Their photos by email: Asha's went and was opened; Akanksha (a guest's album) has had neither.
db.run("INSERT INTO admin_audit (actor, actor_kind, action, entity, entity_id, detail, created_at) VALUES ('t', 'admin', 'attendee.photos', 'photo_album', ?, '{}', '2026-11-23 10:00:00')", [keys[0]]);
db.run("INSERT INTO admin_audit (actor, actor_kind, action, entity, entity_id, detail) VALUES ('visitor', 'public', 'photos.opened', 'photo_album', ?, '{}')", [keys[0]]);
db.run("INSERT INTO wa_messages (direction, kind, wa_number, person, name, template, status, error) VALUES ('out', 'photos', '919555500016', 'g16', 'Akanksha Tiwari', 'x', 'failed', 'held back')");
// Faces: Ravi marked his one stored photo "Not me", so his circle is the picture he chose.
const raviPhoto = [...(ATT.albums[keys[1]].best || []), ...(ATT.albums[keys[1]].photos || [])][0];
db.run("INSERT INTO admin_audit (actor, actor_kind, action, entity, entity_id, detail) VALUES (?, 'attendee', 'photos.not_me', 'photo_album', ?, ?)", [keys[1], keys[1], JSON.stringify({ photo: raviPhoto })]);
db.run("UPDATE attendees SET avatar_url = '/api/mp/uploads/77' WHERE id = ?", [idOf(keys[1])]);
r = await as('GET', '/api/admin/whatsapp/messages?batch=' + batch1);
const ashaWho = (r.json?.rows || []).find(x => x.name === 'Dr. Asha Mehta'), raviWho = (r.json?.rows || []).find(x => x.name === 'Ravi Kumar');
check('the Sent list shows designation, company and pass (a free one says free), with Speaker, Representative and Workshop participant beside it',
  ashaWho?.title === 'Chief Data Officer' && ashaWho.company === 'Tata Steel' && ashaWho.pass === 'Premium Delegate Pass · free' && JSON.stringify(ashaWho.tags) === '["Workshop participant"]'
  && raviWho?.pass === 'Visitor Pass · free' && JSON.stringify(raviWho.tags) === '["Speaker","Representative"]' && raviWho.title === 'Solutions Lead' && raviWho.company === 'Acme AI' && !('email' in raviWho),
  JSON.stringify([ashaWho && { t: ashaWho.title, c: ashaWho.company, p: ashaWho.pass, g: ashaWho.tags }, raviWho && { p: raviWho.pass, g: raviWho.tags, t: raviWho.title }]));
const ashaReached = msgs("kind = 'photos' AND test = 0 AND person = ? AND status IN ('delivered', 'read')", [keys[0]]).length > 0;
check('under a photos message: the photos email (when, opened), and whether any photos WhatsApp reached them', ashaWho?.mail?.sent === '2026-11-23 10:00:00' && ashaWho.mail.opened === true && ashaWho.mail.pr === false
  && ashaWho.wa_reached === ashaReached && raviWho?.mail?.sent === '' && raviWho.mail.opened === false && typeof raviWho.wa_reached === 'boolean', JSON.stringify([ashaWho?.mail, ashaWho?.wa_reached, raviWho?.mail]));
r = await as('GET', '/api/admin/whatsapp/messages?q=Akanksha');
const akWho = (r.json?.rows || []).find(x => x.name === 'Akanksha Tiwari');
check('a guest album shows the guest’s own title and role, "PR of" the speaker whose album was copied to them, and no email, no look, no WhatsApp',
  akWho?.pass === 'Guest' && akWho.title === 'Marketing, Bajaj Life Insurance' && JSON.stringify(akWho.tags) === '["PR of Tarun Chugh"]'
  && akWho.mail?.sent === '' && akWho.looked === 0 && akWho.saved === 0 && akWho.wa_reached === false, JSON.stringify(akWho && { p: akWho.pass, t: akWho.title, g: akWho.tags, m: akWho.mail, l: akWho.looked, s: akWho.saved, w: akWho.wa_reached }));
check('a face in a circle: their own photo at the small size, signed for their album and centred on their face; a "Not me" photo never; else the picture they chose; else none',
  (ashaWho?.face?.src || '').includes('/photo/W00abcdefghi/s.jpg?u=') && ashaWho.face.src.includes('u=' + keys[0]) && /[?&]k=[0-9a-f]+/.test(ashaWho.face.src) && typeof ashaWho.face.x === 'number'
  && raviWho?.face?.src === '/api/mp/uploads/77' && akWho?.face === null && !('photo' in (ashaWho || {})), JSON.stringify([ashaWho?.face, raviWho?.face, akWho?.face]));
// A copy that went to the wrong person (24 Nov 2026: a shared government domain): once the
// team removes them from that album, they are no longer "PR of" that speaker.
db.run("INSERT INTO admin_audit (actor, actor_kind, action, entity, entity_id, detail) VALUES ('t', 'admin', 'photos.rep', 'photo_album', 's999', ?)", [JSON.stringify({ email: 'akanksha.tiwari@bajajlife.com', removed: true })]);
const akGone = ((await as('GET', '/api/admin/whatsapp/messages?q=Akanksha')).json?.rows || []).find(x => x.name === 'Akanksha Tiwari');
check('a copy taken off again (photos.rep removed, same album and address) no longer makes them "PR of" that speaker', Array.isArray(akGone?.tags) && akGone.tags.length === 0, JSON.stringify(akGone?.tags));
db.run("DELETE FROM admin_audit WHERE action = 'photos.rep' AND entity_id = 's999'");
// ---- who looks after them, under the main name (routes/photo-reps.ts, 24 Nov 2026) ----
check('before anyone is named, a row has no one under it', Array.isArray(akWho?.reps) && akWho.reps.length === 0, JSON.stringify(akWho?.reps));
check('saving who looks after an album needs an admin', (await hit('POST', '/api/admin/photo-reps', { key: 'g16', name: 'Ram Mali', mobile: '95555 00016' })).status === 401 && (await hit('GET', '/api/admin/photo-reps?key=g16')).status === 401, '');
r = await as('POST', '/api/admin/photo-reps', { key: 'g16', mobile: '95555 00016' });
const noName = r.status === 400 && /name/i.test(r.json?.error || '');
r = await as('POST', '/api/admin/photo-reps', { key: 'g16', name: 'Ram Mali' });
const noWay = r.status === 400 && /mobile number or their email/i.test(r.json?.error || '');
r = await as('POST', '/api/admin/photo-reps', { key: 'not a key', name: 'Ram Mali', mobile: '95555 00016' });
check('...and their name, a mobile or an email, and a real album', noName && noWay && r.status === 400, r.status + ' ' + r.text);
r = await as('POST', '/api/admin/photo-reps', { key: 'g16', name: 'Ram Mali', title: 'PR', mobile: '95555 00016' });
check('the team says who a number is: saved against the album', r.status === 200 && r.json?.reps.length === 1 && r.json.reps[0].name === 'Ram Mali' && r.json.reps[0].title === 'PR' && r.json.reps[0].mobile === '+91 95555 00016'
  && rows("SELECT detail FROM admin_audit WHERE action = 'photos.rep' AND entity_id = 'g16'").length === 1, r.text);
r = await as('GET', '/api/admin/whatsapp/messages?q=Akanksha');
const akRep = (r.json?.rows || []).find(x => x.name === 'Akanksha Tiwari');
check('the Sent list then shows them under the main name, as the person this message went to; the "PR of" tag stays', akRep?.reps.length === 1 && akRep.reps[0].name === 'Ram Mali' && akRep.reps[0].title === 'PR'
  && akRep.reps[0].mobile === '+91 95555 00016' && akRep.reps[0].here === true && JSON.stringify(akRep.tags) === '["PR of Tarun Chugh"]', JSON.stringify(akRep?.reps));
r = await as('GET', '/api/admin/photo-reps?key=s999');
check('a copy of a speaker’s photos email names its address as their PR', r.status === 200 && r.json?.reps.length === 1 && r.json.reps[0].email === 'akanksha.tiwari@bajajlife.com' && r.json.reps[0].by.includes('email copy'), r.text);
// A company's photos on WhatsApp: whoever they went to is at that company, known from their registration.
db.run("INSERT INTO attendees (event_id, name, email, mobile, job_title, company) VALUES (1, 'Tina Team', 'tina@acme-co.test', '+91 98333 00001', 'PR Manager', 'Acme Co')");
db.run("INSERT INTO wa_messages (direction, kind, wa_number, person, name, template, status) VALUES ('out', 'photos', '919833300001', 'x7', 'Acme Co', 'x', 'sent')");
r = await as('GET', '/api/admin/whatsapp/messages?q=Acme Co');
const coRow = (r.json?.rows || []).find(x => x.name === 'Acme Co');
check('a company’s photos sent to a typed number: the row says who that is, with designation, email and mobile from their registration', coRow?.pass === 'Exhibitor' && coRow.reps.length === 1
  && coRow.reps[0].name === 'Tina Team' && coRow.reps[0].title === 'PR Manager' && coRow.reps[0].email === 'tina@acme-co.test' && coRow.reps[0].mobile === '+91 98333 00001' && coRow.reps[0].here === true, JSON.stringify(coRow?.reps));
r = await as('POST', '/api/admin/photo-reps', { key: 'g16', mobile: '95555 00016', remove: true });
check('taking someone off again', r.status === 200 && r.json?.reps.length === 0, r.text);
db.run("DELETE FROM wa_messages WHERE person IN ('g16', 'x7')");
db.run("DELETE FROM admin_audit WHERE action = 'photos.not_me' AND entity_id = ?", [keys[1]]);
const b1 = (await as('GET', '/api/admin/whatsapp')).json?.batches?.find(b => b.id === batch1);
check('the photos send counts how many looked and saved since', b1?.looked_after === 1 && b1.saved_after === 1, JSON.stringify(b1 && { l: b1.looked_after, s: b1.saved_after }));

// ---------- the numbers at the top open the Sent list with just those people (24 Nov 2026) ----------
const top = (await as('GET', '/api/admin/whatsapp')).json?.totals || {};
const listOf = async (st) => (await as('GET', '/api/admin/whatsapp/messages?status=' + st)).json?.rows || [];
const gone = await listOf('gone'), reached = await listOf('reached'), waitingL = await listOf('waiting');
check('the "Sent" number opens everyone sent (delivered and read included), never a test', gone.length === Math.min(200, (top.sent || 0) + (top.delivered || 0) + (top.read || 0))
  && gone.every(x => ['sent', 'delivered', 'read'].includes(x.status) && !x.test), gone.length + ' vs ' + JSON.stringify(top));
check('the "Delivered" and "Waiting" numbers open their own people', reached.every(x => x.status === 'delivered' || x.status === 'read') && reached.length === Math.min(200, (top.delivered || 0) + (top.read || 0))
  && waitingL.every(x => x.status === 'queued' || x.status === 'sending'), reached.length + ' / ' + waitingL.length);

// ---------- the lists, and nothing leaking ----------
r = await as('GET', '/api/admin/whatsapp/messages?status=failed');
const ov = (await as('GET', '/api/admin/whatsapp')).json;
check('the Sent list filters by state, and the overview counts every send with its numbers', r.json?.rows.length >= 6 && r.json.rows.every(x => x.status === 'failed' && /^\+91 /.test(x.number))
  && ov.batches.length === 10 && ov.batches.find(b => b.id === batch1).counts.read === 1 && ov.batches.find(b => b.id === batch1).taps === 1 && ov.batches.find(b => b.id === batch1).replied === 3 /* Ravi, Sunita, and Asha asking about Delhi */ && ov.totals.taps >= 2, JSON.stringify(ov.batches.find(b => b.id === batch1)));
check('no answer from any admin route ever carried the access key or the app secret', answers.length > 60 && answers.every(a => !a.includes(TOKEN) && !a.includes(SECRET)), answers.length);
// ---------- registering our number (Meta answers 133010 until it is) ----------
const registers = () => calls.filter(c => c.path === `${PHONE}/register`);
r = await as('POST', '/api/admin/whatsapp/register', { pin: '12345' });
check('register: a PIN that is not 6 digits is caught before Meta is asked', r.status === 400 && r.json?.field === 'pin' && registers().length === 0, r.json?.error);
r = await as('POST', '/api/admin/whatsapp/register', { pin: '999999' });
check('register: Meta’s "too many tries" comes back in plain words', r.status === 502 && /10 in 3 days/.test(r.json?.error || ''), r.json?.error);
r = await as('POST', '/api/admin/whatsapp/register', { pin: '482 913' });
const reg = registers().pop();
check('register: Meta gets the number and the PIN, the screen learns the number can send', r.status === 200 && r.json?.number_status === 'CONNECTED' && r.json?.checked?.number_status === 'CONNECTED'
  && reg.method === 'POST' && reg.body.messaging_product === 'whatsapp' && reg.body.pin === '482913' && reg.headers.Authorization === 'Bearer ' + TOKEN, JSON.stringify(r.json?.checked));
r = await as('POST', '/api/admin/whatsapp/register', { pin: '482913' });
check('register: a number already registered is not registered again (Meta allows 10 tries in 3 days)', r.status === 200 && r.json?.already === true && registers().length === 2, registers().length);
check('register: the PIN is kept nowhere, not in an answer, a setting or the audit log', !answers.some(t => t.includes('482913') || t.includes('482 913'))
  && !rows("SELECT value FROM app_settings WHERE key LIKE 'whatsapp%'").some(x => String(x.value).includes('482913'))
  && !rows("SELECT detail FROM admin_audit WHERE action LIKE 'whatsapp.%'").some(x => String(x.detail).includes('482913')), '');
failWith = { code: 133010, message: 'Account not registered', times: 1 };
r = await as('POST', '/api/admin/whatsapp/test', { kind: 'pass', event: 1, to: '98200 12345' });
failWith = null;
check('a send Meta refuses as "not registered" tells the team where to fix it', r.status === 502 && /Register it once in Setup/.test(r.json?.error || ''), r.json?.error);

// ---------- delivery reports: only our own app counts ----------
await as('POST', '/api/admin/whatsapp/config', { app_id: APP });
let subPosts = calls.filter(c => c.path === `${WABA}/subscribed_apps` && c.method === 'POST').length;
subsData = [{ whatsapp_business_api_data: { id: '999000999000', name: 'A vendor' } }];
r = await as('POST', '/api/admin/whatsapp/check', {});
check('another app on the account does not count: ours is subscribed too', r.json?.check?.webhook === 'subscribed' && calls.filter(c => c.path === `${WABA}/subscribed_apps` && c.method === 'POST').length === subPosts + 1, r.json?.check?.webhook);
subsData = [{ whatsapp_business_api_data: { id: APP, name: 'Ours' } }];
subPosts = calls.filter(c => c.path === `${WABA}/subscribed_apps` && c.method === 'POST').length;
r = await as('POST', '/api/admin/whatsapp/check', {});
check('ours already there: not subscribed twice', r.json?.check?.webhook === 'subscribed' && calls.filter(c => c.path === `${WABA}/subscribed_apps` && c.method === 'POST').length === subPosts, '');

// ---------- Meta takes a message, then refuses it later (8 Dec 2026: "if it does not send due to low credit, show the error and the reasons") ----------
// Meta answers "taken" at once; whether it arrived, or why not, comes seconds later by the webhook.
const one = (id) => msgs('id = ?', [id])[0] || {};
const state = async (id) => (await as('GET', '/api/admin/whatsapp/message/' + id)).json || {};
r = await as('POST', '/api/admin/whatsapp/test', { kind: 'pass', event: 1, to: '98200 12345' });
const tOk = r.json?.id;
let st = await state(tOk);
check('a test answers with its message, and the screen can follow it: taken, not yet on the phone', r.status === 200 && tOk > 0 && st.message?.status === 'sent' && st.message?.number === r.json.to, JSON.stringify(st));
await hooked(envelope({ statuses: [{ id: one(tOk).wamid, status: 'delivered', timestamp: now(), recipient_id: '919820012345' }] }));
st = await state(tOk);
check('then WhatsApp says it reached the phone, and the screen shows it with the time', st.message?.status === 'delivered' && !!st.message?.delivered_at, JSON.stringify(st));
check('a test that reached the phone clears an earlier red note about the account', st.trouble === null, JSON.stringify(st.trouble));
check('asking after a message that is not there is a plain 404', (await as('GET', '/api/admin/whatsapp/message/99999999')).status === 404 && (await as('GET', '/api/admin/whatsapp/message/abc')).status === 404, '');
check('a message\'s state is the team\'s only', (await hit('GET', '/api/admin/whatsapp/message/' + tOk)).status === 401, '');

r = await as('POST', '/api/admin/whatsapp/test', { kind: 'pass', event: 1, to: '98200 12345' });
const tBad = r.json?.id;
await hooked(envelope({ statuses: [{ id: one(tBad).wamid, status: 'failed', timestamp: now(), recipient_id: '919820012345',
  errors: [{ code: 131042, title: 'Business eligibility payment issue', message: 'Business eligibility payment issue', error_data: { details: 'Credit line is over the limit' } }] }] }));
st = await state(tBad);
check('a test Meta took but could not charge for: the screen says not delivered, why, and where to fix it', r.status === 200 && st.message?.status === 'failed' && st.message?.code === 131042
  && /credit limit/.test(st.message?.error || '') && /Payment settings/.test(st.message?.error || ''), JSON.stringify(st.message));
let ovL = (await as('GET', '/api/admin/whatsapp')).json || {};
check('the desk says it in red at the top: the reason, the code, that it was seen on a test', ovL.trouble?.code === 131042 && ovL.trouble?.test === true && /credit limit/.test(ovL.trouble?.words || ''), JSON.stringify(ovL.trouble));
check('the desk lists the last tests with their state, the newest first', ovL.tests?.[0]?.id === tBad && ovL.tests[0].status === 'failed' && ovL.tests[0].code === 131042 && ovL.tests.some(x => x.id === tOk && x.status === 'delivered'), JSON.stringify(ovL.tests?.slice(0, 2)));

// A send that had goneRow out, refused later for the account: nobody is lost, every send stops.
r = await as('POST', '/api/admin/whatsapp/send', { kind: 'custom', template: custom, audience: 'list', list: 'P1, 9133300001\nP2, 9133300002\nP3, 9133300003', expect: 3 });
const bLate = r.json?.batch;
t = await tick();
db.run("INSERT INTO wa_batches (event_id, kind, template, title, audience, status, total, created_by) VALUES (1, 'custom', ?, 'Another running', 'list', 'running', 0, 'test')", [custom]);
const bOther = rows('SELECT MAX(id) AS id FROM wa_batches')[0].id;
const lateRows = msgs('batch_id = ?', [bLate]);
check('(the send went out, and finished)', lateRows.length === 3 && lateRows.every(x => x.status === 'sent' && x.wamid) && rows('SELECT status FROM wa_batches WHERE id = ?', [bLate])[0].status === 'done', JSON.stringify(lateRows.map(x => x.status)));
const lostWamid = lateRows[0].wamid;
const payFail = envelope({ statuses: [{ id: lostWamid, status: 'failed', timestamp: now(), recipient_id: lateRows[0].wa_number,
  errors: [{ code: 131042, title: 'Business eligibility payment issue', message: 'Business eligibility payment issue' }] }] });
await hooked(payFail);
let lr = one(lateRows[0].id), lb = rows('SELECT status, note FROM wa_batches WHERE id = ?', [bLate])[0];
check('refused later for payment: that person goes back in the queue with the reason, never marked lost', lr.status === 'queued' && lr.wamid === null && lr.error_code === 131042 && /credit limit/.test(lr.error), JSON.stringify(lr));
check('the finished send opens again, stopped, with the reason, so Resume can reach them', lb.status === 'paused' && /credit limit/.test(lb.note || ''), JSON.stringify(lb));
check('an account fault stops every running send, not just this one', rows('SELECT status, note FROM wa_batches WHERE id = ?', [bOther])[0].status === 'paused' && /credit limit/.test(rows('SELECT note FROM wa_batches WHERE id = ?', [bOther])[0].note), JSON.stringify(rows('SELECT status, note FROM wa_batches WHERE id = ?', [bOther])));
check('the two that did arrive are left as they are', one(lateRows[1].id).status === 'sent' && one(lateRows[2].id).status === 'sent', '');
await hooked(payFail);
check('Meta saying it again changes nothing', one(lateRows[0].id).status === 'queued' && msgs("batch_id = ? AND status = 'queued'", [bLate]).length === 1, '');
ovL = (await as('GET', '/api/admin/whatsapp')).json || {};
check('the red note stays while nothing has arrived since', ovL.trouble?.code === 131042 && ovL.trouble?.test === false, JSON.stringify(ovL.trouble));
const sbLate = sends().length;
r = await as('POST', `/api/admin/whatsapp/batches/${bLate}/resume`, {});
t = await tick();
lr = one(lateRows[0].id);
check('fixed, then Resume: that one person goes again, the reason is cleared, the send finishes', r.status === 200 && sends().slice(sbLate).length === 1 && lr.status === 'sent' && !!lr.wamid && lr.wamid !== lostWamid && lr.error === null && lr.error_code === null
  && rows('SELECT status FROM wa_batches WHERE id = ?', [bLate])[0].status === 'done', JSON.stringify(lr));
await hooked(envelope({ statuses: [{ id: lr.wamid, status: 'delivered', timestamp: now(), recipient_id: lr.wa_number }] }));
check('and once a message sent after it arrives, the red note goes away by itself', (await as('GET', '/api/admin/whatsapp')).json?.trouble === null, '');
await as('POST', `/api/admin/whatsapp/batches/${bOther}/cancel`, {});

// A send the team cancelled stays cancelled: its person is marked not delivered, not queued again.
r = await as('POST', '/api/admin/whatsapp/send', { kind: 'custom', template: custom, audience: 'list', list: 'Q1, 9133300011', expect: 1 });
const bGone = r.json?.batch;
t = await tick();
db.run("UPDATE wa_batches SET status = 'cancelled' WHERE id = ?", [bGone]);
const goneRow = msgs('batch_id = ?', [bGone])[0];
await hooked(envelope({ statuses: [{ id: goneRow.wamid, status: 'failed', timestamp: now(), recipient_id: goneRow.wa_number, errors: [{ code: 131042, title: 'Business eligibility payment issue' }] }] }));
check('a cancelled send is never opened again: its person is marked not delivered, with the reason', one(goneRow.id).status === 'failed' && one(goneRow.id).error_code === 131042 && rows('SELECT status FROM wa_batches WHERE id = ?', [bGone])[0].status === 'cancelled', JSON.stringify(one(goneRow.id)));
// One person refused later for themselves (not on WhatsApp): only that message, no send stops.
r = await as('POST', '/api/admin/whatsapp/send', { kind: 'custom', template: custom, audience: 'list', list: 'R1, 9133300021\nR2, 9133300022', expect: 2 });
const bPerson = r.json?.batch;
t = await tick();
const rp = msgs('batch_id = ?', [bPerson]);
await hooked(envelope({ statuses: [{ id: rp[0].wamid, status: 'failed', timestamp: now(), recipient_id: rp[0].wa_number, errors: [{ code: 131026, title: 'Message undeliverable' }] }] }));
check('refused later for one person (not on WhatsApp): only that one is marked, the send is not stopped', one(rp[0].id).status === 'failed' && one(rp[0].id).error_code === 131026
  && rows('SELECT status FROM wa_batches WHERE id = ?', [bPerson])[0].status === 'done', JSON.stringify(rows('SELECT status, note FROM wa_batches WHERE id = ?', [bPerson])));

// ---------- the inbox for a team (24 Dec 2026, migration 0079) ----------
{
  const D = 'whatsapp-desk';
  const from = '919777700001', msgIn = (id, extra = {}, who = from) => envelope({ contacts: [{ wa_id: who, profile: { name: 'Meera Iyer' } }], messages: [{ id, from: who, timestamp: now(), type: 'text', text: { body: 'Hello' }, ...extra }] });
  await hooked(msgIn('wamid.DESK0'));
  r = await as('GET', '/api/admin/whatsapp');
  check(D + ': before migration 0079 the screen works and names the step', r.status === 200 && r.json?.desk?.ready === false && /0079_whatsapp_inbox\.sql/.test(r.json.desk.command), JSON.stringify(r.json?.desk));
  r = await as('POST', `/api/admin/whatsapp/chat/${from}`, { closed: true });
  check(D + ': before the migration nothing is saved, in plain words', r.status === 409 && /0079/.test(r.json?.error || ''), r.text.slice(0, 160));
  db.exec(read('migrations/0079_whatsapp_inbox.sql'));
  db.exec(read('migrations/0079_whatsapp_inbox.sql'));

  // who looks after it, labels, done
  r = await as('POST', `/api/admin/whatsapp/chat/${from}`, { assigned_to: 'Someone Else' });
  check(D + ': a chat goes only to someone on the team', r.status === 400, r.text);
  try { db.run("INSERT INTO staff (name, username, password_hash) VALUES ('Puja Shah', 'puja-desk', 'x')"); } catch { db.exec(read('migrations/0019_staff_accounts.sql')); db.run("INSERT INTO staff (name, username, password_hash) VALUES ('Puja Shah', 'puja-desk', 'x')"); }
  r = await as('POST', `/api/admin/whatsapp/chat/${from}`, { assigned_to: 'Puja Shah', labels: ['Booth', 'booth', ' Hot  lead ', ''], closed: true });
  check(D + ': given to Puja, labelled once each, marked done', r.json?.assigned_to === 'Puja Shah' && r.json?.closed === true && JSON.stringify(r.json?.labels) === '["Booth","Hot lead"]', r.text);
  r = await as('POST', '/api/admin/whatsapp/chat/919000099999', { closed: true });
  check(D + ': a number that never wrote has no chat', r.status === 404, r.status);
  let ib = (await as('GET', '/api/admin/whatsapp/inbox')).json.rows.find(x => x.number === from);
  check(D + ': the list carries it', ib?.assigned_to === 'Puja Shah' && ib.closed === true && ib.labels.length === 2, JSON.stringify(ib));
  await hooked(msgIn('wamid.DESK1'));
  ib = (await as('GET', '/api/admin/whatsapp/inbox')).json.rows.find(x => x.number === from);
  check(D + ': a new message opens a finished chat again, still with Puja', ib?.closed === false && ib.assigned_to === 'Puja Shah', JSON.stringify(ib));

  // notes never leave the building
  const sentBefore = sends().length;
  r = await as('POST', `/api/admin/whatsapp/chat/${from}/notes`, { text: 'Wants a corner booth' });
  check(D + ': a note is kept with who wrote it, and nothing is sent', r.json?.notes?.[0]?.text === 'Wants a corner booth' && sends().length === sentBefore, r.text);
  r = await as('POST', `/api/admin/whatsapp/chat/919876543210/notes`, { remove: r.json.notes[0].id });
  check(D + ': a note can only be deleted from its own chat', rows('SELECT COUNT(*) AS n FROM wa_notes')[0].n === 1, '');
  check(D + ': the outside feed never carries notes', !JSON.stringify(rows("SELECT payload FROM wa_messages")).includes('corner booth'), '');

  // a file they send
  const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1, 2, 3, 4]);
  const fetchBefore = globalThis.fetch;
  let fileCalls = 0, metaUrl = 'https://lookaside.fbsbx.com/whatsapp_business/attachments/?mid=1', failFile = false;
  globalThis.fetch = async (url, init = {}) => {
    const u = String(url && url.url ? url.url : url);
    if (/graph\.facebook\.com\/v[\d.]+\/MEDIA\d+$/.test(u)) return new Response(JSON.stringify({ url: metaUrl, mime_type: 'image/png', file_size: 8 }), { status: 200 });
    if (u.startsWith('https://lookaside.fbsbx.com/') || u.startsWith('https://evil.example/')) { fileCalls++; return failFile ? new Response('no', { status: 500 }) : new Response(PNG, { status: 200 }); }
    return fetchBefore(url, init);
  };
  const store = new Map(), oldUploads = env.UPLOADS;
  env.UPLOADS = { put: async (k, v, o) => { store.set(k, { v, o }); }, get: async (k) => { const x = store.get(k); return x ? { body: x.v, arrayBuffer: async () => x.v, httpMetadata: x.o?.httpMetadata, writeHttpMetadata: (h) => h.set('content-type', x.o?.httpMetadata?.contentType || ''), httpEtag: '"e"' } : null; }, delete: async (k) => { store.delete(k); } };
  await hooked(msgIn('wamid.FILE1', { type: 'image', text: undefined, image: { id: 'MEDIA1', mime_type: 'image/png', caption: 'Payment done' } }));
  await tick();
  const f1 = rows("SELECT f.*, m.payload FROM wa_media f JOIN wa_messages m ON m.id = f.message_id WHERE m.wamid = 'wamid.FILE1'")[0];
  check(D + ': a photo they send is fetched once and kept, with its caption', f1?.state === 'saved' && fileCalls === 1 && JSON.parse(f1.payload).text === 'Payment done', JSON.stringify(f1));
  const fr = await get('/api/admin/whatsapp/file/' + f1.message_id, { Authorization: 'Bearer ' + ADMIN });
  check(D + ': the team opens it', fr.status === 200 && fr.headers.get('content-type') === 'image/png' && fr.headers.get('x-content-type-options') === 'nosniff', fr.status);
  check(D + ': nobody else can: not without signing in, and not through the public uploads address', (await get('/api/admin/whatsapp/file/' + f1.message_id)).status === 401 && (await get('/api/uploads/' + f1.r2_key)).status === 404, '');
  check(D + ': the chat says there is a file, not where it is kept', (() => 1)() && !(await as('GET', '/api/admin/whatsapp/thread/' + from)).text.includes('whatsapp-in/'), '');
  metaUrl = 'https://evil.example/x'; fileCalls = 0;
  await hooked(msgIn('wamid.FILE2', { type: 'document', text: undefined, document: { id: 'MEDIA2', mime_type: 'text/html', filename: 'a.html' } }));
  check(D + ': our key is never sent to an address that is not Meta’s', fileCalls === 0 && rows("SELECT state FROM wa_media WHERE media_id = 'MEDIA2'")[0].state === 'waiting', fileCalls);
  metaUrl = 'https://lookaside.fbsbx.com/x'; failFile = true;
  for (let i = 0; i < 5; i++) { db.run("UPDATE wa_media SET updated_at = datetime('now', '-10 minutes') WHERE media_id = 'MEDIA2'"); await tick(); }
  check(D + ': a file that will not come is given up after four tries', rows("SELECT state, tries FROM wa_media WHERE media_id = 'MEDIA2'")[0].state === 'failed' && rows("SELECT tries FROM wa_media WHERE media_id = 'MEDIA2'")[0].tries === 4, JSON.stringify(rows("SELECT * FROM wa_media WHERE media_id = 'MEDIA2'")));
  failFile = false;
  await hooked(msgIn('wamid.FILE3', { type: 'document', text: undefined, document: { id: 'MEDIA3', mime_type: 'text/html', filename: 'a.html' } }));
  await tick();
  const f3 = rows("SELECT message_id FROM wa_media WHERE media_id = 'MEDIA3'")[0], hr = await get('/api/admin/whatsapp/file/' + f3.message_id, { Authorization: 'Bearer ' + ADMIN });
  check(D + ': a web page someone sends is a download, never opened as our page', hr.headers.get('content-type') === 'application/octet-stream' && /^attachment/.test(hr.headers.get('content-disposition') || ''), hr.headers.get('content-type'));
  env.UPLOADS = oldUploads; globalThis.fetch = fetchBefore;

  await hooked(msgIn('wamid.AD1', { referral: { source_id: '1201', source_type: 'ad', headline: 'Delhi 2027 booths', source_url: 'https://fb.me/abc' } }, '919777700002'));
  check(D + ': someone from an ad is marked with that ad', (await as('GET', '/api/admin/whatsapp/thread/919777700002')).json?.ad?.title === 'Delhi 2027 booths', '');

  // answers that go by themselves
  const autosTo = (n) => rows("SELECT payload FROM wa_messages WHERE wa_number = ? AND direction = 'out' AND payload LIKE '%\"desk\":%' ORDER BY id", [n]).map(x => JSON.parse(x.payload));
  r = await as('POST', '/api/admin/whatsapp/desk-replies', { replies: { welcome: { on: true, text: 'Welcome!' }, away: { on: false, text: '', from: 10, to: 19 }, rules: [{ words: 'brochure, catalogue', text: 'Here is the brochure.' }] } });
  check(D + ': the answers are saved', r.json?.desk?.replies?.welcome?.on === true && r.json.desk.replies.rules[0].words.length === 2, r.text.slice(0, 300));
  const N1 = '919777700011', N2 = '919777700012';
  await hooked(msgIn('wamid.W1', {}, N1));
  await hooked(msgIn('wamid.W2', {}, N1));
  check(D + ': a first message gets the welcome, the second does not', autosTo(N1).length === 1 && autosTo(N1)[0].desk === 'welcome', JSON.stringify(autosTo(N1)));
  await hooked(msgIn('wamid.W2', {}, N1));
  await hooked(msgIn('wamid.W3', { text: { body: 'Please send the BROCHURE?' } }, N1));
  check(D + ': a keyword gets its answer, and Meta repeating a message does not', autosTo(N1).length === 2 && autosTo(N1)[1].desk === 'keyword', JSON.stringify(autosTo(N1)));
  ib = (await as('GET', '/api/admin/whatsapp/inbox')).json.rows.find(x => x.number === N1);
  check(D + ': an automatic answer does not hide that they wait for a person', ib?.waiting === true, JSON.stringify(ib));
  await as('POST', '/api/admin/whatsapp/reply', { number: N1, text: 'Hello, this is Puja' });
  await hooked(msgIn('wamid.W4', { text: { body: 'brochure' } }, N1));
  check(D + ': once a person answers, the automatic ones stay quiet', autosTo(N1).length === 2, autosTo(N1).length);
  for (let i = 0; i < 6; i++) await hooked(msgIn('wamid.K' + i, { text: { body: 'brochure' } }, N2));
  check(D + ': at most four automatic answers a day to one person', autosTo(N2).length === 4, autosTo(N2).length);
  await hooked(msgIn('wamid.STOPX', { text: { body: 'STOP' } }, N2));
  check(D + ': STOP is still confirmed after automatic answers', rows("SELECT COUNT(*) AS n FROM wa_messages WHERE wa_number = ? AND payload LIKE '%Done. You will not get%'", [N2])[0].n === 1, '');
  await hooked(msgIn('wamid.AFTER', { text: { body: 'brochure' } }, N2));
  check(D + ': nothing automatic after STOP', autosTo(N2).length === 4, autosTo(N2).length);
  await as('POST', '/api/admin/whatsapp/desk-replies', { replies: {} });

  // the rules by themselves
  const { pickReply, cleanReplies, laterTime, answerTimes, ruleFor } = await import('../../src/routes/whatsapp-desk.ts').catch(() => ({}));
  if (pickReply) {
    const s = cleanReplies({ welcome: { on: true, text: 'W' }, away: { on: true, text: 'A', from: 10, to: 19 }, rules: [{ words: ['fee'], text: 'K' }] });
    const at = (iso) => Date.parse(iso), base = { text: 'hi', firstTime: true, weWroteFirst: false, personAnswering: false, awayLately: false, autosToday: 0 };
    check(D + ': keyword, then away, then welcome', pickReply(s, { ...base, text: 'the fee?', now: at('2026-12-24T20:00:00Z') }).kind === 'keyword' && pickReply(s, { ...base, now: at('2026-12-24T20:00:00Z') }).kind === 'away'
      && pickReply(s, { ...base, now: at('2026-12-24T08:00:00Z') }).kind === 'welcome' && pickReply(s, { ...base, now: at('2026-12-27T08:00:00Z') }).kind === 'away', '');
    check(D + ': a keyword is a whole word', ruleFor('send coffee', s.rules) === '' && ruleFor('Fee.', s.rules) === 'K', '');
    const n0 = at('2026-12-24T06:00:00Z');
    check(D + ': a time is read as India time, and must be ahead', laterTime('2026-12-25T10:30', 'custom', n0).at === '2026-12-25 05:00:00' && !!laterTime('2026-12-24T11:00', 'custom', n0).error && !!laterTime('2026-12-30T10:00', 'photos', n0).error && !!laterTime('2026-02-30T10:00', 'custom', n0).error, '');
    const at2 = answerTimes([{ wa_number: 'a', direction: 'in', created_by: '', at: 0 }, { wa_number: 'a', direction: 'out', created_by: 'automatic', at: 6e4 }, { wa_number: 'a', direction: 'in', created_by: '', at: 12e4 }, { wa_number: 'a', direction: 'out', created_by: 'Puja', at: 6e5 }, { wa_number: 'b', direction: 'in', created_by: '', at: 0 }]);
    check(D + ': a wait runs from their first message to a person’s reply', at2.waits.length === 1 && at2.waits[0].minutes === 10 && at2.waiting === 1, JSON.stringify(at2));
  }
  r = await as('GET', '/api/admin/whatsapp/desk-report');
  check(D + ': the report counts people, answers and ads', r.json?.people > 0 && r.json?.answered > 0 && r.json?.ads?.[0]?.name === 'Delhi 2027 booths', r.text.slice(0, 300));

  // a send set for later
  db.run("UPDATE wa_templates SET status = 'APPROVED' WHERE name = ?", [custom]);
  await as('POST', '/api/admin/whatsapp/settings', { sending: 'on', per_minute: 60, daily_limit: 100000, hours_from: 0, hours_to: 24 });
  const ist = (ms) => new Date(Date.now() + ms + 5.5 * 3600e3).toISOString().slice(0, 16);
  const spec = { kind: 'custom', template: custom, audience: 'list', list: 'L1, 9133300091\nL2, 9133300092', expect: 2 };
  r = await as('POST', '/api/admin/whatsapp/send', { ...spec, send_at: ist(-3600e3) });
  check(D + ': a time that has passed is refused', r.status === 400, r.text);
  r = await as('POST', '/api/admin/whatsapp/send', { ...spec, send_at: ist(2 * 3600e3) });
  const bl = r.json?.batch, b0 = sends().length;
  await tick();
  check(D + ': set for later: nothing goes before its time', r.status === 200 && sends().length === b0 && rows('SELECT status FROM wa_batches WHERE id = ?', [bl])[0].status === 'scheduled', r.text);
  check(D + ': the screen shows when it goes', !!(await as('GET', '/api/admin/whatsapp')).json.batches.find(x => x.id === bl)?.send_at, '');
  await hooked(msgIn('wamid.LSTOP', { text: { body: 'STOP' } }, '919133300092'));
  const b1 = sends().length;
  db.run("UPDATE wa_schedules SET send_at = datetime('now', '-1 minute') WHERE batch_id = ?", [bl]);
  await tick(); await tick();
  check(D + ': at its time it goes, once, and not to the one who wrote STOP meanwhile', sends().length === b1 + 1 && rows('SELECT status FROM wa_batches WHERE id = ?', [bl])[0].status === 'done', sends().length - b1);
  r = await as('POST', '/api/admin/whatsapp/send', { ...spec, list: 'M1, 9133300093\nM2, 9133300094', send_at: ist(3 * 3600e3) });
  const bc = r.json?.batch;
  await as('POST', `/api/admin/whatsapp/batches/${bc}/cancel`, {});
  db.run("UPDATE wa_schedules SET send_at = datetime('now', '-1 minute') WHERE batch_id = ?", [bc]);
  const b2 = sends().length; await tick();
  check(D + ': cancelled before its time, it never goes', sends().length === b2 && rows('SELECT status FROM wa_batches WHERE id = ?', [bc])[0].status === 'cancelled', '');

  // trying held-back people again
  const held = rows('SELECT id FROM wa_messages WHERE batch_id = ? AND status <> ?', [bl, 'skipped'])[0].id;
  const hold = () => db.run("UPDATE wa_messages SET status = 'failed', error_code = 131049, updated_at = datetime('now', '-2 days') WHERE id = ?", [held]);
  hold(); let b3 = sends().length; await tick();
  check(D + ': held back: nothing by itself while the switch is off', sends().length === b3, '');
  await as('POST', '/api/admin/whatsapp/desk-replies', { auto_retry: true });
  await tick(); hold(); await tick(); hold(); await tick();
  check(D + ': switched on: tried again twice, never a third time', sends().length === b3 + 2, sends().length - b3);
  await as('POST', '/api/admin/whatsapp/desk-replies', { auto_retry: false });
}

// ---------- the Delhi 2027 pass message (25 Dec 2026) ----------
{
  const P = 'Delhi pass';
  const delhiPage = new RegExp('^' + SITE + '/delhi-pass/(\\d+)\\.\\d+\\.[0-9a-f]{32}$');
  const aud = async (extra = {}) => (await as('POST', '/api/admin/whatsapp/audience', { kind: 'pass', event: 2, only_new: false, ...extra })).json;
  db.run('DELETE FROM attendees WHERE event_id = 2');
  r = await aud();
  check(P + ': with nobody to send to yet, the example already names Delhi, never Mumbai 2026', r.count === 0 && /Bharat AI Innovation Delhi 2027 \(28 and 29 July\) is ready/.test(r.preview.text) && !/2026/.test(r.preview.text), JSON.stringify(r.preview));
  person(990701, 'Dr. Vani Rao', '+91 98555 00001', { event_id: 2, badge_type: 'VIP Pass' });
  person(990702, 'Esha Exhibitor', '98555 00002', { event_id: 2, badge_type: 'Exhibitor', email: 'mobile-919855500002@noemail.invalid' });
  person(990703, 'Pavan Pending', '98555 00003', { event_id: 2, badge_type: 'Delegate Pass', payment_status: 'pending' });
  person(990704, 'Wali Waiting', '98555 00004', { event_id: 2, badge_type: 'Visitor Pass', payment_status: 'waived', entry_status: 'waitlisted' });
  person(990705, 'Dina Delegate', '98555 00005', { event_id: 2, badge_type: 'Delegate Pass', entry_status: 'waitlisted' });
  person(990706, 'Olaf Off', '98555 00006', { event_id: 2, badge_type: 'Delegate Pass', main_event: 0 });
  person(990707, 'Nita Nophone', '', { event_id: 2, badge_type: 'VIP Pass' });
  r = await aud();
  check(P + ': goes to Delhi’s own confirmed passes: not the unpaid one, not a free pass on the waiting list, not one switched off', r.count === 3 && r.sample.map(x => x.name).join() === 'Dr. Vani Rao,Esha Exhibitor,Dina Delegate' && r.skipped.some(x => x.why === 'no_mobile' && x.n === 1), JSON.stringify(r).slice(0, 500));
  check(P + ': the words name the pass, Delhi 2027 and its two days', r.preview.text === 'Hello Dr. Vani, your VIP Pass for Bharat AI Innovation Delhi 2027 (28 and 29 July) is ready. Tap the button to open it on your phone, and show the QR code at the entry desk.', r.preview.text);
  const desk = (await as('GET', '/api/admin/delhi/entry-passes')).json;
  check(P + ': WhatsApp and the Delhi email agree on who holds a pass', desk?.holders === 4 /* the same three, and the one with no mobile */, JSON.stringify(desk));

  r = await as('POST', '/api/admin/whatsapp/send', { kind: 'pass', event: 2, attendee_id: 990701 });
  const mine = msgs("kind = 'pass' AND attendee_id = 990701")[0] || {};
  const page = delhiPage.exec(mine.target_url || '');
  check(P + ': the button is that person’s own Delhi pass page, never Mumbai’s app', r.status === 200 && page?.[1] === '990701' && !/signin/.test(mine.payload) && mine.event_id === 2, mine.target_url);
  const code = sends().at(-1).body.template.components.find(x => x.type === 'button').parameters[0].text;
  g = await get('/w/' + code, { 'User-Agent': 'Mozilla/5.0 (iPhone)' });
  const opened = await get(String(g.headers.get('location')).replace(SITE, ''));
  const html = await opened.text();
  check(P + ': tapping it opens a pass with their name, pass and Delhi’s days', g.status === 302 && opened.status === 200 && /Your pass, Dr\. Vani</.test(html) && /VIP Pass/.test(html) && /28 and 29 July 2027/.test(html), opened.status + html.slice(0, 200));
  r = await as('POST', '/api/admin/whatsapp/send', { kind: 'pass', event: 2, attendee_id: 990702 });
  check(P + ': a badge that is not called a pass reads as one, and somebody with no email gets the same page', r.status === 200 && /your Exhibitor Pass for/.test(msgs("kind = 'pass' AND attendee_id = 990702")[0].payload) && delhiPage.test(msgs("kind = 'pass' AND attendee_id = 990702")[0].target_url), '');
  let sent0 = sends().length;
  const no = [];
  for (const id of [990703, 990704, 990706]) no.push((await as('POST', '/api/admin/whatsapp/send', { kind: 'pass', event: 2, attendee_id: id })).status);
  check(P + ': one that is not confirmed is refused, one by one too', no.join() === '409,409,409' && sends().length === sent0, no.join());
  r = await as('POST', '/api/admin/whatsapp/send', { kind: 'pass', attendee_id: 990705 });
  check(P + ': a pass sent by its holder alone goes for their own event', r.status === 200 && msgs("kind = 'pass' AND attendee_id = 990705")[0].event_id === 2 && delhiPage.test(msgs("kind = 'pass' AND attendee_id = 990705")[0].target_url), r.text);

  // a test is typed to any number: it must never carry a real pass
  const lastTest = () => msgs('test = 1').at(-1);
  r = await as('POST', '/api/admin/whatsapp/test', { kind: 'pass', event: 2, to: '98200 12345' });
  check(P + ': a test reads the same, and its button opens the Delhi page, never a real person’s pass', r.status === 200 && lastTest().target_url === SITE + '/delhi' && /Delhi 2027/.test(lastTest().payload), lastTest()?.target_url);
  r = await as('POST', '/api/admin/whatsapp/test', { kind: 'pass', event: 3, to: '98200 12345' });
  check(P + ': nor does a test of the summit’s pass message', r.status === 200 && lastTest().target_url === 'https://aiagentssummit.org/', lastTest()?.target_url);

  // the send to everyone
  person(990708, 'Gita Group', '98555 00008', { event_id: 2, badge_type: 'Delegate Pass' });
  r = await as('POST', '/api/admin/whatsapp/send', { kind: 'pass', event: 2, expect: 1 });
  const made = rows('SELECT * FROM wa_batches WHERE id = ?', [r.json?.batch])[0];
  check(P + ': the send to everyone takes only who has not had it, and is named for Delhi', r.status === 200 && r.json.count === 1 && made.title === 'Your pass is ready: Bharat AI Innovation Delhi 2027' && made.event_id === 2 && msgs('batch_id = ' + made.id).every(m => delhiPage.test(m.target_url)), r.text + JSON.stringify(made));

  // in a chat: someone who came to Mumbai and has a Delhi pass
  person(990709, 'Farah Former', '+91 98555 00009', { event_id: 1, badge_type: 'Delegate Pass' });
  person(990710, 'Farah Former', '98555 00009', { event_id: 2, badge_type: 'VIP Pass', email: 'farah.delhi@example.com' });
  person(990711, 'Other Person', '+1 98555 00009', { event_id: 2, badge_type: 'VIP Pass' });
  await hooked(inMsg('919855500009', 'Please send me my pass', 'wamid.DP1', 'Farah'));
  r = await as('GET', '/api/admin/whatsapp/thread/919855500009');
  check(P + ': a chat offers each confirmed pass on that number, the coming event first, and nobody else’s', r.json?.passes?.map(x => x.attendee_id).join() === '990710,990709' && r.json.passes[0].event === 'Bharat AI Innovation Delhi 2027' && r.json.passes[0].pass === 'VIP Pass', JSON.stringify(r.json?.passes));
  const evs = (await as('GET', '/api/admin/whatsapp')).json.events;
  check(P + ': the Send tab knows Mumbai is over and Delhi is not', evs.find(e => e.id === 1)?.over === true && evs.filter(e => e.id === 2).every(e => e.over === false), JSON.stringify(evs));
}

// ---------- Meta registers the number but its answer is lost (23 Nov: it took over 12 seconds) ----------
numberStatus = 'PENDING'; loseRegister = true;
r = await as('POST', '/api/admin/whatsapp/register', { pin: '135790' });
loseRegister = false;
check('register: no answer from Meta, but the number is ready: the screen says ready, not an error', r.status === 200 && r.json?.number_status === 'CONNECTED' && r.json?.checked?.number_status === 'CONNECTED', r.text.slice(0, 200));

// ---------- our name in people's chats (27 Dec 2026): registering again is what shows it ----------
{
  const P = 'our name', regs = () => registers().length;
  const name = async () => (await as('GET', '/api/admin/whatsapp')).json.our_name;
  const press = (body) => as('POST', '/api/admin/whatsapp/register', body);
  r = await as('POST', '/api/admin/whatsapp/check', {});
  check(P + ': approved at Meta but never registered again: the screen says so', r.json?.our_name?.state === 'apply' && /registered again/.test(r.json.our_name.words) && r.json.check.business === 'verified', JSON.stringify(r.json?.our_name));
  let n0 = regs();
  r = await press({ pin: '135790' });
  check(P + ': the old button still never registers a connected number', r.json?.already === true && regs() === n0 && (await name()).state === 'apply', '');
  r = await press({ pin: '1357', again: true });
  check(P + ': a PIN that is not 6 digits is caught before Meta is asked', r.status === 400 && regs() === n0, r.json?.error);
  nameNow = 'PENDING_REVIEW';
  r = await press({ pin: '135790', again: true });
  check(P + ': nothing is registered while Meta has not approved the name', r.status === 409 && regs() === n0, r.json?.error);
  nameNow = 'APPROVED'; onPhoneApp = true;
  r = await press({ pin: '135790', again: true });
  check(P + ': a number also used in the phone app is left alone', r.status === 409 && regs() === n0, r.json?.error);
  onPhoneApp = false;
  r = await press({ pin: '777777', again: true });
  check(P + ': a wrong PIN comes back in plain words, and the number still counts as ready', r.status === 502 && /not the PIN/.test(r.json?.error || '') && (await as('GET', '/api/admin/whatsapp')).json.checked.number_status === 'CONNECTED' && (await name()).state === 'apply', r.json?.error);
  loseRegister = true;
  r = await press({ pin: '135790', again: true });
  loseRegister = false;
  check(P + ': no answer from Meta is not taken for a yes', r.status === 502 && /did not answer/.test(r.json?.error || '') && (await name()).state === 'apply', r.json?.error);
  n0 = regs();
  r = await press({ pin: '135 790', again: true });
  check(P + ': the right PIN: registered once more, the name counts as sent', r.status === 200 && r.json?.again === true && regs() === n0 + 1 && r.json.our_name.state === 'applied' && r.json.our_name.name === 'Bharat AI Innovation' && r.json.our_name.at, JSON.stringify(r.json?.our_name));
  r = await as('POST', '/api/admin/whatsapp/check', {});
  check(P + ': a later check does not forget it', r.json?.our_name?.state === 'applied', JSON.stringify(r.json?.our_name));
  nameNext = { new_display_name: 'Bharat AI Innovation Delhi', new_name_status: 'PENDING_REVIEW' };
  r = await as('POST', '/api/admin/whatsapp/check', {});
  check(P + ': a new name under review is shown as waiting', r.json?.our_name?.state === 'waiting' && r.json.our_name.name === 'Bharat AI Innovation Delhi', JSON.stringify(r.json?.our_name));
  nameNext.new_name_status = 'APPROVED';
  r = await as('POST', '/api/admin/whatsapp/check', {});
  check(P + ': once approved it asks to be sent, with the 14 days', r.json?.our_name?.state === 'apply' && /14 days/.test(r.json.our_name.words), JSON.stringify(r.json?.our_name));
  r = await press({ pin: '246802', again: true, new_pin: true });
  check(P + ': nobody knows the PIN: the typed one becomes the PIN, then the new name goes out', r.status === 200 && realPin === '246802' && r.json.our_name.state === 'applied' && r.json.our_name.name === 'Bharat AI Innovation Delhi', JSON.stringify(r.json?.our_name));
  check(P + ': the PIN is kept nowhere', !answers.some(t => t.includes('246802') || t.includes('135790')) && !rows("SELECT value FROM app_settings WHERE key LIKE 'whatsapp%'").some(x => /246802|135790/.test(String(x.value)))
    && !rows("SELECT detail FROM admin_audit WHERE action = 'whatsapp.register'").some(x => /246802|135790|777777/.test(String(x.detail))), '');
  nameNext = null;
  const states = [];
  for (const [status, tier] of [['DECLINED', 'TIER_2K'], ['EXPIRED', 'TIER_2K'], ['', 'TIER_2K'], ['AVAILABLE_WITHOUT_REVIEW', 'TIER_250'], ['AVAILABLE_WITHOUT_REVIEW', 'TIER_2K'], ['APPROVED', 'TIER_2K']]) {
    nameNow = status; tierNow = tier;
    states.push((await as('POST', '/api/admin/whatsapp/check', {})).json?.our_name?.state);
  }
  nameNow = 'APPROVED'; tierNow = 'TIER_2K';
  // The last: approved, but it is another name than the one sent to phones.
  check(P + ': every other answer Meta can give has its own words', states.join() === 'refused,refused,unknown,limit,waiting,apply', states.join());
}

// ---------- moving from Meta's test number to our own ----------
const approvedBefore = rows("SELECT COUNT(*) AS n FROM wa_templates WHERE status = 'APPROVED'")[0].n;
r = await as('POST', '/api/admin/whatsapp/config', { phone_id: '200000000000001', waba_id: '300000000000001' });
const tplAfter = rows('SELECT status, meta_id, meta_category FROM wa_templates');
check('a new WhatsApp account starts with nothing approved (Meta approves per account), and the old number’s check is cleared', r.status === 200 && approvedBefore > 0
  && tplAfter.length > 0 && tplAfter.every(t => t.status === 'draft' && t.meta_id === null && t.meta_category === null) && r.json?.checked === null, JSON.stringify(tplAfter));
r = await as('POST', '/api/admin/whatsapp/config', { phone_id: '200000000000001' });
check('saving the same account again resets nothing', r.status === 200 && rows('SELECT status FROM wa_templates').every(t => t.status === 'draft'), '');

check('the audit log names what was done, never a value',rows("SELECT detail FROM admin_audit WHERE action LIKE 'whatsapp.%'").length >= 8 && rows("SELECT detail FROM admin_audit WHERE action LIKE 'whatsapp.%'").every(x => !String(x.detail).includes(TOKEN) && !String(x.detail).includes(SECRET)), '');
done();
