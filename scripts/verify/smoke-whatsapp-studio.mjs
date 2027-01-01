// Built-worker checks for the new Campaigns + Templates screens (1 Jan 2027), on real SQLite.
// THE SAME FILE in the Bharat AI app and the AGBA app. Meta and the outside websites are played
// here: nothing leaves this machine. Covers: a picture, video or PDF from a pasted link (what is
// taken, what is refused, no way into our own network), and the shared list of sends: AImailPilot
// sees and steers every send of the number with ?all=1, and only its own without it.
// Run after `npm run build`:  node scripts/verify/smoke-whatsapp-studio.mjs
import { readdirSync } from 'node:fs';
import { talksWorld, checker } from './talks-world.mjs';

const { check, done } = checker();
const W = await talksWorld({ seedTalks: false });
const { db, rows, hit, as, read, env } = W;
const PHONE = '106540352242922', WABA = '102290129340398';
const of = (n, head) => { const b = new Uint8Array(n); b.set(head); return b; };
const JPG = of(300, [0xff, 0xd8, 0xff, 0xe0]), PNG = of(300, [0x89, 0x50, 0x4e, 0x47]), PDF = of(300, [0x25, 0x50, 0x44, 0x46]), MP4 = of(300, [0, 0, 0, 0x18, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d]), WEBP = of(300, [0x52, 0x49, 0x46, 0x46, 1, 1, 1, 1, 0x57, 0x45, 0x42, 0x50]);
const sends = [], asked = [];
const go = (to) => new Response(null, { status: 302, headers: { Location: to } });
const WEB = {
  'https://files.example.com/a.jpg': () => new Response(JPG, { headers: { 'Content-Type': 'text/html' } }),
  'https://files.example.com/Price%20list.pdf': () => new Response(PDF),
  'https://files.example.com/clip': () => new Response(MP4),
  'https://files.example.com/p.webp': () => new Response(WEBP),
  'https://files.example.com/page': () => new Response('<!doctype html><title>x</title>', { headers: { 'Content-Type': 'image/jpeg' } }),
  'https://files.example.com/big': () => new Response(of(17 * 1024 * 1024, [0xff, 0xd8, 0xff])),
  'https://files.example.com/bigpic': () => new Response(of(6 * 1024 * 1024, [0xff, 0xd8, 0xff])),
  'https://files.example.com/once': () => go('/a.jpg'),
  'https://files.example.com/inside': () => go('https://169.254.169.254/latest/meta-data'),
  'https://files.example.com/plain': () => go('http://files.example.com/a.jpg'),
  'https://files.example.com/round': () => go('https://files.example.com/round'),
  'https://drive.google.com/uc?export=download&id=1AbCdEfGhIjKlMn': () => new Response(PNG),
  'https://www.dropbox.com/s/abc/pic.png?raw=1': () => new Response(PNG),
  'https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg': () => new Response(JPG),
};
const worldFetch = globalThis.fetch;
globalThis.fetch = async (url, init = {}) => {
  const u = String(url && url.url ? url.url : url), json = (b) => new Response(JSON.stringify(b), { headers: { 'Content-Type': 'application/json' } });
  if (u.startsWith('https://graph.facebook.com/')) {
    if (u.includes(`/${PHONE}/messages`)) { sends.push(JSON.parse(init.body)); return json({ messages: [{ id: 'wamid.S' + sends.length }] }); }
    return json({ data: [] });
  }
  if (/example\.com|drive\.google|dropbox|ytimg|169\.254/.test(u)) { asked.push(u); return WEB[u] ? WEB[u]() : new Response('no', { status: 404 }); }
  return worldFetch(url, init);
};
for (const f of readdirSync('migrations').filter(f => /whatsapp|watson/.test(f)).sort()) { try { db.exec(read('migrations/' + f)); } catch { /* there already */ } }
const shelf = new Map();
env.UPLOADS = { async put(k, b, o) { shelf.set(k, { bytes: new Uint8Array(b instanceof ArrayBuffer ? b : b.buffer || b), type: o?.httpMetadata?.contentType }); },
  async get(k) { const b = shelf.get(k); return b ? { arrayBuffer: async () => b.bytes.slice().buffer, body: new Response(b.bytes).body, size: b.bytes.length, httpEtag: '"x"', httpMetadata: { contentType: b.type }, writeHttpMetadata(h) { h.set('Content-Type', b.type); } } : null; }, async head(k) { return shelf.has(k) ? { size: shelf.get(k).bytes.length } : null; }, async delete(k) { shelf.delete(k); } };
