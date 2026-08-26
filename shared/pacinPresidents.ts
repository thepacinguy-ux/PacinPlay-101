export const PRESIDENT_RANKS = ["3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A", "2"] as const;
export type PresidentRank = (typeof PRESIDENT_RANKS)[number];
export type PresidentRole = "Sovereign" | "Apex" | "Sub-Baseline" | "Sludge" | null;

export const PRESIDENT_VALUES: Record<PresidentRank, number> = {
  "3": 3,
  "4": 4,
  "5": 5,
  "6": 6,
  "7": 7,
  "8": 8,
  "9": 9,
  "10": 10,
  J: 11,
  Q: 12,
  K: 13,
  A: 14,
  "2": 15,
};

export type PresidentPlayer = {
  name: string;
  style: string;
  isHuman: boolean;
  hand: PresidentRank[];
  role: PresidentRole;
};

export type PresidentPile = { rank: PresidentRank; count: number } | null;

export type PresidentState = {
  players: PresidentPlayer[];
  pile: PresidentPile;
  turnIndex: number;
  passCount: number;
  finishedOrder: number[];
  winner: number | null;
  log: string[];
};

export type PresidentMove = { indices: number[]; cards: PresidentRank[] };

export const PRESIDENT_AI_PROFILES = [
  { name: "Jalisa Gee", style: "chaos" },
  { name: "Demmy", style: "fundamentalist" },
  { name: "Apex Prime", style: "calculator" },
  { name: "Tee", style: "sovereign" },
  { name: "The Sludge", style: "chaos" },
  { name: "Beta Node", style: "fundamentalist" },
] as const;

export function buildPresidentDeck(): PresidentRank[] {
  return PRESIDENT_RANKS.flatMap((rank) => [rank, rank, rank, rank]);
}

export function deterministicShuffle<T>(values: T[], seed = 17): T[] {
  const output = [...values];
  let state = Math.abs(seed) || 17;
  for (let index = output.length - 1; index > 0; index -= 1) {
    state = (state * 1664525 + 1013904223) >>> 0;
    const swapIndex = state % (index + 1);
    [output[index], output[swapIndex]] = [output[swapIndex], output[index]];
  }
  return output;
}

export function createPresidentState(opponentCount = 3, seed = 17): PresidentState {
  const count = Math.max(1, Math.min(6, Math.floor(opponentCount)));
  const deck = deterministicShuffle(buildPresidentDeck(), seed);
  const players: PresidentPlayer[] = [{ name: "Sovereign Operator", style: "human", isHuman: true, hand: [], role: null }];
  PRESIDENT_AI_PROFILES.slice(0, count).forEach((profile) => players.push({ ...profile, isHuman: false, hand: [], role: null }));
  deck.forEach((card, index) => players[index % players.length].hand.push(card));
  players.forEach((player) => player.hand.sort((left, right) => PRESIDENT_VALUES[left] - PRESIDENT_VALUES[right]));
  return { players, pile: null, turnIndex: 0, passCount: 0, finishedOrder: [], winner: null, log: [`Matrix deployed for ${players.length} operators.`] };
}

export function getActivePlayerCount(state: PresidentState): number {
  return state.players.filter((player) => player.hand.length > 0).length;
}

export function getNextActivePlayer(state: PresidentState, fromIndex: number): number {
  for (let step = 1; step <= state.players.length; step += 1) {
    const next = (fromIndex + step) % state.players.length;
    if (state.players[next].hand.length > 0) return next;
  }
  return fromIndex;
}

export function legalPresidentMove(move: PresidentMove, pile: PresidentPile): boolean {
  if (!move.cards.length || move.cards.some((card) => card !== move.cards[0])) return false;
  if (!pile) return true;
  if (move.cards.length !== pile.count) return false;
  if (move.cards[0] === "2") return true;
  return PRESIDENT_VALUES[move.cards[0]] > PRESIDENT_VALUES[pile.rank];
}

export function enumeratePresidentMoves(hand: PresidentRank[], pile: PresidentPile): PresidentMove[] {
  const moves: PresidentMove[] = [];
  const grouped = new Map<PresidentRank, number[]>();
  hand.forEach((card, index) => grouped.set(card, [...(grouped.get(card) ?? []), index]));
  grouped.forEach((indices, rank) => {
    const maxCount = pile ? pile.count : indices.length;
    for (let count = 1; count <= Math.min(indices.length, maxCount); count += 1) {
      const move = { indices: indices.slice(0, count), cards: Array.from({ length: count }, () => rank) };
      if (legalPresidentMove(move, pile)) moves.push(move);
    }
  });
  return moves.sort((left, right) => PRESIDENT_VALUES[left.cards[0]] - PRESIDENT_VALUES[right.cards[0]] || left.cards.length - right.cards.length);
}

function appendLog(state: PresidentState, message: string): PresidentState {
  return { ...state, log: [message, ...state.log].slice(0, 8) };
}

function assignRole(state: PresidentState, playerIndex: number): PresidentState {
  if (state.finishedOrder.includes(playerIndex)) return state;
  const finishedOrder = [...state.finishedOrder, playerIndex];
  const roleByPlace: PresidentRole[] = ["Sovereign", "Apex", "Sub-Baseline", "Sludge"];
  const players = state.players.map((player) => ({ ...player, role: finishedOrder.includes(state.players.indexOf(player)) ? roleByPlace[finishedOrder.indexOf(state.players.indexOf(player))] ?? null : player.role }));
  return { ...state, players, finishedOrder, winner: finishedOrder[0] ?? null };
}

