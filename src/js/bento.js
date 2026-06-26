/* ============================================================
   Feature 2 — Bento ⇄ Accordion wrapper with state persistence.

   • Zero external libraries. Markup + transitions hand-written.
   • A single `activeIndex` drives BOTH layouts:
       - desktop bento  → the highlighted node
       - mobile accordion → the open panel
   • CONTEXT LOCK: because the `.is-active` class lives on one
     element and persists across the breakpoint switch, the node
     a user is hovering on desktop becomes the open accordion
     panel after a resize — transferred automatically, then the
     CSS grid-template-rows transition opens it smoothly.
   ============================================================ */
import { icons } from './icons.js';
import { FEATURES } from '../data/features.js';

const MOBILE = '(max-width: 767px)';

export function initBento() {
  const root = document.querySelector('[data-bento]');
  if (!root) return;

  const mql = window.matchMedia(MOBILE);
  const state = { activeIndex: 0, accordion: mql.matches };

  // ---- Build the DOM once ----
  const items = FEATURES.map((feat, i) => buildItem(feat, i));
  items.forEach((it) => root.appendChild(it.el));

  function setActive(i) {
    if (i === state.activeIndex) return;
    state.activeIndex = i;
    items.forEach((it, idx) => {
      const on = idx === i;
      it.el.classList.toggle('is-active', on);
      it.head.setAttribute('aria-expanded', String(on));
    });
  }

  // Apply initial active state without the early-return guard.
  items.forEach((it, idx) => {
    const on = idx === state.activeIndex;
    it.el.classList.toggle('is-active', on);
    it.head.setAttribute('aria-expanded', String(on));
  });

  // ---- Desktop (bento) interactions: hover / focus drive active ----
  items.forEach((it, i) => {
    it.el.addEventListener('mouseenter', () => {
      if (!state.accordion) setActive(i);
    });
    it.head.addEventListener('focus', () => {
      if (!state.accordion) setActive(i);
    });

    // ---- Accordion interactions: click toggles open panel ----
    it.head.addEventListener('click', () => {
      if (!state.accordion) return; // grid: head is non-collapsing
      if (state.activeIndex === i) {
        // collapse current
        state.activeIndex = -1;
        it.el.classList.remove('is-active');
        it.head.setAttribute('aria-expanded', 'false');
      } else {
        setActive(i);
      }
    });
  });

  // When the pointer leaves the grid, fall back to the featured node
  // so there is always a defined context to carry into the accordion.
  root.addEventListener('mouseleave', () => {
    if (!state.accordion) setActive(0);
  });

  // ---- The context-lock: react to crossing the mobile breakpoint ----
  const onModeChange = (e) => {
    state.accordion = e.matches;
    if (!state.accordion && state.activeIndex < 0) {
      // entering grid with nothing active → highlight featured node
      setActive(0);
    }
    // entering accordion keeps whatever index was active on desktop,
    // so the hovered node's panel opens smoothly (CSS transition).
  };
  if (mql.addEventListener) mql.addEventListener('change', onModeChange);
  else mql.addListener(onModeChange); // older Safari
}

function buildItem(feat, i) {
  const el = document.createElement('article');
  el.className = `bento__item ${feat.size}`;
  el.dataset.index = String(i);

  const headId = `bento-head-${i}`;
  const panelId = `bento-panel-${i}`;

  const metrics = feat.metrics
    .map((m) => `<span class="bento__metric">${m}</span>`)
    .join('');

  el.innerHTML = `
    <button class="bento__head" id="${headId}" type="button"
            aria-controls="${panelId}" aria-expanded="false">
      <span class="bento__icon">${icons[feat.icon] || ''}</span>
      <span class="bento__titles">
        <span class="bento__title">${feat.title}</span>
        <span class="bento__tag">${feat.tag}</span>
      </span>
      <span class="bento__chev">${icons.chevronDown}</span>
    </button>
    <div class="bento__panel" id="${panelId}" role="region" aria-labelledby="${headId}">
      <div class="bento__panel-inner">
        <p>${feat.body}</p>
        <div class="bento__metrics">${metrics}</div>
      </div>
    </div>
  `;

  return { el, head: el.querySelector('.bento__head') };
}
