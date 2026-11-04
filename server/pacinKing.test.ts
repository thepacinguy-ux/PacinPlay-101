import { describe, expect, it } from "vitest";
import { advanceKingStreet, claimKingSeat, dealKing, evaluateKingHand, startPacinKing } from "@shared/pacinKing";

describe("PacinKing", () => {
  it("starts with play chips and no cash fields", () => { const state = startPacinKing(); expect(state.pot).toBe(0); expect(state.seats).toHaveLength(6); expect(state.log[0]).toContain("play chips"); });
  it("claims operator and Virtual Opponent seats", () => { let state = startPacinKing(); state = claimKingSeat(state, 0, true, "YOU"); state = claimKingSeat(state, 1, false, "MyMy"); expect(state.seats[0].operator).toBe(true); expect(state.seats[1].name).toBe("MyMy"); });
  it("deals two hole cards per Hold'em seat", () => { let state = startPacinKing(); state = claimKingSeat(state, 0, true, "YOU"); state = dealKing(state); expect(state.seats[0].hole).toHaveLength(2); expect(state.street).toBe("preflop"); });
  it("advances through flop, turn and river", () => { let state = dealKing(claimKingSeat(startPacinKing(), 0, true, "YOU")); state = advanceKingStreet(state); expect(state.board).toHaveLength(3); state = advanceKingStreet(state); expect(state.board).toHaveLength(4); state = advanceKingStreet(state); expect(state.board).toHaveLength(5); });
  it("evaluates a pair", () => { const result = evaluateKingHand([{ id:"1", rank:"A", suit:"♠" }, { id:"2", rank:"A", suit:"♥" }]); expect(result.label).toBe("Pair"); });
});
