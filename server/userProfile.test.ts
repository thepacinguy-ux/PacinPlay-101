import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  DEFAULT_USER_PROFILE,
  getUserAvatar,
  PROFILE_BADGE_COLORS,
  PROFILE_AVATARS,
  saveUserProfile,
} from "@shared/userProfile";
import { PACINPOLY_AI_ROSTER, createPacinPolyOperators } from "@shared/torontoBoard";
import { getPacinPolyDifficulty, PACINPOLY_DIFFICULTIES } from "@shared/pacinPoly";

describe("player profile and PacinPoly setup", () => {
  it("provides a default profile and a broad avatar catalog", () => {
    expect(DEFAULT_USER_PROFILE).toEqual({ name: "Player", avatarId: "fox", badgeColor: "#f97316" });
    expect(PROFILE_AVATARS.length).toBeGreaterThanOrEqual(8);
    expect(getUserAvatar("missing").id).toBe("fox");
  });

  it("sanitizes names and keeps valid avatars", () => {
    const profile = saveUserProfile({ name: "   Alex Toronto   ", avatarId: "robot", badgeColor: PROFILE_BADGE_COLORS[1].value });
    expect(profile).toEqual({ name: "Alex Toronto", avatarId: "robot", badgeColor: "#0ea5e9" });
  });

  it("keeps the shared display-name input stable during editing", () => {
    const editor = readFileSync(new URL("../client/src/components/UserProfileEditor.tsx", import.meta.url), "utf8");
    expect(editor).toContain('autoComplete="nickname"');
    expect(editor).toContain("onBlur={() => { if (!name.trim()) setName(DEFAULT_USER_PROFILE.name); }}");
  });

  it("exposes forgiving, standard, and hardcore PacinPoly presets", () => {
    expect(PACINPOLY_DIFFICULTIES.map((preset) => preset.id)).toEqual(["casual", "standard", "hardcore"]);
    expect(getPacinPolyDifficulty("casual").startingCapital).toBe(2000);
    expect(getPacinPolyDifficulty("hardcore").aiTurnDelayMs).toBeLessThan(getPacinPolyDifficulty("standard").aiTurnDelayMs);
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
