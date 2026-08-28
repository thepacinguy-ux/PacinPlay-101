export interface PropertyNode {
  id: number;
  name: string;
  subtitle: string;
  category: "anchor" | "tier1" | "tier2" | "tier3" | "apex" | "utility" | "transit" | "tactical";
  price: number;
  baseRent: number;
  solarRentMultiplier: [number, number, number, number];
  apexRent: number;
  solarCost: number;
  ownerId: string | null;
  solarNodes: number;
  hasApexCommandCenter: boolean;
}

export interface Operator {
  operatorID: string;
  name: string;
  tokenEmoji: string;
  tokenName: string;
  tokenColor?: string;
  kineticCapital: number;
  currentPosition: number;
  ownedAssets: number[];
  inMentalSludge: boolean;
  mentalSludgeTurns: number;
  isAI: boolean;
}

export interface TacticalCard {
  id: string;
  title: string;
  description: string;
  cardType: "reward" | "penalty" | "movement";
  amount?: number;
  targetPosition?: number;
}

export interface PacinPolyAvatar {
  id: string;
  emoji: string;
  name: string;
  color: string;
}

export const PACINPOLY_AVATARS: PacinPolyAvatar[] = [
  { id: "maple", emoji: "🍁", name: "The Obsidian Maple Leaf", color: "#1e293b" },
  { id: "moose", emoji: "🦌", name: "The Geometric Moose", color: "#b45309" },
  { id: "tower", emoji: "🗼", name: "The CN Tower Spire", color: "#0284c7" },
  { id: "streetcar", emoji: "🚊", name: "The TTC Streetcar", color: "#dc2626" },
  { id: "camera", emoji: "📷", name: "The Sony Full-Frame Camera", color: "#0f172a" },
  { id: "turntable", emoji: "💽", name: "The DJ Turntable Platter", color: "#eab308" },
  { id: "staff", emoji: "🪄", name: "The Cherrywood Spirit Staff", color: "#78350f" },
  { id: "tamiya", emoji: "🏎️", name: "The RC Tamiya Car", color: "#2563eb" },
];

export const PACINPOLY_AI_ROSTER = [
  { operatorID: "demmy", name: "Demmy", subtitle: "The Solid Profiler", description: "Plays universally sound, principal chess. Focuses on development, center control, and exploiting blunders.", difficulty: 3, avatarId: "maple" },
  { operatorID: "ohelle", name: "OhElle", subtitle: "The Tactical Attacker", description: "Plays sharp, highly tactical lines and seeks early initiative, open files, and direct mating nets.", difficulty: 4, avatarId: "moose" },
  { operatorID: "ryegee", name: "Rye Gee", subtitle: "The Prophylactic Defender", description: "Over-defends key squares, maintains pawn structure, and denies counterplay through positional grinding.", difficulty: 4, avatarId: "tower" },
  { operatorID: "kaygee", name: "Kay Gee", subtitle: "The Positional Master", description: "Uses quiet maneuvering chess, minor-piece activity, and pawn weaknesses to squeeze active squares.", difficulty: 5, avatarId: "streetcar" },
  { operatorID: "jalissagee", name: "Jalisa Gee", subtitle: "The Gambit Player", description: "Specializes in sharp theoretical traps and murky opening lines that reward tactical alertness.", difficulty: 4, avatarId: "camera" },
  { operatorID: "ayegee", name: "Aye Gee", subtitle: "The Romantic Attacker", description: "Sacrifices material for development leads, king exposure, and absolute tactical chaos.", difficulty: 4, avatarId: "turntable" },
  { operatorID: "onyx", name: "Onyx", subtitle: "The Endgame Technician", description: "Forces simplifications and converts small advantages in drawn-out endgame scenarios.", difficulty: 5, avatarId: "staff" },
  { operatorID: "electrojen", name: "Electro Jen", subtitle: "The Initiative Player", description: "Focuses on tempo and forcing moves—checks, captures, and threats that deny counterplay.", difficulty: 4, avatarId: "tamiya" },
  { operatorID: "daylynn", name: "Daylynn", subtitle: "The Frequency Disruptor", description: "Creates chaotic center complications and overloads your mental bandwidth with relentless tactical noise.", difficulty: 5, avatarId: "maple" },
  { operatorID: "tee", name: "Tee", subtitle: "The Kinetic Sniper", description: "Delivers precise, high-IQ aggression with coordinated forcing moves and little margin for error.", difficulty: 5, avatarId: "moose" },
] as const;

