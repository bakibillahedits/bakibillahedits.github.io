/* ---------- text and numbers from content.js ---------- */
// If content.js has a typing mistake, the page keeps working with the text written in index.html.
const S = typeof SITE !== 'undefined' ? SITE : null;
const WA = S ? S.whatsapp : '8801303946873';
const MAIL = S ? S.email : 'bakibillahedits@gmail.com';
const ytId = link => { const m = String(link || '').match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/); return m ? m[1] : /^[\w-]{11}$/.test(link) ? link : ''; };
const onMyPc = ['localhost', '127.0.0.1', ''].includes(location.hostname);
const REELS = (S ? S.videos : []).map(v => ({ ...v, id: ytId(v.link) })).filter(v => v.id || onMyPc);
if (S) {
  document.querySelectorAll('#about .about > div:last-child > p').forEach((p, i) => { if (S.about[i]) p.textContent = S.about[i]; });
  $('#about .chips').replaceChildren(...S.tools.map(t => Object.assign(document.createElement('li'), { textContent: t })));
  document.querySelectorAll('[data-pick]').forEach(b => {
    const foot = b.closest('.foot'), k = b.dataset.pick;
    foot.querySelector('.price').textContent = '$' + S.prices[k];
    foot.querySelector('span').textContent = S.delivery[k];
  });
  const wa = $('#contact a[href*="wa.me"]'), em = $('#contact a[href^="mailto"]');
  wa.href = 'https://wa.me/' + WA; wa.textContent = 'WhatsApp ' + S.whatsappShown;
  em.href = 'mailto:' + MAIL; em.textContent = MAIL;
  $('#reels .more a').href = S.drive;
  const links = Object.entries(S.profiles || {}).filter(([, url]) => url);
  if (links.length) $('#profiles').replaceChildren(...links.map(([name, url]) => Object.assign(document.createElement('a'), { href: url, textContent: name, target: '_blank', rel: 'noopener', className: 'btn ghost' })));
  else $('#find').remove();
}
/* ---------- intro (the cut itself is in cut.js) ---------- */
const intro = $('#intro');
let seen = false; try { seen = sessionStorage.getItem('seen'); } catch (e) {}
function enter() { intro.classList.add('gone'); try { sessionStorage.setItem('seen', 1); } catch (e) {} }
if (seen || still) intro.classList.add('gone');
$('#skip').onclick = enter;
/* ---------- light: dust in the beams and a follow spot ---------- */
addEventListener('pointermove', e => { const s = $('#spot').style; s.setProperty('--x', e.clientX + 'px'); s.setProperty('--y', e.clientY + 'px'); }, { passive: true });
const dust = $('#dust'), dc = dust.getContext('2d');
const specks = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.8 + .3, v: Math.random() * .0004 + .00008, p: Math.random() * 6 }));
function floatDust(now) {
  if (dust.width !== innerWidth || dust.height !== innerHeight) { dust.width = innerWidth; dust.height = innerHeight; }
  dc.clearRect(0, 0, dust.width, dust.height);
  specks.forEach(s => {
    s.y = (s.y - s.v + 1) % 1;
    dc.fillStyle = `rgba(255,225,180,${.18 + .22 * Math.sin(now / 900 + s.p)})`;
    dc.beginPath(); dc.arc((s.x + Math.sin(now / 4000 + s.p) * .02) * dust.width, s.y * dust.height, s.r, 0, 7); dc.fill();
  });
  if (!still) requestAnimationFrame(floatDust);
}
if (!lite) requestAnimationFrame(floatDust);

