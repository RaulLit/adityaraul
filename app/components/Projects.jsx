"use client";

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import {
  RiArrowLeftLine,
  RiArrowRightLine,
  RiArrowRightUpLine,
  RiCloseLine,
  RiGithubLine,
  RiShieldKeyholeLine,
  RiDatabase2Line,
  RiCheckDoubleLine,
  RiWindowLine,
} from "@remixicon/react";
import { PROJECTS } from "@/lib/portfolio-data";

const SSO_STEPS = [
  {
    id: "request",
    step: "01",
    label: "App Request",
    icon: RiWindowLine,
    title: "Connected app delegates authentication",
    detail:
      "When a student opens Hubbie Chat, Arena, or the Blog without an active session, the app redirects cleanly to the central SSO gateway with a return target.",
  },
  {
    id: "verify",
    step: "02",
    label: "Identity Verify",
    icon: RiShieldKeyholeLine,
    title: "Single credential check against MongoDB & Firebase",
    detail:
      "The gateway validates identity once against durable user records so separate subdomains never store duplicated password logic or separate auth flows.",
  },
  {
    id: "session",
    step: "03",
    label: "Redis Session",
    icon: RiDatabase2Line,
    title: "Low-latency session state stored in Redis",
    detail:
      "An active session token is indexed in Redis inside Dockerized services, giving every downstream app fast validation and immediate revocation.",
  },
  {
    id: "access",
    step: "04",
    label: "Verified Access",
    icon: RiCheckDoubleLine,
    title: "Seamless entry across LastBenchScholar",
    detail:
      "The user lands straight back in their destination app signed in—and switches across sibling products in the ecosystem without re-authenticating.",
  },
];

