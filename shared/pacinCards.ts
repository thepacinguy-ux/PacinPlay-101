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
  return { stock: deck, waste: [], foundations: [[], [], [], []], tableau };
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

export type PacinTablePlayer = { id: string; name: string; isOperator: boolean; cards: PacinCard[]; passed: boolean; finished: boolean };
export type PacinTableState = { gameType: "bigtwo" | "presidents" | "hearts"; players: PacinTablePlayer[]; turnIndex: number; leadCard: PacinCard | null; log: string[]; status: "lobby" | "active" | "complete"; winner: string | null };

export function dealPacinTable(gameType: PacinTableState["gameType"], random = Math.random): PacinTableState {
  const deck = buildPacinDeck(random);
  const names = ["Operator", "PacinGhost", "Null_Router", "Echo_7"];
  const players = names.map((name, playerIndex) => ({ id: `player-${playerIndex}`, name, isOperator: playerIndex === 0, cards: deck.slice(playerIndex * 13, playerIndex * 13 + 13).map((card) => ({ ...card, faceUp: playerIndex === 0 })), passed: false, finished: false }));
  return { gameType, players, turnIndex: 0, leadCard: null, log: [`[SYSTEM] ${gameType.toUpperCase()} table initialized.`, "[SYSTEM] Four-player synthetic matchmaking complete."], status: "active", winner: null };
}

export function canPlayPacinTableCard(card: PacinCard, leadCard: PacinCard | null): boolean {
  return !leadCard || card.value > leadCard.value;
}

export function playPacinTableCard(state: PacinTableState, cardId: string): PacinTableState {
  if (state.status !== "active") return state;
  const player = state.players[state.turnIndex];
  const cardIndex = player.cards.findIndex((card) => card.id === cardId);
  if (cardIndex < 0 || !canPlayPacinTableCard(player.cards[cardIndex], state.leadCard)) return { ...state, log: [...state.log, `[SYSTEM] ${player.name} cannot play that card.`].slice(-8) };
  const card = player.cards[cardIndex];
  const players = state.players.map((entry, index) => index === state.turnIndex ? { ...entry, cards: entry.cards.filter((_, currentIndex) => currentIndex !== cardIndex), passed: false, finished: entry.cards.length === 1 } : entry);
  const winner = players[state.turnIndex].finished ? players[state.turnIndex].name : null;
  const nextIndex = winner ? state.turnIndex : (state.turnIndex + 1) % players.length;
  return { ...state, players, turnIndex: nextIndex, leadCard: card, log: [...state.log, `${player.name} played ${card.rank}${card.suit}.`, ...(winner ? [`[SYSTEM] ${winner} secured the table.`] : [])].slice(-8), status: winner ? "complete" : "active", winner };
}

export function passPacinTableTurn(state: PacinTableState): PacinTableState {
  if (state.status !== "active") return state;
  const player = state.players[state.turnIndex];
  const players = state.players.map((entry, index) => index === state.turnIndex ? { ...entry, passed: true } : entry);
  return { ...state, players, turnIndex: (state.turnIndex + 1) % players.length, log: [...state.log, `${player.name} passed.`].slice(-8) };
}

export function choosePacinBotCard(state: PacinTableState): string | null {
  const player = state.players[state.turnIndex];
  return player?.cards.find((card) => canPlayPacinTableCard(card, state.leadCard))?.id ?? null;
}

export function startPacinTable(gameType: PacinTableState["gameType"], random = Math.random): PacinTableState { return dealPacinTable(gameType, random); }
