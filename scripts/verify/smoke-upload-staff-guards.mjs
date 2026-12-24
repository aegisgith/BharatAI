// Integration: four small holes closed on 24 Dec 2026, on the built worker with real SQLite,
// the production schema and a file store held in memory; email played here.
//  - an organisation logo is a PNG, JPEG, WebP or GIF by its first bytes, whatever the request
//    calls it; an SVG, or markup named as a picture, is refused and nothing is stored;
//  - any stored file that is not a plain picture, PDF, video or sound is served sandboxed, under
//    every folder, so one opened on its own cannot act as a page of this site;
//  - /staff?next= goes to a path on this site only ("//host" is another website);
//  - an admin staff account is changed only by a signed-in admin account; the shared password
//    may still switch one off, and still manages desk accounts as before;
//  - the Mumbai sign-in email writes the person's name as text.
// Run after `npm run build`:  node scripts/verify/smoke-upload-staff-guards.mjs
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import crypto from 'node:crypto';
const require = createRequire(import.meta.url);
const initSqlJs = require('sql.js');

const worker = (await import(new URL('../../dist/_worker.js?' + Date.now(), import.meta.url).href)).default;
const SQL = await initSqlJs();
const db = new SQL.Database();
db.exec(readFileSync(new URL('./prod-schema.sql', import.meta.url), 'utf8'));
db.exec('PRAGMA foreign_keys = ON');
db.run("INSERT INTO events (id, title, start_date, end_date) VALUES (1, 'Bharat AI Innovation 2026', '2026-11-20', '2026-11-21')");
const clean = (a) => a.map(v => (v === undefined ? null : typeof v === 'boolean' ? Number(v) : v));
const rows = (sql, args = []) => { const st = db.prepare(sql); st.bind(args); const out = []; while (st.step()) out.push(st.getAsObject()); st.free(); return out; };
const D1 = {
  prepare(sql) {
    let args = [];
    const s = {
      sql,
      bind(...a) { args = clean(a); return s; },
      async first() { return rows(sql, args)[0] || null; },
      async all() { return { results: rows(sql, args) }; },
      async run() { db.run(sql, args); return { meta: { last_row_id: db.exec('SELECT last_insert_rowid()')[0].values[0][0], changes: db.getRowsModified() } }; },
    };
    return s;
  },
  async batch(list) { const out = []; for (const s of list) out.push(/^\s*select/i.test(s.sql) ? await s.all() : await s.run()); return out; },
};

// The file store: what R2 gives the worker, kept in a Map.
const files = new Map();
const UPLOADS = {
  async put(key, body, opts = {}) { files.set(key, { bytes: body instanceof Uint8Array ? body : new Uint8Array(body), meta: (opts && opts.httpMetadata) || {} }); },
  async get(key) {
    const f = files.get(key);
    if (!f) return null;
    return {
      body: f.bytes, httpEtag: '"t"',
      writeHttpMetadata(h) { if (f.meta.contentType) h.set('content-type', f.meta.contentType); if (f.meta.cacheControl) h.set('cache-control', f.meta.cacheControl); },
      async arrayBuffer() { return f.bytes.buffer; },
    };
  },
  async delete(key) { files.delete(key); },
};

const SECRET = 'smoke-session';
const ADMIN = 'smoke-admin';
const env = new Proxy({ ADMIN_SECRET: ADMIN, SESSION_SECRET: SECRET, ELASTIC_EMAIL_API_KEY: 'test-key', DB: D1, UPLOADS }, { get: (t, k) => (k in t ? t[k] : undefined) });
const waits = [];
const ctx = { waitUntil(p) { waits.push(p); }, passThroughOnException() {} };
const settled = async () => { await Promise.allSettled(waits.splice(0)); };
let fails = 0;
const check = (n, ok, d = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  <- ' + (typeof d === 'string' ? d : JSON.stringify(d)))); if (!ok) fails++; };
let mail = [];
globalThis.fetch = async (url, init) => {
  if (String(url).includes('elasticemail.com')) { mail.push(JSON.parse(init.body)); return new Response('{}', { status: 200 }); }
  throw new Error('no outside calls in this test: ' + url);
};
const hmac = (s) => crypto.createHmac('sha256', SECRET).update(s).digest('hex');
const exp = () => Math.floor(Date.now() / 1000) + 3600;
const attendeeCookie = (id) => { const body = `${id}.${exp()}`; return 'bai_session=' + body + '.' + hmac(body); };
const staffCookie = (id) => { const body = `${id}.${exp()}`; return 'bhai_staff=' + body + '.' + hmac('staff:' + body); };
const hit = async (path, { as, staff, method = 'GET', body, admin = false } = {}) => {
  const headers = { 'CF-Connecting-IP': '10.9.9.9' };
  if (as) headers.Cookie = attendeeCookie(as);
  if (staff) headers.Cookie = staffCookie(staff);
  if (admin) headers.Authorization = 'Bearer ' + ADMIN;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const res = await worker.fetch(new Request('https://bharataiinnovation.com' + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body), redirect: 'manual' }), env, ctx);
  const text = await res.text(); let json = null; try { json = JSON.parse(text); } catch {}
  return { status: res.status, text, json, h: res.headers };
};

