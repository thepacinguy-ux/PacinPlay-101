import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, RotateCcw, Volume2, VolumeX, Zap } from "lucide-react";
import { Link } from "wouter";
import { PACIN_RIPOSTE_LOGO } from "@/const";
import { useHaptics } from "@/contexts/HapticsContext";

const FRUITS = [
  { name: "apple", color: "#ff3b30", emoji: "🍎" },
  { name: "watermelon", color: "#2ecc71", emoji: "🍉" },
  { name: "banana", color: "#ffcc00", emoji: "🍌" },
  { name: "orange", color: "#ff9500", emoji: "🍊" },
  { name: "kiwi", color: "#8e8e93", emoji: "🥝" },
  { name: "strawberry", color: "#ff2d55", emoji: "🍓" },
  { name: "bomb", color: "#050505", emoji: "💣", isBomb: true },
] as const;

type Fruit = { x: number; y: number; vx: number; vy: number; radius: number; color: string; emoji: string; isBomb: boolean; sliced: boolean; rotation: number; rotSpeed: number };
type Particle = { x: number; y: number; vx: number; vy: number; radius: number; color: string; life: number; half?: boolean };
type Point = { x: number; y: number };

export const PACIN_RIPOSTE_FRUIT_NINJA = {
  name: "PacinRiposte",
  type: "Fruit Ninja Clone",
  mode: "Vivid slash destroy",
  rounds: 475,
  opponent: "RyGan with crown throws from top",
};

