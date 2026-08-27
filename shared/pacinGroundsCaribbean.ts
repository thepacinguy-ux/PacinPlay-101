export type CaribbeanProtocol = "menu" | "cricket" | "domino" | "ludo";
export type CaribbeanOutcome = "success" | "failure" | null;
export type DominoBone = readonly [number, number];
export type DominoPlayer = 0 | 1 | 2;
export type DominoSide = "left" | "right";
export type DominoMove = { index: number; side: DominoSide };

export type DominoRound = {
  hands: [DominoBone[], DominoBone[], DominoBone[]];
  boneyard: DominoBone[];
  boardEnds: [number, number] | null;
  turn: DominoPlayer;
  scores: [number, number, number];
  sixLoveStreak: number;
  active: boolean;
  outcome: CaribbeanOutcome;
  winner: DominoPlayer | null;
  isFirstPlay: boolean;
  timeLeft: number;
};

export type CaribbeanState = {
  capital: number;
  protocol: CaribbeanProtocol;
  cricket: { position: number; active: boolean; outcome: CaribbeanOutcome };
  domino: DominoRound;
  ludo: { playerPosition: number; saboteurPositions: number[]; die: number | null; active: boolean; outcome: CaribbeanOutcome };
  log: string;
};

const STARTING_CAPITAL = 50;
const DOMINO_BUY_IN = 10;
const LUDO_BUY_IN = 15;

function generateDominoSet(): DominoBone[] {
  const set: DominoBone[] = [];
  for (let left = 0; left <= 6; left += 1) for (let right = left; right <= 6; right += 1) set.push([left, right]);
  return set;
}

function buildDominoRound(streak = 0, scores: [number, number, number] = [0, 0, 0]): DominoRound {
  const deck = generateDominoSet();
  return { hands: [deck.slice(0, 5), deck.slice(5, 10), deck.slice(10, 15)], boneyard: deck.slice(15), boardEnds: null, turn: 0, scores, sixLoveStreak: streak, active: true, outcome: null, winner: null, isFirstPlay: true, timeLeft: 7 };
}

export function createCaribbeanState(): CaribbeanState {
  return { capital: STARTING_CAPITAL, protocol: "menu", cricket: { position: 0, active: false, outcome: null }, domino: buildDominoRound(0), ludo: { playerPosition: 12, saboteurPositions: [0, 4, 20, 24], die: null, active: false, outcome: null }, log: "> PACINGROUNDS CARIBBEAN HUB INITIALIZED. SELECT A PROTOCOL." };
}

export function startCaribbeanProtocol(state: CaribbeanState, protocol: Exclude<CaribbeanProtocol, "menu">): CaribbeanState {
  if (state.protocol !== "menu") return state;
  const cost = protocol === "domino" ? DOMINO_BUY_IN : protocol === "ludo" ? LUDO_BUY_IN : 0;
  if (state.capital < cost) return { ...state, log: "> INSUFFICIENT KINETIC CAPITAL." };
  return { ...state, capital: state.capital - cost, protocol, cricket: protocol === "cricket" ? { position: 0, active: false, outcome: null } : state.cricket, domino: protocol === "domino" ? { ...state.domino, active: true, outcome: null } : state.domino, ludo: protocol === "ludo" ? { ...state.ludo, active: true, outcome: null, die: null } : state.ludo, log: `> ${protocol.toUpperCase()} PROTOCOL ACTIVE.` };
}

