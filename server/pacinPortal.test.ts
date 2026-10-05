import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { PACIN_PORTAL_REGISTRY } from "../shared/pacinPortal";

const appSource = readFileSync(new URL("../client/src/App.tsx", import.meta.url), "utf8");
const hubSource = readFileSync(new URL("../client/src/pages/PacinGameHub.tsx", import.meta.url), "utf8");
const pageSource = readFileSync(new URL("../client/src/pages/PacinPortal.tsx", import.meta.url), "utf8");
const constSource = readFileSync(new URL("../client/src/const.ts", import.meta.url), "utf8");

describe("PacinPortal arcade module", () => {
  it("keeps the registry in Arcade with momentum, time-trial, and drift sub-modules", () => {
    expect(PACIN_PORTAL_REGISTRY.sector).toBe("ARCADE");
    expect(PACIN_PORTAL_REGISTRY.subModules).toHaveLength(3);
    expect(PACIN_PORTAL_REGISTRY.subModules.map((module) => module.type)).toEqual(["momentum", "time trial", "drift"]);
    expect(PACIN_PORTAL_REGISTRY.subModules.every((module) => module.sector === "ARCADE")).toBe(true);
  });

  it("places the hub entry in Arcade rather than Mind & Puzzle", () => {
    const arcadeBlock = hubSource.match(/id: "arcade"[\s\S]*?id: "boardroom"/)?.[0] ?? "";
    const brainBlock = hubSource.match(/id: "brain"[\s\S]*?id: "cards"/)?.[0] ?? "";
    expect(arcadeBlock).toContain('name: "PacinPortal"');
    expect(brainBlock).not.toContain('name: "PacinPortal"');
  });

  it("registers the route, managed artwork, and numbered hub entry", () => {
    expect(appSource).toContain('path={"/portal"}');
    expect(appSource).toContain("PacinPortal");
    expect(hubSource).toContain('name: "PacinPortal"');
    expect(hubSource).toContain('route: "/portal"');
    expect(hubSource).toContain("PACINPORTAL_LOGO");
    expect(constSource).toContain("PacinPortal_858d8f2b.jpg");
  });

  it("provides all three supplied simulation views and local PIN protection", () => {
    expect(pageSource).toContain("PacinVaders");
    expect(pageSource).toContain("PacinPrince");
    expect(pageSource).toContain("PacinCar");
    expect(pageSource).toContain("pacinportal_pin");
    expect(pageSource).toContain("pacinportal_last_score");
    expect(pageSource).toContain("onPointerDown");
  });

  it("cancels canvas animation frames and keyboard listeners on teardown", () => {
    expect((pageSource.match(/cancelAnimationFrame\(frame\)/g) ?? []).length).toBeGreaterThanOrEqual(3);
    expect((pageSource.match(/removeEventListener\("keydown"/g) ?? []).length).toBeGreaterThanOrEqual(3);
    expect(pageSource).toContain("delta / 16");
  });

  it("uses shared audio, joystick input, and hidden-tab render suspension", () => {
    expect(pageSource).toContain("useChipAudio");
    expect(pageSource).toContain("VirtualJoystick");
    expect(pageSource).toContain("visibilitychange");
    expect(pageSource).toContain("contextRef");
    expect(pageSource).toContain("PRINCE_LEVELS");
    expect(pageSource).toContain("themeColors");
    expect(pageSource).toContain('"ambient"');
    expect(pageSource).toContain('"drift"');
    expect(pageSource).toContain("loopRef");
    expect(pageSource).toContain("setPortalMusic");
    expect(pageSource).toContain('"entertainer"');
    expect(pageSource).toContain('"maple"');
    expect(pageSource).toContain('"chopin"');
    expect(pageSource).toContain('"lullaby"');
    expect(pageSource).toContain("PORTAL_SCORES");
    expect(pageSource).toContain('hold("accel")');
    expect(pageSource).toContain("brake: boolean");
    expect(pageSource).toContain('hold("brake")');
    expect(pageSource).toContain('hold("turbo")');
    expect(pageSource).toContain("startedAt");
    expect(pageSource).toContain("DRIVER: Echo Unit");
    expect(pageSource).toContain("TURBO ${Math.floor");
    expect(pageSource).toContain("pacinportal_high_scores");
    expect(pageSource).toContain("recordPortalScore");
    expect(pageSource).toContain("setGameNonce");
    expect(pageSource).toContain("musicVolume");
    expect(pageSource).toContain("musicTempo");
    expect(pageSource).toContain("setVolume");
    expect(pageSource).toContain("setTempo");
    expect(pageSource).toContain("ButtonHTMLAttributes");
    expect(pageSource).toContain("...props");
    expect(pageSource).toContain("const scenery");
    expect(pageSource).toContain("travel = (position");
    expect(pageSource).toContain("const tap =");
    expect(pageSource).toContain("player.x += player.vx * step");
    expect(pageSource).toContain('onClick={tap("jump")');
  });

  it("uses a reachable staggered PacinPrince route instead of an impossible cross-map jump", () => {
    expect(pageSource).toContain("PRINCE_LEVELS");
    expect(pageSource).toContain("buildPrinceLevel");
    expect(pageSource).toContain('type?: "normal" | "moving" | "break" | "ice" | "lava"');
    expect(pageSource).toContain("Math.sin(now / 500 + platformIndex) * 12");
    expect(pageSource).toContain("collected");
    expect(pageSource).toContain("Final Crown");
  });

  it("provides a persistent 25-level PacinPrince progression", () => {
    expect(pageSource).toContain('useState(1); const [status, setStatus]');
    expect(pageSource).toContain('LEVEL ${level} / ${PRINCE_LEVELS.length}');
    expect(pageSource).toContain("Array.from({ length: 25 }");
    expect(pageSource).toContain('level === PRINCE_LEVELS.length ? "complete" : "won"');
    expect(pageSource).toContain('status === "failed"');
    expect(pageSource).toContain("NEXT LEVEL");
    expect(pageSource).toContain("REPLAY LEVEL 1");
    expect(pageSource).toContain("Prince 25 Platinum Crown");
  });
});
