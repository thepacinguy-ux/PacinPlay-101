import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { useLocation } from "wouter";

type Mode = "top" | "floating";
type Position = { x: number; y: number };

const MODE_KEY = "@toolbar_mode";
const POSITION_KEY = "@toolbar_float_pos";

function readPosition(): Position {
  try {
    const value = JSON.parse(window.localStorage.getItem(POSITION_KEY) || "null") as Partial<Position> | null;
    return {
      x: typeof value?.x === "number" ? value.x : 16,
      y: typeof value?.y === "number" ? value.y : 320,
    };
  } catch {
    return { x: 16, y: 320 };
  }
}

function dispatchShellTarget(target: "dashboard" | "search") {
  window.dispatchEvent(new CustomEvent("pacingame:shell-nav", { detail: target }));
}

export default function OperatorToolbar() {
  const [, navigate] = useLocation();
  const [mode, setMode] = useState<Mode>(() => {
    const saved = window.localStorage.getItem(MODE_KEY);
    return saved === "floating" ? "floating" : "top";
  });
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [position, setPosition] = useState<Position>(readPosition);
  const drag = useRef<{ dx: number; dy: number; dragging: boolean } | null>(null);
  const [dotPos, setDotPos] = useState<Position>(() => {
    try {
      return JSON.parse(window.localStorage.getItem("@toolbar_dot_pos") || '{"x":0,"y":0}') as Position;
    } catch {
      return { x: 0, y: 0 };
    }
  });
  const dotDrag = useRef({ startX: 0, startY: 0, origX: 0, origY: 0, moved: false, dragging: false });
  const longPress = useRef<number | null>(null);

  useEffect(() => {
    window.localStorage.setItem(MODE_KEY, mode);
  }, [mode]);
  useEffect(() => {
    window.localStorage.setItem(POSITION_KEY, JSON.stringify(position));
  }, [position]);
  useEffect(() => {
    window.localStorage.setItem("@toolbar_dot_pos", JSON.stringify(dotPos));
  }, [dotPos]);
  useEffect(() => () => {
    if (longPress.current !== null) window.clearTimeout(longPress.current);
  }, []);

  const goBack = () => {
    if (window.history.length > 1) window.history.back();
    else dispatchShellTarget("dashboard");
  };
  const goForward = () => {
    if (window.history.length > 1) window.history.forward();
    else dispatchShellTarget("search");
  };
  const clearLongPress = () => {
    if (longPress.current !== null) window.clearTimeout(longPress.current);
    longPress.current = null;
  };
  const startLongPress = (callback: () => void) => {
    clearLongPress();
    longPress.current = window.setTimeout(callback, 600);
  };
  const startDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    drag.current = {
      dx: event.clientX - position.x,
      dy: event.clientY - position.y,
      dragging: true,
    };
    event.currentTarget.setPointerCapture?.(event.pointerId);
    startLongPress(() => {
      setHidden(true);
      setMenuOpen(false);
    });
  };
  const moveDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (!current?.dragging) return;
    const nextX = event.clientX - current.dx;
    const nextY = event.clientY - current.dy;
    if (Math.abs(nextX - position.x) > 6 || Math.abs(nextY - position.y) > 6)
      clearLongPress();
    setPosition({
      x: Math.max(0, Math.min(window.innerWidth - 190, nextX)),
      y: Math.max(0, Math.min(window.innerHeight - 70, nextY)),
    });
  };
  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    drag.current = null;
    clearLongPress();
    event.currentTarget.releasePointerCapture?.(event.pointerId);
  };
  const startDotDrag = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const defaultX = Math.max(0, window.innerWidth - 60);
    const defaultY = Math.max(0, window.innerHeight - 140);
    const origX = dotPos.x === 0 && dotPos.y === 0 ? defaultX : dotPos.x;
    const origY = dotPos.x === 0 && dotPos.y === 0 ? defaultY : dotPos.y;
    dotDrag.current = {
      startX: event.clientX,
      startY: event.clientY,
      origX,
      origY,
      moved: false,
      dragging: true,
    };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };
  const moveDotDrag = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const current = dotDrag.current;
    if (!current.dragging) return;
    const deltaX = event.clientX - current.startX;
    const deltaY = event.clientY - current.startY;
    if (!current.moved && Math.hypot(deltaX, deltaY) > 8) current.moved = true;
    if (!current.moved) return;
    setDotPos({
      x: Math.max(0, Math.min(window.innerWidth - 56, current.origX + deltaX)),
      y: Math.max(0, Math.min(window.innerHeight - 56, current.origY + deltaY)),
    });
  };
  const endDotDrag = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const moved = dotDrag.current.moved;
    dotDrag.current.dragging = false;
    event.currentTarget.releasePointerCapture?.(event.pointerId);
    if (!moved) setHidden(false);
  };
  const openFullMenu = () => {
    setMenuOpen(false);
    window.dispatchEvent(new CustomEvent("pacingame:open-global-menu"));
  };
  const openShellTab = (target: "dashboard" | "search") => {
    setMenuOpen(false);
    dispatchShellTarget(target);
  };

  if (hidden) {
    const hasCustomDotPosition = dotPos.x !== 0 || dotPos.y !== 0;
    const dotStyle = hasCustomDotPosition
      ? {
          left: dotPos.x,
          top: dotPos.y,
          right: "auto",
          bottom: "auto",
          width: 48,
          height: 48,
          borderRadius: 24,
          background: "#0A1628",
          color: "#fff",
          fontSize: 20,
          zIndex: 100,
          touchAction: "none" as const,
          cursor: "grab",
        }
      : {
          left: "auto",
          top: "auto",
          right: 12,
          bottom: "calc(92px + env(safe-area-inset-bottom))",
          width: 48,
          height: 48,
          borderRadius: 24,
          background: "#0A1628",
          color: "#fff",
          fontSize: 20,
          zIndex: 100,
          touchAction: "none" as const,
          cursor: "grab",
        };
    return (
      <button
        type="button"
        aria-label="Show toolbar"
        className="operator-toolbar-restore"
        title="Drag to move · Tap to show toolbar"
        style={dotStyle}
        onPointerDown={startDotDrag}
        onPointerMove={moveDotDrag}
        onPointerUp={endDotDrag}
        onPointerCancel={event => {
          dotDrag.current.dragging = false;
          event.currentTarget.releasePointerCapture?.(event.pointerId);
        }}
      >
        ⊞
      </button>
    );
  }

  const menu = menuOpen ? (
    <div className="operator-toolbar-menu" role="menu">
      <button type="button" onClick={() => openShellTab("dashboard")}>⊞ Dashboard</button>
      <button type="button" onClick={() => openShellTab("search")}>⌕ Search</button>
      <button type="button" onClick={() => { setMenuOpen(false); navigate("/doll"); }}>♙ Wellness Doll</button>
      <button type="button" onClick={openFullMenu}>☰ Full Operator Menu</button>
    </div>
  ) : null;

  if (mode === "top") {
    return (
      <div className="operator-toolbar-top" role="toolbar" aria-label="Operator navigation toolbar">
        <button type="button" onClick={goBack} aria-label="Go back">← Back</button>
        <button type="button" onClick={goForward} aria-label="Go forward">Fwd →</button>
        <button type="button" onClick={() => setMenuOpen(value => !value)} aria-label="Open menu">☰ Menu</button>
        <button type="button" onClick={() => setMode("floating")} aria-label="Switch to floating buttons">Floating ○</button>
        <button
          type="button"
          className="operator-toolbar-hide"
          onPointerDown={() => startLongPress(() => setHidden(true))}
          onPointerUp={clearLongPress}
          onPointerCancel={clearLongPress}
          onClick={() => setHidden(true)}
          aria-label="Hide toolbar"
        >
          Hide
        </button>
        {menu}
      </div>
    );
  }

  return (
    <div
      className="operator-toolbar-floating"
      style={{ left: position.x, top: position.y }}
      onPointerDown={startDrag}
      onPointerMove={moveDrag}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      <span aria-hidden="true">⠿</span>
      <button type="button" onClick={goBack} aria-label="Go back">←</button>
      <button type="button" onClick={() => setMenuOpen(value => !value)} aria-label="Open menu">☰</button>
      <button type="button" onClick={goForward} aria-label="Go forward">→</button>
      <button type="button" className="operator-toolbar-dock" onClick={() => setMode("top")} aria-label="Dock to top">⬆ Dock</button>
      {menu}
    </div>
  );
}
