import { useMemo, useState } from 'react';
import { ArchitectureDiagram, ArchitectureNode } from '../data/portfolioData';
import { GitBranch, Layers, RotateCcw } from 'lucide-react';

interface ArchitectureDiagramViewerProps {
  diagram: ArchitectureDiagram;
  projectTitle: string;
}

const NODE_W = 156;
const NODE_H = 58;

export function ArchitectureDiagramViewer({
  diagram,
  projectTitle,
}: ArchitectureDiagramViewerProps) {
  const [selectedNodeId, setSelectedNodeId] = useState<string>(
    diagram.nodes[0]?.id ?? ''
  );
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [highlightCritical, setHighlightCritical] = useState<boolean>(true);
  const [layerFilter, setLayerFilter] = useState<'all' | 'edge' | 'compute' | 'storage'>('all');

  const nodeMap = useMemo(() => {
    const map = new Map<string, ArchitectureNode>();
    diagram.nodes.forEach((n) => map.set(n.id, n));
    return map;
  }, [diagram.nodes]);

  const activeFocusId = hoveredNodeId ?? selectedNodeId;

  const connectedEdgeIds = useMemo(() => {
    const ids = new Set<string>();
    if (!activeFocusId) return ids;
    diagram.edges.forEach((e) => {
      if (e.from === activeFocusId || e.to === activeFocusId) {
        ids.add(e.id);
      }
    });
    return ids;
  }, [diagram.edges, activeFocusId]);

  const selectedNode = nodeMap.get(selectedNodeId) ?? diagram.nodes[0];

  const layerLabels: { id: 'all' | 'edge' | 'compute' | 'storage'; label: string }[] = [
    { id: 'all', label: 'All Layers' },
    { id: 'edge', label: 'Edge' },
    { id: 'compute', label: 'Compute' },
    { id: 'storage', label: 'Storage' },
  ];

  return (
    <div className="space-y-4">
      {/* Diagram Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
          {layerLabels.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => setLayerFilter(l.id)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                layerFilter === l.id
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setHighlightCritical((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              highlightCritical
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800'
            }`}
          >
            <GitBranch className="w-3.5 h-3.5" />
            <span>Critical Path</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedNodeId(diagram.nodes[0]?.id ?? '');
              setLayerFilter('all');
              setHighlightCritical(true);
            }}
            aria-label="Reset diagram view"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Interactive SVG Topology Canvas */}
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#090D14] p-3 overflow-x-auto">
        <svg
          viewBox="0 0 640 300"
          className="w-full min-w-[540px] h-auto select-none"
          role="img"
          aria-label={`Interactive system architecture diagram for ${projectTitle}`}
        >
          <defs>
            <marker
              id="arch-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-zinc-400 dark:fill-zinc-600" />
            </marker>
            <marker
              id="arch-arrow-active"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-blue-600 dark:fill-blue-400" />
            </marker>
          </defs>

          {/* Subtle Architectural Tier Columns */}
          {[
            { x: 12, w: 156, title: 'EDGE / INGRESS' },
            { x: 184, w: 192, title: 'DISTRIBUTED COMPUTE' },
            { x: 392, w: 236, title: 'STORAGE & SINKS' },
          ].map((col) => (
            <g key={col.title}>
              <rect
                x={col.x}
                y={12}
                width={col.w}
                height={276}
                rx={10}
                className="fill-white/70 dark:fill-zinc-900/50 stroke-zinc-200 dark:stroke-zinc-800/90"
                strokeWidth="1"
              />
              <text
                x={col.x + 12}
                y={30}
                className="fill-zinc-400 dark:fill-zinc-500 text-[9px] font-mono font-semibold tracking-wider"
              >
                {col.title}
              </text>
            </g>
          ))}

          {/* Directed Edges */}
          {diagram.edges.map((edge) => {
            const fromNode = nodeMap.get(edge.from);
            const toNode = nodeMap.get(edge.to);
            if (!fromNode || !toNode) return null;

            const startX = fromNode.x + NODE_W / 2;
            const startY = fromNode.y;
            const endX = toNode.x - NODE_W / 2 - 4;
            const endY = toNode.y;
            const midX = (startX + endX) / 2;
            const pathD = `M ${startX} ${startY} C ${midX} ${startY}, ${midX} ${endY}, ${endX} ${endY}`;

            const isConnected = connectedEdgeIds.has(edge.id);
            const isHighlighted = isConnected || (highlightCritical && edge.critical);
            const dimmed =
              layerFilter !== 'all' &&
              fromNode.layer !== layerFilter &&
              toNode.layer !== layerFilter;

            return (
              <g key={edge.id} style={{ opacity: dimmed ? 0.25 : 1 }}>
                <path
                  d={pathD}
                  fill="none"
                  className={
                    isHighlighted
                      ? 'stroke-blue-600 dark:stroke-blue-400 transition-all'
                      : 'stroke-zinc-300 dark:stroke-zinc-700 transition-all'
                  }
                  strokeWidth={isConnected ? 2.4 : isHighlighted ? 2 : 1.4}
                  strokeDasharray={edge.critical ? undefined : '4 3'}
                  markerEnd={
                    isHighlighted ? 'url(#arch-arrow-active)' : 'url(#arch-arrow)'
                  }
                />
                <g transform={`translate(${midX}, ${(startY + endY) / 2 - 8})`}>
                  <rect
                    x={-44}
                    y={-9}
                    width={88}
                    height={16}
                    rx={4}
                    className="fill-zinc-50 dark:fill-[#090D14] stroke-zinc-200 dark:stroke-zinc-800"
                    strokeWidth="0.8"
                  />
                  <text
                    x={0}
                    y={2}
                    textAnchor="middle"
                    className={`text-[9px] font-mono ${
                      isHighlighted
                        ? 'fill-blue-700 dark:fill-blue-300 font-semibold'
                        : 'fill-zinc-500 dark:fill-zinc-400'
                    }`}
                  >
                    {edge.label}
                  </text>
                </g>
              </g>
            );
          })}

          {/* Interactive Nodes */}
          {diagram.nodes.map((node) => {
            const isSelected = selectedNodeId === node.id;
            const isHovered = hoveredNodeId === node.id;
            const dimmed = layerFilter !== 'all' && node.layer !== layerFilter;

            return (
              <g
                key={node.id}
                transform={`translate(${node.x - NODE_W / 2}, ${node.y - NODE_H / 2})`}
                className="cursor-pointer"
                style={{ opacity: dimmed ? 0.3 : 1 }}
                onClick={() => setSelectedNodeId(node.id)}
                onMouseEnter={() => setHoveredNodeId(node.id)}
                onMouseLeave={() => setHoveredNodeId(null)}
              >
                <rect
                  width={NODE_W}
                  height={NODE_H}
                  rx={10}
                  className={
                    isSelected
                      ? 'fill-white dark:fill-zinc-900 stroke-blue-600 dark:stroke-blue-400'
                      : isHovered
                      ? 'fill-white dark:fill-zinc-900 stroke-zinc-400 dark:stroke-zinc-600'
                      : 'fill-white dark:fill-[#0D1118] stroke-zinc-200 dark:stroke-zinc-800'
                  }
                  strokeWidth={isSelected ? 2 : 1.2}
                />
                <text
                  x={12}
                  y={24}
                  className="fill-zinc-900 dark:fill-zinc-50 text-[11.5px] font-semibold"
                >
                  {node.label}
                </text>
                <text
                  x={12}
                  y={42}
                  className="fill-zinc-500 dark:fill-zinc-400 text-[10px] font-mono"
                >
                  {node.sublabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected Node Inspector Panel */}
      {selectedNode && (
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 p-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
              <span className="font-display text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                {selectedNode.label}
              </span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                · {selectedNode.sublabel}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs font-mono tabular-nums text-zinc-600 dark:text-zinc-300">
              <span>Protocol: {selectedNode.protocol}</span>
              <span>Rate: {selectedNode.throughput}</span>
              <span>Latency: {selectedNode.latency}</span>
            </div>
          </div>

          <p className="mt-3 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
            {selectedNode.details}
          </p>
        </div>
      )}
    </div>
  );
}
