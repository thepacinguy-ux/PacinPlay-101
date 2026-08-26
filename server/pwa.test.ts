import { describe, expect, it } from "vitest";
import fs from "fs";
import path from "path";

describe("PacinGame PWA and Offline Configuration", () => {
  it("includes the requested manifest.json with PacinGame branding and PNG icons", () => {
    const manifestPath = path.resolve(process.cwd(), "client/public/manifest.json");
    expect(fs.existsSync(manifestPath)).toBe(true);
    const content = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
    expect(content).toMatchObject({
      name: "PacinGame",
      short_name: "PacinGame",
      start_url: "/",
      display: "standalone",
      background_color: "#0f172a",
      theme_color: "#0f172a",
    });
    expect(content.icons).toEqual([
      expect.objectContaining({ sizes: "192x192", type: "image/png", purpose: "any maskable" }),
      expect.objectContaining({ sizes: "512x512", type: "image/png", purpose: "any maskable" }),
    ]);
  });

  it("keeps the legacy webmanifest aligned with the managed PNG icons", () => {
    const manifestPath = path.resolve(process.cwd(), "client/public/manifest.webmanifest");
    expect(fs.existsSync(manifestPath)).toBe(true);
    const content = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
    expect(content.name).toBe("PacinGame");
    expect(content.theme_color).toBe("#0f172a");
    expect(content.icons.every((icon: { type: string }) => icon.type === "image/png")).toBe(true);
  });

  it("includes the requested PacinGame head metadata", () => {
    const indexPath = path.resolve(process.cwd(), "client/index.html");
    const html = fs.readFileSync(indexPath, "utf-8");
    expect(html).toContain("<title>PacinGame - PacinGuy Productions</title>");
    expect(html).toContain('name="theme-color" content="#0f172a"');
    expect(html).toContain('rel="icon" type="image/png"');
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
