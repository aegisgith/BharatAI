// Built-worker checks for checkout on this site (CCAvenue): the switch, the order,
// the hand-off page, the gateway's answer, the result page and the payments queue.
// Run after `npm run build`:  node scripts/verify/smoke-payments.mjs
//
// The gateway is played by Node's own crypto, written the way CCAvenue's kits
// write it (AES-128-CBC, key = MD5 of the working key, IV 00..0f, hex). If the
// worker's request decrypts here and an answer encrypted here is accepted there,
// the two speak the same wire format. No network, no real credentials.
import crypto from 'node:crypto';
import vm from 'node:vm';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { KEY, SECRETS, kitEncrypt, kitDecrypt, sessionCookie, staffCookie, orderSig, gatewayAnswer, makePayDb } from './pay-db.mjs';
import { standardPriceClock } from './price-clock.mjs';
// This suite states the standard prices (5,898.82 for a Delegate Pass and so on),
// which ended on 5 Nov 2026: from 6 Nov it runs as that day (price-clock.mjs).
// The late prices are checked under "dated prices" below, which pins the clock.
standardPriceClock();
const worker = (await import(new URL('../../dist/_worker.js?' + Date.now(), import.meta.url).href)).default;

const SESSION = 'smoke-session';
const { state, person, DB } = makePayDb();
const envOf = (extra = {}) => new Proxy({ ADMIN_SECRET: 'smoke-admin', SESSION_SECRET: SESSION, DB, ...extra }, { get: (t, k) => (k in t ? t[k] : undefined) });
const LIVE = envOf(SECRETS);
const ctx = { waitUntil() {}, passThroughOnException() {} };
const cookie = (id) => sessionCookie(SESSION, id);
const hit = async (path, init = {}, env = LIVE) => {
  const res = await worker.fetch(new Request('https://bharataiinnovation.com' + path, { redirect: 'manual', ...init }), env, ctx);
  const text = await res.text(); let json = null; try { json = JSON.parse(text); } catch {}
  return { status: res.status, h: Object.fromEntries(res.headers), text, json };
};
const start = (id, pass, env = LIVE) => hit('/api/payments/ccavenue/start', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(id ? { Cookie: cookie(id) } : {}) }, body: JSON.stringify({ pass_type: pass }) }, env);
const back = (encResp, env = LIVE) => hit('/pay/ccavenue/return', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ encResp, orderNo: 'x' }).toString() }, env);
const order = (id) => state.orders.find(o => o.order_id === id);
const sigOf = (orderId, paise) => orderSig(SESSION, orderId, paise);
const answer = (o, over = {}) => gatewayAnswer(SESSION, o, over);
const scriptsParse = (html) => {
  // JavaScript only: a JSON-LD block is data and does not parse as a script.
  const blocks = [...html.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*\btype="application\/ld\+json")[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]).filter(s => s.trim());
  for (const b of blocks) new vm.Script(b);
  return blocks.length;
};
let fails = 0;
const check = (n, ok, d) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  <- ' + d)); if (!ok) fails++; };

// ---- the switch ----
let r = await hit('/api/payments/config', {}, envOf());
check('no secrets: checkout is off', r.status === 200 && r.json?.gateway === 'off', r.status + ' ' + r.text);
r = await hit('/api/payments/config', {}, envOf({ CCAVENUE_MERCHANT_ID: '1', CCAVENUE_ACCESS_CODE: 'x' }));
check('two of three secrets is not enough', r.json?.gateway === 'off', r.text);
state.table = false;
r = await hit('/api/payments/config');
check('secrets set but migration 0045 not run: still off', r.json?.gateway === 'off', r.text);
r = await start(1, 'Delegate Pass');
check('start answers 503 with a sentence for the buyer, and no other gateway', r.status === 503 && r.json?.error === 'not_configured' && /not available just now/.test(r.json?.message || '') && !/muni/i.test(r.text), r.status + ' ' + r.text);
state.table = true;
state.settings.payment_gateway = 'off';
r = await hit('/api/payments/config');
check('Settings payment_gateway = off switches it off without a deploy', r.json?.gateway === 'off', r.text);
state.settings.payment_gateway = 'muni';
r = await hit('/api/payments/config');
check('the old value muni still means off, and sends nobody anywhere else', r.json?.gateway === 'off', r.text);
delete state.settings.payment_gateway;
r = await hit('/api/payments/config');
check('secrets + table: checkout is on this site', r.json?.gateway === 'ccavenue' && /no-store/.test(r.h['cache-control'] || ''), r.text);
r = await hit('/api/payments/config', {}, envOf({ ...SECRETS, SESSION_SECRET: undefined, ADMIN_SECRET: undefined }));
check('no session secret: stays off (an order must belong to someone)', r.json?.gateway === 'off', r.text);

// ---- starting an order ----
person(1);
person(2, { badge_type: 'Delegate Pass', payment_status: 'paid' });
person(3, { badge_type: 'Exhibitor', payment_status: 'waived' });
person(4, { badge_type: 'VIP Pass', payment_status: 'pending' });
person(5, { name: 'Renée O’Brien & Sons <b>', mobile: '12345', city: 'New Delhi', email: 'bad address' });
r = await start(null, 'Delegate Pass');
check('start needs a session', r.status === 401, r.status + ' ' + r.text);
r = await start(1, 'Visitor Pass');
check('start refuses a pass that is not a paid tier', r.status === 400, r.status + ' ' + r.text);
r = await start(2, 'Delegate Pass');
check('a confirmed Delegate is not charged for the same pass again, and is told about the step up', r.status === 409 && /already confirmed/.test(r.json?.error || '') && /move up to Premium Delegate Pass or VIP Pass for the difference/.test(r.json?.error || ''), r.status + ' ' + r.text);
r = await start(2, 'Academic Pass');
check('nor moved down to a cheaper pass', r.status === 409 && /already confirmed/.test(r.json?.error || ''), r.status + ' ' + r.text);
r = await start(3, 'Delegate Pass');
check('an Exhibitor pass cannot be changed by paying', r.status === 409 && /organisers/.test(r.json?.error || ''), r.status + ' ' + r.text);
r = await start(1, 'Delegate Pass');
const A = r.json || {};
check('a Visitor can start a Delegate payment', r.status === 201 && /^BAI1-[A-Z0-9]{8,18}$/.test(A.order_id || '') && A.amount === 5898.82 && (A.pay_url || '').startsWith('/pay/ccavenue/' + A.order_id + '.'), r.status + ' ' + r.text);
check('the order carries our price: 4,999 + 18% GST, in paise', order(A.order_id)?.base_paise === 499900 && order(A.order_id)?.gst_paise === 89982 && order(A.order_id)?.amount_paise === 589882 && order(A.order_id)?.previous_badge === 'Visitor Pass', JSON.stringify(order(A.order_id)));
r = await start(4, 'VIP Pass');
const V = r.json || {};
check('a pending VIP can pay: 19,999 + GST', r.status === 201 && order(V.order_id)?.amount_paise === 2359882, r.status + ' ' + r.text);
r = await start(4, 'Academic Pass');
check('Academic is 999 + GST', r.status === 201 && order(r.json.order_id)?.amount_paise === 117882, r.status + ' ' + r.text);
state.recent = 10;
r = await start(1, 'Delegate Pass');
check('the eleventh order in an hour is refused', r.status === 429, r.status + ' ' + r.text);
state.recent = null;

// ---- the hand-off page ----
r = await hit(A.pay_url);
const enc = (r.text.match(/name="encRequest" value="([0-9a-f]+)"/) || [])[1] || '';
check('checkout page posts to the live gateway', r.status === 200 && r.text.includes('action="https://secure.ccavenue.com/transaction/transaction.do?command=initiateTransaction"') && r.text.includes('name="access_code" value="AVSM00KE00TE00ST00"'), r.status);
check('checkout page is never cached and its script parses', /no-store/.test(r.h['cache-control'] || '') && scriptsParse(r.text) === 1, r.h['cache-control']);
check('the working key never reaches the page', !r.text.includes(KEY), 'key in page');
let sent = {};
try { sent = Object.fromEntries(new URLSearchParams(kitDecrypt(enc))); } catch (e) { sent = { error: e.message }; }
check('the request decrypts with the kit algorithm (AES-128-CBC, MD5 key)', sent.merchant_id === '9900001' && sent.order_id === A.order_id, JSON.stringify(sent).slice(0, 200));
check('amount, currency and return address are ours', sent.amount === '5898.82' && sent.currency === 'INR' && sent.redirect_url === 'https://bharataiinnovation.com/pay/ccavenue/return' && sent.cancel_url === sent.redirect_url, JSON.stringify(sent).slice(0, 300));
check('the order signature rides along as merchant_param1', sent.merchant_param1 === sigOf(A.order_id, 589882) && sent.merchant_param2 === 'Delegate Pass', sent.merchant_param1);
check('billing details are passed so the buyer does not retype them', sent.billing_name === 'Asha Rao' && sent.billing_tel === '9820012345' && sent.billing_email === 'a1@example.com' && sent.billing_city === 'Mumbai', JSON.stringify(sent).slice(0, 400));
r = await hit(A.pay_url, {}, envOf({ ...SECRETS, CCAVENUE_ENV: 'test' }));
check('CCAVENUE_ENV=test points at the sandbox', r.text.includes('action="https://test.ccavenue.com/transaction/'), r.status);
r = await hit('/pay/ccavenue/' + A.order_id + '.' + '0'.repeat(24));
check('a forged checkout link is refused', r.status === 404 && !r.text.includes('encRequest'), r.status);
r = await start(5, 'Delegate Pass');
const odd = await hit(r.json.pay_url);
let oddSent = {};
try { oddSent = Object.fromEntries(new URLSearchParams(kitDecrypt((odd.text.match(/name="encRequest" value="([0-9a-f]+)"/) || [])[1] || ''))); } catch (e) { oddSent = { error: e.message }; }
check('awkward billing text is cleaned, a bad phone or email is left out', oddSent.billing_name === 'Renee O Brien Sons b' && !('billing_tel' in oddSent) && !('billing_email' in oddSent) && oddSent.billing_city === 'New Delhi', JSON.stringify(oddSent).slice(0, 300));
for (const len of [1, 31, 32, 55, 56, 63, 64, 65, 120]) {
  const k = 'k'.repeat(len);
  const page = await hit(A.pay_url, {}, envOf({ ...SECRETS, CCAVENUE_WORKING_KEY: k }));
  let ok = false;
  try { ok = new URLSearchParams(kitDecrypt((page.text.match(/name="encRequest" value="([0-9a-f]+)"/) || [])[1] || '', k)).get('order_id') === A.order_id; } catch {}
  check('MD5 matches Node for a ' + len + '-character key', ok, 'decrypt failed');
}
const old = order(A.order_id).created_at;
order(A.order_id).created_at = '2026-01-01 00:00:00';
r = await hit(A.pay_url);
check('a checkout link older than an hour is closed', r.status === 410 && !r.text.includes('encRequest'), r.status);
order(A.order_id).created_at = old;

// ---- answers that must not be believed ----
const before = JSON.stringify([state.orders, state.attendees]);
const unconfirmed = (x) => x.status === 303 && x.h.location === '/pay/result';
r = await back('zz-not-hex');
check('rubbish is answered with the plain unconfirmed page', unconfirmed(r), r.status + ' ' + r.h.location);
r = await back(kitEncrypt(answer(order(A.order_id)), 'some-other-working-key-0000000000'));
check('an answer encrypted with another key is not believed', unconfirmed(r), r.status + ' ' + r.h.location);
r = await back(kitEncrypt(answer(order(A.order_id), { merchant_param1: sigOf(V.order_id, 2359882) })));
check('an answer carrying another order\'s signature is not believed', unconfirmed(r), r.status + ' ' + r.h.location);
r = await back(kitEncrypt(answer({ ...order(A.order_id), order_id: 'BAI1-ZZZZZZZZZZZZ' })));
check('an answer for an order we never made is not believed', unconfirmed(r), r.status + ' ' + r.h.location);
r = await back(kitEncrypt(answer(order(A.order_id)) + '&order_status=Success&order_id=' + V.order_id));
check('an answer that says a thing twice is not believed', unconfirmed(r), r.status + ' ' + r.h.location);
{
  // Blocks cut from the VIP order's "Failure" pasted over the head of a paid
  // Delegate "Success": the join decrypts to noise, and noise is not an answer.
  const good = kitEncrypt(answer(order(A.order_id)));
  const other = kitEncrypt(answer(order(V.order_id), { order_status: 'Failure' }));
  r = await back(other.slice(0, 64) + good.slice(64));
  check('blocks pasted from another answer are not believed', unconfirmed(r), r.status + ' ' + r.h.location);
  const flipped = good.slice(0, 40) + (good[40] === '0' ? '1' : '0') + good.slice(41);
  r = await back(flipped);
  check('a flipped bit is not believed', unconfirmed(r), r.status + ' ' + r.h.location);
}
check('none of that touched an order or a pass', JSON.stringify([state.orders, state.attendees]) === before && state.audits.length === 0, 'state changed');

