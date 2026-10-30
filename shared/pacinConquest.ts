export type ConquestPhase = "setup" | "claim" | "recruit" | "attack" | "fortify" | "complete";
export type ConquestTurn = "OP" | "AI";
export type ConquestOwner = ConquestTurn | "NEUTRAL";
export type ConquestContinent = "NA" | "SA" | "EU" | "AF" | "AS" | "AU";
export type ConquestPlayerColor = "blue" | "red" | "green" | "yellow" | "purple" | "orange";
export type ConquestSetup = { playerCount: 2 | 3 | 4 | 5 | 6; operatorColor: ConquestPlayerColor };

export type ConquestTerritory = {
  id: string;
  name: string;
  continent: ConquestContinent;
  adjacent: string[];
  owner: ConquestOwner;
  armies: number;
};

export type BattleReport = {
  attacker: number[];
  defender: number[];
  attackerLosses: number;
  defenderLosses: number;
  conquered: boolean;
  movedArmies: number;
};

export type ConquestReinforcementBreakdown = {
  base: number;
  continentBonuses: Partial<Record<ConquestContinent, number>>;
  total: number;
};

export type ConquestState = {
  phase: ConquestPhase;
  turn: ConquestTurn;
  recruits: number;
  reinforcementBreakdown: ConquestReinforcementBreakdown;
  selectedAttacker: string | null;
  selectedDefender: string | null;
  territories: Record<string, ConquestTerritory>;
  log: string[];
  battle: BattleReport | null;
  winner: ConquestTurn | null;
  error: string | null;
  setup: ConquestSetup;
  claimIndex: number;
  startingArmies: number;
  claimOrder: ConquestTurn[];

  selectedFortifySource: string | null;
};

export const PACIN_CONQUEST_CONTINENTS: Record<ConquestContinent, { name: string; bonus: number }> = {
  NA: { name: "North America", bonus: 5 },
  SA: { name: "South America", bonus: 2 },
  EU: { name: "Europe", bonus: 5 },
  AF: { name: "Africa", bonus: 3 },
  AS: { name: "Asia", bonus: 7 },
  AU: { name: "Australia", bonus: 2 },
};

type TerritoryDef = Omit<ConquestTerritory, "owner" | "armies">;

const make = (id: string, name: string, continent: ConquestContinent, adjacent: string[]): TerritoryDef => ({ id, name, continent, adjacent });

