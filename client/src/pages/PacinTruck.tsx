import React, { useEffect, useRef, useState } from "react";
import { useHaptics } from "@/contexts/HapticsContext";

export const PACIN_TRUCK_DRIVERS = ["Kim-Daylynn", "Tiz-Woe is T", "Lauren-OhElle", "Amaya-MyMy", "Ry-RTPG"] as const;

export default function PacinTruck() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inputRef = useRef({ steer: 0, gas: false, brake: false, turbo: false });
  const { vibrate } = useHaptics();
  const [driver, setDriver] = useState<string | null>(null);
  const [stats, setStats] = useState({ distance: 0, cargo: 0 });

  useEffect(() => {
    if (!driver) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let frame = 0;
    let distance = 0;
    let cargo = 0;
    let x = 0.5;
    let speed = 0;
    let animation = 0;
    const resize = () => { const rect = canvas.getBoundingClientRect(); canvas.width = Math.max(280, rect.width * devicePixelRatio); canvas.height = Math.max(420, rect.height * devicePixelRatio); ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0); };
    resize(); window.addEventListener("resize", resize);
    const onKey = (event: KeyboardEvent) => { const key = event.key.toLowerCase(); if (key === "arrowleft" || key === "a") inputRef.current.steer = -1; if (key === "arrowright" || key === "d") inputRef.current.steer = 1; if (key === " ") inputRef.current.gas = true; if (key === "shift") inputRef.current.turbo = true; if (key === "b") inputRef.current.brake = true; };
    const onUp = (event: KeyboardEvent) => { const key = event.key.toLowerCase(); if (["arrowleft", "a", "arrowright", "d"].includes(key)) inputRef.current.steer = 0; if (key === " ") inputRef.current.gas = false; if (key === "shift") inputRef.current.turbo = false; if (key === "b") inputRef.current.brake = false; };
    window.addEventListener("keydown", onKey); window.addEventListener("keyup", onUp);
    const loop = () => {
      const input = inputRef.current;
      const rect = canvas.getBoundingClientRect();
      const w = rect.width, h = rect.height;
      speed += input.gas ? (input.turbo ? 0.08 : 0.045) : -0.025;
      if (input.brake) speed -= 0.09;
      speed = Math.max(0, Math.min(input.turbo ? 8 : 5, speed));
      x = Math.max(0.18, Math.min(0.82, x + input.steer * speed * 0.002));
      distance += speed * 0.15;
      if (Math.floor(distance / 120) > cargo) { cargo += 1; vibrate("progress"); }
      if (frame++ % 12 === 0) setStats({ distance: Math.floor(distance), cargo });
      ctx.fillStyle = "#0A1931"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#132a4a"; ctx.fillRect(w * 0.16, 0, w * 0.68, h);
      ctx.strokeStyle = "#FF8C42"; ctx.lineWidth = 3; ctx.setLineDash([16, 20]); ctx.lineDashOffset = -distance; ctx.beginPath(); ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = "#2DD4CF"; ctx.font = "12px monospace"; ctx.fillText(`PACINTRUCK // ${driver}`, 12, 22); ctx.fillText(`DIST ${Math.floor(distance)}  CARGO ${cargo}`, 12, 42);
      const cx = w * x, cy = h - 105; ctx.save(); ctx.translate(cx, cy); ctx.rotate(input.steer * 0.12); ctx.fillStyle = "#FF8C42"; ctx.fillRect(-24, -40, 48, 80); ctx.fillStyle = "#dfefff"; ctx.fillRect(-19, -30, 38, 20); ctx.fillStyle = "#0b1022"; ctx.fillRect(-31, -25, 8, 18); ctx.fillRect(23, -25, 8, 18); ctx.fillRect(-31, 14, 8, 18); ctx.fillRect(23, 14, 8, 18); ctx.restore();
      animation = requestAnimationFrame(loop);
    };
    loop();
    return () => { cancelAnimationFrame(animation); window.removeEventListener("resize", resize); window.removeEventListener("keydown", onKey); window.removeEventListener("keyup", onUp); };
  }, [driver, vibrate]);

  const hold = (key: keyof typeof inputRef.current, value: number | boolean) => (event: React.PointerEvent) => { event.preventDefault(); inputRef.current[key] = value as never; vibrate("lightTap"); };
  if (!driver) return <main className="mx-auto min-h-[75vh] w-full max-w-2xl rounded-3xl border-2 border-orange-400 bg-[#0A1931] p-5 font-mono text-white"><h1 className="text-2xl font-black text-orange-400">PacinTRUCK // DOCK MASTER</h1><p className="mt-2 text-xs text-cyan-300">Choose an operator before starting the cargo run.</p><div className="mt-5 grid gap-3 sm:grid-cols-2">{PACIN_TRUCK_DRIVERS.map((name) => <button key={name} type="button" onClick={() => { setDriver(name); vibrate("progress"); }} className="rounded-2xl border-2 border-[#2DD4CF] bg-[#132a4a] p-4 text-left"><b className="text-orange-300">{name}</b><span className="mt-1 block text-[10px] text-cyan-200">Select driver · start route</span></button>)}</div></main>;
  return <main className="mx-auto flex min-h-[75vh] w-full max-w-2xl flex-col rounded-3xl border-2 border-orange-400 bg-[#0A1931] p-3 font-mono text-white"><div className="flex items-center justify-between"><h1 className="text-lg font-black text-orange-400">PacinTRUCK</h1><button type="button" onClick={() => setDriver(null)} className="rounded-full border border-orange-400 px-3 py-1 text-xs text-orange-300">DRIVER</button></div><div className="mt-2 grid grid-cols-2 gap-2 text-[10px] text-cyan-200"><span>DIST {stats.distance}</span><span>CARGO {stats.cargo}</span></div><canvas ref={canvasRef} className="mt-3 h-[min(66vh,560px)] w-full rounded-2xl border-2 border-orange-400 bg-[#0A1931]" /><div className="mt-3 grid grid-cols-4 gap-2"><button type="button" onPointerDown={hold("steer", -1)} onPointerUp={hold("steer", 0)} className="rounded-xl bg-[#132a4a] p-3 text-xl">◀</button><button type="button" onPointerDown={hold("gas", true)} onPointerUp={hold("gas", false)} className="rounded-xl bg-orange-400 p-3 font-black text-[#0A1931]">GAS</button><button type="button" onPointerDown={hold("turbo", true)} onPointerUp={hold("turbo", false)} className="rounded-xl bg-cyan-300 p-3 font-black text-[#0A1931]">TURBO</button><button type="button" onPointerDown={hold("brake", true)} onPointerUp={hold("brake", false)} className="rounded-xl bg-[#132a4a] p-3 text-xs">BRAKE</button></div><div className="mt-2 grid grid-cols-2 gap-2"><button type="button" onPointerDown={hold("steer", 1)} onPointerUp={hold("steer", 0)} className="rounded-xl bg-[#132a4a] p-3 text-xl">▶</button><span className="rounded-xl border border-cyan-800 p-3 text-center text-[10px] text-cyan-300">ARROWS / A-D / SPACE / SHIFT</span></div></main>;
}

export function clampTruckSpeed(value: number, max: number) { return Math.max(0, Math.min(max, value)); }
