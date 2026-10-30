import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, RotateCcw, Volume2, VolumeX, Zap } from "lucide-react";
import { Link } from "wouter";
import { PACIN_RIPOSTE_LOGO } from "@/const";
import { useHaptics } from "@/contexts/HapticsContext";

export type RiposteMode = "classic" | "zen" | "timed";
export const PACIN_RIPOSTE_PROTOCOL = {
  name: "PacinRiposte",
  type: "RyGan slicing arcade",
  mode: "Original symbol slash protocol",
  opponent: "RyGan operators and Pacin symbols",
} as const;

type TargetType = "rygan_grunt" | "rygan_elite" | "pacin_bloom" | "pacin_hockey" | "pacin_drop" | "bomb";
type Target = { id: number; type: TargetType; emoji: string; color: string; points: number; radius: number; speed: number; x: number; y: number; vx: number; vy: number; rotation: number; rotSpeed: number; sliced: boolean; bomb: boolean; split: boolean };
type Particle = { x: number; y: number; vx: number; vy: number; radius: number; color: string; life: number };
type Point = { x: number; y: number };

const TARGETS: Record<TargetType, { emoji: string; color: string; points: number; radius: number; speed: number; weight: number; bomb?: boolean; split?: boolean }> = {
  rygan_grunt: { emoji: "👾", color: "#ff1493", points: 10, radius: 32, speed: 8, weight: 0.4 },
  rygan_elite: { emoji: "👹", color: "#ff4d6d", points: 25, radius: 28, speed: 11, weight: 0.2 },
  pacin_bloom: { emoji: "🌸", color: "#ff99cc", points: 20, radius: 30, speed: 9, weight: 0.25 },
  pacin_hockey: { emoji: "🏒", color: "#00e5ff", points: 15, radius: 36, speed: 8.5, weight: 0.2 },
  pacin_drop: { emoji: "🫧", color: "#a0ff6b", points: 30, radius: 34, speed: 9.5, weight: 0.15, split: true },
  bomb: { emoji: "💣", color: "#111827", points: 0, radius: 30, speed: 10, weight: 0.15, bomb: true },
};
const TARGET_KEYS = Object.keys(TARGETS) as TargetType[];
const ALT_TEXT = "PacinGuy Productions- PcinGame Universe";

function segmentHitsCircle(start: Point, end: Point, target: Point, radius: number) {
  const dx = end.x - start.x; const dy = end.y - start.y;
  const lengthSquared = dx * dx + dy * dy;
  if (!lengthSquared) return Math.hypot(target.x - start.x, target.y - start.y) <= radius;
  const t = Math.max(0, Math.min(1, ((target.x - start.x) * dx + (target.y - start.y) * dy) / lengthSquared));
  return Math.hypot(target.x - (start.x + t * dx), target.y - (start.y + t * dy)) <= radius;
}

function chooseTarget(random: () => number = Math.random): TargetType {
  const roll = random(); let cursor = 0;
  for (const key of TARGET_KEYS) { cursor += TARGETS[key].weight; if (roll < cursor) return key; }
  return "rygan_grunt";
}

