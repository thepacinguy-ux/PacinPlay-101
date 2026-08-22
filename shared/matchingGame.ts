export type MatchingLevel = "easy" | "medium" | "hard";

export type MatchingContent = {
  id: string;
  label: string;
  kind: "emoji" | "image";
  src?: string;
};

export type MatchingCard = MatchingContent & {
  cardId: string;
};

export const MATCHING_EMOJIS = ["🦁", "🐼", "🦊", "🐸", "🐙", "🦄", "🍕", "🚀", "🌈"] as const;

export const MATCHING_IMAGES: MatchingContent[] = [
  { id: "runner", label: "Runner artwork", kind: "image", src: "/manus-storage/91560_062b9f8b.jpg" },
  { id: "princess", label: "Princess artwork", kind: "image", src: "/manus-storage/91557_13be57eb.jpg" },
  { id: "streamer", label: "Mini Streamer MyMy artwork", kind: "image", src: "/manus-storage/91558_265f7444.jpg" },
  { id: "host", label: "Host artwork", kind: "image", src: "/manus-storage/91559_55d76bf0.jpg" },
  { id: "brand", label: "PacinGuy Productions artwork", kind: "image", src: "/manus-storage/91550_3ed39c9d.jpg" },
  { id: "j-emblem", label: "J Emeanor emblem", kind: "image", src: "/manus-storage/91549_3d3d1d88.jpg" },
  { id: "blue-host", label: "Blue-haired host artwork", kind: "image", src: "/manus-storage/91548_c7c39e45.jpg" },
  { id: "rykei", label: "RyKeii Therapy artwork", kind: "image", src: "/manus-storage/91546_b4ce1b2d.jpg" },
  { id: "productions", label: "PacinGuy Productions seal", kind: "image", src: "/manus-storage/91547_bf82417d.jpg" },
];

export const MATCHING_LEVELS: Record<MatchingLevel, { label: string; pairs: number; contents: MatchingContent[]; columns: number }> = {
  easy: { label: "Easy", pairs: 4, columns: 4, contents: MATCHING_EMOJIS.slice(0, 4).map((emoji, index): MatchingContent => ({ id: `emoji-${index}`, label: emoji, kind: "emoji" })) },
  medium: { label: "Medium", pairs: 6, columns: 4, contents: [...MATCHING_IMAGES.slice(0, 3), ...MATCHING_EMOJIS.slice(0, 3).map((emoji, index): MatchingContent => ({ id: `emoji-${index}`, label: emoji, kind: "emoji" }))] },
  hard: { label: "Hard", pairs: 9, columns: 6, contents: MATCHING_IMAGES },
};

export function buildMatchingDeck(level: MatchingLevel, random: () => number = Math.random): MatchingCard[] {
  const contents = MATCHING_LEVELS[level].contents;
  return [...contents, ...contents]
    .map((content, index) => ({ ...content, cardId: `${content.id}-${index}` }))
    .sort(() => random() - 0.5);
}

export function isMatchingPair(first: MatchingCard | null, second: MatchingCard | null): boolean {
  return Boolean(first && second && first.id === second.id);
}

export function matchingLevelComplete(matchedPairs: number, level: MatchingLevel): boolean {
  return matchedPairs >= MATCHING_LEVELS[level].pairs;
}

export function matchingAccuracy(moves: number, matchedPairs: number): number {
  if (moves <= 0) return 0;
  return Math.round(Math.min(100, (matchedPairs / moves) * 100));
}

export function matchingLevelSummary(level: MatchingLevel, moves: number, matchedPairs: number): string {
  const accuracy = matchingAccuracy(moves, matchedPairs);
  return `${MATCHING_LEVELS[level].label} protocol: ${matchedPairs}/${MATCHING_LEVELS[level].pairs} pairs secured in ${moves} moves (${accuracy}% pair efficiency).`;
}