// ---- the people ----
const BAD_NAME = 'Asha <img src=x onerror=alert(1)> & "Co"';
db.run("INSERT INTO attendees (id, event_id, name, email, badge_type, payment_status, role) VALUES (1, 1, 'Priya Shah', 'priya@example.com', 'Delegate Pass', 'paid', 'attendee')");
db.run('INSERT INTO attendees (id, event_id, name, email, badge_type, payment_status, role) VALUES (2, 1, ?, ?, ?, ?, ?)', [BAD_NAME, 'asha@example.com', 'Visitor Pass', 'paid', 'attendee']);
db.run("INSERT INTO staff (id, name, username, password_hash, active, role) VALUES (1, 'Badge Desk 1', 'desk1', 'old-desk-hash', 1, 'desk')");
db.run("INSERT INTO staff (id, name, username, password_hash, active, role) VALUES (2, 'Named Admin', 'boss', 'old-admin-hash', 1, 'admin')");
db.run("INSERT INTO staff (id, name, username, password_hash, active, role) VALUES (3, 'Money Desk', 'fin1', 'old-fin-hash', 1, 'finance')");
const staffRow = (id) => rows('SELECT name, password_hash, active FROM staff WHERE id = ?', [id])[0];

// ---- the files ----
const b64 = (bytes) => Buffer.from(bytes).toString('base64');
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
const JPEG = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0, 0x10, 0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0, 0xff, 0xd9]);
const GIF = Uint8Array.from([...Buffer.from('GIF89a'), 1, 0, 1, 0, 0x80, 0, 0, 0, 0, 0, 0xff, 0xff, 0xff, 0x2c, 0, 0, 0, 0, 1, 0, 1, 0, 0, 2, 2, 0x44, 1, 0, 0x3b]);
const SVG = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(document.domain)</script></svg>');
const HTML = Buffer.from('<!doctype html><html><body><script>alert(1)</script></body></html>');
const logo = (type, bytes, as = 1) => hit('/api/attendees/1/company-logo', { as, method: 'POST', body: { image: 'data:' + type + ';base64,' + b64(bytes) } });
const logoUrl = () => rows('SELECT company_logo_url FROM attendees WHERE id = 1')[0].company_logo_url;

// ---- 1. the organisation logo ----
let r = await logo('image/png', PNG);
check('logo: a PNG is stored and the row holds its address', r.status === 200 && /^\/api\/uploads\/company-logos\/1-\d+\.png$/.test(r.json.company_logo_url) && logoUrl() === r.json.company_logo_url, r.status + ' ' + r.text.slice(0, 120));
const pngUrl = r.json && r.json.company_logo_url;
let got = await hit(pngUrl || '/api/uploads/none');
check('logo: served as the picture it is, with no page rules needed', got.status === 200 && got.h.get('content-type') === 'image/png' && !got.h.get('content-security-policy') && got.h.get('x-content-type-options') === 'nosniff', got.status + ' ' + got.h.get('content-type') + ' ' + got.h.get('content-security-policy'));

