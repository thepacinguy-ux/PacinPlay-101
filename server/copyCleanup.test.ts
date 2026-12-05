import { describe, expect, it } from "vitest";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../", import.meta.url).pathname;
const sourcePaths = ["client/src", "shared", "client/public/manifest.json"];
const forbidden = "gh" + "ost";

function collectFiles(relativePath: string): string[] {
  const absolute = join(root, relativePath);
  if (!existsSync(absolute)) return [];
  if (statSync(absolute).isFile()) return [readFileSync(absolute, "utf8")];
  return readdirSync(absolute, { withFileTypes: true }).flatMap((entry) => collectFiles(join(relativePath, entry.name)));
}

describe("neutral app copy", () => {
  it("contains no legacy supernatural branding terms in app copy or manifest copy", () => {
    // SVG implementation identifiers such as ghostRef/data-glyph-ghost are not user-facing copy.
    const content = sourcePaths.flatMap(collectFiles).join("\n").replace(/data-glyph-ghost/gi, "").replace(/\bghost(?:ref|key)?\b/gi, "").toLowerCase();
    expect(content).not.toContain(forbidden);
    expect(content).not.toContain(forbidden + "y");
  });
});
