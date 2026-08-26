export const POKER_VARIANTS = ["texas", "draw", "omaha", "stud", "short"] as const;
export type PokerVariant = (typeof POKER_VARIANTS)[number];
export type PokerRank = "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "10" | "J" | "Q" | "K" | "A";
export type PokerSuit = "♠" | "♥" | "♦" | "♣";
export type PokerAction = "fold" | "check" | "call" | "bet" | "raise";
export type PokerStreet = "preflop" | "flop" | "turn" | "river" | "showdown";
export type PokerTell = "strong" | "weak" | "bluffing";
export type PokerCard = { rank: PokerRank; suit: PokerSuit };
export type PokerPlayer = { id: number; name: string; hand: PokerCard[]; stack: number; currentBet: number; folded: boolean; acted: boolean; tell: PokerTell };
export type PokerHandRank = { category: number; name: string; score: number; tiebreak: number[] };
export type PokerState = { variant: PokerVariant; playerCount: number; learnerMode: boolean; players: PokerPlayer[]; community: PokerCard[]; street: PokerStreet; pot: number; currentPlayer: number; currentBet: number; dealer: number; lastAction: PokerAction | null; winners: number[]; log: string[]; seed: number };

export const AI_POKER_ROSTER = [
  { name: "Jalisa Gee", style: "Hyper-Aggressive", bias: "bluff" },
  { name: "Demmy", style: "Fundamentalist", bias: "balanced" },
  { name: "Apex Prime", style: "Tight / Algorithmic", bias: "tight" },
  { name: "Tee", style: "Sovereign / Precise", bias: "precise" },
  { name: "The Sludge", style: "Loose / Passive", bias: "loose" },
  { name: "Beta Node", style: "Tight / Passive", bias: "passive" },
  { name: "Delta Striker", style: "Maniac", bias: "maniac" },
] as const;

const RANKS: PokerRank[] = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A"];
const SUITS: PokerSuit[] = ["♠", "♥", "♦", "♣"];
const RANK_VALUE: Record<PokerRank, number> = { "2": 2, "3": 3, "4": 4, "5": 5, "6": 6, "7": 7, "8": 8, "9": 9, "10": 10, J: 11, Q: 12, K: 13, A: 14 };
const VARIANT_LABEL: Record<PokerVariant, string> = { texas: "Texas Hold’em", draw: "5-Card Draw", omaha: "Omaha Hold’em", stud: "7-Card Stud", short: "Short Deck Hold’em" };
const nextRandom = (seed: number) => { const next = (seed * 1664525 + 1013904223) >>> 0; return { seed: next, value: next / 4294967296 }; };

export function createDeck(variant: PokerVariant): PokerCard[] {
  const ranks = variant === "short" ? RANKS.filter((rank) => !["2", "3", "4", "5"].includes(rank)) : RANKS;
  return ranks.flatMap((rank) => SUITS.map((suit) => ({ rank, suit })));
}

export function shuffleDeck(deck: PokerCard[], seed = 42): { deck: PokerCard[]; seed: number } {
  const result = [...deck]; let cursor = seed >>> 0;
  for (let i = result.length - 1; i > 0; i -= 1) { const random = nextRandom(cursor); cursor = random.seed; const j = Math.floor(random.value * (i + 1)); [result[i], result[j]] = [result[j], result[i]]; }
  return { deck: result, seed: cursor };
}

export function holeCardCount(variant: PokerVariant): number { return variant === "omaha" ? 4 : variant === "stud" ? 7 : variant === "draw" ? 5 : 2; }
export function variantLabel(variant: PokerVariant): string { return VARIANT_LABEL[variant]; }
function cardsRequired(variant: PokerVariant): number { return variant === "stud" || variant === "draw" ? 0 : 5; }

function combinations<T>(items: T[], size: number): T[][] {
  if (size === 0) return [[]];
  if (items.length < size) return [];
  const output: T[][] = [];
  for (let i = 0; i <= items.length - size; i += 1) for (const rest of combinations(items.slice(i + 1), size - 1)) output.push([items[i], ...rest]);
  return output;
}

