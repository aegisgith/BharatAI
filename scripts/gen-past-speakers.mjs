// The Mumbai 2026 speakers on /past-speakers (7 Dec 2026).
//
// Who counts as having spoken: a speaker published in the app (Admin → Conference, D1) who is
// also in the Mumbai event photos (src/data/speaker-photos.json, the face match of 23–24 Nov).
// That rule leaves out the people listed on the programme whom nobody photographed there,
// including every minister and the officials who never came (see the handbook). Nobody is
// named as a past speaker from an older list.
//
//   node scripts/gen-past-speakers.mjs --record  freeze scripts/data/mumbai-2026-speakers.json
//                                                from scripts/data/programme.json (Mumbai only)
//   node scripts/gen-past-speakers.mjs           write the cards into public/past-speakers.html
//   node scripts/gen-past-speakers.mjs --check   fail if the page is not up to date
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const ROOT = new URL('../', import.meta.url);
const RECORD = new URL('scripts/data/mumbai-2026-speakers.json', ROOT);
const PAGE = new URL('public/past-speakers.html', ROOT);
const START = '<!-- mumbai-speakers:start (made by scripts/gen-past-speakers.mjs from scripts/data/mumbai-2026-speakers.json: do not edit here) -->';
const END = '<!-- mumbai-speakers:end -->';
const read = (u) => readFileSync(u, 'utf8');

if (process.argv.includes('--record')) {
  const p = JSON.parse(read(new URL('scripts/data/programme.json', ROOT)));
  // programme.json follows whichever event sync:programme last pulled; the record is Mumbai's.
  if (!p.event || p.event.id !== 1) { console.error('gen-past-speakers: programme.json is not Mumbai 2026 (event 1); the record was not changed'); process.exit(1); }
  const photos = JSON.parse(read(new URL('src/data/speaker-photos.json', ROOT)));
  const seen = new Map();
  for (const person of Object.values(photos.people)) for (const id of person.speakers || []) seen.set(id, (seen.get(id) || 0) + person.photos.length);
  // Not in the photos, but the organiser has said they spoke. Add someone here only on the
  // organiser's word, with the date.
  const CONFIRMED = { 28: 'the organiser, 24 Nov 2026: his NoBroker Innovation Talk happened' };
  const spoke = (s) => seen.has(s.id) || s.id in CONFIRMED;
  const speakers = p.speakers.filter((s) => s.is_published && spoke(s)).sort((a, b) => a.sort_order - b.sort_order || a.id - b.id)
    .map((s) => ({ id: s.id, name: s.name, role: s.role || '', organisation: s.organisation || '', photo_url: s.photo_url, ...(seen.has(s.id) ? { event_photos: seen.get(s.id) } : { confirmed_by: CONFIRMED[s.id] }) }));
  const left_out = p.speakers.filter((s) => !spoke(s)).map((s) => s.name);
  writeFileSync(RECORD, JSON.stringify({
    about: 'Bharat AI Innovation Mumbai 2026 (20–21 Nov 2026, World Trade Center Mumbai): the published speakers who are also in the event photos, or whom the organiser confirmed. Order: the app\'s (government rank first). Frozen 7 Dec 2026 from scripts/data/programme.json (pulled 25 Nov) and src/data/speaker-photos.json. The people under not_seen were on the programme but are in no event photo; name one as a past speaker only once the organiser confirms they spoke.',
    generated_from: { programme: p.generated_at, photos: photos.generated },
    speakers,
    not_seen: left_out,
  }, null, 1) + '\n');
  console.log(`gen-past-speakers: recorded ${speakers.length} speakers; ${left_out.length} on the programme but in no photo`);
  process.exit(0);
}

const sharp = createRequire(new URL('package.json', ROOT))('sharp');
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// The app's words, with only stray ends tidied: a trailing dash, a lower-case first letter.
const tidy = (t) => { const x = String(t || '').trim().replace(/\s*[-–—]\s*$/, '').trim(); return x ? x[0].toUpperCase() + x.slice(1) : ''; };
const record = JSON.parse(read(RECORD));
const cards = [];
for (const s of record.speakers) {
  const file = new URL('public' + s.photo_url, ROOT);
  const m = await sharp(file.pathname.replace(/^\/([A-Za-z]:)/, '$1')).metadata();
  const role = tidy(s.role), org = tidy(s.organisation);
  const words = [role, org].filter(Boolean).join(', ');
  cards.push(`                    <article class="speaker-card ps-card" data-search="${esc([s.name, role, org].join(' ').toLowerCase())}">
                        <div class="speaker-photo-wrap">
                            <img loading="lazy" decoding="async" width="${m.width}" height="${m.height}" src="${esc(s.photo_url)}" alt="${esc(s.name + (words ? ', ' + words : ''))}" class="speaker-photo">
                        </div>
                        <h4>${esc(s.name)}</h4>
${role ? `                        <p class="ps-role">${esc(role)}</p>\n` : ''}${org ? `                        <p class="ps-org">${esc(org)}</p>\n` : ''}                    </article>`);
}
const block = `${START}
            <div class="speaker-category ps-category reveal" data-category="mumbai">
                <div class="ps-cat-head">
                    <h3>Bharat AI Innovation Mumbai 2026</h3>
                    <span class="ps-cat-count">${cards.length}</span>
                </div>
                <p class="ps-cat-blurb">They spoke, chaired a panel or led a workshop on 20–21 November 2026 at World Trade Center Mumbai.</p>
                <div class="speakers-grid ps-grid">
${cards.join('\n')}
                </div>
            </div>
            ${END}`;

const page = read(PAGE);
const a = page.indexOf(START), b = page.indexOf(END);
if (a < 0 || b < a) { console.error('gen-past-speakers: the mumbai-speakers markers are missing from public/past-speakers.html'); process.exit(1); }
const out = page.slice(0, a) + block + page.slice(b + END.length);
if (process.argv.includes('--check')) {
  if (out !== page) { console.error('gen-past-speakers: public/past-speakers.html is out of date. Run node scripts/gen-past-speakers.mjs'); process.exit(1); }
  console.log(`gen-past-speakers: public/past-speakers.html is up to date (${cards.length} Mumbai speakers)`);
} else {
  writeFileSync(PAGE, out);
  console.log(`gen-past-speakers: wrote ${cards.length} Mumbai speakers into public/past-speakers.html`);
}
