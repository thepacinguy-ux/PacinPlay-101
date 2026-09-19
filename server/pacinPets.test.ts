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
    expect(state.ageHours).toBe(0);
    expect(state.bond).toBe(0);
    expect(state.lvl).toBe(1);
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
    expect(state.xp).toBeGreaterThan(0);
  });

  it("supports Dream Sync and bounded evolution progression", () => {
    const state = applyPacinPetAction(createPacinPetState(), "dream");
    expect(state.stats.energy).toBe(100);
    expect(state.ageHours).toBeGreaterThan(0);
    expect(state.bond).toBeGreaterThan(0);
    expect(state.chat).toContain("Dream Sync");
    expect(state.ageHours).toBe(0.05);
    expect(state.xp).toBe(4);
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
    const css = readFileSync(new URL("../client/src/index.css", import.meta.url), "utf8");
    expect(app).toContain('path={"/pets"}');
    expect(page).toContain("PACINPETS_LOGO");
    expect(page).toContain("Eight companion care interactions");
    expect(page).toContain("useState(false)");
    expect(page).toContain("pacinpets-care-box");
    expect(page).toContain("aria-expanded={careExpanded}");
    expect(page).toContain("pacinpets-play-body");
    expect(page).toContain("Audio is optional");
    expect(page).toContain("SELECT COMPANION AVATAR");
    expect(page).toContain("condition-${condition.key}");
    expect(page).toContain("PET_PROFILES");
    expect(page).toContain("SELECT COMPANION AVATAR — EGG ONLY");
    expect(page).toContain("eggImage");
    expect(page).toContain("juvenileImage");
    expect(page).toContain("EVOLUTION CHAIN");
    expect(page).toContain("NEXT:");
    expect(page).toContain("ADULT FORM ACHIEVED");
    expect(page).toContain('name: "MEGA", hours: 420, bond: 540');
    expect(page).toContain("stageIndex >= 6");
    expect(page).toContain("Dream Sync");
    expect(page).toContain('id="spriteWrap"');
    expect(page).toContain('id="petImg"');
    expect(page).toContain("pacinpets-anim-${animation}");
    expect(page).toContain("animationNonce");
    expect(page).toContain("requestAnimationFrame(() => setAnimation(trick))");
    expect(page).toContain("animationDurations");
    expect(page).toContain("autoComplete=\"nickname\"");
    expect(page).toContain("onBlur");
    expect(page).toContain("glow-pet");
    expect(page).toContain("pacinpets-evo-track");
    expect(css).toContain("#spriteWrap");
    expect(css).toContain("#spriteWrap.pacinpets-condition-visual");
    expect(css).toContain("background: transparent !important");
    expect(css).toContain("box-shadow: none !important");
    expect(css).toContain("#petImg");
    expect(css).toContain("pacinpets-caribbean-step");
    expect(css).toContain("pacinpets-sludge-purge");
    expect(css).toContain("pacinpets-riposte-dash");
    expect(css).toContain("pacinpets-echo-protocol");
    expect(css).toContain("pacinpets-kinetic-calib");
    expect(css).toContain("pacinpets-fixed-roll");
    expect(css).toContain("#petImg.pacinpets-sprite.pacinpets-anim-jump");
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
  });
});
