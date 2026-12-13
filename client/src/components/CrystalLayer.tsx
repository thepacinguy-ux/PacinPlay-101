import { getBoundingClientRectSafe } from "@/lib/domMeasure";
import { useState, type PointerEvent } from "react";

export type Crystal = { id: string; x: number; y: number; color?: string };

/** Shared touch-safe draggable crystal layer for canvas and board modules. */
export default function CrystalLayer({ crystals, onMove }: { crystals: Crystal[]; onMove?: (id: string, x: number, y: number) => void }) {
  const [dragging, setDragging] = useState<string | null>(null);
  const move = (event: PointerEvent<HTMLDivElement>, crystal: Crystal) => {
    if (dragging !== crystal.id) return;
    const rect = getBoundingClientRectSafe(event.currentTarget.parentElement);
    if (!rect) return;
    onMove?.(crystal.id, Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100)), Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100)));
  };
  return <div className="crystal-layer" aria-label="Draggable crystals">{crystals.map((crystal) => <div key={crystal.id} data-crystal={crystal.id} role="slider" tabIndex={0} aria-label={`Crystal ${crystal.id}`} style={{ position: "absolute", left: `${crystal.x}%`, top: `${crystal.y}%`, width: 18, height: 18, borderRadius: "50%", background: crystal.color ?? "#67e8f9", boxShadow: `0 0 14px ${crystal.color ?? "#67e8f9"}` }} onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); setDragging(crystal.id); }} onPointerMove={(event) => move(event, crystal)} onPointerUp={(event) => { event.currentTarget.releasePointerCapture?.(event.pointerId); setDragging(null); }} onPointerCancel={() => setDragging(null)} />)}</div>;
}
