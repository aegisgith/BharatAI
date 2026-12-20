// Delhi 2027 exhibition floor in 3D: Hall 2 of Bharat Mandapam (first floor). Built from the same layout as the
// 2D floor plan, in metres on ITPO's grid, turned a quarter-turn by gen.py so the foyer is on the left (x < 0):
// x runs from the foyer wall to the top wall, z from the movable partition to the far wall.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const D = JSON.parse(document.getElementById('fpdata').textContent);
const el = id => document.getElementById(id);
const ST = el('stage');
const SITE = 'https://bharataiinnovation.com';
const onSite = /(^|\.)bharataiinnovation\.com$/.test(location.hostname);
const BASE = onSite ? '' : SITE;
const SHOW_PRICE = ST.dataset.price !== '0';
const ASSET = ST.dataset.assets || '';   // where the logos live: beside the page, or /delhi-floor/ on the website
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const COARSE = matchMedia('(pointer: coarse)').matches;
const SMALL = COARSE || Math.min(screen.width, screen.height) < 700;
const FONT = 'Manrope, system-ui, sans-serif';
const FONTB = '"Space Grotesk", Manrope, system-ui, sans-serif';
const HWALL = 8.5, EYE = 1.65;
// the cocktail evening (?evening; see buildEvening). The website keeps it off (data-evening="off") until the organiser says.
const QS = new URLSearchParams(location.search);
const EVE_OFF = ST.dataset.evening === 'off';
const EVE = !EVE_OFF && (QS.has('evening') || (ST.dataset.evening === '1' && !QS.has('day')));
let EVEDROP = false;   // while the booths and rooms are built for the evening, most of the day's people stay away
// Phones draw fewer people with fewer facets (LITE; ?lite forces it), so a phone stays under half a million
// triangles; a laptop that cannot keep up switches to the same after its first seconds (liteNow). 9 Dec 2026.
const LITE = SMALL || QS.has('lite');
let NO3D = false;     // this browser cannot show 3D: the page is the 2D plan alone (planOnly)

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const inr = n => '₹' + Number(n).toLocaleString('en-IN');
const fm = n => (Math.round(n * 100) / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 });
// a size in metres and in feet (the organiser, 9 Dec 2026: "give dimensions in sq ft as well")
const sizeLine = (w, h) => fm(w) + ' × ' + fm(h) + ' m (' + (Math.round(w * 32.8084) / 10) + ' × ' + (Math.round(h * 32.8084) / 10) + ' ft), ' +
  fm(w * h) + ' sq m (' + Math.round(w * h * 10.7639).toLocaleString('en-IN') + ' sq ft)';
// A booth as it is sold: the side on the aisle first, then the depth (an Enterprise Booth is 4 x 2 m).
// w runs across the 3D floor and h along it, so a booth facing E or W has h on its aisle.
const frontDepth = b => (b.fr === 'E' || b.fr === 'W' ? [b.h, b.w] : [b.w, b.h]);
// A room as the floor plan gives it (VIP Lounge 12 x 10 m): the 3D turns the plan, so h comes first.
const roomSize = z => [z.h, z.w];
const C = h => new THREE.Color(h);
const frame = () => new Promise(r => requestAnimationFrame(() => r()));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let seed = 20270728;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const pick = a => a[Math.floor(rnd() * a.length)];

function progress(msg, pct) { el('loadmsg').textContent = msg; el('loadbar').style.width = pct + '%'; }

const PK = D.pk;
const booths = D.booths;
const byCode = {};
booths.forEach((b, i) => { b.i = i; byCode[b.c] = b; b.status = 'available'; });
const zones = D.zones;
const zById = {};
zones.forEach(z => { zById[z.id] = z; });
if (EVE) {
  Object.assign(zById.CAFE, { n: 'Cocktail evening', cap: 'Bar, DJ and dance floor', d: 'In the evening the café becomes a cocktail bar, with a DJ, a lit dance floor and tall tables under string lights.' });
  D.banners.forEach(b => { if (b[0] === 'Café') b[0] = 'Cocktail evening'; });
}
const SIDES = { N: [0, 0, -1], S: [0, 0, 1], W: [-1, 0, 0], E: [1, 0, 0] };
// the hall's extent and the foyer (gen.py: Hall 2 turned so its foyer is at x < 0)
const HX = [Math.min(...D.outline.map(p => p[0])), Math.max(...D.outline.map(p => p[0]))];
const HZ = [Math.min(...D.outline.map(p => p[1])), Math.max(...D.outline.map(p => p[1]))];
const FOY = D.foy, FW = FOY.wall;
// a point inside a polygon of [x, z] points
function inPoly(P, x, z) {
  let ins = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const xi = P[i][0], zi = P[i][1], xj = P[j][0], zj = P[j][1];
    if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) ins = !ins;
  }
  return ins;
}
// a flat shape from [x, z] points, laid on the floor by rotateX(-PI / 2)
function polyShape(P, flipZ) {
  const s = new THREE.Shape();
  P.forEach((p, i) => { const z = flipZ ? -p[1] : p[1]; if (i) s.lineTo(p[0], z); else s.moveTo(p[0], z); });
  return s;
}
const OPP = { N: 'S', S: 'N', W: 'E', E: 'W' };

// ------------------------------------------------------------------ geometry builder
class GB {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; }
  quad(a, b, c, d, nrm, col, uv) {
    const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], ac = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const cr = [ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2], ab[0] * ac[1] - ab[1] * ac[0]];
    let v = [a, b, c, d], t = uv || [[0, 0], [1, 0], [1, 1], [0, 1]];
    if (cr[0] * nrm[0] + cr[1] * nrm[1] + cr[2] * nrm[2] < 0) { v = [a, d, c, b]; t = [t[0], t[3], t[2], t[1]]; }
    for (const i of [0, 1, 2, 0, 2, 3]) {
      this.p.push(v[i][0], v[i][1], v[i][2]); this.n.push(nrm[0], nrm[1], nrm[2]);
      this.c.push(col.r, col.g, col.b); this.u.push(t[i][0], t[i][1]);
    }
  }
  box(x0, y0, z0, x1, y1, z1, col, bottom) {
    if (x0 > x1) [x0, x1] = [x1, x0];
    if (y0 > y1) [y0, y1] = [y1, y0];
    if (z0 > z1) [z0, z1] = [z1, z0];
    const q = (a, b, c, d, n) => this.quad(a, b, c, d, n, col);
    q([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], [0, 1, 0]);
    if (bottom) q([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0]);
    q([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]);
    q([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [0, 0, -1]);
    q([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], [1, 0, 0]);
    q([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0]);
  }
  // a quad standing on a vertical face: centre (cx, cz), outward normal n, length, from y0 to y1
  face(cx, cz, n, len, y0, y1, uv, col, off) {
    const o = off || 0.006, r = [n[2], 0, -n[0]], h = len / 2;
    const x = cx + n[0] * o, z = cz + n[2] * o;
    const a = [x - r[0] * h, y0, z - r[2] * h], b = [x + r[0] * h, y0, z + r[2] * h];
    const c = [b[0], y1, b[2]], d = [a[0], y1, a[2]];
    const t = uv ? [[uv[0], uv[1]], [uv[2], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]]] : null;
    this.quad(a, b, c, d, n, col || WHITE, t);
  }
  mesh(mat, shadow) {
    if (!this.p.length) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, mat);
    if (shadow) { m.castShadow = shadow.cast; m.receiveShadow = shadow.recv; }
    return m;
  }
}
const WHITE = new THREE.Color(1, 1, 1);

// ------------------------------------------------------------------ canvases and textures
let renderer, maxAniso = 4;
function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function tex(c, rep) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, maxAniso);
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  return t;
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function fitText(g, text, maxW, size, weight, family) {
  g.font = `${weight} ${size}px ${family}`;
  const w = g.measureText(text).width;
  if (w > maxW) { size = Math.max(8, size * maxW / w); g.font = `${weight} ${size}px ${family}`; }
  return size;
}
function network(g, w, h, n, col, dot) {
  const pts = [];
  for (let i = 0; i < n; i++) pts.push([rnd() * w, rnd() * h]);
  g.strokeStyle = col; g.lineWidth = Math.max(1, w / 400);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const dx = pts[i][0] - pts[j][0], dy = pts[i][1] - pts[j][1];
    if (dx * dx + dy * dy < (w * 0.28) ** 2) { g.beginPath(); g.moveTo(pts[i][0], pts[i][1]); g.lineTo(pts[j][0], pts[j][1]); g.stroke(); }
  }
  g.fillStyle = dot;
  pts.forEach(p => { g.beginPath(); g.arc(p[0], p[1], w / 120 + rnd() * w / 160, 0, 7); g.fill(); });
}
let LOGO = null, LOGOL = null;
// The Aegis group's booths (the organiser, 8 Dec 2026), in the Bharat AI Innovation booth design. The
// same three are sold in the database (scripts/delhi-floor/gen-booths.mjs, HOUSE): this keeps them on
// the floor in the private preview too, where there is no live list.
const HOUSE = { 'D3-01': ['Aegis School of Data Science and AI', 'house-d3-01.webp'], 'D3-03': ['Assessfy', 'house-d3-03.webp'], 'D3-04': ['Aegis Super Intelligence Lab', 'house-d3-04.webp'] };
function applyHouse() {
  Object.keys(HOUSE).forEach(code => { const b = byCode[code]; if (!b) return; b.status = 'confirmed'; b.company = HOUSE[code][0]; b.logo = ASSET + HOUSE[code][1]; b.house = true; });
}
// A sold booth's logo, for its name plate: same-site addresses only, and never longer than 3 s.
async function loadLogos() {
  const list = booths.filter(b => b.status === 'confirmed' && b.logo);
  await Promise.race([Promise.all(list.map(b => new Promise(res => {
    const im = new Image(); im.onload = () => { if (im.width > 4 && im.height > 4) b.logoImg = im; res(); }; im.onerror = () => res(); im.src = b.logo;
  }))), new Promise(r => setTimeout(r, 3000))]);
}
// The name plate: the logo, then the name, when the company has sent a logo; else the name alone.
function plateLabel(b, text, lenM, hM, bg, fg, px) {
  const im = b.status === 'confirmed' && b.logoImg;
  if (!im) return taLabel(text, lenM, hM, bg, fg, px);
  const h = Math.round((px || 40) * 1.8), w = Math.max(16, Math.min(2000, Math.round(lenM / hM * h)));
  return taPut(w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    const sc = Math.min(Math.min(w * .42, h * 2.6) / im.width, h * .74 / im.height), dw = im.width * sc, dh = im.height * sc;
    const tx = h * .2 + dw + h * .22, tw = w - tx - h * .2;
    if (tw < h * 1.4) { g.drawImage(im, (w - dw) / 2, (h - dh) / 2, dw, dh); return; }
    g.drawImage(im, h * .2, (h - dh) / 2, dw, dh);
    g.fillStyle = fg; fitText(g, text, tw, h * .46, 800, FONT);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, tx + tw / 2, h / 2 + 1);
  });
}
function drawLogo(g, cx, cy, hgt, light) {
  if (light && LOGOL) { const w = hgt * LOGOL.width / LOGOL.height; g.drawImage(LOGOL, cx - w / 2, cy - hgt / 2, w, hgt); return; }
  if (!LOGO) { g.fillStyle = '#fff'; fitText(g, 'Bharat AI Innovation', hgt * 5, hgt * .42, 800, FONTB); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Bharat AI Innovation', cx, cy); return; }
  const w = hgt * LOGO.width / LOGO.height;
  g.drawImage(LOGO, cx - w / 2, cy - hgt / 2, w, hgt);
}

// text atlas: booth numbers on fascias and labels
const TA = { W: 2048, H: 2048, x: 0, y: 0, row: 0 };
function taInit() { [TA.c, TA.g] = cv(TA.W, TA.H); }
function taPut(w, h, draw) {
  if (TA.x + w > TA.W) { TA.x = 0; TA.y += TA.row + 4; TA.row = 0; }
  if (TA.y + h > TA.H) return [0, 0, 0.001, 0.001];
  const x = TA.x, y = TA.y;
  TA.g.save(); TA.g.translate(x, y); draw(TA.g, w, h); TA.g.restore();
  TA.x += w + 4; TA.row = Math.max(TA.row, h);
  return [(x + .5) / TA.W, 1 - (y + h - .5) / TA.H, (x + w - .5) / TA.W, 1 - (y + .5) / TA.H];
}
function taLabel(text, lenM, hM, bg, fg, px) {
  const h = px || 40, w = Math.max(16, Math.min(2000, Math.round(lenM / hM * h)));
  return taPut(w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = fg; fitText(g, text, w - h * .3, h * .62, 800, FONT);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 1);
  });
}

// art atlas: printed booth graphics, screens and LED content (8 cells of 512)
const ART = {};
const WAYS = [['#1A237E', '#C84F00'], ['#0d1b4c', '#2e7cf6'], ['#3a1a78', '#c2185b'], ['#004d40', '#1aa69a'], ['#1a1a2e', '#7c4dff'], ['#6d1b00', '#f5a623']];
function printArt(g, wy, brand) {
  const gr = g.createLinearGradient(0, 0, 512, 512); gr.addColorStop(0, wy[0]); gr.addColorStop(1, wy[1]);
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  network(g, 512, 512, 16, 'rgba(255,255,255,.2)', 'rgba(255,255,255,.5)');
  g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 12;
  g.beginPath(); g.moveTo(360, 70); g.lineTo(470, 256); g.lineTo(360, 442); g.stroke();
  if (brand) {
    g.fillStyle = 'rgba(255,255,255,.95)'; g.textAlign = 'center'; g.textBaseline = 'middle';
    fitText(g, 'Your brand here', 400, 62, 800, FONTB); g.fillText('Your brand here', 236, 226);
    g.fillRect(96, 272, 280, 5);
    g.fillStyle = 'rgba(255,255,255,.8)'; fitText(g, 'Delhi 2027', 300, 34, 700, FONT); g.fillText('Delhi 2027', 236, 316);
  }
}
// The Bharat AI Innovation booth design: the navy of the brand, the network, the tricolour, the logo;
// on a back wall, the company's logo and name on a white card. Drawn wide and squeezed into the square
// cell, so it is the right shape again on a wall aspect long.
function houseArt(g, aspect, b) {
  const W = Math.round(512 * aspect), H = 512, [c2, h] = cv(W, H);
  const gr = h.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#0b1b3f'); gr.addColorStop(.55, '#12306e'); gr.addColorStop(1, '#1a4fa0');
  h.fillStyle = gr; h.fillRect(0, 0, W, H);
  network(h, W, H, Math.round(14 * aspect), 'rgba(120,170,255,.18)', 'rgba(170,210,255,.55)');
  const band = H * .045; [['#FF9933', 0], ['#FFFFFF', 1], ['#138808', 2]].forEach(([col, i]) => { h.fillStyle = col; h.fillRect(0, H - band * (3 - i), W, band); });
  const logo = (cx, cy, lh) => { if (LOGO) { const lw = lh * LOGO.width / LOGO.height; h.drawImage(LOGO, cx - lw / 2, cy - lh / 2, lw, lh); } else { h.fillStyle = '#fff'; fitText(h, 'Bharat AI Innovation', W * .8, lh * .5, 800, FONTB); h.textAlign = 'center'; h.textBaseline = 'middle'; h.fillText('Bharat AI Innovation', cx, cy); } };
  if (!b) {
    logo(W / 2, H * .38, Math.min(H * .2, W * .3));
    h.fillStyle = 'rgba(255,255,255,.9)'; h.textAlign = 'center'; h.textBaseline = 'middle';
    fitText(h, 'Delhi 2027', W * .7, H * .08, 700, FONT); h.fillText('Delhi 2027', W / 2, H * .6);
  } else {
    logo(W / 2, H * .15, H * .13);
    const cw = Math.min(W * .62, H * 1.5), ch = H * .5, cx = (W - cw) / 2, cy = H * .28;
    h.fillStyle = '#ffffff'; rr(h, cx, cy, cw, ch, H * .03); h.fill();
    const im = b.logoImg;
    if (im) { const sc = Math.min(cw * .8 / im.width, ch * .52 / im.height); h.drawImage(im, W / 2 - im.width * sc / 2, cy + ch * .1, im.width * sc, im.height * sc); }
    h.fillStyle = '#1A237E'; h.textAlign = 'center'; h.textBaseline = 'middle';
    fitText(h, b.company, cw * .9, ch * .13, 800, FONTB); h.fillText(b.company, W / 2, cy + ch * (im ? .8 : .5));
  }
  g.drawImage(c2, 0, 0, W, H, 0, 0, 512, 512);
}
function artBuild() {
  const [c, g] = cv(2048, 2048);
  const at = (i, fn) => { g.save(); g.translate((i % 4) * 512, Math.floor(i / 4) * 512); fn(); g.restore(); };
  WAYS.forEach((wy, i) => at(i, () => printArt(g, wy, false)));
  // screen
  at(6, () => {
    g.fillStyle = '#0a1530'; g.fillRect(0, 0, 512, 512);
    g.fillStyle = 'rgba(90,180,255,.35)'; rr(g, 30, 40, 200, 120, 14); g.fill();
    g.fillStyle = 'rgba(255,255,255,.18)'; rr(g, 260, 40, 220, 120, 14); g.fill();
    g.strokeStyle = '#3ee7f0'; g.lineWidth = 8; g.beginPath(); g.moveTo(40, 420);
    for (let i = 1; i <= 9; i++) g.lineTo(40 + i * 48, 420 - (Math.sin(i * 1.3) * .5 + .5) * 180 - i * 12);
    g.stroke();
  });
  // LED wall for Mega Pavilions
  at(7, () => {
    const lg = g.createRadialGradient(256, 256, 40, 256, 256, 360); lg.addColorStop(0, '#1e4fd6'); lg.addColorStop(1, '#04102e');
    g.fillStyle = lg; g.fillRect(0, 0, 512, 512);
    g.strokeStyle = '#43d9ff'; g.lineWidth = 12;
    for (let k = 0; k < 10; k++) { const a = k * .63; g.beginPath(); g.arc(256, 256, 150, a, a + .38); g.stroke(); }
    g.lineWidth = 4; g.strokeStyle = 'rgba(67,217,255,.5)'; g.beginPath(); g.arc(256, 256, 190, 0, 7); g.stroke();
    network(g, 512, 512, 12, 'rgba(120,200,255,.25)', 'rgba(160,230,255,.8)');
  });
  [0, 1, 2, 4].forEach((w, k) => at(8 + k, () => printArt(g, WAYS[w], true)));
  // the house design: one for side walls and counters, one per house booth's back wall
  const houses = Object.keys(HOUSE).map(k => byCode[k]).filter(b => b && b.house).slice(0, 3);
  at(12, () => houseArt(g, .86, null));
  houses.forEach((b, i) => at(13 + i, () => { const back = OPP[b.fr], len = back === 'N' || back === 'S' ? b.w : b.h; houseArt(g, Math.max(.8, (len - .1) / 2.37), b); }));
  const cell = i => { const x = (i % 4) * 512, y = Math.floor(i / 4) * 512; return [(x + 2) / 2048, 1 - (y + 510) / 2048, (x + 510) / 2048, 1 - (y + 2) / 2048]; };
  ART.cells = [0, 1, 2, 3, 4, 5].map(cell); ART.brand = [8, 9, 10, 11].map(cell); ART.screen = cell(6); ART.led = cell(7);
  ART.house = cell(12); ART.houseFor = {}; houses.forEach((b, i) => { ART.houseFor[b.c] = cell(13 + i); });
  ART.tex = tex(c);
}
// the startup pod: a tall arrow-shaped panel, white edge, printed inside, as built at Bharat Mandapam
function podTex() {
  const [c, g] = cv(320, 640), W = 320, H = 640;
  const shape = (k) => { g.beginPath(); g.moveTo(k, 20 + k * .4); g.lineTo(W * .7 - k * .3, k); g.lineTo(W - k, H * .55); g.lineTo(W * .7 - k * .3, H - k); g.lineTo(k, H - k); g.closePath(); };
  g.fillStyle = '#ffffff'; shape(0); g.fill();
  g.save(); shape(16); g.clip();
  const gr = g.createLinearGradient(0, 0, W * .4, H); gr.addColorStop(0, '#1A237E'); gr.addColorStop(.55, '#5b2a9c'); gr.addColorStop(1, '#C84F00');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  network(g, W, H, 14, 'rgba(255,255,255,.18)', 'rgba(255,255,255,.5)');
  g.restore();
  const t = tex(c); return t;
}

// ------------------------------------------------------------------ scene
let scene, camera, controls;
const camTarget = new THREE.Vector3(...D.views.centre);
const pickBoothMesh = [], pickZoneMesh = [], floorMeshes = [];
const banners = [];
let stoneGroup, backdrop = null;

function hallShape(flipZ) { return polyShape(D.outline, flipZ); }
function inHall(x, z) { return inPoly(D.outline, x, z); }

function carpetTex(base, speck, size) {
  const [c, g] = cv(256, 256);
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) { g.fillStyle = pick(speck); g.fillRect(rnd() * 256, rnd() * 256, 1 + rnd() * 2, 1 + rnd() * 2); }
  const t = tex(c, true); t.repeat.set(1 / size, 1 / size); return t;
}
function wallTex() {
  const [c, g] = cv(256, 1024);
  g.fillStyle = '#5f6267'; g.fillRect(0, 0, 256, 1024);
  g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, 0, 3, 1024);
  const band = Math.round(1024 * 2.1 / HWALL);
  g.fillStyle = '#e6dfcf'; g.fillRect(0, 1024 - band, 128, band);
  g.fillStyle = '#5b4636'; g.fillRect(128, 1024 - band, 128, band);
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 1024 - band - 6, 256, 6);
  return tex(c, true);
}
function stoneTex() {
  const [c, g] = cv(512, 512);
  g.fillStyle = '#cbbda5'; g.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 4; r++) for (let k = 0; k < 2; k++) {
    g.fillStyle = `rgba(${120 + rnd() * 40},${100 + rnd() * 30},${70 + rnd() * 30},${.08 + rnd() * .08})`;
    g.fillRect(k * 256 + (r % 2) * 128, r * 128, 256, 128);
  }
  g.strokeStyle = 'rgba(80,66,48,.35)'; g.lineWidth = 3;
  for (let r = 0; r <= 4; r++) { g.beginPath(); g.moveTo(0, r * 128); g.lineTo(512, r * 128); g.stroke(); }
  for (let r = 0; r < 4; r++) for (let k = 0; k <= 2; k++) { const x = k * 256 + (r % 2) * 128; g.beginPath(); g.moveTo(x, r * 128); g.lineTo(x, r * 128 + 128); g.stroke(); }
  return tex(c, true);
}

function buildShell() {
  // slab under the hall: Bharat Mandapam's red sandstone
  const slab = new THREE.Mesh(new THREE.ExtrudeGeometry(hallShape(true), { depth: 1.2, bevelEnabled: false }),
    new THREE.MeshStandardMaterial({ color: '#a65a40', roughness: .9 }));
  slab.geometry.rotateX(-Math.PI / 2); slab.geometry.translate(0, -1.21, 0); scene.add(slab);
  const fslab = new THREE.Mesh(new THREE.ExtrudeGeometry(polyShape([[0, FOY.span[0]], [0, FOY.span[1]]].concat(FOY.floor.slice(2)), true), { depth: 1.2, bevelEnabled: false }), slab.material);
  fslab.geometry.rotateX(-Math.PI / 2); fslab.geometry.translate(0, -1.21, 0); scene.add(fslab);

  // hall floor: blue event carpet
  const floorG = new THREE.ShapeGeometry(hallShape(true)); floorG.rotateX(-Math.PI / 2);
  const floor = new THREE.Mesh(floorG, new THREE.MeshStandardMaterial({ map: carpetTex('#24428f', ['#2f53ad', '#1b3576', '#3a61c0', '#152c63'], 2), roughness: .95 }));
  floor.receiveShadow = true; scene.add(floor); floorMeshes.push(floor);

  const gb = new GB();
  // saffron runners on the entrance avenue and the two cross avenues, charcoal on the long aisles
  const run = C('#de5a24'), dark = C('#3a3f4b');
  D.runs.forEach(r => gb.box(r[0], 0, r[1], r[2], .014, r[3], run));
  D.aisles.forEach(r => gb.box(r[0], 0, r[1], r[2], .01, r[3], dark));
  const m = gb.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 }), { recv: true });
  scene.add(m);

  // perimeter walls, seen only from inside (the model is cut away from outside)
  const wg = new GB(), P = D.outline;
  for (let i = 0; i < P.length; i++) {
    const a = P[i], b = P[(i + 1) % P.length];
    if (a[0] === 0 && b[0] === 0) continue;
    const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
    let n = [dz / len, 0, -dx / len];
    const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
    if (!inHall(mx + n[0] * .4, mz + n[2] * .4)) n = [-n[0], 0, -n[2]];
    const u0 = (a[0] + a[1]) / 1.6, u1 = u0 + len / 1.6;
    wg.quad([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], HWALL, b[1]], [a[0], HWALL, a[1]], n, WHITE, [[u0, 0], [u1, 0], [u1, 1], [u0, 1]]);
  }
  scene.add(wg.mesh(new THREE.MeshStandardMaterial({ map: wallTex(), roughness: .9 })));

  // the foyer wall: hall face with doorways, stone face on the foyer side; beyond the foyer the wall is solid
  const doors = D.foyerDoors, [fz0, fz1] = FOY.span;
  const segs = []; let z = HZ[0];
  doors.forEach(d => { segs.push([z, d[0]]); z = d[1]; }); segs.push([z, HZ[1]]);
  const hf = new GB(), sf = new GB(), top = new GB();
  segs.forEach(s => {
    const l0 = s[0] / 1.6, l1 = s[1] / 1.6;
    hf.quad([0, 0, s[0]], [0, 0, s[1]], [0, HWALL, s[1]], [0, HWALL, s[0]], [1, 0, 0], WHITE, [[l0, 0], [l1, 0], [l1, 1], [l0, 1]]);
    const a = Math.max(s[0], fz0), b = Math.min(s[1], fz1);
    if (b > a) sf.quad([FW, 0, b], [FW, 0, a], [FW, 6, a], [FW, 6, b], [-1, 0, 0], WHITE, [[b / 2.4, 0], [a / 2.4, 0], [a / 2.4, 6 / 2.4], [b / 2.4, 6 / 2.4]]);
    if (s[0] < fz0) top.box(FW, 0, s[0], 0, HWALL, Math.min(s[1], fz0), C('#4a4c50'));
    if (s[1] > fz1) top.box(FW, 0, Math.max(s[0], fz1), 0, HWALL, s[1], C('#4a4c50'));
  });
  top.box(FW, 6, fz0, 0, HWALL, fz1, C('#4a4c50'));
  doors.forEach(d => {
    const l0 = d[0] / 1.6, l1 = d[1] / 1.6, v0 = 3 / HWALL;
    hf.quad([0, 3, d[0]], [0, 3, d[1]], [0, HWALL, d[1]], [0, HWALL, d[0]], [1, 0, 0], WHITE, [[l0, v0], [l1, v0], [l1, 1], [l0, 1]]);
    sf.quad([FW, 3, d[1]], [FW, 3, d[0]], [FW, 6, d[0]], [FW, 6, d[1]], [-1, 0, 0], WHITE, [[d[1] / 2.4, 1.25], [d[0] / 2.4, 1.25], [d[0] / 2.4, 2.5], [d[1] / 2.4, 2.5]]);
    top.box(FW, 2.95, d[0], 0, 3.05, d[1], C('#3a3c40'), true);
    top.box(FW, 0, d[0] - .02, 0, 3, d[0], C('#8d7354')); top.box(FW, 0, d[1], 0, 3, d[1] + .02, C('#8d7354'));
  });
  // doors on the other walls: stairs, exits, the lift lobby, the bridge to Hall 1, the corridors
  D.wallDoors.forEach(r => top.box(r[0], 0, r[1], r[2], 2.6, r[3], C('#5a4632')));
  // the movable partition's panels, stacked at its ends now that it is open (Halls 2 and 3 are one floor)
  (D.stacks || []).forEach(r => top.box(r[0], 0, r[1], r[2], 6.2, r[3], C('#8f8a80')));
  const wallMat = new THREE.MeshStandardMaterial({ map: wallTex(), roughness: .9 });
  scene.add(hf.mesh(wallMat));
  stoneGroup = new THREE.Group();
  stoneGroup.add(sf.mesh(new THREE.MeshStandardMaterial({ map: stoneTex(), roughness: .8 })));
  const frames = new GB();
  doors.forEach(d => {
    const wood = C('#a7825a');
    frames.box(FW - .12, 0, d[0] - .14, FW + .02, 3.12, d[0], wood); frames.box(FW - .12, 0, d[1], FW + .02, 3.12, d[1] + .14, wood);
    frames.box(FW - .12, 3, d[0] - .14, FW + .02, 3.14, d[1] + .14, wood);
  });
  stoneGroup.add(frames.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6 })));
  scene.add(top.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 })));

  // columns: grey with the striped base and red pillar signs, as in the hall today
  const cg = new GB(), sg = new GB();
  const sign = signTex();
  D.columns.forEach(cl => {
    const [x0, z0, x1, z1] = cl;
    cg.box(x0, 0, z0, x1, HWALL, z1, C('#6f7378'));
    cg.box(x0 - .03, 0, z0 - .03, x1 + .03, 2.2, z1 + .03, C('#e6dfcf'));
    cg.box(x0 - .035, 0, (z0 + z1) / 2 - .2, x1 + .035, 2.2, (z0 + z1) / 2 + .2, C('#5b4636'));
    cg.box((x0 + x1) / 2 - .2, 0, z0 - .035, (x0 + x1) / 2 + .2, 2.2, z1 + .035, C('#5b4636'));
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, hw = (x1 - x0) / 2;
    [['N', cx, z0, x1 - x0], ['S', cx, z1, x1 - x0], ['W', x0, cz, z1 - z0], ['E', x1, cz, z1 - z0]].forEach(f => sg.face(f[1], f[2], SIDES[f[0]], f[3] + .02, 3.4, 6.4, null, WHITE, .012 + hw * 0));
  });
  const colMesh = cg.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 }), { cast: true, recv: true });
  scene.add(colMesh);
  scene.add(sg.mesh(new THREE.MeshStandardMaterial({ map: sign, roughness: .6 })));

  buildCeiling();
  buildFoyer();
}
function signTex() {
  // column wraps in the event's colours: the logo, the edition and the dates
  const [c, g] = cv(256, 640);
  const gr = g.createLinearGradient(0, 0, 0, 640); gr.addColorStop(0, '#10165a'); gr.addColorStop(1, '#1A237E');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 640);
  g.fillStyle = '#C84F00'; g.fillRect(0, 0, 256, 18); g.fillRect(0, 622, 256, 18);
  drawLogo(g, 128, 150, 96);
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  fitText(g, 'Delhi 2027', 220, 54, 700, FONTB); g.fillText('Delhi 2027', 128, 330);
  g.fillStyle = '#cfd5ff'; fitText(g, '28–29 July', 220, 34, 700, FONT); g.fillText('28–29 July', 128, 400);
  fitText(g, 'Bharat Mandapam', 220, 28, 600, FONT); g.fillText('Bharat Mandapam', 128, 450);
  return tex(c);
}

