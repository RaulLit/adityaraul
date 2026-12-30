"use client";

import { RiArrowUpLine } from "@remixicon/react";
import { SITE } from "@/lib/portfolio-data";

export default function Footer() {
  const scrollToTop = (e) => {
    e.preventDefault();
    if (window.Motion?.scrollTo) window.Motion.scrollTo(0);
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="border-t border-[rgba(196,212,238,0.16)] py-8">
      <div className="shell flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono-meta text-[0.72rem] uppercase tracking-[0.07em] text-[#b0bed6]">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <span className="text-[#f1f4f9]">{SITE.name}</span>
          <span>© {new Date().getFullYear()}</span>
          <span>{SITE.coordinates}</span>
        </div>

        <a
          href="#home"
          onClick={scrollToTop}
          className="inline-flex items-center gap-1.5 text-[#f1f4f9] hover:text-[#f0b36b] transition-colors"
        >
          <span>Back to top</span>
          <RiArrowUpLine size={14} aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
}