export default function PacinRiposte() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<number | null>(null);
  const targetsRef = useRef<Target[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const trailRef = useRef<Point[]>([]);
  const pointerDownRef = useRef(false);
  const nextTargetIdRef = useRef(1);
  const [mode, setMode] = useState<RiposteMode | null>(null);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [combo, setCombo] = useState(0);
  const [best, setBest] = useState(() => Number(localStorage.getItem("pacinriposte-best") ?? 0));
  const [timeLeft, setTimeLeft] = useState(60);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const { vibrate } = useHaptics();

  const endRun = useCallback(() => { setMode(null); vibrate("complete"); }, [vibrate]);
  const resetRun = useCallback((nextMode: RiposteMode) => {
    targetsRef.current = []; particlesRef.current = []; trailRef.current = [];
    setScore(0); setLives(nextMode === "zen" ? 99 : 3); setCombo(0); setTimeLeft(60); setMode(nextMode);
  }, []);
  const registerSlice = useCallback((target: Target) => {
    if (target.sliced) return;
    target.sliced = true;
    if (target.bomb) {
      setLives((value) => { const next = value - 1; if (next <= 0) endRun(); return next; }); setCombo(0); vibrate("error");
    } else {
      setScore((value) => value + target.points + combo * 2); setCombo((value) => value + 1); vibrate("progress");
      if (target.split) for (const direction of [-1, 1]) targetsRef.current.push({ ...target, id: nextTargetIdRef.current++, x: target.x, y: target.y, vx: direction * 4, vy: -5, radius: 22, points: 12, split: false, sliced: false });
    }
    const burstColor = target.bomb ? "#ff4d6d" : target.color;
    for (let index = 0; index < (target.bomb ? 30 : 18); index += 1) particlesRef.current.push({ x: target.x, y: target.y, vx: (Math.random() - 0.5) * 14, vy: (Math.random() - 0.5) * 14 - 2, radius: Math.random() * 6 + 2, color: burstColor, life: 30 });
  }, [combo, endRun, vibrate]);

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    const resize = () => { const ratio = Math.min(window.devicePixelRatio || 1, 2); canvas.width = canvas.clientWidth * ratio; canvas.height = canvas.clientHeight * ratio; ctx.setTransform(ratio, 0, 0, ratio, 0, 0); };
    resize(); window.addEventListener("resize", resize);
    let last = performance.now(); let waveTimer = 0; let difficulty = 1;
    const spawnWave = () => {
      const count = 2 + Math.floor(difficulty) + Math.floor(Math.random() * 2);
      for (let index = 0; index < count; index += 1) {
        const type = chooseTarget(); const spec = TARGETS[type];
        targetsRef.current.push({ id: nextTargetIdRef.current++, type, emoji: spec.emoji, color: spec.color, points: spec.points, radius: spec.radius, speed: spec.speed, x: Math.random() * Math.max(1, canvas.clientWidth - 160) + 80, y: canvas.clientHeight + 50, vx: (Math.random() - 0.5) * 4, vy: -(spec.speed + Math.random() * 3 + difficulty * 0.5) * 10, rotation: Math.random() * Math.PI * 2, rotSpeed: (Math.random() - 0.5) * 0.2, sliced: false, bomb: Boolean(spec.bomb), split: Boolean(spec.split) });
      }
    };
    const loop = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000 || 0.016); last = now;
      const width = canvas.clientWidth; const height = canvas.clientHeight;
      const gradient = ctx.createLinearGradient(0, 0, 0, height); gradient.addColorStop(0, "#171329"); gradient.addColorStop(1, "#070b18"); ctx.fillStyle = gradient; ctx.fillRect(0, 0, width, height);
      if (mode) {
        waveTimer += dt;
        if (waveTimer > Math.max(0.6, 1.2 - difficulty * 0.08)) { spawnWave(); waveTimer = 0; difficulty += 0.01; }
        if (mode === "timed") setTimeLeft((value) => { const next = Math.max(0, value - dt); if (next <= 0) endRun(); return next; });
        targetsRef.current.forEach((target) => { target.x += target.vx * dt * 60; target.y += target.vy * dt * 60; target.vy += 900 * dt; target.rotation += target.rotSpeed; });
        targetsRef.current.forEach((target) => { if (target.y > height + 100 && !target.sliced && !target.bomb && mode !== "zen") { setLives((value) => { const next = value - 1; if (next <= 0) endRun(); return next; }); setCombo(0); } });
        targetsRef.current = targetsRef.current.filter((target) => target.y < height + 130 && !target.sliced);
        targetsRef.current.forEach((target) => { ctx.save(); ctx.translate(target.x, target.y); ctx.rotate(target.rotation); ctx.fillStyle = target.color; ctx.globalAlpha = target.bomb ? 1 : 0.92; ctx.beginPath(); ctx.arc(0, 0, target.radius, 0, Math.PI * 2); ctx.fill(); ctx.font = `${target.radius * 1.45}px sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(target.emoji, 0, 0); ctx.restore(); });
        particlesRef.current.forEach((particle) => { particle.x += particle.vx * dt * 60; particle.y += particle.vy * dt * 60; particle.vy += 0.2; particle.life -= dt * 60; ctx.globalAlpha = Math.max(0, particle.life / 30); ctx.fillStyle = particle.color; ctx.beginPath(); ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2); ctx.fill(); }); particlesRef.current = particlesRef.current.filter((particle) => particle.life > 0); ctx.globalAlpha = 1;
      }
      const trail = trailRef.current; if (trail.length > 1) { ctx.strokeStyle = "#00e5ff"; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.shadowColor = "#00e5ff"; ctx.shadowBlur = 18; ctx.beginPath(); ctx.moveTo(trail[0].x, trail[0].y); trail.slice(1).forEach((point) => ctx.lineTo(point.x, point.y)); ctx.stroke(); ctx.shadowBlur = 0; }
      frameRef.current = requestAnimationFrame(loop);
    };
    frameRef.current = requestAnimationFrame(loop);
    return () => { window.removeEventListener("resize", resize); if (frameRef.current !== null) cancelAnimationFrame(frameRef.current); };
  }, [endRun, mode]);

  useEffect(() => { const next = Math.max(best, score); if (next !== best) { setBest(next); localStorage.setItem("pacinriposte-best", String(next)); } }, [best, score]);
  const pointFromEvent = (event: React.PointerEvent<HTMLCanvasElement>) => { const rect = event.currentTarget.getBoundingClientRect(); return { x: event.clientX - rect.left, y: event.clientY - rect.top }; };
  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!pointerDownRef.current || !mode) return;
    const point = pointFromEvent(event); const previous = trailRef.current.at(-1); trailRef.current = [...trailRef.current, point].slice(-16);
    if (!previous) return;
    targetsRef.current.forEach((target) => { if (!target.sliced && segmentHitsCircle(previous, point, target, target.radius + 12)) registerSlice(target); });
  };
  const respondFromJoystick = (vector: { x: number; y: number }) => { if (Math.hypot(vector.x, vector.y) > 0.35) setCombo((value) => value + 1); };
  const handlePointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => { pointerDownRef.current = true; trailRef.current = [pointFromEvent(event)]; event.currentTarget.setPointerCapture(event.pointerId); };
  // Optional DynamicJoystick integration remains available through onCommit={respondFromJoystick}.

  return <main className="riposte-fruit-shell"><header className="riposte-fruit-topbar"><Link href="/" className="riposte-back"><ArrowLeft size={16} /> Hub</Link><div className="riposte-wordmark"><img src={PACIN_RIPOSTE_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><span>PACIN<span>RIPOSTE</span></span></div><button type="button" className="riposte-sound-toggle" onClick={() => setSoundEnabled((value) => !value)} aria-label={soundEnabled ? "Mute slash sounds" : "Enable slash sounds"}>{soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}</button></header><section className="riposte-fruit-card"><div className="riposte-fruit-heading"><div><div className="eyebrow"><Zap size={14} /> RYGAN SLICE ARCADE</div><h1>Slice the <strong>Signal.</strong></h1><p>Swipe through original RyGan opponents and Pacin symbols. Avoid bombs. Build a multi-slice combo.</p></div><div className="riposte-riposte-stats"><b>{score}<small>SCORE</small></b><b>{combo}<small>COMBO</small></b><b>{mode === "timed" ? `${Math.ceil(timeLeft)}s` : "∞"}<small>{mode === "timed" ? "TIME" : "RUN"}</small></b></div></div><div className="riposte-mode-row" role="group" aria-label="PacinRiposte mode"><button type="button" onClick={() => resetRun("classic")} className={mode === "classic" ? "active" : ""}>CLASSIC</button><button type="button" onClick={() => resetRun("zen")} className={mode === "zen" ? "active" : ""}>ZEN · NO FAIL</button><button type="button" onClick={() => resetRun("timed")} className={mode === "timed" ? "active" : ""}>TIMED · 60S</button></div><div className="riposte-fruit-arena"><canvas ref={canvasRef} id="riposteCanvas" aria-label="PacinGuy Productions- PcinGame Universe original symbol slicing arena" onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={() => { pointerDownRef.current = false; trailRef.current = []; }} onPointerCancel={() => { pointerDownRef.current = false; trailRef.current = []; }} />{!mode && <div className="riposte-game-over"><strong>RYGAN SLICE ARCADE</strong><span>Choose a protocol to initialize the run.</span><button type="button" onClick={() => resetRun("classic")}><Zap size={15} /> PLAY CLASSIC</button><small>Targets: RyGan Grunt · RyGan Elite · PacinBloom · PacinHockey · PacinDrop · Bomb</small></div>}</div><div className="riposte-fruit-footer"><span>BEST {best}</span><span>HEARTS {mode === "zen" ? "∞" : "❤".repeat(Math.max(0, lives))}</span><button type="button" className="riposte-joystick-toggle" onClick={() => respondFromJoystick({ x: 1, y: 0 })}>JOYSTICK BOOST</button><button type="button" onClick={() => resetRun("classic")}><RotateCcw size={14} /> Reset</button></div></section></main>;
}
