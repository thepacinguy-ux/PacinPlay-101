import { getBoundingClientRectSafe } from "@/lib/domMeasure";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Gauge, Settings2, Trophy, Wrench } from "lucide-react";
import { useLocation } from "wouter";
import { PACINRC_LOGO } from "@/const";
import { useHaptics } from "@/contexts/HapticsContext";

type Part = { id: string; name: string; price: number; value: number; color?: string };
type PartGroup = "motors" | "escs" | "batteries" | "tires" | "shocks" | "bodies" | "chassis";

const PARTS: Record<PartGroup, Part[]> = {
  motors: [{ id: "stock", name: "Stock 540 Brushed", price: 0, value: 1 }, { id: "b3300", name: "Castle 3300KV Brushless", price: 450, value: 2.2 }, { id: "b4600", name: "Hobbywing 4600KV", price: 1200, value: 3.5 }],
  escs: [{ id: "stock", name: "Stock ESC", price: 0, value: 1 }, { id: "60a", name: "Smart 60A", price: 300, value: 1.6 }, { id: "xr10", name: "XR10 Pro 160A", price: 900, value: 2.4 }],
  batteries: [{ id: "nimh", name: "NiMH 7.2V", price: 0, value: 1 }, { id: "2s", name: "Venom LiPo 2S 5000mAh", price: 400, value: 1.8 }, { id: "3s", name: "Traxxas LiPo 3S 11.1V", price: 1100, value: 2.8 }],
  tires: [{ id: "street", name: "TT-02 Street Radial", price: 0, value: 1 }, { id: "bad", name: "Pro-Line Badlands", price: 300, value: 1.8 }, { id: "mt", name: "Tenacity MT", price: 700, value: 2.3 }],
  shocks: [{ id: "fric", name: "Friction Stock", price: 0, value: 1 }, { id: "oil", name: "Losi Oil Filled", price: 350, value: 1.6 }, { id: "big", name: "Big Bore Alum", price: 800, value: 2.2 }],
  bodies: [{ id: "tt02", name: "Tamiya TT-02 NSX", price: 0, value: 1, color: "#2DD4CF" }, { id: "22", name: "Losi 22 Buggy Spray Orange", price: 500, value: 1.2, color: "#FF8C42" }, { id: "trophy", name: "Tenacity Trophy Truck", price: 950, value: 1.5, color: "#FF4B6E" }],
  chassis: [{ id: "plastic", name: "Plastic Tub", price: 0, value: 1 }, { id: "alum", name: "7075 Alum", price: 700, value: 1.5 }, { id: "carbon", name: "Carbon 3K", price: 1800, value: 2.2 }],
};

const GROUP_LABELS: Record<PartGroup, string> = { motors: "Motor", escs: "ESC", batteries: "Battery", tires: "Tires", shocks: "Shocks", bodies: "Body", chassis: "Chassis" };
const GROUPS = Object.keys(PARTS) as PartGroup[];
type Build = Record<PartGroup, Part>;
const initialBuild = (): Build => Object.fromEntries(GROUPS.map((group) => [group, PARTS[group][0]])) as Build;