const before = files.size;
r = await logo('image/svg+xml', SVG);
check('logo: an SVG is refused', r.status === 400 && files.size === before && logoUrl() === pngUrl, r.status + ' ' + r.text.slice(0, 120));
r = await logo('image/png', SVG);
check('logo: an SVG named as a PNG is refused, nothing stored, the row unchanged', r.status === 400 && files.size === before && logoUrl() === pngUrl, r.status + ' ' + r.text.slice(0, 120));
r = await logo('image/jpeg', HTML);
check('logo: a web page named as a JPEG is refused', r.status === 400 && files.size === before, r.status + ' ' + r.text.slice(0, 120));
r = await hit('/api/attendees/1/company-logo', { as: 1, method: 'POST', body: { image: 'data:image/png;base64,@@@not base64@@@' } });
check('logo: broken data is refused in words, not a crash', r.status === 400 && !!(r.json && r.json.error), r.status + ' ' + r.text.slice(0, 120));
r = await hit('/api/attendees/1/company-logo', { as: 2, method: 'POST', body: { image: 'data:image/png;base64,' + b64(PNG) } });
check('logo: only the person themselves may set it', r.status === 401 || r.status === 403, r.status);
r = await hit('/api/attendees/1/company-logo', { method: 'POST', body: { image: 'data:image/png;base64,' + b64(PNG) } });
check('logo: and nobody without a sign-in', r.status === 401 || r.status === 403, r.status);

r = await logo('image/png', JPEG);
check('logo: a JPEG named as a PNG is stored as the JPEG it is', r.status === 200 && /\.jpg$/.test(r.json.company_logo_url) && files.get(r.json.company_logo_url.slice('/api/uploads/'.length)).meta.contentType === 'image/jpeg', r.status + ' ' + r.text.slice(0, 120));
check('logo: the one it replaced is removed', !files.has(String(pngUrl).slice('/api/uploads/'.length)), [...files.keys()]);
r = await logo('image/gif', GIF);
check('logo: a GIF is accepted', r.status === 200 && /\.gif$/.test(r.json.company_logo_url) && files.get(r.json.company_logo_url.slice('/api/uploads/'.length)).meta.contentType === 'image/gif', r.status + ' ' + r.text.slice(0, 120));

// ---- 2. serving what is stored ----
const sandboxed = (res) => /sandbox/.test(res.h.get('content-security-policy') || '') && res.h.get('x-content-type-options') === 'nosniff';
await UPLOADS.put('company-logos/9-1.svg', SVG, { httpMetadata: { contentType: 'image/svg+xml' } });
await UPLOADS.put('avatars/9-1.html', HTML, { httpMetadata: { contentType: 'text/html' } });
await UPLOADS.put('speakers/9-1.bin', HTML, { httpMetadata: {} });
await UPLOADS.put('avatars/9-2.jpg', JPEG, { httpMetadata: { contentType: 'image/jpg' } });
await UPLOADS.put('talks/9-1.pdf', Buffer.from('%PDF-1.4'), { httpMetadata: { contentType: 'application/pdf' } });
await UPLOADS.put('talks/9-1.mp4', Buffer.from('0000'), { httpMetadata: { contentType: 'video/mp4' } });
got = await hit('/api/uploads/company-logos/9-1.svg');
check('served: an SVG stored earlier under any folder is sandboxed', got.status === 200 && sandboxed(got), got.status + ' ' + got.h.get('content-security-policy'));
got = await hit('/api/uploads/avatars/9-1.html');
check('served: a web page is sandboxed', got.status === 200 && sandboxed(got), got.status + ' ' + got.h.get('content-security-policy'));
got = await hit('/api/uploads/speakers/9-1.bin');
check('served: a file with no stated type is sandboxed', got.status === 200 && sandboxed(got), got.status + ' ' + got.h.get('content-security-policy'));
for (const [key, what] of [['avatars/9-2.jpg', 'a photo'], ['talks/9-1.pdf', 'a PDF'], ['talks/9-1.mp4', 'a video']]) {
  got = await hit('/api/uploads/' + key);
  check('served: ' + what + ' is left as it is', got.status === 200 && !got.h.get('content-security-policy'), got.status + ' ' + got.h.get('content-security-policy'));
}

