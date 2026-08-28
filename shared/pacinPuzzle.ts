export type PuzzleMode = "crossword" | "wordsearch" | "capital" | "assembly" | "flashcards";
export const COGNITIVE_CRYPT_WORDS = ["RIPOSTE", "MACRO", "SLUDGE"] as const;
export const CAPITAL_SCAVENGE_WORDS = ["CAT", "DOG", "FISH", "BIRD", "PET"] as const;
export type CapitalScavengePuzzle = { letters: string[]; words: readonly string[]; paths: Record<string, number[]> };
export function createCapitalScavenge(seed = 0): CapitalScavengePuzzle {
  const grid = Array.from({ length: 64 }, () => "");
  const placements: Array<[string, number, number, number, number]> = [["CAT", 0, 0, 0, 1], ["DOG", 1, 0, 0, 1], ["FISH", 2, 0, 0, 1], ["BIRD", 3, 0, 0, 1], ["PET", 4, 0, 0, 1]];
  const paths: Record<string, number[]> = {};
  placements.forEach(([word, row, col, dr, dc]) => { const path: number[] = []; for (let i = 0; i < word.length; i += 1) { const index = (row + dr * i) * 8 + col + dc * i; grid[index] = word[i]; path.push(index); } paths[word] = path; });
  const filler = "KLMNOPQRSTUVWXYZA";
  grid.forEach((letter, index) => { if (!letter) grid[index] = filler[(index + Math.abs(seed)) % filler.length]; });
  return { letters: grid, words: CAPITAL_SCAVENGE_WORDS, paths };
}
export function getStraightPath(first: number, last: number, width = 8): number[] {
  const r1 = Math.floor(first / width); const c1 = first % width; const r2 = Math.floor(last / width); const c2 = last % width;
  if (r1 !== r2 && c1 !== c2) return [];
  const step = r1 === r2 ? Math.sign(c2 - c1) : Math.sign(r2 - r1); const length = Math.max(Math.abs(r2 - r1), Math.abs(c2 - c1));
  if (length === 0) return [first];
  return Array.from({ length: length + 1 }, (_, offset) => r1 === r2 ? r1 * width + c1 + step * offset : (r1 + step * offset) * width + c1);
}
export const CROSSWORD_LAYOUT = [
  [1, 1, 1, 1, 1],
  [1, 0, 0, 0, 0],
  [1, 0, 1, 1, 1],
  [1, 0, 1, 0, 0],
  [1, 0, 1, 0, 0],
] as const;
export const CROSSWORD_SOLUTION = ["RIPOS", "I", "PACIN", "O", "S"];
export const CROSSWORD_CLUES = [
  { direction: "ACROSS", number: 1, text: "A swift counterstrike in a tactical exchange." },
  { direction: "DOWN", number: 1, text: "Operational residue that blocks clear focus." },
  { direction: "DOWN", number: 2, text: "A broad strategic scale rather than a single move." },
] as const;

export const AI_HELP_QUOTES = [
  "Focus on the R in the top left, Operator.",
  "Check your verbiage: Sludge blocks the mental matrix.",
  "A Riposte is both a strike and a defense.",
  "Look to the kinetic vectors. You are missing a vowel.",
] as const;

export function createWordSearch(seed = 0): string[] {
  const letters = "RIPOSTEXMACROXYZZSLUDGEA";
  return Array.from({ length: 64 }, (_, index) => letters[(index * 7 + Math.abs(seed)) % letters.length]);
}

export function toggleWordSearchCell(selected: number[], index: number): number[] {
  return selected.includes(index) ? selected.filter((cell) => cell !== index) : [...selected, index].sort((a, b) => a - b);
}

export function createAssemblyOrder(): number[] { return [2, 0, 7, 5, 1, 8, 3, 6, 4]; }
export function swapAssemblyPieces(order: number[], first: number, second: number): number[] {
  if (first === second || first < 0 || second < 0 || first >= order.length || second >= order.length) return order;
  const next = [...order]; [next[first], next[second]] = [next[second], next[first]]; return next;
}

export function getPuzzleModeLabel(mode: PuzzleMode): string {
  return mode === "crossword" ? "Crossword Matrix" : mode === "wordsearch" ? "Word Search Protocol" : mode === "capital" ? "Capital Scavenge" : mode === "assembly" ? "Assembly Action" : "Flashcard Matrix";
}

export type Flashcard = { grade: number; subject: "Math" | "Vocabulary" | "Science" | "Logic"; question: string; correctAnswer: string; options: string[]; graphicLabel: string };
export type FlashcardGradeStats = { attempted: number; correct: number };
export type FlashcardTracker = { totalAttempted: number; correctAnswers: number; gradeHistory: Record<number, FlashcardGradeStats> };

export function createFlashcardTracker(): FlashcardTracker { return { totalAttempted: 0, correctAnswers: 0, gradeHistory: {} }; }
export function generateFlashcard(grade: number, seed = 0): Flashcard {
  const safeGrade = Math.max(1, Math.min(12, Math.floor(grade)));
  const subjects = ["Math", "Vocabulary", "Science", "Logic"] as const;
  const subject = subjects[Math.abs(seed) % subjects.length];
  const a = (Math.abs(seed * 7) % (safeGrade * 10)) + 1;
  const b = (Math.abs(seed * 11) % (safeGrade * 5)) + 1;
  const mathAnswer = a + b;
  const answer = subject === "Math" ? String(mathAnswer) : subject === "Vocabulary" ? "FOCUS" : subject === "Science" ? "ENERGY" : "PATTERN";
  const distractors = subject === "Math" ? [String(mathAnswer + 2), String(mathAnswer - 1), String(mathAnswer + 5)] : ["SLUDGE", "RIPOSTE", "MACRO"];
  return { grade: safeGrade, subject, question: subject === "Math" ? `Calculate kinetic vectors: What is ${a} + ${b}?` : `Grade ${safeGrade} ${subject} protocol: select the aligned term.`, correctAnswer: String(answer), options: [String(answer), ...distractors].filter((value, index, values) => values.indexOf(value) === index), graphicLabel: `Grade ${safeGrade} ${subject} asset` };
}
export function recordFlashcardAnswer(tracker: FlashcardTracker, grade: number, correct: boolean): FlashcardTracker {
  const current = tracker.gradeHistory[grade] ?? { attempted: 0, correct: 0 };
  return { totalAttempted: tracker.totalAttempted + 1, correctAnswers: tracker.correctAnswers + (correct ? 1 : 0), gradeHistory: { ...tracker.gradeHistory, [grade]: { attempted: current.attempted + 1, correct: current.correct + (correct ? 1 : 0) } } };
}
export function createFlashcardReport(tracker: FlashcardTracker): string {
  const accuracy = tracker.totalAttempted === 0 ? 0 : Math.round((tracker.correctAnswers / tracker.totalAttempted) * 100);
  const breakdown = Object.entries(tracker.gradeHistory).filter(([, data]) => data.attempted > 0).map(([grade, data]) => `Grade ${grade}: ${Math.round((data.correct / data.attempted) * 100)}% (${data.correct}/${data.attempted})`).join(" | ");
  return `TACTICAL COGNITIVE REPORT\nOverall Accuracy: ${accuracy}%\nTotal Cards Attempted: ${tracker.totalAttempted}\nTotal Correct: ${tracker.correctAnswers}\n${breakdown || "No flashcard data logged yet."}`;
}
