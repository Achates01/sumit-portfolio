export type RoleDiscipline = 'all' | 'software' | 'data';

export interface ArchitectureNode {
  id: string;
  label: string;
  sublabel: string;
  layer: 'edge' | 'compute' | 'storage';
  x: number;
  y: number;
  protocol: string;
  throughput: string;
  latency: string;
  details: string;
}

export interface ArchitectureEdge {
  id: string;
  from: string;
  to: string;
  label: string;
  critical?: boolean;
}

export interface ArchitectureDiagram {
  subtitle: string;
  nodes: ArchitectureNode[];
  edges: ArchitectureEdge[];
}

export interface ProjectItem {
  id: string;
  title: string;
  discipline: 'software' | 'data';
  year: string;
  role: string;
  summary: string;
  impactMetric: string;
  techStack: string[];
  image?: string;
  imageAlt?: string;
  repoUrl: string;
  liveUrl?: string;
  architectureHighlights: string[];
  outcomes: { label: string; value: string }[];
  chartKey?: 'retention' | 'latency' | 'pipeline';
  architecture?: ArchitectureDiagram;
}

export interface RepositoryItem {
  id: string;
  name: string;
  description: string;
  language: 'TypeScript' | 'Python' | 'SQL' | 'Go';
  languageColor: string;
  stars: number;
  forks: number;
  updatedAt: string;
  discipline: 'software' | 'data';
  topics: string[];
  url: string;
  commitSeries: number[];
  codeSnippet: string;
  snippetFilename: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  period: string;
  discipline: 'software' | 'data';
  highlights: string[];
  stack: string[];
}

export interface RetentionQuarterPoint {
  month: string;
  cohortRevenue: number;
  baselineRevenue: number;
  retentionRate: number;
  activeAccounts: number;
}

export interface LatencyPoint {
  hour: string;
  p50: number;
  p95: number;
  p99: number;
  anomalyScore: number;
  isAnomaly?: boolean;
  note?: string;
}

export interface PipelineStagePoint {
  stage: string;
  throughputKRows: number;
  latencyMs: number;
  errorRate: number;
}

export const PROFILE = {
  name: 'Sumit Kumar Singh',
  headline: 'Software Engineer & Data Analyst',
  heroTitle: 'Engineering scalable web applications and turning raw data into clear decisions.',
  heroSubtitle:
    'Software Developer with 1.3+ years of hands-on experience building responsive React, Node.js, and FastAPI applications—deployed on AWS EC2 with 40% faster load times and paired with Python & SQL data analytics.',
  email: 'sumitbui01@gmail.com',
  phone: '+91-9005764063',
  location: 'Greater Noida, U.P., India',
  availability: 'Open to Software Engineering & Data Analyst roles',
  portraitImage: '/assets/aistudio/team_sumit_singh_1794683559002_e9737c8c.jpg',
  resumePdfUrl: '/assets/aistudio/Sumit_Resume_db15b687.pdf',
  portfolioUrl: 'https://sumitbui.netlify.app',
  socials: [
    { label: 'LinkedIn', href: 'https://linkedin.com/in/sumitbui01/', handle: 'in/sumitbui01' },
    { label: 'GitHub', href: 'https://github.com/sumitbui', handle: '@sumitbui' },
    { label: 'Website', href: 'https://sumitbui.netlify.app', handle: 'sumitbui.netlify.app' },
    { label: 'Kaggle', href: 'https://kaggle.com/sumitbui', handle: 'kaggle/sumitbui' },
  ],
  metrics: [
    { value: '1.3+ Yrs', label: 'Production Full-Stack Experience' },
    { value: '40% Faster', label: 'Page Load Optimization on AWS EC2' },
    { value: '6+ Certs', label: 'DSA, System Design & Data Science' },
    { value: 'B.Tech 2025', label: 'Electronics & Comm. Eng. (GNIOT)' },
  ],
};

export const TECH_FILTERS = [
  'All',
  'React',
  'Node.js',
  'TypeScript',
  'Python',
  'MongoDB',
  'MySQL',
  'PostgreSQL',
  'Tailwind CSS',
  'Three.js',
] as const;

