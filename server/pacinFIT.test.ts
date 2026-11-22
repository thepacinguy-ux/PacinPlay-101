import { describe, expect, it } from "vitest";
import { PACINFIT_AUTO_SEQUENCES, PACINFIT_CONFIG, PACINFIT_EXERCISES, PACINFIT_VIDEO_GALLERY, PACINFIT_VIDEO_ROUTINES, PACINFIT_VIDEO_SEQUENCES } from "../client/src/pages/PacinFIT";
import { readFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const appSource = readFileSync(new URL("client/src/App.tsx", root), "utf8");
const hubSource = readFileSync(new URL("client/src/pages/PacinPlayHub.tsx", root), "utf8");
const pageSource = readFileSync(new URL("client/src/pages/PacinFIT.tsx", root), "utf8");
const companionSource = readFileSync(new URL("client/src/components/RedBoxCompanion.tsx", root), "utf8");
const trainerSource = readFileSync(new URL("client/src/components/PacinFitTrainer.tsx", root), "utf8");
const trainerMoves = trainerSource.match(/id: "[A-Z]+_\d+"/g) ?? [];

describe("PacinFIT clean module", () => {
  it("preserves the 30-movement roster and managed video catalog", () => {
    expect(PACINFIT_EXERCISES).toHaveLength(30);
    expect(PACINFIT_EXERCISES.every((exercise) => exercise.video?.startsWith("/manus-storage/pacinfit-silent-"))).toBe(true);
    expect(PACINFIT_EXERCISES.map((exercise) => exercise.name)).toContain("Burpees");
    expect(PACINFIT_EXERCISES.map((exercise) => exercise.name)).toContain("Towel Ankle Stretch");
    expect(PACINFIT_EXERCISES.map((exercise) => exercise.name)).toContain("Back Rise Stretch");
    for (const name of ["Temple Palm Stretch", "Back Up Pull", "Back Expansion Triceps", "Towel Ankle Stretch", "Back Rise Stretch"]) {
      expect(PACINFIT_EXERCISES.find((exercise) => exercise.name === name)?.level).toBe("Mobility");
    }
    for (const path of [
      "pacinfit-silent-STR-TEMPLEPALMSTRETCH_713468bc.mp4",
      "pacinfit-silent-STR-BACKUPPULL_c58aaf69.mp4",
      "pacinfit-silent-STR-BACKEXPANSIONTRICEPS_435237ab.mp4",
      "pacinfit-silent-STR-TOWELANKLESTRETCH_fa4e5dc0.mp4",
      "pacinfit-silent-STR-BCKRISE_5cafc6e1.mp4",
    ]) expect(pageSource).toContain(path);
    expect(PACINFIT_VIDEO_GALLERY).toHaveLength(30);
    expect(PACINFIT_VIDEO_GALLERY.every((item) => item.src?.startsWith("/manus-storage/pacinfit-silent-"))).toBe(true);
    expect(PACINFIT_VIDEO_GALLERY.filter((item) => item.category === "strength")).toHaveLength(13);
    expect(PACINFIT_VIDEO_GALLERY.filter((item) => item.category === "stretch")).toHaveLength(17);
    expect(PACINFIT_VIDEO_ROUTINES).toHaveLength(4);
    expect(PACINFIT_VIDEO_SEQUENCES.work).toHaveLength(13);
    expect(PACINFIT_VIDEO_SEQUENCES.cool).toHaveLength(12);
    expect(PACINFIT_AUTO_SEQUENCES.full).toHaveLength(30);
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
    expect(pageSource).toContain("PacinFitTrainer");
    expect(pageSource).toContain("clean movement stage");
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

  it("registers the eleven supplied trainer clips in managed storage", () => {
    expect(trainerSource).toContain("PacinFitTrainer");
    expect(trainerMoves).toHaveLength(11);
    for (const path of [
      "/manus-storage/pacinfit-silent-102996_4674dc71.mp4",
      "/manus-storage/pacinfit-silent-102998_c61e1cd4_6870c53c.mp4",
      "/manus-storage/pacinfit-silent-103000_4a376b4c_0416a975.mp4",
      "/manus-storage/pacinfit-silent-103003_7425af18_6701bc9c.mp4",
      "/manus-storage/pacinfit-silent-103005_a5454d73_3bfd29bd.mp4",
      "/manus-storage/pacinfit-silent-103011_981d7f3c_ee77e9c5.mp4",
      "/manus-storage/pacinfit-silent-103013_f8b4bce1_e90e2109.mp4",
      "/manus-storage/pacinfit-silent-103015_c012e66d_d6c1c57e.mp4",
      "/manus-storage/pacinfit-silent-103017_eebd0524_224f41a4.mp4",
      "/manus-storage/pacinfit-silent-103019_08889d4f_2cb97429.mp4",
      "/manus-storage/pacinfit-silent-103021_ddfe963a_04965988.mp4",
    ]) expect(trainerSource).toContain(path);
    expect(trainerSource).toContain("Silent video mode is active");
    expect(trainerSource).toContain("Module voice cues are the only audio source");
    expect(trainerSource).toContain("loop muted playsInline");
    expect(trainerSource).toContain("VOICE ON");
    expect(trainerSource).toContain("FULLSCREEN");
  });

  it("maps the refreshed supplied clips to their appropriate PacinFIT slots", () => {
    expect(pageSource).toContain("pacinfit-silent-102914_2937165b.mp4");
    expect(pageSource).toContain("pacinfit-silent-102925_2be35606.mp4");
    expect(pageSource).toContain("pacinfit-silent-102930_5baa76a3.mp4");
    expect(trainerSource).toContain("pacinfit-silent-102996_4674dc71.mp4");
    expect(PACINFIT_EXERCISES.find((exercise) => exercise.name === "push-ups")?.video).toBe("/manus-storage/pacinfit-silent-102914_2937165b.mp4");
  });
});
