import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, Heart, RotateCcw } from "lucide-react";
import { useLocation } from "wouter";
import { PACINHOPPER_LOGO } from "@/const";
import { useHaptics } from "@/contexts/HapticsContext";

type Lane = { type: "safe" | "river" | "road" | "start"; dir: number; speed: number; objects: { x: number; width: number }[] };
const GRID_W = 7; const GRID_H = 11;
const baseLanes: Lane[] = [
  { type: "safe", dir: 0, speed: 0, objects: [] },
  { type: "river", dir: 1, speed: .5, objects: [{ x: 0, width: 2 }, { x: 4, width: 2 }] },
  { type: "river", dir: -1, speed: .6, objects: [{ x: 1, width: 3 }, { x: 5, width: 1 }] },
  { type: "river", dir: 1, speed: .5, objects: [{ x: 2, width: 2 }] },
  { type: "safe", dir: 0, speed: 0, objects: [] },
  { type: "road", dir: -1, speed: .6, objects: [{ x: 0, width: 1 }, { x: 3, width: 1 }] },
  { type: "road", dir: 1, speed: .7, objects: [{ x: 2, width: 1 }, { x: 5, width: 1 }] },
  { type: "road", dir: -1, speed: .65, objects: [{ x: 1, width: 1 }, { x: 4, width: 1 }] },
  { type: "safe", dir: 0, speed: 0, objects: [] }, { type: "safe", dir: 0, speed: 0, objects: [] }, { type: "start", dir: 0, speed: 0, objects: [] },
];
const freshLanes = (level: number) => baseLanes.map((lane) => ({ ...lane, speed: lane.speed ? lane.speed + level * .12 : 0, objects: lane.objects.map((object) => ({ ...object })) }));

export default function PacinHopper() {
  const [, navigate] = useLocation(); const { vibrate } = useHaptics();
  const [pos, setPos] = useState({ x: 3, y: 0 }); const [level, setLevel] = useState(1); const [score, setScore] = useState(0); const [lives, setLives] = useState(3); const [lanes, setLanes] = useState(() => freshLanes(1)); const [cooldown, setCooldown] = useState(false);
  const resetRun = useCallback(() => { setPos({ x: 3, y: 0 }); setLives(3); setScore(0); setLevel(1); setLanes(freshLanes(1)); setCooldown(false); vibrate("tap"); }, [vibrate]);
  const move = useCallback((dx: number, dy: number) => { vibrate("tap"); setPos((current) => ({ x: Math.max(0, Math.min(GRID_W - 1, current.x + dx)), y: Math.max(0, Math.min(GRID_H - 1, current.y + dy)) })); }, [vibrate]);
  useEffect(() => { const onKey = (event: KeyboardEvent) => { const keys: Record<string, [number, number]> = { ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }; const moveBy = keys[event.key]; if (moveBy) { event.preventDefault(); move(...moveBy); } }; window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey); }, [move]);
  useEffect(() => { const timer = window.setInterval(() => { setLanes((current) => current.map((lane) => ({ ...lane, objects: lane.objects.map((object) => ({ ...object, x: (object.x + lane.dir * lane.speed * .12 + GRID_W) % GRID_W })) }))); setPos((current) => { const row = GRID_H - 1 - current.y; const lane = lanes[row]; if (!lane || lane.type !== "river") return current; const riding = lane.objects.some((object) => Array.from({ length: object.width }, (_, index) => (Math.floor(object.x) + index) % GRID_W).includes(current.x)); return riding ? { ...current, x: (current.x + (lane.dir > 0 ? 1 : -1) + GRID_W) % GRID_W } : current; }); }, 120); return () => window.clearInterval(timer); }, [lanes]);
  useEffect(() => {
    if (cooldown) return; const row = GRID_H - 1 - pos.y; const lane = lanes[row]; if (!lane || lane.type === "safe" || lane.type === "start") return;
    const hit = lane.type === "road" ? lane.objects.some((object) => Math.floor(object.x) === pos.x) : !lane.objects.some((object) => Array.from({ length: object.width }, (_, index) => (Math.floor(object.x) + index) % GRID_W).includes(pos.x));
    if (hit) { setCooldown(true); setLives((current) => { const next = current - 1; if (next <= 0) { setScore(0); setLevel(1); setLanes(freshLanes(1)); return 3; } return next; }); setPos({ x: 3, y: 0 }); vibrate(lane.type === "river" ? "error" : "heavyTap"); window.setTimeout(() => setCooldown(false), 520); }
    if (pos.y >= GRID_H - 1) { setScore((current) => current + 100 * level); setLevel((current) => current + 1); setLanes(freshLanes(level + 1)); setPos({ x: 3, y: 0 }); vibrate("complete"); }
  }, [cooldown, lanes, level, pos, vibrate]);
  const rows = useMemo(() => lanes.map((lane, index) => ({ lane, index })), [lanes]);
  return <main className="pacin-hopper-page"><header className="pacin-mini-header"><button type="button" onClick={() => navigate("/")}><ArrowLeft size={16} /></button><img src={PACINHOPPER_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><div><strong>PacinHopper</strong><span>SCORE {score} · LEVEL {level} · <Heart size={11} fill="currentColor" /> {lives}</span></div><button type="button" onClick={resetRun} aria-label="Reset run"><RotateCcw size={15} /></button></header><section className="pacin-hopper-field" aria-label="PacinHopper crossing field">{rows.map(({ lane, index }) => <div className={`pacin-hopper-lane ${lane.type}`} key={index}>{lane.objects.map((object, objectIndex) => <div className="pacin-hopper-object" key={objectIndex} style={{ left: `${object.x / GRID_W * 100}%`, width: `${object.width / GRID_W * 100}%`, ...(lane.type === "road" ? { backgroundColor: ["#ff6600", "#ff0000", "#00ff88", "#4444ff", "#ffff00"][objectIndex % 5] } : {}) }}>{lane.type === "road" ? "🚚" : "🪵 WOOD LOG"}</div>)}</div>)}<div className="pacin-hopper-frog" style={{ left: `${pos.x / GRID_W * 100 + 3}%`, top: `${(GRID_H - 1 - pos.y) / GRID_H * 100 + 1}%` }}>🐸</div></section><div className="pacin-direction-pad"><span /><button onClick={() => move(0, 1)}>▲</button><span /><button onClick={() => move(-1, 0)}>◀</button><button onClick={() => move(0, -1)}>▼</button><button onClick={() => move(1, 0)}>▶</button></div><p className="pacin-mini-note">HOP SLOWED TRAFFIC + TRAVERSIBLE WOOD LOGS + COLORED VEHICLES · KEYBOARD OR TOUCH · HAPTICS ON IMPACT</p></main>;
}

export const PACIN_HOPPER_TRAFFIC_SPEEDS = baseLanes.filter((lane) => lane.type === "road").map((lane) => lane.speed);
