// Harness on :8852 (HARNESS_PORT) for browser-exhibitor-mail.cjs (8 Dec 2026): the WHOLE
// built worker on real SQLite (sql.js) with the production schema plus migrations 0050,
// 0051 and 0073, a bank with two exhibitor rows and one dashboard account, and sixty
// attendees of every kind. /marketplace pages, /admin and every /api/* go through the
// worker; everything else is served from public/. The mail service is answered here, so no
// email leaves; GET /__sent lists what was "sent". Started by run-all.mjs.
import http from 'node:http';
import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const require = createRequire(import.meta.url);
const initSqlJs = require('sql.js');
const worker = (await import(pathToFileURL(join(ROOT, 'dist', '_worker.js')).href + '?' + Date.now())).default;
const SQL = await initSqlJs();
const db = new SQL.Database();
db.exec(readFileSync(join(ROOT, 'scripts', 'verify', 'prod-schema.sql'), 'utf8'));
db.exec(readFileSync(join(ROOT, 'migrations', '0050_exhibitor_team.sql'), 'utf8'));
db.exec(readFileSync(join(ROOT, 'migrations', '0051_leads_and_daily_checkins.sql'), 'utf8'));
db.exec(readFileSync(join(ROOT, 'migrations', '0073_exhibitor_mail.sql'), 'utf8'));
try { db.run('ALTER TABLE attendees ADD COLUMN attendee_type TEXT'); } catch { /* the schema has it */ }

const clean = (a) => a.map(v => (v === undefined ? null : typeof v === 'boolean' ? Number(v) : v));
const rows = (sql, args) => { const st = db.prepare(sql); st.bind(args); const out = []; while (st.step()) out.push(st.getAsObject()); st.free(); return out; };
const D1 = {
  prepare(sql) {
    let args = [];
    const s = {
      bind(...a) { args = clean(a); return s; },
      async first() { return rows(sql, args)[0] || null; },
      async all() { return { results: rows(sql, args) }; },
      async run() { db.run(sql, args); return { meta: { last_row_id: db.exec('SELECT last_insert_rowid()')[0].values[0][0], changes: db.getRowsModified() } }; },
      _rows() { return rows(sql, args); },
    };
    return s;
  },
  async batch(list) { return list.map(s => ({ results: s._rows(), meta: {} })); },
  async exec(sql) { db.exec(sql); return { count: 1 }; },
};
const sent = [];
globalThis.fetch = async (url, init) => {
  if (String(url).includes('elasticemail.com')) { sent.push(JSON.parse(init.body)); return new Response(JSON.stringify({ MessageID: 'm' + sent.length }), { status: 200, headers: { 'Content-Type': 'application/json' } }); }
  return new Response('{}', { status: 200, headers: { 'Content-Type': 'application/json' } });
};
const env = new Proxy({ ADMIN_SECRET: 'h-admin', SESSION_SECRET: 'h', MP_SESSION_SECRET: 'h-mp', DB: D1 }, { get: (t, k) => (k in t ? t[k] : undefined) });
const ctx = { waitUntil() {}, passThroughOnException() {} };

