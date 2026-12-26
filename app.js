const $ = s => document.querySelector(s);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* sound: synthesised, off until the visitor turns it on or presses Action */
let soundOn = false, ac;
// One soft, dry click (filtered noise). No beeps. `freq` only shifts how bright it is.
function tone(freq) {
  if (!soundOn) return;
  ac = ac || new AudioContext();
  const len = Math.floor(ac.sampleRate * .035), buf = ac.createBuffer(1, len, ac.sampleRate), data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 6);
  const src = ac.createBufferSource(), band = ac.createBiquadFilter(), g = ac.createGain();
  src.buffer = buf; band.type = 'bandpass'; band.frequency.value = Math.min(3200, 900 + freq); band.Q.value = .9;
  g.gain.value = .18;
  src.connect(band).connect(g).connect(ac.destination); src.start();
}
function setSound(v) { soundOn = v; $('#sound').textContent = v ? 'Sound on' : 'Sound off'; $('#sound').setAttribute('aria-pressed', v); }
$('#sound').onclick = () => { setSound(!soundOn); tone(880, .1); };

function flash() { const f = $('#flash'); if (still) return; f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); tone(1800, .05); }

/* demo scene: draw(context, t) where t runs 0 (raw) to 5 (final) */
const clamp = v => Math.max(0, Math.min(1, v));
const ease = v => 1 - Math.pow(1 - clamp(v), 3);

function person(c, x, y, s, graded) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = graded ? '#1f3a93' : '#6b6b70';
  c.beginPath(); c.roundRect(-130, 70, 260, 300, 90); c.fill();
  c.fillStyle = graded ? '#d9966b' : '#a89c94';
  c.fillRect(-28, 30, 56, 60);
  c.beginPath(); c.ellipse(0, -30, 78, 92, 0, 0, 7); c.fill();
  c.fillStyle = graded ? '#241815' : '#4a4746';
  c.beginPath(); c.ellipse(0, -90, 84, 48, 0, Math.PI, 7); c.fill();
  c.beginPath(); c.arc(-28, -35, 7, 0, 7); c.arc(28, -35, 7, 0, 7); c.fill();
  c.lineWidth = 6; c.strokeStyle = c.fillStyle; c.lineCap = 'round';
  c.beginPath(); graded ? c.arc(0, 0, 30, .3, 2.84) : c.moveTo(-20, 18) || c.lineTo(20, 18); c.stroke();
  c.restore();
}

function world(c, t, graded) {
  const W = 960, H = 540;
  const zoom = 1 + .16 * ease(t - 2);
  const shake = t < 1 ? Math.sin(t * 23 + 2) * 6 : 0;
  c.save(); c.translate(W / 2, H / 2); c.scale(zoom, zoom); c.translate(-W / 2 + shake, -H / 2);
  const g = c.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, graded ? '#0d3b66' : '#b9b6ae'); g.addColorStop(1, graded ? '#f08a4b' : '#97948d');
  c.fillStyle = g; c.fillRect(-60, -40, W + 120, H + 80);
  if (graded) {
    [[140,110,60],[820,150,90],[730,420,44],[230,390,34],[890,330,26]].forEach(([x,y,r]) => {
      c.fillStyle = 'rgba(255,214,150,.28)'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); });
  } else {
    c.fillStyle = '#85827b'; c.fillRect(90, 80, 170, 230); c.fillRect(700, 330, 190, 210);
  }
  const centred = ease(t - .6);
  person(c, 340 + 140 * centred, 250, 1.05, graded);
  c.restore();
}

