import { describe, expect, it } from "vitest";
import { createSolitaireDeck, createSolitaireState, drawSolitaireStock, isValidFoundationMove, isValidTableauMove, moveSolitaireCards } from "@shared/pacinSolitaire";

describe("PacinSolitaire engine", () => {
  it("creates a unique 52-card deck and a Klondike deal shape", () => {
    const deck = createSolitaireDeck(() => 0.5);
    expect(deck).toHaveLength(52);
    expect(new Set(deck.map((card) => card.id)).size).toBe(52);
    const state = createSolitaireState(() => 0.5);
    expect(state.tableau).toHaveLength(7);
    expect(state.tableau.map((column) => column.length)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(state.tableau.flat().filter((card) => card.isFaceUp)).toHaveLength(7);
    expect(state.deck).toHaveLength(24);
  });

  it("draws stock cards and recycles the waste safely", () => {
    let state = createSolitaireState(() => 0.5);
    state = drawSolitaireStock(state);
    expect(state.deck).toHaveLength(23);
    expect(state.waste).toHaveLength(1);
    while (state.deck.length) state = drawSolitaireStock(state);
    expect(state.deck).toHaveLength(0);
    expect(state.waste).toHaveLength(24);
    state = drawSolitaireStock(state);
    expect(state.deck).toHaveLength(24);
    expect(state.waste).toHaveLength(0);
  });

  it("enforces tableau alternation, descending rank, King-only empty columns, and foundation order", () => {
    const state = createSolitaireState(() => 0.5);
    expect(isValidTableauMove([{ id: "x", suit: "♥", rank: 5, color: "red", isFaceUp: true }], [{ id: "y", suit: "♠", rank: 6, color: "black", isFaceUp: true }])).toBe(true);
    expect(isValidTableauMove([{ id: "x", suit: "♥", rank: 5, color: "red", isFaceUp: true }], [{ id: "y", suit: "♦", rank: 6, color: "red", isFaceUp: true }])).toBe(false);
    expect(isValidTableauMove([{ id: "x", suit: "♠", rank: 13, color: "black", isFaceUp: true }], [])).toBe(true);
    expect(isValidFoundationMove({ id: "a", suit: "♥", rank: 1, color: "red", isFaceUp: true }, [])).toBe(true);
    expect(isValidFoundationMove({ id: "k", suit: "♥", rank: 13, color: "red", isFaceUp: true }, state.foundations[0])).toBe(false);
  });

  it("rejects invalid moves without mutating the original state", () => {
    const state = createSolitaireState(() => 0.5);
    const sourceCol = state.tableau.findIndex((column) => column[column.length - 1]?.rank !== 1);
    const next = moveSolitaireCards(state, { source: "tableau", colIdx: sourceCol, cardIdx: state.tableau[sourceCol].length - 1 }, { type: "foundation", index: 0 });
    expect(next.error).toBeTruthy();
    expect(state.moves).toBe(0);
  });
});
