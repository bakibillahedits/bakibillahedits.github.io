/* ---------- text and numbers from content.js ---------- */
// If content.js has a typing mistake, the page keeps working with the text written in index.html.
const S = typeof SITE !== 'undefined' ? SITE : null;
const WA = S ? S.whatsapp : '8801303946873';
const MAIL = S ? S.email : 'bakibillahedits@gmail.com';
const ytId = link => { const m = String(link || '').match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/); return m ? m[1] : /^[\w-]{11}$/.test(link) ? link : ''; };
const onMyPc = ['localhost', '127.0.0.1', ''].includes(location.hostname);
const REELS = (S ? S.videos : []).map(v => ({ ...v, id: ytId(v.link) })).filter(v => v.file || v.id || onMyPc);
if (S) {
  document.querySelectorAll('#about .about > div:last-child > p').forEach((p, i) => { if (S.about[i]) p.textContent = S.about[i]; });
  $('#about .chips').replaceChildren(...S.tools.map(t => Object.assign(document.createElement('li'), { textContent: t })));
  document.querySelectorAll('[data-pick]').forEach(b => {
    const foot = b.closest('.foot'), k = b.dataset.pick;
    foot.querySelector('.price').textContent = '$' + S.prices[k];
    foot.querySelector('span').textContent = S.delivery[k];
  });
  $('#reels .more a').href = S.drive;
  const links = Object.entries(S.profiles || {}).filter(([, url]) => url);
  if (links.length) $('#profiles').replaceChildren(...links.map(([name, url]) => Object.assign(document.createElement('a'), { href: url, innerHTML: '<i>' + ({ Fiverr: 'fi', Upwork: 'up', YouTube: '&#9654;', Facebook: 'f', Instagram: 'ig', X: 'X' }[name] || name.slice(0, 2).toLowerCase()) + '</i>' + name, target: '_blank', rel: 'noopener', className: 'prof p-' + name.toLowerCase() })));
  else $('#find').remove();
}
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
  if (r.file) playFile(r);
  else $('#vbox').innerHTML = r.id
    ? `<iframe class="${r.tall ? 'tall' : ''}" src="https://www.youtube-nocookie.com/embed/${r.id}?autoplay=1&rel=0" allow="autoplay; encrypted-media; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen title="${r.title}"></iframe>`
    : '<p>This video will be added soon.</p>';
  player.showModal();
}
// a plain player: tap to play or pause, a thin line to seek, sound and full screen
function playFile(r) {
  $('#vbox').innerHTML = `<div class="vp wait"><video class="${r.tall ? 'tall' : 'wide'}" src="${r.file}.mp4" poster="${r.file}.jpg" preload="auto" autoplay playsinline></video><i class="big"></i><div class="ui"><div class="seek"><u><s></s></u></div><button type="button" class="snd">SOUND ON</button><button type="button" class="fs" aria-label="Full screen">&#x26F6;</button></div></div>`;
  const box = $('#vbox .vp'), v = box.querySelector('video'), bar = box.querySelector('s'), seek = box.querySelector('.seek'), snd = box.querySelector('.snd');
  let timer;
  const wake = () => { box.classList.remove('idle'); clearTimeout(timer); timer = setTimeout(() => box.classList.add('idle'), 2200); };
  const toggle = () => v.paused ? v.play().catch(() => {}) : v.pause();
  v.onclick = () => { toggle(); wake(); };
  v.onplay = () => box.classList.remove('paused');
  v.onpause = () => box.classList.add('paused');
  v.onwaiting = () => box.classList.add('wait');
  v.onplaying = v.oncanplay = () => box.classList.remove('wait');
  v.ontimeupdate = () => { bar.style.transform = `scaleX(${v.currentTime / v.duration || 0})`; };
  v.onended = () => box.classList.add('paused');
  const go = e => { const b = seek.getBoundingClientRect(); if (v.duration) v.currentTime = v.duration * Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)); wake(); };
  seek.onpointerdown = e => { seek.setPointerCapture(e.pointerId); go(e); };
  seek.onpointermove = e => { if (e.buttons) go(e); };
  snd.onclick = () => { v.muted = !v.muted; snd.textContent = v.muted ? 'SOUND OFF' : 'SOUND ON'; };
  box.querySelector('.fs').onclick = () => (box.requestFullscreen || (() => v.webkitEnterFullscreen && v.webkitEnterFullscreen())).call(box);
  box.onpointermove = wake; wake();
  v.play().catch(() => box.classList.add('paused'));
}
REELS.forEach((r, i) => {
  const b = document.createElement('button');
  b.className = `work tint${i % 8} ${r.tall ? 'tall' : 'wide'}`;
  if (r.file) b.style.backgroundImage = `url(${r.file}.jpg)`; else if (r.id) b.style.backgroundImage = `url(https://i.ytimg.com/vi/${r.id}/hqdefault.jpg)`;
  b.innerHTML = `<i>&#9654;</i><span><b>${r.title}</b><small>${r.cat}${r.tall ? ', 9:16' : ''}${r.note ? ' <em>' + r.note + '</em>' : ''}</small></span>`;
  b.onclick = () => openVideo(r);
  $(r.tall ? '#phones' : '#screens').append(b);
});
[['#phones', 0], ['#screens', 1]].forEach(([id]) => { const box = $(id); if (!box.children.length) { box.previousElementSibling.remove(); box.remove(); } });
if (!REELS.length) $('#reels .sub').textContent = 'My samples are in the Drive folder below.';
player.onclose = () => { $('#vbox').innerHTML = ''; };
player.onclick = e => { if (e.target === player) player.close(); };
function setMail(a, subject, body) {
  const q = encodeURIComponent;
  if (lite) a.href = 'mailto:' + MAIL + '?subject=' + q(subject) + '&body=' + q(body);
  else { a.href = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + q(MAIL) + '&su=' + q(subject) + '&body=' + q(body); a.target = '_blank'; a.rel = 'noopener'; }
}

