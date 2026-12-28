"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { createPlasmaIgnition } from "./PlasmaIgnition";

const GREETINGS = [
  { text: "Welcome", lang: "English", split: true },
  { text: "Hola", lang: "Spanish", split: true },
  { text: "Namaste", lang: "Hindi", split: true },
  { text: "നമസ്കാരം", lang: "Malayalam", split: false }, // keep Indic ligatures intact
  { text: "こんにちは", lang: "Japanese", split: true },
];

export const MOTION_PREF_KEY = "nb-intro-motion-pref";

export function readStoredMotionPref(): "full" | null {
  try {
    return window.localStorage.getItem(MOTION_PREF_KEY) === "full" ? "full" : null;
  } catch {
    return null;
  }
}

export function writeStoredMotionPref(value: "full" | null) {
  try {
    if (value === "full") window.localStorage.setItem(MOTION_PREF_KEY, "full");
    else window.localStorage.removeItem(MOTION_PREF_KEY);
  } catch {
    // Ignore storage errors in restricted browsing contexts.
  }
}

type IntroLoaderProps = {
  forcePlay?: boolean;
  fullMotionPreview?: boolean;
  onRequestFullMotion?: () => void;
  onRevealStart: () => void;
  onComplete: () => void;
};

/**
 * Full-screen 4.7s cinematic plasma-yellow opening sequence:
 *  Welcome -> Hola -> Namaste -> നമസ്കാരം -> こんにちは -> NIKHIL BIJU reveal
 *  with smooth split/slide/scale/blur transitions, converging plasma energy
 *  particles, Skip control, Replay support, and seamless transition into the
 *  3D plasma neural network hero.
 */
