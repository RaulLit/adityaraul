"use client";

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import {
  RiArrowLeftLine,
  RiArrowRightLine,
  RiArrowRightUpLine,
  RiCloseLine,
} from "@remixicon/react";
import { PHOTOGRAPHS, SHUTTER_PHOTO, SITE } from "@/lib/portfolio-data";

export default function Photography() {
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [mounted, setMounted] = useState(false);
  const plateRefs = useRef([]);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Exclude plate 09 (window_droplets) from duplicate card if shown in shutter,
  // or keep the 8 distinct color plates cleanly arranged in an asymmetric contact sheet.
  const galleryPlates = PHOTOGRAPHS.filter((p) => p.src !== SHUTTER_PHOTO.src);
  const allPlates = [
    {
      src: SHUTTER_PHOTO.src,
      title: "Monsoon Glass",
      alt: SHUTTER_PHOTO.alt,
      plate: "PLATE 00",
      note: "High-contrast monochrome frame through storm glass in Navi Mumbai.",
    },
    ...galleryPlates,
  ];

  const activePhoto = lightboxIdx !== null ? allPlates[lightboxIdx] : null;

  useEffect(() => {
    if (lightboxIdx === null) return;
    window.Motion?.stop?.();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowRight") {
        setLightboxIdx((prev) => (prev + 1) % allPlates.length);
      }
      if (e.key === "ArrowLeft") {
        setLightboxIdx((prev) => (prev - 1 + allPlates.length) % allPlates.length);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      window.Motion?.start?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lightboxIdx]);

  const closeLightbox = () => {
    const idx = lightboxIdx;
    setLightboxIdx(null);
    if (idx !== null) {
      requestAnimationFrame(() => plateRefs.current[idx]?.focus());
    }
  };

  return (
    <section
      aria-labelledby="photography-heading"
      className="relative"
    >
      {/* Soft alabaster mist lip welding the Frozen Lake smoothly into Plate 00 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-[180px] h-[180px] z-[1]"
        style={{
          background: "linear-gradient(180deg, rgba(239, 234, 227, 0) 0%, #efeae3 100%)",
        }}
      />
      {/* Signature Shutter-Aperture Transition: Morning Mist frost slats open cleanly onto monochrome rain */}
      <div
        data-shutter
        className="shutter-frame w-full h-[78svh] sm:h-[90svh] bg-[#efeae3]"
      >
        <div className="shutter-media w-full h-full">
          <Image
            src={SHUTTER_PHOTO.src}
            alt={SHUTTER_PHOTO.alt}
            fill
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="shutter-slats" aria-hidden="true" />
        </div>
        <button
          type="button"
          ref={(el) => {
            plateRefs.current[0] = el;
          }}
          data-cursor="Inspect plate"
          onClick={() => setLightboxIdx(0)}
          aria-label="Inspect Monsoon Glass photograph"
          className="absolute inset-0 z-[3] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[var(--accent)]"
        />
        <div className="pointer-events-none absolute bottom-5 left-0 right-0 z-[4]">
          <div className="shell flex items-center justify-between font-mono-meta text-[0.7rem] uppercase tracking-[0.08em] text-[#f2efe9] drop-shadow-[0_1px_8px_rgba(0,0,0,0.85)]">
            <span>{SHUTTER_PHOTO.plate}</span>
            <span>{SHUTTER_PHOTO.caption}</span>
          </div>
        </div>
      </div>

      {/* Alpine Morning Mist Gallery Theme Shift (opaque sheet hands off cleanly from 3D sky) */}
      <div
        data-theme-to="paper"
        className="mist-gallery-sheet py-[var(--section-pad)] text-[var(--ink)]"
      >
        <div className="shell">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-16 lg:mb-24">
            <div className="lg:col-span-7">
              <h2
                id="photography-heading"
                data-split
                className="font-display font-light text-[clamp(2.6rem,5.6vw,5rem)] leading-[1] tracking-[-0.03em]"
              >
                Selected Photographs
              </h2>
            </div>
            <div className="lg:col-span-5 lg:justify-self-end space-y-4 max-w-[30rem]">
              <p className="text-[1rem] leading-[1.65] text-[var(--muted)]">
                Quiet frames collected across monsoons, trails, and evening
                skies. The same eye for light and pacing shapes how I build
                interfaces.
              </p>
              <a
                href={SITE.galleryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="m-link inline-flex items-center gap-1.5 text-[0.9rem] text-[var(--ink)]"
              >
                <span>Open full archive</span>
                <RiArrowRightUpLine size={15} aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Asymmetric museum-style contact sheet (NOT uniform masonry) */}
          <div className="space-y-16 lg:space-y-24">
            {/* Row 1: Hero tall portrait + offset wide dusk horizon */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-start">
              <figure className="md:col-span-6 lg:col-span-5">
                <button
                  type="button"
                  ref={(el) => {
                    plateRefs.current[1] = el;
                  }}
                  data-cursor="Inspect plate"
                  onClick={() => setLightboxIdx(1)}
                  className="photo-plate group block w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
                >
                  <div className="photo-mat relative w-full aspect-[3/4]">
                    <Image
                      src={galleryPlates[0].src}
                      alt={galleryPlates[0].alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 42vw"
                      className="object-cover"
                    />
                  </div>
                  <figcaption className="mt-3 flex items-baseline justify-between gap-4">
                    <span className="text-[0.92rem] text-[var(--ink)]">
                      {galleryPlates[0].title}
                    </span>
                    <span className="font-mono-meta text-[0.68rem] uppercase tracking-[0.06em] text-[var(--muted)]">
                      {galleryPlates[0].plate}
                    </span>
                  </figcaption>
                </button>
              </figure>

              <figure className="md:col-span-6 lg:col-span-6 lg:col-start-7 md:mt-20">
                <button
                  type="button"
                  ref={(el) => {
                    plateRefs.current[2] = el;
                  }}
                  data-cursor="Inspect plate"
                  onClick={() => setLightboxIdx(2)}
                  className="photo-plate group block w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
                >
                  <div className="photo-mat relative w-full aspect-[16/10]">
                    <Image
                      src={galleryPlates[1].src}
                      alt={galleryPlates[1].alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 48vw"
                      className="object-cover"
                    />
                  </div>
                  <figcaption className="mt-3 flex items-baseline justify-between gap-4">
                    <span className="text-[0.92rem] text-[var(--ink)]">
                      {galleryPlates[1].title}
                    </span>
                    <span className="font-mono-meta text-[0.68rem] uppercase tracking-[0.06em] text-[var(--muted)]">
                      {galleryPlates[1].plate}
                    </span>
                  </figcaption>
                </button>
              </figure>
            </div>

            {/* Row 2: Wide centerpiece reflection */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
              <figure className="md:col-span-10 md:col-start-2 lg:col-span-9 lg:col-start-2">
                <button
                  type="button"
                  ref={(el) => {
                    plateRefs.current[3] = el;
                  }}
                  data-cursor="Inspect plate"
                  onClick={() => setLightboxIdx(3)}
                  className="photo-plate group block w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
                >
                  <div className="photo-mat relative w-full aspect-[16/10]">
                    <Image
                      src={galleryPlates[2].src}
                      alt={galleryPlates[2].alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 75vw"
                      className="object-cover"
                    />
                  </div>
                  <figcaption className="mt-3 flex items-baseline justify-between gap-4">
                    <span className="text-[0.92rem] text-[var(--ink)]">
                      {galleryPlates[2].title}
                    </span>
                    <span className="font-mono-meta text-[0.68rem] uppercase tracking-[0.06em] text-[var(--muted)]">
                      {galleryPlates[2].plate}
                    </span>
                  </figcaption>
                </button>
              </figure>
            </div>

            {/* Row 3: Varied 3-plate botanical & horizon rhythm */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
              {[
                { plate: galleryPlates[3], idx: 4, span: "lg:col-span-4", ratio: "aspect-[4/5]" },
                { plate: galleryPlates[4], idx: 5, span: "lg:col-span-5", ratio: "aspect-[4/3]" },
                { plate: galleryPlates[5], idx: 6, span: "lg:col-span-3", ratio: "aspect-[3/4]" },
              ].map(({ plate, idx, span, ratio }) => (
                <figure key={plate.src} className={span}>
                  <button
                    type="button"
                    ref={(el) => {
                      plateRefs.current[idx] = el;
                    }}
                    data-cursor="Inspect plate"
                    onClick={() => setLightboxIdx(idx)}
                    className="photo-plate group block w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
                  >
                    <div className={`photo-mat relative w-full ${ratio}`}>
                      <Image
                        src={plate.src}
                        alt={plate.alt}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover"
                      />
                    </div>
                    <figcaption className="mt-3 flex items-baseline justify-between gap-3">
                      <span className="text-[0.88rem] text-[var(--ink)]">
                        {plate.title}
                      </span>
                      <span className="font-mono-meta text-[0.68rem] uppercase tracking-[0.06em] text-[var(--muted)]">
                        {plate.plate}
                      </span>
                    </figcaption>
                  </button>
                </figure>
              ))}
            </div>

            {/* Row 4: Quiet closing diptych */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-start">
              <figure className="md:col-span-7">
                <button
                  type="button"
                  ref={(el) => {
                    plateRefs.current[7] = el;
                  }}
                  data-cursor="Inspect plate"
                  onClick={() => setLightboxIdx(7)}
                  className="photo-plate group block w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
                >
                  <div className="photo-mat relative w-full aspect-[16/10]">
                    <Image
                      src={galleryPlates[6].src}
                      alt={galleryPlates[6].alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 56vw"
                      className="object-cover"
                    />
                  </div>
                  <figcaption className="mt-3 flex items-baseline justify-between gap-4">
                    <span className="text-[0.92rem] text-[var(--ink)]">
                      {galleryPlates[6].title}
                    </span>
                    <span className="font-mono-meta text-[0.68rem] uppercase tracking-[0.06em] text-[var(--muted)]">
                      {galleryPlates[6].plate}
                    </span>
                  </figcaption>
                </button>
              </figure>

              <figure className="md:col-span-4 md:col-start-9 md:mt-14">
                <button
                  type="button"
                  ref={(el) => {
                    plateRefs.current[8] = el;
                  }}
                  data-cursor="Inspect plate"
                  onClick={() => setLightboxIdx(8)}
                  className="photo-plate group block w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
                >
                  <div className="photo-mat relative w-full aspect-[4/5]">
                    <Image
                      src={galleryPlates[7].src}
                      alt={galleryPlates[7].alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 32vw"
                      className="object-cover"
                    />
                  </div>
                  <figcaption className="mt-3 flex items-baseline justify-between gap-4">
                    <span className="text-[0.92rem] text-[var(--ink)]">
                      {galleryPlates[7].title}
                    </span>
                    <span className="font-mono-meta text-[0.68rem] uppercase tracking-[0.06em] text-[var(--muted)]">
                      {galleryPlates[7].plate}
                    </span>
                  </figcaption>
                </button>
              </figure>
            </div>
          </div>
        </div>
      </div>

      {/* Darkroom Lightbox rendered via portal to escape .m-cover__inner transform context */}
      {mounted &&
        activePhoto &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Photograph: ${activePhoto.title}`}
            className="modal-backdrop fixed inset-0 z-[100] flex flex-col justify-between bg-[#050c1a]/96 text-[#f1f4f9] p-5 sm:p-8"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeLightbox();
            }}
          >
            <div className="flex items-center justify-between font-mono-meta text-[0.72rem] uppercase tracking-[0.08em] text-[#a39d94]">
              <span>
                {activePhoto.plate} — {lightboxIdx + 1} / {allPlates.length}
              </span>
              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Close photograph viewer"
                className="inline-flex h-10 w-10 items-center justify-center text-[#f1f4f9] hover:text-[#f0b36b] transition-colors cursor-pointer"
              >
                <RiCloseLine size={24} />
              </button>
            </div>

            <div className="relative flex-1 my-4 min-h-0 flex items-center justify-center">
              <div className="relative w-full h-full max-w-5xl max-h-[72svh]">
                <Image
                  src={activePhoto.src}
                  alt={activePhoto.alt}
                  fill
                  sizes="95vw"
                  className="object-contain"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/12 pt-4">
              <div>
                <h3 className="font-display text-[1.4rem] leading-tight text-[#f2efe9]">
                  {activePhoto.title}
                </h3>
                <p className="text-[0.875rem] text-[#a39d94] mt-0.5">
                  {activePhoto.note}
                </p>
              </div>
              <div className="flex items-center gap-4 font-mono-meta text-[0.72rem] uppercase tracking-[0.08em]">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx(
                      (lightboxIdx - 1 + allPlates.length) % allPlates.length
                    )
                  }
                  className="inline-flex items-center gap-1.5 py-2 text-[#a39d94] hover:text-[#f2efe9] transition-colors cursor-pointer"
                >
                  <RiArrowLeftLine size={15} />
                  Prev
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx((lightboxIdx + 1) % allPlates.length)
                  }
                  className="inline-flex items-center gap-1.5 py-2 text-[#a39d94] hover:text-[#f2efe9] transition-colors cursor-pointer"
                >
                  Next
                  <RiArrowRightLine size={15} />
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
