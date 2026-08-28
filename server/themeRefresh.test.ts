import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const appSource = readFileSync(new URL("../client/src/App.tsx", import.meta.url), "utf8");
const hubSource = readFileSync(new URL("../client/src/pages/PacinGameHub.tsx", import.meta.url), "utf8");
const themeSource = readFileSync(new URL("../client/src/contexts/ThemeContext.tsx", import.meta.url), "utf8");
const styles = readFileSync(new URL("../client/src/index.css", import.meta.url), "utf8");

describe("Bright default theme and app refresh controls", () => {
  it("keeps bright mode as the default while enabling persisted switching", () => {
    expect(appSource).toContain('defaultTheme="light"');
    expect(appSource).toContain("switchable");
    expect(themeSource).toContain('localStorage.getItem("theme")');
    expect(themeSource).toContain('root.classList.toggle("dark", theme === "dark")');
    expect(themeSource).toContain('root.classList.toggle("optimal", theme === "optimal")');
    expect(themeSource).toContain('body.classList.toggle("theme-dark", theme === "dark")');
    expect(themeSource).toContain('body.classList.toggle("theme-white", theme === "light")');
    expect(themeSource).toContain('body.classList.toggle("theme-optimal", theme === "optimal")');
    expect(themeSource).toContain('localStorage.setItem("pacin_theme", theme)');
  });

  it("exposes a safe service-worker-aware Refresh App action on the home hub", () => {
    expect(hubSource).toContain("const refreshApp = async () =>");
    expect(hubSource).toContain("getRegistrations");
    expect(hubSource).toContain("registration.update()");
    expect(hubSource).toContain("Refresh App");
    expect(hubSource).toContain('setTheme?.("light")');
    expect(hubSource).toContain('setTheme?.("dark")');
    expect(hubSource).toContain('setTheme?.("optimal")');
  });

  it("defines bright defaults for shared module shells", () => {
    expect(styles).toContain("html:not(.dark) .mini-game-shell");
    expect(styles).toContain("html.dark .mini-game-shell");
    expect(styles).toContain("html.dark body");
  });
});
