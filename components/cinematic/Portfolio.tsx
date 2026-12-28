"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import {
  ArrowUpRight,
  ArrowDown,
  ArrowUp,
  Plus,
  Minus,
  Menu,
  X,
  Pause,
  Play,
  Copy,
  Check,
  RotateCcw,
} from "lucide-react";
import { PROJECTS, EXPERTISE, type ProjectData } from "./projects";
import { useChoreography, type SceneState } from "./useChoreography";
import IntroLoader, {
  MOTION_PREF_KEY,
  readStoredMotionPref,
  writeStoredMotionPref,
} from "./IntroLoader";
import EducationTimeline from "./EducationTimeline";
import NeuralTopology from "./NeuralTopology";
import ProjectVisual from "./ProjectVisual";
import SectionRail from "./SectionRail";
import Magnetic from "./Magnetic";
import Cursor from "./Cursor";

const NeuralNetworkScene = dynamic(() => import("./NeuralNetworkScene"), { ssr: false });

const NAV_SECTIONS = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "education", label: "Education" },
  { id: "expertise", label: "Expertise" },
  { id: "projects", label: "Projects" },
  { id: "contact", label: "Contact" },
];

function Heading({ children }: { children: ReactNode }) {
  return (
    <span className="line-mask">
      <span className="reveal-line">{children}</span>
    </span>
  );
}

// Top 4 verified projects occupy the pinned horizontal cinema stage
const showcaseProjects = PROJECTS.slice(0, 4);
const archiveProjects = PROJECTS.slice(4);