function evaluateFive(cards: PokerCard[]): PokerHandRank {
  const values = cards.map((card) => RANK_VALUE[card.rank]).sort((a, b) => b - a);
  const counts = new Map<number, number>(); values.forEach((value) => counts.set(value, (counts.get(value) ?? 0) + 1));
  const groups = Array.from(counts.entries()).sort((a, b) => b[1] - a[1] || b[0] - a[0]);
  const flush = cards.every((card) => card.suit === cards[0].suit);
  const unique = Array.from(new Set(values)).sort((a, b) => b - a);
  const straightHigh = unique.length === 5 && (unique[0] - unique[4] === 4 ? unique[0] : unique.join(",") === "14,5,4,3,2" ? 5 : 0);
  if (flush && straightHigh) return { category: 8, name: "Straight Flush", score: 8e8 + straightHigh, tiebreak: [straightHigh] };
  if (groups[0][1] === 4) return { category: 7, name: "Four of a Kind", score: 7e8 + groups[0][0] * 100 + groups[1][0], tiebreak: [groups[0][0], groups[1][0]] };
  if (groups[0][1] === 3 && groups[1][1] === 2) return { category: 6, name: "Full House", score: 6e8 + groups[0][0] * 100 + groups[1][0], tiebreak: [groups[0][0], groups[1][0]] };
  if (flush) return { category: 5, name: "Flush", score: 5e8 + values[0] * 1e4 + values[1] * 1e3 + values[2] * 100 + values[3] * 10 + values[4], tiebreak: values };
  if (straightHigh) return { category: 4, name: "Straight", score: 4e8 + straightHigh, tiebreak: [straightHigh] };
  if (groups[0][1] === 3) return { category: 3, name: "Three of a Kind", score: 3e8 + groups[0][0] * 1e4 + groups[1][0] * 10 + groups[2][0], tiebreak: groups.map(([value]) => value) };
  if (groups[0][1] === 2 && groups[1][1] === 2) return { category: 2, name: "Two Pair", score: 2e8 + groups[0][0] * 1e4 + groups[1][0] * 100 + groups[2][0], tiebreak: groups.map(([value]) => value) };
  if (groups[0][1] === 2) return { category: 1, name: "Pair", score: 1e8 + groups[0][0] * 1e4 + groups[1][0] * 100 + groups[2][0] * 10 + groups[3][0], tiebreak: groups.map(([value]) => value) };
  return { category: 0, name: "High Card", score: values.reduce((score, value, index) => score + value * 14 ** (4 - index), 0), tiebreak: values };
}

export function evaluateBestHand(cards: PokerCard[]): PokerHandRank {
  const usable = cards.length >= 5 ? combinations(cards, 5) : [cards];
  return usable.reduce((best, combo) => { const current = combo.length === 5 ? evaluateFive(combo) : evaluateFive([...combo, ...Array.from({ length: 5 - combo.length }, () => ({ rank: "2" as PokerRank, suit: "♠" as PokerSuit }))]); return current.score > best.score ? current : best; }, { category: 0, name: "High Card", score: 0, tiebreak: [] } as PokerHandRank);
}

export function createPokerState(variant: PokerVariant = "texas", playerCount = 4, learnerMode = true, seed = 42): PokerState {
  const safeCount = Math.max(2, Math.min(8, Math.round(playerCount)));
  const shuffled = shuffleDeck(createDeck(variant), seed);
  const deck = [...shuffled.deck]; const players: PokerPlayer[] = Array.from({ length: safeCount }, (_, id) => ({ id, name: id === 0 ? "Sovereign Operator" : AI_POKER_ROSTER[(id - 1) % AI_POKER_ROSTER.length].name, hand: [], stack: 10000, currentBet: 0, folded: false, acted: false, tell: id === 0 ? "strong" : "weak" }));
  const count = holeCardCount(variant);
  for (let cardIndex = 0; cardIndex < count; cardIndex += 1) players.forEach((player) => { const card = deck.shift(); if (card) player.hand.push(card); });
  return { variant, playerCount: safeCount, learnerMode, players, community: [], street: "preflop", pot: 0, currentPlayer: 0, currentBet: 0, dealer: 0, lastAction: null, winners: [], log: [`${variantLabel(variant)} matrix deployed for ${safeCount} operators.`], seed: shuffled.seed };
}

function alivePlayers(state: PokerState) { return state.players.filter((player) => !player.folded); }
function nextActivePlayer(state: PokerState, from: number): number { for (let offset = 1; offset <= state.players.length; offset += 1) { const candidate = (from + offset) % state.players.length; if (!state.players[candidate].folded && state.players[candidate].stack > 0) return candidate; } return from; }
function revealForStreet(state: PokerState): PokerState {
  const deck = createDeck(state.variant).filter((card) => !state.players.some((player) => player.hand.some((held) => held.rank === card.rank && held.suit === card.suit)) && !state.community.some((held) => held.rank === card.rank && held.suit === card.suit));
  const shuffled = shuffleDeck(deck, state.seed); const nextCommunity = [...state.community]; const required = state.street === "preflop" ? 3 : state.street === "flop" ? 4 : 5; nextCommunity.push(...shuffled.deck.slice(0, required - nextCommunity.length));
  const nextStreet: PokerStreet = required === 3 ? "flop" : required === 4 ? "turn" : required === 5 ? "river" : "showdown";
  return { ...state, community: nextCommunity, street: nextStreet, seed: shuffled.seed, currentBet: 0, players: state.players.map((player) => ({ ...player, currentBet: 0, acted: false })) };
}

