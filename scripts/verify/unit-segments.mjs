// Unit: Delhi 2027's segments (8 Dec 2026), each rule alone (scripts/lib/segments.mjs).
// The ready-made list (22 sectors, 3 pavilions since 17 Dec 2026; 17 + 4 until then, 15 until 12 Dec) covers every industry and every major
// ministry and department of the Coverage tab; a public line never names a ministry as
// taking part; what the team types is cleaned; the public list carries no email, mobile,
// note or anyone unconfirmed; the website block is escaped and fills only between its
// markers; the static copy on /exhibition is the ready-made list; the invitation's words.
// Run: node scripts/verify/unit-segments.mjs
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import * as S from '../lib/segments.mjs';

let fails = 0, passes = 0;
const check = (n, ok, d = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  <- ' + (typeof d === 'string' ? d : JSON.stringify(d)).slice(0, 300))); if (ok) passes++; else fails++; };
const require = createRequire(import.meta.url);
globalThis.window = globalThis;
require('../../public/static/conference-coverage.js');
const C = globalThis.ConfCoverage._lists;

// ---- the ready-made list ----
const R = S.READY_MADE;
check('22 sectors and 3 pavilions', R.filter((s) => s.group === 'sector').length === 22 && R.filter((s) => s.group === 'pavilion').length === 3, R.length);
check('ids are unique and safe for a link', new Set(R.map((s) => s.id)).size === R.length && R.every((s) => /^[a-z0-9-]+$/.test(s.id)));
const ind = new Set(R.flatMap((s) => s.industries)), min = new Set(R.flatMap((s) => s.ministries));
check('every industry of the Coverage tab has a segment (' + C.industries.length + ')', C.industries.every((x) => ind.has(x[0])), C.industries.filter((x) => !ind.has(x[0])).map((x) => x[1]));
check('every ministry and department of the Coverage tab has a segment (' + C.ministries.length + ')', C.ministries.every((x) => min.has(x[0])), C.ministries.filter((x) => !min.has(x[0])).map((x) => x[1]));
check('no unknown keys', [...ind].every((k) => C.industries.some((x) => x[0] === k)) && [...min].every((k) => C.ministries.some((x) => x[0] === k)));
check('every sector has an industry line and a government line; a pavilion only its line', R.every((s) => s.line && (s.group === 'sector' ? !!s.gov : !s.gov)));
const words = R.map((s) => [s.name, s.line, s.gov].join(' ')).join(' | ');
check('no public line names a ministry or says one takes part', !/\bministry\b|\bministries\b|\bmeity\b|\bniti\b|\baayog\b|\bdepartment of\b|in partnership|supported by|backed/i.test(words), words.match(/\bministr\w*|\bmeity\b|\bniti\b|aayog/gi));
check('the eight names the site had are kept where they still fit: Startup Pavilion and Global Pavilion', R.some((s) => s.name === 'Startup Pavilion') && R.some((s) => s.name === 'Global Pavilion'));

// ---- what the team types ----
const seg = S.cleanSegment({ name: '  Health   & Life Sciences ', group: 'nonsense', line: 'x'.repeat(500), people: [
  { name: 'Shri A. B. Rao', role: 'chair', side: 'government', title: 'Former Secretary', email: 'AB@Example.TEST', mobile: '+91 98200 00000 (home)', status: 'confirmed', show: true, note: 'met at IIT' },
  { name: '', role: 'cochair' },
  { name: 'Ms. C. D.', role: 'boss', status: 'maybe', email: 'not-an-email' },
], events: [{ title: 'Campus roundtable', where: 'campus', date: '2027-02-10' }, { title: '' }, { title: 'Zoom', date: '10/02/2027', status: 'nope' }] });
check('spaces folded and the name kept', seg.name === 'Health & Life Sciences');
check('an unknown kind becomes a sector', seg.group === 'sector');
check('a line is cut at 200 characters', seg.line.length === 200);
check('the id is made from the name', seg.id === 'health-and-life-sciences', seg.id);
check('a person without a name is left out', seg.people.length === 2);
check('an email is lower-cased; a bad one is dropped', seg.people[0].email === 'ab@example.test' && seg.people[1].email === '');
check('a mobile keeps digits, + and spaces only', seg.people[0].mobile === '+91 98200 00000', seg.people[0].mobile);
check('an unknown role and status fall back to chair and shortlisted', seg.people[1].role === 'chair' && seg.people[1].status === 'shortlist');
check('an event without a title is left out; a date not written YYYY-MM-DD is dropped', seg.events.length === 2 && seg.events[0].date === '2027-02-10' && seg.events[1].date === '' && seg.events[1].status === 'idea');
let err = ''; try { S.cleanSegment({ name: '  ' }); } catch (e) { err = e.message; }
check('a segment needs a name', err === 'A segment needs a name.', err);
err = ''; try { S.cleanSegment({ name: 'X', people: Array.from({ length: 13 }, (_, i) => ({ name: 'P' + i })) }); } catch (e) { err = e.message; }
check('at most 12 people in a segment', /at most 12 people/.test(err), err);

// ---- partners (9 Dec 2026): organisations, counted on their own ----
const ps = S.cleanSegment({ name: 'P', people: [
  { role: 'skill', org: '  Sector Skill Council ', name: '' },
  { role: 'university', org: '', name: '' },
  { role: 'ai', org: 'AI Co', name: 'Ms. Contact', title: 'CEO', side: 'nonsense' },
] });
check('a partner with an organisation and no contact is kept; one with neither is left out', ps.people.length === 2 && ps.people[0].org === 'Sector Skill Council' && ps.people[0].name === '', ps.people);
check('a partner keeps its kind; an unknown side becomes industry', ps.people[0].role === 'skill' && ps.people[1].role === 'ai' && ps.people[1].side === 'industry');
const twelve = Array.from({ length: 12 }, (_, i) => ({ name: 'P' + i, role: 'chair' }));
const fifteen = Array.from({ length: 15 }, (_, i) => ({ org: 'Org ' + i, role: ['skill', 'university', 'ai'][i % 3] }));
err = ''; try { S.cleanSegment({ name: 'X', people: twelve.concat(fifteen) }); } catch (e) { err = e.message; }
check('12 chairs and co-chairs and 15 partners fit together', err === '', err);
err = ''; try { S.cleanSegment({ name: 'X', people: fifteen.concat([{ org: 'One more', role: 'ai' }]) }); } catch (e) { err = e.message; }
check('at most 15 partners', /at most 15 partners/.test(err), err);

// ---- stored, broken, or nothing ----
let r = S.segmentsFrom(null);
check('nothing stored: the ready-made list, not marked as stored', !r.stored && r.segments.length === R.length && r.segments.every((s) => Array.isArray(s.people) && s.rev === 0));
r = S.segmentsFrom('{not json');
check('a broken value: the ready-made list, never an error', !r.stored && r.segments.length === R.length);
r = S.segmentsFrom(JSON.stringify({ segments: [{ id: 'a', name: 'A' }, { id: 'a', name: 'A again' }, { name: '' }, { id: 'b', name: 'B', rev: 3 }] }));
check('stored: kept as saved, a duplicate id and a nameless row skipped, the revision kept', r.stored && r.segments.map((s) => s.id).join() === 'a,b' && r.segments[1].rev === 3, r.segments.map((s) => s.id));

// ---- what anyone may see ----
const full = S.cleanSegment({ id: 'health', name: 'Health', line: 'Hospitals', gov: 'Public health', people: [
  { name: 'Partner Contact', role: 'ai', status: 'confirmed', show: true, title: 'Head of partnerships', org: 'Health AI Co', email: 'pc@x.test' },
  { name: 'Co Person', role: 'cochair', status: 'confirmed', show: true, title: 'CEO', org: 'Big Hospitals' },
  { name: 'Chair Person', role: 'chair', status: 'confirmed', show: true, title: 'Former Secretary', email: 'c@x.test', mobile: '99', note: 'secret' },
  { name: 'Invited Person', role: 'chair', status: 'invited', show: true },
  { name: 'Hidden Person', role: 'chair', status: 'confirmed', show: false },
  { name: 'Uni Contact', role: 'university', status: 'invited', show: true, org: 'Invited University' },
  { name: '', role: 'skill', status: 'confirmed', show: true, org: 'Health Skill Council' },
], note: 'team only' }, { keepId: true });
const pub = S.publicSegments([full]);
const ptxt = JSON.stringify(pub);
check('public: the chair, the co-chair, then the partners; only confirmed and ticked', pub[0].chairs.map((p) => p.role + ':' + p.name).join() === 'Chair:Chair Person,Co-chair:Co Person,Skill partner:Health Skill Council,AI partner:Health AI Co', pub[0].chairs);
check('public: no email, mobile, note, status or anyone invited or not ticked', !/c@x\.test|"99"|secret|team only|Invited Person|Hidden Person|status|email|mobile/.test(ptxt), ptxt);
check('public: a partner is named by its organisation alone, never its contact', !/Partner Contact|Head of partnerships|pc@x\.test|Invited University|Uni Contact/.test(ptxt), ptxt);

// ---- the website block ----
const block = S.renderSegments(S.publicSegments([full, S.cleanSegment({ id: 'p', group: 'pavilion', name: 'Startups <b>&</b> "you"', line: "India's best" }, { keepId: true })]));
check('a sector shows its two lines and its chairs', block.includes('<b>Industry:</b> Hospitals') && block.includes('<b>Government:</b> Public health') && block.includes('<li><b>Chair:</b> Chair Person, Former Secretary</li>') && block.includes('<li><b>Co-chair:</b> Co Person, CEO, Big Hospitals</li>'));
check('...and its partners, by organisation', block.includes('<li><b>Skill partner:</b> Health Skill Council</li>') && block.includes('<li><b>AI partner:</b> Health AI Co</li>'));
check('everything typed is escaped', block.includes('Startups &lt;b&gt;&amp;&lt;/b&gt; &quot;you&quot;') && block.includes('India&#39;s best') && !block.includes('<b>&</b>'));
check('two groups, each with its title, note and grid; a card links by id', (block.match(/class="seg-group"/g) || []).length === 2 && block.includes('id="segments-sector"') && block.includes('id="segments-pavilion"') && block.includes('id="segment-health"'));
check('a group with nothing in it is left out', !S.renderSegments(S.publicSegments([full])).includes('segments-pavilion'));
const page = 'a\n    <!-- segments:start -->\n    old\n    <!-- segments:end -->\nz';
const filled = S.fillSegments(page, 'NEW');
check('it fills only between the markers, keeping the end marker’s indent', filled === 'a\n    <!-- segments:start -->\nNEW\n    <!-- segments:end -->\nz', JSON.stringify(filled));
check('a page without the markers is left alone', S.fillSegments('no markers', 'NEW') === 'no markers');

// ---- the static copy on /exhibition ----
const exh = readFileSync(new URL('../../public/exhibition.html', import.meta.url), 'utf8').split('\r\n').join('\n');
check('/exhibition carries the ready-made list between its markers (node scripts/gen-segments.mjs --ready-made)', S.fillSegments(exh, S.renderSegments(S.publicSegments(S.segmentsFrom(null).segments))) === exh);
check('/exhibition says sectors and pavilions, not the old 8 zones', exh.includes('<h2 class="xh-h2">Sectors and pavilions</h2>') && !exh.includes('8 Industry'));

// ---- the invitation ----
const byName = (n) => full.people.find((p) => p.name === n || p.org === n);
const letter = S.invitationText(full, byName('Chair Person'));
check('the invitation names the segment, the role, Delhi’s dates and place', /^Subject: Invitation to chair the Health segment at Bharat AI Innovation, Delhi 2027\n\nDear Chair Person,/.test(letter) && letter.includes('28 and 29 July 2027, at Bharat Mandapam'), letter.slice(0, 160));
check('...what the role asks: shape it, a campus or Zoom discussion before, the panel in Delhi', /on a university campus or over Zoom/.test(letter) && /on the ground at Bharat Mandapam/.test(letter));
check('...a co-chair is asked to co-chair', /Invitation to co-chair the Health segment/.test(S.invitationText(full, byName('Co Person'))) && /As Co-chair, you would/.test(S.invitationText(full, byName('Co Person'))));
check('...and claims no backing or anyone having agreed', !/ministry|meity|supported by|in partnership|backed|has agreed|confirmed/i.test(letter), letter.match(/ministry|meity|supported by|backed|has agreed|confirmed/gi));
const ai = S.invitationText(full, byName('Partner Contact'));
const skill = S.invitationText(full, byName('Health Skill Council'));
const uni = S.invitationText(full, byName('Invited University'));
check('a partner is asked as an organisation: the kind, the organisation, what it would do', /^Subject: Invitation to be the AI partner of the Health segment at Bharat AI Innovation, Delhi 2027\n\nDear Partner Contact,/.test(ai) && ai.includes('have Health AI Co as the AI partner') && ai.includes('As AI partner, Health AI Co would:') && /live demonstration or a case study/.test(ai), ai.slice(0, 400));
check('...with no contact name, "Dear Sir or Madam"; a skill partner runs skilling, a university hosts on campus', /\n\nDear Sir or Madam,/.test(skill) && /skilling session or workshop/.test(skill) && /Invitation to be the skill partner/.test(skill) && /host one of the segment’s roundtables or panel discussions on your campus/.test(uni) && /Invitation to be the university partner/.test(uni));
check('...named on the website only once they agree, and claims no backing', [ai, skill, uni].every((t) => t.includes('Once you agree, we would name') && !/ministry|meity|supported by|in partnership|backed|has agreed|confirmed/i.test(t)));

console.log(`\n${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
