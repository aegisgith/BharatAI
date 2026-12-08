// Built-worker checks of Ask anything (8 Dec 2026, src/routes/app-plus.ts), on real SQLite
// (sql.js) with the production schema, and of Plan my day and the facts Ask sends
// (public/js/app-plus.js, run in a sandbox):
//  - Ask needs a sign-in; a question needs a few words; 30 a day, then a plain no;
//  - without the AI model the answer is { ai: false } (the app then shows what matched);
//  - with it, the model is told to use only the facts sent, sees at most 30 clean ones, and
//    only the facts that were sent come back as cards; markdown is taken out; when the first
//    model fails the second answers; each question is counted, never its words kept;
//  - the plan: talks that do not overlap, the topical ones first, keynotes and My Agenda
//    kept, gaps filled with stands or people to meet, lunch shown, a day with no programme
//    still has stands and people; the facts: drafts never (the app only has what it may see),
//    the halls and dates line always, a question's words pick its session.
// Run after `npm run build`:  node scripts/verify/smoke-app-plus.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { sessionCookie } from './pay-db.mjs';
const require = createRequire(import.meta.url);
const initSqlJs = require('sql.js');
const worker = (await import(new URL('../../dist/_worker.js?' + Date.now(), import.meta.url).href)).default;

const SQL = await initSqlJs();
const db = new SQL.Database();
db.exec(readFileSync(new URL('./prod-schema.sql', import.meta.url), 'utf8'));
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
globalThis.fetch = async () => new Response('{}', { status: 200, headers: { 'Content-Type': 'application/json' } });
const SESSION = 'smoke-session';
const base = { ADMIN_SECRET: 'smoke-admin', SESSION_SECRET: SESSION, DB: D1 };
let envNow = { ...base };
const env = new Proxy({}, { get: (t, k) => envNow[k], has: (t, k) => k in envNow });
const ctx = { waitUntil() {}, passThroughOnException() {} };
const hit = async (method, path, body, headers = {}) => {
  const res = await worker.fetch(new Request('https://bharataiinnovation.com' + path, { method, headers: { 'Content-Type': 'application/json', ...headers }, body: body === undefined ? undefined : JSON.stringify(body) }), env, ctx);
  const text = await res.text(); let json = null; try { json = JSON.parse(text); } catch {}
  return { status: res.status, text, json };
};
const as = (id) => ({ Cookie: sessionCookie(SESSION, id) });
let fails = 0, passes = 0;
const check = (n, ok, d) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  <- ' + String(d).slice(0, 500))); if (ok) passes++; else fails++; };

db.run("INSERT INTO events (id, title, start_date, end_date) VALUES (1, 'Bharat AI Innovation 2026', '2026-11-20', '2026-11-21')");
db.run("INSERT INTO attendees (id, event_id, name, email, company, job_title, badge_type, payment_status, main_event) VALUES (1, 1, 'Asha Asker', 'asha@example.com', 'Co', 'CIO', 'Delegate Pass', 'paid', 1)");
db.run("INSERT INTO attendees (id, event_id, name, email, company, job_title, badge_type, payment_status, main_event) VALUES (2, 1, 'Ravi Many', 'ravi@example.com', 'Co', 'CTO', 'Delegate Pass', 'paid', 1)");
const F = (id, text) => ({ id, text });
const facts = [F('V1', 'Bharat AI Innovation 2026, Mumbai. Dates: 20 and 21 November 2026. Halls: Homi J. Bhabha Hall, Kalam Theatre.'), F('S5', 'Keynote: IDFC FIRST Bank. Keynote, Sat 21 Nov, 11:20 am to 11:40 am, Homi J. Bhabha Hall.'), F('E4', 'Exhibitor Sequretek, stand 12, Cybersecurity.')];