export const PROJECTS: ProjectItem[] = [
  {
    id: 'pulseflow-telemetry',
    title: 'PulseFlow Distributed Telemetry & Anomaly Engine',
    discipline: 'software',
    year: '2026',
    role: 'Lead Software Engineer',
    summary:
      'High-concurrency TypeScript & Node.js ingestion gateway paired with a streaming statistical anomaly detector that flags P99 latency regressions within 3 seconds.',
    impactMetric: '42% faster incident triage · 120k events/sec',
    techStack: ['TypeScript', 'Node.js', 'PostgreSQL', 'Docker', 'React'],
    image: '/src/assets/images/project_distributed_systems_1797577021923.jpg',
    imageAlt: 'Isometric distributed server nodes and fiber telemetry architecture',
    repoUrl: 'https://github.com/sumitbui/pulseflow-telemetry',
    liveUrl: '#analytics',
    chartKey: 'latency',
    architectureHighlights: [
      'Designed ring-buffer batching workers in Node.js with backpressure control and zero-copy JSON validation.',
      'Implemented EWMA and robust Z-score anomaly scoring in PostgreSQL Timescale hypertables.',
      'Built an interactive WebGL and SVG telemetry workbench for DevOps teams to inspect tail-latency spikes.',
    ],
    outcomes: [
      { label: 'Peak Ingestion', value: '120,000/s' },
      { label: 'Alert Latency', value: '2.8s' },
      { label: 'False Positives', value: '-61%' },
    ],
    architecture: {
      subtitle: 'High-concurrency ingestion gateway & streaming Z-score anomaly pipeline',
      nodes: [
        {
          id: 'edge-gateway',
          label: 'API Edge Gateway',
          sublabel: 'Node.js / HTTP2',
          layer: 'edge',
          x: 90,
          y: 150,
          protocol: 'gRPC / HTTP2',
          throughput: '120k req/s',
          latency: '1.8 ms',
          details: 'Terminates TLS, validates schemas with zero-copy JSON guards, and applies adaptive backpressure.',
        },
        {
          id: 'ring-buffer',
          label: 'Ring-Buffer Workers',
          sublabel: 'Worker Threads',
          layer: 'compute',
          x: 280,
          y: 85,
          protocol: 'SharedArrayBuffer',
          throughput: '120k msg/s',
          latency: '0.6 ms',
          details: 'Lock-free batching windows coalesce incoming spans into 250ms micro-batches to protect downstream IO.',
        },
        {
          id: 'ewma-engine',
          label: 'EWMA Z-Score Engine',
          sublabel: 'TypeScript Stream',
          layer: 'compute',
          x: 280,
          y: 215,
          protocol: 'Internal Bus',
          throughput: '95k eval/s',
          latency: '1.2 ms',
          details: 'Computes rolling exponential moving averages and variance per route to detect P99 tail spikes.',
        },
        {
          id: 'timescale-db',
          label: 'Timescale Hypertables',
          sublabel: 'PostgreSQL 16',
          layer: 'storage',
          x: 520,
          y: 85,
          protocol: 'PG Wire / COPY',
          throughput: '88k rows/s',
          latency: '4.4 ms',
          details: 'Time-partitioned PostgreSQL chunks with BRIN indexes and automated 7-day compression policies.',
        },
        {
          id: 'alert-dispatcher',
          label: 'Incident Dispatcher',
          sublabel: 'Webhook & UI Stream',
          layer: 'storage',
          x: 520,
          y: 215,
          protocol: 'SSE / Webhooks',
          throughput: '420 alerts/hr',
          latency: '2.8 s',
          details: 'Deduplicates correlated spikes across microservices before routing alerts to Slack and PagerDuty.',
        },
      ],
      edges: [
        { id: 'e1', from: 'edge-gateway', to: 'ring-buffer', label: 'Batch Stream', critical: true },
        { id: 'e2', from: 'edge-gateway', to: 'ewma-engine', label: 'Mirror Telemetry' },
        { id: 'e3', from: 'ring-buffer', to: 'timescale-db', label: 'Bulk COPY', critical: true },
        { id: 'e4', from: 'ring-buffer', to: 'ewma-engine', label: 'Window Stats', critical: true },
        { id: 'e5', from: 'ewma-engine', to: 'alert-dispatcher', label: 'Z > 3.2 Trigger', critical: true },
      ],
    },
  },
  {
    id: 'cohort-revenue-atlas',
    title: 'Cohort & Multi-Touch Revenue Attribution Atlas',
    discipline: 'data',
    year: '2026',
    role: 'Senior Data Analyst',
    summary:
      'End-to-end Markov-chain attribution and net-dollar-retention analytical suite unifying 4.8M customer touchpoints from CRM, billing, and product event streams.',
    impactMetric: '+18.4% marketing ROAS · $1.4M ARR retained',
    techStack: ['Python', 'PostgreSQL', 'TypeScript', 'Next.js', 'React'],
    image: '/src/assets/images/project_analytics_workspace_1797577022028.jpg',
    imageAlt: 'Analytical workstation with architecture notebook and aluminum laptop',
    repoUrl: 'https://github.com/sumitbui/cohort-revenue-atlas',
    liveUrl: '#analytics',
    chartKey: 'retention',
    architectureHighlights: [
      'Modeled transition probabilities across 7 acquisition channels using Python and dbt incremental models.',
      'Replaced static quarterly spreadsheets with an interactive cohort explorer supporting segment slicing.',
      'Automated daily anomaly checks on billing churn cohorts with Slack & email digest alerts.',
    ],
    outcomes: [
      { label: 'Net Retention', value: '118.4%' },
      { label: 'Query Speedup', value: '14x' },
      { label: 'Rows Modeled', value: '4.8M' },
    ],
  },
  {
    id: 'spatial-twin-viewer',
    title: 'SpatialTwin 3D Telemetry & Warehouse Visualizer',
    discipline: 'software',
    year: '2025',
    role: 'Full-Stack & Graphics Engineer',
    summary:
      'Interactive Three.js WebGL spatial monitoring interface rendering live server rack thermal telemetry and instanced node utilization at 60 FPS.',
    impactMetric: '60 FPS on 2,500+ instanced nodes · 34% lower memory',
    techStack: ['TypeScript', 'Three.js', 'React', 'Next.js', 'Node.js'],
    repoUrl: 'https://github.com/sumitbui/spatial-twin-viewer',
    architectureHighlights: [
      'Merged repeated rack fixtures into Three.js InstancedMesh buffers with custom PBR roughness maps.',
      'Implemented throttled raycasting and smooth exponential camera damping across preset zones.',
      'Connected live WebSocket telemetry streams directly into GPU color-attribute buffers without React re-renders.',
    ],
    outcomes: [
      { label: 'Draw Calls', value: '14' },
      { label: 'Frame Budget', value: '8.2ms' },
      { label: 'Nodes Tracked', value: '2,560' },
    ],
    architecture: {
      subtitle: 'Real-time WebSocket telemetry fanout into GPU instanced buffers',
      nodes: [
        {
          id: 'rack-agents',
          label: 'Rack Sensor Agents',
          sublabel: '2,560 Nodes',
          layer: 'edge',
          x: 90,
          y: 150,
          protocol: 'MQTT / Binary',
          throughput: '51k samples/s',
          latency: '4.0 ms',
          details: 'Lightweight edge daemons polling BMC thermal sensors and NIC load counters every 50ms.',
        },
        {
          id: 'ws-mux',
          label: 'WS Multiplexer',
          sublabel: 'Node.js Cluster',
          layer: 'compute',
          x: 280,
          y: 85,
          protocol: 'WebSocket',
          throughput: '20 Hz frames',
          latency: '2.1 ms',
          details: 'Aggregates per-rack metrics and publishes only changed node deltas to connected browser viewports.',
        },
        {
          id: 'delta-packer',
          label: 'Float32 Delta Packer',
          sublabel: 'TypedArray Codec',
          layer: 'compute',
          x: 280,
          y: 215,
          protocol: 'ArrayBuffer',
          throughput: '180 KB/s',
          latency: '0.4 ms',
          details: 'Packs temperature and CPU utilization directly into compact Float32Arrays without JSON parsing.',
        },
        {
          id: 'gpu-instancer',
          label: 'InstancedMesh GPU',
          sublabel: 'Three.js WebGL2',
          layer: 'storage',
          x: 520,
          y: 85,
          protocol: 'GPU Upload',
          throughput: '60 FPS',
          latency: '8.2 ms',
          details: 'Updates instanceColor and matrix attributes in-place across 14 draw calls without React re-renders.',
        },
        {
          id: 'thermal-store',
          label: 'Thermal Snapshot Log',
          sublabel: 'Ring Archive',
          layer: 'storage',
          x: 520,
          y: 215,
          protocol: 'IndexedDB / API',
          throughput: '1.2k/min',
          latency: '6.5 ms',
          details: 'Persists rolling 24-hour thermal snapshots for scrubbable 3D incident replay.',
        },
      ],
      edges: [
        { id: 's1', from: 'rack-agents', to: 'ws-mux', label: 'Sensor Stream', critical: true },
        { id: 's2', from: 'ws-mux', to: 'delta-packer', label: 'Delta Frame', critical: true },
        { id: 's3', from: 'delta-packer', to: 'gpu-instancer', label: 'Float32 Buffer', critical: true },
        { id: 's4', from: 'ws-mux', to: 'thermal-store', label: 'Snapshot Sink' },
      ],
    },
  },
  {
    id: 'demand-forecast-core',
    title: 'Supply-Chain Demand Forecasting & Elasticity Engine',
    discipline: 'data',
    year: '2025',
    role: 'Data Analyst & ML Engineer',
    summary:
      'Hierarchical time-series forecasting pipeline combining gradient-boosted trees and Bayesian price elasticity curves across 1,400 regional SKUs.',
    impactMetric: '9.2% WMAPE accuracy · $620K inventory saved',
    techStack: ['Python', 'PyTorch', 'PostgreSQL', 'Docker'],
    repoUrl: 'https://github.com/sumitbui/demand-forecast-core',
    chartKey: 'pipeline',
    architectureHighlights: [
      'Engineered lag, holiday, and weather covariates across 36 months of historical order volume.',
      'Built automated backtesting harnesses with rolling-origin cross-validation per product category.',
      'Containerized inference jobs in Docker with deterministic parquet snapshots for auditability.',
    ],
    outcomes: [
      { label: 'Forecast WMAPE', value: '9.2%' },
      { label: 'Stockout Drop', value: '-37%' },
      { label: 'SKUs Modeled', value: '1,420' },
    ],
  },
  {
    id: 'query-lens-studio',
    title: 'QueryLens SQL Lineage & Cost Profiler',
    discipline: 'software',
    year: '2025',
    role: 'Software Engineer',
    summary:
      'Developer tool parsing PostgreSQL ASTs to visualize table lineage, detect sequential-scan bottlenecks, and estimate warehouse compute cost before merge.',
    impactMetric: '31% lower cloud warehouse spend · 480+ CI runs/wk',
    techStack: ['TypeScript', 'PostgreSQL', 'Next.js', 'Node.js', 'Docker'],
    repoUrl: 'https://github.com/sumitbui/query-lens-studio',
    architectureHighlights: [
      'Built an AST walker in TypeScript extracting join keys, filter selectivity, and CTE dependency graphs.',
      'Integrated a GitHub PR check posting query plan diffs and index recommendations automatically.',
      'Added interactive execution-plan flamegraphs for engineering and analytics teams.',
    ],
    outcomes: [
      { label: 'Warehouse Spend', value: '-31%' },
      { label: 'Avg Query Time', value: '140ms' },
      { label: 'CI Adoption', value: '100%' },
    ],
    architecture: {
      subtitle: 'Static SQL AST analysis & PostgreSQL query-plan cost profiler in CI',
      nodes: [
        {
          id: 'gh-webhook',
          label: 'GitHub PR Webhook',
          sublabel: 'CI Event Ingress',
          layer: 'edge',
          x: 90,
          y: 150,
          protocol: 'HTTPS / HMAC',
          throughput: '480 runs/wk',
          latency: '12 ms',
          details: 'Verifies webhook signatures and extracts changed .sql and TypeScript migration files per pull request.',
        },
        {
          id: 'ast-walker',
          label: 'TS SQL AST Walker',
          sublabel: 'Lineage Parser',
          layer: 'compute',
          x: 280,
          y: 85,
          protocol: 'In-Memory AST',
          throughput: '1,200 queries/s',
          latency: '9 ms',
          details: 'Resolves CTE graphs, join keys, and column-level lineage across nested subqueries.',
        },
        {
          id: 'explain-runner',
          label: 'EXPLAIN Cost Estimator',
          sublabel: 'Docker PG Sandbox',
          layer: 'compute',
          x: 280,
          y: 215,
          protocol: 'PG Wire',
          throughput: '45 plans/s',
          latency: '140 ms',
          details: 'Executes EXPLAIN (FORMAT JSON) against catalog statistics to flag sequential scans on large tables.',
        },
        {
          id: 'lineage-graph',
          label: 'Lineage Graph Store',
          sublabel: 'PostgreSQL JSONB',
          layer: 'storage',
          x: 520,
          y: 85,
          protocol: 'SQL / JSONB',
          throughput: '350 writes/hr',
          latency: '3.2 ms',
          details: 'Stores versioned table dependency graphs and historical query cost regressions per branch.',
        },
        {
          id: 'pr-reporter',
          label: 'PR Diff & Index Bot',
          sublabel: 'GitHub Checks API',
          layer: 'storage',
          x: 520,
          y: 215,
          protocol: 'REST / Markdown',
          throughput: '480 checks/wk',
          latency: '180 ms',
          details: 'Posts actionable composite index suggestions and cost deltas directly on pull request diffs.',
        },
      ],
      edges: [
        { id: 'q1', from: 'gh-webhook', to: 'ast-walker', label: 'SQL Diffs', critical: true },
        { id: 'q2', from: 'gh-webhook', to: 'explain-runner', label: 'Sandbox Run', critical: true },
        { id: 'q3', from: 'ast-walker', to: 'lineage-graph', label: 'Column DAG' },
        { id: 'q4', from: 'explain-runner', to: 'pr-reporter', label: 'Cost Alert', critical: true },
        { id: 'q5', from: 'ast-walker', to: 'pr-reporter', label: 'Index Hint' },
      ],
    },
  },
  {
    id: 'churn-survival-lab',
    title: 'SaaS Subscription Survival & Feature Impact Study',
    discipline: 'data',
    year: '2024',
    role: 'Product Data Analyst',
    summary:
      'Kaplan-Meier survival analysis and Cox proportional hazards model quantifying how Day-7 onboarding milestones affect 12-month SaaS retention.',
    impactMetric: '+22% Day-30 activation · 3x faster cohort reads',
    techStack: ['Python', 'PyTorch', 'PostgreSQL', 'React', 'TypeScript'],
    repoUrl: 'https://github.com/sumitbui/churn-survival-lab',
    chartKey: 'retention',
    architectureHighlights: [
      'Constructed clean event-sessionization SQL pipelines handling late-arriving mobile telemetry.',
      'Identified two critical onboarding friction steps responsible for 44% of early trial drop-off.',
      'Partnered with product engineers to run a 6-week A/B experiment validating uplift.',
    ],
    outcomes: [
      { label: 'Activation Lift', value: '+22.0%' },
      { label: 'Sample Size', value: '240k' },
      { label: 'P-Value', value: '<0.001' },
    ],
  },
  {
    id: 'healthcare-appointment-app',
    title: 'Healthcare Appointment Web Application',
    discipline: 'software',
    year: '2025',
    role: 'Full-Stack Developer',
    summary:
      'Responsive clinic platform featuring medical services, specialist profiles, patient testimonials, and a structured appointment scheduling workflow across desktop, tablet, and mobile.',
    impactMetric: 'Multi-device clinic booking · GitHub Pages CI',
    techStack: ['React', 'Node.js', 'MongoDB', 'Tailwind CSS'],
    repoUrl: 'https://github.com/sumitbui',
    architectureHighlights: [
      'Designed an appointment scheduling interface with structured fields for treatment and physician selection.',
      'Created reusable UI components and deployed the live site with Git-backed collaborative version control.',
      'Optimized page layouts and asset loading with semantic markup for quick rendering on low-bandwidth connections.',
    ],
    outcomes: [
      { label: 'Booking Flow', value: '3 Steps' },
      { label: 'Breakpoints', value: '3+ Viewports' },
      { label: 'Timeline', value: 'Mar–Apr 25' },
    ],
  },
  {
    id: 'yoga-wellness-platform',
    title: 'Yoga Wellness & Studio Management Platform',
    discipline: 'software',
    year: '2025',
    role: 'Frontend Engineer',
    summary:
      'Responsive yoga studio web application showcasing live class schedules, instructor profiles, membership tiers, client testimonials, and validated member inquiry forms.',
    impactMetric: 'Modular semantic HTML5/CSS · Interactive validation',
    techStack: ['React', 'Tailwind CSS', 'Node.js', 'MySQL'],
    repoUrl: 'https://github.com/sumitbui',
    architectureHighlights: [
      'Authored modular CSS components and semantic HTML5 markup adapting fluidly across desktop and mobile.',
      'Integrated interactive JavaScript navigation drawers and client-side form validation reducing input errors.',
      'Structured studio class timetables and membership comparison tiers for fast member conversion.',
    ],
    outcomes: [
      { label: 'Schedule Views', value: '7 Days' },
      { label: 'Form Errors', value: 'Validated' },
      { label: 'Timeline', value: 'Feb–Mar 25' },
    ],
  },
];

