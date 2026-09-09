export type PacinDropMode = "pacistack" | "pacipop";
export type DropPlayer = "operator" | "ai";

export const STACK_COLS = 10;
export const STACK_ROWS = 20;
export const POP_COLS = 10;
export const POP_ROWS = 14;

export const STACK_SHAPES: ReadonlyArray<ReadonlyArray<ReadonlyArray<number>>> = [
  [[1, 1, 1, 1]],
  [[1, 1], [1, 1]],
  [[0, 1, 0], [1, 1, 1]],
  [[1, 0, 0], [1, 1, 1]],
  [[0, 0, 1], [1, 1, 1]],
  [[1, 1, 0], [0, 1, 1]],
  [[0, 1, 1], [1, 1, 0]],
];

export type StackPiece = { matrix: number[][]; x: number; y: number; value: number };
export type StackState = { grid: number[][]; piece: StackPiece; nextValue: number; score: number; lines: number; gameOver: boolean };

const cloneMatrix = (matrix: ReadonlyArray<ReadonlyArray<number>>) => matrix.map((row) => [...row]);
const emptyGrid = () => Array.from({ length: STACK_ROWS }, () => Array(STACK_COLS).fill(0));

export function createStackState(seed = 1): StackState {
  const value = (Math.abs(seed) % STACK_SHAPES.length) + 1;
  return { grid: emptyGrid(), piece: { matrix: cloneMatrix(STACK_SHAPES[value - 1]), x: 3, y: 0, value }, nextValue: ((value + 1) % STACK_SHAPES.length) + 1, score: 0, lines: 0, gameOver: false };
}

export function rotateStackMatrix(matrix: number[][]) {
  return matrix[0].map((_, column) => matrix.map((row) => row[column]).reverse());
}

export function stackCollides(state: StackState, piece = state.piece) {
  return piece.matrix.some((row, y) => row.some((cell, x) => {
    if (!cell) return false;
    const gx = piece.x + x;
    const gy = piece.y + y;
    return gx < 0 || gx >= STACK_COLS || gy >= STACK_ROWS || (gy >= 0 && state.grid[gy][gx] !== 0);
  }));
}

export function moveStack(state: StackState, deltaX: number): StackState {
  if (state.gameOver) return state;
  const candidate = { ...state, piece: { ...state.piece, x: state.piece.x + deltaX } };
  return stackCollides(candidate) ? state : candidate;
}

export function rotateStack(state: StackState): StackState {
  if (state.gameOver) return state;
  const candidate = { ...state, piece: { ...state.piece, matrix: rotateStackMatrix(state.piece.matrix) } };
  return stackCollides(candidate) ? state : candidate;
}

function lockStackPiece(state: StackState): StackState {
  const grid = state.grid.map((row) => [...row]);
  state.piece.matrix.forEach((row, y) => row.forEach((cell, x) => {
    if (cell && state.piece.y + y >= 0) grid[state.piece.y + y][state.piece.x + x] = state.piece.value;
  }));
  let lines = 0;
  for (let y = STACK_ROWS - 1; y >= 0; y -= 1) {
    if (grid[y].every(Boolean)) { grid.splice(y, 1); grid.unshift(Array(STACK_COLS).fill(0)); lines += 1; y += 1; }
  }
  const nextValue = state.nextValue;
  const nextPiece: StackPiece = { matrix: cloneMatrix(STACK_SHAPES[nextValue - 1]), x: 3, y: 0, value: nextValue };
  const next = { grid, piece: nextPiece, nextValue: (nextValue % STACK_SHAPES.length) + 1, score: state.score + lines * 100 + 10, lines: state.lines + lines, gameOver: false };
  return stackCollides(next) ? { ...next, gameOver: true } : next;
}

export function softDropStack(state: StackState): StackState {
  if (state.gameOver) return state;
  const candidate = { ...state, piece: { ...state.piece, y: state.piece.y + 1 } };
  return stackCollides(candidate) ? lockStackPiece(state) : candidate;
}

export function hardDropStack(state: StackState): StackState {
  let current = state;
  while (!current.gameOver) {
    const next = softDropStack(current);
    if (next.piece.y === current.piece.y || next.lines !== current.lines || next.piece.value !== current.piece.value || next.gameOver) return next;
    current = next;
  }
  return current;
}

