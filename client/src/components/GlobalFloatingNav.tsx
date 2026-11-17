import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type MouseEvent as ReactMouseEvent } from "react";
import { useLocation } from "wouter";

const HOLD_MS = 600;

type NavKind = "back" | "fwd";

function getOneLevelUp(current: string): string {
  const clean = current.split("?")[0].split("#")[0].replace(/\/+$/, "") || "/";
  if (clean === "/") return "/";
  const parts = clean.split("/").filter(Boolean);
  parts.pop();
  return parts.length === 0 ? "/" : `/${parts.join("/")}`;
}

function getTopLevel(path: string): string {
  const parts = path.split("?")[0].split("#")[0].split("/").filter(Boolean);
  return parts.length === 0 ? "/" : `/${parts[0]}`;
}

export default function GlobalFloatingNav() {
  const [location, setLocation] = useLocation();
  const [holding, setHolding] = useState<NavKind | null>(null);
  const returnToRef = useRef("/");
  const prevLocationRef = useRef(location);
  const prevTopRef = useRef(getTopLevel(location));
  const forwardStackRef = useRef<string[]>([]);
  const deepestInModuleRef = useRef(location);
  const backTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fwdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const didLongPressRef = useRef<NavKind | null>(null);

  useEffect(() => {
    const previousLocation = prevLocationRef.current;
    const previousTop = prevTopRef.current;
    const currentTop = getTopLevel(location);

    if (currentTop !== previousTop) {
      returnToRef.current = previousLocation || "/";
      deepestInModuleRef.current = location;
      forwardStackRef.current = [];
      try {
        sessionStorage.setItem("pacin-return-to", previousLocation || "/");
      } catch { /* session storage is optional */ }
      prevTopRef.current = currentTop;
    } else if (
      location.split("/").filter(Boolean).length >=
      deepestInModuleRef.current.split("/").filter(Boolean).length
    ) {
      deepestInModuleRef.current = location;
    }

    prevLocationRef.current = location;
  }, [location]);

  const vibrate = () => {
    try {
      if (navigator.vibrate) navigator.vibrate([40, 40, 40]);
    } catch { /* vibration is optional */ }
  };

  const backTap = () => {
    if (location === "/" || location === "") return;
    forwardStackRef.current.push(location);
    setLocation(getOneLevelUp(location));
  };

  const backHold = () => {
    didLongPressRef.current = "back";
    setHolding("back");
    vibrate();
    const target = returnToRef.current || "/";
    if (location !== target) forwardStackRef.current.push(location);
    setLocation(target === location ? "/" : target);
    window.setTimeout(() => setHolding(null), 400);
  };

  const fwdTap = () => {
    const next = forwardStackRef.current.pop();
    if (next) setLocation(next);
  };

  const fwdHold = () => {
    didLongPressRef.current = "fwd";
    setHolding("fwd");
    vibrate();
    const target = deepestInModuleRef.current;
    if (target && target !== location) setLocation(target);
    window.setTimeout(() => setHolding(null), 400);
  };

  const makeHandlers = (kind: NavKind) => {
    const timerRef = kind === "back" ? backTimerRef : fwdTimerRef;
    const onHold = kind === "back" ? backHold : fwdHold;
    const onTap = kind === "back" ? backTap : fwdTap;

    const clearTimer = () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };

    return {
      onPointerDown: (event: ReactPointerEvent<HTMLButtonElement>) => {
        event.preventDefault();
        didLongPressRef.current = null;
        clearTimer();
        timerRef.current = setTimeout(onHold, HOLD_MS);
      },
      onPointerUp: (event: ReactPointerEvent<HTMLButtonElement>) => {
        event.preventDefault();
        clearTimer();
        if (didLongPressRef.current === kind) {
          didLongPressRef.current = null;
          return;
        }
        onTap();
      },
      onPointerLeave: clearTimer,
      onPointerCancel: clearTimer,
      onContextMenu: (event: ReactMouseEvent<HTMLButtonElement>) => event.preventDefault(),
    };
  };

  useEffect(() => () => {
    if (backTimerRef.current) clearTimeout(backTimerRef.current);
    if (fwdTimerRef.current) clearTimeout(fwdTimerRef.current);
  }, []);

  const baseStyle: CSSProperties = {
    position: "fixed",
    bottom: 88,
    zIndex: 99999,
    width: 68,
    height: 68,
    borderRadius: 999,
    background: "#0f172a",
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
  };

  const backHandlers = makeHandlers("back");
  const fwdHandlers = makeHandlers("fwd");

  return (
    <>
      <button
        type="button"
        aria-label="Back - tap one level, hold to return to previous screen"
        {...backHandlers}
        style={{
          ...baseStyle,
          left: 16,
          border: holding === "back" ? "3px solid #22c55e" : "2px solid #22d3ee",
          background: holding === "back" ? "#14532d" : "#0f172a",
        }}
      >
        <span style={{ fontSize: 28, lineHeight: 1 }}>←</span>
        <span style={{ fontSize: 10, lineHeight: 1, marginTop: 2 }}>
          {holding === "back" ? "HOLD..." : "Back"}
        </span>
        <span style={{ fontSize: 8, opacity: 0.7 }}>tap • hold</span>
      </button>

      <button
        type="button"
        aria-label="Forward - tap one step, hold to jump to deepest screen"
        {...fwdHandlers}
        style={{
          ...baseStyle,
          right: 16,
          border: holding === "fwd" ? "3px solid #f59e0b" : "2px solid #fbbf24",
          background: holding === "fwd" ? "#451a03" : "#0f172a",
        }}
      >
        <span style={{ fontSize: 28, lineHeight: 1 }}>→</span>
        <span style={{ fontSize: 10, lineHeight: 1, marginTop: 2 }}>
          {holding === "fwd" ? "HOLD..." : "Fwd"}
        </span>
        <span style={{ fontSize: 8, opacity: 0.7 }}>tap • hold</span>
      </button>
    </>
  );
}