/* ---------- showreel: phones for vertical videos, screens for wide ones ---------- */
const player = $('#player');
function openVideo(r) {
  $('#vtitle').textContent = r.title;
  $('#vbox').innerHTML = r.id
    ? `<iframe class="${r.tall ? 'tall' : ''}" src="https://www.youtube-nocookie.com/embed/${r.id}?autoplay=1&rel=0" allow="autoplay; encrypted-media; fullscreen" allowfullscreen title="${r.title}"></iframe>`
    : '<p>This video will be added soon.</p>';
  player.showModal();
}
REELS.forEach((r, i) => {
  const b = document.createElement('button');
  b.className = `work tint${i % 8} ${r.tall ? 'tall' : 'wide'}`;
  if (r.id) b.style.backgroundImage = `url(https://i.ytimg.com/vi/${r.id}/hqdefault.jpg)`;
  b.innerHTML = `<i>&#9654;</i><span><b>${r.title}</b><small>${r.cat}${r.tall ? ', 9:16' : ''}</small></span>`;
  b.onclick = () => openVideo(r);
  $(r.tall ? '#phones' : '#screens').append(b);
});
[['#phones', 0], ['#screens', 1]].forEach(([id]) => { const box = $(id); if (!box.children.length) { box.previousElementSibling.remove(); box.remove(); } });
if (!REELS.length) $('#reels .sub').textContent = 'My samples are in the Drive folder below.';
player.onclose = () => { $('#vbox').innerHTML = ''; };
player.onclick = e => { if (e.target === player) player.close(); };
/* ---------- print your own ticket ---------- */
const TYPES = { reel: ['Reel or Short', 20], motion: ['Motion graphics reel', 45], youtube: ['YouTube video, 10 min or shorter', 80], promo: ['Product promo, 60 sec or shorter', 60], logo: ['Logo animation', 30] };
if (S) Object.entries(TYPES).forEach(([k, v]) => v[1] = S.prices[k]);
const EXTRAS = { gfx: ['Motion graphics', 25], grade: ['Colour grade', 10], cut: ['One vertical cut for Shorts', 15] };
if (S) Object.entries(EXTRAS).forEach(([k, v]) => v[1] = S.extras[k]);
const order = { type: 'reel', qty: 1, extras: new Set() };
function chips(box, data, on, click) {
  box.innerHTML = '';
  Object.entries(data).forEach(([k, [name, price]]) => {
    const b = document.createElement('button');
    b.textContent = box.id === 'extras' ? `${name} +$${price}` : name;
    b.setAttribute('aria-pressed', on(k));
    b.onclick = () => { click(k); render(); };
    box.append(b);
  });
}
function allowed(k) {
  if (k === 'gfx') return !['motion', 'logo'].includes(order.type);
  if (k === 'cut') return ['youtube', 'promo'].includes(order.type);
  return order.type !== 'logo';
}
function render() {
  [...order.extras].forEach(k => { if (!allowed(k)) order.extras.delete(k); });
  chips($('#types'), TYPES, k => k === order.type, k => order.type = k);
  chips($('#extras'), Object.fromEntries(Object.entries(EXTRAS).filter(([k]) => allowed(k))), k => order.extras.has(k), k => order.extras.has(k) ? order.extras.delete(k) : order.extras.add(k));
  if (!$('#extras').children.length) $('#extras').textContent = 'No extras for this one.';
  $('#qty').textContent = order.qty;
  const [name, price] = TYPES[order.type];
  const lines = [[`${order.qty} x ${name}`, price * order.qty], ...[...order.extras].map(k => [`${order.qty} x ${EXTRAS[k][0]}`, EXTRAS[k][1] * order.qty])];
  const total = lines.reduce((s, l) => s + l[1], 0);
  const slip = $('#slip');
  slip.innerHTML = '<h4>Your ticket</h4>' + lines.map(([a, b]) => `<p><span>${a}</span><span>$${b}</span></p>`).join('') + `<p class="total"><span>Estimate</span><span>$${total}</span></p><small>Starting price. It can change with the amount of raw footage and detail. I confirm the final price and date in writing before I start.</small>`;
  slip.style.animation = 'none'; void slip.offsetWidth; slip.style.animation = '';
  send();
  function send() {
    const note = $('#msg').value.trim();
    const text = ['Hi Baki, here is my ticket:', ...lines.map(([a, b]) => `${a}: $${b}`), `Estimate: $${total}`, note && `Notes: ${note}`].filter(Boolean).join('\n');
    $('#wa').href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text);
    $('#mail').href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Video editing ticket') + '&body=' + encodeURIComponent(text);
  }
}
$('#minus').onclick = () => { order.qty = Math.max(1, order.qty - 1); render(); };
$('#plus').onclick = () => { order.qty = Math.min(30, order.qty + 1); render(); };
$('#msg').oninput = render;
document.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => { order.type = b.dataset.pick; render(); flash(); $('#builder').scrollIntoView({ behavior: 'smooth' }); });
render();
