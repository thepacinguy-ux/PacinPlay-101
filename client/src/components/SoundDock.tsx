import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { Grip, Vibrate, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { useSound } from "@/contexts/SoundContext";
import { useHaptics } from "@/contexts/HapticsContext";

type DockPosition = { left: number; top: number };
const POSITION_KEY = "pacin_sound_dock_position";
const COLLAPSED_KEY = "pacin_sound_dock_collapsed";
const DOCK_WIDTH = 150;
const DOCK_HEIGHT = 48;

function readPosition(): DockPosition | null {
  try {
    const stored = localStorage.getItem(POSITION_KEY);
    if (!stored) return null;
    const parsed = JSON.parse(stored) as Partial<DockPosition>;
    return typeof parsed.left === "number" && typeof parsed.top === "number" ? parsed as DockPosition : null;
  } catch {
    return null;
  }
}

function clampPosition(position: DockPosition): DockPosition {
  const maxLeft = Math.max(8, window.innerWidth - DOCK_WIDTH - 8);
  const maxTop = Math.max(8, window.innerHeight - DOCK_HEIGHT - 8);
  return { left: Math.min(maxLeft, Math.max(8, position.left)), top: Math.min(maxTop, Math.max(8, position.top)) };
}

export default function SoundDock() {
  const [location] = useLocation();
  const { soundEnabled, toggleSound } = useSound();
  const { hapticsEnabled, toggleHaptics } = useHaptics();
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSED_KEY) === "true");
  const [position, setPosition] = useState<DockPosition | null>(() => readPosition());
  const dragRef = useRef<{ pointerId: number; startX: number; startY: number; origin: DockPosition; moved: boolean } | null>(null);

  useEffect(() => {
    if (!position) return;
    localStorage.setItem(POSITION_KEY, JSON.stringify(position));
  }, [position]);

  useEffect(() => {
    const onResize = () => setPosition((current) => current ? clampPosition(current) : current);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  if (location === "/hockey") return null;

  const toggleCollapsed = () => {
    setCollapsed((value) => {
      const next = !value;
      localStorage.setItem(COLLAPSED_KEY, String(next));
      return next;
    });
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType !== "touch") return;
    const origin = position ?? { left: Math.max(8, window.innerWidth - DOCK_WIDTH - 16), top: Math.max(8, window.innerHeight - DOCK_HEIGHT - 16) };
    dragRef.current = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, origin, moved: false };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const deltaX = event.clientX - drag.startX;
    const deltaY = event.clientY - drag.startY;
    if (Math.hypot(deltaX, deltaY) > 5) drag.moved = true;
    if (!drag.moved) return;
    setPosition(clampPosition({ left: drag.origin.left + deltaX, top: drag.origin.top + deltaY }));
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    event.currentTarget.releasePointerCapture?.(event.pointerId);
  };

  const style = position ? { left: `${position.left}px`, top: `${position.top}px`, right: "auto", bottom: "auto" } : undefined;

  return (
    <div className={`sound-dock ${collapsed ? "is-collapsed" : ""}`} style={style} aria-label="Global sound controls">
      <div className="sound-dock-handle" onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={handlePointerUp} onPointerCancel={handlePointerUp} title="Drag sound controls">
        <Grip size={13} aria-hidden="true" />
        <span className="sound-dock-label">Sound</span>
        <button type="button" className="sound-dock-collapse" onClick={(event) => { if (dragRef.current?.moved) return; event.stopPropagation(); toggleCollapsed(); }} aria-label={collapsed ? "Expand sound controls" : "Collapse sound controls"} aria-expanded={!collapsed}>{collapsed ? "＋" : "−"}</button>
      </div>
      {!collapsed && <Button type="button" variant="outline" size="sm" className="sound-toggle" onClick={toggleSound} aria-pressed={soundEnabled} title={soundEnabled ? "Turn sound off" : "Turn sound on"}>
        {soundEnabled ? <Volume2 size={15} aria-hidden="true" /> : <VolumeX size={15} aria-hidden="true" />}
        <span>{soundEnabled ? "Sound On" : "Sound Off"}</span>
      </Button>}
      {!collapsed && <Button type="button" variant="outline" size="sm" className="sound-toggle haptics-toggle" onClick={toggleHaptics} aria-pressed={hapticsEnabled} title={hapticsEnabled ? "Turn vibrations off" : "Turn vibrations on"} data-no-haptics="true">
        <Vibrate size={15} aria-hidden="true" />
        <span>{hapticsEnabled ? "Vibration On" : "Vibration Off"}</span>
      </Button>}
    </div>
  );
}
