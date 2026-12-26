"use client";

import type { CSSProperties } from "react";
import type { ProjectData } from "./projects";
import JarvisVisual from "./JarvisVisual";

function ModelFlowDiagram() {
  return (
    <svg viewBox="0 0 560 280" className="arch-svg" aria-hidden="true">
      <defs>
        <linearGradient id="mf-flow" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#B88A24" stopOpacity="0.45" />
          <stop offset="50%" stopColor="#F5E642" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#FFF45C" stopOpacity="0.65" />
        </linearGradient>
      </defs>
      {/* Pipeline connectors */}
      <path d="M 114 140 L 176 140" className="arch-edge" stroke="url(#mf-flow)" />
      <path d="M 284 140 C 310 140, 310 66, 336 66" className="arch-edge" stroke="url(#mf-flow)" />
      <path d="M 284 140 L 336 140" className="arch-edge" stroke="url(#mf-flow)" />
      <path d="M 284 140 C 310 140, 310 214, 336 214" className="arch-edge" stroke="url(#mf-flow)" />
      <path d="M 436 66 C 460 66, 460 140, 476 140" className="arch-edge" stroke="url(#mf-flow)" />
      <path d="M 436 140 L 476 140" className="arch-edge" stroke="url(#mf-flow)" />
      <path d="M 436 214 C 460 214, 460 140, 476 140" className="arch-edge" stroke="url(#mf-flow)" />

      {/* Traveling data pulses */}
      <path d="M 114 140 L 176 140" className="arch-pulse" />
      <path d="M 284 140 C 310 140, 310 66, 336 66" className="arch-pulse delay-1" />
      <path d="M 284 140 L 336 140" className="arch-pulse delay-2" />
      <path d="M 284 140 C 310 140, 310 214, 336 214" className="arch-pulse delay-3" />
      <path d="M 436 140 L 476 140" className="arch-pulse delay-4" />

      {/* Stage 1: Prompt */}
      <rect x="14" y="106" width="100" height="68" rx="14" className="arch-box" />
      <text x="64" y="135" className="arch-label-sm">PROMPT</text>
      <text x="64" y="154" className="arch-label-xs">Natural Lang.</text>

      {/* Stage 2: Flask Router */}
      <rect x="176" y="96" width="108" height="88" rx="16" className="arch-box is-accent" />
      <text x="230" y="134" className="arch-label-sm">ENGINE</text>
      <text x="230" y="152" className="arch-label-xs">Python / Flask</text>
      <circle cx="230" cy="112" r="3" className="arch-dot-live" />

      {/* Stage 3: Multi-modality stacks */}
      <rect x="336" y="42" width="100" height="48" rx="12" className="arch-box" />
      <text x="386" y="63" className="arch-label-sm">VISION</text>
      <text x="386" y="79" className="arch-label-xs">OpenCV · TF</text>

      <rect x="336" y="116" width="100" height="48" rx="12" className="arch-box" />
      <text x="386" y="137" className="arch-label-sm">NLP</text>
      <text x="386" y="153" className="arch-label-xs">Hugging Face</text>

      <rect x="336" y="190" width="100" height="48" rx="12" className="arch-box" />
      <text x="386" y="211" className="arch-label-sm">TABULAR</text>
      <text x="386" y="227" className="arch-label-xs">PyTorch · ML</text>

      {/* Stage 4: Export */}
      <rect x="476" y="106" width="66" height="68" rx="14" className="arch-box is-output" />
      <text x="509" y="135" className="arch-label-sm">TRACK</text>
      <text x="509" y="154" className="arch-label-xs">Export</text>
    </svg>
  );
}

