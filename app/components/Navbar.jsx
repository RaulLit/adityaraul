"use client";

import { useState, useEffect } from "react";
import { RiArrowRightUpLine, RiCloseLine, RiMenuLine } from "@remixicon/react";
import { SITE } from "@/lib/portfolio-data";

const NAV_LINKS = [
  { label: "Work", href: "#work" },
  { label: "Capabilities", href: "#capabilities" },
  { label: "About", href: "#about" },
  { label: "Photography", href: "#photography" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    if (menuOpen) {
      window.Motion?.stop?.();
      window.addEventListener("keydown", onKeyDown);
      document.body.style.overflow = "hidden";
    } else {
      window.Motion?.start?.();
      document.body.style.overflow = "";
    }
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const handleNav = (e, href) => {
    e.preventDefault();
    setMenuOpen(false);
    const el = document.querySelector(href);
    if (!el) return;
    if (window.Motion?.scrollTo) {
      window.Motion.scrollTo(el);
    } else {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      <header
        data-header
        className="site-header fixed top-0 left-0 right-0 z-40 flex items-center"
      >
        <div className="shell flex items-center justify-between gap-6">
          <a
            href="#home"
            onClick={(e) => handleNav(e, "#home")}
            className="text-[0.95rem] font-medium tracking-[-0.02em] text-[var(--ink)] whitespace-nowrap"
          >
            {SITE.name}
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-8 text-[0.875rem] text-[var(--muted)]"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleNav(e, link.href)}
                className="m-link m-link--quiet hover:text-[var(--ink)] focus-visible:text-[var(--ink)] transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-6">
            <a
              href={SITE.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="m-link m-link--quiet inline-flex items-center gap-1 text-[0.875rem] text-[var(--muted)] hover:text-[var(--ink)]"
            >
              Resume
              <RiArrowRightUpLine size={14} aria-hidden="true" />
            </a>
            <a
              href="#contact"
              onClick={(e) => handleNav(e, "#contact")}
              className="m-btn btn-outline !min-h-[38px] !px-4 !text-[0.85rem]"
            >
              <span className="m-btn__label" data-label="Contact">
                Contact
              </span>
            </a>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={menuOpen}
            className="md:hidden inline-flex h-11 w-11 items-center justify-center text-[var(--ink)] -mr-2"
          >
            <RiMenuLine size={22} />
          </button>
        </div>
      </header>

      {/* Mobile full-screen editorial menu */}
      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          className="modal-backdrop fixed inset-0 z-50 flex flex-col justify-between bg-[#071324] text-[#edf3fb] px-6 py-5"
        >
          <div className="flex items-center justify-between h-[var(--header-h)] -mt-5">
            <span className="text-[0.95rem] font-medium tracking-[-0.02em]">
              {SITE.name}
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close navigation menu"
              className="inline-flex h-11 w-11 items-center justify-center -mr-2 text-[#edf3fb]"
            >
              <RiCloseLine size={24} />
            </button>
          </div>

          <nav className="flex flex-col gap-2" aria-label="Mobile navigation">
            {[...NAV_LINKS, { label: "Contact", href: "#contact" }].map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleNav(e, link.href)}
                className="font-display text-[2.75rem] leading-[1.1] tracking-[-0.03em] py-2 border-b border-white/10 text-[#edf3fb] hover:text-[#64dfd2] transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center justify-between text-xs font-mono-meta text-[#92a7c4] pt-6">
            <a
              href={SITE.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#edf3fb]"
            >
              Resume PDF
              <RiArrowRightUpLine size={14} />
            </a>
            <span>{SITE.coordinates}</span>
          </div>
        </div>
      )}
    </>
  );
}
