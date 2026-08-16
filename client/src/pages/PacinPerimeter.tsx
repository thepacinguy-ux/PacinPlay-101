import { useMemo, useState } from "react";
import { ArrowLeft, Crosshair, RotateCcw, Radar } from "lucide-react";
import { useLocation } from "wouter";
import ProductionCredit from "@/components/ProductionCredit";
import { getPerimeterHardwareCells } from "@shared/miniGames";

const LOGO = "/manus-storage/pacinperimeter-logo_43d0db4f.jpg";
const GRID_SIZE = 10;
const SHIPS = [
  { name: "Master Command Center", size: 5 },
  { name: "6-Panel Solar Array", size: 4 },
  { name: "Sony Full-Frame Camera", size: 3 },
  { name: "DJ Moving Head Light", size: 3 },
  { name: "RC Tamiya Car", size: 2 },
];

type Shot = "Fog" | "Miss" | "Hit";

export default function PacinPerimeter() {
  const [, navigate] = useLocation();
  const hardware = useMemo(() => getPerimeterHardwareCells(), []);
  const [shots, setShots] = useState<Shot[]>(() => Array(100).fill("Fog"));
  const [hits, setHits] = useState(0);
  const [message, setMessage] = useState("Select a fogged coordinate to execute a kinetic strike.");

  const executeCoordinates = (index: number) => {
    if (shots[index] !== "Fog" || hits === 17) return;
    const next = [...shots];
    const isHit = hardware.has(index);
    next[index] = isHit ? "Hit" : "Miss";
    setShots(next);
    if (isHit) {
      const nextHits = hits + 1;
      setHits(nextHits);
      setMessage(nextHits === 17 ? "All enemy hardware neutralized. Perimeter secured." : `Kinetic strike confirmed at coordinate ${index + 1}.`);
    } else setMessage(`Strike failed at coordinate ${index + 1}. Lost in the sludge.`);
  };

  const reset = () => {
    setShots(Array(100).fill("Fog"));
    setHits(0);
    setMessage("Select a fogged coordinate to execute a kinetic strike.");
  };

  return (
    <main className="mini-game-shell pacin-perimeter-shell">
      <header className="mini-game-topbar"><button type="button" className="mini-back-btn" onClick={() => navigate("/")}><ArrowLeft size={17} /> PacinGame</button><img className="mini-game-logo" src={LOGO} alt="PacinPerimeter" /><span className="mini-game-badge">OFFLINE READY</span></header>
      <section className="mini-game-hero"><span className="mini-game-kicker"><Radar size={15} /> MODULE 6 · FOG OF WAR</span><h1>PacinPerimeter <span>10×10</span></h1><p>Locate hidden hardware across the blind perimeter. Use macro vision to secure all 17 occupied nodes.</p></section>
      <section className="perimeter-layout">
        <div className="perimeter-panel"><div className="perimeter-status"><span>{message}</span><b>{hits} / 17 HITS</b></div><div className="perimeter-board" aria-label="PacinPerimeter radar grid">{shots.map((shot, index) => <button key={index} type="button" className={`perimeter-cell cell-${shot.toLowerCase()}`} onClick={() => executeCoordinates(index)} aria-label={`Radar coordinate ${index + 1} ${shot}`}>{shot === "Hit" ? "×" : shot === "Miss" ? "•" : ""}</button>)}</div><div className="mini-game-actions"><button type="button" className="mini-primary-btn" onClick={reset}><RotateCcw size={16} /> Reset perimeter</button></div></div>
        <aside className="mini-game-rules"><span className="rules-label">HARDWARE ASSETS</span><h2>Read the blind perimeter.</h2><p>Each strike reveals a Hit or Miss. The asset field contains 17 occupied nodes across five hidden hardware assets.</p>{SHIPS.map((ship) => <div key={ship.name} className="ship-row"><span><Crosshair size={14} /> {ship.name}</span><b>{ship.size}</b></div>)}</aside>
      </section>
      <ProductionCredit />
    </main>
  );
}
