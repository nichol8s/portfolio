"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

/** Refined precision cursor for fine-pointer desktop devices only. */
export default function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const [active, setActive] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || reduced.matches) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    const xDot = gsap.quickTo(dot, "x", { duration: 0.12, ease: "power3.out" });
    const yDot = gsap.quickTo(dot, "y", { duration: 0.12, ease: "power3.out" });
    const xRing = gsap.quickTo(ring, "x", { duration: 0.42, ease: "power3.out" });
    const yRing = gsap.quickTo(ring, "y", { duration: 0.42, ease: "power3.out" });

    let shown = false;
    const onMove = (event: PointerEvent) => {
      if (!shown) {
        shown = true;
        setVisible(true);
      }
      xDot(event.clientX);
      yDot(event.clientY);
      xRing(event.clientX);
      yRing(event.clientY);
    };

    const onOver = (event: PointerEvent) => {
      const target = (event.target as HTMLElement | null)?.closest("[data-cursor], a, button, summary");
      if (!target) {
        setActive(false);
        setLabel("");
        return;
      }
      const nextLabel = target.getAttribute("data-cursor") || "";
      setActive(true);
      setLabel(nextLabel);
    };

    const onLeave = () => {
      shown = false;
      setVisible(false);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div className={`cursor-layer${visible ? " is-visible" : ""}`} aria-hidden="true">
      <div ref={ringRef} className={`cursor-ring${active ? " is-active" : ""}${label ? " has-label" : ""}`}>
        {label && <span>{label}</span>}
      </div>
      <div ref={dotRef} className={`cursor-dot${active ? " is-active" : ""}`} />
    </div>
  );
}
