import React, { useEffect, useRef, useState } from "react";
import { useHaptics } from "@/contexts/HapticsContext";

type Controls = { left: boolean; right: boolean; gas: boolean; brake: boolean };

export default function PacinCar() {
  const { vibrate } = useHaptics();
  const [hud, setHud] = useState({ speed: 0, dist: 2.35 });
  const refs = useRef({ speed: 0, x: 0, dist: 2.35, ctrl: { left: false, right: false, gas: false, brake: false } as Controls, keys: {} as Record<string, boolean>, hit: 0 });

  useEffect(() => {
    const kd = (event: KeyboardEvent) => { refs.current.keys[event.code] = true; };
    const ku = (event: KeyboardEvent) => { refs.current.keys[event.code] = false; };
    window.addEventListener("keydown", kd); window.addEventListener("keyup", ku);
    let last = 0;
    let anim = 0;
    const loop = (time: number) => {
      const r = refs.current;
      const gas = r.keys.ArrowUp || r.keys.KeyW || r.ctrl.gas;
      const brake = r.keys.ArrowDown || r.keys.KeyS || r.ctrl.brake;
      const left = r.keys.ArrowLeft || r.keys.KeyA || r.ctrl.left;
      const right = r.keys.ArrowRight || r.keys.KeyD || r.ctrl.right;
      if (gas) r.speed = Math.min(r.speed + 1.8, 200);
      else if (brake) r.speed = Math.max(r.speed - 4, 0);
      else r.speed = Math.max(r.speed - 0.6, 0);
      if (r.speed > 0) {
        const turn = (r.speed / 200) * 2.5;
        if (left) r.x = Math.max(r.x - turn, -42);
        if (right) r.x = Math.min(r.x + turn, 42);
        if ((r.x <= -40 || r.x >= 40) && time - r.hit > 250) { vibrate("wallHit"); r.hit = time; }
      }
      r.dist += r.speed * 0.001;
      if (time - last > 80) {
        setHud({ speed: Math.floor(r.speed), dist: r.dist });
        const car = document.getElementById("car");
        if (car) car.style.transform = `translateX(calc(-50% + ${r.x}%))`;
        const road = document.getElementById("road");
        if (road) road.style.setProperty("--speed", `${r.speed}`);
        last = time;
      }
      anim = window.requestAnimationFrame(loop);
    };
    anim = window.requestAnimationFrame(loop);
    return () => { window.cancelAnimationFrame(anim); window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku); };
  }, [vibrate]);

  const setControl = (key: keyof Controls, value: boolean) => { refs.current.ctrl[key] = value; };
  const holdProps = (key: keyof Controls) => ({ onPointerDown: () => setControl(key, true), onPointerUp: () => setControl(key, false), onPointerCancel: () => setControl(key, false), onPointerLeave: () => setControl(key, false) });

  return <main className="mx-auto flex min-h-[78vh] w-full max-w-5xl select-none flex-col bg-[#070e22] p-2 font-mono text-white touch-none sm:p-4">
    <header className="mb-3 flex items-center justify-between rounded-[20px] border border-red-500/30 bg-black/60 p-3"><div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-full border border-red-500/30 bg-black text-xl">🏁</div><div><h1 className="text-lg font-black leading-none text-red-500 [text-shadow:1px_1px_0_#000]">PacinCar</h1><p className="text-[10px] tracking-[0.2em] text-white/60">PURSUIT SIMULATOR</p></div></div><button type="button" onClick={() => window.history.back()} className="rounded-full border border-red-500/40 bg-red-500/20 px-5 py-2 text-xs font-black text-red-400">ABORT</button></header>
    <section className="relative flex min-h-[620px] flex-1 flex-col overflow-hidden rounded-[20px] border border-white/10 bg-[#0b1430]">
      <div className="relative h-[32%] w-full bg-gradient-to-b from-[#070e22] to-[#0b1a3a]"><div className="absolute bottom-0 h-[3px] w-full bg-[#00d9ff] shadow-[0_0_15px_#00d9ff]" /><div className="absolute bottom-6 right-1/3 h-2 w-2 rounded-full bg-[#00d9ff] shadow-[0_0_10px_#00d9ff]" /></div>
      <div className="relative flex-1 overflow-hidden bg-[#0b1a3a]"><div id="road" className="absolute inset-0"><div className="absolute bottom-0 left-1/2 h-full w-[85%] -translate-x-1/2 border-x-2 border-[#00d9ff]/50 bg-[#0f172a]" style={{ clipPath: "polygon(35% 0%, 65% 0%, 100% 100%, 0% 100%)" }}><div className="absolute left-1/2 top-0 h-full w-[6px] -translate-x-1/2 opacity-80" style={{ background: "repeating-linear-gradient(to bottom, white 0px, white 30px, transparent 30px, transparent 60px)", animation: `roadScroll ${Math.max(0.1, 0.8 - hud.speed / 250)}s linear infinite`, animationPlayState: hud.speed > 5 ? "running" : "paused" }} /><div className="absolute bottom-0 left-0 top-0 w-[14px] bg-red-500/60" /><div className="absolute bottom-0 right-0 top-0 w-[14px] bg-red-500/60" /></div><div className="absolute bottom-0 left-0 h-full w-[15%] bg-[#071022]" style={{ clipPath: "polygon(0 0, 100% 0, 60% 100%, 0 100%)" }} /><div className="absolute bottom-0 right-0 h-full w-[15%] bg-[#071022]" style={{ clipPath: "polygon(0 0, 100% 0, 100% 100%, 40% 100%)" }} /></div>
        <div id="car" className="absolute bottom-[28%] left-1/2 z-20 transition-transform duration-[80ms] ease-linear"><div className="relative -translate-x-1/2"><div className="absolute -bottom-2 left-1/2 h-3 w-20 -translate-x-1/2 rounded-[50%] bg-black/60 blur-[2px]" /><div className="relative flex h-[38px] w-[72px] flex-col items-center justify-end overflow-hidden rounded-t-[18px] rounded-b-[6px] border-t-4 border-red-500 bg-[#0a0a0a] pb-1 shadow-[0_4px_12px_rgba(0,0,0,.8)]"><div className="h-3 w-9 rounded-sm bg-sky-400/30" /><span className="text-[8px] font-black text-red-500">OP-1</span></div></div></div>
      </div>
      <style>{"@keyframes roadScroll{0%{background-position:0 0}100%{background-position:0 60px}}"}</style>
      <div className="h-40 border-t-2 border-red-500 bg-black p-4"><div className="flex justify-between px-4"><div><span className="text-[10px] font-bold uppercase tracking-widest text-red-500">Velocity</span><div className="font-mono text-3xl font-black">{hud.speed} <span className="text-sm opacity-50">KM/H</span></div></div><div className="text-right"><span className="text-[10px] font-bold uppercase tracking-widest text-sky-400">Distance</span><div className="font-mono text-xl font-black">{hud.dist.toFixed(2)} KM</div></div></div><div className="mt-4 flex justify-between gap-4"><div className="flex gap-2"><button type="button" {...holdProps("left")} aria-label="Steer left" className="h-12 w-16 rounded-lg border border-white/20 bg-white/5 text-xl active:bg-white/20">⬅️</button><button type="button" {...holdProps("right")} aria-label="Steer right" className="h-12 w-16 rounded-lg border border-white/20 bg-white/5 text-xl active:bg-white/20">➡️</button></div><div className="flex gap-2"><button type="button" {...holdProps("brake")} className="h-12 w-20 rounded-lg border border-red-500/50 bg-red-500/10 text-xs font-black text-red-500 active:bg-red-500/30">BRAKE</button><button type="button" {...holdProps("gas")} className="h-12 w-24 rounded-lg bg-red-500 font-black text-black active:scale-95">GAS</button></div></div></div>
    </section>
  </main>;
}

export { PacinCar };
