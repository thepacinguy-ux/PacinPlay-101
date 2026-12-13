import { getBoundingClientRectSafe } from "@/lib/domMeasure";
import { useEffect, useRef, useState } from "react";

export type JoystickVector = { x: number; y: number };

type DynamicJoystickProps = {
  enabled?: boolean;
  onVectorChange?: (vector: JoystickVector) => void;
  onCommit?: (vector: JoystickVector) => void;
  label?: string;
};

const ZERO: JoystickVector = { x: 0, y: 0 };
const MAX_RADIUS = 58;

export default function DynamicJoystick({ enabled = true, onVectorChange, onCommit, label = "Dynamic joystick control zone" }: DynamicJoystickProps) {
  const zoneRef = useRef<HTMLDivElement>(null);
  const pointerIdRef = useRef<number | null>(null);
  const originRef = useRef({ x: 0, y: 0 });
  const [active, setActive] = useState(false);
  const [origin, setOrigin] = useState({ x: 0, y: 0 });
  const [vector, setVector] = useState<JoystickVector>(ZERO);

  const reset = (commit = false) => {
    if (commit) onCommit?.(vector);
    pointerIdRef.current = null;
    setActive(false);
    setVector(ZERO);
    onVectorChange?.(ZERO);
  };

  useEffect(() => {
    const track = (event: PointerEvent) => {
      if (pointerIdRef.current !== event.pointerId || !zoneRef.current) return;
      const rect = getBoundingClientRectSafe(zoneRef.current);
      let dx = event.clientX - rect.left - originRef.current.x;
      let dy = event.clientY - rect.top - originRef.current.y;
      const distance = Math.hypot(dx, dy);
      if (distance > MAX_RADIUS) { const ratio = MAX_RADIUS / distance; dx *= ratio; dy *= ratio; }
      const next = { x: dx / MAX_RADIUS, y: dy / MAX_RADIUS };
      setVector(next);
      onVectorChange?.(next);
    };
    const release = (event: PointerEvent) => { if (pointerIdRef.current === event.pointerId) reset(true); };
    window.addEventListener("pointermove", track);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    return () => { window.removeEventListener("pointermove", track); window.removeEventListener("pointerup", release); window.removeEventListener("pointercancel", release); };
  }, [onCommit, onVectorChange, vector]);

  useEffect(() => { if (!enabled && pointerIdRef.current !== null) reset(); }, [enabled]);

  const engage = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!enabled || pointerIdRef.current !== null) return;
    const rect = getBoundingClientRectSafe(event.currentTarget);
    const nextOrigin = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    pointerIdRef.current = event.pointerId;
    originRef.current = nextOrigin;
    setOrigin(nextOrigin);
    setActive(true);
    event.currentTarget.setPointerCapture?.(event.pointerId);
    event.preventDefault();
  };

  return <div ref={zoneRef} className={`dynamic-joystick-zone ${enabled ? "enabled" : "disabled"}`} onPointerDown={engage} role="application" aria-label={label} aria-disabled={!enabled}>
    <span className="dynamic-joystick-label">{enabled ? "TOUCH TO STEER" : "JOYSTICK OFF"}</span>
    {active && <div className="dynamic-joystick-base" style={{ left: origin.x, top: origin.y }} aria-hidden="true"><span className="dynamic-joystick-stick" style={{ transform: `translate(calc(-50% + ${vector.x * MAX_RADIUS}px), calc(-50% + ${vector.y * MAX_RADIUS}px))` }} /></div>}
  </div>;
}
