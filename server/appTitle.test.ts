import { describe, expect, it } from "vitest";

describe("PacingChess application title", () => {
  it("exposes the configured title for the application shell", () => {
    expect(["PacingChess", "PacinGame"]).toContain(process.env.VITE_APP_TITLE);
  });
});