// ---- answers that are believed ----
r = await back(kitEncrypt(answer(order(V.order_id), { amount: '1178.82', mer_amount: '1178.82' })));
check('"Success" for the wrong amount unlocks nothing and is flagged', r.status === 303 && r.h.location.startsWith('/pay/result?o=') && order(V.order_id).status === 'mismatch' && state.attendees[4].payment_status === 'pending' && state.audits.some(a => a.action === 'payment.mismatch'), order(V.order_id).status + ' ' + state.attendees[4].payment_status);
r = await hit(r.h.location);
check('the buyer is told the payment is being checked', r.status === 200 && /need to check this payment/.test(r.text) && r.text.includes(V.order_id), r.status);

r = await start(4, 'VIP Pass');
const V2 = r.json;
r = await back(kitEncrypt(answer(order(V2.order_id), { order_status: 'Aborted', tracking_id: 'null', status_message: 'N' })));
check('a cancelled payment is recorded as aborted, pass still pending', order(V2.order_id).status === 'aborted' && state.attendees[4].payment_status === 'pending', order(V2.order_id).status);
r = await hit(r.h.location);
check('the cancelled page offers another try, and its script parses', /You cancelled the payment/.test(r.text) && r.text.includes('id="again"') && scriptsParse(r.text) === 1, r.status);
r = await hit(V2.pay_url);
check('a used checkout link does not go to the gateway again', r.status === 410, r.status);

r = await start(4, 'VIP Pass');
const V3 = r.json;
r = await back(kitEncrypt(answer(order(V3.order_id), { order_status: 'Failure', failure_message: 'Declined by bank <script>', status_message: 'N' })));
const failedPage = await hit(r.h.location);
check('a declined payment is recorded as failed and the reason is shown escaped', order(V3.order_id).status === 'failed' && failedPage.text.includes('Declined by bank &lt;script&gt;') && !failedPage.text.includes('bank <script>'), order(V3.order_id).status);

const auditsBefore = state.audits.length;
r = await back(kitEncrypt(answer(order(A.order_id))));
const paidUrl = r.h.location || '';
check('a genuine Success marks the order paid', r.status === 303 && paidUrl.startsWith('/pay/result?o=') && order(A.order_id).status === 'paid' && order(A.order_id).tracking_id === '115023456789' && !!order(A.order_id).paid_at, r.status + ' ' + order(A.order_id).status);
check('and unlocks the pass: badge, paid, amount, conference yes', state.attendees[1].badge_type === 'Delegate Pass' && state.attendees[1].payment_status === 'paid' && state.attendees[1].payment_amount === '5898.82' && state.attendees[1].main_event === 1, JSON.stringify(state.attendees[1]));
check('and puts them on the lunch count: a Delegate Pass includes lunch', state.attendees[1].lunch_inclusion === 'Yes', JSON.stringify(state.attendees[1].lunch_inclusion));
check('and is written to the audit log as the gateway', state.audits.length === auditsBefore + 1 && state.audits[state.audits.length - 1].action === 'payment.received' && /115023456789/.test(state.audits[state.audits.length - 1].detail || ''), JSON.stringify(state.audits.slice(-1)));
r = await hit(paidUrl);
check('the result page confirms it with amount and reference', r.status === 200 && /Payment received/.test(r.text) && r.text.includes('5,898.82') && r.text.includes('115023456789') && r.text.includes(A.order_id), r.status);
check('opened without the buyer\'s session, the result page carries nothing personal', !r.text.includes('agba_user') && !r.text.includes('a1@example.com'), 'details in page');
r = await hit(paidUrl, { headers: { Cookie: cookie(1) } });
check('opened by the buyer, it leaves the app its signed-in note, and the script parses', r.text.includes('agba_user') && r.text.includes('a1@example.com') && scriptsParse(r.text) === 1, 'no seed');
r = await hit(paidUrl, { headers: { Cookie: cookie(2) } });
check('opened by somebody else who is signed in, it leaves nothing', !r.text.includes('agba_user'), 'seed for a stranger');
const updates = state.attendeeUpdates.length;
r = await back(kitEncrypt(answer(order(A.order_id))));
check('the same answer again changes nothing and mails nobody', r.h.location === paidUrl && state.attendeeUpdates.length === updates && state.audits.length === auditsBefore + 1, state.attendeeUpdates.length + ' updates');
r = await back(kitEncrypt(answer(order(A.order_id), { order_status: 'Failure' })));
check('a later "Failure" cannot undo a paid order', order(A.order_id).status === 'paid' && state.attendees[1].payment_status === 'paid', order(A.order_id).status);
r = await hit(A.pay_url);
check('the checkout link of a paid order goes to the result, not the gateway', r.status === 303 && (r.h.location || '').startsWith('/pay/result?o='), r.status);
r = await start(1, 'Delegate Pass');
check('having paid, they cannot be charged for the same pass again', r.status === 409, r.status + ' ' + r.text);

// ---- a confirmed pass moves up for the difference (28 Oct 2026) ----
r = await start(1, 'VIP Pass');
const UP = r.json || {};
check('a confirmed Delegate can start a VIP upgrade: (19,999 - 4,999) + 18% GST', r.status === 201 && UP.amount === 17700 && order(UP.order_id)?.base_paise === 1500000 && order(UP.order_id)?.gst_paise === 270000 && order(UP.order_id)?.amount_paise === 1770000 && order(UP.order_id)?.previous_badge === 'Delegate Pass', r.status + ' ' + r.text);
r = await hit(UP.pay_url);
check('the hand-off page says it is an upgrade, for the difference', r.status === 200 && /Upgrade to VIP Pass/.test(r.text) && r.text.includes('17,700.00'), r.status);
const upAudits = state.audits.length;
r = await back(kitEncrypt(answer(order(UP.order_id))));
check('paying the difference makes the pass a VIP Pass and adds up what was paid in all', order(UP.order_id).status === 'paid' && state.attendees[1].badge_type === 'VIP Pass' && state.attendees[1].payment_status === 'paid' && state.attendees[1].payment_amount === '23598.82', JSON.stringify(state.attendees[1]));
check('and the audit names the pass it moved up from', state.audits.length === upAudits + 1 && /"upgrade_from":"Delegate Pass"/.test(state.audits[state.audits.length - 1].detail || ''), JSON.stringify(state.audits.slice(-1)));
r = await start(1, 'Premium Delegate Pass');
check('a VIP has nowhere further up to go', r.status === 409 && /write to register@/.test(r.json?.error || ''), r.status + ' ' + r.text);

r = await start(5, 'Delegate Pass');
const S = r.json;
state.attendees[5].badge_type = 'Speaker';
r = await back(kitEncrypt(answer(order(S.order_id))));
check('a pass set by hand meanwhile is left alone; the payment is still recorded', order(S.order_id).status === 'paid' && state.attendees[5].badge_type === 'Speaker' && /left as Speaker/.test(state.audits[state.audits.length - 1].detail || ''), state.attendees[5].badge_type);

r = await hit('/pay/result');
check('no link: the plain unconfirmed page, which promises nothing', r.status === 200 && /could not confirm a payment/.test(r.text) && !/Payment received/.test(r.text), r.status);
r = await hit('/pay/result?o=' + A.order_id + '.' + 'f'.repeat(24));
check('a forged result link shows the same plain page', /could not confirm a payment/.test(r.text), r.status);
r = await hit('/pay/ccavenue/return', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'encResp=' + kitEncrypt(answer(order(A.order_id))) }, envOf());
check('with the secrets removed an answer is ignored, not an error', r.status === 303 && r.h.location === '/pay/result', r.status);

// ---- the payments queue ----
r = await hit('/api/admin/payments-pending');
check('payments queue refuses without admin', r.status === 401, r.status);
r = await hit('/api/admin/payments-pending', { headers: { Authorization: 'Bearer smoke-admin' } });
const q = r.json || {};
const vip = (q.results || []).find(x => x.id === 4);
check('queue: a pending VIP shows the expected amount and their last online attempt', q.ready === true && q.gateway === 'ccavenue' && vip?.expected === 23598.82 && vip?.last_order?.order_id === V3.order_id && vip?.last_order?.status === 'failed', JSON.stringify(vip));
const allOk = (g) => !!g && Object.keys(g).length === 6 && Object.values(g).every(v => v === 'ok');
check('queue: with everything in place, every gateway check reads ok', allOk(q.gateway_checks), JSON.stringify(q.gateway_checks));
check('queue: no secret value is ever in the answer', !r.text.includes(KEY) && !r.text.includes(SECRETS.CCAVENUE_ACCESS_CODE) && !r.text.includes(SECRETS.CCAVENUE_MERCHANT_ID), 'secret in answer');
r = await hit('/api/admin/payments-pending', { headers: { Authorization: 'Bearer smoke-admin' } }, envOf());
check('queue: with no secrets it says which three are missing', r.json?.gateway === 'off' && ['CCAVENUE_MERCHANT_ID', 'CCAVENUE_ACCESS_CODE', 'CCAVENUE_WORKING_KEY'].every(k => r.json?.gateway_checks?.[k] === 'missing') && r.json?.gateway_checks?.payment_orders_table === 'ok', JSON.stringify(r.json?.gateway_checks));
r = await hit('/api/admin/payments-pending', { headers: { Authorization: 'Bearer smoke-admin' } }, envOf({ ...SECRETS, CCAVENUE_WORKING_KEY: 'pasted with the wrong row' }));
check('queue: a working key that is not 32 hex characters is reported, not hidden', r.json?.gateway_checks?.CCAVENUE_WORKING_KEY === 'set, but not the usual shape' && !r.text.includes('pasted with the wrong row'), JSON.stringify(r.json?.gateway_checks));
state.settings.payment_gateway = 'off';
r = await hit('/api/admin/payments-pending', { headers: { Authorization: 'Bearer smoke-admin' } });
check('queue: the Settings switch is reported', r.json?.gateway === 'off' && /^off/.test(r.json?.gateway_checks?.switch || ''), JSON.stringify(r.json?.gateway_checks));
delete state.settings.payment_gateway;
const paid = (q.paid_online || []).find(x => x.order_id === A.order_id);
check('queue: a payment taken here waits for its invoice, order and reference filled in', paid?.amount === 5898.82 && paid?.tracking_id === '115023456789' && paid?.badge_type === 'Delegate Pass' && paid?.id === 1 && !!paid?.paid_on, JSON.stringify(paid));
state.invoices.push({ order_ref: A.order_id });
r = await hit('/api/admin/payments-pending', { headers: { Authorization: 'Bearer smoke-admin' } });
check('queue: raising the invoice takes it off the list', !(r.json?.paid_online || []).some(x => x.order_id === A.order_id), JSON.stringify(r.json?.paid_online));

// ---- the finance page ----
state.staff[3] = { id: 3, name: 'Finance Person', username: 'fin', active: 1, role: 'finance' };
r = await hit('/api/finance/payments-pending');
check('finance queue refuses without a finance sign-in', r.status === 401, r.status);
r = await hit('/api/finance/payments-pending', { headers: { Cookie: staffCookie(SESSION, 3) } });
check('finance queue lists payments taken here', r.status === 200 && (r.json?.paid_online || []).some(x => x.order_id === S.order_id), r.status + ' ' + r.text.slice(0, 120));
r = await hit('/finance', { headers: { Cookie: staffCookie(SESSION, 3) } });
let fin = 0; try { fin = scriptsParse(r.text); } catch (e) { fin = -1; console.log('  /finance script: ' + e.message); }
check('/finance renders and its script parses', r.status === 200 && fin === 1, r.status + ' ' + fin);
for (const m of ['id="online-card"', 'openForm(i, fromOnline)', 'Raise invoice', '/static/invoice-desk.js', 'InvoiceDesk.list(']) check('/finance carries ' + m, r.text.includes(m), 'missing');

