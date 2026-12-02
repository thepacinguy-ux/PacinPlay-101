import catalog from "./pacin_catalog_v1.json";
export type CatalogModule = (typeof catalog.modules)[number];
export type CatalogBundle = (typeof catalog.bundles)[number];
export type CatalogCategory = (typeof catalog.categories)[number];
export type Ownership = { owned_categories: string[]; owned_bundles: string[]; owned_complete: boolean };
export const PACIN_CATALOG = catalog;
export const OWNERSHIP_KEY = "pacin_ownership_v1";
export const FREE_MODULE_IDS = catalog.free_module_ids;
export const FREE_MODULE_COUNT = FREE_MODULE_IDS.length;
export function readOwnership(): Ownership { try { const raw = localStorage.getItem(OWNERSHIP_KEY); return raw ? JSON.parse(raw) : { owned_categories: [], owned_bundles: [], owned_complete: false }; } catch { return { owned_categories: [], owned_bundles: [], owned_complete: false }; } }
export function saveOwnership(value: Ownership) { localStorage.setItem(OWNERSHIP_KEY, JSON.stringify(value)); }
export function ownedModuleIds(value = readOwnership()) { const result = new Set<string>(catalog.modules.filter((m) => value.owned_complete || FREE_MODULE_IDS.includes(m.name)).map((m) => m.name)); value.owned_categories.forEach((id) => catalog.categories.find((c) => c.id === id)?.modules.forEach((name) => result.add(name))); value.owned_bundles.forEach((id) => catalog.bundles.find((b) => b.id === id)?.modules.forEach((name) => result.add(name))); if (value.owned_complete) catalog.modules.forEach((m) => result.add(m.name)); return result; }
export function displayPrice(usd: number) { return usd === 0 ? "FREE" : `$${usd.toFixed(2)}`; }
export function moduleRoute(name: string) { const routes: Record<string,string> = { PacinChess:"/chess", PacinDRONE:"/drone", PacinTRUCK:"/truck", PacinAUCTION:"/auction", PacinFIT:"/fit", PacinGyro:"/gy", PacinRoots:"/roots", PacinDoodle:"/doodle", PacinWave:"/wave", PacinProcessor:"/processor", PacinPacinJack:"/pacinjack", PacinJack:"/pacinjack", PacinKing:"/pacinking", PacinPacinKing:"/pacinking", PacinPacinGleich:"/matching", PacinGleich:"/matching", PacinPoly:"/toronto", PacinPoint:"/pacepoint", PacinGrounds:"/grounds", PacinPerimeter:"/pacinperimeter", PacinPacinSolitaire:"/solitaire", PacinSolitaire:"/solitaire", PacinTune:"/tune" }; const key = name.replace(/^Pacin/,'').toLowerCase(); return routes[name] ?? `/${key}`; }
