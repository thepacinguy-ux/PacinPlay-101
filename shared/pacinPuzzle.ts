export type PuzzleMode = "crossword" | "wordsearch" | "assembly" | "flashcards";
export const COGNITIVE_CRYPT_WORDS = ["RIPOSTE", "MACRO", "SLUDGE"] as const;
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
  return mode === "crossword" ? "Crossword Matrix" : mode === "wordsearch" ? "Word Search Protocol" : mode === "assembly" ? "Assembly Action" : "Flashcard Matrix";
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
