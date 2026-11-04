import { PACIN_BUNDLES_SORTED } from "@shared/pacinBundleCatalogue";
import { FREE_BASE_15_NEW } from "@/data/bundleManager";
import { MONETIZATION_CONFIG } from "@/config/monetization";

export const FREE_BASE_MODULES = new Set<string>(FREE_BASE_15_NEW);

export const PACIN_PRODUCTS = {
  pacin_kids: { label: "PacinKids", price: "$2.99", bundle: "PacinKids" },
  pacin_vanguard: { label: "PacinVanguard", price: "$3.99", bundle: "PacinVanguard" },
  pacin_prime: { label: "PacinPrime", price: "$4.99", bundle: "PacinPrime" },
  pacin_family: { label: "PacinFamily", price: "$3.99", bundle: "PacinFamily" },
  pacin_learn: { label: "PacinLearn", price: "$2.99", bundle: "PacinLearn" },
  pacin_arcade: { label: "PacinArcade", price: "$2.49", bundle: "PacinArcade" },
  pacin_calm: { label: "PacinCalm", price: "$3.49", bundle: "PacinCalm" },
  pacin_create: { label: "PacinCreate", price: "$4.49", bundle: "PacinCreate" },
  pacin_sports: { label: "PacinSports", price: "$6.99", bundle: "PacinSports" },
  pacin_party: { label: "PacinParty", price: "$2.99", bundle: "PacinParty" },
  pacin_universe_all: { label: "PacinUniverse", price: "$24.99", bundle: "ALL" },
} as const;

export type ProductId = keyof typeof PACIN_PRODUCTS;
export type EntitlementState = {
  isMaster: boolean;
  isLifetime: boolean;
  evalExpiry: number;
  evalLabel: string;
  owned: string[];
};

export const EMPTY_ENTITLEMENTS: EntitlementState = {
  isMaster: false,
  isLifetime: false,
  evalExpiry: 0,
  evalLabel: "",
  owned: [],
};

export function readNativeEntitlements(): EntitlementState {
  try {
    const bridge = (window as Window & { PacinBilling?: { getEntitlements?: () => string } }).PacinBilling;
    const raw = bridge?.getEntitlements?.();
    if (!raw) return EMPTY_ENTITLEMENTS;
    const parsed = JSON.parse(raw) as Partial<EntitlementState>;
    return {
      isMaster: parsed.isMaster === true,
      isLifetime: parsed.isLifetime === true,
      evalExpiry: typeof parsed.evalExpiry === "number" ? parsed.evalExpiry : 0,
      evalLabel: typeof parsed.evalLabel === "string" ? parsed.evalLabel : "",
      owned: Array.isArray(parsed.owned) ? parsed.owned.filter((id): id is string => typeof id === "string") : [],
    };
  } catch {
    return EMPTY_ENTITLEMENTS;
  }
}

export function hasActiveEvaluation(state: EntitlementState, now = Date.now()) {
  return state.evalExpiry > now;
}

export function productForBundle(bundleName: string) {
  return (Object.entries(PACIN_PRODUCTS).find(([, product]) => product.bundle === bundleName)?.[0] ?? null) as ProductId | null;
}

export function moduleBelongsToProduct(moduleKey: string, productId: ProductId) {
  const product = PACIN_PRODUCTS[productId];
  return product.bundle === "ALL" || PACIN_BUNDLES_SORTED[product.bundle as keyof typeof PACIN_BUNDLES_SORTED]?.modules.includes(moduleKey as never) === true;
}

export function isModuleUnlocked(moduleKey: string, state: EntitlementState, now = Date.now()) {
  if (MONETIZATION_CONFIG.FREE_LAUNCH_MODE) return true;
  if (FREE_BASE_MODULES.has(moduleKey)) return true;
  if (state.isMaster || state.isLifetime || hasActiveEvaluation(state, now)) return true;
  return state.owned.some((productId) => productId in PACIN_PRODUCTS && moduleBelongsToProduct(moduleKey, productId as ProductId));
}

export async function sha256Hex(value: string) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

const MASTER_UNLOCK_DIGEST = "20152c6a2c4dae93b339c1c4725c4f9faa058391b4c68b396d577f4b5d5c556d";
const MASTER_SALT = "_PACIN_2026_SALT_PACIN";

export async function isMasterUnlockCommand(input: string) {
  return (await sha256Hex(`${input.trim().toLowerCase()}${MASTER_SALT}`)) === MASTER_UNLOCK_DIGEST;
}

export function nativeBilling() {
  return (window as Window & { PacinBilling?: { launchPurchase?: (productId: string) => boolean; setMasterUnlocked?: () => boolean; setEvaluation?: (expiry: number, label: string) => boolean } }).PacinBilling;
}
