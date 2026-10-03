import { useMemo, useState } from "react";
import { ArrowLeft, CalendarDays, Coins, HeartPulse, Sprout, Sun, TreePine } from "lucide-react";
import { useLocation } from "wouter";
import { PACINGARDEN_LOGO } from "@/const";
import { useHaptics } from "@/contexts/HapticsContext";

type LocationId = "Suburb" | "Desert" | "Coastal" | "Forest" | "Wonderland";
type Seed = { id: string; name: string; emoji: string; days: number; water: number; harvest: number; value: number };
type Bed = { seed: string | null; growth: number; water: number; ready: boolean; emoji?: string };

const LOCATIONS: Record<LocationId, { bg: string; soil: string; accent: string; sky: string }> = {
  Suburb: { bg: "linear-gradient(180deg,#87CEEB,#E8F5C8)", soil: "#6B8E23", accent: "#FF8C42", sky: "☀️" },
  Desert: { bg: "linear-gradient(180deg,#FFD07A,#F4A460)", soil: "#C19A6B", accent: "#D2691E", sky: "🌵" },
  Coastal: { bg: "linear-gradient(180deg,#7FBFE0,#B0E0E6)", soil: "#D2B48C", accent: "#2DD4CF", sky: "🌊" },
  Forest: { bg: "linear-gradient(180deg,#2D5A27,#8FBC8F)", soil: "#3E2723", accent: "#66BB6A", sky: "🌲" },
  Wonderland: { bg: "linear-gradient(180deg,#FF9DE2,#9D7CFF,#7CF9FF)", soil: "#FF6EC7", accent: "#FFD700", sky: "🍄✨" },
};
const PAVERS = [
  ["interlock", "Interlocking", "🧱", "Drainage + replaceable", "Labor intensive"], ["brick", "Brick", "🧱", "Timeless lifetime", "Slippery when wet"], ["asphalt", "Asphalt", "⬛", "Cheap driveway", "Hot + ugly"], ["concrete", "Stamped Concrete", "◻️", "Durable + stained", "Can crack"], ["gravel", "Gravel", "🪨", "Rustic + drainage", "Hard to walk"],
] as const;
const SEEDS: Seed[] = [
  { id: "tomato", name: "Tomato", emoji: "🍅", days: 6, water: 2, harvest: 5, value: 25 }, { id: "zucchini", name: "Zucchini", emoji: "🥒", days: 5, water: 2, harvest: 4, value: 20 }, { id: "pepper", name: "Pepper", emoji: "🫑", days: 7, water: 1, harvest: 6, value: 30 }, { id: "kale", name: "Kale", emoji: "🥬", days: 4, water: 2, harvest: 3, value: 15 }, { id: "basil", name: "Basil", emoji: "🌿", days: 3, water: 1, harvest: 8, value: 12 }, { id: "mint", name: "Mint", emoji: "🌱", days: 2, water: 3, harvest: 10, value: 10 }, { id: "strawberry", name: "Strawberry", emoji: "🍓", days: 6, water: 2, harvest: 4, value: 28 }, { id: "carrot", name: "Carrot", emoji: "🥕", days: 5, water: 1, harvest: 3, value: 18 },
];
const TASKS = [
  ["water", "Water", "💧", 10, "Check soil 1in dry? Water deep"], ["weed", "Weed", "🌾", 15, "Pull weeds + mulch 2–3in"], ["prune", "Prune", "✂️", 20, "Layer tall back, short front"], ["mulch", "Mulch", "🍂", 15, "Retain moisture, suppress weeds"], ["harvest", "Harvest", "🧺", 25, "Pick when ripe; herbs top-down"],
] as const;

export const PACIN_GARDEN_SEEDS = SEEDS;

