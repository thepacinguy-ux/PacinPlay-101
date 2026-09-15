import { describe, expect, it } from "vitest";
import { canAttachMedia, loadMemos, saveMemos } from "../client/src/pages/PacinMemo";
import { readFileSync } from "node:fs";

const hubSource = readFileSync(new URL("../client/src/pages/PacinGameHub.tsx", import.meta.url), "utf8");

describe("PacinMemo local-first contracts", () => {
  it("loads valid memo arrays and safely handles empty or malformed storage", () => {
    const empty = { getItem: () => null };
    const malformed = { getItem: () => "not-json" };
    const valid = { getItem: () => JSON.stringify([{ id: "memo-1", title: "Plan", content: "Capture", updatedAt: 1 }]) };
    expect(loadMemos(empty)).toEqual([]);
    expect(loadMemos(malformed)).toEqual([]);
    expect(loadMemos(valid)).toHaveLength(1);
  });

  it("persists serialized memos without requiring a backend", () => {
    let value = "";
    const storage = { setItem: (_key: string, next: string) => { value = next; } };
    expect(saveMemos(storage, [{ id: "memo-1", title: "Plan", content: "Capture", updatedAt: 1 }])).toBe(true);
    expect(JSON.parse(value)[0].title).toBe("Plan");
  });

  it("gates rich media to Silver and Gold while keeping core capture free", () => {
    expect(canAttachMedia("free")).toBe(false);
    expect(canAttachMedia("silver")).toBe(true);
    expect(canAttachMedia("gold")).toBe(true);
  });
});

describe("PacinMemo hub integration", () => {
  it("exposes the canonical Life & Wellness route and artwork", () => {
    const lifeBlock = hubSource.match(/id: "life"[\s\S]*?const allModules/)?.[0] ?? "";
    expect(lifeBlock).toContain('name: "PacinMemo"');
    expect(lifeBlock).toContain('route: "/memo"');
    expect(lifeBlock).toContain("PACINMEMO_LOGO");
  });
});
