import { getBoundingClientRectSafe } from "@/lib/domMeasure";
import React, { useEffect, useRef, useState } from "react";
import { useHaptics } from "@/contexts/HapticsContext";

export const TRUCK_CONFIG = {
  drivers: [
    { id: "d1", call: "Alpha Unit", handle: "Hauler-A", color: "#2DD4CF", skill: "Dock Precision" },
    { id: "d2", call: "Bravo Unit", handle: "Hauler-B", color: "#FF8C42", skill: "Long Haul" },
    { id: "d3", call: "Charlie Unit", handle: "Runner-C", color: "#FFD54F", skill: "City Route" },
    { id: "d4", call: "Delta Unit", handle: "Titan-D", color: "#E94E9C", skill: "Heavy Load" },
    { id: "d5", call: "Echo Unit", handle: "Mule-E", color: "#8BC34A", skill: "Yard Ops" },
  ] as const,
  trucks: ["Pacin Hauler Alpha", "Pacin Hauler Bravo", "Pacin Longbox", "Pacin City Runner", "Pacin Titan Box"] as const,
  cleanName(rawName?: string) {
    if (!rawName) return "Hauler Unit";
    return rawName.replace(/[^a-zA-Z0-9\- ]/g, "").trim().slice(0, 18) || "Hauler Unit";
  },
} as const;

export const PACIN_TRUCK_DRIVERS = TRUCK_CONFIG.drivers.map((driver) => driver.call);

export const BRAND_FILTER = {
  patterns: [/freightliner/i, /peterbilt/i, /kenworth/i, /volvo/i, /scania/i, /mack/i, /ford/i, /chevy/i, /tesla/i, /isuzu/i, /hino/i],
  genericNames: ["Pacin Hauler Alpha", "Pacin Hauler Bravo", "Pacin Longbox", "Pacin City Runner", "Pacin Titan Box", "Pacin Ridge Hauler", "Pacin Yard Mule", "Pacin Green Hauler"],
  getGeneric(seed = "") {
    let hash = 0;
    for (let index = 0; index < seed.length; index += 1) hash = (hash * 31 + seed.charCodeAt(index)) % 8;
    return this.genericNames[hash];
  },
  clean(rawName?: string) {
    if (!rawName) return this.genericNames[0];
    if (this.patterns.some((pattern) => pattern.test(rawName))) return this.getGeneric(rawName);
    return rawName.replace(/[^a-zA-Z0-9 ]/g, "").trim().slice(0, 22) || this.genericNames[0];
  },
} as const;

export const PACIN_TRUCK_MODELS = [
  ...TRUCK_CONFIG.trucks,
].map((name) => BRAND_FILTER.clean(TRUCK_CONFIG.cleanName(name)));