function buildCeiling() {
  // the real ceiling: charcoal, with white acoustic clouds. Faces down only, so the model stays open from above.
  const cgeo = new THREE.ShapeGeometry(hallShape(false)); cgeo.rotateX(Math.PI / 2); cgeo.translate(0, HWALL, 0);
  scene.add(new THREE.Mesh(cgeo, new THREE.MeshBasicMaterial({ color: '#2a2c30' })));
  const down = new THREE.PlaneGeometry(1, 1); down.rotateX(Math.PI / 2);
  const beams = [], cx = (HX[0] + HX[1]) / 2, cz = (HZ[0] + HZ[1]) / 2;
  for (let x = HX[0] + 6; x < HX[1]; x += 12) beams.push([x, cz, .5, HZ[1] - HZ[0]]);
  for (let z = HZ[0] + 6; z < HZ[1]; z += 12) beams.push([cx, z, HX[1] - HX[0], .5]);
  const bm = new THREE.InstancedMesh(down, new THREE.MeshBasicMaterial({ color: '#17181b' }), beams.length);
  const M = new THREE.Matrix4();
  beams.forEach((b, i) => { M.makeScale(b[2], 1, b[3]); M.setPosition(b[0], HWALL - .35, b[1]); bm.setMatrixAt(i, M); });
  scene.add(bm);
  const sq = [], disc = [], lights = [];
  for (let x = HX[0] + 4; x < HX[1]; x += 9) for (let z = HZ[0] + 4; z < HZ[1]; z += 9) {
    if (!inHall(x, z) || !inHall(x + 3, z + 3)) continue;
    const n = 5 + Math.floor(rnd() * 6);
    for (let k = 0; k < n; k++) sq.push([x + rnd() * 4 - 2, HWALL - .55 - rnd() * .3, z + rnd() * 4 - 2, .6 + rnd() * .7, rnd() * .3]);
    if (rnd() < .7) disc.push([x + rnd() * 3 - 1.5, HWALL - .5, z + rnd() * 3 - 1.5, .5 + rnd() * .3]);
    lights.push([x + 4.5, z + 4.5]);
  }
  const wm = new THREE.MeshBasicMaterial({ color: '#e9e6df' });
  const sqm = new THREE.InstancedMesh(down, wm, sq.length);
  const q = new THREE.Quaternion(), e = new THREE.Euler(), S = new THREE.Vector3(), Pp = new THREE.Vector3();
  sq.forEach((s, i) => { e.set(0, s[4], 0); q.setFromEuler(e); M.compose(Pp.set(s[0], s[1], s[2]), q, S.set(s[3], 1, s[3])); sqm.setMatrixAt(i, M); });
  scene.add(sqm);
  const cgeo2 = new THREE.CircleGeometry(1, 20); cgeo2.rotateX(Math.PI / 2);
  const dm = new THREE.InstancedMesh(cgeo2, wm, disc.length);
  disc.forEach((d, i) => { M.makeScale(d[3], 1, d[3]); M.setPosition(d[0], d[1], d[2]); dm.setMatrixAt(i, M); });
  scene.add(dm);
  const lgeo = new THREE.CircleGeometry(.16, 10); lgeo.rotateX(Math.PI / 2);
  const lm = new THREE.InstancedMesh(lgeo, new THREE.MeshBasicMaterial({ color: '#fff4d8' }), lights.length);
  lights.forEach((l, i) => { M.makeTranslation(l[0], HWALL - .04, l[1]); lm.setMatrixAt(i, M); });
  scene.add(lm);
}

function ledBand(w, h, words) {
  const [c, g] = cv(w, h);
  const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#0b1440'); gr.addColorStop(.5, '#1A237E'); gr.addColorStop(1, '#0b1440');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  network(g, w, h, Math.round(w / 60), 'rgba(120,170,255,.22)', 'rgba(170,210,255,.6)');
  const step = w / words.length;
  words.forEach((t, i) => {
    const cx = step * (i + .5);
    if (t === '#logo') drawLogo(g, cx, h / 2, h * .78);
    else { g.fillStyle = '#fff'; fitText(g, t, step * .9, h * .38, 700, FONTB); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, cx, h / 2 + 2); }
  });
  return tex(c);
}

// the entrance LEDs: a bright band, and pillars where the logo turns like a solid plaque
const LED = { band: null, pil: null, c: null, g: null, bg: null, last: 0 };
function ledVivid(w, h, words) {
  const [c, g] = cv(w, h);
  const gr = g.createLinearGradient(0, 0, w, 0);
  [[0, '#1c2fe0'], [.25, '#5b2ee6'], [.5, '#a12bd8'], [.75, '#5b2ee6'], [1, '#1c2fe0']].forEach(s => gr.addColorStop(s[0], s[1]));
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const sh = g.createLinearGradient(0, 0, 0, h); sh.addColorStop(0, 'rgba(8,10,60,.55)'); sh.addColorStop(.5, 'rgba(8,10,60,0)'); sh.addColorStop(1, 'rgba(8,10,60,.45)');
  g.fillStyle = sh; g.fillRect(0, 0, w, h);
  const pts = []; for (let i = 0; i < w / 34; i++) pts.push([rnd() * w, rnd() * h, 1.5 + rnd() * 4]);
  g.strokeStyle = 'rgba(200,215,255,.22)'; g.lineWidth = 1.5;
  pts.forEach((a, i) => pts.forEach((b, j) => { if (j > i && (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 < 190 * 190) { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } }));
  g.fillStyle = 'rgba(235,240,255,.75)'; pts.forEach(a => { g.beginPath(); g.arc(a[0], a[1], a[2], 0, 7); g.fill(); });
  const step = w / words.length;
  words.forEach((t, i) => {
    const cx = step * (i + .5);
    if (t === '#logo') drawLogo(g, cx, h / 2, h * .8);
    else { g.fillStyle = '#fff'; fitText(g, t, step * .88, h * .36, 700, FONTB); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, cx, h / 2 + 2); }
  });
  return tex(c);
}
function ledPillarInit() {
  const W = 320, H = 560;
  [LED.c, LED.g] = cv(W, H);
  const [bc, bg] = cv(W, H);
  const gr = bg.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1428c8'); gr.addColorStop(.55, '#4a2be0'); gr.addColorStop(1, '#c02bd0');
  bg.fillStyle = gr; bg.fillRect(0, 0, W, H);
  network(bg, W, H, 26, 'rgba(190,210,255,.22)', 'rgba(235,240,255,.7)');
  LED.bg = bc; LED.pil = tex(LED.c);
  ledPillarDraw(0);
}
function ledPillarDraw(t) {
  const g = LED.g, W = 320, H = 560;
  g.globalAlpha = 1; g.drawImage(LED.bg, 0, 0);
  // rays of light fanning up from the floor
  g.save(); g.translate(W / 2, H + 30);
  for (let k = 0; k < 12; k++) {
    const a = -Math.PI / 2 + (k - 5.5) * .2 + Math.sin(t * .6 + k) * .06;
    g.fillStyle = k % 2 ? 'rgba(255,255,255,.07)' : 'rgba(160,200,255,.09)';
    g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - .045) * 700, Math.sin(a - .045) * 700); g.lineTo(Math.cos(a + .045) * 700, Math.sin(a + .045) * 700); g.fill();
  }
  g.restore();
  // the logo as a turning plaque: stacked copies give it depth
  const a = RM ? .3 : Math.sin(t * .9) * 1.05, cs = Math.cos(a), sn = Math.sin(a), cy = 236 + (RM ? 0 : Math.sin(t * 1.3) * 8);
  const lh = 118, lw = LOGO ? lh * LOGO.width / LOGO.height : 280, sx = Math.min(1, 296 / lw);
  g.save(); g.translate(W / 2, cy);
  for (let i = 9; i >= 0; i--) {
    g.save(); g.translate(-sn * i * 2.2, i * .6); g.scale(cs * sx, sx);
    g.globalAlpha = i ? .16 : 1;
    if (!i) { g.shadowColor = 'rgba(150,190,255,.9)'; g.shadowBlur = 26; }
    drawLogo(g, 0, 0, lh);
    g.restore();
  }
  g.restore(); g.globalAlpha = 1;
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `700 40px ${FONTB}`; g.fillText('Delhi 2027', W / 2, 392);
  g.font = `600 22px ${FONT}`; g.fillStyle = 'rgba(255,255,255,.9)'; g.fillText('28–29 July 2027', W / 2, 432);
  LED.pil.needsUpdate = true;
}
function updateLed(now) {
  if (RM || !LED.pil || !stoneGroup.visible || camera.position.x > 40) return;
  LED.band.offset.x = (now * .000011) % 1;
  if (now - LED.last > 66) { LED.last = now; ledPillarDraw(now / 1000); }
}

function buildFoyer() {
  // event carpet over the foyer's stone floor, with runners from the registration counters to the hall doors
  const fgeo = new THREE.ShapeGeometry(polyShape(FOY.floor, true)); fgeo.rotateX(-Math.PI / 2); fgeo.translate(0, .01, 0);
  { const pos = fgeo.attributes.position, uv = fgeo.attributes.uv; for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i), pos.getZ(i)); }
  const fm1 = new THREE.Mesh(fgeo, new THREE.MeshStandardMaterial({ map: carpetTex('#24428f', ['#2f53ad', '#1b3576', '#3a61c0'], 2), roughness: .95 }));
  fm1.receiveShadow = true; scene.add(fm1); floorMeshes.push(fm1);
  const rg = new GB(), run = C('#de5a24');
  FOY.run.forEach(r => rg.box(r[0], 0, r[1], r[2], .016, r[3], run));
  scene.add(rg.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 }), { recv: true }));

  // LED along the door wall, the way this venue's biggest events dress it: a band above the doors that runs the
  // brand as a ticker, and tall LED panels between the doors where the logo turns
  LED.band = ledVivid(4096, 322, ['#logo', 'Bharat AI Innovation', 'Delhi 2027', '28–29 July 2027', '#logo', 'Bharat Mandapam, New Delhi', 'Exhibition and conference']);
  LED.band.wrapS = THREE.RepeatWrapping;
  const lg = new GB();
  FOY.led.forEach(r => lg.face(FW, (r[0] + r[1]) / 2, [-1, 0, 0], r[1] - r[0], 3.45, 5.65, [0, 0, (r[1] - r[0]) / 28, 1], WHITE, .03));
  stoneGroup.add(lg.mesh(new THREE.MeshBasicMaterial({ map: LED.band, toneMapped: false })));
  ledPillarInit();
  const pg = new GB();
  FOY.pil.forEach(p => pg.face(FW, p[0], [-1, 0, 0], p[1], .05, 3.38, [0, 0, 1, 1], WHITE, .03));
  stoneGroup.add(pg.mesh(new THREE.MeshBasicMaterial({ map: LED.pil, toneMapped: false })));
  scene.add(stoneGroup);

  // white coffered foyer ceiling (faces down) and tube pendants, as in the foyers today
  const [cc, cgx] = cv(512, 512);
  cgx.fillStyle = '#f1eee8'; cgx.fillRect(0, 0, 512, 512); cgx.strokeStyle = '#d3cdc2'; cgx.lineWidth = 18; cgx.strokeRect(0, 0, 512, 512);
  const cgeo = new THREE.ShapeGeometry(polyShape(FOY.floor, false)); cgeo.rotateX(Math.PI / 2); cgeo.translate(0, 6, 0);
  { const pos = cgeo.attributes.position, uv = cgeo.attributes.uv; for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / 2.4, pos.getZ(i) / 2.4); }
  scene.add(new THREE.Mesh(cgeo, new THREE.MeshBasicMaterial({ map: tex(cc, true) })));
  const tube = new THREE.CylinderGeometry(.06, .06, 2.8, 8); tube.rotateZ(Math.PI / 2);
  const tubes = [];
  FOY.tubes.forEach(p => { for (let k = 0; k < 4; k++) tubes.push([p[0] + rnd() * .6, 4.9 + k * .12, p[1] + rnd() * .6, k * .8 + rnd() * .3]); });
  const tm = new THREE.InstancedMesh(tube, new THREE.MeshBasicMaterial({ color: '#fffdf4' }), tubes.length);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), S = new THREE.Vector3(1, 1, 1), Pp = new THREE.Vector3();
  tubes.forEach((t, i) => { e.set(0, t[3], .08); q.setFromEuler(e); M.compose(Pp.set(t[0], t[1], t[2]), q, S); tm.setMatrixAt(i, M); });
  scene.add(tm);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.75, .035, 8, 40), tm.material);
  FOY.rings.forEach(p => { const r = ring.clone(); r.rotation.x = Math.PI / 2; r.position.set(p[0], 5, p[1]); scene.add(r); });

  // the foyer's side walls (the toilet blocks), facing in
  const into = (a, b) => { const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); let n = [dz / L, 0, -dx / L]; if (!inPoly(FOY.floor, mx + n[0] * .3, mz + n[2] * .3)) n = [-n[0], 0, -n[2]]; return n; };
  const sw = new GB();
  FOY.walls.forEach(([a, b]) => { const n = into(a, b), L = Math.hypot(b[0] - a[0], b[1] - a[1]); sw.quad([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], 6, b[1]], [a[0], 6, a[1]], n, WHITE, [[0, 0], [L / 2.4, 0], [L / 2.4, 2.5], [0, 2.5]]); });
  scene.add(sw.mesh(new THREE.MeshStandardMaterial({ map: stoneTex(), roughness: .8 })));

  // the glass front with blue-grey mullions, the campus beyond it
  const gl = new GB(), mg = new GB(), G = FOY.glass;
  for (let i = 0; i + 1 < G.length; i++) {
    const a = G[i], b = G[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = into(a, b);
    gl.quad([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], 6, b[1]], [a[0], 6, a[1]], n, WHITE);
    for (let k = 0, m = Math.max(1, Math.round(L / 3)); k <= m; k++) { const x = a[0] + (b[0] - a[0]) * k / m, z = a[1] + (b[1] - a[1]) * k / m; mg.box(x - .06, 0, z - .06, x + .06, 6, z + .06, C('#42586a')); }
  }
  FOY.glassCols.forEach(p => mg.box(p[0] - .45, 0, p[1] - .45, p[0] + .45, 6, p[1] + .45, C('#3f5a6e')));
  scene.add(gl.mesh(new THREE.MeshStandardMaterial({ color: '#bcd3e6', transparent: true, opacity: .16, roughness: .05, metalness: .1, side: THREE.DoubleSide, depthWrite: false })));
  scene.add(mg.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .2 }), { cast: true }));
}

async function buildBackdrop() {
  try {
    const img = new Image(); img.src = ASSET + 'venue-outside.webp'; await img.decode();   // beside the page, or /delhi-floor/ on the website
    const t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true;
    t.repeat.set(1, .5); t.offset.set(0, .25);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(150, 56), new THREE.MeshBasicMaterial({ map: t, fog: false }));
    m.rotation.y = Math.PI / 2; m.position.set(FOY.back[0], -.5, FOY.back[1]); m.visible = false; scene.add(m); backdrop = m;
  } catch (e) { /* the view out of the glass is decoration */ }
}

// ------------------------------------------------------------------ booths
const shellG = new GB(), textG = new GB(), artG = new GB(), furnG = new GB(), glowG = new GB();
// people are jointed figures. The crowd is international (the organiser, 9 Dec 2026): Indians with
// Americans, Britons, Singaporeans, Emiratis and others of every skin tone; at least half are women;
// most wear Western business dress, some kurtas, sarees, a kandura or an abaya.
const people = [];    // standing and seated, placed once
const walkers = [];   // people moving along the avenues; they come first in every part's list
const SKIN = ['#8d5524', '#c68642', '#a0663d', '#e0ac69', '#7a4a2a', '#b07a4f', '#9c6b43'];
const HAIR = ['#141110', '#1d1612', '#2a1d15', '#141110', '#33241a'];
// where people come from: [share, skin tones, hair colours]
const ORIGINS = {
  southAsian: [.45, SKIN, HAIR],
  white: [.2, ['#f3d5c0', '#eec1a2', '#f6dccb', '#e9b996', '#f1cbb0', '#e4b08d'], ['#d9b46f', '#c79a5a', '#8a5a33', '#5e3b22', '#3b2618', '#a14a24', '#e2c48a']],
  eastAsian: [.11, ['#f3d3b0', '#eec59f', '#e8bc92', '#f0caa2'], ['#141110', '#1d1612', '#2a1d15']],
  southeastAsian: [.07, ['#d9a36b', '#cf9762', '#e0ae7a', '#c68a58'], ['#141110', '#1d1612']],
  arab: [.09, ['#dcae80', '#cf9f73', '#e3b98f', '#c99468'], ['#141110', '#1d1612', '#2a1d15']],
  black: [.08, ['#5c3a26', '#4a2d1d', '#6e4630', '#3e271a', '#7a5038'], ['#141110', '#1d1612']],
};
const ORIGIN_KEYS = Object.keys(ORIGINS);
function origin() {
  let r = rnd();
  for (const k of ORIGIN_KEYS) { r -= ORIGINS[k][0]; if (r < 0) return k; }
  return 'southAsian';
}
const SUIT = ['#1f2a44', '#2b2e35', '#16181d', '#3c4a63', '#5a5f6b', '#c2b59b', '#1f2a44'];
const SHIRT = ['#ffffff', '#f4f6f8', '#cfe0f5', '#b9d3ee', '#f2d7da'];
const CASUAL = ['#ffffff', '#cfe0f5', '#8fb3d9', '#3b5b8c', '#6b7a5a', '#2b2e35', '#7a1f2b', '#d8d2c4', '#5e6f80', '#f4f6f8'];
const PANTS = ['#1f2a44', '#16181d', '#2b2e35', '#4a5160', '#b5a183', '#3d5a80'];
const KURTA = ['#ffffff', '#f3ead7', '#f2b705', '#e07a1f', '#7a1f2b', '#8fb3d9', '#2e7d6b'];
const SAREE = ['#b0175d', '#0f6f8a', '#e07a1f', '#1f7a4d', '#7b2d8b', '#c2185b', '#d4a017', '#283593'];
const WTOP = ['#ffffff', '#e8746a', '#1aa69a', '#d4a017', '#b39ddb', '#16181d', '#f4f6f8', '#4a6fa5'];
const WSUIT = ['#16181d', '#1f2a44', '#2b2e35', '#5a5f6b', '#7a1f2b', '#c2b59b', '#f4f6f8', '#3c4a63', '#8b5e83', '#b08968'];
const BLOUSE = ['#ffffff', '#f4f6f8', '#f2d7da', '#e8d9c4', '#cfe0f5', '#16181d'];
const DRESS = ['#16181d', '#1f2a44', '#7a1f2b', '#2e7d6b', '#4a6fa5', '#b0175d', '#5a5f6b', '#c2185b'];
const LAN = ['#C84F00', '#C84F00', '#1A237E', '#b8902f'];
const WHITE_CLOTH = '#f4f6f8';
function outfit() {
  const from = origin(), O = ORIGINS[from], skin = pick(O[1]), woman = rnd() < .52;
  const o = { skin, shoe: '#151515', lan: pick(LAN), hair: rnd() < .1 ? pick(['#8a8a8a', '#5f5f5f', '#b9b9b9']) : pick(O[2]), long: false, tie: null, front: null, skirt: null, kurta: null, drape: null, s: .97 + rnd() * .08 };
  const suit = () => { const c = pick(SUIT); Object.assign(o, { top: c, arm: c, fore: c, legs: rnd() < .75 ? c : pick(PANTS), front: pick(SHIRT), tie: rnd() < .5 ? pick(['#7a1f2b', '#1A237E', '#C84F00', '#1f4d3a', '#3a3c40']) : null, shoe: rnd() < .7 ? '#151515' : '#3b2414' }); };
  const casual = () => { const t = pick(CASUAL); Object.assign(o, { top: t, arm: t, fore: rnd() < .4 ? skin : t, legs: pick(PANTS), shoe: pick(['#151515', '#3b2414', '#e9e9e9', '#151515']) }); };
  if (!woman) {
    const r = rnd();
    if (from === 'arab' && r < .5) {
      // kandura and ghutra: white to the ankle, a white cloth over the head and down the back
      Object.assign(o, { top: WHITE_CLOTH, arm: WHITE_CLOTH, fore: WHITE_CLOTH, skirt: WHITE_CLOTH, legs: WHITE_CLOTH, hair: WHITE_CLOTH, long: true, shoe: '#8a5a2b' });
    } else if (from === 'southAsian' && r > .82) {
      const k = pick(KURTA);
      Object.assign(o, { top: k, arm: k, fore: k, kurta: k, legs: pick(['#ffffff', '#f3ead7']), shoe: pick(['#3b2414', '#8a5a2b']) });
    } else if (r < (from === 'southAsian' ? (EVE ? .74 : .52) : (EVE ? .86 : .68))) suit();
    else casual();
    return o;
  }
  o.long = true; o.s = .91 + rnd() * .06; o.shoe = pick(['#151515', '#151515', '#7a1f2b', '#d9c2a5', '#3b2414']);
  const r = rnd();
  if (from === 'arab' && r < .45) {
    // abaya and shayla
    Object.assign(o, { top: '#16181d', arm: '#16181d', fore: '#16181d', skirt: '#16181d', legs: '#16181d', hair: '#16181d', shoe: '#151515' });
    return o;
  }
  if (from === 'southAsian' && r > .55) {
    if (r < .83) { const sr = pick(SAREE), bl = rnd() < .5 ? sr : pick(['#d4a017', '#16181d', '#f4f6f8']); Object.assign(o, { top: bl, arm: bl, fore: skin, skirt: sr, drape: sr, legs: sr }); }
    else { const k = pick(SAREE.concat(KURTA)); Object.assign(o, { top: k, arm: k, fore: rnd() < .5 ? k : skin, kurta: k, legs: pick(['#ffffff', '#16181d', '#f3ead7']), drape: rnd() < .5 ? pick(['#ffffff', '#d4a017', '#f2d7da']) : null }); }
    return o;
  }
  // Western business dress: a trouser suit, a skirt suit or dress to the knee, or a blouse and trousers
  const w = rnd(), tights = rnd() < .5 ? skin : '#2b2427';
  if (w < (EVE ? .26 : .38)) { const c = pick(WSUIT); Object.assign(o, { top: c, arm: c, fore: c, front: pick(BLOUSE), legs: rnd() < .7 ? c : pick(PANTS) }); }
  else if (w < (EVE ? .84 : .7)) {
    const dress = rnd() < (EVE ? .75 : .5), c = dress ? pick(DRESS) : pick(WSUIT), sk = dress ? c : (rnd() < .7 ? c : pick(['#16181d', '#1f2a44', '#5a5f6b']));
    Object.assign(o, { top: c, arm: c, fore: dress && rnd() < .5 ? skin : c, front: dress ? null : pick(BLOUSE), kurta: sk, legs: tights });
  } else { const t = pick(WTOP.concat(BLOUSE)); Object.assign(o, { top: t, arm: t, fore: rnd() < .5 ? skin : t, legs: pick(['#16181d', '#1f2a44', '#c8b79a', '#f4f6f8', '#5a5f6b']) }); }
  return o;
}
// the people who serve: white shirt, black waistcoat, no visitor badge
function staffOutfit(woman) {
  return { skin: pick(SKIN), hair: pick(HAIR), long: !!woman, top: '#16181d', arm: '#f4f6f8', fore: '#f4f6f8', legs: '#16181d', front: '#f4f6f8', tie: '#7a1f2b', shoe: '#151515', skirt: null, kurta: null, drape: null, lan: null, staff: true, s: woman ? .94 : 1 };
}
// volunteers at the doors wear the event's saffron
function volunteerOutfit(woman) {
  const skin = pick(SKIN);
  return { skin, hair: pick(HAIR), long: !!woman, top: '#C84F00', arm: '#C84F00', fore: skin, legs: '#16181d', front: null, tie: null, shoe: '#151515', skirt: null, kurta: null, drape: null, lan: '#16181d', s: woman ? .94 : 1 };
}
// the angle that turns a figure to look along (dx, dz)
const faceTo = (dx, dz) => Math.atan2(-dx, -dz);
const ARMS = [[.06, .18, .06, .18], [.06, .18, .06, .18], [.28, 1.15, .28, 1.15], [.06, .2, .32, 1.45], [.3, 1.3, .06, .2], [.1, .5, .1, .5]];
function person(x, z, rot, seated, opt) {
  const p = Object.assign({ x, z, rot: rot || 0, seat: !!seated, y0: 0, o: null, arms: seated ? [.42, .95, .42, .95] : pick(ARMS), yaw: seated ? (rnd() - .5) * .3 : (rnd() - .5) * .6 }, opt || {});
  if (EVEDROP && !p.eve && (seated || rnd() > .2)) return p;
  // phones: fewer listeners in the halls and fewer visitors; staff, speakers and volunteers (placed with options) stay
  if (LITE && !EVE && !opt && rnd() < (seated ? .45 : .2)) return p;
  if (!p.o) p.o = outfit();
  people.push(p); return p;
}
// small props (urns, cups, plates, lamps) merged into one mesh
function mergeProps() {
  const n = PROPS.reduce((t, g) => t + g.attributes.position.count, 0), out = new THREE.BufferGeometry();
  ['position', 'normal', 'color'].forEach(k => {
    const a = new Float32Array(n * 3); let o = 0;
    PROPS.forEach(g => { a.set(g.attributes[k].array, o); o += g.attributes[k].array.length; });
    out.setAttribute(k, new THREE.BufferAttribute(a, 3));
  });
  return out;
}
const PROPS = [], VIPSETS = [];
function prop(geo, col, x, y, z) {
  geo.translate(x, y, z);
  const g = geo.index ? geo.toNonIndexed() : geo, n = g.attributes.position.count, c = C(col), a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); PROPS.push(g);
}

function edgeOf(b, s) {
  if (s === 'N') return [b.x + b.w / 2, b.y, b.w];
  if (s === 'S') return [b.x + b.w / 2, b.y + b.h, b.w];
  if (s === 'W') return [b.x, b.y + b.h / 2, b.h];
  return [b.x + b.w, b.y + b.h / 2, b.h];
}
function sideBox(g, b, s, t, y0, y1, col) {
  const x0 = b.x, z0 = b.y, x1 = b.x + b.w, z1 = b.y + b.h;
  if (s === 'N') g.box(x0, y0, z0, x1, y1, z0 + t, col);
  else if (s === 'S') g.box(x0, y0, z1 - t, x1, y1, z1, col);
  else if (s === 'W') g.box(x0, y0, z0, x0 + t, y1, z1, col);
  else g.box(x1 - t, y0, z0, x1, y1, z1, col);
}
function inward(s) { const n = SIDES[s]; return [-n[0], 0, -n[2]]; }
function hashOf(s) { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; }
// ?debug&plate=<kind or booth code> is for the website's sample pictures (gen-booth-samples.py), which go in the
// approval email, on the pay page and on the booth page. There the booth photographed reads "Your
// company name" and every other unsold plate is blank: a buyer is never shown a booth number
// (the organiser, 15 Dec 2026: the sample picture showed C4-01).
const PLATE_KIND = QS.has('debug') ? QS.get('plate') : null;
let plateBooth;
function samplePick(k) {
  return booths.filter(x => x.p === k && !x.h3 && !x.col && x.status !== 'confirmed' && x.status !== 'held').sort((a, c) => (c.o - a.o) || (a.ph - c.ph))[0];
}
function boothText(b) {
  const sold = b.status === 'confirmed' && b.company ? b.company : '';
  if (PLATE_KIND) {
    if (plateBooth === undefined) plateBooth = booths.find(x => x.c === PLATE_KIND) || samplePick(PLATE_KIND) || null;
    return b === plateBooth ? 'Your company name' : sold;
  }
  return sold || b.c;
}

function counterAt(b, side, len, depth, hgt, col) {
  const [cx, cz] = edgeOf(b, side), n = inward(side);
  const c0x = cx + n[0] * (.4 + depth / 2), c0z = cz + n[2] * (.4 + depth / 2);
  const hx = Math.abs(n[2]) * len / 2 + Math.abs(n[0]) * depth / 2, hz = Math.abs(n[0]) * len / 2 + Math.abs(n[2]) * depth / 2;
  furnG.box(c0x - hx, 0, c0z - hz, c0x + hx, hgt, c0z + hz, col || WHITE);
  // the printed front panel, as on every counter at Mumbai 2026
  artG.face(c0x - n[0] * depth / 2, c0z - n[2] * depth / 2, [-n[0], 0, -n[2]], len - .08, .08, hgt - .1, b.house ? ART.house : ART.cells[hashOf(b.c + 'k') % 6], WHITE, .004);
  return [c0x + n[0] * (depth / 2 + .4), c0z + n[2] * (depth / 2 + .4), Math.atan2(-n[0], -n[2])];
}
const podPanels = new GB();
function stool(x, z) {
  furnG.box(x - .18, 0, z - .18, x + .18, .03, z + .18, C('#c9ccd1'));
  furnG.box(x - .025, .03, z - .025, x + .025, .72, z + .025, C('#c9ccd1'));
  furnG.box(x - .2, .72, z - .2, x + .2, .78, z + .2, WHITE);
}
function buildPod(b) {
  // open kiosk: arrow panel at the back, a screen, a white desk and two bar stools
  const back = OPP[b.fr], [ex, ez, len] = edgeOf(b, back), n = inward(back), r = [n[2], 0, -n[0]];
  const px = ex + n[0] * .1, pz = ez + n[2] * .1;
  shellG.box(b.x + .05, 0, b.y + .05, b.x + b.w - .05, .02, b.y + b.h - .05, C('#9ea3ab'));
  podPanels.face(px, pz, n, 1.35, 0, 2.75, [0, 0, 1, 1], WHITE, 0);
  const tl = .9;
  textG.face(px - r[0] * .14, pz - r[2] * .14, n, tl, 2.22, 2.5, plateLabel(b, boothText(b), tl, .28, '#ffffff', '#1A237E'), WHITE, .006);
  furnG.box(px - Math.abs(r[0]) * .45 + n[0] * .01 - r[0] * .14, 1.4, pz - Math.abs(r[2]) * .45 + n[2] * .01 - r[2] * .14, px + Math.abs(r[0]) * .45 + n[0] * .06 - r[0] * .14, 1.95, pz + Math.abs(r[2]) * .45 + n[2] * .06 - r[2] * .14, C('#111317'));
  artG.face(px + n[0] * .06 - r[0] * .14, pz + n[2] * .06 - r[2] * .14, n, .84, 1.43, 1.92, ART.screen, WHITE, .003);
  // desk out from the panel, a stool each side
  const dx = px + n[0] * .62 - r[0] * .14, dz = pz + n[2] * .62 - r[2] * .14;
  const hx = Math.abs(n[0]) * .48 + Math.abs(r[0]) * .24, hz = Math.abs(n[2]) * .48 + Math.abs(r[2]) * .24;
  furnG.box(dx - hx, 0, dz - hz, dx + hx, .95, dz + hz, WHITE);
  stool(dx + r[0] * .5, dz + r[2] * .5); stool(dx - r[0] * .5, dz - r[2] * .5);
  if (rnd() < .7) person(dx + r[0] * .55 + n[0] * .2, dz + r[2] * .55 + n[2] * .2, faceTo(n[0], n[2]));
}

