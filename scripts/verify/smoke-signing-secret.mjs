// Integration: changing the admin password without breaking what is already out (24 Dec 2026),
// rehearsed on the built worker with real SQLite and the production schema.
//
// Until now ADMIN_SECRET, the password typed into Admin, also signed every sign-in, pass,
// unsubscribe link, feedback link and moderator link. Changing the password would have broken
// all of them, so it was never changed. SIGNING_SECRET is a key slot under every such chain.
// The order that keeps everything working:
//   1. set SIGNING_SECRET to the admin password of the day, deploy   (nothing changes)
//   2. change ADMIN_SECRET to a new password, deploy                 (only the Admin sign-in changes)
//   3. optional: STAFF_SESSION_SECRET, a fresh random value          (staff sign in again once)
// Checked here, one step at a time, with links and cookies made the way the app made them
// before: every one still opens after step 2, the new password signs nothing, the old password
// no longer opens Admin, and with neither name set every signature is what it was.
// Certificates use CERT_SECRET or the pass key, so the pass checks below cover their chain.
// Run after `npm run build`:  node scripts/verify/smoke-signing-secret.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import crypto from 'node:crypto';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const initSqlJs = require('sql.js');

const worker = (await import(new URL('../../dist/_worker.js?' + Date.now(), import.meta.url).href)).default;
const SQL = await initSqlJs();
const db = new SQL.Database();
db.exec(readFileSync(new URL('./prod-schema.sql', import.meta.url), 'utf8'));
// The WhatsApp tables that came after that schema was copied.
for (const m of ['0079_whatsapp_inbox.sql', '0080_whatsapp_more.sql']) db.exec(readFileSync(new URL('../../migrations/' + m, import.meta.url), 'utf8'));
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

const OLD = 'the-admin-password-of-2026';
const NEW = 'a-new-admin-password-for-2027';
const FRESH = 'a-fresh-random-key-for-staff-sign-ins';
const mkEnv = (secrets) => new Proxy({ ELASTIC_EMAIL_API_KEY: 'test-key', DB: D1, ...secrets }, { get: (t, k) => (k in t ? t[k] : undefined) });
const waits = [];
const ctx = { waitUntil(p) { waits.push(p); }, passThroughOnException() {} };
let fails = 0;
const check = (n, ok, d = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  <- ' + (typeof d === 'string' ? d : JSON.stringify(d)))); if (!ok) fails++; };
globalThis.fetch = async (url) => {
  if (String(url).includes('elasticemail.com')) return new Response('{}', { status: 200 });
  throw new Error('no outside calls in this test: ' + url);
};
const hit = async (env, path, { cookie, bearer, method = 'GET', body } = {}) => {
  const headers = { 'CF-Connecting-IP': '10.9.9.9' };
  if (cookie) headers.Cookie = cookie;
  if (bearer) headers.Authorization = 'Bearer ' + bearer;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const res = await worker.fetch(new Request('https://bharataiinnovation.com' + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body), redirect: 'manual' }), env, ctx);
  const text = await res.text(); let json = null; try { json = JSON.parse(text); } catch {}
  await Promise.allSettled(waits.splice(0));
  return { status: res.status, text, json, h: res.headers };
};

// ---- the people and the rows the links point at ----
db.run("INSERT INTO attendees (id, event_id, name, email, badge_type, payment_status, role) VALUES (1, 1, 'Priya Shah', 'priya@example.com', 'Delegate Pass', 'paid', 'attendee')");
db.run("INSERT INTO staff (id, name, username, password_hash, active, role) VALUES (1, 'Badge Desk 1', 'desk1', 'x', 1, 'desk')");
db.run("INSERT INTO sessions (id, event_id, title, start_time, end_time) VALUES (1, 1, 'Opening', '2026-11-20 10:00:00', '2026-11-20 11:00:00')");
db.run("INSERT INTO wa_pays (id, wa_number, what, base_paise, gst_paise, total_paise) VALUES (1, '919800000001', 'Test item', 100000, 18000, 118000)");

