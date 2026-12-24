/* WhatsApp replies on a phone (/whatsapp-app), 24 Dec 2026.
 *
 * The same Replies screen as the admin panel (admin-whatsapp.js), on its own page that a
 * phone can add to its Home screen, with an alert when someone is waiting for a person.
 * Sign-in is the person's own admin account (a signed cookie), never the shared password:
 * an alert has to know whose chats to tell this phone about.
 * The page itself is src/routes/whatsapp-phone.ts; the alerts are sent by pushChat there.
 */
(function (w) {
  'use strict';
  var d = w.document, API = '/api/admin/whatsapp';
  function $(id) { return d.getElementById(id); }
  var started = false, pushOn = false, timer = 0, toastTimer = 0, me = '';

  function toast(html, type) {
    var el = d.querySelector('.wap-toast') || d.body.appendChild(d.createElement('div'));
    el.className = 'wap-toast' + (type === 'error' ? ' err' : '');
    el.setAttribute('role', 'status');
    el.innerHTML = html;                     // the screen hands words already made safe
    el.hidden = false;
    w.clearTimeout(toastTimer);
    toastTimer = w.setTimeout(function () { el.hidden = true; }, type === 'error' ? 6000 : 3500);
  }
  function plain(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  async function call(method, path, body) {
    var res;
    try { res = await w.fetch(path, { method: method, credentials: 'same-origin', headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined }); }
    catch (e) { throw new Error('No connection. Check the internet and try again.'); }
    var data = await res.json().catch(function () { return {}; });
    if (res.status === 401) { showLogin('Please sign in again.'); throw new Error('Please sign in again.'); }
    if (!res.ok) throw new Error(data.error || 'That did not work. Try again.');
    return data;
  }
  var api = { get: function (p) { return call('GET', p); }, post: function (p, b) { return call('POST', p, b || {}); } };

  function showLogin(words) {
    started = false;
    w.clearInterval(timer);
    $('wap-desk').innerHTML = '';
    $('wap-login').hidden = false; $('wap-bell').hidden = true; $('wap-out').hidden = true;
    $('wap-err').textContent = words || '';
  }
  async function whoami() {
    try { var r = await w.fetch('/api/admin/whoami', { credentials: 'same-origin' }); return r.ok ? await r.json() : null; } catch (e) { return null; }
  }

  // ----- alerts -----
  function canPush() { return 'serviceWorker' in w.navigator && 'PushManager' in w && 'Notification' in w; }
  function keyBytes(b64) {
    var s = w.atob((b64 + '==='.slice((b64.length + 3) % 4)).replace(/-/g, '+').replace(/_/g, '/')), out = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
    return out;
  }
  function deviceName() {
    var u = w.navigator.userAgent || '';
    return (/iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) ? 'iPad' : /Android/.test(u) ? 'Android phone' : /Windows/.test(u) ? 'Windows computer' : /Mac/.test(u) ? 'Mac' : 'A device')
      + (/Edg\//.test(u) ? ', Edge' : /Chrome\//.test(u) ? ', Chrome' : /Firefox\//.test(u) ? ', Firefox' : /Safari\//.test(u) ? ', Safari' : '');
  }
  function bell() {
    var b = $('wap-bell');
    b.hidden = false;
    b.textContent = pushOn ? 'Alerts on' : 'Switch on alerts';
    b.setAttribute('aria-pressed', pushOn ? 'true' : 'false');
  }
  async function currentSub() {
    if (!canPush()) return null;
    try { var reg = await w.navigator.serviceWorker.getRegistration('/whatsapp-app'); return reg ? await reg.pushManager.getSubscription() : null; } catch (e) { return null; }
  }
  async function alertsOn() {
    if (!canPush()) {
      var ios = /iPhone|iPad/.test(w.navigator.userAgent || '');
      toast(ios ? 'On an iPhone, alerts work only from the installed app: tap Share, then Add to Home Screen, and open it from there.' : 'This browser cannot show alerts. Try Chrome.', 'error');
      return;
    }
    var perm = w.Notification.permission === 'granted' ? 'granted' : await w.Notification.requestPermission();
    if (perm !== 'granted') { toast('Alerts are blocked for this page. Allow notifications in the browser settings, then try again.', 'error'); return; }
    var state = await api.get(API + '/push');
    if (!state.ready || !state.key) { toast('Alerts are not set up on the server yet.', 'error'); return; }
    var reg = await w.navigator.serviceWorker.register('/wa-sw.js', { scope: '/whatsapp-app' });
    await w.navigator.serviceWorker.ready;
    var sub = await reg.pushManager.getSubscription();
    try { if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(state.key) }); }
    catch (e) { toast('This browser would not switch on alerts. If the page is open in a private window, open it in a normal one and try again.', 'error'); return; }
    await api.post(API + '/push', { subscription: sub.toJSON(), device: deviceName(), mine_only: false });
    pushOn = true; bell();
    try { await api.post(API + '/push/test', { endpoint: sub.endpoint }); toast('Alerts are on. A test alert is on its way to this phone.'); }
    catch (e) { toast('Alerts are on. The test alert could not be sent: ' + plain(e.message), 'error'); }
  }
  async function alertsOff() {
    var sub = await currentSub();
    if (sub) { try { await api.post(API + '/push', { remove: sub.endpoint }); } catch (e) { /* removed on the phone all the same */ } try { await sub.unsubscribe(); } catch (e2) { /* already gone */ } }
    pushOn = false; bell();
    toast('Alerts are off on this phone.');
  }

  // ----- the screen -----
  function fromHash() {
    var m = /^#chat\/(\d{6,15})$/.exec(w.location.hash || '');
    if (m && w.WaDesk && w.WaDesk.openChat) w.WaDesk.openChat(m[1]);
  }
  async function start(who) {
    if (started) return;
    started = true; me = (who && (who.name || who.username)) || '';
    $('wap-login').hidden = true; $('wap-out').hidden = false;
    await w.WaDesk.mount($('wap-desk'), { api: api, toast: toast, authHeaders: function () { return {}; }, phone: true });
    fromHash();
    pushOn = !!(await currentSub()) && w.Notification.permission === 'granted';
    bell();
    w.clearInterval(timer);
    timer = w.setInterval(function () { if (!d.hidden && started) w.WaDesk.refresh(); }, 30000);
  }

  $('wap-form').addEventListener('submit', async function (e) {
    e.preventDefault();
    var btn = e.target.querySelector('button'), err = $('wap-err');
    err.textContent = ''; btn.disabled = true;
    try {
      var r = await w.fetch('/api/staff/login', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: $('wap-user').value.trim(), password: $('wap-pass').value }) });
      var body = await r.json().catch(function () { return {}; });
      if (!r.ok) { err.textContent = body.error || 'Incorrect username or password.'; return; }
      var who = await whoami();
      if (!who || !who.authenticated) {
        err.textContent = 'That account cannot open WhatsApp replies. Ask an admin for an admin account.';
        await w.fetch('/api/staff/logout', { method: 'POST', credentials: 'same-origin' }).catch(function () {});
        return;
      }
      $('wap-pass').value = '';
      await start(who);
    } catch (x) { err.textContent = 'No connection. Check the internet and try again.'; }
    finally { btn.disabled = false; }
  });
  $('wap-bell').addEventListener('click', async function () {
    var b = $('wap-bell'); b.disabled = true;
    try { if (pushOn) { if (w.confirm('Switch off alerts on this phone?')) await alertsOff(); } else await alertsOn(); }
    catch (e) { toast(plain((e && e.message) || 'Alerts could not be switched on. Try again.'), 'error'); }
    b.disabled = false;
  });
  $('wap-out').addEventListener('click', async function () {
    if (!w.confirm('Sign out on this phone?' + (pushOn ? ' Alerts will stop here too.' : ''))) return;
    try { if (pushOn) await alertsOff(); } catch (e) { /* signing out all the same */ }
    await w.fetch('/api/staff/logout', { method: 'POST', credentials: 'same-origin' }).catch(function () {});
    showLogin('');
  });
  w.addEventListener('hashchange', function () { if (started) fromHash(); });
  d.addEventListener('visibilitychange', function () { if (!d.hidden && started) w.WaDesk.refresh(); });

  whoami().then(function (who) { if (who && who.authenticated) start(who); else showLogin(''); });
})(window);
