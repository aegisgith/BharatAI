/* Bharti, the virtual assistant of Bharat AI Innovation (15 Dec 2026), in a chat window.
 *
 * The organiser asked for "a chat app like Eva Watson in the bellaward app": the same shape as
 * bellawardapp/public/js/watson.js (a button in the corner, a chat that carries on from page
 * to page, "Continue on WhatsApp" with the chat's code in the first message), here in the
 * website's own colours, and doing sales, enquiries and help after buying.
 *
 * On the website: /js/main.js loads this file on every page that has it, with the version
 * GET /api/bharti/config gives (BHARTI_ASSET_V in src/routes/bharti.ts: bump that, never a
 * page, when this file changes). The worker's /passes, /register and /inquiry pages load it
 * from siteHeaderHTML(). Any element with data-bharti-open opens the chat; data-bharti-ask="..."
 * opens it and asks that question.
 * In the app: public/js/app-plus.js loads it with data-mode="app" when "Ask Bharti" is tapped
 * and calls Bharti.open({ facts: function (q) { ... } }): the programme lines the person can
 * already see go with each question. There is no corner button in the app.
 *
 * The server is src/routes/bharti.ts. One global, Bharti. The window lives in a shadow root,
 * so the site's styles and these never touch (style.css's motion reset does not reach in, so
 * prefers-reduced-motion is honoured here too). The chat is kept in localStorage for a week.
 */
