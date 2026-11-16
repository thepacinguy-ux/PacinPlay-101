import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { ArrowLeft, ArrowRight, House } from "lucide-react";
import { useLocation } from "wouter";

type BackButtonProps = { unsaved?: boolean; onSave?: () => void };

type Position = { x: number; y: number };

const HOME_ROUTES = new Set(["g", "ai", "offline", "toronto", "mymy"]);

function getModuleMainPath(location: string) {
  const path = location.split("?")[0].split("#")[0];
  const segments = path.split("/").filter(Boolean);
  if (segments.length <= 1 || HOME_ROUTES.has(segments[0])) return "/";
  return `/${segments[0]}`;
}

export default function BackButton({ unsaved = false, onSave }: BackButtonProps) {
  const [location, navigate] = useLocation();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [returnTarget, setReturnTarget] = useState("/");
  const [forwardTarget, setForwardTarget] = useState<string | null>(null);
  const [position, setPosition] = useState<Position>(() => {
    try {
      return JSON.parse(window.localStorage.getItem("pacingame:back-button-position") || '{"x":16,"y":72}') as Position;
    } catch {
      return { x: 16, y: 72 };
    }
  });
  const timer = useRef<number | null>(null);
  const longPressFired = useRef(false);
  const moved = useRef(false);
  const origin = useRef({ x: 0, y: 0, left: 16, top: 72 });
  const isHome = location === "/" || location === "";
  const moduleMainPath = getModuleMainPath(location);

  const openReturnConfirmation = (target: string) => {
    setReturnTarget(target);
    setConfirmOpen(true);
  };

  const goBack = () => {
    if (isHome) {
      openReturnConfirmation("/");
      return;
    }
    const target = moduleMainPath;
    setForwardTarget(location);
    if (unsaved) openReturnConfirmation(target);
    else navigate(target);
  };

  const goHome = () => {
    setConfirmOpen(false);
    if (returnTarget !== "/") setForwardTarget(location);
    navigate(returnTarget);
  };

  const goForward = () => {
    if (!forwardTarget) return;
    const target = forwardTarget;
    setForwardTarget(null);
    setConfirmOpen(false);
    navigate(target);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isHome) {
        event.preventDefault();
        goBack();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  useEffect(() => {
    const onPop = () => {
      if (!isHome) navigate(moduleMainPath);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [isHome, moduleMainPath, navigate]);

  useEffect(() => () => {
    if (timer.current) window.clearTimeout(timer.current);
  }, []);

  const down = (event: ReactPointerEvent<HTMLButtonElement>) => {
    longPressFired.current = false;
    moved.current = false;
    origin.current = { x: event.clientX, y: event.clientY, left: position.x, top: position.y };
    timer.current = window.setTimeout(() => {
      longPressFired.current = true;
      moved.current = true;
      if (!isHome) {
        setForwardTarget(location);
        navigate(moduleMainPath);
        if (navigator.vibrate) navigator.vibrate(50);
      }
    }, 600);
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const move = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const dx = event.clientX - origin.current.x;
    const dy = event.clientY - origin.current.y;
    if (Math.hypot(dx, dy) < 6) return;
    moved.current = true;
    if (timer.current) window.clearTimeout(timer.current);
    const next = {
      x: Math.max(8, Math.min(window.innerWidth - 64, origin.current.left + dx)),
      y: Math.max(8, Math.min(window.innerHeight - 64, origin.current.top + dy)),
    };
    setPosition(next);
  };

  const up = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = null;
    event.currentTarget.releasePointerCapture?.(event.pointerId);
    if (moved.current && typeof window !== "undefined") {
      window.localStorage.setItem("pacingame:back-button-position", JSON.stringify(position));
    }
    if (!moved.current && !longPressFired.current) goBack();
  };

  return <>
    {!isHome && <button
      type="button"
      className="pacin-global-back"
      style={{ left: position.x, top: position.y }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onContextMenu={(event) => event.preventDefault()}
      aria-label="Back to module main; long-press for forward"
    >
      <ArrowLeft size={26} /><span>Back</span>
    </button>}

    {forwardTarget && <button
      type="button"
      className="pacin-forward-button"
      onClick={goForward}
      aria-label="Forward to the screen you just left"
    >
      <ArrowRight size={18} /> <span>FWD</span>
    </button>}

    {confirmOpen && <div className="pacin-back-dialog" role="dialog" aria-modal="true" aria-label="Back confirmation">
      <section>
        <h2>{isHome ? "Exit PacinGame?" : "Back to Module Main?"}</h2>
        <p>{unsaved ? "You have unsaved work." : "Choose where to return."}</p>
        {unsaved && onSave && <button type="button" onClick={() => { onSave(); goHome(); }}>Save &amp; Go Back</button>}
        <button type="button" onClick={goHome}>Go Back Without Saving</button>
        <button type="button" onClick={() => setConfirmOpen(false)}>Stay Here</button>
      </section>
    </div>}
  </>;
}
