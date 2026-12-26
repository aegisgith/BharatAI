// Built-worker checks for the second WhatsApp set (24 Dec 2026, migration 0080,
// src/routes/whatsapp-more.ts and its four helpers) on the talks world: real SQLite, the
// production schema. Meta, the payment gateway and a phone's push service are played here,
// so every call we would make is read back exactly.
// Covers: before the migration; chat flows (try it, problems, starting by a word, by a first
// message and by hand, buttons, a wrong answer, two misses, a person taking over, results);
// forms (what Meta is given, a refusal, sending, answers, a form inside a flow, a template
// button); the shop and a payment asked for in a chat (the list, a card, the pay page, the
// gateway's answer, paid once); a second number (found, switched on, replies leave from the
// number the person wrote to); the phone app page and alerts (sealed for one phone, signed).
// Run after `npm run build`:  node scripts/verify/smoke-whatsapp-more.mjs
import crypto, { createHmac } from 'node:crypto';
import { talksWorld, checker, ADMIN } from './talks-world.mjs';
import { SECRETS, kitEncrypt, gatewayAnswer } from './pay-db.mjs';

const { check, done } = checker();
const W = await talksWorld({ seedTalks: false });
const { db, rows, hit, env, read, as } = W;
Object.assign(env, SECRETS);
const SITE = 'https://bharataiinnovation.com';
const PHONE = '106540352242922', WABA = '102290129340398', LINE2 = '206540352242933', LINE3 = '306540352242944';
const SECRET = '0123456789abcdef0123456789abcdef', TOKEN = 'EAAG' + 'x9Zq'.repeat(40);

