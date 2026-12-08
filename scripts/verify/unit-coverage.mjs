// Admin -> Conference -> Coverage (8 Dec 2026), each rule alone, in a sandbox (no browser).
// public/static/conference-coverage.js decides which business functions, industries and
// ministries the programme covers. The lists hold together (every ministry's full name is
// its own and no other's; the ready-made sessions name only real items and, all added,
// cover everything); a published session's words make a function or an industry covered;
// a draft or a team note's "Covers:" line only planned; a ministry counts from a speaker
// who works there or its own name in the words, never from a scheme or a court named as a
// topic; breaks never count; the false friends found on Mumbai's programme stay out
// ("Xtant dot tech", "Cyber Defence", model "training", "Building"); the suggestion form
// keeps ministries out of the title and the description; the drawing escapes what it shows.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const src = readFileSync(new URL('../../public/static/conference-coverage.js', import.meta.url), 'utf8');
const box = { window: {}, document: { getElementById: () => ({}), createElement: () => ({}), head: { appendChild() {} } } };
box.window.document = box.document;
vm.runInNewContext(src, box);
const C = box.window.ConfCoverage, L = C._lists;
let fails = 0, passes = 0;
const check = (n, ok, d) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  <- ' + String(typeof d === 'string' ? d : JSON.stringify(d)).slice(0, 300))); if (ok) passes++; else fails++; };

// ---- the lists ----
check('14 business functions, 23 industries, 50 ministries and departments', L.functions.length === 14 && L.industries.length === 23 && L.ministries.length === 50, [L.functions.length, L.industries.length, L.ministries.length]);
const own = [], cross = [];
for (const m of L.ministries) {
  const t = m[3].toLowerCase();
  if (!m[2].test(t)) own.push(m[0]);
  for (const o of L.ministries) if (o !== m && o[2].test(t)) cross.push(m[0] + '->' + o[0]);
}
check('every ministry\'s full name counts for it', own.length === 0, own);
check('and for no other ministry', cross.length === 0, cross);
const chips = [...L.functions, ...L.industries, ...L.ministries].map(x => x[1].toLowerCase());
check('no two chips share a name (the Education industry and the Education ministry differ)', new Set(chips).size === chips.length, chips.filter((c, i) => chips.indexOf(c) !== i));
const keys = new Set([...L.functions.map(x => 'f:' + x[0]), ...L.industries.map(x => 'i:' + x[0]), ...L.ministries.map(x => 'm:' + x[0])]);
const unknown = [], covered = new Set();
for (const p of L.plan) for (const k of L.keysOf(p)) { if (!keys.has(k)) unknown.push(k); covered.add(k); }
check('the ready-made sessions name only items on the lists', unknown.length === 0, unknown);
check('all of them together cover every function, industry and ministry', [...keys].every(k => covered.has(k)), [...keys].filter(k => !covered.has(k)));
const named = L.plan.filter(p => /ministry of|ministries of|department of|aayog|meity|dpiit/i.test(p.t + ' ' + p.d + ' ' + p.track)).map(p => p.t);
check('no ready-made title, description or track names a ministry', named.length === 0, named);

// ---- counting ----
let id = 0;
const S = (o) => ({ id: ++id, title: '', description: '', track: '', session_type: 'panel', status: 'published', note: '', start_time: '2027-07-28 10:00', end_time: '2027-07-28 11:00', room: 'Homi J. Bhabha Hall', links: [], ...o });
const state = (d, k) => C.analyse(d).res[k].state;
const sp = [{ id: 1, name: 'Shri A. Kumar', role: 'Joint Secretary', organisation: 'Ministry of Electronics and Information Technology' },
  { id: 2, name: 'Ankit Kumar', role: 'Founder and CEO', organisation: 'Xtant dot tech' },
  { id: 3, name: 'Smt. Aditi Rao', role: 'Minister of Women and Child Development', organisation: 'Government of Maharashtra' }];
