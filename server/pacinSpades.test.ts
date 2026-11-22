import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  chooseAiCard,
  createDeck,
  createPlayers,
  dealHands,
  evaluateTrick,
  isValidPlay,
  scoreRound,
  type Card,
  type PlayedCard,
} from "../shared/pacinSpades";

const card = (suit: Card["suit"], rank: Card["rank"]): Card => ({ id: `${suit}-${rank}`, suit, rank, color: suit === "♥" || suit === "♦" ? "red" : "black" });
const hubSource = readFileSync(new URL("../client/src/pages/PacinPlayHub.tsx", import.meta.url), "utf8");

describe("PacinSpades engine", () => {
  it("creates a complete unique 52-card deck", () => {
    const deck = createDeck(() => 0.5);
    expect(deck).toHaveLength(52);
    expect(new Set(deck.map((entry) => entry.id)).size).toBe(52);
  });

  it("deals thirteen sorted cards to each of four players", () => {
    const hands = dealHands(createDeck(() => 0.5), createPlayers());
    expect(hands).toHaveLength(4);
    expect(hands.every((player) => player.hand.length === 13)).toBe(true);
    expect(new Set(hands.flatMap((player) => player.hand.map((entry) => entry.id))).size).toBe(52);
  });

  it("enforces follow-suit legality and chooses a valid low AI card", () => {
    const lead = card("♥", 10);
    const hand = [card("♥", 2), card("♠", 14)];
    const table: PlayedCard[] = [{ playerId: "p1", card: lead }];
    expect(isValidPlay(hand[0], hand, table)).toBe(true);
    expect(isValidPlay(hand[1], hand, table)).toBe(false);
    expect(chooseAiCard(hand, table)?.id).toBe("♥-2");
  });

  it("lets spades trump off-suit cards and keeps same-suit high cards winning", () => {
    const table: PlayedCard[] = [
      { playerId: "p1", card: card("♥", 14) },
      { playerId: "p2", card: card("♥", 2) },
      { playerId: "p3", card: card("♠", 2) },
      { playerId: "p4", card: card("♣", 14) },
    ];
    expect(evaluateTrick(table)).toBe("p3");
    expect(evaluateTrick(table.slice(0, 2).concat([{ playerId: "p3", card: card("♥", 13) }, { playerId: "p4", card: card("♥", 12) }]))).toBe("p1");
  });

  it("scores made bids, bags, and failed bids", () => {
    const players = createPlayers().map((player, index) => ({ ...player, bid: index === 0 ? 3 : 2, tricks: index === 0 ? 4 : 1 }));
    const scored = scoreRound(players);
    expect(scored[0].score).toBe(31);
    expect(scored[0].bags).toBe(1);
    expect(scored[1].score).toBe(-20);
  });
});

describe("PacinSpades hub integration", () => {
  it("exposes the canonical Card Table route and artwork", () => {
    expect(hubSource).toContain('name: "PacinSpades"');
    expect(hubSource).toContain('route: "/spades"');
    expect(hubSource).toContain("PACINSPADES_LOGO");
  });
});