function EngagementDiagram() {
  const inputs = [
    { label: "FACIAL", y: 54 },
    { label: "EYE TRACK", y: 112 },
    { label: "MOUSE", y: 170 },
    { label: "AUDIO", y: 228 },
  ];
  return (
    <svg viewBox="0 0 560 280" className="arch-svg" aria-hidden="true">
      {inputs.map((inp, idx) => (
        <g key={inp.label}>
          <path d={`M 140 ${inp.y} C 205 ${inp.y}, 210 140, 260 140`} className="arch-edge" stroke="#FFF45C" />
          <path
            d={`M 140 ${inp.y} C 205 ${inp.y}, 210 140, 260 140`}
            className="arch-pulse"
            style={{ animationDelay: `${idx * -0.55}s` }}
          />
          <rect x="30" y={inp.y - 20} width="110" height="40" rx="12" className="arch-box" />
          <circle cx="48" cy={inp.y} r="3" className="arch-dot-live" />
          <text x="92" y={inp.y + 4} className="arch-label-xs is-bright">{inp.label}</text>
        </g>
      ))}

      {/* Fusion core */}
      <circle cx="298" cy="140" r="42" className="arch-ring-spin" />
      <circle cx="298" cy="140" r="34" className="arch-box-circle is-accent" />
      <text x="298" y="137" className="arch-label-sm">FUSION</text>
      <text x="298" y="152" className="arch-label-xs">TF / ML</text>

      {/* Output arrow */}
      <path d="M 338 140 L 402 140" className="arch-edge" stroke="#FFF45C" />
      <path d="M 338 140 L 402 140" className="arch-pulse delay-2" />

      {/* Live engagement wave readout */}
      <rect x="402" y="90" width="128" height="100" rx="16" className="arch-box is-output" />
      <text x="466" y="114" className="arch-label-xs">SIGNAL STATE</text>
      <g className="arch-bars">
        {[24, 38, 30, 44, 26, 36, 40].map((h, i) => (
          <rect
            key={i}
            x={420 + i * 14}
            y={170 - h}
            width="8"
            height={h}
            rx="2"
            className="arch-bar"
            style={{ animationDelay: `${i * -0.18}s` }}
          />
        ))}
      </g>
    </svg>
  );
}

function EcoDriveDiagram() {
  return (
    <svg viewBox="0 0 560 280" className="arch-svg" aria-hidden="true">
      {/* Subtle topographic rings */}
      <ellipse cx="280" cy="140" rx="220" ry="96" className="topo-contour" />
      <ellipse cx="280" cy="140" rx="160" ry="68" className="topo-contour" />

      {/* Curved GPS Route */}
      <path
        id="eco-route"
        d="M 65 205 C 145 190, 155 76, 265 92 C 365 106, 380 198, 495 96"
        className="arch-route-bg"
      />
      <path
        d="M 65 205 C 145 190, 155 76, 265 92 C 365 106, 380 198, 495 96"
        className="arch-route-pulse"
      />

      {/* Waypoint nodes */}
      {[
        { x: 65, y: 205, label: "START / GPS" },
        { x: 265, y: 92, label: "HEURISTICS" },
        { x: 495, y: 96, label: "CO₂ ESTIMATE" },
      ].map((pt) => (
        <g key={pt.label}>
          <circle cx={pt.x} cy={pt.y} r="10" className="arch-beacon-halo" />
          <circle cx={pt.x} cy={pt.y} r="4.5" className="arch-beacon-dot" />
          <text x={pt.x} y={pt.y + 28} className="arch-label-xs is-bright">{pt.label}</text>
        </g>
      ))}

      {/* Floating telemetry cards */}
      <rect x="132" y="210" width="128" height="44" rx="12" className="arch-box" />
      <text x="196" y="229" className="arch-label-xs">MATLAB ENGINE</text>
      <text x="196" y="244" className="arch-label-sm">Trip Distance</text>

      <rect x="308" y="210" width="134" height="44" rx="12" className="arch-box is-output" />
      <text x="375" y="229" className="arch-label-xs">OUTPUT</text>
      <text x="375" y="244" className="arch-label-sm">Fuel &amp; Emissions</text>
    </svg>
  );
}

