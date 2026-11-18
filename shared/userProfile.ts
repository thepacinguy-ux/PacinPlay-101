export type UserAvatar = {
  id: string;
  emoji: string;
  name: string;
  color: string;
};

export type UserProfile = {
  name: string;
  avatarId: string;
  badgeColor: string;
};

export type LoadoutModule = {
  id: string;
  name: string;
  route: string;
  icon: string;
  color: string;
  description: string;
};

export const PROFILE_STORAGE_KEY = "pacinggame:user-profile:v1";
export const LOADOUT_STORAGE_KEY = "pacin_profile_loadout_v2";

export const PROFILE_BADGE_COLORS = [
  { id: "orange", name: "Signal Orange", value: "#f97316" },
  { id: "sky", name: "Sky Blue", value: "#0ea5e9" },
  { id: "violet", name: "Electric Violet", value: "#8b5cf6" },
  { id: "green", name: "Circuit Green", value: "#10b981" },
  { id: "pink", name: "Hot Pink", value: "#ec4899" },
  { id: "gold", name: "Kinetic Gold", value: "#eab308" },
] as const;

export const PROFILE_AVATARS: UserAvatar[] = [
  { id: "fox", emoji: "🦊", name: "Fox", color: "#f97316" },
  { id: "lion", emoji: "🦁", name: "Lion", color: "#eab308" },
  { id: "panda", emoji: "🐼", name: "Panda", color: "#334155" },
  { id: "tiger", emoji: "🐯", name: "Tiger", color: "#f59e0b" },
  { id: "eagle", emoji: "🦅", name: "Eagle", color: "#2563eb" },
  { id: "wolf", emoji: "🐺", name: "Wolf", color: "#64748b" },
  { id: "octopus", emoji: "🐙", name: "Octopus", color: "#db2777" },
  { id: "robot", emoji: "🤖", name: "Robot", color: "#0891b2" },
  { id: "brain", emoji: "🧠", name: "Brain", color: "#9333ea" },
  { id: "fire", emoji: "🔥", name: "Fire", color: "#dc2626" },
];

export const LOADOUT_MODULES: LoadoutModule[] = [
  { id: "conquest", name: "PacinConquest", route: "/conquest", icon: "🌍", color: "#f97316", description: "World domination" },
  { id: "garden", name: "PacinGarden", route: "/garden", icon: "🌱", color: "#66bb6a", description: "Yard + veg sim" },
  { id: "words", name: "PacinWords", route: "/words", icon: "📝", color: "#40c4ff", description: "Scrabble arena" },
  { id: "shadow", name: "PacinShadow", route: "/shadow", icon: "👻", color: "#ce93d8", description: "Silhouette guessing" },
  { id: "pets", name: "PacinPets", route: "/pets", icon: "🐾", color: "#ffc93c", description: "Pet care" },
  { id: "chef", name: "PacinChef", route: "/chef", icon: "🍳", color: "#ff7043", description: "Cooking rush" },
  { id: "pulse", name: "PacinPulse", route: "/pulse", icon: "◌", color: "#2dd4cf", description: "Wellness pause" },
  { id: "fit", name: "PacinTrack", route: "/track", icon: "💪", color: "#8bc34a", description: "Operator reports" },
  { id: "ark", name: "PacinARK", route: "/ark", icon: "🏙️", color: "#ff8c42", description: "Market vault" },
  { id: "drop", name: "PacinDrop", route: "/drop", icon: "🟠", color: "#ff7043", description: "Stack + pop arcade" },
  { id: "hockey", name: "PacinHockey", route: "/hockey", icon: "🏒", color: "#40c4ff", description: "FOFS air hockey" },
  { id: "path", name: "PacinPath", route: "/path", icon: "🧭", color: "#66bb6a", description: "Kinetic maze" },
  { id: "pong", name: "PacinPong", route: "/pong", icon: "🏓", color: "#ce93d8", description: "Two-player defense" },
  { id: "riposte", name: "PacinRiposte", route: "/riposte", icon: "⚔️", color: "#ef5350", description: "Swipe fencing" },
  { id: "chess", name: "PacinChess", route: "/chess", icon: "♟️", color: "#8d6e63", description: "WhatsApp turn play" },
  { id: "grid", name: "PacinGrid", route: "/pacingrid", icon: "▦", color: "#40c4ff", description: "Tactical grid" },
  { id: "grounds", name: "PacinGrounds", route: "/grounds", icon: "🏙️", color: "#ff8c42", description: "Toronto / GTA courier routes" },
  { id: "leap", name: "PacinLeap", route: "/leap", icon: "🦘", color: "#ab47bc", description: "Tactical override" },
  { id: "perimeter", name: "PacinPerimeter", route: "/pacinperimeter", icon: "◈", color: "#26a69a", description: "Boundary defense" },
  { id: "point", name: "PacinPoint", route: "/pacepoint", icon: "✦", color: "#ffd54f", description: "Precision target" },
  { id: "poly", name: "PacinPoly", route: "/toronto", icon: "🏢", color: "#40c4ff", description: "Market survival" },
  { id: "puzzle", name: "PacinPuzzle", route: "/puzzle", icon: "🧩", color: "#9b5de5", description: "Four-module cognitive puzzle matrix" },
  { id: "graph", name: "PacinGraph", route: "/pacingraph", icon: "🔢", color: "#66bb6a", description: "Sudoku logic" },
  { id: "pacin3", name: "Pacin3", route: "/pacin3", icon: "3️⃣", color: "#ff7043", description: "Number fusion" },
  { id: "memo", name: "PacinMemo", route: "/memo", icon: "🧠", color: "#e94e9c", description: "Recall + pattern" },
  { id: "sort", name: "PacinSort", route: "/sort", icon: "♻️", color: "#66bb6a", description: "Recycling protocol" },
  { id: "poker", name: "PacinPoker", route: "/poker", icon: "♠️", color: "#ffd54f", description: "Capital + hierarchy" },
  { id: "trio", name: "PacinTrio", route: "/trio", icon: "🃏", color: "#ef5350", description: "Three card tables" },
  { id: "solitaire", name: "PacinSolitaire", route: "/solitaire", icon: "♥️", color: "#ef5350", description: "Classic stacks" },
  { id: "spades", name: "PacinSpades", route: "/spades", icon: "♠️", color: "#90caf9", description: "Partnership cards" },
  { id: "gin", name: "PacinGin", route: "/gin", icon: "🍸", color: "#ab47bc", description: "Rummy table" },
  { id: "cantina", name: "PacinCantina", route: "/cantina", icon: "🎴", color: "#ff7043", description: "Italian card table" },
  { id: "patch", name: "PacinPatch", route: "/patch", icon: "🩹", color: "#66bb6a", description: "Daily repair" },
  { id: "pets", name: "PacinPets", route: "/pets", icon: "🐾", color: "#ffc93c", description: "Companionship" },
  { id: "track", name: "PacinTrack", route: "/track", icon: "💪", color: "#8bc34a", description: "Progress reports" },
  { id: "breathe", name: "PacinBreathe", route: "/breathe", icon: "🌬️", color: "#4fc3f7", description: "Breath + restore" },
  { id: "log", name: "PacinLog", route: "/log", icon: "📓", color: "#ffca28", description: "Operator journal" },
  { id: "car", name: "PacinCar", route: "/car", icon: "🏎️", color: "#ff8c42", description: "6ix Hustle driving" },
  { id: "rc", name: "PacinRC", route: "/rc", icon: "🚗", color: "#2dd4cf", description: "Arcade garage" },
  { id: "hopper", name: "PacinHopper", route: "/hopper", icon: "🐸", color: "#66bb6a", description: "Hop + haunt" },
  { id: "chef", name: "PacinChef", route: "/chef", icon: "🍳", color: "#ff7043", description: "Cooking rush" },
];

