import { describe, expect, it } from "vitest";
import { buildMatchingDeck, isMatchingPair, matchingAccuracy, matchingLevelComplete, MATCHING_LEVELS } from "../shared/matchingGame";

describe("matching game rules", () => {
  it("builds the expected number of paired cards per level", () => {
    expect(buildMatchingDeck("easy", () => 0.5)).toHaveLength(MATCHING_LEVELS.easy.pairs * 2);
    expect(buildMatchingDeck("medium", () => 0.5)).toHaveLength(MATCHING_LEVELS.medium.pairs * 2);
    expect(buildMatchingDeck("hard", () => 0.5)).toHaveLength(MATCHING_LEVELS.hard.pairs * 2);
  });

  it("matches cards by their content id rather than card instance", () => {
    const deck = buildMatchingDeck("easy", () => 0.5);
    const first = deck.find((card) => card.id === deck[0].id) ?? null;
    const second = deck.find((card) => card.id === deck[0].id && card.cardId !== deck[0].cardId) ?? null;
    expect(isMatchingPair(first, second)).toBe(true);
    expect(isMatchingPair(first, null)).toBe(false);
  });

  it("tracks completion and efficiency safely", () => {
    expect(matchingLevelComplete(4, "easy")).toBe(true);
    expect(matchingLevelComplete(3, "easy")).toBe(false);
    expect(matchingAccuracy(0, 0)).toBe(0);
    expect(matchingAccuracy(8, 4)).toBe(50);
  });
});
