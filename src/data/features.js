/* ============================================================
   Feature 2 — capability data driving the bento/accordion.
   Order matches the desktop bento placement on a 4-col grid:
     lg(2x2) · wide(2x1) · sm · sm · wide(2x1) · wide(2x1)
   ============================================================ */
export const FEATURES = [
  {
    id: 'ingest',
    size: 'size-lg',
    icon: 'chartPie',
    title: 'Real-time ingestion',
    tag: 'STREAMING',
    body: 'Pull from databases, queues, SaaS APIs, and event streams the moment data lands. Nexordata normalizes every payload into a typed, query-ready schema with sub-second latency — no nightly batch jobs, no stale dashboards.',
    metrics: ['2.4M events / sec', '< 40ms p99', 'Exactly-once'],
  },
  {
    id: 'agents',
    size: 'size-wide',
    icon: 'cog',
    title: 'Self-healing automation',
    tag: 'AGENTS',
    body: 'AI agents watch every pipeline, retry transient failures, backfill gaps, and reroute around outages before a human ever gets paged.',
    metrics: ['Auto-retry', 'Zero pager nights'],
  },
  {
    id: 'anomaly',
    size: 'size-sm',
    icon: 'search',
    title: 'Anomaly detection',
    tag: 'MONITOR',
    body: 'ML baselines flag volume drops, schema shifts, and freshness misses instantly.',
    metrics: ['ML alerts'],
  },
  {
    id: 'drift',
    size: 'size-sm',
    icon: 'arrowPath',
    title: 'Schema-drift sync',
    tag: 'RESILIENT',
    body: 'Upstream column added or renamed? Pipelines auto-migrate without breaking.',
    metrics: ['Auto-migrate'],
  },
  {
    id: 'observe',
    size: 'size-wide',
    icon: 'trendingUp',
    title: 'Live observability',
    tag: 'INSIGHTS',
    body: 'End-to-end lineage, SLA dashboards, and cost attribution for every byte that moves — so you always know what ran, what it cost, and why.',
    metrics: ['Column lineage', 'SLA dashboards'],
  },
  {
    id: 'connect',
    size: 'size-wide',
    icon: 'linkSolid',
    title: 'Smart routing & connectors',
    tag: 'CONNECT',
    body: 'Fan data out to warehouses, lakes, and reverse-ETL destinations with policy-aware routing and 200+ native connectors.',
    metrics: ['200+ connectors', 'Warehouses + lakes'],
  },
];
