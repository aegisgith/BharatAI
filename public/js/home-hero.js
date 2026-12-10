// The home hero (10 Dec 2026): big stage photos fade one to the next every 6 seconds, and a network
// globe turns slowly over them, as on /mumbai. The first photo loads with the page, the rest after it.
// It loops on its own, with no buttons (organiser, 10 Dec 2026), for everyone: when the device asks for less motion
// the photos still change, by a plain fade with no zoom. Nothing changes while the tab is hidden or the hero is off screen.
(function () {
  'use strict';
  var hero = document.querySelector('.dl-hero');
  var show = hero && hero.querySelector('.hx-show');
  if (!show) return;
  var imgs = [].slice.call(show.querySelectorAll('img'));
  var at = 0, timer = null, onScreen = true, loaded = false;

  function fill(img) {
    if (!img || !img.dataset.src) return;
    if (img.dataset.srcset) img.srcset = img.dataset.srcset;
    img.src = img.dataset.src;
    delete img.dataset.src; delete img.dataset.srcset;
  }
  function go(n) {
    imgs[at].classList.remove('is-on');
    at = (n + imgs.length) % imgs.length;
    fill(imgs[at]); fill(imgs[(at + 1) % imgs.length]);
    imgs[at].classList.add('is-on');
  }
  function run() {
    clearInterval(timer); timer = null;
    var on = loaded && onScreen && !document.hidden;
    if (on) timer = setInterval(function () { go(at + 1); }, 6000);
  }
  document.addEventListener('visibilitychange', run);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { onScreen = es[0].isIntersecting; run(); }).observe(hero);
  function ready() { loaded = true; fill(imgs[1]); run(); }
  if (document.readyState === 'complete') ready(); else window.addEventListener('load', ready);
  run();
})();

// The globe: the /mumbai drawing (150 dots, joined pairs found once), drawn still at once and turning after load,
// only while the hero is on screen; 20 frames a second on a phone, 30 wider, slower with animations off.
(function () {
  'use strict';
  var cv = document.getElementById('heroGlobe');
  if (!cv || !cv.getContext) return;
  var ctx = cv.getContext('2d');
  var N = 150, SPD = 0.00020, THR = 0.52, STEPS = 12, PHI = Math.PI * (3 - Math.sqrt(5));
  var px = new Float32Array(N), py = new Float32Array(N), pz = new Float32Array(N), i, j;
  for (i = 0; i < N; i++) { var yv = 1 - (i / (N - 1)) * 2, rv = Math.sqrt(1 - yv * yv), tv = PHI * i; px[i] = Math.cos(tv) * rv; py[i] = yv; pz[i] = Math.sin(tv) * rv; }
  var pa = [], pb = [], pw = [];
  for (i = 0; i < N; i++) for (j = i + 1; j < N; j++) {
    var dx = px[i] - px[j], dy = py[i] - py[j], dz = pz[i] - pz[j], d2 = dx * dx + dy * dy + dz * dz;
    if (d2 < THR * THR) { pa.push(i); pb.push(j); pw.push(1 - Math.sqrt(d2) / THR); }
  }
  var P = pa.length, bk = new Uint8Array(P);
  var sx = new Float32Array(N), sy = new Float32Array(N), dd = new Float32Array(N), db = new Uint8Array(N);
  function resize() { cv.width = cv.clientWidth || innerWidth; cv.height = cv.clientHeight || 400; }
  var ang = 0;
  function draw() {
    var W = cv.width, H = cv.height, mob = W < 769;
    var cx = W * 0.5, cy = mob ? H * 0.5 : H * 0.42, R = mob ? Math.min(W * 0.3, 125) : Math.min(W, H) * 0.36;
    ctx.clearRect(0, 0, W, H);
    var ca = Math.cos(ang), sa = Math.sin(ang), k, p, b;
    for (k = 0; k < N; k++) {
      var rx = px[k] * ca - pz[k] * sa, rz = px[k] * sa + pz[k] * ca;
      sx[k] = cx + rx * R; sy[k] = cy + py[k] * R; dd[k] = (rz + 1.18) / 2.36;
      db[k] = Math.min(9, Math.floor(Math.max(0.08, dd[k] * 0.92) * 10));
    }
    for (p = 0; p < P; p++) { var a = pw[p] * Math.min(dd[pa[p]], dd[pb[p]]) * 0.55; bk[p] = a < 0.02 ? 255 : Math.min(STEPS - 1, Math.floor(a / 0.55 * STEPS)); }
    ctx.lineWidth = 0.8;
    for (b = 0; b < STEPS; b++) {
      var any = false; ctx.beginPath();
      for (p = 0; p < P; p++) { if (bk[p] !== b) continue; ctx.moveTo(sx[pa[p]], sy[pa[p]]); ctx.lineTo(sx[pb[p]], sy[pb[p]]); any = true; }
      if (!any) continue;
      ctx.strokeStyle = 'rgba(255,120,40,' + ((b + 0.5) / STEPS * 0.55).toFixed(3) + ')'; ctx.stroke();
    }
    for (b = 0; b < 10; b++) {
      var some = false; ctx.beginPath();
      for (k = 0; k < N; k++) { if (db[k] !== b) continue; var r = Math.max(1, dd[k] * 3.5); ctx.moveTo(sx[k] + r, sy[k]); ctx.arc(sx[k], sy[k], r, 0, 6.283); some = true; }
      if (!some) continue;
      ctx.fillStyle = 'rgba(255,255,255,' + ((b + 0.5) / 10).toFixed(3) + ')'; ctx.fill();
    }
  }
  var still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var SPEED = still ? SPD / 3 : SPD, prev = 0, last = 0, running = false;
  function frame(ts) {
    if (!running) return;
    var dt = Math.min(ts - prev, 100); prev = ts; ang += SPEED * dt;
    var gap = still ? 66 : (cv.width < 600 ? 50 : 33);
    if (ts - last < gap) { requestAnimationFrame(frame); return; }
    last = ts; draw(); requestAnimationFrame(frame);
  }
  function start() { if (running) return; running = true; requestAnimationFrame(function (t) { prev = t; last = 0; requestAnimationFrame(frame); }); }
  function stop() { running = false; }
  addEventListener('resize', function () { resize(); if (!running) draw(); }, { passive: true });
  resize(); draw();
  var c = navigator.connection; if (c && c.saveData) return;
  function begin() {
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { if (es[0].isIntersecting) start(); else stop(); }).observe(cv);
    else start();
  }
  if (document.readyState === 'complete') begin(); else addEventListener('load', begin);
})();
