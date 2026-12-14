/* Start here, Ask anything and Plan my day (8 Dec 2026): the app's side of
 * src/routes/app-plus.ts.
 *
 * The organiser compared the app with GITEX's ("check if we have all these features as gitex
 * app has") and said "build app features". GITEX opens on six cards: AI Assistant, AI Plan,
 * Exhibitors, Sessions, Connect, Products. This file draws the same six on Home ("Start
 * here"), and adds the two we did not have:
 *
 *  - Ask anything: a question in the person's own words. The app picks the facts that match
 *    it from what the person can already see (the programme without drafts, the exhibitor
 *    list while it is switched on, the speakers, where and when), sends only those lines and
 *    the question to /api/app/ask, and shows the answer with a card for each fact it used. A
 *    question about people goes on to "Find people for me" (public/js/net-plus.js).
 *  - Plan my day: worked out on the phone, with no AI and nothing sent anywhere. From the day,
 *    what they want out of it and their topics, it picks talks that do not overlap, fills the
 *    gaps with stands to visit and people to meet, and puts the talks in My Agenda.
 *
 * Loaded after /app.js and /js/net-plus.js (defer). It reads the app's top-level names
 * (currentUser, EVENT_ID, IS_DELHI, DELHI_TABS, switchTab, showToast, isInAgenda,
 * _agendaSet, _agendaSave, updateAgendaCount, downloadAgendaIcs, loadExhibitors) and does
 * nothing that breaks when one is missing. Styles are its own (class prefix "apx-"), so the
 * build's Tailwind list does not need it. Bump APP_PLUS_VERSION in src/index.tsx with it.
 */
