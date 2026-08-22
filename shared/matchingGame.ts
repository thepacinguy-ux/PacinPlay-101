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

export const MATCHING_EMOJIS = ["🦁", "🐼", "🦊", "🐸", "🐙", "🦄", "🍕", "🚀", "🌈", "🐶", "🐱", "🍩", "⚽", "🎸", "🍓", "⭐"] as const;

const suppliedIcon = (id: string, label: string, src: string): MatchingContent => ({ id, label, kind: "image", src });

export const MATCHING_IMAGES: MatchingContent[] = [
  suppliedIcon("pixai", "PIXAI artwork", "/manus-storage/91570_95ef2388.jpg"),
  suppliedIcon("pacinguy-art", "PacinGuy artwork", "/manus-storage/91569_15d4ae01.jpg"),
  suppliedIcon("afex-harvest", "The Afex Harvest artwork", "/manus-storage/91568_763cba9d.jpg"),
  suppliedIcon("obsidean", "The Obsidean Orchestra artwork", "/manus-storage/91567_b50a7c3f.jpg"),
  suppliedIcon("dishin", "Dishin with Daylynn artwork", "/manus-storage/91564_5d1d585a.jpg"),
  suppliedIcon("carm-a", "C.A.R.M.A Chronicles artwork", "/manus-storage/91565_2850a903.jpg"),
  suppliedIcon("steward", "Steward Versatile artwork", "/manus-storage/91566_1942b559.jpg"),
  suppliedIcon("hot-boxed", "Hot Boxed with Electro Jen artwork", "/manus-storage/91563_4dbce35d.jpg"),
  suppliedIcon("rye-elle", "Rye & Elle artwork", "/manus-storage/91562_f5a41a5c.jpg"),
  suppliedIcon("woe-is-it", "Woe Is It artwork", "/manus-storage/91561_4aa0f21a.jpg"),
  suppliedIcon("runner", "Runner artwork", "/manus-storage/91560_062b9f8b.jpg"),
  suppliedIcon("princess", "Princess artwork", "/manus-storage/91557_13be57eb.jpg"),
  suppliedIcon("streamer", "Mini Streamer MyMy artwork", "/manus-storage/91558_265f7444.jpg"),
  suppliedIcon("host", "Host artwork", "/manus-storage/91559_55d76bf0.jpg"),
  suppliedIcon("brand", "PacinGuy Productions artwork", "/manus-storage/91550_3ed39c9d.jpg"),
  suppliedIcon("j-emblem", "J Emeanor emblem", "/manus-storage/91549_3d3d1d88.jpg"),
];

const emojiContents = (start: number, count: number): MatchingContent[] => MATCHING_EMOJIS.slice(start, start + count).map((emoji, index): MatchingContent => ({ id: `emoji-${start + index}`, label: emoji, kind: "emoji" }));

export const MATCHING_LEVELS: Record<MatchingLevel, { label: string; pairs: number; contents: MatchingContent[]; columns: number }> = {
  easy: { label: "Easy", pairs: 4, columns: 4, contents: emojiContents(0, 4) },
  medium: { label: "Medium", pairs: 8, columns: 4, contents: [...MATCHING_IMAGES.slice(0, 4), ...emojiContents(0, 4)] },
  hard: { label: "Hard", pairs: 16, columns: 8, contents: MATCHING_IMAGES },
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
