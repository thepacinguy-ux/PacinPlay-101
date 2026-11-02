import { useMemo, useRef, useState, type PointerEvent } from "react";
import { Link } from "wouter";
import { ArrowLeft, Flag, RotateCcw } from "lucide-react";
import { PACINPUTT_LOGO } from "@/const";

type ClubCat = "driver" | "wood" | "hybrid" | "iron" | "wedge" | "putter";
type Club = { id: string; name: string; cat: ClubCat; dist: number; loft: string };
type Shot = { id: string; clubId: string; stroke: number; lie: string; ball: string; dist: number; penalty: number; wind: number };
type Hole = { n: number; name: string; par: number; yds: number; hcp: number; shots: Shot[]; completed: boolean; toPin: number };

const CLUBS: Club[] = [
  { id: "dr", name: "Driver PacinBlast", cat: "driver", dist: 260, loft: "10.5°" }, { id: "3w", name: "3 Wood", cat: "wood", dist: 225, loft: "15°" }, { id: "5w", name: "5 Wood", cat: "wood", dist: 200, loft: "18°" },
  { id: "hy", name: "Hybrid 4H", cat: "hybrid", dist: 180, loft: "22°" }, { id: "i5", name: "Iron 5", cat: "iron", dist: 160, loft: "26°" }, { id: "i6", name: "Iron 6", cat: "iron", dist: 148, loft: "30°" },
  { id: "i7", name: "Iron 7", cat: "iron", dist: 135, loft: "34°" }, { id: "i8", name: "Iron 8", cat: "iron", dist: 125, loft: "38°" }, { id: "i9", name: "Iron 9", cat: "iron", dist: 115, loft: "42°" },
  { id: "pw", name: "PW 46°", cat: "wedge", dist: 100, loft: "46°" }, { id: "gw", name: "GW 52°", cat: "wedge", dist: 80, loft: "52°" }, { id: "sw", name: "SW 56°", cat: "wedge", dist: 60, loft: "56°" },
  { id: "lw", name: "LW 60°", cat: "wedge", dist: 40, loft: "60°" }, { id: "pt", name: "Putter PacinRoll", cat: "putter", dist: 20, loft: "3°" },
];
const COURSE_17: Omit<Hole, "shots" | "completed" | "toPin">[] = [
  { n: 1, name: "MOLE EXIT", par: 4, yds: 385, hcp: 11 }, { n: 2, name: "MAZE BEND", par: 3, yds: 155, hcp: 17 }, { n: 3, name: "ATOM RIDGE", par: 5, yds: 520, hcp: 3 }, { n: 4, name: "DRAGON TAIL", par: 4, yds: 410, hcp: 7 },
  { n: 5, name: "SHIELD WALL", par: 4, yds: 365, hcp: 13 }, { n: 6, name: "SPIRIT ALLEY", par: 3, yds: 155, hcp: 17 }, { n: 7, name: "TILT FLOW", par: 4, yds: 435, hcp: 5 }, { n: 8, name: "GUIDE PATH", par: 5, yds: 540, hcp: 1 },
  { n: 9, name: "STABILIZE TURN", par: 4, yds: 395, hcp: 9 }, { n: 10, name: "SHIFT LOOP", par: 4, yds: 405, hcp: 8 }, { n: 11, name: "LAGOON", par: 3, yds: 165, hcp: 16 }, { n: 12, name: "LABYRINTH", par: 4, yds: 445, hcp: 2 },
  { n: 13, name: "OPERATOR BUNKER", par: 4, yds: 375, hcp: 12 }, { n: 14, name: "PINE TRAP", par: 5, yds: 530, hcp: 4 }, { n: 15, name: "NEON GREEN", par: 3, yds: 195, hcp: 14 }, { n: 16, name: "FINAL GUIDE", par: 4, yds: 425, hcp: 6 }, { n: 17, name: "MASTER VAULT", par: 4, yds: 455, hcp: 10 },
];
const INITIAL_HOLES = () => COURSE_17.map((hole) => ({ ...hole, shots: [], completed: false, toPin: hole.yds }));
const total = (hole: Hole) => hole.shots.length + hole.shots.reduce((sum, shot) => sum + shot.penalty, 0);

