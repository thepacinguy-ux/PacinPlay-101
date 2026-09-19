import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const appSource = readFileSync(new URL("../client/src/App.tsx", import.meta.url), "utf8");
const hubSource = readFileSync(new URL("../client/src/pages/PacinGameHub.tsx", import.meta.url), "utf8");
const pageSource = readFileSync(new URL("../client/src/pages/PacinPortal.tsx", import.meta.url), "utf8");
const constSource = readFileSync(new URL("../client/src/const.ts", import.meta.url), "utf8");

describe("PacinPortal arcade module", () => {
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
    expect(pageSource).toContain("canWin");
    expect(pageSource).toContain("biomes");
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
    expect(pageSource).toContain('const side = level % 2 === 0 ? "right" : "left"');
    expect(pageSource).toContain("{ x: 120, y: 270, w: 90 }");
    expect(pageSource).toContain("{ x: 30, y: 190, w: 105 }");
    expect(pageSource).toContain("{ x: 0, y: 110, w: 90 }");
    expect(pageSource).toContain("Fixed route: each ledge is within one jump");
    expect(pageSource).not.toContain("{ x: 230, y: 120, w: 70, h: 10 }");
  });

  it("provides a persistent 25-level PacinPrince progression", () => {
    expect(pageSource).toContain('useState(1); const [status, setStatus]');
    expect(pageSource).toContain('LEVEL ${level} / 25');
    expect(pageSource).toContain('level >= 25 ? "complete" : "won"');
    expect(pageSource).toContain("NEXT LEVEL");
    expect(pageSource).toContain("REPLAY LEVEL 1");
  });
});
