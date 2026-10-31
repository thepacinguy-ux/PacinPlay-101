import { useEffect, useState } from "react";
import { ArrowLeft, Camera, CarFront, Crosshair, Lightbulb, Volume2, VolumeX, RotateCcw, Radar, ShieldCheck, SunMedium, Target } from "lucide-react";
import { useLocation } from "wouter";
import ProductionCredit from "@/components/ProductionCredit";
import { PACINPERIMETER_LOGO } from "@/const";
import { PERIMETER_ASSETS, PERIMETER_SIZE, beginPerimeterBattle, canPlacePerimeterAsset, clearPerimeterDeployment, countPerimeterCells, createPerimeterState, executePerimeterAiStrike, getPerimeterPlacementCells, isPerimeterSetupComplete, isPerimeterTerminal, perimeterAssetAt, perimeterCoordinate, placePerimeterAsset, removePerimeterAsset, selectPerimeterAsset, strikePerimeterTarget, togglePerimeterOrientation, type PerimeterCell, type PerimeterState } from "@shared/pacinPerimeter";

function Cell({ value, phase, revealAsset, active, preview, invalid, onClick, onPointerEnter, label }: { value: PerimeterCell; phase: PerimeterState["phase"]; revealAsset?: boolean; active?: boolean; preview?: boolean; invalid?: boolean; onClick?: () => void; onPointerEnter?: () => void; label: string }) {
  const stateClass = value === 3 ? "hit" : value === 2 ? "miss" : value === 1 ? "asset" : "fog";
  const graphic = value === 3 ? "×" : value === 2 ? "○" : value === 1 && revealAsset ? "◆" : "";
  return <button type="button" style={{ touchAction: "manipulation" }} className={`perimeter-cell cell-${stateClass} ${revealAsset && value === 1 ? "cell-node-visible" : ""} ${active ? "cell-tap-active" : ""} ${preview ? "cell-placement-preview" : ""} ${invalid ? "cell-placement-invalid" : ""}`} onClick={onClick} onPointerEnter={onPointerEnter} disabled={!onClick || isPerimeterTerminal({ phase } as PerimeterState)} aria-label={`${label} ${stateClass}${preview ? " valid deployment preview" : invalid ? " invalid deployment preview" : ""}${revealAsset && value === 1 ? " hardware node deployed" : ""}`}><span aria-hidden="true">{graphic}</span></button>;
}

const ASSET_GLYPHS = { C: <Crosshair size={18} />, S: <SunMedium size={18} />, A: <Camera size={18} />, L: <Lightbulb size={18} />, T: <CarFront size={18} /> } as const;

function Grid({ grid, phase, target, revealAssets, activeCoordinate, previewCoordinates, invalidCoordinates, onCell, onPreview }: { grid: PerimeterCell[][]; phase: PerimeterState["phase"]; target?: boolean; revealAssets?: boolean; activeCoordinate?: string | null; previewCoordinates?: Set<string>; invalidCoordinates?: Set<string>; onCell?: (row: number, col: number) => void; onPreview?: (row: number, col: number) => void }) {
  return <div className={`perimeter-board ${target ? "target-board" : "operator-board"}`} aria-label={target ? "PacinPerimeter Target Grid" : "PacinPerimeter Operator Grid"}>{grid.map((row, rowIndex) => row.map((cell, colIndex) => { const coordinate = perimeterCoordinate(rowIndex, colIndex); return <Cell key={`${rowIndex}-${colIndex}`} value={cell} phase={phase} revealAsset={revealAssets} active={activeCoordinate === coordinate} preview={previewCoordinates?.has(coordinate)} invalid={invalidCoordinates?.has(coordinate)} onClick={onCell ? () => onCell(rowIndex, colIndex) : undefined} onPointerEnter={onPreview ? () => onPreview(rowIndex, colIndex) : undefined} label={`${target ? "Target" : "Operator"} ${coordinate}`} />; }))}</div>;
}

