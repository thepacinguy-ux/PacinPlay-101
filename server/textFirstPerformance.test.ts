import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const root = new URL("..", import.meta.url);
const shell = readFileSync(new URL("client/src/pages/PacinPlayShellV4.tsx", root), "utf8");
const thumbnail = readFileSync(new URL("client/src/components/LazyModuleThumbnail.tsx", root), "utf8");
const sw = readFileSync(new URL("client/public/sw.js", root), "utf8");
const catalogue = readFileSync(new URL("client/src/data/pacinPlayShellCatalogue.ts", root), "utf8");

describe("Hybrid 1-Tap text-first loading", () => {
  it("renders module names independently of artwork and uses one shared lazy thumbnail", () => {
    expect(shell).toContain("LazyModuleThumbnail");
    expect(shell).toContain("<b>{module.name}</b>");
    expect(shell).toContain("function DashboardTextFirstList");
    expect(shell).toContain('className="shell-dashboard-list-row"');
    expect(shell).toContain("function DashboardTextFirstRow");
    expect(shell).toContain("onPreview(module)");
    expect(shell).toContain("}, 400);");
    expect(shell).toContain("function DashboardPreviewSheet");
    expect(shell).toContain("PLAY {module.name} →");
    expect(shell).toContain("What It Is");
    expect(shell).toContain("How To Play");
    expect(shell).toContain("shell-dashboard-preview-art");
    expect(shell).toContain('placeholder="Search modules..."');
    expect(shell).toContain('className="shell-dashboard-filter-pills"');
    expect(shell).toContain('No favorites yet. Long-press a module for preview, then tap ♡');
    expect(shell).toContain('♡ Favorite');
    expect(shell).toContain('♥ Favorited');
    expect(shell).toContain("Tap a module to open it - Long-press for preview");
    expect(shell).not.toContain("Long-press to add to favorites");
    const orderedIds = [
      "pacin-chess",
      "pacin-doodle",
      "pacin-grid",
      "pacin-kub",
      "pacin-leap",
      "pacin-pop",
      "pacin-riposte",
      "pacin-roots",
      "pacin-scribe",
      "pacin-solitaire",
      "pacin-track",
    ];
    let previousIndex = -1;
    for (const id of orderedIds) {
      const index = shell.indexOf(`"${id}"`);
      expect(index).toBeGreaterThan(previousIndex);
      previousIndex = index;
    }
    expect(thumbnail).toContain('loading="lazy"');
    expect(thumbnail).toContain('decoding="async"');
    expect(thumbnail).toContain("IntersectionObserver");
    expect(thumbnail).toContain("is-loaded");
    expect(shell).not.toContain("Promise.allSettled(");
    expect(shell).not.toContain("preloadShellImage");
  });

  it("uses WebP artwork URLs in the active shell catalogue", () => {
    expect(catalogue).not.toMatch(/\/manus-storage\/[^"']+\.(?:jpg|jpeg|png)/i);
    expect(catalogue).toContain(".webp");
  });

  it("keeps thumbnail caching bounded and cache-first on device", () => {
    expect(sw).toContain('const THUMBNAIL_CACHE_NAME = "pacinplay-thumbnails-v1"');
    expect(sw).toContain("const MAX_THUMBNAILS = 100");
    expect(sw).toContain("cache.match(request)");
    expect(sw).toContain('pathname.endsWith(".webp")');
  });
});
