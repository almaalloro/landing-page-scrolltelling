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

  /* How it works — step cards are tied to the scroll itself, not triggered by it.
     Their slide follows how far the step has come into view, so scrolling fast moves them fast,
     scrolling slowly moves them slowly, stopping holds them, and scrolling back reverses them.
     A light, time-based easing keeps it soft rather than jittery. */
  const steps = [...document.querySelectorAll('.proc')].map((proc, i) => ({
    proc,
    card: proc.querySelector('.proc__card'),
    lines: [...proc.querySelectorAll('.proc__card > *')],
    dir: i % 2 === 0 ? 1 : -1, // odd steps come from the right, even from the left
    cur: 0,
  }));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (!steps.length || reduce.matches) return;

  const clamp = (v) => Math.min(1, Math.max(0, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  let slide = 72;
  const readSlide = () => { slide = parseFloat(getComputedStyle(root).getPropertyValue('--card-slide')) || 72; };
  readSlide();

  // progress 0 → 1 as the card's top travels from the bottom of the screen to 45% up it
  const target = (el) => {
    const r = el.getBoundingClientRect();
    const vh = innerHeight;
    return clamp((vh - r.top) / (vh * 0.55));
  };

  const paint = (st) => {
    const p = st.cur;
    const c = ease(clamp(p / 0.75));
    st.card.style.opacity = Math.min(1, c * 1.5).toFixed(3);
    st.card.style.transform = `translate3d(${(st.dir * slide * (1 - c)).toFixed(1)}px, 0, 0)`;
    st.lines.forEach((el, j) => {
      const t = ease(clamp((p - 0.3 - j * 0.1) / 0.45));
      el.style.opacity = t.toFixed(3);
      el.style.transform = `translate3d(0, ${(8 * (1 - t)).toFixed(1)}px, 0)`;
    });
  };

  // time-based easing: same feel at 60Hz, 120Hz or a slow device (catches up in ~0.3s)
  const TAU = 90; // ms
  let raf = 0;
  let last = 0;
  const tick = (now) => {
    raf = 0;
    const dt = last ? Math.min(now - last, 250) : 16;
    last = now;
    const k = 1 - Math.exp(-dt / TAU);
    let moving = false;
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
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };

  steps.forEach((st) => { st.cur = target(st.card); paint(st); });
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', () => { readSlide(); kick(); });
  reduce.addEventListener('change', () => location.reload());
})();