/* ---------- print your own ticket ---------- */
const TYPES = { basic: ['Basic, up to 60 sec', 25], standard: ['Standard, up to 2 min', 50], premium: ['Premium, up to 5 min', 100] };
if (S) Object.entries(TYPES).forEach(([k, v]) => v[1] = S.prices[k]);
const EXTRAS = { gfx: ['Motion graphics', 25], grade: ['Colour grade', 10], cut: ['One vertical cut for Shorts', 15] };
if (S) Object.entries(EXTRAS).forEach(([k, v]) => v[1] = S.extras[k]);
const order = { type: 'basic', qty: 1, extras: new Set() };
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
// an extra is offered only when the package does not already include it
function allowed(k) {
  return { basic: ['gfx', 'grade'], standard: ['cut'], premium: ['cut'] }[order.type].includes(k);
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
    setMail($('#mail'), 'Video editing ticket', text);
  }
}
$('#minus').onclick = () => { order.qty = Math.max(1, order.qty - 1); render(); };
$('#plus').onclick = () => { order.qty = Math.min(30, order.qty + 1); render(); };
$('#msg').oninput = render;
/* ticket buttons: book straight away, or add extras first */
const ICON = {
  wa: '<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="#25d366" d="M16 2a14 14 0 0 0-12 21.2L2 30l7-1.9A14 14 0 1 0 16 2z"/><path fill="#fff" d="M12.3 9.2c-.4-.8-.8-.8-1.2-.8h-1c-.4 0-.9.1-1.4.7-.5.500-1.8 1.800-1.8 4.3s1.8 5 2.1 5.300c.3.400 3.600 5.700 8.900 7.800 4.400 1.700 5.300 1.400 6.200 1.300 1-.1 3.100-1.300 3.500-2.500.4-1.200.4-2.3.3-2.500-.1-.2-.5-.4-1-.6l-3.500-1.7c-.5-.2-.8-.3-1.2.3-.4.500-1.300 1.700-1.600 2-.3.400-.6.400-1.1.1-.5-.2-2.200-.8-4.100-2.600-1.500-1.300-2.500-3-2.800-3.500-.3-.5 0-.8.2-1l.8-.9c.2-.3.3-.5.5-.9.2-.3.1-.6 0-.9z" transform="translate(16 16) scale(.74) translate(-17.500 -17.500)"/></svg>',
  mail: '<svg viewBox="0 -2 48 40" aria-hidden="true"><path fill="#4285f4" d="M3 36h8V16L0 8v25a3 3 0 0 0 3 3z"/><path fill="#34a853" d="M37 36h8a3 3 0 0 0 3-3V8l-11 8z"/><path fill="#fbbc04" d="M37 3v13l11-8V5c0-4-4.500-6.200-7.600-3.800z"/><path fill="#ea4335" d="M11 16V3l13 9.700L37 3v13l-13 9.700z"/><path fill="#c5221f" d="M0 5v3l11 8V3L7.600 1.200C4.500-1.2 0 1 0 5z"/></svg>'
};
const row = (kind, title, small) => `<b>${ICON[kind]}</b><span>${title}<small>${small}</small></span><em>&#8250;</em>`;
const book = document.createElement('dialog');
book.id = 'book';
book.innerHTML = '<h3></h3><p class="what"></p><a class="send" id="bwa" target="_blank" rel="noopener"></a><a class="send" id="bmail"></a><p class="addr"></p><button type="button" class="shut">Close</button>';
document.body.append(book);
$('#bwa').innerHTML = row('wa', 'WhatsApp', 'Chat with me directly');
$('#bmail').innerHTML = row('mail', 'Gmail', 'Send me an email');
[['#wa', 'wa', 'Send on WhatsApp', 'Your ticket is filled in'], ['#mail', 'mail', 'Send with Gmail', 'Your ticket is filled in']].forEach(([id, kind, a, b]) => { $(id).className = 'send'; $(id).innerHTML = row(kind, a, b); });
book.querySelector('.addr').textContent = 'Or write to ' + MAIL;
book.querySelector('.shut').onclick = () => book.close();
book.onclick = e => { if (e.target === book) book.close(); };
function openBook(k) {
  const [name, price] = TYPES[k];
  const text = ['Hi Baki, I want to book: ' + name, 'Starting price: $' + price, 'My footage, style and deadline: '].join('\n');
  book.querySelector('h3').textContent = name;
  book.querySelector('.what').textContent = 'From $' + price + '. Where should we talk?';
  $('#bwa').href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text);
  setMail($('#bmail'), 'Booking: ' + name, text);
  book.showModal();
}
document.querySelectorAll('[data-pick]').forEach(b => {
  const k = b.dataset.pick;
  const more = Object.assign(document.createElement('button'), { className: 'extra', textContent: 'Add extras' });
  more.onclick = () => { order.type = k; render(); openStudio(); };
  const two = Object.assign(document.createElement('div'), { className: 'two' });
  b.replaceWith(two); two.append(b, more);
  b.onclick = () => openBook(k);
});

