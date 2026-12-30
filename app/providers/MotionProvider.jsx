"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";

export default function MotionProvider({ children }) {
  useEffect(() => {
    let active = true;
    let cleanupFns = [];

    // Load the kit runtime once on the client (mirrors public/motion.js cleanly with npm-bundled libs)
    import("../motion-runtime").then(({ initMotion, destroyMotion }) => {
      if (!active) return;
      initMotion({ gsap, ScrollTrigger, SplitText, Lenis });
      cleanupFns.push(() => destroyMotion());
    }).catch((err) => {
      console.error("Failed to initialize motion runtime:", err);
      document.documentElement.classList.remove("motion");
    });

    return () => {
      active = false;
      cleanupFns.forEach((fn) => fn());
    };
  }, []);

  return children;
}
