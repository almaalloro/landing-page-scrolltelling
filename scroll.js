/* MyWay — scrollytelling, level 1 ("barely there")
   Elements fade in and rise a few pixels the first time they scroll into view.
   The hero is left alone on purpose. Reveals replay each time an element re-enters view, scrolling up or down.
   Respects prefers-reduced-motion (handled in CSS) and degrades to fully visible content without JS.

   To raise the intensity later, tweak --reveal-distance / --reveal-duration in styles.css,
   or add more selectors below. */
(() => {
  const root = document.documentElement;

  // [selector, options]  — stagger: delay between siblings (s); x: horizontal drift (px); delay: base delay (s)
  const groups = [
    ['.statement .wrap > *', { stagger: 0.12 }],
    ['.head > :not(.title-film):not(.film-line)', { stagger: 0.08 }],
    ['.proc__img', {}],
    // (step cards are scroll-linked instead: see scrubCards below)
    ['.frank', {}],
    ['.nos li', { stagger: 0.1 }],
    ['.film', { stagger: 0.1 }],
    ['.audience', { stagger: 0.1 }],
    ['.offer', {}],
    ['.rule-orn:not(.hero .rule-orn)', {}],
  ];

  const targets = [];

  /* "From photos to a finished film." — words come into focus one by one, like a lens pulling focus,
     then a hairline plays across underneath like a film's progress bar. */
  const title = document.querySelector('#how-title');
  if (title) {
    const words = title.textContent.trim().split(/\s+/);
    title.setAttribute('aria-label', words.join(' '));
    title.innerHTML = words
      .map((w, i) => `<span class="w" aria-hidden="true" style="--wd:${(0.15 + i * 0.09).toFixed(2)}s">${w}</span>`)
      .join(' ');
    title.classList.add('title-film');
    const line = document.createElement('span');
    line.className = 'film-line';
    line.setAttribute('aria-hidden', 'true');
    line.style.setProperty('--ld', `${(0.15 + words.length * 0.09 + 0.15).toFixed(2)}s`);
    title.after(line);
    title.setAttribute('data-reveal', '');
    targets.push(title);
  }

  for (const [selector, opts] of groups) {
    const seen = new Map(); // stagger restarts within each parent
    document.querySelectorAll(selector).forEach((el) => {
      if (el.closest('.hero') || el.hasAttribute('data-reveal')) return;
      const i = seen.get(el.parentElement) || 0;
      seen.set(el.parentElement, i + 1);
      el.setAttribute('data-reveal', '');
      if (opts.x) { el.style.setProperty('--rx', typeof opts.x === 'number' ? `${opts.x}px` : opts.x); el.style.setProperty('--ry', '0px'); }
      const d = (opts.delay || 0) + (opts.stagger ? i * opts.stagger : 0);
      if (d) el.style.setProperty('--rd', `${d}s`);
      targets.push(el);
    });
  }

  if ('IntersectionObserver' in window) {
    // Show when it comes into view (either direction)...
    const show = new IntersectionObserver((entries) => {
      for (const entry of entries) if (entry.isIntersecting) entry.target.classList.add('is-in');
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

    // ...and reset only once it is fully off screen, so it replays on the next pass without ever fading out in view.
    const reset = new IntersectionObserver((entries) => {
      for (const entry of entries) if (!entry.isIntersecting) entry.target.classList.remove('is-in');
    }, { threshold: 0 });

    targets.forEach((el) => { show.observe(el); reset.observe(el); });
  } else {
    targets.forEach((el) => el.classList.add('is-in'));
  }
  root.classList.add('reveal-ready');

  /* How it works — two layers of motion, both driven straight from the scroll:
     1. Entry: each card's slide-in follows how far it has come onto the screen (stop = hold, back up = reverse).
     2. Joystick: the speed and direction of your scroll push the cards and photos while you scroll —
        cards trail behind like they have a little weight, the photo shifts the other way inside its frame,
        and the card's text lines trail a touch more. Stop scrolling and everything springs back to rest. */
  const steps = [...document.querySelectorAll('.proc')].map((proc, i) => ({
    proc,
    card: proc.querySelector('.proc__card'),
    img: proc.querySelector('.proc__crop img'),
    lines: [...proc.querySelectorAll('.proc__card > *')],
    dir: i % 2 === 0 ? 1 : -1, // odd steps come from the right, even from the left
    cur: 0,
  }));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (!steps.length || reduce.matches) return;

  const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  let slide = 72;
  const readSlide = () => { slide = parseFloat(getComputedStyle(root).getPropertyValue('--card-slide')) || 72; };
  readSlide();

  // joystick strength (px at full push) — raise these to turn it up
  const PUSH = { card: 22, photo: 14, line: 6 };
  const GAIN = 0.45;   // how much scroll speed (px/ms) counts as a full push
  const TAU = 90;      // ms — how quickly entry progress catches up
  const SPRING = 160;  // ms — how quickly the push follows the scroll and settles back

  // progress 0 → 1 as the card's top travels from the bottom of the screen to 45% up it
  const target = (el) => {
    const r = el.getBoundingClientRect();
    return clamp((innerHeight - r.top) / (innerHeight * 0.55));
  };

  let push = 0; // -1 (scrolling up hard) … 0 (at rest) … 1 (scrolling down hard)

  const paint = (st) => {
    const r = st.card.getBoundingClientRect();
    if (r.bottom < -200 || r.top > innerHeight + 200) return; // off screen: skip work
    const c = ease(clamp(st.cur / 0.75));
    const y = push * PUSH.card;
    st.card.style.opacity = Math.min(1, c * 1.5).toFixed(3);
    st.card.style.transform = `translate3d(${(st.dir * slide * (1 - c)).toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    st.img.style.transform = `translate3d(0, ${(-push * PUSH.photo).toFixed(1)}px, 0) scale(1.06)`;
    st.lines.forEach((el, j) => {
      const t = ease(clamp((st.cur - 0.3 - j * 0.1) / 0.45));
      const ly = 8 * (1 - t) + push * PUSH.line * (1 + j * 0.5);
      el.style.opacity = t.toFixed(3);
      el.style.transform = `translate3d(0, ${ly.toFixed(1)}px, 0)`;
    });
  };

  let raf = 0;
  let last = 0;
  let lastY = scrollY;
  let lastScrollAt = 0;
  const tick = (now) => {
    raf = 0;
    const dt = last ? Math.min(now - last, 100) : 16;
    last = now;

    // scroll speed this frame (px/ms) → target push; when the scroll stops, the target falls to 0
    const v = (scrollY - lastY) / dt;
    lastY = scrollY;
    const goalPush = now - lastScrollAt > 80 ? 0 : clamp(v * GAIN, -1, 1);
    push += (goalPush - push) * (1 - Math.exp(-dt / SPRING));
    if (Math.abs(push) < 0.002 && goalPush === 0) push = 0;

    const k = 1 - Math.exp(-dt / TAU);
    let moving = push !== 0;
    for (const st of steps) {
      const goal = target(st.card);
      const d = goal - st.cur;
      st.cur = Math.abs(d) < 0.001 ? goal : st.cur + d * k;
      if (st.cur !== goal) moving = true;
      paint(st);
    }
    if (moving) raf = requestAnimationFrame(tick);
    else last = 0;
  };
  const kick = () => { lastScrollAt = performance.now(); if (!raf) raf = requestAnimationFrame(tick); };

  steps.forEach((st) => { st.cur = target(st.card); paint(st); });
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', () => { readSlide(); kick(); });
  reduce.addEventListener('change', () => location.reload());
})();
