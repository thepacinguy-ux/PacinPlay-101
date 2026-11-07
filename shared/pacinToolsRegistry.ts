// PACINTOOLS ONE BOX v3.2 - 55 MODULES - PACINARK REMOVED FROM PACINKIDS - NAMES STRIPPED
export const PACIN_ONE_BOX_VERSION = "3.2.0";
export const PACIN_MODULE_COUNT = 55;

export type Bundle = "PacinKids" | "PacinVanguard" | "PacinPrime" | "PacinFamily" | "PacinLearn" | "PacinArcade" | "PacinCalm" | "PacinSports" | "PacinCreate" | "PacinParty" | "PacinTools" | "System";

export interface PacinModule { id: string; name: string; bundle: Bundle; tagline: string; description: string; age: string; offline: boolean; isManager?: boolean; }

export const PACIN_MODULES: PacinModule[] = [
  // PacinKids - 5/5 - Big Buttons Simple - NO ARK - Fixed per your request
  { id: "pacinChef", name: "PacinChef", bundle: "PacinKids", tagline: "Exact-Order Kitchen Rush", description: "Kid-friendly kitchen sim - cook to ticket, plate perfectly. Sequencing and focus.", age: "5+", offline: true },
  { id: "pacinPets", name: "PacinPets", bundle: "PacinKids", tagline: "Digital Companionship", description: "Low-demand companion pets - care, play and bond.", age: "5+", offline: true },
  { id: "pacinDrum", name: "PacinDrum", bundle: "PacinKids", tagline: "Percussion Memory Game", description: "Memory game with percussion sounds. Listen to the rhythm, play it back.", age: "5+", offline: true },
  { id: "pacinScribe", name: "PacinScribe", bundle: "PacinKids", tagline: "Cursive & Sticky Notes", description: "Writing practice for cursive skill building and sticky notes.", age: "5+", offline: true },
  { id: "pacinGleich", name: "PacinGleich", bundle: "PacinKids", tagline: "Image & Emoji Recall", description: "See it, remember it, match it. Visual memory trainer.", age: "5+", offline: true },

  { id: "pacinDrop", name: "PacinDrop", bundle: "PacinVanguard", tagline: "Stack & Pop Arcade", description: "Drop blocks, build lines, clear with perfect timing.", age: "8+", offline: true },
  { id: "pacinPath", name: "PacinPath", bundle: "PacinVanguard", tagline: "Kinetic Maze", description: "Tilt, guide and solve 100+ hand-built mazes.", age: "8+", offline: true },
  { id: "pacinPortal", name: "PacinPortal", bundle: "PacinVanguard", tagline: "Warp Gate Racer", description: "Portal, tunnel and warp sprint reflex racer.", age: "8+", offline: true },
  { id: "pacinBounce", name: "PacinBounce", bundle: "PacinVanguard", tagline: "Angle & Parabola Bumper Field", description: "Predict the bounce, bank the shot. Physics puzzle.", age: "8+", offline: true },
  { id: "pacinRiposte", name: "PacinRiposte", bundle: "PacinVanguard", tagline: "Swipe Fencing", description: "Parry, riposte, touche. Timing duel.", age: "11+", offline: true },
  { id: "pacinRC", name: "PacinRC", bundle: "PacinVanguard", tagline: "Radio-Control Racing", description: "RC racing with latency and inertia.", age: "8+", offline: true },
  { id: "pacinDrone", name: "PacinDRONE", bundle: "PacinVanguard", tagline: "Quad Drone Cargo Flight", description: "Lift, carry, deliver. Precision flight sim.", age: "11+", offline: true },

  { id: "pacinChess", name: "PacinChess", bundle: "PacinPrime", tagline: "WhatsApp Turn Play", description: "Async chess with notifications.", age: "10+", offline: true },
  { id: "pacinConquest", name: "PacinConquest", bundle: "PacinPrime", tagline: "North America World Domination", description: "Risk-style territory control on North America map.", age: "11+", offline: true },
  { id: "pacinGrounds", name: "PacinGrounds", bundle: "PacinPrime", tagline: "Market Survival", description: "Market sim - buy low, sell smart, survive the dip.", age: "11+", offline: true },
  { id: "pacinPoly", name: "PacinPoly", bundle: "PacinPrime", tagline: "40-Node Property Trading", description: "Property trading - trade, build, bankrupt. GTA Edition.", age: "11+", offline: true },
  { id: "pacinAuction", name: "PacinAUCTION", bundle: "PacinPrime", tagline: "Master Vault Lot Flipping", description: "Bid on mystery lots, flip for profit.", age: "11+", offline: true },
  { id: "pacinPoker", name: "PacinPoker", bundle: "PacinPrime", tagline: "Popular Poker Games", description: "Texas Holdem, Omaha and 5-Card Draw. Play-money only.", age: "11+", offline: true },
  { id: "pacinTrio", name: "PacinTrio", bundle: "PacinPrime", tagline: "Three-Tool Local Launch Pad", description: "PacinLeap, PacinPerimeter, and PacinChess in one local one-box hub.", age: "7+", offline: true },

  { id: "pacinHockey", name: "PacinHockey", bundle: "PacinFamily", tagline: "60FPS Air Hockey", description: "True physics air hockey. Solo vs Virtual Opponent or local duel.", age: "8+", offline: true },
  { id: "pacinPong", name: "PacinPong", bundle: "PacinFamily", tagline: "Local Two-Player Defense", description: "Classic paddle battle on one device.", age: "8+", offline: true },
  { id: "pacinYard", name: "PacinYard", bundle: "PacinFamily", tagline: "Yard Games Pack", description: "Dominoes, Ludi, Cee-lo and Find the Lady.", age: "8+", offline: true },
  { id: "pacinSpades", name: "PacinSpades", bundle: "PacinFamily", tagline: "Classic Card Game", description: "Classic partnership Spades with bid, cover and play.", age: "11+", offline: true },

  { id: "pacinWords", name: "PacinWords", bundle: "PacinLearn", tagline: "Premium-Tile Word Arcade", description: "Premium tiles, bigger words, bigger scores.", age: "8+", offline: true },
  { id: "pacinGraph", name: "PacinGraph", bundle: "PacinLearn", tagline: "World Sudoku Protocol", description: "Daily Sudoku from 4x4 to 9x9.", age: "8+", offline: true },
  { id: "pacinPoint", name: "PacinPoint", bundle: "PacinLearn", tagline: "4-Point Hard Lock", description: "Connect 4 points, lock the board. Tactical chain control.", age: "8+", offline: true },
  { id: "pacinLeap", name: "PacinLeap", bundle: "PacinLearn", tagline: "8x8 Tactical Override", description: "Checkers-style jump capture tactical board.", age: "8+", offline: true },
  { id: "pacinGrid", name: "PacinGrid", bundle: "PacinLearn", tagline: "3x3 Tactical Lock", description: "3x3 strategy evolved - outthink the grid.", age: "8+", offline: true },

  { id: "pacin3", name: "Pacin3", bundle: "PacinArcade", tagline: "8x8 Match-3 Puzzle", description: "8x8 cascade matcher - deeper board, bigger combos.", age: "5+", offline: true },
  { id: "pacinCar", name: "PacinCar", bundle: "PacinArcade", tagline: "Top-Down City Driving", description: "City loop, garage upgrades and parking challenges.", age: "8+", offline: true },
  { id: "pacinTruck", name: "PacinTRUCK", bundle: "PacinArcade", tagline: "Hauler Dock Runner", description: "Back in, dock, haul. Trucking logistics simulator.", age: "8+", offline: true },
  { id: "pacinPop", name: "PacinPop", bundle: "PacinArcade", tagline: "Tactile Bubble Decompression", description: "Pop, press and decompress. Sensory calm play.", age: "5+", offline: true },

  { id: "pacinSolitaire", name: "PacinSolitaire", bundle: "PacinCalm", tagline: "Frictionless Klondike", description: "Frictionless Klondike focus table.", age: "8+", offline: true },
  { id: "pacinBreathe", name: "PacinBreathe", bundle: "PacinCalm", tagline: "Guided Breath Sync", description: "Guided breath synchronization - inhale, hold, exhale.", age: "5+", offline: true },
  { id: "pacinFlow", name: "PacinFlow", bundle: "PacinCalm", tagline: "Breath, Task & Yoga Flow", description: "Breath, task and yoga flow protocols.", age: "8+", offline: true },
  { id: "pacinPeace", name: "PacinPeace", bundle: "PacinCalm", tagline: "5500 Peace Pack", description: "Humor, would-you-rather, tongue twisters, riddles, quotes and affirmations.", age: "5+", offline: true },
  { id: "pacinRally", name: "PacinRally", bundle: "PacinCalm", tagline: "Cognitive Pacing Drill", description: "Cognitive pacing drill - stay on rhythm and reset.", age: "8+", offline: true },

  { id: "pacinPerimeter", name: "PacinPerimeter", bundle: "PacinSports", tagline: "10x10 Fog of War", description: "Hunt and hide on a 10x10 hidden battlefield.", age: "11+", offline: true },
  { id: "pacinHopper", name: "PacinHopper", bundle: "PacinSports", tagline: "Hop, Dodge & Ride", description: "Hop, dodge and ride - classic cross-the-road arcade for kids.", age: "5+", offline: true },
  { id: "pacinPuzzle", name: "PacinPuzzle", bundle: "PacinLearn", tagline: "Four-Module Cognitive Puzzle Matrix", description: "Crossword, word search, assembly, and flashcard protocols.", age: "10+", offline: true },
  { id: "pacinWander", name: "PacinWander", bundle: "PacinSports", tagline: "Open Map Explorer", description: "Open map explorer - wander, discover, collect routes.", age: "8+", offline: true },

  { id: "pacinDoodle", name: "PacinDoodle", bundle: "PacinCreate", tagline: "Freehand Digital Canvas", description: "Zero-friction draw pad with pen, marker, layers and export.", age: "5+", offline: true },
  { id: "pacinMemo", name: "PacinMemo", bundle: "PacinCreate", tagline: "Private Notebook Vault", description: "Private notebook vault on device.", age: "8+", offline: true },
  { id: "pacinLog", name: "PacinLog", bundle: "PacinCreate", tagline: "Operator Journal", description: "Offline operator journal and sticky board.", age: "11+", offline: true },
  { id: "pacinCraft", name: "PacinCraft", bundle: "PacinCreate", tagline: "Build & Craft Studio", description: "Build and craft studio - design, assemble and decorate.", age: "5+", offline: true },

  { id: "pacinGin", name: "PacinGin", bundle: "PacinParty", tagline: "Pattern-Recognition Rummy", description: "Gin Rummy flow - meld and knock.", age: "11+", offline: true },
  { id: "pacinCantina", name: "PacinCantina", bundle: "PacinParty", tagline: "Italian Briscola & Scopone", description: "Italian Briscola and Scopone archive.", age: "11+", offline: true },
  { id: "pacinPatch", name: "PacinPatch", bundle: "PacinParty", tagline: "Point Protocol", description: "Point Protocol - instant calm press.", age: "5+", offline: true },
  { id: "pacinShadow", name: "PacinShadow", bundle: "PacinParty", tagline: "Silhouette ID Challenge", description: "Guess the grayscale silhouette - visual recognition for early learners.", age: "5+", offline: true },

  { id: "pacinVault", name: "PacinVault", bundle: "PacinTools", tagline: "Secure Personal Data Vault", description: "Local Operator managed encrypted database. Face ID locked, offline search.", age: "11+", offline: true },
  { id: "pacinPulse", name: "PacinPulse", bundle: "PacinTools", tagline: "Multi Frequency Health Tool", description: "Multi frequency health tool. Custom tone, pulse and breathing sessions.", age: "11+", offline: true },
  { id: "pacinTrack", name: "PacinTrack", bundle: "PacinTools", tagline: "Time, Mileage & Reports", description: "Local time, mileage and operator reports.", age: "11+", offline: true },
  { id: "pacinGear", name: "PacinGear", bundle: "PacinTools", tagline: "Equipment Tracker", description: "Local equipment ownership, location and value tracker.", age: "11+", offline: true },
  { id: "pacinSort", name: "PacinSort", bundle: "PacinTools", tagline: "Value-Sorting Decision Trainer", description: "Value-sorting decision trainer - sort what matters.", age: "11+", offline: true },
  { id: "pacinFIT", name: "PacinFIT", bundle: "PacinTools", tagline: "Movement Coach", description: "Local movement coach, routines and logs.", age: "11+", offline: true },
  { id: "pacinGarden", name: "PacinGarden", bundle: "PacinTools", tagline: "Home & Garden Simulator", description: "Design front-yard, back-yard and raised beds, pick soil, season and sun, plant real varieties.", age: "5+", offline: true },

  { id: "pacinArk", name: "PacinARK", bundle: "System", tagline: "Master Vault · Package Router", description: "Bundles manager - control deck for all modules. Create custom Arks, set age gate, time limits. 100% OFFLINE.", age: "All", offline: true, isManager: true },
];

