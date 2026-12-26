/* =====================================================
   Intro: a full screen editing desk. The mouse picks the
   razor tool, clicks the timeline, and the screen splits on
   that cut with real motion blur. Tap to skip.
   ===================================================== */
(function () {
const box = $('#intro');
let seen = false; try { seen = sessionStorage.getItem('seen'); } catch (e) {}
if (seen || still) { box.remove(); return; }

const root = document.documentElement;
const view = box.querySelector('canvas'), v = view.getContext('2d');
const scene = document.createElement('canvas'), c = scene.getContext('2d');
// seconds: click the tool, zoom to the cut, click to cut, split
const PICK = .95, ZOOM = 1.2, CUT = 2.15, SPLIT = 2.3, LENGTH = 1.15;
const clamp = x => Math.max(0, Math.min(1, x));
const out = x => 1 - Math.pow(1 - clamp(x), 3);
const io = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const fly = x => { x = clamp(x); return x < .5 ? 8 * x ** 4 : 1 - Math.pow(-2 * x + 2, 4) / 2; };
const mix = (a, b, k) => a + (b - a) * k;
const load = src => { const i = new Image(); i.src = src; return i; };
const still_ = load('demo-graded.jpg');
const sine = x => .5 - .5 * Math.cos(Math.PI * clamp(x));
let W = 0, H = 0, D = 1, t = 0, last = 0, splitting = false, clean = false, target = null, arrived = false, done = false;

root.classList.add('intro-on');
try { sessionStorage.setItem('seen', 1); } catch (e) {}

function size() {
  D = Math.min(devicePixelRatio || 1, 1.5); W = box.clientWidth; H = box.clientHeight;
  view.width = scene.width = Math.round(W * D); view.height = scene.height = Math.round(H * D);
}
const rect = (x, y, w, h, color, r = 0) => { c.fillStyle = color; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
function text(str, x, y, size, color, weight = 500, align = 'left', family = 'Poppins, sans-serif') {
  c.font = `${weight} ${size}px ${family}`; c.fillStyle = color; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(str, x, y);
}
const baked = new Map();
function picture(img, x, y, w, h) {
  if (!img.complete || !img.naturalWidth) { rect(x, y, w, h, '#232a33'); return; }
  const key = Math.round(w) + 'x' + Math.round(h);
  let small = baked.get(key);
  if (!small) {
    small = document.createElement('canvas'); small.width = Math.round(w * D * 1.3); small.height = Math.round(h * D * 1.3);
    const k = Math.max(w / img.naturalWidth, h / img.naturalHeight), sw = w / k, sh = h / k;
    small.getContext('2d').drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, 0, 0, small.width, small.height);
    baked.set(key, small);
  }
  c.drawImage(small, x, y, w, h);
}
const code = n => `00:00:${String(Math.floor(n)).padStart(2, '0')}:${String(Math.floor((n % 1) * 25)).padStart(2, '0')}`;
const line = (pts, color, width = 1.6) => {
  c.strokeStyle = color; c.lineWidth = width; c.lineCap = c.lineJoin = 'round'; c.beginPath();
  pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.stroke();
};
const ICONS = {
  select: (x, y, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x - 5, y - 9); c.lineTo(x + 7, y + 2); c.lineTo(x + 1, y + 2); c.lineTo(x + 4, y + 8); c.lineTo(x + 1, y + 9); c.lineTo(x - 2, y + 3); c.lineTo(x - 5, y + 6); c.fill(); },
  razor: (x, y, col) => { line([[x - 9, y + 5], [x + 5, y - 9], [x + 9, y - 5], [x - 5, y + 9], [x - 9, y + 5]], col); line([[x - 3, y + 3], [x + 3, y - 3]], col); },
  hand: (x, y, col) => { line([[x - 7, y + 1], [x - 3, y + 8], [x + 5, y + 8], [x + 7, y], [x + 7, y - 4]], col); [-4, 0, 4].forEach(d => line([[x + d, y + 1], [x + d, y - 8]], col)); },
  type: (x, y, col) => text('T', x, y + 1, 18, col, 600, 'center'),
  zoom: (x, y, col) => { c.strokeStyle = col; c.lineWidth = 1.6; c.beginPath(); c.arc(x - 2, y - 2, 6, 0, 7); c.stroke(); line([[x + 3, y + 3], [x + 8, y + 8]], col); }
};
function pointer(x, y, press) {
  c.save(); c.translate(x, y); c.scale(1.5 - .2 * press, 1.5 - .2 * press);
  c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 19); c.lineTo(4.6, 14.8); c.lineTo(7.8, 21.6); c.lineTo(11, 20.2); c.lineTo(7.9, 13.6); c.lineTo(14, 13.2); c.closePath();
  c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#0b0c0f'; c.lineWidth = 1.2; c.stroke();
  c.restore();
}
// a soft ripple that spreads from a click
function wave(x, y, u) {
  const k = u / .7;
  if (k <= 0 || k >= 1) return;
  const r = 8 + 48 * (1 - Math.pow(1 - k, 4)), fade = Math.pow(1 - k, 2);
  c.fillStyle = `rgba(255,255,255,${.2 * fade})`; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.strokeStyle = `rgba(255,255,255,${.7 * fade})`; c.lineWidth = 1.5; c.stroke();
}
function draw() {
  c.setTransform(D, 0, 0, D, 0, 0);
  c.fillStyle = '#121316'; c.fillRect(0, 0, W, H);

  const w = Math.min(W, 960), x = (W - w) / 2, cx = W / 2;   // the cut is exactly the middle of the screen
  const enter = out(t / .45), rise = (1 - enter) * 50;
  const barH = 52, footH = 56;
  const mh = Math.min((w - 20) * 9 / 16, H * .33), mw = mh * 16 / 9, my = barH + 8;
  const ty = my + mh + 22, toolY = ty + 40, ry = toolY + 28, top = ry + 26, bottom = H - footH - 6;
  const unit = (bottom - top) / 6.6;
  const rows = [['V3', .95], ['V2', .95], ['V1', 2], ['A1', 1.5], ['A2', 1.2]];
  let at = top; const track = {};
  rows.forEach(([name, weight]) => { track[name] = [at, unit * weight]; at += unit * weight; });
  const cutPoint = [cx, track.V1[0] + track.V1[1] / 2];

  // camera: a gentle push towards the cut
  const k = io((t - ZOOM) / (CUT - ZOOM - .1)), z = mix(1, W < 760 ? 1.28 : 1.18, k);
  c.save(); target = cutPoint;   // zoom is centred here, so it is also its place on screen
  c.translate(cutPoint[0], cutPoint[1]); c.scale(z, z); c.translate(-cutPoint[0], -cutPoint[1]);
  c.globalAlpha = enter;

  // top bar
  c.save(); c.translate(0, -rise);
  rect(x, 0, w, barH, '#1b1d21'); rect(x, barH - 1, w, 1, '#2b2e34');
  ['#ff5f57', '#febc2e', '#28c840'].forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.arc(x + 18 + i * 17, barH / 2, 5, 0, 7); c.fill(); });
  text('your_video', cx, barH / 2 + 1, 13, '#e4e6ea', 600, 'center');
  rect(x + w - 82, barH / 2 - 14, 70, 28, '#2d8ceb', 6); text('Export', x + w - 47, barH / 2 + 1, 12, '#fff', 600, 'center');
  c.restore();

  // program monitor: one shot with a slow push in
  const mx = cx - mw / 2, drift = 1 + .07 * clamp(t / (SPLIT + .3));
  c.save(); c.beginPath(); c.rect(mx, my, mw, mh); c.clip();
  c.translate(cx, my + mh / 2); c.scale(drift, drift); c.translate(-cx, -(my + mh / 2));
  picture(still_, mx, my, mw, mh);
  c.restore();
  const scrub = sine((t - .2) / 1.7);
  text(code(scrub * 6.5), x + 14, ty, 13, '#4aa3ff', 700, 'left', "'Courier Prime', monospace");
  c.fillStyle = '#d5d8de'; c.beginPath(); c.moveTo(cx - 5, ty - 7); c.lineTo(cx + 8, ty); c.lineTo(cx - 5, ty + 7); c.fill();
  line([[cx - 30, ty - 6], [cx - 30, ty + 6]], '#8d929c', 2); line([[cx + 32, ty - 6], [cx + 32, ty + 6]], '#8d929c', 2);
  text(code(13), x + w - 14, ty, 13, '#7c828c', 700, 'right', "'Courier Prime', monospace");

  // tools
  rect(x, toolY - 22, w, 44, '#1b1d21');
  const names = Object.keys(ICONS), stepX = Math.min(62, (w - 40) / names.length), toolX = i => cx + (i - 2) * stepX;
  const picked = t < PICK ? 'select' : 'razor';
  names.forEach((name, i) => {
    if (name === picked) rect(toolX(i) - 17, toolY - 17, 34, 34, '#2d8ceb', 8);
    ICONS[name](toolX(i), toolY, name === picked ? '#fff' : '#aab0ba');
  });

  // timeline: the same margin on both sides keeps its middle on the screen's middle
  const lx = x + 44, lw = w - 88;
  rect(x, ry, w, 26, '#17181c');
  c.fillStyle = '#5b616b';
  for (let i = 0; i <= 40; i++) c.fillRect(lx + lw * i / 40, ry + (i % 5 ? 20 : 15), 1, i % 5 ? 6 : 11);
  rows.forEach(([name]) => {
    const [ay, ah] = track[name];
    rect(x, ay, w, ah, '#17181c'); rect(x, ay + ah - 1, w, 1, '#2a2d33');
    rect(x + 8, ay + ah / 2 - 10, 28, 20, '#2b2f37', 4);
    text(name, x + 22, ay + ah / 2 + 1, 10, '#c3c8d0', 700, 'center');
  });

  const gap = 4 * out((t - CUT) / .16);
  function clip(name, from, to, fill, edge, order, body) {
    const [ay, ah] = track[name], slide = (1 - out((t - .05 - order * .05) / .5)) * w * .4;
    const a = lx + lw * from + slide, b = lx + lw * to + slide, y = ay + 4, h = ah - 8;
    const parts = gap > .05 && a < cx && b > cx ? [[a, cx - gap], [cx + gap, b]] : [[a, b]];
    parts.forEach(([p, q]) => {
      rect(p, y, q - p, h, fill, 5);
      c.save(); c.beginPath(); c.roundRect(p, y, q - p, h, 5); c.clip(); body(a, b, y, h); c.restore();
      c.strokeStyle = edge; c.lineWidth = 1; c.beginPath(); c.roundRect(p + .5, y + .5, q - p - 1, h - 1, 5); c.stroke();
    });
  }
  const label = str => (a, b, y, h) => text(str, a + 8, y + h / 2 + 1, 10, '#fff', 600);
  const waves = (color, scale) => (a, b, y, h) => {
    c.fillStyle = color;
    for (let px = a + 3; px < b; px += 3) {
      const amp = h * .42 * scale * (.18 + .82 * Math.abs(Math.sin(px * .21) * Math.sin(px * .047 + 1)));
      c.fillRect(px, y + h / 2 - amp, 1.6, amp * 2);
    }
  };
  clip('V3', .24, .72, '#a65fc0', '#d79bea', 0, label('Title'));
  clip('V2', .04, .38, '#c2703a', '#f0a46a', 1, label('Lower third'));
  clip('V2', .58, .96, '#c2703a', '#f0a46a', 1, label('Logo'));
  clip('V1', 0, 1, '#4b6fb5', '#9bbcff', 2, (a, b, y, h) => {
    const th = h - 16, tw = th * 16 / 9;
    for (let px = a; px < b; px += tw + 2) picture(still_, px, y + 16, tw, th);
    text('raw_take_01.mp4', a + 8, y + 9, 10, '#fff', 600);
  });
  clip('A1', 0, 1, '#1f6b50', '#57d6a4', 3, waves('#7fe8bd', 1));
  clip('A2', .08, .92, '#1d5a66', '#56c4d8', 4, waves('#8fdcec', .7));

  // playhead arrives at the cut point before the click
  const px = mix(lx + 2, cx, scrub);
  c.fillStyle = '#2d8ceb';
  c.beginPath(); c.moveTo(px - 7, ry + 3); c.lineTo(px + 7, ry + 3); c.lineTo(px + 7, ry + 11); c.lineTo(px, ry + 19); c.lineTo(px - 7, ry + 11); c.fill();
  c.fillRect(px - .75, ry + 16, 1.5, bottom - ry - 16);
  if (t > CUT) c.fillStyle = '#fff', c.fillRect(cx - .75, top, 1.5, (bottom - top) * out((t - CUT) / .14));

  // the mouse: to the razor tool, click, to the timeline, click
  if (t > .25) {
    const razorAt = [toolX(1) + 2, toolY + 2], cutAt = cutPoint, from = [x + w * .86, bottom - 40];
    const a = sine((t - .25) / (PICK - .33)), b = sine((t - PICK - .12) / (CUT - PICK - .24));
    const pos = b > 0 ? [mix(razorAt[0], cutAt[0], b) + Math.sin(b * Math.PI) * 46, mix(razorAt[1], cutAt[1], b)]
      : [mix(from[0], razorAt[0], a), mix(from[1], razorAt[1], a) - Math.sin(a * Math.PI) * 30];
    const bump = at => Math.pow(Math.cos(clamp(Math.abs(t - at) / .16) * Math.PI / 2), 2);
    const press = Math.max(bump(PICK), bump(CUT));
    wave(razorAt[0], razorAt[1], t - PICK); if (!clean) wave(cutAt[0], cutAt[1], t - CUT);
    c.globalAlpha = out((t - .25) / .2);
    pointer(pos[0], pos[1], press);
    if (t > PICK + .1) ICONS.razor(pos[0] + 30, pos[1] + 30, '#fff');
    c.globalAlpha = enter;
  }
  c.restore();

  // bottom bar: says what is happening
  c.globalAlpha = enter;
  c.save(); c.translate(0, rise);
  rect(x, H - footH, w, footH, '#1b1d21'); rect(x, H - footH, w, 1, '#2b2e34');
  const note = t < PICK ? 'Picking the razor tool' : t < CUT ? 'Cutting your video…' : 'Done. Opening…';
  rect(x, H - footH, w * clamp(t / SPLIT), 2, '#2d8ceb');
  text(note, x + 16, H - footH / 2 + 1, 14, '#f1f2f5', 600);
  text('Tap to skip', x + w - 16, H - footH / 2 + 1, 12, '#8d929c', 500, 'right');
  c.restore();
  c.globalAlpha = 1;
}

