import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { ChevronDown, ChevronRight, Download, Grip, House, LockKeyhole, Menu, Moon, Pause, Play, RefreshCw, Search, Settings, Sparkles, Sun, UnlockKeyhole, Vibrate, Volume2, VolumeX, X } from "lucide-react";
import { useLocation } from "wouter";
import { useSound } from "@/contexts/SoundContext";
import { useHaptics } from "@/contexts/HapticsContext";
import { useTheme, type Theme } from "@/contexts/ThemeContext";
import { PACINPLAY_LOGO } from "@/const";

type DockPosition = { left: number; top: number };
type Alignment = { ox: number; oy: number; scale: number };
const POSITION_KEY = "pacin_global_control_position";
const PLAYING_KEY = "pacinplay:global-playing";
const ALIGNMENT_KEY = "pacinplay:stylus-alignment";
const AUTOSAVE_KEY = "pacinplay:global-autosave";
const FAB_SIZE = 52;
const EDGE = 0;
const PACINPLAY_PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.pacinguy.pacinplay";
const THEMES: ReadonlyArray<{ id: Theme; label: string; icon: typeof Sun }> = [
  { id: "light", label: "Bright", icon: Sun },
  { id: "dark", label: "Dark", icon: Moon },
  { id: "optimal", label: "Optimal", icon: Sparkles },
];

function readAlignment(): Alignment {
  try {
    const value = JSON.parse(window.localStorage.getItem(ALIGNMENT_KEY) || "null") as Partial<Alignment> | null;
    return { ox: Number(value?.ox ?? 0), oy: Number(value?.oy ?? 0), scale: Number(value?.scale ?? 100) };
  } catch { return { ox: 0, oy: 0, scale: 100 }; }
}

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

function emitShellNavigation(target: "home" | "library" | "search" | "settings" | "classics") {
  window.dispatchEvent(new CustomEvent("pacinplay:shell-nav", { detail: target }));
}

