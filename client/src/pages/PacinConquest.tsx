import { getBoundingClientRectSafe } from "@/lib/domMeasure";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Dice6, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { useLocation } from "wouter";
import { PACINCONQUEST_LOGO } from "@/const";
import { sounds } from "@/lib/sounds";
import { useHaptics } from "@/contexts/HapticsContext";
import { getUserAvatar, readUserProfile } from "@shared/userProfile";
import {
  beginPacinConquestAttack,
  beginPacinConquestFortify,
  claimPacinConquestTerritory,
  configurePacinConquest,
  PACIN_CONQUEST_CONTINENTS,
  createPacinConquestState,
  deployPacinConquestRecruit,
  endPacinConquestTurn,
  PACIN_CONQUEST_CONTINENT_COLORS,
  PACIN_CONQUEST_HIDDEN_MAP_CONNECTIONS,
  PACIN_CONQUEST_MAP_POSITIONS,
  PACIN_CONQUEST_PLAYER_COLORS,
  PACIN_CONQUEST_PLAYER_COLOR_HEX,
  movePacinConquestTroops,
  resolvePacinConquestBattle,
  resetPacinConquest,
  selectPacinConquestAttacker,
  simulatePacinConquestAiTurn,
  startPacinConquest,
  type ConquestPhase,
  type ConquestState,
} from "@shared/pacinConquest";

const phaseLabel: Record<ConquestPhase, string> = { setup: "SYSTEM STANDBY", claim: "CLAIM PHASE", recruit: "REINFORCEMENT", attack: "ATTACK", fortify: "FORTIFICATION", complete: "PROTOCOL COMPLETE" };
const conquestVibe = (pattern: number | number[]) => { if (typeof navigator === "undefined" || !("vibrate" in navigator)) return; try { navigator.vibrate(pattern); } catch {} };

const PACIN_CONQUEST_IMAGE_POSITIONS: Record<string, { x: number; y: number }> = {
  alaska: { x: 7, y: 20 }, "nw-territory": { x: 15, y: 20 }, alberta: { x: 16, y: 29 }, ontario: { x: 24, y: 30 }, quebec: { x: 30, y: 29 }, "western-us": { x: 15, y: 39 }, "eastern-us": { x: 25, y: 39 }, "central-america": { x: 19, y: 50 }, greenland: { x: 32, y: 14 },
  venezuela: { x: 22, y: 57 }, peru: { x: 25, y: 67 }, brazil: { x: 34, y: 65 }, argentina: { x: 27, y: 78 },
  iceland: { x: 43, y: 22 }, "great-britain": { x: 45, y: 29 }, scandinavia: { x: 52, y: 20 }, "northern-europe": { x: 53, y: 29 }, "western-europe": { x: 47, y: 35 }, "southern-europe": { x: 54, y: 37 }, ukraine: { x: 63, y: 23 },
  "north-africa": { x: 47, y: 47 }, egypt: { x: 55, y: 47 }, congo: { x: 51, y: 59 }, "east-africa": { x: 57, y: 58 }, "south-africa": { x: 51, y: 72 }, madagascar: { x: 62, y: 72 },
  ural: { x: 68, y: 19 }, siberia: { x: 77, y: 14 }, yakutsk: { x: 86, y: 14 }, irkutsk: { x: 82, y: 23 }, kamchatka: { x: 94, y: 19 }, mongolia: { x: 79, y: 29 }, japan: { x: 91, y: 35 }, china: { x: 75, y: 36 }, india: { x: 68, y: 43 }, afghanistan: { x: 67, y: 31 }, "middle-east": { x: 61, y: 40 }, siam: { x: 77, y: 47 },
  indonesia: { x: 78, y: 57 }, "new-guinea": { x: 90, y: 58 }, "western-australia": { x: 82, y: 72 }, "eastern-australia": { x: 91, y: 74 },
};
const PacinConquestImagePosition = (territoryId: string) => PACIN_CONQUEST_IMAGE_POSITIONS[territoryId] ?? { x: 50, y: 50 };
const CONQUEST_HIGH_CONTRAST_COLORS = { OP: "#ff0000", AI: "#0066ff", green: "#00aa00", yellow: "#ffcc00", NEUTRAL: "#64748b" } as const;
type MoveFeedback = { from: string; to: string; amount: number; message: string; kind: "move" | "attack" | "capture" };