export type PopBubble = { x: number; y: number; color: number };
export type PopParticle = { x: number; y: number; vx: number; vy: number; life: number; color: number };
export type PopState = { bubbles: PopBubble[]; cursorX: number; aimX: number; currentColor: number; score: number; cleared: number; shots: number; particles: PopParticle[]; gameOver: boolean; won: boolean };

export function createPopState(seed = 1): PopState {
  const bubbles: PopBubble[] = [];
  for (let y = 0; y < 5; y += 1) for (let x = 0; x < POP_COLS; x += 1) bubbles.push({ x, y, color: ((x + y + Math.abs(seed)) % 5) + 1 });
  return { bubbles, cursorX: Math.floor(POP_COLS / 2), aimX: Math.floor(POP_COLS / 2), currentColor: (Math.abs(seed) % 5) + 1, score: 0, cleared: 0, shots: 0, particles: [], gameOver: false, won: false };
}

export function movePopAim(state: PopState, delta: number): PopState {
  if (state.gameOver || state.won) return state;
  return { ...state, aimX: Math.max(0, Math.min(POP_COLS - 1, state.aimX + delta)), cursorX: Math.max(0, Math.min(POP_COLS - 1, state.aimX + delta)) };
}

function neighbors(bubble: PopBubble, bubbles: PopBubble[]) {
  return bubbles.filter((other) => Math.abs(other.x - bubble.x) <= 1 && Math.abs(other.y - bubble.y) <= 1 && other !== bubble);
}

export function shootPop(state: PopState): PopState {
  if (state.gameOver || state.won) return state;
  const column = state.aimX;
  let y = 0;
  while (state.bubbles.some((bubble) => bubble.x === column && bubble.y === y)) y += 1;
  const placed: PopBubble = { x: column, y, color: state.currentColor };
  const bubbles = [...state.bubbles, placed];
  const cluster: PopBubble[] = [placed];
  for (let index = 0; index < cluster.length; index += 1) {
    for (const item of neighbors(cluster[index], bubbles)) if (item.color === placed.color && !cluster.includes(item)) cluster.push(item);
  }
  const shouldClear = cluster.length >= 3;
  const particles = shouldClear ? [...state.particles, ...cluster.map((bubble, index) => ({ x: bubble.x, y: bubble.y, vx: ((index % 3) - 1) * 0.18, vy: -0.24 - (index % 2) * 0.08, life: 1, color: bubble.color }))] : state.particles;
  const nextBubbles = shouldClear ? bubbles.filter((bubble) => !cluster.includes(bubble)) : bubbles;
  const nextShots = state.shots + 1;
  const gameOver = nextBubbles.some((bubble) => bubble.y >= POP_ROWS - 1) || nextShots >= 40;
  return { ...state, bubbles: nextBubbles, particles, currentColor: (state.currentColor % 5) + 1, score: state.score + (shouldClear ? cluster.length * 25 : 5), cleared: state.cleared + (shouldClear ? cluster.length : 0), shots: nextShots, gameOver, won: nextBubbles.length === 0 };
}

export function tickPopParticles(state: PopState): PopState {
  if (!state.particles.length) return state;
  const particles = state.particles.map((particle) => ({ ...particle, x: particle.x + particle.vx, y: particle.y + particle.vy, vy: particle.vy + 0.012, life: particle.life - 0.06 })).filter((particle) => particle.life > 0);
  return { ...state, particles };
}

export function addStackGarbage(state: StackState, lines: number): StackState {
  if (state.gameOver || lines <= 0) return state;
  const count = Math.min(lines, STACK_ROWS);
  const grid = state.grid.slice(count).map((row) => [...row]);
  for (let index = 0; index < count; index += 1) {
    const row = Array(STACK_COLS).fill(8);
    row[(index * 3 + state.score) % STACK_COLS] = 0;
    grid.push(row);
  }
  const next = { ...state, grid };
  return stackCollides(next) ? { ...next, gameOver: true } : next;
}

export function getDropWinner(operatorScore: number, aiScore: number): DropPlayer | null {
  if (operatorScore === aiScore) return null;
  return operatorScore > aiScore ? "operator" : "ai";
}
