/* AI Agent Summit 2027: site behaviour (no dependencies) */
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EVENT_START = new Date('2027-04-16T09:00:00+05:30').getTime();
  var EVENT_END = new Date('2027-04-16T19:00:00+05:30').getTime();

  /* ---------- Mobile nav ---------- */
  var nav = document.querySelector('.nav');
  var toggle = document.querySelector('.nav-toggle');
  if (nav && toggle) {
    var setOpen = function (open) {
      nav.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    toggle.addEventListener('click', function () { setOpen(!nav.classList.contains('open')); });
    nav.querySelectorAll('.nav-links a').forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { setOpen(false); toggle.focus(); }
    });
  }

  /* ---------- Reveal on scroll (IntersectionObserver, no scroll listeners) ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Countdown to 9:00 IST, 16 April 2027 ---------- */
  var cd = document.querySelector('[data-countdown]');
  if (cd) {
    var dEl = cd.querySelector('[data-d]');
    var hEl = cd.querySelector('[data-h]');
    var mEl = cd.querySelector('[data-m]');
    var label = document.querySelector('[data-countdown-label]');
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var paint = function () {
      var now = Date.now();
      if (now >= EVENT_START) {
        cd.hidden = true;
        if (label) label.textContent = now <= EVENT_END ? 'Happening today at WTC Mumbai' : 'Thank you for joining us';
        return false;
      }
      var s = Math.floor((EVENT_START - now) / 1000);
      dEl.textContent = Math.floor(s / 86400);
      hEl.textContent = pad(Math.floor((s % 86400) / 3600));
      mEl.textContent = pad(Math.floor((s % 3600) / 60));
      return true;
    };
    if (paint()) setInterval(paint, 20000);
  }

  // Calls back with true when the element is on screen, false when it leaves (always true without IntersectionObserver).
  var watchOnScreen = function (el, cb) {
    if (!('IntersectionObserver' in window)) { cb(true); return; }
    new IntersectionObserver(function (en) { cb(en[0].isIntersecting); }, { threshold: 0.15 }).observe(el);
  };
  var whenLoaded = function (fn) { if (document.readyState === 'complete') fn(); else window.addEventListener('load', fn); };
  var loadImg = function (img) {
    var src = img && img.getAttribute('data-src');
    if (src) { img.src = src; img.removeAttribute('data-src'); }
  };

  /* ---------- Hero test, A ("Arena") against C ("Signal"), from 27 Nov 2026 ----------
     The home page's head script gives each visitor one hero, half each. This counts each visitor
     once per step: saw the home page; clicked Apply to showcase or Get a pass there; finished a
     showcase application or a pass form on this site later. Only the hero and the step are sent,
     and the server keeps day totals. Preview links (?hero=) and automated browsers are not counted. */
  var heroTest = (function () {
    try {
      if (navigator.webdriver || localStorage.getItem('aas_hero_off')) return null;
      var v = localStorage.getItem('aas_hero');
      return v === 'a' || v === 'c' ? v : null;
    } catch (e) { return null; }
  })();
  var heroSend = function (step, beacon) {
    var body = JSON.stringify({ v: heroTest, e: step });
    if (beacon && navigator.sendBeacon && navigator.sendBeacon('/api/summit/hero-test', body)) return;
    return fetch('/api/summit/hero-test', { method: 'POST', body: body, keepalive: true })
      .then(function (r) { return r.status === 204; }).catch(function () { return false; });
  };
  // The visit is marked counted only once the server kept it (204); every later step counts
  // only for a visitor whose visit was counted, so the share of visitors who clicked stays true.
  var heroCount = function (step) {
    if (!heroTest) return;
    try {
      var key = 'aas_hero_' + step;
      if (localStorage.getItem(key)) return;
      if (step === 'seen') {
        heroSend(step, false).then(function (ok) { if (ok) { try { localStorage.setItem(key, '1'); } catch (e) {} } });
        return;
      }
      if (!localStorage.getItem('aas_hero_seen')) return;
      localStorage.setItem(key, '1');
      heroSend(step, true);
    } catch (e) {}
  };
  // A finished form: a showcase application (AAS27-A...) or a pass (AAS27-<number>), not a repeat.
  var heroDone = function (out) {
    var r = String((out && out.reference) || '');
    if (!out || out.already) return;
    if (/^AAS27-A\d+$/.test(r)) heroCount('applied');
    else if (/^AAS27-\d+$/.test(r)) heroCount('registered');
  };
  if (heroTest && document.querySelector('.hero-arena')) {
    heroCount('seen');
    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest && e.target.closest('a[href]');
      if (!a) return;
      var path = a.pathname || '';
      if (/\/ai-agent-summit\/showcase\/?$/.test(path)) { heroCount('cta'); heroCount('apply'); }
      else if (/\/ai-agent-summit\/attend\/?$/.test(path)) { heroCount('cta'); heroCount('pass'); }
    });
  }

  /* ---------- Home hero: one stage photo after another, every seven seconds (27 Nov 2026) ----------
     The first photo is in the page; each next one loads a slide ahead. Off screen or in a
     hidden tab nothing changes, and with reduced motion the first photo stays. */
  // A slide marked data-wide is too busy at phone size, so phones skip it.
  var arenaNarrow = window.matchMedia && window.matchMedia('(max-width: 640px)').matches;
  var arenaSlides = [].filter.call(document.querySelectorAll('.arena-slide'), function (s) { return !(arenaNarrow && s.hasAttribute('data-wide')); });
  if (arenaSlides.length > 1 && !reduceMotion) {
    var arenaCap = document.querySelector('.arena-cap');
    var arenaCur = 0, arenaOn = true, arenaTimer = null;
    var arenaLoad = function (s) {
      s.querySelectorAll('img[data-src]').forEach(function (i) { i.src = i.getAttribute('data-src'); i.removeAttribute('data-src'); });
    };
    var arenaNext = function () {
      var prev = arenaSlides[arenaCur];
      arenaCur = (arenaCur + 1) % arenaSlides.length;
      var s = arenaSlides[arenaCur];
      arenaLoad(arenaSlides[(arenaCur + 1) % arenaSlides.length]);
      prev.classList.remove('is-on'); prev.classList.add('is-out');
      s.classList.remove('is-out'); s.classList.add('is-on');
      setTimeout(function () { prev.classList.remove('is-out'); }, 1800);
      if (arenaCap) arenaCap.textContent = s.getAttribute('data-cap');
    };
    var arenaTick = function () { arenaTimer = setTimeout(function () { if (arenaOn && !document.hidden) arenaNext(); arenaTick(); }, 7000); };
    whenLoaded(function () { arenaLoad(arenaSlides[1]); arenaTick(); });
    watchOnScreen(document.querySelector('.hero-arena'), function (on) { arenaOn = on; });
  }

  /* ---------- Home: the menu sits clear over the hero photo until the page scrolls (27 Nov 2026) ---------- */
  if (nav && document.querySelector('.hero-arena')) {
    var clearNav = function () { nav.classList.toggle('is-clear', window.scrollY < 24); };
    clearNav();
    window.addEventListener('scroll', clearNav, { passive: true });
  }

  /* ---------- Agent card (beside the stage photo in "What a selected company gets") ----------
     The page arrives with the first example finished, so nothing flashes; the script
     holds it, then plays the next example step by step. The clock counts down a
     seven-minute demo, the way the timer on stage does. */
  var run = document.querySelector('[data-run]');
  if (run) {
    var cases = run.querySelectorAll('.run-case');
    var tabs = run.querySelectorAll('.run-tabs button');
    var clockEl = run.querySelector('[data-run-clock]');
    var ci = 0, si = 0, runTimer = null, runVisible = false, left = 7 * 60;
    var stepsOf = function (c) { return c.querySelectorAll('.run-steps li'); };
    var resetCase = function (c) {
      stepsOf(c).forEach(function (li) { li.classList.remove('doing', 'ok'); });
      c.querySelector('.run-out').classList.remove('on');
    };
    var finishCase = function (c) {
      stepsOf(c).forEach(function (li) { li.classList.remove('doing'); li.classList.add('ok'); });
      c.querySelector('.run-out').classList.add('on');
    };
    var showCase = function (n) {
      cases.forEach(function (c, i) { c.classList.toggle('is-on', i === n); c.setAttribute('aria-hidden', i === n ? 'false' : 'true'); });
      tabs.forEach(function (t, i) { t.setAttribute('aria-pressed', i === n ? 'true' : 'false'); });
      ci = n;
    };
    var step = function () {
      runTimer = null;
      if (!runVisible || document.hidden) return;
      var c = cases[ci], steps = stepsOf(c);
      if (si < steps.length) {
        if (si > 0) { steps[si - 1].classList.remove('doing'); steps[si - 1].classList.add('ok'); }
        steps[si].classList.add('doing');
        si++;
        runTimer = setTimeout(step, 1000 + Math.round(Math.random() * 600));
        return;
      }
      if (si === steps.length) { finishCase(c); si++; runTimer = setTimeout(step, 3600); return; }
      var n = (ci + 1) % cases.length;
      resetCase(cases[n]); showCase(n); si = 0;
      runTimer = setTimeout(step, 650);
    };
    var resume = function (delay) { if (!runTimer && runVisible && !document.hidden) runTimer = setTimeout(step, delay); };

    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () {
        if (runTimer) { clearTimeout(runTimer); runTimer = null; }
        if (reduceMotion) { showCase(i); return; }
        resetCase(cases[i]); showCase(i); si = 0;
        resume(350);
      });
    });

    if (!reduceMotion) {
      finishCase(cases[0]);
      si = stepsOf(cases[0]).length + 1; // the first example is shown finished: hold it, then move on
      run.classList.add('is-live');
      watchOnScreen(run, function (on) { runVisible = on; if (on) resume(2600); });
      document.addEventListener('visibilitychange', function () { if (!document.hidden) resume(400); });
      setInterval(function () {
        if (!runVisible || document.hidden) return;
        left = left > 0 ? left - 1 : 7 * 60;
        var m = Math.floor(left / 60), s = left % 60;
        clockEl.textContent = '0' + m + ':' + (s < 10 ? '0' : '') + s;
      }, 1000);
    }
  }

  /* ---------- Networking app: five steps, the phone plays each one ----------
     As with the hero photos, the bar under the current step is a CSS animation and its end
     moves to the next step, so pausing the animation pauses the tour. */
  var appSteps = document.querySelector('[data-app-steps]');
  var appScreen = document.querySelector('[data-app-screen]');
  if (appSteps && appScreen) {
    var aBtns = appSteps.querySelectorAll('button');
    var aNow = document.querySelector('[data-app-now]');
    var aCur = 0, aVisible = true;
    var aGo = function (n) {
      n = (n + aBtns.length) % aBtns.length;
      aBtns.forEach(function (b, i) { b.classList.toggle('is-on', i === n); b.setAttribute('aria-pressed', i === n ? 'true' : 'false'); });
      appScreen.setAttribute('data-step', String(n + 1));
      if (aNow) aNow.textContent = 'Step ' + (n + 1) + ' of ' + aBtns.length + ': ' + aBtns[n].querySelector('b').firstChild.textContent.trim();
      aCur = n;
    };
    aBtns.forEach(function (b, i) { b.addEventListener('click', function () { aGo(i); }); });
    appSteps.addEventListener('animationend', function (e) { if (e.animationName === 'app-fill') aGo(aCur + 1); });
    var aSync = function () { appSteps.classList.toggle('is-paused', !aVisible || document.hidden); };
    watchOnScreen(appScreen, function (on) { aVisible = on; aSync(); });
    document.addEventListener('visibilitychange', aSync);
  }

  /* ---------- Five kinds of agent: each drawing plays its items in order, holds, and plays again ----------
     Items carry data-s; the container carries data-seq (data-tick = ms between items).
     Items are only hidden once a play begins, so without the script, or with reduced motion,
     every drawing simply shows its finished state. */
  document.querySelectorAll('[data-seq]').forEach(function (root) {
    if (reduceMotion) return;
    var items = root.querySelectorAll('[data-s]');
    var gap = parseInt(root.getAttribute('data-tick'), 10) || 900;
    var k = 0, t = null, visible = false, started = false;
    var next = function () {
      t = null;
      if (!visible || document.hidden) return;
      if (k < items.length) { items[k].classList.add('on'); k++; t = setTimeout(next, gap); return; }
      root.classList.add('done');
      t = setTimeout(function () {
        // Fade the whole drawing out, clear it without transitions, fade the empty frame back, play again.
        root.classList.add('fade');
        t = setTimeout(function () {
          root.classList.add('snap');
          items.forEach(function (el) { el.classList.remove('on'); });
          root.classList.remove('done');
          void root.offsetWidth;
          root.classList.remove('snap', 'fade');
          k = 0;
          t = setTimeout(next, 500);
        }, 320);
      }, 5200);
    };
    watchOnScreen(root, function (on) {
      visible = on;
      root.classList.toggle('live', on);
      if (on && !started) {
        // Clear the finished drawing at once (no fade) as it comes into view, then play it.
        started = true;
        root.classList.add('snap', 'seq');
        void root.offsetWidth;
        root.classList.remove('snap');
        t = setTimeout(next, 250);
        return;
      }
      if (on && !t) t = setTimeout(next, 250);
    });
    document.addEventListener('visibilitychange', function () { if (!document.hidden && visible && !t) t = setTimeout(next, 250); });
  });

  /* ---------- Forms ---------- */
  var params = new URLSearchParams(window.location.search);

  document.querySelectorAll('form[data-endpoint]').forEach(function (form) {
    var endpoint = form.getAttribute('data-endpoint');
    var statusEl = form.querySelector('.form-status');
    var submit = form.querySelector('button[type="submit"]');
    var success = document.getElementById(form.getAttribute('data-success'));

    // Preselect from the URL, e.g. /showcase?package=growth or /attend?pass=buyer
    ['package', 'pass', 'kind', 'tier'].forEach(function (name) {
      var val = params.get(name);
      if (!val || !/^[a-z0-9-]{1,40}$/i.test(val)) return;
      var radio = form.querySelector('input[type="radio"][name="' + name + '"][value="' + val + '"]');
      if (radio) { radio.checked = true; return; }
      var sel = form.querySelector('select[name="' + name + '"]');
      if (sel && sel.querySelector('option[value="' + val + '"]')) sel.value = val;
    });

    // A field that belongs to one choice, e.g. data-when="package=custom": shown, enabled
    // and required only while that choice is picked (a disabled field is not sent).
    var whens = form.querySelectorAll('[data-when]');
    var syncWhen = function () {
      whens.forEach(function (box) {
        var kv = box.getAttribute('data-when').split('=');
        var picked = form.querySelector('input[name="' + kv[0] + '"]:checked');
        var on = !!picked && picked.value === kv[1];
        box.hidden = !on;
        box.querySelectorAll('input, select, textarea').forEach(function (el) { el.disabled = !on; el.required = on; });
      });
    };
    if (whens.length) { form.addEventListener('change', syncWhen); syncWhen(); }

    form.querySelectorAll('textarea[maxlength]').forEach(function (ta) {
      var c = ta.parentNode.querySelector('.counter');
      if (!c) return;
      var max = ta.getAttribute('maxlength');
      var upd = function () { c.textContent = ta.value.length + ' / ' + max; };
      ta.addEventListener('input', upd); upd();
    });

    form.addEventListener('input', function (e) {
      var f = e.target.closest('.field');
      if (f) f.classList.remove('invalid');
    });
    form.addEventListener('change', function (e) {
      var f = e.target.closest('.field');
      if (f) f.classList.remove('invalid');
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      form.querySelectorAll('.field.invalid').forEach(function (f) { f.classList.remove('invalid'); });
      if (statusEl) { statusEl.className = 'form-status'; statusEl.textContent = ''; }

      var firstBad = null;
      form.querySelectorAll('input, select, textarea').forEach(function (el) {
        if (el.closest('.hp') || el.checkValidity()) return;
        var group = el.closest('.field');
        if (group && !group.classList.contains('invalid')) showError(group, el.getAttribute('data-msg') || el.validationMessage);
        if (!firstBad) firstBad = el;
      });
      if (firstBad) {
        firstBad.focus({ preventScroll: true });
        firstBad.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
        return;
      }

      var data = {};
      new FormData(form).forEach(function (value, key) {
        if (key in data) data[key] = [].concat(data[key], value);
        else data[key] = value;
      });

      submit.setAttribute('aria-busy', 'true');
      var original = submit.innerHTML;
      submit.textContent = 'Sending';

      fetch(endpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify(data),
      })
        .then(function (res) { return res.json().catch(function () { return { ok: false, error: 'Unexpected response from the server (' + res.status + ').' }; }); })
        .then(function (out) {
          if (out && out.ok) {
            heroDone(out);
            // A paid pass: the server made the order; secure checkout opens on bharataiinnovation.com.
            if (out.pay_url) { submit.textContent = 'Opening secure checkout'; window.location.href = out.pay_url; return; }
            if (success) {
              var msg = success.querySelector('[data-msg]');
              var ref = success.querySelector('[data-ref]');
              if (msg) msg.textContent = out.message || '';
              if (ref) ref.textContent = out.reference ? 'Reference ' + out.reference : '';
              form.hidden = true;
              success.classList.add('show');
              success.setAttribute('tabindex', '-1');
              success.focus({ preventScroll: true });
              success.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
            }
            return;
          }
          var focusEl = null;
          ((out && out.errors) || []).forEach(function (er) {
            var el = form.querySelector('[name="' + er.field + '"]');
            var group = el && el.closest('.field');
            if (group) { showError(group, er.message); if (!focusEl) focusEl = el; }
          });
          if (statusEl) {
            statusEl.className = 'form-status error';
            statusEl.textContent = (out && out.error) || 'Something went wrong. Please try again.';
          }
          if (focusEl) focusEl.focus();
        })
        .catch(function () {
          if (statusEl) {
            statusEl.className = 'form-status error';
            statusEl.textContent = 'We could not reach the server. Check your connection and try again, or email register@bharataiinnovation.com.';
          }
        })
        .then(function () {
          submit.removeAttribute('aria-busy');
          submit.innerHTML = original;
        });
    });
  });

  function showError(group, message) {
    group.classList.add('invalid');
    var err = group.querySelector('.err');
    if (!err) { err = document.createElement('span'); err.className = 'err'; err.setAttribute('role', 'alert'); group.appendChild(err); }
    err.textContent = message;
  }

  /* ---------- Thanks page (target of the no-JavaScript form fallback) ---------- */
  var thanksRef = document.querySelector('[data-thanks-ref]');
  if (thanksRef) {
    var r = params.get('ref');
    if (r && /^AAS27-[A-Z]-[A-Z0-9]{6}$/.test(r)) thanksRef.textContent = 'Reference ' + r;
  }
  /* ---------- On the day (26 Nov 2026): the problem board, the voting page, the hall screen, the report ---------- */
  var getJSON = function (url) {
    return fetch(url, { headers: { accept: 'application/json' }, cache: 'no-store' }).then(function (r) { return r.json(); });
  };
  var escH = function (v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]; });
  };

  // The board shows the problems the team has published; until there are any, the examples stay.
  var board = document.querySelector('[data-board]');
  var boardList = document.querySelector('[data-board-list]');
  if (board || boardList) {
    getJSON('/api/agent-summit/problems').then(function (j) {
      var list = (j && j.problems) || [];
      if (boardList) boardList.innerHTML = list.map(function (p) { return '<option value="' + escH(String(p.text).slice(0, 190)) + '">'; }).join('');
      if (!board || !list.length) return;
      // Partner problems with a prize first (29 Nov 2026).
      list = list.slice().sort(function (x, y) { return (y.prize ? 1 : 0) - (x.prize ? 1 : 0); });
      board.innerHTML = list.map(function (p) {
        return '<article class="pcard' + (p.prize ? ' partner' : '') + '"><p class="pcard-top"><span>' + escH(p.sector) + '</span>' + (p.company ? '<em class="co">' + escH(p.company) + '</em>' : '') + '</p><p class="pcard-task">' + escH(p.text) + '</p>'
          + (p.prize ? '<p class="pcard-prize"><b>Prize</b>' + escH(p.prize) + (p.partner ? ', from ' + escH(p.partner) : '') + '</p>' : '') + '</article>';
      }).join('');
      var lede = document.querySelector('[data-board-lede]');
      if (lede) lede.textContent = list.length === 1 ? 'One problem is on the board so far. Pick it for your demo or your challenge entry.' : list.length + ' problems are on the board so far. Pick one for your demo or your challenge entry.';
    }).catch(function () { /* the examples stay */ });
  }

  // The voting page: the link from the email carries a signed token, kept on this phone so
  // the page works all day without the email. What the voter has picked survives the refresh.
  var vote = document.querySelector('[data-vote]');
  if (vote) {
    var VKEY = 'aas27-vote';
    var stateEl = vote.querySelector('[data-vote-state]');
    var slotsEl = vote.querySelector('[data-vote-slots]');
    var askEl = vote.querySelector('[data-vote-ask]');
    var tok = params.get('t');
    try {
      if (tok) { localStorage.setItem(VKEY, tok); history.replaceState(null, '', window.location.pathname); }
      else tok = localStorage.getItem(VKEY);
    } catch (e) { /* private mode: the link still works while the page is open */ }
    var picks = {};
    var shownIds = null;
    var QS = [['worked', 'Did it work?'], ['would_use', 'Would I use it?'], ['clear', 'Was it clear?']];
    var renderSlots = function (open) {
      var ids = open.map(function (s) { return s.id; }).join(',');
      if (ids === shownIds) return;
      shownIds = ids;
      slotsEl.innerHTML = open.map(function (s) {
        var mine = s.mine || {};
        return '<form class="card vote-card" data-slot="' + s.id + '" novalidate><p class="vote-co">' + escH(s.company) + '</p>' + (s.agent ? '<h2>' + escH(s.agent) + '</h2>' : '')
          + QS.map(function (q) {
            var cur = (picks[s.id] && picks[s.id][q[0]]) || mine[q[0]] || 0;
            return '<fieldset class="vote-q"><legend>' + q[1] + '</legend><div class="vote-scale">' + [1, 2, 3, 4, 5].map(function (n) {
              var id = 'v' + s.id + '-' + q[0] + '-' + n;
              return '<input type="radio" id="' + id + '" name="' + q[0] + '" value="' + n + '"' + (Number(cur) === n ? ' checked' : '') + '><label for="' + id + '">' + n + '</label>';
            }).join('') + '</div></fieldset>';
          }).join('')
          + '<div class="vote-foot"><span class="vote-hint">1 is poor, 5 is excellent</span><button type="submit" class="btn btn-primary">' + (s.mine ? 'Update my score' : 'Send my score') + '</button></div><p class="vote-msg" role="status"></p></form>';
      }).join('');
    };
    var paintVote = function () {
      if (!tok) { askEl.hidden = false; return; }
      getJSON('/api/agent-summit/vote?t=' + encodeURIComponent(tok)).then(function (j) {
        if (!j || !j.ok) {
          try { localStorage.removeItem(VKEY); } catch (e) { /* nothing kept */ }
          tok = null; shownIds = null; slotsEl.innerHTML = '';
          stateEl.innerHTML = '<p class="vote-hello">' + escH((j && j.error) || 'This voting link is not valid.') + '</p>';
          askEl.hidden = false;
          return;
        }
        askEl.hidden = true;
        var open = j.open || [];
        stateEl.innerHTML = '<p class="vote-hello">Hi ' + escH(j.name) + '. Your ' + escH(j.pass) + ' comes with a vote'
          + (j.scored ? ', and you have scored ' + j.scored + (j.scored === 1 ? ' demo' : ' demos') : '') + '.</p>'
          + (open.length ? '' : '<p class="vote-none">' + (j.ready ? 'Nothing to score right now. When a slot ends, it appears here on its own.' : 'Scoring opens on 16 April. Keep this page: the same link works all day.') + '</p>');
        renderSlots(open);
      }).catch(function () {
        stateEl.innerHTML = '<p class="vote-hello">We could not reach the server. Check your connection; this page tries again on its own.</p>';
      });
    };
    slotsEl.addEventListener('change', function (e) {
      var f = e.target.closest('[data-slot]');
      if (!f) return;
      var sid = f.getAttribute('data-slot');
      picks[sid] = picks[sid] || {};
      picks[sid][e.target.name] = Number(e.target.value);
    });
    slotsEl.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target.closest('[data-slot]');
      if (!f) return;
      var body = { t: tok, slot_id: Number(f.getAttribute('data-slot')) };
      var missing = false;
      QS.forEach(function (q) { var ch = f.querySelector('input[name="' + q[0] + '"]:checked'); if (ch) body[q[0]] = Number(ch.value); else missing = true; });
      var msg = f.querySelector('.vote-msg');
      var btn = f.querySelector('button[type="submit"]');
      if (missing) { msg.textContent = 'Give each question a score from 1 to 5.'; msg.className = 'vote-msg err'; return; }
      btn.setAttribute('aria-busy', 'true');
      fetch('/api/agent-summit/vote', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (j && j.ok) { msg.textContent = 'Saved. You can change it until scoring closes.'; msg.className = 'vote-msg ok'; btn.textContent = 'Update my score'; }
          else { msg.textContent = (j && j.error) || 'Could not save. Try again.'; msg.className = 'vote-msg err'; if (j && j.closed) { shownIds = null; paintVote(); } }
        })
        .catch(function () { msg.textContent = 'Could not reach the server. Try again.'; msg.className = 'vote-msg err'; })
        .then(function () { btn.removeAttribute('aria-busy'); });
    });
    paintVote();
    setInterval(function () { if (!document.hidden && tok) paintVote(); }, 15000);
  }

  // The hall screens: scores and Break the agent, one after the other, refreshed every 10 seconds.
  var screenEl = document.querySelector('[data-screen]');
  if (screenEl) {
    var scViews = screenEl.querySelectorAll('.sc-view');
    var scIndex = 0;
    var drawScreen = function (j) {
      var ag = (j && j.agents) || [];
      screenEl.querySelector('[data-sc-scores]').innerHTML = ag.length ? ag.map(function (a, i) {
        return '<li><span class="sc-rank">' + (i + 1) + '</span><span class="sc-name"><b>' + escH(a.agent || a.company) + '</b>' + (a.agent ? '<small>' + escH(a.company) + '</small>' : '') + '</span>'
          + '<span class="sc-bar"><i style="width:' + Math.round(a.score / 5 * 100) + '%"></i></span><span class="sc-score">' + Number(a.score).toFixed(1) + '<small>' + a.votes + ' votes</small></span></li>';
      }).join('') : '<li class="sc-empty">The first scores appear after the first slot.</li>';
      var bk = (j && j.breakers) || [];
      screenEl.querySelector('[data-sc-breakers]').innerHTML = bk.length ? bk.map(function (b, i) {
        return '<li><span class="sc-rank">' + (i + 1) + '</span><span class="sc-name"><b>' + escH(b.breaker) + '</b></span><span class="sc-score">' + b.breaks + '<small>' + (b.breaks === 1 ? 'break' : 'breaks') + '</small></span></li>';
      }).join('') : '<li class="sc-empty">No agent has been broken yet.</li>';
      screenEl.querySelector('[data-sc-recent]').innerHTML = ((j && j.recent) || []).map(function (r) {
        return '<li><b>' + escH(r.breaker) + '</b> broke <b>' + escH(r.agent) + '</b>' + (r.what ? '<span>' + escH(r.what) + '</span>' : '') + '</li>';
      }).join('');
      var vn = (j && j.voting_now) || [];
      screenEl.querySelector('[data-sc-now]').textContent = vn.length ? 'Scoring now: ' + vn.map(function (v) { return v.agent ? v.agent + ', ' + v.company : v.company; }).join(' · ') : '';
    };
    var pullScreen = function () { getJSON('/api/agent-summit/leaderboard').then(drawScreen).catch(function () { /* keep the last numbers */ }); };
    pullScreen();
    setInterval(pullScreen, 10000);
    setInterval(function () {
      scIndex = (scIndex + 1) % scViews.length;
      scViews.forEach(function (v, i) { v.hidden = i !== scIndex; });
    }, 20000);
  }

  // Agents of India 2027: drawn from the totals once the team has made the report public.
  var reportEl = document.querySelector('[data-report]');
  if (reportEl) {
    getJSON('/api/agent-summit/report').then(function (j) {
      if (!j || !j.published) return;
      var bars = function (title, list) {
        if (!list || !list.length) return '';
        var max = Math.max.apply(null, list.map(function (x) { return x.n; }));
        return '<section class="rp-block"><h3>' + escH(title) + '</h3><ul class="rp-bars">' + list.map(function (x) {
          return '<li><span class="rp-l">' + escH(x.label) + '</span><span class="rp-b"><i style="width:' + Math.max(4, Math.round(x.n / max * 100)) + '%"></i></span><span class="rp-n">' + x.n + '</span></li>';
        }).join('') + '</ul></section>';
      };
      var body = reportEl.querySelector('[data-report-body]');
      body.innerHTML = '<div class="rp-head"><div class="rp-num"><b>' + j.applications + '</b><span>showcase applications</span></div><div class="rp-num"><b>' + j.teams + '</b><span>AI Agent Challenge teams</span></div>'
        + '<button type="button" class="btn btn-primary" data-print>Download as PDF</button></div>'
        + '<div class="rp-grid">' + bars('What the agents do', j.categories) + bars('How far along they are', j.stages) + bars('Languages they work in', j.languages)
        + bars('Where they are built', j.cities) + bars('Team size', j.team_sizes) + bars('When the company started', j.founded) + bars('Challenge team size', j.challenge_sizes) + '</div>'
        + '<p class="fine">Totals from every showcase application and AI Agent Challenge entry received by ' + new Date(j.as_of).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
        + '. Groups smaller than ' + j.min_group + ' are left out, so no company can be picked out.</p>';
      body.hidden = false;
      reportEl.querySelector('[data-report-wait]').hidden = true;
      body.querySelector('[data-print]').addEventListener('click', function () { window.print(); });
    }).catch(function () { /* the launch note stays */ });
  }

  /* ---------- 27 Nov 2026: the early-price bar, the agent directory, the manager letter ---------- */

  // The Delegate Pass is Rs 2,499 until 31 January 2027, then Rs 3,999 (SUMMIT_EARLY_UNTIL on the
  // server). A bar at the foot of the window says so once the first screen has scrolled away, and
  // steps aside while the registration form is on screen. Closing it keeps it closed for the visit.
  var EARLY_END = new Date('2027-01-31T23:59:59+05:30').getTime();
  (function () {
    var BAR_KEY = 'aas27-dbar';
    if (Date.now() > EARLY_END || !document.querySelector('.nav') || document.body.hasAttribute('data-no-dbar')) return;
    try { if (sessionStorage.getItem(BAR_KEY)) return; } catch (e) { /* no storage: show it */ }
    var days = Math.max(1, Math.ceil((EARLY_END - Date.now()) / 86400000));
    var bar = document.createElement('div');
    bar.className = 'dbar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Early price');
    bar.innerHTML = '<p><b>Delegate Pass ₹2,499</b> until 31 January, then ₹3,999<em>' + (days === 1 ? 'Last day' : days + ' days left') + '</em></p>'
      + '<a class="btn btn-primary" href="/ai-agent-summit/attend?pass=delegate#register">Get a pass</a>'
      + '<button type="button" class="dbar-x" aria-label="Close the early price bar">×</button>';
    document.body.appendChild(bar);
    var past = false, formOn = false;
    var sync = function () { bar.classList.toggle('on', past && !formOn); };
    // The home page has two heroes under test and hides one, so take the first that is drawn.
    var top = [].filter.call(document.querySelectorAll('.hero-signal, .hero-arena, .hero, .page-head'), function (el) { return el.getClientRects().length > 0; })[0];
    if (top && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { past = !en[0].isIntersecting && en[0].boundingClientRect.top < 0; sync(); }).observe(top);
    } else { setTimeout(function () { past = true; sync(); }, 1500); }
    var form = document.querySelector('#register, #apply, [data-group-form], .updates');
    if (form && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { formOn = en[0].isIntersecting; sync(); }, { threshold: 0.05 }).observe(form);
    }
    bar.querySelector('.dbar-x').addEventListener('click', function () {
      try { sessionStorage.setItem(BAR_KEY, '1'); } catch (e) { /* closed for this page only */ }
      bar.classList.remove('on');
      setTimeout(function () { bar.remove(); }, 600);
    });
  })();

  // The agent directory: companies whose package is paid and whom the team has listed. Until the
  // first one is listed, the page's own empty state stays. ?category=finance-ops opens one filter.
  var dirEl = document.querySelector('[data-directory]');
  if (dirEl) {
    getJSON('/api/agent-summit/companies').then(function (j) {
      var list = (j && j.companies) || [];
      if (!list.length) return;
      var gridEl = dirEl.querySelector('[data-dir-grid]');
      var filtersEl = dirEl.querySelector('[data-dir-filters]');
      var countEl = dirEl.querySelector('[data-dir-count]');
      var cats = {};
      list.forEach(function (c) { var k = c.category || 'other'; cats[k] = cats[k] || { label: c.category_label || 'Something else', n: 0 }; cats[k].n++; });
      var keys = Object.keys(cats).sort(function (a, b) { return cats[b].n - cats[a].n || cats[a].label.localeCompare(cats[b].label); });
      var pick = params.get('category');
      if (!cats[pick]) pick = '';
      var weekAgo = Date.now() - 7 * 86400000;
      var card = function (c) {
        var initial = escH((c.company || c.agent || '?').trim().charAt(0).toUpperCase());
        // The logo the company sent first (1 Dec 2026), else its website's icon, else its initial.
        var logo = /^https:\/\//.test(c.logo || '') ? '<img src="' + escH(c.logo) + '" alt="" loading="lazy" width="30" height="30" data-initial="' + initial + '">'
          : c.domain ? '<img src="/api/company-logo?d=' + encodeURIComponent(c.domain) + '" alt="" loading="lazy" width="30" height="30" data-initial="' + initial + '">' : '<b>' + initial + '</b>';
        var meta = [c.city ? escH(c.city) : '', (c.languages || []).length ? escH(c.languages.join(', ')) : '', c.website ? '<a href="' + escH(c.website) + '" target="_blank" rel="noopener">' + escH(c.domain) + ' <span aria-hidden="true">↗</span></a>' : ''].filter(Boolean);
        var isNew = c.listed_at && new Date(c.listed_at).getTime() > weekAgo;
        return '<article class="acard"><div class="acard-top"><span class="acard-logo">' + logo + '</span><div><h3>' + escH(c.agent || c.company) + '</h3><p class="acard-co">' + escH(c.company) + '</p></div>'
          + (isNew ? '<span class="acard-new">New</span>' : '') + '</div>'
          + (c.category_label ? '<span class="acard-cat">' + escH(c.category_label) + '</span>' : '')
          + '<p>' + escH(c.summary) + '</p>'
          + (meta.length ? '<p class="acard-meta">' + meta.map(function (m) { return '<span>' + m + '</span>'; }).join('') + '</p>' : '') + '</article>';
      };
      var paint = function () {
        var shown = list.filter(function (c) { return !pick || (c.category || 'other') === pick; });
        filtersEl.innerHTML = '<button type="button" data-cat="" aria-pressed="' + (!pick) + '">All<span>' + list.length + '</span></button>'
          + keys.map(function (k) { return '<button type="button" data-cat="' + escH(k) + '" aria-pressed="' + (pick === k) + '">' + escH(cats[k].label) + '<span>' + cats[k].n + '</span></button>'; }).join('');
        gridEl.innerHTML = shown.map(card).join('');
        countEl.textContent = list.length === 1 ? 'One company is confirmed so far. More are added every week.' : list.length + ' companies are confirmed so far. More are added every week.';
      };
      filtersEl.addEventListener('click', function (e) {
        var b = e.target.closest('[data-cat]');
        if (!b) return;
        pick = b.getAttribute('data-cat');
        paint();
        try { history.replaceState(null, '', pick ? '?category=' + encodeURIComponent(pick) : window.location.pathname); } catch (er) { /* the filter still works */ }
      });
      // A company without a favicon gets its initial instead (error events do not bubble, so listen while capturing).
      gridEl.addEventListener('error', function (e) {
        var img = e.target;
        if (img && img.tagName === 'IMG' && img.parentNode) img.parentNode.innerHTML = '<b>' + (img.getAttribute('data-initial') || '') + '</b>';
      }, true);
      paint();
      dirEl.querySelector('[data-dir-empty]').hidden = true;
      dirEl.querySelector('[data-dir-list]').hidden = false;
    }).catch(function () { /* the empty state stays */ });
  }

  // The letter for your manager: copy it, or open it in an email, with any changes the reader made.
  var letter = document.querySelector('[data-letter]');
  if (letter) {
    var note = document.querySelector('[data-letter-note]');
    var say = function (t) { if (note) note.textContent = t; };
    var copyBtn = document.querySelector('[data-letter-copy]');
    if (copyBtn) copyBtn.addEventListener('click', function () {
      var t = letter.value;
      var fallback = function () { letter.focus(); letter.select(); say('Selected. Press Ctrl+C, or Cmd+C on a Mac, to copy it.'); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { say('Copied. Paste it into an email to your manager.'); }, fallback);
      else fallback();
    });
    var mailBtn = document.querySelector('[data-letter-mail]');
    if (mailBtn) mailBtn.addEventListener('click', function () {
      var subject = 'Request to attend AI Agent Summit 2027, WTC Mumbai, 16 April';
      window.location.href = 'mailto:?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(letter.value);
    });
  }
  /* ---------- 29 Nov 2026: group passes, agent tours ---------- */
  var inr = function (n) { return '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 }); };
  var postJSON = function (url, body) {
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', accept: 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, status: r.status, j: j }; }); });
  };
  var sayError = function (el, msg) { if (!el) return; el.textContent = msg || ''; el.className = 'form-status' + (msg ? ' error' : ''); };

  // Group passes: everyone on one booking, priced live the way the server prices it (the list
  // price today, less the tier, to the rupee; GST on the whole).
  var gform = document.querySelector('[data-group-form]');
  if (gform) {
    var gcfg = null;
    var rowsEl = gform.querySelector('[data-group-rows]');
    var sumEl = gform.querySelector('[data-group-sum]');
    var gStatus = gform.querySelector('[data-group-status]');
    var payBtn = gform.querySelector('[data-group-pay]');
    var rowN = 0;
    var renumber = function () { [].forEach.call(rowsEl.children, function (r, i) { r.querySelector('.grow-n').textContent = i + 1; }); };
    var people = function () {
      return [].map.call(rowsEl.children, function (r) {
        var o = {};
        [].forEach.call(r.querySelectorAll('input'), function (i) { o[i.getAttribute('data-k')] = i.value.trim(); });
        return o;
      }).filter(function (p) { return p.name || p.email || p.mobile; });
    };
    var passKey = function () { var x = gform.querySelector('input[name="pass"]:checked'); return x ? x.value : 'delegate'; };
    var tierFor = function (n) { return (gcfg ? gcfg.tiers : []).filter(function (t) { return n >= t.min; })[0] || null; };
    var payLabel = 'Continue to payment';
    var sum = function () {
      var n = people().length;
      if (!gcfg) { sumEl.innerHTML = '<p>Loading prices...</p>'; return; }
      if (n < gcfg.min) {
        sumEl.innerHTML = '<p>' + (n ? n + (n === 1 ? ' person' : ' people') + ' so far. ' : '') + 'Add at least ' + gcfg.min + ' people to see your price.</p>';
        payBtn.innerHTML = payLabel + ' <span class="arr" aria-hidden="true">→</span>';
        return;
      }
      var p = gcfg.prices[passKey()], t = tierFor(n);
      var unit = Math.round(p.list * (100 - t.pct) / 100), base = unit * n, tax = Math.round(base * gcfg.gst) / 100;
      var next = gcfg.tiers.filter(function (x) { return x.min > n; }).pop();
      sumEl.innerHTML = '<div class="gsum-rows">'
        + '<p><span>' + n + ' × ' + escH(p.label) + ', ' + t.pct + '% off</span><b>' + inr(unit) + ' each</b></p>'
        + '<p><span>Passes</span><b>' + inr(base) + '</b></p>'
        + '<p><span>GST ' + gcfg.gst + '%</span><b>' + inr(tax) + '</b></p>'
        + '<p class="t"><span>To pay</span><b>' + inr(base + tax) + '</b></p></div>'
        + (next ? '<p class="fine">Add ' + (next.min - n) + ' more for ' + next.pct + '% off every pass.</p>' : '');
      payBtn.innerHTML = 'Pay ' + inr(base + tax) + ' securely <span class="arr" aria-hidden="true">→</span>';
    };
    var addRow = function (focus) {
      rowN++;
      var id = 'gm' + rowN;
      var d = document.createElement('div');
      d.className = 'grow';
      d.innerHTML = '<span class="grow-n" aria-hidden="true"></span>'
        + '<div class="field"><label for="' + id + 'n">Name</label><input id="' + id + 'n" data-k="name" maxlength="120" autocomplete="off"></div>'
        + '<div class="field"><label for="' + id + 'e">Email</label><input id="' + id + 'e" data-k="email" type="email" maxlength="160" autocomplete="off"></div>'
        + '<div class="field"><label for="' + id + 'm">Mobile</label><input id="' + id + 'm" data-k="mobile" type="tel" maxlength="20" autocomplete="off"></div>'
        + '<div class="field"><label for="' + id + 't">Job title</label><input id="' + id + 't" data-k="job_title" maxlength="120" autocomplete="off"></div>'
        + '<button type="button" class="grow-x" aria-label="Remove this person">×</button>';
      rowsEl.appendChild(d);
      renumber();
      sum();
      if (focus) d.querySelector('input').focus();
    };
    for (var gi = 0; gi < 5; gi++) addRow(false);
    gform.querySelector('[data-group-add]').addEventListener('click', function () {
      if (rowsEl.children.length >= (gcfg ? gcfg.max : 50)) { sayError(gStatus, 'One booking takes up to ' + (gcfg ? gcfg.max : 50) + ' people. For more, make a second booking.'); return; }
      addRow(true);
    });
    rowsEl.addEventListener('click', function (e) {
      var x = e.target.closest('.grow-x');
      if (!x) return;
      if (rowsEl.children.length > 1) x.parentNode.remove(); else [].forEach.call(x.parentNode.querySelectorAll('input'), function (i) { i.value = ''; });
      renumber();
      sum();
    });
    rowsEl.addEventListener('input', function (e) { var r = e.target.closest('.grow'); if (r) r.classList.remove('bad'); sum(); });
    gform.addEventListener('change', function (e) { if (e.target.name === 'pass') sum(); });

    getJSON('/api/agent-summit/group').then(function (j) {
      if (!j || !j.ok) return;
      gcfg = j;
      Object.keys(j.prices).forEach(function (k) {
        var el = gform.ownerDocument.querySelector('[data-gprice="' + k + '"]');
        if (el) el.textContent = inr(j.prices[k].list);
        var note = gform.ownerDocument.querySelector('[data-gnote="' + k + '"]');
        if (note && !j.prices[k].early) note.textContent = 'per person';
      });
      if (!j.ready || !j.pay) {
        payBtn.disabled = true;
        sayError(gStatus, 'Group booking online opens shortly. Write to register@bharataiinnovation.com and we will hold your places.');
      }
      sum();
    }).catch(function () { sumEl.innerHTML = '<p>We could not load the prices. Please refresh the page.</p>'; });

    gform.addEventListener('submit', function (e) {
      e.preventDefault();
      sayError(gStatus, '');
      [].forEach.call(rowsEl.querySelectorAll('.bad'), function (r) { r.classList.remove('bad'); });
      var v = function (n) { var el = gform.querySelector('[name="' + n + '"]'); return el ? el.value.trim() : ''; };
      var list = people();
      if (!v('buyer_name') || !v('buyer_email') || !v('buyer_mobile') || !v('buyer_org')) { sayError(gStatus, 'Add your name, email, mobile and organisation under "You, the person booking".'); return; }
      if (gcfg && list.length < gcfg.min) { sayError(gStatus, 'A group booking is ' + gcfg.min + ' passes or more. Add everyone who is coming.'); return; }
      if (!gform.querySelector('[name="consent"]').checked) { sayError(gStatus, 'Please agree to the terms, the refund policy and the privacy policy to continue.'); return; }
      var body = {
        pass: passKey(), consent: 'yes', members: list,
        buyer: { name: v('buyer_name'), email: v('buyer_email'), mobile: v('buyer_mobile'), organization: v('buyer_org'), job_title: v('buyer_title') },
      };
      if (v('legal_name') || v('gstin')) body.billing = { legal_name: v('legal_name'), gstin: v('gstin'), address: v('address') };
      payBtn.disabled = true;
      postJSON('/api/agent-summit/group', body).then(function (x) {
        if (x.ok && x.j.pay_url) { location.href = x.j.pay_url; return; }
        payBtn.disabled = false;
        sayError(gStatus, x.j.error || 'We could not start the booking. Nothing was charged. Please try again.');
        if (x.j.row) {
          var filled = [].filter.call(rowsEl.children, function (r) { return [].some.call(r.querySelectorAll('input'), function (i) { return i.value.trim(); }); });
          var bad = filled[x.j.row - 1];
          if (bad) { bad.classList.add('bad'); bad.scrollIntoView({ block: 'center' }); }
        }
      }).catch(function () { payBtn.disabled = false; sayError(gStatus, 'Network error. Nothing was charged. Please try again.'); });
    });
  }

  // Theme routes: one for every kind of agent with at least two companies in the directory. The
  // ticks stay on this phone.
  var routesEl = document.querySelector('[data-routes]');
  if (routesEl) {
    var RKEY = 'aas27-routes';
    var ticks = {};
    try { ticks = JSON.parse(localStorage.getItem(RKEY) || '{}') || {}; } catch (e) { ticks = {}; }
    getJSON('/api/agent-summit/companies').then(function (j) {
      var all = (j && j.companies) || [];
      var by = {};
      all.forEach(function (c) { var k = c.category || 'other'; (by[k] = by[k] || { label: c.category_label || 'Something else', items: [] }).items.push(c); });
      var keys = Object.keys(by).filter(function (k) { return by[k].items.length >= 2; })
        .sort(function (a, b) { return by[b].items.length - by[a].items.length || by[a].label.localeCompare(by[b].label); });
      if (!keys.length) return;
      var count = function (r) { var n = r.items.filter(function (c) { return ticks[c.id]; }).length; return n + ' of ' + r.items.length + ' visited'; };
      routesEl.innerHTML = keys.map(function (k) {
        var r = by[k];
        return '<details class="troute" id="route-' + escH(k) + '"><summary><b>' + escH(r.label) + '</b><span data-route-count>' + count(r) + '</span></summary><ol>'
          + r.items.map(function (c) {
            return '<li><label class="check"><input type="checkbox" data-route-tick="' + Number(c.id) + '"' + (ticks[c.id] ? ' checked' : '') + '><span><b>' + escH(c.agent || c.company) + '</b>'
              + (c.agent ? ' <em>' + escH(c.company) + '</em>' : '') + '<small>' + escH(String(c.summary || '').slice(0, 170)) + '</small></span></label></li>';
          }).join('') + '</ol></details>';
      }).join('');
      var empty = document.querySelector('[data-routes-empty]');
      if (empty) empty.hidden = true;
      routesEl.addEventListener('change', function (e) {
        var id = e.target.getAttribute('data-route-tick');
        if (!id) return;
        if (e.target.checked) ticks[id] = 1; else delete ticks[id];
        try { localStorage.setItem(RKEY, JSON.stringify(ticks)); } catch (x) { /* ticks for this visit only */ }
        var d = e.target.closest('details'), k = d.id.replace(/^route-/, '');
        d.querySelector('[data-route-count]').textContent = count(by[k]);
      });
      var open = location.hash && document.getElementById(location.hash.slice(1));
      if (open && open.tagName === 'DETAILS') { open.open = true; open.scrollIntoView(); }
    }).catch(function () { /* the empty state stays */ });
  }

  // Guided walks: a pass holder signs in with email and mobile, then sees the walks with their
  // times and seats left, and books one. Nothing is kept on the phone.
  var tours = document.querySelector('[data-tours]');
  if (tours) {
    var signForm = tours.querySelector('[data-tours-sign]');
    var listEl = tours.querySelector('[data-tours-list]');
    var tStatus = tours.querySelector('[data-tours-status]');
    var tourTok = null, who = '';
    var showWalks = function (j) {
      signForm.hidden = true;
      listEl.hidden = false;
      if (j.ready === false || !(j.tours || []).length) {
        listEl.innerHTML = '<div class="card wnone"><h3>Hi ' + escH(who) + '</h3><p>The guided walks are not set yet. They are added as the floor plan is set, by early March: come back then, or watch your email.</p></div>';
        return;
      }
      listEl.innerHTML = '<p class="whi">Hi <b>' + escH(who) + '</b>. ' + (j.booked ? 'You are booked on the walk marked below. You can change to another walk, or cancel.' : 'Choose one walk.') + '</p><div class="wgrid">'
        + j.tours.map(function (t) {
          var full = t.seats_left <= 0 && !t.mine;
          return '<article class="wcard' + (t.mine ? ' mine' : '') + '"><p class="wtime">' + escH(t.starts_at) + ' <span>' + Number(t.minutes) + ' min</span></p><h3>' + escH(t.theme) + '</h3>'
            + '<p class="wmeta">Meet at ' + escH(t.meet_at || 'the information desk') + (t.guide ? '<br>Led by ' + escH(t.guide) : '') + '</p>'
            + '<p class="wseats">' + (t.mine ? 'You are booked' : full ? 'Full' : t.seats_left + (t.seats_left === 1 ? ' seat' : ' seats') + ' left') + '</p>'
            + (t.mine ? '<button type="button" class="btn btn-secondary" data-tour-cancel>Cancel my booking</button>'
              : full ? '' : '<button type="button" class="btn btn-primary" data-tour-book="' + Number(t.id) + '">' + (j.booked ? 'Change to this walk' : 'Book this walk') + '</button>')
            + '</article>';
        }).join('') + '</div><p class="form-status" role="alert" data-tours-err></p>';
    };
    var signedOut = function (msg) { tourTok = null; listEl.hidden = true; signForm.hidden = false; sayError(tStatus, msg); };
    signForm.addEventListener('submit', function (e) {
      e.preventDefault();
      sayError(tStatus, '');
      var btn = signForm.querySelector('button[type="submit"]');
      btn.disabled = true;
      postJSON('/api/agent-summit/tours/sign-in', { email: signForm.email.value.trim(), mobile: signForm.mobile.value.trim() }).then(function (x) {
        btn.disabled = false;
        if (!x.ok) { sayError(tStatus, x.j.error || 'We could not sign you in. Please try again.'); return; }
        tourTok = x.j.token || null;
        who = x.j.name || '';
        showWalks(x.j);
      }).catch(function () { btn.disabled = false; sayError(tStatus, 'Network error. Please try again.'); });
    });
    listEl.addEventListener('click', function (e) {
      var book = e.target.closest('[data-tour-book]'), cancel = e.target.closest('[data-tour-cancel]');
      if (!book && !cancel) return;
      if (cancel && !window.confirm('Cancel your place on this walk?')) return;
      var b = book || cancel;
      b.disabled = true;
      postJSON('/api/agent-summit/tours/book', cancel ? { t: tourTok, cancel: true } : { t: tourTok, tour_id: Number(book.getAttribute('data-tour-book')) }).then(function (x) {
        if (x.status === 401) { signedOut(x.j.error); return; }
        if (x.j.tours) showWalks(x.j);
        else b.disabled = false;
        if (!x.ok) sayError(listEl.querySelector('[data-tours-err]'), x.j.error || 'We could not book that walk. Please try again.');
      }).catch(function () { b.disabled = false; sayError(listEl.querySelector('[data-tours-err]'), 'Network error. Please try again.'); });
    });
  }

  /* ---------- 30 Nov 2026: masterclass seats ----------
     Seats left on each card and in the form, from the server. The pass holder books with the
     email and mobile on their pass and goes straight to CCAvenue. */
  var mcForm = document.querySelector('[data-mc-form]');
  if (mcForm) {
    var mcStatus = mcForm.querySelector('[data-mc-status]');
    var mcPay = mcForm.querySelector('[data-mc-pay]');
    var mcLeft = function (n) { return n <= 0 ? 'Full' : n + (n === 1 ? ' seat left' : ' seats left'); };
    getJSON('/api/agent-summit/masterclasses').then(function (j) {
      if (!j || !j.ok) return;
      (j.masterclasses || []).forEach(function (m) {
        var card = document.querySelector('[data-mc-left="' + m.key + '"]');
        if (card && j.ready) card.textContent = mcLeft(m.seats_left) + ' of ' + j.seats;
        var radio = mcForm.querySelector('input[name="masterclass"][value="' + m.key + '"]');
        var seat = mcForm.querySelector('[data-mc-seat="' + m.key + '"]');
        if (j.ready && seat) seat.textContent = (m.lead ? 'With ' + m.lead + '. ' : '') + mcLeft(m.seats_left);
        if (j.ready && radio && m.seats_left <= 0) { radio.disabled = true; if (radio.checked) radio.checked = false; }
      });
      if (!mcForm.querySelector('input[name="masterclass"]:checked')) {
        var first = mcForm.querySelector('input[name="masterclass"]:not(:disabled)');
        if (first) first.checked = true;
      }
      if (!j.ready || !j.pay) {
        mcPay.disabled = true;
        sayError(mcStatus, 'Masterclass seats open shortly. Write to register@bharataiinnovation.com and we will tell you when they open.');
      }
    }).catch(function () { /* the form still works; the server checks the seats */ });
    var pick = location.hash.match(/^#mc-(\w+)$/);
    if (pick) { var r0 = mcForm.querySelector('input[name="masterclass"][value="' + pick[1] + '"]'); if (r0) r0.checked = true; }
    document.querySelectorAll('.crit[id^="mc-"]').forEach(function (card) {
      card.addEventListener('click', function (e) {
        if (e.target.closest('a')) return;
        var r = mcForm.querySelector('input[name="masterclass"][value="' + card.id.slice(3) + '"]');
        if (r && !r.disabled) { r.checked = true; }
      });
    });
    mcForm.addEventListener('submit', function (e) {
      e.preventDefault();
      sayError(mcStatus, '');
      var v = function (n) { var el = mcForm.querySelector('[name="' + n + '"]'); return el ? el.value.trim() : ''; };
      var mc = mcForm.querySelector('input[name="masterclass"]:checked');
      if (!mc) { sayError(mcStatus, 'Choose a masterclass.'); return; }
      if (!v('email') || !v('mobile')) { sayError(mcStatus, 'Add the email and mobile on your summit pass.'); return; }
      if (!mcForm.querySelector('[name="consent"]').checked) { sayError(mcStatus, 'Please agree to the terms, the refund policy and the privacy policy to continue.'); return; }
      var body = { masterclass: mc.value, email: v('email'), mobile: v('mobile'), consent: 'yes' };
      if (v('legal_name') || v('gstin')) body.billing = { legal_name: v('legal_name'), gstin: v('gstin'), address: v('address') };
      mcPay.disabled = true;
      postJSON('/api/agent-summit/masterclass', body).then(function (x) {
        if (x.ok && x.j.pay_url) { location.href = x.j.pay_url; return; }
        mcPay.disabled = false;
        var msg = x.j.error || 'We could not start the payment. Nothing was charged. Please try again.';
        if (x.j.code === 'no_pass') { mcStatus.className = 'form-status error'; mcStatus.innerHTML = escH(msg) + ' <a class="link" href="/ai-agent-summit/attend">Get a pass</a>'; }
        else sayError(mcStatus, msg);
      }).catch(function () { mcPay.disabled = false; sayError(mcStatus, 'Network error. Nothing was charged. Please try again.'); });
    });
  }

})();
