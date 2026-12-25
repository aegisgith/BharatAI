/* Admin, Delhi 2027 (12 Nov 2026): partner and discount codes for Delhi passes, and
 * (13 Nov) the visa letter requests from /delhi-visa, which open on the Inquiries desk,
 * and (10 Dec) the updates list from the home page's subscribe band (GET /api/admin/subscribers),
 * and (11 Dec) the Mumbai 2026 white papers: each paper on or off, who asked, who opened
 * (GET /api/admin/white-papers, PUT /api/admin/white-papers/live).
 *
 * Make a code (whose it is, the percentage off, 0 to only count sales, which passes,
 * the last day, how many paid uses), pause it, copy the partner's link (the form opens
 * with the code filled in), and see what each code has sold and who bought with it.
 * The server decides every price (GET /api/delhi/code, POST /api/delhi/pay).
 *
 * The admin page loads this file the first time the section opens and calls
 * DelhiDesk.mount(element, { api, toast, openInquiries }). One global, DelhiDesk.
 */
(function (w) {
  'use strict';

  var opts = null;
  var host = null;
  var data = null;
  var busy = false;
  var open = '';
  var visa = null;
  var passes = null;
  var appInfo = null;
  var appMail = null; // the preview of "the Delhi app is open", while it is shown
  var subs = null;    // the updates list (10 Dec 2026)
  var subsAll = false; // every address shown, not only the newest ten
  var wp = null;      // the white papers (11 Dec 2026)
  var wpAll = false;  // everyone who asked, not only the newest ten

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }
  function rs(paise) { return '&#8377;' + (Number(paise || 0) / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 }); }
  function toast(msg, type) { if (opts && opts.toast) opts.toast(esc(msg), type || 'success'); }
  function short(p) { return String(p).replace(' Pass', '').replace('Premium Delegate', 'Premium'); }

  function formHtml(passes) {
    return '<form class="dld-form" id="dld-form" novalidate>'
      + '<div class="dld-grid">'
      + '<label>Code<input name="code" maxlength="24" autocomplete="off" spellcheck="false" placeholder="NASSCOM20" required></label>'
      + '<label>Whose code<input name="partner" maxlength="120" placeholder="Partner, community or campaign" required></label>'
      + '<label>% off<input name="percent" type="number" min="0" max="90" step="1" value="10"><small>0 only counts sales</small></label>'
      + '<label>Last day<input name="valid_until" type="date"><small>Empty: no end</small></label>'
      + '<label>Paid uses<input name="max_uses" type="number" min="0" step="1" value="0"><small>0: no limit</small></label>'
      + '<label class="dld-wide">Note<input name="note" maxlength="500" placeholder="For your team only"></label>'
      + '</div>'
      + '<fieldset class="dld-passes"><legend>Passes it works for (none ticked: all)</legend>'
      + passes.map(function (p) { return '<label><input type="checkbox" name="passes" value="' + esc(p) + '"> ' + esc(p) + '</label>'; }).join('')
      + '</fieldset>'
      + '<button type="submit" class="dld-btn dld-primary">Make the code</button>'
      + '</form>';
  }

  function draw() {
    var d = data || {};
    var codes = d.codes || [];
    var head = '<div class="dld-card"><h2><i class="fas fa-ticket" aria-hidden="true"></i> Codes for Delhi passes</h2>'
      + '<p class="dld-lead">A code takes a percentage off a Delhi pass, or nothing at all if you only want to count what a partner sells. Send the partner its link: the form opens with the code filled in. Codes are for new passes, not for moving up. The price is always worked out on the server.</p>'
      + (d.ready === false ? '<p class="dld-warn">The code tables are not in the database yet. Apply migration 0061 first.</p>' : formHtml(d.passes || []))
      + '</div>';
    var rows = codes.map(function (c) {
      var passes = String(c.passes || '') ? String(c.passes).split(',').map(short).join(', ') : 'All';
      var uses = Number(c.paid || 0) + (Number(c.max_uses) ? ' of ' + Number(c.max_uses) : '');
      var state = Number(c.active) ? '<span class="dld-ok">Active</span>' : '<span class="dld-off">Paused</span>';
      var row = '<tr><td><b>' + esc(c.code) + '</b><div class="dld-sub">' + esc(c.partner) + '</div>' + (c.note ? '<div class="dld-sub">' + esc(c.note) + '</div>' : '') + '</td>'
        + '<td class="dld-n">' + (Number(c.percent) ? Number(c.percent) + '%' : 'none') + '</td><td>' + esc(passes) + '</td><td>' + esc(c.valid_until || 'No end') + '</td>'
        + '<td class="dld-n">' + uses + '<div class="dld-sub">' + Number(c.started || 0) + ' started</div></td><td class="dld-n">' + rs(c.paid_paise) + '<div class="dld-sub">' + rs(c.discount_paise) + ' off</div></td>'
        + '<td>' + state + '</td>'
        + '<td class="dld-acts"><button type="button" class="dld-btn" data-act="copy" data-link="' + esc(c.link) + '" data-code="' + esc(c.code) + '">Copy link</button>'
        + '<button type="button" class="dld-btn" data-act="buyers" data-code="' + esc(c.code) + '">' + (open === c.code ? 'Hide buyers' : 'Buyers') + '</button>'
        + '<button type="button" class="dld-btn" data-act="toggle" data-code="' + esc(c.code) + '" data-active="' + (Number(c.active) ? '1' : '0') + '">' + (Number(c.active) ? 'Pause' : 'Start again') + '</button></td></tr>';
      if (open === c.code) row += '<tr class="dld-buyers"><td colspan="8" id="dld-buyers">Loading...</td></tr>';
      return row;
    }).join('');
    var table = codes.length
      ? '<div class="dld-wrap"><table class="dld-table"><thead><tr><th>Code</th><th class="dld-n">Off</th><th>Passes</th><th>Last day</th><th class="dld-n">Paid uses</th><th class="dld-n">Received</th><th>Status</th><th><span class="dld-sr">Actions</span></th></tr></thead><tbody>' + rows + '</tbody></table></div>'
      : (d.ready === false ? '' : '<p class="dld-note">No codes yet.</p>');
    var v = visa || { total: 0, open: 0 };
    var visaCard = '<div class="dld-card"><h2><i class="fas fa-file-signature" aria-hidden="true"></i> Visa letters</h2>'
      + '<p class="dld-lead">Visitors from outside India ask on /delhi-visa for a letter for their visa application. Each request is on the Inquiries desk, where you reply. An e-Conference visa also needs the organiser&rsquo;s clearances from the Ministry of External Affairs and the Ministry of Home Affairs (conference.mha.gov.in).</p>'
      + '<p class="dld-note">' + Number(v.total) + (Number(v.total) === 1 ? ' request, ' : ' requests, ') + Number(v.open) + ' open.</p>'
      + (opts && opts.openInquiries ? '<p style="margin:10px 0 0"><button type="button" class="dld-btn" data-act="visa">Open them in Inquiries</button></p>' : '') + '</div>';
    // Entry passes (2 Dec 2026): the emailed link is how a buyer gets a pass while the Delhi app is closed.
    var p = passes || { holders: 0, sent: 0, to_send: 0 };
    var passCard = '<div class="dld-card"><h2><i class="fas fa-id-badge" aria-hidden="true"></i> Entry passes</h2>'
      + '<p class="dld-lead">Each confirmed Delhi pass (paid, or given free) gets an email with a link to its entry pass: Mumbai&rsquo;s design with Delhi&rsquo;s dates and venue. Each person gets it once. Until the Delhi app is open, this is how a buyer gets a pass; once it is open, the pass is in the app too. A new pass can also be drawn from Attendees.</p>'
      + (passes ? '<p class="dld-note">' + Number(p.holders) + ' confirmed, ' + Number(p.sent) + ' sent, ' + Number(p.to_send) + ' to send.</p>' : '<p class="dld-warn">The pass counts did not load.</p>')
      + '<p style="margin:10px 0 0"><button type="button" class="dld-btn" data-act="pass-test">Send me a test</button> '
      + '<button type="button" class="dld-btn" data-act="pass-send">Email entry passes</button> '
      + '<button type="button" class="dld-btn" data-act="pass-link">One person&rsquo;s link</button></p>'
      + '<p class="dld-note" style="margin-top:10px">On WhatsApp too: open WhatsApp, Send, Pass, and choose Delhi 2027. It goes from our own number, with a button that opens the same pass page.</p></div>';
    // The Delhi app (6 Dec 2026): closed until the organiser opens it.
    var a = appInfo;
    var appCard = '<div class="dld-card"><h2><i class="fas fa-mobile-alt" aria-hidden="true"></i> The Delhi app</h2>'
      + '<p class="dld-lead">Delhi&rsquo;s own app, at <b>bharataiinnovation.com/app/delhi</b>: who is coming, connections, messages, meetings on 28 and 29 July, and the entry pass. Everyone with a Delhi pass is in it. As in Mumbai, a free pass sees a glimpse of who is coming and can answer anyone who asks; asking first comes with a paid pass. A pass that was never paid signs in to pay and is not listed, because without paying there is no way in. Mumbai&rsquo;s app is not changed.</p>'
      + (a ? '<p class="dld-note">' + (a.open ? '<span class="dld-ok">Open</span> to everyone with a Delhi pass.' : '<span class="dld-off">Closed</span>. Only the organising team (an Organiser pass for Delhi) can sign in, to look it over.') + '</p>'
        + '<p class="dld-note">' + Number(a.networking) + (Number(a.networking) === 1 ? ' person' : ' people') + ' in the directory now, ' + Number(a.to_pay) + ' still to pay (not listed), ' + Number(a.team) + ' on the organising team.</p>'
        : '<p class="dld-warn">The app&rsquo;s state did not load.</p>')
      + '<p style="margin:10px 0 0">' + (a ? '<button type="button" class="dld-btn" data-act="app-toggle" data-open="' + (a.open ? '1' : '0') + '">' + (a.open ? 'Close it' : 'Open it to Delhi pass holders') + '</button> ' : '')
      + '<a class="dld-btn" href="/app/delhi" target="_blank" rel="noopener" style="text-decoration:none;display:inline-block;">See the app</a> '
      + '<button type="button" class="dld-btn" data-act="app-copy">Copy the link</button></p>'
      // Telling them (6 Dec 2026): one email each, with a button that signs them in.
      + '<h3 style="margin:18px 0 6px;font-size:15px;">Tell Delhi pass holders it is open</h3>'
      + '<p class="dld-lead">One email to everyone in the directory, with a button that signs them in. A paid pass is told it can ask to connect and meet; a free pass that it can see who is coming and answer anyone who asks. Nothing is sold in it. Each person gets it once; press again later and it goes only to people who joined since. Nobody who unsubscribed gets it.</p>'
      + (a && a.to_tell != null ? '<p class="dld-note">' + Number(a.told || 0) + ' told so far, ' + Number(a.to_tell) + ' still to tell.</p>' : '')
      + (a && !a.open ? '<p class="dld-note">Open the app first, then email them. Until then its sign-in turns them away.</p>' : '')
      + '<p style="margin:10px 0 0"><button type="button" class="dld-btn" data-act="app-mail-preview">' + (appMail ? 'Hide the preview' : 'Preview the email') + '</button> '
      + '<button type="button" class="dld-btn" data-act="app-mail-test">Send me a test</button> '
      + (a && a.open ? '<button type="button" class="dld-btn" data-act="app-mail-send">Email everyone</button>' : '') + '</p>'
      + (appMail ? '<p class="dld-note" style="margin-top:12px">Subject: <b>' + esc(appMail.subject) + '</b></p>'
        + '<div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:8px">'
        + [['A paid pass', appMail.ask], ['A free pass', appMail.answer]].map(function (k) {
          return '<div style="flex:1 1 320px;min-width:0"><p class="dld-sub" style="margin:0 0 4px">' + esc(k[0]) + ': ' + esc(k[1].name) + ', ' + esc(k[1].badge) + (k[1].example ? ' (an example: nobody with this kind of pass is left to tell)' : '') + '</p>'
            + '<iframe sandbox="" title="' + esc(k[0]) + '" srcdoc="' + esc(k[1].html) + '" style="width:100%;height:620px;border:1px solid #ddd;border-radius:8px;background:#f5f5f5"></iframe></div>';
        }).join('') + '</div>' : '')
      + '</div>';
    host.innerHTML = '<div class="dld">' + appCard + head + table + passCard + visaCard + wpCard() + subsCard() + '</div>';
    if (open) loadBuyers(open);
  }

  // The updates list (10 Dec 2026): emails typed into "Subscribe for the latest updates" on the home page.
  function subsWhere(s) { return s === 'home-hi' ? 'Hindi home page' : 'Home page'; }
  // D1 keeps UTC ('2026-12-10 04:15:00'); the team reads India time.
  function subsWhen(v) {
    var d = new Date(String(v || '').replace(' ', 'T') + 'Z');
    if (isNaN(d)) return String(v || '');
    return d.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }) + ' IST';
  }
  function subsCard() {
    var sb = subs;
    var people = function (x) { return Number(x || 0).toLocaleString('en-IN') + (Number(x) === 1 ? ' person' : ' people'); };
    var body;
    if (!sb) body = '<p class="dld-warn">The list did not load.</p>';
    else if (sb.ready === false) body = '<p class="dld-warn">The list is not in the database yet. Run migration 0075 first:<br><code>' + esc(sb.command) + '</code></p>';
    else {
      var rows = sb.rows || [];
      var shown = subsAll ? rows : rows.slice(0, 10);
      body = '<p class="dld-note">' + people(sb.active) + ' on the list, ' + Number(sb.week || 0).toLocaleString('en-IN') + ' joined in the last 7 days'
        + (Number(sb.left) ? ', ' + people(sb.left) + ' unsubscribed' : '') + '.</p>'
        + (rows.length
          ? '<div class="dld-wrap"><table class="dld-table"><thead><tr><th>Email</th><th>Joined</th><th>From</th><th>Status</th></tr></thead><tbody>'
            + shown.map(function (r) {
              return '<tr><td>' + esc(r.email) + '</td><td>' + esc(subsWhen(r.created_at)) + '</td><td>' + esc(subsWhere(r.source)) + '</td><td>'
                + (r.unsubscribed_at ? '<span class="dld-off">Unsubscribed</span>' : '<span class="dld-ok">On the list</span>') + '</td></tr>';
            }).join('') + '</tbody></table></div>'
          : '<p class="dld-note">Nobody has subscribed yet.</p>')
        + '<p style="margin:10px 0 0">'
        + (rows.length > 10 ? '<button type="button" class="dld-btn" data-act="subs-all">' + (subsAll ? 'Show the newest ten' : 'Show all ' + rows.length.toLocaleString('en-IN')) + '</button> ' : '')
        + (Number(sb.active) ? '<button type="button" class="dld-btn" data-act="subs-csv">Download the list (CSV)</button> '
          + '<button type="button" class="dld-btn" data-act="subs-copy">Copy every email</button>' : '') + '</p>';
    }
    return '<div class="dld-card"><h2><i class="fas fa-envelope" aria-hidden="true"></i> Updates list</h2>'
      + '<p class="dld-lead">People who typed their email into &ldquo;Subscribe for the latest updates&rdquo; at the foot of the home page, for news of Delhi 2027. Only an email address: no name, no pass, nothing on the Inquiries desk, and nobody is emailed when they join. An unsubscribe link in any of our emails takes them off the list. The download and the copy leave out anyone who unsubscribed.</p>'
      + body + '</div>';
  }
  // The white papers (11 Dec 2026): /white-papers, routes/white-papers.ts, migration 0076.
  var WP_WHO = { professional: 'Professional', government: 'Government', faculty: 'Faculty', student: 'Student' };
  function wpTitle(slug) {
    var p = ((wp && wp.papers) || []).filter(function (x) { return x.slug === slug; })[0];
    return p ? p.title : slug;
  }
  // Where someone came from: the QR code at the back of a PDF says pdf-<paper>.
  function wpFrom(ref) {
    ref = String(ref || '');
    if (!ref) return 'The page itself';
    if (ref.indexOf('pdf-') === 0) return 'QR code in ' + wpTitle(ref.slice(4));
    return ref;
  }
  function wpList(v) { return String(v || '').split(',').filter(Boolean).map(wpTitle).join(', '); }
  function wpCard() {
    var d = wp;
    var people = function (x) { return Number(x || 0).toLocaleString('en-IN') + (Number(x) === 1 ? ' person' : ' people'); };
    var body;
    if (!d) body = '<p class="dld-warn">The white papers did not load.</p>';
    else {
      var papers = d.papers || [];
      var head = d.ready === false
        ? '<p class="dld-warn">The tables for the white papers are not in the database yet. Run migration 0076 first:<br><code>' + esc(d.command) + '</code></p>'
        : '<p class="dld-note">' + people(d.total) + ' asked for the papers, ' + Number(d.week || 0).toLocaleString('en-IN') + ' in the last 7 days; '
          + people(d.opened) + ' opened at least one; ' + people(d.consent) + ' said &ldquo;keep me posted&rdquo;.'
          + (Number(d.speakers) ? ' Apart from these, ' + Number(d.speakers) + (Number(d.speakers) === 1 ? ' speaker was' : ' speakers were') + ' emailed their own paper (source &ldquo;speaker&rdquo;).' : '') + '</p>';
      var table = '<div class="dld-wrap"><table class="dld-table"><thead><tr><th>Paper</th><th>On the website</th><th>PDF</th><th class="dld-n">Asked for it</th><th class="dld-n">People who opened it</th><th class="dld-n">Times opened</th><th class="dld-n">Watched the panel</th><th></th></tr></thead><tbody>'
        + papers.map(function (p) {
          var file = p.file ? (Math.round(Number(p.file.size || 0) / 104857.6) / 10) + ' MB' : '<span class="dld-off">Not uploaded</span>';
          return '<tr><td><a href="/white-papers#paper-' + esc(p.slug) + '" target="_blank" rel="noopener">' + esc(p.title) + '</a></td>'
            + '<td>' + (p.live ? '<span class="dld-ok">On</span>' : '<span class="dld-off">Off (Coming soon)</span>') + '</td>'
            + '<td>' + file + '</td>'
            + '<td class="dld-n">' + Number(p.asked || 0) + '</td><td class="dld-n">' + Number(p.openers || 0) + '</td><td class="dld-n">' + Number(p.opened || 0) + '</td><td class="dld-n">' + Number(p.watched || 0) + '</td>'
            + '<td class="dld-acts"><button type="button" class="dld-btn" data-act="wp-live" data-slug="' + esc(p.slug) + '" data-live="' + (p.live ? '1' : '0') + '"'
            + (!p.live && !p.file ? ' disabled title="Upload the PDF first"' : '') + '>' + (p.live ? 'Switch off' : 'Switch on') + '</button></td></tr>';
        }).join('') + '</tbody></table></div>';
      var sources = (d.sources || []).length
        ? '<p class="dld-note" style="margin-top:10px"><strong>Where they came from:</strong> ' + d.sources.map(function (s) { return esc(wpFrom(s.ref)) + ' ' + Number(s.n || 0); }).join(' &middot; ') + '</p>'
        : '';
      var rows = d.rows || [];
      var shown = wpAll ? rows : rows.slice(0, 10);
      var list = rows.length
        ? '<div class="dld-wrap" style="margin-top:10px"><table class="dld-table"><thead><tr><th>Name</th><th>Organisation</th><th>Job title</th><th>Who</th><th>Email</th><th>Mobile</th><th>From</th><th>Opened</th><th>Asked</th></tr></thead><tbody>'
          + shown.map(function (r) {
            return '<tr><td>' + esc(r.name) + '</td><td>' + esc(r.company) + '</td><td>' + esc(r.job_title) + '</td><td>' + esc(WP_WHO[r.who] || r.who) + '</td><td>' + esc(r.email) + '</td><td>' + esc(r.mobile) + '</td>'
              + '<td>' + esc(wpFrom(r.ref)) + '</td><td>' + (r.opened ? esc(wpList(r.opened)) : '<span class="dld-off">Not yet</span>') + '</td><td>' + esc(subsWhen(r.created_at)) + '</td></tr>';
          }).join('') + '</tbody></table></div>'
          + '<p style="margin:10px 0 0">'
          + (rows.length > 10 ? '<button type="button" class="dld-btn" data-act="wp-all">' + (wpAll ? 'Show the newest ten' : 'Show all ' + rows.length.toLocaleString('en-IN')) + '</button> ' : '')
          + '<button type="button" class="dld-btn" data-act="wp-csv">Download everyone (CSV)</button></p>'
        : (d.ready === false ? '' : '<p class="dld-note" style="margin-top:10px">Nobody has asked yet.</p>');
      body = head + table + sources + list;
    }
    return '<div class="dld-card"><h2><i class="fas fa-file-lines" aria-hidden="true"></i> White papers</h2>'
      + '<p class="dld-lead">The ten Mumbai 2026 panel papers at <a href="/white-papers" target="_blank" rel="noopener">/white-papers</a>. A paper switched on gets a &ldquo;Get this paper&rdquo; button there; the others say &ldquo;Coming soon&rdquo;. One form (name, email, mobile, who they are, organisation) opens every paper that is on, and emails the links once. Switch a paper off and every link to it stops at once. A paper can go on only after its PDF is in the uploads bucket. Asking for a paper is not a registration: nobody here gets a pass.</p>'
      + body + '</div>';
  }

  function subsActive() { return ((subs && subs.rows) || []).filter(function (r) { return !r.unsubscribed_at; }); }

  async function loadBuyers(code) {
    var cell = document.getElementById('dld-buyers');
    try {
      var r = await opts.api.get('/api/admin/delhi/codes/' + encodeURIComponent(code) + '/orders');
      var list = (r && r.results) || [];
      if (!cell || open !== code) return;
      cell.innerHTML = list.length
        ? '<table class="dld-inner"><thead><tr><th>Name</th><th>Organisation</th><th>Email</th><th>Pass</th><th>Order</th><th class="dld-n">Amount</th></tr></thead><tbody>'
          + list.map(function (o) { return '<tr><td>' + esc(o.name) + '</td><td>' + esc(o.company) + '</td><td>' + esc(o.email) + '</td><td>' + esc(o.pass_type) + '</td><td>' + esc(o.status === 'paid' ? 'Paid' : 'Not paid (' + o.status + ')') + '</td><td class="dld-n">' + rs(o.amount_paise) + '</td></tr>'; }).join('')
          + '</tbody></table>'
        : 'Nobody has used this code yet.';
    } catch (e) { if (cell) cell.textContent = 'The buyers did not load: ' + (e.message || ''); }
  }

  async function refresh() {
    try { data = await opts.api.get('/api/admin/delhi/codes'); }
    catch (e) { data = { codes: [] }; toast('The codes did not load: ' + (e.message || ''), 'error'); }
    try { visa = await opts.api.get('/api/admin/delhi/visa-letters'); } catch (e) { visa = null; }
    try { passes = await opts.api.get('/api/admin/delhi/entry-passes'); } catch (e) { passes = null; }
    try { appInfo = await opts.api.get('/api/admin/delhi/app'); } catch (e) { appInfo = null; }
    try { subs = await opts.api.get('/api/admin/subscribers'); } catch (e) { subs = null; }
    try { wp = await opts.api.get('/api/admin/white-papers'); } catch (e) { wp = null; }
    draw();
  }

  async function onSubmit(e) {
    if (!e.target || e.target.id !== 'dld-form') return;
    e.preventDefault();
    if (busy) return;
    var f = e.target;
    var body = {
      code: f.code.value.trim().toUpperCase(), partner: f.partner.value.trim(), percent: Number(f.percent.value || 0),
      valid_until: f.valid_until.value, max_uses: Number(f.max_uses.value || 0), note: f.note.value.trim(),
      passes: Array.prototype.map.call(f.querySelectorAll('input[name="passes"]:checked'), function (x) { return x.value; })
    };
    if (!body.code) { toast('Type the code.', 'error'); f.code.focus(); return; }
    if (!body.partner) { toast('Say whose code it is.', 'error'); f.partner.focus(); return; }
    var words = body.percent ? body.percent + '% off' : 'no discount (it only counts sales)';
    if (!w.confirm('Make the code ' + body.code + ' for ' + body.partner + ', ' + words + '? Anyone who has it can use it on the Delhi form.')) return;
    busy = true;
    try {
      await opts.api.post('/api/admin/delhi/codes', body);
      toast('Code ' + body.code + ' is ready.');
      await refresh();
    } catch (err) { toast((err && err.message) || 'The code was not made.', 'error'); }
    busy = false;
  }

  async function onClick(e) {
    var b = e.target.closest('[data-act]');
    if (!b || !host.contains(b) || busy) return;
    var act = b.getAttribute('data-act');
    var code = b.getAttribute('data-code');
    if (act === 'app-toggle') {
      var isOpen = b.getAttribute('data-open') === '1';
      if (!w.confirm(isOpen
        ? 'Close the Delhi app? Only the organising team will be able to sign in and see the directory.'
        : 'Open the Delhi app to everyone with a Delhi pass? Everyone who is coming will be in the directory. As in Mumbai, asking to connect or meet comes with a paid pass, and answering is free.')) return;
      busy = true;
      try { await opts.api.post('/api/admin/delhi/app', { open: !isOpen }); toast(isOpen ? 'The Delhi app is closed.' : 'The Delhi app is open. Now email Delhi pass holders from this card.'); await refresh(); }
      catch (err) { toast((err && err.message) || 'That did not save.', 'error'); }
      busy = false;
    } else if (act === 'app-mail-preview') {
      if (appMail) { appMail = null; draw(); return; }
      busy = true;
      try { appMail = await opts.api.post('/api/admin/delhi/app/email', { preview: true }); draw(); }
      catch (err) { toast((err && err.message) || 'The preview did not load.', 'error'); }
      busy = false;
    } else if (act === 'app-mail-test') {
      busy = true;
      try { var at = await opts.api.post('/api/admin/delhi/app/email', { test: true }); toast('Two tests sent to ' + at.to + ': a paid pass and a free pass.'); }
      catch (err) { toast((err && err.message) || 'The test did not send.', 'error'); }
      busy = false;
    } else if (act === 'app-mail-send') {
      busy = true;
      try {
        var ad = await opts.api.post('/api/admin/delhi/app/email', { dry: true });
        if (!ad.open) { toast('Open the Delhi app first.', 'error'); busy = false; return; }
        if (!ad.to_send) { toast('Everyone in the directory has been told.'); busy = false; return; }
        var n = function (x) { return Number(x).toLocaleString('en-IN') + (Number(x) === 1 ? ' person' : ' people'); };
        if (!w.confirm('Email ' + n(ad.to_send) + ' that the Delhi app is open?\n\n' + n(ad.can_ask) + ' with a paid pass: they can ask to connect and meet.\n' + n(ad.answer_only) + ' with a free pass: they can see who is coming and answer anyone who asks.\n\nEach person gets it once.')) { busy = false; return; }
        var as = 0, af = 0, ar, arounds = 0;
        do { ar = await opts.api.post('/api/admin/delhi/app/email', {}); as += ar.sent; af += ar.failed; arounds++; } while (ar.left > 0 && ar.sent > 0 && arounds < 100);
        toast('Told ' + as.toLocaleString('en-IN') + (as === 1 ? ' person' : ' people') + ' the Delhi app is open' + (af ? ', ' + af + ' could not be sent' : '') + '.', af ? 'error' : 'success');
        await refresh();
      } catch (err) { toast((err && err.message) || 'The emails did not send.', 'error'); await refresh(); }
      busy = false;
    } else if (act === 'app-copy') {
      var appLink = (appInfo && appInfo.url) || 'https://bharataiinnovation.com/app/delhi';
      try { await navigator.clipboard.writeText(appLink); toast('Copied the Delhi app link.'); }
      catch (err) { w.prompt('Copy the Delhi app link:', appLink); }
    } else if (act === 'visa') {
      if (opts.openInquiries) opts.openInquiries('visa_letter');
    } else if (act === 'pass-test') {
      busy = true;
      try { var t = await opts.api.post('/api/admin/delhi/passes/email', { test: true }); toast('Test sent to ' + t.to + '.'); }
      catch (err) { toast((err && err.message) || 'The test did not send.', 'error'); }
      busy = false;
    } else if (act === 'pass-send') {
      busy = true;
      try {
        var d = await opts.api.post('/api/admin/delhi/passes/email', { dry: true });
        var again = false;
        if (!d.to_send) {
          if (!w.confirm('Everyone confirmed has been sent their entry pass. Send it to all of them again?')) { busy = false; return; }
          again = true;
          d = await opts.api.post('/api/admin/delhi/passes/email', { dry: true, again: true });
          if (!d.to_send) { toast('No confirmed Delhi passes yet.'); busy = false; return; }
        } else if (!w.confirm('Email the entry pass to ' + Number(d.to_send).toLocaleString('en-IN') + (d.to_send === 1 ? ' person' : ' people') + ' now?')) { busy = false; return; }
        var s = 0, f = 0, r, rounds = 0;
        // "Again" sends one batch a press: nothing marks who has had the second copy.
        do { r = await opts.api.post('/api/admin/delhi/passes/email', again ? { again: true } : {}); s += r.sent; f += r.failed; rounds++; } while (!again && r.left > 0 && r.sent > 0 && rounds < 50);
        toast('Entry passes sent to ' + s.toLocaleString('en-IN') + (f ? ', ' + f + ' could not be sent' : '') + '.', f ? 'error' : 'success');
        await refresh();
      } catch (err) { toast((err && err.message) || 'The passes did not send.', 'error'); }
      busy = false;
    } else if (act === 'pass-link') {
      var em = (w.prompt('Whose pass link? Type their email address:', '') || '').trim();
      if (!em) return;
      try {
        var one = await opts.api.get('/api/admin/delhi/passes/link?email=' + encodeURIComponent(em));
        try { await navigator.clipboard.writeText(one.link); toast('Copied the pass link for ' + one.name + '.'); }
        catch (err2) { w.prompt('Copy the pass link for ' + one.name + ':', one.link); }
      } catch (err) { toast((err && err.message) || 'No pass link for that address.', 'error'); }
    } else if (act === 'wp-live') {
      var slug = b.getAttribute('data-slug');
      var wasOn = b.getAttribute('data-live') === '1';
      if (!w.confirm(wasOn
        ? 'Switch off ' + wpTitle(slug) + '? It goes back to "Coming soon" and every link to it, emailed or not, stops working.'
        : 'Switch on ' + wpTitle(slug) + '? It appears on /white-papers at once and everyone who fills in the form gets it.')) return;
      busy = true;
      try {
        await opts.api.put('/api/admin/white-papers/live', { slug: slug, live: !wasOn });
        toast(wpTitle(slug) + (wasOn ? ' is off the website.' : ' is on the website.'));
        await refresh();
      } catch (err) { toast((err && err.message) || 'That did not save.', 'error'); }
      busy = false;
    } else if (act === 'wp-all') {
      wpAll = !wpAll;
      draw();
    } else if (act === 'wp-csv') {
      var wrows = (wp && wp.rows) || [];
      var wcell = function (v) { v = String(v == null ? '' : v); if (/^[=+\-@]/.test(v)) v = "'" + v; return /[",\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
      var wcsv = 'Name,Email,Mobile,Organisation,Job title,City,Industry,Who,From,First paper asked for,Opened,Watched,Times opened,Keep me posted,Registered for an event,Asked (India time)\r\n'
        + wrows.map(function (r) {
          return [r.name, r.email, r.mobile, r.company, r.job_title, r.city, r.industry, WP_WHO[r.who] || r.who, wpFrom(r.ref), r.first_paper ? wpTitle(r.first_paper) : '',
            wpList(r.opened), wpList(r.watched), Number(r.opens || 0), Number(r.marketing_consent) ? 'Yes' : 'No', r.attendee_id ? 'Yes' : 'No', subsWhen(r.created_at)].map(wcell).join(',');
        }).join('\r\n') + '\r\n';
      var wblob = new Blob(['\ufeff' + wcsv], { type: 'text/csv;charset=utf-8' });
      var wa = document.createElement('a');
      wa.href = URL.createObjectURL(wblob);
      wa.download = 'white-papers-' + new Date().toISOString().slice(0, 10) + '.csv';
      document.body.appendChild(wa); wa.click(); wa.remove();
      setTimeout(function () { URL.revokeObjectURL(wa.href); }, 1000);
      toast('Downloaded ' + wrows.length.toLocaleString('en-IN') + (wrows.length === 1 ? ' person.' : ' people.'));
    } else if (act === 'subs-all') {
      subsAll = !subsAll;
      draw();
    } else if (act === 'subs-csv') {
      var list = subsActive();
      var cell = function (v) { v = String(v == null ? '' : v); if (/^[=+\-@]/.test(v)) v = "'" + v; return /[",\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
      var csv = 'Email,Joined (India time),From\r\n' + list.map(function (r) { return [r.email, subsWhen(r.created_at), subsWhere(r.source)].map(cell).join(','); }).join('\r\n') + '\r\n';
      var blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'updates-list-' + new Date().toISOString().slice(0, 10) + '.csv';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
      toast('Downloaded ' + list.length.toLocaleString('en-IN') + (list.length === 1 ? ' address.' : ' addresses.'));
    } else if (act === 'subs-copy') {
      var emails = subsActive().map(function (r) { return r.email; }).join(', ');
      try { await navigator.clipboard.writeText(emails); toast('Copied ' + subsActive().length.toLocaleString('en-IN') + ' email addresses.'); }
      catch (err) { w.prompt('Copy the email addresses:', emails); }
    } else if (act === 'copy') {
      var link = b.getAttribute('data-link');
      try { await navigator.clipboard.writeText(link); toast('Copied the link for ' + code + '.'); }
      catch (err) { w.prompt('Copy the link for ' + code + ':', link); }
    } else if (act === 'buyers') {
      open = open === code ? '' : code;
      draw();
    } else if (act === 'toggle') {
      var on = b.getAttribute('data-active') === '1';
      if (!w.confirm(on ? 'Pause ' + code + '? Nobody can use it until you start it again.' : 'Start ' + code + ' again?')) return;
      busy = true;
      try { await opts.api.put('/api/admin/delhi/codes/' + encodeURIComponent(code), { active: !on }); toast(code + (on ? ' is paused.' : ' works again.')); await refresh(); }
      catch (err) { toast((err && err.message) || 'That did not save.', 'error'); }
      busy = false;
    }
  }

  async function mount(el, o) {
    opts = o;
    if (host !== el) {
      host = el;
      host.addEventListener('click', onClick);
      host.addEventListener('submit', onSubmit);
    }
    if (!host.querySelector('.dld')) host.innerHTML = '<div class="dld"><p class="dld-note">Loading...</p></div>';
    await refresh();
  }

  w.DelhiDesk = { mount: mount, _t: { esc: esc, rs: rs } };
})(window);