// The two halves are moved by the browser's compositor (transform and opacity only),
// so they stay smooth even while the page behind is being laid out.
function half(from, width) {
  const full = scene.width, sx = Math.round(from * D), sw = Math.min(full - sx, Math.round(width * D));
  const wrap = document.createElement('div');
  wrap.style.cssText = `position:absolute;top:0;left:${from}px;width:${width}px;height:${H}px;will-change:transform`;
  const sharp = document.createElement('canvas');
  sharp.width = sw; sharp.height = scene.height;
  sharp.getContext('2d').drawImage(scene, sx, 0, sw, scene.height, 0, 0, sw, scene.height);
  // the same half smeared sideways once, faded in while it moves fastest
  const N = 16, reach = Math.round(width * .16), soft = document.createElement('canvas'), g = soft.getContext('2d');
  soft.width = Math.round((width + reach) / 2); soft.height = Math.round(H / 2);
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 / N;
  for (let i = 0; i < N; i++) g.drawImage(sharp, reach / 2 * i / (N - 1) * 1, 0, width / 2, soft.height);
  sharp.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%';
  soft.style.cssText = `position:absolute;top:0;left:${-reach / 2}px;width:${width + reach}px;height:100%;opacity:0`;
  wrap.append(sharp, soft);
  return { wrap, sharp, soft };
}
// the click ripple keeps spreading while the screen opens
function ripple() {
  const r = document.createElement('div'), y = target ? target[1] : H / 2;
  r.style.cssText = `position:absolute;left:${W / 2 - 56}px;top:${y - 56}px;width:112px;height:112px;border-radius:50%;border:1.5px solid rgba(255,255,255,.7);background:rgba(255,255,255,.14);pointer-events:none`;
  box.append(r);
  r.animate([{ transform: 'scale(.3)', opacity: 1 }, { transform: 'scale(1.7)', opacity: 0 }], { duration: 700, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both' });
}
function startSplit() {
  splitting = true;
  clean = true; draw(); clean = false;
  const mid = Math.round(W / 2), sides = [half(0, mid), half(mid, W - mid)];
  sides.forEach(side => box.append(side.wrap));
  ripple();
  view.style.display = 'none';
  box.style.background = 'transparent';
  box.style.pointerEvents = 'none';
  const time = LENGTH * 1000;
  let move;
  sides.forEach((side, i) => {
    const far = (i ? 1 : -1) * (side.wrap.offsetWidth + side.wrap.offsetWidth * .12);
    move = side.wrap.animate([{ transform: 'translate3d(0,0,0)' }, { transform: `translate3d(${far}px,0,0)` }],
      { duration: time, easing: 'cubic-bezier(.62,0,.18,1)', fill: 'both' });
    side.soft.animate([{ opacity: 0 }, { opacity: .5, offset: .25 }, { opacity: 1, offset: .45 }, { opacity: .4, offset: .72 }, { opacity: 0 }], { duration: time, fill: 'both' });
    side.sharp.animate([{ opacity: 1 }, { opacity: .75, offset: .25 }, { opacity: .35, offset: .45 }, { opacity: .8, offset: .72 }, { opacity: 1 }], { duration: time, fill: 'both' });
  });
  move.onfinish = finish;
  setTimeout(finish, time + 400);
  arrive();
}

function arrive() {
  if (arrived) return;
  arrived = true;
  root.classList.remove('intro-on', 'intro-ready'); root.classList.add('arrive');
  setTimeout(() => root.classList.remove('arrive'), 2600);
}
function finish() { if (done) return; done = true; arrive(); box.remove(); removeEventListener('resize', resized); }
function frame(now) {
  if (done || splitting) return;
  if (!scene.width || !scene.height) { size(); return requestAnimationFrame(frame); }   // no size yet: wait
  // a slow frame slows the film a little and never skips part of it
  t += last ? Math.min((now - last) / 1000, 1 / 15) : 0;
  last = now;
  // lay the page out early, hidden behind the intro, so nothing stalls when the screen opens
  if (t >= ZOOM) root.classList.add('intro-ready');
  if (t >= SPLIT) return startSplit();
  draw(); v.drawImage(scene, 0, 0);
  requestAnimationFrame(frame);
}
// redraw straight away: a phone hiding its address bar must not flash a blank screen
const resized = () => { if (!splitting) { size(); if (last) { draw(); v.drawImage(scene, 0, 0); } } };
box.onclick = () => { if (!splitting && last) { t = SPLIT; startSplit(); } };
size();
addEventListener('resize', resized);
// begin once the two pictures are ready, so nothing pops in half way
let begun = false;
const begin = () => { if (!begun) { begun = true; requestAnimationFrame(frame); } };
still_.decode().then(begin, begin);
setTimeout(begin, 250);
setTimeout(finish, 9000);   // never leave a visitor stuck
})();
