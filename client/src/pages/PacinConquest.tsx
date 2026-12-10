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

const PACIN_CONQUEST_SHAPES = [
  ["alaska", "NA", 45, 65, "M0,12 L8,2 L22,0 L28,10 L22,22 L8,24 Z"], ["nw-territory", "NA", 115, 90, "M5,5 L35,0 L40,25 L10,35 Z"], ["greenland", "NA", 310, 35, "M5,10 L45,0 L55,50 L20,60 L0,30 Z"], ["alberta", "NA", 115, 165, "M0,0 L40,0 L40,35 L0,35 Z"], ["ontario", "NA", 195, 190, "M0,5 L45,0 L50,30 L25,40 L0,25 Z"], ["quebec", "NA", 285, 195, "M0,0 L35,5 L30,35 L0,30 Z"], ["western-us", "NA", 110, 250, "M0,0 L50,5 L45,40 L0,35 Z"], ["eastern-us", "NA", 195, 265, "M0,5 L40,0 L45,35 L5,40 Z"], ["central-america", "NA", 135, 340, "M10,0 L30,5 L25,35 L5,30 Z"],
  ["venezuela", "SA", 210, 405, "M0,10 L40,0 L45,30 L10,35 Z"], ["brazil", "SA", 250, 470, "M5,5 L50,0 L60,50 L30,70 L0,40 Z"], ["peru", "SA", 190, 485, "M5,0 L35,10 L30,60 L0,50 Z"], ["argentina", "SA", 210, 565, "M10,0 L35,5 L30,60 L15,65 L0,30 Z"],
  ["iceland", "EU", 410, 95, "M0,10 L25,0 L30,15 L10,20 Z"], ["great-britain", "EU", 415, 150, "M5,0 L20,5 L15,25 L0,20 Z"], ["scandinavia", "EU", 480, 70, "M5,0 L30,5 L25,45 L0,35 Z"], ["northern-europe", "EU", 480, 160, "M0,0 L40,5 L35,30 L0,25 Z"], ["western-europe", "EU", 415, 205, "M0,5 L30,0 L35,30 L5,35 Z"], ["southern-europe", "EU", 480, 220, "M0,0 L45,10 L35,35 L0,30 Z"], ["ukraine", "EU", 580, 85, "M0,10 L70,0 L80,40 L20,50 L0,30 Z"],
  ["north-africa", "AF", 430, 300, "M0,0 L60,10 L55,50 L0,40 Z"], ["egypt", "AF", 515, 300, "M0,0 L35,5 L30,40 L0,35 Z"], ["east-africa", "AF", 550, 365, "M5,0 L35,10 L30,60 L0,50 Z"], ["congo", "AF", 460, 380, "M0,10 L50,0 L55,40 L10,50 Z"], ["south-africa", "AF", 465, 480, "M10,0 L45,10 L40,50 L5,45 Z"], ["madagascar", "AF", 570, 470, "M5,0 L20,5 L15,40 L0,35 Z"],
  ["middle-east", "AS", 570, 240, "M0,10 L40,0 L45,30 L10,40 Z"], ["afghanistan", "AS", 620, 205, "M0,5 L35,0 L30,30 L0,25 Z"], ["ural", "AS", 640, 135, "M0,0 L30,5 L25,40 L0,35 Z"], ["siberia", "AS", 700, 60, "M0,5 L60,0 L65,35 L10,40 Z"], ["yakutsk", "AS", 785, 55, "M0,5 L50,0 L55,35 L5,40 Z"], ["irkutsk", "AS", 760, 125, "M0,0 L40,5 L35,30 L0,25 Z"], ["kamchatka", "AS", 865, 70, "M10,0 L30,10 L25,50 L0,40 Z"], ["mongolia", "AS", 760, 175, "M0,5 L50,0 L55,30 L10,35 Z"], ["japan", "AS", 865, 175, "M5,0 L20,10 L15,35 L0,30 Z"], ["china", "AS", 700, 225, "M10,0 L70,10 L60,50 L0,40 Z"], ["india", "AS", 640, 270, "M15,0 L45,10 L35,50 L5,40 Z"], ["siam", "AS", 720, 285, "M0,5 L35,0 L40,35 L5,40 Z"],
  ["indonesia", "AU", 730, 380, "M0,15 L50,0 L60,25 L20,35 Z"], ["new-guinea", "AU", 825, 380, "M0,10 L45,0 L50,20 L10,30 Z"], ["western-australia", "AU", 760, 480, "M0,0 L60,10 L50,50 L0,40 Z"], ["eastern-australia", "AU", 845, 475, "M0,10 L50,0 L55,50 L10,60 Z"],
] as const;

