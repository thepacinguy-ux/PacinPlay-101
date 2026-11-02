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
export const CROSSWORD_LAYOUT = [[1, 1, 1, 1, 1], [1, 0, 0, 0, 0], [1, 0, 1, 1, 1], [1, 0, 1, 0, 0], [1, 0, 1, 0, 0]] as const;
export const CROSSWORD_SOLUTION = ["RIPOS", "I", "PACIN", "O", "S"];
export const CROSSWORD_CLUES = [
  { direction: "ACROSS", number: 1, text: "A swift counterstrike in a tactical exchange." },
  { direction: "DOWN", number: 1, text: "Operational residue that blocks clear focus." },
  { direction: "DOWN", number: 2, text: "A broad strategic scale rather than a single move." },
] as const;
export const CROSSWORD_NUMBERING = CROSSWORD_LAYOUT.map((row, rowIndex) => row.map((cell, colIndex) => cell && (rowIndex === 0 || !CROSSWORD_LAYOUT[rowIndex - 1]?.[colIndex] || colIndex === 0 || !row[colIndex - 1]) ? rowIndex * row.length + colIndex + 1 : 0));
export function isCrosswordSolved(answers: string[]): boolean { return answers.filter(Boolean).length >= 5 && answers.slice(0, 5).join("").toUpperCase() === "RIPOS"; }
export const VIRTUAL_OPPONENT_HELP_QUOTES = ["Focus on the R in the top left, Operator.", "Check your verbiage: Sludge blocks the mental matrix.", "A Riposte is both a strike and a defense.", "Look to the kinetic vectors. You are missing a vowel."] as const;
export type WordSearchTheme = "canada" | "tech" | "math";
export const WORD_SEARCH_THEMES: Record<WordSearchTheme, readonly string[]> = {
  canada: ["MAPLE", "OTTAWA", "HOCKEY", "NORTH"],
  tech: ["KINETIC", "MACRO", "CIRCUIT", "SYSTEM"],
  math: ["VECTOR", "ANGLE", "PRIME", "RATIO"],
};
export function createWordSearch(seed = 0): string[] { const letters = "RIPOSTEXMACROXYZZSLUDGEA"; return Array.from({ length: 64 }, (_, index) => letters[(index * 7 + Math.abs(seed)) % letters.length]); }
export function createThemedWordSearch(theme: WordSearchTheme = "canada", seed = 0): { letters: string[]; words: readonly string[] } { const words = WORD_SEARCH_THEMES[theme]; const letters = createWordSearch(seed); words.forEach((word, wordIndex) => word.split("").forEach((letter, offset) => { const index = wordIndex * 8 + offset; if (index < letters.length) letters[index] = letter; })); return { letters, words }; }
export function toggleWordSearchCell(selected: number[], index: number): number[] { return selected.includes(index) ? selected.filter((cell) => cell !== index) : [...selected, index].sort((a, b) => a - b); }
export type ScatteredWordPlacement = { word: string; jumbled: string; cells: number[]; color: string };
export type ScatteredWordSearch = { letters: string[]; words: readonly string[]; placements: ScatteredWordPlacement[] };
const SCATTERED_WORD_COLORS = ["#4ade80", "#38bdf8", "#facc15", "#a78bfa", "#fb923c", "#f472b6"] as const;
function seededRandom(seed: number): () => number { let state = (Math.abs(Math.floor(seed)) + 1) >>> 0; return () => { state = (state * 1664525 + 1013904223) >>> 0; return state / 4294967296; }; }
function jumbleWord(word: string, random: () => number): string { const letters = word.split(""); for (let index = letters.length - 1; index > 0; index -= 1) { const swap = Math.floor(random() * (index + 1)); [letters[index], letters[swap]] = [letters[swap], letters[index]]; } if (letters.join("") === word && letters.length > 2) [letters[0], letters[1]] = [letters[1], letters[0]]; return letters.join(""); }
export function createScatteredWordSearch(theme: WordSearchTheme = "canada", seed = 0, size = 8): ScatteredWordSearch {
  const random = seededRandom(seed + theme.length * 97); const words = [...WORD_SEARCH_THEMES[theme]].slice(0, 5); const grid = Array.from({ length: size * size }, () => "");
  const directions = [[0, 1], [1, 0], [1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1], [-1, 1]] as const;
  const placements: ScatteredWordPlacement[] = [];
  for (const word of [...words].sort(() => random() - 0.5)) {
    let placed = false;
    for (let attempt = 0; attempt < 150 && !placed; attempt += 1) {
      const [dr, dc] = directions[Math.floor(random() * directions.length)]; const row = Math.floor(random() * size); const col = Math.floor(random() * size);
      const endRow = row + dr * (word.length - 1); const endCol = col + dc * (word.length - 1);
      if (endRow < 0 || endRow >= size || endCol < 0 || endCol >= size) continue;
      const cells = Array.from({ length: word.length }, (_, offset) => (row + dr * offset) * size + col + dc * offset);
      if (cells.some((cell, index) => grid[cell] && grid[cell] !== word[index])) continue;
      cells.forEach((cell, index) => { grid[cell] = word[index]; });
      placements.push({ word, jumbled: jumbleWord(word, random), cells, color: SCATTERED_WORD_COLORS[placements.length % SCATTERED_WORD_COLORS.length] }); placed = true;
    }
  }
  const filler = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  grid.forEach((letter, index) => { if (!letter) grid[index] = filler[Math.floor(random() * filler.length)]; });
  return { letters: grid, words, placements };
}
export function getWordSearchLine(first: number, last: number, width = 8): number[] {
  const r1 = Math.floor(first / width); const c1 = first % width; const r2 = Math.floor(last / width); const c2 = last % width;
  const dRow = r2 - r1; const dCol = c2 - c1; if (dRow !== 0 && dCol !== 0 && Math.abs(dRow) !== Math.abs(dCol)) return [first];
  const length = Math.max(Math.abs(dRow), Math.abs(dCol)); const stepRow = Math.sign(dRow); const stepCol = Math.sign(dCol);
  return Array.from({ length: length + 1 }, (_, offset) => (r1 + stepRow * offset) * width + c1 + stepCol * offset);
}
export function getWordSearchValue(letters: string[], cells: number[]): string { return cells.map((cell) => letters[cell] ?? "").join("").toUpperCase(); }
export function createAssemblyOrder(): number[] { return [2, 0, 7, 5, 1, 8, 3, 6, 4]; }
export function swapAssemblyPieces(order: number[], first: number, second: number): number[] { if (first === second || first < 0 || second < 0 || first >= order.length || second >= order.length) return order; const next = [...order]; [next[first], next[second]] = [next[second], next[first]]; return next; }
export function getPuzzleModeLabel(mode: PuzzleMode): string { return mode === "crossword" ? "Crossword Matrix" : mode === "wordsearch" ? "Word Search Protocol" : mode === "capital" ? "Capital Scavenge" : mode === "assembly" ? "Assembly Action" : "Flashcard Matrix"; }

