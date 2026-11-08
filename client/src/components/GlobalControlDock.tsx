import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { ChevronDown, ChevronUp, Grip, House, LockKeyhole, Menu, Moon, RefreshCw, Sparkles, Star, Sun, UnlockKeyhole, Vibrate, Volume2, VolumeX, X } from "lucide-react";
import { useLocation } from "wouter";
import { useSound } from "@/contexts/SoundContext";
import { useHaptics } from "@/contexts/HapticsContext";
import { useTheme, type Theme } from "@/contexts/ThemeContext";
import BillingSheet from "@/components/BillingSheet";

type DockPosition = { left: number; top: number };
const POSITION_KEY = "pacin_global_control_position";
const FAB_SIZE = 52;
// The operator requested full-device movement. Keep the entire FAB visible,
// but permit its bounds to reach all four viewport edges.
const EDGE = 0;
const FAVORITE_THUMBS: Record<string, string> = { "/pop": "🫧", "/car": "🚗", "/portal": "🌀", "/pong": "🏓", "/fit": "💪", "/words": "📝", "/gear": "⚙️", "/prince": "🤴" };
const THEMES: ReadonlyArray<{ id: Theme; label: string; icon: typeof Sun }> = [
  { id: "light", label: "Bright", icon: Sun },
  { id: "dark", label: "Dark", icon: Moon },
  { id: "optimal", label: "Optimal", icon: Sparkles },
];

function readPosition(): DockPosition | null {
  try {
    const stored = window.localStorage.getItem(POSITION_KEY);
    if (!stored) return null;
    const parsed = JSON.parse(stored) as Partial<DockPosition>;
    return typeof parsed.left === "number" && typeof parsed.top === "number" ? parsed as DockPosition : null;
  } catch {
    return null;
  }
}

function clampPosition(position: DockPosition): DockPosition {
  const maxLeft = Math.max(EDGE, window.innerWidth - FAB_SIZE - EDGE);
  const maxTop = Math.max(EDGE, window.innerHeight - FAB_SIZE - EDGE);
  return { left: Math.min(maxLeft, Math.max(EDGE, position.left)), top: Math.min(maxTop, Math.max(EDGE, position.top)) };
}