// ---- every kind of link and cookie, made the way the app makes it, with any key ----
const h = (key, msg) => crypto.createHmac('sha256', key).update(msg).digest('hex');
const exp = () => Math.floor(Date.now() / 1000) + 3600;
let pixelN = 0;
const KINDS = {
  'a staff sign-in': {
    make: (key) => { const b = `1.${exp()}`; return 'bhai_staff=' + b + '.' + h(key, 'staff:' + b); },
    opens: async (env, t) => (await hit(env, '/staff', { cookie: t })).status === 302,
  },
  'an attendee sign-in': {
    make: (key) => { const b = `1.${exp()}`; return 'bai_session=' + b + '.' + h(key, b); },
    opens: async (env, t) => (await hit(env, '/api/attendees/1/company-logo', { cookie: t, method: 'POST', body: {} })).status === 400,
  },
  'a pass QR': {
    make: (key) => '1.' + h(key, 'pass:1').slice(0, 24),
    // The page shows a stranger no name, so a good code is told from a bad one by the page itself:
    // every refused code gets the same page.
    opens: async (env, t) => (await hit(env, '/verify/' + t)).text !== (await hit(env, '/verify/1.' + '0'.repeat(24))).text,
  },
  'an unsubscribe link': {
    make: (key) => h(key, 'unsubscribe:priya@example.com').slice(0, 32),
    opens: async (env, t) => {
      db.run('UPDATE attendees SET unsubscribed_at = NULL WHERE id = 1');
      await hit(env, '/unsubscribe?e=priya%40example.com&t=' + t);
      return !!rows('SELECT unsubscribed_at FROM attendees WHERE id = 1')[0].unsubscribed_at;
    },
  },
  'a feedback link': {
    make: (key) => h(key, 'feedback:1').slice(0, 32),
    opens: async (env, t) => (await hit(env, '/api/feedback?a=1&k=' + t)).status !== 401,
  },
  'a moderator link': {
    make: (key) => h(key, 'qa:1').slice(0, 32),
    opens: async (env, t) => (await hit(env, '/api/sessions/1/questions?k=' + t)).status === 200,
  },
  // Known to the page (a form, or 'not available' when payments are off), or 'not found'.
  'a payment link in a WhatsApp chat': {
    make: (key) => '1-' + h(key, 'wa-pay:1').slice(0, 20),
    opens: async (env, t) => [200, 503].includes((await hit(env, '/pay/w/' + t)).status),
  },
  'the opened mark of an enquiry reply': {
    make: (key) => { const e = 'probe' + String(++pixelN).padStart(4, '0'); return { e, s: h('inquiry-open|' + key, '7:' + e).slice(0, 32) }; },
    opens: async (env, t) => {
      await hit(env, `/iq/o.gif?i=7&e=${t.e}&s=${t.s}`);
      return rows("SELECT COUNT(*) AS n FROM admin_audit WHERE entity = 'inquiry' AND entity_id = '7' AND json_extract(detail, '$.e') = ?", [t.e])[0].n === 1;
    },
  },
};
const names = Object.keys(KINDS);
const adminOpens = async (env, password) => (await hit(env, '/api/admin/staff', { bearer: password })).status === 200;
const each = async (env, key, want, label) => {
  for (const n of names) {
    const got = await KINDS[n].opens(env, KINDS[n].make(key));
    check(`${label}: ${n} ${want ? 'opens' : 'is refused'}`, got === want, 'got ' + got);
  }
};

// ---- before: the admin password alone, as production runs today ----
const before = mkEnv({ ADMIN_SECRET: OLD });
await each(before, OLD, true, 'today (the admin password signs)');
check('today: the admin password opens Admin', await adminOpens(before, OLD));
check('today: a wrong password does not', !(await adminOpens(before, NEW)));
await each(before, 'some-other-key', false, 'today, signed with another key');

// ---- step 1: SIGNING_SECRET set to the password of the day. Nothing changes. ----
const step1 = mkEnv({ ADMIN_SECRET: OLD, SIGNING_SECRET: OLD });
await each(step1, OLD, true, 'step 1 (the key slot holds the same value)');
check('step 1: the admin password still opens Admin', await adminOpens(step1, OLD));

