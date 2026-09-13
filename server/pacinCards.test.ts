import { describe, expect, it } from "vitest";
import { buildPacinDeck, canMovePacinFoundation, canMovePacinTableau, choosePacinBotCard, dealPacinSolitaire, drawPacinStock, passPacinTableTurn, playPacinTableCard, startPacinTable } from "@shared/pacinCards";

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

  it("deals an active four-player table with three synthetic bots", () => {
    const table = startPacinTable("bigtwo", () => 0.3);
    expect(table.status).toBe("active");
    expect(table.players).toHaveLength(4);
    expect(table.players.every((player) => player.cards.length === 13)).toBe(true);
    expect(table.players[0].isOperator).toBe(true);
    expect(choosePacinBotCard({ ...table, turnIndex: 1 })).toBeTypeOf("string");
  });

  it("plays legal table cards and rejects lower cards", () => {
    const table = startPacinTable("presidents", () => 0.1);
    const firstCard = table.players[0].cards[0];
    const played = playPacinTableCard(table, firstCard.id);
    expect(played.players[0].cards).toHaveLength(12);
    expect(played.turnIndex).toBe(1);
    const rejected = playPacinTableCard({ ...played, turnIndex: 1, leadCard: { ...firstCard, value: 13 } }, played.players[1].cards[0].id);
    expect(rejected.players[1].cards).toHaveLength(13);
    expect(rejected.log.at(-1)).toContain("cannot play");
  });

  it("passes a table turn without mutating card counts", () => {
    const table = startPacinTable("hearts", () => 0.6);
    const passed = passPacinTableTurn(table);
    expect(passed.players[0].cards).toHaveLength(13);
    expect(passed.players[0].passed).toBe(true);
    expect(passed.turnIndex).toBe(1);
  });
});
