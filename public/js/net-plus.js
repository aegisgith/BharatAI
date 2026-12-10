/* Networking, groups 2 to 4 (6 Dec 2026): the app's side of src/routes/networking-plus.ts.
 *
 *  - Interested: a private tap on a profile or a card. Nobody is told until both have
 *    tapped; then they are connected and the other is emailed. Free on every pass.
 *  - Scan a badge: the camera reads another attendee's pass QR and connects the two. Free.
 *  - Block or report, from a profile. Withdraw a request still waiting (Inbox).
 *  - Find people for me: a sentence in, people out (Workers AI reads only the sentence).
 *  - Here today and Hosted Buyers: marks on cards and two directory filters.
 *  - "Usually replies within a day" on a profile.
 *  - Meeting Zone: the meeting form offers a table, given when the meeting is accepted.
 *  - Download my contacts (phone contacts or a spreadsheet), never emails or mobiles.
 *
 * Loaded after /app.js (defer), whose top-level names (currentUser, EVENT_ID, viewProfile,
 * openChat, switchTab, showToast, rememberViewTokens...) it reads. The app calls
 * NetPlus.profile(a), .grid(), .qs(), .home(), .inbox() and .meetingForm(); each does
 * nothing when the server part is missing. Bump NET_PLUS_VERSION in src/index.tsx with it.
 */
