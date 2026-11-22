import { describe, expect, it } from "vitest";
import { createGinDeck, createGinState, discardGinCard, drawGinCard, finishGinBotTurn, knockGinRound } from "@shared/pacinGin";
import { readFileSync } from "node:fs";

const hubSource = readFileSync(new URL("../client/src/pages/PacinPlayHub.tsx", import.meta.url), "utf8");

describe("PacinGin engine", () => {
  it("creates a complete unique deck and deals ten cards to each player", () => {
    const deck = createGinDeck(() => 0.5);
    expect(deck).toHaveLength(52);
    expect(new Set(deck.map((card) => card.id)).size).toBe(52);
    const state = createGinState(() => 0.5);
    expect(state.playerHand).toHaveLength(10);
    expect(state.aiHand).toHaveLength(10);
    expect(state.discard).toHaveLength(1);
    expect(state.deck).toHaveLength(31);
  });

  it("supports draw then discard while preserving the operator hand size", () => {
    const drawn = drawGinCard(createGinState(() => 0.5), "stock");
    expect(drawn.phase).toBe("discard");
    expect(drawn.playerHand).toHaveLength(11);
    const discarded = discardGinCard(drawn, drawn.playerHand[0].id);
    expect(discarded.turn).toBe("bot");
    expect(discarded.phase).toBe("draw");
    expect(discarded.playerHand).toHaveLength(10);
    expect(discarded.discard).toHaveLength(2);
  });

  it("rejects knock during discard and ends a valid draw turn", () => {
    const state = createGinState(() => 0.5);
    expect(knockGinRound(drawGinCard(state, "stock")).error).toContain("Knock");
    const ended = knockGinRound(state);
    expect(ended.phase).toBe("round_end");
    expect(ended.error).toBeNull();
  });

  it("returns control to the operator after the bot draws and discards", () => {
    const state = discardGinCard(drawGinCard(createGinState(() => 0.5), "stock"), createGinState(() => 0.5).playerHand[0].id);
    const next = finishGinBotTurn(state, () => 0.9);
    expect(next.turn).toBe("operator");
    expect(next.phase).toBe("draw");
    expect(next.playerHand).toHaveLength(10);
    expect(next.aiHand).toHaveLength(10);
  });
});

describe("PacinGin hub integration", () => {
  it("uses the canonical Card Table name, route, and managed artwork", () => {
    expect(hubSource).toContain('name: "PacinGin"');
    expect(hubSource).toContain('route: "/gin"');
    expect(hubSource).toContain("PACINGIN_LOGO");
  });
});
