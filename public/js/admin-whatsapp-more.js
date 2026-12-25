/* Admin, WhatsApp, the second set (24 Dec 2026): chat flows, forms, the shop, our other
 * numbers and the phone app's alerts.
 *
 * Chat flows: a conversation the team draws: steps on a board, joined by dragging from a
 *             step's dot to the next step (or by choosing "Then go to" beside it).
 * Forms:      a short form that opens inside WhatsApp; the answers come back to Replies.
 * Shop:       what we offer, as a list in the chat, and a pay button to our own checkout.
 *
 * admin-whatsapp.js loads this file, draws the page and passes clicks and typing here
 * (window.WaMore). The server is src/routes/whatsapp-more.ts. One global, WaMore.
 */
(function (w) {
  'use strict';
  var X = w.WaDesk && w.WaDesk._x;
  if (!X) return;
  var esc = X.esc, num = X.num, when = X.when, chip = X.chip, toast = X.toast;
  var API = '/api/admin/whatsapp';
  var api = function () { return X.api(); };

  var flows = null, fe = null, sel = '', tryOn = false, tr = null, said = [], tryText = '', flowRes = null, scroll = { x: 0, y: 0 };
  var forms = null, fm = null, fAns = null;
  var shop = null, item = null;
  var tool = '', tv = { form: '', flow: '', what: '', amount: '', text: '' };
  var push = null, pins = {}, labels = {};
  var STEP = { say: 'Say something', choice: 'Ask with buttons', ask: 'Ask for words', form: 'Open a form', shop: 'Show the shop', mark: 'Label the chat', person: 'Hand to a person', end: 'End' };
  var STEP_ICON = { say: 'fa-comment', choice: 'fa-list', ask: 'fa-pen', form: 'fa-list-check', shop: 'fa-store', mark: 'fa-tag', person: 'fa-user', end: 'fa-flag-checkered' };
  var STEP_HINT = { say: 'Words we send, then straight on to the next step.', choice: 'A question with answers to tap. Each answer can lead somewhere else.', ask: 'A question they answer by typing: an email, a number, anything.',
    form: 'A button that opens one of our forms inside WhatsApp.', shop: 'Our list of what we offer.', mark: 'Puts a label on the chat or gives it to someone. They see nothing.', person: 'Stops the flow and tells the team a person is needed.', end: 'Last words, if any. The flow stops.' };
  var FIELD = [['short', 'A short answer'], ['long', 'A long answer'], ['email', 'An email address'], ['phone', 'A phone number'], ['number', 'A number'], ['one', 'Choose one'], ['many', 'Choose any'], ['date', 'A date'], ['agree', 'A tick box']];
  var NODE_W = 230;

  function card(inner, head, sub) { return '<div class="wad-card">' + (head ? '<div class="wad-card-head"><h2>' + head + '</h2>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' : '') + inner + '</div>'; }
  function notReady() {
    var m = X.more();
    return card('<p class="wad-warn">One step is left before chat flows, forms, the shop and a second number work: run this once in the project folder, then press Refresh. Everything else on this screen works as before.</p>'
      + '<pre class="wad-code">' + esc(m.command || '') + '</pre><div class="wad-actions"><button class="wad-btn" data-act="reload">Refresh</button></div>');
  }
  function btn(act, words, o) {
    o = o || {};
    return '<button type="button" class="wad-btn' + (o.primary ? ' wad-primary' : '') + (o.small === false ? '' : ' wad-small') + '" data-act="more-' + act + '"' + (o.id != null ? ' data-id="' + esc(o.id) + '"' : '')
      + (o.attr || '') + (o.off || X.busy() ? ' disabled' : '') + '>' + (o.icon ? '<i class="fas ' + o.icon + '" aria-hidden="true"></i> ' : '') + esc(words) + '</button>';
  }
  function field(label, inner, hint) { return '<label class="wad-field"><span>' + label + '</span>' + inner + (hint ? '<small class="wad-sub">' + hint + '</small>' : '') + '</label>'; }
  function input(key, value, o) {
    o = o || {};
    return '<input type="' + (o.type || 'text') + '" data-more="' + key + '" value="' + esc(value == null ? '' : value) + '"' + (o.max ? ' maxlength="' + o.max + '"' : '') + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + (o.mode ? ' inputmode="' + o.mode + '"' : '') + '>';
  }
  function area(key, value, o) { o = o || {}; return '<textarea rows="' + (o.rows || 3) + '" data-more="' + key + '"' + (o.max ? ' maxlength="' + o.max + '"' : '') + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + '>' + esc(value || '') + '</textarea>'; }
  function select(key, value, options) { return '<select data-more="' + key + '">' + options.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(value == null ? '' : value) === String(o[0]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>'; }
  function rupees(paise) { return 'Rs ' + (Math.round(paise) / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 }); }
  async function download(path, name) {
    var o = X.opts(), res = await w.fetch(path, { headers: o.authHeaders ? o.authHeaders() : {} });
    if (!res.ok) throw new Error('The file could not be made. Try again.');
    var url = w.URL.createObjectURL(await res.blob()), a = w.document.createElement('a');
    a.href = url; a.download = name; w.document.body.appendChild(a); a.click(); a.remove();
    w.setTimeout(function () { w.URL.revokeObjectURL(url); }, 4000);
  }
  function newId(prefix, taken) { var id; do { id = prefix + Math.random().toString(36).slice(2, 7); } while (taken.indexOf(id) >= 0); return id; }

  // ================= chat flows =================

  function startsWords(f) {
    return f.starts === 'words' ? 'Starts when someone writes: ' + (f.words || []).join(', ') : f.starts === 'first' ? 'Starts when someone writes to us for the first time' : 'Starts only when you start it in a chat';
  }
  function exampleGraph() {
    return { start: 'hello', nodes: [
      { id: 'hello', type: 'say', x: 30, y: 40, text: 'Hello [Name]. Thank you for writing to Bharat AI Innovation.', next: 'what' },
      { id: 'what', type: 'choice', x: 310, y: 40, text: 'What can we help you with?', next: '', save: 'interest', button: 'Choose',
        options: [{ id: 'o1', text: 'A booth', next: 'mail' }, { id: 'o2', text: 'Talk to a person', next: 'team' }] },
      { id: 'mail', type: 'ask', x: 600, y: 20, text: 'Which email should we write to?', next: 'thanks', save: 'email', check: 'email' },
      { id: 'thanks', type: 'end', x: 880, y: 20, text: 'Thank you. We will write to [email] today.', next: '' },
      { id: 'team', type: 'person', x: 600, y: 260, text: 'One moment. A person will answer you here.', next: '' }] };
  }
  function nodeOf(id) { return fe ? fe.graph.nodes.filter(function (n) { return n.id === id; })[0] : null; }
  function shortName(n) { var t = String(n.text || n.label || '').replace(/\s+/g, ' ').trim(); return STEP[n.type] + (t ? ': ' + (t.length > 34 ? t.slice(0, 32) + '...' : t) : ''); }
  function goesTo(key, value, self) {
    return select(key, value, [['', 'Nothing more: the flow ends']].concat(fe.graph.nodes.filter(function (n) { return n.id !== self; }).map(function (n) { return [n.id, shortName(n)]; })));
  }
  function problemsOf(id) { return ((fe && fe.problems) || []).filter(function (p) { return p.id === id; }); }

  function flowsHtml() {
    if (!X.more().ready) return notReady();
    if (!flows) return card('<p class="wad-sub">Loading...</p>');
    if (fe) return flowEditHtml();
    if (flowRes) return flowResultsHtml();
    var COUNT = [['waiting', 'in the middle'], ['done', 'finished'], ['person', 'handed to a person'], ['stopped', 'a person took over'], ['left', 'did not finish']];
    var rows = flows.length ? flows.map(function (f) {
      var c = f.counts || {}, n = COUNT.filter(function (k) { return c[k[0]]; }).map(function (k) { return num(c[k[0]]) + ' ' + k[1]; }).join(' · ');
      return '<div class="wam-row"><div><b>' + esc(f.title) + '</b> ' + chip(f.on ? ['On', 'good'] : ['Off', 'muted']) + '<small>' + esc(startsWords(f)) + '</small>'
        + '<small>' + esc(num(f.graph.nodes.length) + (f.graph.nodes.length === 1 ? ' step' : ' steps') + (n ? ' · ' + n : ' · nobody has been through it yet')) + '</small>'
        + (f.problems.length ? '<small class="wad-bad">To put right before it can be switched on: ' + esc(f.problems[0].words) + (f.problems.length > 1 ? ' (and ' + (f.problems.length - 1) + ' more)' : '') + '</small>' : '') + '</div>'
        + '<div class="wad-actions">' + btn('flow-edit', 'Open', { id: f.id }) + btn('flow-on', f.on ? 'Switch off' : 'Switch on', { id: f.id, attr: ' data-on="' + (f.on ? '0' : '1') + '"', off: !f.on && f.problems.length > 0 })
        + btn('flow-results', 'Who went through', { id: f.id }) + btn('flow-del', 'Delete', { id: f.id }) + '</div></div>';
    }).join('') : '<p class="wad-sub">No chat flow yet. Start with the example: it says hello, asks what they need, and hands over to a person. Change the words to your own.</p>';
    return card(rows + '<div class="wad-actions">' + btn('flow-new', 'A new chat flow', { primary: true, small: false, icon: 'fa-plus' }) + '</div>', 'Chat flows',
      'A chat flow answers by itself. It asks, people tap an answer, and it hands the chat to you when a person is needed. While a flow is talking, Bharti and the automatic answers stay quiet; the moment someone on the team writes, the flow steps back.');
  }

  function nodeHtml(n) {
    var bad = problemsOf(n.id).length, first = fe.graph.start === n.id, words = String(n.text || '').trim();
    var outs = '';
    if (n.type === 'choice') outs = (n.options || []).map(function (o) { return '<div class="wam-out"><span>' + esc(o.text || 'No words yet') + '</span><i class="wam-port' + (o.next ? ' wam-port-on' : '') + '" data-port="' + esc(n.id + ':' + o.id) + '" title="Drag to the step this answer leads to"></i></div>'; }).join('');
    else if (n.type !== 'person' && n.type !== 'end') outs = '<div class="wam-out wam-out-next"><span>Then</span><i class="wam-port' + (n.next ? ' wam-port-on' : '') + '" data-port="' + esc(n.id + ':') + '" title="Drag to the next step"></i></div>';
    var body = n.type === 'mark' ? [n.label ? 'Label: ' + n.label : '', n.assign ? 'Give to: ' + n.assign : ''].filter(Boolean).join(' · ') : words;
    return '<div class="wam-node wam-' + n.type + (sel === n.id ? ' wam-node-on' : '') + (bad ? ' wam-node-bad' : '') + '" data-node="' + esc(n.id) + '" style="left:' + n.x + 'px;top:' + n.y + 'px">'
      + '<div class="wam-node-head" data-drag="' + esc(n.id) + '" title="Drag to move"><i class="fas ' + STEP_ICON[n.type] + '" aria-hidden="true"></i> <b>' + esc(STEP[n.type]) + '</b>' + (first ? ' <em>first</em>' : '') + '</div>'
      + '<button type="button" class="wam-node-body" data-act="more-flow-pick" data-id="' + esc(n.id) + '" aria-label="Open this step: ' + esc(shortName(n)) + '">' + (body ? esc(body.length > 110 ? body.slice(0, 108) + '...' : body) : '<span class="wad-sub">' + (n.type === 'end' ? 'No last words' : 'Tap to write this step') + '</span>') + '</button>'
      + outs + '</div>';
  }
  function boardSize() {
    var wd = 900, ht = 460;
    fe.graph.nodes.forEach(function (n) { wd = Math.max(wd, n.x + NODE_W + 160); ht = Math.max(ht, n.y + 300); });
    return { w: wd, h: ht };
  }
  function sideHtml() {
    var n = nodeOf(sel);
    if (!n) return '<div class="wam-side"><p class="wad-sub">Tap a step to write it. Drag a step by its top bar to move it. Drag from a step&rsquo;s dot to another step to join them, or choose &ldquo;Then go to&rdquo; here.</p></div>';
    var k = 'n.', bad = problemsOf(n.id), out = '';
    var wordsBox = function (label, ph) { return field(label, area(k + 'text', n.text, { max: 1000, rows: 4, ph: ph })); };
    var names = ['Name'].concat(fe.graph.nodes.filter(function (q) { return q.save && q.id !== n.id; }).map(function (q) { return q.save; })).filter(function (v, i, a) { return a.indexOf(v) === i; });
    var insert = '<div class="wad-insert"><span class="wad-sub">Put in:</span>' + names.map(function (v) { return '<button type="button" class="wad-filter" data-act="more-flow-insert" data-token="[' + esc(v) + ']"><i class="fas fa-plus" aria-hidden="true"></i> ' + esc(v === 'Name' ? 'Their name' : v) + '</button>'; }).join('') + '</div>';
    var next = field('Then go to', goesTo(k + 'next', n.next, n.id));
    var keep = field('Keep the answer as (one word, optional)', input(k + 'save', n.save, { max: 24, ph: 'email' }), 'Use it later in the words as [' + esc(n.save || 'email') + '], and see it in &ldquo;Who went through&rdquo;.');
    var teamOpts = [['', 'Nobody in particular']].concat(((flows && flows.team) || []).map(function (t) { return [t, t]; }));
    if (n.type === 'say') out = wordsBox('The words we send', 'Hello [Name]. Thank you for writing to us.') + insert + next;
    else if (n.type === 'choice') {
      var o = n.options || [];
      out = wordsBox('The question', 'What can we help you with?') + insert
        + '<div class="wad-field"><span>The answers they can tap</span>' + o.map(function (x, i) {
          return '<div class="wam-opt-row">' + input('o.' + i + '.text', x.text, { max: 24, ph: 'A booth' }) + goesTo('o.' + i + '.next', x.next, n.id)
            + '<button type="button" class="wad-quick-del" data-act="more-flow-delopt" data-i="' + i + '" aria-label="Remove answer ' + (i + 1) + '">&times;</button></div>';
        }).join('') + '<div class="wad-actions">' + btn('flow-addopt', 'Add an answer', { icon: 'fa-plus', off: o.length >= 10 }) + '</div>'
        + '<small class="wad-sub">Up to 3 answers show as buttons (20 letters each). With 4 to 10, WhatsApp shows a list (24 letters each).</small></div>'
        + (o.length > 3 ? field('The words on the button that opens the list', input(k + 'button', n.button, { max: 20, ph: 'Choose' })) : '') + keep;
    } else if (n.type === 'ask') {
      out = wordsBox('The question', 'Which email should we write to?') + insert
        + field('What must the answer be?', select(k + 'check', n.check || 'any', [['any', 'Anything'], ['email', 'An email address'], ['phone', 'A phone number'], ['number', 'A number']])) + keep + next;
    } else if (n.type === 'form') {
      var live = X.more().forms || [];
      out = wordsBox('The words above the button', 'Please tell us a little more in this short form.') + insert
        + (live.length ? field('The form', select(k + 'form_id', n.form_id || '', [['', 'Choose...']].concat(live.map(function (f) { return [f.id, f.title]; }))))
          : '<p class="wad-note">No form is live yet. <button type="button" class="wad-link" data-act="tab" data-tab="forms">Open Forms</button> to make one.</p>')
        + field('The words on the button', input(k + 'button', n.button, { max: 30, ph: 'Open the form' })) + next
        + '<p class="wad-sub">The flow waits until the form comes back. Its answers can be used in later words by the question, for example [Your name].</p>';
    } else if (n.type === 'shop') {
      out = wordsBox('The words above the list', 'Here is what we offer. Tap the button to see the list.') + insert
        + (X.more().shop ? '' : '<p class="wad-note">The shop is empty. <button type="button" class="wad-link" data-act="tab" data-tab="shop">Open Shop</button> to add what we offer.</p>') + next;
    } else if (n.type === 'mark') {
      out = field('Put this label on the chat', input(k + 'label', n.label, { max: 24, ph: 'Booth lead' })) + field('Give the chat to', select(k + 'assign', n.assign || '', teamOpts)) + next;
    } else if (n.type === 'person') {
      out = wordsBox('What we tell them', 'One moment. A person will answer you here.') + insert + field('Give the chat to', select(k + 'assign', n.assign || '', teamOpts))
        + '<p class="wad-sub">The flow stops here and the team&rsquo;s phones are told.</p>';
    } else out = wordsBox('Last words (optional)', 'Thank you. We will be in touch.') + insert;
    return '<div class="wam-side"><div class="wam-side-head"><b><i class="fas ' + STEP_ICON[n.type] + '" aria-hidden="true"></i> ' + esc(STEP[n.type]) + '</b>'
      + (fe.graph.start === n.id ? chip(['The first step', 'good']) : btn('flow-first', 'Make it the first step')) + '</div>'
      + '<p class="wad-sub">' + esc(STEP_HINT[n.type]) + '</p>'
      + (bad.length ? '<p class="wad-warn">' + bad.map(function (p) { return esc(p.words); }).join('<br>') + '</p>' : '') + out
      + '<div class="wad-actions">' + btn('flow-delstep', 'Delete this step', { icon: 'fa-trash' }) + '</div></div>';
  }
  function tryHtml() {
    if (!tryOn) return '';
    var body = '<p class="wad-sub">Loading...</p>';
    if (tr) {
      var last = tr.talk.length ? tr.talk[tr.talk.length - 1] : null, waitNode = nodeOf(tr.wait);
      body = '<div class="wad-thread wam-try-talk">' + tr.talk.map(function (m, i) {
        var mine = i === tr.talk.length - 1 && tr.wait;
        return '<div class="wad-msg ' + (m.out ? 'wad-msg-out' : 'wad-msg-in') + '"><p>' + esc(m.text || (m.shop ? 'Our list' : '')).replace(/\n/g, '<br>') + '</p>'
          + (m.choices ? '<div class="wad-msg-btns">' + m.choices.map(function (c) {
            return mine && !m.form ? '<button type="button" data-act="more-try-say" data-text="' + esc(c) + '">' + esc(c) + '</button>' : '<span>' + esc(c) + '</span>';
          }).join('') + '</div>' : '') + (m.shop ? '<div class="wad-msg-btns"><span>See the list</span></div>' : '') + '</div>';
      }).join('') + '</div>'
        + (tr.wait ? (waitNode && waitNode.type === 'form' ? '<div class="wad-actions">' + btn('try-form', 'Pretend they filled in the form') + '</div>'
          : '<div class="wad-reply"><input type="text" data-more="try.text" value="' + esc(tryText) + '" placeholder="' + (last && last.choices ? 'Tap an answer above, or type' : 'Type what they would answer') + '" aria-label="Their answer">' + btn('try-send', 'Answer', { primary: true, small: false }) + '</div>')
          : '<p class="wad-note">' + (tr.end === 'person' ? 'Here the flow stops and the chat goes to a person.' : 'The flow ends here.') + '</p>')
        + '<div class="wad-actions">' + btn('try-again', 'Start again') + '</div>';
    }
    return '<div class="wam-try"><div class="wam-side-head"><b>Try it</b><span class="wad-sub">Nothing is sent to anyone. You are &ldquo;Asha&rdquo;.</span></div>' + body + '</div>';
  }
  function flowEditHtml() {
    var size = boardSize(), g = fe.graph, probs = (fe.problems || []), lost = fe.lost || [];
    var add = Object.keys(STEP).map(function (t) { return '<button type="button" class="wad-filter" data-act="more-flow-add" data-type="' + t + '" title="' + esc(STEP_HINT[t]) + '"><i class="fas ' + STEP_ICON[t] + '" aria-hidden="true"></i> ' + esc(STEP[t]) + '</button>'; }).join('');
    var list = probs.length ? '<div class="wad-warn"><b>To put right before it can be switched on:</b><ul class="wad-skips">' + probs.map(function (p) {
      var n = nodeOf(p.id);
      return '<li>' + (n ? '<button type="button" class="wad-link" data-act="more-flow-pick" data-id="' + esc(p.id) + '">' + esc(shortName(n)) + '</button>: ' : '') + esc(p.words) + '</li>';
    }).join('') + '</ul></div>' : '';
    var lostNote = lost.length ? '<p class="wad-note">Nothing leads to ' + (lost.length === 1 ? 'one step' : lost.length + ' steps') + ': ' + lost.map(function (id) { var n = nodeOf(id); return n ? '<button type="button" class="wad-link" data-act="more-flow-pick" data-id="' + esc(id) + '">' + esc(shortName(n)) + '</button>' : ''; }).join(', ') + '. Join them in, or delete them.</p>' : '';
    return '<div class="wad-card wam-editor"><div class="wad-card-head"><h2>' + (fe.id ? 'Chat flow' : 'A new chat flow') + '</h2><p>Each box is one step. The lines show where an answer leads.</p></div>'
      + '<div class="wam-two">' + field('Its name (only you see this)', input('fe.title', fe.title, { max: 60, ph: 'Booth or pass' }))
      + field('How it starts', select('fe.starts', fe.starts, [['hand', 'Only when we start it in a chat'], ['words', 'When someone writes a certain word'], ['first', 'When someone writes to us for the first time']])) + '</div>'
      + (fe.starts === 'words' ? field('The word or words, with a comma between', input('fe.words', fe.words, { max: 300, ph: 'brochure, booth plan' }), 'A message of a few words that has one of these starts the flow. A long message goes to a person as usual.') : '')
      + '<div class="wam-bar"><span class="wad-sub">Add a step:</span>' + add + '</div>' + list + lostNote
      + '<div class="wam-work"><div class="wam-canvas" data-canvas><div class="wam-board" style="width:' + size.w + 'px;height:' + size.h + 'px">'
      + '<svg class="wam-lines" width="' + size.w + '" height="' + size.h + '" aria-hidden="true"><defs><marker id="wam-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z"></path></marker></defs></svg>'
      + g.nodes.map(nodeHtml).join('') + '</div></div>' + sideHtml() + '</div>'
      + '<div class="wad-actions">' + btn('flow-save', 'Save', { primary: true, small: false }) + btn('flow-try', tryOn ? 'Hide the try-out' : 'Try it', { small: false, icon: 'fa-play' }) + btn('flow-tidy', 'Tidy the boxes', { small: false })
      + btn('flow-close', 'Close', { small: false }) + '</div>' + tryHtml() + '</div>';
  }
  function flowResultsHtml() {
    var r = flowRes, keys = r.keys || [];
    var head = '<tr><th>Name</th><th>Mobile</th><th>How it ended</th><th>Started</th>' + keys.map(function (k) { return '<th>' + esc(k) + '</th>'; }).join('') + '</tr>';
    var body = r.rows.map(function (x) { return '<tr><td>' + esc(x.name) + '</td><td>' + esc(x.shown) + '</td><td>' + esc(x.state) + '</td><td>' + esc(when(x.at)) + '</td>' + keys.map(function (k) { return '<td>' + esc(x.answers[k] == null ? '' : x.answers[k]) + '</td>'; }).join('') + '</tr>'; }).join('');
    return card((r.rows.length ? '<div class="wam-table"><table><thead>' + head + '</thead><tbody>' + body + '</tbody></table></div>' + (r.total > r.rows.length ? '<p class="wad-sub">Showing the latest ' + num(r.rows.length) + ' of ' + num(r.total) + '. The download has all of them.</p>' : '')
      : '<p class="wad-sub">Nobody has been through this flow yet.</p>')
      + '<div class="wad-actions">' + btn('flow-csv', 'Download as a spreadsheet', { id: r.id, small: false, icon: 'fa-download', off: !r.rows.length }) + btn('flow-results-close', 'Back', { small: false }) + '</div>', 'Who went through &ldquo;' + esc(r.title) + '&rdquo;');
  }

  // The lines between steps: drawn from where the boxes really are on the page.
  function drawLines() {
    var board = w.document.querySelector('.wam-board'), svg = board && board.querySelector('.wam-lines');
    if (!board || !svg || !fe) return;
    var b = board.getBoundingClientRect();
    Array.prototype.slice.call(svg.querySelectorAll('path.wam-line')).forEach(function (p) { p.remove(); });
    var line = function (port, to, cls) {
      var pe = board.querySelector('[data-port="' + port + '"]'), te = board.querySelector('[data-node="' + to + '"]');
      if (!pe || !te) return;
      var p = pe.getBoundingClientRect(), t = te.getBoundingClientRect();
      var sx = p.left + p.width / 2 - b.left, sy = p.top + p.height / 2 - b.top, tx = t.left - b.left, ty = t.top - b.top + 18;
      // A step to the left of its source: the line goes round, and lands on the far side.
      var back = tx < sx + 20;
      if (back) tx = t.left + t.width - b.left;
      var bend = Math.max(40, Math.min(140, Math.abs(tx - sx) / 2));
      var d = 'M' + sx + ' ' + sy + ' C' + (sx + bend) + ' ' + sy + ',' + (back ? tx + bend : tx - bend) + ' ' + ty + ',' + tx + ' ' + ty;
      var el = w.document.createElementNS('http://www.w3.org/2000/svg', 'path');
      el.setAttribute('d', d); el.setAttribute('class', 'wam-line' + (cls || '')); el.setAttribute('marker-end', 'url(#wam-arrow)');
      svg.appendChild(el);
    };
    fe.graph.nodes.forEach(function (n) {
      if (n.type === 'choice') (n.options || []).forEach(function (o) { if (o.next) line(n.id + ':' + o.id, o.next, sel === n.id ? ' wam-line-on' : ''); });
      else if (n.next) line(n.id + ':', n.next, sel === n.id ? ' wam-line-on' : '');
    });
  }
  function drawn(tab, host) {
    if (tab !== 'flows' || !fe) return;
    var c = host.querySelector('[data-canvas]');
    if (c) { c.scrollLeft = scroll.x; c.scrollTop = scroll.y; c.onscroll = function () { scroll.x = c.scrollLeft; scroll.y = c.scrollTop; }; }
    drawLines();
    var talk = host.querySelector('.wam-try-talk');
    if (talk) talk.scrollTop = talk.scrollHeight;
  }
  // Moving a box, and joining two: a finger or a mouse, the same way.
  var drag = null;
  function onDown(e) {
    if (!fe || !e.target.closest) return;
    var port = e.target.closest('[data-port]'), head = e.target.closest('[data-drag]'), board = w.document.querySelector('.wam-board');
    if (!board || (!port && !head) || (e.button != null && e.button > 0)) return;
    var b = board.getBoundingClientRect();
    if (port) {
      var p = port.getBoundingClientRect(), el = w.document.createElementNS('http://www.w3.org/2000/svg', 'path');
      el.setAttribute('class', 'wam-line wam-line-new');
      board.querySelector('.wam-lines').appendChild(el);
      drag = { kind: 'join', port: port.getAttribute('data-port'), sx: p.left + p.width / 2 - b.left, sy: p.top + p.height / 2 - b.top, el: el, board: board };
    } else {
      var n = nodeOf(head.getAttribute('data-drag'));
      if (!n) return;
      drag = { kind: 'move', n: n, el: head.parentNode, x0: e.clientX, y0: e.clientY, nx: n.x, ny: n.y, moved: false, board: board };
    }
    var cv = board.parentNode;
    drag.cv = cv; drag.sl = cv.scrollLeft; drag.st = cv.scrollTop; drag.last = { clientX: e.clientX, clientY: e.clientY };
    // Held near an edge, the board keeps sliding, so a step off the screen can be reached.
    drag.timer = w.setInterval(function () { if (drag && drag.last && edgeScroll(drag.last)) moveTo(drag.last); }, 40);
    e.preventDefault();
  }
  function edgeScroll(at) {
    var cv = drag.cv, r = cv.getBoundingClientRect(), pad = 34, step = 14, x0 = cv.scrollLeft, y0 = cv.scrollTop;
    if (at.clientX > r.right - pad) cv.scrollLeft += step; else if (at.clientX < r.left + pad) cv.scrollLeft -= step;
    if (at.clientY > r.bottom - pad) cv.scrollTop += step; else if (at.clientY < r.top + pad) cv.scrollTop -= step;
    scroll.x = cv.scrollLeft; scroll.y = cv.scrollTop;
    return cv.scrollLeft !== x0 || cv.scrollTop !== y0;
  }
  function onMove(e) {
    if (!drag) return;
    drag.last = { clientX: e.clientX, clientY: e.clientY };
    edgeScroll(drag.last);
    moveTo(drag.last);
    e.preventDefault();
  }
  function moveTo(e) {
    if (drag.kind === 'move') {
      var dx = e.clientX - drag.x0 + (drag.cv.scrollLeft - drag.sl), dy = e.clientY - drag.y0 + (drag.cv.scrollTop - drag.st);
      if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
      drag.n.x = Math.max(0, Math.min(6000, Math.round(drag.nx + dx))); drag.n.y = Math.max(0, Math.min(6000, Math.round(drag.ny + dy)));
      drag.el.style.left = drag.n.x + 'px'; drag.el.style.top = drag.n.y + 'px';
      drawLines();
    } else {
      var b = drag.board.getBoundingClientRect(), tx = e.clientX - b.left, ty = e.clientY - b.top;
      drag.el.setAttribute('d', 'M' + drag.sx + ' ' + drag.sy + ' C' + (drag.sx + 60) + ' ' + drag.sy + ',' + (tx - 60) + ' ' + ty + ',' + tx + ' ' + ty);
    }
  }
  function onUp(e) {
    if (!drag) return;
    var d = drag; drag = null;
    w.clearInterval(d.timer);
    if (d.kind === 'move') { if (!d.moved) sel = d.n.id; X.draw(); return; }
    d.el.remove();
    var under = w.document.elementFromPoint(e.clientX, e.clientY), to = under && under.closest ? under.closest('[data-node]') : null;
    var parts = d.port.split(':'), from = nodeOf(parts[0]);
    if (!to || !from || to.getAttribute('data-node') === from.id) return;
    if (parts[1]) (from.options || []).forEach(function (o) { if (o.id === parts[1]) o.next = to.getAttribute('data-node'); });
    else from.next = to.getAttribute('data-node');
    sel = from.id;
    X.draw();
  }
  w.document.addEventListener('pointerdown', onDown);
  w.document.addEventListener('pointermove', onMove);
  w.document.addEventListener('pointerup', onUp);
  w.document.addEventListener('pointercancel', function () { if (!drag) return; w.clearInterval(drag.timer); if (drag.kind === 'join') drag.el.remove(); drag = null; X.draw(); });

  function tidy() {
    var g = fe.graph, by = {}, depth = {}, todo = [[g.start, 0]], cols = {};
    g.nodes.forEach(function (n) { by[n.id] = n; });
    while (todo.length) {
      var it = todo.shift(), n = by[it[0]];
      if (!n || depth[n.id] != null) continue;
      depth[n.id] = it[1];
      (n.type === 'choice' ? (n.options || []).map(function (o) { return o.next; }) : [n.next]).forEach(function (id) { if (id) todo.push([id, it[1] + 1]); });
    }
    var max = 0; Object.keys(depth).forEach(function (k) { max = Math.max(max, depth[k]); });
    g.nodes.forEach(function (n) { var dcol = depth[n.id] == null ? max + 1 : depth[n.id]; cols[dcol] = cols[dcol] || []; cols[dcol].push(n); });
    Object.keys(cols).forEach(function (dcol) {
      var y = 30;
      cols[dcol].forEach(function (n) { n.x = 30 + Number(dcol) * (NODE_W + 70); n.y = y; y += 120 + (n.type === 'choice' ? (n.options || []).length * 30 : 34) + Math.min(60, Math.ceil(String(n.text || '').length / 30) * 16); });
    });
    scroll = { x: 0, y: 0 };
  }
  async function runTry() {
    tr = await api().post(API + '/flows/try', { graph: fe.graph, name: 'Asha', said: said });
    fe.problems = tr.problems || [];
  }
  function openFlow(f) {
    fe = f ? JSON.parse(JSON.stringify({ id: f.id, title: f.title, starts: f.starts, words: (f.words || []).join(', '), graph: f.graph, problems: f.problems || [], lost: f.lost || [] }))
      : { id: 0, title: '', starts: 'hand', words: '', graph: exampleGraph(), problems: [], lost: [] };
    sel = ''; tryOn = false; tr = null; said = []; tryText = ''; scroll = { x: 0, y: 0 };
  }

  // ================= forms =================

  function formsHtml() {
    if (!X.more().ready) return notReady();
    if (!forms) return card('<p class="wad-sub">Loading...</p>');
    if (fm) return formEditHtml();
    if (fAns) return formAnswersHtml();
    var ST = { draft: ['Draft', 'muted'], live: ['Live', 'good'], retired: ['Retired', 'muted'] };
    var rows = forms.forms.length ? forms.forms.map(function (f) {
      return '<div class="wam-row"><div><b>' + esc(f.title) + '</b> ' + chip(ST[f.status] || [f.status, 'muted']) + '<small>' + esc(num(f.fields.length) + (f.fields.length === 1 ? ' question' : ' questions') + ' · ' + (f.answers ? num(f.answers) + (f.answers === 1 ? ' person has' : ' people have') + ' answered, the last on ' + when(f.last_answer) : 'nobody has answered yet')) + '</small>'
        + (f.status === 'draft' && f.problems.length ? '<small class="wad-bad">Before it can go live: ' + esc(f.problems[0]) + '</small>' : '') + (f.problem ? '<small class="wad-bad">' + esc(f.problem) + '</small>' : '') + '</div>'
        + '<div class="wad-actions">' + (f.status === 'draft' ? btn('form-edit', 'Open', { id: f.id }) + btn('form-publish', 'Make it live', { id: f.id, off: f.problems.length > 0 || !forms.can_publish }) : '')
        + btn('form-answers', 'Answers', { id: f.id }) + btn('form-copy', 'Copy', { id: f.id }) + (f.status === 'live' ? btn('form-retire', 'Retire', { id: f.id }) : btn('form-del', 'Delete', { id: f.id })) + '</div></div>';
    }).join('') : '<p class="wad-sub">No form yet. A form is a few questions that open inside WhatsApp, so people answer without leaving the chat.</p>';
    return card(rows + (forms.can_publish ? '' : '<p class="wad-note">A form goes live through WhatsApp, so connect WhatsApp in Setup first. You can write the form now.</p>')
      + '<div class="wad-actions">' + btn('form-new', 'A new form', { primary: true, small: false, icon: 'fa-plus' }) + '</div>', 'Forms',
      'Send a form in a chat, put it in a chat flow, or add it as the button of a message to many people. Once a form is live WhatsApp does not let it change: make a copy, change the copy, and make that live.');
  }
  function formPhone() {
    var q = fm.fields.map(function (f) {
      var o = String(f.options || '').split('\n').map(function (v) { return v.trim(); }).filter(Boolean);
      var box = f.type === 'one' || f.type === 'many' ? o.map(function (v) { return '<span class="wam-pv-opt"><i class="wam-pv-tick' + (f.type === 'one' ? ' wam-pv-round' : '') + '" aria-hidden="true"></i> ' + esc(v) + '</span>'; }).join('')
        : f.type === 'agree' ? '' : '<span class="wam-pv-box' + (f.type === 'long' ? ' wam-pv-long' : '') + '">' + (f.type === 'date' ? 'Choose a date' : '') + '</span>';
      return '<div class="wam-pv-q">' + (f.type === 'agree' ? '<span class="wam-pv-opt"><i class="wam-pv-tick" aria-hidden="true"></i> ' + esc(f.label || 'Your words') + '</span>' : '<b>' + esc(f.label || 'Your question') + (f.required === false ? ' <em>optional</em>' : '') + '</b>' + box) + '</div>';
    }).join('');
    return '<div class="wad-phone"><div class="wad-bubble"><p>' + esc(fm.intro || 'The words above the button show here.').replace(/\n/g, '<br>') + '</p><span class="wad-bubble-btn"><i class="fas fa-list-check" aria-hidden="true"></i> ' + esc(fm.button || 'Open the form') + '</span></div></div>'
      + '<div class="wam-pv"><div class="wam-pv-top">' + esc((fm.title || 'The form').slice(0, 30)) + '</div>' + (q || '<p class="wad-sub">Add a question.</p>') + '<span class="wam-pv-send">Send</span></div>';
  }
  function formEditHtml() {
    var qs = fm.fields.map(function (f, i) {
      var pick = f.type === 'one' || f.type === 'many';
      return '<div class="wam-q"><div class="wam-q-head"><b>Question ' + (i + 1) + '</b><span>'
        + '<button type="button" class="wad-link" data-act="more-form-up" data-i="' + i + '"' + (i ? '' : ' disabled') + ' aria-label="Move question ' + (i + 1) + ' up"><i class="fas fa-chevron-up" aria-hidden="true"></i></button> '
        + '<button type="button" class="wad-link" data-act="more-form-down" data-i="' + i + '"' + (i < fm.fields.length - 1 ? '' : ' disabled') + ' aria-label="Move question ' + (i + 1) + ' down"><i class="fas fa-chevron-down" aria-hidden="true"></i></button> '
        + '<button type="button" class="wad-quick-del" data-act="more-form-delq" data-i="' + i + '" aria-label="Remove question ' + (i + 1) + '">&times;</button></span></div>'
        + '<div class="wam-two">' + field(f.type === 'agree' ? 'The words beside the tick box' : 'The question', input('q.' + i + '.label', f.label, { max: f.type === 'agree' ? 120 : 200, ph: f.type === 'agree' ? 'You may call me about this' : 'Your name' }))
        + field('The answer is', select('q.' + i + '.type', f.type, FIELD)) + '</div>'
        + (pick ? field('The answers to choose from, one on each line (30 letters each)', area('q.' + i + '.options', f.options, { rows: 3, ph: 'Starter\nExplorer\nPavilion' })) : '')
        + '<label class="wad-check"><input type="checkbox" data-more="q.' + i + '.required"' + (f.required === false ? '' : ' checked') + '> They must answer this</label></div>';
    }).join('');
    return '<div class="wad-card"><div class="wad-card-head"><h2>' + (fm.id ? 'Form' : 'A new form') + '</h2></div><div class="wad-review"><div>'
      + field('Its name (people see it at the top of the form)', input('fm.title', fm.title, { max: 60, ph: 'Booth request' }))
      + field('The words above the button', area('fm.intro', fm.intro, { max: 900, rows: 3, ph: 'Tell us about the booth you want. It takes a minute.' }))
      + '<div class="wam-two">' + field('The words on the button (no emoji)', input('fm.button', fm.button, { max: 30, ph: 'Fill the form' }))
      + field('What we say when it comes back', input('fm.thanks', fm.thanks, { max: 900, ph: 'Thank you. We will call you today.' })) + '</div>'
      + qs + '<div class="wad-actions">' + btn('form-addq', 'Add a question', { icon: 'fa-plus', off: fm.fields.length >= 20 }) + '</div>'
      + '<div class="wad-actions">' + btn('form-save', 'Save', { primary: true, small: false }) + btn('form-close', 'Close', { small: false }) + '</div>'
      + '</div><div><p class="wad-sub">How it reads in the chat, and the form it opens:</p><div data-form-pv>' + formPhone() + '</div></div></div></div>';
  }
  function formAnswersHtml() {
    var r = fAns;
    var head = '<tr><th>Name</th><th>Mobile</th><th>Sent</th>' + r.questions.map(function (q) { return '<th>' + esc(q) + '</th>'; }).join('') + '</tr>';
    var body = r.rows.map(function (x) { return '<tr><td>' + esc(x.name) + '</td><td>' + esc(x.shown) + '</td><td>' + esc(when(x.at)) + '</td>' + x.values.map(function (v) { return '<td>' + esc(v) + '</td>'; }).join('') + '</tr>'; }).join('');
    return card((r.rows.length ? '<div class="wam-table"><table><thead>' + head + '</thead><tbody>' + body + '</tbody></table></div>' + (r.total > r.rows.length ? '<p class="wad-sub">Showing the latest ' + num(r.rows.length) + ' of ' + num(r.total) + '. The download has all of them.</p>' : '')
      : '<p class="wad-sub">Nobody has answered this form yet.</p>')
      + '<div class="wad-actions">' + btn('form-csv', 'Download as a spreadsheet', { id: r.id, small: false, icon: 'fa-download', off: !r.rows.length }) + btn('form-answers-close', 'Back', { small: false }) + '</div>', 'Answers to &ldquo;' + esc(r.title) + '&rdquo;');
  }

  // ================= the shop =================

  function priceLine(typed) {
    var s = String(typed || '').replace(/[,\s]/g, '');
    if (!s) return 'No price: the card says &ldquo;Price on request&rdquo;.';
    if (!/^\d{1,9}(\.\d{1,2})?$/.test(s)) return 'Type a number, for example 25000.';
    var base = Math.round(Number(s) * 100), gst = Math.round(base * 18 / 100);
    return esc(rupees(base) + ' + 18% GST (' + rupees(gst) + ') = ' + rupees(base + gst) + ' to pay');
  }
  // The card as the person reads it, the same words the server puts together (itemMessage()).
  function itemCard() {
    var s = String(item.price || '').replace(/[,\s]/g, ''), base = /^\d{1,9}(\.\d{1,2})?$/.test(s) ? Math.round(Number(s) * 100) : 0;
    var pay = shop.pay_on && base > 0, link = String(item.link || '').trim();
    var price = base > 0 ? rupees(base) + ' + 18% GST = ' + rupees(base + Math.round(base * 18 / 100)) : 'Price on request';
    return X.bubble({ image: item.image_url, text: ['*' + (item.name || 'Its name') + '*', item.details || item.short, price, pay && link ? link : ''].filter(Boolean).join('\n\n'),
      buttons: pay ? [{ type: 'reply', text: 'Pay now' }, { type: 'reply', text: 'Talk to us' }] : link ? [{ type: 'url', text: 'See more' }] : [{ type: 'reply', text: 'Talk to us' }] });
  }
  function patchItem() {
    var pv = w.document.querySelector('[data-item-pv]');
    if (!pv || !item) return;
    pv.style.minHeight = pv.offsetHeight + 'px';     // or a page scrolled to its end jumps
    pv.innerHTML = itemCard();
    pv.style.minHeight = '';
  }
  // Its picture (25 Dec 2026): stored like a picture on a message, made a sensible size first.
  function itemPicture() {
    var pick = '<input type="file" accept="image/jpeg,image/png" data-more="it.file"' + (item.adding ? ' disabled' : '') + '>';
    return field(item.adding ? 'Adding the picture...' : item.image_url ? 'Choose another picture' : 'Its picture (optional)', pick, 'A JPG or a PNG. It shows on top of its card. A wide picture works best: WhatsApp may cut off the top and bottom of a tall one. WhatsApp shows no pictures in the list itself.')
      + (item.image_url && !item.adding ? '<div class="wad-actions wam-pic">' + '<img src="' + esc(item.image_url) + '" alt="The picture for ' + esc(item.name || 'this') + '">' + btn('item-nopic', 'Remove the picture') + '</div>' : '');
  }
  async function addPicture(file) {
    var mine = item;
    if (!file || !mine) return;
    mine.adding = true; X.draw();
    try { mine.image_url = (await X.storePicture(file)).url; toast('Picture added. Press Save to keep it.'); } catch (err) { X.fail(err); }
    mine.adding = false;
    if (item === mine) X.draw();
  }
  function shopHtml() {
    if (!X.more().ready) return notReady();
    if (!shop) return card('<p class="wad-sub">Loading...</p>');
    var list;
    if (item) {
      list = '<div class="wad-review"><div class="wam-q">' + '<div class="wam-two">' + field('Its name (24 letters: WhatsApp shows no more in a list)', input('it.name', item.name, { max: 24 }))
        + field('One line under the name (optional)', input('it.short', item.short, { max: 72 })) + '</div>'
        + field('What they read when they tap it', area('it.details', item.details, { max: 700, rows: 3 }))
        + itemPicture()
        + '<div class="wam-two">' + field('Price before GST, in rupees (optional)', input('it.price', item.price, { max: 12, mode: 'decimal' }), '<span data-price-line>' + priceLine(item.price) + '</span>')
        + field('A page with more about it (optional)', input('it.link', item.link, { type: 'url', max: 400, ph: 'https://' })) + '</div>'
        + '<div class="wam-two">' + field('Its place in the list (1 comes first)', input('it.sort', item.sort, { type: 'number', max: 3 }))
        + '<label class="wad-check"><input type="checkbox" data-more="it.on"' + (item.on === false ? '' : ' checked') + '> Show it in the list</label></div>'
        + '<div class="wad-actions">' + btn('item-save', 'Save', { primary: true, small: false, off: !!item.adding }) + btn('item-close', 'Cancel', { small: false }) + '</div></div>'
        + '<div><p class="wad-sub">The card they get when they tap it:</p><div data-item-pv>' + itemCard() + '</div></div></div>';
    } else {
      list = (shop.items.length ? shop.items.map(function (i) {
        return '<div class="wam-row"><div>' + (i.image_url ? '<img class="wam-thumb" src="' + esc(i.image_url) + '" alt="" loading="lazy">' : '') + '<b>' + esc(i.name) + '</b> ' + chip(i.on ? ['In the list', 'good'] : ['Hidden', 'muted']) + '<small>' + esc(i.short || i.details || '') + '</small>'
          + '<small>' + (i.base_paise ? esc(rupees(i.base_paise) + ' + 18% GST = ' + rupees(Math.round(i.base_paise * 1.18))) : 'Price on request') + (i.link ? ' · has a link' : '') + '</small></div>'
          + '<div class="wad-actions">' + btn('item-edit', 'Change', { id: i.id }) + btn('item-del', 'Remove', { id: i.id }) + '</div></div>';
      }).join('') : '<p class="wad-sub">Nothing here yet. Add what people can ask for: a booth, a sponsorship, a pass. The first ten that are switched on make the list.</p>')
        + '<div class="wad-actions">' + btn('item-new', 'Add something', { primary: true, small: false, icon: 'fa-plus' }) + '</div>';
    }
    var ST = { open: ['Waiting for payment', 'wait'], paid: ['Paid', 'good'], cancelled: ['Cancelled', 'muted'] };
    var pays = shop.pays.length ? shop.pays.map(function (p) {
      return '<div class="wam-row"><div><b>' + esc(p.name || p.shown) + '</b> ' + chip(ST[p.state] || [p.state, 'muted']) + '<small>' + esc(p.what + ' · ' + rupees(p.total) + ' with GST') + '</small>'
        + '<small>' + esc([p.shown, 'asked ' + when(p.at) + (p.by ? ' by ' + p.by : ' by the person, from the list'), p.paid_at ? 'paid ' + when(p.paid_at) : ''].filter(Boolean).join(' · ')) + '</small>'
        + (p.state === 'paid' ? '<small>' + esc(['Order ' + p.order_id, 'CCAvenue ' + p.reference, p.email, p.company, p.gstin ? 'GSTIN ' + p.gstin : '', p.address].filter(Boolean).join(' · ')) + '</small>' : '')
        + (p.twice || []).map(function (o) { return '<small class="wam-bad">' + esc('Paid a second time: order ' + o.order_id + ', CCAvenue ' + o.reference + '. Send this one back in the CCAvenue dashboard.') + '</small>'; }).join('') + '</div>'
        + '<div class="wad-actions">' + (p.state === 'open' ? btn('pay-cancel', 'Cancel it', { id: p.id }) : '') + '</div></div>';
    }).join('') : '<p class="wad-sub">No payment has been asked for yet. Ask for one from inside a chat in Replies.</p>';
    return card(list, 'What we offer', 'In a chat, &ldquo;Our list&rdquo; sends these as a WhatsApp list. A tap on one brings its card: its picture, its words' + (shop.pay_on ? ', Pay now and Talk to us.' : ' and Talk to us.'))
      + card((shop.pay_on ? '' : '<p class="wad-note">Paying online is switched off on this site, so no pay button can be sent and a card shows &ldquo;Talk to us&rdquo; only.</p>') + pays, 'Payments asked for in a chat',
        'The pay button opens our own checkout page (CCAvenue), where the person types their name, email and invoice details. When it is paid the chat is told and labelled Paid, and the team gets an email. The GST invoice is raised by the team from the finance page: nothing is invoiced automatically.');
  }

  // ================= inside one chat =================

  function threadTools(t) {
    var m = X.more();
    if (!m.ready) return '';
    var forms1 = m.forms || [], flowsOn = (m.flows || []).filter(function (f) { return f.on; });
    var tools = [];
    if (forms1.length) tools.push(['form', 'A form', 'fa-list-check']);
    if (m.shop) tools.push(['shop', 'Our list', 'fa-store']);
    if (m.pay_on) tools.push(['pay', 'Ask for a payment', 'fa-indian-rupee-sign']);
    if (flowsOn.length) tools.push(['flow', 'Start a chat flow', 'fa-diagram-project']);
    if (!tools.length) return '';
    var panel = '';
    if (tool === 'form') panel = field('Which form?', select('tool.form', tv.form, [['', 'Choose...']].concat(forms1.map(function (f) { return [f.id, f.title]; })))) + btn('tool-go', 'Send the form', { primary: true, small: false });
    else if (tool === 'shop') panel = field('Words above the list (optional)', input('tool.text', tv.text, { max: 900, ph: 'Here is what we offer.' })) + btn('tool-go', 'Send our list', { primary: true, small: false });
    else if (tool === 'pay') panel = '<div class="wam-two">' + field('What is it for? (they read this)', input('tool.what', tv.what, { max: 120, ph: 'Booth deposit, Delhi 2027' }))
      + field('Amount before GST, in rupees', input('tool.amount', tv.amount, { max: 12, mode: 'decimal' }), '<span data-price-line>' + priceLine(tv.amount) + '</span>') + '</div>' + btn('tool-go', 'Send the pay button', { primary: true, small: false });
    else if (tool === 'flow') panel = field('Which flow?', select('tool.flow', tv.flow, [['', 'Choose...']].concat(flowsOn.map(function (f) { return [f.id, f.title]; })))) + btn('tool-go', 'Start it', { primary: true, small: false });
    return '<div class="wam-tools"><span class="wad-sub">Send in this chat:</span>' + tools.map(function (x) {
      return '<button type="button" class="wad-filter' + (tool === x[0] ? ' wad-filter-on' : '') + '" data-act="more-tool" data-tool="' + x[0] + '"><i class="fas ' + x[2] + '" aria-hidden="true"></i> ' + x[1] + '</button>';
    }).join('') + (panel ? '<div class="wam-tool-panel">' + panel + '</div>' : '') + '</div>';
  }

  // ================= Setup: our other numbers, and the phone app =================

  function setupHtml() {
    var m = X.more();
    if (!m.ready) return card('<p class="wad-note">A second number, chat flows, forms and the shop need one step: run migration 0080 once, then press Refresh.</p><pre class="wad-code">' + esc(m.command || '') + '</pre>', 'More');
    var QUAL = { GREEN: ['Quality: good', 'good'], YELLOW: ['Quality: medium', 'wait'], RED: ['Quality: low', 'bad'] };
    var lines = m.lines.length ? m.lines.map(function (l) {
      var ok = String(l.status).toUpperCase() === 'CONNECTED';
      return '<div class="wam-row"><div><b>' + esc(l.shown || l.id) + '</b> ' + chip(l.on ? ['On', 'good'] : ['Off', 'muted']) + (QUAL[l.quality] ? ' ' + chip(QUAL[l.quality]) : '')
        + '<small>' + esc([l.name, ok ? 'Registered with WhatsApp' : 'Not registered with WhatsApp yet (' + String(l.status || 'unknown').toLowerCase() + ')'].filter(Boolean).join(' · ')) + '</small>'
        + '<div class="wad-test">' + field('Our own name for it', '<input type="text" maxlength="30" data-more="line.' + esc(l.id) + '.label" value="' + esc(labels[l.id] != null ? labels[l.id] : l.label) + '" placeholder="Sales">') + btn('line-label', 'Save the name', { id: l.id }) + '</div>'
        + (ok ? '' : '<div class="wad-test">' + field('Its 6-digit PIN (two-step verification)', '<input type="text" inputmode="numeric" maxlength="6" autocomplete="off" data-more="line.' + esc(l.id) + '.pin" value="' + esc(pins[l.id] || '') + '">') + btn('line-register', 'Register it', { id: l.id }) + '</div>') + '</div>'
        + '<div class="wad-actions">' + btn('line-on', l.on ? 'Switch off' : 'Switch on', { id: l.id, attr: ' data-on="' + (l.on ? '0' : '1') + '"', off: !l.on && !ok }) + '</div></div>';
    }).join('') : '<p class="wad-sub">No other number is listed. Add the number to the same WhatsApp Business Account at Meta first, then press the button.</p>';
    var devices = push && push.devices ? (push.devices.length ? push.devices.map(function (d) {
      return '<div class="wam-row"><div><b>' + esc(d.device || 'A phone') + '</b><small>' + esc([d.who || 'Signed in with the shared password', d.mine_only ? 'only their own chats' : 'every chat nobody else has', d.last_ok ? 'last alert ' + when(d.last_ok) : 'no alert yet'].join(' · ')) + '</small></div>'
        + '<div class="wad-actions">' + btn('push-remove', 'Remove', { id: d.id }) + '</div></div>';
    }).join('') : '<p class="wad-sub">No phone has alerts switched on yet.</p>') : '<p class="wad-sub">Loading...</p>';
    var link = w.location.origin + '/whatsapp-app';
    return card(lines + '<div class="wad-actions">' + btn('line-find', 'Look for our numbers', { small: false, icon: 'fa-magnifying-glass' }) + '</div>', 'Our other numbers',
      'A second WhatsApp number on the same Meta account, for example one for sales. Its messages come into the same Replies, marked with its name, and an answer always leaves from the number the person wrote to. Approved messages and the daily limit are shared by the account.')
      + card('<p class="wad-sub">On the phone, open this address in Chrome (Android) or Safari (iPhone), sign in with your own admin username, then choose &ldquo;Add to Home screen&rdquo;. Switch on alerts with the bell at the top. On an iPhone alerts work only from the installed app, on iOS 16.4 or later.</p>'
        + '<div class="wad-copy"><span>Address</span><code>' + esc(link) + '</code><button class="wad-btn wad-small" data-act="copy" data-copy="' + esc(link) + '">Copy</button></div>' + devices, 'Replies on your phone',
        'The Replies screen as an app, with an alert when someone is waiting for a person. A chat that someone looks after alerts that person; a chat nobody has alerts everyone.');
  }

  // ================= loading, clicks, typing =================

  async function load(tab) {
    if (!X.more().ready) return;
    if (tab === 'flows') { var r = await api().get(API + '/flows'); flows = r.flows || []; flows.team = r.team || []; }
    if (tab === 'forms') forms = await api().get(API + '/forms');
    if (tab === 'shop') shop = await api().get(API + '/shop');
  }
  async function loadPush() { try { push = await api().get(API + '/push'); } catch (e) { push = { devices: [] }; } }
  function html(tab) {
    if (tab === 'flows') return flowsHtml();
    if (tab === 'forms') return formsHtml();
    return shopHtml();
  }

  async function click(act, t) {
    var id = Number(t.getAttribute('data-id')) || 0, i = Number(t.getAttribute('data-i')) || 0, a = act.slice(5);
    var n = nodeOf(sel);
    // ----- chat flows -----
    if (a === 'flow-new') { openFlow(null); X.draw(); return; }
    if (a === 'flow-edit') { var f0 = flows.filter(function (f) { return f.id === id; })[0]; if (f0) { openFlow(f0); X.draw(); } return; }
    if (a === 'flow-close') { fe = null; X.draw(); await X.work(async function () { await load('flows'); }); return; }
    if (a === 'flow-pick') { sel = t.getAttribute('data-id'); X.draw(); var side = w.document.querySelector('.wam-side'); if (side && w.innerWidth < 760 && side.scrollIntoView) side.scrollIntoView({ block: 'nearest' }); return; }
    if (a === 'flow-add') {
      var ids = fe.graph.nodes.map(function (q) { return q.id; }), type = t.getAttribute('data-type'), at = n || fe.graph.nodes[fe.graph.nodes.length - 1];
      var nn = { id: newId('s', ids), type: type, x: at ? Math.min(5600, at.x + NODE_W + 60) : 30, y: at ? at.y + (n ? 0 : 40) : 40, text: '', next: '' };
      while (fe.graph.nodes.some(function (q) { return Math.abs(q.x - nn.x) < 40 && Math.abs(q.y - nn.y) < 40; })) nn.y += 150;
      if (type === 'choice') { nn.options = [{ id: 'o1', text: '', next: '' }, { id: 'o2', text: '', next: '' }]; nn.save = ''; nn.button = 'Choose'; }
      if (type === 'ask') { nn.check = 'any'; nn.save = ''; }
      if (type === 'form') { nn.form_id = 0; nn.button = 'Open the form'; }
      if (type === 'mark') { nn.label = ''; nn.assign = ''; }
      fe.graph.nodes.push(nn);
      if (!fe.graph.start) fe.graph.start = nn.id;
      // A step added beside the one open is joined to it, when that one leads nowhere yet.
      if (n && n.type !== 'choice' && n.type !== 'person' && n.type !== 'end' && !n.next) n.next = nn.id;
      sel = nn.id; X.draw(); return;
    }
    if (a === 'flow-first' && n) { fe.graph.start = n.id; X.draw(); return; }
    if (a === 'flow-delstep' && n) {
      if (!w.confirm('Delete this step? The steps that led to it will lead nowhere.')) return;
      fe.graph.nodes = fe.graph.nodes.filter(function (q) { return q.id !== n.id; });
      fe.graph.nodes.forEach(function (q) { if (q.next === n.id) q.next = ''; (q.options || []).forEach(function (o) { if (o.next === n.id) o.next = ''; }); });
      if (fe.graph.start === n.id) fe.graph.start = fe.graph.nodes.length ? fe.graph.nodes[0].id : '';
      sel = ''; X.draw(); return;
    }
    if (a === 'flow-addopt' && n) { n.options = n.options || []; n.options.push({ id: newId('o', n.options.map(function (o) { return o.id; })), text: '', next: '' }); X.draw(); return; }
    if (a === 'flow-delopt' && n) { n.options.splice(i, 1); X.draw(); return; }
    if (a === 'flow-insert' && n) {
      var box = w.document.querySelector('[data-more="n.text"]'), token = t.getAttribute('data-token'), pos = box && box.selectionStart != null ? box.selectionStart : String(n.text || '').length;
      n.text = (String(n.text || '').slice(0, pos) + token + String(n.text || '').slice(pos)).slice(0, 1000); X.draw(); return;
    }
    if (a === 'flow-tidy') { tidy(); X.draw(); return; }
    if (a === 'flow-try') { tryOn = !tryOn; said = []; tr = null; tryText = ''; X.draw(); if (tryOn) await X.work(runTry); return; }
    if (a === 'try-again') { said = []; tryText = ''; await X.work(runTry); return; }
    if (a === 'try-say') { said.push({ text: t.getAttribute('data-text') }); await X.work(runTry); return; }
    if (a === 'try-form') { said.push({ text: 'Filled in the form', form: true }); await X.work(runTry); return; }
    if (a === 'try-send') { if (!tryText.trim()) { toast('Type what they would answer.', 'error'); return; } said.push({ text: tryText }); tryText = ''; await X.work(runTry); return; }
    if (a === 'flow-save') {
      await X.work(async function () {
        var r = await api().post(API + '/flows', { id: fe.id || undefined, title: fe.title, starts: fe.starts, words: fe.words, graph: fe.graph });
        var keepSel = sel, keepTry = tryOn;
        openFlow(r.flow); sel = nodeOf(keepSel) ? keepSel : ''; tryOn = keepTry;
        if (tryOn) await runTry();
        toast(r.flow.problems.length ? 'Saved. It can be switched on once the list in yellow is put right.' : (r.flow.on ? 'Saved. It is on, so people get the new steps from now.' : 'Saved. Switch it on from the list when you are ready.'));
        X.load();
      });
      return;
    }
    if (a === 'flow-on') { await X.work(async function () { await api().post(API + '/flows/' + id + '/on', { on: t.getAttribute('data-on') === '1' }); await load('flows'); toast(t.getAttribute('data-on') === '1' ? 'It is on.' : 'It is off. Anyone in the middle of it has been handed back to the team.'); X.load(); }); return; }
    if (a === 'flow-del') { if (!w.confirm('Delete this chat flow and the record of who went through it?')) return; await X.work(async function () { await api().post(API + '/flows/' + id + '/delete', {}); await load('flows'); X.load(); }); return; }
    if (a === 'flow-results') { await X.work(async function () { flowRes = await api().get(API + '/flows/' + id + '/results'); flowRes.id = id; }); return; }
    if (a === 'flow-results-close') { flowRes = null; X.draw(); return; }
    if (a === 'flow-csv') { await X.work(async function () { await download(API + '/flows/' + id + '/results?csv=1', 'chat-flow.csv'); }); return; }
    // ----- forms -----
    if (a === 'form-new') { fm = { id: 0, title: '', intro: '', button: 'Fill the form', thanks: 'Thank you. We have your answers.', fields: [{ type: 'short', label: 'Your name', required: true, options: '' }] }; X.draw(); return; }
    if (a === 'form-edit') { var g0 = forms.forms.filter(function (f) { return f.id === id; })[0]; if (g0) { fm = JSON.parse(JSON.stringify(g0)); fm.fields.forEach(function (q) { q.options = (q.options || []).join('\n'); }); X.draw(); } return; }
    if (a === 'form-close') { fm = null; X.draw(); return; }
    if (a === 'form-addq') { fm.fields.push({ type: 'short', label: '', required: true, options: '' }); X.draw(); return; }
    if (a === 'form-delq') { fm.fields.splice(i, 1); X.draw(); return; }
    if (a === 'form-up' || a === 'form-down') { var j = a === 'form-up' ? i - 1 : i + 1; if (j >= 0 && j < fm.fields.length) { var tmp = fm.fields[i]; fm.fields[i] = fm.fields[j]; fm.fields[j] = tmp; } X.draw(); return; }
    if (a === 'form-save') {
      await X.work(async function () {
        var r = await api().post(API + '/forms', { id: fm.id || undefined, title: fm.title, intro: fm.intro, button: fm.button, thanks: fm.thanks, fields: fm.fields });
        fm = null; await load('forms');
        toast(r.form.problems.length ? 'Saved as a draft. Before it can go live: ' + r.form.problems[0] : 'Saved as a draft. Press "Make it live" when you are happy with it.');
      });
      return;
    }
    if (a === 'form-publish') {
      if (!w.confirm('Make this form live? WhatsApp does not let a live form change afterwards. You can always copy it and change the copy.')) return;
      await X.work(async function () { try { await api().post(API + '/forms/' + id + '/publish', {}); toast('It is live. Send it from a chat, or put it in a chat flow or a message.'); } finally { await load('forms'); X.load(); } });
      return;
    }
    if (a === 'form-copy' || a === 'form-retire' || a === 'form-del') {
      var what = a === 'form-copy' ? 'copy' : a === 'form-retire' ? 'retire' : 'delete';
      if (what === 'retire' && !w.confirm('Retire this form? Its button stops working in messages already sent. The answers are kept.')) return;
      if (what === 'delete' && !w.confirm('Delete this form?')) return;
      await X.work(async function () { await api().post(API + '/forms/' + id + '/' + what, {}); await load('forms'); X.load(); });
      return;
    }
    if (a === 'form-answers') { await X.work(async function () { fAns = await api().get(API + '/forms/' + id + '/answers'); fAns.id = id; }); return; }
    if (a === 'form-answers-close') { fAns = null; X.draw(); return; }
    if (a === 'form-csv') { await X.work(async function () { await download(API + '/forms/' + id + '/answers?csv=1', 'form-answers.csv'); }); return; }
    // ----- the shop -----
    if (a === 'item-new') { item = { id: 0, name: '', short: '', details: '', price: '', image_url: '', link: '', sort: shop.items.length + 1, on: true }; X.draw(); return; }
    if (a === 'item-edit') { var i0 = shop.items.filter(function (q) { return q.id === id; })[0]; if (i0) { item = Object.assign({}, i0, { price: i0.base_paise ? String(i0.base_paise / 100) : '' }); X.draw(); } return; }
    if (a === 'item-close') { item = null; X.draw(); return; }
    if (a === 'item-nopic') { if (item) { item.image_url = ''; X.draw(); toast('Removed. Press Save to keep it that way.'); } return; }
    if (a === 'item-save') { await X.work(async function () { await api().post(API + '/shop/items', Object.assign({}, item, { id: item.id || undefined })); item = null; await load('shop'); toast('Saved.'); X.load(); }); return; }
    if (a === 'item-del') { if (!w.confirm('Remove this from the list?')) return; await X.work(async function () { await api().post(API + '/shop/items/' + id + '/delete', {}); await load('shop'); X.load(); }); return; }
    if (a === 'pay-cancel') { if (!w.confirm('Cancel this payment request? Its pay button will stop working.')) return; await X.work(async function () { await api().post(API + '/shop/pay/' + id + '/cancel', {}); await load('shop'); }); return; }
    // ----- inside a chat -----
    if (a === 'tool') { var k = t.getAttribute('data-tool'); tool = tool === k ? '' : k; X.draw(); return; }
    if (a === 'tool-go') {
      var th = X.thread();
      if (!th) return;
      if (tool === 'form' && !tv.form) { toast('Choose the form.', 'error'); return; }
      if (tool === 'flow' && !tv.flow) { toast('Choose the flow.', 'error'); return; }
      if (tool === 'pay' && !w.confirm('Send ' + (th.name || th.shown) + ' a pay button for "' + tv.what + '"?')) return;
      // Another tool may be opened while this one is still being sent.
      var did = tool;
      await X.work(async function () {
        if (did === 'form') await api().post(API + '/forms/' + Number(tv.form) + '/send', { number: th.number });
        else if (did === 'shop') await api().post(API + '/shop/send', { number: th.number, text: tv.text });
        else if (did === 'pay') await api().post(API + '/shop/pay', { number: th.number, what: tv.what, amount: tv.amount });
        else if (did === 'flow') await api().post(API + '/flows/' + Number(tv.flow) + '/start', { number: th.number });
        toast(did === 'pay' ? 'The pay button is sent. You are told here and by email when it is paid.' : did === 'flow' ? 'The flow has started.' : 'Sent.');
        if (did === 'pay') { tv.what = ''; tv.amount = ''; }
        if (tool === did) tool = '';
        await X.reloadThread();
      });
      return;
    }
    // ----- Setup -----
    if (a === 'line-find') { await X.work(async function () { var r = await api().post(API + '/lines/find', {}); toast(r.found ? 'Found ' + r.found + (r.found === 1 ? ' other number.' : ' other numbers.') : 'No other number is on the account.'); await X.load(); }); return; }
    var lid = t.getAttribute('data-id');
    if (a === 'line-on') {
      var on = t.getAttribute('data-on') === '1';
      if (on && !w.confirm('Switch this number on? Messages people send to it will come into Replies.')) return;
      await X.work(async function () { await api().post(API + '/lines/' + lid, { on: on }); await X.load(); });
      return;
    }
    if (a === 'line-label') { await X.work(async function () { await api().post(API + '/lines/' + lid, { label: labels[lid] != null ? labels[lid] : (X.more().lines.filter(function (l) { return l.id === lid; })[0] || {}).label || '' }); delete labels[lid]; toast('Saved.'); await X.load(); }); return; }
    if (a === 'line-register') { await X.work(async function () { await api().post(API + '/lines/' + lid + '/register', { pin: pins[lid] || '' }); delete pins[lid]; toast('Registered. You can switch it on now.'); await X.load(); }); return; }
    if (a === 'push-remove') { if (!w.confirm('Stop alerts on this phone?')) return; await X.work(async function () { await api().post(API + '/push', { remove: lid }); await loadPush(); }); return; }
  }

  // Typing never redraws the page (a redraw takes the cursor away, and a click on the next
  // box would miss): the picture beside the box is patched in place. A choice from a list
  // or a tick box does redraw, because it can change which boxes there are.
  function patchNode(n) {
    var el = w.document.querySelector('.wam-board [data-node="' + n.id + '"]');
    if (!el) return;
    var box = w.document.createElement('div');
    box.innerHTML = nodeHtml(n);
    el.parentNode.replaceChild(box.firstChild, el);
    drawLines();
  }
  function patchForm() {
    var pv = w.document.querySelector('[data-form-pv]'), h = pv ? formPhone() : '';
    if (!pv) return;
    pv.style.minHeight = pv.offsetHeight + 'px';     // or a page scrolled to its end jumps
    pv.innerHTML = h;
    pv.style.minHeight = '';
  }
  function change(el, e) {
    var key = el.getAttribute('data-more'), v = el.type === 'checkbox' ? el.checked : el.value, pick = el.tagName === 'SELECT' || el.type === 'checkbox';
    var redraw = function () { if (pick && e.type === 'change') X.draw(); };
    // A chosen file says "input" and then "change": one of them is enough.
    if (key === 'it.file') { if (e.type === 'change') addPicture(el.files && el.files[0]); return; }
    // Leaving a typed box says "change" after its "input" has done the work. Redrawing then
    // would move the button under the finger that is pressing it.
    if (!pick && e.type === 'change') return;
    var m, n = nodeOf(sel);
    if (key === 'fe.title' || key === 'fe.words') { fe[key.slice(3)] = v; return; }
    if (key === 'fe.starts') { fe.starts = v; redraw(); return; }
    if (key.indexOf('n.') === 0 && n) {
      var f = key.slice(2);
      n[f] = f === 'form_id' ? Number(v) || 0 : f === 'save' ? String(v).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 24) : v;
      if (pick) redraw(); else patchNode(n);
      return;
    }
    if ((m = /^o\.(\d+)\.(text|next)$/.exec(key)) && n && n.options && n.options[Number(m[1])]) { n.options[Number(m[1])][m[2]] = v; if (pick) redraw(); else patchNode(n); return; }
    if (key === 'try.text') { tryText = v; return; }
    if (key.indexOf('fm.') === 0 && fm) { fm[key.slice(3)] = v; patchForm(); return; }
    if ((m = /^q\.(\d+)\.(label|type|required|options)$/.exec(key)) && fm && fm.fields[Number(m[1])]) { fm.fields[Number(m[1])][m[2]] = v; if (m[2] === 'type') redraw(); else patchForm(); return; }
    if (key.indexOf('it.') === 0 && item) {
      item[key.slice(3)] = v;
      if (key === 'it.price') { var pl = w.document.querySelector('[data-price-line]'); if (pl) pl.innerHTML = priceLine(v); }
      patchItem();
      return;
    }
    if (key.indexOf('tool.') === 0) {
      tv[key.slice(5)] = v;
      if (key === 'tool.amount') { var p2 = w.document.querySelector('[data-price-line]'); if (p2) p2.innerHTML = priceLine(v); }
      return;
    }
    if ((m = /^line\.(\d+)\.(label|pin)$/.exec(key))) { (m[2] === 'pin' ? pins : labels)[m[1]] = v; return; }
  }

  w.WaMore = {
    tabs: function () { return [['flows', 'Chat flows'], ['forms', 'Forms'], ['shop', 'Shop']]; },
    owns: function (tab) { return tab === 'flows' || tab === 'forms' || tab === 'shop'; },
    html: html, load: load, click: click, change: change, drawn: drawn, threadTools: threadTools,
    setupHtml: function () { if (!push && X.more().ready) { push = {}; loadPush().then(X.draw); } return setupHtml(); },
    _t: { tidy: tidy, priceLine: priceLine, exampleGraph: exampleGraph }
  };
})(window);
