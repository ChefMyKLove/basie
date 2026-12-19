// Letter reveal: a sealed envelope waits. Click it: the flap opens, the folded letter rises out and unfolds.
// Sound: set window.LETTER_SOUND = 'letter-open.mp3' (a file next to index.html) to use a real recording; otherwise a soft synthesized rustle plays.
window.playLetter = function () {
  const env = document.getElementById('env'), letter = document.getElementById('letter');
  if (!env || !letter) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { env.hidden = true; letter.hidden = false; letter.classList.add('shown'); return; }
  letter.hidden = true; env.hidden = false; env.classList.add('idle');
  const hint = document.createElement('p'); hint.id = 'env-hint'; hint.textContent = 'Tap the envelope to open it'; env.after(hint);
  let started = false;
  const at = (ms, fn) => setTimeout(fn, ms);

  function sound() {
    try {
      if (window.LETTER_SOUND) { new Audio(window.LETTER_SOUND).play().catch(() => {}); return; }
      const ac = new (window.AudioContext || window.webkitAudioContext)(), t = ac.currentTime, len = ac.sampleRate * 3, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      // crinkly bursts: filtered noise, many tiny random swells, strongest while the paper unfolds (1.2s to 2.4s)
      const burst = (t0, dur, peak, f) => {
        const s = ac.createBufferSource(); s.buffer = buf; const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = .8;
        const g = ac.createGain(); g.gain.setValueAtTime(.0001, t + t0); g.gain.exponentialRampToValueAtTime(peak, t + t0 + dur * .3); g.gain.exponentialRampToValueAtTime(.0001, t + t0 + dur);
        s.connect(b).connect(g).connect(ac.destination); s.start(t + t0, Math.random() * 1.5); s.stop(t + t0 + dur + .05);
      };
      for (let i = 0; i < 9; i++) burst(.05 + i * .07, .12, .05 + Math.random() * .05, 3500 + Math.random() * 3000);   // envelope flap and paper slide
      for (let i = 0; i < 26; i++) burst(1.1 + i * .05 + Math.random() * .03, .09, .06 + Math.random() * .1, 1800 + Math.random() * 5000); // unfolding crinkle
      burst(1.0, 1.5, .05, 900);                                                                                              // soft body of the paper
    } catch (_) { /* no audio, no problem */ }
  }

  function open() {
    if (started) return; started = true; hint.remove(); env.classList.remove('idle'); sound();
    at(50, () => env.classList.add('open'));            // flap lifts
    at(750, () => env.classList.add('rise'));           // folded letter slides out
    at(1700, () => { env.classList.add('out'); letter.hidden = false; letter.classList.add('shown', 'unfold'); }); // it unfolds into the full letter
    at(3000, () => { env.hidden = true; letter.classList.remove('unfold'); letter.focus({ preventScroll: true }); });
  }
  env.addEventListener('click', open);
  env.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  env.focus({ preventScroll: true });
};
