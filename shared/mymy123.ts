export type GameMode = 1 | 2 | 3;

export type ModeConfig = {
  name: string;
  instruction: string;
  getPlayerTarget: (amayaNumber: number) => number;
  getNextAmaya: (amayaNumber: number) => number;
};

export const ROUND_GOAL = 9;
export const ROUND_GOAL_OPTIONS = [9, 25, 50, 100] as const;
export type RoundGoal = (typeof ROUND_GOAL_OPTIONS)[number];

export type PacingLevel = {
  level: number;
  label: string;
  speedLabel: string;
  minDelayMs: number;
  maxDelayMs: number;
};

const PACING_LEVELS: PacingLevel[] = [
  { level: 1, label: "Warm-up", speedLabel: "Steady", minDelayMs: 760, maxDelayMs: 980 },
  { level: 2, label: "Build", speedLabel: "Brisk", minDelayMs: 560, maxDelayMs: 760 },
  { level: 3, label: "Pressure", speedLabel: "Fast", minDelayMs: 380, maxDelayMs: 560 },
  { level: 4, label: "Overdrive", speedLabel: "Very fast", minDelayMs: 240, maxDelayMs: 380 },
  { level: 5, label: "Redline", speedLabel: "Rapid", minDelayMs: 180, maxDelayMs: 280 },
  { level: 6, label: "Apex", speedLabel: "Lightning", minDelayMs: 140, maxDelayMs: 220 },
];

export function getPacingLevel(streak: number): PacingLevel {
  const safeStreak = Math.max(0, Math.floor(streak));
  const levelIndex = Math.min(Math.floor(safeStreak / 3), PACING_LEVELS.length - 1);
  return PACING_LEVELS[levelIndex];
}

export function getAmayaDelayMs(streak: number, randomUnit = 0.5): number {
  const pacing = getPacingLevel(streak);
  const normalizedRandom = Math.min(1, Math.max(0, randomUnit));
  return Math.round(pacing.minDelayMs + (pacing.maxDelayMs - pacing.minDelayMs) * normalizedRandom);
}

export const nextForward = (number: number) => (number % 3) + 1;
export const nextReverse = (number: number) => (number === 1 ? 3 : number - 1);

export const MODE_CONFIG: Record<GameMode, ModeConfig> = {
  1: {
    name: "Mode 1 · Echo",
    instruction: "Repeat Amaya's number exactly. The sequence cycles 1 → 2 → 3.",
    getPlayerTarget: (amayaNumber) => amayaNumber,
    getNextAmaya: nextForward,
  },
  2: {
    name: "Mode 2 · One Ahead",
    instruction: "Always be 1 more than Amaya: 1 → 2, 3 → 1, and 2 → 3. Amaya's call cycles 1 → 3 → 2.",
    getPlayerTarget: (amayaNumber) => nextForward(amayaNumber),
    getNextAmaya: nextReverse,
  },
  3: {
    name: "Mode 3 · One Behind",
    instruction: "Answer 1 less than Amaya, wrapping 1 back to 3. Amaya cycles forward through 1 → 2 → 3.",
    getPlayerTarget: (amayaNumber) => (amayaNumber === 1 ? 3 : amayaNumber - 1),
    getNextAmaya: nextForward,
  },
};

export const getModeTarget = (mode: GameMode, amayaNumber: number) => MODE_CONFIG[mode].getPlayerTarget(amayaNumber);