export default function GlobalControlDock() {
  const [location, navigate] = useLocation();
  const { soundEnabled, toggleSound } = useSound();
  const { hapticsEnabled, toggleHaptics } = useHaptics();
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [showFavsOnly, setShowFavsOnly] = useState<boolean>(() => window.localStorage.getItem("pacingame:favorites-only") === "true");
  const [favoritesOpen, setFavoritesOpen] = useState(false);
  const [billingOpen, setBillingOpen] = useState(false);
  const [quitPrompt, setQuitPrompt] = useState(false);
  const [wakeLocked, setWakeLocked] = useState(false);
  const [wakeSupported] = useState(() => "wakeLock" in navigator);
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);
  const [position, setPosition] = useState<DockPosition | null>(() => readPosition());
  const dragRef = useRef<{ pointerId: number; startX: number; startY: number; origin: DockPosition; moved: boolean } | null>(null);

  useEffect(() => {
    if (position) window.localStorage.setItem(POSITION_KEY, JSON.stringify(position));
  }, [position]);

  useEffect(() => {
    const onResize = () => setPosition((current) => current ? clampPosition(current) : current);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const handlePointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0 && event.pointerType !== "touch") return;
    const origin = position ?? { left: Math.max(EDGE, window.innerWidth - FAB_SIZE - 20), top: Math.max(EDGE, window.innerHeight - FAB_SIZE - 24) };
    dragRef.current = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, origin, moved: false };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (Math.hypot(dx, dy) > 5) drag.moved = true;
    if (drag.moved) setPosition(clampPosition({ left: drag.origin.left + dx, top: drag.origin.top + dy }));
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    event.currentTarget.releasePointerCapture?.(event.pointerId);
    if (!drag.moved) setOpen((value) => !value);
  };

  const style = position ? { left: `${position.left}px`, top: `${position.top}px`, right: "auto", bottom: "auto" } : undefined;
  const toggleFavoritesFilter = () => {
    setShowFavsOnly((current) => {
      const next = !current;
      window.localStorage.setItem("pacingame:favorites-only", String(next));
      window.dispatchEvent(new CustomEvent("pacingame:favorites-filter", { detail: next }));
      return next;
    });
  };

  const saveCurrent = () => window.dispatchEvent(new CustomEvent("pacingame:save-current"));
  const requestQuit = () => {
    const hasUnsavedProcessorWork = window.localStorage.getItem("pacin_processor_documents_v2:dirty") === "1";
    if (hasUnsavedProcessorWork && location !== "/" && location !== "") setQuitPrompt(true);
    else navigate("/");
  };

  const favoriteRoutes = (() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem("pacingame:favorites") || "[]");
      return Array.isArray(saved) ? saved.filter((route): route is string => typeof route === "string").slice(0, 10) : [];
    } catch { return []; }
  })();

  const toggleWakeLock = async () => {
    if (!wakeSupported) return;
    if (wakeLockRef.current) {
      await wakeLockRef.current.release().catch(() => undefined);
      wakeLockRef.current = null;
      setWakeLocked(false);
      return;
    }
    try {
      wakeLockRef.current = await navigator.wakeLock.request("screen");
      setWakeLocked(true);
      wakeLockRef.current.addEventListener("release", () => { wakeLockRef.current = null; setWakeLocked(false); });
    } catch { setWakeLocked(false); }
  };

  useEffect(() => {
    const restore = () => { if (document.visibilityState === "visible" && wakeLocked && !wakeLockRef.current) void toggleWakeLock(); };
    document.addEventListener("visibilitychange", restore);
    return () => document.removeEventListener("visibilitychange", restore);
  }, [wakeLocked]);

  return (
    <aside className={`p-global-dock${open ? " is-open" : ""}`} style={style} aria-label="Global PacinGame controls">
      {open && <div id="pGlobalMenu" className="p-global-menu" role="menu">
        <div className="p-global-menu-title"><Grip size={12} aria-hidden="true" /> MASTER SYSTEM</div>
        <button type="button" className="p-global-refresh" role="menuitem" data-no-haptics="true" onClick={() => { setOpen(false); window.location.reload(); }}>
          <RefreshCw size={18} aria-hidden="true" /><span>REFRESH APP</span>
        </button>
        <button type="button" className="p-global-save" role="menuitem" data-no-haptics="true" onClick={() => { saveCurrent(); setOpen(false); }}>
          <span aria-hidden="true">💾</span><span>SAVE TO DEVICE</span><b>OFFLINE</b>
        </button>
        <button type="button" className="p-global-item p-global-billing" role="menuitem" data-no-haptics="true" onClick={() => setBillingOpen(true)}><span>👥</span><span>Billing / Pass-and-Play</span><b>LOCAL</b></button>
        <button type="button" className="p-global-item" role="menuitem" data-no-haptics="true" onClick={toggleSound} aria-pressed={soundEnabled}>
          {soundEnabled ? <Volume2 size={15} aria-hidden="true" /> : <VolumeX size={15} aria-hidden="true" />}<span>Sound</span><b>{soundEnabled ? "ON" : "OFF"}</b>
        </button>
        <button type="button" className="p-global-item" role="menuitem" data-no-haptics="true" onClick={toggleHaptics} aria-pressed={hapticsEnabled}>
          <Vibrate size={15} aria-hidden="true" /><span>Vibration</span><b>{hapticsEnabled ? "ON" : "OFF"}</b>
        </button>
        <button type="button" className="p-global-item" role="menuitem" data-no-haptics="true" onClick={toggleFavoritesFilter} aria-pressed={showFavsOnly}>
          <Star size={15} aria-hidden="true" /><span>Favorites</span><b>{showFavsOnly ? "ON" : "OFF"}</b>
        </button>
        <button type="button" className="p-global-item" role="menuitem" data-no-haptics="true" onClick={() => { setOpen(false); window.dispatchEvent(new CustomEvent("pacingame:open-favorites")); }}>
          <Star size={15} aria-hidden="true" /><span>Manage Favourites</span><b>10</b>
        </button>
        <button type="button" className="p-global-item" role="menuitem" data-no-haptics="true" onClick={() => window.dispatchEvent(new CustomEvent("pacingame:toggle-all", { detail: true }))}>
          <ChevronDown size={15} aria-hidden="true" /><span>Expand all lists</span><b>ALL</b>
        </button>
        <button type="button" className="p-global-item" role="menuitem" data-no-haptics="true" onClick={() => window.dispatchEvent(new CustomEvent("pacingame:toggle-all", { detail: false }))}>
          <ChevronUp size={15} aria-hidden="true" /><span>Collapse all lists</span><b>ALL</b>
        </button>
        <button type="button" className="p-global-item" role="menuitem" data-no-haptics="true" onClick={() => void toggleWakeLock()} aria-pressed={wakeLocked}>
          {wakeLocked ? <LockKeyhole size={15} aria-hidden="true" /> : <UnlockKeyhole size={15} aria-hidden="true" />}<span>Screen lock blocker</span><b>{wakeSupported ? (wakeLocked ? "ON" : "OFF") : "N/A"}</b>
        </button>
        <button type="button" className="p-global-item" role="menuitem" data-no-haptics="true" onClick={() => setFavoritesOpen((value) => !value)} aria-expanded={favoritesOpen}>
          <Star size={15} aria-hidden="true" /><span>Favorite thumbnails</span><b>{favoriteRoutes.length}</b>
        </button>
        {favoritesOpen && <div className="p-global-favorites" role="group" aria-label="Favorite module thumbnails">
          {favoriteRoutes.length === 0 ? <small>No favorites yet.</small> : favoriteRoutes.map((route) => <button key={route} type="button" className="p-global-favorite-thumb" onClick={() => { setOpen(false); navigate(route); }}><span aria-hidden="true">{FAVORITE_THUMBS[route] ?? "★"}</span><small>{route.replace("/", "") || "hub"}</small></button>)}
        </div>}
        <div className="p-global-theme-label">DISPLAY</div>
        <div className="p-global-theme-row" role="group" aria-label="Display theme">
          {THEMES.map(({ id, label, icon: Icon }) => <button key={id} type="button" className={`p-global-theme ${theme === id ? "active" : ""}`} onClick={() => setTheme?.(id)} aria-pressed={theme === id} data-no-haptics="true"><Icon size={13} aria-hidden="true" /><span>{label}</span></button>)}
        </div>
        <button type="button" className="p-global-item p-global-quit" role="menuitem" data-no-haptics="true" onClick={() => { setOpen(false); requestQuit(); }}><House size={15} aria-hidden="true" /><span>Quit to Menu</span><b>⌂</b></button>
      </div>}
      {quitPrompt && <div className="p-global-quit-prompt" role="dialog" aria-modal="true" aria-labelledby="p-global-quit-title">
        <div className="p-global-quit-card">
          <h2 id="p-global-quit-title">You have unsaved work</h2>
          <p>Save this PacinProcessor document to this device before leaving?</p>
          <button type="button" onClick={() => { saveCurrent(); setQuitPrompt(false); navigate("/"); }}>💾 Save + Quit to Menu</button>
          <button type="button" onClick={() => { window.localStorage.removeItem("pacin_processor_documents_v2:dirty"); setQuitPrompt(false); navigate("/"); }}>Quit Without Saving</button>
          <button type="button" onClick={() => setQuitPrompt(false)}>Stay</button>
        </div>
      </div>}
      <button id="pGlobalFab" type="button" className="p-global-fab" onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={handlePointerUp} onPointerCancel={handlePointerUp} aria-label={open ? "Close global controls" : "Open global controls"} aria-expanded={open} data-no-haptics="true">
        {open ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
      </button>
      <BillingSheet open={billingOpen} onClose={() => setBillingOpen(false)} />
    </aside>
  );
}

export { clampPosition, GlobalControlDock };
