"use client";

import {
  RiArrowDownLine,
  RiPauseLine,
  RiPlayLine,
} from "@remixicon/react";
import { SITE } from "@/lib/portfolio-data";
import { useAlto } from "./AltoContext";

const MOODS = [
  { id: "journey", label: "Journey" },
  { id: "twilight", label: "Twilight" },
  { id: "alpenglow", label: "Alpenglow" },
  { id: "midnight", label: "Midnight" },
];

export default function Hero() {
  const { mood, setMood, paused, setPaused } = useAlto();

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
      className="relative min-h-[100svh] flex flex-col justify-between pt-[calc(var(--header-h)+2.5rem)] pb-8 overflow-x-clip"
      aria-label="Introduction overlooking a live 3D alpine landscape"
    >
      {/* Open panoramic layout: left editorial column, right open vista revealing chalet, bunting, moon & peaks */}
      <div className="shell flex-1 flex flex-col justify-center py-8 lg:py-0">
        <div className="max-w-[38rem]" data-hero-text>
          <p className="font-mono-meta text-[0.72rem] uppercase tracking-[0.16em] text-[var(--accent)] mb-5 sky-text">
            Full-Stack Developer · SSO Architect
          </p>

          <h1 className="font-display font-light text-[clamp(3.75rem,9vw,8rem)] leading-[0.92] tracking-[-0.038em] text-[var(--ink)] [text-wrap:balance] sky-text">
            Aditya Raul
          </h1>

          <p className="mt-6 max-w-[32rem] text-[clamp(1.0625rem,1.45vw,1.22rem)] leading-[1.6] text-[#dce4f2] sky-text">
            Designing calm, reliable web platforms and centralized Single
            Sign-On systems. Founder of LastBenchScholar, based in Navi Mumbai.
          </p>

          <div className="flex flex-wrap items-center gap-6 pt-9">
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
              className="m-link text-[0.95rem] text-[var(--ink)] hover:text-[var(--accent)] transition-colors sky-text"
            >
              Start a conversation
            </a>
          </div>
        </div>
      </div>

      {/* Bottom alpine horizon bar: coordinates, Sky Mood selector, Pause ambient motion, scroll cue */}
      <div className="shell relative z-10 pt-6">
        <div className="hairline-t pt-5 flex flex-col md:flex-row md:items-center justify-between gap-4 font-mono-meta text-[0.7rem] uppercase tracking-[0.08em]">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[#d2dced] sky-text">
            <span>{SITE.location}</span>
            <span className="hidden sm:inline text-[var(--line-strong)]" aria-hidden="true">
              /
            </span>
            <span>{SITE.coordinates}</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Accessible Sky Time-of-Day Mood Control */}
            <div
              role="group"
              aria-label="Sky atmosphere mood"
              className="inline-flex items-center p-1 rounded-full bg-[#071124]/65 border border-[var(--line-strong)] backdrop-blur-md"
            >
              {MOODS.map((m) => {
                const active = mood === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMood(m.id)}
                    aria-pressed={active}
                    className={`px-2 sm:px-3 py-1.5 min-h-[30px] rounded-full text-[0.6rem] sm:text-[0.66rem] uppercase tracking-[0.06em] sm:tracking-[0.08em] transition-colors cursor-pointer ${
                      active
                        ? "bg-[var(--accent)] text-[var(--accent-ink)] font-medium"
                        : "text-[#c8d4e8] hover:text-[var(--ink)]"
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>

            {/* Required ambient motion pause/play control */}
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-pressed={paused}
              aria-label={paused ? "Resume background motion" : "Pause background motion"}
              title={paused ? "Resume scene motion" : "Pause scene motion"}
              className="inline-flex items-center justify-center w-9 h-9 shrink-0 rounded-full bg-[#071124]/65 border border-[var(--line-strong)] backdrop-blur-md text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
            >
              {paused ? <RiPlayLine size={15} /> : <RiPauseLine size={15} />}
            </button>

            <a
              href="#work"
              onClick={(e) => scrollTo(e, "#work")}
              className="hidden sm:inline-flex items-center gap-1.5 pl-2 text-[var(--ink)] hover:text-[var(--accent)] transition-colors sky-text"
            >
              <span>Descend</span>
              <RiArrowDownLine size={14} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
