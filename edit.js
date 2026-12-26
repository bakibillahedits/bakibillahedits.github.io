// Bottom timeline: one clip per section, red playhead follows the scroll.
const parts = [['top', 'Intro'], ['compare', 'Compare'], ['reels', 'Work'], ['prices', 'Pricing'], ['about', 'About'], ['contact', 'Contact']];
const tl = document.createElement('nav');
tl.className = 'tl'; tl.setAttribute('aria-label', 'Page timeline');
const head = document.createElement('i'); head.id = 'playhead';
const clips = parts.map(([id, name]) => {
  const b = document.createElement('button'), el = document.getElementById(id);
  b.textContent = name; b.onclick = () => el.scrollIntoView({ behavior: 'smooth' });
  tl.append(b); return [b, el];
});
tl.append(head); document.body.append(tl);
function sizeClips() { clips.forEach(([b, el]) => b.style.flex = el.offsetHeight + ' 1 0'); moveHead(); }
function moveHead() { head.style.left = `calc(${Math.min(1, scrollY / Math.max(1, document.body.scrollHeight - innerHeight)) * 100}% - 1px)`; }
addEventListener('scroll', moveHead, { passive: true });
addEventListener('resize', sizeClips);
addEventListener('load', sizeClips);
sizeClips();
