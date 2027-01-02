// ES-module runtime adapted directly from premium-web-motion/assets/motion.js
// Adds the bespoke shutter-slat aperture reveal for the photography transition.

const all = (s, c = document) => Array.from(c.querySelectorAll(s));
const OUT = "expo.out";

const played = new WeakSet();
let mm = null;
let lenis = null;
let themeTriggers = [];
let baseTheme = null;
let activeLibs = null;

function tempo() {
  const raw = getComputedStyle(document.documentElement).getPropertyValue("--m-reveal").trim();
  const num = parseFloat(raw) || 1000;
  return (/\dms/.test(raw) ? num : num * 1000) / 900;
}

function enter(el, at) {
  return el.getBoundingClientRect().top + window.scrollY < window.innerHeight
    ? `top ${at}`
    : `clamp(top ${at})`;
}

function shouldSkip(el, late) {
  if (!played.has(el) && !(late && el.getBoundingClientRect().top < window.innerHeight)) {
    return false;
  }
  el.classList.add("is-ready");
  played.add(el);
  return true;
}

function setupThemes(ScrollTrigger) {
  const html = document.documentElement;
  if (baseTheme === null) baseTheme = html.dataset.theme || "navy";

  const apply = () => {
    const live = themeTriggers.filter((t) => t.isActive).pop();
    const next = live ? live.trigger.dataset.themeTo : baseTheme;
    if (next) html.dataset.theme = next;
    else delete html.dataset.theme;
  };

  themeTriggers = all("[data-theme-to]").map((el) => {
    const under = el.closest(".m-cover__under");
    const over = under && under.parentElement.querySelector(".m-cover__over");
    return ScrollTrigger.create({
      trigger: el,
      start: "top 78%",
      endTrigger: over || el,
      end: over ? "top 8%" : "bottom 55%",
      onToggle: apply,
      onRefresh: apply,
    });
  });
  apply();
}

function setupSmooth(gsap, ScrollTrigger, Lenis) {
  lenis = new Lenis({
    lerp: 0.14,
    anchors: true,
    allowNestedScroll: true,
    stopInertiaOnNavigate: true,
  });
  const raf = (t) => lenis && lenis.raf(t * 1000);
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(raf);
    lenis?.destroy();
    lenis = null;
  };
}

function setupSplits(gsap, SplitText, late) {
  all("[data-split]").forEach((el) => {
    if (!SplitText) {
      el.classList.add("is-ready");
      return;
    }
    if (shouldSkip(el, late)) return;
    SplitText.create(el, {
      type: "lines",
      mask: "lines",
      linesClass: "m-line",
      autoSplit: true,
      onSplit(self) {
        el.classList.add("is-ready");
        return gsap.from(self.lines, {
          yPercent: 112,
          duration: 0.92 * tempo(),
          ease: OUT,
          stagger: 0.08,
          onStart: () => played.add(el),
          scrollTrigger: {
            trigger: el,
            start: enter(el, "88%"),
            once: true,
          },
        });
      },
    });
  });
}

function setupReveals(gsap, late) {
  all('[data-reveal="mask"]').forEach((el) => {
    if (shouldSkip(el, late)) return;
    gsap.fromTo(
      el,
      { clipPath: "inset(100% 0% 0% 0%)" },
      {
        clipPath: "inset(0% 0% 0% 0%)",
        duration: 1.05 * tempo(),
        ease: "expo.inOut",
        onStart: () => played.add(el),
        scrollTrigger: { trigger: el, start: enter(el, "86%"), once: true },
        clearProps: "clipPath",
      }
    );
    el.classList.add("is-ready");
  });

  all('[data-reveal="group"]').forEach((el) => {
    if (shouldSkip(el, late)) return;
    gsap.fromTo(
      el.children,
      { opacity: 0, y: 18 },
      {
        opacity: 1,
        y: 0,
        duration: 0.65 * tempo(),
        ease: OUT,
        stagger: 0.06,
        onStart: () => played.add(el),
        clearProps: "opacity,transform",
        scrollTrigger: { trigger: el, start: enter(el, "88%"), once: true },
      }
    );
    el.classList.add("is-ready");
  });
}

