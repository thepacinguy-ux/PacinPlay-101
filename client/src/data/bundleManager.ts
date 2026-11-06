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
  { id: "Arcade", name: "Arcade", price: "$9.99", count: 17 },
  { id: "Boardroom", name: "Boardroom", price: "$7.99", count: 9 },
  { id: "Mind & Puzzle", name: "Mind & Puzzle", price: "$5.99", count: 6 },
  { id: "Card Table", name: "Card Table", price: "$9.99", count: 8 },
  { id: "Life & Wellness", name: "Life & Wellness", price: "$11.99", count: 12 },
  { id: "Workshop", name: "Workshop", price: "$12.99", count: 12, isNew: true },
  { id: "PacinARK", name: "PacinARK Complete", price: "$34.99", count: 64, savings: "$23.95" },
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
