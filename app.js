const $ = s => document.querySelector(s);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
// phones and tablets get the light version: same page, without the costly background effects
const lite = matchMedia('(pointer: coarse), (max-width: 900px)').matches;
if (lite) document.documentElement.classList.add('lite');

function flash() { const f = $('#flash'); if (still) return; f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); }

/* the two video demos are in demo.js */
const wave = $('#wave');
for (let i = 0; i < 70; i++) { const s = document.createElement('s'); s.style.setProperty('--h', (20 + Math.abs(Math.sin(i * 1.7) * 80)) + '%'); wave.append(s); }
$('#range').oninput = e => { $('#before').style.clipPath = `inset(0 ${100 - e.target.value}% 0 0)`; $('#handle').style.left = e.target.value + '%'; };

/* film strip */
const names = ['Reels', 'Shorts', 'YouTube videos', 'Motion graphics', 'Product promos', 'AI video', 'Logo animation'];
$('#roll').innerHTML = [...names, ...names].map((n, i) => `<span data-n="&#9656; ${i % names.length + 1}A">${n}</span>`).join('');

/* snapshot, colour grade, reveal, progress */
$('#snap').onclick = () => { flash(); const p = $('#photo'); p.classList.remove('develop'); void p.offsetWidth; p.classList.add('develop'); };
document.querySelectorAll('.grade button').forEach(b => b.onclick = () => {
  document.body.dataset.g = b.dataset.g;
  document.querySelectorAll('.grade button').forEach(x => x.setAttribute('aria-pressed', x === b));
  flash();
});
const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('show')), { threshold: .1 });
document.querySelectorAll('.rv').forEach(el => io.observe(el));