export const REPOSITORIES: RepositoryItem[] = [
  {
    id: 'repo-pulseflow',
    name: 'pulseflow-telemetry',
    description:
      'Zero-dependency TypeScript ring-buffer stream aggregator with adaptive Z-score tail-latency anomaly detection.',
    language: 'TypeScript',
    languageColor: '#3178C6',
    stars: 342,
    forks: 48,
    updatedAt: 'Updated 4 days ago',
    discipline: 'software',
    topics: ['typescript', 'telemetry', 'streaming', 'anomaly-detection'],
    url: 'https://github.com/sumitbui/pulseflow-telemetry',
    commitSeries: [12, 18, 15, 27, 34, 29, 41, 38, 46, 52, 48, 61],
    snippetFilename: 'src/detector/ewmaZScore.ts',
    codeSnippet: `export interface TelemetryWindow {
  mean: number;
  variance: number;
  count: number;
}

export function evaluateLatencyAnomaly(
  sampleMs: number,
  state: TelemetryWindow,
  alpha = 0.15,
  threshold = 3.2
): { isAnomaly: boolean; zScore: number; nextState: TelemetryWindow } {
  const stdDev = Math.max(Math.sqrt(state.variance), 1e-3);
  const zScore = (sampleMs - state.mean) / stdDev;
  const delta = sampleMs - state.mean;
  const nextMean = state.mean + alpha * delta;
  const nextVariance = (1 - alpha) * (state.variance + alpha * delta * delta);

  return {
    isAnomaly: state.count > 20 && zScore > threshold,
    zScore: Number(zScore.toFixed(2)),
    nextState: { mean: nextMean, variance: nextVariance, count: state.count + 1 },
  };
}`,
  },
  {
    id: 'repo-cohort-atlas',
    name: 'cohort-revenue-atlas',
    description:
      'Markov-chain attribution & net dollar retention modeling toolkit in Python and PostgreSQL for SaaS analytics.',
    language: 'Python',
    languageColor: '#3572A5',
    stars: 289,
    forks: 63,
    updatedAt: 'Updated 1 week ago',
    discipline: 'data',
    topics: ['python', 'markov-chain', 'attribution', 'retention-analytics'],
    url: 'https://github.com/sumitbui/cohort-revenue-atlas',
    commitSeries: [8, 14, 22, 19, 25, 31, 28, 36, 33, 44, 39, 47],
    snippetFilename: 'attribution/markov_removal.py',
    codeSnippet: `import numpy as np
import pandas as pd

def compute_removal_effects(transition_df: pd.DataFrame) -> dict[str, float]:
    """Calculates channel importance via removal effect against conversion state."""
    channels = [c for c in transition_df.index if c not in ("start", "convert", "null")]
    base_prob = simulate_conversion_prob(transition_df)
    effects: dict[str, float] = {}

    for channel in channels:
        ablated = transition_df.copy()
        ablated.loc[channel, :] = 0.0
        ablated.loc[channel, "null"] = 1.0
        ablated_prob = simulate_conversion_prob(ablated)
        effects[channel] = round((base_prob - ablated_prob) / max(base_prob, 1e-9), 4)

    total = sum(effects.values()) or 1.0
    return {k: round(v / total, 4) for k, v in effects.items()}`,
  },
  {
    id: 'repo-query-lens',
    name: 'query-lens-studio',
    description:
      'PostgreSQL query plan profiler and column-level lineage analyzer with automated CI regression gates.',
    language: 'SQL',
    languageColor: '#E38C00',
    stars: 194,
    forks: 29,
    updatedAt: 'Updated 2 weeks ago',
    discipline: 'software',
    topics: ['postgresql', 'ast-parser', 'ci-cd', 'performance'],
    url: 'https://github.com/sumitbui/query-lens-studio',
    commitSeries: [6, 9, 11, 14, 13, 19, 24, 22, 28, 31, 27, 35],
    snippetFilename: 'sql/sequential_scan_audit.sql',
    codeSnippet: `WITH high_cost_scans AS (
  SELECT
    schemaname || '.' || relname AS table_name,
    seq_scan,
    idx_scan,
    ROUND(seq_tup_read::numeric / NULLIF(seq_scan, 0), 1) AS avg_rows_per_scan
  FROM pg_stat_user_tables
  WHERE seq_scan > 250
    AND n_live_tup > 50000
)
SELECT
  table_name,
  seq_scan,
  COALESCE(idx_scan, 0) AS idx_scan,
  avg_rows_per_scan
FROM high_cost_scans
ORDER BY seq_scan * avg_rows_per_scan DESC
LIMIT 15;`,
  },
  {
    id: 'repo-spatial-twin',
    name: 'spatial-twin-webgl',
    description:
      'High-FPS Three.js instanced geometry engine with software-WebGL pacing and PBR material presets.',
    language: 'TypeScript',
    languageColor: '#3178C6',
    stars: 218,
    forks: 34,
    updatedAt: 'Updated 3 weeks ago',
    discipline: 'software',
    topics: ['threejs', 'webgl', 'instancing', 'typescript'],
    url: 'https://github.com/sumitbui/spatial-twin-webgl',
    commitSeries: [10, 12, 19, 24, 21, 17, 29, 32, 30, 26, 37, 42],
    snippetFilename: 'src/scene/instanceMatrix.ts',
    codeSnippet: `import * as THREE from 'three';

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

export function populateNodeGrid(
  mesh: THREE.InstancedMesh,
  nodes: ReadonlyArray<{ x: number; y: number; z: number; load: number }>
): void {
  nodes.forEach((node, idx) => {
    _dummy.position.set(node.x, node.y, node.z);
    _dummy.scale.setScalar(0.85 + node.load * 0.45);
    _dummy.updateMatrix();
    mesh.setMatrixAt(idx, _dummy.matrix);
    _color.setHSL(0.62 - node.load * 0.52, 0.78, 0.55);
    mesh.setColorAt(idx, _color);
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere();
}`,
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'exp-neuralcraft',
    role: 'Software Engineer (Remote)',
    company: 'Neuralcraft Technologies Pvt. Ltd.',
    location: 'Remote',
    period: 'Aug 2025 — Nov 2026',
    discipline: 'software',
    highlights: [
      'Owned features end to end, from database schema and API design to responsive React interfaces, shipping complete web application functionality.',
      'Developed and maintained RESTful APIs and scalable backend services using Node.js, Express.js, and MongoDB, including data models and database operations.',
      'Reduced page load time by 40% through code and asset optimization, improving responsiveness and user experience.',
      'Deployed applications on AWS EC2 and resolved production bugs and performance issues reported by users.',
      'Implemented authentication, input validation, third-party API integration, and dynamic dashboards.',
      'Partnered with product and design teams to translate requirements into working software using Git and GitHub.',
    ],
    stack: ['React', 'Node.js', 'Express.js', 'MongoDB', 'Tailwind CSS', 'AWS EC2'],
  },
];

