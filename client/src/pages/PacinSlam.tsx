import { useMemo, useRef, useState, type PointerEvent } from "react";
import { Link } from "wouter";
import { ArrowLeft, Flame, RotateCcw } from "lucide-react";
import { PACINSLAM_LOGO } from "@/const";

type BallType = "ProBall" | "Street" | "HeavyTrainer" | "Bouncy";
type ThrowType = "Chest" | "Overhead" | "Hook" | "Underhand";
type Throw = { id: string; power: number; angle: number; made: boolean; ball: BallType; dist: number; points: number; wind: number; type: ThrowType };
type Round = { n: number; name: string; distance: number; hoopHeight: number; wind: number; throws: Throw[]; completed: boolean };
type Arc = { x: number; y: number; made: boolean };
type ThrowPhase = "idle" | "windup" | "release" | "follow";

function RobotThrower({ phase, throwType, ballHeld }: { phase: ThrowPhase; throwType: ThrowType; ballHeld: boolean }) {
  const armRotation = phase === "windup" ? (throwType === "Overhead" ? -120 : throwType === "Hook" ? -60 : -30) : phase === "release" ? (throwType === "Overhead" ? 40 : throwType === "Hook" ? 20 : 60) : phase === "follow" ? 70 : -10;
  const legBend = phase === "windup" ? 10 : phase === "release" ? -5 : 0;
  return <div className="pacin-slam-robot" aria-label={`Robot Thrower ${phase} phase, ${throwType} throw`}>
    <div className="pacin-slam-robot-shadow" />
    <div className="pacin-slam-robot-leg pacin-slam-robot-leg-left" style={{ transform: `rotate(${legBend}deg)` }} />
    <div className="pacin-slam-robot-leg pacin-slam-robot-leg-right" style={{ transform: `rotate(${-legBend}deg)` }} />
    <div className="pacin-slam-robot-body"><i /><b /></div>
    <div className="pacin-slam-robot-head"><i /><i /></div>
    <div className="pacin-slam-robot-antenna" />
    <div className="pacin-slam-robot-arm" style={{ transform: `rotate(${armRotation}deg)` }}>{ballHeld && <span />}</div>
    <div className="pacin-slam-robot-arm pacin-slam-robot-arm-stable" />
    <small>{phase.toUpperCase()} · {throwType}</small>
  </div>;
}

export const PACIN_SLAM_SPEC = { frames: 8, hangSeconds: 0.4, rimBendDegrees: 15, modes: ["freethrow", "threepoint", "dunk"] as const, streakForFire: 3 };
const ROUND_NAMES = ["RIM CHECK", "FREE THROW", "TOP OF KEY", "ELBOW", "CORNER 3", "WING 3", "HALF COURT", "BUZZER BEATER", "FADE AWAY", "VAULT SHOT", "MAZE BANK", "ATOM ARC", "SHIELD BLOCK", "TILT SPIN", "DRAGON DUNK", "SPIRIT ALLEY", "MASTER VAULT"];
const DISTANCES = [4.5, 5.8, 6.5, 5.5, 7.2, 6.8, 12, 14, 6, 8, 5, 9, 4, 6.2, 3.5, 7.5, 8.5];
const HEIGHTS = [3.05, 3.05, 3.05, 3.05, 3.05, 3.05, 3.05, 3.05, 2.9, 3.2, 3.05, 3.3, 3.1, 3.0, 2.6, 3.05, 3.4];
const BALLS: { id: BallType; name: string; weight: string; bounce: string; desc: string }[] = [
  { id: "ProBall", name: "ProBall - Official 29.5\"", weight: "22oz", bounce: "High", desc: "Standard - balanced throw" },
  { id: "Street", name: "StreetBall - Outdoor", weight: "21oz", bounce: "Med", desc: "Wind resistant, rough surface" },
  { id: "HeavyTrainer", name: "HeavyTrainer 3lb", weight: "48oz", bounce: "Low", desc: "Strength training - short range" },
  { id: "Bouncy", name: "BouncyBall - PacinBounce", weight: "18oz", bounce: "Very High", desc: "High arc, trick shots" },
];
const initialRounds = (): Round[] => ROUND_NAMES.map((name, index) => ({ n: index + 1, name, distance: DISTANCES[index], hoopHeight: HEIGHTS[index], wind: Number(((Math.random() - 0.5) * 1.5).toFixed(1)), throws: [], completed: false }));
const pointsFor = (round: Round, made: boolean) => made ? (round.n >= 14 || round.distance > 7 ? 3 : 2) : 0;
const totalPoints = (round: Round) => round.throws.filter((item) => item.made).reduce((sum, item) => sum + item.points, 0);

