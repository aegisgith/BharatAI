/* Admin -> Analytics, under "How networking is going" (6 Dec 2026): the parts of
 * src/routes/networking-plus.ts the team looks after. One global, AdminNetPlus, loaded by
 * loadNetworkingHealth() in the admin page the first time Analytics opens.
 *  - the numbers: Interested taps, matches, badge scans, "Find people for me" searches,
 *    withdrawn requests, blocks, Meeting Zone tables given, "people you met" emails;
 *  - reports from attendees, open first, each marked done when someone has looked;
 *  - the Meeting Zone: how many tables and where (0 tables switches it off);
 *  - Hosted Buyers: who carries the mark in the app.
 * Bump NET_ADMIN_VERSION in src/index.tsx with this file.
 */
(function () {
  'use strict';
  var EVENTS = [[3, 'AI Agent Summit 2027'], [2, 'Delhi 2027'], [1, 'Mumbai 2026']];
  var state = { ev: 3, api: null, host: null };
  function h(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function when(t) {
    var d = new Date(String(t || '').replace(' ', 'T') + 'Z');
    return isNaN(d) ? '' : d.toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' });
  }
  var BTN = 'min-height:40px;background:#C84F00;color:#fff;border:0;';
  function tile(big, label, note) {
    return '<div class="glass rounded-xl p-4"><div class="text-2xl font-bold">' + h(big) + '</div><div class="text-xs text-gray-400">' + h(label) + '</div>'
      + (note ? '<div class="text-[11px] text-gray-500 mt-1 leading-snug">' + h(note) + '</div>' : '') + '</div>';
  }
  function say(id, text, bad) { var el = document.getElementById(id); if (el) { el.textContent = text || ''; el.style.color = bad ? '#F97066' : ''; } }

  function render(host, api, ev) {
    state.host = host; state.api = api;
    if (ev) state.ev = ev;
    draw();
  }
  async function draw() {
    var host = state.host, api = state.api, ev = state.ev;
    if (!host) return;
    host.innerHTML = '<p class="text-xs text-gray-500">Loading...</p>';
    var s, reps, hosted;
    try {
      var all = await Promise.all([
        api.get('/api/admin/net/summary?ev=' + ev),
        api.get('/api/admin/net/reports?ev=' + ev),
        api.get('/api/admin/net/hosted?ev=' + ev),
      ]);
      s = all[0]; reps = all[1]; hosted = all[2];
    } catch (e) {
      host.innerHTML = '<p class="text-xs text-gray-500">The networking extras did not load: ' + h(e && e.message || e) + '</p>';
      return;
    }
    var pick = '<div class="flex flex-wrap gap-2 mb-3">' + EVENTS.map(function (x) {
      var on = x[0] === ev;
      return '<button type="button" data-anp-ev="' + x[0] + '" class="px-3 rounded-lg text-xs font-semibold" style="min-height:36px;' + (on ? 'background:#C84F00;color:#fff;' : 'border:1px solid rgba(148,163,184,0.4);') + '">' + h(x[1]) + '</button>';
    }).join('') + '</div>';
    var setup = s.ready ? '' : '<div class="rounded-xl p-3 mb-3 text-xs" style="background:rgba(245,158,11,0.12);border:1px solid rgba(245,158,11,0.35);">'
      + '<strong>One database change is waiting.</strong> Until it runs, Interested, block and report say "being switched on"; everything else here works. In a terminal, from the project folder:'
      + '<pre class="mt-2 whitespace-pre-wrap" style="font-size:11px;">' + h(s.migration) + '\nnpx wrangler d1 execute bharatai-production --remote --command "INSERT OR IGNORE INTO d1_migrations (name) VALUES (\'0072_networking_plus.sql\')"</pre></div>';
    var z = s.zone || {};
    var tiles = '<div class="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">'
      + tile(s.interested, 'Interested taps', s.matches + ' became a match (both tapped)')
      + tile(s.scans, 'Badges scanned to connect', 'Free on every pass')
      + tile(s.concierge, '"Find people for me" searches', '')
      + tile(s.zone_tables_given, 'Meeting Zone tables given', z.on ? z.tables + ' tables at ' + z.where : 'The Meeting Zone is off')
      + tile(s.withdrawn, 'Requests withdrawn', 'By the person who asked')
      + tile(s.blocks, 'Blocks', s.reports_open + ' report' + (s.reports_open === 1 ? '' : 's') + ' waiting for a look')
      + tile(s.hosted, 'Hosted Buyers', '')
      + tile(s.followups, '"The people you met" emails', 'The day after the event, for a week')
      + '</div>';
    var list = (reps && reps.reports) || [];
    var reports = '<h4 class="font-semibold text-sm mt-2 mb-2">Reports from attendees</h4>'
      + (list.length ? '<div class="space-y-2 mb-5">' + list.map(function (r) {
          var open = r.status === 'open';
          return '<div class="glass rounded-xl p-3' + (open ? '' : ' opacity-60') + '">'
            + '<div class="flex flex-wrap items-start gap-2"><div class="flex-1 min-w-[14rem]">'
            + '<p class="text-sm"><strong>' + h(r.reason_words) + '</strong> about <strong>' + h(r.about_name || 'attendee ' + r.about_id) + '</strong>' + (r.about_company ? ', ' + h(r.about_company) : '')
            + (Number(r.about_reports) > 1 ? ' <span class="text-[11px] px-2 py-0.5 rounded-full" style="background:rgba(240,68,56,0.15);color:#F97066;">' + r.about_reports + ' reports about them</span>' : '') + '</p>'
            + '<p class="text-xs text-gray-400 mt-0.5">' + h(r.about_email || '') + ' &middot; attendee ' + h(r.about_id) + '</p>'
            + (r.detail ? '<p class="text-xs mt-1.5" style="white-space:pre-wrap;">' + h(r.detail) + '</p>' : '')
            + '<p class="text-[11px] text-gray-500 mt-1.5">From ' + h(r.by_name || 'attendee ' + r.by_id) + (r.by_company ? ', ' + h(r.by_company) : '') + ' (' + h(r.by_email || '') + ') &middot; ' + h(when(r.created_at))
            + (open ? '' : ' &middot; marked done' + (r.handled_by ? ' by ' + h(r.handled_by) : '') + (r.handled_at ? ', ' + h(when(r.handled_at)) : '')) + '</p></div>'
            + '<button type="button" data-anp-done="' + Number(r.id) + '" data-on="' + (open ? '1' : '0') + '" class="px-3 rounded-lg text-xs font-semibold" style="' + (open ? BTN : 'min-height:40px;border:1px solid rgba(148,163,184,0.4);') + '">' + (open ? 'Mark done' : 'Open again') + '</button>'
            + '</div></div>';
        }).join('') + '</div>' : '<p class="text-xs text-gray-500 mb-5">' + (reps && reps.ready === false ? 'Reports start once the database change above has run.' : 'No reports. Each one also comes to the team inbox by email.') + '</p>');
    var zone = '<h4 class="font-semibold text-sm mb-1">Meeting Zone</h4>'
      + '<p class="text-xs text-gray-400 mb-2">An accepted meeting with no place of its own gets the lowest table free for its whole time, and both people are told. 0 tables switches it off.</p>'
      + '<div class="flex flex-wrap items-end gap-2 mb-5">'
      + '<label class="text-xs text-gray-400">Tables<br><input id="anp-tables" type="number" min="0" max="500" value="' + Number(z.tables || 0) + '" class="px-3 py-2 rounded-lg text-sm w-24" style="min-height:40px;"></label>'
      + '<label class="text-xs text-gray-400 flex-1 min-w-[14rem]">Where (shown in the app)<br><input id="anp-where" maxlength="120" value="' + h(z.where || 'Meeting Zone') + '" class="px-3 py-2 rounded-lg text-sm w-full" style="min-height:40px;"></label>'
      + '<button type="button" data-anp-zone class="px-4 rounded-lg text-xs font-semibold" style="' + BTN + '">Save</button><span id="anp-zone-msg" class="text-xs"></span></div>';
    var people = (hosted && hosted.people) || [];
    var buyers = '<h4 class="font-semibold text-sm mb-1">Hosted Buyers</h4>'
      + '<p class="text-xs text-gray-400 mb-2">Buyers the team approved from /hosted-buyers (Inquiries, type Hosted Buyer). First give them a complimentary VIP Pass: Attendees, Add Attendee, VIP Pass, then Complimentary. Then add them here: the app marks them Hosted Buyer, and exhibitors can filter for them.</p>'
      + (people.length ? '<div class="space-y-1.5 mb-2">' + people.map(function (p) {
          return '<div class="flex flex-wrap items-center gap-2 glass rounded-lg px-3 py-2"><span class="text-sm flex-1 min-w-[12rem]"><strong>' + h(p.name) + '</strong>' + (p.job_title || p.company ? ', ' + h([p.job_title, p.company].filter(Boolean).join(', ')) : '')
            + ' <span class="text-[11px] text-gray-500">' + h(p.email || '') + ' &middot; ' + h(p.badge_type || '') + (p.payment_status ? ' (' + h(p.payment_status) + ')' : '') + '</span></span>'
            + '<button type="button" data-anp-unhost="' + Number(p.id) + '" class="px-3 rounded-lg text-xs" style="min-height:36px;border:1px solid rgba(148,163,184,0.4);">Remove</button></div>';
        }).join('') + '</div>' : '<p class="text-xs text-gray-500 mb-2">None yet.</p>')
      + '<div class="flex flex-wrap items-center gap-2"><input id="anp-host-who" placeholder="Their email, or attendee number" class="px-3 py-2 rounded-lg text-sm flex-1 min-w-[14rem]" style="min-height:40px;">'
      + '<button type="button" data-anp-host class="px-4 rounded-lg text-xs font-semibold" style="' + BTN + '">Add</button><span id="anp-host-msg" class="text-xs"></span></div>';
    host.innerHTML = '<h3 class="font-semibold text-sm mb-2"><i class="fas fa-star text-primary-400 mr-2"></i>Matches, scans, reports and the Meeting Zone</h3>' + pick + setup + tiles + reports + zone + buyers;
  }

  document.addEventListener('click', async function (e) {
    var t = e.target && e.target.closest ? e.target : null;
    if (!t || !state.host || !state.host.contains(t)) return;
    var api = state.api, b;
    if ((b = t.closest('[data-anp-ev]'))) { state.ev = Number(b.getAttribute('data-anp-ev')); draw(); return; }
    if ((b = t.closest('[data-anp-done]'))) {
      b.disabled = true;
      try { await api.post('/api/admin/net/reports/' + Number(b.getAttribute('data-anp-done')) + '/done', { done: b.getAttribute('data-on') === '1' }); } catch (err) { b.disabled = false; alert(err && err.message || 'That did not save.'); return; }
      draw(); return;
    }
    if ((b = t.closest('[data-anp-zone]'))) {
      var tables = Number((document.getElementById('anp-tables') || {}).value || 0), where = (document.getElementById('anp-where') || {}).value || '';
      try { var z = await api.put('/api/admin/net/zone', { ev: state.ev, tables: tables, where: where }); say('anp-zone-msg', z.on ? 'Saved: ' + z.tables + ' tables.' : 'Saved: the Meeting Zone is off.'); }
      catch (err) { say('anp-zone-msg', err && err.message || 'That did not save.', true); }
      return;
    }
    if ((b = t.closest('[data-anp-host]')) || (b = t.closest('[data-anp-unhost]'))) {
      var on = b.hasAttribute('data-anp-host');
      var who = on ? ((document.getElementById('anp-host-who') || {}).value || '').trim() : b.getAttribute('data-anp-unhost');
      if (!who) { say('anp-host-msg', 'Type their email or attendee number.', true); return; }
      try { var r = await api.post('/api/admin/net/hosted', { ev: state.ev, who: who, on: on }); draw(); setTimeout(function () { say('anp-host-msg', (on ? 'Added ' : 'Removed ') + (r.name || '') + '.'); }, 50); }
      catch (err) { say('anp-host-msg', (err && err.data && err.data.error) || (err && err.message) || 'That did not save.', true); }
    }
  });

  window.AdminNetPlus = { render: render };
})();
