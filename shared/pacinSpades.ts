export type Suit = "♠" | "♥" | "♣" | "♦";
export type Rank = 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14;
export type Card = { id: string; suit: Suit; rank: Rank; color: "red" | "black" };
export type Player = { id: string; name: string; hand: Card[]; bid: number; tricks: number; score: number; bags: number; isAI: boolean };
export type PlayedCard = { playerId: string; card: Card };

export const SUITS: Suit[] = ["♠", "♥", "♣", "♦"];
export const RANKS: Rank[] = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];

export const getRankString = (rank: Rank) => ({ 11: "J", 12: "Q", 13: "K", 14: "A" } as Record<number, string>)[rank] ?? String(rank);

export const createDeck = (random: () => number = Math.random): Card[] => {
  const deck: Card[] = SUITS.flatMap((suit) => RANKS.map((rank) => ({ id: `${suit}-${rank}`, suit, rank, color: (suit === "♥" || suit === "♦" ? "red" : "black") as "red" | "black" })));
  for (let index = deck.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [deck[index], deck[swap]] = [deck[swap], deck[index]];
  }
  return deck;
};

const suitOrder: Record<Suit, number> = { "♠": 4, "♥": 3, "♣": 2, "♦": 1 };
export const sortHand = (hand: Card[]) => [...hand].sort((a, b) => suitOrder[b.suit] - suitOrder[a.suit] || b.rank - a.rank);

export const createPlayers = (): Player[] => [
  { id: "p1", name: "OPERATOR", hand: [], bid: 0, tricks: 0, score: 0, bags: 0, isAI: false },
  { id: "p2", name: "BOT WEST", hand: [], bid: 0, tricks: 0, score: 0, bags: 0, isAI: true },
  { id: "p3", name: "BOT NORTH", hand: [], bid: 0, tricks: 0, score: 0, bags: 0, isAI: true },
  { id: "p4", name: "BOT EAST", hand: [], bid: 0, tricks: 0, score: 0, bags: 0, isAI: true },
];

export const dealHands = (deck: Card[], players: Player[]) => {
  const next: Player[] = players.map((player) => ({ ...player, hand: [] as Card[], bid: 0, tricks: 0 }));
  for (let cardIndex = 0; cardIndex < 13; cardIndex += 1) {
    next.forEach((player) => {
      const card = deck.pop();
      if (card) player.hand.push(card);
    });
  }
  return next.map((player) => ({ ...player, hand: sortHand(player.hand) }));
};

export const estimateBid = (hand: Card[]) => Math.max(1, Math.min(13, Math.floor(hand.reduce((total, card) => total + (card.suit === "♠" || card.rank >= 13 ? 1 : 0), 0) * 0.7)));

export const isValidPlay = (card: Card, hand: Card[], table: PlayedCard[]) => {
  if (table.length === 0) return true;
  const leadSuit = table[0].card.suit;
  return card.suit === leadSuit || !hand.some((candidate) => candidate.suit === leadSuit);
};

export const getValidCards = (hand: Card[], table: PlayedCard[]) => hand.filter((card) => isValidPlay(card, hand, table));

export const chooseAiCard = (hand: Card[], table: PlayedCard[]) => [...getValidCards(hand, table)].sort((a, b) => a.rank - b.rank || suitOrder[a.suit] - suitOrder[b.suit])[0];

export const evaluateTrick = (table: PlayedCard[]) => {
  if (table.length !== 4) return null;
  const leadSuit = table[0].card.suit;
  return table.reduce<PlayedCard>((winner, play) => {
    const winnerCard = winner.card;
    const playIsTrump = play.card.suit === "♠" && winnerCard.suit !== "♠";
    const sameWinningSuit = play.card.suit === winnerCard.suit;
    const playFollowsLead = play.card.suit === leadSuit;
    const winnerFollowsLead = winnerCard.suit === leadSuit;
    if (playIsTrump || (sameWinningSuit && play.card.rank > winnerCard.rank) || (playFollowsLead && !winnerFollowsLead)) return play;
    return winner;
  }, table[0]).playerId;
};

export const scoreRound = (players: Player[]) => players.map((player) => {
  const next = { ...player };
  if (next.tricks >= next.bid) {
    const newBags = next.bags + (next.tricks - next.bid);
    next.score += next.bid * 10 + (next.tricks - next.bid);
    next.bags = newBags;
    if (next.bags >= 10) { next.score -= 100; next.bags -= 10; }
  } else {
    next.score -= next.bid * 10;
  }
  return next;
});

export const rotateLeader = (roundNumber: number) => (roundNumber - 1) % 4;