function buildBooth(b) {
  const pk = PK[b.p], open = new Set(b.op.split('')), col = C(pk.color);
  const x0 = b.x, z0 = b.y, x1 = b.x + b.w, z1 = b.y + b.h;
  if (b.p === 'mega') return buildMega(b, ART.cells[hashOf(b.c) % 6]);
  if (b.p === 'pod') return buildPod(b);
  // shell scheme as at Mumbai 2026: white frame, printed walls, a name board, spotlights, a counter, a screen on a stand
  shellG.box(x0 + .02, 0, z0 + .02, x1 - .02, .03, z1 - .02, C('#b4b8bf'));
  const back = OPP[b.fr], booked = b.status === 'confirmed';
  const frame = C('#f4f4f4');
  ['N', 'S', 'E', 'W'].forEach(s => {
    const [cx, cz, len] = edgeOf(b, s), n = inward(s);
    if (!open.has(s)) {
      sideBox(shellG, b, s, .04, 0, 2.5, WHITE);
      const cell = b.house ? (s === back ? ART.houseFor[b.c] || ART.house : ART.house) : s === back && !booked ? ART.brand[hashOf(b.c) % 4] : ART.cells[hashOf(b.c + s) % 6];
      artG.face(cx + n[0] * .04, cz + n[2] * .04, n, len - .1, .05, 2.42, cell, WHITE, .004);
    }
    if (!open.has(s)) sideBox(shellG, b, s, .05, 2.45, 2.52, frame);
    sideBox(shellG, b, s, .05, 2.98, 3.05, frame);
  });
  [[x0, z0], [x1, z0], [x0, z1], [x1, z1]].forEach(p => shellG.box(p[0] - .03, 0, p[1] - .03, p[0] + .03, 3.05, p[1] + .03, frame));
  // the name plate hangs on wires from the front beam, as on every stand at Mumbai 2026: white, lettered in navy,
  // with a strip in the package's colour along its foot
  const [ex, ez, fl] = edgeOf(b, b.fr), fo = SIDES[b.fr], bw = Math.max(.9, Math.min(fl * .6, 2.4, fl - .3));
  const fx = ex - fo[0] * .025, fz = ez - fo[2] * .025, ax = Math.abs(fo[2]), az = Math.abs(fo[0]);
  shellG.box(fx - ax * bw / 2 - az * .02, 2.5, fz - az * bw / 2 - ax * .02, fx + ax * bw / 2 + az * .02, 2.92, fz + az * bw / 2 + ax * .02, C('#f7f7f5'));
  shellG.box(fx - ax * bw / 2 - az * .022, 2.5, fz - az * bw / 2 - ax * .022, fx + ax * bw / 2 + az * .022, 2.55, fz + az * bw / 2 + ax * .022, col);
  [-1, 1].forEach(k => { const wx = fx + ax * k * bw * .38, wz = fz + az * k * bw * .38; shellG.box(wx - .006, 2.92, wz - .006, wx + .006, 2.98, wz + .006, C('#888c94')); });
  const lab = plateLabel(b, boothText(b), bw - .08, .32, '#f7f7f5', '#1A237E');
  textG.face(fx + fo[0] * .02, fz + fo[2] * .02, fo, bw - .08, 2.57, 2.89, lab, WHITE, .004);
  textG.face(fx - fo[0] * .02, fz - fo[2] * .02, [-fo[0], 0, -fo[2]], bw - .08, 2.57, 2.89, lab, WHITE, .004);
  // spotlights on arms along the back wall
  if (!open.has(back)) {
    const [bx, bz, bl] = edgeOf(b, back), n = inward(back), r = [n[2], 0, -n[0]];
    const k = bl > 3.5 ? 3 : 2;
    for (let i = 0; i < k; i++) {
      const u = (i - (k - 1) / 2) * (bl / k), lx = bx + r[0] * u + n[0] * .35, lz = bz + r[2] * u + n[2] * .35;
      furnG.box(Math.min(bx + r[0] * u, lx) - .02, 2.5, Math.min(bz + r[2] * u, lz) - .02, Math.max(bx + r[0] * u, lx) + .02, 2.54, Math.max(bz + r[2] * u, lz) + .02, frame);
      furnG.box(lx - .07, 2.36, lz - .07, lx + .07, 2.52, lz + .07, frame);
    }
    // a screen on a stand in front of the back wall
    if (bl >= 2) {
      const sx = bx + n[0] * .55 + r[0] * bl * .22, sz = bz + n[2] * .55 + r[2] * bl * .22;
      furnG.box(sx - .025, 0, sz - .025, sx + .025, 1.3, sz + .025, C('#2b2e35'));
      furnG.box(sx - .28, 0, sz - .28, sx + .28, .03, sz + .28, C('#2b2e35'));
      const tw = Math.min(1.1, bl * .4), th = Math.abs(n[2]) * tw / 2 + Math.abs(n[0]) * .03, td = Math.abs(n[0]) * tw / 2 + Math.abs(n[2]) * .03;
      furnG.box(sx - th, 1.3, sz - td, sx + th, 1.3 + tw * .58, sz + td, C('#111317'));
      artG.face(sx - n[0] * .03, sz - n[2] * .03, [-n[0], 0, -n[2]], tw - .05, 1.32, 1.28 + tw * .58, ART.screen, WHITE, .003);
    }
  }
  const p = counterAt(b, b.fr, Math.min(1.1, fl - .5), .5, 1.0);
  const fr = [fo[2], 0, -fo[0]];
  chair(p[0] - fr[0] * .4, p[1] - fr[2] * .4, p[2] + Math.PI, 4);
  person(p[0] + fr[0] * .35, p[1] + fr[2] * .35, faceTo(fo[0], fo[2]));
  if (b.w * b.h >= 8 && rnd() < .6) person(p[0] + fr[0] * .35 - fo[0] * 1.6, p[1] + fr[2] * .35 - fo[2] * 1.6, faceTo(fo[0], fo[2]) + (rnd() - .5));
  if (rnd() < .4) person(p[0] - fr[0] * .15 + fo[0] * .95, p[1] - fr[2] * .15 + fo[2] * .95, faceTo(-fo[0], -fo[2]), false, { arms: ARMS[2 + Math.floor(rnd() * 3)] });
}

function buildMega(b, art) {
  const x0 = b.x, z0 = b.y, x1 = b.x + b.w, z1 = b.y + b.h, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  shellG.box(x0 + .05, 0, z0 + .05, x1 - .05, .16, z1 - .05, C('#d6c3a0'));
  const cy = C('#3ee7f0');
  glowG.box(x0, .02, z0, x1, .07, z0 + .05, cy); glowG.box(x0, .02, z1 - .05, x1, .07, z1, cy);
  glowG.box(x0, .02, z0, x0 + .05, .07, z1, cy); glowG.box(x1 - .05, .02, z0, x1, .07, z1, cy);
  // curved LED wall, opening towards the doors (islands) or the aisle (wall stands)
  const face = b.isl ? 'W' : 'S';
  const ang = { W: Math.PI / 2, S: Math.PI }[face];
  const geo = new THREE.CylinderGeometry(2.6, 2.6, 3.2, 28, 1, true, ang - 1.15, 2.3);
  const lt = ART.ledTex;
  const led = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: lt, side: THREE.DoubleSide, toneMapped: false }));
  const back = SIDES[face];
  const off = b.isl ? .9 : .6;
  led.position.set(cx - back[0] * off, 1.76, cz - back[2] * off);
  scene.add(led);
  if (!b.isl) {
    sideBox(shellG, b, 'N', .1, 0, 4, WHITE);
    const [ex, ez, len] = edgeOf(b, 'N');
    artG.face(ex, ez + .1, [0, 0, 1], len - .6, .4, 3.7, art, WHITE, .004);
  }
  // hanging sign with the number on four sides
  shellG.box(cx - 1.5, 4.5, cz - 1.5, cx + 1.5, 5.2, cz + 1.5, WHITE);
  const lab = plateLabel(b, PLATE_KIND ? boothText(b) : (b.status === 'confirmed' && b.company ? b.company : b.c + ' · Mega Pavilion'), 3, .62, '#ffffff', '#C84F00', 64);
  [['N', cx, cz - 1.5], ['S', cx, cz + 1.5], ['W', cx - 1.5, cz], ['E', cx + 1.5, cz]].forEach(f => textG.face(f[1], f[2], SIDES[f[0]], 2.9, 4.54, 5.16, lab, WHITE, .006));
  furnG.box(cx - .03, 5.2, cz - .03, cx + .03, HWALL - .4, cz + .03, C('#222'));
  // demo counters and kiosks
  const fr = SIDES[face];
  [[-1.8, 1], [1.8, 1]].forEach(o => {
    const px = cx + fr[0] * 2.2 + fr[2] * o[0], pz = cz + fr[2] * 2.2 + fr[0] * o[0];
    furnG.box(px - .6, 0, pz - .6, px + .6, 1.0, pz + .6, WHITE);
    person(px + fr[0] * -.9, pz + fr[2] * -.9, faceTo(fr[0], fr[2]));
    person(px + fr[0] * .9 + (rnd() - .5), pz + fr[2] * .9 + (rnd() - .5), faceTo(-fr[0], -fr[2]));
  });
  [[1, 1], [-1, -1]].forEach(s => {
    const px = cx + fr[2] * 2.8 * s[0] - fr[0] * .4, pz = cz + fr[0] * 2.8 * s[1] - fr[2] * .4;
    furnG.box(px - .3, 0, pz - .3, px + .3, .2, pz + .3, C('#222'));
    furnG.box(px - .04, .2, pz - .04, px + .04, 1.0, pz + .04, C('#222'));
    const n = [fr[0], 0, fr[2]];
    furnG.box(px - .45 * Math.abs(n[2]) - .03, 1.0, pz - .45 * Math.abs(n[0]) - .03, px + .45 * Math.abs(n[2]) + .03, 2.4, pz + .45 * Math.abs(n[0]) + .03, C('#16181d'));
    artG.face(px + n[0] * .04, pz + n[2] * .04, n, .84, 1.05, 2.35, ART.screen, WHITE, .01);
  });
}

// ------------------------------------------------------------------ rooms: halls, lounge, meeting zone and the rest
// a room's walls, side by side, with its doorways: cb(rect [x0, z0, x1, z1], isDoorway)
function wallRects(z, t, cb) {
  const x0 = z.x, z0 = z.y, x1 = z.x + z.w, z1 = z.y + z.h;
  const sides = { N: [x0, x1], S: [x0, x1], W: [z0, z1], E: [z0, z1] };
  Object.keys(sides).forEach(s => {
    const [a, b] = sides[s];
    const gaps = (z.doors || []).filter(d => d[0] === s).map(d => [d[1], d[2]]).sort((p, q) => p[0] - q[0]);
    const put = (u0, u1, door) => {
      if (u1 - u0 < .01) return;
      if (s === 'N') cb([u0, z0, u1, z0 + t], door);
      else if (s === 'S') cb([u0, z1 - t, u1, z1], door);
      else if (s === 'W') cb([x0, u0, x0 + t, u1], door);
      else cb([x1 - t, u0, x1, u1], door);
    };
    let cur = a;
    gaps.forEach(gp => { put(cur, gp[0], false); put(gp[0], gp[1], true); cur = gp[1]; });
    put(cur, b, false);
  });
}
function zoneWalls(g, z, h, t, col, lintel) {
  wallRects(z, t, (r, door) => {
    if (!door) g.box(r[0], 0, r[1], r[2], h, r[3], col);
    else if (lintel) g.box(r[0], lintel, r[1], r[2], h, r[3], col);
  });
}
function floorOf(g, z, col, hgt) { g.box(z.x + .02, 0, z.y + .02, z.x + z.w - .02, hgt || .025, z.y + z.h - .02, col); }

function chairGeo(col) {
  const g = new GB();
  g.box(-.22, .42, -.2, .22, .5, .2, col); g.box(-.22, .5, .16, .22, .98, .22, col);
  g.box(-.2, 0, -.18, -.16, .42, -.14, col); g.box(.16, 0, -.18, .2, .42, -.14, col);
  g.box(-.2, 0, .14, -.16, .42, .18, col); g.box(.16, 0, .14, .2, .42, .18, col);
  const m = g.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 }));
  return m.geometry;
}
const chairs = [];
function chair(x, z, rot, kind) { chairs.push([x, z, rot, kind || 0]); }

function hallSign(no, name, cap, w, h) {
  const [c, g] = cv(1024, Math.round(1024 * h / w));
  const H = c.height;
  g.fillStyle = '#10165a'; g.fillRect(0, 0, 1024, H);
  g.fillStyle = '#C84F00'; g.beginPath(); g.arc(H * .55, H / 2, H * .36, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `800 ${H * .5}px ${FONTB}`; g.fillText(String(no), H * .55, H / 2 + 2);
  g.textAlign = 'left'; fitText(g, name, 1024 - H * 1.2 - 20, H * .42, 700, FONTB); g.fillText(name, H * 1.05, H * .4);
  g.fillStyle = '#cfd5ff'; fitText(g, cap, 1024 - H * 1.2, H * .26, 600, FONT); g.fillText(cap, H * 1.05, H * .78);
  return tex(c);
}
function stageArt(w, h, logo) {
  const [c, g] = cv(w, h);
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#0b1240'); gr.addColorStop(.6, '#1A237E'); gr.addColorStop(1, '#4a1d7a');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  network(g, w, h, Math.round(w / 40), 'rgba(140,180,255,.25)', 'rgba(200,220,255,.7)');
  if (logo) drawLogo(g, w / 2, h * .46, h * .56);
  return tex(c);
}

function buildHalls() {
  const wallG = new GB(), inG = new GB(), signG = [];
  const indigo = C('#1A237E'), drape = C('#1b1c21');
  Object.entries(D.halls).forEach(([id, H]) => {
    const z = zById[id], big = id === 'HJB';
    if (!H.open) {   // Hall 3's Innovation Stage is open: no walls, people see it from the aisles
      zoneWalls(wallG, z, 4, .15, drape, 2.7);
      wallRects(z, .16, (r, door) => { if (!door) wallG.box(r[0], 3.84, r[1], r[2], 4, r[3], indigo); });
    }
    floorOf(inG, z, C('#1f3f9e'));
    // the hall in its own terms: u along the stage, v from the stage's back towards the seats (dir: +1 or -1 in the world)
    const zd = H.face === 'N' || H.face === 'S', dir = H.face === 'N' || H.face === 'W' ? 1 : -1;
    const [sx, sy, sw, sh] = H.stage;
    const a0 = zd ? sx : sy, a1 = zd ? sx + sw : sy + sh, b0 = zd ? sy : sx, b1 = zd ? sy + sh : sx + sw;
    const Wp = (u, v) => zd ? [u, v] : [v, u];
    const LB = (g, u0, v0, u1, v1, y0, y1, col) => { const [x0, z0] = Wp(Math.min(u0, u1), Math.min(v0, v1)), [x1, z1] = Wp(Math.max(u0, u1), Math.max(v0, v1)); g.box(x0, y0, z0, x1, y1, z1, col); };
    const rotL = (du, dv) => zd ? faceTo(du, dv) : faceTo(dv, du);
    const nD = zd ? [0, 0, dir] : [dir, 0, 0];
    const L = a1 - a0, mid = (b0 + b1) / 2, fz = dir > 0 ? b1 : b0;
    LB(inG, a0, b0, a1, b1, 0, .6, C('#2a2c33'));
    LB(inG, a0 + L * .3, fz, a0 + L * .7, fz + dir * .35, 0, .4, C('#33363e'));
    LB(inG, a0 + L * .3, fz + dir * .35, a0 + L * .7, fz + dir * .7, 0, .2, C('#3b3e47'));
    // LED wall flanked by angled wings, like the stages built in this venue
    const lw = H.lw || 4.6, lcx = H.led ? H.led[0] + H.led[1] / 2 : (a0 + a1) / 2;
    const lz = dir > 0 ? b0 + .12 : b1 - .12, [lx, lzz] = Wp(lcx, lz);
    const ledT = stageArt(1024, Math.round(1024 * 2.7 / lw), true);
    const lg = new GB(); lg.face(lx, lzz, nD, lw, .75, big ? 3.75 : 3.1, [0, 0, 1, 1], WHITE, .01);
    scene.add(lg.mesh(new THREE.MeshBasicMaterial({ map: ledT, toneMapped: false })));
    const wingT = stageArt(256, 512, false), wg = new GB(), ww = big ? 2.2 : 1.3, wh = big ? 4.0 : 3.4;
    [-1, 1].forEach(sd => {
      const au = lcx + sd * lw / 2, bu = au + sd * ww * Math.cos(.45), bv = lz + dir * ww * Math.sin(.45);
      const A = Wp(au, lz), B = Wp(bu, bv);
      wg.quad([A[0], .6, A[1]], [B[0], .6, B[1]], [B[0], wh, B[1]], [A[0], wh, A[1]], nD, WHITE);
    });
    scene.add(wg.mesh(new THREE.MeshBasicMaterial({ map: wingT, side: THREE.DoubleSide, toneMapped: false })));
    // lighting towers either side of the stage
    [a0 - .55, a1 + .2].forEach(tu => {
      const tv = dir > 0 ? b1 + .15 : b0 - .5;
      LB(inG, tu, tv, tu + .35, tv + .35, 0, 4.6, C('#202228'));
      LB(inG, tu - .15, tv - .15, tu + .5, tv + .5, 4.6, 4.75, C('#202228'));
    });
    // lectern and stage chairs
    LB(inG, a1 - 1.4, mid - .3, a1 - .8, mid + .3, .6, 1.75, WHITE);
    const nch = big ? 5 : 3;
    for (let k = 0; k < nch; k++) { const [px, pz] = Wp((a0 + a1) / 2 + (k - (nch - 1) / 2) * 1.2, mid + dir * .3); chair(px, pz, rotL(0, dir), 2); person(px, pz, rotL(0, dir), true, { y0: .6 }); }
    { const [px, pz] = Wp(a1 - 1.1, mid - dir * .62); person(px, pz, rotL(-.2, dir), false, { y0: .6, arms: ARMS[4] }); }
    // seats: white-covered chairs, most of them taken
    const back = rotL(0, -dir), off = Wp(0, -dir * .02);
    H.seats.forEach(p => { chair(p[0], p[1], back, 0); if (rnd() < .68) person(p[0] + off[0], p[1] + off[1], back, true); });
    if (H.back) inG.box(H.back[0], 0, H.back[1], H.back[0] + H.back[2], 3.9, H.back[1] + H.back[3], C('#131418'));
    if (H.desk) {
      const [dx, dz, dw, dh] = H.desk;
      inG.box(dx, 0, dz, dx + dw, 1.0, dz + dh, C('#2a2c33'));
      const du0 = zd ? dx : dz, dv0 = zd ? dz : dx, dv1 = zd ? dz + dh : dx + dw, pv = dir > 0 ? dv1 + .2 : dv0 - .2;
      [1, 3].forEach(k => { const [px, pz] = Wp(du0 + k, pv); person(px, pz, back); });
    }
    // the sign over the doors on the aisle side
    if (H.open) return;
    const sd = H.sign || 'S', along = sd === 'N' || sd === 'S', wl = along ? z.w : z.h, sw2 = Math.min(big ? 9 : 6.2, wl - .6);
    const sx2 = sd === 'W' ? z.x : sd === 'E' ? z.x + z.w : z.x + z.w / 2, sz2 = sd === 'N' ? z.y : sd === 'S' ? z.y + z.h : z.y + z.h / 2;
    const t = hallSign(z.no, z.n, big ? 'Main conference hall' : 'Conference theatre', sw2, .95);
    const sg = new GB(); sg.face(sx2, sz2, SIDES[sd], sw2, 2.95, 3.9, [0, 0, 1, 1], WHITE, .02);
    signG.push(sg.mesh(new THREE.MeshBasicMaterial({ map: t, toneMapped: false })));
  });
  scene.add(wallG.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7 }), { cast: true, recv: true }));
  scene.add(inG.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85 }), { cast: true, recv: true }));
  signG.forEach(m => scene.add(m));
}

function boardTex(text, w, h, bg, fg) {
  const [c, g] = cv(1024, Math.round(1024 * h / w));
  g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = fg; fitText(g, text, c.width * .9, c.height * .55, 700, FONTB);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, c.width / 2, c.height / 2 + 2);
  return tex(c);
}

