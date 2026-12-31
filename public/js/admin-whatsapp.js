/* Admin, WhatsApp (23 Nov 2026): send from the event's own WhatsApp Business number.
 *
 * Send:     photos (each person's own), a pass, or a picture / announcement the team
 *           wrote; who gets it, how it reads, a test to your own phone, then the send.
 * Replies:  everyone who wrote back; answer them (free for 24 hours after they write).
 * Lists:    people the team keeps under a name, from an Excel sheet or pasted (31 Dec 2026).
 * Sent:     every message with its state: waiting, sent, delivered, read, tapped, failed.
 * Messages: the words WhatsApp must approve before we may send them, and writing a new one.
 * Setup:    the five values from Meta, the webhook, the connection check, the limits.
 *
 * The server is src/routes/whatsapp.ts. The admin page loads this file the first time
 * the section opens and calls WaDesk.mount(element, { api, toast, authHeaders }).
 * One global, WaDesk.
 */
(function (w) {
  'use strict';

  var opts = null, host = null, D = null;
  var tab = 'send', busy = false, timer = null;
  var draft = { kind: 'photos', template: '', audience: 'everyone', event: 1, pass: '', list: '', number: '', name: '', only_new: true, list_id: '', only_yes: false };
  // About the send itself, not who gets it: changing these keeps the check that was made.
  var how = { title: '' };
  var batchFilter = '', detail = {}; // the sends shown, and the ones opened (id -> what the server said)
  // Lists: all of them, the one open, the form for a new one and what the server read in it.
  var lists = null, listOpen = null, listQ = '', listForm = null, listRead = null;
  var aud = null, audError = '', audKey = '';
  var inbox = null, thread = null, log = null, logStatus = '', logBatch = 0, logQ = '', own = null, ownShow = false;
  var inboxFilter = 'all', inboxQ = '', quickEdit = false, pickTpl = '';
  // The team's side of a chat (24 Dec 2026): what is half typed is kept while the page
  // redraws, a file is fetched once, and the automatic answers are edited before saving.
  var typed = { number: '', reply: '', note: '', label: '' }, fileUrls = {}, answers = null, report = null, labelFilter = '', sendAt = '';
  var mcpNew = null; // the key's command, shown once after it is made
  // The second set (24 Dec 2026, admin-whatsapp-more.js): chat flows, forms, the shop, our
  // other numbers. That file draws its own tabs; this one asks it through window.WaMore.
  var sendLine = '';
  function more() { return (D && D.more) || { ready: false, lines: [], forms: [], flows: [], shop: 0, pay_on: false }; }
  function lineOf() { return sendLine ? { line: sendLine } : {}; }
  var form = null, testTo = '', checkResult = null, first = true;
  // The last test, followed until WhatsApp says it arrived or why not (Meta takes a message
  // at once and only tells us seconds later that, say, the payment failed).
  var testLive = null, testTimer = null;
  try { testTo = w.localStorage.getItem('wa_test_to') || ''; } catch (e) { testTo = ''; }

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }
  function num(n) { return Number(n || 0).toLocaleString('en-IN'); }
  function toast(msg, type) { if (opts && opts.toast) opts.toast(esc(msg), type || 'success'); }
  function people(n) { return n === 1 ? '1 person' : num(n) + ' people'; }
  function onPhone() { return /Android|iPhone|iPad|iPod/i.test(w.navigator.userAgent || ''); }

  // SQLite's UTC stamp as a time in India: 23 Nov, 4:05 pm.
  function when(s) {
    if (!s) return '';
    var d = new Date(String(s).replace(' ', 'T') + (/[zZ]|[+-]\d\d:?\d\d$/.test(String(s)) ? '' : 'Z'));
    if (isNaN(d.getTime())) return '';
    try { return d.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }); } catch (e) { return d.toISOString().slice(0, 16).replace('T', ' '); }
  }

  var STATUS = {
    queued: ['Waiting', 'wait'], sending: ['Sending', 'wait'], sent: ['Sent', 'sent'], delivered: ['Delivered', 'good'], read: ['Read', 'good'],
    failed: ['Not delivered', 'bad'], skipped: ['Left out', 'muted'], cancelled: ['Cancelled', 'muted'], received: ['Received', 'sent']
  };
  var TPL_STATUS = {
    draft: ['Not sent to WhatsApp yet', 'muted'], PENDING: ['Waiting for WhatsApp to approve', 'wait'], APPROVED: ['Approved', 'good'],
    REJECTED: ['Refused by WhatsApp', 'bad'], PAUSED: ['Paused by WhatsApp', 'bad'], DISABLED: ['Switched off by WhatsApp', 'bad'],
    IN_APPEAL: ['Being looked at again', 'wait'], LIMIT_EXCEEDED: ['Too many messages on the account', 'bad'], ARCHIVED: ['Archived', 'muted'], DELETED: ['Deleted', 'muted'], PENDING_DELETION: ['Being deleted', 'muted']
  };
  function chip(pair, text) { return '<span class="wad-chip wad-' + pair[1] + '">' + esc(text || pair[0]) + '</span>'; }
  function statusChip(s) { return chip(STATUS[s] || [s, 'muted']); }
  // The pass someone holds, coloured by kind so a Speaker, an Exhibitor or a VIP stands out
  // down the Sent list. A paid pass not paid for stays grey.
  function passChip(p) {
    var s = String(p || ''), kind = /not paid/i.test(s) ? 'muted' : /^pr of /i.test(s) ? 'pass-pr' : /workshop/i.test(s) ? 'pass-ws' : /speaker|jury/i.test(s) ? 'pass-spk'
      : /vip|organiser|special guest/i.test(s) ? 'pass-vip' : /exhibitor|representative/i.test(s) ? 'sent' : /delegate|academic|student|expo|investor|media|influencer/i.test(s) ? 'good' : 'muted';
    return chip([s, kind]);
  }
  // Their face in a circle beside the name: from their own photos, centred on their face
  // (x, y in percent), else a picture they chose; with neither, their initials.
  function faceHtml(r) {
    var f = r.face, pc = function (v) { v = Number(v); return isFinite(v) ? Math.max(0, Math.min(100, v)) : 50; };
    if (f && f.src) return '<img class="wad-face" src="' + esc(f.src) + '" alt="" loading="lazy" style="object-position:' + pc(f.x) + '% ' + pc(f.y) + '%">';
    var ini = String(r.name || '').replace(/^(dr|mr|mrs|ms|shri|smt|prof)\.?\s+/i, '').split(/\s+/).filter(function (x) { return x; }).slice(0, 2).map(function (x) { return x.charAt(0).toUpperCase(); }).join('');
    return '<span class="wad-face wad-face-none" aria-hidden="true">' + esc(ini || '?') + '</span>';
  }
  // Photos reach a person by WhatsApp or by email. Under a photos message: what the photos
  // email did, whether they downloaded any (always said, also when none), and one line on
  // whether the photos reached them by either. When no WhatsApp of their photos ever reached
  // their phone, the email was their link, so a download is said to be from the email. A
  // WhatsApp still on its way ('sent', no receipt yet) is not judged.
  function photoRemark(r) {
    if (r.kind !== 'photos' || r.test) return '';
    var m = r.mail || {}, bits = [], saved = Number(r.saved || 0), looked = Number(r.looked || 0);
    var waGot = r.status === 'delivered' || r.status === 'read' || !!r.wa_reached, waWait = r.status === 'queued' || r.status === 'sending' || r.status === 'sent';
    bits.push(m.sent ? 'Photos email sent ' + when(m.sent) + (m.opened ? ', opened' : '') : 'No photos email sent');
    if (m.more) bits.push('more photos emailed');
    if (m.pr) bits.push('a copy went to their PR');
    var head = '<small class="wad-mail">' + esc(bits.join(' · ')) + '</small>';
    var fromMail = m.sent && !waGot && !waWait ? ' from the email' : '';
    var out = head + (saved ? '<small class="wad-ok-line">Downloaded ' + num(saved) + ' photo' + (saved === 1 ? '' : 's') + fromMail + '</small>'
      : '<small class="wad-warn-line">' + (looked ? 'Looked at their photos' + fromMail + ', downloaded none yet' : 'Has not opened their photos page yet') + '</small>');
    if (r.status === 'delivered' || r.status === 'read' || waWait) return out;
    if (r.wa_reached) return out + '<small class="wad-ok-line">Another WhatsApp of their photos reached them.</small>';
    if (m.sent) return out + '<small class="wad-ok-line">Sent by email instead.</small>';
    if (looked || saved) return out;
    return head + '<small class="wad-bad">Has not got their photos by WhatsApp or email yet.</small>';
  }
  function tplChip(s) { return chip(TPL_STATUS[s] || [s, 'muted']); }
  function kindWords(k) { return { photos: 'Photos', pass: 'Pass', custom: 'Announcement', reply: 'Reply', auto: 'Automatic' }[k] || k; }
  // Meta says PENDING (or anything but CONNECTED) until the number is registered for the Cloud API.
  function notRegistered(ck) { return !!(ck && ck.number_status && String(ck.number_status).toUpperCase() !== 'CONNECTED'); }
  function categoryWords(c) { return String(c).toUpperCase() === 'UTILITY' ? 'Service message (lower cost)' : 'Marketing message'; }

  // How a batch stands, from its counts.
  function batchNumbers(b) {
    var c = b.counts || {};
    var gone = (c.sent || 0) + (c.delivered || 0) + (c.read || 0);
    return { total: Number(b.total || 0), waiting: (c.queued || 0) + (c.sending || 0), gone: gone, delivered: (c.delivered || 0) + (c.read || 0), read: c.read || 0,
      failed: Math.max(0, (c.failed || 0) - Number(b.limited || 0)), limited: Number(b.limited || 0), left: (c.skipped || 0) + (c.cancelled || 0), taps: Number(b.taps || 0), replied: Number(b.replied || 0),
      looked: Number(b.looked_after || 0), saved: Number(b.saved_after || 0),
      pct: b.total ? Math.round(((gone + (c.failed || 0) + (c.skipped || 0) + (c.cancelled || 0)) / b.total) * 100) : 0 };
  }
  function batchStatusWords(b) {
    if (b.status === 'scheduled') return ['Set for later', 'muted'];
    if (b.status === 'running') return ['Sending', 'wait'];
    if (b.status === 'paused') return [b.note ? 'Stopped' : 'Paused', b.note ? 'bad' : 'muted'];
    if (b.status === 'cancelled') return ['Cancelled', 'muted'];
    return ['Finished', 'good'];
  }

  // The message as it looks on a phone: what is on top, the words, the STOP line, the buttons.
  var BTN_ICON = { url: 'fa-arrow-up-right-from-square', phone: 'fa-phone', reply: 'fa-reply', form: 'fa-list-check' };
  function bubble(p) {
    if (!p) return '';
    var h = p.header || {};
    var top = p.image || (h.type === 'image' && h.url) ? '<img src="' + esc(p.image || h.url) + '" alt="" loading="lazy">'
      : h.type === 'video' ? '<div class="wad-media"><i class="fas fa-play" aria-hidden="true"></i><span>' + esc(h.filename || 'Video') + '</span></div>'
      : h.type === 'document' ? '<div class="wad-media wad-media-doc"><i class="fas fa-file-alt" aria-hidden="true"></i><span>' + esc(h.filename || 'Document.pdf') + '</span></div>'
      : h.type === 'text' && h.text ? '<b class="wad-bubble-top">' + esc(h.text) + '</b>' : '';
    var btns = p.buttons && p.buttons.length ? p.buttons : (p.button ? [{ type: 'url', text: p.button }] : []);
    return '<div class="wad-phone"><div class="wad-bubble">' + top
      + '<p>' + esc(p.text).replace(/\*(\S(?:[^*\n]*\S)?)\*/g, '<b>$1</b>').replace(/\n/g, '<br>') + '</p>'
      + (p.footer ? '<small>' + esc(p.footer) + '</small>' : '')
      + btns.map(function (b) { return '<span class="wad-bubble-btn"><i class="fas ' + (BTN_ICON[b.type] || BTN_ICON.url) + '" aria-hidden="true"></i> ' + esc(b.text || '...') + '</span>'; }).join('')
      + '</div></div>';
  }
  var FIELD_SAMPLE = { name: 'Asha', pass: 'Delegate Pass', event: 'Bharat AI Innovation 2026', company: 'Asha Technologies', booth: 'B12', reference: 'BAI-1204', amount: 'Rs 25,000', date: '28 Jul 2027', time: '3:30 PM' };
  var FIELD_RE = /\[(name|pass|event|company|booth|reference|amount|date|time)\]/gi;
  var FROM_LIST = [['[Company]', 'Company'], ['[Booth]', 'Booth'], ['[Reference]', 'Reference'], ['[Amount]', 'Amount'], ['[Date]', 'Date'], ['[Time]', 'Time']];
  var COL_WORDS = { number: 'mobile number', name: 'name', 'last name': 'last name', company: 'company', booth: 'booth', reference: 'reference', amount: 'amount', date: 'date', time: 'time', email: 'email', designation: 'designation', city: 'city', state: 'state' };
  var FOOTER_FOR = { en: 'Reply STOP to stop these messages', hi: 'ये संदेश बंद करने के लिए STOP लिखें' };
  function sortButtons(list) {
    return list.filter(function (b) { return b.type === 'reply'; }).concat(list.filter(function (b) { return b.type === 'url'; }), list.filter(function (b) { return b.type === 'phone'; }), list.filter(function (b) { return b.type === 'form'; }));
  }

  // ---------- top ----------

  function headHtml() {
    var d = D || {};
    if (d.ready === false) {
      return '<div class="wad-card"><p class="wad-warn">One step is left before this screen works: the WhatsApp tables are not in the database yet. Run this once in the project folder, then press Refresh.</p>'
        + '<pre class="wad-code">' + esc(d.command || '') + '</pre><div class="wad-actions"><button class="wad-btn" data-act="reload">Refresh</button></div></div>';
    }
    var ck = d.checked || {};
    var line = d.connected
      ? '<span class="wad-dot wad-dot-on"></span> Connected' + (ck.number ? ': sending from <b>' + esc(ck.number) + '</b>' + (ck.name ? ' (' + esc(ck.name) + ')' : '') : '. Press &ldquo;Check the connection&rdquo; in Setup to see the number.')
        + (notRegistered(ck) ? ' <b class="wad-bad">Nothing can be sent yet: the number is not registered with WhatsApp.</b> <button class="wad-link" data-act="tab" data-tab="setup">Register it in Setup</button>.' : '')
      : '<span class="wad-dot"></span> Not connected to WhatsApp yet. <button class="wad-link" data-act="tab" data-tab="setup">Open Setup</button> and follow the steps.';
    var t = d.totals || {}, s = d.settings || {};
    // Each number opens the Sent list with just those people.
    var tiles = [
      ['Waiting', (t.queued || 0) + (t.sending || 0), 'waiting'], ['Sent', (t.sent || 0) + (t.delivered || 0) + (t.read || 0), 'gone'], ['Delivered', (t.delivered || 0) + (t.read || 0), 'reached'],
      ['Read', t.read || 0, 'read'], ['Tapped the button', t.taps || 0, 'tapped'], ['Not delivered', t.failed || 0, 'failed']
    ].map(function (x) { return '<button type="button" class="wad-tile" data-act="stat" data-status="' + x[2] + '" title="See who"><b>' + num(x[1]) + '</b><span>' + x[0] + '</span></button>'; }).join('');
    var extra = d.connected ? '<p class="wad-note">Today: ' + num(d.used_today) + ' of ' + num(s.daily_limit) + ' people (WhatsApp&rsquo;s limit for our number in 24 hours). Bulk sends go between '
      + hour(s.hours_from) + ' and ' + hour(s.hours_to) + ' in India, ' + num(s.per_minute) + ' a minute.'
      + (s.sending === 'off' ? ' <b class="wad-bad">Sending is switched off in Setup.</b>' : (d.open_now ? '' : ' <b>It is outside those hours now, so bulk sends wait.</b>')) + '</p>' : '';
    return troubleHtml() + '<div class="wad-card"><p class="wad-status">' + line + '</p>' + (d.connected || (t.sent || t.delivered || t.read) ? '<div class="wad-stats">' + tiles + '</div>' : '') + extra + '</div>';
  }
  // WhatsApp refused a message for a reason about our account (no way to pay, a lock, the
  // key): said in red above everything until a message sent after it reaches someone.
  function reasonOf(x) {
    var e = String(x.error || x.words || '') || 'WhatsApp gave no reason.';
    return x.code && e.indexOf('WhatsApp error') < 0 ? e + ' (WhatsApp error ' + x.code + ')' : e;
  }
  function troubleHtml() {
    var tr = D && D.trouble;
    if (!tr) return '';
    var paused = ((D && D.batches) || []).filter(function (b) { return b.status === 'paused' && b.note; }).length;
    return '<div class="wad-trouble" role="alert"><i class="fas fa-triangle-exclamation" aria-hidden="true"></i><div>'
      + '<b>WhatsApp is not delivering our messages.</b><p>' + esc(reasonOf(tr)) + '</p>'
      + '<small>' + (tr.test ? 'Seen on a test' : 'Seen') + ' at ' + esc(when(tr.at)) + '. '
      + (paused ? (paused === 1 ? 'One send is paused and nobody in it is lost. ' : paused + ' sends are paused and nobody in them is lost. ') : '')
      + 'Once it is fixed, send yourself a test: when it arrives this note goes away'
      + (paused ? ', then press Resume on the paused send.' : '.') + '</small></div></div>';
  }
  function hour(h) { h = Number(h); return (h % 12 === 0 ? 12 : h % 12) + (h < 12 || h === 24 ? ' am' : ' pm'); }

  function tabsHtml() {
    // On a phone, as the app (/whatsapp-app), there is one screen: Replies.
    if (opts && opts.phone) return '';
    var list = [['send', 'Send'], ['replies', 'Replies' + (D && D.unread ? ' (' + num(D.unread) + ')' : '')], ['lists', 'Lists'], ['sent', 'Sent'], ['auto', 'Automatic']]
      .concat(w.WaMore && D && D.more ? w.WaMore.tabs() : [], [['messages', 'Messages'], ['setup', 'Setup']]);
    return '<div class="wad-tabs" role="tablist">' + list.map(function (x) {
      return '<button role="tab" aria-selected="' + (tab === x[0]) + '" class="wad-tab' + (tab === x[0] ? ' wad-tab-on' : '') + '" data-act="tab" data-tab="' + x[0] + '">' + esc(x[1]) + '</button>';
    }).join('') + '</div>';
  }

  // ---------- Send ----------

  function templatesOf(kind) { return ((D && D.templates) || []).filter(function (t) { return t.kind === kind; }); }
  function chosenTemplate() {
    if (draft.kind !== 'custom') return templatesOf(draft.kind)[0] || null;
    var all = templatesOf('custom');
    return all.filter(function (t) { return t.name === draft.template; })[0] || null;
  }
  function specOf() {
    var a = draft.audience === 'pass' ? 'pass:' + draft.pass : draft.audience === 'saved' ? 'saved:' + draft.list_id : draft.audience;
    return { kind: draft.kind, template: draft.template, event: Number(draft.event) || 1, audience: a, list: draft.list, number: draft.number, name: draft.name, only_new: !!draft.only_new, only_yes: draft.kind === 'custom' && draft.audience === 'saved' && !!draft.only_yes };
  }
  function needsMore() {
    if (draft.kind === 'custom' && !draft.template) return 'Choose the message to send.';
    if (draft.kind === 'custom' && draft.audience === 'pass' && !draft.pass) return 'Type the name of the pass, for example Delegate Pass.';
    if (draft.kind === 'custom' && draft.audience === 'saved' && !draft.list_id) return 'Choose the list.';
    if (draft.kind === 'custom' && draft.audience === 'list' && !draft.list.trim()) return 'Paste the mobile numbers, one on each line.';
    if (draft.kind === 'custom' && draft.audience === 'one' && !draft.number.trim()) return 'Type the mobile number.';
    return '';
  }

  function sendHtml() {
    var kinds = [
      ['photos', 'fa-images', 'Photos', 'Each person found in the event photos gets one photo of themselves and a button to their own album.'],
      ['pass', 'fa-ticket', 'Pass', 'Tells each person their pass is ready, with a button that opens it.'],
      ['custom', 'fa-image', 'Picture or announcement', 'A creative, a date, a thank-you. You write it once in Messages; WhatsApp approves it; then it can go to many.']
    ].map(function (k) {
      return '<label class="wad-pick' + (draft.kind === k[0] ? ' wad-pick-on' : '') + '"><input type="radio" name="wad-kind" value="' + k[0] + '"' + (draft.kind === k[0] ? ' checked' : '') + ' data-field="kind">'
        + '<i class="fas ' + k[1] + '" aria-hidden="true"></i><b>' + k[2] + '</b><span>' + k[3] + '</span></label>';
    }).join('');
    var who = '';
    var events = ((D && D.events) || []);
    var eventPick = events.length > 1 ? '<label class="wad-field"><span>Which event</span><select data-field="event">' + events.map(function (e) {
      return '<option value="' + e.id + '"' + (Number(draft.event) === Number(e.id) ? ' selected' : '') + '>' + esc(e.title) + (e.over ? ' (over)' : '') + '</option>';
    }).join('') + '</select></label>' : '';
    var chosen = events.filter(function (e) { return Number(e.id) === Number(draft.event); })[0] || {};
    var onlyNew = '<label class="wad-check"><input type="checkbox" data-field="only_new"' + (draft.only_new ? ' checked' : '') + '> Leave out anyone who was already sent this</label>';
    if (draft.kind === 'photos') {
      who = '<p class="wad-sub">Goes to everyone found in the Mumbai photos who has a mobile number on their registration. Speakers and guests of honour got theirs by email.</p>' + onlyNew;
    } else if (draft.kind === 'pass') {
      who = eventPick + '<p class="wad-sub">Goes to everyone holding a confirmed pass for that event. A pass still waiting for payment is left out.' + (Number(draft.event) === 2 ? ' The button opens each person&rsquo;s own Delhi pass page.' : '') + '</p>'
        + (chosen.over ? '<p class="wad-warn">This event is over, so nobody needs a pass for it any more. Choose the event you mean.</p>' : '') + onlyNew;
    } else {
      var all = templatesOf('custom');
      var options = all.map(function (t) {
        return '<option value="' + esc(t.name) + '"' + (t.name === draft.template ? ' selected' : '') + (t.status === 'APPROVED' ? '' : ' disabled') + '>' + esc(t.title) + (t.status === 'APPROVED' ? '' : ' (' + esc((TPL_STATUS[t.status] || [t.status])[0].toLowerCase()) + ')') + '</option>';
      }).join('');
      var auds = [['everyone', 'Everyone registered'], ['came', 'Everyone who came'], ['not_came', 'Registered but did not come'], ['pass', 'Holders of one pass'], ['said_yes', 'Everyone who ticked “Send me updates on WhatsApp”' + (D && D.said_yes ? ' (' + num(D.said_yes) + ')' : '')], ['saved', 'One of our lists'], ['list', 'A list of numbers I paste'], ['one', 'One number']];
      var mine = (D && D.lists) || [], picked = chosenTemplate(), needs = (picked && picked.needs) || [];
      who = (all.length ? '<label class="wad-field"><span>Which message</span><select data-field="template"><option value="">Choose...</option>' + options + '</select></label>'
          : '<p class="wad-warn">Nothing is written yet. <button class="wad-link" data-act="tab" data-tab="messages">Open Messages</button> and write your picture or announcement first.</p>')
        + (needs.length ? '<p class="wad-note">This message has blanks a list fills: ' + esc(needs.map(function (k) { return COL_WORDS[k] || k; }).join(', ')) + '. Choose one of our lists that has them.</p>' : '')
        + eventPick
        + '<fieldset class="wad-radios"><legend>Who gets it</legend>' + auds.map(function (a) {
          return '<label><input type="radio" name="wad-aud" value="' + a[0] + '"' + (draft.audience === a[0] ? ' checked' : '') + ' data-field="audience"> ' + a[1] + '</label>';
        }).join('') + '</fieldset>'
        + (draft.audience === 'pass' ? '<label class="wad-field"><span>Pass name, exactly as on the pass</span><input type="text" data-field="pass" value="' + esc(draft.pass) + '" placeholder="Delegate Pass"></label>' : '')
        + (draft.audience === 'saved' ? (mine.length ? '<label class="wad-field"><span>Which list</span><select data-field="list_id"><option value="">Choose...</option>' + mine.map(function (l) {
            return '<option value="' + l.id + '"' + (String(draft.list_id) === String(l.id) ? ' selected' : '') + '>' + esc(l.name) + ' (' + num(l.people) + ')</option>'; }).join('') + '</select></label>'
              + '<label class="wad-check"><input type="checkbox" data-field="only_yes"' + (draft.only_yes ? ' checked' : '') + '> Only the ones who ticked yes to our WhatsApp updates</label>'
            : '<p class="wad-note">There is no list yet.</p>') + '<p class="wad-sub"><button class="wad-link" data-act="tab" data-tab="lists">Open Lists</button> to add one from Excel.</p>' : '')
        + (draft.audience === 'list' ? '<label class="wad-field"><span>One on each line: name, mobile number</span><textarea rows="6" data-field="list" placeholder="Asha Mehta, 98765 43210">' + esc(draft.list) + '</textarea></label>' : '')
        + (draft.audience === 'one' ? '<div class="wad-two"><label class="wad-field"><span>Mobile number</span><input type="tel" data-field="number" value="' + esc(draft.number) + '" placeholder="98765 43210"></label>'
          + '<label class="wad-field"><span>Their name</span><input type="text" data-field="name" value="' + esc(draft.name) + '" placeholder="Asha Mehta"></label></div>' : '')
        + (draft.audience === 'one' ? '' : onlyNew);
    }
    return '<div class="wad-card"><div class="wad-card-head"><h2>1. What do you want to send?</h2></div><div class="wad-picks">' + kinds + '</div></div>'
      + '<div class="wad-card"><div class="wad-card-head"><h2>2. Who gets it?</h2></div>' + who
      + '<div class="wad-actions"><button class="wad-btn wad-primary" data-act="count"' + (busy ? ' disabled' : '') + '>Show me who gets it</button>'
      + (draft.kind === 'photos' ? '<button class="wad-btn" data-act="own">Or send one by one from my own WhatsApp</button>' : '') + '</div>'
      + (audError ? '<p class="wad-bad">' + esc(audError) + '</p>' : '') + '</div>'
      + (ownShow ? ownHtml() : '') + reviewHtml() + batchesHtml();
  }

  function reviewHtml() {
    if (!aud) return '';
    var single = draft.kind === 'custom' && draft.audience === 'one';
    var skipped = (aud.skipped || []).length ? '<ul class="wad-skips">' + aud.skipped.map(function (s) { return '<li><b>' + num(s.n) + '</b> ' + esc(s.words) + '</li>'; }).join('') + '</ul>' : '';
    var approved = aud.status === 'APPROVED';
    var blockers = [];
    if (!D.connected) blockers.push('WhatsApp is not connected yet. <button class="wad-link" data-act="tab" data-tab="setup">Open Setup</button>.');
    if (!approved) blockers.push('WhatsApp has not approved this message yet (' + esc((TPL_STATUS[aud.status] || [aud.status])[0].toLowerCase()) + '). <button class="wad-link" data-act="tab" data-tab="messages">Open Messages</button> to send it for approval.');
    var days = aud.count > aud.daily_limit ? '<p class="wad-note">WhatsApp lets our number reach ' + num(aud.daily_limit) + ' people in 24 hours, so this will take about ' + aud.days + ' days. It carries on by itself each day.</p>' : '';
    // Meta's rate card for India from 1 Oct 2026, in rupees. Change it when Meta does.
    var each = String(aud.category).toUpperCase() === 'UTILITY' ? 0.115 : 0.8631;
    var cost = '<p class="wad-note">' + esc(categoryWords(aud.category)) + ': Meta charges &#8377;' + each + ' for each one delivered, so about <b>&#8377;' + Math.max(1, Math.round(each * aud.count)).toLocaleString('en-IN') + '</b> for ' + people(aud.count) + ', plus GST. Meta&rsquo;s bill is the true figure.</p>';
    // While WhatsApp is refusing for a reason about our account, a send would only go into
    // the same wall: the test still goes, and once one arrives the send unlocks by itself.
    if (D.trouble) blockers.push('WhatsApp refused our last message for a reason about our account (in red at the top). Fix it, then send yourself a test: the send unlocks as soon as the test arrives.');
    var canTest = D.connected && approved && aud.count > 0;
    var canSend = canTest && !D.trouble;
    var noYes = aud.no_yes ? '<p class="wad-warn"><b>' + num(aud.no_yes) + '</b> of them never ticked yes to our WhatsApp updates. WhatsApp judges our number by how many people block or report a message, so send news only to people who know us. A small list first shows how it is taken.</p>' : '';
    var naming = single ? '' : '<label class="wad-field"><span>A name for this send (only you see it)</span><input type="text" maxlength="100" data-field="sendTitle" value="' + esc(how.title) + '" placeholder="' + esc((chosenTemplate() || {}).title || 'Delhi booths, January') + '"></label>';
    return '<div class="wad-card"><div class="wad-card-head"><h2>3. Check it, test it, send it</h2></div>'
      + '<div class="wad-review"><div>'
      + '<p class="wad-count"><b>' + num(aud.count) + '</b> ' + (aud.count === 1 ? 'person gets it' : 'people get it') + '</p>'
      + ((aud.sample || []).length && !single ? '<p class="wad-sub">The first few: ' + aud.sample.map(function (p) { return esc(p.name || 'No name') + ' ' + esc(p.number); }).join(', ') + '</p>' : '')
      + (skipped ? '<p class="wad-sub">Left out:</p>' + skipped : '') + noYes + days + cost
      + (blockers.length ? '<p class="wad-warn">' + blockers.join('<br>') + '</p>' : '')
      + sendFromHtml(single)
      + '<div class="wad-test"><label class="wad-field"><span>Send a test to my own phone first</span><input type="tel" data-field="testTo" value="' + esc(testTo) + '" placeholder="98765 43210"></label>'
      + '<button class="wad-btn" data-act="test"' + (canTest && !busy ? '' : ' disabled') + '>Send test</button></div>'
      + (draft.kind === 'pass' ? '<p class="wad-sub">In a test the button opens the event&rsquo;s page. Only the real message opens a person&rsquo;s own pass.</p>' : '')
      + testLineHtml() + recentTestsHtml() + naming
      + '<div class="wad-actions"><button class="wad-btn wad-primary wad-big" data-act="send"' + (canSend && !busy ? '' : ' disabled') + '><i class="fas fa-paper-plane" aria-hidden="true"></i> Send to ' + people(aud.count) + '</button></div>'
      + (single || !desk().ready ? '' : '<div class="wad-test wad-later"><label class="wad-field"><span>Or send it later (India time)</span><input type="datetime-local" data-field="sendAt" value="' + esc(sendAt) + '"></label>'
        + '<button class="wad-btn" data-act="send-later"' + (canSend && !busy ? '' : ' disabled') + '>Set it</button></div>'
        + '<p class="wad-sub">The people are fixed when you set it. Anyone who writes STOP before then is left out. ' + (draft.kind === 'custom' ? 'Up to 30 days ahead.' : draft.kind === 'pass' && Number(draft.event) !== 1 ? 'Up to 3 days ahead.' : 'Up to 3 days ahead, because the sign-in button in it lasts 7 days.') + '</p>')
      + '</div><div><p class="wad-sub">How it reads for ' + esc(aud.preview && aud.preview.name ? aud.preview.name : 'each person') + ':</p>' + bubble(aud.preview) + '</div></div></div>';
  }

  // Which of our numbers it leaves from: asked only when a second number is switched on.
  function sendFromHtml(single) {
    var on = more().lines.filter(function (l) { return l.on; });
    if (!on.length) { sendLine = ''; return ''; }
    return '<label class="wad-field"><span>Send from</span><select data-field="sendLine"><option value="">' + (single ? 'The number they last wrote to, else our main number' : 'Our main number') + '</option>'
      + (single ? '<option value="main"' + (sendLine === 'main' ? ' selected' : '') + '>Our main number</option>' : '')
      + on.map(function (l) { return '<option value="' + esc(l.id) + '"' + (sendLine === l.id ? ' selected' : '') + '>' + esc((l.label ? l.label + ' · ' : '') + (l.shown || l.name)) + '</option>'; }).join('') + '</select></label>';
  }

  // Under the test button: what became of the test just sent, live.
  function testLineHtml() {
    var t = testLive;
    if (!t) return '';
    var to = esc(t.number || 'your phone');
    if (t.status === 'failed') {
      return '<p class="wad-testline wad-testline-bad" role="alert"><i class="fas fa-circle-xmark" aria-hidden="true"></i><span><b>' + (t.id ? 'Not delivered to ' + to : 'Not sent') + '.</b> ' + esc(reasonOf(t)) + '</span></p>';
    }
    if (t.status === 'read' || t.status === 'delivered') {
      var at = when(t.status === 'read' ? t.read_at : t.delivered_at);
      return '<p class="wad-testline wad-testline-good"><i class="fas fa-circle-check" aria-hidden="true"></i><span><b>' + (t.status === 'read' ? 'Read on ' : 'Delivered to ') + to + '</b>'
        + (at ? ' at ' + esc(at) : '') + '. ' + (t.status === 'read' ? 'It works.' : 'Look at your phone.') + '</span></p>';
    }
    if (t.late) {
      return '<p class="wad-testline wad-testline-warn"><i class="fas fa-clock" aria-hidden="true"></i><span><b>WhatsApp took the test but has not said it reached ' + to + '.</b> '
        + 'Is that phone on and online? If it is, something may be wrong: the answer shows under &ldquo;Recent tests&rdquo; when WhatsApp sends it.</span></p>';
    }
    return '<p class="wad-testline" role="status"><i class="fas fa-spinner fa-spin" aria-hidden="true"></i><span>WhatsApp took it. Waiting to hear that it reached ' + to + '&hellip;</span></p>';
  }
  var TEST_STATE = { queued: 'Waiting', sending: 'Sending', sent: 'Taken by WhatsApp, not yet on the phone', delivered: 'Delivered', read: 'Read', failed: 'Not delivered' };
  function recentTestsHtml() {
    var list = ((D && D.tests) || []).filter(function (x) { return !testLive || x.id !== testLive.id; }).slice(0, 3);
    if (!list.length) return '';
    return '<div class="wad-tests"><p class="wad-sub">Recent tests</p><ul>' + list.map(function (x) {
      var bad = x.status === 'failed';
      return '<li><span>' + esc(x.number) + ' &middot; ' + esc(when(x.created_at)) + '</span> '
        + chip([TEST_STATE[x.status] || x.status, bad ? 'bad' : x.status === 'read' || x.status === 'delivered' ? 'good' : 'muted'])
        + (bad ? '<small class="wad-bad">' + esc(reasonOf(x)) + '</small>' : '') + '</li>';
    }).join('') + '</ul></div>';
  }

  function batchesHtml() {
    var list = (D && D.batches) || [];
    if (!list.length) return '';
    var groups = [['', 'All'], ['scheduled', 'Set for later'], ['running', 'Sending'], ['paused', 'Paused'], ['done', 'Finished'], ['cancelled', 'Cancelled']].map(function (g) {
      return [g[0], g[1], list.filter(function (b) { return !g[0] || b.status === g[0]; }).length]; }).filter(function (g) { return !g[0] || g[2]; });
    var shown = list.filter(function (b) { return !batchFilter || b.status === batchFilter; });
    return '<div class="wad-card"><div class="wad-card-head"><h2>Sends</h2><p>Each one carries on by itself, even with this page closed.</p></div>'
      + (groups.length > 2 ? '<div class="wad-filters">' + groups.map(function (g) { return '<button class="wad-filter' + (batchFilter === g[0] ? ' wad-filter-on' : '') + '" data-act="batch-filter" data-filter="' + g[0] + '">' + g[1] + ' <span class="wad-n">' + num(g[2]) + '</span></button>'; }).join('') + '</div>' : '')
      + (shown.length ? '' : '<p class="wad-sub">None.</p>') + shown.map(function (b) {
      var n = batchNumbers(b), st = batchStatusWords(b);
      var buttons = (b.status === 'scheduled' ? '<button class="wad-btn wad-small" data-act="batch" data-what="now" data-id="' + b.id + '">Send now</button><button class="wad-btn wad-small" data-act="batch" data-what="cancel" data-id="' + b.id + '">Cancel it</button>' : '')
        + (b.status === 'running' ? '<button class="wad-btn wad-small" data-act="batch" data-what="pause" data-id="' + b.id + '">Pause</button>' : '')
        + (b.status === 'paused' ? '<button class="wad-btn wad-small wad-primary" data-act="batch" data-what="resume" data-id="' + b.id + '">Carry on</button>' : '')
        + (b.status === 'running' || b.status === 'paused' ? '<button class="wad-btn wad-small" data-act="batch" data-what="cancel" data-id="' + b.id + '">Cancel the rest</button>' : '')
        + '<button class="wad-btn wad-small" data-act="batch-open" data-id="' + b.id + '" aria-expanded="' + !!detail[b.id] + '">' + (detail[b.id] ? 'Close' : 'Message and buttons') + '</button>'
        + '<button class="wad-btn wad-small" data-act="batch-list" data-id="' + b.id + '">See everyone</button>'
        + (b.kind === 'custom' && String(b.audience).indexOf('aimailpilot') !== 0 ? '<button class="wad-btn wad-small" data-act="batch-again" data-id="' + b.id + '">Use again</button>' : '');
      var bits = [[n.waiting, 'waiting'], [n.gone, 'sent'], [n.delivered, 'delivered'], [n.read, 'read'], [n.taps, 'tapped the button'], [n.looked, 'looked at their photos since'], [n.saved, 'saved photos since'], [n.replied, 'replied'], [n.limited, 'held back by WhatsApp'], [n.failed, 'not delivered'], [n.left, 'left out']]
        .filter(function (x) { return x[0] > 0; }).map(function (x) { return '<b>' + num(x[0]) + '</b> ' + x[1]; }).join(' &middot; ');
      // Out of everyone WhatsApp was asked to deliver to (sent or refused).
      var base = n.gone + n.failed + n.limited;
      var rate = function (a) { return base ? Math.round((a * 100) / base) + '%' : '-'; };
      var rateList = [[n.delivered, 'delivered'], [n.read, 'read'], [n.taps, 'tapped the button']]
        .concat(b.kind === 'photos' ? [[n.looked, 'looked at their photos'], [n.saved, 'saved photos']] : []).concat([[n.replied, 'replied']]).concat(n.limited ? [[n.limited, 'held back by WhatsApp']] : []).concat([[n.failed, 'not delivered']]);
      var rates = base ? '<div class="wad-rates">' + rateList
        .map(function (x) { return '<span><b>' + rate(x[0]) + '</b>' + x[1] + '</span>'; }).join('') + '</div>' : '';
      var reasons = (b.reasons || []).length ? '<details class="wad-reasons"><summary>Why ' + num(n.failed + n.limited) + ' did not arrive</summary><ul>'
        + b.reasons.map(function (r) {
          return '<li><b>' + num(r.n) + '</b> ' + esc(r.words)
            + (r.retry && b.status !== 'cancelled' ? ' <button class="wad-btn wad-small" data-act="batch" data-what="retry" data-n="' + num(r.n) + '" data-id="' + b.id + '"' + (busy ? ' disabled' : '') + '>Try again for these ' + num(r.n) + '</button>' : '') + '</li>';
        }).join('') + '</ul></details>' : '';
      return '<div class="wad-batch"><div class="wad-batch-top"><b>' + esc(b.title || kindWords(b.kind)) + '</b> ' + chip(st) + '<span class="wad-sub">' + people(n.total) + ' &middot; ' + (b.status === 'scheduled' ? 'goes ' + esc(b.send_at ? when(b.send_at) : 'later') + ', set ' : 'started ') + esc(when(b.created_at)) + (b.created_by ? ' by ' + esc(b.created_by) : '') + '</span></div>'
        + '<div class="wad-bar"><span style="width:' + n.pct + '%"></span></div>' + rates + '<p class="wad-sub">' + (bits || 'Nothing sent yet') + '</p>' + reasons
        + (b.note ? '<p class="wad-warn">' + esc(b.note) + '</p>' : '') + detailHtml(b) + '<div class="wad-actions">' + buttons + '<button class="wad-btn wad-small" data-act="report" data-id="' + b.id + '"><i class="fas fa-download" aria-hidden="true"></i> Download report</button></div></div>';
    }).join('') + '</div>';
  }

  // One send opened: who it was for, each button's count, and the message as it went.
  function detailHtml(b) {
    var x = detail[b.id];
    if (!x) return '';
    if (x.pending) return '<p class="wad-sub">Loading...</p>';
    var reached = batchNumbers(b).delivered;
    var rows = (x.buttons || []).map(function (k) {
      var share = k.people != null && reached ? Math.round(k.people * 100 / reached) : 0;
      return '<tr><td><i class="fas ' + (BTN_ICON[k.type] || BTN_ICON.url) + '" aria-hidden="true"></i> ' + esc(k.text) + '</td><td>' + (k.people == null ? '<span class="wad-sub">WhatsApp does not say who called</span>' : '<b>' + num(k.people) + '</b>' + (reached ? ' <span class="wad-sub">' + share + '% of those it reached</span>' : '')) + '</td></tr>';
    }).join('');
    return '<div class="wad-review wad-detail"><div><p class="wad-sub">Who it was for: <b>' + esc(x.audience_words || '') + '</b></p>'
      + (rows ? '<div class="wad-table"><table><thead><tr><th>Button</th><th>People who tapped it</th></tr></thead><tbody>' + rows + '</tbody></table></div>' : '<p class="wad-sub">This message has no button we can count.</p>')
      + '</div><div><p class="wad-sub">As ' + esc((x.message && x.message.name) || 'the first person') + ' got it:</p>' + bubble(x.message) + '</div></div>';
  }

  // ---------- Lists ----------

  async function loadLists() {
    var got = await opts.api.get('/api/admin/whatsapp/lists');
    keepLists(got.lists); draw();
  }
  function keepLists(l) { lists = l || []; if (D) D.lists = lists.map(function (x) { return { id: x.id, name: x.name, people: x.people }; }); }
  function listsHtml() {
    if (D && D.lists_ready === false) return '<div class="wad-card"><p class="wad-warn">One step is left before lists work. Run this once in the project folder, then press Refresh.</p><pre class="wad-code">' + esc(D.lists_command || '') + '</pre><div class="wad-actions"><button class="wad-btn" data-act="reload">Refresh</button></div></div>';
    if (!lists) return '<div class="wad-card"><p class="wad-sub">Loading...</p></div>';
    if (listForm) return listFormHtml();
    if (listOpen) return listOpenHtml();
    return '<div class="wad-card"><div class="wad-card-head"><h2>Our lists</h2><p>People you keep under a name, from an Excel sheet or pasted. A list can be sent an approved message, and its columns fill the blanks: the company, a booth, an amount, a session time. Anyone who said STOP never gets a message, whatever list they are on.</p></div>'
      + '<div class="wad-actions"><button class="wad-btn wad-primary" data-act="list-new">Add a list</button></div>'
      + (lists.length ? '<div class="wad-table"><table><thead><tr><th>List</th><th>People</th><th>Added</th><th></th></tr></thead><tbody>' + lists.map(function (l) {
        return '<tr><td><button class="wad-link" data-act="list-open" data-id="' + l.id + '"><b>' + esc(l.name) + '</b></button>' + (l.source ? '<small>' + esc(l.source) + '</small>' : '') + '</td><td><b>' + num(l.people) + '</b>' + (l.stopped ? '<small>' + num(l.stopped) + ' said STOP</small>' : '') + '</td><td><small>' + esc(when(l.created_at)) + (l.created_by ? ' by ' + esc(l.created_by) : '') + '</small></td>'
          + '<td><button class="wad-btn wad-small" data-act="list-send" data-id="' + l.id + '">Send to it</button></td></tr>';
      }).join('') + '</tbody></table></div>' : '<p class="wad-sub">No list yet.</p>') + '</div>';
  }
  function listFormHtml() {
    var f = listForm, r = listRead;
    var into = (lists || []).length ? '<label class="wad-field"><span>Where they go</span><select data-list-field="add_to"><option value="">A new list</option>' + lists.map(function (l) { return '<option value="' + l.id + '"' + (String(f.add_to) === String(l.id) ? ' selected' : '') + '>Add to: ' + esc(l.name) + '</option>'; }).join('') + '</select></label>' : '';
    var found = '';
    if (r) {
      var sk = r.skipped || {}, out = [[sk.no_number, 'have no mobile number'], [sk.bad_number, 'have a number that is not complete' + ((r.bad || []).length ? ' (' + r.bad.slice(0, 4).join(', ') + ')' : '')], [sk.same_number, 'have the same number as a row above']].filter(function (x) { return x[0]; });
      found = '<div class="wad-found"><p class="wad-count"><b>' + num(r.count) + '</b> ' + (r.count === 1 ? 'person' : 'people') + ' with a mobile number</p>'
        + ((r.columns || []).length ? '<p class="wad-sub">Columns used: ' + r.columns.map(function (x) { return esc(x.column) + ' <span aria-hidden="true">&rarr;</span> ' + esc(COL_WORDS[x.as] || x.as); }).join(', ') + '</p>' : '<p class="wad-sub">No headings were found, so only the name, number and email are kept.</p>')
        + ((r.unused || []).length ? '<p class="wad-sub">Not kept: ' + esc(r.unused.join(', ')) + '</p>' : '')
        + (out.length ? '<ul class="wad-skips">' + out.map(function (x) { return '<li><b>' + num(x[0]) + '</b> ' + esc(x[1]) + '</li>'; }).join('') + '</ul>' : '')
        + ((r.sample || []).length ? '<p class="wad-sub">The first few: ' + r.sample.map(function (p) { return esc([p.name || 'No name', p.number].concat(Object.keys(p.vals).slice(0, 3).map(function (k) { return p.vals[k]; })).join(', ')); }).join(' &middot; ') + '</p>' : '') + '</div>';
    }
    return '<div class="wad-card"><div class="wad-card-head"><h2>Add a list</h2><p>In Excel, choose Save As, CSV; or copy the cells and paste them here with their headings. It needs a column called Mobile. Columns called Name, Company, Booth, Reference, Amount, Date, Time, Email, Designation, City and State are kept too.</p></div>'
      + into + (f.add_to ? '' : '<div class="wad-two"><label class="wad-field"><span>A name for the list</span><input type="text" maxlength="80" data-list-field="name" value="' + esc(f.name) + '" placeholder="Delhi exhibitors, July"></label>'
        + '<label class="wad-field"><span>Where these people come from</span><input type="text" maxlength="120" data-list-field="source" value="' + esc(f.source) + '" placeholder="Registrations of Mumbai 2026"></label></div>')
      + '<label class="wad-field"><span>A CSV file' + (f.file ? ': ' + esc(f.file) : '') + '</span><input type="file" accept=".csv,.txt,.tsv,text/csv,text/plain" data-list-field="file"></label>'
      + (f.file ? '<p class="wad-sub"><button class="wad-link" data-act="list-nofile">Remove the file and paste instead</button></p>' : '<label class="wad-field"><span>Or paste them</span><textarea rows="6" data-list-field="text" placeholder="Name&#9;Mobile&#9;Company">' + esc(f.text) + '</textarea></label>')
      + found + '<div class="wad-actions">' + (r ? '<button class="wad-btn wad-primary" data-act="list-save"' + (busy ? ' disabled' : '') + '>Save ' + people(r.count) + '</button>' : '<button class="wad-btn wad-primary" data-act="list-read"' + (busy ? ' disabled' : '') + '>Show me what is in it</button>')
      + '<button class="wad-btn" data-act="list-cancel">Cancel</button></div></div>';
  }
  function listOpenHtml() {
    var l = listOpen;
    if (l.pending) return '<div class="wad-card"><p class="wad-sub">Loading...</p></div>';
    var cols = ['company', 'designation', 'booth', 'reference', 'amount', 'date', 'time', 'city', 'email'].filter(function (k) { return l.has && l.has[k]; }).slice(0, 5);
    return '<div class="wad-card"><p><button class="wad-link" data-act="list-back">All lists</button></p><div class="wad-card-head"><h2>' + esc(l.name) + '</h2><p>' + people(l.count) + (l.said_yes ? ' &middot; ' + num(l.said_yes) + ' ticked yes to WhatsApp updates' : '') + (l.stopped ? ' &middot; ' + num(l.stopped) + ' said STOP' : '') + (l.source ? ' &middot; ' + esc(l.source) : '') + '</p></div>'
      + '<div class="wad-actions"><button class="wad-btn wad-primary" data-act="list-send" data-id="' + l.id + '">Send to this list</button><button class="wad-btn" data-act="list-add" data-id="' + l.id + '">Add people</button><button class="wad-btn" data-act="list-csv" data-id="' + l.id + '">Download</button><button class="wad-btn" data-act="list-delete" data-id="' + l.id + '">Delete the list</button></div>'
      + '<div class="wad-test"><label class="wad-field"><span>Its name</span><input type="text" maxlength="80" data-field="listName" value="' + esc(l.name) + '"></label><button class="wad-btn" data-act="list-rename" data-id="' + l.id + '">Save the name</button></div>'
      + '<div class="wad-filters"><input type="search" data-field="listQ" value="' + esc(listQ) + '" placeholder="Name, number or company" aria-label="Find someone on this list"><button class="wad-btn wad-small" data-act="list-find">Find</button></div>'
      + (l.people.length ? '<div class="wad-table"><table><thead><tr><th>Name</th><th>Mobile</th>' + cols.map(function (k) { return '<th>' + esc((COL_WORDS[k] || k).charAt(0).toUpperCase() + (COL_WORDS[k] || k).slice(1)) + '</th>'; }).join('') + '<th></th></tr></thead><tbody>' + l.people.map(function (p) {
        return '<tr><td><b>' + esc(p.name || 'No name') + '</b>' + (p.stopped ? ' ' + chip(['Said STOP', 'bad']) : p.yes ? ' ' + chip(['Said yes', 'good']) : '') + '</td><td>' + esc(p.shown) + '</td>' + cols.map(function (k) { return '<td>' + esc(p.vals[k] || '') + '</td>'; }).join('')
          + '<td><button class="wad-quick-del" data-act="list-remove" data-number="' + esc(p.number) + '" aria-label="Take ' + esc(p.name || p.shown) + ' off this list">&times;</button></td></tr>';
      }).join('') + '</tbody></table></div>' + (l.found > l.people.length ? '<p class="wad-sub">The first ' + num(l.people.length) + ' of ' + num(l.found) + ' are shown. Search to find someone, or download the whole list.</p>' : '') : '<p class="wad-sub">Nobody matches.</p>') + '</div>';
  }
  async function openList(id) {
    listOpen = { pending: true }; draw();
    try { listOpen = await opts.api.get('/api/admin/whatsapp/lists/' + id + (listQ ? '?q=' + encodeURIComponent(listQ) : '')); } catch (err) { listOpen = null; fail(err); }
    draw();
  }
  async function saveFile(url, fallback) {
    var res = await w.fetch(url, { headers: opts.authHeaders ? opts.authHeaders() : {} });
    if (!res.ok) { var j = await res.json().catch(function () { return {}; }); throw new Error(j.error || 'The file could not be made.'); }
    var blob = await res.blob();
    var a = w.document.createElement('a');
    a.href = w.URL.createObjectURL(blob);
    a.download = ((res.headers.get('Content-Disposition') || '').match(/filename="([^"]+)"/) || [])[1] || fallback;
    w.document.body.appendChild(a); a.click(); a.remove();
    w.setTimeout(function () { w.URL.revokeObjectURL(a.href); }, 4000);
    toast('Downloaded. It opens in Excel or Google Sheets.');
  }
  // Every button on the Lists tab. true: it was one of ours.
  async function listClick(act, t) {
    var id = Number(t.getAttribute('data-id'));
    if (act === 'list-new') { listForm = { name: '', source: '', add_to: '', text: '', file: '' }; listRead = null; draw(); return true; }
    if (act === 'list-add') { listForm = { name: '', source: '', add_to: String(id), text: '', file: '' }; listRead = null; draw(); return true; }
    if (act === 'list-cancel') { listForm = null; listRead = null; draw(); return true; }
    if (act === 'list-nofile') { listForm.file = ''; listForm.text = ''; listRead = null; draw(); return true; }
    if (act === 'list-back') { listOpen = null; listQ = ''; draw(); return true; }
    if (act === 'list-open') { listQ = ''; await openList(id); return true; }
    if (act === 'list-find') { listQ = val('[data-field="listQ"]').trim(); await openList(listOpen.id); return true; }
    if (act === 'list-send') { draft.kind = 'custom'; draft.audience = 'saved'; draft.list_id = String(id); aud = null; audError = ''; tab = 'send'; draw(); return true; }
    if (act === 'list-read') {
      if (!listForm.text.trim()) { toast('Choose a file, or paste the people first.', 'error'); return true; }
      await work(async function () { listRead = await opts.api.post('/api/admin/whatsapp/lists', { text: listForm.text, dry: true }); });
      return true;
    }
    if (act === 'list-save') {
      if (!listForm.add_to && listForm.name.trim().length < 2) { toast('Give the list a name.', 'error'); return true; }
      await work(async function () {
        var r = await opts.api.post('/api/admin/whatsapp/lists', { name: listForm.name, source: listForm.source, add_to: listForm.add_to || undefined, text: listForm.text });
        keepLists(r.lists); listForm = null; listRead = null; listQ = '';
        toast('Saved: ' + people(r.added) + ' added' + (r.already ? ', ' + num(r.already) + ' were already on it' : '') + '.');
        listOpen = await opts.api.get('/api/admin/whatsapp/lists/' + r.id);
      });
      return true;
    }
    if (act === 'list-csv') { try { await saveFile('/api/admin/whatsapp/lists/' + id + '/csv', 'whatsapp-list.csv'); } catch (err) { fail(err); } return true; }
    if (act === 'list-rename') {
      var nm = val('[data-field="listName"]').trim();
      await work(async function () { keepLists((await opts.api.post('/api/admin/whatsapp/lists/' + id + '/rename', { name: nm })).lists); listOpen.name = nm; toast('Saved.'); });
      return true;
    }
    if (act === 'list-remove') {
      var n = t.getAttribute('data-number');
      await work(async function () { keepLists((await opts.api.post('/api/admin/whatsapp/lists/' + listOpen.id + '/remove', { number: n })).lists); listOpen.people = listOpen.people.filter(function (p) { return p.number !== n; }); listOpen.count--; listOpen.found--; toast('Taken off this list.'); });
      return true;
    }
    if (act === 'list-delete') {
      if (!w.confirm('Delete the list "' + listOpen.name + '" with ' + people(listOpen.count) + '? Messages already sent to them stay in Sent. This cannot be undone.')) return true;
      await work(async function () {
        var res = await w.fetch('/api/admin/whatsapp/lists/' + id, { method: 'DELETE', headers: opts.authHeaders ? opts.authHeaders() : {} });
        var j = await res.json().catch(function () { return {}; });
        if (!res.ok) throw new Error(j.error || 'That did not work.');
        keepLists(j.lists); listOpen = null; if (String(draft.list_id) === String(id)) draft.list_id = '';
        toast('Deleted.');
      });
      return true;
    }
    return false;
  }

  function ownHtml() {
    if (!own) return '<div class="wad-card"><p class="wad-sub">Loading the list...</p></div>';
    var left = own.rows.filter(function (r) { return !r.sent; }).length;
    return '<div class="wad-card"><div class="wad-card-head"><h2>One by one, from my own WhatsApp</h2>'
      + '<p>This works today, before Meta is connected. Press a name: WhatsApp opens with the message and their own album link already written. Press Send there, then come back for the next one. ' + num(left) + ' left of ' + num(own.rows.length) + '.</p></div>'
      + '<div class="wad-own">' + own.rows.map(function (r) {
        return '<div class="wad-own-row' + (r.sent ? ' wad-own-done' : '') + '"><span><b>' + esc(r.name) + '</b><small>' + esc(r.number) + ' &middot; ' + esc(r.photos) + '</small></span>'
          + (r.sent ? '<span class="wad-ok">Sent</span><button class="wad-btn wad-small" data-act="own-undo" data-id="' + r.attendee_id + '">Undo</button>'
            : '<a class="wad-btn wad-small wad-primary" target="_blank" rel="noopener" href="' + esc(onPhone() ? r.wa_url : r.web_url) + '" data-act="own-open" data-id="' + r.attendee_id + '">Open WhatsApp</a>') + '</div>';
      }).join('') + '</div></div>';
  }

  // ---------- Replies ----------

  function payWords(p) { return { paid: 'Paid', waived: 'Complimentary', pending: 'Not paid yet', failed: 'Payment failed', refunded: 'Refunded' }[p] || (p ? p : ''); }
  // The approved messages that can go to this one person now.
  function threadChoices() {
    var p = thread && thread.person, out = [];
    ((D && D.templates) || []).forEach(function (t) {
      if (t.status !== 'APPROVED') return;
      if (t.kind === 'custom') out.push(['custom:' + t.name, t.title]);
      else if (t.kind === 'pass') {
        var held = (thread && thread.passes) || [], more1 = held.some(function (x) { return x.name !== held[0].name; });
        held.forEach(function (x) { out.push(['pass:' + x.attendee_id + ':' + x.event_id, 'Their pass: ' + String(x.event).replace(/^Bharat AI Innovation (?=[A-Z])/, '') + ' (' + x.pass + (more1 ? ', ' + x.name : '') + ')']); });
      }
      else if (t.kind === 'photos' && p) out.push(['photos', 'Their event photos']);
    });
    return out;
  }
  function desk() { return (D && D.desk) || { ready: false, team: [], replies: {} }; }
  function team() {
    var list = desk().team.slice(), me = desk().me;
    if (me && list.indexOf(me) < 0) list.unshift(me);
    return list;
  }
  function labelChips(list) { return (list || []).map(function (l) { return '<span class="wad-label">' + esc(l) + '</span>'; }).join(''); }
  function minutesWords(m) { return m == null ? '-' : m < 60 ? m + ' min' : m < 1440 ? (Math.round(m / 6) / 10) + ' hours' : (Math.round(m / 144) / 10) + ' days'; }
  function size(n) { return n > 1048576 ? (Math.round(n / 104857.6) / 10) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
  // A file they sent. A picture shows by itself; anything else opens or downloads on a tap.
  function fileHtml(m) {
    var f = m.file;
    if (!f) return '';
    if (f.state === 'waiting') return '<small class="wad-sub">The file is being fetched from WhatsApp. Open the chat again in a minute.</small>';
    if (f.state === 'failed') return '<small class="wad-bad">The file could not be fetched from WhatsApp.</small>';
    var url = fileUrls[f.id], name = f.name || ({ image: 'Photo', video: 'Video', audio: 'Voice message', application: 'File' }[f.mime.split('/')[0]] || 'File');
    if (url && /^image\//.test(f.mime)) return '<img src="' + esc(url) + '" alt="' + esc(name) + '">';
    if (url && /^audio\//.test(f.mime)) return '<audio controls src="' + esc(url) + '"></audio>';
    return '<button class="wad-btn wad-small" data-act="file" data-id="' + f.id + '">' + esc(name) + ' (' + size(f.bytes) + ')</button>';
  }
  async function getFile(id) {
    var res = await w.fetch('/api/admin/whatsapp/file/' + encodeURIComponent(id), { headers: opts.authHeaders ? opts.authHeaders() : {} });
    if (!res.ok) throw new Error('That file could not be opened.');
    return w.URL.createObjectURL(await res.blob());
  }
  async function loadFiles() {
    var of = thread && thread.number, some = false;
    var want = ((thread && thread.messages) || []).filter(function (m) { return m.file && m.file.state === 'saved' && /^image\/(jpeg|png|webp)$/.test(m.file.mime) && !fileUrls[m.file.id]; }).slice(-12);
    for (var i = 0; i < want.length; i++) { try { fileUrls[want[i].file.id] = await getFile(want[i].file.id); some = true; } catch (e) { /* the button stays */ } }
    if (some && thread && thread.number === of && tab === 'replies') draw();
  }
  function teamHtml() {
    if (!desk().ready) return '';
    var mine = typed.number === thread.number ? typed : { note: '', label: '' };
    var who = team();
    if (thread.assigned_to && who.indexOf(thread.assigned_to) < 0) who.unshift(thread.assigned_to);
    return '<div class="wad-team"><div class="wad-team-row"><label class="wad-field"><span>Looked after by</span><select data-field="assign"><option value="">Nobody yet</option>'
      + who.map(function (n) { return '<option value="' + esc(n) + '"' + (thread.assigned_to === n ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') + '</select></label>'
      + '<button class="wad-btn wad-small" data-act="chat-done" data-on="' + (thread.closed ? '0' : '1') + '"' + (busy ? ' disabled' : '') + '>' + (thread.closed ? 'Open again' : 'Mark as done') + '</button></div>'
      + '<div class="wad-labels">' + (thread.labels || []).map(function (l, i) { return '<span class="wad-label">' + esc(l) + ' <button data-act="label-del" data-i="' + i + '" aria-label="Remove ' + esc(l) + '">&times;</button></span>'; }).join('')
      + '<input type="text" maxlength="24" data-field="labelText" value="' + esc(mine.label) + '" placeholder="Add a label" aria-label="Add a label" list="wad-label-list"><button class="wad-link" data-act="label-add">Add</button></div>'
      + '<datalist id="wad-label-list">' + allLabels().map(function (l) { return '<option value="' + esc(l) + '">'; }).join('') + '</datalist>'
      + (thread.ad ? '<p class="wad-sub">Came from an ad: ' + (thread.ad.url ? '<a href="' + esc(thread.ad.url) + '" target="_blank" rel="noopener noreferrer">' + esc(thread.ad.title || 'see it') + '</a>' : esc(thread.ad.title || thread.ad.id)) + '</p>' : '')
      + '<details class="wad-notes"' + ((thread.notes || []).length || mine.note ? ' open' : '') + '><summary>Notes for the team' + ((thread.notes || []).length ? ' (' + num(thread.notes.length) + ')' : '') + '</summary>'
      + (thread.notes || []).map(function (x) { return '<div class="wad-note-row"><p>' + esc(x.text).replace(/\n/g, '<br>') + '</p><small>' + esc([x.by, when(x.at)].filter(Boolean).join(', ')) + ' <button class="wad-link" data-act="note-del" data-id="' + x.id + '">Delete</button></small></div>'; }).join('')
      + '<div class="wad-reply"><textarea rows="2" maxlength="1000" data-field="noteText" placeholder="Only the team sees this">' + esc(mine.note) + '</textarea><button class="wad-btn" data-act="note-add"' + (busy ? ' disabled' : '') + '>Save note</button></div></details></div>';
  }
  function allLabels() {
    var out = [];
    (inbox || []).forEach(function (r) { (r.labels || []).forEach(function (l) { if (out.indexOf(l) < 0) out.push(l); }); });
    return out.sort();
  }
  function reportHtml() {
    if (!report) return '';
    var r = report;
    var list = function (title, rows) { return rows.length ? '<div><p class="wad-sub"><b>' + title + '</b></p><ul class="wad-skips">' + rows.map(function (x) { return '<li><b>' + num(x.n) + '</b> ' + esc(x.name) + '</li>'; }).join('') + '</ul></div>' : ''; };
    return '<div class="wad-card"><div class="wad-card-head"><h2>How fast we answer</h2><p>The last 30 days. A wait starts with their message and ends when a person on the team replies.</p></div>'
      + '<div class="wad-rates">' + [[num(r.people), 'people wrote'], [num(r.answered), 'times a person answered'], [minutesWords(r.middle), 'usual wait'], [r.answered ? Math.round(r.within_hour * 100 / r.answered) + '%' : '-', 'answered within an hour'], [num(r.waiting), 'still waiting'], [num(r.bharti), 'answers by Bharti'], [num(r.unassigned), 'open chats nobody looks after']]
        .map(function (x) { return '<span><b>' + x[0] + '</b>' + x[1] + '</span>'; }).join('') + '</div>'
      + (r.team.length ? '<div class="wad-table"><table><thead><tr><th>Who</th><th>Answered</th><th>Usual wait</th></tr></thead><tbody>' + r.team.map(function (x) { return '<tr><td>' + esc(x.name) + '</td><td>' + num(x.answered) + '</td><td>' + minutesWords(x.middle) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '')
      + '<div class="wad-two">' + list('Labels', r.labels) + list('People from ads', r.ads) + '</div></div>';
  }
  function repliesHtml() {
    if (!inbox) return '<div class="wad-card"><p class="wad-sub">Loading...</p></div>';
    if (!inbox.length) return '<div class="wad-card"><p class="wad-sub">Nobody has written back yet. When someone replies to a message, it shows here and you can answer.</p></div>';
    var q = inboxQ.toLowerCase(), digits = inboxQ.replace(/\D/g, '');
    var me = desk().me, open = inbox.filter(function (r) { return !r.closed; });
    var nUnread = open.filter(function (r) { return r.unread; }).length, nWaiting = open.filter(function (r) { return r.waiting; }).length;
    var labels = allLabels();
    if (labelFilter && labels.indexOf(labelFilter) < 0) labelFilter = '';
    var rows = inbox.filter(function (r) {
      // Finished chats sit under Done; a search looks through everything.
      if (inboxFilter === 'done' ? !r.closed : (r.closed && !q)) return false;
      if (inboxFilter === 'mine' && (!me || r.assigned_to !== me)) return false;
      if (inboxFilter === 'nobody' && r.assigned_to) return false;
      if (labelFilter && (r.labels || []).indexOf(labelFilter) < 0) return false;
      if (inboxFilter === 'unread' && !r.unread) return false;
      if (inboxFilter === 'waiting' && !r.waiting) return false;
      if (!q) return true;
      return String(r.name).toLowerCase().indexOf(q) >= 0 || String(r.last).toLowerCase().indexOf(q) >= 0 || (digits.length >= 3 && r.number.indexOf(digits) >= 0);
    });
    var tools = '<div class="wad-filters">' + [['all', 'All', open.length], ['waiting', 'Waiting for our reply', nWaiting], ['unread', 'Unread', nUnread]].concat(!desk().ready ? [] : (me ? [['mine', 'Mine', open.filter(function (r) { return r.assigned_to === me; }).length]] : []).concat([['nobody', 'Nobody looks after', open.filter(function (r) { return !r.assigned_to; }).length], ['done', 'Done', inbox.length - open.length]])).map(function (x) {
      return '<button class="wad-filter' + (inboxFilter === x[0] ? ' wad-filter-on' : '') + '" data-act="inbox-filter" data-filter="' + x[0] + '">' + x[1] + ' <span class="wad-n">' + num(x[2]) + '</span></button>';
    }).join('') + '<input type="search" data-field="inboxQ" value="' + esc(inboxQ) + '" placeholder="Name, number or words" aria-label="Find a chat">'
      + (labels.length ? '<select data-field="labelFilter" aria-label="Label"><option value="">Every label</option>' + labels.map(function (l) { return '<option value="' + esc(l) + '"' + (labelFilter === l ? ' selected' : '') + '>' + esc(l) + '</option>'; }).join('') + '</select>' : '')
      + '<button class="wad-link" data-act="desk-report">' + (report ? 'Hide the report' : 'How fast we answer') + '</button></div>'
      + (D && D.desk && !D.desk.ready ? '<p class="wad-note">Looking after chats, notes, labels and files need one step: run migration 0079 once, then press Refresh.</p>' : '');
    var list = '<div class="wad-inbox">' + (rows.length ? rows.map(function (r) {
      return '<button class="wad-inbox-row' + (thread && thread.number === r.number ? ' wad-inbox-on' : '') + '" data-act="thread" data-number="' + esc(r.number) + '">'
        + '<span><b>' + esc(r.name || r.shown) + '</b>' + (r.unread ? ' <i class="wad-unread">' + num(r.unread) + '</i>' : '') + (r.waiting ? ' ' + chip(['Waiting for us', 'wait']) : '') + (r.stopped ? ' ' + chip(['Stopped', 'bad']) : '') + (r.flow ? ' ' + chip(['In a chat flow', 'sent']) : '') + (r.line ? ' ' + chip([r.line, 'muted']) : '') + '</span>'
        + '<small>' + esc(r.last || '') + '</small><small>' + esc([when(r.last_in_at), r.assigned_to].filter(Boolean).join(' · ')) + ' ' + labelChips(r.labels) + '</small></button>';
    }).join('') : '<p class="wad-sub">No chat matches.</p>') + '</div>';
    var right = '<p class="wad-sub">Choose a person to read what they wrote.</p>';
    if (thread) {
      var p = thread.person;
      var who = p ? '<div class="wad-person"><b>' + esc(p.name) + '</b>'
        + '<span>' + esc([p.pass, p.event].filter(Boolean).join(' · ')) + '</span>'
        + '<span>' + esc([payWords(p.payment), p.came ? 'Came to the event' : ''].filter(Boolean).join(' · ')) + '</span>'
        + (p.email ? '<span>' + esc(p.email) + '</span>' : '') + '</div>'
        : '<p class="wad-sub">This number is not on any registration.</p>';
      var quick = (D && D.quick) || [];
      var chips = '<div class="wad-quick">' + quick.map(function (x, i) {
        return '<span class="wad-quick-item"><button class="wad-quick-btn" data-act="quick-use" data-i="' + i + '" title="' + esc(x.text) + '">' + esc(x.title) + '</button>'
          + (quickEdit ? '<button class="wad-quick-del" data-act="quick-del" data-i="' + i + '" aria-label="Delete ' + esc(x.title) + '">&times;</button>' : '') + '</span>';
      }).join('') + (quick.length ? '<button class="wad-link" data-act="quick-edit">' + (quickEdit ? 'Done' : 'Edit') + '</button>' : '') + '</div>';
      var choices = threadChoices();
      var picker = choices.length ? '<div class="wad-test"><label class="wad-field"><span>' + (thread.open ? 'Or send an approved message' : 'Send an approved message') + '</span><select data-field="pickTpl"><option value="">Choose...</option>'
        + choices.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (pickTpl === x[0] ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select></label>'
        + '<button class="wad-btn" data-act="thread-send"' + (busy || thread.stopped ? ' disabled' : '') + '>Send it</button></div>' : '';
      right = (opts && opts.phone ? '<button class="wad-btn wad-small wad-back" data-act="thread-close"><i class="fas fa-arrow-left" aria-hidden="true"></i> All chats</button>' : '')
        + '<div class="wad-thread-head"><b>' + esc(thread.name || (p && p.name) || thread.shown) + '</b> <span class="wad-sub">' + esc(thread.shown) + '</span>'
        + (thread.line ? ' ' + chip(['Wrote to: ' + thread.line, 'muted']) : '') + (thread.flow ? ' ' + chip(['In the chat flow "' + thread.flow + '"', 'sent']) : '')
        + '<button class="wad-btn wad-small" data-act="stop" data-number="' + esc(thread.number) + '" data-on="' + (thread.stopped ? '0' : '1') + '">' + (thread.stopped ? 'Allow messages again' : 'Stop messages to this person') + '</button></div>'
        + who + teamHtml()
        + '<div class="wad-thread">' + thread.messages.map(function (m) {
          return '<div class="wad-msg ' + (m.out ? 'wad-msg-out' : 'wad-msg-in') + '">' + (m.image ? '<img src="' + esc(m.image) + '" alt="" loading="lazy">' : '') + fileHtml(m) + (m.file && /^\[[a-z]+\]$/.test(m.text) ? '' : '<p>' + esc(m.text).replace(/\n/g, '<br>') + '</p>')
            + (m.buttons ? '<div class="wad-msg-btns">' + m.buttons.map(function (b) { return '<span>' + esc(b) + '</span>'; }).join('') + '</div>' : '')
            + '<small>' + esc(when(m.at)) + (m.out ? ' &middot; ' + esc((STATUS[m.status] || [m.status])[0]) + (m.by ? ' &middot; ' + esc(m.by) : '') : '') + (m.line ? ' &middot; ' + esc(m.line) : '') + '</small>' + (m.error ? '<small class="wad-bad">' + esc(m.error) + '</small>' : '') + '</div>';
        }).join('') + '</div>'
        + (thread.stopped ? '<p class="wad-note">This person said STOP, so nothing can be sent to them until they write START.</p>'
          : thread.open
            ? chips + '<div class="wad-reply"><textarea rows="2" data-field="replyText" placeholder="Type your reply">' + esc(typed.number === thread.number ? typed.reply : '') + '</textarea><button class="wad-btn wad-primary" data-act="reply"' + (busy ? ' disabled' : '') + '>Send</button></div>'
              + '<p class="wad-sub"><button class="wad-link" data-act="quick-save">Save what I typed as a quick reply</button></p>'
            : '<p class="wad-note">More than 24 hours have passed since they last wrote, so WhatsApp only allows an approved message. They can also write again.</p>')
        + (thread.stopped ? '' : picker)
        + (thread.stopped || !thread.open || !w.WaMore ? '' : w.WaMore.threadTools(thread));
    }
    return reportHtml() + '<div class="wad-card">' + tools + '<div class="wad-split' + (thread ? ' wad-split-open' : '') + '"><div>' + list + '</div><div>' + right + '</div></div></div>';
  }

  // ---------- Sent ----------

  // Who looks after them, under the main name (the organiser, 24 Nov 2026: "put the name,
  // email, designation, mobile of pr below main guys"): the person this message went to
  // (their PR, someone at the company), or their PR when it went to the person themselves.
  function repsHtml(r) {
    return (r.reps || []).map(function (p) {
      var bits = [[p.name, p.title].filter(function (x) { return x; }).join(', '), p.email, p.mobile].filter(function (x) { return x; });
      if (!bits.length) return '';
      var label = p.here ? 'Sent to' : r.pass === 'Exhibitor' ? 'Team' : 'PR';
      return '<small class="wad-rep"><b>' + label + ':</b> ' + esc(bits.join(' · ')) + '</small>';
    }).join('');
  }

  function sentHtml() {
    var chips = [['', 'All'], ['waiting', 'Waiting'], ['gone', 'Sent'], ['reached', 'Delivered'], ['read', 'Read'], ['tapped', 'Tapped'], ['failed', 'Not delivered'], ['skipped', 'Left out']].map(function (x) {
      return '<button class="wad-filter' + (logStatus === x[0] ? ' wad-filter-on' : '') + '" data-act="log-status" data-status="' + x[0] + '">' + x[1] + '</button>';
    }).join('');
    var top = '<div class="wad-filters">' + chips + '<input type="search" data-field="logQ" value="' + esc(logQ) + '" placeholder="Name or number" aria-label="Find by name or number">'
      + '<button class="wad-btn wad-small" data-act="log-find">Find</button>' + (logBatch ? '<button class="wad-btn wad-small" data-act="log-all">Show every send</button>' : '') + '</div>';
    if (!log) return '<div class="wad-card">' + top + '<p class="wad-sub">Loading...</p></div>';
    if (!log.length) return '<div class="wad-card">' + top + '<p class="wad-sub">Nothing here.</p></div>';
    return '<div class="wad-card">' + top + '<div class="wad-table"><table><thead><tr><th>Who</th><th>What</th><th>State</th><th>When</th></tr></thead><tbody>' + log.map(function (r) {
      var last = r.read_at || r.delivered_at || r.sent_at || r.created_at;
      var job = [r.title, r.company].filter(function (x) { return x; }).join(', ');
      return '<tr><td><div class="wad-who">' + faceHtml(r) + '<div><b>' + esc(r.name || 'No name') + '</b>' + (r.pass ? ' ' + passChip(r.pass) : '') + (r.tags || []).map(function (t) { return ' ' + passChip(t); }).join('')
        + (job ? '<small class="wad-job">' + esc(job) + '</small>' : '') + '<small>' + esc(r.number) + '</small>' + repsHtml(r) + '</div></div></td>'
        + '<td>' + esc(kindWords(r.kind)) + (r.test ? ' <span class="wad-sub">(test)</span>' : '') + (r.own ? ' <span class="wad-sub">(own WhatsApp)</span>' : '') + '</td>'
        + '<td>' + statusChip(r.status) + (r.clicked_at ? ' ' + chip(['Tapped', 'good']) : '')
        // Looked after this WhatsApp: only said where this WhatsApp could have brought them;
        // downloads are in the note below (photoRemark), so they are not said twice.
        + (r.looked_after && ['failed', 'skipped', 'cancelled'].indexOf(r.status) < 0 ? ' ' + chip(['Looked at their photos', 'good']) : '')
        + (r.error ? '<small class="wad-bad">' + esc(r.error) + '</small>' : '') + photoRemark(r) + '</td>'
        + '<td><small>' + esc(when(last)) + '</small></td></tr>';
    }).join('') + '</tbody></table></div><p class="wad-sub">The newest 200 are shown.</p></div>';
  }

  // ---------- Automatic ----------

  function startAnswers() { answers = JSON.parse(JSON.stringify(Object.assign({ welcome: {}, away: {}, rules: [] }, desk().replies))); }
  function answersHtml() {
    if (!answers) startAnswers();
    var a = answers, hours = function (field, v, from, to) { var o = ''; for (var h = from; h <= to; h++) o += '<option value="' + h + '"' + (Number(v) === h ? ' selected' : '') + '>' + hour(h) + '</option>'; return '<select data-ans="' + field + '">' + o + '</select>'; };
    var tick = function (field, on, words) { return '<label class="wad-check"><input type="checkbox" data-ans="' + field + '"' + (on ? ' checked' : '') + '> <span>' + words + '</span></label>'; };
    var words = function (field, v, hint) { return '<label class="wad-field"><span>What it says</span><textarea rows="2" maxlength="1000" data-ans="' + field + '" placeholder="' + esc(hint) + '">' + esc(v || '') + '</textarea></label>'; };
    return '<div class="wad-card"><div class="wad-card-head"><h2>Answers to people who write to us</h2>'
      + '<p>One message gets one answer at most: a keyword first, then away, then welcome. They stay quiet when Bharti has answered, when someone on the team replied in the last 12 hours, and for anyone who said STOP. These need no approval from Meta, and an answer to someone who just wrote is free.</p></div>'
      + '<div class="wad-answer">' + tick('welcome.on', a.welcome.on, '<b>Welcome</b>: the first time someone writes to us') + words('welcome.text', a.welcome.text, 'Thank you for writing to Bharat AI Innovation. Someone will reply soon.') + '</div>'
      + '<div class="wad-answer">' + tick('away.on', a.away.on, '<b>Away</b>: when someone writes outside our hours (once in 12 hours)') + '<div class="wad-team-row"><span>We answer from</span>' + hours('away.from', a.away.from, 0, 23) + '<span>to</span>' + hours('away.to', a.away.to, 1, 24) + tick('away.sunday', a.away.sunday, 'Sundays too') + '</div>'
      + words('away.text', a.away.text, 'We are away now and will reply when we are back at 10 am.') + '</div>'
      + '<div class="wad-answer"><b>Keywords</b><p class="wad-sub">When a short message has one of these words, this answer goes. Put a comma between words.</p>'
      + (a.rules || []).map(function (r, i) { return '<div class="wad-rule"><label class="wad-field"><span>Words</span><input data-ans="rules.' + i + '.words" value="' + esc(Array.isArray(r.words) ? r.words.join(', ') : r.words) + '" placeholder="brochure, catalogue"></label>' + words('rules.' + i + '.text', r.text, 'Here is our brochure: ...') + '<button class="wad-link" data-act="ans-del" data-i="' + i + '">Remove</button></div>'; }).join('')
      + '<button class="wad-btn wad-small" data-act="ans-add">Add a keyword</button></div>'
      + '<div class="wad-actions"><button class="wad-btn wad-primary" data-act="ans-save"' + (busy ? ' disabled' : '') + '>Save the answers</button></div></div>'
      + (desk().ready ? '<div class="wad-card"><div class="wad-card-head"><h2>People WhatsApp held back</h2><p>WhatsApp sometimes holds back a marketing message because that person had too many lately. When this is on, they are tried again a day later, twice at most, inside the sending hours.</p></div>'
        + '<div class="wad-actions">' + chip(desk().auto_retry ? ['On', 'good'] : ['Off', 'muted']) + '<button class="wad-btn' + (desk().auto_retry ? '' : ' wad-primary') + '" data-act="retry-toggle"' + (busy ? ' disabled' : '') + '>' + (desk().auto_retry ? 'Switch off' : 'Switch on') + '</button></div></div>' : '');
  }
  function autoHtml() {
    var rules = (D && D.auto) || [];
    var head = '<div class="wad-card"><div class="wad-card-head"><h2>Messages that send themselves</h2>'
      + '<p>Each one goes by itself, once per person, when something happens on the site. They are off until you switch them on, and only what happens after you switch one on gets a message: nobody from the past is surprised. Anyone who said STOP is left out. Meta has to approve each message first.</p></div></div>';
    if (!rules.length) return answersHtml() + head;
    return answersHtml() + head + rules.map(function (r) {
      var t = ((D && D.templates) || []).filter(function (x) { return x.name === r.template; })[0] || {};
      var approved = r.status === 'APPROVED';
      var state = r.on ? chip(['On', 'good']) : chip(['Off', 'muted']);
      var act = !approved
        ? (r.status === 'draft' ? '<button class="wad-btn wad-primary" data-act="tpl-submit" data-name="' + esc(r.template) + '"' + (busy ? ' disabled' : '') + '>Send the message to WhatsApp for approval</button>'
          : '<p class="wad-note">' + (r.status === 'PENDING' || r.status === 'IN_APPEAL' ? 'Meta is checking it. ' : 'Meta has not approved it; see Messages for the reason. ') + 'It can be switched on once Meta approves it.</p>')
        : '<button class="wad-btn' + (r.on ? '' : ' wad-primary') + '" data-act="auto-toggle" data-key="' + esc(r.key) + '" data-on="' + (r.on ? '0' : '1') + '"' + (busy ? ' disabled' : '') + '>' + (r.on ? 'Switch off' : 'Switch on') + '</button>';
      var stats = r.sent || r.failed ? '<p class="wad-sub"><b>' + num(r.sent) + '</b> sent' + (r.failed ? ' &middot; <b>' + num(r.failed) + '</b> not delivered' : '') + (r.last_at ? ' &middot; last ' + esc(when(r.last_at)) : '') + '</p>' : '';
      return '<div class="wad-card wad-tpl"><div><b>' + esc(r.title) + '</b> ' + state + ' ' + tplChip(r.status)
        + '<p class="wad-sub">When: ' + esc(r.when) + '</p>'
        + (r.on && r.since ? '<p class="wad-sub">On since ' + esc(when(r.since)) + '.</p>' : '') + stats
        + '<div class="wad-actions">' + act + '</div></div>'
        + '<div>' + bubble({ text: t.preview || '', header: t.header, image: t.image_url, footer: t.footer, buttons: t.buttons, button: t.button }) + '</div></div>';
    }).join('');
  }

  // ---------- Messages ----------

  function messagesHtml() {
    var list = (D && D.templates) || [];
    var cards = list.map(function (t) {
      var act = '';
      if (t.status === 'draft') act = '<button class="wad-btn wad-small wad-primary" data-act="tpl-submit" data-name="' + esc(t.name) + '"' + (busy ? ' disabled' : '') + '>Send to WhatsApp for approval</button>'
        + (t.builtin ? '' : '<button class="wad-btn wad-small" data-act="tpl-edit" data-name="' + esc(t.name) + '">Change</button><button class="wad-btn wad-small" data-act="tpl-delete" data-name="' + esc(t.name) + '">Delete</button>');
      else if (t.status === 'PENDING' || t.status === 'IN_APPEAL') act = '<button class="wad-btn wad-small" data-act="tpl-refresh">Ask WhatsApp again</button>';
      else if (!t.builtin) act = (t.status === 'REJECTED' ? '<button class="wad-btn wad-small" data-act="tpl-copy" data-name="' + esc(t.name) + '">Copy and change</button>' : '')
        + '<button class="wad-btn wad-small" data-act="tpl-delete" data-name="' + esc(t.name) + '">Delete</button>';
      return '<div class="wad-tpl"><div><b>' + esc(t.title) + '</b> ' + tplChip(t.status) + (t.builtin ? ' <span class="wad-sub">built in</span>' : '')
        + (t.what ? '<p class="wad-sub">' + esc(t.what) + '</p>' : '')
        + ((t.needs || []).length ? '<p class="wad-sub">Goes only to a saved list with: ' + esc(t.needs.map(function (k) { return COL_WORDS[k] || k; }).join(', ')) + '.</p>' : '')
        + '<p class="wad-sub">' + esc(categoryWords(t.meta_category || t.category)) + '</p>'
        + (t.rejected_reason ? '<p class="wad-bad">WhatsApp&rsquo;s reason: ' + esc(t.rejected_reason) + '</p>' : '')
        + '<div class="wad-actions">' + act + '</div></div>'
        + (t.lang === 'hi' ? '<p class="wad-sub">हिन्दी</p>' : '')
        + '<div>' + bubble({ text: t.preview, header: t.header, image: t.image_url, footer: t.footer, buttons: t.buttons, button: t.button }) + '</div></div>';
    }).join('');
    return '<div class="wad-card"><div class="wad-card-head"><h2>Messages WhatsApp must approve</h2>'
      + '<p>WhatsApp only lets a business start a conversation with words it has approved. Send each one for approval once; it usually takes a few minutes, sometimes a few hours. After that it can be sent as often as you like.</p></div>'
      + '<div class="wad-actions"><button class="wad-btn wad-primary" data-act="tpl-new">Write a new message</button><button class="wad-btn" data-act="tpl-refresh">Ask WhatsApp for the latest</button></div>'
      + (form ? formHtml() : '') + cards + '</div>';
  }

  // The message builder. form.header: { type, url, filename, text }; form.buttons: [{ type, text, url, phone }].
  var TOPS = [['none', 'Nothing'], ['image', 'Picture'], ['video', 'Video'], ['document', 'PDF'], ['text', 'Words']];
  var TOP_FILE = { image: ['image/jpeg,image/png', 'A JPG or PNG picture, 5 MB at most'], video: ['video/mp4', 'An MP4 video, 16 MB at most. Short and vertical works best for reels.'], document: ['application/pdf', 'A PDF, 15 MB at most: a deck, a brochure, an agenda'] };
  function formHtml() {
    var f = form, h = f.header || { type: 'none' }, hi = f.lang === 'hi';
    var top = '<div class="wad-field"><span>On top of the message</span><div class="wad-seg" role="radiogroup" aria-label="On top of the message">' + TOPS.map(function (x) {
      return '<button type="button" role="radio" aria-checked="' + (h.type === x[0]) + '" class="wad-seg-btn' + (h.type === x[0] ? ' wad-seg-on' : '') + '" data-act="form-top" data-top="' + x[0] + '">' + x[1] + '</button>';
    }).join('') + '</div></div>';
    if (TOP_FILE[h.type]) {
      top += h.url
        ? '<p class="wad-sub wad-added"><i class="fas ' + (h.type === 'image' ? 'fa-image' : h.type === 'video' ? 'fa-play' : 'fa-file-alt') + '" aria-hidden="true"></i> ' + esc(h.filename || 'Added') + ' <button type="button" class="wad-link" data-act="form-nofile">Remove</button></p>'
          + (h.type === 'document' ? '<label class="wad-field"><span>The file name people see</span><input type="text" maxlength="60" data-form-field="header.filename" value="' + esc(h.filename || '') + '" placeholder="Bharat AI Innovation sponsorship deck.pdf"></label>' : '')
        : '<label class="wad-field"><span>' + esc(TOP_FILE[h.type][1]) + '</span><input type="file" accept="' + TOP_FILE[h.type][0] + '" data-form-field="headerFile"' + (f.uploading ? ' disabled' : '') + '></label>'
          + (f.uploading ? '<p class="wad-sub">Adding the file...</p>' : '');
    } else if (h.type === 'text') {
      top += '<label class="wad-field"><span>Words on top, in bold (60 letters at most)</span><input type="text" maxlength="60" data-form-field="header.text" value="' + esc(h.text || '') + '" placeholder="Delhi 2027 is coming"></label>';
    }
    var btns = f.buttons || [];
    var nUrl = btns.filter(function (b) { return b.type === 'url'; }).length, nPhone = btns.filter(function (b) { return b.type === 'phone'; }).length;
    // A button that opens one of our live forms stands alone (WhatsApp's rule).
    var liveForms = more().forms || [], hasForm = btns.some(function (b) { return b.type === 'form'; });
    var rows = btns.map(function (b, i) {
      return '<div class="wad-btn-row"><select data-form-field="btn.' + i + '.type" aria-label="Kind of button ' + (i + 1) + '">'
        + [['reply', 'Quick reply'], ['url', 'Link'], ['phone', 'Call']].concat(b.type === 'form' ? [['form', 'Opens a form']] : []).map(function (o) { return '<option value="' + o[0] + '"' + (b.type === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>'
        + '<input type="text" maxlength="25" data-form-field="btn.' + i + '.text" value="' + esc(b.text || '') + '" placeholder="' + (b.type === 'reply' ? (hi ? 'हाँ, मैं आऊँगा' : 'Yes, I am coming') : b.type === 'phone' ? 'Call us' : b.type === 'form' ? 'Fill the form' : 'See Delhi 2027') + '" aria-label="Button ' + (i + 1) + ' words">'
        + (b.type === 'url' ? '<input type="url" data-form-field="btn.' + i + '.url" value="' + esc(b.url || '') + '" placeholder="https://bharataiinnovation.com/delhi" aria-label="Button ' + (i + 1) + ' link">'
          : b.type === 'phone' ? '<input type="tel" data-form-field="btn.' + i + '.phone" value="' + esc(b.phone || '') + '" placeholder="+91 91373 69984" aria-label="Button ' + (i + 1) + ' number">'
          : b.type === 'form' ? '<select data-form-field="btn.' + i + '.form_id" aria-label="The form it opens"><option value="">Choose the form...</option>' + liveForms.map(function (x) { return '<option value="' + x.id + '"' + (Number(b.form_id) === x.id ? ' selected' : '') + '>' + esc(x.title) + '</option>'; }).join('') + '</select>'
          : '<span class="wad-sub">Their tap comes back to Replies as their answer.</span>')
        + '<button type="button" class="wad-quick-del" data-act="form-btn-del" data-i="' + i + '" aria-label="Remove button ' + (i + 1) + '">&times;</button></div>';
    }).join('');
    return '<form class="wad-form" data-form="tpl"><h3>' + (f.replace ? 'Change this message' : 'A new message') + '</h3>'
      + '<div class="wad-review"><div>'
      + '<label class="wad-field"><span>A short name for it (only you see this)</span><input type="text" data-form-field="title" maxlength="60" value="' + esc(f.title) + '" placeholder="Delhi 2027 dates"></label>'
      + '<div class="wad-two"><label class="wad-field"><span>Language</span><select data-form-field="lang"><option value="en"' + (hi ? '' : ' selected') + '>English</option><option value="hi"' + (hi ? ' selected' : '') + '>हिन्दी (Hindi)</option></select></label>'
      + '<label class="wad-field"><span>What kind of message is it?</span><select data-form-field="category">'
      + '<option value="MARKETING"' + (f.category === 'MARKETING' ? ' selected' : '') + '>News, an invitation or an offer</option>'
      + '<option value="UTILITY"' + (f.category === 'UTILITY' ? ' selected' : '') + '>About their own registration, pass or booking</option></select></label></div>'
      + top
      + '<label class="wad-check"><input type="checkbox" data-form-field="greet"' + (f.greet ? ' checked' : '') + '> Start with &ldquo;' + (hi ? 'नमस्ते' : 'Hello') + '&rdquo; and their name</label>'
      + '<label class="wad-field"><span>The message (' + (900 - f.body.length) + ' letters left)</span><textarea rows="6" maxlength="900" data-form-field="body" placeholder="' + (hi ? 'मुंबई में भारत AI इनोवेशन 2026 का हिस्सा बनने के लिए धन्यवाद।' : 'Thank you for being part of Bharat AI Innovation 2026 in Mumbai. The next edition is in Delhi.') + '">' + esc(f.body) + '</textarea></label>'
      + '<div class="wad-insert"><span class="wad-sub">Put in, for each person:</span>' + [['[Name]', 'Their name'], ['[Pass]', 'Their pass'], ['[Event]', 'The event']].map(function (x) {
        return '<button type="button" class="wad-filter" data-act="form-insert" data-token="' + x[0] + '"><i class="fas fa-plus" aria-hidden="true"></i> ' + x[1] + '</button>';
      }).join('') + '</div>'
      + '<details class="wad-more"' + (/\[(company|booth|reference|amount|date|time)\]/i.test(f.body) ? ' open' : '') + '><summary>From a saved list (a booth, a payment, a session time)</summary><div class="wad-insert">' + FROM_LIST.map(function (x) {
        return '<button type="button" class="wad-filter" data-act="form-insert" data-token="' + x[0] + '"><i class="fas fa-plus" aria-hidden="true"></i> ' + x[1] + '</button>';
      }).join('') + '</div><p class="wad-sub">Filled from the column with that name in the list. Someone whose cell is empty does not get the message. A link can carry one too: https://...?ref=[Reference]</p></details>'
      + '<div class="wad-field"><span>Buttons (optional): quick replies, up to two links and one call; ten in all</span>' + rows
      + '<div class="wad-actions">' + [['reply', 'Quick reply', btns.length < 10 && !hasForm], ['url', 'Link', btns.length < 10 && nUrl < 2 && !hasForm], ['phone', 'Call', btns.length < 10 && nPhone < 1 && !hasForm]].concat(liveForms.length ? [['form', 'Opens a form', !btns.length]] : []).map(function (x) {
        return '<button type="button" class="wad-btn wad-small" data-act="form-btn-add" data-type="' + x[0] + '"' + (x[2] ? '' : ' disabled') + '><i class="fas fa-plus" aria-hidden="true"></i> ' + x[1] + '</button>';
      }).join('') + '</div></div>'
      + '<p class="wad-sub">WhatsApp decides the kind in the end. Calling an invitation a service message gets it refused. Every message ends with &ldquo;' + esc(FOOTER_FOR[f.lang] || FOOTER_FOR.en) + '&rdquo;.</p>'
      + '<div class="wad-actions"><button type="submit" class="wad-btn wad-primary"' + (busy || f.uploading ? ' disabled' : '') + '>Save</button><button type="button" class="wad-btn" data-act="form-cancel">Cancel</button></div>'
      + '</div><div><p class="wad-sub">How it will read:</p><div data-form-preview>' + formPreview() + '</div></div></div></form>';
  }
  function formPreview() {
    var f = form || {}, hi = f.lang === 'hi';
    var words = (f.body || (hi ? 'आपका संदेश यहाँ दिखेगा।' : 'Your message shows here.')).replace(FIELD_RE, function (_m, k) { return FIELD_SAMPLE[k.toLowerCase()]; });
    return bubble({ header: f.header, text: (f.greet ? (hi ? 'नमस्ते Asha,\n\n' : 'Hello Asha,\n\n') : '') + words, footer: FOOTER_FOR[f.lang] || FOOTER_FOR.en, buttons: sortButtons(f.buttons || []) });
  }

  // ---------- Setup ----------

  // Our name instead of our number at the top of people's chats (27 Dec 2026). Meta puts an
  // approved name in use when the number is registered again: this card says where we stand and does it.
  function nameHtml(d, ck) {
    var n = d.our_name;
    if (!d.connected || !ck || !n) return '';
    var form = '<div class="wad-test"><label class="wad-field"><span>6-digit PIN</span><input type="password" inputmode="numeric" autocomplete="off" maxlength="6" data-field="namePin" placeholder="6 digits"></label>'
      + '<button class="wad-btn' + (n.state === 'apply' ? ' wad-primary' : '') + '" data-act="name-apply"' + (busy ? ' disabled' : '') + '>' + (n.state === 'apply' ? 'Send our name to WhatsApp' : 'Send the name again') + '</button></div>'
      + '<label class="wad-check"><input type="checkbox" data-field="newPin"> <span>I do not know the PIN. Make this one the new PIN (write it down).</span></label>'
      + '<p class="wad-note">The PIN goes to Meta and is kept nowhere here. Sending goes on as usual. Meta allows 10 tries in 3 days.</p>';
    var biz = String(ck.business || '').toLowerCase();
    return '<div class="wad-card" id="wad-name"><div class="wad-card-head"><h2>Our name in people&rsquo;s chats</h2><p>' + esc(n.words) + '</p></div>'
      + '<div class="wad-stats"><div><b>' + esc(n.name || '-') + '</b><span>Name</span></div>'
      + '<div><b>' + esc({ apply: 'Approved, not sent yet', applied: 'Sent to WhatsApp', waiting: 'Meta is looking', refused: 'Refused', limit: 'Daily limit too low', unknown: 'Not asked yet' }[n.state] || '-') + '</b><span>' + (n.state === 'applied' && n.at ? 'on ' + esc(when(n.at)) : 'Where it stands') + '</span></div>'
      + (biz ? '<div><b>' + (biz === 'verified' ? 'Yes' : 'No') + '</b><span>Business verified by Meta</span></div>' : '') + '</div>'
      + (biz && biz !== 'verified' ? '<p class="wad-warn">Meta has not verified our business (' + esc(biz.replace(/_/g, ' ')) + '). If the name still does not show after it is sent, verify the business in Meta Business settings, Security Centre.</p>' : '')
      + (n.state === 'apply' ? form : n.state === 'applied' ? '<details><summary>It still shows the number?</summary>' + form + '</details>' : '') + '</div>';
  }

  function setupHtml() {
    var d = D || {}, c = d.config || {}, from = d.config_from || {}, s = d.settings || {}, ck = checkResult || d.checked;
    function box(field, label, hint, type) {
      var has = c[field];
      return '<label class="wad-field"><span>' + label + ' ' + (has ? '<i class="wad-ok">saved' + (from[{ token: 'token', phone_id: 'phoneId', waba_id: 'wabaId', app_secret: 'appSecret', app_id: 'appId' }[field]] === 'secret' ? ' as a server secret' : '') + '</i>' : '<i class="wad-bad">missing</i>') + '</span>'
        + '<input type="' + (type || 'text') + '" autocomplete="off" data-cfg="' + field + '" placeholder="' + (has ? 'Leave empty to keep the one saved' : hint) + '"></label>';
    }
    var steps = [
      'Open <a href="https://business.facebook.com" target="_blank" rel="noopener">business.facebook.com</a> and sign in with your Facebook account. Use the business you already have there, or create one named for the event.',
      'Open <a href="https://developers.facebook.com/apps" target="_blank" rel="noopener">developers.facebook.com/apps</a>, press <b>Create app</b>, choose the <b>WhatsApp</b> use case and your business.',
      'In the app, open <b>WhatsApp &rarr; API Setup</b>. Add the phone number we will send from: a number that is <b>not</b> on WhatsApp on any phone right now (Meta sends it a code by SMS or a call). Give it the display name <b>Bharat AI Innovation</b>. On the same page, copy the <b>Phone number ID</b> and the <b>WhatsApp Business Account ID</b>.',
      'Open <b>App settings &rarr; Basic</b>. Copy the <b>App ID</b> and the <b>App secret</b> (press Show).',
      'For a key that does not run out: in <a href="https://business.facebook.com/settings/system-users" target="_blank" rel="noopener">Business settings &rarr; Users &rarr; System users</a>, add one (Admin), give it the app and the WhatsApp account with full control, press <b>Generate token</b>, choose the app, expiry <b>Never</b>, tick <b>whatsapp_business_messaging</b> and <b>whatsapp_business_management</b>, and copy the long key.',
      'Paste the five values below, press <b>Save</b>, then <b>Check the connection</b>. If it says <b>Not registered</b>, choose a 6-digit PIN in <b>Register our number</b> (it appears below) and keep the PIN safe: WhatsApp asks for it if the number ever moves.',
      'Back in the app, open <b>WhatsApp &rarr; Configuration</b>. Paste the Callback URL and the Verify token from below, press <b>Verify and save</b>, then switch on <b>messages</b> (and <b>message_template_status_update</b>). This is what brings delivered, read and replies back to us.',
      'In <b>WhatsApp Manager &rarr; Payment settings</b>, add a card. Then open <b>Messages</b> here and send each message for approval.',
      'Later: verify the business in Meta&rsquo;s <b>Security Centre</b>. It raises the limit from 250 people a day to 2000.'
    ];
    var check = ck ? '<div class="wad-stats">'
      + '<div><b>' + esc(ck.number || '-') + '</b><span>Our number</span></div><div><b>' + esc(ck.name || '-') + '</b><span>Our name at Meta</span></div>'
      + '<div><b>' + esc(ck.number_status ? (notRegistered(ck) ? 'Not registered' : 'Ready') : '-') + '</b><span>Can send</span></div>'
      + '<div><b>' + esc({ GREEN: 'Good', YELLOW: 'At risk', RED: 'Poor', UNKNOWN: 'Not rated yet' }[ck.quality] || ck.quality || '-') + '</b><span>Number health</span></div>'
      + '<div><b>' + (ck.daily_limit ? num(ck.daily_limit) : '-') + '</b><span>People a day</span></div>'
      + '<div><b>' + esc(ck.webhook === 'subscribed' ? 'On' : ck.webhook ? 'Look below' : '-') + '</b><span>Delivery reports</span></div></div>'
      + (ck.webhook && ck.webhook !== 'subscribed' ? '<p class="wad-warn">Delivery reports: ' + esc(ck.webhook) + '</p>' : '')
      + (ck.templates_error ? '<p class="wad-warn">Messages could not be read from WhatsApp: ' + esc(ck.templates_error) + '</p>' : '') : '';
    return '<div class="wad-card"><div class="wad-card-head"><h2>Connect our WhatsApp number</h2><p>About 30 minutes, once. It needs your own Facebook sign-in and a code sent to the phone number, so only you can do it. Meta moves its menus now and then: the names below are the ones to look for.</p></div>'
      + '<ol class="wad-steps">' + steps.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol></div>'
      + '<div class="wad-card"><div class="wad-card-head"><h2>The five values from Meta</h2><p>They are kept on the server and never shown again, here or anywhere.</p></div>'
      + '<div class="wad-two">' + box('phone_id', 'Phone number ID', 'Digits, from API Setup') + box('waba_id', 'WhatsApp Business Account ID', 'Digits, from API Setup') + '</div>'
      + '<div class="wad-two">' + box('app_id', 'App ID', 'Digits, from App settings') + box('app_secret', 'App secret', '32 letters and numbers', 'password') + '</div>'
      + box('token', 'Access key (token)', 'The long key from the system user', 'password')
      + '<div class="wad-actions"><button class="wad-btn wad-primary" data-act="cfg-save"' + (busy ? ' disabled' : '') + '>Save</button><button class="wad-btn" data-act="cfg-check"' + (busy || !d.connected ? ' disabled' : '') + '>Check the connection</button></div>' + check + '</div>'
      + (d.connected && notRegistered(ck) ? '<div class="wad-card"><div class="wad-card-head"><h2>Register our number</h2><p>Meta says our number is not registered for sending yet (' + esc(ck.number_status) + '), so every message is refused. This is done once. Choose a 6-digit PIN: it becomes the number&rsquo;s two-step PIN, so write it down. If the number already has one, type that. It goes to Meta and is kept nowhere here. Meta allows 10 tries in 3 days.</p></div>'
        + '<div class="wad-test"><label class="wad-field"><span>6-digit PIN</span><input type="password" inputmode="numeric" autocomplete="off" maxlength="6" data-field="regPin" placeholder="6 digits"></label>'
        + '<button class="wad-btn wad-primary" data-act="register"' + (busy ? ' disabled' : '') + '>Register</button></div></div>' : nameHtml(d, ck))
      + '<div class="wad-card"><div class="wad-card-head"><h2>For step 7: the webhook</h2></div>'
      + copyRow('Callback URL', d.webhook_url) + copyRow('Verify token', d.verify_token)
      + (c.app_secret ? '' : '<p class="wad-warn">Until the App secret is saved above, nothing Meta tells us is believed: messages still go, but they stay at &ldquo;Sent&rdquo; and replies do not arrive.</p>') + '</div>'
      + (w.WaMore ? w.WaMore.setupHtml() : '') + mcpHtml(d.mcp || {}) + ampHtml(d.aimailpilot || {})
      + '<div class="wad-card"><div class="wad-card-head"><h2>How fast, and when</h2></div>'
      + '<div class="wad-two"><label class="wad-field"><span>Messages a minute (1 to 60)</span><input type="number" min="1" max="60" data-set="per_minute" value="' + esc(s.per_minute) + '"></label>'
      + '<label class="wad-field"><span>People in 24 hours (WhatsApp&rsquo;s limit for us)</span><input type="number" min="1" data-set="daily_limit" value="' + esc(s.daily_limit) + '"></label></div>'
      + '<div class="wad-two"><label class="wad-field"><span>Bulk sends start at (hour, India)</span><input type="number" min="0" max="23" data-set="hours_from" value="' + esc(s.hours_from) + '"></label>'
      + '<label class="wad-field"><span>and stop at</span><input type="number" min="1" max="24" data-set="hours_to" value="' + esc(s.hours_to) + '"></label></div>'
      + '<label class="wad-check"><input type="checkbox" data-set="sending"' + (s.sending === 'off' ? '' : ' checked') + '> Sending is on (untick to hold everything)</label>'
      + '<div class="wad-actions"><button class="wad-btn" data-act="set-save"' + (busy ? ' disabled' : '') + '>Save</button></div></div>'
      + '<div class="wad-card"><div class="wad-card-head"><h2>Someone asked us to stop</h2><p>Anyone who replies STOP is taken off by itself. If someone asks on a call, type their number here.</p></div>'
      + '<div class="wad-test"><label class="wad-field"><span>Mobile number</span><input type="tel" data-field="stopNumber" placeholder="98765 43210"></label>'
      + '<button class="wad-btn" data-act="stop-typed" data-on="1">Stop messages</button><button class="wad-btn" data-act="stop-typed" data-on="0">Allow again</button></div></div>';
  }
  // Claude's own way in (an MCP server on this desk), switched on with a key made here.
  function mcpHtml(m) {
    var head = '<div class="wad-card"><div class="wad-card-head"><h2>Let Claude use WhatsApp</h2><p>Claude (in Claude Code on your computer) can then check sends and replies, count who a message reaches, send a test, answer a chat and start a send, with the same rules as this screen: approved messages only, STOP respected, the sending hours and pace, and a send to many only with the count you agreed. Everything it does is in the log as &ldquo;Claude (MCP)&rdquo;.</p></div>';
    if (mcpNew) {
      return head + '<p class="wad-warn">Copy this now: the key is shown only once. Paste it in a terminal in the project folder and press Enter. Then start a new Claude chat.</p>'
        + copyRow('Command', mcpNew.command)
        + '<div class="wad-actions"><button class="wad-btn" data-act="mcp-hide">I have copied it</button></div></div>';
    }
    if (m.on) {
      return head + '<p class="wad-status"><span class="wad-dot wad-dot-on"></span> Switched on' + (m.created_at ? ': key made ' + esc(when(m.created_at)) + (m.created_by ? ' by ' + esc(m.created_by) : '') : '') + (m.last_used_at ? '. Last used ' + esc(when(m.last_used_at)) : '. Not used yet') + '.</p>'
        + '<div class="wad-actions"><button class="wad-btn" data-act="mcp-make"' + (busy ? ' disabled' : '') + '>Make a new key (the old one stops)</button><button class="wad-btn" data-act="mcp-off"' + (busy ? ' disabled' : '') + '>Switch off</button></div></div>';
    }
    return head + '<div class="wad-actions"><button class="wad-btn wad-primary" data-act="mcp-make"' + (busy ? ' disabled' : '') + '>Make a key for Claude</button></div></div>';
  }
  // AImailPilot sends through this number (routes/whatsapp.ts, /api/external/whatsapp/*).
  function ampHtml(a) {
    var head = '<div class="wad-card"><div class="wad-card-head"><h2>Let AImailPilot send through this number</h2><p>The team can then send WhatsApp from AImailPilot: one person, or a campaign to a list. It all goes through here, so STOP, the day&rsquo;s number, the sending hours and the reports stay in one place, and each send shows in Sent as &ldquo;AImailPilot: &hellip;&rdquo;. Only messages approved here can be used. A promotional message goes only to people who said yes to WhatsApp.</p></div>';
    if (!a.linked) return head + '<p class="wad-warn">The link with AImailPilot is not set up on this server (the shared key AImailPilot uses for the attendee list is missing).</p></div>';
    return head + (a.on ? '<p class="wad-status"><span class="wad-dot wad-dot-on"></span> Switched on.</p><div class="wad-actions"><button class="wad-btn" data-act="amp-off"' + (busy ? ' disabled' : '') + '>Switch off</button></div></div>'
      : '<div class="wad-actions"><button class="wad-btn wad-primary" data-act="amp-on"' + (busy ? ' disabled' : '') + '>Switch on</button></div></div>');
  }
  function copyRow(label, value) {
    return '<div class="wad-copy"><span>' + esc(label) + '</span><code>' + esc(value || 'Not available on this server') + '</code>' + (value ? '<button class="wad-btn wad-small" data-act="copy" data-copy="' + esc(value) + '">Copy</button>' : '') + '</div>';
  }

  // ---------- drawing ----------

  function bodyHtml() {
    if (D && D.ready === false) return '';
    if (w.WaMore && w.WaMore.owns(tab)) return w.WaMore.html(tab);
    if (tab === 'replies') return repliesHtml();
    if (tab === 'sent') return sentHtml();
    if (tab === 'lists') return listsHtml();
    if (tab === 'messages') return messagesHtml();
    if (tab === 'auto') return autoHtml();
    if (tab === 'setup') return setupHtml();
    return sendHtml();
  }
  var drawing = false;
  function draw() {
    // Replacing the page can blur a box, and a blur can fire an event that draws again.
    if (!host || drawing) return;
    drawing = true;
    try { drawNow(); } finally { drawing = false; }
  }
  function drawNow() {
    var keep = w.document.activeElement && host.contains(w.document.activeElement) ? w.document.activeElement.getAttribute('data-field') || w.document.activeElement.getAttribute('data-form-field') : '';
    var keepMore = w.document.activeElement && host.contains(w.document.activeElement) ? w.document.activeElement.getAttribute('data-more') || '' : '';
    host.innerHTML = '<div class="wad' + (opts && opts.phone ? ' wad-app' : '') + '">' + (opts && opts.phone && D && D.ready !== false ? '' : headHtml()) + (D && D.ready === false ? '' : tabsHtml()) + '<div class="wad-body">' + bodyHtml() + '</div></div>';
    if (w.WaMore && w.WaMore.drawn) { try { w.WaMore.drawn(tab, host); } catch (e) { /* the lines between steps are only a picture */ } }
    if (!keep && keepMore) { var em = host.querySelector('[data-more="' + keepMore + '"]'); if (em && em.focus) { try { em.focus(); } catch (e) { /* gone from the page */ } } }
    if (keep) { var el = host.querySelector('[data-field="' + keep + '"], [data-form-field="' + keep + '"]'); if (el && el.focus) { try { el.focus(); if (el.setSelectionRange && el.type !== 'number') el.setSelectionRange(el.value.length, el.value.length); } catch (e) { /* a field that cannot take a cursor */ } } }
  }
  function fail(err) { toast((err && err.message) || 'That did not work. Try again.', 'error'); }
  async function work(fn) {
    if (busy) return;
    busy = true; draw();
    try { await fn(); } catch (err) { fail(err); }
    busy = false; draw();
  }
  function take(d) { if (d && d.config) D = d; }

  async function load() {
    try { D = await opts.api.get('/api/admin/whatsapp'); } catch (err) { D = D || { ready: true, templates: [], batches: [], totals: {}, settings: {}, config: {} }; fail(err); }
    if (first && D && D.ready !== false && !D.connected && !(D.batches || []).length) tab = 'setup';
    first = false;
    draw();
    loadTab();
  }
  // Asks after the last test every few seconds for 90 seconds: Meta tells us late if it
  // did not arrive (a payment problem, a locked account). A failure also reloads the desk,
  // so the red note at the top and the paused sends show at once.
  function pollTest() {
    if (testTimer) { w.clearTimeout(testTimer); testTimer = null; }
    var mine = testLive && testLive.id;
    if (!mine) return;
    var step = async function () {
      testTimer = null;
      if (!testLive || testLive.id !== mine) return;
      var r = null;
      try { r = await opts.api.get('/api/admin/whatsapp/message/' + mine); } catch (e) { r = null; }
      if (!testLive || testLive.id !== mine) return;
      var visible = host && tab === 'send' && !form;
      if (r && r.message) {
        var m = r.message, was = testLive.status + '|' + testLive.error;
        testLive = Object.assign({}, testLive, { status: m.status, error: m.error, code: m.code, delivered_at: m.delivered_at, read_at: m.read_at });
        if (m.status === 'failed') { load(); return; }
        // It arrived and the account is fine again: the red note goes and the send unlocks.
        if (D && D.trouble && r.trouble === null && (m.status === 'delivered' || m.status === 'read')) { D.trouble = null; load(); }
        else if (was !== testLive.status + '|' + testLive.error && visible) draw();
        if (m.status === 'read') return;
      }
      if (Date.now() - testLive.started > 90000) {
        if (testLive.status === 'sent' || testLive.status === 'sending' || testLive.status === 'queued') { testLive.late = true; if (visible) draw(); }
        return;
      }
      testTimer = w.setTimeout(step, Date.now() - testLive.started < 20000 ? 2500 : 5000);
    };
    testTimer = w.setTimeout(step, 2000);
  }

  async function loadTab() {
    try {
      if (tab === 'replies') { inbox = (await opts.api.get('/api/admin/whatsapp/inbox')).rows; draw(); }
      if (tab === 'sent') { await loadLog(); }
      if (tab === 'lists') { await loadLists(); }
      if (w.WaMore && w.WaMore.owns(tab)) { await w.WaMore.load(tab); draw(); }
    } catch (err) { fail(err); }
  }
  async function loadLog() {
    log = null; draw();
    var q = '?status=' + encodeURIComponent(logStatus) + (logBatch ? '&batch=' + logBatch : '') + (logQ ? '&q=' + encodeURIComponent(logQ) : '');
    log = (await opts.api.get('/api/admin/whatsapp/messages' + q)).rows;
    draw();
  }
  async function count() {
    var more = needsMore();
    aud = null; audError = more;
    if (more) { draw(); return; }
    var spec = specOf();
    audKey = JSON.stringify(spec);
    try { aud = await opts.api.post('/api/admin/whatsapp/audience', spec); } catch (err) { audError = (err && err.message) || 'That did not work.'; }
    draw();
  }

  // The page pushes the queue along while a send is running and the section is on screen.
  function pump() {
    if (timer) return;
    timer = w.setInterval(async function () {
      if (!host || host.offsetParent === null || busy) return;
      var running = ((D && D.batches) || []).some(function (b) { return b.status === 'running'; });
      if (!running || !D.connected) return;
      try { var d = await opts.api.post('/api/admin/whatsapp/tick', {}); take(d); if (tab === 'send' && !form) draw(); } catch (e) { /* the minute clock still sends */ }
    }, 20000);
  }

  function readPicture(file) {
    return new Promise(function (resolve, reject) {
      if (!file) { resolve(''); return; }
      if (!/^image\/(jpeg|png)$/.test(file.type)) { reject(new Error('The picture must be a JPG or a PNG.')); return; }
      var r = new w.FileReader();
      r.onerror = function () { reject(new Error('That picture could not be read.')); };
      r.onload = function () {
        var img = new w.Image();
        img.onerror = function () { reject(new Error('That picture could not be opened.')); };
        img.onload = function () {
          var max = 1600, k = Math.min(1, max / Math.max(img.width, img.height));
          var c = w.document.createElement('canvas');
          c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
          var x = c.getContext('2d');
          x.fillStyle = '#ffffff'; x.fillRect(0, 0, c.width, c.height);
          x.drawImage(img, 0, 0, c.width, c.height);
          resolve(c.toDataURL('image/jpeg', 0.9));
        };
        img.src = r.result;
      };
      r.readAsDataURL(file);
    });
  }

  function val(sel) { var el = host.querySelector(sel); return el ? el.value : ''; }

  async function onClick(e) {
    var t = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!t || !host.contains(t)) return;
    var act = t.getAttribute('data-act');
    if (act === 'own-open') { markOwn(t.getAttribute('data-id'), false); return; } // the link itself opens WhatsApp
    e.preventDefault();
    if (act.indexOf('more-') === 0) { if (w.WaMore) await w.WaMore.click(act, t); return; }
    if (act === 'thread-close') { thread = null; draw(); return; }
    if (act === 'tab') { tab = t.getAttribute('data-tab'); thread = null; form = null; listForm = null; listRead = null; listOpen = null; listQ = ''; draw(); loadTab(); return; }
    if (act === 'reload') { load(); return; }
    if (act.indexOf('list-') === 0 && await listClick(act, t)) return;
    if (act === 'count') { await work(count); return; }
    if (act === 'own') { ownShow = !ownShow; draw(); if (ownShow && !own) { try { own = await opts.api.get('/api/admin/whatsapp/own'); } catch (err) { ownShow = false; fail(err); } draw(); } return; }
    if (act === 'own-undo') { await markOwn(t.getAttribute('data-id'), true); return; }
    if (act === 'copy') { try { await w.navigator.clipboard.writeText(t.getAttribute('data-copy')); toast('Copied.'); } catch (err) { toast('Select it and copy by hand.', 'error'); } return; }
    if (act === 'test') {
      testTo = val('[data-field="testTo"]').trim();
      try { w.localStorage.setItem('wa_test_to', testTo); } catch (err) { /* private window */ }
      await work(async function () {
        testLive = null;
        try {
          var r = await opts.api.post('/api/admin/whatsapp/test', Object.assign(specOf(), { to: testTo }, lineOf()));
          testLive = { id: r.id, number: r.to, status: 'sent', error: '', code: null, started: Date.now() };
          toast('WhatsApp took the test. The line under the button says when it reaches ' + r.to + '.');
          pollTest();
        } catch (err) {
          // Refused at once: the reason stays under the button, not only in a passing toast.
          testLive = { id: 0, number: testTo, status: 'failed', error: (err && err.message) || 'WhatsApp refused it.', code: null, started: Date.now() };
          load();
          throw err;
        }
      });
      return;
    }
    if (act === 'send-later') {
      if (!aud || JSON.stringify(specOf()) !== audKey) { toast('Something changed. Press "Show me who gets it" again.', 'error'); return; }
      sendAt = val('[data-field="sendAt"]');
      if (!sendAt) { toast('Choose the day and time.', 'error'); return; }
      if (!w.confirm('Set this to go to ' + people(aud.count) + ' on ' + sendAt.replace('T', ' at ') + ' (India time)?')) return;
      await work(async function () {
        try {
          var later = await opts.api.post('/api/admin/whatsapp/send', Object.assign(specOf(), { expect: aud.count, send_at: sendAt, title: how.title.trim() }, lineOf()));
          toast('Set for ' + people(later.count) + '. You can cancel it under Sends.');
          aud = null; sendAt = ''; how = { title: '' };
          D = await opts.api.get('/api/admin/whatsapp');
        } catch (err) { if (err && err.data && err.data.changed) { await count(); } throw err; }
      });
      return;
    }
    if (act === 'send') {
      if (!aud || JSON.stringify(specOf()) !== audKey) { toast('Something changed. Press "Show me who gets it" again.', 'error'); return; }
      if (!w.confirm('Send this on WhatsApp to ' + people(aud.count) + '?\n\nIt cannot be taken back once it is on their phone.')) return;
      await work(async function () {
        try {
          var r = await opts.api.post('/api/admin/whatsapp/send', Object.assign(specOf(), { expect: aud.count, title: how.title.trim() }, lineOf()));
          toast(r.batch ? 'Started: ' + people(r.count) + '. It carries on by itself.' : 'Sent to ' + (r.to || 'them') + '.');
          aud = null; how = { title: '' };
          take(await opts.api.post('/api/admin/whatsapp/tick', {}));
        } catch (err) { if (err && err.data && err.data.changed) { await count(); } throw err; }
      });
      return;
    }
    if (act === 'batch') {
      var what = t.getAttribute('data-what');
      if (what === 'cancel' && !w.confirm('Cancel everyone still waiting in this send? The ones already sent stay sent.')) return;
      if (what === 'now' && !w.confirm('Start this send now?')) return;
      if (what === 'retry' && !w.confirm('Send it again to the ' + t.getAttribute('data-n') + ' people WhatsApp held back? WhatsApp suggests waiting a day or two first; if it is too soon, it may hold them back again (that costs nothing).')) return;
      await work(async function () {
        var rr = await opts.api.post('/api/admin/whatsapp/batches/' + t.getAttribute('data-id') + '/' + what, {});
        take(rr);
        if (what === 'retry') toast('Trying again for ' + num(rr.retried) + ' people. They go 20 a minute.');
      });
      return;
    }
    if (act === 'batch-filter') { batchFilter = t.getAttribute('data-filter'); draw(); return; }
    if (act === 'batch-open') {
      var bid = t.getAttribute('data-id');
      if (detail[bid]) { delete detail[bid]; draw(); return; }
      detail[bid] = { pending: true }; draw();
      try { detail[bid] = await opts.api.get('/api/admin/whatsapp/batches/' + bid); } catch (err) { delete detail[bid]; fail(err); }
      draw(); return;
    }
    if (act === 'batch-again') {
      var ob = ((D && D.batches) || []).filter(function (x) { return String(x.id) === t.getAttribute('data-id'); })[0];
      if (!ob) return;
      var au = String(ob.audience || '');
      draft.kind = 'custom'; draft.template = ob.template; draft.event = ob.event_id || 1;
      if (au.indexOf('saved:') === 0) { draft.audience = 'saved'; draft.list_id = au.slice(6); }
      else if (au.indexOf('pass:') === 0) { draft.audience = 'pass'; draft.pass = au.slice(5); }
      else draft.audience = au || 'everyone';
      how = { title: String(ob.title || '').slice(0, 92) + ' (again)' };
      aud = null; audError = ''; draw();
      if (host.scrollIntoView) host.scrollIntoView({ block: 'start' });
      toast('The message and the people are chosen. Press "Show me who gets it".');
      return;
    }
    if (act === 'batch-list') { logBatch = Number(t.getAttribute('data-id')); logStatus = ''; logQ = ''; tab = 'sent'; draw(); loadTab(); return; }
    if (act === 'stat') { logBatch = 0; logStatus = t.getAttribute('data-status') || ''; logQ = ''; tab = 'sent'; draw(); loadTab(); return; }
    if (act === 'report') {
      await work(async function () {
        var res = await w.fetch('/api/admin/whatsapp/batches/' + encodeURIComponent(t.getAttribute('data-id')) + '/report', { headers: opts.authHeaders ? opts.authHeaders() : {} });
        if (!res.ok) { var j = await res.json().catch(function () { return {}; }); throw new Error(j.error || 'The report could not be made.'); }
        var blob = await res.blob();
        var name = ((res.headers.get('Content-Disposition') || '').match(/filename="([^"]+)"/) || [])[1] || 'whatsapp-report.csv';
        var a = w.document.createElement('a');
        a.href = w.URL.createObjectURL(blob); a.download = name;
        w.document.body.appendChild(a); a.click(); a.remove();
        w.setTimeout(function () { w.URL.revokeObjectURL(a.href); }, 4000);
        toast('Downloaded. It opens in Excel or Google Sheets.');
      });
      return;
    }
    if (act === 'desk-report') {
      if (report) { report = null; draw(); return; }
      await work(async function () { report = await opts.api.get('/api/admin/whatsapp/desk-report'); });
      return;
    }
    if (act === 'chat-done') { await changeChat({ closed: t.getAttribute('data-on') === '1' }, t.getAttribute('data-on') === '1' ? 'Done. It comes back if they write again.' : 'Open again.'); return; }
    if (act === 'label-add') {
      var lb = val('[data-field="labelText"]').trim();
      if (!lb) { toast('Type the label.', 'error'); return; }
      typed.label = '';
      await changeChat({ labels: (thread.labels || []).concat([lb]) });
      return;
    }
    if (act === 'label-del') { await changeChat({ labels: (thread.labels || []).filter(function (_l, i) { return i !== Number(t.getAttribute('data-i')); }) }); return; }
    if (act === 'note-add' || act === 'note-del') {
      var nt = val('[data-field="noteText"]').trim(), del = act === 'note-del' ? Number(t.getAttribute('data-id')) : 0;
      if (!del && !nt) { toast('Type the note.', 'error'); return; }
      if (del && !w.confirm('Delete this note?')) return;
      await work(async function () { var r = await opts.api.post('/api/admin/whatsapp/chat/' + thread.number + '/notes', del ? { remove: del } : { text: nt }); thread.notes = r.notes; if (!del) typed.note = ''; });
      return;
    }
    if (act === 'file') {
      var fid = t.getAttribute('data-id'), fm = thread.messages.filter(function (m) { return m.file && String(m.file.id) === fid; })[0];
      await work(async function () {
        if (!fileUrls[fid]) fileUrls[fid] = await getFile(fid);
        if (/^audio\//.test(fm.file.mime)) return;
        var a = w.document.createElement('a');
        a.href = fileUrls[fid]; a.rel = 'noopener';
        if (/^(image\/(jpeg|png|webp)|video\/mp4|application\/pdf)$/.test(fm.file.mime)) a.target = '_blank'; else a.download = fm.file.name || 'whatsapp-file';
        w.document.body.appendChild(a); a.click(); a.remove();
      });
      return;
    }
    if (act === 'ans-add') { answers.rules = (answers.rules || []).concat([{ words: '', text: '' }]); draw(); return; }
    if (act === 'ans-del') { answers.rules.splice(Number(t.getAttribute('data-i')), 1); draw(); return; }
    if (act === 'ans-save') {
      if ((answers.welcome.on && !String(answers.welcome.text || '').trim()) || (answers.away.on && !String(answers.away.text || '').trim())) { toast('Write what the answer says first.', 'error'); return; }
      if (Number(answers.away.to) <= Number(answers.away.from)) { toast('The closing hour must be after the opening hour.', 'error'); return; }
      await work(async function () { var r = await opts.api.post('/api/admin/whatsapp/desk-replies', { replies: answers }); D.desk = r.desk; answers = null; toast('Saved.'); });
      return;
    }
    if (act === 'retry-toggle') {
      await work(async function () { var r = await opts.api.post('/api/admin/whatsapp/desk-replies', { auto_retry: !desk().auto_retry }); D.desk = r.desk; toast(r.desk.auto_retry ? 'Switched on.' : 'Switched off.'); });
      return;
    }
    if (act === 'inbox-filter') { inboxFilter = t.getAttribute('data-filter'); draw(); return; }
    if (act === 'auto-toggle') {
      var turnOn = t.getAttribute('data-on') === '1';
      await work(async function () { take(await opts.api.post('/api/admin/whatsapp/auto', { key: t.getAttribute('data-key'), on: turnOn })); toast(turnOn ? 'Switched on. From now on it goes by itself.' : 'Switched off.'); });
      return;
    }
    if (act === 'mcp-make' || act === 'mcp-off') {
      if (act === 'mcp-make' && D && D.mcp && D.mcp.on && !w.confirm('Make a new key? The one Claude uses now stops working.')) return;
      if (act === 'mcp-off' && !w.confirm('Switch off Claude\'s access to WhatsApp?')) return;
      await work(async function () {
        var r = await opts.api.post('/api/admin/whatsapp/mcp-key', act === 'mcp-off' ? { off: true } : {});
        D.mcp = r.mcp;
        mcpNew = act === 'mcp-make' ? { command: r.command } : null;
        toast(act === 'mcp-off' ? 'Switched off.' : 'Key made. Copy the command now.');
      });
      return;
    }
    if (act === 'mcp-hide') { mcpNew = null; draw(); return; }
    if (act === 'amp-on' || act === 'amp-off') {
      var ampOn = act === 'amp-on';
      if (!w.confirm(ampOn ? 'Let the team send WhatsApp from AImailPilot through this number?' : 'Stop AImailPilot sending through this number? Its sends already waiting still go; pause them in Sent if needed.')) return;
      await work(async function () { take(await opts.api.post('/api/admin/whatsapp/aimailpilot', { on: ampOn })); toast(ampOn ? 'AImailPilot can send now.' : 'Switched off.'); });
      return;
    }
    if (act === 'quick-use') {
      var qr = ((D && D.quick) || [])[Number(t.getAttribute('data-i'))];
      var box = host.querySelector('[data-field="replyText"]');
      if (qr && box) { box.value = box.value.trim() ? box.value.replace(/\s*$/, '\n') + qr.text : qr.text; keepTyped('reply', box.value); box.focus(); }
      return;
    }
    if (act === 'quick-edit') { quickEdit = !quickEdit; draw(); return; }
    if (act === 'quick-save' || act === 'quick-del') {
      var listQ = ((D && D.quick) || []).slice();
      if (act === 'quick-save') {
        var said = val('[data-field="replyText"]').trim();
        if (!said) { toast('Type the reply first, then save it.', 'error'); return; }
        listQ.push({ title: said.replace(/\s+/g, ' ').slice(0, 40), text: said });
      } else listQ.splice(Number(t.getAttribute('data-i')), 1);
      var keepText = val('[data-field="replyText"]');
      await work(async function () { var r = await opts.api.post('/api/admin/whatsapp/quick-replies', { list: listQ }); D.quick = r.quick; toast(act === 'quick-save' ? 'Saved. It is one tap away now.' : 'Deleted.'); });
      var again = host.querySelector('[data-field="replyText"]'); if (again) again.value = keepText;
      return;
    }
    if (act === 'thread-send') {
      if (!thread || !pickTpl) { toast('Choose the message to send.', 'error'); return; }
      var pp = thread.person || {};
      var body = pickTpl.indexOf('custom:') === 0 ? { kind: 'custom', template: pickTpl.slice(7), audience: 'one', number: '+' + thread.number, name: thread.name || pp.name || '' }
        : pickTpl.indexOf('pass:') === 0 ? { kind: 'pass', event: Number(pickTpl.split(':')[2]), attendee_id: Number(pickTpl.split(':')[1]), only_new: false }
        : { kind: pickTpl, event: pp.event_id || 1, attendee_id: pp.attendee_id, only_new: false };
      await work(async function () {
        var r = await opts.api.post('/api/admin/whatsapp/send', body);
        toast('Sent to ' + (r.to || 'them') + '.');
        pickTpl = '';
        thread = await opts.api.get('/api/admin/whatsapp/thread/' + encodeURIComponent(thread.number));
      });
      return;
    }
    if (act === 'log-status') { logStatus = t.getAttribute('data-status'); try { await loadLog(); } catch (err) { fail(err); } return; }
    if (act === 'log-find') { logQ = val('[data-field="logQ"]').trim(); try { await loadLog(); } catch (err) { fail(err); } return; }
    if (act === 'log-all') { logBatch = 0; try { await loadLog(); } catch (err) { fail(err); } return; }
    if (act === 'thread') { try { thread = await opts.api.get('/api/admin/whatsapp/thread/' + encodeURIComponent(t.getAttribute('data-number'))); loadFiles(); inbox.forEach(function (r) { if (r.number === thread.number) { D.unread = Math.max(0, (D.unread || 0) - r.unread); r.unread = 0; } }); } catch (err) { fail(err); } draw(); var box = host.querySelector('.wad-thread'); if (box) box.scrollTop = box.scrollHeight; return; }
    if (act === 'reply') {
      var text = val('[data-field="replyText"]').trim();
      if (!text) { toast('Type your reply.', 'error'); return; }
      await work(async function () { await opts.api.post('/api/admin/whatsapp/reply', { number: thread.number, text: text }); typed.reply = ''; thread = await opts.api.get('/api/admin/whatsapp/thread/' + encodeURIComponent(thread.number)); toast('Sent.'); });
      return;
    }
    if (act === 'stop' || act === 'stop-typed') {
      var number = act === 'stop' ? t.getAttribute('data-number') : val('[data-field="stopNumber"]').trim();
      var on = t.getAttribute('data-on') === '1';
      if (!number) { toast('Type the mobile number.', 'error'); return; }
      await work(async function () {
        await opts.api.post('/api/admin/whatsapp/stop', { number: number, on: on });
        toast(on ? 'Done. No more WhatsApp messages go to that number.' : 'Done. That number can get messages again.');
        if (thread) thread.stopped = on;
      });
      return;
    }
    if (act === 'tpl-new') { form = { title: '', lang: 'en', body: '', greet: true, header: { type: 'none' }, buttons: [], category: 'MARKETING', replace: '', uploading: false }; draw(); return; }
    if (act === 'tpl-edit' || act === 'tpl-copy') {
      var src = ((D && D.templates) || []).filter(function (x) { return x.name === t.getAttribute('data-name'); })[0];
      if (!src) return;
      var hd = src.header || (src.image_url ? { type: 'image', url: src.image_url } : { type: 'none' });
      form = { title: src.title, lang: src.lang || 'en', body: src.body != null ? src.body : src.text.replace(/^(Hello|नमस्ते) \{\{1\}\},\n\n/, ''), greet: src.greet !== false,
        header: { type: hd.type || 'none', url: hd.url || '', filename: hd.filename || (hd.type === 'image' ? 'Picture' : ''), text: hd.text || '' },
        buttons: (src.buttons || (src.button ? [{ type: 'url', text: src.button, url: src.button_url }] : [])).map(function (b) { return { type: b.type, text: b.text || '', url: b.url || '', phone: b.phone || '' }; }),
        category: src.category, replace: act === 'tpl-edit' ? src.name : '', uploading: false };
      draw(); return;
    }
    if (act === 'form-cancel') { form = null; draw(); return; }
    if (act === 'form-top') { form.header = { type: t.getAttribute('data-top'), url: '', filename: '', text: form.header && form.header.type === 'text' ? form.header.text : '' }; draw(); return; }
    if (act === 'form-nofile') { form.header.url = ''; form.header.filename = ''; draw(); return; }
    if (act === 'form-insert') {
      var ta = host.querySelector('[data-form-field="body"]'), tok = t.getAttribute('data-token');
      if (!ta) return;
      var at = typeof ta.selectionStart === 'number' ? ta.selectionStart : ta.value.length, endAt = typeof ta.selectionEnd === 'number' ? ta.selectionEnd : at;
      var before = ta.value.slice(0, at), pad = before && !/\s$/.test(before) ? ' ' : '';
      ta.value = before + pad + tok + ' ' + ta.value.slice(endAt);
      form.body = ta.value;
      ta.focus(); var caret = (before + pad + tok + ' ').length; try { ta.setSelectionRange(caret, caret); } catch (err) { /* old browser */ }
      var pv = host.querySelector('[data-form-preview]'); if (pv) pv.innerHTML = formPreview();
      return;
    }
    if (act === 'form-btn-add') { form.buttons = (form.buttons || []).concat([{ type: t.getAttribute('data-type'), text: '', url: '', phone: '' }]); draw(); return; }
    if (act === 'form-btn-del') { form.buttons.splice(Number(t.getAttribute('data-i')), 1); draw(); return; }
    if (act === 'tpl-submit') {
      await work(async function () { var r = await opts.api.post('/api/admin/whatsapp/templates/' + encodeURIComponent(t.getAttribute('data-name')) + '/submit', {}); D.templates = r.templates; toast(r.status === 'APPROVED' ? 'Approved. It can be sent now.' : 'Sent to WhatsApp. It usually answers within minutes; press "Ask WhatsApp for the latest" to see.'); });
      return;
    }
    if (act === 'tpl-refresh') { await work(async function () { var r = await opts.api.get('/api/admin/whatsapp/templates?refresh=1'); D.templates = r.templates; if (r.error) toast(r.error, 'error'); else toast('Up to date.'); }); return; }
    if (act === 'tpl-delete') {
      if (!w.confirm('Delete this message? Sends already made with it are kept.')) return;
      await work(async function () {
        var res = await w.fetch('/api/admin/whatsapp/templates/' + encodeURIComponent(t.getAttribute('data-name')), { method: 'DELETE', headers: opts.authHeaders ? opts.authHeaders() : {} });
        var j = await res.json().catch(function () { return {}; });
        if (!res.ok) throw new Error(j.error || 'That did not work.');
        D.templates = j.templates;
      });
      return;
    }
    if (act === 'cfg-save') {
      var body = {};
      host.querySelectorAll('[data-cfg]').forEach(function (el) { if (el.value.trim()) body[el.getAttribute('data-cfg')] = el.value.trim(); });
      await work(async function () { take(await opts.api.post('/api/admin/whatsapp/config', body)); toast('Saved. Now press "Check the connection".'); });
      return;
    }
    if (act === 'cfg-check') { await work(async function () { var r = await opts.api.post('/api/admin/whatsapp/check', {}); checkResult = r.check; take(r); toast('Connected: ' + (r.check.number || 'the number answered') + '.'); }); return; }
    if (act === 'register') {
      var pin = val('[data-field="regPin"]').replace(/\s+/g, '');
      if (!/^\d{6}$/.test(pin)) { toast('The PIN is 6 digits.', 'error'); return; }
      await work(async function () {
        var r = await opts.api.post('/api/admin/whatsapp/register', { pin: pin });
        if (checkResult) checkResult.number_status = r.number_status;
        take(r);
        toast(r.already ? 'Our number was already registered. You can send.' : 'Registered. Our number can send now: try the test again.');
      });
      return;
    }
    if (act === 'name-apply') {
      var npin = val('[data-field="namePin"]').replace(/\s+/g, ''), tick = host.querySelector('[data-field="newPin"]');
      if (!/^\d{6}$/.test(npin)) { toast('The PIN is 6 digits.', 'error'); return; }
      await work(async function () {
        var r = await opts.api.post('/api/admin/whatsapp/register', { pin: npin, again: true, new_pin: !!(tick && tick.checked) });
        checkResult = null; take(r);
        toast(r.again ? 'Done. Send yourself a message to see if the name shows.' : 'Our number is registered.');
      });
      return;
    }
    if (act === 'set-save') {
      var set = { sending: host.querySelector('[data-set="sending"]').checked ? 'on' : 'off' };
      ['per_minute', 'daily_limit', 'hours_from', 'hours_to'].forEach(function (k) { set[k] = val('[data-set="' + k + '"]'); });
      await work(async function () { take(await opts.api.post('/api/admin/whatsapp/settings', set)); toast('Saved.'); });
      return;
    }
  }
  function keepTyped(what, v) {
    if (!thread) return;
    if (typed.number !== thread.number) typed = { number: thread.number, reply: '', note: '', label: '' };
    typed[what] = v;
  }
  async function changeChat(change, words) {
    var n = thread && thread.number;
    if (!n) return;
    await work(async function () {
      var r = await opts.api.post('/api/admin/whatsapp/chat/' + n, change);
      var now = { assigned_to: r.assigned_to, closed: r.closed, labels: r.labels, ad: r.ad };
      if (thread && thread.number === n) Object.assign(thread, now);
      (inbox || []).forEach(function (x) { if (x.number === n) Object.assign(x, now); });
      if (words) toast(words);
    });
  }
  async function markOwn(id, undo) {
    try { await opts.api.post('/api/admin/whatsapp/own/mark', { attendee_id: Number(id), undo: !!undo }); (own.rows || []).forEach(function (r) { if (String(r.attendee_id) === String(id)) r.sent = !undo; }); } catch (err) { fail(err); }
    w.setTimeout(draw, undo ? 0 : 600);
  }

  function onChange(e) {
    var el = e.target;
    if (el.getAttribute && el.getAttribute('data-more')) { if (w.WaMore) w.WaMore.change(el, e); return; }
    var f = el.getAttribute && el.getAttribute('data-field');
    if (f === 'sendLine') { sendLine = el.value; return; }
    if (f && Object.prototype.hasOwnProperty.call(draft, f)) {
      draft[f] = el.type === 'checkbox' ? el.checked : el.value;
      if (f === 'kind') { draft.audience = 'everyone'; ownShow = false; }
      aud = null; audError = '';
      if (el.type === 'radio' || el.type === 'checkbox' || el.tagName === 'SELECT') draw();
      return;
    }
    if (f === 'testTo') { testTo = el.value; return; }
    if (f === 'sendTitle') { how.title = el.value; return; }
    if (f === 'listQ') { listQ = el.value; return; }
    var lf = el.getAttribute && el.getAttribute('data-list-field');
    if (lf && listForm) {
      if (lf === 'file') { if (e.type === 'change') readListFile(el.files && el.files[0]); return; }
      listForm[lf] = el.value;
      if (lf === 'text' && listRead) { listRead = null; draw(); return; }
      if (lf === 'add_to' && e.type === 'change') draw();
      return;
    }
    if (f === 'sendAt') { sendAt = el.value; return; }
    if (f === 'replyText') { keepTyped('reply', el.value); return; }
    if (f === 'noteText') { keepTyped('note', el.value); return; }
    if (f === 'labelText') { keepTyped('label', el.value); return; }
    if (f === 'labelFilter') { labelFilter = el.value; if (e.type === 'change') draw(); return; }
    if (f === 'assign') { if (e.type === 'change') changeChat({ assigned_to: el.value }, el.value ? 'Now with ' + el.value + '.' : 'Nobody looks after it now.'); return; }
    var an = el.getAttribute && el.getAttribute('data-ans');
    if (an && answers) {
      var path = an.split('.'), spot = answers;
      while (path.length > 1) spot = spot[path.shift()];
      spot[path[0]] = el.type === 'checkbox' ? el.checked : el.value;
      return;
    }
    // Typing redraws the list; the "change" that follows when the box loses focus must not.
    if (f === 'inboxQ') { if (e.type === 'input') { inboxQ = el.value; draw(); } return; }
    if (f === 'pickTpl') { pickTpl = el.value; return; }
    var ff = el.getAttribute && el.getAttribute('data-form-field');
    if (ff && form) {
      if (ff === 'headerFile') { if (e.type === 'change') addHeaderFile(el.files && el.files[0]); return; }
      var val1 = el.type === 'checkbox' ? el.checked : el.value;
      var bm = /^btn\.(\d+)\.(type|text|url|phone|form_id)$/.exec(ff), hm = /^header\.(text|filename)$/.exec(ff);
      if (bm) {
        var bb = form.buttons[Number(bm[1])];
        if (!bb) return;
        bb[bm[2]] = val1;
        // A new kind of button shows other boxes; typing only changes the preview.
        if (bm[2] === 'type') { if (e.type === 'change') draw(); return; }
      } else if (hm) form.header[hm[1]] = val1;
      else {
        form[ff] = val1;
        if ((ff === 'lang' || ff === 'greet') && e.type === 'change') { draw(); return; }
      }
      var p = host.querySelector('[data-form-preview]');
      if (p) p.innerHTML = formPreview();
    }
  }
  // A picture, video or PDF goes to the server as the file itself; a picture is made a
  // sensible size first. The form keeps only where it is stored.
  var MAX_BYTES = { video: 16 * 1024 * 1024, document: 15 * 1024 * 1024 };
  async function storeFile(body, type, name) {
    var res = await w.fetch('/api/admin/whatsapp/media', { method: 'POST', headers: Object.assign({}, opts.authHeaders ? opts.authHeaders() : {}, { 'Content-Type': type, 'X-File-Name': encodeURIComponent(name || '') }), body: body });
    var j = await res.json().catch(function () { return {}; });
    if (!res.ok) throw new Error(j.error || 'The file could not be added.');
    return j;
  }
  async function storePicture(file) { return storeFile(await (await w.fetch(await readPicture(file))).blob(), 'image/jpeg', file.name); }
  function readListFile(file) {
    if (!file || !listForm) return;
    if (/\.xlsx?$/i.test(file.name)) { toast('That is an Excel file. In Excel choose Save As, then CSV; or copy the cells and paste them here.', 'error'); draw(); return; }
    if (file.size > 5 * 1024 * 1024) { toast('That file is too big. Split it into lists of up to 20,000 people.', 'error'); draw(); return; }
    var r = new w.FileReader();
    r.onerror = function () { toast('That file could not be read.', 'error'); };
    r.onload = function () { if (!listForm) return; listForm.text = String(r.result || ''); listForm.file = file.name; listRead = null; if (!listForm.name) listForm.name = file.name.replace(/\.[a-z]+$/i, '').slice(0, 80); draw(); };
    r.readAsText(file);
  }
  async function addHeaderFile(file) {
    if (!file || !form) return;
    var kind = form.header.type;
    try {
      var body = file, type = file.type;
      if (kind === 'image') { var data = await readPicture(file); body = await (await w.fetch(data)).blob(); type = 'image/jpeg'; }
      else if (kind === 'video' && type !== 'video/mp4') throw new Error('The video must be an MP4.');
      else if (kind === 'document' && type !== 'application/pdf') throw new Error('Choose a PDF.');
      if (MAX_BYTES[kind] && file.size > MAX_BYTES[kind]) throw new Error(kind === 'video' ? 'The video is over 16 MB, WhatsApp’s limit. Make it shorter or smaller.' : 'The PDF is over 15 MB. Use a smaller one.');
      form.uploading = true; draw();
      var j = await storeFile(body, type, file.name);
      if (form && form.header.type === kind) { form.header.url = j.url; form.header.filename = kind === 'document' ? (j.filename || 'Document.pdf') : (j.filename || (kind === 'video' ? 'Video' : 'Picture')); }
      toast('Added.');
    } catch (err) { fail(err); }
    if (form) form.uploading = false;
    draw();
  }
  async function onSubmit(e) {
    if (!e.target.getAttribute || e.target.getAttribute('data-form') !== 'tpl') return;
    e.preventDefault();
    var h = form.header || { type: 'none' };
    if ((h.type === 'image' || h.type === 'video' || h.type === 'document') && !h.url) { toast('Add the ' + (h.type === 'image' ? 'picture' : h.type === 'video' ? 'video' : 'PDF') + ', or choose Nothing on top.', 'error'); return; }
    await work(async function () {
      var r = await opts.api.post('/api/admin/whatsapp/templates', { title: form.title, lang: form.lang, body: form.body, greet: !!form.greet, category: form.category, replace: form.replace,
        header: { type: h.type, url: h.url || '', filename: h.filename || '', text: h.text || '' },
        buttons: (form.buttons || []).map(function (b) { return { type: b.type, text: b.text, url: b.url, phone: b.phone, form_id: b.type === 'form' ? Number(b.form_id) || 0 : undefined }; }) });
      D.templates = r.templates; form = null;
      toast('Saved. Press "Send to WhatsApp for approval" on it when you are happy with it.');
    });
  }

  async function mount(el, o) {
    opts = o || {};
    // The admin's event tab (30 Nov 2026) is the event a pass or an announcement is for.
    if (Number(opts.eventId) > 0) draft.event = Number(opts.eventId);
    if (host !== el) {
      host = el;
      host.addEventListener('click', onClick);
      host.addEventListener('change', onChange);
      host.addEventListener('input', onChange);
      host.addEventListener('submit', onSubmit);
    }
    if (!D) host.innerHTML = '<div class="wad"><div class="wad-card"><p class="wad-sub">Loading...</p></div></div>';
    if (opts.phone) { tab = 'replies'; first = false; }
    loadMore();
    await load();
    if (opts.phone) { tab = 'replies'; draw(); loadTab(); }
    pump();
  }
  // The second file, fetched once, with the same version mark as this one.
  function loadMore() {
    if (w.WaMore || w.document.querySelector('script[data-wa-more]')) return;
    var me = w.document.querySelector('script[src*="/js/admin-whatsapp.js"]'), v = me ? (/[?&]v=([^&]+)/.exec(me.getAttribute('src')) || [])[1] : '';
    var el = w.document.createElement('script');
    el.src = '/js/admin-whatsapp-more.js' + (v ? '?v=' + v : '');
    el.setAttribute('data-wa-more', '1');
    el.onload = function () { if (host && D) { draw(); loadTab(); } };
    w.document.head.appendChild(el);
  }
  // Opens one chat from outside this file: the app's alert was tapped.
  async function openChat(number) {
    tab = 'replies';
    try { if (!inbox) inbox = (await opts.api.get('/api/admin/whatsapp/inbox')).rows; thread = await opts.api.get('/api/admin/whatsapp/thread/' + encodeURIComponent(number)); loadFiles(); } catch (err) { fail(err); }
    draw();
  }

  // The phone app asks for this every half minute: new messages, without closing the open
  // chat and without disturbing someone who is typing.
  function typing() { var a = w.document.activeElement; return !!(a && host && host.contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)); }
  async function refresh() {
    if (!host || !D || busy || tab !== 'replies' || typing()) return;
    try {
      var rows = (await opts.api.get('/api/admin/whatsapp/inbox')).rows, number = thread ? thread.number : '';
      var th = number ? await opts.api.get('/api/admin/whatsapp/thread/' + encodeURIComponent(number)) : null;
      if (busy || tab !== 'replies' || typing()) return;
      inbox = rows;
      if (th && thread && thread.number === number) thread = th;
      draw();
    } catch (err) { /* the next round tries again */ }
  }

  // What admin-whatsapp-more.js borrows from this file.
  var X = { esc: esc, num: num, when: when, chip: chip, toast: toast, fail: fail, work: work, draw: draw, load: load, bubble: bubble, storePicture: storePicture,
    api: function () { return opts.api; }, opts: function () { return opts; }, D: function () { return D; }, busy: function () { return busy; }, more: more,
    thread: function () { return thread; },
    reloadThread: async function () { if (thread) thread = await opts.api.get('/api/admin/whatsapp/thread/' + encodeURIComponent(thread.number)); },
    goTab: function (name) { tab = name; thread = null; form = null; draw(); loadTab(); } };
  w.WaDesk = { mount: mount, openChat: openChat, refresh: refresh, _x: X, _t: { esc: esc, when: when, hour: hour, people: people, batchNumbers: batchNumbers, batchStatusWords: batchStatusWords, bubble: bubble, categoryWords: categoryWords } };
})(window);
