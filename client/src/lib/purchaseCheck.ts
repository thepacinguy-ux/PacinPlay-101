import { MONETIZATION_CONFIG } from "@/config/monetization";
import { checkAndGrantEarlyAdopter, ensureUniverseOwned, isEarlyAdopterForever } from "@/lib/earlyAdopter";

export function initApp() {
  checkAndGrantEarlyAdopter();
  if (isEarlyAdopterForever()) ensureUniverseOwned();
  if (localStorage.getItem("pacin_bundle_version") !== MONETIZATION_CONFIG.VERSION) {
    localStorage.setItem("pacin_bundle_version", MONETIZATION_CONFIG.VERSION);
    localStorage.removeItem("pacin_bundles");
    localStorage.removeItem("pacin_vault_cache");
    if ("caches" in window) {
      void window.caches.keys().then((keys) => Promise.all(keys.map((key) => window.caches.delete(key))));
    }
  }
}

export function isModuleUnlocked() {
  if (MONETIZATION_CONFIG.FREE_LAUNCH_MODE) return true;
  if (isEarlyAdopterForever()) return true;
  const owned = JSON.parse(localStorage.getItem("pacin_bundles_owned") || "[]") as unknown;
  return Array.isArray(owned) && owned.includes("PacinUniverse");
}

export function shouldShowPaywall() {
  return !MONETIZATION_CONFIG.FREE_LAUNCH_MODE && !isEarlyAdopterForever();
}
