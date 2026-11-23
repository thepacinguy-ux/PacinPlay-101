import { describe, expect, it } from "vitest";
import fs from "fs";
import path from "path";

describe("PacinPlay PWA and Offline Configuration", () => {
  it("includes the requested PacinPlay manifest branding and managed icons", () => {
    const manifestPath = path.resolve(process.cwd(), "client/public/manifest.json");
    expect(fs.existsSync(manifestPath)).toBe(true);
    const content = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
    expect(content).toMatchObject({
      name: "PacinPlay",
      short_name: "PacinPlay",
      start_url: "/",
      display: "standalone",
      background_color: "#000000",
      theme_color: "#000000",
    });
    expect(content.icons).toEqual([
      expect.objectContaining({ src: "/icon-192x192.png", type: "image/png", purpose: "any" }),
      expect.objectContaining({ src: "/icon-512x512.png", type: "image/png", purpose: "any" }),
      expect.objectContaining({ src: "/maskable-icon-512x512.png", type: "image/png", purpose: "maskable" }),
    ]);
  });

  it("keeps the alternate webmanifest aligned with the local icon", () => {
    const manifestPath = path.resolve(process.cwd(), "client/public/manifest.webmanifest");
    expect(fs.existsSync(manifestPath)).toBe(true);
    const content = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
    expect(content.name).toBe("PacinPlay");
    expect(content.start_url).toBe("/");
    expect(content.theme_color).toBe("#000000");
    expect(content.icons.map((icon: { src: string }) => icon.src)).toEqual([
      "/icon-192x192.png", "/icon-512x512.png", "/maskable-icon-512x512.png",
    ]);
  });

  it("includes the requested PacinPlay head metadata", () => {
    const indexPath = path.resolve(process.cwd(), "client/index.html");
    const html = fs.readFileSync(indexPath, "utf-8");
    expect(html).toContain("<title>PacinPlay</title>");
    expect(html).toContain('name="theme-color" content="#000000"');
    expect(html).toContain('rel="icon" type="image/x-icon" href="/favicon.ico"');
    expect(html).toContain('rel="apple-touch-icon" href="/apple-touch-icon.png"');
    expect(html).toContain('rel="manifest" href="/manifest.json"');
    expect(html).toContain('id="pacin-splash"');
    expect(html).toContain('/pacinplay-icon.png');
  });

  it("includes sw.js service worker script in public directory", () => {
    const swPath = path.resolve(process.cwd(), "client/public/sw.js");
    expect(fs.existsSync(swPath)).toBe(true);
    const code = fs.readFileSync(swPath, "utf-8");
    expect(code).toContain("install");
    expect(code).toContain("activate");
    expect(code).toContain("fetch");
    expect(code).toContain('pacinplay-kinetic-cache-v6');
    expect(code).toContain('pacinplay-thumbnails-v1');
    expect(code).toContain('MAX_THUMBNAILS');
    expect(code).toContain('CACHE_URLS');
  });
});
