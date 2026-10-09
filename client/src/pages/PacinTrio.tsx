import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ExternalLink, Lightbulb, RotateCcw, Trophy } from "lucide-react";
import { useLocation } from "wouter";
import { PACICHESS_LOGO, PACINFLOW_LOGO, PACINLEAP_LOGO, PACINPERIMETER_LOGO } from "@/const";
import { FLOW_DRILLS, FLOW_SOUNDS } from "./PacinFlow";

type TrioTab = "flow" | "leap" | "perimeter" | "chess";
const TAB_META: Record<TrioTab, { label: string; icon: string; title: string; logo: string; route: string }> = {
  flow: { label: "PacinFlow", icon: "◌", title: "PacinFlow", logo: PACINFLOW_LOGO, route: "/flow" },
  leap: { label: "PacinLeap", icon: "🦘", title: "PacinLeap", logo: PACINLEAP_LOGO, route: "/grounds" },
  perimeter: { label: "Perimeter", icon: "🧱", title: "PacinPerimeter", logo: PACINPERIMETER_LOGO, route: "/pacinperimeter" },
  chess: { label: "Chess", icon: "♟", title: "PacinChess", logo: PACICHESS_LOGO, route: "/chess" },
};

function pulseDevice() {
  try {
    if ("vibrate" in navigator) navigator.vibrate(30);
  } catch {
    // Haptics are optional on browsers and desktop devices.
  }
}