export type PacinPolyAIProfile = (typeof PACINPOLY_AI_ROSTER)[number];

const getAvatar = (avatarId: string) => PACINPOLY_AVATARS.find((avatar) => avatar.id === avatarId) || PACINPOLY_AVATARS[0];

export type PacinPolyOperatorOptions = {
  startingCapital?: number;
  humanBadgeColor?: string;
};

export function createPacinPolyOperators(humanAvatarId = "fox", humanName = "You", selectedOpponentIds?: string[], options: PacinPolyOperatorOptions = {}): Operator[] {
  const humanAvatar = getAvatar(humanAvatarId);
  const startingCapital = options.startingCapital ?? 1500;
  const selectedRoster = selectedOpponentIds?.length
    ? PACINPOLY_AI_ROSTER.filter((profile) => selectedOpponentIds.includes(profile.operatorID))
    : PACINPOLY_AI_ROSTER;
  return [
    { operatorID: "human", name: humanName.trim().slice(0, 32) || "You", tokenEmoji: humanAvatar.emoji, tokenName: `${humanAvatar.name} Avatar`, tokenColor: options.humanBadgeColor || humanAvatar.color, kineticCapital: startingCapital, currentPosition: 0, ownedAssets: [], inMentalSludge: false, mentalSludgeTurns: 0, isAI: false },
    ...selectedRoster.map((profile) => {
      const avatar = getAvatar(profile.avatarId);
      return { operatorID: profile.operatorID, name: profile.name, tokenEmoji: avatar.emoji, tokenName: `${avatar.name} Avatar`, tokenColor: avatar.color, kineticCapital: startingCapital, currentPosition: 0, ownedAssets: [], inMentalSludge: false, mentalSludgeTurns: 0, isAI: true };
    }),
  ];
}

export function createPacinPolyLocalOperators(count = 4, humanAvatarId = "fox", humanName = "You", options: PacinPolyOperatorOptions = {}): Operator[] {
  const safeCount = Math.min(8, Math.max(4, Math.round(count)));
  const startingCapital = options.startingCapital ?? 1500;
  const roster = Array.from({ length: safeCount }, (_, index) => {
    const avatar = getAvatar(index === 0 ? humanAvatarId : PACINPOLY_AVATARS[(index + 1) % PACINPOLY_AVATARS.length].id);
    return {
      operatorID: index === 0 ? "human" : `local-${index}`,
      name: index === 0 ? humanName.trim().slice(0, 32) || "You" : `Local Operator ${index + 1}`,
      tokenEmoji: avatar.emoji,
      tokenName: `${avatar.name} Avatar`,
      tokenColor: index === 0 ? options.humanBadgeColor || avatar.color : avatar.color,
      kineticCapital: startingCapital,
      currentPosition: 0,
      ownedAssets: [],
      inMentalSludge: false,
      mentalSludgeTurns: 0,
      isAI: false,
    } satisfies Operator;
  });
  return roster;
}

export function migratePacinPolyOperators(savedOperators: any[], humanAvatarId = "fox", humanName = "You", selectedOpponentIds?: string[], options: PacinPolyOperatorOptions = {}): Operator[] {
  const fresh = createPacinPolyOperators(humanAvatarId, humanName, selectedOpponentIds, options);
  if (!Array.isArray(savedOperators)) return fresh;
  return fresh.map((operator, index) => {
    const saved = savedOperators.find((candidate: any) => candidate?.operatorID === operator.operatorID) || (index > 0 ? savedOperators[index] : savedOperators[0]);
    if (!saved) return operator;
    return {
      ...operator,
      tokenColor: typeof saved.tokenColor === "string" ? saved.tokenColor : operator.tokenColor,
      kineticCapital: typeof saved.kineticCapital === "number" ? saved.kineticCapital : operator.kineticCapital,
      currentPosition: typeof saved.currentPosition === "number" ? saved.currentPosition : operator.currentPosition,
      ownedAssets: Array.isArray(saved.ownedAssets) ? saved.ownedAssets : operator.ownedAssets,
      inMentalSludge: Boolean(saved.inMentalSludge),
      mentalSludgeTurns: typeof saved.mentalSludgeTurns === "number" ? saved.mentalSludgeTurns : 0,
    };
  });
}

