import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { ArrowLeft, ChevronDown, ChevronLeft, ChevronRight, CircleDot, RotateCcw, Sparkles, Volume2, VolumeX, Zap } from "lucide-react";
import { Link } from "wouter";
import { PACINDROP_LOGO, PACINPOP_LOGO, PACINSTACK_LOGO } from "@/const";
import { useSound } from "@/contexts/SoundContext";
import { sounds } from "@/lib/sounds";
import { addStackGarbage, createPopState, createStackState, hardDropStack, movePopAim, moveStack, rotateStack, shootPop, softDropStack, tickPopAim, tickPopParticles, tickPopProjectile, type PacinDropMode, type PopState, type StackState } from "@shared/pacinDrop";

const COLORS = ["#fb923c", "#38bdf8", "#4ade80", "#facc15", "#f472b6", "#a78bfa"];
const AI_PROFILES = [
  { id: "frogger", name: "Leap Frogger", detail: "Slow, generous reads", speed: 0.42 },
  { id: "bounder", name: "Bounder", detail: "Steady tactical pressure", speed: 0.7 },
  { id: "minimymy", name: "Mini MyMy", detail: "Lethal, relentless", speed: 0.94 },
] as const;
type AiId = (typeof AI_PROFILES)[number]["id"];
const VirtualInput: Record<string, boolean> = {};

type PopPhysicsBubble = { key: string; x: number; y: number; vx: number; vy: number; radius: number; color: number };

const popPhysicsKey = (bubble: { x: number; y: number; color: number }) => `${bubble.x}:${bubble.y}:${bubble.color}`;

/**
 * The logical Pop board remains grid-based for deterministic shots and tests.
 * This companion layer gives the rendered bubbles snooker-style contact:
 * light drift toward their logical pocket, boundary bounce, overlap resolve,
 * and equal-mass velocity exchange along the collision normal.
 */
function advancePopSnookerPhysics(
  bubbles: ReadonlyArray<{ x: number; y: number; color: number }>,
  physics: Map<string, PopPhysicsBubble>,
  width: number,
  boardTop: number,
  size: number,
) {
  const activeKeys = new Set(bubbles.map(popPhysicsKey));
  Array.from(physics.keys()).forEach((key) => { if (!activeKeys.has(key)) physics.delete(key); });
  bubbles.forEach((bubble, index) => {
    const key = popPhysicsKey(bubble);
    if (!physics.has(key)) {
      physics.set(key, {
        key,
        x: (bubble.x + 0.5) * size,
        y: boardTop + (bubble.y + 0.5) * size,
        vx: ((index % 3) - 1) * 0.12,
        vy: (index % 2 ? -1 : 1) * 0.08,
        radius: size * 0.42,
        color: bubble.color,
      });
    }
    const item = physics.get(key)!;
    const targetX = (bubble.x + 0.5) * size;
    const targetY = boardTop + (bubble.y + 0.5) * size;
    item.vx = (item.vx + (targetX - item.x) * 0.012) * 0.93;
    item.vy = (item.vy + (targetY - item.y) * 0.012) * 0.93;
    item.x += item.vx;
    item.y += item.vy;
    if (item.x - item.radius < 0 || item.x + item.radius > width) {
      item.x = Math.max(item.radius, Math.min(width - item.radius, item.x));
      item.vx *= -0.92;
    }
    const bottom = boardTop + 14 * size;
    if (item.y - item.radius < boardTop || item.y + item.radius > bottom) {
      item.y = Math.max(boardTop + item.radius, Math.min(bottom - item.radius, item.y));
      item.vy *= -0.92;
    }
  });
  const active = Array.from(physics.values());
  for (let i = 0; i < active.length; i += 1) for (let j = i + 1; j < active.length; j += 1) {
    const a = active[i]; const b = active[j];
    const dx = b.x - a.x; const dy = b.y - a.y; const distance = Math.hypot(dx, dy); const minimum = a.radius + b.radius;
    if (distance <= 0 || distance >= minimum) continue;
    const nx = dx / distance; const ny = dy / distance; const overlap = (minimum - distance) / 2;
    a.x -= nx * overlap; a.y -= ny * overlap; b.x += nx * overlap; b.y += ny * overlap;
    const relativeVelocity = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
    if (relativeVelocity < 0) {
      a.vx += relativeVelocity * nx; a.vy += relativeVelocity * ny;
      b.vx -= relativeVelocity * nx; b.vy -= relativeVelocity * ny;
    }
  }
  return physics;
}

