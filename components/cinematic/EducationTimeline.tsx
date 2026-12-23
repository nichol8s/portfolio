"use client";

import { useState } from "react";
import { Plus, Minus } from "lucide-react";
import { EDUCATION, CERTIFICATIONS } from "./projects";

type EducationTimelineProps = {
  headingLine: (children: React.ReactNode) => React.ReactNode;
};

/**
 * Restored & enhanced interactive Academic Journey section.
 * Features a scroll-driven glowing spine (driven by ScrollTrigger in useChoreography),
 * alternating editorial desktop layout, verified internship milestone,
 * and expandable milestone context without clutter.
 */
export default function EducationTimeline({ headingLine }: EducationTimelineProps) {
  const [expanded, setExpanded] = useState<string | null>("btech");

  return (
    <section id="education" className="education-section section-shell" aria-label="Academic journey">
      <div className="section-kicker">
        <span>02 / Academic journey</span>
        <span>Foundation → applied intelligence</span>
      </div>

      <div className="education-heading">
        <h2>
          {headingLine(<>Learning with <span className="muted">rigor.</span></>)}
          {headingLine(<><span className="violet">Building</span> in practice.</>)}
        </h2>
        <p>
          Verified academic milestones and hands-on training across computer science,
          artificial intelligence, and applied data analytics.
        </p>
      </div>

      <div className="timeline-track">
        <div className="timeline-rail" aria-hidden="true">
          <div className="timeline-progress" />
          <div className="timeline-pulse" />
        </div>

        <ol className="timeline-list">
          {EDUCATION.map((item, idx) => {
            const isOpen = expanded === item.id;
            const isEven = idx % 2 === 0;
            return (
              <li
                key={item.id}
                className={`timeline-item${isEven ? " is-right" : " is-left"}${item.status === "current" ? " is-current" : ""}${isOpen ? " is-open" : ""}`}
              >
                <div className="timeline-node" aria-hidden="true">
                  <span className="timeline-node-ring" />
                  <span className="timeline-node-core" />
                </div>

                <div className="timeline-date">
                  <span className="timeline-phase">{item.phase}</span>
                  <span className="timeline-period">
                    {item.status === "current" && <i className="status-dot" aria-hidden="true" />}
                    {item.period}
                  </span>
                  <span className="timeline-location">{item.location}</span>
                </div>

                <article className="timeline-card">
                  <button
                    type="button"
                    className="timeline-card-trigger"
                    aria-expanded={isOpen}
                    aria-controls={`edu-detail-${item.id}`}
                    onClick={() => setExpanded(isOpen ? null : item.id)}
                  >
                    <div>
                      <span className="eyebrow">{item.subtitle}</span>
                      <h3>{item.title}</h3>
                      <p className="timeline-institution">{item.institution}</p>
                    </div>
                    <span className="timeline-toggle" aria-hidden="true">
                      {isOpen ? <Minus size={18} /> : <Plus size={18} />}
                    </span>
                  </button>

                  <div className="timeline-chips" aria-label="Focus areas">
                    {item.highlights.map((chip) => (
                      <span key={chip}>{chip}</span>
                    ))}
                  </div>

                  <div id={`edu-detail-${item.id}`} className="timeline-detail" hidden={!isOpen}>
                    <p>{item.detail}</p>
                    {item.subMilestone && (
                      <div className="timeline-submilestone">
                        <div className="submilestone-head">
                          <span className="eyebrow">Experience milestone</span>
                          <span>{item.subMilestone.period}</span>
                        </div>
                        <h4>{item.subMilestone.role}</h4>
                        <p className="submilestone-org">{item.subMilestone.org}</p>
                        <p>{item.subMilestone.detail}</p>
                      </div>
                    )}
                  </div>
                </article>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="cert-strip" aria-label="Certifications">
        <div className="cert-head">
          <span className="eyebrow">Verified certifications</span>
          <span>Continuous learning</span>
        </div>
        <div className="cert-grid">
          {CERTIFICATIONS.map((cert) => (
            <div key={cert.title} className="cert-item">
              <h4>{cert.title}</h4>
              <span>{cert.issuer}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
