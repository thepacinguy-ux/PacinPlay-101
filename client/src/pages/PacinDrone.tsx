import { getBoundingClientRectSafe } from "@/lib/domMeasure";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useHaptics } from "@/contexts/HapticsContext";

type Environment = "field" | "park" | "course";
type CameraMode = "chase" | "fpv" | "top";
type Vec3 = { x: number; y: number; z: number };
type Ring = Vec3 & { collected: boolean };
type Obstacle = Vec3 & { radius: number; kind: "tree" | "gate" | "box" };

const ENVIRONMENTS: Record<Environment, { label: string; subtitle: string; color: string }> = {
  field: { label: "🌾 Open Field", subtitle: "Easy • Wide space • Learn controls", color: "#5aa64b" },
  park: { label: "🌳 Park", subtitle: "Medium • Trees • Paths • Benches", color: "#4a9a4a" },
  course: { label: "🏁 Obstacle Course", subtitle: "Hard • Rings • Gates • Poles", color: "#6b8e4a" },
};

function vec(x: number, y: number, z: number): Vec3 { return { x, y, z }; }
function distance(a: Vec3, b: Vec3) { return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z); }
function add(a: Vec3, b: Vec3): Vec3 { return { x: a.x + b.x, y: a.y + b.y, z: a.z + b.z }; }
function scale(a: Vec3, n: number): Vec3 { return { x: a.x * n, y: a.y * n, z: a.z * n }; }

export function clampDroneX(value: number) { return Math.max(0.1, Math.min(0.9, value)); }

function createWorld(environment: Environment): { rings: Ring[]; obstacles: Obstacle[] } {
  const ringPositions = environment === "course"
    ? [vec(0, 3.5, -12), vec(0, 5, -4), vec(-10, 4, 4), vec(10, 4, 4), vec(0, 6, 12)]
    : [vec(0, 4, -14), vec(10, 5, 0), vec(-10, 5, 2), vec(0, 6, 14), vec(14, 4, 12)];
  const rings: Ring[] = ringPositions.map((position) => ({ ...position, collected: false }));
  const obstacles: Obstacle[] = [];
  const tree = (x: number, z: number, radius = 2.5) => obstacles.push({ x, y: 2.2, z, radius, kind: "tree" });
  if (environment === "field") {
    tree(8, 12, 2.8); tree(-10, -12, 3); tree(18, -4, 2.4); tree(-18, 14, 2.5);
    obstacles.push({ x: 12, y: .5, z: -8, radius: 3, kind: "box" }, { x: -14, y: .6, z: 6, radius: 2.4, kind: "box" });
  } else if (environment === "park") {
    for (let i = -4; i < 5; i += 1) { tree(i * 7, -18, 2.8); tree(i * 7 + 3, 18, 2.6); }
    obstacles.push({ x: 6, y: .4, z: -6, radius: 2.2, kind: "box" }, { x: -6, y: .4, z: 8, radius: 2.2, kind: "box" });
  } else {
    [-8, 8].forEach((x) => [-8, 8].forEach((z) => obstacles.push({ x, y: 3, z, radius: 1.6, kind: "gate" })));
    [-20, -8, 4, 16].forEach((x) => tree(x, -22, 2.2));
    obstacles.push({ x: 0, y: .75, z: -16, radius: 3.8, kind: "box" }, { x: -16, y: .75, z: 0, radius: 3.8, kind: "box" }, { x: 16, y: .75, z: 0, radius: 3.8, kind: "box" });
  }
  return { rings, obstacles };
}

function formatBatteryTime(battery: number) {
  const minutes = Math.floor((battery / 100) * 12);
  const seconds = Math.floor((((battery / 100) * 12) % 1) * 60).toString().padStart(2, "0");
  return `~ ${minutes}:${seconds} left`;
}