export default function PacinGarden() {
  const [, navigate] = useLocation();
  const { vibrate } = useHaptics();
  const [location, setLocation] = useState<LocationId>("Suburb");
  const [paver, setPaver] = useState("interlock");
  const [beds, setBeds] = useState<Bed[]>(() => Array.from({ length: 6 }, () => ({ seed: null, growth: 0, water: 0, ready: false })));
  const [selectedSeed, setSelectedSeed] = useState("tomato");
  const [xp, setXp] = useState(0);
  const [day, setDay] = useState(1);
  const [coins, setCoins] = useState(120);
  const [log, setLog] = useState(["Welcome to PacinGarden! Design front, grow back."]);
  const theme = LOCATIONS[location];
  const selectedPaver = useMemo(() => PAVERS.find((entry) => entry[0] === paver) ?? PAVERS[0], [paver]);
  const addLog = (message: string) => setLog((current) => [`Day ${day}: ${message}`, ...current].slice(0, 6));

  const plant = (index: number) => {
    if (beds[index].seed || coins < 5) return;
    const seed = SEEDS.find((entry) => entry.id === selectedSeed) ?? SEEDS[0];
    setBeds((current) => current.map((bed, i) => i === index ? { seed: seed.id, growth: 0, water: seed.water, ready: false, emoji: seed.emoji } : bed));
    setCoins((current) => current - 5); addLog(`Planted ${seed.name} in bed ${index + 1} — raised bed drains better`); vibrate("tap");
  };
  const doTask = (taskId: string) => {
    vibrate(taskId === "harvest" ? "complete" : "progress");
    if (taskId === "water") { setBeds((current) => current.map((bed) => bed.seed ? { ...bed, water: bed.water + 1, growth: bed.growth + 0.5 } : bed)); setXp((current) => current + 10); addLog("Watered deep — roots happy"); }
    if (taskId === "weed") { setBeds((current) => current.map((bed) => bed.seed && Math.random() > 0.5 ? { ...bed, growth: bed.growth + 0.3 } : bed)); setXp((current) => current + 15); addLog("Weeded + mulched — weeds suppressed"); }
    if (taskId === "prune") { setXp((current) => current + 20); addLog("Pruned shrubs — layered tall back, short front"); }
    if (taskId === "mulch") { setXp((current) => current + 15); addLog("Mulched 2in — moisture retained"); }
    if (taskId === "harvest") { let total = 0; setBeds((current) => current.map((bed) => { if (!bed.ready || !bed.seed) return bed; total += (SEEDS.find((seed) => seed.id === bed.seed)?.value ?? 0); return { seed: null, growth: 0, water: 0, ready: false }; })); if (total) { setCoins((current) => current + total); setXp((current) => current + 25); addLog(`Harvested +$${total} coins! Basil & mint regrow`); } }
  };
  const nextDay = () => {
    setDay((current) => current + 1); vibrate("progress");
    setBeds((current) => current.map((bed) => { if (!bed.seed) return bed; const seed = SEEDS.find((entry) => entry.id === bed.seed); if (!seed) return bed; const growth = bed.growth + (bed.water > 0 ? 1 : 0.2) + (location === "Wonderland" ? 0.5 : 0); const water = Math.max(0, bed.water - 1); return growth >= seed.days ? { ...bed, growth: seed.days, water, ready: true } : { ...bed, growth, water }; }));
  };

  return <main className="pacin-garden-page" style={{ background: theme.bg }}>
    <header className="pacin-garden-header"><button type="button" className="pacin-garden-back" onClick={() => navigate("/")}><ArrowLeft size={16} /> Menu</button><img src={PACINGARDEN_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><div><h1>PacinGarden {theme.sky}</h1><p>DAY {day} · XP {xp} · <Coins size={11} /> ${coins} · {location.toUpperCase()}</p></div><button type="button" className="pacin-garden-next" onClick={nextDay}><Sun size={14} /> NEXT DAY</button></header>
    <div className="pacin-garden-locations">{(Object.keys(LOCATIONS) as LocationId[]).map((key) => <button type="button" key={key} onClick={() => { setLocation(key); vibrate("tap"); }} className={location === key ? "active" : ""}>{key === "Wonderland" ? "🍄 " : ""}{key}</button>)}</div>
    <section className="pacin-garden-card pacin-garden-front"><div className="pacin-garden-card-title"><b>🏡 FRONT YARD · Decorative + Shrubbery</b><span>{selectedPaver[1]}</span></div><div className="pacin-garden-yard" style={{ borderColor: theme.soil }}><div className="pacin-garden-path" data-paver={paver} />{["🌷", "🌳", "🌸"].map((emoji, index) => <span className="pacin-garden-plant" style={{ left: `${[20, 50, 75][index]}%`, top: `${[30, 20, 35][index]}%` }} key={emoji}>{emoji}</span>)}<small>Layer: tall back, short front · {location === "Wonderland" ? "Glow flowers ✨" : "Perennials + seasonal"}</small></div><div className="pacin-garden-pavers">{PAVERS.map((entry) => <button type="button" key={entry[0]} className={paver === entry[0] ? "active" : ""} onClick={() => { setPaver(entry[0]); vibrate("tap"); }}>{entry[2]} {entry[1]}</button>)}</div><small>{selectedPaver[3]} · {selectedPaver[4]}</small></section>
    <section className="pacin-garden-card pacin-garden-backyard"><h2><TreePine size={15} /> BACK YARD · Raised Bed Veg Garden</h2><div className="pacin-garden-seeds">{SEEDS.map((seed) => <button type="button" key={seed.id} className={selectedSeed === seed.id ? "active" : ""} onClick={() => { setSelectedSeed(seed.id); vibrate("tap"); }}>{seed.emoji} {seed.name}</button>)}</div><div className="pacin-garden-beds">{beds.map((bed, index) => { const seed = bed.seed ? SEEDS.find((entry) => entry.id === bed.seed) : null; return <button type="button" className={`pacin-garden-bed ${bed.ready ? "ready" : ""}`} key={index} onClick={() => plant(index)}>{!seed ? <span>➕</span> : <><strong>{bed.emoji}</strong><small>{bed.ready ? "READY!" : `${Math.floor(bed.growth)}/${seed.days}d`}</small><em>{"💧".repeat(bed.water)}</em></>}<label>BED {index + 1}</label></button>; })}</div><small>Raised beds = drainage + easy maintenance. Plant · Water · Harvest loop. Basil/mint regrow 8–10 times.</small></section>
    <section className="pacin-garden-tasks">{TASKS.map(([id, name, emoji, points, description]) => <button type="button" key={id} onClick={() => doTask(id)}><b>{emoji} {name} +{points}XP</b><small>{description}</small></button>)}</section>
    <section className="pacin-garden-log"><h2><HeartPulse size={14} /> CARE LOG + LANDSCAPE TIPS</h2>{log.map((entry, index) => <p key={`${entry}-${index}`}>• {entry}</p>)}<small>Interlock suits paths, brick gives classic edging, asphalt is practical for driveways, and gravel is rustic but needs replenishing. Native plants reduce work. {location === "Wonderland" && "Wonderland: candy pavers, talking shrubs, and glow tomatoes that giggle when ripe."}</small></section>
  </main>;
}
