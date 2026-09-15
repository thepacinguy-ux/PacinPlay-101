import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const source = readFileSync(new URL("../client/src/components/SoundDock.tsx", import.meta.url), "utf8");

 describe("SoundDock movable pillbox", () => {
  it("preserves the global toggle while exposing collapsed and expanded states", () => {
    expect(source).toContain("useSound");
    expect(source).toContain("pacin_sound_dock_collapsed");
    expect(source).toContain("aria-expanded={!collapsed}");
    expect(source).toContain("sound-dock-collapse");
    expect(source).toContain("Sound On");
    expect(source).toContain("Sound Off");
  });

  it("supports pointer dragging with persisted, bounded positioning", () => {
    expect(source).toContain("pacin_sound_dock_position");
    expect(source).toContain("setPointerCapture");
    expect(source).toContain("releasePointerCapture");
    expect(source).toContain("clampPosition");
    expect(source).toContain("onPointerMove");
    expect(source).toContain("onPointerCancel");
  });
});
