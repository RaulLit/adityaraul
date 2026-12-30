import {
  RiCodeSSlashLine,
  RiServerLine,
  RiDatabase2Line,
  RiToolsLine,
} from "@remixicon/react";
import { CAPABILITIES } from "@/lib/portfolio-data";

const ICONS = [RiServerLine, RiCodeSSlashLine, RiDatabase2Line, RiToolsLine];

export default function Skills() {
  return (
    <section
      id="capabilities"
      className="py-[var(--section-pad)] relative"
      aria-labelledby="capabilities-heading"
    >
      <div className="shell">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-14 lg:mb-18">
          <div className="lg:col-span-6">
            <p className="font-mono-meta text-[0.72rem] uppercase tracking-[0.14em] text-[var(--accent)] mb-3 sky-text">
              Technical Stack
            </p>
            <h2
              id="capabilities-heading"
              className="font-display font-light text-[clamp(2.6rem,5vw,4.4rem)] leading-[1.0] tracking-[-0.03em] text-[var(--ink)] sky-text"
            >
              Capabilities
            </h2>
          </div>
          <p className="lg:col-span-6 text-[1rem] leading-[1.65] text-[#d2dced] max-w-[36rem] lg:justify-self-end sky-text">
            Focused on practical engineering across identity, backend systems,
            and clean interfaces—selected for reliability in production rather
            than arbitrary percentage bars.
          </p>
        </div>

        {/* Calm frosted alpine 2x2 grid letting distant moonlit peaks breathe around it */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
          {CAPABILITIES.map((cap, idx) => {
            const Icon = ICONS[idx % ICONS.length];
            return (
              <div
                key={cap.domain}
                className="alto-panel p-7 sm:p-9 flex flex-col justify-between gap-8 hover:border-[rgba(240,179,107,0.34)] transition-colors duration-300"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 flex items-center justify-center border border-[var(--line)] bg-[#081226]/70 text-[var(--accent)]">
                      <Icon size={21} aria-hidden="true" />
                    </div>
                    <span className="font-mono-meta text-[0.72rem] text-[var(--muted)]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="font-display font-light text-[1.85rem] leading-[1.14] tracking-[-0.02em] text-[var(--ink)] pt-1">
                    {cap.domain}
                  </h3>
                  <p className="text-[0.95rem] leading-[1.65] text-[var(--muted)] max-w-[34rem]">
                    {cap.note}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 pt-5 border-t border-[var(--line)]">
                  {cap.stack.map((item) => (
                    <span
                      key={item}
                      className="px-2.5 py-1 bg-[#081226]/65 border border-[var(--line)] font-mono-meta text-[0.73rem] text-[var(--ink)]/92"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
