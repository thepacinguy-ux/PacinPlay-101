export type ConquestPhase = "setup" | "recruit" | "attack" | "fortify" | "complete";
export type ConquestTurn = "OP" | "AI";

export type ConquestTerritory = {
  id: string;
  name: string;
  adjacent: string[];
  owner: ConquestTurn;
  armies: number;
};

export type BattleReport = {
  attacker: number[];
  defender: number[];
  attackerLosses: number;
  defenderLosses: number;
  conquered: boolean;
};

export type ConquestState = {
  phase: ConquestPhase;
  turn: ConquestTurn;
  recruits: number;
  selectedAttacker: string | null;
  selectedDefender: string | null;
  territories: Record<string, ConquestTerritory>;
  log: string[];
  battle: BattleReport | null;
  winner: ConquestTurn | null;
  error: string | null;
};

const TERRITORY_DEFS: Array<Omit<ConquestTerritory, "owner" | "armies">> = [
  { id: "alaska", name: "Alaska", adjacent: ["northwest", "alberta"] },
  { id: "northwest", name: "NW Territory", adjacent: ["alaska", "alberta", "ontario", "greenland"] },
  { id: "greenland", name: "Greenland", adjacent: ["northwest", "ontario", "quebec"] },
  { id: "alberta", name: "Alberta", adjacent: ["alaska", "northwest", "ontario", "western-us"] },
  { id: "ontario", name: "Ontario", adjacent: ["northwest", "alberta", "greenland", "quebec", "western-us", "eastern-us"] },
  { id: "quebec", name: "Quebec", adjacent: ["greenland", "ontario", "eastern-us"] },
  { id: "western-us", name: "Western US", adjacent: ["alberta", "ontario", "eastern-us", "central-america"] },
  { id: "eastern-us", name: "Eastern US", adjacent: ["ontario", "quebec", "western-us", "central-america"] },
  { id: "central-america", name: "Central America", adjacent: ["western-us", "eastern-us"] },
];

const clone = (state: ConquestState): ConquestState => ({
  ...state,
  territories: Object.fromEntries(Object.entries(state.territories).map(([id, territory]) => [id, { ...territory, adjacent: [...territory.adjacent] }])),
  log: [...state.log],
  battle: state.battle ? { ...state.battle, attacker: [...state.battle.attacker], defender: [...state.battle.defender] } : null,
});

