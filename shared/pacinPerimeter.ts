export const PERIMETER_SIZE = 10;
export type PerimeterPhase = "setup" | "battle" | "operator_win" | "saboteur_win";
export type PerimeterCell = 0 | 1 | 2 | 3;
export type PerimeterAsset = { key: string; name: string; size: number; placed: boolean; placement?: { row: number; col: number; orientation: PerimeterState["orientation"] } };
export type PerimeterState = {
  phase: PerimeterPhase;
  turn: "operator" | "saboteur";
  orientation: "horizontal" | "vertical";
  selectedAsset: string;
  operatorAssets: PerimeterAsset[];
  saboteurAssets: PerimeterAsset[];
  operatorGrid: PerimeterCell[][];
  saboteurGrid: PerimeterCell[][];
  hits: number;
  misses: number;
  totalSaboteurAssets: number;
  message: string;
  log: string[];
};

export const PERIMETER_ASSETS: ReadonlyArray<Omit<PerimeterAsset, "placed">> = [
  { key: "C", name: "Command Center", size: 5 },
  { key: "S", name: "Solar Array", size: 4 },
  { key: "A", name: "Camera Array", size: 3 },
  { key: "L", name: "Moving Head Light", size: 3 },
  { key: "T", name: "RC Tamiya Car", size: 2 },
];

const createMatrix = (): PerimeterCell[][] => Array.from({ length: PERIMETER_SIZE }, () => Array<PerimeterCell>(PERIMETER_SIZE).fill(0));
const cloneMatrix = (matrix: PerimeterCell[][]) => matrix.map((row) => [...row]);
const cloneAssets = () => PERIMETER_ASSETS.map((asset) => ({ ...asset, placed: false, placement: undefined }));
const within = (row: number, col: number) => row >= 0 && row < PERIMETER_SIZE && col >= 0 && col < PERIMETER_SIZE;

export function createPerimeterState(): PerimeterState {
  return { phase: "setup", turn: "operator", orientation: "horizontal", selectedAsset: "C", operatorAssets: cloneAssets(), saboteurAssets: cloneAssets(), operatorGrid: createMatrix(), saboteurGrid: createMatrix(), hits: 0, misses: 0, totalSaboteurAssets: 17, message: "Deploy every hardware asset to initiate the kinetic phase.", log: ["> DEPLOYMENT REQUIRED. Awaiting logistical initialization..."] };
}

export function canPlacePerimeterAsset(grid: PerimeterCell[][], row: number, col: number, size: number, orientation: PerimeterState["orientation"]): boolean {
  for (let step = 0; step < size; step += 1) {
    const nextRow = row + (orientation === "vertical" ? step : 0);
    const nextCol = col + (orientation === "horizontal" ? step : 0);
    if (!within(nextRow, nextCol) || grid[nextRow][nextCol] !== 0) return false;
  }
  return true;
}

export function getPerimeterPlacementCells(state: PerimeterState, row: number, col: number): Array<[number, number]> {
  const asset = state.operatorAssets.find((candidate) => candidate.key === state.selectedAsset);
  if (!asset) return [];
  return Array.from({ length: asset.size }, (_, step) => [row + (state.orientation === "vertical" ? step : 0), col + (state.orientation === "horizontal" ? step : 0)] as [number, number]);
}

export function perimeterAssetAt(state: PerimeterState, row: number, col: number): string | null {
  const asset = state.operatorAssets.find((candidate) => candidate.placed && candidate.placement && Array.from({ length: candidate.size }, (_, step) => [candidate.placement!.row + (candidate.placement!.orientation === "vertical" ? step : 0), candidate.placement!.col + (candidate.placement!.orientation === "horizontal" ? step : 0)] as [number, number]).some(([assetRow, assetCol]) => assetRow === row && assetCol === col));
  return asset?.key ?? null;
}

