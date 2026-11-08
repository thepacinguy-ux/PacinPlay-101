// PacinGame — FINAL 10-BUNDLE CATALOGUE
// 69 slots, 68 unique modules. PacinDoodle is intentionally cross-listed.
// PacinPummell is nested under PacinDrop; PacinFIT is nested under PacinARK.
import { PACIN_MODULES } from "./pacinOperatorCatalogue";

export type PacinBundleName = keyof typeof PACIN_BUNDLES;
export type PacinBundleModule = string;
export type PacinBundleRecord = { age: string; label: string; color: string; modules: PacinBundleModule[] };

type BundleSeed = { age: string; label: string; color: string; modules: readonly string[] };

export const PACIN_BUNDLES = {
  PacinKids: { age: "5-10", label: "BIG BUTTONS, SIMPLE", color: "GREEN", modules: ["PacinPop", "PacinHopper", "PacinChef", "Pacin3", "PacinPets"] },
  PacinVanguard: { age: "11-17", label: "ARCADE, SPEED, SPORTS", color: "BLUE", modules: ["PacinDrop", "PacinPath", "PacinRiposte", "PacinBounce", "PacinDRONE", "PacinRC"] },
  PacinPrime: { age: "Grown Folks", label: "STRATEGY, CARDS, FOCUS", color: "YELLOW", modules: ["PacinARK", "PacinGrounds", "PacinAUCTION", "PacinPoker", "PacinJack", "PacinKing"] },
  PacinFamily: { age: "All Ages", label: "MULTI-GEN, 2-4 PLAYER GAMES", color: "PINK", modules: ["PacinYard", "PacinPeople", "PacinGarden", "PacinPeace", "PacinGleich", "PacinRoots"] },
  PacinLearn: { age: "5 to Grown Folks", label: "MATH, WORDS, LOGIC, PACINSCRIBE", color: "PURPLE", modules: ["PacinWords", "PacinGraph", "PacinDrum", "PacinSort", "PacinConquest", "PacinGrid", "PacinLeap", "PacinDojo", "PacinDoodle"] },
  PacinArcade: { age: "8 to Grown Folks", label: "POP, RETRO, HIGH SCORE", color: "CORAL", modules: ["PacinPortal", "PacinTRUCK", "PacinChess", "PacinPerimeter", "PacinPoint", "PacinPoly", "PacinOrbit"] },
  PacinCalm: { age: "10 to Grown Folks", label: "CALM, BREATH, FOCUS", color: "MINT", modules: ["PacinPatch", "PacinFlow", "PacinPulse", "PacinBreathe", "PacinSolitaire", "PacinGyro"] },
  PacinSports: { age: "8 to Grown Folks", label: "HOCKEY, PONG, RACING", color: "YELLOW", modules: ["PacinHockey", "PacinPong", "PacinFoot", "PacinSlam", "PacinPutt"] },
  PacinCreate: { age: "5 to Grown Folks", label: "MAKE IT, TRACK IT, SAVE IT", color: "ORANGE", modules: ["PacinTrack", "PacinWave", "PacinProcessor", "PacinVault", "PacinLog", "PacinChain", "PacinGari", "PacinMemo", "PacinScribe", "PacinGear", "PacinDoll", "PacinDoodle", "PacinCar"] },
  PacinParty: { age: "All Ages", label: "QUICK PLAY, PARTY MODE, TIMERS", color: "PINK", modules: ["PacinGin", "PacinSpades", "PacinCantina", "PacinRally", "PacinFIT", "PacinJong"] },
} as const satisfies Record<string, BundleSeed>;

const rawCatalogueModules = Object.values(PACIN_BUNDLES).flatMap((bundle) => [...bundle.modules] as string[]);
const legacyRegistryModules = PACIN_MODULES.map((module) => module.key).filter((module) => !rawCatalogueModules.includes(module));
export const PACIN_BUNDLES_SORTED = Object.fromEntries(
  Object.entries(PACIN_BUNDLES).map(([name, bundle]) => [name, { ...bundle, modules: [...bundle.modules, ...(name === "PacinCreate" ? legacyRegistryModules : [])].sort() }]),
) as Record<PacinBundleName, PacinBundleRecord>;

export const ALL_60_MODULES = PACIN_MODULES.map((module) => module.key).sort();
export const PACIN_UNIQUE_MODULE_COUNT = 68;
export const PACIN_SLOT_COUNT = 69;
export const PACIN_BUNDLE_COUNT = Object.keys(PACIN_BUNDLES).length;

export function verifyCoverage() {
  const entries = Object.values(PACIN_BUNDLES).flatMap((bundle) => bundle.modules);
  const counts = new Map<string, number>();
  entries.forEach((module) => counts.set(module, (counts.get(module) ?? 0) + 1));
  const duplicates = Array.from(counts.entries()).filter(([, count]) => count > 1).map(([module]) => module);
  return {
    ok: entries.length === PACIN_SLOT_COUNT && new Set(entries).size === PACIN_UNIQUE_MODULE_COUNT && duplicates.length === 1 && duplicates[0] === "PacinDoodle",
    entryCount: entries.length,
    uniqueCount: new Set(entries).size,
    duplicates,
    expectedCount: PACIN_UNIQUE_MODULE_COUNT,
  };
}

export const PACIN_BUNDLE_CATALOGUE_VALIDATION = verifyCoverage();