const shuffled = <T,>(items: T[], random: () => number): T[] => {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

const ownedCount = (state: ConquestState, owner: ConquestTurn) => Object.values(state.territories).filter((territory) => territory.owner === owner).length;
const addLog = (state: ConquestState, message: string) => { state.log = [...state.log.slice(-12), message]; };

export function createPacinConquestState(random: () => number = Math.random): ConquestState {
  const order = shuffled(TERRITORY_DEFS, random);
  const territories = Object.fromEntries(order.map((territory, index) => [territory.id, { ...territory, owner: (index % 2 === 0 ? "OP" : "AI") as ConquestTurn, armies: 3 as number }]));
  return {
    phase: "setup", turn: "OP", recruits: 0, selectedAttacker: null, selectedDefender: null,
    territories, log: ["[SYSTEM] Phase 1 North America skirmish initialized.", "[SYSTEM] Secure all nine territories to complete the protocol."],
    battle: null, winner: null, error: null,
  };
}

export function startPacinConquest(state: ConquestState): ConquestState {
  const next = clone(state);
  next.phase = "recruit"; next.turn = "OP"; next.recruits = Math.max(3, Math.floor(ownedCount(next, "OP") / 3)); next.error = null;
  addLog(next, `[SYSTEM] Recruitment phase started. ${next.recruits} recruits available.`);
  return next;
}

export function deployPacinConquestRecruit(state: ConquestState, territoryId: string): ConquestState {
  const next = clone(state);
  const territory = next.territories[territoryId];
  if (next.phase !== "recruit" || next.turn !== "OP" || !territory || territory.owner !== "OP" || next.recruits <= 0) {
    next.error = "Select an operator-controlled territory while recruits remain.";
    return next;
  }
  territory.armies += 1; next.recruits -= 1; next.error = null;
  addLog(next, `[RECRUIT] Deployed 1 troop to ${territory.name}.`);
  return next;
}

export function beginPacinConquestAttack(state: ConquestState): ConquestState {
  const next = clone(state);
  if (next.recruits > 0) { next.error = "Deploy all recruits before entering attack phase."; return next; }
  next.phase = "attack"; next.selectedAttacker = null; next.selectedDefender = null; next.error = null; next.battle = null;
  addLog(next, "[SYSTEM] Attack phase active. Select an attacker, then an adjacent enemy.");
  return next;
}

export function selectPacinConquestAttacker(state: ConquestState, territoryId: string): ConquestState {
  const next = clone(state); const territory = next.territories[territoryId];
  if (next.phase !== "attack" || next.turn !== "OP" || !territory || territory.owner !== "OP" || territory.armies < 2) { next.error = "Choose an operator territory with at least two troops."; return next; }
  next.selectedAttacker = territoryId; next.selectedDefender = null; next.error = null; addLog(next, `[ATTACK] ${territory.name} selected as launch point.`); return next;
}

export function resolvePacinConquestBattle(state: ConquestState, defenderId: string, random: () => number = Math.random): ConquestState {
  const next = clone(state); const attacker = next.selectedAttacker ? next.territories[next.selectedAttacker] : null; const defender = next.territories[defenderId];
  if (next.phase !== "attack" || !attacker || !defender || defender.owner === "OP" || !attacker.adjacent.includes(defenderId)) { next.error = "Target must be an adjacent enemy territory."; return next; }
  const attackDice = Math.min(3, attacker.armies - 1); const defendDice = Math.min(2, defender.armies);
  const attackRolls = Array.from({ length: attackDice }, () => Math.floor(random() * 6) + 1).sort((a, b) => b - a);
  const defendRolls = Array.from({ length: defendDice }, () => Math.floor(random() * 6) + 1).sort((a, b) => b - a);
  let attackerLosses = 0; let defenderLosses = 0;
  for (let index = 0; index < Math.min(attackRolls.length, defendRolls.length); index += 1) {
    if (attackRolls[index] > defendRolls[index]) defenderLosses += 1; else attackerLosses += 1;
  }
  attacker.armies -= attackerLosses; defender.armies -= defenderLosses;
  let conquered = false;
  if (defender.armies <= 0) {
    defender.owner = "OP"; defender.armies = Math.max(1, attackDice - attackerLosses); attacker.armies = Math.max(1, attacker.armies - defender.armies); conquered = true;
    addLog(next, `[BATTLE] ${attacker.name} conquered ${defender.name}.`);
  } else addLog(next, `[BATTLE] ${defender.name} held. ATK -${attackerLosses}, DEF -${defenderLosses}.`);
  next.battle = { attacker: attackRolls, defender: defendRolls, attackerLosses, defenderLosses, conquered }; next.selectedAttacker = null; next.selectedDefender = defenderId; next.error = null;
  if (ownedCount(next, "AI") === 0) { next.phase = "complete"; next.winner = "OP"; addLog(next, "[SYSTEM] Mission accomplished. North America secured."); }
  return next;
}

export function beginPacinConquestFortify(state: ConquestState): ConquestState {
  const next = clone(state); next.phase = "fortify"; next.selectedAttacker = null; next.selectedDefender = null; next.error = null; addLog(next, "[SYSTEM] Fortification phase active. Hold position or end turn."); return next;
}

export function endPacinConquestTurn(state: ConquestState): ConquestState {
  const next = clone(state); if (next.phase !== "fortify") { next.error = "Complete attack phase before ending the turn."; return next; }
  next.turn = next.turn === "OP" ? "AI" : "OP"; next.phase = "recruit"; next.recruits = Math.max(3, Math.floor(ownedCount(next, next.turn) / 3)); next.error = null; next.battle = null;
  addLog(next, `[SYSTEM] ${next.turn === "AI" ? "Pacin_Ghost" : "Operator"} recruitment phase. ${next.recruits} recruits available.`);
  return next;
}

export function simulatePacinConquestAiTurn(state: ConquestState, random: () => number = Math.random): ConquestState {
  const next = clone(state); if (next.turn !== "AI" || next.phase !== "recruit") return next;
  const aiTerritories = Object.values(next.territories).filter((territory) => territory.owner === "AI");
  if (aiTerritories.length === 0) { next.phase = "complete"; next.winner = "OP"; return next; }
  aiTerritories[0].armies += next.recruits; addLog(next, `[PACIN_GHOST] reinforced ${aiTerritories[0].name}.`); next.recruits = 0;
  const attacker = aiTerritories.find((territory) => territory.armies > 1 && territory.adjacent.some((id) => next.territories[id].owner === "OP"));
  const targetId = attacker?.adjacent.find((id) => next.territories[id].owner === "OP");
  if (attacker && targetId) {
    next.selectedAttacker = attacker.id; next.phase = "attack";
    const afterBattle = resolvePacinConquestBattle({ ...next, turn: "OP" }, targetId, random);
    const restored = clone(afterBattle); restored.turn = "AI"; restored.phase = "fortify"; restored.selectedAttacker = null; restored.selectedDefender = null; addLog(restored, "[PACIN_GHOST] completed a tactical assault and holds position."); return restored;
  }
  addLog(next, "[PACIN_GHOST] holds position."); next.phase = "fortify"; return next;
}

export function resetPacinConquest(random: () => number = Math.random): ConquestState { return createPacinConquestState(random); }
export function getPacinConquestTerritories(): string[] { return TERRITORY_DEFS.map((territory) => territory.id); }
