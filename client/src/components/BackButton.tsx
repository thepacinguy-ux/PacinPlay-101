import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { ArrowLeft, House } from "lucide-react";
import { useLocation } from "wouter";

type BackButtonProps = { unsaved?: boolean; onSave?: () => void };

export default function BackButton({ unsaved = false, onSave }: BackButtonProps) {
  const [location, navigate] = useLocation();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const timer = useRef<number | null>(null);
  const moved = useRef(false);
  const isHome = location === "/" || location === "";
  const goBack = () => {
    if (isHome) { setConfirmOpen(true); return; }
    if (unsaved) setConfirmOpen(true);
    else window.history.length > 1 ? window.history.back() : navigate("/");
  };
  const goHome = () => { setConfirmOpen(false); navigate("/"); };
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape" && !isHome) { event.preventDefault(); goBack(); } };
    const onPop = () => undefined;
    window.addEventListener("keydown", onKey); window.addEventListener("popstate", onPop);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("popstate", onPop); };
  });
  const down = (event: ReactPointerEvent<HTMLButtonElement>) => {
    moved.current = false;
    timer.current = window.setTimeout(() => { moved.current = true; navigate("/"); }, 600);
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };
  const up = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (timer.current) window.clearTimeout(timer.current);
    event.currentTarget.releasePointerCapture?.(event.pointerId);
    if (!moved.current) goBack();
  };
  if (isHome && !confirmOpen) return null;
  return <>
    <button type="button" className="pacin-global-back" onPointerDown={down} onPointerUp={up} onPointerCancel={up} aria-label={isHome ? "Exit PacinGame" : "Back to previous menu"}>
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