export const EDUCATION = {
  degree: 'Bachelor of Technology in Electronics and Communication Engineering',
  institution: 'Greater Noida Institute of Technology (GNIOT)',
  location: 'Greater Noida, U.P., India',
  graduated: '2025',
};

export const CERTIFICATIONS = [
  'React.js & Redux',
  'Data Structures in C++',
  'SQL vs NoSQL',
  'System Design (Instagram)',
  'Python for Data Science',
  'Machine Learning with Python',
];

// Interactive Dataset 1: Cohort Revenue & Retention (Selectable by Segment)
export const RETENTION_DATASETS: Record<
  'Enterprise' | 'Mid-Market' | 'Self-Serve',
  RetentionQuarterPoint[]
> = {
  Enterprise: [
    { month: 'Jan', cohortRevenue: 142, baselineRevenue: 120, retentionRate: 98.4, activeAccounts: 84 },
    { month: 'Feb', cohortRevenue: 151, baselineRevenue: 124, retentionRate: 97.9, activeAccounts: 88 },
    { month: 'Mar', cohortRevenue: 164, baselineRevenue: 129, retentionRate: 97.5, activeAccounts: 92 },
    { month: 'Apr', cohortRevenue: 173, baselineRevenue: 133, retentionRate: 98.1, activeAccounts: 96 },
    { month: 'May', cohortRevenue: 189, baselineRevenue: 139, retentionRate: 98.6, activeAccounts: 103 },
    { month: 'Jun', cohortRevenue: 204, baselineRevenue: 145, retentionRate: 99.1, activeAccounts: 111 },
    { month: 'Jul', cohortRevenue: 218, baselineRevenue: 151, retentionRate: 98.9, activeAccounts: 116 },
    { month: 'Aug', cohortRevenue: 236, baselineRevenue: 158, retentionRate: 99.3, activeAccounts: 124 },
  ],
  'Mid-Market': [
    { month: 'Jan', cohortRevenue: 88, baselineRevenue: 76, retentionRate: 94.2, activeAccounts: 210 },
    { month: 'Feb', cohortRevenue: 94, baselineRevenue: 79, retentionRate: 93.8, activeAccounts: 224 },
    { month: 'Mar', cohortRevenue: 101, baselineRevenue: 82, retentionRate: 94.5, activeAccounts: 238 },
    { month: 'Apr', cohortRevenue: 109, baselineRevenue: 86, retentionRate: 95.1, activeAccounts: 251 },
    { month: 'May', cohortRevenue: 118, baselineRevenue: 89, retentionRate: 95.6, activeAccounts: 268 },
    { month: 'Jun', cohortRevenue: 127, baselineRevenue: 93, retentionRate: 96.0, activeAccounts: 281 },
    { month: 'Jul', cohortRevenue: 134, baselineRevenue: 97, retentionRate: 95.8, activeAccounts: 294 },
    { month: 'Aug', cohortRevenue: 146, baselineRevenue: 102, retentionRate: 96.4, activeAccounts: 312 },
  ],
  'Self-Serve': [
    { month: 'Jan', cohortRevenue: 44, baselineRevenue: 39, retentionRate: 86.5, activeAccounts: 1180 },
    { month: 'Feb', cohortRevenue: 49, baselineRevenue: 41, retentionRate: 87.2, activeAccounts: 1290 },
    { month: 'Mar', cohortRevenue: 54, baselineRevenue: 43, retentionRate: 88.1, activeAccounts: 1410 },
    { month: 'Apr', cohortRevenue: 58, baselineRevenue: 45, retentionRate: 88.9, activeAccounts: 1520 },
    { month: 'May', cohortRevenue: 65, baselineRevenue: 47, retentionRate: 89.7, activeAccounts: 1690 },
    { month: 'Jun', cohortRevenue: 71, baselineRevenue: 49, retentionRate: 90.4, activeAccounts: 1840 },
    { month: 'Jul', cohortRevenue: 78, baselineRevenue: 52, retentionRate: 91.1, activeAccounts: 1960 },
    { month: 'Aug', cohortRevenue: 86, baselineRevenue: 55, retentionRate: 91.8, activeAccounts: 2140 },
  ],
};