/* "Add extras" opens the order builder as a page of its own */
const studio = document.createElement('dialog');
studio.id = 'studio';
studio.innerHTML = '<header><button type="button">&#8592; Back</button><b>Customise your order</b></header><div></div>';
document.body.append(studio);
const builder = $('#builder'), home = document.createElement('div');
function openStudio() {
  home.style.height = builder.offsetHeight + 'px';
  builder.replaceWith(home);
  builder.classList.add('show');
  studio.lastElementChild.append(builder);
  studio.showModal();
  studio.scrollTop = 0;
  try { history.pushState({ studio: true }, ''); } catch (e) {}
}
// put the builder back where it was; safe to call more than once
function closeStudio() {
  if (studio.open) studio.close();
  if (home.isConnected) home.replaceWith(builder);
  if (history.state && history.state.studio) history.back();
}
studio.querySelector('button').onclick = closeStudio;
studio.onclose = closeStudio;
studio.oncancel = e => { e.preventDefault(); closeStudio(); };
addEventListener('popstate', () => { if (home.isConnected) closeStudio(); });   // the phone's back button
render();

/* ---------- contact: the last scene ---------- */
const shown = S ? S.whatsappShown : '+880 1303-946873';
$('#cwa').href = 'https://wa.me/' + WA;
$('#cwa').innerHTML = row('wa', 'WhatsApp', shown);
setMail($('#cmail'), 'Video editing', 'Hi Baki, ');
$('#cmail').innerHTML = row('mail', 'Gmail', MAIL);
// clients abroad can see what time it is for me
function tick() {
  try { $('#clock').textContent = 'My local time in Bangladesh: ' + new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Dhaka' }).format(new Date()); $('#clock').hidden = false; } catch (e) {}
}
tick(); setInterval(tick, 30000);
