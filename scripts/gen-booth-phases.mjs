// Writes the Phase 1 words of the Delhi 2027 booth price phases into the static pages
// (scripts/lib/booth-phases.mjs). The static pages always hold Phase 1; the worker draws the
// phase in force as it serves them. Run after changing the words: node scripts/gen-booth-phases.mjs
// With --check it writes nothing and fails if a page is not up to date.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fillBoothPhaseBlocks } from './lib/booth-phases.mjs';

export const PHASE1_MS = Date.parse('2027-01-01T00:00:00+05:30');
export const PHASE_PAGES = ['exhibition.html', 'delhi-exhibit.html', 'delhi-floor.html', 'llms.txt'];
const pub = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');
const check = process.argv.includes('--check');
let stale = 0;
for (const f of PHASE_PAGES) {
  const p = path.join(pub, f), was = fs.readFileSync(p, 'utf8');
  if (!was.includes('<!-- booth-phase:')) { console.log('gen-booth-phases: no phase block in ' + f); stale++; continue; }
  const now = fillBoothPhaseBlocks(was, PHASE1_MS);
  if (now === was) continue;
  stale++;
  if (!check) fs.writeFileSync(p, now);
  console.log('gen-booth-phases: ' + (check ? 'out of date: ' : 'wrote ') + f);
}
if (check && stale) process.exit(1);
console.log('gen-booth-phases: ' + PHASE_PAGES.length + ' pages ' + (check ? 'checked' : 'up to date'));
