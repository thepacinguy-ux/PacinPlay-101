import { describe, expect, it } from "vitest";

describe("PacinGuy Universe application title", () => {
  it("exposes the configured title for the application shell", () => {
    expect(process.env.VITE_APP_TITLE).toBe("PacinGuy Universe");
  });
});
