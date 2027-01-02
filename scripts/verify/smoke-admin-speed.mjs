// The admin screens ask the database in groups (1 Jan 2027, src/lib/read-together.ts): our
// database is in the eastern USA and the team is in India, so the Overview board's 28 questions,
// one after another, took 10 seconds. Checks: each screen takes a few trips, and the answer is the
// same letter for letter when the database refuses every group and each question has to go alone.
// Run after `npm run build`:  node scripts/verify/smoke-admin-speed.mjs
import { talksWorld, checker, ADMIN } from './talks-world.mjs';

const { check, done } = checker();
const W = await talksWorld({ seedTalks: false });
const { db, read, env, hit } = W;
for (const f of ['0051_leads_and_daily_checkins', '0056_free_pass_waitlist', '0059_group_orders']) db.exec(read(`migrations/${f}.sql`));
const ago = (d) => new Date(Date.now() - d * 864e5).toISOString().slice(0, 19).replace('T', ' ');
const BADGES = ['Visitor Pass', 'Delegate Pass', 'VIP Pass', 'Exhibitor', 'Visitor Pass', 'Premium Delegate Pass'];
for (let i = 1; i <= 120; i++) {
  db.run("INSERT INTO attendees (id, event_id, name, email, role, badge_type, payment_status, main_event, rsvp_status, rsvp_at, notified_at, last_login_at, arrival_time, entry_slot, entry_status) VALUES (?, ?, ?, ?, 'attendee', ?, ?, 1, ?, ?, ?, ?, ?, ?, ?)",
    [i, i % 9 === 0 ? 3 : 1, 'Person ' + i, `p${i}@example.com`, i % 9 === 0 ? 'Buyer Pass' : BADGES[i % 6], ['paid', 'pending', '', 'waived'][i % 4], ['confirmed', 'declined', null][i % 3], ago(i % 20), i % 5 ? ago(10) : null, i % 2 ? ago(5) : null, i % 3 ? '10:30' : null, i % 4 ? '' : 'Friday 20 Nov, 1 pm to 5 pm', i % 30 === 0 ? 'waitlisted' : null]);
  const trail = ['notify.open', 'card.open', 'card.fail', 'app.boot_fail', 'networking.auto', 'help.sent.card', 'pass.open'][i % 7];
  db.run("INSERT INTO admin_audit (actor, action, entity, entity_id, detail, created_at) VALUES ('x', ?, 'attendee', ?, '{\"reason\":\"no photo\",\"browser\":\"Chrome\"}', ?)", [trail, String(i), ago(i % 12)]);
}
db.run("INSERT INTO admin_audit (actor, action, entity, entity_id, created_at) VALUES ('x', 'summit.confirm', 'attendee', '9', '2026-12-20 10:00:00'), ('x', 'summit.confirm', 'attendee', '9', '2026-12-21 10:00:00')");
for (let i = 1; i <= 8; i++) db.run("INSERT INTO campaigns (id, kind, title, status, created_at) VALUES (?, ?, 'Run', ?, ?)", [i, ['networking', 'event_week', 'entry_slot', 'entry_reoffer'][i % 4], i > 4 ? 'done' : 'running', ago(30)]);
for (let i = 1; i <= 60; i++) db.run("INSERT INTO campaign_recipients (campaign_id, attendee_id, email, status, sent_at) VALUES (?, ?, ?, 'sent', ?)", [1 + i % 8, i, `p${i}@example.com`, ago(9)]);

let trips = 0, refuse = false;
const D1 = env.DB, counted = (st) => ({ _rows: () => st._rows(), bind(...a) { st.bind(...a); return this; }, first() { trips++; return st.first(); }, all() { trips++; return st.all(); }, run() { trips++; return st.run(); } });
env.DB = { prepare: (sql) => counted(D1.prepare(sql)), batch: async (list) => { trips++; if (refuse) throw new Error('D1_ERROR: refused'); return D1.batch(list); } };
const visit = async (path) => { trips = 0; const r = await hit('GET', path, undefined, { Authorization: 'Bearer ' + ADMIN }); return { ...r, trips }; };

// screen, trips at most once the server has looked at the tables, something it must say
const SCREENS = [
  ['the Overview board', '/api/admin/events/1/board', 2, j => j.passes.length >= 5 && j.todo.summit_sales.registered === 13 && j.todo.waitlist.total > 0],
  ['the lunch and sign-in counts', '/api/admin/events/1/lunch-stats', 3, j => j.totalAttendees === 107 && j.notifyAuto && j.timeSlots.length === 1],
  ['the help numbers', '/api/admin/help-stats', 2, j => j.steps.length >= 5 && j.recent.length > 20 && j.recent[0].name.startsWith('Person ')],
  ['the networking email', '/api/admin/netmail-status', 3, j => j.stats.sent > 0 && j.auto.sent > 0 && j.open_run],
  ['the event week email', '/api/admin/event-week/status', 3, j => j.left.all > 0 && j.stats.sent > 0 && j.open_run],
  ['the entry times', '/api/admin/entry-slots/status', 3, j => j.slots.some(s => s.given > 0) && j.without > 0 && j.open_run],
  ['the analytics', '/api/admin/events/1/analytics', 2, j => j.attendeesByBadge.length >= 5 && j.recentRegistrations.length === 10],
  ['the campus panels', '/api/admin/panels', 3, j => Array.isArray(j) && j.length >= 2],
  ['the AI Agent Summit', '/api/admin/agent-summit/overview', 2, j => j.passes.length === 13 && j.passes.find(p => p.id === 9).confirmed_at === '2026-12-21 10:00:00' && j.passes.filter(p => p.confirmed_at).length === 1],
];
const timeless = (t) => t.replace(/"cron_seen_seconds":\d+/g, '');
for (const [name, path, most, says] of SCREENS) {
  await visit(path);
  refuse = false; const grouped = await visit(path);
  refuse = true; const alone = await visit(path); refuse = false;
  check(`${name}: at most ${most} trips`, grouped.status === 200 && grouped.trips <= most, grouped.status + ' ' + grouped.trips);
  check(`${name}: the numbers are there`, says(grouped.json), grouped.text.slice(0, 300));
  check(`${name}: groups refused, each question goes alone, the same answer`, timeless(alone.text) === timeless(grouped.text) && alone.trips > grouped.trips, alone.trips);
}
done();
