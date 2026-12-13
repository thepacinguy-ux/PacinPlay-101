import catalog from "@/data/pacin_catalog_v12_6.json";

export const STORE_LIVE = false;
export const LAUNCH_GATE_MET = false;
export const STABLE = false;
export const MODULE_COUNT = 70;
export const PAID_MODULE_COUNT = 58;
export const FREE_12 = catalog.freeModules;

export type CandidateEntitlements = {
  permanentlyUnlocked: string[];
  claimedPacinKids: string[];
  activeSubscription: boolean;
};

export function isStoreActive() {
  return STORE_LIVE && LAUNCH_GATE_MET && STABLE;
}

export function getPaidModules(offer: { paidNames?: string[]; paidModuleIds?: string[] }) {
  return offer.paidNames ?? offer.paidModuleIds ?? [];
}

export function getFreeModules(offer: { freeNames?: string[]; freeModuleIds?: string[] }) {
  return offer.freeNames ?? offer.freeModuleIds ?? [];
}

export function getPermanentlyUnlocked(entitlements: CandidateEntitlements) {
  return new Set(entitlements.permanentlyUnlocked);
}

export function getAccessible(entitlements: CandidateEntitlements) {
  const accessible = new Set(FREE_12);
  entitlements.permanentlyUnlocked.forEach((id) => accessible.add(id));
  entitlements.claimedPacinKids.forEach((id) => accessible.add(id));
  if (entitlements.activeSubscription) catalog.modules.forEach((module) => accessible.add(module.id));
  return accessible;
}

export function buy(_offer: unknown) {
  return { preview: true, message: "Preview Only - Coming Soon" } as const;
}

export function subscribe(_subscription: unknown) {
  return { preview: true, message: "Preview Only - Coming Soon" } as const;
}

export function claimPacinKids() {
  return { preview: true, demo: true, realEntitlement: false, message: "Preview Only - Demo, No Real Entitlement" } as const;
}

export const pacinCatalogV12_6 = catalog;