// Interactive Dataset 2: API Tail Latency & Anomaly Detection
export const LATENCY_SERIES: LatencyPoint[] = [
  { hour: '00:00', p50: 18, p95: 42, p99: 74, anomalyScore: 0.4 },
  { hour: '02:00', p50: 16, p95: 38, p99: 68, anomalyScore: 0.2 },
  { hour: '04:00', p50: 17, p95: 41, p99: 71, anomalyScore: 0.3 },
  { hour: '06:00', p50: 21, p95: 49, p99: 86, anomalyScore: 0.7 },
  { hour: '08:00', p50: 25, p95: 58, p99: 98, anomalyScore: 1.1 },
  { hour: '10:00', p50: 28, p95: 64, p99: 112, anomalyScore: 1.4 },
  { hour: '12:00', p50: 31, p95: 89, p99: 214, anomalyScore: 3.9, isAnomaly: true, note: 'DB connection pool saturation detected' },
  { hour: '14:00', p50: 27, p95: 61, p99: 105, anomalyScore: 1.2 },
  { hour: '16:00', p50: 29, p95: 66, p99: 118, anomalyScore: 1.5 },
  { hour: '18:00', p50: 34, p95: 102, p99: 248, anomalyScore: 4.4, isAnomaly: true, note: 'Upstream cache eviction spike' },
  { hour: '20:00', p50: 24, p95: 54, p99: 92, anomalyScore: 0.9 },
  { hour: '22:00', p50: 20, p95: 46, p99: 79, anomalyScore: 0.5 },
];

