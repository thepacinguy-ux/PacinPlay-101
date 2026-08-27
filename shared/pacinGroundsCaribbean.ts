export type CaribbeanProtocol = "menu" | "cricket" | "domino" | "ludo";
export type CaribbeanOutcome = "success" | "failure" | null;
export type DominoBone = readonly [number, number];

export type CaribbeanState = {
  capital: number;
  protocol: CaribbeanProtocol;
  cricket: { position: number; active: boolean; outcome: CaribbeanOutcome };
  domino: { target: DominoBone; hand: DominoBone[]; timeLeft: number; active: boolean; outcome: CaribbeanOutcome };
  ludo: { playerPosition: number; saboteurPositions: number[]; die: number | null; active: boolean; outcome: CaribbeanOutcome };
  log: string;
};

const STARTING_CAPITAL = 50;
const DOMINO_BUY_IN = 10;
const LUDO_BUY_IN = 15;

export function createCaribbeanState(): CaribbeanState {
  return {
    capital: STARTING_CAPITAL,
    protocol: "menu",
    cricket: { position: 0, active: false, outcome: null },
    domino: { target: [3, 5], hand: [[5, 2], [1, 6], [4, 4]], timeLeft: 7, active: false, outcome: null },
    ludo: { playerPosition: 12, saboteurPositions: [0, 4, 20, 24], die: null, active: false, outcome: null },
    log: "> PACINGROUNDS CARIBBEAN HUB INITIALIZED. SELECT A PROTOCOL.",
  };
}

export function startCaribbeanProtocol(state: CaribbeanState, protocol: Exclude<CaribbeanProtocol, "menu">): CaribbeanState {
  if (state.protocol !== "menu") return state;
  const cost = protocol === "domino" ? DOMINO_BUY_IN : protocol === "ludo" ? LUDO_BUY_IN : 0;
  if (state.capital < cost) return { ...state, log: "> INSUFFICIENT KINETIC CAPITAL." };
  return {
    ...state,
    capital: state.capital - cost,
    protocol,
    cricket: protocol === "cricket" ? { position: 0, active: false, outcome: null } : state.cricket,
    domino: protocol === "domino" ? { ...state.domino, active: true, outcome: null, timeLeft: 7 } : state.domino,
    ludo: protocol === "ludo" ? { ...state.ludo, active: true, outcome: null, die: null } : state.ludo,
    log: `> ${protocol.toUpperCase()} PROTOCOL ACTIVE.`,
  };
}

export function startCricketDelivery(state: CaribbeanState): CaribbeanState {
  if (state.protocol !== "cricket" || state.cricket.active || state.cricket.outcome) return state;
  return { ...state, cricket: { ...state.cricket, active: true, position: 0 }, log: "> DELIVERY INITIATED. WAIT FOR THE TARGET ZONE." };
}

export function advanceCricket(state: CaribbeanState): CaribbeanState {
  if (state.protocol !== "cricket" || !state.cricket.active) return state;
  const position = state.cricket.position + 1;
  if (position > 12) return resolveCricket(state, false, "BYPASS");
  return { ...state, cricket: { ...state.cricket, position }, log: "> PAYLOAD MOVING THROUGH THE PITCH." };
}

export function resolveCricket(state: CaribbeanState, hit: boolean, marker = hit ? "BOUNDARY" : "MISS"): CaribbeanState {
  if (state.protocol !== "cricket" || !state.cricket.active) return state;
  return {
    ...state,
    capital: hit ? state.capital + 6 : state.capital,
    cricket: { ...state.cricket, active: false, outcome: hit ? "success" : "failure" },
    log: hit ? `> KINETIC ALIGNMENT: ${marker}. +$6 CAPITAL.` : `> SLUDGE ERROR: ${marker}. DELIVERY LOST.`,
  };
}

export function playDomino(state: CaribbeanState, handIndex: number): CaribbeanState {
  if (state.protocol !== "domino" || !state.domino.active || state.domino.outcome) return state;
  const bone = state.domino.hand[handIndex];
  if (!bone) return state;
  const matches = bone.includes(state.domino.target[0]) || bone.includes(state.domino.target[1]);
  return {
    ...state,
    capital: matches ? state.capital + 20 : Math.max(0, state.capital - 5),
    domino: { ...state.domino, active: false, outcome: matches ? "success" : "failure" },
    log: matches ? "> BONE MATCHED. KINETIC CHAIN COMPLETE. +$20 CAPITAL." : "> WRONG BONE. THE CHAIN COLLAPSED. -$5 CAPITAL.",
  };
}

export function tickDomino(state: CaribbeanState): CaribbeanState {
  if (state.protocol !== "domino" || !state.domino.active || state.domino.outcome) return state;
  const timeLeft = state.domino.timeLeft - 1;
  if (timeLeft <= 0) return { ...state, capital: Math.max(0, state.capital - 5), domino: { ...state.domino, timeLeft: 0, active: false, outcome: "failure" }, log: "> TIMEOUT. THE DOMINO NODE WENT COLD. -$5 CAPITAL." };
  return { ...state, domino: { ...state.domino, timeLeft } };
}

export function rollLudo(state: CaribbeanState, die: number): CaribbeanState {
  if (state.protocol !== "ludo" || !state.ludo.active || state.ludo.outcome || die < 1 || die > 6) return state;
  const playerPosition = (state.ludo.playerPosition + die) % 25;
  const hitIndex = state.ludo.saboteurPositions.indexOf(playerPosition);
  const hit = hitIndex >= 0;
  const saboteurPositions = hit ? state.ludo.saboteurPositions.filter((_, index) => index !== hitIndex) : state.ludo.saboteurPositions;
  const outcome = saboteurPositions.length === 0 ? "success" : null;
  return {
    ...state,
    capital: hit ? state.capital + 8 : state.capital,
    ludo: { ...state.ludo, playerPosition, saboteurPositions, die, active: outcome === null, outcome },
    log: hit ? (outcome ? "> ALL SABOTEURS RETURNED TO BASE. BLOCKADE CLEARED. +$8 CAPITAL." : "> SABOTEUR STRUCK. THE BLOCKADE WEAKENS. +$8 CAPITAL.") : "> TACTICAL DIE RESOLVED. AVOID THE RED NODES.",
  };
}

export function returnToCaribbeanMenu(state: CaribbeanState): CaribbeanState {
  return { ...state, protocol: "menu", cricket: { ...state.cricket, active: false }, domino: { ...state.domino, active: false }, ludo: { ...state.ludo, active: false }, log: "> RETURNED TO ROOT MENU." };
}