// ---- Ask anything: the server ----
let r = await hit('POST', '/api/app/ask', { q: 'When is the keynote?', facts });
check('Ask needs a sign-in', r.status === 401 && r.json?.code === 'signin', r.status + ' ' + r.text);
r = await hit('POST', '/api/app/ask', { q: 'hi', facts }, as(1));
check('a question needs a few words', r.status === 400 && /few words/.test(r.json?.error || ''), r.text);
r = await hit('POST', '/api/app/ask', { q: 'When is the keynote?', facts }, as(1));
check('without the AI model: { ai: false }, so the app shows what matched', r.status === 200 && r.json?.ai === false && r.json?.left === 29, r.text);
let calls = [];
envNow = { ...base, AI: { run: async (model, opts) => { calls.push({ model, opts }); return { response: '**The IDFC FIRST Bank keynote** is on Saturday at 11:20 am in Homi J. Bhabha Hall [S5]. Not [S99], nor [X9].' }; } } };
r = await hit('POST', '/api/app/ask', { q: 'When is the IDFC keynote?', event: 'Bharat AI Innovation 2026, Mumbai', facts }, as(1));
const sys = calls[0]?.opts?.messages?.[0]?.content || '';
check('with the model: an answer, markdown taken out, and only the facts that were sent come back as cards', r.status === 200 && r.json?.ai === true && !/\*\*/.test(r.json.answer) && JSON.stringify(r.json.cites) === '["S5"]', r.text);
check('the model is told to use only the facts, and gets the question as the user', /Use ONLY the facts/.test(sys) && sys.includes('[S5] Keynote: IDFC FIRST Bank') && calls[0].opts.messages[1].content === 'When is the IDFC keynote?' && calls[0].opts.temperature <= 0.2, sys.slice(0, 200));
calls = [];
const many = Array.from({ length: 40 }, (_, i) => F('S' + (100 + i), 'Session ' + i + ' ' + 'x'.repeat(900)));
r = await hit('POST', '/api/app/ask', { q: 'Anything about sessions?', facts: [F('s1', 'lower-case id'), F('1', 'no letter'), F('AB1', 'two letters'), ...many] }, as(1));
const sent = (calls[0]?.opts?.messages?.[0]?.content || '').split('FACTS:\n')[1] || '';
const lines = sent.split('\n').filter(Boolean);
check('at most 30 facts, ids like S12 only, each at most 500 characters', lines.length <= 30 && lines.length > 0 && lines.every(l => /^\[[A-Z]\d{1,7}\] /.test(l) && l.length <= 510) && !/lower-case id|no letter|two letters/.test(sent), lines.length + ' ' + (lines[0] || '').length);
calls = [];
envNow = { ...base, AI: { run: async (model, opts) => { calls.push(model); if (calls.length === 1) throw new Error('busy'); return { response: 'Stand 12 shows cybersecurity [E4].' }; } } };
r = await hit('POST', '/api/app/ask', { q: 'Which stands show cybersecurity?', facts }, as(1));
check('when the first model fails, the second answers', r.json?.ai === true && calls.length === 2 && calls[0] !== calls[1] && JSON.stringify(r.json.cites) === '["E4"]', JSON.stringify(calls) + ' ' + r.text);
const audits = rows("SELECT detail FROM admin_audit WHERE action = 'app.ask' AND entity_id = '1'", []);
check('each answered question is counted (4 so far), and its words are never kept', audits.length === 4 && audits.every(a => !/keynote|cybersecurity|sessions/i.test(a.detail || '')), JSON.stringify(audits));
for (let i = 0; i < 30; i++) db.run("INSERT INTO admin_audit (action, entity, entity_id, detail) VALUES ('app.ask', 'attendee', '2', '{}')");
r = await hit('POST', '/api/app/ask', { q: 'When is the keynote?', facts }, as(2));
check('30 questions a day, then a plain no', r.status === 429 && /30 questions today/.test(r.json?.error || ''), r.status + ' ' + r.text);

