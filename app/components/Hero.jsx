"use client";

import { SITE } from "@/lib/portfolio-data";

export default function Hero() {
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
      className="relative min-h-[100svh] flex flex-col justify-center pt-[var(--header-h)] pb-12 overflow-x-clip"
      aria-label="Introduction overlooking a live 3D alpine landscape"
    >
      {/* Clean open panoramic Hero: zero bottom clutter, pure alpine sky & chalet */}
      <div className="shell">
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
    </section>
  );
}