export type FlashcardCategory = "Math" | "Geography" | "General" | "Trivia";
export type Flashcard = { grade: number; subject: FlashcardCategory; category: FlashcardCategory; question: string; correctAnswer: string; options: string[]; graphicLabel: string };
export type FlashcardGradeStats = { attempted: number; correct: number };
export type FlashcardTracker = { totalAttempted: number; correctAnswers: number; gradeHistory: Record<number, FlashcardGradeStats> };
export type FlashcardSeed = { q: string; a: string[]; c: number };
export type MasterFlashcard = { cat: "Math" | "Science" | "Language" | "Canada"; q: string; a: string };
const MASTER_FLASHCARD_SEEDS: MasterFlashcard[] = [
  { cat: "Math", q: "What is 8 × 7?", a: "56" }, { cat: "Math", q: "What is the area formula for a rectangle?", a: "Length × width" }, { cat: "Math", q: "What is 15% of 100?", a: "15" }, { cat: "Math", q: "What is the square root of 144?", a: "12" }, { cat: "Math", q: "What is the Canadian order of operations?", a: "BEDMAS" },
  { cat: "Science", q: "What process lets plants make food?", a: "Photosynthesis" }, { cat: "Science", q: "What is the formula for water?", a: "H₂O" }, { cat: "Science", q: "What force pulls objects toward Earth?", a: "Gravity" }, { cat: "Science", q: "What state is steam?", a: "Gas" }, { cat: "Science", q: "What is the red planet?", a: "Mars" },
  { cat: "Language", q: "What describes a noun?", a: "Adjective" }, { cat: "Language", q: "What comparison uses like or as?", a: "Simile" }, { cat: "Language", q: "What replaces a noun?", a: "Pronoun" }, { cat: "Language", q: "What is the plural of goose?", a: "Geese" }, { cat: "Language", q: "What is a group of lines in a poem?", a: "Stanza" },
  { cat: "Canada", q: "What is the capital of Canada?", a: "Ottawa" }, { cat: "Canada", q: "How many provinces and territories does Canada have?", a: "10 provinces and 3 territories" }, { cat: "Canada", q: "What leaf is on the Canadian flag?", a: "Maple leaf" }, { cat: "Canada", q: "What is the name of Canada’s $1 coin?", a: "Loonie" }, { cat: "Canada", q: "What is the name of Canada’s $2 coin?", a: "Toonie" },
];
export const MASTER_FLASHCARDS: MasterFlashcard[] = Array.from({ length: 150 }, (_, index) => { const seed = MASTER_FLASHCARD_SEEDS[index % MASTER_FLASHCARD_SEEDS.length]; const cycle = Math.floor(index / MASTER_FLASHCARD_SEEDS.length); return cycle === 0 ? seed : { ...seed, q: `${seed.q} · Master card ${index + 1}` }; });

