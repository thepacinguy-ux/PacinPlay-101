import { useEffect, useMemo, useState } from "react";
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
  const { vibrate } = useHaptics();

  const cue = (kind: "select" | "win" | "loss" | "invalid" | "combat" | "conquest") => {
    if (kind === "win" || kind === "conquest") vibrate("complete");
    else if (kind === "loss" || kind === "invalid") vibrate("error");
    else if (kind === "combat") vibrate("heavyTap");
    else vibrate("tap");
    if (kind === "select") conquestVibe(12);
    else if (kind === "combat") conquestVibe([30, 20, 30]);
    else if (kind === "conquest") conquestVibe([20, 40, 20, 60]);
    if (muted) return;
    if (kind === "select") sounds.playPieceSelect(); else if (kind === "win") sounds.playWin(); else if (kind === "invalid") sounds.playInvalid(); else if (kind === "combat") sounds.playCombat(); else if (kind === "conquest") sounds.playConquest(); else sounds.playLoss();
  };
  const update = (next: ConquestState) => {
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
    const territory = state.territories[id];
    if (!territory) return;
    if (state.phase === "claim") {
      if (territory.owner !== "NEUTRAL") update({ ...state, error: "That territory is already claimed. Select a neutral territory." });
      else update(claimPacinConquestTerritory(state, id));
    } else if (state.phase === "recruit") {
      if (fortifySource && territory.owner === "OP") { update(movePacinConquestTroops(state, fortifySource, id)); setFortifySource(null); }
      else update(deployPacinConquestRecruit(state, id));
    } else if (state.phase === "attack") {
      if (territory.owner === "OP") update(selectPacinConquestAttacker(state, id));
      else if (state.selectedAttacker) update(resolvePacinConquestBattle(state, id));
      else update(selectPacinConquestAttacker(state, id));
    } else if (state.phase === "fortify") {
      if (territory.owner !== "OP") { update({ ...state, error: "Select an operator territory for troop movement." }); return; }
      if (!fortifySource) setFortifySource(id);
      else if (fortifySource === id) setFortifySource(null);
      else { update(movePacinConquestTroops(state, fortifySource, id)); setFortifySource(null); }
    }
  };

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

  const reset = () => { setState(resetPacinConquest()); setShowBattle(false); setFortifySource(null); cue("select"); };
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
      <div className="pacinconquest-map-tools"><span>ATLAS MAP · TAP A TERRITORY</span><label>ZOOM <input type="range" min="1" max="1.8" step="0.1" value={mapZoom} onChange={(event) => setMapZoom(Number(event.target.value))} aria-label="Map zoom" /></label><button type="button" onClick={() => setMapZoom(1)}>RESET ZOOM</button></div>
      <div className="pacinconquest-geographic-map pacinconquest-image-map" aria-label="42-territory atlas map">
        <div className="pacinconquest-map-label"><span>GLOBAL COMMAND MAP · SUPPLIED ATLAS</span><strong>42 TERRITORIES · TAP A BADGE TO PLAY</strong></div>
        <div className="pacinconquest-image-map-stage" style={{ transform: `scale(${mapZoom})` }}>
          <img className="pacinconquest-map-image" src="/assets/pacinconquest_map.png" alt="PacinConquest atlas world map" draggable="false" />
          {state.selectedAttacker && state.selectedDefender && <svg className="pacinconquest-attack-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><line x1={PacinConquestImagePosition(state.selectedAttacker).x} y1={PacinConquestImagePosition(state.selectedAttacker).y} x2={PacinConquestImagePosition(state.selectedDefender).x} y2={PacinConquestImagePosition(state.selectedDefender).y} /></svg>}
          {Object.values(state.territories).map((territory) => {
            const position = PacinConquestImagePosition(territory.id);
            const selected = state.selectedAttacker === territory.id || fortifySource === territory.id || state.selectedDefender === territory.id;
            const ownerLabel = territory.owner === "OP" ? "you" : territory.owner === "AI" ? "AI" : "neutral";
            return <button key={territory.id} type="button" className={`pacinconquest-image-zone owner-${territory.owner.toLowerCase()}${selected ? " selected" : ""}`} style={{ left: `${position.x}%`, top: `${position.y}%` }} onClick={() => onTerritory(territory.id)} aria-label={`${territory.name}, ${ownerLabel}, ${territory.armies} armies`}><span className="pacinconquest-image-territory-name">{territory.name}</span><b className="pacinconquest-image-army-badge">{territory.armies}</b></button>;
          })}
        </div>
      </div>

      {showBattle && state.battle && <section className="pacinconquest-combat-panel" aria-live="polite"><div className="pacinconquest-combat-heading"><div><span>COMBAT RESOLUTION</span><h2>{state.battle.conquered ? "Territory secured" : "Defense held"}</h2></div><button type="button" onClick={() => setShowBattle(false)} aria-label="Close combat resolution">×</button></div><div className="pacinconquest-dice-columns"><div><small>ATTACKER ROLLS</small><div className="pacinconquest-dice-row">{state.battle.attacker.map((die, index) => <b className={`pacinconquest-die die-attacker${rolling ? " pacinconquest-die-rolling" : ""}`} key={`${die}-${index}`}>{die}</b>)}</div></div><div><small>DEFENDER ROLLS</small><div className="pacinconquest-dice-row">{state.battle.defender.map((die, index) => <b className={`pacinconquest-die die-defender${rolling ? " pacinconquest-die-rolling" : ""}`} key={`${die}-${index}`}>{die}</b>)}</div></div></div><p>Attacker lost <strong>{state.battle.attackerLosses}</strong>. Defender lost <strong>{state.battle.defenderLosses}</strong>. {state.battle.conquered ? `Advance ${state.battle.movedArmies} troop${state.battle.movedArmies === 1 ? "" : "s"} into the secured territory.` : "Ties were awarded to the defender."}</p></section>}
    </section>
  </main>;
}
