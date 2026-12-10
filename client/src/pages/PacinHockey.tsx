import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { ArrowLeft, Moon, RotateCcw, Settings2, Sparkles, Sun, Volume2, VolumeX } from "lucide-react";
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

const THEME_COLORS: Record<HockeyThemeId, { bg: string; line: string; puck: string; topGoal: string; bottomGoal: string; topPaddle: string; bottomPaddle: string }> = {
  classic: { bg: "#e2e8f0", line: "#94a3b8", puck: "#fbbf24", topGoal: "#f87171", bottomGoal: "#38bdf8", topPaddle: "#f87171", bottomPaddle: "#38bdf8" },
  neon: { bg: "#0f172a", line: "#22d3ee", puck: "#a855f7", topGoal: "#ec4899", bottomGoal: "#22d3ee", topPaddle: "#ec4899", bottomPaddle: "#22d3ee" },
  ice: { bg: "#e0f2fe", line: "#bae6fd", puck: "#0f172a", topGoal: "#0369a1", bottomGoal: "#0284c7", topPaddle: "#0369a1", bottomPaddle: "#0284c7" },
};

const DIFFICULTY_LABELS: Record<HockeyDifficulty, string> = { rookie: "Rookie", pro: "Pro", minimymy: "Mini MyMy" };
const HOCKEY_THEME_OPTIONS: ReadonlyArray<{ id: Theme; label: string; icon: typeof Moon }> = [
  { id: "light", label: "Bright", icon: Sun },
  { id: "dark", label: "Dark", icon: Moon },
  { id: "optimal", label: "Optimal", icon: Sparkles },
];