export function startCricketDelivery(state: CaribbeanState): CaribbeanState {
  if (state.protocol !== "cricket" || state.cricket.active || state.cricket.outcome) return state;
  return { ...state, cricket: { ...state.cricket, active: true, position: 0 }, log: "> DELIVERY INITIATED. WAIT FOR THE TARGET ZONE." };
}
export function advanceCricket(state: CaribbeanState): CaribbeanState {
  if (state.protocol !== "cricket" || !state.cricket.active) return state;
  const position = state.cricket.position + 1;
  return position > 12 ? resolveCricket(state, false, "BYPASS") : { ...state, cricket: { ...state.cricket, position }, log: "> PAYLOAD MOVING THROUGH THE PITCH." };
}
export function resolveCricket(state: CaribbeanState, hit: boolean, marker = hit ? "BOUNDARY" : "MISS"): CaribbeanState {
  if (state.protocol !== "cricket" || !state.cricket.active) return state;
  return { ...state, capital: hit ? state.capital + 6 : state.capital, cricket: { ...state.cricket, active: false, outcome: hit ? "success" : "failure" }, log: hit ? `> KINETIC ALIGNMENT: ${marker}. +$6 CAPITAL.` : `> SLUDGE ERROR: ${marker}. DELIVERY LOST.` };
}

export function getDominoValidMoves(round: DominoRound, player: DominoPlayer = round.turn): DominoMove[] {
  if (!round.active || player !== round.turn) return [];
  const hand = round.hands[player];
  if (round.isFirstPlay) return hand.map((_, index) => ({ index, side: "left" as const }));
  if (!round.boardEnds) return [];
  const moves: DominoMove[] = [];
  hand.forEach((tile, index) => {
    if (tile[0] === round.boardEnds![0] || tile[1] === round.boardEnds![0]) moves.push({ index, side: "left" });
    if (tile[0] === round.boardEnds![1] || tile[1] === round.boardEnds![1]) moves.push({ index, side: "right" });
  });
  return moves;
}

function orientToEnd(tile: DominoBone, end: number): number {
  return tile[0] === end ? tile[1] : tile[0];
}

export function playDominoTile(state: CaribbeanState, player: DominoPlayer, index: number, side: DominoSide): CaribbeanState {
  const round = state.domino;
  if (state.protocol !== "domino" || !round.active || player !== round.turn) return state;
  const move = getDominoValidMoves(round, player).find((candidate) => candidate.index === index && candidate.side === side);
  const tile = round.hands[player][index];
  if (!move || !tile) return state;
  let boardEnds: [number, number];
  if (round.isFirstPlay || !round.boardEnds) boardEnds = [tile[0], tile[1]];
  else if (side === "left") boardEnds = [orientToEnd(tile, round.boardEnds[0]), round.boardEnds[1]];
  else boardEnds = [round.boardEnds[0], orientToEnd(tile, round.boardEnds[1])];
  const hands = round.hands.map((hand, handIndex) => handIndex === player ? hand.filter((_, tileIndex) => tileIndex !== index) : [...hand]) as [DominoBone[], DominoBone[], DominoBone[]];
  const scores = [...round.scores] as [number, number, number];
  let capital = state.capital;
  const total = boardEnds[0] + boardEnds[1];
  if (total > 0 && total % 5 === 0) { scores[player] += total; if (player === 0) capital += total; }
  const handEmpty = hands[player].length === 0;
  const nextStreak = player === 0 && handEmpty ? round.sixLoveStreak + 1 : player !== 0 && (handEmpty || total > 0 && total % 5 === 0) ? 0 : round.sixLoveStreak;
  const outcome: CaribbeanOutcome = handEmpty ? (player === 0 ? "success" : "failure") : null;
  const log = handEmpty ? `> ROUND OVER. ${player === 0 ? "OPERATOR" : `SABOTEUR ${player}`} PURGED THEIR HAND. ${player === 0 ? `6-LOVE STREAK: ${nextStreak}/6.` : "BASELINE RESET."}` : `> ${player === 0 ? "OPERATOR" : `SABOTEUR ${player}`} SLAMMED [${tile[0]}|${tile[1]}]. ${total > 0 && total % 5 === 0 ? `ALL FIVES: ${total} POINTS.` : ""}`;
  return { ...state, capital, domino: { ...round, hands, boardEnds, scores, isFirstPlay: false, turn: handEmpty ? player : ((player + 1) % 3) as DominoPlayer, sixLoveStreak: nextStreak, active: !handEmpty, outcome, winner: handEmpty ? player : null, timeLeft: handEmpty ? 0 : 7 }, log };
}

