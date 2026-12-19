import { useMemo, useState } from 'react';
import { Calculator, Play, Terminal } from 'lucide-react';

interface SqlPreset {
  id: string;
  title: string;
  sql: string;
  execMs: number;
  columns: string[];
  rows: (string | number)[][];
}

const SQL_PRESETS: SqlPreset[] = [
  {
    id: 'nrr-segment',
    title: 'Net Revenue Retention by Segment',
    execMs: 14.2,
    sql: `SELECT
  segment,
  COUNT(DISTINCT account_id) AS active_accounts,
  ROUND(AVG(net_retention_pct), 1) AS nrr_pct,
  SUM(mrr_usd_k) AS total_mrr_k
FROM analytics.cohort_monthly_summary
WHERE billing_month = '2026-08'
GROUP BY segment
ORDER BY total_mrr_k DESC;`,
    columns: ['segment', 'active_accounts', 'nrr_pct', 'total_mrr_k'],
    rows: [
      ['Enterprise', 124, '118.4%', '$236K'],
      ['Mid-Market', 312, '109.2%', '$146K'],
      ['Self-Serve', 2140, '94.6%', '$86K'],
    ],
  },
  {
    id: 'p99-anomalies',
    title: 'P99 Latency Regression Audit',
    execMs: 8.6,
    sql: `SELECT
  service_route,
  p95_ms,
  p99_ms,
  ROUND(ewma_z_score, 2) AS z_score,
  root_cause_tag
FROM telemetry.latency_anomalies_24h
WHERE ewma_z_score > 3.2
ORDER BY ewma_z_score DESC;`,
    columns: ['service_route', 'p95_ms', 'p99_ms', 'z_score', 'root_cause_tag'],
    rows: [
      ['/api/v2/ingest/spans', 102, 248, 4.4, 'Upstream cache eviction'],
      ['/api/v2/cohorts/query', 89, 214, 3.9, 'PG connection pool saturation'],
      ['/api/v2/auth/session', 61, 162, 3.3, 'TLS handshake burst'],
    ],
  },
  {
    id: 'activation-funnel',
    title: 'Day-7 Activation Uplift Experiment',
    execMs: 11.4,
    sql: `SELECT
  experiment_arm,
  sample_users,
  ROUND(day7_activated_rate * 100, 1) AS d7_activation_pct,
  ROUND(day30_retained_rate * 100, 1) AS d30_retention_pct
FROM growth.onboarding_ab_results
WHERE experiment_key = 'guided_sql_checklist';`,
    columns: ['experiment_arm', 'sample_users', 'd7_activation_pct', 'd30_retention_pct'],
    rows: [
      ['Treatment (Guided)', '120,410', '64.8%', '48.2%'],
      ['Control (Baseline)', '119,880', '42.8%', '37.9%'],
    ],
  },
];

