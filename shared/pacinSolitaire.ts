export type Suit = "♠" | "♥" | "♣" | "♦";
export type Rank = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13;
export type DrawMode = 1 | 3;
export type RecycleMode = "unlimited" | 1 | 3 | 0;
export type ScoringMode = "casual" | "standard" | "vegas";
export type Card = { id: string; suit: Suit; rank: Rank; color: "red" | "black"; isFaceUp: boolean };
export type SolitaireSelection = { source: "waste" | "tableau"; colIdx?: number; cardIdx?: number };
export type SolitaireState = {
  deck: Card[]; waste: Card[]; foundations: Card[][]; tableau: Card[][]; moves: number; won: boolean; error: string | null;
  drawMode: DrawMode; recycleMode: RecycleMode; recyclesUsed: number; score: number; scoring: ScoringMode; elapsedSeconds: number;
};

export const SUITS: Suit[] = ["♠", "♥", "♣", "♦"];
export const RANKS: Rank[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
export const getRankString = (rank: Rank) => rank === 1 ? "A" : rank === 11 ? "J" : rank === 12 ? "Q" : rank === 13 ? "K" : String(rank);
export const suitName = (suit: Suit) => ({ "♠": "Spades", "♥": "Hearts", "♣": "Clubs", "♦": "Diamonds" }[suit]);

export const createSolitaireDeck = (random: () => number = Math.random): Card[] => {
  const deck = SUITS.flatMap((suit) => RANKS.map((rank) => ({ id: `${suit}-${rank}`, suit, rank, color: suit === "♥" || suit === "♦" ? "red" : "black", isFaceUp: false } as Card)));
  for (let index = deck.length - 1; index > 0; index -= 1) { const swap = Math.floor(random() * (index + 1)); [deck[index], deck[swap]] = [deck[swap], deck[index]]; }
  return deck;
};

const cloneCard = (card: Card): Card => ({ ...card });
export const cloneSolitaireState = (state: SolitaireState): SolitaireState => ({ ...state, deck: state.deck.map(cloneCard), waste: state.waste.map(cloneCard), foundations: state.foundations.map((pile) => pile.map(cloneCard)), tableau: state.tableau.map((column) => column.map(cloneCard)) });
const withError = (state: SolitaireState, error: string): SolitaireState => ({ ...cloneSolitaireState(state), error });

export const createSolitaireState = (random: () => number = Math.random, options: Partial<Pick<SolitaireState, "drawMode" | "recycleMode" | "scoring">> = {}): SolitaireState => {
  const deck = createSolitaireDeck(random);
  const tableau: Card[][] = Array.from({ length: 7 }, () => []);
  for (let column = 0; column < 7; column += 1) for (let row = column; row < 7; row += 1) { const card = deck.pop()!; card.isFaceUp = row === column; tableau[row].push(card); }
  return { deck, waste: [], foundations: [[], [], [], []], tableau, moves: 0, won: false, error: null, drawMode: options.drawMode ?? 1, recycleMode: options.recycleMode ?? "unlimited", recyclesUsed: 0, score: options.scoring === "vegas" ? -52 : 0, scoring: options.scoring ?? "casual", elapsedSeconds: 0 };
};

export const isValidTableauMove = (moving: Card[], destination: Card[] | undefined) => {
  if (moving.length === 0 || !moving[0].isFaceUp || moving.some((card, index) => !card.isFaceUp || (index > 0 && (moving[index - 1].rank !== card.rank + 1 || moving[index - 1].color === card.color)))) return false;
  if (!destination || destination.length === 0) return moving[0].rank === 13;
  const top = destination[destination.length - 1];
  return top.isFaceUp && top.rank === moving[0].rank + 1 && top.color !== moving[0].color;
};

export const isValidFoundationMove = (card: Card | undefined, foundation: Card[] | undefined) => {
  if (!card || !card.isFaceUp || !foundation) return false;
  if (foundation.length === 0) return card.rank === 1;
  const top = foundation[foundation.length - 1];
  return top.suit === card.suit && top.rank + 1 === card.rank;
};

export const drawSolitaireStock = (state: SolitaireState, requestedMode: DrawMode = state.drawMode): SolitaireState => {
  const next = cloneSolitaireState(state); next.drawMode = requestedMode;
  if (next.deck.length > 0) {
    const count = Math.min(requestedMode, next.deck.length);
    for (let i = 0; i < count; i += 1) { const card = next.deck.pop()!; card.isFaceUp = true; next.waste.push(card); }
    next.moves += 1; next.score += next.scoring === "standard" ? 0 : 0; next.error = null; return next;
  }
  if (next.waste.length === 0) return withError(state, "No cards remain in the stock or waste.");
  const allowed = next.recycleMode === "unlimited" || next.recyclesUsed < next.recycleMode;
  if (!allowed) return withError(state, "No more draws. Start a new deal or use Undo.");
  next.deck = next.waste.reverse().map((card) => ({ ...card, isFaceUp: false })); next.waste = []; next.recyclesUsed += 1; next.moves += 1;
  if (next.scoring === "standard") next.score -= requestedMode === 1 ? 100 : 20;
  next.error = null; return next;
};

export const moveSolitaireCards = (state: SolitaireState, selection: SolitaireSelection, destination: { type: "tableau" | "foundation"; index: number }): SolitaireState => {
  const next = cloneSolitaireState(state); let moving: Card[] = [];
  if (selection.source === "waste") { const card = next.waste[next.waste.length - 1]; if (card) moving = [card]; }
  else if (selection.colIdx !== undefined && selection.cardIdx !== undefined) moving = next.tableau[selection.colIdx]?.slice(selection.cardIdx) ?? [];
  if (moving.length === 0) return withError(state, "Select a face-up card first.");
  const target = destination.type === "tableau" ? next.tableau[destination.index] : next.foundations[destination.index];
  const valid = destination.type === "tableau" ? isValidTableauMove(moving, target) : moving.length === 1 && isValidFoundationMove(moving[0], target);
  if (!valid) return withError(state, destination.type === "tableau" ? (target?.length ? "Can't go there — try an alternating card one rank higher." : "Only a King can start an empty column!") : "Foundations build upward by suit from Ace.");
  if (selection.source === "waste") next.waste.pop(); else next.tableau[selection.colIdx!].splice(selection.cardIdx!);
  if (selection.source === "tableau") { const source = next.tableau[selection.colIdx!]; if (source.length > 0 && !source[source.length - 1].isFaceUp) { source[source.length - 1].isFaceUp = true; if (next.scoring === "standard") next.score += 5; } }
  target.push(...moving); next.moves += 1; next.error = null; if (next.scoring === "standard") next.score += destination.type === "foundation" ? 10 : 0;
  next.won = next.foundations.every((pile) => pile.length === 13); return next;
};

export const restartSolitaire = (random: () => number = Math.random, options?: Partial<Pick<SolitaireState, "drawMode" | "recycleMode" | "scoring">>) => createSolitaireState(random, options);
