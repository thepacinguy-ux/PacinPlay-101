import { describe, expect, it } from "vitest";
import catalog from "@/data/pacin_catalog_v12_6.json";
import {
  FREE_12,
  MODULE_COUNT,
  PAID_MODULE_COUNT,
  buy,
  claimPacinKids,
  getAccessible,
  isStoreActive,
  subscribe,
} from "@/lib/pacin_v12_6_candidate";

describe("PacinArk v12.6 inactive candidate", () => {
  it("uses the recalculated 71/12/59 counts and repository IDs", () => {
    expect(MODULE_COUNT).toBe(71);
    expect(PAID_MODULE_COUNT).toBe(59);
    expect(catalog.totalModuleCount).toBe(71);
    expect(catalog.paidModuleCount).toBe(59);
    expect(FREE_12).toHaveLength(12);
    expect(FREE_12).toEqual(expect.arrayContaining(["pacin-pop", "pacin-chess", "pacin-grid", "pacin-track"]));
    expect(catalog.modules).toHaveLength(71);
    expect(catalog.modules.every((module) => !["pop", "chess", "grid", "vanguard", "blitz"].includes(module.id))).toBe(true);
    expect(catalog.modules.find((module) => module.id === "pacin-domino")).toMatchObject({ name: "PacinDomino", category: "Boardroom", isFree: false });
  });

  it("keeps category and bundle recalculations explicit", () => {
    expect(catalog.categoryReverification.categorySumUSD).toBe(59.94);
    expect(catalog.bundleReverification.bundleSumUSD).toBe(69.91);
    expect(catalog.pricing.individualSumUSD).toBe(115.42);
    expect(catalog.complete.savings).toEqual({ vsCategories: "$19.95", vsBundles: "$29.92", vsIndividual: "$75.43" });
    const partyHub = catalog.modules.find((module) => module.id === "PacinPartyHub");
    const party = catalog.modules.find((module) => module.name === "PacinParty");
    expect(partyHub?.category).toBe("Card Table");
    expect(partyHub?.bundlesFinal).toEqual(["pacin_create"]);
    expect(party?.id).toBe("pacin-party");
    expect(catalog.bundles.find((bundle) => bundle.id === "pacin_party")?.paidNames).not.toContain("PacinPartyHub");
  });

  it("keeps the launch gate inactive and all operations preview-only", () => {
    expect(isStoreActive()).toBe(false);
    expect(buy({})).toEqual({ preview: true, message: "Preview Only - Coming Soon" });
    expect(subscribe({})).toEqual({ preview: true, message: "Preview Only - Coming Soon" });
    expect(claimPacinKids()).toEqual({ preview: true, demo: true, realEntitlement: false, message: "Preview Only - Demo, No Real Entitlement" });
    const accessible = getAccessible({ permanentlyUnlocked: [], claimedPacinKids: [], activeSubscription: false });
    expect(accessible.size).toBe(12);
    expect(accessible.has("pacin-pop")).toBe(true);
    expect(accessible.has("pacin-tune")).toBe(false);
  });
});
