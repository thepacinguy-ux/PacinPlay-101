// PacinPlay — FINAL 10-bundle manager
// 69 slots · 68 unique modules · PacinDoodle cross-listed without double charge.
import { PACIN_BUNDLES } from "@shared/pacinBundleCatalogue";

export const BUNDLE_VERSION = "67-UNIQUE-68-SLOTS-10-BUNDLES-2026-11-07";
export const FREE_BASE_15_NEW = ["PacinBounce", "PacinDoodle", "PacinDrum", "PacinGrid", "PacinHockey", "PacinLeap", "PacinMemo", "PacinPatch", "PacinPeace", "PacinPong", "PacinPop", "PacinScribe", "PacinSolitaire", "PacinPets", "PacinTrack"] as const;
export const FREE_TWELVE_FINAL = [
  "PacinGleich",
  "PacinGrid",
  "PacinShade",
  "PacinPop",
  "PacinBounce",
  "PacinRally",
  "PacinPoint",
  "PacinSolitaire",
  "PacinMemo",
  "PacinScribe",
  "PacinDoodle",
  "PacinPatch",
] as const;
export const FREE_COUNT = FREE_TWELVE_FINAL.length;
/** Backwards-compatible name; the shared source of truth is FREE_TWELVE_FINAL. */
export const FREE_TEN_FINAL_V9 = FREE_TWELVE_FINAL;
export const QUICK_LAUNCH_FREE_BASE = ["Path", "Pets", "Track"] as const;

export const BUNDLES_DISPLAY_65 = [
  { id: "PacinKids", name: "PacinKids", age: "5-10", price: "BASE", count: 5 },
  { id: "PacinVanguard", name: "PacinVanguard", age: "11-17", price: "BASE", count: 6 },
  { id: "PacinPrime", name: "PacinPrime", age: "Grown Folks", price: "BASE", count: 6 },
  { id: "PacinFamily", name: "PacinFamily", age: "All Ages", price: "$7.99", count: 6 },
  { id: "PacinLearn", name: "PacinLearn", age: "5 to Grown Folks", price: "$8.99", count: 9 },
  { id: "PacinArcade", name: "PacinArcade", age: "8 to Grown Folks", price: "$7.99", count: 7 },
  { id: "PacinCalm", name: "PacinCalm", age: "10 to Grown Folks", price: "$5.99", count: 6 },
  { id: "PacinSports", name: "PacinSports", age: "8 to Grown Folks", price: "$6.99", count: 5 },
  { id: "PacinCreate", name: "PacinCreate / Workshop", age: "5 to Grown Folks", price: "$7.99", count: 12, isNew: true },
  { id: "PacinParty", name: "PacinParty", age: "All Ages", price: "$5.99", count: 6 },
  { id: "PacinUniverse", name: "All 68 Bundle", price: "$34.99", count: 68, savings: "$16.94" },
] as const;

export const BUNDLE_SEPARATE_TOTAL = "$51.93";
export const BUNDLE_ALL_TOTAL = "$34.99";
export const BUNDLE_PER_MODULE = "$0.52";

export function forceVaultRefresh() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("pacin_bundles");
  localStorage.removeItem("pacin_vault_cache");
  localStorage.setItem("pacin_bundle_version", BUNDLE_VERSION);
  if ("indexedDB" in window) void window.indexedDB.deleteDatabase("pacin-vault");
  if ("caches" in window) void window.caches.keys().then((keys) => Promise.all(keys.map((key) => window.caches.delete(key))));
}

export function ensureBundleVersion() {
  if (typeof window === "undefined") return false;
  const saved = localStorage.getItem("pacin_bundle_version");
  if (saved === BUNDLE_VERSION) return false;
  forceVaultRefresh();
  return true;
}

export { PACIN_BUNDLES };