function buildRooms() {
  const g = new GB();
  // VIP Lounge: white sofa sets on dark rugs, a tea, coffee and snacks counter with attendants, a host desk by the door
  const vip = zById.VIP, V = D.vip;
  zoneWalls(g, vip, 1.1, .12, C('#f3ede1'));   // a low wall, about 3.5 feet: the lounge is seen from the floor
  floorOf(g, vip, C('#8c7860'));
  wallRects(vip, .12, (r, door) => { if (!door) g.box(r[0] - .02, 1.1, r[1] - .02, r[2] + .02, 1.16, r[3] + .02, C('#b8902f')); });
  // the counter under a white cloth with a gold band
  const [bx, by, bw, bh] = V.bar, kx = bx + bw / 2;
  g.box(bx, 0, by, bx + bw, .9, by + bh, C('#fbfaf7'));
  g.box(bx - .012, .62, by - .012, bx + bw + .012, .68, by + bh + .012, C('#b8902f'));
  // tea and coffee urns, cups, platters of snacks and a lamp, spread along the counter's length (bh)
  const urns = bh >= 6 ? [0, .62, 1.24] : [0, .45, .9];
  urns.forEach(d => {
    prop(new THREE.CylinderGeometry(.13, .13, .42, 18), '#c9ccd1', kx + .05, 1.11, by + .4 + d);
    prop(new THREE.CylinderGeometry(.05, .13, .07, 18), '#9aa0a6', kx + .05, 1.355, by + .4 + d);
    prop(new THREE.BoxGeometry(.1, .03, .03), '#2b2e35', kx - .12, .99, by + .4 + d);
  });
  const c0 = by + .4 + urns[2] + .4, nc = bh >= 6 ? 10 : 6;
  for (let i = 0; i < nc; i++) prop(new THREE.CylinderGeometry(.04, .032, .085, 10), '#ffffff', kx - .14 + (i % 2) * .22, .943, c0 + Math.floor(i / 2) * .13);
  const p0 = c0 + Math.ceil(nc / 2) * .13 + .35, PL = [['#c98a3d'], ['#e3b96a'], ['#efe2c0'], ['#b5651d']].slice(0, Math.max(1, Math.floor((by + bh - .7 - p0) / .75) + 1));
  PL.forEach((pl, pi) => {      // platters of snacks
    const pz = p0 + pi * .75;
    prop(new THREE.CylinderGeometry(.22, .22, .02, 22), '#ffffff', kx, .91, pz);
    for (let i = 0; i < 7; i++) { const a = i * .9 + pi; prop(new THREE.SphereGeometry(.048, 8, 6).scale(1, .62, 1), pl[0], kx + Math.cos(a) * (i ? .12 : 0), .95, pz + Math.sin(a) * (i ? .12 : 0)); }
  });
  if (bh >= 6) {
    prop(new THREE.CylinderGeometry(.17, .17, .015, 20), '#ffffff', kx, .93, by + 6.2); prop(new THREE.CylinderGeometry(.12, .12, .015, 20), '#ffffff', kx, 1.12, by + 6.2);
    prop(new THREE.CylinderGeometry(.012, .012, .34, 8), '#b8902f', kx, 1.07, by + 6.2);
    for (let i = 0; i < 6; i++) prop(new THREE.SphereGeometry(.035, 8, 6), i % 2 ? '#e8a0a8' : '#f2c14e', kx + Math.cos(i) * .11, .97, by + 6.2 + Math.sin(i) * .11);
    for (let i = 0; i < 4; i++) prop(new THREE.SphereGeometry(.03, 8, 6), '#7b3f1d', kx + Math.cos(i * 1.6) * .07, 1.155, by + 6.2 + Math.sin(i * 1.6) * .07);
  }
  prop(new THREE.CylinderGeometry(.06, .045, .24, 12), '#efebe4', kx, 1.02, by + bh - .3); prop(new THREE.IcosahedronGeometry(.15, 1), '#e8891c', kx, 1.24, by + bh - .3);
  person(bx + bw + .36, by + bh * .2, faceTo(-1, 0), false, { o: staffOutfit(), arms: [.28, 1.15, .28, 1.15], yaw: 0 });
  person(bx + bw + .36, by + bh * .72, faceTo(-1, 0), false, { o: staffOutfit(true), arms: [.06, .2, .3, 1.3], yaw: .2 });
  person(bx - .75, by + bh * .18, faceTo(1, .1), false, { arms: [.06, .2, .32, 1.45] }); person(bx - .8, by + bh * .6, faceTo(1, -.2), false, { arms: [.3, 1.3, .06, .2] });
  const bwl = Math.min(4.2, bh + .4);
  g.box(vip.x + vip.w - .2, 0, by - .3, vip.x + vip.w, 2.75, by + bh + .3, C('#f3ede1')); g.box(vip.x + vip.w - .22, 2.75, by - .32, vip.x + vip.w + .02, 2.81, by + bh + .32, C('#b8902f'));
  const tb = new GB(); tb.face(vip.x + vip.w - .2, by + bh / 2, [-1, 0, 0], bwl, 1.8, 2.42, [0, 0, 1, 1], WHITE, .012);
  scene.add(tb.mesh(new THREE.MeshBasicMaterial({ map: boardTex('Tea · Coffee · Snacks', bwl, .62, '#2b2416', '#e5c46a'), toneMapped: false })));
  // host desk beside the door, a host in uniform facing the door
  const [hx, hy, hw, hh] = V.host; g.box(hx, 0, hy, hx + hw, 1.05, hy + hh, C('#b8902f')); g.box(hx - .03, 1.05, hy - .03, hx + hw + .03, 1.09, hy + hh + .03, C('#fbfaf7'));
  if (V.hostAt) { const f = SIDES[V.hostAt[2]]; person(V.hostAt[0], V.hostAt[1], faceTo(f[0] + .3 * f[2], f[2] + .3 * f[0]), false, { o: staffOutfit(true), arms: [.28, 1.15, .28, 1.15], yaw: 0 }); }
  else person(hx + hw / 2, hy - .42, faceTo(-.3, 1), false, { o: staffOutfit(true), arms: [.28, 1.15, .28, 1.15], yaw: 0 });
  if (V.room) {   // a quiet room inside the lounge, where the plan has one
    const R = { x: V.room[0], y: V.room[1], w: V.room[2], h: V.room[3], doors: [['S', V.room[0] + 1.4, V.room[0] + 2.4]] };
    zoneWalls(g, R, 3, .1, C('#f6f0e2'), 2.5);
  }
  // sofa sets: a three-seat sofa, a low table and two armchairs on a rug
  const SOFA = C('#f8f7f3'), SEAM = C('#dedbd2'), RUG = C('#333a5c'), PLINTH = C('#2b2e35'), ACC = [C('#C84F00'), C('#1A237E'), C('#b8902f')];
  const sofa = (cx, cz, w, dir, acc) => {
    const z0 = cz - .425, z1 = cz + .425, bk = dir > 0 ? z0 : z1;
    furnG.box(cx - w / 2 + .04, 0, z0 + .04, cx + w / 2 - .04, .07, z1 - .04, PLINTH);
    furnG.box(cx - w / 2, .07, z0, cx + w / 2, .42, z1, SOFA);
    furnG.box(cx - w / 2, .42, bk, cx + w / 2, .84, bk + dir * .2, SOFA);
    furnG.box(cx - w / 2, .42, z0, cx - w / 2 + .16, .62, z1, SOFA); furnG.box(cx + w / 2 - .16, .42, z0, cx + w / 2, .62, z1, SOFA);
    const n = Math.round((w - .32) / .58);
    for (let i = 1; i < n; i++) { const x = cx - w / 2 + .16 + i * (w - .32) / n; furnG.box(x - .006, .42, bk + dir * .2, x + .006, .424, bk + dir * .85, SEAM); }
    if (acc) furnG.box(cx - w / 2 + .18, .44, bk + dir * .2, cx - w / 2 + .5, .74, bk + dir * .3, acc);
  };
  V.lounge.forEach((p, si) => {
    const [cx, cz] = p;
    furnG.box(cx - 1.25, 0, cz - 1.6, cx + 1.25, .04, cz + 1.6, RUG);
    sofa(cx, cz - 1.025, 2.0, 1, ACC[si % 3]); sofa(cx - .55, cz + 1.025, .84, -1); sofa(cx + .55, cz + 1.025, .84, -1);
    furnG.box(cx - .42, 0, cz - .2, cx + .42, .37, cz + .2, C('#5b3d27')); furnG.box(cx - .5, .37, cz - .28, cx + .5, .41, cz + .28, C('#f1ede6'));
    [[-.25, .08], [.2, -.1], [.32, .12]].forEach(o => { if (rnd() < .75) { prop(new THREE.CylinderGeometry(.06, .06, .008, 12), '#ffffff', cx + o[0], .414, cz + o[1]); prop(new THREE.CylinderGeometry(.034, .028, .06, 10), '#ffffff', cx + o[0], .448, cz + o[1]); } });
    prop(new THREE.CylinderGeometry(.1, .1, .012, 14), '#ffffff', cx - .02, .416, cz - .02); for (let i = 0; i < 4; i++) prop(new THREE.SphereGeometry(.03, 8, 6).scale(1, .6, 1), '#c98a3d', cx - .02 + Math.cos(i * 1.6) * .045, .44, cz - .02 + Math.sin(i * 1.6) * .045);
    [-.62, 0, .62].forEach(dx => { if (rnd() < .62) person(cx + dx, cz - .98, Math.PI, true, { y0: -.08 }); });
    [-.55, .55].forEach(dx => { if (rnd() < .62) person(cx + dx, cz + .98, 0, true, { y0: -.08 }); });
    // a pendant lamp over each table
    prop(new THREE.CylinderGeometry(.006, .006, 1.1, 6), '#3a3c40', cx, 2.75, cz); prop(new THREE.CylinderGeometry(.12, .24, .2, 20, 1, true), '#d9b65a', cx, 2.1, cz);
    glowG.box(cx - .09, 2.0, cz - .09, cx + .09, 2.02, cz + .09, C('#fff1c9'));
    VIPSETS.push([cx - 1.05, cz - 1.5, cx + 1.05, cz + 1.5]);
  });
  // one attendant serves the sofas, another walks the aisle with a tray
  { const s = V.lounge[2] || V.lounge[0]; person(s[0] + 1.2, s[1] - .1, faceTo(-1, .1), false, { o: staffOutfit(), arms: [.1, .5, .3, 1.3], yaw: .1 }); }
  if (V.lounge.length > 1) addWalker(1, (V.lounge[0][0] + V.lounge[1][0]) / 2, V.lounge[0][1] - 1.2, V.lounge[V.lounge.length - 1][1] + 1.3, .5, { o: staffOutfit(), tray: true });
  // the lounge's name on the long wall, and over the door
  const [wc, wg] = cv(2048, 540);
  const wgr = wg.createLinearGradient(0, 0, 2048, 0); wgr.addColorStop(0, '#fbf6ea'); wgr.addColorStop(1, '#f1e6cf');
  wg.fillStyle = wgr; wg.fillRect(0, 0, 2048, 540); wg.fillStyle = '#b8902f'; wg.fillRect(0, 0, 2048, 10); wg.fillRect(0, 530, 2048, 10);
  drawLogo(wg, 520, 270, 250, true);
  wg.fillStyle = '#b8902f'; wg.fillRect(1010, 150, 4, 240);
  wg.fillStyle = '#1A237E'; wg.textAlign = 'left'; wg.textBaseline = 'middle'; wg.font = `700 132px ${FONTB}`; wg.fillText('VIP Lounge', 1080, 232);
  wg.fillStyle = '#8a6a1c'; wg.font = `600 60px ${FONT}`; wg.fillText('Delhi 2027', 1084, 352);
  // the name wall, tall, on the side the long aisle passes (V.name), lettered on both faces
  {
    const sd = V.name || 'W', n = SIDES[sd], along = sd === 'N' || sd === 'S', len = Math.min(8.4, (along ? vip.w : vip.h) - 2.4);
    const cx = sd === 'W' ? vip.x + .08 : sd === 'E' ? vip.x + vip.w - .08 : vip.x + vip.w / 2, cz = sd === 'N' ? vip.y + .08 : sd === 'S' ? vip.y + vip.h - .08 : vip.y + vip.h / 2;
    const hx = along ? len / 2 : .08, hz = along ? .08 : len / 2;
    g.box(cx - hx, 0, cz - hz, cx + hx, 2.9, cz + hz, C('#f3ede1')); g.box(cx - hx - .02, 2.9, cz - hz - .02, cx + hx + .02, 2.96, cz + hz + .02, C('#b8902f'));
    const wl = new GB(); wl.face(cx + n[0] * .08, cz + n[2] * .08, n, len, .45, 2.75, [0, 0, 1, 1], WHITE, .012); wl.face(cx - n[0] * .08, cz - n[2] * .08, [-n[0], 0, -n[2]], len, .45, 2.75, [0, 0, 1, 1], WHITE, .012);
    scene.add(wl.mesh(new THREE.MeshStandardMaterial({ map: tex(wc), roughness: .7 })));
  }
  // a gate at the main door (V.gate), with the lounge's name on both sides
  {
    const sd = V.gate || 'S', gd = (vip.doors || []).find(d => d[0] === sd) || [sd, vip.x + 4, vip.x + 6], along = sd === 'N' || sd === 'S';
    const at = sd === 'S' ? vip.y + vip.h - .06 : sd === 'N' ? vip.y + .06 : sd === 'E' ? vip.x + vip.w - .06 : vip.x + .06, gc = (gd[1] + gd[2]) / 2, gw = gd[2] - gd[1];
    const BX = (u0, u1, y0, y1, t, col) => along ? g.box(u0, y0, at - t, u1, y1, at + t, col) : g.box(at - t, y0, u0, at + t, y1, u1, col);
    BX(gd[1] - .14, gd[1], 0, 2.95, .08, C('#b8902f')); BX(gd[2], gd[2] + .14, 0, 2.95, .08, C('#b8902f'));
    BX(gd[1] - .14, gd[2] + .14, 2.3, 2.95, .09, C('#2b2416'));
    const vs = new GB(), n = along ? [0, 0, 1] : [1, 0, 0], [fx, fz] = along ? [gc, at] : [at, gc];
    vs.face(fx + n[0] * .09, fz + n[2] * .09, n, gw, 2.34, 2.91, [0, 0, 1, 1], WHITE, .006); vs.face(fx - n[0] * .09, fz - n[2] * .09, [-n[0], 0, -n[2]], gw, 2.34, 2.91, [0, 0, 1, 1], WHITE, .006);
    scene.add(vs.mesh(new THREE.MeshBasicMaterial({ map: boardTex('VIP Lounge', gw, .57, '#2b2416', '#e5c46a'), toneMapped: false })));
  }

  // the meeting room: numbered tables of four, opening off the VIP Lounge
  const mz = zById.MZ, MZ = D.mz;
  zoneWalls(g, mz, 1.1, .08, C('#0E6F68'));
  floorOf(g, mz, C('#c9d6d3'));
  MZ.tables.forEach(t => {
    const [, x, z] = t, az = !!MZ.alongZ, tx = az ? .4 : .6, tz = az ? .6 : .4;
    furnG.box(x - tx, .72, z - tz, x + tx, .76, z + tz, WHITE); furnG.box(x - .05, 0, z - .05, x + .05, .72, z + .05, C('#888'));
    [-.3, .3].forEach(d => [-1, 1].forEach(sd => {
      const cx = az ? x + sd * .84 : x + d, cz = az ? z + d : z + sd * .84, rot = az ? faceTo(-sd, 0) : faceTo(0, -sd);
      chair(cx, cz, rot, 3); if (rnd() < .6) person(cx, cz, rot, true);
    }));
  });
  if (MZ.desk) { const [dx, dy, dw, dh] = MZ.desk; g.box(dx, 0, dy, dx + dw, 1.0, dy + dh, WHITE); person(dx - .45, dy + 1.5, faceTo(-1, 0)); }

  // service rooms along the top wall
  zones.filter(z => z.k === 'service').forEach(z => { zoneWalls(g, z, 3, .1, C('#d6d8dc'), 2.5); floorOf(g, z, C('#b9bcc2')); });
  const md = zById.MEDIA; if (md) for (let k = 0; k < Math.floor((md.w - .6) / 1.3); k++) { furnG.box(md.x + .6 + k * 1.3, 0, md.y + 1, md.x + 1.6 + k * 1.3, .76, md.y + 1.7, WHITE); person(md.x + 1.1 + k * 1.3, md.y + 2.15, 0, true); }
  ['SPK', 'DIG', 'GRN'].forEach(id => { const sp = zById[id]; if (!sp) return; const w = Math.min(2.8, sp.w - 1.2); furnG.box(sp.x + .6, 0, sp.y + .6, sp.x + .6 + w, .45, sp.y + 1.4, C('#2b2e35')); furnG.box(sp.x + .6, 0, sp.y + sp.h - 1.4, sp.x + .6 + w, .45, sp.y + sp.h - .6, C('#2b2e35')); });
  ['BOH', 'STORE', 'KST1', 'KST3'].forEach(id => { const bo = zById[id]; if (!bo) return; for (let k = 0; k < Math.floor((bo.w - .5) / 1.4); k++) furnG.box(bo.x + .5 + k * 1.4, 0, bo.y + .5, bo.x + 1.5 + k * 1.4, .9 + (k % 3) * .4, bo.y + 1.5, C('#b08a5a')); });
  { const of = zById.OFF; if (of) { furnG.box(of.x + 1, 0, of.y + 1, of.x + 2.6, .76, of.y + of.h - 1, WHITE); person(of.x + 3.1, of.y + of.h / 2, faceTo(-1, 0), true); } }
  ['AID', 'AID3'].forEach(id => { const ai = zById[id]; if (ai) furnG.box(ai.x + .8, 0, ai.y + .5, ai.x + 2.7, .6, ai.y + 1.3, C('#e9eef2')); });

  // Café round the column; in the evening, the bar, the DJ and the dance floor (buildEvening)
  if (EVE) buildEvening(g); else {
  const cf = zById.CAFE, CF = D.cafe;
  zones.filter(z => z.k === 'cafe').forEach(z => g.box(z.x + .02, 0, z.y + .02, z.x + z.w - .02, .03, z.y + z.h - .02, C('#b48a5f')));
  CF.counters.forEach(([qx, qy, qw, qh, side]) => {
    // a buffet counter under a white cloth; the staff stand behind it (side), guests come to its other face
    g.box(qx, 0, qy, qx + qw, 1.0, qy + qh, C('#6b4423')); g.box(qx - .06, 1.0, qy - .06, qx + qw + .06, 1.06, qy + qh + .06, WHITE);
    const n = SIDES[side], along = n[0] !== 0 ? qh : qw, k = Math.max(2, Math.floor(along / 2.2));
    for (let i = 0; i < k; i++) {
      const u = (i + .5) / k, x = n[0] ? qx + qw / 2 : qx + u * qw, z = n[0] ? qy + u * qh : qy + qh / 2, hw = n[0] ? qw / 2 : qh / 2;
      person(x + n[0] * (hw + .45), z + n[2] * (hw + .45), faceTo(-n[0], -n[2]), false, { o: staffOutfit(i % 2 === 1), arms: [.28, 1.15, .28, 1.15] });
      if (rnd() < .7) person(x - n[0] * (hw + .55) + (rnd() - .5) * .4 * n[2], z - n[2] * (hw + .55) + (rnd() - .5) * .4 * n[0], faceTo(n[0], n[2]), false, { arms: ARMS[2 + Math.floor(rnd() * 3)] });
    }
  });
  CF.tables.forEach(t => {
    furnG.box(t[0] - .36, 1.02, t[1] - .36, t[0] + .36, 1.06, t[1] + .36, WHITE); furnG.box(t[0] - .04, 0, t[1] - .04, t[0] + .04, 1.02, t[1] + .04, C('#9aa0a6'));
    const k = rnd(); if (k < .7) { person(t[0] - .65, t[1] + (rnd() - .5) * .3, faceTo(1, 0), false, { arms: ARMS[2] }); if (k < .45) person(t[0] + .65, t[1], faceTo(-1, 0), false, { arms: ARMS[3] }); }
  });
  }

  // Government AI Showcase: a printed spine wall between the plots (D.gov), a desk and a screen on each plot
  const gv = zById.GOV, GV = D.gov, zs = GV.axis === 'z';
  g.box(gv.x + .02, 0, gv.y + .02, gv.x + gv.w - .02, .06, gv.y + gv.h - .02, C('#efe9e1'));
  const s0 = zs ? gv.y + .3 : gv.x + .3, s1 = zs ? gv.y + gv.h - .3 : gv.x + gv.w - .3, sl = s1 - s0;
  if (zs) g.box(GV.at - .12, 0, s0, GV.at + .12, 3.4, s1, WHITE); else g.box(s0, 0, GV.at - .12, s1, 3.4, GV.at + .12, WHITE);
  const spine = (plots, n) => {
    const [c, gx] = cv(2048, Math.round(2048 * 3.4 / sl));
    const H2 = c.height, gr = gx.createLinearGradient(0, 0, 2048, 0); gr.addColorStop(0, '#fff4e8'); gr.addColorStop(1, '#ffffff');
    gx.fillStyle = gr; gx.fillRect(0, 0, 2048, H2);
    gx.fillStyle = '#C84F00'; gx.fillRect(0, 0, 2048, 16);
    gx.fillStyle = '#1A237E'; gx.textAlign = 'center'; gx.textBaseline = 'middle';
    fitText(gx, 'Government AI Showcase', 1600, 110, 700, FONTB); gx.fillText('Government AI Showcase', 1024, H2 * .3);
    // the face's left-to-right runs along r = [n.z, 0, -n.x]
    const r = [n[2], 0, -n[0]], left = zs ? [GV.at, (s0 + s1) / 2] : [(s0 + s1) / 2, GV.at];
    plots.forEach(p => { const z = zById[p], px = z.x + z.w / 2, pz = z.y + z.h / 2, u = .5 + ((px - left[0]) * r[0] + (pz - left[1]) * r[2]) / sl; gx.font = `800 84px ${FONT}`; gx.fillStyle = '#C84F00'; gx.fillText(z.n, u * 2048, H2 * .72); });
    return tex(c);
  };
  [[GV.neg, -1], [GV.pos, 1]].forEach(([plots, sg]) => {
    const n = zs ? [sg, 0, 0] : [0, 0, sg], f = new GB();
    f.face(zs ? GV.at + sg * .12 : (s0 + s1) / 2, zs ? (s0 + s1) / 2 : GV.at + sg * .12, n, sl, 0, 3.4, [0, 0, 1, 1], WHITE, .004);
    scene.add(f.mesh(new THREE.MeshStandardMaterial({ map: spine(plots, n), roughness: .7 })));
    plots.forEach(id => {
      // a desk near the plot's open edge, the screen beside it, the host behind it, a visitor in front
      const z = zById[id], o = n, t = [o[2], 0, o[0]], ext = zs ? z.w / 2 : z.h / 2;
      const cx = z.x + z.w / 2 + o[0] * (ext - 1.6), cz = z.y + z.h / 2 + o[2] * (ext - 1.6);
      const hx = Math.abs(o[0]) * .3 + Math.abs(o[2]) * .9, hz = Math.abs(o[2]) * .3 + Math.abs(o[0]) * .9;
      furnG.box(cx - hx, 0, cz - hz, cx + hx, 1.0, cz + hz, WHITE);
      const sx = cx + t[0] * 1.65, sz = cz + t[2] * 1.65;
      furnG.box(sx - .25, 0, sz - .25, sx + .25, 2.2, sz + .25, C('#16181d'));
      artG.face(sx + o[0] * .25, sz + o[2] * .25, o, .44, 1.0, 2.15, ART.screen, WHITE, .006);
      person(cx - o[0] * .6, cz - o[2] * .6, faceTo(o[0], o[2])); person(cx + o[0] * .8 - t[0] * .5, cz + o[2] * .8 - t[2] * .5, faceTo(-o[0], -o[2]));
    });
  });

  // Registration in the foyer: counters under labelled hoods, queue rails, a backdrop
  const RG = D.reg, step = RG.h / RG.n;
  for (let i = 0; i < RG.n; i++) {
    const z0 = RG.y + i * step + .08, z1 = RG.y + (i + 1) * step - .08;
    g.box(RG.x, 0, z0, RG.x + RG.w, 1.05, z1, C('#1A237E')); g.box(RG.x - .04, 1.05, z0 - .04, RG.x + RG.w + .04, 1.1, z1 + .04, WHITE);
    person(RG.x - .5, (z0 + z1) / 2, faceTo(1, 0));
    const q = 1 + Math.floor(rnd() * 4); for (let k = 0; k < q; k++) person(RG.x + RG.w + .8 + k * .9, (z0 + z1) / 2 + (rnd() - .5) * .3, faceTo(-1, 0));
  }
  const p0x = RG.x - .25, p1x = RG.x + RG.w + .15;
  g.box(p0x, 2.95, RG.y - .3, p0x + .1, 3.05, RG.y + RG.h + .3, C('#3a3c40')); g.box(p1x - .1, 2.95, RG.y - .3, p1x, 3.05, RG.y + RG.h + .3, C('#3a3c40'));
  for (let z = RG.y - .3; z <= RG.y + RG.h + .31; z += step * 2) { g.box(p0x, 0, z - .05, p0x + .1, 3.05, z + .05, C('#3a3c40')); g.box(p1x - .1, 0, z - .05, p1x, 3.05, z + .05, C('#3a3c40')); }
  RG.hoods.forEach(h => {
    const z0 = RG.y + (h[0] - 1) * step + .05, z1 = RG.y + h[1] * step - .05;
    g.box(RG.x - .2, 2.45, z0, RG.x + RG.w + .2, 2.95, z1, C('#10165a'));
    const t = boardTex(h[2], z1 - z0, .5, '#10165a', '#ffffff'), sg = new GB();
    sg.face(RG.x + RG.w + .2, (z0 + z1) / 2, [1, 0, 0], z1 - z0 - .1, 2.47, 2.93, [0, 0, 1, 1], WHITE, .01);
    scene.add(sg.mesh(new THREE.MeshBasicMaterial({ map: t, toneMapped: false })));
  });
  for (let i = 0; i <= RG.n; i += 2) g.box(RG.x + RG.w + 1.2, .9, RG.y + i * step - .03, RG.x + RG.w + 4.4, .96, RG.y + i * step + .03, C('#c9ccd1'));
  const bdx = RG.x - 3.25, bl = RG.h + 4;
  g.box(bdx, 0, RG.y + RG.h / 2 - bl / 2, bdx + .2, 3.6, RG.y + RG.h / 2 + bl / 2, C('#10165a'));
  const bd = ledBand(2048, Math.round(2048 * 3.6 / bl), ['#logo', 'Registration & badges', 'Delhi 2027']);
  const bg = new GB(); bg.face(bdx + .2, RG.y + RG.h / 2, [1, 0, 0], bl, 0, 3.6, [0, 0, 1, 1], WHITE, .01);
  scene.add(bg.mesh(new THREE.MeshBasicMaterial({ map: bd, toneMapped: false })));
  // volunteers at the hall doors scan each pass with a phone
  D.foyerDoors.forEach((d, i) => {
    const m = (d[0] + d[1]) / 2;
    person(FW - 1.25, m + .78, faceTo(-.7, -.9), false, { o: volunteerOutfit(i % 2 === 1), arms: [.06, .2, .3, 1.3], phone: true, yaw: 0 });
    if (i % 3 !== 2) person(FW - 1.95, m - .12, faceTo(.7, .9), false, { arms: ARMS[2], yaw: 0 });
  });
  if (PROPS.length) { const pm = new THREE.Mesh(mergeProps(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .4, metalness: .15 })); pm.castShadow = !SMALL; scene.add(pm); }

  scene.add(g.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 }), { cast: true, recv: true }));
}

const PLANTS = [];
function buildDecor() {
  booths.filter(b => b.p === 'mega').forEach(b => [[.5, .5], [b.w - .5, .5], [.5, b.h - .5], [b.w - .5, b.h - .5]].forEach(o => PLANTS.push([b.x + o[0], b.y + o[1], 1])));
  D.plants.forEach(p => PLANTS.push(p));
  (D.vip.plants || []).forEach(p => PLANTS.push([p[0], p[1], 1.1]));
  FOY.plants.forEach(p => PLANTS.push([p[0], p[1], 1.2]));
  const pot = new THREE.CylinderGeometry(.26, .2, .5, 14); pot.translate(0, .25, 0);
  const leaf = new THREE.IcosahedronGeometry(.48, 1); leaf.translate(0, 1.0, 0);
  const pm = new THREE.InstancedMesh(pot, new THREE.MeshStandardMaterial({ color: '#f2f2f2', roughness: .5 }), PLANTS.length);
  const lm = new THREE.InstancedMesh(leaf, new THREE.MeshStandardMaterial({ color: '#2f7d3a', roughness: .9, flatShading: true }), PLANTS.length);
  const M = new THREE.Matrix4();
  PLANTS.forEach((p, i) => { M.makeTranslation(p[0], 0, p[1]); pm.setMatrixAt(i, M); M.makeScale(p[2], p[2] * (1 + (i % 3) * .12), p[2]); M.setPosition(p[0], 0, p[1]); lm.setMatrixAt(i, M); });
  pm.castShadow = lm.castShadow = !SMALL; scene.add(pm, lm);
  // standees in the foyer, in the event's colours
  const st = new GB(), base = new GB();
  FOY.stand.forEach(p => {
    base.box(p[0] - .25, 0, p[1] - .55, p[0] + .25, .06, p[1] + .55, C('#2b2e35'));
    st.face(p[0], p[1], [1, 0, 0], 1.0, .06, 2.56, [0, 0, 1, 1], WHITE, .02);
    st.face(p[0], p[1], [-1, 0, 0], 1.0, .06, 2.56, [0, 0, 1, 1], WHITE, .02);
    OB.push([p[0] - .3, p[1] - .6, p[0] + .3, p[1] + .6]);
  });
  scene.add(st.mesh(new THREE.MeshBasicMaterial({ map: signTex(), toneMapped: false })));
  scene.add(base.mesh(new THREE.MeshStandardMaterial({ vertexColors: true })));
  PLANTS.forEach(p => OB.push([p[0] - .3, p[1] - .3, p[0] + .3, p[1] + .3]));
}

function buildChairs() {
  const kinds = [C('#f1f1f4'), C('#e9dcc0'), C('#2b2e35'), C('#0E6F68'), C('#1c1d22')];
  const geo = chairGeo(WHITE);
  const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: .8 }), chairs.length);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), S = new THREE.Vector3(1, 1, 1), P = new THREE.Vector3();
  chairs.forEach((c, i) => { e.set(0, c[2], 0); q.setFromEuler(e); M.compose(P.set(c[0], c[3] === 2 ? .6 : 0, c[1]), q, S); m.setMatrixAt(i, M); m.setColorAt(i, kinds[c[3]]); });
  m.castShadow = !SMALL; m.receiveShadow = true; scene.add(m);
}

// ------------------------------------------------------------------ people
const RIG = { hip: .92, sh: 1.39, th: .44, sn: .41, ua: .29, fa: .25 };
const PARTS = ['pelvis', 'torso', 'neck', 'head', 'hair', 'long', 'skirt', 'kurta', 'front', 'tie', 'badge', 'lan', 'drape', 'thigh', 'shin', 'shoe', 'uarm', 'farm', 'hand', 'tray', 'phone', 'glass'];
const BM = {}, WEND = {};
// facets of a figure: about 690 triangles on a laptop, 530 on a phone or a slow laptop (900 before 9 Dec 2026)
const SEG_HI = { lathe: 8, hw: 10, hh: 7, hairH: 4, leg: 6, arm: 5, neck: 6, hand: [5, 3] };
const SEG_LO = { lathe: 7, hw: 8, hh: 5, hairH: 3, leg: 5, arm: 4, neck: 5, hand: [4, 3] };
function lathe(pts, sz, seg) { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg); g.scale(1, 1, sz); return g; }
function bodyGeos(lite) {
  const S = lite ? SEG_LO : SEG_HI;
  const G = {}, cyl = (r0, r1, h, s) => new THREE.CylinderGeometry(r0, r1, h, s || 7);
  G.pelvis = lathe([[0, .83], [.14, .83], [.158, .9], [.16, 1.0], [0, 1.0]], .68, S.lathe);
  G.torso = lathe([[0, .97], [.158, .97], [.163, 1.07], [.176, 1.2], [.196, 1.33], [.19, 1.41], [.15, 1.455], [.07, 1.48], [0, 1.48]], .62, S.lathe);
  G.neck = cyl(.045, .05, .1, S.neck).translate(0, 1.5, 0);
  G.head = new THREE.SphereGeometry(.1, S.hw, S.hh).scale(.9, 1.13, 1).translate(0, 1.615, -.005);
  G.hair = new THREE.SphereGeometry(.108, S.hw, S.hairH, 0, Math.PI * 2, 0, Math.PI * .5).scale(.95, 1.12, 1.1).rotateX(.5).translate(0, 1.622, .012);
  G.long = new THREE.BoxGeometry(.18, .25, .06).translate(0, 1.535, .088);
  G.skirt = lathe([[0, .05], [.25, .05], [.235, .3], [.2, .62], [.165, .96], [0, .96]], .82, S.lathe);
  G.kurta = lathe([[0, .5], [.2, .5], [.182, .7], [.166, .9], [.162, 1.02], [0, 1.02]], .72, S.lathe);
  G.front = new THREE.BoxGeometry(.07, .15, .01).translate(0, 1.325, -.121);
  G.tie = new THREE.BoxGeometry(.034, .24, .012).translate(0, 1.27, -.127);
  G.badge = new THREE.BoxGeometry(.075, .1, .008).translate(0, 1.17, -.137);
  const ly = new GB();
  ly.quad([-.07, 1.45, -.095], [-.05, 1.45, -.095], [-.008, 1.22, -.134], [-.028, 1.22, -.134], [0, 0, -1], WHITE);
  ly.quad([.05, 1.45, -.095], [.07, 1.45, -.095], [.028, 1.22, -.134], [.008, 1.22, -.134], [0, 0, -1], WHITE);
  G.lan = ly.mesh(new THREE.MeshBasicMaterial()).geometry;
  G.drape = new THREE.BoxGeometry(.11, .64, .014).rotateZ(-.62).translate(.02, 1.17, -.119);
  G.thigh = cyl(.074, .056, RIG.th, S.leg).translate(0, -RIG.th / 2, 0);
  G.shin = cyl(.054, .04, RIG.sn, S.leg).translate(0, -RIG.sn / 2, 0);
  G.shoe = new THREE.BoxGeometry(.09, .06, .23).translate(0, -RIG.sn - .04, -.055);
  G.uarm = cyl(.052, .044, RIG.ua, S.arm).translate(0, -RIG.ua / 2, 0);
  G.farm = cyl(.043, .034, RIG.fa, S.arm).translate(0, -RIG.fa / 2, 0);
  G.hand = new THREE.SphereGeometry(.043, S.hand[0], S.hand[1]).scale(.75, 1.2, .55).translate(0, -RIG.fa - .045, 0);
  G.tray = cyl(.17, .17, .015, 18).translate(.21, 1.15, -.36);
  G.phone = new THREE.BoxGeometry(.075, .15, .012).rotateX(-.35).translate(.225, 1.2, -.4);
  G.glass = glassGeo();
  return G;
}
function partsOf(p) {
  const o = p.o, L = ['pelvis', 'torso', 'neck', 'head', 'hair', 'shoe', 'shoe', 'uarm', 'uarm', 'farm', 'farm', 'hand', 'hand'];
  if (!(o.skirt && !p.seat)) L.push('thigh', 'thigh', 'shin', 'shin');
  if (o.long) L.push('long');
  if (o.skirt && !p.seat) L.push('skirt');
  if (o.kurta && !p.seat) L.push('kurta');
  if (o.front) L.push('front');
  if (o.tie) L.push('tie');
  if (o.drape) L.push('drape');
  if (!o.staff) L.push('badge', 'lan');
  if (p.tray) L.push('tray');
  if (p.phone) L.push('phone');
  if (p.glass) L.push('glass');
  return L;
}
function partColor(p, k) {
  const o = p.o;
  switch (k) {
    case 'pelvis': return o.skirt || (o.kurta && !p.seat ? o.kurta : o.legs);
    case 'torso': return o.top;
    case 'neck': case 'head': case 'hand': return o.skin;
    case 'hair': case 'long': return o.hair;
    case 'thigh': return p.seat && (o.skirt || o.kurta) ? (o.skirt || o.kurta) : o.legs;
    case 'shin': return p.seat && o.skirt ? o.skirt : o.legs;
    case 'uarm': return o.arm;
    case 'farm': return o.fore;
    case 'badge': return '#ffffff';
    case 'tray': return '#c9ccd1';
    case 'phone': return '#111317';
    case 'glass': return p.drink || '#f0a030';
    default: return o[k === 'lan' ? 'lan' : k];
  }
}
const _G = new THREE.Matrix4(), _B = new THREE.Matrix4(), _U = new THREE.Matrix4(), _A = new THREE.Matrix4(), _T = new THREE.Matrix4(), _R = new THREE.Matrix4();
const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
const BODYK = ['pelvis', 'torso', 'neck', 'skirt', 'kurta', 'front', 'tie', 'badge', 'lan', 'drape', 'tray', 'phone'];
function put(p, k, i, M) { const s = p.slots[k]; if (s && s[i] !== undefined) BM[k].setMatrixAt(s[i], M); }
// pose: bob, thighs [left, right], knees, upper arms, forearms (angles about the body's side-to-side axis; forward is positive)
function rig(p, bob, th, kn, ua, fa) {
  const sc = p.o.s;
  _e.set(0, p.rot, 0); _q.setFromEuler(_e);
  _B.compose(_v.set(p.x, p.y0 + bob, p.z), _q, _s.set(sc, sc, sc));
  _U.copy(_B); if (p.seat) _U.multiply(_T.makeTranslation(0, -.34, .03));
  for (const k of BODYK) put(p, k, 0, _U);
  _A.copy(_U).multiply(_T.makeTranslation(0, 1.5, 0)).multiply(_R.makeRotationY(p.yaw)).multiply(_T.makeTranslation(0, -1.5, 0));
  put(p, 'head', 0, _A); put(p, 'hair', 0, _A); put(p, 'long', 0, _A);
  for (let i = 0; i < 2; i++) {
    const sd = i ? 1 : -1;
    _A.copy(_U).multiply(_T.makeTranslation(sd * .09, RIG.hip, 0)).multiply(_R.makeRotationX(th[i]));
    put(p, 'thigh', i, _A);
    _A.multiply(_T.makeTranslation(0, -RIG.th, 0)).multiply(_R.makeRotationX(kn[i]));
    put(p, 'shin', i, _A); put(p, 'shoe', i, _A);
    _A.copy(_U).multiply(_T.makeTranslation(sd * .2, RIG.sh, 0)).multiply(_R.makeRotationZ(sd * .07)).multiply(_R.makeRotationX(ua[i]));
    put(p, 'uarm', i, _A);
    _A.multiply(_T.makeTranslation(0, -RIG.ua, 0)).multiply(_R.makeRotationX(fa[i]));
    put(p, 'farm', i, _A); put(p, 'hand', i, _A);
    if (i && p.glass) { _v.set(0, -RIG.fa - .045, 0).applyMatrix4(_A); _v.y -= .07 * sc; _G.compose(_v, _q, _s.set(sc, sc, sc)); put(p, 'glass', 0, _G); }   // held upright
  }
}
const Z2 = [0, 0], SIT_T = [1.35, 1.35], SIT_K = [-1.35, -1.35];
function rigStill(p) {
  const a = p.arms;
  if (p.seat) rig(p, 0, SIT_T, SIT_K, [a[0], a[2]], [a[1], a[3]]);
  else rig(p, 0, Z2, Z2, [a[0], a[2]], [a[1], a[3]]);
}
function addWalker(ax, c, a, b, sp, opt) {
  const p = Object.assign({ x: 0, z: 0, rot: 0, seat: false, y0: 0, o: null, arms: null, yaw: 0 }, opt || {});
  if (!p.o) p.o = outfit();
  walkers.push({ p, ax, c, a, b, t: a + rnd() * (b - a), sp });
}
function buildPeople() {
  // visitors in the aisles: singles, pairs and threes talking, and others walking the avenues
  const blocked = (x, z) => blockedAt(x, z, .45) || inRoom(x, z) || (EVE && inCafe(x, z));
  let tries = 0, placed = 0;
  const want = EVE ? (SMALL ? 24 : 56) : SMALL ? 110 : 230;
  while (placed < want && tries++ < 9000) {
    const x = HX[0] + 1 + rnd() * (HX[1] - HX[0] - 2), z = HZ[0] + 1 + rnd() * (HZ[1] - HZ[0] - 2);
    if (!inHall(x, z) || blocked(x, z)) continue;
    const k = rnd(), a = rnd() * 6.28, bx = x + Math.cos(a) * .7, bz = z + Math.sin(a) * .7;
    if (k < .45 && inHall(bx, bz) && !blocked(bx, bz)) {
      person(x, z, faceTo(bx - x, bz - z)); person(bx, bz, faceTo(x - bx, z - bz)); placed += 2;
      const cx = (x + bx) / 2 - Math.sin(a) * .65, cz = (z + bz) / 2 + Math.cos(a) * .65;
      if (k < .14 && inHall(cx, cz) && !blocked(cx, cz)) { person(cx, cz, faceTo((x + bx) / 2 - cx, (z + bz) / 2 - cz)); placed++; }
    } else { person(x, z, rnd() * 6.28); placed++; }
  }
  for (let k = 0; k < (EVE ? 6 : 13); k++) {
    const x = FOY.crowd[0] + rnd() * (FOY.crowd[2] - FOY.crowd[0]), z = FOY.crowd[1] + rnd() * (FOY.crowd[3] - FOY.crowd[1]), a = rnd() * 6.28;
    person(x, z, faceTo(Math.cos(a), Math.sin(a))); person(x + Math.cos(a) * .7, z + Math.sin(a) * .7, faceTo(-Math.cos(a), -Math.sin(a)));
  }
  const lanes = D.lanes;
  const nW = EVE ? (SMALL ? 10 : 24) : SMALL ? 30 : 72;
  for (let i = 0; i < nW; i++) { const L = lanes[i % lanes.length]; addWalker(L[0], L[1] + (rnd() - .5) * 1.7, L[2], L[3], (rnd() < .5 ? -1 : 1) * (.85 + rnd() * .45)); }

  const all = walkers.map(w => w.p).concat(people), count = {};
  PARTS.forEach(k => { count[k] = 0; });
  all.forEach((p, i) => {
    p.slots = {};
    partsOf(p).forEach(k => { (p.slots[k] = p.slots[k] || []).push(count[k]++); });
    if (i === walkers.length - 1) PARTS.forEach(k => { WEND[k] = count[k]; });
  });
  const G = bodyGeos(LITE), mat = new THREE.MeshStandardMaterial({ roughness: .8 });
  const col = new THREE.Color();
  PARTS.forEach(k => {
    if (!count[k]) return;
    const m = new THREE.InstancedMesh(G[k], mat, count[k]);
    m.frustumCulled = false; m.castShadow = !SMALL && ['pelvis', 'torso', 'head', 'skirt', 'kurta'].includes(k);   // only bodies throw shadows (9 Dec 2026)
    BM[k] = m; scene.add(m);
  });
  all.forEach(p => Object.keys(p.slots).forEach(k => p.slots[k].forEach(i => BM[k].setColorAt(i, col.set(partColor(p, k))))));
  people.forEach(rigStill);
  poseWalkers(0);
  PARTS.forEach(k => { if (BM[k]) { BM[k].instanceMatrix.needsUpdate = true; BM[k].instanceColor.needsUpdate = true; } });
}
const TH = [0, 0], KN = [0, 0], UA = [0, 0], FA = [0, 0];
function poseWalkers(dt) {
  for (const w of walkers) {
    if (w.dance) { poseDancer(w); continue; }
    if (!RM) { w.t += w.sp * dt; if (w.t > w.b) { w.t = w.b; w.sp = -w.sp; } if (w.t < w.a) { w.t = w.a; w.sp = -w.sp; } }
    const p = w.p, fwd = w.sp > 0 ? 1 : -1;
    p.x = w.ax ? w.c : w.t; p.z = w.ax ? w.t : w.c; p.rot = w.ax ? faceTo(0, fwd) : faceTo(fwd, 0);
    const amp = p.o.skirt ? .26 : .42, ph = w.t * 4.49 * fwd, s = RM ? 0 : Math.sin(ph), c = RM ? 0 : Math.cos(ph);
    TH[0] = amp * s; TH[1] = -amp * s;
    KN[0] = -(.06 + .7 * Math.max(0, c)) * (RM ? 0 : 1); KN[1] = -(.06 + .7 * Math.max(0, -c)) * (RM ? 0 : 1);
    UA[0] = -.32 * s; UA[1] = .32 * s; FA[0] = .22 + .2 * Math.max(0, -s); FA[1] = .22 + .2 * Math.max(0, s);
    if (p.tray) { UA[1] = .2; FA[1] = 1.4; }
    rig(p, -.85 * (1 - Math.cos(amp * s)), TH, KN, UA, FA);
  }
}
function updateWalkers(dt) {
  if (!BM.torso || !walkers.length) return;
  poseWalkers(dt);
  for (const k of PARTS) {
    const m = BM[k]; if (!m || !WEND[k]) continue;
    m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, WEND[k] * 16); m.instanceMatrix.needsUpdate = true;
  }
}

