// The Mumbai 2026 speakers on /past-speakers (7 Dec 2026): the conference speakers, then the
// Innovation Talks speakers.
//
// Who counts as having spoken: someone published in the app (Admin → Conference, D1) who is
// also in the Mumbai event photos (src/data/speaker-photos.json, the face match of 23–24 Nov).
// For the conference that is the speaker's id in people[].speakers; for an Innovation Talk it is
// the talk's id in people[].talks. That rule leaves out the people listed on the programme whom
// nobody photographed there, including every minister and the officials who never came (see the
// handbook). Nobody is named as a past speaker from an older list.
//
//   node scripts/gen-past-speakers.mjs --record   freeze the conference speakers into
//                                                 scripts/data/mumbai-2026-speakers.json
//                                                 from scripts/data/programme.json (Mumbai only)
//   node scripts/gen-past-speakers.mjs --record-talks <file>
//                                                 freeze the Innovation Talks speakers from the
//                                                 app's public list, saved to <file> from
//                                                 https://bharataiinnovation.com/api/events/1/innovation-talks
//   node scripts/gen-past-speakers.mjs            write the cards into public/past-speakers.html
//   node scripts/gen-past-speakers.mjs --check    fail if the page is not up to date
//
// "Watch the clip" links come from scripts/data/youtube-shorts.json (the channel's Shorts that name
// one person). A Short is never on its own the proof that someone spoke.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = new URL('../', import.meta.url);
const RECORD = new URL('scripts/data/mumbai-2026-speakers.json', ROOT);
const SHORTS = new URL('scripts/data/youtube-shorts.json', ROOT);
const PAGE = new URL('public/past-speakers.html', ROOT);
const START = '<!-- mumbai-speakers:start (made by scripts/gen-past-speakers.mjs from scripts/data/mumbai-2026-speakers.json: do not edit here) -->';
const END = '<!-- mumbai-speakers:end -->';
const read = (u) => readFileSync(u, 'utf8');
const publicFile = (url) => fileURLToPath(new URL('public' + url, ROOT));
// A name as a key: no titles, no brackets, no punctuation.
const key = (n) => String(n).toLowerCase().replace(/\(.*?\)/g, ' ').replace(/\b(dr|mr|ms|mrs|shri|smt|prof|justice)\b\.?/g, ' ').replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim();
const samePerson = (a, b) => { const x = key(a).split(' '), y = key(b).split(' '); return x.join(' ') === y.join(' ') || (x[0] === y[0] && x[x.length - 1] === y[y.length - 1]); };
// The app's words, with only stray ends tidied.
const tidy = (t) => { const x = String(t || '').replace(/\s+/g, ' ').trim().replace(/\s*[-–—]\s*$/, '').replace(/(?<!\b(?:Ltd|Inc|Co|Corp|Pvt))\.$/, '').trim(); return x ? x[0].toUpperCase() + x.slice(1) : ''; };
const tidyName = (n) => String(n).trim().replace(/^(Mr|Ms|Mrs)\.?\s+/, '').replace(/^Dr\s+/, 'Dr. ');
const tidyTopic = (t) => tidy(String(t || '').replace(/\s*--\s*/g, ': '));
const slug = (n) => key(n).replace(/ /g, '-');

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
  const old = existsSync(RECORD) ? JSON.parse(read(RECORD)) : {};
  writeFileSync(RECORD, JSON.stringify({
    ...old,
    about: 'Bharat AI Innovation Mumbai 2026 (20–21 Nov 2026, World Trade Center Mumbai): the published speakers who are also in the event photos, or whom the organiser confirmed. Order: the app\'s (government rank first). Frozen 7 Dec 2026 from scripts/data/programme.json (pulled 25 Nov) and src/data/speaker-photos.json. The people under not_seen were on the programme but are in no event photo; name one as a past speaker only once the organiser confirms they spoke. The talks list (Innovation Talks) follows the same rule, by talk id.',
    generated_from: { programme: p.generated_at, photos: photos.generated },
    speakers,
    not_seen: left_out,
  }, null, 1) + '\n');
  console.log(`gen-past-speakers: recorded ${speakers.length} speakers; ${left_out.length} on the programme but in no photo`);
  process.exit(0);
}