const d1 = { speakers: sp, sessions: [
  S({ title: 'AI in Banking: Lending and Fraud', links: [{ speaker_id: 1 }] }),
  S({ title: 'Networking Lunch about insurance', session_type: 'break' }),
  S({ title: 'Travel and tourism with AI', status: 'draft' }),
  S({ title: 'Startups pitch', note: 'Waiting for one panellist\nCovers: Textiles and apparel; Ministry of Textiles; Cybersecurity' }),
  S({ title: 'Innovation Talk: Envista Cyber Defence', description: 'Building enterprise AI with model training at scale', links: [{ speaker_id: 2 }] }),
  S({ title: 'Aadhaar, ONDC and ABDM: India\'s rails', description: 'The Supreme Court on climate change' }),
  S({ title: 'Keynote', links: [{ speaker_id: 3 }] }),
  S({ title: 'Panel', others: 'Dr. B. Rao (ICMR-NIRDH), Moderator' }),
] };
check('a published session\'s words make an industry covered', state(d1, 'i:banking') === 'ok');
check('a speaker who works there makes a ministry covered', state(d1, 'm:meity') === 'ok');
const hit = C.analyse(d1).res['m:meity'].hits[0];
check('and the screen is told who: their role and organisation', hit.why === 'speaker' && /Joint Secretary, Ministry of Electronics/.test(hit.who), hit);
check('a break never counts', state(d1, 'i:insurance') === 'gap');
check('a draft only plans', state(d1, 'i:travel') === 'plan');
check('a team note\'s "Covers:" line plans a function, an industry and a ministry', state(d1, 'f:security') !== 'gap' && state(d1, 'i:textiles') === 'plan' && state(d1, 'm:textiles') === 'plan');
check('"Xtant dot tech" is not the Department of Telecom', state(d1, 'm:telecom') === 'gap');
check('"Cyber Defence" in a name is cybersecurity, not the defence industry', state(d1, 'i:defence') === 'gap' && state(d1, 'f:security') === 'ok');
check('model "training" is not staff training, and "Building" is not real estate', state(d1, 'f:skilling') === 'gap' && state(d1, 'i:realestate') === 'gap');
check('Aadhaar, ONDC, ABDM and the Supreme Court named as topics count no ministry', ['m:meity', 'm:commerce', 'm:health', 'm:law', 'm:environment'].every(k => C.analyse({ speakers: [], sessions: [d1.sessions[5]] }).res[k].state === 'gap'));
check('a state minister counts for the states and for that subject', state(d1, 'm:states') === 'ok' && state(d1, 'm:wcd') === 'ok');
check('a name typed in the one box counts too (ICMR is Health)', state(d1, 'm:health') === 'ok');
const d2 = { speakers: [], sessions: [S({ title: 'Keynote from the Ministry of Power', status: 'published' })] };
check('a ministry named in a published title is covered', state(d2, 'm:power') === 'ok');
const g = C.analyse(d1).groups;
check('each group counts covered, planned and missing', g.every(G => G.ok + G.plan + G.gap === G.total), g.map(G => [G.ok, G.plan, G.gap, G.total]));

// ---- the ready-made sessions ----
const a0 = C.analyse({ speakers: [], sessions: [] });
check('an empty programme: everything missing, every ready-made session offered, most gaps first', a0.gaps === keys.size && a0.plan.length === L.plan.length && a0.plan.every((x, i, all) => !i || all[i - 1].fills.length >= x.fills.length), [a0.gaps, a0.plan.length]);
const p0 = C.preset(0);
check('"Add as a draft" fills the title, type, description, track and a team note, ticked as a draft', p0.title === L.plan[0].t && p0.type === 'panel' && p0.description === L.plan[0].d && p0.draft === true && /^Covers: /.test(p0.note) && /Speakers to invite from: /.test(p0.note), p0);
check('the note names ministries in full and says to name them in the title only once they confirm', /Ministry of Personnel, Public Grievances and Pensions/.test(p0.note) && /only once they confirm/.test(p0.note), p0.note);
const all = { speakers: [], sessions: L.plan.map((p, i) => { const r = C.preset(i); return S({ title: r.title, description: r.description, track: r.track, session_type: r.type, status: 'draft', note: r.note }); }) };
const aa = C.analyse(all);
check('all of them added as drafts: nothing missing, nothing left to suggest', aa.gaps === 0 && aa.plan.length === 0, [aa.gaps, aa.plan.length]);
check('and nothing is green until a session is published or someone from the ministry is on it', aa.groups.every(G => G.ok === 0 || G.g !== 'm'), aa.groups.map(G => G.ok));
const one = C.analyse({ speakers: [], sessions: [S({ title: L.plan[0].t })] });
check('a ready-made session already on the programme is not offered again', !one.plan.some(x => x.i === 0));
check('an unknown suggestion number gives nothing', C.preset(999) === null);

// ---- the drawing and the download ----
const evil = { speakers: [], sessions: [S({ title: '<img src=x onerror=alert(1)> AI in Telecom' })] };
const html = C.view(evil, { open: 'i:telecom' });
check('the view escapes what it shows', !/<img src=x/.test(html) && /&lt;img src=x/.test(html));
check('the view has the three groups, the sessions that fill the gaps and the download', /Business functions/.test(html) && /Industries/.test(html) && /Ministries and departments/.test(html) && /Sessions that fill the gaps/.test(html) && /data-cm="cov-csv"/.test(html));
check('an open chip shows the session that counts and how', /counted from the session’s words/.test(html) && /data-cm="edit-session"/.test(html));
const rows = C.rows(d1);
check('the download has a row per item with its status and sessions', rows.length === 1 + keys.size && rows[0].join('|') === 'Group|Name|Status|Sessions that count|How it counts' && rows.some(r => r[1] === 'Banking and financial services' && r[2] === 'Covered' && /AI in Banking/.test(r[3])), rows.slice(0, 3));

console.log(`\n${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
