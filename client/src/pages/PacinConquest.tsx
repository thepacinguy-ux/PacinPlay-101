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

export default function PacinConquest() {
  const [, navigate] = useLocation();
  const profile = useMemo(() => readUserProfile(), []);
  const avatar = getUserAvatar(profile.avatarId);
  const [state, setState] = useState<ConquestState>(() => createPacinConquestState());
  const [muted, setMuted] = useState(() => localStorage.getItem("pacingame:sound") === "false");
  const [showBattle, setShowBattle] = useState(false);
  const [fortifySource, setFortifySource] = useState<string | null>(null);
  const [rolling, setRolling] = useState(false);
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
  const configure = (key: "playerCount" | "operatorColor", value: string) => update(configurePacinConquest(state, key === "playerCount" ? { playerCount: Number(value) as 2 | 3 | 4 | 5 | 6 } : { operatorColor: value as ConquestState["setup"]["operatorColor"] }));
  const buttonLabel = state.phase === "setup" ? "Initialize Claim Phase" : state.phase === "claim" ? "Claim Territories on Map" : state.phase === "recruit" ? "Begin Attack Phase" : state.phase === "attack" ? "Begin Fortification" : state.phase === "fortify" ? "End Operator Turn" : "Reset Protocol";
  const phaseHelp = state.phase === "recruit" ? `Deploy ${state.recruits} troop${state.recruits === 1 ? "" : "s"} to blue territories, or select a blue origin then a connected blue destination to move troops.` : state.phase === "claim" ? `Claim a neutral territory for the ${state.turn === "OP" ? "operator" : "Hostile AI"}. ${42 - state.claimIndex} territories remain.` : state.phase === "attack" ? "Select a blue territory with 2+ troops, then an adjacent red territory." : state.phase === "fortify" ? "Select a connected blue origin and destination to move troops, or end the turn." : state.phase === "setup" ? "Choose the player count and operator color, then initialize the classic claim phase." : state.phase === "complete" ? `${state.winner === "OP" ? "MISSION ACCOMPLISHED" : "PROTOCOL FAILED"}.` : "";
  const mapTerritories = Object.values(state.territories);
  const controlled = mapTerritories.filter((territory) => territory.owner === "OP").length;
  const hostile = Object.values(state.territories).filter((territory) => territory.owner === "AI").length;
  const aiColorForTerritory = (territoryId: string) => PACIN_CONQUEST_PLAYER_COLORS[(territoryId.split("").reduce((sum, character) => sum + character.charCodeAt(0), 0) + 1) % PACIN_CONQUEST_PLAYER_COLORS.length];
  const territoryFill = (territory: ConquestState["territories"][string]) => territory.owner === "OP" ? PACIN_CONQUEST_PLAYER_COLOR_HEX[state.setup.operatorColor] : territory.owner === "AI" ? PACIN_CONQUEST_PLAYER_COLOR_HEX[aiColorForTerritory(territory.id)] : PACIN_CONQUEST_CONTINENT_COLORS[territory.continent];

  return <main className="pacinconquest-enterprise">
    <aside className="pacinconquest-sidebar">
      <button className="pacinconquest-back" type="button" onClick={() => navigate("/")}><ArrowLeft size={15} /> Hub</button>
      <div className="pacinconquest-brand"><img src={PACINCONQUEST_LOGO} alt="PacinConquest World Domination" /><h1>PacinConquest</h1><span>ENTERPRISE GLOBAL STRATEGY</span></div>
      <div className="pacinconquest-operator"><span style={{ borderColor: profile.badgeColor }}>{avatar.emoji}</span><b>OP: {profile.name.toUpperCase()}</b></div>
      <div className="pacinconquest-status"><div className="pacinconquest-status-head"><strong>{phaseLabel[state.phase]}</strong><span>{state.turn === "OP" ? "OPERATOR" : "HOSTILE AI"}</span></div><div className="pacinconquest-stat-row"><b>{controlled}</b><small>BLUE CONTROL</small><b>{hostile}</b><small>RED CONTROL</small></div><div className="pacinconquest-troops">REINFORCEMENTS: <strong>{state.recruits}</strong></div></div>
      <p className="pacinconquest-help">{phaseHelp}</p>
      <div className="pacinconquest-log" aria-live="polite">{state.log.map((entry, index) => <div key={`${entry}-${index}`}>{entry}</div>)}</div>
      <button className="pacinconquest-action" type="button" disabled={state.phase === "claim" || state.turn !== "OP" || (state.phase === "recruit" && state.recruits > 0)} onClick={state.phase === "complete" ? reset : nextPhase}>{buttonLabel}</button>
      <button className="pacinconquest-reset" type="button" onClick={reset}><RotateCcw size={14} /> Reset Board</button>
      <button className="pacinconquest-sound" type="button" onClick={() => { const next = !muted; setMuted(next); localStorage.setItem("pacingame:sound", String(!next)); }}>{muted ? <VolumeX size={14} /> : <Volume2 size={14} />} {muted ? "Sound Off" : "Sound On"}</button>
    </aside>

    <section className="pacinconquest-main">
      <div className="pacinconquest-main-header"><div><span>CLASSIC RISK PROTOCOL · WORKDAY OPERATIONS DASHBOARD</span><h2>Global Territory Allocation</h2></div><div className="pacinconquest-rule-chip"><Dice6 size={16} /> ATTACK ≤ 3 · DEFENSE ≤ 2 · TIES DEFEND</div></div>
      <div className="pacinconquest-classic-strip" role="note"><strong>FIXED BUILD v3</strong><span>42 territories</span><span>6 continent bonuses</span><span>no-zero display · no overlap labels</span><span>claim → reinforce → attack → fortify</span><span>South America ↔ Africa links active</span></div>
      {state.phase === "setup" && <section className="pacinconquest-setup-matrix" aria-label="PacinConquest setup matrix"><label><small>PLAYERS</small><select value={state.setup.playerCount} onChange={(event) => configure("playerCount", event.target.value)}>{[2, 3, 4, 5, 6].map((count) => <option value={count} key={count}>{count} Players</option>)}</select></label><label><small>OPERATOR COLOR</small><select value={state.setup.operatorColor} onChange={(event) => configure("operatorColor", event.target.value)}>{PACIN_CONQUEST_PLAYER_COLORS.map((color) => <option value={color} key={color}>{color[0].toUpperCase() + color.slice(1)}</option>)}</select></label><span className="pacinconquest-color-preview" style={{ background: PACIN_CONQUEST_PLAYER_COLOR_HEX[state.setup.operatorColor] }} aria-label={`${state.setup.operatorColor} operator color`} /><div className="pacinconquest-color-legend" aria-label="Player color legend">{PACIN_CONQUEST_PLAYER_COLORS.slice(0, state.setup.playerCount).map((color, index) => <span key={color}><i style={{ background: PACIN_CONQUEST_PLAYER_COLOR_HEX[color] }} />{index === 0 ? "OP" : `AI ${index}`}</span>)}</div></section>}
      <div className="pacinconquest-kpi-row"><div><small>BOARD COVERAGE</small><strong>42 / 42</strong><span>territories online</span></div><div><small>CONTINENTS</small><strong>6</strong><span>bonus schedules</span></div><div><small>ACTIVE PHASE</small><strong>{phaseLabel[state.phase]}</strong><span>{state.turn === "OP" ? "Operator queue" : "Hostile AI queue"}</span></div><div><small>KC PROTOCOL</small><strong>LIVE</strong><span>local simulation</span></div></div>
      <div className="pacinconquest-geographic-map" aria-label="42-territory geographic tactical map">
        <svg className="pacinconquest-connections" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {mapTerritories.flatMap((territory) => territory.adjacent.map((adjacentId) => {
            const target = state.territories[adjacentId];
            const start = PACIN_CONQUEST_MAP_POSITIONS[territory.id];
            const end = PACIN_CONQUEST_MAP_POSITIONS[adjacentId];
            const pair = [territory.id, adjacentId].sort().join("-");
            if (!target || !start || !end || PACIN_CONQUEST_HIDDEN_MAP_CONNECTIONS.has(pair) || territory.id > adjacentId) return null;
            return <line key={pair} x1={start.x} y1={start.y} x2={end.x} y2={end.y} />;
          }))}
        </svg>
        <div className="pacinconquest-map-label"><span>GLOBAL COMMAND MAP</span><strong>42 NODES · 6 CONTINENTS</strong></div>
        {mapTerritories.map((territory) => {
          const position = PACIN_CONQUEST_MAP_POSITIONS[territory.id];
          const displayedArmies = territory.armies > 0 ? territory.armies : "—";
          return <button type="button" key={territory.id} className={`pacinconquest-map-node owner-${territory.owner.toLowerCase()} ${state.selectedAttacker === territory.id || fortifySource === territory.id ? "selected-attacker" : ""} ${state.selectedDefender === territory.id ? "selected-defender" : ""}`} style={{ left: `${position.x}%`, top: `${position.y}%`, backgroundColor: territoryFill(territory), borderColor: territory.owner === "NEUTRAL" ? PACIN_CONQUEST_CONTINENT_COLORS[territory.continent] : territoryFill(territory) }} onClick={() => onTerritory(territory.id)} aria-label={`${territory.name}, ${territory.owner === "OP" ? "operator" : territory.owner === "AI" ? "hostile AI" : "neutral"}, ${territory.armies} troops`}><strong>{displayedArmies}</strong><span>{territory.name}</span><small>{territory.owner === "OP" ? state.setup.operatorColor.toUpperCase() : territory.owner === "AI" ? `${aiColorForTerritory(territory.id).toUpperCase()} AI` : "NEUTRAL"}</small></button>;
        })}
      </div>

      {showBattle && state.battle && <section className="pacinconquest-combat-panel" aria-live="polite"><div className="pacinconquest-combat-heading"><div><span>COMBAT RESOLUTION</span><h2>{state.battle.conquered ? "Territory secured" : "Defense held"}</h2></div><button type="button" onClick={() => setShowBattle(false)} aria-label="Close combat resolution">×</button></div><div className="pacinconquest-dice-columns"><div><small>ATTACKER ROLLS</small><div className="pacinconquest-dice-row">{state.battle.attacker.map((die, index) => <b className={`pacinconquest-die die-attacker${rolling ? " pacinconquest-die-rolling" : ""}`} key={`${die}-${index}`}>{die}</b>)}</div></div><div><small>DEFENDER ROLLS</small><div className="pacinconquest-dice-row">{state.battle.defender.map((die, index) => <b className={`pacinconquest-die die-defender${rolling ? " pacinconquest-die-rolling" : ""}`} key={`${die}-${index}`}>{die}</b>)}</div></div></div><p>Attacker lost <strong>{state.battle.attackerLosses}</strong>. Defender lost <strong>{state.battle.defenderLosses}</strong>. {state.battle.conquered ? `Advance ${state.battle.movedArmies} troop${state.battle.movedArmies === 1 ? "" : "s"} into the secured territory.` : "Ties were awarded to the defender."}</p></section>}
    </section>
  </main>;
}