const talksAt = process.argv.indexOf('--record-talks');
if (talksAt > 0) {
  const file = process.argv[talksAt + 1];
  const talks = file && existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;
  if (!Array.isArray(talks) || !talks.length || talks.some((t) => t.event_id !== 1)) { console.error('gen-past-speakers: give the saved Mumbai list: --record-talks <file from https://bharataiinnovation.com/api/events/1/innovation-talks>'); process.exit(1); }
  const record = JSON.parse(read(RECORD));
  const photos = JSON.parse(read(new URL('src/data/speaker-photos.json', ROOT)));
  const seen = new Map();
  for (const person of Object.values(photos.people)) for (const id of person.talks || []) seen.set(id, (seen.get(id) || 0) + person.photos.length);
  // The app's photo, except where it is not a face. A photo the app keeps under /api/uploads/ is
  // copied once into public/images/past-speakers/talks/<name>.webp (7 Dec 2026: six of them).
  const PHOTO_OVERRIDE = { 34: '/images/talks/azharuddin-khan.webp' }; // the app holds the Jade Global logo for him
  const talks_out = [], not_seen = [], already = [], missing = [];
  for (const t of talks) {
    const name = tidyName(t.speaker_name);
    if (record.speakers.some((s) => samePerson(s.name, name))) { already.push(name); continue; }
    if (t.status === 'cancelled') { not_seen.push({ name, why: 'the talk is cancelled in the app' }); continue; }
    if (!seen.has(t.id)) { not_seen.push({ name, why: 'in no event photo' }); continue; }
    const app = t.speaker_photo_url || '';
    const photo_url = PHOTO_OVERRIDE[t.id] || (app.startsWith('/images/') ? app : `/images/past-speakers/talks/${slug(name)}.webp`);
    if (!existsSync(publicFile(photo_url))) missing.push(`${name}: ${photo_url} (the app has ${app || 'no photo'})`);
    talks_out.push({ talk_id: t.id, name, role: t.speaker_title || '', organisation: t.company || '', topic: t.topic || '', when: t.time_slot || '', hall: t.hall || '', photo_url, event_photos: seen.get(t.id) });
  }
  if (missing.length) { console.error('gen-past-speakers: no photo file for\n  ' + missing.join('\n  ') + '\nCopy the app\'s photo there (480px WebP) and run again.'); process.exit(1); }
  record.talks_from = { list: 'https://bharataiinnovation.com/api/events/1/innovation-talks', read: new Date().toISOString().slice(0, 10), photos: photos.generated };
  record.talks = talks_out;
  record.talks_not_seen = not_seen;
  record.talks_listed_above = already;
  writeFileSync(RECORD, JSON.stringify(record, null, 1) + '\n');
  console.log(`gen-past-speakers: recorded ${talks_out.length} Innovation Talks speakers; ${already.length} already among the conference speakers; ${not_seen.length} left out (${not_seen.map((x) => x.name).join(', ')})`);
  process.exit(0);
}

const sharp = createRequire(new URL('package.json', ROOT))('sharp');
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const record = JSON.parse(read(RECORD));
const shorts = existsSync(SHORTS) ? JSON.parse(read(SHORTS)).shorts : [];
const clipOf = (name) => shorts.find((s) => samePerson(s.name, name));

const card = async (s, topic) => {
  const m = await sharp(publicFile(s.photo_url)).metadata();
  const name = tidyName(s.name), role = tidy(s.role), org = tidy(s.organisation), talk = topic ? tidyTopic(topic) : '';
  const words = [role, org].filter(Boolean).join(', ');
  const clip = clipOf(name);
  return `                    <article class="speaker-card ps-card" data-search="${esc([name, role, org, talk].join(' ').toLowerCase())}">
                        <div class="speaker-photo-wrap">
                            <img loading="lazy" decoding="async" width="${m.width}" height="${m.height}" src="${esc(s.photo_url)}" alt="${esc(name + (words ? ', ' + words : ''))}" class="speaker-photo">
                        </div>
                        <h4>${esc(name)}</h4>
${role ? `                        <p class="ps-role">${esc(role)}</p>\n` : ''}${org ? `                        <p class="ps-org">${esc(org)}</p>\n` : ''}${talk ? `                        <p class="ps-topic">“${esc(talk)}”</p>\n` : ''}${clip ? `                        <a class="ps-watch" href="https://www.youtube.com/shorts/${clip.id}" target="_blank" rel="noopener" aria-label="Watch a clip of ${esc(name)} on YouTube">Watch the clip</a>\n` : ''}                    </article>`;
};
const group = (h3, blurb, cards, id) => `            <div class="speaker-category ps-category reveal" data-category="mumbai"${id ? ` id="${id}"` : ''}>
                <div class="ps-cat-head">
                    <h3>${h3}</h3>
                    <span class="ps-cat-count">${cards.length}</span>
                </div>
                <p class="ps-cat-blurb">${blurb}</p>
                <div class="speakers-grid ps-grid">
${cards.join('\n')}
                </div>
            </div>`;

const conference = [];
for (const s of record.speakers) conference.push(await card(s));
const talkCards = [];
for (const s of record.talks || []) talkCards.push(await card(s, s.topic));
const block = [START,
  group('Bharat AI Innovation Mumbai 2026', 'They spoke, chaired a panel or led a workshop on 20–21 November 2026 at World Trade Center Mumbai.', conference),
  ...(talkCards.length ? [group('Innovation Talks, Mumbai 2026', 'They gave a talk on the Innovation Stage, in the Aryabhata Theatre, on 20–21 November 2026.', talkCards, 'innovation-talks')] : []),
  `            ${END}`].join('\n');

const page = read(PAGE);
const a = page.indexOf(START), b = page.indexOf(END);
if (a < 0 || b < a) { console.error('gen-past-speakers: the mumbai-speakers markers are missing from public/past-speakers.html'); process.exit(1); }
let out = page.slice(0, a) + block.replace(/^ {12}/, '') + page.slice(b + END.length);
// The count the page opens with is of people, not cards (some spoke at both events); its script counts the same way.
const people = new Set([...out.matchAll(/<article class="speaker-card ps-card"[\s\S]*?<h4>(.*?)<\/h4>/g)].map((x) => x[1])).size;
out = out.replace(/(<span class="ps-count" id="ps-count">)\d+ speakers?(<\/span>)/, `$1${people} speakers$2`);
if (process.argv.includes('--check')) {
  if (out !== page) { console.error('gen-past-speakers: public/past-speakers.html is out of date. Run node scripts/gen-past-speakers.mjs'); process.exit(1); }
  console.log(`gen-past-speakers: public/past-speakers.html is up to date (${conference.length} Mumbai speakers, ${talkCards.length} Innovation Talks speakers, ${people} people on the page)`);
} else {
  writeFileSync(PAGE, out);
  console.log(`gen-past-speakers: wrote ${conference.length} Mumbai speakers and ${talkCards.length} Innovation Talks speakers into public/past-speakers.html (${people} people on the page)`);
}