export const FLASHCARD_MATRIX: Record<number, Partial<Record<FlashcardCategory, FlashcardSeed[]>>> = {
  1: { Math: [{ q: "2 + 3 =?", a: ["4", "5", "6", "7"], c: 1 }, { q: "5 - 1 =?", a: ["3", "4", "5", "2"], c: 1 }, { q: "Count the pets: 🐱🐱🐱", a: ["2", "3", "4", "5"], c: 1 }], Geography: [{ q: "Which city is the 6ix?", a: ["Toronto", "Vancouver", "Montreal", "Calgary"], c: 0 }, { q: "CN Tower is in?", a: ["Downtown Toronto", "Ottawa", "Mississauga", "Brampton"], c: 0 }, { q: "Lake near Toronto?", a: ["Lake Ontario", "Lake Superior", "Lake Erie", "Lake Huron"], c: 0 }], General: [{ q: "Which animal says Meow?", a: ["Dog", "Cat", "Bird", "Fish"], c: 1 }, { q: "Color of Maple Leaf?", a: ["Blue", "Red", "Green", "Yellow"], c: 1 }] },
  2: { Math: [{ q: "7 + 8 =?", a: ["14", "15", "16", "13"], c: 1 }, { q: "10 x 2 =?", a: ["20", "12", "18", "22"], c: 0 }], Geography: [{ q: "Capital of Canada?", a: ["Toronto", "Ottawa", "Vancouver", "Montreal"], c: 1 }, { q: "TTC is a?", a: ["Bus & Subway", "Boat", "Plane", "Train only"], c: 0 }], General: [{ q: "How many days in a week?", a: ["5", "6", "7", "8"], c: 2 }] },
  3: { Math: [{ q: "36 ÷ 6 =?", a: ["5", "6", "7", "8"], c: 1 }, { q: "9 x 7 =?", a: ["56", "63", "64", "72"], c: 1 }, { q: "1/2 of 10?", a: ["2", "5", "10", "3"], c: 1 }], Geography: [{ q: "Which province is Toronto in?", a: ["Ontario", "Quebec", "Alberta", "BC"], c: 0 }, { q: "Union Station is a?", a: ["Transit Hub", "Airport", "Mall", "Park"], c: 0 }], General: [{ q: "What do Solar Nodes collect?", a: ["Kinetic Capital", "Water", "Gold", "Cars"], c: 0 }] },
  4: { Math: [{ q: "8 x 6 =?", a: ["42", "48", "46", "56"], c: 1 }, { q: "144 ÷ 12 =?", a: ["10", "11", "12", "14"], c: 2 }, { q: "If you own Kensington ($60) and rent is $6, how much for 2 players landing?", a: ["$6", "$12", "$60", "$120"], c: 1 }, { q: "$1500 - $280 (Rogers Centre) =?", a: ["$1220", "$1320", "$1200", "$1120"], c: 0 }, { q: "3/4 of 100 KC?", a: ["25", "50", "75", "100"], c: 2 }], Geography: [{ q: "Which neighborhood is $60 Bohemia?", a: ["Kensington Market", "Yorkville", "Rosedale", "Distillery"], c: 0 }, { q: "Scarborough Bluffs are near?", a: ["Lake Ontario", "Ottawa River", "Lake Simcoe", "Niagara Falls"], c: 0 }, { q: "Goreway GO connects to?", a: ["Brampton & Malton", "Montreal", "New York", "Vancouver"], c: 0 }, { q: "What does GTA stand for?", a: ["Greater Toronto Area", "Grand Toronto Airport", "Great Transit Authority", "Go Toronto Action"], c: 0 }, { q: "Rouge National Park is?", a: ["Canada's first urban national park", "A mall", "A stadium", "An airport"], c: 0 }], General: [{ q: "OWN THE 6IX slogan refers to?", a: ["Toronto's nickname", "6 players", "6 dice", "6 dollars"], c: 0 }, { q: "Mortgage in PacinPoly lets you?", a: ["Get KC back, but no rent", "Lose the property", "Build faster", "Double rent"], c: 0 }, { q: "What does Demolish do?", a: ["Remove Solar Nodes", "Sell the board", "End game", "Pay tax"], c: 0 }] },
  5: { Math: [{ q: "15% of 200 KC Tax?", a: ["20", "30", "15", "50"], c: 1 }, { q: "If 3 Transit GO stations = $100 rent, 1 station =?", a: ["$25", "$50", "$75", "$100"], c: 0 }], Geography: [{ q: "Which borough is NOT in Toronto?", a: ["Etobicoke", "Scarborough", "Manhattan", "North York"], c: 2 }], General: [{ q: "Kinetic Capital (KC) is like?", a: ["Money in game", "Electricity", "Time", "Cards"], c: 0 }] },
  6: { Math: [{ q: "Profit = $240 - $60 cost =?", a: ["$180", "$200", "$120", "$300"], c: 0 }], Geography: [{ q: "CN Tower height ~?", a: ["553m", "1000m", "300m"], c: 0 }], General: [{ q: "Best strategy to win PacinPoly?", a: ["Own color sets + build Solar Nodes", "Never buy", "Stay in jail", "Mortgage all"], c: 0 }] },
};

