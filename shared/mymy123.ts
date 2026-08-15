export type GameMode = 1 | 2 | 3;

export type ModeConfig = {
  name: string;
  instruction: string;
  getPlayerTarget: (amayaNumber: number) => number;
  getNextAmaya: (amayaNumber: number) => number;
};

export const ROUND_GOAL = 9;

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
