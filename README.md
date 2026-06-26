# Nexordata — AI Data Automation Landing Page

A premium, high-converting, responsive landing page for a fictional AI-driven data
automation platform. Built for **Frontend Battle · Phase 1 (Next-Gen AI Platform Speed Run)**.

**Stack:** Vanilla JS + Vite + hand-written CSS. **Zero** runtime UI or animation
libraries (no Framer Motion, Radix, Shadcn, Tailwind UI, HeadlessUI). Every transition is
native CSS or the Web Animations API.

---

## Quick start

```bash
npm install
npm run dev       # local dev server (http://localhost:5173)
npm run build     # production build → /dist
npm run preview   # preview the production build
```

## Deploy

The build is fully static and uses a relative base (`base: './'`), so it works on any host.

- **Vercel:** import the repo → Framework preset **Vite** → deploy. (Build: `npm run build`, Output: `dist`.)
- **Netlify:** Build command `npm run build`, Publish directory `dist`.
- **GitHub Pages:** `npm run build`, then publish the `dist/` folder (e.g. via `gh-pages`).

**Live:** https://nexordata.vercel.app/

> The `canonical`, `og:url`, `og:image`, and `twitter:image` tags in `index.html` are already
> set to the live domain. If you move to a different domain, update those four values.

---

## How the scoring criteria are met

### 1. Logic, Architecture & State Isolation (40 pts)

**Feature 1 — Matrix-driven pricing & isolated currency switcher** (`src/js/pricing.js`,
`src/data/pricing-matrix.js`)

- All prices are computed at runtime from a **multi-dimensional configuration matrix**:
  base tier rate × regional currency tariff × billing-cycle multiplier. **Nothing is
  hardcoded in the UI** — change the matrix and every figure updates.
- The flat **20% annual discount** is applied via `BILLING.annual.multiplier = 0.8`.
- Three currencies (**INR ₹, USD $, EUR €**) via per-currency `tariff` + locale-aware
  `Intl.NumberFormat` grouping.
- **State isolation / no global re-render:** cards are rendered to the DOM **once**.
  Switching currency or billing cycle runs a **pure compute phase** (no DOM access) and
  then writes only to a small cached set of price text nodes inside a single
  `requestAnimationFrame` — no DOM rebuilds, no parent/layout reflow. Verify in Chrome
  DevTools: toggling shows updates confined to the price `<span>`s.

**Feature 2 — Bento ⇄ Accordion with context lock** (`src/js/bento.js`)

- Desktop: a **bento grid**; mobile (`max-width: 767px`): a **touch accordion** — built
  from scratch, no dependencies.
- A single `activeIndex` + `.is-active` class drives both layouts. Because that class
  lives on one element and persists across the breakpoint switch, **the node you're
  hovering on desktop becomes the open accordion panel after a resize** (the Context Lock
  Constraint), and the native `grid-template-rows: 0fr → 1fr` transition opens it smoothly.

### 2. SEO Optimization & Semantic HTML (30 pts)

- Semantic landmarks only: `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`,
  `<figure>`, `<footer>`, proper `<h1>`–`<h3>` hierarchy — minimal `<div>` nesting.
- Full metadata: description, canonical, theme-color, **Open Graph** + **Twitter Card**
  tags, and **JSON-LD** `SoftwareApplication` structured data.
- Accessible: skip link, ARIA labels/roles, `aria-expanded`/`aria-controls` on the
  accordion, `aria-live` on prices, focus-visible styles, `prefers-reduced-motion` support,
  and `aria-hidden` on decorative SVGs.
- **Loading sequence ≤ 500ms:** content is parsed and indexable underneath the loader
  overlay (it only fades), so TTI is never blocked; the hero entrance cascade is capped
  under the 500ms orchestration budget.

### 3. UI/UX Usability & Motion Matching (30 pts)

- **Asset compliance:** uses the exact **6-colour palette** (Arctic Powder, Forsythia,
  Nocturnal Expedition, Mystic Mint, Deep Saffron, Oceanic Noir), both **fonts**
  (JetBrains Mono for headings, Inter for body), and **all 15 provided SVGs** — see
  `src/js/icons.js` (the icon set is built exclusively from the asset pack).
- **Motion timings** follow the brief: micro-interactions **180ms ease-out**; structural
  reflows **360ms ease-in-out** (CSS custom properties `--t-micro` / `--t-reflow`).
- Responsive across mobile / tablet / desktop with no horizontal clipping.

---

## Project structure

```
index.html                  Semantic markup + SEO/OG/JSON-LD
public/                     favicon.svg, og-image.svg
src/
  main.js                   Entry: imports styles, boots features
  data/
    pricing-matrix.js       Feature 1 configuration matrix (source of truth)
    features.js             Feature 2 capability data
  js/
    icons.js                Icon set built from the provided SVG pack
    loader.js               ≤500ms entrance orchestration
    reveal.js               IntersectionObserver scroll reveals
    hero-canvas.js          Lightweight custom particle field (no lib)
    pricing.js              Feature 1 — isolated pricing engine
    bento.js                Feature 2 — bento/accordion + context lock
    ui.js                   Header, testimonial slider, back-to-top, icon inject
  styles/                   Tokenized, modular CSS (one concern per file)
```

## Asset-pack usage map

Every provided SVG is used meaningfully: `cube` (brand/loader/favicon/OG), `chart-pie`,
`cog-8-tooth`, `arrow-path`, `arrow-trending-up`, `search`, `link-solid` (bento feature
icons), `chevron-down`/`chevron-up` (currency selector + accordion), `chevron-left`/
`chevron-right` (testimonial slider + CTA + pricing list), `chevron-up-solid`
(back-to-top), `link` (status indicator), `x-mark` (excluded plan features).
