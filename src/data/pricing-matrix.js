/* ============================================================
   Feature 1 — multi-dimensional pricing configuration matrix.
   NOTHING about price is hardcoded in the UI. Every value the
   user sees is derived from this matrix at runtime.

   Dimensions:
     • base tier rate        (neutral USD base units)
     • billing cycle         (monthly | annual)
     • regional tariff       (per-currency multiplier)
     • flat annual discount  (20%)
   ============================================================ */

export const ANNUAL_DISCOUNT = 0.2; // flat 20% off when billed annually

/* Regional tariff variables. `tariff` converts the neutral base
   rate into the local pricing band for each region. */
export const CURRENCIES = {
  USD: { symbol: '$', code: 'USD', tariff: 1.0, locale: 'en-US', round: 1 },
  INR: { symbol: '₹', code: 'INR', tariff: 83, locale: 'en-IN', round: 10 },
  EUR: { symbol: '€', code: 'EUR', tariff: 0.92, locale: 'de-DE', round: 1 },
};

export const BILLING = {
  monthly: { id: 'monthly', label: 'Monthly', multiplier: 1 },
  annual: { id: 'annual', label: 'Annual', multiplier: 1 - ANNUAL_DISCOUNT },
};

/* Base tier definitions — `baseMonthly` is in neutral base units. */
export const TIERS = [
  {
    id: 'starter',
    name: 'Starter',
    desc: 'For solo builders wiring up their first pipelines.',
    baseMonthly: 29,
    featured: false,
    cta: 'Start free',
    features: [
      { label: '5 active pipelines', included: true },
      { label: '50 GB processed / mo', included: true },
      { label: 'Community connectors', included: true },
      { label: 'Self-healing agents', included: false },
      { label: 'SSO & audit logs', included: false },
    ],
  },
  {
    id: 'growth',
    name: 'Growth',
    desc: 'For teams scaling real-time data across products.',
    baseMonthly: 79,
    featured: true,
    cta: 'Start free trial',
    features: [
      { label: 'Unlimited pipelines', included: true },
      { label: '2 TB processed / mo', included: true },
      { label: '200+ premium connectors', included: true },
      { label: 'Self-healing agents', included: true },
      { label: 'SSO & audit logs', included: false },
    ],
  },
  {
    id: 'scale',
    name: 'Scale',
    desc: 'For orgs with mission-critical data SLAs.',
    baseMonthly: 199,
    featured: false,
    cta: 'Talk to sales',
    features: [
      { label: 'Unlimited everything', included: true },
      { label: 'Volume-based processing', included: true },
      { label: 'Private connectors + VPC', included: true },
      { label: 'Self-healing agents', included: true },
      { label: 'SSO & audit logs', included: true },
    ],
  },
];

/* Pure pricing kernel — no DOM, no side effects.
   Returns the per-month figure (already discounted for annual). */
export function perMonthRate(baseMonthly, currencyCode, cycleId) {
  const cur = CURRENCIES[currencyCode];
  const cycle = BILLING[cycleId];
  const raw = baseMonthly * cur.tariff * cycle.multiplier;
  // round to the currency's sensible increment
  return Math.round(raw / cur.round) * cur.round;
}

/* Formats a numeric amount for a currency using locale grouping
   (no currency symbol — the symbol node is rendered separately so
   it can stay an isolated text node). */
export function formatAmount(amount, currencyCode) {
  const cur = CURRENCIES[currencyCode];
  return new Intl.NumberFormat(cur.locale, {
    maximumFractionDigits: 0,
  }).format(amount);
}