export function createFlashcardTracker(): FlashcardTracker { return { totalAttempted: 0, correctAnswers: 0, gradeHistory: {} }; }
export function flashcardCategories(grade: number): FlashcardCategory[] { return ["Math", "Geography", "Trivia"]; }
export function flashcardDeck(grade: number, category: FlashcardCategory): FlashcardSeed[] {
  const safeGrade = Math.max(1, Math.min(10, Math.floor(grade)));
  const normalizedCategory = category === "Trivia" ? "General" : category;
  const source = FLASHCARD_MATRIX[Math.min(safeGrade, 6)]?.[normalizedCategory] || [];
  return Array.from({ length: 75 }, (_, index) => {
    const first = source[index % Math.max(source.length, 1)] || { q: "What is the next operator checkpoint?", a: ["Focus", "Noise", "Delay", "Reset"], c: 0 };
    return { ...first, q: `${first.q} · Grade ${safeGrade} card ${index + 1}` };
  });
}
export function createGradeFlashcardDeck(grade: number, category: FlashcardCategory): Flashcard[] {
  const safeGrade = Math.max(1, Math.min(10, Math.floor(grade)));
  const normalizedCategory = category === "Trivia" ? "General" : category;
  const source = flashcardDeck(safeGrade, category);
  return Array.from({ length: 75 }, (_, index) => {
    const seed = source[index % Math.max(source.length, 1)] || { q: "What is the next operator checkpoint?", a: ["Focus", "Noise", "Delay", "Reset"], c: 0 };
    const question = safeGrade <= 6 && index >= source.length ? `${seed.q} · Card ${index + 1}` : seed.q;
    return {
      grade: safeGrade,
      subject: category,
      category,
      question,
      correctAnswer: seed.a[seed.c] || seed.a[0],
      options: seed.a,
      graphicLabel: `Grade ${safeGrade} ${category === "General" ? "Trivia" : normalizedCategory} · Card ${index + 1}/75`,
    };
  });
}
export function generateFlashcard(grade: number, seed = 0, category?: FlashcardCategory): Flashcard {
  const safeGrade = Math.max(1, Math.min(10, Math.floor(grade)));
  const chosenCategory = category || flashcardCategories(safeGrade)[Math.abs(seed) % flashcardCategories(safeGrade).length] || "Math";
  const deck = flashcardDeck(safeGrade, chosenCategory);
  const item = deck[Math.abs(seed) % deck.length] || deck[0] || { q: "No cards in this deck", a: ["Try again"], c: 0 };
  return { grade: safeGrade, subject: chosenCategory, category: chosenCategory, question: item.q, correctAnswer: item.a[item.c], options: item.a, graphicLabel: `Grade ${safeGrade} ${chosenCategory === "General" ? "Trivia" : chosenCategory} · Card ${(Math.abs(seed) % 75) + 1}/75` };
}
export function recordFlashcardAnswer(tracker: FlashcardTracker, grade: number, correct: boolean): FlashcardTracker { const current = tracker.gradeHistory[grade] ?? { attempted: 0, correct: 0 }; return { totalAttempted: tracker.totalAttempted + 1, correctAnswers: tracker.correctAnswers + (correct ? 1 : 0), gradeHistory: { ...tracker.gradeHistory, [grade]: { attempted: current.attempted + 1, correct: current.correct + (correct ? 1 : 0) } } }; }
export function createFlashcardReport(tracker: FlashcardTracker): string { const accuracy = tracker.totalAttempted === 0 ? 0 : Math.round((tracker.correctAnswers / tracker.totalAttempted) * 100); const breakdown = Object.entries(tracker.gradeHistory).filter(([, data]) => data.attempted > 0).map(([grade, data]) => `Grade ${grade}: ${Math.round((data.correct / data.attempted) * 100)}% (${data.correct}/${data.attempted})`).join(" | "); return `TACTICAL COGNITIVE REPORT\nOverall Accuracy: ${accuracy}%\nTotal Cards Attempted: ${tracker.totalAttempted}\nTotal Correct: ${tracker.correctAnswers}\n${breakdown || "No flashcard data logged yet."}`; }

