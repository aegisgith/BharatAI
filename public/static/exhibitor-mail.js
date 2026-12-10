/* Email attendees, on the exhibitor dashboard (8 Dec 2026).
 *
 * An exhibitor (IDFC FIRST Bank and every other company with a dashboard) chooses people
 * who registered for its edition, by name, job, company, "I am a" (startups first), sector
 * and city, or its own booth leads, writes one email, and we send it from register@ with the
 * writer's name on it ("Priya Menon from IDFC FIRST Bank via Bharat AI Innovation"). It never
 * sees an address: replies come straight to an address the writer picks (its own, or
 * another confirmed with a 6-digit code). Up to 20 go out a day for a company, the company
 * has a limit for the edition, and the organisers read a company's first email before it
 * goes (info.review / info.review_first say what applies to this company now).
 * "Who do you want to reach?" (10 Dec 2026): the company picks kinds of people, seniority,
 * sectors and job title words; they are saved for the company and lead its suggestions.
 * "Your emails" shows how many people opened each email and clicked its button: totals
 * only, never who, and only once an email has reached info.stats_min people.
 * The server is src/routes/exhibitor-mail.ts (/api/mp/dashboard/mail...). Loaded after
 * marketplace-dashboard.js, whose esc(), api(), showToast() and switchSection() it uses.
 */