const PACIN_CONQUEST_SHAPE_LINKS = [
  ["alaska", "nw-territory"], ["alaska", "kamchatka"], ["alaska", "siberia"], ["nw-territory", "alberta"], ["nw-territory", "ontario"], ["nw-territory", "greenland"], ["greenland", "iceland"], ["greenland", "ukraine"], ["alberta", "ontario"], ["ontario", "quebec"], ["ontario", "western-us"], ["ontario", "eastern-us"], ["western-us", "eastern-us"], ["western-us", "central-america"], ["eastern-us", "central-america"], ["central-america", "venezuela"], ["venezuela", "brazil"], ["venezuela", "peru"], ["peru", "brazil"], ["peru", "argentina"], ["brazil", "argentina"], ["brazil", "north-africa"], ["argentina", "south-africa"], ["iceland", "great-britain"], ["great-britain", "scandinavia"], ["great-britain", "northern-europe"], ["scandinavia", "northern-europe"], ["northern-europe", "ukraine"], ["northern-europe", "western-europe"], ["western-europe", "southern-europe"], ["southern-europe", "north-africa"], ["southern-europe", "egypt"], ["southern-europe", "middle-east"], ["north-africa", "egypt"], ["north-africa", "congo"], ["egypt", "middle-east"], ["egypt", "east-africa"], ["east-africa", "congo"], ["east-africa", "south-africa"], ["middle-east", "afghanistan"], ["afghanistan", "ural"], ["afghanistan", "india"], ["ural", "siberia"], ["siberia", "yakutsk"], ["yakutsk", "irkutsk"], ["irkutsk", "mongolia"], ["kamchatka", "mongolia"], ["mongolia", "china"], ["japan", "mongolia"], ["china", "india"], ["china", "siam"], ["siam", "indonesia"], ["indonesia", "new-guinea"], ["western-australia", "eastern-australia"], ["indonesia", "western-australia"],
] as const;

const PACIN_CONQUEST_NEW_ROUTES = new Set(["alaska-siberia", "siberia-alaska", "greenland-ukraine", "ukraine-greenland", "brazil-north-africa", "north-africa-brazil", "argentina-south-africa", "south-africa-argentina"]);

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
      <div className="pacinconquest-geographic-map pacinconquest-shape-map" aria-label="42-territory atlas-style world map">
        <div className="pacinconquest-map-label"><span>GLOBAL COMMAND MAP · RECOGNIZABLE CONTINENTS</span><strong>42 NODES · 6 CONTINENTS · WHITE BORDER TERRITORIES</strong></div>
        <div className="pacinconquest-map-viewport"><svg className="pacinconquest-shape-svg" style={{ transform: `scale(${mapZoom})` }} viewBox="0 0 950 620" role="img" aria-label="PacinConquest atlas world map">
          {PACIN_CONQUEST_SHAPE_LINKS.map(([fromId, toId], index) => {
            const from = PACIN_CONQUEST_SHAPES.find(([id]) => id === fromId);
            const to = PACIN_CONQUEST_SHAPES.find(([id]) => id === toId);
            if (!from || !to) return null;
            const isNewRoute = PACIN_CONQUEST_NEW_ROUTES.has(`${fromId}-${toId}`);
            return <g key={`${fromId}-${toId}-${index}`}><line className={isNewRoute ? "pacinconquest-new-route" : undefined} x1={from[2] + 15} y1={from[3] + 15} x2={to[2] + 15} y2={to[3] + 15} />{isNewRoute && <circle className="pacinconquest-new-route-marker" cx={(from[2] + to[2]) / 2 + 15} cy={(from[3] + to[3]) / 2 + 15} r="3" />}</g>;
          })}
          {PACIN_CONQUEST_SHAPES.map(([id, continent, x, y, path]) => {
            const territory = state.territories[id];
            if (!territory) return null;
            const isSelected = state.selectedAttacker === id || fortifySource === id;
            const fill = territoryFill(territory);
            const displayedArmies = territory.armies > 0 ? territory.armies : "—";
            return <g key={id} className={`pacinconquest-shape-region owner-${territory.owner.toLowerCase()}${isSelected ? " selected" : ""}`} transform={`translate(${x},${y})`} onClick={() => onTerritory(id)} role="button" tabIndex={0} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onTerritory(id); } }} aria-label={`${territory.name}, ${territory.owner === "OP" ? "operator" : territory.owner === "AI" ? "hostile Virtual Opponent" : "neutral"}, ${territory.armies} troops`}>
              <path d={path} fill={fill} stroke={isSelected ? "#ffffff" : PACIN_CONQUEST_CONTINENT_COLORS[continent as ConquestState["territories"][string]["continent"]]} />
              <g transform="translate(15,15)"><circle r="10" /><text textAnchor="middle" dy="3">{displayedArmies}</text></g>
              <text className="pacinconquest-shape-name" x="15" y="42" textAnchor="middle">{territory.name}</text>
            </g>;
          })}
        </svg></div>
      </div>

      {showBattle && state.battle && <section className="pacinconquest-combat-panel" aria-live="polite"><div className="pacinconquest-combat-heading"><div><span>COMBAT RESOLUTION</span><h2>{state.battle.conquered ? "Territory secured" : "Defense held"}</h2></div><button type="button" onClick={() => setShowBattle(false)} aria-label="Close combat resolution">×</button></div><div className="pacinconquest-dice-columns"><div><small>ATTACKER ROLLS</small><div className="pacinconquest-dice-row">{state.battle.attacker.map((die, index) => <b className={`pacinconquest-die die-attacker${rolling ? " pacinconquest-die-rolling" : ""}`} key={`${die}-${index}`}>{die}</b>)}</div></div><div><small>DEFENDER ROLLS</small><div className="pacinconquest-dice-row">{state.battle.defender.map((die, index) => <b className={`pacinconquest-die die-defender${rolling ? " pacinconquest-die-rolling" : ""}`} key={`${die}-${index}`}>{die}</b>)}</div></div></div><p>Attacker lost <strong>{state.battle.attackerLosses}</strong>. Defender lost <strong>{state.battle.defenderLosses}</strong>. {state.battle.conquered ? `Advance ${state.battle.movedArmies} troop${state.battle.movedArmies === 1 ? "" : "s"} into the secured territory.` : "Ties were awarded to the defender."}</p></section>}
    </section>
  </main>;
}
