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
  { id: "shadow", name: "PacinShadow", route: "/shadow", icon: "👻", color: "#ce93d8", description: "Ghost guessing" },
  { id: "pets", name: "PacinPets", route: "/pets", icon: "🐾", color: "#ffc93c", description: "Pet care" },
  { id: "chef", name: "PacinChef", route: "/chef", icon: "🍳", color: "#ff7043", description: "Cooking rush" },
  { id: "pulse", name: "PacinPulse", route: "/pulse", icon: "◌", color: "#2dd4cf", description: "Wellness pause" },
  { id: "fit", name: "PacinTrack", route: "/track", icon: "💪", color: "#8bc34a", description: "Operator reports" },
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
