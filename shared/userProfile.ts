export type UserAvatar = {
  id: string;
  emoji: string;
  name: string;
  color: string;
};

export type UserProfile = {
  name: string;
  avatarId: string;
};

export const PROFILE_STORAGE_KEY = "pacinggame:user-profile:v1";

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

export const DEFAULT_USER_PROFILE: UserProfile = { name: "Player", avatarId: "fox" };

export function getUserAvatar(avatarId: string): UserAvatar {
  return PROFILE_AVATARS.find((avatar) => avatar.id === avatarId) || PROFILE_AVATARS[0];
}

export function readUserProfile(): UserProfile {
  if (typeof window === "undefined") return DEFAULT_USER_PROFILE;
  try {
    const parsed = JSON.parse(window.localStorage.getItem(PROFILE_STORAGE_KEY) || "null") as Partial<UserProfile> | null;
    const avatarId = typeof parsed?.avatarId === "string" ? parsed.avatarId : DEFAULT_USER_PROFILE.avatarId;
    const name = typeof parsed?.name === "string" && parsed.name.trim().length > 0 ? parsed.name.trim().slice(0, 32) : DEFAULT_USER_PROFILE.name;
    return { name, avatarId: getUserAvatar(avatarId).id };
  } catch {
    return DEFAULT_USER_PROFILE;
  }
}

export function saveUserProfile(profile: UserProfile): UserProfile {
  const sanitized = {
    name: profile.name.trim().slice(0, 32) || DEFAULT_USER_PROFILE.name,
    avatarId: getUserAvatar(profile.avatarId).id,
  };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(sanitized));
    } catch {
      // Storage may be unavailable in private browsing; keep the in-memory value.
    }
  }
  return sanitized;
}
