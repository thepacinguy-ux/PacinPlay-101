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
  it("contains no legacy supernatural branding terms in app source or manifest copy", () => {
    const content = sourcePaths.flatMap(collectFiles).join("\n").toLowerCase();
    expect(content).not.toContain(forbidden);
    expect(content).not.toContain(forbidden + "y");
  });
});