function ArcadeController({ mode, onAction }: { mode: PacinDropMode; onAction: (action: "left" | "right" | "rotate" | "drop" | "shoot") => void }) {
  const [open, setOpen] = useState(false);
  const holdRef = useRef<number | null>(null);
  const stop = useCallback((code?: string) => {
    if (code) VirtualInput[code] = false;
    if (holdRef.current !== null) window.clearInterval(holdRef.current);
    holdRef.current = null;
  }, []);
  useEffect(() => () => stop(), [stop]);
  const hold = (code: "ArrowLeft" | "ArrowRight" | "ArrowDown") => {
    VirtualInput[code] = true;
    onAction(code === "ArrowLeft" ? "left" : code === "ArrowRight" ? "right" : "drop");
    stop(code);
    VirtualInput[code] = true;
    holdRef.current = window.setInterval(() => onAction(code === "ArrowLeft" ? "left" : code === "ArrowRight" ? "right" : "drop"), 72);
  };
  const action = (code: "ArrowUp" | "Space") => {
    window.dispatchEvent(new CustomEvent("pacin-drop-virtual-keydown", { detail: { code } }));
  };
  const button = "rounded-lg border border-white/20 bg-white/10 px-3 py-3 text-sm font-black text-white active:bg-orange-400 active:text-slate-950 touch-manipulation";
  return <div className="drop-arcade-controller">
    {open && <div className="drop-arcade-panel"><div className="drop-arcade-dpad"><span /><button className={button} onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); action("ArrowUp"); }}>▲</button><span /><button className={button} onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); hold("ArrowLeft"); }}>◀</button><span className="text-[9px] text-white/40">DIR</span><button className={button} onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); hold("ArrowRight"); }}>▶</button><span /><button className={button} onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); hold("ArrowDown"); }}>▼</button><span /></div><button className="drop-arcade-act" onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); action(mode === "pacipop" ? "Space" : "ArrowUp"); }}>{mode === "pacipop" ? "POP" : "ACT"}</button></div>}
    <button type="button" aria-label={open ? "Collapse arcade controller" : "Expand arcade controller"} className="drop-arcade-toggle" onClick={() => { stop(); setOpen((value) => !value); }}>{open ? "×" : "+"}</button>
  </div>;
}

function playTone(enabled: boolean, frequency: number, duration: number, audioContextRef: { current: AudioContext | null }) {
  if (!enabled || typeof window === "undefined") return;
  try {
    const AudioContextCtor = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) return;
    const context = audioContextRef.current && audioContextRef.current.state !== "closed" ? audioContextRef.current : new AudioContextCtor();
    audioContextRef.current = context;
    void context.resume();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "square";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.035, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + duration);
    window.setTimeout(() => void context.close(), 250);
  } catch { /* Audio is optional. */ }
}