let r = await as('POST', '/api/admin/whatsapp/config', { token: 'EAAG' + 'x9Zq'.repeat(40), phone_id: PHONE, waba_id: WABA, app_secret: '0123456789abcdef0123456789abcdef' });
check('the number is connected', r.status === 200, r.text.slice(0, 200));
db.run("INSERT OR REPLACE INTO app_settings (key, value) VALUES ('whatsapp_hours', '0-24'), ('whatsapp_watson', 'off')");

// ---------- a file from a link ----------
const link = (url) => as('POST', '/api/admin/whatsapp/media-link', { url });
check('only the team can add a file by link', (await hit('POST', '/api/admin/whatsapp/media-link', { url: 'https://files.example.com/a.jpg' })).status === 401 && asked.length === 0, '');
r = await link('https://files.example.com/a.jpg');
check('a picture: kept here, known by its bytes and not by what the website says', r.status === 200 && r.json.header === 'image' && /^\/api\/uploads\/whatsapp\/[0-9a-f]{20}\.jpg$/.test(r.json.url) && shelf.get(r.json.url.slice(13))?.type === 'image/jpeg', r.text.slice(0, 200));
r = await link('https://files.example.com/Price%20list.pdf');
check('a PDF keeps its name', r.status === 200 && r.json.header === 'document' && r.json.filename === 'Price list.pdf', r.text.slice(0, 200));
r = await link('https://files.example.com/clip');
check('an MP4 video', r.status === 200 && r.json.header === 'video' && r.json.url.endsWith('.mp4'), r.text.slice(0, 200));
r = await link('https://files.example.com/once');
check('a link that sends us on to the file', r.status === 200 && r.json.header === 'image', r.text.slice(0, 200));
r = await link('https://drive.google.com/file/d/1AbCdEfGhIjKlMn/view?usp=sharing');
check('a Google Drive share link gives the file itself', r.status === 200 && r.json.header === 'image', r.text.slice(0, 200));
r = await link('https://www.dropbox.com/s/abc/pic.png?dl=0');
check('so does a Dropbox link', r.status === 200 && r.json.header === 'image', r.text.slice(0, 200));
for (const u of ['https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'https://youtu.be/dQw4w9WgXcQ?t=3', 'https://www.youtube.com/shorts/dQw4w9WgXcQ']) {
  r = await link(u);
  check('YouTube gives its picture and the link that plays it: ' + u.slice(8, 30), r.status === 200 && r.json.header === 'image' && r.json.watch === 'https://youtu.be/dQw4w9WgXcQ', r.text.slice(0, 200));
}
const kept = shelf.size;
for (const [u, words] of [['https://files.example.com/page', /opens a web page/], ['https://files.example.com/p.webp', /WebP/], ['https://files.example.com/big', /16 MB/], ['https://files.example.com/bigpic', /too big/], ['https://files.example.com/none', /404/],
  ['https://files.example.com/plain', /https/], ['https://files.example.com/round', /on and on/], ['https://vimeo.com/123', /MP4/], ['http://files.example.com/a.jpg', /https/], ['', /not a link/], ['hello', /not a link/]]) {
  r = await link(u);
  check('refused in plain words: ' + (u || 'nothing'), r.status === 400 && words.test(r.json?.error || '') && r.json.field === 'header', r.status + ' ' + r.text.slice(0, 200));
}
const before = asked.length;
for (const u of ['https://127.0.0.1/a.jpg', 'https://[::1]/a.jpg', 'https://localhost/a.jpg', 'https://server.internal/a.jpg', 'https://2130706433/a.jpg', 'https://user:pw@files.example.com/a.jpg', 'https://files.example.com:8443/a.jpg', 'file:///etc/passwd']) {
  r = await link(u); check('never asked: ' + u, r.status === 400 && asked.length === before, r.text.slice(0, 160));
}
r = await link('https://files.example.com/inside');
check('a website cannot send us to an inside address', r.status === 400 && !asked.some(u => u.includes('169.254')), r.text.slice(0, 160));
check('nothing is kept of what was refused', shelf.size === kept, `${kept} ${shelf.size}`);

// ---------- one list of sends in both places ----------
let key = 'amp-shared-secret-0123456789abcdef';
env.ATTENDEE_EXPORT_SECRET = key;
const made = await as('POST', '/api/admin/whatsapp/aimailpilot-key', {});
if (made.status === 200 && made.json?.key) key = made.json.key;
await as('POST', '/api/admin/whatsapp/aimailpilot', { on: true });
const amp = (method, path, body, k = key) => hit(method, '/api/external/whatsapp/' + path, body, k ? { Authorization: 'Bearer ' + k } : {});
r = await as('POST', '/api/admin/whatsapp/templates', { title: 'Service note', body: 'your registration needs one more step.', category: 'UTILITY', greet: true });
const tpl = rows('SELECT name FROM wa_templates WHERE builtin = 0')[0]?.name;
db.run("UPDATE wa_templates SET status = 'APPROVED', meta_category = 'UTILITY' WHERE builtin = 0");
r = await amp('GET', 'status');
check('the link says that the full list can be asked for', r.status === 200 && r.json.can?.all === true && r.json.can.make === true, r.text.slice(0, 300));
const at = new Date(Date.now() + 26 * 3600000 + 5.5 * 3600000).toISOString().slice(0, 16);
r = await as('POST', '/api/admin/whatsapp/send', { kind: 'custom', template: tpl, audience: 'list', list: 'Asha Mehta, 98765 43211\nRavi Rao, 98765 43212', title: 'Made in the app', expect: 2, only_new: true, send_at: at });
const mine = r.json?.batch?.id ?? r.json?.batch;
check('a send made on the app\'s own screen, set for tomorrow', r.status === 200 && r.json.count === 2 && !!mine, r.text.slice(0, 300));
r = await amp('POST', 'send', { template: tpl, title: 'Made in AImailPilot', by: 'Anita', expect: 2, people: [{ ref: 'c1', number: '98200 70001', name: 'Rina Shah' }, { ref: 'c2', number: '98200 70002', name: 'Amit Rao' }], request_id: 'studio-once-0001' });
const theirs = r.json?.batch;
check('and one made in AImailPilot', r.status === 200 && !!theirs, r.text.slice(0, 300));
r = await amp('GET', 'batches');
check('without all=1 the answer is what it always was: only its own, no new fields', r.json.rows.length === 1 && r.json.rows[0].id === theirs && !('from' in r.json.rows[0]) && !('audience_words' in r.json.rows[0]), JSON.stringify(r.json.rows).slice(0, 300));
r = await amp('GET', 'batches?all=1');
const a = r.json?.rows?.find(b => b.id === mine), b = r.json?.rows?.find(x => x.id === theirs);
check('with it: both, each saying where it was made and who it goes to', r.status === 200 && r.json.rows.length === 2 && a?.from === 'app' && a.kind === 'custom' && a.title === 'Made in the app' && !!a.audience_words && b?.from === 'aimailpilot', JSON.stringify(r.json.rows).slice(0, 500));
check('one of the app\'s own is not there without it', (await amp('GET', 'batches/' + mine)).status === 404 && (await amp('POST', `batches/${mine}/cancel`, {})).status === 404 && rows('SELECT status FROM wa_batches WHERE id = ?', [mine])[0].status !== 'cancelled', '');
r = await amp('GET', `batches/${mine}?all=1`);
check('with it: the people, without the app\'s own ids', r.status === 200 && r.json.people.length === 2 && r.json.people.every(p => p.ref === '') && r.json.from === 'app', r.text.slice(0, 400));
r = await amp('GET', `batches/${theirs}?all=1`);
check('AImailPilot\'s own people keep their contact', r.json.people.map(p => p.ref).sort().join() === 'c1,c2', r.text.slice(0, 300));
check('a wrong key sees nothing', (await amp('GET', 'batches?all=1', undefined, 'wrong-key-0123456789abcdef')).status === 401 && (await amp('POST', `batches/${mine}/cancel?all=1`, {}, 'wrong-key-0123456789abcdef')).status === 401, '');
r = await amp('POST', `batches/${mine}/cancel?all=1`, { by: 'Anita' });
check('it can be cancelled from AImailPilot', r.status === 200 && rows('SELECT status FROM wa_batches WHERE id = ?', [mine])[0].status === 'cancelled', r.text.slice(0, 300));
r = await as('GET', '/api/admin/whatsapp');
const seen = (r.json?.batches || []).find(x => x.id === mine);
check('and the app\'s screen shows that', seen?.status === 'cancelled', JSON.stringify(seen || {}).slice(0, 300));
await as('POST', '/api/admin/whatsapp/tick', {});
check('nobody of the cancelled one got it', sends.every(x => /^91982007000[12]$/.test(x.to)) && sends.length === 2, JSON.stringify(sends.map(x => x.to)));
done();