function FlowMiniGame() {
  const [drillKey, setDrillKey] = useState("calm");
  const [soundKey, setSoundKey] = useState<keyof typeof FLOW_SOUNDS>("ocean");
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(FLOW_DRILLS.calm.seq[0].d);
  const [cycles, setCycles] = useState(0);
  const [active, setActive] = useState(false);
  const audioRef = useRef<AudioContext | null>(null);
  const oscillatorsRef = useRef<OscillatorNode[]>([]);
  const drill = FLOW_DRILLS[drillKey];
  const phase = drill.seq[phaseIndex] ?? drill.seq[0];

  const stopTone = () => {
    oscillatorsRef.current.forEach((oscillator) => { try { oscillator.stop(); } catch { /* already stopped */ } });
    oscillatorsRef.current = [];
  };

  const playTone = () => {
    if (soundKey === "none") return;
    const Constructor = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Constructor) return;
    audioRef.current ??= new Constructor();
    const context = audioRef.current;
    void context.resume();
    stopTone();
    const gain = context.createGain();
    const filter = context.createBiquadFilter();
    const base = FLOW_SOUNDS[soundKey];
    filter.type = "lowpass";
    filter.frequency.value = phase.l === "EXHALE" ? 700 : 1400;
    gain.gain.value = phase.l === "INHALE" ? 0.055 : phase.l === "EXHALE" ? 0.035 : 0.045;
    gain.connect(filter); filter.connect(context.destination);
    const first = context.createOscillator();
    const second = context.createOscillator();
    first.type = "sine"; second.type = "triangle";
    first.frequency.value = base; second.frequency.value = base * 1.01;
    first.connect(gain); second.connect(gain); first.start(); second.start();
    oscillatorsRef.current = [first, second];
  };

  useEffect(() => () => { stopTone(); void audioRef.current?.close(); }, []);

  useEffect(() => {
    setActive(false); setPhaseIndex(0); setSecondsLeft(drill.seq[0].d); setCycles(0); stopTone();
  }, [drillKey]);

  useEffect(() => {
    if (!active) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((value) => {
        if (value > 1) return value - 1;
        setPhaseIndex((index) => {
          const next = index + 1;
          if (next >= drill.seq.length) { setCycles((count) => count + 1); return 0; }
          return next;
        });
        return drill.seq[(phaseIndex + 1) % drill.seq.length]?.d ?? drill.seq[0].d;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [active, drill.seq, phaseIndex]);

  useEffect(() => {
    if (!active) return;
    playTone();
    pulseDevice();
  }, [phase.l, active]);

  const reset = () => { setActive(false); setPhaseIndex(0); setSecondsLeft(drill.seq[0].d); setCycles(0); stopTone(); };

  return <div className="pacin-trio-card pacin-trio-flow-card">
    <div className="pacin-trio-flow-stage">
      <div className={`pacin-trio-flow-ring ring-a ${active ? phase.l.toLowerCase() : ""}`} />
      <div className={`pacin-trio-flow-ring ring-b ${active ? phase.l.toLowerCase() : ""}`} />
      <div className={`pacin-trio-flow-core ${active ? phase.l.toLowerCase() : ""}`}><img src={PACINFLOW_LOGO} alt="PacinGuy Productions- PcinGame Universe" /></div>
      <strong>{active ? phase.l : "READY"}</strong>
    </div>
    <div className="pacin-trio-flow-controls">
      <label>Drill<select value={drillKey} onChange={(event) => setDrillKey(event.target.value)}>{Object.entries(FLOW_DRILLS).map(([key, item]) => <option key={key} value={key}>{item.label}</option>)}</select></label>
      <label>Sound<select value={soundKey} onChange={(event) => setSoundKey(event.target.value as keyof typeof FLOW_SOUNDS)}>{Object.keys(FLOW_SOUNDS).map((key) => <option key={key} value={key}>{key === "none" ? "Silent" : key}</option>)}</select></label>
    </div>
    <div className="pacin-trio-actions"><button type="button" className="pacin-trio-primary" onClick={() => { if (!active) playTone(); setActive((value) => !value); }}>{active ? "Pause" : "Start Flow"}</button><button type="button" className="pacin-trio-secondary" onClick={reset}><RotateCcw size={14} /> Reset</button><span className="pacin-trio-stat">{active ? `${secondsLeft}s` : "5 drills"} · <b>{cycles} cycles</b></span></div>
    <p className="pacin-trio-status" aria-live="polite">{drill.goal} · modulated tone · haptics optional · local only</p>
  </div>;
}

function LeapMiniGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const physicsRef = useRef({ x: 100, y: 276, vy: 0, onGround: true, landed: new Set<number>() });
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState("Tap LEAP to clear the platforms.");
  const platforms = [
    { x: 60, y: 310, w: 120 },
    { x: 220, y: 260, w: 100 },
    { x: 360, y: 200, w: 110 },
    { x: 180, y: 140, w: 90 },
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    let frame = 0;
    const draw = () => {
      const physics = physicsRef.current;
      if (!physics.onGround) {
        const previousBottom = physics.y + 28;
        physics.vy += 0.62;
        physics.y += physics.vy;
        const landingIndex = platforms.findIndex((platform) => physics.vy >= 0 && previousBottom <= platform.y && physics.y + 28 >= platform.y && physics.x + 26 > platform.x && physics.x < platform.x + platform.w);
        if (landingIndex >= 0) {
          physics.y = platforms[landingIndex].y - 28;
          physics.vy = 0;
          physics.onGround = true;
          if (!physics.landed.has(landingIndex)) {
            physics.landed.add(landingIndex);
            setScore((current) => current + (landingIndex === platforms.length - 1 ? 25 : 10));
            setStatus(landingIndex === platforms.length - 1 ? "Top platform secured." : "Platform secured. Keep climbing.");
          }
        } else if (physics.y > canvas.height + 30) {
          physics.x = 100;
          physics.y = 276;
          physics.vy = 0;
          physics.onGround = true;
          physics.landed.clear();
          setStatus("Reset after the fall. Try a shorter timing window.");
        }
      }

      context.clearRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = "#0a1f18";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = "#173b2a";
      context.fillRect(0, 330, canvas.width, 30);
      platforms.forEach((platform, index) => {
        context.fillStyle = index === platforms.length - 1 ? "#ffb347" : "#5fbf7a";
        context.fillRect(platform.x, platform.y, platform.w, 10);
        context.fillStyle = "rgba(255,255,255,.14)";
        context.fillRect(platform.x + 8, platform.y + 3, Math.max(16, platform.w - 20), 2);
      });
      context.fillStyle = "#ff8c1a";
      context.beginPath();
      context.arc(physics.x + 13, physics.y + 12, 13, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#f6e4bd";
      context.beginPath();
      context.arc(physics.x + 9, physics.y + 10, 2, 0, Math.PI * 2);
      context.arc(physics.x + 18, physics.y + 10, 2, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#b6f5c0";
      context.font = "bold 13px ui-monospace, monospace";
      context.fillText("LEAP RUN · LOCAL PRACTICE", 16, 24);
      context.fillText(`SCORE ${score}`, 420, 24);
      frame = window.requestAnimationFrame(draw);
    };
    frame = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(frame);
  }, [score]);

  const jump = () => {
    const physics = physicsRef.current;
    if (!physics.onGround) return;
    physics.vy = -12;
    physics.onGround = false;
    pulseDevice();
    setStatus("Airborne. Land on the next green platform.");
  };
  const reset = () => {
    physicsRef.current = { x: 100, y: 276, vy: 0, onGround: true, landed: new Set<number>() };
    setScore(0);
    setStatus("Tap LEAP to clear the platforms.");
    pulseDevice();
  };

  return <div className="pacin-trio-card">
    <canvas ref={canvasRef} className="pacin-trio-canvas" width={520} height={360} onClick={jump} aria-label="PacinLeap local platform canvas" />
    <div className="pacin-trio-actions"><button type="button" className="pacin-trio-primary" onClick={jump}>LEAP</button><button type="button" className="pacin-trio-secondary" onClick={reset}><RotateCcw size={14} /> Reset</button><span className="pacin-trio-stat">Score: <b>{score}</b></span></div>
    <p className="pacin-trio-status" aria-live="polite">{status}</p>
  </div>;
}

function PerimeterMiniGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [draft, setDraft] = useState<Set<string>>(new Set());
  const [claimed, setClaimed] = useState<Set<string>>(new Set());
  const [status, setStatus] = useState("Tap cells to paint a perimeter, then claim the area.");
  const columns = 13;
  const rows = 9;
  const cellWidth = 520 / columns;
  const cellHeight = 360 / rows;
  const area = Math.round((claimed.size / (columns * rows)) * 100);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "#0a1f18";
    context.fillRect(0, 0, canvas.width, canvas.height);
    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        const key = `${row}:${column}`;
        context.fillStyle = claimed.has(key) ? "#4caf7a" : draft.has(key) ? "#ff8c1a" : "#163927";
        context.fillRect(column * cellWidth + 2, row * cellHeight + 2, cellWidth - 4, cellHeight - 4);
        context.strokeStyle = "rgba(182,245,192,.2)";
        context.strokeRect(column * cellWidth + 2, row * cellHeight + 2, cellWidth - 4, cellHeight - 4);
      }
    }
    context.fillStyle = "#b6f5c0";
    context.font = "bold 13px ui-monospace, monospace";
    context.fillText("PERIMETER CLAIM GRID", 16, 24);
    context.fillText(`${area}% CLAIMED`, 410, 24);
  }, [area, claimed, draft]);

  const toggleCell = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const bounds = canvas.getBoundingClientRect();
    const column = Math.floor(((event.clientX - bounds.left) / bounds.width) * columns);
    const row = Math.floor(((event.clientY - bounds.top) / bounds.height) * rows);
    if (row < 0 || row >= rows || column < 0 || column >= columns) return;
    const key = `${row}:${column}`;
    setDraft((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
    pulseDevice();
  };
  const clear = () => { setDraft(new Set()); setClaimed(new Set()); setStatus("Perimeter cleared. Paint a fresh route."); };
  const claim = () => { setClaimed(new Set(draft)); setStatus(draft.size ? "Area claimed and recorded locally." : "Paint cells before claiming an area."); pulseDevice(); };

  return <div className="pacin-trio-card">
    <canvas ref={canvasRef} className="pacin-trio-canvas" width={520} height={360} onClick={toggleCell} aria-label="PacinPerimeter local territory canvas" />
    <div className="pacin-trio-actions"><button type="button" className="pacin-trio-primary" onClick={clear}>Clear</button><button type="button" className="pacin-trio-secondary" onClick={claim}>Claim</button><span className="pacin-trio-stat">Area: <b>{area}%</b></span></div>
    <p className="pacin-trio-status" aria-live="polite">{status}</p>
  </div>;
}

