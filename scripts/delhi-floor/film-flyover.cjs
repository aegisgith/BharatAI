// The moving 3D picture on /exhibition (the organiser, 9 Dec 2026: show the model on the page, open it in
// a new page). Films a slow fly-over of the Delhi 2027 3D floor, frame by frame.
//   1. node scripts/delhi-floor/film-flyover.cjs <frames dir> stills   (3 test pictures; public/ is read from the disk, no server)
//      node scripts/delhi-floor/film-flyover.cjs <frames dir> film     (288 frames)
//   2. Encode with the ffmpeg Playwright ships (%LOCALAPPDATA%/ms-playwright/ffmpeg-*/ffmpeg-win64.exe: VP8 only):
//      cat <frames>/f*.jpg | ffmpeg -f image2pipe -c:v mjpeg -framerate 24 -i pipe:0 -c:v vp8 -b:v 800k -maxrate 900k -bufsize 1800k
//        -qmin 10 -qmax 63 -deadline good -cpu-used 0 -auto-alt-ref 1 -lag-in-frames 16 -g 288 -an flyover-960.webm
//      the same with -vf scale=800:450 -b:v 600k -maxrate 700k -bufsize 1400k for flyover-800.webm (phones),
//      and the first frame as flyover.webp (the still). All three go in public/images/delhi-floor-3d/
//      (Halls 2 and 3 as one floor, 21 Dec 2026: flyover-h23-960.webm, flyover-h23-800.webm, flyover-h23.webp).
// Film again after the floor changes, and give the files new names or a ?v= (the edge keeps old copies).
// The page's clock is replaced, so each frame moves time on by exactly 1/24 s and the people
// walk at their real speed in the clip, however long a frame takes to draw here.
const fs = require('fs');
const path = require('path');
const pw = require('../verify/playwright.cjs');

const [outDir, what] = process.argv.slice(2);
const ROOT = path.join(__dirname, '..', '..', 'public'), HOST = 'http://floor.local';
const FPS = 24, SECONDS = 12, W = 960, H = 540;
// The camera over the two halls (x 0 to 71, z -67.6 at Hall 4's wall to 69.75). It starts high over Hall 2 with the
// whole floor in view, glides through the open partition towards Hall 3's Innovation Stage, and comes back, so the clip loops.
function shot(t) {
  const s = (1 - Math.cos(2 * Math.PI * t / SECONDS)) / 2;
  return [[-12 + 9 * s, 46 - 14 * s, 84 - 74 * s], [36, 0, 26 - 62 * s]];
}

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await pw.chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 }, deviceScaleFactor: 2 });
  await ctx.addInitScript(() => {
    let T = 0; const q = []; let id = 0;
    const realRAF = window.requestAnimationFrame.bind(window);
    const realNow = performance.now.bind(performance);
    window.__virt = false;
    performance.now = () => (window.__virt ? T : realNow());
    window.requestAnimationFrame = (cb) => { if (!window.__virt) return realRAF(() => cb(performance.now())); q.push(cb); return ++id; };
    window.__virtStart = () => { T = realNow(); window.__virt = true; };
    window.__step = (ms) => { T += ms; const cbs = q.splice(0); cbs.forEach((cb) => cb(T)); };
  });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  await ctx.route(HOST + '/**', (r) => {
    const p = decodeURIComponent(new URL(r.request().url()).pathname), f = path.join(ROOT, p);
    return fs.existsSync(f) && fs.statSync(f).isFile() ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' });
  });
  await page.goto(HOST + '/delhi-floor.html?debug', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__w && document.getElementById('load') && document.getElementById('load').hidden, null, { timeout: 120000 });
  await page.evaluate(() => document.getElementById('stage').scrollIntoView({ block: 'center' }));
  // the page's own camera parks on the high overview, so the photo of the outside (shown only from the foyer) stays hidden
  await page.evaluate(() => { window.__w.goStop(0); window.__w.setMode('explore'); });
  await page.waitForTimeout(4000);
  await page.evaluate(() => window.__virtStart());
  await page.evaluate(() => { for (let i = 0; i < 72; i++) window.__step(1000 / 24); });   // three seconds: the crowd starts walking
  const save = async (name, t) => {
    const [c, g] = shot(t);
    const data = await page.evaluate(([c, g, W, H]) => { window.__step(1000 / 24); return window.__w.view(c, g, W, H); }, [c, g, W, H]);
    fs.writeFileSync(path.join(outDir, name), Buffer.from(data.split(',')[1], 'base64'));
  };
  if (what === 'stills') {
    for (const t of [0, SECONDS / 4, SECONDS / 2]) await save('still-' + t + '.jpg', t);
  } else {
    const N = FPS * SECONDS;
    for (let i = 0; i < N; i++) await save('f' + String(i).padStart(4, '0') + '.jpg', i / FPS);
  }
  console.log('done', what, 'errors:', errs.length ? errs : 'none');
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
