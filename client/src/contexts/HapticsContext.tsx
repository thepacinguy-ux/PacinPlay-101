import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { Haptics, ImpactStyle, NotificationType } from "@capacitor/haptics";

export type HapticPattern = "tap" | "progress" | "complete" | "error" | "pop" | "lightTap" | "heavyTap" | "bounce" | "drum" | "wallHit" | "goal" | "fencingHit" | "errorBuzz" | "calmPulse" | "truckGas" | "truckBrake" | "truckTurbo" | "truckDock" | "droneLift" | "droneBoost" | "droneGrab" | "droneMiss" | "carGas" | "carBrake" | "carTurbo" | "carDrift";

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
  pop: [35, 15, 20],
  lightTap: 20,
  heavyTap: 50,
  bounce: [0, 40],
  drum: [0, 60],
  wallHit: [15, 10, 15],
  goal: [50, 30, 50, 30, 100],
  fencingHit: [40, 20, 60],
  errorBuzz: [30, 20, 30, 20, 60],
  calmPulse: [100, 200, 100],
  truckGas: 10,
  truckBrake: [15, 30, 15],
  truckTurbo: [30, 20, 50],
  truckDock: [50, 20, 80],
  droneLift: 15,
  droneBoost: [40, 20, 50],
  droneGrab: [20, 10, 20],
  droneMiss: [60, 30],
  carGas: 8,
  carBrake: [12, 25, 12],
  carTurbo: [30, 20, 50],
  carDrift: 15,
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
  const browserPattern = PATTERNS[pattern];
  if (Capacitor.isNativePlatform()) {
    try {
      if (pattern === "complete" || pattern === "goal") await Haptics.notification({ type: NotificationType.Success });
      else if (pattern === "error" || pattern === "errorBuzz") await Haptics.notification({ type: NotificationType.Error });
      else if (pattern === "heavyTap" || pattern === "fencingHit" || pattern === "drum" || pattern === "truckTurbo" || pattern === "droneBoost" || pattern === "carTurbo") await Haptics.impact({ style: ImpactStyle.Heavy });
      else if (pattern === "truckBrake" || pattern === "truckDock" || pattern === "droneMiss") await Haptics.notification({ type: NotificationType.Warning });
      else if (pattern === "progress" || pattern === "bounce" || pattern === "wallHit" || pattern === "calmPulse") await Haptics.impact({ style: ImpactStyle.Medium });
      else await Haptics.impact({ style: ImpactStyle.Light });
      return;
    } catch {
      // Fall through to the native duration API, then the browser API.
      try {
        const duration = Array.isArray(browserPattern) ? Math.max(...browserPattern, 24) : browserPattern;
        await Haptics.vibrate({ duration });
        return;
      } catch {
        // The native plugin may be unavailable in a browser-backed shell.
      }
    }
  }
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
  try {
    navigator.vibrate(browserPattern);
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
    // Legacy coverage: button,[role='button'],canvas remain included in the broader selector below.
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target instanceof Element
        ? event.target.closest("button,a,[role='button'],[role='link'],input[type='range'],select,canvas,[data-haptic]")
        : null;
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
