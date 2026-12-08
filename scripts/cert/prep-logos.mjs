// Logo files the certificate draws (public/js/cert-render.js and the /certificate check
// page). Since 8 Dec 2026 (the organiser: "use this logo everywhere") they come from the
// bilingual lockup for dark grounds, public/images/brand/lockup-dark.png (the organiser's
// BharatAI_Lockup_Bilingual_Dark_Transparent.png cropped to its ink):
//  - bharat-on-dark.png: the whole lockup, mark, "Bharat AI / Innovation" and भारत एआई इनोवेशन
//    in it, so nothing draws a Hindi line under it any more;
//  - mark-on-dark.png: the mark alone, for the round seal (the lockup's left 445 x 415 of 1600);
//  - aegis.png: the Aegis School of Data Science and AI logo trimmed to its edges, on a
//    clear background (it sits on the white page).
// Run: node scripts/cert/prep-logos.mjs
import { createRequire } from 'node:module';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const REPO = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const sharp = createRequire(join(REPO, 'package.json'))('sharp');
const OUT = join(REPO, 'public/images/cert');
const SRC = join(REPO, 'public/images/brand/lockup-dark.png');
const meta = await sharp(SRC).metadata();
if (meta.width !== 1600) throw new Error(`lockup-dark.png is ${meta.width} wide; the mark crop below assumes 1600`);
await sharp(SRC).resize({ width: 1000 }).png({ compressionLevel: 9 }).toFile(join(OUT, 'bharat-on-dark.png'));
await sharp(SRC).extract({ left: 0, top: 0, width: 445, height: 415 }).trim({ threshold: 1 }).png({ compressionLevel: 9 }).toFile(join(OUT, 'mark-on-dark.png'));
await sharp(join(REPO, 'public/images/passes/aegis.png')).trim({ threshold: 1 }).png({ compressionLevel: 9 }).toFile(join(OUT, 'aegis.png'));
for (const f of ['bharat-on-dark.png', 'mark-on-dark.png', 'aegis.png']) { const m = await sharp(join(OUT, f)).metadata(); console.log(f, m.width + 'x' + m.height); }