export const TACTICAL_CARDS: TacticalCard[] = [
  {
    id: "card-1",
    title: "Visual Hard-Lock",
    description: "You successfully executed a visual hard-lock. Collect $200 KC.",
    cardType: "reward",
    amount: 200,
  },
  {
    id: "card-2",
    title: "Strobe Battery Failure",
    description: "Strobe battery failure during a high-stakes portrait shoot. Pay $150 KC in lost cognitive capital.",
    cardType: "penalty",
    amount: 150,
  },
  {
    id: "card-3",
    title: "System Overload",
    description: "You got caught in the mental sludge! Proceed directly to Node 10.",
    cardType: "movement",
    targetPosition: 10,
  },
  {
    id: "card-4",
    title: "Eaton Centre Deal",
    description: "Found an incredible gear deal at the Eaton Centre! Collect $100 KC.",
    cardType: "reward",
    amount: 100,
  },
  {
    id: "card-5",
    title: "TTC Delay",
    description: "TTC DELAY: Pay $50 KC for an Uber transfer through the traffic grid.",
    cardType: "penalty",
    amount: 50,
  },
  {
    id: "card-6",
    title: "Point Protocol Initiation",
    description: "Advance directly to Point Protocol Initiation (GO Node 0) and collect $200 KC.",
    cardType: "movement",
    targetPosition: 0,
  },
  {
    id: "card-7",
    title: "6ix Buzz",
    description: "6IX BUZZ: Your signal cuts through the city. Collect $100 KC.",
    cardType: "reward",
    amount: 100,
  },
  {
    id: "card-8",
    title: "DVP Gridlock",
    description: "DVP GRIDLOCK: Operational traffic friction drains $75 KC.",
    cardType: "penalty",
    amount: 75,
  },
];

