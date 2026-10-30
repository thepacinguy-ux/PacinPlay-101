import { describe, expect, it } from "vitest";
import { classifySwipe, moveFor, nextPrompt, scoreResponse } from "@shared/pacinRiposte";
import { readFileSync } from "node:fs";

describe("PacinRiposte RyGan symbol slash mode", () => {
  it("uses shared haptics and exposes the supplied original symbol protocol", () => {
    const page = readFileSync(new URL("../client/src/pages/PacinRiposte.tsx", import.meta.url), "utf8");
    expect(page).toContain("useHaptics");
    expect(page).toContain('vibrate("complete")');
    expect(page).toContain("RyGan slicing arcade");
    expect(page).toContain("RYGAN SLICE ARCADE");
    expect(page).toContain("riposteCanvas");
    expect(page).toContain("segmentHitsCircle");
    expect(page).toContain("ZEN · NO FAIL");
    expect(page).toContain("TIMED · 60S");
    expect(page).not.toContain("real fruit");
  });

  it("classifies the three defense swipes", () => {
    expect(classifySwipe(10, 100, 90, 10)).toBe("up-right");
    expect(classifySwipe(100, 100, 10, 10)).toBe("up-left");
    expect(classifySwipe(100, 120, 102, 10)).toBe("up-center");
  });

  it("classifies the three attack swipes", () => {
    expect(classifySwipe(10, 10, 90, 100)).toBe("down-right");
    expect(classifySwipe(90, 10, 10, 100)).toBe("down-left");
    expect(classifySwipe(100, 10, 100, 100)).toBe("down-center");
  });

  it("rejects short gestures and scores matching responses", () => {
    expect(classifySwipe(10, 10, 20, 20)).toBeNull();
    const block = moveFor("up-center");
    expect(scoreResponse(block, "up-center")).toMatchObject({ success: true, points: 2 });
    expect(scoreResponse(block, "down-center")).toMatchObject({ success: false, points: 0 });
  });

  it("gives attacks a higher score and avoids repeated prompts", () => {
    expect(scoreResponse(moveFor("down-left"), "down-left").points).toBe(3);
    expect(nextPrompt(3, "down-left").direction).not.toBe("down-left");
  });
});
