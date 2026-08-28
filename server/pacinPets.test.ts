import { describe, expect, it } from "vitest";
import { applyPacinPetAction, applyPacinPetTrick, createPacinPetState, renamePacinPet } from "@shared/pacinPets";
import { readFileSync } from "node:fs";

describe("PacinPets companion engine", () => {
  it("starts with the supplied companion baseline", () => {
    const state = createPacinPetState();
    expect(state.name).toBe("NEON-ANANSI");
    expect(state.stats.energy).toBe(80);
    expect(state.stats.health).toBe(100);
    expect(state.theme).toBe("The Weaver's Dub");
  });

  it("applies all seven care vectors within safe stat bounds", () => {
    let state = createPacinPetState();
    ["feed", "play", "clean", "heal", "custom", "train", "deploy"].forEach((action) => { state = applyPacinPetAction(state, action as never); });
    expect(state.stats.energy).toBeGreaterThanOrEqual(0);
    expect(state.stats.energy).toBeLessThanOrEqual(100);
    expect(state.stats.mood).toBeLessThanOrEqual(100);
    expect(state.stats.hygiene).toBe(100);
    expect(state.stats.kinetic).toBe(100);
    expect(state.stats.health).toBe(100);
    expect(state.stats.capital).toBe(5);
    expect(state.log.length).toBeGreaterThan(1);
  });

  it("supports four tricks and bounded renaming", () => {
    let state = createPacinPetState();
    state = applyPacinPetTrick(state, "dash");
    expect(state.animation).toBe("dash");
    state = renamePacinPet(state, "  comet  ");
    expect(state.name).toBe("COMET");
    expect(state.chat).toContain("Designation");
  });

  it("registers the offline route, artwork, controls, and optional audio", () => {
    const app = readFileSync(new URL("../client/src/App.tsx", import.meta.url), "utf8");
    const page = readFileSync(new URL("../client/src/pages/PacinPets.tsx", import.meta.url), "utf8");
    expect(app).toContain('path={"/pets"}');
    expect(page).toContain("PACINPETS_LOGO");
    expect(page).toContain("Seven companion care interactions");
    expect(page).toContain("Audio is optional");
    expect(page).toContain("SELECT COMPANION AVATAR");
    expect(page).toContain("condition-${condition.key}");
    expect(page).toContain("PACINPETS_PIXEL_ROSTER");
  });
});
