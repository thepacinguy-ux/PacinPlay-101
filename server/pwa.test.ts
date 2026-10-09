import { describe, expect, it } from "vitest";
import fs from "fs";
import path from "path";

describe("PacinPortal PWA and Offline Configuration", () => {
  it("includes the requested PacinGuy v4.1 manifest branding and managed icons", () => {
    const manifestPath = path.resolve(process.cwd(), "client/public/manifest.json");
    expect(fs.existsSync(manifestPath)).toBe(true);
    const content = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
    expect(content).toMatchObject({
      name: "PacinGuy Universe - RyGon v4.1",
      short_name: "PacinGuy",
      start_url: "/?v=4.1-rygon-fix",
      display: "standalone",
      background_color: "#0a1f18",
      theme_color: "#143426",
    });
    expect(content.icons).toEqual([
      expect.objectContaining({ src: "/manus-storage/101867_23c4e8b0.jpg", type: "image/jpeg", purpose: "any maskable" }),
      expect.objectContaining({ src: "/manus-storage/101867_23c4e8b0.jpg", type: "image/jpeg", purpose: "any maskable" }),
    ]);
  });

  it("keeps the alternate webmanifest aligned with the local icon", () => {
    const manifestPath = path.resolve(process.cwd(), "client/public/manifest.webmanifest");
    expect(fs.existsSync(manifestPath)).toBe(true);
    const content = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
    expect(content.name).toBe("PacinGuy Universe - RyGon v4.1");
    expect(content.theme_color).toBe("#143426");
    expect(content.icons.every((icon: { src: string; type: string }) => icon.src === "/manus-storage/101867_23c4e8b0.jpg" && icon.type === "image/jpeg")).toBe(true);
  });

  it("includes the requested PacinPortal head metadata", () => {
    const indexPath = path.resolve(process.cwd(), "client/index.html");
    const html = fs.readFileSync(indexPath, "utf-8");
    expect(html).toContain("<title>PacinGuy Universe</title>");
    expect(html).toContain('name="theme-color" content="#0f172a"');
    expect(html).toContain('rel="icon" type="image/jpeg" href="/manus-storage/101867_23c4e8b0.jpg"');
    expect(html).toContain('rel="apple-touch-icon"');
    expect(html).toContain('rel="manifest" href="/manifest.json"');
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