export default function PacinTruck() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const joystickRef = useRef<HTMLDivElement>(null);
  const nubRef = useRef<HTMLDivElement>(null);
  const joystickPointer = useRef<number | null>(null);
  const inputRef = useRef({ steer: 0, gas: false, brake: false, turbo: false });
  const { vibrate } = useHaptics();
  const [driver, setDriver] = useState<string | null>(null);
  const [stats, setStats] = useState({ distance: 0, cargo: 0 });
  const selectedDriver = TRUCK_CONFIG.drivers.find((candidate) => candidate.call === driver) ?? null;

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
    const resize = () => { const rect = getBoundingClientRectSafe(canvas); canvas.width = Math.max(280, rect.width * devicePixelRatio); canvas.height = Math.max(420, rect.height * devicePixelRatio); ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0); };
    resize(); window.addEventListener("resize", resize);
    const onKey = (event: KeyboardEvent) => { const key = event.key.toLowerCase(); if (key === "arrowleft" || key === "a") inputRef.current.steer = -1; if (key === "arrowright" || key === "d") inputRef.current.steer = 1; if (key === " ") inputRef.current.gas = true; if (key === "shift") inputRef.current.turbo = true; if (key === "b") inputRef.current.brake = true; };
    const onUp = (event: KeyboardEvent) => { const key = event.key.toLowerCase(); if (["arrowleft", "a", "arrowright", "d"].includes(key)) inputRef.current.steer = 0; if (key === " ") inputRef.current.gas = false; if (key === "shift") inputRef.current.turbo = false; if (key === "b") inputRef.current.brake = false; };
    window.addEventListener("keydown", onKey); window.addEventListener("keyup", onUp);
    const loop = () => {
      const input = inputRef.current;
      const rect = getBoundingClientRectSafe(canvas);
      const w = rect.width, h = rect.height;
      speed += input.gas ? (input.turbo ? 0.08 : 0.045) : -0.025;
      if (input.brake) speed -= 0.09;
      speed = Math.max(0, Math.min(input.turbo ? 8 : 5, speed));
      const nextX = x + input.steer * speed * 0.002;
      if (nextX < 0.18 || nextX > 0.82) { speed *= 0.7; vibrate("wallHit"); }
      else x = nextX;
      distance += speed * 0.15;
      if (Math.floor(distance / 120) > cargo) { cargo += 1; vibrate("truckDock"); }
      if (frame++ % 12 === 0) setStats({ distance: Math.floor(distance), cargo });
      ctx.fillStyle = "#0A1931"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#132a4a"; ctx.fillRect(w * 0.16, 0, w * 0.68, h);
      ctx.strokeStyle = "#FF8C42"; ctx.lineWidth = 3; ctx.setLineDash([16, 20]); ctx.lineDashOffset = -distance; ctx.beginPath(); ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = "#2DD4CF"; ctx.font = "12px monospace"; const model = PACIN_TRUCK_MODELS[PACIN_TRUCK_DRIVERS.indexOf(driver as (typeof TRUCK_CONFIG.drivers)[number]["call"]) % PACIN_TRUCK_MODELS.length]; ctx.fillText(`PACINTRUCK // ${BRAND_FILTER.clean(model)}`, 12, 22); ctx.fillText(`DIST ${Math.floor(distance)}  CARGO ${cargo}`, 12, 42);
      const cx = w * x, cy = h - 105; ctx.save(); ctx.translate(cx, cy); ctx.rotate(input.steer * 0.12); ctx.fillStyle = "#FF8C42"; ctx.fillRect(-24, -40, 48, 80); ctx.fillStyle = "#dfefff"; ctx.fillRect(-19, -30, 38, 20); ctx.fillStyle = "#0b1022"; ctx.fillRect(-31, -25, 8, 18); ctx.fillRect(23, -25, 8, 18); ctx.fillRect(-31, 14, 8, 18); ctx.fillRect(23, 14, 8, 18); ctx.restore();
      animation = requestAnimationFrame(loop);
    };
    loop();
    return () => { cancelAnimationFrame(animation); window.removeEventListener("resize", resize); window.removeEventListener("keydown", onKey); window.removeEventListener("keyup", onUp); };
  }, [driver, vibrate]);

  const moveJoystick = (event: React.PointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    const joystick = joystickRef.current;
    const nub = nubRef.current;
    if (!joystick || !nub) return;
    if (joystickPointer.current === null) {
      joystickPointer.current = event.pointerId;
      joystick.setPointerCapture(event.pointerId);
    }
    const rect = getBoundingClientRectSafe(joystick);
    let dx = event.clientX - (rect.left + rect.width / 2);
    let dy = event.clientY - (rect.top + rect.height / 2);
    const radius = Math.min(32, rect.width * 0.36);
    const distance = Math.hypot(dx, dy);
    if (distance > radius) { dx = (dx / distance) * radius; dy = (dy / distance) * radius; }
    nub.style.transform = `translate(${dx}px, ${dy}px)`;
    inputRef.current.steer = dx / radius;
    inputRef.current.gas = dy < -10;
    inputRef.current.brake = dy > 14;
  };
  const resetJoystick = (event: React.PointerEvent<HTMLDivElement>) => {
    if (joystickPointer.current !== event.pointerId) return;
    if (joystickRef.current?.hasPointerCapture(event.pointerId)) joystickRef.current.releasePointerCapture(event.pointerId);
    joystickPointer.current = null;
    if (nubRef.current) nubRef.current.style.transform = "translate(0, 0)";
    inputRef.current.steer = 0;
    inputRef.current.gas = false;
    inputRef.current.brake = false;
  };
  const hold = (key: keyof typeof inputRef.current, value: number | boolean, pattern: "lightTap" | "truckGas" | "truckBrake" | "truckTurbo" = "lightTap") => (event: React.PointerEvent) => { event.preventDefault(); inputRef.current[key] = value as never; vibrate(pattern); };
  if (!driver) return <main className="mx-auto min-h-[75vh] w-full max-w-2xl rounded-3xl border-2 border-orange-400 bg-[#081121] p-5 font-mono text-white"><h1 className="text-2xl font-black text-orange-400">PacinTRUCK // DOCK MASTER</h1><p className="mt-2 text-xs text-cyan-300">Choose an operator before starting the cargo run.</p><div className="mt-5 grid gap-3 sm:grid-cols-2">{TRUCK_CONFIG.drivers.map((candidate, index) => <button key={candidate.id} type="button" onClick={() => { setDriver(candidate.call); vibrate("progress"); }} className={`rounded-2xl border-2 p-4 text-left ${driver === candidate.call ? "border-[#FF8C42] bg-[#12264B]" : "border-[#2DD4CF] bg-[#0F223D]"}`}><b className="text-lg text-orange-300">{candidate.call}</b><span className="mt-1 block text-[10px] text-cyan-200">{candidate.handle} · {candidate.skill} · {TRUCK_CONFIG.cleanName(TRUCK_CONFIG.trucks[index])}</span><span className="mt-1 block text-[10px] text-cyan-200">Select driver · start route</span>{driver === candidate.call && <span className="mt-2 inline-block rounded-lg bg-[#FF8C42] px-2 py-1 text-[9px] font-black text-black">READY TO DISPATCH</span>}</button>)}</div><div className="mt-4 rounded-xl bg-black p-3 text-[9px] text-slate-400"><b className="text-orange-400">FIX APPLIED:</b><span className="mt-1 block">Personal labels and real vehicle brands are excluded from the dispatch roster.</span></div></main>;
  return <main className="mx-auto flex min-h-[75vh] w-full max-w-2xl flex-col rounded-3xl border-2 border-orange-400 bg-[#0A1931] p-3 font-mono text-white"><div className="flex items-center justify-between"><div><h1 className="text-lg font-black text-orange-400">PacinTRUCK</h1><p className="text-[10px] text-cyan-200">{selectedDriver?.call} · {selectedDriver?.handle} · {selectedDriver?.skill}</p></div><button type="button" onClick={() => setDriver(null)} className="rounded-full border border-orange-400 px-3 py-1 text-xs text-orange-300">DRIVER</button></div><div className="mt-2 grid grid-cols-2 gap-2 text-[10px] text-cyan-200"><span>DIST {stats.distance}</span><span>CARGO {stats.cargo}</span></div><canvas ref={canvasRef} className="mt-3 h-[min(66vh,560px)] w-full touch-none rounded-2xl border-2 border-orange-400 bg-[#0A1931]" /><div className="pacin-car-controls mt-3"><div ref={joystickRef} className="pacin-car-joystick" onPointerDown={moveJoystick} onPointerMove={moveJoystick} onPointerUp={resetJoystick} onPointerCancel={resetJoystick} aria-label="Truck steering joystick"><div ref={nubRef} className="pacin-car-joystick-nub" /></div><div className="grid grid-cols-3 gap-2"><button type="button" onPointerDown={hold("gas", true, "truckGas")} onPointerUp={hold("gas", false)} className="pacin-car-gb pacin-car-gb-orange">GAS</button><button type="button" onPointerDown={hold("turbo", true, "truckTurbo")} onPointerUp={hold("turbo", false)} className="pacin-car-gb pacin-car-gb-teal">TURBO</button><button type="button" onPointerDown={hold("brake", true, "truckBrake")} onPointerUp={hold("brake", false)} className="pacin-car-gb pacin-car-gb-orange">BRAKE</button></div></div><p className="text-center text-[10px] text-cyan-300">Joystick: up gas · down brake · left/right steer</p></main>;
}

export function clampTruckSpeed(value: number, max: number) { return Math.max(0, Math.min(max, value)); }
