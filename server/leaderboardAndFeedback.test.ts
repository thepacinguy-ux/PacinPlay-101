import { describe, it, expect } from "vitest";
import { getLeaderboardEntries, recordLeaderboardEntry } from "../shared/leaderboardAndFeedback";

describe("PacinGame Leaderboard Helpers", () => {
  it("records and retrieves leaderboard entries", () => {
    recordLeaderboardEntry({
      moduleName: "MyMy123 Rally",
      playerName: "Test Operator",
      scoreLabel: "Streak: 15",
      scoreValue: 15,
    });
    const entries = getLeaderboardEntries();
    expect(entries.length).toBeGreaterThan(0);
    expect(entries[0].moduleName).toBe("MyMy123 Rally");
    expect(entries[0].scoreValue).toBe(15);
  });
});
