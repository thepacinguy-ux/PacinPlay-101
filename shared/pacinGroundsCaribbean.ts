export type CaribbeanProtocol = "menu" | "domino" | "ludi" | "ceelo" | "lady";
export type CaribbeanOutcome = "success" | "failure" | null;
export type DominoBone = readonly [number, number];
export type DominoPlayer = 0 | 1 | 2 | 3;
export type DominoSide = "left" | "right";
export type DominoMove = { index: number; side: DominoSide };
export type DominoChainBone = { a: number; b: number };
export type LadyCard = "Q♥" | "J♠" | "J♣";
export type CeeLoDice = [number, number, number];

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

export type LudiRound = {
  playerPosition: number;
  laps: number;
  die: number | null;
  active: boolean;
  outcome: CaribbeanOutcome;
};

export type CeeLoRound = {
  dice: CeeLoDice;
  message: string;
  outcome: CaribbeanOutcome;
};

export type LadyRound = {
  cards: [LadyCard, LadyCard, LadyCard] | null;
  revealed: boolean;
  active: boolean;
  selected: number | null;
  outcome: CaribbeanOutcome;
};

export type CaribbeanState = {
  capital: number;
  protocol: CaribbeanProtocol;
  domino: DominoRound;
  ludi: LudiRound;
  ceelo: CeeLoRound;
  lady: LadyRound;
  log: string;
};

const STARTING_CAPITAL = 50;
const DOMINO_BUY_IN = 10;
const LUDI_BUY_IN = 15;
const CEELO_BUY_IN = 5;
const LADY_BUY_IN = 5;
const LUDI_LAPS_TO_WIN = 3;

function randomDie(): number { return Math.floor(Math.random() * 6) + 1; }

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

const emptyLudi = (): LudiRound => ({ playerPosition: 0, laps: 0, die: null, active: false, outcome: null });
const emptyCeeLo = (): CeeLoRound => ({ dice: [0, 0, 0], message: "Roll to set your point.", outcome: null });
const emptyLady = (): LadyRound => ({ cards: null, revealed: false, active: false, selected: null, outcome: null });

export function createCaribbeanState(): CaribbeanState {
  return { capital: STARTING_CAPITAL, protocol: "menu", domino: buildDominoRound(), ludi: emptyLudi(), ceelo: emptyCeeLo(), lady: emptyLady(), log: "> PACINYARD HUB INITIALIZED. SELECT DOMINOES, LUDI, CEE-LO, OR FIND THE LADY." };
}

export function startCaribbeanProtocol(state: CaribbeanState, protocol: Exclude<CaribbeanProtocol, "menu">): CaribbeanState {
  if (state.protocol !== "menu") return state;
  const cost = protocol === "domino" ? DOMINO_BUY_IN : protocol === "ludi" ? LUDI_BUY_IN : protocol === "ceelo" ? CEELO_BUY_IN : LADY_BUY_IN;
  if (state.capital < cost) return { ...state, log: "> INSUFFICIENT KINETIC CAPITAL." };
  return {
    ...state,
    capital: state.capital - cost,
    protocol,
    domino: protocol === "domino" ? buildDominoRound() : state.domino,
    ludi: protocol === "ludi" ? { ...emptyLudi(), active: true } : state.ludi,
    ceelo: protocol === "ceelo" ? emptyCeeLo() : state.ceelo,
    lady: protocol === "lady" ? emptyLady() : state.lady,
    log: `> ${protocol.toUpperCase()} PROTOCOL ACTIVE.`,
  };
}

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

export function rollLudi(state: CaribbeanState, die: number): CaribbeanState {
  if (state.protocol !== "ludi" || !state.ludi.active || state.ludi.outcome || die < 1 || die > 6) return state;
  const position = (state.ludi.playerPosition + die) % 24;
  const laps = state.ludi.laps + (position < state.ludi.playerPosition ? 1 : 0);
  const outcome: CaribbeanOutcome = laps >= LUDI_LAPS_TO_WIN ? "success" : null;
  return { ...state, capital: outcome === "success" ? state.capital + 8 : state.capital, ludi: { ...state.ludi, playerPosition: position, laps, die, active: outcome === null, outcome }, log: outcome === "success" ? "> THREE LAPS COMPLETE. LUDI CIRCUIT CLEARED. +$8 CAPITAL." : `> LUDI TOKEN ADVANCED TO NODE ${position}. ${LUDI_LAPS_TO_WIN - laps} LAPS REMAIN.` };
}

export function rollCeeLo(state: CaribbeanState, rolls: CeeLoDice = [randomDie(), randomDie(), randomDie()]): CaribbeanState {
  if (state.protocol !== "ceelo" || rolls.some((die) => die < 1 || die > 6)) return state;
  const sorted = [...rolls].sort((left, right) => left - right);
  let message = "No point. Roll again.";
  let outcome: CaribbeanOutcome = null;
  let reward = 0;
  if (sorted.join() === "4,5,6") { message = "4-5-6! AUTOMATIC WIN!"; outcome = "success"; reward = 12; }
  else if (sorted.join() === "1,2,3") { message = "1-2-3! AUTOMATIC LOSS!"; outcome = "failure"; }
  else if (sorted[0] === sorted[2]) { message = `TRIPS! (${sorted[0]}'s) Very strong!`; outcome = "success"; reward = 8; }
  else if (sorted[0] === sorted[1]) message = `Point is set to: ${sorted[2]}`;
  else if (sorted[1] === sorted[2]) message = `Point is set to: ${sorted[0]}`;
  return { ...state, capital: state.capital + reward, ceelo: { dice: rolls, message, outcome }, log: `> CEE-LO ${rolls.join("-")}: ${message}${reward ? ` +$${reward} CAPITAL.` : ""}` };
}

function shuffleLadyCards(random: () => number): [LadyCard, LadyCard, LadyCard] {
  const cards: LadyCard[] = ["Q♥", "J♠", "J♣"];
  for (let index = cards.length - 1; index > 0; index -= 1) {
    const target = Math.floor(random() * (index + 1));
    [cards[index], cards[target]] = [cards[target], cards[index]];
  }
  return cards as [LadyCard, LadyCard, LadyCard];
}

export function startFindLady(state: CaribbeanState, random: () => number = Math.random): CaribbeanState {
  if (state.protocol !== "lady") return state;
  return { ...state, lady: { cards: shuffleLadyCards(random), revealed: false, active: true, selected: null, outcome: null }, log: "> FIND THE LADY DEALT. FOLLOW THE QUEEN OF HEARTS." };
}

export function revealLady(state: CaribbeanState, index: number): CaribbeanState {
  if (state.protocol !== "lady" || !state.lady.active || !state.lady.cards || index < 0 || index > 2) return state;
  const won = state.lady.cards[index] === "Q♥";
  return { ...state, capital: won ? state.capital + 10 : state.capital, lady: { ...state.lady, revealed: true, active: false, selected: index, outcome: won ? "success" : "failure" }, log: won ? "> QUEEN OF HEARTS FOUND. OPERATOR WINS. +$10 CAPITAL." : "> WRONG CARD. THE HOUSE WINS THIS HAND." };
}

export function returnToCaribbeanMenu(state: CaribbeanState): CaribbeanState {
  return { ...state, protocol: "menu", domino: { ...state.domino, active: false }, ludi: { ...state.ludi, active: false }, lady: { ...state.lady, active: false }, log: "> RETURNED TO PACINYARD ROOT MENU." };
}