function readHockeyPreferences(): { mode: HockeyMode; difficulty: HockeyDifficulty; theme: HockeyThemeId } {
  if (typeof window === "undefined") return { mode: "ai", difficulty: "pro", theme: "classic" };
  try {
    const raw = JSON.parse(localStorage.getItem("pacinplay:hockey:preferences") ?? "{}");
    return {
      mode: raw.mode === "local" ? "local" : "ai",
      difficulty: raw.difficulty === "rookie" || raw.difficulty === "minimymy" ? raw.difficulty : "pro",
      theme: raw.theme === "neon" || raw.theme === "ice" ? raw.theme : "classic",
    };
  } catch {
    return { mode: "ai", difficulty: "pro", theme: "classic" };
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
  ctx.fillStyle = "#0f172a55";
  ctx.font = "900 42px system-ui";
  ctx.textAlign = "center";
  ctx.fillText("←", width * 0.2, height * 0.74);
  ctx.fillText("→", width * 0.8, height * 0.74);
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
  const settingsRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef<HockeyState>(createHockeyState());
  const frameRef = useRef<number | null>(null);
  const soundRef = useRef(true);
  const pointerSidesRef = useRef(new Map<number, "top" | "bottom">());
  const recoveryRef = useRef({ aiIdleMs: 0, puckIdleMs: 0 });
  const celebratedWinnerRef = useRef<"player" | "ai" | null>(null);
  const flashTimerRef = useRef<number | null>(null);
  const serveTimerRef = useRef<number | null>(null);
  const { soundEnabled, toggleSound } = useSound();
  const { theme, setTheme } = useTheme();
  const [preferences, setPreferences] = useState(readHockeyPreferences);
  const [started, setStarted] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(true);
  const [score, setScore] = useState({ ai: 0, player: 0 });
  const [winner, setWinner] = useState<"player" | "ai" | null>(null);
  const [lastEvent, setLastEvent] = useState("Ready for serve");
  const [goalFlash, setGoalFlash] = useState(false);
  const [recoveryAlert, setRecoveryAlert] = useState(false);
  const [recoveryCountdown, setRecoveryCountdown] = useState(3);
  const [controlMode, setControlMode] = useState<"drag" | "tap">("drag");

  useEffect(() => { soundRef.current = soundEnabled; }, [soundEnabled]);

  useEffect(() => {
    if (!settingsOpen) return;
    const closeOnOutside = (event: PointerEvent) => {
      if (settingsRef.current && !settingsRef.current.contains(event.target as Node)) {
        setSettingsOpen(false);
        if (started && !winner) stateRef.current.running = true;
      }
    };
    document.addEventListener("pointerdown", closeOnOutside);
    return () => document.removeEventListener("pointerdown", closeOnOutside);
  }, [settingsOpen, started, winner]);

  const persistPreferences = (next: typeof preferences) => {
    setPreferences(next);
    try { localStorage.setItem("pacinplay:hockey:preferences", JSON.stringify(next)); } catch { /* offline storage can be unavailable */ }
  };

  const showGoalFlash = () => {
    setGoalFlash(true);
    if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
    flashTimerRef.current = window.setTimeout(() => setGoalFlash(false), 650);
  };

  const hardResetPuck = (resume = true) => {
    const state = stateRef.current;
    resetHockeyPuck(state, Math.random() > 0.5 ? 1 : -1);
    recoveryRef.current = { aiIdleMs: 0, puckIdleMs: 0 };
    setRecoveryAlert(false);
    setRecoveryCountdown(3);
    state.running = resume;
    setLastEvent("Puck reset · back in play");
    if (soundRef.current) sounds.playMove();
  };

  const serveMatch = () => {
    const state = stateRef.current;
    if (!started || winner) return;
    resetHockeyPuck(state, Math.random() > 0.5 ? 1 : -1);
    state.running = true;
    setRecoveryAlert(false);
    setLastEvent("Playing · puck served");
    if (serveTimerRef.current !== null) window.clearTimeout(serveTimerRef.current);
    serveTimerRef.current = window.setTimeout(() => {
      if (Math.hypot(state.puck.vx, state.puck.vy) < 0.3) setLastEvent("Serve failed - tap again");
    }, 1000);
    if (soundRef.current) sounds.playMove();
  };

  const startMatch = () => {
    const state = stateRef.current;
    configureHockeyMatch(state, preferences.mode, preferences.difficulty, preferences.theme);
    state.running = false;
    state.winner = null;
    state.score = { ai: 0, player: 0 };
    state.puck.x = state.width / 2;
    state.puck.y = state.height / 2;
    state.puck.vx = 0;
    state.puck.vy = 0;
    recoveryRef.current = { aiIdleMs: 0, puckIdleMs: 0 };
    setRecoveryAlert(false);
    setRecoveryCountdown(3);
    setScore({ ai: 0, player: 0 });
    celebratedWinnerRef.current = null;
    setWinner(null);
    setStarted(true);
    setSettingsOpen(false);
    setLastEvent("Ready for serve");
  };

  const resetMatch = () => {
    stateRef.current = createHockeyState();
    pointerSidesRef.current.clear();
    recoveryRef.current = { aiIdleMs: 0, puckIdleMs: 0 };
    celebratedWinnerRef.current = null;
    setRecoveryAlert(false);
    setRecoveryCountdown(3);
    setStarted(false);
    setSettingsOpen(true);
    setWinner(null);
    setScore({ ai: 0, player: 0 });
    setGoalFlash(false);
    setLastEvent("Ready for serve");
    if (serveTimerRef.current !== null) window.clearTimeout(serveTimerRef.current);
  };

  const openSettings = () => {
    stateRef.current.running = false;
    setSettingsOpen(true);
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

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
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
        if (side === "top" && state.mode !== "local") side = "bottom";
        pointerSidesRef.current.set(event.pointerId, side);
      }
      if (side === "bottom") {
        constrainPaddle(state, state.player, point.x, point.y, "bottom");
      } else if (state.mode === "local") {
        constrainPaddle(state, state.ai, point.x, point.y, "top");
      }
    };
    const pointerDown = (event: PointerEvent) => {
      if (!started || winner) return;
      event.preventDefault();
      if (!state.running || Math.hypot(state.puck.vx, state.puck.vy) < 0.3) serveMatch();
      canvas.setPointerCapture?.(event.pointerId);
      applyPointer(event);
    };
    const pointerMove = (event: PointerEvent) => { if (started && state.running) { event.preventDefault(); applyPointer(event); } };
    const touchMove = (event: TouchEvent) => { if (started) event.preventDefault(); };
    const pointerUp = (event: PointerEvent) => { pointerSidesRef.current.delete(event.pointerId); try { canvas.releasePointerCapture?.(event.pointerId); } catch { /* pointer already released */ } };
    canvas.addEventListener("pointerdown", pointerDown); canvas.addEventListener("pointermove", pointerMove); canvas.addEventListener("pointerup", pointerUp); canvas.addEventListener("pointercancel", pointerUp); canvas.addEventListener("touchmove", touchMove, { passive: false });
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
      if (result.goal) {
        setScore({ ...state.score });
        showGoalFlash();
        setLastEvent(result.goal === "player" ? "GOAL! Player scores · puck reset" : `${state.mode === "local" ? "Player 2" : "Virtual Opponent"} scores · counter-strike`);
        if (soundRef.current) sounds.playCapture();
      }
      if (result.hit && soundRef.current) sounds.playPieceSelect();
      if (state.winner) {
        if (celebratedWinnerRef.current !== state.winner) {
          celebratedWinnerRef.current = state.winner;
          if (soundRef.current) {
            if (state.winner === "player") sounds.playWin(); else sounds.playLoss();
          }
        }
        setWinner(state.winner);
        setLastEvent(state.winner === "player" ? "PLAYER 1 WINS · GRID SECURED" : `${state.mode === "local" ? "PLAYER 2" : "Virtual Opponent"} WINS`);
      }
      drawHockey(ctx, state);
      frameRef.current = requestAnimationFrame(loop);
    };
    drawHockey(ctx, state);
    frameRef.current = requestAnimationFrame(loop);
    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
      canvas.removeEventListener("pointerdown", pointerDown); canvas.removeEventListener("pointermove", pointerMove); canvas.removeEventListener("pointerup", pointerUp); canvas.removeEventListener("pointercancel", pointerUp); canvas.removeEventListener("touchmove", touchMove);
      pointerSidesRef.current.clear();
    };
  }, [controlMode, started, winner]);

  const topLabel = preferences.mode === "local" ? "PLAYER 2" : `VIRTUAL OPPONENT · ${DIFFICULTY_LABELS[preferences.difficulty]}`;
  return (
    <main className="hockey-page" aria-label="PacinHockey air hockey game">
      <header className="hockey-nav">
        <div className="hockey-nav-row-one">
          <Button variant="outline" size="sm" onClick={() => navigate("/")}><ArrowLeft size={16} /> Hub</Button>
          <div className="hockey-brand-lockup"><img className="hockey-nav-mascot" src={PACINHOCKEY_MASCOT} alt="PacinPlay" /><strong>PACINHOCKEY V2</strong></div>
          <div className="hockey-nav-actions"><Button variant="outline" size="sm" onClick={openSettings}><Settings2 size={15} /> Settings</Button><Button variant="outline" size="sm" onClick={resetMatch}><RotateCcw size={15} /> Reset</Button></div>
        </div>
        <div className="hockey-nav-row-two"><Button variant="outline" size="sm" onClick={toggleSound} aria-pressed={soundEnabled}>{soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />} {soundEnabled ? "Sound On" : "Sound Off"}</Button></div>
      </header>

      {settingsOpen ? <section ref={settingsRef} className="hockey-settings-panel" aria-label="PacinHockey settings">
        <div className="hockey-settings-theme-row">
          {HOCKEY_THEME_OPTIONS.map(({ id, label, icon: Icon }) => <button key={id} type="button" className={theme === id ? "is-active" : ""} onClick={() => setTheme?.(id)} aria-pressed={theme === id}><Icon size={15} /> {label}</button>)}
          <button type="button" className="hockey-settings-sound" onClick={toggleSound} aria-pressed={soundEnabled}>{soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />} Sound {soundEnabled ? "On" : "Off"}</button>
        </div>
        <div className="hockey-settings-fields">
          <label>Mode<select value={preferences.mode} onChange={(event) => persistPreferences({ ...preferences, mode: event.target.value as HockeyMode })}><option value="ai">Player vs Virtual Opponent</option><option value="local">Local 2-player</option></select></label>
          {preferences.mode === "ai" ? <label>Opponent<select value={preferences.difficulty} onChange={(event) => persistPreferences({ ...preferences, difficulty: event.target.value as HockeyDifficulty })}><option value="rookie">Rookie</option><option value="pro">Pro · fair challenge</option><option value="minimymy">Mini MyMy</option></select></label> : null}
          <label>Rink<select value={preferences.theme} onChange={(event) => persistPreferences({ ...preferences, theme: event.target.value as HockeyThemeId })}><option value="classic">Classic Tourney</option><option value="neon">Neon Grid</option><option value="ice">Winter Classic</option></select></label>
          <Button className="hockey-start-button" onClick={startMatch}>{started ? "SAVE & RESUME" : "START MATCH"}</Button>
        </div>
      </section> : null}

      <div className="hockey-move-control" role="group" aria-label="Paddle controls"><strong>MOVE / TAP = MOVE</strong><button type="button" className={controlMode === "drag" ? "is-active" : ""} onClick={() => setControlMode("drag")} aria-pressed={controlMode === "drag"}>Move</button><button type="button" className={controlMode === "tap" ? "is-active" : ""} onClick={() => setControlMode("tap")} aria-pressed={controlMode === "tap"}>Tap</button><span>{controlMode === "drag" ? "Drag your paddle anywhere on the rink." : "Tap the rink to jump your paddle."}</span></div>
      <section className="hockey-scoreboard" aria-live="polite"><div className="hockey-score hockey-score-ai"><span>{topLabel}</span><b>{score.ai}</b></div><div className="hockey-score-divider">FIRST TO 7</div><div className="hockey-score hockey-score-player"><span>PLAYER 1</span><b>{score.player}</b></div></section>
      <p className="hockey-status"><span className="hockey-status-mark" aria-hidden="true" />{lastEvent}</p>
      <section className="hockey-game-container"><canvas ref={canvasRef} width={400} height={800} aria-label={preferences.mode === "local" ? "Air hockey table. Drag in either half for local two-player." : "Air hockey table. Tap left or right or drag the blue paddle in the lower half."} />{started && !winner && !stateRef.current.running ? <button type="button" className="hockey-serve-button" onClick={serveMatch}>TAP TO SERVE</button> : null}</section>
      {goalFlash ? <div className="hockey-goal-flash" aria-live="assertive">GOAL!</div> : null}
      {started && !settingsOpen && !winner && recoveryAlert ? <div className="hockey-stuck-alert" role="alertdialog" aria-live="assertive"><strong>STUCK DETECTED</strong><span>Auto reset in {recoveryCountdown}s</span><Button size="sm" className="hockey-reset-puck" onClick={() => hardResetPuck(true)}>Reset Puck Now</Button></div> : null}
      {winner ? <div className="hockey-result-panel" role="dialog" aria-label="Game over"><img className="hockey-logo hockey-logo-result" src={PACINHOCKEY_LOGO} alt="PacinPlay" /><div className="hockey-kicker">MATCH COMPLETE · FIRST TO 7</div><h1>{winner === "player" ? "YOU WIN" : "YOU LOSE"}</h1><p>Final score · Player {score.player} — {score.ai} {preferences.mode === "local" ? "· Player 2" : "· Virtual Opponent"}</p><div className="hockey-result-actions"><Button className="hockey-start-button" onClick={startMatch}>PLAY AGAIN</Button><Button variant="outline" className="hockey-hub-button" onClick={() => navigate("/")}>BACK TO HUB</Button></div></div> : null}
    </main>
  );
}
