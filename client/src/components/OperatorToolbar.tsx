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
  const longPress = useRef<number | null>(null);

  useEffect(() => {
    window.localStorage.setItem(MODE_KEY, mode);
  }, [mode]);
  useEffect(() => {
    window.localStorage.setItem(POSITION_KEY, JSON.stringify(position));
  }, [position]);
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
  const openFullMenu = () => {
    setMenuOpen(false);
    window.dispatchEvent(new CustomEvent("pacingame:open-global-menu"));
  };
  const openShellTab = (target: "dashboard" | "search") => {
    setMenuOpen(false);
    dispatchShellTarget(target);
  };

  if (hidden) {
    return (
      <button
        type="button"
        aria-label="Show toolbar"
        className="operator-toolbar-restore"
        onClick={() => setHidden(false)}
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
