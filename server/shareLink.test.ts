import { describe, expect, it } from "vitest";
import { buildPacinPlaySharePayload } from "@shared/shareLink";

describe("PacinPlay share link", () => {
  it("builds a stable payload for another device", () => {
    expect(buildPacinPlaySharePayload("https://pacinplay.manus.space/")).toEqual({
      title: "PacinPlay Ecosystem",
      text: "Open PacinPlay on another device for offline-ready play.",
      url: "https://pacinplay.manus.space/",
    });
  });
});
