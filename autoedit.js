/* =====================================================
   Hero demo: a raw clip is edited in front of the visitor.
   A mouse picks tools and effects, one step at a time, then
   the finished film (demo-nature.mp4) plays. No sound.
   ===================================================== */
(function () {
const view = $('#stage'), c = view.getContext('2d');
const steps = [...document.querySelectorAll('#steps li')], button = $('#edit'), status = $('#status'), tc = $('#tc');
const load = src => { const i = new Image(); i.src = src; return i; };
const scan = load('ad72-raw.jpg');
const film = document.createElement('video');
film.muted = true; film.loop = true; film.playsInline = true; film.preload = 'none';
film.setAttribute('muted', ''); film.setAttribute('playsinline', '');
film.src = `demo-nature${lite ? '-s' : ''}.mp4`;
film.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:0;pointer-events:none';
document.body.append(film);

const clamp = v => Math.max(0, Math.min(1, v));
const out = v => 1 - Math.pow(1 - clamp(v), 3);
const sine = v => .5 - .5 * Math.cos(Math.PI * clamp(v));
const mix = (a, b, k) => a + (b - a) * k;
const span = (from, to) => sine((t - from) / (to - from));

// the moment each step starts, and when the finished film takes over
const STEP = [2.1, 4.4, 6.6, 8.5, 10.4, 12.3], FILM = 13.8;
const FROM = 7.2;   // the finished film opens on the "AD 72" scene
let t = 0, last = 0, playing = false, onScreen = false, phone, L;

/* ---------- layout: the After Effects style desk, wide or (for phones) tall ----------
   m menu, bar tools, vp viewer panel, v picture, p project, f effects, l timeline, col layer names */
function layout() {
  const tall = view.parentElement.clientWidth < 600;
  if (tall === phone) return;
  phone = tall;
  const W = tall ? 720 : 1280, H = tall ? 1056 : 720, s = tall ? 1.35 : 1.5;
  view.width = W * s; view.height = H * s;
  c.setTransform(s, 0, 0, s, 0, 0);
  L = tall
    ? { W, H, fs: 23, m: 0, bar: 84, vp: [0, 84, 720, 453], v: [0, 110, 720, 405], p: [0, 537, 250, 230], f: [250, 537, 470, 230], l: [0, 767, 720, 289], col: 150 }
    : { W, H, fs: 15, m: 26, bar: 40, vp: [252, 66, 736, 376], v: [332, 94, 576, 324], p: [0, 66, 252, 376], f: [988, 66, 292, 376], l: [0, 442, 1280, 278], col: 330 };
  view.style.aspectRatio = `${W} / ${H}`;
}

/* ---------- drawing helpers ---------- */
const box = (x, y, w, h, color, r = 0) => { c.fillStyle = color; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
function text(str, x, y, size, color, weight = 500, align = 'left', family = 'Poppins, sans-serif') {
  c.font = `${weight} ${size}px ${family}`; c.fillStyle = color; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(str, x, y);
}
const line = (pts, color, width = 2) => {
  c.strokeStyle = color; c.lineWidth = width; c.lineCap = c.lineJoin = 'round'; c.beginPath();
  pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.stroke();
};
function picture(img, x, y, w, h) {
  c.drawImage(img, x, y, w, h);
}
function pointer(x, y, press) {
  const k = (phone ? 2.3 : 1.7) * (1 - .14 * press);
  c.save(); c.translate(x, y); c.scale(k, k);
  c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 19); c.lineTo(4.6, 14.8); c.lineTo(7.8, 21.6); c.lineTo(11, 20.2); c.lineTo(7.9, 13.6); c.lineTo(14, 13.2); c.closePath();
  c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#0b0c0f'; c.lineWidth = 1.3; c.stroke();
  c.restore();
}
function ripple(x, y, u) {
  const k = u / .6;
  if (k <= 0 || k >= 1) return;
  const r = (10 + 40 * (1 - Math.pow(1 - k, 4))) * (phone ? 1.3 : 1), fade = Math.pow(1 - k, 2);
  c.fillStyle = `rgba(255,255,255,${.22 * fade})`; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.strokeStyle = `rgba(255,255,255,${.75 * fade})`; c.lineWidth = 2; c.stroke();
}

/* ---------- where things are ---------- */
function places() {
  const { W, m, bar, v, p, f, l, col, fs } = L, u = fs / 17;
  const ty = m + bar / 2;
  const tools = ['select', 'razor', 'text'].map((name, i) => ({ name, x: 30 * u + i * 52 * u, y: ty }));
  const exportBtn = [W - 122 * u, ty - 15 * u, 108 * u, 30 * u];
  const tw = Math.min(p[2] - 24, (p[3] - 130 * u) * 16 / 9);
  const thumb = [p[0] + 12, p[1] + 36 * u, tw, tw * 9 / 16];
  const gap = Math.min(58 * u, (f[3] - 70 * u) / 4);
  const fx = ['Colour', 'Title card', 'Motion blur', 'Easy ease'].map((name, i) => ({ name, x: f[0] + 10, y: f[1] + 62 * u + i * gap, w: f[2] - 20, h: gap - 8 }));
  const lx = l[0] + col, lw = l[2] - col - 18, ry = l[1] + 34 * u, top = ry + 26 * u, rh = (l[1] + l[3] - top) / 4;
  const row = n => top + n * rh;            // 0 title, 1 caption, 2 footage, 3 audio
  return { u, ty, tools, exportBtn, thumb, fx, lx, lw, ry, top, rh, row, vx: v[0] + v[2] / 2, vy: v[1] + v[3] / 2 };
}

/* ---------- the mouse: where it goes and when it clicks ---------- */
function route(P) {
  const { tools, thumb, fx, lx, lw, row, rh, exportBtn, vx, vy, u } = P, { v } = L;
  const mid = e => [e.x + e.w * .55, e.y + e.h / 2], tool = i => [tools[i].x, tools[i].y];
  const v1 = row(2) + rh / 2;
  const slider = k => [fx[0].x + 24 * u + (fx[0].w - 48 * u) * k, fx[1].y + fx[1].h / 2];
  return [
    [0, vx + 120, vy + 90],
    [.55, thumb[0] + thumb[2] * .55, thumb[1] + thumb[3] * .55, 'click'],
    [.75, thumb[0] + thumb[2] * .55, thumb[1] + thumb[3] * .55],
    [1.6, lx + 40, v1, 'click'],
    [2.3, ...tool(1), 'click'],
    [2.95, lx + lw * .34, v1, 'click'],
    [3.45, lx + lw * .52, v1, 'click'],
    [3.9, lx + lw * .43, v1, 'click'],
    [4.7, ...mid(fx[0]), 'click'],
    [5.2, ...slider(.15), 'click'],
    [5.35, ...slider(.15)],
    [6.3, ...slider(.82)],
    [6.9, ...tool(2), 'click'],
    [7.45, v[0] + v[2] * .5, v[1] + v[3] * .8, 'click'],
    [8.3, v[0] + v[2] * .72, v[1] + v[3] * .84],
    [8.8, ...mid(fx[1]), 'click'],
    [9.55, v[0] + v[2] * .3, v[1] + v[3] * .42, 'click'],
    [10.2, v[0] + v[2] * .62, v[1] + v[3] * .6],
    [10.75, ...mid(fx[2]), 'click'],
    [11.3, ...mid(fx[3]), 'click'],
    [12.2, v[0] + v[2] * .7, v[1] + v[3] * .75],
    [12.85, exportBtn[0] + exportBtn[2] / 2, exportBtn[1] + exportBtn[3] / 2, 'click'],
    [13.8, exportBtn[0] + exportBtn[2] / 2 - 90, exportBtn[1] + 120]
  ];
}

/* ---------- the picture being edited ----------
   The same "AD 72" scene the finished film opens on, built up step by step
   with the drawing rules of ../render/documentary.html (960 x 540). */
const SERIF = '"IM Fell English", Georgia, serif', CAPS = 'Cinzel, Georgia, serif';
const rnd = n => { const x = Math.sin(n * 127.1 + 31.7) * 43758.5453; return x - Math.floor(x); };
function torn(g, w, h, seed, rough = 5) {
  const pts = [], step = 16;
  for (let x = -w / 2; x < w / 2; x += step) pts.push([x, -h / 2]);
  for (let y = -h / 2; y < h / 2; y += step) pts.push([w / 2, y]);
  for (let x = w / 2; x > -w / 2; x -= step) pts.push([x, h / 2]);
  for (let y = h / 2; y > -h / 2; y -= step) pts.push([-w / 2, y]);
  g.beginPath();
  pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x + (rnd(seed + i) - .5) * rough * 2, y + (rnd(seed + i + 500) - .5) * rough * 2));
  g.closePath();
}
const shade = (g, blur, y) => { g.shadowColor = 'rgba(40,20,5,.5)'; g.shadowBlur = blur; g.shadowOffsetY = y; };
function sheet() { const e = document.createElement('canvas'); e.width = 1280; e.height = 720; const g = e.getContext('2d'); g.setTransform(4 / 3, 0, 0, 4 / 3, 0, 0); return [e, g]; }
const [raw, rg] = sheet(), [graded, gg] = sheet();
function prepare() {
  if (!scan.naturalWidth) return;
  // raw: the flat scan, as it arrives
  rg.fillStyle = '#0d0d0e'; rg.fillRect(0, 0, 960, 540);
  const h = 920 * scan.naturalHeight / scan.naturalWidth;
  rg.drawImage(scan, 20, (540 - h) / 2, 920, h);
  // graded: aged paper, with the engraving mounted on a torn card
  const bg = gg.createRadialGradient(480, 270, 80, 480, 270, 620);
  bg.addColorStop(0, '#e9d9b4'); bg.addColorStop(.65, '#cfb684'); bg.addColorStop(1, '#8a6b42');
  gg.fillStyle = bg; gg.fillRect(0, 0, 960, 540);
  for (let i = 0; i < 2500; i++) { gg.fillStyle = `rgba(70,45,20,${rnd(i + 2) * .2})`; gg.fillRect(rnd(i + 11) * 960, rnd(i + 17) * 540, 1 + rnd(i) * 2, 1); }
  gg.save(); gg.translate(520, 318); gg.rotate(.014);
  gg.save(); shade(gg, 26, 14); gg.fillStyle = '#f1e6c9'; torn(gg, 794, 410, 210); gg.fill(); gg.restore();
  const k = Math.max(760 / scan.naturalWidth, 376 / scan.naturalHeight), sw = 760 / k, sh = 376 / k;
  gg.drawImage(scan, (scan.naturalWidth - sw) * .45, (scan.naturalHeight - sh) / 2, sw, sh, -380, -188, 760, 376);
  gg.restore();
}
// paper label: glides up, the words wipe in
function slip(g, u, str, x, y, rot, seed, size) {
  if (u <= 0) return;
  g.save(); g.font = `400 ${size}px ${SERIF}`;
  const w = g.measureText(str).width + size * 1.6, h = size * 1.9;
  g.translate(x, y + (1 - out(u / .7)) * 40); g.rotate(rot); g.globalAlpha *= clamp(u / .3);
  g.save(); shade(g, 12, 6); g.fillStyle = '#f1e6c9'; torn(g, w, h, seed, 3.5); g.fill(); g.restore();
  g.beginPath(); g.rect(-w / 2, -h / 2, w * sine((u - .1) / .75), h); g.clip();
  g.fillStyle = '#2c1d12'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(str, 0, 2);
  g.restore();
}
// the big year, one letter after another
function year(g, u, alpha) {
  if (u <= 0) return;
  g.save(); g.font = `900 82px ${CAPS}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#8e2416';
  const chars = [...'AD 72'], widths = chars.map(ch => g.measureText(ch).width + 4);
  let x = 196 - (widths.reduce((s, w) => s + w, 0) - 4) / 2;
  chars.forEach((ch, i) => {
    g.globalAlpha = alpha * clamp((u - i * .05) / .3);
    g.fillText(ch, x, 98 + (1 - out((u - i * .05) / .6)) * 46); x += widths[i];
  });
  g.restore();
}

function composition(P) {
  const [x, y, w, h] = L.v, u = P.u;
  box(x, y, w, h, '#000');
  if (t < 1.6) { text('New composition from footage', x + w / 2, y + h / 2, 20 * u, '#565c66', 500, 'center'); return; }
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  // a slow push in once the move has been made smooth
  const zoom = 1 + .035 * span(11.3, FILM);
  c.translate(x + w / 2, y + h / 2); c.scale(w / 960 * zoom, w / 960 * zoom); c.translate(-480, -270);
  c.globalAlpha = out((t - 1.6) / .4);
  c.drawImage(raw, 0, 0, 960, 540);
  const grade = span(5.35, 6.3);                 // follows the slider, never snaps
  if (grade > 0) { c.globalAlpha = grade; c.drawImage(graded, 0, 0, 960, 540); }
  c.globalAlpha = 1;

  slip(c, t - 7.5, 'Emperor Vespasian begins to build.', 614, 98, -.016, 260, 27);
  // the year comes in; after "smooth" it comes in again, with motion blur
  if (t > 9.55) {
    if (t > 11.45 && t < 12.4) { for (let i = 6; i > 0; i--) year(c, t - 11.45 - i * .018, .14); year(c, t - 11.45, .9); }
    else year(c, t > 11.45 ? t - 11.45 : t - 9.55, 1);
  }
  slip(c, t - 11.9, 'Engraving by Piranesi, 1748', 718, 492, .022, 300, 21);
  c.restore();
}

/* ---------- panels, timeline and the mouse ---------- */
const stamp = s => '0:00:' + String(Math.floor(s)).padStart(2, '0') + ':' + String(Math.floor((s % 1) * 25)).padStart(2, '0');
// a panel with its name tab, the way After Effects draws them
function panel(r, name, u, extra) {
  const [x, y, w, h] = r;
  box(x + 1, y + 1, w - 2, h - 2, '#232323', 3);
  box(x + 1, y + 1, w - 2, 24 * u, '#1d1d1d', 3);
  text(name, x + 12, y + 13 * u, L.fs * .82, '#e6e6e6', 600);
  c.font = `600 ${L.fs * .82}px Poppins, sans-serif`;
  const n = c.measureText(name).width;
  box(x + 12, y + 23 * u, n, 2, '#3a9bf5');
  if (extra) text(extra, x + 30 + n, y + 13 * u, L.fs * .82, '#7d7d7d', 500);
}
function desk() {
  const P = places(), { u, ty, tools, exportBtn, thumb, fx, lx, lw, ry, top, rh, row } = P, { W, H, m, bar, vp, v, p, f, l, col, fs } = L;
  box(0, 0, W, H, '#151515');
  if (m) {                                       // menu bar
    box(0, 0, W, m, '#2b2b2b');
    box(10, 5, 16, 16, '#2a1f5e', 3); text('Ae', 18, 14, 9, '#b9a9ff', 700, 'center');
    let x = 40;
    ['File', 'Edit', 'Composition', 'Layer', 'Effect', 'Animation', 'View', 'Window', 'Help'].forEach(name => {
      text(name, x, m / 2 + 1, 12.5, '#cfcfcf', 500); x += c.measureText(name).width + 22;
    });
    text('AD 72.aep', W / 2 + 60, m / 2 + 1, 12, '#8c8c8c', 500, 'center');
  }
  box(0, m, W, bar, '#232323');                  // tool bar
  const picked = t > 6.9 && t < 8.6 ? 'text' : t > 2.3 && t < 4.6 ? 'razor' : 'select';
  tools.forEach(({ name, x, y }) => {
    if (name === picked) box(x - 17 * u, y - 16 * u, 34 * u, 32 * u, '#3b3b3b', 4);
    const tone = name === picked ? '#4aa8ff' : '#b4b4b4';
    c.save(); c.translate(x, y); c.scale(u * .85, u * .85);
    if (name === 'select') { c.fillStyle = tone; c.beginPath(); c.moveTo(-6, -11); c.lineTo(9, 3); c.lineTo(2, 3); c.lineTo(5, 10); c.lineTo(1, 11); c.lineTo(-2, 4); c.lineTo(-6, 8); c.fill(); }
    if (name === 'razor') { line([[-11, 6], [6, -11], [11, -6], [-6, 11], [-11, 6]], tone); line([[-4, 4], [4, -4]], tone); }
    if (name === 'text') text('T', 0, 1, 23, tone, 600, 'center');
    c.restore();
  });
  if (!phone) {                                  // the other tools and workspaces
    let x = 200;
    c.save(); c.strokeStyle = c.fillStyle = '#8f8f8f'; c.lineWidth = 1.5;
    c.beginPath(); c.arc(x, ty - 2, 6, 0, 7); c.moveTo(x + 4, ty + 3); c.lineTo(x + 9, ty + 8); c.stroke(); x += 34;
    c.beginPath(); c.arc(x, ty, 7, .6, 5.6); c.stroke(); x += 34;
    c.strokeRect(x - 7, ty - 6, 13, 12); x += 34;
    c.beginPath(); c.moveTo(x, ty - 8); c.lineTo(x + 6, ty + 7); c.lineTo(x - 6, ty + 7); c.closePath(); c.stroke();
    c.restore();
    ['Default', 'Standard', 'Small Screen'].forEach((n, i) => text(n, 840 + i * 92, ty + 1, 12, i ? '#8c8c8c' : '#4aa8ff', 500, 'center'));
  }
  box(...exportBtn, '#2d8ceb', 5);
  text(t > 12.85 ? 'Exporting' : 'Export', exportBtn[0] + exportBtn[2] / 2, ty + 1, fs * .9, '#fff', 600, 'center');

  // project panel
  panel(p, 'Project', u);
  box(thumb[0] - 2, thumb[1] - 2, thumb[2] + 4, thumb[3] + 4, '#111');
  picture(raw, ...thumb);
  let y = thumb[1] + thumb[3] + 18 * u;
  box(p[0] + 8, y - 11 * u, p[2] - 16, 22 * u, '#171717', 4); text('\u2315  Search', p[0] + 16, y, fs * .76, '#6f6f6f');
  y += 26 * u;
  [['engraving.jpg', 'JPEG', '#c9a0dc'], ['AD 72', 'Comp', '#e0c06a'], ['Solids', 'Folder', '#d9a441']].forEach(([name, kind, dot], i) => {
    const yy = y + i * 23 * u;
    if (yy > p[1] + p[3] - 8 * u) return;
    if (i === 0 && t > .55) box(p[0] + 4, yy - 11 * u, p[2] - 8, 22 * u, '#41505f', 3);
    box(p[0] + 12, yy - 5 * u, 10 * u, 10 * u, dot, 2);
    text(name, p[0] + 30, yy + 1, fs * .78, '#d5d5d5');
    text(kind, p[0] + p[2] - 12, yy + 1, fs * .72, '#8a8a8a', 500, 'right');
  });

  // effects panel: presets, or the colour controls while grading
  const grading = t > 4.7 && t < 6.6;
  panel(f, grading ? 'Effect Controls' : 'Effects & Presets', u, grading || phone ? '' : 'Character');
  box(f[0] + 10, f[1] + 31 * u, f[2] - 20, 22 * u, '#171717', 4);
  text(grading ? 'AD 72  \u00b7  engraving.jpg' : '\u2315  Search effects', f[0] + 18, f[1] + 43 * u, fs * .76, '#7d7d7d');
  const used = [t > 4.7, t > 8.8, t > 10.75, t > 11.3];
  fx.forEach((e, i) => {
    if (grading && i) return;
    box(e.x, e.y, e.w, e.h, used[i] ? '#33465c' : '#2b2b2b', 4);
    if (used[i]) box(e.x, e.y, 3, e.h, '#3a9bf5', 1);
    text(grading ? '\u25be fx  Lumetri Color' : '\u25b8  ' + e.name, e.x + 12, e.y + e.h / 2 + 1, fs * .88, used[i] ? '#fff' : '#c4c4c4', 500);
    const mid = e.y + e.h / 2;
    if (i === 2) { box(e.x + e.w - 46 * u, mid - 8 * u, 32 * u, 16 * u, used[i] ? '#2d8ceb' : '#4a4a4a', 8 * u); c.fillStyle = '#fff'; c.beginPath(); c.arc(e.x + e.w - (used[i] ? 22 : 38) * u, mid, 6 * u, 0, 7); c.fill(); }
    if (i === 3) line([[e.x + e.w - 46 * u, mid + 8 * u], [e.x + e.w - 36 * u, mid + 7 * u], [e.x + e.w - 28 * u, mid], [e.x + e.w - 20 * u, mid - 7 * u], [e.x + e.w - 12 * u, mid - 8 * u]], used[i] ? '#ffcf6b' : '#777');
  });
  if (grading) {
    const k = mix(.15, .82, span(5.35, 6.3));
    [['Exposure', mix(.4, .6, span(5.35, 6.3))], ['Warmth', k], ['Contrast', mix(.3, .68, span(5.5, 6.45))]].forEach(([name, val], i) => {
      const yy = fx[i + 1].y + fx[i + 1].h / 2, x = fx[0].x + 24 * u, w = fx[0].w - 48 * u;
      text('\u25ce ' + name, x - 8 * u, yy - 13 * u, fs * .72, '#bdbdbd');
      text((val * 100 - 50).toFixed(1), x + w + 8 * u, yy - 13 * u, fs * .72, '#4aa8ff', 600, 'right');
      box(x, yy - 2, w, 4, '#4a4a4a', 2); box(x, yy - 2, w * val, 4, '#8a8a8a', 2);
      c.fillStyle = '#e8e8e8'; c.beginPath(); c.arc(x + w * val, yy, 6 * u, 0, 7); c.fill();
    });
  }

  // composition viewer
  panel(vp, phone ? 'Composition  AD 72' : 'Composition  AD 72  \u2261', u);
  composition(P);
  const by = vp[1] + vp[3] - 12 * u;
  if (!phone) {
    let x = vp[0] + 12;
    ['(58.3%) \u25be', 'Full \u25be', '\u25a3', '\u229e', 'Active Camera \u25be', '1 View \u25be'].forEach(n => { text(n, x, by, 11.5, '#a9a9a9'); x += c.measureText(n).width + 24; });
    text(stamp(Math.min(t, FILM)), vp[0] + vp[2] - 12, by, 12, '#4aa8ff', 600, 'right');
  }

  // timeline: layer names on the left, time on the right
  panel(l, 'AD 72', u, phone ? '' : 'Render Queue');
  text(stamp(Math.min(t, FILM)), l[0] + 12, ry + u, fs * 1.15, '#4aa8ff', 600);
  box(l[0], top - 1, l[2], 1, '#111');
  text(phone ? '#  Layer' : '#   Layer Name', l[0] + 12, top - 9 * u, fs * .72, '#9b9b9b', 600);
  if (!phone) { text('Mode', l[0] + 208, top - 9 * u, 11, '#9b9b9b', 600); text('TrkMat', l[0] + 270, top - 9 * u, 11, '#9b9b9b', 600); }
  c.fillStyle = '#6a6a6a';
  for (let i = 0; i <= 40; i++) c.fillRect(lx + lw * i / 40, ry + (i % 5 ? 12 : 6) * u, 1, (i % 5 ? 6 : 12) * u);
  for (let i = 0; i < 8; i++) text(i * 2 + 's', lx + lw * i * 5 / 40 + 4, ry + 3 * u, fs * .66, '#9b9b9b');
  box(lx, ry + 20 * u, lw, 4, '#5c6b7a', 2);    // work area
  [['AD 72', '#d79bea', 9.55], ['Caption', '#f0a46a', 7.5], ['engraving.jpg', '#9bbcff', 1.6], ['ambience', '#7fe8bd', 1.6]].forEach(([name, dot, from], i) => {
    const yy = row(i) + rh / 2;
    box(l[0], row(i) + rh - 1, l[2], 1, '#161616');
    if (t <= from) return;
    box(l[0] + 1, row(i), col - 6, rh - 1, '#2a2a2a');
    text(String(i + 1), l[0] + 12, yy, fs * .72, '#9b9b9b');
    box(l[0] + 26 * u, yy - 5 * u, 10 * u, 10 * u, dot, 2);
    text(phone ? name.replace('.jpg', '') : name, l[0] + 42 * u, yy + 1, fs * .76, '#e2e2e2');
    if (!phone) { text(i === 3 ? '\u2014' : 'Normal \u25be', l[0] + 208, yy + 1, 11, '#b5b5b5'); text(i === 3 ? '' : 'None \u25be', l[0] + 270, yy + 1, 11, '#8a8a8a'); }
  });

  // footage: dropped, cut twice, the bad part removed, the rest joined
  if (t > 1.6) {
    const grow = out((t - 1.6) / .35), y = row(2) + 4, h = rh - 8;
    const join = span(4.0, 4.4), bad = lw * .18;
    const clip = (a, w, fill, edge, label) => {
      if (w <= 1) return;
      box(a, y, w, h, fill, 6); c.strokeStyle = edge; c.lineWidth = 1.5; c.beginPath(); c.roundRect(a + .75, y + .75, w - 1.5, h - 1.5, 6); c.stroke();
      c.save(); c.beginPath(); c.rect(a, y, w, h); c.clip();
      const th = h - 22 * u, tw = th * 16 / 9;
      if (th > 12) for (let px = a + 4; px < a + w; px += tw + 3) picture(t > 6.3 ? graded : raw, px, y + 19 * u, tw, th);
      if (label) text(label, a + 9, y + 11 * u, fs * .68, '#fff', 600);
      c.restore();
    };
    const sound = (a, w) => {
      box(a, row(3) + 4, w, rh - 8, '#1f6b50', 6); c.fillStyle = '#7fe8bd';
      for (let px = a + 4; px < a + w - 3; px += 4) { const amp = (rh - 14) * .48 * (.18 + .82 * Math.abs(Math.sin(px * .19) * Math.sin(px * .045 + 1))); c.fillRect(px, row(3) + rh / 2 - amp, 2, amp * 2); }
    };
    const full = lw * grow, g1 = t > 2.95 ? 2 : 0, g2 = t > 3.45 ? 2 : 0;
    if (t <= 2.95) { clip(lx, full, '#4b6fb5', '#9bbcff', 'engraving.jpg'); sound(lx, full); }
    else if (t <= 3.45) {
      clip(lx, lw * .34 - g1, '#4b6fb5', '#9bbcff', 'engraving'); clip(lx + lw * .34 + g1, lw * .66 - g1, '#4b6fb5', '#9bbcff', '');
      sound(lx, lw * .34 - g1); sound(lx + lw * .34 + g1, lw * .66 - g1);
    } else {
      const gone = clamp((t - 3.9) / .2), c2 = lx + lw * .52 - bad * join;
      clip(lx, lw * .34 - g1, '#4b6fb5', '#9bbcff', 'engraving');
      c.globalAlpha = 1 - gone;
      clip(lx + lw * .34 + g1, lw * .18 - g1 - g2, '#c84b50', '#ff8f93', 'blank'); sound(lx + lw * .34 + g1, lw * .18 - g1 - g2);
      c.globalAlpha = 1;
      clip(c2 + g2 * (1 - join), lw * .48 - g2, '#4b6fb5', '#9bbcff', '');
      sound(lx, lw * .34 - g1); sound(c2 + g2 * (1 - join), lw * .48 - g2);
    }
  }
  const layer = (n, from, to, start, fill, edge, label) => {
    if (t <= start) return;
    const k = out((t - start) / .45), y = row(n) + 4, a = lx + lw * from, w = lw * (to - from) * k;
    box(a, y, w, rh - 8, fill, 6); c.strokeStyle = edge; c.lineWidth = 1.5; c.beginPath(); c.roundRect(a, y, w, rh - 8, 6); c.stroke();
    if (k > .6) text(label, a + 9, y + (rh - 8) / 2 + 1, fs * .68, '#fff', 600);
    return [a, y + (rh - 8) / 2, w];
  };
  layer(1, .2, .7, 7.5, '#c2703a', '#f0a46a', 'Caption');
  const title = layer(0, .06, .44, 9.55, '#8c4fae', '#d79bea', 'Title');
  // the easing curve, shown the way the graph editor draws it
  if (t > 11.35 && t < 12.55) {
    const gx = lx + lw * .5, gw = lw * .46, gy = row(0) + 4, gh = rh * 2 - 8;
    c.globalAlpha = Math.min(out((t - 11.35) / .25), 1 - clamp((t - 12.3) / .25));
    box(gx, gy, gw, gh, '#1b1b1b', 5);
    for (let i = 1; i < 6; i++) box(gx + gw * i / 6, gy, 1, gh, '#303030');
    text('Graph Editor  \u00b7  Position', gx + 10, gy + 12 * u, fs * .68, '#9b9b9b', 600);
    c.strokeStyle = '#ffcf6b'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(gx + 14, gy + gh - 10);
    c.bezierCurveTo(gx + gw * .48, gy + gh - 10, gx + gw * .52, gy + 24 * u, gx + gw - 14, gy + 24 * u); c.stroke();
    box(gx + 10, gy + gh - 14, 8, 8, '#ffcf6b'); box(gx + gw - 18, gy + 24 * u - 4, 8, 8, '#ffcf6b');
    c.globalAlpha = 1;
  }
  if (title && t > 9.9) [.55, .92].forEach(k => {
    const [a, y, w] = title, x = a + w * k, s = 7 * u;
    c.fillStyle = t > 11.3 ? '#ffd08a' : '#e9ecf2'; c.beginPath();
    if (t > 11.3) { c.moveTo(x - s, y - s); c.lineTo(x + s, y - s); c.lineTo(x - s, y + s); c.lineTo(x + s, y + s); }
    else { c.moveTo(x, y - s); c.lineTo(x + s, y); c.lineTo(x, y + s); c.lineTo(x - s, y); }
    c.fill();
  });

  // playhead
  const head = lx + lw * (t < 2.3 ? 0 : t < 2.95 ? .34 * span(2.3, 2.95) : t < 3.45 ? .34 + .18 * span(2.95, 3.45) : t < 4.4 ? mix(.52, .34, span(4, 4.4)) : .34 + .42 * clamp((t - 4.4) / 8.4));
  c.fillStyle = '#3a9bf5'; c.fillRect(head - 1, ry + 14 * u, 2, l[1] + l[3] - ry - 14 * u);
  c.beginPath(); c.moveTo(head - 8, ry); c.lineTo(head + 8, ry); c.lineTo(head + 8, ry + 9); c.lineTo(head, ry + 17); c.lineTo(head - 8, ry + 9); c.fill();

  if (t > 12.85) { box(0, m + bar - 4, W * sine((t - 12.85) / .85), 4, '#47e08a'); }

  // the mouse, and whatever it is dragging
  const path = route(P);
  let i = 0; while (i < path.length - 2 && t > path[i + 1][0]) i++;
  const [t0, x0, y0] = path[i], [t1, x1, y1] = path[i + 1], k = sine((t - t0) / (t1 - t0));
  const arc = Math.sin(k * Math.PI) * Math.min(34, Math.hypot(x1 - x0, y1 - y0) * .08);
  const mx = mix(x0, x1, k) + arc, my = mix(y0, y1, k) - arc * .4;
  let press = 0;
  path.forEach(([at, x, y, kind]) => { if (kind) { ripple(x, y, t - at); press = Math.max(press, 1 - clamp(Math.abs(t - at) / .14)); } });
  if (t > .75 && t < 1.6) { c.globalAlpha = .85; picture(raw, mx - 50 * u, my - 28 * u, 100 * u, 56 * u); c.globalAlpha = 1; }
  if (t > 9 && t < 9.55) { box(mx - 10, my + 4, 120 * u, 34 * u, 'rgba(140,79,174,.9)', 6); text('Title card', mx + 2, my + 4 + 18 * u, fs * .8, '#fff', 600); }
  pointer(mx, my, press);
}

/* ---------- the finished film ---------- */
function finished() {
  const { W, H } = L;
  box(0, 0, W, H, '#000');
  const k = out((t - FILM) / .7), [vx, vy, vw, vh] = L.v;
  const w = mix(vw, W, k), h = w * 9 / 16, x = mix(vx, 0, k), y = mix(vy, (H - h) / 2, k);
  if (film.readyState >= 2) c.drawImage(film, x, y, w, h); else picture(graded, x, y, w, h);
}

function draw() {
  if (t >= FILM) finished(); else desk();
  steps.forEach((li, i) => li.classList.toggle('on', t >= STEP[i]));
}

/* ---------- time ---------- */
const clock = s => '00:' + String(Math.floor(s)).padStart(2, '0') + ':' + String(Math.floor((s % 1) * 25)).padStart(2, '0');
let state = '';
function labels() {
  const now = t >= FILM ? 'final_cut.mp4' : playing ? 'editing...' : 'engraving.jpg';
  if (now !== state) {
    state = now; status.textContent = now;
    button.textContent = t >= FILM ? 'Watch the edit again' : playing ? 'Skip to the final video' : 'Edit this video';
  }
  view.classList.toggle('done', t >= FILM + .7);   // the desk closes up around the finished film
  tc.textContent = clock(t >= FILM ? film.currentTime : Math.min(t, FILM));
}
/* on a computer: bring the whole desk on screen, once, and let the menus step aside */
const desktop = matchMedia('(min-width: 901px) and (pointer: fine)').matches, monitor = view.closest('.monitor');
let framed = false;
function theatre() {
  const b = monitor.getBoundingClientRect(), mid = (b.top + b.bottom) / 2;
  document.documentElement.classList.toggle('theatre', desktop && playing && !document.fullscreenElement && Math.abs(mid - innerHeight / 2) < 70);
}
addEventListener('scroll', theatre, { passive: true });
function frameDesk() {
  if (framed || !desktop || still || scrollY > 40) return;
  framed = true;
  setTimeout(() => { if (scrollY <= 40) monitor.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 900);
}
function start() {
  t = 0; playing = true; last = 0; film.pause();
  film.currentTime = FROM;
  if (film.preload === 'none') { film.preload = 'auto'; film.load(); }
}
function skip() { t = FILM + .7; playing = true; film.currentTime = FROM; film.play().catch(() => {}); }
const full = Object.assign(document.createElement('button'), { id: 'full', type: 'button', textContent: 'Full screen' });
full.onclick = () => { const m = view.closest('.monitor'); document.fullscreenElement ? document.exitFullscreen() : m.requestFullscreen && m.requestFullscreen(); };
if (document.fullscreenEnabled) button.before(full);
button.onclick = () => { if (playing && t < FILM) skip(); else start(); labels(); draw(); };

new IntersectionObserver(es => es.forEach(e => {
  onScreen = e.isIntersecting;
  if (!onScreen) film.pause();
}), { threshold: .45 }).observe(view);

let shown = -1;
function frame(now) {
  requestAnimationFrame(frame);
  const step = last ? Math.min((now - last) / 1000, 1 / 15) : 0;
  last = now;
  if (!onScreen || $('#intro')) return;      // wait until it can be seen
  if (!playing && !still && t === 0) { start(); frameDesk(); }
  if (playing) {
    const before = t;
    t += step;
    if (before < FILM && t >= FILM) film.play().catch(() => {});
    if (t >= FILM && film.paused && film.readyState >= 2) film.play().catch(() => {});
  }
  // the finished film only needs drawing when its picture changes
  const key = t > FILM + .8 ? film.currentTime : -1;
  if (key !== -1 && key === shown) return;
  shown = key;
  draw(); labels(); theatre();
}

layout();
addEventListener('resize', () => { layout(); shown = -1; draw(); });
scan.onload = () => { prepare(); shown = -1; draw(); };
if (scan.complete) prepare();
Promise.all(['900 82px Cinzel', '400 27px "IM Fell English"'].map(f => document.fonts.load(f))).then(() => { shown = -1; draw(); });
draw(); labels();
requestAnimationFrame(frame);
})();
