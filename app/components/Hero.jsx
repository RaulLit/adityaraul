"use client";

import { useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { RiArrowDownLine, RiStackLine } from "@remixicon/react";
import { SITE } from "@/lib/portfolio-data";

const HeroScene3D = dynamic(() => import("./HeroScene3D"), {
  ssr: false,
});

export default function Hero() {
  const [exploded, setExploded] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  const scrollTo = (e, selector) => {
    e.preventDefault();
    const el = document.querySelector(selector);
    if (!el) return;
    if (window.Motion?.scrollTo) window.Motion.scrollTo(el);
    else el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="home"
      className="hero-navy-ground relative min-h-[100svh] flex flex-col justify-between pt-[calc(var(--header-h)+1.5rem)] pb-8 overflow-x-clip"
      aria-label="Introduction and interactive 3D optical identity sculpture"
    >
      <div className="shell flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center py-8 lg:py-0">
        {/* Left editorial typography — painted immediately from frame one */}
        <div className="lg:col-span-6 xl:col-span-6 relative z-10 flex flex-col gap-6 lg:gap-8">
          <div data-hero-text>
            <p className="font-mono-meta text-[0.72rem] uppercase tracking-[0.14em] text-[var(--accent)] mb-5">
              Full-Stack Developer · SSO Architect
            </p>
            <h1 className="font-display font-light text-[clamp(3.6rem,8.4vw,7.75rem)] leading-[0.94] tracking-[-0.035em] text-[var(--ink)] [text-wrap:balance]">
              Aditya Raul
            </h1>
            <p className="mt-6 max-w-[33rem] text-[clamp(1.0625rem,1.5vw,1.25rem)] leading-[1.58] text-[var(--muted)]">
              Architecting reliable web platforms, Single Sign-On systems, and
              thoughtful visual experiences. Founder of LastBenchScholar, based
              in Navi Mumbai.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 pt-2">
            <a
              href="#work"
              data-magnetic="0.2"
              onClick={(e) => scrollTo(e, "#work")}
              className="m-btn btn-primary"
            >
              <span className="m-btn__label" data-label="Explore selected work">
                Explore selected work
              </span>
            </a>
            <a
              href="#contact"
              onClick={(e) => scrollTo(e, "#contact")}
              className="m-link text-[0.95rem] text-[var(--ink)] hover:text-[var(--accent)] transition-colors"
            >
              Start a conversation
            </a>
          </div>
        </div>

        {/* Right stage: interactive 3D Optical Identity Monolith */}
        <div className="lg:col-span-6 xl:col-span-6 relative flex flex-col items-center justify-center">
          <div className="relative w-full h-[360px] sm:h-[460px] lg:h-[600px]">
            <HeroScene3D exploded={exploded} onReady={handleSceneReady} />
          </div>

          {/* Explicit keyboard-accessible hardware inspection control */}
          <div className="flex items-center justify-between w-full max-w-[26rem] lg:max-w-[30rem] px-1 -mt-2 relative z-10">
            <span className="font-mono-meta text-[0.68rem] uppercase tracking-[0.08em] text-[var(--muted)]">
              {sceneReady ? "Move pointer to orient" : "Identity · Aperture"}
            </span>
            <button
              type="button"
              onClick={() => setExploded((v) => !v)}
              aria-pressed={exploded}
              className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[38px] rounded-full border border-[var(--line-strong)] bg-[var(--surface)]/75 text-[0.72rem] font-mono-meta uppercase tracking-[0.07em] text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
            >
              <RiStackLine size={14} aria-hidden="true" />
              <span>{exploded ? "Assemble layers" : "Explode layers"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Calm architectural metadata bar */}
      <div className="shell relative z-10 pt-4">
        <div className="hairline-t pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-mono-meta text-[0.72rem] uppercase tracking-[0.08em] text-[var(--muted)]">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
            <span>{SITE.location}</span>
            <span className="hidden sm:inline text-[var(--line-strong)]" aria-hidden="true">
              /
            </span>
            <span>{SITE.coordinates}</span>
          </div>
          <a
            href="#work"
            onClick={(e) => scrollTo(e, "#work")}
            className="inline-flex items-center gap-2 text-[var(--ink)] hover:text-[var(--accent)] transition-colors w-fit"
          >
            <span>Scroll to work</span>
            <RiArrowDownLine size={14} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
