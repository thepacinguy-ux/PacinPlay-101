import { describe, expect, it } from "vitest";
import fs from "fs";
import path from "path";

describe("PacinGame PWA and Offline Configuration", () => {
  it("includes manifest.webmanifest with correct ecosystem name and icons", () => {
    const manifestPath = path.resolve(process.cwd(), "client/public/manifest.webmanifest");
    expect(fs.existsSync(manifestPath)).toBe(true);
    const content = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
    expect(content.name).toContain("PacinGame");
    expect(content.display).toBe("standalone");
    expect(content.icons.length).toBeGreaterThan(0);
  });

  it("includes sw.js service worker script in public directory", () => {
    const swPath = path.resolve(process.cwd(), "client/public/sw.js");
    expect(fs.existsSync(swPath)).toBe(true);
    const code = fs.readFileSync(swPath, "utf-8");
    expect(code).toContain("install");
    expect(code).toContain("activate");
    expect(code).toContain("fetch");
  });
});
