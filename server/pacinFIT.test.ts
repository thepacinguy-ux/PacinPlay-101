import { describe, expect, it } from "vitest";
import { PACINFIT_AUTO_SEQUENCES, PACINFIT_CONFIG, PACINFIT_EXERCISES, PACINFIT_VIDEO_GALLERY, PACINFIT_VIDEO_ROUTINES, PACINFIT_VIDEO_SEQUENCES } from "../client/src/pages/PacinFIT";
import { readFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const appSource = readFileSync(new URL("client/src/App.tsx", root), "utf8");
const hubSource = readFileSync(new URL("client/src/pages/PacinGameHub.tsx", root), "utf8");
const pageSource = readFileSync(new URL("client/src/pages/PacinFIT.tsx", root), "utf8");
const companionSource = readFileSync(new URL("client/src/components/RedBoxCompanion.tsx", root), "utf8");

describe("PacinFIT clean module", () => {
  it("preserves the 29-movement roster and managed video catalog", () => {
    expect(PACINFIT_EXERCISES).toHaveLength(29);
    expect(PACINFIT_EXERCISES.every((exercise) => exercise.video?.startsWith("/manus-storage/"))).toBe(true);
    expect(PACINFIT_EXERCISES.map((exercise) => exercise.name)).toContain("Burpees");
    expect(PACINFIT_EXERCISES.map((exercise) => exercise.name)).toContain("Towel Ankle Stretch");
    expect(PACINFIT_VIDEO_GALLERY).toHaveLength(29);
    expect(PACINFIT_VIDEO_GALLERY.every((item) => Boolean(item.src))).toBe(true);
    expect(PACINFIT_VIDEO_GALLERY.filter((item) => item.category === "strength")).toHaveLength(13);
    expect(PACINFIT_VIDEO_GALLERY.filter((item) => item.category === "stretch")).toHaveLength(16);
    expect(PACINFIT_VIDEO_ROUTINES).toHaveLength(4);
    expect(PACINFIT_VIDEO_SEQUENCES.work).toHaveLength(13);
    expect(PACINFIT_VIDEO_SEQUENCES.cool).toHaveLength(11);
    expect(PACINFIT_AUTO_SEQUENCES.full).toHaveLength(29);
    expect(PACINFIT_CONFIG.name).toBe("PacinFIT");
    expect(PACINFIT_CONFIG.sector).toBe("Life & Wellness");
  });

  it("keeps the PacinFIT route and hub entry", () => {
    expect(appSource).toContain('path={"/fit"}');
    expect(hubSource).toContain('name: "PacinFIT"');
    expect(hubSource).toContain('route: "/fit"');
  });

  it("uses the supplied clean screen and removes legacy controls", () => {
    expect(pageSource).toContain("PacinFitClean");
    expect(pageSource).toContain("v8.7 CLEAN · NO OLD CONTENT");
    expect(pageSource).toContain("RYGAN READY");
    expect(pageSource).toContain("Clean movement stage");
    expect(pageSource).toContain("RedBoxCompanion");
    expect(pageSource).toContain('module={module}');
    expect(pageSource).not.toContain("TRACKER");
    expect(pageSource).not.toContain("MENUS");
    expect(pageSource).not.toContain("Expand details");
    expect(pageSource).not.toContain("NO ROTATION");
    expect(pageSource).not.toContain("pacinfit-layout");
    expect(pageSource).not.toContain("pacinfit-video-gallery");
    expect(companionSource).toContain("pacin_redbox_history");
  });
});
