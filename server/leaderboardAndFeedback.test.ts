import { describe, it, expect } from "vitest";
import { getLeaderboardEntries, recordLeaderboardEntry } from "../shared/leaderboardAndFeedback";

describe("PacinPlay Leaderboard Helpers", () => {
  it("records and retrieves leaderboard entries", () => {
    recordLeaderboardEntry({
      moduleName: "PacinRally",
      playerName: "Test Operator",
      scoreLabel: "Streak: 15",
      scoreValue: 15,
    });
    const entries = getLeaderboardEntries();
    expect(entries.length).toBeGreaterThan(0);
    expect(entries[0].moduleName).toBe("PacinRally");
    expect(entries[0].scoreValue).toBe(15);
  });
});
