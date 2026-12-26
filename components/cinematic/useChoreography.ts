"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

export type SceneState = { progress: number; focus: number; paused: boolean; velocity?: number };

/**
 * Fully choreographed Lenis + GSAP ScrollTrigger narrative engine.
 * Drives unmistakable pinned visual transformations across every act:
 *  - Home -> About: Pinned hero split & dive into the 3D neural core
 *  - About: Pinned statement with progressive scroll illumination
 *  - Education: Scroll-drawn glowing spine + alternating fly-in milestones
 *  - Expertise: Interactive shockwave & topology morph
 *  - Projects: Pinned horizontal cinema stage (desktop) / vertical deck (mobile)
 *  - Contact: Converging editorial headlines framing the closing neural centerpiece
 */
export function useChoreography(
  root: RefObject<HTMLDivElement | null>,
  scene: RefObject<SceneState>,
  introReady: boolean
) {
  // Smooth scroll with natural inertia (Lenis), synced to GSAP ticker & velocity feed
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      syncTouch: false,
    });

    const resetSkew = () => {
      root.current?.style.setProperty("--scroll-skew", "0deg");
      scene.current.velocity = 0;
    };

    lenis.on("scroll", (event) => {
      ScrollTrigger.update();
      const v = typeof event.velocity === "number" ? event.velocity : 0;
      scene.current.velocity = v;
      const clampedSkew = Math.max(-2.2, Math.min(2.2, v * -0.07));
      root.current?.style.setProperty("--scroll-skew", `${clampedSkew.toFixed(3)}deg`);
    });

    const onTick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    const onAnchorClick = (event: MouseEvent) => {
      const anchor = (event.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!anchor) return;
      const hash = anchor.getAttribute("href");
      if (!hash || hash === "#") return;
      const target = document.querySelector<HTMLElement>(hash);
      if (!target) return;
      event.preventDefault();
      if (hash === "#home") {
        lenis.scrollTo(0, { duration: 1.15 });
      } else {
        lenis.scrollTo(target, { offset: -64, duration: 1.15 });
      }
      window.history.replaceState(null, "", hash);
    };

    document.addEventListener("click", onAnchorClick);

    return () => {
      resetSkew();
      document.removeEventListener("click", onAnchorClick);
      gsap.ticker.remove(onTick);
      lenis.destroy();
    };
  }, [root, scene]);

  // Multi-act pinned ScrollTrigger choreography
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();

    const context = gsap.context(() => {
      // Global reading progress rail
      gsap.to(".reading-progress", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
        },
      });

      // Feed continuous normalized scroll progress to the 3D Neural Network scene
      gsap.to(scene.current, {
        progress: 1,
        ease: "none",
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.45,
        },
      });

      // --- ACT 1: HERO -> ABOUT (split typography + dive parallax) ---
      media.add("(min-width: 1024px)", () => {
        const heroTl = gsap.timeline({
          scrollTrigger: {
            trigger: "#home",
            start: "top top",
            end: "+=62%",
            pin: true,
            pinSpacing: true,
            scrub: 0.55,
          },
        });
        heroTl
          .to(".hero-line-1", { xPercent: -26, opacity: 0.08, scale: 1.06, ease: "none" }, 0)
          .to(".hero-line-2", { xPercent: 28, opacity: 0.08, scale: 1.06, ease: "none" }, 0)
          .to(".hero-support, .hero-topline, .network-hint", { y: -55, opacity: 0, ease: "none" }, 0)
          .to(".hero-foot", { opacity: 0, y: 24, ease: "none" }, 0);
      });

      media.add("(max-width: 1023px)", () => {
        gsap.to(".hero-line-1", {
          xPercent: -14,
          opacity: 0.15,
          ease: "none",
          scrollTrigger: { trigger: "#home", start: "top top", end: "bottom top", scrub: 0.5 },
        });
        gsap.to(".hero-line-2", {
          xPercent: 14,
          opacity: 0.15,
          ease: "none",
          scrollTrigger: { trigger: "#home", start: "top top", end: "bottom top", scrub: 0.5 },
        });
      });

      // Horizontal ghost watermark drift per section
      gsap.utils.toArray<HTMLElement>(".section-watermark").forEach((mark, idx) => {
        const dir = idx % 2 === 0 ? -1 : 1;
        gsap.fromTo(
          mark,
          { xPercent: dir * 12 },
          {
            xPercent: dir * -14,
            ease: "none",
            scrollTrigger: {
              trigger: mark.parentElement,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.4,
            },
          }
        );
      });

      // Crisp, legible typography reveals (never trapped as thin masked fragments)
      gsap.utils.toArray<HTMLElement>(".reveal-line").forEach((line) => {
        gsap.fromTo(
          line,
          { yPercent: 34, opacity: 0.28 },
          {
            yPercent: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: line.parentElement,
              start: "top 92%",
              end: "top 72%",
              scrub: 0.22,
            },
          }
        );
      });

      // --- ACT 2: ABOUT (editorial statement illumination, bounded strictly within .about-story) ---
      media.add("(min-width: 1024px)", () => {
        const story = root.current?.querySelector<HTMLElement>(".about-story");
        const heading = root.current?.querySelector<HTMLElement>(".about-heading");
        if (!story || !heading) return;

        const getPinDistance = () => {
          const styles = getComputedStyle(story);
          const innerHeight =
            story.offsetHeight -
            parseFloat(styles.paddingTop || "0") -
            parseFloat(styles.paddingBottom || "0");
          return `+=${Math.max(0, innerHeight - heading.offsetHeight)}`;
        };

        gsap.to(".about-statement", {
          color: "#F4F3EC",
          ease: "none",
          scrollTrigger: {
            trigger: heading,
            start: "top 24%",
            end: getPinDistance,
            pin: heading,
            pinSpacing: false,
            invalidateOnRefresh: true,
            scrub: true,
          },
        });
      });

      // --- ACT 3: EDUCATION (scroll-drawn spine + alternating directional fly-ins) ---
      gsap.fromTo(
        ".timeline-progress",
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: ".timeline-track",
            start: "top 72%",
            end: "bottom 60%",
            scrub: 0.35,
          },
        }
      );

      gsap.utils.toArray<HTMLElement>(".timeline-item").forEach((item, idx) => {
        const isDesktop = window.innerWidth >= 900;
        const fromX = isDesktop ? (idx % 2 === 0 ? 78 : -78) : 28;
        gsap.fromTo(
          item.querySelector(".timeline-card"),
          { x: fromX, opacity: 0.12, scale: 0.94, rotate: idx % 2 === 0 ? 1.5 : -1.5 },
          {
            x: 0,
            opacity: 1,
            scale: 1,
            rotate: 0,
            ease: "none",
            scrollTrigger: {
              trigger: item,
              start: "top 92%",
              end: "top 58%",
              scrub: 0.45,
            },
          }
        );
        gsap.fromTo(
          item.querySelector(".timeline-node"),
          { scale: 0.5, opacity: 0.3 },
          {
            scale: 1,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: item,
              start: "top 86%",
              end: "top 64%",
              scrub: 0.35,
            },
          }
        );
      });

      // --- ACT 4: EXPERTISE (subtle reveal of topology matrix) ---
      gsap.fromTo(
        ".neural-topology",
        { scale: 0.84, rotate: -14, opacity: 0.3 },
        {
          scale: 1,
          rotate: 0,
          opacity: 1,
          ease: "none",
          scrollTrigger: {
            trigger: "#expertise",
            start: "top 85%",
            end: "top 32%",
            scrub: 0.5,
          },
        }
      );

      // --- ACT 5: IMMERSIVE PINNED HORIZONTAL PROJECT STAGE (desktop) ---
      media.add("(min-width: 1024px)", () => {
        const track = root.current?.querySelector<HTMLElement>(".projects-track");
        const stage = root.current?.querySelector<HTMLElement>(".projects-stage");
        const slides = gsap.utils.toArray<HTMLElement>(".project-slide");
        if (track && stage && slides.length > 1) {
          const getDistance = () => {
            const lastSlide = slides[slides.length - 1];
            const railClearance = window.innerWidth >= 1200 ? 116 : 64;
            const lastRight = lastSlide.offsetLeft + lastSlide.offsetWidth;
            return Math.max(0, lastRight - window.innerWidth + railClearance);
          };

          const horizTween = gsap.to(track, {
            x: () => -getDistance(),
            ease: "none",
            scrollTrigger: {
              trigger: stage,
              start: "top top",
              end: () => `+=${Math.max(1400, getDistance())}`,
              pin: true,
              pinSpacing: true,
              scrub: 0.2,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                const bar = root.current?.querySelector<HTMLElement>(".stage-progress-fill");
                const count = root.current?.querySelector<HTMLElement>(".stage-counter");
                if (bar) bar.style.transform = `scaleX(${self.progress})`;
                if (count) {
                  const idx = Math.min(slides.length, Math.floor(self.progress * slides.length) + 1);
                  count.textContent = `${String(idx).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
                }
              },
            },
          });

          const onJumpSlide = (event: Event) => {
            const st = horizTween.scrollTrigger;
            if (!st) return;
            const detail = (event as CustomEvent<{ index: number }>).detail;
            const idx = Math.max(0, Math.min(slides.length - 1, detail?.index ?? 0));
            const dist = getDistance();
            const slideLeft = slides[idx].offsetLeft - (slides[0]?.offsetLeft ?? 0);
            const progress = dist > 0 ? Math.max(0, Math.min(1, slideLeft / dist)) : 0;
            const targetY = st.start + progress * (st.end - st.start);
            window.scrollTo({ top: targetY, behavior: "smooth" });
          };
          window.addEventListener("portfolio-jump-slide", onJumpSlide);

          // Parallax giant editorial numbers & reveal diagrams as each slide glides through
          slides.forEach((slide) => {
            const num = slide.querySelector(".slide-giant-num");
            const art = slide.querySelector(".project-art");
            if (num) {
              gsap.fromTo(
                num,
                { xPercent: 18 },
                {
                  xPercent: -18,
                  ease: "none",
                  scrollTrigger: {
                    trigger: slide,
                    containerAnimation: horizTween,
                    start: "left right",
                    end: "right left",
                    scrub: true,
                  },
                }
              );
            }
            if (art) {
              gsap.fromTo(
                art,
                { scale: 0.94, rotateY: 5 },
                {
                  scale: 1,
                  rotateY: 0,
                  ease: "none",
                  scrollTrigger: {
                    trigger: slide,
                    containerAnimation: horizTween,
                    start: "left 92%",
                    end: "left 42%",
                    scrub: true,
                  },
                }
              );
            }
          });

          return () => {
            window.removeEventListener("portfolio-jump-slide", onJumpSlide);
          };
        }
      });

      // Mobile / Tablet choreographed vertical deck for projects
      media.add("(max-width: 1023px)", () => {
        gsap.utils.toArray<HTMLElement>(".project-slide").forEach((slide, idx) => {
          const art = slide.querySelector(".project-art");
          if (art) {
            gsap.fromTo(
              art,
              { clipPath: "inset(14% 0% 14% 0%)", y: 38, scale: 0.94 },
              {
                clipPath: "inset(0% 0% 0% 0%)",
                y: 0,
                scale: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: slide,
                  start: "top 92%",
                  end: "top 40%",
                  scrub: 0.45,
                },
              }
            );
          }
          const copy = slide.querySelector(".project-info");
          if (copy) {
            gsap.fromTo(
              copy,
              { x: idx % 2 === 0 ? -24 : 24, opacity: 0.25 },
              {
                x: 0,
                opacity: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: slide,
                  start: "top 86%",
                  end: "top 52%",
                  scrub: 0.45,
                },
              }
            );
          }
        });
      });

      // Archive rows stagger
      gsap.from(".archive-item", {
        x: -24,
        opacity: 0,
        duration: 0.55,
        stagger: 0.06,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".archive",
          start: "top 88%",
          toggleActions: "play none none reverse",
        },
      });

      // Certifications stagger
      gsap.from(".cert-item", {
        y: 26,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".cert-strip",
          start: "top 88%",
          toggleActions: "play none none reverse",
        },
      });

      // --- ACT 6: CONTACT (dramatic converging headlines framing the closing AI core!) ---
      gsap.fromTo(
        ".contact-line-1",
        { xPercent: -16, opacity: 0.15 },
        {
          xPercent: 0,
          opacity: 1,
          ease: "none",
          scrollTrigger: {
            trigger: "#contact",
            start: "top 88%",
            end: "top 34%",
            scrub: 0.5,
          },
        }
      );
      gsap.fromTo(
        ".contact-line-2",
        { xPercent: 18, opacity: 0.15 },
        {
          xPercent: 0,
          opacity: 1,
          ease: "none",
          scrollTrigger: {
            trigger: "#contact",
            start: "top 88%",
            end: "top 34%",
            scrub: 0.5,
          },
        }
      );
    }, root);

    // Ensure ScrollTrigger calculates exact pin spacer dimensions after fonts settle
    const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 350);

    return () => {
      window.clearTimeout(refreshTimer);
      media.revert();
      context.revert();
    };
  }, [root, scene]);

  // Dramatic loader -> hero entrance assembly
  useEffect(() => {
    if (!introReady) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".hero-title .line-inner",
        { yPercent: 118, rotate: 4, opacity: 0 },
        {
          yPercent: 0,
          rotate: 0,
          opacity: 1,
          duration: 1.15,
          stagger: 0.12,
          ease: "power4.out",
          clearProps: "transform,opacity",
        }
      );
      gsap.fromTo(
        ".hero-support, .hero-foot",
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.1,
          delay: 0.18,
          ease: "power3.out",
          clearProps: "transform,opacity",
        }
      );
      gsap.fromTo(
        ".navigation",
        { y: -32, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          delay: 0.12,
          ease: "power3.out",
          clearProps: "transform,opacity",
        }
      );
    }, root);

    return () => ctx.revert();
  }, [root, introReady]);
}