(function () {
  'use strict';
  var nav = document.getElementById('dash-nav-mail');
  var root = document.getElementById('xm-root');
  if (!nav || !root) return;

  var info = null;            // GET /api/mp/dashboard/mail
  var people = [];            // the page of people shown
  var more = false, next = 0;
  var chosen = new Map();     // id -> person, kept across filters
  var filters = { q: '', who: '', sector: '', city: '', leads: false };
  var step = 'choose';        // choose | write | sent
  var mode = 'suggested';     // suggested (GET .../suggested) | all (search everyone)
  var basis = null;           // what the suggestions were made from
  var targetOpen = false;     // the "Who do you want to reach?" form is open
  var busy = false;
  var draftKey = '';

  function style() {
    if (document.getElementById('xm-css')) return;
    var s = document.createElement('style');
    s.id = 'xm-css';
    s.textContent = [
      '.xm-meter{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 12px;margin:0 0 10px}',
      '.xm-meter strong{font-size:22px;color:#1E2140}',
      '.xm-bar{height:8px;border-radius:99px;background:#EEF0F6;overflow:hidden;margin:6px 0 14px}',
      '.xm-bar span{display:block;height:100%;background:#C84F00;border-radius:99px}',
      '.xm-how{margin:0;padding:0 0 0 20px;list-style:disc;font-size:14px;line-height:1.6;color:#3A4060}',
      '.xm-how li{margin:0 0 6px;padding-left:2px}',
      '.xm-steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;max-width:560px;margin:16px 0 12px}',
      '.xm-step{min-height:44px;padding:0 8px;border-radius:999px;border:1px solid #D6DAEA;background:#fff;font:inherit;font-size:14px;font-weight:600;color:#3A4060;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.xm-step[aria-current="step"]{background:#1E2140;border-color:#1E2140;color:#fff}',
      '.xm-tools{display:grid;grid-template-columns:1fr;gap:10px;margin:0 0 12px}',
      '@media (min-width:760px){.xm-tools{grid-template-columns:2fr 1.4fr 1fr}}',
      '.xm-tools input,.xm-tools select,.xm-field input,.xm-field select,.xm-field textarea,.xm-replybox input{width:100%;min-height:44px;padding:8px 12px;border:1px solid #D6DAEA;border-radius:10px;font:inherit;background:#fff;color:#1E2140;box-sizing:border-box}',
      '.xm-replybox{margin:-6px 0 14px;padding:12px;border:1px dashed #C9CEE0;border-radius:12px;background:#FAFBFD}',
      '.xm-replybox label{display:block;font-weight:600;font-size:14px;margin:0 0 6px;color:#1E2140}',
      '.xm-replybox p{margin:0 0 8px;font-size:13px;line-height:1.55;color:#5A6080}',
      '.xm-inline{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}',
      '.xm-inline input{flex:1 1 200px;width:auto;min-width:0}',
      '.xm-inline .xm-mini{min-height:44px !important}',
      '.xm-from{overflow-wrap:anywhere}',
      '.xm-chips{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}',
      '.xm-chip{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid #D6DAEA;background:#fff;font:inherit;font-size:14px;color:#3A4060;cursor:pointer}',
      '.xm-chip[aria-pressed="true"]{background:#FFF1E6;border-color:#C84F00;color:#8A3600;font-weight:700}',
      '.xm-check{display:flex;align-items:center;gap:8px;min-height:44px;font-size:14px;color:#3A4060}',
      '.xm-check input{width:20px;height:20px}',
      '.xm-acts{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}',
      '.xm-acts button{min-height:44px}',
      '.xm-mini{min-height:40px !important;padding:0 14px;border:1px solid #D6DAEA;border-radius:10px;background:#fff;font:inherit;font-size:14px;font-weight:600;color:#1E2140;cursor:pointer}',
      '.xm-mini:disabled{opacity:.5;cursor:default}',
      '.xm-link{border:0;background:none;padding:0;margin-left:4px;font:inherit;font-weight:700;color:#C84F00;text-decoration:underline;cursor:pointer}',
      '.xm-dock[hidden]{display:none}',
      '.xm-list{display:grid;gap:8px}',
      '.xm-person{display:flex;align-items:center;gap:12px;padding:10px 12px;border:1px solid #E1E4EF;border-radius:12px;background:#fff;cursor:pointer}',
      '.xm-person input{width:22px;height:22px;flex:none}',
      '.xm-person.is-on{border-color:#C84F00;background:#FFF8F2}',
      '.xm-person.is-off{opacity:.55;cursor:default}',
      '.xm-av{width:40px;height:40px;border-radius:50%;flex:none;background:#E8EBF5;color:#1E2140;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:14px;overflow:hidden}',
      '.xm-av img{width:100%;height:100%;object-fit:cover}',
      '.xm-who{min-width:0;flex:1}',
      '.xm-name{font-weight:700;color:#1E2140;overflow-wrap:anywhere}',
      '.xm-job{font-size:13px;color:#5A6080;overflow-wrap:anywhere}',
      '.xm-tags{display:flex;flex-wrap:wrap;gap:4px 6px;margin-top:4px}',
      '.xm-tag{font-size:12px;padding:2px 8px;border-radius:999px;background:#F1F3F9;color:#5A6080}',
      '.xm-tag--lead{background:#E7F6EC;color:#17663A;font-weight:600}',
      '.xm-tag--done{background:#FFF4D6;color:#7A5600}',
      '.xm-why{display:block;margin-top:4px;font-size:13px;line-height:1.5;color:#17663A;overflow-wrap:anywhere}',
      '.xm-why b{font-weight:700}',
      '.xm-mode{display:grid;grid-template-columns:repeat(auto-fit,minmax(136px,1fr));gap:6px;max-width:420px;margin:0 0 12px}',
      '.xm-mode .xm-chip{min-height:44px;padding:0 10px;font-weight:600;white-space:nowrap}',
      '.xm-basis{margin:0 0 10px;font-size:14px;line-height:1.6;color:#3A4060}',
      '.xm-empty{padding:18px;text-align:center;color:#5A6080;font-size:14px;line-height:1.6}',
      '.xm-target{margin:0 0 12px;padding:10px 12px;border-radius:10px;background:#F6F7FB;font-size:14px;line-height:1.6;color:#3A4060;overflow-wrap:anywhere}',
      '.xm-targetbox{margin:0 0 14px;padding:14px;border:1px solid #D6DAEA;border-radius:12px;background:#FAFBFD}',
      '.xm-targetbox h4{margin:0 0 4px;font-size:16px;color:#1E2140}',
      '.xm-targetbox p{margin:0 0 10px;font-size:14px;line-height:1.6;color:#3A4060}',
      '.xm-tl{display:block;margin:12px 0 6px;font-weight:700;font-size:14px;color:#1E2140}',
      '.xm-sectors{max-height:216px;overflow:auto;border:1px solid #E1E4EF;border-radius:10px;background:#fff;padding:2px 12px}',
      '.xm-sectors .xm-check{border-bottom:1px solid #F1F3F9}',
      '.xm-sectors .xm-check:last-child{border-bottom:0}',
      '.xm-targetbox input[type=text]{width:100%;min-height:44px;padding:8px 12px;border:1px solid #D6DAEA;border-radius:10px;font:inherit;background:#fff;color:#1E2140;box-sizing:border-box}',
      '.xm-targetbox small{display:block;margin-top:4px;font-size:12px;color:#6B7290}',
      '.xm-stats{font-weight:600;color:#1E2140 !important}',
      '.xm-dock{position:sticky;bottom:0;z-index:5;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:14px;padding:12px 14px;border-radius:14px;background:#1E2140;color:#fff;box-shadow:0 8px 24px rgba(30,33,64,.25)}',
      '.xm-dock strong{font-size:16px}',
      '.xm-dock button{min-height:44px}',
      '.xm-field{margin:0 0 14px}',
      '.xm-field label{display:block;font-weight:600;font-size:14px;margin:0 0 6px;color:#1E2140}',
      '.xm-field small{display:block;margin-top:4px;font-size:12px;color:#6B7290}',
      '.xm-field textarea{min-height:200px;line-height:1.55;resize:vertical}',
      '.xm-grid2{display:grid;grid-template-columns:1fr;gap:0 14px}',
      '@media (min-width:760px){.xm-grid2{grid-template-columns:1fr 1fr}}',
      '.xm-note{padding:12px 14px;border-radius:10px;background:#F6F7FB;font-size:14px;line-height:1.6;color:#3A4060;margin:0 0 14px}',
      '.xm-preview{margin-top:14px;border:1px solid #E1E4EF;border-radius:12px;overflow:hidden;background:#F6F7FB}',
      '.xm-preview-head{padding:10px 14px;font-size:13px;line-height:1.6;color:#3A4060;background:#fff;border-bottom:1px solid #E1E4EF;overflow-wrap:anywhere}',
      '.xm-preview iframe{display:block;width:100%;height:640px;border:0;background:#F6F7FB}',
      '.xm-mail{padding:14px;border:1px solid #E1E4EF;border-radius:12px;background:#fff}',
      '.xm-mail h4{margin:0 0 4px;font-size:15px;color:#1E2140;overflow-wrap:anywhere}',
      '.xm-mail p{margin:4px 0;font-size:13px;color:#5A6080;line-height:1.55}',
      '.xm-state{display:inline-block;font-size:12px;font-weight:700;padding:3px 10px;border-radius:999px;margin-right:6px}',
      '.xm-state--review{background:#FFF4D6;color:#7A5600}',
      '.xm-state--sending{background:#E6F0FF;color:#1B4FA0}',
      '.xm-state--sent{background:#E7F6EC;color:#17663A}',
      '.xm-state--rejected{background:#FDE8E8;color:#9B1C1C}',
      '.xm-state--cancelled{background:#F1F3F9;color:#5A6080}',
      '.xm-sent-list{margin:10px 0 0;padding:0;list-style:none;font-size:13px;color:#3A4060;max-height:320px;overflow:auto;border-top:1px solid #EEF0F6}',
      '.xm-sent-list li{padding:6px 0;border-bottom:1px solid #EEF0F6;overflow-wrap:anywhere}',
    ].join('');
    document.head.appendChild(s);
  }

  function plural(n, one, many) { return Number(n).toLocaleString('en-IN') + ' ' + (Number(n) === 1 ? one : many); }
  function initials(name) {
    var w = String(name || '').replace(/^(dr|prof|shri|smt|mr|ms|mrs)\.?\s+/i, '').trim().split(/\s+/);
    return ((w[0] || '?').charAt(0) + (w.length > 1 ? w[w.length - 1].charAt(0) : '')).toUpperCase();
  }
  function dateWords(d) { var t = parseDbTime(d); return t ? t.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : ''; }
  function whoLabel(k) { var w = (info && info.who || []).filter(function (x) { return x.key === k; })[0]; return w ? w.label.replace(/s$/, '') : ''; }
  function left() { return info ? Math.max(0, Number(info.left) || 0) : 0; }
  function perDay() { return Number(info && info.day_limit) || 20; }
  // The name in the inbox, as the server writes it (exhibitor-mail.ts fromName).
  function fromWords(name) {
    var who = String(name || '').replace(/["<>,;:\\()\[\]@]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40);
    return (who ? who + ' from ' : '') + (info.company || '') + ' via Bharat AI Innovation';
  }
  // "Up to 20 go out each day, so ..." when an email of n people takes more than a day.
  function paceWords(n) {
    var days = Math.ceil((n + (Number(info.still_to_go) || 0)) / perDay());
    return days > 1 ? 'Up to ' + perDay() + ' emails go out each day, so this one reaches everyone over about ' + days + ' days.' : '';
  }

  // ---------- the draft, kept on this computer until it is sent ----------
  var FIELDS = ['subject', 'body', 'link_url', 'link_label', 'sign_name', 'sign_title', 'reply_to'];
  function readForm() {
    var d = {};
    FIELDS.forEach(function (f) { var el = document.getElementById('xm-' + f); d[f] = el ? el.value : ''; });
    if (d.reply_to === '__new') d.reply_to = '';
    return d;
  }
  function saveDraft() { try { localStorage.setItem(draftKey, JSON.stringify(readForm())); } catch (_) {} }
  function loadDraft() { try { return JSON.parse(localStorage.getItem(draftKey) || '{}') || {}; } catch (_) { return {}; } }
  function clearDraft() { try { localStorage.removeItem(draftKey); } catch (_) {} }

  // ---------- drawing ----------
  function draw() {
    if (!info) return;
    if (!info.ready) {
      root.innerHTML = '<div class="dash-card"><p class="text-sm" style="line-height:1.6;margin:0">' + esc(info.message || 'Email attendees is not switched on yet.') + '</p></div>';
      return;
    }
    var used = Number(info.used) || 0, limit = Number(info.limit) || 0;
    var pct = limit ? Math.min(100, Math.round(used * 100 / limit)) : 100;
    var count = (info.mails || []).length;
    root.innerHTML =
      '<div class="dash-card">' +
        '<div class="xm-meter"><strong>' + plural(left(), 'more person', 'more people') + '</strong><span class="text-sm" style="color:#5A6080">you can email for ' + esc(info.event || 'this event') + ' (' + used.toLocaleString('en-IN') + ' of ' + limit.toLocaleString('en-IN') + ' used)</span></div>' +
        '<div class="xm-bar" role="img" aria-label="' + used + ' of ' + limit + ' used"><span style="width:' + pct + '%"></span></div>' +
        '<ul class="xm-how">' +
          '<li>Start with the people we suggest for you, or search everyone by name, job, company, sector and city. You never see their email address or phone number.</li>' +
          '<li>Your email goes from <strong>' + esc(info.from_email || 'register@bharataiinnovation.com') + '</strong> with your name and <strong>' + esc(info.company) + '</strong> on it. Replies come straight to you, at the address you choose.</li>' +
          '<li>Up to <strong>' + plural(perDay(), 'email', 'emails') + ' a day</strong> go out from ' + esc(info.company) + ', between 9 am and 9 pm (' + (Number(info.sent_today) || 0).toLocaleString('en-IN') + ' today so far). A bigger email goes out over a few days.</li>' +
          (info.review ? '<li>' + (info.review_first ? 'Our team reads your first email before it goes, usually within one working day. After that, your emails go straight out.' : 'Our team reads each email before it goes, usually within one working day.') + '</li>' : '') +
          '<li>Each person gets at most ' + plural(info.person_week, 'email', 'emails') + ' a week from exhibitors, and one from you every ' + Number(info.same_company_days || 30) + ' days. Anyone can stop them in one tap.</li>' +
        '</ul>' +
      '</div>' +
      '<div class="xm-steps" role="tablist" aria-label="Email attendees">' +
        '<button type="button" class="xm-step" data-xm-step="choose"' + (step === 'choose' ? ' aria-current="step"' : '') + '>1. Choose</button>' +
        '<button type="button" class="xm-step" data-xm-step="write"' + (step === 'write' ? ' aria-current="step"' : '') + '>2. Write</button>' +
        '<button type="button" class="xm-step" data-xm-step="sent"' + (step === 'sent' ? ' aria-current="step"' : '') + '>Your emails' + (count ? ' (' + count + ')' : '') + '</button>' +
      '</div>' +
      '<div id="xm-panel"></div>';
    if (step === 'choose') drawChoose();
    else if (step === 'write') drawWrite();
    else drawSent();
  }

  function drawChoose() {
    var p = document.getElementById('xm-panel');
    var sectors = (info.sectors || []).map(function (s) { return '<option value="' + esc(s) + '"' + (filters.sector === s ? ' selected' : '') + '>' + esc(s) + '</option>'; }).join('');
    var chips = '<button type="button" class="xm-chip" data-xm-who=""' + (filters.who ? '' : ' aria-pressed="true"') + '>Everyone</button>' +
      (info.who || []).map(function (w) { return '<button type="button" class="xm-chip" data-xm-who="' + esc(w.key) + '" aria-pressed="' + (filters.who === w.key) + '">' + esc(w.label) + '</button>'; }).join('');
    var modes = '<div class="xm-mode" role="group" aria-label="Which people">' +
      '<button type="button" class="xm-chip" data-xm-mode="suggested" aria-pressed="' + (mode === 'suggested') + '">Suggested for you</button>' +
      '<button type="button" class="xm-chip" data-xm-mode="all" aria-pressed="' + (mode === 'all') + '">Search everyone</button></div>';
    var dock = '<div class="xm-dock" id="xm-dock"' + (chosen.size ? '' : ' hidden') + '><strong id="xm-count">' + plural(chosen.size, 'person', 'people') + ' chosen</strong>' +
      '<button type="button" class="mp-btn-primary" id="xm-to-write"' + (chosen.size ? '' : ' disabled') + '>Next: write your email</button></div>';
    if (mode === 'suggested') {
      p.innerHTML =
        '<div class="dash-card">' + modes +
          '<p class="xm-basis" id="xm-basis">' + basisWords() + '</p>' +
          '<div id="xm-target">' + targetBox() + '</div>' +
          '<div class="xm-acts">' +
            '<button type="button" class="xm-mini" id="xm-all-shown">Choose all suggested</button>' +
            '<button type="button" class="xm-mini" id="xm-clear"' + (chosen.size ? '' : ' disabled') + '>Clear</button>' +
          '</div>' +
          '<div id="xm-list" class="xm-list" aria-live="polite"></div>' +
          '<div id="xm-more-wrap" style="margin-top:10px"></div>' + dock +
        '</div>';
      drawPeople();
      return;
    }
    p.innerHTML =
      '<div class="dash-card">' + modes +
        '<div class="xm-chips" role="group" aria-label="Who">' + chips + '</div>' +
        '<div class="xm-tools">' +
          '<input id="xm-q" type="search" autocomplete="off" aria-label="Search by name, job or company" placeholder="Search by name, job or company" value="' + esc(filters.q) + '">' +
          '<select id="xm-sector" aria-label="Sector"><option value="">Every sector</option>' + sectors + '</select>' +
          '<input id="xm-city" type="search" autocomplete="off" aria-label="City" placeholder="City" value="' + esc(filters.city) + '">' +
        '</div>' +
        '<label class="xm-check"><input id="xm-leads" type="checkbox"' + (filters.leads ? ' checked' : '') + '> Only people who visited your booth or whose badge you scanned</label>' +
        '<div class="xm-acts">' +
          '<button type="button" class="xm-mini" id="xm-all-shown">Choose all shown</button>' +
          '<button type="button" class="xm-mini" id="xm-all-match">Choose everyone who matches</button>' +
          '<button type="button" class="xm-mini" id="xm-clear"' + (chosen.size ? '' : ' disabled') + '>Clear</button>' +
        '</div>' +
        '<div id="xm-list" class="xm-list" aria-live="polite"></div>' +
        '<div id="xm-more-wrap" style="margin-top:10px"></div>' + dock +
      '</div>';
    drawPeople();
  }

  // What the suggestions were made from, in a sentence or two.
  function basisWords() {
    if (!basis) return 'Finding the people most likely to want to hear from you...';
    var s = 'We picked these people for you. Under each name is why.';
    if (basis.activity) s += ' People who visited your booth, asked about your products or met your team come first.';
    if (basis.chose) s += (basis.activity ? ' Then come' : ' First come') + ' the people you said you want to reach.';
    else if (!basis.sells_to || !basis.sells_to.length) s += ' Tip: tell us who you want to reach, and the picks get better.';
    return esc(s);
  }

  // ---------- who do you want to reach? ----------
  function labelOf(list, k) { var x = (list || []).filter(function (o) { return o.key === k; })[0]; return x ? x.label : k; }
  function targetParts() {
    var t = info.target || {};
    return [].concat(
      (t.who || []).map(function (k) { return labelOf(info.who, k); }),
      (t.levels || []).map(function (k) { return labelOf(info.levels, k); }),
      t.sectors || [],
      (t.words || []).map(function (w) { return '\u201c' + w + '\u201d'; }));
  }
  function targetBox() {
    var t = info.target || {};
    var parts = targetParts();
    if (!targetOpen) {
      return '<p class="xm-target">' + (parts.length ? '<strong>You want to reach:</strong> ' + esc(parts.join(', ')) + '.' : 'Tell us who you want to reach, and your suggestions follow.') +
        ' <button type="button" class="xm-link" id="xm-target-open">' + (parts.length ? 'Change' : 'Who do you want to reach?') + '</button></p>';
    }
    var has = function (list, k) { return (list || []).indexOf(k) >= 0; };
    var chip = function (attr, o, on) { return '<button type="button" class="xm-chip" ' + attr + '="' + esc(o.key) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(o.label) + '</button>'; };
    var max = info.target_max || { sectors: 8, words: 5 };
    // Every sector people of this edition work in, and any the company chose before.
    var sectors = (info.sectors || []).slice();
    (t.sectors || []).forEach(function (x) { if (sectors.indexOf(x) < 0) sectors.push(x); });
    return '<div class="xm-targetbox" id="xm-target-form">' +
      '<h4>Who do you want to reach?</h4>' +
      '<p>Choose what fits. We put these people first in your suggestions. You can change it at any time.</p>' +
      '<span class="xm-tl" id="xm-tl-who">Kinds of people</span>' +
      '<div class="xm-chips" role="group" aria-labelledby="xm-tl-who">' + (info.who || []).map(function (o) { return chip('data-xm-tw', o, has(t.who, o.key)); }).join('') + '</div>' +
      '<span class="xm-tl" id="xm-tl-level">Seniority</span>' +
      '<div class="xm-chips" role="group" aria-labelledby="xm-tl-level">' + (info.levels || []).map(function (o) { return chip('data-xm-tl', o, has(t.levels, o.key)); }).join('') + '</div>' +
      (sectors.length ? '<span class="xm-tl" id="xm-tl-sector">Sectors (up to ' + Number(max.sectors) + ')</span>' +
        '<div class="xm-sectors" role="group" aria-labelledby="xm-tl-sector">' + sectors.map(function (x) {
          return '<label class="xm-check"><input type="checkbox" data-xm-ts="' + esc(x) + '"' + (has(t.sectors, x) ? ' checked' : '') + '> ' + esc(x) + '</label>';
        }).join('') + '</div>' : '') +
      '<label class="xm-tl" for="xm-t-words">Job title words (optional, up to ' + Number(max.words) + ')</label>' +
      '<input type="text" id="xm-t-words" maxlength="170" autocomplete="off" autocapitalize="none" value="' + esc((t.words || []).join(', ')) + '" placeholder="e.g. CTO, data, procurement">' +
      '<small>Separate them with commas. We look for these words in people\u2019s job titles.</small>' +
      '<div id="xm-target-error" class="team-error" role="alert" hidden style="margin-top:10px"></div>' +
      '<div class="xm-acts"><button type="button" class="mp-btn-primary" id="xm-target-save">Save and update suggestions</button>' +
      '<button type="button" class="mp-btn-secondary" id="xm-target-cancel">Cancel</button></div>' +
    '</div>';
  }
  function drawTarget() { var b = document.getElementById('xm-target'); if (b) b.innerHTML = targetBox(); }
  function targetError(msg) { var e = document.getElementById('xm-target-error'); if (e) { e.textContent = msg; e.hidden = !msg; } else if (msg) showToast(msg, true); }
  async function saveTarget(btn) {
    var form = document.getElementById('xm-target-form');
    if (!form) return;
    var pressed = function (attr) { return Array.prototype.map.call(form.querySelectorAll('[' + attr + '][aria-pressed="true"]'), function (b) { return b.getAttribute(attr); }); };
    var body = {
      who: pressed('data-xm-tw'), levels: pressed('data-xm-tl'),
      sectors: Array.prototype.map.call(form.querySelectorAll('[data-xm-ts]:checked'), function (b) { return b.getAttribute('data-xm-ts'); }),
      words: String((document.getElementById('xm-t-words') || {}).value || '').split(',').map(function (w) { return w.trim(); }).filter(Boolean),
    };
    btn.disabled = true;
    try {
      var r = await api('/api/mp/dashboard/mail/target', { method: 'PUT', body: JSON.stringify(body) });
      info.target = r.target || {};
      targetOpen = false;
      drawTarget();
      showToast(targetParts().length ? 'Saved. Your suggestions now follow who you want to reach.' : 'Saved.');
      if (mode === 'suggested') loadPeople(false);
    } catch (err) { targetError(err.message || 'That did not save. Please try again.'); btn.disabled = false; }
  }

  function personRow(x) {
    var on = chosen.has(x.id);
    var off = !!x.emailed;
    var tags = [];
    var why = Array.isArray(x.why) ? x.why : [];
    if (x.lead && !why.some(function (w) { return /^Visited your booth/.test(w); })) tags.push('<span class="xm-tag xm-tag--lead">Visited your booth</span>');
    if (x.who && whoLabel(x.who)) tags.push('<span class="xm-tag">' + esc(whoLabel(x.who)) + '</span>');
    if (x.sector && !(x.who === 'startup' && x.sector === 'Startup / Early stage')) tags.push('<span class="xm-tag">' + esc(x.sector) + '</span>');
    if (x.city) tags.push('<span class="xm-tag">' + esc(x.city) + '</span>');
    if (off) tags.push('<span class="xm-tag xm-tag--done">You emailed them' + (dateWords(x.emailed) ? ' on ' + esc(dateWords(x.emailed)) : '') + '</span>');
    var job = [x.job_title, x.company].filter(Boolean).join(', ');
    return '<label class="xm-person' + (on ? ' is-on' : '') + (off ? ' is-off' : '') + '">' +
      '<input type="checkbox" data-xm-id="' + x.id + '"' + (on ? ' checked' : '') + (off ? ' disabled' : '') + ' aria-label="Choose ' + esc(x.name) + '">' +
      '<span class="xm-av" aria-hidden="true">' + (x.photo ? '<img src="' + esc(x.photo) + '" alt="" loading="lazy">' : esc(initials(x.name))) + '</span>' +
      '<span class="xm-who"><span class="xm-name">' + esc(x.name) + '</span>' + (job ? '<span class="xm-job"> ' + esc(job) + '</span>' : '') +
      (why.length ? '<span class="xm-why"><b>Why:</b> ' + why.map(esc).join('; ') + '</span>' : '') +
      (tags.length ? '<span class="xm-tags">' + tags.join('') + '</span>' : '') + '</span></label>';
  }

  function drawPeople() {
    var list = document.getElementById('xm-list');
    var wrap = document.getElementById('xm-more-wrap');
    if (!list) return;
    if (!people.length) {
      list.innerHTML = '<div class="xm-empty">' + (busy ? 'Loading...' : mode === 'suggested'
        ? 'No suggestions yet. They grow as people visit your booth, ask about your products or meet your team.<br><button type="button" class="xm-link" data-xm-mode="all">Search everyone instead</button>'
        : 'Nobody matches. Try fewer words, or another sector or city.') + '</div>';
    } else {
      list.innerHTML = people.map(personRow).join('');
    }
    wrap.innerHTML = more ? '<button type="button" class="mp-btn-secondary" id="xm-more" style="min-height:44px">Show more people</button>' : '';
  }

  function updateCount() {
    var n = document.getElementById('xm-count'); if (n) n.textContent = plural(chosen.size, 'person', 'people') + ' chosen';
    var b = document.getElementById('xm-to-write'); if (b) b.disabled = !chosen.size;
    var cl = document.getElementById('xm-clear'); if (cl) cl.disabled = !chosen.size;
    var dk = document.getElementById('xm-dock'); if (dk) dk.hidden = !chosen.size;
  }

  function drawWrite() {
    var p = document.getElementById('xm-panel');
    if (!chosen.size) {
      p.innerHTML = '<div class="dash-card"><p class="text-sm" style="margin:0 0 12px">First choose who to send it to.</p><button type="button" class="mp-btn-primary" data-xm-step="choose">Choose people</button></div>';
      return;
    }
    var d = loadDraft();
    var v = function (k) { return esc(d[k] || ''); };
    var names = Array.from(chosen.values()).slice(0, 3).map(function (x) { return x.name; });
    p.innerHTML =
      '<form id="xm-form" class="dash-card" novalidate>' +
        '<p class="xm-note"><strong>To: ' + plural(chosen.size, 'person', 'people') + '</strong> (' + esc(names.join(', ')) + (chosen.size > 3 ? ' and ' + (chosen.size - 3).toLocaleString('en-IN') + ' more' : '') + '). <button type="button" class="xm-link" data-xm-step="choose">Change</button></p>' +
        '<div class="xm-field"><label for="xm-subject">Subject</label><input id="xm-subject" maxlength="120" autocomplete="off" value="' + v('subject') + '" placeholder="e.g. Banking made for AI startups"><small>What people see in their inbox. Up to 120 letters.</small></div>' +
        '<div class="xm-field"><label for="xm-body">Your message</label><textarea id="xm-body" maxlength="3000" placeholder="Write as you would to one person: who you are, why you are writing, and what they can do next.">' + v('body') + '</textarea>' +
          '<small>We start it with "Dear" and each person&rsquo;s own name, so do not add a greeting. A blank line starts a new paragraph. <span id="xm-body-n"></span></small></div>' +
        '<div class="xm-grid2">' +
          '<div class="xm-field"><label for="xm-link_url">Button link (optional)</label><input id="xm-link_url" type="url" inputmode="url" autocapitalize="none" spellcheck="false" maxlength="300" value="' + v('link_url') + '" placeholder="https://your-company.com/offer"></div>' +
          '<div class="xm-field"><label for="xm-link_label">Button words</label><input id="xm-link_label" maxlength="40" value="' + v('link_label') + '" placeholder="Find out more"></div>' +
          '<div class="xm-field"><label for="xm-sign_name">Your name</label><input id="xm-sign_name" maxlength="80" autocomplete="name" value="' + v('sign_name') + '" placeholder="e.g. Priya Menon"></div>' +
          '<div class="xm-field"><label for="xm-sign_title">Your job title</label><input id="xm-sign_title" maxlength="100" autocomplete="organization-title" value="' + v('sign_title') + '" placeholder="e.g. Head, Startup Banking"></div>' +
        '</div>' +
        replyField(d) +
        '<p class="xm-note"><strong>From:</strong> <span class="xm-from" id="xm-from">' + esc(fromWords(d.sign_name)) + '</span> &lt;' + esc(info.from_email || 'register@bharataiinnovation.com') + '&gt;' +
          (paceWords(chosen.size) ? '<br>' + esc(paceWords(chosen.size)) : '') + (info.review ? '<br>' + (info.review_first ? 'This is your first email, so our team reads it before it goes. Your next ones go straight out.' : 'Our team reads it before it goes.') : '') + '</p>' +
        '<div id="xm-error" class="team-error" role="alert" hidden></div>' +
        '<div class="xm-acts">' +
          '<button type="button" class="mp-btn-secondary" id="xm-preview-btn">Preview</button>' +
          '<button type="button" class="mp-btn-secondary" id="xm-test-btn">Send me a test</button>' +
          '<button type="submit" class="mp-btn-primary" id="xm-send-btn">Send to ' + plural(chosen.size, 'person', 'people') + '</button>' +
        '</div>' +
        '<div id="xm-preview"></div>' +
      '</form>';
    bodyCount();
  }
  function bodyCount() {
    var b = document.getElementById('xm-body'), n = document.getElementById('xm-body-n');
    if (b && n) n.textContent = b.value.length.toLocaleString('en-IN') + ' of 3,000 letters.';
  }

  // "Replies go to": the account's own address, any address confirmed before, or another
  // one, which gets a 6-digit code by email first.
  function replyField(d) {
    var opts = info.reply_options || [];
    var cur = d.reply_to && opts.indexOf(d.reply_to) >= 0 ? d.reply_to : (opts[0] || '');
    return '<div class="xm-field"><label for="xm-reply_to">Replies go to</label>' +
        '<select id="xm-reply_to">' + opts.map(function (e) { return '<option value="' + esc(e) + '"' + (e === cur ? ' selected' : '') + '>' + esc(e) + '</option>'; }).join('') +
        '<option value="__new"' + (cur ? '' : ' selected') + '>Another address...</option></select>' +
        '<small>When someone replies, their email comes to this address.</small></div>' +
      '<div class="xm-replybox" id="xm-reply-new"' + (cur ? ' hidden' : '') + '>' +
        '<p>We email a 6-digit code to the new address, so replies cannot go to someone else by mistake.</p>' +
        '<label for="xm-reply-email">Email address for replies</label>' +
        '<div class="xm-inline"><input id="xm-reply-email" type="email" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false" maxlength="200" placeholder="name@company.com">' +
          '<button type="button" class="xm-mini" id="xm-reply-send">Email me a code</button></div>' +
        '<div id="xm-reply-code-wrap" hidden><label for="xm-reply-code">The code from that email</label>' +
          '<div class="xm-inline"><input id="xm-reply-code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="6 digits">' +
          '<button type="button" class="xm-mini" id="xm-reply-ok">Confirm</button></div></div>' +
      '</div>';
  }
  function replyChanged(sel) {
    var box = document.getElementById('xm-reply-new');
    if (!box) return;
    box.hidden = sel.value !== '__new';
    if (!box.hidden) { var i = document.getElementById('xm-reply-email'); if (i) i.focus(); }
  }
  // Put a confirmed address in the list, choose it, and draw the form again from the draft.
  function useReply(email, options) {
    if (options) info.reply_options = options;
    saveDraft();
    var d = loadDraft(); d.reply_to = email;
    try { localStorage.setItem(draftKey, JSON.stringify(d)); } catch (_) {}
    drawWrite();
    var sel = document.getElementById('xm-reply_to'); if (sel) sel.focus();
  }
  async function sendCode(btn) {
    var inp = document.getElementById('xm-reply-email');
    var email = inp ? inp.value.trim() : '';
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) { showError('Please write a full email address, like name@company.com.'); if (inp) inp.focus(); return; }
    btn.disabled = true;
    try {
      var r = await api('/api/mp/dashboard/mail/reply-to', { method: 'POST', body: JSON.stringify({ email: email }) });
      if (r.verified) { useReply(r.email, r.reply_options); showToast('Replies will go to ' + r.email + '.'); return; }
      showError('');
      var wrap = document.getElementById('xm-reply-code-wrap'); if (wrap) wrap.hidden = false;
      var code = document.getElementById('xm-reply-code'); if (code) { code.value = ''; code.focus(); }
      showToast('We emailed a code to ' + r.email + '. It works for ' + (r.minutes || 30) + ' minutes.');
    } catch (err) { showError(err.message || 'The code could not be sent.'); }
    finally { btn.disabled = false; }
  }
  async function confirmCode(btn) {
    var email = (document.getElementById('xm-reply-email') || {}).value || '';
    var code = String((document.getElementById('xm-reply-code') || {}).value || '').replace(/\D/g, '');
    if (code.length !== 6) { showError('Please type the 6-digit code from the email.'); return; }
    btn.disabled = true;
    try {
      var r = await api('/api/mp/dashboard/mail/reply-to/verify', { method: 'POST', body: JSON.stringify({ email: email.trim(), code: code }) });
      showError('');
      useReply(r.email, r.reply_options);
      showToast('Done. Replies will go to ' + r.email + '.');
    } catch (err) { showError(err.message || 'That did not work.'); btn.disabled = false; }
  }

  var STATES = { review: 'Waiting for our team', sending: 'Going out', sent: 'Sent', rejected: 'Needs a change', cancelled: 'Stopped' };
  // "Opened by about 12 people. 4 people clicked your button." Totals only, from the server.
  function statsLine(m) {
    if (!m.marked || !(Number(m.sent) > 0)) return '';
    if (m.opened == null) return 'Opens and clicks show once an email has reached ' + Number(info.stats_min || 5) + ' people.';
    return 'Opened by about ' + plural(m.opened, 'person', 'people') + (m.has_link ? '. ' + plural(m.clicked, 'person', 'people') + ' clicked your button.' : '.');
  }
  function drawSent() {
    var p = document.getElementById('xm-panel');
    var mails = info.mails || [];
    if (!mails.length) {
      p.innerHTML = '<div class="dash-card"><p class="text-sm" style="margin:0 0 12px">You have not sent an email yet.</p><button type="button" class="mp-btn-primary" data-xm-step="choose">Choose people</button></div>';
      return;
    }
    var anyStats = mails.some(function (m) { return m.marked && Number(m.sent) > 0; });
    p.innerHTML = (anyStats ? '<p class="xm-basis">Opens are a rough count: some mail apps hide them, and some count them early. You see totals only, never who opened or clicked.</p>' : '') +
      '<div class="xm-list">' + mails.map(function (m) {
      var st = String(m.status);
      var line = st === 'review' ? 'To ' + plural(m.total, 'person', 'people') + '. We will email you when it is approved.'
        : st === 'sending' ? 'Sent to ' + Number(m.sent).toLocaleString('en-IN') + ' of ' + plural(m.total, 'person', 'people') + ' so far.' + (Number(m.waiting) > perDay() ? ' Up to ' + perDay() + ' go out each day.' : '')
        : st === 'sent' ? 'Sent to ' + plural(m.sent, 'person', 'people') + (m.not_sent ? '; ' + Number(m.not_sent).toLocaleString('en-IN') + ' not sent (they had enough emails that week, or asked to stop).' : '.')
        : st === 'rejected' ? 'Not sent. It does not count against your limit.'
        : 'Stopped' + (m.sent ? ' after ' + plural(m.sent, 'person', 'people') : ' before it went out') + '.';
      return '<div class="xm-mail"><h4>' + esc(m.subject) + '</h4>' +
        '<p><span class="xm-state xm-state--' + esc(st) + '">' + esc(STATES[st] || st) + '</span>' + esc(fmtDateTime(m.created_at)) + (m.sign_name ? ' &middot; by ' + esc(m.sign_name) : '') + '</p>' +
        '<p>' + esc(line) + '</p>' +
        (statsLine(m) ? '<p class="xm-stats">' + esc(statsLine(m)) + '</p>' : '') +
        (st === 'rejected' && m.review_note ? '<p class="xm-note" style="background:#FFF7ED;margin:8px 0">' + esc(m.review_note) + '</p>' : '') +
        '<div class="xm-acts">' +
          '<button type="button" class="mp-btn-secondary" data-xm-open="' + m.id + '">See who and the email</button>' +
          (st === 'rejected' ? '<button type="button" class="mp-btn-secondary" data-xm-reuse="' + m.id + '">Change and send again</button>' : '') +
          (st === 'review' || st === 'sending' ? '<button type="button" class="mp-btn-secondary" data-xm-cancel="' + m.id + '">Stop it</button>' : '') +
        '</div><div id="xm-detail-' + m.id + '"></div></div>';
    }).join('') + '</div>';
  }

  // ---------- loading ----------
  var loadSeq = 0;
  async function loadPeople(append) {
    if (mode === 'suggested') return loadSuggested();
    var seq = ++loadSeq;
    busy = true;
    if (!append) { people = []; drawPeople(); }
    var q = new URLSearchParams();
    if (filters.q) q.set('q', filters.q);
    if (filters.who) q.set('who', filters.who);
    if (filters.sector) q.set('sector', filters.sector);
    if (filters.city) q.set('city', filters.city);
    if (filters.leads) q.set('leads', '1');
    q.set('offset', append ? String(next) : '0');
    try {
      var d = await api('/api/mp/dashboard/mail/people?' + q.toString());
      if (seq !== loadSeq) return;
      people = append ? people.concat(d.people || []) : (d.people || []);
      more = !!d.more; next = Number(d.next) || 0;
    } catch (err) {
      if (seq !== loadSeq) return;
      showToast(err.message || 'The list did not load.', true);
    } finally {
      if (seq === loadSeq) { busy = false; drawPeople(); }
    }
  }

  async function loadSuggested() {
    var seq = ++loadSeq;
    busy = true; people = []; more = false; drawPeople();
    try {
      var d = await api('/api/mp/dashboard/mail/suggested');
      if (seq !== loadSeq) return;
      people = d.people || [];
      basis = d.basis || {};
      var b = document.getElementById('xm-basis'); if (b) b.innerHTML = basisWords();
    } catch (err) {
      if (seq !== loadSeq) return;
      showToast(err.message || 'The suggestions did not load.', true);
    } finally {
      if (seq === loadSeq) { busy = false; drawPeople(); }
    }
  }

  async function load(keepStep) {
    try {
      var d = await api('/api/mp/dashboard/mail');
      if (!d || !d.eligible) return;
      info = d;
      draftKey = 'xm-draft-' + String(d.company || '').toLowerCase();
      style();
      nav.classList.remove('hidden');
      if (!keepStep) step = 'choose';
      draw();
      if (d.ready && step === 'choose') loadPeople(false);
      if (location.hash === '#mail' && typeof switchSection === 'function' && !keepStep) switchSection('mail');
    } catch (err) {
      if (err && err.status && err.status !== 401) showToast(err.message || 'Email attendees did not load.', true);
    }
  }

  // ---------- actions ----------
  function showError(msg) {
    var e = document.getElementById('xm-error');
    if (!e) { showToast(msg, true); return; }
    e.textContent = msg; e.hidden = !msg;
    if (msg) e.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function checkForm(d) {
    if (d.subject.trim().length < 5) return ['xm-subject', 'Please write a subject.'];
    if (d.body.trim().length < 30) return ['xm-body', 'Please write your message (at least 30 letters).'];
    if (d.link_url.trim() && !/^https:\/\/[^\s/]+\.[^\s]+/i.test(d.link_url.trim())) return ['xm-link_url', 'The link must be a full web address starting with https://'];
    if (d.sign_name.trim().length < 2) return ['xm-sign_name', 'Please write your name, so people know who the email is from.'];
    if (!d.reply_to) return ['xm-reply-email', 'Please choose where replies go, or confirm another address with the code we email to it.'];
    return null;
  }
  function invalid(d) {
    var bad = checkForm(d);
    if (!bad) { showError(''); return false; }
    showError(bad[1]);
    var el = document.getElementById(bad[0]); if (el) el.focus();
    return true;
  }

  async function preview() {
    var d = readForm();
    var box = document.getElementById('xm-preview');
    try {
      var r = await api('/api/mp/dashboard/mail/preview', { method: 'POST', body: JSON.stringify(d) });
      box.innerHTML = '<div class="xm-preview"><div class="xm-preview-head"><strong>From:</strong> ' + esc(r.from) + ' &lt;' + esc(r.from_email || '') + '&gt;<br><strong>Replies to:</strong> ' + esc(r.reply_to || 'not chosen yet') + '<br><strong>Subject:</strong> ' + esc(r.subject || '(no subject yet)') +
        (r.warning ? '<br><span style="color:#9B1C1C">' + esc(r.warning) + '</span>' : '') + '</div><iframe title="How the email looks" sandbox=""></iframe></div>';
      box.querySelector('iframe').srcdoc = r.html;
      box.scrollIntoView({ block: 'start', behavior: 'smooth' });
    } catch (err) { showError(err.message || 'The preview did not load.'); }
  }

  async function test(btn) {
    var d = readForm();
    if (invalid(d)) return;
    btn.disabled = true;
    try {
      var r = await api('/api/mp/dashboard/mail/test', { method: 'POST', body: JSON.stringify(d) });
      showToast('Test sent to ' + r.to + '. It does not count against your limit.');
    } catch (err) { showError(err.message || 'The test could not be sent.'); }
    finally { btn.disabled = false; }
  }

  async function send(btn) {
    var d = readForm();
    if (invalid(d)) return;
    var n = chosen.size;
    var ask = 'Send "' + d.subject.trim() + '" to ' + plural(n, 'person', 'people') + '?\n\nReplies go to ' + d.reply_to + '.' +
      (paceWords(n) ? '\n' + paceWords(n) : '') + (info.review ? '\n' + (info.review_first ? 'This is your first email, so our team reads it first, usually within one working day. Your next ones go straight out.' : 'Our team reads it first, usually within one working day.') : '');
    if (!window.confirm(ask)) return;
    btn.disabled = true;
    try {
      d.to = Array.from(chosen.keys());
      var r = await api('/api/mp/dashboard/mail', { method: 'POST', body: JSON.stringify(d) });
      var out = r.left_out || {};
      var skipped = (out.emailed_recently || 0) + (out.enough_this_week || 0) + (out.not_available || 0);
      showToast((r.mail.status === 'review' ? 'Sent to our team to read. ' : 'Your email is going out. ') + plural(r.mail.total, 'person', 'people') + (skipped ? '; ' + skipped + ' left out because they cannot be emailed now.' : '.') +
        (Number(r.days) > 1 ? ' It reaches everyone over about ' + r.days + ' days.' : ''));
      chosen.clear(); clearDraft();
      step = 'sent';
      await load(true);
    } catch (err) {
      showError(err.message || 'The email could not be sent.');
      if (err.status === 409 || err.status === 401) load(true);
    } finally { btn.disabled = false; }
  }

  async function openMail(id) {
    var box = document.getElementById('xm-detail-' + id);
    if (!box) return;
    if (box.firstChild) { box.innerHTML = ''; return; }
    box.innerHTML = '<p class="text-sm">Loading...</p>';
    try {
      var r = await api('/api/mp/dashboard/mail/' + id);
      var WORD = { queued: 'Waiting', sending: 'Going out', sent: 'Sent', skipped: 'Not sent', failed: 'Not sent', cancelled: 'Not sent' };
      box.innerHTML = '<ul class="xm-sent-list">' + (r.people || []).map(function (x) {
        return '<li><strong>' + esc(x.name) + '</strong>' + (x.job_title || x.company ? ', ' + esc([x.job_title, x.company].filter(Boolean).join(', ')) : '') +
          ' &middot; ' + esc(WORD[x.status] || x.status) + (x.reason ? ' (' + esc(x.reason) + ')' : '') + '</li>';
      }).join('') + '</ul><div class="xm-preview"><iframe title="The email" sandbox=""></iframe></div>';
      box.querySelector('iframe').srcdoc = r.html;
    } catch (err) { box.innerHTML = ''; showToast(err.message || 'It did not load.', true); }
  }

  async function reuse(id) {
    try {
      var r = await api('/api/mp/dashboard/mail/' + id);
      var m = r.mail || {};
      var d = {}; FIELDS.forEach(function (f) { d[f] = m[f] || ''; });
      try { localStorage.setItem(draftKey, JSON.stringify(d)); } catch (_) {}
      showToast('Your email is back in the form. Choose the people again, then change it and send.');
      step = 'choose'; draw(); loadPeople(false);
    } catch (err) { showToast(err.message || 'It did not load.', true); }
  }

  async function cancel(id, btn) {
    if (!window.confirm('Stop this email? Anyone it has not reached yet will not get it.')) return;
    btn.disabled = true;
    try { await api('/api/mp/dashboard/mail/' + id + '/cancel', { method: 'POST', body: '{}' }); showToast('Stopped.'); await load(true); }
    catch (err) { showToast(err.message || 'It could not be stopped.', true); btn.disabled = false; }
  }

  var typing = 0;
  function refilter() { clearTimeout(typing); typing = setTimeout(function () { loadPeople(false); }, 250); }

  root.addEventListener('click', function (e) {
    var s = e.target.closest('[data-xm-step]');
    if (s) {
      if (step === 'write') saveDraft();
      step = s.getAttribute('data-xm-step');
      draw();
      if (step === 'choose') { if (!people.length) loadPeople(false); else drawPeople(); }
      return;
    }
    var md = e.target.closest('[data-xm-mode]');
    if (md) { mode = md.getAttribute('data-xm-mode'); people = []; more = false; drawChoose(); loadPeople(false); return; }
    var w = e.target.closest('[data-xm-who]');
    if (w) { filters.who = w.getAttribute('data-xm-who'); root.querySelectorAll('[data-xm-who]').forEach(function (b) { b.setAttribute('aria-pressed', String(b === w)); }); loadPeople(false); return; }
    if (e.target.closest('#xm-target-open')) { targetOpen = true; drawTarget(); var tf = document.getElementById('xm-target-form'); if (tf) tf.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
    if (e.target.closest('#xm-target-cancel')) { targetOpen = false; drawTarget(); return; }
    if (e.target.closest('#xm-target-save')) { saveTarget(e.target.closest('#xm-target-save')); return; }
    var tc = e.target.closest('[data-xm-tw],[data-xm-tl]');
    if (tc) { tc.setAttribute('aria-pressed', tc.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); return; }
    if (e.target.closest('#xm-more')) { loadPeople(true); return; }
    if (e.target.closest('#xm-all-shown')) {
      var room = left() - chosen.size, added = 0;
      people.forEach(function (x) { if (!x.emailed && !chosen.has(x.id) && added < room) { chosen.set(x.id, x); added++; } });
      if (added < people.filter(function (x) { return !x.emailed; }).length) showToast('You can email ' + plural(left(), 'more person', 'more people') + ' in all.', true);
      drawPeople(); updateCount(); return;
    }
    if (e.target.closest('#xm-all-match')) {
      var btn = e.target.closest('#xm-all-match'); btn.disabled = true;
      api('/api/mp/dashboard/mail/match', { method: 'POST', body: JSON.stringify(Object.assign({}, filters, { max: Math.max(1, left()) })) })
        .then(function (r) {
          var byId = new Map(people.map(function (x) { return [x.id, x]; }));
          chosen.clear();
          (r.ids || []).forEach(function (id) { chosen.set(id, byId.get(id) || { id: id, name: '' }); });
          showToast(chosen.size ? plural(chosen.size, 'person', 'people') + ' chosen' + (chosen.size >= left() ? ', your limit.' : '.') : 'Nobody who matches can be emailed now.', !chosen.size);
          drawPeople(); updateCount();
        })
        .catch(function (err) { showToast(err.message || 'That did not work.', true); })
        .then(function () { btn.disabled = false; });
      return;
    }
    if (e.target.closest('#xm-clear')) { chosen.clear(); drawPeople(); updateCount(); return; }
    if (e.target.closest('#xm-to-write')) { step = 'write'; draw(); return; }
    if (e.target.closest('#xm-preview-btn')) { preview(); return; }
    if (e.target.closest('#xm-test-btn')) { test(e.target.closest('#xm-test-btn')); return; }
    if (e.target.closest('#xm-reply-send')) { sendCode(e.target.closest('#xm-reply-send')); return; }
    if (e.target.closest('#xm-reply-ok')) { confirmCode(e.target.closest('#xm-reply-ok')); return; }
    var o = e.target.closest('[data-xm-open]'); if (o) { openMail(Number(o.getAttribute('data-xm-open'))); return; }
    var ru = e.target.closest('[data-xm-reuse]'); if (ru) { reuse(Number(ru.getAttribute('data-xm-reuse'))); return; }
    var cx = e.target.closest('[data-xm-cancel]'); if (cx) { cancel(Number(cx.getAttribute('data-xm-cancel')), cx); return; }
  });
  root.addEventListener('change', function (e) {
    var box = e.target.closest('[data-xm-id]');
    if (box) {
      var id = Number(box.getAttribute('data-xm-id'));
      var x = people.filter(function (p) { return p.id === id; })[0];
      if (box.checked) {
        if (chosen.size >= left()) { box.checked = false; showToast('You can email ' + plural(left(), 'more person', 'more people') + ' in all.', true); return; }
        chosen.set(id, x || { id: id, name: '' });
      } else chosen.delete(id);
      var row = box.closest('.xm-person'); if (row) row.classList.toggle('is-on', box.checked);
      updateCount(); return;
    }
    if (e.target.hasAttribute && e.target.hasAttribute('data-xm-ts')) {
      var maxS = Number((info.target_max || {}).sectors) || 8;
      if (e.target.checked && root.querySelectorAll('[data-xm-ts]:checked').length > maxS) { e.target.checked = false; targetError('Please choose up to ' + maxS + ' sectors.'); }
      else targetError('');
      return;
    }
    if (e.target.id === 'xm-sector') { filters.sector = e.target.value; loadPeople(false); return; }
    if (e.target.id === 'xm-leads') { filters.leads = e.target.checked; loadPeople(false); return; }
    if (e.target.id === 'xm-reply_to') { replyChanged(e.target); saveDraft(); return; }
  });
  root.addEventListener('input', function (e) {
    if (e.target.id === 'xm-q') { filters.q = e.target.value.trim(); refilter(); return; }
    if (e.target.id === 'xm-city') { filters.city = e.target.value.trim(); refilter(); return; }
    if (e.target.closest('#xm-form')) {
      saveDraft();
      if (e.target.id === 'xm-body') bodyCount();
      if (e.target.id === 'xm-sign_name') { var f = document.getElementById('xm-from'); if (f) f.textContent = fromWords(e.target.value); }
    }
  });
  root.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.id === 'xm-t-words') { e.preventDefault(); var sb = document.getElementById('xm-target-save'); if (sb) saveTarget(sb); }
  });
  root.addEventListener('submit', function (e) {
    if (e.target.id !== 'xm-form') return;
    e.preventDefault();
    // Enter in the reply-address box asks for the code or confirms it; it never sends.
    var a = document.activeElement;
    if (a && a.id === 'xm-reply-email') { sendCode(document.getElementById('xm-reply-send')); return; }
    if (a && a.id === 'xm-reply-code') { confirmCode(document.getElementById('xm-reply-ok')); return; }
    send(document.getElementById('xm-send-btn'));
  });
  nav.addEventListener('click', function () { if (info && info.ready && step === 'choose' && !people.length) loadPeople(false); });

  load(false);
})();
