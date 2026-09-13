import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const hubSource = readFileSync(new URL("../client/src/pages/PacinGameHub.tsx", import.meta.url), "utf8");

describe("PacinGame Operator Hub main menu", () => {
  it("keeps one numbered catalogue entry for every active module", () => {
    const numbers = [...hubSource.matchAll(/number: (\d+)/g)].map((match) => Number(match[1]));
    expect(numbers).toHaveLength(24);
    expect([...new Set(numbers)].sort((a, b) => a - b)).toEqual(Array.from({ length: 24 }, (_, index) => index + 1));
  });

  it("organizes the catalogue into five sectors and preserves top-level utility routes", () => {
    expect(hubSource).toContain('id: "arcade"');
    expect(hubSource).toContain('id: "boardroom"');
    expect(hubSource).toContain('id: "brain"');
    expect(hubSource).not.toContain('id: "yard"');
    expect(hubSource).toContain('id: "cards"');
    expect(hubSource).toContain('id: "life"');
    const lifeBlock = hubSource.match(/id: "life"[\s\S]*?const allModules/)?.[0] ?? "";
    expect(lifeBlock).toContain('name: "PacinYard"');
    expect(lifeBlock).toContain('route: "/caribbean"');
    expect(hubSource).not.toContain('className="oracle-card"');
    expect(hubSource).not.toContain('className="progress-hub-card"');
    expect(hubSource).toContain('title="Open The Kinetic Oracle"');
    expect(hubSource).toContain('title="Open Kinetic Progress Report"');
  });

  it("keeps PacinCards in Card Table and the newest puzzle modules in the catalogue", () => {
    const cardsBlock = hubSource.match(/id: "cards"[\s\S]*?id: "life"/)?.[0] ?? "";
    expect(cardsBlock).toContain('name: "PacinCards"');
    expect(cardsBlock).toContain('route: "/cards"');
    const boardroomBlock = hubSource.match(/id: "boardroom"[\s\S]*?id: "brain"/)?.[0] ?? "";
    expect(boardroomBlock).toContain('name: "PacinConquest"');
    expect(boardroomBlock).toContain('route: "/conquest"');
    expect(hubSource).toContain('name: "PacinGraph"');
    expect(hubSource).toContain('route: "/pacingraph"');
    expect(hubSource).toContain('name: "PacinPuzzle: Cognitive Crypt"');
    expect(hubSource).toContain('route: "/puzzle"');
    expect(hubSource).toContain('name: "Pacin3"');
    expect(hubSource).toContain('route: "/pacin3"');
  });
});
