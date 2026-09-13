import { describe, expect, it } from "vitest";
import { buildPacinDeck, canMovePacinFoundation, canMovePacinTableau, dealPacinSolitaire, drawPacinStock } from "@shared/pacinCards";

describe("PacinCards engine", () => {
  it("builds a complete 52-card deck with four suits", () => {
    const deck = buildPacinDeck(() => 0.5);
    expect(deck).toHaveLength(52);
    expect(new Set(deck.map((card) => card.id)).size).toBe(52);
    expect(new Set(deck.map((card) => card.suit)).size).toBe(4);
  });

  it("deals seven tableau columns and a stock", () => {
    const state = dealPacinSolitaire(() => 0.4);
    expect(state.tableau.map((pile) => pile.length)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(state.stock).toHaveLength(24);
    expect(state.tableau.flat().filter((card) => card.faceUp)).toHaveLength(7);
  });

  it("cycles stock and validates foundation/tableau contracts", () => {
    const state = dealPacinSolitaire(() => 0.2);
    const drawn = drawPacinStock(state);
    expect(drawn.waste).toHaveLength(1);
    expect(canMovePacinFoundation({ id: "a", suit: "♠", rank: "A", value: 1, color: "black", faceUp: true }, [])).toBe(true);
    expect(canMovePacinTableau([{ id: "k", suit: "♠", rank: "K", value: 13, color: "black", faceUp: true }], [])).toBe(true);
  });
});