function subscribeReducedMotion(callback: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}
const readReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function subscribeMotionPref(callback: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (!event.key || event.key === MOTION_PREF_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener("nb-motion-pref-change", callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("nb-motion-pref-change", callback);
  };
}
const readMotionPrefSnapshot = () => readStoredMotionPref() === "full";

export default function Portfolio() {
  const root = useRef<HTMLDivElement>(null);
  const scene = useRef<SceneState>({ progress: 0, focus: 0, paused: false, velocity: 0 });
  const [active, setActive] = useState("home");
  const [menu, setMenu] = useState(false);
  const [capability, setCapability] = useState(0);
  const [paused, setPaused] = useState(false);
  const [copied, setCopied] = useState(false);
  const [introKey, setIntroKey] = useState(0);
  const [forceReplay, setForceReplay] = useState(false);
  const [fullMotionPreview, setFullMotionPreview] = useState(false);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, readReducedMotion, () => false);
  const fullMotionOptIn = useSyncExternalStore(subscribeMotionPref, readMotionPrefSnapshot, () => false);
  const effectiveReduced = reducedMotion && !fullMotionOptIn;
  const [introReady, setIntroReady] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  const [project, setProject] = useState<ProjectData | null>(null);
  const [closing, setClosing] = useState(false);
  const closeTimer = useRef<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  const handleRevealStart = useCallback(() => setIntroReady(true), []);
  const handleIntroComplete = useCallback(() => {
    setIntroReady(true);
    setIntroDone(true);
  }, []);

  const replayIntro = (persistFullMotion = false) => {
    if (persistFullMotion) {
      writeStoredMotionPref("full");
      window.dispatchEvent(new Event("nb-motion-pref-change"));
    }
    setFullMotionPreview(persistFullMotion || fullMotionOptIn);
    setForceReplay(true);
    setIntroReady(false);
    setIntroDone(false);
    setIntroKey((k) => k + 1);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const restoreSystemMotion = () => {
    writeStoredMotionPref(null);
    window.dispatchEvent(new Event("nb-motion-pref-change"));
    setFullMotionPreview(false);
  };

  useChoreography(root, scene, introReady);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-28% 0px -55% 0px", threshold: 0 }
    );
    NAV_SECTIONS.forEach(({ id }) => {
      const node = document.getElementById(id);
      if (node) observer.observe(node);
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!project || !dialog.current) return;
    const modal = dialog.current;
    if (!modal.open) modal.showModal();
    const trapFocus = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const controls = modal.querySelectorAll<HTMLElement>('button, a[href], [tabindex="0"]');
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    modal.addEventListener("keydown", trapFocus);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      modal.removeEventListener("keydown", trapFocus);
      if (closeTimer.current) {
        window.clearTimeout(closeTimer.current);
        closeTimer.current = null;
      }
      if (modal.open) modal.close();
      document.body.style.overflow = previous;
      returnFocus.current?.focus({ preventScroll: true });
    };
  }, [project]);

  const requestCloseProject = () => {
    if (!project || closing) return;
    setClosing(true);
    closeTimer.current = window.setTimeout(() => {
      setClosing(false);
      setProject(null);
    }, 300);
  };

  const openProject = (item: ProjectData, trigger: HTMLElement) => {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setClosing(false);
    returnFocus.current = trigger;
    setProject(item);
  };

  const selectCapability = (index: number) => {
    setCapability(index);
    scene.current.focus = index;
    window.dispatchEvent(new Event("portfolio-scene-change"));
    const topo = root.current?.querySelector(".neural-topology .topology-svg");
    if (topo) {
      gsap.fromTo(
        topo,
        { scale: 0.88, rotate: -18 },
        { scale: 1, rotate: 0, duration: 0.65, ease: "back.out(1.7)", overwrite: true }
      );
    }
  };

  const jumpToSlide = (index: number) => {
    window.dispatchEvent(new CustomEvent("portfolio-jump-slide", { detail: { index } }));
  };

  const toggleMotion = () => {
    const next = !paused;
    scene.current.paused = next;
    setPaused(next);
    window.dispatchEvent(new Event("portfolio-scene-change"));
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText("nikhil080305@gmail.com");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard API may be blocked in restricted contexts.
    }
  };

  return (
    <div
      ref={root}
      className={`portfolio${paused ? " motion-paused" : ""}${introReady ? " is-revealed" : ""}`}
    >
      {!introDone && (
        <IntroLoader
          key={introKey}
          forcePlay={forceReplay}
          fullMotionPreview={fullMotionPreview}
          onRequestFullMotion={() => replayIntro(true)}
          onRevealStart={handleRevealStart}
          onComplete={handleIntroComplete}
        />
      )}

      <a href="#main-content" className="skip-link">Skip to content</a>
      <div className="reading-progress" aria-hidden="true" />
      <Cursor />

      <NeuralNetworkScene state={scene} introReady={introReady} />
      <div className="atmosphere" aria-hidden="true" />
      <div className="grain-overlay" aria-hidden="true" />

      <header className="navigation">
        <a className="monogram" href="#home" aria-label="Nikhil Biju home">
          n<span>b</span><i />
        </a>
        <nav className="desktop-nav" aria-label="Main navigation">
          {NAV_SECTIONS.map(({ id, label }) => (
            <a key={id} href={`#${id}`} aria-current={active === id ? "location" : undefined}>
              {label}
            </a>
          ))}
        </nav>
        <Magnetic strength={0.2}>
          <a className="resume-link" href="/resume.pdf" target="_blank" rel="noreferrer" data-cursor="PDF">
            Résumé <ArrowUpRight size={14} />
          </a>
        </Magnetic>
        <button
          type="button"
          className="menu-toggle"
          aria-label={menu ? "Close menu" : "Open menu"}
          aria-expanded={menu}
          aria-controls="mobile-navigation"
          onClick={() => setMenu(!menu)}
        >
          {menu ? <X size={20} /> : <Menu size={20} />}
        </button>
        <nav
          className={`mobile-nav${menu ? " is-open" : ""}`}
          id="mobile-navigation"
          aria-label="Mobile navigation"
          aria-hidden={!menu}
          onKeyDown={(event) => {
            if (event.key === "Escape") setMenu(false);
          }}
        >
          {NAV_SECTIONS.map(({ id, label }, i) => (
            <a key={id} href={`#${id}`} tabIndex={menu ? 0 : -1} onClick={() => setMenu(false)}>
              <small>0{i}</small>
              <span>{label}</span>
              <ArrowUpRight size={20} />
            </a>
          ))}
        </nav>
      </header>

      <SectionRail sections={NAV_SECTIONS} active={active} scene={scene} />

      <main id="main-content">
        {/* ACT 1: HERO (Pinned split + camera dive into neural core) */}
        <section className="hero" id="home" aria-label="Introduction">
          <div className="hero-backdrop-scrim" aria-hidden="true" />
          <div className="hero-topline">
            <span>Thrissur, India · AI &amp; Data Science</span>
            <span>Portfolio / 2026</span>
          </div>

          <div className="hero-copy">
            <div className="availability hero-support">
              <i aria-hidden="true" /> Open to opportunities
            </div>
            <h1 className="hero-title">
              <span className="line-mask hero-line-1">
                <span className="line-inner">NIKHIL</span>
              </span>
              <span className="line-mask hero-line-2">
                <span className="line-inner name-second">
                  BIJU<span className="name-dot">.</span>
                </span>
              </span>
            </h1>
            <div className="hero-support">
              <p className="hero-role">AI &amp; Data Science Graduate &amp; Engineer</p>
              <p className="hero-description">
                Building intelligent systems, machine-learning pipelines,
                <br className="desktop-br" /> and full-stack AI-powered software.
              </p>
              <div className="hero-actions">
                <Magnetic strength={0.28}>
                  <a href="#projects" className="button primary" data-cursor="VIEW">
                    Explore work <ArrowUpRight size={18} />
                  </a>
                </Magnetic>
                <Magnetic strength={0.22}>
                  <a href="#contact" className="text-link">
                    Contact me <ArrowUpRight size={16} />
                  </a>
                </Magnetic>
              </div>
              <div className="hero-socials">
                <a href="https://github.com/nichol8s" target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={13} /></a>
                <a href="https://www.linkedin.com/in/nikhilbiju08" target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={13} /></a>
                <a href="/resume.pdf" target="_blank" rel="noreferrer">Résumé <ArrowUpRight size={13} /></a>
              </div>
            </div>
          </div>

          <div className="network-hint hero-support" aria-hidden="true">
            <span className="hint-pulse" />
            <span>
              Interactive Neural Network
              <small>Move cursor to tilt camera &amp; awaken pathways</small>
            </span>
          </div>

          <div className="hero-foot">
            <a href="#about">
              <span className="scroll-orbit"><ArrowDown size={15} /></span>
              Scroll to explore
            </a>
            <span className="hero-disciplines">AI / DATA / SOFTWARE</span>
            <div className="hero-controls">
              <button type="button" className="motion-toggle" onClick={() => replayIntro(effectiveReduced)}
                aria-label={effectiveReduced ? "Play full animation" : "Replay intro animation"}
                title={effectiveReduced ? "System reduced motion is enabled. Play and remember the full intro." : undefined}>
                <RotateCcw size={13} />
                <span>{effectiveReduced ? "Play full animation" : "Replay intro"}</span>
              </button>
              {reducedMotion && fullMotionOptIn && (
                <button
                  type="button"
                  className="motion-toggle"
                  onClick={restoreSystemMotion}
                  aria-label="Use system motion preference"
                  title="Restore your operating system reduced-motion setting for the intro."
                >
                  <span>System motion</span>
                </button>
              )}
              <button
                type="button"
                className="motion-toggle"
                onClick={toggleMotion}
                aria-label={paused ? "Play ambient animation" : "Pause ambient animation"}
              >
                {paused ? <Play size={13} /> : <Pause size={13} />}
                <span>{paused ? "Play" : "Pause"}</span>
              </button>
            </div>
          </div>
        </section>

        {/* ACT 2: ABOUT */}
        <section id="about" className="about section-shell">
          <span className="section-watermark" aria-hidden="true">INTELLIGENCE</span>
          <div className="section-kicker">
            <span>01 / A little about me</span>
            <span>Curiosity → engineering</span>
          </div>
          <div className="about-story">
            <div className="about-heading">
              <h2>
                <Heading>Complex ideas.</Heading>
                <Heading><span className="muted about-statement">Intelligent</span></Heading>
                <Heading><span className="violet">systems.</span></Heading>
              </h2>
              <div className="small-orbit" aria-hidden="true">
                <i />
                <i />
                <span>NB</span>
              </div>
            </div>
            <div className="about-content">
              <p className="large-copy">
                I work at the intersection of <em>data, intelligence,</em> and the practical software we can build with them.
              </p>
              <p>
                I’m Nikhil Biju, a B.Tech graduate in Artificial Intelligence and Data Science with hands-on experience
                building Python-based AI/ML projects across machine learning, computer vision, NLP, and backend engineering.
              </p>
              <div className="about-highlights">
                <div className="highlight-row">
                  <span className="eyebrow">Focus</span>
                  <p>ML workflows · Computer Vision · Generative AI · Flask &amp; Next.js</p>
                </div>
                <div className="highlight-row">
                  <span className="eyebrow">Internship</span>
                  <p>Python Development Intern · Ociuz Infotech, Thrissur (Jul–Aug 2023)</p>
                </div>
                <div className="highlight-row">
                  <span className="eyebrow">Recognition</span>
                  <p>Runner-Up, Srishti 2025 National Technical Exhibition · Best Mini Project Award</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ACT 3: ACADEMIC JOURNEY */}
        <EducationTimeline headingLine={(children) => <Heading>{children}</Heading>} />

        {/* ACT 4: EXPERTISE + INTERACTIVE NEURAL TOPOLOGY */}
        <section id="expertise" className="expertise section-shell">
          <span className="section-watermark" aria-hidden="true">TOPOLOGY</span>
          <span id="skills" className="anchor-alias" />
          <span id="capabilities" className="anchor-alias" />
          <div className="section-kicker">
            <span>03 / What I work with</span>
            <span>Select a discipline to transform the network</span>
          </div>
          <div className="expertise-heading">
            <h2>
              <Heading>Different disciplines.</Heading>
              <Heading><span className="muted">One connected network.</span></Heading>
            </h2>
          </div>
          <div className="expertise-layout">
            <div className="expertise-visual">
              <NeuralTopology activeIndex={capability} />
            </div>
            <div className="expertise-list">
              {EXPERTISE.map((item, i) => (
                <div className={`capability${capability === i ? " selected" : ""}`} key={item.title}>
                  <button
                    type="button"
                    aria-expanded={capability === i}
                    aria-controls={`capability-${i}`}
                    onClick={() => selectCapability(i)}
                  >
                    <span className="cap-number">0{i + 1}</span>
                    <span>{item.title}</span>
                    {capability === i ? <Minus size={20} /> : <Plus size={20} />}
                  </button>
                  <div className="capability-body" id={`capability-${i}`} hidden={capability !== i}>
                    <p>{item.description}</p>
                    <span>{item.tools}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ACT 5: IMMERSIVE PINNED HORIZONTAL PROJECT STAGE */}
        <section id="projects" className="projects">
          <span className="section-watermark" aria-hidden="true">SYSTEMS</span>
          <div className="section-shell projects-intro-shell">
            <div className="section-kicker">
              <span>04 / Selected work</span>
              <span>Scroll horizontally through the showcase</span>
            </div>
            <div className="projects-heading">
              <h2>
                <Heading>Built with purpose.</Heading>
                <Heading><span className="muted">Driven by curiosity.</span></Heading>
              </h2>
              <p>
                Flagship AI, computer vision, sustainability,
                <br className="desktop-br" /> and industrial monitoring systems.
              </p>
            </div>
          </div>

          <div className="projects-stage">
            <div className="projects-track">
              {showcaseProjects.map((item) => (
                <article className="project-slide" key={item.id}>
                  <span className="slide-giant-num" aria-hidden="true">{item.number}</span>
                  <div className="slide-inner">
                    <button
                      type="button"
                      className="art-button"
                      data-cursor="OPEN"
                      aria-label={`Explore ${item.subtitle || item.displayTitle}`}
                      onClick={(event) => openProject(item, event.currentTarget)}
                    >
                      <ProjectVisual project={item} />
                      <span className="project-open" aria-hidden="true">
                        <ArrowUpRight size={22} />
                      </span>
                    </button>

                    <div className="project-info">
                      <span className="project-number">{item.number} /</span>
                      <div>
                        <span className="eyebrow">{item.category}</span>
                        <h3>{item.displayTitle}</h3>
                        {item.subtitle && <p className="project-subtitle">{item.subtitle}</p>}
                        <p className="project-desc">{item.shortDesc}</p>
                        {item.achievement && (
                          <span className="award">
                            ✦ {item.visualKind === "ecodrive" ? "National runner-up · Srishti 2025" : item.achievement}
                          </span>
                        )}
                        {item.outcome && (
                          <div className="project-outcome-inline">
                            <span className="outcome-label">Outcome</span>
                            <p>{item.outcome}</p>
                          </div>
                        )}
                        <div className="project-tech">{item.tech.slice(0, 4).join(" / ")}</div>
                        <div className="project-actions">
                          <button
                            type="button"
                            className="text-link"
                            onClick={(event) => openProject(item, event.currentTarget)}
                          >
                            Inspect architecture <ArrowUpRight size={17} />
                          </button>
                          {item.githubUrl && (
                            <a
                              className="project-repo-link"
                              href={item.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`View ${item.displayTitle} repository on GitHub`}
                            >
                              GitHub <ArrowUpRight size={15} />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="stage-progress-wrap">
              <span className="stage-counter" aria-hidden="true">01 / 04</span>
              <div className="stage-progress-bar" aria-hidden="true">
                <div className="stage-progress-fill" />
              </div>
              <div className="stage-slide-jumps" role="group" aria-label="Jump to flagship project">
                {showcaseProjects.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    className="stage-jump-btn"
                    onClick={() => jumpToSlide(idx)}
                    aria-label={`Jump to ${item.displayTitle}`}
                  >
                    {item.number}
                  </button>
                ))}
              </div>
              <span className="stage-hint" aria-hidden="true">SCROLL TO TRAVERSE →</span>
            </div>
          </div>

          <div className="section-shell archive-shell">
            <div className="archive">
              <div className="archive-top">
                <h3>More explorations</h3>
                <span>Verified builds &amp; research</span>
              </div>
              {archiveProjects.map((item) => (
                <div key={item.id} className="archive-item">
                  <button
                    type="button"
                    data-cursor="OPEN"
                    onClick={(event) => openProject(item, event.currentTarget)}
                    className="archive-row"
                  >
                    <span className="archive-number">{item.number}</span>
                    <span className="archive-title-group">
                      <span className="archive-title">{item.displayTitle}</span>
                      {item.outcomeShort && (
                        <span className="archive-outcome-note">{item.outcomeShort}</span>
                      )}
                    </span>
                    <small>{item.category}</small>
                    <ArrowUpRight size={20} aria-hidden="true" />
                  </button>
                  {item.githubUrl && (
                    <a
                      className="archive-repo-link"
                      href={item.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${item.displayTitle} repository on GitHub`}
                    >
                      <span>GitHub</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ACT 6: CONTACT (Converging centerpiece finale) */}
        <section id="contact" className="contact section-shell">
          <div className="contact-glow" aria-hidden="true" />
          <div className="section-kicker">
            <span>05 / Start a conversation</span>
            <span className="availability">
              <i aria-hidden="true" /> Open to opportunities
            </span>
          </div>
          <h2>
            <span className="line-mask contact-line-1">
              <span>Have something</span>
            </span>
            <span className="line-mask contact-line-2">
              <span className="contact-outline">in mind?</span>
            </span>
          </h2>
          <div className="contact-bottom">
            <div className="contact-copy-col">
              <p className="contact-desc">
                Whether it&apos;s a project, an opportunity, or just a conversation about AI, I&apos;d love to hear from you.
              </p>
              <div className="contact-meta-links">
                <a href="https://github.com/nichol8s" target="_blank" rel="noreferrer" className="contact-social-pill">
                  GitHub <ArrowUpRight size={14} />
                </a>
                <a href="https://www.linkedin.com/in/nikhilbiju08" target="_blank" rel="noreferrer" className="contact-social-pill">
                  LinkedIn <ArrowUpRight size={14} />
                </a>
                <a href="/resume.pdf" target="_blank" rel="noreferrer" className="contact-social-pill">
                  Résumé <ArrowUpRight size={14} />
                </a>
              </div>
            </div>
            <div className="contact-cta-panel">
              <Magnetic strength={0.22}>
                <a
                  className="button primary contact-cta-btn"
                  href="mailto:nikhil080305@gmail.com"
                  aria-label="Send an email to nikhil080305@gmail.com using your default mail app"
                  data-cursor="EMAIL"
                >
                  <span>Send me an email</span>
                  <ArrowUpRight size={19} aria-hidden="true" />
                </a>
              </Magnetic>
              <p className="contact-fallback-note">
                Opens your default mail app — or copy the address below.
              </p>
              <div className="contact-direct-meta">
                <a className="contact-direct-address" href="mailto:nikhil080305@gmail.com">
                  nikhil080305@gmail.com
                </a>
                <button type="button" className="copy-email" onClick={copyEmail}>
                  {copied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
                  <span>{copied ? "Copied" : "Copy email"}</span>
                </button>
              </div>
              <div className="contact-secondary-links">
                <a className="contact-phone-link" href="tel:+918891941923">
                  +91 8891941923 <ArrowUpRight size={14} aria-hidden="true" />
                </a>
                <a
                  className="contact-gmail-link"
                  href="https://mail.google.com/mail/?view=cm&fs=1&to=nikhil080305@gmail.com"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open in Gmail <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <a href="#home" className="footer-name">
          Nikhil Biju
          <span>AI &amp; Data Science Graduate &amp; Engineer</span>
        </a>
        <span>© 2026 Nikhil Biju · Thrissur, India</span>
        <a href="#home">Back to top <ArrowUp size={16} /></a>
      </footer>

      {/* IMMERSIVE CASE-STUDY DIALOG */}
      <dialog
        ref={dialog}
        className={`project-dialog${closing ? " is-closing" : ""}`}
        aria-labelledby="dialog-title"
        onCancel={(event) => {
          event.preventDefault();
          requestCloseProject();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) requestCloseProject();
        }}
      >
        {project && (
          <div className="dialog-content">
            <button
              type="button"
              className="dialog-close"
              onClick={requestCloseProject}
              aria-label="Close project"
            >
              <X size={20} />
            </button>
            <span className="eyebrow">{project.number} / {project.category}</span>
            <h2 id="dialog-title">{project.displayTitle}</h2>
            {project.subtitle && <p className="dialog-subtitle">{project.subtitle}</p>}
            {project.achievement && <p className="award">✦ {project.achievement}</p>}
            <p className="dialog-intro">{project.shortDesc}</p>
            {project.statusNote && <p className="dialog-status-note">{project.statusNote}</p>}
            {project.githubUrl && project.repoName && (
              <div className="dialog-repo-meta">
                <span>Repository</span>
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${project.repoName} repository on GitHub`}
                >
                  nichol8s/{project.repoName} <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </div>
            )}

            <div className="dialog-visual">
              <ProjectVisual project={project} compact />
            </div>

            {project.problem && (
              <div className="dialog-grid">
                <div>
                  <h3>Problem</h3>
                  <p>{project.problem}</p>
                </div>
                <div>
                  <h3>Implementation</h3>
                  <p>{project.implementation}</p>
                </div>
              </div>
            )}

            {!project.problem && <p>{project.longDesc}</p>}

            {project.outcome && (
              <div className="dialog-outcome">
                <h3>Outcome</h3>
                <p>{project.outcome}</p>
              </div>
            )}

            {project.architectureFlow && project.architectureFlow.length > 0 && (
              <div className="dialog-arch-section">
                <h3>System architecture flow</h3>
                <ol className="arch-flow-grid">
                  {project.architectureFlow.map((stage, idx) => (
                    <li key={stage.step} className="arch-flow-step">
                      <span className="arch-flow-num">0{idx + 1}</span>
                      <strong>{stage.step}</strong>
                      <p>{stage.detail}</p>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {project.features.length > 0 && (
              <>
                <h3>Implemented capabilities</h3>
                <ul>
                  {project.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
              </>
            )}

            {project.challenges && project.challenges.length > 0 && (
              <div className="dialog-challenges-section">
                <h3>Engineering challenges &amp; solutions</h3>
                <div className="challenge-grid">
                  {project.challenges.map((item) => (
                    <div key={item.challenge} className="challenge-card">
                      <span className="challenge-label">Challenge</span>
                      <strong>{item.challenge}</strong>
                      <span className="challenge-label is-solution">Solution</span>
                      <p>{item.solution}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {project.roadmap && project.roadmap.length > 0 && (
              <div className="dialog-roadmap-section">
                <h3>Planned / future development</h3>
                <ul className="roadmap-list">
                  {project.roadmap.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {project.tech.length > 0 && (
              <>
                <h3>Technology stack</h3>
                <div className="dialog-tech-list">
                  {project.tech.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
              </>
            )}

            {project.githubUrl && (
              <a className="button primary" href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                View on GitHub <ArrowUpRight size={18} />
              </a>
            )}
          </div>
        )}
      </dialog>
    </div>
  );
}
