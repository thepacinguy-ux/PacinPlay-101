import { MONETIZATION_CONFIG } from "@/config/monetization";

export interface EarlyAdopterRecord {
  isEarlyAdopter: boolean;
  grantedAt: string;
  deviceId: string;
  bundleGranted: string;
  version: string;
}

function getDeviceId(): string {
  const existing = localStorage.getItem("pacin_device_id");
  if (existing) return existing;
  const id = `dev_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
  localStorage.setItem("pacin_device_id", id);
  return id;
}

export function ensureUniverseOwned() {
  const owned = JSON.parse(localStorage.getItem("pacin_bundles_owned") || "[]") as unknown;
  const list = Array.isArray(owned) ? owned.filter((value): value is string => typeof value === "string") : [];
  if (!list.includes("PacinUniverse")) {
    list.push("PacinUniverse");
    localStorage.setItem("pacin_bundles_owned", JSON.stringify(list));
  }
}

export function checkAndGrantEarlyAdopter(): EarlyAdopterRecord {
  const existing = localStorage.getItem("pacin_early_adopter");
  if (existing) {
    try {
      const record = JSON.parse(existing) as EarlyAdopterRecord;
      ensureUniverseOwned();
      return record;
    } catch {
      localStorage.removeItem("pacin_early_adopter");
    }
  }
  const isEarlyAdopter = MONETIZATION_CONFIG.FREE_LAUNCH_MODE;
  const record: EarlyAdopterRecord = {
    isEarlyAdopter,
    grantedAt: new Date().toISOString(),
    deviceId: getDeviceId(),
    bundleGranted: isEarlyAdopter ? MONETIZATION_CONFIG.EARLY_ADOPTER_BUNDLE : "",
    version: MONETIZATION_CONFIG.VERSION,
  };
  localStorage.setItem("pacin_early_adopter", JSON.stringify(record));
  if (isEarlyAdopter) {
    localStorage.setItem("pacin_early_adopter_backup", JSON.stringify(record));
    localStorage.setItem("pacin_granted_forever", "true");
    localStorage.setItem("pacin_install_date", record.grantedAt);
    ensureUniverseOwned();
  }
  return record;
}

export function isEarlyAdopterForever(): boolean {
  if (localStorage.getItem("pacin_granted_forever") === "true") return true;
  for (const key of ["pacin_early_adopter", "pacin_early_adopter_backup"]) {
    const raw = localStorage.getItem(key);
    if (!raw) continue;
    try {
      if ((JSON.parse(raw) as EarlyAdopterRecord).isEarlyAdopter) {
        if (key.endsWith("backup")) localStorage.setItem("pacin_early_adopter", raw);
        return true;
      }
    } catch {
      // Ignore malformed local records and continue checking fallbacks.
    }
  }
  const installDate = localStorage.getItem("pacin_install_date");
  return Boolean(installDate && new Date(installDate) < new Date(MONETIZATION_CONFIG.FREE_LAUNCH_END));
}