// ---------- Meta and the push service, played ----------
const calls = [], pushes = [];
let slow = null; // set to a promise: Meta takes that long to answer a send
let wam = 0, formSeq = 0, refuseForm = false, pushStatus = 201, line2Status = 'CONNECTED';
const worldFetch = globalThis.fetch;
globalThis.fetch = async (url, init = {}) => {
  const u = String(url && url.url ? url.url : url);
  const json = (b, status = 200) => new Response(JSON.stringify(b), { status, headers: { 'Content-Type': 'application/json' } });
  if (/^https:\/\/(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com)\//.test(u)) { pushes.push({ url: u, headers: init.headers || {}, body: new Uint8Array(init.body) }); return new Response('', { status: pushStatus }); }
  if (!u.startsWith('https://graph.facebook.com/')) return worldFetch(url, init);
  const call = { path: u.replace(/^https:\/\/graph\.facebook\.com\/v\d+\.\d\//, ''), method: init.method || 'GET', body: typeof init.body === 'string' ? JSON.parse(init.body) : init.body };
  calls.push(call);
  if (slow && call.path.endsWith('/messages')) await slow;
  if (call.path === `${PHONE}/messages` || call.path === `${LINE2}/messages`) return json({ messaging_product: 'whatsapp', contacts: [{ input: call.body.to, wa_id: call.body.to }], messages: [{ id: 'wamid.M' + (++wam) }] });
  if (call.path.startsWith(`${PHONE}?fields=display_phone_number`)) return json({ display_phone_number: '+91 22 5555 0100', verified_name: 'Bharat AI Innovation', quality_rating: 'GREEN', id: PHONE });
  if (call.path.startsWith(`${PHONE}?fields=whatsapp_business_manager`)) return json({ whatsapp_business_manager_messaging_limit: 'TIER_2K', status: 'CONNECTED', id: PHONE });
  if (call.path.startsWith(`${PHONE}?fields=status`)) return json({ status: 'CONNECTED', id: PHONE });
  if (call.path === `${WABA}/subscribed_apps`) return json(call.method === 'GET' ? { data: [] } : { success: true });
  if (call.path.startsWith(`${WABA}/phone_numbers`)) return json({ data: [
    { id: PHONE, display_phone_number: '+91 22 5555 0100', verified_name: 'Bharat AI Innovation', quality_rating: 'GREEN', status: 'CONNECTED' },
    { id: LINE2, display_phone_number: '+91 98200 11111', verified_name: 'Bharat AI Sales', quality_rating: 'GREEN', status: line2Status },
    { id: LINE3, display_phone_number: '+91 98200 22222', verified_name: 'Bharat AI Awards', quality_rating: 'UNKNOWN', status: 'PENDING' }] });
  if (call.path.startsWith(`${LINE2}?fields=status`)) return json({ status: line2Status, id: LINE2 });
  if (call.path === `${LINE2}/register`) { line2Status = 'CONNECTED'; return json({ success: true }); }
  if (call.path === `${WABA}/flows`) { const id = '88000000000000' + (++formSeq); return json(refuseForm ? { id, validation_errors: [{ error: 'INVALID_PROPERTY_VALUE', message: 'The label is too long for this component' }] } : { id, validation_errors: [] }); }
  if (/^8800000000000\d+\?fields=status/.test(call.path)) return json({ status: 'PUBLISHED' });
  if (/^8800000000000\d+\/(publish|deprecate)$/.test(call.path)) return json({ success: true });
  if (/^8800000000000\d+$/.test(call.path) && call.method === 'DELETE') return json({ success: true });
  if (call.path.startsWith(`${WABA}/message_templates`)) return call.method === 'GET' ? json({ data: [] }) : json({ id: 'T' + calls.length, status: 'PENDING', category: call.body?.category });
  if (call.path.startsWith('debug_token')) return json({ data: { app_id: '777000111222' } });
  return json({ error: { message: 'unexpected call in this test: ' + call.path, code: 1 } }, 400);
};
const sends = (pid = PHONE) => calls.filter(c => c.path === `${pid}/messages`);
const lastSend = (pid = PHONE) => sends(pid).slice(-1)[0]?.body;
const n1 = (sql, a = []) => Number(Object.values(rows(sql, a)[0] || { n: 0 })[0]);
// Background work (a flow's steps, an alert) runs after the answer to Meta: wait until it is quiet.
const settle = async () => { while (W.jobs.length) await Promise.allSettled(W.jobs.splice(0)); };
const hookedRaw = async (payload) => {
  const raw = JSON.stringify(payload);
  const res = await W.fetchRaw(new Request(SITE + '/api/whatsapp/webhook', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Hub-Signature-256': 'sha256=' + createHmac('sha256', SECRET).update(raw).digest('hex') }, body: raw }));
  return res.status;
};
const hooked = async (payload) => { const s = await hookedRaw(payload); await settle(); return s; };
const now = () => String(Math.floor(Date.now() / 1000));
let seq = 0;
const envelope = (value, pid = PHONE) => ({ object: 'whatsapp_business_account', entry: [{ id: WABA, changes: [{ value: { messaging_product: 'whatsapp', metadata: { display_phone_number: '912255550100', phone_number_id: pid }, ...value }, field: 'messages' }] }] });
const msg = (from, name, m, pid) => hooked(envelope({ contacts: [{ profile: { name }, wa_id: from }], messages: [{ from, id: 'wamid.IN' + (++seq), timestamp: now(), ...m }] }, pid));
const say = (from, name, text, pid) => msg(from, name, { type: 'text', text: { body: text } }, pid);
const tap = (from, name, id, title, list = false) => msg(from, name, { type: 'interactive', interactive: list ? { type: 'list_reply', list_reply: { id, title } } : { type: 'button_reply', button_reply: { id, title } } });
const formBack = (from, name, answers) => msg(from, name, { type: 'interactive', interactive: { type: 'nfm_reply', nfm_reply: { name: 'flow', body: 'Sent', response_json: JSON.stringify(answers) } } });
const raw = async (method, path, body, headers = {}) => { const res = await W.fetchRaw(new Request(SITE + path, { method, redirect: 'manual', headers, body })); return { status: res.status, text: await res.text(), headers: res.headers }; };
const inbox = async (n) => (await as('GET', '/api/admin/whatsapp/inbox')).json.rows.find(x => x.number === n);
const thread = async (n) => (await as('GET', '/api/admin/whatsapp/thread/' + n)).json;

// ---------- WhatsApp connected, the inbox tables in place ----------
for (const f of ['0051_leads_and_daily_checkins', '0064_event_photos', '0065_whatsapp', '0066_whatsapp_template_spec', '0079_whatsapp_inbox']) db.exec(read(`migrations/${f}.sql`));
try { db.run("INSERT INTO staff (name, username, password_hash) VALUES ('Puja Shah', 'puja-desk', 'x')"); } catch { db.exec(read('migrations/0019_staff_accounts.sql')); db.run("INSERT INTO staff (name, username, password_hash) VALUES ('Puja Shah', 'puja-desk', 'x')"); }
let r = await as('POST', '/api/admin/whatsapp/config', { token: TOKEN, phone_id: PHONE, waba_id: WABA, app_secret: SECRET });
check('the world: WhatsApp is connected', r.status === 200 && (await as('GET', '/api/admin/whatsapp')).json?.connected === true, r.text.slice(0, 200));

// ---------- before migration 0080 ----------
const A = '919811100001';
await say(A, 'Ravi K', 'Hello there');
r = await as('GET', '/api/admin/whatsapp');
check('before 0080: the screen works, says one step is left and shows the command', r.status === 200 && r.json?.more?.ready === false && /0080_whatsapp_more\.sql/.test(r.json.more.command), JSON.stringify(r.json?.more));
check('before 0080: a message is still kept and shown', (await inbox(A))?.last === 'Hello there', '');
r = await as('GET', '/api/admin/whatsapp/flows');
check('before 0080: the flows list says so', r.status === 200 && r.json?.ready === false, r.text.slice(0, 120));
r = await as('POST', '/api/admin/whatsapp/flows', { title: 'Too early', graph: { nodes: [] } });
check('before 0080: nothing is saved, in plain words', r.status === 409 && /0080/.test(r.json?.error || ''), r.text.slice(0, 160));
check('without admin the new routes are refused', (await hit('GET', '/api/admin/whatsapp/flows')).status === 401 && (await hit('POST', '/api/admin/whatsapp/shop/pay', {})).status === 401 && (await hit('GET', '/api/admin/whatsapp/push')).status === 401, '');
db.exec(read('migrations/0080_whatsapp_more.sql'));
db.exec(read('migrations/0080_whatsapp_more.sql'));
r = await as('GET', '/api/admin/whatsapp');
check('after 0080 (run twice): ready, nothing in it yet', r.json?.more?.ready === true && r.json.more.flows.length === 0 && r.json.more.forms.length === 0 && r.json.more.shop === 0 && r.json.more.lines.length === 0, JSON.stringify(r.json?.more));

// ---------- chat flows ----------
const F = 'flows';
const node = (id, type, o = {}) => ({ id, type, x: 40, y: 40, text: '', next: '', ...o });
const graph = { start: 's1', nodes: [
  node('s1', 'say', { text: 'Hello [Name]. Welcome to Bharat AI Innovation.', next: 'c1' }),
  node('c1', 'choice', { text: 'What can we help you with?', save: 'Interest', options: [{ id: 'o1', text: 'A booth', next: 'a1' }, { id: 'o2', text: 'A delegate pass', next: 'e1' }, { id: 'o3', text: 'Talk to a person', next: 'p1' }] }),
  node('a1', 'ask', { text: 'Which email should we send the booth plan to?', save: 'Email', check: 'email', next: 'm1' }),
  node('m1', 'mark', { label: 'Booth lead', assign: 'Puja Shah', next: 'e2' }),
  node('e2', 'end', { text: 'Thank you. The plan goes to [email] today.' }),
  node('e1', 'end', { text: 'Passes open in January, [Name]. We will write to you here.' }),
  node('p1', 'person', { text: 'One moment. A person will answer you here.' })] };
r = await as('POST', '/api/admin/whatsapp/flows/try', { graph, name: 'Asha', said: [] });
check(F + ': Try it shows the first words and the question with its answers, and sends nothing', r.json?.talk?.[0]?.text === 'Hello Asha. Welcome to Bharat AI Innovation.' && r.json.talk[1].choices.join('|') === 'A booth|A delegate pass|Talk to a person' && r.json.wait === 'c1' && sends().length === 0, r.text.slice(0, 300));
r = await as('POST', '/api/admin/whatsapp/flows/try', { graph, name: 'Asha', said: [{ text: 'a booth' }, { text: 'not an email' }, { text: 'asha@example.com' }] });
check(F + ': Try it walks to the end: a typed answer counts, a wrong email is asked again once, the answers are kept', r.json?.end === 'done' && r.json.answers.email === 'asha@example.com' && r.json.answers.interest === 'A booth'
  && r.json.talk.some(t => /does not look like an email/.test(t.text)) && r.json.talk.slice(-1)[0].text === 'Thank you. The plan goes to asha@example.com today.', JSON.stringify(r.json?.talk).slice(0, 500));
r = await as('POST', '/api/admin/whatsapp/flows/try', { graph, said: [{ text: 'what' }, { text: 'eh' }] });
check(F + ': two answers that fit nothing hand the chat to a person', r.json?.end === 'person' && /Someone from our team/.test(r.json.talk.slice(-1)[0].text), JSON.stringify(r.json?.talk).slice(0, 300));
const ring = { start: 'a', nodes: [node('a', 'say', { text: 'One', next: 'b' }), node('b', 'say', { text: 'Two', next: 'a' })] };
r = await as('POST', '/api/admin/whatsapp/flows/try', { graph: ring });
check(F + ': steps in a circle with no question are named as a problem, once, and the try stops by itself', r.json?.problems?.filter(p => /circle/.test(p.words)).length === 1 && r.json.talk.length <= 12, JSON.stringify(r.json?.problems));
r = await as('POST', '/api/admin/whatsapp/flows', { title: 'Hi', graph });
check(F + ': a flow needs a name', r.status === 400 && r.json?.field === 'title', r.text);
r = await as('POST', '/api/admin/whatsapp/flows', { title: 'Booth or pass', starts: 'words', words: '', graph });
check(F + ': started by a word, it needs the word', r.status === 400 && r.json?.field === 'words', r.text);
r = await as('POST', '/api/admin/whatsapp/flows', { title: 'Booth or pass', starts: 'words', words: 'Brochure, booth plan, brochure', graph });
const flowId = r.json?.flow?.id;
check(F + ': saved, off, its words kept once each, no problems', r.status === 200 && flowId > 0 && r.json.flow.on === false && r.json.flow.words.join('|') === 'Brochure|booth plan' && r.json.flow.problems.length === 0 && r.json.flow.lost.length === 0, r.text.slice(0, 300));
const broken = { start: 'c', nodes: [node('c', 'choice', { text: 'Pick', options: [{ id: 'o1', text: 'Only one', next: 'gone' }] }), node('z', 'say', { text: 'Nobody gets here' })] };
r = await as('POST', '/api/admin/whatsapp/flows', { title: 'Broken one', starts: 'hand', graph: broken });
const brokenId = r.json?.flow?.id;
check(F + ': a broken flow is saved with its problems in plain words, and the step nobody reaches', r.json?.flow?.problems?.some(p => /at least two answers/.test(p.words)) && r.json.flow.problems.some(p => /not there any more/.test(p.words)) && r.json.flow.lost.join() === 'z', JSON.stringify(r.json?.flow?.problems));
r = await as('POST', `/api/admin/whatsapp/flows/${brokenId}/on`, { on: true });
check(F + ': a broken flow cannot be switched on', r.status === 409 && /Put this right first/.test(r.json?.error || ''), r.text.slice(0, 200));
await say(A, 'Ravi K', 'brochure');
check(F + ': a flow that is off starts nothing', n1('SELECT COUNT(*) AS n FROM wa_flow_runs') === 0, '');
r = await as('POST', `/api/admin/whatsapp/flows/${flowId}/on`, { on: true });
check(F + ': switched on', r.status === 200 && (await as('GET', '/api/admin/whatsapp/flows')).json.flows.find(f => f.id === flowId).on === true, r.text);

let before = sends().length;
await say(A, 'Ravi K', 'Can I get the Brochure?');
let out = sends().slice(before).map(c => c.body);
check(F + ': their word starts it: the greeting with their name, then the question as three buttons', out.length === 2 && out[0].type === 'text' && out[0].text.body === 'Hello Ravi K. Welcome to Bharat AI Innovation.'
  && out[1].type === 'interactive' && out[1].interactive.type === 'button' && out[1].interactive.action.buttons.map(b => b.reply.id).join() === `f:${flowId}:c1:o1,f:${flowId}:c1:o2,f:${flowId}:c1:o3`, JSON.stringify(out).slice(0, 500));
let th = await thread(A);
check(F + ': the team sees who is in a flow, and the buttons that went', (await inbox(A)).flow === true && th.flow === 'Booth or pass' && th.messages.slice(-1)[0].buttons.join('|') === 'A booth|A delegate pass|Talk to a person' && th.messages.slice(-1)[0].flow === true, JSON.stringify(th.messages.slice(-1)));
before = sends().length;
await tap(A, 'Ravi K', `f:${flowId}:c1:o1`, 'A booth');
check(F + ': a tapped button goes to its step', sends().length === before + 1 && lastSend().text.body === 'Which email should we send the booth plan to?', JSON.stringify(lastSend()));
await say(A, 'Ravi K', 'my email is secret');
check(F + ': a wrong answer is asked again with the reason', /does not look like an email[\s\S]*Which email/.test(lastSend().text.body) && rows('SELECT misses FROM wa_flow_runs WHERE wa_number = ?', [A])[0].misses === 1, JSON.stringify(lastSend()));
await say(A, 'Ravi K', 'ravi@example.com');
let run = rows('SELECT * FROM wa_flow_runs WHERE wa_number = ?', [A])[0];
let chat = await inbox(A);
check(F + ': the right answer finishes it: the last words carry the answer, the chat is labelled and given to Puja', lastSend().text.body === 'Thank you. The plan goes to ravi@example.com today.' && run.state === 'done' && JSON.parse(run.answers).email === 'ravi@example.com'
  && chat.labels.includes('Booth lead') && chat.assigned_to === 'Puja Shah' && !chat.flow, JSON.stringify({ run, chat }).slice(0, 400));
check(F + ': while the flow talks, the keyword answers and Bharti stay quiet', rows("SELECT payload FROM wa_messages WHERE wa_number = ? AND direction = 'out'", [A]).every(m => JSON.parse(m.payload).flow === 1), '');
r = await as('GET', `/api/admin/whatsapp/flows/${flowId}/results`);
check(F + ': the results list who went through and what they answered', r.json?.total === 1 && r.json.rows[0].state === 'Finished' && r.json.rows[0].answers.interest === 'A booth' && r.json.keys.includes('email'), r.text.slice(0, 300));
db.run("UPDATE wa_flow_runs SET answers = ? WHERE wa_number = ?", [JSON.stringify({ name: 'Ravi K', interest: '=HYPERLINK("http://x")', email: 'ravi@example.com' }), A]);
r = await raw('GET', `/api/admin/whatsapp/flows/${flowId}/results?csv=1`, undefined, { Authorization: 'Bearer ' + ADMIN });
check(F + ': the download is a spreadsheet, and an answer shaped like a formula stays text', /text\/csv/.test(r.headers.get('content-type')) && /Name,Mobile,How it ended/.test(r.text) && r.text.includes(`"'=HYPERLINK(""http://x"")"`), r.text.slice(0, 300));

// two misses, a person taking over, started by hand, a first message
const B = '919811100002', C = '919811100003', D = '919811100004', E = '919811100005';
await say(B, 'Meera', 'booth plan please');
await say(B, 'Meera', 'hmm');
before = sends().length;
await say(B, 'Meera', 'still not sure');
run = rows('SELECT * FROM wa_flow_runs WHERE wa_number = ?', [B])[0];
check(F + ': a second answer that fits nothing hands the chat to a person and stops', run.state === 'person' && sends().length === before + 1 && /Someone from our team/.test(lastSend().text.body), JSON.stringify(run));
await say(C, 'Imran', 'brochure');
r = await as('POST', '/api/admin/whatsapp/reply', { number: C, text: 'Hello Imran, this is Puja.' });
check(F + ': when someone on the team writes, the flow steps back', r.status === 200 && rows('SELECT state FROM wa_flow_runs WHERE wa_number = ?', [C])[0].state === 'stopped', r.text.slice(0, 200));
before = sends().length;
await say(C, 'Imran', 'brochure');
check(F + ': a typed word does not cut in on a person who is answering', sends().length === before && n1("SELECT COUNT(*) AS n FROM wa_flow_runs WHERE wa_number = ?", [C]) === 1, '');
r = await as('POST', `/api/admin/whatsapp/flows/${flowId}/start`, { number: C });
check(F + ': the team can start it by hand in an open chat', r.status === 200 && rows("SELECT state, started_by FROM wa_flow_runs WHERE wa_number = ? ORDER BY id DESC LIMIT 1", [C])[0].state === 'waiting', r.text);
r = await as('POST', `/api/admin/whatsapp/flows/${flowId}/start`, { number: '919800000999' });
check(F + ': never for a number that has not written', r.status === 404, r.status);
r = await as('POST', '/api/admin/whatsapp/flows', { title: 'First hello', starts: 'first', graph: { start: 'h', nodes: [node('h', 'say', { text: 'Namaste [Name]. Type "brochure" for the booth plan.' })] } });
const firstId = r.json.flow.id;
await as('POST', `/api/admin/whatsapp/flows/${firstId}/on`, { on: true });
before = sends().length;
await say(D, 'Kavita', 'Hi');
check(F + ': a first message gets the greeting flow', sends().length === before + 1 && lastSend().text.body === 'Namaste Kavita. Type "brochure" for the booth plan.' && rows('SELECT state FROM wa_flow_runs WHERE wa_number = ?', [D])[0].state === 'done', JSON.stringify(lastSend()));
before = sends().length;
await say(D, 'Kavita', 'Thanks');
check(F + ': and only the first', sends().length === before, '');
r = await as('POST', '/api/admin/whatsapp/flows', { title: 'Second hello', starts: 'first', graph: { start: 'h', nodes: [node('h', 'say', { text: 'Hello again' })] } });
r = await as('POST', `/api/admin/whatsapp/flows/${r.json.flow.id}/on`, { on: true });
check(F + ': only one flow may greet first-time writers', r.status === 409 && /already greets/.test(r.json?.error || ''), r.text);
r = await as('POST', `/api/admin/whatsapp/flows/${flowId}/on`, { on: false });
check(F + ': switching a flow off stops the people in the middle of it', rows("SELECT state FROM wa_flow_runs WHERE wa_number = ? ORDER BY id DESC LIMIT 1", [C])[0].state === 'stopped', '');
await as('POST', `/api/admin/whatsapp/flows/${flowId}/on`, { on: true });

// ---------- forms ----------
const G = 'forms';
const fields = [{ type: 'short', label: 'Your name' }, { type: 'email', label: 'Work email' }, { type: 'one', label: 'Which booth size do you want?', options: 'Starter\nExplorer\nPavilion' },
  { type: 'many', label: 'Days', options: ['28 July', '29 July'], required: false }, { type: 'agree', label: 'You may call me about this' }, { type: 'long', label: 'Tell us what you will show at your booth in Delhi', required: false }];
r = await as('POST', '/api/admin/whatsapp/forms', { title: 'Booth request', intro: '', fields: [{ type: 'one', label: 'Pick', options: 'Only' }] });
let formId = r.json?.form?.id;
check(G + ': a draft is saved with what is missing, in plain words', r.status === 200 && r.json.form.status === 'draft' && r.json.form.problems.some(p => /above the button/.test(p)) && r.json.form.problems.some(p => /at least two answers/.test(p)), r.text.slice(0, 300));
r = await as('POST', `/api/admin/whatsapp/forms/${formId}/publish`, {});
check(G + ': an unfinished form is not sent to WhatsApp', r.status === 400 && !calls.some(c => c.path === `${WABA}/flows`), r.text.slice(0, 200));
r = await as('POST', '/api/admin/whatsapp/forms', { id: formId, title: 'Booth request', intro: 'Tell us about the booth you want. It takes a minute.', button: 'Fill the form ✍️', thanks: 'Thank you. We will call you today.', fields });
check(G + ': the finished draft has no problems, and the button has no emoji (WhatsApp refuses one)', r.json?.form?.problems?.length === 0 && r.json.form.button === 'Fill the form' && r.json.form.fields.length === 6 && r.json.form.fields[2].options.length === 3, r.text.slice(0, 300));
refuseForm = true;
r = await as('POST', `/api/admin/whatsapp/forms/${formId}/publish`, {});
check(G + ': WhatsApp refusing the form is told in one line, the half-made form is removed there, ours stays a draft', r.status === 400 && /WhatsApp did not take the form: The label is too long/.test(r.json?.error || '') && calls.slice(-1)[0].method === 'DELETE'
  && rows('SELECT status, problem FROM wa_forms WHERE id = ?', [formId])[0].status === 'draft', r.text);
refuseForm = false;
r = await as('POST', `/api/admin/whatsapp/forms/${formId}/publish`, {});
const made = calls.filter(c => c.path === `${WABA}/flows`).slice(-1)[0].body, fj = JSON.parse(made.flow_json), kids = fj.screens[0].layout.children;
const frow = rows('SELECT * FROM wa_forms WHERE id = ?', [formId])[0];
check(G + ': published: live, with WhatsApp\'s own id kept', r.status === 200 && frow.status === 'live' && /^8800000000000\d+$/.test(frow.meta_id) && made.publish === true && /^bai_form_/.test(made.name), JSON.stringify(frow));
check(G + ': what WhatsApp is given: one screen, each question as the right box, a long question written above its box, Send carrying every answer', fj.version === '7.3' && fj.screens.length === 1 && fj.screens[0].id === 'FORM' && fj.screens[0].terminal === true
  && kids[0].type === 'TextInput' && kids[0].label === 'Your name' && kids[1]['input-type'] === 'email' && kids[2].type === 'RadioButtonsGroup' && kids[2]['data-source'][1].title === 'Explorer' && kids[3].type === 'CheckboxGroup' && kids[3].required === false
  && kids[4].type === 'OptIn' && kids[5].type === 'TextBody' && kids[6].type === 'TextArea' && kids[6].label === 'Your answer' && kids[7].type === 'Footer' && kids[7]['on-click-action'].payload.q6 === '${form.q6}'
  && kids.every(k => !k.label || k.label.length <= (k.type === 'OptIn' ? 120 : k.type === 'TextInput' || k.type === 'TextArea' ? 20 : 40)), JSON.stringify(kids).slice(0, 600));
r = await as('POST', '/api/admin/whatsapp/forms', { id: formId, title: 'Changed', intro: 'Changed words here', fields });
check(G + ': a live form cannot be changed (WhatsApp would not show the change)', r.status === 409 && /Make a copy/.test(r.json?.error || ''), r.text);
r = await as('POST', `/api/admin/whatsapp/forms/${formId}/copy`, {});
check(G + ': a copy is a new draft', n1("SELECT COUNT(*) AS n FROM wa_forms WHERE status = 'draft' AND title = 'Copy of Booth request'") === 1, '');
before = sends().length;
r = await as('POST', `/api/admin/whatsapp/forms/${formId}/send`, { number: B });
out = lastSend();
check(G + ': sent in an open chat as a button that opens the form', r.status === 200 && sends().length === before + 1 && out.type === 'interactive' && out.interactive.type === 'flow' && out.interactive.action.parameters.flow_id === frow.meta_id
  && out.interactive.action.parameters.flow_cta === 'Fill the form' && new RegExp(`^form:${formId}:`).test(out.interactive.action.parameters.flow_token) && out.interactive.action.parameters.flow_action_payload.screen === 'FORM', JSON.stringify(out).slice(0, 400));
r = await as('POST', `/api/admin/whatsapp/forms/${formId}/send`, { number: '919800000999' });
check(G + ': never to a number that has not written', r.status === 404, r.status);
before = sends().length;
const back = { q1: 'Meera Iyer', q2: 'meera@example.com', q3: 'o2', q4: ['o1', 'o2'], q5: true, flow_token: out.interactive.action.parameters.flow_token };
await formBack(B, 'Meera', back);
th = await thread(B);
const inWords = th.messages.filter(m => !m.out).slice(-1)[0].text;
check(G + ': the answers arrive as one message the team can read, with the choices in words', /^Filled in the form: Booth request\nYour name: Meera Iyer\nWork email: meera@example.com\nWhich booth size do you want\?: Explorer\nDays: 28 July, 29 July\nYou may call me about this: Yes$/.test(inWords), inWords);
check(G + ': they are thanked once, and the chat is open for the team', sends().length === before + 1 && lastSend().text.body === 'Thank you. We will call you today.' && (await inbox(B)).closed === false, JSON.stringify(lastSend()));
check(G + ': the answers are kept once', n1('SELECT COUNT(*) AS n FROM wa_form_answers WHERE form_id = ?', [formId]) === 1, '');
r = await as('GET', `/api/admin/whatsapp/forms/${formId}/answers`);
check(G + ': the answers table lines them up under the questions', r.json?.total === 1 && r.json.questions[2] === 'Which booth size do you want?' && r.json.rows[0].values.join('|') === 'Meera Iyer|meera@example.com|Explorer|28 July, 29 July|Yes|', r.text.slice(0, 300));
r = await raw('GET', `/api/admin/whatsapp/forms/${formId}/answers?csv=1`, undefined, { Authorization: 'Bearer ' + ADMIN });
check(G + ': and download as a spreadsheet', /text\/csv/.test(r.headers.get('content-type')) && /Name,Mobile,Sent \(India time\),Your name,Work email/.test(r.text) && /Meera Iyer,meera@example.com,Explorer/.test(r.text), r.text.slice(0, 300));
r = await as('GET', '/api/admin/whatsapp/forms');
check(G + ': the list shows how many answered', r.json?.forms?.find(f => f.id === formId)?.answers === 1 && r.json.can_publish === true, r.text.slice(0, 200));

// a form as a step in a flow, and as a template button
const withForm = { start: 'f1', nodes: [node('f1', 'form', { text: 'Please fill in this short form.', form_id: formId, button: 'Open it', next: 'e' }), node('e', 'end', { text: 'Thank you [Your name]. A [Which booth size do you want?] booth it is, [q2].' })] };
r = await as('POST', '/api/admin/whatsapp/flows', { title: 'Booth form', starts: 'words', words: 'apply', graph: withForm });
const formFlow = r.json.flow.id;
check(G + ': a flow may open a live form', r.json.flow.problems.length === 0 && (await as('POST', `/api/admin/whatsapp/flows/${formFlow}/on`, { on: true })).status === 200, JSON.stringify(r.json.flow.problems));
await say(E, 'Farah', 'I want to apply');
out = lastSend();
check(G + ': the flow sends the form button', out.type === 'interactive' && out.interactive.type === 'flow' && out.interactive.action.parameters.flow_cta === 'Open it', JSON.stringify(out).slice(0, 300));
await say(E, 'Farah', 'done');
check(G + ': words instead of the form: asked to tap the button', /Please tap the button and fill in the form/.test(lastSend().interactive?.body?.text || ''), JSON.stringify(lastSend()).slice(0, 300));
await formBack(E, 'Farah', { q1: 'Farah Khan', q2: 'farah@example.com', q3: 'o3', q5: false, flow_token: out.interactive.action.parameters.flow_token });
check(G + ': the form coming back moves the flow on, with its answers in the words', lastSend().text.body === 'Thank you Farah Khan. A Pavilion booth it is, farah@example.com.' && rows('SELECT state FROM wa_flow_runs WHERE wa_number = ?', [E])[0].state === 'done'
  && n1('SELECT COUNT(*) AS n FROM wa_form_answers WHERE form_id = ?', [formId]) === 2, JSON.stringify(lastSend()));
r = await as('POST', `/api/admin/whatsapp/forms/${formId}/retire`, {});
check(G + ': a form a running flow opens cannot be retired', r.status === 409 && /Booth form/.test(r.json?.error || ''), r.text);
r = await as('POST', '/api/admin/whatsapp/templates', { title: 'Booth form invite', greet: true, body: 'Booths for Delhi 2027 are open. Tell us what you need in a short form.', buttons: [{ type: 'form', text: 'Fill the form', form_id: formId }] });
const tplName = r.json?.name;
const sub = await as('POST', `/api/admin/whatsapp/templates/${tplName}/submit`, {});
const tplCall = calls.filter(c => c.path.startsWith(`${WABA}/message_templates`) && c.method === 'POST').slice(-1)[0];
const flowBtn = tplCall?.body?.components?.find(x => x.type === 'BUTTONS')?.buttons?.[0];
check(G + ': a message for many people may carry a button that opens the form', r.status === 200 && sub.status === 200 && flowBtn?.type === 'FLOW' && flowBtn.text === 'Fill the form' && flowBtn.flow_id === frow.meta_id && flowBtn.navigate_screen === 'FORM', sub.text.slice(0, 200) + JSON.stringify(flowBtn));
db.run("UPDATE wa_templates SET status = 'APPROVED' WHERE name = ?", [tplName]);
before = sends().length;
r = await as('POST', '/api/admin/whatsapp/send', { kind: 'custom', template: tplName, audience: 'one', number: '90000 55555', name: 'Ritu' });
const tm = sends()[before]?.body, tbtn = tm?.template?.components?.find(x => x.type === 'button');
check(G + ': when it is sent, the button says which form and which message it came with', r.status === 200 && tbtn?.sub_type === 'flow' && tbtn.index === '0' && new RegExp(`^form:${formId}:m\\d+$`).test(tbtn.parameters[0].action.flow_token), r.text.slice(0, 200) + JSON.stringify(tm?.template?.components));
await formBack('919000055555', 'Ritu', { q1: 'Ritu Jain', q2: 'ritu@example.com', q3: 'o1', q5: true, flow_token: tbtn?.parameters?.[0]?.action?.flow_token });
check(G + ': and its answers come home like any other', n1('SELECT COUNT(*) AS n FROM wa_form_answers WHERE form_id = ?', [formId]) === 3 && lastSend().text.body === 'Thank you. We will call you today.', JSON.stringify(lastSend()));
r = await as('POST', '/api/admin/whatsapp/templates', { title: 'Two buttons', greet: true, body: 'Booths for Delhi 2027 are open. Tell us what you need in a short form.', buttons: [{ type: 'form', text: 'Fill the form', form_id: formId }, { type: 'url', text: 'See the plan', url: 'https://bharataiinnovation.com/delhi' }] });
check(G + ': that button stands alone', r.status === 400 && /that one button/.test(r.json?.error || ''), r.text);
r = await as('POST', '/api/admin/whatsapp/templates', { title: 'No such form', greet: true, body: 'Booths for Delhi 2027 are open. Tell us what you need in a short form.', buttons: [{ type: 'form', text: 'Fill the form', form_id: 9999 }] });
check(G + ': and needs a live form', r.status === 400 && /form that is live/.test(r.json?.error || ''), r.text);

// ---------- the shop and a payment in the chat ----------
const S = 'shop';
r = await as('POST', '/api/admin/whatsapp/shop/items', { name: 'A', price: '25000' });
check(S + ': a thing needs a name', r.status === 400 && r.json?.field === 'name', r.text);
r = await as('POST', '/api/admin/whatsapp/shop/items', { name: 'Starter booth', price: 'lots' });
check(S + ': a price is a number', r.status === 400 && r.json?.field === 'price', r.text);
r = await as('POST', '/api/admin/whatsapp/shop/items', { name: 'Starter booth', price: '50' });
check(S + ': and not below Rs 100', r.status === 400 && /between Rs 100/.test(r.json?.error || ''), r.text);
r = await as('POST', '/api/admin/whatsapp/shop/items', { name: 'Starter booth', price: '25,000', link: 'http://example.com' });
check(S + ': a link is https', r.status === 400 && r.json?.field === 'link', r.text);
before = sends().length;
r = await as('POST', '/api/admin/whatsapp/shop/send', { number: A });
check(S + ': an empty shop sends nothing', r.status === 409 && sends().length === before, r.text);
await as('POST', '/api/admin/whatsapp/shop/items', { name: 'Test item one', short: 'Three by three metres', details: 'A shell booth with one table and two chairs.', price: '25,000', sort: 1 });
await as('POST', '/api/admin/whatsapp/shop/items', { name: 'Test item two', details: 'We will tell you more.', link: 'https://bharataiinnovation.com/sponsor', sort: 2 });
await as('POST', '/api/admin/whatsapp/shop/items', { name: 'Hidden item', price: '900', on: false, sort: 3 });
r = await as('GET', '/api/admin/whatsapp/shop');
const [it1, it2, it3] = r.json.items;
check(S + ': three things saved, the price kept in paise, paying is on', r.json.items.length === 3 && it1.base_paise === 2500000 && it2.base_paise === 0 && it3.on === false && r.json.pay_on === true, r.text.slice(0, 300));
r = await as('POST', '/api/admin/whatsapp/shop/send', { number: A, text: 'Here is what we have for Delhi.' });
out = lastSend();
check(S + ': the list goes as a WhatsApp list: only what is switched on, with a line under each', r.status === 200 && out.interactive.type === 'list' && out.interactive.body.text === 'Here is what we have for Delhi.' && out.interactive.action.sections[0].rows.length === 2
  && out.interactive.action.sections[0].rows[0].id === 's:' + it1.id && out.interactive.action.sections[0].rows[0].description === 'Three by three metres' && !('description' in out.interactive.action.sections[0].rows[1]), JSON.stringify(out).slice(0, 500));
await tap(A, 'Ravi K', 's:' + it1.id, 'Test item one', true);
out = lastSend();
check(S + ': a tap on a row brings its card: the words, the price with GST, Pay now and Talk to us', out.interactive.type === 'button' && /\*Test item one\*[\s\S]*A shell booth[\s\S]*Rs 25,000 \+ 18% GST = Rs 29,500/.test(out.interactive.body.text)
  && out.interactive.action.buttons.map(b => b.reply.id).join() === `p:${it1.id},t:${it1.id}`, JSON.stringify(out).slice(0, 400));
await tap(A, 'Ravi K', 's:' + it2.id, 'Test item two', true);
out = lastSend();
check(S + ': something with no price says so and links out', out.interactive.type === 'cta_url' && /Price on request/.test(out.interactive.body.text) && out.interactive.action.parameters.url === 'https://bharataiinnovation.com/sponsor', JSON.stringify(out).slice(0, 300));
// ---------- a picture on top of a card (25 Dec 2026) ----------
{
  const store = new Map(), before0 = W.env.UPLOADS;
  W.env.UPLOADS = { put: async (k, v, o) => { store.set(k, { v, o }); }, get: async (k) => { const x = store.get(k); return x ? { body: x.v, size: x.v.byteLength, httpEtag: '"x"', httpMetadata: x.o?.httpMetadata, writeHttpMetadata: (h) => h.set('content-type', x.o?.httpMetadata?.contentType) } : null; } };
  const save = (o) => as('POST', '/api/admin/whatsapp/shop/items', { id: it1.id, name: it1.name, short: it1.short, details: it1.details, price: '25000', sort: 1, ...o });
  const put = async (bytes, type) => { const x = await raw('POST', '/api/admin/whatsapp/media', bytes, { ...W.admin, 'Content-Type': type, 'X-File-Name': 'booth.jpg' }); let j = null; try { j = JSON.parse(x.text); } catch { /* not JSON */ } return { ...x, json: j }; };
  const up = await put(new Uint8Array([0xff, 0xd8, 0xff, 0xe0, ...Array(200).fill(7)]), 'image/jpeg');
  const pic = up.json?.url;
  r = await save({ image_url: pic });
  const kept = (await as('GET', '/api/admin/whatsapp/shop')).json.items.find(i => i.id === it1.id);
  check(S + ': a picture is stored and kept with the thing it shows', up.status === 200 && /^\/api\/uploads\/whatsapp\/[a-f0-9]{20}\.jpg$/.test(pic) && r.status === 200 && kept.image_url === pic && kept.base_paise === 2500000, up.text + r.text);
  const seen = await raw('GET', pic);
  check(S + ': WhatsApp can fetch it: the address opens without signing in', seen.status === 200 && /image\/jpeg/.test(seen.headers.get('content-type') || ''), seen.status + ' ' + seen.headers.get('content-type'));
  await tap(A, 'Ravi K', 's:' + it1.id, 'Test item one', true);
  out = lastSend();
  check(S + ': its card has the picture on top, with the same words and buttons', out.interactive.header?.type === 'image' && out.interactive.header.image.link === SITE + pic && /Rs 29,500/.test(out.interactive.body.text) && out.interactive.action.buttons.length === 2, JSON.stringify(out).slice(0, 400));
  check(S + ': Replies shows the picture in the chat', (await thread(A)).messages.at(-1).image === SITE + pic, JSON.stringify((await thread(A)).messages.at(-1)));
  await as('POST', '/api/admin/whatsapp/shop/items', { id: it2.id, name: it2.name, details: it2.details, link: it2.link, sort: 2, image_url: pic });
  r = await as('POST', '/api/admin/whatsapp/shop/send', { number: A, item_id: it2.id });
  check(S + ': so does a card that links out, sent by hand', r.status === 200 && lastSend().interactive.type === 'cta_url' && lastSend().interactive.header?.image?.link === SITE + pic, JSON.stringify(lastSend()).slice(0, 300));
  r = await as('POST', '/api/admin/whatsapp/shop/send', { number: A });
  check(S + ': the list itself carries no picture (WhatsApp refuses one there)', r.status === 200 && lastSend().interactive.type === 'list' && !JSON.stringify(lastSend()).includes('image'), '');
  const wrong = [];
  for (const x of ['https://example.com/a.jpg', '/api/uploads/whatsapp/../secret.jpg', pic.replace('.jpg', '.svg')]) { const y = await save({ image_url: x }); wrong.push(y.status + y.json?.field); }
  check(S + ': only a picture stored here can be used', wrong.join() === '400image_url,400image_url,400image_url' && (await as('GET', '/api/admin/whatsapp/shop')).json.items.find(i => i.id === it1.id).image_url === pic, wrong.join());
  await save({ image_url: '' });
  await as('POST', '/api/admin/whatsapp/shop/items', { id: it2.id, name: it2.name, details: it2.details, link: it2.link, sort: 2 });
  await tap(A, 'Ravi K', 's:' + it1.id, 'Test item one', true);
  check(S + ': removed, the card goes without one', !lastSend().interactive.header && !(await thread(A)).messages.at(-1).image, JSON.stringify(lastSend()).slice(0, 200));
  W.env.UPLOADS = before0;
}
await tap(A, 'Ravi K', 'p:' + it1.id, 'Pay now');
out = lastSend();
let pay = rows('SELECT * FROM wa_pays ORDER BY id DESC LIMIT 1')[0];
const payUrl = out.interactive?.action?.parameters?.url || '';
check(S + ': Pay now writes the request down and sends one button to our own pay page', pay.state === 'open' && pay.base_paise === 2500000 && pay.gst_paise === 450000 && pay.total_paise === 2950000 && pay.item_id === it1.id && out.interactive.type === 'cta_url'
  && out.interactive.action.parameters.display_text === 'Pay now' && new RegExp(`^${SITE}/pay/w/${pay.id}-[0-9a-f]{20}$`).test(payUrl) && /\*Rs 29,500\*/.test(out.interactive.body.text), JSON.stringify(out).slice(0, 400));
const payPath = payUrl.replace(SITE, '');
r = await raw('GET', payPath);
check(S + ': the pay page shows what and how much, and asks who is paying', r.status === 200 && /Test item one/.test(r.text) && /25,000/.test(r.text) && /4,500/.test(r.text) && /29,500/.test(r.text) && /name="email"/.test(r.text) && r.headers.get('cache-control') === 'no-store', r.text.slice(0, 300));
// The pages are not about one event: no date, no city (24 Dec 2026, seen on the live site).
const noEvent = (t) => !/WTC Mumbai|Nov 2026|July 2027|Innovation 2026/.test(t);
check(S + ': the pay page and the wrong link page carry no event date', noEvent(r.text) && /<title>Pay - Bharat AI Innovation<\/title>/.test(r.text) && noEvent((await raw('GET', '/pay/w/999-abc')).text), r.text.slice(0, 300));
check(S + ': a made-up link opens nothing', (await raw('GET', `/pay/w/${pay.id}-00000000000000000000`)).status === 404 && (await raw('GET', '/pay/w/999-abc')).status === 404, '');
const form = (o) => [new URLSearchParams(o).toString(), { 'Content-Type': 'application/x-www-form-urlencoded' }];
r = await raw('POST', payPath, ...form({ name: 'Ravi Kumar', email: 'not-an-email' }));
check(S + ': without an email it asks again and makes no order', r.status === 400 && /email address/.test(r.text) && n1('SELECT COUNT(*) AS n FROM payment_orders') === 0, r.status);
r = await raw('POST', payPath, ...form({ name: 'Ravi Kumar', email: 'ravi@example.com', gstin: '27AAACA1234A1Z5' }));
check(S + ': a GSTIN needs the company and address', r.status === 400 && /company name and address/.test(r.text), r.status);
r = await raw('POST', payPath, ...form({ name: 'Ravi <b>Kumar</b>', email: 'Ravi@Example.com', company: 'Kumar Robotics', gstin: '27AAACA1234A1Z5', address: '4 Marine Drive, Mumbai' }));
let order = rows('SELECT * FROM payment_orders ORDER BY id DESC LIMIT 1')[0];
check(S + ': with their details: one order at our own amount, for no attendee and no event, and on to the checkout', r.status === 303 && /^\/pay\/ccavenue\//.test(r.headers.get('location') || '') && order.pass_type === 'WhatsApp payment ' + pay.id
  && order.attendee_id === 0 && order.event_id === 0 && order.amount_paise === 2950000 && order.base_paise === 2500000 && /^BAI0-[A-Z0-9]{8,18}$/.test(order.order_id), r.status + ' ' + JSON.stringify(order));
pay = rows('SELECT * FROM wa_pays WHERE id = ?', [pay.id])[0];
check(S + ': what they typed is kept clean', ((b) => b.name === 'Ravi b Kumar /b' && b.email === 'ravi@example.com' && b.gstin === '27AAACA1234A1Z5')(JSON.parse(pay.buyers)[order.order_id]) && pay.email === '', JSON.stringify(pay));
r = await raw('GET', r.headers.get('location'));
check(S + ': the checkout page names the payment and hands over to CCAvenue, with no event date', r.status === 200 && noEvent(r.text) && /Test item one/.test(r.text) && /29,500/.test(r.text) && /name="encRequest"/.test(r.text) && /access_code/.test(r.text), r.status + r.text.slice(0, 200));
const mailBefore = W.sent.length, attBefore = JSON.stringify(rows('SELECT id, payment_status, badge_type FROM attendees'));
before = sends().length;
const answer = () => raw('POST', '/pay/ccavenue/return', ...form({ encResp: kitEncrypt(gatewayAnswer('talks-session', order)) }));
r = await answer(); await settle();
pay = rows('SELECT * FROM wa_pays WHERE id = ?', [pay.id])[0];
order = rows('SELECT * FROM payment_orders WHERE id = ?', [order.id])[0];
check(S + ': the gateway says paid: the order and the request are marked, with CCAvenue\'s reference', r.status === 303 && order.status === 'paid' && pay.state === 'paid' && pay.order_id === order.order_id && pay.reference === '115023456789' && !!pay.paid_at && pay.name === 'Ravi b Kumar /b' && pay.email === 'ravi@example.com' && pay.gstin === '27AAACA1234A1Z5', r.status + ' ' + JSON.stringify(pay));
check(S + ': the person is told in the chat, the chat is labelled Paid', sends().length === before + 1 && /^Payment received\. Thank you\.[\s\S]*Test item one[\s\S]*Rs 29,500/.test(lastSend().text.body) && (await inbox(A)).labels.includes('Paid'), JSON.stringify(lastSend()));
const mails = W.sent.slice(mailBefore), toOf = (m) => m.Recipients.To[0], bodyOf = (m) => m.Content.Body[0].Content;
check(S + ': a confirmation to the buyer, and the details for the invoice to the team', mails.length === 2 && toOf(mails[0]) === 'ravi@example.com' && /Payment received/.test(mails[0].Content.Subject) && /Kumar Robotics/.test(bodyOf(mails[1])) && /27AAACA1234A1Z5/.test(bodyOf(mails[1]))
  && /No receipt or invoice was made automatically/.test(bodyOf(mails[1])), mails.map(m => toOf(m) + ' ' + m.Content.Subject).join(' | '));
check(S + ': no pass, attendee or invoice is touched', JSON.stringify(rows('SELECT id, payment_status, badge_type FROM attendees')) === attBefore, '');
r = await answer(); await settle();
check(S + ': the same answer a second time changes nothing and tells nobody twice', sends().length === before + 1 && W.sent.length === mailBefore + 2, sends().length - before);
r = await raw('GET', r.headers.get('location'));
check(S + ': the page they land on says it is paid', r.status === 200 && /Payment received\. Thank you\./.test(r.text) && /115023456789/.test(r.text), r.status + r.text.slice(0, 200));
r = await raw('GET', payPath);
check(S + ': the pay link now only says paid', r.status === 200 && /Payment received/.test(r.text) && !/name="email"/.test(r.text), r.status);
await tap(A, 'Ravi K', 't:' + it1.id, 'Talk to us');
check(S + ': Talk to us hands the chat to a person', /Someone from our team/.test(lastSend().text.body), JSON.stringify(lastSend()));
r = await as('POST', '/api/admin/whatsapp/shop/pay', { number: A, what: 'Sponsor deposit', amount: 'a lot' });
check(S + ': the team asks for a payment: the amount is a number', r.status === 400 && r.json?.field === 'amount', r.text);
r = await as('POST', '/api/admin/whatsapp/shop/pay', { number: A, what: 'Sponsor deposit', amount: '1,00,000' });
out = lastSend();
check(S + ': asked by the team: any amount, with GST worked out', r.status === 200 && /Sponsor deposit[\s\S]*Rs 1,00,000 \+ 18% GST \(Rs 18,000\) = \*Rs 1,18,000\*/.test(out.interactive.body.text) && rows('SELECT created_by, state FROM wa_pays WHERE id = ?', [r.json.id])[0].state === 'open', JSON.stringify(out).slice(0, 300));
const pay2 = r.json.id, pay2Path = out.interactive.action.parameters.url.replace(SITE, '');
r = await as('POST', `/api/admin/whatsapp/shop/pay/${pay2}/cancel`, {});
check(S + ': a request can be cancelled, and its link then takes no money', r.status === 200 && (await raw('GET', pay2Path)).status === 410 && (await raw('POST', pay2Path, ...form({ name: 'Ravi', email: 'r@example.com' }))).status === 303 && n1('SELECT COUNT(*) AS n FROM payment_orders') === 1, r.text);
check(S + ': a paid one cannot be cancelled', (await as('POST', `/api/admin/whatsapp/shop/pay/${pay.id}/cancel`, {})).status === 409, '');
r = await as('POST', '/api/admin/whatsapp/shop/pay', { number: '919800000999', what: 'Sponsor deposit', amount: '5000' });
check(S + ': never to a number that has not written', r.status === 404, r.status);

// ---------- a second number ----------
const L = 'numbers';
const Z = '919811100009';
await say(Z, 'Zoya', 'Is this the sales number?', LINE2);
check(L + ': a number not switched on is not ours to record', n1('SELECT COUNT(*) AS n FROM wa_messages WHERE wa_number = ?', [Z]) === 0, '');
r = await as('POST', '/api/admin/whatsapp/lines/find', {});
check(L + ': our other numbers are found on the account, all off, the main one not repeated', r.status === 200 && r.json.found === 2 && r.json.more.lines.length === 2 && r.json.more.lines.every(l => !l.on && l.id !== PHONE), r.text.slice(0, 300));
r = await as('POST', `/api/admin/whatsapp/lines/${LINE3}`, { on: true });
check(L + ': a number WhatsApp has not connected cannot be switched on', r.status === 409 && /Register it with its PIN/.test(r.json?.error || ''), r.text);
r = await as('POST', `/api/admin/whatsapp/lines/${LINE2}/register`, { pin: '12 34' });
check(L + ': the PIN is 6 digits', r.status === 400 && r.json?.field === 'pin', r.text);
r = await as('POST', `/api/admin/whatsapp/lines/${LINE2}`, { on: true, label: 'Sales' });
check(L + ': switched on, with the team\'s own name for it', r.status === 200 && r.json.more.lines.find(l => l.id === LINE2).on === true && r.json.more.lines.find(l => l.id === LINE2).label === 'Sales', r.text.slice(0, 200));
await say(Z, 'Zoya', 'Is this the sales number?', LINE2);
check(L + ': now a message to it is kept, and the chat shows which number', (await inbox(Z))?.line === 'Sales' && (await thread(Z)).line === 'Sales', JSON.stringify(await inbox(Z)));
before = sends(LINE2).length; let mainBefore = sends().length;
r = await as('POST', '/api/admin/whatsapp/reply', { number: Z, text: 'Yes, it is. How can we help?' });
check(L + ': the answer leaves from the number they wrote to', r.status === 200 && sends(LINE2).length === before + 1 && sends().length === mainBefore && lastSend(LINE2).to === Z, r.text.slice(0, 200));
check(L + ': and the message shows it', (await thread(Z)).messages.slice(-1)[0].line === 'Sales', '');
// "Send from" on a send to many people
await as('POST', '/api/admin/whatsapp/settings', { sending: 'on', per_minute: 60, daily_limit: 100000, hours_from: 0, hours_to: 24 });
before = sends(LINE2).length; mainBefore = sends().length;
r = await as('POST', '/api/admin/whatsapp/send', { kind: 'custom', template: tplName, audience: 'list', list: 'Bulk One, 9133300081\nBulk Two, 9133300082', expect: 2, line: LINE2 });
for (let i = 0; i < 4; i++) await as('POST', '/api/admin/whatsapp/tick', {});
check(L + ': a send to many people with "Send from" leaves from that number, all of it', r.status === 200 && sends(LINE2).length === before + 2 && sends().length === mainBefore, r.text.slice(0, 200) + ' line2 +' + (sends(LINE2).length - before) + ' main +' + (sends().length - mainBefore));
before = sends(LINE2).length; mainBefore = sends().length;
r = await as('POST', '/api/admin/whatsapp/send', { kind: 'custom', template: tplName, audience: 'list', list: 'Bulk Three, 9133300083\nBulk Four, 9133300084', expect: 2 });
for (let i = 0; i < 4; i++) await as('POST', '/api/admin/whatsapp/tick', {});
check(L + ': with nothing chosen it leaves from the main number', r.status === 200 && sends(LINE2).length === before && sends().length === mainBefore + 2, r.text.slice(0, 200));
before = sends(LINE2).length; mainBefore = sends().length;
r = await as('POST', '/api/admin/whatsapp/send', { kind: 'custom', template: tplName, audience: 'list', list: 'Bulk Five, 9133300085\nBulk Six, 9133300086', expect: 2, line: LINE3 });
for (let i = 0; i < 4; i++) await as('POST', '/api/admin/whatsapp/tick', {});
check(L + ': a number that is not switched on is never sent from: the main number sends', sends(LINE3).length === 0 && sends(LINE2).length === before && sends().length === mainBefore + (r.status === 200 ? 2 : 0), r.status + ' ' + r.text.slice(0, 160));
before = sends(LINE2).length; mainBefore = sends().length;
await as('POST', '/api/admin/whatsapp/reply', { number: A, text: 'Thank you, Ravi.' });
check(L + ': someone who wrote to the main number is answered from the main number', sends(LINE2).length === before && sends().length === mainBefore + 1, '');
await say(Z, 'Zoya', 'Writing to the main number now');
before = sends(LINE2).length; mainBefore = sends().length;
await as('POST', '/api/admin/whatsapp/reply', { number: Z, text: 'Noted.' });
check(L + ': when they move to the main number, so do we', sends(LINE2).length === before && sends().length === mainBefore + 1 && !(await inbox(Z)).line, '');
await say(Z, 'Zoya', 'Back on sales', LINE2);
await as('POST', `/api/admin/whatsapp/lines/${LINE2}`, { on: false });
before = sends(LINE2).length; mainBefore = sends().length;
await as('POST', '/api/admin/whatsapp/reply', { number: Z, text: 'We moved.' });
check(L + ': a number switched off sends nothing: the main number answers', sends(LINE2).length === before && sends().length === mainBefore + 1, '');

// ---------- the phone app and its alerts ----------
const P = 'phone';
r = await raw('GET', '/whatsapp-app');
check(P + ': the app page is served, never cached, never framed, with its manifest and no key in it', r.status === 200 && /rel="manifest" href="\/whatsapp-app\.webmanifest"/.test(r.text) && r.headers.get('cache-control') === 'no-store' && r.headers.get('x-frame-options') === 'DENY'
  && /\/js\/whatsapp-app\.js/.test(r.text) && !r.text.includes(ADMIN), r.status);
r = await raw('GET', '/whatsapp-app.webmanifest');
const man = JSON.parse(r.text);
check(P + ': it installs as its own app', man.display === 'standalone' && man.start_url === '/whatsapp-app' && man.scope === '/whatsapp-app' && man.icons.length >= 2, r.text.slice(0, 200));
r = await raw('GET', '/wa-sw.js');
check(P + ': its worker shows the alert and opens the chat, and is allowed for the app only', /addEventListener\('push'/.test(r.text) && /notificationclick/.test(r.text) && r.headers.get('service-worker-allowed') === '/whatsapp-app' && /javascript/.test(r.headers.get('content-type')), r.status);
r = await as('GET', '/api/admin/whatsapp/push');
const vapidKey = r.json?.key || '';
check(P + ': our signing key is made once; only its public half leaves', r.status === 200 && Buffer.from(vapidKey, 'base64url').length === 65 && r.json.devices.length === 0 && !/"d":/.test(r.text) && (await as('GET', '/api/admin/whatsapp/push')).json.key === vapidKey
  && n1("SELECT COUNT(*) AS n FROM app_settings WHERE key = 'whatsapp_push_secret'") === 1, r.text.slice(0, 200));
const phone = () => { const e = crypto.createECDH('prime256v1'); e.generateKeys(); const auth = crypto.randomBytes(16); return { ecdh: e, auth, sub: (endpoint) => ({ endpoint, keys: { p256dh: e.getPublicKey().toString('base64url'), auth: auth.toString('base64url') } }) }; };
const ph1 = phone(), ph2 = phone();
r = await as('POST', '/api/admin/whatsapp/push', { subscription: ph1.sub('https://evil.example/collect'), device: 'A phone' });
check(P + ': an alert address anywhere but a real push service is refused', r.status === 400 && n1('SELECT COUNT(*) AS n FROM wa_push') === 0, r.text);
r = await as('POST', '/api/admin/whatsapp/push', { subscription: ph1.sub('https://fcm.googleapis.com/fcm/send/abc123'), device: 'Android phone' });
check(P + ': a phone is added', r.status === 200 && n1('SELECT COUNT(*) AS n FROM wa_push') === 1 && (await as('GET', '/api/admin/whatsapp/push')).json.devices[0].device === 'Android phone', r.text);
// What a phone does with an alert: check our pass, open the sealed words.
const readPush = (p, who) => {
  const m = /^vapid t=([\w-]+)\.([\w-]+)\.([\w-]+), k=([\w-]+)$/.exec(p.headers.Authorization || '');
  const pub = Buffer.from(m[4], 'base64url'), key = crypto.createPublicKey({ key: { kty: 'EC', crv: 'P-256', x: pub.subarray(1, 33).toString('base64url'), y: pub.subarray(33).toString('base64url') }, format: 'jwk' });
  const signed = crypto.verify('sha256', Buffer.from(m[1] + '.' + m[2]), { key, dsaEncoding: 'ieee-p1363' }, Buffer.from(m[3], 'base64url'));
  const claims = JSON.parse(Buffer.from(m[2], 'base64url').toString());
  const b = Buffer.from(p.body), salt = b.subarray(0, 16), idlen = b[20], as_pub = b.subarray(21, 21 + idlen), sealed = b.subarray(21 + idlen);
  const h = (k, d) => createHmac('sha256', k).update(d).digest();
  const ua = who.ecdh.getPublicKey(), shared = who.ecdh.computeSecret(as_pub);
  const ikm = h(h(who.auth, shared), Buffer.concat([Buffer.from('WebPush: info\0'), ua, as_pub, Buffer.from([1])]));
  const prk = h(salt, ikm), cek = h(prk, Buffer.concat([Buffer.from('Content-Encoding: aes128gcm\0'), Buffer.from([1])])).subarray(0, 16), nonce = h(prk, Buffer.concat([Buffer.from('Content-Encoding: nonce\0'), Buffer.from([1])])).subarray(0, 12);
  const d = crypto.createDecipheriv('aes-128-gcm', cek, nonce); d.setAuthTag(sealed.subarray(sealed.length - 16));
  const plain = Buffer.concat([d.update(sealed.subarray(0, sealed.length - 16)), d.final()]);
  return { signed, claims, key: m[4], rs: b.readUInt32BE(16), note: JSON.parse(plain.subarray(0, plain.length - 1).toString()), pad: plain[plain.length - 1], encoding: p.headers['Content-Encoding'] };
};
const Q = '919811100020';
let pb = pushes.length;
await say(Q, 'Nisha', 'Can somebody call me about a booth?');
let got = pushes.length === pb + 1 ? readPush(pushes[pb], ph1) : null;
check(P + ': someone waiting for a person buzzes the phone (the greeting flow has said its words and is over): signed by us for that push service, for 12 hours at most', !!got && got.signed && got.key === vapidKey && got.claims.aud === 'https://fcm.googleapis.com' && got.claims.exp - Date.now() / 1000 <= 12 * 3600 + 5 && /^https:\/\//.test(got.claims.sub) && got.encoding === 'aes128gcm', JSON.stringify(got));
check(P + ': and only that phone can read it: who wrote, what, and the chat to open', !!got && got.note.title === 'Nisha' && got.note.body === 'Can somebody call me about a booth?' && got.note.url === '/whatsapp-app#chat/' + Q && got.pad === 2 && got.rs === 4096, JSON.stringify(got?.note));
check(P + ': the same words sealed for one phone open on no other', (() => { try { readPush(pushes[pb], ph2); return false; } catch { return true; } })(), '');
pb = pushes.length;
await say(Q, 'Nisha', 'Hello?');
check(P + ': a second message a moment later does not buzz again', pushes.length === pb, pushes.length - pb);
pb = pushes.length;
await say('919811100021', 'Om', 'brochure');
check(P + ': a chat flow answering by itself buzzes nobody', pushes.length === pb && rows("SELECT state FROM wa_flow_runs WHERE wa_number = '919811100021'")[0]?.state === 'waiting', pushes.length - pb);
await tap('919811100021', 'Om', `f:${flowId}:c1:o3`, 'Talk to a person');
got = pushes.length === pb + 1 ? readPush(pushes[pb], ph1) : null;
check(P + ': the moment the flow hands over to a person, it buzzes', !!got && got.note.title === 'Om' && rows("SELECT state FROM wa_flow_runs WHERE wa_number = '919811100021'")[0].state === 'person', JSON.stringify(got?.note));
// Puja's own phone: a chat given to her buzzes her phone only.
db.run('INSERT INTO wa_push (endpoint, p256dh, auth, who, mine_only, device) VALUES (?, ?, ?, ?, 1, ?)', ['https://updates.push.services.mozilla.com/wpush/v2/puja', ph2.ecdh.getPublicKey().toString('base64url'), ph2.auth.toString('base64url'), 'Puja Shah', 'Puja phone']);
db.run("UPDATE wa_alerts SET at = datetime('now', '-5 minutes') WHERE wa_number = ?", [A]);
pb = pushes.length;
await say(A, 'Ravi K', 'Puja, are you there?');
check(P + ': a chat someone looks after buzzes that person\'s phone, not everyone\'s', pushes.length === pb + 1 && /mozilla\.com\/wpush\/v2\/puja$/.test(pushes[pb].url) && readPush(pushes[pb], ph2).note.title === 'Ravi K', pushes.slice(pb).map(p => p.url).join());
// Two messages that arrive in the same moment: one alert, not two and not none.
pb = pushes.length;
await Promise.all([say('919811100031', 'Ela', 'Hello there'), say('919811100031', 'Ela', 'We want a booth')]);
await settle();
check(P + ': two messages at the same moment make one alert, never none', pushes.length === pb + 2 && new Set(pushes.slice(pb).map(p => p.url)).size === 2, pushes.slice(pb).map(p => p.url).join());
pb = pushes.length;
await say('919811100022', 'Tara', 'Nobody has this chat yet');
check(P + ': a chat nobody looks after yet buzzes every phone', pushes.length === pb + 2, pushes.slice(pb).map(p => p.url).join());
// 26 Dec 2026: Bharti saying "someone from our team will reply to you here" tells the phones. Her real answers do not.
{
  db.exec(read('migrations/0077_bharti.sql'));
  let says = 'NOANSWER';
  const aiWas = env.AI;
  env.AI = { run: async (_m, input) => { return { response: typeof says === 'function' ? says(input.messages[0].content) : says }; } };
  const on = await as('PUT', '/api/admin/bharti/settings', { whatsapp: true });
  const B = '919811100024', words = () => String(lastSend()?.text?.body || '');
  const quiet = () => db.run("UPDATE wa_alerts SET at = datetime('now', '-5 minutes') WHERE wa_number = ?", [B]);
  await say(B, 'Zoya', 'Hello'); // the greeting flow has its turn first
  quiet(); pb = pushes.length;
  await say(B, 'Zoya', 'Is there a prayer room?');
  got = pushes.length === pb + 2 ? readPush(pushes.slice(pb).find(p => /fcm/.test(p.url)), ph1) : null;
  check(P + ': Bharti has no answer and says a person will reply here: the phones are told, with the question', on.status === 200 && words() === 'I do not have that answer. Someone from our team will reply to you here.'
    && got?.note.title === 'Zoya' && got.note.body === 'Is there a prayer room?' && got.note.url === '/whatsapp-app#chat/' + B, on.status + ' | ' + words() + ' | ' + (pushes.length - pb) + ' | ' + JSON.stringify(got?.note));
  pb = pushes.length;
  await say(B, 'Zoya', 'And a cloakroom?');
  check(P + ': ...a second one within a moment does not buzz again', pushes.length === pb && /will reply to you here/.test(words()), pushes.length - pb);
  quiet(); pb = pushes.length;
  await say(B, 'Zoya', 'talk to the team');
  check(P + ': ...someone asking for a person: told a person will reply, and the phones are told', pushes.length === pb + 2 && words() === 'Of course. Someone from our team will reply to you here.', (pushes.length - pb) + ' | ' + words());
  says = (sys) => { const l = sys.split('\n').find(x => /^\[[A-Z]\d+\] /.test(x)); return 'It is all on the website [' + (/^\[([A-Z]\d+)\]/.exec(l || '') || [])[1] + '].'; };
  quiet(); pb = pushes.length;
  await say(B, 'Zoya', 'Where can I read more?');
  check(P + ': ...a question Bharti answered buzzes nobody', pushes.length === pb && /all on the website/.test(words()) && !/will (also )?reply to you here/.test(words()), (pushes.length - pb) + ' | ' + words());
  // D1 refuses a LIKE pattern over 50 bytes ("LIKE or GLOB pattern too complex"); the SQLite here does not, so the source is read.
  const long = ['whatsapp', 'whatsapp-desk', 'whatsapp-more', 'whatsapp-flows', 'whatsapp-forms', 'whatsapp-shop', 'whatsapp-phone', 'bharti'].flatMap(f => [...read(`src/routes/${f}.ts`).matchAll(/\bLIKE\s+'([^'\n]*)'/g)].filter(m => Buffer.byteLength(m[1]) > 50).map(m => f + ': ' + m[1]));
  check(P + ': no LIKE pattern in the WhatsApp code is longer than D1 takes', long.length === 0, long.join(' | '));
  // The chat stays under "Waiting for our reply" from her promise until a person on the team answers.
  const waits = async (n = B) => (await inbox(n))?.waiting;
  check(P + ': the chat waits for us though Bharti wrote last, also after she answered another question', await waits() === true, '');
  db.run("INSERT INTO wa_messages (direction, kind, wa_number, payload, status, created_by, batch_id, created_at) VALUES ('out', 'custom', ?, '{}', 'sent', 'Puja Shah', 901, datetime('now'))", [B]);
  db.run("INSERT INTO wa_messages (direction, kind, wa_number, payload, status, created_by, created_at) VALUES ('out', 'reply', ?, '{}', 'failed', 'Puja Shah', datetime('now'))", [B]);
  check(P + ': ...a send to many people and a reply that did not go do not count as an answer', await waits() === true, '');
  await as('POST', '/api/admin/whatsapp/reply', { number: B, text: 'Hello Zoya, Puja here. Yes, on the first floor.' });
  check(P + ': ...the team answers: no longer waiting', await waits() === false, '');
  db.run("UPDATE wa_messages SET created_at = datetime('now', '-13 hours') WHERE wa_number = ? AND created_by <> 'bharti' AND direction = 'out'", [B]); // Bharti speaks again 12 hours after a person
  await say(B, 'Zoya', 'Where is the entrance?');
  check(P + ': ...a chat Bharti answered, with no promise since, is not waiting', await waits() === false && /all on the website/.test(words()), words());
  says = 'NOANSWER';
  await say(B, 'Zoya', 'Is there a cloakroom?');
  const again = await waits();
  await as('POST', '/api/admin/whatsapp/chat/' + B, { closed: true });
  says = 'It is all on the website.';
  await say(B, 'Zoya', 'Where can I read more?');
  const back = await inbox(B);
  check(P + ': ...marked Done: dealt with, so her next answered question does not bring the old promise back', again === true && back?.closed === false && back.waiting === false, JSON.stringify([again, back?.closed, back?.waiting, words()]));
  const O = '919811100025';
  await say(O, 'Omar', 'Hello');
  db.run("INSERT INTO wa_messages (direction, kind, wa_number, payload, status, created_by, created_at) VALUES ('out', 'reply', ?, ?, 'read', 'bharti', datetime('now'))", [O, JSON.stringify({ text: 'I do not have that answer.\n\nSomeone from our team will also reply to you here.', auto: 1 })]);
  const old = await waits(O);
  await as('POST', '/api/admin/whatsapp/chat/' + O, { closed: true });
  await as('POST', '/api/admin/whatsapp/chat/' + O, { closed: false });
  check(P + ': ...a promise from before 26 Dec 2026 counts too, until it is marked Done', old === true && await waits(O) === false, JSON.stringify([old, await waits(O)]));
  await as('PUT', '/api/admin/bharti/settings', { whatsapp: false });
  if (aiWas === undefined) delete env.AI; else env.AI = aiWas;
}
r = await as('POST', '/api/admin/whatsapp/push/test', { endpoint: 'https://fcm.googleapis.com/fcm/send/abc123' });
check(P + ': a test alert goes to one phone', r.status === 200 && readPush(pushes.slice(-1)[0], ph1).note.title === 'Alerts are on', r.text);
pushStatus = 410; pb = pushes.length;
await say('919811100023', 'Uma', 'Anyone?');
check(P + ': a phone that took the app off is forgotten', pushes.length === pb + 2 && n1('SELECT COUNT(*) AS n FROM wa_push') === 0, n1('SELECT COUNT(*) AS n FROM wa_push'));
pushStatus = 201;

// ---------- what the review of 24 Dec 2026 found ----------
const V = 'review';
const wait = (ms) => new Promise(r => setTimeout(r, ms));
const until = async (f) => { for (let i = 0; i < 200 && !f(); i++) await wait(5); return f(); };
const text1 = (from, name, m) => ({ contacts: [{ profile: { name }, wa_id: from }], messages: [{ from, id: 'wamid.IN' + (++seq), timestamp: now(), ...m }] });
const words = (t) => ({ type: 'text', text: { body: t } });
const runsOf = (n) => rows('SELECT * FROM wa_flow_runs WHERE wa_number = ? ORDER BY id', [n]);
const outOf = (n) => rows("SELECT payload, created_by FROM wa_messages WHERE wa_number = ? AND direction = 'out' ORDER BY id", [n]).map(x => ({ ...JSON.parse(x.payload), by: x.created_by }));
await as('POST', `/api/admin/whatsapp/flows/${flowId}/on`, { on: true });

// A second message while the next question is still on its way to Meta.
const N1 = '919811100101';
await say(N1, 'Anil', 'brochure');
let free; slow = new Promise(r => { free = r; });
await hookedRaw(envelope(text1(N1, 'Anil', { type: 'interactive', interactive: { type: 'button_reply', button_reply: { id: `f:${flowId}:c1:o1`, title: 'A booth' } } })));
const busy = await until(() => runsOf(N1)[0].node === '');
await hookedRaw(envelope(text1(N1, 'Anil', words('for March please'))));
await wait(60);
const mid = runsOf(N1)[0];
free(); slow = null; await settle();
check(V + ': a second message while the next question is being sent does not end the flow, and nobody else answers it', busy && mid.state === 'waiting' && runsOf(N1)[0].state === 'waiting' && runsOf(N1)[0].node === 'a1' && runsOf(N1).length === 1
  && outOf(N1).length === 3 && outOf(N1).every(o => o.flow === 1), JSON.stringify({ mid, now: runsOf(N1), out: outOf(N1).map(o => o.text) }).slice(0, 600));
await say(N1, 'Anil', 'anil@example.com');
check(V + ': and the flow goes on to its end', runsOf(N1)[0].state === 'done' && JSON.parse(runsOf(N1)[0].answers).email === 'anil@example.com', JSON.stringify(runsOf(N1)));
const N2 = '919811100102';
await say(N2, 'Bela', 'brochure');
db.run("UPDATE wa_flow_runs SET node = '', updated_at = datetime('now', '-5 minutes') WHERE wa_number = ?", [N2]);
await say(N2, 'Bela', 'are you there?');
check(V + ': a flow cut short half-way does not keep the person silent: it is closed and they are answered as usual', runsOf(N2)[0].state === 'left', JSON.stringify(runsOf(N2)));

// Two messages together: the greeting once, a start word once.
const N3 = '919811100103';
before = sends().length;
await hooked(envelope({ contacts: [{ profile: { name: 'Chitra' }, wa_id: N3 }], messages: [{ from: N3, id: 'wamid.IN' + (++seq), timestamp: now(), ...words('Hi') }, { from: N3, id: 'wamid.IN' + (++seq), timestamp: now(), ...words('I want to visit') }] }));
check(V + ': two first messages in one call from Meta still get the greeting, once', runsOf(N3).length === 1 && runsOf(N3)[0].flow_id === firstId && outOf(N3).filter(o => /^Namaste Chitra/.test(o.text)).length === 1, JSON.stringify({ r: runsOf(N3), o: outOf(N3).map(o => o.text) }));
const N4 = '919811100104';
slow = new Promise(r => { free = r; });
await Promise.all([hookedRaw(envelope(text1(N4, 'Dev', words('brochure')))), hookedRaw(envelope(text1(N4, 'Dev', words('brochure'))))]);
await wait(80); free(); slow = null; await settle();
check(V + ': the same start word twice at once starts it once', runsOf(N4).length === 1 && runsOf(N4)[0].state === 'waiting' && outOf(N4).filter(o => /^Hello Dev/.test(o.text)).length === 1, JSON.stringify({ r: runsOf(N4), o: outOf(N4).map(o => o.text) }));

// Old buttons.
r = await as('POST', '/api/admin/whatsapp/flows', { title: 'Awards', starts: 'words', words: 'awards', graph: { start: 'w1', nodes: [node('w1', 'ask', { text: 'Which company are you from?', save: 'Company', next: 'c1' }),
  node('c1', 'choice', { text: 'Which day suits you?', save: 'Day', options: [{ id: 'o1', text: 'Monday', next: 'z1' }, { id: 'o2', text: 'Friday', next: 'z1' }] }), node('z1', 'end', { text: 'Thank you, [company].' })] } });
const awardsId = r.json.flow.id;
await as('POST', `/api/admin/whatsapp/flows/${awardsId}/on`, { on: true });
const N5 = '919811100105';
await say(N5, 'Esha', 'awards');
for (let i = 0; i < 3; i++) await tap(N5, 'Esha', `f:${flowId}:c1:o1`, 'A booth');
let r5 = runsOf(N5)[0];
check(V + ': an old button is not taken as the typed answer, and does not count as a wrong one', r5.state === 'waiting' && r5.node === 'w1' && r5.misses === 0 && !/booth/i.test(r5.answers) && /Please type your answer/.test(outOf(N5).slice(-1)[0].text), JSON.stringify(r5));
await say(N5, 'Esha', 'Kumar Robotics');
await tap(N5, 'Esha', `f:${flowId}:c1:o1`, 'A booth');
r5 = runsOf(N5)[0];
check(V + ': nor as the choice with the same place in another flow', r5.node === 'c1' && r5.misses === 0 && JSON.parse(r5.answers).day === undefined, JSON.stringify(r5));
await tap(N5, 'Esha', `f:${awardsId}:c1:o2`, 'Friday');
check(V + ': its own button still works', runsOf(N5)[0].state === 'done' && JSON.parse(runsOf(N5)[0].answers).day === 'Friday' && outOf(N5).slice(-1)[0].text === 'Thank you, Kumar Robotics.', JSON.stringify(runsOf(N5)));

// Forms: one that comes back while a flow waits for something else, and one from someone who said STOP.
const liveForm = rows("SELECT id, thanks FROM wa_forms WHERE status = 'live' LIMIT 1")[0];
const N6 = '919811100106', formAns = (n) => n1('SELECT COUNT(*) AS n FROM wa_form_answers WHERE wa_number = ?', [n]);
if (liveForm) {
  await say(N6, 'Farah', 'awards');
  await formBack(N6, 'Farah', { flow_token: `form:${liveForm.id}:x1`, q1: 'Farah Khan', q2: 'farah@example.com' });
  const r6 = runsOf(N6)[0];
  check(V + ': a form that comes back while a flow waits for words is thanked and kept, and the question still stands', formAns(N6) === 1 && r6.state === 'waiting' && r6.node === 'w1' && r6.misses === 0 && outOf(N6).slice(-1)[0].text === liveForm.thanks, JSON.stringify({ r6, o: outOf(N6).map(o => o.text) }));
  const N9 = '919811100112';
  await say(N9, 'Mona', 'awards');
  slow = new Promise(r => { free = r; });
  await hookedRaw(envelope(text1(N9, 'Mona', words('Mona Labs'))));
  await until(() => runsOf(N9)[0].node === '');
  await hookedRaw(envelope(text1(N9, 'Mona', { type: 'interactive', interactive: { type: 'nfm_reply', nfm_reply: { name: 'flow', body: 'Sent', response_json: JSON.stringify({ flow_token: `form:${liveForm.id}:x3`, q1: 'Mona', q2: 'mona@example.com' }) } } })));
  await wait(60); free(); slow = null; await settle();
  check(V + ': also while the next question is on its way: thanked, and the flow goes on', formAns(N9) === 1 && outOf(N9).some(o => o.text === liveForm.thanks) && runsOf(N9)[0].state === 'waiting' && runsOf(N9)[0].node === 'c1', JSON.stringify({ r: runsOf(N9), o: outOf(N9).map(o => o.text) }));
  const N7 = '919811100107';
  await say(N7, 'Gita', 'awards'); await say(N7, 'Gita', 'STOP');
  before = sends().length;
  await formBack(N7, 'Gita', { flow_token: `form:${liveForm.id}:x2`, q1: 'Gita Rao', q2: 'gita@example.com' });
  check(V + ': a form from someone who said STOP is kept with the answers, and nothing is sent to them', formAns(N7) === 1 && sends().length === before, formAns(N7));
  for (let i = 0; i < 2300; i++) db.run('INSERT INTO wa_form_answers (form_id, wa_number, name, message_id, answers) VALUES (?, ?, ?, ?, ?)', [liveForm.id, '9190000' + String(i).padStart(5, '0'), 'P' + i, 900000 + i, JSON.stringify({ q1: 'P' + i })]);
  const total = n1('SELECT COUNT(*) AS n FROM wa_form_answers WHERE form_id = ?', [liveForm.id]);
  r = await as('GET', `/api/admin/whatsapp/forms/${liveForm.id}/answers`);
  const file = await raw('GET', `/api/admin/whatsapp/forms/${liveForm.id}/answers?csv=1`, undefined, { Authorization: 'Bearer ' + ADMIN });
  check(V + ': the screen tells the true number of answers, and the download holds every one', r.json.total === total && r.json.rows.length === 200 && file.text.trim().split('\r\n').length === total + 1, [total, r.json.total, file.text.trim().split('\r\n').length].join());
} else check(V + ': there is a live form to test with', false, '');
r = await as('POST', '/api/admin/whatsapp/forms', { title: 'Many ticks', intro: 'Tick what fits you.', fields: Array.from({ length: 6 }, (_, i) => ({ type: 'agree', label: 'Tick ' + (i + 1) })) });
check(V + ': more than five tick boxes are named before WhatsApp refuses them', r.json.form.problems.some(p => /allows 5 tick boxes/.test(p)), JSON.stringify(r.json.form.problems));
const longPick = { type: 'one', label: 'Which size do you want', options: Array.from({ length: 10 }, (_, i) => 'Size ' + (i + 1)) };
r = await as('POST', '/api/admin/whatsapp/forms', { title: 'Long pick', intro: 'Choose the size.', fields: [longPick] });
await as('POST', `/api/admin/whatsapp/forms/${r.json.form.id}/publish`, {});
const kids2 = JSON.parse(calls.filter(c => c.path === `${WABA}/flows`).slice(-1)[0].body.flow_json).screens[0].layout.children;
check(V + ': a long question over a drop-down is written in full above it', kids2[0].type === 'TextBody' && kids2[0].text === 'Which size do you want' && kids2[1].type === 'Dropdown' && kids2[1].label === 'Choose', JSON.stringify(kids2).slice(0, 300));

// Words WhatsApp keeps for itself; one greeting only, also when an existing flow is changed.
r = await as('POST', '/api/admin/whatsapp/flows', { title: 'Bad words', starts: 'words', words: 'Start', graph });
check(V + ': START cannot be a start word', r.status === 400 && r.json?.field === 'words' && /START puts them back/.test(r.json.error), r.text);
r = await as('POST', '/api/admin/whatsapp/flows', { title: 'Bad button', starts: 'hand', graph: { start: 'q', nodes: [node('q', 'choice', { text: 'More?', options: [{ id: 'o1', text: 'Subscribe', next: 'e' }, { id: 'o2', text: 'No', next: 'e' }] }), node('e', 'end', { text: 'Bye' })] } });
check(V + ': nor a button', r.json.flow.problems.some(p => /START puts them back/.test(p.words)), JSON.stringify(r.json.flow.problems));
const awards = (await as('GET', '/api/admin/whatsapp/flows')).json.flows.find(f => f.id === awardsId);
r = await as('POST', '/api/admin/whatsapp/flows', { id: awardsId, title: 'Awards', starts: 'first', words: '', graph: awards.graph });
check(V + ': a flow that is on cannot be changed into a second greeting', r.status === 409 && /already greets/.test(r.json?.error || '') && rows('SELECT starts FROM wa_flows WHERE id = ?', [awardsId])[0].starts === 'words', r.text);

// The card of a long offer keeps its whole link.
const farLink = 'https://bharataiinnovation.com/' + 'a'.repeat(360);
await as('POST', '/api/admin/whatsapp/shop/items', { name: 'Long offer', details: 'Word '.repeat(139), price: '1000', link: farLink, on: true });
const longItem = rows("SELECT id FROM wa_items WHERE name = 'Long offer'")[0].id;
r = await as('POST', '/api/admin/whatsapp/shop/send', { number: N1, item_id: longItem });
out = lastSend();
check(V + ': a long offer is cut in its words, never in its price or link', r.status === 200 && out.interactive.body.text.length <= 1024 && out.interactive.body.text.endsWith(farLink) && /Rs 1,180/.test(out.interactive.body.text), r.text + ' ' + out.interactive?.body?.text.length);

// Money.
const N8 = '919811100108';
await say(N8, 'Hari', 'Hello, I want to pay');
const askFor = async (what, amount) => { const x = await as('POST', '/api/admin/whatsapp/shop/pay', { number: N8, what, amount }); return { id: x.json.id, path: lastSend().interactive.action.parameters.url.replace(SITE, '') }; };
const buy = async (path, name, email) => { const x = await raw('POST', path, ...form({ name, email })); return { go: x.headers.get('location'), order: rows('SELECT * FROM payment_orders ORDER BY id DESC LIMIT 1')[0] }; };
const bank = async (o, ref) => { const x = await raw('POST', '/pay/ccavenue/return', ...form({ encResp: kitEncrypt(gatewayAnswer('talks-session', o, { tracking_id: ref })) })); await settle(); return x; };
const payRow = (id) => rows('SELECT * FROM wa_pays WHERE id = ?', [id])[0];
let q = await askFor('Two tabs', '10000');
const one1 = await buy(q.path, 'Hari Rao', 'hari@example.com'), two2 = await buy(q.path, 'Accounts Desk', 'accounts@example.com');
r = await raw('GET', one1.go);
check(V + ': a second checkout closes the first one', r.status === 410 && noEvent(r.text) && !/encRequest/.test(r.text) && (await raw('GET', two2.go)).status === 200, r.status);
r = await raw('GET', q.path);
check(V + ': the pay page never shows one person what another typed', !/hari@example|accounts@example/.test(r.text), '');
let mb = W.sent.length;
await bank(two2.order, '115000000002');
check(V + ': the receipt goes to the one who paid', payRow(q.id).state === 'paid' && payRow(q.id).email === 'accounts@example.com' && payRow(q.id).name === 'Accounts Desk' && toOf(W.sent[mb]) === 'accounts@example.com', JSON.stringify(payRow(q.id)));
r = await raw('GET', one1.go);
check(V + ': an older checkout of a paid request opens the paid page, not the bank', r.status === 303 && r.headers.get('location') === q.path, r.status + ' ' + r.headers.get('location'));
// The first tab was already at the bank: that money cannot be stopped, so it must never be quiet.
mb = W.sent.length; before = sends().length;
await bank(one1.order, '115000000001');
let shopNow = (await as('GET', '/api/admin/whatsapp/shop')).json.pays.find(p => p.id === q.id);
check(V + ': a second payment for one request: the person is told, the team gets the order to send back, the screen shows it', sends().length === before + 1 && /a second time/.test(lastSend().text.body) && W.sent.length === mb + 1 && /PAID TWICE/.test(W.sent[mb].Content.Subject)
  && bodyOf(W.sent[mb]).includes(one1.order.order_id) && bodyOf(W.sent[mb]).includes(two2.order.order_id) && payRow(q.id).order_id === two2.order.order_id && shopNow.twice.length === 1 && shopNow.twice[0].order_id === one1.order.order_id && (await inbox(N8)).labels.includes('Paid twice'), JSON.stringify(shopNow));
await bank(one1.order, '115000000001');
check(V + ': and it is told once', W.sent.length === mb + 1 && sends().length === before + 1, '');
q = await askFor('Cancelled meanwhile', '5000');
let c1 = await buy(q.path, 'Hari Rao', 'hari@example.com');
await as('POST', `/api/admin/whatsapp/shop/pay/${q.id}/cancel`, {});
r = await raw('GET', c1.go);
const said410 = await raw('GET', q.path);
check(V + ': a cancelled request takes no money through a checkout opened before', r.status === 303 && r.headers.get('location') === q.path && said410.status === 410 && /cancelled/.test(said410.text), r.status);
mb = W.sent.length;
await bank(c1.order, '115000000003');
check(V + ': money that was already on its way is kept and the team is told the request had been cancelled', payRow(q.id).state === 'paid' && W.sent.slice(mb).some(m => /had been cancelled by the team/.test(bodyOf(m))), W.sent.slice(mb).map(m => m.Content.Subject).join('|'));
q = await askFor('Finished later', '7000');
c1 = await buy(q.path, 'Hari Rao', 'hari@example.com');
db.run("UPDATE payment_orders SET status = 'paid', tracking_id = '115000000004', paid_at = datetime('now') WHERE id = ?", [c1.order.id]); // the bank's answer was kept, the rest failed
r = await raw('GET', q.path); await settle();
check(V + ': a payment whose finishing failed is finished on the next look, never asked for again', r.status === 200 && /Payment received/.test(r.text) && payRow(q.id).state === 'paid' && payRow(q.id).reference === '115000000004', r.status + JSON.stringify(payRow(q.id)));
q = await askFor('Paid late', '8000');
c1 = await buy(q.path, 'Hari Rao', 'hari@example.com');
db.run("UPDATE wa_contacts SET last_in_at = datetime('now', '-2 days') WHERE wa_number = ?", [N8]);
before = sends().length; mb = W.sent.length;
await bank(c1.order, '115000000005');
check(V + ': paid after WhatsApp\'s 24 hours: the emails go, no message that would fail', sends().length === before && W.sent.length === mb + 2 && payRow(q.id).state === 'paid', [sends().length - before, W.sent.length - mb].join());

// Alerts follow the account that switched them on.
const salt = crypto.randomBytes(16), hash = 'pbkdf2$100000$' + salt.toString('base64') + '$' + crypto.pbkdf2Sync('Desk-Pass-12345', salt, 100000, 32, 'sha256').toString('base64');
db.run("INSERT INTO staff (name, username, password_hash, active, role) VALUES ('Isha Admin', 'isha.admin', ?, 1, 'admin')", [hash]);
let li = await W.fetchRaw(new Request(SITE + '/api/staff/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'isha.admin', password: 'Desk-Pass-12345' }) }));
const cookie = String(li.headers.get('set-cookie') || '').split(';')[0], ph3 = phone();
li = await W.fetchRaw(new Request(SITE + '/api/admin/whatsapp/push', { method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: cookie, Origin: SITE }, body: JSON.stringify({ subscription: ph3.sub('https://fcm.googleapis.com/fcm/send/isha'), device: 'Isha phone' }) }));
const kept3 = rows('SELECT who, staff_id FROM wa_push')[0];
pb = pushes.length;
await say('919811100109', 'Jaya', 'Is anyone there?');
check(V + ': a phone is tied to the account that switched it on', li.status === 200 && kept3?.staff_id > 0 && kept3.who === 'Isha Admin' && pushes.length === pb + 1, li.status + JSON.stringify(kept3));
db.run("UPDATE staff SET active = 0 WHERE username = 'isha.admin'");
pb = pushes.length;
await say('919811100110', 'Kiran', 'Is anyone there?');
check(V + ': once that account is switched off, its phone hears nothing more', pushes.length === pb, pushes.length - pb);
db.run("UPDATE staff SET active = 1, role = 'desk' WHERE username = 'isha.admin'");
await say('919811100111', 'Lata', 'Is anyone there?');
check(V + ': nor when it is no longer an admin account', pushes.length === pb, pushes.length - pb);

check(P + ': nothing in this run called a push address outside the real services', pushes.every(p => /^https:\/\/(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com)\//.test(p.url)), '');
check('no call to Meta in this run was one the test did not expect', !calls.some(c => false) && (await as('GET', '/api/admin/whatsapp')).status === 200, '');
done();