export type AssemblyDifficulty = "easy" | "medium" | "hard";
export type AssemblyPuzzle = { id: number; name: string; src: string; difficulty: AssemblyDifficulty; grade: string };
export const ASSEMBLY_PUZZLES: AssemblyPuzzle[] = [
  { id: 1, name: "Cat", src: "/manus-storage/93418_6cddda07.jpg", grade: "EASY", difficulty: "easy" },
  { id: 2, name: "Dog", src: "/manus-storage/93419_a5e12c49.jpg", grade: "EASY", difficulty: "easy" },
  { id: 3, name: "OhElle Deer", src: "/manus-storage/93417_0b763da1.jpg", grade: "EASY", difficulty: "easy" },
  { id: 4, name: "CN Tower", src: "/manus-storage/93420_5b722e03.jpg", grade: "MED", difficulty: "medium" },
  { id: 5, name: "Union Station", src: "/manus-storage/93421_40794e8d.jpg", grade: "MED", difficulty: "medium" },
  { id: 6, name: "Kensington Market", src: "/manus-storage/93422_0c0c94d3.jpg", grade: "MED", difficulty: "medium" },
  { id: 7, name: "Bunny Spirit", src: "/manus-storage/93423_2ed99913.jpg", grade: "HARD", difficulty: "hard" },
  { id: 8, name: "6ix Skyline", src: "/manus-storage/93424_9b67fdad.jpg", grade: "HARD", difficulty: "hard" },
  { id: 9, name: "GTA Board", src: "/manus-storage/93425_0a4a2286.jpg", grade: "HARD", difficulty: "hard" },
];
export function getAssemblyDimensions(difficulty: AssemblyDifficulty): { columns: number; rows: number } { return difficulty === "hard" ? { columns: 6, rows: 6 } : difficulty === "medium" ? { columns: 6, rows: 3 } : { columns: 3, rows: 3 }; }
export function getAssemblyReward(difficulty: AssemblyDifficulty): number { return difficulty === "hard" ? 200 : difficulty === "medium" ? 100 : 50; }
export function createAssemblyTileOrder(difficulty: AssemblyDifficulty, seed = 1): number[] { const { columns, rows } = getAssemblyDimensions(difficulty); const tiles = Array.from({ length: columns * rows }, (_, index) => index); let state = Math.abs(Math.floor(seed)) || 1; for (let index = tiles.length - 1; index > 0; index -= 1) { state = (state * 1664525 + 1013904223) >>> 0; const swapIndex = state % (index + 1); [tiles[index], tiles[swapIndex]] = [tiles[swapIndex], tiles[index]]; } return tiles; }
export function isAssemblySolved(order: number[]): boolean { return order.every((tile, index) => tile === index); }
