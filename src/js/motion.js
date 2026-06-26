/* ============================================================
   Motion system — Web Animations API only (no libraries).
   • Hero headline: word-by-word mask reveal
   • Stat number count-ups (on view)
   • Staggered entrances for grids/lists (on view)
   Honors prefers-reduced-motion and never blocks TTI.
   ============================================================ */
const REDUCE = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const EASE = 'cubic-bezier(0.16, 0.84, 0.44, 1)';

/* ---------- 1. Hero headline word reveal ---------- */
export function initHeadline() {
  const el = document.querySelector('[data-headline]');
  if (!el) return;

  // Rebuild the headline as masked word spans, preserving the .hl span.
  const frag = document.createDocumentFragment();
  const pushWords = (text, highlight) => {
    text.split(/(\s+)/).forEach((token) => {
      if (token.trim() === '') {
        frag.appendChild(document.createTextNode(token));
        return;
      }
      const mask = document.createElement('span');
      mask.className = 'word';
      const inner = document.createElement('span');
      inner.className = 'word__in' + (highlight ? ' hl' : '');
      inner.textContent = token;
      mask.appendChild(inner);
      frag.appendChild(mask);
    });
  };

  el.childNodes.forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) pushWords(node.textContent, false);
    else if (node.nodeType === Node.ELEMENT_NODE)
      pushWords(node.textContent, node.classList.contains('hl'));
  });

  el.textContent = '';
  el.appendChild(frag);
  el.classList.add('is-split');

  if (REDUCE) return;

  const inners = el.querySelectorAll('.word__in');
  inners.forEach((w, i) => {
    w.animate(
      [
        { transform: 'translateY(110%)', opacity: 0 },
        { transform: 'translateY(0)', opacity: 1 },
      ],
      { duration: 320, delay: 60 + i * 34, easing: EASE, fill: 'backwards' }
    );
  });
}

/* ---------- 2. Number count-ups ---------- */
export function initCountUp() {
  const els = document.querySelectorAll('[data-count]');
  if (!els.length) return;

  const run = (el) => {
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const suffix = el.dataset.suffix || '';
    if (REDUCE || isNaN(target)) {
      el.textContent = target.toFixed(decimals) + suffix;
      return;
    }
    const dur = 1000;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
      el.textContent = (target * eased).toFixed(decimals) + suffix;
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = target.toFixed(decimals) + suffix;
    };
    requestAnimationFrame(tick);
  };

  if (!('IntersectionObserver' in window)) {
    els.forEach(run);
    return;
  }
  const io = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          run(e.target);
          obs.unobserve(e.target);
        }
      });
    },
    { threshold: 0.4 }
  );
  els.forEach((el) => io.observe(el));
}

/* ---------- 3. Staggered entrances ---------- */
export function initStagger() {
  const groups = document.querySelectorAll('[data-stagger]');
  if (!groups.length) return;

  if (REDUCE || !('IntersectionObserver' in window)) return;

  const io = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const kids = Array.from(e.target.children);
        kids.forEach((k, i) => {
          // WAAPI with fill:backwards → no lingering inline transform,
          // so hover transforms keep working after entry.
          k.animate(
            [
              { opacity: 0, transform: 'translateY(20px)' },
              { opacity: 1, transform: 'translateY(0)' },
            ],
            {
              duration: 360,
              delay: Math.min(i * 55, 360),
              easing: EASE,
              fill: 'backwards',
            }
          );
        });
        obs.unobserve(e.target);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
  );

  groups.forEach((g) => io.observe(g));
}
