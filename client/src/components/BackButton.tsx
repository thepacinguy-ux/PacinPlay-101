import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { ArrowLeft, House } from "lucide-react";
import { useLocation } from "wouter";

type BackButtonProps = { unsaved?: boolean; onSave?: () => void };

export default function BackButton({ unsaved = false, onSave }: BackButtonProps) {
  const [location, navigate] = useLocation();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [position, setPosition] = useState(() => {
    try { return JSON.parse(window.localStorage.getItem("pacingame:back-button-position") || '{"x":16,"y":72}') as { x: number; y: number }; } catch { return { x: 16, y: 72 }; }
  });
  const timer = useRef<number | null>(null);
  const moved = useRef(false);
  const origin = useRef({ x: 0, y: 0, left: 16, top: 72 });
  const isHome = location === "/" || location === "";
  const goBack = () => {
    if (isHome) { setConfirmOpen(true); return; }
    if (unsaved) setConfirmOpen(true);
    else navigate("/");
  };
  const goHome = () => { setConfirmOpen(false); navigate("/"); };
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape" && !isHome) { event.preventDefault(); goBack(); } };
    const onPop = () => { if (!isHome) navigate("/"); };
    window.addEventListener("keydown", onKey); window.addEventListener("popstate", onPop);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("popstate", onPop); };
  });
  const down = (event: ReactPointerEvent<HTMLButtonElement>) => {
    moved.current = false;
    origin.current = { x: event.clientX, y: event.clientY, left: position.x, top: position.y };
    timer.current = window.setTimeout(() => { moved.current = true; navigate("/"); }, 600);
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };
  const move = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const dx = event.clientX - origin.current.x;
    const dy = event.clientY - origin.current.y;
    if (Math.hypot(dx, dy) < 6) return;
    moved.current = true;
    if (timer.current) window.clearTimeout(timer.current);
    const next = { x: Math.max(8, Math.min(window.innerWidth - 64, origin.current.left + dx)), y: Math.max(8, Math.min(window.innerHeight - 64, origin.current.top + dy)) };
    setPosition(next);
  };
  const up = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (timer.current) window.clearTimeout(timer.current);
    event.currentTarget.releasePointerCapture?.(event.pointerId);
    if (moved.current && typeof window !== "undefined") window.localStorage.setItem("pacingame:back-button-position", JSON.stringify(position));
    if (!moved.current) goBack();
  };
  if (isHome && !confirmOpen) return null;
  return <>
    <button type="button" className="pacin-global-back" style={{ left: position.x, top: position.y }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} aria-label={isHome ? "Exit PacinGame" : "Back to previous menu"}>
      {isHome ? <House size={24} /> : <ArrowLeft size={26} />}<span>{isHome ? "Exit" : "Back"}</span>
    </button>
    {confirmOpen && <div className="pacin-back-dialog" role="dialog" aria-modal="true" aria-label="Back confirmation">
      <section><h2>{isHome ? "Exit PacinGame?" : "Back to Main Menu?"}</h2><p>{unsaved ? "You have unsaved work." : "Choose where to return."}</p>
        {unsaved && onSave && <button type="button" onClick={() => { onSave(); goHome(); }}>Save &amp; Go Back</button>}
        <button type="button" onClick={goHome}>Go Back Without Saving</button><button type="button" onClick={() => setConfirmOpen(false)}>Stay Here</button>
      </section>
    </div>}
  </>;
}
