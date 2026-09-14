export type GinSuit = "♠" | "♥" | "♣" | "♦";
export type GinRank = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13;
export type GinCard = { id: string; suit: GinSuit; rank: GinRank; color: "red" | "black"; value: number };
export type GinPhase = "draw" | "discard" | "round_end";
export type GinTurn = "operator" | "bot";
export type GinState = { deck: GinCard[]; discard: GinCard[]; playerHand: GinCard[]; aiHand: GinCard[]; turn: GinTurn; phase: GinPhase; roundNumber: number; message: string; playerDeadwood: number; aiDeadwood: number; error: string | null };

export const GIN_SUITS: GinSuit[] = ["♠", "♥", "♣", "♦"];
export const GIN_RANKS: GinRank[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
export const ginRankString = (rank: GinRank) => rank === 1 ? "A" : rank === 11 ? "J" : rank === 12 ? "Q" : rank === 13 ? "K" : String(rank);
export const createGinDeck = (random: () => number = Math.random): GinCard[] => {
  const deck = GIN_SUITS.flatMap((suit) => GIN_RANKS.map((rank) => ({ id: `${suit}-${rank}`, suit, rank, color: suit === "♥" || suit === "♦" ? "red" : "black", value: Math.min(rank, 10) } as GinCard)));
  for (let index = deck.length - 1; index > 0; index -= 1) { const swap = Math.floor(random() * (index + 1)); [deck[index], deck[swap]] = [deck[swap], deck[index]]; }
  return deck;
};
export const sortGinHand = (hand: GinCard[]) => [...hand].sort((a, b) => GIN_SUITS.indexOf(b.suit) - GIN_SUITS.indexOf(a.suit) || a.rank - b.rank);
export const calculateGinDeadwood = (hand: GinCard[]) => hand.reduce((sum, card) => sum + card.value, 0);
export const createGinState = (random: () => number = Math.random, roundNumber = 1): GinState => {
  const deck = createGinDeck(random); const playerHand: GinCard[] = []; const aiHand: GinCard[] = [];
  for (let index = 0; index < 10; index += 1) { playerHand.push(deck.pop()!); aiHand.push(deck.pop()!); }
  const firstDiscard = deck.pop()!;
  return { deck, discard: [firstDiscard], playerHand: sortGinHand(playerHand), aiHand: sortGinHand(aiHand), turn: "operator", phase: "draw", roundNumber, message: "Your turn. Draw from stock or discard pile.", playerDeadwood: calculateGinDeadwood(playerHand), aiDeadwood: calculateGinDeadwood(aiHand), error: null };
};
const copy = (state: GinState): GinState => ({ ...state, deck: [...state.deck], discard: [...state.discard], playerHand: [...state.playerHand], aiHand: [...state.aiHand] });
const fail = (state: GinState, error: string) => ({ ...copy(state), error });
export const drawGinCard = (state: GinState, source: "stock" | "discard"): GinState => {
  if (state.turn !== "operator" || state.phase !== "draw") return fail(state, "Draw is not available right now.");
  const next = copy(state); let card: GinCard | undefined;
  if (source === "stock") card = next.deck.pop(); else card = next.discard.pop();
  if (!card) return fail(state, "That pile is empty.");
  next.playerHand = sortGinHand([...next.playerHand, card]); next.phase = "discard"; next.error = null; next.message = "Discard one card from your hand."; next.playerDeadwood = calculateGinDeadwood(next.playerHand); return next;
};
export const discardGinCard = (state: GinState, cardId: string): GinState => {
  if (state.turn !== "operator" || state.phase !== "discard") return fail(state, "Draw before discarding.");
  const card = state.playerHand.find((item) => item.id === cardId); if (!card) return fail(state, "Choose a card from your hand.");
  const next = copy(state); next.playerHand = next.playerHand.filter((item) => item.id !== cardId); next.discard.push(card); next.turn = "bot"; next.phase = "draw"; next.error = null; next.message = "Bot is analyzing patterns..."; next.playerDeadwood = calculateGinDeadwood(next.playerHand); return next;
};
export const knockGinRound = (state: GinState): GinState => state.turn === "operator" && state.phase === "draw" ? { ...copy(state), phase: "round_end", message: "You knocked. Evaluating patterns.", error: null } : fail(state, "Knock is available at the start of your draw turn.");
export const finishGinBotTurn = (state: GinState, random: () => number = Math.random): GinState => {
  if (state.turn !== "bot" || state.phase !== "draw") return state;
  const next = copy(state); const takeDiscard = next.discard.length > 0 && random() > 0.7; const drawn = takeDiscard ? next.discard.pop() : next.deck.pop(); if (!drawn) return fail(state, "The bot cannot draw from an empty table.");
  const aiHand = [...next.aiHand, drawn].sort((a, b) => b.value - a.value); next.discard.push(aiHand.shift()!); next.aiHand = sortGinHand(aiHand); next.turn = "operator"; next.phase = "draw"; next.message = "Your turn. Draw from stock or discard pile."; next.error = null; next.aiDeadwood = calculateGinDeadwood(next.aiHand); return next;
};
