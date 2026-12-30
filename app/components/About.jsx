import Image from "next/image";
import { QUICK_FACTS, SITE } from "@/lib/portfolio-data";

export default function About() {
  return (
    <section
      id="about"
      className="pt-[var(--section-pad)] pb-[clamp(14rem,34svh,24rem)] relative"
      aria-labelledby="about-heading"
    >
      <div className="shell">
        <div className="alto-panel p-6 sm:p-10 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Real candid conference portrait framed in midnight navy */}
          <div className="lg:col-span-5">
            <figure className="about-portrait relative overflow-hidden border border-[var(--line)] bg-[#091326]">
              <div className="relative w-full aspect-[4/5]">
                <Image
                  src="/about_img.jpeg"
                  alt="Aditya Raul at a developer conference"
                  fill
                  sizes="(max-width: 1024px) 100vw, 38vw"
                  className="object-cover object-[42%_22%]"
                />
              </div>
            </figure>
            <div className="mt-3 flex items-center justify-between font-mono-meta text-[0.68rem] uppercase tracking-[0.08em] text-[var(--muted)]">
              <span>{SITE.name}</span>
              <span>{SITE.location}</span>
            </div>
          </div>

          {/* Right reading essay + crisp fact grid */}
          <div className="lg:col-span-7 space-y-8 lg:pt-2">
            <div>
              <p className="font-mono-meta text-[0.72rem] uppercase tracking-[0.14em] text-[var(--accent)] mb-3">
                About
              </p>
              <h2
                id="about-heading"
                className="font-display font-light text-[clamp(2.4rem,4.6vw,3.9rem)] leading-[1.12] tracking-[-0.03em] text-[var(--ink)]"
              >
                Engineer first, curious across crafts
              </h2>
            </div>

            <div className="space-y-5 text-[1.02rem] leading-[1.72] text-[var(--muted)] max-w-[39rem]">
              <p className="text-[var(--ink)]/95 text-[1.1rem] leading-[1.65]">
                I build web platforms, mobile applications, and identity systems
                from Navi Mumbai—focused on turning everyday friction into
                quiet, dependable software.
              </p>
              <p>
                My path into software started right after my twelfth boards
                during the Covid-19 lockdown, writing Java for the first time.
                What began as curiosity quickly grew into full product
                engineering across frontend, backend, caching, and deployment.
              </p>
              <p>
                Today, most of my focus goes into{" "}
                <a
                  href={SITE.brandUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="m-link text-[var(--accent)]"
                >
                  LastBenchScholar
                </a>
                , a student-centric ecosystem anchored by a custom Single
                Sign-On layer connecting chat, publishing, and learning tools
                behind a single identity.
              </p>
              <p>
                Away from the terminal, you will find me exploring trails across
                Maharashtra with a camera, playing basketball, or practicing
                guitar and singing. Diverse pursuits keep my sense of pacing,
                detail, and restraint sharp.
              </p>
            </div>

            <dl className="hairline-t pt-2 grid grid-cols-1 sm:grid-cols-2 gap-x-10">
              {QUICK_FACTS.map((fact) => (
                <div key={fact.label} className="py-4 hairline-b">
                  <dt className="font-mono-meta text-[0.68rem] uppercase tracking-[0.08em] text-[var(--accent)]">
                    {fact.label}
                  </dt>
                  <dd className="mt-1.5 text-[0.95rem] text-[var(--ink)]">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
