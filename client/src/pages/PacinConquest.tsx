import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Dice6, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { useLocation } from "wouter";
import { PACINCONQUEST_LOGO } from "@/const";
import { sounds } from "@/lib/sounds";
import { getUserAvatar, readUserProfile } from "@shared/userProfile";
import {
  beginPacinConquestAttack,
  beginPacinConquestFortify,
  createPacinConquestState,
  deployPacinConquestRecruit,
  endPacinConquestTurn,
  PACIN_CONQUEST_CONTINENT_COLORS,
  PACIN_CONQUEST_HIDDEN_MAP_CONNECTIONS,
  PACIN_CONQUEST_MAP_POSITIONS,
  resolvePacinConquestBattle,
  resetPacinConquest,
  selectPacinConquestAttacker,
  simulatePacinConquestAiTurn,
  startPacinConquest,
  type ConquestPhase,
  type ConquestState,
} from "@shared/pacinConquest";

const phaseLabel: Record<ConquestPhase, string> = { setup: "SYSTEM STANDBY", recruit: "REINFORCEMENT", attack: "ATTACK", fortify: "FORTIFICATION", complete: "PROTOCOL COMPLETE" };

export default function PacinConquest() {
  const [, navigate] = useLocation();
  const profile = useMemo(() => readUserProfile(), []);
  const avatar = getUserAvatar(profile.avatarId);
  const [state, setState] = useState<ConquestState>(() => createPacinConquestState());
  const [muted, setMuted] = useState(() => localStorage.getItem("pacingame:sound") === "false");
  const [showBattle, setShowBattle] = useState(false);

  const cue = (kind: "select" | "win" | "loss") => { if (muted) return; if (kind === "select") sounds.playPieceSelect(); else if (kind === "win") sounds.playWin(); else sounds.playLoss(); };
  const update = (next: ConquestState) => {
    setState(next);
    if (next.error) cue("loss"); else cue("select");
    if (next.winner) cue(next.winner === "OP" ? "win" : "loss");
    if (next.battle) setShowBattle(true);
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
    if (state.phase === "recruit") update(deployPacinConquestRecruit(state, id));
    else if (state.phase === "attack") {
      if (territory.owner === "OP") update(selectPacinConquestAttacker(state, id));
      else if (state.selectedAttacker) update(resolvePacinConquestBattle(state, id));
      else update(selectPacinConquestAttacker(state, id));
    }
  };

  useEffect(() => {
    if (state.turn !== "AI" || state.phase === "complete") return;
    const timer = window.setTimeout(() => {
      if (state.phase === "recruit") {
        const next = simulatePacinConquestAiTurn(state);
        setState(next);
        if (next.battle) setShowBattle(true);
      } else if (state.phase === "fortify") {
        update(endPacinConquestTurn(state));
      }
    }, 900);
    return () => window.clearTimeout(timer);
  }, [state.turn, state.phase]);

  const reset = () => { setState(resetPacinConquest()); setShowBattle(false); cue("select"); };
  const buttonLabel = state.phase === "setup" ? "Initialize Board" : state.phase === "recruit" ? "Begin Attack Phase" : state.phase === "attack" ? "Begin Fortification" : state.phase === "fortify" ? "End Operator Turn" : "Reset Protocol";
  const phaseHelp = state.phase === "recruit" ? `Deploy ${state.recruits} troop${state.recruits === 1 ? "" : "s"} to blue territories.` : state.phase === "attack" ? "Select a blue territory with 2+ troops, then an adjacent red territory." : state.phase === "fortify" ? "Review the battle record, then end the turn for Hostile AI response." : state.phase === "setup" ? "Initialize the complete 42-territory global strategy board." : state.phase === "complete" ? `${state.winner === "OP" ? "MISSION ACCOMPLISHED" : "PROTOCOL FAILED"}.` : "";
  const mapTerritories = Object.values(state.territories);
  const controlled = mapTerritories.filter((territory) => territory.owner === "OP").length;
  const hostile = Object.values(state.territories).filter((territory) => territory.owner === "AI").length;

  return <main className="pacinconquest-enterprise">
    <aside className="pacinconquest-sidebar">
      <button className="pacinconquest-back" type="button" onClick={() => navigate("/")}><ArrowLeft size={15} /> Hub</button>
      <div className="pacinconquest-brand"><img src={PACINCONQUEST_LOGO} alt="PacinConquest World Domination" /><h1>PacinConquest</h1><span>ENTERPRISE GLOBAL STRATEGY</span></div>
      <div className="pacinconquest-operator"><span style={{ borderColor: profile.badgeColor }}>{avatar.emoji}</span><b>OP: {profile.name.toUpperCase()}</b></div>
      <div className="pacinconquest-status"><div className="pacinconquest-status-head"><strong>{phaseLabel[state.phase]}</strong><span>{state.turn === "OP" ? "OPERATOR" : "HOSTILE AI"}</span></div><div className="pacinconquest-stat-row"><b>{controlled}</b><small>BLUE CONTROL</small><b>{hostile}</b><small>RED CONTROL</small></div><div className="pacinconquest-troops">REINFORCEMENTS: <strong>{state.recruits}</strong></div></div>
      <p className="pacinconquest-help">{phaseHelp}</p>
      <div className="pacinconquest-log" aria-live="polite">{state.log.map((entry, index) => <div key={`${entry}-${index}`}>{entry}</div>)}</div>
      <button className="pacinconquest-action" type="button" disabled={state.turn !== "OP" || (state.phase === "recruit" && state.recruits > 0)} onClick={state.phase === "complete" ? reset : nextPhase}>{buttonLabel}</button>
      <button className="pacinconquest-reset" type="button" onClick={reset}><RotateCcw size={14} /> Reset Board</button>
      <button className="pacinconquest-sound" type="button" onClick={() => { const next = !muted; setMuted(next); localStorage.setItem("pacingame:sound", String(!next)); }}>{muted ? <VolumeX size={14} /> : <Volume2 size={14} />} {muted ? "Sound Off" : "Sound On"}</button>
    </aside>

    <section className="pacinconquest-main">
      <div className="pacinconquest-main-header"><div><span>WORKDAY OPERATIONS DASHBOARD</span><h2>Global Territory Allocation</h2></div><div className="pacinconquest-rule-chip"><Dice6 size={16} /> ATTACK ≤ 3 · DEFENSE ≤ 2 · TIES DEFEND</div></div>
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
          return <button type="button" key={territory.id} className={`pacinconquest-map-node owner-${territory.owner.toLowerCase()} ${state.selectedAttacker === territory.id ? "selected-attacker" : ""} ${state.selectedDefender === territory.id ? "selected-defender" : ""}`} style={{ left: `${position.x}%`, top: `${position.y}%`, backgroundColor: PACIN_CONQUEST_CONTINENT_COLORS[territory.continent] }} onClick={() => onTerritory(territory.id)} aria-label={`${territory.name}, ${territory.owner === "OP" ? "operator" : "hostile AI"}, ${territory.armies} troops`}><strong>{territory.armies}</strong><span>{territory.name}</span><small>{territory.owner === "OP" ? "BLUE" : "RED"}</small></button>;
        })}
      </div>

      {showBattle && state.battle && <section className="pacinconquest-combat-panel" aria-live="polite"><div className="pacinconquest-combat-heading"><div><span>COMBAT RESOLUTION</span><h2>{state.battle.conquered ? "Territory secured" : "Defense held"}</h2></div><button type="button" onClick={() => setShowBattle(false)} aria-label="Close combat resolution">×</button></div><div className="pacinconquest-dice-columns"><div><small>ATTACKER ROLLS</small><div className="pacinconquest-dice-row">{state.battle.attacker.map((die, index) => <b className="pacinconquest-die die-attacker" key={`${die}-${index}`}>{die}</b>)}</div></div><div><small>DEFENDER ROLLS</small><div className="pacinconquest-dice-row">{state.battle.defender.map((die, index) => <b className="pacinconquest-die die-defender" key={`${die}-${index}`}>{die}</b>)}</div></div></div><p>Attacker lost <strong>{state.battle.attackerLosses}</strong>. Defender lost <strong>{state.battle.defenderLosses}</strong>. {state.battle.conquered ? `Advance ${state.battle.movedArmies} troop${state.battle.movedArmies === 1 ? "" : "s"} into the secured territory.` : "Ties were awarded to the defender."}</p></section>}
    </section>
  </main>;
}
