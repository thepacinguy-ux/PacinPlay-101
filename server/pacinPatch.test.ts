import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { beginPacinPatchBreathing, countLockedPacinPatchQuadrants, createPacinPatchState, getPacinPatchBreathingLabel, isPacinPatchComplete, lockPacinPatchQuadrant, resetPacinPatch } from "@shared/pacinPatch";

const patchSource = readFileSync(new URL("../client/src/pages/PacinPatch.tsx", import.meta.url), "utf8");

describe("PacinPatch Alignment Grid", () => {
  it("starts with four unlocked sectors and standby state", () => {
    const state = createPacinPatchState();
    expect(countLockedPacinPatchQuadrants(state)).toBe(0);
    expect(state.isFullyLocked).toBe(false);
    expect(state.breathingStartedAt).toBeNull();
  });

  it("locks a sector once and ignores duplicate taps", () => {
    const state = createPacinPatchState();
    const locked = lockPacinPatchQuadrant(state, 1, "DREAM / DESIRE");
    const duplicate = lockPacinPatchQuadrant(locked, 1, "DREAM / DESIRE");
    expect(countLockedPacinPatchQuadrants(locked)).toBe(1);
    expect(duplicate).toBe(locked);
  });

  it("only fully arms after all four sectors are locked", () => {
    let state = createPacinPatchState();
    state = lockPacinPatchQuadrant(state, 1, "DREAM / DESIRE");
    state = lockPacinPatchQuadrant(state, 2, "POSITIVE");
    state = lockPacinPatchQuadrant(state, 3, "NOW");
    expect(state.isFullyLocked).toBe(false);
    state = lockPacinPatchQuadrant(state, 4, "REAL");
    expect(state.isFullyLocked).toBe(true);
    expect(state.log).toContain("POINT PROTOCOL COMPLETE");
  });

  it("delays breathing activation until an explicit start timestamp", () => {
    let state = createPacinPatchState();
    for (const [id, label] of [[1, "DREAM / DESIRE"], [2, "POSITIVE"], [3, "NOW"], [4, "REAL"]] as const) state = lockPacinPatchQuadrant(state, id, label);
    expect(isPacinPatchComplete(state)).toBe(false);
    const breathing = beginPacinPatchBreathing(state, 1234);
    expect(breathing.breathingStartedAt).toBe(1234);
    expect(isPacinPatchComplete(breathing)).toBe(true);
    expect(beginPacinPatchBreathing(breathing, 9999)).toBe(breathing);
  });

  it("cycles through the calm four-second point labels", () => {
    expect(getPacinPatchBreathingLabel(0)).toBe("INHALE · 4s");
    expect(getPacinPatchBreathingLabel(4000)).toBe("HOLD · 4s");
    expect(getPacinPatchBreathingLabel(8000)).toBe("EXHALE · 4s");
    expect(getPacinPatchBreathingLabel(12000)).toBe("HOLD · 4s");
    expect(getPacinPatchBreathingLabel(16000)).toBe("INHALE · 4s");
  });

  it("reset returns to a clean protocol state", () => {
    let state = createPacinPatchState();
    state = lockPacinPatchQuadrant(state, 1, "DREAM / DESIRE");
    expect(resetPacinPatch()).toEqual(createPacinPatchState());
    expect(countLockedPacinPatchQuadrants(state)).toBe(1);
  });

  it("keeps the soft breathing cue sequence and calming cosmos layer in the UI contract", () => {
    expect(patchSource).toContain("[\"Breathe in\", \"Hold\", \"Breathe out\", \"Hold\"]");
    expect(patchSource).toContain("muted");
    expect(patchSource).toContain("patch-cosmos");
    expect(patchSource).toContain("patch-star");
    expect(patchSource).toContain("PacinPatch Truth Alignment Focus visual");
    expect(patchSource).toContain("PACINPATCH_TRUTH_FOCUS_ART");
    expect(patchSource).toContain("sessionDurationMs");
    expect(patchSource).toContain("patch-focus-controls");
    expect(patchSource).toContain("patch-breath-dots");
    expect(patchSource).toContain("patch-report");
    expect(patchSource).toContain("POINT PROTOCOL");
    expect(patchSource).not.toContain(["Truth", " perimeter"].join(""));
    expect(patchSource).not.toContain(["4", "-", "4", "-", "4"].join(""));
    expect(patchSource).toContain("celebrate");
    expect(patchSource).toContain("preferredVoice");
    expect(patchSource).toContain("sessionModeAtStart");
    expect(patchSource).toContain("OVERALL DURATION");
    expect(patchSource).toContain("session mode");
    expect(patchSource).toContain("pitch: 0.52");
    expect(patchSource).toContain('setTheme?.("light")');
    expect(patchSource).toContain('setTheme?.("dark")');
  });
});
