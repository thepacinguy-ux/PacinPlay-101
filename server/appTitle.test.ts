import { describe, expect, it } from "vitest";

describe("PaciChess application title", () => {
  it("exposes the configured title for the application shell", () => {
    expect(process.env.VITE_APP_TITLE).toBe("PaciChess");
  });
});

