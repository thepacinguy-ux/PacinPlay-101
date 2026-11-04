// PacinGame - 59 Modules - FINAL 5-CATEGORY FIX
// User = Operator, Games = Modules. This presentation layer preserves the
// existing 57-module mission registry while exposing the supplied 58-entry
// operator catalogue, including PacinGari and PacinPeople.
export const PACIN_CATEGORIES = [
  "ARCADE",
  "BOARD ROOM",
  "MIND AND PUZZLE",
  "CARD TABLE",
  "LIFE AND WELLNESS",
] as const;

export type PacinOperatorCategory = (typeof PACIN_CATEGORIES)[number];

export interface PacinOperatorModule {
  id: number;
  key: string;
  name: string;
  category: PacinOperatorCategory;
  type: "Module";
  operatorDesc: string;
  tags?: readonly string[];
  special?: string;
}

export const PACIN_MODULES: readonly PacinOperatorModule[] = [
  { id: 1, key: "PacinDrop", name: "PacinDrop", category: "ARCADE", type: "Module", operatorDesc: "Operator guides falling pieces to clear lines", tags: ["focus", "timing"] },
  { id: 2, key: "PacinStack", name: "PacinStack", category: "ARCADE", type: "Module", operatorDesc: "Operator stacks and stabilizes tower", tags: ["balance", "precision"] },
  { id: 3, key: "PacinPop", name: "PacinPop", category: "ARCADE", type: "Module", operatorDesc: "Operator aims and matches color bubbles", tags: ["visual", "color"] },
  { id: 4, key: "PacinHockey", name: "PacinHockey", category: "ARCADE", type: "Module", operatorDesc: "Operator controls angle and power", tags: ["angles", "reaction"] },
  { id: 5, key: "PacinPath", name: "PacinPath", category: "ARCADE", type: "Module", operatorDesc: "Operator navigates and optimizes route", tags: ["maze", "planning"] },
  { id: 6, key: "PacinPong", name: "PacinPong", category: "ARCADE", type: "Module", operatorDesc: "Operator keeps rally alive with precision", tags: ["trajectory", "flow"] },
  { id: 7, key: "PacinRiposte", name: "PacinRiposte", category: "ARCADE", type: "Module", operatorDesc: "Operator reads cues and times response", tags: ["timing", "duel"] },
  { id: 8, key: "PacinPortal", name: "PacinPortal", category: "ARCADE", type: "Module", operatorDesc: "Operator's launch pad to Arcade Modules", tags: ["hub"] },
  { id: 9, key: "PacinVaders", name: "PacinVaders", category: "ARCADE", type: "Module", operatorDesc: "Operator tracks patterns and clears waves", tags: ["pattern"] },
  { id: 10, key: "PacinPrince", name: "PacinPrince", category: "ARCADE", type: "Module", operatorDesc: "Operator times jumps and climbs higher", tags: ["hopper", "timing"] },
  { id: 11, key: "PacinCar", name: "PacinCar", category: "ARCADE", type: "Module", operatorDesc: "Operator steers with smooth control", tags: ["steering"] },
  { id: 12, key: "PacinBounce", name: "PacinBounce", category: "ARCADE", type: "Module", operatorDesc: "Operator follows bounce and stays in sync", tags: ["tracking", "calm"] },
  { id: 13, key: "PacinDrone", name: "PacinDrone", category: "ARCADE", type: "Module", operatorDesc: "Operator pilots and hovers to collect", tags: ["flight", "3d"] },
  { id: 14, key: "PacinTruck", name: "PacinTruck", category: "ARCADE", type: "Module", operatorDesc: "Operator manages route and delivery", tags: ["haul", "logistics"] },
  { id: 15, key: "PacinRC", name: "PacinRC", category: "ARCADE", type: "Module", operatorDesc: "Operator handles tight turns and parking", tags: ["rc", "precision"] },
  { id: 16, key: "PacinHopper", name: "PacinHopper", category: "ARCADE", type: "Module", operatorDesc: "Operator reads flow and times leaps", tags: ["timing", "traffic"] },
  { id: 17, key: "PacinGy", name: "PacinGyro", category: "ARCADE", type: "Module", operatorDesc: "Operator tilts to balance through shifting maze paths", tags: ["gyro", "physics"] },
  { id: 18, key: "PacinChain", name: "PacinChain", category: "ARCADE", type: "Module", operatorDesc: "Operator designs keychains with 15 templates and 7 ring options", tags: ["design", "creative"] },
  { id: 19, key: "PacinChess", name: "PacinChess", category: "BOARD ROOM", type: "Module", operatorDesc: "Operator engages in classic strategy board" },
  { id: 20, key: "PacinConquest", name: "PacinConquest", category: "BOARD ROOM", type: "Module", operatorDesc: "Operator deploys and manages territory" },
  { id: 21, key: "PacinGrid", name: "PacinGrid", category: "BOARD ROOM", type: "Module", operatorDesc: "Operator plays three-in-a-row tactics" },
  { id: 22, key: "PacinGrounds", name: "PacinGrounds", category: "BOARD ROOM", type: "Module", operatorDesc: "Operator builds presence and area control" },
  { id: 23, key: "PacinLeap", name: "PacinLeap", category: "BOARD ROOM", type: "Module", operatorDesc: "Operator jumps and captures" },
  { id: 24, key: "PacinPerimeter", name: "PacinPerimeter", category: "BOARD ROOM", type: "Module", operatorDesc: "Operator uses logic to locate on hidden grid" },
  { id: 25, key: "PacinPoint", name: "PacinPoint", category: "BOARD ROOM", type: "Module", operatorDesc: "Operator connects four-in-a-row" },
  { id: 26, key: "PacinPoly", name: "PacinPoly", category: "BOARD ROOM", type: "Module", operatorDesc: "Operator trades and builds holdings" },
  { id: 27, key: "PacinAuction", name: "PacinAuction", category: "BOARD ROOM", type: "Module", operatorDesc: "Operator reads value and times bids" },
  { id: 28, key: "Pacin3", name: "Pacin3", category: "MIND AND PUZZLE", type: "Module", operatorDesc: "Operator swaps and creates chains" },
  { id: 29, key: "PacinPuzzle", name: "PacinPuzzle", category: "MIND AND PUZZLE", type: "Module", operatorDesc: "Operator's puzzle toolkit hub" },
  { id: 30, key: "PacinGleich", name: "PacinGleich", category: "MIND AND PUZZLE", type: "Module", operatorDesc: "Operator flips and matches memory pairs" },
  { id: 31, key: "PacinGraph", name: "PacinGraph", category: "MIND AND PUZZLE", type: "Module", operatorDesc: "Operator solves number placement logic" },
  { id: 32, key: "PacinVault", name: "PacinVault", category: "MIND AND PUZZLE", type: "Module", operatorDesc: "Operator's private local space with PIN lock" },
  { id: 33, key: "PacinDoodle", name: "PacinDoodle", category: "MIND AND PUZZLE", type: "Module", operatorDesc: "Operator draws with fingertip control" },
  { id: 34, key: "PacinDrum", name: "PacinDrum", category: "MIND AND PUZZLE", type: "Module", operatorDesc: "Operator repeats growing pattern" },
  { id: 35, key: "PacinScribe", name: "PacinScribe", category: "MIND AND PUZZLE", type: "Module", operatorDesc: "Operator captures thoughts instantly" },
  { id: 36, key: "PacinSort", name: "PacinSort", category: "MIND AND PUZZLE", type: "Module", operatorDesc: "Operator sorts Paper, Plastic, Organic, Metal, Glass" },
  { id: 37, key: "PacinPoker", name: "PacinPoker", category: "CARD TABLE", type: "Module", operatorDesc: "Operator reads and decides at table" },
  { id: 38, key: "PacinTrio", name: "PacinDojo", category: "CARD TABLE", type: "Module", operatorDesc: "Operator's hub for all card Modules" },
  { id: 39, key: "PacinSolitaire", name: "PacinSolitaire", category: "CARD TABLE", type: "Module", operatorDesc: "Operator sorts and sequences solo" },
  { id: 40, key: "PacinGin", name: "PacinGin", category: "CARD TABLE", type: "Module", operatorDesc: "Operator builds sets and runs" },
  { id: 41, key: "PacinSpades", name: "PacinSpades", category: "CARD TABLE", type: "Module", operatorDesc: "Operator bids and takes tricks with team" },
  { id: 42, key: "PacinCantina", name: "PacinCantina", category: "CARD TABLE", type: "Module", operatorDesc: "Operator plays fast trick capture" },
  { id: 43, key: "PacinPatch", name: "PacinPatch", category: "LIFE AND WELLNESS", type: "Module", operatorDesc: "Operator 60-second reset with eye exercises" },
  { id: 44, key: "PacinPets", name: "PacinPets", category: "LIFE AND WELLNESS", type: "Module", operatorDesc: "Operator feeds and grows companions" },
  { id: 45, key: "PacinRally", name: "PacinRally", category: "LIFE AND WELLNESS", type: "Module", operatorDesc: "Operator counts together with others" },
  { id: 46, key: "PacinYard", name: "PacinYard", category: "LIFE AND WELLNESS", type: "Module", operatorDesc: "Operator plays cultural table classics" },
  { id: 47, key: "PacinFlow", name: "PacinFlow", category: "LIFE AND WELLNESS", type: "Module", operatorDesc: "Operator follows visual breathing pace" },
  { id: 48, key: "PacinPulse", name: "PacinPulse", category: "LIFE AND WELLNESS", type: "Module", operatorDesc: "Operator chooses mode: Ground, Arrow, Unwind, Clear" },
  { id: 49, key: "PacinMemo", name: "PacinMemo", category: "LIFE AND WELLNESS", type: "Module", operatorDesc: "Operator's limitless private jot pad" },
  { id: 50, key: "PacinTrack", name: "PacinTrack", category: "LIFE AND WELLNESS", type: "Module", operatorDesc: "Free time, mileage, vocational and portion-based shift database with employer explorer, travel time, sticky-note session popup, 90-second voice memo, and CSV/TXT/RTF/JSON export" },
  { id: 51, key: "PacinLog", name: "PacinLog", category: "LIFE AND WELLNESS", type: "Module", operatorDesc: "Operator's secure searchable story" },
  { id: 52, key: "PacinBreathe", name: "PacinBreathe", category: "LIFE AND WELLNESS", type: "Module", operatorDesc: "Operator chooses cycle: Calm, Build, Strong, Clarity" },
  { id: 53, key: "PacinGarden", name: "PacinGarden", category: "LIFE AND WELLNESS", type: "Module", operatorDesc: "Operator plans exterior space" },
  { id: 54, key: "PacinGear", name: "PacinGear", category: "LIFE AND WELLNESS", type: "Module", operatorDesc: "Operator knows what they own" },
  { id: 55, key: "PacinFit", name: "PacinFit", category: "LIFE AND WELLNESS", type: "Module", operatorDesc: "Operator follows personal movement guide" },
  { id: 56, key: "PacinPeace", name: "PacinPeace", category: "LIFE AND WELLNESS", type: "Module", operatorDesc: "Operator taps for jokes and Would-You-Rather" },
  { id: 57, key: "PacinChef", name: "PacinChef", category: "LIFE AND WELLNESS", type: "Module", operatorDesc: "Operator runs kitchen flow" },
  { id: 58, key: "PacinGari", name: "PacinGari", category: "LIFE AND WELLNESS", type: "Module", operatorDesc: "Operator's 9 world-clock wall, Rygan lives inside, 3 large + 6 small gharis", special: "Rygan pet, offline voice Mmm/Let's go, 5 themes skin PacinGame" },
  { id: 59, key: "PacinPeople", name: "PacinPeople", category: "LIFE AND WELLNESS", type: "Module", operatorDesc: "Operator chooses an avatar identity, views the live mannequin, and manages local trading cards", tags: ["avatar", "identity", "wellness"] },
  { id: 60, key: "PacinDoll", name: "PacinDoll", category: "LIFE AND WELLNESS", type: "Module", operatorDesc: "Operator builds a wireframe doll with editable appendages, split colors, and a local 3D viewer", tags: ["avatar", "wireframe", "customize", "wellness"] },
] as const;

export const PACIN_OPERATOR_MODULE_COUNT = PACIN_MODULES.length;

export function sortModulesAZ(modules: readonly PacinOperatorModule[]) {
  return [...modules].sort((a, b) => {
    const categoryOrder = PACIN_CATEGORIES.indexOf(a.category) - PACIN_CATEGORIES.indexOf(b.category);
    if (categoryOrder !== 0) return categoryOrder;
    return a.key.localeCompare(b.key);
  });
}

export const PACIN_MODULES_SORTED = sortModulesAZ(PACIN_MODULES);

export function getOperatorModulesByCategory(category: PacinOperatorCategory) {
  return PACIN_MODULES_SORTED.filter((module) => module.category === category);
}