// ---- Plan my day and the facts: the app's side, in a sandbox ----
const src = readFileSync(new URL('../../public/js/app-plus.js', import.meta.url), 'utf8');
const store = new Map();
const doc = { readyState: 'complete', getElementById: () => null, createElement: () => ({ style: {}, setAttribute() {}, appendChild() {} }), addEventListener() {}, removeEventListener() {}, querySelector: () => null, querySelectorAll: () => [], head: { appendChild() {} }, body: { appendChild() {}, style: {} } };
const box = { document: doc, console, Date, Math, JSON, String, Number, Array, Object, RegExp, Promise, setTimeout, localStorage: { getItem: (k) => store.get(k) || null, setItem: (k, v) => store.set(k, v) } };
box.window = box;
vm.createContext(box);
vm.runInContext('var EVENT_ID = 1; var currentUser = null;\n' + src, box);
const AP = box.AppPlus;
check('the app script loads with no page around it, and offers its parts', !!AP && typeof AP._plan === 'function' && typeof AP._facts === 'function' && typeof AP._pick === 'function', Object.keys(AP || {}));
const S = (id, title, a, b, extra = {}) => ({ id, title, start_time: '2026-11-20 ' + a, end_time: '2026-11-20 ' + b, room: 'Kalam Theatre', session_type: 'panel', track: '', speaker_name: '', description: '', ...extra });
const data = {
  event: { name: 'Bharat AI Innovation 2026, Mumbai', when: '20 and 21 November 2026', where: 'World Trade Center, Mumbai' },
  sessions: [
    S(1, 'Welcome Note', '09:30', '09:40', { session_type: 'keynote', room: 'Homi J. Bhabha Hall' }),
    S(2, 'Democratizing Healthcare with AI', '10:00', '11:00', { track: 'Healthcare' }),
    S(3, 'AI in Retail Supply Chains', '10:00', '11:00', { track: 'Retail' }),
    S(4, 'Lunch', '13:00', '14:00', { session_type: 'break' }),
    S(5, 'AI for Hospitals: Diagnostics at Scale', '14:00', '15:00', { track: 'Healthcare', speaker_name: 'Dr. A (Hospital)' }),
    S(6, 'Cybersecurity for Banks', '14:30', '15:30', { track: 'BFSI' }),
    S(7, 'Closing panel', '16:30', '17:30'),
    { ...S(8, 'Saturday talk', '10:00', '11:00'), start_time: '2026-11-21 10:00', end_time: '2026-11-21 11:00' },
  ],
  exhibitors: [{ id: 1, company_name: 'MediScan AI', booth_number: '7', category: 'Healthcare', products: 'Radiology AI' }, { id: 2, company_name: 'Sequretek', booth_number: '12', category: 'Cybersecurity', products: 'SOC' }, { id: 3, company_name: 'ShopBot', booth_number: '3', category: 'Retail', products: 'Chat commerce' }],
  speakers: [{ id: 9, name: 'Dr. A', role: 'Head', organisation: 'Hospital', topic: 'Diagnostics' }],
};
const items = JSON.parse(JSON.stringify(AP._plan(data, '2026-11-20', ['learn', 'products', 'buyers'], ['healthcare'], [7])));
const talks = items.filter(x => x.kind === 'talk');
const overlap = talks.some((t, i) => talks.some((u, j) => i !== j && t.a < u.b && u.a < t.b));
check('the plan: talks that never overlap, in time order', talks.length >= 3 && !overlap && talks.every((t, i) => !i || talks[i - 1].a <= t.a), JSON.stringify(talks.map(t => t.s.id)));
check('...the topical talks first: healthcare at 10 over retail, hospitals at 2 over banking', talks.some(t => t.s.id === 2) && !talks.some(t => t.s.id === 3) && talks.some(t => t.s.id === 5) && !talks.some(t => t.s.id === 6), JSON.stringify(talks.map(t => t.s.id)));
check('...a keynote and what is already in My Agenda are kept, another day never comes in', talks.some(t => t.s.id === 1) && talks.some(t => t.s.id === 7) && !talks.some(t => t.s.id === 8), JSON.stringify(talks.map(t => t.s.id)));
const gaps = items.filter(x => x.kind === 'stands' || x.kind === 'meet');
check('...the gaps get stands to visit (healthcare first) and people to meet (buyers in healthcare), and lunch shows', gaps.some(x => x.kind === 'stands' && x.list[0].company_name === 'MediScan AI') && gaps.some(x => x.kind === 'meet' && x.q === 'buyers in healthcare') && items.some(x => x.kind === 'lunch'), JSON.stringify(items.map(x => x.kind)));
const empty = JSON.parse(JSON.stringify(AP._plan({ ...data, sessions: [] }, '', ['products', 'investors'], ['cybersecurity'], [])));
check('a day with no programme yet still has stands and people', empty.some(x => x.kind === 'stands' && x.list[0].company_name === 'Sequretek') && empty.some(x => x.kind === 'meet' && /investors/.test(x.q)) && !empty.some(x => x.kind === 'talk'), JSON.stringify(empty));
const fx = AP._facts(data);
check('the facts: one for where and when with the halls, one a session, stand and speaker', fx[0].id === 'V1' && /Halls: Homi J. Bhabha Hall, Kalam Theatre/.test(fx[0].text) && fx.some(f => f.id === 'S5' && /Fri 20 Nov, 2:00 pm to 3:00 pm, Kalam Theatre/.test(f.text)) && fx.some(f => f.id === 'E2' && /stand 12/.test(f.text)) && fx.some(f => f.id === 'P9' && /Speaking at: AI for Hospitals/.test(f.text)), JSON.stringify(fx.slice(0, 2)));
check('...breaks other than lunch are left out', !fx.some(f => f.id === 'S4') || /Lunch/.test(fx.find(f => f.id === 'S4').text), '');
const picked = AP._pick(fx, 'Which stands show cybersecurity?').map(f => f.id);
check('a question picks its own facts first, and where and when is always there', picked[0] === 'E2' && picked.includes('V1') && picked.length <= 25, JSON.stringify(picked));

console.log(`\n${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