function Stick({ label, onChange }: { label: string; onChange: (value: { x: number; y: number }) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const pointer = useRef<number | null>(null);
  const update = (event: React.PointerEvent<HTMLDivElement>) => {
    const node = ref.current; if (!node) return;
    const rect = getBoundingClientRectSafe(node);
    const max = rect.width * .36;
    const x = Math.max(-1, Math.min(1, (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)));
    const y = Math.max(-1, Math.min(1, (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)));
    const knob = node.querySelector<HTMLElement>(".pacin-drone-stick-knob");
    if (knob) knob.style.transform = `translate(calc(-50% + ${x * max}px), calc(-50% + ${y * max}px))`;
    onChange({ x, y });
  };
  const end = (event: React.PointerEvent<HTMLDivElement>) => {
    if (pointer.current !== event.pointerId) return;
    pointer.current = null;
    ref.current?.releasePointerCapture?.(event.pointerId);
    const knob = ref.current?.querySelector<HTMLElement>(".pacin-drone-stick-knob");
    if (knob) knob.style.transform = "translate(-50%,-50%)";
    onChange({ x: 0, y: 0 });
  };
  return <div ref={ref} className="pacin-drone-stick" onPointerDown={(event) => { pointer.current = event.pointerId; ref.current?.setPointerCapture(event.pointerId); update(event); }} onPointerMove={update} onPointerUp={end} onPointerCancel={end} aria-label={label} role="slider"><span>{label}</span><i className="pacin-drone-stick-knob" /></div>;
}

export default function PacinDrone() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef({ position: vec(0, .4, 0), velocity: vec(0, 0, 0), yaw: 0, flying: false, takingOff: false, battery: 100, score: 0, ringsCollected: 0, left: { x: 0, y: 0 }, right: { x: 0, y: 0 }, environment: "field" as Environment, camera: "chase" as CameraMode });
  const [environment, setEnvironment] = useState<Environment>("field");
  const [cameraMode, setCameraMode] = useState<CameraMode>("chase");
  const [showMenu, setShowMenu] = useState(true);
  const [score, setScore] = useState(0);
  const [ringsCollected, setRingsCollected] = useState(0);
  const [battery, setBattery] = useState(100);
  const [altitude, setAltitude] = useState(0.4);
  const [speed, setSpeed] = useState(0);
  const [warning, setWarning] = useState<"" | "caution" | "danger">("");
  const [ringsTotal, setRingsTotal] = useState(5);
  const worldRef = useRef(createWorld("field"));
  const { vibrate } = useHaptics();

  const rebuild = useCallback((nextEnvironment: Environment) => {
    worldRef.current = createWorld(nextEnvironment);
    stateRef.current.environment = nextEnvironment;
    stateRef.current.position = vec(0, .4, 0);
    stateRef.current.velocity = vec(0, 0, 0);
    stateRef.current.battery = 100;
    stateRef.current.score = 0;
    stateRef.current.ringsCollected = 0;
    stateRef.current.flying = false;
    stateRef.current.takingOff = false;
    setEnvironment(nextEnvironment); setScore(0); setRingsCollected(0); setBattery(100); setAltitude(.4); setSpeed(0); setWarning(""); setRingsTotal(worldRef.current.rings.length);
  }, []);

  const takeoff = useCallback(() => { stateRef.current.flying = true; stateRef.current.takingOff = true; setShowMenu(false); vibrate("droneLift"); }, [vibrate]);
  const land = useCallback(() => { stateRef.current.flying = false; stateRef.current.takingOff = false; }, []);
  const reset = useCallback(() => { rebuild(stateRef.current.environment); setShowMenu(false); }, [rebuild]);
  const returnHome = useCallback(() => { stateRef.current.position = vec(0, Math.max(.8, stateRef.current.position.y), 0); stateRef.current.velocity = vec(0, 0, 0); vibrate("droneBoost"); }, [vibrate]);

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    let raf = 0; let last = performance.now();
    const resize = () => { const dpr = Math.min(window.devicePixelRatio || 1, 2); const rect = getBoundingClientRectSafe(canvas); canvas.width = Math.max(280, rect.width * dpr); canvas.height = Math.max(420, rect.height * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    resize(); window.addEventListener("resize", resize);
    const keys = new Set<string>();
    const keyDown = (event: KeyboardEvent) => { keys.add(event.key.toLowerCase()); if (event.key === " ") { event.preventDefault(); stateRef.current.flying ? land() : takeoff(); } };
    const keyUp = (event: KeyboardEvent) => keys.delete(event.key.toLowerCase());
    window.addEventListener("keydown", keyDown); window.addEventListener("keyup", keyUp);
    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, .05); last = now; const state = stateRef.current; const rect = getBoundingClientRectSafe(canvas); const w = rect.width; const h = rect.height;
      const left = state.left; const right = state.right;
      let moveX = right.x + (keys.has("a") ? -1 : 0) + (keys.has("d") ? 1 : 0);
      let moveZ = right.y + (keys.has("w") ? -1 : 0) + (keys.has("s") ? 1 : 0);
      let up = -left.y + (keys.has("arrowup") ? 1 : 0) - (keys.has("arrowdown") ? 1 : 0);
      let yawInput = left.x + (keys.has("q") ? -1 : 0) + (keys.has("e") ? 1 : 0);
      if (state.flying) {
        const target = { x: moveX * 8, y: up * 4, z: moveZ * 8 };
        state.velocity.x += (target.x - state.velocity.x) * Math.min(1, dt * 4); state.velocity.y += (target.y - state.velocity.y) * Math.min(1, dt * 4); state.velocity.z += (target.z - state.velocity.z) * Math.min(1, dt * 4); state.yaw += yawInput * dt * 1.8;
        if (state.takingOff) { state.velocity.y = Math.max(state.velocity.y, 1.3); if (state.position.y >= 2.8) state.takingOff = false; }
        state.position.x = Math.max(-55, Math.min(55, state.position.x + state.velocity.x * dt)); state.position.y = Math.max(.4, Math.min(28, state.position.y + state.velocity.y * dt)); state.position.z = Math.max(-55, Math.min(55, state.position.z + state.velocity.z * dt)); state.battery = Math.max(0, state.battery - dt * .35);
      } else { state.velocity = scale(state.velocity, .9); state.position.y += (.4 - state.position.y) * Math.min(1, dt * 4); }
      const nearest = worldRef.current.obstacles.reduce((min, obstacle) => Math.min(min, distance(state.position, obstacle) - obstacle.radius), 999);
      setWarning(nearest < 4 ? "danger" : nearest < 8 ? "caution" : "");
      worldRef.current.rings.forEach((ring) => { if (!ring.collected && distance(state.position, ring) < 2) { ring.collected = true; state.ringsCollected += 1; state.score += 100; setRingsCollected(state.ringsCollected); setScore(state.score); vibrate("droneGrab"); } });
      setBattery(Math.round(state.battery)); setAltitude(state.position.y); setSpeed(Math.hypot(state.velocity.x, state.velocity.y, state.velocity.z));

      ctx.clearRect(0, 0, w, h); const sky = ctx.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, "#75bde7"); sky.addColorStop(.55, "#bddcaa"); sky.addColorStop(1, ENVIRONMENTS[state.environment].color); ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
      const horizon = h * .43; ctx.fillStyle = "#567f48"; ctx.fillRect(0, horizon, w, h - horizon); ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.lineWidth = 1;
      for (let i = -10; i <= 10; i += 1) { const x = w / 2 + i * w / 12; ctx.beginPath(); ctx.moveTo(w / 2, horizon); ctx.lineTo(x, h); ctx.stroke(); } for (let i = 0; i < 7; i += 1) { const y = horizon + Math.pow(i / 7, 1.7) * (h - horizon); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      const project = (point: Vec3) => { const rel = { x: point.x - state.position.x, y: point.y - state.position.y, z: point.z - state.position.z }; const cameraZ = state.camera === "top" ? 65 : state.camera === "fpv" ? 24 : 18; const depth = Math.max(2, rel.z + cameraZ); const scaleValue = Math.min(90, 420 / depth); return { x: w / 2 + rel.x * scaleValue, y: state.camera === "top" ? h / 2 + rel.z * 4 - rel.y * 5 : horizon - rel.y * scaleValue + rel.z * 1.5, size: Math.max(3, scaleValue) }; };
      worldRef.current.obstacles.forEach((obstacle) => { const p = project(obstacle); if (p.x < -100 || p.x > w + 100) return; ctx.fillStyle = obstacle.kind === "tree" ? "#176b3a" : obstacle.kind === "gate" ? "#ef4444" : "#dce7ef"; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (obstacle.kind === "tree" ? 1.8 : .8), 0, Math.PI * 2); ctx.fill(); if (obstacle.kind === "tree") { ctx.fillStyle = "#71431f"; ctx.fillRect(p.x - p.size * .25, p.y, p.size * .5, p.size * 2); } });
      worldRef.current.rings.forEach((ring) => { if (ring.collected) return; const p = project(ring); ctx.strokeStyle = "#facc15"; ctx.lineWidth = Math.max(2, p.size * .14); ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(10, p.size * .8), 0, Math.PI * 2); ctx.stroke(); });
      const droneX = state.camera === "fpv" ? w / 2 : w / 2 - state.velocity.x * 4; const droneY = state.camera === "top" ? h / 2 : horizon - state.position.y * 4; ctx.save(); ctx.translate(droneX, droneY); ctx.rotate(-state.velocity.x * .025); ctx.fillStyle = "#111827"; ctx.fillRect(-24, -8, 48, 16); ctx.fillStyle = "#22c55e"; ctx.fillRect(-7, -4, 14, 8); ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 3; [[-30, -18], [30, -18], [-30, 18], [30, 18]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.stroke(); }); ctx.restore();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); window.removeEventListener("keydown", keyDown); window.removeEventListener("keyup", keyUp); };
  }, [land, takeoff, vibrate]);

  const setLeft = (value: { x: number; y: number }) => { stateRef.current.left = value; };
  const setRight = (value: { x: number; y: number }) => { stateRef.current.right = value; };
  const selectedEnvironment = ENVIRONMENTS[environment];

  return <main className="pacin-drone-flight">
    <div className="pacin-drone-topbar"><span className="pacin-drone-pill">🚁 PacinDrone</span><label className="pacin-drone-pill">{selectedEnvironment.label}<select aria-label="Environment" value={environment} onChange={(event) => rebuild(event.target.value as Environment)}>{Object.entries(ENVIRONMENTS).map(([key, value]) => <option key={key} value={key}>{value.label}</option>)}</select></label><label className="pacin-drone-pill"><select aria-label="Camera" value={cameraMode} onChange={(event) => { const next = event.target.value as CameraMode; stateRef.current.camera = next; setCameraMode(next); }}>{<><option value="chase">Chase Cam</option><option value="fpv">FPV Cam</option><option value="top">Top Cam</option></>}</select></label><strong className="pacin-drone-score">⭐ {score}</strong></div>
    <canvas ref={canvasRef} className="pacin-drone-canvas" />
    <div className={`pacin-drone-warning ${warning}`}>{warning === "danger" ? "⚠️ OBSTACLE AHEAD — SLOW DOWN" : warning === "caution" ? "⚠️ CAUTION — OBSTACLE NEAR" : ""}</div>
    <div className="pacin-drone-hud pacin-drone-hud-left"><div><small>ALTITUDE</small><b>{altitude.toFixed(1)} m</b><span>{altitude < 1 ? "Ground level" : altitude < 5 ? "Low — watch trees" : altitude < 12 ? "Cruising" : "High — check wind"}</span></div><div><small>SPEED</small><b>{speed.toFixed(1)} m/s</b><span>{speed < .3 ? "Hovering" : speed < 4 ? "Slow — good control" : speed < 8 ? "Fast" : "Very fast — slow down"}</span></div><div><small>BATTERY</small><b>{battery}%</b><i><em style={{ width: `${battery}%` }} /></i><span>{formatBatteryTime(battery)}</span></div><div><small>SIGNAL</small><b>{speed < 8 ? "Excellent" : "Good"}</b><span>Local flight system</span></div></div>
    <div className="pacin-drone-hud pacin-drone-hud-right"><div><small>WIND</small><b>2.1 m/s</b><span>Light breeze</span></div><div><small>RINGS</small><b>{ringsCollected} / {ringsTotal}</b><span>Fly through gold rings</span></div></div>
    <div className="pacin-drone-controls"><Stick label="THROTTLE / YAW" onChange={setLeft} /><div className="pacin-drone-actions"><button type="button" className="active" onClick={takeoff}>🛫 Takeoff</button><button type="button" onClick={land}>🛬 Land</button><button type="button" onClick={returnHome}>🏠 RTH</button><button type="button" onClick={reset}>↺ Reset</button></div><Stick label="MOVE" onChange={setRight} /></div>
    {showMenu && <section className="pacin-drone-main-screen"><div className="pacin-drone-mark">🚁</div><h1>PacinDrone</h1><p>Practice flying safely. You are the operator. Learn distance, height, speed, and orientation before you fly a real drone.</p><div className="pacin-drone-mode-grid">{Object.entries(ENVIRONMENTS).map(([key, value]) => <button key={key} type="button" onClick={() => { rebuild(key as Environment); setShowMenu(false); window.setTimeout(takeoff, 300); }}><b>{value.label}</b><span>{value.subtitle}</span></button>)}<button type="button" onClick={() => { rebuild("field"); setShowMenu(false); }}><b>🎮 Free Fly</b><span>No score • Just explore</span></button></div><small>Keyboard: W / S forward / back · A / D left / right · ↑ / ↓ up / down · Q / E yaw · Space takeoff / land</small><small>Made with love by Ryan Glasgow aka Ry The PacinPlay aka Arrow Glasgow.</small></section>}
  </main>;
}
