// Writes the top menu (scripts/lib/site-menu.mjs) into every public/*.html page that has one,
// between <div class="nav-menu" id="nav-menu"> and the page's own button (nav-cta), which stays
// as the page wrote it; loads public/js/site-menu.js once after the bar; keeps every page on the
// current style.css version. public/delhi-hi.html is made from index.html by gen-delhi-hi.mjs.
// The sector pages come out of gen-sector-pages.mjs through the same withSiteMenu(), so this
// script and that one agree.
//   node scripts/gen-site-menu.mjs          write the pages
//   node scripts/gen-site-menu.mjs --check  fail if a page is not up to date
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { withSiteMenu, STYLE_V } from './lib/site-menu.mjs';

const PUB = new URL('../public/', import.meta.url);
const check = process.argv.includes('--check');
const stale = [];
let n = 0;
for (const f of readdirSync(PUB).filter((x) => x.endsWith('.html') && x !== 'delhi-hi.html').sort()) {
  const url = new URL(f, PUB);
  const src = readFileSync(url, 'utf8');
  let out = withSiteMenu(src, f);
  if (out === null) out = src.replace(/css\/style\.css\?v=[0-9a-z]+/g, 'css/style.css?v=' + STYLE_V);
  else n++;
  if (out === src) continue;
  if (check) stale.push(f); else writeFileSync(url, out);
}
if (check && stale.length) { console.error(`gen-site-menu: ${stale.length} page(s) out of date: ${stale.join(', ')}. Run node scripts/gen-site-menu.mjs`); process.exit(1); }
console.log(`gen-site-menu: ${n} pages with the menu ${check ? 'checked' : 'written'}${check ? '' : `, style.css?v=${STYLE_V} everywhere`}`);
