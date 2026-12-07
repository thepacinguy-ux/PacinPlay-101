import { useEffect, useRef, useState } from "react";

export const MARQUEE_CONTENT =
  "★ WELCOME TO PACINPLAY ★ PLAY PACINHOCKEY V2 ★ RACE, MATCH, POP & PLAY WITH RYGAN ★ NEW GAMES EVERY MONTH ★ ";

export default function PacinGuyTicker() {
  const [paused, setPaused] = useState(false);
  const holdTimer = useRef<number | null>(null);

  const clearHold = () => {
    if (holdTimer.current !== null) window.clearTimeout(holdTimer.current);
    holdTimer.current = null;
  };

  const startHold = () => {
    clearHold();
    holdTimer.current = window.setTimeout(() => setPaused(true), 550);
  };

  const endHold = () => {
    clearHold();
    setPaused(false);
  };

  useEffect(() => () => clearHold(), []);

  return (
    <div
      className={`pacin-guy-ticker${paused ? " is-paused" : ""}`}
      aria-label="PacinPlay top marquee"
      onPointerDown={startHold}
      onPointerUp={endHold}
      onPointerCancel={endHold}
      onPointerLeave={endHold}
    >
      <div className="pacin-guy-ticker-fade" aria-hidden="true" />
      <div className="pacin-guy-ticker-track">
        {[0, 1].map((copy) => (
          <span className="pacin-guy-ticker-segment" key={copy} aria-hidden={copy === 1}>
            <span className="pacin-guy-ticker-item">
              <span className="pacin-guy-ticker-message">{MARQUEE_CONTENT}</span>
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
