/* Admin, Delhi booths (9 Dec 2026).
 *
 * Every Delhi 2027 booth application, from /delhi-exhibit (often after picking a booth on the 3D
 * floor, /delhi-floor). Approve one: choose the booth and the price, and the booth is held for the
 * company while an emailed link lets it pay online (CCAvenue). Once paid, the booth is sold on the
 * floor, the company is a Delhi exhibitor, and its booth page asks for its logo and artwork, wall
 * by wall, at the exact print size. The team opens each file here and approves it or asks for a
 * change.
 *
 * "3D floor use" (9 Dec 2026): daily totals of what people do on /delhi-floor (visits, phones,
 * booths opened, Apply, searches), from /api/admin/delhi-booths/floor-use (table floor_use, 0074).
 * Admin only: never on a public page.
 *
 * Server: src/routes/delhi-booths.ts (/api/admin/delhi-booths...). The admin page loads this file
 * the first time the section opens and calls DelhiBoothsDesk.mount(element, { api, toast,
 * authHeaders }). One global. Styles inside.
 */
(function (w) {
  'use strict';

  var opts = null, host = null, data = null, filter = 'open', openId = 0, busy = false, links = {}, use = null, rem = null, previews = {};

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }
  function toast(msg, type) { if (opts && opts.toast) opts.toast(esc(msg), type || 'success'); }
  function ok(r) { if (!r || r.error) throw new Error((r && r.error) || 'The server sent nothing back. Try again.'); return r; }
  function inr(n) { return 'Rs ' + Number(n || 0).toLocaleString('en-IN'); }
  function day(s) {
    if (!s) return '';
    var d = new Date(String(s).replace(' ', 'T') + (String(s).length <= 10 ? 'T00:00:00+05:30' : 'Z'));
    return isNaN(d) ? String(s) : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });
  }

  function style() {
    if (document.getElementById('dbd-css')) return;
    var s = document.createElement('style');
    s.id = 'dbd-css';
    s.textContent = [
      '.dbd{--ink:#1e2140;--muted:#5b6178;--line:#e3e6ef;--soft:#f6f7fb;--accent:#c84f00;color:var(--ink);font-size:14px;line-height:1.45;display:grid;gap:14px;max-width:100%}',
      '.dbd *,.dbd *::before,.dbd *::after{box-sizing:border-box}',
      '.dbd button,.dbd input,.dbd select{font:inherit;color:inherit}',
      '.dbd-card{background:#fff;border:1px solid var(--line);border-radius:14px;padding:18px;min-width:0}',
      '.dbd-card h2{margin:0 0 6px;font-size:17px;font-weight:800;display:flex;align-items:center;gap:8px}',
      '.dbd-card h2 i{color:var(--accent)}',
      '.dbd-lead{margin:0 0 10px;color:var(--muted);max-width:95ch}',
      '.dbd-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin:10px 0 0}',
      '.dbd-stat{background:var(--soft);border-radius:12px;padding:10px 12px}.dbd-stat b{display:block;font-size:20px}.dbd-stat span{font-size:12px;color:var(--muted)}',
      '.dbd-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 12px}',
      '.dbd-tab{border:1px solid var(--line);background:#fff;border-radius:999px;padding:7px 14px;cursor:pointer;font-weight:700;font-size:13px;min-height:36px}',
      '.dbd-tab[aria-pressed=true]{background:var(--ink);color:#fff;border-color:var(--ink)}',
      '.dbd-app{border:1px solid var(--line);border-radius:12px;padding:14px;margin:0 0 10px}',
      '.dbd-app-top{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:flex-start}',
      '.dbd-app h3{margin:0;font-size:15.5px}.dbd-sub{color:var(--muted);font-size:13px;margin:2px 0 0}',
      '.dbd-pill{font-size:12px;font-weight:800;padding:3px 10px;border-radius:999px;white-space:nowrap}',
      '.dbd-pill.new{background:#eef2ff;color:#3730a3}.dbd-pill.approved{background:#fff4e0;color:#7a4a00}.dbd-pill.lapsed{background:#fdecea;color:#8a1c12}.dbd-pill.paid{background:#e6f6ec;color:#16632f}.dbd-pill.declined{background:#f1f2f6;color:#5b6178}',
      '.dbd-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:6px 16px;margin:10px 0 0;font-size:13.5px}',
      '.dbd-grid div span{color:var(--muted);display:block;font-size:12px}',
      '.dbd-what{margin:8px 0 0;font-size:13.5px;color:#3a3f57}',
      '.dbd-actions{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 0}',
      '.dbd-btn{border:1px solid var(--line);background:#fff;border-radius:10px;padding:8px 14px;cursor:pointer;font-weight:700;font-size:13px;min-height:38px}',
      '.dbd-btn.primary{background:var(--accent);border-color:var(--accent);color:#fff}',
      '.dbd-btn.danger{color:#8a1c12;border-color:#f2c4bf}',
      '.dbd-btn[disabled]{opacity:.55;cursor:wait}',
      '.dbd-form{margin:12px 0 0;padding:12px;border-radius:10px;background:var(--soft);display:grid;gap:10px}',
      '.dbd-form label{font-size:12.5px;font-weight:700;display:grid;gap:4px}',
      '.dbd-form select,.dbd-form input[type=text]{border:1px solid #ccd0dc;border-radius:8px;padding:8px 10px;min-height:38px;background:#fff;width:100%}',
      '.dbd-check{display:flex !important;align-items:center;gap:8px;font-weight:600 !important}',
      '.dbd-link{display:flex;gap:6px;align-items:center;margin:10px 0 0;flex-wrap:wrap}',
      '.dbd-link input{flex:1;min-width:220px;border:1px solid #ccd0dc;border-radius:8px;padding:8px 10px;font-size:12.5px;background:#fff}',
      '.dbd-booth{display:grid;grid-template-columns:auto 1fr;gap:12px;border:1px solid var(--line);border-radius:12px;padding:12px;margin:0 0 10px;align-items:start}',
      '.dbd-logo{width:96px;height:56px;border:1px solid var(--line);border-radius:8px;display:flex;align-items:center;justify-content:center;overflow:hidden;background:#fff;font-size:11px;color:var(--muted);text-align:center}',
      '.dbd-logo img{max-width:100%;max-height:100%;object-fit:contain}',
      '.dbd-panels{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:6px}',
      '.dbd-panels li{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:13px;padding:6px 8px;border-radius:8px;background:var(--soft)}',
      '.dbd-panels li b{min-width:110px}',
      '.dbd-rem{margin:8px 0 0;font-size:13px;color:var(--muted);background:var(--soft);border-radius:8px;padding:8px 10px}',
      '.dbd-rem b{color:var(--ink)}',
      '.dbd-switch{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:0 0 12px;padding:10px 12px;border:1px solid var(--line);border-radius:12px}',
      '.dbd-switch p{margin:0;flex:1;min-width:220px;font-size:13px;color:var(--muted)}',
      '.dbd-preview{margin:10px 0 0;border:1px solid var(--line);border-radius:10px;overflow:hidden}',
      '.dbd-preview div{font-size:12.5px;padding:8px 10px;background:var(--soft)}',
      '.dbd-preview iframe{width:100%;height:520px;border:0;background:#f5f5f5}',
      '.dbd-tag{font-size:11.5px;font-weight:800;padding:2px 8px;border-radius:999px;background:#12306e;color:#fff}',
      '.dbd-empty{color:var(--muted);padding:16px;text-align:center}',
      '.dbd-stat small{display:block;font-size:11.5px;color:var(--muted);margin-top:2px}',
      '.dbd-use{list-style:none;margin:12px 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:4px 18px;font-size:13.5px}',
      '.dbd-use li{display:flex;justify-content:space-between;gap:10px;padding:5px 0;border-bottom:1px solid var(--line)}',
      '.dbd-use li b{white-space:nowrap}',
      '@media (max-width:640px){.dbd-card{padding:14px}.dbd-booth{grid-template-columns:1fr}}',
    ].join('\n');
    document.head.appendChild(s);
  }

  function counts() {
    var c = { new: 0, approved: 0, lapsed: 0, paid: 0, declined: 0 };
    (data.applications || []).forEach(function (a) { c[a.state] = (c[a.state] || 0) + 1; });
    var b = { available: 0, held: 0, confirmed: 0, blocked: 0 };
    (data.booths || []).forEach(function (x) { b[x.status] = (b[x.status] || 0) + 1; });
    return { a: c, b: b };
  }

  function boothOptions(app) {
    var free = (data.booths || []).filter(function (b) { return b.status === 'available'; });
    var mine = app.offer && app.offer.code ? app.offer.code : '';
    var want = String(app.stand_wanted || '').toUpperCase();
    var wantName = String(app.booth_wanted || '').split(' - ')[0];
    var pick = mine || (free.some(function (b) { return b.code === want; }) ? want : '');
    if (!pick) { var same = free.filter(function (b) { return b.name === wantName; })[0]; pick = same ? same.code : (free[0] ? free[0].code : ''); }
    var groups = {};
    free.forEach(function (b) { (groups[b.name] = groups[b.name] || []).push(b); });
    if (mine && !free.some(function (b) { return b.code === mine; })) {
      var cur = (data.booths || []).filter(function (b) { return b.code === mine; })[0];
      if (cur) (groups[cur.name] = groups[cur.name] || []).unshift(cur);
    }
    var order = Object.keys(groups).sort(function (x, y) { return (x === wantName ? -1 : 0) - (y === wantName ? -1 : 0); });
    return { pick: pick, html: order.map(function (name) {
      return '<optgroup label="' + esc(name + (name === wantName ? ' (what they asked for)' : '')) + '">' + groups[name].map(function (b) {
        return '<option value="' + esc(b.code) + '" data-price="' + b.price + '"' + (b.code === pick ? ' selected' : '') + '>' + esc(b.code + ', ' + b.dim + ', ' + (b.zone || '') + ', ' + inr(b.price) + (b.code === want ? ' (their pick)' : '')) + '</option>';
      }).join('') + '</optgroup>';
    }).join('') };
  }

  function appCard(a) {
    var o = a.offer;
    var rows = [
      ['Applicant', a.name + (a.email ? ', ' + a.email : '') + (a.phone ? ', ' + a.phone : '')],
      ['Asked for', (a.booth_wanted || 'Not sure yet') + (a.stand_wanted ? ', booth ' + a.stand_wanted + ' on the floor' : '')],
      ['Product', a.product],
      ['They are', [a.company_type, a.revenue, a.stage].filter(Boolean).join(' · ')],
      ['Sells to', a.sells_to],
      ['Website', a.website],
    ];
    if (o) rows.unshift(['Approved', 'Booth ' + o.code + ' at ' + inr(o.inr) + ' + GST' + (o.list_inr && o.inr < o.list_inr ? ' (list ' + inr(o.list_inr) + ')' : '') + (o.until && a.state !== 'paid' ? ', held until ' + day(o.until) : '') + (o.by ? ', by ' + o.by : '')]);
    if (a.state === 'paid') rows.unshift(['Paid', inr(Math.round((a.paid_paise || 0) / 100)) + ' with GST, ' + day(a.paid_at)]);
    var acts = [];
    if (a.state === 'new' || a.state === 'lapsed') acts.push('<button class="dbd-btn primary" data-act="open" data-id="' + a.id + '">Approve…</button>');
    if (a.state === 'approved') {
      acts.push('<button class="dbd-btn primary" data-act="open" data-id="' + a.id + '">Change or send the link again…</button>');
      acts.push('<button class="dbd-btn" data-act="release" data-id="' + a.id + '">Let the booth go</button>');
    }
    if (a.state === 'paid' && o) acts.push('<button class="dbd-btn" data-act="page" data-code="' + esc(o.code) + '">Copy the booth page link</button>');
    if (a.state === 'new' || a.state === 'approved' || a.state === 'lapsed') acts.push('<button class="dbd-btn danger" data-act="decline" data-id="' + a.id + '">Decline</button>');
    var form = '';
    if (openId === a.id) {
      var bo = boothOptions(a);
      var price = '';
      if (o && o.code === bo.pick) price = o.inr;
      form = '<div class="dbd-form">' +
        (bo.html ? '<label>Booth<select data-f="code">' + bo.html + '</select></label>' : '<p>No booth is free on the Delhi floor.</p>') +
        '<label>Price before GST, in rupees <input type="text" inputmode="numeric" data-f="inr" value="' + esc(price) + '" placeholder="The booth\'s list price"></label>' +
        '<label class="dbd-check"><input type="checkbox" data-f="send" checked> Email them the payment link now (from the event address)</label>' +
        '<div class="dbd-actions"><button class="dbd-btn primary" data-act="approve" data-id="' + a.id + '">' + (o ? 'Save and send' : 'Approve and hold the booth') + '</button><button class="dbd-btn" data-act="close">Cancel</button></div>' +
        '<p class="dbd-sub">The booth is held for ' + (data.hold_days || 10) + ' days. The link works as long. Leave the price empty for the list price. The company is told the size only, never this booth number: numbers can change with the final layout (the organiser, 12 Dec 2026).</p></div>';
    }
    var link = links['app' + a.id] ? '<div class="dbd-link"><input readonly value="' + esc(links['app' + a.id]) + '"><button class="dbd-btn" data-act="copy" data-v="app' + a.id + '">Copy</button><a class="dbd-btn" target="_blank" rel="noopener" href="https://wa.me/' + esc(String(a.phone || '').replace(/\D/g, '').replace(/^(\d{10})$/, '91$1')) + '?text=' + encodeURIComponent('Your booth at Bharat AI Innovation Delhi 2027 is approved. Pay for it here: ' + links['app' + a.id]) + '">WhatsApp</a></div>' : '';
    return '<article class="dbd-app"><div class="dbd-app-top"><div><h3>' + esc(a.company || a.name) + '</h3><p class="dbd-sub">' + esc(a.ref) + ' · applied ' + esc(day(a.created_at)) + (a.city ? ' · ' + esc(a.city) : '') + '</p></div><span class="dbd-pill ' + esc(a.state) + '">' + esc(a.state_words) + '</span></div>' +
      '<div class="dbd-grid">' + rows.filter(function (r) { return r[1]; }).map(function (r) { return '<div><span>' + esc(r[0]) + '</span>' + esc(r[1]) + '</div>'; }).join('') + '</div>' +
      (a.what ? '<p class="dbd-what">' + esc(a.what) + '</p>' : '') +
      '<div class="dbd-actions">' + acts.join('') + '</div>' + form + link + '</article>';
  }

  // ---------- Reminders for the logo and artwork (17 Dec 2026): /api/admin/delhi-booths/reminders.
  function remSwitch() {
    if (!rem) return '<div class="dbd-switch"><p>Loading the reminders…</p></div>';
    if (rem.error) return '<div class="dbd-switch"><p>Could not load the reminders: ' + esc(rem.error) + '</p></div>';
    return '<div class="dbd-switch"><p><b>' + (rem.on ? 'Reminders are on.' : 'Reminders are off.') + '</b> When on, a company that has not sent its logo gets an email 2 and 7 days after the sale. Anything still missing (the logo, a wall, a file sent back) is asked for 21 days after the sale, then 30 and 7 days before the deadline. At most one email a booth in 3 days, 9 am to 9 pm India, each with the booth page link. Aegis group booths are left out. Ask for a change always emails the company at once.</p>' +
      '<button class="dbd-btn' + (rem.on ? '' : ' primary') + '" data-act="' + (rem.on ? 'remoff' : 'remon') + '">' + (rem.on ? 'Turn reminders off' : 'Turn reminders on') + '</button></div>';
  }
  function remDay(iso) {
    var d = new Date(iso);
    return isNaN(d) ? String(iso || '') : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });
  }
  function remLine(code) {
    var r = rem && rem.booths ? rem.booths[code] : null;
    if (!r) return '';
    var m = r.missing || {}, need = [];
    if (m.logo) need.push('logo');
    if (m.walls && m.walls.length) need.push(m.walls.join(', '));
    if (m.changes && m.changes.length) need.push(m.changes.length + (m.changes.length > 1 ? ' files' : ' file') + ' sent back');
    var sent = (r.sent || []).map(function (x) { return remDay(x.at) + ' (' + x.words + ')'; });
    var next = '';
    if (need.length && r.next) next = 'Next reminder: ' + (r.why === 'due now' ? 'within a minute' : remDay(r.next.at) + ' (' + r.next.words + ')') + (rem.on ? '' : ', once reminders are on') + '. ';
    else if (need.length) next = r.why.charAt(0).toUpperCase() + r.why.slice(1) + '. ';
    var line = '<div class="dbd-rem">' + (need.length ? '<b>Still missing:</b> ' + esc(need.join('; ')) + '. ' : '<b>Everything is in.</b> ') +
      (r.to ? 'Reminders go to ' + esc(r.to) + '. ' : '') +
      (sent.length ? 'Sent: ' + esc(sent.join(', ')) + '. ' : (need.length && r.to ? 'None sent yet. ' : '')) + esc(next) +
      (r.failed ? '<span style="color:#8a1c12">The last send failed: ' + esc(r.failed.error) + '.</span>' : '') + '</div>';
    var acts = need.length && r.to ? '<div class="dbd-actions"><button class="dbd-btn" data-act="rempreview" data-code="' + esc(code) + '">' + (previews[code] ? 'Hide the email' : 'Preview the reminder') + '</button><button class="dbd-btn" data-act="remsend" data-code="' + esc(code) + '">Send a reminder now</button></div>' : '';
    var pv = previews[code] ? '<div class="dbd-preview"><div>To ' + esc(previews[code].to) + ' · ' + esc(previews[code].subject) + '</div><iframe sandbox="" title="Reminder email" srcdoc="' + esc(previews[code].html) + '"></iframe></div>' : '';
    return line + acts + pv;
  }
  async function loadRem() {
    try { rem = ok(await opts.api.get('/api/admin/delhi-booths/reminders')); } catch (err) { rem = { error: err.message || String(err) }; }
    if (data) render();
  }

  function boothCard(b) {
    var files = (b.panels || []).map(function (p) {
      var f = p.file;
      var st = !f ? '<span class="dbd-sub">nothing yet</span>' : f.state === 'approved' ? '<span class="dbd-pill paid">approved</span>' : f.state === 'change' ? '<span class="dbd-pill lapsed">change asked</span>' : '<span class="dbd-pill approved">to check</span>';
      var acts = f ? '<button class="dbd-btn" data-act="file" data-code="' + esc(b.code) + '" data-panel="' + esc(p.id) + '" data-name="' + esc(f.name) + '">Open</button>' +
        (f.state !== 'approved' ? '<button class="dbd-btn primary" data-act="artok" data-code="' + esc(b.code) + '" data-panel="' + esc(p.id) + '">Approve</button>' : '') +
        '<button class="dbd-btn" data-act="artchange" data-code="' + esc(b.code) + '" data-panel="' + esc(p.id) + '">Ask for a change</button>' : '';
      return '<li><b>' + esc(p.label) + '</b><span>' + (p.id === 'design' ? 'space ' + p.w + ' x ' + p.h + ' m' : Math.round(p.w * 1000) + ' x ' + Math.round(p.h * 1000) + ' mm') + '</span>' + st + (f ? '<span class="dbd-sub">' + esc(f.name) + '</span>' : '') + acts + '</li>';
    }).join('');
    var link = links['page' + b.code] ? '<div class="dbd-link"><input readonly value="' + esc(links['page' + b.code]) + '"><button class="dbd-btn" data-act="copy" data-v="page' + esc(b.code) + '">Copy</button></div>' : '';
    link += remLine(b.code);
    return '<div class="dbd-booth"><div class="dbd-logo">' + (b.logo ? '<img src="' + esc(b.logo) + '" alt="">' : 'no logo yet') + '</div><div><div class="dbd-app-top"><div><h3>' + esc(b.code + ' · ' + b.company) + '</h3><p class="dbd-sub">' + esc(b.name) + '</p></div>' + (b.house ? '<span class="dbd-tag">Bharat AI Innovation design</span>' : '') + '</div>' +
      '<ul class="dbd-panels">' + files + '</ul><div class="dbd-actions"><button class="dbd-btn" data-act="page" data-code="' + esc(b.code) + '">Booth page link</button><a class="dbd-btn" target="_blank" rel="noopener" href="/delhi-floor?booth=' + encodeURIComponent(b.code) + '">See it in 3D</a></div>' + link + '</div></div>';
  }

  function render() {
    if (!host) return;
    if (!data) { host.innerHTML = '<div class="dbd"><div class="dbd-card dbd-empty">Loading…</div></div>'; return; }
    var n = counts();
    var list = (data.applications || []).filter(function (a) {
      return filter === 'all' ? true : filter === 'open' ? (a.state === 'new' || a.state === 'approved' || a.state === 'lapsed') : a.state === filter;
    });
    var tabs = [['open', 'To act on', n.a.new + n.a.approved + n.a.lapsed], ['paid', 'Paid', n.a.paid], ['declined', 'Declined', n.a.declined], ['all', 'All', (data.applications || []).length]];
    host.innerHTML = '<div class="dbd">' +
      '<section class="dbd-card"><h2><i class="fas fa-store"></i> Delhi 2027 booths</h2>' +
      '<p class="dbd-lead">Applications from <a href="/delhi-exhibit" target="_blank" rel="noopener">/delhi-exhibit</a>, usually after looking at the booth sizes on the <a href="/delhi-floor" target="_blank" rel="noopener">3D floor</a>. Approve one to hold a booth of its size and email a payment link. Once paid, the booth shows as booked on the floor, without the company’s name, and the company gets its booth page for its logo and artwork. Companies are never told a booth number: it comes with the final layout.</p>' +
      (data.ready ? '' : '<p class="dbd-lead" style="color:#8a1c12"><b>The Delhi booths are not in the database yet.</b> Run scripts/sql/delhi-booths-2027.sql on production (see its header).</p>') +
      '<div class="dbd-stats">' +
      '<div class="dbd-stat"><b>' + n.a.new + '</b><span>new applications</span></div>' +
      '<div class="dbd-stat"><b>' + n.a.approved + '</b><span>approved, not paid</span></div>' +
      '<div class="dbd-stat"><b>' + n.a.paid + '</b><span>paid online</span></div>' +
      '<div class="dbd-stat"><b>' + n.b.confirmed + '</b><span>booths sold</span></div>' +
      '<div class="dbd-stat"><b>' + n.b.held + '</b><span>booths held</span></div>' +
      '<div class="dbd-stat"><b>' + n.b.available + '</b><span>booths free</span></div>' +
      '</div></section>' +
      '<section class="dbd-card"><h2><i class="fas fa-file-signature"></i> Applications</h2><div class="dbd-tabs">' +
      tabs.map(function (t) { return '<button class="dbd-tab" data-act="filter" data-v="' + t[0] + '" aria-pressed="' + (filter === t[0]) + '">' + esc(t[1]) + ' (' + t[2] + ')</button>'; }).join('') + '</div>' +
      (list.length ? list.map(appCard).join('') : '<p class="dbd-empty">Nothing here.</p>') + '</section>' +
      '<section class="dbd-card"><h2><i class="fas fa-image"></i> Sold booths: logos and artwork</h2><p class="dbd-lead">Each company sends its logo and one file per wall from its booth page. Open a file, then approve it or say what to change (they see your note on their page and get it by email).</p>' +
      remSwitch() +
      ((data.sold || []).length ? data.sold.map(boothCard).join('') : '<p class="dbd-empty">No booth is sold yet.</p>') + '</section>' +
      useCard() + siteCard() + '</div>';
  }

  // ---------- 3D floor use: totals for the last 7 and 30 days (India dates), nothing about anyone.
  var USE_SIZES = { pod: 'Startup Pod', sbo: 'Startup Booth', exp: 'Explorer Booth', inn: 'Innovator Booth', ent: 'Enterprise Booth', acc: 'Accelerator Booth', flag: 'Flagship Pavilion', mega: 'Mega Pavilion' };
  var USE_LINES = [
    ['phone', 'Visits on a phone'], ['desktop', 'Visits on a computer'], ['evening', 'Opened the cocktail evening'],
    ['no3d', 'Could not run 3D, saw the 2D plan'], ['lite', 'Slow device, lighter crowd'],
    ['from_exhibition', 'Came from /exhibition'], ['from_site', 'Came from another page of the site'], ['from_app', 'Came from the Delhi app'], ['from_outside', 'Came from outside the site (a shared link)'],
    ['mode_tour', 'Pressed Tour'], ['tour_end', 'Watched the tour to the end'], ['mode_walk', 'Walked the floor'], ['mode_plan', 'Switched to the 2D plan'], ['mode_explore', 'Pressed Explore'],
    ['booth', 'Booths opened'], ['apply', 'Pressed Apply on a booth'], ['apply_page', 'Pressed Apply elsewhere on the page'],
    ['find', 'Searches that found something'], ['find_miss', 'Searches that found nothing'], ['chip', 'Picked a booth size above the floor'],
    ['list', 'Opened the booth list'], ['list_booth', 'Picked a booth from the list'], ['copy', 'Copied a booth link'], ['music', 'Turned the music on or off']
  ];
  function useSum(days) {
    var t = {};
    if (!use || !use.rows) return t;
    var from = new Date(Date.parse(use.today + 'T00:00:00Z') - (days - 1) * 86400000).toISOString().slice(0, 10);
    use.rows.forEach(function (r) { if (r.day >= from) t[r.k] = (t[r.k] || 0) + Number(r.n || 0); });
    return t;
  }
  function useCard() {
    var head = '<section class="dbd-card"><h2><i class="fas fa-cubes"></i> 3D floor use</h2>';
    if (!use) return head + '<p class="dbd-empty">Loading…</p></section>';
    if (use.error) return head + '<p class="dbd-empty">Could not load: ' + esc(use.error) + '</p></section>';
    if (!use.ready) return head + '<p class="dbd-lead" style="color:#8a1c12"><b>Not counting yet.</b> The table is not in the database. Run migrations/0074_floor_use.sql on production (see its header).</p></section>';
    var d = useSum(1), wk = useSum(7), mo = useSum(30);
    function v(t, k) { return k.reduce(function (s, x) { return s + (t[x] || 0); }, 0); }
    function tile(label, k) { return '<div class="dbd-stat"><b>' + v(wk, k) + '</b><span>' + esc(label) + '</span><small>today ' + v(d, k) + ' · 30 days ' + v(mo, k) + '</small></div>'; }
    var visits = ['open', 'no3d'];
    var lines = USE_LINES.concat(Object.keys(USE_SIZES).map(function (k) { return ['booth_' + k, 'Opened ' + (/^[AEIOU]/.test(USE_SIZES[k]) ? 'an ' : 'a ') + USE_SIZES[k]]; }));
    return head + '<p class="dbd-lead">What people do on <a href="/delhi-floor" target="_blank" rel="noopener">/delhi-floor</a>, added up by day. Big numbers are the last 7 days. Only counts: no names, no addresses, nothing about the person. Only the team sees this.</p>' +
      '<div class="dbd-stats">' + tile('visits', visits) + tile('booths opened', ['booth']) + tile('pressed Apply', ['apply', 'apply_page']) + tile('searches', ['find', 'find_miss']) + tile('could not run 3D', ['no3d']) + '</div>' +
      '<ul class="dbd-use">' + lines.map(function (l) { return '<li><span>' + esc(l[1]) + '</span><b>' + (wk[l[0]] || 0) + ' <span class="dbd-sub" style="display:inline">/ ' + (mo[l[0]] || 0) + '</span></b></li>'; }).join('') + '</ul>' +
      '<p class="dbd-sub" style="margin-top:8px">Each line: last 7 days / last 30 days.</p></section>';
  }
  // The website's own buttons (24 Dec 2026, public/js/site-use.js), from the same table.
  var SITE_LINES = [
    ['site_pass', 'Pressed a pass button'], ['site_pg_register', 'Opened the pass form'],
    ['site_booth', 'Pressed Apply for a booth'], ['site_pg_exhibit', 'Opened the booth form'], ['site_floor', 'Went to the 3D floor'],
    ['site_partner', 'Went to the sponsor page'], ['site_speak', 'Pressed Speak'], ['site_buyer', 'Went to Hosted Buyers'],
    ['site_contact', 'Went to Contact'], ['site_phone', 'Pressed the phone number'], ['site_email', 'Pressed the email address'], ['site_whatsapp', 'Pressed WhatsApp']
  ];
  function siteCard() {
    if (!use || use.error || !use.ready) return '';
    var d = useSum(1), wk = useSum(7), mo = useSum(30);
    return '<section class="dbd-card"><h2><i class="fas fa-hand-pointer"></i> Website buttons</h2>' +
      '<p class="dbd-lead">What people press on the website, added up by day since 24 December 2026. Only counts: nothing about the person.</p>' +
      '<ul class="dbd-use">' + SITE_LINES.map(function (l) { return '<li><span>' + esc(l[1]) + '</span><b>' + (wk[l[0]] || 0) + ' <span class="dbd-sub" style="display:inline">/ ' + (mo[l[0]] || 0) + '</span></b></li>'; }).join('') + '</ul>' +
      '<p class="dbd-sub" style="margin-top:8px">Each line: last 7 days / last 30 days. Today: ' + SITE_LINES.reduce(function (s, l) { return s + (d[l[0]] || 0); }, 0) + ' in all.</p></section>';
  }
  async function loadUse() {
    try { use = ok(await opts.api.get('/api/admin/delhi-booths/floor-use')); } catch (err) { use = { error: err.message || String(err) }; }
    if (data) render();   // before the booths arrive (or if they failed) the page shows its own message
  }

  async function load() {
    data = ok(await opts.api.get('/api/admin/delhi-booths'));
    render();
    loadRem();
  }

  async function act(el) {
    var a = el.getAttribute('data-act');
    if (a === 'filter') { filter = el.getAttribute('data-v'); render(); return; }
    if (a === 'open') { openId = Number(el.getAttribute('data-id')); render(); return; }
    if (a === 'close') { openId = 0; render(); return; }
    if (a === 'copy') {
      var v = links[el.getAttribute('data-v')] || '';
      try { await navigator.clipboard.writeText(v); toast('Copied.'); } catch (e) { toast('Select the link and copy it.', 'error'); }
      return;
    }
    if (busy) return;
    busy = true;
    el.disabled = true;
    try {
      if (a === 'approve') {
        var id = Number(el.getAttribute('data-id'));
        var box = el.closest('.dbd-form');
        var code = box.querySelector('[data-f=code]');
        if (!code || !code.value) throw new Error('Choose a booth.');
        var r = ok(await opts.api.post('/api/admin/delhi-booths/' + id + '/approve', { code: code.value, inr: box.querySelector('[data-f=inr]').value.trim(), send: box.querySelector('[data-f=send]').checked }));
        links['app' + id] = r.link;
        openId = 0;
        toast(r.emailed ? 'Approved. Booth ' + r.code + ' is held and the link is emailed.' : r.email_error ? 'Approved and held, but the email did not go: ' + r.email_error + '. Copy the link below.' : 'Approved and held. Copy the link below.', r.email_error ? 'error' : 'success');
        await load();
      } else if (a === 'release' || a === 'decline') {
        var rid = Number(el.getAttribute('data-id'));
        var sure = a === 'decline' ? 'Decline this application? Any booth held for it goes back on the market. No email is sent: use the saved reply "Booth application: not this time" on the Inquiries desk.' : 'Let this booth go back on the market? The payment link stops working.';
        if (!w.confirm(sure)) return;
        ok(await opts.api.post('/api/admin/delhi-booths/' + rid + '/release', { decline: a === 'decline' }));
        toast(a === 'decline' ? 'Declined.' : 'The booth is back on the market.');
        await load();
      } else if (a === 'page') {
        var pc = el.getAttribute('data-code');
        var pr = ok(await opts.api.post('/api/admin/delhi-booths/booth/' + encodeURIComponent(pc) + '/page-link', {}));
        links['page' + pc] = pr.link;
        render();
      } else if (a === 'remon' || a === 'remoff') {
        if (a === 'remon' && !w.confirm('Turn on the logo and artwork reminders? A booth that is due gets its email within a minute (9 am to 9 pm India), one booth a minute.')) return;
        rem = ok(await opts.api.post('/api/admin/delhi-booths/reminders', { on: a === 'remon' }));
        toast(rem.on ? 'Reminders are on.' : 'Reminders are off.');
        render();
      } else if (a === 'rempreview') {
        var rc = el.getAttribute('data-code');
        if (previews[rc]) { delete previews[rc]; render(); return; }
        var pvr = ok(await opts.api.get('/api/admin/delhi-booths/booth/' + encodeURIComponent(rc) + '/reminder'));
        if (pvr.none) { toast(pvr.why || 'Nothing to remind.'); return; }
        previews[rc] = pvr;
        render();
      } else if (a === 'remsend') {
        var sc = el.getAttribute('data-code');
        var who = rem && rem.booths && rem.booths[sc] ? rem.booths[sc].to : 'the booth contact';
        if (!w.confirm('Email ' + who + ' a reminder now, with what is still missing and the booth page link?')) return;
        var sr = ok(await opts.api.post('/api/admin/delhi-booths/booth/' + encodeURIComponent(sc) + '/reminder', {}));
        toast('Reminder sent to ' + sr.to + '.');
        await loadRem();
      } else if (a === 'artok' || a === 'artchange') {
        var note = '';
        if (a === 'artchange') { note = w.prompt('What should they change? They see this on their booth page.') || ''; if (!note.trim()) return; }
        var ar = ok(await opts.api.post('/api/admin/delhi-booths/booth/' + encodeURIComponent(el.getAttribute('data-code')) + '/art/' + encodeURIComponent(el.getAttribute('data-panel')), { state: a === 'artok' ? 'approved' : 'change', note: note }));
        toast(a === 'artok' ? 'Approved.' : ar.emailed ? 'Saved and emailed to ' + ar.emailed + '. They also see your note on their page.' : 'Saved. They see your note on their page, but the email did not go (no contact address?): tell them yourself.');
        await load();
      } else if (a === 'file') {
        var res = await fetch('/api/admin/delhi-booths/booth/' + encodeURIComponent(el.getAttribute('data-code')) + '/art/' + encodeURIComponent(el.getAttribute('data-panel')), { headers: opts.authHeaders ? opts.authHeaders() : {} });
        if (!res.ok) throw new Error('The file could not be opened.');
        var blob = await res.blob();
        var url = URL.createObjectURL(blob);
        var link = document.createElement('a');
        link.href = url; link.download = el.getAttribute('data-name') || 'artwork';
        document.body.appendChild(link); link.click(); link.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      }
    } catch (err) {
      toast(err.message || String(err), 'error');
    } finally {
      busy = false;
      if (el.isConnected) el.disabled = false;
    }
  }

  w.DelhiBoothsDesk = {
    mount: async function (el, o) {
      opts = o; host = el; style();
      if (!host.getAttribute('data-dbd')) {
        host.setAttribute('data-dbd', '1');
        host.addEventListener('click', function (e) {
          var t = e.target.closest('[data-act]');
          if (t && host.contains(t)) { if (t.tagName === 'A') return; e.preventDefault(); act(t); }
        });
        host.addEventListener('change', function (e) {
          if (e.target.matches('[data-f=code]')) {
            var opt = e.target.selectedOptions[0];
            var inp = e.target.closest('.dbd-form').querySelector('[data-f=inr]');
            if (inp && opt) inp.placeholder = 'List price: Rs ' + Number(opt.getAttribute('data-price') || 0).toLocaleString('en-IN');
          }
        });
      }
      render();
      loadUse();
      try { await load(); } catch (err) { host.innerHTML = '<div class="dbd"><div class="dbd-card dbd-empty">Could not load the Delhi booths: ' + esc(err.message) + ' <button class="dbd-btn" onclick="loadAdminDelhiBooths()">Try again</button></div></div>'; }
    },
  };
})(window);