export const PACINPOLY_BOARD: PropertyNode[] = [
  { id: 0, name: "Point Protocol Initiation", subtitle: "Collect $200 KC Salary on Pass", category: "anchor", price: 0, baseRent: 0, solarRentMultiplier: [0,0,0,0], apexRent: 0, solarCost: 0, ownerId: null, solarNodes: 0, hasApexCommandCenter: false },
  { id: 1, name: "Kensington Market", subtitle: "Bohemian Vibe", category: "tier1", price: 60, baseRent: 6, solarRentMultiplier: [30, 90, 270, 400], apexRent: 550, solarCost: 50, ownerId: null, solarNodes: 0, hasApexCommandCenter: false },
  { id: 2, name: "Tactical Node", subtitle: "Chance / Tactical Card", category: "tactical", price: 0, baseRent: 0, solarRentMultiplier: [0,0,0,0], apexRent: 0, solarCost: 0, ownerId: null, solarNodes: 0, hasApexCommandCenter: false },
  { id: 3, name: "The Annex", subtitle: "Victorian Streets", category: "tier1", price: 60, baseRent: 8, solarRentMultiplier: [40, 100, 300, 450], apexRent: 600, solarCost: 50, ownerId: null, solarNodes: 0, hasApexCommandCenter: false },
  { id: 4, name: "Operational Tax", subtitle: "Pay $200 KC Infrastructure Fee", category: "tactical", price: 0, baseRent: 0, solarRentMultiplier: [0,0,0,0], apexRent: 0, solarCost: 0, ownerId: null, solarNodes: 0, hasApexCommandCenter: false },
  { id: 5, name: "Union Station", subtitle: "GO Transit Hub", category: "transit", price: 200, baseRent: 25, solarRentMultiplier: [50, 100, 150, 200], apexRent: 250, solarCost: 100, ownerId: null, solarNodes: 0, hasApexCommandCenter: false },
  { id: 6, name: "Scarborough Bluffs", subtitle: "Lakefront Cliffs", category: "tier1", price: 100, baseRent: 12, solarRentMultiplier: [60, 180, 500, 700], apexRent: 900, solarCost: 50, ownerId: null, solarNodes: 0, hasApexCommandCenter: false },
  { id: 7, name: "Tactical Node", subtitle: "Chance / Tactical Card", category: "tactical", price: 0, baseRent: 0, solarRentMultiplier: [0,0,0,0], apexRent: 0, solarCost: 0, ownerId: null, solarNodes: 0, hasApexCommandCenter: false },
  { id: 8, name: "Yorkville", subtitle: "Luxury Boutiques", category: "tier1", price: 100, baseRent: 16, solarRentMultiplier: [80, 220, 600, 800], apexRent: 1000, solarCost: 50, ownerId: null, solarNodes: 0, hasApexCommandCenter: false },
  { id: 9, name: "Queen West", subtitle: "Art & Indie Culture", category: "tier1", price: 120, baseRent: 18, solarRentMultiplier: [90, 250, 700, 875], apexRent: 1050, solarCost: 50, ownerId: null, solarNodes: 0, hasApexCommandCenter: false },

  { id: 10, name: "The Mental Sludge", subtitle: "Holding Zone / Just Visiting", category: "anchor", price: 0, baseRent: 0, solarRentMultiplier: [0,0,0,0], apexRent: 0, solarCost: 0, ownerId: null, solarNodes: 0, hasApexCommandCenter: false },
  { id: 11, name: "Distillery District", subtitle: "Historic Brick Lanes", category: "tier2", price: 140, baseRent: 22, solarRentMultiplier: [110, 330, 800, 975], apexRent: 1150, solarCost: 100, ownerId: null, solarNodes: 0, hasApexCommandCenter: false },
  { id: 12, name: "The 6-Panel Ryobi Solar Array", subtitle: "Utility Node", category: "utility", price: 150, baseRent: 0, solarRentMultiplier: [0,0,0,0], apexRent: 0, solarCost: 0, ownerId: null, solarNodes: 0, hasApexCommandCenter: false },
  { id: 13, name: "High Park", subtitle: "Cherry Blossoms & Zoo", category: "tier2", price: 140, baseRent: 22, solarRentMultiplier: [110, 330, 800, 975], apexRent: 1150, solarCost: 100, ownerId: null, solarNodes: 0, hasApexCommandCenter: false },
  { id: 14, name: "Toronto Islands", subtitle: "Center Island & Beaches", category: "tier2", price: 160, baseRent: 24, solarRentMultiplier: [120, 360, 850, 1025], apexRent: 1200, solarCost: 100, ownerId: null, solarNodes: 0, hasApexCommandCenter: false },
  { id: 15, name: "Square One GO", subtitle: "GO Transit Hub", category: "transit", price: 200, baseRent: 25, solarRentMultiplier: [50, 100, 150, 200], apexRent: 250, solarCost: 100, ownerId: null, solarNodes: 0, hasApexCommandCenter: false },
  { id: 16, name: "Mississauga Square One", subtitle: "Square One Shopping Centre", category: "tier2", price: 180, baseRent: 26, solarRentMultiplier: [130, 390, 900, 1100], apexRent: 1275, solarCost: 100, ownerId: null, solarNodes: 0, hasApexCommandCenter: false },
  { id: 17, name: "Tactical Node", subtitle: "Chance / Tactical Card", category: "tactical", price: 0, baseRent: 0, solarRentMultiplier: [0,0,0,0], apexRent: 0, solarCost: 0, ownerId: null, solarNodes: 0, hasApexCommandCenter: false },
  { id: 18, name: "Brampton Heart Lake", subtitle: "Heart Lake Park", category: "tier2", price: 180, baseRent: 26, solarRentMultiplier: [130, 390, 900, 1100], apexRent: 1275, solarCost: 100, ownerId: null, solarNodes: 0, hasApexCommandCenter: false },
  { id: 19, name: "Richmond Green Park", subtitle: "Richmond Hill", category: "tier2", price: 200, baseRent: 28, solarRentMultiplier: [150, 450, 1000, 1200], apexRent: 1400, solarCost: 100, ownerId: null, solarNodes: 0, hasApexCommandCenter: false },

  { id: 20, name: "The Macro State", subtitle: "Free Decompression Zone", category: "anchor", price: 0, baseRent: 0, solarRentMultiplier: [0,0,0,0], apexRent: 0, solarCost: 0, ownerId: null, solarNodes: 0, hasApexCommandCenter: false },
  { id: 21, name: "Vaughan Mills", subtitle: "Shopping & Wonderland", category: "tier3", price: 220, baseRent: 32, solarRentMultiplier: [175, 500, 1100, 1300], apexRent: 1500, solarCost: 150, ownerId: null, solarNodes: 0, hasApexCommandCenter: false },
  { id: 22, name: "Tactical Node", subtitle: "Chance / Tactical Card", category: "tactical", price: 0, baseRent: 0, solarRentMultiplier: [0,0,0,0], apexRent: 0, solarCost: 0, ownerId: null, solarNodes: 0, hasApexCommandCenter: false },
  { id: 23, name: "Markham Pacific Mall", subtitle: "Pacific Mall", category: "tier3", price: 220, baseRent: 32, solarRentMultiplier: [175, 500, 1100, 1300], apexRent: 1500, solarCost: 150, ownerId: null, solarNodes: 0, hasApexCommandCenter: false },
  { id: 24, name: "Edwards Gardens", subtitle: "Botanical Oasis", category: "tier3", price: 240, baseRent: 34, solarRentMultiplier: [200, 550, 1200, 1400], apexRent: 1600, solarCost: 150, ownerId: null, solarNodes: 0, hasApexCommandCenter: false },
  { id: 25, name: "Goreway GO", subtitle: "GO Transit Hub", category: "transit", price: 200, baseRent: 25, solarRentMultiplier: [50, 100, 150, 200], apexRent: 250, solarCost: 100, ownerId: null, solarNodes: 0, hasApexCommandCenter: false },
  { id: 26, name: "Rouge National Park", subtitle: "Urban Wilderness", category: "tier3", price: 260, baseRent: 36, solarRentMultiplier: [220, 600, 1300, 1500], apexRent: 1700, solarCost: 150, ownerId: null, solarNodes: 0, hasApexCommandCenter: false },
  { id: 27, name: "Toronto Eaton Centre", subtitle: "Retail Hub", category: "tier3", price: 260, baseRent: 36, solarRentMultiplier: [220, 600, 1300, 1500], apexRent: 1700, solarCost: 150, ownerId: null, solarNodes: 0, hasApexCommandCenter: false },
  { id: 28, name: "The Kinetic PA & Audio Matrix", subtitle: "Utility Node", category: "utility", price: 150, baseRent: 0, solarRentMultiplier: [0,0,0,0], apexRent: 0, solarCost: 0, ownerId: null, solarNodes: 0, hasApexCommandCenter: false },
  { id: 29, name: "Rogers Centre", subtitle: "Home of the Blue Jays", category: "tier3", price: 280, baseRent: 38, solarRentMultiplier: [240, 650, 1400, 1600], apexRent: 1800, solarCost: 150, ownerId: null, solarNodes: 0, hasApexCommandCenter: false },

  { id: 30, name: "System Overload", subtitle: "Directs Operator to Node 10", category: "anchor", price: 0, baseRent: 0, solarRentMultiplier: [0,0,0,0], apexRent: 0, solarCost: 0, ownerId: null, solarNodes: 0, hasApexCommandCenter: false },
  { id: 31, name: "Yonge-Dundas Square", subtitle: "Toronto's Times Square", category: "tier3", price: 300, baseRent: 40, solarRentMultiplier: [260, 700, 1500, 1750], apexRent: 1900, solarCost: 200, ownerId: null, solarNodes: 0, hasApexCommandCenter: false },
  { id: 32, name: "Financial District", subtitle: "Bay Street Towers", category: "tier3", price: 300, baseRent: 40, solarRentMultiplier: [260, 700, 1500, 1750], apexRent: 1900, solarCost: 200, ownerId: null, solarNodes: 0, hasApexCommandCenter: false },
  { id: 33, name: "Tactical Node", subtitle: "Chance / Tactical Card", category: "tactical", price: 0, baseRent: 0, solarRentMultiplier: [0,0,0,0], apexRent: 0, solarCost: 0, ownerId: null, solarNodes: 0, hasApexCommandCenter: false },
  { id: 34, name: "Markham GO", subtitle: "GO Transit Hub", category: "transit", price: 200, baseRent: 25, solarRentMultiplier: [50, 100, 150, 200], apexRent: 250, solarCost: 100, ownerId: null, solarNodes: 0, hasApexCommandCenter: false },
  { id: 35, name: "CN Tower", subtitle: "Downtown Landmark", category: "apex", price: 350, baseRent: 50, solarRentMultiplier: [350, 900, 1600, 1850], apexRent: 2000, solarCost: 200, ownerId: null, solarNodes: 0, hasApexCommandCenter: false },
  { id: 36, name: "Tactical Node", subtitle: "Chance / Tactical Card", category: "tactical", price: 0, baseRent: 0, solarRentMultiplier: [0,0,0,0], apexRent: 0, solarCost: 0, ownerId: null, solarNodes: 0, hasApexCommandCenter: false },
  { id: 37, name: "Arrow Glasgow Photo Studios", subtitle: "Studio Apex Hub", category: "apex", price: 375, baseRent: 60, solarRentMultiplier: [400, 1000, 1750, 2000], apexRent: 2200, solarCost: 200, ownerId: null, solarNodes: 0, hasApexCommandCenter: false },
  { id: 38, name: "Luxury Operational Tax", subtitle: "Pay $100 KC System Fee", category: "tactical", price: 0, baseRent: 0, solarRentMultiplier: [0,0,0,0], apexRent: 0, solarCost: 0, ownerId: null, solarNodes: 0, hasApexCommandCenter: false },
  { id: 39, name: "The Hotboxed Broadcast Center", subtitle: "Ultimate Apex Command", category: "apex", price: 400, baseRent: 70, solarRentMultiplier: [500, 1100, 1900, 2200], apexRent: 2500, solarCost: 200, ownerId: null, solarNodes: 0, hasApexCommandCenter: false },
];

