/* MyWay — scrollytelling, level 1 ("barely there")
   Elements fade in and rise a few pixels the first time they scroll into view.
   The hero is left alone on purpose. Each reveal plays once.
   Respects prefers-reduced-motion (handled in CSS) and degrades to fully visible content without JS.

   To raise the intensity later, tweak --reveal-distance / --reveal-duration in styles.css,
   or add more selectors below. */
(() => {
  const root = document.documentElement;

  // [selector, options]  — stagger: delay between siblings (s); x: horizontal drift (px); delay: base delay (s)
  const groups = [
    ['.statement .wrap > *', { stagger: 0.12 }],
    ['.head > *', { stagger: 0.08 }],
    ['.proc__img', {}],
    ['.proc:nth-child(odd) .proc__card', { x: 18, delay: 0.15 }],
    ['.proc:nth-child(even) .proc__card', { x: -18, delay: 0.15 }],
    ['.frank', {}],
    ['.nos li', { stagger: 0.1 }],
    ['.film', { stagger: 0.1 }],
    ['.audience', { stagger: 0.1 }],
    ['.offer', {}],
    ['.rule-orn:not(.hero .rule-orn)', {}],
  ];

  const targets = [];
  for (const [selector, opts] of groups) {
    const seen = new Map(); // stagger restarts within each parent
    document.querySelectorAll(selector).forEach((el) => {
      if (el.closest('.hero') || el.hasAttribute('data-reveal')) return;
      const i = seen.get(el.parentElement) || 0;
      seen.set(el.parentElement, i + 1);
      el.setAttribute('data-reveal', '');
      if (opts.x) { el.style.setProperty('--rx', `${opts.x}px`); el.style.setProperty('--ry', '0px'); }
      const d = (opts.delay || 0) + (opts.stagger ? i * opts.stagger : 0);
      if (d) el.style.setProperty('--rd', `${d}s`);
      targets.push(el);
    });
  }

  if (!('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-in'));
    return;
  }

  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-in');
      io.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

  targets.forEach((el) => io.observe(el));
  root.classList.add('reveal-ready');
})();
