// /partner, "Your path to business", and /exhibition, "From booth to client", as a moving story (28 Dec 2026). One buyer, the same card, travels
// through all eight steps: found in the list, met at a table, scanned at the booth, answered in the app.
//  - The words come from the eight steps already in the page. Without this file, or in an old browser,
//    those eight cards stay as they are.
//  - Every movement is a Web Animation on transform, opacity or colour, made for one step at a time and
//    thrown away after it. Nothing runs while the story is off the screen, paused, or in a hidden tab.
//  - A device that asks for less motion (the organiser's own PC does) gets each step as a finished
//    picture that fades to the next, and a button to see the full motion. The choice is remembered.
//  - The small screens are drawings with made-up job titles, never real people, so they are aria-hidden.
//  - /exhibition tells it to exhibitors (<section id="business" data-story="booth">): its own words and its own order
//    (ORDER below). It starts on the AI Marketplace, shows the Innovation Talk where /partner has the VIP Pass, and
//    the badge is scanned after the talk.
(function () {
  'use strict';
  var sec = document.getElementById('business');
  var phases = sec ? [].slice.call(sec.querySelectorAll('.bz-phase')) : [];
  if (!phases.length || !sec.animate || !window.IntersectionObserver || !window.ResizeObserver) return;

  var OUT = 'cubic-bezier(0.16,1,0.3,1)', MOVE = 'cubic-bezier(0.65,0,0.2,1)', SHEET = 'cubic-bezier(0.32,0.72,0,1)', LIN = 'linear';
  var KEY = 'bai-path-motion';
  var less = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var chosen = null;
  try { chosen = localStorage.getItem(KEY); } catch (e) { /* private window */ }
  function gentle() { return less.matches && chosen !== 'full'; }

  function make(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }
  function ico(n) { return '<i class="fas ' + n + '"></i>'; }

  // ---------- the words, read from the page ----------
  var steps = [], groups = [];
  phases.forEach(function (ph, g) {
    var h = ph.querySelector('.bz-phase-h');
    groups.push({ short: h.querySelector('.bz-phase-n').textContent, name: h.querySelector('b').textContent, line: h.querySelector('small').textContent, n: 0 });
    [].forEach.call(ph.querySelectorAll('.bz-step:not(.bz-step--cta)'), function (li) {
      groups[g].n++;
      steps.push({ g: g, h: li.querySelector('h3').textContent, p: li.querySelector('p').textContent });
    });
  });
  if (steps.length !== 8) return;
  var booth = sec.getAttribute('data-story') === 'booth';
  // Which drawing each step shows. 8 (the AI Marketplace) and 9 (the talk on stage) are only in the booth story,
  // which leaves out 2 (the email) and 5 (the VIP Pass).
  var ORDER = booth ? [8, 0, 1, 3, 9, 4, 6, 7] : [0, 1, 2, 3, 4, 5, 6, 7];

  // ---------- the drawings ----------
  function qr() {
    var n = 21, d = '', s = 7, x, y;
    function eye(cx, cy) { return x >= cx && x < cx + 7 && y >= cy && y < cy + 7; }
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) {
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      var on;
      if (eye(0, 0) || eye(14, 0) || eye(0, 14)) {
        var a = x % 14, b = y % 14, m = Math.max(Math.abs(a - 3), Math.abs(b - 3));
        on = m === 3 || m <= 1;
      } else if ((x === 7 && (y < 8 || y > 12)) || (y === 7 && (x < 8 || x > 12)) || (x === 13 && y < 8) || (y === 13 && x < 8)) on = false;
      else on = (s >> 9) % 100 < 48;
      if (on) d += 'M' + x + ' ' + y + 'h1v1h-1z';
    }
    return '<svg viewBox="0 0 21 21" shape-rendering="crispEdges"><path d="' + d + '" fill="currentColor"/></svg>';
  }
  function bar(t) { return '<div class="px-bar"><b>' + t + '</b><span>' + ico('fa-signal') + ico('fa-wifi') + '</span></div>'; }
  function who(name, sub, cls) { return '<span class="px-ava ' + (cls || '') + '">' + ico('fa-user-tie') + '</span><span class="px-who"><b>' + name + '</b><small>' + sub + '</small></span>'; }
  function letters(t) { return t.split(' ').map(function (w) { return '<span class="px-w">' + w.split('').map(function (c) { return '<i>' + c + '</i>'; }).join('') + '</span>'; }).join(' '); }
  function leaf(cls, mon, day, wk, line) { return '<div class="px-prop ' + cls + '"><div class="px-in px-leaf"><em>' + mon + '</em><b>' + day + '</b><span>' + wk + '</span><small>' + line + '</small></div></div>'; }
  function plan() {
    var o = '', i, x, y;
    for (i = 0; i < 12; i++) {
      x = 62 + (i % 4) * 86; y = 62 + Math.floor(i / 4) * 84;
      o += '<g transform="translate(' + x + ' ' + y + ')"><rect x="-32" y="-8" width="10" height="16" rx="4"/><rect x="22" y="-8" width="10" height="16" rx="4"/><circle r="17"/>' + (i === 6 ? '' : '<text y="5">' + (i + 1) + '</text>') + '</g>';
    }
    return '<svg viewBox="0 0 382 312"><rect class="px-floor" x="3" y="3" width="376" height="306" rx="22"/><g class="px-tables">' + o + '</g>'
      + '<g class="px-seat7"><rect x="202" y="138" width="10" height="16" rx="4"/><rect x="256" y="138" width="10" height="16" rx="4"/><circle cx="234" cy="146" r="17"/><text x="234" y="152">7</text></g>'
      + '<circle class="px-ring-b" cx="234" cy="146" r="42"/><circle class="px-ring" cx="234" cy="146" r="42" pathLength="100" transform="rotate(-90 234 146)"/>'
      + '<text class="px-floor-t" x="24" y="294">Meeting Zone</text></svg>'
      + '<span class="px-man px-man--you"><b>You</b></span><span class="px-man px-man--them"><b>' + ico('fa-user-tie') + '</b></span>';
  }
  var MAIL = '<svg viewBox="0 0 60 42"><rect x="1" y="1" width="58" height="40" rx="6" fill="#fff"/><path d="M3 5l27 20L57 5" fill="none" stroke="#C84F00" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var TICK = '<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="10"/><path d="M5.6 10.4l3 3 5.8-6.4" pathLength="10"/></svg>';

  var SCREENS = [
    // 1 the attendee list
    bar('10:05') + '<div class="px-head">' + ico('fa-users') + 'Networking Hub</div>'
      + '<div class="px-search">' + ico('fa-magnifying-glass') + 'Search by name, company, or title</div>'
      + '<div class="px-chips px-chips--f"><span data-k="c1">Banking</span><span data-k="c2">Data officer</span><span data-k="c3">Mumbai</span></div>'
      + '<div class="px-pile"><div class="px-card" data-k="a">' + who('Head of Digital', 'Banking &middot; Pune') + '<span class="px-go">Connect</span></div>'
      + '<div class="px-card" data-k="b">' + who('VP, Operations', 'Logistics &middot; Mumbai') + '<span class="px-go">Connect</span></div>'
      + '<div class="px-slot" data-k="low"></div>'
      + '<div class="px-card" data-k="d">' + who('Head of Procurement', 'Pharma &middot; Mumbai') + '<span class="px-go">Connect</span></div>'
      + '<div class="px-slot px-slot--top" data-k="top"></div>'
      + '<div class="px-why" data-k="why"><small>Why they are coming</small><p><b data-k="buy">Buying</b><span>Banking &amp; Financial Services</span></p></div></div>',
    // 2 a meeting
    bar('10:06') + '<div class="px-sheet" data-k="sheet"><u></u><div class="px-head">' + ico('fa-calendar-plus') + 'Schedule Meeting</div>'
      + '<div class="px-slot" data-k="slot"></div>'
      + '<div class="px-days"><i data-k="glide"></i><span>Wed 28 July</span><span>Thu 29 July</span></div>'
      + '<div class="px-slots">' + ['10:45', '11:00', '11:15', '11:30', '11:45', '12:00'].map(function (t, i) { return '<span data-k="t' + i + '"' + (i === 2 || i === 5 ? ' class="busy"' : '') + '>' + t + ' am' + (i === 2 || i === 5 ? '<s></s>' : '') + '</span>'; }).join('').replace('12:00 am', '12:00 pm') + '</div>'
      + '<div class="px-cta" data-k="cta"><span data-k="l1">' + ico('fa-calendar-check') + 'Send Meeting Request</span><span class="ok" data-k="l2">' + ico('fa-circle-check') + 'Request sent</span></div></div>',
    // 3 the email
    bar('10:12') + '<div class="px-head">' + ico('fa-envelope') + 'Email attendees</div><p class="px-lab">Suggested for you</p>'
      + [['VP, Operations', 'wants to buy AI'], ['Chief Technology Officer', 'same sector as you'], ['Head of Procurement', 'wants to buy AI']].map(function (r, i) {
        return '<div class="px-card px-card--pick" data-k="r' + i + '"><span class="px-tick">' + TICK + '</span><span class="px-who"><b>' + r[0] + '</b><small><mark>' + r[1] + '<i></i></mark></small></span></div>';
      }).join('')
      + '<div class="px-cta" data-k="cta"><span data-k="l1">' + ico('fa-paper-plane') + 'Send the email</span><span class="ok" data-k="l2">' + ico('fa-circle-check') + 'Sent</span></div>',
    // 4 the day
    '<div class="px-lock"></div>' + bar('11:15') + '<div class="px-clock" data-k="clock"><small>Wednesday, 28 July</small><b>11:15</b></div>'
      + '<div class="px-note" data-k="note"><span class="px-bell">' + ico('fa-bell') + '</span><span class="px-who"><b>Starting soon: your meeting</b><small>11:30 am &middot; Meeting Zone</small></span></div>'
      + '<div class="px-slot" data-k="slot"></div><div class="px-table" data-k="tab">' + ico('fa-location-dot') + 'Meeting Zone, Table 7</div>',
    // 5 the scan
    '<div class="px-find"></div>' + bar(booth ? '3:40' : '12:10') + '<div class="px-cam" data-k="cam"><div class="px-mini">' + qr() + '</div><span class="px-corner"></span><span class="px-corner"></span><span class="px-corner"></span><span class="px-corner"></span><i class="px-laser"></i></div>'
      + '<p class="px-off" data-k="off">' + ico('fa-wifi') + 'Works without internet</p>'
      + '<div class="px-panel" data-k="panel"><p class="px-saved">' + ico('fa-circle-check') + 'Saved to your leads.</p><div class="px-slot" data-k="slot"></div>'
      + '<div class="px-rate"><span data-k="hot">Hot<i>Hot</i></span><span>Warm</span><span>Cold</span></div><div class="px-field" data-k="txt">' + letters('Wants a pilot in Q3. Send pricing.') + '</div></div>',
    // 6 the pass
    bar('1:00') + '<div class="px-pass" data-k="pass"><small>Bharat AI Innovation</small><b>VIP Pass</b><em>28 and 29 July 2027</em>'
      + ['Networking lunch', 'VIP lounge', 'Leaders&rsquo; Evening, Day 1'].map(function (t, i) { return '<p data-k="v' + i + '"><span class="px-tick">' + TICK + '</span>' + t + '</p>'; }).join('')
      + '</div><p class="px-lab" data-k="lab">Together at lunch</p><div class="px-slot" data-k="slot"></div>',
    // 7 the leads
    bar('7:00') + '<div class="px-head">' + ico('fa-fire') + 'Lead Console</div><div class="px-chips px-chips--g"><i data-k="glide"></i><span data-k="f0">All</span><span data-k="f1">Hot leads</span><span>Warm</span></div>'
      + '<div class="px-pile"><div class="px-slot" data-k="slot"></div><div class="px-card" data-k="w1">' + who('VP, Operations', 'Logistics') + '<span class="px-heat warm">Warm</span></div>'
      + '<div class="px-card" data-k="h1">' + who('Head of Digital', 'Asked for a demo') + '<span class="px-heat">Hot</span></div></div>'
      + '<div class="px-cta px-cta--line" data-k="cta"><span>' + ico('fa-download') + 'Download leads (CSV)</span></div>',
    // 8 the talk goes on
    bar('10:20') + '<div class="px-slot" data-k="slot"></div><div class="px-chat"><p class="them" data-k="m1">Good to meet you at the booth. Can you share the pilot plan?</p>'
      + '<p class="me" data-k="m2">' + letters('Sending it today. Shall we speak on Monday?') + '</p><p class="them dots" data-k="dots"><i></i><i></i><i></i></p><p class="them last" data-k="m3">Monday works.</p></div>'
      + '<div class="px-type"><span>Type a message</span>' + ico('fa-paper-plane') + '</div>'
  ];
  // 9 the AI Marketplace: what the buyer sees, then what the exhibitor gets. 10 the talk on stage.
  if (booth) SCREENS.push(bar('9:20') + '<div class="px-head">' + ico('fa-store') + 'AI Marketplace</div>'
    + '<div class="px-search px-search--ask">' + ico('fa-magnifying-glass') + '<span class="px-ask" data-k="ask">' + letters('AI for loan checks') + '</span><span class="px-hint" data-k="hint">Search AI products</span></div>'
    + '<div class="px-pile"><div class="px-prod" data-k="p1"><div class="px-prod-h"><span class="px-mark">' + ico('fa-cubes') + '</span><span class="px-who"><b>Your AI product</b><em class="px-at">' + ico('fa-location-dot') + 'Booth 12 &middot; Delhi 2027</em></span></div>'
    + '<div class="px-cta" data-k="cta"><span data-k="l1">' + ico('fa-envelope') + 'Send inquiry</span><span class="ok" data-k="l2">' + ico('fa-circle-check') + 'Inquiry sent</span></div></div>'
    + '<div class="px-prod px-prod--next" data-k="p2"><div class="px-prod-h"><span class="px-mark px-mark--b">' + ico('fa-layer-group') + '</span><span class="px-who"><b>Another AI product</b><small>Another company</small></span></div></div></div>'
    + '<div class="px-in-box" data-k="box"><p class="px-lab">New inquiry for you</p><div class="px-slot" data-k="slot"></div></div>',
    bar('3:00') + '<div class="px-pass" data-k="pass"><small>Innovation Talk &amp; Showcase</small><b>Live on stage</b><div class="px-set3">'
      + ['Topic', 'Speaker', 'Demo'].map(function (t, i) { return '<p data-k="v' + i + '"><span class="px-tick">' + TICK + '</span>' + t + '</p>'; }).join('') + '</div></div><p class="px-lab">In the audience</p><div class="px-slot" data-k="slot"></div>');
  var PIC = '/img/mumbai-2026/', GAL = '/img/gallery/mumbai-2026/';
  var BACK = [
    '', '', '',
    '<div class="px-prop px-plan"><div class="px-in">' + plan() + '</div></div>',
    '',
    '<div class="px-prop px-pic px-pic--1"><div class="px-in"><img data-src="' + PIC + 'networking-720.webp" alt="" decoding="async"></div></div>',
    '', ''
  ];
  var FRONT = [
    '<div class="px-prop px-tok px-tok--1"><div class="px-in"><small>Sector</small>Banking</div></div><div class="px-prop px-tok px-tok--2"><div class="px-in"><small>Job title</small>Data officer</div></div><div class="px-prop px-tok px-tok--3"><div class="px-in"><small>City</small>Mumbai</div></div>',
    leaf('px-cal', 'July 2027', '28', 'Wednesday', '11:30 am, 15 minutes'),
    '<div class="px-prop px-fly px-fly--1"><div class="px-in">' + MAIL + '</div></div><div class="px-prop px-fly px-fly--2"><div class="px-in">' + MAIL + '</div></div><div class="px-prop px-env"><div class="px-in"><span class="px-env-back"></span><span class="px-env-in"><span class="px-env-card"><b>See you at<br>our booth</b><small>28 and 29 July</small></span></span><span class="px-env-front"></span><span class="px-env-flap"></span></div></div>',
    '',
    '<div class="px-prop px-badge"><div class="px-in"><span class="px-strap"></span><div class="px-badge-c"><u></u><small>Bharat AI Innovation</small><span class="px-ava is-lead">' + ico('fa-user-tie') + '</span><b>Chief Data Officer</b><em>Banking &middot; Mumbai</em>' + qr() + '</div></div></div>',
    '<div class="px-prop px-pic px-pic--2"><div class="px-in"><img data-src="' + GAL + 'welcome-handshake-720.webp" alt="" decoding="async"><small>Photos: Mumbai 2026</small></div></div><div class="px-prop px-pic px-pic--3"><div class="px-in"><img data-src="' + PIC + 'booth-crowd-720.webp" alt="" decoding="async"></div></div>',
    '<div class="px-prop px-csv"><div class="px-in"><p>' + ico('fa-file-csv') + 'leads.csv</p><div class="px-row h"><span>Lead</span><span>Rating</span><span>Note</span></div>'
      + [['Chief Data Officer', 'Hot', 'Pilot in Q3'], ['Head of Digital', 'Hot', 'Wants a demo'], ['VP, Operations', 'Warm', 'Call in August'], ['Head of Procurement', 'Warm', 'Send the deck']].map(function (r) { return '<div class="px-row"><span>' + r[0] + '</span><span class="' + r[1].toLowerCase() + '">' + r[1] + '</span><span>' + r[2] + '</span></div>'; }).join('') + '</div></div>',
    leaf('px-cal px-cal--mon', 'Next call', 'Mon', 'Pilot plan', 'Shared the same week')
  ];
  if (booth) {
    var chart = '<svg viewBox="0 0 400 225"><rect width="400" height="225" fill="#1E2140"/><rect x="20" y="22" width="84" height="181" rx="11" fill="#2B3261"/><path d="M36 48h48M36 74h34M36 100h44M36 126h30" stroke="#7E87B8" stroke-width="7" stroke-linecap="round"/><rect x="122" y="22" width="258" height="52" rx="11" fill="#2B3261"/><path d="M140 41h64M140 57h38" stroke="#7E87B8" stroke-width="6" stroke-linecap="round"/>'
      + [54, 82, 66, 98, 76, 112].map(function (h, i) { return '<rect class="px-col" x="' + (126 + i * 43) + '" y="' + (203 - h) + '" width="26" height="' + h + '" rx="5"/>'; }).join('')
      + '<path class="px-rise" d="M139 138L182 112L225 124L268 94L311 104L372 58" pathLength="100"/></svg>';
    BACK.push('', '<div class="px-prop px-hall"><div class="px-in"><i class="px-beam"></i><i class="px-beam px-beam--r"></i>'
      + '<div class="px-wall" data-k="wall"><div class="px-slide" data-k="s1"><small>Innovation Talk &amp; Showcase</small><b>Your AI product</b><span>Your topic, your speaker</span></div>'
      + '<div class="px-slide px-slide--demo" data-k="s2">' + chart + '<em>' + ico('fa-play') + 'Live demo</em></div></div>'
      + '<div class="px-deck"></div><span class="px-pin" data-k="you"><b>You</b></span>'
      + '<div class="px-seats">' + [9, 8, 7].map(function (n, r) { return '<p>' + new Array(n + 1).join('<i></i>').replace(/<i>/g, function () { return '<i data-r="' + r + '">'; }) + '</p>'; }).join('') + '</div>'
      + '<span class="px-pin px-pin--them" data-k="walk"><b>' + ico('fa-user-tie') + '</b></span><span class="px-sign" data-k="sign">' + ico('fa-location-dot') + 'Your booth</span></div></div>');
    FRONT.push('<div class="px-prop px-page"><div class="px-in"><svg viewBox="0 0 200 92" aria-hidden="true"><rect width="200" height="92" rx="13" fill="#1E2140"/><rect x="12" y="12" width="40" height="68" rx="7" fill="#323A68"/><path d="M20 26h24M20 38h18M20 50h22" stroke="#7E87B8" stroke-width="4" stroke-linecap="round"/><path d="M64 80V58M82 80V44M100 80V52M118 80V34" stroke="#59629A" stroke-width="10"/><path d="M134 66l16-14 14 7 22-30" fill="none" stroke="#FF8A3D" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="186" cy="29" r="6" fill="#FFB27A"/></svg><b>Your AI product</b><small>Your company</small><p data-k="f1">What it does</p><p data-k="f2">Who it is for</p><p data-k="f3">Pricing</p></div></div>'
      + '<div class="px-prop px-letter"><div class="px-in"><small>Inquiry</small><p>Can we see a demo at your booth?</p></div></div>', '');
  }

  // ---------- the player ----------
  var root = make('div', 'px');
  var rail = make('ol', 'px-rail');
  var stage = make('div', 'px-stage');
  var view = make('div', 'px-view');
  view.setAttribute('aria-hidden', 'true');
  view.innerHTML = '<div class="px-amb"><i></i><i></i><i></i></div>'
    + '<div class="px-canvas"><div class="px-layer" data-d="-5">' + BACK.map(function (h, i) { return '<div class="px-set" data-s="' + i + '" hidden>' + h + '</div>'; }).join('') + '</div>'
    + '<div class="px-layer" data-d="6"><div class="px-phone"><div class="px-glass">' + SCREENS.map(function (h, i) { return '<div class="px-screen px-screen--' + (i + 1) + '" data-s="' + i + '" hidden>' + h + '</div>'; }).join('') + '</div>'
    + '<div class="px-lead">' + who('Chief Data Officer', 'Banking &middot; Mumbai', 'is-lead') + '<span class="px-tags"><i class="go" data-t="ask">Inquiry</i><i class="go" data-t="connect">Connect</i><i data-t="wait">Pending</i><i class="time" data-t="time">11:30 am</i><i class="yes" data-t="yes">Accepted</i><i class="hot" data-t="hot">Hot</i></span></div>'
    + '<div class="px-tap"><i></i><b></b></div></div></div>'
    + '<div class="px-layer" data-d="15">' + FRONT.map(function (h, i) { return '<div class="px-set" data-s="' + i + '" hidden>' + h + '</div>'; }).join('') + '</div></div>'
    + '<div class="px-segs">' + groups.map(function (g) { return '<div style="flex:' + g.n + '"><p>' + new Array(g.n + 1).join('<span><i></i></span>') + '</p><b></b></div>'; }).join('') + '</div><p class="px-cap"></p>';
  [].forEach.call(view.querySelectorAll('.px-segs b'), function (b, i) { b.textContent = groups[i].short; });

  var ctl = make('div', 'px-ctl', '<button type="button" class="px-btn px-prev" aria-label="Step before">' + ico('fa-chevron-left') + '</button>'
    + '<button type="button" class="px-btn px-play" aria-label="Pause the story">' + ico('fa-pause') + '</button>'
    + '<button type="button" class="px-btn px-next" aria-label="Next step">' + ico('fa-chevron-right') + '</button>'
    + '<button type="button" class="px-btn px-full" hidden></button>');
  // on the left: the site's own Ask Bharti button floats over the right corner
  ctl.appendChild(view.querySelector('.px-cap')); ctl.lastChild.setAttribute('aria-hidden', 'true');
  stage.appendChild(view); stage.appendChild(ctl);

  var lis = [], fills = [];
  groups.forEach(function (g, gi) {
    var li = make('li', 'px-group'), head = make('p', 'px-group-h'), ol = make('ol');
    head.textContent = g.name;
    ol.setAttribute('start', String(lis.length + 1));
    steps.forEach(function (s, i) {
      if (s.g !== gi) return;
      var it = make('li', 'px-step'), h = make('h3'), b = make('button'), body = make('div', 'px-body'), p = make('p');
      b.type = 'button'; b.setAttribute('aria-controls', 'px-p' + (i + 1)); b.setAttribute('aria-expanded', 'false');
      b.appendChild(make('span', 'px-num', String(i + 1)));
      var t = make('span', 'px-tit'); t.textContent = s.h; b.appendChild(t);
      body.id = 'px-p' + (i + 1); p.textContent = s.p; body.appendChild(p);
      h.appendChild(b); it.appendChild(h); it.appendChild(body);
      it.appendChild(make('span', 'px-line', '<i></i>'));
      fills.push(it.querySelector('.px-line i'));
      b.addEventListener('click', function () { hold = true; userStopped = false; go(i); });
      ol.appendChild(it); lis.push(it);
    });
    li.appendChild(head); li.appendChild(ol); rail.appendChild(li);
  });
  root.appendChild(rail); root.appendChild(stage);
  var cta = sec.querySelector('.bz-step--cta');
  if (cta) {
    var end = make('div', 'px-end'), words = make('div');
    [].slice.call(cta.children).forEach(function (n) { (n.tagName === 'A' ? end : words).appendChild(n.cloneNode(true)); });
    end.insertBefore(words, end.firstChild); root.appendChild(end);
  }
  phases[0].parentNode.insertBefore(root, phases[0]);
  sec.classList.add('px-on');

  var q = function (s) { return view.querySelector(s); }, qa = function (s) { return [].slice.call(view.querySelectorAll(s)); };
  var canvas = q('.px-canvas'), phone = q('.px-phone'), lead = q('.px-lead'), tapEl = q('.px-tap'), cap = ctl.querySelector('.px-cap');
  var segs = qa('.px-segs i'), ambs = qa('.px-amb i'), layers = qa('.px-layer');
  var playBtn = ctl.querySelector('.px-play'), fullBtn = ctl.querySelector('.px-full');
  var narrow = false, cur = null, at = -1, onScreen = false, hold = false, userStopped = false, started = false, nowTag = booth ? 'ask' : 'connect';

  // ---------- one step on the clock ----------
  function Scene(i, D, still) { this.i = i; this.D = D; this.still = still; this.anims = []; this.seen = new Map(); this.sets = qa('[data-s="' + ORDER[i] + '"]'); }
  Scene.prototype.k = function (n) { for (var j = 0; j < this.sets.length; j++) { var e = this.sets[j].querySelector('[data-k="' + n + '"]'); if (e) return e; } return null; };
  Scene.prototype.f = function (s) { for (var j = 0; j < this.sets.length; j++) { var e = this.sets[j].querySelector(s); if (e) return e; } return null; };
  Scene.prototype.fa = function (s) { return this.sets.reduce(function (a, n) { return a.concat([].slice.call(n.querySelectorAll(s))); }, []); };
  // The first movement of an element also holds its start; later ones only take over when their turn comes.
  Scene.prototype.t = function (el, kf, when, dur, ease) {
    if (!el) return null;
    var props = (Array.isArray(kf) ? Object.keys(kf[0]) : Object.keys(kf)).filter(function (p) { return p !== 'offset' && p !== 'easing'; });
    var had = this.seen.get(el) || {}, again = props.some(function (p) { return had[p]; });
    props.forEach(function (p) { had[p] = 1; }); this.seen.set(el, had);
    var a = el.animate(kf, { delay: when, duration: dur, easing: ease || OUT, fill: again ? 'forwards' : 'both' });
    a.pause(); this.anims.push(a); return a;
  };
  Scene.prototype.rise = function (els, when, gap, y) { var s = this; [].concat(els).forEach(function (e, j) { s.t(e, { opacity: [0, 1], transform: ['translateY(' + (y || 14) + 'px)', 'none'] }, when + j * (gap || 0), 520); }); };
  Scene.prototype.fade = function (el, when, dur, a, b) { this.t(el, { opacity: [a, b] }, when, dur, 'ease-out'); };
  Scene.prototype.place = function (el) {
    var x = 0, y = 0, n = el;
    while (n && n !== phone) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; if (n && n !== phone) { x += n.clientLeft; y += n.clientTop; } }
    return { x: x, y: y, w: el.offsetWidth, h: el.offsetHeight };
  };
  // The finger: glides in, presses, lets go. What it presses gives a little.
  Scene.prototype.tap = function (el, when, last, o) {
    o = o || {};
    var p = this.place(el), x = p.x + p.w * (o.fx || 0.62), y = p.y + p.h * 0.6 + (o.dy || 0), to = 'translate(' + x + 'px,' + y + 'px)';
    if (!this.finger) { this.t(tapEl, { transform: ['translate(' + (x + 70) + 'px,' + (y + 130) + 'px)', to] }, when - 620, 560, MOVE); this.fade(tapEl, when - 620, 260, 0, 1); }
    else this.t(tapEl, { transform: [this.finger, to] }, when - 480, 430, MOVE);
    this.finger = to;
    this.t(tapEl.children[0], [{ transform: 'scale(1)' }, { transform: 'scale(0.78)', offset: 0.35 }, { transform: 'scale(1)' }], when - 60, 300, 'ease-out');
    this.t(tapEl.children[1], { transform: ['scale(0.4)', 'scale(1.7)'], opacity: [0.7, 0] }, when + 30, 520);
    this.t(o.press || el, [{ scale: '1' }, { scale: '0.95', offset: 0.35 }, { scale: '1' }], when - 40, 300, 'ease-out');
    if (last) this.fade(tapEl, when + 420, 240, 1, 0);
  };
  Scene.prototype.type = function (el, when, each) { var s = this; [].forEach.call(el.querySelectorAll('i'), function (c, j) { s.t(c, { visibility: ['hidden', 'visible'] }, when + j * each, 1, 'step-start'); }); };
  // The buyer's card goes from wherever it is to the next place: a slot on the screen, or a spot beside the phone.
  Scene.prototype.go = function (to, when, dur, o) {
    o = o || {};
    var p = to.nodeType ? this.place(to) : to;
    var next = 'translate(' + p.x + 'px,' + p.y + 'px) scale(' + (o.s || 1) + ') rotate(' + (o.r || 0) + 'deg)';
    this.t(lead, { transform: [this.leadAt, next] }, when, dur || 720, o.ease || MOVE); this.leadAt = next;
  };
  Scene.prototype.tag = function (list) {
    var s = this, was = nowTag;
    qa('.px-tags i').forEach(function (n) { n.style.opacity = n.dataset.t === was ? 1 : 0; });
    list.forEach(function (e) {
      if (e[1] === was) return;
      s.t(q('[data-t="' + was + '"]'), { opacity: [1, 0], transform: ['none', 'translateY(-7px)'] }, e[0], 160);
      s.t(q('[data-t="' + e[1] + '"]'), { opacity: [0, 1], transform: ['translateY(8px)', 'none'] }, e[0] + 90, 300);
      was = e[1];
    });
    nowTag = was;
  };
  var BIG = 1.09;
  function pose(p) { var z = narrow ? 1 : BIG; return 'perspective(1500px) translate(' + p[0] + 'px,' + (p[1] + 320 * (z - 1)) + 'px) rotateX(' + p[2] + 'deg) rotateY(' + p[3] + 'deg) rotateZ(' + p[4] + 'deg) scale(' + p[5] * z + ')'; }

  // ---------- the eight steps ----------
  // d: how long. still: the moment that tells the step best (the picture under less motion).
  // w / n: where the phone stands at the start and the end, on a wide and a narrow stage: x, y, turn x, y, z, size.
  var PLAY = [
    { d: 6600, still: 5000, w: [[0, 0, 3, -7, 0, 1], [0, -8, 1, 5, 0, 1.03]], n: [[0, 6, 3, -6, 0, 0.9], [0, 0, 1, 4, 0, 0.93]],
      run: function (s) {
        var toks = s.fa('.px-tok'), out = [[s.k('b'), s.k('d')], [], [s.k('a')]];
        s.go(s.k('low'), 0, 700); s.tag([[0, 'connect'], [4350, 'wait']]);
        toks.forEach(function (tk, j) {
          var hit = 900 + j * 620, chip = s.k('c' + (j + 1)), inn = tk.firstChild, c = s.place(chip);
          // where the chip is, seen from the token: both are measured on the same canvas
          var z = narrow ? 0.92 : BIG, dx = phone.offsetLeft + 150 + (c.x + c.w / 2 - 150) * z - (tk.offsetLeft + tk.offsetWidth / 2), dy = phone.offsetTop + (narrow ? 26 : 0) + (c.y + c.h / 2) * z - (tk.offsetTop + tk.offsetHeight / 2);
          s.t(inn, [{ transform: 'translateY(26px) scale(0.92)', opacity: 0, easing: OUT }, { transform: 'none', opacity: 1, offset: 0.42, easing: MOVE }, { transform: 'translate(' + dx * 0.45 + 'px,' + (dy * 0.45 - 26) + 'px) scale(0.86)', opacity: 1, offset: 0.76, easing: 'ease-in' }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(0.5)', opacity: 0 }], hit - 900 + j * 60, 940 - j * 60, LIN);
          s.t(chip, { opacity: [0, 1], transform: ['scale(0.8)', 'none'] }, hit - 20, 380);
          out[j].forEach(function (row, n) { s.t(row, { opacity: [1, 0], transform: ['none', 'translateX(-34px)'] }, hit + 60 + n * 60, 300, 'ease-out'); });
        });
        s.go(s.k('top'), 2380, 760);
        s.rise(s.k('why'), 2950, 0, 10);
        s.t(s.k('buy'), [{ transform: 'scale(1)' }, { transform: 'scale(1.09)', offset: 0.4 }, { transform: 'scale(1)' }], 3500, 520, 'ease-in-out');
        s.tap(s.k('top'), 4300, true, { fx: 0.87, press: q('.px-tags') });
      } },
    { d: 6900, still: 5600, w: [[-70, 0, 2, 9, 0, 1], [-112, -14, 0, 5, 0, 1.03]], n: [[-6, 4, 2, 5, 0, 0.9], [-26, -6, 0, 3, 0, 0.92]],
      run: function (s) {
        var t = s.fa('.px-slots > span'), cal = s.f('.px-cal .px-in');
        s.t(s.k('sheet'), { transform: ['translateY(70%)', 'none'] }, 60, 640, SHEET);
        s.go(s.k('slot'), 60, 700, { ease: SHEET }); s.tag([[0, 'wait'], [4700, 'time']]);
        s.t(s.k('glide'), { transform: ['translateX(100%)', 'none'] }, 780, 460, MOVE);
        s.rise(t, 620, 45, 10);
        s.fa('.busy').forEach(function (b, j) { s.t(b, { backgroundColor: ['#ffffff', '#ECEEF5'], color: ['#1E2140', '#8A90AE'] }, 1500 + j * 160, 260, 'ease-out'); s.t(b.querySelector('s'), { transform: ['scaleX(0)', 'none'] }, 1500 + j * 160, 340); });
        s.tap(s.k('t3'), 2600);
        s.t(s.k('t3'), { backgroundColor: ['#ffffff', '#FF6B00'], borderColor: ['#DDE1F0', '#FF6B00'], color: ['#1E2140', '#230B00'] }, 2620, 220, 'ease-out');
        s.tap(s.k('cta'), 3700, true);
        s.fade(s.k('l1'), 3760, 160, 1, 0); s.t(s.k('l2'), { opacity: [0, 1], transform: ['translateY(8px)', 'none'] }, 3860, 320);
        // the slot leaves the screen as a page of the calendar
        s.t(cal, [{ transform: 'perspective(900px) translate(-150px,70px) rotateY(-70deg) scale(0.6)', opacity: 0, easing: OUT }, { transform: 'perspective(900px) translate(0,0) rotateY(-10deg) scale(1)', opacity: 1, offset: 0.4, easing: 'ease-in-out' }, { transform: 'perspective(900px) translate(0,-8px) rotateY(-4deg) scale(1)', opacity: 1 }], 4000, 2900, LIN);
      } },
    { d: 6700, still: 5700, w: [[-56, 0, 2, 10, 0, 1], [-84, -10, 0, 6, 0, 1.02]], n: [[-10, 0, 2, 6, 0, 0.88], [-22, -6, 0, 3, 0, 0.9]],
      run: function (s) {
        s.go(narrow ? { x: -18, y: 374 } : { x: 284, y: 24 }, 60, 900, { r: narrow ? -2 : 2 }); s.tag([[0, 'time']]);
        [0, 1, 2].forEach(function (j) {
          var r = s.k('r' + j), w = 850 + j * 420;
          s.rise(r, 240 + j * 70, 0, 12);
          s.t(r.querySelector('circle'), { fill: ['#D5D9E6', '#FF6B00'] }, w, 200, 'ease-out');
          s.t(r.querySelector('path'), { strokeDashoffset: ['10', '0'] }, w + 60, 280);
          s.t(r.querySelector('mark i'), { transform: ['scaleX(0)', 'none'] }, w + 160, 460);
        });
        s.tap(s.k('cta'), 3000, true);
        s.fade(s.k('l1'), 3060, 160, 1, 0); s.t(s.k('l2'), { opacity: [0, 1], transform: ['translateY(8px)', 'none'] }, 3160, 320);
        var fly = s.fa('.px-fly .px-in'), env = s.f('.px-env .px-in'), far = narrow ? 170 : 400;
        fly.forEach(function (f, j) {
          s.t(f, [{ transform: 'translate(0,0) scale(0.5) rotate(0deg)', opacity: 0, easing: 'ease-out' }, { transform: 'translate(' + far * 0.42 + 'px,' + (-60 - j * 50) + 'px) scale(0.95) rotate(' + (j ? 12 : -10) + 'deg)', opacity: 1, offset: 0.38, easing: 'ease-in-out' }, { transform: 'translate(' + far + 'px,' + (-190 - j * 60) + 'px) scale(0.7) rotate(' + (j ? 24 : -22) + 'deg)', opacity: 0 }], 3120 + j * 170, 1350, LIN);
        });
        s.t(env, [{ transform: 'translate(' + (narrow ? -80 : -230) + 'px,110px) scale(0.35) rotate(-14deg)', opacity: 0, easing: OUT }, { transform: 'none', opacity: 1 }], 3300, 1000, LIN);
        s.t(s.f('.px-env-flap'), { transform: ['rotateX(0deg)', 'rotateX(180deg)'] }, 4180, 420, MOVE);
        s.t(s.f('.px-env-flap'), { zIndex: ['4', '0'] }, 4390, 1, 'step-start');
        s.t(s.f('.px-env-card'), { transform: ['translateY(96px)', 'translateY(0)'] }, 4480, 760);
      } },
    { d: 7000, still: 6300, w: [[-112, 0, 2, 10, 0, 1], [-150, -8, 0, 7, 0, 1.02]], n: [[-4, -4, 3, 4, 0, 0.88], [-4, -30, 0, 2, 0, 0.88]],
      run: function (s) {
        s.go({ x: 21, y: 326 }, 0, 620); s.tag([[0, 'time'], [1900, 'yes']]);
        s.rise(s.k('clock'), 120, 0, 10);
        s.t(s.k('note'), { transform: ['translateY(64px) scale(0.92)', 'none'], opacity: [0, 1] }, 620, 620, SHEET);
        s.t(s.f('.px-bell i'), [{ transform: 'rotate(0)' }, { transform: 'rotate(18deg)', offset: 0.2 }, { transform: 'rotate(-15deg)', offset: 0.45 }, { transform: 'rotate(9deg)', offset: 0.7 }, { transform: 'rotate(0)' }], 1180, 700, 'ease-in-out');
        s.go(s.k('slot'), 1350, 720);
        s.rise(s.k('tab'), 2250, 0, 10);
        var pl = s.f('.px-plan .px-in');
        s.fade(s.f('.px-plan'), 500, 420, 0, 1);
        s.t(pl, { transform: ['perspective(1100px) rotateX(64deg) rotateZ(-24deg) translateY(90px) scale(0.86)', 'perspective(1100px) rotateX(50deg) rotateZ(-24deg) translateY(0) scale(1)'] }, 500, 1100);
        s.t(s.f('.px-seat7'), { opacity: [0, 1] }, 2250, 320, 'ease-out');
        // both walk the aisles to table 7
        s.t(s.f('.px-man--you'), [{ transform: 'translate(20px,236px)' }, { transform: 'translate(20px,190px)', offset: 0.15 }, { transform: 'translate(166px,190px)', offset: 0.7 }, { transform: 'translate(168px,140px)' }], 2350, 1900, 'ease-in-out');
        s.t(s.f('.px-man--you'), { visibility: ['hidden', 'visible'] }, 2350, 1, 'step-start'); s.t(s.f('.px-man--them'), { visibility: ['hidden', 'visible'] }, 2500, 1, 'step-start');
        s.fade(s.f('.px-man--you b'), 2350, 280, 0, 1); s.fade(s.f('.px-man--them b'), 2500, 280, 0, 1);
        s.t(s.f('.px-man--them'), [{ transform: 'translate(338px,10px)' }, { transform: 'translate(338px,90px)', offset: 0.4 }, { transform: 'translate(276px,100px)', offset: 0.75 }, { transform: 'translate(272px,140px)' }], 2500, 1900, 'ease-in-out');
        s.t(s.f('.px-ring-b'), { opacity: [0, 0.35] }, 4300, 300, 'ease-out');
        s.t(s.f('.px-ring'), { strokeDashoffset: ['100', '0'] }, 4400, 2300, LIN);
      } },
    { d: 7900, still: 7200, w: [[-72, 0, 2, 11, 0, 1], [-112, -12, 0, 6, 0, 1.02]], n: [[0, 2, 2, 6, 0, 0.88], [-22, -6, 0, 3, 0, 0.9]],
      run: function (s) {
        var badge = s.f('.px-badge .px-in'), swing = [26, -9, 5.5, -3, 1.4, 0];
        var hang = swing.map(function (r, j) { return { transform: 'rotate(' + r + 'deg)', offset: [0, 0.24, 0.44, 0.62, 0.8, 1][j], easing: 'ease-in-out' }; });
        s.fade(lead, 0, 260, 1, 0); s.t(lead, { transform: [s.leadAt, s.leadAt] }, 0, 1, LIN); s.tag([[0, 'yes'], [5050, 'hot']]);
        s.fade(s.f('.px-badge'), 120, 260, 0, 1);
        s.t(badge, hang, 80, 2300, LIN);
        s.t(s.f('.px-mini'), swing.map(function (r, j) { return { transform: 'translate(' + (-r * 3) + 'px,' + Math.abs(r) * 0.6 + 'px) rotate(' + r + 'deg)', offset: hang[j].offset, easing: 'ease-in-out' }; }), 80, 2300, LIN);
        s.rise(s.k('off'), 420, 0, 8);
        s.fa('.px-corner').forEach(function (c, j) { var a = j % 2 ? 1 : -1, b = j > 1 ? 1 : -1; s.t(c, [{ transform: 'translate(' + a * 20 + 'px,' + b * 20 + 'px)', borderColor: '#ffffff' }, { transform: 'none', borderColor: '#ffffff', offset: 0.8 }, { transform: 'none', borderColor: '#43D17C' }], 1900, 620, 'ease-out'); });
        s.t(s.f('.px-laser'), [{ transform: 'translateY(-72px)', opacity: 0 }, { transform: 'translateY(-60px)', opacity: 1, offset: 0.1 }, { transform: 'translateY(60px)', opacity: 1, offset: 0.55 }, { transform: 'translateY(-30px)', opacity: 1, offset: 0.92 }, { transform: 'translateY(-20px)', opacity: 0 }], 900, 1500, 'ease-in-out');
        s.t(s.k('panel'), { transform: ['translateY(102%)', 'none'] }, 2560, 620, SHEET);
        // the badge gives its owner to the list
        s.t(s.f('.px-badge'), [{ transform: 'none' }, { transform: 'scale(1.035)', offset: 0.4 }, { transform: 'none' }], 2420, 420, 'ease-in-out');
        // on a phone the badge then swings up and away, or it would hide what happens next
        if (narrow) s.t(badge, { transform: ['none', 'translateY(-520px) rotate(5deg)'] }, 3050, 760, MOVE);
        s.leadAt = 'translate(' + (narrow ? 90 : 285) + 'px,' + (narrow ? 210 : 230) + 'px) scale(0.7) rotate(4deg)';
        s.t(lead, { transform: [s.leadAt, s.leadAt] }, 300, 1, LIN);
        s.fade(lead, 2700, 200, 0, 1); s.go(s.k('slot'), 2720, 820);
        s.tap(s.k('hot'), 4950, true);
        s.t(s.k('hot').querySelector('i'), { clipPath: ['circle(0% at 62% 60%)', 'circle(120% at 62% 60%)'] }, 4970, 420, 'ease-out');
        s.type(s.k('txt'), 5700, 40);
      } },
    { d: 6700, still: 5200, w: [[0, 10, 3, 0, 0, 0.93], [0, -4, 1, 0, 0, 0.95]], n: [[0, 6, 3, 0, 0, 0.8], [0, 0, 1, 0, 0, 0.82]],
      run: function (s) {
        s.go(s.k('slot'), 120, 800); s.tag([[0, 'hot']]);
        s.t(s.k('pass'), { transform: ['translateY(40px) scale(0.96)', 'none'], opacity: [0, 1] }, 180, 640);
        [0, 1, 2].forEach(function (j) {
          var v = s.k('v' + j), w = 1100 + j * 900;
          s.t(v.querySelector('circle'), { fill: ['#3A416B', '#FF6B00'] }, w, 220, 'ease-out');
          s.t(v.querySelector('path'), { strokeDashoffset: ['10', '0'] }, w + 60, 300);
          s.t(v, { opacity: [0.55, 1] }, w, 300, 'ease-out');
        });
        var from = [['translate(150px,80px) rotate(0deg) scale(0.7)', 'rotate(-5deg)', 'rotate(-3deg) translateY(-6px)'], ['translate(-150px,60px) rotate(0deg) scale(0.7)', 'rotate(4deg)', 'rotate(3deg) translateY(-8px)'], ['translate(140px,-60px) rotate(0deg) scale(0.7)', 'rotate(3deg)', 'rotate(2deg) translateY(-5px)']];
        ['.px-pic--1', '.px-pic--2', '.px-pic--3'].forEach(function (c, j) {
          var w = 1050 + j * 900, box = s.f(c + ' .px-in');
          s.t(box, [{ transform: from[j][0], opacity: 0, easing: OUT }, { transform: from[j][1], opacity: 1, offset: 0.26, easing: LIN }, { transform: from[j][2], opacity: 1 }], w, 6700 - w, LIN);
          s.t(box.querySelector('img'), { transform: ['scale(1.22)', 'scale(1.04)'] }, w, 6700 - w, 'ease-out');
        });
      } },
    { d: 7000, still: 6200, w: [[-80, 0, 2, 9, 0, 1], [-122, -10, 0, 5, 0, 1.02]], n: [[-6, 2, 2, 5, 0, 0.88], [-18, -8, 0, 3, 0, 0.9]],
      run: function (s) {
        var h1 = s.k('h1'), step = h1.offsetTop - s.k('w1').offsetTop;
        s.go(s.k('slot'), 60, 760); s.tag([[0, 'hot']]);
        s.rise([s.k('w1'), h1], 260, 70, 14);
        s.tap(s.k('f1'), 1700);
        s.t(s.k('glide'), { transform: ['translateX(0) scaleX(0.52)', 'translateX(' + (s.k('f1').offsetLeft - s.k('f0').offsetLeft) + 'px) scaleX(1)'] }, 1740, 420, MOVE);
        s.t(s.k('w1'), { opacity: [1, 0], transform: ['none', 'translateX(-30px)'] }, 1850, 280, 'ease-out');
        [h1, s.k('cta')].forEach(function (n) { s.t(n, { transform: ['none', 'translateY(' + -step + 'px)'] }, 2020, 560, MOVE); });
        s.tap(s.k('cta'), 3200, true, { dy: -step });
        var csv = s.f('.px-csv .px-in');
        s.t(csv, [{ transform: 'perspective(1000px) translate(' + (narrow ? -40 : -200) + 'px,150px) rotateY(-38deg) scale(0.5)', opacity: 0, easing: OUT }, { transform: 'perspective(1000px) rotateY(-9deg)', opacity: 1, offset: 0.36, easing: 'ease-in-out' }, { transform: 'perspective(1000px) translateY(-6px) rotateY(-4deg)', opacity: 1 }], 3320, 3600, LIN);
        s.fa('.px-row').forEach(function (r, j) { s.t(r, { opacity: [0, 1], transform: ['translateX(-14px)', 'none'] }, 3900 + j * 170, 420); });
      } },
    { d: 8200, still: 7300, w: [[-50, 0, 2, 8, 0, 1], [-84, -8, 0, 4, 0, 1.03]], n: [[-4, 2, 2, 5, 0, 0.9], [-18, -6, 0, 3, 0, 0.92]],
      run: function (s) {
        s.go(s.k('slot'), 60, 800); s.tag([[0, 'hot']]);
        s.t(s.k('m1'), { opacity: [0, 1], transform: ['translateY(16px) scale(0.94)', 'none'] }, 620, 520);
        s.t(s.k('m2'), { opacity: [0, 1], transform: ['translateY(16px) scale(0.94)', 'none'] }, 1900, 420);
        s.type(s.k('m2'), 2050, 42);
        s.t(s.k('dots'), [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none', offset: 0.2 }, { opacity: 1, transform: 'none', offset: 0.9 }, { opacity: 0, transform: 'none' }], 4250, 1150, 'ease-out');
        s.fa('.dots i').forEach(function (d, j) { [0, 1, 2].forEach(function (n) { s.t(d, [{ transform: 'none' }, { transform: 'translateY(-4px)', offset: 0.5 }, { transform: 'none' }], 4450 + j * 110 + n * 330, 300, 'ease-in-out'); }); });
        s.t(s.k('m3'), { opacity: [0, 1], transform: ['translateY(12px) scale(0.94)', 'none'] }, 5400, 460);
        s.t(s.f('.px-cal .px-in'), [{ transform: 'perspective(900px) translate(-140px,60px) rotateY(-70deg) scale(0.6)', opacity: 0, easing: OUT }, { transform: 'perspective(900px) rotateY(-10deg)', opacity: 1, offset: 0.45, easing: 'ease-in-out' }, { transform: 'perspective(900px) translate(0,-7px) rotateY(-4deg)', opacity: 1 }], 5650, 2500, LIN);
      } }
  ];
  if (booth) PLAY.push({ d: 7600, still: 6900, w: [[-86, 0, 2, 10, 0, 1], [-122, -10, 0, 6, 0, 1.02]], n: [[-4, 4, 2, 5, 0, 0.9], [-22, -4, 0, 3, 0, 0.92]],
    run: function (s) {
      var gone = 'translate(21px,650px) scale(1) rotate(0deg)'; // the buyer is not known yet: the card waits under the screen
      s.t(lead, { opacity: [0, 0] }, 0, 1, LIN); s.t(lead, { transform: [gone, gone] }, 0, 1, LIN); s.leadAt = gone; s.tag([[0, 'ask']]);
      s.fade(s.k('hint'), 480, 140, 1, 0); s.type(s.k('ask'), 620, 46);
      s.t(s.k('p2'), { opacity: [0, 1], transform: ['translateY(22px)', 'none'] }, 1720, 520);
      s.t(s.k('p1'), { opacity: [0, 1], transform: ['translateY(22px)', 'none'] }, 1560, 520);
      // the card opens into the product's own page, beside the phone
      s.t(s.f('.px-page .px-in'), [{ transform: 'perspective(1000px) translate(' + (narrow ? -70 : -210) + 'px,20px) rotateY(-46deg) scale(0.5)', opacity: 0, easing: OUT }, { transform: 'perspective(1000px) rotateY(-10deg)', opacity: 1, offset: 0.2, easing: 'ease-in-out' }, { transform: 'perspective(1000px) translateY(-7px) rotateY(-4deg)', opacity: 1 }], 2150, 5400, LIN);
      if (narrow) s.t(s.f('.px-page'), { opacity: [1, 0], transform: ['none', 'translateX(70px)'] }, 3700, 380, MOVE); // on a phone it makes room for the inquiry
      ['f1', 'f2', 'f3'].forEach(function (k, j) { s.t(s.k(k), { opacity: [0, 1], transform: ['translateX(-10px)', 'none'] }, 2760 + j * 210, 380); });
      s.tap(s.k('cta'), 4150, true);
      s.fade(s.k('l1'), 4210, 160, 1, 0); s.t(s.k('l2'), { opacity: [0, 1], transform: ['translateY(8px)', 'none'] }, 4310, 320);
      s.t(s.f('.px-letter .px-in'), [{ transform: 'translate(' + (narrow ? 60 : 190) + 'px,-70px) scale(0.4) rotate(8deg)', opacity: 0, easing: OUT }, { transform: 'rotate(-3deg)', opacity: 1 }], 4420, 900, LIN);
      s.t(s.k('box'), { transform: ['translateY(104%)', 'none'] }, 4900, 620, SHEET);
      s.t(lead, { opacity: [0, 1] }, 4960, 120, LIN); s.go(s.k('slot'), 4900, 620, { ease: SHEET });
    } }, { d: 7800, still: 6900, w: [[-168, 6, 2, 13, 0, 0.94], [-184, -6, 0, 8, 0, 0.96]], n: [[0, 138, 3, 0, 0, 0.82], [0, 124, 1, 0, 0, 0.84]],
    run: function (s) {
      var seats = s.fa('.px-seats i');
      s.go(s.k('slot'), 120, 800); s.tag([[0, 'yes']]);
      s.t(s.k('wall'), { transform: ['perspective(1100px) translateY(46px) rotateX(-22deg) scale(0.9)', 'perspective(1100px) translateY(0) rotateX(0deg) scale(1)'], opacity: [0, 1] }, 120, 820);
      s.fade(s.f('.px-deck'), 300, 400, 0, 1);
      s.t(s.f('.px-beam'), [{ transform: 'rotate(9deg)', opacity: 0 }, { transform: 'rotate(2deg)', opacity: 1, offset: 0.25 }, { transform: 'rotate(-6deg)', opacity: 1 }], 500, 7200, 'ease-in-out');
      s.t(s.f('.px-beam--r'), [{ transform: 'rotate(-9deg)', opacity: 0 }, { transform: 'rotate(-2deg)', opacity: 1, offset: 0.25 }, { transform: 'rotate(6deg)', opacity: 1 }], 500, 7200, 'ease-in-out');
      s.rise([].slice.call(s.k('s1').children), 640, 130, 16);
      seats.forEach(function (n, j) { s.t(n, { opacity: [0, 1], transform: ['translateY(18px)', 'none'] }, 420 + (j % 9) * 26 + n.dataset.r * 130, 460); });
      s.t(s.k('you'), { opacity: [0, 1], transform: ['translateY(-26px)', 'none'] }, 1000, 520);
      [0, 1, 2].forEach(function (j) {
        var v = s.k('v' + j), w = [1300, 1750, 3000][j];
        s.t(v.querySelector('circle'), { fill: ['#3A416B', '#FF6B00'] }, w, 220, 'ease-out');
        s.t(v.querySelector('path'), { strokeDashoffset: ['10', '0'] }, w + 60, 300);
        s.t(v, { opacity: [0.55, 1] }, w, 300, 'ease-out');
      });
      // the slide gives way to the product itself
      s.t(s.k('s1'), { transform: ['none', 'translateX(-100%)'] }, 2700, 620, SHEET);
      s.t(s.k('s2'), { transform: ['translateX(100%)', 'none'] }, 2700, 620, SHEET);
      s.fa('.px-col').forEach(function (c, j) { s.t(c, { transform: ['scaleY(0)', 'none'] }, 3080 + j * 90, 620); });
      s.t(s.f('.px-rise'), { strokeDashoffset: ['100', '0'] }, 3700, 1100, MOVE);
      // the room warms up, and the buyer gets up to see the booth
      [3, 12, 6, 19, 10, 22, 1].forEach(function (n, j) { s.t(seats[n], { color: ['#39427A', '#FFB27A'] }, 4350 + j * 130, 300, 'ease-out'); });
      s.t(s.k('sign'), { opacity: [0, 1], transform: ['translateX(26px)', 'none'] }, 5100, 460);
      s.fade(s.k('walk'), 5000, 260, 0, 1);
      s.t(s.k('walk'), [{ transform: 'translate(0,0)' }, { transform: 'translate(0,-12px)', offset: 0.18 }, { transform: 'translate(84px,-14px)', offset: 0.78 }, { transform: 'translate(98px,0)' }], 5260, 1500, 'ease-in-out');
    } });

  // ---------- from one step to the next ----------
  var clocks = [], leaving = null;
  var drift = q('.px-amb').animate([{ transform: 'scale(1.05) translateX(-1.5%)' }, { transform: 'scale(1.16) translateX(1.5%)' }], { duration: 26000, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' }); drift.pause();
  function drop(s) { if (!s) return; s.anims.concat(s.bye || []).forEach(function (a) { a.cancel(); }); clearTimeout(s.end); s.sets.forEach(function (n) { if (!cur || cur.i !== s.i) n.hidden = true; }); if (leaving === s) leaving = null; }
  function go(i, still) {
    i = (i + 8) % 8;
    var P = PLAY[ORDER[i]], calm = gentle(), from = getComputedStyle(lead).transform, cam = getComputedStyle(phone).transform, was = cur, back = was && i < was.i;
    if (leaving) drop(leaving);
    if (was && was.i === i) { cur = null; drop(was); was = null; }
    clocks.forEach(function (c) { c.onfinish = null; c.cancel(); }); clocks = [];
    var s = new Scene(i, P.d, P.still);
    cur = s; at = i;
    s.sets.forEach(function (n) { n.hidden = false; });
    if (was) {
      was.anims.forEach(function (a) { if (a.playState === 'running') a.pause(); });
      if (calm || still) drop(was);
      else {
        leaving = was;
        was.bye = was.sets.map(function (n) {
          var scr = n.classList.contains('px-screen');
          return n.animate(scr ? { transform: ['none', 'translateX(' + (back ? 30 : -30) + '%)'], filter: ['brightness(1)', 'brightness(0.8)'] } : { opacity: [1, 0], transform: ['none', 'translateY(-18px) scale(0.97)'] }, { duration: scr ? 520 : 260, easing: scr ? SHEET : 'ease-out', fill: 'forwards' });
        });
        was.end = setTimeout(function () { drop(was); }, 560);
      }
    }
    s.leadAt = !from || from === 'none' ? 'translate(21px,300px)' : from;
    if (was && !calm && !still) s.t(s.sets.filter(function (n) { return n.classList.contains('px-screen'); })[0], { transform: ['translateX(' + (back ? -100 : 100) + '%)', 'none'] }, 0, 560, SHEET);
    var ps = narrow ? P.n : P.w;
    s.t(phone, [{ transform: !cam || cam === 'none' ? pose(ps[0]) : cam, easing: OUT }, { transform: pose(ps[0]), offset: 0.16, easing: 'ease-in-out' }, { transform: pose(ps[1]) }], 0, P.d, LIN);
    s.t(tapEl, { opacity: [0, 0] }, 0, 1, LIN); s.seen.set(tapEl, {});
    if (ORDER[i] !== 4 && ORDER[i] !== 8) s.t(lead, { opacity: [getComputedStyle(lead).opacity, 1] }, 0, 200, LIN);
    P.run(s);

    layers[0].style.zIndex = narrow && ORDER[i] === 3 ? 2 : ''; // on a phone the table plan lies in front
    var g = steps[i].g;
    ambs.forEach(function (n, j) { n.classList.toggle('is-on', j === g); });
    if (cap.textContent !== groups[g].line) cap.textContent = groups[g].line;
    lis.forEach(function (li, j) {
      li.classList.toggle('is-on', j === i); li.classList.toggle('is-done', j < i);
      li.querySelector('button').setAttribute('aria-expanded', j === i ? 'true' : 'false');
    });
    segs.forEach(function (n, j) { n.style.transform = j < i ? 'none' : ''; });
    qa('.px-segs > div').forEach(function (n, j) { n.classList.toggle('is-on', j === g); });

    clocks = [fills[i], segs[i]].map(function (el, j) {
      var full = j ? { transform: ['scaleX(0)', 'none'] } : { transform: ['scaleY(0)', 'none'] };
      var a = el.animate(full, { duration: P.d + (calm ? 900 : 250), easing: LIN, fill: 'both' }); a.pause(); return a;
    });
    clocks[0].onfinish = function () { if (hold) { userStopped = true; hold = false; sync(); } else go(at + 1); };
    if (calm) {
      s.anims.forEach(function (a) { a.currentTime = P.still; });
      if (was) canvas.animate({ opacity: [0.001, 1] }, { duration: 650, easing: 'ease-out' });
    }
    sync();
  }
  function running() { return started && onScreen && !document.hidden && !userStopped; }
  function sync() {
    var on = running(), calm = gentle();
    if (cur) {
      if (!calm) cur.anims.forEach(function (a) { if (on && a.playState === 'paused') a.play(); else if (!on && a.playState === 'running') a.pause(); });
      clocks.forEach(function (a) { if (on && a.playState === 'paused') a.play(); else if (!on && a.playState === 'running') a.pause(); });
    }
    if (on && !calm) drift.play(); else drift.pause();
    playBtn.innerHTML = ico(userStopped ? 'fa-play' : 'fa-pause');
    playBtn.setAttribute('aria-label', userStopped ? 'Play the story' : 'Pause the story');
    fullBtn.hidden = !less.matches;
    fullBtn.textContent = calm ? 'Play full motion' : 'Use less motion';
    root.classList.toggle('is-moving', !calm);
  }

  playBtn.addEventListener('click', function () {
    userStopped = !userStopped; hold = false;
    if (!userStopped && clocks[0] && clocks[0].playState === 'finished') go(at + 1); else sync();
  });
  function turn(n) { hold = false; userStopped = false; go(at + n); }
  ctl.querySelector('.px-prev').addEventListener('click', function () { turn(-1); });
  ctl.querySelector('.px-next').addEventListener('click', function () { turn(1); });
  fullBtn.addEventListener('click', function () {
    chosen = gentle() ? 'full' : 'less';
    try { localStorage.setItem(KEY, chosen); } catch (e) { /* private window */ }
    userStopped = false; hold = false; go(chosen === 'full' ? 0 : at, true);
  });
  // On a phone the story turns with a sideways swipe; an up or down swipe still scrolls the page.
  var sx = 0, sy = 0, st = 0;
  stage.addEventListener('touchstart', function (e) { if (e.touches.length === 1) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; st = Date.now(); } else st = 0; }, { passive: true });
  stage.addEventListener('touchend', function (e) {
    if (!st) return;
    var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy, v = Math.abs(dx) / Math.max(1, Date.now() - st);
    if (Math.abs(dx) > Math.abs(dy) * 1.4 && (Math.abs(dx) > 48 || (v > 0.35 && Math.abs(dx) > 18))) turn(dx < 0 ? 1 : -1);
    st = 0;
  }, { passive: true });
  // A step reached with the Tab key on a phone layout shows itself, because only one is drawn at a time.
  rail.addEventListener('focusin', function (e) { if (!narrowRail()) return; var i = lis.indexOf(e.target.closest('.px-step')); if (i > -1 && i !== at && e.target.matches(':focus-visible')) { hold = true; go(i); } });
  function narrowRail() { return getComputedStyle(rail).display === 'grid'; }

  // The scene leans a little towards the mouse, nearer things more than far ones.
  if (window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    var lean = function () {
      cx += (tx - cx) * 0.09; cy += (ty - cy) * 0.09;
      layers.forEach(function (l) { var d = Number(l.dataset.d); l.style.transform = 'translate(' + (cx * d).toFixed(2) + 'px,' + (cy * d * 0.7).toFixed(2) + 'px)'; });
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.004 ? requestAnimationFrame(lean) : 0;
    };
    stage.addEventListener('pointermove', function (e) { if (gentle()) return; var r = stage.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - 0.5) * -2; ty = ((e.clientY - r.top) / r.height - 0.5) * -2; if (!raf) raf = requestAnimationFrame(lean); });
    stage.addEventListener('pointerleave', function () { tx = ty = 0; if (!raf) raf = requestAnimationFrame(lean); });
  }

  function fit() {
    var w = view.clientWidth, h = view.clientHeight, thin = w / h < 1.12;
    if (!w || !h) return;
    canvas.style.transform = 'translate(-50%,0) scale(' + Math.min(w / (thin ? 400 : 760), h / (thin ? 520 : 560)).toFixed(4) + ')';
    if (thin !== narrow || at < 0) { narrow = thin; stage.classList.toggle('is-thin', thin); if (at > -1) { lead.getAnimations().forEach(function (a) { a.cancel(); }); phone.getAnimations().forEach(function (a) { a.cancel(); }); } go(Math.max(0, at), true); }
  }
  if (!gentle()) phone.style.transform = 'perspective(1500px) translate(0,300px) rotateX(16deg) rotateY(-14deg) scale(0.94)'; // where it rises from, the first time
  new ResizeObserver(fit).observe(view);
  fit();
  new IntersectionObserver(function (es) {
    onScreen = es[0].isIntersecting;
    if (onScreen && !started) { started = true; root.classList.add('is-in'); }
    sync();
  }, { threshold: 0.3 }).observe(stage);
  new IntersectionObserver(function (es, o) {
    if (!es[0].isIntersecting) return;
    o.disconnect(); qa('img[data-src]').forEach(function (m) { m.src = m.dataset.src; });
  }, { rootMargin: '900px' }).observe(stage);
  document.addEventListener('visibilitychange', sync);
  if (less.addEventListener) less.addEventListener('change', function () { go(at, true); });
})();
