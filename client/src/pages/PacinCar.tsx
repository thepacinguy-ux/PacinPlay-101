import React, { useCallback, useEffect, useRef, useState } from "react";
import { useHaptics } from "@/contexts/HapticsContext";

type InputState = { left: boolean; right: boolean; up: boolean; down: boolean; punch: boolean };
type Enemy = { x: number; y: number; hp: number };
type Particle = { x: number; y: number; vx: number; vy: number; life: number };
type Building = { x: number; w: number; h: number; damaged: boolean };

const WIDTH = 360;
const HEIGHT = 640;

export default function PacinCar() {
  const { vibrate } = useHaptics();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inputRef = useRef<InputState>({ left: false, right: false, up: false, down: false, punch: false });
  const playerRef = useRef({ x: 120, y: 300, vx: 0, vy: 0, punchFrames: 0 });
  const enemiesRef = useRef<Enemy[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const buildingsRef = useRef<Building[]>([]);
  const scoreRef = useRef(0);
  const lastHitRef = useRef(0);
  const [heroColor, setHeroColor] = useState(() => localStorage.getItem("pacin_car_color") || "#FFEB3B");
  const [score, setScore] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => { localStorage.setItem("pacin_car_color", heroColor); }, [heroColor]);

  const pulse = useCallback((pattern: "lightTap" | "combat" | "goal" | "error") => {
    vibrate(pattern === "goal" ? "goal" : pattern === "combat" ? "fencingHit" : pattern === "error" ? "error" : "lightTap");
  }, [vibrate]);

  const startGame = useCallback(() => {
    playerRef.current = { x: 120, y: 300, vx: 0, vy: 0, punchFrames: 0 };
    enemiesRef.current = [];
    particlesRef.current = [];
    scoreRef.current = 0;
    setScore(0);
    setGameOver(false);
    setPlaying(true);
    pulse("lightTap");
  }, [pulse]);

  const setInput = (key: keyof InputState, value: boolean) => { inputRef.current[key] = value; };
  const hold = (key: keyof InputState) => ({
    onPointerDown: (event: React.PointerEvent) => { event.currentTarget.setPointerCapture?.(event.pointerId); setInput(key, true); },
    onPointerUp: () => setInput(key, false),
    onPointerCancel: () => setInput(key, false),
    onPointerLeave: () => setInput(key, false),
  });

  useEffect(() => {
    buildingsRef.current = Array.from({ length: 12 }, (_, index) => ({ x: index * 45 - 20, w: 35 + Math.random() * 20, h: 300 + Math.random() * 300, damaged: Math.random() > 0.6 }));
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code === "ArrowLeft" || event.code === "KeyA") inputRef.current.left = true;
      if (event.code === "ArrowRight" || event.code === "KeyD") inputRef.current.right = true;
      if (event.code === "ArrowUp" || event.code === "KeyW") inputRef.current.up = true;
      if (event.code === "ArrowDown" || event.code === "KeyS") inputRef.current.down = true;
      if (event.code === "Space") { event.preventDefault(); inputRef.current.punch = true; }
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.code === "ArrowLeft" || event.code === "KeyA") inputRef.current.left = false;
      if (event.code === "ArrowRight" || event.code === "KeyD") inputRef.current.right = false;
      if (event.code === "ArrowUp" || event.code === "KeyW") inputRef.current.up = false;
      if (event.code === "ArrowDown" || event.code === "KeyS") inputRef.current.down = false;
      if (event.code === "Space") inputRef.current.punch = false;
    };
    window.addEventListener("keydown", onKeyDown); window.addEventListener("keyup", onKeyUp);
    return () => { window.removeEventListener("keydown", onKeyDown); window.removeEventListener("keyup", onKeyUp); };
  }, []);

  useEffect(() => {
    if (!playing) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { alpha: false });
    if (!canvas || !ctx) return;
    canvas.width = WIDTH; canvas.height = HEIGHT;
    let raf = 0;
    let last = performance.now();
    let spawnClock = 0;

    const loop = (now: number) => {
      const dt = Math.min(32, now - last); last = now; spawnClock += dt;
      const input = inputRef.current;
      const player = playerRef.current;
      const step = dt / 16.67;
      if (input.left) player.vx -= 0.6 * step;
      if (input.right) player.vx += 0.6 * step;
      if (input.up) player.vy -= 0.6 * step;
      if (input.down) player.vy += 0.6 * step;
      if (input.punch && player.punchFrames <= 0) { player.punchFrames = 16; pulse("combat"); }
      player.vx *= 0.92; player.vy *= 0.92; player.x += player.vx * step; player.y += player.vy * step;
      player.x = Math.max(24, Math.min(312, player.x)); player.y = Math.max(90, Math.min(520, player.y));
      if (player.punchFrames > 0) player.punchFrames -= 1;

      if (spawnClock > 700) { enemiesRef.current.push({ x: 380, y: 110 + Math.random() * 380, hp: 2 }); spawnClock = 0; }
      enemiesRef.current.forEach((enemy) => {
        enemy.x -= (3 + scoreRef.current * 0.002) * step;
        if (player.punchFrames > 9 && Math.hypot(enemy.x - player.x, enemy.y - player.y) < 62) {
          enemy.hp -= 1;
          particlesRef.current.push(...Array.from({ length: 10 }, () => ({ x: enemy.x, y: enemy.y, vx: (Math.random() - 0.5) * 10, vy: (Math.random() - 0.5) * 10, life: 26 })));
          pulse("combat");
          if (enemy.hp <= 0) { scoreRef.current += 100; setScore(scoreRef.current); pulse("goal"); }
        }
        if (Math.hypot(enemy.x - player.x, enemy.y - player.y) < 40 && player.punchFrames < 5) {
          setGameOver(true); setPlaying(false); pulse("error");
        }
      });
      enemiesRef.current = enemiesRef.current.filter((enemy) => enemy.hp > 0 && enemy.x > -50);
      particlesRef.current.forEach((particle) => { particle.x += particle.vx * step; particle.y += particle.vy * step; particle.vy += 0.3 * step; particle.life -= step; });
      particlesRef.current = particlesRef.current.filter((particle) => particle.life > 0);

      const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT); sky.addColorStop(0, "#87CEEB"); sky.addColorStop(0.4, "#FDEEA4"); sky.addColorStop(1, "#FFD93D"); ctx.fillStyle = sky; ctx.fillRect(0, 0, WIDTH, HEIGHT);
      ctx.fillStyle = "rgba(255,255,255,.22)"; for (let i = 0; i < 6; i += 1) { ctx.beginPath(); ctx.moveTo(280, 20); ctx.lineTo(280 + Math.cos(i) * 500, 20 + Math.sin(i) * 500); ctx.lineTo(285 + Math.cos(i) * 500, 20 + Math.sin(i) * 500); ctx.fill(); }
      buildingsRef.current.forEach((building) => { ctx.fillStyle = building.damaged ? "#2C2C2C" : "#4A5568"; ctx.strokeStyle = "#000"; ctx.lineWidth = 2; ctx.fillRect(building.x, HEIGHT - building.h, building.w, building.h); ctx.strokeRect(building.x, HEIGHT - building.h, building.w, building.h); for (let y = HEIGHT - building.h + 20; y < 620; y += 22) for (let x = building.x + 5; x < building.x + building.w - 5; x += 12) { ctx.fillStyle = building.damaged && Math.random() > .7 ? "#000" : (building.damaged ? "#FF3B30" : "#A0D8EF"); ctx.fillRect(x, y, 6, 8); } });
      particlesRef.current.forEach((particle) => { ctx.globalAlpha = particle.life / 26; ctx.fillStyle = "#1A1A1A"; ctx.fillRect(particle.x, particle.y, 4, 4); }); ctx.globalAlpha = 1;
      ctx.save(); ctx.translate(player.x, player.y); ctx.fillStyle = "#000"; ctx.beginPath(); ctx.moveTo(-15, -10); ctx.quadraticCurveTo(-45, 0, -35, 30); ctx.lineTo(-10, 15); ctx.fill(); ctx.fillStyle = heroColor; ctx.strokeStyle = "#000"; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(-18, -22, 36, 44, 6); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#FF3B30"; ctx.beginPath(); ctx.moveTo(-10, -12); ctx.lineTo(10, -12); ctx.lineTo(0, 8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#000"; ctx.font = "bold 10px sans-serif"; ctx.fillText("A", -4, 0); const punchX = player.punchFrames > 0 ? 25 + player.punchFrames : 18; ctx.fillStyle = "#D0D0D0"; ctx.beginPath(); ctx.arc(punchX, -2, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#0A84FF"; ctx.fillRect(-14, 22, 12, 28); ctx.fillRect(2, 22, 12, 28); ctx.restore();
      enemiesRef.current.forEach((enemy) => { ctx.save(); ctx.translate(enemy.x, enemy.y); ctx.fillStyle = "#111"; ctx.beginPath(); ctx.roundRect(-16, -20, 32, 36, 5); ctx.fill(); ctx.strokeStyle = "#000"; ctx.stroke(); ctx.fillStyle = "#FF3B30"; ctx.beginPath(); ctx.arc(0, -8, 8, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#2A5DB0"; ctx.fillRect(-13, 16, 11, 26); ctx.fillRect(2, 16, 11, 26); ctx.restore(); });
      ctx.fillStyle = "rgba(0,0,0,.85)"; ctx.fillRect(0, 560, WIDTH, 80); ctx.fillStyle = "#FF3B30"; ctx.font = "bold 10px monospace"; ctx.fillText("VELOCITY", 20, 580); ctx.fillStyle = "#FFF"; ctx.font = "bold 28px monospace"; ctx.fillText(`${Math.abs(Math.round(player.vx * 15))} KM/H`, 20, 610); ctx.fillStyle = "#0A84FF"; ctx.font = "bold 10px monospace"; ctx.fillText("SCORE", 220, 580); ctx.fillStyle = "#FFF"; ctx.font = "bold 24px monospace"; ctx.fillText(`${scoreRef.current}`, 220, 610);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [heroColor, playing, pulse]);

  return <main className="mx-auto flex min-h-[78vh] w-full max-w-5xl select-none flex-col items-center gap-2 bg-[#FFF8DC] p-2 touch-none sm:p-4">
    <header className="flex w-full max-w-[380px] items-center justify-between rounded-[12px] border-[3px] border-black bg-black p-2 shadow-[4px_4px_0_black]"><span className="text-[11px] font-black tracking-widest text-white">PACINCAR SKY BRAWL · {score}</span><label className="flex items-center gap-2 text-[8px] font-bold text-white">HERO COLOR <input aria-label="Hero color" type="color" value={heroColor} onChange={(event) => setHeroColor(event.target.value)} className="h-7 w-7 rounded-full border-2 border-white" /></label></header>
    <section className="relative overflow-hidden rounded-[20px] border-[4px] border-black shadow-[8px_8px_0_black]"><canvas ref={canvasRef} className="block h-[640px] w-[360px] max-h-[70vh] max-w-[90vw] bg-sky-200" aria-label="PacinCar Sky Brawl game canvas" />{!playing && <div className="absolute inset-0 flex items-center justify-center bg-black/60 p-4"><div className="max-w-[280px] rounded-[20px] border-[4px] border-black bg-white p-5 text-center shadow-[6px_6px_0_black]"><div className="text-[42px]">🦸‍♂️💥🦸‍♀️</div><h1 className="mt-2 text-[22px] font-black leading-5">{gameOver ? "DOWNED!" : "SKY BRAWL"}</h1><p className="mt-2 text-[10px] font-bold opacity-60">Move with arrows or the controls below. Punch with Space or PUNCH. Survive the skyline assault.</p>{gameOver && <div className="mt-2 text-[14px] font-black">SCORE: {score}</div>}<button type="button" onClick={startGame} className="mt-3 w-full rounded-full border-2 border-black bg-black py-3 font-black text-white active:translate-y-[2px]">▶ {gameOver ? "FIGHT AGAIN" : "LAUNCH"}</button></div></div>}</section>
    <div className="grid w-full max-w-[380px] grid-cols-4 gap-2"><button type="button" {...hold("left")} className="h-12 rounded-[14px] border-[3px] border-black bg-white text-xl shadow-[3px_3px_0_black]" aria-label="Move left">◀</button><button type="button" {...hold("right")} className="h-12 rounded-[14px] border-[3px] border-black bg-white text-xl shadow-[3px_3px_0_black]" aria-label="Move right">▶</button><button type="button" onPointerDown={() => setInput("punch", true)} onPointerUp={() => setInput("punch", false)} className="h-12 rounded-[14px] border-[3px] border-black bg-[#FFEB3B] text-[12px] font-black shadow-[3px_3px_0_black]">PUNCH 👊</button><button type="button" onClick={() => setPlaying(false)} className="h-12 rounded-[14px] border-[3px] border-black bg-black text-[10px] font-black text-white shadow-[3px_3px_0_black]">QUIT</button></div>
  </main>;
}

export { PacinCar };
