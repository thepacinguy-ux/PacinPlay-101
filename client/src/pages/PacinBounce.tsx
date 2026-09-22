import React, { useEffect, useRef, useState } from "react";
import { useHaptics } from "@/contexts/HapticsContext";

export type BouncePoint = { x: number; y: number };
export const PACIN_BOUNCE_MAX_BUMPERS = 6;
export function clampBounceBumper(point: BouncePoint, width: number, height: number): BouncePoint { return { x: Math.max(22, Math.min(width - 22, point.x)), y: Math.max(22, Math.min(height - 22, point.y)) }; }

export default function PacinBounce() {
  const { vibrate } = useHaptics();
  const [field, setField] = useState({ width: 320, height: 420 });
  const [bumpers, setBumpers] = useState<BouncePoint[]>([{ x: 160, y: 360 }]);
  const [score, setScore] = useState(0);
  const [misses, setMisses] = useState(0);
  const [ball, setBall] = useState({ x: 160, y: 70 });
  const fieldRef = useRef<HTMLDivElement>(null);
  const ballRef = useRef({ x: 160, y: 70, vx: 2.2, vy: 2.8 });
  const bumpersRef = useRef(bumpers);

  useEffect(() => { bumpersRef.current = bumpers; }, [bumpers]);
  useEffect(() => {
    const resize = () => { const rect = fieldRef.current?.getBoundingClientRect(); if (rect) setField({ width: rect.width, height: rect.height }); };
    resize(); window.addEventListener("resize", resize); return () => window.removeEventListener("resize", resize);
  }, []);
  useEffect(() => {
    const timer = window.setInterval(() => {
      const next = ballRef.current; next.x += next.vx; next.y += next.vy;
      if (next.x < 10 || next.x > field.width - 10) { next.vx *= -1; next.x = Math.max(10, Math.min(field.width - 10, next.x)); }
      if (next.y < 10) { next.vy *= -1; next.y = 10; }
      if (next.y > field.height - 10) { next.x = field.width / 2; next.y = 70; next.vx = (Math.random() > .5 ? 1 : -1) * 2.2; next.vy = 2.8; setMisses(value => value + 1); vibrate("wallHit"); }
      bumpersRef.current.forEach((bumper) => { const dx = next.x - bumper.x; const dy = next.y - bumper.y; const distance = Math.hypot(dx, dy); if (distance < 38) { const safe = Math.max(distance, 1); next.vx = dx / safe * 3.2; next.vy = dy / safe * 3.2; setScore(value => value + 1); vibrate("bounce"); } });
      setBall({ x: next.x, y: next.y });
    }, 16);
    return () => window.clearInterval(timer);
  }, [field.height, field.width, vibrate]);
  const placeBumper = (event: React.PointerEvent<HTMLDivElement>) => { const rect = event.currentTarget.getBoundingClientRect(); const point = clampBounceBumper({ x: event.clientX - rect.left, y: event.clientY - rect.top }, rect.width, rect.height); setBumpers(value => value.length >= PACIN_BOUNCE_MAX_BUMPERS ? [...value.slice(1), point] : [...value, point]); vibrate("lightTap"); };
  const reset = () => { setBumpers([{ x: field.width / 2, y: field.height - 60 }]); setScore(0); setMisses(0); ballRef.current = { x: field.width / 2, y: 70, vx: 2.2, vy: 2.8 }; setBall({ x: field.width / 2, y: 70 }); vibrate("progress"); };

  return <main className="mx-auto flex min-h-[75vh] w-full max-w-3xl flex-col rounded-3xl border-2 border-orange-400 bg-[#070e22] p-4 font-mono text-white shadow-2xl sm:p-6"><header><h1 className="text-xl font-black text-white [text-shadow:1px_1px_0_#000]">PacinBounce // ANGLE PROTOCOL</h1><p className="mt-1 text-[10px] uppercase tracking-widest text-cyan-300">score {score} · misses {misses} · tap to place bumpers ({bumpers.length}/{PACIN_BOUNCE_MAX_BUMPERS})</p></header><div ref={fieldRef} onPointerDown={placeBumper} className="relative mx-auto mt-5 h-[min(62vh,420px)] w-full max-w-xl touch-none overflow-hidden rounded-2xl border-2 border-[#1a2747] bg-[#0e1830] shadow-[inset_0_0_35px_rgba(0,217,255,.08)]"><div className="absolute inset-0 opacity-20" style={{ backgroundImage: "linear-gradient(#00d9ff 1px,transparent 1px),linear-gradient(90deg,#00d9ff 1px,transparent 1px)", backgroundSize: "40px 40px" }} />{bumpers.map((bumper, index) => <div key={`${index}-${bumper.x}-${bumper.y}`} className="absolute z-10 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-cyan-300 bg-[#1a2747] text-xl text-cyan-300 shadow-[0_0_14px_rgba(0,217,255,.35)]" style={{ left: bumper.x, top: bumper.y }}>◉</div>)}<div className="absolute z-20 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#7cffb2] shadow-[0_0_18px_#7cffb2]" style={{ left: ball.x, top: ball.y }} /></div><button type="button" onClick={reset} className="mx-auto mt-4 rounded-xl border border-pink-400 bg-[#1a2747] px-5 py-3 text-xs font-black tracking-widest text-pink-300">RESET FIELD</button></main>;
}
