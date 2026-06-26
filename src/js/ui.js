/* ============================================================
   Misc UI wiring: static icon injection, sticky-header state,
   testimonial slider, and back-to-top. All hand-built.
   ============================================================ */
import { icons } from './icons.js';

/* Inject provided-asset icons into static slots so the page
   uses every category of the asset pack. */
export function injectStaticIcons() {
  document.querySelectorAll('.brand__icon').forEach((el) => (el.innerHTML = icons.cube));

  const chevs = document.querySelector('[data-currency-chevs]');
  if (chevs) chevs.innerHTML = icons.chevronUp + icons.chevronDown;

  const status = document.querySelector('[data-status-icon]');
  if (status) status.innerHTML = icons.link;

  const prev = document.querySelector('[data-slider-prev]');
  const next = document.querySelector('[data-slider-next]');
  if (prev) prev.innerHTML = icons.chevronLeft;
  if (next) next.innerHTML = icons.chevronRight;

  const toTop = document.querySelector('[data-to-top]');
  if (toTop) toTop.innerHTML = icons.chevronUpSolid;

  // Hero pipeline-monitor icons
  const badge = document.querySelector('[data-monitor-icon]');
  if (badge) badge.innerHTML = icons.linkSolid;
  document.querySelectorAll('[data-icn]').forEach((el) => {
    const key = el.getAttribute('data-icn');
    if (icons[key]) el.innerHTML = icons[key];
  });
}

/* Add a border/shadow to the header once the user scrolls. */
export function initHeader() {
  const header = document.querySelector('.site-header');
  if (!header) return;
  const onScroll = () => header.classList.toggle('is-stuck', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

/* Back-to-top button reveal + smooth scroll. */
export function initBackToTop() {
  const btn = document.querySelector('[data-to-top]');
  if (!btn) return;
  const onScroll = () => btn.classList.toggle('is-visible', window.scrollY > 600);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  btn.addEventListener('click', () =>
    window.scrollTo({ top: 0, behavior: 'smooth' })
  );
}

/* Hand-built testimonial slider (no carousel library). */
export function initSlider() {
  const root = document.querySelector('[data-slider]');
  if (!root) return;
  const track = root.querySelector('[data-slider-track]');
  const slides = Array.from(track.children);
  const dotsWrap = root.querySelector('[data-slider-dots]');
  const prev = root.querySelector('[data-slider-prev]');
  const next = root.querySelector('[data-slider-next]');
  let index = 0;

  // Build dots
  const dots = slides.map((_, i) => {
    const d = document.createElement('button');
    d.type = 'button';
    d.className = 'slider__dot';
    d.setAttribute('role', 'tab');
    d.setAttribute('aria-label', `Testimonial ${i + 1}`);
    d.addEventListener('click', () => go(i));
    dotsWrap.appendChild(d);
    return d;
  });

  function go(i) {
    index = (i + slides.length) % slides.length;
    track.style.transform = `translateX(-${index * 100}%)`;
    dots.forEach((d, di) => d.classList.toggle('is-active', di === index));
  }

  prev.addEventListener('click', () => go(index - 1));
  next.addEventListener('click', () => go(index + 1));

  // Keyboard support
  root.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') go(index - 1);
    if (e.key === 'ArrowRight') go(index + 1);
  });

  go(0);
}
