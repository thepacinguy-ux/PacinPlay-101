import { useEffect, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent, type MutableRefObject, type PointerEvent as ReactPointerEvent } from "react";
import { useLocation } from "wouter";
import { useDraggable } from "./useDraggable";

const HOLD_MS = 600;
type NavKind = "back" | "fwd" | "menu";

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

export default function GlobalFloatingNav({ onOpenMenu }: { onOpenMenu: () => void }) {
  const [location, setLocation] = useLocation();
  const [holding, setHolding] = useState<NavKind | null>(null);
  const returnToRef = useRef("/");
  const prevLocationRef = useRef(location);
  const prevTopRef = useRef(getTopLevel(location));
  const forwardStackRef = useRef<string[]>([]);
  const deepestRef = useRef(location);
  const backTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fwdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const menuTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const didLongPress = useRef<NavKind | null>(null);

  const backDrag = useDraggable("back", {
    x: 16,
    y: Math.max(8, window.innerHeight - 160),
  });
  const fwdDrag = useDraggable("fwd", {
    x: Math.max(8, window.innerWidth - 84),
    y: Math.max(8, window.innerHeight - 160),
  });
  const menuDrag = useDraggable("menu", {
    x: Math.max(8, window.innerWidth - 180),
    y: 16,
  });

  useEffect(() => {
    const previousLocation = prevLocationRef.current;
    const previousTop = prevTopRef.current;
    const currentTop = getTopLevel(location);
    if (currentTop !== previousTop) {
      returnToRef.current = previousLocation || "/";
      deepestRef.current = location;
      forwardStackRef.current = [];
      try { sessionStorage.setItem("pacin-return-to", previousLocation || "/"); } catch { /* optional */ }
      prevTopRef.current = currentTop;
    } else if (location.split("/").filter(Boolean).length >= deepestRef.current.split("/").filter(Boolean).length) {
      deepestRef.current = location;
    }
    prevLocationRef.current = location;
  }, [location]);

  const vibrate = () => {
    try { if (navigator.vibrate) navigator.vibrate([40, 40, 40]); } catch { /* optional */ }
  };

  const backTap = () => {
    if (location === "/" || location === "") return;
    forwardStackRef.current.push(location);
    setLocation(getOneLevelUp(location));
  };
  const backHold = () => {
    didLongPress.current = "back";
    setHolding("back");
    vibrate();
    if (location !== returnToRef.current) forwardStackRef.current.push(location);
    setLocation(returnToRef.current === location ? "/" : returnToRef.current || "/");
    window.setTimeout(() => setHolding(null), 400);
  };
  const fwdTap = () => {
    const next = forwardStackRef.current.pop();
    if (next) setLocation(next);
  };
  const fwdHold = () => {
    didLongPress.current = "fwd";
    setHolding("fwd");
    vibrate();
    if (deepestRef.current !== location) setLocation(deepestRef.current);
    window.setTimeout(() => setHolding(null), 400);
  };
  const menuTap = () => onOpenMenu();

  const pressHandlers = (
    kind: NavKind,
    drag: ReturnType<typeof useDraggable>,
    onTap: () => void,
    onHold: () => void,
    timerRef: MutableRefObject<ReturnType<typeof setTimeout> | null>,
  ) => ({
    onPointerDown: (event: ReactPointerEvent<HTMLElement>) => {
      drag.onPointerDown(event);
      didLongPress.current = null;
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        if (drag.dragRef.current?.moved) return;
        didLongPress.current = kind;
        setHolding(kind);
        vibrate();
        onHold();
      }, HOLD_MS);
    },
    onPointerMove: (event: ReactPointerEvent<HTMLElement>) => {
      drag.onPointerMove(event);
      if (drag.dragRef.current?.moved && timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    },
    onPointerUp: (event: ReactPointerEvent<HTMLElement>) => {
      const wasDragged = drag.dragRef.current?.moved;
      drag.onPointerUp(event);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = null;
      if (wasDragged) return;
      if (didLongPress.current === kind) {
        didLongPress.current = null;
        return;
      }
      onTap();
    },
    onPointerCancel: (event: ReactPointerEvent<HTMLElement>) => {
      drag.onPointerUp(event);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = null;
    },
    onContextMenu: (event: ReactMouseEvent<HTMLElement>) => event.preventDefault(),
  });

  useEffect(() => () => {
    if (backTimer.current) clearTimeout(backTimer.current);
    if (fwdTimer.current) clearTimeout(fwdTimer.current);
    if (menuTimer.current) clearTimeout(menuTimer.current);
  }, []);

  const buttonBase: CSSProperties = {
    position: "fixed",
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
    cursor: "grab",
  };

  return (
    <>
      <button type="button" aria-label="Back - tap one level, hold to return, drag to move" {...pressHandlers("back", backDrag, backTap, backHold, backTimer)} style={{ ...buttonBase, left: backDrag.pos.x, top: backDrag.pos.y, border: holding === "back" ? "3px solid #22c55e" : "2px solid #22d3ee", background: holding === "back" ? "#14532d" : "#0f172a" }}>
        <span style={{ fontSize: 28, lineHeight: 1 }}>←</span>
        <span style={{ fontSize: 10 }}>Back</span>
        <span style={{ fontSize: 8, opacity: 0.7 }}>{holding === "back" ? "HOLD..." : "tap • hold • drag"}</span>
      </button>

      <button type="button" aria-label="Forward - tap one step, hold to deepest screen, drag to move" {...pressHandlers("fwd", fwdDrag, fwdTap, fwdHold, fwdTimer)} style={{ ...buttonBase, left: fwdDrag.pos.x, top: fwdDrag.pos.y, border: holding === "fwd" ? "3px solid #f59e0b" : "2px solid #fbbf24", background: holding === "fwd" ? "#451a03" : "#0f172a" }}>
        <span style={{ fontSize: 28, lineHeight: 1 }}>→</span>
        <span style={{ fontSize: 10 }}>Fwd</span>
        <span style={{ fontSize: 8, opacity: 0.7 }}>{holding === "fwd" ? "HOLD..." : "tap • hold • drag"}</span>
      </button>

      <button type="button" aria-label="Open PacinGame menu; drag to move" {...pressHandlers("menu", menuDrag, menuTap, menuTap, menuTimer)} style={{ position: "fixed", left: menuDrag.pos.x, top: menuDrag.pos.y, zIndex: 99999, height: 44, minWidth: 120, padding: "0 16px", borderRadius: 999, border: holding === "menu" ? "3px solid #fff" : "2px solid #22c55e", background: "#16a34a", color: "#fff", fontWeight: 700, fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, boxShadow: "0 8px 24px rgba(0,0,0,0.5)", touchAction: "none", userSelect: "none", WebkitUserSelect: "none", cursor: "grab" }}>
        <span>☰</span> Menu
      </button>
    </>
  );
}
