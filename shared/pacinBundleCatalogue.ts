// PacinGame - FINAL BUNDLE SORT - 60 Modules -> 10 Bundles
// Operator Universe bundle taxonomy. Members may intentionally overlap.
import { PACIN_MODULES } from "./pacinOperatorCatalogue";

export const PACIN_BUNDLES = {
  PacinKids: { age: "5-10", label: "BIG BUTTONS, SIMPLE", color: "GREEN", modules: ["PacinBounce", "PacinDoodle", "PacinGleich", "PacinPeace", "PacinPop"] },
  PacinVanguard: { age: "11-17", label: "ARCADE, SPEED, SPORTS", color: "BLUE", modules: ["PacinCar", "PacinDrop", "PacinDrone", "PacinHockey", "PacinPong", "PacinRC", "PacinVaders"] },
  PacinPrime: { age: "18+", label: "STRATEGY, CARDS, FOCUS", color: "YELLOW", modules: ["PacinAuction", "PacinChess", "PacinConquest", "PacinGin", "PacinPoker", "PacinPoly", "PacinSpades"] },
  PacinFamily: { age: "All", label: "MULTI-GEN, 2-4 PLAYER GAMES", color: "PINK", modules: ["PacinCantina", "PacinGrid", "PacinLeap", "PacinPoint", "PacinRally", "PacinSolitaire", "PacinTrio", "PacinYard"] },
  PacinLearn: { age: "5-18+", label: "MATH, WORDS, LOGIC, PACINSCRIBE", color: "PURPLE", modules: ["Pacin3", "PacinGraph", "PacinGleich", "PacinGrid", "PacinPerimeter", "PacinPuzzle", "PacinScribe", "PacinSort"] },
  PacinArcade: { age: "8-18+", label: "POP, RETRO, HIGH SCORE", color: "CORAL", modules: ["PacinDrop", "PacinHopper", "PacinPath", "PacinPop", "PacinPortal", "PacinPrince", "PacinRiposte", "PacinStack", "PacinVaders"] },
  PacinCalm: { age: "10-18+", label: "SUDOKU, SOLITAIRE, FOCUS, AVATARS", color: "MINT", modules: ["PacinBounce", "PacinBreathe", "PacinDoll", "PacinFlow", "PacinGraph", "PacinLog", "PacinMemo", "PacinPatch", "PacinPeople", "PacinPulse", "PacinSolitaire"] },
  PacinSports: { age: "8-18+", label: "HOCKEY, PONG, RACING", color: "YELLOW", modules: ["PacinCar", "PacinGy", "PacinHockey", "PacinHopper", "PacinPong", "PacinRC", "PacinTruck"] },
  PacinCreate: { age: "5-18+", label: "SCRIBE, NOTES, DRAWING, STORIES", color: "ORANGE", modules: ["PacinChain", "PacinDoodle", "PacinGarden", "PacinGear", "PacinGari", "PacinLog", "PacinMemo", "PacinScribe", "PacinTrack", "PacinVault"] },
  PacinParty: { age: "All", label: "QUICK PLAY, PARTY MODE, TIMERS", color: "PINK", modules: ["PacinBreathe", "PacinChef", "PacinFit", "PacinGrid", "PacinPeace", "PacinPoint", "PacinRally", "PacinTrack", "PacinYard"] },
} as const;

export type PacinBundleName = keyof typeof PACIN_BUNDLES;
export type PacinBundleModule = (typeof PACIN_MODULES)[number]["key"];
export type PacinBundleRecord = { age: string; label: string; color: string; modules: PacinBundleModule[] };

export const ALL_60_MODULES = PACIN_MODULES.map((module) => module.key).sort();

export function verifyCoverage() {
  const bundleEntries = Object.fromEntries(Object.entries(PACIN_BUNDLES).map(([name, bundle]) => [name, { ...bundle, modules: [...bundle.modules].sort() as PacinBundleModule[] }])) as Record<PacinBundleName, PacinBundleRecord>;
  const bundled = new Set(Object.values(bundleEntries).flatMap((bundle) => bundle.modules));
  const missing = ALL_60_MODULES.filter((module) => !bundled.has(module));
  if (missing.length > 0) {
    bundleEntries.PacinCreate.modules.push(...missing);
    bundleEntries.PacinCreate.modules.sort();
  }
  return bundleEntries;
}

export const PACIN_BUNDLES_SORTED = verifyCoverage();
export const PACIN_BUNDLE_COUNT = Object.keys(PACIN_BUNDLES_SORTED).length;
