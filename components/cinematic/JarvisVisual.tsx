"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";

const ORBIT_NODES = [
  { id: "llm", label: "LLM", angle: -90 },
  { id: "stt", label: "STT", angle: -30 },
  { id: "uia", label: "UIA", angle: 30 },
  { id: "mem", label: "MEM", angle: 90 },
  { id: "web", label: "WEB", angle: 150 },
  { id: "doc", label: "DOC", angle: 210 },
];

const WAVE_LEFT = [10, 18, 28, 16, 32, 22, 12];
const WAVE_RIGHT = [12, 22, 32, 16, 28, 18, 10];

export default function JarvisVisual({ compact = false }: { compact?: boolean }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [activated, setActivated] = useState(compact);
  const [surging, setSurging] = useState(false);
  const surgeTimer = useRef<number | null>(null);

  useEffect(() => {
    const el = hostRef.current;
    if (!el || compact) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setActivated(true);
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (surgeTimer.current) window.clearTimeout(surgeTimer.current);
    };
  }, [compact]);

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = hostRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
    el.style.setProperty("--jx", `${(nx * 10).toFixed(2)}px`);
    el.style.setProperty("--jy", `${(ny * 8).toFixed(2)}px`);
    el.style.setProperty("--jrx", `${(-ny * 6).toFixed(2)}deg`);
    el.style.setProperty("--jry", `${(nx * 7).toFixed(2)}deg`);
  };

  const handlePointerLeave = () => {
    const el = hostRef.current;
    if (!el) return;
    el.style.setProperty("--jx", "0px");
    el.style.setProperty("--jy", "0px");
    el.style.setProperty("--jrx", "0deg");
    el.style.setProperty("--jry", "0deg");
  };

  const handlePulse = () => {
    setSurging(true);
    if (surgeTimer.current) window.clearTimeout(surgeTimer.current);
    surgeTimer.current = window.setTimeout(() => setSurging(false), 700);
  };

  const cx = 280;
  const cy = 148;
  const orbitR = 96;

  return (
    <div
      ref={hostRef}
      className={`jarvis-reactor${activated ? " is-active" : ""}${surging ? " is-surging" : ""}${compact ? " is-compact" : ""}`}
      style={{ "--jx": "0px", "--jy": "0px", "--jrx": "0deg", "--jry": "0deg" } as CSSProperties}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerDown={handlePulse}
      aria-hidden="true"
    >
      <svg viewBox="0 0 560 296" className="jarvis-svg" role="presentation">
        <defs>
          <radialGradient id="jv-core-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFBE0" stopOpacity="0.98" />
            <stop offset="28%" stopColor="#FFF45C" stopOpacity="0.72" />
            <stop offset="62%" stopColor="#F5E642" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#B88A24" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="jv-ambient" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F5E642" stopOpacity="0.22" />
            <stop offset="55%" stopColor="#B88A24" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#050505" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ambient plasma halo */}
        <circle cx={cx} cy={cy} r="138" fill="url(#jv-ambient)" className="jv-ambient" />

        {/* Subtle holographic crosshair & degree ticks */}
        <g className="jv-hud-frame" stroke="#29291F" strokeWidth="1" fill="none">
          <line x1="68" y1={cy} x2="146" y2={cy} strokeDasharray="3 4" />
          <line x1="414" y1={cy} x2="492" y2={cy} strokeDasharray="3 4" />
          <path d="M 150 56 L 136 56 L 136 70" stroke="#B88A24" strokeOpacity="0.55" />
          <path d="M 410 56 L 424 56 L 424 70" stroke="#B88A24" strokeOpacity="0.55" />
          <path d="M 150 240 L 136 240 L 136 226" stroke="#B88A24" strokeOpacity="0.55" />
          <path d="M 410 240 L 424 240 L 424 226" stroke="#B88A24" strokeOpacity="0.55" />
        </g>

        {/* Side audio waveforms (voice recognition & TTS activity) */}
        <g className="jv-waveform jv-wave-left">
          {WAVE_LEFT.map((h, i) => (
            <rect
              key={`wl-${i}`}
              x={64 + i * 9}
              y={cy - h / 2}
              width="3.5"
              height={h}
              rx="2"
              className="jv-wave-bar"
              style={{ animationDelay: `${i * -0.14}s` }}
            />
          ))}
        </g>
        <g className="jv-waveform jv-wave-right">
          {WAVE_RIGHT.map((h, i) => (
            <rect
              key={`wr-${i}`}
              x={436 + i * 9}
              y={cy - h / 2}
              width="3.5"
              height={h}
              rx="2"
              className="jv-wave-bar"
              style={{ animationDelay: `${(i + 2) * -0.16}s` }}
            />
          ))}
        </g>

        {/* Outer rotating segmented ring */}
        <g className="jv-ring jv-ring-outer" style={{ transformOrigin: `${cx}px ${cy}px` }}>
          <circle cx={cx} cy={cy} r="118" fill="none" stroke="#B88A24" strokeWidth="1" strokeOpacity="0.38" strokeDasharray="10 8 2 8" />
          <circle cx={cx} cy={cy} r="112" fill="none" stroke="#F5E642" strokeWidth="1.4" strokeOpacity="0.28" strokeDasharray="48 92 26 60" />
        </g>

        {/* Mid counter-rotating precision ring */}
        <g className="jv-ring jv-ring-mid" style={{ transformOrigin: `${cx}px ${cy}px` }}>
          <circle cx={cx} cy={cy} r={orbitR} fill="none" stroke="#F5E642" strokeWidth="1" strokeOpacity="0.3" strokeDasharray="4 6" />
          <path d={`M ${cx - 84} ${cy} A 84 84 0 0 1 ${cx} ${cy - 84}`} fill="none" stroke="#FFF45C" strokeWidth="2" strokeOpacity="0.6" strokeLinecap="round" />
          <path d={`M ${cx + 84} ${cy} A 84 84 0 0 1 ${cx} ${cy + 84}`} fill="none" stroke="#FFB52E" strokeWidth="1.6" strokeOpacity="0.5" strokeLinecap="round" />
        </g>

        {/* Radial spokes & traveling data pulses to processing nodes */}
        <g className="jv-spokes">
          {ORBIT_NODES.map((n, idx) => {
            const rad = (n.angle * Math.PI) / 180;
            const nx = cx + Math.cos(rad) * orbitR;
            const ny = cy + Math.sin(rad) * orbitR;
            return (
              <g key={`sp-${n.id}`}>
                <line
                  x1={cx}
                  y1={cy}
                  x2={nx}
                  y2={ny}
                  stroke="#B88A24"
                  strokeOpacity="0.24"
                  strokeWidth="1"
                />
                <line
                  x1={cx}
                  y1={cy}
                  x2={nx}
                  y2={ny}
                  stroke="#FFF45C"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeDasharray="10 92"
                  className="jv-pulse-line"
                  style={{ animationDelay: `${idx * -0.45}s` }}
                />
              </g>
            );
          })}
        </g>

        {/* Inner counter-rotating reactor containment ring */}
        <g className="jv-ring jv-ring-inner" style={{ transformOrigin: `${cx}px ${cy}px` }}>
          <circle cx={cx} cy={cy} r="58" fill="none" stroke="#F5E642" strokeWidth="1.2" strokeOpacity="0.5" strokeDasharray="14 6 4 6" />
          <circle cx={cx} cy={cy} r="48" fill="none" stroke="#FFF45C" strokeWidth="0.9" strokeOpacity="0.4" strokeDasharray="3 5" />
        </g>

        {/* Expanding interaction surge ring */}
        <circle cx={cx} cy={cy} r="42" fill="none" stroke="#FFF45C" strokeWidth="2" className="jv-surge-ring" style={{ transformOrigin: `${cx}px ${cy}px` }} />

        {/* Central glowing plasma energy core */}
        <circle cx={cx} cy={cy} r="48" fill="url(#jv-core-glow)" className="jv-core-halo" />
        <circle cx={cx} cy={cy} r="30" fill="#090906" fillOpacity="0.92" stroke="#FFF45C" strokeWidth="1.6" />
        <circle cx={cx} cy={cy} r="25" fill="none" stroke="#F5E642" strokeOpacity="0.4" strokeWidth="1" />
        <circle cx={cx} cy={cy} r="30" fill="url(#jv-core-glow)" fillOpacity="0.18" className="jv-core-heart" />
        <text x={cx} y={cy - 1} textAnchor="middle" className="jv-core-title">JARVIS</text>
        <text x={cx} y={cy + 9} textAnchor="middle" className="jv-core-sub">LOCAL AI</text>

        {/* Orbiting intelligent processing nodes */}
        <g className="jv-orbit-nodes">
          {ORBIT_NODES.map((n, idx) => {
            const rad = (n.angle * Math.PI) / 180;
            const nx = cx + Math.cos(rad) * orbitR;
            const ny = cy + Math.sin(rad) * orbitR;
            const lx = cx + Math.cos(rad) * (orbitR + 18);
            const ly = cy + Math.sin(rad) * (orbitR + 15);
            return (
              <g key={n.id} className="jv-node" style={{ animationDelay: `${idx * -0.35}s` }}>
                <circle cx={nx} cy={ny} r="9" fill="#0C0C0B" stroke="#F5E642" strokeWidth="1.2" strokeOpacity="0.72" />
                <circle cx={nx} cy={ny} r="3" fill="#FFFBE0" className="jv-node-dot" />
                <text
                  x={lx}
                  y={ly + 3}
                  textAnchor={Math.cos(rad) > 0.2 ? "start" : Math.cos(rad) < -0.2 ? "end" : "middle"}
                  className="jv-node-label"
                >
                  {n.label}
                </text>
              </g>
            );
          })}
        </g>

        {/* Holographic local-inference telemetry labels (no fake benchmarks) */}
        <text x="64" y="96" className="jv-meta-text">VOICE · STT / TTS</text>
        <text x="496" y="96" textAnchor="end" className="jv-meta-text">OLLAMA · LOCAL</text>
        <text x="64" y="210" className="jv-meta-text">127.0.0.1 BRIDGE</text>
        <text x="496" y="210" textAnchor="end" className="jv-meta-text">NO CLOUD DEFAULT</text>
      </svg>
    </div>
  );
}
