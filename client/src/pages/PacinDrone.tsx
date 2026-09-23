import React, { useEffect, useRef, useState } from "react";
import { useHaptics } from "@/contexts/HapticsContext";

export default function PacinDrone() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const steerRef = useRef(0);
  const boostRef = useRef(0);
  const { vibrate } = useHaptics();
  const [score, setScore] = useState(0);
  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return; const ctx = canvas.getContext("2d"); if (!ctx) return;
    let raf = 0, x = 0.5, y = 80, scoreValue = 0, packages: { x: number; y: number }[] = [], frame = 0;
    const resize = () => { const rect = canvas.getBoundingClientRect(); canvas.width = Math.max(280, rect.width * devicePixelRatio); canvas.height = Math.max(420, rect.height * devicePixelRatio); ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0); }; resize(); window.addEventListener("resize", resize);
    const keyDown = (e: KeyboardEvent) => { if (["arrowleft", "a"].includes(e.key.toLowerCase())) steerRef.current = -1; if (["arrowright", "d"].includes(e.key.toLowerCase())) steerRef.current = 1; if (e.key === " ") boostRef.current = 1; };
    const keyUp = (e: KeyboardEvent) => { if (["arrowleft", "a", "arrowright", "d"].includes(e.key.toLowerCase())) steerRef.current = 0; if (e.key === " ") boostRef.current = 0; };
    window.addEventListener("keydown", keyDown); window.addEventListener("keyup", keyUp);
    const loop = () => { const rect = canvas.getBoundingClientRect(), w = rect.width, h = rect.height; x = Math.max(.1, Math.min(.9, x + steerRef.current * .012)); y += boostRef.current ? 3.5 : 1.5; if (y > h + 30) y = -20; if (Math.random() < .035) packages.push({ x: .1 + Math.random() * .8, y: -10 }); packages.forEach((p, i) => { p.y += 2.5; if (Math.abs(x * w - p.x * w) < 26 && Math.abs(y - p.y) < 26) { packages.splice(i, 1); scoreValue += 1; setScore(scoreValue); vibrate("goal"); } }); ctx.fillStyle = "#0A1931"; ctx.fillRect(0, 0, w, h); ctx.fillStyle = "#132a4a"; ctx.fillRect(w * .28, 0, w * .44, h); ctx.fillStyle = "#2DD4CF33"; ctx.fillRect(w * .28, h * .35, w * .44, 4); ctx.fillRect(w * .28, h * .7, w * .44, 4); ctx.fillStyle = "#fff"; ctx.font = "12px monospace"; ctx.fillText(`PACINDRONE // DELIVERED ${scoreValue}`, 12, 22); ctx.fillStyle = "#FFB26B"; packages.forEach(p => ctx.fillRect(p.x * w - 8, p.y - 8, 16, 16)); ctx.fillStyle = "#FF8C42"; ctx.beginPath(); ctx.arc(x * w, y, 16, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#2DD4CF"; ctx.lineWidth = 3; ctx.stroke(); if (frame++ % 10 === 0) setScore(scoreValue); raf = requestAnimationFrame(loop); }; loop(); return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); window.removeEventListener("keydown", keyDown); window.removeEventListener("keyup", keyUp); };
  }, [vibrate]);
  const steer = (value: number) => { steerRef.current = value; vibrate("lightTap"); };
  return <main className="mx-auto flex min-h-[75vh] w-full max-w-2xl flex-col rounded-3xl border-2 border-orange-400 bg-[#0A1931] p-3 font-mono text-white"><div className="flex items-center justify-between"><h1 className="text-lg font-black text-orange-400">PacinDRONE // SKY DROP</h1><span className="text-xs text-cyan-300">DELIVERED {score}</span></div><canvas ref={canvasRef} className="mt-3 h-[min(70vh,600px)] w-full rounded-2xl border-2 border-orange-400" /><div className="mt-3 grid grid-cols-4 gap-2"><button type="button" onPointerDown={() => steer(-1)} onPointerUp={() => steer(0)} className="rounded-xl bg-[#132a4a] p-3 text-xl">◀</button><button type="button" onPointerDown={() => { boostRef.current = 1; vibrate("progress"); }} onPointerUp={() => { boostRef.current = 0; }} className="rounded-xl bg-orange-400 p-3 font-black text-[#0A1931]">BOOST</button><button type="button" onClick={() => { boostRef.current = 1; window.setTimeout(() => { boostRef.current = 0; }, 450); vibrate("progress"); }} className="rounded-xl bg-cyan-300 p-3 font-black text-[#0A1931]">TURBO</button><button type="button" onPointerDown={() => steer(1)} onPointerUp={() => steer(0)} className="rounded-xl bg-[#132a4a] p-3 text-xl">▶</button></div><p className="mt-2 text-center text-[10px] text-cyan-300">ARROWS / A-D steer · SPACE boosts · catch the falling parcels</p></main>;
}

export function clampDroneX(value: number) { return Math.max(0.1, Math.min(0.9, value)); }