// ------------------------------------------------------------------ the cocktail evening
// The organiser, 9 Dec 2026: "3d walk through for cocktail evening at place of cafe and dj playing music".
// The same floor at night (?evening): the café becomes a lit bar round the column, with a DJ on a riser
// under moving lights, a dance floor that changes with the beat, tall tables and string lights. The crowd
// follows the same rules as by day: international, at least half women, mostly Western evening dress.
const EV = {
  bpm: 122,
  riser: D.eve.riser,                // x, z, width, depth (gen.py)
  floor: D.eve.floor,                // the dance floor
  truss: D.eve.truss,
  tables: D.eve.tables,
  lanes: D.eve.lanes,                // where the waiters walk
  solid: [], beat: 0,
};
const DRINKS = ['#f0a030', '#e85a8a', '#c8e07a', '#f6e7b0', '#8a1f2b', '#dfe8f0', '#ff7a45', '#f4d35e'];
const BOTTLE = ['#3d6b2a', '#7a4a14', '#d9e6ee', '#5a1f1f', '#c8a24a', '#2a4a7a', '#e8e2c8'];
const UPL = ['#ff8a2a', '#3f63ff', '#9b4dff', '#ff8a2a', '#2fc6c0', '#3f63ff'];
const BEAMC = ['#7b5cff', '#ff4fa3', '#3fa9ff', '#ffb347', '#38e0c8'].map(c => new THREE.Color(c));
const EVS = { led: null, lg: null, fl: null, fg: null, heads: [], last: 0, q: -1, still: false };
const _ev = new THREE.Vector3(), DOWN = new THREE.Vector3(0, -1, 0);
const inCafe = (x, z) => { const c = zById.CAFE; return x > c.x - .3 && x < c.x + c.w + .3 && z > c.y - .3 && z < c.y + c.h + .3; };
const GLASS = [[0, 0], [.03, 0], [.03, .006], [.006, .014], [.005, .085], [.022, .095], [.042, .15], [.04, .152], [0, .13]];
const glassGeo = () => new THREE.LatheGeometry(GLASS.map(p => new THREE.Vector2(p[0], p[1])), 8);

function buildEvening(g) {
  const cf = zById.CAFE, [qx, qy, qw, qh] = D.eve.bar;
  // the bar wraps a column where there is one in it; otherwise a back-bar tower stands in its middle
  const real = D.columns.find(c => c[0] > qx && c[2] < qx + qw && c[1] > qy && c[3] < qy + qh);
  const col = real || [qx + qw / 2 - .55, qy + qh / 2 - .55, qx + qw / 2 + .55, qy + qh / 2 + .55];
  if (!real) furnG.box(col[0], 0, col[1], col[2], 2.95, col[3], C('#1b1c20'));
  g.box(cf.x + .02, 0, cf.y + .02, cf.x + cf.w - .02, .03, cf.y + cf.h - .02, C('#3b2a1f'));

  // the bar: four counters round the column, lit amber from inside, a black top; bottles lit on the column
  const t = .6, BAR = C('#17181d');
  [[qx, qy, qx + qw, qy + t], [qx, qy + qh - t, qx + qw, qy + qh], [qx, qy + t, qx + t, qy + qh - t], [qx + qw - t, qy + t, qx + qw, qy + qh - t]].forEach(r => {
    furnG.box(r[0], 0, r[1], r[2], 1.05, r[3], BAR);
    furnG.box(r[0] - .05, 1.05, r[1] - .05, r[2] + .05, 1.1, r[3] + .05, C('#0d0e12'));
  });
  const AMB = C('#ffae4d'), SAF = C('#ff6a00');
  [[qx, qy - .012, qx + qw, qy], [qx, qy + qh, qx + qw, qy + qh + .012], [qx - .012, qy, qx, qy + qh], [qx + qw, qy, qx + qw + .012, qy + qh]].forEach(r => {
    glowG.box(r[0], .14, r[1], r[2], .98, r[3], AMB);
    glowG.box(r[0], .03, r[1], r[2], .08, r[3], SAF);
  });
  glowG.box(col[0] - .012, 1.2, col[1] - .012, col[2] + .012, 2.75, col[3] + .012, C('#ffe2b8'));
  [1.42, 1.88, 2.34].forEach(y => {
    furnG.box(col[0] - .2, y, col[1] - .2, col[2] + .2, y + .03, col[3] + .2, C('#0d0e12'));
    const side = (x0, z0, x1, z1) => { for (let k = 0; k < 7; k++) { const u = (k + .5) / 7, x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u, c = pick(BOTTLE);
      prop(new THREE.CylinderGeometry(.033, .033, .2, 8), c, x, y + .13, z); prop(new THREE.CylinderGeometry(.011, .015, .08, 6), c, x, y + .27, z); } };
    side(col[0] - .1, col[1] - .1, col[2] + .1, col[1] - .1); side(col[0] - .1, col[3] + .1, col[2] + .1, col[3] + .1);
    side(col[0] - .1, col[1], col[0] - .1, col[3]); side(col[2] + .1, col[1], col[2] + .1, col[3]);
  });
  for (let k = 0; k < 16; k++) {                                   // glasses waiting on the bar top
    const s = k % 4, u = .12 + rnd() * .76, x = s < 2 ? qx + u * qw : (s === 2 ? qx + .25 : qx + qw - .25), z = s < 2 ? (s ? qy + qh - .25 : qy + .25) : qy + u * qh;
    prop(glassGeo(), pick(DRINKS), x, 1.1, z);
  }
  // the bar's name hangs round the column
  const sx0 = qx + .35, sx1 = qx + qw - .35, sz0 = qy + .35, sz1 = qy + qh - .35, sb = new GB(), st = boardTex('Cocktail bar', 2.9, .55, '#10165a', '#ffffff');
  g.box(sx0, 3.3, sz0, sx1, 3.9, sz1, C('#10165a'));
  sb.face((sx0 + sx1) / 2, sz0, [0, 0, -1], sx1 - sx0 - .08, 3.32, 3.88, [0, 0, 1, 1], WHITE, .01);
  sb.face((sx0 + sx1) / 2, sz1, [0, 0, 1], sx1 - sx0 - .08, 3.32, 3.88, [0, 0, 1, 1], WHITE, .01);
  sb.face(sx0, (sz0 + sz1) / 2, [-1, 0, 0], sz1 - sz0 - .08, 3.32, 3.88, [0, 0, 1, 1], WHITE, .01);
  sb.face(sx1, (sz0 + sz1) / 2, [1, 0, 0], sz1 - sz0 - .08, 3.32, 3.88, [0, 0, 1, 1], WHITE, .01);
  scene.add(sb.mesh(new THREE.MeshBasicMaterial({ map: st, toneMapped: false })));
  // a bartender on each side, inside the ring
  [[(qx + t + col[0]) / 2, (col[1] + col[3]) / 2, -1, 0], [(col[2] + qx + qw - t) / 2, (col[1] + col[3]) / 2 - .3, 1, 0],
   [(col[0] + col[2]) / 2 + .2, (col[3] + qy + qh - t) / 2, 0, 1], [(col[0] + col[2]) / 2 - .25, (qy + t + col[1]) / 2, 0, -1]].forEach((b, i) =>
    person(b[0], b[1], faceTo(b[2], b[3]), false, { o: staffOutfit(i % 2 === 0), arms: [.3, 1.2, .3, 1.3], yaw: (rnd() - .5) * .4, eve: 1 }));

  // the DJ: a riser, a desk printed with the logo, decks and a mixer, an LED wall behind, speakers either side
  const [rx, rz, rw, rd] = EV.riser;
  furnG.box(rx, 0, rz, rx + rw, .45, rz + rd, C('#141519'));
  glowG.box(rx - .015, .36, rz, rx, .42, rz + rd, C('#7b5cff'));
  EV.solid.push([rx, rz, rx + rw, rz + rd]);
  const dx0 = rx + .3, dz0 = rz + 1.25, dz1 = rz + rd - 1.25, dzm = (dz0 + dz1) / 2;
  furnG.box(dx0, .45, dz0, dx0 + .62, 1.42, dz1, C('#0f1014'));
  const df = new GB(); df.face(dx0, dzm, [-1, 0, 0], dz1 - dz0 - .06, .5, 1.36, [0, 0, 1, 1], WHITE, .008);
  scene.add(df.mesh(new THREE.MeshBasicMaterial({ map: ledBand(1024, 330, ['#logo']), toneMapped: false, color: '#d6d6d6' })));
  [dz0 + .45, dz1 - .45].forEach(z => { prop(new THREE.CylinderGeometry(.16, .16, .03, 20), '#1b1c20', dx0 + .31, 1.44, z); prop(new THREE.CylinderGeometry(.13, .13, .005, 20), '#3a3c44', dx0 + .31, 1.458, z); });
  prop(new THREE.BoxGeometry(.32, .05, .36), '#24262c', dx0 + .31, 1.445, dzm);
  glowG.box(dx0 + .2, 1.47, dzm - .12, dx0 + .42, 1.475, dzm + .12, C('#38e0c8'));
  const lx = rx + rw - .12, lw = rd - .2, lz = rz + rd / 2;
  furnG.box(lx, .45, rz + .1, lx + .1, 3.85, rz + rd - .1, C('#0b0b0e'));
  {
    const [c, x] = cv(1024, 688); EVS.lg = x; EVS.led = tex(c);
    const lf = new GB(); lf.face(lx, lz, [-1, 0, 0], lw - .1, .5, 3.8, [0, 0, 1, 1], WHITE, .01);
    scene.add(lf.mesh(new THREE.MeshBasicMaterial({ map: EVS.led, toneMapped: false })));
  }
  [rz - .95, rz + rd + .2].forEach(z0 => {
    furnG.box(rx + .1, 0, z0, rx + .85, 2.1, z0 + .75, C('#111216'));
    [[.5, .17], [1.1, .17], [1.62, .09]].forEach(([y, r]) => prop(new THREE.CylinderGeometry(r, r * .8, .03, 18).rotateZ(Math.PI / 2), '#2b2d33', rx + .09, y, z0 + .375));
    EV.solid.push([rx + .1, z0, rx + .85, z0 + .75]);
  });

  // a lighting truss over the dance floor: four moving heads, their beams sweeping in the haze
  const tx = EV.truss, tz0 = rz - .5, tz1 = rz + rd + .5, TR = C('#9a9da3');
  [tz0, tz1].forEach(z => { furnG.box(tx - .14, 0, z - .14, tx + .14, 4.45, z + .14, TR); EV.solid.push([tx - .2, z - .2, tx + .2, z + .2]); });
  furnG.box(tx - .14, 4.2, tz0 - .14, tx + .14, 4.48, tz1 + .14, TR);
  const amap = (() => { const [c, x] = cv(4, 128), gr = x.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#fff'); gr.addColorStop(.7, '#444'); gr.addColorStop(1, '#111'); x.fillStyle = gr; x.fillRect(0, 0, 4, 128); return new THREE.CanvasTexture(c); })();
  const beam = new THREE.ConeGeometry(.95, 5.4, 24, 1, true); beam.translate(0, -2.7, 0);
  for (let k = 0; k < 4; k++) {
    const z = rz + .6 + k * (rd - 1.2) / 3;
    furnG.box(tx - .12, 3.88, z - .12, tx + .12, 4.2, z + .12, C('#0b0b0e'));
    const m = new THREE.Mesh(beam, new THREE.MeshBasicMaterial({ color: BEAMC[k], alphaMap: amap, transparent: true, opacity: .14, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
    m.position.set(tx, 3.86, z); m.renderOrder = 2; m.frustumCulled = false; scene.add(m);
    const h = { m, sp: null };
    if (k !== 1 && (!SMALL || k === 0)) { const s = new THREE.SpotLight(BEAMC[k], 70, 16, .36, .55, 1.4); s.position.copy(m.position); scene.add(s, s.target); h.sp = s; }
    EVS.heads.push(h);
  }

  // the dance floor: lit tiles that change with the beat
  const [fx, fz, fw, fd] = EV.floor;
  furnG.box(fx - .06, 0, fz - .06, fx + fw + .06, .032, fz + fd + .06, C('#0b0b0e'));
  {
    const [c, x] = cv(320, 384); EVS.fg = x; EVS.fl = tex(c);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(fw, fd).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: EVS.fl, toneMapped: false, color: '#bdbdbd' }));
    m.position.set(fx + fw / 2, .036, fz + fd / 2); scene.add(m);
  }

  // warm light over the bar and the tables
  const warm = (x, y, z, i, d) => { const l = new THREE.PointLight('#ffc27a', i, d, 1.5); l.position.set(x, y, z); scene.add(l); };
  warm((qx + qw / 2), 3.0, qy + qh / 2, 34, 12);
  warm(D.eve.warm[0][0], D.eve.warm[0][1], D.eve.warm[0][2], 26, 11);
  if (!SMALL) { warm(D.eve.warm[1][0], D.eve.warm[1][1], D.eve.warm[1][2], 14, 8); const p = new THREE.PointLight('#7b5cff', 18, 9, 1.5); p.position.set(lx - 1.2, 2.2, lz); scene.add(p); }

  // string lights from poles along both long sides
  const bulbs = [], wires = [], za = cf.y + .08, zb = cf.y + cf.h - .08, zm = (za + zb) / 2, hl = (zb - za) / 2;
  D.eve.poles.forEach(x => {
    [za, zb].forEach(z => { furnG.box(x - .03, 0, z - .03, x + .03, 4.62, z + .03, C('#1b1c20')); EV.solid.push([x - .1, z - .1, x + .1, z + .1]); });
    const pts = [];
    for (let z = za; z <= zb + .001; z += .42) { const u = (z - zm) / hl, y = 4.58 - .8 * (1 - u * u); pts.push(new THREE.Vector3(x, y, z)); bulbs.push([x, y - .07, z]); }
    wires.push(pts);
  });
  const M = new THREE.Matrix4();
  const bm = new THREE.InstancedMesh(new THREE.SphereGeometry(.05, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffd08a', toneMapped: false }), bulbs.length);
  const hm = new THREE.InstancedMesh(new THREE.SphereGeometry(.16, 10, 8), new THREE.MeshBasicMaterial({ color: '#ff9a3c', transparent: true, opacity: .16, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), bulbs.length);
  bulbs.forEach((b, i) => { M.makeTranslation(b[0], b[1], b[2]); bm.setMatrixAt(i, M); hm.setMatrixAt(i, M); });
  hm.renderOrder = 2; scene.add(bm, hm);
  const wm = new THREE.LineBasicMaterial({ color: '#262626' });
  wires.forEach(p => scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(p), wm)));

  // tall tables in stretch covers lit from below, a tea light and drinks on each
  const cover = [[.3, 0], [.31, .015], [.2, .2], [.075, .55], [.14, .85], [.37, 1.07], [.37, 1.1], [0, 1.1]], covers = [];
  EV.tables.forEach((tb, i) => {
    const geo = new THREE.LatheGeometry(cover.map(p => new THREE.Vector2(p[0], p[1])), 20).toNonIndexed(), pos = geo.attributes.position, n = pos.count, a = new Float32Array(n * 3);
    const c0 = C(UPL[i % UPL.length]), c1 = c0.clone().lerp(WHITE, .6).multiplyScalar(.9), cc = new THREE.Color();
    for (let v = 0; v < n; v++) { cc.copy(c0).lerp(c1, Math.pow(Math.min(1, pos.getY(v) / 1.1), .7)); a[v * 3] = cc.r; a[v * 3 + 1] = cc.g; a[v * 3 + 2] = cc.b; }
    geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); geo.translate(tb[0], 0, tb[1]); covers.push(geo);
    glowG.box(tb[0] - .03, 1.1, tb[1] - .03, tb[0] + .03, 1.15, tb[1] + .03, C('#ffcf7a'));
    for (let k = 0; k < 2 + (i % 2); k++) { const an = k * 2.1 + i; prop(glassGeo(), pick(DRINKS), tb[0] + Math.cos(an) * .2, 1.1, tb[1] + Math.sin(an) * .2); }
  });
  {
    const n = covers.reduce((s, q) => s + q.attributes.position.count, 0), out = new THREE.BufferGeometry();
    ['position', 'color'].forEach(k => { const a = new Float32Array(n * 3); let o = 0; covers.forEach(q => { a.set(q.attributes[k].array, o); o += q.attributes[k].array.length; }); out.setAttribute(k, new THREE.BufferAttribute(a, 3)); });
    scene.add(new THREE.Mesh(out, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })));
  }

  // the guests: round the tables, at the bar, in small groups, and dancing
  const spots = [], keep = EV.solid.concat([[qx, qy, qx + qw, qy + qh], [fx - .3, fz - .3, fx + fw + .3, fz + fd + .3]], EV.tables.map(tb => [tb[0] - .45, tb[1] - .45, tb[0] + .45, tb[1] + .45]));
  const free = (x, z, r, inner) => x > cf.x + .3 && x < cf.x + cf.w - .3 && z > cf.y + .3 && z < cf.y + cf.h - .3 && !spots.some(s => (s[0] - x) ** 2 + (s[1] - z) ** 2 < r * r) &&
    !(inner ? EV.solid : keep).some(o => x > o[0] - .22 && x < o[2] + .22 && z > o[1] - .22 && z < o[3] + .22);
  const guest = (x, z, rot, pg) => {
    spots.push([x, z]);
    const gl = rnd() < (pg === undefined ? .8 : pg);
    return person(x, z, rot, false, { eve: 1, glass: gl, drink: pick(DRINKS), arms: gl ? [rnd() < .5 ? .06 : .28, rnd() < .5 ? .2 : 1.1, .3, 1.38] : pick(ARMS), yaw: (rnd() - .5) * .6 });
  };
  EV.tables.forEach(tb => {
    const n = 2 + Math.floor(rnd() * 3), a0 = rnd() * 6.28;
    for (let k = 0; k < n; k++) { const a = a0 + k * 6.28 / n + (rnd() - .5) * .4, x = tb[0] + Math.cos(a) * .64, z = tb[1] + Math.sin(a) * .64; if (free(x, z, .5, true)) guest(x, z, faceTo(tb[0] - x, tb[1] - z)); }
  });
  const atBar = (x0, z0, x1, z1, fxd, fzd) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.floor(L / .62); for (let k = 0; k < n; k++) { if (rnd() > .75) continue; const u = (k + .5) / n, x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u; if (free(x, z, .5, true)) guest(x, z, faceTo(fxd, fzd) + (rnd() - .5) * .5, .55); } };
  atBar(qx + .2, qy - .42, qx + qw - .2, qy - .42, 0, 1); atBar(qx + .2, qy + qh + .42, qx + qw - .2, qy + qh + .42, 0, -1);
  atBar(qx - .42, qy + .2, qx - .42, qy + qh - .2, 1, 0); atBar(qx + qw + .42, qy + .2, qx + qw + .42, qy + qh - .2, -1, 0);
  for (let tries = 0, groups = 0; groups < (SMALL ? 8 : 15) && tries < 900; tries++) {
    const x = cf.x + .6 + rnd() * (cf.w - 1.2), z = cf.y + .6 + rnd() * (cf.h - 1.2);
    if (x > fx - .4 || EV.lanes.some(l => Math.abs(z - l) < .5) || !free(x, z, .9)) continue;
    const a = rnd() * 6.28, bx = x + Math.cos(a) * .72, bz = z + Math.sin(a) * .72;
    if (EV.lanes.some(l => Math.abs(bz - l) < .5) || !free(bx, bz, .5)) continue;
    guest(x, z, faceTo(bx - x, bz - z)); guest(bx, bz, faceTo(x - bx, z - bz)); groups++;
    const cx = (x + bx) / 2 - Math.sin(a) * .62, cz = (z + bz) / 2 + Math.cos(a) * .62;
    if (rnd() < .45 && free(cx, cz, .5)) guest(cx, cz, faceTo((x + bx) / 2 - cx, (z + bz) / 2 - cz));
  }
  // dancers face the DJ, most of them; they move with the beat (poseDancer)
  const ds = [], nd = SMALL ? 10 : 18;
  for (let tries = 0; ds.length < nd && tries < 500; tries++) {
    const x = fx + .4 + rnd() * (fw - .8), z = fz + .4 + rnd() * (fd - .8);
    if (ds.some(d => (d[0] - x) ** 2 + (d[1] - z) ** 2 < .45)) continue;
    ds.push([x, z]);
    const gl = rnd() < .3, p = { x, z, rot: 0, seat: false, y0: .036, o: outfit(), arms: null, yaw: (rnd() - .5) * .4, eve: 1, glass: gl, drink: pick(DRINKS) };
    walkers.push({ p, dance: { st: gl ? 2 : (rnd() < .45 ? 0 : 1), rot: faceTo(1, (rnd() - .5) * 1.1), sw: .18 + rnd() * .35, ph: rnd() * 6.28, off: rnd() * .1 }, ax: 0, c: 0, a: 0, b: 0, t: 0, sp: 0 });
  }
  const dj = outfit(); Object.assign(dj, { top: '#16181d', arm: '#16181d', fore: dj.skin, front: null, tie: null, staff: true });
  walkers.push({ p: { x: rx + 1.25, z: dzm, rot: faceTo(-1, 0), seat: false, y0: .45, o: dj, arms: null, yaw: 0, eve: 1 }, dance: { dj: 1, rot: faceTo(-1, 0), off: 0 }, ax: 0, c: 0, a: 0, b: 0, t: 0, sp: 0 });
  // two waiters with trays
  addWalker(0, EV.lanes[0], cf.x + .8, qx + qw + .5, .7, { o: staffOutfit(false), tray: true, eve: 1 });
  addWalker(0, EV.lanes[1], cf.x + .8, fx + 1.4, -.65, { o: staffOutfit(true), tray: true, eve: 1 });
}

// a dancer's pose for this moment of the beat (the DJ keeps one hand on the decks)
function poseDancer(w) {
  const p = w.p, d = w.dance, b = RM ? 0 : EV.beat + d.off, f = b * Math.PI * 2, dip = .5 + .5 * Math.cos(f);
  if (d.dj) {
    const ph = Math.floor(b / 8) % 2;
    p.rot = d.rot + (RM ? 0 : Math.sin(f / 4) * .1);
    TH[0] = TH[1] = .08 * dip; KN[0] = KN[1] = -.2 * dip;
    UA[0] = .62; FA[0] = 1.0 + .08 * Math.sin(f * 2);
    UA[1] = ph ? 2.25 : .62 + .1 * Math.sin(f); FA[1] = ph ? 2.35 : 1.05;
    rig(p, -.025 * dip, TH, KN, UA, FA); return;
  }
  p.rot = d.rot + (RM ? 0 : Math.sin(f / 2 + d.ph) * d.sw);
  const sway = RM ? 0 : Math.sin(f / 2 + d.ph);
  TH[0] = .12 * dip + .06 * sway; TH[1] = .12 * dip - .06 * sway; KN[0] = KN[1] = -.3 * dip;
  if (d.st === 0) {
    const up = (Math.floor(b / 4 + d.ph) % 2) === 0;
    UA[0] = up ? 2.65 + .18 * Math.sin(f) : .55 + .3 * sway; FA[0] = up ? .25 : 1.45;
    UA[1] = up ? 2.65 + .18 * Math.sin(f + 1.2) : .55 - .3 * sway; FA[1] = up ? .25 : 1.45;
  } else if (d.st === 1) { UA[0] = .5 + .35 * sway; UA[1] = .5 - .35 * sway; FA[0] = FA[1] = 1.5; }
  else { UA[0] = .5 + .35 * sway; FA[0] = 1.4; UA[1] = .3; FA[1] = 1.38; }
  rig(p, -.05 * dip, TH, KN, UA, FA);
}

// the beat: from the music's own clock while it plays, so the lights and the dancers keep time with it
function beatNow(now) {
  const c = SND.ctx;
  if (SND.on && c && SND.dj && c.state === 'running') return Math.max(0, c.currentTime - SND.t0 - (c.outputLatency || .03)) * EV.bpm / 60;
  return now / 1000 * EV.bpm / 60;
}
function drawLedWall(b) {
  const g = EVS.lg, W = 1024, H = 688, f = b * Math.PI * 2, dip = .5 + .5 * Math.cos(f), hue = 40 * Math.sin(b / 16);   // blue to magenta, never green
  const gr = g.createLinearGradient(0, 0, W, H);
  gr.addColorStop(0, `hsl(${235 + hue},78%,${16 + dip * 9}%)`); gr.addColorStop(1, `hsl(${285 + hue},74%,${13 + dip * 7}%)`);
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const ph = b - Math.floor(b);
  g.strokeStyle = `rgba(255,255,255,${.32 * (1 - ph)})`; g.lineWidth = 10; g.beginPath(); g.arc(W / 2, H * .38, 130 + ph * 520, 0, 7); g.stroke();
  const n = 32, bw = W / n;
  for (let i = 0; i < n; i++) {
    const v = .2 + .5 * Math.abs(Math.sin(b * 1.7 + i * .55)) * (.5 + .5 * dip) + .2 * Math.abs(Math.sin(i * 1.3 + b * .4)), h = v * 190;
    g.fillStyle = `hsl(${200 + i * 3.5 + 30 * Math.sin(b / 8)},90%,62%)`; g.fillRect(i * bw + 4, H - 14 - h, bw - 8, h);
  }
  drawLogo(g, W / 2, H * .33, 170);
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `700 66px ${FONTB}`; g.fillText('Cocktail evening', W / 2, H * .6);
  g.font = `600 32px ${FONT}`; g.fillStyle = 'rgba(255,255,255,.86)'; g.fillText('Delhi 2027 · Bharat Mandapam', W / 2, H * .6 + 58);
  EVS.led.needsUpdate = true;
}
function drawDanceFloor(b) {
  const g = EVS.fg, nx = 10, nz = 12, s = 32, beat = Math.floor(b), kind = Math.floor(b / 16) % 4, cx = (nx - 1) / 2, cz = (nz - 1) / 2;
  g.fillStyle = '#050608'; g.fillRect(0, 0, nx * s, nz * s);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const d = Math.hypot(i - cx, j - cz); let h, l;
    if (kind === 0) { h = (d * 28 + b * 40) % 360; l = 22 + 34 * Math.max(0, Math.cos(d * .9 - b * Math.PI)); }
    else if (kind === 1) { const on = (i + j + beat) % 2; h = on ? 285 : 215; l = on ? 55 : 16; }
    else if (kind === 2) { h = (((i - j + beat * 2) * 25) % 360 + 360) % 360; l = (((i - j + beat) % 4) + 4) % 4 === 0 ? 60 : 20; }
    else { const r = hashOf(i + ',' + j + ',' + beat) % 100; h = r * 3.6; l = r < 28 ? 60 : 15; }
    g.fillStyle = `hsl(${h},85%,${l}%)`; g.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
  }
  EVS.fl.needsUpdate = true;
}
function updateEvening(now) {
  if (!EVE || !EVS.led) return;
  const b = EV.beat = beatNow(now);
  if (RM) { if (!EVS.still) { EVS.still = true; drawLedWall(0); drawDanceFloor(0); aimHeads(0, 0); } return; }
  if (camera.position.distanceTo(_ev.set(...D.eve.centre)) > 80) return;
  aimHeads(now / 1000, b);
  if (now - EVS.last > 50) { EVS.last = now; drawLedWall(b); }
  const q = Math.floor(b * 2); if (q !== EVS.q) { EVS.q = q; drawDanceFloor(b); }
}
function aimHeads(ts, b) {
  const dip = .5 + .5 * Math.cos(b * Math.PI * 2);
  EVS.heads.forEach((h, i) => {
    const yaw = Math.PI + Math.sin(ts * .55 + i * 1.3) * .75, tilt = .55 + Math.sin(ts * .8 + i * 2.1) * .28;
    _ev.set(Math.sin(tilt) * Math.cos(yaw), -Math.cos(tilt), Math.sin(tilt) * Math.sin(yaw));
    h.m.quaternion.setFromUnitVectors(DOWN, _ev);
    const c = BEAMC[(Math.floor(b / 8) + i) % BEAMC.length];
    h.m.material.color.copy(c); h.m.material.opacity = .08 + .08 * dip;
    if (h.sp) { h.sp.color.copy(c); h.sp.target.position.copy(h.m.position).addScaledVector(_ev, 5); h.sp.target.updateMatrixWorld(); }
  });
}