export default function GlobalControlDock() {
  const [location, navigate] = useLocation();
  const { soundEnabled, toggleSound } = useSound();
  const { hapticsEnabled, toggleHaptics } = useHaptics();
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState<boolean>(() => window.localStorage.getItem(PLAYING_KEY) !== "false");
  const [playingOpen, setPlayingOpen] = useState(() => location === "/" || location === "" ? false : true);
  const [displayOpen, setDisplayOpen] = useState(false);
  const [goToOpen, setGoToOpen] = useState(() => location === "/" || location === "");
  const [quitPrompt, setQuitPrompt] = useState(false);
  const [wakeLocked, setWakeLocked] = useState(false);
  const [alignment, setAlignment] = useState<Alignment>(() => readAlignment());
  const [autoSave, setAutoSave] = useState(() => window.localStorage.getItem(AUTOSAVE_KEY) === "true");
  const [calibrationOpen, setCalibrationOpen] = useState(false);
  const [calibrationStep, setCalibrationStep] = useState(0);
  const [wakeSupported] = useState(() => "wakeLock" in navigator);
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);
  const goToRef = useRef<HTMLElement | null>(null);
  const playingRef = useRef<HTMLElement | null>(null);
  const displayRef = useRef<HTMLElement | null>(null);
  const dragRef = useRef<{ pointerId: number; startX: number; startY: number; origin: DockPosition; moved: boolean } | null>(null);
  const isHome = location === "/" || location === "";

  useEffect(() => {
    if (location === "/" || location === "") {
      setOpen(false);
      setPlayingOpen(false);
      setGoToOpen(true);
    } else {
      setPlayingOpen(true);
      setGoToOpen(false);
    }
    setDisplayOpen(false);
  }, [location]);

  useEffect(() => {
    const openFromGlobalNav = () => setOpen(true);
    window.addEventListener("pacinplay:open-global-menu", openFromGlobalNav);
    return () => window.removeEventListener("pacinplay:open-global-menu", openFromGlobalNav);
  }, []);

  useEffect(() => {
    document.documentElement.toggleAttribute("data-pacinplay-menu-open", open);
    return () => document.documentElement.removeAttribute("data-pacinplay-menu-open");
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const previousBodyOverflow = document.body.style.overflow;
    const previousDocumentOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousDocumentOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!open || !goToOpen) return;
    window.requestAnimationFrame(() => goToRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
  }, [open, goToOpen]);

  useEffect(() => {
    if (!open) return;
    const target = playingOpen ? playingRef.current : displayOpen ? displayRef.current : goToOpen ? goToRef.current : null;
    if (target) window.requestAnimationFrame(() => target.scrollIntoView({ behavior: "smooth", block: "nearest" }));
  }, [open, playingOpen, displayOpen, goToOpen]);

  const [position, setPosition] = useState<DockPosition | null>(() => readPosition());
  useEffect(() => { if (position) window.localStorage.setItem(POSITION_KEY, JSON.stringify(position)); }, [position]);
  useEffect(() => { window.localStorage.setItem(ALIGNMENT_KEY, JSON.stringify(alignment)); window.dispatchEvent(new CustomEvent("pacinplay:alignment-change", { detail: alignment })); }, [alignment]);
  useEffect(() => { window.localStorage.setItem(AUTOSAVE_KEY, String(autoSave)); window.dispatchEvent(new CustomEvent("pacinplay:autosave-change", { detail: autoSave })); }, [autoSave]);
  useEffect(() => { if (!autoSave) return; const timer = window.setInterval(() => window.dispatchEvent(new CustomEvent("pacinplay:save-current", { detail: { reason: "global-autosave" } })), 30000); return () => window.clearInterval(timer); }, [autoSave]);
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
  const saveCurrent = () => window.dispatchEvent(new CustomEvent("pacinplay:save-current"));
  const openInstallPage = () => {
    setOpen(false);
    window.dispatchEvent(new CustomEvent("pacinplay:install-app"));
  };
  const updateAlignment = (key: keyof Alignment, value: number) => setAlignment((current) => ({ ...current, [key]: value }));
  const resetAlignment = () => setAlignment({ ox: 0, oy: 0, scale: 100 });
  const advanceCalibration = () => { if (calibrationStep >= 3) { setCalibrationOpen(false); setCalibrationStep(0); setAlignment((current) => ({ ...current, ox: 0, oy: 0 })); } else setCalibrationStep((current) => current + 1); };
  const requestQuit = () => {
    const hasUnsavedProcessorWork = window.localStorage.getItem("pacin_processor_documents_v2:dirty") === "1";
    if (hasUnsavedProcessorWork && !isHome) setQuitPrompt(true);
    else navigate("/");
  };
  const togglePlaying = () => {
    setPlaying((current) => {
      const next = !current;
      window.localStorage.setItem(PLAYING_KEY, String(next));
      window.dispatchEvent(new CustomEvent("pacinplay:toggle-play", { detail: next }));
      return next;
    });
  };
  const goTo = (target: "home" | "library" | "search" | "settings" | "classics") => {
    setOpen(false);
    if (target === "home") {
      setOpen(false);
      if (isHome) emitShellNavigation("home");
      else navigate("/");
      return;
    }
    if (target === "classics") {
      if (!isHome) { navigate("/"); window.setTimeout(() => emitShellNavigation("classics"), 0); }
      else emitShellNavigation("classics");
      return;
    }
    if (!isHome) { navigate("/"); window.setTimeout(() => emitShellNavigation(target), 0); }
    else emitShellNavigation(target);
  };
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
    <aside className={`p-global-dock${open ? " is-open" : ""}`} style={style} aria-label="Global PacinPlay controls">
      <span id="pGlobalFab" hidden aria-hidden="true" />
      {open && <div id="pGlobalMenu" className="p-global-menu" role="menu">
        <header className="p-global-menu-header">
          <img src={PACINPLAY_LOGO} alt="PacinPlay" />
          <strong>PacinPlay</strong>
          <button type="button" className="p-global-close" onClick={() => setOpen(false)} aria-label="Close menu"><X size={18} /></button>
        </header>

        <div className="p-global-menu-body">
          <button type="button" className="p-global-primary p-global-install" role="menuitem" data-no-haptics="true" onClick={openInstallPage}><Download size={16} aria-hidden="true" /><span>INSTALL APP</span><b>THIS DEVICE</b></button>
          <button type="button" className="p-global-primary p-global-quit" role="menuitem" data-no-haptics="true" onClick={requestQuit}><House size={16} aria-hidden="true" /><span>Quit to Menu</span><b>HOME</b></button>
          <button type="button" className="p-global-primary p-global-save" role="menuitem" data-no-haptics="true" onClick={saveCurrent}><span aria-hidden="true">💾</span><span>Save</span><b>DEVICE</b></button>

          <section ref={playingRef} className={`p-global-group${playingOpen ? " is-open" : ""}`}>
            <button type="button" className="p-global-group-toggle" onClick={() => setPlayingOpen((value) => !value)} aria-expanded={playingOpen}><span>▶ Playing</span>{playingOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}</button>
            {playingOpen && <div className="p-global-group-content">
              <button type="button" className="p-global-item" role="menuitem" onClick={togglePlaying}><span>{playing ? <Pause size={15} /> : <Play size={15} />}</span><span>Play / Pause</span><b>{playing ? "PLAYING" : "PAUSED"}</b></button>
              <button type="button" className="p-global-item" role="menuitem" onClick={toggleSound}><span>{soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}</span><span>Sound</span><b>{soundEnabled ? "ON" : "OFF"}</b></button>
              <button type="button" className="p-global-item" role="menuitem" onClick={toggleHaptics}><Vibrate size={15} /><span>Vibration</span><b>{hapticsEnabled ? "ON" : "OFF"}</b></button>
              <button type="button" className="p-global-item" role="menuitem" onClick={() => setCalibrationOpen(true)}><span>🎯</span><span>Screen Realignment</span><b>OPEN</b></button>
              <button type="button" className="p-global-item p-global-stylus-reset" role="menuitem" onClick={() => { setOpen(false); navigate("/stylus-reset"); }}><span>🎯</span><span className="p-global-item-copy"><strong>Stylus Pointer Reset</strong><small>Fixes pointer drift / misalignment</small></span></button>
              <button type="button" className="p-global-item" role="menuitem" onClick={() => setAutoSave((value) => !value)}><span>💾</span><span>Auto-Save</span><b>{autoSave ? "ON" : "OFF"}</b></button>
            </div>}
          </section>

          <section ref={displayRef} className={`p-global-group${displayOpen ? " is-open" : ""}`}>
            <button type="button" className="p-global-group-toggle" onClick={() => setDisplayOpen((value) => !value)} aria-expanded={displayOpen}><span>☀ Display + Lock</span>{displayOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}</button>
            {displayOpen && <div className="p-global-group-content">
              <button type="button" className="p-global-item" role="menuitem" onClick={() => void toggleWakeLock()}><span>{wakeLocked ? <LockKeyhole size={15} /> : <UnlockKeyhole size={15} />}</span><span>Screen lock blocker</span><b>{wakeSupported ? (wakeLocked ? "ON" : "OFF") : "N/A"}</b></button>
              <div className="p-global-theme-row" role="group" aria-label="Display theme">{THEMES.map(({ id, label, icon: Icon }) => <button key={id} type="button" className={`p-global-theme ${theme === id ? "active" : ""}`} onClick={() => setTheme?.(id)} aria-pressed={theme === id}><Icon size={13} aria-hidden="true" /><span>{label}</span></button>)}</div>
            </div>}
          </section>

          <section ref={goToRef} className={`p-global-group${goToOpen ? " is-open" : ""}`}>
            <button type="button" className="p-global-group-toggle" onClick={() => setGoToOpen((value) => !value)} aria-expanded={goToOpen}><span>🏠 Go To</span>{goToOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}</button>
            {goToOpen && <div className="p-global-group-content">
              <button type="button" className="p-global-item" role="menuitem" onClick={() => goTo("home")}><House size={15} /><span>Home</span></button>
              <button type="button" className="p-global-item" role="menuitem" onClick={() => goTo("library")}><span>▥</span><span>Library</span></button>
              <button type="button" className="p-global-item" role="menuitem" onClick={() => goTo("search")}><Search size={15} /><span>Search</span></button>
              <button type="button" className="p-global-item" role="menuitem" onClick={() => goTo("settings")}><Settings size={15} /><span>Settings</span></button>
              <button type="button" className="p-global-item" role="menuitem" onClick={() => goTo("classics")}><Grip size={15} /><span>Classics</span></button>
              <button type="button" className="p-global-item" role="menuitem" onClick={() => { setOpen(false); navigate("/loadout"); }}><span>?</span><span>Help / Guides</span></button>
            </div>}
          </section>
        </div>

        <footer className="p-global-menu-footer">
          <button type="button" className="p-global-refresh" role="menuitem" data-no-haptics="true" onClick={() => window.location.reload()}><RefreshCw size={17} aria-hidden="true" /><span>REFRESH APP</span></button>
        </footer>
      </div>}
      {calibrationOpen && <div className="p-global-calibration-overlay" role="dialog" aria-modal="true" aria-labelledby="p-global-calibration-title"><div className="p-global-calibration-card"><button type="button" className="p-global-calibration-close" onClick={() => setCalibrationOpen(false)} aria-label="Close calibration">×</button><h2 id="p-global-calibration-title">Screen Realignment</h2><p>Step {calibrationStep + 1} of 4 · Tap each target with the stylus. Alignment is shared by drawing modules.</p><button type="button" className="p-global-calibration-target" style={{ left: calibrationStep === 0 || calibrationStep === 3 ? "14%" : "86%", top: calibrationStep < 2 ? "22%" : "78%" }} onClick={advanceCalibration} aria-label="Tap calibration target">🎯</button><label>X Shift <b>{alignment.ox}px</b><input type="range" min="-40" max="40" value={alignment.ox} onChange={(event) => updateAlignment("ox", Number(event.target.value))} /></label><label>Y Shift <b>{alignment.oy}px</b><input type="range" min="-40" max="40" value={alignment.oy} onChange={(event) => updateAlignment("oy", Number(event.target.value))} /></label><label>Scale <b>{alignment.scale}%</b><input type="range" min="90" max="110" value={alignment.scale} onChange={(event) => updateAlignment("scale", Number(event.target.value))} /></label><div className="p-global-calibration-actions"><button type="button" onClick={resetAlignment}>Reset to 0</button><button type="button" onClick={() => setCalibrationOpen(false)}>Done</button></div></div></div>}
      {quitPrompt && <div className="p-global-quit-prompt" role="dialog" aria-modal="true" aria-labelledby="p-global-quit-title">
        <div className="p-global-quit-card">
          <h2 id="p-global-quit-title">You have unsaved work</h2>
          <p>Save this PacinProcessor document to this device before leaving?</p>
          <button type="button" onClick={() => { saveCurrent(); setQuitPrompt(false); navigate("/"); }}>💾 Save + Quit to Menu</button>
          <button type="button" onClick={() => { window.localStorage.removeItem("pacin_processor_documents_v2:dirty"); setQuitPrompt(false); navigate("/"); }}>Quit Without Saving</button>
          <button type="button" onClick={() => setQuitPrompt(false)}>Stay</button>
        </div>
      </div>}
    </aside>
  );
}

export { clampPosition, GlobalControlDock };
