"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import type { SceneState } from "./useChoreography";

export type RailSection = { id: string; label: string };

type SectionRailProps = {
  sections: RailSection[];
  active: string;
  scene: RefObject<SceneState>;
};

// Gentle quadratic bezier curve coordinates (viewBox 0 0 64 340)
const TRACK_D = "M 42 20 Q 14 170 42 320";

function curvePoint(t: number) {
  // Quadratic bezier interpolation matching TRACK_D
  const p0 = { x: 42, y: 20 };
  const p1 = { x: 14, y: 170 };
  const p2 = { x: 42, y: 320 };
  const u = 1 - t;
  return {
    x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
    y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
  };
}

/**
 * Interactive curved plasma-yellow navigation rail synchronized with scroll progress,
 * scroll velocity glow, pinned/horizontal sequences, and section arrival pulses.
 */
export default function SectionRail({ sections, active, scene }: SectionRailProps) {
  const pathRef = useRef<SVGPathElement>(null);
  const glowPathRef = useRef<SVGPathElement>(null);
  const beaconRef = useRef<HTMLDivElement>(null);
  const mobileBarRef = useRef<HTMLDivElement>(null);
  const mobilePillRef = useRef<HTMLDivElement>(null);
  const [pulseId, setPulseId] = useState<string | null>(null);
  const [resolvedActive, setResolvedActive] = useState(active);
  const prevActiveRef = useRef(active);
  const totalLenRef = useRef(310);

  // Trigger a short arrival energy pulse when transitioning to a new section
  useEffect(() => {
    if (prevActiveRef.current === resolvedActive) return;
    prevActiveRef.current = resolvedActive;
    const startTimer = window.setTimeout(() => setPulseId(resolvedActive), 0);
    const clearTimer = window.setTimeout(() => setPulseId(null), 650);
    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(clearTimer);
    };
  }, [resolvedActive]);

  // Smooth RAF loop for curved progress fill, scroll-speed glow, and pinned section tracking
  useEffect(() => {
    const path = pathRef.current;
    const glowPath = glowPathRef.current;
    if (path) {
      const len = path.getTotalLength();
      totalLenRef.current = len;
      path.style.strokeDasharray = `${len}`;
      path.style.strokeDashoffset = `${len}`;
      if (glowPath) {
        glowPath.style.strokeDasharray = `${len}`;
        glowPath.style.strokeDashoffset = `${len}`;
      }
    }

    let raf = 0;
    let smoothedProgress = 0;
    let lastCheckedActive = prevActiveRef.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const tick = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const rawProgress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      smoothedProgress += (rawProgress - smoothedProgress) * (reduced ? 1 : 0.16);

      const len = totalLenRef.current;
      const offset = len * (1 - smoothedProgress);
      const vel = Math.abs(scene.current.velocity || 0);
      const velGlow = Math.min(1, vel * 0.045);

      if (pathRef.current) {
        pathRef.current.style.strokeDashoffset = `${offset}`;
      }
      if (glowPathRef.current) {
        glowPathRef.current.style.strokeDashoffset = `${offset}`;
        glowPathRef.current.style.opacity = `${(0.28 + velGlow * 0.58).toFixed(3)}`;
      }
      if (mobileBarRef.current) {
        mobileBarRef.current.style.transform = `scaleX(${smoothedProgress})`;
      }
      if (mobilePillRef.current) {
        mobilePillRef.current.classList.toggle("is-visible", window.scrollY > 140);
      }

      // Accurate active section tracking including pinned Hero, horizontal Projects stage, & bottom edge
      const probeY = window.innerHeight * 0.36;
      let currentId = lastCheckedActive;
      if (maxScroll > 1 && window.scrollY >= maxScroll - 24) {
        currentId = sections[sections.length - 1].id;
      } else {
        for (let i = sections.length - 1; i >= 0; i--) {
          const el = document.getElementById(sections[i].id);
          if (!el) continue;
          const rect = el.getBoundingClientRect();
          // Check ancestor pin spacer if element is pinned inside GSAP wrapper
          const parent = el.parentElement;
          const effectiveTop = parent?.classList.contains("pin-spacer")
            ? parent.getBoundingClientRect().top
            : rect.top;
          if (effectiveTop <= probeY) {
            currentId = sections[i].id;
            break;
          }
        }
      }
      if (currentId !== lastCheckedActive) {
        lastCheckedActive = currentId;
        setResolvedActive(currentId);
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [sections, scene]);

  const activeIndex = Math.max(
    0,
    sections.findIndex((s) => s.id === resolvedActive)
  );
  const activePoint = curvePoint(activeIndex / Math.max(1, sections.length - 1));
  const activeItem = sections[activeIndex] || sections[0];

  return (
    <>
      {/* Desktop Curved Interactive Neon-Green Rail */}
      <nav className="srail" aria-label="Section navigation">
        <div className="srail-frame">
          <svg
            viewBox="0 0 64 340"
            className="srail-svg"
            aria-hidden="true"
            preserveAspectRatio="none"
          >
            <path d={TRACK_D} className="srail-track-base" />
            <path ref={glowPathRef} d={TRACK_D} className="srail-track-glow" />
            <path ref={pathRef} d={TRACK_D} className="srail-track-fill" />
          </svg>

          {/* Spring-gliding luminous active indicator */}
          <div
            ref={beaconRef}
            className="srail-beacon"
            style={{
              transform: `translate3d(${activePoint.x}px, ${activePoint.y}px, 0) translate(-50%, -50%)`,
            }}
            aria-hidden="true"
          />

          {/* Interactive rounded nodes */}
          {sections.map((section, idx) => {
            const t = idx / Math.max(1, sections.length - 1);
            const pt = curvePoint(t);
            const isActive = section.id === resolvedActive;
            const isPassed = idx < activeIndex;
            const isPulsing = pulseId === section.id;

            return (
              <a
                key={section.id}
                href={`#${section.id}`}
                aria-label={`Navigate to ${section.label}`}
                aria-current={isActive ? "location" : undefined}
                className={`srail-node${isActive ? " is-active" : ""}${isPassed ? " is-passed" : ""}${isPulsing ? " is-pulsing" : ""}`}
                style={{ left: `${pt.x}px`, top: `${pt.y}px` }}
              >
                <span className="srail-dot" aria-hidden="true" />
                <span className="srail-pulse-ring" aria-hidden="true" />
                <span className="srail-label">
                  <small>0{idx}</small>
                  <span>{section.label}</span>
                </span>
              </a>
            );
          })}
        </div>
      </nav>

      {/* Mobile Compact Non-Obstructive Progress Pill (appears after Hero) */}
      <div ref={mobilePillRef} className="srail-mobile" aria-hidden="true">
        <span className="srail-mobile-dot" />
        <span className="srail-mobile-text">
          0{activeIndex} · {activeItem.label}
        </span>
        <div className="srail-mobile-track">
          <div ref={mobileBarRef} className="srail-mobile-fill" />
        </div>
      </div>
    </>
  );
}
