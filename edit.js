// Bottom timeline: one clip per section, red playhead follows the scroll.
const parts = [['top', 'Intro'], ['reels', 'Work'], ['compare', 'Compare'], ['prices', 'Pricing'], ['about', 'About'], ['contact', 'Contact']];
const tl = document.createElement('nav');
tl.className = 'tl'; tl.setAttribute('aria-label', 'Page timeline');
const head = document.createElement('i'); head.id = 'playhead';
const clips = parts.map(([id, name]) => {
  const b = document.createElement('button'), el = document.getElementById(id);
  b.textContent = name; b.onclick = () => el.scrollIntoView({ behavior: 'smooth' });
  tl.append(b); return [b, el];
});
tl.append(head); document.body.append(tl);
let range = 1;
function sizeClips() { clips.forEach(([b, el]) => b.style.flex = el.offsetHeight + ' 1 0'); range = Math.max(1, document.body.scrollHeight - innerHeight); moveHead(); }
function moveHead() { head.style.transform = `translateX(${Math.min(1, scrollY / range) * (tl.clientWidth - 2)}px)`; }
addEventListener('scroll', moveHead, { passive: true });
addEventListener('resize', sizeClips);
addEventListener('load', sizeClips);
sizeClips();
