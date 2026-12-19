import { useMemo, useState } from 'react';
import {
  LATENCY_SERIES,
  PIPELINE_STAGES,
  RETENTION_DATASETS,
} from '../data/portfolioData';
import { Activity, BarChart3, Database } from 'lucide-react';

type ChartView = 'retention' | 'latency' | 'pipeline';
type SegmentKey = keyof typeof RETENTION_DATASETS;

export function AnalyticsWorkbench() {
  const [activeChart, setActiveChart] = useState<ChartView>('retention');
  const [segment, setSegment] = useState<SegmentKey>('Enterprise');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [showP50, setShowP50] = useState(true);
  const [showP95, setShowP95] = useState(true);
  const [showP99, setShowP99] = useState(true);

  const retentionData = RETENTION_DATASETS[segment];

  const retentionMetrics = useMemo(() => {
    const latest = retentionData[retentionData.length - 1];
    const first = retentionData[0];
    const growthPct = (((latest.cohortRevenue - first.cohortRevenue) / first.cohortRevenue) * 100).toFixed(1);
    const avgRetention = (
      retentionData.reduce((acc, d) => acc + d.retentionRate, 0) / retentionData.length
    ).toFixed(1);
    return {
      latestRevenue: `$${latest.cohortRevenue}K`,
      growthPct: `+${growthPct}%`,
      avgRetention: `${avgRetention}%`,
      accounts: latest.activeAccounts.toLocaleString(),
    };
  }, [retentionData]);

  // SVG dimensions
  const width = 760;
  const height = 310;
  const pad = { top: 24, right: 24, bottom: 38, left: 52 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;

  return (
    <section
      id="analytics"
      className="py-20 border-t border-zinc-200 dark:border-zinc-800/80"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <div>
          <p className="text-xs font-medium tracking-wide text-blue-600 dark:text-blue-400">
            Data Analytics Showcase
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 [text-wrap:balance]">
            Interactive Telemetry &amp; Revenue Models
          </h2>
          <p className="mt-3 max-w-2xl text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Explore live interactive datasets from production data analyst engagements—slice customer retention cohorts, inspect tail-latency anomalies, or audit ETL stage throughput.
          </p>
        </div>

        {/* Chart Dataset Switcher */}
        <div
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 self-start"
          role="tablist"
          aria-label="Select analytics visualization"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeChart === 'retention'}
            onClick={() => {
              setActiveChart('retention');
              setHoveredIdx(null);
            }}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              activeChart === 'retention'
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Cohort Attribution</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeChart === 'latency'}
            onClick={() => {
              setActiveChart('latency');
              setHoveredIdx(null);
            }}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              activeChart === 'latency'
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Latency Anomalies</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeChart === 'pipeline'}
            onClick={() => {
              setActiveChart('pipeline');
              setHoveredIdx(null);
            }}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              activeChart === 'pipeline'
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>ETL Throughput</span>
          </button>
        </div>
      </div>

      {/* Main Analytics Panel */}
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0D1118] p-6 sm:p-8">
        {activeChart === 'retention' && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-zinc-800">
              <div>
                <h3 className="font-display text-xl font-semibold text-zinc-900 dark:text-zinc-100">
                  Cohort MRR Growth vs. Baseline Forecast
                </h3>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  Markov-chain revenue attribution · Monthly cohort tracking ($K USD)
                </p>
              </div>

              <div className="flex items-center gap-1 p-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 self-start">
                {(['Enterprise', 'Mid-Market', 'Self-Serve'] as const).map((seg) => (
                  <button
                    key={seg}
                    type="button"
                    onClick={() => {
                      setSegment(seg);
                      setHoveredIdx(null);
                    }}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      segment === seg
                        ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
                        : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                    }`}
                  >
                    {seg}
                  </button>
                ))}
              </div>
            </div>

            {/* KPI Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 py-6 border-b border-zinc-200 dark:border-zinc-800">
              <div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">Current Monthly MRR</div>
                <div className="mt-1 font-mono text-2xl font-semibold text-zinc-900 dark:text-zinc-50 tabular-nums">
                  {retentionMetrics.latestRevenue}
                </div>
              </div>
              <div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">8-Month Expansion</div>
                <div className="mt-1 font-mono text-2xl font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
                  {retentionMetrics.growthPct}
                </div>
              </div>
              <div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">Avg Logo Retention</div>
                <div className="mt-1 font-mono text-2xl font-semibold text-zinc-900 dark:text-zinc-50 tabular-nums">
                  {retentionMetrics.avgRetention}
                </div>
              </div>
              <div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">Active Accounts</div>
                <div className="mt-1 font-mono text-2xl font-semibold text-zinc-900 dark:text-zinc-50 tabular-nums">
                  {retentionMetrics.accounts}
                </div>
              </div>
            </div>

            {/* Interactive SVG Area + Baseline Chart */}
            <div className="mt-6 relative">
              {(() => {
                const maxVal = Math.max(...retentionData.map((d) => d.cohortRevenue)) * 1.15;
                const xAt = (i: number) =>
                  pad.left + (i / (retentionData.length - 1)) * innerW;
                const yAt = (v: number) => pad.top + innerH - (v / maxVal) * innerH;

                const cohortPath = retentionData
                  .map((d, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i)} ${yAt(d.cohortRevenue)}`)
                  .join(' ');
                const areaPath = `${cohortPath} L ${xAt(retentionData.length - 1)} ${
                  pad.top + innerH
                } L ${xAt(0)} ${pad.top + innerH} Z`;
                const baselinePath = retentionData
                  .map((d, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i)} ${yAt(d.baselineRevenue)}`)
                  .join(' ');

                const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(maxVal * t));
                const activePt = hoveredIdx !== null ? retentionData[hoveredIdx] : null;

                return (
                  <div className="relative">
                    <svg
                      viewBox={`0 0 ${width} ${height}`}
                      className="w-full h-auto overflow-visible select-none"
                      role="img"
                      aria-label={`${segment} cohort revenue comparison chart`}
                    >
                      <defs>
                        <linearGradient id="cohortGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#2563EB" stopOpacity="0.28" />
                          <stop offset="100%" stopColor="#2563EB" stopOpacity="0.01" />
                        </linearGradient>
                      </defs>

                      {ticks.map((tickVal) => {
                        const y = yAt(tickVal);
                        return (
                          <g key={tickVal}>
                            <line
                              x1={pad.left}
                              y1={y}
                              x2={width - pad.right}
                              y2={y}
                              className="stroke-zinc-200 dark:stroke-zinc-800"
                              strokeDasharray="3 3"
                            />
                            <text
                              x={pad.left - 10}
                              y={y + 4}
                              textAnchor="end"
                              className="fill-zinc-500 dark:fill-zinc-400 text-[11px] font-mono tabular-nums"
                            >
                              ${tickVal}k
                            </text>
                          </g>
                        );
                      })}

                      <path d={areaPath} fill="url(#cohortGrad)" />
                      <path
                        d={baselinePath}
                        fill="none"
                        stroke="#94A3B8"
                        strokeWidth="2"
                        strokeDasharray="5 5"
                      />
                      <path
                        d={cohortPath}
                        fill="none"
                        stroke="#2563EB"
                        strokeWidth="2.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                      {hoveredIdx !== null && (
                        <line
                          x1={xAt(hoveredIdx)}
                          y1={pad.top}
                          x2={xAt(hoveredIdx)}
                          y2={pad.top + innerH}
                          className="stroke-blue-500/40"
                          strokeWidth="1.5"
                        />
                      )}

                      {retentionData.map((d, i) => {
                        const cx = xAt(i);
                        const cy = yAt(d.cohortRevenue);
                        const isHovered = hoveredIdx === i;
                        return (
                          <g key={d.month}>
                            <text
                              x={cx}
                              y={height - 10}
                              textAnchor="middle"
                              className="fill-zinc-500 dark:fill-zinc-400 text-[11px] font-mono"
                            >
                              {d.month}
                            </text>
                            <circle
                              cx={cx}
                              cy={cy}
                              r={isHovered ? 6 : 4}
                              className="fill-blue-600 dark:fill-blue-400 stroke-white dark:stroke-zinc-950"
                              strokeWidth="2"
                            />
                            <rect
                              x={cx - innerW / retentionData.length / 2}
                              y={pad.top}
                              width={innerW / retentionData.length}
                              height={innerH}
                              fill="transparent"
                              className="cursor-pointer"
                              onMouseEnter={() => setHoveredIdx(i)}
                              onMouseLeave={() => setHoveredIdx(null)}
                              onClick={() => setHoveredIdx(i)}
                            />
                          </g>
                        );
                      })}
                    </svg>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-xs text-zinc-600 dark:text-zinc-400">
                      <div className="flex items-center gap-6">
                        <span className="inline-flex items-center gap-2">
                          <span className="w-3 h-0.5 bg-blue-600 inline-block" />
                          <span>Attributed Cohort MRR</span>
                        </span>
                        <span className="inline-flex items-center gap-2">
                          <span className="w-3 h-0.5 border-t-2 border-dashed border-slate-400 inline-block" />
                          <span>Baseline Forecast</span>
                        </span>
                      </div>
                      <div className="font-mono tabular-nums text-zinc-900 dark:text-zinc-200">
                        {activePt
                          ? `${activePt.month}: $${activePt.cohortRevenue}K actual vs $${activePt.baselineRevenue}K baseline · ${activePt.retentionRate}% retention (${activePt.activeAccounts} accts)`
                          : 'Hover or tap any month to inspect cohort values'}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {activeChart === 'latency' && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-zinc-800">
              <div>
                <h3 className="font-display text-xl font-semibold text-zinc-900 dark:text-zinc-100">
                  24-Hour API Percentile Latency &amp; Z-Score Anomalies
                </h3>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  PulseFlow EWMA stream detector · Milliseconds (lower is faster)
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs">
                <label className="inline-flex items-center gap-1.5 cursor-pointer text-zinc-700 dark:text-zinc-300">
                  <input
                    type="checkbox"
                    checked={showP50}
                    onChange={(e) => setShowP50(e.target.checked)}
                    className="accent-emerald-600 rounded"
                  />
                  <span className="font-mono">P50</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer text-zinc-700 dark:text-zinc-300">
                  <input
                    type="checkbox"
                    checked={showP95}
                    onChange={(e) => setShowP95(e.target.checked)}
                    className="accent-blue-600 rounded"
                  />
                  <span className="font-mono">P95</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer text-zinc-700 dark:text-zinc-300">
                  <input
                    type="checkbox"
                    checked={showP99}
                    onChange={(e) => setShowP99(e.target.checked)}
                    className="accent-amber-500 rounded"
                  />
                  <span className="font-mono">P99</span>
                </label>
              </div>
            </div>

            <div className="mt-6">
              {(() => {
                const maxMs = 270;
                const xAt = (i: number) =>
                  pad.left + (i / (LATENCY_SERIES.length - 1)) * innerW;
                const yAt = (v: number) => pad.top + innerH - (v / maxMs) * innerH;

                const buildLine = (key: 'p50' | 'p95' | 'p99') =>
                  LATENCY_SERIES.map((d, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i)} ${yAt(d[key])}`).join(' ');

                const activePt = hoveredIdx !== null ? LATENCY_SERIES[hoveredIdx] : null;
                const ticks = [0, 60, 120, 180, 240];

                return (
                  <div>
                    <svg
                      viewBox={`0 0 ${width} ${height}`}
                      className="w-full h-auto overflow-visible select-none"
                      role="img"
                      aria-label="API percentile latency and anomaly detection chart"
                    >
                      {ticks.map((t) => (
                        <g key={t}>
                          <line
                            x1={pad.left}
                            y1={yAt(t)}
                            x2={width - pad.right}
                            y2={yAt(t)}
                            className="stroke-zinc-200 dark:stroke-zinc-800"
                            strokeDasharray="3 3"
                          />
                          <text
                            x={pad.left - 10}
                            y={yAt(t) + 4}
                            textAnchor="end"
                            className="fill-zinc-500 dark:fill-zinc-400 text-[11px] font-mono tabular-nums"
                          >
                            {t}ms
                          </text>
                        </g>
                      ))}

                      {/* SLA threshold line */}
                      <line
                        x1={pad.left}
                        y1={yAt(150)}
                        x2={width - pad.right}
                        y2={yAt(150)}
                        stroke="#EF4444"
                        strokeOpacity="0.45"
                        strokeDasharray="6 4"
                      />
                      <text
                        x={width - pad.right}
                        y={yAt(150) - 6}
                        textAnchor="end"
                        className="fill-red-600 dark:fill-red-400 text-[10px] font-mono"
                      >
                        150ms Alert Threshold
                      </text>

                      {showP99 && (
                        <path
                          d={buildLine('p99')}
                          fill="none"
                          stroke="#F59E0B"
                          strokeWidth="2.5"
                        />
                      )}
                      {showP95 && (
                        <path
                          d={buildLine('p95')}
                          fill="none"
                          stroke="#2563EB"
                          strokeWidth="2.5"
                        />
                      )}
                      {showP50 && (
                        <path
                          d={buildLine('p50')}
                          fill="none"
                          stroke="#10B981"
                          strokeWidth="2.2"
                        />
                      )}

                      {LATENCY_SERIES.map((d, i) => {
                        const cx = xAt(i);
                        return (
                          <g key={d.hour}>
                            <text
                              x={cx}
                              y={height - 10}
                              textAnchor="middle"
                              className="fill-zinc-500 dark:fill-zinc-400 text-[11px] font-mono"
                            >
                              {d.hour}
                            </text>
                            {d.isAnomaly && showP99 && (
                              <circle
                                cx={cx}
                                cy={yAt(d.p99)}
                                r={6.5}
                                className="fill-red-500 stroke-white dark:stroke-zinc-950"
                                strokeWidth="2"
                              />
                            )}
                            <rect
                              x={cx - innerW / LATENCY_SERIES.length / 2}
                              y={pad.top}
                              width={innerW / LATENCY_SERIES.length}
                              height={innerH}
                              fill="transparent"
                              className="cursor-pointer"
                              onMouseEnter={() => setHoveredIdx(i)}
                              onMouseLeave={() => setHoveredIdx(null)}
                              onClick={() => setHoveredIdx(i)}
                            />
                          </g>
                        );
                      })}
                    </svg>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-xs">
                      <div className="flex items-center gap-5 text-zinc-600 dark:text-zinc-400">
                        <span>P50 Median · P95 Tail · P99 Extreme</span>
                        <span className="text-red-600 dark:text-red-400 font-medium">
                          2 Detected Anomaly Spikes (12:00 &amp; 18:00)
                        </span>
                      </div>
                      <div className="font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
                        {activePt
                          ? `${activePt.hour} — P50: ${activePt.p50}ms · P95: ${activePt.p95}ms · P99: ${activePt.p99}ms · Z=${activePt.anomalyScore}${
                              activePt.note ? ` (${activePt.note})` : ''
                            }`
                          : 'Hover or tap any timestamp to inspect Z-score anomaly telemetry'}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {activeChart === 'pipeline' && (
          <div>
            <div className="pb-6 border-b border-zinc-200 dark:border-zinc-800">
              <h3 className="font-display text-xl font-semibold text-zinc-900 dark:text-zinc-100">
                Incremental ETL Stage Throughput &amp; Processing Latency
              </h3>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                Containerized Python + PostgreSQL pipeline · Throughput (k rows/min) &amp; Latency (ms/batch)
              </p>
            </div>

            <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7">
                <svg
                  viewBox="0 0 560 280"
                  className="w-full h-auto overflow-visible select-none"
                  role="img"
                  aria-label="ETL pipeline stage throughput bar chart"
                >
                  {[0, 150, 300, 450].map((tick) => {
                    const y = 230 - (tick / 520) * 190;
                    return (
                      <g key={tick}>
                        <line
                          x1={48}
                          y1={y}
                          x2={536}
                          y2={y}
                          className="stroke-zinc-200 dark:stroke-zinc-800"
                          strokeDasharray="3 3"
                        />
                        <text
                          x={40}
                          y={y + 4}
                          textAnchor="end"
                          className="fill-zinc-500 dark:fill-zinc-400 text-[11px] font-mono tabular-nums"
                        >
                          {tick}k
                        </text>
                      </g>
                    );
                  })}

                  {PIPELINE_STAGES.map((item, idx) => {
                    const barW = 54;
                    const gap = 36;
                    const x = 68 + idx * (barW + gap);
                    const barH = (item.throughputKRows / 520) * 190;
                    const y = 230 - barH;
                    const isSelected = hoveredIdx === idx;
                    return (
                      <g
                        key={item.stage}
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredIdx(idx)}
                        onMouseLeave={() => setHoveredIdx(null)}
                        onClick={() => setHoveredIdx(idx)}
                      >
                        <rect
                          x={x}
                          y={y}
                          width={barW}
                          height={barH}
                          rx={6}
                          className={
                            isSelected
                              ? 'fill-blue-500 transition-colors'
                              : 'fill-blue-600/85 dark:fill-blue-500/80 transition-colors'
                          }
                        />
                        <text
                          x={x + barW / 2}
                          y={y - 8}
                          textAnchor="middle"
                          className="fill-zinc-700 dark:fill-zinc-200 text-[11px] font-mono font-semibold tabular-nums"
                        >
                          {item.throughputKRows}k
                        </text>
                        <text
                          x={x + barW / 2}
                          y={254}
                          textAnchor="middle"
                          className="fill-zinc-600 dark:fill-zinc-400 text-xs font-medium"
                        >
                          {item.stage}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="lg:col-span-5">
                <div className="overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-zinc-50 dark:bg-zinc-900/70 text-zinc-500 dark:text-zinc-400 border-b border-zinc-200 dark:border-zinc-800">
                      <tr>
                        <th className="py-2.5 px-3 font-medium">Stage</th>
                        <th className="py-2.5 px-3 font-medium text-right">Rows/min</th>
                        <th className="py-2.5 px-3 font-medium text-right">Latency</th>
                        <th className="py-2.5 px-3 font-medium text-right">Drop/Err</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 font-mono tabular-nums">
                      {PIPELINE_STAGES.map((row, idx) => (
                        <tr
                          key={row.stage}
                          onMouseEnter={() => setHoveredIdx(idx)}
                          onMouseLeave={() => setHoveredIdx(null)}
                          className={
                            hoveredIdx === idx
                              ? 'bg-blue-50/70 dark:bg-blue-950/30'
                              : 'hover:bg-zinc-50 dark:hover:bg-zinc-900/40'
                          }
                        >
                          <td className="py-2.5 px-3 font-sans font-medium text-zinc-900 dark:text-zinc-100">
                            {row.stage}
                          </td>
                          <td className="py-2.5 px-3 text-right text-zinc-700 dark:text-zinc-300">
                            {row.throughputKRows}k
                          </td>
                          <td className="py-2.5 px-3 text-right text-zinc-700 dark:text-zinc-300">
                            {row.latencyMs}ms
                          </td>
                          <td className="py-2.5 px-3 text-right text-zinc-500 dark:text-zinc-400">
                            {row.errorRate}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