export default function PacinConquest() {
  const [, navigate] = useLocation();
  const profile = useMemo(() => readUserProfile(), []);
  const avatar = getUserAvatar(profile.avatarId);
  const [state, setState] = useState<ConquestState>(() => createPacinConquestState());
  const [muted, setMuted] = useState(() => localStorage.getItem("pacinplay:sound") === "false");
  const [showBattle, setShowBattle] = useState(false);
  const [fortifySource, setFortifySource] = useState<string | null>(null);
  const [rolling, setRolling] = useState(false);
  const [mapZoom, setMapZoom] = useState(1);
  const [mapPan, setMapPan] = useState({ x: 0, y: 0 });
  const [showMapHint, setShowMapHint] = useState(true);
  const [moveFeedback, setMoveFeedback] = useState<MoveFeedback | null>(null);
  const [showMoveLog, setShowMoveLog] = useState(false);
  const [pendingFortify, setPendingFortify] = useState<{ from: string; to: string; max: number } | null>(null);
  const [fortifyAmount, setFortifyAmount] = useState(1);
  const mapRef = useRef<HTMLDivElement | null>(null);
  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const gestureRef = useRef<{ startX: number; startY: number; startPan: { x: number; y: number }; moved: boolean; pinchDistance: number; pinchZoom: number } | null>(null);
  const suppressClickRef = useRef(false);
  const actionRef = useRef<{ from: string; to: string } | null>(null);
  const { vibrate } = useHaptics();

  const playSoftBattleSound = (kind: "dice" | "hit" | "capture") => {
    if (muted || typeof window === "undefined") return;
    const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const context = new AudioContextClass(); const oscillator = context.createOscillator(); const gain = context.createGain();
    const duration = kind === "capture" ? .5 : kind === "dice" ? .5 : .3;
    oscillator.type = kind === "dice" ? "triangle" : kind === "capture" ? "sine" : "square";
    oscillator.frequency.setValueAtTime(kind === "dice" ? 150 : kind === "capture" ? 720 : 95, context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(kind === "dice" ? 70 : kind === "capture" ? 980 : 55, context.currentTime + duration);
    gain.gain.setValueAtTime(.0001, context.currentTime); gain.gain.exponentialRampToValueAtTime(.15, context.currentTime + .01); gain.gain.exponentialRampToValueAtTime(.0001, context.currentTime + duration);
    oscillator.connect(gain).connect(context.destination); oscillator.start(); oscillator.stop(context.currentTime + duration + .02); window.setTimeout(() => void context.close(), 700);
  };
  const cue = (kind: "select" | "win" | "loss" | "invalid" | "combat" | "conquest") => {
    if (kind === "win" || kind === "conquest") vibrate("complete");
    else if (kind === "loss" || kind === "invalid") vibrate("error");
    else if (kind === "combat") vibrate("heavyTap");
    else vibrate("tap");
    if (kind === "select") conquestVibe(12);
    else if (kind === "combat") conquestVibe([30, 20, 30]);
    else if (kind === "conquest") conquestVibe([20, 40, 20, 60]);
    if (muted) return;
    if (kind === "select") sounds.playPieceSelect(); else if (kind === "win") sounds.playWin(); else if (kind === "invalid") sounds.playInvalid(); else if (kind === "combat") playSoftBattleSound("dice"); else if (kind === "conquest") { playSoftBattleSound("hit"); window.setTimeout(() => playSoftBattleSound("capture"), 180); }
  };
  const update = (next: ConquestState) => {
    const action = actionRef.current; actionRef.current = null;
    if (action) {
      const from = state.territories[action.from]; const to = state.territories[action.to]; const nextTo = next.territories[action.to];
      const amount = Math.max(1, (nextTo?.armies ?? to.armies) - to.armies);
      const kind = next.battle?.conquered ? "capture" : next.battle ? "attack" : "move";
      setMoveFeedback({ from: action.from, to: action.to, amount, kind, message: kind === "capture" ? `CAPTURED! ${to.name} is now YOURS - Moved ${next.battle?.movedArmies ?? amount} in` : kind === "attack" ? `⚔️ ATTACK: ${from.name} (${from.armies}) → ${to.name} (${to.armies}) - You sent ${next.battle?.attacker.length ?? 0} dice` : `🔴 YOU moved ${amount} troop${amount === 1 ? "" : "s"}: ${from.name} → ${to.name}` });
      window.setTimeout(() => setMoveFeedback(null), 2200);
    }
    setState(next);
    if (next.error) cue("invalid"); else if (next.battle) cue(next.battle.conquered ? "conquest" : "combat"); else cue("select");
    if (next.winner) cue(next.winner === "OP" ? "win" : "loss");
    if (next.battle) {
      setShowBattle(true);
      setRolling(true);
      window.setTimeout(() => setRolling(false), 520);
    }
  };

  const nextPhase = () => {
    if (state.phase === "setup") update(startPacinConquest(state));
    else if (state.phase === "recruit") update(beginPacinConquestAttack(state));
    else if (state.phase === "attack") update(beginPacinConquestFortify(state));
    else if (state.phase === "fortify") update(endPacinConquestTurn(state));
  };

  const onTerritory = (id: string) => {
    if (suppressClickRef.current) { suppressClickRef.current = false; return; }
    const territory = state.territories[id];
    if (!territory) return;
    if (state.phase === "claim") {
      if (territory.owner !== "NEUTRAL") update({ ...state, error: "That territory is already claimed. Select a neutral territory." });
      else update(claimPacinConquestTerritory(state, id));
    } else if (state.phase === "recruit") {
      if (fortifySource && territory.owner === "OP") { actionRef.current = { from: fortifySource, to: id }; update(movePacinConquestTroops(state, fortifySource, id)); setFortifySource(null); }
      else update(deployPacinConquestRecruit(state, id));
    } else if (state.phase === "attack") {
      if (territory.owner === "OP") update(selectPacinConquestAttacker(state, id));
      else if (state.selectedAttacker) { actionRef.current = { from: state.selectedAttacker, to: id }; update(resolvePacinConquestBattle(state, id)); }
      else update(selectPacinConquestAttacker(state, id));
    } else if (state.phase === "fortify") {
      if (territory.owner !== "OP") { update({ ...state, error: "Select an operator territory for troop movement." }); return; }
      if (!fortifySource) setFortifySource(id);
      else if (fortifySource === id) setFortifySource(null);
      else { setPendingFortify({ from: fortifySource, to: id, max: Math.max(1, state.territories[fortifySource].armies - 1) }); setFortifyAmount(1); }
    }
  };

  const confirmFortify = () => {
    if (!pendingFortify) return;
    actionRef.current = { from: pendingFortify.from, to: pendingFortify.to };
    update(movePacinConquestTroops(state, pendingFortify.from, pendingFortify.to, fortifyAmount));
    setPendingFortify(null); setFortifySource(null);
  };

  const clampMapPan = (pan: { x: number; y: number }, zoom = mapZoom) => {
    const rect = getBoundingClientRectSafe(mapRef.current);
    if (!rect || zoom <= 1) return { x: 0, y: 0 };
    const maxX = Math.max(0, (rect.width * zoom - rect.width) / 2);
    const maxY = Math.max(0, (rect.width * zoom - rect.height) / 2);
    return { x: Math.min(maxX, Math.max(-maxX, pan.x)), y: Math.min(maxY, Math.max(-maxY, pan.y)) };
  };
  const changeMapZoom = (nextZoom: number) => { const next = Math.min(3, Math.max(1, nextZoom)); setMapZoom(next); setMapPan((pan) => clampMapPan(pan, next)); };
  const pointerDistance = () => { const points = Array.from(pointersRef.current.values()); return points.length === 2 ? Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y) : 0; };
  const handleMapPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointersRef.current.size === 2) { gestureRef.current = { startX: 0, startY: 0, startPan: mapPan, moved: true, pinchDistance: pointerDistance(), pinchZoom: mapZoom }; return; }
    gestureRef.current = { startX: event.clientX, startY: event.clientY, startPan: mapPan, moved: false, pinchDistance: 0, pinchZoom: mapZoom };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };
  const handleMapPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(event.pointerId)) return;
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const gesture = gestureRef.current; if (!gesture) return;
    if (pointersRef.current.size === 2 && gesture.pinchDistance) { changeMapZoom(gesture.pinchZoom * (pointerDistance() / gesture.pinchDistance)); return; }
    const dx = event.clientX - gesture.startX; const dy = event.clientY - gesture.startY;
    if (Math.hypot(dx, dy) > 10) { gesture.moved = true; suppressClickRef.current = true; if (mapZoom > 1) setMapPan(clampMapPan({ x: gesture.startPan.x + dx, y: gesture.startPan.y + dy })); }
  };
  const handleMapPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(event.pointerId);
    if (pointersRef.current.size === 0) { if (gestureRef.current?.moved) window.setTimeout(() => { suppressClickRef.current = false; }, 0); gestureRef.current = null; }
  };
  const handleMapDoubleClick = () => { changeMapZoom(mapZoom > 1 ? 1 : 1.5); };

  useEffect(() => {
    if (state.turn !== "AI" || state.phase === "complete") return;
    const timer = window.setTimeout(() => {
      if (state.phase === "claim") {
        const neutral = Object.values(state.territories).find((territory) => territory.owner === "NEUTRAL");
        if (neutral) setState(claimPacinConquestTerritory(state, neutral.id));
      } else if (state.phase === "recruit") {
        const next = simulatePacinConquestAiTurn(state);
        update(next);
      } else if (state.phase === "fortify") {
        update(endPacinConquestTurn(state));
      }
    }, 900);
    return () => window.clearTimeout(timer);
  }, [state.turn, state.phase]);

  useEffect(() => { const timer = window.setTimeout(() => setShowMapHint(false), 3200); return () => window.clearTimeout(timer); }, []);

  const reset = () => { setState(resetPacinConquest()); setShowBattle(false); setFortifySource(null); setPendingFortify(null); setMapZoom(1); setMapPan({ x: 0, y: 0 }); cue("select"); };
  const configure = (key: "playerCount" | "operatorColor", value: string) => update(configurePacinConquest(state, key === "playerCount" ? { playerCount: Number(value) as 2 | 3 | 4 } : { operatorColor: value as ConquestState["setup"]["operatorColor"] }));
  const buttonLabel = state.phase === "setup" ? "Initialize Claim Phase" : state.phase === "claim" ? "Claim Territories on Map" : state.phase === "recruit" ? "Begin Attack Phase" : state.phase === "attack" ? "Begin Fortification" : state.phase === "fortify" ? "End Operator Turn" : "Reset Protocol";
  const phaseHelp = state.phase === "recruit" ? `Deploy ${state.recruits} troop${state.recruits === 1 ? "" : "s"} to blue territories, or select a blue origin then a connected blue destination to move troops.` : state.phase === "claim" ? `Claim a neutral territory for the ${state.turn === "OP" ? "operator" : "Hostile Virtual Opponent"}. ${42 - state.claimIndex} territories remain.` : state.phase === "attack" ? "Select a blue territory with 2+ troops, then an adjacent red territory." : state.phase === "fortify" ? "Select a connected blue origin and destination to move troops, or end the turn." : state.phase === "setup" ? "Choose the player count and operator color, then initialize the classic claim phase." : state.phase === "complete" ? `${state.winner === "OP" ? "MISSION ACCOMPLISHED" : "PROTOCOL FAILED"}.` : "";
  const mapTerritories = Object.values(state.territories);
  const controlled = mapTerritories.filter((territory) => territory.owner === "OP").length;
  const hostile = Object.values(state.territories).filter((territory) => territory.owner === "AI").length;
  const leader = hostile > controlled ? "Blue" : "You";
  const continentSummary = (Object.keys(PACIN_CONQUEST_CONTINENTS) as ConquestState["territories"][string]["continent"][]).map((continent) => ({ continent, owned: mapTerritories.filter((territory) => territory.continent === continent && territory.owner === "OP").length, total: mapTerritories.filter((territory) => territory.continent === continent).length }));
  const aiColorForTerritory = (territoryId: string) => PACIN_CONQUEST_PLAYER_COLORS[(territoryId.split("").reduce((sum, character) => sum + character.charCodeAt(0), 0) + 1) % PACIN_CONQUEST_PLAYER_COLORS.length];
  const territoryFill = (territory: ConquestState["territories"][string]) => territory.owner === "OP" ? PACIN_CONQUEST_PLAYER_COLOR_HEX[state.setup.operatorColor] : territory.owner === "AI" ? PACIN_CONQUEST_PLAYER_COLOR_HEX[aiColorForTerritory(territory.id)] : PACIN_CONQUEST_CONTINENT_COLORS[territory.continent];

  return <main className="pacinconquest-enterprise">
    <aside className="pacinconquest-sidebar">
      <button className="pacinconquest-back" type="button" onClick={() => navigate("/")}><ArrowLeft size={15} /> Hub</button>
      <div className="pacinconquest-brand"><img src={PACINCONQUEST_LOGO} alt="PacinPlay" /><h1>PacinConquest</h1><span>ENTERPRISE GLOBAL STRATEGY</span></div>
      <div className="pacinconquest-operator"><span style={{ borderColor: profile.badgeColor }}>{avatar.emoji}</span><b>OP: {profile.name.toUpperCase()}</b></div>
      <div className="pacinconquest-status"><div className="pacinconquest-status-head"><strong>{phaseLabel[state.phase]}</strong><span>{state.turn === "OP" ? "OPERATOR" : "HOSTILE VIRTUAL OPPONENT"}</span></div><div className="pacinconquest-stat-row"><b>{controlled}</b><small>BLUE CONTROL</small><b>{hostile}</b><small>RED CONTROL</small></div><div className="pacinconquest-troops">REINFORCEMENTS: <strong>{state.recruits}</strong></div></div>
      <p className="pacinconquest-help">{phaseHelp}</p>
      <div className="pacinconquest-log" aria-live="polite">{state.log.map((entry, index) => <div key={`${entry}-${index}`}>{entry}</div>)}</div>
      <button className="pacinconquest-action" type="button" disabled={state.phase === "claim" || state.turn !== "OP" || (state.phase === "recruit" && state.recruits > 0)} onClick={state.phase === "complete" ? reset : nextPhase}>{buttonLabel}</button>
      <button className="pacinconquest-reset" type="button" onClick={reset}><RotateCcw size={14} /> Reset Board</button>
      <button className="pacinconquest-sound" type="button" onClick={() => { const next = !muted; setMuted(next); localStorage.setItem("pacinplay:sound", String(!next)); }}>{muted ? <VolumeX size={14} /> : <Volume2 size={14} />} {muted ? "Sound Off" : "Sound On"}</button>
    </aside>

    <section className="pacinconquest-main">
      <div className="pacinconquest-main-header"><div><span>CLASSIC RISK PROTOCOL · ORIGINAL ATLAS MAP</span><h2>Global Territory Allocation</h2></div><div className="pacinconquest-rule-chip"><Dice6 size={16} /> ATTACK ≤ 3 · DEFENSE ≤ 2 · TIES DEFEND</div></div>
      <div className="pacinconquest-phase-bar" aria-label="Turn phase status"><strong>{state.turn === "OP" ? "YOU" : "AI TURN"}</strong><span className={state.phase === "recruit" ? "active" : ""}>REINFORCE</span><b>›</b><span className={state.phase === "attack" ? "active" : ""}>ATTACK</span><b>›</b><span className={state.phase === "fortify" ? "active" : ""}>FORTIFY</span><span className="pacinconquest-phase-armies">ARMIES LEFT: {state.recruits}</span><span className="pacinconquest-phase-progress">You: {controlled}/42 · Leader: {leader} {Math.max(controlled, hostile)}/42</span></div>
      <div className="pacinconquest-classic-strip" role="note"><strong>{phaseLabel[state.phase]}</strong><span>42 territories</span><span>6 continent bonuses</span><span>claim → reinforce → attack → fortify</span><span>Alaska ↔ Kamchatka sea route active</span></div>
      {state.phase === "setup" && <section className="pacinconquest-setup-matrix" aria-label="PacinConquest setup matrix"><label><small>PLAYERS</small><select value={state.setup.playerCount} onChange={(event) => configure("playerCount", event.target.value)}>{[2, 3, 4].map((count) => <option value={count} key={count}>{count} Players</option>)}</select></label><label><small>OPERATOR COLOR</small><select value={state.setup.operatorColor} onChange={(event) => configure("operatorColor", event.target.value)}>{PACIN_CONQUEST_PLAYER_COLORS.slice(0, 4).map((color) => <option value={color} key={color}>{color[0].toUpperCase() + color.slice(1)}</option>)}</select></label><span className="pacinconquest-color-preview" style={{ background: PACIN_CONQUEST_PLAYER_COLOR_HEX[state.setup.operatorColor] }} aria-label={`${state.setup.operatorColor} operator color`} /><div className="pacinconquest-color-legend" aria-label="Player color legend">{PACIN_CONQUEST_PLAYER_COLORS.slice(0, state.setup.playerCount).map((color, index) => <span key={color}><i style={{ background: PACIN_CONQUEST_PLAYER_COLOR_HEX[color] }} />{index === 0 ? "YOU" : `AI ${index}`}</span>)}</div></section>}
      <div className="pacinconquest-kpi-row"><div><small>BOARD COVERAGE</small><strong>{controlled} / 42</strong><span>territories controlled</span></div><div><small>CONTINENTS</small><strong>6</strong><span>bonus schedules</span></div><div><small>ACTIVE PHASE</small><strong>{phaseLabel[state.phase]}</strong><span>{state.turn === "OP" ? "Operator queue" : "AI queue"}</span></div><div><small>KC PROTOCOL</small><strong>LIVE</strong><span>local simulation</span></div></div>
      <div className="pacinconquest-continent-legend" aria-label="Continent bonus legend">{continentSummary.map(({ continent, owned, total }) => <span key={continent} title={`${PACIN_CONQUEST_CONTINENTS[continent].name}: +${PACIN_CONQUEST_CONTINENTS[continent].bonus} armies`}><i style={{ background: PACIN_CONQUEST_CONTINENT_COLORS[continent] }} />{PACIN_CONQUEST_CONTINENTS[continent].name} <b>{owned}/{total}</b> <small>+{PACIN_CONQUEST_CONTINENTS[continent].bonus}</small></span>)}</div>
      <div className="pacinconquest-map-tools"><span>ATLAS MAP · TAP TO SELECT · DRAG TO PAN</span><label>ZOOM <input type="range" min="1" max="3" step="0.1" value={mapZoom} onChange={(event) => changeMapZoom(Number(event.target.value))} aria-label="Map zoom" /></label><button type="button" onClick={() => changeMapZoom(mapZoom - .5)} aria-label="Zoom out">−</button><button type="button" onClick={() => changeMapZoom(mapZoom + .5)} aria-label="Zoom in">+</button><button type="button" onClick={() => { setMapZoom(1); setMapPan({ x: 0, y: 0 }); }}>RESET</button></div>
      <div ref={mapRef} className="pacinconquest-geographic-map pacinconquest-image-map pacinconquest-map-viewport" aria-label="42-territory atlas map" onPointerDown={handleMapPointerDown} onPointerMove={handleMapPointerMove} onPointerUp={handleMapPointerUp} onPointerCancel={handleMapPointerUp} onDoubleClick={handleMapDoubleClick}>
        <div className="pacinconquest-map-label"><span>GLOBAL COMMAND MAP · SUPPLIED ATLAS</span><strong>42 TERRITORIES · TAP A BADGE TO PLAY</strong></div>
        {showMapHint && <div className="pacinconquest-map-hint">Pinch to zoom · Drag to move map</div>}
        {moveFeedback && <div className={`pacinconquest-move-banner ${moveFeedback.kind}`}><strong>{moveFeedback.message}</strong><span>{moveFeedback.from} → {moveFeedback.to} : +{moveFeedback.amount} troops</span></div>}
        <button type="button" className="pacinconquest-map-log-button" onClick={(event) => { event.stopPropagation(); setShowMoveLog((value) => !value); }}>LOG</button>
        {showMoveLog && <div className="pacinconquest-map-log-panel">{state.log.slice(-5).map((entry, index) => <div key={`${entry}-${index}`}>{entry}</div>)}</div>}
        <div className="pacinconquest-image-map-stage" style={{ transform: `translate(${mapPan.x}px, ${mapPan.y}px) scale(${mapZoom})` }}>
          <img className="pacinconquest-map-image" src="/assets/pacinconquest_map.png" alt="PacinConquest atlas world map" draggable="false" />
          {moveFeedback && <><svg className="pacinconquest-attack-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><line x1={PacinConquestImagePosition(moveFeedback.from).x} y1={PacinConquestImagePosition(moveFeedback.from).y} x2={PacinConquestImagePosition(moveFeedback.to).x} y2={PacinConquestImagePosition(moveFeedback.to).y} /></svg><span className="pacinconquest-moving-troop" style={{ left: `${(PacinConquestImagePosition(moveFeedback.from).x + PacinConquestImagePosition(moveFeedback.to).x) / 2}%`, top: `${(PacinConquestImagePosition(moveFeedback.from).y + PacinConquestImagePosition(moveFeedback.to).y) / 2}%` }}>+{moveFeedback.amount}</span></>}
          {Object.values(state.territories).map((territory) => {
            const position = PacinConquestImagePosition(territory.id);
            const selected = state.selectedAttacker === territory.id || fortifySource === territory.id || state.selectedDefender === territory.id;
            const ownerLabel = territory.owner === "OP" ? "you" : territory.owner === "AI" ? "AI" : "neutral";
            return <button key={territory.id} type="button" className={`pacinconquest-image-zone owner-${territory.owner.toLowerCase()}${selected ? " selected" : ""}${moveFeedback?.from === territory.id ? " move-from" : ""}${moveFeedback?.to === territory.id ? " move-to" : ""}`} style={{ left: `${position.x}%`, top: `${position.y}%`, ["--territory-color" as string]: CONQUEST_HIGH_CONTRAST_COLORS[territory.owner] ?? CONQUEST_HIGH_CONTRAST_COLORS.NEUTRAL }} onClick={() => onTerritory(territory.id)} aria-label={`${territory.name}, ${ownerLabel}, ${territory.armies} armies`}><span className="pacinconquest-image-territory-name"><i />{territory.name}</span><b className="pacinconquest-image-army-badge">{territory.armies}{territory.owner === "OP" && <small>✓</small>}</b></button>;
          })}
        </div>
        {pendingFortify && <div className="pacinconquest-fortify-confirm"><strong>Move how many?</strong><input type="range" min="1" max={pendingFortify.max} value={fortifyAmount} onChange={(event) => setFortifyAmount(Number(event.target.value))} /><div>{[...Array(pendingFortify.max)].map((_, index) => <button type="button" key={index} onClick={() => setFortifyAmount(index + 1)}>{index + 1}</button>)}<button type="button" onClick={() => setFortifyAmount(pendingFortify.max)}>ALL</button></div><p>{state.territories[pendingFortify.from].name} {state.territories[pendingFortify.from].armies} → {state.territories[pendingFortify.from].armies - fortifyAmount}, {state.territories[pendingFortify.to].name} {state.territories[pendingFortify.to].armies} → {state.territories[pendingFortify.to].armies + fortifyAmount}</p><button type="button" onClick={confirmFortify}>CONFIRM MOVE</button></div>}
      </div>
      <div className="pacinconquest-map-legend" aria-label="Player colour legend"><span><i style={{ background: "#ff0000" }} /> YOU</span><span><i style={{ background: "#0066ff" }} /> BLUE</span><span><i style={{ background: "#00aa00" }} /> GREEN</span><span><i style={{ background: "#ffcc00" }} /> YELLOW</span></div>

      {showBattle && state.battle && <section className="pacinconquest-combat-panel" aria-live="polite"><div className="pacinconquest-combat-heading"><div><span>COMBAT RESOLUTION</span><h2>{state.battle.conquered ? "Territory secured" : "Defense held"}</h2></div><button type="button" onClick={() => setShowBattle(false)} aria-label="Close combat resolution">×</button></div><div className="pacinconquest-dice-columns"><div><small>ATTACKER ROLLS</small><div className="pacinconquest-dice-row">{state.battle.attacker.map((die, index) => <b className={`pacinconquest-die die-attacker${rolling ? " pacinconquest-die-rolling" : ""}`} key={`${die}-${index}`}>{die}</b>)}</div></div><div><small>DEFENDER ROLLS</small><div className="pacinconquest-dice-row">{state.battle.defender.map((die, index) => <b className={`pacinconquest-die die-defender${rolling ? " pacinconquest-die-rolling" : ""}`} key={`${die}-${index}`}>{die}</b>)}</div></div></div><p>Attacker lost <strong>{state.battle.attackerLosses}</strong>. Defender lost <strong>{state.battle.defenderLosses}</strong>. {state.battle.conquered ? `Advance ${state.battle.movedArmies} troop${state.battle.movedArmies === 1 ? "" : "s"} into the secured territory.` : "Ties were awarded to the defender."}</p></section>}
    </section>
  </main>;
}
