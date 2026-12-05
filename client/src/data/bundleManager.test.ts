import { describe, expect, it } from "vitest";
import { FREE_COUNT, FREE_TWELVE_FINAL } from "./bundleManager";

describe("PacinPlay Free 12", () => {
  it("preserves the approved membership and order", () => {
    expect(FREE_COUNT).toBe(12);
    expect(FREE_TWELVE_FINAL).toEqual([
      "PacinGleich",
      "PacinGrid",
      "PacinChess",
      "PacinPop",
      "PacinBounce",
      "PacinRally",
      "PacinPoint",
      "PacinSolitaire",
      "PacinMemo",
      "PacinScribe",
      "PacinDoodle",
      "PacinPatch",
    ]);
  });
});
