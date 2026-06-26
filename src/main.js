/* ============================================================
   Nexordata — entry point.
   Imports styles, injects asset icons, and boots each feature.
   No runtime UI/animation libraries are used anywhere.
   ============================================================ */
import './styles/tokens.css';
import './styles/base.css';
import './styles/loader.css';
import './styles/header.css';
import './styles/hero.css';
import './styles/features-bento.css';
import './styles/pricing.css';
import './styles/social.css';

import { initLoader } from './js/loader.js';
import { initReveal } from './js/reveal.js';
import { initHeroCanvas } from './js/hero-canvas.js';
import { initPricing } from './js/pricing.js';
import { initBento } from './js/bento.js';
import { initHeadline, initCountUp, initStagger } from './js/motion.js';
import {
  injectStaticIcons,
  initHeader,
  initBackToTop,
  initSlider,
} from './js/ui.js';

function boot() {
  injectStaticIcons();
  initLoader();
  initHeader();
  initReveal();
  initHeroCanvas();
  initHeadline(); // hero headline word reveal
  initPricing(); // Feature 1 (builds cards)
  initBento(); // Feature 2 (builds nodes)
  initSlider();
  initBackToTop();
  initCountUp(); // stat number count-ups
  initStagger(); // staggered entrances (after grids are built)
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