export const DEFAULT_LOADOUT = ["conquest", "words", "garden"];
export const DEFAULT_USER_PROFILE: UserProfile = { name: "Player", avatarId: "fox", badgeColor: "#f97316" };

export function getUserAvatar(avatarId: string): UserAvatar {
  return PROFILE_AVATARS.find((avatar) => avatar.id === avatarId) || PROFILE_AVATARS[0];
}

export function readUserProfile(): UserProfile {
  if (typeof window === "undefined") return DEFAULT_USER_PROFILE;
  try {
    const parsed = JSON.parse(window.localStorage.getItem(PROFILE_STORAGE_KEY) || "null") as Partial<UserProfile> | null;
    const avatarId = typeof parsed?.avatarId === "string" ? parsed.avatarId : DEFAULT_USER_PROFILE.avatarId;
    const name = typeof parsed?.name === "string" && parsed.name.trim().length > 0 ? parsed.name.trim().slice(0, 32) : DEFAULT_USER_PROFILE.name;
    const badgeColor = typeof parsed?.badgeColor === "string" && PROFILE_BADGE_COLORS.some((color) => color.value === parsed.badgeColor) ? parsed.badgeColor : getUserAvatar(avatarId).color;
    return { name, avatarId: getUserAvatar(avatarId).id, badgeColor };
  } catch {
    return DEFAULT_USER_PROFILE;
  }
}

export function saveUserProfile(profile: UserProfile): UserProfile {
  const sanitized = {
    name: profile.name.trim().slice(0, 32) || DEFAULT_USER_PROFILE.name,
    avatarId: getUserAvatar(profile.avatarId).id,
    badgeColor: PROFILE_BADGE_COLORS.some((color) => color.value === profile.badgeColor) ? profile.badgeColor : getUserAvatar(profile.avatarId).color,
  };
  if (typeof window !== "undefined") {
    try { window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(sanitized)); } catch { /* Storage may be unavailable. */ }
  }
  return sanitized;
}

export function readLoadout(): string[] {
  if (typeof window === "undefined") return [...DEFAULT_LOADOUT];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(LOADOUT_STORAGE_KEY) || "null");
    if (!Array.isArray(parsed?.loadout)) return [...DEFAULT_LOADOUT];
    const valid = parsed.loadout.filter((id: unknown): id is string => typeof id === "string" && LOADOUT_MODULES.some((module) => module.id === id));
    const sanitized: string[] = Array.from(new Set<string>(valid)).slice(0, 5);
    return sanitized;
  } catch {
    return [...DEFAULT_LOADOUT];
  }
}

export function saveLoadout(loadout: string[]): string[] {
  const valid = loadout.filter((id): id is string => LOADOUT_MODULES.some((module) => module.id === id));
  const sanitized: string[] = Array.from(new Set(valid)).slice(0, 5);
  if (typeof window !== "undefined") {
    try { window.localStorage.setItem(LOADOUT_STORAGE_KEY, JSON.stringify({ loadout: sanitized })); } catch { /* Storage may be unavailable. */ }
  }
  return sanitized;
}
