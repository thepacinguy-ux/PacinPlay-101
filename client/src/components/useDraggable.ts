import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";

type Pos = { x: number; y: number };

type DragState = {
  startX: number;
  startY: number;
  origX: number;
  origY: number;
  moved: boolean;
};

function readPosition(key: string, fallback: Pos): Pos {
  try {
    const saved = localStorage.getItem(`pacin-pos-${key}`);
    if (saved) {
      const parsed = JSON.parse(saved) as Partial<Pos>;
      if (typeof parsed.x === "number" && typeof parsed.y === "number") return parsed as Pos;
    }
  } catch { /* local persistence is optional */ }
  return fallback;
}

export function useDraggable(key: string, defaultPos: Pos) {
  const [pos, setPos] = useState<Pos>(() => readPosition(key, defaultPos));
  const dragRef = useRef<DragState | null>(null);

  const clamp = (x: number, y: number): Pos => {
    const maxX = Math.max(8, window.innerWidth - 76);
    const maxY = Math.max(8, window.innerHeight - 76);
    return {
      x: Math.max(8, Math.min(maxX, x)),
      y: Math.max(8, Math.min(maxY, y)),
    };
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    dragRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      origX: pos.x,
      origY: pos.y,
      moved: false,
    };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (Math.abs(dx) > 12 || Math.abs(dy) > 12) drag.moved = true;
    if (drag.moved) setPos(clamp(drag.origX + dx, drag.origY + dy));
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    event.currentTarget.releasePointerCapture?.(event.pointerId);
    if (drag.moved) {
      const next = clamp(drag.origX + (event.clientX - drag.startX), drag.origY + (event.clientY - drag.startY));
      setPos(next);
      try { localStorage.setItem(`pacin-pos-${key}`, JSON.stringify(next)); } catch { /* optional */ }
    }
    dragRef.current = null;
  };

  return { pos, onPointerDown, onPointerMove, onPointerUp, dragRef };
}

export type { Pos };
