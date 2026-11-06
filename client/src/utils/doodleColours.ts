export type DoodleColourGroup = { name: string; colours: readonly string[] };

export const DOODLE_COLOUR_GROUPS: readonly DoodleColourGroup[] = [
  { name: "BASICS", colours: ["#000000", "#FFFFFF", "#2F3542", "#95A5A6", "#BDC3C7", "#8B4513", "#D2B48C", "#F5DEB3"] },
  { name: "RAINBOW", colours: ["#FF0000", "#FF7A00", "#FFC107", "#FFEB3B", "#A4E400", "#00A651", "#00B8A9", "#00BFFF", "#3B82F6", "#6366F1", "#8E44AD", "#EC4899"] },
  { name: "PACINGAME", colours: ["#FF7A00", "#00A651", "#3B82F6", "#EC4899", "#FFC107", "#2F3542"] },
  { name: "PASTELS", colours: ["#FFB6C1", "#FFDAB9", "#98FF98", "#ADD8E6", "#E6E6FA", "#FFFACD", "#FF7F50", "#87CEEB", "#C8A2C8", "#FFFDD0", "#93E9BE", "#DE5D83"] },
  { name: "DARK / NEON", colours: ["#8B0000", "#006400", "#000080", "#800000", "#FF10F0", "#39FF14", "#FFFF00", "#00FFFF", "#FFD700", "#B87333"] },
] as const;

export const DOODLE_PALETTE = Array.from(new Set(DOODLE_COLOUR_GROUPS.reduce<string[]>((all, group) => all.concat(Array.from(group.colours)), [])));

export function readColourList(key: string, fallback: string[] = []) {
  if (typeof window === "undefined") return fallback;
  try { const parsed = JSON.parse(window.localStorage.getItem(key) || "null"); return Array.isArray(parsed) ? parsed.filter((value): value is string => typeof value === "string") : fallback; } catch { return fallback; }
}

export function writeColourList(key: string, values: string[]) {
  if (typeof window !== "undefined") window.localStorage.setItem(key, JSON.stringify(values));
}
