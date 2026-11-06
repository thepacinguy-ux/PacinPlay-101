// RY - PASTE YOUR REAL LINKS HERE - the About panel updates everywhere.
export const SOCIALS = {
  youtube: "https://youtube.com/@PacinGuy - REPLACE WITH REAL URL",
  tiktok: "https://tiktok.com/@PacinGuy - REPLACE WITH REAL URL",
  x: "https://x.com/PacinGuy - REPLACE WITH REAL URL",
  facebook: "https://facebook.com/PacinGuy - REPLACE WITH REAL URL",
  instagram: "https://instagram.com/PacinGuy - REPLACE WITH REAL URL",
  website: "https://pacinguy.com - REPLACE WITH REAL URL",
} as const;

export function isConfiguredSocialUrl(value: string) {
  return value.startsWith("https://") && !value.includes("REPLACE WITH REAL URL");
}
