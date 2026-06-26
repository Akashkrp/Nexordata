/* ============================================================
   Feature 1 — Matrix-driven pricing + performance-isolated
   currency / billing switcher.

   ISOLATION CONTRACT
   • Cards are rendered to the DOM exactly once.
   • Switching currency or billing cycle NEVER rebuilds DOM and
     NEVER touches parent/layout structure. It computes pure
     values from the matrix and writes them to a small, cached
     set of price text nodes only.
   • All writes happen in one rAF batch with no interleaved
     layout reads — so DevTools shows no global reflow.
   ============================================================ */
import { icons } from './icons.js';
import {
  TIERS,
  CURRENCIES,
  perMonthRate,
  formatAmount,
} from '../data/pricing-matrix.js';

export function initPricing() {
  const grid = document.querySelector('[data-pricing-grid]');
  const toggle = document.querySelector('[data-billing-toggle]');
  const thumb = document.querySelector('[data-toggle-thumb]');
  const select = document.querySelector('[data-currency]');
  if (!grid || !toggle || !select) return;

  // --- Local state (kept off the global layout) ---
  const state = { currency: select.value || 'USD', cycle: 'monthly' };

  // --- Build cards ONCE; cache the text nodes we will mutate ---
  const cards = TIERS.map((tier) => buildCard(tier, grid));

  // --- Billing toggle (segmented control) ---
  const opts = Array.from(toggle.querySelectorAll('.billing-toggle__opt'));
  const thumbGeom = []; // cached {left,width} per option, measured lazily

  function measureThumb() {
    thumbGeom.length = 0;
    opts.forEach((opt) => {
      thumbGeom.push({ left: opt.offsetLeft, width: opt.offsetWidth });
    });
    placeThumb(activeOptIndex());
  }
  function activeOptIndex() {
    return opts.findIndex((o) => o.dataset.cycle === state.cycle);
  }
  function placeThumb(i) {
    const g = thumbGeom[i];
    if (!g || !thumb) return;
    thumb.style.width = `${g.width}px`;
    thumb.style.transform = `translateX(${g.left - 5}px)`;
  }

  opts.forEach((opt) => {
    opt.addEventListener('click', () => {
      if (state.cycle === opt.dataset.cycle) return;
      state.cycle = opt.dataset.cycle;
      opts.forEach((o) => {
        const on = o === opt;
        o.classList.toggle('is-active', on);
        o.setAttribute('aria-pressed', String(on));
      });
      placeThumb(activeOptIndex());
      renderPrices(); // isolated text-node update only
    });
  });

  // --- Currency dropdown ---
  select.addEventListener('change', () => {
    state.currency = select.value;
    renderPrices(); // isolated text-node update only
  });

  /* The ONLY DOM mutation path for switches: compute pure values,
     then write them to cached text nodes inside one frame. */
  function renderPrices() {
    const { currency, cycle } = state;
    const cur = CURRENCIES[currency];

    // 1) Pure compute phase (no DOM reads/writes)
    const next = cards.map(({ tier }) => {
      const perMonth = perMonthRate(tier.baseMonthly, currency, cycle);
      const yearly = perMonth * 12;
      return {
        symbol: cur.symbol,
        amount: formatAmount(perMonth, currency),
        period: '/mo',
        sub:
          cycle === 'annual'
            ? `billed annually · ${cur.symbol}${formatAmount(yearly, currency)}/yr`
            : 'billed monthly',
      };
    });

    // 2) Write phase, batched in one frame (no interleaved reads)
    requestAnimationFrame(() => {
      cards.forEach((card, i) => {
        const v = next[i];
        if (card.symbolEl.textContent !== v.symbol) card.symbolEl.textContent = v.symbol;
        if (card.amountEl.textContent !== v.amount) {
          card.amountEl.textContent = v.amount;
          pulse(card.amountEl); // compositor-only WAAPI micro-interaction
        }
        card.periodEl.textContent = v.period;
        card.subEl.textContent = v.sub;
      });
    });
  }

  // Initial paint + thumb placement (after layout is ready)
  renderPrices();
  requestAnimationFrame(measureThumb);

  let rt = 0;
  window.addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(measureThumb, 150);
  });
}

/* Subtle 180ms fade on value change — Web Animations API, allowed.
   Opacity-only so it can never cause layout reflow. */
function pulse(el) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  el.animate(
    [
      { opacity: 0.35, transform: 'translateY(-2px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ],
    { duration: 180, easing: 'cubic-bezier(0.16,0.84,0.44,1)' }
  );
}

/* Render a single tier card and return cached references to the
   exact text nodes that the switcher will later mutate. */
function buildCard(tier, grid) {
  const card = document.createElement('article');
  card.className = 'tier' + (tier.featured ? ' tier--featured' : '');
  card.dataset.tier = tier.id;

  const badge = tier.featured
    ? '<span class="tier__badge">MOST POPULAR</span>'
    : '';

  const list = tier.features
    .map(
      (f) => `
      <li class="${f.included ? '' : 'is-off'}">
        ${f.included ? icons.chevronRight : icons.xMark}
        <span>${f.label}</span>
      </li>`
    )
    .join('');

  card.innerHTML = `
    ${badge}
    <h3 class="tier__name">${tier.name}</h3>
    <p class="tier__desc">${tier.desc}</p>
    <div class="tier__price" aria-live="polite">
      <span class="price__symbol" data-price-symbol></span><span class="price__amount" data-price-amount></span><span class="price__period" data-price-period></span>
    </div>
    <p class="tier__sub" data-price-sub></p>
    <div class="tier__cta">
      <a class="btn ${tier.featured ? 'btn--primary' : 'btn--outline'}" href="#">${tier.cta}</a>
    </div>
    <ul class="tier__list">${list}</ul>
  `;

  grid.appendChild(card);

  return {
    tier,
    symbolEl: card.querySelector('[data-price-symbol]'),
    amountEl: card.querySelector('[data-price-amount]'),
    periodEl: card.querySelector('[data-price-period]'),
    subEl: card.querySelector('[data-price-sub]'),
  };
}
