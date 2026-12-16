// Harness on :9431 (HARNESS_PORT) for browser-bharti.cjs: public/ with clean URLs, as
// Cloudflare Pages serves it, and the WHOLE built worker on real SQLite (sql.js, the
// production schema and migration 0077) for every path with no file. The site's /llms.txt is
// the real one; Workers AI is played by a stand-in that answers with the first line it is
// given (so its numbers are the line's own); the email service is played. /__inquiries lets
// the test read what was filed. Nothing leaves this machine.
import http from 'node:http';
import { readFileSync, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { sessionCookie } from './pay-db.mjs';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const PORT = Number(process.env.HARNESS_PORT || 9431);
const require = createRequire(import.meta.url);
const initSqlJs = require('sql.js');
const worker = (await import(pathToFileURL(join(ROOT, 'dist', '_worker.js')).href + '?' + Date.now())).default;
const SQL = await initSqlJs();
const db = new SQL.Database();
db.exec(readFileSync(join(ROOT, 'scripts', 'verify', 'prod-schema.sql'), 'utf8'));
db.exec(readFileSync(join(ROOT, 'migrations', '0077_bharti.sql'), 'utf8'));
db.run("INSERT INTO events (id, title, start_date, end_date) VALUES (1, 'Bharat AI Innovation 2026', '2026-11-20', '2026-11-21')");
db.run("INSERT INTO app_settings (key, value) VALUES ('inquiry_notify_email', 'team@bharataiinnovation.com')");
// "Show my pass" (16 Dec 2026): a Delhi VIP Pass, paid, with no photo; and the same person's Mumbai row,
// which /__signin?id=23 signs this browser in as.
db.run("INSERT INTO events (id, title, start_date, end_date) VALUES (2, 'Bharat AI Innovation Delhi 2027', '2027-07-28', '2027-07-29')");
db.run("INSERT INTO attendees (id, event_id, name, email, mobile, company, job_title, badge_type, payment_status, main_event) VALUES (20, 2, 'Asha Rao', 'asha@example.com', '9820044444', 'Rao Labs', 'Chief Executive Officer', 'VIP Pass', 'paid', 1)");
db.run("INSERT INTO attendees (id, event_id, name, email, company, job_title, badge_type, payment_status, main_event) VALUES (23, 1, 'Asha Rao', 'asha@example.com', 'Rao Labs', 'Chief Executive Officer', 'Visitor Pass', '', 1)");

const clean = (a) => a.map(v => (v === undefined ? null : typeof v === 'boolean' ? Number(v) : v));
const rows = (sql, args = []) => { const st = db.prepare(sql); st.bind(clean(args)); const out = []; while (st.step()) out.push(st.getAsObject()); st.free(); return out; };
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
const isFile = (f) => { try { return statSync(f).isFile(); } catch { return false; } };
const ASSETS = { async fetch(req) { const f = join(ROOT, 'public', new URL(req.url).pathname); return isFile(f) ? new Response(await readFile(f)) : new Response('not here', { status: 404 }); } };
// The model, played: the first line it is given, without its heading, as a short answer.
const AI = { async run(model, input) {
  const line = String(input.messages[0].content).split('\n').find(l => /^\[[A-Z]\d+\] /.test(l)) || '';
  const id = (/^\[([A-Z]\d+)\]/.exec(line) || [])[1];
  const text = line.replace(/^\[[A-Z]\d+\] (\([^)]*\) )?/, '').split(/(?<=\.) /).slice(0, 2).join(' ');
  return { response: id ? text + ' [' + id + ']' : 'NOANSWER' };
} };
const env = new Proxy({ ADMIN_SECRET: 'bh-admin', SESSION_SECRET: 'bh', ELASTIC_EMAIL_API_KEY: 'test-key', MS_TENANT_ID: 't', MS_CLIENT_ID: 'c', MS_CLIENT_SECRET: 's', DB: D1, ASSETS, AI }, { get: (t, k) => (k in t ? t[k] : undefined) });
const pending = [];
const ctx = { waitUntil(p) { pending.push(Promise.resolve(p).catch(() => {})); }, passThroughOnException() {} };
globalThis.fetch = async (url, init) => {
  if (String(url).includes('elasticemail.com')) return new Response('{}', { status: 200 });
  // Our Outlook mailbox: Bharti's chat emails go only this way (16 Dec 2026).
  if (String(url).startsWith('https://login.microsoftonline.com/')) return Response.json({ access_token: 'tok', expires_in: 3600 });
  if (String(url).startsWith('https://graph.microsoft.com/')) return new Response(null, { status: 202 });
  throw new Error('harness: no outside calls, asked for ' + url);
};

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.json': 'application/json' };
http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost:' + PORT);
  if (url.pathname === '/__signin') { res.writeHead(200, { 'Set-Cookie': sessionCookie('bh', Number(url.searchParams.get('id') || 0)) + '; Path=/', 'Content-Type': 'text/plain' }); return res.end('ok'); }
  if (url.pathname === '/__inquiries') { res.writeHead(200, { 'Content-Type': 'application/json' }); return res.end(JSON.stringify(rows('SELECT * FROM inquiries ORDER BY id'))); }
  const p = decodeURIComponent(url.pathname);
  const base = join(ROOT, 'public', p);
  const f = p.endsWith('/') ? join(base, 'index.html') : isFile(base) ? base : base + '.html';
  if (!isFile(f)) {
    const chunks = []; for await (const c of req) chunks.push(c);
    const init = { method: req.method, headers: req.headers };
    if (chunks.length) init.body = Buffer.concat(chunks);
    const r = await worker.fetch(new Request('https://bharataiinnovation.com' + req.url, init), env, ctx);
    while (pending.length) await pending.shift();
    res.writeHead(r.status, Object.fromEntries(r.headers));
    return res.end(Buffer.from(await r.arrayBuffer()));
  }
  res.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  res.end(await readFile(f));
}).listen(PORT, () => console.log('bharti harness on :' + PORT));