export default function PacinPerimeter() {
  const [, navigate] = useLocation();
  const [state, setState] = useState<PerimeterState>(() => createPerimeterState());
  const [muted, setMuted] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [aiPending, setAiPending] = useState(false);
  const [activeCoordinate, setActiveCoordinate] = useState<string | null>(null);
  const [placementHover, setPlacementHover] = useState<{ row: number; col: number } | null>(null);

  const playSfx = (frequency: number) => {
    if (!musicEnabled || typeof window === "undefined") return;
    try { const AudioCtor = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext; if (!AudioCtor) return; const audio = new AudioCtor(); const oscillator = audio.createOscillator(); const gain = audio.createGain(); oscillator.frequency.value = frequency; gain.gain.setValueAtTime(0.05, audio.currentTime); gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.12); oscillator.connect(gain).connect(audio.destination); oscillator.start(); oscillator.stop(audio.currentTime + 0.12); window.setTimeout(() => void audio.close(), 180); } catch { /* optional audio */ }
  };
  const speak = (text: string) => { if (!muted && typeof window !== "undefined" && "speechSynthesis" in window) { window.speechSynthesis.cancel(); window.speechSynthesis.speak(new SpeechSynthesisUtterance(text)); } };
  const update = (next: PerimeterState, voice?: string) => { setState(next); if (voice) speak(voice); };

  useEffect(() => () => { if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel(); }, []);
  useEffect(() => {
    if (state.phase !== "battle" || state.turn !== "saboteur") return;
    setAiPending(true);
    const timer = window.setTimeout(() => { setState((current) => executePerimeterAiStrike(current)); setAiPending(false); }, 850);
    return () => window.clearTimeout(timer);
  }, [state.phase, state.turn]);

  const placeAsset = (row: number, col: number) => { playSfx(330); const placedAsset = perimeterAssetAt(state, row, col); if (placedAsset) { update(removePerimeterAsset(state, placedAsset), `${placedAsset} deployment removed.`); return; } update(placePerimeterAsset(state, row, col), "Asset placement updated."); };
  const previewPlacement = (row: number, col: number) => { if (state.phase === "setup" && state.selectedAsset) setPlacementHover({ row, col }); };
  const strike = (row: number, col: number) => { playSfx(220); if (state.turn !== "operator") return; setActiveCoordinate(perimeterCoordinate(row, col)); const next = strikePerimeterTarget(state, row, col); update(next, next.hits > state.hits ? "Hit." : "Miss."); };
  const startBattle = () => update(beginPerimeterBattle(state), "Kinetic phase active. Strike the target grid.");
  const reset = () => { setAiPending(false); setActiveCoordinate(null); setPlacementHover(null); update(createPerimeterState()); };
  const clearDeployment = () => { setPlacementHover(null); update(clearPerimeterDeployment(state), "Operator grid cleared."); };
  const setupComplete = isPerimeterSetupComplete(state);
  const hoverCells = placementHover ? getPerimeterPlacementCells(state, placementHover.row, placementHover.col) : [];
  const previewCoordinates = new Set(hoverCells.filter(([row, col]) => row >= 0 && col >= 0 && row < PERIMETER_SIZE && col < PERIMETER_SIZE).map(([row, col]) => perimeterCoordinate(row, col)));
  const validPlacement = placementHover ? canPlacePerimeterAsset(state.operatorGrid, placementHover.row, placementHover.col, state.operatorAssets.find((asset) => asset.key === state.selectedAsset)?.size ?? 0, state.orientation) : false;
  const invalidCoordinates = validPlacement ? new Set<string>() : previewCoordinates;
  const terminal = state.phase === "operator_win" ? "PERIMETER SECURED" : state.phase === "saboteur_win" ? "OPERATOR GRID COMPROMISED" : state.phase === "battle" ? "OPERATOR INITIATIVE" : setupComplete ? "KINETIC READY" : "SETUP REQUIRED";

  return <main className={`mini-game-shell pacin-perimeter-shell ${state.phase}-phase`}>
    <header className="mini-game-topbar"><button type="button" className="mini-back-btn" onClick={() => navigate("/")}><ArrowLeft size={17} /> PacinGame</button><img className="mini-game-logo" src={PACINPERIMETER_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><span className="mini-game-badge">OFFLINE READY</span><button type="button" className="perimeter-sound-btn" onClick={() => setMuted((value) => !value)} aria-label={muted ? "Enable auditory feedback" : "Mute auditory feedback"}>{muted ? <VolumeX size={16} /> : <Volume2 size={16} />}</button><button type="button" className="perimeter-music-toggle" onClick={() => setMusicEnabled((value) => !value)}>{musicEnabled ? "MUSIC: ON" : "MUSIC: OFF"}</button></header>
    <section className="mini-game-hero"><span className="mini-game-kicker"><Radar size={15} /> MODULE 6 · BLIND GRID</span><h1>PacinPerimeter <span>TACTICAL STRIKE</span></h1><p>Deploy the five hardware assets, synchronize both 10×10 matrices, and clear the enemy perimeter through deliberate coordinate strikes.</p></section>
    <section className="perimeter-status-bar"><div><span>STATUS</span><strong>{terminal}</strong></div><div><span>{state.phase === "setup" ? "ASSETS LOCKED" : "TARGET NODES"}</span><strong>{state.phase === "setup" ? `${state.operatorAssets.filter((asset) => asset.placed).length} / 5` : `${state.hits} / 17`}</strong></div><div><span>STRIKE RECORD</span><strong>{state.hits}H · {state.misses}M</strong></div></section>
    {state.phase === "setup" && <section className="perimeter-setup-panel"><div><span className="rules-label">ASSET DEPLOYMENT PERIMETER</span><h2>Lock your hardware grid.</h2><p>Tap an open coordinate to place the selected asset. Rotate the orientation before each placement.</p></div><div className="perimeter-asset-controls">{state.operatorAssets.map((asset) => <button key={asset.key} type="button" className={`perimeter-asset-btn ${asset.placed ? "placed" : ""} ${state.selectedAsset === asset.key ? "selected" : ""}`} onClick={() => update(selectPerimeterAsset(state, asset.key))} disabled={asset.placed}><b className="perimeter-asset-glyph" aria-hidden="true">{ASSET_GLYPHS[asset.key as keyof typeof ASSET_GLYPHS]}</b><span>{asset.name}</span><small>{asset.placed ? "LOCKED" : `${asset.size} NODES`}</small></button>)}</div><div className="perimeter-setup-actions"><button type="button" className="mini-secondary-btn" onClick={() => update(togglePerimeterOrientation(state))}>Orientation: {state.orientation}</button><button type="button" className="mini-secondary-btn" onClick={clearDeployment}>Clear grid</button><button type="button" className="mini-primary-btn" onClick={startBattle} disabled={!setupComplete}><ShieldCheck size={16} /> Initiate Kinetic Phase</button></div></section>}
    <section className="perimeter-layout"><div className="perimeter-panel"><div className="perimeter-grid-heading"><div><span className="rules-label">TARGET GRID</span><small>Blind enemy perimeter</small></div>{state.phase === "battle" && <Target size={18} />}</div><Grid grid={state.saboteurGrid} phase={state.phase} target={state.phase !== "setup"} activeCoordinate={activeCoordinate} onCell={state.phase === "battle" && state.turn === "operator" && !aiPending ? strike : undefined} /><div className="perimeter-grid-heading operator-heading"><div><span className="rules-label">OPERATOR GRID</span><small>Your deployed hardware</small></div><Crosshair size={18} /></div><Grid grid={state.operatorGrid} phase={state.phase} revealAssets previewCoordinates={state.phase === "setup" ? previewCoordinates : undefined} invalidCoordinates={state.phase === "setup" ? invalidCoordinates : undefined} onCell={state.phase === "setup" ? placeAsset : undefined} onPreview={state.phase === "setup" ? previewPlacement : undefined} /></div><details open className="mini-game-rules perimeter-collapsible"><summary>TACTICAL READOUT <span>▼</span></summary><div className="perimeter-collapsible-body"><span className="rules-label">TACTICAL READOUT</span><h2>{state.phase === "setup" ? "Deploy before you strike." : "Read the blind perimeter."}</h2><p>{state.message}</p>{PERIMETER_ASSETS.map((asset) => <div key={asset.key} className="ship-row"><span><Crosshair size={14} /> {asset.key} · {asset.name}</span><b>{asset.size}</b></div>)}<div className="perimeter-legend"><span><i className="legend-hit" /> Hit</span><span><i className="legend-miss" /> Miss</span><span><i className="legend-fog" /> Unexplored</span></div></div></details></section>
    <section className="perimeter-log"><div className="log-heading"><span>SYNTHESIZED OPERATOR MATRIX</span><small>{muted ? "AUDITORY FEEDBACK MUTED" : "AUDITORY FEEDBACK ACTIVE"}</small></div>{state.log.map((entry, index) => <p key={`${entry}-${index}`}>{entry}</p>)}{aiPending && <p className="ai-pending">&gt; SABOTEUR STRIKE PROCESSING...</p>}</section>
    <div className="mini-game-actions"><button type="button" className="mini-primary-btn" onClick={reset}><RotateCcw size={16} /> Reset perimeter</button>{isPerimeterTerminal(state) && <span className="perimeter-outcome">{state.phase === "operator_win" ? "Operational victory. All enemy hardware neutralized." : "Operational defeat. Recalibrate and redeploy."}</span>}</div>
    <ProductionCredit />
  </main>;
}
