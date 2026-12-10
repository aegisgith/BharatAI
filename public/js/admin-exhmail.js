/* Admin, Exhibitor emails (8 Dec 2026).
 *
 * Exhibitors and partners (IDFC FIRST Bank and every company with a dashboard) write one
 * email to people they choose on their dashboard (Email attendees). Here the organisers
 * read an email, with who it goes to, and approve it or send it back with a note; stop one
 * that is going out; choose what is read before it goes (each company's first email only,
 * every email, or none); see how many people opened each email and clicked its button; and
 * set how many people each company may email in an edition, and how many such emails one
 * person may get in a week.
 * The server is src/routes/exhibitor-mail.ts (/api/admin/exh-mail...).
 *
 * The admin page loads this file the first time the section opens and calls
 * ExhMailDesk.mount(element, { api, toast }). One global, ExhMailDesk. Styles inside.
 */
(function (w) {
  'use strict';

  var opts = null, host = null, data = null, open = 0, detail = null, query = '', busy = false;
  var guideOpen = 0, guide = null, guideBusy = false;   // the how-to email: whose preview is open, and it

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }
  function toast(msg, type) { if (opts && opts.toast) opts.toast(esc(msg), type || 'success'); }
  function plural(n, one, many) { return Number(n || 0).toLocaleString('en-IN') + ' ' + (Number(n) === 1 ? one : many); }
  function when(d) {
    var s = String(d || '').trim(); if (!s) return '';
    var t = new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(s) ? s.replace(' ', 'T') : s.replace(' ', 'T') + 'Z');
    return isNaN(t) ? s : t.toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  }

  function style() {
    if (document.getElementById('xmd-css')) return;
    var s = document.createElement('style');
    s.id = 'xmd-css';
    s.textContent = [
      '.xmd{--ink:#1e2140;--muted:#5b6178;--line:#e3e6ef;--soft:#f6f7fb;--accent:#c84f00;color:var(--ink);font-size:14px;line-height:1.45;display:grid;gap:14px}',
      '.xmd *,.xmd *::before,.xmd *::after{box-sizing:border-box}',
      '.xmd button,.xmd input,.xmd textarea{font:inherit}',
      '.xmd-card{background:#fff;border:1px solid var(--line);border-radius:14px;padding:18px}',
      '.xmd-card h2{margin:0 0 6px;font-size:17px;font-weight:800;display:flex;align-items:center;gap:8px}',
      '.xmd-card h2 i{color:var(--accent)}',
      '.xmd-lead{margin:0 0 12px;color:var(--muted);max-width:90ch}',
      '.xmd-warn{margin:0 0 10px;padding:10px 12px;border-radius:10px;background:#fffaeb;color:#93370d;font-weight:600}',
      '.xmd-sub{color:var(--muted);font-size:12.5px}',
      '.xmd-set{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin:8px 0 12px}',
      '.xmd-set label{display:grid;gap:4px;font-weight:700;font-size:13px}',
      '.xmd-set input[type=number]{min-height:36px;padding:0 10px;border:1px solid var(--line);border-radius:9px;max-width:140px}',
      '.xmd-set select{min-height:36px;padding:0 8px;border:1px solid var(--line);border-radius:9px;max-width:100%;background:#fff;color:var(--ink);font-weight:600}',
      '.xmd-toggle{display:flex !important;align-items:center;gap:8px;font-weight:700}',
      '.xmd-toggle input{width:18px;height:18px}',
      '.xmd-btn{display:inline-flex;align-items:center;gap:6px;min-height:34px;padding:0 12px;border:1px solid var(--line);border-radius:9px;background:#fff;color:var(--ink);font-weight:700;font-size:13px;cursor:pointer;margin:0 6px 6px 0}',
      '.xmd-btn:disabled{opacity:.55;cursor:default}',
      '.xmd-go{background:var(--accent);border-color:var(--accent);color:#fff}',
      '.xmd-no{color:#b42318;border-color:#f3c2bd}',
      '.xmd-mail{border:1px solid var(--line);border-radius:12px;padding:14px;margin:0 0 10px;background:#fff}',
      '.xmd-mail.is-review{border-color:#f5c26b;background:#fffcf5}',
      '.xmd-mail h3{margin:0 0 4px;font-size:15px;font-weight:800;overflow-wrap:anywhere}',
      '.xmd-mail p{margin:2px 0;color:var(--muted);font-size:13px;overflow-wrap:anywhere}',
      '.xmd-state{display:inline-block;font-size:12px;font-weight:800;padding:2px 9px;border-radius:999px;margin-right:6px}',
      '.xmd-state--review{background:#fff4d6;color:#7a5600}.xmd-state--sending{background:#e6f0ff;color:#1b4fa0}',
      '.xmd-state--sent{background:#e7f6ec;color:#17663a}.xmd-state--rejected{background:#fde8e8;color:#9b1c1c}.xmd-state--cancelled{background:#f1f3f9;color:#5a6080}',
      '.xmd-detail{display:grid;grid-template-columns:1fr;gap:12px;margin-top:12px}',
      '@media (min-width:1100px){.xmd-detail{grid-template-columns:minmax(0,3fr) minmax(0,2fr)}}',
      '.xmd-frame{border:1px solid var(--line);border-radius:12px;overflow:hidden;background:var(--soft)}',
      '.xmd-frame-head{padding:10px 12px;background:#fff;border-bottom:1px solid var(--line);font-size:13px;overflow-wrap:anywhere}',
      '.xmd-frame iframe{display:block;width:100%;height:620px;border:0}',
      '.xmd-who{max-height:680px;overflow:auto;border:1px solid var(--line);border-radius:12px;padding:0 12px;margin:0;list-style:none}',
      '.xmd-who li{padding:7px 0;border-bottom:1px solid #eef0f6;font-size:13px}',
      '.xmd-note{width:100%;min-height:90px;padding:10px;border:1px solid var(--line);border-radius:10px;margin:8px 0}',
      '.xmd-table{width:100%;border-collapse:collapse;font-size:13px}',
      '.xmd-table th{text-align:left;font-size:12px;color:var(--muted);font-weight:700;padding:8px;border-bottom:1px solid var(--line)}',
      '.xmd-table td{padding:8px;border-bottom:1px solid #eef0f6;vertical-align:middle}',
      '.xmd-table input{width:90px;min-height:32px;padding:0 8px;border:1px solid var(--line);border-radius:8px;font-variant-numeric:tabular-nums}',
      '.xmd-search{min-height:36px;padding:0 10px;border:1px solid var(--line);border-radius:9px;min-width:240px;margin:0 0 10px}',
      '.xmd-scroll{overflow-x:auto}',
    ].join('');
    document.head.appendChild(s);
  }

  var STATES = { review: 'Waiting for you', sending: 'Going out', sent: 'Sent', rejected: 'Sent back', cancelled: 'Stopped' };

  function mailCard(m) {
    var st = String(m.status);
    var progress = st === 'review' ? 'To ' + plural(m.total, 'person', 'people')
      : 'Sent to ' + Number(m.sent).toLocaleString('en-IN') + ' of ' + plural(m.total, 'person', 'people') + (m.not_sent ? ', ' + Number(m.not_sent).toLocaleString('en-IN') + ' not sent' : '') + (m.waiting ? ', ' + Number(m.waiting).toLocaleString('en-IN') + ' waiting' : '');
    var acts = '<button type="button" class="xmd-btn" data-act="read" data-id="' + m.id + '">' + (open === m.id ? 'Close' : 'Read it and see who') + '</button>';
    if (st === 'review') acts += '<button type="button" class="xmd-btn xmd-go" data-act="approve" data-id="' + m.id + '"' + (busy ? ' disabled' : '') + '>Approve and send</button>'
      + '<button type="button" class="xmd-btn xmd-no" data-act="back" data-id="' + m.id + '"' + (busy ? ' disabled' : '') + '>Send back with a note</button>';
    if (st === 'sending') acts += '<button type="button" class="xmd-btn xmd-no" data-act="stop" data-id="' + m.id + '"' + (busy ? ' disabled' : '') + '>Stop sending</button>';
    return '<div class="xmd-mail' + (st === 'review' ? ' is-review' : '') + '">'
      + '<h3>' + esc(m.subject) + '</h3>'
      + '<p><span class="xmd-state xmd-state--' + esc(st) + '">' + esc(STATES[st] || st) + '</span><b>' + esc(m.company) + '</b> &middot; ' + esc(m.event) + '</p>'
      + '<p>By ' + esc(m.sign_name) + (m.sign_title ? ', ' + esc(m.sign_title) : '') + ' (' + esc(m.sent_by) + ') &middot; ' + esc(when(m.created_at)) + '</p>'
      + (m.reply_to && m.reply_to !== m.sent_by ? '<p>Replies to ' + esc(m.reply_to) + ' (confirmed with a code)</p>' : '')
      + '<p>' + esc(progress) + (m.reviewed_by ? ' &middot; ' + (st === 'rejected' ? 'sent back' : 'approved') + ' by ' + esc(m.reviewed_by) : '') + '</p>'
      + (m.marked && Number(m.sent) > 0 && m.opened != null ? '<p><b>Opened by about ' + plural(m.opened, 'person', 'people') + '</b>' + (m.has_link || m.clicked ? ', ' + Number(m.clicked).toLocaleString('en-IN') + ' clicked the button' : '') + '</p>' : '')
      + (st === 'rejected' && m.review_note ? '<p>Note: ' + esc(m.review_note) + '</p>' : '')
      + '<div style="margin-top:8px">' + acts + '</div>'
      + (open === m.id ? '<div id="xmd-open">' + drawDetail() + '</div>' : '')
      + '</div>';
  }

  function drawDetail() {
    if (!detail) return '<p class="xmd-sub" style="margin-top:10px">Loading...</p>';
    var m = detail.mail || {};
    var WORD = { queued: 'waiting', sending: 'going out', sent: 'sent', skipped: 'not sent', failed: 'not sent', cancelled: 'not sent' };
    var who = (detail.people || []).map(function (p) {
      return '<li><b>' + esc(p.name) + '</b>' + (p.job_title || p.company ? ', ' + esc([p.job_title, p.company].filter(Boolean).join(', ')) : '')
        + '<div class="xmd-sub">' + esc([p.industry, p.city].filter(Boolean).join(' · ')) + (p.status ? ' · ' + esc(WORD[p.status] || p.status) : '') + (p.reason ? ' (' + esc(p.reason) + ')' : '') + '</div></li>';
    }).join('');
    return '<div class="xmd-detail">'
      + '<div class="xmd-frame"><div class="xmd-frame-head"><b>From:</b> ' + esc(m.from) + ' &lt;' + esc(m.from_email || 'our address') + '&gt;<br><b>Replies to:</b> ' + esc(m.reply_to || m.sent_by) + '<br><b>Subject:</b> ' + esc(m.subject)
      + (m.link_url ? '<br><b>Button goes to:</b> ' + esc(m.link_url) : '') + '</div><iframe title="The email" sandbox=""></iframe></div>'
      + '<div><p class="xmd-sub" style="margin:0 0 6px">' + plural((detail.people || []).length, 'person', 'people') + ' (shown with the first person&rsquo;s name in the email)</p><ul class="xmd-who">' + who + '</ul></div>'
      + '</div>'
      + (m.status === 'review' ? '<div id="xmd-back" hidden><textarea class="xmd-note" id="xmd-note" maxlength="1000" placeholder="What should they change? They get this note by email."></textarea><button type="button" class="xmd-btn xmd-no" data-act="back-send" data-id="' + m.id + '">Send it back</button></div>' : '');
  }

  function draw() {
    var d = data || {};
    if (!d.ready) {
      host.innerHTML = '<div class="xmd"><div class="xmd-card"><h2><i class="fas fa-paper-plane" aria-hidden="true"></i> Exhibitor emails</h2><p class="xmd-warn">' + esc(d.message || 'Not switched on yet.') + '</p><p class="xmd-lead">Run in your terminal:<br><code>npx wrangler d1 execute bharatai-production --remote --file=./migrations/0073_exhibitor_mail.sql</code></p><button type="button" class="xmd-btn" data-act="reload">Check again</button></div></div>';
      return;
    }
    var mails = d.mails || [];
    var waiting = mails.filter(function (m) { return m.status === 'review'; });
    var others = mails.filter(function (m) { return m.status !== 'review'; });
    var q = query.toLowerCase();
    var cos = (d.companies || []).filter(function (r) { return !q || String(r.company).toLowerCase().indexOf(q) >= 0; });
    var head = '<div class="xmd-card"><h2><i class="fas fa-paper-plane" aria-hidden="true"></i> Exhibitor emails</h2>'
      + '<p class="xmd-lead">Exhibitors and partners choose attendees on their dashboard (Email attendees) and write one email. We send it from our address with the writer&rsquo;s name on it (&ldquo;Priya Menon from IDFC FIRST Bank via Bharat AI Innovation&rdquo;); replies go straight to an address they choose, confirmed with a code if it is not their sign-in address. They never see an attendee&rsquo;s address. Nobody gets one who unsubscribed, said no to updates, stopped that company or all exhibitors, registered for a campus panel only, or is on the organising team. Below you choose what you read before it goes: only each company&rsquo;s first email, every email, or none. You can stop any email that is going out. Opens and clicks are rough counts; a company sees its own totals, never who.</p>'
      + (d.sending_now ? '' : '<p class="xmd-warn">Emails go out from 9 am to 9 pm in India. Anything approved now starts at 9 am.</p>')
      + '<div class="xmd-set">'
      + '<label>Before an exhibitor email goes<select id="xmd-review-mode">'
      + [['first', 'Read each company\u2019s first email only'], ['all', 'Read every email'], ['off', 'Read none: send straight away']].map(function (o) { return '<option value="' + o[0] + '"' + ((d.review_mode || 'first') === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('')
      + '</select><span class="xmd-sub">First only: once you approve one, that company\u2019s next emails go straight out</span></label>'
      + '<label>People one company may email per event<input type="number" id="xmd-limit" min="0" step="1" value="' + Number(d.limit) + '"><span class="xmd-sub">Unless set for the company below</span></label>'
      + '<label>Emails one company may send in a day<input type="number" id="xmd-day" min="1" max="500" step="1" value="' + Number(d.day_limit || 20) + '"><span class="xmd-sub">India time, 9 am to 9 pm. A bigger email goes out over several days</span></label>'
      + '<label>Exhibitor emails one person may get in a week<input type="number" id="xmd-week" min="1" max="20" step="1" value="' + Number(d.person_week) + '"><span class="xmd-sub">All companies together. The same company: once in ' + Number(d.same_company_days || 30) + ' days</span></label>'
      + '</div><button type="button" class="xmd-btn xmd-go" data-act="save-settings"' + (busy ? ' disabled' : '') + '>Save</button><button type="button" class="xmd-btn" data-act="reload">Refresh</button></div>';
    var wait = d.review_mode === 'off' && !waiting.length ? '' : '<div class="xmd-card"><h2><i class="fas fa-inbox" aria-hidden="true"></i> Waiting for you (' + waiting.length + ')</h2>'
      + (waiting.length ? waiting.map(mailCard).join('') : '<p class="xmd-sub">Nothing to read.</p>') + '</div>';
    var rest = '<div class="xmd-card"><h2><i class="fas fa-clock" aria-hidden="true"></i> Sent and earlier</h2>'
      + (others.length ? others.map(mailCard).join('') : '<p class="xmd-sub">None yet.</p>') + '</div>';
    var limits = '<div class="xmd-card"><h2><i class="fas fa-sliders-h" aria-hidden="true"></i> Limit for each company</h2>'
      + '<p class="xmd-lead">How many people a company may email in its event, counted once per person per email. Emails sent back or stopped before they went do not count. Leave a box empty for the default (' + Number(d.limit) + ').</p>'
      + '<input type="search" class="xmd-search" id="xmd-q" placeholder="Search company" aria-label="Search company" value="' + esc(query) + '">'
      + '<div class="xmd-scroll"><table class="xmd-table"><thead><tr><th>Company</th><th>Event</th><th>Dashboard accounts</th><th>Used</th><th>Limit</th><th></th></tr></thead><tbody>'
      + cos.map(function (r) {
        return '<tr><td><b>' + esc(r.company) + '</b></td><td>' + esc(r.event) + '</td><td>' + Number(r.accounts) + '</td><td>' + Number(r.used).toLocaleString('en-IN') + '</td>'
          + '<td><input type="number" min="0" step="1" data-limit="' + r.key + '" value="' + (r.custom ? Number(r.limit) : '') + '" placeholder="' + Number(d.limit) + '" aria-label="Limit for ' + esc(r.company) + '"></td>'
          + '<td><button type="button" class="xmd-btn" data-act="save-limit" data-key="' + r.key + '">Save</button></td></tr>';
      }).join('')
      + '</tbody></table></div></div>';
    host.innerHTML = '<div class="xmd">' + head + guideCard(d) + wait + rest + limits + '</div>';
    paintFrame();
  }

  // "Tell exhibitors how to use it" (10 Dec 2026): one how-to email a company, previewed first.
  function guideCard(d) {
    var rows = d.guide || [];
    var todo = rows.filter(function (r) { return !r.sent_count && r.email; });
    return '<div class="xmd-card"><h2><i class="fas fa-envelope-open-text" aria-hidden="true"></i> Tell exhibitors how to use it</h2>'
      + '<p class="xmd-lead">One email to each company&rsquo;s booth contact: how to use Email attendees, the limits and the guidelines. Its button signs them in and opens Email attendees. Preview it first; nothing goes until you press Send.</p>'
      + '<p style="margin:0 0 12px"><button type="button" class="xmd-btn xmd-go" data-act="guide-all"' + (todo.length && !guideBusy ? '' : ' disabled') + '>Send to everyone not sent yet (' + todo.length + ')</button></p>'
      + '<div class="xmd-scroll"><table class="xmd-table"><thead><tr><th>Company</th><th>Event</th><th>Booth contact</th><th>Sent</th><th></th></tr></thead><tbody>'
      + rows.map(function (r) {
        var line = '<tr><td><b>' + esc(r.company) + '</b>' + (r.account ? '' : '<div class="xmd-sub">No dashboard account yet: sending makes one for the booth contact</div>') + '</td><td>' + esc(r.event) + '</td>'
          + '<td>' + (r.email ? esc(r.email) : '<span class="xmd-sub">No email</span>') + '</td>'
          + '<td>' + (r.sent_count ? esc(when(r.sent_at)) + (r.sent_count > 1 ? ' (' + r.sent_count + ' times)' : '') : '<span class="xmd-sub">Not yet</span>') + '</td>'
          + '<td style="white-space:nowrap"><button type="button" class="xmd-btn" data-act="guide-preview" data-key="' + r.key + '">' + (guideOpen === r.key ? 'Close' : 'Preview') + '</button> '
          + '<button type="button" class="xmd-btn xmd-go" data-act="guide-send" data-key="' + r.key + '"' + (r.email && !guideBusy ? '' : ' disabled') + '>' + (r.sent_count ? 'Send again' : 'Send') + '</button></td></tr>';
        if (guideOpen === r.key) {
          line += '<tr><td colspan="5"><div class="xmd-frame" id="xmd-guide-open"><div class="xmd-frame-head"><b>To:</b> ' + esc(r.email || 'no email') + '<br><b>Subject:</b> ' + esc(guide ? guide.subject : '...') + '</div>'
            + (guide ? '<iframe title="The how-to email" sandbox=""></iframe>' : '<p class="xmd-sub" style="padding:10px">Loading...</p>') + '</div></td></tr>';
        }
        return line;
      }).join('')
      + '</tbody></table></div></div>';
  }

  function paintFrame() {
    var f = host.querySelector('#xmd-open iframe');
    if (f && detail && detail.html) f.srcdoc = detail.html;
    var g = host.querySelector('#xmd-guide-open iframe');
    if (g && guide && guide.html) g.srcdoc = guide.html;
  }

  async function guidePreview(key) {
    if (guideOpen === key) { guideOpen = 0; guide = null; draw(); return; }
    guideOpen = key; guide = null; draw();
    try { guide = await opts.api.get('/api/admin/exh-mail-guide/' + key + '/preview'); }
    catch (err) { toast(err.message || 'The preview did not load.', 'error'); guideOpen = 0; }
    draw();
  }

  async function guideSend(rows) {
    if (guideBusy || !rows.length) return;
    guideBusy = true; draw();
    var ok = 0, failed = [];
    for (var i = 0; i < rows.length; i++) {
      try { await opts.api.post('/api/admin/exh-mail-guide/' + rows[i].key + '/send', { again: !!rows[i].sent_count }); ok++; }
      catch (err) { failed.push(rows[i].company + ': ' + (err.message || 'did not go')); }
    }
    guideBusy = false;
    if (ok) toast('Sent to ' + plural(ok, 'company', 'companies') + '.');
    if (failed.length) toast('Not sent: ' + failed.join('; '), 'error');
    await load();
  }

  async function load() {
    try { data = await opts.api.get('/api/admin/exh-mail'); }
    catch (err) { host.innerHTML = '<div class="xmd"><div class="xmd-card"><p class="xmd-warn">Could not load: ' + esc(err.message) + '</p><button type="button" class="xmd-btn" data-act="reload">Try again</button></div></div>'; return; }
    draw();
  }

  async function read(id) {
    if (open === id) { open = 0; detail = null; draw(); return; }
    open = id; detail = null; draw();
    try { detail = await opts.api.get('/api/admin/exh-mail/' + id); }
    catch (err) { toast(err.message || 'It did not load.', 'error'); open = 0; }
    draw();
  }

  async function act(fn, done) {
    if (busy) return;
    busy = true; draw();
    try { var r = await fn(); if (done) toast(typeof done === 'function' ? done(r) : done); }
    catch (err) { toast(err.message || 'That did not work.', 'error'); }
    busy = false;
    if (open) { try { detail = await opts.api.get('/api/admin/exh-mail/' + open); } catch (_) { open = 0; detail = null; } }
    await load();
  }

  function onClick(e) {
    var b = e.target.closest('[data-act]');
    if (!b || !host.contains(b)) return;
    var a = b.getAttribute('data-act'), id = Number(b.getAttribute('data-id')) || 0;
    var m = (data && data.mails || []).filter(function (x) { return x.id === id; })[0];
    if (a === 'reload') { load(); return; }
    if (a === 'guide-preview') { guidePreview(Number(b.getAttribute('data-key'))); return; }
    if (a === 'guide-send') {
      var gr = (data && data.guide || []).filter(function (x) { return x.key === Number(b.getAttribute('data-key')); })[0];
      if (!gr) return;
      if (!window.confirm((gr.sent_count ? 'Send the how-to email AGAIN' : 'Send the how-to email') + ' to ' + gr.company + ' (' + gr.email + ')?')) return;
      guideSend([gr]);
      return;
    }
    if (a === 'guide-all') {
      var todo = (data && data.guide || []).filter(function (x) { return !x.sent_count && x.email; });
      if (!todo.length) return;
      if (!window.confirm('Send the how-to email to ' + plural(todo.length, 'company', 'companies') + ' that have not had it yet?')) return;
      guideSend(todo);
      return;
    }
    if (a === 'read') { read(id); return; }
    if (a === 'approve') {
      if (!window.confirm('Send "' + (m ? m.subject : '') + '" from ' + (m ? m.company : '') + ' to ' + plural(m ? m.total : 0, 'person', 'people') + '?')) return;
      act(function () { return opts.api.post('/api/admin/exh-mail/' + id + '/approve', {}); },
        function (r) { return (r && r.sending_now ? 'Approved. It is going out now' : 'Approved. It goes out from 9 am') + ', up to ' + Number(data && data.day_limit || 20) + ' a day for this company.'; });
      return;
    }
    if (a === 'back') {
      if (open !== id) { read(id).then(function () { var x = document.getElementById('xmd-back'); if (x) { x.hidden = false; var n = document.getElementById('xmd-note'); if (n) n.focus(); } }); return; }
      var box = document.getElementById('xmd-back'); if (box) { box.hidden = false; var n = document.getElementById('xmd-note'); if (n) n.focus(); }
      return;
    }
    if (a === 'back-send') {
      var note = (document.getElementById('xmd-note') || {}).value || '';
      if (note.trim().length < 5) { toast('Please write what they should change.', 'error'); return; }
      act(function () { return opts.api.post('/api/admin/exh-mail/' + id + '/reject', { note: note.trim() }); }, 'Sent back. They have your note by email.');
      return;
    }
    if (a === 'stop') {
      if (!window.confirm('Stop sending "' + (m ? m.subject : '') + '"? Anyone it has not reached yet will not get it.')) return;
      act(function () { return opts.api.post('/api/admin/exh-mail/' + id + '/stop', {}); }, 'Stopped.');
      return;
    }
    if (a === 'save-settings') {
      var body = { review_mode: (document.getElementById('xmd-review-mode') || {}).value || 'first',
        limit: Number((document.getElementById('xmd-limit') || {}).value),
        day_limit: Number((document.getElementById('xmd-day') || {}).value),
        person_week: Number((document.getElementById('xmd-week') || {}).value) };
      act(function () { return opts.api.put('/api/admin/exh-mail/settings', body); }, 'Saved.');
      return;
    }
    if (a === 'save-limit') {
      var key = Number(b.getAttribute('data-key'));
      var inp = host.querySelector('[data-limit="' + key + '"]');
      var v = inp ? String(inp.value).trim() : '';
      act(function () { return opts.api.put('/api/admin/exh-mail/limit', { key: key, limit: v === '' ? null : Number(v) }); },
        function (r) { return 'Saved: ' + plural(r && r.limit, 'person', 'people') + '.'; });
    }
  }
  function onInput(e) {
    if (e.target.id !== 'xmd-q') return;
    query = e.target.value;
    var pos = e.target.selectionStart;
    draw();
    var q = document.getElementById('xmd-q'); if (q) { q.focus(); try { q.setSelectionRange(pos, pos); } catch (_) {} }
  }

  w.ExhMailDesk = {
    mount: async function (el, o) {
      opts = o; style();
      if (host !== el) {
        host = el;
        host.addEventListener('click', onClick);
        host.addEventListener('input', onInput);
      }
      if (!host.firstChild || !data) host.innerHTML = '<div class="text-center py-12 text-gray-500">Loading...</div>';
      await load();
    },
  };
})(window);
