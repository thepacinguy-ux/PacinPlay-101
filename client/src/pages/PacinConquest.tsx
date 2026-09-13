import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { useLocation } from "wouter";
import { PACINCONQUEST_LOGO } from "@/const";
import { sounds } from "@/lib/sounds";
import { getUserAvatar, readUserProfile } from "@shared/userProfile";
import { beginPacinConquestAttack, beginPacinConquestFortify, createPacinConquestState, deployPacinConquestRecruit, endPacinConquestTurn, resolvePacinConquestBattle, resetPacinConquest, selectPacinConquestAttacker, simulatePacinConquestAiTurn, startPacinConquest, type ConquestPhase, type ConquestState } from "@shared/pacinConquest";

const POSITIONS: Record<string, string> = {
  alaska: "northwest", northwest: "northwest-two", greenland: "greenland", alberta: "alberta", ontario: "ontario", quebec: "quebec", "western-us": "western-us", "eastern-us": "eastern-us", "central-america": "central-america",
};

const phaseLabel: Record<ConquestPhase, string> = { setup: "SETUP", recruit: "RECRUITMENT", attack: "ATTACK", fortify: "FORTIFICATION", complete: "COMPLETE" };

export default function PacinConquest() {
  const [, navigate] = useLocation();
  const profile = useMemo(() => readUserProfile(), []);
  const avatar = getUserAvatar(profile.avatarId);
  const [state, setState] = useState<ConquestState>(() => createPacinConquestState());
  const [muted, setMuted] = useState(() => localStorage.getItem("pacingame:sound") === "false");
  const [showBattle, setShowBattle] = useState(false);

  const cue = (kind: "select" | "win" | "loss") => { if (muted) return; if (kind === "select") sounds.playPieceSelect(); else if (kind === "win") sounds.playWin(); else sounds.playLoss(); };
  const update = (next: ConquestState) => { setState(next); if (next.error) cue("loss"); else cue("select"); if (next.winner) cue(next.winner === "OP" ? "win" : "loss"); };
  const nextPhase = () => {
    if (state.phase === "setup") update(startPacinConquest(state));
    else if (state.phase === "recruit") update(beginPacinConquestAttack(state));
    else if (state.phase === "attack") update(beginPacinConquestFortify(state));
    else if (state.phase === "fortify") update(endPacinConquestTurn(state));
  };
  const onTerritory = (id: string) => {
    if (state.phase === "recruit") update(deployPacinConquestRecruit(state, id));
    else if (state.phase === "attack") {
      if (!state.selectedAttacker) update(selectPacinConquestAttacker(state, id));
      else {
        const next = resolvePacinConquestBattle(state, id);
        setShowBattle(Boolean(next.battle));
        update(next);
      }
    }
  };
  useEffect(() => {
    if (state.turn !== "AI" || state.phase === "complete") return;
    const timer = window.setTimeout(() => {
      if (state.phase === "recruit") setState((current) => simulatePacinConquestAiTurn(current));
      else if (state.phase === "fortify") setState((current) => endPacinConquestTurn(current));
    }, 900);
    return () => window.clearTimeout(timer);
  }, [state.turn, state.phase]);
  const reset = () => { setState(resetPacinConquest()); setShowBattle(false); cue("select"); };
  const buttonLabel = state.phase === "setup" ? "Start Skirmish" : state.phase === "recruit" ? "End Recruitment" : state.phase === "attack" ? "End Attack Phase" : state.phase === "fortify" ? "End Turn" : "Reset Protocol";
  const phaseHelp = state.phase === "recruit" ? `Deploy ${state.recruits} recruit${state.recruits === 1 ? "" : "s"} to your gold territories.` : state.phase === "attack" ? "Select an operator territory, then an adjacent magenta territory." : state.phase === "fortify" ? "Hold position or end the turn to let Pacin_Ghost respond." : state.phase === "setup" ? "Initialize the nine-territory North America skirmish." : state.phase === "complete" ? `${state.winner === "OP" ? "MISSION ACCOMPLISHED" : "PROTOCOL FAILED"}.` : "";

  return <main className="pacinconquest-shell">
    <aside className="pacinconquest-sidebar"><button className="pacinconquest-back" type="button" onClick={() => navigate("/")}><ArrowLeft size={15} /> Hub</button><div className="pacinconquest-brand"><img src={PACINCONQUEST_LOGO} alt="PacinConquest World Domination" /><h1>PacinConquest</h1><span>PHASE 1 · N.A. SKIRMISH</span></div><div className="pacinconquest-operator"><span style={{ borderColor: profile.badgeColor }}>{avatar.emoji}</span><b>OP: {profile.name.toUpperCase()}</b></div><div className="pacinconquest-status"><strong>{phaseLabel[state.phase]}</strong><span>ACTIVE: {state.turn === "OP" ? "OPERATOR" : "PACIN_GHOST"}</span><b>RECRUITS: {state.recruits}</b></div><p className="pacinconquest-help">{phaseHelp}</p><div className="pacinconquest-log" aria-live="polite">{state.log.map((entry, index) => <div key={`${entry}-${index}`}>{entry}</div>)}</div><button className="pacinconquest-action" type="button" disabled={state.turn !== "OP" || (state.phase === "recruit" && state.recruits > 0)} onClick={state.phase === "complete" ? reset : nextPhase}>{buttonLabel}</button><button className="pacinconquest-reset" type="button" onClick={reset}><RotateCcw size={14} /> Reset Map</button><button className="pacinconquest-sound" type="button" onClick={() => { const next = !muted; setMuted(next); localStorage.setItem("pacingame:sound", String(!next)); }}>{muted ? <VolumeX size={14} /> : <Volume2 size={14} />} {muted ? "Sound Off" : "Sound On"}</button></aside>
    <section className="pacinconquest-main"><div className="pacinconquest-sector-label">NORTH AMERICA SECTOR · PHASE 1 SKIRMISH</div><div className="pacinconquest-map" aria-label="North America territory map">{Object.values(state.territories).map((territory) => <button type="button" key={territory.id} className={`pacinconquest-territory owner-${territory.owner.toLowerCase()} ${state.selectedAttacker === territory.id ? "selected-attacker" : ""} ${state.selectedDefender === territory.id ? "selected-defender" : ""} ${POSITIONS[territory.id]}`} onClick={() => onTerritory(territory.id)} aria-label={`${territory.name}, ${territory.owner === "OP" ? "operator" : "Pacin Ghost"}, ${territory.armies} troops`}><span>{territory.name}</span><strong>{territory.owner === "AI" ? "👻" : "💀"} {territory.armies}</strong></button>)}</div>{state.battle && <div className={`pacinconquest-battle ${showBattle ? "open" : ""}`}><h2>{state.battle.conquered ? "TERRITORY CONQUERED" : "BATTLE RESOLVED"}</h2><div className="pacinconquest-dice-row"><div><small>OPERATOR</small><strong>{state.battle.attacker.join(" · ")}</strong></div><div><small>DEFENDER</small><strong>{state.battle.defender.join(" · ")}</strong></div></div><p>Attacker lost {state.battle.attackerLosses}. Defender lost {state.battle.defenderLosses}.</p><button type="button" onClick={() => setShowBattle(false)}>Acknowledge</button></div>}</section>
  </main>;
}
