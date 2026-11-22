import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { duplicateGearCount, gearTotalValue, loadPacinGear, parsePacinGearList } from "../client/src/pages/PacinGear";

const root = new URL("../", import.meta.url);
const page = readFileSync(new URL("client/src/pages/PacinGear.tsx", root), "utf8");
const app = readFileSync(new URL("client/src/App.tsx", root), "utf8");
const hub = readFileSync(new URL("client/src/pages/PacinPlayHub.tsx", root), "utf8");
const constants = readFileSync(new URL("client/src/const.ts", root), "utf8");

describe("PacinGear local owner vault", () => {
  it("registers the route, managed logo, and hub module", () => {
    expect(app).toContain('path={"/gear"} component={PacinGear}');
    expect(hub).toContain('name: "PacinGear"');
    expect(hub).toContain('route: "/gear"');
    expect(constants).toContain("PACINGEAR_LOGO");
  });
  it("contains local-first inventory, customizable menus, filters, photos, drawing, PIN, and reports", () => {
    expect(page).toContain("pacingear_v4");
    expect(page).toContain("pacingear_v5");
    expect(page).toContain("pacingear_v6");
    expect(page).toContain("Search gear");
    expect(page).toContain("Local photos");
    expect(page).toContain("compressed for quota safety");
    expect(page).toContain("Free-draw sticky note");
    expect(page).toContain("pacingear-sticky-wrap");
    expect(page).toContain("setStickyTool");
    expect(page).toContain("PIN LOCKED");
    expect(page).toContain("Reports · Local Analytics");
    expect(page).toContain("Customize All Dropdowns");
    expect(page).toContain("purchaseDate");
    expect(page).toContain("warrantyDate");
    expect(page).toContain("Export CSV");
    expect(page).toContain("SAVE TO VAULT");
  });
  it("supports v5 all-list customization with local option images", () => {
    expect(page).toContain("Manage All Lists");
    expect(page).toContain("LIST_IMAGES_KEY");
    expect(page).toContain("importListImage");
    expect(page).toContain("removeListValue");
    expect(page).toContain("Advanced comma editor");
    expect(page).toContain("NAMES + IMAGES");
  });
  it("provides deterministic local vault helpers", () => {
    const records = [
      { id: "a", name: "Camera", model: "A", value: 100, qty: 2 },
      { id: "b", name: "Camera", model: "A", value: 50, qty: 1 },
    ] as any;
    expect(gearTotalValue(records)).toBe(250);
    expect(duplicateGearCount(records)).toBe(1);
    expect(loadPacinGear({ getItem: () => "[]" })).toEqual([]);
    expect(parsePacinGearList(" Garage, garage, Lab ", ["Fallback"])).toEqual(["Garage", "Lab"]);
    expect(parsePacinGearList("", ["Fallback"])).toEqual(["Fallback"]);
  });

  it("keeps the attachment's sticky drawing tool contract visible", () => {
    expect(page).toContain("undoSticky");
    expect(page).toContain("redoSticky");
    expect(page).toContain("pacingear-sticky-canvas fullscreen");
    expect(page).toContain("PHOTO_MAX_WIDTH = 400");
    expect(page).toContain("PHOTO_QUALITY = 0.6");
  });

  it("supports v6 list labels, reset defaults, direct editors, and image filters", () => {
    expect(page).toContain("LIST_TITLES_KEY");
    expect(page).toContain("LISTS_V6_KEY");
    expect(page).toContain("listTitles");
    expect(page).toContain("resetAllLists");
    expect(page).toContain("pacingear-filter-image");
    expect(page).toContain("Edit owners");
    expect(page).toContain("Edit conditions");
    expect(page).toContain("Edit locations");
    expect(page).toContain("Edit statuses");
    expect(page).toContain("EVERY DROPDOWN CUSTOMIZABLE");
    expect(page).toContain("EDIT ALL DROPDOWNS");
  });
});