export default function PacinPutt() {
  const [holes, setHoles] = useState<Hole[]>(INITIAL_HOLES);
  const [active, setActive] = useState(1);
  const [selClub, setSelClub] = useState("i7");
  const [ball, setBall] = useState("Ball 1 - ProV1");
  const [lie, setLie] = useState("Fairway");
  const [wind, setWind] = useState(0.4);
  const [coll, setColl] = useState({ holes: true, gameplay: true, alloc: true, clubs: true, score: true });
  const [swipeMsg, setSwipeMsg] = useState("SWIPE UP TO DRIVE");
  const startY = useRef(0);
  const cur = holes.find((hole) => hole.n === active) ?? holes[0];
  const club = CLUBS.find((item) => item.id === selClub) ?? CLUBS[6];
  const completed = holes.filter((hole) => hole.completed);
  const grandTotal = holes.reduce((sum, hole) => sum + total(hole), 0);
  const grandPar = completed.reduce((sum, hole) => sum + hole.par, 0);
  const windLabel = useMemo(() => `${wind >= 0 ? "→" : "←"} ${Math.abs(wind).toFixed(1)}`, [wind]);
  const toggle = (key: keyof typeof coll) => setColl((current) => ({ ...current, [key]: !current[key] }));
  const doShot = (power = 1) => {
    const windAdj = (Math.random() - 0.5) * wind * 20;
    const dist = Math.max(1, Math.round((club.dist * (0.7 + power * 0.6) + windAdj) * (lie === "Rough" ? 0.85 : lie === "Bunker" ? 0.7 : 1)));
    const newToPin = Math.max(0, cur.toPin - dist);
    const newLie = newToPin <= 8 ? "Green" : Math.random() < 0.15 ? "Bunker" : Math.random() < 0.2 ? "Rough" : "Fairway";
    const shot: Shot = { id: `${Date.now()}-${cur.shots.length}`, clubId: selClub, stroke: cur.shots.length + 1, lie, ball, dist, penalty: 0, wind };
    setHoles((current) => current.map((hole) => hole.n === active ? { ...hole, shots: [...hole.shots, shot], toPin: newToPin } : hole));
    setLie(newLie); setWind(Number(((Math.random() - 0.5) * 1.2).toFixed(1)));
    setSwipeMsg(newToPin === 0 ? `IN THE HOLE! ${club.name} logged.` : `${club.name} stroke logged. ${dist}yds. Wind ${windLabel}.`);
  };
  const addPenalty = () => setHoles((current) => current.map((hole) => {
    if (hole.n !== active) return hole;
    const last = hole.shots[hole.shots.length - 1];
    const shot = last ? { ...last, id: `${Date.now()}-penalty`, penalty: last.penalty + 1 } : { id: `${Date.now()}-penalty`, clubId: selClub, stroke: 0, lie, ball, dist: 0, penalty: 1, wind };
    return { ...hole, shots: [...hole.shots.slice(0, -1), shot] };
  }));
  const undo = () => setHoles((current) => current.map((hole) => { if (hole.n !== active || !hole.shots.length) return hole; const last = hole.shots[hole.shots.length - 1]; return { ...hole, shots: hole.shots.slice(0, -1), toPin: Math.min(hole.yds, hole.toPin + last.dist) }; }));
  const completeHole = () => { setHoles((current) => current.map((hole) => hole.n === active ? { ...hole, completed: true } : hole)); setActive((current) => Math.min(17, current + 1)); setSwipeMsg("TAP OR SWIPE UP TO DRIVE"); };
  const newRound = () => { setHoles(INITIAL_HOLES()); setActive(1); setSwipeMsg("SWIPE UP TO DRIVE"); };
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => { startY.current = event.clientY; event.currentTarget.setPointerCapture?.(event.pointerId); };
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => { const diff = startY.current - event.clientY; if (diff > 40) doShot(Math.min(diff / 120, 1.5)); };

  return <main className="pacin-putt-shell pacin-putt-matrix-shell"><header className="pacin-putt-header"><Link href="/" className="pacin-putt-back"><ArrowLeft size={16} /> Hub</Link><div className="pacin-putt-brand"><img src={PACINPUTT_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><div><b>PacinPutt</b><small>17-HOLE COURSE · OPERATOR SCORE MATRIX · 14-CLUB KIT</small></div></div><Flag size={20} color="#fdba74" /></header>
    <section className="pacin-putt-matrix-summary"><span>TOTAL {grandTotal}</span><span>COMPLETED PAR {grandPar}</span><strong>{grandTotal - grandPar >= 0 ? `+${grandTotal - grandPar}` : grandTotal - grandPar}</strong><button type="button" onClick={newRound}><RotateCcw size={14} /> New round</button></section>
    <div className="pacin-putt-collapsible-stack">
      <div className="pacin-putt-collapsible"><button type="button" onClick={() => toggle("holes")}>HOLE SELECTOR · 17 HOLES <span>{coll.holes ? "▼" : "▶"}</span></button>{coll.holes && <div className="pacin-putt-hole-selector">{holes.map((hole) => <button key={hole.n} type="button" onClick={() => setActive(hole.n)} className={active === hole.n ? "active" : ""}>#{hole.n} {hole.name} · P{hole.par} {hole.completed ? `✓ ${total(hole)}` : ""}</button>)}</div>}</div>
      <div className="pacin-putt-hole-header"><div><p>HOLE {cur.n} · {cur.name}</p><span>Par {cur.par} · {cur.yds} yds · HCP {cur.hcp} · To Pin {cur.toPin} yds</span></div><button type="button" onClick={completeHole}>Complete<br />hole</button></div>
      <div className="pacin-putt-collapsible"><button type="button" onClick={() => toggle("gameplay")}>GAMEPLAY AREA <span>{coll.gameplay ? "▼" : "▶"}</span></button>{coll.gameplay && <div className="pacin-putt-gameplay" onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => undefined} role="application" aria-label="PacinPutt swipe golf course"><p>WIND {windLabel}</p><strong>{swipeMsg}</strong><span>{club.name} stroke logged. Wind {windLabel}.</span><small>Drag/swipe up for power · {club.dist} yds max · {lie}</small></div>}</div>
      <div className="pacin-putt-collapsible"><button type="button" onClick={() => toggle("alloc")}>BALL &amp; LIE ALLOCATIONS <span>{coll.alloc ? "▼" : "▶"}</span></button>{coll.alloc && <div className="pacin-putt-allocations"><label>BALL<select value={ball} onChange={(event) => setBall(event.target.value)}><option>Ball 1 - ProV1</option><option>Ball 2 - ProV1x Backup</option><option>Ball 3 - Range ( +1 penalty if lost )</option></select></label><label>LIE<select value={lie} onChange={(event) => setLie(event.target.value)}><option>Fairway</option><option>Tee</option><option>Rough</option><option>Bunker</option><option>Green</option><option>Penalty Area</option><option>OB / Lost</option></select></label><div className="pacin-putt-recent-shots">{cur.shots.slice(-4).map((shot) => { const shotClub = CLUBS.find((item) => item.id === shot.clubId) ?? club; return <div key={shot.id}><b>#{shot.stroke} {shotClub.name}</b><span>{shot.lie} · {shot.dist} yds {shot.penalty ? `· +${shot.penalty} penalty` : ""}</span><small>{shot.ball}</small></div>; })}</div><p>Strokes {cur.shots.length} + Penalty {cur.shots.reduce((sum, shot) => sum + shot.penalty, 0)} = Total {total(cur)}</p><div className="pacin-putt-actions"><button type="button" onClick={() => doShot()}>+ Stroke</button><button type="button" onClick={addPenalty}>+ Penalty</button><button type="button" onClick={undo}>Undo</button></div></div>}</div>
      <div className="pacin-putt-collapsible"><button type="button" onClick={() => toggle("clubs")}>CLUB KIT · 14 CLUBS <span>{coll.clubs ? "▼" : "▶"}</span></button>{coll.clubs && <div className="pacin-putt-club-list">{(["driver", "wood", "hybrid", "iron", "wedge", "putter"] as ClubCat[]).map((category) => <details key={category} open={category === "iron"}><summary>{category} ({CLUBS.filter((item) => item.cat === category).length})</summary><div>{CLUBS.filter((item) => item.cat === category).map((item) => <button type="button" key={item.id} onClick={() => setSelClub(item.id)} className={selClub === item.id ? "active" : ""}><b>{item.name}</b><span>{item.loft} · {item.dist} yds</span></button>)}</div></details>)}</div>}</div>
      <div className="pacin-putt-collapsible"><button type="button" onClick={() => toggle("score")}>SCORECARD · 17 HOLES <span>{coll.score ? "▼" : "▶"}</span></button>{coll.score && <div className="pacin-putt-scorecard-matrix">{holes.map((hole) => <div key={hole.n} className={hole.completed ? "completed" : ""}><b>#{hole.n}</b><span>P{hole.par}</span><strong>{total(hole) || "-"}</strong></div>)}<p>Total {grandTotal} / Par {grandPar} · Selected: {club.name} · To Pin: {cur.toPin} yds</p></div>}</div>
    </div>
  </main>;
}