// ---- 3. /staff?next= ----
const NEXT = (t) => (/var NEXT=("[^"]*")/.exec(t) || [])[1];
r = await hit('/staff?next=' + encodeURIComponent('//evil.example/steal'));
check('staff: a signed-out visit with next=//host gets the sign-in page, set to go to the desk', r.status === 200 && NEXT(r.text) === '"/staff/scan"', r.status + ' ' + NEXT(r.text));
r = await hit('/staff?next=' + encodeURIComponent('//evil.example/steal'), { staff: 1 });
check('staff: a signed-in visit with next=//host goes to the desk, not to that host', r.status === 302 && r.h.get('location') === '/staff/scan', r.status + ' ' + r.h.get('location'));
r = await hit('/staff?next=' + encodeURIComponent('/\\evil.example'), { staff: 1 });
check('staff: a backslash path is refused the same way', r.status === 302 && r.h.get('location') === '/staff/scan', r.status + ' ' + r.h.get('location'));
r = await hit('/staff?next=' + encodeURIComponent('https://evil.example/'), { staff: 1 });
check('staff: a full address is refused the same way', r.status === 302 && r.h.get('location') === '/staff/scan', r.status + ' ' + r.h.get('location'));
r = await hit('/staff?next=' + encodeURIComponent('/staff/roster'), { staff: 1 });
check('staff: a path on this site still works', r.status === 302 && r.h.get('location') === '/staff/roster', r.status + ' ' + r.h.get('location'));
r = await hit('/staff?next=' + encodeURIComponent('/staff/roster'));
check('staff: and is kept for after sign-in', r.status === 200 && NEXT(r.text) === '"/staff/roster"', r.status + ' ' + NEXT(r.text));
r = await hit('/staff', { staff: 3 });
check('staff: finance still lands on its own page', r.status === 302 && r.h.get('location') === '/finance', r.status + ' ' + r.h.get('location'));

// ---- 4. changing a staff account ----
const patch = (id, body, who = { admin: true }) => hit('/api/admin/staff/' + id, { ...who, method: 'PATCH', body });
r = await patch(2, { password: 'new-password-1' }, {});
check('accounts: nobody without admin', r.status === 401, r.status);
r = await patch(2, { password: 'new-password-1' });
check('accounts: the shared password cannot reset an admin account', r.status === 403 && staffRow(2).password_hash === 'old-admin-hash', r.status + ' ' + staffRow(2).password_hash.slice(0, 12));
r = await patch(2, { name: 'Someone Else' });
check('accounts: nor rename one', r.status === 403 && staffRow(2).name === 'Named Admin', r.status + ' ' + staffRow(2).name);
r = await patch(2, { active: false, password: 'new-password-1' });
check('accounts: nor reset one while switching it off', r.status === 403 && staffRow(2).password_hash === 'old-admin-hash' && staffRow(2).active === 1, r.status);
r = await patch(2, { active: false });
check('accounts: it can switch an admin account off', r.status === 200 && staffRow(2).active === 0, r.status + ' ' + staffRow(2).active);
r = await patch(2, { active: true });
check('accounts: but not back on', r.status === 403 && staffRow(2).active === 0, r.status + ' ' + staffRow(2).active);
db.run('UPDATE staff SET active = 1 WHERE id = 2');
r = await patch(2, { password: 'new-password-1' }, { staff: 1 });
check('accounts: a desk sign-in is not an admin', r.status === 401 && staffRow(2).password_hash === 'old-admin-hash', r.status);
r = await patch(2, { password: 'new-password-1', name: 'Renamed Admin' }, { staff: 2 });
check('accounts: a signed-in admin account can change an admin account', r.status === 200 && /^pbkdf2\$/.test(staffRow(2).password_hash) && staffRow(2).name === 'Renamed Admin', r.status + ' ' + r.text.slice(0, 100));
r = await patch(1, { password: 'desk-password-1', name: 'Gate A' });
check('accounts: the shared password still manages a desk account', r.status === 200 && /^pbkdf2\$/.test(staffRow(1).password_hash) && staffRow(1).name === 'Gate A', r.status + ' ' + r.text.slice(0, 100));
r = await patch(3, { active: false });
check('accounts: and a finance account', r.status === 200 && staffRow(3).active === 0, r.status);
r = await patch(1, { password: 'short' });
check('accounts: a short password is still refused', r.status === 400, r.status);

// ---- 5. the Mumbai sign-in email ----
mail = [];
r = await hit('/api/events/1/attendees/send-magic-link', { method: 'POST', body: { email: 'asha@example.com' } });
await settled();
const sent = mail.filter((m) => JSON.stringify(m.Recipients || {}).includes('asha@example.com'));
const html = sent.length ? String(sent[0].Content.Body[0].Content) : '';
check('sign-in email: sent', r.status === 200 && sent.length === 1, r.status + ' ' + r.text.slice(0, 120) + ' mails ' + mail.length);
check('sign-in email: the name is written as text', html.includes('Hi <strong>Asha &lt;img src=x onerror=alert(1)&gt; &amp; &quot;Co&quot;</strong>'), (/Hi <strong>[^]{0,90}/.exec(html) || ['no greeting'])[0]);
check('sign-in email: and never as markup', !html.includes('<img src=x'), 'the raw tag is in the email');

console.log(fails ? '\n' + fails + ' FAILED' : '\nall passed');
process.exit(fails ? 1 : 0);