export function StartupFeaturesSection() {
  const [sandboxMode, setSandboxMode] = useState<'sql' | 'estimator'>('sql');
  const [activeSqlId, setActiveSqlId] = useState<string>(SQL_PRESETS[0].id);
  const [hasRun, setHasRun] = useState<boolean>(true);
  const [runCounter, setRunCounter] = useState<number>(1);

  // Cloud & Data Scale Estimator state
  const [dailyEventsM, setDailyEventsM] = useState<number>(25);
  const [retentionDays, setRetentionDays] = useState<number>(90);
  const [workerNodes, setWorkerNodes] = useState<number>(4);

  const activePreset = useMemo(
    () => SQL_PRESETS.find((p) => p.id === activeSqlId) ?? SQL_PRESETS[0],
    [activeSqlId]
  );

  const scaleMetrics = useMemo(() => {
    const eventsPerSec = Math.round((dailyEventsM * 1_000_000) / 86_400);
    const compressedStorageGb = Math.round(dailyEventsM * retentionDays * 0.14);
    const storageLabel =
      compressedStorageGb >= 1000
        ? `${(compressedStorageGb / 1000).toFixed(2)} TB`
        : `${compressedStorageGb} GB`;
    const loadRatio = eventsPerSec / (workerNodes * 420);
    const estimatedP99Ms = Math.max(14, Math.round(16 + loadRatio * 22));
    const monthlyCostUsd = Math.round(workerNodes * 48 + compressedStorageGb * 0.085 + 35);
    const topology =
      eventsPerSec > 1800 || workerNodes >= 8
        ? 'Multi-AZ Partitioned Timescale + Ring Workers'
        : 'Single-Region Node Cluster + PG Hypertables';

    return {
      eventsPerSec: eventsPerSec.toLocaleString(),
      storageLabel,
      estimatedP99Ms: `${estimatedP99Ms} ms`,
      monthlyCostUsd: `$${monthlyCostUsd.toLocaleString()}/mo`,
      topology,
    };
  }, [dailyEventsM, retentionDays, workerNodes]);

  return (
    <section
      id="sandbox"
      className="py-20 border-t border-zinc-200 dark:border-zinc-800/80"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <div>
          <p className="text-xs font-medium tracking-wide text-blue-600 dark:text-blue-400">
            Interactive Engineering Sandbox
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 [text-wrap:balance]">
            Live SQL Query Runner &amp; Scale Estimator
          </h2>
          <p className="mt-3 max-w-2xl text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Built for product and engineering teams: run analytical cohort SQL queries against sample warehouse tables or model throughput, storage, and infrastructure budgets in real time.
          </p>
        </div>

        <div
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 self-start"
          role="tablist"
          aria-label="Startup interactive tools"
        >
          <button
            type="button"
            role="tab"
            aria-selected={sandboxMode === 'sql'}
            onClick={() => setSandboxMode('sql')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              sandboxMode === 'sql'
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>SQL Warehouse Runner</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={sandboxMode === 'estimator'}
            onClick={() => setSandboxMode('estimator')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              sandboxMode === 'estimator'
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>Scale &amp; Cost Estimator</span>
          </button>
        </div>
      </div>

      {sandboxMode === 'sql' ? (
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0D1118] overflow-hidden">
          <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {SQL_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setActiveSqlId(preset.id);
                    setHasRun(true);
                    setRunCounter((c) => c + 1);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                    activeSqlId === preset.id
                      ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 border-zinc-900 dark:border-zinc-100'
                      : 'bg-zinc-50 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-100'
                  }`}
                >
                  {preset.title}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setHasRun(true);
                setRunCounter((c) => c + 1);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Run Query</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-6 p-6 bg-zinc-950 text-zinc-100 border-b lg:border-b-0 lg:border-r border-zinc-200 dark:border-zinc-800 overflow-x-auto">
              <div className="text-[11px] font-mono text-zinc-400 mb-3">
                PostgreSQL 16 Analytical Read Replica
              </div>
              <pre className="text-xs font-mono leading-relaxed">
                <code>{activePreset.sql}</code>
              </pre>
            </div>

            <div className="lg:col-span-6 p-6">
              <div className="flex items-center justify-between gap-2 mb-4 text-xs">
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                  Query Result ({activePreset.rows.length} rows)
                </span>
                <span className="font-mono text-zinc-500 dark:text-zinc-400 tabular-nums">
                  {hasRun
                    ? `Run #${runCounter} · ${activePreset.execMs} ms`
                    : 'Ready'}
                </span>
              </div>

              <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-zinc-50 dark:bg-zinc-900/70 text-zinc-500 dark:text-zinc-400 border-b border-zinc-200 dark:border-zinc-800">
                    <tr>
                      {activePreset.columns.map((col) => (
                        <th key={col} className="py-2.5 px-3 font-mono font-medium">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 font-mono tabular-nums">
                    {activePreset.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/40">
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className={`py-2.5 px-3 ${
                              cIdx === 0
                                ? 'font-sans font-medium text-zinc-900 dark:text-zinc-100'
                                : 'text-zinc-700 dark:text-zinc-300'
                            }`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0D1118] p-6 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div>
                <div className="flex items-center justify-between text-xs font-medium mb-2">
                  <label htmlFor="slider-events" className="text-zinc-700 dark:text-zinc-300">
                    Daily Telemetry Volume
                  </label>
                  <span className="font-mono text-zinc-900 dark:text-zinc-100 tabular-nums">
                    {dailyEventsM}M events / day
                  </span>
                </div>
                <input
                  id="slider-events"
                  type="range"
                  min={5}
                  max={200}
                  step={5}
                  value={dailyEventsM}
                  onChange={(e) => setDailyEventsM(Number(e.target.value))}
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-medium mb-2">
                  <label htmlFor="slider-retention" className="text-zinc-700 dark:text-zinc-300">
                    Hot Hypertable Retention Window
                  </label>
                  <span className="font-mono text-zinc-900 dark:text-zinc-100 tabular-nums">
                    {retentionDays} days
                  </span>
                </div>
                <input
                  id="slider-retention"
                  type="range"
                  min={14}
                  max={365}
                  step={7}
                  value={retentionDays}
                  onChange={(e) => setRetentionDays(Number(e.target.value))}
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-medium mb-2">
                  <label htmlFor="slider-workers" className="text-zinc-700 dark:text-zinc-300">
                    Ring-Buffer Ingestion Workers
                  </label>
                  <span className="font-mono text-zinc-900 dark:text-zinc-100 tabular-nums">
                    {workerNodes} nodes
                  </span>
                </div>
                <input
                  id="slider-workers"
                  type="range"
                  min={2}
                  max={16}
                  step={1}
                  value={workerNodes}
                  onChange={(e) => setWorkerNodes(Number(e.target.value))}
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40">
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">Ingestion Rate</div>
                  <div className="mt-1 font-mono text-2xl font-semibold text-zinc-900 dark:text-zinc-50 tabular-nums">
                    {scaleMetrics.eventsPerSec}/s
                  </div>
                </div>
                <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40">
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">Compressed Storage</div>
                  <div className="mt-1 font-mono text-2xl font-semibold text-zinc-900 dark:text-zinc-50 tabular-nums">
                    {scaleMetrics.storageLabel}
                  </div>
                </div>
                <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40">
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">Projected P99 Latency</div>
                  <div className="mt-1 font-mono text-2xl font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
                    {scaleMetrics.estimatedP99Ms}
                  </div>
                </div>
                <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40">
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">Estimated Infra Spend</div>
                  <div className="mt-1 font-mono text-2xl font-semibold text-zinc-900 dark:text-zinc-50 tabular-nums">
                    {scaleMetrics.monthlyCostUsd}
                  </div>
                </div>
              </div>

              <div className="text-xs text-zinc-600 dark:text-zinc-400 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                <span>Recommended Topology</span>
                <span className="font-mono font-medium text-zinc-900 dark:text-zinc-100">
                  {scaleMetrics.topology}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
