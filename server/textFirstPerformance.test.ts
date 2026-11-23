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
