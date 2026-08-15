import { describe, expect, it } from "vitest";
import { legacyPaciStorageKey, pacingStorageKey, readPacingStorage, writePacingStorage } from "../shared/storage";

function createMemoryStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
    values,
  };
}

describe("PacingChess storage namespaces", () => {
  it("writes new values under pacingchess and removes legacy values", () => {
    const storage = createMemoryStorage();
    storage.setItem(legacyPaciStorageKey("offline:practice"), "legacy");

    writePacingStorage(storage, "offline:practice", "current");

    expect(storage.getItem(pacingStorageKey("offline:practice"))).toBe("current");
    expect(storage.getItem(legacyPaciStorageKey("offline:practice"))).toBeNull();
  });

  it("migrates an existing legacy value when it is first read", () => {
    const storage = createMemoryStorage();
    storage.setItem(legacyPaciStorageKey("ai:ROOM:seat"), "token");

    expect(readPacingStorage(storage, "ai:ROOM:seat")).toBe("token");
    expect(storage.getItem(pacingStorageKey("ai:ROOM:seat"))).toBe("token");
    expect(storage.getItem(legacyPaciStorageKey("ai:ROOM:seat"))).toBeNull();
  });
});