export function applyPokerAction(state: PokerState, action: PokerAction): PokerState {
  if (state.street === "showdown" || state.players[state.currentPlayer]?.folded) return state;
  const players = state.players.map((player) => ({ ...player })); const active = players[state.currentPlayer]; let pot = state.pot; let currentBet = state.currentBet;
  const effectiveAction: PokerAction = action === "check" && currentBet > active.currentBet ? "call" : action === "bet" && currentBet > 0 ? "raise" : action;
  if (effectiveAction === "fold") active.folded = true;
  if (effectiveAction === "check") { /* No chips move when the current bet is already matched. */ }
  if (effectiveAction === "call") { const amount = Math.min(active.stack, Math.max(0, currentBet - active.currentBet)); active.stack -= amount; active.currentBet += amount; pot += amount; }
  if (effectiveAction === "bet") { const target = Math.max(100, currentBet + 100); const amount = Math.min(active.stack, Math.max(0, target - active.currentBet)); active.stack -= amount; active.currentBet += amount; pot += amount; currentBet = Math.max(currentBet, active.currentBet); }
  if (effectiveAction === "raise") { const target = Math.max(300, currentBet + 300); const amount = Math.min(active.stack, Math.max(0, target - active.currentBet)); active.stack -= amount; active.currentBet += amount; pot += amount; currentBet = Math.max(currentBet, active.currentBet); }
  active.acted = true;
  const actionLabel = effectiveAction === "fold" ? "Fold" : effectiveAction === "check" ? "Check" : effectiveAction === "call" ? "Call" : effectiveAction === "bet" ? "Bet" : "Raise";
  let next: PokerState = { ...state, players, pot, currentBet, lastAction: effectiveAction, log: [...state.log, `${active.name}: ${actionLabel}.`] };
  const alive = alivePlayers(next); if (alive.length <= 1) return { ...next, street: "showdown", winners: alive.map((player) => player.id), log: [...next.log, `${alive[0]?.name ?? "No operator"} controls the matrix.`] };
  const roundDone = alive.every((player) => player.acted && player.currentBet === currentBet);
  if (roundDone) { if (state.street === "river") return { ...next, street: "showdown", winners: resolveWinners(next), log: [...next.log, "Macro Grid revealed. Showdown protocol engaged."] }; next = revealForStreet(next); }
  return { ...next, currentPlayer: nextActivePlayer(next, state.currentPlayer) };
}

export function resolveWinners(state: PokerState): number[] {
  const ranked = alivePlayers(state).map((player) => ({ id: player.id, score: evaluateBestHand([...player.hand, ...state.community]).score })); const best = Math.max(...ranked.map((entry) => entry.score)); return ranked.filter((entry) => entry.score === best).map((entry) => entry.id);
}

export function choosePokerAIMove(state: PokerState, playerId = state.currentPlayer): PokerAction {
  const player = state.players[playerId]; const roster = AI_POKER_ROSTER[(playerId - 1) % AI_POKER_ROSTER.length]; const rank = evaluateBestHand([...player.hand, ...state.community]);
  const random = nextRandom(state.seed + playerId * 17).value; const threshold = roster.bias === "tight" ? 1 : roster.bias === "loose" ? 0 : roster.bias === "maniac" ? 0 : 0.55;
  const contextAction = (choice: PokerAction): PokerAction => choice === "call" && state.currentBet === player.currentBet ? "check" : choice === "raise" && state.currentBet === player.currentBet ? "bet" : choice;
  if (rank.category === 0 && random < threshold) return "fold";
  if (roster.bias === "bluff" && random < 0.36) return contextAction("raise");
  if (roster.bias === "maniac" || rank.category >= 2 || (rank.category === 1 && random > 0.28)) return contextAction("raise");
  return contextAction("call");
}

export function advisorForHand(state: PokerState, playerId = 0): string {
  const player = state.players[playerId]; const rank = evaluateBestHand([...player.hand, ...state.community]);
  if (rank.category >= 2) return `${rank.name} detected. Your hand has structural support; consider a disciplined raise and watch the response pattern.`;
  if (rank.category === 1) return `A ${rank.name.toLowerCase()} is a viable baseline. Call selectively, then fold if the table applies sustained pressure.`;
  return `High-card sludge detected. Protect your stack: folding is often stronger than paying to chase a low-probability draw.`;
}

export function tellForAIAction(action: PokerAction, playerId: number, seed: number): PokerTell {
  if (action === "raise" || action === "bet") return "strong";
  if (action === "fold") return "weak";
  return (nextRandom(seed + playerId).value > 0.5 ? "bluffing" : "weak");
}
