"use client";

import { useState, useRef } from "react";
import { RiArrowRightUpLine, RiDownloadLine, RiHeartLine } from "@remixicon/react";
import { SITE } from "@/lib/portfolio-data";
import DonateModal from "./DonateModal";

export default function Contact() {
  const [status, setStatus] = useState("idle"); // idle | sending | success | error
  const [donateOpen, setDonateOpen] = useState(false);
  const [btnWidth, setBtnWidth] = useState(undefined);
  const submitBtnRef = useRef(null);
  const formRef = useRef(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (status === "sending") return;

    if (submitBtnRef.current && !btnWidth) {
      setBtnWidth(submitBtnRef.current.offsetWidth);
    }
    setStatus("sending");

    try {
      const formData = new FormData(event.target);
      formData.append("access_key", process.env.NEXT_PUBLIC_WEB3FORM_API_KEY);

      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(Object.fromEntries(formData)),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const res = await response.json();
      if (res.success) {
        setStatus("success");
        formRef.current?.reset();
      } else {
        setStatus("error");
      }
    } catch (err) {
      console.error("Error in form submission:", err);
      setStatus("error");
    } finally {
      setTimeout(() => {
        setStatus("idle");
        setBtnWidth(undefined);
      }, 3800);
    }
  };

  const buttonLabel =
    status === "sending"
      ? "Sending..."
      : status === "success"
        ? "Message sent"
        : status === "error"
          ? "Try again"
          : "Send message";

  return (
    <div className="pt-[var(--section-pad)] pb-16 sm:pb-24">
      <div className="shell">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16 items-start">
          {/* Left invitation column */}
          <div className="lg:col-span-5 space-y-10">
            <div className="space-y-5">
              <h2 className="font-display font-light text-[clamp(2.8rem,5.4vw,4.75rem)] leading-[0.98] tracking-[-0.03em] text-[#f1f4f9]">
                Start a conversation
              </h2>
              <p className="text-[1.02rem] leading-[1.68] text-[#b0bed6] max-w-[30rem]">
                Open to software engineering roles, AI engineering work, and
                thoughtful collaborations. Send a note or reach out directly.
              </p>
            </div>

            <div className="space-y-4 hairline-t pt-6">
              <div className="flex flex-col gap-1">
                <span className="font-mono-meta text-[0.68rem] uppercase tracking-[0.08em] text-[#b0bed6]">
                  Email
                </span>
                <a
                  href={`mailto:${SITE.email}`}
                  className="m-link text-[1.05rem] text-[#f1f4f9] hover:text-[#f0b36b] transition-colors w-fit"
                >
                  {SITE.email}
                </a>
              </div>
              <div className="flex flex-col gap-1 pt-2">
                <span className="font-mono-meta text-[0.68rem] uppercase tracking-[0.08em] text-[#b0bed6]">
                  Location
                </span>
                <span className="text-[1rem] text-[#f1f4f9]">
                  {SITE.location}
                </span>
              </div>
              <div className="flex flex-col gap-1 pt-2">
                <span className="font-mono-meta text-[0.68rem] uppercase tracking-[0.08em] text-[#b0bed6]">
                  Web Agency
                </span>
                <p className="text-[0.95rem] leading-[1.55] text-[#b0bed6]">
                  Need a website for your business?{" "}
                  <a
                    href={SITE.agencyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="m-link inline-flex items-center gap-1 text-[#f0b36b] hover:text-[#f6ede0] transition-colors"
                  >
                    <span>Visit lastbs.org</span>
                    <RiArrowRightUpLine size={14} aria-hidden="true" />
                  </a>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={SITE.resumeUrl}
                download
                data-magnetic="0.18"
                className="m-btn btn-primary gap-2"
              >
                <RiDownloadLine size={16} aria-hidden="true" />
                <span className="m-btn__label" data-label="Download resume">
                  Download resume
                </span>
              </a>
              <button
                type="button"
                onClick={() => setDonateOpen(true)}
                className="m-btn btn-outline gap-2 !text-[#f1f4f9] !border-[rgba(196,212,238,0.30)] hover:!border-[#f0b36b]"
              >
                <RiHeartLine size={16} aria-hidden="true" />
                <span className="m-btn__label" data-label="Support my work">
                  Support my work
                </span>
              </button>
            </div>

            <div className="flex flex-wrap gap-x-6 gap-y-2 pt-2 font-mono-meta text-[0.72rem] uppercase tracking-[0.07em] text-[#b0bed6]">
              {SITE.socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-[#f0b36b] transition-colors"
                >
                  <span>{social.label}</span>
                  <RiArrowRightUpLine size={13} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          {/* Right calm editorial form — zero glass cards, zero distractions */}
          <div className="lg:col-span-6 lg:col-start-7">
            <form ref={formRef} onSubmit={handleSubmit} className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                <div>
                  <label
                    htmlFor="name"
                    className="block font-mono-meta text-[0.68rem] uppercase tracking-[0.08em] text-[#92a7c4]"
                  >
                    Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    required
                    placeholder="Your name"
                    className="editorial-input mt-1"
                  />
                </div>
                <div>
                  <label
                    htmlFor="email"
                    className="block font-mono-meta text-[0.68rem] uppercase tracking-[0.08em] text-[#92a7c4]"
                  >
                    Email
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    required
                    placeholder="you@domain.com"
                    className="editorial-input mt-1"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="subject"
                  className="block font-mono-meta text-[0.68rem] uppercase tracking-[0.08em] text-[#92a7c4]"
                >
                  Subject
                </label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  required
                  placeholder="Role, project, or collaboration"
                  className="editorial-input mt-1"
                />
              </div>

              <div>
                <label
                  htmlFor="message"
                  className="block font-mono-meta text-[0.68rem] uppercase tracking-[0.08em] text-[#92a7c4]"
                >
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={4}
                  required
                  placeholder="Share a brief outline of what you have in mind."
                  className="editorial-input mt-1 resize-y"
                />
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-2">
                <button
                  ref={submitBtnRef}
                  type="submit"
                  aria-busy={status === "sending"}
                  disabled={status === "sending"}
                  style={{
                    width: btnWidth ? `${btnWidth}px` : undefined,
                  }}
                  className="m-btn btn-primary disabled:opacity-75"
                >
                  <span className="m-btn__label" data-label={buttonLabel}>
                    {buttonLabel}
                  </span>
                </button>

                <p
                  aria-live="polite"
                  className="text-[0.875rem] text-[#92a7c4]"
                >
                  {status === "success" &&
                    "Thank you—your note is on its way."}
                  {status === "error" &&
                    "Could not send right now. Please email me directly."}
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>

      <DonateModal isOpen={donateOpen} onClose={() => setDonateOpen(false)} />
    </div>
  );
}