export default function PacinRC() {
  const [, navigate] = useLocation();
  const { vibrate } = useHaptics();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const damageRef = useRef(0);
  const joystickRef = useRef<HTMLDivElement>(null);
  const [funds, setFunds] = useState(800);
  const [build, setBuild] = useState<Build>(initialBuild);
  const [tab, setTab] = useState<"shop" | "race" | "tourney">("shop");
  const [message, setMessage] = useState("Configure your RC rig, then enter the track."); const [laps, setLaps] = useState(0); const [damage, setDamage] = useState(0); const [repairCost, setRepairCost] = useState(0);
  const inputRef = useRef({ steer: 0, gas: false, brake: false, turbo: false });

  const rating = useMemo(() => Math.round((build.motors.value * .9 + build.batteries.value * .7 + build.escs.value * .5 + build.chassis.value * .4 + build.tires.value * .3) * 18), [build]);
  const setInput = (key: "gas" | "brake" | "turbo", value: boolean) => { inputRef.current[key] = value; };

  const buyPart = (group: PartGroup, part: Part) => {
    const delta = part.price - build[group].price;
    if (delta > funds) { setMessage("Insufficient funds. Win a heat to finance the next upgrade."); vibrate("error"); return; }
    setFunds((value) => value - delta);
    setBuild((current) => ({ ...current, [group]: part }));
    setMessage(`${GROUP_LABELS[group]} installed: ${part.name}`);
    vibrate("tap");
  };

  useEffect(() => {
    if (tab === "shop") return;
    const canvas = canvasRef.current;
    const joystick = joystickRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !joystick) return;
    let raf = 0; let last = performance.now(); let distance = 0; let speed = 0; let finished = false;
    const obstacles = Array.from({ length: 7 }, (_, index) => ({ x: 70 + (index % 3) * 105, y: -index * 120 - 40, color: index % 2 ? "#FF4B6E" : "#2DD4CF" }));
    const resize = () => { canvas.width = Math.max(320, window.innerWidth); canvas.height = Math.max(420, window.innerHeight); };
    resize(); window.addEventListener("resize", resize);
    const handleJoystick = (event: PointerEvent) => {
      const rect = getBoundingClientRectSafe(joystick); const dx = event.clientX - (rect.left + rect.width / 2); const limit = rect.width * .32; const clamped = Math.max(-limit, Math.min(limit, dx));
      inputRef.current.steer = clamped / limit; joystick.style.setProperty("--joy-x", `${clamped}px`); vibrate("tap");
    };
    const releaseJoystick = () => { inputRef.current.steer = 0; joystick.style.setProperty("--joy-x", "0px"); };
    const pointerDown = (event: PointerEvent) => { joystick.setPointerCapture(event.pointerId); handleJoystick(event); };
    joystick.addEventListener("pointerdown", pointerDown); joystick.addEventListener("pointermove", handleJoystick); joystick.addEventListener("pointerup", releaseJoystick); joystick.addEventListener("pointercancel", releaseJoystick);
    const loop = (now: number) => {
      const step = Math.min(2, (now - last) / 16.67); last = now; const input = inputRef.current;
      if (!finished) { if (input.gas) speed += .28 * step; if (input.brake) speed -= .42 * step; if (input.turbo) speed += .45 * step; speed *= .985; speed = Math.max(0, Math.min(input.turbo ? rating / 8 + 8 : rating / 10 + 5, speed)); distance += speed * step; }
      const W = canvas.width; const H = canvas.height; ctx.fillStyle = "#081a31"; ctx.fillRect(0, 0, W, H); ctx.fillStyle = "#123454"; ctx.fillRect(0, 0, W, H * .52);
      for (let i = 0; i < 14; i++) { const y = (i * 70 + distance * (i % 2 ? .7 : .35)) % (H + 80) - 40; ctx.fillStyle = i % 3 ? "#1c4164" : "#24547a"; ctx.fillRect(i % 2 ? 6 : W - 48, y, 34, 22); }
      ctx.fillStyle = "#102640"; ctx.fillRect(W * .14, 0, W * .72, H); ctx.strokeStyle = "#FF8C4288"; ctx.lineWidth = 3; ctx.setLineDash([26, 28]); ctx.lineDashOffset = -distance; ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke(); ctx.setLineDash([]);
      obstacles.forEach((obstacle) => { const y = (obstacle.y + distance * 1.3) % (H + 120) - 60; ctx.fillStyle = obstacle.color; ctx.fillRect(W * .22 + obstacle.x % (W * .5), y, 28, 46); });
      const carX = W / 2 + input.steer * W * .25; const carY = H * .76;
      if (obstacles.some((obstacle) => { const y = (obstacle.y + distance * 1.3) % (H + 120) - 60; const x = W * .22 + obstacle.x % (W * .5); return y > carY - 55 && y < carY + 55 && x < carX + 25 && x + 28 > carX - 25; })) { setDamage((value) => { const next = Math.min(100, value + 10); damageRef.current = next; return next; }); setRepairCost((value) => value + 15); }
      ctx.save(); ctx.translate(carX, carY); ctx.rotate(input.steer * .12); ctx.fillStyle = damageRef.current > 70 ? "#ff0000" : damageRef.current > 30 ? "#ffaa00" : (build.bodies as Part & { color?: string }).color || "#2DD4CF"; ctx.roundRect(-25, -48, 50, 96, 10); ctx.fill(); ctx.fillStyle = "#111827"; ctx.roundRect(-19, -25, 38, 30, 5); ctx.fill(); ctx.fillStyle = "#7dd8ff"; ctx.fillRect(-14, -20, 28, 20); ctx.fillStyle = "#111"; ctx.fillRect(-30, -30, 8, 20); ctx.fillRect(22, -30, 8, 20); ctx.fillRect(-30, 18, 8, 20); ctx.fillRect(22, 18, 8, 20); if (input.turbo) { ctx.fillStyle = "#2DD4CF"; ctx.beginPath(); ctx.moveTo(-12, 48); ctx.lineTo(0, 75 + Math.random() * 12); ctx.lineTo(12, 48); ctx.fill(); } ctx.restore();
      ctx.fillStyle = "#fff"; ctx.font = "bold 15px monospace"; ctx.fillText(`${Math.floor(speed * 18)} KM/H`, 16, 30); ctx.fillStyle = "#FF8C42"; ctx.font = "11px monospace"; ctx.fillText(`${tab === "tourney" ? "TOURNAMENT" : "PRACTICE"} · ${Math.floor(distance)}M`, 16, 50);
      if (distance > (tab === "tourney" ? 2600 : 1600) && !finished) { finished = true; setLaps((value) => { const next = value + 1; return next >= 3 ? 0 : next; }); setFunds((value) => value + (tab === "tourney" ? 500 : 180)); setMessage(`${tab === "tourney" ? "Tournament heat" : "Practice run"} complete. Prize funds added.`); vibrate("complete"); }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); joystick.removeEventListener("pointerdown", pointerDown); joystick.removeEventListener("pointermove", handleJoystick); joystick.removeEventListener("pointerup", releaseJoystick); joystick.removeEventListener("pointercancel", releaseJoystick); };
  }, [tab, rating, build.bodies, vibrate]);

  return <main className="pacinrc-page">
    <header className="pacinrc-header"><button type="button" onClick={() => navigate("/")} aria-label="Return to hub"><ArrowLeft size={17} /></button><img src={PACINRC_LOGO} alt="PacinPlay" /><div><strong>PacinRC</strong><span>RADIO CONTROL ARCADE</span></div><b>${funds}</b></header>
    <p className="pacinrc-message" aria-live="polite">{message}</p>
    {tab === "shop" ? <section className="pacinrc-shop"><div className="pacinrc-build-card"><img src={PACINRC_LOGO} alt="PacinPlay" /><div><small>OPERATOR BUILD</small><h1>Build your rig.</h1><p>Upgrade the parts, tune the rating, then race for prize money.</p></div><strong><Gauge size={15} /> {rating}</strong></div>{GROUPS.map((group) => <div className="pacinrc-part-row" key={group}><div className="pacinrc-part-title"><Wrench size={14} /><b>{GROUP_LABELS[group]}</b></div>{PARTS[group].map((part) => <button type="button" key={part.id} className={build[group].id === part.id ? "selected" : ""} onClick={() => buyPart(group, part)}><span>{part.name}</span><small>{part.price === build[group].price ? "INSTALLED" : `$${part.price}`}</small></button>)}</div>)}<div className="pacinrc-actions"><button type="button" onClick={() => { setTab("race"); vibrate("progress"); }}>Practice Run</button><button type="button" onClick={() => { setTab("tourney"); vibrate("progress"); }}><Trophy size={15} /> Tournament</button></div></section> : <section className="pacinrc-track"><canvas ref={canvasRef} aria-label="PacinRC racing track" /><div className="pacinrc-track-title"><b>{tab === "tourney" ? "TOURNAMENT HEAT" : "PRACTICE RUN"} · LAPS {laps}/3 · DAMAGE {damage}% · COST ${repairCost}</b><button type="button" onClick={() => setTab("shop")}><Settings2 size={14} /> Garage</button><button type="button" onClick={() => { damageRef.current = 0; setDamage(0); setRepairCost(0); setLaps(0); setMessage("Rig repaired for $50."); }}>REPAIR $50</button></div><div className="pacinrc-controls"><div ref={joystickRef} className="pacinrc-joystick" aria-label="Steering joystick"><div /></div><div className="pacinrc-buttons"><button type="button" onPointerDown={() => setInput("gas", true)} onPointerUp={() => setInput("gas", false)} onPointerCancel={() => setInput("gas", false)}>GAS</button><button type="button" className="turbo" onPointerDown={() => { setInput("turbo", true); vibrate("heavyTap"); }} onPointerUp={() => setInput("turbo", false)} onPointerCancel={() => setInput("turbo", false)}>TURBO</button><button type="button" onPointerDown={() => setInput("brake", true)} onPointerUp={() => setInput("brake", false)} onPointerCancel={() => setInput("brake", false)}>BRAKE</button></div></div></section>}
  </main>;
}

export { PARTS, GROUPS };
