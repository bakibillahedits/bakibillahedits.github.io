/* ---------- intro: cut this ---------- */
(function () {
  const clip = $('#cutclip'), razor = $('#razor');
  const pos = e => { const r = clip.getBoundingClientRect(); return Math.max(8, Math.min(92, (e.clientX - r.left) / r.width * 100)); };
  clip.onpointermove = e => { if (!clip.classList.contains('done')) razor.style.left = pos(e) + '%'; };
  clip.onclick = e => {
    if (clip.classList.contains('done')) return;
    const x = e.detail ? pos(e) : 50; // keyboard press cuts in the middle
    clip.querySelector('.a').style.right = (100 - x) + '%';
    clip.querySelector('.b').style.left = x + '%';
    clip.classList.add('done');
    flash();
    setTimeout(() => $('#intro').classList.add('open'), 450);
    setTimeout(enter, 1500);
  };
})();

/* ---------- quiet backdrop: thin audio waves and a timecode ruler ---------- */
(function () {
  const cv = document.createElement('canvas');
  cv.id = 'bgtl'; cv.setAttribute('aria-hidden', 'true'); document.body.prepend(cv);
  const c = cv.getContext('2d');
  let W = 0, H = 0;
  function frame(now) {
    if (W !== innerWidth || H !== innerHeight) { W = cv.width = innerWidth; H = cv.height = innerHeight; }
    c.clearRect(0, 0, W, H);
    const t = now / 1000, s = scrollY * .15;
    [['255,180,84', .72, 46, .0], ['120,205,215', .8, 34, 2.1]].forEach(([rgb, level, amp, phase]) => {
      const g = c.createLinearGradient(0, 0, W, 0);
      g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(.5, `rgba(${rgb},.16)`); g.addColorStop(1, `rgba(${rgb},0)`);
      c.strokeStyle = g; c.lineWidth = 1;
      c.beginPath();
      for (let x = 0; x < W; x += 6) {
        const a = Math.abs(Math.sin((x + s) * .011 + t * .5 + phase) * Math.sin((x + s) * .0037 - t * .23)) * amp + 1;
        c.moveTo(x, H * level - a); c.lineTo(x, H * level + a);
      }
      c.stroke();
    });
    c.fillStyle = 'rgba(170,178,192,.16)';
    const off = (t * 6 + s) % 12;
    for (let x = -off; x < W; x += 12) c.fillRect(x, 0, 1, 5);
    if (!still) requestAnimationFrame(frame);
  }
  if (!lite) requestAnimationFrame(frame);
})();