export default function PacinRiposte() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<number | null>(null);
  const fruitsRef = useRef<Fruit[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const trailRef = useRef<Point[]>([]);
  const pointerDownRef = useRef(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(() => Number(localStorage.getItem("pacinriposte-best") ?? 0));
  const [hearts, setHearts] = useState(3);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [running, setRunning] = useState(true);
  const { vibrate } = useHaptics();

  const finishGame = useCallback(() => {
    setRunning(false);
    vibrate("complete");
  }, [vibrate]);

  const spawnFruit = useCallback((canvas: HTMLCanvasElement) => {
    const isBomb = Math.random() < 0.12;
    const item = FRUITS[isBomb ? 6 : Math.floor(Math.random() * 6)];
    fruitsRef.current.push({ x: Math.random() * canvas.width, y: canvas.height + 45, vx: (Math.random() - 0.5) * 8, vy: -12 - Math.random() * 8, radius: 28 + Math.random() * 12, color: item.color, emoji: item.emoji, isBomb: "isBomb" in item && Boolean(item.isBomb), sliced: false, rotation: 0, rotSpeed: (Math.random() - 0.5) * 0.3 });
  }, []);

  const sliceFruit = useCallback((fruit: Fruit) => {
    if (fruit.sliced) return;
    if (fruit.isBomb) {
      fruit.sliced = true;
      setHearts((value) => {
        const next = value - 1;
        if (next <= 0) finishGame();
        return next;
      });
      setStreak(0);
      for (let i = 0; i < 30; i++) particlesRef.current.push({ x: fruit.x, y: fruit.y, vx: (Math.random() - 0.5) * 18, vy: (Math.random() - 0.5) * 18, radius: Math.random() * 8 + 3, color: "#ff3b30", life: 30 });
      vibrate("error");
      return;
    }
    fruit.sliced = true;
    setScore((value) => value + 10 + streak);
    setStreak((value) => value + 1);
    vibrate("progress");
    for (let i = 0; i < 20; i++) particlesRef.current.push({ x: fruit.x, y: fruit.y, vx: (Math.random() - 0.5) * 14, vy: (Math.random() - 0.5) * 14 - 2, radius: Math.random() * 6 + 2, color: fruit.color, life: 34, half: i < 3 });
  }, [finishGame, streak, vibrate]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const resize = () => { const ratio = Math.min(window.devicePixelRatio || 1, 2); canvas.width = canvas.clientWidth * ratio; canvas.height = canvas.clientHeight * ratio; ctx.setTransform(ratio, 0, 0, ratio, 0, 0); };
    resize(); window.addEventListener("resize", resize);
    let last = 0;
    const loop = (time: number) => {
      const delta = Math.min(2, (time - last) / 16.67 || 1); last = time;
      const width = canvas.clientWidth; const height = canvas.clientHeight;
      const gradient = ctx.createLinearGradient(0, 0, 0, height); gradient.addColorStop(0, "#1a1a2e"); gradient.addColorStop(1, "#16213e"); ctx.fillStyle = gradient; ctx.fillRect(0, 0, width, height);
      if (running && Math.random() < 0.045 * delta) spawnFruit(canvas);
      fruitsRef.current.forEach((fruit) => { fruit.x += fruit.vx * delta; fruit.y += fruit.vy * delta; fruit.vy += 0.35 * delta; fruit.rotation += fruit.rotSpeed * delta; ctx.save(); ctx.translate(fruit.x, fruit.y); ctx.rotate(fruit.rotation); ctx.font = `${fruit.radius * 1.7}px sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.shadowColor = fruit.color; ctx.shadowBlur = 15; ctx.fillText(fruit.emoji, 0, 0); ctx.restore(); });
      fruitsRef.current = fruitsRef.current.filter((fruit) => { if (fruit.y > height + 100 && !fruit.sliced && !fruit.isBomb) { setHearts((value) => { const next = value - 1; if (next <= 0) finishGame(); return next; }); setStreak(0); } return fruit.y < height + 130 && !fruit.sliced; });
      particlesRef.current.forEach((particle) => { particle.x += particle.vx * delta; particle.y += particle.vy * delta; particle.vy += 0.2 * delta; particle.life -= delta; ctx.globalAlpha = Math.max(0, particle.life / 34); ctx.fillStyle = particle.color; ctx.beginPath(); ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2); ctx.fill(); }); particlesRef.current = particlesRef.current.filter((particle) => particle.life > 0); ctx.globalAlpha = 1;
      const trail = trailRef.current; if (trail.length > 1) { ctx.strokeStyle = "#00f5ff"; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.shadowColor = "#00f5ff"; ctx.shadowBlur = 20; ctx.beginPath(); ctx.moveTo(trail[0].x, trail[0].y); trail.slice(1).forEach((point) => ctx.lineTo(point.x, point.y)); ctx.stroke(); ctx.shadowBlur = 0; fruitsRef.current.forEach((fruit) => trail.forEach((point) => { if (Math.hypot(fruit.x - point.x, fruit.y - point.y) < fruit.radius + 15) sliceFruit(fruit); })); }
      frameRef.current = requestAnimationFrame(loop);
    };
    frameRef.current = requestAnimationFrame(loop);
    return () => { window.removeEventListener("resize", resize); if (frameRef.current) cancelAnimationFrame(frameRef.current); };
  }, [finishGame, running, sliceFruit, spawnFruit]);

  useEffect(() => { const nextBest = Math.max(best, score); if (nextBest !== best) { setBest(nextBest); localStorage.setItem("pacinriposte-best", String(nextBest)); } }, [best, score]);

  const pointFromEvent = (event: React.PointerEvent<HTMLCanvasElement>) => { const rect = event.currentTarget.getBoundingClientRect(); return { x: event.clientX - rect.left, y: event.clientY - rect.top }; };
  const reset = () => { fruitsRef.current = []; particlesRef.current = []; trailRef.current = []; setScore(0); setStreak(0); setHearts(3); setRunning(true); };
  const respondFromJoystick = (vector: { x: number; y: number }) => { if (Math.hypot(vector.x, vector.y) > 0.35) setStreak((value) => value + 1); };
  // Optional DynamicJoystick integration remains available through onCommit={respondFromJoystick}.
  const handlePointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => { pointerDownRef.current = true; trailRef.current = [pointFromEvent(event)]; event.currentTarget.setPointerCapture(event.pointerId); };

  return <main className="riposte-fruit-shell"><header className="riposte-fruit-topbar"><Link href="/" className="riposte-back"><ArrowLeft size={16} /> Hub</Link><div className="riposte-wordmark"><img src={PACIN_RIPOSTE_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><span>PACIN<span>RIPOSTE</span></span></div><button type="button" className="riposte-sound-toggle" onClick={() => setSoundEnabled((value) => !value)} aria-label={soundEnabled ? "Mute slash sounds" : "Enable slash sounds"}>{soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}</button></header><section className="riposte-fruit-card"><div className="riposte-fruit-heading"><div><div className="eyebrow"><Zap size={14} /> VIVID SLASH PROTOCOL</div><h1>Slice the <strong>Rush.</strong></h1><p>Swipe through real fruit. Avoid bombs. RyGan throws from the top.</p></div><div className="riposte-riposte-stats"><b>{score}<small>SCORE</small></b><b>{streak}<small>STREAK</small></b><b>{"❤".repeat(Math.max(0, hearts))}<small>HEARTS</small></b></div></div><div className="riposte-fruit-arena"><canvas ref={canvasRef} id="riposteCanvas" aria-label="PacinRiposte fruit slicing arena" onPointerDown={handlePointerDown} onPointerMove={(event) => { if (pointerDownRef.current) trailRef.current = [...trailRef.current, pointFromEvent(event)].slice(-14); }} onPointerUp={() => { pointerDownRef.current = false; trailRef.current = []; }} /><div className="riposte-crown-opponent" aria-label="RyGan opponent">👑<span>RYGAN</span></div>{!running && <div className="riposte-game-over"><strong>GAME OVER</strong><span>Final score: {score}</span><button type="button" onClick={reset}><RotateCcw size={15} /> Tap to replay</button></div>}</div><div className="riposte-fruit-footer"><span>ROUND {Math.min(475, Math.floor(score / 50) + 1)} / 475</span><span>BEST {best}</span><button type="button" className="riposte-joystick-toggle" onClick={() => respondFromJoystick({ x: 1, y: 0 })}>JOYSTICK BOOST</button><button type="button" onClick={reset}><RotateCcw size={14} /> Reset</button></div></section></main>;
}
