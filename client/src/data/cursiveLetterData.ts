// Runtime identity catalogue only. Glyph outlines and centerlines are derived from the
// same locally embedded Playwrite font at runtime in cursiveCenterline.ts.
export type CursiveLetterData = { key: string; ghostKey: string };

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
export const LETTER_DATA: Record<string, CursiveLetterData> = Object.fromEntries(
  LETTERS.split("").map(key => [key, { key, ghostKey: key }]),
);

export function getCursiveLetterData(letter: string): CursiveLetterData {
  const key = letter || "R";
  return LETTER_DATA[key] ?? LETTER_DATA[key.toUpperCase()] ?? LETTER_DATA.R;
}