export function calculateRent(property: PropertyNode, board: PropertyNode[], diceRollTotal: number = 7): number {
  if (property.category === "transit") {
    if (!property.ownerId) return 0;
    const transitStations = board.filter((b: PropertyNode) => b.category === "transit" && b.ownerId === property.ownerId).length;
    return [25, 50, 100, 200][Math.max(0, transitStations - 1)] || 25;
  }
  if (property.category === "utility") {
    if (!property.ownerId) return 0;
    const utilitiesOwned = board.filter((b: PropertyNode) => b.category === "utility" && b.ownerId === property.ownerId).length;
    return utilitiesOwned >= 2 ? diceRollTotal * 20 : diceRollTotal * 10;
  }
  if (property.hasApexCommandCenter) {
    return property.apexRent;
  }
  if (property.solarNodes > 0) {
    return property.solarRentMultiplier[property.solarNodes - 1] || property.baseRent;
  }
  return property.baseRent;
}

export function migrateTorontoSave(savedBoard: any[]): PropertyNode[] {
  return PACINPOLY_BOARD.map((node) => {
    const found = savedBoard.find((b: any) => b.id === node.id || b.id === node.name);
    if (found) {
      return {
        ...node,
        ownerId: found.ownerId !== undefined ? found.ownerId : (found.owner || null),
        solarNodes: found.solarNodes !== undefined ? found.solarNodes : (found.houses || 0),
        hasApexCommandCenter: found.hasApexCommandCenter !== undefined ? found.hasApexCommandCenter : (found.hasHotel || false),
      };
    }
    return node;
  });
}


