/* Admin, Bharti (15 Dec 2026): the AI assistant on the website, in the app and on WhatsApp.
 *
 * Questions:        every question and Bharti's answer, newest first; the ones she could not
 *                   answer, thumbs down, sales, help after buying, leads, WhatsApp. "Teach
 *                   Bharti" turns a question she could not answer into a note she answers from.
 * What Bharti knows: the team's own notes (question, answer, a page), on or off, edited, removed.
 *                   She also answers from the website's own summary (/llms.txt) and the booth
 *                   sizes, which change with the site, not here.
 * Try Bharti:       ask as a visitor would, or as on WhatsApp; kept apart from the numbers.
 * Settings:         on the website, in the app, answering on WhatsApp by herself; her first
 *                   words, the suggestion buttons, the WhatsApp number, her picture.
 *
 * The server is src/routes/bharti.ts. The admin page loads this file the first time the
 * section opens and calls BhartiDesk.mount(element, { api, toast, authHeaders }).
 * One global, BhartiDesk.
 */
(function (w) {
  'use strict';

  var opts = null, host = null, D = null;
  var tab = 'questions', view = 'all', q = '', busy = false;
  var teach = null;      // { question, from_message } waiting in the notes form
  var editing = 0;       // the note being edited
  var chat = null;       // the conversation open under the list
  var tryOut = null, tryQ = '', trySurface = 'site', tryHist = [];

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }
  function num(n) { return Number(n || 0).toLocaleString('en-IN'); }
  function toast(msg, type) { if (opts && opts.toast) opts.toast(esc(msg), type || 'success'); }
  function when(s) {
    if (!s) return '';
    var d = new Date(String(s).replace(' ', 'T') + (/[zZ]|[+-]\d\d:?\d\d$/.test(String(s)) ? '' : 'Z'));
    if (isNaN(d.getTime())) return '';
    try { return d.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }); } catch (e) { return d.toISOString().slice(0, 16).replace('T', ' '); }
  }

  var INTENT = { booth: 'Booths', sponsor: 'Sponsorship', pass: 'Passes', speak: 'Speaking', buyer: 'Buying AI', gov: 'Government', travel: 'Travel and visas',
    fulfil: 'Help after buying', human: 'Asked for a person', info: 'General', lead: 'Lead' };
  var SURFACE = { site: 'Website', app: 'App', whatsapp: 'WhatsApp', try: 'Admin test' };
  var WHY = {
    no_model: 'Workers AI did not answer, so she showed what the site says.',
    not_in_facts: 'Nothing she knows answers it. Teach her below.',
    unchecked_numbers: 'Held back: her answer had a number that nothing she knows holds.',
    discount: 'Held back: her answer mentioned a discount.',
    government: 'Held back: her answer claimed government backing.',
    no_facts: 'Nothing she knows matched the question.'
  };
  var VIEWS = [['all', 'All'], ['unanswered', 'Could not answer'], ['unhelpful', 'Thumbs down'], ['sales', 'Sales'], ['help', 'Help after buying'], ['leads', 'Leads'], ['whatsapp', 'WhatsApp']];

  function chip(text, kind) { return '<span class="bhd-chip bhd-' + (kind || 'muted') + '">' + esc(text) + '</span>'; }

  async function load() {
    busy = true;
    try {
      D = await opts.api.get('/api/admin/bharti?view=' + encodeURIComponent(view) + (q ? '&q=' + encodeURIComponent(q) : ''));
    } catch (err) {
      D = D || null;
      toast(err && err.message ? err.message : 'Bharti did not load.', 'error');
    }
    busy = false;
    draw();
  }

  function draw() {
    if (!host) return;
    if (!D) { host.innerHTML = '<div class="bhd"><div class="bhd-card"><p>Loading...</p></div></div>'; return; }
    var s = D.settings || {};
    var st = D.stats || null;
    var html = '<div class="bhd">';
    html += '<div class="bhd-card"><div class="bhd-head"><span class="bhd-face" aria-hidden="true">B</span><div><h2>Bharti</h2>'
      + '<p>The AI assistant of Bharat AI Innovation. She answers on the website and in the app from the team&rsquo;s notes below, the website&rsquo;s own summary and the booth sizes; she takes leads for the Inquiries desk; and a chat can carry on to our WhatsApp.</p></div></div>'
      + '<p class="bhd-status">'
      + sw('site', 'On the website', s.site) + sw('app', 'In the app', s.app) + sw('whatsapp', 'Answers on WhatsApp by herself', s.whatsapp)
      + '</p>'
      + (D.ai ? '' : '<p class="bhd-warn">Workers AI is not connected here, so Bharti shows what the site says instead of writing an answer.</p>')
      + (s.whatsapp ? '' : '<p class="bhd-note">A chat carried on to WhatsApp arrives in Admin &rarr; WhatsApp for the team to answer. Switch on &ldquo;Answers on WhatsApp by herself&rdquo; and Bharti replies there first, until someone on the team writes; then she stays quiet for 12 hours.</p>');
    if (!D.ready) {
      html += '<p class="bhd-warn">Bharti&rsquo;s tables are not in the database yet, so she answers but keeps nothing: no questions, no notes, no thumbs. Run this once:</p><pre class="bhd-code">' + esc(D.command || '') + '</pre>';
    } else if (st) {
      var asked = Number(st.week || 0), ok = Number(st.answered || 0);
      html += '<div class="bhd-stats">'
        + tile('Questions today', num(st.today), 'all')
        + tile('Questions in 7 days', num(asked), 'all')
        + tile('Answered', asked ? Math.round(ok * 100 / asked) + '%' : '-', 'all')
        + tile('Could not answer', num(st.unanswered), 'unanswered')
        + tile('Leads for the team', num(st.leads), 'leads')
        + tile('Helped / did not', num(st.up) + ' / ' + num(st.down), 'unhelpful')
        + tile('Chats on WhatsApp', num(st.whatsapp), 'whatsapp')
        + '</div>';
      if (st.topics && st.topics.length) html += '<p class="bhd-sub">Asked about in 7 days: ' + st.topics.map(function (t) { return esc(INTENT[t.intent] || t.intent || 'General') + ' ' + num(t.n); }).join(' &middot; ') + '</p>';
    }
    html += '</div>';
    html += '<div class="bhd-tabs" role="tablist">' + [['questions', 'Questions'], ['knows', 'What Bharti knows'], ['try', 'Try Bharti'], ['settings', 'Settings']].map(function (t) {
      return '<button type="button" role="tab" class="bhd-tab' + (tab === t[0] ? ' bhd-tab-on' : '') + '" aria-selected="' + (tab === t[0]) + '" data-tab="' + t[0] + '">' + t[1] + '</button>';
    }).join('') + '</div>';
    if (tab === 'questions') html += drawQuestions();
    else if (tab === 'knows') html += drawKnows();
    else if (tab === 'try') html += drawTry();
    else html += drawSettings();
    html += '</div>';
    host.innerHTML = html;
  }
  function sw(key, label, on) {
    return '<label class="bhd-switch"><input type="checkbox" data-switch="' + key + '"' + (on ? ' checked' : '') + '> <span>' + esc(label) + ': <b>' + (on ? 'On' : 'Off') + '</b></span></label>';
  }
  function tile(label, value, go) { return '<button type="button" class="bhd-tile" data-view="' + go + '"><b>' + esc(value) + '</b><span>' + esc(label) + '</span></button>'; }

  // ---------- Questions ----------
  function drawQuestions() {
    var out = '<div class="bhd-card"><div class="bhd-filters">' + VIEWS.map(function (v) {
      return '<button type="button" class="bhd-pill' + (view === v[0] ? ' bhd-pill-on' : '') + '" data-view="' + v[0] + '" aria-pressed="' + (view === v[0]) + '">' + v[1] + '</button>';
    }).join('') + '</div>'
      + '<form class="bhd-search" data-form="search"><label class="bhd-sr" for="bhd-q">Search the questions</label><input id="bhd-q" type="search" placeholder="Search the questions, the answers or a chat code (BH-...)" value="' + esc(q) + '"><button type="submit" class="bhd-btn">Search</button></form>';
    var rows = D.messages || [];
    if (!D.ready) out += '<p class="bhd-note">Nothing is kept until the tables are there (above).</p>';
    else if (!rows.length) out += '<p class="bhd-note">' + (view === 'all' && !q ? 'Nobody has asked Bharti anything yet.' : 'Nothing here.') + '</p>';
    else out += '<ul class="bhd-list">' + rows.map(row).join('') + '</ul>';
    out += '</div>';
    if (chat) out += drawChat();
    return out;
  }
  function row(m) {
    var lead = m.intent === 'lead';
    var head = '<div class="bhd-row-head">' + chip(SURFACE[m.surface] || m.surface, m.surface === 'whatsapp' ? 'wa' : 'muted')
      + chip(INTENT[m.intent] || 'General', lead ? 'good' : ['booth', 'sponsor', 'pass', 'speak', 'buyer', 'gov'].indexOf(m.intent) >= 0 ? 'sale' : 'muted')
      + (lead ? '' : m.answered ? '' : chip('Could not answer', 'bad'))
      + (m.helpful === 1 ? chip('Helped', 'good') : m.helpful === -1 ? chip('Did not help', 'bad') : '')
      + (m.wa_number ? chip('On WhatsApp ' + m.wa_number, 'wa') : '')
      + '<span class="bhd-when">' + esc(when(m.created_at)) + (m.page && m.page !== 'whatsapp' ? ' &middot; ' + esc(m.page) : '') + '</span></div>';
    var body = lead
      ? '<p class="bhd-q">' + esc(m.lead_name || 'Someone') + (m.lead_company ? ', ' + esc(m.lead_company) : '') + ' left their details: ' + esc(String(m.question || '').replace(/^\[Talk to our team: |\]$/g, '')) + '</p>'
        + '<p class="bhd-a">' + esc(m.answer || '') + (m.lead_status ? ' &middot; on the desk: ' + esc(m.lead_status) : '') + '</p>'
      : '<p class="bhd-q">' + esc(m.question) + '</p><p class="bhd-a">' + esc(m.answer || '') + '</p>';
    var acts = '<div class="bhd-acts">'
      + (lead && m.inquiry_id ? '<a class="bhd-btn" href="/admin?inq=' + encodeURIComponent(m.inquiry_id) + '#inquiries">Open the enquiry</a>' : '')
      + (!lead && !m.answered ? '<button type="button" class="bhd-btn" data-teach="' + m.id + '">Teach Bharti</button>' : '')
      + (!lead && m.answered && m.helpful === -1 ? '<button type="button" class="bhd-btn" data-teach="' + m.id + '">Write a better answer</button>' : '')
      + '<button type="button" class="bhd-btn bhd-ghost" data-chat="' + esc(m.chat) + '">The whole chat</button></div>';
    return '<li class="bhd-row">' + head + body + acts + '</li>';
  }
  function drawChat() {
    var c = chat;
    var out = '<div class="bhd-card bhd-chat" id="bhd-chat"><div class="bhd-chat-head"><h3>Chat ' + esc(c.chat) + '</h3><button type="button" class="bhd-btn bhd-ghost" data-chat-close="1">Close</button></div>';
    if (c.wa_linked) out += '<p class="bhd-note">Carried on to WhatsApp from ' + esc(c.wa_number) + '. Its messages are also in Admin &rarr; WhatsApp &rarr; Replies.</p>';
    out += '<ol class="bhd-thread">' + (c.messages || []).map(function (m) {
      var who = m.intent === 'lead' ? 'Lead' : SURFACE[m.surface] || m.surface;
      return '<li><p class="bhd-them"><span>' + esc(who) + ' &middot; ' + esc(when(m.created_at)) + '</span>' + esc(m.question) + '</p><p class="bhd-her"><span>Bharti</span>' + esc(m.answer || '') + '</p></li>';
    }).join('') + '</ol></div>';
    return out;
  }

  // ---------- What Bharti knows ----------
  function drawKnows() {
    var list = D.knowledge || [];
    var e = editing ? list.filter(function (k) { return k.id === editing; })[0] : null;
    var f = e || teach || {};
    var out = '<div class="bhd-card"><h3>' + (e ? 'Change this note' : teach ? 'Teach Bharti the answer' : 'Add a note') + '</h3>'
      + '<p class="bhd-note">Bharti answers from these first. Write the question the way people ask it and the answer the way she should say it. A number in the answer is fine: she may repeat any number written here.</p>';
    if (!D.ready) out += '<p class="bhd-warn">The tables are not there yet (above), so notes cannot be saved.</p>';
    out += '<form class="bhd-form" data-form="note">'
      + '<label>The question<input name="question" maxlength="300" required value="' + esc(f.question || '') + '" placeholder="For example: Can I give my pass to a colleague?"></label>'
      + '<label>Bharti&rsquo;s answer<textarea name="answer" maxlength="1200" required placeholder="What the team would say, in a few short sentences.">' + esc(f.answer || '') + '</textarea></label>'
      + '<label>A page to point to (optional)<input name="link" maxlength="200" value="' + esc(f.link || '') + '" placeholder="https://bharataiinnovation.com/..."></label>'
      + '<div class="bhd-acts"><button type="submit" class="bhd-btn bhd-primary">' + (e ? 'Save the change' : 'Save the note') + '</button>'
      + (e || teach ? '<button type="button" class="bhd-btn bhd-ghost" data-note-cancel="1">Cancel</button>' : '') + '</div></form></div>';
    out += '<div class="bhd-card"><h3>The team&rsquo;s notes (' + num(list.length) + ')</h3>';
    if (!list.length) out += '<p class="bhd-note">None yet. Bharti answers from the website&rsquo;s own summary until there are.</p>';
    else out += '<ul class="bhd-list">' + list.map(function (k) {
      return '<li class="bhd-row' + (k.active ? '' : ' bhd-off') + '"><div class="bhd-row-head">' + (k.active ? chip('On', 'good') : chip('Off', 'muted'))
        + '<span class="bhd-when">' + esc(when(k.updated_at || k.created_at)) + (k.updated_by ? ' &middot; ' + esc(k.updated_by) : '') + '</span></div>'
        + '<p class="bhd-q">' + esc(k.question) + '</p><p class="bhd-a">' + esc(k.answer) + '</p>' + (k.link ? '<p class="bhd-sub">' + esc(k.link) + '</p>' : '')
        + '<div class="bhd-acts"><button type="button" class="bhd-btn" data-note-edit="' + k.id + '">Change</button>'
        + '<button type="button" class="bhd-btn bhd-ghost" data-note-toggle="' + k.id + '">' + (k.active ? 'Switch off' : 'Switch on') + '</button>'
        + '<button type="button" class="bhd-btn bhd-ghost bhd-danger" data-note-del="' + k.id + '">Remove</button></div></li>';
    }).join('') + '</ul>';
    out += '<p class="bhd-note">She also knows the website&rsquo;s own summary (bharataiinnovation.com/llms.txt: dates, venue, passes and prices, booths, sponsorship, the pages) and the booth sizes with their Innovation Talk minutes. Those change with the website, not here.</p></div>';
    return out;
  }

  // ---------- Try Bharti ----------
  function drawTry() {
    var out = '<div class="bhd-card"><h3>Try Bharti</h3><p class="bhd-note">Ask as a visitor would. Tests are kept apart and never counted above.</p>'
      + '<form class="bhd-form" data-form="try"><label>Your question<input name="q" maxlength="500" value="' + esc(tryQ) + '" placeholder="How much is a 3 x 3 booth?"></label>'
      + '<label>As if on<select name="surface"><option value="site"' + (trySurface === 'site' ? ' selected' : '') + '>The website</option><option value="whatsapp"' + (trySurface === 'whatsapp' ? ' selected' : '') + '>WhatsApp</option></select></label>'
      + '<div class="bhd-acts"><button type="submit" class="bhd-btn bhd-primary">Ask</button>' + (tryHist.length ? '<button type="button" class="bhd-btn bhd-ghost" data-try-new="1">Start a new chat</button>' : '') + '</div></form>';
    if (tryOut) {
      var r = tryOut;
      out += '<div class="bhd-try">'
        + '<p class="bhd-row-head">' + chip(INTENT[r.intent] || 'General', 'sale') + (r.answered ? chip('Answered', 'good') : chip('Could not answer', 'bad')) + (r.model ? '<span class="bhd-when">' + esc(r.model.replace(/^@cf\//, '')) + '</span>' : '') + '</p>'
        + (r.answered ? '' : '<p class="bhd-warn">' + esc(WHY[r.why] || 'She did not answer.') + '</p>')
        + (trySurface === 'whatsapp' && r.whatsapp ? '<pre class="bhd-wa">' + esc(r.whatsapp) + '</pre>' + (r.whatsapp_image ? '<p class="bhd-sub">With the picture: ' + esc(r.whatsapp_image) + '</p>' : '') : '<p class="bhd-a">' + esc(r.answer) + '</p>')
        + ((r.found || []).length ? '<ul class="bhd-found">' + r.found.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '')
        + ((r.actions || []).length ? '<p class="bhd-sub">Buttons under it: ' + r.actions.map(function (a) { return esc(a.label); }).join(' &middot; ') + '</p>' : '')
        + ((r.booths || []).length ? '<p class="bhd-sub">With ' + num(r.booths.length) + ' booth card' + (r.booths.length === 1 ? '' : 's') + ' and their 3D pictures' + (r.booth ? ', the ' + esc(r.booth) + ' first' : '') + '.</p>' : '')
        + (r.answered || !tryQ ? '' : '<div class="bhd-acts"><button type="button" class="bhd-btn" data-teach-try="1">Teach Bharti this one</button></div>')
        + '</div>';
    }
    out += '</div>';
    return out;
  }

  // ---------- Settings ----------
  function drawSettings() {
    var s = D.settings || {};
    return '<div class="bhd-card"><h3>Settings</h3><form class="bhd-form" data-form="settings">'
      + '<label>Her first words in every chat<textarea name="welcome" maxlength="400">' + esc(s.welcome || '') + '</textarea></label>'
      + '<label>Suggestion buttons, one per line (up to 6)<textarea name="chips" rows="6">' + esc((s.chips || []).join('\n')) + '</textarea></label>'
      + '<label>Our WhatsApp number, with the country code<input name="wa_number" inputmode="tel" value="' + esc(s.wa_number || '') + '" placeholder="919137369984"></label>'
      + '<label>Her picture (optional): a file on this site<input name="face" value="' + esc(s.face || '') + '" placeholder="/images/bharti-128.jpg"></label>'
      + '<p class="bhd-note">Empty: a saffron badge with her initial. A square picture works best; it is shown in a circle.</p>'
      + '<div class="bhd-acts"><button type="submit" class="bhd-btn bhd-primary">Save the settings</button></div></form></div>';
  }

  // ---------- doing things ----------
  async function saveSettings(patch, msg) {
    try {
      var r = await opts.api.put('/api/admin/bharti/settings', patch);
      if (r && r.error) { toast(r.error, 'error'); return false; }
      if (r && r.settings) D.settings = r.settings;
      toast(msg || 'Saved.');
      draw();
      return true;
    } catch (err) { toast(err && err.message ? err.message : 'That was not saved.', 'error'); return false; }
  }
  async function openChat(code) {
    try { chat = await opts.api.get('/api/admin/bharti/chat/' + encodeURIComponent(code)); }
    catch (err) { toast(err && err.message ? err.message : 'That chat did not load.', 'error'); return; }
    draw();
    var el = host.querySelector('#bhd-chat');
    if (el && el.scrollIntoView) el.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  function onClick(e) {
    var t = e.target.closest ? e.target.closest('[data-tab],[data-view],[data-chat],[data-chat-close],[data-teach],[data-teach-try],[data-note-edit],[data-note-toggle],[data-note-del],[data-note-cancel],[data-try-new]') : null;
    if (!t) return;
    if (t.hasAttribute('data-tab')) { tab = t.getAttribute('data-tab'); draw(); return; }
    if (t.hasAttribute('data-view')) { view = t.getAttribute('data-view'); tab = 'questions'; chat = null; load(); return; }
    if (t.hasAttribute('data-chat')) { openChat(t.getAttribute('data-chat')); return; }
    if (t.hasAttribute('data-chat-close')) { chat = null; draw(); return; }
    if (t.hasAttribute('data-teach')) {
      var id = Number(t.getAttribute('data-teach'));
      var m = (D.messages || []).filter(function (x) { return x.id === id; })[0];
      teach = { question: m ? m.question : '', answer: '', link: '', from_message: id };
      editing = 0; tab = 'knows'; draw();
      var a = host.querySelector('[name=answer]'); if (a) a.focus();
      return;
    }
    if (t.hasAttribute('data-teach-try')) { teach = { question: tryQ, answer: '', link: '' }; editing = 0; tab = 'knows'; draw(); return; }
    if (t.hasAttribute('data-note-edit')) { editing = Number(t.getAttribute('data-note-edit')); teach = null; draw(); var qq = host.querySelector('[name=question]'); if (qq) qq.focus(); return; }
    if (t.hasAttribute('data-note-cancel')) { editing = 0; teach = null; draw(); return; }
    if (t.hasAttribute('data-try-new')) { tryHist = []; tryOut = null; tryQ = ''; draw(); return; }
    if (t.hasAttribute('data-note-toggle')) {
      var k = (D.knowledge || []).filter(function (x) { return x.id === Number(t.getAttribute('data-note-toggle')); })[0];
      if (!k) return;
      opts.api.put('/api/admin/bharti/knowledge/' + k.id, { active: !k.active }).then(function (r) {
        if (r && r.error) { toast(r.error, 'error'); return; }
        toast(k.active ? 'Switched off. Bharti no longer answers from it.' : 'Switched on.'); load();
      }).catch(function (err) { toast(err.message || 'Not saved.', 'error'); });
      return;
    }
    if (t.hasAttribute('data-note-del')) {
      var kd = (D.knowledge || []).filter(function (x) { return x.id === Number(t.getAttribute('data-note-del')); })[0];
      if (!kd || !w.confirm('Remove this note? Bharti will stop answering from it.\n\n' + kd.question)) return;
      opts.api.del('/api/admin/bharti/knowledge/' + kd.id).then(function () { toast('Removed.'); load(); }).catch(function (err) { toast(err.message || 'Not removed.', 'error'); });
    }
  }
  function onChange(e) {
    var t = e.target;
    if (!t || !t.hasAttribute || !t.hasAttribute('data-switch')) return;
    var key = t.getAttribute('data-switch'), on = !!t.checked;
    if (key === 'whatsapp' && on && !w.confirm('Bharti will answer people on our WhatsApp number by herself, from what she knows, until someone on the team writes to them. Switch it on?')) { t.checked = false; return; }
    var patch = {}; patch[key] = on;
    saveSettings(patch, (key === 'site' ? 'On the website: ' : key === 'app' ? 'In the app: ' : 'Answers on WhatsApp: ') + (on ? 'on.' : 'off.'));
  }
  async function onSubmit(e) {
    var f = e.target;
    var kind = f.getAttribute && f.getAttribute('data-form');
    if (!kind) return;
    e.preventDefault();
    var val = function (n) { var x = f.elements.namedItem(n); return x ? String(x.value || '').trim() : ''; };
    if (kind === 'search') { q = String(f.querySelector('input').value || '').trim(); chat = null; load(); return; }
    if (kind === 'settings') {
      saveSettings({ welcome: val('welcome'), chips: val('chips').split('\n').map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 6), wa_number: val('wa_number'), face: val('face') }, 'Settings saved. Visitors see them within two minutes.');
      return;
    }
    if (kind === 'note') {
      var body = { question: val('question'), answer: val('answer'), link: val('link') };
      try {
        var r = editing ? await opts.api.put('/api/admin/bharti/knowledge/' + editing, body)
          : await opts.api.post('/api/admin/bharti/knowledge', Object.assign(body, teach && teach.from_message ? { from_message: teach.from_message } : {}));
        if (r && r.error) { toast(r.error, 'error'); var bad = r.field && f.elements.namedItem(r.field); if (bad) bad.focus(); return; }
        toast(editing ? 'Changed. Bharti answers from it now.' : 'Saved. Bharti answers from it now.');
        editing = 0; teach = null; load();
      } catch (err) { toast(err && err.message ? err.message : 'Not saved.', 'error'); }
      return;
    }
    if (kind === 'try') {
      tryQ = val('q'); trySurface = val('surface') || 'site';
      if (tryQ.length < 2) { toast('Type a question first.', 'error'); return; }
      var btn = f.querySelector('button[type=submit]'); if (btn) { btn.disabled = true; btn.textContent = 'Asking...'; }
      try {
        tryOut = await opts.api.post('/api/admin/bharti/try', { q: tryQ, surface: trySurface, history: tryHist });
        if (tryOut && tryOut.error) { toast(tryOut.error, 'error'); tryOut = null; }
        else if (tryOut) { tryHist.push({ q: tryQ, a: tryOut.answer || '' }); tryHist = tryHist.slice(-3); }
      } catch (err) { toast(err && err.message ? err.message : 'Bharti did not answer.', 'error'); }
      draw();
    }
  }

  w.BhartiDesk = {
    mount: function (el, o) {
      opts = o || {};
      if (host !== el) {
        host = el;
        host.addEventListener('click', onClick);
        host.addEventListener('change', onChange);
        host.addEventListener('submit', onSubmit);
      }
      if (!busy) return load();
    },
    _t: { row: row, WHY: WHY, INTENT: INTENT }
  };
})(window);