export const PACIN_CONQUEST_TERRITORY_DEFS: TerritoryDef[] = [
  // North America
  make("alaska", "Alaska", "NA", ["nw-territory", "alberta", "kamchatka"]),
  make("nw-territory", "NW Territory", "NA", ["alaska", "alberta", "ontario", "greenland"]),
  make("greenland", "Greenland", "NA", ["nw-territory", "ontario", "quebec", "iceland", "ukraine"]),
  make("alberta", "Alberta", "NA", ["alaska", "nw-territory", "ontario", "western-us"]),
  make("ontario", "Ontario", "NA", ["nw-territory", "greenland", "alberta", "quebec", "western-us", "eastern-us"]),
  make("quebec", "Quebec", "NA", ["greenland", "ontario", "eastern-us"]),
  make("western-us", "Western US", "NA", ["alberta", "ontario", "eastern-us", "central-america"]),
  make("eastern-us", "Eastern US", "NA", ["ontario", "quebec", "western-us", "central-america"]),
  make("central-america", "Central America", "NA", ["western-us", "eastern-us", "venezuela", "peru"]),
  // South America
  make("venezuela", "Venezuela", "SA", ["central-america", "peru", "brazil", "argentina"]),
  make("peru", "Peru", "SA", ["central-america", "venezuela", "brazil", "argentina"]),
  make("brazil", "Brazil", "SA", ["venezuela", "peru", "argentina", "north-africa", "south-africa"]),
  make("argentina", "Argentina", "SA", ["peru", "brazil", "venezuela", "south-africa"]),
  // Europe
  make("iceland", "Iceland", "EU", ["greenland", "scandinavia", "great-britain"]),
  make("scandinavia", "Scandinavia", "EU", ["iceland", "great-britain", "northern-europe", "ukraine"]),
  make("great-britain", "Great Britain", "EU", ["iceland", "scandinavia", "northern-europe", "western-europe"]),
  make("northern-europe", "Northern Europe", "EU", ["scandinavia", "great-britain", "western-europe", "southern-europe", "ukraine"]),
  make("western-europe", "Western Europe", "EU", ["great-britain", "northern-europe", "southern-europe", "north-africa"]),
  make("southern-europe", "Southern Europe", "EU", ["northern-europe", "western-europe", "ukraine", "north-africa", "egypt", "middle-east"]),
  make("ukraine", "Ukraine / Russia", "EU", ["scandinavia", "northern-europe", "southern-europe", "ural", "afghanistan", "middle-east", "greenland"]),
  // Africa
  make("north-africa", "North Africa", "AF", ["brazil", "western-europe", "southern-europe", "egypt", "east-africa", "congo"]),
  make("egypt", "Egypt", "AF", ["north-africa", "southern-europe", "east-africa", "congo", "middle-east"]),
  make("east-africa", "East Africa", "AF", ["egypt", "north-africa", "congo", "south-africa", "madagascar", "middle-east"]),
  make("congo", "Congo", "AF", ["north-africa", "egypt", "east-africa", "south-africa"]),
  make("south-africa", "South Africa", "AF", ["brazil", "argentina", "congo", "east-africa", "madagascar"]),
  make("madagascar", "Madagascar", "AF", ["east-africa", "south-africa"]),
  // Asia
  make("ural", "Ural", "AS", ["ukraine", "afghanistan", "china", "siberia"]),
  make("siberia", "Siberia", "AS", ["ural", "china", "mongolia", "irkutsk", "yakutsk"]),
  make("yakutsk", "Yakutsk", "AS", ["siberia", "irkutsk", "kamchatka"]),
  make("kamchatka", "Kamchatka", "AS", ["yakutsk", "irkutsk", "mongolia", "japan", "alaska"]),
  make("irkutsk", "Irkutsk", "AS", ["siberia", "yakutsk", "kamchatka", "mongolia"]),
  make("mongolia", "Mongolia", "AS", ["siberia", "irkutsk", "kamchatka", "japan", "china"]),
  make("afghanistan", "Afghanistan", "AS", ["ukraine", "ural", "china", "india", "middle-east"]),
  make("china", "China", "AS", ["ural", "siberia", "mongolia", "afghanistan", "india", "siam"]),
  make("japan", "Japan", "AS", ["kamchatka", "mongolia"]),
  make("middle-east", "Middle East", "AS", ["ukraine", "southern-europe", "egypt", "east-africa", "afghanistan", "india"]),
  make("india", "India", "AS", ["middle-east", "afghanistan", "china", "siam"]),
  make("siam", "Siam", "AS", ["india", "china", "indonesia"]),
  // Australia
  make("indonesia", "Indonesia", "AU", ["siam", "new-guinea", "western-australia"]),
  make("new-guinea", "New Guinea", "AU", ["indonesia", "western-australia", "eastern-australia"]),
  make("western-australia", "Western Australia", "AU", ["indonesia", "new-guinea", "eastern-australia"]),
  make("eastern-australia", "Eastern Australia", "AU", ["new-guinea", "western-australia"]),
];

