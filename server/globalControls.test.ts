import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const app = readFileSync(new URL("../client/src/App.tsx", import.meta.url), "utf8");
const dock = readFileSync(new URL("../client/src/components/GlobalControlDock.tsx", import.meta.url), "utf8");
const css = readFileSync(new URL("../client/src/index.css", import.meta.url), "utf8");

describe("global consolidated controls", () => {
  it("mounts one master dock at the app root instead of duplicate floating docks", () => {
    expect(app).toContain('import GlobalControlDock from "./components/GlobalControlDock"');
    expect(app).toContain("<GlobalControlDock />");
    expect(app).not.toContain("<ThemeDock />");
    expect(app).not.toContain("<SoundDock />");
    expect(app).not.toContain("<QuitToMenuDock />");
  });

  it("provides draggable, persisted, accessible sound, haptics, theme, and quit controls", () => {
    expect(dock).toContain('id="pGlobalFab"');
    expect(dock).toContain('id="pGlobalMenu"');
    expect(dock).toContain("pacin_global_control_position");
    expect(dock).toContain("setPointerCapture");
    expect(dock).toContain("releasePointerCapture");
    expect(dock).toContain("useSound");
    expect(dock).toContain("useHaptics");
    expect(dock).toContain("useTheme");
    expect(dock).toContain('navigate("/")');
    expect(dock).toContain('data-no-haptics="true"');
    expect(dock).toContain("const EDGE = 0");
  });

  it("contains the supplied PacinPlay global visual language and reduced-motion fallback", () => {
    expect(css).toContain(".p-global-fab");
    expect(css).toContain(".p-global-menu");
    expect(css).toContain("#2dd4cf");
    expect(css).toContain("#ff8c42");
    expect(css).toContain("prefers-reduced-motion:reduce");
  });

  it("keeps the PacinARK presentation hub-only instead of scanning and mutating module DOM", () => {
    expect(app).toContain("<BottomMarquee />");
    expect(app).not.toContain("nukePacinArkBanner");
    expect(app).not.toContain("setInterval(()=>{nukePacinArkBanner");
  });

  it("keeps one fixed top production banner with safe page spacing", () => {
    const marquee = readFileSync(new URL("../client/src/components/BottomMarquee.tsx", import.meta.url), "utf8");
    expect(marquee).toContain('id="thinBottomMarquee"');
    expect(marquee).toContain("BROUGHT TO YOU BY THE CREATIVE MINDS AT PACINGUY PRODUCTIONS");
    expect(marquee).not.toContain("setInterval");
    expect(css).toContain("top: 0;");
    expect(css).toContain("height: 24px;");
    expect(css).toContain("border-bottom: 2px solid #ff8c42;");
    expect(css).toContain("padding-top: 24px;");
    expect(css).toContain("padding-bottom: 0;");
  });
});

export { clampPosition } from "../client/src/components/GlobalControlDock";
