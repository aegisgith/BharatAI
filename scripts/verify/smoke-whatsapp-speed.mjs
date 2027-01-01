// The WhatsApp screen asks the database in groups (1 Jan 2027, src/lib/read-together.ts): our
// database is in the eastern USA, and one trip per question took the team 5 to 11 seconds.
// Checks: a visit takes a handful of trips, and the answer is the same letter for letter when
// the database refuses every group and each question has to go alone.
// Run after `npm run build`:  node scripts/verify/smoke-whatsapp-speed.mjs
import { talksWorld, checker, ADMIN } from './talks-world.mjs';

const { check, done } = checker();
const W = await talksWorld({ seedTalks: false });
const { db, read, env, hit } = W;
for (const f of ['0064_event_photos', '0065_whatsapp', '0066_whatsapp_template_spec', '0079_whatsapp_inbox', '0080_whatsapp_more', '0081_whatsapp_lists']) db.exec(read(`migrations/${f}.sql`));
for (let b = 1; b <= 20; b++) db.run("INSERT INTO wa_batches (id, kind, template, title, status, total) VALUES (?, ?, 'tpl', ?, 'done', 30)", [b, b % 5 ? 'custom' : 'photos', 'Send ' + b]);
for (let i = 0; i < 1500; i++) {
  const b = 1 + i % 20, photo = b % 5 === 0, s = ['sent', 'delivered', 'read', 'failed'][i % 4];
  db.run("INSERT INTO wa_messages (kind, wa_number, person, template, status, error, error_code, batch_id, sent_at) VALUES (?, ?, ?, 'tpl', ?, ?, ?, ?, '2026-12-20 10:00:00')",
    [photo ? 'photos' : 'custom', '9198' + (10000000 + i), photo ? 'a' + i : '', s, s === 'failed' ? 'Not on WhatsApp' : null, s === 'failed' ? 131026 : null, b]);
  if (photo) db.run("INSERT INTO photo_downloads (person, photo_id, last_at) VALUES (?, 1, '2026-12-21 10:00:00')", ['a' + i]);
}
for (let i = 0; i < 30; i++) db.run("INSERT INTO wa_contacts (wa_number, name, last_in_at, unread) VALUES (?, ?, '2026-12-28 12:00:00', 1)", ['9198' + (10000000 + i), 'Chat ' + i]);

let trips = 0, refuse = false;
const D1 = env.DB, counted = (st) => ({ _rows: () => st._rows(), bind(...a) { st.bind(...a); return this; }, first() { trips++; return st.first(); }, all() { trips++; return st.all(); }, run() { trips++; return st.run(); } });
env.DB = { prepare: (sql) => counted(D1.prepare(sql)), batch: async (list) => { trips++; if (refuse) throw new Error('D1_ERROR: refused'); return D1.batch(list); } };
const visit = async (path) => { trips = 0; const r = await hit('GET', path, undefined, { Authorization: 'Bearer ' + ADMIN }); return { ...r, trips }; };

const first = await visit('/api/admin/whatsapp'), again = await visit('/api/admin/whatsapp');
check('the first visit: 20 sends, photos counted, at most 9 trips', first.status === 200 && first.json.batches.length === 20 && first.json.batches.some(b => b.saved_after > 0) && first.trips <= 9, first.trips);
check('every visit after it: at most 4 trips', again.trips <= 4, again.trips);
check('both visits say the same', first.text === again.text);
const chats = await visit('/api/admin/whatsapp/inbox');
check('the chats: 30 rows in at most 4 trips', chats.json?.rows?.length === 30 && chats.trips <= 4, chats.trips);
refuse = true;
const alone = await visit('/api/admin/whatsapp'), chatsAlone = await visit('/api/admin/whatsapp/inbox');
check('groups refused: each question goes alone and the screen is the same', alone.text === again.text && alone.trips > 20, alone.trips);
check('groups refused: the chats are the same', chatsAlone.text === chats.text);
done();
