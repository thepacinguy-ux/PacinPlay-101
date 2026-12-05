import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const read = (file: string) => readFileSync(resolve(root, file), "utf8");

describe("PacinPlay revamp regression guards", () => {
  it("keeps legacy and storyboard Production saves plus all requested exports", () => {
    const source = read("client/src/pages/PacinProduction.tsx");
    expect(source).toContain("pacin_production_paper_v1");
    expect(source).toContain("pacin_production_projects_v1");
    expect(source).toContain('exportPage("pdf", true)');
    expect(source).toContain('exportPage("png")');
    expect(source).toContain('exportPage("jpeg")');
    expect(source).toContain("canvas.toBlob");
    expect(source).not.toContain("new Blob([win.document.documentElement.outerHTML]");
    for (const template of ["Blank", "2-panel", "4-panel", "6-panel", "8-panel"]) {
      expect(source).toContain(template);
    }
  });

  it("keeps Memo categories and the shared text toolbar wired", () => {
    const memo = read("client/src/pages/PacinMemo.tsx");
    const toolbar = read("client/src/components/TextToolbar.tsx");
    const production = read("client/src/pages/PacinProduction.tsx");
    for (const category of ["All", "Personal", "Work", "Ideas", "To-Do"]) {
      expect(memo).toContain(category);
    }
    expect(memo).toContain("pacingMemoCategories");
    expect(memo).toContain("+ Custom Category");
    for (const action of ["Select All", "Copy All", "Paste", "Cut", "Undo", "Redo", "Clear"]) {
      expect(toolbar).toContain(action);
    }
    expect(production).toContain("<TextToolbar");
    expect(read("client/src/components/LargeTextBox.tsx")).toContain("TextToolbar");
  });

  it("preserves the exact Free 12 policy", () => {
    const source = read("client/src/data/bundleManager.ts");
    const expected = [
      "PacinGleich", "PacinGrid", "PacinChess", "PacinPop", "PacinTrack",
      "PacinRally", "PacinPoint", "PacinSolitaire", "PacinMemo", "PacinScribe",
      "PacinDoodle", "PacinPatch",
    ];
    const list = source.match(/export const FREE_TWELVE_FINAL = \[([\s\S]*?)\] as const;/)?.[1] ?? "";
    expect(list).toBeTruthy();
    expect(expected.every((id) => list.includes(`"${id}"`))).toBe(true);
    expect(list).not.toContain("PacinBounce");
  });
});