// ---- seed ----
db.run("INSERT INTO events (id, title, venue, start_date, end_date, status) VALUES (1, 'Bharat AI Innovation 2026', 'World Trade Center, Mumbai', '2026-11-20', '2026-11-21', 'upcoming')");
db.run("INSERT INTO app_settings (key, value) VALUES ('elastic_email_api_key', 'test-key')");
db.run("INSERT INTO exhibitors (id, event_id, company_name, contact_email, booth_number) VALUES (1, 1, 'IDFC FIRST Bank', 'spoc@idfc.test', '1')");
db.run("INSERT INTO exhibitors (id, event_id, company_name, contact_email, booth_number) VALUES (2, 1, 'IDFC FIRST Bank', 'spoc@idfc.test', '2')");
db.run("INSERT INTO mp_companies (id, company_name, email, password_hash, exhibitor_id) VALUES (1, 'IDFC FIRST Bank', 'priya.menon@idfc.test', '', 1)");
const FIRST = ['Asha', 'Ravi', 'Meena', 'Arjun', 'Kavita', 'Neha', 'Sunil', 'Farah', 'Vikram', 'Divya', 'Rohit', 'Ishita'];
const LAST = ['Rao', 'Kumar', 'Shah', 'Iyer', 'Das', 'Joshi', 'Menon', 'Khan', 'Patil', 'Nair'];
const TYPES_ = ['startup', 'startup', 'corporate', 'government', 'faculty', 'student', 'media', null];
const SECTORS = ['Software & SaaS', 'Banking & Financial Services', 'Startup / Early stage', 'Healthcare & Hospitals', 'Manufacturing', 'Education & Academia'];
const CITIES = ['Mumbai', 'Pune', 'Bengaluru', 'Hyderabad', 'New Delhi', 'Ahmedabad'];
const JOBS = ['Founder & CEO', 'Co-founder, CTO', 'Head of Data', 'Product Manager', 'Director, Digital', 'Professor of Computer Science', 'Deputy Secretary', 'Student'];
for (let i = 0; i < 60; i++) {
  const name = (i === 4 ? 'Dr. ' : '') + FIRST[i % FIRST.length] + ' ' + LAST[(i * 7) % LAST.length];
  db.run("INSERT INTO attendees (id, event_id, name, email, badge_type, payment_status, main_event, attendee_type, industry, city, job_title, company) VALUES (?, 1, ?, ?, 'Visitor Pass', 'paid', 1, ?, ?, ?, ?, ?)",
    [1000 + i, name, 'person' + i + '@example.test', TYPES_[i % TYPES_.length], SECTORS[i % SECTORS.length], CITIES[i % CITIES.length], JOBS[i % JOBS.length], ['Rao Labs', 'Kumar Robotics', 'Shah Steel', 'Iyer Health AI', 'Das Analytics'][i % 5] + (i > 4 ? ' ' + i : '')]);
}
db.run("INSERT INTO exhibitor_leads (event_id, exhibitor_id, attendee_id) VALUES (1, 1, 1003)");
// Only a company's first email is read unless Admin chooses otherwise (10 Dec 2026). Here every
// email is read ('on'), so the phone check can follow one through Admin's "Approve and send";
// smoke-exhibitor-mail.mjs checks first-only (the default), every email and none.
db.run("INSERT INTO app_settings (key, value) VALUES ('exh_mail_review', 'on')");
// One email the bank sent six weeks ago to six people, three of whom opened it and one of
// whom clicked its button: "Your emails" and Admin show those totals (never who).
db.run(`INSERT INTO exh_mail (id, event_id, exhibitor_id, company, sent_by, reply_to, sign_name, sign_title, subject, body, link_url, link_label, status, total, created_at, finished_at)
  VALUES (1, 1, 1, 'IDFC FIRST Bank', 'priya.menon@idfc.test', 'priya.menon@idfc.test', 'Priya Menon', 'Head, Startup Banking', 'Meet us at booth 1',
    'We would like to meet AI startups at our booth during the event. Come and say hello.', 'https://www.idfcfirstbank.com/startups', 'See the offer', 'sent', 6, datetime('now', '-42 days'), datetime('now', '-42 days'))`);
for (let i = 0; i < 6; i++) db.run("INSERT INTO exh_mail_to (id, mail_id, event_id, exhibitor_id, attendee_id, status, sent_at) VALUES (?, 1, 1, 1, ?, 'sent', datetime('now', '-42 days'))", [i + 1, 1050 + i]);
db.run("INSERT INTO app_settings (key, value) VALUES ('exh_mail_marks_from', '1')");
for (const [action, tid] of [['exh_mail.opened', 1], ['exh_mail.opened', 2], ['exh_mail.opened', 3], ['exh_mail.clicked', 2]])
  db.run("INSERT INTO admin_audit (actor, actor_kind, action, entity, entity_id, detail) VALUES ('recipient', 'public', ?, 'exh_mail_to', ?, '{\"n\":1}')", [action, String(tid)]);

const TYPES = { '.webmanifest': 'application/manifest+json', '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.webp': 'image/webp', '.ico': 'image/x-icon', '.json': 'application/json' };
const viaWorker = (p) => p.startsWith('/api/') || p === '/marketplace' || p.startsWith('/marketplace/') || p === '/app' || p === '/app.js' || p === '/admin' || p === '/admin.js' || p.startsWith('/exh-mail/');
const PORT = Number(process.env.HARNESS_PORT || 8852);
http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost:' + PORT);
  const p = url.pathname;
  if (p === '/__sent') { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(sent)); return; }
  if (p === '/__db') { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(rows(url.searchParams.get('q') || 'SELECT 1', []))); return; }
  if (viaWorker(p)) {
    const chunks = []; for await (const c of req) chunks.push(c);
    const body = chunks.length ? Buffer.concat(chunks) : undefined;
    const r = await worker.fetch(new Request('https://bharataiinnovation.com' + p + url.search, { method: req.method, headers: req.headers, redirect: 'manual', body: ['GET', 'HEAD'].includes(req.method) ? undefined : body }), env, ctx);
    const headers = Object.fromEntries(r.headers);
    // The worker's cookies are Secure for https; the harness is plain http on localhost.
    const cookies = typeof r.headers.getSetCookie === 'function' ? r.headers.getSetCookie() : [];
    if (cookies.length) headers['set-cookie'] = cookies.map(c => c.replace(/;\s*Secure/i, ''));
    if (headers.location) headers.location = headers.location.replace('https://bharataiinnovation.com', '');
    res.writeHead(r.status, headers);
    res.end(Buffer.from(await r.arrayBuffer()));
    return;
  }
  try {
    const f = await readFile(join(ROOT, 'public', decodeURIComponent(p).replace(/^\//, '')));
    res.writeHead(200, { 'Content-Type': TYPES[extname(p)] || 'application/octet-stream' });
    res.end(f);
  } catch { res.writeHead(404); res.end('not found'); }
}).listen(PORT, () => console.log('exhibitor mail harness on http://localhost:' + PORT));
