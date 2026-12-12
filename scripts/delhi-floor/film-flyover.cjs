// The moving 3D picture on /exhibition (the organiser, 9 Dec 2026: show the model on the page, open it in
// a new page). Films a slow fly-over of the Delhi 2027 3D floor, frame by frame.
//   1. Serve public/ on a 9xxx port, then:
//      node scripts/delhi-floor/film-flyover.cjs "http://127.0.0.1:9474/delhi-floor.html?debug" <frames dir> stills   (3 test pictures)
//      node scripts/delhi-floor/film-flyover.cjs "http://127.0.0.1:9474/delhi-floor.html?debug" <frames dir> film     (240 frames)
//   2. Encode with the ffmpeg Playwright ships (%LOCALAPPDATA%/ms-playwright/ffmpeg-*/ffmpeg-win64.exe: VP8 only):
//      cat <frames>/f*.jpg | ffmpeg -f image2pipe -c:v mjpeg -framerate 24 -i pipe:0 -c:v vp8 -b:v 800k -maxrate 900k -bufsize 1800k
//        -qmin 10 -qmax 63 -deadline good -cpu-used 0 -auto-alt-ref 1 -lag-in-frames 16 -g 240 -an flyover-960.webm
//      the same with -vf scale=800:450 -b:v 600k -maxrate 700k -bufsize 1400k for flyover-800.webm (phones),
//      and the first frame as flyover.webp (the still). All three go in public/images/delhi-floor-3d/
//      (Hall 2 with the halls apart, 12 Dec 2026: flyover-h2c-960.webm, flyover-h2c-800.webm, flyover-h2c.webp).
// Film again after the floor changes, and give the files new names or a ?v= (the edge keeps old copies).
// The page's clock is replaced, so each frame moves time on by exactly 1/24 s and the people
// walk at their real speed in the clip, however long a frame takes to draw here.
const fs = require('fs');
const path = require('path');
const pw = require('C:/Users/Bhupesh/Documents/GitHub/BharatAI-AGBA-APP/scripts/verify/playwright.cjs');

const [url, outDir, what] = process.argv.slice(2);
const FPS = 24, SECONDS = 10, W = 960, H = 540;
const C = [33, 0, 35];                       // the middle of Hall 2 (Hall 1, until 12 Dec 2026: [46, 0, 41])
// the camera: a slow swing round the south side of the hall and back, so the clip loops
function shot(t) {
  const th = (-12 + 22 * Math.sin(2 * Math.PI * t / SECONDS)) * Math.PI / 180;
  const R = 58, Hh = 44;
  return [[C[0] + R * Math.sin(th), Hh, C[2] + R * Math.cos(th)], [C[0] + 2 * Math.sin(th), 0, C[2] - 4]];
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
  await page.goto(url, { waitUntil: 'domcontentloaded' });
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
    for (const t of [0, SECONDS / 4, SECONDS * 3 / 4]) await save('still-' + t + '.jpg', t);
  } else {
    const N = FPS * SECONDS;
    for (let i = 0; i < N; i++) await save('f' + String(i).padStart(4, '0') + '.jpg', i / FPS);
  }
  console.log('done', what, 'errors:', errs.length ? errs : 'none');
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
