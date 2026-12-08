// Integration: Delhi 2027's segments (8 Dec 2026) through the WHOLE built worker on real
// SQLite (conference-world.mjs). Anyone may read the list, without email, mobile, notes or
// anyone unconfirmed; Admin may read everything, save one segment (a save from an older copy
// refused), add from the ready-made list or a new one, remove, reorder; the invitation's
// words; every write in the audit; /exhibition drawn from the list at once, escaped, and
// as built when the live pages are off; a broken value never breaks the page.
// Run after `npm run build`:  node scripts/verify/smoke-segments.mjs
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { makeWorld, ROOT } from './conference-world.mjs';

let fails = 0, passes = 0;
const check = (n, ok, d = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  <- ' + (typeof d === 'string' ? d : JSON.stringify(d)).slice(0, 400))); if (ok) passes++; else fails++; };
const anon = { admin: false };
const W = await makeWorld({ migrated: true });
const page = readFileSync(join(ROOT, 'public', 'exhibition.html'), 'utf8').replace(/^﻿/, '');
const before = W.env.ASSETS;
W.env.ASSETS = { fetch: async (req) => {
  const u = new URL(req.url);
  if (u.pathname === '/exhibition') return new Response(page, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  if (u.pathname === '/exhibition.html') return new Response('', { status: 308, headers: { Location: '/exhibition' } });
  return before ? before.fetch(req) : new Response('not here', { status: 404 });
} };
const block = (html) => html.slice(html.indexOf('<!-- segments:start'), html.indexOf('<!-- segments:end'));

// ---- anyone ----
let r = await W.call('GET', '/api/segments', undefined, anon);
check('anyone may read the list, kept a minute', r.status === 200 && r.headers.get('cache-control') === 'public, max-age=60', r.status);
check('nothing saved yet: the ready-made 19, in two groups', r.json.segments.length === 19 && r.json.groups.map((g) => g.key).join() === 'sector,pavilion', r.json.segments.length);
r = await W.call('GET', '/api/admin/segments', undefined, anon);
check('Admin’s list needs the password', r.status === 401, r.status);

// ---- Admin reads ----
r = await W.call('GET', '/api/admin/segments');
check('Admin reads the list, marked as not saved yet, with the ready-made list and the labels', r.status === 200 && r.json.stored === false && r.json.segments.length === 19 && r.json.ready_made.length === 19 && r.json.labels.person_status.confirmed === 'Confirmed', r.status);
const health = r.json.segments.find((s) => s.id === 'health');
check('Health & Life Sciences is a sector with both lines', health && health.group === 'sector' && /Hospitals/.test(health.line) && /Public health/.test(health.gov));

// ---- Admin saves a sector ----
const saved = { ...health, focus: true, people: [
  { role: 'chair', side: 'government', name: 'Shri A. B. Rao', title: 'Former Secretary, Government of India', org: '', email: 'ab.rao@example.test', mobile: '+91 98200 11111', status: 'confirmed', show: true, note: 'Met him in Pune' },
  { role: 'cochair', side: 'industry', name: 'Ms. C. D. Shah', title: 'Managing Director', org: 'Example Hospitals', email: 'cd@example.test', status: 'invited', show: true },
  { role: 'chair', side: 'government', name: 'Dr. E. F. Gill', status: 'confirmed', show: false },
], events: [
  { kind: 'roundtable', where: 'campus', title: 'AI in district hospitals', date: '2027-02-12', place: 'IIT Delhi', status: 'planned' },
  { kind: 'panel', where: 'delhi', title: 'Health AI that scales', status: 'idea' },
] };
r = await W.call('PUT', '/api/admin/segments/health', { segment: saved, rev: 0 });
check('saved: two chairs, a co-chair, two events, revision 1', r.status === 200 && r.json.segment.people.length === 3 && r.json.segment.events.length === 2 && r.json.segment.rev === 1 && r.json.segment.focus === true, r.json);
const row = W.rows("SELECT value FROM app_settings WHERE key = 'segments'")[0];
check('kept in app settings, the whole list', row && JSON.parse(row.value).segments.length === 19);
r = await W.call('PUT', '/api/admin/segments/health', { segment: { ...saved, name: 'Old copy' }, rev: 0 });
check('a save from an older copy is refused, with who to ask and the current copy', r.status === 409 && /Someone else saved Health & Life Sciences a moment ago/.test(r.json.error) && r.json.segment.rev === 1, r.json);
r = await W.call('PUT', '/api/admin/segments/health', { segment: { ...saved, name: '' }, rev: 1 });
check('a segment needs a name', r.status === 400 && r.json.error === 'A segment needs a name.', r.json);
r = await W.call('PUT', '/api/admin/segments/nope', { segment: saved, rev: 0 });
check('a segment that is gone says so', r.status === 404 && /no longer on the list/.test(r.json.error));

// ---- what anyone sees now ----
r = await W.call('GET', '/api/segments', undefined, anon);
const pubHealth = r.json.segments.find((s) => s.id === 'health');
check('public: only the confirmed chair who is ticked for the website', pubHealth.chairs.length === 1 && pubHealth.chairs[0].name === 'Shri A. B. Rao' && pubHealth.chairs[0].role === 'Chair', pubHealth.chairs);
check('public: no email, mobile, note, the invited co-chair, the unticked chair or the events', !/example\.test|98200|Pune|C\. D\. Shah|E\. F\. Gill|district hospitals|"status"|"focus"/.test(r.text), r.text.slice(0, 300));

// ---- the invitation ----
const pid = W.rows("SELECT value FROM app_settings WHERE key = 'segments'").map((x) => JSON.parse(x.value).segments.find((s) => s.id === 'health').people.find((p) => p.role === 'cochair').id)[0];
r = await W.call('GET', '/api/admin/segments/health/letter/' + pid);
check('the invitation’s words for the co-chair, to her address', r.status === 200 && r.json.to === 'cd@example.test' && r.json.subject === 'Invitation to co-chair the Health & Life Sciences segment at Bharat AI Innovation, Delhi 2027' && /^Dear Ms\. C\. D\. Shah,/.test(r.json.body) && /28 and 29 July 2027/.test(r.json.body), r.json);
r = await W.call('GET', '/api/admin/segments/health/letter/unsaved');
check('...only for someone saved', r.status === 404 && /Save the segment first/.test(r.json.error));
r = await W.call('GET', '/api/admin/segments/health/letter/' + pid, undefined, anon);
check('...and only for the team', r.status === 401);

// ---- add, remove, reorder ----
r = await W.call('POST', '/api/admin/segments', { add: [{ name: 'Pharma & Medical <Devices>', line: 'Drugs, devices' }] });
check('a new segment, its id from its name', r.status === 200 && r.json.added[0] === 'pharma-and-medical-devices' && r.json.segments.length === 20, r.json);
r = await W.call('POST', '/api/admin/segments', { add: [{ name: 'Pharma & Medical <Devices>' }] });
check('the same name again gets its own id', r.status === 200 && r.json.added[0] === 'pharma-and-medical-devices-2', r.json.added);
r = await W.call('POST', '/api/admin/segments', { ready: ['health'] });
check('a ready-made segment already on the list is not added twice', r.status === 400 && /already on the list/.test(r.json.error));
r = await W.call('DELETE', '/api/admin/segments/generative-ai');
check('removed', r.status === 200 && !r.json.segments.some((s) => s.id === 'generative-ai'));
r = await W.call('POST', '/api/admin/segments', { ready: ['generative-ai'] });
check('...and back from the ready-made list, at the end', r.status === 200 && r.json.segments[r.json.segments.length - 1].id === 'generative-ai');
r = await W.call('POST', '/api/admin/segments/order', { ids: ['generative-ai', 'health'] });
check('reordered: those named first, the rest in their order', r.status === 200 && r.json.segments.slice(0, 3).map((s) => s.id).join() === 'generative-ai,health,banking-finance', r.json.segments.slice(0, 3).map((s) => s.id));
const audit = W.rows("SELECT action, entity_id, actor FROM admin_audit WHERE action LIKE 'segments.%' ORDER BY id");
check('every write is in the audit, with who did it', audit.map((a) => a.action).join() === 'segments.save,segments.add,segments.add,segments.remove,segments.add,segments.order' && audit.every((a) => a.actor === 'Harness'), audit);

// ---- the website ----
r = await W.call('GET', '/exhibition', undefined, anon);
const b1 = block(r.text);
check('/exhibition is drawn from the list at once', r.status === 200 && r.headers.get('x-site-live') === 'live' && b1.includes('id="segment-pharma-and-medical-devices"'), [r.status, r.headers.get('x-site-live')]);
check('...in the order Admin set: Generative AI first among the pavilions’ cards, Health first among the sectors', b1.indexOf('id="segment-health"') < b1.indexOf('id="segment-banking-finance"') && b1.indexOf('id="segment-generative-ai"') < b1.indexOf('id="segment-cloud-compute"'));
check('...the confirmed chair shows, the invited co-chair does not', b1.includes('<li><b>Chair:</b> Shri A. B. Rao, Former Secretary, Government of India</li>') && !b1.includes('C. D. Shah') && !b1.includes('E. F. Gill'));
check('...a name typed with markup is escaped', b1.includes('Pharma &amp; Medical &lt;Devices&gt;') && !b1.includes('<Devices>'));
check('...no address, mobile or note anywhere on the page', !/example\.test|98200 11111|Met him/.test(r.text));
check('...the page keeps its shell and its other live blocks', r.text.includes('<title>') && r.text.includes('<!-- exhibitors:start') && r.text.includes('</html>') && !/undefined|NaN|\[object/.test(b1));

W.db.run("UPDATE app_settings SET value = '{broken' WHERE key = 'segments'");
r = await W.call('GET', '/exhibition', undefined, anon);
check('a broken value: the ready-made list, never a broken page', r.status === 200 && block(r.text) === block(page), [r.status, block(r.text).length, block(page).length]);
r = await W.call('GET', '/api/segments', undefined, anon);
check('...and the same from the list', r.status === 200 && r.json.segments.length === 19);

W.db.run("INSERT INTO app_settings (key, value) VALUES ('site_live_pages', 'off')");
r = await W.call('GET', '/exhibition', undefined, anon);
check('live pages off: /exhibition as built', r.status === 200 && r.text === page && r.headers.get('x-site-live') === 'static', r.headers.get('x-site-live'));

console.log(`\n${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
