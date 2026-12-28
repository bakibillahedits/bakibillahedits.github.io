/* =====================================================
   Before / after demo. demo-food.mp4 has the raw picture on top and
   the edit below. The hero demo is in autoedit.js.
   ===================================================== */
(function () {
const W = 960, H = 540;
const clamp = v => Math.max(0, Math.min(1, v));
const soft = v => { v = clamp(v); return v * v * (3 - 2 * v); };
const mix = (a, b, k) => a + (b - a) * k;

function media(name) {
  const video = document.createElement('video');
  video.muted = true; video.loop = true; video.playsInline = true; video.preload = 'none';
  video.setAttribute('muted', ''); video.setAttribute('playsinline', '');
  video.src = `demo-${name}${lite ? '-s' : ''}.mp4`;
  video.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:0;pointer-events:none';
  document.body.append(video);
  const poster = new Image(); poster.src = `demo-${name}.jpg`;
  return { video, poster };
}
const food = media('food');

/* ---------- before / after ---------- */
const before = $('#before').getContext('2d'), after = $('#after').getContext('2d');
let shown = '';
function paintCompare() {
  const v = food.video;
  const src = v.readyState >= 2 ? v : food.poster.complete && food.poster.naturalWidth ? food.poster : null;
  if (!src) return;
  const key = src === v ? v.currentTime : 'poster';
  if (key === shown) return;
  shown = key;
  const fw = src.videoWidth || src.naturalWidth, half = (src.videoHeight || src.naturalHeight) / 2;
  before.drawImage(src, 0, 0, fw, half, 0, 0, W, H);
  after.drawImage(src, 0, half, fw, half, 0, 0, W, H);
}
// the handle sweeps across once, until the visitor takes over
const range = $('#range');
let sweep = -1;
range.addEventListener('pointerdown', () => sweep = 99);
range.addEventListener('keydown', () => sweep = 99);
const setRange = v => { range.value = v; range.dispatchEvent(new Event('input')); };

$('#cplay').onclick = () => { food.video.currentTime = 0; sweep = -1; food.video.play().catch(() => {}); };

/* ---------- loop and visibility ---------- */
let seenNow = false;
new IntersectionObserver(es => es.forEach(e => {
  seenNow = e.isIntersecting;
  if (seenNow && !still) food.video.play().catch(() => {}); else food.video.pause();
}), { threshold: .25 }).observe($('#compare'));

function frame() {
  if (seenNow) {
    if (sweep < 3.2 && !food.video.paused) {
      sweep = food.video.currentTime;
      if (sweep < 3.2) setRange(sweep < .9 ? 92 : sweep < 2.2 ? mix(92, 8, soft((sweep - .9) / 1.3)) : mix(8, 40, soft((sweep - 2.2) / 1)));
    }
    paintCompare();
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
// phones may not decode until a touch: the poster covers that
food.poster.onload = () => { shown = ''; paintCompare(); };
})();