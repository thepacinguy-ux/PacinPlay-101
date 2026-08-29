export type HockeySide = "player" | "ai";

export type HockeyPoint = { x: number; y: number };
export type HockeyCircle = HockeyPoint & { radius: number; vx: number; vy: number };

export type HockeyState = {
  width: number;
  height: number;
  goalWidth: number;
  friction: number;
  maxSpeed: number;
  score: { player: number; ai: number };
  puck: HockeyCircle;
  player: HockeyPoint & { radius: number };
  ai: HockeyPoint & { radius: number; speed: number };
  running: boolean;
  winner: HockeySide | null;
};

export function createHockeyState(width = 400, height = 800): HockeyState {
  return {
    width, height, goalWidth: 120, friction: 0.99, maxSpeed: 25,
    score: { player: 0, ai: 0 },
    puck: { x: width / 2, y: height / 2, vx: 0, vy: 0, radius: 15 },
    player: { x: width / 2, y: height - 100, radius: 30 },
    ai: { x: width / 2, y: 100, radius: 30, speed: 4.5 },
    running: false, winner: null,
  };
}

export function resetHockeyPuck(state: HockeyState, direction: 1 | -1) {
  state.puck.x = state.width / 2; state.puck.y = state.height / 2;
  state.puck.vx = 0; state.puck.vy = 5 * direction;
  state.player.x = state.width / 2; state.player.y = state.height - 100;
  state.ai.x = state.width / 2; state.ai.y = 100;
}

export function constrainPlayer(state: HockeyState, x: number, y: number) {
  const r = state.player.radius;
  state.player.x = Math.max(r, Math.min(x, state.width - r));
  state.player.y = Math.max(state.height / 2 + r, Math.min(y, state.height - r));
}

export function updateHockeyAI(state: HockeyState) {
  const ai = state.ai; const puck = state.puck;
  if (ai.x < puck.x - 10) ai.x += ai.speed;
  else if (ai.x > puck.x + 10) ai.x -= ai.speed;
  if (puck.y < state.height / 2) {
    if (ai.y < puck.y - 20) ai.y += ai.speed;
    else if (ai.y > puck.y + 20) ai.y -= ai.speed;
  } else if (ai.y > 100) ai.y -= ai.speed;
  ai.x = Math.max(ai.radius, Math.min(ai.x, state.width - ai.radius));
  ai.y = Math.max(ai.radius, Math.min(ai.y, state.height / 2 - ai.radius));
}

function collide(state: HockeyState, paddle: HockeyPoint & { radius: number }) {
  const dx = state.puck.x - paddle.x; const dy = state.puck.y - paddle.y;
  const distance = Math.hypot(dx, dy); const minimum = state.puck.radius + paddle.radius;
  if (distance >= minimum) return false;
  const safeDistance = distance || 0.001; const nx = dx / safeDistance; const ny = dy / safeDistance;
  state.puck.x += nx * (minimum - distance); state.puck.y += ny * (minimum - distance);
  const speed = Math.hypot(state.puck.vx, state.puck.vy);
  const hitForce = speed > 5 ? speed : 12;
  state.puck.vx = nx * hitForce; state.puck.vy = ny * hitForce;
  return true;
}

export function stepHockey(state: HockeyState): { goal: HockeySide | null; hit: boolean } {
  if (!state.running || state.winner) return { goal: null, hit: false };
  updateHockeyAI(state);
  const puck = state.puck;
  puck.x += puck.vx; puck.y += puck.vy; puck.vx *= state.friction; puck.vy *= state.friction;
  const speed = Math.hypot(puck.vx, puck.vy);
  if (speed > state.maxSpeed) { puck.vx = puck.vx / speed * state.maxSpeed; puck.vy = puck.vy / speed * state.maxSpeed; }
  if (puck.x - puck.radius < 0) { puck.x = puck.radius; puck.vx *= -1; }
  if (puck.x + puck.radius > state.width) { puck.x = state.width - puck.radius; puck.vx *= -1; }
  const left = state.width / 2 - state.goalWidth / 2; const right = state.width / 2 + state.goalWidth / 2;
  let goal: HockeySide | null = null;
  if (puck.y - puck.radius < 0) {
    if (puck.x > left && puck.x < right) { state.score.player += 1; goal = "player"; resetHockeyPuck(state, 1); }
    else { puck.y = puck.radius; puck.vy *= -1; }
  } else if (puck.y + puck.radius > state.height) {
    if (puck.x > left && puck.x < right) { state.score.ai += 1; goal = "ai"; resetHockeyPuck(state, -1); }
    else { puck.y = state.height - puck.radius; puck.vy *= -1; }
  }
  const hit = collide(state, state.player) || collide(state, state.ai);
  if (state.score.player >= 7) { state.winner = "player"; state.running = false; }
  if (state.score.ai >= 7) { state.winner = "ai"; state.running = false; }
  return { goal, hit };
}
