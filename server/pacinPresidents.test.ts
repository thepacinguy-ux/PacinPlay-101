import { describe, expect, it } from "vitest";
import {
  PRESIDENT_VALUES,
  choosePresidentAIMove,
  createPresidentState,
  enumeratePresidentMoves,
  passPresidentTurn,
  playPresidentMove,
  prepareNextPresidentRound,
  taxBestAsset,
} from "@shared/pacinPresidents";

describe("PacinPresidents", () => {
  it("deals the full deck across two to seven operators", () => {
    for (const opponentCount of [1, 2, 3, 4, 5, 6]) {
      const state = createPresidentState(opponentCount, 9);
      expect(state.players).toHaveLength(opponentCount + 1);
      expect(state.players.reduce((total, player) => total + player.hand.length, 0)).toBe(52);
    }
  });

  it("requires matching strike volume and higher rank, with 2 as an override", () => {
    const state = createPresidentState(1, 4);
    const pair = { rank: "7" as const, count: 2 };
    expect(enumeratePresidentMoves(["6", "7", "7", "Q", "Q"], pair).map((move) => move.cards.join(""))).toEqual(["QQ"]);
    expect(PRESIDENT_VALUES["2"]).toBeGreaterThan(PRESIDENT_VALUES["A"]);
    expect(enumeratePresidentMoves(["2"], { rank: "A", count: 1 })).toHaveLength(1);
    expect(state.players).toHaveLength(2);
  });

  it("flushes the pile when an override is played and retains initiative", () => {
    const state = createPresidentState(1, 6);
    const human = state.players[0];
    const overrideIndex = human.hand.indexOf("2");
    const next = playPresidentMove({ ...state, pile: { rank: "A", count: 1 } }, { indices: [overrideIndex], cards: ["2"] });
    expect(next.pile).toBeNull();
    expect(next.turnIndex).toBe(0);
  });

  it("flushes the pile after all active operators pass", () => {
    const state = { ...createPresidentState(1, 8), pile: { rank: "9" as const, count: 1 } };
    const next = passPresidentTurn(state);
    expect(next.pile).toBeNull();
    expect(next.passCount).toBe(0);
    expect(next.turnIndex).toBe(1);
  });

  it("selects deterministic AI moves from the current legal move set", () => {
    const state = createPresidentState(1, 12);
    const aiState = { ...state, turnIndex: 1 };
    const move = choosePresidentAIMove(aiState);
    expect(move).not.toBeNull();
    expect(move && enumeratePresidentMoves(aiState.players[1].hand, aiState.pile)).toContainEqual(move);
  });

  it("assigns hierarchy roles as operators empty their hands", () => {
    const base = createPresidentState(1, 14);
    const lastCard = base.players[0].hand[0];
    const state = { ...base, players: base.players.map((player, index) => index === 0 ? { ...player, hand: [lastCard] } : { ...player, hand: [] }), turnIndex: 0 };
    const next = playPresidentMove(state, { indices: [0], cards: [lastCard] });
    expect(next.players[0].role).toBe("Sovereign");
    expect(next.winner).toBe(0);
  });

  it("applies best-asset taxation to the next round", () => {
    const state = createPresidentState(1, 15);
    const previous = { ...state, finishedOrder: [0, 1], players: state.players.map((player, index) => ({ ...player, role: index === 0 ? "Sovereign" as const : "Sludge" as const })) };
    const next = prepareNextPresidentRound(previous, 18);
    expect(next.players).toHaveLength(2);
    expect(next.log[0]).toContain("paid");
    expect(taxBestAsset(previous).log[0]).toContain("surrendered");
  });
});