function setupParallax(gsap, wide) {
  const k = wide ? 1 : 0.5;
  all("[data-parallax]").forEach((el) => {
    const a = Math.min(parseFloat(el.dataset.parallax) || 5, 10) * k;
    const media = el.firstElementChild;
    if (!media) return;
    // Bounded smooth pixel/percent shift inside oversized frame to prevent blank gaps
    gsap.fromTo(
      media,
      { yPercent: -a * 0.5, scale: 1.12 },
      {
        yPercent: a * 0.5,
        scale: 1.12,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      }
    );
  });

  all("[data-drift]").forEach((el) => {
    const d = (parseFloat(el.dataset.drift) || 0) * k;
    gsap.fromTo(
      el,
      { y: -d },
      {
        y: d,
        ease: "none",
        scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true },
      }
    );
  });
}

function setupShutter(gsap) {
  all("[data-shutter]").forEach((frame) => {
    const slats = frame.querySelector(".shutter-slats");
    const media = frame.querySelector("img");
    if (slats) {
      gsap.fromTo(
        slats,
        { "--shutter-open": "0%" },
        {
          "--shutter-open": "100%",
          ease: "none",
          scrollTrigger: {
            trigger: frame,
            start: "top 88%",
            end: "top 18%",
            scrub: true,
          },
        }
      );
    }
    if (media) {
      gsap.fromTo(
        media,
        { scale: 1.1 },
        {
          scale: 1.0,
          ease: "none",
          scrollTrigger: {
            trigger: frame,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );
    }
  });
}

function setupExpands(gsap) {
  all("[data-expand]").forEach((el) => {
    gsap.fromTo(
      el,
      { clipPath: "inset(8% 12% 8% 12% round 8px)" },
      {
        clipPath: "inset(0% 0% 0% 0% round 0px)",
        ease: "none",
        scrollTrigger: { trigger: el, start: "top 85%", end: "top 15%", scrub: true },
      }
    );
  });
}

function setupCovers(gsap, ScrollTrigger, on, off) {
  all(".m-cover").forEach((wrap) => {
    const under = wrap.querySelector(".m-cover__under");
    const over = wrap.querySelector(".m-cover__over");
    const inner = wrap.querySelector(".m-cover__inner");
    if (!under || !over) return;

    const fit = () => {
      under.style.setProperty("--m-stick", `${Math.min(0, window.innerHeight - under.offsetHeight)}px`);
    };
    fit();
    ScrollTrigger.addEventListener("refreshInit", fit);

    if (inner) {
      gsap.to(inner, {
        scale: 0.95,
        opacity: 0.55,
        ease: "none",
        scrollTrigger: { trigger: over, start: "top bottom", end: "top top", scrub: true },
      });
    }

    on(under, "focusin", (e) => {
      const r = e.target.getBoundingClientRect();
      if (over.getBoundingClientRect().top < r.bottom) {
        const top = wrap.getBoundingClientRect().top + window.scrollY;
        const y = Math.min(
          top + (r.top - under.getBoundingClientRect().top) - window.innerHeight * 0.3,
          Math.max(top, top + under.offsetHeight - window.innerHeight)
        );
        if (lenis) lenis.scrollTo(y, { immediate: true });
        else window.scrollTo({ top: y, behavior: "instant" });
      }
    });

    let timer;
    const ro = new ResizeObserver(() => {
      fit();
      clearTimeout(timer);
      timer = setTimeout(() => ScrollTrigger.refresh(), 200);
    });
    ro.observe(under);
    off.push(() => {
      ScrollTrigger.removeEventListener("refreshInit", fit);
      ro.disconnect();
      clearTimeout(timer);
    });
  });
}

function setupHeader(on, off) {
  const h = document.querySelector("[data-header]");
  if (!h) return;
  const hero = document.querySelector("#home");
  const isCoarse = window.matchMedia?.("(pointer: coarse)")?.matches ?? false;
  const HIDE_THRESHOLD = isCoarse ? 40 : 18;
  const SHOW_THRESHOLD = isCoarse ? 32 : 14;
  let lastY = window.scrollY;
  let lastW = window.innerWidth;
  let accum = 0;
  let exitTimer = null;
  let enterRaf = null;

  const getHeroEnd = () =>
    hero ? hero.offsetTop + hero.offsetHeight : window.innerHeight;

  const clearTimers = () => {
    clearTimeout(exitTimer);
    exitTimer = null;
    if (enterRaf !== null) {
      cancelAnimationFrame(enterRaf);
      enterRaf = null;
    }
  };

  const clearFloating = () => {
    clearTimers();
    h.classList.remove("is-floating", "is-scrolled", "is-away", "is-no-transition");
  };

  const sync = (y, direction) => {
    const heroEnd = getHeroEnd();

    if (y >= heroEnd) {
      clearTimeout(exitTimer);
      exitTimer = null;
      const wasFloating = h.classList.contains("is-floating");
      if (!wasFloating) {
        // Entering past the hero: tuck off-screen cleanly without flashing in.
        h.classList.add("is-no-transition", "is-floating", "is-scrolled", "is-away");
        if (enterRaf !== null) cancelAnimationFrame(enterRaf);
        enterRaf = requestAnimationFrame(() => {
          enterRaf = requestAnimationFrame(() => {
            enterRaf = null;
            h.classList.remove("is-no-transition");
          });
        });
      } else {
        h.classList.add("is-scrolled");
        if (direction === "down") h.classList.add("is-away");
        else if (direction === "up") h.classList.remove("is-away");
      }
      return;
    }

    // Back at the top of the hero: restore static transparent navbar immediately.
    if (y <= h.offsetHeight) {
      clearFloating();
      return;
    }

    // Scrolling up into the hero while the floating bar is active: slide it away
    // smoothly before releasing it back to static position at the top of the page.
    if (h.classList.contains("is-floating") && y < heroEnd - 40) {
      h.classList.add("is-away");
      if (!exitTimer) {
        exitTimer = setTimeout(() => {
          exitTimer = null;
          if (window.scrollY < getHeroEnd()) clearFloating();
        }, 420);
      }
    }
  };

  clearFloating();
  // If loaded/refreshed already past the hero (e.g. via hash link), show the floating bar.
  if (window.scrollY >= getHeroEnd()) {
    h.classList.add("is-floating", "is-scrolled");
  }

  on(h, "transitionend", (e) => {
    if (e.target === h && e.propertyName === "transform" && exitTimer && window.scrollY < getHeroEnd()) {
      clearFloating();
    }
  });

  on(
    window,
    "scroll",
    () => {
      const y = window.scrollY;
      const delta = y - lastY;
      lastY = y;
      if (Math.abs(delta) < 1) return;

      // Reset directional accumulator whenever scroll direction reverses to ignore jitter.
      if ((delta > 0 && accum < 0) || (delta < 0 && accum > 0)) accum = 0;
      accum += delta;

      let direction = null;
      if (accum >= HIDE_THRESHOLD) {
        direction = "down";
        accum = 0;
      } else if (accum <= -SHOW_THRESHOLD) {
        direction = "up";
        accum = 0;
      }

      const heroEnd = getHeroEnd();
      if (y <= h.offsetHeight || direction !== null || (y >= heroEnd && !h.classList.contains("is-floating"))) {
        sync(y, direction);
      } else if (y < heroEnd - 40 && h.classList.contains("is-floating")) {
        sync(y, direction);
      }
    },
    { passive: true }
  );

  on(
    window,
    "resize",
    () => {
      // Ignore height-only mobile browser toolbar resizes so the navbar doesn't flicker.
      if (window.innerWidth === lastW) return;
      lastW = window.innerWidth;
      sync(window.scrollY, null);
    },
    { passive: true }
  );

  off.push(clearTimers);
}

function setupMagnetic(gsap, on) {
  all("[data-magnetic]").forEach((el) => {
    const pull = parseFloat(el.dataset.magnetic) || 0.25;
    const x = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3" });
    const y = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3" });
    const cap = (v) => Math.max(-10, Math.min(10, v));

    on(el, "pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const gx = gsap.getProperty(el, "x");
      const gy = gsap.getProperty(el, "y");
      x(cap((e.clientX - (r.left - gx) - r.width / 2) * pull));
      y(cap((e.clientY - (r.top - gy) - r.height / 2) * pull));
    });
    on(el, "pointerleave", () => {
      x(0);
      y(0);
    });
  });
}

function setupCursor(gsap, on) {
  const el = document.createElement("div");
  const dot = document.createElement("div");
  el.className = "m-cursor";
  dot.className = "m-cursor__dot";
  el.setAttribute("aria-hidden", "true");
  el.append(dot);
  document.body.append(el);

  const x = gsap.quickTo(el, "x", { duration: 0.4, ease: "power3" });
  const y = gsap.quickTo(el, "y", { duration: 0.4, ease: "power3" });
  let live = false;
  let moved = false;
  let px = 0;
  let py = 0;

  const check = (target, e) => {
    const hit = target && target.closest && target.closest("[data-cursor]");
    if (hit) {
      dot.textContent = hit.dataset.cursor;
      if (!live && e) {
        x(e.clientX, e.clientX);
        y(e.clientY, e.clientY);
      }
    }
    live = !!hit;
    el.classList.toggle("is-on", live);
  };

  on(
    window,
    "pointermove",
    (e) => {
      moved = true;
      px = e.clientX;
      py = e.clientY;
      check(e.target, e);
      x(px);
      y(py);
    },
    { passive: true }
  );
  on(
    window,
    "scroll",
    () => {
      if (moved) check(document.elementFromPoint(px, py));
    },
    { passive: true }
  );
  on(document.documentElement, "pointerleave", () => {
    live = false;
    el.classList.remove("is-on");
  });

  return () => el.remove();
}

export function initMotion({ gsap, ScrollTrigger, SplitText, Lenis }) {
  activeLibs = { gsap, ScrollTrigger, SplitText, Lenis };
  const html = document.documentElement;
  if (!gsap || !ScrollTrigger) {
    html.classList.remove("motion");
    return;
  }

  let late = false;
  if (html.dataset.motionLate !== undefined) {
    late = true;
    delete html.dataset.motionLate;
  }

  gsap.registerPlugin(...[ScrollTrigger, SplitText].filter(Boolean));
  ScrollTrigger.config({ ignoreMobileResize: true });
  destroyMotion();
  setupThemes(ScrollTrigger);

  mm = gsap.matchMedia();
  mm.add(
    {
      ok: "(prefers-reduced-motion: no-preference)",
      fine: "(hover: hover) and (pointer: fine)",
      wide: "(min-width: 800px)",
    },
    (c) => {
      const { ok, fine, wide } = c.conditions;
      html.classList.toggle("motion", ok);
      html.classList.add("motion-ready");
      if (!ok) return;

      const off = [];
      const on = (el, type, fn, o) => {
        el.addEventListener(type, fn, o);
        off.push(() => el.removeEventListener(type, fn, o));
      };

      if (fine && Lenis) off.push(setupSmooth(gsap, ScrollTrigger, Lenis));
      setupCovers(gsap, ScrollTrigger, on, off);
      setupSplits(gsap, SplitText, late);
      setupReveals(gsap, late);
      setupParallax(gsap, wide);
      setupShutter(gsap);
      setupExpands(gsap);
      setupHeader(on, off);
      if (fine) {
        setupMagnetic(gsap, on);
        off.push(setupCursor(gsap, on));
      }

      return () => off.forEach((f) => f && f());
    }
  );

  // Expose minimal scroll lock for modals / lightboxes
  window.Motion = {
    stop: () => lenis?.stop(),
    start: () => lenis?.start(),
    refresh: () => ScrollTrigger.refresh(),
    scrollTo: (target) => {
      if (lenis) lenis.scrollTo(target, { offset: 0 });
      else if (typeof target === "number") {
        window.scrollTo({ top: target, behavior: "smooth" });
      } else {
        const el = typeof target === "string" ? document.querySelector(target) : target;
        el?.scrollIntoView?.({ behavior: "smooth" });
      }
    },
  };

  if (document.fonts?.ready) {
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }
}

export function destroyMotion() {
  if (mm) {
    mm.revert();
    mm = null;
  }
  themeTriggers.forEach((t) => t.kill());
  themeTriggers = [];
  if (baseTheme && activeLibs) {
    document.documentElement.dataset.theme = baseTheme;
  }
}