(function () {
  'use strict';
  var EV = 1; try { EV = Number(EVENT_ID) || 1; } catch (e) { EV = 1; }
  var $ = function (id) { return document.getElementById(id); };
  function h(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
  function user() { try { return currentUser; } catch (e) { return null; } }
  function toast(m, t) { try { showToast(m, t || 'info'); } catch (e) { /* no toast */ } }
  function fn(name) { try { var f = window[name]; return typeof f === 'function' ? f : null; } catch (e) { return null; } }
  function call(name) { var f = fn(name); if (!f) return undefined; try { return f.apply(null, Array.prototype.slice.call(arguments, 1)); } catch (e) { return undefined; } }

  // What each app is, for the answers' "where and when" line. The events' own rows are read
  // first; these only fill a gap.
  var KNOWN = {
    1: { name: 'Bharat AI Innovation 2026, Mumbai', when: '20 and 21 November 2026', where: 'World Trade Center, Mumbai' },
    2: { name: 'Bharat AI Innovation Delhi 2027', when: '28 and 29 July 2027', where: 'Bharat Mandapam, New Delhi' }
  };
  var DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  // ---------- which tabs this app has ----------
  function tabOn(t) {
    try { if (IS_DELHI) return DELHI_TABS.indexOf(t) >= 0; } catch (e) { /* not the Delhi app */ }
    try { if (IS_SUMMIT) return SUMMIT_TABS.indexOf(t) >= 0; } catch (e) { /* not the summit's */ }
    return true;
  }
  function go(tab) { call('switchTab', tab); try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); } }

  // ---------- styles ----------
  function style() {
    if ($('apx-css')) return;
    var s = document.createElement('style');
    s.id = 'apx-css';
    s.textContent = [
      '.apx-card{background:#fff;border:1px solid #E3E6F0;border-radius:16px;padding:16px;color:#1E2140}',
      '.apx-h{font-weight:700;font-size:17px;margin:0}',
      '.apx-sub{color:#5A6080;font-size:14px;line-height:1.5;margin:4px 0 0}',
      '.apx-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:12px}',
      '@media(min-width:768px){.apx-tiles{grid-template-columns:repeat(3,minmax(0,1fr))}}',
      '.apx-tile{display:flex;flex-direction:column;align-items:flex-start;gap:6px;text-align:left;min-height:96px;padding:14px;border:1px solid #E3E6F0;border-radius:14px;background:#fff;color:#1E2140;cursor:pointer;font:inherit;position:relative}',
      '.apx-tile:hover{border-color:#C84F00}.apx-tile:focus-visible,.apx-btn:focus-visible,.apx-chip:focus-visible,.apx-x:focus-visible{outline:3px solid #C84F00;outline-offset:2px}',
      '.apx-tile i.apx-ic{width:36px;height:36px;border-radius:10px;display:flex;align-items:center;justify-content:center;background:#FFF1E8;color:#C84F00;font-size:16px}',
      '.apx-tile b{font-size:15px}.apx-tile span{font-size:12.5px;color:#5A6080;line-height:1.35}',
      '.apx-ai{position:absolute;top:10px;right:10px;font-size:10px;font-weight:700;letter-spacing:.4px;color:#C84F00;background:#FFF1E8;border-radius:999px;padding:2px 7px}',
      '.apx-veil{position:fixed;inset:0;z-index:90;background:rgba(14,18,40,.55);display:flex;align-items:flex-end;justify-content:center}',
      '@media(min-width:768px){.apx-veil{align-items:center}}',
      '.apx-sheet{background:#F7F8FC;color:#1E2140;width:100%;max-width:680px;max-height:92vh;overflow:auto;border-radius:20px 20px 0 0;padding:18px 16px calc(18px + env(safe-area-inset-bottom))}',
      '@media(min-width:768px){.apx-sheet{border-radius:20px;max-height:86vh;padding:22px}}',
      '.apx-top{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:12px}',
      '.apx-x{min-width:44px;min-height:44px;border:0;border-radius:12px;background:#fff;color:#1E2140;cursor:pointer;font-size:18px}',
      '.apx-row{display:flex;gap:8px;margin-top:10px}',
      '.apx-in{flex:1;min-width:0;min-height:48px;font-size:16px;padding:10px 14px;border:1px solid #C9CEE0;border-radius:12px;background:#fff;color:#1E2140}',
      '.apx-btn{min-height:48px;padding:0 18px;border:0;border-radius:12px;background:#C84F00;color:#fff;font-weight:700;font-size:15px;cursor:pointer;font-family:inherit}',
      '.apx-btn.ghost{background:#fff;color:#C84F00;border:1px solid #C84F00}',
      '.apx-btn.small{min-height:44px;font-size:13.5px;padding:0 14px}',
      '.apx-btn:disabled{opacity:.55;cursor:default}',
      '.apx-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}',
      '.apx-chip{min-height:44px;padding:0 14px;border-radius:999px;border:1px solid #C9CEE0;background:#fff;color:#1E2140;font-size:13.5px;cursor:pointer;font-family:inherit}',
      '.apx-chip[aria-pressed="true"]{background:#1E2140;color:#fff;border-color:#1E2140}',
      '.apx-lab{font-weight:700;font-size:14px;margin:16px 0 0}',
      '.apx-ans{white-space:pre-wrap;font-size:15.5px;line-height:1.6;margin:0}',
      '.apx-cite{display:inline-block;font-size:11px;font-weight:700;color:#C84F00;background:#FFF1E8;border-radius:6px;padding:0 5px;margin:0 2px;vertical-align:1px}',
      '.apx-list{display:flex;flex-direction:column;gap:10px;margin-top:12px}',
      '.apx-item{background:#fff;border:1px solid #E3E6F0;border-radius:14px;padding:12px 14px}',
      '.apx-item b{font-size:15px}.apx-meta{font-size:13px;color:#5A6080;margin:3px 0 0;line-height:1.45}',
      '.apx-acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}',
      '.apx-time{font-size:12.5px;font-weight:700;color:#C84F00;letter-spacing:.2px}',
      '.apx-kind{font-size:11px;font-weight:700;color:#5A6080;text-transform:uppercase;letter-spacing:.5px}',
      '.apx-gap{background:#FFF8F2;border-style:dashed}',
      '.apx-note{font-size:12px;color:#5A6080;line-height:1.5;margin:12px 0 0}',
      '.apx-err{color:#B42318;font-weight:600;font-size:14px;margin:10px 0 0}',
      '.apx-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}'
    ].join('');
    document.head.appendChild(s);
  }

  // ---------- the event's own data, as the person can see it ----------
  var DATA = null, LOADING = null;
  function getJSON(url) {
    return fetch(url, { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }
  function load() {
    if (DATA) return Promise.resolve(DATA);
    if (LOADING) return LOADING;
    var base = '/api/events/' + EV;
    LOADING = Promise.all([
      getJSON(base),
      tabOn('schedule') ? getJSON(base + '/sessions') : Promise.resolve([]),
      tabOn('exhibition') ? getJSON(base + '/exhibitors') : Promise.resolve([]),
      getJSON(base + '/speakers')
    ]).then(function (r) {
      var ev = r[0] && !r[0].error ? r[0] : {};
      var k = KNOWN[EV] || {};
      DATA = {
        event: { name: String(ev.title || ev.name || k.name || 'Bharat AI Innovation'), when: k.when || dateRange(ev.start_date, ev.end_date), where: String(ev.venue || k.where || '') },
        sessions: (Array.isArray(r[1]) ? r[1] : []).filter(function (s) { return s && s.id && s.start_time; }),
        exhibitors: (Array.isArray(r[2]) ? r[2] : []).filter(function (x) { return x && x.company_name; }),
        speakers: (Array.isArray(r[3]) ? r[3] : []).filter(function (x) { return x && x.name; })
      };
      LOADING = null;
      return DATA;
    });
    return LOADING;
  }
  function dateRange(a, b) { a = String(a || '').slice(0, 10); b = String(b || '').slice(0, 10); return a ? (b && b !== a ? a + ' to ' + b : a) : ''; }
  // "2026-11-20 14:00" is Indian time as written; read it as numbers, never through the phone's clock.
  function parts(t) { var m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/.exec(String(t || '')); return m ? { y: +m[1], mo: +m[2], d: +m[3], hh: +m[4], mm: +m[5], day: m[1] + '-' + m[2] + '-' + m[3], min: +m[4] * 60 + +m[5] } : null; }
  function dayWords(day) { var p = parts(day + ' 00:00'); if (!p) return day; var wd = new Date(Date.UTC(p.y, p.mo - 1, p.d)).getUTCDay(); return DAY[wd] + ' ' + p.d + ' ' + MON[p.mo - 1]; }
  function clock(min) { var hh = Math.floor(min / 60), mm = min % 60; return (hh % 12 || 12) + ':' + (mm < 10 ? '0' : '') + mm + ' ' + (hh < 12 ? 'am' : 'pm'); }
  function when(s) { var a = parts(s.start_time), b = parts(s.end_time); if (!a) return ''; return dayWords(a.day) + ', ' + clock(a.min) + (b ? ' to ' + clock(b.min) : ''); }
  function isBreak(s) { return /break/i.test(String(s.session_type || '')) || /^(lunch|tea|hi-tea|registration|networking break)/i.test(String(s.title || '')); }
  function plain(v, n) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n || 200); }
  function today() { var d = new Date(Date.now() + 330 * 60000); return d.toISOString().slice(0, 10); } // India

  // ---------- facts for Ask anything ----------
  function facts(d) {
    var out = [];
    var halls = []; d.sessions.forEach(function (s) { var r = plain(s.room, 60); if (r && halls.indexOf(r) < 0) halls.push(r); });
    out.push({ id: 'V1', key: 'event venue where when date dates hall halls place address', text: d.event.name + (d.event.when ? '. Dates: ' + d.event.when : '') + (d.event.where ? '. Venue: ' + d.event.where : '') + (halls.length ? '. Halls: ' + halls.join(', ') : '') + '.' });
    d.sessions.forEach(function (s) {
      if (isBreak(s) && !/lunch/i.test(s.title || '')) return;
      out.push({ id: 'S' + s.id, ref: s, kind: 'session', key: [s.title, s.track, s.session_type, s.speaker_name].join(' '),
        text: plain(s.title, 140) + '. ' + (s.session_type ? plain(s.session_type, 30) + ', ' : '') + when(s) + (s.room ? ', ' + plain(s.room, 60) : '') + '.'
          + (s.speaker_name ? ' Speakers: ' + plain(s.speaker_name, 220) + '.' : '') + (s.track ? ' Track: ' + plain(s.track, 60) + '.' : '') + (s.description ? ' ' + plain(s.description, 160) : '') });
    });
    d.exhibitors.forEach(function (x) {
      out.push({ id: 'E' + x.id, ref: x, kind: 'exhibitor', key: [x.company_name, x.category, x.products].join(' '),
        text: 'Exhibitor ' + plain(x.company_name, 80) + (x.booth_number ? ', stand ' + plain(x.booth_number, 20) : '') + (x.category ? ', ' + plain(x.category, 60) : '') + '.' + (x.products ? ' Shows: ' + plain(x.products, 200) : '') });
    });
    d.speakers.forEach(function (p) {
      var at = d.sessions.filter(function (s) { return String(s.speaker_name || '').toLowerCase().indexOf(String(p.name).toLowerCase()) >= 0; }).slice(0, 3);
      out.push({ id: 'P' + p.id, ref: p, kind: 'speaker', key: [p.name, p.role, p.organisation, p.topic].join(' '),
        text: 'Speaker ' + plain(p.name, 80) + (p.role ? ', ' + plain(p.role, 80) : '') + (p.organisation ? ', ' + plain(p.organisation, 80) : '') + '.' + (p.topic ? ' Topic: ' + plain(p.topic, 100) + '.' : '')
          + (at.length ? ' Speaking at: ' + at.map(function (s) { return plain(s.title, 80) + ' (' + when(s) + ')'; }).join('; ') + '.' : '') });
    });
    return out;
  }
  var STOP = ('a an and are at be by can do does for from get has have how i in is it me my of on or the their there this to was what when where which who why will with you your about any anyone is are am please tell know show find give list').split(' ');
  function words(q) {
    return String(q || '').toLowerCase().replace(/[^a-z0-9& ]+/g, ' ').split(/\s+/).filter(function (w) { return w.length >= 2 && STOP.indexOf(w) < 0; })
      .map(function (w) { return w.length > 4 ? w.replace(/(ies)$/, 'y').replace(/s$/, '') : w; });
  }
  function pick(all, q) {
    var ws = words(q), td = today();
    var dayWant = /\btoday\b/i.test(q) ? td : /\btomorrow\b/i.test(q) ? new Date(Date.now() + 330 * 60000 + 86400000).toISOString().slice(0, 10) : '';
    var dayName = (/(sunday|monday|tuesday|wednesday|thursday|friday|saturday)/i.exec(q) || [])[1];
    var next = /\b(next|now|soon|upcoming|coming up)\b/i.test(q);
    var nowMin = new Date(Date.now() + 330 * 60000); var nowKey = nowMin.toISOString().slice(0, 16).replace('T', ' ');
    var scored = all.map(function (f) {
      var key = (f.key || '').toLowerCase(), text = f.text.toLowerCase(), s = 0;
      ws.forEach(function (w) { if (key.indexOf(w) >= 0) s += 3; else if (text.indexOf(w) >= 0) s += 1; });
      if (f.kind === 'session') {
        var p = parts(f.ref.start_time);
        if (dayWant && p && p.day === dayWant) s += 2;
        if (dayName && p && dayWords(p.day).slice(0, 3).toLowerCase() === dayName.slice(0, 3).toLowerCase()) s += 2;
        if (next && String(f.ref.start_time) >= nowKey) s += 2;
        if (/keynote/i.test(q) && /keynote/i.test(f.ref.session_type + ' ' + f.ref.title)) s += 4;
      }
      return { f: f, s: s };
    }).filter(function (x) { return x.s > 0 || x.f.id === 'V1'; });
    scored.sort(function (a, b) { return b.s - a.s; });
    var top = scored.slice(0, 24).map(function (x) { return x.f; });
    if (top.indexOf(all[0]) < 0 && all[0]) top.push(all[0]);
    return top;
  }

  // ---------- the sheet ----------
  var lastFocus = null;
  function sheet(title, sub, body) {
    style();
    close();
    lastFocus = document.activeElement;
    var v = document.createElement('div');
    v.className = 'apx-veil'; v.id = 'apx-veil';
    v.innerHTML = '<div class="apx-sheet" role="dialog" aria-modal="true" aria-labelledby="apx-title"><div class="apx-top"><div><h2 class="apx-h" id="apx-title">' + h(title) + '</h2>'
      + (sub ? '<p class="apx-sub">' + h(sub) + '</p>' : '') + '</div><button type="button" class="apx-x" data-apx-close aria-label="Close"><i class="fas fa-xmark"></i></button></div><div id="apx-body">' + body + '</div></div>';
    document.body.appendChild(v);
    document.body.style.overflow = 'hidden';
    v.addEventListener('click', function (e) { if (e.target === v || e.target.closest('[data-apx-close]')) close(); });
    document.addEventListener('keydown', esc);
    return v;
  }
  function esc(e) { if (e.key === 'Escape') close(); }
  function close() {
    var v = $('apx-veil'); if (!v) return;
    v.remove(); document.body.style.overflow = ''; document.removeEventListener('keydown', esc);
    try { if (lastFocus && lastFocus.focus) lastFocus.focus(); } catch (e) { /* gone */ }
  }

  // ---------- cards for a session, a stand, a speaker ----------
  function inAgenda(id) { var f = fn('isInAgenda'); try { return f ? !!f(Number(id)) : false; } catch (e) { return false; } }
  function addAgenda(ids) {
    var get = fn('_agendaSet'), save = fn('_agendaSave');
    if (!get || !save) { toast('My Agenda is not available here.', 'error'); return 0; }
    var set = get(), n = 0;
    ids.forEach(function (id) { id = Number(id); if (!set.has(id)) { set.add(id); n++; } });
    save(set); call('updateAgendaCount');
    return n;
  }
  function sessionCard(s) {
    var on = inAgenda(s.id);
    return '<div class="apx-item"><p class="apx-kind">' + h(s.session_type || 'Session') + '</p><b>' + h(s.title) + '</b>'
      + '<p class="apx-meta"><i class="fas fa-clock"></i> ' + h(when(s)) + (s.room ? ' &middot; <i class="fas fa-location-dot"></i> ' + h(s.room) : '') + '</p>'
      + (s.speaker_name ? '<p class="apx-meta">' + h(plain(s.speaker_name, 240)) + '</p>' : '')
      + '<div class="apx-acts"><button type="button" class="apx-btn small' + (on ? ' ghost' : '') + '" data-apx-add="' + h(s.id) + '"' + (on ? ' aria-pressed="true"' : '') + '><i class="fas fa-star"></i> ' + (on ? 'In My Agenda' : 'Add to My Agenda') + '</button>'
      + (tabOn('schedule') ? '<button type="button" class="apx-btn small ghost" data-apx-go="schedule">Open Sessions</button>' : '') + '</div></div>';
  }
  function standCard(x) {
    return '<div class="apx-item"><p class="apx-kind">Exhibitor</p><b>' + h(x.company_name) + '</b>'
      + '<p class="apx-meta">' + (x.booth_number ? 'Stand ' + h(x.booth_number) : 'Stand number to come') + (x.category ? ' &middot; ' + h(x.category) : '') + '</p>'
      + (x.products ? '<p class="apx-meta">' + h(plain(x.products, 160)) + '</p>' : '')
      + (tabOn('exhibition') ? '<div class="apx-acts"><button type="button" class="apx-btn small ghost" data-apx-stand="' + h(x.company_name) + '">Find this stand</button></div>' : '') + '</div>';
  }
  function speakerCard(p) {
    return '<div class="apx-item"><p class="apx-kind">Speaker</p><b>' + h(p.name) + '</b><p class="apx-meta">' + h([p.role, p.organisation].filter(Boolean).join(', ')) + '</p>'
      + (p.topic ? '<p class="apx-meta">' + h(plain(p.topic, 140)) + '</p>' : '') + '</div>';
  }
  function cardFor(f) {
    if (!f || !f.ref) return '';
    return f.kind === 'session' ? sessionCard(f.ref) : f.kind === 'exhibitor' ? standCard(f.ref) : f.kind === 'speaker' ? speakerCard(f.ref) : '';
  }
  function findPeople(q) {
    close(); go('networking');
    setTimeout(function () {
      var i = $('np-ask'), f = $('np-ask-form');
      if (!i || !f) return;
      i.value = q; try { f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event('submit', { cancelable: true })); } catch (e) { /* the person can press Find */ }
      try { i.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { /* old browser */ }
    }, 400);
  }
  function findStand(name) {
    close(); go('exhibition');
    setTimeout(function () { var s = $('exhibitor-search'); if (s) { s.value = name; call('loadExhibitors'); } }, 400);
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-apx-add],[data-apx-go],[data-apx-stand],[data-apx-people],[data-apx-open]');
    if (!t) return;
    if (t.hasAttribute('data-apx-add')) {
      var id = Number(t.getAttribute('data-apx-add'));
      if (inAgenda(id)) { go('schedule'); close(); return; }
      if (addAgenda([id])) { t.classList.add('ghost'); t.setAttribute('aria-pressed', 'true'); t.innerHTML = '<i class="fas fa-star"></i> In My Agenda'; toast('Added to My Agenda.', 'success'); }
    } else if (t.hasAttribute('data-apx-go')) { close(); go(t.getAttribute('data-apx-go')); }
    else if (t.hasAttribute('data-apx-stand')) findStand(t.getAttribute('data-apx-stand'));
    else if (t.hasAttribute('data-apx-people')) findPeople(t.getAttribute('data-apx-people'));
    else if (t.hasAttribute('data-apx-open')) open(t.getAttribute('data-apx-open'));
  });

  // ---------- Ask anything ----------
  var EXAMPLES = { 1: ['Who spoke about healthcare?', 'Which stands showed cybersecurity?', 'When was the IDFC FIRST Bank keynote?', 'Where is Kalam Theatre?'],
    2: ['What is on the first morning?', 'Which stands show cybersecurity?', 'Who is speaking about healthcare?', 'Where is the event?'] };
  function ask() {
    if (!user()) { call('showRegistration'); return; }
    var eg = EXAMPLES[EV] || EXAMPLES[2];
    sheet('Ask anything', 'About sessions, speakers, stands, halls and timings.',
      '<form id="apx-ask-form"><label for="apx-q" class="apx-sr">Your question</label><div class="apx-row"><input id="apx-q" class="apx-in" maxlength="300" autocomplete="off" placeholder="Type your question"><button class="apx-btn" type="submit">Ask</button></div></form>'
      + '<div class="apx-chips">' + eg.map(function (x) { return '<button type="button" class="apx-chip" data-apx-eg="' + h(x) + '">' + h(x) + '</button>'; }).join('') + '</div>'
      + '<div id="apx-out" aria-live="polite"></div>'
      + '<p class="apx-note">Only your question and the event’s own programme go to an AI model, run by Cloudflare, who host this app. It answers from those alone, so check times in Sessions.</p>');
    var form = $('apx-ask-form'), input = $('apx-q');
    form.addEventListener('submit', function (e) { e.preventDefault(); runAsk(input.value); });
    $('apx-body').addEventListener('click', function (e) { var b = e.target.closest('[data-apx-eg]'); if (b) { input.value = b.getAttribute('data-apx-eg'); runAsk(input.value); } });
    setTimeout(function () { input.focus(); }, 50);
  }
  var PEOPLE = /\b(meet|meeting|people|person|buyers?|sellers?|investors?|vcs?|founders?|cio|cto|ceo|connect|network(ing)?|hire|hiring|partners?)\b/i;
  function runAsk(q) {
    q = String(q || '').trim();
    var out = $('apx-out'); if (!out) return;
    if (q.length < 3) { out.innerHTML = '<p class="apx-err">Type your question in a few words.</p>'; return; }
    var btn = document.querySelector('#apx-ask-form .apx-btn'); if (btn) btn.disabled = true;
    out.innerHTML = '<p class="apx-sub" style="margin-top:14px"><i class="fas fa-spinner fa-spin"></i> Looking it up...</p>';
    load().then(function (d) {
      var all = facts(d), chosen = pick(all, q);
      var people = PEOPLE.test(q) ? '<div class="apx-acts"><button type="button" class="apx-btn small" data-apx-people="' + h(q) + '"><i class="fas fa-user-group"></i> Find people for me</button></div>' : '';
      return fetch('/api/app/ask', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ q: q, event: d.event.name, facts: chosen.map(function (f) { return { id: f.id, text: f.text }; }) }) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j._status = r.status; return j; }); })
        .catch(function () { return { error: 'No connection. Please try again.' }; })
        .then(function (j) {
          if (btn) btn.disabled = false;
          if (j.error) { out.innerHTML = '<p class="apx-err">' + h(j.error) + '</p>' + people; return; }
          var byId = {}; chosen.forEach(function (f) { byId[f.id] = f; });
          var cards = '';
          if (j.ai) {
            var text = h(j.answer).replace(/\[([A-Z][0-9]{1,7}(?:\s*,\s*[A-Z][0-9]{1,7})*)\]/g, '').replace(/[ \t]+([.,;:!?])/g, '$1').replace(/[ \t]{2,}/g, ' ');
            cards = (j.cites || []).map(function (id) { return cardFor(byId[id]); }).join('');
            out.innerHTML = '<div class="apx-card" style="margin-top:14px"><p class="apx-ans">' + text.trim() + '</p>' + people + '</div>' + (cards ? '<div class="apx-list">' + cards + '</div>' : '');
          } else {
            var found = chosen.filter(function (f) { return f.ref; }).slice(0, 6);
            out.innerHTML = '<div class="apx-card" style="margin-top:14px"><p class="apx-ans">' + (found.length ? 'Here is what matches your question.' : 'We could not find that in the programme. Try other words, or look in Sessions and Exhibitors.') + '</p>' + people + '</div>'
              + (found.length ? '<div class="apx-list">' + found.map(cardFor).join('') + '</div>' : '');
          }
        });
    });
  }

  // ---------- Plan my day ----------
  var GOALS = [
    ['learn', 'Learn from talks'], ['products', 'See products and stands'], ['buyers', 'Meet buyers'],
    ['partners', 'Find partners or suppliers'], ['investors', 'Meet investors'], ['hiring', 'Hire or find a job']
  ];
  var PLAN = { day: '', goals: ['learn'], topics: [] };
  function profileTopics() {
    var u = user() || {};
    return String([u.interests, u.industry].filter(Boolean).join(',')).split(/[,;|/]+/).map(function (x) { return plain(x, 40); }).filter(function (x) { return x.length >= 3; }).slice(0, 6);
  }
  function plan() {
    load().then(function (d) {
      var days = []; d.sessions.forEach(function (s) { var p = parts(s.start_time); if (p && days.indexOf(p.day) < 0) days.push(p.day); }); days.sort();
      PLAN.day = days.indexOf(today()) >= 0 ? today() : (days[0] || '');
      var tracks = []; d.sessions.forEach(function (s) { var t = plain(s.track, 40); if (t && tracks.indexOf(t) < 0) tracks.push(t); });
      var cats = []; d.exhibitors.forEach(function (x) { var t = plain(x.category, 40); if (t && cats.indexOf(t) < 0 && tracks.indexOf(t) < 0) cats.push(t); });
      var mine = profileTopics(); PLAN.topics = mine.slice();
      var topics = mine.concat(tracks.slice(0, 10), cats.slice(0, 6)).filter(function (x, i, a) { return a.indexOf(x) === i; }).slice(0, 18);
      var chip = function (k, label, on, attr) { return '<button type="button" class="apx-chip" ' + attr + '="' + h(k) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + h(label) + '</button>'; };
      sheet('Plan my day', 'Your talks, stands and people to meet, worked out on your phone.',
        (days.length > 1 ? '<p class="apx-lab">Which day?</p><div class="apx-chips">' + days.map(function (x) { return chip(x, dayWords(x), x === PLAN.day, 'data-apx-day'); }).join('') + '</div>' : '')
        + (days.length ? '' : '<div class="apx-card" style="margin-top:4px"><p class="apx-sub" style="margin:0">The programme is not out yet, so your plan has stands and people for now. We will tell you when the sessions are published.</p></div>')
        + '<p class="apx-lab">What do you want from the day?</p><div class="apx-chips">' + GOALS.map(function (g) { return chip(g[0], g[1], PLAN.goals.indexOf(g[0]) >= 0, 'data-apx-goal'); }).join('') + '</div>'
        + (topics.length ? '<p class="apx-lab">Topics</p><div class="apx-chips">' + topics.map(function (t) { return chip(t, t, PLAN.topics.indexOf(t) >= 0, 'data-apx-topic'); }).join('') + '</div>' : '')
        + '<label class="apx-lab" for="apx-more" style="display:block">Anything else?</label><div class="apx-row"><input id="apx-more" class="apx-in" maxlength="120" autocomplete="off" placeholder="For example: healthcare, GenAI, cybersecurity"></div>'
        + '<div class="apx-row"><button type="button" class="apx-btn" id="apx-build" style="flex:1"><i class="fas fa-route"></i> Build my day</button></div>'
        + '<div id="apx-plan" aria-live="polite"></div>');
      var body = $('apx-body');
      body.addEventListener('click', function (e) {
        var b = e.target.closest('[data-apx-day],[data-apx-goal],[data-apx-topic]');
        if (!b) return;
        if (b.hasAttribute('data-apx-day')) {
          PLAN.day = b.getAttribute('data-apx-day');
          body.querySelectorAll('[data-apx-day]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        } else {
          var list = b.hasAttribute('data-apx-goal') ? PLAN.goals : PLAN.topics, k = b.getAttribute(b.hasAttribute('data-apx-goal') ? 'data-apx-goal' : 'data-apx-topic');
          var i = list.indexOf(k); if (i >= 0) list.splice(i, 1); else list.push(k);
          b.setAttribute('aria-pressed', i >= 0 ? 'false' : 'true');
        }
      });
      $('apx-build').addEventListener('click', function () { build(d); });
    });
  }
  function terms() {
    var more = ($('apx-more') || {}).value || '';
    return PLAN.topics.concat(String(more).split(/[,;]+/)).map(function (x) { return plain(x, 40).toLowerCase(); }).filter(function (x) { return x.length >= 3; })
      .reduce(function (a, t) { return a.concat([t], t.split(/\s+/).filter(function (w) { return w.length >= 4 && STOP.indexOf(w) < 0; })); }, [])
      .filter(function (x, i, a) { return a.indexOf(x) === i; });
  }
  // Pure: the plan for a day. Exposed for the test (AppPlus._plan).
  function makePlan(d, day, goals, ts, agenda) {
    var has = function (g) { return goals.indexOf(g) >= 0; };
    var hit = function (txt) { txt = String(txt || '').toLowerCase(); var n = 0; ts.forEach(function (t) { if (txt.indexOf(t) >= 0) n++; }); return n; };
    var todays = d.sessions.filter(function (s) { var p = parts(s.start_time); return p && p.day === day; });
    var talks = todays.filter(function (s) { return !isBreak(s); }).map(function (s) {
      var sc = 3 * hit([s.title, s.track].join(' ')) + hit([s.description, s.speaker_name].join(' '));
      if (/keynote|special address|inaugur/i.test(s.session_type + ' ' + s.title)) sc += 3;
      if (/panel/i.test(s.session_type + ' ' + s.title)) sc += 1;
      if (agenda.indexOf(Number(s.id)) >= 0) sc += 20;
      return { s: s, a: parts(s.start_time).min, b: (parts(s.end_time) || parts(s.start_time)).min + (parts(s.end_time) ? 0 : 30), sc: sc };
    });
    var want = has('learn') ? 6 : 3, chosen = [];
    talks.slice().sort(function (x, y) { return y.sc - x.sc || x.a - y.a; }).forEach(function (t) {
      if (chosen.length >= want || (t.sc <= 0 && chosen.length >= 2)) return;
      if (chosen.some(function (c) { return t.a < c.b && c.a < t.b; })) return;
      chosen.push(t);
    });
    chosen.sort(function (x, y) { return x.a - y.a; });
    var lunch = todays.filter(function (s) { return /lunch/i.test(s.title || ''); })[0];
    var start = todays.length ? Math.min.apply(null, todays.map(function (s) { return parts(s.start_time).min; })) : 10 * 60;
    var end = todays.length ? Math.max.apply(null, todays.map(function (s) { return (parts(s.end_time) || parts(s.start_time)).min; })) : 17 * 60;
    var stands = d.exhibitors.map(function (x) { return { x: x, sc: 2 * hit([x.company_name, x.category].join(' ')) + hit(x.products) }; })
      .sort(function (a, b) { return b.sc - a.sc; }).filter(function (y, i) { return y.sc > 0 || i < 3; }).map(function (y) { return y.x; });
    var meet = has('buyers') ? 'buyers' : has('investors') ? 'investors' : has('partners') ? 'partners and suppliers' : has('hiring') ? 'people hiring or looking for work' : '';
    var topicWords = String(ts[0] || '').toLowerCase();
    var peopleQ = meet ? meet + (topicWords ? ' in ' + topicWords : '') : '';
    var items = [];
    // Stands wanted, but the exhibitor list is not published (or not switched on): say so.
    if (has('products') && !d.exhibitors.length) items.push({ kind: 'note', a: -1, b: -1, text: 'The list of stands is not out yet, so your plan has no stands for now.' });
    if (!todays.length) {
      // No programme for the day yet: stands and people, with no times.
      if (stands.length && (has('products') || !meet)) items.push({ kind: 'stands', a: -1, b: -1, list: stands.slice(0, 5) });
      if (meet) items.push({ kind: 'meet', a: -1, b: -1, q: peopleQ });
      return items;
    }
    var si = 0, gapN = 0;
    var la = lunch ? parts(lunch.start_time).min : -1, lb = lunch ? (parts(lunch.end_time) || parts(lunch.start_time)).min : -1, lunchShown = false;
    var fill = function (a, b) {
      if (b - a < 30) return;
      var pickStands = has('products') || (!meet && stands.length);
      if (meet && (gapN % 2 === 1 || !pickStands)) items.push({ kind: 'meet', a: a, b: b, q: peopleQ });
      else if (pickStands && stands.length) { items.push({ kind: 'stands', a: a, b: b, list: stands.slice(si, si + 3) }); si += 3; if (si >= stands.length) si = 0; }
      else if (meet) items.push({ kind: 'meet', a: a, b: b, q: peopleQ });
      else return;
      gapN++;
    };
    // A gap with lunch in it: the time before lunch, lunch, then the time after.
    var gap = function (a, b) {
      if (lunch && !lunchShown && la >= a && la < b) { fill(a, la); items.push({ kind: 'lunch', a: la, b: lb, s: lunch }); lunchShown = true; fill(Math.max(a, lb), b); }
      else fill(a, b);
    };
    var cur = start;
    chosen.forEach(function (t) { gap(cur, t.a); items.push({ kind: 'talk', a: t.a, b: t.b, s: t.s }); cur = Math.max(cur, t.b); });
    gap(cur, end);
    return items;
  }
  function build(d) {
    var out = $('apx-plan'); if (!out) return;
    var agenda = []; try { agenda = Array.from(fn('_agendaSet') ? fn('_agendaSet')() : []).map(Number); } catch (e) { agenda = []; }
    var items = makePlan(d, PLAN.day, PLAN.goals, terms(), agenda);
    if (!items.length) { out.innerHTML = '<p class="apx-err">Pick at least one thing you want from the day.</p>'; return; }
    var talkIds = items.filter(function (x) { return x.kind === 'talk'; }).map(function (x) { return x.s.id; });
    var time = function (x) { return x.a >= 0 ? '<p class="apx-time">' + clock(x.a) + ' to ' + clock(x.b) + '</p>' : ''; };
    out.innerHTML = '<div class="apx-list" style="margin-top:16px">' + items.map(function (x) {
      if (x.kind === 'talk') return '<div>' + time(x) + sessionCard(x.s) + '</div>';
      if (x.kind === 'note') return '<div class="apx-item apx-gap"><p class="apx-meta" style="margin:0">' + h(x.text) + '</p></div>';
      if (x.kind === 'lunch') return '<div class="apx-item apx-gap">' + time(x) + '<b>' + h(x.s.title || 'Lunch') + '</b></div>';
      if (x.kind === 'stands') return '<div class="apx-item apx-gap">' + time(x) + '<p class="apx-kind">Walk the stands</p>'
        + x.list.map(function (s) { return '<p class="apx-meta"><b style="font-size:14px">' + h(s.company_name) + '</b>' + (s.booth_number ? ' &middot; stand ' + h(s.booth_number) : '') + (s.category ? ' &middot; ' + h(s.category) : '') + '</p>'; }).join('')
        + (tabOn('exhibition') && x.list[0] ? '<div class="apx-acts"><button type="button" class="apx-btn small ghost" data-apx-stand="' + h(x.list[0].company_name) + '">See the stands</button></div>' : '') + '</div>';
      return '<div class="apx-item apx-gap">' + time(x) + '<p class="apx-kind">Meet people</p><p class="apx-meta">Time to meet ' + h(x.q) + '. Request a meeting, or tap Interested.</p>'
        + '<div class="apx-acts"><button type="button" class="apx-btn small" data-apx-people="' + h(x.q) + '"><i class="fas fa-user-group"></i> Find people for me</button></div></div>';
    }).join('') + '</div>'
      + (talkIds.length ? '<div class="apx-row" style="flex-wrap:wrap"><button type="button" class="apx-btn" id="apx-save" style="flex:1"><i class="fas fa-star"></i> Add ' + (talkIds.length === 1 ? 'this talk' : 'these ' + talkIds.length + ' talks') + ' to My Agenda</button>'
        + '<button type="button" class="apx-btn ghost" id="apx-cal" style="flex:1"><i class="fas fa-calendar-day"></i> Save to my phone’s calendar</button></div>' : '')
      + '<p class="apx-note">Worked out on your phone from the programme and the topics you picked. Nothing is sent anywhere.</p>';
    var save = $('apx-save'); if (save) save.addEventListener('click', function () { var n = addAgenda(talkIds); toast(n ? n + ' added to My Agenda.' : 'They are all in My Agenda already.', 'success'); save.disabled = true; out.querySelectorAll('[data-apx-add]').forEach(function (b) { b.classList.add('ghost'); b.innerHTML = '<i class="fas fa-star"></i> In My Agenda'; }); });
    var cal = $('apx-cal'); if (cal) cal.addEventListener('click', function () { addAgenda(talkIds); call('downloadAgendaIcs'); });
    try { out.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) { /* old browser */ }
  }

  // ---------- Ask Bharti (15 Dec 2026) ----------
  // "Ask anything" became Bharti, the assistant of the website and WhatsApp too
  // (src/routes/bharti.ts). Her window (/js/bharti.js, data-mode="app") is fetched the first
  // time the tile is tapped, and each question takes the programme lines picked above, as Ask
  // did. Switched off for the app, or not fetched, the Ask sheet above answers as before.
  var bhartiP = null;
  function bharti() {
    if (window.Bharti) return Promise.resolve(window.Bharti);
    if (bhartiP) return bhartiP;
    bhartiP = fetch('/api/bharti/config?surface=app', { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !j.on || !/^[\w.-]{1,24}$/.test(String(j.v || ''))) { bhartiP = null; return null; }
      return new Promise(function (resolve) {
        var s = document.createElement('script');
        s.src = '/js/bharti.js?v=' + j.v;
        s.setAttribute('data-mode', 'app');
        s.onload = function () { resolve(window.Bharti || null); };
        s.onerror = function () { s.remove(); bhartiP = null; resolve(null); };
        document.head.appendChild(s);
      });
    }).catch(function () { bhartiP = null; return null; });
    return bhartiP;
  }
  function askBharti() {
    if (!user()) { call('showRegistration'); return; }
    bharti().then(function (B) {
      if (!B) { ask(); return; }
      B.open({ facts: function (q) { return load().then(function (d) { return pick(facts(d), q).map(function (f) { return { id: f.id, text: f.text }; }); }); } })
        .then(function (ok) { if (!ok) ask(); });
    });
  }

  // ---------- Start here, on Home ----------
  function open(what) { if (what === 'ask') askBharti(); else if (what === 'plan') plan(); }
  // Right under the pass card, never above it: a student's "Download my pass" stays on the first
  // screen (scripts/verify/browser-app-redesign.cjs). The app's orderDashboard() moves the pass
  // card and the blocks after it below anything it does not list, so the panel is put back under
  // the pass card each time that runs (wrapped below) and each time Home is drawn.
  function place(host) {
    var ref = $('pass-card-cta') || $('hero-band') || $('summit-home');
    if (!ref || !ref.parentNode) return false;
    if (ref.nextSibling !== host) ref.parentNode.insertBefore(host, ref.nextSibling);
    return true;
  }
  function home() {
    var host = $('app-plus-home');
    if (!host) {
      host = document.createElement('div');
      host.id = 'app-plus-home';
      host.className = 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6';
    }
    if (!place(host)) return;
    style();
    var t = [
      ['ask', 'fa-wand-magic-sparkles', 'Ask Bharti', 'Your AI assistant: sessions, stands, help', true],
      ['plan', 'fa-route', 'Plan my day', 'Your talks, stands and meetings', false],
      ['exhibition', 'fa-store', 'Exhibitors', 'Browse the stands', false],
      ['schedule', 'fa-calendar-day', 'Sessions', 'Talks, panels and keynotes', false],
      ['networking', 'fa-user-group', 'Connect', 'Meet the right people', false],
      ['market', 'fa-box-open', 'Products', 'AI products to try', false]
    ].filter(function (x) {
      if (x[0] === 'market') return EV === 1 || EV === 2;
      if (x[0] === 'exhibition' || x[0] === 'schedule' || x[0] === 'networking') return tabOn(x[0]);
      return true;
    });
    host.innerHTML = '<div class="apx-card"><h2 class="apx-h">Start here</h2><p class="apx-sub">Everything at the event, one tap away.</p><div class="apx-tiles">'
      + t.map(function (x) {
        var attr = x[0] === 'ask' || x[0] === 'plan' ? 'data-apx-open="' + x[0] + '"' : x[0] === 'market' ? 'data-apx-href="/marketplace"' : 'data-apx-go="' + x[0] + '"';
        return '<button type="button" class="apx-tile" ' + attr + '>' + (x[4] ? '<span class="apx-ai">AI</span>' : '') + '<i class="fas ' + x[1] + ' apx-ic" aria-hidden="true"></i><b>' + h(x[2]) + '</b><span>' + h(x[3]) + '</span></button>';
      }).join('') + '</div></div>';
    host.querySelectorAll('[data-apx-href]').forEach(function (b) { b.addEventListener('click', function () { location.href = b.getAttribute('data-apx-href'); }); });
  }

  window.AppPlus = { home: home, ask: ask, bharti: askBharti, plan: plan, _plan: makePlan, _facts: facts, _pick: pick };
  // Draw with Home: after the networking card, whenever the app redraws Home, and once now.
  try {
    if (window.NetPlus && typeof window.NetPlus.home === 'function') {
      var orig = window.NetPlus.home;
      window.NetPlus.home = function () { try { return orig.apply(this, arguments); } finally { try { home(); } catch (e) { /* Home stays as it was */ } } };
    }
  } catch (e) { /* no networking add-on */ }
  try {
    if (typeof window.orderDashboard === 'function') {
      var reorder = window.orderDashboard;
      window.orderDashboard = function () { try { return reorder.apply(this, arguments); } finally { var hst = $('app-plus-home'); if (hst) place(hst); } };
    }
  } catch (e) { /* Home is not reordered here */ }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', home); else home();
})();