// ---- step 2: the admin password is changed. Everything already out still opens. ----
const step2 = mkEnv({ ADMIN_SECRET: NEW, SIGNING_SECRET: OLD });
await each(step2, OLD, true, 'step 2 (new admin password), made before the change');
await each(step2, NEW, false, 'step 2, signed with the new admin password');
check('step 2: the new password opens Admin', await adminOpens(step2, NEW));
check('step 2: the old password no longer opens Admin', !(await adminOpens(step2, OLD)));

// ---- why step 1 comes first: without it, the change breaks everything ----
const skipped = mkEnv({ ADMIN_SECRET: NEW });
await each(skipped, OLD, false, 'the password changed WITHOUT step 1, made before the change');

// ---- step 3: staff sign-ins on a fresh key of their own ----
const step3 = mkEnv({ ADMIN_SECRET: NEW, SIGNING_SECRET: OLD, STAFF_SESSION_SECRET: FRESH });
check('step 3: a staff sign-in from before is refused (staff sign in again once)', !(await KINDS['a staff sign-in'].opens(step3, KINDS['a staff sign-in'].make(OLD))));
check('step 3: a staff sign-in forged with the new admin password is refused', !(await KINDS['a staff sign-in'].opens(step3, KINDS['a staff sign-in'].make(NEW))));
check('step 3: a staff sign-in made with the staff key opens', await KINDS['a staff sign-in'].opens(step3, KINDS['a staff sign-in'].make(FRESH)));
for (const n of names.filter(x => x !== 'a staff sign-in')) {
  check(`step 3: ${n} from before still opens`, await KINDS[n].opens(step3, KINDS[n].make(OLD)));
  check(`step 3: ${n} cannot be made with the staff key`, !(await KINDS[n].opens(step3, KINDS[n].make(FRESH))));
}
// A real sign-in through the page's own route, at each stage: the cookie it hands out is
// signed with the key that stage should use, and it lets the person in.
const realLogin = async (env, adminPassword, username, wantKey, label) => {
  const made = await hit(env, '/api/admin/staff', { bearer: adminPassword, method: 'POST', body: { name: 'Desk ' + username, username, password: 'desk-pass-2027', role: 'desk' } });
  const r = await hit(env, '/api/staff/login', { method: 'POST', body: { username, password: 'desk-pass-2027' } });
  const set = r.h.get('set-cookie') || '';
  const m = /bhai_staff=([^;]+)/.exec(set);
  const v = m ? decodeURIComponent(m[1]).split('.') : [];
  check(`${label}: a desk person signs in`, made.status < 300 && r.status === 200 && v.length === 3, { made: made.status, login: r.status, set: set.slice(0, 40) });
  if (v.length !== 3) return;
  check(`${label}: the cookie is signed with the right key`, v[2] === h(wantKey, 'staff:' + v[0] + '.' + v[1]), 'signature differs');
  check(`${label}: and it lets them in`, (await hit(env, '/staff', { cookie: 'bhai_staff=' + v.join('.') })).status === 302);
};
await realLogin(before, OLD, 'deska', OLD, 'today');
await realLogin(step2, NEW, 'deskb', OLD, 'step 2');
await realLogin(step3, NEW, 'deskc', FRESH, 'step 3');

// ---- a more specific name still wins over the key slot ----
const both = mkEnv({ ADMIN_SECRET: OLD, SESSION_SECRET: 'the-session-key', SIGNING_SECRET: 'the-signing-key' });
check('SESSION_SECRET wins for an attendee sign-in', await KINDS['an attendee sign-in'].opens(both, KINDS['an attendee sign-in'].make('the-session-key')) && !(await KINDS['an attendee sign-in'].opens(both, KINDS['an attendee sign-in'].make('the-signing-key'))));
check('SESSION_SECRET wins for a pass QR (PASS_SECRET unset)', await KINDS['a pass QR'].opens(both, KINDS['a pass QR'].make('the-session-key')));
check('a feedback link follows SIGNING_SECRET, not SESSION_SECRET and not the admin password',
  await KINDS['a feedback link'].opens(both, KINDS['a feedback link'].make('the-signing-key'))
  && !(await KINDS['a feedback link'].opens(both, KINDS['a feedback link'].make('the-session-key')))
  && !(await KINDS['a feedback link'].opens(both, KINDS['a feedback link'].make(OLD))));

