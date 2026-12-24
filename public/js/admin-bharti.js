/* Admin, Bharti (15 Dec 2026): the AI assistant on the website, in the app and on WhatsApp.
 *
 * Questions:        every question and Bharti's answer, newest first; the ones she could not
 *                   answer, thumbs down, sales, help after buying, leads, WhatsApp. "Teach
 *                   Bharti" turns a question she could not answer into a note she answers from.
 * What Bharti knows: the team's own notes (question, answer, a page), on or off, edited, removed.
 *                   She also answers from the website's own summary (/llms.txt) and the booth
 *                   sizes, which change with the site, not here.
 * To review:        Bharti learns (19 Dec 2026). Every 36 hours Claude reads the new questions,
 *                   checks her answers against the website and the notes, and drafts what she
 *                   should say. Each draft is approved (as written or edited), or rejected,
 *                   here. Nothing reaches visitors before that. Server: /api/admin/bharti/review.
 * Try Bharti:       ask as a visitor would, or as on WhatsApp; kept apart from the numbers.
 * Settings:         on the website, in the app, answering on WhatsApp by herself; her first
 *                   words, the suggestion buttons, the WhatsApp number, her picture.
 * Live chats:       a person from the team, in the chat. Visitors who tapped "Chat with a
 *                   person" (longest waiting first), chats a team member is answering, and
 *                   chats with Bharti going on now, which anyone on the team can join. While
 *                   this tab is open its user is "at the desk": the visitor is told someone
 *                   will reply. What is typed here appears in the visitor's chat under the
 *                   team member's first name; Bharti stays quiet in it until "Hand back to
 *                   Bharti", or 30 minutes after the team's last message. The list and the
 *                   open chat are fetched every few seconds; the reply box is never redrawn.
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
  var LV = null;         // GET /api/admin/bharti/live: { chats, waiting, unread, me }
  var talk = null;       // the chat open on Live chats: GET /api/admin/bharti/chat/:chat
  var draft = '';        // the reply being written, kept across redraws
  var liveTimer = 0, liveBusy = false, alerted = 0, baseTitle = '';
  var RV = null;         // GET /api/admin/bharti/review: { ready, state, secret, notify, overdue, problem, waiting, decided }
  var rvEdit = {};       // the review drafts being edited, by id, kept across redraws
  var rvBusy = 0;        // the draft being approved or rejected now
  var rvTest = {};       // "Test this draft", by draft id: { busy } while asking, { out } with the answer
  var rvFirst = true;    // the first load of this screen: it opens on To review when drafts are waiting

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
  var SURFACE = { site: 'Website', app: 'App', whatsapp: 'WhatsApp', try: 'Admin test', team: 'Team' };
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
      var both = await Promise.all([
        opts.api.get('/api/admin/bharti?view=' + encodeURIComponent(view) + (q ? '&q=' + encodeURIComponent(q) : '')),
        opts.api.get('/api/admin/bharti/review').catch(function () { return RV; })
      ]);
      D = both[0]; RV = both[1] || RV;
      // The number beside "Bharti" on the Admin sidebar follows what this screen just read.
      if (rvFirst && tab === 'questions' && RV && (RV.waiting || []).length) tab = 'review';
      rvFirst = false;
      if (RV && opts.onCount) { try { opts.onCount((RV.waiting || []).length, RV.problem ? 'problem' : RV.overdue ? 'late' : ''); } catch (err) { /* the screen works without it */ } }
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
    var pic = s.face && s.face !== 'none' ? String(s.face) : '';
    html += '<div class="bhd-card"><div class="bhd-head">' + (pic ? '<img class="bhd-face" src="' + esc(pic) + '" alt="" width="56" height="56">' : '<span class="bhd-face" aria-hidden="true">B</span>') + '<div><h2>Bharti</h2>'
      + '<p>The AI assistant of Bharat AI Innovation. She answers on the website and in the app from the team&rsquo;s notes below, the website&rsquo;s own summary and the booth sizes; she takes leads for the Inquiries desk; and a chat can carry on to our WhatsApp.</p></div></div>'
      + '<p class="bhd-status">'
      + sw('site', 'On the website', s.site) + sw('app', 'In the app', s.app) + sw('whatsapp', 'Answers on WhatsApp by herself', s.whatsapp) + sw('live', 'Chat with a person', s.live !== false)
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
    var waiting = LV ? (LV.chats || []).filter(function (x) { return x.state === 'waiting' || x.unread; }).length : 0;
    html += '<div class="bhd-tabs" role="tablist">' + [['live', 'Live chats'], ['review', 'To review'], ['questions', 'Questions'], ['knows', 'What Bharti knows'], ['try', 'Try Bharti'], ['settings', 'Settings']].map(function (t) {
      return '<button type="button" role="tab" class="bhd-tab' + (tab === t[0] ? ' bhd-tab-on' : '') + '" aria-selected="' + (tab === t[0]) + '" data-tab="' + t[0] + '">' + t[1]
        + (t[0] === 'live' ? '<span class="bhd-count" data-live-count' + (waiting ? '' : ' hidden') + '>' + num(waiting) + '</span>' : '')
        + (t[0] === 'review' && RV && (RV.waiting || []).length ? '<span class="bhd-count bhd-count-review">' + num(RV.waiting.length) + '</span>' : '') + '</button>';
    }).join('') + '</div>';
    if (tab === 'live') html += drawLive();
    else if (tab === 'review') html += drawReview();
    else if (tab === 'questions') html += drawQuestions();
    else if (tab === 'knows') html += drawKnows();
    else if (tab === 'try') html += drawTry();
    else html += drawSettings();
    html += '</div>';
    host.innerHTML = html;
    var box = host.querySelector('[data-form="reply"] textarea');
    if (box) { box.value = draft; }
    livePoll(tab === 'live' ? 400 : 8000);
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
    out += '<ol class="bhd-thread">' + thread(c.messages) + '</ol>';
    if (c.can_reply) out += '<div class="bhd-acts"><button type="button" class="bhd-btn" data-talk="' + esc(c.chat) + '">Answer in this chat</button></div>';
    out += '</div>';
    return out;
  }
  function thread(list) {
    return (list || []).map(function (m) {
      var at = esc(when(m.created_at));
      if (m.intent === 'wait') return '<li class="bhd-ev"><span>' + at + '</span>Asked for a person from the team</li>';
      if (m.intent === 'handback') return '<li class="bhd-ev"><span>' + at + '</span>' + (m.by === 'visitor' ? 'They went back to Bharti' : esc(m.answer || 'Handed back to Bharti')) + '</li>';
      if (m.intent === 'team') return '<li><p class="bhd-team"><span>' + esc(m.by || 'The team') + ' &middot; ' + at + '</span>' + esc(m.answer || '') + '</p></li>';
      var who = m.intent === 'lead' ? 'Lead' : SURFACE[m.surface] || m.surface;
      if (m.intent === 'live') return '<li><p class="bhd-them"><span>' + esc(who) + ' &middot; ' + at + ' &middot; to the team</span>' + esc(m.question) + '</p></li>';
      return '<li><p class="bhd-them"><span>' + esc(who) + ' &middot; ' + at + '</span>' + esc(m.question) + '</p><p class="bhd-her"><span>Bharti</span>' + esc(m.answer || '') + '</p></li>';
    }).join('');
  }

  // ---------- Live chats ----------
  var STATE = { waiting: 'Waiting for the team', team: 'With the team', bot: 'Talking to Bharti' };
  function drawLive() {
    var s = (D && D.settings) || {};
    var out = '<div class="bhd-card"><h3>Live chats</h3>'
      + '<p class="bhd-note">While this tab is open you are at the desk: someone who taps &ldquo;Chat with a person&rdquo; is told a person will reply in a few minutes. With nobody at the desk they are offered the form and WhatsApp, and their request waits here. What you type appears in their chat under your first name, and Bharti stays quiet in it until you hand it back, or 30 minutes after your last message.</p>'
      + (s.live === false ? '<p class="bhd-warn">&ldquo;Chat with a person&rdquo; is switched off above, so visitors are not offered it. You can still join a chat below.</p>' : '')
      + (w.Notification && w.Notification.permission === 'default' ? '<div class="bhd-acts"><button type="button" class="bhd-btn bhd-ghost" data-notify="1">Tell me on this computer when someone asks</button></div>' : '')
      + '<div data-live-list>' + liveList() + '</div></div>';
    if (talk) out += drawTalk();
    return out;
  }
  function liveList() {
    if (!LV) return '<p class="bhd-note">Loading...</p>';
    var list = LV.chats || [];
    if (!list.length) return '<p class="bhd-note">Nobody is chatting right now. Chats from the last 20 minutes, and anyone who asks for a person, show here.</p>';
    return '<ul class="bhd-list">' + list.map(function (x) {
      var st = x.state === 'waiting' ? chip('Waiting ' + (x.waited_minutes ? x.waited_minutes + ' min' : 'now'), 'bad')
        : x.state === 'team' ? chip('With ' + (x.agent || 'the team'), 'good') : chip(STATE.bot, 'muted');
      return '<li class="bhd-row' + (talk && talk.chat === x.chat ? ' bhd-row-on' : '') + '"><div class="bhd-row-head">' + st + chip(SURFACE[x.surface] || x.surface, 'muted')
        + (x.unread && x.state === 'team' ? chip('New message', 'sale') : '') + (x.wa_linked ? chip('Also on WhatsApp', 'wa') : '')
        + '<span class="bhd-when">' + esc(x.chat) + ' &middot; ' + esc(when(x.last_at)) + (x.page ? ' &middot; ' + esc(x.page) : '') + '</span></div>'
        + (x.last_text ? '<p class="bhd-q">' + esc(x.last_text) + '</p>' : '')
        + '<div class="bhd-acts"><button type="button" class="bhd-btn' + (x.state !== 'bot' ? ' bhd-primary' : '') + '" data-talk="' + esc(x.chat) + '">' + (x.state === 'waiting' ? 'Answer' : x.state === 'team' ? 'Open' : 'Join this chat') + '</button></div></li>';
    }).join('') + '</ul>';
  }
  function talkState() {
    var lv = talk && talk.live ? talk.live : { state: 'bot' };
    return lv.state === 'team' ? (lv.agent ? lv.agent + ' is answering. Bharti is quiet.' : 'The team is answering. Bharti is quiet.')
      : lv.state === 'waiting' ? 'They asked for a person and are waiting. Your first message tells them someone is here.'
      : 'Bharti is answering. Write here and she steps aside for 30 minutes.';
  }
  function drawTalk() {
    var me = (LV && LV.me) || '';
    return '<div class="bhd-card bhd-chat" id="bhd-talk"><div class="bhd-chat-head"><h3>Chat ' + esc(talk.chat) + '</h3><button type="button" class="bhd-btn bhd-ghost" data-talk-close="1">Close</button></div>'
      + '<p class="bhd-sub" data-talk-state>' + esc(talkState()) + '</p>'
      + (talk.wa_linked ? '<p class="bhd-note">This chat also carried on to WhatsApp from ' + esc(talk.wa_number) + '. Messages there are in Admin &rarr; WhatsApp.</p>' : '')
      + '<ol class="bhd-thread" data-talk-thread>' + thread(talk.messages) + '</ol>'
      + (talk.can_reply === false ? '<p class="bhd-warn">This chat is only on WhatsApp. Answer it in Admin &rarr; WhatsApp.</p>'
        : '<form class="bhd-form" data-form="reply"><label>' + (me ? 'Your reply, shown as ' + esc(me) + ', Bharat AI Innovation team' : 'Your reply, shown as Bharat AI Innovation team. Add your name at the top so they see who is answering.') + '<textarea name="text" maxlength="1000" rows="3" placeholder="Type your reply. Enter sends; Shift+Enter starts a new line."></textarea></label>'
          + '<div class="bhd-acts"><button type="submit" class="bhd-btn bhd-primary">Send</button>'
          + '<button type="button" class="bhd-btn bhd-ghost" data-handback="1">Hand back to Bharti</button></div></form>')
      + '</div>';
  }
  // The list and the open chat, every few seconds; only their own parts of the page change.
  function shown() { return !!(host && host.isConnected && host.offsetParent !== null); }
  function livePoll(ms) {
    clearTimeout(liveTimer);
    liveTimer = setTimeout(liveTick, ms);
  }
  async function liveTick() {
    if (!shown() || !D || !D.ready) { livePoll(15000); return; }
    if (liveBusy) { livePoll(2000); return; }
    liveBusy = true;
    var onTab = tab === 'live';
    try {
      LV = await opts.api.get('/api/admin/bharti/live' + (onTab ? '' : '?away=1'));
      if (onTab && talk) talk = await opts.api.get('/api/admin/bharti/chat/' + encodeURIComponent(talk.chat));
    } catch (err) { /* the next tick tries again */ }
    liveBusy = false;
    paintLive();
    livePoll(onTab ? (document.hidden ? 10000 : 4000) : 30000);
  }
  function paintLive() {
    if (!host || !LV) return;
    var n = (LV.chats || []).filter(function (x) { return x.state === 'waiting' || x.unread; }).length;
    var c = host.querySelector('[data-live-count]');
    if (c) { c.hidden = !n; c.textContent = num(n); }
    if (!baseTitle) baseTitle = document.title.replace(/^\(\d+\) /, '');
    document.title = (n ? '(' + n + ') ' : '') + baseTitle;
    if (n > alerted) {
      toast(n === 1 ? 'Someone is waiting for the team in the Bharti chat.' : n + ' chats are waiting for the team in Bharti.', 'info');
      try { if (w.Notification && w.Notification.permission === 'granted' && document.hidden) new w.Notification('Bharti: someone is waiting', { body: 'A visitor wants a person from the team. Open Admin \u2192 Bharti \u2192 Live chats.', tag: 'bharti-live' }); } catch (e) { /* the toast is enough */ }
    }
    alerted = n;
    if (tab !== 'live') return;
    var list = host.querySelector('[data-live-list]');
    if (list) list.innerHTML = liveList();
    if (talk) {
      var th = host.querySelector('[data-talk-thread]');
      if (th) {
        var end = th.scrollHeight - th.scrollTop - th.clientHeight < 40;
        th.innerHTML = thread(talk.messages);
        if (end) th.scrollTop = th.scrollHeight;
      }
      var st = host.querySelector('[data-talk-state]');
      if (st) st.textContent = talkState();
    }
  }
  async function openTalk(code) {
    try { talk = await opts.api.get('/api/admin/bharti/chat/' + encodeURIComponent(code)); }
    catch (err) { toast(err && err.message ? err.message : 'That chat did not load.', 'error'); return; }
    if (!talk || talk.error) { toast((talk && talk.error) || 'That chat did not load.', 'error'); talk = null; return; }
    tab = 'live'; chat = null; draft = '';
    draw();
    var th = host.querySelector('[data-talk-thread]'); if (th) th.scrollTop = th.scrollHeight;
    var el = host.querySelector('#bhd-talk'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'start', behavior: 'smooth' });
    var box = host.querySelector('[data-form="reply"] textarea'); if (box) box.focus({ preventScroll: true });
  }
  async function sendReply(f) {
    var box = f.querySelector('textarea'), btn = f.querySelector('button[type=submit]');
    var text = String(box.value || '').trim();
    if (!text) { toast('Write the message first.', 'error'); box.focus(); return; }
    btn.disabled = true; btn.textContent = 'Sending...';
    var r = null;
    try { r = await opts.api.post('/api/admin/bharti/chat/' + encodeURIComponent(talk.chat) + '/reply', { text: text }); }
    catch (err) { r = { error: err && err.message ? err.message : 'That was not sent.' }; }
    btn.disabled = false; btn.textContent = 'Send';
    if (!r || r.error) { toast((r && r.error) || 'That was not sent.', 'error'); return; }
    draft = ''; box.value = ''; box.focus();
    livePoll(50);
  }

  // ---------- To review (Bharti learns) ----------
  var KIND = { 'new': ['New note', 'good'], fix: ['Change a note', 'sale'], off: ['Switch a note off', 'bad'] };
  // What changed between a note and the new wording Claude drafted for it, word by word
  // (the longest run of words both keep; the rest is shown as taken out or put in).
  function wordDiff(was, now) {
    var a = String(was || '').split(/\s+/).filter(Boolean), b = String(now || '').split(/\s+/).filter(Boolean);
    if (a.length > 400 || b.length > 400) return '';
    var n = a.length, m = b.length, i, j, L = [];
    for (i = 0; i <= n; i++) { L.push(new Array(m + 1).fill(0)); }
    for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    var out = [], changed = false;
    i = 0; j = 0;
    while (i < n || j < m) {
      if (i < n && j < m && a[i] === b[j]) { out.push(esc(a[i])); i++; j++; }
      else if (j < m && (i >= n || L[i][j + 1] >= L[i + 1][j])) { out.push('<ins>' + esc(b[j]) + '</ins>'); j++; changed = true; }
      else { out.push('<del>' + esc(a[i]) + '</del>'); i++; changed = true; }
    }
    return changed ? out.join(' ').replace(/<\/del> <del>/g, ' ').replace(/<\/ins> <ins>/g, ' ') : '';
  }
  function waited(h) { h = Number(h || 0); return h >= 48 ? 'waiting ' + Math.floor(h / 24) + ' days' : h >= 2 ? 'waiting ' + h + ' hours' : ''; }
  function isoWhen(s) { return when(String(s || '').replace('T', ' ').replace(/\.\d+Z$/, '')); }

  function drawReview() {
    var st = (RV && RV.state) || {};
    var every = (RV && RV.every_hours) || 36;
    var out = '<div class="bhd-card"><h3>Bharti learns</h3>'
      + '<p class="bhd-note">Every ' + every + ' hours Claude reads the questions Bharti was asked since the last review: the ones she could not answer, the thumbs down, answers that were wrong or too thin, and the chats a team member answered. It checks them against the live website and the team&rsquo;s notes, and drafts the answer she should give. Nothing changes for visitors until you approve a draft here. Change the words first if you like.</p>';
    if (!RV) out += '<p class="bhd-note">Loading...</p>';
    else if (!RV.ready) out += '<p class="bhd-warn">The review table is not in the database yet. Run this once:</p><pre class="bhd-code">' + esc(RV.command || '') + '</pre>';
    if (RV && !RV.secret) out += '<p class="bhd-warn">Claude cannot reach Bharti yet: the site has no BHARTI_REVIEW_SECRET.</p>';
    if (RV && RV.problem) out += '<p class="bhd-warn" data-review-problem>The last review did not finish (' + esc(isoWhen(RV.problem.at)) + '): ' + esc(RV.problem.text) + '</p>';
    if (RV && RV.overdue) out += '<p class="bhd-warn" data-review-overdue>No review has finished for ' + num(Math.floor(Number(RV.hours_since || 0) / 24)) + ' days. It runs on the organiser&rsquo;s PC (the Windows task &ldquo;Bharti learns&rdquo;): check that the PC is on and that Claude is signed in there.</p>';
    if (st.last_run_at) out += '<p class="bhd-sub">Last review: ' + esc(isoWhen(st.last_run_at)) + ' &middot; read up to question #' + num(st.reviewed_to) + ' &middot; ' + num(st.last_count) + ' draft' + (st.last_count === 1 ? '' : 's') + '</p>'
      + (st.last_summary ? '<p class="bhd-a bhd-summary">' + esc(st.last_summary) + '</p>' : '');
    else if (RV && RV.ready) out += '<p class="bhd-sub">No review has run yet.</p>';
    var hist = (st.history || []).slice(1);
    if (hist.length) {
      out += '<details class="bhd-hist"><summary class="bhd-sum">Earlier reviews (' + num(hist.length) + ')</summary><ul class="bhd-list">' + hist.map(function (h) {
        return '<li class="bhd-row"><p class="bhd-sub">' + esc(isoWhen(h.at)) + (h.read ? ' &middot; ' + num(h.read) + ' question' + (h.read === 1 ? '' : 's') + ' read' : '') + ' &middot; ' + num(h.added) + ' draft' + (h.added === 1 ? '' : 's') + '</p>'
          + (h.summary ? '<p class="bhd-a bhd-summary">' + esc(h.summary) + '</p>' : '') + '</li>';
      }).join('') + '</ul></details>';
    }
    var nt = (RV && RV.notify) || {};
    out += '<form class="bhd-form bhd-inline" data-form="review-email"><label>Email me when drafts are waiting<input name="email" type="email" maxlength="160" value="' + esc(st.email || '') + '" placeholder="you@aegis.edu.in"></label>'
      + '<button type="submit" class="bhd-btn bhd-ghost">Save</button></form>'
      + '<p class="bhd-sub" data-review-notify>' + (st.email ? 'Notes go to ' + esc(st.email) + '.'
        : nt.to ? 'No email is saved here, so notes go to the enquiries inbox, ' + esc(nt.to) + '.'
        : 'No email is saved and no enquiries inbox is set, so nobody is told when drafts are waiting.')
      + ' A reminder goes when drafts have waited two days, and a note if a review is late or does not finish.</p></div>';
    var list = (RV && RV.waiting) || [];
    out += '<div class="bhd-card"><h3>Waiting for you (' + num(list.length) + ')</h3>';
    if (!list.length) out += '<p class="bhd-note">Nothing to review. The next review will put its drafts here.</p>';
    else {
      if (RV && RV.numbers_checked === false) out += '<p class="bhd-warn">The website summary could not be read just now, so the numbers in these drafts are not checked. Open this tab again in a minute.</p>';
      out += '<p class="bhd-sub">The one that has waited longest is first.</p><ul class="bhd-list">' + list.map(reviewRow).join('') + '</ul>';
    }
    out += '</div>';
    var done = (RV && RV.decided) || [];
    if (done.length) {
      out += '<div class="bhd-card"><details><summary class="bhd-sum">Decided (' + num(done.length) + ')</summary><ul class="bhd-list bhd-decided">' + done.map(function (x) {
        var k = KIND[x.kind] || KIND['new'];
        return '<li class="bhd-row"><div class="bhd-row-head">' + (x.status === 'approved' ? chip('Approved', 'good') : chip('Rejected', 'muted')) + chip(k[0], 'muted')
          + '<span class="bhd-when">' + esc(when(x.decided_at)) + (x.decided_by ? ' &middot; ' + esc(x.decided_by) : '') + (x.decided_note ? ' &middot; ' + esc(x.decided_note) : '') + '</span></div>'
          + '<p class="bhd-q">' + esc(x.question) + '</p>' + (x.answer ? '<p class="bhd-a">' + esc(x.answer) + '</p>' : '') + '</li>';
      }).join('') + '</ul></details></div>';
    }
    return out;
  }
  function reviewRow(x) {
    var k = KIND[x.kind] || KIND['new'];
    var e = rvEdit[x.id] || {};
    var qv = e.question != null ? e.question : x.question, av = e.answer != null ? e.answer : x.answer, lv = e.link != null ? e.link : (x.link || '');
    var fill = /\[FILL\b[^\]]*\]/i.test(av);
    var late = waited(x.waited_hours);
    var out = '<li class="bhd-row bhd-draft" data-draft="' + x.id + '"><div class="bhd-row-head">' + chip(k[0], k[1]) + (Number(x.waited_hours || 0) >= 48 ? chip(late, 'bad') : '')
      + '<span class="bhd-when">Drafted ' + esc(when(x.created_at)) + (late && Number(x.waited_hours || 0) < 48 ? ' &middot; ' + esc(late) : '') + '</span></div>';
    if (x.reason) out += '<p class="bhd-why">' + esc(x.reason) + '</p>';
    if ((x.asked || []).length) {
      out += '<p class="bhd-label">What people asked</p><ul class="bhd-asked">' + x.asked.map(function (m) {
        return '<li><p class="bhd-q">' + esc(m.question) + ' ' + (m.answered ? '' : chip('Could not answer', 'bad')) + (m.helpful === -1 ? chip('Did not help', 'bad') : '') + '</p>'
          + (m.answer ? '<p class="bhd-a"><span>Bharti said:</span> ' + esc(m.answer) + '</p>' : '')
          + '<button type="button" class="bhd-link" data-chat="' + esc(m.chat) + '">The whole chat</button></li>';
      }).join('') + '</ul>';
    }
    if (x.kind !== 'new' && x.note_question) {
      out += '<p class="bhd-label">The note now' + (x.note_active ? '' : ' (switched off)') + '</p><div class="bhd-now"><p class="bhd-q">' + esc(x.note_question) + '</p><p class="bhd-a">' + esc(x.note_answer || '') + '</p></div>';
      if (x.note_changed) out += '<p class="bhd-warn" data-review-stale>This note was changed' + (x.note_updated_by ? ' by ' + esc(x.note_updated_by) : '') + ' on ' + esc(when(x.note_updated_at)) + ', after Claude drafted this. Approving replaces those newer words, so read the note above first.</p>';
      if (x.kind === 'fix' && !x.note_active) out += '<p class="bhd-sub" data-review-offnote>This note is switched off. Approving changes its words and leaves it off; switch it on in What Bharti knows when you want her to use it.</p>';
    }
    if (x.kind === 'off') {
      out += '<div class="bhd-acts"><button type="button" class="bhd-btn bhd-primary" data-review-off="' + x.id + '"' + (rvBusy ? ' disabled' : '') + '>Switch the note off</button>'
        + '<button type="button" class="bhd-btn bhd-ghost" data-review-reject="' + x.id + '"' + (rvBusy ? ' disabled' : '') + '>Keep the note, reject</button></div>';
      out += reviewTestBox(x);
    } else {
      var diff = x.kind === 'fix' ? wordDiff(x.note_answer, x.answer) : '';
      if (diff) out += '<p class="bhd-label">What changes in the answer</p><p class="bhd-a bhd-diff">' + diff + '</p>';
      out += '<p class="bhd-label">' + (x.kind === 'fix' ? 'Claude&rsquo;s new wording' : 'Claude&rsquo;s draft') + '</p>'
        + '<form class="bhd-form" data-form="review" data-id="' + x.id + '">'
        + '<label>The question<input name="question" maxlength="300" required value="' + esc(qv) + '"></label>'
        + '<label>Bharti&rsquo;s answer<textarea name="answer" maxlength="1200" required' + (fill ? ' class="bhd-fill"' : '') + '>' + esc(av) + '</textarea></label>'
        + (fill || x.needs_fact ? '<p class="bhd-warn">' + esc(x.needs_fact || 'Write the missing fact where it says [FILL].') + (fill ? ' Approve works once no [FILL] is left.' : '') + '</p>' : '')
        + ((x.unverified || []).length ? '<p class="bhd-warn" data-review-numbers>Check ' + (x.unverified.length === 1 ? 'this number' : 'these numbers') + ' yourself: <b>' + x.unverified.map(esc).join(', ') + '</b>. '
          + (x.unverified.length === 1 ? 'It is' : 'They are') + ' not on the website summary or in the notes, and Bharti repeats any number a note holds.</p>' : '')
        + '<label>A page to point to (optional)<input name="link" maxlength="200" value="' + esc(lv) + '"></label>'
        + ((x.sources || []).length ? '<p class="bhd-sub">Checked against: ' + x.sources.map(esc).join(' &middot; ') + '</p>' : '')
        + '<div class="bhd-acts"><button type="submit" class="bhd-btn bhd-primary"' + (rvBusy ? ' disabled' : '') + '>' + (x.kind === 'fix' ? 'Approve the change' : 'Approve, Bharti answers from it') + '</button>'
        + '<button type="button" class="bhd-btn bhd-ghost" data-review-reject="' + x.id + '"' + (rvBusy ? ' disabled' : '') + '>Reject</button></div></form>';
      out += reviewTestBox(x);
    }
    return out + '</li>';
  }
  // "Test this draft" (24 Dec 2026): ask Bharti one question as she is today and as she would be
  // with this draft approved, side by side. The words tested are the ones in the boxes above,
  // edited or not. Nothing is saved. The box sits outside the approve form on purpose, so the
  // Enter key in it runs the test and can never approve.
  function reviewTestQ(x) {
    var e = rvEdit[x.id] || {};
    var first = (x.asked || [])[0];
    return e.testq != null ? e.testq : (first && first.question ? first.question : (x.kind === 'off' ? x.note_question : x.question) || '');
  }
  function reviewTestSide(label, r) {
    return '<div class="bhd-side"><p class="bhd-label">' + esc(label) + ' ' + (r.answered ? chip('Answered', 'good') : chip('Could not answer', 'bad')) + '</p>'
      + '<p class="bhd-a">' + esc(r.answer || '') + '</p>'
      + ((r.found || []).length ? '<ul class="bhd-found">' + r.found.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' : '')
      + (r.answered || !WHY[r.why] ? '' : '<p class="bhd-sub">' + esc(WHY[r.why]) + '</p>') + '</div>';
  }
  function reviewTestBox(x) {
    var t = rvTest[x.id] || {};
    var off = x.kind === 'off';
    var out = '<div class="bhd-testbox" data-test-box="' + x.id + '"><div class="bhd-form bhd-inline">'
      + '<label>' + (off ? 'Test it first: what would she say without this note?' : 'Test it first: ask as a visitor would') + '<input name="testq" maxlength="500" value="' + esc(reviewTestQ(x)) + '"></label>'
      + '<button type="button" class="bhd-btn bhd-ghost" data-review-test="' + x.id + '"' + (t.busy ? ' disabled' : '') + '>' + (t.busy ? 'Asking Bharti...' : off ? 'Test without the note' : 'Test this draft') + '</button></div>'
      + '<p class="bhd-sub">Asks Bharti twice: as she is today, and ' + (off ? 'with this note switched off' : 'with the draft above as it reads now') + '. Nothing is saved.</p>';
    var r = t.out;
    if (r && r.now && r.draft) {
      var d = r.draft, verdict = '';
      if (off) {
        if (r.note_was_used === false) verdict = '<p class="bhd-sub" data-test-verdict="unused">She does not read this note for that question today, so switching it off changes little here. Try a question the note is about.</p>';
        else if (!d.answered && r.now.answered) verdict = '<p class="bhd-warn" data-test-verdict="gap">Without the note she cannot answer this question. Keep the note, or make sure another note covers it.</p>';
      } else if (d.picked === null) verdict = '<p class="bhd-sub" data-test-verdict="fixed">She answers this question with fixed words, so no note changes it. Try another question.</p>';
      else if (!d.picked) verdict = '<p class="bhd-warn" data-test-verdict="unpicked">She did not pick this draft for that question, so approving it would not change this answer. Word the draft&rsquo;s question closer to how people ask, then test again.</p>';
      else if (!d.answered) verdict = '<p class="bhd-warn" data-test-verdict="held">She read the draft but still did not answer. ' + esc(WHY[d.why] || '') + '</p>';
      else if (d.cited) verdict = '<p class="bhd-sub" data-test-verdict="used">' + chip('Used this draft', 'good') + ' Her answer comes from it.</p>';
      else verdict = '<p class="bhd-sub" data-test-verdict="read">She read the draft but answered from something else. Read her answer to see that it says what you want.</p>';
      if (r.now.answer === d.answer) verdict += '<p class="bhd-sub" data-test-same>The answer is the same both ways.</p>';
      if (r.note_off) verdict += '<p class="bhd-sub">This note is switched off. The test shows what she would say once it is switched on.</p>';
      out += '<div class="bhd-try" data-test-out="' + x.id + '"><p class="bhd-q">' + esc(r.q) + '</p><div class="bhd-two">'
        + reviewTestSide('Today', r.now) + reviewTestSide(off ? 'Without the note' : 'With this draft', d) + '</div>' + verdict
        + (r.ai ? '' : '<p class="bhd-warn">Workers AI is not connected here, so these are not her real answers.</p>') + '</div>';
    }
    return out + '</div>';
  }
  async function reviewTest(id) {
    var x = ((RV && RV.waiting) || []).filter(function (s) { return s.id === id; })[0];
    if (!x || (rvTest[id] && rvTest[id].busy)) return;
    var e = rvEdit[id] || {};
    var tq = String(reviewTestQ(x) || '').trim();
    if (tq.length < 2) { toast('Type a question to test with.', 'error'); return; }
    var body = { q: tq };
    if (x.kind !== 'off') {
      body.question = e.question != null ? e.question : x.question;
      body.answer = e.answer != null ? e.answer : x.answer;
      body.link = e.link != null ? e.link : (x.link || '');
      if (/\[FILL\b[^\]]*\]/i.test(body.answer)) { toast('The answer still says [FILL]. Write the missing fact in first, then test it.', 'error'); return; }
    }
    rvTest[id] = { busy: true }; draw();
    try {
      var r = await opts.api.post('/api/admin/bharti/review/' + id + '/test', body);
      if (r && r.error) { toast(r.error, 'error'); delete rvTest[id]; }
      else rvTest[id] = { out: r };
    } catch (err) { toast(err && err.message ? err.message : 'Bharti did not answer.', 'error'); delete rvTest[id]; }
    draw();
  }
  // The server asks a second time before two kinds of approval (a note changed after its draft
  // was written; a number no source holds). The question is put to the person, and a yes sends
  // the same approval again with the matching flag.
  async function reviewDecide(id, path, body, msg) {
    rvBusy = id; draw();
    body = body || {};
    try {
      for (var turn = 0; turn < 3; turn++) {
        var r = await opts.api.post('/api/admin/bharti/review/' + id + '/' + path, body);
        if (r && r.confirm === 'stale') {
          if (!w.confirm((r.error || 'This note was changed after the draft was written.') + '\n\nThe note now says:\n' + String((r.note && r.note.answer) || '').slice(0, 400) + '\n\nReplace it with this draft?')) { rvBusy = 0; load(); return; }
          body.stale_ok = true; continue;
        }
        if (r && r.confirm === 'numbers') {
          if (!w.confirm((r.error || 'Some numbers could not be checked.') + '\n\nApprove anyway?')) { rvBusy = 0; draw(); return; }
          body.numbers_ok = true; continue;
        }
        if (r && r.error) { toast(r.error, 'error'); rvBusy = 0; draw(); return; }
        delete rvEdit[id];
        toast(r && r.kind === 'fix' && r.active === 0 ? 'Approved. The note is still switched off.' : msg);
        break;
      }
    } catch (err) { toast(err && err.message ? err.message : 'Not saved.', 'error'); }
    rvBusy = 0; load();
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
      + '<label>Her picture: a file on this site<input name="face" value="' + esc(s.face || '') + '" placeholder="/images/bharti/bharti-192.webp"></label>'
      + '<p class="bhd-note">Empty: her caricature, with the logo&rsquo;s mark behind her. The word none: a saffron badge with her initial. A square picture works best; it is shown in a circle.</p>'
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
    var t = e.target.closest ? e.target.closest('[data-tab],[data-view],[data-chat],[data-chat-close],[data-teach],[data-teach-try],[data-note-edit],[data-note-toggle],[data-note-del],[data-note-cancel],[data-try-new],[data-talk],[data-talk-close],[data-handback],[data-notify],[data-review-reject],[data-review-off],[data-review-test]') : null;
    if (!t) return;
    if (t.hasAttribute('data-review-test')) { reviewTest(Number(t.getAttribute('data-review-test'))); return; }
    if (t.hasAttribute('data-talk')) { openTalk(t.getAttribute('data-talk')); return; }
    if (t.hasAttribute('data-review-reject')) {
      var rid = Number(t.getAttribute('data-review-reject'));
      var why = w.prompt('Reject this draft? Claude will not propose it again.\n\nWhy (optional, Claude reads this next time):', '');
      if (why === null) return;
      reviewDecide(rid, 'reject', { why: why }, 'Rejected.');
      return;
    }
    if (t.hasAttribute('data-review-off')) {
      if (!w.confirm('Switch this note off? Bharti stops answering from it.')) return;
      reviewDecide(Number(t.getAttribute('data-review-off')), 'approve', {}, 'Switched off. Bharti no longer answers from it.');
      return;
    }
    if (t.hasAttribute('data-talk-close')) { talk = null; draft = ''; draw(); return; }
    if (t.hasAttribute('data-notify')) { try { w.Notification.requestPermission().then(function () { draw(); }); } catch (err) { /* not offered here */ } return; }
    if (t.hasAttribute('data-handback') && talk) {
      opts.api.post('/api/admin/bharti/chat/' + encodeURIComponent(talk.chat) + '/handback', {}).then(function (r) {
        if (r && r.error) { toast(r.error, 'error'); return; }
        toast('Handed back. Bharti answers in this chat again.'); livePoll(50);
      }).catch(function (err) { toast(err.message || 'Not handed back.', 'error'); });
      return;
    }
    if (t.hasAttribute('data-tab')) { tab = t.getAttribute('data-tab'); draw(); return; }
    if (t.hasAttribute('data-view')) { view = t.getAttribute('data-view'); tab = 'questions'; chat = null; load(); return; }
    if (t.hasAttribute('data-chat')) { if (tab === 'review') tab = 'questions'; openChat(t.getAttribute('data-chat')); return; }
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
    if (key === 'live' && !on && !w.confirm('Visitors will no longer be offered "Chat with a person". The team can still join a chat from Live chats. Switch it off?')) { t.checked = true; return; }
    if (key === 'whatsapp' && on && !w.confirm('Bharti will answer people on our WhatsApp number by herself, from what she knows, until someone on the team writes to them. Switch it on?')) { t.checked = false; return; }
    var patch = {}; patch[key] = on;
    saveSettings(patch, (key === 'site' ? 'On the website: ' : key === 'app' ? 'In the app: ' : key === 'live' ? 'Chat with a person: ' : 'Answers on WhatsApp: ') + (on ? 'on.' : 'off.'));
  }
  async function onSubmit(e) {
    var f = e.target;
    var kind = f.getAttribute && f.getAttribute('data-form');
    if (!kind) return;
    e.preventDefault();
    var val = function (n) { var x = f.elements.namedItem(n); return x ? String(x.value || '').trim() : ''; };
    if (kind === 'reply') { if (talk) sendReply(f); return; }
    if (kind === 'review') {
      var did = Number(f.getAttribute('data-id'));
      var ans = val('answer');
      if (/\[FILL\b[^\]]*\]/i.test(ans)) { toast('The answer still says [FILL]. Write the missing fact in first.', 'error'); var fa = f.elements.namedItem('answer'); if (fa) fa.focus(); return; }
      reviewDecide(did, 'approve', { question: val('question'), answer: ans, link: val('link') }, 'Approved. Bharti answers from it now.');
      return;
    }
    if (kind === 'review-email') {
      try {
        var er = await opts.api.put('/api/admin/bharti/review/settings', { email: val('email') });
        if (er && er.error) { toast(er.error, 'error'); return; }
        toast(er.email ? 'Saved. A note goes to ' + er.email + ' when drafts are waiting.' : er.notify && er.notify.to ? 'Saved. Notes go to the enquiries inbox, ' + er.notify.to + '.' : 'Saved. No email.');
        load();
      } catch (err) { toast(err && err.message ? err.message : 'Not saved.', 'error'); }
      return;
    }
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
        host.addEventListener('input', function (e) {
          if (!e.target || !e.target.closest) return;
          if (e.target.closest('[data-form="reply"]')) draft = e.target.value;
          var rf = e.target.closest('[data-form="review"]');
          if (rf && e.target.name) {
            var rk = Number(rf.getAttribute('data-id')); rvEdit[rk] = rvEdit[rk] || {}; rvEdit[rk][e.target.name] = e.target.value;
            // The words changed, so a test of the old words is taken off the screen.
            if (rvTest[rk] && rvTest[rk].out) { delete rvTest[rk]; var old = host.querySelector('[data-test-out="' + rk + '"]'); if (old) old.remove(); }
          }
          var tb = e.target.name === 'testq' ? e.target.closest('[data-test-box]') : null;
          if (tb) { var tk = Number(tb.getAttribute('data-test-box')); rvEdit[tk] = rvEdit[tk] || {}; rvEdit[tk].testq = e.target.value; }
        });
        host.addEventListener('keydown', function (e) {
          var f = e.target && e.target.closest ? e.target.closest('[data-form="reply"]') : null;
          if (f && e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (talk) sendReply(f); }
          var tb = e.target && e.target.name === 'testq' && e.target.closest ? e.target.closest('[data-test-box]') : null;
          if (tb && e.key === 'Enter' && !e.isComposing) { e.preventDefault(); reviewTest(Number(tb.getAttribute('data-test-box'))); }
        });
      }
      if (!busy) return load();
    },
    _t: { row: row, WHY: WHY, INTENT: INTENT, thread: thread, reviewRow: reviewRow, reviewTestBox: reviewTestBox }
  };
})(window);
