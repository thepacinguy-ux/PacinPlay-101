export type CaribbeanProtocol = "menu" | "cricket" | "domino" | "ludo";
export type CaribbeanOutcome = "success" | "failure" | null;
export type DominoBone = readonly [number, number];
export type DominoPlayer = 0 | 1 | 2 | 3;
export type DominoSide = "left" | "right";
export type DominoMove = { index: number; side: DominoSide };
export type DominoChainBone = { a: number; b: number };

export type DominoRound = {
  hands: [DominoBone[], DominoBone[], DominoBone[], DominoBone[]];
  boneyard: DominoBone[];
  chain: DominoChainBone[];
  boardEnds: [number, number] | null;
  turn: DominoPlayer;
  passes: number;
  active: boolean;
  outcome: CaribbeanOutcome;
  winner: DominoPlayer | null;
  selectedTile: { player: DominoPlayer; index: number } | null;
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

function buildDominoRound(): DominoRound {
  const deck = generateDominoSet();
  const hands = [deck.slice(0, 7), deck.slice(7, 14), deck.slice(14, 21), deck.slice(21, 28)] as [DominoBone[], DominoBone[], DominoBone[], DominoBone[]];
  let starter: DominoPlayer = 0;
  let highest = -1;
  let starterIndex = -1;
  hands.forEach((hand, player) => hand.forEach((tile, index) => { if (tile[0] === tile[1] && tile[0] > highest) { highest = tile[0]; starter = player as DominoPlayer; starterIndex = index; } }));
  let chain: DominoChainBone[] = [];
  let boardEnds: [number, number] | null = null;
  if (starterIndex >= 0) {
    const start = hands[starter][starterIndex];
    chain = [{ a: start[0], b: start[1] }];
    boardEnds = [start[0], start[1]];
    hands[starter] = hands[starter].filter((_, index) => index !== starterIndex);
  }
  return { hands, boneyard: [], chain, boardEnds, turn: ((starter + 1) % 4) as DominoPlayer, passes: 0, active: true, outcome: null, winner: null, selectedTile: null };
}

export function createCaribbeanState(): CaribbeanState {
  return { capital: STARTING_CAPITAL, protocol: "menu", cricket: { position: 0, active: false, outcome: null }, domino: buildDominoRound(), ludo: { playerPosition: 12, saboteurPositions: [0, 4, 20, 24], die: null, active: false, outcome: null }, log: "> PACINYARD CARIBBEAN DOMINOES CRICKET INITIALIZED. SELECT A PROTOCOL." };
}

export function startCaribbeanProtocol(state: CaribbeanState, protocol: Exclude<CaribbeanProtocol, "menu">): CaribbeanState {
  if (state.protocol !== "menu") return state;
  const cost = protocol === "domino" ? DOMINO_BUY_IN : protocol === "ludo" ? LUDO_BUY_IN : 0;
  if (state.capital < cost) return { ...state, log: "> INSUFFICIENT KINETIC CAPITAL." };
  return { ...state, capital: state.capital - cost, protocol, cricket: protocol === "cricket" ? { position: 0, active: false, outcome: null } : state.cricket, domino: protocol === "domino" ? buildDominoRound() : state.domino, ludo: protocol === "ludo" ? { ...state.ludo, active: true, outcome: null, die: null } : state.ludo, log: `> ${protocol.toUpperCase()} PROTOCOL ACTIVE.` };
}

export function startCricketDelivery(state: CaribbeanState): CaribbeanState { if (state.protocol !== "cricket" || state.cricket.active || state.cricket.outcome) return state; return { ...state, cricket: { ...state.cricket, active: true, position: 0 }, log: "> DELIVERY INITIATED. WAIT FOR THE TARGET ZONE." }; }
export function advanceCricket(state: CaribbeanState): CaribbeanState { if (state.protocol !== "cricket" || !state.cricket.active) return state; const position = state.cricket.position + 1; return position > 12 ? resolveCricket(state, false, "BYPASS") : { ...state, cricket: { ...state.cricket, position }, log: "> PAYLOAD MOVING THROUGH THE PITCH." }; }
export function resolveCricket(state: CaribbeanState, hit: boolean, marker = hit ? "BOUNDARY" : "MISS"): CaribbeanState { if (state.protocol !== "cricket" || !state.cricket.active) return state; return { ...state, capital: hit ? state.capital + 6 : state.capital, cricket: { ...state.cricket, active: false, outcome: hit ? "success" : "failure" }, log: hit ? `> KINETIC ALIGNMENT: ${marker}. +$6 CAPITAL.` : `> SLUDGE ERROR: ${marker}. DELIVERY LOST.` }; }

export function getDominoValidMoves(round: DominoRound, player: DominoPlayer = round.turn): DominoMove[] {
  if (!round.active || player !== round.turn || !round.boardEnds) return [];
  const moves: DominoMove[] = [];
  round.hands[player].forEach((tile, index) => {
    if (tile[0] === round.boardEnds![0] || tile[1] === round.boardEnds![0]) moves.push({ index, side: "left" });
    if (tile[0] === round.boardEnds![1] || tile[1] === round.boardEnds![1]) moves.push({ index, side: "right" });
  });
  return moves;
}

function oppositePip(tile: DominoBone, end: number): number { return tile[0] === end ? tile[1] : tile[0]; }

export function selectDominoTile(state: CaribbeanState, index: number): CaribbeanState {
  if (state.protocol !== "domino" || !state.domino.active || state.domino.turn !== 0 || !state.domino.hands[0][index]) return state;
  return { ...state, domino: { ...state.domino, selectedTile: { player: 0, index } }, log: `> OPERATOR SELECTED [${state.domino.hands[0][index][0]}|${state.domino.hands[0][index][1]}]. CHOOSE LEFT OR RIGHT END.` };
}

export function playDominoTile(state: CaribbeanState, player: DominoPlayer, index: number, side: DominoSide): CaribbeanState {
  const round = state.domino;
  if (state.protocol !== "domino" || !round.active || player !== round.turn || !round.boardEnds) return state;
  const tile = round.hands[player][index];
  const legal = getDominoValidMoves(round, player).some((move) => move.index === index && move.side === side);
  if (!tile || !legal) return state;
  const boardEnds: [number, number] = side === "left" ? [oppositePip(tile, round.boardEnds[0]), round.boardEnds[1]] : [round.boardEnds[0], oppositePip(tile, round.boardEnds[1])];
  const placed: DominoChainBone = side === "left" ? { a: boardEnds[0], b: round.boardEnds[0] } : { a: round.boardEnds[1], b: boardEnds[1] };
  const hands = round.hands.map((hand, handIndex) => handIndex === player ? hand.filter((_, tileIndex) => tileIndex !== index) : [...hand]) as [DominoBone[], DominoBone[], DominoBone[], DominoBone[]];
  const handEmpty = hands[player].length === 0;
  const nextTurn = ((player + 1) % 4) as DominoPlayer;
  return { ...state, domino: { ...round, hands, chain: side === "left" ? [placed, ...round.chain] : [...round.chain, placed], boardEnds, turn: handEmpty ? player : nextTurn, passes: 0, active: !handEmpty, outcome: handEmpty ? "success" : null, winner: handEmpty ? player : null, selectedTile: null }, log: handEmpty ? `> PLAYER ${player + 1} WINS — RID OF ALL DOMINOES.` : `> PLAYER ${player + 1} PLAYED [${tile[0]}|${tile[1]}] ON ${side.toUpperCase()} END. NEXT: PLAYER ${nextTurn + 1}.` };
}

export function passDominoTurn(state: CaribbeanState): CaribbeanState {
  const round = state.domino;
  if (state.protocol !== "domino" || !round.active || getDominoValidMoves(round).length > 0) return state;
  const passes = round.passes + 1;
  const nextTurn = ((round.turn + 1) % 4) as DominoPlayer;
  if (passes >= 4) {
    const fewest = Math.min(...round.hands.map((hand) => hand.length));
    const winner = round.hands.findIndex((hand) => hand.length === fewest) as DominoPlayer;
    return { ...state, domino: { ...round, passes, active: false, outcome: "failure", winner }, log: `> ALL PLAYERS BLOCKED. PLAYER ${winner + 1} WINS WITH ${fewest} TILES LEFT.` };
  }
  return { ...state, domino: { ...round, passes, turn: nextTurn, selectedTile: null }, log: `> PLAYER ${round.turn + 1} PASSED — ENDS BLOCKED. NEXT: PLAYER ${nextTurn + 1}.` };
}

export type DominoAIMode = "greedy" | "tactical";

export function getDominoAIMove(state: CaribbeanState, mode: DominoAIMode = "greedy"): DominoMove | null {
  if (state.protocol !== "domino" || !state.domino.active || state.domino.turn === 0) return null;
  const round = state.domino;
  const validMoves = getDominoValidMoves(round);
  if (!validMoves.length) return null;
  if (mode === "greedy") {
    return [...validMoves].sort((left, right) => {
      const leftTile = round.hands[round.turn][left.index];
      const rightTile = round.hands[round.turn][right.index];
      return (rightTile[0] + rightTile[1]) - (leftTile[0] + leftTile[1]);
    })[0];
  }
  const suitCounts = Array.from({ length: 7 }, () => 0);
  round.hands[round.turn].forEach(([a, b]) => { suitCounts[a] += 1; if (b !== a) suitCounts[b] += 1; });
  return [...validMoves].sort((left, right) => {
    const score = (move: DominoMove) => {
      const tile = round.hands[round.turn][move.index];
      const end = move.side === "left" ? round.boardEnds![0] : round.boardEnds![1];
      const leaves = oppositePip(tile, end);
      return tile[0] + tile[1] + suitCounts[leaves] * 2 + (tile[0] === tile[1] ? 5 : 0);
    };
    return score(right) - score(left);
  })[0];
}

export function playDominoAI(state: CaribbeanState, mode: DominoAIMode = "greedy"): CaribbeanState {
  if (state.protocol !== "domino" || !state.domino.active || state.domino.turn === 0) return state;
  const move = getDominoAIMove(state, mode);
  return move ? playDominoTile(state, state.domino.turn, move.index, move.side) : passDominoTurn(state);
}

export function beginNextDominoRound(state: CaribbeanState): CaribbeanState { return state.protocol === "domino" ? { ...state, domino: buildDominoRound(), log: "> NEW FOUR-PLAYER ROUND SECURED. PLAYER INITIATIVE." } : state; }

export function rollLudo(state: CaribbeanState, die: number): CaribbeanState { if (state.protocol !== "ludo" || !state.ludo.active || state.ludo.outcome || die < 1 || die > 6) return state; const playerPosition = (state.ludo.playerPosition + die) % 25; const hitIndex = state.ludo.saboteurPositions.indexOf(playerPosition); const hit = hitIndex >= 0; const saboteurPositions = hit ? state.ludo.saboteurPositions.filter((_, index) => index !== hitIndex) : state.ludo.saboteurPositions; const outcome = saboteurPositions.length === 0 ? "success" : null; return { ...state, capital: hit ? state.capital + 8 : state.capital, ludo: { ...state.ludo, playerPosition, saboteurPositions, die, active: outcome === null, outcome }, log: hit ? (outcome ? "> ALL SABOTEURS RETURNED TO BASE. BLOCKADE CLEARED. +$8 CAPITAL." : "> SABOTEUR STRUCK. THE BLOCKADE WEAKENS. +$8 CAPITAL.") : "> TACTICAL DIE RESOLVED. AVOID THE RED NODES." }; }

export function returnToCaribbeanMenu(state: CaribbeanState): CaribbeanState { return { ...state, protocol: "menu", cricket: { ...state.cricket, active: false }, domino: { ...state.domino, active: false }, ludo: { ...state.ludo, active: false }, log: "> RETURNED TO ROOT MENU." }; }