// ---- the status line an admin reads between the steps ----
// GET /api/admin/signing-keys says which step the site is on, in words, and nothing else:
// no key, and no part of one, is in the answer.
const status = async (env, password) => { const r = await hit(env, '/api/admin/signing-keys', { bearer: password }); let j = {}; try { j = JSON.parse(r.text) } catch {} return { code: r.status, text: r.text, j }; };
const noKeyIn = (t) => ![OLD, NEW, FRESH, 'the-session-key', 'the-signing-key'].some(k => t.includes(k) || t.includes(k.slice(0, 8)) || t.includes(h(k, '').slice(0, 12)));
{
  const st0 = await status(before, OLD);
  check('status, today: says the key slot is not set and the password must not be changed yet', st0.code === 200 && /^not set/.test(st0.j.signing_key || '') && /Do not change the admin password yet/.test(st0.j.signing_key), st0.text.slice(0, 160));
  check('status, today: staff sign-ins share the pass key, nothing else is set', st0.j.staff_sign_ins === 'the same key as passes' && Array.isArray(st0.j.also_set) && st0.j.also_set.length === 0, st0.text.slice(0, 200));
  const st1 = await status(step1, OLD);
  check('status, step 1: says it is the same as the admin password, which may now be changed', st1.code === 200 && /the same as the admin password/.test(st1.j.signing_key || '') && /may now be changed/.test(st1.j.signing_key), st1.text.slice(0, 160));
  const st2 = await status(step2, NEW);
  check('status, step 2: says it differs from the admin password', st2.code === 200 && /different from the admin password/.test(st2.j.signing_key || ''), st2.text.slice(0, 160));
  check('status, step 2: the old password no longer reads it', (await status(step2, OLD)).code === 401);
  const typo = mkEnv({ ADMIN_SECRET: OLD, SIGNING_SECRET: OLD + 'x' });
  const st1bad = await status(typo, OLD);
  check('status, step 1 mistyped: reads the same as step 2, and says what to do if the password was not changed', /different from the admin password/.test(st1bad.j.signing_key || '') && /set it again to the admin password/.test(st1bad.j.signing_key), st1bad.text.slice(0, 200));
  check('step 1 mistyped: a pass from before is refused (why the status is read right after the deploy)', !(await KINDS['a pass QR'].opens(typo, KINDS['a pass QR'].make(OLD))));
  const st3 = await status(step3, NEW);
  check('status, step 3: staff sign-ins have a key of their own', st3.j.staff_sign_ins === 'a key of their own', st3.text.slice(0, 200));
  const stBoth = await status(both, OLD);
  check('status: names (never values) of the more specific keys that are set', JSON.stringify(stBoth.j.also_set) === JSON.stringify(['SESSION_SECRET']), stBoth.text.slice(0, 200));
  check('status: no key and no part of a key is in any answer', [st0, st1, st2, st1bad, st3, stBoth].every(x => noKeyIn(x.text)));
  check('status: only these three fields', [st0, st1, st2, st3, stBoth].every(x => Object.keys(x.j).sort().join() === 'also_set,signing_key,staff_sign_ins'));
  const anon = await hit(before, '/api/admin/signing-keys');
  check('status: without the admin password it is refused', anon.status === 401 && noKeyIn(anon.text), anon.status);
  check('status: a desk sign-in does not open it', (await hit(before, '/api/admin/signing-keys', { cookie: KINDS['a staff sign-in'].make(OLD) })).status === 401);
}

