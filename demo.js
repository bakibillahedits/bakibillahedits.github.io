/* =====================================================
   The two demos. Both are finished videos, rendered with motion blur
   by the pages in ../render/.
   demo-nature.mp4  the documentary (Edit this video)
   demo-food.mp4    before / after: raw picture on top, edit below
   ===================================================== */
(function () {
const W = 960, H = 540, END = 23, BUILD = 4.2;
const clamp = v => Math.max(0, Math.min(1, v));
const ease = v => 1 - Math.pow(1 - clamp(v), 3);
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
const nature = media('nature'), food = media('food');

/* ---------- hero: Edit this video ---------- */
const stage = $('#stage').getContext('2d');
stage.setTransform(4 / 3, 0, 0, 4 / 3, 0, 0);
const gradedShot = new Image(); gradedShot.src = 'demo-graded.jpg';
const full = img => { if (img.complete && img.naturalWidth) stage.drawImage(img, 0, 0, W, H); };
const steps = [...document.querySelectorAll('#steps li')], marks = [.2, .7, 1.4, 2.1, 2.8];
let mode = 'raw', elapsed = 0, started = 0;

function badge(label) {
  stage.fillStyle = 'rgba(0,0,0,.55)'; stage.beginPath(); stage.roundRect(24, 24, 40 + label.length * 14, 36, 18); stage.fill();
  stage.fillStyle = '#ff3b30'; stage.beginPath(); stage.arc(44, 42, 7, 0, 7); stage.fill();
  stage.font = '700 17px Poppins, sans-serif'; stage.fillStyle = '#fff'; stage.fillText(label, 58, 49);
}
let drawn = '';
function paintHero() {
  // nothing moves on the raw shot or a paused frame, so do not draw it again
  const key = mode === 'editing' ? '' : mode + (mode === 'final' ? nature.video.currentTime : nature.poster.complete);
  if (key && key === drawn) return;
  drawn = mode === 'final' && nature.video.readyState < 2 ? '' : key;
  if (mode === 'final') {
    if (nature.video.readyState >= 2) stage.drawImage(nature.video, 0, 0, W, H);
    return;
  }
  full(nature.poster);
  if (mode === 'raw') return badge('RAW');
  // building: the grade wipes across, then the finished film starts
  const wipe = ease((elapsed - .7) / 1.2);
  if (wipe > 0) {
    stage.save(); stage.beginPath(); stage.rect(0, 0, W * wipe, H); stage.clip(); full(gradedShot); stage.restore();
    if (wipe < 1) {
      const x = W * wipe, g = stage.createLinearGradient(x - 110, 0, x + 6, 0);
      g.addColorStop(0, 'rgba(255,180,90,0)'); g.addColorStop(1, 'rgba(255,230,190,.9)');
      stage.fillStyle = g; stage.fillRect(x - 110, 0, 116, H);
    }
  }
  const bars = 34 * ease((elapsed - 1.4) / .6);
  stage.fillStyle = '#000'; stage.fillRect(0, 0, W, bars); stage.fillRect(0, H - bars, W, bars);
  const dip = (elapsed - BUILD + .5) / .5;
  if (dip > 0) { stage.fillStyle = `rgba(0,0,0,${clamp(dip)})`; stage.fillRect(0, 0, W, H); }
}

$('#edit').onclick = () => {
  nature.video.currentTime = 0;
  nature.video.play().catch(() => {});
  mode = 'editing'; elapsed = 0; started = performance.now();
  $('#edit').textContent = 'Editing...'; $('#status').textContent = 'editing...';
  steps.forEach(li => li.classList.remove('on'));
  flash();
};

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
const visible = new Map();
const watch = new IntersectionObserver(es => es.forEach(e => {
  const m = e.target.id === 'compare' ? food : nature;
  visible.set(m, e.isIntersecting);
  if (m === food) {
    if (e.isIntersecting && !still) m.video.play().catch(() => {});
    else m.video.pause();
  } else if (mode !== 'raw') {
    if (e.isIntersecting) m.video.play().catch(() => {}); else m.video.pause();
  }
}), { threshold: .25 });
watch.observe($('.monitor')); watch.observe($('#compare'));

function frame(now) {
  if (mode === 'editing') {
    elapsed = (now - started) / 1000;   // real time, even when frames are slow
    steps.forEach((li, i) => li.classList.toggle('on', elapsed >= marks[i]));
    $('.timeline').classList.toggle('cut', elapsed >= marks[0]);
    if (elapsed >= BUILD) {
      mode = 'final'; nature.video.currentTime = 0;
      $('#edit').textContent = 'Edit it again'; $('#status').textContent = 'final_cut.mp4';
    }
  }
  if (visible.get(nature) !== false) {
    paintHero();
    const at = mode === 'raw' ? 0 : nature.video.currentTime;
    $('#head').style.left = `calc(8px + (100% - 18px) * ${at / END})`;
    $('#tc').textContent = '00:' + String(Math.floor(at)).padStart(2, '0') + ':' + String(Math.floor((at % 1) * 25)).padStart(2, '0');
  }
  if (visible.get(food)) {
    if (sweep < 3.2 && !food.video.paused) {
      sweep = food.video.currentTime;
      if (sweep < 3.2) setRange(sweep < .9 ? 92 : sweep < 2.2 ? mix(92, 8, soft((sweep - .9) / 1.3)) : mix(8, 40, soft((sweep - 2.2) / 1)));
    }
    paintCompare();
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
// fetch the hero film once the page itself has arrived
addEventListener('load', () => setTimeout(() => { if (mode === 'raw') { nature.video.preload = 'auto'; nature.video.load(); } }, 2500));
document.fonts.ready.then(() => { drawn = ''; });
// phones may not decode until a touch: the posters cover that
[nature, food].forEach(m => { m.poster.onload = () => { drawn = shown = ''; paintHero(); paintCompare(); }; });
gradedShot.onload = () => { drawn = ''; };
})();
