"use client";

import { createContext, useContext, useState, useEffect } from "react";

const AltoContext = createContext({
  mood: "journey",
  setMood: () => {},
  paused: false,
  setPaused: () => {},
  sceneReady: false,
  setSceneReady: () => {},
});

export function AltoProvider({ children }) {
  const [mood, setMood] = useState("journey"); // journey | twilight | alpenglow | midnight
  const [paused, setPaused] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);

  // Respect system prefers-reduced-motion as initial pause state
  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (mq?.matches) setPaused(true);
    const onChange = (e) => {
      if (e.matches) setPaused(true);
    };
    mq?.addEventListener?.("change", onChange);
    return () => mq?.removeEventListener?.("change", onChange);
  }, []);

  return (
    <AltoContext.Provider
      value={{ mood, setMood, paused, setPaused, sceneReady, setSceneReady }}
    >
      {children}
    </AltoContext.Provider>
  );
}

export function useAlto() {
  return useContext(AltoContext);
}
