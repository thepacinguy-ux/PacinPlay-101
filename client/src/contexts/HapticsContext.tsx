import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { Haptics, ImpactStyle, NotificationType } from "@capacitor/haptics";

export type HapticPattern = "tap" | "progress" | "complete" | "error";

type HapticsContextValue = {
  hapticsEnabled: boolean;
  setHapticsEnabled: (enabled: boolean) => void;
  toggleHaptics: () => void;
  vibrate: (pattern?: HapticPattern) => void;
};

const STORAGE_KEY = "pacin_haptics_enabled";
const PATTERNS: Record<HapticPattern, number | number[]> = {
  tap: 8,
  progress: [10, 24, 10],
  complete: [18, 34, 32, 46, 56],
  error: [28, 24, 28],
};

function readEnabled() {
  if (typeof window === "undefined") return true;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored !== "0" && stored !== "false";
  } catch {
    return true;
  }
}

async function safeVibrate(pattern: HapticPattern) {
  if (Capacitor.isNativePlatform()) {
    try {
      if (pattern === "tap") await Haptics.impact({ style: ImpactStyle.Light });
      else if (pattern === "progress") await Haptics.impact({ style: ImpactStyle.Medium });
      else if (pattern === "complete") await Haptics.notification({ type: NotificationType.Success });
      else await Haptics.notification({ type: NotificationType.Error });
      return;
    } catch {
      // Fall through to the browser API if the native plugin is unavailable.
    }
  }
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
  try {
    const duration = pattern === "tap" ? 8 : pattern === "progress" ? [10, 24, 10] : pattern === "complete" ? [18, 34, 32, 46, 56] : [28, 24, 28];
    navigator.vibrate(duration);
  } catch {
    // Vibration is optional and can be blocked by browser/device policy.
  }
}

function classifyAction(label: string): HapticPattern {
  const value = label.toLowerCase();
  if (/complete|completed|success|won|win|victory|solved|celebrat|finish|end session|heal all/.test(value)) return "complete";
  if (/error|wrong|invalid|fail|locked|cannot|illegal/.test(value)) return "error";
  if (/start|begin|play|roll|move|drop|pop|shoot|submit|save|engage|attack|capture|draw|deal|next|continue|jump|rotate|aim/.test(value)) return "progress";
  return "tap";
}

const HapticsContext = createContext<HapticsContextValue | undefined>(undefined);

export function HapticsProvider({ children }: { children: React.ReactNode }) {
  const [hapticsEnabled, setHapticsEnabled] = useState(readEnabled);

  const vibrate = useCallback((pattern: HapticPattern = "tap") => {
    if (hapticsEnabled) void safeVibrate(pattern);
  }, [hapticsEnabled]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, hapticsEnabled ? "1" : "0");
      window.dispatchEvent(new CustomEvent("pacin-haptics-change", { detail: { enabled: hapticsEnabled } }));
    } catch {
      // Storage is optional in private/restricted browser contexts.
    }
  }, [hapticsEnabled]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY && event.newValue !== null) setHapticsEnabled(event.newValue !== "0" && event.newValue !== "false");
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    let lastInteraction = 0;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target.closest("button,[role='button'],canvas") : null;
      if (!target || target.closest("[data-no-haptics='true']")) return;
      const label = target.textContent || target.getAttribute("aria-label") || target.getAttribute("title") || "";
      const now = Date.now();
      if (now - lastInteraction < 45) return;
      lastInteraction = now;
      vibrate(classifyAction(label));
    };
    document.addEventListener("pointerdown", onPointerDown, { passive: true });
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [vibrate]);

  useEffect(() => {
    const watched = "[aria-live],.drop-status,.pacin-status,.pacinpulse-status,.pacinpatch-status";
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        const element = mutation.target instanceof Element ? mutation.target.closest(watched) : null;
        if (!element) continue;
        const label = element.textContent || "";
        if (/complete|success|victory|you win|session ended|grid secured|round won|solved/.test(label.toLowerCase())) {
          vibrate("complete");
          break;
        }
      }
    });
    observer.observe(document.body, { subtree: true, childList: true, characterData: true });
    return () => observer.disconnect();
  }, [vibrate]);

  return <HapticsContext.Provider value={{ hapticsEnabled, setHapticsEnabled, toggleHaptics: () => setHapticsEnabled(value => !value), vibrate }}>{children}</HapticsContext.Provider>;
}

export function useHaptics() {
  const context = useContext(HapticsContext);
  if (!context) throw new Error("useHaptics must be used within HapticsProvider");
  return context;
}

export function isHapticsEnabled() {
  return readEnabled();
}
