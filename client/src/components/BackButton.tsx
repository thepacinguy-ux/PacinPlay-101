import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { useLocation } from "wouter";

const HOLD_MS = 600;

type BackButtonProps = { unsaved?: boolean; onSave?: () => void };

function getOneLevelUp(current: string): string {
  const clean = current.split("?")[0].split("#")[0].replace(/\/+$/, "") || "/";
  if (clean === "/") return "/";
  const parts = clean.split("/").filter(Boolean);
  parts.pop();
  return parts.length === 0 ? "/" : `/${parts.join("/")}`;
}

function getTopLevel(path: string): string {
  const clean = path.split("?")[0].split("#")[0];
  const parts = clean.split("/").filter(Boolean);
  return parts.length === 0 ? "/" : `/${parts[0]}`;
}

/**
 * One global navigation control used across the Shell and every module.
 * Tap: go up one route level. Hold: return to the last top-level area.
 */
export default function BackButton(_props: BackButtonProps) {
  const [location, setLocation] = useLocation();
  const [isHolding, setIsHolding] = useState(false);
  const [isHoldingVisual, setIsHoldingVisual] = useState(false);
  const returnToRef = useRef<string>("/");
  const prevLocationRef = useRef<string>(location);
  const prevTopLevelRef = useRef<string>(getTopLevel(location));
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const didLongPressRef = useRef(false);

  useEffect(() => {
    const prevLoc = prevLocationRef.current;
    const prevTop = prevTopLevelRef.current;
    const currTop = getTopLevel(location);

    if (currTop !== prevTop) {
      returnToRef.current = prevLoc || "/";
      try {
        sessionStorage.setItem("pacin-global-return-to", prevLoc || "/");
        sessionStorage.setItem("pacin-global-return-top", prevTop);
      } catch { /* local-only navigation should never block the UI */ }
      prevTopLevelRef.current = currTop;
    }

    if (returnToRef.current === "/" && currTop !== "/") {
      try {
        const saved = sessionStorage.getItem("pacin-global-return-to");
        if (saved) returnToRef.current = saved;
      } catch { /* ignore unavailable session storage */ }
    }

    prevLocationRef.current = location;
  }, [location]);

  const isAtRoot = location === "/" || location === "";

  const clearTimer = () => {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  const handleTap = () => {
    if (isAtRoot) return;
    setLocation(getOneLevelUp(location));
  };

  const handleHold = () => {
    didLongPressRef.current = true;
    setIsHolding(true);
    setIsHoldingVisual(true);
    try {
      if (navigator.vibrate) navigator.vibrate([40, 40, 40]);
    } catch { /* vibration is optional */ }
    const target = returnToRef.current || "/";
    setLocation(target === location ? "/" : target);
    window.setTimeout(() => {
      setIsHolding(false);
      setIsHoldingVisual(false);
    }, 400);
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    event.preventDefault();
    didLongPressRef.current = false;
    clearTimer();
    holdTimerRef.current = setTimeout(handleHold, HOLD_MS);
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLButtonElement>) => {
    event.preventDefault();
    clearTimer();
    if (didLongPressRef.current) {
      didLongPressRef.current = false;
      return;
    }
    handleTap();
  };

  useEffect(() => () => clearTimer(), []);

  return (
    <button
      type="button"
      aria-label={isHolding ? "Hold to return to previous screen" : "Back one level"}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerLeave={clearTimer}
      onPointerCancel={clearTimer}
      onContextMenu={(event) => event.preventDefault()}
      style={{
        position: "fixed",
        left: 16,
        bottom: 88,
        zIndex: 99999,
        width: 68,
        height: 68,
        borderRadius: 999,
        border: isHoldingVisual ? "3px solid #22c55e" : "2px solid #22d3ee",
        background: isHoldingVisual ? "#14532d" : "#0f172a",
        color: "#fff",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
        touchAction: "none",
        userSelect: "none",
        WebkitUserSelect: "none",
        cursor: "pointer",
        opacity: isAtRoot ? 0.7 : 1,
      }}
    >
      <span style={{ fontSize: 28, lineHeight: 1 }}>←</span>
      <span style={{ fontSize: 10, lineHeight: 1, marginTop: 2 }}>
        {isHoldingVisual ? "HOLD..." : "Back"}
      </span>
      <span style={{ fontSize: 8, lineHeight: 1, marginTop: 1, opacity: 0.7 }}>
        tap • hold
      </span>
    </button>
  );
}