export default function PacinSlam() {
  const [rounds, setRounds] = useState<Round[]>(initialRounds);
  const [active, setActive] = useState(1);
  const [ball, setBall] = useState<BallType>("ProBall");
  const [throwType, setThrowType] = useState<ThrowType>("Chest");
  const [phase, setPhase] = useState<ThrowPhase>("idle");
  const [coll, setColl] = useState({ rounds: true, gameplay: true, alloc: true, balls: true, score: true });
  const [msg, setMsg] = useState("SWIPE UP TO THROW");
  const [arc, setArc] = useState<Arc | null>(null);
  const start = useRef({ x: 0, y: 0 });
  const cur = rounds.find((round) => round.n === active) ?? rounds[0];
  const curBall = BALLS.find((item) => item.id === ball) ?? BALLS[0];
  const grand = rounds.reduce((sum, round) => sum + totalPoints(round), 0);
  const makes = rounds.reduce((sum, round) => sum + round.throws.filter((item) => item.made).length, 0);
  const attempts = rounds.reduce((sum, round) => sum + round.throws.length, 0);
  const toggle = (key: keyof typeof coll) => setColl((current) => ({ ...current, [key]: !current[key] }));
  const resolveThrow = (power: number, angle: number) => {
    const idealPower = cur.distance * 8 + (curBall.weight === "48oz" ? 15 : 0) + cur.hoopHeight * 2;
    const diff = Math.abs(power - idealPower);
    const made = diff < 25 && Math.abs(angle - 52) < 18 && Math.abs(cur.wind) * 10 < 15;
    const points = pointsFor(cur, made);
    const shot: Throw = { id: `${Date.now()}-${cur.throws.length}`, power, angle, made, ball, dist: cur.distance, points, wind: cur.wind, type: throwType };
    setRounds((current) => current.map((round) => round.n === active ? { ...round, throws: [...round.throws, shot], wind: Number(((Math.random() - 0.5) * 1.4).toFixed(1)) } : round));
    setArc({ x: Math.max(8, Math.min(82, 50 + angle)), y: made ? 15 : Math.min(70, 40 + diff / 2), made });
    setMsg(made ? `SLAM! ${cur.name} +${points}pts! ${power.toFixed(0)} power` : `MISS! Power ${power.toFixed(0)} need ${idealPower.toFixed(0)} | Angle ${angle.toFixed(0)}°`);
    window.setTimeout(() => setArc(null), 900);
  };
  const doThrow = (power: number, angle: number) => {
    setPhase("windup");
    window.setTimeout(() => {
      setPhase("release");
      window.setTimeout(() => {
        setPhase("follow");
        resolveThrow(power, angle);
        window.setTimeout(() => setPhase("idle"), 600);
      }, 180);
    }, 250);
  };
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => { start.current = { x: event.clientX, y: event.clientY }; event.currentTarget.setPointerCapture?.(event.pointerId); };
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => { const dx = event.clientX - start.current.x; const dy = start.current.y - event.clientY; if (dy > 40) doThrow(Math.min(dy * 1.2 + Math.abs(dx) * 0.3, 200), 35 + Math.min(dy / 3, 40) + dx / 10); };
  const completeRound = () => { setRounds((current) => current.map((round) => round.n === active ? { ...round, completed: true } : round)); setActive((current) => Math.min(17, current + 1)); setMsg("SWIPE UP TO THROW"); };
  const resetRound = () => setRounds((current) => current.map((round) => round.n === active ? { ...round, throws: [], completed: false } : round));
  const resetLeague = () => { setRounds(initialRounds()); setActive(1); setMsg("SWIPE UP TO THROW"); setArc(null); };
  const windLabel = useMemo(() => `${cur.wind >= 0 ? "→" : "←"} ${Math.abs(cur.wind).toFixed(1)}`, [cur.wind]);

  return <main className="pacin-slam-shell pacin-slam-matrix-shell"><header className="pacin-slam-header"><Link href="/" className="pacin-slam-back"><ArrowLeft size={16} /> Hub</Link><div className="pacin-slam-brand"><img src={PACINSLAM_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><div><b>PacinSlam — RyGan 01</b><small>17-ROUND THROWING GAME · 8-FRAME HERO · 60FPS</small></div></div><Flame size={20} color="#f59e0b" /></header>
    <section className="pacin-slam-matrix-summary"><span>LEAGUE <b>{grand} pts</b></span><span>MADE <b>{makes}/{attempts}</b></span><button type="button" onClick={resetLeague}><RotateCcw size={14} /> Reset league</button></section>
    <div className="pacin-slam-collapsible-stack">
      <div className="pacin-slam-collapsible"><button type="button" onClick={() => toggle("rounds")}>THROW ROUNDS - 17 LEVELS <span>{coll.rounds ? "▼" : "▶"}</span></button>{coll.rounds && <div className="pacin-slam-round-selector">{rounds.map((round) => <button type="button" key={round.n} onClick={() => setActive(round.n)} className={`${active === round.n ? "active" : ""} ${round.completed ? "completed" : ""}`}>#{round.n} {round.name} · {round.distance}m {round.throws.length ? `${totalPoints(round)}pts ${round.throws.filter((item) => item.made).length}/${round.throws.length}` : ""}</button>)}</div>}</div>
      <div className="pacin-slam-round-header"><div><p>ROUND {cur.n} · {cur.name}</p><span>Dist {cur.distance}m · Hoop {cur.hoopHeight}m · Wind {windLabel} · {throwType}</span></div><button type="button" onClick={completeRound}>Complete<br />round</button></div>
      <div className="pacin-slam-collapsible"><button type="button" onClick={() => toggle("gameplay")}>THROWING COURT + ROBOT FIGURE <span>{coll.gameplay ? "▼" : "▶"}</span></button>{coll.gameplay && <div className="pacin-slam-throwing-court" data-pointerdown="enabled" onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => undefined} role="application" aria-label="PacinSlam swipe basketball court"><div className="pacin-slam-hoop" /><div className="pacin-slam-backboard" /><small>WIND {windLabel} · BALL: {curBall.name.split(" - ")[0]} · {throwType}</small><div className="pacin-slam-robot-anchor"><RobotThrower phase={phase} throwType={throwType} ballHeld={phase === "idle" || phase === "windup"} /></div>{arc && <span className="pacin-slam-arc" style={{ left: `${arc.x}%`, bottom: `${arc.y}%` }}>{arc.made ? "🏀💥" : "🏀"}</span>}{arc?.made && <strong className="pacin-slam-swish">SWISH! +{cur.distance > 6 ? 3 : 2}</strong>}<b>{msg}</b><em>Swipe up from robot · {ball} · {throwType} · power &amp; angle</em></div>}</div>
      <div className="pacin-slam-collapsible"><button type="button" onClick={() => toggle("alloc")}>THROW ALLOCATIONS <span>{coll.alloc ? "▼" : "▶"}</span></button>{coll.alloc && <div className="pacin-slam-allocations"><label>BALL TYPE<select value={ball} onChange={(event) => setBall(event.target.value as BallType)}>{BALLS.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label><label>THROW TYPE<select value={throwType} onChange={(event) => setThrowType(event.target.value as ThrowType)}><option>Chest</option><option>Overhead</option><option>Hook</option><option>Underhand</option></select></label><div className="pacin-slam-recent-throws">{cur.throws.slice(-6).map((shot) => <div key={shot.id} className={shot.made ? "made" : "missed"}><b>#{shot.made ? "✓" : "✗"} {shot.ball}</b><span>{shot.made ? `${shot.points}pts` : "Miss"} · {shot.power.toFixed(0)} pwr</span><small>{shot.dist}m · {shot.wind > 0 ? "→" : "←"}{Math.abs(shot.wind).toFixed(1)}</small></div>)}</div><p>Throws {cur.throws.length} · Made {cur.throws.filter((item) => item.made).length} · Points {totalPoints(cur)} · Total League {grand} ({makes}/{attempts})</p><div className="pacin-slam-actions"><button type="button" onClick={() => setRounds((current) => current.map((round) => round.n === active ? { ...round, throws: round.throws.slice(0, -1) } : round))}>Undo Throw</button><button type="button" onClick={resetRound}>Reset Round</button></div></div>}</div>
      <div className="pacin-slam-collapsible"><button type="button" onClick={() => toggle("balls")}>BALL KIT - 4 TYPES <span>{coll.balls ? "▼" : "▶"}</span></button>{coll.balls && <div className="pacin-slam-ball-kit">{BALLS.map((item) => <button type="button" key={item.id} onClick={() => setBall(item.id)} className={ball === item.id ? "active" : ""}><b>{item.name}</b><span>{item.weight} · {item.bounce}</span><small>{item.desc}</small></button>)}</div>}</div>
      <div className="pacin-slam-collapsible"><button type="button" onClick={() => toggle("score")}>LEAGUE SCORECARD - 17 ROUNDS <span>{coll.score ? "▼" : "▶"}</span></button>{coll.score && <div className="pacin-slam-scorecard">{rounds.map((round) => <div key={round.n} className={round.completed ? "completed" : ""}><b>#{round.n}</b><span>{totalPoints(round)}pts</span><small>{round.throws.filter((item) => item.made).length}/{round.throws.length}</small></div>)}<p>League Total: {grand}pts · {makes}/{attempts} · {attempts ? ((makes / attempts) * 100).toFixed(0) : 0}% · Selected: {curBall.name}</p></div>}</div>
    </div><p className="pacin-slam-footnote">RyGan 01: 8-frame run · crouch anticipation · hang 0.4s · rim bend 15° · FIRE HOOP ON after 3 streak. Virtual Opponent-free operator practice.</p>
  </main>;
}