export default function Projects() {
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [activeFlow, setActiveFlow] = useState(0);
  const [mounted, setMounted] = useState(false);
  const triggerRefs = useRef([]);

  useEffect(() => {
    setMounted(true);
  }, []);

  const selectedProject = selectedIndex !== null ? PROJECTS[selectedIndex] : null;
  const flagshipLbs = PROJECTS[0];
  const flagshipSso = PROJECTS[1];
  const archiveProjects = PROJECTS.slice(2);
  const CurrentFlowIcon = SSO_STEPS[activeFlow].icon;

  useEffect(() => {
    if (selectedIndex === null) return;
    window.Motion?.stop?.();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e) => {
      if (e.key === "Escape") closeModal();
      if (e.key === "ArrowRight") {
        setSelectedIndex((prev) => (prev + 1) % PROJECTS.length);
      }
      if (e.key === "ArrowLeft") {
        setSelectedIndex((prev) => (prev - 1 + PROJECTS.length) % PROJECTS.length);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      window.Motion?.start?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedIndex]);

  const closeModal = () => {
    const returnIdx = selectedIndex;
    setSelectedIndex(null);
    if (returnIdx !== null) {
      requestAnimationFrame(() => triggerRefs.current[returnIdx]?.focus());
    }
  };

  return (
    <section id="work" className="py-[var(--section-pad)] relative">
      <div className="shell">
        {/* Section header floating serenely over Blue Hour ridge */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-14 lg:mb-20">
          <div className="lg:col-span-7">
            <p className="font-mono-meta text-[0.72rem] uppercase tracking-[0.14em] text-[var(--accent)] mb-3 sky-text">
              Flagship & Shipped Systems
            </p>
            <h2
              data-split
              className="font-display font-light text-[clamp(2.8rem,5.4vw,4.75rem)] leading-[1.0] tracking-[-0.03em] text-[var(--ink)] sky-text"
            >
              Selected Work
            </h2>
          </div>
          <p className="lg:col-span-5 text-[1rem] leading-[1.65] text-[#d2dced] max-w-[34rem] lg:justify-self-end sky-text">
            Production platforms, centralized authentication architecture, and
            independent experiments built across the LastBenchScholar ecosystem.
          </p>
        </div>

        {/* Flagship 01: LastBenchScholar */}
        <article className="alto-panel alto-panel-interactive p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center mb-10">
          <div className="lg:col-span-7">
            <button
              type="button"
              ref={(el) => {
                triggerRefs.current[0] = el;
              }}
              data-cursor="Open case"
              onClick={() => setSelectedIndex(0)}
              className="block w-full text-left border border-[var(--line)] bg-[#091224] overflow-clip cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
            >
              <div className="relative w-full aspect-[16/9]">
                <Image
                  src={flagshipLbs.image}
                  alt="LastBenchScholar platform interface"
                  fill
                  sizes="(max-width: 1024px) 100vw, 55vw"
                  className="work-card-img object-contain"
                />
              </div>
            </button>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="flex items-center justify-between font-mono-meta text-[0.72rem] uppercase tracking-[0.08em]">
              <span className="text-[var(--accent)]">{flagshipLbs.category}</span>
              <span className="text-[var(--muted)]">{flagshipLbs.index}</span>
            </div>
            <h3 className="font-display font-light text-[clamp(2rem,3.4vw,2.85rem)] leading-[1.06] tracking-[-0.025em] text-[var(--ink)]">
              {flagshipLbs.title}
            </h3>
            <p className="text-[0.98rem] leading-[1.66] text-[var(--muted)]">
              {flagshipLbs.summary}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {flagshipLbs.tech.map((t) => (
                <span
                  key={t}
                  className="px-2.5 py-1 border border-[var(--line)] bg-[#071022]/65 font-mono-meta text-[0.72rem] text-[var(--ink)]/92"
                >
                  {t}
                </span>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-5 pt-3">
              <button
                type="button"
                onClick={() => setSelectedIndex(0)}
                className="m-btn btn-primary"
              >
                <span className="m-btn__label" data-label="Read case study">
                  Read case study
                </span>
              </button>
              <a
                href={flagshipLbs.links.live}
                target="_blank"
                rel="noopener noreferrer"
                className="m-link inline-flex items-center gap-1.5 text-[0.9rem] text-[var(--ink)] hover:text-[var(--accent)] transition-colors"
              >
                <span>Live platform</span>
                <RiArrowRightUpLine size={15} aria-hidden="true" />
              </a>
            </div>
          </div>
        </article>

        {/* Flagship 02: Single Sign-On + Interactive Architecture Flow */}
        <article className="alto-panel alto-panel-interactive p-6 sm:p-8 lg:p-10 mb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-5">
              <div className="flex items-center justify-between font-mono-meta text-[0.72rem] uppercase tracking-[0.08em]">
                <span className="text-[var(--accent)]">{flagshipSso.category}</span>
                <span className="text-[var(--muted)]">{flagshipSso.index}</span>
              </div>
              <h3 className="font-display font-light text-[clamp(2rem,3.4vw,2.85rem)] leading-[1.06] tracking-[-0.025em] text-[var(--ink)]">
                {flagshipSso.title}
              </h3>
              <p className="text-[0.98rem] leading-[1.66] text-[var(--muted)]">
                {flagshipSso.summary}
              </p>

              <button
                type="button"
                ref={(el) => {
                  triggerRefs.current[1] = el;
                }}
                data-cursor="Open case"
                onClick={() => setSelectedIndex(1)}
                className="block w-full text-left border border-[var(--line)] bg-[#eae5dd] overflow-clip cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
              >
                <div className="relative w-full aspect-[16/9]">
                  <Image
                    src={flagshipSso.image}
                    alt="Single Sign-On portal screenshot"
                    fill
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="work-card-img object-contain"
                  />
                </div>
              </button>

              <div className="flex flex-wrap items-center gap-5 pt-1">
                <button
                  type="button"
                  onClick={() => setSelectedIndex(1)}
                  className="m-link text-[0.92rem] text-[var(--accent)] cursor-pointer"
                >
                  Open full case study
                </button>
                <a
                  href={flagshipSso.links.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="m-link inline-flex items-center gap-1.5 text-[0.92rem] text-[var(--ink)] hover:text-[var(--accent)] transition-colors"
                >
                  <span>Visit SSO</span>
                  <RiArrowRightUpLine size={15} aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Interactive 4-Step SSO Handshake Blueprint */}
            <div className="lg:col-span-7 bg-[#081226]/78 border border-[var(--line)] p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--line)]">
                <span className="font-mono-meta text-[0.7rem] uppercase tracking-[0.1em] text-[var(--muted)]">
                  Architecture Walkthrough
                </span>
                <span className="font-mono-meta text-[0.7rem] text-[var(--accent)]">
                  Node.js · Redis · MongoDB · Docker
                </span>
              </div>

              <div
                role="tablist"
                aria-label="SSO authentication handshake steps"
                className="grid grid-cols-2 sm:grid-cols-4 gap-2"
              >
                {SSO_STEPS.map((s, idx) => {
                  const isActive = idx === activeFlow;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveFlow(idx)}
                      className={`text-left px-3 py-3 border transition-colors cursor-pointer ${
                        isActive
                          ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink)]"
                          : "border-[var(--line)] bg-transparent text-[var(--muted)] hover:border-[var(--line-strong)] hover:text-[var(--ink)]"
                      }`}
                    >
                      <span
                        className={`block font-mono-meta text-[0.66rem] mb-1 ${
                          isActive ? "text-[var(--accent)]" : "text-[var(--muted)]"
                        }`}
                      >
                        {s.step}
                      </span>
                      <span className="block text-[0.8rem] font-medium leading-tight">
                        {s.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div
                role="tabpanel"
                className="p-5 sm:p-6 border border-[var(--line)] bg-[#0c1a36]/80 space-y-3 min-h-[155px]"
              >
                <div className="flex items-center gap-3 text-[var(--accent)]">
                  <CurrentFlowIcon size={20} aria-hidden="true" />
                  <span className="font-mono-meta text-[0.72rem] uppercase tracking-[0.08em]">
                    Step {SSO_STEPS[activeFlow].step} / 04
                  </span>
                </div>
                <h4 className="font-display text-[1.5rem] leading-[1.2] text-[var(--ink)]">
                  {SSO_STEPS[activeFlow].title}
                </h4>
                <p className="text-[0.94rem] leading-[1.65] text-[var(--muted)] max-w-[38rem]">
                  {SSO_STEPS[activeFlow].detail}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 font-mono-meta text-[0.7rem] text-[var(--muted)]">
                <span>Client App</span>
                <span className="text-[var(--accent)]">→</span>
                <span>SSO Gateway</span>
                <span className="text-[var(--accent)]">→</span>
                <span>Redis Session</span>
                <span className="text-[var(--accent)]">→</span>
                <span>Signed Access</span>
              </div>
            </div>
          </div>
        </article>

        {/* Shipped Works Grid (03–07): Balanced 2-up + 3-up editorial rhythm (zero orphan slot) */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-7">
          {archiveProjects.map((project, offset) => {
            const realIdx = offset + 2;
            const spanClass = offset < 2 ? "md:col-span-3" : "md:col-span-2";
            const imgFit =
              project.id === "mi-notez" ? "object-cover object-top" : "object-contain";
            return (
              <article
                key={project.id}
                className={`alto-panel alto-panel-interactive flex flex-col justify-between overflow-clip ${spanClass}`}
              >
                <div>
                  <button
                    type="button"
                    ref={(el) => {
                      triggerRefs.current[realIdx] = el;
                    }}
                    data-cursor="Open case"
                    onClick={() => setSelectedIndex(realIdx)}
                    className={`block w-full text-left border-b border-[var(--line)] overflow-clip cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)] ${
                      project.imageTone === "light" ? "bg-[#eae5dd]" : "bg-[#091224]"
                    }`}
                  >
                    <div className="relative w-full aspect-[16/10]">
                      <Image
                        src={project.image}
                        alt={`${project.title} preview`}
                        fill
                        sizes={
                          offset < 2
                            ? "(max-width: 768px) 100vw, 48vw"
                            : "(max-width: 768px) 100vw, 33vw"
                        }
                        className={`work-card-img ${imgFit}`}
                      />
                    </div>
                  </button>

                  <div className="p-6 space-y-3">
                    <div className="flex items-center justify-between font-mono-meta text-[0.68rem] uppercase tracking-[0.07em]">
                      <span className="text-[var(--accent)]">{project.category}</span>
                      <span className="text-[var(--muted)]">{project.index}</span>
                    </div>
                    <h3 className="font-display text-[1.6rem] leading-[1.15] tracking-[-0.02em] text-[var(--ink)]">
                      {project.title}
                    </h3>
                    <p className="text-[0.9rem] leading-[1.6] text-[var(--muted)]">
                      {project.summary}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-3 flex items-center justify-between gap-4 border-t border-[var(--line)]/60">
                  <button
                    type="button"
                    onClick={() => setSelectedIndex(realIdx)}
                    className="m-link text-[0.85rem] text-[var(--ink)] hover:text-[var(--accent)] transition-colors cursor-pointer"
                  >
                    Details
                  </button>
                  <div className="flex items-center gap-4 text-[var(--muted)]">
                    {project.links.code && (
                      <a
                        href={project.links.code}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${project.title} source code on GitHub`}
                        className="hover:text-[var(--accent)] transition-colors"
                      >
                        <RiGithubLine size={17} />
                      </a>
                    )}
                    <a
                      href={project.links.live}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${project.title} live`}
                      className="inline-flex items-center gap-1 font-mono-meta text-[0.7rem] uppercase tracking-[0.06em] hover:text-[var(--accent)] transition-colors"
                    >
                      <span>Live</span>
                      <RiArrowRightUpLine size={14} />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Case Study Monograph Modal rendered via portal */}
      {mounted &&
        selectedProject &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-study-title"
            className="modal-backdrop fixed inset-0 z-[100] flex items-center justify-center bg-[#040a16]/82 backdrop-blur-sm p-4 sm:p-8"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeModal();
            }}
          >
            <div className="modal-panel relative w-full max-w-4xl max-h-[90svh] overflow-y-auto bg-[#0b162d] text-[#f1f4f9] border border-[rgba(196,212,238,0.22)]">
              <div className="sticky top-0 z-10 flex items-center justify-between px-6 sm:px-8 py-4 bg-[#0b162d]/96 backdrop-blur-md border-b border-[rgba(196,212,238,0.16)]">
                <div className="font-mono-meta text-[0.72rem] uppercase tracking-[0.08em] text-[#b0bed6]">
                  Case {selectedProject.index} — {selectedProject.category}
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  aria-label="Close case study"
                  className="inline-flex h-10 w-10 items-center justify-center text-[#f1f4f9] hover:text-[#f0b36b] transition-colors cursor-pointer"
                >
                  <RiCloseLine size={22} />
                </button>
              </div>

              <div className="p-6 sm:p-10 space-y-8">
                <div className="space-y-3">
                  <h3
                    id="case-study-title"
                    className="font-display font-light text-[clamp(2.2rem,4.5vw,3.5rem)] leading-[1.02] tracking-[-0.03em]"
                  >
                    {selectedProject.title}
                  </h3>
                  <p className="font-mono-meta text-[0.75rem] uppercase tracking-[0.08em] text-[#f0b36b]">
                    {selectedProject.scope}
                  </p>
                </div>

                <div
                  className={`border border-[rgba(196,212,238,0.16)] overflow-clip ${
                    selectedProject.imageTone === "light" ? "bg-[#eae5dd]" : "bg-[#071022]"
                  }`}
                >
                  <div className="relative w-full aspect-[16/9]">
                    <Image
                      src={selectedProject.image}
                      alt={`${selectedProject.title} full interface screenshot`}
                      fill
                      priority
                      sizes="(max-width: 1024px) 92vw, 820px"
                      className="object-contain"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pt-2">
                  <div className="md:col-span-7 space-y-4">
                    <p className="text-[1.02rem] leading-[1.68] text-[#e1e8f5]">
                      {selectedProject.detail}
                    </p>
                    <ul className="space-y-2.5 pt-2">
                      {selectedProject.highlights.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-3 text-[0.9375rem] text-[#b0bed6]"
                        >
                          <span
                            className="mt-2 h-1.5 w-1.5 rounded-full bg-[#f0b36b] shrink-0"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="md:col-span-5 space-y-6 md:border-l md:border-[rgba(196,212,238,0.16)] md:pl-8">
                    <div>
                      <h4 className="font-mono-meta text-[0.7rem] uppercase tracking-[0.08em] text-[#b0bed6] mb-3">
                        Stack
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedProject.tech.map((t) => (
                          <span
                            key={t}
                            className="px-2.5 py-1 border border-[rgba(196,212,238,0.2)] font-mono-meta text-[0.72rem] text-[#f1f4f9]"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-col gap-3 pt-2">
                      <a
                        href={selectedProject.links.live}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="m-btn btn-primary w-full justify-center gap-2"
                      >
                        <span className="m-btn__label" data-label="Visit live project">
                          Visit live project
                        </span>
                        <RiArrowRightUpLine size={16} aria-hidden="true" />
                      </a>
                      {selectedProject.links.code && (
                        <a
                          href={selectedProject.links.code}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-[rgba(196,212,238,0.28)] px-5 text-[0.9rem] text-[#f1f4f9] hover:border-[#f0b36b] hover:text-[#f0b36b] transition-colors rounded-full"
                        >
                          <RiGithubLine size={17} aria-hidden="true" />
                          <span>Inspect source code</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-6 border-t border-[rgba(196,212,238,0.16)] font-mono-meta text-[0.72rem] uppercase tracking-[0.08em]">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedIndex(
                        (selectedIndex - 1 + PROJECTS.length) % PROJECTS.length
                      )
                    }
                    className="inline-flex items-center gap-2 text-[#b0bed6] hover:text-[#f1f4f9] transition-colors py-2 cursor-pointer"
                  >
                    <RiArrowLeftLine size={15} />
                    <span>Previous</span>
                  </button>
                  <span className="text-[#b0bed6]">
                    {selectedProject.index} / {String(PROJECTS.length).padStart(2, "0")}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedIndex((selectedIndex + 1) % PROJECTS.length)
                    }
                    className="inline-flex items-center gap-2 text-[#b0bed6] hover:text-[#f1f4f9] transition-colors py-2 cursor-pointer"
                  >
                    <span>Next</span>
                    <RiArrowRightLine size={15} />
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
