// PacinGame — 65-module bundle manager
// Pets is free, Sort is paid-only, and PacinTrack is always free.

export const BUNDLE_VERSION = "65-FINAL-PETS-FREE-SORT-PAID-2026-05-13";

export const FREE_BASE_15_NEW = [
  "PacinBounce", "PacinDoodle", "PacinDrum", "PacinGrid", "PacinHockey",
  "PacinLeap", "PacinMemo", "PacinPatch", "PacinPeace", "PacinPong",
  "PacinPop", "PacinScribe", "PacinSolitaire", "PacinPets", "PacinTrack",
] as const;

export const QUICK_LAUNCH_FREE_BASE = ["Path", "Pets", "Track"] as const;

export const BUNDLES_DISPLAY_65 = [
  { id: "PacinKids", name: "PacinKids", price: "$2.99", count: 6, oldCount: 5 },
  { id: "PacinVanguard", name: "PacinVanguard", price: "$3.99", count: 10, oldCount: 9 },
  { id: "PacinPrime", name: "PacinPrime", price: "$4.99", count: 8, oldCount: 8 },
  { id: "PacinFamily", name: "PacinFamily", price: "$3.99", count: 9, oldCount: 9 },
  { id: "PacinLearn", name: "PacinLearn", price: "$2.99", count: 8, oldCount: 8 },
  { id: "PacinArcade", name: "PacinArcade", price: "$2.49", count: 9, oldCount: 5 },
  { id: "PacinCalm", name: "PacinCalm", price: "$3.49", count: 11, oldCount: 12 },
  { id: "PacinCreate", name: "PacinCreate", price: "$4.49", count: 14, oldCount: 8 },
  { id: "PacinSports", name: "PacinSports", price: "$6.99", count: 11, oldCount: 4 },
  { id: "PacinParty", name: "PacinParty", price: "$2.99", count: 9, oldCount: 9 },
  { id: "PacinUniverse", name: "PacinUniverse", price: "$24.99", count: 65, oldCount: 62, launch: "$19.99" },
] as const;

export function forceVaultRefresh() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("pacin_bundles");
  localStorage.removeItem("pacin_vault_cache");
  localStorage.setItem("pacin_bundle_version", BUNDLE_VERSION);
  if ("indexedDB" in window) {
    void window.indexedDB.deleteDatabase("pacin-vault");
  }
  if ("caches" in window) {
    void window.caches.keys().then((keys) => Promise.all(keys.map((key) => window.caches.delete(key))));
  }
}

export function ensureBundleVersion() {
  if (typeof window === "undefined") return false;
  const saved = localStorage.getItem("pacin_bundle_version");
  if (saved === BUNDLE_VERSION) return false;
  forceVaultRefresh();
  return true;
}
