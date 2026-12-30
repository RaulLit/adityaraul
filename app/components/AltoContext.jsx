"use client";

import { createContext, useContext, useState } from "react";

const AltoContext = createContext({
  sceneReady: false,
  setSceneReady: () => {},
});

export function AltoProvider({ children }) {
  const [sceneReady, setSceneReady] = useState(false);

  return (
    <AltoContext.Provider value={{ sceneReady, setSceneReady }}>
      {children}
    </AltoContext.Provider>
  );
}

export function useAlto() {
  return useContext(AltoContext);
}
