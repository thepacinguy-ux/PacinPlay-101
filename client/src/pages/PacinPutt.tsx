import { useMemo, useState, type PointerEvent } from "react";
import { Link } from "wouter";
import { ArrowLeft, Flag, RotateCcw } from "lucide-react";
import { PACINPUTT_LOGO } from "@/const";

type ClubCategory = "driver" | "wood" | "hybrid" | "iron" | "wedge" | "putter";
type Club = { id: string; name: string; cat: ClubCategory; dist: string; loft: string; use: string };
type Shot = { id: string; clubId: string; stroke: number; lie: string; penalty: number; note: string };
type Hole = { n: number; name: string; par: number; yds: number; hcp: number; shots: Shot[]; completed: boolean };

const CLUB_KIT: Club[] = [
  { id: "dr", name: "Driver - PacinBlast D1", cat: "driver", dist: "230-280y", loft: "10.5°", use: "Tee - max distance" },
  { id: "3w", name: "Fairway Wood 3W", cat: "wood", dist: "210-240y", loft: "15°", use: "Fairway long, tee alt" },
  { id: "5w", name: "Fairway Wood 5W", cat: "wood", dist: "190-210y", loft: "18°", use: "Fairway, high launch" },
  { id: "hy4", name: "Hybrid 4H - Rescue", cat: "hybrid", dist: "170-190y", loft: "22°", use: "Rough, fairway, long-iron replacement" },
  { id: "i5", name: "Iron 5", cat: "iron", dist: "150-170y", loft: "26°", use: "Long approach" },
  { id: "i6", name: "Iron 6", cat: "iron", dist: "140-155y", loft: "30°", use: "Mid approach" },
  { id: "i7", name: "Iron 7", cat: "iron", dist: "130-145y", loft: "34°", use: "Standard approach - most used" },
  { id: "i8", name: "Iron 8", cat: "iron", dist: "120-135y", loft: "38°", use: "Short approach" },
  { id: "i9", name: "Iron 9", cat: "iron", dist: "110-125y", loft: "42°", use: "High short approach" },
  { id: "pw", name: "PW - Pitching Wedge", cat: "wedge", dist: "90-110y", loft: "46°", use: "Pitch, full wedge" },
  { id: "gw", name: "GW - Gap Wedge 52°", cat: "wedge", dist: "70-90y", loft: "52°", use: "Gap, 3/4 shots" },
  { id: "sw", name: "SW - Sand Wedge 56°", cat: "wedge", dist: "50-75y", loft: "56°", use: "Bunker, flop, sand" },
  { id: "lw", name: "LW - Lob Wedge 60°", cat: "wedge", dist: "30-60y", loft: "60°", use: "High lob, over hazard" },
  { id: "pt", name: "Putter - PacinRoll", cat: "putter", dist: "0-30y", loft: "3°", use: "Green only - rolling" },
];

const COURSE_17: Omit<Hole, "shots" | "completed">[] = [
  { n: 1, name: "Mole Exit", par: 4, yds: 385, hcp: 11 }, { n: 2, name: "Maze Bend", par: 3, yds: 155, hcp: 17 }, { n: 3, name: "Atom Ridge", par: 5, yds: 520, hcp: 3 },
  { n: 4, name: "Dragon Tail", par: 4, yds: 410, hcp: 7 }, { n: 5, name: "Shield Wall", par: 4, yds: 365, hcp: 13 }, { n: 6, name: "Spirit Alley", par: 3, yds: 178, hcp: 15 },
  { n: 7, name: "Tilt Flow", par: 4, yds: 435, hcp: 5 }, { n: 8, name: "Guide Path", par: 5, yds: 540, hcp: 1 }, { n: 9, name: "Stabilize Turn", par: 4, yds: 395, hcp: 9 },
  { n: 10, name: "Shift Loop", par: 4, yds: 405, hcp: 8 }, { n: 11, name: "PacinPutt Lagoon", par: 3, yds: 165, hcp: 16 }, { n: 12, name: "Labyrinth Fairway", par: 4, yds: 445, hcp: 2 },
  { n: 13, name: "Operator Bunker", par: 4, yds: 375, hcp: 12 }, { n: 14, name: "Pine Trap", par: 5, yds: 530, hcp: 4 }, { n: 15, name: "Neon Green", par: 3, yds: 195, hcp: 14 },
  { n: 16, name: "Final Guide", par: 4, yds: 425, hcp: 6 }, { n: 17, name: "Master Vault Hole", par: 4, yds: 455, hcp: 10 },
];

