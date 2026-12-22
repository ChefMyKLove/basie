// Basie's photo carousel: buttons, dots, arrow keys, and a slow slideshow that stops as soon as anyone touches it
// (and never starts for people who ask for reduced motion).
(() => {
  const track = document.getElementById('track'), dots = document.getElementById('cdots'), count = document.getElementById('ccount');
  if (!track) return;
  const slides = [...track.children], n = slides.length;
  let i = 0, timer = 0, stopped = false;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 99 dots would be a wall of dots: with many photos the counter and buttons do the job
  if (n <= 24) slides.forEach((_, k) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Photo ' + (k + 1) + ' of ' + n); b.addEventListener('click', () => { stop(); go(k); }); dots.append(b); });
  function mark() { [...dots.children].forEach((b, k) => k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); count.textContent = (i + 1) + ' of ' + n; }
  function go(k) { i = (k + n) % n; track.scrollTo({ left: slides[i].offsetLeft - track.offsetLeft, behavior: reduce ? 'auto' : 'smooth' }); mark(); }
  function stop() { stopped = true; clearInterval(timer); }
  // keep the dots in step when someone swipes or scrolls by hand
  let t; track.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(() => { const k = Math.round(track.scrollLeft / track.clientWidth); if (k !== i) { i = Math.max(0, Math.min(n - 1, k)); mark(); } }, 80); });
  document.getElementById('cprev').addEventListener('click', () => { stop(); go(i - 1); });
  document.getElementById('cnext').addEventListener('click', () => { stop(); go(i + 1); });
  track.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { e.preventDefault(); stop(); go(i - 1); } else if (e.key === 'ArrowRight') { e.preventDefault(); stop(); go(i + 1); } });
  ['pointerdown', 'wheel', 'focusin'].forEach(ev => track.addEventListener(ev, stop, { passive: true }));
  // The soft blurred backdrop is set only as a photo comes near the screen, so the rest never download early.
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const im = e.target.querySelector('img'); e.target.style.setProperty('--u', 'url(' + im.currentSrc + ')'); io.unobserve(e.target); } }), { root: track, rootMargin: '0px 100% 0px 100%' });
  slides.forEach(sl => io.observe(sl));
  mark();
  if (!reduce) timer = setInterval(() => { if (!stopped && !document.hidden) go(i + 1); }, 5000);
})();