(function () {
  'use strict';
  // A plain link carries no header, so the Delhi app (/app/delhi) names its sign-in in the address.
  var APPEV = Number(typeof EVENT_ID !== 'undefined' ? EVENT_ID : 1) === 2 ? '&appev=2' : '';
  var NP = { me: null, loading: null, here: {}, hereAt: 0, filters: { here: false, hosted: false }, scanning: null };
  var $ = function (id) { return document.getElementById(id); };
  // The two places this file draws into are made here, not written into the page, so /app
  // stays inside its size budget: Home's card under the "waiting for your answer" card, and
  // the Network tab's tools above the match rail.
  function slot(id, nextTo, after, cls) {
    var el = $(id);
    if (el) return el;
    var ref = $(nextTo);
    if (!ref || !ref.parentNode) return null;
    el = document.createElement('div');
    el.id = id;
    if (cls) el.className = cls;
    ref.parentNode.insertBefore(el, after ? ref.nextSibling : ref);
    return el;
  }
  function h(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
  function user() { try { return currentUser; } catch (e) { return null; } }
  function toast(m, t) { try { showToast(m, t || 'info'); } catch (e) { /* no toast */ } }
  // The app's functions are declared at the top level of /app.js, so they live on window.
  function call(name) { try { var f = window[name]; if (typeof f === 'function') return f.apply(null, [].slice.call(arguments, 1)); } catch (e) { /* not in this app */ } }
  function token(id) { return (window.profileViewTokens || {})[id] || ''; }
  function req(method, url, body) {
    return fetch(url, { method: method, credentials: 'same-origin', headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j = j || {}; j._status = r.status; return j; }); })
      .catch(function () { return { error: 'No connection. Please try again.', _status: 0 }; });
  }
  function loadMe(force) {
    if (!user()) return Promise.resolve(null);
    if (NP.me && !force) return Promise.resolve(NP.me);
    if (NP.loading) return NP.loading;
    NP.loading = req('GET', '/api/net/me').then(function (j) {
      NP.loading = null;
      NP.me = j && !j.error && j._status === 200 ? j : null;
      return NP.me;
    });
    return NP.loading;
  }
  function isInterested(id) { return !!(NP.me && NP.me.interested && NP.me.interested.indexOf(Number(id)) >= 0); }
  function isHosted(id) { return !!(NP.me && NP.me.hosted && NP.me.hosted.indexOf(Number(id)) >= 0); }
  function loadHere() {
    if (!NP.me || !NP.me.event_day) return Promise.resolve();
    if (Date.now() - NP.hereAt < 120000) return Promise.resolve();
    NP.hereAt = Date.now();
    return req('GET', '/api/net/here-today').then(function (j) {
      NP.here = {};
      (j.ids || []).forEach(function (id) { NP.here[id] = 1; });
    });
  }
  var BTN = 'min-height:44px;background:#C84F00;color:#fff;border:0;';
  var CHIP = 'display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;font-size:11px;font-weight:600;line-height:1.4;';
  var HERE_CHIP = '<span style="' + CHIP + 'background:#E7F7EE;color:#137A3E;"><span style="width:7px;height:7px;border-radius:50%;background:#1FA45A;display:inline-block;"></span>Here today</span>';
  var HOSTED_CHIP = '<span style="' + CHIP + 'background:#FFF1E6;color:#B84800;"><i class="fas fa-handshake"></i>Hosted Buyer</span>';

  // ---------- Interested ----------
  function interestButton(id, big) {
    var on = isInterested(id);
    var style = big
      ? 'min-height:44px;' + (on ? 'background:#C84F00;color:#fff;border:1px solid #C84F00;' : 'background:transparent;color:#C84F00;border:1px solid #C84F00;')
      : 'min-height:44px;' + (on ? 'background:#C84F00;color:#fff;border:1px solid #C84F00;' : 'color:#C84F00;border:1px solid rgba(200,79,0,0.45);');
    return '<button type="button" data-np-int="' + Number(id) + '" aria-pressed="' + (on ? 'true' : 'false') + '" title="Interested: they are only told if they tap you too"'
      + ' class="' + (big ? 'w-full py-2.5 rounded-xl text-sm font-semibold' : 'py-2 px-3 rounded-lg text-xs font-semibold') + ' transition" style="' + style + '">'
      + '<i class="fas fa-star' + (big ? ' mr-2' : '') + '"></i>' + (big ? (on ? 'Interested' : 'I am interested') : '') + '</button>';
  }
  function paintInterest(id) {
    document.querySelectorAll('[data-np-int="' + Number(id) + '"]').forEach(function (b) {
      var big = b.classList.contains('w-full');
      var tmp = document.createElement('div');
      tmp.innerHTML = interestButton(id, big);
      b.replaceWith(tmp.firstChild);
    });
  }
  function tapInterest(id) {
    if (!user() || !NP.me) return;
    var on = !isInterested(id);
    if (on) NP.me.interested.push(Number(id)); else NP.me.interested = NP.me.interested.filter(function (x) { return x !== Number(id); });
    paintInterest(id);
    req('POST', '/api/net/interest', { id: Number(id), on: on, v: token(id) }).then(function (j) {
      if (j.error) {
        if (on && NP.me) NP.me.interested = NP.me.interested.filter(function (x) { return x !== Number(id); });
        paintInterest(id);
        toast(j.error, 'error');
        return;
      }
      if (j.match && j.person) { showMatch(j.person, j.already); return; }
      if (on) toast('Noted. They are only told if they tap Interested on you too.', 'success');
    });
  }
  function showMatch(p, already) {
    var host = sheet('np-match');
    host.querySelector('.np-body').innerHTML =
      '<div class="text-center">'
      + '<div class="w-14 h-14 rounded-full mx-auto flex items-center justify-center mb-3" style="background:#FFF1E6;"><i class="fas fa-handshake text-xl" style="color:#C84F00;"></i></div>'
      + '<h3 class="font-bold text-lg">' + (already ? 'You are already connected' : 'You both want to meet') + '</h3>'
      + '<p class="text-sm text-gray-400 mt-1">' + h(p.name) + (p.job_title || p.company ? ', ' + h([p.job_title, p.company].filter(Boolean).join(', ')) : '') + '</p>'
      + '<p class="text-xs text-gray-500 mt-2">' + (already ? '' : 'You are now connected, and they have been told. ') + 'Say hello, or pick a time to meet.</p>'
      + '<button type="button" data-np-hello="' + Number(p.id) + '" data-name="' + h(p.name) + '" data-company="' + h(p.company || '') + '" class="w-full mt-4 rounded-xl text-sm font-semibold" style="' + BTN + '">Say hello</button>'
      + '<button type="button" data-np-close class="w-full mt-2 py-2 text-sm text-gray-400">Later</button></div>';
  }

  // ---------- after a yes: the next step with that person ----------
  // Most accepted requests at Mumbai went no further: the yes was the last thing either person did.
  function connected(connId) {
    var me = user();
    if (!me) return;
    req('GET', '/api/attendees/' + Number(me.id) + '/connections').then(function (list) {
      var c = (Array.isArray(list) ? list : []).filter(function (x) { return Number(x.id) === Number(connId); })[0];
      if (!c || c.status !== 'accepted' || !Number(c.other_id)) return;
      var paid = !call('isVisitorPass');
      var host = sheet('np-match');
      host.querySelector('.np-body').innerHTML =
        '<div class="text-center">'
        + '<div class="w-14 h-14 rounded-full mx-auto flex items-center justify-center mb-3" style="background:#FFF1E6;"><i class="fas fa-handshake text-xl" style="color:#C84F00;"></i></div>'
        + '<h3 class="font-bold text-lg">You are connected</h3>'
        + '<p class="text-sm text-gray-400 mt-1">' + h(c.other_name) + (c.other_job_title || c.other_company ? ', ' + h([c.other_job_title, c.other_company].filter(Boolean).join(', ')) : '') + '</p>'
        + '<p class="text-xs text-gray-500 mt-2">' + (paid ? 'Say hello now, or pick a time to meet. A meeting with a time on it happens.' : 'Say hello now. Messaging someone you are connected with is free on your pass.') + '</p>'
        + '<button type="button" data-np-hello="' + Number(c.other_id) + '" data-name="' + h(c.other_name) + '" data-company="' + h(c.other_company || '') + '" class="w-full mt-4 rounded-xl text-sm font-semibold" style="' + BTN + '">Say hello</button>'
        + (paid ? '<button type="button" data-np-meet="' + Number(c.other_id) + '" class="w-full mt-2 rounded-xl text-sm font-semibold" style="min-height:44px;border:1px solid #C84F00;color:#C84F00;background:#fff;">Pick a time to meet</button>' : '')
        + '<button type="button" data-np-close class="w-full mt-2 py-2 text-sm text-gray-400">Later</button></div>';
    });
  }

  // ---------- a bottom sheet ----------
  function sheet(id) {
    var old = $(id); if (old) old.remove();
    var host = document.createElement('div');
    host.id = id;
    host.className = 'fixed inset-0 z-[75] flex items-end sm:items-center justify-center bg-black/60 p-0 sm:p-4';
    host.innerHTML = '<div class="glass rounded-t-2xl sm:rounded-2xl w-full sm:max-w-md max-h-[92vh] overflow-y-auto p-5 sm:p-6" style="background:#fff;">'
      + '<div class="flex justify-end -mt-1 -mr-1"><button type="button" data-np-close class="text-gray-400 hover:text-white p-2" aria-label="Close"><i class="fas fa-times"></i></button></div>'
      + '<div class="np-body"></div></div>';
    host.addEventListener('click', function (e) { if (e.target === host || (e.target.closest && e.target.closest('[data-np-close]'))) closeSheet(host); });
    document.body.appendChild(host);
    return host;
  }
  function closeSheet(host) {
    if (host && host.id === 'np-scan') stopCamera();
    if (host) host.remove();
  }

  // ---------- block or report ----------
  function safety(id, name) {
    var host = sheet('np-safety');
    var reasons = (NP.me && NP.me.reasons) || { spam: 'Spam, or selling to everyone', harassment: 'Harassment or unwanted contact', inappropriate: 'Something inappropriate', fake: 'A fake profile, or pretending to be someone', other: 'Something else' };
    host.querySelector('.np-body').innerHTML =
      '<h3 class="font-bold text-lg mb-1">' + h(name || 'This person') + '</h3>'
      + '<p class="text-xs text-gray-400 mb-4">Neither is shown to them.</p>'
      + '<button type="button" data-np-block="' + Number(id) + '" class="w-full text-left glass rounded-xl p-4 mb-3" style="min-height:44px;">'
      + '<p class="font-semibold text-sm"><i class="fas fa-ban mr-2" style="color:#B42318;"></i>Block</p>'
      + '<p class="text-xs text-gray-400 mt-1">You stop seeing each other in the app. They can no longer ask, message, meet or scan you, and what is waiting between you is closed.</p></button>'
      + '<div class="glass rounded-xl p-4"><p class="font-semibold text-sm mb-2"><i class="fas fa-exclamation-triangle mr-2" style="color:#B54708;"></i>Report to the organisers</p>'
      + '<div class="space-y-1.5" id="np-reasons">' + Object.keys(reasons).map(function (k) {
          return '<label class="flex items-center gap-2 text-sm py-1.5" style="min-height:44px;"><input type="radio" name="np-reason" value="' + h(k) + '"> ' + h(reasons[k]) + '</label>';
        }).join('') + '</div>'
      + '<textarea id="np-detail" rows="3" maxlength="1000" class="w-full px-3 py-2 rounded-xl text-sm mt-2" placeholder="What happened? (optional)"></textarea>'
      + '<label class="flex items-center gap-2 text-xs text-gray-400 mt-2" style="min-height:44px;"><input type="checkbox" id="np-also-block" checked> Block them too</label>'
      + '<p id="np-rep-err" class="hidden text-xs mt-2" style="color:#B42318;"></p>'
      + '<button type="button" data-np-report="' + Number(id) + '" class="w-full mt-3 rounded-xl text-sm font-semibold" style="' + BTN + '">Send the report</button></div>';
  }
  function doBlock(id) {
    req('POST', '/api/net/block', { id: Number(id) }).then(function (j) {
      if (j.error) { toast(j.error, 'error'); return; }
      afterBlock(id, 'Blocked. You will not see each other in the app.');
    });
  }
  function doReport(id) {
    var pick = document.querySelector('input[name="np-reason"]:checked');
    var err = $('np-rep-err');
    if (!pick) { if (err) { err.textContent = 'Choose what is wrong.'; err.classList.remove('hidden'); } return; }
    var also = $('np-also-block');
    req('POST', '/api/net/report', { id: Number(id), reason: pick.value, detail: ($('np-detail') || {}).value || '', block: !also || also.checked }).then(function (j) {
      if (j.error) { if (err) { err.textContent = j.error; err.classList.remove('hidden'); } return; }
      afterBlock(id, j.blocked ? 'Thank you. The organisers will look at it, and you will not see each other in the app.' : 'Thank you. The organisers will look at it.', !j.blocked);
    });
  }
  function afterBlock(id, words, kept) {
    closeSheet($('np-safety'));
    if (!kept) {
      call('closeProfileModal');
      if (NP.me) { NP.me.blocked = (NP.me.blocked || []).concat([Number(id)]); NP.me.interested = (NP.me.interested || []).filter(function (x) { return x !== Number(id); }); }
      document.querySelectorAll('#attendee-grid [data-act="connect"][data-id="' + Number(id) + '"]').forEach(function (b) { var card = b.closest('.glass'); if (card) card.remove(); });
      call('loadConnections');
    }
    toast(words, 'success');
  }

  // ---------- the profile ----------
  function profile(a) {
    var box = $('profile-content');
    if (!box || !a || !user()) return;
    var old = $('np-prof'); if (old) old.remove();
    if (Number(a.id) === Number(user().id)) return;
    var div = document.createElement('div');
    div.id = 'np-prof';
    div.className = 'mt-4 pt-4';
    div.style.borderTop = '1px solid rgba(15,23,42,0.08)';
    div.innerHTML = '<div id="np-chips" class="flex flex-wrap gap-1.5"></div>'
      + '<div id="np-int-row" class="mt-3"></div>'
      + '<div class="text-right mt-3"><button type="button" data-np-safety="' + Number(a.id) + '" data-name="' + h(a.name) + '" class="text-xs text-gray-500 underline" style="min-height:44px;">Block or report</button></div>';
    box.appendChild(div);
    loadMe().then(function (me) {
      if (!me || !$('np-prof')) return;
      var row = $('np-int-row');
      if (row && me.ready) row.innerHTML = interestButton(a.id, true)
        + '<p class="text-[11px] text-gray-500 mt-1.5 text-center">Free on every pass. They are only told if they tap Interested on you too; then you are connected.</p>';
      if (!me.ready) { var s = div.querySelector('[data-np-safety]'); if (s) s.parentNode.remove(); }
      return req('GET', '/api/net/about/' + Number(a.id)).then(function (x) {
        var chips = $('np-chips');
        if (!chips || x.error) return;
        var out = [];
        if (x.here_today) out.push(HERE_CHIP);
        if (x.hosted_buyer) out.push(HOSTED_CHIP);
        if (x.reply) out.push('<span style="' + CHIP + 'background:#EEF2FF;color:#3538CD;"><i class="fas fa-bolt"></i>' + h(x.reply) + '</span>');
        chips.innerHTML = out.join('');
        if (x.interested !== isInterested(a.id) && NP.me) {
          if (x.interested) NP.me.interested.push(Number(a.id)); else NP.me.interested = NP.me.interested.filter(function (v) { return v !== Number(a.id); });
          paintInterest(a.id);
        }
      });
    });
  }

  // ---------- the directory ----------
  function qs() { return (NP.filters.here ? '&here=1' : '') + (NP.filters.hosted ? '&hosted=1' : ''); }
  function grid() {
    if (!user()) return;
    loadMe().then(function (me) {
      if (!me) return;
      tools(me);
      return loadHere().then(function () { decorate($('attendee-grid')); });
    });
  }
  function decorate(root) {
    if (!root || !NP.me) return;
    root.querySelectorAll('[data-act="connect"][data-id]').forEach(function (b) {
      var id = Number(b.getAttribute('data-id'));
      var card = b.closest('.glass');
      if (!card || card.getAttribute('data-np') === '1') return;
      card.setAttribute('data-np', '1');
      var chips = [];
      if (NP.here[id]) chips.push(HERE_CHIP);
      if (isHosted(id)) chips.push(HOSTED_CHIP);
      if (chips.length) {
        var tgt = card.querySelector('.flex-1.min-w-0') || card;
        var d = document.createElement('div');
        d.className = 'flex flex-wrap gap-1 mt-2';
        d.innerHTML = chips.join('');
        tgt.appendChild(d);
      }
      if (NP.me.ready && b.parentNode) {
        var t = document.createElement('div');
        t.innerHTML = interestButton(id, false);
        b.parentNode.insertBefore(t.firstChild, b);
      }
    });
  }
  function tools(me) {
    var host = slot('net-plus-tools', 'match-rail', false, '');
    if (!host) return;
    if (host.getAttribute('data-ok') !== '1') {
      host.setAttribute('data-ok', '1');
      var examples = ['CIOs from banks looking at AI', 'Investors in AI startups', 'Companies selling computer vision'];
      host.innerHTML = '<div class="glass rounded-2xl p-4 sm:p-5 mb-4">'
        + '<div class="flex items-start gap-3"><div class="w-10 h-10 rounded-xl bg-primary-500/15 flex items-center justify-center shrink-0"><i class="fas fa-magic text-primary-400"></i></div>'
        + '<div class="flex-1 min-w-0"><p class="font-semibold text-sm">Find people for me</p>'
        + '<p class="text-xs text-gray-400 mt-0.5">Say who you would like to meet, in your own words.</p>'
        + '<form id="np-ask-form" class="flex gap-2 mt-3"><label for="np-ask" class="sr-only">Who would you like to meet?</label>'
        + '<input id="np-ask" maxlength="300" autocomplete="off" placeholder="For example: heads of IT in hospitals" class="flex-1 min-w-0 px-4 py-3 rounded-xl text-sm">'
        + '<button type="submit" class="px-4 rounded-xl text-sm font-semibold shrink-0" style="' + BTN + '">Find</button></form>'
        + '<div class="flex gap-1.5 mt-2 overflow-x-auto no-scrollbar">' + examples.map(function (x) { return '<button type="button" data-np-eg="' + h(x) + '" class="px-3 rounded-full text-[11px] text-gray-400 glass shrink-0 whitespace-nowrap" style="min-height:44px;">' + h(x) + '</button>'; }).join('') + '</div>'
        + '<p class="text-[10px] text-gray-500 mt-2">Only the words you type are read by an AI model, run by Cloudflare, who host this app. Nobody’s profile is sent to it.</p>'
        + '</div></div><div id="np-ask-out" class="hidden mt-4"></div></div>'
        + '<div id="np-filters" class="flex flex-wrap items-center gap-2 mb-5"></div>';
      $('np-ask-form').addEventListener('submit', function (e) { e.preventDefault(); ask(); });
    }
    var f = $('np-filters');
    if (!f) return;
    var chip = function (key, on, icon, words) {
      return '<button type="button" data-np-filter="' + key + '" aria-pressed="' + (on ? 'true' : 'false') + '" class="px-4 rounded-full text-xs font-semibold transition" style="min-height:44px;'
        + (on ? 'background:#C84F00;color:#fff;border:1px solid #C84F00;' : 'border:1px solid rgba(15,23,42,0.15);') + '"><i class="fas ' + icon + ' mr-1.5"></i>' + words + '</button>';
    };
    f.innerHTML = '<button type="button" data-np-scan class="px-4 rounded-full text-xs font-semibold" style="' + BTN + 'min-height:44px;"><i class="fas fa-qrcode mr-1.5"></i>Scan a badge to connect</button>'
      + (me.event_day ? chip('here', NP.filters.here, 'fa-location-dot', 'Here today') : '')
      + (me.hosted_count ? chip('hosted', NP.filters.hosted, 'fa-handshake', 'Hosted Buyers') : '');
  }
  function ask() {
    var input = $('np-ask'), out = $('np-ask-out');
    var q = (input && input.value || '').trim();
    if (!out) return;
    out.classList.remove('hidden');
    if (q.length < 4) { out.innerHTML = '<p class="text-xs" style="color:#B42318;">Tell us in a few words who you would like to meet.</p>'; return; }
    out.innerHTML = '<p class="text-xs text-gray-400"><i class="fas fa-spinner fa-spin mr-1"></i>Looking...</p>';
    req('POST', '/api/net/concierge', { q: q }).then(function (j) {
      if (j.error) { out.innerHTML = '<p class="text-xs" style="color:#B42318;">' + h(j.error) + '</p>'; return; }
      var u = j.understood || {};
      var looked = [].concat(u.goals || [], u.roles || [], u.industries || [], u.keywords || [], u.city ? [u.city] : []).slice(0, 8);
      var people = j.people || [];
      call('rememberViewTokens', people);
      var head = '<p class="text-[11px] text-gray-500 mb-2">' + (looked.length ? 'Looked for: ' + looked.map(h).join(', ') : 'Could not tell who to look for. Try naming a role, a sector or a topic.') + '</p>';
      if (!people.length) { out.innerHTML = head + (looked.length ? '<p class="text-sm text-gray-400">Nobody matches that yet. Try fewer words, or the directory’s filters.</p>' : ''); return; }
      out.innerHTML = head + '<div class="grid grid-cols-1 md:grid-cols-2 gap-3">' + people.map(function (p) {
        var avatar = '';
        try { avatar = getAvatarUrl(p.email, p.name, 96, p.avatar_url); } catch (e) { avatar = ''; }
        return '<div class="glass rounded-xl p-4"><div class="flex items-start gap-3">'
          + (avatar ? '<img src="' + h(avatar) + '" alt="" class="w-11 h-11 rounded-full object-cover shrink-0">' : '')
          + '<div class="flex-1 min-w-0"><button type="button" data-np-open="' + Number(p.id) + '" class="font-semibold text-sm text-left flex items-center" style="min-height:44px;">' + h(p.name) + '</button>'
          + '<p class="text-xs text-gray-400 truncate">' + h([p.job_title, p.company].filter(Boolean).join(' · ')) + '</p>'
          + (p.why ? '<p class="text-[11px] mt-1" style="color:#C2410C;">' + h(p.why) + '</p>' : '') + '</div></div>'
          + '<div class="flex gap-2 mt-3"><button type="button" data-np-open="' + Number(p.id) + '" class="flex-1 py-2 rounded-lg text-xs font-medium glass" style="min-height:44px;">Profile</button>'
          + (NP.me && NP.me.ready ? interestButton(p.id, false) : '')
          + '<button type="button" data-act="connect" data-gate="1" data-id="' + Number(p.id) + '" data-name="' + h(p.name) + '" class="flex-1 py-2 rounded-lg text-xs font-medium bg-primary-600/20 text-primary-300" style="min-height:44px;">Connect</button></div></div>';
      }).join('') + '</div>' + (j.limited ? '<p class="text-[11px] text-gray-500 mt-2">A Delegate, Academic or VIP pass shows everyone who matches.</p>' : '');
    });
  }

  // ---------- Home ----------
  function home() {
    var host = slot('net-plus-home', 'waiting-card', true, 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 hidden');
    if (!host) return;
    if (!user()) { host.classList.add('hidden'); return; }
    loadMe().then(function (me) {
      if (!me) { host.classList.add('hidden'); return; }
      var liked = Number(me.liked_me || 0);
      if (!liked && !me.event_day) { host.classList.add('hidden'); host.innerHTML = ''; return; }
      var title = liked ? (liked === 1 ? 'Someone would like to meet you' : liked + ' people would like to meet you') : 'Meeting people today?';
      var text = liked
        ? 'They tapped Interested on you. Their names show when you tap Interested on them too, and then you are connected. Look through the people suggested for you.'
        : 'Scan someone’s badge to connect on the spot, and see who is here today in Network.';
      var zone = me.zone && me.zone.on && me.event_day ? '<p class="text-xs text-gray-400 mt-2" style="grid-column:1 / -1;"><i class="fas fa-location-dot mr-1"></i>Accepted meetings get a table at the ' + h(me.zone.where) + '.</p>' : '';
      host.innerHTML = '<div class="glass ap-card rounded-2xl p-5 border border-primary-500/40 flex items-start gap-4">'
        + '<div class="w-12 h-12 rounded-xl bg-primary-500/15 flex items-center justify-center shrink-0"><i class="fas ' + (liked ? 'fa-star' : 'fa-qrcode') + ' text-xl text-primary-400"></i></div>'
        + '<div class="ap-card-body flex-1 min-w-0"><h3 class="font-semibold">' + h(title) + '</h3><p class="text-sm text-gray-400 mt-1">' + h(text) + '</p>'
        + '<div class="flex flex-wrap gap-2 mt-3" style="grid-column:1 / -1;">'
        + (liked ? '<button type="button" data-np-go="networking" class="px-4 rounded-xl text-sm font-semibold" style="' + BTN + '">See who to meet</button>' : '')
        + (me.event_day ? '<button type="button" data-np-scan class="px-4 rounded-xl text-sm font-semibold" style="' + (liked ? 'min-height:44px;border:1px solid #C84F00;color:#C84F00;background:transparent;' : BTN) + '"><i class="fas fa-qrcode mr-1.5"></i>Scan a badge</button>' : '')
        + '</div>' + zone + '</div></div>';
      host.classList.remove('hidden');
    });
  }

  // ---------- Inbox: withdraw, and your contacts ----------
  window.withdrawConnection = function (id) {
    if (!window.confirm('Withdraw this request? It goes from their list, and you cannot ask them again.')) return;
    req('POST', '/api/connections/' + Number(id) + '/withdraw').then(function (j) {
      if (j.error) { toast(j.error, 'error'); return; }
      toast('Withdrawn.', 'success');
      call('loadConnections');
    });
  };
  function inbox() {
    var list = $('inbox-connections');
    if (!list || !user() || $('np-contacts')) return;
    var bar = document.createElement('div');
    bar.id = 'np-contacts';
    bar.className = 'glass rounded-xl p-4 mb-3 flex flex-wrap items-center gap-2';
    bar.innerHTML = '<p class="text-sm flex-1 min-w-[12rem]"><i class="fas fa-address-book mr-2 text-primary-400"></i>Keep the people you connected with or met</p>'
      + '<a href="/api/net/contacts?format=vcf' + APPEV + '" download class="px-4 rounded-xl text-xs font-semibold inline-flex items-center no-underline" style="' + BTN + '">To my phone</a>'
      + '<a href="/api/net/contacts?format=csv' + APPEV + '" download class="px-4 rounded-xl text-xs font-semibold inline-flex items-center no-underline" style="min-height:44px;border:1px solid #C84F00;color:#C84F00;">As a spreadsheet</a>'
      + '<p class="text-[11px] text-gray-500 w-full">Names, designations, organisations and LinkedIn. Never anyone’s email or mobile.</p>';
    list.parentNode.insertBefore(bar, list);
  }

  // ---------- the meeting form: the Meeting Zone ----------
  function meetingForm() {
    var loc = $('meeting-location');
    if (!loc) return;
    loadMe().then(function (me) {
      var sel = $('np-where'), note = $('np-where-note');
      var zone = me && me.zone && me.zone.on;
      if (!zone) {
        if (sel) sel.remove(); if (note) note.remove();
        loc.classList.remove('hidden');
        if (/^meeting zone/i.test(loc.value)) loc.value = '';
        return;
      }
      if (!sel) {
        sel = document.createElement('select');
        sel.id = 'np-where';
        sel.setAttribute('aria-label', 'Where');
        sel.className = 'w-full px-4 py-3 rounded-xl text-sm';
        sel.innerHTML = '<option value="zone">At the Meeting Zone (you get a table)</option><option value="other">Somewhere else</option>';
        note = document.createElement('p');
        note.id = 'np-where-note';
        note.className = 'text-[11px] text-gray-500 -mt-2';
        loc.parentNode.insertBefore(sel, loc);
        loc.parentNode.insertBefore(note, loc);
        sel.addEventListener('change', syncWhere);
      }
      note.textContent = 'When they accept, you both get a table number at the ' + me.zone.where + '.';
      sel.value = loc.value && !/^meeting zone/i.test(loc.value) ? 'other' : 'zone';
      syncWhere();
    });
  }
  function syncWhere() {
    var sel = $('np-where'), loc = $('meeting-location'), note = $('np-where-note');
    if (!sel || !loc) return;
    if (sel.value === 'zone') { loc.value = 'Meeting Zone'; loc.classList.add('hidden'); if (note) note.classList.remove('hidden'); }
    else { if (/^meeting zone/i.test(loc.value)) loc.value = ''; loc.classList.remove('hidden'); if (note) note.classList.add('hidden'); loc.focus(); }
  }

  // ---------- Scan a badge ----------
  var cam = { stream: null, det: null, js: !('BarcodeDetector' in window), cv: null, cx: null, busy: false, last: '', lastAt: 0 };
  function stopCamera() {
    if (cam.stream) { try { cam.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { /* gone */ } }
    cam.stream = null; cam.busy = false;
  }
  function needJsQR() {
    if (typeof window.jsQR === 'function') return Promise.resolve(true);
    return new Promise(function (ok) {
      var s = document.createElement('script');
      s.src = '/js/vendor/jsQR.js?v=20261029';
      s.onload = function () { ok(typeof window.jsQR === 'function'); };
      s.onerror = function () { ok(false); };
      document.head.appendChild(s);
    });
  }
  function scan() {
    if (!user()) return;
    var host = sheet('np-scan');
    host.querySelector('.np-body').innerHTML = '<h3 class="font-bold text-lg">Scan a badge to connect</h3>'
      + '<p class="text-xs text-gray-400 mt-1 mb-3">Point the camera at the QR code on their badge or their phone. You are connected at once, and they are told by email.</p>'
      + '<div class="relative rounded-xl overflow-hidden" style="background:#0E1030;aspect-ratio:1/1;"><video id="np-video" playsinline muted style="width:100%;height:100%;object-fit:cover;"></video>'
      + '<div style="position:absolute;inset:18%;border:3px solid rgba(255,255,255,0.85);border-radius:16px;"></div></div>'
      + '<p id="np-scan-msg" class="text-sm mt-3 min-h-[1.5rem]" role="status"></p>'
      + '<div id="np-scan-res"></div>';
    startCamera();
  }
  function scanMsg(t, bad) { var m = $('np-scan-msg'); if (m) { m.textContent = t || ''; m.style.color = bad ? '#B42318' : ''; } }
  function startCamera() {
    var v = $('np-video');
    if (!v) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { scanMsg('This browser cannot use the camera here.', true); return; }
    (cam.js ? needJsQR() : Promise.resolve(true)).then(function (ok) {
      if (!ok) { scanMsg('This browser cannot scan in the page.', true); return; }
      return navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then(function (s) {
        if (!$('np-scan')) { s.getTracks().forEach(function (t) { t.stop(); }); return; }
        cam.stream = s; v.srcObject = s;
        var p = v.play && v.play(); if (p && p.catch) p.catch(function () {});
        loop();
      });
    }).catch(function () { scanMsg('The camera is blocked. Allow it for this site and try again.', true); });
  }
  function readFrame(v) {
    if (!cam.js) {
      if (!cam.det) cam.det = new window.BarcodeDetector({ formats: ['qr_code'] });
      return cam.det.detect(v).then(function (codes) { return codes && codes.length ? (codes[0].rawValue || '') : null; })
        .catch(function () { cam.js = true; return needJsQR().then(function () { return readJs(v); }); });
    }
    return Promise.resolve(readJs(v));
  }
  function readJs(v) {
    if (typeof window.jsQR !== 'function' || !v.videoWidth) return null;
    if (!cam.cv) { cam.cv = document.createElement('canvas'); cam.cx = cam.cv.getContext('2d', { willReadFrequently: true }); }
    var scale = Math.min(1, 640 / v.videoWidth), w = Math.round(v.videoWidth * scale), hh = Math.round(v.videoHeight * scale);
    cam.cv.width = w; cam.cv.height = hh;
    cam.cx.drawImage(v, 0, 0, w, hh);
    var code = window.jsQR(cam.cx.getImageData(0, 0, w, hh).data, w, hh, { inversionAttempts: 'dontInvert' });
    return code && code.data ? code.data : null;
  }
  function loop() {
    var v = $('np-video');
    if (!cam.stream || !v) return;
    if (cam.busy || document.visibilityState === 'hidden' || !v.videoWidth) { setTimeout(loop, 250); return; }
    readFrame(v).then(function (raw) { if (raw) found(raw); }).catch(function () {}).then(function () { setTimeout(loop, 200); });
  }
  function found(raw) {
    raw = String(raw || '');
    if (!/\/verify\//.test(raw)) { if (Date.now() - cam.lastAt > 3000) { cam.lastAt = Date.now(); scanMsg('That code is not a Bharat AI Innovation pass.', true); } return; }
    if (raw === cam.last && Date.now() - cam.lastAt < 5000) return;
    cam.last = raw; cam.lastAt = Date.now(); cam.busy = true;
    scanMsg('Connecting...');
    req('POST', '/api/net/scan', { token: raw }).then(function (j) {
      var res = $('np-scan-res');
      if (j.error) { scanMsg(j.error, true); setTimeout(function () { cam.busy = false; }, 1500); return; }
      var p = j.person || {};
      scanMsg('');
      if (res) res.innerHTML = '<div class="glass rounded-xl p-4 mt-1"><p class="font-semibold text-sm"><i class="fas fa-check-circle mr-1.5" style="color:#1FA45A;"></i>' + (j.already ? 'Already connected with ' : 'Connected with ') + h(p.name) + '</p>'
        + '<p class="text-xs text-gray-400 mt-0.5">' + h([p.job_title, p.company].filter(Boolean).join(', ')) + '</p>'
        + '<div class="flex gap-2 mt-3"><button type="button" data-np-hello="' + Number(p.id) + '" data-name="' + h(p.name) + '" data-company="' + h(p.company || '') + '" class="flex-1 rounded-xl text-sm font-semibold" style="' + BTN + '">Say hello</button>'
        + '<button type="button" data-np-again class="flex-1 rounded-xl text-sm font-semibold" style="min-height:44px;border:1px solid #C84F00;color:#C84F00;">Scan another</button></div></div>';
      call('loadConnections');
    });
  }

  // ---------- one listener for every button above ----------
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target : null;
    if (!t) return;
    var b;
    if ((b = t.closest('[data-np-int]'))) { e.preventDefault(); tapInterest(b.getAttribute('data-np-int')); return; }
    if ((b = t.closest('[data-np-safety]'))) { safety(b.getAttribute('data-np-safety'), b.getAttribute('data-name')); return; }
    if ((b = t.closest('[data-np-block]'))) { doBlock(b.getAttribute('data-np-block')); return; }
    if ((b = t.closest('[data-np-report]'))) { doReport(b.getAttribute('data-np-report')); return; }
    if ((b = t.closest('[data-np-scan]'))) { scan(); return; }
    if ((b = t.closest('[data-np-again]'))) { var r = $('np-scan-res'); if (r) r.innerHTML = ''; cam.busy = false; cam.last = ''; scanMsg(''); return; }
    if ((b = t.closest('[data-np-hello]'))) {
      var id = Number(b.getAttribute('data-np-hello')), nm = b.getAttribute('data-name') || '', co = b.getAttribute('data-company') || '';
      closeSheet($('np-scan')); closeSheet($('np-match'));
      call('openChat', id, nm, co);
      return;
    }
    if ((b = t.closest('[data-np-meet]'))) { closeSheet($('np-match')); call('openMeetingModal', Number(b.getAttribute('data-np-meet'))); return; }
    if ((b = t.closest('[data-np-open]'))) { call('viewProfile', Number(b.getAttribute('data-np-open'))); return; }
    if ((b = t.closest('[data-np-eg]'))) { var i = $('np-ask'); if (i) { i.value = b.getAttribute('data-np-eg'); ask(); } return; }
    if ((b = t.closest('[data-np-go]'))) { call('switchTab', b.getAttribute('data-np-go')); return; }
    if ((b = t.closest('[data-np-filter]'))) {
      var k = b.getAttribute('data-np-filter');
      NP.filters[k] = !NP.filters[k];
      if (NP.me) tools(NP.me);
      call('loadAttendees');
    }
  });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden' && cam.stream && !$('np-scan')) stopCamera(); });

  window.NetPlus = { profile: profile, grid: grid, qs: qs, home: home, inbox: inbox, connected: connected, meetingForm: meetingForm, scan: scan, safety: safety, refresh: function () { return loadMe(true); }, _state: NP };
  // /app.js may have drawn Home and the directory before this file arrived.
  if (user()) { home(); if ($('attendee-grid') && $('attendee-grid').children.length) grid(); }
})();