// Interactive Dataset 3: ETL Pipeline Stage Throughput
export const PIPELINE_STAGES: PipelineStagePoint[] = [
  { stage: 'Ingest', throughputKRows: 480, latencyMs: 12, errorRate: 0.04 },
  { stage: 'Validate', throughputKRows: 472, latencyMs: 19, errorRate: 0.18 },
  { stage: 'Enrich', throughputKRows: 445, latencyMs: 34, errorRate: 0.06 },
  { stage: 'Aggregate', throughputKRows: 390, latencyMs: 28, errorRate: 0.02 },
  { stage: 'Warehouse', throughputKRows: 388, latencyMs: 16, errorRate: 0.01 },
];

export const SKILL_MATRIX = [
  {
    category: 'Software Engineering',
    items: [
      { name: 'React.js, Tailwind CSS & TypeScript', level: 94, context: 'Responsive UI & 40% faster page loads' },
      { name: 'Node.js, Express.js & FastAPI', level: 92, context: 'RESTful APIs, auth & AWS EC2 deployment' },
      { name: 'MongoDB (NoSQL) & MySQL (SQL)', level: 90, context: 'Data modeling & schema optimization' },
      { name: 'DSA, OOP & System Design', level: 88, context: 'Clean code & scalable architecture' },
    ],
  },
  {
    category: 'Data Analytics & Science',
    items: [
      { name: 'Python for Data Science & ML', level: 91, context: 'Pandas, NumPy & predictive modeling' },
      { name: 'SQL & Relational Data Modeling', level: 93, context: 'MySQL, PostgreSQL, CTEs & cohorts' },
      { name: 'Dynamic Dashboards & Telemetry', level: 89, context: 'Interactive KPI & latency analytics' },
      { name: 'A/B Experimentation & Forecasting', level: 85, context: 'Statistical inference & uplift analysis' },
    ],
  },
];