function MachiningDiagram() {
  return (
    <svg viewBox="0 0 560 280" className="arch-svg" aria-hidden="true">
      {["VIBRATION", "TEMPERATURE", "CAMERA"].map((lbl, i) => {
        const y = 70 + i * 70;
        return (
          <g key={lbl}>
            <path d={`M 162 ${y} L 245 140`} className="arch-edge" stroke="#B88A24" />
            <path d={`M 162 ${y} L 245 140`} className="arch-pulse" style={{ animationDelay: `${i * -0.6}s` }} />
            <rect x="38" y={y - 20} width="124" height="40" rx="12" className="arch-box" />
            <text x="100" y={y + 4} className="arch-label-xs is-bright">{lbl}</text>
          </g>
        );
      })}
      <rect x="245" y="96" width="118" height="88" rx="16" className="arch-box is-accent" />
      <text x="304" y="134" className="arch-label-sm">ANOMALY</text>
      <text x="304" y="152" className="arch-label-xs">ML / CV Model</text>

      <path d="M 363 140 L 418 140" className="arch-edge" stroke="#B88A24" />
      <path d="M 363 140 L 418 140" className="arch-pulse delay-2" />

      <rect x="418" y="96" width="110" height="88" rx="16" className="arch-box is-output" />
      <text x="473" y="134" className="arch-label-sm">EARLY</text>
      <text x="473" y="152" className="arch-label-xs">Fault Alert</text>
    </svg>
  );
}

function GenericArchDiagram({ project }: { project: ProjectData }) {
  const nodes = project.tech.length > 0 ? project.tech.slice(0, 4) : ["Input", "Pipeline", "Model", "Report"];
  return (
    <svg viewBox="0 0 560 240" className="arch-svg" aria-hidden="true">
      {nodes.map((node, i) => {
        const x = 68 + i * (424 / Math.max(1, nodes.length - 1));
        return (
          <g key={`${node}-${i}`}>
            {i < nodes.length - 1 && (
              <>
                <line x1={x} y1="120" x2={68 + (i + 1) * (424 / Math.max(1, nodes.length - 1))} y2="120" className="arch-edge" stroke={project.accent} />
                <line x1={x} y1="120" x2={68 + (i + 1) * (424 / Math.max(1, nodes.length - 1))} y2="120" className="arch-pulse" style={{ animationDelay: `${i * -0.45}s` }} />
              </>
            )}
            <rect x={x - 52} y="92" width="104" height="56" rx="14" className={`arch-box${i === 1 ? " is-accent" : i === nodes.length - 1 ? " is-output" : ""}`} />
            <text x={x} y="124" className="arch-label-xs is-bright">{node.toUpperCase()}</text>
          </g>
        );
      })}
    </svg>
  );
}

export default function ProjectVisual({ project, compact = false }: { project: ProjectData; compact?: boolean }) {
  return (
    <div
      className={`project-art kind-${project.visualKind}${compact ? " is-compact" : ""}`}
      style={{ "--proj-accent": project.accent } as CSSProperties}
      aria-hidden="true"
    >
      <div className="art-grid" />
      <div className="art-aura" />
      <span className="art-coordinate">{project.coordinate}</span>
      <span className="art-cross">+</span>

      <div className="art-form">
        {project.visualKind === "modelflow" && <ModelFlowDiagram />}
        {project.visualKind === "jarvis" && <JarvisVisual compact={compact} />}
        {project.visualKind === "engagement" && <EngagementDiagram />}
        {project.visualKind === "ecodrive" && <EcoDriveDiagram />}
        {project.visualKind === "machining" && <MachiningDiagram />}
        {!["modelflow", "jarvis", "engagement", "ecodrive", "machining"].includes(project.visualKind) && (
          <GenericArchDiagram project={project} />
        )}
      </div>

      <span className="art-caption">{project.tagline}</span>
    </div>
  );
}
