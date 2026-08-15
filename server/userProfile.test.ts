import { describe, expect, it } from "vitest";
import {
  DEFAULT_USER_PROFILE,
  getUserAvatar,
  PROFILE_AVATARS,
  saveUserProfile,
} from "@shared/userProfile";
import { PACINPOLY_AI_ROSTER, createPacinPolyOperators } from "@shared/torontoBoard";

describe("player profile and PacinPoly setup", () => {
  it("provides a default profile and a broad avatar catalog", () => {
    expect(DEFAULT_USER_PROFILE).toEqual({ name: "Player", avatarId: "fox" });
    expect(PROFILE_AVATARS.length).toBeGreaterThanOrEqual(8);
    expect(getUserAvatar("missing").id).toBe("fox");
  });

  it("sanitizes names and keeps valid avatars", () => {
    const profile = saveUserProfile({ name: "   Alex Toronto   ", avatarId: "robot" });
    expect(profile).toEqual({ name: "Alex Toronto", avatarId: "robot" });
  });

  it("creates a human plus any selected opponent count from two through six", () => {
    for (const count of [2, 3, 4, 5, 6]) {
      const selected = PACINPOLY_AI_ROSTER.slice(0, count).map((profile) => profile.operatorID);
      const operators = createPacinPolyOperators("fox", "Alex", selected);
      expect(operators).toHaveLength(count + 1);
      expect(operators[0]).toMatchObject({ name: "Alex", isAI: false });
      expect(operators.slice(1).every((operator) => operator.isAI)).toBe(true);
    }
  });
});