(function () {
  'use strict';
  if (window.Bharti) return;
  var me = document.currentScript;
  var MODE = (me && me.getAttribute('data-mode')) === 'app' ? 'app' : 'site';
  var KEY = 'bharti-chat-1';
  var WEEK = 7 * 864e5;
  var SITE = 'https://bharataiinnovation.com';
  var cfg = null, root = null, el = {}, sending = false, opened = false, appOpts = {}, pollTimer = 0, polling = false;
  var HALF_DAY = 12 * 36e5, JOIN_WINDOW = 20 * 6e4;
  var store = read();

  function read() {
    var s = {};
    try { s = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { s = {}; }
    if (!s.at || Date.now() - s.at > WEEK) s = { teased: s.teased };
    s.msgs = Array.isArray(s.msgs) ? s.msgs : [];
    if (!/^BH-[A-HJ-NP-Z2-9]{6}$/.test(String(s.chat || ''))) s.chat = newChat();
    return s;
  }
  function save() {
    store.at = Date.now();
    store.msgs = store.msgs.slice(-40);
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* private mode: this page only */ }
  }
  function newChat() {
    var A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', out = 'BH-', b = new Uint8Array(6);
    try { crypto.getRandomValues(b); } catch (e) { for (var i = 0; i < 6; i++) b[i] = Math.floor(Math.random() * 256); }
    for (var j = 0; j < 6; j++) out += A[b[j] % A.length];
    return out;
  }
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]; });
  }
  // Only our own pages are links: a path on this site, or bharataiinnovation.com.
  function safeHref(h) {
    h = String(h || '');
    if (/^\/(?!\/)[\w\-./?#=&%~+]*$/.test(h)) return h;
    if (/^https:\/\/(www\.)?bharataiinnovation\.com(\/[\w\-./?#=&%~+]*)?$/.test(h)) return h;
    return '';
  }
  // The answer's words: paragraphs, "- " lines as a list, our links and email addresses tappable.
  function inline(t) {
    return esc(t)
      .replace(/https:\/\/(www\.)?bharataiinnovation\.com(\/[\w\-./?#=&%~+]*)?/g, function (u) { var x = u.replace(/[.,;:)]+$/, ''); var rest = u.slice(x.length); return '<a href="' + x + '" target="' + (MODE === 'app' ? '_blank' : '_self') + '" rel="noopener">' + x.replace(/^https:\/\//, '') + '</a>' + rest; })
      .replace(/\b([a-z0-9._-]+@bharataiinnovation\.com)\b/gi, '<a href="mailto:$1">$1</a>');
  }
  function words(t) {
    var out = '', list = false, para = [];
    function endPara() { if (para.length) { out += '<p>' + para.map(inline).join('<br>') + '</p>'; para = []; } }
    function endList() { if (list) { out += '</ul>'; list = false; } }
    String(t == null ? '' : t).split('\n').forEach(function (ln) {
      var dot = /^\s*[•\-–*]\s+(.+)$/.exec(ln) || /^\s*\d{1,2}[.)]\s+(.+)$/.exec(ln);
      if (dot) { endPara(); if (!list) { out += '<ul>'; list = true; } out += '<li>' + inline(dot[1]) + '</li>'; }
      else if (!ln.trim()) { endPara(); endList(); }
      else { endList(); para.push(ln); }
    });
    endPara(); endList();
    return out;
  }
  function lastQuestion() {
    for (var i = store.msgs.length - 1; i >= 0; i--) if (store.msgs[i].who === 'me') return store.msgs[i].text;
    return '';
  }
  function waUrl() {
    if (!cfg || !cfg.wa) return '';
    var q = lastQuestion();
    var text = 'Hi Bharti, I would like to carry on our chat from the website. My chat code is ' + store.chat + '.' + (q ? '\nMy question: ' + q.slice(0, 200) : '');
    return 'https://wa.me/' + cfg.wa + '?text=' + encodeURIComponent(text);
  }

  var I = {
    chat: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path fill="currentColor" d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm3 6.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm5 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm5 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z"/></svg>',
    send: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="currentColor" d="M3.4 20.4 21 12 3.4 3.6 3.4 10l12.6 2-12.6 2z"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="currentColor" d="M18.3 5.7 12 12l6.3 6.3-1.4 1.4L10.6 13.4 4.3 19.7l-1.4-1.4L9.2 12 2.9 5.7l1.4-1.4 6.3 6.3 6.3-6.3z"/></svg>',
    wa: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.1 5.1 0 0 0 1.1 2.7 11.7 11.7 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>',
    up: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" focusable="false"><path fill="currentColor" d="M2 21h4V9H2v12zm20-11a2 2 0 0 0-2-2h-6.3l1-4.6v-.3c0-.4-.2-.8-.4-1.1L13.2 1 6.6 7.6c-.4.4-.6.9-.6 1.4V19a2 2 0 0 0 2 2h9c.8 0 1.5-.5 1.8-1.2l3-7.1c.1-.2.2-.5.2-.7v-2z"/></svg>',
    down: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" focusable="false"><path fill="currentColor" d="M22 3h-4v12h4V3zM2 14a2 2 0 0 0 2 2h6.3l-1 4.6v.3c0 .4.2.8.4 1.1l1.1 1 6.6-6.6c.4-.4.6-.9.6-1.4V5a2 2 0 0 0-2-2H7c-.8 0-1.5.5-1.8 1.2l-3 7.1c-.1.2-.2.5-.2.7v2z"/></svg>',
    person: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zm0 2c-4.4 0-8 2.2-8 5v2h16v-2c0-2.8-3.6-5-8-5z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" focusable="false"><path fill="currentColor" d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm9 7.2L4.6 7H4v.9l8 5.6 8-5.6V7h-.6L12 12.2z"/></svg>',
    cube: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 2 3 7v10l9 5 9-5V7l-9-5zm0 2.3L18.6 8 12 11.7 5.4 8 12 4.3zM5 9.7l6 3.3v6.6l-6-3.3V9.7zm8 9.9V13l6-3.3v6.6l-6 3.3z"/></svg>'
  };
  // Bharti's mark: a saffron disc with her initial, or the picture Admin gives her.
  function face(size) {
    var src = cfg && cfg.face ? safeHref(cfg.face) : '';
    return src ? '<img src="' + esc(src) + '" alt="" width="' + size + '" height="' + size + '" decoding="async">' : '<b aria-hidden="true">B</b>';
  }

  var FONT = "Manrope,'Mukta',system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif";
  var CSS = [
    ':host{all:initial}',
    '*{box-sizing:border-box}',
    '.w{position:fixed;right:20px;bottom:calc(20px + var(--lift,0px));transition:bottom .2s ease;z-index:2147483000;font:15px/1.5 ' + FONT + ';color:#1E2140;-webkit-font-smoothing:antialiased}',
    'button,input,textarea,select{font:inherit;color:inherit}',
    'button{cursor:pointer}',
    ':focus-visible{outline:2px solid #C84F00;outline-offset:2px}',
    'a{color:#B54800}',
    '.launch{display:flex;align-items:center;gap:10px;border:0;border-radius:999px;padding:7px 18px 7px 7px;background:#1E2140;color:#fff;box-shadow:0 0 0 1px rgba(200,79,0,.55),0 10px 30px rgba(30,33,64,.28);font-weight:700;font-size:15px;transition:transform .15s,box-shadow .15s;animation:rise .35s ease-out}',
    '.launch:hover{transform:translateY(-2px);box-shadow:0 0 0 1px rgba(200,79,0,.8),0 14px 34px rgba(30,33,64,.32)}',
    '.badge{position:relative;overflow:hidden;width:38px;height:38px;flex:none;border-radius:50%;background:linear-gradient(135deg,#F28C28,#C84F00);color:#fff;display:grid;place-items:center;font-weight:800;font-size:17px}',
    '.badge img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:50%}',
    '.badge::after{content:"";position:absolute;right:1px;bottom:1px;width:9px;height:9px;border-radius:50%;background:#12B76A;box-shadow:0 0 0 2px #1E2140}',
    '.tease{position:absolute;right:0;bottom:64px;width:270px;background:#fff;border:1px solid #E6E2DA;border-radius:14px;padding:12px 34px 12px 14px;box-shadow:0 12px 30px rgba(30,33,64,.16);font-size:14px;animation:rise .3s ease-out}',
    '.tease button.x{position:absolute;top:6px;right:6px;border:0;background:none;padding:4px;color:#5B6178;border-radius:6px}',
    '.tease button.go{border:0;background:none;padding:0;margin-top:6px;color:#B54800;font-weight:700;text-decoration:underline}',
    '.panel{position:fixed;right:20px;bottom:calc(20px + var(--lift,0px));width:392px;height:min(640px,calc(100vh - 40px - var(--lift,0px)));background:#FAF9F7;border:1px solid #E6E2DA;border-radius:18px;box-shadow:0 24px 60px rgba(30,33,64,.24);display:flex;flex-direction:column;overflow:hidden;animation:rise .25s ease-out}',
    '.panel[hidden],.launch[hidden],.tease[hidden],.viewer[hidden]{display:none}',
    ':host([data-away]) .launch,:host([data-away]) .tease{display:none!important}',
    'header{background:#1E2140;color:#fff;padding:12px 10px 12px 14px;display:flex;align-items:center;gap:10px}',
    'header .who{flex:1;min-width:0}',
    'header h2{margin:0;font:800 17px/1.2 ' + FONT + '}',
    'header p{margin:2px 0 0;font-size:12.5px;color:#C9CCE0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.icon{border:0;background:transparent;color:#fff;border-radius:8px;width:40px;height:40px;display:grid;place-items:center}',
    '.icon:hover{background:rgba(255,255,255,.12)}',
    '.wa-top{display:flex;align-items:center;gap:6px;border:1px solid rgba(255,255,255,.3);color:#fff;border-radius:999px;padding:7px 11px;font-size:12.5px;font-weight:700;text-decoration:none;white-space:nowrap}',
    '.wa-top:hover{background:rgba(255,255,255,.1)}',
    '.log{flex:1;overflow-y:auto;padding:16px 14px 10px;display:flex;flex-direction:column;gap:10px;overscroll-behavior:contain}',
    '.msg{max-width:88%;padding:10px 13px;border-radius:16px;overflow-wrap:anywhere}',
    '.mine{align-self:flex-end;background:#1E2140;color:#fff;border-bottom-right-radius:5px}',
    '.bh{align-self:flex-start;background:#fff;border:1px solid #E6E2DA;border-bottom-left-radius:5px}',
    '.bh.wide{max-width:100%;align-self:stretch}',
    '.note{align-self:center;max-width:94%;text-align:center;font-size:13.5px;color:#5B6178}',
    /* A person from the team: their name over the message, a cooler paper than Bharti's. */
    '.tm{align-self:flex-start;background:#EEF1F8;border:1px solid #D5DBEA;border-bottom-left-radius:5px}',
    '.tm .by{display:block;font-size:12px;font-weight:800;color:#1E2140;margin-bottom:3px}',
    '.sent{align-self:flex-end;margin-top:-6px;font-size:12px;color:#5B6178}',
    '.intro{display:flex;flex-direction:column;align-items:center;text-align:center;gap:2px;padding:4px 0 6px}',
    '.intro img{width:84px;height:84px;border-radius:50%;object-fit:cover;box-shadow:0 0 0 3px #fff,0 0 0 4px #E6E2DA;margin-bottom:6px}',
    '.intro.wide img{width:100%;max-width:340px;height:auto;aspect-ratio:8/5;border-radius:14px;box-shadow:0 1px 0 #E6E2DA,0 6px 18px rgba(11,16,32,.14);margin-bottom:8px}',
    '.intro b{font:800 16px/1.2 ' + FONT + '}.intro span{font-size:12.5px;color:#5B6178}',
    '.livebar{display:flex;align-items:center;gap:8px;margin:0 0 8px;padding:7px 8px 7px 11px;border-radius:10px;background:#EEF1F8;border:1px solid #D5DBEA;font-size:13px;color:#1E2140}',
    '.livebar[hidden]{display:none}',
    '.livebar span{flex:1;min-width:0}',
    '.livebar i{display:inline-block;width:8px;height:8px;border-radius:50%;background:#12B76A;margin-right:6px;vertical-align:1px}',
    '.livebar.wait i{background:#F79009;animation:blink 1.6s infinite}',
    '.livebar button{border:1px solid #C9CFDF;background:#fff;border-radius:999px;padding:5px 11px;font-size:12.5px;font-weight:700;min-height:32px;white-space:nowrap}',
    '.count{position:absolute;top:-4px;right:-4px;min-width:20px;height:20px;padding:0 5px;border-radius:999px;background:#D92D20;color:#fff;font-size:12px;font-weight:800;line-height:20px;text-align:center;box-shadow:0 0 0 2px #fff}',
    '.count[hidden]{display:none}',
    '.launch{position:relative}',
    '.msg p{margin:0}.msg p+p,.msg p+ul,.msg ul+p{margin-top:8px}',
    '.msg ul{margin:6px 0 0;padding-left:20px}.msg li{margin:3px 0}.msg li::marker{color:#C84F00}',
    '.found{margin:8px 0 0;padding:8px 10px;border:1px solid #F3D3BD;background:#FBF6F2;border-radius:8px;font-size:13.5px;color:#3B3F5C}',
    '.acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}',
    '.go{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:8px 14px;border-radius:999px;border:0;background:#C84F00;color:#fff;text-decoration:none;font-weight:700;font-size:14px}',
    '.go:hover{background:#A84300}',
    '.go.alt{background:#fff;color:#1E2140;box-shadow:inset 0 0 0 1px #D9D4CA}.go.alt:hover{box-shadow:inset 0 0 0 1px #1E2140}',
    '.go.wa,.wa{background:#075E54;color:#fff}.go.wa:hover{background:#064C44}',
    '.rate{display:flex;align-items:center;gap:6px;margin-top:8px;font-size:12.5px;color:#5B6178}',
    '.rate button{border:1px solid #E6E2DA;background:#fff;border-radius:999px;width:34px;height:30px;display:grid;place-items:center;color:#5B6178}',
    '.rate button[aria-pressed=true]{background:#1E2140;border-color:#1E2140;color:#fff}',
    '.mailme{display:inline-flex;align-items:center;gap:6px;margin-top:8px;min-height:36px;padding:6px 12px;border:1px solid #E6E2DA;background:#fff;border-radius:999px;color:#B54800;font-size:13px;font-weight:600}',
    '.mailme:hover{border-color:#C84F00}',
    '.chips{display:flex;flex-wrap:wrap;gap:6px;align-self:flex-start;max-width:100%}',
    '.chip{border:1px solid #E3C9B4;background:#fff;color:#7A3300;border-radius:999px;padding:7px 12px;font-size:13.5px;font-weight:600;min-height:36px}',
    '.chip:hover{background:#FBF1E9;border-color:#C84F00}',
    '.card{align-self:stretch;background:#fff;border:1px solid #E6E2DA;border-radius:14px;padding:12px 13px}',
    '.card p{margin:0 0 9px;font-size:14px}',
    '.card.me{border-color:#F3D3BD;background:#FFF9F4}',
    '.card.pass{padding:10px;text-align:center}',
    '.card.pass img{display:block;width:100%;max-width:340px;height:auto;margin:0 auto 10px;border-radius:12px}',
    '.card.pass .wait{margin:18px 0;color:#5C5650;font-size:14px}',
    '.card.pass .acts{justify-content:center}',
    '.row{display:flex;flex-wrap:wrap;gap:8px}',
    'form.f{display:grid;gap:9px;margin-top:6px}',
    'form.f label{display:grid;gap:3px;font-size:12.5px;font-weight:700;color:#3B3F5C}',
    'form.f input,form.f select,form.f textarea{width:100%;border:1px solid #CFC9BE;border-radius:10px;padding:10px 11px;background:#fff;font-size:16px}',
    'form.f textarea{min-height:70px;resize:vertical}',
    'form.f .err{color:#B42318;font-size:13px;margin:0;font-weight:600}',
    'form.f .fine{color:#5B6178;font-size:12px;margin:0}',
    'form.f button[type=submit]{justify-self:start;border:0;border-radius:999px;min-height:44px;padding:9px 18px;background:#C84F00;color:#fff;font-weight:700}',
    'form.f button:disabled{opacity:.6}',
    '.hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}',
    /* Booth cards: a row that swipes, each with its 3D picture. */
    '.booths{align-self:stretch;flex-shrink:0;display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-padding-inline:2px;padding:2px 2px 8px;margin:0 -2px;overscroll-behavior-x:contain}',
    '.bc{flex:0 0 78%;max-width:280px;scroll-snap-align:start;background:#fff;border:1px solid #E6E2DA;border-radius:14px;overflow:hidden;display:flex;flex-direction:column}',
    '.bc.on{border-color:#C84F00;box-shadow:0 0 0 1px #C84F00}',
    '.bc button.pic{display:block;border:0;padding:0;background:#F3F2EF;aspect-ratio:4/3;width:100%;position:relative}',
    '.bc button.pic img{width:100%;height:100%;object-fit:cover;display:block}',
    '.bc .tag{position:absolute;left:8px;bottom:8px;display:flex;align-items:center;gap:5px;background:rgba(30,33,64,.86);color:#fff;font-size:12px;font-weight:700;border-radius:999px;padding:4px 9px}',
    '.bc .in{padding:10px 11px 12px;display:grid;gap:4px}',
    '.bc h3{margin:0;font:800 15px/1.25 ' + FONT + '}',
    '.bc .sz{font-size:12.5px;color:#5B6178}',
    '.bc .pr{font-weight:800;color:#1E2140}',
    '.bc .tk{font-size:13px;color:#7A3300;background:#FBF1E9;border-radius:8px;padding:5px 8px;margin-top:2px}',
    '.bc .acts{margin-top:6px}.bc .go{min-height:36px;padding:6px 12px;font-size:13px}',
    /* The 3D view of one booth, over the chat. */
    '.viewer{position:absolute;inset:0;background:#FAF9F7;display:flex;flex-direction:column;z-index:2;animation:rise .2s ease-out}',
    '.viewer .vh{display:flex;align-items:center;gap:8px;padding:10px 10px 10px 14px;border-bottom:1px solid #E6E2DA;background:#fff}',
    '.viewer .vh h3{flex:1;margin:0;font:800 16px/1.2 ' + FONT + '}',
    '.viewer .vh .icon{color:#1E2140}.viewer .vh .icon:hover{background:#F3F2EF}',
    '.viewer .vb{flex:1;overflow-y:auto;padding:12px 14px 16px}',
    '.viewer .tabs{display:flex;gap:6px;margin-bottom:10px}',
    '.viewer .tabs button{border:1px solid #D9D4CA;background:#fff;border-radius:999px;padding:6px 14px;font-weight:700;font-size:13.5px;min-height:36px}',
    '.viewer .tabs button[aria-pressed=true]{background:#1E2140;border-color:#1E2140;color:#fff}',
    '.viewer figure{margin:0;background:#F3F2EF;border-radius:12px;overflow:hidden;border:1px solid #E6E2DA}',
    '.viewer figure img{display:block;width:100%;height:auto}',
    '.viewer figcaption{font-size:12.5px;color:#5B6178;padding:8px 10px;background:#fff}',
    '.viewer dl{display:grid;grid-template-columns:auto 1fr;gap:4px 12px;margin:12px 0 0;font-size:14px}',
    '.viewer dt{color:#5B6178}.viewer dd{margin:0;font-weight:700}',
    '.typing{align-self:flex-start;background:#fff;border:1px solid #E6E2DA;border-radius:16px;border-bottom-left-radius:5px;padding:12px 14px;display:flex;gap:4px}',
    '.typing i{width:7px;height:7px;border-radius:50%;background:#D7A98A;animation:blink 1.2s infinite}',
    '.typing i:nth-child(2){animation-delay:.15s}.typing i:nth-child(3){animation-delay:.3s}',
    'footer{border-top:1px solid #E6E2DA;background:#fff;padding:10px 10px 8px}',
    'form.ask{display:flex;align-items:flex-end;gap:8px}',
    'form.ask textarea{flex:1;resize:none;border:1px solid #CFC9BE;border-radius:14px;padding:10px 12px;min-height:44px;max-height:120px;background:#FAF9F7;font-size:16px;line-height:1.4}',
    'form.ask textarea:focus{background:#fff}',
    'form.ask button{width:44px;height:44px;flex:none;border:0;border-radius:50%;background:#C84F00;color:#fff;display:grid;place-items:center}',
    'form.ask button:disabled{opacity:.5;cursor:default}',
    '.fine{margin:6px 2px 0;font-size:11.5px;color:#5B6178;text-align:center}',
    '.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}',
    '@keyframes rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}',
    '@keyframes blink{0%,80%,100%{opacity:.3}40%{opacity:1}}',
    '@media (max-width:540px){.w{right:14px;bottom:calc(14px + var(--lift,0px))}.launch{padding:6px 16px 6px 6px}.panel{top:0;right:0;bottom:0;left:0;width:auto;height:auto;border-radius:0;border:0}header{padding-top:max(12px,env(safe-area-inset-top))}footer{padding-bottom:max(8px,env(safe-area-inset-bottom))}.tease{width:min(270px,calc(100vw - 28px))}}',
    // A narrow phone: WhatsApp as its icon (its label stays for screen readers).
    '@media (max-width:360px){.wa-top{padding:8px}.wa-top span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}}',
    '@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}',
    '@media print{.w{display:none}}'
  ].join('\n') + (MODE === 'app' ? '\n.launch,.tease{display:none!important}.panel{z-index:2147483000}' : '');

  function build() {
    var host = document.createElement('div');
    host.id = 'bharti';
    document.body.appendChild(host);
    root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
    var hint = MODE === 'app' ? 'Ask about sessions, stands, people...' : 'Ask about passes, booths...';
    root.innerHTML = '<style>' + CSS + '</style>'
      + '<div class="w">'
      + '<div class="tease" hidden role="status"><span>Namaste! I am Bharti, the AI assistant of Bharat AI Innovation. Questions about Delhi 2027, passes, booths or sponsorship? Ask me.</span><br><button type="button" class="go">Ask Bharti</button><button type="button" class="x" aria-label="Close">' + I.close + '</button></div>'
      + '<button type="button" class="launch" aria-expanded="false" aria-controls="bharti-panel"><span class="badge">' + face(38) + '</span><span class="label">Ask Bharti</span><span class="count" hidden></span></button>'
      + '<section class="panel" id="bharti-panel" role="dialog" aria-label="Bharti, the AI assistant of Bharat AI Innovation" hidden>'
      + '<header><span class="badge" aria-hidden="true">' + face(38) + '</span><div class="who"><h2>Bharti</h2><p>AI assistant &middot; Bharat AI Innovation</p></div>'
      + '<a class="wa-top" target="_blank" rel="noopener" hidden>' + I.wa + '<span>WhatsApp</span></a>'
      + '<button type="button" class="icon close" aria-label="Close the chat">' + I.close + '</button></header>'
      + '<div class="log" role="log" aria-live="polite" aria-relevant="additions"></div>'
      + '<footer><div class="livebar" hidden role="status"></div><form class="ask"><label class="sr" for="bharti-q">Your question</label><textarea id="bharti-q" rows="1" maxlength="500" placeholder="' + hint + '"></textarea>'
      + '<button type="submit" aria-label="Send">' + I.send + '</button></form>'
      + '<p class="fine">Bharti is an AI and can be wrong. Never share card details here.</p></footer>'
      + '<div class="viewer" hidden role="dialog" aria-label="Booth in 3D"></div>'
      + '</section></div>';
    el = {
      launch: root.querySelector('.launch'), panel: root.querySelector('.panel'), log: root.querySelector('.log'), viewer: root.querySelector('.viewer'),
      form: root.querySelector('form.ask'), q: root.querySelector('textarea'), send: root.querySelector('form.ask button'),
      waTop: root.querySelector('.wa-top'), tease: root.querySelector('.tease'), host: host, lift: 0,
      bar: root.querySelector('.livebar'), count: root.querySelector('.count'), sub: root.querySelector('header p'), fine: root.querySelector('footer .fine')
    };
    el.launch.addEventListener('click', function () { el.panel.hidden ? show(true) : hide(); });
    document.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('[data-bharti-open],[data-bharti-ask]') : null;
      if (!b) return;
      e.preventDefault();
      show(true);
      if (b.hasAttribute('data-bharti-ask')) ask(b.getAttribute('data-bharti-ask'));
    });
    root.querySelector('.close').addEventListener('click', hide);
    root.querySelector('.tease .x').addEventListener('click', function () { el.tease.hidden = true; });
    root.querySelector('.tease .go').addEventListener('click', function () { el.tease.hidden = true; show(true); });
    // Escape closes the 3D view, then the chat, wherever the focus is while it is open (a form
    // drawn again after sending leaves the focus on the page).
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || el.panel.hidden) return;
      if (!el.viewer.hidden) { closeViewer(); return; }
      hide();
    });
    el.form.addEventListener('submit', function (e) { e.preventDefault(); ask(el.q.value); });
    el.q.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); ask(el.q.value); } });
    el.q.addEventListener('input', grow);
    el.log.addEventListener('click', onLog);
    el.log.addEventListener('submit', onForm);
    el.log.addEventListener('change', onBuyChange);
    // A message about a box goes once they type in it.
    el.log.addEventListener('input', function (e) { var f = e.target.form, x = f && f.querySelector('.err'); if (x) x.remove(); });
    el.viewer.addEventListener('click', onViewer);
    el.bar.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-back]')) backToBharti(); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) pollSoon(300); });
    if (cfg.wa) { el.waTop.hidden = false; el.waTop.setAttribute('aria-label', 'Continue on WhatsApp'); el.waTop.addEventListener('click', function () { el.waTop.href = waUrl(); mark('whatsapp'); }); }
    el.waTop.href = waUrl();
    if (MODE === 'site') watchBars();
  }

  // A bar fixed along the bottom of the page under Bharti's corner (a phone's "Register" bar):
  // the button sits above it, and drops back when it goes. The same as Eva Watson's.
  function barTop(x, y) {
    var list = document.elementsFromPoint ? document.elementsFromPoint(x, y) : [];
    for (var i = 0; i < list.length; i++) {
      var n = list[i], depth = 0;
      if (n === el.host || el.host.contains(n)) continue;
      while (n && n !== document.body && n !== document.documentElement && depth < 8) {
        var pos = getComputedStyle(n).position;
        if (pos === 'fixed' || pos === 'sticky') {
          var r = n.getBoundingClientRect(), h = window.innerHeight;
          // 40, not 4: the pages' own bar floats a little above the edge, and her button covered its
          // Get your pass / Nominate button on phones (24 Dec 2026).
          if (r.height > 0 && r.top > h * 0.5 && r.bottom >= h - 40) return r.top;
          break;
        }
        n = n.parentElement; depth++;
      }
    }
    return null;
  }
  function lift() {
    var h = window.innerHeight, w = window.innerWidth, edge = w <= 540 ? 14 : 20;
    var x = w - edge - 28, top = h;
    [h - 6, h - edge - 28].forEach(function (y) { var t = barTop(x, y); if (t !== null && t < top) top = t; });
    var px = Math.min(200, Math.max(0, Math.round(h - top)));
    if (px !== el.lift) { el.lift = px; el.host.style.setProperty('--lift', px + 'px'); }
    // The site's phone menu open: Bharti stands aside.
    var menu = document.querySelector('.nav-menu.active, .nav-menu.open, .ps-nav.open, body.menu-open');
    var away = !!menu;
    if (away !== el.away) { el.away = away; if (away) el.host.setAttribute('data-away', ''); else el.host.removeAttribute('data-away'); }
  }
  function watchBars() {
    var queued = false;
    var soon = function () { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; lift(); }); };
    window.addEventListener('resize', soon, { passive: true });
    window.addEventListener('scroll', soon, { passive: true });
    document.addEventListener('click', function () { setTimeout(soon, 60); setTimeout(soon, 450); }, true);
    document.addEventListener('transitionend', soon, true);
    setInterval(function () { if (!document.hidden) lift(); }, 1500);
    lift();
  }
  function grow() { el.q.style.height = 'auto'; el.q.style.height = Math.min(120, el.q.scrollHeight) + 'px'; }

  function show(focus) {
    el.panel.hidden = false; el.launch.hidden = true; el.tease.hidden = true;
    el.launch.setAttribute('aria-expanded', 'true');
    store.open = MODE === 'site' ? 1 : 0; store.teased = 1; save();
    if (!opened) { opened = true; draw(); }
    el.log.scrollTop = el.log.scrollHeight;
    if (store.unread) { store.unread = 0; save(); }
    liveUi();
    pollSoon(200);
    if (focus) setTimeout(function () { el.q.focus(); }, 30);
  }
  function hide() {
    closeViewer();
    el.panel.hidden = true; el.launch.hidden = MODE === 'app';
    el.launch.setAttribute('aria-expanded', 'false');
    store.open = 0; save();
    if (MODE === 'site') el.launch.focus();
  }

  // ---------- drawing the chat ----------
  function draw() {
    var pic = cfg && cfg.face ? safeHref(cfg.face) : '';
    // Her own picture: the wide one, the whole logo on the LED wall beside her. A picture the team set: round.
    var wide = cfg && cfg.welcome_pic && cfg.welcome_pic.src ? cfg.welcome_pic : null;
    var html = (wide ? '<div class="intro wide"><img src="' + esc(safeHref(wide.src)) + '"' + (wide.x2 ? ' srcset="' + esc(safeHref(wide.src)) + ' 1x, ' + esc(safeHref(wide.x2)) + ' 2x"' : '') + ' alt="Bharti in front of a screen showing the Bharat AI Innovation logo" width="320" height="200" decoding="async"><b>Bharti</b><span>AI assistant of Bharat AI Innovation</span></div>'
      : pic ? '<div class="intro"><img src="' + esc(pic) + '" alt="Bharti" width="84" height="84" decoding="async"><b>Bharti</b><span>AI assistant of Bharat AI Innovation</span></div>' : '')
      + '<div class="msg bh">' + words(cfg.welcome) + '</div>';
    var msgs = store.msgs, last = msgs.length - 1;
    if (!msgs.length) html += chips(cfg.chips || []);
    msgs.forEach(function (m, i) { html += one(m, i, i === last); });
    if (sending) html += '<div class="typing" aria-label="Bharti is writing"><i></i><i></i><i></i></div>';
    el.log.innerHTML = html;
    el.log.scrollTop = el.log.scrollHeight;
    el.waTop.href = waUrl();
    liveUi();
  }
  function chips(list) {
    if (!list || !list.length) return '';
    return '<div class="chips">' + list.map(function (b) { return '<button type="button" class="chip" data-ask="' + esc(b) + '">' + esc(b) + '</button>'; }).join('') + '</div>';
  }
  function actionBtn(a, i, mi) {
    if (!a || !a.label) return '';
    // Buy a pass here (16 Dec 2026): the chat's own form, when the server sent the passes; else the page.
    if (a.do === 'buy' && cfg && cfg.passes && cfg.passes.length) return '<button type="button" class="go' + (i ? ' alt' : '') + '" data-buy="' + esc(a.pass || '') + '">' + esc(a.label) + '</button>';
    if (a.href) {
      var h = safeHref(a.href);
      return h ? '<a class="go' + (i ? ' alt' : '') + '" href="' + esc(h) + '"' + (MODE === 'app' ? ' target="_blank" rel="noopener"' : '') + ' data-mark="link">' + esc(a.label) + '</a>' : '';
    }
    if (a.do === 'whatsapp') return waUrl() ? '<a class="go wa" target="_blank" rel="noopener" href="' + esc(waUrl()) + '" data-mark="whatsapp">' + I.wa + esc(a.label) + '</a>' : '';
    if (a.do === 'live') return cfg.live && !withTeam() ? '<button type="button" class="go' + (i ? ' alt' : '') + '" data-live="1">' + I.person + esc(a.label) + '</button>' : '';
    if (a.do === 'lead') return '<button type="button" class="go alt" data-lead="' + esc(a.interest || 'other') + '">' + esc(a.label) + '</button>';
    if (a.do === 'mypass') return '<button type="button" class="go' + (i ? ' alt' : '') + '" data-mypass="1">' + I.mail + esc(a.label) + '</button>';
    if (a.do === 'signin') return '<button type="button" class="go alt" data-signin="1">' + esc(a.label) + '</button>';
    if (a.do === 'app') return '<button type="button" class="go" data-tab="' + esc(a.tab || 'home') + '">' + esc(a.label) + '</button>';
    return '';
  }
  function boothRow(m, mi) {
    if (!m.booths || !m.booths.length) return '';
    return '<div class="booths" role="list" aria-label="Booth types for Delhi 2027">' + m.booths.map(function (b, i) {
      var img = safeHref(b.image);
      return '<div class="bc' + (m.booth === b.name ? ' on' : '') + '" role="listitem">'
        + '<button type="button" class="pic" data-view="' + mi + ':' + i + '" aria-label="See the ' + esc(b.name) + ' in 3D">'
        + (img ? '<img src="' + esc(img) + '" alt="A sample ' + esc(b.name) + ' in 3D, with the event branding on its walls" width="600" height="450" loading="lazy" decoding="async">' : '')
        + '<span class="tag">' + I.cube + ' See it in 3D</span></button>'
        + '<div class="in"><h3>' + esc(b.name) + '</h3>'
        + (b.size ? '<span class="sz">' + esc(b.size) + '</span>' : '')
        + (b.price ? '<span class="pr">' + esc(b.price) + '</span>' : '')
        + '<span class="tk">' + esc(b.talk) + '-minute Innovation Talk and showcase</span>'
        + '<div class="acts"><a class="go" href="' + esc(safeHref(b.apply) || '/delhi-exhibit') + '"' + (MODE === 'app' ? ' target="_blank" rel="noopener"' : '') + ' data-mark="apply">Apply</a>'
        + '<button type="button" class="go alt" data-view="' + mi + ':' + i + '">3D and plan</button></div></div></div>';
    }).join('') + '</div>';
  }
  function one(m, mi, newest) {
    if (m.who === 'me') return '<div class="msg mine">' + esc(m.text).replace(/\n/g, '<br>') + '</div>' + (m.held ? '<div class="sent">Sent to ' + esc(m.held) + '</div>' : '');
    if (m.who === 'team') return '<div class="msg tm"><span class="by">' + esc(m.by ? m.by + ', Bharat AI Innovation team' : 'Bharat AI Innovation team') + '</span>' + words(m.text) + '</div>';
    if (m.who === 'note') return '<div class="note">' + esc(m.text) + (m.wa && waUrl() ? ' <div class="acts" style="justify-content:center"><a class="go wa" target="_blank" rel="noopener" href="' + esc(waUrl()) + '">' + I.wa + 'Continue on WhatsApp</a></div>' : '') + '</div>';
    if (m.who === 'form') return newest || m.kind ? formCard(m, mi) : '';
    var out = '<div class="msg bh">' + words(m.text);
    if (m.found && m.found.length) out += m.found.map(function (f) { return '<div class="found">' + inline(f) + '</div>'; }).join('');
    var acts = (m.actions || []).map(function (a, i) { return actionBtn(a, i, mi); }).join('');
    if (acts) out += '<div class="acts">' + acts + '</div>';
    if (m.id && newest) {
      out += '<div class="rate"><span>Did this help?</span>'
        + '<button type="button" data-rate="1" aria-label="Yes, it helped" aria-pressed="' + (m.voted === 1) + '">' + I.up + '</button>'
        + '<button type="button" data-rate="-1" aria-label="No, it did not help" aria-pressed="' + (m.voted === -1) + '">' + I.down + '</button></div>';
      // The chat by email from bharti@, until they have left their details once.
      if (!store.mailed) out += '<button type="button" class="mailme" data-lead="mail">' + I.mail + 'Email me this chat</button>';
    }
    out += '</div>';
    if (m.me && m.me.text) {
      out += '<div class="card me"><p>' + esc(m.me.text) + '</p>' + ((m.me.actions || []).length ? '<div class="row">' + m.me.actions.map(function (a, i) { return actionBtn(a, i, mi); }).join('') + '</div>' : '') + '</div>';
    }
    if (m.pic) out += passPic(m.pic);
    out += boothRow(m, mi);
    return out;
  }

  // ---------- "Show my pass" (16 Dec 2026) ----------
  // The signed-in person's own Delhi pass, drawn here by /js/pass-render.js, the file the pass page,
  // the app and the badge desk use. The picture (and the token in its QR) stay in this page's memory,
  // never in the chat's saved copy: after a reload the answer keeps its Open my pass page button.
  var pics = {};
  function passPic(key) {
    var p = pics[key];
    if (!p) return '';
    if (p.fail) return '<div class="card pass"><p class="wait">Your pass could not be drawn here. Tap Open my pass page.</p></div>';
    if (!p.url) return '<div class="card pass" aria-live="polite"><p class="wait">Drawing your pass&hellip;</p></div>';
    return '<div class="card pass"><img src="' + esc(p.url) + '" alt="' + esc(p.alt) + '" width="400" height="640">'
      + '<div class="acts"><a class="go" href="' + esc(p.url) + '" download="' + esc(p.name) + '">Save my pass</a>'
      + (p.post ? '<a class="go alt" href="' + esc(p.post) + '"' + (MODE === 'app' ? ' target="_blank" rel="noopener"' : '') + '>Make my post picture</a>' : '') + '</div></div>';
  }
  var loaded = {};
  function loadJs(src) {
    if (loaded[src]) return loaded[src];
    loaded[src] = new Promise(function (ok, no) {
      var s = document.createElement('script'); s.src = src; s.async = true;
      s.onload = function () { ok(true); }; s.onerror = function () { delete loaded[src]; no(new Error('load')); };
      document.head.appendChild(s);
    });
    return loaded[src];
  }
  async function drawPass(key, mp) {
    pics[key] = { alt: 'Your ' + ((mp.pass && mp.pass.badge_type) || 'pass') + ' for ' + ((mp.pass && mp.pass.name) || 'you') + ', with the QR code the entry desk scans', post: safeHref(mp.path + '#post') };
    draw();
    try {
      if (!window.qrcode) await loadJs('/js/vendor/qrcode-generator.js?v=20261029');
      if (!window.BhaiPass) await loadJs('/js/pass-render.js?v=20261202d');
      var res = await window.BhaiPass.render(mp.pass, { token: mp.token });
      if (!res || res.qrFailed || !res.dataUrl) throw new Error('draw');
      pics[key].url = res.dataUrl; pics[key].name = res.filename || 'BharatAI-Delhi-2027-pass.png';
    } catch (e) { pics[key].fail = 1; }
    draw();
  }

  var INTERESTS = [['booth', 'A booth'], ['sponsor', 'Sponsorship'], ['pass', 'Passes for a group'], ['speak', 'Speaking'], ['buyer', 'Buying AI (Hosted Buyer)'],
    ['gov', 'Government'], ['media', 'Media'], ['help', 'Help with my pass or payment'], ['other', 'Something else']];
  function formCard(m, mi) {
    var f = m.f || {};
    if (m.kind === 'signin') {
      if (m.done) return '<div class="note">' + esc(m.done) + '</div>';
      return '<div class="card"><p>We will email you a link that signs you in to the app. Use the email you registered with.</p>'
        + '<form class="f" data-form="signin" data-mi="' + mi + '" novalidate><label>Your email<input name="email" type="email" autocomplete="email" inputmode="email" required value="' + esc(f.email || '') + '"></label>'
        + (f.err ? '<p class="err" role="alert">' + esc(f.err) + '</p>' : '')
        + '<button type="submit"' + (f.busy ? ' disabled' : '') + '>' + (f.busy ? 'Sending...' : 'Email me the link') + '</button></form></div>';
    }
    if (m.kind === 'buy') return buyCard(m, mi);
    if (m.kind === 'mypass') {
      if (m.done) return '<div class="note">' + esc(m.done) + '</div>';
      return '<div class="card"><p>Type the email your Delhi 2027 pass was registered with. If a pass is registered to it, it goes there in a minute, from register@bharataiinnovation.com, with your post picture on the same page.</p>'
        + '<form class="f" data-form="mypass" data-mi="' + mi + '" novalidate><label>Your email<input name="email" type="email" autocomplete="email" inputmode="email" required value="' + esc(f.email || '') + '"></label>'
        + '<label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>'
        + (f.err ? '<p class="err" role="alert">' + esc(f.err) + '</p>' : '')
        + '<button type="submit"' + (f.busy ? ' disabled' : '') + '>' + (f.busy ? 'Sending...' : 'Email me my pass') + '</button></form></div>';
    }
    if (m.done) return '<div class="note">' + esc(m.done) + '</div>';
    return '<div class="card"><p>Leave your name, email and mobile. Bharti will email you this chat with every answer and link, and the Bharat AI Innovation team will call or WhatsApp you.</p>'
      + '<form class="f" data-form="lead" data-mi="' + mi + '" novalidate>'
      + '<label>What is it about?<select name="interest">' + INTERESTS.map(function (x) { return '<option value="' + x[0] + '"' + ((f.interest || m.interest) === x[0] ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select></label>'
      + '<label>Your name<input name="name" autocomplete="name" required value="' + esc(f.name || '') + '"></label>'
      + '<label>Email<input name="email" type="email" autocomplete="email" inputmode="email" required value="' + esc(f.email || '') + '"></label>'
      + '<label>Mobile (WhatsApp)<input name="phone" type="tel" autocomplete="tel" inputmode="tel" required value="' + esc(f.phone || '') + '"></label>'
      + '<label>Company<input name="company" autocomplete="organization" value="' + esc(f.company || '') + '"></label>'
      + '<label>Anything we should know?<textarea name="note" maxlength="1500">' + esc(f.note || '') + '</textarea></label>'
      + '<label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>'
      + '<p class="fine">Only the Bharat AI Innovation team sees these, to call or email you. Our chat goes with them, so you need not repeat yourself. The email comes from bharti@bharataiinnovation.com.</p>'
      + (f.err ? '<p class="err" role="alert">' + esc(f.err) + '</p>' : '')
      + '<button type="submit"' + (f.busy ? ' disabled' : '') + '>' + (f.busy ? 'Sending...' : 'Email me and tell the team') + '</button></form></div>';
  }

  // ---------- Buy a pass, in the chat (16 Dec 2026) ----------
  // The organiser: "make sure users can buy passes from the Bharti chat on mobile or desktop, with
  // the CCAvenue payment gateway". The same checkout as /delhi-register: POST /api/delhi/pay with the
  // same boxes, then its secure payment page. Prices come from the server (cfg.passes), never typed here.
  function rupees(n) { return Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: Number(n) % 1 ? 2 : 0 }); }
  function passOf(key) { var l = (cfg && cfg.passes) || []; for (var i = 0; i < l.length; i++) if (l[i].key === key) return l[i]; return l[0] || null; }
  function buyCard(m, mi) {
    var f = m.f || {};
    if (m.done) return '<div class="note">' + esc(m.done) + '</div>';
    var p = passOf(f.pass), academic = p && p.key === 'academic';
    var inds = (cfg && cfg.industries) || [];
    return '<div class="card"><p>Buy your Delhi 2027 pass here. You pay on CCAvenue, our secure payment page, and your pass comes by email from register@bharataiinnovation.com straight after.</p>'
      + '<form class="f" data-form="buy" data-mi="' + mi + '" novalidate>'
      + '<label>Pass<select name="pass">' + ((cfg && cfg.passes) || []).map(function (x) { return '<option value="' + esc(x.key) + '"' + (p && p.key === x.key ? ' selected' : '') + '>' + esc(x.type + ': ₹' + rupees(x.price) + ' + GST') + '</option>'; }).join('') + '</select></label>'
      + (p ? '<p class="fine" style="text-align:left">' + esc(p.includes) + '. ₹' + esc(rupees(p.total)) + ' with 18% GST.</p>' : '')
      + '<label>Your name<input name="name" autocomplete="name" required value="' + esc(f.name || '') + '"></label>'
      + '<label>Email<input name="email" type="email" autocomplete="email" inputmode="email" required value="' + esc(f.email || '') + '"></label>'
      + '<label>Mobile (WhatsApp)<input name="phone" type="tel" autocomplete="tel" inputmode="tel" required value="' + esc(f.phone || '') + '"></label>'
      + '<label>' + (academic ? 'College or university' : 'Organisation') + '<input name="company" autocomplete="organization" required value="' + esc(f.company || '') + '"></label>'
      + (academic ? '' : '<label>Designation<input name="job" autocomplete="organization-title" required value="' + esc(f.job || '') + '"></label>')
      + '<label>City<input name="city" autocomplete="address-level2" required value="' + esc(f.city || '') + '"></label>'
      + '<label>Industry<select name="industry"><option value="">Choose your industry</option>' + inds.map(function (x) { return '<option' + (f.industry === x ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select></label>'
      + '<p class="fine">Have a code from us? Use it on <a href="/delhi-register#' + esc(p ? p.key : 'delegate') + '">the pass page</a>.</p>'
      + (f.err ? '<p class="err" role="alert">' + esc(f.err) + '</p>' : '')
      + '<button type="submit"' + (f.busy ? ' disabled' : '') + '>' + (f.busy ? 'Opening secure payment...' : 'Pay ₹' + esc(p ? rupees(p.total) : '') + ' securely') + '</button></form></div>';
  }
  function buyFields(f) {
    var v = function (k) { var x = f.elements.namedItem(k); return x && x.value ? String(x.value).trim() : ''; };
    return { pass: v('pass'), name: v('name'), email: v('email'), phone: v('phone'), company: v('company'), job: v('job'), city: v('city'), industry: v('industry') };
  }
  // A new pass changes the price, the button and (Academic) the boxes: redraw, keeping what is typed.
  function onBuyChange(e) {
    var f = e.target && e.target.form;
    if (!f || f.getAttribute('data-form') !== 'buy' || e.target.name !== 'pass') return;
    var m = store.msgs[Number(f.getAttribute('data-mi'))];
    if (!m) return;
    m.f = buyFields(f); save(); draw();
  }
  async function sendBuy(m, f) {
    m.f = buyFields(f);
    var p = passOf(m.f.pass), academic = p && p.key === 'academic', d = m.f.phone.replace(/\D/g, '');
    var miss = !m.f.name ? 'Please write your name.' : !EMAIL_OK.test(m.f.email) ? emailProblem(m.f.email) : !d ? 'Please write your mobile number.'
      : (d.length < 10 || d.length > 13) ? 'Please check the mobile number: 10 digits, or with the country code.' : !m.f.company ? (academic ? 'Please add your college name.' : 'Please add your organisation.')
      : (!academic && !m.f.job) ? 'Please add your designation.' : !m.f.city ? 'Please add your city.' : !m.f.industry ? 'Please choose your industry.' : '';
    if (miss) { m.f.err = miss; save(); draw(); return; }
    store.lastLead = { name: m.f.name, email: m.f.email, phone: m.f.phone, company: m.f.company, job: m.f.job, city: m.f.city, industry: m.f.industry };
    m.f.busy = true; m.f.err = ''; save(); draw();
    var r = null;
    try { r = await post('/api/delhi/pay', { pass_type: p.type, name: m.f.name, email: m.f.email, mobile: m.f.phone, company: m.f.company, job_title: academic ? '' : m.f.job,
      city: m.f.city, industry: m.f.industry, registration_source: MODE === 'app' ? 'delhi-bharti-app' : 'delhi-bharti', billing: { legal_name: '', gstin: '', address: '' }, code: '' }); } catch (err) { r = null; }
    if (r && r.ok && r.data && r.data.pay_url && /^\/pay\//.test(r.data.pay_url)) {
      m.done = 'Opening the secure payment page for your ' + p.type + '. Your pass comes by email from register@bharataiinnovation.com as soon as you have paid.';
      save(); draw();
      location.href = r.data.pay_url;
      return;
    }
    m.f.busy = false;
    var dd = (r && r.data) || {};
    m.f.err = dd.code === 'email_typo' && dd.suggestion ? dd.error + ' Did you mean ' + dd.suggestion + '?' : (dd.error || 'We could not open the payment. Nothing was charged. Please try again.');
    save(); draw();
  }

  // ---------- the 3D view of a booth ----------
  var viewing = null;
  function openViewer(mi, bi, tab) {
    var m = store.msgs[mi], b = m && m.booths ? m.booths[bi] : null;
    if (!b) return;
    viewing = { mi: mi, bi: bi, tab: tab || '3d' };
    var big = safeHref(b.image_big) || safeHref(b.image), plan = safeHref(b.plan);
    var pic = viewing.tab === 'plan' && plan
      ? '<figure><img src="' + esc(plan) + '" alt="The plan of a ' + esc(b.name) + ', with every booth size" decoding="async"><figcaption>The plan, with every booth size side by side.</figcaption></figure>'
      : '<figure><img src="' + esc(big) + '" alt="A sample ' + esc(b.name) + ' in 3D, with the event branding on its walls" decoding="async"><figcaption>A sample ' + esc(b.name) + ' with the event branding. Your own logo and artwork go on its walls.</figcaption></figure>';
    el.viewer.innerHTML = '<div class="vh"><h3>' + esc(b.name) + '</h3><button type="button" class="icon" data-vclose="1" aria-label="Back to the chat">' + I.close + '</button></div>'
      + '<div class="vb"><div class="tabs" role="group" aria-label="View"><button type="button" data-vtab="3d" aria-pressed="' + (viewing.tab !== 'plan') + '">3D</button>'
      + (plan ? '<button type="button" data-vtab="plan" aria-pressed="' + (viewing.tab === 'plan') + '">Plan</button>' : '') + '</div>' + pic
      + '<dl>' + (b.size ? '<dt>Size</dt><dd>' + esc(b.size) + '</dd>' : '') + (b.price ? '<dt>Price</dt><dd>' + esc(b.price) + '</dd>' : '')
      + '<dt>Includes</dt><dd>' + esc(b.includes) + '</dd><dt>Build</dt><dd>' + esc(b.build) + '</dd></dl>'
      + '<div class="acts"><a class="go" href="' + esc(safeHref(b.apply) || '/delhi-exhibit') + '"' + (MODE === 'app' ? ' target="_blank" rel="noopener"' : '') + ' data-mark="apply">Apply for the ' + esc(b.name) + '</a>'
      + '<a class="go alt" href="/delhi-floor"' + (MODE === 'app' ? ' target="_blank" rel="noopener"' : '') + ' data-mark="floor">Walk the whole floor in 3D</a>'
      + '<button type="button" class="go alt" data-lead="booth" data-vclose="1">Talk to our team</button></div></div>';
    el.viewer.hidden = false;
    var x = el.viewer.querySelector('[data-vclose]'); if (x) x.focus();
  }
  function closeViewer() { if (el.viewer && !el.viewer.hidden) { el.viewer.hidden = true; el.viewer.innerHTML = ''; viewing = null; } }
  function onViewer(e) {
    var t = e.target.closest ? e.target.closest('[data-vtab],[data-vclose],[data-lead]') : null;
    if (!t) return;
    if (t.hasAttribute('data-vtab') && viewing) { openViewer(viewing.mi, viewing.bi, t.getAttribute('data-vtab')); return; }
    var lead = t.getAttribute('data-lead');
    closeViewer();
    if (lead) openForm('lead', lead);
  }

  // ---------- taps in the chat ----------
  function onLog(e) {
    var t = e.target.closest ? e.target.closest('[data-ask],[data-lead],[data-buy],[data-mypass],[data-signin],[data-rate],[data-view],[data-tab],[data-mark],[data-live]') : null;
    if (!t) return;
    if (t.hasAttribute('data-mypass')) { openForm('mypass'); return; }
    if (t.hasAttribute('data-ask')) { ask(t.getAttribute('data-ask')); return; }
    if (t.hasAttribute('data-live')) { askPerson(); return; }
    if (t.hasAttribute('data-lead')) { var li = t.getAttribute('data-lead'); openForm('lead', li === 'mail' ? chatInterest() : li); return; }
    if (t.hasAttribute('data-buy')) { openForm('buy', t.getAttribute('data-buy') || 'delegate'); return; }
    if (t.hasAttribute('data-signin')) { openForm('signin'); return; }
    if (t.hasAttribute('data-view')) { var p = t.getAttribute('data-view').split(':'); openViewer(Number(p[0]), Number(p[1])); return; }
    if (t.hasAttribute('data-tab')) { hide(); try { if (typeof window.switchTab === 'function') window.switchTab(t.getAttribute('data-tab')); } catch (err) { /* the app redraws itself */ } return; }
    if (t.hasAttribute('data-rate')) { rate(Number(t.getAttribute('data-rate'))); return; }
    if (t.hasAttribute('data-mark')) mark(t.getAttribute('data-mark'));
  }
  function mark() { /* links are plain links; nothing is counted on a tap */ }
  // The same check as the server: a comma or a space (name@aegis.edu,in) is caught here.
  var EMAIL_OK = /^[A-Za-z0-9._%+'-]+@(?:[A-Za-z0-9-]+\.)+[A-Za-z]{2,}$/;
  function emailProblem(e) { return /,/.test(e) ? 'Please check your email: it has a comma where a dot should be. It should look like name@example.com.' : 'Please check your email. It should look like name@example.com.'; }
  // What "Email me this chat" files it under: a booth chat is a booth enquiry.
  function chatInterest() {
    for (var i = store.msgs.length - 1; i >= 0; i--) {
      var m = store.msgs[i];
      if (m.who === 'bh' && ((m.booths && m.booths.length) || /pay-by date|delhi-exhibit/.test(m.text || ''))) return 'booth';
    }
    return 'other';
  }
  function openForm(kind, interest) {
    // One form at a time, at the end of the chat.
    store.msgs = store.msgs.filter(function (m) { return !(m.who === 'form' && !m.done); });
    // The details they gave before, to check or correct (a typo in the email, 15 Dec 2026).
    var was = (kind === 'lead' || kind === 'buy' || kind === 'mypass') && store.lastLead ? store.lastLead : {};
    store.msgs.push({ who: 'form', kind: kind, interest: interest || 'other', f: { name: was.name || '', email: was.email || '', phone: was.phone || '', company: was.company || '', job: was.job || '', city: was.city || '', industry: was.industry || '', pass: kind === 'buy' ? (interest || 'delegate') : '' } });
    save(); draw();
    var first = el.log.querySelector('form.f:last-of-type input:not([tabindex="-1"]), form.f select');
    if (first) first.focus();
  }
  function rate(v) {
    var m = null;
    for (var i = store.msgs.length - 1; i >= 0; i--) if (store.msgs[i].who === 'bh') { m = store.msgs[i]; break; }
    if (!m || !m.id) return;
    m.voted = m.voted === v ? 0 : v; save(); draw();
    if (m.voted) post('/api/bharti/feedback', { id: m.id, chat: store.chat, helpful: v === 1 }).catch(function () {});
  }

  async function post(path, body) {
    var res = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), credentials: 'same-origin' });
    var data = {};
    try { data = await res.json(); } catch (e) { data = {}; }
    return { ok: res.ok, status: res.status, data: data };
  }
  function history() {
    var out = [], q = null;
    store.msgs.forEach(function (m) { if (m.who === 'me') q = m.text; else if (m.who === 'bh' && q) { out.push({ q: q, a: m.text }); q = null; } });
    return out.slice(-3);
  }

  async function ask(text) {
    text = String(text || '').trim();
    if (!text || sending) return;
    if (text.length > 500) text = text.slice(0, 500);
    el.q.value = ''; grow();
    closeViewer();
    var hist = history();
    store.msgs = store.msgs.filter(function (m) { return !(m.who === 'form' && !m.done); });
    store.msgs.push({ who: 'me', text: text });
    sending = true; el.send.disabled = true; save(); draw();
    var facts = [];
    if (MODE === 'app' && typeof appOpts.facts === 'function') { try { facts = (await appOpts.facts(text)) || []; } catch (e) { facts = []; } }
    var r = null;
    store.askedAt = Date.now();
    try { r = await post('/api/bharti/chat', { chat: store.chat, key: store.key || '', q: text, history: hist, page: (location.pathname + location.hash).slice(0, 160), surface: MODE, facts: facts }); } catch (e) { r = null; }
    sending = false; el.send.disabled = false;
    if (r && r.ok) {
      var d = r.data;
      adopt(d);
      if (d.held) {
        // A person from the team is answering: the message went to them.
        for (var k = store.msgs.length - 1; k >= 0; k--) if (store.msgs[k].who === 'me') { store.msgs[k].held = d.agent || 'our team'; break; }
        setLive('team', d.agent);
      } else {
        if (d.live === 'waiting' || d.live === 'team') setLive(d.live, d.agent);
        var pk = d.mypass && d.mypass.pass && d.mypass.token ? 'p' + Date.now() : '';
        store.msgs.push({ who: 'bh', id: d.id || 0, text: d.answer || '', actions: d.actions || [], found: d.found || [], me: d.me || null, booths: d.booths || [], booth: d.booth || '', pic: pk });
        if (pk) drawPass(pk, d.mypass);
      }
    } else {
      var why = r && r.data && r.data.error ? r.data.error : 'Sorry, I could not reach Bharti just now. Please try again, or carry on with us on WhatsApp.';
      store.msgs.push({ who: 'note', text: why, wa: true });
    }
    save(); draw();
    pollSoon(1500);
    if (!el.panel.hidden) el.q.focus();
  }

  // ---------- a person from the team, in the chat ----------
  function adopt(d) {
    if (!d) return;
    if (d.chat && /^BH-[A-HJ-NP-Z2-9]{6}$/.test(d.chat)) store.chat = d.chat;
    if (d.key && /^[\w-]{20}$/.test(d.key)) store.key = d.key;
  }
  function withTeam() { return !!(store.live && (store.live.state === 'team' || store.live.state === 'waiting')); }
  function setLive(state, agent) {
    store.live = store.live || { after: 0 };
    store.live.state = state;
    if (agent !== undefined) store.live.agent = agent || '';
    store.live.at = Date.now();
    save(); liveUi();
  }
  function liveUi() {
    if (!el.bar) return;
    var lv = store.live || {}, name = lv.agent || '';
    var team = lv.state === 'team', wait = lv.state === 'waiting';
    el.bar.hidden = !(team || wait);
    el.bar.className = 'livebar' + (wait ? ' wait' : '');
    if (team || wait) el.bar.innerHTML = '<span><i aria-hidden="true"></i>' + (team ? esc(name ? name + ' from our team is in this chat.' : 'Our team is in this chat.') : 'Waiting for someone from our team...') + '</span><button type="button" data-back="1">Ask Bharti instead</button>';
    el.sub.textContent = team ? (name ? name + ', Bharat AI Innovation team' : 'Bharat AI Innovation team') : 'AI assistant \u00b7 Bharat AI Innovation';
    el.fine.textContent = team ? 'You are writing to a person from our team. Never share card details here.' : 'Bharti is an AI and can be wrong. Never share card details here.';
    el.count.hidden = !store.unread;
    el.count.textContent = store.unread ? String(Math.min(9, store.unread)) : '';
    el.launch.setAttribute('aria-label', store.unread ? 'Ask Bharti, ' + store.unread + ' new message' + (store.unread === 1 ? '' : 's') + ' from our team' : 'Ask Bharti');
  }
  async function askPerson() {
    if (sending || withTeam()) return;
    closeViewer();
    sending = true; draw();
    var r = null;
    try { r = await post('/api/bharti/live', { chat: store.chat, key: store.key || '', page: (location.pathname + location.hash).slice(0, 160), surface: MODE }); } catch (e) { r = null; }
    sending = false;
    if (r && r.ok) {
      adopt(r.data);
      var d = r.data;
      setLive(d.state || 'waiting', d.agent);
      if (d.state === 'team') store.msgs.push({ who: 'note', text: (d.agent || 'Someone from our team') + ' is already in this chat. Write your message below.' });
      else if (d.online) store.msgs.push({ who: 'note', text: 'I have asked the team. Someone will reply here in a few minutes. Ask me anything in the meantime.' });
      else store.msgs.push({ who: 'bh', text: 'Nobody from the team is at the desk right now. Your request is waiting for them, and they will reply here when they are back. You can also leave your details, or carry on with us on WhatsApp.',
        actions: [{ label: 'Talk to our team', do: 'lead', interest: 'other' }, { label: 'Continue on WhatsApp', do: 'whatsapp' }] });
    } else {
      store.msgs.push({ who: 'note', text: r && r.data && r.data.error ? r.data.error : 'That did not go through. Please try again, or tap Talk to our team.', wa: true });
    }
    save(); draw();
    pollSoon(3000);
  }
  async function backToBharti() {
    var was = store.live && store.live.state;
    setLive('bot', '');
    store.msgs.push({ who: 'note', text: 'Bharti is answering again. Tap Chat with a person whenever you want the team.' });
    save(); draw();
    if (was) post('/api/bharti/live/end', { chat: store.chat, key: store.key || '', surface: MODE }).catch(function () {});
    if (!el.panel.hidden) el.q.focus();
  }
  // The team's replies: every few seconds while they are in the chat and it is open, less
  // often otherwise. A chat with a question in the last 20 minutes is checked too, so someone
  // from the team can join it.
  function liveActive() {
    if (!store.key) return false;
    if (withTeam()) return true;
    if (store.live && store.live.at && Date.now() - store.live.at < HALF_DAY) return true;
    return !!(store.askedAt && Date.now() - store.askedAt < JOIN_WINDOW);
  }
  function pollSoon(ms) {
    clearTimeout(pollTimer);
    if (!liveActive()) return;
    pollTimer = setTimeout(poll, ms);
  }
  function nextPoll() {
    var open = el.panel && !el.panel.hidden && !document.hidden;
    if (withTeam()) return open ? 4000 : 20000;
    return open ? 15000 : 60000;
  }
  async function poll() {
    if (polling || !liveActive()) return;
    polling = true;
    var j = null;
    try {
      var after = store.live && store.live.after ? store.live.after : 0;
      var res = await fetch('/api/bharti/live?chat=' + encodeURIComponent(store.chat) + '&key=' + encodeURIComponent(store.key) + '&after=' + after, { credentials: 'same-origin', cache: 'no-store' });
      j = res.ok ? await res.json() : null;
      if (res.status === 403) store.key = '';
    } catch (e) { j = null; }
    polling = false;
    if (j) {
      var fresh = 0, lv = store.live || (store.live = { after: 0 });
      (j.messages || []).forEach(function (m) {
        if (!m || !m.id || m.id <= (lv.after || 0)) return;
        lv.after = m.id;
        if (m.kind === 'team') { store.msgs.push({ who: 'team', id: m.id, text: m.text, by: m.by || '' }); fresh++; }
        else if (!m.mine) store.msgs.push({ who: 'note', text: m.text });
      });
      var was = lv.state;
      lv.state = j.state || 'bot';
      if (j.agent) lv.agent = j.agent;
      if (fresh || lv.state !== was) lv.at = Date.now();
      if (fresh && (el.panel.hidden || document.hidden)) store.unread = (store.unread || 0) + fresh;
      save();
      if (fresh || lv.state !== was) { if (opened) draw(); else liveUi(); }
      if (fresh && el.panel.hidden && el.tease) el.tease.hidden = true;
    }
    pollSoon(nextPoll());
  }

  async function onForm(e) {
    var f = e.target;
    if (!f.matches || !f.matches('form.f')) return;
    e.preventDefault();
    var m = store.msgs[Number(f.getAttribute('data-mi'))];
    if (!m || m.who !== 'form') return;
    var val = function (k) { var x = f.elements.namedItem(k); return x && x.value ? String(x.value).trim() : ''; };
    if (m.kind === 'buy') { await sendBuy(m, f); return; }
    if (m.kind === 'mypass') {
      m.f = { email: val('email') };
      if (!EMAIL_OK.test(m.f.email)) { m.f.err = emailProblem(m.f.email); save(); draw(); return; }
      m.f.busy = true; draw();
      var rp = null;
      try { rp = await post('/api/bharti/my-pass', { email: m.f.email, chat: store.chat, key: store.key || '', page: (location.pathname + location.hash).slice(0, 160), surface: MODE, website: val('website') }); } catch (err) { rp = null; }
      if (rp && rp.ok) { adopt(rp.data); m.done = rp.data.said || 'If a Delhi 2027 pass is registered to that email, it is on its way there now.'; store.lastLead = Object.assign({}, store.lastLead || {}, { email: m.f.email }); m.f = {}; }
      else { m.f.busy = false; m.f.err = rp && rp.data && rp.data.error ? rp.data.error : 'That did not go through. Please try again.'; }
      save(); draw();
      return;
    }
    if (m.kind === 'signin') {
      m.f = { email: val('email') };
      if (!EMAIL_OK.test(m.f.email)) { m.f.err = emailProblem(m.f.email); save(); draw(); return; }
      m.f.busy = true; draw();
      var rs = null;
      try { rs = await post('/api/events/' + (Number(cfg.signin_event) || 1) + '/attendees/send-magic-link', { email: m.f.email }); } catch (err) { rs = null; }
      if (rs && rs.ok) m.done = 'If that email is registered with us, the sign-in link is on its way. It works for 7 days. Look in Spam or Promotions if you do not see it in a few minutes.';
      else { m.f.busy = false; m.f.err = rs && rs.data && rs.data.error ? rs.data.error : 'That did not go through. Please try again.'; }
      save(); draw();
      return;
    }
    m.f = { interest: val('interest'), name: val('name'), email: val('email'), phone: val('phone'), company: val('company'), note: val('note') };
    if (m.f.name.length < 2) { m.f.err = 'Please write your name.'; save(); draw(); return; }
    if (!EMAIL_OK.test(m.f.email)) { m.f.err = emailProblem(m.f.email); save(); draw(); return; }
    var pd = m.f.phone.replace(/\D/g, '');
    if (!pd) { m.f.err = 'Please write your mobile number, so the team can call or WhatsApp you.'; save(); draw(); return; }
    if (pd.length < 10 || pd.length > 13) { m.f.err = 'Please check the mobile number: 10 digits, or with the country code.'; save(); draw(); return; }
    store.lastLead = { name: m.f.name, email: m.f.email, phone: m.f.phone, company: m.f.company };
    m.f.busy = true; draw();
    var r = null;
    try { r = await post('/api/bharti/lead', { chat: store.chat, key: store.key || '', page: (location.pathname + location.hash).slice(0, 160), surface: MODE, history: history(), website: val('website'),
      interest: m.f.interest, name: m.f.name, email: m.f.email, phone: m.f.phone, company: m.f.company, note: m.f.note }); } catch (err) { r = null; }
    if (r && r.ok) {
      adopt(r.data);
      var first = m.f.name.split(/\s+/)[0];
      m.done = 'Thank you, ' + first + '. ' + (r.data.emailed ? 'Bharti has emailed this chat to ' + m.f.email + ' from bharti@bharataiinnovation.com. If it is not there in a few minutes, look in Spam or Promotions. ' : 'The email with this chat did not go just now; tap Email me this chat to try again. ')
        + 'The Bharat AI Innovation team has your details' + (r.data.ref ? ' (reference ' + r.data.ref + ')' : '') + ' and will call or WhatsApp you soon.';
      m.f = {};
      store.called = 1;
      if (r.data.emailed) store.mailed = 1;
    } else {
      m.f.busy = false;
      m.f.err = r && r.data && r.data.error ? r.data.error : 'That did not go through. Please try again.';
    }
    save(); draw();
  }

  function tease() {
    if (MODE !== 'site' || store.teased || store.msgs.length || !el.panel.hidden) return;
    setTimeout(function () {
      if (store.teased || !el.panel.hidden) return;
      el.tease.hidden = false; store.teased = 1; save();
      setTimeout(function () { el.tease.hidden = true; }, 12000);
    }, 15000);
  }

  var ready = null;
  function start() {
    if (ready) return ready;
    ready = fetch('/api/bharti/config' + (MODE === 'app' ? '?surface=app' : ''), { credentials: 'same-origin' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        cfg = j;
        if (!cfg || !cfg.on) return false;
        build();
        if (MODE === 'site') { if (store.open) show(false); else tease(); }
        liveUi();
        pollSoon(1200);
        return true;
      })
      .catch(function () { return false; });
    return ready;
  }

  window.Bharti = {
    // In the app: Bharti.open({ facts: function (q) { return Promise of [{ id, text }] } }).
    open: function (opts) { appOpts = opts || appOpts; return start().then(function (ok) { if (ok) show(true); return ok; }); },
    ask: function (t) { return start().then(function (ok) { if (ok) { show(false); ask(t); } return ok; }); },
    ready: function () { return start(); },
    _t: { words: words, safeHref: safeHref, newChat: newChat, store: function () { return store; } }
  };
  if (MODE === 'site') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
  }
})();
