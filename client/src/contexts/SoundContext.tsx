import React, { createContext, useContext, useEffect, useState } from "react";

export type SoundMode = "on" | "off";

type SoundContextValue = {
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  toggleSound: () => void;
};

const STORAGE_KEY = "pacin_sound_enabled";
const SoundContext = createContext<SoundContextValue | undefined>(undefined);

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const [soundEnabled, setSoundEnabled] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored !== "0" && stored !== "false";
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, soundEnabled ? "1" : "0");
    window.dispatchEvent(new CustomEvent("pacin-sound-change", { detail: { enabled: soundEnabled } }));
  }, [soundEnabled]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY && event.newValue !== null) setSoundEnabled(event.newValue !== "0" && event.newValue !== "false");
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return <SoundContext.Provider value={{ soundEnabled, setSoundEnabled, toggleSound: () => setSoundEnabled(value => !value) }}>{children}</SoundContext.Provider>;
}

export function useSound() {
  const context = useContext(SoundContext);
  if (!context) throw new Error("useSound must be used within SoundProvider");
  return context;
}

export function isSoundEnabled() {
  if (typeof window === "undefined") return true;
  const stored = window.localStorage.getItem(STORAGE_KEY);
  return stored !== "0" && stored !== "false";
}
