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
    // step cards slide in from their own side (distance set in CSS: --card-slide), then their text follows
    ['.proc:nth-child(odd) .proc__card', { x: 'var(--card-slide)', delay: 0.1 }],
    ['.proc:nth-child(even) .proc__card', { x: 'calc(var(--card-slide) * -1)', delay: 0.1 }],
    ['.proc__card > *', { stagger: 0.07, delay: 0.35 }],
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

  if (!('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-in'));
    return;
  }

  // Show when it comes into view (either direction)...
  const show = new IntersectionObserver((entries) => {
    for (const entry of entries) if (entry.isIntersecting) entry.target.classList.add('is-in');
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

  // ...and reset only once it is fully off screen, so it replays on the next pass without ever fading out in view.
  const reset = new IntersectionObserver((entries) => {
    for (const entry of entries) if (!entry.isIntersecting) entry.target.classList.remove('is-in');
  }, { threshold: 0 });

  targets.forEach((el) => { show.observe(el); reset.observe(el); });
  root.classList.add('reveal-ready');
})();
