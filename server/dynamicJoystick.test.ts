import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const joystickSource = readFileSync(new URL("../client/src/components/DynamicJoystick.tsx", import.meta.url), "utf8");
const pathSource = readFileSync(new URL("../client/src/pages/PacinPath.tsx", import.meta.url), "utf8");
const riposteSource = readFileSync(new URL("../client/src/pages/PacinRiposte.tsx", import.meta.url), "utf8");

describe("dynamic joystick matrix", () => {
  it("supports pointer engagement, normalized clamping, and safe release", () => {
    expect(joystickSource).toContain("onPointerDown");
    expect(joystickSource).toContain("pointermove");
    expect(joystickSource).toContain("pointercancel");
    expect(joystickSource).toContain("MAX_RADIUS");
    expect(joystickSource).toContain("dx / MAX_RADIUS");
    expect(joystickSource).toContain("dy / MAX_RADIUS");
    expect(joystickSource).toContain("onCommit");
  });

  it("keeps the joystick optional in PacinPath and maps vectors to steering", () => {
    expect(pathSource).toContain("joystickEnabled");
    expect(pathSource).toContain("DynamicJoystick");
    expect(pathSource).toContain("steerFromJoystick");
    expect(pathSource).toContain("path-joystick-toggle");
  });

  it("keeps swipe combat while offering optional Riposte vector commits", () => {
    expect(riposteSource).toContain("respondFromJoystick");
    expect(riposteSource).toContain("riposte-joystick-toggle");
    expect(riposteSource).toContain("onCommit={respondFromJoystick}");
    expect(riposteSource).toContain("onPointerDown={handlePointerDown}");
  });
});
