/* Admin, AI Agent Summit 2027 (event 3, 15 Nov 2026). The summit's own dashboard inside
 * the Bharat AI admin: headline numbers, who registered (with Confirm for Buyer and
 * Investor passes), showcase applications and partner enquiries.
 *
 * Data: GET /api/admin/agent-summit/overview; Confirm: POST /api/admin/agent-summit/passes/:id/confirm
 * (routes/agent-summit.ts). Applications and partner enquiries are worked on the
 * Inquiries desk; this screen lists them and opens the desk on their type.
 *
 * On the day (26 Nov 2026): tabs Problem board, On the day and Report, from
 * GET /api/admin/agent-summit/day and /report: publish buyers' problems, the running order
 * and the room's scoring, voting links, Break the agent, and the Agents of India report switch.
 *
 * 27 Nov 2026: tabs Directory (GET /api/admin/agent-summit/directory, POST .../directory/:id: list a
 * paid showcase company in the public agent directory, with the words shown) and Updates list
 * (GET /api/admin/agent-summit/updates: who signed up for news, by who they are, as a CSV).
 *
 * The admin page loads this file the first time the section opens and calls
 * SummitDesk.mount(element, { api, toast, openInquiries }). One global, SummitDesk.
 */
(function (w) {
  'use strict';

  var opts = null;
  var host = null;
  var data = null;
  var tab = 'passes';
  var q = '';
  var show = 'all';
  var day = null;
  var rep = null;
  var dir = null;
  var upd = null;
  var grp = null;
  var mcs = null;
  var trs = null;
  var tms = null; // Showcase teams (1 Dec 2026)

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }
  function rs(paise) { return '&#8377;' + (Number(paise || 0) / 100).toLocaleString('en-IN', { maximumFractionDigits: 0 }); }
  function num(n) { return Number(n || 0).toLocaleString('en-IN'); }
  function toast(msg, type) { if (opts && opts.toast) opts.toast(esc(msg), type || 'success'); }
  function ist(s) {
    if (!s) return '';
    var d = new Date(String(s).replace(' ', 'T') + (/[zZ]|[+-]\d\d:?\d\d$/.test(String(s)) ? '' : 'Z'));
    if (isNaN(d)) return esc(s);
    return d.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  }
  var STATUS = { 'new': 'New', responded: 'Replied', in_progress: 'In talks', won: 'Won', lost: 'Lost', closed: 'Closed', waitlisted: 'Waitlisted' };

  function passState(a) {
    var badge = String(a.badge_type || '');
    if (badge === 'Buyer Pass' || badge === 'Investor Pass') {
      return a.confirmed_at ? { key: 'confirmed', html: '<span class="asd-ok">Confirmed</span>' } : { key: 'check', html: '<span class="asd-warn">To confirm</span>' };
    }
    if (Number(a.paid_paise || 0) > 0) return { key: 'paid', html: '<span class="asd-ok">Paid ' + rs(a.paid_paise) + '</span>' };
    if (String(a.payment_status || '').toLowerCase() === 'waived' && badge !== 'Visitor Pass') return { key: 'free', html: '<span class="asd-ok">Complimentary</span>' };
    if (String(a.payment_status || '').toLowerCase() === 'pending') return { key: 'unpaid', html: '<span class="asd-off">Not paid' + (a.last_order ? ' (' + esc(a.last_order) + ')' : '') + '</span>' };
    return { key: 'free', html: '<span class="asd-muted">Free</span>' };
  }

  function tiles(s) {
    var t = [
      ['fa-users', num(s.registered), 'Registrations', 'all passes'],
      ['fa-indian-rupee-sign', rs(s.paise), 'Received online', num(s.passes_paid != null ? s.passes_paid : s.paid) + ' paid passes' + (s.packages_paid ? ', ' + num(s.packages_paid) + ' showcase packages' : '')],
      ['fa-user-check', num(s.review), 'To confirm', 'Buyer and Investor passes'],
      ['fa-robot', num(s.applications), 'Showcase applications', num(s.applications_new) + ' new'],
      ['fa-handshake', num(s.partners), 'Partner enquiries', 'Sponsorship'],
    ];
    return '<div class="asd-tiles">' + t.map(function (x) {
      return '<div class="asd-tile"><i class="fas ' + x[0] + '" aria-hidden="true"></i><b>' + x[1] + '</b><span>' + x[2] + '</span><small>' + x[3] + '</small></div>';
    }).join('') + '</div>';
  }

  function mix(passes) {
    var order = ['Visitor Pass', 'Delegate Pass', 'VIP Pass', 'Academic Pass', 'Buyer Pass', 'Investor Pass'];
    var by = {};
    passes.forEach(function (a) { by[a.badge_type] = (by[a.badge_type] || 0) + 1; });
    var max = Math.max.apply(null, order.map(function (k) { return by[k] || 0; }).concat([1]));
    return '<div class="asd-mix">' + order.map(function (k) {
      var n = by[k] || 0;
      return '<div class="asd-mixrow"><span>' + esc(k.replace(' Pass', '')) + '</span><i style="width:' + Math.round(n / max * 100) + '%"></i><b>' + num(n) + '</b></div>';
    }).join('') + '</div>';
  }

  // Email registrants (30 Nov 2026): kept here so a redraw does not lose what was typed.
  var compose = false, cs = '', cm = '', ca = 'all';
  function composeHTML() {
    var aud = [['all', 'Every confirmed pass'], ['Visitor Pass', 'Visitor'], ['Delegate Pass', 'Delegate'], ['VIP Pass', 'VIP'], ['Academic Pass', 'Academic'], ['Buyer Pass', 'Buyer'], ['Investor Pass', 'Investor'], ['Exhibitor', 'Exhibitor']];
    return '<div class="asd-compose"><b>Email registrants</b><span class="asd-sub">Confirmed passes only, nobody who has unsubscribed, each person once per subject. Blank lines make paragraphs; links work.</span>'
      + '<input id="asd-cs" maxlength="140" placeholder="Subject" value="' + esc(cs) + '">'
      + '<textarea id="asd-cm" rows="7" placeholder="Message">' + esc(cm) + '</textarea>'
      + '<div class="asd-bar"><select id="asd-ca">' + aud.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (ca === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>'
      + '<button type="button" class="asd-btn" data-act="ann-test">Send me a test</button>'
      + '<button type="button" class="asd-btn asd-primary" data-act="ann-send">Send</button>'
      + '<button type="button" class="asd-btn" data-act="compose">Close</button></div></div>';
  }

  function passesTable(passes) {
    var needle = q.toLowerCase();
    var rows = passes.filter(function (a) {
      var st = passState(a).key;
      if (show === 'check' && st !== 'check') return false;
      if (show === 'paid' && st !== 'paid') return false;
      if (show === 'unpaid' && st !== 'unpaid') return false;
      if (show.indexOf('pass:') === 0 && a.badge_type !== show.slice(5)) return false;
      if (!needle) return true;
      return [a.name, a.email, a.mobile, a.company, a.job_title, a.city].join(' ').toLowerCase().indexOf(needle) !== -1;
    });
    var filter = '<div class="asd-bar">'
      + '<input type="search" id="asd-q" placeholder="Search name, email, mobile, company" value="' + esc(q) + '">'
      + '<select id="asd-show">'
      + [['all', 'Everyone'], ['check', 'To confirm'], ['paid', 'Paid'], ['unpaid', 'Not paid yet'], ['pass:Visitor Pass', 'Visitor'], ['pass:Delegate Pass', 'Delegate'], ['pass:VIP Pass', 'VIP'], ['pass:Academic Pass', 'Academic'], ['pass:Buyer Pass', 'Buyer'], ['pass:Investor Pass', 'Investor']]
        .map(function (o) { return '<option value="' + esc(o[0]) + '"' + (show === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('')
      + '</select>'
      + '<span class="asd-count">' + num(rows.length) + ' of ' + num(passes.length) + '</span>'
      + '<button type="button" class="asd-btn" data-act="csv"><i class="fas fa-download" aria-hidden="true"></i> CSV</button>'
      + '<button type="button" class="asd-btn asd-primary" data-act="passes"><i class="fas fa-ticket" aria-hidden="true"></i> Email entry passes</button>'
      + '<button type="button" class="asd-btn" data-act="remind"><i class="fas fa-bell" aria-hidden="true"></i> Remind unpaid</button>'
      + '<button type="button" class="asd-btn" data-act="compose"><i class="fas fa-envelope" aria-hidden="true"></i> Email registrants</button>'
      + '</div>';
    if (compose) filter += composeHTML();
    if (!rows.length) return filter + '<p class="asd-empty">' + (passes.length ? 'Nobody matches.' : 'Nobody has registered for the AI Agent Summit yet. The form is at /ai-agent-summit/attend.') + '</p>';
    return filter + '<div class="asd-wrap"><table class="asd-table"><thead><tr><th>Person</th><th>Organisation</th><th>Pass</th><th>Status</th><th>Registered</th><th></th></tr></thead><tbody>'
      + rows.map(function (a) {
        var st = passState(a);
        return '<tr><td><b>' + esc(a.name) + '</b><div class="asd-sub">' + esc(a.email) + ' &middot; ' + esc(a.mobile) + '</div></td>'
          + '<td>' + esc(a.company) + (a.job_title ? '<div class="asd-sub">' + esc(a.job_title) + '</div>' : '') + (a.city ? '<div class="asd-sub">' + esc(a.city) + '</div>' : '') + '</td>'
          + '<td>' + esc(a.badge_type) + '</td><td>' + st.html + '</td><td class="asd-nowrap">' + ist(a.registration_date) + '</td>'
          + '<td>' + (st.key === 'check' ? '<button type="button" class="asd-btn asd-primary" data-act="confirm" data-id="' + Number(a.id) + '">Confirm</button>'
            : st.key !== 'unpaid' ? '<button type="button" class="asd-btn" data-act="passlink" data-id="' + Number(a.id) + '">Pass link</button>' : '') + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  // How many of a package's slots are paid (a custom booth takes an Enterprise slot), or its rate.
  function slotText(pk, k) {
    var p = pk[k] || {};
    if (!p.slots) return p.per_sqft ? ' (Rs ' + num(p.per_sqft) + ' a sq ft)' : '';
    var sold = Number(p.sold) || 0;
    Object.keys(pk).forEach(function (o) { if (pk[o].shares === k) sold += Number(pk[o].sold) || 0; });
    return ' (' + num(sold) + ' of ' + num(p.slots) + ' paid)';
  }

  // Accept and send the pay link, send it again, or paid (26 Nov 2026). The package can be
  // changed before accepting: the select starts on the one they applied for (an application
  // for the old pod starts on the first package). A custom booth also takes its size.
  function payCell(r) {
    if (r.paid_at) return '<span class="asd-pill asd-s-won">Paid ' + rs(r.paid_paise) + '</span><div class="asd-sub">' + ist(r.paid_at) + '</div>';
    var pk = (data && data.packages) || {};
    var cur = r.accepted_package || r.package_key;
    if (!pk[cur]) cur = Object.keys(pk)[0];
    var sel = '<select class="asd-pkg" data-pkg-for="' + Number(r.id) + '" aria-label="Package for ' + esc(r.agent) + '">' + Object.keys(pk).map(function (k) {
      return '<option value="' + esc(k) + '"' + (k === cur ? ' selected' : '') + '>' + esc(pk[k].label + slotText(pk, k)) + '</option>';
    }).join('') + '</select>'
      + '<input type="number" class="asd-sqft" data-sqft-for="' + Number(r.id) + '" min="200" max="2000" step="1" value="' + (Number(r.sqft) || 200) + '" title="Booth size in sq ft" aria-label="Booth size in sq ft for ' + esc(r.agent) + '"' + (pk[cur] && pk[cur].per_sqft ? '' : ' hidden') + '>';
    var price = r.price_inr ? '<div class="asd-sub">&#8377;' + num(r.price_inr) + ' + GST</div>' : '';
    if (r.accepted_at) {
      return '<span class="asd-pill">Link sent</span><div class="asd-sub">' + ist(r.link_sent_at) + '</div>' + price + sel
        + '<button type="button" class="asd-btn" data-act="accept" data-id="' + Number(r.id) + '">Resend link</button>';
    }
    return price + sel + '<button type="button" class="asd-btn asd-primary" data-act="accept" data-id="' + Number(r.id) + '">Accept and send pay link</button>';
  }

  function appsTable(apps) {
    var head = '<div class="asd-bar"><span class="asd-count">' + num(apps.length) + ' applications</span>'
      + '<button type="button" class="asd-btn" data-act="desk" data-type="agent_showcase"><i class="fas fa-inbox" aria-hidden="true"></i> Work them on the Enquiries desk</button></div>';
    if (!apps.length) return head + '<p class="asd-empty">No showcase applications yet. The form is at /ai-agent-summit/showcase.</p>';
    return head + '<div class="asd-wrap"><table class="asd-table"><thead><tr><th>Agent</th><th>Package</th><th>Category and stage</th><th>Contact</th><th>Payment</th><th>Status</th><th>Received</th></tr></thead><tbody>'
      + apps.map(function (r) {
        return '<tr><td><b>' + esc(r.agent) + '</b><div class="asd-sub">' + esc(r.company) + '</div><div class="asd-sub asd-clip">' + esc(r.summary) + '</div>'
          + (r.demo_url ? '<a class="asd-link" href="' + esc(/^https?:/i.test(r.demo_url) ? r.demo_url : 'https://' + r.demo_url) + '" target="_blank" rel="noopener">Demo link</a>' : '') + '</td>'
          + '<td>' + esc(r.package) + (r.sqft ? '<div class="asd-sub">' + num(r.sqft) + ' sq ft</div>' : '') + '</td><td>' + esc(r.category) + '<div class="asd-sub">' + esc(r.stage) + '</div></td>'
          + '<td>' + esc(r.contact) + '<div class="asd-sub">' + esc(r.email) + '</div><div class="asd-sub">' + esc(r.phone) + '</div></td>'
          + '<td class="asd-pay">' + payCell(r) + '</td>'
          + '<td><span class="asd-pill asd-s-' + esc(r.status) + '">' + esc(STATUS[r.status] || r.status) + '</span></td><td class="asd-nowrap">' + ist(r.created_at) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  function partnersTable(list) {
    var head = '<div class="asd-bar"><span class="asd-count">' + num(list.length) + ' partner enquiries</span>'
      + '<button type="button" class="asd-btn" data-act="desk" data-type="sponsorship"><i class="fas fa-inbox" aria-hidden="true"></i> Work them on the Enquiries desk</button></div>';
    if (!list.length) return head + '<p class="asd-empty">No partner enquiries yet. The form is at /ai-agent-summit/partners.</p>';
    return head + '<div class="asd-wrap"><table class="asd-table"><thead><tr><th>Who</th><th>Interested in</th><th>Contact</th><th>Status</th><th>Received</th></tr></thead><tbody>'
      + list.map(function (r) {
        return '<tr><td><b>' + esc(r.name) + '</b><div class="asd-sub">' + esc(r.company) + (r.job_title ? ', ' + esc(r.job_title) : '') + '</div></td>'
          + '<td>' + esc(r.tier) + '</td><td>' + esc(r.email) + '<div class="asd-sub">' + esc(r.phone) + '</div></td>'
          + '<td><span class="asd-pill asd-s-' + esc(r.status) + '">' + esc(STATUS[r.status] || r.status) + '</span></td><td class="asd-nowrap">' + ist(r.created_at) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  // ---- On the day (26 Nov 2026) ----
  function boardTab() {
    if (!day) return '<p class="asd-empty">Loading the problem board...</p>';
    var list = day.problems || [];
    var up = list.filter(function (p) { return p.published_at; }).length;
    var head = '<div class="asd-bar"><span class="asd-count">' + num(list.length) + ' problems sent, ' + num(up) + ' on the board</span>'
      + '<a class="asd-btn" href="/ai-agent-summit/problems#board" target="_blank" rel="noopener"><i class="fas fa-external-link-alt" aria-hidden="true"></i> See the board</a></div>'
      + '<p class="asd-sub">Tidy the words if you need to, then put a problem on the board. The sender is emailed the first time it goes up. Their company is named only if they said so. A partner problem (sold on the partners page, Rs 1,50,000) also shows the partner and the prize it offers, and goes to the top of the board.</p>';
    if (!list.length) return head + '<p class="asd-empty">No problems yet. Buyers send them at /ai-agent-summit/problems.</p>';
    return head + '<div class="asd-wrap"><table class="asd-table"><thead><tr><th>As sent</th><th>Words on the board</th><th>From</th><th>On the board</th></tr></thead><tbody>'
      + list.map(function (p) {
        return '<tr><td><div class="asd-sub">' + esc(p.sector) + '</div>' + esc(p.problem) + (p.volume ? '<div class="asd-sub">How often: ' + esc(p.volume) + '</div>' : '') + '<div class="asd-sub">' + ist(p.created_at) + '</div></td>'
          + '<td><textarea class="asd-text" data-board-text="' + Number(p.id) + '" rows="4" aria-label="Words on the board">' + esc(p.board_text || p.problem) + '</textarea>'
          + '<label class="asd-sub">Partner (a partner problem)<input class="asd-in" data-board-partner="' + Number(p.id) + '" maxlength="120" value="' + esc(p.partner || '') + '" placeholder="Leave empty if none"></label>'
          + '<label class="asd-sub">Prize<input class="asd-in" data-board-prize="' + Number(p.id) + '" maxlength="200" value="' + esc(p.prize || '') + '" placeholder="For example: Rs 1,00,000 for the best agent"></label></td>'
          + '<td>' + esc(p.name) + '<div class="asd-sub">' + esc(p.company) + (p.show_name ? ', may be named' : ', keep off the board') + '</div><div class="asd-sub">' + esc(p.email) + '</div></td>'
          + '<td class="asd-nowrap">' + (p.published_at
            ? '<span class="asd-ok">Since ' + ist(p.published_at) + '</span><div class="asd-acts2"><button type="button" class="asd-btn" data-act="pb-save" data-id="' + Number(p.id) + '">Save words</button><button type="button" class="asd-btn" data-act="pb-hide" data-id="' + Number(p.id) + '">Take it down</button></div>'
            : '<button type="button" class="asd-btn asd-primary" data-act="pb-publish" data-id="' + Number(p.id) + '">Put on the board</button>') + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  function dayTab() {
    if (!day) return '<p class="asd-empty">Loading...</p>';
    var v = day.voters || {};
    var out = '';
    if (!day.ready) {
      out += '<div class="asd-note"><b>Run migration 0067 first.</b> Until it runs, the running order, the scores and Break the agent cannot be saved. In a terminal, in the app folder:'
        + '<pre class="asd-pre">' + esc(day.migration) + '</pre></div>';
    }
    out += '<div class="asd-block"><h4>Voting links</h4><p class="asd-sub">' + num(v.eligible) + ' passes come with a vote (Delegate, VIP and Academic paid; Buyer and Investor confirmed). '
      + num(v.sent) + ' have been emailed their link. Each click emails up to ' + num(v.per_click) + ' more. People can also ask for their link on the voting page.</p>'
      + '<div class="asd-acts2"><button type="button" class="asd-btn asd-primary" data-act="vote-links"' + (v.eligible > v.sent ? '' : ' disabled') + '>' + (v.eligible > v.sent ? 'Email the next ' + num(Math.min(v.per_click, v.eligible - v.sent)) : v.eligible ? 'Everyone has their link' : 'No one with a vote yet') + '</button>'
      + '<a class="asd-btn" href="/ai-agent-summit/vote" target="_blank" rel="noopener">Open the voting page</a></div></div>';
    var slots = day.slots || [];
    out += '<div class="asd-block"><h4>Running order and scoring</h4><p class="asd-sub">Open scoring for a slot when its ten minutes end, and close it when the next one ends. A slot shows on the hall screen once '
      + num(day.min_votes) + ' people have scored it. <a class="asd-link" href="/ai-agent-summit/screen" target="_blank" rel="noopener">Open the hall screen</a></p>'
      + '<div class="asd-row"><textarea class="asd-text" id="asd-slot-lines" rows="3" placeholder="One per line: Company | Agent" aria-label="Companies to add"></textarea>'
      + '<button type="button" class="asd-btn" data-act="slots-add"' + (day.ready ? '' : ' disabled') + '>Add to the running order</button></div>';
    if (slots.length) {
      out += '<div class="asd-wrap"><table class="asd-table"><thead><tr><th>#</th><th>Company and agent</th><th>Scoring</th><th>Votes</th><th>Score</th><th></th></tr></thead><tbody>'
        + slots.map(function (s) {
          var st = s.state === 'open' ? '<span class="asd-ok">Open now</span>' : s.state === 'closed' ? '<span class="asd-muted">Closed</span>' : '<span class="asd-muted">Waiting</span>';
          var b = s.state === 'open'
            ? '<button type="button" class="asd-btn" data-act="slot-state" data-state="closed" data-id="' + Number(s.id) + '">Close scoring</button>'
            : '<button type="button" class="asd-btn asd-primary" data-act="slot-state" data-state="open" data-id="' + Number(s.id) + '">' + (s.state === 'closed' ? 'Reopen' : 'Open scoring') + '</button>';
          if (!Number(s.votes)) b += '<button type="button" class="asd-btn" data-act="slot-delete" data-id="' + Number(s.id) + '">Remove</button>';
          return '<tr><td>' + num(s.position) + '</td><td><b>' + esc(s.company) + '</b><div class="asd-sub">' + esc(s.agent) + '</div></td><td>' + st + '</td><td>' + num(s.votes) + '</td>'
            + '<td>' + (s.score != null ? Number(s.score).toFixed(2) : '') + '</td><td><div class="asd-acts2">' + b + '</div></td></tr>';
        }).join('') + '</tbody></table></div>';
    }
    out += '</div>';
    var br = day.breaks || [];
    out += '<div class="asd-block"><h4>Break the agent</h4><p class="asd-sub">Record a break once the company at the booth has confirmed it. The hall screen shows who has the most.</p>'
      + '<div class="asd-row"><input class="asd-in" id="asd-br-who" placeholder="Who broke it (shown on screen)" maxlength="80" aria-label="Who broke it">'
      + '<input class="asd-in" id="asd-br-agent" placeholder="Which agent" maxlength="120" aria-label="Which agent">'
      + '<input class="asd-in" id="asd-br-what" placeholder="What it did, in one line" maxlength="200" aria-label="What it did">'
      + '<button type="button" class="asd-btn asd-primary" data-act="break-add"' + (day.ready ? '' : ' disabled') + '>Record the break</button></div>';
    if (br.length) {
      out += '<div class="asd-wrap"><table class="asd-table"><thead><tr><th>Who</th><th>Agent</th><th>What</th><th>When</th><th></th></tr></thead><tbody>'
        + br.map(function (b) {
          return '<tr><td><b>' + esc(b.breaker) + '</b></td><td>' + esc(b.agent) + '</td><td>' + esc(b.what) + '</td><td class="asd-nowrap">' + ist(b.created_at) + '</td>'
            + '<td><button type="button" class="asd-btn" data-act="break-del" data-id="' + Number(b.id) + '">Remove</button></td></tr>';
        }).join('') + '</tbody></table></div>';
    }
    return out + '</div>';
  }

  function reportTab() {
    if (!rep) return '<p class="asd-empty">Loading the report...</p>';
    var t = function (title, list) {
      if (!list || !list.length) return '';
      return '<div class="asd-rp"><h4>' + esc(title) + '</h4>' + list.map(function (x) { return '<div class="asd-rp-row"><span>' + esc(x.label) + '</span><b>' + num(x.n) + '</b></div>'; }).join('') + '</div>';
    };
    return '<div class="asd-bar"><span class="asd-count">' + (rep.published ? '<span class="asd-ok">Public</span> at /ai-agent-summit/report' : 'Not public: the page says it launches on stage on 16 April') + '</span>'
      + '<div class="asd-acts2"><button type="button" class="asd-btn' + (rep.published ? '' : ' asd-primary') + '" data-act="report-toggle">' + (rep.published ? 'Take the report down' : 'Publish the report') + '</button>'
      + '<a class="asd-btn" href="/ai-agent-summit/report" target="_blank" rel="noopener">Open the page</a></div></div>'
      + '<p class="asd-sub">' + num(rep.applications) + ' showcase applications and ' + num(rep.teams) + ' challenge teams so far. A group smaller than ' + num(rep.min_group)
      + ' is left out of every table, here and on the page, so no company can be picked out.</p>'
      + '<div class="asd-rp-grid">' + t('What the agents do', rep.categories) + t('How far along', rep.stages) + t('Languages', rep.languages) + t('Cities', rep.cities)
      + t('Team size', rep.team_sizes) + t('Founded', rep.founded) + t('Challenge team size', rep.challenge_sizes) + '</div>';
  }

  // ---- The agent directory and the updates list (27 Nov 2026) ----
  function dirTab() {
    if (!dir) return '<p class="asd-empty">Loading the directory...</p>';
    var list = dir.companies || [];
    var up = list.filter(function (r) { return r.listed_at; }).length;
    var head = '<div class="asd-bar"><span class="asd-count">' + num(list.length) + ' accepted, ' + num(up) + ' in the directory</span>'
      + '<a class="asd-btn" href="/ai-agent-summit/companies" target="_blank" rel="noopener"><i class="fas fa-external-link-alt" aria-hidden="true"></i> See the directory</a></div>'
      + '<p class="asd-sub">A company can go in once its package is paid. Tidy the words first if you need to: the page shows the company, the agent, the category, these words, the website, the city and the languages, never a person or a price. The company is emailed the first time it goes up.</p>';
    if (!list.length) return head + '<p class="asd-empty">No accepted applications yet. Accept one on the Showcase applications tab.</p>';
    return head + '<div class="asd-wrap"><table class="asd-table"><thead><tr><th>Company and agent</th><th>Words in the directory</th><th>Payment</th><th>In the directory</th></tr></thead><tbody>'
      + list.map(function (r) {
        var id = Number(r.id);
        var off = !r.directory_ok && !r.agreed_at;
        var cell = r.listed_at
          ? '<span class="asd-ok">Since ' + ist(r.listed_at) + '</span><div class="asd-acts2"><button type="button" class="asd-btn" data-act="dir-save" data-id="' + id + '">Save words</button><button type="button" class="asd-btn" data-act="dir-hide" data-id="' + id + '">Take it off</button></div>'
          : !r.paid_at ? '<span class="asd-muted">Once paid</span><div class="asd-acts2"><button type="button" class="asd-btn" data-act="dir-save" data-id="' + id + '">Save words</button></div>'
          : '<button type="button" class="asd-btn asd-primary" data-act="dir-list" data-id="' + id + '">' + (off ? 'List, they agreed' : 'Put in the directory') + '</button>';
        return '<tr><td><b>' + esc(r.agent) + '</b><div class="asd-sub">' + esc(r.company) + '</div><div class="asd-sub">' + esc(r.category_label) + (r.city ? ', ' + esc(r.city) : '') + '</div>'
          + (r.website ? '<a class="asd-link" href="' + esc(r.website) + '" target="_blank" rel="noopener">' + esc(r.domain) + '</a>' : '<div class="asd-sub">No website given</div>')
          + (off ? '<div class="asd-warn">Asked to be kept out of the directory</div>' : '') + '</td>'
          + '<td><textarea class="asd-text" data-dir-text="' + id + '" rows="4" maxlength="700" aria-label="Words in the directory">' + esc(r.directory_text || r.as_sent) + '</textarea></td>'
          + '<td class="asd-nowrap">' + (r.paid_at ? '<span class="asd-ok">Paid ' + ist(r.paid_at) + '</span>' : '<span class="asd-muted">Accepted ' + ist(r.accepted_at) + ', not paid</span>') + '</td>'
          + '<td class="asd-nowrap">' + cell + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  function updTab() {
    if (!upd) return '<p class="asd-empty">Loading the updates list...</p>';
    var out = '';
    if (!upd.ready) {
      out += '<div class="asd-note"><b>Run migration 0068 first.</b> Until it runs, the sign-up form on the site says the list opens in a day or two, and nobody is saved. In a terminal, in the app folder:'
        + '<pre class="asd-pre">' + esc(upd.migration) + '</pre></div>';
    }
    out += '<div class="asd-bar"><span class="asd-count">' + num(upd.total) + ' people want news, ' + num(upd.whatsapp) + ' also on WhatsApp</span>'
      + '<button type="button" class="asd-btn" data-act="upd-csv"' + (upd.total ? '' : ' disabled') + '><i class="fas fa-download" aria-hidden="true"></i> Download the list</button></div>'
      + '<p class="asd-sub">They signed up on the summit site to hear when accepted companies are announced and when the running order is ready. Nothing is sent from here: send from your email or WhatsApp tools, and only the news they asked for.</p>';
    if ((upd.roles || []).length) out += '<div class="asd-rp-grid"><div class="asd-rp"><h4>Who they are</h4>' + upd.roles.map(function (x) { return '<div class="asd-rp-row"><span>' + esc(x.label) + '</span><b>' + num(x.n) + '</b></div>'; }).join('') + '</div></div>';
    var rows = upd.rows || [];
    if (!rows.length) return out + '<p class="asd-empty">Nobody yet. The form is on the summit home page and the directory page.</p>';
    var label = {}; (upd.roles || []).forEach(function (x) { label[x.role] = x.label; });
    return out + '<div class="asd-wrap"><table class="asd-table"><thead><tr><th>Email</th><th>Who</th><th>WhatsApp</th><th>Signed up</th></tr></thead><tbody>'
      + rows.slice(0, 300).map(function (r) {
        return '<tr><td>' + esc(r.email) + (r.name || r.company ? '<div class="asd-sub">' + esc([r.name, r.company].filter(Boolean).join(', ')) + '</div>' : '') + '</td><td>' + esc(label[r.role] || r.role) + '</td>'
          + '<td>' + esc(r.whatsapp) + '</td><td class="asd-nowrap">' + ist(r.created_at) + '</td></tr>';
      }).join('') + '</tbody></table></div>' + (rows.length > 300 ? '<p class="asd-sub">The newest 300 are shown. The download has all ' + num(rows.length) + '.</p>' : '');
  }

  function updCsv() {
    var cols = ['email', 'name', 'company', 'role', 'whatsapp', 'page', 'created_at', 'updated_at'];
    var cell = function (v) { var s = String(v == null ? '' : v); if (/^[=+\-@]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
    var body = [cols.join(',')].concat(((upd && upd.rows) || []).map(function (r) { return cols.map(function (k) { return cell(r[k]); }).join(','); })).join(String.fromCharCode(10));
    var link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([body], { type: 'text/csv' }));
    link.download = 'ai-agent-summit-2027-updates-list.csv';
    document.body.appendChild(link); link.click(); link.remove();
  }

  // ---- Group passes and tours (29 Nov 2026) ----
  var rs = function (paise) { return '&#8377;' + (Number(paise || 0) / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 }); };
  function grpTab() {
    if (!grp) return '<p class="asd-empty">Loading group bookings...</p>';
    var list = grp.groups || [];
    var paid = list.filter(function (g) { return g.status === 'paid'; });
    var out = '<div class="asd-bar"><span class="asd-count">' + num(paid.length) + ' groups paid, ' + num(paid.reduce(function (n, g) { return n + Number(g.qty || 0); }, 0)) + ' passes</span>'
      + '<a class="asd-btn" href="/ai-agent-summit/group" target="_blank" rel="noopener"><i class="fas fa-external-link-alt" aria-hidden="true"></i> The booking page</a></div>'
      + '<p class="asd-sub">Delegate or VIP Passes booked together and paid online: 10% off each for 5 to 9 people, 15% off for 10 or more. Each person gets their pass when the money arrives. Someone who got a pass of their own meanwhile is passed over: refund or swap that place with the buyer.</p>';
    if (!grp.ready) return out + '<p class="asd-empty">Group booking needs the group_orders table (migration 0059).</p>';
    if (!list.length) return out + '<p class="asd-empty">No group bookings yet.</p>';
    return out + '<div class="asd-wrap"><table class="asd-table"><thead><tr><th>Booked by</th><th>Passes</th><th>People</th><th>Payment</th></tr></thead><tbody>'
      + list.map(function (g) {
        var b = g.buyer || {};
        var over = (g.members || []).filter(function (p) { return p.status === 'passed over'; }).length;
        return '<tr><td>' + esc(b.name) + '<div class="asd-sub">' + esc(b.company) + '</div><div class="asd-sub">' + esc(b.email) + ', ' + esc(b.mobile) + '</div><div class="asd-sub">' + ist(g.created_at) + '</div></td>'
          + '<td class="asd-nowrap">' + num(g.qty) + ' x ' + esc(g.pass) + '<div class="asd-sub">' + num(g.pct) + '% off, ' + rs(g.unit_inr * 100) + ' each + GST</div></td>'
          + '<td>' + (g.members || []).map(function (p) { return esc(p.name) + ' <span class="asd-sub">' + esc(p.email) + (p.status ? ', ' + esc(p.status) : '') + '</span>'; }).join('<br>') + '</td>'
          + '<td class="asd-nowrap">' + (g.status === 'paid' ? '<span class="asd-ok">Paid ' + rs(g.amount_paise) + '</span><div class="asd-sub">' + ist(g.paid_at) + '</div>' : esc(g.order_status || 'not paid')) + (over ? '<div class="asd-sub"><b>' + num(over) + ' passed over</b></div>' : '') + '<div class="asd-sub">' + esc(g.order_id) + '</div></td></tr>';
      }).join('') + '</tbody></table></div>';
  }
  function tourFields(t) {
    var id = t ? Number(t.id) : 0;
    var f = function (k, label, type, val, extra) { return '<label class="asd-sub">' + label + '<input class="asd-in" data-tf="' + id + ':' + k + '" type="' + type + '" value="' + esc(val == null ? '' : val) + '"' + (extra || '') + '></label>'; };
    return f('theme', 'Theme', 'text', t ? t.theme : '', ' maxlength="120" placeholder="Finance agents"') + f('starts_at', 'Starts (16 April)', 'time', t ? t.starts_at : '11:00')
      + f('minutes', 'Minutes', 'number', t ? t.minutes : 45, ' min="10" max="180"') + f('capacity', 'People', 'number', t ? t.capacity : 12, ' min="1" max="200"')
      + f('meet_at', 'Meet at', 'text', t ? t.meet_at : '', ' maxlength="160" placeholder="The information desk"') + f('guide', 'Led by', 'text', t ? t.guide : '', ' maxlength="120"');
  }
  function trsTab() {
    if (!trs) return '<p class="asd-empty">Loading the tours...</p>';
    var out = '';
    if (!trs.ready) {
      out += '<div class="asd-note"><b>Run migration 0070 first.</b> Until it runs, walks cannot be added, and pass holders who sign in on the tours page are told the walks are not set yet. In a terminal, in the app folder:'
        + '<pre class="asd-pre">' + esc(trs.migration) + '</pre></div>';
    }
    var list = trs.tours || [];
    out += '<div class="asd-bar"><span class="asd-count">' + num(list.length) + ' walks, ' + num(list.reduce(function (n, t) { return n + (t.people || []).length; }, 0)) + ' people booked</span>'
      + '<a class="asd-btn" href="/ai-agent-summit/tours" target="_blank" rel="noopener"><i class="fas fa-external-link-alt" aria-hidden="true"></i> The tours page</a></div>'
      + '<p class="asd-sub">Guided walks of the showcase floor on 16 April. Delegate, VIP and confirmed Buyer and Investor pass holders sign in on the tours page with their email and mobile, see the walks with their times, and book one each; they are emailed. The times are shown only to people who sign in. The theme routes on the same page are built from the directory by themselves.</p>'
      + '<div class="asd-note"><b>Add a walk</b><div class="asd-tour-f">' + tourFields(null) + '<button type="button" class="asd-btn asd-primary" data-act="tour-add">Add the walk</button></div></div>';
    if (!list.length) return out + '<p class="asd-empty">No walks yet.</p>';
    return out + '<div class="asd-wrap"><table class="asd-table"><thead><tr><th>Walk</th><th>Booked</th><th></th></tr></thead><tbody>'
      + list.map(function (t) {
        var ppl = t.people || [];
        return '<tr><td><div class="asd-tour-f">' + tourFields(t) + '</div></td>'
          + '<td>' + num(ppl.length) + ' of ' + num(t.capacity) + (ppl.length ? '<div class="asd-sub">' + ppl.map(function (p) { return esc(p.name) + ' (' + esc(p.badge_type) + (p.company ? ', ' + esc(p.company) : '') + ')'; }).join('<br>') + '</div>' : '') + '</td>'
          + '<td class="asd-nowrap"><div class="asd-acts2"><button type="button" class="asd-btn" data-act="tour-save" data-id="' + Number(t.id) + '">Save</button>'
          + '<button type="button" class="asd-btn" data-act="' + (t.open ? 'tour-close' : 'tour-open') + '" data-id="' + Number(t.id) + '">' + (t.open ? 'Close booking' : 'Open booking') + '</button>'
          + (ppl.length ? '' : '<button type="button" class="asd-btn" data-act="tour-del" data-id="' + Number(t.id) + '">Delete</button>') + '</div>'
          + (t.open ? '' : '<div class="asd-sub">Closed: not shown to new people</div>') + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }
  function tourBody(id) {
    var o = { id: id || undefined };
    host.querySelectorAll('[data-tf^="' + (id || 0) + ':"]').forEach(function (i) { o[i.getAttribute('data-tf').split(':')[1]] = i.value; });
    return o;
  }
  function mcTab() {
    if (!mcs) return '<p class="asd-empty">Loading the masterclasses...</p>';
    var list = mcs.masterclasses || [];
    var out = '';
    if (!mcs.ready) {
      out += '<div class="asd-note"><b>Run migration 0071 first.</b> Until it runs, nobody can book a masterclass seat: the page says seats open shortly. In a terminal, in the app folder:'
        + '<pre class="asd-pre">' + esc(mcs.migration) + '</pre></div>';
    }
    var paid = list.reduce(function (n, m) { return n + Number(m.paid || 0); }, 0);
    out += '<div class="asd-bar"><span class="asd-count">' + num(paid) + ' seats paid, ' + rs(paid * mcs.price_inr * 118) + ' with GST</span>'
      + '<a class="asd-btn" href="/ai-agent-summit/masterclasses" target="_blank" rel="noopener"><i class="fas fa-external-link-alt" aria-hidden="true"></i> The masterclasses page</a></div>'
      + '<p class="asd-sub">A seat is an add-on to any summit pass: &#8377;' + num(mcs.price_inr) + ' + GST, ' + num(mcs.seats) + ' seats each, 90 minutes. People book with the email and mobile on their pass and pay online; the pass itself is not changed. A seat being paid for is held for an hour. Each person gets their time by email.</p>';
    return out + list.map(function (m) {
      var ppl = m.people || [];
      return '<div class="asd-note"><b>' + esc(m.time) + ': ' + esc(m.title) + '</b> <span class="asd-sub">' + (m.lead ? 'with ' + esc(m.lead) : 'lead to be announced') + '</span>'
        + '<div class="asd-sub">' + num(m.paid) + ' of ' + num(mcs.seats) + ' paid' + (m.held ? ', ' + num(m.held) + ' being paid for now' : '') + '</div>'
        + (ppl.length ? '<div class="asd-wrap"><table class="asd-table"><thead><tr><th>Name</th><th>Contact</th><th>Pass</th><th>Paid</th></tr></thead><tbody>'
          + ppl.map(function (p) {
            return '<tr><td>' + esc(p.name) + '<div class="asd-sub">' + esc(p.job_title) + (p.company ? ', ' + esc(p.company) : '') + '</div></td><td>' + esc(p.email) + '<div class="asd-sub">' + esc(p.mobile) + '</div></td>'
              + '<td>' + esc(p.badge_type) + '</td><td class="asd-nowrap">' + rs(p.amount_paise) + '<div class="asd-sub">' + ist(p.paid_at) + '</div><div class="asd-sub">' + esc(p.order_id) + '</div></td></tr>';
          }).join('') + '</tbody></table></div>' : '')
        + '</div>';
    }).join('');
  }
  async function loadMcs() {
    try { mcs = await opts.api.get('/api/admin/agent-summit/masterclasses'); if (!mcs || !mcs.ok) throw new Error((mcs && mcs.error) || 'No answer'); }
    catch (e) { mcs = null; toast('Could not load the masterclasses: ' + (e && e.message), 'error'); }
    draw();
  }
  // Showcase teams (1 Dec 2026): each paid package's team passes. The team page is the company's own
  // (/summit-team?t=); the team opens it here to add or remove people for them, or emails the link.
  function tmsTab() {
    if (!tms) return '<p class="asd-empty">Loading showcase teams...</p>';
    var list = tms.teams || [];
    var out = '<div class="asd-bar"><span class="asd-count">' + num(list.length) + ' paid packages, ' + num(list.reduce(function (n, t) { return n + Number(t.used || 0); }, 0)) + ' of ' + num(list.reduce(function (n, t) { return n + Number((t.quota || {}).n || 0); }, 0)) + ' team passes given</span></div>'
      + '<p class="asd-sub">Startup 2, Growth 4 (1 VIP), Enterprise and Custom 6 (2 VIP), each with lunch and the cocktail evening. The company adds its people on its team page (the link is in its payment email). Open it here to add or remove someone for them. A removed person keeps a Visitor Pass.</p>';
    if (!list.length) return out + '<p class="asd-empty">No paid showcase packages yet.</p>';
    return out + '<div class="asd-wrap"><table class="asd-table"><thead><tr><th>Company</th><th>Package</th><th>Team</th><th></th></tr></thead><tbody>'
      + list.map(function (t) {
        var q = t.quota || {};
        return '<tr><td>' + esc(t.company) + (t.agent && t.agent !== t.company ? '<div class="asd-sub">' + esc(t.agent) + '</div>' : '') + '<div class="asd-sub">' + esc((t.contact || {}).name) + ', ' + esc((t.contact || {}).email) + '</div></td>'
          + '<td class="asd-nowrap">' + esc(t.package) + '<div class="asd-sub">' + num(t.used) + ' of ' + num(q.n) + ' given' + (q.vip ? ', ' + num(t.vip_used) + ' of ' + num(q.vip) + ' VIP' : '') + '</div></td>'
          + '<td>' + ((t.members || []).map(function (m) { return esc(m.name) + ' <span class="asd-sub">' + esc(m.vip ? 'VIP' : 'Exhibitor') + (m.contact ? ', contact' : '') + (m.checked_in ? ', checked in' : '') + '</span>'; }).join('<br>') || '<span class="asd-sub">Nobody yet</span>') + '</td>'
          + '<td class="asd-nowrap"><a class="asd-btn" href="' + esc(t.link) + '" target="_blank" rel="noopener"><i class="fas fa-users" aria-hidden="true"></i> Open team page</a> '
          + '<button type="button" class="asd-btn" data-act="tm-email" data-id="' + Number(t.id) + '"><i class="fas fa-envelope" aria-hidden="true"></i> Email the link</button></td></tr>';
      }).join('') + '</tbody></table></div>';
  }
  async function loadTms() {
    try { tms = await opts.api.get('/api/admin/agent-summit/teams'); if (!tms || !tms.ok) throw new Error((tms && tms.error) || 'No answer'); }
    catch (e) { tms = null; toast('Could not load showcase teams: ' + (e && e.message), 'error'); }
    draw();
  }
  async function loadGrp() {
    try { grp = await opts.api.get('/api/admin/agent-summit/groups'); if (!grp || !grp.ok) throw new Error((grp && grp.error) || 'No answer'); }
    catch (e) { grp = null; toast('Could not load group bookings: ' + (e && e.message), 'error'); }
    draw();
  }
  async function loadTrs() {
    try { trs = await opts.api.get('/api/admin/agent-summit/tours'); if (!trs || !trs.ok) throw new Error((trs && trs.error) || 'No answer'); }
    catch (e) { trs = null; toast('Could not load the tours: ' + (e && e.message), 'error'); }
    draw();
  }

  async function loadDir() {
    try { dir = await opts.api.get('/api/admin/agent-summit/directory'); if (!dir || !dir.ok) throw new Error((dir && dir.error) || 'No answer'); }
    catch (e) { dir = null; toast('Could not load the directory: ' + (e && e.message), 'error'); }
    draw();
  }
  async function loadUpd() {
    try { upd = await opts.api.get('/api/admin/agent-summit/updates'); if (!upd || !upd.ok) throw new Error((upd && upd.error) || 'No answer'); }
    catch (e) { upd = null; toast('Could not load the updates list: ' + (e && e.message), 'error'); }
    draw();
  }

  async function loadDay() {
    try { day = await opts.api.get('/api/admin/agent-summit/day'); if (!day || !day.ok) throw new Error((day && day.error) || 'No answer'); }
    catch (e) { day = null; toast('Could not load On the day: ' + (e && e.message), 'error'); }
    draw();
  }
  async function loadReport() {
    try { rep = await opts.api.get('/api/admin/agent-summit/report'); if (!rep || !rep.ok) throw new Error((rep && rep.error) || 'No answer'); }
    catch (e) { rep = null; toast('Could not load the report: ' + (e && e.message), 'error'); }
    draw();
  }
  async function dayPost(path, body, okMsg, after) {
    try {
      var r = await opts.api.post(path, body || {});
      if (r && r.ok) { if (okMsg) toast(typeof okMsg === 'function' ? okMsg(r) : okMsg); }
      else toast((r && r.error) || 'That did not work.', 'error');
    } catch (e) { toast('That did not work: ' + (e && e.message), 'error'); }
    if (after) await after(); else await loadDay();
  }

  function draw() {
    if (!host) return;
    var d = data || {};
    var s = d.sales || {};
    var passes = d.passes || [];
    var tabs = [['passes', 'Passes', num(passes.length)], ['apps', 'Showcase applications', num((d.applications || []).length)], ['tms', 'Showcase teams', tms ? num((tms.teams || []).reduce(function (n, t) { return n + Number(t.used || 0); }, 0)) : ''], ['partners', 'Partner enquiries', num((d.partners || []).length)],
      ['dir', 'Directory', dir ? num((dir.companies || []).filter(function (r) { return r.listed_at; }).length) : ''], ['upd', 'Updates list', upd ? num(upd.total) : ''],
      ['grp', 'Group passes', grp ? num((grp.groups || []).length) : ''], ['mcs', 'Masterclasses', mcs ? num((mcs.masterclasses || []).reduce(function (n, m) { return n + Number(m.paid || 0); }, 0)) : ''], ['trs', 'Tours', trs ? num((trs.tours || []).length) : ''],
      ['board', 'Problem board', day ? num((day.problems || []).length) : ''], ['day', 'On the day', ''], ['report', 'Report', '']];
    host.innerHTML = '<div class="asd">'
      + '<div class="asd-card asd-head"><div><h2><i class="fas fa-robot" aria-hidden="true"></i> AI Agent Summit 2027</h2>'
      + '<p class="asd-lead">Friday 16 April 2027, World Trade Center Mumbai. Event 3 in this app: passes and payments run through the same checkout, receipts and invoices as Mumbai.</p></div>'
      + '<div class="asd-acts"><a class="asd-btn" href="/ai-agent-summit/" target="_blank" rel="noopener"><i class="fas fa-external-link-alt" aria-hidden="true"></i> Open the summit site</a>'
      + '<button type="button" class="asd-btn" data-act="reload"><i class="fas fa-rotate" aria-hidden="true"></i> Refresh</button></div></div>'
      + tiles(s)
      + '<div class="asd-card"><h3>Pass mix</h3>' + mix(passes) + '</div>'
      + '<div class="asd-card"><div class="asd-tabs" role="tablist">' + tabs.map(function (t) {
        return '<button type="button" role="tab" class="asd-tab' + (tab === t[0] ? ' on' : '') + '" aria-selected="' + (tab === t[0]) + '" data-tab="' + t[0] + '">' + esc(t[1]) + ' <span>' + t[2] + '</span></button>';
      }).join('') + '</div>'
      + (tab === 'passes' ? passesTable(passes) : tab === 'apps' ? appsTable(d.applications || []) : tab === 'tms' ? tmsTab() : tab === 'partners' ? partnersTable(d.partners || [])
        : tab === 'dir' ? dirTab() : tab === 'upd' ? updTab() : tab === 'grp' ? grpTab() : tab === 'mcs' ? mcTab() : tab === 'trs' ? trsTab() : tab === 'board' ? boardTab() : tab === 'day' ? dayTab() : reportTab())
      + '</div></div>';
    var qi = host.querySelector('#asd-q');
    if (qi) qi.addEventListener('input', function () { q = qi.value; var pos = qi.selectionStart; draw(); var n = host.querySelector('#asd-q'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} } });
    var si = host.querySelector('#asd-show');
    if (si) si.addEventListener('change', function () { show = si.value; draw(); });
  }

  function csv() {
    var cols = ['name', 'email', 'mobile', 'company', 'job_title', 'city', 'industry', 'badge_type', 'payment_status', 'paid_paise', 'confirmed_at', 'registration_source', 'registration_date'];
    var cell = function (v) { var s = String(v == null ? '' : v); if (/^[=+\-@]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
    var body = [cols.join(',')].concat(((data && data.passes) || []).map(function (a) { return cols.map(function (k) { return cell(a[k]); }).join(','); })).join(String.fromCharCode(10));
    var link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([body], { type: 'text/csv' }));
    link.download = 'ai-agent-summit-2027-passes.csv';
    document.body.appendChild(link); link.click(); link.remove();
  }

  async function load() {
    try {
      data = await opts.api.get('/api/admin/agent-summit/overview');
      if (!data || !data.sales) throw new Error((data && data.error) || 'No answer');
      draw();
    } catch (e) {
      host.innerHTML = '<div class="asd"><div class="asd-card"><p class="asd-off">Could not load the AI Agent Summit numbers: ' + esc(e && e.message) + '</p><button type="button" class="asd-btn" data-act="reload">Try again</button></div></div>';
    }
  }

  async function onClick(ev) {
    var b = ev.target.closest('[data-act],[data-tab]');
    if (!b || !host.contains(b)) return;
    if (b.dataset.tab) {
      tab = b.dataset.tab; draw();
      if ((tab === 'board' || tab === 'day') && !day) loadDay();
      if (tab === 'report' && !rep) loadReport();
      if (tab === 'dir' && !dir) loadDir();
      if (tab === 'upd' && !upd) loadUpd();
      if (tab === 'grp' && !grp) loadGrp();
      if (tab === 'mcs' && !mcs) loadMcs();
      if (tab === 'trs' && !trs) loadTrs();
      if (tab === 'tms' && !tms) loadTms();
      return;
    }
    var act = b.dataset.act;
    if (act === 'reload') { load(); if (day) loadDay(); if (rep) loadReport(); if (dir) loadDir(); if (upd) loadUpd(); if (grp) loadGrp(); if (mcs) loadMcs(); if (trs) loadTrs(); if (tms) loadTms(); return; }
    var did = Number(b.dataset.id);
    if (act === 'dir-list' || act === 'dir-save' || act === 'dir-hide') {
      var dta = host.querySelector('[data-dir-text="' + did + '"]');
      var drow = ((dir && dir.companies) || []).filter(function (x) { return Number(x.id) === did; })[0] || {};
      var agreedNow = false;
      if (act === 'dir-hide' && !w.confirm('Take ' + (drow.agent || 'this company') + ' out of the directory?')) return;
      if (act === 'dir-list' && !drow.directory_ok && !drow.agreed_at) {
        if (!w.confirm((drow.company || 'This company') + ' asked to be kept out of the directory. List it only if they have since agreed in writing. Have they?')) return;
        agreedNow = true;
      }
      var body = { text: dta ? dta.value : undefined };
      if (act !== 'dir-save') body.list = act === 'dir-list';
      if (agreedNow) body.agreed = true;
      b.disabled = true;
      await dayPost('/api/admin/agent-summit/directory/' + did, body,
        function (r) { return act === 'dir-hide' ? 'Taken out of the directory.' : act === 'dir-save' ? 'Words saved.' : 'In the directory.' + (r.emailed ? ' The company has been emailed.' : ''); }, loadDir);
      return;
    }
    if (act === 'upd-csv') { updCsv(); return; }
    if (act === 'tour-add' || act === 'tour-save' || act === 'tour-close' || act === 'tour-open') {
      var tb = tourBody(act === 'tour-add' ? 0 : did);
      if (act === 'tour-close') tb.open = false;
      if (act === 'tour-save' || act === 'tour-open') tb.open = act === 'tour-open' ? true : !!(((trs && trs.tours) || []).filter(function (x) { return Number(x.id) === did; })[0] || {}).open;
      b.disabled = true;
      await dayPost('/api/admin/agent-summit/tours', tb, act === 'tour-add' ? 'Walk added.' : act === 'tour-close' ? 'Booking closed for this walk.' : act === 'tour-open' ? 'Booking open.' : 'Saved.', loadTrs);
      return;
    }
    if (act === 'tour-del') {
      if (!w.confirm('Delete this walk?')) return;
      b.disabled = true;
      await dayPost('/api/admin/agent-summit/tours/' + did + '/delete', {}, 'Walk deleted.', loadTrs);
      return;
    }
    if (act === 'pb-publish' || act === 'pb-save' || act === 'pb-hide') {
      var ta = host.querySelector('[data-board-text="' + did + '"]');
      if (act === 'pb-hide' && !w.confirm('Take this problem off the board?')) return;
      b.disabled = true;
      var pbp = host.querySelector('[data-board-partner="' + did + '"]'), pbz = host.querySelector('[data-board-prize="' + did + '"]');
      await dayPost('/api/admin/agent-summit/problems/' + did + '/publish', { publish: act !== 'pb-hide', text: ta ? ta.value : undefined, partner: pbp ? pbp.value : undefined, prize: pbz ? pbz.value : undefined },
        function (r) { return act === 'pb-hide' ? 'Taken off the board.' : act === 'pb-save' ? 'Words saved.' : 'On the board.' + (r.emailed ? ' The sender has been emailed.' : ''); });
      return;
    }
    if (act === 'vote-links') {
      if (!w.confirm('Email voting links to the next people with a vote?')) return;
      b.disabled = true;
      await dayPost('/api/admin/agent-summit/vote-links', {}, function (r) { return 'Emailed ' + num(r.sent) + (r.failed ? ', ' + num(r.failed) + ' failed' : '') + '. ' + num(r.left) + ' still to send.'; });
      return;
    }
    if (act === 'slots-add') {
      var lines = (host.querySelector('#asd-slot-lines') || {}).value || '';
      if (!lines.trim()) { toast('Write one company per line, as Company | Agent.', 'error'); return; }
      b.disabled = true;
      await dayPost('/api/admin/agent-summit/slots', { lines: lines }, function (r) { return 'Added ' + num(r.added) + ' to the running order.'; });
      return;
    }
    if (act === 'slot-state') {
      b.disabled = true;
      await dayPost('/api/admin/agent-summit/slots/' + did, { state: b.dataset.state }, b.dataset.state === 'open' ? 'Scoring is open. Voters see it within 15 seconds.' : 'Scoring closed.');
      return;
    }
    if (act === 'slot-delete') {
      if (!w.confirm('Remove this slot from the running order?')) return;
      await dayPost('/api/admin/agent-summit/slots/' + did, { delete: true }, 'Removed.');
      return;
    }
    if (act === 'break-add') {
      var who = (host.querySelector('#asd-br-who') || {}).value || '', ag = (host.querySelector('#asd-br-agent') || {}).value || '', wh = (host.querySelector('#asd-br-what') || {}).value || '';
      if (who.trim().length < 2 || ag.trim().length < 2) { toast('Write who broke it and which agent.', 'error'); return; }
      b.disabled = true;
      await dayPost('/api/admin/agent-summit/breaks', { breaker: who, agent: ag, what: wh }, 'Break recorded. It is on the hall screen.');
      return;
    }
    if (act === 'break-del') {
      if (!w.confirm('Remove this break from the leaderboard?')) return;
      await dayPost('/api/admin/agent-summit/breaks/' + did + '/delete', {}, 'Removed.');
      return;
    }
    if (act === 'report-toggle') {
      var on = !(rep && rep.published);
      if (!w.confirm(on ? 'Publish the Agents of India report? Anyone can then see it at /ai-agent-summit/report.' : 'Take the report down? The page goes back to saying it launches on 16 April.')) return;
      await dayPost('/api/admin/agent-summit/report', { publish: on }, on ? 'The report is public.' : 'The report is down.', loadReport);
      return;
    }
    if (act === 'csv') { csv(); return; }
    if (act === 'tm-email') {
      var tmr = ((tms && tms.teams) || []).filter(function (x) { return Number(x.id) === did; })[0] || {};
      if (!w.confirm('Email the team page link to ' + (tmr.contact ? tmr.contact.email : 'the contact') + '?')) return;
      b.disabled = true;
      try { var tr = await opts.api.post('/api/admin/agent-summit/teams/' + did + '/email', {}); toast(tr && tr.ok ? 'Sent to ' + tr.to + '.' : (tr && tr.error) || 'Could not send.', tr && tr.ok ? 'success' : 'error'); }
      catch (e) { toast('Could not send: ' + (e && e.message), 'error'); }
      b.disabled = false;
      return;
    }
    if (act === 'desk') { if (opts.openInquiries) opts.openInquiries(b.dataset.type); return; }
    // Entry passes (29 Nov 2026): a dry run says how many, then batches until none are left.
    if (act === 'compose') { compose = !compose; draw(); return; }
    if (act === 'ann-test' || act === 'ann-send') {
      var body = { subject: cs, message: cm, audience: ca };
      b.disabled = true;
      try {
        if (act === 'ann-test') {
          var t0 = await opts.api.post('/api/admin/agent-summit/announce', Object.assign({ test: true }, body));
          toast(t0 && t0.ok ? 'Test sent to ' + t0.to + '.' : (t0 && t0.error) || 'Could not send the test.', t0 && t0.ok ? 'success' : 'error');
        } else {
          var d1 = await opts.api.post('/api/admin/agent-summit/announce', Object.assign({ dry: true }, body));
          if (!d1 || !d1.ok) { toast((d1 && d1.error) || 'Could not count.', 'error'); b.disabled = false; return; }
          if (!d1.to_send) { toast('Nobody left to send this to: everyone in that group has had it.'); b.disabled = false; return; }
          if (!w.confirm('Send "' + cs + '" to ' + num(d1.to_send) + ' people now? Send yourself a test first if you have not.')) { b.disabled = false; return; }
          var s1 = 0, f1 = 0, r2;
          do { r2 = await opts.api.post('/api/admin/agent-summit/announce', body); if (!r2 || !r2.ok) break; s1 += r2.sent; f1 += r2.failed; } while (r2.left > 0 && r2.sent > 0);
          toast('Sent to ' + num(s1) + (f1 ? ', ' + num(f1) + ' could not be sent' : '') + '.', f1 ? 'error' : 'success');
        }
      } catch (e) { toast('Could not send: ' + (e && e.message), 'error'); }
      b.disabled = false;
      return;
    }
    if (act === 'remind') {
      b.disabled = true;
      try {
        var d2 = await opts.api.post('/api/admin/agent-summit/remind-unpaid', { dry: true });
        if (!d2 || !d2.ok) { toast((d2 && d2.error) || 'Could not count.', 'error'); b.disabled = false; return; }
        if (!d2.to_send) { toast('Nobody to remind now. A person is reminded at most 3 times, 3 days apart.'); b.disabled = false; return; }
        if (w.confirm('Remind ' + num(d2.to_send) + ' people whose payment did not go through? Each gets a link to pay.')) {
          var r3 = await opts.api.post('/api/admin/agent-summit/remind-unpaid', {});
          toast(r3 && r3.ok ? 'Reminded ' + num(r3.sent) + (r3.failed ? ', ' + num(r3.failed) + ' could not be sent' : '') + '.' : (r3 && r3.error) || 'Could not send.', r3 && r3.ok && !r3.failed ? 'success' : 'error');
        }
      } catch (e) { toast('Could not send: ' + (e && e.message), 'error'); }
      b.disabled = false;
      return;
    }
    if (act === 'passes') {
      b.disabled = true;
      try {
        var d0 = await opts.api.post('/api/admin/agent-summit/passes/email', { dry: true });
        if (!d0 || !d0.ok) { toast((d0 && d0.error) || 'Could not count the passes.', 'error'); b.disabled = false; return; }
        if (!d0.to_send) { toast('Every confirmed pass has had its email.' + (d0.not_ready ? ' ' + num(d0.not_ready) + ' are not confirmed yet (unpaid or waiting for the team).' : '')); b.disabled = false; return; }
        if (!w.confirm('Email the entry pass to ' + num(d0.to_send) + ' people now?' + (d0.not_ready ? ' (' + num(d0.not_ready) + ' others are not confirmed yet and get nothing.)' : '') + ' Each person gets it once.')) { b.disabled = false; return; }
        var sent = 0, failed = 0, r1;
        do { r1 = await opts.api.post('/api/admin/agent-summit/passes/email', {}); if (!r1 || !r1.ok) break; sent += r1.sent; failed += r1.failed; } while (r1.left > 0 && r1.sent > 0);
        toast('Entry passes emailed: ' + num(sent) + (failed ? ', ' + num(failed) + ' could not be sent' : '') + '.', failed ? 'error' : 'success');
      } catch (e) { toast('Could not email the passes: ' + (e && e.message), 'error'); }
      b.disabled = false;
      return;
    }
    if (act === 'passlink') {
      try {
        var pl = await opts.api.get('/api/admin/agent-summit/passes/' + Number(b.dataset.id) + '/link');
        if (!pl || !pl.link) { toast((pl && pl.error) || 'No pass yet.', 'error'); return; }
        var ok = false;
        try { await navigator.clipboard.writeText(pl.link); ok = true; } catch (e) { /* shown below */ }
        if (ok) toast('Pass link for ' + pl.name + ' copied. Paste it on WhatsApp.'); else w.prompt('Pass link for ' + pl.name, pl.link);
      } catch (e) { toast('Could not get the link: ' + (e && e.message), 'error'); }
      return;
    }
    if (act === 'accept') {
      var aid = Number(b.dataset.id);
      var row = ((data && data.applications) || []).filter(function (x) { return Number(x.id) === aid; })[0] || {};
      var pick = host.querySelector('[data-pkg-for="' + aid + '"]');
      var pkg = pick ? pick.value : '';
      var chosen = ((data && data.packages) || {})[pkg] || {};
      var sizeEl = host.querySelector('[data-sqft-for="' + aid + '"]');
      var sqft = chosen.per_sqft && sizeEl ? Math.floor(Number(sizeEl.value) || 0) : 0;
      if (chosen.per_sqft && (sqft < 200 || sqft > 2000)) { toast('Enter the booth size, from 200 to 2,000 sq ft.', 'error'); return; }
      var label = (chosen.label || 'the package') + (sqft ? ', ' + num(sqft) + ' sq ft at Rs ' + num(sqft * chosen.per_sqft) + ' + GST' : '');
      var again = !!row.accepted_at;
      if (!w.confirm((again ? 'Send the payment link again for ' + (row.agent || 'this application') + ' (' + label + ')?' : 'Accept ' + (row.agent || 'this application') + ' for the ' + label + '?')
        + ' ' + (row.contact || 'The contact') + ' (' + (row.email || '') + ') is emailed a link to pay online.')) return;
      b.disabled = true;
      try {
        var x = await opts.api.post('/api/admin/agent-summit/applications/' + aid + '/accept', { package: pkg, sqft: sqft || undefined });
        if (x && x.paid) { toast('That one is paid already.'); load(); }
        else if (x && x.ok && x.link) {
          var copied = false;
          try { await navigator.clipboard.writeText(x.link); copied = true; } catch (e) { /* the email has it */ }
          toast((again ? 'Link sent again: ' : 'Accepted: ') + x.package + ', Rs ' + num(x.total_inr) + ' with GST. Emailed' + (copied ? ', and the link is copied to share on WhatsApp.' : '.'));
          load();
        } else { toast((x && x.error) || 'Could not accept.', 'error'); b.disabled = false; }
      } catch (e) { toast('Could not accept: ' + (e && e.message), 'error'); b.disabled = false; }
      return;
    }
    if (act === 'confirm') {
      var id = Number(b.dataset.id);
      var person = ((data && data.passes) || []).filter(function (a) { return Number(a.id) === id; })[0] || {};
      if (!w.confirm('Confirm the ' + (person.badge_type || 'pass') + ' for ' + (person.name || 'this person') + '? They are emailed that it is confirmed.')) return;
      b.disabled = true;
      try {
        var r = await opts.api.post('/api/admin/agent-summit/passes/' + id + '/confirm', {});
        if (r && (r.ok || r.already)) { toast(r.already ? 'Already confirmed.' : 'Confirmed. ' + (person.name || 'They') + ' has been emailed.'); load(); }
        else { toast((r && r.error) || 'Could not confirm.', 'error'); b.disabled = false; }
      } catch (e) { toast('Could not confirm: ' + (e && e.message), 'error'); b.disabled = false; }
    }
  }

  // The size box shows only for a package priced by the square foot (the custom booth).
  function onChange(ev) {
    var s = ev.target && ev.target.closest ? ev.target.closest('.asd-pkg') : null;
    if (!s || !host.contains(s)) return;
    var box = host.querySelector('[data-sqft-for="' + s.getAttribute('data-pkg-for') + '"]');
    if (box) box.hidden = !((((data && data.packages) || {})[s.value] || {}).per_sqft);
  }

  w.SummitDesk = {
    mount: async function (el, o) {
      opts = o || {};
      if (host !== el) {
        host = el; host.addEventListener('click', onClick); host.addEventListener('change', onChange);
        host.addEventListener('input', function (e) { var t = e.target; if (t.id === 'asd-cs') cs = t.value; else if (t.id === 'asd-cm') cm = t.value; });
        host.addEventListener('change', function (e) { if (e.target.id === 'asd-ca') ca = e.target.value; });
      }
      if (!data) host.innerHTML = '<div class="text-center py-12 text-gray-500">Loading...</div>';
      await load();
    }
  };
})(window);