export default function PacinDrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stackRef = useRef<StackState | null>(null);
  const popRef = useRef<PopState | null>(null);
  const popPhysicsRef = useRef<Map<string, PopPhysicsBubble>>(new Map());
  const frameRef = useRef<number | null>(null);
  const holdTimerRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const canvasMetricsRef = useRef({ width: 0, height: 0, dpr: 1 });
  const scoreRef = useRef({ operator: 0, ai: 0 });
  const configRef = useRef({ mode: "pacistack" as PacinDropMode, ai: "bounder" as AiId });
  const modeRef = useRef<PacinDropMode>("pacistack");
  const runningRef = useRef(false);
  const aiSpeedRef = useRef(0.7);
  const finishRoundRef = useRef<(operatorScore: number, aiScore: number) => void>(() => undefined);
  const stackDropAtRef = useRef(0);
  const [mode, setMode] = useState<PacinDropMode>("pacistack");
  const [aiId, setAiId] = useState<AiId>("bounder");
  const [operatorName, setOperatorName] = useState("Operator 1");
  const [round, setRound] = useState(1);
  const [operatorWins, setOperatorWins] = useState(0);
  const [aiWins, setAiWins] = useState(0);
  const [status, setStatus] = useState("Choose a mode, then engage the round.");
  const [running, setRunning] = useState(false);
  const [setupOpen, setSetupOpen] = useState(true);
  const [roundOpen, setRoundOpen] = useState(false);
  const [score, setScore] = useState({ operator: 0, ai: 0 });
  const { soundEnabled, toggleSound } = useSound();
  const selectedAI = AI_PROFILES.find((profile) => profile.id === aiId) ?? AI_PROFILES[1];

  const publishScore = useCallback((nextScore: { operator: number; ai: number }) => {
    if (scoreRef.current.operator === nextScore.operator && scoreRef.current.ai === nextScore.ai) return;
    scoreRef.current = nextScore;
    setScore(nextScore);
  }, []);

  const resetRound = useCallback((nextRound = round) => {
    const seed = nextRound + (mode === "pacipop" ? 3 : 0);
    stackRef.current = createStackState(seed);
    popRef.current = createPopState(seed);
    popPhysicsRef.current.clear();
    scoreRef.current = { operator: 0, ai: 0 };
    setScore({ operator: 0, ai: 0 });
    setStatus(`${mode === "pacistack" ? "Stack" : "Pop"} round ${nextRound} live. Build pressure, then clear the board.`);
    stackDropAtRef.current = typeof performance !== "undefined" ? performance.now() : 0;
    setRunning(true);
    setRoundOpen(false);
  }, [mode, round]);

  const selectMode = (nextMode: PacinDropMode) => {
    setMode(nextMode);
    setSetupOpen(true);
    setRoundOpen(false);
    setRunning(false);
    configRef.current = { mode: nextMode, ai: aiId };
  };

  const startMatch = () => {
    configRef.current = { mode, ai: aiId };
    setOperatorWins(0);
    setAiWins(0);
    setRound(1);
    setSetupOpen(false);
    setRoundOpen(true);
    setStatus("Best of three armed. Start the first round.");
  };

  const startNextRound = () => resetRound(round);

  const finishRound = useCallback((operatorScore: number, aiScore: number) => {
    if (!running) return;
    setRunning(false);
    const operatorWon = operatorScore > aiScore;
    const nextOperatorWins = operatorWins + (operatorWon ? 1 : 0);
    const nextAiWins = aiWins + (operatorWon ? 0 : 1);
    setOperatorWins(nextOperatorWins);
    setAiWins(nextAiWins);
    if (nextOperatorWins >= 2 || nextAiWins >= 2) {
      if (nextOperatorWins >= 2) sounds.playWin();
      else sounds.playLoss();
      setStatus(nextOperatorWins >= 2 ? `${operatorName || "Operator 1"} secured PacinDrop.` : `${selectedAI.name} secured PacinDrop.`);
      return;
    }
    setStatus(operatorWon ? "Round secured. Pressure tightens for the next drop." : "Round lost. Recalibrate and re-enter.");
    setRound((current) => current + 1);
    setRoundOpen(true);
  }, [aiWins, operatorName, operatorWins, running, selectedAI.name]);

  const handleAction = useCallback((action: "left" | "right" | "rotate" | "drop" | "shoot") => {
    if (!running) return;
    if (configRef.current.mode === "pacistack") {
      const current = stackRef.current;
      if (!current) return;
      const next = action === "left" ? moveStack(current, -1) : action === "right" ? moveStack(current, 1) : action === "rotate" ? rotateStack(current) : action === "drop" ? hardDropStack(current) : current;
      stackRef.current = next;
      publishScore({ operator: next.score, ai: Math.max(0, Math.floor(next.score * selectedAI.speed * 0.78)) });
      playTone(soundEnabled, action === "rotate" ? 660 : action === "drop" ? 220 : 440, 0.08, audioContextRef);
      if (next.gameOver) finishRound(next.score, Math.max(0, Math.floor(next.score * selectedAI.speed * 0.78)));
    } else {
      const current = popRef.current;
      if (!current) return;
      const next = action === "left" ? movePopAim(current, -1) : action === "right" ? movePopAim(current, 1) : action === "shoot" || action === "drop" ? shootPop(current) : current;
      popRef.current = next;
      const aiScore = Math.floor(next.shots * selectedAI.speed * 9);
      publishScore({ operator: next.score, ai: aiScore });
      playTone(soundEnabled, action === "shoot" || action === "drop" ? 520 : 320, 0.08, audioContextRef);
      if (next.gameOver || next.won) finishRound(next.score, aiScore);
    }
  }, [audioContextRef, finishRound, publishScore, running, selectedAI.speed, soundEnabled]);

  useEffect(() => {
    configRef.current = { mode, ai: aiId };
    modeRef.current = mode;
    runningRef.current = running;
    aiSpeedRef.current = selectedAI.speed;
    finishRoundRef.current = finishRound;
  }, [aiId, finishRound, mode, running, selectedAI.speed]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") handleAction("left");
      if (event.key === "ArrowRight") handleAction("right");
      if (event.key === "ArrowUp") handleAction("rotate");
      if (event.key === "ArrowDown" || event.key === " ") handleAction(mode === "pacipop" ? "shoot" : "drop");
    };
    const onVirtualKeyDown = (event: Event) => {
      const code = (event as CustomEvent<{ code?: string }>).detail?.code;
      if (code === "ArrowUp") handleAction("rotate");
      if (code === "Space") handleAction(mode === "pacipop" ? "shoot" : "drop");
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pacin-drop-virtual-keydown", onVirtualKeyDown);
    return () => { window.removeEventListener("keydown", onKeyDown); window.removeEventListener("pacin-drop-virtual-keydown", onVirtualKeyDown); };
  }, [handleAction, mode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect() ?? canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const containerWidth = Math.max(300, Math.floor(rect.width));
      const containerHeight = Math.max(440, Math.floor(rect.height));
      const block = modeRef.current === "pacistack" ? Math.min(containerWidth / 10, containerHeight / 20) : containerWidth / 10;
      const width = modeRef.current === "pacistack" ? Math.floor(block * 10) : containerWidth;
      const height = modeRef.current === "pacistack" ? Math.floor(block * 20) : containerHeight;
      canvasMetricsRef.current = { width, height, dpr };
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    const drawCell = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) => { ctx.fillStyle = color; ctx.fillRect(x + 1, y + 1, size - 2, size - 2); ctx.strokeStyle = "rgba(255,255,255,.15)"; ctx.strokeRect(x + 1, y + 1, size - 2, size - 2); };
    let visible = document.visibilityState !== "hidden";
    const render = () => {
      frameRef.current = null;
      if (!visible) return;
      const { width, height } = canvasMetricsRef.current;
      const now = performance.now();
      const activeMode = modeRef.current;
      context.clearRect(0, 0, width, height);
      context.fillStyle = "#071126";
      context.fillRect(0, 0, width, height);
      if (activeMode === "pacistack") {
        let state = stackRef.current;
        if (state && runningRef.current && now - stackDropAtRef.current >= state.dropMs) {
          const steps = Math.max(1, Math.min(4, Math.floor((now - stackDropAtRef.current) / state.dropMs)));
          for (let step = 0; step < steps && !state.gameOver; step += 1) state = softDropStack(state);
          stackDropAtRef.current = now;
          stackRef.current = state;
          const aiScore = Math.max(0, Math.floor(state.score * aiSpeedRef.current * 0.78));
          publishScore({ operator: state.score, ai: aiScore });
          if (state.gameOver) {
            runningRef.current = false;
            finishRoundRef.current(state.score, aiScore);
          }
        }
          const size = Math.min(width / 10, height / 20);
        if (state) {
          state.grid.forEach((row, y) => row.forEach((value, x) => value && drawCell(context, x * size, y * size, size, COLORS[value % COLORS.length])));
          state.piece.matrix.forEach((row, y) => row.forEach((value, x) => value && drawCell(context, (state.piece.x + x) * size, (state.piece.y + y) * size, size, COLORS[state.piece.value % COLORS.length])));
        }
      } else {
        const current = popRef.current;
        // The bordered Pop field is ten columns wide. Width is authoritative;
        // do not shrink bubbles based on the tall canvas or the grid appears
        // stranded in the upper-left instead of spanning the play area.
        const size = width / 10;
        const boardLeft = 0;
        const boardTop = 24;
        if (current) {
          const state = runningRef.current ? tickPopProjectile(tickPopAim(tickPopParticles(current))) : current;
          popRef.current = state;
          advancePopSnookerPhysics(state.bubbles, popPhysicsRef.current, width, boardTop, size);
          state.bubbles.forEach((bubble) => {
            const visual = popPhysicsRef.current.get(popPhysicsKey(bubble));
            const x = visual?.x ?? boardLeft + (bubble.x + 0.5) * size;
            const y = visual?.y ?? boardTop + (bubble.y + 0.5) * size;
            context.fillStyle = COLORS[bubble.color % COLORS.length]; context.shadowColor = context.fillStyle; context.shadowBlur = 10; context.beginPath(); context.arc(x, y, size * 0.42, 0, Math.PI * 2); context.fill(); context.shadowBlur = 0;
            context.fillStyle = "rgba(255,255,255,.72)"; context.beginPath(); context.arc(x - size * 0.13, y - size * 0.13, size * 0.11, 0, Math.PI * 2); context.fill();
          });
          state.particles.forEach((particle) => { context.globalAlpha = Math.max(0, particle.life); context.fillStyle = COLORS[particle.color % COLORS.length]; context.beginPath(); context.arc(boardLeft + (particle.x + 0.5) * size, boardTop + particle.y * size, Math.max(2, size * particle.life * 0.18), 0, Math.PI * 2); context.fill(); });
          if (state.projectile) {
            const shotY = state.projectile.startY + (state.projectile.targetY - state.projectile.startY) * state.projectile.progress;
            context.globalAlpha = 1;
            context.fillStyle = COLORS[state.projectile.color % COLORS.length];
            context.shadowColor = context.fillStyle;
            context.shadowBlur = 16;
            context.beginPath();
            context.arc(boardLeft + (state.projectile.x + 0.5) * size, boardTop + shotY * size, size * 0.34, 0, Math.PI * 2);
            context.fill();
            context.shadowBlur = 0;
          }
          context.globalAlpha = 1;
          const compassX = width / 2;
          const compassY = height - 58;
          const compassRadius = Math.min(34, width * 0.08);
          // Map column 0..9 to a true left-to-right 180° launcher arc.
          // The drawn arrow points up before rotation, so the rotation itself
          // runs from left (-90°) through up (0°) to right (+90°).
          const aimRatio = state.aimProgress / 9;
          const compassAngle = -Math.PI / 2 + aimRatio * Math.PI;
          const pulse = 1 + Math.sin(now / 180) * 0.08;
          context.save();
          context.translate(compassX, compassY);
          context.globalAlpha = 0.28;
          context.strokeStyle = "#fef3c7"; context.lineWidth = 2; context.beginPath(); context.arc(0, 0, compassRadius * pulse, 0, Math.PI * 2); context.stroke();
          context.globalAlpha = 0.9;
          context.strokeStyle = "#38bdf8"; context.lineWidth = 2; context.beginPath(); context.arc(0, 0, compassRadius, 0, Math.PI * 2); context.stroke();
          context.strokeStyle = "rgba(254,243,199,.65)"; context.lineWidth = 1;
          for (let tick = 0; tick < 8; tick += 1) { const tickAngle = (tick * Math.PI) / 4; context.beginPath(); context.moveTo(Math.cos(tickAngle) * (compassRadius - 7), Math.sin(tickAngle) * (compassRadius - 7)); context.lineTo(Math.cos(tickAngle) * compassRadius, Math.sin(tickAngle) * compassRadius); context.stroke(); }
          context.rotate(compassAngle);
          context.fillStyle = "#fef3c7"; context.beginPath(); context.moveTo(0, -compassRadius + 4); context.lineTo(-7, 10); context.lineTo(0, 6); context.lineTo(7, 10); context.closePath(); context.fill();
          context.strokeStyle = "#fb923c"; context.lineWidth = 2; context.beginPath(); context.moveTo(0, 8); context.lineTo(0, compassRadius - 4); context.stroke();
          context.restore();
          context.fillStyle = "#fef3c7"; context.font = "700 10px ui-monospace,monospace"; context.textAlign = "center"; context.fillText("AIM", compassX, compassY + compassRadius + 16);
          context.fillStyle = COLORS[state.currentColor % COLORS.length]; context.beginPath(); context.arc(boardLeft + (state.aimProgress + 0.5) * size, height - 34, size * 0.42, 0, Math.PI * 2); context.fill();
        }
      }
      frameRef.current = window.requestAnimationFrame(render);
    };
    const onVisibilityChange = () => { visible = document.visibilityState !== "hidden"; if (visible && frameRef.current === null) frameRef.current = window.requestAnimationFrame(render); };
    document.addEventListener("visibilitychange", onVisibilityChange);
    render();
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", onVisibilityChange); if (frameRef.current !== null) window.cancelAnimationFrame(frameRef.current); };
  }, [publishScore]);

  useEffect(() => () => { const context = audioContextRef.current; if (context && context.state !== "closed") void context.close(); }, []);

  const stopHold = useCallback(() => {
    if (holdTimerRef.current !== null) {
      window.clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  }, []);

  const startHold = useCallback((action: "left" | "right") => {
    stopHold();
    handleAction(action);
    holdTimerRef.current = window.setInterval(() => handleAction(action), 72);
  }, [handleAction, stopHold]);

  useEffect(() => () => stopHold(), [stopHold]);

  const pointerAction = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (mode !== "pacipop" || !running) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const column = Math.floor((x / rect.width) * 10);
    const current = popRef.current;
    if (!current) return;
    const delta = column - current.aimX;
    for (let index = 0; index < Math.abs(delta); index += 1) handleAction(delta > 0 ? "right" : "left");
    handleAction("shoot");
  };

  return (
    <main className="drop-shell">
      <header className="drop-topbar"><Link href="/" className="drop-back"><ArrowLeft size={16} /> Hub</Link><div className="drop-brand"><img src={PACINDROP_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><span>PACIN<span>DROP</span></span></div><div className="drop-top-actions"><span className="drop-round-chip">ROUND {round} / BEST OF 3</span><button type="button" className="drop-sound" onClick={toggleSound} aria-label={soundEnabled ? "Sound on" : "Sound off"}>{soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}</button></div></header>
      <section className="drop-intro"><div className="drop-eyebrow"><Sparkles size={14} /> DROP · STACK · POP · PUMMELL</div><h1>Own the <strong>fall.</strong></h1><p>Two arcade protocols. One operator. Choose PacinStack for tactical blocks or PacinPop for precision bubble clears.</p><div className="drop-pummell-promo"><img src="/manus-storage/106384_2ff6efed.jpg" alt="PacinGuy Productions- PcinGame Universe" /><div><strong>PacinPummell</strong><small>TACTICAL CANNON · SNOOKER PHYSICS · PACINDROP SUB-MODULE</small></div></div><Link href="/pummell" className="drop-pummell-link"><Zap size={14} /> OPEN PACINPUMMELL TACTICAL CANNON</Link></section>
      <section className="drop-scoreboard"><div><span>{operatorName || "Operator 1"}</span><b>{operatorWins}</b></div><div className="drop-vs">VS</div><div><b>{aiWins}</b><span>{selectedAI.name}</span></div></section>
      <section className="drop-mode-panel"><div className="drop-mode-tabs" role="tablist" aria-label="PacinDrop mode"><button type="button" className={mode === "pacistack" ? "is-selected" : ""} onClick={() => selectMode("pacistack")}>PacinStack</button><button type="button" className={mode === "pacipop" ? "is-selected" : ""} onClick={() => selectMode("pacipop")}>PacinPop</button></div><p>{mode === "pacistack" ? "Tetris-style drop protocol: move, rotate, and hard-drop blocks to clear lines." : "Bubble shooter protocol: aim by column and clear clusters of three or more matching bubbles."}</p></section>
      <section className="drop-game-layout"><div className="drop-ai-panel"><img src={mode === "pacistack" ? PACINSTACK_LOGO : PACINPOP_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><strong>{selectedAI.name}</strong><small>{selectedAI.detail}</small><div className="drop-ai-meter"><span style={{ width: `${Math.round(selectedAI.speed * 100)}%` }} /></div><span className="drop-ai-score">VIRTUAL OPPONENT SIGNAL {score.ai}</span></div><div className="drop-canvas-wrap"><div className="drop-canvas-label"><span>{mode === "pacistack" ? "TACTICAL STACK FIELD" : "PRECISION POP FIELD"}</span><small>{running ? "LIVE" : "READY"}</small></div><canvas ref={canvasRef} className={`drop-canvas ${mode === "pacistack" ? "is-stack" : "is-pop"}`} onPointerDown={pointerAction} aria-label={mode === "pacistack" ? "PacinStack playfield" : "PacinPop playfield"} /><ArcadeController mode={mode} onAction={handleAction} /></div></section>
      <div className="drop-controls">{mode === "pacistack" ? <><button type="button" onPointerDown={(event) => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); startHold("left"); }} onPointerUp={stopHold} onPointerCancel={stopHold} onPointerLeave={() => undefined}><ChevronLeft /> LEFT</button><button type="button" onClick={() => handleAction("rotate")}><RotateCcw /> ROTATE</button><button type="button" onPointerDown={(event) => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); startHold("right"); }} onPointerUp={stopHold} onPointerCancel={stopHold} onPointerLeave={() => undefined}><ChevronRight /> RIGHT</button><button type="button" onClick={() => handleAction("drop")}><ChevronDown /> DROP</button></> : <><button type="button" onPointerDown={(event) => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); startHold("left"); }} onPointerUp={stopHold} onPointerCancel={stopHold} onPointerLeave={() => undefined}><ChevronLeft /> VIRTUAL OPPONENTM</button><button type="button" onClick={() => handleAction("shoot")}><CircleDot /> POP</button><button type="button" onPointerDown={(event) => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); startHold("right"); }} onPointerUp={stopHold} onPointerCancel={stopHold} onPointerLeave={() => undefined}><ChevronRight /> VIRTUAL OPPONENTM</button></>}</div>
      <div className={running ? "drop-status" : "drop-status is-alert"}><Zap size={16} /> {status}</div>
      <div className="drop-footer-actions"><button type="button" onClick={() => { setSetupOpen(true); setRunning(false); }}><RotateCcw size={16} /> Setup</button><span>Keyboard: ← → move · ↑ rotate · ↓ / space action</span></div>
      {setupOpen && <div className="drop-modal-overlay"><div className="drop-modal" role="dialog" aria-modal="true" aria-label="PacinDrop setup"><img src={PACINDROP_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><h2>Engage PacinDrop</h2><p>Best of three rounds. Choose your protocol and opponent pressure.</p><label>Operator name<input value={operatorName} autoComplete="nickname" onChange={(event) => setOperatorName(event.target.value)} onBlur={() => { if (!operatorName.trim()) setOperatorName("Operator 1"); }} /></label><div className="drop-modal-mode"><button type="button" className={mode === "pacistack" ? "is-selected" : ""} onClick={() => selectMode("pacistack")}><img src={PACINSTACK_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><span>PacinStack</span></button><button type="button" className={mode === "pacipop" ? "is-selected" : ""} onClick={() => selectMode("pacipop")}><img src={PACINPOP_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><span>PacinPop</span></button><Link href="/pummell" className="drop-modal-pummell-mode"><img src="/manus-storage/106384_2ff6efed.jpg" alt="PacinGuy Productions- PcinGame Universe" /><span>PacinPummell</span></Link></div><label>Virtual Opponent<select value={aiId} onChange={(event) => setAiId(event.target.value as AiId)}>{AI_PROFILES.map((profile) => <option value={profile.id} key={profile.id}>{profile.name} — {profile.detail}</option>)}</select></label><button type="button" className="drop-engage" onClick={startMatch}>ENGAGE BATTLE</button></div></div>}
      {roundOpen && !setupOpen && <div className="drop-modal-overlay"><div className="drop-modal drop-round-modal"><h2>ROUND {round}</h2><p>{round === 1 ? "Engage the first protocol." : "The next round is armed."}</p><button type="button" className="drop-engage" onClick={startNextRound}>START ROUND</button></div></div>}
    </main>
  );
}