// ---- checkout follow-up: a form closed before Proceed, and "remind to pay" ----
const mail = [];
const realFetch = globalThis.fetch;
const onward = [];
globalThis.fetch = async (u, init) => {
  if (String(u) === 'https://network.bellaward.com/pay/ccavenue/notify') { onward.push(init); return new Response('OK'); }
  if (String(u).includes('api.elasticemail.com')) {
    const b = JSON.parse(init.body);
    mail.push({ to: b.Recipients.To[0], bcc: b.Recipients.BCC || [], subject: b.Content.Subject, html: b.Content.Body[0].Content, attachments: b.Content.Attachments || [] });
    return new Response(JSON.stringify({ TransactionID: 't' }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  }
  return realFetch(u, init);
};
const MAIL = envOf({ ...SECRETS, ELASTIC_EMAIL_API_KEY: 'smoke-mail' });
const lead = (body, env = MAIL, ip = '203.0.113.7') => hit('/api/payments/checkout-lead', { method: 'POST', headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': ip }, body: JSON.stringify(body) }, env);
const adminGet = (path, env = MAIL) => hit(path, { headers: { Authorization: 'Bearer smoke-admin' } }, env);
const remind = (body, env = MAIL) => hit('/api/admin/payments/remind', { method: 'POST', headers: { Authorization: 'Bearer smoke-admin', 'Content-Type': 'application/json' }, body: JSON.stringify(body) }, env);
const rows = async () => ((await adminGet('/api/admin/payments/abandoned')).json?.results || []);
const leadRow = (email) => state.leads.find(l => l.email === email);

state.leadsTable = false;
r = await lead({ email: 'early@example.com', pass_type: 'Delegate Pass' });
check('before migration 0046 the form carries on and nothing is kept', r.json?.ok === true && state.leads.length === 0, r.text);
r = await adminGet('/api/admin/payments/abandoned');
check('before 0046 the list still answers, and says forms are not kept yet', r.status === 200 && r.json?.leads_ready === false && (r.json?.results || []).some(x => x.id === 4), r.status + ' ' + r.text.slice(0, 150));
r = await remind({ kind: 'attendee', id: 4 });
check('before 0046 a reminder is refused, so nobody can be sent two', r.status === 503 && /0046/.test(r.json?.error || '') && mail.length === 0, r.status + ' ' + r.text);
state.leadsTable = true;

r = await lead({ page: 'register', email: 'Meera.Lead@Example.com', name: 'Meera Lead', mobile: '9820011111', company: 'Lead Co', pass_type: 'Delegate Pass' });
check('a form closed before Proceed is kept, and the answer is a plain ok', r.status === 200 && r.text === '{"ok":true}' && leadRow('meera.lead@example.com')?.name === 'Meera Lead', r.text + ' ' + JSON.stringify(state.leads));
r = await lead({ page: 'register', email: 'meera.lead@example.com', name: '', city: 'Pune', pass_type: 'VIP Pass' });
check('a later keystroke adds to it and an empty field wipes nothing', leadRow('meera.lead@example.com')?.name === 'Meera Lead' && leadRow('meera.lead@example.com')?.city === 'Pune' && leadRow('meera.lead@example.com')?.pass_type === 'VIP Pass' && state.leads.length === 1, JSON.stringify(state.leads));
const keptBefore = state.leads.length;
for (const bad of [{ email: 'not-an-email', pass_type: 'Delegate Pass' }, { email: 'x@y.com', pass_type: 'Visitor Pass' }, { email: '<b>@x.com', pass_type: 'VIP Pass' }]) {
  r = await lead(bad);
  check('a bad lead gets the same answer and is not kept: ' + JSON.stringify(bad).slice(0, 48), r.text === '{"ok":true}' && state.leads.length === keptBefore, r.text);
}
r = await lead({ email: 'a2@example.com', pass_type: 'VIP Pass' });
check('an address already registered gets the very same answer', r.status === 200 && r.text === '{"ok":true}', r.text);
state.ipCount = 30;
r = await lead({ email: 'flood@example.com', pass_type: 'Delegate Pass' });
check('the 31st new lead in an hour from one address is not kept, same answer', r.text === '{"ok":true}' && !leadRow('flood@example.com'), r.text);
state.ipCount = null;

r = await hit('/api/admin/payments/abandoned', {}, MAIL);
check('the follow-up list needs admin', r.status === 401, r.status);
person(20, { name: 'Old Registrant', email: 'old@example.com', badge_type: 'Delegate Pass', payment_status: 'pending', created_at: '2026-09-20 10:00:00' });
person(21, { name: 'Gone Away', email: 'gone@example.com', badge_type: 'Delegate Pass', payment_status: 'pending', unsubscribed_at: '2026-09-30 10:00:00' });
person(22, { name: 'At Checkout', email: 'now@example.com', badge_type: 'Academic Pass', payment_status: 'pending' });
await start(22, 'Academic Pass');
person(23, { name: 'Vee Visitor', email: 'vee@example.com', badge_type: 'Visitor Pass', payment_status: 'paid' });
await lead({ page: 'app', email: 'vee@example.com', name: 'Vee Visitor', pass_type: 'Delegate Pass' });
let list = await rows();
const L = list.find(x => x.kind === 'lead' && x.email === 'meera.lead@example.com');
check('the lead is listed with what they typed and the price', L && L.name === 'Meera Lead' && L.pass_type === 'VIP Pass' && L.amount === 23598.82 && L.stage === 'form_only', JSON.stringify(L));
check('a lead from a minute ago is not reminded yet: they may still be on the form', L && /still filling in/.test(L.why_not || ''), JSON.stringify(L));
check('an address that is a paid registration is not a lead', !list.some(x => x.kind === 'lead' && x.email === 'a2@example.com'), JSON.stringify(list.map(x => x.email)));
const V4 = list.find(x => x.kind === 'attendee' && x.id === 4);
check('a pending VIP whose payment failed is listed and can be reminded', V4 && V4.stage === 'failed' && !V4.why_not && V4.amount === 23598.82, JSON.stringify(V4));
const O = list.find(x => x.kind === 'attendee' && x.id === 20);
check('registered before online checkout and never tried here: flagged as maybe paid on mUni', O && O.before_online === true && O.stage === 'none', JSON.stringify(O));
const G = list.find(x => x.kind === 'attendee' && x.id === 21);
check('an unsubscribed person is listed but never reminded', G && /unsubscribed/.test(G.why_not || ''), JSON.stringify(G));
const N = list.find(x => x.kind === 'attendee' && x.id === 22);
check('someone on the CCAvenue page right now is not reminded', N && N.stage === 'at_checkout' && /right now/.test(N.why_not || ''), JSON.stringify(N));
const U = list.find(x => x.kind === 'lead' && x.email === 'vee@example.com');
check('a Visitor who started an upgrade and closed the form is a lead', U && U.stage === 'upgrade_started' && U.attendee_id === 23, JSON.stringify(U));
check('no secret value is in the list', !JSON.stringify(list).includes(KEY), 'secret in list');
state.orders.find(o => o.attendee_id === 22).created_at = '2026-01-01 00:00:00';
list = await rows();
const N2 = list.find(x => x.kind === 'attendee' && x.id === 22) || {};
check('an order nobody answered for ten minutes reads as "left the CCAvenue page"', N2.stage === 'abandoned' && /left the CCAvenue page/.test(N2.stage_label || '') && !N2.why_not, JSON.stringify(N2));
r = await adminGet('/api/admin/payments-pending');
check('and the payments queue says the same', (r.json?.results || []).find(x => x.id === 22)?.last_order?.status === 'abandoned', JSON.stringify((r.json?.results || []).find(x => x.id === 22)));

r = await remind({ kind: 'lead', id: L.id });
check('a lead still on the form is sent nothing', /still filling in/.test(r.json?.skipped || '') && mail.length === 0, r.text);
r = await remind({ kind: 'lead', id: L.id, preview: true });
check('Preview shows the email and sends nothing', r.status === 200 && /Finish registering/.test(r.json?.html || '') && r.json?.to === 'meera.lead@example.com' && (r.json?.html || '').includes('#preview') && mail.length === 0, r.status + ' ' + r.text.slice(0, 120));
leadRow('meera.lead@example.com').updated_at = '2026-01-01 00:00:00';
r = await remind({ kind: 'lead', id: L.id });
const m1 = mail[mail.length - 1] || {};
const resume = ((m1.html || '').match(/\/register\?resume=([^"&]+)/) || [])[1];
check('a lead is sent one reminder with a link back into the form', r.json?.sent === true && m1.to === 'meera.lead@example.com' && /Finish registering for your VIP Pass/.test(m1.subject || '') && !!resume, r.text + ' ' + (m1.subject || ''));
check('it is campaign mail: it carries the unsubscribe link', /unsubscribe\?e=/.test(m1.html || ''), 'no unsubscribe link');
check('it gives the price with GST, and says nothing about mUni', /23,598\.82/.test(m1.html || '') && !/mUni/i.test(m1.html || ''), 'copy');
check('the reminder is recorded and audited', !!leadRow('meera.lead@example.com').reminded_at && leadRow('meera.lead@example.com').reminder_count === 1 && state.audits.some(a => a.action === 'payment.reminder'), JSON.stringify(leadRow('meera.lead@example.com')));
r = await hit('/api/payments/checkout-lead?t=' + resume, {}, MAIL);
check('the link fills the form in again with what they typed', r.status === 200 && r.json?.name === 'Meera Lead' && r.json?.city === 'Pune' && r.json?.pass_type === 'VIP Pass' && r.json?.email === 'meera.lead@example.com' && /no-store/.test(r.h['cache-control'] || ''), r.status + ' ' + r.text);
const forged = decodeURIComponent(resume || '').replace(/.$/, (ch) => (ch === '0' ? '1' : '0'));
r = await hit('/api/payments/checkout-lead?t=' + encodeURIComponent(forged), {}, MAIL);
check('a changed link fills in nothing', r.status === 404 && !r.text.includes('Meera'), r.status + ' ' + r.text);
r = await remind({ kind: 'lead', id: L.id });
check('a second reminder is refused', /reminded/.test(r.json?.skipped || '') && mail.length === 1, r.text);
r = await remind({ kind: 'lead', id: L.id, again: true });
check('even "Remind again" waits a day', /less than a day/.test(r.json?.skipped || '') && mail.length === 1, r.text);

r = await remind({ kind: 'attendee', id: 4 });
const m2 = mail[mail.length - 1] || {};
check('a pending VIP gets a one-tap sign-in link straight back to checkout', r.json?.sent === true && m2.to === 'a4@example.com' && /action=pay&amp;pass=vip|action=pay&pass=vip/.test(m2.html || '') && /token=[0-9a-f]{20,}/.test(m2.html || '') && /is waiting/.test(m2.subject || ''), r.text + ' ' + ((m2.html || '').match(/href="[^"]*app\?[^"]*"/) || [''])[0].slice(0, 120));
check('a registration from today is not told about mUni', !/mUni/i.test(m2.html || ''), 'mUni line');
r = await remind({ kind: 'attendee', id: 20 });
const m3 = mail[mail.length - 1] || {};
check('someone who registered before online checkout is told to reply if they already paid', r.json?.sent === true && m3.to === 'old@example.com' && /do not pay again/.test(m3.html || '') && /mUni Campus/.test(m3.html || ''), r.text);
r = await remind({ kind: 'attendee', id: 21 });
check('an unsubscribed person is never sent one', /unsubscribed/.test(r.json?.skipped || '') && !mail.some(m => m.to === 'gone@example.com'), r.text);
leadRow('vee@example.com').updated_at = '2026-01-01 00:00:00';
r = await remind({ kind: 'lead', id: U.id });
const m4 = mail[mail.length - 1] || {};
check('a Visitor who started an upgrade is signed in and sent back to the Delegate form', r.json?.sent === true && m4.to === 'vee@example.com' && /action=pay&(amp;)?pass=delegate/.test(m4.html || '') && /started upgrading/.test(m4.html || ''), r.text);
person(24, { name: 'Bounce Back', email: 'bounce@example.com', badge_type: 'Delegate Pass', payment_status: 'pending' });
r = await remind({ kind: 'attendee', id: 24 }, envOf(SECRETS));
check('a reminder that could not go is recorded as failed and can be tried again', r.status === 502 && r.json?.sent === false && !!leadRow('bounce@example.com')?.reminder_error && !leadRow('bounce@example.com')?.reminded_at, r.status + ' ' + r.text);
list = await rows();
check('and the list says why', !!(list.find(x => x.id === 24) || {}).reminder_error && !(list.find(x => x.id === 24) || {}).reminded_at, JSON.stringify(list.find(x => x.id === 24)));
r = await remind({ kind: 'attendee', id: 24 });
check('the retry goes', r.json?.sent === true && mail.some(m => m.to === 'bounce@example.com'), r.text);
r = await remind({ kind: 'attendee', id: 99999 });
check('someone not waiting to pay is sent nothing', /no longer waiting/.test(r.json?.skipped || ''), r.text);
r = await hit('/api/admin/payments/remind', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"kind":"attendee","id":4}' }, MAIL);
check('sending a reminder needs admin', r.status === 401, r.status);

// ---- the reminder goes by itself: the minute clock (29 Oct 2026) ----
const CRON = envOf({ ...SECRETS, ELASTIC_EMAIL_API_KEY: 'smoke-mail', CRON_SECRET: 'smoke-cron' });
const tick = (env = CRON) => hit('/api/cron/tick', { method: 'POST', headers: { Authorization: 'Bearer smoke-cron', 'Content-Type': 'application/json' }, body: '{"max_seconds":0}' }, env);
const ago = (min) => new Date(Date.now() - min * 60000).toISOString().slice(0, 19).replace('T', ' ');
const addOrder = (id, status, created, answered) => state.orders.push({ id: state.orders.length + 1, order_id: 'BAI' + id + '-AUTO' + String(state.orders.length).padStart(8, '0'), attendee_id: id, pass_type: state.attendees[id].badge_type, status, created_at: created, responded_at: answered || null, amount_paise: 1 });
const sentTo = async (run) => { const before = mail.length; const res = await run(); return { res, to: mail.slice(before).map(m => m.to).sort(), mails: mail.slice(before) }; };
const row = (list, kind, key) => list.find(x => x.kind === kind && (kind === 'lead' ? x.email === key : x.id === key)) || {};
person(60, { name: 'Quiet Five', email: 'q60@example.com', badge_type: 'Delegate Pass', payment_status: 'pending', created_at: ago(6) });
person(61, { name: 'Failed Just Now', email: 'f61@example.com', badge_type: 'Delegate Pass', payment_status: 'pending', created_at: ago(9) });
addOrder(61, 'failed', ago(3), ago(2));
person(62, { name: 'On The Page', email: 'p62@example.com', badge_type: 'Academic Pass', payment_status: 'pending', created_at: ago(4) });
addOrder(62, 'created', ago(3));
person(63, { name: 'Two Days Ago', email: 'o63@example.com', badge_type: 'Delegate Pass', payment_status: 'pending', created_at: ago(2 * 24 * 60) });
person(64, { name: 'Said No', email: 'n64@example.com', badge_type: 'Delegate Pass', payment_status: 'pending', created_at: ago(6), unsubscribed_at: ago(60) });
person(65, { name: 'Bank Deciding', email: 'b65@example.com', badge_type: 'VIP Pass', payment_status: 'pending', created_at: ago(30) });
addOrder(65, 'awaited', ago(25), ago(20));
person(66, { name: 'Upgrading Now', email: 'u66@example.com', badge_type: 'Visitor Pass', payment_status: 'paid' });
await lead({ page: 'app', email: 'u66@example.com', name: 'Upgrading Now', pass_type: 'Delegate Pass' });
leadRow('u66@example.com').updated_at = ago(8);
addOrder(66, 'created', ago(7));
await lead({ page: 'register', email: 'formfive@example.com', name: 'Form Five', pass_type: 'Delegate Pass' });
leadRow('formfive@example.com').updated_at = ago(6);
await lead({ page: 'register', email: 'typing@example.com', name: 'Still Typing', pass_type: 'VIP Pass' }, MAIL, '203.0.113.8');

r = await adminGet('/api/admin/payments/abandoned');
list = r.json?.results || [];
check('the list says the reminder goes by itself, and how soon', r.json?.auto?.on === true && r.json?.auto?.quiet_minutes === 5 && r.json?.auto?.page_minutes === 10, JSON.stringify(r.json?.auto));
check('five quiet minutes after registering: due now', row(list, 'attendee', 60).auto === 'due', JSON.stringify(row(list, 'attendee', 60)));
check('a lead quiet for five minutes: due now', row(list, 'lead', 'formfive@example.com').auto === 'due', JSON.stringify(row(list, 'lead', 'formfive@example.com')));
check('a payment that failed two minutes ago: later, with a time', row(list, 'attendee', 61).auto === 'later' && !!row(list, 'attendee', 61).auto_on, JSON.stringify(row(list, 'attendee', 61)));
check('on the CCAvenue page for three minutes: later, not now', row(list, 'attendee', 62).stage === 'at_checkout' && row(list, 'attendee', 62).auto === 'later', JSON.stringify(row(list, 'attendee', 62)));
check('stopped two days ago: too old to go by itself', row(list, 'attendee', 63).auto === 'too_old', JSON.stringify(row(list, 'attendee', 63)));
check('unsubscribed, and a bank still deciding: never by itself', row(list, 'attendee', 64).auto === null && row(list, 'attendee', 65).auto === null, JSON.stringify([row(list, 'attendee', 64).auto, row(list, 'attendee', 65).auto]));
const U66 = row(list, 'lead', 'u66@example.com');
check('a Visitor who pressed Proceed and is on the CCAvenue page is not reminded, though the form went quiet', U66.stage === 'at_checkout' && /right now/.test(U66.why_not || '') && U66.auto === 'later' && /then on the CCAvenue page now/.test(U66.stage_label || ''), JSON.stringify(U66));
check('still typing: not yet', /still filling in/.test(row(list, 'lead', 'typing@example.com').why_not || '') && row(list, 'lead', 'typing@example.com').auto === 'later', JSON.stringify(row(list, 'lead', 'typing@example.com')));

let t = await sentTo(() => tick());
check('the minute clock sends exactly who is due', t.res.status === 200 && JSON.stringify(t.to) === JSON.stringify(['formfive@example.com', 'q60@example.com']) && t.res.json?.pay_reminders?.sent === 2, t.res.status + ' ' + JSON.stringify(t.to) + ' ' + JSON.stringify(t.res.json?.pay_reminders));
check('each one is the same email the button sends', t.mails.some(m => m.to === 'formfive@example.com' && /Finish registering/.test(m.subject)) && t.mails.some(m => m.to === 'q60@example.com' && /is waiting/.test(m.subject) && /unsubscribe\?e=/.test(m.html)), JSON.stringify(t.mails.map(m => m.subject)));
check('recorded as reminded, and audited as the scheduler', !!leadRow('q60@example.com')?.reminded_at && leadRow('q60@example.com')?.reminder_count === 1 && !leadRow('q60@example.com')?.reminder_error
  && state.audits.some(a => a.action === 'payment.reminder' && /"auto":true/.test(a.detail || '') && /q60@/.test(a.detail || '')), JSON.stringify(leadRow('q60@example.com')));
t = await sentTo(() => tick());
check('the next knock sends nobody a second', t.to.length === 0, JSON.stringify(t.to));
r = await remind({ kind: 'attendee', id: 60 });
check('nor can the button, straight after', /reminded/.test(r.json?.skipped || '') && mail.filter(x => x.to === 'q60@example.com').length === 1, r.text);

state.orders.filter(o => o.attendee_id === 61).forEach(o => { o.created_at = ago(8); o.responded_at = ago(6); });
state.attendees[62].created_at = ago(12);
state.orders.filter(o => o.attendee_id === 62).forEach(o => { o.created_at = ago(11); });
t = await sentTo(() => tick());
check('five minutes after a failure, and ten after opening CCAvenue with no answer, they go', JSON.stringify(t.to) === JSON.stringify(['f61@example.com', 'p62@example.com']) && t.mails.some(m => m.to === 'p62@example.com' && /Academic Pass is waiting/.test(m.subject)), JSON.stringify(t.to));

r = await hit('/api/admin/payments/remind-auto', { method: 'POST', headers: { Authorization: 'Bearer smoke-admin', 'Content-Type': 'application/json' }, body: '{"on":false}' }, MAIL);
check('the switch turns it off, and says so', r.status === 200 && r.json?.auto?.on === false && state.settings.pay_remind_auto === 'off', r.status + ' ' + r.text);
leadRow('typing@example.com').updated_at = ago(6);
t = await sentTo(() => tick());
check('off: the clock sends nothing', t.to.length === 0 && t.res.json?.pay_reminders?.on === false, JSON.stringify(t.to));
r = await hit('/api/admin/payments/remind-auto', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"on":true}' }, MAIL);
check('the switch needs admin', r.status === 401, r.status);
r = await hit('/api/admin/payments/remind-auto', { method: 'POST', headers: { Authorization: 'Bearer smoke-admin', 'Content-Type': 'application/json' }, body: '{"on":true}' }, MAIL);
t = await sentTo(() => tick());
check('back on: whoever came due meanwhile goes', r.json?.auto?.on === true && JSON.stringify(t.to) === JSON.stringify(['typing@example.com']), JSON.stringify(t.to));

person(67, { name: 'Two Knocks', email: 'k67@example.com', badge_type: 'Delegate Pass', payment_status: 'pending', created_at: ago(6) });
t = await sentTo(() => Promise.all([tick(), tick(), remind({ kind: 'attendee', id: 67 })]));
check('two knocks and a button at the same moment: one email', t.to.filter(e => e === 'k67@example.com').length === 1, JSON.stringify(t.to));

person(68, { name: 'Mail Down', email: 'down68@example.com', badge_type: 'Delegate Pass', payment_status: 'pending', created_at: ago(6) });
t = await sentTo(() => tick(envOf({ ...SECRETS, CRON_SECRET: 'smoke-cron' })));
check('a send that fails hands the claim back with the reason', t.res.json?.pay_reminders?.failed === 1 && !leadRow('down68@example.com')?.reminded_at && !!leadRow('down68@example.com')?.reminder_error, JSON.stringify(leadRow('down68@example.com')));
t = await sentTo(() => tick());
list = await rows();
check('and is left for a person, not tried every minute', !t.to.includes('down68@example.com') && row(list, 'attendee', 68).auto === null && !row(list, 'attendee', 68).why_not, JSON.stringify(row(list, 'attendee', 68)));
r = await remind({ kind: 'attendee', id: 68 });
check('the button still sends it', r.json?.sent === true && mail.some(m => m.to === 'down68@example.com'), r.text);
// ---- an unpaid paid pass is not a paid pass ----
// Mail goes out after the response (waitUntil), so wait for it to arrive rather
// than a fixed beat: under a full `npm run verify` a fixed 400 ms was too short
// and three checks here failed that pass on their own (12 Oct 2026).
const settle = async (until = () => false, ms = 10000) => { const end = Date.now() + ms; while (!until() && Date.now() < end) await new Promise((ok) => setTimeout(ok, 50)); };
person(50, { name: 'Unpaid Una', email: 'una@example.com', badge_type: 'Delegate Pass', payment_status: 'pending', main_event: 1, job_title: 'CTO', company: 'Una Co', industry: 'Software & SaaS', interests: 'ai' });
person(51, { name: 'Paid Pat', email: 'pat@example.com', badge_type: 'Delegate Pass', payment_status: 'paid', main_event: 1, job_title: 'CTO', company: 'Pat Co', industry: 'Software & SaaS', interests: 'ai' });
const asUser = (id, method, path, body) => hit(path, { method, headers: { 'Content-Type': 'application/json', Cookie: cookie(id) }, body: body ? JSON.stringify(body) : undefined }, MAIL);
r = await asUser(50, 'POST', '/api/connections', { event_id: 1, from_attendee_id: 50, to_attendee_id: 51, message: 'hello' });
check('an unpaid Delegate cannot start a conversation', r.status === 402 && r.json?.error === 'upgrade_required' && r.json?.payment_pending === true && /not paid yet/.test(r.json?.message || ''), r.status + ' ' + r.text);
r = await asUser(51, 'POST', '/api/connections', { event_id: 1, from_attendee_id: 51, to_attendee_id: 50, message: 'hello' });
check('a paid Delegate is past that gate', !(r.status === 402 && r.json?.error === 'upgrade_required'), r.status + ' ' + r.text.slice(0, 120));
r = await asUser(50, 'POST', '/api/messages', { event_id: 1, sender_id: 50, receiver_id: 51, content: 'hello' });
check('an unpaid Delegate cannot message someone who has not written first', r.status === 403 && /not paid yet/.test(r.json?.error || ''), r.status + ' ' + r.text);
r = await asUser(50, 'POST', '/api/meetings', { event_id: 1, requester_id: 50, requestee_id: 51, title: 'Coffee', meeting_time: '2026-11-20 10:00' });
check('an unpaid Delegate cannot ask for a meeting', r.status === 403 && /not paid yet/.test(r.json?.error || ''), r.status + ' ' + r.text);
r = await asUser(50, 'GET', '/api/my-pass-token');
check('an unpaid Delegate is not issued a pass, even asking the server directly', r.status === 402 && r.json?.error === 'payment_pending', r.status + ' ' + r.text);
r = await asUser(51, 'GET', '/api/my-pass-token');
check('a paid Delegate is', r.status === 200 && !!r.json?.token, r.status + ' ' + r.text);
r = await asUser(50, 'GET', '/api/events/1/attendees');
check('an unpaid Delegate sees the directory teaser, not the directory', r.h['x-directory-limited'] === '1', r.status + ' ' + r.h['x-directory-limited']);
r = await asUser(51, 'GET', '/api/events/1/attendees');
check('a paid Delegate sees the directory', r.status === 200 && r.h['x-directory-limited'] !== '1', r.status + ' ' + r.h['x-directory-limited']);

const reg = (body) => hit('/api/events/1/attendees/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }, MAIL);
let mark = mail.length;
r = await reg({ name: 'New Academic', email: 'newacad@example.com', mobile: '9820012121', company: 'IIT Bombay', job_title: 'Student', city: 'Mumbai', industry: 'Education & Academia', badge_type: 'Academic Pass' });
await settle(() => false, 1500);   // proving an absence: give any mail every chance to show up
check('choosing a paid pass saves the details and sends no "you are registered"', r.status === 201 && r.json?.payment_status === 'pending' && mail.length === mark, r.status + ' ' + JSON.stringify(mail.slice(mark).map(m => m.subject)));
mark = mail.length;
r = await reg({ name: 'New Visitor', email: 'newvis@example.com', mobile: '9820013131', company: 'Vis Co', job_title: 'Analyst', city: 'Pune', industry: 'Software & SaaS', badge_type: 'Visitor Pass' });
await settle(() => mail.some(m => m.to === 'newvis@example.com'));
const wv = mail.slice(mark).find(m => m.to === 'newvis@example.com');
check('a free Visitor Pass still gets the welcome straight away', r.status === 201 && !!wv && /You are registered/.test(wv.subject) && /booked as a <strong>Visitor Pass/.test(wv.html), r.status + ' ' + JSON.stringify(mail.slice(mark).map(m => m.subject)));
check('its Upgrade buttons sign the Visitor in and open the paid form: no "already registered" dead end', !!wv && /action=pay&(amp;)?pass=delegate&(amp;)?token=[0-9a-f]{20,}/.test(wv.html) && /action=pay&(amp;)?pass=vip&(amp;)?token=/.test(wv.html) && !/register#(delegate|vip)/.test(wv.html), ((wv && wv.html.match(/href="[^"]*pass=[^"]*"/g)) || []).join(' ').slice(0, 240));
check('the card link and the Upgrade buttons share one sign-in token, so neither cancels the other', !!wv && new Set((wv.html.match(/token=([0-9a-f]{20,})/g) || [])).size === 1, ((wv && wv.html.match(/token=[0-9a-f]{8}/g)) || []).join(' '));
r = await hit('/api/payments/config', {}, MAIL);
check('the config gives each pass its price and total with GST, from the table that charges them', r.json?.passes?.['Delegate Pass']?.total === 5898.82 && r.json?.passes?.['Delegate Pass']?.base === 4999 && r.json?.passes?.['VIP Pass']?.total === 23598.82 && r.json?.passes?.['Premium Delegate Pass']?.total === 11798.82 && r.json?.passes?.['Premium Delegate Pass']?.base === 9999 && r.json?.passes?.['Academic Pass']?.total === 1178.82 && r.json?.gst_rate === 18, r.text);

// ---- dated prices (28 Oct 2026): the standard price until the end of 5 Nov 2026 IST, the late price from 6 Nov ----
check('the config says when the standard price ends and what follows it', r.json?.deadline === '2026-11-05' && r.json?.late === false && r.json?.late_passes?.['Delegate Pass']?.base === 8999 && r.json?.late_passes?.['Delegate Pass']?.total === 10618.82 && r.json?.late_passes?.['Premium Delegate Pass']?.base === 14999 && r.json?.late_passes?.['VIP Pass']?.base === 24999 && r.json?.late_passes?.['Academic Pass']?.base === 3999, r.text);
{
  const realNow = Date.now;
  Date.now = () => Date.parse('2026-11-05T18:29:00Z');   // 23:59 IST on 5 Nov: still the standard price
  r = await hit('/api/payments/config');
  const stdCfg = r;
  r = await hit('/passes');
  check('on 5 Nov /passes says the standard prices run until 5 Nov 2026, and shows them', r.status === 200 && r.text.includes('STANDARD PRICES UNTIL 5 NOV 2026') && r.text.includes('Standard prices until 5 Nov 2026. 20') && r.text.includes('&#8377;4,999'), r.status + ' ' + (r.text.match(/STANDARD PRICES[^<]*/i) || [''])[0]);
  r = stdCfg;
  check('at 23:59 IST on 5 Nov the standard price still holds', r.json?.late === false && r.json?.passes?.['Delegate Pass']?.base === 4999, r.text);
  Date.now = () => Date.parse('2026-11-05T18:31:00Z');   // 00:01 IST on 6 Nov
  r = await hit('/api/payments/config');
  const lateCfg = r;
  r = await hit('/passes');
  check('from 6 Nov /passes shows the late prices with the old one struck through, says they went up and may go up again', r.status === 200 && r.text.includes('&#8377;4,999</s> &#8377;8,999') && r.text.includes('&#8377;999</s> &#8377;3,999') && r.text.includes('&#8377;9,999</s> &#8377;14,999') && r.text.includes('&#8377;19,999</s> &#8377;24,999') && !/STANDARD PRICES UNTIL/i.test(r.text) && r.text.includes('PRICES WENT UP ON 6 NOV') && /Prices went up on 6 Nov and may go up again\./.test(r.text), r.status + ' ' + (r.text.match(/STANDARD PRICES[^<]*/i) || [''])[0]);
  r = lateCfg;
  check('the config gives the app the old prices to strike through', r.json?.standard_passes?.['Delegate Pass']?.base === 4999 && r.json?.standard_passes?.['VIP Pass']?.base === 19999 && r.json?.standard_passes?.['Academic Pass']?.base === 999, r.text);
  check('from 00:00 IST on 6 Nov the late price applies to every pass', r.json?.late === true && r.json?.passes?.['Delegate Pass']?.total === 10618.82 && r.json?.passes?.['Premium Delegate Pass']?.total === 17698.82 && r.json?.passes?.['VIP Pass']?.total === 29498.82 && r.json?.passes?.['Academic Pass']?.total === 4718.82, r.text);
  person(190, { main_event: 1 });
  r = await start(190, 'Delegate Pass');
  check('an order started after the deadline carries the late price', r.status === 201 && r.json?.amount === 10618.82 && order(r.json.order_id)?.base_paise === 899900, r.status + ' ' + r.text);
  person(191, { badge_type: 'Delegate Pass', payment_status: 'paid', payment_amount: '5898.82', main_event: 1 });
  r = await start(191, 'Premium Delegate Pass');
  check('a step up after the deadline is the difference between the two late prices', r.status === 201 && r.json?.amount === 7080 && order(r.json.order_id)?.base_paise === 600000, r.status + ' ' + r.text);
  Date.now = realNow;
  // These two are not part of the campaign audiences counted below.
  delete state.attendees[190];
  delete state.attendees[191];
}
r = await hit('/api/payments/config');
const acad = Object.values(state.attendees).find(a => a.email === 'newacad@example.com');
r = await start(acad.id, 'Academic Pass', MAIL);
const AO = r.json || {};
mark = mail.length;
r = await back(kitEncrypt(answer(order(AO.order_id))), MAIL);
await settle(() => mail.slice(mark).length >= 2);   // the buyer's welcome and the team's note
const wa = mail.slice(mark).filter(m => m.to === 'newacad@example.com');
check('when the payment lands, the welcome goes out once, with the receipt in it', wa.length === 1 && /Payment received: your Academic Pass is confirmed/.test(wa[0].subject) && /Add your photo/.test(wa[0].html) && wa[0].html.includes(AO.order_id) && /115023456789/.test(wa[0].html) && /GST invoice/.test(wa[0].html) && /an <strong>Academic|your <strong>Academic Pass/.test(wa[0].html), JSON.stringify(wa.map(m => m.subject)));
check('its buttons sign the buyer in and open the photo + pass, and the profile: no sign-in form straight after paying', wa.length === 1 && /action=download-pass&(amp;)?token=[0-9a-f]{20,}/.test(wa[0].html) && /action=complete-profile&(amp;)?token=[0-9a-f]{20,}/.test(wa[0].html) && /download my pass/.test(wa[0].html), ((wa[0] && wa[0].html.match(/href="[^"]*action=[^"]*"/g)) || []).join(' ').slice(0, 300));
check('and they share the card link\'s one sign-in token, so none cancels another', wa.length === 1 && new Set((wa[0].html.match(/token=([0-9a-f]{20,})/g) || [])).size === 1, ((wa[0] && wa[0].html.match(/token=[0-9a-f]{8}/g)) || []).join(' '));
check('and the team is told', mail.slice(mark).some(m => /Paid online: New Academic/.test(m.subject)), JSON.stringify(mail.slice(mark).map(m => m.subject)));
check('and now the Academic Pass is paid, so it is a paid pass', state.attendees[acad.id].payment_status === 'paid', JSON.stringify(state.attendees[acad.id]));

// ---- the upgrade campaign: one email per free Visitor, on the existing campaigns ----
// The clock is pinned (noon IST, then 11pm IST) so the 9am-9pm sending window gives
// the same answer whenever this suite runs.
const RealDate = Date;
const atIst = (hhmm) => { const off = new RealDate('2026-10-06T' + hhmm + ':00+05:30').getTime() - RealDate.now(); globalThis.Date = class extends RealDate { constructor(...a) { if (a.length) super(...a); else super(RealDate.now() + off); } static now() { return RealDate.now() + off; } }; };
const realClock = () => { globalThis.Date = RealDate; };
const camp = (body) => hit('/api/admin/campaigns', { method: 'POST', headers: { Authorization: 'Bearer smoke-admin', 'Content-Type': 'application/json' }, body: JSON.stringify(body) }, MAIL);
const pump = (id) => hit('/api/admin/campaigns/' + id + '/pump', { method: 'POST', headers: { Authorization: 'Bearer smoke-admin', 'Content-Type': 'application/json' }, body: '{"batch":8}' }, MAIL);
const upgradeTo = (id, offer, force) => hit('/api/admin/attendees/' + id + '/send-upgrade?offer=' + offer + (force ? '&force=1' : ''), { method: 'POST', headers: { Authorization: 'Bearer smoke-admin', 'Content-Type': 'application/json' }, body: '{}' }, MAIL);
person(60, { name: 'Fiona Founder', email: 'fiona@acme.example', badge_type: 'Visitor Pass', main_event: 1, job_title: 'Co-Founder & CEO' });
person(61, { name: 'Dev Director', email: 'dev@corp.example', badge_type: 'Visitor Pass', main_event: 1, job_title: 'Director, Data Platforms' });
person(62, { name: 'Sana Student', email: 'sana@college.example', badge_type: 'Visitor Pass', main_event: 1, job_title: 'B.Tech Student', industry: 'Education & Academia' });
person(63, { name: 'Arun Analyst', email: 'arun@corp.example', badge_type: 'Visitor Pass', main_event: 1, job_title: 'Data Analyst' });
person(64, { name: 'Gita Gone', email: 'gita@corp.example', badge_type: 'Visitor Pass', main_event: 1, job_title: 'VP Engineering', unsubscribed_at: '2026-09-01 10:00:00' });
person(65, { name: 'Pooja Panel', email: 'pooja@college.example', badge_type: 'Visitor Pass', main_event: 0, job_title: 'Head of Department' });
r = await adminGet('/api/admin/campaigns/upgrade-audiences');
check('the panel is told how many each offer reaches: senior Visitors and students only', r.status === 200 && r.json?.senior === 2 && r.json?.students === 1 && r.json?.gap_seconds >= 30, r.status + ' ' + r.text);
mark = mail.length;
r = await adminGet('/api/admin/campaigns/upgrade-preview?audience=senior');
check('Preview shows the Delegate offer as the first senior Visitor gets it, and sends nothing', r.status === 200 && /Secure my Delegate Pass/.test(r.json?.html || '') && /5,898\.82/.test(r.json?.html || '') && (r.json?.html || '').includes('href="#preview"') && !(r.json?.html || '').includes('pass=premium') && r.json?.to === 'fiona@acme.example' && mail.length === mark, r.status + ' ' + (r.json?.subject || r.text.slice(0, 120)));
{
  // Organiser, 14 Nov 2026: the names on stage are the hook, so they come before the
  // list of what the pass includes, and in the inbox line before the email is opened.
  // 19 Nov 2026, the organiser: "remove all ministers from email".
  const stage = (h, pass) => !/Hon&rsquo;ble|Eknath Shinde|Ministers, Government|ministers/i.test(h) && h.includes('Global EVP and CTO, Capgemini') && h.includes('Director, UIDAI') &&
    h.indexOf('Who you will hear on stage') > 0 && h.indexOf('Who you will hear on stage') < h.indexOf('&#10003;') &&
    /display:none[^>]*>Hear MeitY, UIDAI, IndiaAI Mission/.test(h) &&
    h.includes(`the <strong>${pass}</strong> includes all of it`) && h.includes('https://bharataiinnovation.com/conference"') && !h.includes('<strong>On stage:</strong>');
  const st = await adminGet('/api/admin/campaigns/upgrade-preview?audience=students');
  check('both offers name who is on stage, above the list of what the pass includes and in the inbox line', stage(r.json?.html || '', 'Delegate Pass') && stage(st.json?.html || '', 'Student Pass'), (r.json?.html || '').slice(0, 200));
  if (process.env.UPGRADE_PREVIEW_DIR) {
    writeFileSync(join(process.env.UPGRADE_PREVIEW_DIR, 'upgrade-delegate.html'), r.json?.html || '');
    writeFileSync(join(process.env.UPGRADE_PREVIEW_DIR, 'upgrade-student.html'), st.json?.html || '');
  }
}
{
  // After the rise (6 Nov 2026) the emails strike the old price through, and say it may go up again.
  const clockNow = Date.now;
  Date.now = () => Date.parse('2026-11-05T18:31:00Z');   // 00:01 IST on 6 Nov
  const offer = await adminGet('/api/admin/campaigns/upgrade-preview?audience=senior');
  check('the Delegate offer email after the rise: the old price struck through beside the new one, and it may go up again', offer.status === 200 && /&#8377;4,999<\/s> &#8377;8,999/.test(offer.json?.html || '') && (offer.json?.html || '').includes('Prices went up on 6 Nov and may go up again.'), (offer.json?.html || offer.text || '').slice(0, 300));
  Date.now = clockNow;
}
r = await camp({ kind: 'upgrade', audience: 'everyone' });
check('an upgrade campaign is only ever "senior" or "students"', r.status === 400, r.status + ' ' + r.text);
r = await camp({ kind: 'upgrade', audience: 'senior' });
const UC = r.json || {};
check('starting it queues exactly the two senior Visitors, offered the Delegate Pass', r.status === 201 && UC.total === 2 && /Delegate Pass to senior Visitors/.test(UC.title || '') && state.campaigns.find(k => k.id === UC.id)?.ref_id === 1, r.status + ' ' + r.text);
atIst('12:00');
mark = mail.length;
r = await pump(UC.id);
const u1 = mail.slice(mark);
check('inside the window the first email goes, and the next waits for the send gap', r.status === 200 && r.json?.sent === 1 && r.json?.waiting === true && r.json?.wait_seconds > 0 && u1.length === 1 && u1[0].to === 'fiona@acme.example', r.status + ' ' + r.text.slice(0, 200));
check('the email is the Delegate offer with a one-tap sign-in link to the paid form, the deadline and guaranteed entry', /^Fiona, your free pass does not guarantee entry on 20 and 21 Nov$/.test(u1[0]?.subject || '') && !/(Rs|INR|₹|&#8377;|\d,\d{3})/.test(u1[0]?.subject || '') && /Secure my Delegate Pass/.test(u1[0]?.html || '') && /save &#8377;4,000/.test(u1[0]?.html || '') && /pass=premium/.test(u1[0]?.html || '') && /action=pay&(amp;)?pass=delegate&(amp;)?token=[0-9a-f]{20,}/.test(u1[0]?.html || '') && /5,898\.82/.test(u1[0]?.html || '') && /standard price, until <strong>5 Nov 2026<\/strong>/.test(u1[0]?.html || '') && /8,999/.test(u1[0]?.html || '') && /guaranteed entry on both days/.test(u1[0]?.html || '') && /unsubscribe\?e=/.test(u1[0]?.html || ''), (u1[0]?.subject || '') + ' ' + (((u1[0]?.html || '').match(/href="[^"]*pass=[^"]*"/) || [''])[0]).slice(0, 160));
r = await adminGet('/api/admin/campaigns/upgrade-audiences');
check('mid-run the panel shows the run as well as the newcomers: 1 of 2 sent, 1 still to go', r.json?.senior === 0 && r.json?.on_campaign?.senior?.total === 2 && r.json?.on_campaign?.senior?.sent === 1 && r.json?.on_campaign?.senior?.left === 1 && r.json?.on_campaign?.senior?.paused === false && !r.json?.on_campaign?.students, r.text);
atIst('12:02');
r = await pump(UC.id);
check('the second subject goes to odd registration numbers, still with no price', mail.slice(mark).length === 2 && /^Dev, upgrade your pass for Bharat AI Innovation$/.test(mail[mail.length - 1].subject || ''), mail[mail.length - 1]?.subject);
check('after the gap the second goes, and the run is finished', mail.slice(mark).length === 2 && mail[mail.length - 1].to === 'dev@corp.example' && state.campaigns.find(k => k.id === UC.id)?.status === 'done' && state.campaigns.find(k => k.id === UC.id)?.sent === 2, JSON.stringify(state.campaigns.find(k => k.id === UC.id)));
r = await camp({ kind: 'upgrade', audience: 'senior' });
check('a second senior run finds nobody: nobody is sent two', r.status === 400 && /Nobody matches/.test(r.json?.error || ''), r.status + ' ' + r.text);
r = await adminGet('/api/admin/campaigns/upgrade-audiences');
check('and the count says so, with the finished run beside it', r.json?.senior === 0 && r.json?.students === 1 && r.json?.on_campaign?.senior?.sent === 2 && r.json?.on_campaign?.senior?.left === 0, r.text);
r = await camp({ kind: 'upgrade', audience: 'students' });
const SC = r.json || {};
atIst('12:05');
mark = mail.length;
// Sent by the server's minute clock, with no tab driving it (28 Oct 2026).
r = await hit('/api/cron/tick', { method: 'POST', headers: { Authorization: 'Bearer smoke-admin', 'Content-Type': 'application/json' }, body: '{"max_seconds":0}' }, MAIL);
const u2 = mail.slice(mark);
check('the minute clock moves a running campaign on by itself', r.status === 200 && Array.isArray(r.json?.campaigns) && r.json.campaigns.some(k => k.id === SC.id), r.status + ' ' + r.text.slice(0, 200));
// Since 12 Nov 2026 students are offered the Student Pass (999, one workshop), not the Academic Pass.
check('the student is offered the Student Pass, at the student rate, with a workshop, and told to bring an ID', r.status === 200 && u2.length === 1 && u2[0].to === 'sana@college.example' && /action=pay&(amp;)?pass=student/.test(u2[0].html) && /1,178\.82/.test(u2[0].html) && /student ID/.test(u2[0].html) && /workshop/.test(u2[0].html) && /student rate/.test(u2[0].subject), r.status + ' ' + JSON.stringify(u2.map(m => m.subject)));
mark = mail.length;
for (const [id, why] of [[2, /Holds a Delegate Pass/], [64, /Unsubscribed/], [65, /Campus panel only/]]) {
  r = await upgradeTo(id, 'delegate', true);
  check('never sent to someone it no longer fits: ' + why.source, r.status === 200 && r.json?.skipped === true && why.test(r.json?.reason || ''), r.status + ' ' + r.text);
}
check('and none of them got an email', mail.length === mark, JSON.stringify(mail.slice(mark).map(m => m.to)));
atIst('23:00');
r = await upgradeTo(63, 'delegate', false);
check('outside 9am-9pm IST nothing is sent, and the pump is told to wait', r.status === 409 && r.json?.paused === true && mail.length === mark, r.status + ' ' + r.text);
realClock();
// The other campaign types go exactly where they always did.
r = await camp({ kind: 'mystery' });
check('an unknown campaign type is still refused', r.status === 400 && /Unknown campaign type/.test(r.json?.error || ''), r.text);
r = await camp({ kind: 'profile_reminder', audience: 'all' });
check('the existing campaign types are still accepted', r.status !== 400 || !/Unknown campaign type|senior/.test(r.json?.error || ''), r.status + ' ' + r.text);
// Last, so the Visitors they make cannot change the campaign counts above.
r = await reg({ name: 'Self Media', email: 'selfmedia@example.com', mobile: '9820014141', company: 'Blog', job_title: 'Writer', city: 'Pune', industry: 'Media & Entertainment', badge_type: 'Media Pass' });
check('the public form cannot mint a Media Pass (by invite): it is stored as a Visitor Pass', r.status === 201 && r.json?.badge_type === 'Visitor Pass', r.status + ' ' + r.json?.badge_type);
const ext = (body) => hit('/api/external/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ last_name: 'X', phone: '9820015151', organization: 'Org', job_title: 'Head', industry: 'Software & SaaS', city: 'Mumbai', ...body }) }, MAIL);
r = await ext({ first_name: 'Ext VIP', email: 'extvip@example.com', package: 'vip' });
check('the unauthenticated external route records VIP as pending, not a free paid pass', r.status === 201 && r.json?.badge_type === 'VIP Pass' && state.attendees[r.json?.attendee_id]?.payment_status === 'pending', r.status + ' ' + JSON.stringify(state.attendees[r.json?.attendee_id] || r.text));
r = await ext({ first_name: 'Ext Media', email: 'extmedia@example.com', package: 'media' });
check('and turns a Media package into a Visitor Pass', r.status === 201 && r.json?.badge_type === 'Visitor Pass', r.status + ' ' + r.json?.badge_type);

// ---- the GST invoice, raised by itself when the payment lands; CCAvenue's own notice ----
Object.assign(state.settings, { inv_legal_name: 'Smoke Organiser Trust', inv_gstin: '27AAATS0000A1Z5', inv_state: 'Maharashtra', inv_state_code: '27', inv_prefix: 'AKT', inv_next_number: '119' });
const startB = (id, pass, billing) => hit('/api/payments/ccavenue/start', { method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: cookie(id) }, body: JSON.stringify(billing === undefined ? { pass_type: pass } : { pass_type: pass, billing }) }, MAIL);
const fy = (() => { const d = new Date(), y = d.getUTCFullYear(), s = d.getUTCMonth() >= 3 ? y : y - 1; return String(s % 100).padStart(2, '0') + '-' + String((s + 1) % 100).padStart(2, '0'); })();
person(80, { name: 'Gst Buyer', email: 'gst@example.com', company: 'Acme', main_event: 1 });
let n0 = state.orders.length;
r = await startB(80, 'Delegate Pass', { legal_name: 'Acme Technologies Pvt Ltd', gstin: '29AAICS094', address: '12 MG Road' });
check('a GSTIN that is not one is refused before checkout, and no order is made', r.status === 400 && /GSTIN/.test(r.json?.error || '') && state.orders.length === n0, r.status + ' ' + r.text);
r = await startB(80, 'Delegate Pass', { legal_name: 'Acme Technologies Pvt Ltd', gstin: '29AAICS0944E1ZB', address: '' });
check('a GSTIN without its registered address is refused', r.status === 400 && /address/.test(r.json?.error || '') && state.orders.length === n0, r.status + ' ' + r.text);
r = await startB(80, 'Delegate Pass', { legal_name: 'Acme Technologies Pvt Ltd', gstin: '29aaics0944e1zb', address: '12 MG Road, Bengaluru 560001' });
const gOrd = r.json || {};
check('good GST details are kept for the invoice, GSTIN in capitals', r.status === 201 && JSON.parse(state.settings['billing:80'] || '{}').gstin === '29AAICS0944E1ZB', r.status + ' ' + state.settings['billing:80']);
let mk = mail.length;
r = await back(kitEncrypt(answer(order(gOrd.order_id))), MAIL);
await settle(() => mail.slice(mk).length >= 3);
const ginv = state.invoices.find(i => i.order_ref === gOrd.order_id);
check('when the payment lands a payment receipt is raised by itself, in the company name, with its GSTIN, first in the receipt series', !!ginv && ginv.buyer_company === 'Acme Technologies Pvt Ltd' && ginv.buyer_gstin === '29AAICS0944E1ZB' && ginv.buyer_name === 'Gst Buyer' && ginv.total_paise === 589882 && ginv.invoice_no === 'RCT/' + fy + '/1' && ginv.payment_ref === 'CCAvenue 115023456789' && !!ginv.emailed_at, JSON.stringify(ginv));
check('a Karnataka GSTIN is drawn as IGST, and the tax adds up to what was charged', !!ginv && ginv.igst_paise === 89982 && ginv.cgst_paise === 0 && ginv.taxable_paise + ginv.igst_paise === 589882 && ginv.place_of_supply === 'Karnataka', JSON.stringify(ginv));
const toG = mail.slice(mk).filter(m => m.to === 'gst@example.com');
check('the buyer gets the receipt email, and a welcome that names the receipt and links it', !!ginv && toG.some(m => m.subject.startsWith('Receipt ' + ginv.invoice_no)) && toG.some(m => /Payment received/.test(m.subject) && m.html.includes(ginv.invoice_no) && /bharataiinnovation\.com\/invoice\/\d+\.[0-9a-f]{24}/.test(m.html)), JSON.stringify(toG.map(m => m.subject)));
const gMail = toG.find(m => ginv && m.subject.startsWith('Receipt ' + ginv.invoice_no));
const gPdf = gMail && gMail.attachments[0] ? Buffer.from(gMail.attachments[0].BinaryContent, 'base64') : null;
check('the receipt email acknowledges the amount received, as the accounts team wrote it by hand, and says the tax invoice follows', !!gMail && /We acknowledge the receipt of <strong>INR 5,898\.82<\/strong> against Delegate Pass fees/.test(gMail.html) && /receipt attached/.test(gMail.html) && /GST invoice follows separately/.test(gMail.html), gMail ? gMail.html.slice(0, 300) : 'no invoice email');
check('the receipt travels as a PDF attachment named for its number', !!gPdf && gPdf.subarray(0, 5).toString() === '%PDF-' && gMail.attachments[0].Name === 'Receipt RCT-' + fy + '-1.pdf' && gMail.attachments[0].ContentType === 'application/pdf', gMail ? JSON.stringify(gMail.attachments.map(a => a.Name)) : 'none');
check('the accounts mailbox gets a blind copy of every receipt and invoice email', !!gMail && gMail.bcc.length === 1 && gMail.bcc[0] === 'accounts@bellaward.com', gMail ? JSON.stringify(gMail.bcc) : 'none');
check('nobody else is copied on the receipt', toG.filter(m => m !== gMail).every(m => !m.bcc.length && !m.attachments.length), JSON.stringify(toG.map(m => m.bcc)));
if (gPdf) writeFileSync(join(tmpdir(), 'smoke-invoice.pdf'), gPdf);
{
  const tok = (gMail?.html.match(/invoice\/(\d+\.[0-9a-f]{24})/) || [])[1];
  const pr = await hit('/invoice/' + tok + '/pdf');
  const page = await hit('/invoice/' + tok);
  const bad = await hit('/invoice/' + String(tok).slice(0, -1) + '0/pdf');
  check('the receipt link offers the same PDF, and a forged link gets nothing', pr.status === 200 && pr.text.startsWith('%PDF-') && page.text.includes('/invoice/' + tok + '/pdf') && bad.status === 404, pr.status + ' ' + bad.status);
  check('the page is a receipt: titled RECEIPT, marked Paid, no bank details, and says it is not a tax invoice', />RECEIPT</.test(page.text) && !/TAX INVOICE/.test(page.text) && /Receipt No\./.test(page.text) && />Paid</.test(page.text) && /Amount Received/.test(page.text) && !/Online Transfer Details/.test(page.text) && /It is not a tax invoice/.test(page.text), page.text.slice(0, 200));
}
check('the team is told the receipt went and the tax invoice is still theirs to raise', mail.slice(mk).some(m => /Paid online: Gst Buyer/.test(m.subject) && /payment receipt <strong>RCT\//.test(m.html) && /GST tax invoice is still to raise/.test(m.html)), JSON.stringify(mail.slice(mk).map(m => m.subject)));
r = await adminGet('/api/admin/payments-pending');
check('so it stays on the "invoice to raise" list: a receipt is not the tax invoice', r.status === 200 && (r.json?.paid_online || []).some(x => x.order_id === gOrd.order_id), r.status + ' ' + r.text.slice(0, 160));
{
  // Accounts then raises the tax invoice for it: the AKT series, untouched by receipts.
  const mk2 = mail.length;
  const ti = await hit('/api/admin/invoices', { method: 'POST', headers: { Authorization: 'Bearer smoke-admin', 'Content-Type': 'application/json' }, body: JSON.stringify({
    attendee_id: 80, buyer_name: 'Gst Buyer', buyer_email: 'gst@example.com', buyer_company: 'Acme Technologies Pvt Ltd', buyer_gstin: '29AAICS0944E1ZB',
    buyer_address: '12 MG Road, Bengaluru 560001', item_desc: 'Delegate Pass - Bharat AI Innovation Conference & Exhibition 2026',
    order_ref: gOrd.order_id, payment_ref: 'CCAvenue 115023456789', total_amount: 5898.82 }) }, MAIL);
  await settle(() => mail.length > mk2);
  const tMail = mail.slice(mk2).find(m => m.to === 'gst@example.com');
  check('a tax invoice raised by a person still takes the next AKT number, is a TAX INVOICE, and is emailed as one', ti.status === 201 && ti.json?.invoice_no === 'AKT/' + fy + '/119' && !!tMail && tMail.subject.startsWith('Invoice AKT/' + fy + '/119') && tMail.attachments[0]?.Name === 'Tax Invoice AKT-' + fy + '-119.pdf' && /tax invoice attached/.test(tMail.html), ti.status + ' ' + ti.text.slice(0, 200));
  const tPage = await hit(ti.json?.url || '/invoice/x');
  check('and its page is the tax invoice',/TAX INVOICE/.test(tPage.text) && /Grand Total/.test(tPage.text) && !/>RECEIPT</.test(tPage.text), tPage.status + '');
  r = await adminGet('/api/admin/payments-pending');
  check('which is what takes the order off the "invoice to raise" list', r.status === 200 && !(r.json?.paid_online || []).some(x => x.order_id === gOrd.order_id), r.status + ' ' + r.text.slice(0, 160));
}

person(81, { name: 'Solo Buyer', email: 'solo@example.com', company: 'Self', city: 'Pune', main_event: 1 });
state.settings['billing:81'] = JSON.stringify({ legal_name: 'Old Co', gstin: '', address: '' });
r = await startB(81, 'Academic Pass', { legal_name: '', gstin: '', address: '' });
const pOrd = r.json || {};
check('an empty GST section clears what was kept: the invoice is to be in their own name', r.status === 201 && !('billing:81' in state.settings), r.status + ' ' + state.settings['billing:81']);
mk = mail.length;
r = await back(kitEncrypt(answer(order(pOrd.order_id))), MAIL);
await settle(() => state.invoices.some(i => i.order_ref === pOrd.order_id) && mail.slice(mk).length >= 3);
const pinv = state.invoices.find(i => i.order_ref === pOrd.order_id);
check('then the receipt is in their name, unregistered, CGST + SGST in Maharashtra, numbered next in the receipt series', !!pinv && pinv.buyer_company === '' && pinv.buyer_name === 'Solo Buyer' && !pinv.buyer_gstin && pinv.cgst_paise + pinv.sgst_paise === 17982 && pinv.igst_paise === 0 && pinv.place_of_supply === 'Maharashtra' && pinv.invoice_no === 'RCT/' + fy + '/2', JSON.stringify(pinv));

person(82, { name: 'Upi Buyer', email: 'upi@example.com', main_event: 1 });
state.settings['billing:82'] = JSON.stringify({ legal_name: 'Upi Labs LLP', gstin: '27AAAFU1234B1Z2', address: 'Andheri, Mumbai 400053' });
r = await startB(82, 'Delegate Pass');
const uOrd = r.json || {};
check('a start with no GST section (Pay now, Try again) keeps the details given before', r.status === 201 && JSON.parse(state.settings['billing:82'] || '{}').legal_name === 'Upi Labs LLP', r.status + ' ' + state.settings['billing:82']);
const notify = (body, type = 'application/x-www-form-urlencoded') => hit('/pay/ccavenue/notify', { method: 'POST', headers: { 'Content-Type': type }, body }, MAIL);
r = await notify(new URLSearchParams({ encResp: 'abcd' }).toString());
check('CCAvenue\'s notice address answers OK to an answer it cannot believe, and changes nothing', r.status === 200 && r.text === 'OK' && order(uOrd.order_id).status === 'created', r.status + ' ' + r.text);
r = await notify(new URLSearchParams({ encResp: kitEncrypt(answer(order(uOrd.order_id), { amount: '1.00' })) }).toString());
check('a notice of Success for the wrong amount unlocks nothing', r.text === 'OK' && order(uOrd.order_id).status === 'mismatch' && state.attendees[82].badge_type === 'Visitor Pass', order(uOrd.order_id).status);
r = await startB(82, 'Delegate Pass');
const u2Ord = r.json || {};
mk = mail.length;
r = await notify(new URLSearchParams({ encResp: kitEncrypt(answer(order(u2Ord.order_id))) }).toString());
await settle(() => state.invoices.some(i => i.order_ref === u2Ord.order_id) && mail.slice(mk).length >= 3);
const uinv = state.invoices.find(i => i.order_ref === u2Ord.order_id);
check('a buyer who paid in their UPI app and never came back is settled by the notice alone: pass, invoice, emails', r.status === 200 && r.text === 'OK' && order(u2Ord.order_id).status === 'paid' && state.attendees[82].badge_type === 'Delegate Pass' && state.attendees[82].payment_status === 'paid' && !!uinv && mail.slice(mk).some(m => m.to === 'upi@example.com' && /Payment received/.test(m.subject)), order(u2Ord.order_id).status + ' ' + JSON.stringify(mail.slice(mk).map(m => m.subject)));
check('a Maharashtra GSTIN is drawn as CGST + SGST', !!uinv && uinv.buyer_company === 'Upi Labs LLP' && uinv.cgst_paise === 44991 && uinv.sgst_paise === 44991 && uinv.igst_paise === 0, JSON.stringify(uinv));
mk = mail.length;
const invN = state.invoices.length;
r = await notify(JSON.stringify({ encResp: kitEncrypt(answer(order(u2Ord.order_id))) }), 'application/json');
const r2 = await back(kitEncrypt(answer(order(u2Ord.order_id))), MAIL);
await settle(() => false, 800);
check('the same answer again, as a notice or from the browser, settles nothing twice', r.text === 'OK' && r2.status === 303 && state.invoices.length === invN && mail.length === mk, invN + ' ' + state.invoices.length + ' ' + (mail.length - mk));
r = await hit('/pay/ccavenue/notify', {}, MAIL);
check('the notice address answers a plain GET, for their dashboard to check it', r.status === 200 && r.text === 'OK', r.status + ' ' + r.text);

// AGBA's passes (14 Dec 2026) are paid through this CCAvenue account, whose notices all come here:
// one this app cannot believe goes on to AGBA's notice address, as it came; one it believes does not.
onward.length = 0;
const agbaEnc = kitEncrypt(answer({ ...order(u2Ord.order_id), order_id: 'AGBA7-ZZZZZZZZZZZZ' }));
r = await notify(new URLSearchParams({ encResp: agbaEnc }).toString());
await settle(() => onward.length > 0, 800);
check('a notice for an AGBA order is passed on to network.bellaward.com, as it came, and this app still answers OK', r.status === 200 && r.text === 'OK' && onward.length === 1 && onward[0].method === 'POST' && new URLSearchParams(onward[0].body).get('encResp') === agbaEnc, onward.length + ' ' + JSON.stringify(onward[0] || {}).slice(0, 200));
onward.length = 0;
const otherKey = kitEncrypt(answer(order(u2Ord.order_id)), 'FEDCBA9876543210FEDCBA9876543210');
r = await notify(new URLSearchParams({ encResp: otherKey }).toString());
await settle(() => onward.length > 0, 800);
check('so is one written with another website\'s working key (AGBA\'s own)', r.text === 'OK' && onward.length === 1, String(onward.length));
onward.length = 0;
r = await notify(new URLSearchParams({ encResp: kitEncrypt(answer(order(u2Ord.order_id))) }).toString());
await settle(() => onward.length > 0, 500);
check('a notice for one of this app\'s own orders stays here', r.text === 'OK' && onward.length === 0, String(onward.length));

// ---- the Premium Delegate Pass (26 Oct 2026): priced, sent, settled and invoiced like the others ----
person(84, { name: 'Prem Buyer', email: 'prem@example.com', main_event: 1 });
r = await startB(84, 'Premium Delegate Pass', { legal_name: '', gstin: '', address: '' });
const prOrd = r.json || {};
check('a Visitor can start a Premium Delegate payment: 9,999 + 18% GST, in paise', r.status === 201 && prOrd.amount === 11798.82 && order(prOrd.order_id)?.base_paise === 999900 && order(prOrd.order_id)?.amount_paise === 1179882, r.status + ' ' + r.text);
{
  const pg = await hit(prOrd.pay_url);
  let ps = {};
  try { ps = Object.fromEntries(new URLSearchParams(kitDecrypt((pg.text.match(/name="encRequest" value="([0-9a-f]+)"/) || [])[1] || ''))); } catch (e) { ps = { error: e.message }; }
  check('the gateway is asked for 11,798.82, signed, for a Premium Delegate Pass', ps.amount === '11798.82' && ps.merchant_param2 === 'Premium Delegate Pass' && ps.merchant_param1 === sigOf(prOrd.order_id, 1179882), JSON.stringify(ps).slice(0, 240));
}
mk = mail.length;
r = await back(kitEncrypt(answer(order(prOrd.order_id))), MAIL);
await settle(() => state.invoices.some(i => i.order_ref === prOrd.order_id) && mail.slice(mk).length >= 3);
const prinv = state.invoices.find(i => i.order_ref === prOrd.order_id);
check('paying unlocks a Premium Delegate Pass: badge, paid, amount, conference yes', state.attendees[84].badge_type === 'Premium Delegate Pass' && state.attendees[84].payment_status === 'paid' && state.attendees[84].payment_amount === '11798.82' && state.attendees[84].main_event === 1, JSON.stringify(state.attendees[84]));
check('and its GST invoice names the pass and adds up to the charge', !!prinv && prinv.total_paise === 1179882 && /^Premium Delegate Pass - /.test(prinv.item_desc || ''), JSON.stringify(prinv));
check('and the buyer is sent the welcome with the receipt', mail.slice(mk).some(m => m.to === 'prem@example.com' && /Payment received/.test(m.subject)), JSON.stringify(mail.slice(mk).map(m => m.to + ': ' + m.subject)));

r = await startB(84, 'VIP Pass');
const upOrd = r.json || {};
check('a confirmed Premium Delegate moves up to VIP for the difference: 10,000 + GST', r.status === 201 && upOrd.amount === 11800 && order(upOrd.order_id)?.amount_paise === 1180000 && order(upOrd.order_id)?.previous_badge === 'Premium Delegate Pass', r.status + ' ' + r.text);
mk = mail.length;
r = await back(kitEncrypt(answer(order(upOrd.order_id))), MAIL);
await settle(() => state.invoices.some(i => i.order_ref === upOrd.order_id) && mail.slice(mk).length >= 3);
const upinv = state.invoices.find(i => i.order_ref === upOrd.order_id);
check('the step up is invoiced for the difference and says what it was for', !!upinv && upinv.total_paise === 1180000 && /^Upgrade from Premium Delegate Pass to VIP Pass - /.test(upinv.item_desc || ''), JSON.stringify(upinv));
check('the pass is now VIP, paid in all 11,798.82 + 11,800', state.attendees[84].badge_type === 'VIP Pass' && state.attendees[84].payment_status === 'paid' && state.attendees[84].payment_amount === '23598.82', JSON.stringify(state.attendees[84]));
check('the buyer gets the receipt and the invoice, not a second welcome; the team hears it was a move up',
  mail.slice(mk).filter(m => m.to === 'prem@example.com').length === 2 && mail.slice(mk).some(m => m.to === 'prem@example.com' && /Payment received: your VIP Pass is confirmed/.test(m.subject)) && mail.slice(mk).some(m => /moved up from Premium Delegate Pass/.test(m.subject)),
  JSON.stringify(mail.slice(mk).map(m => m.to + ': ' + m.subject)));

delete state.settings.inv_legal_name;
person(83, { name: 'No Settings', email: 'noset@example.com', main_event: 1 });
r = await startB(83, 'Delegate Pass');
const nOrd = r.json || {};
mk = mail.length;
r = await back(kitEncrypt(answer(order(nOrd.order_id))), MAIL);
await settle(() => mail.slice(mk).some(m => /Paid online: No Settings/.test(m.subject)));
r = await adminGet('/api/admin/payments-pending');
check('without invoicing settings the pass still unlocks, the team is asked to raise it, and it stays on the list', state.attendees[83].payment_status === 'paid' && !state.invoices.some(i => i.order_ref === nOrd.order_id) && mail.slice(mk).some(m => /Paid online: No Settings/.test(m.subject) && /could <strong>not<\/strong> be sent automatically/.test(m.html)) && (r.json?.paid_online || []).some(x => x.order_id === nOrd.order_id), JSON.stringify(mail.slice(mk).map(m => m.subject)));
globalThis.fetch = realFetch;

// ---- which upgrade prompts people meet (28 Oct 2026): counted as the person, read by admin ----
const prompt = (id, body) => hit('/api/upgrade-prompt', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(id ? { Cookie: cookie(id) } : {}) }, body: JSON.stringify(body) });
const pa = state.audits.length;
r = await prompt(null, { reason: 'agenda', target: 'AI in Education' });
check('a prompt without a session is answered ok and written nowhere', r.status === 200 && r.json?.ok === true && state.audits.length === pa, r.status + ' ' + r.text);
r = await prompt(2, { reason: 'agenda', target: 'AI in Education', pass: 'Visitor Pass' });
check('a signed-in prompt is one audit row, as the person, naming the door and the thing wanted', r.status === 200 && state.audits.length === pa + 1 && state.audits[pa].action === 'upgrade.prompt' && /"reason":"agenda"/.test(state.audits[pa].detail) && /AI in Education/.test(state.audits[pa].detail) && String(state.audits[pa].entity_id) === '2', JSON.stringify(state.audits.slice(pa)));
r = await prompt(2, { reason: 'agenda', target: 'AI in Education' });
check('the same prompt again within a minute is not written twice', state.audits.length === pa + 1, (state.audits.length - pa) + ' rows');
r = await prompt(2, { reason: 'made-up', target: 'x' });
check('a reason the app does not send is dropped', state.audits.length === pa + 1, (state.audits.length - pa) + ' rows');
r = await hit('/api/admin/payments/funnel');
check('the funnel refuses without admin', r.status === 401, r.status);
r = await adminGet('/api/admin/payments/funnel');
check('the funnel answers prompts and orders for the last 14 days', r.status === 200 && r.json?.days === 14 && Array.isArray(r.json?.prompts) && Array.isArray(r.json?.orders), r.status + ' ' + r.text);

// ---- the forms ----
r = await hit('/register');
let parsed = 0; try { parsed = scriptsParse(r.text); } catch (e) { parsed = -1; console.log('  /register script: ' + e.message); }
check('/register renders and every inline script parses', r.status === 200 && parsed > 0, r.status + ' ' + parsed);
for (const m of ['function startOnlinePayment', 'id="rpp-next-copy"', 'Checkout opens on <strong>CCAvenue</strong>', 'function rppSaveLead', 'function rppResumeLead', 'We keep what you type here', 'function upgradeFromSuccess', "addEventListener('hashchange', rppOpenFromHash)", 'id="rpp-total"', "onclick=\"return upgradeFromSuccess('Delegate Pass')\"", "onclick=\"return upgradeFromSuccess('Premium Delegate Pass')\"", 'value="Premium Delegate Pass"', "premium: 'Premium Delegate Pass'", 'id="compare"', 'class="pcmp"', 'id="delegation-section"', 'function rppBilling', 'id="rpp-gstin"', 'startOnlinePayment(passType, bill.billing)']) check('/register carries ' + m, r.text.includes(m), 'missing');
const GONE = ['municampus.com', 'muniPayUrl', 'mUni Campus', 'PAY_GATEWAY', 'window.open(\'\', \'_blank\')'];
for (const m of GONE) check('/register has no trace of ' + m, !r.text.includes(m), 'still there');
r = await hit('/app');
r.text += (await hit('/app.js')).text;   // the app's code is its own file
for (const m of ['function startOnlinePayment', 'function payPendingPass', 'id="pcc-pay-btn"', 'id="pp-next-copy"', 'Checkout opens on <strong>CCAvenue</strong>', 'function ppSaveLead', 'function resumePayment', "act === 'pay'", 'We keep what you type here', 'id="pp-total"', 'value="Premium Delegate Pass"', "premium: 'Premium Delegate Pass'", 'class="pcmp"', "['Delegate Pass', 'Premium Delegate Pass', 'VIP Pass', 'Academic Pass', 'Student Pass', 'Expo Pass'].indexOf(String(user.badge_type || ''))", 'function ppShowTotal', 'function ppBilling', 'id="pp-gstin"', 'startOnlinePayment(passType, bill.billing)', '[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][0-9A-Z]{3}$/']) check('/app carries ' + m, r.text.includes(m), 'missing');
for (const m of GONE.concat(['pass_upgrade'])) check('/app has no trace of ' + m, !r.text.includes(m), 'still there');
r = await hit('/admin');
r.text += (await hit('/admin.js')).text;   // the admin page's code is its own file
for (const m of ['_paidOnline', 'Paid online: invoice to raise', 'openInvoiceFor(idx, fromOnline)', '/static/invoice-desk.js', 'InvoiceDesk.list(', 'id="gateway-checks"', 'What it is waiting for', 'id="abandoned-block"', 'function loadAbandoned', 'function startPayReminders', 'function payRemindWait']) check('/admin carries ' + m, r.text.includes(m), 'missing');

if (process.env.DUMP_SQL) writeFileSync(process.env.DUMP_SQL, JSON.stringify([...new Set(state.sqls)], null, 2));
console.log(fails ? `\n${fails} FAILED` : '\nall payment smoke checks passed');
process.exit(fails ? 1 : 0);