export default function IntroLoader({
  forcePlay = false,
  fullMotionPreview = false,
  onRequestFullMotion,
  onRevealStart,
  onComplete,
}: IntroLoaderProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const finishedRef = useRef(false);
  const stopRef = useRef<() => void>(() => {});
  const onRevealStartRef = useRef(onRevealStart);
  const onCompleteRef = useRef(onComplete);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    onRevealStartRef.current = onRevealStart;
    onCompleteRef.current = onComplete;
  }, [onRevealStart, onComplete]);

  const dismissNow = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    stopRef.current();
    onRevealStartRef.current();
    onCompleteRef.current();
    setHidden(true);
  };

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    finishedRef.current = false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    // Full motion runs automatically for normal-motion visitors, or when the visitor
    // explicitly opted in via "Play full animation" (persisted locally) or ?intro=full.
    const storedFull = readStoredMotionPref() === "full";
    const preview = fullMotionPreview || storedFull || new URLSearchParams(location.search).get("intro") === "full";
    const useReducedMotion = reduced.matches && !preview;
    root.dataset.motion = useReducedMotion ? "reduced" : "full";
    let renderer: ReturnType<typeof createPlasmaIgnition> | undefined;
    try {
      renderer = createPlasmaIgnition(canvas);
      renderer.draw(useReducedMotion ? 2.44 : 0);
      root.dataset.renderer = "canvas";
    } catch { root.dataset.renderer = "unavailable"; }
    const state = { seconds: 0 };
    let stopped = false;
    let timeline: gsap.core.Timeline;
    const finish = () => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      stopRef.current();
      onRevealStartRef.current();
      onCompleteRef.current();
      setHidden(true);
    };
    const safetyTimer = window.setTimeout(finish, 6500);
    const onVisibility = () => { if (document.hidden) finish(); };
    const onMotionChange = () => {
      if (reduced.matches && !fullMotionPreview && readStoredMotionPref() !== "full") finish();
    };
    document.addEventListener("visibilitychange", onVisibility);
    reduced.addEventListener("change", onMotionChange);
    const duration = useReducedMotion ? 1.1 : 4.7;
    const context = gsap.context(() => {
      timeline = gsap.timeline({ onComplete: finish });
      timeline.to(state, {
        seconds: duration, duration, ease: "none",
        onUpdate: () => {
          if (stopped) return;
          try { if (!useReducedMotion) renderer?.draw(state.seconds); }
          catch { renderer?.dispose(); renderer = undefined; root.dataset.renderer = "unavailable"; }
          root.dataset.phase = useReducedMotion ? "reduced" : state.seconds < .5 ? "awakening" : state.seconds < 1.4 ? "accumulation" : state.seconds < 3.3 ? "greetings" : state.seconds < 4.15 ? "compression" : state.seconds < 4.4 ? "ignition" : "reveal";
          const progress = state.seconds / duration;
          root.dataset.progress = String(progress);
          if (counterRef.current) counterRef.current.textContent = String(Math.round(progress * 100)).padStart(3, "0") + "%";
          if (progressBarRef.current) progressBarRef.current.style.transform = "scaleX(" + progress + ")";
        },
      }, 0);
      if (useReducedMotion) {
        timeline.set(".greeting-item:first-child", { autoAlpha: 1 }, 0)
          .to(root, { opacity: 0, duration: .35 }, .75)
          .add(() => onRevealStartRef.current(), .65);
        return;
      }
      gsap.utils.toArray<HTMLElement>(".greeting-item").forEach((node, index) => {
        const start = .55 + index * .56;
        const glyphs = node.querySelectorAll(".g-glyph");
        timeline.set(node, { autoAlpha: 1 }, start)
          .fromTo(glyphs, { yPercent: 34, opacity: 0, filter: "blur(4px)" },
            { yPercent: 0, opacity: 1, filter: "blur(0px)", duration: .18, stagger: .01, ease: "power3.out" }, start)
          .fromTo(node.querySelector(".g-lang"), { opacity: 0 }, { opacity: 1, duration: .2 }, start + .08)
          .to(node, { opacity: 0, y: -8, duration: .15, ease: "power2.in" }, start + .4)
          .set(node, { visibility: "hidden" }, start + .55);
      });
      timeline.set(".loader-finale", { autoAlpha: 1 }, 3.4)
        .fromTo(".loader-finale-char", { opacity: 0, yPercent: 30, filter: "blur(6px)" },
          { opacity: 1, yPercent: 0, filter: "blur(0px)", duration: .24, stagger: .012 }, 3.4)
        .fromTo(".loader-finale-sub", { opacity: 0 }, { opacity: 1, duration: .2 }, 3.55)
        .to(".loader-finale", { opacity: 0, scale: 1.035, duration: .24 }, 4.2)
        .to(".loader-top-chrome, .loader-progress-wrap, .loader-actions", { opacity: 0, duration: .18 }, 4.16)
        .add(() => onRevealStartRef.current(), 4.3)
        .to(".loader-backdrop", { "--aperture": "120vmax", opacity: 0, duration: .4, ease: "power2.inOut" }, 4.3)
        .to(".loader-canvas", { opacity: 0, duration: .18 }, 4.52);
    }, root);
    const stop = () => {
      if (stopped) return;
      stopped = true;
      timeline?.kill();
      renderer?.dispose();
      window.clearTimeout(safetyTimer);
      document.removeEventListener("visibilitychange", onVisibility);
      reduced.removeEventListener("change", onMotionChange);
    };
    stopRef.current = stop;
    // A tab can become hidden before hydration installs visibilitychange.
    if (document.hidden) finish();
    return () => { stop(); context.revert(); };
  }, [forcePlay, fullMotionPreview]);

  if (hidden) return null;

  const splitGlyphs = (text: string, allowSplit: boolean) =>
    allowSplit ? Array.from(text) : [text];

  return (
    <div ref={rootRef} className="intro-loader" role="status" aria-live="polite" aria-label="Portfolio introduction">
      <div className="loader-backdrop" aria-hidden="true" />
      <canvas ref={canvasRef} className="loader-canvas" aria-hidden="true" />

      <div className="loader-core loader-stage">
        <div className="loader-top-chrome">
          <span className="monogram">n<span>b</span><i /></span>
          <span className="loader-meta">AI &amp; DATA SCIENCE / PORTFOLIO</span>
        </div>

        {/* Centered greeting stage */}
        <div className="loader-greeting-stage" aria-hidden="true">
          {GREETINGS.map((g) => (
            <div key={g.text} className="greeting-item">
              <div className="greeting-line">
                {splitGlyphs(g.text, g.split).map((ch, idx) => (
                  <span key={idx} className="g-glyph">
                    {ch === " " ? "\u00A0" : ch}
                  </span>
                ))}
              </div>
              <span className="g-lang">{g.lang}</span>
            </div>
          ))}

          {/* Cinematic closing brand reveal */}
          <div className="loader-finale">
            <div className="loader-finale-word">
              {Array.from("NIKHIL BIJU").map((ch, idx) => (
                <span key={idx} className={`loader-finale-char${idx >= 7 ? " is-plasma" : ""}`}>
                  {ch === " " ? "\u00A0" : ch}
                </span>
              ))}
            </div>
            <span className="loader-finale-sub">AI &amp; DATA SCIENCE ENGINEER</span>
          </div>
        </div>

        {/* Progress track & counter */}
        <div className="loader-progress-wrap">
          <div className="loader-progress-row">
            <span className="loader-label">PLASMA IGNITION</span>
            <span ref={counterRef} className="loader-counter">000%</span>
          </div>
          <div className="loader-track">
            <div ref={progressBarRef} className="loader-fill" />
          </div>
        </div>

        <div className="loader-actions">
          <button
            type="button"
            className="loader-full-btn"
            onClick={() => {
              if (finishedRef.current) return;
              finishedRef.current = true;
              stopRef.current();
              writeStoredMotionPref("full");
              onRequestFullMotion?.();
            }}
          >
            Play full animation
          </button>
          <button type="button" className="loader-skip" onClick={dismissNow}>
            Skip intro
          </button>
        </div>
      </div>
    </div>
  );
}
