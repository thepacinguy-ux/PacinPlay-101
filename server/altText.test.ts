import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const EXPECTED_ALT = "PacinGuy Productions- PcinGame Universe";
const sourceRoot = new URL("../client/src/", import.meta.url);

function sourceFiles(directory: string): string[] {
  return readdirSync(directory).flatMap((entry) => {
    const path = join(directory, entry);
    return statSync(path).isDirectory() ? sourceFiles(path) : /\.(tsx|ts|html)$/.test(path) ? [path] : [];
  });
}

describe("global app image alt text", () => {
  it("uses the exact PacinGuy Productions / PcinGame Universe label for every JSX image", () => {
    const files = sourceFiles(sourceRoot.pathname);
    const violations: string[] = [];
    const staticAlt = /\balt\s*=\s*(["'])(.*?)\1/g;

    for (const file of files) {
      const source = readFileSync(file, "utf8");
      for (const match of source.matchAll(staticAlt)) {
        if (match[2] !== EXPECTED_ALT) violations.push(`${file}: ${match[0]}`);
      }
      if (/\balt\s*=\s*\{/.test(source)) violations.push(`${file}: dynamic alt attribute`);
    }

    expect(violations).toEqual([]);
  });
});
