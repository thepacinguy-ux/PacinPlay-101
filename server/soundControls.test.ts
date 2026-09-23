import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(process.cwd());
const read = (file: string) => readFileSync(resolve(root, file), "utf8");

describe("unified sound controls", () => {
  it("provides a persisted React-owned sound context and app-root master dock", () => {
    const context = read("client/src/contexts/SoundContext.tsx");
    const dock = read("client/src/components/SoundDock.tsx");
    const globalDock = read("client/src/components/GlobalControlDock.tsx");
    const app = read("client/src/App.tsx");
    expect(context).toContain('pacin_sound_enabled');
    expect(context).toContain("pacin-sound-change");
    expect(dock).toContain("Sound On");
    expect(dock).toContain("Sound Off");
    expect(globalDock).toContain("useSound");
    expect(globalDock).toContain("pGlobalMenu");
    expect(app).toContain("<SoundProvider>");
    expect(app).toContain("<GlobalControlDock />");
  });

  it("gates chess audio and styles the control across themes", () => {
    const sounds = read("client/src/lib/sounds.ts");
    const css = read("client/src/index.css");
    expect(sounds).toContain("isSoundEnabled");
    expect(sounds).toContain("function withAudio");
    expect(sounds).toContain("playWin");
    expect(sounds).toContain("playLoss");
    expect(sounds).toContain("WIN_CELEBRATION");
    expect(sounds).toContain("LOSS_CELEBRATION");
    expect(css).toContain(".sound-dock");
    expect(css).toContain(".sound-toggle");
    expect(css).toContain(".dark .sound-toggle");
    expect(css).toContain(".optimal .sound-toggle");
  });
});