const EVE_STOPS = [
  { t: 'The cocktail evening', p: 'In the evening the café in the middle of the hall becomes a cocktail bar, with a DJ, a dance floor and tall tables under string lights.', c: [12, 15, 52], g: [29.5, 0, 38] },
  { t: 'The bar', p: 'A lit bar with a back bar in its middle, and a bartender on each of its four sides.', c: [21.2, 2.3, 44.2], g: [24.8, 1.3, 38.6] },
  { t: 'The DJ', p: 'The DJ plays from a riser at the end of the café, under moving lights, with an LED wall behind. Turn the music on at the top left.', c: [28.2, 2.6, 44.6], g: [35.5, 1.7, 39.1] },
  { t: 'The dance floor', p: 'A lit floor in front of the DJ. Its tiles change colour with the beat.', c: [31.3, 6.4, 48.5], g: [31.3, .3, 39.1] },
  { t: 'Tall tables to meet at', p: 'Exhibitors, speakers, delegates and buyers meet over a drink under the string lights.', c: [23.4, 2.2, 32.2], g: [28, 1.1, 37] },
  { t: 'From the cross avenue', p: 'The café opens onto the cross avenue, so guests walk in from across the hall.', c: [31.5, 3.3, 29.4], g: [30.5, 1.1, 39] },
  { t: 'The floor at night', p: 'The rest of the hall stays dim while the evening goes on. Tap Day, above the view, to see the floor during the show.', c: [10, 62, 98], g: [30, 0, 35] },
];

// ------------------------------------------------------------------ obstacles (walking) and picking
const OB = [], ROOMS = [];
function buildObstacles() {
  // booths and plots are solid; the halls, the lounge and the meeting room can be walked into by their doors
  booths.forEach(b => OB.push([b.x, b.y, b.x + b.w, b.y + b.h]));
  zones.forEach(z => {
    if (['room', 'plot'].includes(z.k)) OB.push([z.x, z.y, z.x + z.w, z.y + z.h]);
    if (['hall', 'vip', 'meet', 'service'].includes(z.k)) { ROOMS.push([z.x, z.y, z.x + z.w, z.y + z.h]); wallRects(z, .15, (r, door) => { if (!door) OB.push(r); }); }
  });
  const V = D.vip;
  if (V.room) wallRects({ x: V.room[0], y: V.room[1], w: V.room[2], h: V.room[3], doors: [['S', V.room[0] + 1.4, V.room[0] + 2.4]] }, .12, (r, door) => { if (!door) OB.push(r); });
  [V.bar, V.host, D.mz.desk].concat(EVE ? [D.eve.bar] : D.cafe.counters).filter(Boolean).forEach(r => OB.push([r[0], r[1], r[0] + r[2], r[1] + r[3]]));
  VIPSETS.forEach(r => OB.push(r));
  D.mz.tables.forEach(t => OB.push(D.mz.alongZ ? [t[1] - .4, t[2] - .6, t[1] + .4, t[2] + .6] : [t[1] - .6, t[2] - .4, t[1] + .6, t[2] + .4]));
  (EVE ? EV.tables : D.cafe.tables).forEach(t => OB.push([t[0] - .36, t[1] - .36, t[0] + .36, t[1] + .36]));
  if (EVE) EV.solid.forEach(r => OB.push(r));
  Object.values(D.halls).forEach(H => {
    const [sx, sy, sw, sh] = H.stage; OB.push([sx, sy, sx + sw, sy + sh]);
    if (H.back) OB.push([H.back[0], H.back[1], H.back[0] + H.back[2], H.back[1] + H.back[3]]);
    if (H.desk) OB.push([H.desk[0], H.desk[1], H.desk[0] + H.desk[2], H.desk[1] + H.desk[3]]);
    H.seats.forEach(p => OB.push([p[0] - .22, p[1] - .2, p[0] + .22, p[1] + .2]));
  });
  zones.filter(z => z.k === 'service').forEach(z => OB.push([z.x + .3, z.y + .3, z.x + z.w - .3, z.y + z.h - .3]));
  D.columns.forEach(c => OB.push(c));
  (D.stacks || []).forEach(c => OB.push(c));
  OB.push([D.reg.x, D.reg.y, D.reg.x + D.reg.w, D.reg.y + D.reg.h]);
  { const R = D.reg, bl = R.h + 4; OB.push([R.x - 3.3, R.y + R.h / 2 - bl / 2, R.x - 3.0, R.y + R.h / 2 + bl / 2]); }
  { const gv = zById.GOV, at = D.gov.at; OB.push(D.gov.axis === 'z' ? [at - .2, gv.y, at + .2, gv.y + gv.h] : [gv.x, at - .2, gv.x + gv.w, at + .2]); }
}
const inRoom = (x, z) => ROOMS.some(r => x > r[0] - .5 && x < r[2] + .5 && z > r[1] - .5 && z < r[3] + .5);
function blockedAt(x, z, r) { for (const o of OB) if (x > o[0] - r && x < o[2] + r && z > o[1] - r && z < o[3] + r) return true; return false; }
function walkable(x, z) {
  if (blockedAt(x, z, .28)) return false;
  if (x >= .3 && inHall(x, z) && inHall(x + .3, z) && inHall(x, z + .3) && inHall(x, z - .3) && inHall(x - .3, z)) return true;
  if (x < FW - .3 && [[0, 0], [.3, 0], [-.3, 0], [0, .3], [0, -.3]].every(o => inPoly(FOY.floor, x + o[0], z + o[1]))) return true;
  if (x >= FW - .3 && x < .3) return D.foyerDoors.some(d => z > d[0] + .3 && z < d[1] - .3);
  return false;
}
function buildPicks() {
  const inv = new THREE.MeshBasicMaterial({ visible: false });
  const box = new THREE.BoxGeometry(1, 1, 1);
  const bp = new THREE.InstancedMesh(box, inv, booths.length);
  const M = new THREE.Matrix4();
  booths.forEach((b, i) => { M.makeScale(b.w, 3, b.h); M.setPosition(b.x + b.w / 2, 1.5, b.y + b.h / 2); bp.setMatrixAt(i, M); });
  bp.computeBoundingSphere(); bp.computeBoundingBox(); scene.add(bp); pickBoothMesh.push(bp);
  const zl = zones.filter(z => !['plot', 'room'].includes(z.k));
  const zp = new THREE.InstancedMesh(box, inv, zl.length);
  zl.forEach((z, i) => { const hh = z.k === 'hall' ? 4 : 2.5; M.makeScale(z.w, hh, z.h); M.setPosition(z.x + z.w / 2, hh / 2, z.y + z.h / 2); zp.setMatrixAt(i, M); });
  zp.userData.list = zl; zp.computeBoundingSphere(); zp.computeBoundingBox(); scene.add(zp); pickZoneMesh.push(zp);
}