// Canonical final cross-bundle memberships. Modules may intentionally appear
// in more than one bundle; this map preserves the supplied operator taxonomy.
export const PACIN_FINAL_BUNDLES = {
  PacinKids: ["PacinChef", "PacinDrum", "PacinPets", "PacinScribe", "PacinGleich", "PacinSort", "PacinPuzzle", "PacinBounce", "PacinPoint", "PacinGrid"],
  PacinVanguard: ["PacinBounce", "PacinDrop", "PacinPong", "PacinDrum", "PacinHockey", "PacinCar", "PacinPath", "PacinChess"],
  PacinPrime: ["PacinChess", "PacinGraph", "PacinPulse", "PacinFlow", "PacinCantina", "PacinScribe", "PacinBreathe"],
  PacinFamily: ["PacinChess", "PacinCantina", "PacinPong", "PacinSolitaire", "PacinTrio", "PacinSpades", "PacinHockey", "PacinLeap", "PacinWords"],
  PacinLearn: ["PacinGraph", "PacinScribe", "PacinMemo", "PacinLog", "PacinVault", "PacinChess"],
  PacinArcade: ["PacinBounce", "PacinDrop", "PacinPath", "PacinCar", "PacinPortal", "PacinRiposte", "PacinDrone", "PacinTruck", "PacinRC", "PacinHopper", "Pacin3"],
  PacinCalm: ["PacinSolitaire", "PacinPerimeter", "PacinPulse", "PacinSpades", "PacinBreathe", "PacinPatch"],
  PacinSports: ["PacinHockey", "PacinPong", "PacinCar", "PacinPath"],
  PacinCreate: ["PacinScribe", "PacinMemo", "PacinLog", "PacinDoodle"],
  PacinParty: ["PacinPong", "PacinDrum", "PacinCantina", "PacinChess", "PacinLeap", "PacinHockey", "PacinGrid", "PacinPoint"],
} as const;

