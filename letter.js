// Letter reveal: envelope drops in, flap opens, the card rises, then the real letter slides out. Click to skip.
window.playLetter = function () {
  const env = document.getElementById('env'), letter = document.getElementById('letter');
  if (!env || !letter) return;
  const timers = [];
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));
  const done = () => { timers.forEach(clearTimeout); env.hidden = true; letter.hidden = false; letter.classList.add('show'); letter.focus({ preventScroll: true }); };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { env.hidden = true; letter.hidden = false; return; }
  letter.hidden = true; env.hidden = false;
  env.addEventListener('click', done, { once: true });
  at(900, () => env.classList.add('open'));
  at(1700, () => env.classList.add('rise'));
  at(2700, () => { env.classList.add('out'); letter.hidden = false; letter.classList.add('show'); });
  at(3600, () => { env.hidden = true; });
};