const INITIAL_HOLES = () => COURSE_17.map((hole) => ({ ...hole, shots: [], completed: false }));
const TOTAL_STROKES = (hole: Hole) => hole.shots.length + hole.shots.reduce((sum, shot) => sum + shot.penalty, 0);

export default function PacinPutt() {
  const [holes, setHoles] = useState<Hole[]>(INITIAL_HOLES);
  const [activeHole, setActiveHole] = useState(1);
  const [openCats, setOpenCats] = useState<Record<ClubCategory, boolean>>({ driver: true, wood: false, hybrid: false, iron: true, wedge: false, putter: false });
  const [selectedClub, setSelectedClub] = useState("i7");
  const [lie, setLie] = useState("Fairway");
  const [ballId, setBallId] = useState("Ball 1 - ProV1");
  const [status, setStatus] = useState("Swipe up to drive");
  const [swipeStart, setSwipeStart] = useState<{ x: number; y: number } | null>(null);
  const hole = holes.find((item) => item.n === activeHole) ?? holes[0];
  const club = CLUB_KIT.find((item) => item.id === selectedClub) ?? CLUB_KIT[6];
  const completed = holes.filter((item) => item.completed);
  const grandTotal = holes.reduce((sum, item) => sum + TOTAL_STROKES(item), 0);
  const grandPar = completed.reduce((sum, item) => sum + item.par, 0);
  const overUnder = grandTotal - grandPar;
  const wind = useMemo(() => ((activeHole * 17) % 9 - 4) / 10, [activeHole]);

  const addStroke = (penalty = 0) => {
    const shot: Shot = { id: `${Date.now()}-${hole.shots.length}`, clubId: selectedClub, stroke: hole.shots.length + 1, lie, penalty, note: ballId };
    setHoles((current) => current.map((item) => item.n === activeHole ? { ...item, shots: [...item.shots, shot] } : item));
    setStatus(penalty ? `Penalty logged with ${club.name.split(" - ")[0]}.` : `${club.name.split(" - ")[0]} stroke logged. Wind ${wind > 0 ? "→" : "←"} ${Math.abs(wind).toFixed(1)}.`);
  };
  const undoStroke = () => setHoles((current) => current.map((item) => item.n === activeHole ? { ...item, shots: item.shots.slice(0, -1) } : item));
  const completeHole = () => { setHoles((current) => current.map((item) => item.n === activeHole ? { ...item, completed: true } : item)); setActiveHole((current) => Math.min(17, current + 1)); setStatus(`Hole ${activeHole} complete. Next station ready.`); };
  const newRound = () => { setHoles(INITIAL_HOLES()); setActiveHole(1); setStatus("Swipe up to drive"); };
  const pointerDown = (event: PointerEvent<HTMLDivElement>) => setSwipeStart({ x: event.clientX, y: event.clientY });
  const pointerUp = (event: PointerEvent<HTMLDivElement>) => { if (!swipeStart) return; const dy = event.clientY - swipeStart.y; if (dy < -12) addStroke(0); setSwipeStart(null); };

  return <main className="pacin-putt-shell pacin-putt-matrix-shell">
    <header className="pacin-putt-header"><Link href="/" className="pacin-putt-back"><ArrowLeft size={16} /> Hub</Link><div className="pacin-putt-brand"><img src={PACINPUTT_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><div><b>PacinPutt</b><small>17-HOLE OPERATOR SCORE MATRIX · 14-CLUB KIT</small></div></div><Flag size={20} color="#fdbA74" /></header>
    <section className="pacin-putt-matrix-summary"><span>TOTAL {grandTotal}</span><span>COMPLETED PAR {grandPar}</span><strong>{overUnder >= 0 ? `+${overUnder}` : overUnder}</strong><button type="button" onClick={newRound}><RotateCcw size={14} /> New round</button></section>
    <div className="pacin-putt-matrix-grid">
      <aside className="pacin-putt-course-map"><p>COURSE MAP · 17 HOLES</p>{holes.map((item) => <button key={item.n} type="button" onClick={() => setActiveHole(item.n)} className={activeHole === item.n ? "active" : ""}><span>#{item.n} {item.name} · P{item.par}</span><b>{TOTAL_STROKES(item) || "-"}{item.completed ? " ✓" : ""}</b></button>)}</aside>
      <section className="pacin-putt-active-hole">
        <div className="pacin-putt-hole-heading"><div><p>HOLE {hole.n} · {hole.name.toUpperCase()}</p><h2>Par {hole.par} · {hole.yds} yds · HCP {hole.hcp}</h2></div><button type="button" onClick={completeHole}>Complete hole</button></div>
        <div className="pacin-putt-swipe-surface" onPointerDown={pointerDown} onPointerUp={pointerUp} onPointerCancel={() => setSwipeStart(null)} role="application" aria-label="PacinPutt swipe golf course"><span className="pacin-putt-wind">WIND {wind > 0 ? "→" : "←"} {Math.abs(wind).toFixed(1)}</span><strong>SWIPE UP TO DRIVE</strong><small>{status}</small></div>
        <div className="pacin-putt-shot-tools"><label>BALL<select value={ballId} onChange={(event) => setBallId(event.target.value)}><option>Ball 1 - ProV1</option><option>Ball 2 - ProV1x (backup)</option><option>Ball 3 - Range (lost ball penalty)</option></select></label><label>LIE<select value={lie} onChange={(event) => setLie(event.target.value)}><option>Fairway</option><option>Tee</option><option>Rough</option><option>Bunker</option><option>Green</option><option>Penalty Area (water)</option><option>OB / Lost</option></select></label></div>
        <div className="pacin-putt-shot-list">{hole.shots.map((shot) => { const shotClub = CLUB_KIT.find((item) => item.id === shot.clubId) ?? club; return <div key={shot.id}><b>#{shot.stroke} {shotClub.name.split(" - ")[0]}</b><span>{shot.lie} {shot.penalty ? `+${shot.penalty} PEN` : ""}</span><small>{shot.note}</small></div>; })}</div>
        <p className="pacin-putt-strokes">Strokes {hole.shots.length} + Penalty {hole.shots.reduce((sum, shot) => sum + shot.penalty, 0)} = Total {TOTAL_STROKES(hole)}</p>
        <div className="pacin-putt-actions"><button type="button" onClick={() => addStroke(0)}>+ Stroke with {club.name.split(" - ")[0]}</button><button type="button" onClick={() => addStroke(1)}>+ Penalty +1</button><button type="button" onClick={undoStroke}>Undo</button></div>
        <div className="pacin-putt-scorecard-matrix"><p>SCORECARD · STROKES PER HOLE</p>{holes.map((item) => <div key={item.n} className={item.completed ? "completed" : ""}><b>#{item.n}</b><span>P{item.par}</span><strong>{TOTAL_STROKES(item) || "-"}</strong></div>)}</div>
      </section>
      <aside className="pacin-putt-club-kit"><p>OPERATOR KIT · 14 CLUBS MAX</p><small>Tap a category to expand. Selection applies to the next stroke.</small>{(["driver", "wood", "hybrid", "iron", "wedge", "putter"] as ClubCategory[]).map((category) => <div key={category} className="pacin-putt-club-category"><button type="button" onClick={() => setOpenCats((current) => ({ ...current, [category]: !current[category] }))}>{category} ({CLUB_KIT.filter((item) => item.cat === category).length}) <span>{openCats[category] ? "▼" : "▶"}</span></button>{openCats[category] && <div>{CLUB_KIT.filter((item) => item.cat === category).map((item) => <button type="button" key={item.id} className={selectedClub === item.id ? "active" : ""} onClick={() => setSelectedClub(item.id)}><b>{item.name}</b><span>{item.loft} · {item.dist}</span><small>{item.use}</small></button>)}</div>}</div>)}<div className="pacin-putt-rule-check"><b>Rule check:</b> 14-club limit per round. Record the lie, ball, stroke, and any penalty before advancing.</div></aside>
    </div>
  </main>;
}
