export type CardSuit = "♠" | "♥" | "♦" | "♣";
export type CardRank = "A" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "10" | "J" | "Q" | "K";
export type PacinCard = { id: string; suit: CardSuit; rank: CardRank; value: number; color: "red" | "black"; faceUp: boolean };
export type SolitaireState = { stock: PacinCard[]; waste: PacinCard[]; foundations: PacinCard[][]; tableau: PacinCard[][] };

const SUITS: CardSuit[] = ["♠", "♥", "♦", "♣"];
const RANKS: CardRank[] = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
const RED_SUITS = new Set<CardSuit>(["♥", "♦"]);

export function buildPacinDeck(random = Math.random): PacinCard[] {
  const deck = SUITS.flatMap((suit) => RANKS.map((rank, index) => ({ id: `${suit}-${rank}`, suit, rank, value: index + 1, color: RED_SUITS.has(suit) ? "red" as const : "black" as const, faceUp: false })));
  for (let index = deck.length - 1; index > 0; index -= 1) { const swap = Math.floor(random() * (index + 1)); [deck[index], deck[swap]] = [deck[swap], deck[index]]; }
  return deck;
}

export function dealPacinSolitaire(random = Math.random): SolitaireState {
  const deck = buildPacinDeck(random);
  const tableau: PacinCard[][] = Array.from({ length: 7 }, () => []);
  for (let column = 0; column < 7; column += 1) for (let row = 0; row <= column; row += 1) { const card = deck.pop()!; card.faceUp = row === column; tableau[column].push(card); }
  return { stock: deck, waste: [], foundations: [[], [], [] ,[]], tableau };
}

export function drawPacinStock(state: SolitaireState): SolitaireState {
  if (state.stock.length) { const stock = [...state.stock]; const card = { ...stock.pop()!, faceUp: true }; return { ...state, stock, waste: [...state.waste, card] }; }
  if (!state.waste.length) return state;
  return { ...state, stock: state.waste.slice().reverse().map((card) => ({ ...card, faceUp: false })), waste: [] };
}

export function canMovePacinTableau(moving: PacinCard[], destination: PacinCard[] | null): boolean {
  if (!moving.length || !moving[0].faceUp || moving.some((card, index) => !card.faceUp || (index > 0 && (card.value !== moving[index - 1].value - 1 || card.color === moving[index - 1].color)))) return false;
  if (!destination?.length) return moving[0].value === 13;
  const top = destination[destination.length - 1];
  return top.faceUp && top.value === moving[0].value + 1 && top.color !== moving[0].color;
}

export function canMovePacinFoundation(card: PacinCard, foundation: PacinCard[]): boolean { return foundation.length ? foundation[0].suit === card.suit && card.value === foundation[foundation.length - 1].value + 1 : card.value === 1; }

export function isPacinSolitaireComplete(state: SolitaireState): boolean { return state.foundations.every((foundation) => foundation.length === 13); }
