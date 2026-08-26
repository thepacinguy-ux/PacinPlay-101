import { describe, expect, it } from "vitest";
import {
  AI_POKER_ROSTER,
  applyPokerAction,
  advisorForHand,
  choosePokerAIMove,
  createDeck,
  createPokerState,
  evaluateBestHand,
  holeCardCount,
  POKER_VARIANTS,
} from "@shared/pacinPoker";

describe("PacinPoker", () => {
  it("creates the expected deck sizes and hole-card counts", () => {
    expect(createDeck("texas")).toHaveLength(52);
    expect(createDeck("short")).toHaveLength(36);
    expect(holeCardCount("texas")).toBe(2);
    expect(holeCardCount("omaha")).toBe(4);
    expect(holeCardCount("stud")).toBe(7);
    expect(POKER_VARIANTS).toHaveLength(5);
  });

  it("deals deterministic hands for two through eight operators", () => {
    for (let count = 2; count <= 8; count += 1) {
      const state = createPokerState("texas", count, true, 22);
      expect(state.players).toHaveLength(count);
      expect(state.players.every((player) => player.hand).valueOf()).toBeTruthy();
      expect(state.players[0].hand).toEqual(createPokerState("texas", count, true, 22).players[0].hand);
    }
  });

  it("evaluates a flush above a straight and a pair above high card", () => {
    const flush = [{ rank: "A", suit: "♠" }, { rank: "J", suit: "♠" }, { rank: "8", suit: "♠" }, { rank: "4", suit: "♠" }, { rank: "2", suit: "♠" }] as const;
    const straight = [{ rank: "A", suit: "♠" }, { rank: "K", suit: "♥" }, { rank: "Q", suit: "♦" }, { rank: "J", suit: "♣" }, { rank: "10", suit: "♠" }] as const;
    const pair = [{ rank: "A", suit: "♠" }, { rank: "A", suit: "♥" }, { rank: "8", suit: "♠" }, { rank: "4", suit: "♠" }, { rank: "2", suit: "♠" }] as const;
    expect(evaluateBestHand([...flush]).category).toBe(5);
    expect(evaluateBestHand([...straight]).category).toBe(4);
    expect(evaluateBestHand([...pair]).category).toBe(1);
  });

  it("applies traditional play-money fold, check, call, bet, and raise actions", () => {
    const initial = createPokerState("texas", 2, true, 4);
    const checked = applyPokerAction(initial, "check");
    expect(checked.pot).toBe(0);
    expect(checked.lastAction).toBe("check");
    const bet = applyPokerAction(initial, "bet");
    expect(bet.pot).toBe(100);
    expect(bet.lastAction).toBe("bet");
    const called = applyPokerAction({ ...bet, currentPlayer: 1 }, "call");
    expect(called.pot).toBe(200);
    expect(called.lastAction).toBe("call");
    const raised = applyPokerAction({ ...bet, currentPlayer: 1 }, "raise");
    expect(raised.pot).toBe(500);
    expect(raised.lastAction).toBe("raise");
    expect(applyPokerAction(initial, "fold").players[0].folded).toBe(true);
  });

  it("provides learner guidance and deterministic AI actions", () => {
    const state = createPokerState("texas", 4, true, 10);
    expect(advisorForHand(state)).toContain("raise");
    expect(["fold", "check", "call", "bet", "raise"]).toContain(choosePokerAIMove({ ...state, currentPlayer: 1 }, 1));
    expect(AI_POKER_ROSTER).toHaveLength(7);
  });
});
