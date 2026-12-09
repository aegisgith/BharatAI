/* Admin, Segments (8 Dec 2026).
 *
 * Delhi 2027 is organised in sector segments (one area of the economy and the public bodies
 * that govern it) and pavilions (parts of the floor: the technology, startups, delegations).
 * Each sector has a chair (often a former Secretary) and a co-chair (an industry head), or any
 * mix: here the team shortlists, invites and confirms them, copies the invitation's words,
 * and plans the sector's roundtables and panel discussions: on campuses and over Zoom before
 * the event, on the ground in Delhi. The website's /exhibition shows the list from here; a
 * chair or co-chair shows there only once confirmed and ticked "Show on the website".
 * Partners (9 Dec 2026): each sector or pavilion may also have a skill, a university and an
 * AI partner. A partner is an organisation; the person typed with it is the team's contact,
 * and the website names only the organisation, once confirmed and ticked.
 *
 * Server: src/routes/segments.ts (/api/admin/segments...); shared rules and the ready-made
 * list: scripts/lib/segments.mjs. The admin page loads this file the first time the section
 * opens and calls SegmentsDesk.mount(element, { api, toast }). One global. Styles inside.
 */
(function (w) {
  'use strict';

  var opts = null, host = null, data = null, filter = 'all', openId = '', draft = null, busy = false, letter = null;

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }
  function toast(msg, type) { if (opts && opts.toast) opts.toast(esc(msg), type || 'success'); }
  function plural(n, one, many) { return Number(n || 0).toLocaleString('en-IN') + ' ' + (Number(n) === 1 ? one : many); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function rid() { return Math.random().toString(36).slice(2, 10); }
  function L(k) { return (data && data.labels && data.labels[k]) || {}; }
  function options(map, cur) {
    return Object.keys(map).map(function (k) { return '<option value="' + esc(k) + '"' + (k === cur ? ' selected' : '') + '>' + esc(map[k]) + '</option>'; }).join('');
  }
  function cov() { return w.ConfCoverage && w.ConfCoverage._lists ? w.ConfCoverage._lists : null; }
  // The admin api hands back a 4xx body as it is: an { error } is a failure here.
  function ok(r) { if (!r || r.error) throw new Error((r && r.error) || 'The server sent nothing back. Try again.'); return r; }

  function style() {
    if (document.getElementById('sgd-css')) return;
    var s = document.createElement('style');
    s.id = 'sgd-css';
    s.textContent = [
      '.sgd{--ink:#1e2140;--muted:#5b6178;--line:#e3e6ef;--soft:#f6f7fb;--accent:#c84f00;color:var(--ink);font-size:14px;line-height:1.45;display:grid;gap:14px;max-width:100%}',
      '.sgd *,.sgd *::before,.sgd *::after{box-sizing:border-box}',
      '.sgd button,.sgd input,.sgd textarea,.sgd select{font:inherit;color:inherit}',
      '.sgd-card{background:#fff;border:1px solid var(--line);border-radius:14px;padding:18px;min-width:0}',
      '.sgd-card h2{margin:0 0 6px;font-size:17px;font-weight:800;display:flex;align-items:center;gap:8px}',
      '.sgd-card h2 i{color:var(--accent)}',
      '.sgd-lead{margin:0 0 10px;color:var(--muted);max-width:95ch}',
      '.sgd-note{margin:8px 0 0;padding:10px 12px;border-radius:10px;background:#fffaeb;color:#7a4a00;font-size:13px}',
      '.sgd-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:12px 0 4px}',
      '.sgd-stat{background:var(--soft);border-radius:12px;padding:10px 12px}',
      '.sgd-stat b{display:block;font-size:20px;font-weight:800}',
      '.sgd-stat span{color:var(--muted);font-size:12.5px}',
      '.sgd-gaps{margin:10px 0 0;font-size:13px;color:var(--muted)}',
      '.sgd-gaps b{color:var(--ink)}',
      '.sgd .sgd-btn{display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:0 12px;border:1px solid var(--line);border-radius:9px;background:#fff;font-weight:700;font-size:13px;cursor:pointer;margin:0 6px 6px 0;text-decoration:none;color:var(--ink)}',
      '.sgd-btn:disabled{opacity:.55;cursor:default}',
      // Two classes, so they win over .sgd button { color: inherit }.
      '.sgd .sgd-go{background:var(--accent);border-color:var(--accent);color:#fff}',
      '.sgd .sgd-no{color:#b42318;border-color:#f3c2bd}',
      '.sgd-tabs{display:flex;flex-wrap:wrap;gap:6px}',
      '.sgd-tab{min-height:34px;padding:0 12px;border-radius:999px;border:1px solid var(--line);background:#fff;font-weight:700;font-size:13px;cursor:pointer}',
      '.sgd-tab.is-on{background:var(--ink);border-color:var(--ink);color:#fff}',
      '.sgd-ready{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}',
      '.sgd-seg{border:1px solid var(--line);border-radius:12px;padding:14px;background:#fff;min-width:0}',
      '.sgd-seg.is-open{border-color:#f0b27a;box-shadow:0 0 0 3px #fff1e5}',
      '.sgd-seg h3{margin:0;font-size:15px;font-weight:800;overflow-wrap:anywhere;display:flex;flex-wrap:wrap;gap:6px;align-items:center}',
      '.sgd-badge{display:inline-block;font-size:11.5px;font-weight:800;padding:2px 8px;border-radius:999px;background:var(--soft);color:var(--muted)}',
      '.sgd-badge--focus{background:#fff1e5;color:#9a3d00}',
      '.sgd-seg p{margin:4px 0 0;color:var(--muted);font-size:13px;overflow-wrap:anywhere}',
      '.sgd-seg p b{color:var(--ink)}',
      '.sgd-who{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}',
      '.sgd-pill{display:inline-block;font-size:12px;font-weight:700;padding:3px 9px;border-radius:999px;overflow-wrap:anywhere}',
      '.sgd-pill--none{background:#fde8e8;color:#9b1c1c}.sgd-pill--shortlist{background:#f1f3f9;color:#3d4466}',
      '.sgd-pill--open{background:#fff;color:#6b7189;border:1px dashed #cfd4e2}',
      '.sgd-pill--invited{background:#fff4d6;color:#7a5600}.sgd-pill--confirmed{background:#e7f6ec;color:#17663a}.sgd-pill--declined{background:#f1f3f9;color:#8a90a8;text-decoration:line-through}',
      '.sgd-row{display:flex;flex-wrap:wrap;align-items:center;gap:4px;margin-top:6px}',
      '.sgd-ed{margin-top:12px;border-top:1px solid var(--line);padding-top:12px;display:grid;gap:14px}',
      '.sgd-ed h4{margin:0 0 6px;font-size:14px;font-weight:800}',
      '.sgd-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:10px}',
      '.sgd-f{display:grid;gap:4px;font-weight:700;font-size:12.5px;min-width:0}',
      '.sgd-f em{font-style:normal;font-weight:500;color:var(--muted)}',
      '.sgd-f input,.sgd-f select,.sgd-f textarea{width:100%;min-height:38px;padding:7px 10px;border:1px solid var(--line);border-radius:9px;background:#fff;font-weight:500}',
      '.sgd-f textarea{min-height:64px;resize:vertical}',
      '.sgd-check{display:flex;align-items:center;gap:8px;font-weight:700;font-size:13px}',
      '.sgd-check input{width:18px;height:18px}',
      '.sgd-item{border:1px solid var(--line);border-radius:12px;padding:12px;background:var(--soft);display:grid;gap:10px}',
      '.sgd-chips{display:flex;flex-wrap:wrap;gap:6px}',
      '.sgd-chip{min-height:30px;padding:0 10px;border-radius:999px;border:1px solid var(--line);background:#fff;font-size:12.5px;cursor:pointer}',
      '.sgd-chip.is-on{background:#e7f6ec;border-color:#9fd5b1;color:#17663a;font-weight:700}',
      '.sgd-letter textarea{width:100%;min-height:260px;padding:10px;border:1px solid var(--line);border-radius:10px;font-size:13px;line-height:1.5}',
      '.sgd-empty{color:var(--muted);padding:6px 0}',
      '@media (max-width:560px){.sgd-card{padding:14px}.sgd-seg{padding:12px}}',
    ].join('\n');
    document.head.appendChild(s);
  }

  // ---------- reading ----------
  function partnerRoles() { return (data && data.partner_roles) || ['skill', 'university', 'ai']; }
  function isPartner(role) { return partnerRoles().indexOf(role) >= 0; }
  // The role choices for one box: a chair's box offers chair and co-chair, a partner's the partner kinds.
  function roleChoices(partner) {
    var all = L('roles'), out = {};
    Object.keys(all).forEach(function (k) { if (isPartner(k) === partner) out[k] = all[k]; });
    return out;
  }
  function whoName(p) { return isPartner(p.role) ? (p.org || p.name) : p.name; }
  function best(seg, role) {
    var order = { confirmed: 0, invited: 1, shortlist: 2, declined: 3 };
    var ps = (seg.people || []).filter(function (p) { return p.role === role; });
    ps.sort(function (a, b) { return order[a.status] - order[b.status]; });
    return ps[0] || null;
  }
  function pill(seg, role) {
    var p = best(seg, role), lab = L('roles')[role] || role;
    if (!p || p.status === 'declined') return '<span class="sgd-pill sgd-pill--' + (isPartner(role) ? 'open' : 'none') + '">' + esc(lab) + ': nobody yet</span>';
    var n = (seg.people || []).filter(function (x) { return x.role === role && x.status === p.status; }).length;
    return '<span class="sgd-pill sgd-pill--' + esc(p.status) + '">' + esc(lab) + ': ' + esc(L('person_status')[p.status] || p.status) + ', ' + esc(whoName(p)) + (n > 1 ? ' + ' + (n - 1) + ' more' : '') + '</span>';
  }
  function hasConfirmed(seg, role) { return (seg.people || []).some(function (p) { return p.role === role && p.status === 'confirmed'; }); }
  function eventsLine(seg) {
    var ev = (seg.events || []).filter(function (e) { return e.status !== 'cancelled'; });
    if (!ev.length) return 'No roundtables or panels yet';
    var by = { campus: 0, zoom: 0, delhi: 0 };
    ev.forEach(function (e) { by[e.where] = (by[e.where] || 0) + 1; });
    var parts = [];
    if (by.campus) parts.push(by.campus + ' on campus');
    if (by.zoom) parts.push(by.zoom + ' over Zoom');
    if (by.delhi) parts.push(by.delhi + ' in Delhi');
    return plural(ev.length, 'roundtable or panel', 'roundtables and panels') + ': ' + parts.join(', ');
  }
  function shown() {
    var list = data.segments;
    if (filter === 'sector') return list.filter(function (s) { return s.group === 'sector'; });
    if (filter === 'pavilion') return list.filter(function (s) { return s.group === 'pavilion'; });
    if (filter === 'focus') return list.filter(function (s) { return s.focus; });
    if (filter === 'nochair') return list.filter(function (s) { return s.group === 'sector' && !hasConfirmed(s, 'chair'); });
    return list;
  }

  // ---------- drawing ----------
  function summary() {
    var segs = data.segments, sectors = segs.filter(function (s) { return s.group === 'sector'; });
    var chairs = sectors.filter(function (s) { return hasConfirmed(s, 'chair'); }).length;
    var cos = sectors.filter(function (s) { return hasConfirmed(s, 'cochair'); }).length;
    var invited = 0, partners = 0;
    segs.forEach(function (s) { (s.people || []).forEach(function (p) { if (p.status === 'invited') invited++; if (p.status === 'confirmed' && isPartner(p.role)) partners++; }); });
    var ev = 0, delhi = 0;
    segs.forEach(function (s) { (s.events || []).forEach(function (e) { if (e.status !== 'cancelled') { ev++; if (e.where === 'delhi') delhi++; } }); });
    var html = '<div class="sgd-stats">' +
      '<div class="sgd-stat"><b>' + sectors.length + '</b><span>sectors, and ' + plural(segs.length - sectors.length, 'pavilion', 'pavilions') + '</span></div>' +
      '<div class="sgd-stat"><b>' + chairs + ' of ' + sectors.length + '</b><span>sectors with a confirmed chair</span></div>' +
      '<div class="sgd-stat"><b>' + cos + ' of ' + sectors.length + '</b><span>sectors with a confirmed co-chair</span></div>' +
      '<div class="sgd-stat"><b>' + partners + '</b><span>partners confirmed (skill, university, AI)</span></div>' +
      '<div class="sgd-stat"><b>' + invited + '</b><span>invited, waiting for an answer</span></div>' +
      '<div class="sgd-stat"><b>' + ev + '</b><span>roundtables and panels planned (' + delhi + ' in Delhi)</span></div>' +
      '</div>';
    var c = cov();
    if (c) {
      var ind = {}, min = {};
      segs.forEach(function (s) { (s.industries || []).forEach(function (k) { ind[k] = 1; }); (s.ministries || []).forEach(function (k) { min[k] = 1; }); });
      var mi = c.industries.filter(function (x) { return !ind[x[0]]; }).map(function (x) { return x[1]; });
      var mm = c.ministries.filter(function (x) { return !min[x[0]]; }).map(function (x) { return x[1]; });
      html += '<p class="sgd-gaps">' + (mi.length ? '<b>Industries with no segment:</b> ' + esc(mi.join(', ')) : '<b>Every industry</b> has a segment (' + c.industries.length + ').') + '<br>' +
        (mm.length ? '<b>Ministries and departments with no segment:</b> ' + esc(mm.join(', ')) : '<b>Every major ministry and department</b> has a segment (' + c.ministries.length + ').') + '</p>';
    }
    return html;
  }

  function readyMissing() {
    var have = {};
    data.segments.forEach(function (s) { have[s.id] = 1; });
    return (data.ready_made || []).filter(function (r) { return !have[r.id]; });
  }

  function segRow(s) {
    var isOpen = openId === s.id;
    var sector = s.group === 'sector';
    var h = '<div class="sgd-seg' + (isOpen ? ' is-open' : '') + '" data-id="' + esc(s.id) + '">' +
      '<h3>' + esc(s.name) + ' <span class="sgd-badge">' + (sector ? 'Sector' : 'Pavilion') + '</span>' + (s.focus ? ' <span class="sgd-badge sgd-badge--focus">Recruit first</span>' : '') + '</h3>' +
      (sector && s.gov ? '<p><b>Industry:</b> ' + esc(s.line) + '</p><p><b>Government:</b> ' + esc(s.gov) + '</p>' : (s.line ? '<p>' + esc(s.line) + '</p>' : ''));
    h += '<div class="sgd-who">' + (sector ? pill(s, 'chair') + pill(s, 'cochair') : '') + partnerRoles().map(function (r) { return pill(s, r); }).join('') + '</div>';
    h += '<p>' + esc(eventsLine(s)) + '</p>';
    h += '<div class="sgd-row">' +
      '<button type="button" class="sgd-btn' + (isOpen ? '' : ' sgd-go') + '" data-sg="open" data-id="' + esc(s.id) + '">' + (isOpen ? 'Close' : (sector ? 'Open: people, partners, roundtables' : 'Open: partners')) + '</button>' +
      '<button type="button" class="sgd-btn" data-sg="up" data-id="' + esc(s.id) + '" aria-label="Move ' + esc(s.name) + ' up"><i class="fas fa-chevron-up" aria-hidden="true"></i></button>' +
      '<button type="button" class="sgd-btn" data-sg="down" data-id="' + esc(s.id) + '" aria-label="Move ' + esc(s.name) + ' down"><i class="fas fa-chevron-down" aria-hidden="true"></i></button>' +
      '</div>';
    if (isOpen && draft) h += editor();
    return h + '</div>';
  }

  function covChips(kind) {
    var c = cov();
    if (!c) return '';
    var list = kind === 'industries' ? c.industries : c.ministries;
    var on = {};
    (draft[kind] || []).forEach(function (k) { on[k] = 1; });
    return '<div class="sgd-f"><span>' + (kind === 'industries' ? 'Industries it covers' : 'Ministries and departments it is meant to reach') + ' <em>(team only; never shown on the website)</em></span><div class="sgd-chips">' +
      list.map(function (x) { return '<button type="button" class="sgd-chip' + (on[x[0]] ? ' is-on' : '') + '" data-sg="cov" data-kind="' + kind + '" data-k="' + esc(x[0]) + '" aria-pressed="' + (on[x[0]] ? 'true' : 'false') + '">' + esc(x[1]) + '</button>'; }).join('') +
      '</div></div>';
  }

  function personBox(p, i) {
    var saved = !!(data.segments.filter(function (s) { return s.id === openId; })[0] || { people: [] }).people.filter(function (x) { return x.id === p.id; })[0];
    var partner = isPartner(p.role);
    var orgHint = { skill: 'The sector’s skill council, or a training body', university: 'A university or institute strong in this sector', ai: 'An AI company working in this sector' }[p.role] || '';
    var who = partner
      ? '<label class="sgd-f">Kind of partner<select data-pf="role">' + options(roleChoices(true), p.role) + '</select></label>' +
        '<label class="sgd-f">Organisation <em>(what the website names)</em><input data-pf="org" value="' + esc(p.org) + '" placeholder="' + esc(orgHint) + '"></label>' +
        '<label class="sgd-f">Contact there <em>(team only)</em><input data-pf="name" value="' + esc(p.name) + '" placeholder="As they write it, with Dr. or Shri"></label>' +
        '<label class="sgd-f">Contact’s title <em>(team only)</em><input data-pf="title" value="' + esc(p.title) + '" placeholder="CEO, Registrar, Head of partnerships"></label>'
      : '<label class="sgd-f">Role<select data-pf="role">' + options(roleChoices(false), p.role) + '</select></label>' +
        '<label class="sgd-f">From<select data-pf="side">' + options(L('sides'), p.side) + '</select></label>' +
        '<label class="sgd-f">Name<input data-pf="name" value="' + esc(p.name) + '" placeholder="As they write it, with Dr. or Shri"></label>' +
        '<label class="sgd-f">Title <em>(as it should appear)</em><input data-pf="title" value="' + esc(p.title) + '" placeholder="Former Secretary, Government of India"></label>' +
        '<label class="sgd-f">Organisation<input data-pf="org" value="' + esc(p.org) + '"></label>';
    return '<div class="sgd-item" data-pi="' + i + '">' +
      '<div class="sgd-grid">' + who +
      '<label class="sgd-f">Email <em>(team only)</em><input data-pf="email" type="email" value="' + esc(p.email) + '"></label>' +
      '<label class="sgd-f">Mobile <em>(team only)</em><input data-pf="mobile" type="tel" value="' + esc(p.mobile) + '"></label>' +
      '<label class="sgd-f">Where it stands<select data-pf="status">' + options(L('person_status'), p.status) + '</select></label>' +
      '</div>' +
      '<label class="sgd-check"><input type="checkbox" data-pf="show"' + (p.show ? ' checked' : '') + (p.status === 'confirmed' ? '' : ' disabled') + '> Show on the website' + (p.status === 'confirmed' ? '' : ' <em style="font-weight:500;color:var(--muted)">(only once confirmed)</em>') + '</label>' +
      '<label class="sgd-f">Team note<textarea data-pf="note" placeholder="Who knows them, when we called, what they asked">' + esc(p.note) + '</textarea></label>' +
      '<div>' + (saved ? '<button type="button" class="sgd-btn" data-sg="letter" data-pid="' + esc(p.id) + '"><i class="fas fa-envelope" aria-hidden="true"></i>Invitation</button>' : '<span class="sgd-empty">Save, then the invitation is ready to copy.</span> ') +
      '<button type="button" class="sgd-btn sgd-no" data-sg="del-person" data-pi="' + i + '">Remove</button></div>' +
      (letter && letter.pid === p.id ? letterBox() : '') +
      '</div>';
  }

  function letterBox() {
    if (letter.error) return '<p class="sgd-note">' + esc(letter.error) + '</p>';
    if (!letter.subject) return '<p class="sgd-empty">Writing the invitation...</p>';
    var mail = 'mailto:' + encodeURIComponent(letter.to || '') + '?subject=' + encodeURIComponent(letter.subject) + '&body=' + encodeURIComponent(letter.body) + '&bcc=' + encodeURIComponent('register@bharataiinnovation.com');
    return '<div class="sgd-letter"><p class="sgd-note">Read it and make it yours before sending. Send it from your own address on our domain, not from register@; register@ stays in BCC so the team keeps a copy. Nothing is sent from here.</p>' +
      '<label class="sgd-f">Subject<input readonly value="' + esc(letter.subject) + '"></label>' +
      '<label class="sgd-f">Words<textarea readonly id="sgd-letter-body">' + esc(letter.body) + '</textarea></label>' +
      '<div class="sgd-row"><button type="button" class="sgd-btn sgd-go" data-sg="copy">Copy the words</button>' +
      '<a class="sgd-btn" href="' + esc(mail) + '">Open in my email</a>' +
      '<button type="button" class="sgd-btn" data-sg="letter-close">Close</button></div></div>';
  }

  function eventBox(e, i) {
    return '<div class="sgd-item" data-ei="' + i + '">' +
      '<div class="sgd-grid">' +
      '<label class="sgd-f">What<select data-ef="kind">' + options(L('event_kinds'), e.kind) + '</select></label>' +
      '<label class="sgd-f">Where<select data-ef="where">' + options(L('event_where'), e.where) + '</select></label>' +
      '<label class="sgd-f">Title<input data-ef="title" value="' + esc(e.title) + '"></label>' +
      '<label class="sgd-f">Date<input data-ef="date" type="date" value="' + esc(e.date) + '"></label>' +
      '<label class="sgd-f">Place <em>(campus, hall or Zoom link)</em><input data-ef="place" value="' + esc(e.place) + '"></label>' +
      '<label class="sgd-f">Where it stands<select data-ef="status">' + options(L('event_status'), e.status) + '</select></label>' +
      '</div>' +
      '<label class="sgd-f">Team note<textarea data-ef="note">' + esc(e.note) + '</textarea></label>' +
      '<div><button type="button" class="sgd-btn sgd-no" data-sg="del-event" data-ei="' + i + '">Remove</button></div>' +
      '</div>';
  }

  function editor() {
    var d = draft, sector = d.group === 'sector';
    var h = '<div class="sgd-ed">' +
      '<div class="sgd-grid">' +
      '<label class="sgd-f">Name<input data-sf="name" value="' + esc(d.name) + '" maxlength="80"></label>' +
      '<label class="sgd-f">Kind<select data-sf="group"><option value="sector"' + (sector ? ' selected' : '') + '>Sector: chair, co-chair, partners, roundtables</option><option value="pavilion"' + (sector ? '' : ' selected') + '>Pavilion: a part of the floor, with partners</option></select></label>' +
      '</div>' +
      '<label class="sgd-f">' + (sector ? 'Industry line <em>(on the website)</em>' : 'Line <em>(on the website)</em>') + '<input data-sf="line" value="' + esc(d.line) + '" maxlength="200"></label>' +
      (sector ? '<label class="sgd-f">Government line <em>(on the website: areas of work, never a ministry as taking part)</em><input data-sf="gov" value="' + esc(d.gov) + '" maxlength="200"></label>' : '') +
      '<label class="sgd-check"><input type="checkbox" data-sf="focus"' + (d.focus ? ' checked' : '') + '> Recruit first <em style="font-weight:500;color:var(--muted)">(the sectors to find a chair for before the others)</em></label>' +
      '<label class="sgd-f">Team note<textarea data-sf="note">' + esc(d.note) + '</textarea></label>' +
      covChips('industries') + (sector ? covChips('ministries') : '');
    var people = d.people || [];
    // One list underneath; each box keeps its place in it (data-pi), whichever section draws it.
    var boxes = function (partner) { return people.map(function (p, i) { return isPartner(p.role) === partner ? personBox(p, i) : ''; }).join(''); };
    if (sector) {
      var chairs = boxes(false);
      h += '<div><h4>Chair and co-chair</h4><p class="sgd-empty" style="margin:0 0 8px">Shortlist several, invite one at a time. A chair is often a former Secretary, a co-chair an industry head; any mix works.</p>' +
        (chairs || '<p class="sgd-empty">Nobody yet.</p>') +
        '<div class="sgd-row"><button type="button" class="sgd-btn" data-sg="add-person" data-role="chair"><i class="fas fa-plus" aria-hidden="true"></i>Add a chair</button>' +
        '<button type="button" class="sgd-btn" data-sg="add-person" data-role="cochair"><i class="fas fa-plus" aria-hidden="true"></i>Add a co-chair</button></div></div>';
    }
    var partners = boxes(true);
    h += '<div><h4>Partners: skill, university, AI</h4><p class="sgd-empty" style="margin:0 0 8px">Organisations, not people. A skill partner is often the sector’s skill council or a training body; a university partner hosts a campus roundtable; an AI partner shows AI at work in this sector. The website names the organisation only once confirmed and ticked.</p>' +
      (partners || '<p class="sgd-empty">No partner yet.</p>') +
      '<div class="sgd-row"><button type="button" class="sgd-btn" data-sg="add-person" data-role="skill"><i class="fas fa-plus" aria-hidden="true"></i>Add a skill partner</button>' +
      '<button type="button" class="sgd-btn" data-sg="add-person" data-role="university"><i class="fas fa-plus" aria-hidden="true"></i>Add a university partner</button>' +
      '<button type="button" class="sgd-btn" data-sg="add-person" data-role="ai"><i class="fas fa-plus" aria-hidden="true"></i>Add an AI partner</button></div></div>';
    h += '<div><h4>Roundtables and panel discussions</h4><p class="sgd-empty" style="margin:0 0 8px">Before Delhi: on a campus or over Zoom. In Delhi: on the ground; put the session in Admin, Conference too, so it is on the programme.</p>' +
      ((d.events || []).length ? d.events.map(eventBox).join('') : '<p class="sgd-empty">None yet.</p>') +
      '<div class="sgd-row"><button type="button" class="sgd-btn" data-sg="add-event"><i class="fas fa-plus" aria-hidden="true"></i>Add a roundtable or panel</button></div></div>';
    h += '<div class="sgd-row"><button type="button" class="sgd-btn sgd-go" data-sg="save"' + (busy ? ' disabled' : '') + '>Save</button>' +
      '<button type="button" class="sgd-btn" data-sg="open" data-id="' + esc(d.id) + '">Cancel</button>' +
      '<button type="button" class="sgd-btn sgd-no" data-sg="remove">Remove this segment</button></div>';
    return h + '</div>';
  }

  function draw() {
    if (!host) return;
    if (!data) { host.innerHTML = '<div class="sgd"><div class="sgd-card"><p class="sgd-empty">Loading the segments...</p></div></div>'; return; }
    var missing = readyMissing();
    var tabs = [['all', 'All'], ['sector', 'Sectors'], ['pavilion', 'Pavilions'], ['focus', 'Recruit first'], ['nochair', 'No chair yet']];
    var list = shown();
    host.innerHTML = '<div class="sgd">' +
      '<div class="sgd-card"><h2><i class="fas fa-layer-group" aria-hidden="true"></i>Segments, Delhi 2027</h2>' +
      '<p class="sgd-lead">A <b>sector</b> is one area of the economy and the public bodies that govern it. Each has a chair and a co-chair, a skill, a university and an AI partner, and its own roundtables and panel discussions: on campuses and over Zoom before the event, on the ground in Delhi. A <b>pavilion</b> is a part of the floor, and may have partners too. The website’s <a href="/exhibition#zones" target="_blank" rel="noopener">/exhibition</a> shows this list; a chair, co-chair or partner shows there only once confirmed and ticked.</p>' +
      summary() +
      (data.stored ? '' : '<p class="sgd-note">This is the ready-made list, already on the website. Change anything and it becomes yours.</p>') +
      (missing.length ? '<p class="sgd-gaps"><b>' + plural(missing.length, 'ready-made segment is', 'ready-made segments are') + ' not on the list:</b></p><div class="sgd-ready">' +
        missing.map(function (r) { return '<button type="button" class="sgd-btn" data-sg="ready" data-id="' + esc(r.id) + '"><i class="fas fa-plus" aria-hidden="true"></i>' + esc(r.name) + '</button>'; }).join('') +
        (missing.length > 1 ? '<button type="button" class="sgd-btn sgd-go" data-sg="ready-all">Add all ' + missing.length + '</button>' : '') + '</div>' : '') +
      '<div class="sgd-row" style="margin-top:10px"><button type="button" class="sgd-btn" data-sg="new"><i class="fas fa-plus" aria-hidden="true"></i>New segment</button></div>' +
      '</div>' +
      '<div class="sgd-tabs" role="group" aria-label="Show">' + tabs.map(function (t) { return '<button type="button" class="sgd-tab' + (filter === t[0] ? ' is-on' : '') + '" data-sg="filter" data-f="' + t[0] + '" aria-pressed="' + (filter === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div>' +
      (list.length ? list.map(segRow).join('') : '<div class="sgd-card"><p class="sgd-empty">' + (filter === 'focus' ? 'No sector is ticked "Recruit first" yet. Open a sector and tick it.' : filter === 'nochair' ? 'Every sector has a confirmed chair.' : 'Nothing here.') + '</p></div>') +
      '</div>';
  }

  // ---------- doing ----------
  async function load() {
    try { data = ok(await opts.api.get('/api/admin/segments')); }
    catch (e) { host.innerHTML = '<div class="sgd"><div class="sgd-card"><p class="sgd-note">The segments could not be loaded: ' + esc(e && e.message || e) + '</p><button type="button" class="sgd-btn" data-sg="reload">Try again</button></div></div>'; return; }
    if (openId) {
      var s = data.segments.filter(function (x) { return x.id === openId; })[0];
      if (s) draft = clone(s); else { openId = ''; draft = null; }
    }
    draw();
  }
  function readForm() {
    if (!draft) return;
    var ed = host.querySelector('.sgd-seg.is-open .sgd-ed');
    if (!ed) return;
    ed.querySelectorAll('[data-sf]').forEach(function (el) { var k = el.getAttribute('data-sf'); draft[k] = el.type === 'checkbox' ? el.checked : el.value; });
    ed.querySelectorAll('[data-pi]').forEach(function (box) {
      var p = draft.people[Number(box.getAttribute('data-pi'))]; if (!p || !box.classList.contains('sgd-item')) return;
      box.querySelectorAll('[data-pf]').forEach(function (el) { var k = el.getAttribute('data-pf'); p[k] = el.type === 'checkbox' ? el.checked : el.value; });
      if (p.status !== 'confirmed') p.show = false;
    });
    ed.querySelectorAll('[data-ei]').forEach(function (box) {
      var e = draft.events[Number(box.getAttribute('data-ei'))]; if (!e || !box.classList.contains('sgd-item')) return;
      box.querySelectorAll('[data-ef]').forEach(function (el) { e[el.getAttribute('data-ef')] = el.value; });
    });
  }
  async function send(fn) {
    if (busy) return;
    busy = true;
    try { await fn(); }
    catch (e) {
      var m = e && e.message || String(e);
      toast(m, 'error');
      if (/Someone else saved|no longer on the list/.test(m)) { await load(); }
    }
    finally { busy = false; draw(); }
  }
  function move(id, by) {
    var ids = data.segments.map(function (s) { return s.id; });
    var i = ids.indexOf(id), j = i + by;
    if (i < 0 || j < 0 || j >= ids.length) return;
    ids.splice(j, 0, ids.splice(i, 1)[0]);
    send(async function () { var r = ok(await opts.api.post('/api/admin/segments/order', { ids: ids })); data.segments = r.segments; });
  }

  function onClick(ev) {
    var b = ev.target.closest('[data-sg]');
    if (!b || !host.contains(b)) return;
    var act = b.getAttribute('data-sg'), id = b.getAttribute('data-id');
    if (act !== 'open' && act !== 'reload') readForm();
    if (act === 'reload') { data = null; draw(); load(); return; }
    if (act === 'filter') { filter = b.getAttribute('data-f'); draw(); return; }
    if (act === 'open') {
      if (openId === id) { openId = ''; draft = null; letter = null; }
      else { openId = id; letter = null; draft = clone(data.segments.filter(function (s) { return s.id === id; })[0]); }
      draw();
      var el = host.querySelector('.sgd-seg.is-open');
      if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
      return;
    }
    if (act === 'up' || act === 'down') { move(id, act === 'up' ? -1 : 1); return; }
    if (act === 'ready' || act === 'ready-all') {
      var ids = act === 'ready' ? [id] : readyMissing().map(function (r) { return r.id; });
      send(async function () { var r = ok(await opts.api.post('/api/admin/segments', { ready: ids })); data.segments = r.segments; data.stored = true; toast(plural(r.added.length, 'segment added', 'segments added')); });
      return;
    }
    if (act === 'new') {
      var name = (w.prompt('Name of the new segment (for example "Pharma & Medical Devices"):') || '').trim();
      if (!name) return;
      send(async function () {
        var r = ok(await opts.api.post('/api/admin/segments', { add: [{ name: name, group: 'sector' }] }));
        data.segments = r.segments; data.stored = true;
        openId = r.added[0]; draft = clone(data.segments.filter(function (s) { return s.id === openId; })[0]);
        toast('Added. Write its lines, then save.');
      });
      return;
    }
    if (!draft) return;
    if (act === 'cov') {
      var kind = b.getAttribute('data-kind'), k = b.getAttribute('data-k');
      var arr = draft[kind] || (draft[kind] = []);
      var at = arr.indexOf(k);
      if (at >= 0) arr.splice(at, 1); else arr.push(k);
      draw(); return;
    }
    if (act === 'add-person') { (draft.people = draft.people || []).push({ id: rid(), role: b.getAttribute('data-role'), side: b.getAttribute('data-role') === 'chair' ? 'government' : 'industry', name: '', title: '', org: '', email: '', mobile: '', status: 'shortlist', show: false, note: '' }); draw(); return; }
    if (act === 'del-person') { draft.people.splice(Number(b.getAttribute('data-pi')), 1); draw(); return; }
    if (act === 'add-event') { (draft.events = draft.events || []).push({ id: rid(), kind: 'roundtable', where: 'zoom', title: '', date: '', place: '', status: 'idea', note: '' }); draw(); return; }
    if (act === 'del-event') { draft.events.splice(Number(b.getAttribute('data-ei')), 1); draw(); return; }
    if (act === 'letter-close') { letter = null; draw(); return; }
    if (act === 'letter') {
      var pid = b.getAttribute('data-pid');
      letter = { pid: pid };
      draw();
      opts.api.get('/api/admin/segments/' + encodeURIComponent(openId) + '/letter/' + encodeURIComponent(pid))
        .then(ok).then(function (r) { if (letter && letter.pid === pid) { letter = { pid: pid, to: r.to, subject: r.subject, body: r.body }; draw(); } })
        .catch(function (e) { if (letter && letter.pid === pid) { letter = { pid: pid, error: e && e.message || String(e) }; draw(); } });
      return;
    }
    if (act === 'copy') {
      var t = host.querySelector('#sgd-letter-body');
      var text = 'Subject: ' + (letter.subject || '') + '\n\n' + (t ? t.value : '');
      (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject(new Error('no clipboard')))
        .then(function () { toast('Copied. Paste it into your email.'); })
        .catch(function () { if (t) { t.focus(); t.select(); } toast('Select the words and copy them with Ctrl+C.', 'info'); });
      return;
    }
    if (act === 'save') {
      var unnamed = (draft.people || []).filter(function (p) { return !String(p.name || '').trim() && !(isPartner(p.role) && String(p.org || '').trim()); }).length + (draft.events || []).filter(function (e) { return !String(e.title || '').trim(); }).length;
      if (unnamed && !w.confirm(plural(unnamed, 'row has', 'rows have') + ' no name, organisation or title and will be left out. Save anyway?')) return;
      send(async function () {
        var r = ok(await opts.api.put('/api/admin/segments/' + encodeURIComponent(draft.id), { segment: draft, rev: draft.rev || 0 }));
        data.segments = data.segments.map(function (s) { return s.id === r.segment.id ? r.segment : s; });
        data.stored = true;
        draft = clone(r.segment);
        toast('Saved. The website shows it within a minute.');
      });
      return;
    }
    if (act === 'remove') {
      var n = (draft.people || []).length + (draft.events || []).length;
      if (!w.confirm('Remove "' + draft.name + '"' + (n ? ', with its ' + plural((draft.people || []).length, 'person', 'people') + ' and ' + plural((draft.events || []).length, 'roundtable or panel', 'roundtables and panels') : '') + '? It leaves the website too.')) return;
      var gone = draft.id;
      send(async function () { var r = ok(await opts.api.del('/api/admin/segments/' + encodeURIComponent(gone))); data.segments = r.segments; data.stored = true; openId = ''; draft = null; toast('Removed.'); });
      return;
    }
  }
  function onChange(ev) {
    var el = ev.target;
    if (!draft || !el || !el.closest || !el.closest('.sgd-seg.is-open')) return;
    // Kind, a person's status: redraw so the right fields show (and "Show on the website" unlocks).
    if (el.matches('[data-sf="group"]') || el.matches('[data-pf="status"]')) { readForm(); draw(); }
  }

  w.SegmentsDesk = {
    mount: async function (el, o) {
      opts = o || {};
      if (host !== el) {
        host = el;
        host.addEventListener('click', onClick);
        host.addEventListener('change', onChange);
      }
      style();
      if (!data) draw();
      await load();
    },
  };
})(window);
