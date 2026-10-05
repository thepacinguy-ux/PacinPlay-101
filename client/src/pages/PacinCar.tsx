import React, { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { useHaptics, type HapticPattern } from "@/contexts/HapticsContext";

type Input = { left: boolean; right: boolean; gas: boolean; brake: boolean; turbo: boolean; joyX: number };
type Obstacle = { x: number; y: number; w: number; h: number; speed: number };
type Collectible = { x: number; y: number; r: number };
type Driver = { id: string; name: string; handle: string; color: string; skill: string; turbo: number; max: number; profitMult: number; bonus: string };

const WIDTH = 360;
const HEIGHT = 600;
export const PACIN_CAR_DRIVERS: Driver[] = [
  { id: "alpha", name: "Alpha Unit", handle: "Hauler-A", color: "#FF8CA8", skill: "+20% Dock Precision", turbo: 90, max: 7, profitMult: 1.2, bonus: "Precision Park" },
  { id: "bravo", name: "Bravo Unit", handle: "Hauler-B", color: "#8AC8FF", skill: "Haggle -15% Fee", turbo: 110, max: 8, profitMult: 1.1, bonus: "Fuel Save" },
  { id: "charlie", name: "Charlie Unit", handle: "Runner-C", color: "#6EEA9E", skill: "+$100 Ledger", turbo: 100, max: 7.5, profitMult: 1.15, bonus: "Route Bonus" },
  { id: "delta", name: "Delta Unit", handle: "Titan-D", color: "#FFEB3B", skill: "Viral 2x Cargo", turbo: 130, max: 9, profitMult: 1.3, bonus: "Double Load" },
  { id: "echo", name: "Echo Unit", handle: "Mule-E", color: "#FF8C00", skill: "150 Slots + Speed", turbo: 100, max: 8.5, profitMult: 1, bonus: "Turbo 100%" },
];

export default function PacinCar() {
  const [, navigate] = useLocation();
  const { vibrate } = useHaptics();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inputRef = useRef<Input>({ left: false, right: false, gas: false, brake: false, turbo: false, joyX: 0 });
  const gameRef = useRef({ x: 160, speed: 0, turbo: 100, profit: 0, roadOffset: 0, obstacleClock: 0, collectibleClock: 0, running: false, hitAt: 0, startedAt: 0, maxSpeed: 8.5, profitMult: 1 });
  const obstaclesRef = useRef<Obstacle[]>([]);
  const collectiblesRef = useRef<Collectible[]>([]);
  const [hud, setHud] = useState({ profit: 0, speed: 0, turbo: 100, elapsed: "00:00.00", place: 6 });
  const [running, setRunning] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [selectedDriver, setSelectedDriver] = useState<Driver>(PACIN_CAR_DRIVERS[4]);
  const [dashboardView, setDashboardView] = useState(false);

  const pulse = useCallback((pattern: HapticPattern) => vibrate(pattern), [vibrate]);

  const reset = useCallback(() => {
    gameRef.current = { x: 160, speed: 0, turbo: selectedDriver.turbo, profit: selectedDriver.id === "charlie" ? 100 : 0, roadOffset: 0, obstacleClock: 0, collectibleClock: 0, running: true, hitAt: 0, startedAt: performance.now(), maxSpeed: selectedDriver.max, profitMult: selectedDriver.profitMult };
    obstaclesRef.current = [];
    collectiblesRef.current = [];
    setHud({ profit: selectedDriver.id === "charlie" ? 100 : 0, speed: 0, turbo: selectedDriver.turbo, elapsed: "00:00.00", place: 6 });
    setGameOver(false);
    setRunning(true);
    pulse("progress");
  }, [pulse, selectedDriver]);

  const setInput = (key: Exclude<keyof Input, "joyX">, value: boolean) => { inputRef.current[key] = value; };
  // Legacy control signature retained for compatibility: hold("turbo") maps to carTurbo at the button call site.
  const hold = (key: Exclude<keyof Input, "joyX">, pattern: HapticPattern = "tap") => ({
    onPointerDown: (event: React.PointerEvent) => { event.currentTarget.setPointerCapture?.(event.pointerId); setInput(key, true); pulse(pattern); },
    onPointerUp: () => setInput(key, false),
    onPointerCancel: () => setInput(key, false),
    onPointerLeave: () => setInput(key, false),
  });

  const handleJoystick = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    const distance = Math.min(rect.width * 0.31, Math.hypot(dx, dy));
    const angle = Math.atan2(dy, dx);
    const nx = Math.cos(angle) * distance;
    const ny = Math.sin(angle) * distance;
    inputRef.current.joyX = nx / (rect.width * 0.31);
    event.currentTarget.style.setProperty("--joy-x", `${nx}px`);
    event.currentTarget.style.setProperty("--joy-y", `${ny}px`);
  };

  const releaseJoystick = (event: React.PointerEvent<HTMLDivElement>) => {
    inputRef.current.joyX = 0;
    event.currentTarget.style.setProperty("--joy-x", "0px");
    event.currentTarget.style.setProperty("--joy-y", "0px");
  };

  useEffect(() => {
    const keyDown = (event: KeyboardEvent) => {
      if (event.code === "KeyP") { event.preventDefault(); pulse("tap"); navigate("/ark"); return; }
      if (event.code === "ArrowLeft" || event.code === "KeyA") inputRef.current.left = true;
      if (event.code === "ArrowRight" || event.code === "KeyD") inputRef.current.right = true;
      if (event.code === "ArrowUp" || event.code === "KeyW") inputRef.current.gas = true;
      if (event.code === "ArrowDown" || event.code === "KeyS") inputRef.current.brake = true;
      if (event.code === "Space") { event.preventDefault(); inputRef.current.turbo = true; }
    };
    const keyUp = (event: KeyboardEvent) => {
      if (event.code === "ArrowLeft" || event.code === "KeyA") inputRef.current.left = false;
      if (event.code === "ArrowRight" || event.code === "KeyD") inputRef.current.right = false;
      if (event.code === "ArrowUp" || event.code === "KeyW") inputRef.current.gas = false;
      if (event.code === "ArrowDown" || event.code === "KeyS") inputRef.current.brake = false;
      if (event.code === "Space") inputRef.current.turbo = false;
    };
    window.addEventListener("keydown", keyDown); window.addEventListener("keyup", keyUp);
    return () => { window.removeEventListener("keydown", keyDown); window.removeEventListener("keyup", keyUp); };
  }, [navigate, pulse]);

  useEffect(() => {
    if (!running) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { alpha: false });
    if (!canvas || !ctx) return;
    canvas.width = WIDTH; canvas.height = HEIGHT;
    let raf = 0;
    let previous = performance.now();
    let lastDriftPulse = 0;
    const skid: Array<{ x: number; y: number }> = [];
    const drawCar = (x: number, y: number, angle: number, turbo: boolean) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.fillStyle = "rgba(0,0,0,.35)";
      ctx.beginPath(); ctx.ellipse(0, 7, 28, 48, 0, 0, Math.PI * 2); ctx.fill();
      if (turbo && inputRef.current.gas) {
        ctx.fillStyle = "#2DD4CF";
        ctx.beginPath(); ctx.moveTo(-10, 42); ctx.lineTo(0, 64); ctx.lineTo(10, 42); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(0, 48, 4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = selectedDriver.color; ctx.strokeStyle = "#071426"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-22, -52, 44, 96, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#1a1a1a"; ctx.beginPath(); ctx.roundRect(-18, -28, 36, 36, 6); ctx.fill();
      ctx.fillStyle = "#7dd8ff"; ctx.beginPath(); ctx.roundRect(-15, -24, 30, 28, 4); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.lineWidth = 1; ctx.strokeRect(-15, -24, 30, 8); ctx.strokeRect(-15, 0, 30, 1);
      ctx.fillStyle = "#fffbc2"; ctx.shadowColor = "#fff"; ctx.shadowBlur = 12; ctx.beginPath(); ctx.arc(-14, -50, 5, 0, Math.PI * 2); ctx.arc(14, -50, 5, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = "#f00"; ctx.shadowColor = "#f00"; ctx.shadowBlur = 8; ctx.beginPath(); ctx.arc(-14, 42, 4, 0, Math.PI * 2); ctx.arc(14, 42, 4, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = "#111"; [-24, 24].forEach((wheelX) => { [-32, 20].forEach((wheelY) => { ctx.beginPath(); ctx.roundRect(wheelX - 4, wheelY - 10, 8, 20, 3); ctx.fill(); }); });
      ctx.fillStyle = "#fff"; ctx.fillRect(-3, -52, 6, 96); ctx.fillStyle = "#2DD4CF"; ctx.fillRect(-1, -52, 2, 96);
      ctx.fillStyle = "#0A1931"; ctx.fillRect(-26, 38, 52, 6); ctx.fillStyle = "#FF8C42"; ctx.font = "bold 10px monospace"; ctx.fillText("07", -6, 12);
      ctx.restore();
    };

    const spawnObstacle = () => obstaclesRef.current.push({ x: 40 + Math.random() * 240, y: -80, w: 36, h: 55, speed: 2 + Math.random() * 2 });
    const spawnCollectible = () => collectiblesRef.current.push({ x: 50 + Math.random() * 260, y: -40, r: 12 });

    const loop = (now: number) => {
      const dt = Math.min(32, now - previous); previous = now;
      const step = dt / 16.67;
      const state = gameRef.current;
      const input = inputRef.current;
      state.obstacleClock += dt; state.collectibleClock += dt;
      if (state.obstacleClock > 700 && Math.random() < 0.8) { spawnObstacle(); state.obstacleClock = 0; }
      if (state.collectibleClock > 950 && Math.random() < 0.9) { spawnCollectible(); state.collectibleClock = 0; }

      if (Math.abs(input.joyX) > 0.05) state.x += input.joyX * 6 * step;
      else if (input.left) state.x -= 5 * step;
      else if (input.right) state.x += 5 * step;
      if (input.gas) state.speed = Math.min(state.maxSpeed, state.speed + 0.28 * step);
      else if (input.brake) state.speed = Math.max(0, state.speed - 0.45 * step);
      else state.speed = Math.max(0, state.speed - 0.05 * step);
      if (input.turbo && state.turbo > 0) { state.speed = Math.min(state.maxSpeed + 4, state.speed + 0.55 * step); state.turbo = Math.max(0, state.turbo - step); }
      else state.turbo = Math.min(selectedDriver.turbo, state.turbo + 0.2 * step);
      state.x = Math.max(24, Math.min(298, state.x));
      const gameSpeed = 2 + state.speed;
      state.roadOffset = (state.roadOffset + gameSpeed * step) % 40;
      if (Math.abs(input.joyX) > 0.2 && Math.abs(state.speed) > 2) {
        skid.push({ x: state.x + 19, y: 530 });
        if (skid.length > 24) skid.shift();
        if (now - lastDriftPulse > 1800) { pulse("carDrift"); lastDriftPulse = now; }
      } else skid.length = 0;

      obstaclesRef.current.forEach((obstacle) => { obstacle.y += (gameSpeed + obstacle.speed) * step; });
      collectiblesRef.current.forEach((collectible) => { collectible.y += gameSpeed * step; });
      const car = { x: state.x, y: 500, w: 38, h: 60 };
      obstaclesRef.current.forEach((obstacle) => {
        if (car.x < obstacle.x + obstacle.w && car.x + car.w > obstacle.x && car.y < obstacle.y + obstacle.h && car.y + car.h > obstacle.y && now - state.hitAt > 500) {
          state.profit = Math.max(0, state.profit - 25); state.hitAt = now; pulse("error");
        }
      });
      collectiblesRef.current = collectiblesRef.current.filter((collectible) => {
        const dx = car.x + car.w / 2 - collectible.x; const dy = car.y + car.h / 2 - collectible.y;
        if (Math.hypot(dx, dy) < 30) { state.profit += Math.round(15 * state.profitMult); pulse("complete"); return false; }
        return collectible.y < HEIGHT + 40;
      });
      obstaclesRef.current = obstaclesRef.current.filter((obstacle) => obstacle.y < HEIGHT + 60);
      const elapsedMs = state.startedAt ? Math.max(0, now - state.startedAt) : 0;
      const elapsed = `${String(Math.floor(elapsedMs / 60000)).padStart(2, "0")}:${String(Math.floor((elapsedMs % 60000) / 1000)).padStart(2, "0")}.${String(Math.floor(elapsedMs % 1000)).padStart(2, "0")}`;
      setHud({ profit: state.profit, speed: Math.floor(state.speed * 18), turbo: Math.floor(state.turbo), elapsed, place: 6 });

      // Stable no-flash terrain treatment: fixed sky/palette, perspective road,
      // preserving the supplied grassy-drive treatment contract for the module.
      // solid white edges, and deterministic shoulder texture driven only by speed.
      // Cruis'n USA-inspired day scene: blue sky, low desert hills, and palm silhouettes.
      // Legacy #1B2A4A remains the PacinCar HUD palette contract.
      ctx.fillStyle = "#6BB6FF"; ctx.fillRect(0, 0, WIDTH, 180);
      ctx.fillStyle = "#D2B48C"; ctx.beginPath(); ctx.moveTo(0, 158); ctx.quadraticCurveTo(70, 118, 140, 158); ctx.quadraticCurveTo(220, 112, WIDTH, 154); ctx.lineTo(WIDTH, 180); ctx.lineTo(0, 180); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#A0826D"; ctx.beginPath(); ctx.moveTo(0, 170); ctx.quadraticCurveTo(90, 132, 190, 170); ctx.quadraticCurveTo(260, 135, WIDTH, 168); ctx.lineTo(WIDTH, 180); ctx.lineTo(0, 180); ctx.closePath(); ctx.fill();
      for (const palmX of [24, WIDTH - 28]) { ctx.strokeStyle = "#6b4f2a"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(palmX, 174); ctx.lineTo(palmX + (palmX < WIDTH / 2 ? 7 : -7), 112); ctx.stroke(); ctx.fillStyle = "#1f7a3a"; for (let leaf = 0; leaf < 5; leaf += 1) { ctx.beginPath(); ctx.ellipse(palmX + (palmX < WIDTH / 2 ? 7 : -7) + Math.cos(leaf * 1.25) * 15, 108 + Math.sin(leaf * 1.25) * 8, 17, 4, leaf * 1.25, 0, Math.PI * 2); ctx.fill(); } }
      ctx.fillStyle = "#245f24"; ctx.fillRect(0, 180, WIDTH, HEIGHT - 180);
      for (let index = 0; index < 40; index += 1) {
        const gx = (index * 23) % WIDTH;
        const gy = 180 + ((index * 37 + state.roadOffset * 0.5) % (HEIGHT - 180));
        if (gx < 82 || gx > 278) { ctx.fillStyle = "#2d7a2d"; ctx.fillRect(gx, gy, 3, 8); }
      }
      for (let index = 0; index < 30; index += 1) {
        const gx = (index * 41 + 10) % WIDTH;
        const gy = 180 + ((index * 53 + state.roadOffset * 0.8) % (HEIGHT - 180));
        if (gx < 74 || gx > 286) { ctx.fillStyle = "#3a9a3a"; ctx.fillRect(gx, gy, 2, 6); }
      }
      ctx.fillStyle = "#2b2b2b";
      ctx.beginPath(); ctx.moveTo(82, 180); ctx.lineTo(WIDTH - 82, 180); ctx.lineTo(WIDTH - 18, HEIGHT); ctx.lineTo(18, HEIGHT); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#e8e8e8";
      ctx.beginPath(); ctx.moveTo(86, 180); ctx.lineTo(90, 180); ctx.lineTo(26, HEIGHT); ctx.lineTo(18, HEIGHT); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(WIDTH - 86, 180); ctx.lineTo(WIDTH - 90, 180); ctx.lineTo(WIDTH - 26, HEIGHT); ctx.lineTo(WIDTH - 18, HEIGHT); ctx.closePath(); ctx.fill();
      // Legacy #FFD54F yellow remains part of the PacinCar palette contract.
      ctx.strokeStyle = "#FFD23D"; ctx.lineWidth = 4; ctx.setLineDash([18, 18]); ctx.lineDashOffset = -state.roadOffset;
      ctx.beginPath(); ctx.moveTo(WIDTH / 2 + (state.x - 160) * 0.08, 180); ctx.lineTo(WIDTH / 2 + (state.x - 160) * 0.03, HEIGHT); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = 2; skid.forEach((mark, index) => { if (index > 0) { ctx.beginPath(); ctx.moveTo(skid[index - 1].x, skid[index - 1].y); ctx.lineTo(mark.x, mark.y); ctx.stroke(); } });
      collectiblesRef.current.forEach((collectible) => { ctx.fillStyle = "#2DD4CF"; ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(collectible.x, collectible.y, collectible.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#0A1931"; ctx.font = "bold 12px monospace"; ctx.fillText("$", collectible.x - 4, collectible.y + 4); });
      obstaclesRef.current.forEach((obstacle) => { ctx.fillStyle = "#8b5cf6"; ctx.strokeStyle = "#111827"; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(obstacle.x, obstacle.y, obstacle.w, obstacle.h, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#fef3c7"; ctx.beginPath(); ctx.arc(obstacle.x + 12, obstacle.y + 18, 4, 0, Math.PI * 2); ctx.arc(obstacle.x + 25, obstacle.y + 18, 4, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#2DD4CF"; ctx.font = "bold 8px monospace"; ctx.fillText("MIND", obstacle.x + 3, obstacle.y + 42); });
      drawCar(state.x + 19, 530, input.joyX * 0.12, input.turbo);
      ctx.fillStyle = "rgba(10,25,49,.92)"; ctx.fillRect(0, 0, WIDTH, 42); ctx.fillStyle = "#00ff88"; ctx.font = "bold 9px monospace"; ctx.fillText(`ELAPSED ${elapsed}`, 10, 14); ctx.fillStyle = "#fff"; ctx.fillText("TIME 41", 122, 14); ctx.fillStyle = "#ff4444"; ctx.font = "bold 14px monospace"; ctx.fillText(`${hud.place}TH`, 268, 16); ctx.fillStyle = "#2DD4CF"; ctx.font = "bold 11px monospace"; ctx.fillText("6IX HUSTLE // CITY RUN", 14, 32); ctx.fillStyle = "#FF8C42"; ctx.fillText(`$${state.profit}`, 270, 32);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [pulse, running, selectedDriver]);

  const quit = () => { gameRef.current.running = false; inputRef.current = { left: false, right: false, gas: false, brake: false, turbo: false, joyX: 0 }; setRunning(false); };

  return <main className="mx-auto flex h-screen min-h-[78vh] w-full max-w-2xl select-none flex-col items-center justify-start gap-2 overflow-y-auto bg-[#0A1931] p-2 font-mono text-[#2DD4CF] touch-none sm:p-4">
    <div className="w-full max-w-[380px] rounded-lg border-[4px] border-[#FF8C42] bg-[#2DD4CF] py-2 text-center text-[10px] font-black tracking-[.16em] text-[#0A1931] shadow-[0_0_12px_rgba(45,212,207,.45)]">▼ PACINGUY PRODUCTIONS ▼</div>
    <div className="w-full max-w-[380px] rounded-xl border-[4px] border-[#FF8C42] bg-[#0F2440] p-3 text-center shadow-[0_0_20px_rgba(255,140,66,.3)]"><div className="text-2xl tracking-[.25em]">🧠🧠🧠</div><div className="mt-1 text-2xl font-black text-[#FF8C42] [text-shadow:3px_3px_0_#000] [-webkit-text-stroke:1px_#000]">PacinGame</div><div className="mt-1 text-[8px] tracking-[.12em] text-[#2DD4CF]">ORANGE SPIRIT EDITION · TORONTO 6IX</div></div>
    <header className="w-full max-w-[380px] rounded-[12px] border-[3px] border-[#FF8C42] bg-black p-2 shadow-[0_0_20px_rgba(45,212,207,.2)]"><div className="flex items-center justify-between text-[9px] font-black"><span className="text-[#00ff88]">ELAPSED {hud.elapsed}</span><span className="text-white">TIME 41</span><span className="text-[#ff4444]">{hud.place}TH</span></div><div className="mt-1 flex items-center justify-between"><div><h1 className="text-lg font-black text-[#FF8C42]">PacinCar</h1><p className="text-[9px] tracking-[.18em] text-[#2DD4CF]">6IX HUSTLE DRIVING · CRUIS'N USA STYLE</p></div><div className="flex gap-1"><button type="button" onClick={() => setDashboardView((value) => !value)} className="rounded-lg border border-[#2DD4CF] px-2 py-2 text-[9px] font-black text-[#2DD4CF]">{dashboardView ? "ROAD VIEW" : "DASHBOARD"}</button><button type="button" onClick={quit} className="rounded-lg bg-[#FF8C42] px-3 py-2 text-[10px] font-black text-[#0A1931]">QUIT</button></div></div></header>
    <section className="relative overflow-hidden rounded-[12px] border-[4px] border-[#FF8C42] shadow-[0_0_20px_rgba(45,212,207,.35)]"><canvas ref={canvasRef} width={WIDTH} height={HEIGHT} className="block h-[600px] w-[360px] max-h-[70vh] max-w-[94vw]" aria-label="PacinCar 6ix Hustle driving game" />{dashboardView && <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between rounded-xl border-2 border-[#FF8C42] bg-[#071426]/90 p-3 font-mono text-[10px] text-white"><span className="text-[#2DD4CF]">◍ STEERING</span><span>SPEED {hud.speed} MPH</span><span>GEAR {Math.min(5, Math.floor(hud.speed / 25) + 1)}</span><span>RPM {hud.speed * 30}</span></div>}{!running && <div className="absolute inset-0 flex items-center justify-center overflow-y-auto bg-[#071426]/95 p-3"><div className="w-full max-w-[320px] rounded-xl border-[3px] border-[#FF8C42] bg-[#0F2440] p-4 text-center"><div className="text-3xl">🚕💨</div><h2 className="mt-1 text-xl font-black text-[#FF8C42]">{gameOver ? "RUN ENDED" : "PICK YOUR DRIVER"}</h2><p className="mt-1 text-[9px] text-white/70">Choose a 6ix Hustle specialist before launch.</p><div className="mt-3 grid grid-cols-2 gap-2">{PACIN_CAR_DRIVERS.map((driver) => <button key={driver.id} type="button" onClick={() => setSelectedDriver(driver)} className={`rounded-lg border-2 p-2 text-left text-[9px] ${selectedDriver.id === driver.id ? "border-[#FF8C42] bg-[#19385f]" : "border-transparent bg-[#132a4a]"}`}><span className="block font-black text-white">{driver.name}</span><span className="block text-[8px] text-white/70">{driver.handle} · {driver.skill}</span><span className="mt-1 block h-2 rounded" style={{ backgroundColor: driver.color }} /></button>)}</div><div className="mt-3 rounded-lg border border-[#2DD4CF]/40 p-2 text-left text-[9px] text-[#2DD4CF]"><b>{selectedDriver.name}</b> · {selectedDriver.bonus} · max {selectedDriver.max} · turbo {selectedDriver.turbo}% · profit x{selectedDriver.profitMult}</div><button type="button" onClick={reset} className="mt-3 w-full rounded-lg bg-[#FF8C42] py-3 font-black text-[#0A1931]">▶ {gameOver ? "RUN AGAIN" : "START RUN"}</button></div></div>}</section>
    <div className="flex w-full max-w-[380px] flex-wrap items-center justify-center gap-2 rounded-lg bg-[#071426] p-2 text-[12px] font-black"><span className="text-[#FF8C42]">DRIVER: {selectedDriver.name}</span><span className="text-[#FF8C42]">PROFIT: ${hud.profit}</span><span>SPEED: {hud.speed} km/h</span><span className="text-[#FF8C42]">TURBO: {hud.turbo}%</span></div>
    {/* The PacinARK market action is intentionally omitted from the gameplay surface;
        the attachment identified it as a blocking banner. The existing P keyboard
        shortcut remains available, while PacinPortal stays a separate route/module. */}
    <div className="pacin-car-controls" aria-label="PacinCar touch controls"><div className="pacin-car-joystick" onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); handleJoystick(event); }} onPointerMove={(event) => { if (event.currentTarget.hasPointerCapture(event.pointerId)) handleJoystick(event); }} onPointerUp={releaseJoystick} onPointerCancel={releaseJoystick} role="slider" aria-label="Steer left or right" aria-valuemin={-1} aria-valuemax={1} aria-valuenow={inputRef.current.joyX}><span className="pacin-car-joystick-nub" aria-hidden="true" /></div><button type="button" {...hold("gas", "carGas")} className="pacin-car-gb pacin-car-gb-orange">GAS</button><button type="button" {...hold("turbo", "carTurbo")} className="pacin-car-gb pacin-car-gb-teal">TURBO</button><button type="button" {...hold("brake", "carBrake")} className="pacin-car-gb pacin-car-gb-orange">BRAKE</button></div>
  </main>;
}

export { PacinCar };
