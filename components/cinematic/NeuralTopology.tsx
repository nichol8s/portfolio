"use client";

import type { CSSProperties } from "react";
import { EXPERTISE } from "./projects";

type NeuralTopologyProps = {
  activeIndex: number;
};

const NODE_POSITIONS = [
  { x: 160, y: 68 },
  { x: 256, y: 120 },
  { x: 256, y: 222 },
  { x: 160, y: 274 },
  { x: 64, y: 222 },
  { x: 64, y: 120 },
];

const EDGES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0],
  [0, 2], [1, 3], [2, 4], [3, 5], [4, 0], [5, 1],
];

/**
 * Interactive SVG neural topology matrix that reconfigures its active cluster,
 * accent wavelength, and node labels as the visitor selects a discipline.
 */
export default function NeuralTopology({ activeIndex }: NeuralTopologyProps) {
  const item = EXPERTISE[activeIndex];
  const centerX = 160;
  const centerY = 171;

  return (
    <div
      className="neural-topology"
      style={{ "--cap-color": item.accent } as CSSProperties}
      aria-hidden="true"
    >
      <svg viewBox="0 0 320 342" className="topology-svg" role="presentation">
        <defs>
          <radialGradient id="topo-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={item.accent} stopOpacity="0.28" />
            <stop offset="70%" stopColor={item.accent} stopOpacity="0.04" />
            <stop offset="100%" stopColor={item.accent} stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx={centerX} cy={centerY} r="136" fill="url(#topo-glow)" className="topo-aura" />
        <circle cx={centerX} cy={centerY} r="108" className="topo-ring topo-ring-outer" />
        <circle cx={centerX} cy={centerY} r="66" className="topo-ring topo-ring-inner" />

        {/* Cross-synapse lattice */}
        {EDGES.map(([a, b], i) => {
          const isHot = i % 3 === activeIndex % 3;
          return (
            <line
              key={`edge-${a}-${b}`}
              x1={NODE_POSITIONS[a].x}
              y1={NODE_POSITIONS[a].y}
              x2={NODE_POSITIONS[b].x}
              y2={NODE_POSITIONS[b].y}
              className={`topo-edge${isHot ? " is-hot" : ""}`}
            />
          );
        })}

        {/* Core radial spokes with traveling energy pulses */}
        {NODE_POSITIONS.map((pt, i) => (
          <g key={`spoke-${i}`}>
            <line
              x1={centerX}
              y1={centerY}
              x2={pt.x}
              y2={pt.y}
              className="topo-spoke"
            />
            <line
              x1={centerX}
              y1={centerY}
              x2={pt.x}
              y2={pt.y}
              className="topo-pulse"
              style={{ animationDelay: `${i * -0.55 + activeIndex * -0.2}s` }}
            />
          </g>
        ))}

        {/* Outer nodes with verified discipline labels */}
        {NODE_POSITIONS.map((pt, i) => {
          const label = item.nodes[i] || "";
          const dy = i === 0 ? -16 : i === 3 ? 22 : pt.y < centerY ? -14 : 20;
          return (
            <g key={`node-${i}`} className="topo-node-group" style={{ transformOrigin: `${pt.x}px ${pt.y}px` }}>
              <circle cx={pt.x} cy={pt.y} r="9" className="topo-node-halo" />
              <circle cx={pt.x} cy={pt.y} r="3.5" className="topo-node-dot" />
              <text
                x={pt.x}
                y={pt.y + dy}
                textAnchor="middle"
                className="topo-node-label"
              >
                {label}
              </text>
            </g>
          );
        })}

        {/* Central active index node */}
        <circle cx={centerX} cy={centerY} r="34" className="topo-core-shell" />
        <circle cx={centerX} cy={centerY} r="28" className="topo-core" />
        <text x={centerX} y={centerY + 7} textAnchor="middle" className="topo-core-index">
          0{activeIndex + 1}
        </text>
      </svg>
      <p className="topology-caption">{item.code}</p>
    </div>
  );
}