function draw(c, t) {
  const W = 960, H = 540;
  c.clearRect(0, 0, W, H);
  world(c, t, false);
  const wipe = ease(t - 1);
  if (wipe > 0) {
    c.save(); c.beginPath(); c.rect(0, 0, W * wipe, H); c.clip(); world(c, t, true); c.restore();
    if (wipe < 1) { c.fillStyle = '#fff'; c.fillRect(W * wipe - 3, 0, 6, H); }
  }
  c.textAlign = 'center'; c.textBaseline = 'middle';
  if (t < 2.8) {
    c.font = '400 28px Poppins, sans-serif'; c.fillStyle = '#eee';
    c.fillText('um... so... hi, today I want to, uh...', W / 2, 500);
  } else {
    const words = ['STOP', 'SCROLLING.', 'WATCH', 'THIS'];
    const i = Math.min(3, Math.floor((t - 2.8) / .32));
    const pop = 1 + .35 * (1 - clamp((t - 2.8 - i * .32) / .18));
    c.save(); c.translate(W / 2, 440); c.scale(pop, pop);
    c.font = '800 72px Poppins, sans-serif'; c.lineWidth = 12; c.lineJoin = 'round';
    c.strokeStyle = '#0b0c12'; c.strokeText(words[i], 0, 0);
    c.fillStyle = i % 2 ? '#ffe14d' : '#fff'; c.fillText(words[i], 0, 0); c.restore();
  }
  const gfx = ease((t - 3.8) / .7);
  if (gfx > 0) {
    c.save(); c.translate(-340 + 370 * gfx, 0);
    c.fillStyle = 'rgba(255,255,255,.94)'; c.beginPath(); c.roundRect(0, 34, 300, 62, 31); c.fill();
    c.fillStyle = '#0a63ff'; c.beginPath(); c.arc(31, 65, 19, 0, 7); c.fill();
    c.fillStyle = '#14161c'; c.font = '700 20px Poppins, sans-serif'; c.textAlign = 'left';
    c.fillText('BAKI BILLAH EDITS', 62, 66); c.restore();
    c.save(); c.translate(820, 130); c.rotate(.2); c.scale(gfx, gfx);
    c.fillStyle = '#ff3b6b'; c.beginPath();
    for (let k = 0; k < 20; k++) { const r = k % 2 ? 48 : 70, a = k * Math.PI / 10; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    c.fill(); c.fillStyle = '#fff'; c.font = '800 28px Poppins, sans-serif'; c.textAlign = 'center'; c.fillText('NEW', 0, 2); c.restore();
  }
  if (t < 1) {
    c.fillStyle = '#ff3b30'; c.beginPath(); c.arc(42, 42, 10, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.font = '600 22px Poppins, sans-serif'; c.textAlign = 'left'; c.fillText('RAW', 62, 43);
  }
}

const stage = $('#stage').getContext('2d');
const wave = $('#wave');
for (let i = 0; i < 70; i++) { const s = document.createElement('s'); s.style.setProperty('--h', (20 + Math.abs(Math.sin(i * 1.7) * 80)) + '%'); wave.append(s); }
const steps = [...document.querySelectorAll('#steps li')], marks = [.1, 1, 2, 2.8, 3.8];
let running = false;

function show(t) {
  draw(stage, t);
  steps.forEach((li, i) => li.classList.toggle('on', t >= marks[i]));
  $('.timeline').classList.toggle('cut', t >= .1);
  $('#head').style.left = `calc(8px + (100% - 18px) * ${t / 5})`;
  $('#tc').textContent = '00:0' + Math.floor(t) + ':' + String(Math.floor((t % 1) * 24)).padStart(2, '0');
}
function play() {
  if (running) return;
  running = true; const start = performance.now(); let done = 0;
  $('#edit').textContent = 'Editing...'; $('#status').textContent = 'editing...';
  (function frame(now) {
    const t = Math.min(5, Math.max(0, (now - start) / 1000));
    show(t);
    if (done < 5 && t >= marks[done]) { tone(420 + done * 130, .09); done++; }
    if (t < 5) return requestAnimationFrame(frame);
    running = false; flash();
    $('#edit').textContent = 'Play it again'; $('#status').textContent = 'final_cut.mp4';
  })(start);
}
$('#edit').onclick = play;

function paint() { show(0); draw($('#before').getContext('2d'), 0); draw($('#after').getContext('2d'), 5); }
paint(); document.fonts.ready.then(() => { if (!running) paint(); });
$('#range').oninput = e => { $('#before').style.clipPath = `inset(0 ${100 - e.target.value}% 0 0)`; $('#handle').style.left = e.target.value + '%'; };

/* film strip */
const names = ['Reels', 'Shorts', 'YouTube videos', 'Motion graphics', 'Product promos', 'AI video', 'Logo animation'];
$('#roll').innerHTML = [...names, ...names].map(n => `<span>${n}</span>`).join('');

/* snapshot, colour grade, reveal, progress */
$('#snap').onclick = () => { flash(); const p = $('#photo'); p.classList.remove('develop'); void p.offsetWidth; p.classList.add('develop'); };
document.querySelectorAll('.grade button').forEach(b => b.onclick = () => {
  document.body.dataset.g = b.dataset.g;
  document.querySelectorAll('.grade button').forEach(x => x.setAttribute('aria-pressed', x === b));
  flash();
});
const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('show')), { threshold: .1 });
document.querySelectorAll('.rv').forEach(el => io.observe(el));
addEventListener('scroll', () => { $('#progress').style.transform = `scaleX(${scrollY / (document.body.scrollHeight - innerHeight)})`; }, { passive: true });