export type PacinFinalBundle = keyof typeof PACIN_FINAL_BUNDLES;

// BUNDLES - neutral operator copy - UI reads subtitle from here
export const PACIN_BUNDLES = [
  { id: "PacinKids", label: "PacinKids", age: "5-10", subtitle: "Big Buttons, Simple", count: 5 },
  { id: "PacinVanguard", label: "PacinVanguard", age: "11-17", subtitle: "Arcade, Speed, Sports", count: 7 },
  { id: "PacinPrime", label: "PacinPrime", age: "Grown Folks", subtitle: "Strategy, Cards, Focus", count: 7 },
  { id: "PacinFamily", label: "PacinFamily", age: "All", subtitle: "Multi-Gen - 2-4 Player Games", count: 4 },
  { id: "PacinLearn", label: "PacinLearn", age: "5 to Grown Folks", subtitle: "Math, Words, Logic", count: 5 },
  { id: "PacinArcade", label: "PacinArcade", age: "8 to Grown Folks", subtitle: "Pop, Retro, High Score", count: 4 },
  { id: "PacinCalm", label: "PacinCalm", age: "10 to Grown Folks", subtitle: "Sudoku, Solitaire, Focus", count: 5 },
  { id: "PacinSports", label: "PacinSports", age: "8 to Grown Folks", subtitle: "Hockey, Pong, Racing", count: 4 },
  { id: "PacinCreate", label: "PacinCreate", age: "5 to Grown Folks", subtitle: "Scribe, Notes, Drawing, Stories", count: 4 },
  { id: "PacinParty", label: "PacinParty", age: "All", subtitle: "Quick Play, Party Mode, Timers", count: 4 },
  { id: "PacinTools", label: "PacinTools", age: "All", subtitle: "Operator Tools & Vault", count: 7 },
  { id: "System", label: "PacinARK OS", age: "All", subtitle: "Master Vault - Package Router - 100% OFFLINE", count: 1 },
];
