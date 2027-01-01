/* Admin, WhatsApp: Campaigns and Templates (1 Jan 2027).
 *
 * Campaigns: three short steps with the phone always in view. 1 the message, 2 the people
 *            (they are counted by themselves), 3 check, test, send now or later.
 * Templates: write a message with a picture, a video, a PDF or a heading, buttons and each
 *            person's name; send it to Meta for approval from the same page.
 *
 * THE SAME FILE in the Bharat AI app and the AGBA app: change both together. What differs
 * (names, blanks, prices, a second number) comes in from admin-whatsapp.js, which draws the
 * page, owns the data and calls us: WaStudio(X) gives campaigns(), templates(), click(),
 * change(), drawn(). Our buttons carry data-act="st-...", our boxes data-st="...".
 * Nothing here sends by itself: the server checks the people, STOP and the approval again.
 */
(function (w) {
  'use strict';

  w.WaStudio = function (X) {
    var esc = X.esc, num = X.num, people = X.people;
    var B = X.brand; // { name, short, samples, blankRe, blanks, listBlanks, colWords, defaultBody, linkSample, phoneSample, rates }

    // ---------- what is being made ----------
    var page = 'home', step = 1, c = null, how = null;
    var aud = null, audKey = '', audErr = '', audBusy = false, audTimer = null, audTurn = 0;
    var ask = false, look = false, find = '';
    var f = null, back = false, show = '', fresh = '', dropAsk = '';
    var host = null, poll = null;

    function D() { return X.D() || {}; }
    function api() { return X.api(); }
    function newCampaign() {
      c = { kind: 'custom', template: '', audience: '', event: X.event() || 1, pass: '', list: '', number: '', name: '', only_new: true, list_id: '', only_yes: false };
      how = { title: '', later: false, at: '' };
      aud = null; audErr = ''; audKey = ''; ask = false; step = 1; find = '';
    }
    function templates() { return D().templates || []; }
    function byName(n) { return templates().filter(function (t) { return t.name === n; })[0] || null; }
    function chosen() {
      if (!c) return null;
      return c.kind === 'custom' ? (c.template ? byName(c.template) : null) : templates().filter(function (t) { return t.kind === c.kind; })[0] || null;
    }
    function ready(t) { return !!t && t.status === 'APPROVED' && !t.blocked; }
    function withMeta(t) { return t.status === 'PENDING' || t.status === 'IN_APPEAL'; }

    // ---------- the phone ----------

    // WhatsApp's own marks: *bold*, _italic_, ~struck~.
    function marks(text) {
      return esc(text).replace(/(^|[\s(.,!?:;])\*(\S(?:[^*\n]*\S)?)\*(?=$|[\s).,!?:;])/g, '$1<b>$2</b>')
        .replace(/(^|[\s(.,!?:;>])_(\S(?:[^_\n]*\S)?)_(?=$|[\s).,!?:;<])/g, '$1<i>$2</i>')
        .replace(/(^|[\s(.,!?:;>])~(\S(?:[^~\n]*\S)?)~(?=$|[\s).,!?:;<])/g, '$1<s>$2</s>').replace(/\n/g, '<br>');
    }
    var ICON = { url: 'fa-arrow-up-right-from-square', phone: 'fa-phone', reply: 'fa-reply', form: 'fa-list-check' };
    function bubble(m) {
      var h = (m && m.header) || {}, pic = m && (m.image || (h.type === 'image' && h.url)), top = '';
      if (pic) top = '<img src="' + esc(pic) + '" alt="">';
      else if (h.type === 'video') top = h.url ? '<video src="' + esc(h.url) + '" controls preload="metadata" playsinline></video>' : '<div class="was-media"><i class="fas fa-play" aria-hidden="true"></i></div>';
      else if (h.type === 'document') top = '<div class="was-doc"><i class="fas fa-file-pdf" aria-hidden="true"></i><span>' + esc(h.filename || 'Document.pdf') + '</span></div>';
      else if (h.type === 'text' && h.text) top = '<b class="was-heading">' + esc(h.text) + '</b>';
      var btns = m && m.buttons && m.buttons.length ? m.buttons : (m && m.button ? [{ type: 'url', text: m.button }] : []);
      if (!m || !(m.text || top)) return '';
      return '<div class="was-bubble">' + top + (m.text ? '<p>' + marks(m.text) + '</p>' : '') + (m.footer ? '<small>' + esc(m.footer) + '</small>' : '')
        + btns.map(function (b) { return '<span class="was-tap"><i class="fas ' + (ICON[b.type] || ICON.url) + '" aria-hidden="true"></i> ' + esc(b.text || '...') + '</span>'; }).join('') + '</div>';
    }
    function phone(m, words) {
      return '<div class="was-phone"><div class="was-phone-top"><span class="was-face" aria-hidden="true">' + esc(B.short.slice(0, 2).toUpperCase()) + '</span><span><b>' + esc(B.name) + '</b><small>Business account</small></span></div><div class="was-chat">'
        + (bubble(m) || '<p class="was-empty">' + esc(words || 'The message shows here.') + '</p>') + '</div></div>';
    }
    function asMessage(t) { return { text: t.preview, header: t.header, image: t.image_url, footer: t.footer, buttons: t.buttons, button: t.button }; }
    function side(title, html) {
      return '<aside class="was-side' + (look ? ' was-side-open' : '') + '"><div class="was-side-in"><div class="was-side-head"><b data-slot="sideTitle">' + esc(title) + '</b><button type="button" class="wad-btn wad-small was-only-small" data-act="st-look">Close</button></div><div data-slot="phone">' + html + '</div></div></aside>';
    }
    // New words, the same picture: a picture or video that is there already is kept, so it does not blink while typing.
    function put(slot, html) {
      var el = host && host.querySelector('[data-slot="' + slot + '"]');
      if (!el || el._was === html) return;
      var old = [].slice.call(el.querySelectorAll('img, video'));
      el.innerHTML = html; el._was = html;
      [].slice.call(el.querySelectorAll('img, video')).forEach(function (n) {
        var same = old.filter(function (o) { return o.tagName === n.tagName && o.getAttribute('src') === n.getAttribute('src'); })[0];
        if (same) n.parentNode.replaceChild(same, n);
      });
    }

    // ---------- Campaigns ----------

    function campaignsHtml() {
      if (page === 'new' && c) return wizardHtml();
      var open = c && (c.template || c.kind !== 'custom' || c.audience);
      return '<div class="wad-card was-start"><div><h2>Send a WhatsApp campaign</h2><p>Pick an approved message, choose the people, look at it on the phone, send it now or later.</p></div>'
        + '<div class="was-start-btns"><button class="wad-btn wad-primary wad-big" data-act="st-new"><i class="fas fa-paper-plane" aria-hidden="true"></i> New campaign</button>'
        + '<button class="wad-btn wad-big" data-act="st-tpl-new"><i class="fas fa-plus" aria-hidden="true"></i> New template</button></div>'
        + (open ? '<p class="was-open">You have a campaign open that is not sent yet. <button class="wad-link" data-act="st-open">Carry on with it</button></p>' : '') + '</div>'
        + (X.batches() || '<div class="wad-card"><p class="wad-sub">No campaign yet. The ones you send show here, with who got them, who read them and who replied.</p></div>');
    }

    var STEPS = ['Message', 'People', 'Check and send'];
    function reach() { return !ready(chosen()) ? 1 : aud && !audErr && aud.count > 0 && audKey === key() ? 3 : 2; }
    function wizardHtml() {
      var can = reach();
      if (step > can) step = can;
      var t = chosen();
      var bar = '<ol class="was-steps">' + STEPS.map(function (s, i) {
        var n = i + 1;
        return '<li><button type="button" class="' + (n === step ? 'was-step-on' : n < step ? 'was-step-done' : '') + '" data-act="st-step" data-n="' + n + '"' + (n <= can ? '' : ' disabled') + (n === step ? ' aria-current="step"' : '') + '><span aria-hidden="true">' + (n < step ? '<i class="fas fa-check"></i>' : n) + '</span>' + s + '</button></li>';
      }).join('') + '</ol>';
      var main = step === 1 ? messageStep() : step === 2 ? peopleStep() : sendStep();
      var m = previewOf(t);
      return '<div class="was-wiz"><div class="was-top"><button type="button" class="wad-link" data-act="st-home"><i class="fas fa-chevron-left" aria-hidden="true"></i> All campaigns</button>' + bar + '</div>'
        + '<div class="was-split"><div class="was-main">' + main + '</div>' + side(sideWords(), phone(m, 'Choose a message. It shows here as on a phone.')) + '</div></div>';
    }
    function sideWords() { var t = chosen(); return !t ? 'On the phone' : aud && aud.preview && audKey === key() ? 'As ' + (aud.preview.name || 'the first person') + ' gets it' : 'On the phone'; }
    function previewOf(t) {
      if (!t) return null;
      var m = asMessage(t);
      if (aud && aud.preview && audKey === key()) { m.text = aud.preview.text || m.text; if (aud.preview.image) m.image = aud.preview.image; }
      return m;
    }
    function foot(next, label, off) {
      return '<div class="was-foot">' + (step > 1 ? '<button type="button" class="wad-btn" data-act="st-step" data-n="' + (step - 1) + '">Back</button>' : '')
        + '<button type="button" class="wad-btn was-only-small" data-act="st-look"><i class="fas fa-mobile-screen" aria-hidden="true"></i> Preview</button>'
        + (next ? '<span data-slot="next"><button type="button" class="wad-btn wad-primary wad-big" data-act="st-step" data-n="' + next + '"' + (off ? ' disabled' : '') + '>' + label + ' <i class="fas fa-chevron-right" aria-hidden="true"></i></button></span>' : '') + '</div>';
    }

    // One message as a small card. In the campaign a click picks it; in Templates it has its own buttons.
    function topOf(t) {
      var h = t.header || {}, pic = t.image_url || (h.type === 'image' && h.url);
      if (pic) return '<span class="was-thumb"><img src="' + esc(pic) + '" alt="" loading="lazy"></span>';
      if (t.kind === 'photos') return '<span class="was-thumb was-thumb-i"><i class="fas fa-images" aria-hidden="true"></i> Their own photo</span>';
      if (h.type === 'video') return '<span class="was-thumb was-thumb-i was-thumb-v"><i class="fas fa-play" aria-hidden="true"></i> Video</span>';
      if (h.type === 'document') return '<span class="was-thumb was-thumb-i"><i class="fas fa-file-pdf" aria-hidden="true"></i> ' + esc(h.filename || 'PDF') + '</span>';
      return '';
    }
    function firstWords(t) { return String(t.preview || '').replace(/^(Hello|Dear|Hi|नमस्ते)[^\n]*\n+/i, '').replace(/[*_~]/g, '').replace(/\s+/g, ' ').trim(); }
    function messageStep() {
      var all = templates(), q = find.trim().toLowerCase();
      var hit = function (t) { return !q || (t.title + ' ' + t.preview).toLowerCase().indexOf(q) >= 0; };
      var mine = all.filter(function (t) { return t.kind === 'custom'; }), own = all.filter(function (t) { return t.kind === 'photos' || t.kind === 'pass'; });
      var ok = mine.filter(ready).filter(hit), wait = mine.filter(function (t) { return !ready(t); });
      var card = function (t) {
        var on = c.kind === t.kind && (t.kind !== 'custom' || c.template === t.name);
        return '<button type="button" class="was-card' + (on ? ' was-card-on' : '') + '" data-act="st-pick" data-name="' + esc(t.name) + '" aria-pressed="' + on + '"' + (ready(t) ? '' : ' disabled') + '>' + (topOf(t) ? topOf(t) + '<b>' + esc(t.title) + '</b><span class="was-words">' + esc(firstWords(t)) + '</span>'
          : '<span class="was-thumb was-thumb-t"><span>' + esc(((t.header || {}).text ? t.header.text + ': ' : '') + firstWords(t)) + '</span></span><b>' + esc(t.title) + '</b>') + (ready(t) ? (on ? '<span class="was-tick"><i class="fas fa-check" aria-hidden="true"></i></span>' : '') : X.tplChip(t.status)) + '</button>';
      };
      return '<section class="wad-card"><div class="was-head"><div><h2>Which message?</h2><p>These are approved by Meta and ready to send.</p></div>'
        + (mine.length > 6 ? '<input type="search" class="was-find" data-st="find" value="' + esc(find) + '" placeholder="Find a message" aria-label="Find a message">' : '') + '</div>'
        + '<div class="was-grid"><button type="button" class="was-card was-card-new" data-act="st-tpl-new" data-back="1"><span class="was-thumb was-thumb-i"><i class="fas fa-plus" aria-hidden="true"></i></span><b>Write a new message</b><span class="was-words">With a picture, video, links. Meta checks it first, mostly within minutes.</span></button>'
        + ok.map(card).join('') + '</div>' + (q && !ok.length ? '<p class="wad-sub">No approved message has &ldquo;' + esc(find.trim()) + '&rdquo; in it.</p>' : '')
        + (own.length && !q ? '<h3 class="was-sub">Made for each person by the app</h3><div class="was-grid">' + own.map(card).join('') + '</div>' : '')
        + (wait.length && !q ? '<details class="wad-more"><summary>Not ready to send (' + num(wait.length) + ')</summary><div class="was-grid">' + wait.map(card).join('') + '</div><p class="wad-sub"><button type="button" class="wad-link" data-act="st-tab-tpl">Open Templates</button> to send a draft to Meta or to see why one was refused.</p></details>' : '')
        + '</section>' + foot(2, 'Choose the people', !ready(chosen()));
    }

    // ---- the people
    function spec() {
      var a = c.audience === 'pass' ? 'pass:' + c.pass : c.audience === 'saved' ? 'saved:' + c.list_id : c.audience || 'everyone';
      return { kind: c.kind, template: c.kind === 'custom' ? c.template : '', event: Number(c.event) || 1, audience: a, list: c.list, number: c.number, name: c.name, only_new: !!c.only_new, only_yes: c.kind === 'custom' && c.audience === 'saved' && !!c.only_yes };
    }
    function key() { return JSON.stringify(spec()); }
    function single() { return c.kind === 'custom' && c.audience === 'one'; }
    function missing() {
      if (c.kind !== 'custom') return '';
      if (!c.audience) return 'Choose who gets it.';
      if (c.audience === 'saved' && !c.list_id) return 'Choose the list.';
      if (c.audience === 'pass' && !c.pass.trim()) return 'Type the name of the pass.';
      if (c.audience === 'list' && !c.list.trim()) return 'Paste the mobile numbers.';
      if (c.audience === 'one' && c.number.replace(/\D/g, '').length < 10) return 'Type the mobile number.';
      return '';
    }
    // The people are counted by themselves, a moment after the last change. An answer for
    // a choice that has changed since is thrown away.
    function recount(wait) {
      aud = null; audErr = ''; ask = false;
      var turn = ++audTurn;
      if (audTimer) { w.clearTimeout(audTimer); audTimer = null; }
      if (missing()) { audBusy = false; shown(); return; }
      audBusy = true; shown();
      audTimer = w.setTimeout(async function () {
        audTimer = null;
        var s = spec(), k = JSON.stringify(s), got = null, err = '';
        try { got = await api().post('/api/admin/whatsapp/audience', s); } catch (e) { err = (e && e.message) || 'That did not work. Try again.'; }
        if (turn !== audTurn) return;
        audBusy = false; aud = got; audErr = err; audKey = k;
        shown();
      }, wait || 0);
    }
    function shown() {
      if (!host || page !== 'new' || !c) return;
      if (step === 3) { X.draw(); return; }
      put('count', countHtml());
      put('phone', phone(previewOf(chosen()), '')); put('sideTitle', esc(sideWords()));
      if (step === 2) put('next', '<button type="button" class="wad-btn wad-primary wad-big" data-act="st-step" data-n="3"' + (reach() === 3 ? '' : ' disabled') + '>Check and send <i class="fas fa-chevron-right" aria-hidden="true"></i></button>');
    }
    function leftOut() {
      return (aud.skipped || []).length ? '<ul class="wad-skips">' + aud.skipped.map(function (s) { return '<li><b>' + num(s.n) + '</b> ' + esc(s.words) + '</li>'; }).join('') + '</ul>' : '';
    }
    function countHtml() {
      if (audBusy) return '<p class="was-count was-count-wait"><i class="fas fa-circle-notch fa-spin" aria-hidden="true"></i> Counting the people...</p>';
      if (audErr) return '<p class="wad-bad" role="alert">' + esc(audErr) + '</p>';
      if (!aud) return '<p class="wad-sub">' + esc(missing() || 'Choose who gets it.') + '</p>';
      return '<p class="was-count"><b>' + num(aud.count) + '</b> ' + (aud.count === 1 ? 'person gets it' : 'people get it') + '</p>'
        + ((aud.sample || []).length && !single() ? '<p class="wad-sub">The first few: ' + aud.sample.map(function (p) { return esc(p.name || 'No name') + ' ' + esc(p.number); }).join(', ') + '</p>' : '')
        + (leftOut() ? '<p class="wad-sub">Left out:</p>' + leftOut() : '')
        + (aud.no_yes ? '<p class="wad-warn"><b>' + num(aud.no_yes) + '</b> of them never ticked yes to our WhatsApp updates. WhatsApp judges our number by how many people block or report a message, so send news only to people who know us.</p>' : '');
    }
    function peopleStep() {
      var t = chosen(), d = D(), events = d.events || [], lists = d.lists || [];
      var box = function (k, label) { return '<label class="wad-check"><input type="checkbox" data-st="c.' + k + '"' + (c[k] ? ' checked' : '') + '> <span>' + label + '</span></label>'; };
      var eventPick = events.length > 1 ? '<label class="wad-field"><span>Which event is it about?</span><select data-st="c.event">' + events.map(function (e) {
        return '<option value="' + e.id + '"' + (Number(c.event) === Number(e.id) ? ' selected' : '') + '>' + esc(e.title) + (e.over ? ' (over)' : '') + '</option>'; }).join('') + '</select></label>' : '';
      var onlyNew = box('only_new', 'Leave out anyone who already got this message');
      var body = '';
      if (c.kind === 'photos') body = '<p>Everyone found in the event photos who has a mobile number on their registration. Each gets a photo of themselves and a button to their own album.</p>' + onlyNew
        + '<p class="wad-sub"><button type="button" class="wad-link" data-act="own">Or send one by one from my own WhatsApp</button></p>' + X.own();
      else if (c.kind === 'pass') body = eventPick + '<p>Everyone holding a confirmed pass for that event. A pass still waiting for payment is left out.</p>'
        + (events.filter(function (e) { return Number(e.id) === Number(c.event) && e.over; }).length ? '<p class="wad-warn">This event is over, so nobody needs a pass for it any more. Choose the event you mean.</p>' : '') + onlyNew;
      else {
        var needs = (t && t.needs) || [];
        var rows = [['saved', 'fa-list-ul', 'One of our lists', lists.length ? 'An Excel sheet you added under Lists' : 'No list yet. Add one from Excel under Lists'],
          ['said_yes', 'fa-circle-check', 'People who said yes to WhatsApp', d.said_yes ? num(d.said_yes) + ' ticked it on our forms' : 'They ticked it on our forms'],
          ['everyone', 'fa-users', 'Everyone registered', 'For the event you choose'], ['came', 'fa-user-check', 'Everyone who came', ''], ['not_came', 'fa-user-clock', 'Registered but did not come', ''],
          ['pass', 'fa-ticket', 'Holders of one pass', 'For example the Delegate Pass'], ['list', 'fa-paste', 'Numbers I paste', 'One on each line'], ['one', 'fa-user', 'One person', 'It goes at once']];
        if (needs.length) rows = rows.slice(0, 1);
        var more = { saved: (lists.length ? '<label class="wad-field"><span>Which list</span><select data-st="c.list_id"><option value="">Choose...</option>' + lists.map(function (l) {
              return '<option value="' + l.id + '"' + (String(c.list_id) === String(l.id) ? ' selected' : '') + '>' + esc(l.name) + ' (' + num(l.people) + ')</option>'; }).join('') + '</select></label>' + box('only_yes', 'Only the ones who said yes to WhatsApp') : '')
            + '<p class="wad-sub"><button type="button" class="wad-link" data-act="st-lists">' + (lists.length ? 'Add another list from Excel' : 'Add a list from Excel') + '</button></p>',
          pass: '<label class="wad-field"><span>Pass name, exactly as on the pass</span><input type="text" data-st="c.pass" value="' + esc(c.pass) + '" placeholder="Delegate Pass"></label>',
          list: '<label class="wad-field"><span>One on each line: name, mobile number</span><textarea rows="5" data-st="c.list" placeholder="Asha Mehta, 98765 43210">' + esc(c.list) + '</textarea></label>',
          one: '<div class="wad-two"><label class="wad-field"><span>Mobile number</span><input type="tel" data-st="c.number" value="' + esc(c.number) + '" placeholder="98765 43210"></label><label class="wad-field"><span>Their name</span><input type="text" data-st="c.name" value="' + esc(c.name) + '" placeholder="Asha Mehta"></label></div>' };
        body = (needs.length ? '<p class="wad-note">This message has blanks that a list fills: ' + esc(needs.map(function (k) { return B.colWords[k] || k; }).join(', ')) + '. Choose a list that has those columns.</p>' : '')
          + '<div class="was-opts" role="radiogroup" aria-label="Who gets it">' + rows.map(function (r) {
            var on = c.audience === r[0];
            return '<div class="was-opt' + (on ? ' was-opt-on' : '') + '"><label><input type="radio" name="was-aud" value="' + r[0] + '" data-st="c.audience"' + (on ? ' checked' : '') + '><i class="fas ' + r[1] + '" aria-hidden="true"></i><span><b>' + r[2] + '</b>' + (r[3] ? '<small>' + esc(r[3]) + '</small>' : '') + '</span></label>'
              + (on && more[r[0]] ? '<div class="was-opt-more">' + more[r[0]] + '</div>' : '') + '</div>';
          }).join('') + '</div>' + (c.audience && c.audience !== 'one' ? (/^(everyone|came|not_came|pass)$/.test(c.audience) || /\[event\]/i.test((t && t.body) || '') ? eventPick : '') + onlyNew : '');
      }
      return '<section class="wad-card"><div class="was-head"><div><h2>Who gets it?</h2><p>Anyone who replied STOP is always left out.</p></div></div>' + body + '<div class="was-result" data-slot="count" aria-live="polite">' + countHtml() + '</div></section>'
        + foot(3, 'Check and send', reach() !== 3);
    }

    // ---- check and send
    function whoWords() {
      if (c.kind === 'photos') return 'People found in the event photos';
      if (c.kind === 'pass') return 'Holders of a confirmed pass';
      if (c.audience === 'saved') return 'The list "' + (((D().lists || []).filter(function (l) { return String(l.id) === String(c.list_id); })[0] || {}).name || '') + '"';
      return { said_yes: 'People who said yes to WhatsApp', everyone: 'Everyone registered', came: 'Everyone who came', not_came: 'Registered but did not come', pass: 'Holders of the ' + c.pass, list: 'The numbers you pasted', one: c.name || c.number }[c.audience] || '';
    }
    function sendStep() {
      var d = D(), t = chosen(), s = d.settings || {}, one = single();
      if (!aud) return '<section class="wad-card">' + countHtml() + '</section>' + foot(0);
      var service = String(aud.category).toUpperCase() === 'UTILITY', each = service ? B.rates.service : B.rates.marketing;
      var stop = [];
      if (!d.connected) stop.push('WhatsApp is not connected yet. <button type="button" class="wad-link" data-act="tab" data-tab="setup">Open Setup</button>.');
      if (aud.status !== 'APPROVED') stop.push('Meta has not approved this message yet.');
      var canTest = !stop.length && aud.count > 0;
      if (d.trouble) stop.push('WhatsApp refused our last message for a reason about our account (in red at the top). Fix it, then send yourself a test: the send unlocks as soon as the test arrives.');
      var can = !stop.length && aud.count > 0, later = !one && how.later;
      var problem = later ? laterProblem() : '';
      var hours = X.hour(s.hours_from) + ' and ' + X.hour(s.hours_to);
      var go = later ? 'Set it for later: ' + people(aud.count) : 'Send to ' + people(aud.count);
      return '<section class="wad-card"><div class="was-head"><div><h2>Check and send</h2></div></div>'
        + '<dl class="was-sum"><div><dt>Message</dt><dd>' + esc(t ? t.title : '') + ' <button type="button" class="wad-link" data-act="st-step" data-n="1">Change</button></dd></div>'
        + '<div><dt>People</dt><dd><b>' + num(aud.count) + '</b> ' + (aud.count === 1 ? 'person' : 'people') + ': ' + esc(whoWords()) + ' <button type="button" class="wad-link" data-act="st-step" data-n="2">Change</button></dd></div>'
        + '<div><dt>Cost</dt><dd>About <b>&#8377;' + Math.max(1, Math.round(each * aud.count)).toLocaleString('en-IN') + '</b> plus GST (' + (service ? 'service message' : 'marketing message') + ', &#8377;' + each + ' for each one delivered)</dd></div></dl>'
        + (one ? '' : '<label class="wad-field"><span>A name for this campaign (only the team sees it)</span><input type="text" maxlength="100" data-st="how.title" value="' + esc(how.title) + '" placeholder="' + esc((t && t.title) || '') + '"></label>'
          + '<div class="wad-field"><span id="was-when">When does it go?</span><div class="wad-seg" role="radiogroup" aria-labelledby="was-when">' + [[false, 'Now'], [true, 'At a time I choose']].map(function (o) {
            return '<button type="button" role="radio" aria-checked="' + (how.later === o[0]) + '" class="wad-seg-btn' + (how.later === o[0] ? ' wad-seg-on' : '') + '" data-act="st-when" data-on="' + (o[0] ? 1 : 0) + '">' + o[1] + '</button>'; }).join('') + '</div></div>'
          + (how.later ? '<label class="wad-field"><span>Day and time in India</span><input type="datetime-local" data-st="how.at" value="' + esc(how.at) + '"></label><p class="wad-bad" data-slot="later">' + esc(how.at ? problem : '') + '</p>' : ''))
        + X.sendFrom(one)
        + (one ? '' : '<p class="wad-note">It goes out between ' + hours + ' in India, about ' + num(s.per_minute) + ' a minute, and carries on by itself with this page closed.' + (aud.count > aud.daily_limit ? ' WhatsApp lets our number reach ' + num(aud.daily_limit) + ' people in 24 hours, so it takes about ' + aud.days + ' days.' : '') + '</p>')
        + (aud.no_yes ? '<p class="wad-warn"><b>' + num(aud.no_yes) + '</b> of them never ticked yes to our WhatsApp updates.</p>' : '')
        + (stop.length ? '<p class="wad-warn">' + stop.join('<br>') + '</p>' : '') + '</section>'
        + '<section class="wad-card"><h3>See it on your own phone first</h3><div class="wad-test"><label class="wad-field"><span>My mobile number</span><input type="tel" data-field="testTo" value="' + esc(X.testTo()) + '" placeholder="98765 43210"></label>'
        + '<button type="button" class="wad-btn" data-act="st-test"' + (canTest && !X.busy() ? '' : ' disabled') + '>Send me a test</button></div>' + (c.kind === 'pass' ? '<p class="wad-sub">In a test the button opens the event&rsquo;s page. Only the real message opens a person&rsquo;s own pass.</p>' : '') + X.testLine() + '</section>'
        + (ask ? '<section class="wad-card was-ask" role="alertdialog" tabindex="-1" aria-label="Send it?"><p><b>' + (later ? 'Set it for ' + esc(X.when(how.at + ':00+05:30')) + ', to ' + people(aud.count) + '?' : 'Send this on WhatsApp to ' + people(aud.count) + ' now?') + '</b><br>'
          + (later ? 'You can cancel it until then.' : 'It cannot be taken back once it is on their phone.') + '</p><div class="wad-actions"><button type="button" class="wad-btn wad-primary wad-big" data-act="st-send"' + (X.busy() ? ' disabled' : '') + '>' + (X.busy() ? 'One moment...' : later ? 'Yes, set it' : 'Yes, send it') + '</button><button type="button" class="wad-btn wad-big" data-act="st-ask" data-on="0">Not yet</button></div></section>' : '')
        + '<div class="was-foot"><button type="button" class="wad-btn" data-act="st-step" data-n="2">Back</button><button type="button" class="wad-btn was-only-small" data-act="st-look"><i class="fas fa-mobile-screen" aria-hidden="true"></i> Preview</button>'
        + (ask ? '' : '<button type="button" class="wad-btn wad-primary wad-big" data-act="st-ask" data-on="1"' + (can && !X.busy() ? '' : ' disabled') + '><i class="fas ' + (later ? 'fa-clock' : 'fa-paper-plane') + '" aria-hidden="true"></i> ' + go + '</button>') + '</div>';
    }
    function laterProblem() {
      if (!how.at) return 'Choose the day and time.';
      var t = new Date(how.at + ':00+05:30').getTime();
      return isNaN(t) ? 'Choose the day and time.' : t < Date.now() + 60000 ? 'That time has passed. Choose a later one.' : '';
    }

    // ---------- Templates ----------

    var PLACES = [['', 'All'], ['ok', 'Approved'], ['wait', 'With Meta'], ['draft', 'Drafts'], ['no', 'Not approved']];
    function placeOf(t) { return t.status === 'APPROVED' ? 'ok' : t.status === 'draft' ? 'draft' : withMeta(t) ? 'wait' : 'no'; }
    function templatesHtml() {
      if (f) return editorHtml();
      var all = templates(), q = find.trim().toLowerCase();
      var list = all.filter(function (t) { return (!show || placeOf(t) === show) && (!q || (t.title + ' ' + t.preview).toLowerCase().indexOf(q) >= 0); });
      // The one just made first, then the team's own (drafts, with Meta, the rest), then the app's.
      var order = { draft: 1, wait: 2, no: 3, ok: 4 };
      list = list.slice().sort(function (a, b) { var at = function (t) { return t.name === fresh ? 0 : order[placeOf(t)] + (t.builtin ? 10 : 0); }; return at(a) - at(b); });
      var n = function (k) { return all.filter(function (t) { return !k || placeOf(t) === k; }).length; };
      return '<div class="wad-card"><div class="was-head"><div><h2>Templates</h2><p>WhatsApp lets a business start a conversation only with a message Meta has approved. Write it once; after the yes it can go to as many campaigns as you like.</p></div>'
        + '<button type="button" class="wad-btn wad-primary wad-big" data-act="st-tpl-new"><i class="fas fa-plus" aria-hidden="true"></i> New template</button></div>'
        + '<div class="was-bar"><div class="wad-filters" role="group" aria-label="Show">' + PLACES.filter(function (p) { return !p[0] || n(p[0]); }).map(function (p) {
          return '<button type="button" class="wad-filter' + (show === p[0] ? ' wad-filter-on' : '') + '" data-act="st-show" data-k="' + p[0] + '">' + p[1] + ' <span class="wad-n">' + num(n(p[0])) + '</span></button>'; }).join('') + '</div>'
        + '<input type="search" class="was-find" data-st="find" value="' + esc(find) + '" placeholder="Find a template" aria-label="Find a template"><button type="button" class="wad-btn wad-small" data-act="st-sync"' + (X.busy() ? ' disabled' : '') + '>Ask Meta for the latest</button></div>'
        + (list.length ? '<div class="was-grid was-grid-big">' + list.map(tplCard).join('') + '</div>' : '<p class="wad-sub">Nothing here.</p>') + '</div>';
    }
    function tplCard(t) {
      var k = placeOf(t), dis = X.busy() ? ' disabled' : '', nm = ' data-name="' + esc(t.name) + '"', b = '';
      if (k === 'ok' && !t.blocked) b = '<button type="button" class="wad-btn wad-small wad-primary" data-act="st-use"' + nm + '>Use in a campaign</button>';
      if (k === 'draft') b = '<button type="button" class="wad-btn wad-small wad-primary" data-act="st-submit"' + nm + dis + '>Send to Meta for approval</button>';
      if (!t.builtin && !t.imported) b += k === 'draft' ? '<button type="button" class="wad-btn wad-small" data-act="st-edit"' + nm + '>Change</button>' : '<button type="button" class="wad-btn wad-small" data-act="st-copy"' + nm + '>Copy and change</button>';
      if (t.imported && t.status === 'APPROVED') b += '<button type="button" class="wad-btn wad-small" data-act="st-copy"' + nm + '>Copy and change</button>';
      if (!t.builtin && !t.imported) b += dropAsk === t.name ? '<button type="button" class="wad-btn wad-small was-danger" data-act="st-delete"' + nm + dis + '>Yes, delete it</button><button type="button" class="wad-btn wad-small" data-act="st-drop" data-name="">Keep it</button>'
        : '<button type="button" class="wad-btn wad-small" data-act="st-drop"' + nm + '>Delete</button>';
      return '<article class="was-tpl' + (t.name === fresh ? ' was-tpl-fresh' : '') + '"><div class="was-tpl-head"><b>' + esc(t.title) + '</b>' + X.tplChip(t.status) + '</div>'
        + (k === 'wait' ? '<p class="wad-sub">Meta is reading it. It mostly answers within minutes; this page looks by itself.</p>' : '') + (t.rejected_reason ? '<p class="wad-bad">Meta&rsquo;s reason: ' + esc(t.rejected_reason) + '</p>' : '') + (t.blocked ? '<p class="wad-bad">' + esc(t.blocked) + '</p>' : '')
        + '<div class="was-tpl-view"><div class="was-chat">' + bubble(asMessage(t)) + '</div></div><p class="wad-sub">' + (t.imported ? 'Made in WhatsApp Manager. ' : t.builtin ? 'Made by the app. ' : '') + (String(t.meta_category || t.category) === 'UTILITY' ? 'Service message' : 'Marketing message') + (t.lang === 'hi' ? ', Hindi' : '')
        + ((t.needs || []).length ? '. Needs a list with: ' + esc(t.needs.map(function (x) { return B.colWords[x] || x; }).join(', ')) : '') + '</p><div class="wad-actions">' + b + '</div></article>';
    }

    // ---- the editor. f: { title, lang, category, greet, body, header { type, url, filename, text }, buttons, replace, up, link, err }
    function emptyForm() { return { title: '', lang: 'en', category: 'MARKETING', greet: true, body: '', header: { type: 'none' }, buttons: [], replace: '', up: '', link: '', err: null, more: false }; }
    function formOf(t, copy) {
      var h = t.header || (t.image_url ? { type: 'image', url: t.image_url } : { type: 'none' });
      var body = t.body != null && t.body !== '' ? t.body : String(t.text || '').replace(/^(Hello|नमस्ते) \{\{1\}\},\n\n/, '');
      // A message made in WhatsApp Manager has numbers for its blanks; the first one is the name.
      var greet = t.greet !== false;
      if (/\{\{\d+\}\}/.test(body)) { body = body.replace(/\{\{1\}\}/g, '[Name]').replace(/\{\{\d+\}\}/g, ''); greet = false; }
      return { title: copy ? String(t.title).slice(0, 52) + ' (copy)' : t.title, lang: t.lang === 'hi' ? 'hi' : 'en', body: body, greet: greet, category: t.category === 'UTILITY' ? 'UTILITY' : 'MARKETING',
        header: { type: h.type || 'none', url: h.url || '', filename: h.filename || '', text: h.text || '' }, replace: copy ? '' : t.name, up: '', link: '', err: null, more: false,
        buttons: (t.buttons && t.buttons.length ? t.buttons : t.button ? [{ type: 'url', text: t.button, url: t.button_url }] : []).map(function (b) { return { type: b.type, text: b.text || '', url: b.url || '', phone: b.phone || '', form_id: b.form_id || '' }; }) };
    }
    function touched() { return !!f && !!(f.title.trim() || f.body.trim() || f.header.type !== 'none' || f.buttons.length); }
    var FOOT = { en: 'Reply STOP to stop these messages', hi: 'ये संदेश बंद करने के लिए STOP लिखें' };
    function sorted(list) { var o = { reply: 0, url: 1, phone: 2, form: 3 }; return list.slice().sort(function (a, b) { return o[a.type] - o[b.type]; }); }
    function formMessage() {
      var hi = f.lang === 'hi', words = f.body.replace(B.blankRe, function (_m, k) { return B.samples[k.toLowerCase()] || _m; });
      return { text: words.trim() ? (f.greet ? (hi ? 'नमस्ते Asha,\n\n' : 'Hello Asha,\n\n') : '') + words : '', header: f.header, footer: FOOT[f.lang], buttons: sorted(f.buttons) };
    }
    function repaint() {
      put('phone', phone(formMessage(), 'Your message shows here while you write.'));
      var l = host && host.querySelector('[data-slot="left"]');
      if (l) { l.textContent = (900 - f.body.length) + ' letters left'; l.className = f.body.length > 900 ? 'wad-bad' : 'wad-sub'; }
    }
    var TOP = [['none', 'Nothing'], ['file', 'Picture, video or PDF'], ['text', 'A heading']];
    function topHtml() {
      var h = f.header, kind = h.type === 'none' || h.type === 'text' ? h.type : 'file';
      var out = '<div class="wad-seg" role="radiogroup" aria-label="On top of the message">' + TOP.map(function (x) {
        return '<button type="button" role="radio" aria-checked="' + (kind === x[0]) + '" class="wad-seg-btn' + (kind === x[0] ? ' wad-seg-on' : '') + '" data-act="st-top" data-k="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
      if (kind === 'text') return out + '<input type="text" class="was-in" maxlength="60" data-st="f.header.text" value="' + esc(h.text || '') + '" placeholder="Shown in bold, 60 letters at most" aria-label="The heading">';
      if (kind !== 'file') return out;
      if (h.url) {
        return out + '<div class="was-file">' + (h.type === 'image' ? '<img src="' + esc(h.url) + '" alt="">' : '<i class="fas ' + (h.type === 'video' ? 'fa-play' : 'fa-file-pdf') + '" aria-hidden="true"></i>')
          + '<span>' + esc(h.type === 'image' ? h.filename || 'Picture' : h.type === 'video' ? h.filename || 'Video' : '') + (h.type === 'document' ? '<input type="text" class="was-in" maxlength="60" data-st="f.header.filename" value="' + esc(h.filename || '') + '" aria-label="The file name people see">' : '') + '</span>'
          + '<button type="button" class="wad-btn wad-small" data-act="st-nofile">Change</button></div>';
      }
      return out + '<label class="was-drop' + (f.up ? ' was-drop-up' : '') + '" data-drop="1"><input type="file" accept="image/jpeg,image/png,image/webp,video/mp4,application/pdf" data-st="file"' + (f.up ? ' disabled' : '') + '><i class="fas ' + (f.up ? 'fa-circle-notch fa-spin' : 'fa-cloud-arrow-up') + '" aria-hidden="true"></i>'
        + '<b>' + esc(f.up || 'Drop a file here, or choose one') + '</b><small>Picture (JPG, PNG), video (MP4, 16 MB) or PDF (15 MB)</small></label>'
        + '<div class="was-link"><input type="url" class="was-in" data-st="f.link" value="' + esc(f.link) + '" placeholder="Or paste its link. A YouTube link works too" aria-label="Link of the picture, video or PDF"><button type="button" class="wad-btn" data-act="st-link"' + (f.up ? ' disabled' : '') + '>Add</button></div>';
    }
    function bad(field) { return f.err && f.err.field === field ? ' was-bad' : ''; }
    function wrong(field) { return f.err && f.err.field === field ? '<p class="wad-bad" role="alert">' + esc(f.err.message) + '</p>' : ''; }
    function editorHtml() {
      var hi = f.lang === 'hi', btns = f.buttons, nUrl = btns.filter(function (b) { return b.type === 'url'; }).length, nTel = btns.filter(function (b) { return b.type === 'phone'; }).length;
      var forms = X.forms(), hasForm = btns.some(function (b) { return b.type === 'form'; }), dis = X.busy() || f.up ? ' disabled' : '';
      var rows = btns.map(function (b, i) {
        return '<div class="was-btn"><i class="fas ' + ICON[b.type] + '" aria-hidden="true"></i><input type="text" class="was-in" maxlength="25" data-st="b.' + i + '.text" value="' + esc(b.text) + '" placeholder="' + (b.type === 'reply' ? 'Yes, I am coming' : b.type === 'phone' ? 'Call us' : b.type === 'form' ? 'Fill the form' : 'Visit the website') + '" aria-label="Words on button ' + (i + 1) + '">'
          + (b.type === 'url' ? '<input type="url" class="was-in" data-st="b.' + i + '.url" value="' + esc(b.url) + '" placeholder="' + esc(B.linkSample) + '" aria-label="Link of button ' + (i + 1) + '">'
            : b.type === 'phone' ? '<input type="tel" class="was-in" data-st="b.' + i + '.phone" value="' + esc(b.phone) + '" placeholder="' + esc(B.phoneSample) + '" aria-label="Number of button ' + (i + 1) + '">'
            : b.type === 'form' ? '<select class="was-in" data-st="b.' + i + '.form_id" aria-label="The form it opens"><option value="">Choose the form...</option>' + forms.map(function (x) { return '<option value="' + x.id + '"' + (Number(b.form_id) === x.id ? ' selected' : '') + '>' + esc(x.title) + '</option>'; }).join('') + '</select>'
            : '<span class="wad-sub">Their answer comes to Replies.</span>')
          + '<button type="button" class="was-x" data-act="st-btn-del" data-i="' + i + '" aria-label="Take button ' + (i + 1) + ' away">&times;</button></div>';
      }).join('');
      var add = [['url', 'Link', btns.length < 10 && nUrl < 2 && !hasForm], ['phone', 'Call', btns.length < 10 && nTel < 1 && !hasForm], ['reply', 'Quick answer', btns.length < 10 && !hasForm]].concat(forms.length ? [['form', 'Open a form', !btns.length]] : []);
      var main = '<section class="wad-card was-form"><div class="was-head"><div><h2>' + (f.replace ? 'Change the template' : 'New template') + '</h2><p>Write it, look at it on the phone, send it to Meta for approval.</p></div></div>'
        + '<div class="was-part' + bad('header') + '"><span class="was-label">On top</span>' + topHtml() + wrong('header') + '</div>'
        + '<div class="was-part' + bad('body') + '"><span class="was-label">The message</span><label class="wad-check was-greet"><input type="checkbox" data-st="f.greet"' + (f.greet ? ' checked' : '') + '> <span>Start with &ldquo;' + (hi ? 'नमस्ते' : 'Hello') + '&rdquo; and their name</span></label>'
        + '<div class="was-write"><div class="was-tools"><button type="button" data-act="st-mark" data-m="*" title="Bold" aria-label="Bold"><b>B</b></button><button type="button" data-act="st-mark" data-m="_" title="Italic" aria-label="Italic"><i>I</i></button>'
        + B.blanks.map(function (x) { return '<button type="button" data-act="st-put" data-t="' + esc(x[0]) + '"><i class="fas fa-plus" aria-hidden="true"></i> ' + esc(x[1]) + '</button>'; }).join('') + '</div>'
        + '<textarea rows="9" maxlength="1200" data-st="f.body" placeholder="' + esc(B.defaultBody) + '" aria-label="The message">' + esc(f.body) + '</textarea></div><p class="' + (f.body.length > 900 ? 'wad-bad' : 'wad-sub') + '" data-slot="left">' + (900 - f.body.length) + ' letters left</p>'
        + (B.listBlanks.length ? '<details class="wad-more"' + (f.more ? ' open' : '') + '><summary>Put in something from a list (' + esc(B.listBlanks.slice(0, 3).map(function (x) { return x[1].toLowerCase(); }).join(', ')) + '...)</summary><div class="wad-insert">' + B.listBlanks.map(function (x) { return '<button type="button" class="wad-filter" data-act="st-put" data-t="' + esc(x[0]) + '"><i class="fas fa-plus" aria-hidden="true"></i> ' + esc(x[1]) + '</button>'; }).join('')
          + '</div><p class="wad-sub">Filled from the column with that name. Someone whose cell is empty does not get the message.</p></details>' : '') + wrong('body') + '</div>'
        + '<div class="was-part' + bad('buttons') + '"><span class="was-label">Buttons</span>' + rows + '<div class="wad-actions was-add">' + add.map(function (x) { return '<button type="button" class="wad-btn wad-small" data-act="st-btn-add" data-k="' + x[0] + '"' + (x[2] ? '' : ' disabled') + '><i class="fas fa-plus" aria-hidden="true"></i> ' + x[1] + '</button>'; }).join('') + '</div>' + wrong('buttons') + '</div>'
        + '<div class="was-part wad-two' + bad('title') + '"><label class="wad-field"><span>Name (only the team sees it)</span><input type="text" maxlength="60" data-st="f.title" value="' + esc(f.title) + '" placeholder="Taken from the first words if empty"></label>'
        + '<label class="wad-field"><span>Language</span><select data-st="f.lang"><option value="en">English</option><option value="hi"' + (hi ? ' selected' : '') + '>हिन्दी (Hindi)</option></select></label>'
        + '<label class="wad-field"><span>What is it?</span><select data-st="f.category"><option value="MARKETING">News, an invitation or an offer</option><option value="UTILITY"' + (f.category === 'UTILITY' ? ' selected' : '') + '>About their own registration or payment</option></select></label></div>' + wrong('title')
        + (f.err && !/^(header|body|buttons|title)$/.test(f.err.field || '') ? '<p class="wad-bad" role="alert">' + esc(f.err.message) + '</p>' : '')
        + '<p class="wad-sub">Every message ends with &ldquo;' + esc(FOOT[f.lang]) + '&rdquo;, so people can always stop them.</p></section>'
        + '<div class="was-foot"><button type="button" class="wad-btn" data-act="st-form-close">' + (dropAsk === 'form' ? 'Yes, throw it away' : 'Cancel') + '</button>' + (dropAsk === 'form' ? '<button type="button" class="wad-btn" data-act="st-form-keep">Keep writing</button>' : '')
        + '<button type="button" class="wad-btn was-only-small" data-act="st-look"><i class="fas fa-mobile-screen" aria-hidden="true"></i> Preview</button><button type="button" class="wad-btn" data-act="st-save"' + dis + '>Save as a draft</button>'
        + '<button type="button" class="wad-btn wad-primary wad-big" data-act="st-save" data-go="1"' + dis + '>' + (X.busy() ? 'One moment...' : 'Send to Meta for approval') + '</button></div>';
      return '<div class="was-split"><div class="was-main">' + main + '</div>' + side('On the phone', phone(formMessage(), 'Your message shows here while you write.')) + '</div>';
    }

    // A file: a picture is made a sensible size first, a video or PDF goes as it is.
    async function addFile(file) {
      if (!file || !f || f.up) return;
      var kind = /^image\//.test(file.type) ? 'image' : file.type === 'video/mp4' ? 'video' : file.type === 'application/pdf' ? 'document' : '', me = f;
      var max = { video: 16, document: 15 }[kind];
      var no = !kind ? (/^video\//.test(file.type) ? 'WhatsApp takes only MP4 videos. Save it as MP4 first.' : 'Choose a picture (JPG or PNG), an MP4 video or a PDF.') : max && file.size > max * 1048576 ? 'That ' + (kind === 'video' ? 'video' : 'PDF') + ' is ' + (file.size / 1048576).toFixed(1) + ' MB. WhatsApp takes ' + max + ' MB at most.' : '';
      if (no) { f.err = { field: 'header', message: no }; X.draw(); return; }
      f.err = null; f.up = 'Adding ' + file.name.slice(0, 40) + '...'; X.draw();
      try {
        var j = kind === 'image' ? await X.storePicture(file) : await X.storeFile(file, file.type, file.name);
        if (f === me) f.header = { type: kind, url: j.url, filename: j.filename || file.name || '', text: '' };
      } catch (e) { if (f === me) f.err = { field: 'header', message: (e && e.message) || 'The file could not be added.' }; }
      if (f === me) { f.up = ''; X.draw(); }
    }
    // A link: the server reads the file behind it. A YouTube link gives its picture on top and a button that plays it.
    async function addLink() {
      var url = f.link.trim(), me = f;
      if (!url) { f.err = { field: 'header', message: 'Paste the link first.' }; X.draw(); return; }
      f.err = null; f.up = 'Reading the link...'; X.draw();
      try {
        var j = await api().post('/api/admin/whatsapp/media-link', { url: url });
        if (f === me) {
          f.header = { type: j.header, url: j.url, filename: j.filename || '', text: '' }; f.link = '';
          if (j.watch) {
            var has = f.buttons.some(function (b) { return b.type === 'url' && b.url === j.watch; }), full = f.buttons.filter(function (b) { return b.type === 'url'; }).length >= 2;
            if (!has && !full) f.buttons.push({ type: 'url', text: 'Watch the video', url: j.watch });
            X.toast(full && !has ? 'The video\'s picture is on top. Put its link on one of your two link buttons.' : 'The video\'s picture is on top and a button plays it. To play inside WhatsApp, add the MP4 file instead.');
          }
        }
      } catch (e) { if (f === me) f.err = { field: 'header', message: (e && e.message) || 'The link could not be read.' }; }
      if (f === me) { f.up = ''; X.draw(); }
    }
    async function save(go) {
      if (!f.title.trim()) f.title = f.body.replace(/\[[^\]]*\]/g, '').replace(/[*_~]/g, '').replace(/\s+/g, ' ').trim().split(' ').slice(0, 6).join(' ').slice(0, 60);
      var h = f.header;
      f.err = h.type === 'file' ? { field: 'header', message: 'Add the picture, video or PDF, or choose "Nothing".' } : h.type === 'text' && !String(h.text || '').trim() ? { field: 'header', message: 'Write the heading, or choose "Nothing".' } : !f.body.trim() ? { field: 'body', message: 'Write the message.' } : null;
      if (f.err) { X.draw(); toWrong(); return; }
      await X.work(async function () {
        var made;
        try {
          made = await api().post('/api/admin/whatsapp/templates', { title: f.title, lang: f.lang, body: f.body, greet: !!f.greet, category: f.category, replace: f.replace, header: { type: h.type, url: h.url || '', filename: h.filename || '', text: h.text || '' },
            buttons: f.buttons.map(function (b) { return { type: b.type, text: b.text, url: b.url, phone: b.phone, form_id: b.type === 'form' ? Number(b.form_id) || 0 : undefined }; }) });
        } catch (e) { f.err = { field: (e && e.data && e.data.field) || '', message: (e && e.message) || 'It could not be saved. Try again.' }; if (/^button/.test(f.err.field)) f.err.field = 'buttons'; if (/^header|^image|^media/.test(f.err.field)) f.err.field = 'header'; return; }
        D().templates = made.templates; fresh = made.name || ''; f = null; dropAsk = ''; show = ''; find = ''; look = false;
        if (go) await submit(fresh); else X.toast('Saved as a draft. Send it to Meta when you are happy with it.');
        if (back) { back = false; if (ready(byName(fresh))) { use(fresh); return; } }
      });
      if (f) toWrong();
    }
    function toWrong() { var el = host && host.querySelector('.was-bad, .was-form .wad-bad'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center' }); }
    async function submit(name) {
      try {
        var r = await api().post('/api/admin/whatsapp/templates/' + encodeURIComponent(name) + '/submit', {});
        D().templates = r.templates; fresh = name;
        X.toast(r.status === 'APPROVED' ? 'Approved. It can be sent now.' : 'Sent to Meta. It mostly answers within minutes; this page looks by itself.');
      } catch (e) { X.toast('It is saved as a draft, but not with Meta yet. ' + ((e && e.message) || 'Try again.'), 'error'); }
    }
    // While a message is with Meta and the page is on screen, ask Meta every 45 seconds, quietly.
    function watch() {
      if (poll) return;
      poll = w.setInterval(async function () {
        if (!host || host.offsetParent === null || w.document.hidden || X.busy() || f || !/^(messages|send)$/.test(X.tab())) return;
        var was = templates().filter(withMeta).map(function (t) { return t.name; });
        if (!was.length) return;
        try {
          var r = await api().get('/api/admin/whatsapp/templates?refresh=1');
          if (!r || !r.templates || f || X.busy()) return;
          D().templates = r.templates;
          var done = was.map(byName).filter(function (t) { return t && !withMeta(t); });
          done.forEach(function (t) { X.toast('"' + t.title + '": ' + (t.status === 'APPROVED' ? 'approved by Meta. It can be sent now.' : 'Meta did not approve it. The reason is on it.'), t.status === 'APPROVED' ? 'success' : 'error'); });
          if (done.length && !(page === 'new' && step > 1)) X.draw();
        } catch (e) { /* the next round asks again */ }
      }, 45000);
    }
    function use(name) { newCampaign(); var t = byName(name); c.kind = t && t.kind !== 'custom' ? t.kind : 'custom'; c.template = name; page = 'new'; step = 2; if (c.kind !== 'custom') recount(0); X.goTab('send'); toTop(); }
    function toTop() { if (host && host.scrollIntoView && host.getBoundingClientRect().top < 0) host.scrollIntoView({ block: 'start' }); }
    function closeForm() { f = null; dropAsk = ''; look = false; }

    // ---------- clicks and typing ----------

    async function click(act, t) {
      var nm = t.getAttribute('data-name') || '';
      if (act === 'st-new') { newCampaign(); page = 'new'; look = false; X.goTab('send'); toTop(); return; }
      if (act === 'st-open') { page = 'new'; X.draw(); return; }
      if (act === 'st-home') { page = 'home'; look = false; X.draw(); toTop(); return; }
      if (act === 'st-look') { look = !look; X.draw(); return; }
      if (act === 'st-lists') { X.goTab('lists'); return; }
      if (act === 'st-tab-tpl') { show = ''; X.goTab('messages'); return; }
      if (act === 'st-step') {
        var n = Number(t.getAttribute('data-n'));
        if (n > reach()) return;
        step = n; ask = false; look = false;
        if (n === 2 && !aud && !audBusy && !missing()) recount(0);
        X.draw(); toTop(); return;
      }
      if (act === 'st-pick') {
        var p = byName(nm); if (!ready(p)) return;
        c.kind = p.kind; c.template = p.kind === 'custom' ? nm : '';
        if ((p.needs || []).length && c.audience !== 'saved') c.audience = 'saved';
        recountLater(); X.draw(); return;
      }
      if (act === 'st-when') { how.later = t.getAttribute('data-on') === '1'; ask = false; X.draw(); return; }
      if (act === 'st-ask') {
        if (t.getAttribute('data-on') === '1') {
          if (!single() && how.later && laterProblem()) { X.toast(laterProblem(), 'error'); return; }
          ask = true;
        } else ask = false;
        X.draw(); var box = host.querySelector('.was-ask'); if (box) { if (box.scrollIntoView) box.scrollIntoView({ block: 'center' }); if (box.focus) box.focus({ preventScroll: true }); }
        return;
      }
      if (act === 'st-test') { await X.test(spec()); return; }
      if (act === 'st-send') { await send(); return; }

      if (act === 'st-tpl-new') { back = t.getAttribute('data-back') === '1'; f = emptyForm(); dropAsk = ''; look = false; X.goTab('messages'); toTop(); return; }
      if (act === 'st-edit' || act === 'st-copy') { var src = byName(nm); if (src) { back = false; f = formOf(src, act === 'st-copy'); dropAsk = ''; X.draw(); toTop(); } return; }
      if (act === 'st-form-close') { if (touched() && dropAsk !== 'form') { dropAsk = 'form'; X.draw(); return; } closeForm(); if (back) { back = false; X.goTab('send'); return; } X.draw(); return; }
      if (act === 'st-form-keep') { dropAsk = ''; X.draw(); return; }
      if (act === 'st-show') { show = t.getAttribute('data-k'); X.draw(); return; }
      if (act === 'st-use') { use(nm); return; }
      if (act === 'st-submit') { await X.work(function () { return submit(nm); }); return; }
      if (act === 'st-drop') { dropAsk = nm; X.draw(); return; }
      if (act === 'st-delete') { dropAsk = ''; await X.work(async function () { var r = await X.remove('/api/admin/whatsapp/templates/' + encodeURIComponent(nm)); D().templates = r.templates; X.toast('Deleted.'); }); return; }
      if (act === 'st-sync') { await X.work(async function () { var r = await api().get('/api/admin/whatsapp/templates?refresh=1'); D().templates = r.templates; X.toast(r.error || 'Up to date.', r.error ? 'error' : 'success'); }); return; }
      if (!f) return;
      if (act === 'st-top') { var k = t.getAttribute('data-k'); f.header = { type: k, url: '', filename: '', text: f.header.type === 'text' ? f.header.text : '' }; f.err = null; X.draw(); return; }
      if (act === 'st-nofile') { f.header = { type: 'file' }; X.draw(); return; }
      if (act === 'st-link') { await addLink(); return; }
      if (act === 'st-btn-add') { f.buttons.push({ type: t.getAttribute('data-k'), text: '', url: '', phone: '' }); X.draw(); var last = host.querySelectorAll('[data-st^="b."][data-st$=".text"]'); if (last.length) last[last.length - 1].focus(); return; }
      if (act === 'st-btn-del') { f.buttons.splice(Number(t.getAttribute('data-i')), 1); X.draw(); return; }
      if (act === 'st-put' || act === 'st-mark') { insert(act === 'st-put' ? t.getAttribute('data-t') : '', act === 'st-mark' ? t.getAttribute('data-m') : ''); return; }
      if (act === 'st-save') { await save(t.getAttribute('data-go') === '1'); }
    }
    function recountLater() { aud = null; audErr = ''; audBusy = false; audTurn++; if (!missing()) recount(0); }
    // A blank goes in where the cursor is; a mark goes around the words chosen.
    function insert(token, mark) {
      var ta = host.querySelector('[data-st="f.body"]'); if (!ta) return;
      var a = ta.selectionStart || 0, b = ta.selectionEnd || a, v = ta.value, put1, from, to;
      if (mark) { var mid = v.slice(a, b), lead = (/^\s*/.exec(mid) || [''])[0], tail = mid.trim() ? (/\s*$/.exec(mid) || [''])[0] : '', core = mid.trim(); put1 = lead + mark + core + mark + tail; from = a + lead.length + 1; to = from + core.length; }
      else { put1 = (a && !/\s$/.test(v.slice(0, a)) ? ' ' : '') + token; from = to = a + put1.length; }
      ta.value = v.slice(0, a) + put1 + v.slice(b); f.body = ta.value;
      ta.focus(); try { ta.setSelectionRange(from, to); } catch (e) { /* old browser */ }
      repaint();
    }
    async function send() {
      if (!aud || audKey !== key()) { ask = false; recount(0); return; }
      var later = !single() && how.later, n = aud.count;
      await X.work(async function () {
        try {
          var r = await api().post('/api/admin/whatsapp/send', Object.assign(spec(), X.line(), single() ? {} : { title: how.title.trim(), expect: n }, later ? { send_at: how.at } : {}));
          X.toast(later ? 'Set: ' + people(r.count) + '. You can cancel it until then.' : r.batch ? 'Started: ' + people(r.count) + '. It carries on by itself.' : 'Sent to ' + (r.to || 'them') + '.');
          c = null; page = 'home'; ask = false; aud = null;
          X.take(later ? await api().get('/api/admin/whatsapp') : await api().post('/api/admin/whatsapp/tick', {}));
        } catch (err) { ask = false; if (c && err && err.data && err.data.changed) { recount(0); step = 2; } throw err; }
      });
      toTop();
    }

    function change(el, e) {
      var k = el.getAttribute('data-st'), v = el.type === 'checkbox' ? el.checked : el.value, done = e.type === 'change';
      if (k === 'find') { if (e.type === 'input') { find = v; X.draw(); } return; }
      if (k === 'file') { if (done) addFile(el.files && el.files[0]); return; }
      if (k.indexOf('c.') === 0 && c) {
        var name = k.slice(2), typed = el.tagName === 'TEXTAREA' || /^(text|tel)$/.test(el.type);
        if (c[name] === v || (!typed && !done)) return;
        c[name] = v;
        if (typed) { if (name === 'name') { recount(700); return; } recount(900); return; }
        recountLater(); X.draw(); return;
      }
      if (k === 'how.title' && how) { how.title = v; return; }
      if (k === 'how.at' && how) { how.at = v; ask = false; put('later', esc(v ? laterProblem() : '')); return; }
      if (!f) return;
      if (k === 'f.link') { f.link = v; return; }
      if (k === 'f.title') { f.title = v; return; }
      if (k === 'f.body') { f.body = v; repaint(); return; }
      if (k === 'f.header.text' || k === 'f.header.filename') { f.header[k.slice(9)] = v; repaint(); return; }
      if (k === 'f.greet' || k === 'f.lang' || k === 'f.category') { if (done) { f[k.slice(2)] = v; X.draw(); } return; }
      var m = /^b\.(\d+)\.(text|url|phone|form_id)$/.exec(k);
      if (m && f.buttons[Number(m[1])]) { f.buttons[Number(m[1])][m[2]] = v; repaint(); }
    }
    // Called after every drawing: the page is new, the listeners on it stay.
    function drawn(el) {
      if (host !== el) {
        host = el;
        // A picture that is not there any more: a plain sign, not a broken picture.
        host.addEventListener('error', function (e) { var n = e.target; if (n && n.tagName === 'IMG' && n.closest('.was-thumb, .was-bubble')) { var s = w.document.createElement('span'); s.className = 'was-gone'; s.innerHTML = '<i class="fas fa-image" aria-hidden="true"></i>'; n.parentNode.replaceChild(s, n); } }, true);
        host.addEventListener('dragover', function (e) { var d = e.target.closest && e.target.closest('[data-drop]'); if (d) { e.preventDefault(); d.classList.add('was-drop-on'); } });
        host.addEventListener('dragleave', function (e) { var d = e.target.closest && e.target.closest('[data-drop]'); if (d) d.classList.remove('was-drop-on'); });
        host.addEventListener('drop', function (e) { var d = e.target.closest && e.target.closest('[data-drop]'); if (d) { e.preventDefault(); d.classList.remove('was-drop-on'); addFile(e.dataTransfer && e.dataTransfer.files[0]); } });
        host.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.getAttribute && e.target.getAttribute('data-st') === 'f.link') { e.preventDefault(); addLink(); } });
      }
      watch();
    }

    return {
      campaigns: campaignsHtml, templates: templatesHtml, click: click, change: change, drawn: drawn,
      // The list of sends moves while one runs; a campaign being made is not redrawn under the person.
      home: function () { return page === 'home'; }, typing: function () { return !!f; }, testing: function () { return page === 'new' && step === 3; },
      leave: function () { dropAsk = f ? dropAsk : ''; look = false; },
      toList: function (id) { newCampaign(); c.audience = 'saved'; c.list_id = String(id); page = 'new'; },
      again: function (o) { // a past campaign: the same message and the same kind of people
        newCampaign(); c.template = o.template; c.event = o.event || 1;
        var a = String(o.audience || '');
        if (a.indexOf('saved:') === 0) { c.audience = 'saved'; c.list_id = a.slice(6); } else if (a.indexOf('pass:') === 0) { c.audience = 'pass'; c.pass = a.slice(5); } else c.audience = a;
        how.title = String(o.title || '').slice(0, 92) + ' (again)'; page = 'new'; step = ready(chosen()) ? 2 : 1;
        if (!missing()) recount(0);
      }
    };
  };
})(window);