function ChessMiniGame() {
  const initial = ["♜", "♞", "♝", "♛", "♟", "♟", "♟", "♟", "♙", "♙", "♙", "♙", "♖", "♘", "♗", "♕"];
  const [pieces, setPieces] = useState(initial);
  const [selected, setSelected] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [hint, setHint] = useState<number | null>(null);
  const selectSquare = (index: number) => {
    if (selected === null) { setSelected(index); return; }
    if (selected === index) { setSelected(null); return; }
    setPieces((current) => current.map((piece, position) => position === index ? current[selected] : position === selected ? current[index] : piece));
    setMoves((current) => current + 1);
    setSelected(null);
    setHint(null);
    pulseDevice();
  };
  const reset = () => { setPieces(initial); setSelected(null); setMoves(0); setHint(null); };
  const solve = () => { setHint((moves + 5) % 16); setSelected(null); };
  return <div className="pacin-trio-card">
    <div className="pacin-trio-chess-board" role="grid" aria-label="PacinChess 4 by 4 practice board">{pieces.map((piece, index) => <button type="button" role="gridcell" key={`${index}-${piece}`} className={`${(Math.floor(index / 4) + index) % 2 ? "dark" : "light"} ${selected === index ? "selected" : ""} ${hint === index ? "hint" : ""}`} onClick={() => selectSquare(index)} aria-label={`Chess square ${index + 1} ${piece}`}>{piece}</button>)}</div>
    <div className="pacin-trio-actions"><button type="button" className="pacin-trio-primary" onClick={reset}>New</button><button type="button" className="pacin-trio-secondary" onClick={solve}><Lightbulb size={14} /> Hint</button><span className="pacin-trio-stat">Moves: <b>{moves}</b></span></div>
    <p className="pacin-trio-status" aria-live="polite">{hint === null ? "Select two squares to make a local practice swap." : "Hint square highlighted."}</p>
  </div>;
}

