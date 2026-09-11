import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const hubSource = readFileSync(new URL("../client/src/pages/PacinGameHub.tsx", import.meta.url), "utf8");

describe("PacinGame Operator Hub main menu", () => {
  it("keeps one numbered catalogue entry for every active module", () => {
    const numbers = [...hubSource.matchAll(/number: (\d+)/g)].map((match) => Number(match[1]));
    expect(numbers).toHaveLength(21);
    expect([...new Set(numbers)].sort((a, b) => a - b)).toEqual(Array.from({ length: 21 }, (_, index) => index + 1));
  });

  it("organizes the catalogue into six sectors and preserves top-level utility routes", () => {
    expect(hubSource).toContain('id: "arcade"');
    expect(hubSource).toContain('id: "boardroom"');
    expect(hubSource).toContain('id: "brain"');
    expect(hubSource).toContain('id: "yard"');
    expect(hubSource).toContain('id: "cards"');
    expect(hubSource).toContain('id: "life"');
    const yardBlock = hubSource.match(/id: "yard"[\s\S]*?id: "cards"/)?.[0] ?? "";
    const lifeBlock = hubSource.match(/id: "life"[\s\S]*?const allModules/)?.[0] ?? "";
    expect(yardBlock).toContain("modules: []");
    expect(lifeBlock).toContain('name: "PacinYard"');
    expect(lifeBlock).toContain('route: "/caribbean"');
    expect(hubSource).not.toContain('className="oracle-card"');
    expect(hubSource).not.toContain('className="progress-hub-card"');
    expect(hubSource).toContain('title="Open The Kinetic Oracle"');
    expect(hubSource).toContain('title="Open Kinetic Progress Report"');
  });

  it("keeps the newest puzzle modules and their routes in the catalogue", () => {
    expect(hubSource).toContain('name: "PacinPuzzle: Cognitive Crypt"');
    expect(hubSource).toContain('route: "/puzzle"');
    expect(hubSource).toContain('name: "Pacin3"');
    expect(hubSource).toContain('route: "/pacin3"');
  });
});