export function playPresidentMove(state: PresidentState, move: PresidentMove): PresidentState {
  const player = state.players[state.turnIndex];
  if (!legalPresidentMove(move, state.pile) || move.indices.some((index) => player.hand[index] !== move.cards[0])) return state;
  const indices = new Set(move.indices);
  const hand = player.hand.filter((_, index) => !indices.has(index));
  let next: PresidentState = { ...state, players: state.players.map((item, index) => index === state.turnIndex ? { ...item, hand } : item), pile: move.cards[0] === "2" ? null : { rank: move.cards[0], count: move.cards.length }, passCount: 0 };
  next = appendLog(next, `${player.name} deployed ${move.cards.length} × ${move.cards[0]}${move.cards[0] === "2" ? " — SYSTEM OVERRIDE" : ""}.`);
  if (hand.length === 0) next = assignRole(next, state.turnIndex);
  if (getActivePlayerCount(next) <= 1) {
    const lastActive = next.players.findIndex((item) => item.hand.length > 0);
    const resolved = lastActive >= 0 && !next.finishedOrder.includes(lastActive) ? assignRole(next, lastActive) : next;
    return appendLog({ ...resolved, winner: resolved.finishedOrder[0] ?? state.turnIndex }, "HIERARCHY ESTABLISHED.");
  }
  const turnIndex = move.cards[0] === "2" ? state.turnIndex : getNextActivePlayer(next, state.turnIndex);
  return { ...next, turnIndex };
}

export function passPresidentTurn(state: PresidentState): PresidentState {
  const player = state.players[state.turnIndex];
  const activeCount = getActivePlayerCount(state);
  const passCount = state.passCount + 1;
  const shouldFlush = passCount >= Math.max(1, activeCount - 1);
  const next = { ...state, pile: shouldFlush ? null : state.pile, passCount: shouldFlush ? 0 : passCount, turnIndex: getNextActivePlayer(state, state.turnIndex) };
  return appendLog(next, shouldFlush ? "All active operators passed. The sludge pile is flushed." : `${player.name} passed and held position.`);
}

export function choosePresidentAIMove(state: PresidentState): PresidentMove | null {
  const moves = enumeratePresidentMoves(state.players[state.turnIndex].hand, state.pile);
  if (!moves.length) return null;
  const player = state.players[state.turnIndex];
  if (player.style === "chaos") return moves[moves.length - 1];
  if (player.style === "calculator" || player.style === "sovereign") return moves.find((move) => move.cards[0] === "2") ?? moves[moves.length - 1];
  return moves[0];
}

export function prepareNextPresidentRound(previous: PresidentState, seed = 17): PresidentState {
  const next = createPresidentState(previous.players.length - 1, seed);
  const sovereignIndex = previous.players.findIndex((player) => player.role === "Sovereign");
  const sludgeIndex = previous.players.findIndex((player) => player.role === "Sludge");
  if (sovereignIndex < 0 || sludgeIndex < 0 || sovereignIndex === sludgeIndex) return next;
  const sovereignHand = [...next.players[sovereignIndex].hand].sort((a, b) => PRESIDENT_VALUES[a] - PRESIDENT_VALUES[b]);
  const sludgeHand = [...next.players[sludgeIndex].hand].sort((a, b) => PRESIDENT_VALUES[a] - PRESIDENT_VALUES[b]);
  const best = sludgeHand.pop();
  const relief = sovereignHand.shift();
  if (!best || !relief) return next;
  const players = next.players.map((player, index) => index === sludgeIndex ? { ...player, hand: [...sludgeHand, relief].sort((a, b) => PRESIDENT_VALUES[a] - PRESIDENT_VALUES[b]) } : index === sovereignIndex ? { ...player, hand: [...sovereignHand, best].sort((a, b) => PRESIDENT_VALUES[a] - PRESIDENT_VALUES[b]) } : player);
  return appendLog({ ...next, players }, `${previous.players[sludgeIndex].name} paid ${best} to ${previous.players[sovereignIndex].name}; ${relief} returned to the Sludge.`);
}

export function taxBestAsset(state: PresidentState): PresidentState {
  const sovereignIndex = state.finishedOrder.find((index) => state.players[index].role === "Sovereign");
  const sludgeIndex = state.finishedOrder.find((index) => state.players[index].role === "Sludge");
  if (sovereignIndex === undefined || sludgeIndex === undefined || sovereignIndex === sludgeIndex) return state;
  const sovereignHand = [...state.players[sovereignIndex].hand];
  const sludgeHand = [...state.players[sludgeIndex].hand];
  if (!sludgeHand.length || !sovereignHand.length) return state;
  const best = sludgeHand.pop()!;
  const relief = sovereignHand.shift()!;
  const players = state.players.map((player, index) => index === sludgeIndex ? { ...player, hand: [...sludgeHand, relief].sort((a, b) => PRESIDENT_VALUES[a] - PRESIDENT_VALUES[b]) } : index === sovereignIndex ? { ...player, hand: [...sovereignHand, best].sort((a, b) => PRESIDENT_VALUES[a] - PRESIDENT_VALUES[b]) } : player);
  return appendLog({ ...state, players }, `${state.players[sludgeIndex].name} surrendered ${best} to ${state.players[sovereignIndex].name}; ${relief} returned.`);
}
