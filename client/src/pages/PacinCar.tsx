import React, { useEffect, useRef, useState } from "react";
import { useHaptics } from "@/contexts/HapticsContext";

type ViewState = "locked" | "dashboard" | "active_drive";
type Controls = { left: boolean; right: boolean; gas: boolean; brake: boolean };

export const PACINCAR_PIN_KEY = "pacincar_pin";

export default function PacinCar() {
  const { vibrate } = useHaptics();
  const [view, setView] = useState<ViewState>("dashboard");
  const [pin, setPin] = useState("");
  const [savedPin, setSavedPin] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const stored = window.localStorage.getItem(PACINCAR_PIN_KEY);
    if (stored) {
      setSavedPin(stored);
      setView("locked");
    }
  }, []);

  const handleUnlock = (value: string) => {
    if (value && value === savedPin) {
      setView("dashboard");
      setPin("");
      setMessage("SECURITY CLEAR");
      vibrate("complete");
    } else {
      setMessage("ERR: INVALID PIN");
      vibrate("errorBuzz");
    }
  };

  const updateSecurity = () => {
    const next = pin.trim();
    if (next) window.localStorage.setItem(PACINCAR_PIN_KEY, next);
    else window.localStorage.removeItem(PACINCAR_PIN_KEY);
    setSavedPin(next || null);
    setPin("");
    setMessage(next ? "SECURITY UPDATED" : "LOCK REMOVED");
    vibrate("lightTap");
  };

  if (view === "locked") {
    return (
      <main className="mx-auto flex min-h-[75vh] w-full max-w-3xl items-center justify-center rounded-3xl border-2 border-red-500 bg-[#070e22] p-6 text-center font-mono text-white shadow-2xl">
        <div className="w-full max-w-xs">
          <div className="mx-auto mb-6 grid h-20 w-20 place-items-center rounded-full border-2 border-red-500 bg-red-500/10 text-4xl">🏎️</div>
          <h1 className="text-2xl font-black text-red-500 [text-shadow:1px_1px_0_#000]">PACINCAR SECURED</h1>
          <p className="mt-2 text-[10px] uppercase tracking-widest text-slate-400">Operator authorization required</p>
          <input type="password" inputMode="numeric" value={pin} onChange={(event) => setPin(event.target.value)} onKeyDown={(event) => event.key === "Enter" && handleUnlock(pin)} placeholder="PIN" aria-label="PacinCar PIN" className="mt-6 w-full rounded-xl border border-white/20 bg-black/50 px-6 py-4 text-center text-2xl tracking-[0.5em] text-red-400 outline-none focus:border-red-500" />
          {message && <p role="status" className="mt-3 text-xs font-bold text-red-300">{message}</p>}
          <button type="button" onClick={() => handleUnlock(pin)} className="mt-4 w-full rounded-xl bg-red-500 py-4 font-black uppercase text-black transition active:scale-95">Ignite Engine</button>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-[75vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border-2 border-red-500 bg-[#070e22] p-4 font-mono text-white shadow-[0_0_30px_rgba(239,68,68,.2)] sm:p-5">
      <header className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/40 p-3">
        <div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl border border-red-500/30 bg-black text-xl">🏁</div><div><h1 className="font-black leading-none text-red-500 [text-shadow:1px_1px_0_#000]">PacinCar</h1><p className="text-[10px] uppercase tracking-widest text-white/60">Pursuit Simulator</p></div></div>
        {view === "dashboard" ? <div className="flex gap-2"><input type="password" inputMode="numeric" placeholder="Set PIN" aria-label="Set PacinCar PIN" value={pin} onChange={(event) => setPin(event.target.value)} className="w-24 rounded border border-white/20 bg-black/50 px-3 py-1.5 text-xs outline-none focus:border-red-500" /><button type="button" onClick={updateSecurity} className="rounded bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase">Update</button></div> : <button type="button" onClick={() => setView("dashboard")} className="rounded-lg border border-red-500/50 bg-red-500/20 px-4 py-2 text-[10px] font-bold uppercase text-red-400">Abort</button>}
      </header>
      {message && <p role="status" className="mb-3 text-center text-[10px] font-bold uppercase tracking-widest text-red-300">{message}</p>}
      {view === "dashboard" && <div className="flex flex-1 items-center justify-center"><div className="w-full max-w-md rounded-2xl border border-white/10 bg-black/50 p-8 text-center"><div className="mb-6 text-6xl">🛣️</div><h2 className="text-2xl font-black uppercase">Evasive Maneuvers</h2><p className="mt-2 mb-8 text-sm text-white/50">Pseudo-3D pursuit matrix optimized for operator touchscreens.</p><button type="button" onClick={() => { vibrate("heavyTap"); setView("active_drive"); }} className="w-full rounded-xl bg-red-500 py-4 text-xl font-black uppercase tracking-widest text-black shadow-[0_0_20px_rgba(239,68,68,.3)] transition active:scale-95">Launch Vehicle</button></div></div>}
      {view === "active_drive" && <PursuitEngine vibrate={vibrate} />}
    </main>
  );
}

function PursuitEngine({ vibrate }: { vibrate: (pattern?: "tap" | "progress" | "complete" | "error" | "pop" | "lightTap" | "heavyTap" | "bounce" | "drum" | "wallHit" | "goal" | "fencingHit" | "errorBuzz" | "calmPulse") => void }) {
  const [hud, setHud] = useState({ speed: 0, dist: 0 });
  const fieldRef = useRef<HTMLDivElement>(null);
  const refs = useRef({ speed: 0, x: 0, dist: 0, keys: {} as Record<string, boolean>, ctrl: { left: false, right: false, gas: false, brake: false } as Controls, hitCooldown: 0 });

  useEffect(() => {
    const kd = (event: KeyboardEvent) => { refs.current.keys[event.code] = true; };
    const ku = (event: KeyboardEvent) => { refs.current.keys[event.code] = false; };
    window.addEventListener("keydown", kd); window.addEventListener("keyup", ku);
    let frame = 0;
    let lastHud = 0;
    const loop = (time: number) => {
      const r = refs.current;
      const gas = r.keys.ArrowUp || r.keys.KeyW || r.ctrl.gas;
      const brake = r.keys.ArrowDown || r.keys.KeyS || r.ctrl.brake;
      const left = r.keys.ArrowLeft || r.keys.KeyA || r.ctrl.left;
      const right = r.keys.ArrowRight || r.keys.KeyD || r.ctrl.right;
      if (gas) r.speed = Math.min(r.speed + 1.5, 200);
      else if (brake) r.speed = Math.max(r.speed - 3, 0);
      else r.speed = Math.max(r.speed - 0.5, 0);
      if (r.speed > 0) {
        const turn = (r.speed / 200) * 1.2;
        if (left) r.x = Math.max(r.x - turn, -45);
        if (right) r.x = Math.min(r.x + turn, 45);
        if ((r.x <= -44 || r.x >= 44) && time - r.hitCooldown > 300) {
          vibrate("wallHit");
          r.hitCooldown = time;
        }
      }
      r.dist += r.speed * 0.01;
      if (time - lastHud > 100) {
        setHud({ speed: Math.floor(r.speed), dist: r.dist });
        fieldRef.current?.style.setProperty("--car-x", `${r.x}%`);
        fieldRef.current?.style.setProperty("--road-speed", r.speed > 5 ? `${Math.max(0.15, 2 - r.speed / 100)}s` : "0s");
        lastHud = time;
      }
      frame = window.requestAnimationFrame(loop);
    };
    frame = window.requestAnimationFrame(loop);
    return () => { window.cancelAnimationFrame(frame); window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku); };
  }, [vibrate]);

  const setControl = (key: keyof Controls, value: boolean) => { refs.current.ctrl[key] = value; };
  const holdProps = (key: keyof Controls) => ({ onPointerDown: () => setControl(key, true), onPointerUp: () => setControl(key, false), onPointerCancel: () => setControl(key, false), onPointerLeave: () => setControl(key, false) });

  return <div ref={fieldRef} className="relative flex min-h-[520px] flex-1 flex-col overflow-hidden rounded-xl border border-white/10 bg-[#1e293b] [--car-x:0%] [--road-speed:0s]"><div className="relative flex-1 overflow-hidden bg-gradient-to-b from-[#0f172a] to-[#1e3a8a]"><div className="absolute top-1/4 h-[2px] w-full bg-[#38bdf8] shadow-[0_0_10px_#38bdf8]" /><div className="absolute bottom-0 h-3/4 w-full overflow-hidden [perspective:100px]"><div className="absolute bottom-[-50%] left-[-50%] h-[200%] w-[200%] border-x-4 border-[#38bdf8] bg-[#111827] [transform:rotateX(75deg)] [transform-origin:top_center]"><div className="animate-road absolute bottom-0 left-1/2 top-0 w-[3%] -translate-x-1/2 border-l-4 border-dashed border-white/50" /></div></div><div className="absolute bottom-8 left-1/2 z-20 flex h-16 w-24 -translate-x-1/2 translate-x-[var(--car-x)] items-end justify-center rounded-t-xl border-t-4 border-red-500 bg-black p-2"><span className="text-[8px] font-black tracking-widest text-red-500">OP-1</span></div></div><style>{`@keyframes scrollRoad{0%{background-position:0 0}100%{background-position:0 100vh}}.animate-road{animation:scrollRoad var(--road-speed) linear infinite}`}</style><div className="h-40 border-t-2 border-red-500 bg-black p-4"><div className="flex justify-between px-4"><div><span className="text-[10px] font-bold uppercase tracking-widest text-red-500">Velocity</span><div className="font-mono text-3xl font-black">{hud.speed} <span className="text-sm opacity-50">KM/H</span></div></div><div className="text-right"><span className="text-[10px] font-bold uppercase tracking-widest text-sky-400">Distance</span><div className="font-mono text-xl font-black">{(hud.dist / 100).toFixed(2)} KM</div></div></div><div className="mt-4 flex justify-between gap-4"><div className="flex gap-2"><button type="button" {...holdProps("left")} className="h-12 w-16 rounded-lg border border-white/20 bg-white/5 text-xl active:bg-white/20">⬅️</button><button type="button" {...holdProps("right")} className="h-12 w-16 rounded-lg border border-white/20 bg-white/5 text-xl active:bg-white/20">➡️</button></div><div className="flex gap-2"><button type="button" {...holdProps("brake")} className="h-12 w-20 rounded-lg border border-red-500/50 bg-red-500/10 text-xs font-black text-red-500 active:bg-red-500/30">BRAKE</button><button type="button" {...holdProps("gas")} className="h-12 w-24 rounded-lg bg-red-500 font-black text-black active:scale-95">GAS</button></div></div></div></div>;
}

export { PursuitEngine };