/**
 * Legacy Toronto Trade compatibility exports.
 *
 * The hosted game now uses PACINPOLY_BOARD and TACTICAL_CARDS, but these
 * lightweight aliases keep older saved-game tooling and tests readable while
 * the 40-node GTA engine evolves independently.
 */
export interface LegacyTorontoTile {
  id: string;
  name: string;
  owner: string | null;
  [key: string]: unknown;
}

export const BOARD_TILES: LegacyTorontoTile[] = [
  { id: "cn_tower", name: "CN Tower", owner: null },
  { id: "eaton_centre", name: "Toronto Eaton Centre", owner: null },
  { id: "rogers_centre", name: "Rogers Centre", owner: null },
  { id: "yonge_dundas", name: "Yonge-Dundas Square", owner: null },
  { id: "financial_district", name: "Financial District", owner: null },
  { id: "kensington", name: "Kensington Market", owner: null },
  { id: "annex", name: "The Annex", owner: null },
  { id: "yorkville", name: "Yorkville", owner: null },
  { id: "queen_west", name: "Queen West", owner: null },
  { id: "distillery", name: "Distillery District", owner: null },
  { id: "mississauga", name: "Mississauga Square One", owner: null },
  { id: "brampton", name: "Brampton Heart Lake", owner: null },
  { id: "markham", name: "Markham Pacific Mall", owner: null },
  { id: "richmond_hill", name: "Richmond Green Park", owner: null },
  { id: "vaughan", name: "Vaughan Mills", owner: null },
  { id: "high_park", name: "High Park", owner: null },
  { id: "toronto_islands", name: "Toronto Islands", owner: null },
  { id: "rouge", name: "Rouge National Park", owner: null },
  { id: "edwards_gardens", name: "Edwards Gardens", owner: null },
  { id: "scarborough_bluffs", name: "Scarborough Bluffs", owner: null },
  { id: "toronto_hydro", name: "Toronto Hydro", owner: null },
  { id: "toronto_water", name: "Toronto Water", owner: null },
  { id: "rr_union", name: "Union Station GO", owner: null },
  { id: "rr_square_one", name: "Square One GO Station", owner: null },
  { id: "rr_goreway", name: "Goreway Station GO", owner: null },
  { id: "rr_markham", name: "Markham GO Station", owner: null },
];