export function drawDominoForPlayer(state: CaribbeanState, player: DominoPlayer = state.domino.turn): CaribbeanState {
  const round = state.domino;
  if (state.protocol !== "domino" || !round.active || player !== round.turn || round.boneyard.length === 0) return state;
  const tile = round.boneyard[round.boneyard.length - 1];
  const hands = round.hands.map((hand, index) => index === player ? [...hand, tile] : [...hand]) as [DominoBone[], DominoBone[], DominoBone[]];
  return { ...state, domino: { ...round, hands, boneyard: round.boneyard.slice(0, -1) }, log: `> ${player === 0 ? "OPERATOR" : `SABOTEUR ${player}`} DREW FROM THE SLUDGE PILE.` };
}

export function passDominoTurn(state: CaribbeanState): CaribbeanState {
  if (state.protocol !== "domino" || !state.domino.active) return state;
  const nextTurn = ((state.domino.turn + 1) % 3) as DominoPlayer;
  return { ...state, domino: { ...state.domino, turn: nextTurn, timeLeft: 7 }, log: `> ${state.domino.turn === 0 ? "OPERATOR" : `SABOTEUR ${state.domino.turn}`} PASSED. NEXT: ${nextTurn === 0 ? "OPERATOR" : `SABOTEUR ${nextTurn}`}.` };
}

export function beginNextDominoRound(state: CaribbeanState): CaribbeanState {
  if (state.protocol !== "domino") return state;
  return { ...state, domino: buildDominoRound(state.domino.sixLoveStreak, state.domino.scores), log: "> NEW ROUND SECURED. OPERATOR INITIATIVE." };
}

export function tickDomino(state: CaribbeanState): CaribbeanState {
  const round = state.domino;
  if (state.protocol !== "domino" || !round.active) return state;
  const timeLeft = round.timeLeft - 1;
  if (timeLeft > 0) return { ...state, domino: { ...round, timeLeft } };
  return { ...state, domino: { ...round, timeLeft: 0, active: false, outcome: "failure", sixLoveStreak: 0 }, log: "> TURN TIMEOUT. 6-LOVE BASELINE COMPROMISED. RESETTING TO ZERO." };
}

export function playDominoAI(state: CaribbeanState): CaribbeanState {
  const round = state.domino;
  if (state.protocol !== "domino" || !round.active || round.turn === 0) return state;
  let next = state;
  while (getDominoValidMoves(next.domino).length === 0 && next.domino.boneyard.length > 0) next = drawDominoForPlayer(next);
  const move = getDominoValidMoves(next.domino)[0];
  return move ? playDominoTile(next, next.domino.turn, move.index, move.side) : passDominoTurn(next);
}

export function rollLudo(state: CaribbeanState, die: number): CaribbeanState {
  if (state.protocol !== "ludo" || !state.ludo.active || state.ludo.outcome || die < 1 || die > 6) return state;
  const playerPosition = (state.ludo.playerPosition + die) % 25;
  const hitIndex = state.ludo.saboteurPositions.indexOf(playerPosition);
  const hit = hitIndex >= 0;
  const saboteurPositions = hit ? state.ludo.saboteurPositions.filter((_, index) => index !== hitIndex) : state.ludo.saboteurPositions;
  const outcome = saboteurPositions.length === 0 ? "success" : null;
  return { ...state, capital: hit ? state.capital + 8 : state.capital, ludo: { ...state.ludo, playerPosition, saboteurPositions, die, active: outcome === null, outcome }, log: hit ? (outcome ? "> ALL SABOTEURS RETURNED TO BASE. BLOCKADE CLEARED. +$8 CAPITAL." : "> SABOTEUR STRUCK. THE BLOCKADE WEAKENS. +$8 CAPITAL.") : "> TACTICAL DIE RESOLVED. AVOID THE RED NODES." };
}

export function returnToCaribbeanMenu(state: CaribbeanState): CaribbeanState {
  return { ...state, protocol: "menu", cricket: { ...state.cricket, active: false }, domino: { ...state.domino, active: false }, ludo: { ...state.ludo, active: false }, log: "> RETURNED TO ROOT MENU." };
}
