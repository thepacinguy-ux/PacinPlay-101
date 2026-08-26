import { describe, expect, it } from "vitest";
import { buildPacinGameSharePayload } from "@shared/shareLink";

describe("PacinGame share link", () => {
  it("builds a stable payload for another device", () => {
    expect(buildPacinGameSharePayload("https://turnchess-4hwcv8a4.manus.space/")).toEqual({
      title: "PacinGame Ecosystem",
      text: "Open PacinGame on another device for offline-ready play.",
      url: "https://turnchess-4hwcv8a4.manus.space/",
    });
  });
});