export function placePerimeterAsset(state: PerimeterState, row: number, col: number): PerimeterState {
  if (state.phase !== "setup") return state;
  const index = state.operatorAssets.findIndex((asset) => asset.key === state.selectedAsset);
  if (index < 0 || state.operatorAssets[index].placed) return { ...state, message: "Asset already locked. Select another hardware asset." };
  const asset = state.operatorAssets[index];
  if (!canPlacePerimeterAsset(state.operatorGrid, row, col, asset.size, state.orientation)) return { ...state, message: "Deployment error. Choose an open line inside the perimeter." };
  const grid = cloneMatrix(state.operatorGrid);
  for (let step = 0; step < asset.size; step += 1) grid[row + (state.orientation === "vertical" ? step : 0)][col + (state.orientation === "horizontal" ? step : 0)] = 1;
  const assets = state.operatorAssets.map((candidate, candidateIndex) => candidateIndex === index ? { ...candidate, placed: true, placement: { row, col, orientation: state.orientation } } : candidate);
  const complete = assets.every((candidate) => candidate.placed);
  const log = [`> ${asset.name.toUpperCase()} LOCKED. BASELINE SECURED.`, ...state.log].slice(0, 8);
  return { ...state, operatorGrid: grid, operatorAssets: assets, phase: complete ? "setup" : state.phase, message: complete ? "All assets deployed. Initiate the Kinetic Phase." : `${asset.name} deployed. Select the next hardware asset.`, log };
}

function deterministicAiGrid(): PerimeterCell[][] {
  const grid = createMatrix();
  const placements = [
    { row: 1, col: 1, size: 5, orientation: "horizontal" as const },
    { row: 3, col: 7, size: 4, orientation: "vertical" as const },
    { row: 6, col: 2, size: 3, orientation: "horizontal" as const },
    { row: 8, col: 6, size: 3, orientation: "horizontal" as const },
    { row: 5, col: 9, size: 2, orientation: "vertical" as const },
  ];
  placements.forEach(({ row, col, size, orientation }) => { for (let step = 0; step < size; step += 1) grid[row + (orientation === "vertical" ? step : 0)][col + (orientation === "horizontal" ? step : 0)] = 1; });
  return grid;
}

export function beginPerimeterBattle(state: PerimeterState): PerimeterState {
  if (state.phase !== "setup" || !state.operatorAssets.every((asset) => asset.placed)) return { ...state, message: "Deploy every asset before initiating the Kinetic Phase." };
  return { ...state, phase: "battle", turn: "operator", saboteurGrid: deterministicAiGrid(), message: "Kinetic phase active. Strike the Target Grid.", log: ["> KINETIC PHASE ACTIVE. BLIND GRID SYNCHRONIZED.", ...state.log].slice(0, 8) };
}

export function removePerimeterAsset(state: PerimeterState, key: string): PerimeterState {
  if (state.phase !== "setup") return state;
  const grid = createMatrix();
  state.operatorAssets.forEach((asset) => {
    if (asset.key === key || !asset.placed || !asset.placement) return;
    for (let step = 0; step < asset.size; step += 1) grid[asset.placement.row + (asset.placement.orientation === "vertical" ? step : 0)][asset.placement.col + (asset.placement.orientation === "horizontal" ? step : 0)] = 1;
  });
  const assets = state.operatorAssets.map((asset) => asset.key === key ? { ...asset, placed: false, placement: undefined } : asset);
  return { ...state, operatorGrid: grid, operatorAssets: assets, selectedAsset: key, message: `${key} deployment removed. Select an asset and redeploy.` };
}

export function clearPerimeterDeployment(state: PerimeterState): PerimeterState {
  if (state.phase !== "setup") return state;
  return { ...state, operatorGrid: createMatrix(), operatorAssets: cloneAssets(), selectedAsset: "C", message: "Operator grid cleared. Deploy every hardware asset to initiate the kinetic phase.", log: ["> OPERATOR GRID CLEARED.", ...state.log].slice(0, 8) };
}

