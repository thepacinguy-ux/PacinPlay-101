import { describe, expect, it } from "vitest";
import { PACINFIT_CONFIG, PACINFIT_EXERCISES } from "../client/src/pages/PacinFIT";
import { readFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const appSource = readFileSync(new URL("client/src/App.tsx", root), "utf8");
const hubSource = readFileSync(new URL("client/src/pages/PacinGameHub.tsx", root), "utf8");
const constSource = readFileSync(new URL("client/src/const.ts", root), "utf8");
const pageSource = readFileSync(new URL("client/src/pages/PacinFIT.tsx", root), "utf8");

describe("PacinFIT module", () => {
  it("exposes the supplied movement roster and wellness configuration", () => {
    expect(PACINFIT_EXERCISES).toHaveLength(13);
    expect(PACINFIT_EXERCISES.map((exercise) => exercise.name)).toContain("squats");
    expect(PACINFIT_EXERCISES.map((exercise) => exercise.name)).toContain("Shoulder Rolls");
    expect(PACINFIT_CONFIG.name).toBe("PacinFIT");
    expect(PACINFIT_CONFIG.sector).toBe("Life & Wellness");
  });
  it("registers the local route, supplied logo, and hub catalogue entry", () => {
    expect(appSource).toContain('path={"/fit"}');
    expect(hubSource).toContain('name: "PacinFIT"');
    expect(hubSource).toContain('route: "/fit"');
    expect(constSource).toContain('PACINFIT_LOGO = "/manus-storage/99258_3e022986.jpg"');
    expect(constSource).toContain('PACINFIT_EXERCISE_ART = "/manus-storage/99273_9ba42389.jpg"');
    expect(pageSource).toContain("pacinfit_routines_v2");
    expect(pageSource).toContain("pacinfit_logs_v2");
    expect(pageSource).toContain("calendar");
    expect(pageSource).toContain("Every Menu Custom");
    expect(pageSource).toContain("GYM_EXERCISES");
    expect(pageSource).toContain("requestWakeLock");
    expect(pageSource).toContain("pacinfit_mode");
    expect(pageSource).toContain("pacinfit-artwork");
    expect(pageSource).toContain("exportLogs");
    expect(pageSource).toContain("importLogs");
    expect(pageSource).toContain("pacinfit_voice_v4");
    expect(pageSource).toContain("downloadScheduledCalendar");
    expect(pageSource).toContain("workoutStreak");
    expect(pageSource).toContain("muscleBalance");
    expect(pageSource).toContain("stretchRecommendations");
    expect(pageSource).toContain("neutral human anatomy");
    expect(pageSource).toContain("ASEXUAL HUMAN · NO GENDER");
    expect(pageSource).toContain("PACINFIT_EXERCISE_ART");
    expect(pageSource).toContain("12-POSE REFERENCE");
    expect(pageSource).toContain("IMPROVED KINEMATIC");
    expect(pageSource).toContain("PERSPECTIVE_SKELETONS");
    expect(pageSource).toContain("drawPerspectiveFigure");
    expect(pageSource).toContain("HEAD CONNECTED");
    expect(pageSource).toContain("Auto Orbit 3D");
    expect(pageSource).toContain("horizon");
    expect(pageSource).toContain("v7.1 · FRAMED SKELETAL");
    expect(pageSource).toContain("NO ROTATION · FULLY WITHIN SCREEN");
    expect(pageSource).toContain("pacinfit_speed_v7");
    expect(pageSource).toContain("Animation speed");
    expect(pageSource).toContain("cycleMs");
    expect(pageSource).toContain("Motion restarted.");
    expect(pageSource).toContain("fullFrame");
    expect(pageSource).toContain("v7.1 framing intentionally locks rotation");
  });
});
