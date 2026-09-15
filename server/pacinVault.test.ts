import { describe, expect, it } from "vitest";
import { calculateVaultStrength, decryptVault, encryptVault, generateVaultPassword, validateVaultItems, vaultHealth, vaultLimits, type VaultItem } from "@shared/pacinVault";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const item: VaultItem = { id: "one", type: "password", title: "Example", username: "operator", content: "Navy!Orange!42", strength: calculateVaultStrength("Navy!Orange!42"), updatedAt: Date.now() };

describe("PacinVault", () => {
  it("encrypts and decrypts entries with a master PIN", async () => {
    const serialized = await encryptVault([item], "correct-horse");
    expect(serialized).toContain("AES-GCM-256-PBKDF2-SHA-256");
    await expect(decryptVault(serialized, "correct-horse")).resolves.toEqual([item]);
  });

  it("rejects a wrong PIN and malformed payload", async () => {
    const serialized = await encryptVault([item], "correct-horse");
    await expect(decryptVault(serialized, "wrong-pin")).rejects.toThrow();
    await expect(decryptVault("not-json", "correct-horse")).rejects.toThrow();
  });

  it("generates bounded passwords and scores strength", () => {
    const password = generateVaultPassword({ length: 24, upper: true, lower: true, numbers: true, symbols: true });
    expect(password).toHaveLength(24);
    expect(calculateVaultStrength(password)).toBeGreaterThanOrEqual(70);
    expect(vaultLimits("free").maxGenLength).toBe(12);
    expect(vaultLimits("gold").maxGenLength).toBe(64);
  });

  it("sanitizes invalid stored entries and reports local health metrics", () => {
    expect(validateVaultItems([item, { bad: true }, null])).toEqual([item]);
    const old = { ...item, id: "old", updatedAt: Date.now() - 100 * 24 * 60 * 60 * 1000 };
    const duplicate = { ...item, id: "duplicate" };
    expect(vaultHealth([item, old, duplicate])).toMatchObject({ total: 3, old: 1, duplicates: 2 });
  });

  it("exposes the canonical Brain & Puzzle hub and route contract", () => {
    const hub = readFileSync(resolve(process.cwd(), "client/src/pages/PacinGameHub.tsx"), "utf8");
    const app = readFileSync(resolve(process.cwd(), "client/src/App.tsx"), "utf8");
    const engine = readFileSync(resolve(process.cwd(), "shared/pacinVault.ts"), "utf8");
    expect(hub).toContain('name: "PacinVault"');
    expect(hub).toContain('route: "/vault"');
    expect(app).toContain('path={"/vault"}');
    expect(engine).toContain("AES-GCM-256-PBKDF2-SHA-256");
  });
});
