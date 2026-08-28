export const GTA_NODES = ["Downtown", "Uptown", "Lakeshore", "North York", "Scarborough", "Etobicoke", "York", "Mississauga", "Brampton"] as const;
export type KineticNode = (typeof GTA_NODES)[number];

export const ARBITRAGE_ASSETS = {
  "Expired Meds": { base: 45, rot: 0.05, risk: 0.25 },
  "Overripe Mangoes": { base: 15, rot: 0.2, risk: 0.05 },
  "Day-Old Sushi": { base: 60, rot: 0.5, risk: 0.15 },
  "Bulk Milk": { base: 10, rot: 0.2, risk: 0.05 },
  "Sketchy Vapes": { base: 80, rot: 0, risk: 0.35 },
} as const;
export type ArbitrageAsset = keyof typeof ARBITRAGE_ASSETS;
export const ARBITRAGE_ASSET_NAMES = Object.keys(ARBITRAGE_ASSETS) as ArbitrageAsset[];

export type ArbitrageState = {
  capital: number;
  debt: number;
  day: number;
  maxDays: number;
  location: KineticNode;
  inventory: Record<ArbitrageAsset, number>;
  currentPrices: Record<ArbitrageAsset, number>;
  concluded: boolean;
};
export type ArbitrageEvent = { message: string; kind: "normal" | "success" | "alert" };
export type ArbitrageActionResult = { state: ArbitrageState; event: ArbitrageEvent };

export const UNIFIED_KC_STORAGE_KEY = "pacin_unified_kc";
export type UnifiedKcLedgerEntry = { amount: number; reason: string; location: KineticNode; timestamp: number };

export function readUnifiedKc(fallback = 0): number {
  if (typeof window === "undefined") return fallback;
  const stored = Number(window.localStorage.getItem(UNIFIED_KC_STORAGE_KEY));
  return Number.isFinite(stored) ? stored : fallback;
}

export function applyUnifiedKcDelta(amount: number, reason: string, location: KineticNode): number {
  if (typeof window === "undefined") return 0;
  const current = readUnifiedKc(0);
  const next = Math.max(0, current + amount);
  const entry: UnifiedKcLedgerEntry = { amount, reason, location, timestamp: Date.now() };
  window.localStorage.setItem(UNIFIED_KC_STORAGE_KEY, String(next));
  window.localStorage.setItem(`${UNIFIED_KC_STORAGE_KEY}:last`, JSON.stringify(entry));
  window.dispatchEvent(new CustomEvent("pacin:kc-sync", { detail: { ...entry, balance: next } }));
  return next;
}

const emptyInventory = (): Record<ArbitrageAsset, number> => Object.fromEntries(ARBITRAGE_ASSET_NAMES.map((asset) => [asset, 0])) as Record<ArbitrageAsset, number>;
function marketPrice(day: number, location: KineticNode, asset: ArbitrageAsset): number {
  const assetIndex = ARBITRAGE_ASSET_NAMES.indexOf(asset);
  const nodeIndex = GTA_NODES.indexOf(location);
  const signal = (day * 37 + nodeIndex * 19 + assetIndex * 23 + 11) % 131;
  return Math.max(1, Math.floor(ARBITRAGE_ASSETS[asset].base * (0.5 + (signal / 100))));
}
export function calculateArbitragePrices(day: number, location: KineticNode): Record<ArbitrageAsset, number> {
  return Object.fromEntries(ARBITRAGE_ASSET_NAMES.map((asset) => [asset, marketPrice(day, location, asset)])) as Record<ArbitrageAsset, number>;
}
export function initializeArbitrage(): ArbitrageState {
  const location = GTA_NODES[0];
  return { capital: 2000, debt: 2000, day: 1, maxDays: 30, location, inventory: emptyInventory(), currentPrices: calculateArbitragePrices(1, location), concluded: false };
}
export function cloneArbitrage(state: ArbitrageState): ArbitrageState {
  return { ...state, inventory: { ...state.inventory }, currentPrices: { ...state.currentPrices } };
}
export function buyArbitrageAsset(state: ArbitrageState, asset: ArbitrageAsset): ArbitrageActionResult {
  const next = cloneArbitrage(state);
  const price = next.currentPrices[asset];
  if (next.concluded) return { state, event: { message: "Cycle concluded. No further acquisitions authorized.", kind: "alert" } };
  if (next.capital < price) return { state, event: { message: "Insufficient Kinetic Capital.", kind: "alert" } };
  next.capital -= price;
  next.inventory[asset] += 1;
  return { state: next, event: { message: `Acquired 1x ${asset} for $${price}.`, kind: "success" } };
}
export function sellArbitrageAsset(state: ArbitrageState, asset: ArbitrageAsset): ArbitrageActionResult {
  const next = cloneArbitrage(state);
  if (next.inventory[asset] <= 0) return { state, event: { message: `No ${asset} units available to liquidate.`, kind: "alert" } };
  const price = next.currentPrices[asset];
  next.inventory[asset] -= 1;
  next.capital += price;
  return { state: next, event: { message: `Liquidated 1x ${asset} for $${price}.`, kind: "success" } };
}
export function shouldTriggerAuditor(day: number, destination: KineticNode): boolean {
  const nodeIndex = GTA_NODES.indexOf(destination);
  return (day * 17 + nodeIndex * 13 + 5) % 4 === 0;
}
export function travelArbitrage(state: ArbitrageState, destination: KineticNode): ArbitrageActionResult {
  if (state.concluded || state.day >= state.maxDays) return { state, event: { message: `OPERATION CONCLUDED. Final Capital: $${state.capital}. Debt: $${state.debt}.`, kind: "success" } };
  const next = cloneArbitrage(state);
  next.location = destination;
  next.day += 1;
  next.debt = Math.floor(next.debt * 1.05);
  const events: ArbitrageEvent[] = [{ message: `--- JUMPED TO ${destination.toUpperCase()} ---`, kind: "normal" }];
  for (const asset of ARBITRAGE_ASSET_NAMES) {
    const lost = Math.floor(next.inventory[asset] * ARBITRAGE_ASSETS[asset].rot);
    if (lost > 0) {
      next.inventory[asset] -= lost;
      events.push({ message: `SLUDGE DECAY: Lost ${lost} units of ${asset}.`, kind: "alert" });
    }
  }
  next.currentPrices = calculateArbitragePrices(next.day, next.location);
  if (shouldTriggerAuditor(next.day, destination)) {
    const fine = Math.min(200, next.capital);
    next.capital -= fine;
    events.push({ message: fine > 0 ? `TTC AUDITOR INTERCEPT: Paid $${fine} kinetic penalty.` : "TTC AUDITOR INTERCEPT: Insufficient funds. All capital seized.", kind: "alert" });
  }
  if (next.day >= next.maxDays) {
    next.concluded = true;
    events.push({ message: `OPERATION CONCLUDED. Final Capital: $${next.capital}. Debt: $${next.debt}.`, kind: "success" });
  }
  return { state: next, event: events[events.length - 1] };
}
export function getArbitrageNetWorth(state: ArbitrageState): number {
  const inventoryValue = ARBITRAGE_ASSET_NAMES.reduce((sum, asset) => sum + state.inventory[asset] * state.currentPrices[asset], 0);
  return state.capital + inventoryValue - state.debt;
}
