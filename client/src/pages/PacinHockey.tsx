import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { ArrowLeft, GripVertical, Moon, RotateCcw, Settings2, Sparkles, Sun, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { useSound } from "@/contexts/SoundContext";
import { useTheme, type Theme } from "@/contexts/ThemeContext";
import { sounds } from "@/lib/sounds";
import { PACINHOCKEY_LOGO, PACINHOCKEY_MASCOT } from "@/const";
import {
  constrainPaddle,
  createHockeyState,
  configureHockeyMatch,
  resetHockeyPuck,
  hockeyNeedsRecovery,
  stepHockey,
  type HockeyDifficulty,
  type HockeyMode,
  type HockeyState,
  type HockeyThemeId,
} from "@/game/pacinHockey";
import {
  clampHockeyDockPosition,
  getDefaultHockeyDockPosition,
  HOCKEY_DOCK_STORAGE_KEY,
  type DockPosition,
} from "@/game/pacinHockeyControls";

const THEME_COLORS: Record<HockeyThemeId, { bg: string; line: string; puck: string; topGoal: string; bottomGoal: string; topPaddle: string; bottomPaddle: string }> = {
  classic: { bg: "#e2e8f0", line: "#94a3b8", puck: "#fbbf24", topGoal: "#f87171", bottomGoal: "#38bdf8", topPaddle: "#f87171", bottomPaddle: "#38bdf8" },
  neon: { bg: "#0f172a", line: "#22d3ee", puck: "#a855f7", topGoal: "#ec4899", bottomGoal: "#22d3ee", topPaddle: "#ec4899", bottomPaddle: "#22d3ee" },
  ice: { bg: "#e0f2fe", line: "#bae6fd", puck: "#0f172a", topGoal: "#0369a1", bottomGoal: "#0284c7", topPaddle: "#0369a1", bottomPaddle: "#0284c7" },
};

const DIFFICULTY_LABELS: Record<HockeyDifficulty, string> = { rookie: "Rookie", pro: "Pro", minimymy: "Mini MyMy" };

function readHockeyDockPosition(): DockPosition {
  const fallback = { x: 16, y: 96 };
  if (typeof window === "undefined") return fallback;
  try {
    const raw = JSON.parse(localStorage.getItem(HOCKEY_DOCK_STORAGE_KEY) ?? "null");
    if (typeof raw?.x === "number" && typeof raw?.y === "number") return clampHockeyDockPosition({ x: raw.x, y: raw.y }, { width: window.innerWidth, height: window.innerHeight });
  } catch { /* offline storage can be unavailable */ }
  return getDefaultHockeyDockPosition({ width: window.innerWidth, height: window.innerHeight });
}

const HOCKEY_THEME_OPTIONS: ReadonlyArray<{ id: Theme; label: string; icon: typeof Moon }> = [
  { id: "light", label: "Bright", icon: Sun },
  { id: "dark", label: "Dark", icon: Moon },
  { id: "optimal", label: "Optimal", icon: Sparkles },
];

function readHockeyPreferences(): { mode: HockeyMode; difficulty: HockeyDifficulty; theme: HockeyThemeId } {
  if (typeof window === "undefined") return { mode: "ai", difficulty: "rookie", theme: "classic" };
  try {
    const raw = JSON.parse(localStorage.getItem("pacingame:hockey:preferences") ?? "{}");
    return {
      mode: raw.mode === "local" ? "local" : "ai",
      difficulty: raw.difficulty === "pro" || raw.difficulty === "minimymy" ? raw.difficulty : "rookie",
      theme: raw.theme === "neon" || raw.theme === "ice" ? raw.theme : "classic",
    };
  } catch {
    return { mode: "ai", difficulty: "rookie", theme: "classic" };
  }
}

function drawHockey(ctx: CanvasRenderingContext2D, state: HockeyState) {
  const t = THEME_COLORS[state.theme];
  const { width, height } = state;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = t.bg; ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = t.line; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, height / 2); ctx.lineTo(width, height / 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(width / 2, height / 2, 60, 0, Math.PI * 2); ctx.stroke();
  const goalX = width / 2 - state.goalWidth / 2;
  ctx.fillStyle = t.topGoal; ctx.fillRect(goalX, 0, state.goalWidth, 12);
  ctx.fillStyle = t.bottomGoal; ctx.fillRect(goalX, height - 12, state.goalWidth, 12);
  const circle = (x: number, y: number, radius: number, color: string) => {
    ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill(); ctx.strokeStyle = state.theme === "neon" ? "#f8fafc" : "#0f172a"; ctx.lineWidth = 3; ctx.stroke();
  };
  circle(state.ai.x, state.ai.y, state.ai.radius, t.topPaddle);
  circle(state.player.x, state.player.y, state.player.radius, t.bottomPaddle);
  circle(state.puck.x, state.puck.y, state.puck.radius, t.puck);
}

export default function PacinHockey() {
  const [, navigate] = useLocation();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<HockeyState>(createHockeyState());
  const frameRef = useRef<number | null>(null);
  const pointerSidesRef = useRef(new Map<number, "top" | "bottom">());
  const dockRef = useRef<HTMLDivElement>(null);
  const dockDragRef = useRef<{ pointerId: number; offsetX: number; offsetY: number } | null>(null);
  const recoveryRef = useRef({ aiIdleMs: 0, puckIdleMs: 0, countdown: null as number | null });
  const celebratedWinnerRef = useRef<"player" | "ai" | null>(null);
  const dockPresetRef = useRef(0);
  const { soundEnabled, toggleSound } = useSound();
  const { theme, setTheme } = useTheme();
  const [preferences, setPreferences] = useState(readHockeyPreferences);
  const [dockPosition, setDockPosition] = useState(readHockeyDockPosition);
  const [dockDragging, setDockDragging] = useState(false);
  const [started, setStarted] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(true);
  const [score, setScore] = useState({ ai: 0, player: 0 });
  const [winner, setWinner] = useState<"player" | "ai" | null>(null);
  const [lastEvent, setLastEvent] = useState("Ready for serve");
  const [recoveryAlert, setRecoveryAlert] = useState(false);
  const [recoveryCountdown, setRecoveryCountdown] = useState(3);

  useEffect(() => {
    const keepDockVisible = () => setDockPosition(current => clampHockeyDockPosition(current, { width: window.innerWidth, height: window.innerHeight }));
    window.addEventListener("resize", keepDockVisible);
    return () => window.removeEventListener("resize", keepDockVisible);
  }, []);

  const persistDockPosition = (next: DockPosition) => {
    const safePosition = clampHockeyDockPosition(next, { width: window.innerWidth, height: window.innerHeight });
    setDockPosition(safePosition);
    try { localStorage.setItem(HOCKEY_DOCK_STORAGE_KEY, JSON.stringify(safePosition)); } catch { /* offline storage can be unavailable */ }
  };

  const handleDockPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    const dock = dockRef.current;
    if (!dock) return;
    event.preventDefault();
    dock.setPointerCapture?.(event.pointerId);
    const rect = dock.getBoundingClientRect();
    dockDragRef.current = { pointerId: event.pointerId, offsetX: event.clientX - rect.left, offsetY: event.clientY - rect.top };
    setDockDragging(true);
  };

  const handleDockPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dockDragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    event.preventDefault();
    persistDockPosition({ x: event.clientX - drag.offsetX, y: event.clientY - drag.offsetY });
  };

  const handleDockPointerEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dockDragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dockRef.current?.releasePointerCapture?.(event.pointerId);
    dockDragRef.current = null;
    setDockDragging(false);
  };

  const persistPreferences = (next: typeof preferences) => {
    setPreferences(next);
    try { localStorage.setItem("pacingame:hockey:preferences", JSON.stringify(next)); } catch { /* offline storage can be unavailable */ }
  };

  const hardResetPuck = (resume = true) => {
    const state = stateRef.current;
    resetHockeyPuck(state, Math.random() > 0.5 ? 1 : -1);
    recoveryRef.current.aiIdleMs = 0;
    recoveryRef.current.puckIdleMs = 0;
    setRecoveryAlert(false);
    setRecoveryCountdown(3);
    state.running = resume && started && !settingsOpen && !winner;
    setLastEvent("Puck reset · Virtual Opponent corner cleared");
    if (soundEnabled) sounds.playMove();
  };

  const cycleDockPreset = () => {
    const presets: DockPosition[] = [
      { x: 12, y: 132 },
      { x: window.innerWidth - 282, y: 132 },
      { x: 12, y: window.innerHeight - 84 },
      { x: window.innerWidth - 282, y: window.innerHeight - 84 },
    ];
    const next = presets[dockPresetRef.current = (dockPresetRef.current + 1) % presets.length];
    persistDockPosition(next);
    setLastEvent("Controls moved · tap MOVE again for another position");
  };

  useEffect(() => {
    if (!recoveryAlert) return;
    const timer = window.setInterval(() => {
      setRecoveryCountdown(current => {
        if (current <= 1) {
          window.clearInterval(timer);
          hardResetPuck(true);
          return 3;
        }
        return current - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [recoveryAlert]);

  const startMatch = () => {
    const state = stateRef.current;
    configureHockeyMatch(state, preferences.mode, preferences.difficulty, preferences.theme);
    state.running = true; state.winner = null; state.score = { ai: 0, player: 0 }; resetHockeyPuck(state, 1); recoveryRef.current.aiIdleMs = 0; recoveryRef.current.puckIdleMs = 0; setRecoveryAlert(false); setRecoveryCountdown(3);
    setScore({ ai: 0, player: 0 }); celebratedWinnerRef.current = null; setWinner(null); setStarted(true); setSettingsOpen(false);
    setLastEvent(preferences.mode === "local" ? "Pass-and-play live · both paddles active" : `Virtual Opponent live · ${DIFFICULTY_LABELS[preferences.difficulty]} tracking active`);
    if (soundEnabled) sounds.playMove();
  };

  const resetMatch = () => {
    stateRef.current = createHockeyState(); pointerSidesRef.current.clear(); recoveryRef.current.aiIdleMs = 0; recoveryRef.current.puckIdleMs = 0; celebratedWinnerRef.current = null; setRecoveryAlert(false); setRecoveryCountdown(3); setStarted(false); setSettingsOpen(true); setWinner(null); setScore({ ai: 0, player: 0 }); setLastEvent("Ready for serve");
  };

  const openSettings = () => { stateRef.current.running = false; setSettingsOpen(true); };

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    const state = stateRef.current;
    const mapPointer = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      return { x: (clientX - rect.left) * (state.width / rect.width), y: (clientY - rect.top) * (state.height / rect.height) };
    };
    const applyPointer = (event: PointerEvent) => {
      const point = mapPointer(event.clientX, event.clientY);
      let side = pointerSidesRef.current.get(event.pointerId);
      if (!side) {
        side = point.y > state.height / 2 ? "bottom" : "top";
        if (side === "top" && state.mode !== "local") return;
        pointerSidesRef.current.set(event.pointerId, side);
      }
      if (side === "bottom") constrainPaddle(state, state.player, point.x, point.y, "bottom");
      else if (state.mode === "local") constrainPaddle(state, state.ai, point.x, point.y, "top");
    };
    const pointerDown = (event: PointerEvent) => { if (!state.running) return; canvas.setPointerCapture?.(event.pointerId); applyPointer(event); };
    const pointerMove = (event: PointerEvent) => { if (state.running) applyPointer(event); };
    const pointerUp = (event: PointerEvent) => { pointerSidesRef.current.delete(event.pointerId); try { canvas.releasePointerCapture?.(event.pointerId); } catch { /* pointer already released */ } };
    canvas.addEventListener("pointerdown", pointerDown); canvas.addEventListener("pointermove", pointerMove); canvas.addEventListener("pointerup", pointerUp); canvas.addEventListener("pointercancel", pointerUp);
    let previousAi = { x: state.ai.x, y: state.ai.y };
    const loop = () => {
      const result = stepHockey(state);
      const aiDelta = Math.hypot(state.ai.x - previousAi.x, state.ai.y - previousAi.y);
      const puckSpeed = Math.hypot(state.puck.vx, state.puck.vy);
      const puckNearBoundary = state.puck.x < 10 || state.puck.x > state.width - 10 || state.puck.y < 10 || state.puck.y > state.height - 10;
      recoveryRef.current.aiIdleMs = aiDelta < 0.1 ? recoveryRef.current.aiIdleMs + 16 : 0;
      recoveryRef.current.puckIdleMs = puckSpeed < 0.3 && puckNearBoundary ? recoveryRef.current.puckIdleMs + 16 : puckSpeed > 0.6 ? 0 : recoveryRef.current.puckIdleMs;
      previousAi = { x: state.ai.x, y: state.ai.y };
      if (state.running && hockeyNeedsRecovery({ aiIdleMs: recoveryRef.current.aiIdleMs, puckIdleMs: recoveryRef.current.puckIdleMs, puckSpeed, puck: state.puck, state })) {
        state.running = false;
        setRecoveryCountdown(3);
        setRecoveryAlert(true);
        setLastEvent("Stuck detected · recovery sequence armed");
      }
      if (result.goal) { setScore({ ...state.score }); setLastEvent(result.goal === "player" ? "Goal secured · puck reset" : `${state.mode === "local" ? "Player 2" : "Virtual Opponent"} goal · counter-strike`); if (soundEnabled) sounds.playCapture(); }
      if (result.hit && soundEnabled) sounds.playPieceSelect();
      if (state.winner) { if (celebratedWinnerRef.current !== state.winner) { celebratedWinnerRef.current = state.winner; if (state.winner === "player") sounds.playWin(); else sounds.playLoss(); } setWinner(state.winner); setLastEvent(state.winner === "player" ? "GRID SECURED · PLAYER 1 WINS" : `${state.mode === "local" ? "PLAYER 2" : "Virtual Opponent"} WINS · RESET AND RETRY`); }
      drawHockey(ctx, state);
      frameRef.current = requestAnimationFrame(loop);
    };
    drawHockey(ctx, state); frameRef.current = requestAnimationFrame(loop);
    return () => { if (frameRef.current !== null) cancelAnimationFrame(frameRef.current); canvas.removeEventListener("pointerdown", pointerDown); canvas.removeEventListener("pointermove", pointerMove); canvas.removeEventListener("pointerup", pointerUp); canvas.removeEventListener("pointercancel", pointerUp); pointerSidesRef.current.clear(); };
  }, [soundEnabled]);

  const topLabel = preferences.mode === "local" ? "PLAYER 2" : `VIRTUAL OPPONENT · ${DIFFICULTY_LABELS[preferences.difficulty]}`;
  return (
    <main className="hockey-page" aria-label="PacinHockey air hockey game">
      <header className="hockey-nav"><Button variant="outline" size="sm" onClick={() => navigate("/")}><ArrowLeft size={16} /> Hub</Button><div className="hockey-brand-lockup"><img className="hockey-nav-mascot" src={PACINHOCKEY_MASCOT} alt="PacinGuy Productions- PcinGame Universe" /><strong>PACINHOCKEY V2</strong></div><div className="hockey-nav-actions"><Button variant="outline" size="sm" onClick={toggleSound} aria-pressed={soundEnabled}>{soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />} {soundEnabled ? "Sound On" : "Sound Off"}</Button><Button variant="outline" size="sm" onClick={openSettings}><Settings2 size={15} /> Settings</Button><Button variant="outline" size="sm" onClick={resetMatch}><RotateCcw size={15} /> Reset</Button></div></header>
      <section className="hockey-scoreboard" aria-live="polite"><div className="hockey-score hockey-score-ai">{topLabel} <b>{score.ai}</b></div><div className="hockey-score-divider">FIRST TO 7</div><div className="hockey-score hockey-score-player">PLAYER 1 <b>{score.player}</b></div></section>
      <p className="hockey-status"><span className="hockey-status-mark" aria-hidden="true" />{lastEvent}</p>
      <section className="hockey-game-container"><canvas ref={canvasRef} width={400} height={800} aria-label={preferences.mode === "local" ? "Air hockey table. Drag in the lower half for Player 1 and upper half for Player 2." : "Air hockey table. Drag the blue paddle in the lower half."} /></section>
      {started && !settingsOpen && !winner && recoveryAlert ? <div className="hockey-stuck-alert" role="alertdialog" aria-live="assertive"><strong>⚠ STUCK DETECTED</strong><span>Virtual Opponent corner pin · auto reset in {recoveryCountdown}s</span><Button size="sm" className="hockey-reset-puck" onClick={() => hardResetPuck(true)}>↻ Reset Puck Now</Button></div> : null}
      {started && !settingsOpen && !winner ? <div
        ref={dockRef}
        className={`hockey-operator-dock${dockDragging ? " is-dragging" : ""}`}
        style={{ left: `${dockPosition.x}px`, top: `${dockPosition.y}px` }}
        aria-label="Movable PacinHockey operator controls"
      >
        <div
          className="hockey-dock-grip"
          role="button"
          tabIndex={0}
          title="Drag to move controls"
          aria-label="Drag to move the operator controls"
          onPointerDown={handleDockPointerDown}
          onPointerMove={handleDockPointerMove}
          onPointerUp={handleDockPointerEnd}
          onPointerCancel={handleDockPointerEnd}
          onClick={() => { if (!dockDragging) cycleDockPreset(); }}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") persistDockPosition({ x: dockPosition.x - 16, y: dockPosition.y });
            if (event.key === "ArrowRight") persistDockPosition({ x: dockPosition.x + 16, y: dockPosition.y });
            if (event.key === "ArrowUp") persistDockPosition({ x: dockPosition.x, y: dockPosition.y - 16 });
            if (event.key === "ArrowDown") persistDockPosition({ x: dockPosition.x, y: dockPosition.y + 16 });
          }}
        >
          <GripVertical size={15} aria-hidden="true" />
          <span>MOVE</span>
        </div>
        <div className="hockey-dock-themes" aria-label="Screen theme">
          {HOCKEY_THEME_OPTIONS.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" className={theme === id ? "is-active" : ""} onClick={() => setTheme?.(id)} aria-pressed={theme === id} title={`Use ${label.toLowerCase()} screen`}>
              <Icon size={14} aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </div>
        <button type="button" className="hockey-dock-sound" onClick={toggleSound} aria-pressed={soundEnabled} title={soundEnabled ? "Turn sound off" : "Turn sound on"}>
          {soundEnabled ? <Volume2 size={15} aria-hidden="true" /> : <VolumeX size={15} aria-hidden="true" />}
          <span>{soundEnabled ? "Sound On" : "Sound Off"}</span>
        </button>
      </div> : null}
      {settingsOpen ? <div className="hockey-modal-overlay"><div className="hockey-modal-box"><img className="hockey-logo" src={PACINHOCKEY_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><img className="hockey-mascot" src={PACINHOCKEY_MASCOT} alt="PacinGuy Productions- PcinGame Universe" /><div className="hockey-kicker">CANVAS PHYSICS · 60 FPS</div><h1>{started ? "MATCH SETTINGS" : "PacinHockey V2"}</h1><p>{preferences.mode === "local" ? "Two Operators can command both paddles at once." : "Track the puck, protect the lower goal, and outpace the Virtual Opponent."}</p><label className="hockey-form-label" htmlFor="hockey-mode">Game mode</label><select id="hockey-mode" className="hockey-select" value={preferences.mode} onChange={(event) => persistPreferences({ ...preferences, mode: event.target.value as HockeyMode })}><option value="ai">Player 1 vs Virtual Opponent</option><option value="local">Local 2-player versus</option></select>{preferences.mode === "ai" ? <><label className="hockey-form-label" htmlFor="hockey-ai">Virtual Opponent tier</label><select id="hockey-ai" className="hockey-select" value={preferences.difficulty} onChange={(event) => persistPreferences({ ...preferences, difficulty: event.target.value as HockeyDifficulty })}><option value="rookie">Rookie · standard training</option><option value="pro">Pro · tactical tracking</option><option value="minimymy">Mini MyMy · lethal vectoring</option></select></> : null}<label className="hockey-form-label" htmlFor="hockey-theme">Board theme</label><select id="hockey-theme" className="hockey-select" value={preferences.theme} onChange={(event) => persistPreferences({ ...preferences, theme: event.target.value as HockeyThemeId })}><option value="classic">Classic Tourney</option><option value="neon">Neon Grid</option><option value="ice">Winter Classic</option></select><Button className="hockey-start-button" onClick={startMatch}>{started ? "SAVE & RESUME" : "INITIALIZE MATCH"}</Button></div></div> : null}
      {winner ? <div className="hockey-modal-overlay"><div className="hockey-modal-box"><img className="hockey-logo hockey-logo-result" src={PACINHOCKEY_LOGO} alt="PacinGuy Productions- PcinGame Universe" aria-hidden="true" /><div className="hockey-kicker">MATCH COMPLETE</div><h1>{winner === "player" ? "PLAYER 1 WINS" : `${preferences.mode === "local" ? "PLAYER 2" : "Virtual Opponent"} WINS`}</h1><p>{winner === "player" ? "Excellent kinetic control. The grid is secured." : "Reset, re-center, and run the next counter-strike."}</p><Button className="hockey-start-button" onClick={startMatch}>PLAY AGAIN</Button></div></div> : null}
    </main>
  );
}
