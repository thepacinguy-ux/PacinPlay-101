export type PacinPathTile = 0 | 1 | 2 | 3;
export type PacinPathDirection = { vx: -1 | 0 | 1; vy: -1 | 0 | 1 };
export type PacinPathSaboteur = { name: string; x: number; y: number; color: string; vx: -1 | 0 | 1; vy: -1 | 0 | 1 };
export type PacinPathState = {
  map: PacinPathTile[][];
  operator: { x: number; y: number; vx: -1 | 0 | 1; vy: -1 | 0 | 1; nextVx: -1 | 0 | 1; nextVy: -1 | 0 | 1 };
  saboteurs: PacinPathSaboteur[];
  capital: number;
  integrity: number;
  overloadActive: boolean;
  overloadTimer: number;
  gameOver: boolean;
  log: string;
};

export const PACIN_PATH_LAYOUT: PacinPathTile[][] = [
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,2,2,2,2,2,2,2,2,1,2,2,2,2,2,2,2,2,1],
  [1,3,1,1,2,1,1,1,2,1,2,1,1,1,2,1,1,3,1],
  [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
  [1,2,1,1,2,1,2,1,1,1,1,1,2,1,2,1,1,2,1],
  [1,2,2,2,2,1,2,2,2,1,2,2,2,1,2,2,2,2,1],
  [1,1,1,1,2,1,1,1,0,1,0,1,1,1,2,1,1,1,1],
  [0,0,0,1,2,1,0,0,0,0,0,0,0,1,2,1,0,0,0],
  [1,1,1,1,2,1,0,1,1,0,1,1,0,1,2,1,1,1,1],
  [0,0,0,0,2,0,0,1,0,0,0,1,0,0,2,0,0,0,0],
  [1,1,1,1,2,1,0,1,1,1,1,1,0,1,2,1,1,1,1],
  [0,0,0,1,2,1,0,0,0,0,0,0,0,1,2,1,0,0,0],
  [1,1,1,1,2,1,2,1,1,1,1,1,2,1,2,1,1,1,1],
  [1,2,2,2,2,2,2,2,2,1,2,2,2,2,2,2,2,2,1],
  [1,3,1,1,2,1,1,1,2,1,2,1,1,1,2,1,1,3,1],
  [1,2,2,1,2,2,2,2,2,0,2,2,2,2,2,1,2,2,1],
  [1,1,2,1,2,1,2,1,1,1,1,1,2,1,2,1,2,1,1],
  [1,2,2,2,2,1,2,2,2,1,2,2,2,1,2,2,2,2,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
];

const DIRECTIONS: PacinPathDirection[] = [{ vx: 1, vy: 0 }, { vx: -1, vy: 0 }, { vx: 0, vy: 1 }, { vx: 0, vy: -1 }];
const SABOTEUR_STARTS = [
  { name: "Jalisa", x: 9, y: 7, color: "#ff335f", vx: 0 as const, vy: -1 as const },
  { name: "Demmy", x: 8, y: 9, color: "#e879f9", vx: 1 as const, vy: 0 as const },
  { name: "Apex", x: 9, y: 9, color: "#22d3ee", vx: -1 as const, vy: 0 as const },
  { name: "Sludge", x: 10, y: 9, color: "#ff8a3d", vx: 0 as const, vy: 1 as const },
];

const cloneMap = () => PACIN_PATH_LAYOUT.map((row) => [...row]);
const wrapX = (x: number, width: number) => (x < 0 ? width - 1 : x >= width ? 0 : x);

export function createPacinPathState(): PacinPathState {
  return {
    map: cloneMap(),
    operator: { x: 9, y: 15, vx: 0, vy: 0, nextVx: 0, nextVy: 0 },
    saboteurs: SABOTEUR_STARTS.map((saboteur) => ({ ...saboteur })),
    capital: 0,
    integrity: 3,
    overloadActive: false,
    overloadTimer: 0,
    gameOver: false,
    log: "> INITIATING PACINPATH. SWIPE TO SHIFT MOMENTUM.",
  };
}

export function isPacinPathWall(state: PacinPathState, x: number, y: number): boolean {
  if (y < 0 || y >= state.map.length) return true;
  return state.map[y][wrapX(x, state.map[0].length)] === 1;
}

export function setPacinPathDirection(state: PacinPathState, direction: PacinPathDirection): PacinPathState {
  if (state.gameOver) return state;
  return { ...state, operator: { ...state.operator, nextVx: direction.vx, nextVy: direction.vy } };
}

function resetPositions(state: PacinPathState): PacinPathState {
  return {
    ...state,
    operator: { ...state.operator, x: 9, y: 15, vx: 0, vy: 0, nextVx: 0, nextVy: 0 },
    saboteurs: state.saboteurs.map((saboteur, index) => ({ ...saboteur, ...SABOTEUR_STARTS[index] })),
  };
}

function moveSaboteur(state: PacinPathState, saboteur: PacinPathSaboteur, random: () => number): PacinPathSaboteur {
  const legalMoves = DIRECTIONS.filter((move) => !isPacinPathWall(state, saboteur.x + move.vx, saboteur.y + move.vy));
  const forwardMoves = legalMoves.filter((move) => !(move.vx === -saboteur.vx && move.vy === -saboteur.vy));
  const possible = forwardMoves.length ? forwardMoves : legalMoves;
  if (!possible.length) return saboteur;
  const move = possible[Math.min(possible.length - 1, Math.floor(Math.max(0, Math.min(0.999999, random())) * possible.length))];
  return { ...saboteur, vx: move.vx, vy: move.vy, x: wrapX(saboteur.x + move.vx, state.map[0].length), y: saboteur.y + move.vy };
}

export function stepPacinPath(state: PacinPathState, random: () => number = () => 0.5): PacinPathState {
  if (state.gameOver) return state;
  let next = { ...state, operator: { ...state.operator }, saboteurs: state.saboteurs.map((saboteur) => ({ ...saboteur })), map: state.map.map((row) => [...row]) };
  const requestedX = next.operator.x + next.operator.nextVx;
  const requestedY = next.operator.y + next.operator.nextVy;
  if (!isPacinPathWall(next, requestedX, requestedY)) {
    next.operator.vx = next.operator.nextVx;
    next.operator.vy = next.operator.nextVy;
  }
  const moveX = next.operator.x + next.operator.vx;
  const moveY = next.operator.y + next.operator.vy;
  if (!isPacinPathWall(next, moveX, moveY)) {
    next.operator.x = wrapX(moveX, next.map[0].length);
    next.operator.y = moveY;
  }

  const tile = next.map[next.operator.y][next.operator.x];
  if (tile === 2) { next.map[next.operator.y][next.operator.x] = 0; next.capital += 10; next.log = "> KINETIC NODE SECURED. CAPITAL +$10."; }
  if (tile === 3) { next.map[next.operator.y][next.operator.x] = 0; next.capital += 50; next.overloadActive = true; next.overloadTimer = 40; next.log = "> SYSTEM OVERRIDE ACTIVE. PURGE THE SABOTEURS."; }

  next.saboteurs = next.saboteurs.map((saboteur) => moveSaboteur(next, saboteur, random));
  next.saboteurs.forEach((saboteur) => {
    if (saboteur.x !== next.operator.x || saboteur.y !== next.operator.y) return;
    if (next.overloadActive) {
      next.capital += 200;
      next.log = `> ${saboteur.name.toUpperCase()} PURGED. CAPITAL EXTRACTED.`;
      const index = next.saboteurs.findIndex((candidate) => candidate.name === saboteur.name);
      next.saboteurs[index] = { ...SABOTEUR_STARTS[index] };
    } else {
      next.integrity -= 1;
      next.log = "> PACINPATH BREACH. INTEGRITY COMPROMISED.";
      next = resetPositions(next);
      if (next.integrity <= 0) { next.gameOver = true; next.log = "> MATRIX FAILURE. KINETIC DEFEAT."; }
    }
  });
  if (next.overloadActive) {
    next.overloadTimer -= 1;
    if (next.overloadTimer <= 0) { next.overloadActive = false; next.overloadTimer = 0; }
  }
  return next;
}

export function isPacinPathComplete(state: PacinPathState): boolean {
  return state.map.flat().every((tile) => tile !== 2 && tile !== 3);
}

export function countPacinPathNodes(state: PacinPathState): number {
  return state.map.flat().filter((tile) => tile === 2 || tile === 3).length;
}