export function togglePerimeterOrientation(state: PerimeterState): PerimeterState { return state.phase === "setup" ? { ...state, orientation: state.orientation === "horizontal" ? "vertical" : "horizontal" } : state; }
export function selectPerimeterAsset(state: PerimeterState, key: string): PerimeterState { return state.phase === "setup" && PERIMETER_ASSETS.some((asset) => asset.key === key) ? { ...state, selectedAsset: key } : state; }

export function strikePerimeterTarget(state: PerimeterState, row: number, col: number): PerimeterState {
  if (state.phase !== "battle" || !within(row, col) || state.saboteurGrid[row][col] === 2 || state.saboteurGrid[row][col] === 3) return state;
  const grid = cloneMatrix(state.saboteurGrid);
  const hit = grid[row][col] === 1;
  grid[row][col] = hit ? 3 : 2;
  const hits = state.hits + (hit ? 1 : 0);
  const misses = state.misses + (hit ? 0 : 1);
  const phase: PerimeterPhase = hits >= state.totalSaboteurAssets ? "operator_win" : state.phase;
  const message = phase === "operator_win" ? "All enemy hardware neutralized. Perimeter secured." : hit ? `Kinetic hit at ${String.fromCharCode(65 + col)}${row + 1}.` : `Kinetic miss at ${String.fromCharCode(65 + col)}${row + 1}. Lost in the sludge.`;
  return { ...state, phase, turn: phase === "battle" ? "saboteur" : "operator", saboteurGrid: grid, hits, misses, message, log: [`> ${message.toUpperCase()}`, ...state.log].slice(0, 8) };
}

export function executePerimeterAiStrike(state: PerimeterState, random: () => number = () => 0.5): PerimeterState {
  if (state.phase !== "battle") return state;
  const available: Array<[number, number]> = [];
  for (let row = 0; row < PERIMETER_SIZE; row += 1) for (let col = 0; col < PERIMETER_SIZE; col += 1) if (state.operatorGrid[row][col] !== 2 && state.operatorGrid[row][col] !== 3) available.push([row, col]);
  if (!available.length) return { ...state, phase: "saboteur_win", message: "Operator grid exhausted. Saboteur perimeter prevails." };
  const [row, col] = available[Math.min(available.length - 1, Math.floor(Math.max(0, Math.min(0.999999, random())) * available.length))];
  const grid = cloneMatrix(state.operatorGrid);
  const hit = grid[row][col] === 1;
  grid[row][col] = hit ? 3 : 2;
  const phase: PerimeterPhase = hit && grid.flat().filter((cell) => cell === 1).length === 0 ? "saboteur_win" : state.phase;
  return { ...state, phase, turn: phase === "battle" ? "operator" : "saboteur", operatorGrid: grid, message: phase === "saboteur_win" ? "Operator hardware neutralized. Saboteur perimeter prevails." : hit ? `Saboteur hit at ${String.fromCharCode(65 + col)}${row + 1}.` : `Saboteur miss at ${String.fromCharCode(65 + col)}${row + 1}.`, log: [`> VIRTUAL OPPONENT STRIKE ${hit ? "HIT" : "MISS"}.`, ...state.log].slice(0, 8) };
}

export function resetPerimeter(state = createPerimeterState()): PerimeterState { return createPerimeterState(); }
export function isPerimeterSetupComplete(state: PerimeterState) { return state.operatorAssets.every((asset) => asset.placed); }
export function isPerimeterTerminal(state: PerimeterState) { return state.phase === "operator_win" || state.phase === "saboteur_win"; }
export function perimeterCoordinate(row: number, col: number) { return `${String.fromCharCode(65 + col)}${row + 1}`; }
export function countPerimeterCells(grid: PerimeterCell[][], value: PerimeterCell) { return grid.flat().filter((cell) => cell === value).length; }
export function getPerimeterHardwareCells() { const cells = new Set<number>(); const grid = deterministicAiGrid(); grid.forEach((row, rowIndex) => row.forEach((cell, colIndex) => { if (cell === 1) cells.add(rowIndex * PERIMETER_SIZE + colIndex); })); return cells; }
