export type PacinArkCategoryId = "arcade" | "boardroom" | "mind" | "cards" | "life" | "workshop";

export type PacinArkModule = {
  name: string;
  nestedIn?: string;
};

export type PacinArkCategory = {
  id: PacinArkCategoryId;
  name: string;
  price: string;
  color: string;
  icon: string;
  subtitle: string;
  modules: readonly PacinArkModule[];
};

export const PACIN_ARK_NAVIGATION = {
  id: "ARK-NAV",
  name: "PacinARK",
  price: "$0.00",
  isFree: true,
  isNavigation: true,
} as const;

export const PACIN_ARK_CATEGORIES: readonly PacinArkCategory[] = [
  {
    id: "arcade",
    name: "Arcade",
    price: "$9.99",
    color: "#FF7A00",
    icon: "🎮",
    subtitle: "Quick reflex arcade · Burst sessions 5–15 min · Timing duels, physics tables, maze chases, paddle duels, swipe fencing, and kitchen rush. Haptics on.",
    modules: ["PacinDrop", { name: "PacinPummell", nestedIn: "PacinDrop" }, "PacinHockey", "PacinPath", "PacinPong", "PacinRiposte", "PacinPortal", "PacinPop", "PacinBounce", "PacinDRONE", "PacinTRUCK", "PacinRC", "PacinHopper", "PacinChef", "PacinFoot", "PacinSlam", "PacinPutt", "PacinOrbit"].map((module) => typeof module === "string" ? { name: module } : module),
  },
  {
    id: "boardroom",
    name: "Boardroom",
    price: "$7.99",
    color: "#3B82F6",
    icon: "♟️",
    subtitle: "Tactical grids & strategy boards · Market command, world strategy, property loops, 3-in-row grids, hidden-fleet hunts, chess, diagonal capture, dominoes, Ludi, and dice.",
    modules: ["PacinChess", "PacinConquest", "PacinGrid", "PacinGrounds", "PacinLeap", "PacinPerimeter", "PacinPoint", "PacinPoly", "PacinAUCTION"].map((name) => ({ name })),
  },
  {
    id: "mind",
    name: "Mind & Puzzle",
    price: "$5.99",
    color: "#EC4899",
    icon: "🧠",
    subtitle: "Logic core · Recall, assembly, matching, word boards, color cascade, word search, jigsaw, flashcards, number logic, shadow rotation, free paint, and rhythm echo.",
    modules: ["Pacin3", "PacinWords", "PacinGleich", "PacinGraph", "PacinDrum", "PacinSort", "PacinDoodle"].map((name) => ({ name })),
  },
  {
    id: "cards",
    name: "Card Table",
    price: "$9.99",
    color: "#FFC107",
    icon: "♠️",
    subtitle: "Deck-only table · Hierarchy and capital decisions · Community-card and draw variants, shedding games, solo stack building, rummy, partnership trick bidding, and Italian trick play.",
    modules: ["PacinPoker", "PacinDojo", "PacinSolitaire", "PacinGin", "PacinSpades", "PacinCantina", "PacinJack", "PacinKing", "PacinJong"].map((name) => ({ name })),
  },
  {
    id: "life",
    name: "Life & Wellness",
    price: "$11.99",
    color: "#00A651",
    icon: "💚",
    subtitle: "Pacing & companionship · No score chasing · Digital pets, co-op counting, calm, breathing, garden, fitness, peace, and gyro.",
    modules: ["PacinPatch", "PacinPets", "PacinRally", "PacinYard", "PacinFlow", "PacinPeople", "PacinPulse", "PacinBreathe", "PacinGarden", "PacinFIT", "PacinPeace", "PacinGyro", "PacinRoots"].map((name) => ({ name })),
  },
  {
    id: "workshop",
    name: "Workshop",
    price: "$12.99",
    color: "#94A3B8",
    icon: "🔧",
    subtitle: "Make it, track it, save it · Work tools + maker studio · Track sessions, record 4-track audio, save vault, write, draw, animate, build keychains, and garage.",
    modules: ["PacinTrack", "PacinWave", "PacinProcessor", "PacinVault", "PacinLog", "PacinChain", "PacinGari", "PacinMemo", "PacinScribe", "PacinGear", "PacinDoll", "PacinDoodle", "PacinCar"].map((name) => ({ name })),
  },
] as const;

export const PACIN_ARK_COMPLETE = {
  id: "ARK-COMPLETE",
  name: "PacinARK Complete",
  count: 68,
  price: "$34.99",
  savings: "$16.94",
} as const;

export const PACIN_ARK_MODULE_COUNT = PACIN_ARK_CATEGORIES.reduce((total, category) => total + category.modules.length, 0);

export function validatePacinArkCatalogue(categories: readonly PacinArkCategory[] = PACIN_ARK_CATEGORIES) {
  const seen = new Map<string, string>();
  const duplicates: string[] = [];
  let entryCount = 0;
  for (const category of categories) {
    for (const module of category.modules) {
      entryCount += 1;
      if (module.nestedIn) continue;
      const previous = seen.get(module.name);
      if (previous) duplicates.push(`${module.name}: ${previous} and ${category.name}`);
      else seen.set(module.name, category.name);
    }
  }
  return {
    ok: duplicates.length === 0 && entryCount === PACIN_ARK_COMPLETE.count && seen.size === PACIN_ARK_COMPLETE.count - 1,
    entryCount,
    uniqueCount: seen.size,
    duplicates,
    expectedCount: PACIN_ARK_COMPLETE.count,
  };
}

export const PACIN_ARK_CATALOGUE_VALIDATION = validatePacinArkCatalogue();