// ------------------------------------------------------------------ banners (signs over the floor)
function bannerSprite(text, no, x, z, y, hM) {
  const H = 96, font = `700 52px ${FONTB}`;
  const [m, mg] = cv(8, 8); mg.font = font; const tw = mg.measureText(text).width; void m;
  const pad = 30, badge = no ? 84 : 0, W = Math.ceil(tw + pad * 2 + badge);
  const [c, g] = cv(W, H);
  g.fillStyle = 'rgba(255,255,255,.95)'; rr(g, 2, 2, W - 4, H - 4, 18); g.fill();
  g.strokeStyle = no ? '#1A237E' : 'rgba(20,22,27,.18)'; g.lineWidth = no ? 5 : 3; rr(g, 2, 2, W - 4, H - 4, 18); g.stroke();
  if (no) { g.fillStyle = '#C84F00'; g.beginPath(); g.arc(pad + 30, H / 2, 32, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = `800 44px ${FONTB}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(no), pad + 30, H / 2 + 2); }
  g.fillStyle = '#14161b'; g.font = font; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(text, pad + badge, H / 2 + 3);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(c), transparent: true, depthWrite: false }));
  s.userData.base = [W / H * hM, hM]; s.position.set(x, y, z); s.renderOrder = 5; scene.add(s); banners.push(s);
}
function buildBanners() {
  D.banners.forEach(b => bannerSprite(b[0], 0, b[1], b[2], 6.4, .85));
  zones.filter(z => z.no).forEach(z => bannerSprite(z.n, z.no, z.x + z.w / 2, z.y + z.h / 2, 7.2, 1.15));
  bannerSprite('Registration', 0, D.reg.x - 1.1, D.reg.y + D.reg.h / 2, 4.8, .8);
  if (H3) bannerSprite(H3.sign[1] + ': ' + H3.sign[2], 0, H3.sign[0][0], H3.sign[0][1], 8.2, 1.3);
}
function updateBanners() {
  const d = camera.position.distanceTo(camTarget), k = clamp(d / 45, .9, 2.4), low = camera.position.y < 3;
  banners.forEach(s => { const f = low ? .5 : k; s.scale.set(s.userData.base[0] * f, s.userData.base[1] * f, 1); });
}

// ------------------------------------------------------------------ selection, hover, filter
let selBox, selEdges, pin, hoverEdges, filterMesh = null, filterKey = null, selected = null;
function buildSelection() {
  const box = new THREE.BoxGeometry(1, 1, 1);
  selBox = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: '#C84F00', transparent: true, opacity: .16, depthWrite: false }));
  selEdges = new THREE.LineSegments(new THREE.EdgesGeometry(box), new THREE.LineBasicMaterial({ color: '#C84F00' }));
  hoverEdges = new THREE.LineSegments(new THREE.EdgesGeometry(box), new THREE.LineBasicMaterial({ color: '#ffffff' }));
  pin = new THREE.Group();
  const cone = new THREE.Mesh(new THREE.ConeGeometry(.45, 1.1, 20), new THREE.MeshStandardMaterial({ color: '#C84F00', emissive: '#7a2c00', roughness: .4 }));
  cone.rotation.x = Math.PI; pin.add(cone);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(.5, 20, 14), cone.material); ball.position.y = .75; pin.add(ball);
  [selBox, selEdges, hoverEdges, pin].forEach(o => { o.visible = false; scene.add(o); });
}
function placeBox(o, x, z, w, h, hh) { o.position.set(x + w / 2, hh / 2, z + h / 2); o.scale.set(w + .08, hh, h + .08); o.visible = true; }
function exploreCap() { el('cap-t').textContent = 'Explore'; el('cap-p').textContent = COARSE ? 'Drag to turn, pinch to zoom, two fingers to move. Tap a booth for its details.' : 'Drag to turn, scroll to zoom, right-drag to move. Click a booth for its details.'; }
function setFilter(key) {
  filterKey = key === filterKey ? null : key;
  if (filterMesh) { scene.remove(filterMesh); filterMesh.dispose(); filterMesh = null; }
  document.querySelectorAll('#chips button, #plegend button').forEach(bt => bt.setAttribute('aria-pressed', bt.dataset.k === filterKey ? 'true' : 'false'));
  if (!filterKey) { planFilter(); if (mode === 'explore') exploreCap(); return; }
  const area = areaOf(filterKey), list = booths.filter(b => area ? b.pv === area : b.p === filterKey);
  if (!scene || NO3D) { planFilter(); return; }
  filterMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: area ? '#C84F00' : PK[filterKey].color, transparent: true, opacity: .3, depthWrite: false }), list.length);
  const M = new THREE.Matrix4();
  list.forEach((b, i) => { M.makeScale(b.w - .1, 3.4, b.h - .1); M.setPosition(b.x + b.w / 2, 1.7, b.y + b.h / 2); filterMesh.setMatrixAt(i, M); });
  scene.add(filterMesh);
  planFilter(); if (mode === 'plan') return;
  setMode('explore', true);
  if (area) {
    const xs = list.map(b => b.x + b.w / 2), zs = list.map(b => b.y + b.h / 2);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), span = Math.max(x1 - x0, z1 - z0);
    flyTo([(x0 + x1) / 2 - 4, 14 + span * .75, z1 + 10 + span * .45], [(x0 + x1) / 2, 0, (z0 + z1) / 2]);
  } else flyTo(D.views.over[0], D.views.over[1]);
  el('cap-t').textContent = area || 'Every ' + PK[filterKey].name;
  el('cap-p').textContent = (area ? 'Every booth in this area is highlighted. ' : 'Highlighted on the floor. ') + 'Tap one to see where it is and how to apply.';
}
// a filter is a booth size ('pod') or an area of the floor ('pv:Global Pavilion')
function areaOf(key) { return key && key.startsWith('pv:') ? key.slice(3) : ''; }
const AREAS = [...new Set(booths.map(b => b.pv))];

// ------------------------------------------------------------------ the whole expo as a flat plan (2D)
const PLAN = { built: false, zoom: 1, svg: null, moved: false };
const VB = D.plan.vb;
const H3 = D.hall3;   // Hall 3, shown on the website, booked from Phase 3 (gen.py)   // the plan's viewBox: x, z, width, height
const ZP = { hall: ['#1A237E', '#fff'], stage: ['#3949AB', '#fff'], vip: ['#b8902f', '#fff'], meet: ['#0E6F68', '#fff'], govt: ['#f6e7d3', '#5a3200'], cafe: ['#c9a77e', '#3a2411'], service: ['#c9ccd3', '#2b2e35'], foyer: ['#2f6b47', '#fff'], room: ['#d9cdb8', '#3a2f1c'], plot: ['#fbf3e8', '#8a4a00'] };
function buildPlan() {
  if (PLAN.built) return; PLAN.built = true;
  const R = (x, y, w, h, f, ex) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '"' + (ex || '') + '/>';
  const T = (x, y, str, size, fill, ex) => '<text x="' + x + '" y="' + y + '" font-size="' + size.toFixed(2) + '" fill="' + fill + '" font-weight="700" text-anchor="middle" dominant-baseline="central"' + (ex || '') + '>' + esc(str) + '</text>';
  let s = '<svg id="plansvg" xmlns="http://www.w3.org/2000/svg" viewBox="' + VB.join(' ') + '" role="group" aria-label="Floor plan of the exhibition. Tap a booth or a room for its details.">';
  s += '<polygon points="' + FOY.floor.map(p => p[0] + ',' + p[1]).join(' ') + '" style="fill:var(--pl-foyer)"/>';
  s += '<polygon points="' + D.outline.map(p => p[0] + ',' + p[1]).join(' ') + '" style="fill:var(--pl-floor);stroke:var(--pl-wall)" stroke-width=".4" stroke-linejoin="round"/>';
  s += '<text x="' + FOY.label[0] + '" y="' + FOY.label[1] + '" font-size="1.1" font-weight="700" text-anchor="middle" dominant-baseline="central" style="fill:var(--pl-ink)">Foyer</text>';
  zones.forEach(z => {
    const k = ZP[z.k] || ['#d5d8e0', '#14161b'], plot = z.k === 'plot', H = D.halls[z.id];
    s += '<g class="pz" data-z="' + z.id + '" tabindex="0" role="button" aria-label="' + esc(z.n) + '">' + R(z.x, z.y, z.w, z.h, k[0], ' rx=".25" stroke="' + (plot ? '#c9a06a' : 'rgba(0,0,0,.25)') + '" stroke-width=".08"' + (plot ? ' stroke-dasharray=".4 .25"' : ''));
    if (H) s += R(H.stage[0], H.stage[1], H.stage[2], H.stage[3], 'rgba(255,255,255,.92)', ' rx=".15"') + T(H.stage[0] + H.stage[2] / 2, H.stage[1] + H.stage[3] / 2, 'Stage', .7, '#1A237E');
    // a hall's name goes in the part the stage leaves free, so the two never overlap
    let zx = z.x, zy = z.y, zw = z.w, zh = z.h;
    if (H) {
      const [sx, sy, sw, sh] = H.stage;
      if (sh >= zh * .5 && sw < zw * .5) { const l = sx - zx, r = zx + zw - sx - sw; if (l >= r) zw = l; else { zx = sx + sw; zw = r; } }
      else if (sw >= zw * .5 && sh < zh * .5) { const t = sy - zy, b = zy + zh - sy - sh; if (t >= b) zh = t; else { zy = sy + sh; zh = b; } }
    }
    const vert = zh > zw * 1.6, len = vert ? zh : zw, thick = vert ? zw : zh;
    const size = plot ? .8 : Math.min(1.2, len * .9 / (z.n.length * .56), thick * .4), cx = zx + zw / 2, cy = zy + zh / 2 + (z.k === 'govt' ? -5.0 : 0);
    if (size >= .34 && z.k !== 'govt') {
      if (z.no) s += '<circle cx="' + cx + '" cy="' + (cy - 1.45) + '" r=".85" fill="#C84F00"/>' + T(cx, cy - 1.45, z.no, 1.05, '#fff');
      s += T(cx, cy + (z.no ? .15 : 0), z.n, size, k[1], vert ? ' transform="rotate(-90 ' + cx + ' ' + cy + ')"' : '');
    }
    s += '</g>';
  });
  const gv = zById.GOV; if (gv) s += T(gv.x + gv.w / 2, gv.y + gv.h / 2, gv.n, .78, '#5a3200', ' pointer-events="none" paint-order="stroke" stroke="#fbf3e8" stroke-width=".22"');
  D.columns.forEach(c => { s += R(c[0], c[1], c[2] - c[0], c[3] - c[1], '#6f747d'); });
  booths.forEach(b => {
    const pk = PK[b.p], booked = b.status === 'confirmed', held = b.status === 'held';
    s += '<g class="pb" data-b="' + b.c + '" data-k="' + b.p + '" tabindex="0" role="button" aria-label="' + esc(b.c + ', ' + pk.name + (booked ? ', booked' : b.h3 ? ', Hall 3, booking opens in Phase 3' : '')) + '">' +
      R(b.x + .05, b.y + .05, b.w - .1, b.h - .1, booked ? '#a3a8b3' : pk.color, ' rx=".12"' + (held ? ' stroke="#14161b" stroke-width=".1" stroke-dasharray=".3 .2"' : '') + (b.h3 ? ' fill-opacity=".72"' : '')) +
      T(b.x + b.w / 2, b.y + b.h / 2, b.c, b.p === 'mega' ? 1.1 : (Math.min(b.w, b.h) < 2 ? .36 : .52), pk.light || booked ? '#14161b' : '#fff') + '</g>';
  });
  D.foyerDoors.forEach(d => { const m = (d[0] + d[1]) / 2; s += '<path d="M' + (FW - 1.9) + ' ' + (m - .5) + 'L' + (FW - .5) + ' ' + m + 'L' + (FW - 1.9) + ' ' + (m + .5) + 'z" fill="#C84F00"/>'; });
  if (H3) {
    // Hall 3: its own doors from Foyer 3F, and what the hall is for now
    D.wallDoors.filter(r => r[0] === 0 && r[1] < -12 && r[3] - r[1] > 4).forEach(r => { const m = (r[1] + r[3]) / 2; s += '<path d="M-1.9 ' + (m - .5) + 'L-.5 ' + m + 'L-1.9 ' + (m + .5) + 'z" fill="#2E8B83"/>'; });
    const [tx, tz] = H3.plan.t, [hx, hz] = H3.plan.h2, ink = ' style="fill:var(--pl-ink)"';
    s += '<g pointer-events="none"><text x="' + tx + '" y="' + (tz - 2.6) + '" font-size="3.2" font-weight="800" text-anchor="middle"' + ink + '>Hall 3</text>' +
      '<text x="' + tx + '" y="' + (tz + .6) + '" font-size="1.15" font-weight="700" text-anchor="middle"' + ink + '>Booking opens in Phase 3,</text>' +
      '<text x="' + tx + '" y="' + (tz + 2.2) + '" font-size="1.15" font-weight="700" text-anchor="middle"' + ink + '>from 1 April 2027</text>' +
      '<text x="' + tx + '" y="' + (tz + 4.6) + '" font-size=".95" text-anchor="middle"' + ink + '>Entry from Foyer 3F</text>' +
      '<text x="' + hx + '" y="' + hz + '" font-size="3.2" font-weight="800" text-anchor="middle"' + ink + '>Hall 2</text>' +
      '<text x="' + hx + '" y="' + (hz + 2.8) + '" font-size="1.15" font-weight="700" text-anchor="middle"' + ink + '>Booking open now</text></g>';
  }
  FOY.entry.forEach(p => { s += '<text x="' + p[0] + '" y="' + p[1] + '" font-size=".95" font-weight="700" text-anchor="middle" dominant-baseline="central" style="fill:var(--pl-ink)">Entry</text>'; });
  s += '</svg>';
  const host = el('planin'), pl = el('plan'); host.innerHTML = s; PLAN.svg = host.firstChild;
  const act = t => {
    const g = t.closest && t.closest('[data-b],[data-z]'); if (!g) return;
    if (g.dataset.b) showBooth(byCode[g.dataset.b], false); else showZone(zById[g.dataset.z], false);
  };
  host.addEventListener('click', e => { if (!PLAN.moved) act(e.target); });
  host.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(e.target); } });
  let dr = null;   // drag to move with a mouse; touch scrolls by itself
  pl.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) return; dr = [e.clientX, e.clientY, pl.scrollLeft, pl.scrollTop]; PLAN.moved = false; });
  pl.addEventListener('pointermove', e => { if (!dr) return; const dx = e.clientX - dr[0], dy = e.clientY - dr[1]; if (Math.abs(dx) + Math.abs(dy) > 5) PLAN.moved = true; pl.scrollLeft = dr[2] - dx; pl.scrollTop = dr[3] - dy; });
  window.addEventListener('pointerup', () => { if (dr) { dr = null; setTimeout(() => { PLAN.moved = false; }, 0); } });
  pl.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); planZoom(PLAN.zoom * (e.deltaY < 0 ? 1.2 : 1 / 1.2), e); }, { passive: false });
  el('pz-in').onclick = () => planZoom(PLAN.zoom * 1.5); el('pz-out').onclick = () => planZoom(PLAN.zoom / 1.5); el('pz-fit').onclick = () => planZoom(1);
  el('plegend').innerHTML = ['pod', 'sbo', 'exp', 'inn', 'ent', 'acc', 'flag', 'mega'].concat(PK.cst ? ['cst'] : []).map(k => '<button type="button" data-k="' + k + '" aria-pressed="' + (k === filterKey) + '"><i style="background:' + PK[k].color + '"></i>' + esc(PK[k].name) + '</button>').join('');
  el('plegend').addEventListener('click', e => { const bt = e.target.closest('button'); if (bt) setFilter(bt.dataset.k); });
  const fw = Math.min(pl.clientWidth - 20, (pl.clientHeight - 20) * VB[2] / VB[3]);
  planZoom(SMALL ? clamp((pl.clientHeight - 20) / (fw * VB[3] / VB[2]), 1, 2.4) : 1);
  pl.scrollLeft = 0;
}
function planZoom(z, e) {
  const pl = el('plan'), svg = PLAN.svg; if (!svg) return;
  z = clamp(z, 1, 7);
  const fw = Math.max(200, Math.min(pl.clientWidth - 20, (pl.clientHeight - 20) * VB[2] / VB[3]));
  const r = pl.getBoundingClientRect(), px = e ? e.clientX - r.left : pl.clientWidth / 2, py = e ? e.clientY - r.top : pl.clientHeight / 2;
  const a = svg.getBoundingClientRect(), ux = a.width ? (px - (a.left - r.left)) / a.width : .5, uy = a.height ? (py - (a.top - r.top)) / a.height : .5;
  PLAN.zoom = z; svg.style.width = Math.round(fw * z) + 'px'; svg.style.height = Math.round(fw * z * VB[3] / VB[2]) + 'px';
  const n = svg.getBoundingClientRect();
  pl.scrollLeft += (n.left - r.left) + ux * n.width - px; pl.scrollTop += (n.top - r.top) + uy * n.height - py;
  el('pz-out').disabled = z <= 1; el('pz-in').disabled = z >= 7;
}
function planFocus(x, z) {
  if (!PLAN.svg) return;
  planZoom(Math.max(PLAN.zoom, 2.6));
  const pl = el('plan'), a = PLAN.svg.getBoundingClientRect(), r = pl.getBoundingClientRect();
  pl.scrollLeft += (a.left - r.left) + (x - VB[0]) / VB[2] * a.width - pl.clientWidth / 2; pl.scrollTop += (a.top - r.top) + (z - VB[1]) / VB[3] * a.height - pl.clientHeight / 2;
}
function planSel() {
  if (!PLAN.svg) return;
  PLAN.svg.querySelectorAll('.on').forEach(n => n.classList.remove('on'));
  if (!selected) return;
  const n = PLAN.svg.querySelector(selected.type === 'b' ? '[data-b="' + selected.b.c + '"]' : '[data-z="' + selected.z.id + '"]');
  if (n) n.classList.add('on');
}
function planFilter() {
  if (!PLAN.svg) return;
  const area = areaOf(filterKey);
  PLAN.svg.querySelectorAll('.pb').forEach(n => n.classList.toggle('dim', !!filterKey && (area ? byCode[n.dataset.b].pv !== area : n.dataset.k !== filterKey)));
}

// ------------------------------------------------------------------ a sample picture of each kind of booth, taken inside the model
const SAMPLES = {};
let sampleQ = [], sampleCam = null, sampleTick = 0;
function sampleStart() {
  sampleCam = new THREE.PerspectiveCamera(46, 4 / 3, .1, 300);
  sampleQ = ['pod', 'sbo', 'exp', 'inn', 'ent', 'acc', 'flag', 'mega'].map(k => {
    return { k, b: samplePick(k) || booths.find(b => b.p === k) };
  }).filter(q => q.b);
}
function sampleStep() {
  const q = sampleQ.shift(); if (!q) return;
  const url = sampleShot(q, 560, 420, .84);
  if (!url) { sampleQ = []; return; }
  SAMPLES[q.k] = url;
  document.querySelectorAll('img[data-smp="' + q.k + '"]').forEach(im => { im.src = SAMPLES[q.k]; });
}
// One kind of booth, photographed inside the model at W x H. The website's sample pictures
// (public/images/booths, made with ?debug: window.__w.sample) are taken the same way.
function sampleShot(q, W, H, quality) {
  if (!sampleCam) sampleStart();
  // q.view = [camera, target]: a picture from any point (?debug only, to check the crowd and the rooms)
  if (q.view) { sampleCam.position.set(q.view[0][0], q.view[0][1], q.view[0][2]); sampleCam.lookAt(q.view[1][0], q.view[1][1], q.view[1][2]); }
  else {
  // from above head height and a little to the open side, so the whole booth shows
  const b = q.b, mega = b.p === 'mega', n = SIDES[b.fr], cx = b.x + b.w / 2, cz = b.y + b.h / 2, fl = n[0] ? b.h : b.w;
  let r = [n[2], 0, -n[0]];
  const letter = v => v[0] > 0 ? 'E' : v[0] < 0 ? 'W' : v[2] > 0 ? 'S' : 'N';
  if (!b.op.includes(letter(r)) && b.op.includes(letter([-r[0], 0, -r[2]]))) r = [-r[0], 0, -r[2]];
  if (mega) { const m = SIDES[b.isl ? 'W' : b.fr]; sampleCam.position.set(Math.max(1, cx + m[0] * 7.2 + m[2] * 8), 7.6, cz + m[2] * 7.2 + Math.abs(m[0]) * 8); sampleCam.lookAt(cx, 1.8, cz); }
  else {
    const dc = Math.max(4.4, fl * 1.5 + 1.7) * (q.dk || 1);
    sampleCam.position.set(cx + n[0] * dc * .87 + r[0] * dc * .5, 3.15 + fl * .12, cz + n[2] * dc * .87 + r[2] * dc * .5);
    sampleCam.lookAt(cx, 1.25, cz);
  }
  }
  // A big picture (the website's samples) is rendered at its own size, then the view is put back.
  const big = W > renderer.domElement.width, old = big ? [renderer.domElement.width, renderer.domElement.height, renderer.getPixelRatio()] : null;
  if (big) { renderer.setPixelRatio(1); renderer.setSize(W, H, false); }
  const cvs = renderer.domElement, a = cvs.width / cvs.height;
  sampleCam.aspect = a; sampleCam.fov = a >= 4 / 3 ? 46 : 2 * Math.atan(Math.tan(23 * Math.PI / 180) * (4 / 3) / a) * 180 / Math.PI; sampleCam.updateProjectionMatrix();
  const hid = [selBox, selEdges, pin, hoverEdges, filterMesh].concat(banners).filter(o => o && o.visible);
  hid.forEach(o => { o.visible = false; });
  renderer.render(scene, sampleCam);
  hid.forEach(o => { o.visible = true; });
  const [c, g] = cv(W, H);
  let sw = cvs.width, sh = cvs.height; if (a > W / H) sw = sh * W / H; else sh = sw * H / W;
  g.drawImage(cvs, (cvs.width - sw) / 2, (cvs.height - sh) / 2, sw, sh, 0, 0, W, H);
  if (big) { renderer.setPixelRatio(old[2]); renderer.setSize(old[0] / old[2], old[1] / old[2], false); }
  try { return c.toDataURL('image/jpeg', quality || .84); } catch (e) { return ''; }
}

// ------------------------------------------------------------------ music, only when the visitor turns it on
const SND = { ctx: null, on: false, out: null, bus: null, timer: 0 };
// the day's music: a light jazz trio, swung at 96 beats a minute and made in the browser like the DJ set (no
// recording to load). Walking bass, ride cymbal and brushes, and an electric piano that comps the chords and
// plays a few phrases of its own, over Dm9, G13, Cmaj9, Am9, Dm9, G13, Em9 and A7 in an 8-bar loop.
const JZ = { timer: 0, step: 0, t0: 0, bpm: 96, mel: 74, line: null, comp: null, phrase: false };
const MAJ = [0, 2, 4, 5, 7, 9, 11];
const JZ_BARS = [
  { r: 38, ct: [38, 41, 45, 48], v: [53, 57, 60, 64], sc: MAJ, mt: [2, 5, 9, 0, 4] },
  { r: 43, ct: [43, 47, 50, 41], v: [53, 57, 59, 64], sc: MAJ, mt: [7, 11, 2, 5, 4] },
  { r: 36, ct: [36, 40, 43, 47], v: [52, 55, 59, 62], sc: MAJ, mt: [0, 4, 7, 11, 2] },
  { r: 45, ct: [45, 48, 40, 43], v: [55, 59, 60, 64], sc: MAJ, mt: [9, 0, 4, 7, 11] },
  { r: 38, ct: [38, 41, 45, 48], v: [53, 57, 60, 64], sc: MAJ, mt: [2, 5, 9, 0, 4] },
  { r: 43, ct: [43, 47, 50, 41], v: [53, 57, 59, 64], sc: MAJ, mt: [7, 11, 2, 5, 4] },
  { r: 40, ct: [40, 43, 47, 50], v: [55, 59, 62, 66], sc: [4, 6, 7, 9, 11, 0, 2], mt: [4, 7, 11, 2, 6] },
  { r: 45, ct: [45, 49, 52, 43], v: [55, 58, 61, 65], sc: [9, 10, 1, 2, 4, 5, 7], mt: [9, 1, 7, 10, 5] }
];
const JZ_COMP = [[0, 3], [1, 4], [2, 5], [0, 4], [3, 6], [1, 5], [0, 3, 6]];   // eighth-note steps in the bar
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
const any = a => a[Math.floor(Math.random() * a.length)];
function jzNodes() {
  const c = SND.ctx;
  if (SND.jz) return;
  const comp = c.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3; comp.attack.value = .01; comp.release.value = .25;
  const jz = SND.jz = c.createGain(); jz.gain.value = .9; jz.connect(comp); comp.connect(SND.out);
  const room = SND.room = c.createGain(), dl = c.createDelay(1), fb = c.createGain();   // a little room on the piano
  dl.delayTime.value = .17; fb.gain.value = .2; room.gain.value = .22; room.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(jz);
  const n = c.createBuffer(1, c.sampleRate, c.sampleRate), a = n.getChannelData(0);
  for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
  JZ.noise = n;
}
function jzNoise(t, dur, gain, type, freq, q, att) {
  const c = SND.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = JZ.noise; f.type = type; f.frequency.value = freq; f.Q.value = q || .7;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + (att || .003)); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  s.connect(f); f.connect(g); g.connect(SND.jz); s.start(t, Math.random() * .5); s.stop(t + dur + .02);
}
function jzBass(t, m, dur) {   // an upright bass: a round note that fades like a plucked string
  const c = SND.ctx, o = c.createOscillator(), o2 = c.createOscillator(), lp = c.createBiquadFilter(), g = c.createGain();
  o.type = 'sine'; o2.type = 'triangle'; o.frequency.value = o2.frequency.value = hz(m); o2.detune.value = 3;
  lp.type = 'lowpass'; lp.frequency.value = 900;
  const g2 = c.createGain(); g2.gain.value = .55;   // the triangle's overtones let a phone or laptop speaker carry the bass
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.3, t + .008); g.gain.exponentialRampToValueAtTime(.09, t + .18); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g); g.connect(SND.jz);
  o.start(t); o2.start(t); o.stop(t + dur + .05); o2.stop(t + dur + .05);
}
function jzKeys(t, m, dur, gain) {   // an electric piano: a sine with a bell-like attack that softens
  const c = SND.ctx, f = hz(m), o = c.createOscillator(), md = c.createOscillator(), mg = c.createGain(), g = c.createGain();
  o.type = 'sine'; o.frequency.value = f; md.type = 'sine'; md.frequency.value = f;
  mg.gain.setValueAtTime(f * 1.6, t); mg.gain.exponentialRampToValueAtTime(f * .08, t + .35);
  md.connect(mg); mg.connect(o.frequency);
  const d1 = Math.min(.5, dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .006); g.gain.exponentialRampToValueAtTime(gain * .35, t + d1);
  if (dur > d1) g.gain.setValueAtTime(gain * .35, t + dur);
  g.gain.exponentialRampToValueAtTime(.001, t + dur + .3);
  o.connect(g); g.connect(SND.jz); g.connect(SND.room);
  o.start(t); md.start(t); o.stop(t + dur + .35); md.stop(t + dur + .35);
}
function jzWalk(bar) {   // four notes a bar: the root, two chord tones, and a half step into the next root
  const b = JZ_BARS[bar % 8], nx = JZ_BARS[(bar + 1) % 8].r;
  const two = any(b.ct.slice(1)), three = any(b.ct.filter(m => m !== two));
  let appr = nx + (Math.random() < .5 ? 1 : -1);
  if (appr === three) appr = nx + 7 > 50 ? nx - 5 : nx + 7;
  return [b.r, two, three, appr].map(m => (m < 33 ? m + 12 : m > 52 ? m - 12 : m));
}
function jzNote(b, strong) {   // the tune moves by step through the scale, and lands on a chord tone on the beat
  const pcs = strong ? b.mt : b.sc, cands = [];
  for (let m = 67; m <= 81; m++) if (pcs.includes(((m % 12) + 12) % 12)) cands.push(m);
  const near = cands.filter(m => m !== JZ.mel && Math.abs(m - JZ.mel) <= (strong ? 4 : 3));
  const pull = JZ.mel > 77 ? -1 : JZ.mel < 70 ? 1 : 0;
  const pool = near.filter(m => !pull || Math.sign(m - JZ.mel) === pull);
  JZ.mel = any(pool.length ? pool : near.length ? near : cands);
  return JZ.mel;
}
function jzStep(i, t) {
  const s = i % 8, bar = Math.floor(i / 8), b = JZ_BARS[bar % 8], beat = 60 / JZ.bpm, on = s % 2 === 0;
  if (s === 0) {
    JZ.line = jzWalk(bar); JZ.comp = any(JZ_COMP);
    const pass = Math.floor(bar / 8);   // the piano answers itself: two bars of tune, two bars of rest
    JZ.phrase = pass > 0 && ((bar % 4 < 2) === (pass % 2 === 1));
  }
  if (on) jzBass(t, JZ.line[s / 2], beat * .95);
  // ride: ding, ding-a, ding, ding-a; the hi-hat closes on 2 and 4 with a brush on the snare
  if (on) jzNoise(t, .55, s === 2 || s === 6 ? .075 : .058, 'bandpass', 7600, 1.6);
  if (s === 3 || s === 7) jzNoise(t, .3, .045, 'bandpass', 7600, 1.6);
  if (s === 2 || s === 6) { jzNoise(t, .06, .045, 'highpass', 7000); jzNoise(t, .22, .03, 'bandpass', 2200, .6, .03); }
  if (!on && Math.random() < .12) jzNoise(t, .12, .014, 'bandpass', 1900, .7);
  if (JZ.comp.includes(s)) b.v.forEach((m, k) => jzKeys(t + k * .008, m, on ? beat * .8 : beat * .3, .05));
  if (JZ.phrase && Math.random() < (on ? .72 : .6)) {
    const last = bar % 2 === 1 && s >= 4;
    if (!(last && s > 4)) jzKeys(t, jzNote(b, on), last ? beat * 1.4 : on ? beat * .5 : beat * .28, .09);
  }
}
function jzAt(i) { return JZ.t0 + Math.floor(i / 2) * 60 / JZ.bpm + (i % 2 ? .64 * 60 / JZ.bpm : 0); }   // swung eighths
function jzTick() {
  const c = SND.ctx;
  if (!c || c.state !== 'running') return;
  while (jzAt(JZ.step) < c.currentTime) JZ.step++;   // back from a hidden tab: skip, keep the count
  while (jzAt(JZ.step) < c.currentTime + .3) { jzStep(JZ.step, jzAt(JZ.step)); JZ.step++; }
}
function jzStart() {
  jzNodes();
  JZ.step = 0; JZ.t0 = SND.ctx.currentTime + .1; JZ.mel = 74;
  clearInterval(JZ.timer); JZ.timer = setInterval(jzTick, 25); jzTick();
}
// the DJ's set for the evening: a soft house groove at 122 beats a minute, made in the browser (no recording to
// load). Kick, claps, hats, an off-beat bass and pumping chords over A minor, F, C and G, in a 32-bar loop.
const DJ = { noise: null, timer: 0, step: 0, next: 0 };
const DJ_BASS = [110, 87.31, 130.81, 98];
const DJ_PAD = [[220, 261.63, 329.63], [174.61, 220, 261.63], [196, 261.63, 329.63], [196, 246.94, 293.66]];
const DJ_ARP = [0, 3, 6, 8, 11, 14];
function djNodes() {
  const c = SND.ctx;
  if (SND.dj) return;
  const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; comp.attack.value = .004; comp.release.value = .2;
  const dj = SND.dj = c.createGain(); dj.gain.value = .8; dj.connect(comp); comp.connect(SND.out);
  const pad = SND.pad = c.createGain(), lp = c.createBiquadFilter(); pad.gain.value = 1; lp.type = 'lowpass'; lp.frequency.value = 1400; lp.Q.value = .6; pad.connect(lp); lp.connect(dj);
  const dl = c.createDelay(1), fb = c.createGain(), ech = SND.echo = c.createGain();
  dl.delayTime.value = 60 / EV.bpm * .75; fb.gain.value = .3; ech.gain.value = .5; ech.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(dj);
  const n = c.createBuffer(1, c.sampleRate, c.sampleRate), a = n.getChannelData(0);
  for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
  DJ.noise = n;
}
function djKick(t) {
  const c = SND.ctx, o = c.createOscillator(), g = c.createGain();
  o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(46, t + .12);
  g.gain.setValueAtTime(.9, t); g.gain.exponentialRampToValueAtTime(.001, t + .36);
  o.connect(g); g.connect(SND.dj); o.start(t); o.stop(t + .4);
}
function djNoise(t, dur, gain, type, freq, q) {
  const c = SND.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = DJ.noise; f.type = type; f.frequency.value = freq; f.Q.value = q || .7;
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  s.connect(f); f.connect(g); g.connect(SND.dj); s.start(t, Math.random() * .5); s.stop(t + dur + .02);
}
function djTone(t, fr, dur, gain, type, dest, cut) {
  const c = SND.ctx, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = fr;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  let n = o; if (cut) { const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = cut; o.connect(lp); n = lp; }
  n.connect(g); g.connect(dest || SND.dj); o.start(t); o.stop(t + dur + .05);
}
function djStep(i, t) {
  const s = i % 16, bar = Math.floor(i / 16), part = bar % 32, ch = bar % 4, beat = 60 / EV.bpm;
  const kick = part < 24 || part >= 28, full = part >= 4, arp = part >= 16;
  if (kick && s % 4 === 0) djKick(t);
  if (full && kick && (s === 4 || s === 12)) { djNoise(t, .16, .32, 'bandpass', 1400, .9); djNoise(t + .012, .12, .2, 'bandpass', 1700, .9); }
  if (s % 4 === 2) djNoise(t, .13, part < 24 || part >= 28 ? .09 : .05, 'highpass', 6500);
  else if (s % 2 === 1) djNoise(t, .035, .045, 'highpass', 8500);
  if (kick && s % 4 === 2) djTone(t, DJ_BASS[ch], .2, .2, 'sawtooth', null, 520);
  if (full && s === 0) {
    DJ_PAD[ch].forEach(fr => [-6, 6].forEach(dt => { const c = SND.ctx, o = c.createOscillator(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.value = fr; o.detune.value = dt;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.028, t + .25); g.gain.setValueAtTime(.028, t + beat * 3.6); g.gain.linearRampToValueAtTime(0, t + beat * 4);
      o.connect(g); g.connect(SND.pad); o.start(t); o.stop(t + beat * 4 + .05); }));
  }
  if (full && kick && s % 4 === 0) { const p = SND.pad.gain; p.setValueAtTime(.25, t); p.linearRampToValueAtTime(1, t + beat * .55); }
  if (arp && DJ_ARP.includes(s)) { const notes = DJ_PAD[ch], fr = notes[(DJ_ARP.indexOf(s) + bar) % notes.length] * 2; djTone(t, fr, .16, .05, 'triangle', SND.echo); djTone(t, fr, .16, .04, 'triangle'); }
}
function djTick() {
  const c = SND.ctx, sp = 60 / EV.bpm / 4;
  if (!c || c.state !== 'running') return;
  while (DJ.next < c.currentTime) { DJ.next += sp; DJ.step++; }   // back from a hidden tab: skip, keep the count
  while (DJ.next < c.currentTime + .12) { djStep(DJ.step, DJ.next); DJ.step++; DJ.next += sp; }
}
function djStart() {
  djNodes();
  DJ.step = 0; DJ.next = SND.ctx.currentTime + .1; SND.t0 = DJ.next;
  clearInterval(DJ.timer); DJ.timer = setInterval(djTick, 25); djTick();
}
function sndSet(on) {
  const AC = window.AudioContext || window.webkitAudioContext, bt = el('snd');
  if (!AC) { bt.hidden = true; return; }
  if (on && !SND.ctx) {
    const ctx = SND.ctx = new AC(), out = SND.out = ctx.createGain(), lp = SND.bus = ctx.createBiquadFilter(), dl = ctx.createDelay(1), fb = ctx.createGain();
    out.gain.value = 0; lp.type = 'lowpass'; lp.frequency.value = 1300; lp.Q.value = .3; dl.delayTime.value = .42; fb.gain.value = .3;
    lp.connect(out); lp.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(out); out.connect(ctx.destination);
  }
  SND.on = on; clearInterval(JZ.timer); clearInterval(DJ.timer);
  bt.setAttribute('aria-pressed', on ? 'true' : 'false'); bt.textContent = (EVE ? 'DJ music ' : 'Music ') + (on ? 'on' : 'off');
  if (!SND.ctx) return;
  const g = SND.out.gain, t = SND.ctx.currentTime;
  g.cancelScheduledValues(t); g.setValueAtTime(g.value, t);
  if (on) { count('music'); SND.ctx.resume(); g.linearRampToValueAtTime(EVE ? .55 : .7, t + (EVE ? .4 : 1.2)); if (EVE) djStart(); else jzStart(); }
  else { g.linearRampToValueAtTime(0, t + .6); setTimeout(() => { if (!SND.on) SND.ctx.suspend(); }, 900); }
}
el('snd').onclick = () => sndSet(!SND.on);
document.addEventListener('visibilitychange', () => { if (SND.on && SND.ctx) { if (document.hidden) SND.ctx.suspend(); else SND.ctx.resume(); } });

// ------------------------------------------------------------------ panel
const panel = el('panel'), pbody = el('pbody');
// the drawing of each kind of booth, from above and from the aisle, with every size (scripts/delhi-floor/gen-booth-samples.py)
const PLAN_SLUG = { pod: 'startup-pod', sbo: 'startup-booth', exp: 'explorer-booth', inn: 'innovator-booth', ent: 'enterprise-booth', acc: 'accelerator-booth', flag: 'flagship-pavilion', mega: 'mega-pavilion' };
function planUrl(b) { return PLAN_SLUG[b.p] ? BASE + '/images/booths/' + PLAN_SLUG[b.p] + '-2d.svg' : ''; }
// A booth is booked by its size, never by its number (the organiser, 12 Dec 2026): the venue's
// vendor fine-tunes the layout, so numbers and places are fixed only with the final layout.
function applyUrl(b) { return BASE + '/delhi-exhibit?booth=' + encodeURIComponent(PK[b.p].name) + '&source=3d#apply'; }
function sidesText(b) { return b.o === 4 ? 'Island, open on all 4 sides' : b.o === 3 ? 'Open on 3 sides' : b.o === 2 ? 'Corner, open on 2 sides' : 'Open on 1 side'; }
function showBooth(b, fly) {
  if (!(selected && selected.type === 'b' && selected.b === b)) { count('booth'); count('booth_' + b.p); }
  selected = { type: 'b', b };
  const pk = PK[b.p], booked = b.status === 'confirmed', held = b.status === 'held';
  if (b.h3) return showHall3(b, fly, pk);
  const st = booked ? 'Booked' + (b.company ? ' by ' + b.company : '') : held ? 'Not available just now' : 'Available';
  pbody.innerHTML = '<div class="p-code">' + esc(b.c) + '</div><div class="p-kind"><i style="background:' + pk.color + '"></i>' + esc(pk.name) + '</div>' +
    (SAMPLES[b.p] ? '<img class="p-img" data-smp="' + b.p + '" width="560" height="420" alt="A sample ' + esc(pk.name) + ' as built in the 3D model" src="' + SAMPLES[b.p] + '">' : '') +
    '<dl><dt>Size</dt><dd>' + sizeLine(...frontDepth(b)) + '</dd>' +
    '<dt>Frontage</dt><dd>' + sidesText(b) + '</dd><dt>Area</dt><dd>' + esc(b.pv) + '</dd>' +
    '<dt>Includes</dt><dd>' + (pk.kit ? esc(pk.kit) + ', ' : '') + pk.passes + ' exhibitor pass' + (pk.passes > 1 ? 'es' : '') + (pk.tk ? ', ' + esc(pk.tk) : pk.talk ? ', a ' + pk.talk + '-minute Innovation Talk' : '') + '</dd>' +
    (SHOW_PRICE ? '<dt>Price</dt><dd>' + inr(pk.price) + ' + GST</dd>' : '') +
    '<dt>Status</dt><dd class="' + (booked || held ? 'st-x' : 'st-ok') + '">' + esc(st) + '</dd></dl>' +
    (b.col ? '<p class="p-note">A 1.2 m column stands at the back of this booth.</p>' : '') +
    (planUrl(b) ? '<p class="p-note"><a target="_blank" rel="noopener" href="' + esc(planUrl(b)) + '">See the plan with sizes</a></p>' : '') +
    (booked ? '' : '<a class="btn" target="_blank" rel="noopener" href="' + esc(applyUrl(b)) + '">Apply for this size</a>') +
    '<div class="p-row">' + (NO3D ? '' : '<button type="button" id="p-walk">' + (mode === 'plan' ? 'See it in 3D' : 'Walk to it') + '</button>') + '<button type="button" id="p-copy">Copy link</button></div>' +
    '<p class="p-hint">You book a booth size. Booth numbers and places are fixed with the venue\'s final layout and can change until then. We review every application and reply within 2 working days.</p>';
  panel.hidden = false;
  if (el('p-walk')) el('p-walk').onclick = () => { if (mode === 'plan') { setMode('explore', true, true); flyToBooth(b); showBooth(b, false); } else walkToBooth(b); };
  el('p-copy').onclick = e => copyLink(b.c, e.currentTarget);
  if (selBox) {
    placeBox(selBox, b.x, b.y, b.w, b.h, 3.1); placeBox(selEdges, b.x, b.y, b.w, b.h, 3.1);
    pin.visible = true; pin.position.set(b.x + b.w / 2, b.p === 'mega' ? 6.6 : 4.4, b.y + b.h / 2);
  }
  setHash(b.c); planSel();
  if (fly) { if (mode === 'plan') planFocus(b.x + b.w / 2, b.y + b.h / 2); else flyToBooth(b); }
}
// A booth or stand in Hall 3: shown, not sold yet. Hall 3 opens for booking in Phase 3, from 1 April 2027
// (the organiser, 20 Dec 2026: sell Hall 2 first, show the whole floor).
function showHall3(b, fly, pk) {
  const a = b.w * b.h, ps = b.ps || pk.passes, tk = b.tk || pk.talk, same = b.p === 'cst' ? 'undecided' : encodeURIComponent(pk.name);
  pbody.innerHTML = '<div class="p-code">' + esc(b.c) + '</div><div class="p-kind"><i style="background:' + pk.color + '"></i>' + esc(pk.name) + ', Hall 3</div>' +
    (b.p !== 'cst' && SAMPLES[b.p] ? '<img class="p-img" data-smp="' + b.p + '" width="560" height="420" alt="A sample ' + esc(pk.name) + ' as built in the 3D model" src="' + SAMPLES[b.p] + '">' : '') +
    '<dl><dt>Size</dt><dd>' + sizeLine(...frontDepth(b)) + '</dd>' +
    '<dt>Frontage</dt><dd>' + sidesText(b) + '</dd><dt>Area</dt><dd>' + esc(b.pv) + '</dd>' +
    '<dt>Includes</dt><dd>' + (pk.kit ? esc(pk.kit) + ', ' : '') + ps + ' exhibitor passes' + (tk ? ', a ' + tk + '-minute Innovation Talk' : '') + '</dd>' +
    '<dt>Status</dt><dd>Booking opens in Phase 3, from 1 April 2027</dd></dl>' +
    (b.p === 'cst' ? '<p class="p-note">A custom stand is priced by its area. Stands side by side can be joined into one.</p>' : '') +
    (b.col ? '<p class="p-note">A 1.2 m column stands at the back of this stand.</p>' : '') +
    '<a class="btn" target="_blank" rel="noopener" href="' + esc(BASE + '/delhi-exhibit?booth=' + same + '&source=3d-hall3#apply') + '">' + (b.p === 'cst' ? 'Book a booth in Hall 2 now' : 'Book this size in Hall 2 now') + '</a>' +
    '<div class="p-row">' + (NO3D ? '' : '<button type="button" id="p-walk">' + (mode === 'plan' ? 'See it in 3D' : 'Walk to it') + '</button>') + '<button type="button" id="p-copy">Copy link</button></div>' +
    '<p class="p-hint">Hall 3 opens through the partition from Hall 2, so the two halls are one floor. Its booths and stands are booked from Phase 3, once Hall 2 is filling. Every size in Hall 2 can be booked today.</p>';
  void a;
  panel.hidden = false;
  if (el('p-walk')) el('p-walk').onclick = () => { if (mode === 'plan') { setMode('explore', true, true); flyToBooth(b); showBooth(b, false); } else walkToBooth(b); };
  el('p-copy').onclick = e => copyLink(b.c, e.currentTarget);
  if (selBox) {
    placeBox(selBox, b.x, b.y, b.w, b.h, 3.1); placeBox(selEdges, b.x, b.y, b.w, b.h, 3.1);
    pin.visible = true; pin.position.set(b.x + b.w / 2, 4.4, b.y + b.h / 2);
  }
  setHash(b.c); planSel();
  if (fly) { if (mode === 'plan') planFocus(b.x + b.w / 2, b.y + b.h / 2); else flyToBooth(b); }
}
function showZone(z, fly) {
  selected = { type: 'z', z };
  pbody.innerHTML = '<div class="p-code">' + esc(z.n) + '</div><div class="p-kind">' + (z.no ? '<b class="no">' + z.no + '</b>Conference hall ' + z.no + ' of 4' : '') + (z.cap ? (z.no ? ', ' : '') + esc(z.cap) : '') + '</div>' +
    '<dl><dt>Size</dt><dd>' + sizeLine(...roomSize(z)) + '</dd></dl><p>' + esc(z.d) + '</p>' +
    '<div class="p-row"><button type="button" id="p-copy">Copy link</button></div>';
  panel.hidden = false;
  el('p-copy').onclick = e => copyLink(z.id, e.currentTarget);
  if (selBox) { placeBox(selBox, z.x, z.y, z.w, z.h, z.k === 'hall' ? 4.2 : 3.3); placeBox(selEdges, z.x, z.y, z.w, z.h, z.k === 'hall' ? 4.2 : 3.3); pin.visible = false; }
  setHash(z.id); planSel();
  if (fly && mode === 'plan') planFocus(z.x + z.w / 2, z.y + z.h / 2);
  else if (fly) flyTo([z.x + z.w / 2, 16, z.y + z.h + 12], [z.x + z.w / 2, 0, z.y + z.h / 2]);
}
function closePanel() { panel.hidden = true; selected = null; if (selBox) selBox.visible = selEdges.visible = pin.visible = false; setHash(''); planSel(); }
// an Apply button on the card or on the page
document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href*="delhi-exhibit"]'); if (a) { count(pbody.contains(a) ? 'apply' : 'apply_page'); sendUse(); } });
el('pclose').onclick = closePanel;
function setHash(h) { try { history.replaceState(null, '', h ? '#' + h : location.pathname + location.search); } catch (e) { /* frames may refuse */ } }
async function copyLink(code, btn) {
  const url = (onSite ? location.origin + location.pathname : location.href.split('#')[0]) + '#' + code;
  try { await navigator.clipboard.writeText(url); btn.textContent = 'Link copied'; count('copy'); } catch (e) { btn.textContent = 'Copy failed'; }
  setTimeout(() => { btn.textContent = 'Copy link'; }, 2200);
}

// ------------------------------------------------------------------ camera: tour, explore, walk
let mode = 'tour', flight = null;
const look = { yaw: 0, pitch: 0 };
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
function flyTo(p, t, done, dur) {
  const p0 = camera.position.clone(), t0 = camTarget.clone(), p1 = new THREE.Vector3(...p), t1 = new THREE.Vector3(...t);
  const d = p0.distanceTo(p1);
  if (RM || d < .05) { camera.position.copy(p1); camTarget.copy(t1); camera.lookAt(camTarget); if (done) done(); return; }
  const mid = p0.clone().lerp(p1, .5);
  if (Math.min(p0.y, p1.y) < 5 && d > 12) mid.y = Math.max(mid.y, Math.min(32, 9 + d * .3));
  flight = { c: new THREE.CatmullRomCurve3([p0, mid, p1]), a: t0, b: t1, s: performance.now(), d: dur || clamp(d / 13, 1.6, 5) * 1000, done };
  controls.enabled = false;
}
function updateFlight(now) {
  if (!flight) return;
  const k = clamp((now - flight.s) / flight.d, 0, 1), e = ease(k);
  camera.position.copy(flight.c.getPoint(e)); camTarget.lerpVectors(flight.a, flight.b, e); camera.lookAt(camTarget);
  if (k >= 1) { const f = flight; flight = null; if (mode === 'explore') { controls.target.copy(camTarget); controls.enabled = true; } if (mode === 'walk') syncLook(); if (f.done) f.done(); }
}
function syncLook() { const d = camTarget.clone().sub(camera.position); look.yaw = Math.atan2(d.z, d.x); look.pitch = Math.atan2(d.y, Math.hypot(d.x, d.z)); }

// Hall 2, and Hall 3 at z < 0 (gen.py turns the plan so the foyer is at x < 0). No seat counts and no booth count here: the page is public.
const STOPS = [
  { t: 'Delhi 2027 at Bharat Mandapam', p: 'Halls 2 and 3 on the first floor, opened into one floor: booths of every size, four conference halls, a VIP Lounge with its own meeting room, a café, and an open Innovation Stage in Hall 3. 28 and 29 July 2027.', c: [6, 60, 100], g: [30, 0, 35] },
  { t: 'Registration in the foyer', p: 'The registration counters face the doors into the hall. Visitors collect their badges here, and volunteers scan each pass at the doors.', c: [-3.4, 3.4, 42], g: [-14, 1.4, 30] },
  { t: 'Mega Pavilions on the entrance avenue', p: 'The first thing visitors see through the doors: Mega Pavilions, 7.7 × 7 m, open on all four sides.', c: [1.2, EYE, 21.2], g: [9.5, 1.9, 24.2] },
  { t: 'Government AI Showcase', p: 'Government pavilions face the foyer doors, on the path of everyone who walks in.', c: [0.6, 9, 40], g: [10, 0, 38] },
  { t: 'The cross avenues', p: 'Two cross avenues run the width of the hall. The café opens onto both, and the main hall’s doors are a few steps from the upper one.', c: [38.5, EYE, 2.5], g: [38.5, 1.7, 40] },
  { t: 'Homi J. Bhabha Hall', p: 'Conference hall 1, the main hall: keynotes and panels on an 8.5 m stage with an LED wall.', c: [36, 15, 38.75], g: [53, 0, 38.75] },
  { t: 'Kalam, Raman and Aryabhata', p: 'Conference halls 2, 3 and 4 each have a block of their own, away from the main hall and from each other, so no session hears another. Kalam is at the top of the hall; Raman and Aryabhata are between the cross avenues.', c: [41, 14, 11], g: [58, 0, 24] },
  { t: 'VIP Lounge', p: 'For VIP Pass holders, hosted buyers and speakers, and where they hold their meetings. Across the top aisle from the lift lobby.', c: [44, 12, 66], g: [56, 0, 54] },
  { t: 'The meeting room', p: 'It opens off the VIP Lounge: numbered tables of four for the meetings booked in the app.', c: [40, 9, 62], g: [47, 0, 54] },
  { t: 'Café and networking', p: 'Breakfast, lunch, tea and standing networking in the middle of the hall, between the two cross avenues.', c: [15, 10, 48], g: [29.5, 0, 38] },
  { t: 'Startup Pavilion', p: 'Two ways in for a startup: a walled Startup Booth, 1.5 × 1.5 m, or an open Startup Pod with a branded panel, a screen, a desk and two stools.', c: [16.5, 7, 12.5], g: [27, 0, 23.5] },
  { t: 'Global Pavilion', p: 'Rows of booths for companies and delegations from outside India, round Aryabhata Theatre and beside the Startup Pavilion.', c: [27, 14, -5], g: [27, 0, 11] },
  { t: 'Generative AI & Agents', p: 'Accelerator, Flagship, Innovator and Explorer booths round Raman Theatre, between the café and the far wall.', c: [27, 13, 74], g: [27, 0, 54] },
  { t: 'Cloud, Compute & Chips', p: 'Booths for infrastructure, cloud and chip companies, below Kalam Theatre on the conference side of the hall.', c: [50, 14, -5], g: [50, 0, 11] },
  { t: 'Hall 3, through the partition', p: 'The partition between the halls is opened, so Hall 3 is part of the same floor: large custom stands, an open Innovation Stage and a coffee point. Its booths and stands open for booking in Phase 3, from 1 April 2027.', c: [-6, 48, -36], g: [36, 0, -35] },
  { t: 'Choose your booth size', p: 'Tap any booth to see its size, what it includes and how to apply. Or walk the floor yourself.', c: [8, 72, 100], g: [30, 0, 35] },
];
if (EVE) STOPS.splice(0, STOPS.length, ...EVE_STOPS);
const tour = { i: 0, playing: !RM, until: Infinity, arrived: 0, base: null };
function goStop(i, instant) {
  tour.i = clamp(i, 0, STOPS.length - 1);
  const s = STOPS[tour.i];
  el('cap-n').textContent = (tour.i + 1) + ' / ' + STOPS.length;
  el('cap-t').textContent = s.t; el('cap-p').textContent = s.p;
  tour.until = Infinity; tour.base = null;
  tip.hidden = true; if (hoverEdges) hoverEdges.visible = false;
  const arrive = () => { tour.arrived = performance.now(); tour.until = tour.arrived + (tour.i === 0 ? 5200 : 6800); tour.base = camera.position.clone(); };
  if (instant) { camera.position.set(...s.c); camTarget.set(...s.g); camera.lookAt(camTarget); arrive(); }
  else flyTo(s.c, s.g, arrive);
  updatePlay();
}
function updateTour(now) {
  if (flight || !tour.base) return;
  if (!RM) {
    const a = Math.sin((now - tour.arrived) / 5200) * .06;
    const v = tour.base.clone().sub(camTarget); v.applyAxisAngle(new THREE.Vector3(0, 1, 0), a);
    camera.position.copy(camTarget).add(v); camera.lookAt(camTarget);
  }
  if (tour.playing && now > tour.until) {
    if (tour.i < STOPS.length - 1) goStop(tour.i + 1); else { tour.playing = false; updatePlay(); count('tour_end'); }
  }
}
function updatePlay() { const b = el('cap-play'); b.textContent = tour.playing ? 'Pause' : (tour.i >= STOPS.length - 1 ? 'Replay' : 'Play'); b.setAttribute('aria-pressed', tour.playing ? 'true' : 'false'); }

function setMode(m, quiet, noFly) {
  if (m === mode && !quiet) return;
  const prev = mode; mode = m;
  ['tour', 'explore', 'walk', 'plan'].forEach(k => el('m-' + k).setAttribute('aria-pressed', k === m ? 'true' : 'false'));
  ST.dataset.mode = m;
  ['plan', 'ptools', 'plegend'].forEach(k => { el(k).hidden = m !== 'plan'; });
  if (m === 'plan') { if (controls) controls.enabled = false; tour.playing = false; tour.base = null; updatePlay(); tip.hidden = true; buildPlan(); planSel(); planFilter(); return; }
  controls.enabled = m === 'explore' && !flight;
  if (m !== 'tour') { tour.playing = false; tour.base = null; updatePlay(); }
  if (m === 'tour') { el('cap').classList.remove('hint'); tour.playing = !RM; goStop(prev === 'tour' ? tour.i : tour.i); return; }
  el('cap').classList.add('hint');
  if (m === 'explore') {
    el('cap-n').textContent = ''; if (!quiet) exploreCap();
    controls.target.copy(camTarget);
    if (camera.position.y < 4 && !noFly) flyTo([camTarget.x - 10, 22, camTarget.z + 18], [camTarget.x, 0, camTarget.z]);
  }
  if (m === 'walk') {
    el('cap-n').textContent = ''; el('cap-t').textContent = 'Walk';
    el('cap-p').textContent = COARSE ? 'Drag to look around. Tap the floor to walk there. Tap a booth for its details.' : 'Drag to look around. Click the floor to walk there, or use the arrow keys or W A S D.';
    const tx = camTarget.x, tz = camTarget.z;
    if (camera.position.y > 3) {
      if (walkable(tx, tz)) { const d = camera.position.clone().sub(camTarget); d.y = 0; d.setLength(4); const sx = tx + d.x, sz = tz + d.z; if (walkable(sx, sz)) { flyTo([sx, EYE, sz], [tx, 1.5, tz]); return; } }
      if (EVE) flyTo(D.eve.walk[0], D.eve.walk[1]); else flyTo(D.views.walk[0], D.views.walk[1]);
    } else syncLook();
  }
}
['tour', 'explore', 'walk', 'plan'].forEach(k => { el('m-' + k).onclick = () => { if (k !== mode) count('mode_' + k); setMode(k); }; });
// "Hide text" folds the tour card to its buttons (the organiser, 17 Dec 2026: the card hid the hall).
(() => {
  const cap = el('cap'), b = el('cap-min'), KEY = 'floorCapMin';
  const set = (min) => { cap.classList.toggle('min', min); b.textContent = min ? 'Show text' : 'Hide text'; b.setAttribute('aria-expanded', min ? 'false' : 'true'); try { localStorage.setItem(KEY, min ? '1' : '0'); } catch (e) { /* private mode */ } };
  let start = false; try { start = localStorage.getItem(KEY) === '1'; } catch (e) { /* private mode */ }
  set(start);
  b.onclick = () => set(!cap.classList.contains('min'));
})();
el('cap-prev').onclick = () => { if (mode !== 'tour') setMode('tour'); tour.playing = false; goStop(tour.i - 1); };
el('cap-next').onclick = () => { if (mode !== 'tour') setMode('tour'); tour.playing = false; goStop(tour.i + 1); };
el('cap-play').onclick = () => {
  if (mode !== 'tour') { setMode('tour'); return; }
  if (!tour.playing && tour.i >= STOPS.length - 1) { tour.playing = true; goStop(0); return; }
  tour.playing = !tour.playing; if (tour.playing) tour.until = performance.now() + 600; updatePlay();
};

function flyToBooth(b) {
  if (mode === 'tour' || mode === 'plan') setMode('explore', true, true);
  const n = SIDES[b.fr === 'S' && b.p === 'mega' && b.isl ? 'W' : b.fr], cx = b.x + b.w / 2, cz = b.y + b.h / 2;
  if (mode === 'walk') { walkToBooth(b); return; }
  flyTo([cx + n[0] * 9 + n[2] * 3, 8.5, cz + n[2] * 9 + n[0] * 3], [cx, .8, cz]);
}
function walkToBooth(b) {
  const s = b.p === 'mega' && b.isl ? 'W' : b.fr, n = SIDES[s], [ex, ez] = edgeOf(b, s);
  let px = ex + n[0] * 2.6, pz = ez + n[2] * 2.6;
  for (let k = 0; k < 6 && !walkable(px, pz); k++) { px += n[0] * .5; pz += n[2] * .5; }
  if (mode !== 'walk') setMode('walk', true);
  flyTo([px, EYE, pz], [b.x + b.w / 2, 1.5, b.y + b.h / 2]);
}

// walking
const keys = new Set();
let walkGoal = null;
addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('input,textarea')) return;
  if (e.key === 'Escape') { closePanel(); return; }
  if (mode !== 'walk') return;
  const k = e.key.toLowerCase();
  if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift'].includes(k)) { keys.add(k); if (k.startsWith('arrow')) e.preventDefault(); walkGoal = null; }
});
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => keys.clear());
function tryMove(x, z) {
  const p = camera.position;
  if (walkable(x, z)) { p.x = x; p.z = z; return true; }
  if (walkable(x, p.z)) { p.x = x; return true; }
  if (walkable(p.x, z)) { p.z = z; return true; }
  return false;
}
function updateWalk(dt) {
  const fwd = [Math.cos(look.yaw), Math.sin(look.yaw)], rt = [-Math.sin(look.yaw), Math.cos(look.yaw)];
  let mx = 0, mz = 0;
  if (keys.has('w') || keys.has('arrowup')) { mx += fwd[0]; mz += fwd[1]; }
  if (keys.has('s') || keys.has('arrowdown')) { mx -= fwd[0]; mz -= fwd[1]; }
  if (keys.has('d')) { mx += rt[0]; mz += rt[1]; }
  if (keys.has('a')) { mx -= rt[0]; mz -= rt[1]; }
  if (keys.has('arrowleft')) look.yaw -= 1.8 * dt;
  if (keys.has('arrowright')) look.yaw += 1.8 * dt;
  const sp = keys.has('shift') ? 6 : 3;
  if (mx || mz) { const l = Math.hypot(mx, mz); tryMove(camera.position.x + mx / l * sp * dt, camera.position.z + mz / l * sp * dt); }
  else if (walkGoal) {
    const dx = walkGoal[0] - camera.position.x, dz = walkGoal[1] - camera.position.z, d = Math.hypot(dx, dz);
    if (d < .25) walkGoal = null;
    else {
      const st = Math.min(d, 4 * dt);
      if (!tryMove(camera.position.x + dx / d * st, camera.position.z + dz / d * st)) walkGoal = null;
      let dy = Math.atan2(dz, dx) - look.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      look.yaw += dy * Math.min(1, dt * 3);
    }
  }
  camera.position.y = EYE;
  const cp = Math.cos(look.pitch);
  camTarget.set(camera.position.x + Math.cos(look.yaw) * cp * 5, EYE + Math.sin(look.pitch) * 5, camera.position.z + Math.sin(look.yaw) * cp * 5);
  camera.lookAt(camTarget);
}

// pointer: drag to look (walk), tap to pick, hover tooltip on desktop
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
let down = null, hoverPending = false, lastMove = null;
const tip = el('tip');
function castAt(cx, cy) {
  const r = renderer.domElement.getBoundingClientRect();
  ndc.set((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hits = ray.intersectObjects([...pickBoothMesh, ...pickZoneMesh, ...floorMeshes], false);
  return hits[0] || null;
}
function hitInfo(h) {
  if (!h) return null;
  if (pickBoothMesh.includes(h.object)) return { b: booths[h.instanceId] };
  if (pickZoneMesh.includes(h.object)) return { z: h.object.userData.list[h.instanceId] };
  return { p: h.point };
}
const cvs = () => renderer.domElement;
function onDown(e) {
  down = { x: e.clientX, y: e.clientY, t: performance.now(), yaw: look.yaw, pitch: look.pitch, moved: false };
  if (mode === 'walk') cvs().setPointerCapture(e.pointerId);
}
function onMove(e) {
  if (down) {
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    if (Math.hypot(dx, dy) > 6) down.moved = true;
    if (mode === 'walk' && down.moved && !flight) { look.yaw = down.yaw - dx * .0045; look.pitch = clamp(down.pitch + dy * .0035, -1.1, .9); walkGoal = null; }
    return;
  }
  if (COARSE) return;
  lastMove = e;
  if (!hoverPending) { hoverPending = true; requestAnimationFrame(doHover); }
}
function doHover() {
  hoverPending = false;
  const e = lastMove; if (!e) return;
  const info = hitInfo(castAt(e.clientX, e.clientY));
  const r = ST.getBoundingClientRect();
  if (info && info.b) {
    const b = info.b; placeBox(hoverEdges, b.x, b.y, b.w, b.h, 3.0);
    tip.hidden = false; tip.textContent = b.c + ' · ' + PK[b.p].name + (b.status === 'confirmed' ? ' · Booked' : '');
    tip.style.transform = `translate(${e.clientX - r.left + 14}px, ${e.clientY - r.top + 14}px)`; cvs().style.cursor = 'pointer';
  } else if (info && info.z) {
    const z = info.z; placeBox(hoverEdges, z.x, z.y, z.w, z.h, z.k === 'hall' ? 4.1 : 3.2);
    tip.hidden = false; tip.textContent = z.n; tip.style.transform = `translate(${e.clientX - r.left + 14}px, ${e.clientY - r.top + 14}px)`; cvs().style.cursor = 'pointer';
  } else { hoverEdges.visible = false; tip.hidden = true; cvs().style.cursor = mode === 'walk' ? 'crosshair' : ''; }
}
function onUp(e) {
  const d = down; down = null;
  if (!d || d.moved || performance.now() - d.t > 600) return;
  const info = hitInfo(castAt(e.clientX, e.clientY));
  if (!info) return;
  if (info.b) { if (mode === 'tour') { tour.playing = false; updatePlay(); } showBooth(info.b, false); return; }
  if (info.z && mode !== 'walk') { if (mode === 'tour') { tour.playing = false; updatePlay(); } showZone(info.z, false); return; }
  if (mode === 'walk' && (info.p || info.z)) { const p = info.p || castAt(e.clientX, e.clientY).point; walkGoal = [p.x, p.z]; }
}

// ------------------------------------------------------------------ page controls
function buildChips() {
  const order = ['pod', 'sbo', 'exp', 'inn', 'ent', 'acc', 'flag', 'mega'];
  el('chips').innerHTML = order.map(k => {
    const p = PK[k];
    return '<button type="button" data-k="' + k + '" aria-pressed="false"><img data-smp="' + k + '" width="560" height="420" alt="A sample ' + esc(p.name) + ' as built in the 3D model" src="' + (SAMPLES[k] || 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==') + '"><i style="background:' + p.color + '"></i><b>' + esc(p.name) + '</b><span>' + fm(p.w) + ' × ' + fm(p.d) + ' m (' + Math.round(p.w * p.d * 10.7639) + ' sq ft)' + (SHOW_PRICE ? ' · ' + inr(p.price) + ' + GST' : '') + '</span><span>' + p.passes + ' exhibitor pass' + (p.passes > 1 ? 'es' : '') + '</span></button>';
  }).join('');
  el('chips').addEventListener('click', e => { const bt = e.target.closest('button'); if (bt) { count('chip'); setFilter(bt.dataset.k); ST.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); } });
}
function findIt(q) {
  q = String(q || '').trim(); if (!q) return false;
  const unfilter = () => { if (filterKey) setFilter(filterKey); };   // a booth or a room found: an earlier highlight goes
  const m = q.toUpperCase().replace(/\s+/g, '').match(/^([A-HJK])([1-5])-?(\d{1,2})$/);
  if (m) { const code = m[1] + m[2] + '-' + m[3].padStart(2, '0'); if (byCode[code]) { unfilter(); showBooth(byCode[code], true); return true; } }
  const ql = q.toLowerCase();
  const z = zones.find(z => z.n.toLowerCase().includes(ql) || z.id.toLowerCase() === ql);
  if (z) { unfilter(); if (mode === 'tour') setMode('explore', true); showZone(z, true); return true; }
  const one = list => (list.length === 1 ? list[0] : null);
  const kind = Object.keys(PK).find(k => PK[k].name.toLowerCase() === ql) || one(Object.keys(PK).filter(k => PK[k].name.toLowerCase().includes(ql)));
  if (kind) { if (filterKey !== kind) setFilter(kind); el('findmsg').textContent = 'Every ' + PK[kind].name + ' is highlighted.'; return true; }
  const area = AREAS.find(a => a.toLowerCase() === ql) || one(AREAS.filter(a => a.toLowerCase().includes(ql)));
  if (area) { if (filterKey !== 'pv:' + area) setFilter('pv:' + area); el('findmsg').textContent = 'Every booth in ' + area + ' is highlighted.'; return true; }
  const co = ql.length > 2 && booths.find(b => b.company && b.company.toLowerCase().includes(ql));
  if (co) { unfilter(); showBooth(co, true); return true; }
  return false;
}
// suggestions under the box: the sizes, the areas and the halls
el('findlist').innerHTML = Object.keys(PK).map(k => PK[k].name).concat(AREAS, zones.filter(z => z.k === 'hall' || z.k === 'vip' || z.k === 'meet').map(z => z.n))
  .map(n => '<option value="' + esc(n) + '"></option>').join('');
el('findf').addEventListener('submit', e => {
  e.preventDefault();
  el('findmsg').textContent = '';
  const ok = findIt(el('find').value);
  count(ok ? 'find' : 'find_miss');
  if (!ok) el('findmsg').textContent = 'Nothing called “' + el('find').value.trim() + '”. Try a booth number like B4-05, a size like Startup Pod, or an area like Global Pavilion.';
});
document.querySelectorAll('[data-view]').forEach(bt => bt.addEventListener('click', () => {
  const v = bt.dataset.view;
  ST.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
  setMode('walk', true);
  if (v === 'hall') flyTo(D.views.hall[0], D.views.hall[1]);
  if (v === 'foyer') flyTo(D.views.foyer[0], D.views.foyer[1]);
}));

// ------------------------------------------------------------------ live booth status (on the website only)
async function liveStatus() {
  if (!onSite) return;
  try {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 3500);
    const r = await fetch('/api/events/2/booths', { headers: { Accept: 'application/json' }, signal: ctl.signal });
    clearTimeout(t);
    if (!r.ok) return;
    const j = await r.json();
    if (!j || !Array.isArray(j.booths)) return;
    j.booths.forEach(x => { const b = byCode[String(x.code || '').toUpperCase()]; if (b && x.status) { const st = String(x.status); b.status = st === 'sold' ? 'confirmed' : st === 'held' || st === 'blocked' ? 'held' : 'available'; b.company = st === 'sold' && x.company ? String(x.company) : ''; b.logo = st === 'sold' && /^\/[a-z0-9]/i.test(String(x.logo || '')) ? String(x.logo) : ''; } });
    applyHouse();
  } catch (e) { /* the walkthrough works without it */ }
}

// ------------------------------------------------------------------ no 3D: the 2D plan alone
// A browser with 3D off (some office PCs and remote desktops), or a graphics chip that gives up, still gets the
// whole floor as the 2D plan, drawn from the same data, with every booth's card and Apply (9 Dec 2026).
function siteSamples() { Object.keys(PLAN_SLUG).forEach(k => { SAMPLES[k] = (onSite || ASSET.charAt(0) === '/') ? '/images/booths/' + PLAN_SLUG[k] + '-3d-600.jpg?v=20261215b' : ASSET + 'booth-' + PLAN_SLUG[k] + '.jpg'; }); }
async function planOnly(why) {
  if (NO3D) return; NO3D = true;
  await liveStatus().catch(() => {});
  ST.classList.add('no3d', 'ready');
  ['load', 'cap', 'snd', 'tip', 'when'].forEach(k => { if (el(k)) el(k).hidden = true; });
  ['tour', 'explore', 'walk'].forEach(k => { const b = el('m-' + k); b.disabled = true; b.title = 'Needs 3D, which this browser cannot show'; });
  const note = document.createElement('p'); note.className = 'no3d-note'; note.setAttribute('role', 'status');
  note.textContent = why || 'This browser cannot show the 3D view, so here is the floor as a 2D plan. Tap a booth or a room for its details.';
  ST.parentNode.insertBefore(note, ST);
  siteSamples();
  mode = 'plan'; ST.dataset.mode = 'plan';
  ['tour', 'explore', 'walk', 'plan'].forEach(k => el('m-' + k).setAttribute('aria-pressed', k === 'plan' ? 'true' : 'false'));
  ['plan', 'ptools', 'plegend'].forEach(k => { el(k).hidden = false; });
  buildPlan(); planSel(); planFilter();
  if (!el('chips').children.length) buildChips();
  const h = String(QS.get('booth') || decodeURIComponent((location.hash || '').slice(1)));
  if (h && !selected) findIt(h);
  countOpen('no3d');
}

// ------------------------------------------------------------------ a slow graphics chip
// A laptop that cannot keep up (slower than about 24 frames a second once the booth samples are taken) gets the
// phone's figures, no shadows and fewer pixels, once; the people stay where they are. ?full keeps it as it is.
const PERF = { n: 0, t: 0, from: Infinity, done: LITE || QS.has('full'), on: LITE };
function perfStep(raw, now) {
  if (now < PERF.from || sampleQ.length || raw > 250) return;   // a stall (a tab switch, scrolling away) says nothing about the chip
  PERF.n++; PERF.t += raw;
  if (PERF.n < 90) return;
  PERF.done = true;
  if (PERF.t / PERF.n > 42) liteNow();
}
function liteNow() {
  if (PERF.on || !renderer) return; PERF.on = PERF.done = true;
  const G = bodyGeos(true);
  PARTS.forEach(k => { const m = BM[k]; if (!m || !G[k]) return; m.geometry.dispose(); m.geometry = G[k]; m.castShadow = false; });
  renderer.shadowMap.enabled = false;
  scene.traverse(o => { if (o.isLight) o.castShadow = false; if (o.material) [].concat(o.material).forEach(m => { m.needsUpdate = true; }); });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.25));
  count('lite'); sendUse();
}

// ------------------------------------------------------------------ every booth as a list
// The way through the floor for a keyboard or a screen reader, by size; no totals (9 Dec 2026).
function buildList() {
  const host = el('blistin'); if (!host || host.dataset.built) return; host.dataset.built = '1';
  const st = b => b.h3 ? 'Hall 3, booking opens 1 April 2027' : b.status === 'confirmed' ? 'Booked' + (b.company ? ' by ' + b.company : '') : b.status === 'held' ? 'Not available just now' : 'Available';
  host.innerHTML = Object.keys(PK).map(k => {
    const list = booths.filter(b => b.p === k).sort((a, c) => a.c.localeCompare(c.c, 'en', { numeric: true }));
    return list.length ? '<h3><i style="background:' + PK[k].color + '"></i>' + esc(PK[k].name) + '</h3><ul>' +
      list.map(b => '<li><button type="button" data-b="' + b.c + '">' + esc(b.c) + '<span>' + esc(b.pv) + ' · ' + frontDepth(b).map(fm).join(' × ') + ' m · ' + esc(st(b)) + '</span></button></li>').join('') + '</ul>' : '';
  }).join('');
  host.addEventListener('click', e => {
    const bt = e.target.closest('button[data-b]'); if (!bt) return;
    count('list_booth');
    ST.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
    showBooth(byCode[bt.dataset.b], true); el('pclose').focus({ preventScroll: true });
  });
}
el('blist').addEventListener('toggle', () => { if (el('blist').open) { buildList(); count('list'); } });
el('skipplan').addEventListener('click', e => { e.preventDefault(); el('blist').open = true; el('blist').querySelector('summary').focus(); });

// ------------------------------------------------------------------ how the floor is used (Admin -> Delhi Booths)
// Daily totals only: no name, no address, nothing about the person (src/routes/delhi-booths.ts, floor_use).
// The website only; ?debug and the copies outside the website count nothing. 9 Dec 2026.
const USE = {}, COUNT = onSite && !QS.has('debug');
function count(k) { if (COUNT) USE[k] = (USE[k] || 0) + 1; }
function sendUse() {
  const keys = Object.keys(USE); if (!COUNT || !keys.length) return;
  const body = JSON.stringify(USE); keys.forEach(k => { delete USE[k]; });
  try { if (!(navigator.sendBeacon && navigator.sendBeacon('/api/floor3d/use', new Blob([body], { type: 'application/json' })))) fetch('/api/floor3d/use', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {}); }
  catch (e) { /* counting never gets in the way */ }
}
let opened = false;   // the device and where the visit came from count once, even if 3D gives up later
function countOpen(k) {
  count(k);
  if (!opened) {
    opened = true; count(SMALL ? 'phone' : 'desktop'); if (EVE) count('evening');
    const r = document.referrer || '';
    count(QS.get('from') === 'delhi-app' ? 'from_app' : /\/exhibition/.test(r) ? 'from_exhibition' : /bharataiinnovation\.com/.test(r) ? 'from_site' : 'from_outside');
  }
  sendUse();
}
addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') sendUse(); });
addEventListener('pagehide', sendUse);

// ------------------------------------------------------------------ main
let visible = true, last = performance.now();
function themeBg() { if (EVE) return '#0a0d1c'; const c = getComputedStyle(ST).backgroundColor; return /^rgb/.test(c) ? c : '#dfe5ec'; }
function applyTheme() { const c = C(themeBg()); scene.background = c; scene.fog.color = c; }
function loop(now) {
  if (NO3D) return;
  requestAnimationFrame(loop);
  const raw = now - last, dt = Math.min(.05, raw / 1000); last = now;
  if (!visible || document.hidden || mode === 'plan') return;
  updateFlight(now);
  if (mode === 'explore' && !flight) { controls.update(); camTarget.copy(controls.target); }
  if (mode === 'walk' && !flight) updateWalk(dt);
  if (mode === 'tour') updateTour(now);
  updateEvening(now); updateWalkers(dt); updateBanners(); updateLed(now);
  if (pin.visible) { pin.position.y += (Math.sin(now / 320) * .12 - (pin.userData.o || 0)); pin.userData.o = Math.sin(now / 320) * .12; pin.rotation.y = now / 900; }
  if (filterMesh) filterMesh.material.opacity = .22 + Math.sin(now / 260) * .1;
  stoneGroup.visible = camera.position.y < 9.5;
  if (backdrop) backdrop.visible = camera.position.y < 9.5 && camera.position.x < 4;
  if (sampleQ.length && !flight && (sampleTick++ % 3) === 0) sampleStep();
  renderer.render(scene, camera);
  if (!PERF.done) perfStep(raw, now);
}

// the Day / Evening switch above the view, and the page's words for the evening
function eveUi() {
  const wb = el('when');
  if (wb) {
    if (EVE_OFF) wb.hidden = true;
    else {
      el('t-day').setAttribute('aria-pressed', EVE ? 'false' : 'true'); el('t-eve').setAttribute('aria-pressed', EVE ? 'true' : 'false');
      // keep the page's own address and its other parameters; only ?evening or ?day changes
      const go = e => { if (e === EVE) return; const u = new URL(location.href); u.searchParams.delete('evening'); u.searchParams.delete('day'); u.searchParams.set(e ? 'evening' : 'day', '1'); location.href = u.toString(); };
      el('t-day').onclick = () => go(false); el('t-eve').onclick = () => go(true);
    }
  }
  if (!EVE) return;
  ST.style.background = '#0a0d1c';
  el('snd').textContent = 'DJ music off';
  const h1 = document.querySelector('.head h1'), hp = document.querySelector('.head p');
  if (h1) h1.textContent = 'The cocktail evening on the Delhi 2027 floor';
  if (hp) hp.textContent = 'On the evening of Day 1, Wednesday 28 July 2027, the café in the middle of the hall becomes a cocktail bar, with a DJ, a lit dance floor and tall tables under string lights. The drinks will be announced. Take the tour, look around freely or walk in at eye level. The DJ’s music plays only when you turn it on, at the top left of the view.';
  document.title = 'The Delhi 2027 cocktail evening in 3D';
}

async function main() {
  eveUi();
  progress('Starting the 3D view', 4);
  try { renderer = new THREE.WebGLRenderer({ canvas: el('c3d'), antialias: true, powerPreference: 'high-performance' }); }
  catch (e) { planOnly(); return; }
  maxAniso = renderer.capabilities.getMaxAnisotropy();
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, SMALL ? 1.5 : 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = !SMALL; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); planOnly('The 3D view stopped because this device ran short of graphics memory, so here is the floor as a 2D plan. Reload the page to try the 3D again.'); });

  scene = new THREE.Scene();
  scene.fog = new THREE.Fog('#dfe5ec', 160, 420);
  camera = new THREE.PerspectiveCamera(48, 1, .1, 900);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .5;
  const hemi = new THREE.HemisphereLight('#ffffff', '#5f5a55', 1.25); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff6ea', 1.6); sun.position.set(D.views.centre[0] - 24, 80, D.views.centre[2] - 18); sun.target.position.set(...D.views.centre);
  if (!SMALL) {
    sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
    Object.assign(sun.shadow.camera, H3 ? { left: -105, right: 105, top: 90, bottom: -90, near: 10, far: 230 } : { left: -72, right: 72, top: 62, bottom: -62, near: 10, far: 160 });
    sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;
  }
  scene.add(sun, sun.target);
  if (EVE) { hemi.color.set('#8796c8'); hemi.groundColor.set('#231d28'); hemi.intensity = .3; sun.color.set('#9fb2ff'); sun.intensity = .3; scene.environmentIntensity = .14; }
  applyTheme();
  new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);

  progress('Loading fonts and the logo', 12);
  await Promise.race([Promise.all([document.fonts.load(`800 40px Manrope`), document.fonts.load(`700 40px "Space Grotesk"`)]), new Promise(r => setTimeout(r, 2500))]).catch(() => {});
  try { const im = new Image(); im.src = ASSET + 'logo-dark.webp'; await im.decode(); LOGO = im; } catch (e) { LOGO = null; }
  try { const im = new Image(); im.src = ASSET + 'logo-nav.webp'; await im.decode(); LOGOL = im; } catch (e) { LOGOL = null; }
  applyHouse();
  await liveStatus();
  await loadLogos();

  progress('Building the hall', 24); await frame();
  taInit(); artBuild();
  ART.ledTex = ART.tex.clone(); ART.ledTex.repeat.set(ART.led[2] - ART.led[0], ART.led[3] - ART.led[1]); ART.ledTex.offset.set(ART.led[0], ART.led[1]); ART.ledTex.needsUpdate = true;
  buildShell(); buildBackdrop();
  progress('Placing the booths', 46); await frame();
  EVEDROP = EVE; booths.forEach(buildBooth);
  const shellMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75 });
  scene.add(shellG.mesh(shellMat, { cast: true, recv: true }));
  TA.tex = tex(TA.c);
  scene.add(textG.mesh(new THREE.MeshStandardMaterial({ map: TA.tex, roughness: .6 })));
  scene.add(artG.mesh(new THREE.MeshBasicMaterial({ map: ART.tex, toneMapped: false, color: EVE ? '#8c8c8c' : '#e6e6e6' })));
  scene.add(podPanels.mesh(new THREE.MeshBasicMaterial({ map: podTex(), alphaTest: .5, side: THREE.DoubleSide, toneMapped: false, color: EVE ? '#949494' : '#ececec' })));
  progress('Building the four halls, the lounge and the meeting room', 64); await frame();
  buildHalls(); buildRooms(); EVEDROP = false;
  scene.add(furnG.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .55 }), { cast: true, recv: true }));
  scene.add(glowG.mesh(new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })));
  buildChairs();
  progress('Bringing in the visitors', 82); await frame();
  // The booth pictures start as the website's daytime samples (packed beside the page as booth-<kind>.jpg), so a booth tapped
  // on the 2D plan or during the tour has its picture at once (the organiser, 16 Dec 2026: picture, size and price on a tap,
  // as on bellaward's walkthrough). In daytime the model's own shots replace them as they are taken; in the evening they stay.
  siteSamples();
  buildObstacles(); buildDecor(); buildPeople(); buildPicks(); buildBanners(); buildSelection(); buildChips();
  if (EVE) el('chips').querySelectorAll('img').forEach(im => im.addEventListener('error', () => { im.style.visibility = 'hidden'; }));

  controls = new OrbitControls(camera, renderer.domElement);
  Object.assign(controls, { enabled: false, enableDamping: true, dampingFactor: .08, maxPolarAngle: 1.47, minDistance: 3, maxDistance: 190, screenSpacePanning: false });
  controls.target.copy(camTarget);
  controls.addEventListener('change', () => { const t = controls.target; t.x = clamp(t.x, -26, HX[1] + 6); t.z = clamp(t.z, HZ[0] - 6, HZ[1] + 6); t.y = clamp(t.y, 0, 6); });
  const c = renderer.domElement;
  c.addEventListener('pointerdown', onDown); c.addEventListener('pointermove', onMove); c.addEventListener('pointerup', onUp);
  c.addEventListener('pointercancel', () => { down = null; });
  c.addEventListener('pointerleave', () => { tip.hidden = true; hoverEdges.visible = false; });
  const takeOver = () => { if (mode !== 'tour') return; flight = null; setMode('explore', false, true); controls.target.copy(camTarget); controls.enabled = true; };
  c.addEventListener('pointerdown', takeOver, true);
  c.addEventListener('wheel', takeOver, { passive: true, capture: true });

  const size = () => { const w = ST.clientWidth, h = ST.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < h ? 62 : 48; camera.updateProjectionMatrix(); };
  new ResizeObserver(size).observe(ST); size();
  new IntersectionObserver(en => { visible = en[0].isIntersecting; }).observe(ST);

  progress('Ready', 100);
  const h = String(new URLSearchParams(location.search).get('booth') || decodeURIComponent((location.hash || '').slice(1)));
  goStop(0, true);
  el('load').hidden = true;
  ST.classList.add('ready');
  PERF.from = performance.now() + 2500;
  countOpen('open');
  if (h && !findIt(h)) { /* unknown hash: start the tour */ }
  else if (h) { tour.playing = false; updatePlay(); }
  if (location.search.includes('debug')) window.__w = { view: (c, t, W, H) => sampleShot({ view: [c, t] }, W || 1200, H || 800), goStop, setMode, flyTo, booth: c => showBooth(byCode[c], true), cam: () => [camera.position.toArray(), camTarget.toArray()], dj: () => [DJ.step, EV.beat], info: () => renderer.info.render, lite: () => PERF.on, liteNow, planOnly,
    // triangles each part of the scene asks for (people by body part), to find what makes a phone slow
    weight: () => { const r = {}; scene.traverse(o => { if (!o.isMesh || !o.visible) return; const g = o.geometry, n = (g.index ? g.index.count : g.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); const k = o.isInstancedMesh ? (Object.keys(BM).find(q => BM[q] === o) ? 'person:' + Object.keys(BM).find(q => BM[q] === o) : 'inst:' + o.count) : 'mesh'; r[k] = (r[k] || 0) + Math.round(n); }); return r; },
    sample: (k, W, H, code, dk) => { const b = code ? byCode[code] : samplePick(k); return b ? sampleShot({ k, b, dk }, W || 1200, H || 900, .92) : ''; } };
  if (!EVE) setTimeout(sampleStart, 1800);
  requestAnimationFrame(loop);
}
main().catch(e => { console.error(e); planOnly('The 3D view could not start in this browser, so here is the floor as a 2D plan.'); });
