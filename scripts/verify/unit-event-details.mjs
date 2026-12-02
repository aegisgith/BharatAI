// One place for each event's details (2 Dec 2026): src/data/events.json. The server reads it
// (src/index.tsx EVENT_INFO). The drawings a browser runs keep their own words, so this fails
// when a pass, an "I'm attending" card or a certificate says something else: the way a Delhi
// pass once carried Mumbai's dates.
// Run:  node scripts/verify/unit-event-details.mjs
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
const EVENTS = JSON.parse(read('src/data/events.json'));
const pass = read('public/js/pass-render.js');
const card = read('public/js/social-card.js');
const cert = read('public/js/cert-render.js');
const server = read('src/index.tsx');

let fails = 0;
const check = (n, ok, d = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  <- ' + d)); if (!ok) fails++; };

check('every event has its name, tab, days, dates, venue, pass number and site',
  ['1', '2', '3'].every((k) => EVENTS[k] && ['name', 'tab', 'dates', 'venue', 'venueShort', 'passPrefix', 'site'].every((f) => typeof EVENTS[k][f] === 'string' && EVENTS[k][f]) && Array.isArray(EVENTS[k].days) && EVENTS[k].days.length > 0),
  JSON.stringify(Object.keys(EVENTS)));

for (const [id, e] of Object.entries(EVENTS)) {
  const who = e.tab;
  check(`${who}: the pass prints its dates, venue and number`, pass.includes(`'${e.dates}'`) && pass.includes(`'${e.venue}'`) && pass.includes(`'${e.passPrefix}'`), `${e.dates} | ${e.venue} | ${e.passPrefix}`);
  // No hours yet (Delhi, until the organiser decides): the pass must print none for it.
  check(`${who}: the pass prints its hours, or none while they are not decided`, e.hours ? pass.includes(`'${e.hours}'`) : /if \(delhi\) y \+= px\(11\);/.test(pass) || id !== '2', e.hours || 'no hours');
  check(`${who}: the attending card says its dates and venue`, card.includes(`'${e.dates}'`) && card.includes(`'${e.venueShort}'`) && card.includes(`'${e.site}'`), `${e.dates} | ${e.venueShort} | ${e.site}`);
  // The desk reads the number on a pass back as the id: BHAI-<year>-<id> or AAS-<year>-<id>.
  check(`${who}: the desk can read its pass number`, /^(BHAI|AAS)-\d{4}-$/.test(e.passPrefix), e.passPrefix);
  // Days are ISO dates in order, and no two events share a day (the door admits one event a day).
  check(`${who}: its days are dates, in order`, e.days.every((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)) && [...e.days].sort().join() === e.days.join(), e.days.join());
}
const allDays = Object.values(EVENTS).flatMap((e) => e.days);
check('no two events share a day', new Set(allDays).size === allDays.length, allDays.join());

// The certificates name the event in long form; the day and the place must still be the event's.
check('the summit certificate says the summit\'s day and place', cert.includes('Friday 16 April 2027 · World Trade Center, Mumbai') && cert.includes("'AI Agent Summit 2027'") && cert.includes("'AAS-CERT-'"), '');
check('Mumbai\'s certificate says Mumbai\'s days and place', cert.includes('20–21 November 2026 · World Trade Center, Mumbai') && cert.includes("'Bharat AI Innovation 2026'"), '');

// The server reads the file: no second copy of the days or the names.
check('the server reads events.json for the tabs, the days, the names and the desk\'s numbers',
  /import EVENT_DETAILS from '\.\/data\/events\.json'/.test(server) && /const EVENT_DAYS: Record<number, string\[\]> = eventList\(\(e\) => e\.days\)/.test(server)
  && /const EVENT_LABEL: Record<number, string> = eventList\(\(e\) => e\.name\)/.test(server) && /const EVENT_TAB_DATES: Record<number, string> = eventList\(\(e\) => e\.days\[0\]\)/.test(server)
  && /\.passPrefix \+ String\(id\)\.padStart\(5, '0'\)/.test(server), '');
check('and keeps no literal list of event days of its own', !/EVENT_DAYS[^\n]*'2026-11-20'/.test(server) && !/EVENT_TAB_DATES[^\n]*'2027-04-16'/.test(server), '');

console.log(fails ? `\n${fails} FAILED` : '\nall event detail checks passed');
process.exit(fails ? 1 : 0);