// ---- scripts/signing-keys.mjs, the way the organiser reads that status ----
// The real script, run against the built worker over a real local connection. The password
// goes in at the prompt (piped here), never on the command line.
{
  const scriptPath = fileURLToPath(new URL('../signing-keys.mjs', import.meta.url));
  const serve = (env) => new Promise((resolve) => {
    const srv = http.createServer(async (req, res) => {
      const headers = { 'CF-Connecting-IP': '10.9.9.9' };
      if (req.headers.authorization) headers.Authorization = req.headers.authorization;
      const r = await worker.fetch(new Request('https://bharataiinnovation.com' + req.url, { method: req.method, headers }), env, ctx);
      res.writeHead(r.status, { 'Content-Type': r.headers.get('content-type') || 'text/plain' });
      res.end(await r.text());
    });
    srv.listen(0, '127.0.0.1', () => resolve(srv));   // any free port
  });
  const run = (argv, typed) => new Promise((resolve) => {
    const p = spawn(process.execPath, [scriptPath, ...argv], { stdio: ['pipe', 'pipe', 'pipe'] });
    let out = '', err = '';
    p.stdout.on('data', d => { out += d; }); p.stderr.on('data', d => { err += d; });
    p.on('close', (code) => resolve({ code, out, err }));
    p.stdin.end(typed);
  });
  const srvToday = await serve(before), srvStep1 = await serve(step1);
  const at = (srv) => ['--base', 'http://127.0.0.1:' + srv.address().port];
  const a = await run(at(srvToday), OLD + '\r\n');
  check('the script, today: prints that the key slot is not set', a.code === 0 && /Signing key:\s+not set/.test(a.out) && /Staff sign-ins:\s+the same key as passes/.test(a.out) && /Also set:\s+no other key/.test(a.out), a);
  check('the script: the password is in nothing it prints', !a.out.includes(OLD) && !a.err.includes(OLD));
  const b = await run(at(srvStep1), OLD + '\n');
  check('the script, step 1: prints that the admin password may now be changed', b.code === 0 && /the same as the admin password/.test(b.out) && /may now be changed/.test(b.out), b);
  const c = await run(at(srvToday), 'not-the-password\n');
  check('the script: a wrong password is said plainly, and nothing else', c.code === 2 && /not its admin password/.test(c.err) && c.out === '', c);
  const d = await run(at(srvToday), '\n');
  check('the script: no password, no request', d.code === 1 && /No password given/.test(d.err), d);
  const e = await run(['--base', 'http://example.org'], OLD + '\n');
  check('the script: refuses to send the password over plain http to another computer', e.code === 1 && /Only https/.test(e.err) && e.out === '', e);
  // The hidden prompt itself (a real terminal cannot be driven from a test): the script runs
  // with a stand-in keyboard that types, corrects one letter with Backspace, and presses Enter.
  const harness = [
    "import { EventEmitter } from 'node:events';",
    "const kb = new EventEmitter(); const raw = [];",
    "Object.assign(kb, { isTTY: true, setRawMode: (v) => { raw.push(v); }, resume() {}, pause() {}, setEncoding() {} });",
    "Object.defineProperty(process, 'stdin', { value: kb, configurable: true });",
    "let sent = '';",
    "globalThis.fetch = async (u, o) => { sent = o.headers.Authorization; return new Response(JSON.stringify({ signing_key: 'not set: test', staff_sign_ins: 'the same key as passes', also_set: [] }), { status: 200 }); };",
    "process.argv = [process.argv[0], 'signing-keys.mjs', '--base', 'http://127.0.0.1:1'];",
    // It types once the prompt listens, not after a fixed wait: a slow computer took longer than that to load the script.
    "kb.on('newListener', (ev) => { if (ev === 'data') setTimeout(() => { kb.emit('data', 'Zq7'); kb.emit('data', '\\b'); kb.emit('data', 'kX9m'); kb.emit('data', 'W2\\r'); }, 10); });",
    "await import(" + JSON.stringify(new URL('../signing-keys.mjs', import.meta.url).href) + ");",
    "console.log('SENT_OK=' + (sent === 'Bearer ZqkX9mW2') + ' RAW=' + raw.join(','));",
  ].join('\n');
  const t = await new Promise((resolve) => {
    const p = spawn(process.execPath, ['--input-type=module', '-e', harness], { stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '', err = '';
    p.stdout.on('data', d => { out += d; }); p.stderr.on('data', d => { err += d; });
    p.on('close', (code) => resolve({ code, out, err }));
  });
  check('the script, typed at the prompt: what was typed (with one correction) is what is sent', t.code === 0 && /SENT_OK=true/.test(t.out), t);
  check('the script, typed at the prompt: the keyboard is put back as it was', /RAW=true,false/.test(t.out), t.out.slice(-80));
  check('the script, typed at the prompt: nothing typed is shown', !/Zq|kX9m|W2/.test(t.out.replace(/SENT_OK.*$/m, '')) && /nothing is shown while you type/.test(t.out), t.out.slice(0, 200));
  srvToday.close(); srvStep1.close();
  const src = readFileSync(scriptPath, 'utf8');
  check('the script only reads: one request, and no write method', (src.match(/\bfetch\(/g) || []).length === 1 && !/method:/.test(src) && !/wrangler[^\n]*execute|spawn|exec\(/.test(src.replace(/^\s*\/\/.*$/gm, '')));
  check('the script never takes the password from the command line or the environment', !/process\.env/.test(src) && !/--password|--secret|--token/.test(src));
}

// ---- the source: no line signs with the admin password alone ----
// Every line of server code that reads ADMIN_SECRET either offers SIGNING_SECRET first, or is
// one of the places where the admin password is what is being checked (the Admin sign-in, the
// scheduler's door, the scheduler signing in to Admin for a paced send), or is a spare
// fallback behind a chain that already ends in both.
const srcRoot = new URL('../../src/', import.meta.url);
const files = ['index.tsx', ...readdirSync(new URL('routes/', srcRoot)).filter(f => f.endsWith('.ts')).map(f => 'routes/' + f)];
const ALLOWED = [
  /^\s*ADMIN_SECRET\?: string$/,
  /^\s*const expected = c\.env\.ADMIN_SECRET \|\| ''$/,
  /^\s*const want = String\(c\.env\.CRON_SECRET \|\| c\.env\.ADMIN_SECRET \|\| ''\)$/,
  /attendeeSessionSecret\(c\) \|\| String\(c\.env\?\.ADMIN_SECRET \|\| ''\)/,
  /^\s*: sign === v\('ADMIN_SECRET'\) \? '/,   // the status route: a comparison, nothing is signed
];
const alone = [];
let chains = 0;
for (const f of files) {
  const lines = readFileSync(new URL(f, srcRoot), 'utf8').split(/\r?\n/);
  lines.forEach((l, i) => {
    if (!/ADMIN_SECRET/.test(l) || /^\s*(\/\/|\*)/.test(l)) return;
    const code = l.replace(/\/\/.*$/, '');
    if (!/ADMIN_SECRET/.test(code)) return;
    if (/SIGNING_SECRET/.test(code)) { chains++; if (code.indexOf('SIGNING_SECRET') > code.indexOf('ADMIN_SECRET')) alone.push(f + ':' + (i + 1) + ' (the key slot comes after the admin password)'); return; }
    if (ALLOWED.some(re => re.test(code))) return;
    if (/^\s*const secret = String\(c\.env\?\.ADMIN_SECRET \|\| ''\)$/.test(code) && /async function tickCampaigns\(/.test(lines[i - 1] || '')) return;
    alone.push(f + ':' + (i + 1) + ' ' + l.trim().slice(0, 90));
  });
}
check('no line of server code signs with the admin password alone', alone.length === 0, alone.slice(0, 6).join(' | '));
check('the key slot sits in every chain that ended in the admin password (15 lines)', chains === 15, 'found ' + chains);

console.log(fails ? `\n${fails} check(s) failed` : '\nall signing-secret checks passed');
process.exit(fails ? 1 : 0);
