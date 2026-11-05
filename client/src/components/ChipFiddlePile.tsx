import { useRef, useState } from "react";

type ChipFiddlePileProps = { chips: number; mode: "casino" | "home" | "garage"; onBet: (amount: number) => void };
const chipValues = [500, 100, 50, 25, 10];

export function ChipFiddlePile({ chips, mode, onBet }: ChipFiddlePileProps) {
  const [trick, setTrick] = useState("TAP TO FIDDLE");
  const holdTimer = useRef<number | null>(null);
  const fiddle = () => { setTrick("CLACK · CHIP TRICK"); if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate([8, 20, 8]); window.setTimeout(() => setTrick("TAP TO FIDDLE"), 900); };
  return <div className={`chip-fiddle-pile mode-${mode}`} onClick={fiddle} onPointerDown={() => { holdTimer.current = window.setTimeout(() => setTrick("RATTLE · HOLD RELEASE"), 450); }} onPointerUp={() => { if (holdTimer.current) window.clearTimeout(holdTimer.current); }} role="button" tabIndex={0} aria-label="Chip fiddle pile">
    <div className="chip-pile-stack">{chipValues.map((value, index) => <span key={value} className={`pile-chip chip-${value}`} style={{ left: `${index * 9}px`, bottom: `${index * 5}px` }}>{value}</span>)}</div>
    <div className="chip-pile-copy"><b>YOUR PILE</b><strong>{chips.toLocaleString()} ⭐</strong><small>{trick}</small><button type="button" onClick={(event) => { event.stopPropagation(); onBet(10); fiddle(); }}>MOVE 10 TO BET</button></div>
  </div>;
}