export const TOKENS = [
  { id: "leafs", name: "Toronto Maple Leafs jersey" },
  { id: "ttc", name: "TTC token" },
  { id: "cn", name: "CN Tower" },
  { id: "beaver", name: "Beaver" },
  { id: "timhortons", name: "Tim Hortons coffee cup" },
];

export const CHANCE_CARDS = [
  { id: "chance-traffic", text: "You’ve been caught in traffic! Pay $50." },
  { id: "chance-eaton", text: "Found a great deal at the Eaton Centre! Collect $100." },
  { id: "chance-repairs", text: "Your car needs repairs! Pay $150." },
];

export const COMMUNITY_CHEST_CARDS = [
  { id: "chest-refund", text: "You received a tax refund! Collect $200." },
  { id: "chest-restaurant", text: "Your favorite restaurant closed. Lose $50." },
  { id: "chest-concert", text: "You’ve won a concert ticket! Collect $100." },
];

export function mergeSavedTorontoProperties(savedTiles: LegacyTorontoTile[]): LegacyTorontoTile[] {
  const markham = BOARD_TILES.find((tile) => tile.id === "rr_markham");
  const merged = savedTiles.map((tile) => ({ ...tile }));
  if (markham && !merged.some((tile) => tile.id === markham.id)) {
    merged.push({ ...markham });
  }
  return merged;
}


/**
 * Maps the 40-node circuit onto an 11x11 perimeter grid for the live 2D board.
 * Node order remains clockwise: top edge, right edge, bottom edge, then left edge.
 */
export function getPacinPolyBoardCoordinate(nodeId: number): { row: number; column: number } {
  const perimeter: Array<{ row: number; column: number }> = [];

  for (let column = 1; column <= 11; column += 1) {
    perimeter.push({ row: 1, column });
  }
  for (let row = 2; row <= 10; row += 1) {
    perimeter.push({ row, column: 11 });
  }
  for (let column = 11; column >= 1; column -= 1) {
    perimeter.push({ row: 11, column });
  }
  for (let row = 10; row >= 2; row -= 1) {
    perimeter.push({ row, column: 1 });
  }

  return perimeter[nodeId] ?? { row: 6, column: 6 };
}
