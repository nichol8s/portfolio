"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

const GREETINGS = [
  { text: "Welcome", lang: "English", split: true },
  { text: "Hola", lang: "Spanish", split: true },
  { text: "Namaste", lang: "Hindi", split: true },
  { text: "നമസ്കാരം", lang: "Malayalam", split: false }, // keep Indic ligatures intact
  { text: "こんにちは", lang: "Japanese", split: true },
];

type IntroLoaderProps = {
  forcePlay?: boolean;
  forceMotion?: boolean;
  onRevealStart: () => void;
  onComplete: () => void;
};

/**
 * Full-screen ~4.8s cinematic plasma-yellow opening sequence:
 *  Welcome -> Hola -> Namaste -> നമസ്കാരം -> こんにちは -> NIKHIL BIJU reveal
 *  with smooth split/slide/scale/blur transitions, converging plasma energy
 *  particles, Skip control, Replay support, and seamless transition into the
 *  3D plasma neural network hero.
 */
export default function IntroLoader({
  forcePlay = false,
  forceMotion = false,
  onRevealStart,
  onComplete,
}: IntroLoaderProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const finishedRef = useRef(false);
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
    onRevealStartRef.current();
    onCompleteRef.current();
    setHidden(true);
  };

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    const systemReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (systemReduced && !forceMotion && !forcePlay) {
      dismissNow();
      return;
    }

    // Converging plasma energy particle canvas
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = (canvas.width = window.innerWidth * dpr);
    let h = (canvas.height = window.innerHeight * dpr);
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;

    const particleCount = window.innerWidth < 768 ? 64 : 128;
    const particles = Array.from({ length: particleCount }, (_, i) => {
      const angle = (i / particleCount) * Math.PI * 2 + Math.random() * 0.4;
      const dist = (0.28 + Math.random() * 0.58) * Math.hypot(w, h) * 0.5;
      return {
        angle,
        baseDist: dist,
        speed: 0.4 + Math.random() * 0.85,
        size: (1.1 + Math.random() * 2.1) * dpr,
        hue: i % 3 === 0 ? "255, 244, 92" : i % 3 === 1 ? "245, 230, 66" : "255, 181, 46",
      };
    });

    const state = { progress: 0, burst: 0, swirl: 0 };
    let rafId = 0;
    let alive = true;

    const onResize = () => {
      w = canvas.width = window.innerWidth * dpr;
      h = canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
    };
    window.addEventListener("resize", onResize);

    const drawParticles = () => {
      if (!alive || !ctx) return;
      ctx.clearRect(0, 0, w, h);
      const cx = w * 0.5;
      const cy = h * 0.5;
      const pct = state.progress / 100;
      const collapse = 1 - Math.pow(pct, 1.5);
      const burstOut = state.burst * Math.hypot(w, h) * 0.65;

      // Central converging plasma core halo
      const coreR = (30 + pct * 96 + state.burst * 340) * dpr;
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR);
      grad.addColorStop(0, `rgba(255, 251, 224, ${0.14 + pct * 0.24 + state.burst * 0.2})`);
      grad.addColorStop(0.28, `rgba(245, 230, 66, ${0.14 + pct * 0.2 + state.burst * 0.14})`);
      grad.addColorStop(0.6, `rgba(184, 138, 36, ${0.06 + pct * 0.09})`);
      grad.addColorStop(1, "rgba(5, 5, 5, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
      ctx.fill();

      // Subtle swirling plasma particles converging toward center
      state.swirl += 0.011 + pct * 0.028;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const a = p.angle + state.swirl * p.speed;
        const r = Math.max(10 * dpr, p.baseDist * collapse) + burstOut * (0.4 + p.speed * 0.55);
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        const tx = cx + Math.cos(a - 0.11) * (r + 16 * dpr * pct);
        const ty = cy + Math.sin(a - 0.11) * (r + 16 * dpr * pct);
        const alpha = Math.max(0, Math.min(1, 0.2 + pct * 0.68 - state.burst * 0.85));

        ctx.strokeStyle = `rgba(${p.hue}, ${alpha * 0.4})`;
        ctx.lineWidth = Math.max(1, p.size * 0.5);
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(x, y);
        ctx.stroke();

        ctx.fillStyle = `rgba(${p.hue}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(x, y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Delicate converging orbital rings
      ctx.strokeStyle = `rgba(245, 230, 66, ${(0.1 + pct * 0.22) * (1 - state.burst)})`;
      ctx.lineWidth = 1 * dpr;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(24 * dpr, 255 * dpr * (0.38 + collapse * 0.62) + burstOut * 0.4), 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = `rgba(255, 181, 46, ${(0.08 + pct * 0.18) * (1 - state.burst)})`;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(18 * dpr, 185 * dpr * (0.34 + collapse * 0.66) + burstOut * 0.52), 0, Math.PI * 2);
      ctx.stroke();

      rafId = requestAnimationFrame(drawParticles);
    };
    rafId = requestAnimationFrame(drawParticles);

    const safetyTimer = window.setTimeout(() => dismissNow(), 6800);

    const ctxGsap = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          alive = false;
          cancelAnimationFrame(rafId);
          window.clearTimeout(safetyTimer);
          if (!finishedRef.current) {
            finishedRef.current = true;
            onCompleteRef.current();
            setHidden(true);
          }
        },
      });

      // Continuous progress counter synced across greetings + finale (~4.2s)
      tl.to(
        state,
        {
          progress: 100,
          duration: 4.15,
          ease: "power2.inOut",
          onUpdate: () => {
            const rounded = Math.round(state.progress);
            if (counterRef.current) {
              counterRef.current.textContent = `${String(rounded).padStart(3, "0")}%`;
            }
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${state.progress / 100})`;
            }
          },
        },
        0
      );

      // Choreographed multilingual greeting sequence with split, slide, scale, & blur
      const greetingNodes = gsap.utils.toArray<HTMLElement>(".greeting-item");
      const slot = 0.64;
      greetingNodes.forEach((node, idx) => {
        const start = idx * slot;
        const glyphs = node.querySelectorAll<HTMLElement>(".g-glyph");
        const lang = node.querySelector<HTMLElement>(".g-lang");
        const hold = 0.36;

        tl.set(node, { autoAlpha: 1 }, start)
          .fromTo(
            glyphs,
            { yPercent: 68, scale: 0.9, opacity: 0, filter: "blur(9px)" },
            {
              yPercent: 0,
              scale: 1,
              opacity: 1,
              filter: "blur(0px)",
              duration: 0.24,
              stagger: 0.018,
              ease: "power3.out",
            },
            start
          )
          .fromTo(
            lang,
            { y: 8, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.18, ease: "power2.out" },
            start + 0.05
          )
          .to(
            glyphs,
            {
              yPercent: -60,
              scale: 1.05,
              opacity: 0,
              filter: "blur(8px)",
              duration: 0.18,
              stagger: 0.012,
              ease: "power2.in",
            },
            start + hold
          )
          .to(lang, { opacity: 0, y: -6, duration: 0.15, ease: "power2.in" }, start + hold)
          .set(node, { autoAlpha: 0 }, start + hold + 0.22);
      });

      // Cinematic finale reveal of NIKHIL BIJU right after the last greeting
      const finaleAt = greetingNodes.length * slot + 0.06;
      tl.to(".loader-progress-wrap", { opacity: 0, y: 12, duration: 0.28, ease: "power2.in" }, finaleAt - 0.1)
        .set(".loader-finale", { autoAlpha: 1 }, finaleAt)
        .fromTo(
          ".loader-finale-char",
          { yPercent: 108, scale: 0.88, opacity: 0, filter: "blur(12px)" },
          {
            yPercent: 0,
            scale: 1,
            opacity: 1,
            filter: "blur(0px)",
            duration: 0.48,
            stagger: 0.022,
            ease: "power4.out",
          },
          finaleAt
        )
        .fromTo(
          ".loader-finale-sub",
          { y: 12, opacity: 0, letterSpacing: "0.4em" },
          { y: 0, opacity: 1, letterSpacing: "0.26em", duration: 0.38, ease: "power3.out" },
          finaleAt + 0.2
        )
        .to(
          state,
          {
            burst: 1,
            duration: 0.65,
            ease: "power3.out",
          },
          finaleAt + 0.72
        )
        .to(
          ".loader-finale",
          {
            scale: 1.09,
            opacity: 0,
            filter: "blur(10px)",
            duration: 0.34,
            ease: "power3.in",
          },
          finaleAt + 0.74
        )
        .to(
          ".loader-top-chrome, .loader-skip",
          { opacity: 0, y: -10, duration: 0.24, ease: "power2.in" },
          finaleAt + 0.68
        )
        .add(() => onRevealStartRef.current(), finaleAt + 0.8)
        .to(".loader-panel-top", { yPercent: -102, duration: 0.68, ease: "power4.inOut" }, finaleAt + 0.82)
        .to(".loader-panel-bottom", { yPercent: 102, duration: 0.68, ease: "power4.inOut" }, finaleAt + 0.86)
        .to(".loader-seam", { scaleX: 0, opacity: 0, duration: 0.38, ease: "power2.out" }, finaleAt + 0.84);
    }, root);

    return () => {
      alive = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      window.clearTimeout(safetyTimer);
      ctxGsap.revert();
    };
  }, [forcePlay, forceMotion]);

  if (hidden) return null;

  const splitGlyphs = (text: string, allowSplit: boolean) =>
    allowSplit ? Array.from(text) : [text];

  return (
    <div ref={rootRef} className="intro-loader" role="status" aria-live="polite" aria-label="Loading portfolio">
      <div className="loader-panel loader-panel-top" aria-hidden="true" />
      <div className="loader-panel loader-panel-bottom" aria-hidden="true" />
      <div className="loader-seam" aria-hidden="true" />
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
            <span className="loader-label">INITIALIZING EXPERIENCE</span>
            <span ref={counterRef} className="loader-counter">000%</span>
          </div>
          <div className="loader-track">
            <div ref={progressBarRef} className="loader-fill" />
          </div>
        </div>

        <button type="button" className="loader-skip" onClick={dismissNow}>
          Skip intro
        </button>
      </div>
    </div>
  );
}
