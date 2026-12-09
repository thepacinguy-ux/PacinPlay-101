import { describe, expect, it } from "vitest";
import { canAttachMedia, loadMemos, saveMemos } from "../client/src/pages/PacinMemo";
import { buildSpeechSegments, normalizeSpeechText } from "../client/src/components/ReadAloudControls";
import { readFileSync } from "node:fs";

const hubSource = readFileSync(new URL("../client/src/pages/PacinPlayHub.tsx", import.meta.url), "utf8");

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

  it("keeps list mode, item order, and checklist state across save and reload", () => {
    let value = "";
    const storage = { getItem: () => value || null, setItem: (_key: string, next: string) => { value = next; } };
    const memo = { id: "memo-list", title: "Tasks", content: "", updatedAt: 2, listMode: "checklist" as const, listItems: [{ id: "a", text: "Pack charger", checked: true }, { id: "b", text: "Leave home", checked: false }] };
    expect(saveMemos(storage, [memo])).toBe(true);
    expect(loadMemos(storage)[0]).toMatchObject({ listMode: "checklist", listItems: [{ text: "Pack charger", checked: true }, { text: "Leave home", checked: false }] });
  });

  it("gates rich media to Silver and Gold while keeping core capture free", () => {
    expect(canAttachMedia("free")).toBe(false);
    expect(canAttachMedia("silver")).toBe(true);
    expect(canAttachMedia("gold")).toBe(true);
  });

  it("normalizes markup and preserves complete numbered/checklist speech segments", () => {
    const normalized = normalizeSpeechText("<strong>Title</strong><br>☑ Pack charger\n2. Leave home");
    expect(normalized).toContain("Title");
    expect(normalized).not.toContain("<strong>");
    expect(buildSpeechSegments("☑ Pack charger\n2. Leave home")).toEqual(["Check, Pack charger", "2. Leave home"]);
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