export default function PacinTrio() {
  const [, navigate] = useLocation();
  const [tab, setTab] = useState<TrioTab>("leap");
  const meta = TAB_META[tab];
  return <main className="pacin-trio-shell">
    <section className="pacin-trio-hub" aria-label="Pacin Trio one-box hub">
      <header className="pacin-trio-header"><button type="button" className="pacin-trio-back" onClick={() => navigate("/")}><ArrowLeft size={15} /> Hub</button><div className="pacin-trio-title"><img src={meta.logo} alt="PacinGuy Productions- PcinGame Universe" /><div><h1>Pacin Trio <span>• One Box</span></h1><p>Leap · Perimeter · Chess</p></div></div><span className="pacin-trio-badge">LOCAL READY</span></header>
      <div className="pacin-trio-logo-row" aria-label="Pacin Trio module shortcuts">{(Object.keys(TAB_META) as TrioTab[]).map((item) => <button type="button" key={item} className={tab === item ? "active" : ""} onClick={() => setTab(item)} aria-label={`Open ${TAB_META[item].title} tab`}><img src={TAB_META[item].logo} alt="PacinGuy Productions- PcinGame Universe" /></button>)}</div>
      <nav className="pacin-trio-tabs" aria-label="Pacin Trio games">{(Object.keys(TAB_META) as TrioTab[]).map((item) => <button type="button" key={item} className={tab === item ? "on" : ""} onClick={() => setTab(item)} aria-selected={tab === item}>{TAB_META[item].icon} {TAB_META[item].label}</button>)}</nav>
      <div className="pacin-trio-view-head"><div><span>ACTIVE MODULE</span><h2>{meta.title}</h2></div><button type="button" className="pacin-trio-launch" onClick={() => navigate(meta.route)}><ExternalLink size={14} /> Open full module</button></div>
      {tab === "flow" && <FlowMiniGame />}
      {tab === "leap" && <LeapMiniGame />}
      {tab === "perimeter" && <PerimeterMiniGame />}
      {tab === "chess" && <ChessMiniGame />}
      <footer className="pacin-trio-footer"><Trophy size={14} /> Three focused tools. One local launch pad. <span>State stays on this device.</span></footer>
    </section>
  </main>;
}