const clone = (state: ConquestState): ConquestState => ({
  ...state,
  reinforcementBreakdown: { ...state.reinforcementBreakdown, continentBonuses: { ...state.reinforcementBreakdown.continentBonuses } },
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
const startingArmyPool = (playerCount: ConquestSetup["playerCount"]) => ({ 2: 40, 3: 35, 4: 30, 5: 25, 6: 20 }[playerCount]);
const claimComplete = (state: ConquestState) => Object.values(state.territories).every((territory) => territory.owner !== "NEUTRAL");
const distributeStartingArmies = (state: ConquestState) => {
  for (const owner of ["OP", "AI"] as const) {
    const held = Object.values(state.territories).filter((territory) => territory.owner === owner);
    let remaining = Math.max(0, state.startingArmies - held.length);
    let index = 0;
    while (remaining > 0 && held.length > 0) { held[index % held.length].armies += 1; remaining -= 1; index += 1; }
  }
};
const controlsContinent = (state: ConquestState, owner: ConquestTurn, continent: ConquestContinent) => Object.values(state.territories).filter((territory) => territory.continent === continent).every((territory) => territory.owner === owner);
const addLog = (state: ConquestState, message: string) => { state.log = [...state.log.slice(-14), message]; };

export const PACIN_CONQUEST_PLAYER_COLORS: ConquestPlayerColor[] = ["blue", "red", "green", "yellow", "purple", "orange"];
export const PACIN_CONQUEST_PLAYER_COLOR_HEX: Record<ConquestPlayerColor, string> = { blue: "#3b82f6", red: "#ef4444", green: "#22c55e", yellow: "#eab308", purple: "#a855f7", orange: "#f97316" };

export function configurePacinConquest(state: ConquestState, setup: Partial<ConquestSetup>): ConquestState {
  const next = clone(state);
  if (next.phase !== "setup") { next.error = "Setup can only be changed before initialization."; return next; }
  next.setup = { ...next.setup, ...setup };
  next.error = null;
  addLog(next, `[SYSTEM] Setup matrix ready: ${next.setup.playerCount} players, ${next.setup.operatorColor.toUpperCase()} operator color.`);
  return next;
}

export function calculatePacinConquestReinforcements(state: ConquestState, owner: ConquestTurn): ConquestReinforcementBreakdown {
  const base = Math.max(3, Math.floor(ownedCount(state, owner) / 3));
  const continentBonuses = (Object.keys(PACIN_CONQUEST_CONTINENTS) as ConquestContinent[]).reduce<Partial<Record<ConquestContinent, number>>>((bonuses, continent) => {
    if (controlsContinent(state, owner, continent)) bonuses[continent] = PACIN_CONQUEST_CONTINENTS[continent].bonus;
    return bonuses;
  }, {});
  const total = base + Object.values(continentBonuses).reduce((sum, bonus) => sum + (bonus ?? 0), 0);
  return { base, continentBonuses, total };
}

export function createPacinConquestState(random: () => number = Math.random): ConquestState {
  const order = shuffled(PACIN_CONQUEST_TERRITORY_DEFS, random);
  const territories = Object.fromEntries(order.map((territory) => [territory.id, { ...territory, owner: "NEUTRAL" as const, armies: 0 }]));
  const draft = { territories } as ConquestState;
  const reinforcementBreakdown = calculatePacinConquestReinforcements(draft, "OP");
  return {
    phase: "setup", turn: "OP", recruits: 0, reinforcementBreakdown, selectedAttacker: null, selectedDefender: null,
    territories, log: ["[SYSTEM] 42-territory global board initialized.", "[SYSTEM] Six continents mapped. Standby for classic claim protocol."],
    battle: null, winner: null, error: null, setup: { playerCount: 2, operatorColor: "blue" }, claimIndex: 0, startingArmies: 40, claimOrder: ["OP", "AI"], selectedFortifySource: null,
  };
}

export function startPacinConquest(state: ConquestState): ConquestState {
  const next = clone(state);
  next.phase = "claim"; next.turn = "OP"; next.claimIndex = 0; next.claimOrder = ["OP", "AI"]; next.startingArmies = startingArmyPool(next.setup.playerCount); next.recruits = 0; next.error = null; next.selectedFortifySource = null;
  addLog(next, `[SYSTEM] Classic claim phase started. ${Object.keys(next.territories).length} neutral territories await alternating claims.`);
  return next;
}

export function claimPacinConquestTerritory(state: ConquestState, territoryId: string): ConquestState {
  const next = clone(state); const territory = next.territories[territoryId];
  if (next.phase !== "claim" || !territory || territory.owner !== "NEUTRAL") { next.error = "Select an unclaimed neutral territory during the claim phase."; return next; }
  const claimant = next.claimOrder[next.claimIndex % next.claimOrder.length];
  territory.owner = claimant; territory.armies = 1; next.claimIndex += 1; next.turn = next.claimOrder[next.claimIndex % next.claimOrder.length]; next.error = null;
  addLog(next, `[CLAIM] ${territory.name} assigned to ${claimant === "OP" ? "Operator" : "Hostile Virtual Opponent"}.`);
  if (claimComplete(next)) {
    distributeStartingArmies(next);
    next.phase = "recruit"; next.turn = "OP"; next.reinforcementBreakdown = calculatePacinConquestReinforcements(next, "OP"); next.recruits = next.reinforcementBreakdown.total;
    addLog(next, `[SYSTEM] Claim phase complete. Starting armies distributed. Operator reinforcement pool: ${next.recruits}.`);
  }
  return next;
}

export function deployPacinConquestRecruit(state: ConquestState, territoryId: string): ConquestState {
  const next = clone(state); const territory = next.territories[territoryId];
  if (next.phase !== "recruit" || next.turn !== "OP" || !territory || territory.owner !== "OP" || next.recruits <= 0) {
    next.error = "Select an operator-controlled territory while reinforcements remain.";
    return next;
  }
  territory.armies += 1; next.recruits -= 1; next.error = null;
  addLog(next, `[RECRUIT] Deployed 1 troop to ${territory.name}. ${next.recruits} remain.`);
  return next;
}

export function movePacinConquestTroops(state: ConquestState, fromId: string, toId: string, armies = 1): ConquestState {
  const next = clone(state);
  const from = next.territories[fromId];
  const to = next.territories[toId];
  const validPhase = next.phase === "recruit" || next.phase === "fortify";
  if (!validPhase || next.turn !== "OP" || !from || !to || from.owner !== "OP" || to.owner !== "OP" || !from.adjacent.includes(toId) || !Number.isInteger(armies) || armies <= 0 || from.armies - armies < 1) {
    next.error = "Move troops only between adjacent operator territories while preserving one troop behind.";
    return next;
  }
  from.armies -= armies;
  to.armies += armies;
  next.selectedFortifySource = null;
  next.error = null;
  addLog(next, `[MOVE] Shifted ${armies} troop${armies === 1 ? "" : "s"} from ${from.name} to ${to.name}.`);
  return next;
}

export function beginPacinConquestAttack(state: ConquestState): ConquestState {
  const next = clone(state);
  if (next.phase !== "recruit" || next.turn !== "OP" || next.recruits > 0) { next.error = "Deploy all reinforcements before entering attack phase."; return next; }
  next.phase = "attack"; next.selectedAttacker = null; next.selectedDefender = null; next.error = null; next.battle = null;
  addLog(next, "[SYSTEM] Attack phase active. Select an operator territory, then an adjacent hostile territory.");
  return next;
}

export function selectPacinConquestAttacker(state: ConquestState, territoryId: string): ConquestState {
  const next = clone(state); const territory = next.territories[territoryId];
  if (next.phase !== "attack" || next.turn !== "OP" || !territory || territory.owner !== "OP" || territory.armies < 2) { next.error = "Choose an operator territory with at least two troops."; return next; }
  next.selectedAttacker = territoryId; next.selectedDefender = null; next.error = null; addLog(next, `[ATTACK] ${territory.name} selected as launch point.`); return next;
}

export function resolvePacinConquestBattle(state: ConquestState, defenderId: string, random: () => number = Math.random): ConquestState {
  const next = clone(state); const attacker = next.selectedAttacker ? next.territories[next.selectedAttacker] : null; const defender = next.territories[defenderId];
  if (next.phase !== "attack" || !attacker || !defender || attacker.owner !== next.turn || defender.owner === attacker.owner || !attacker.adjacent.includes(defenderId)) { next.error = "Target must be an adjacent hostile territory."; return next; }
  const attackDice = Math.min(3, attacker.armies - 1); const defendDice = Math.min(2, defender.armies);
  const attackRolls = Array.from({ length: attackDice }, () => Math.floor(random() * 6) + 1).sort((a, b) => b - a);
  const defendRolls = Array.from({ length: defendDice }, () => Math.floor(random() * 6) + 1).sort((a, b) => b - a);
  let attackerLosses = 0; let defenderLosses = 0;
  for (let index = 0; index < Math.min(attackRolls.length, defendRolls.length); index += 1) {
    if (attackRolls[index] > defendRolls[index]) defenderLosses += 1; else attackerLosses += 1;
  }
  attacker.armies -= attackerLosses; defender.armies -= defenderLosses;
  let conquered = false; let movedArmies = 0;
  if (defender.armies <= 0) {
    const previousOwner = defender.owner;
    movedArmies = Math.min(attackDice, Math.max(1, attacker.armies - 1));
    attacker.armies -= movedArmies;
    defender.owner = attacker.owner; defender.armies = movedArmies; conquered = true;
    addLog(next, `[BATTLE] ${attacker.name} conquered ${defender.name} and advanced ${movedArmies} troops.`);
    if (previousOwner !== defender.owner) next.selectedDefender = defenderId;
  } else addLog(next, `[BATTLE] ${defender.name} held. ATK -${attackerLosses}, DEF -${defenderLosses}.`);
  next.battle = { attacker: attackRolls, defender: defendRolls, attackerLosses, defenderLosses, conquered, movedArmies }; next.selectedAttacker = null; next.error = null;
  if (ownedCount(next, "AI") === 0) { next.phase = "complete"; next.winner = "OP"; addLog(next, "[SYSTEM] Mission accomplished. Global board secured."); }
  else if (ownedCount(next, "OP") === 0) { next.phase = "complete"; next.winner = "AI"; addLog(next, "[SYSTEM] Protocol failed. Operator territories lost."); }
  return next;
}

export function beginPacinConquestFortify(state: ConquestState): ConquestState {
  const next = clone(state); if (next.phase !== "attack" || next.turn !== "OP") { next.error = "Complete the operator attack phase before fortification."; return next; }
  next.phase = "fortify"; next.selectedAttacker = null; next.selectedDefender = null; next.selectedFortifySource = null; next.error = null; addLog(next, "[SYSTEM] Fortification phase active. Select connected blue territories to move troops, or end turn."); return next;
}

export function endPacinConquestTurn(state: ConquestState): ConquestState {
  const next = clone(state); if (next.phase !== "fortify") { next.error = "Complete attack phase before ending the turn."; return next; }
  next.turn = next.turn === "OP" ? "AI" : "OP"; next.phase = "recruit"; next.reinforcementBreakdown = calculatePacinConquestReinforcements(next, next.turn); next.recruits = next.reinforcementBreakdown.total; next.selectedFortifySource = null; next.error = null; next.battle = null;
  addLog(next, `[SYSTEM] ${next.turn === "AI" ? "HOSTILE VIRTUAL OPPONENT" : "Operator"} reinforcement phase. ${next.recruits} troops available.`);
  return next;
}

export function simulatePacinConquestAiTurn(state: ConquestState, random: () => number = Math.random): ConquestState {
  const next = clone(state); if (next.turn !== "AI" || next.phase !== "recruit") return next;
  const aiTerritories = Object.values(next.territories).filter((territory) => territory.owner === "AI");
  if (aiTerritories.length === 0) { next.phase = "complete"; next.winner = "OP"; return next; }
  const target = aiTerritories[0]; target.armies += next.recruits; addLog(next, `[HOSTILE VIRTUAL OPPONENT] Reinforced ${target.name} with ${next.recruits} troops.`); next.recruits = 0;
  const attacker = aiTerritories.find((territory) => territory.armies > 1 && territory.adjacent.some((id) => next.territories[id]?.owner === "OP"));
  const targetId = attacker?.adjacent.find((id) => next.territories[id]?.owner === "OP");
  if (attacker && targetId) {
    next.selectedAttacker = attacker.id; next.phase = "attack";
    const afterBattle = resolvePacinConquestBattle(next, targetId, random);
    if (afterBattle.phase === "complete") return afterBattle;
    const restored = clone(afterBattle); restored.turn = "AI"; restored.phase = "fortify"; restored.selectedAttacker = null; restored.selectedDefender = null; addLog(restored, "[HOSTILE VIRTUAL OPPONENT] Tactical assault complete. Operator turn pending."); return restored;
  }
  addLog(next, "[HOSTILE VIRTUAL OPPONENT] Holds position. Operator turn pending."); next.phase = "fortify"; return next;
}

export function resetPacinConquest(random: () => number = Math.random): ConquestState { return createPacinConquestState(random); }
export function getPacinConquestTerritories(): string[] { return PACIN_CONQUEST_TERRITORY_DEFS.map((territory) => territory.id); }

export type ConquestMapPosition = { x: number; y: number };

export const PACIN_CONQUEST_MAP_POSITIONS: Record<string, ConquestMapPosition> = {
  alaska: { x: 12, y: 8 }, "nw-territory": { x: 22, y: 16 }, greenland: { x: 38, y: 5 }, alberta: { x: 14, y: 27 }, ontario: { x: 26, y: 27 }, quebec: { x: 38, y: 27 }, "western-us": { x: 14, y: 38 }, "eastern-us": { x: 28, y: 40 }, "central-america": { x: 18, y: 52 },
  venezuela: { x: 28, y: 62 }, peru: { x: 24, y: 74 }, brazil: { x: 36, y: 70 }, argentina: { x: 28, y: 88 },
  iceland: { x: 47, y: 9 }, "great-britain": { x: 47, y: 19 }, scandinavia: { x: 54, y: 9 }, "northern-europe": { x: 54, y: 22 }, "western-europe": { x: 47, y: 29 }, "southern-europe": { x: 54, y: 34 }, ukraine: { x: 65, y: 12 },
  "north-africa": { x: 48, y: 44 }, egypt: { x: 56, y: 44 }, "east-africa": { x: 62, y: 56 }, congo: { x: 50, y: 60 }, "south-africa": { x: 50, y: 78 }, madagascar: { x: 64, y: 76 },
  "middle-east": { x: 62, y: 34 }, afghanistan: { x: 68, y: 28 }, ural: { x: 71, y: 18 }, siberia: { x: 77, y: 8 }, yakutsk: { x: 85, y: 8 }, irkutsk: { x: 83, y: 16 }, kamchatka: { x: 93, y: 12 }, mongolia: { x: 83, y: 24 }, japan: { x: 93, y: 26 }, china: { x: 77, y: 36 }, india: { x: 70, y: 42 }, siam: { x: 79, y: 48 },
  indonesia: { x: 80, y: 62 }, "new-guinea": { x: 89, y: 60 }, "western-australia": { x: 82, y: 78 }, "eastern-australia": { x: 91, y: 76 },
};

export const PACIN_CONQUEST_CONTINENT_COLORS: Record<ConquestContinent, string> = {
  NA: "#ffb900", SA: "#ffc84d", EU: "#40c4ff", AF: "#8d6e63", AS: "#66bb6a", AU: "#ba68c8",
};

export const PACIN_CONQUEST_HIDDEN_MAP_CONNECTIONS = new Set<string>();
