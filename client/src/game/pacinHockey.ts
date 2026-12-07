export type HockeySide = "player" | "ai";
export type HockeyMode = "ai" | "local";
export type HockeyDifficulty = "rookie" | "pro" | "minimymy";
export type HockeyThemeId = "classic" | "neon" | "ice";

export type HockeyPoint = { x: number; y: number };
export type HockeyCircle = HockeyPoint & { radius: number; vx: number; vy: number };
export type HockeyPaddle = HockeyPoint & { radius: number; speed: number };

export type HockeyState = {
  width: number;
  height: number;
  goalWidth: number;
  friction: number;
  maxSpeed: number;
  score: { player: number; ai: number };
  puck: HockeyCircle;
  serveSpeed: number;
  player: HockeyPaddle;
  ai: HockeyPaddle;
  mode: HockeyMode;
  difficulty: HockeyDifficulty;
  theme: HockeyThemeId;
  running: boolean;
  winner: HockeySide | null;
};

export function createHockeyState(width = 400, height = 800): HockeyState {
  return {
    width, height, goalWidth: 120, friction: 0.99, maxSpeed: 25,
    score: { player: 0, ai: 0 },
    puck: { x: width / 2, y: height / 2, vx: 0, vy: 0, radius: 15 }, serveSpeed: 5,
    player: { x: width / 2, y: height - 100, radius: 30, speed: 8 },
    ai: { x: width / 2, y: 100, radius: 30, speed: 3.5 },
    mode: "ai", difficulty: "rookie", theme: "classic", running: false, winner: null,
  };
}

export function configureHockeyMatch(state: HockeyState, mode: HockeyMode, difficulty: HockeyDifficulty, theme: HockeyThemeId) {
  state.mode = mode; state.difficulty = difficulty; state.theme = theme;
  state.serveSpeed = 5;
  state.ai.speed = difficulty === "minimymy" ? 9.5 : difficulty === "pro" ? 6 : 3.5;
}

export function resetHockeyPuck(state: HockeyState, direction: 1 | -1, afterGoal = false) {
  if (afterGoal) state.serveSpeed = Math.min(8.5, state.serveSpeed + 0.45);
  state.puck.x = state.width / 2; state.puck.y = state.height / 2;
  state.puck.vx = 0; state.puck.vy = state.serveSpeed * direction;
  state.player.x = state.width / 2; state.player.y = state.height - 100;
  state.ai.x = state.width / 2; state.ai.y = 100;
}

export type HockeyRecoverySample = { aiIdleMs: number; puckIdleMs: number; puckSpeed: number; puck: HockeyPoint; state: Pick<HockeyState, "width" | "height"> };

export function hockeyNeedsRecovery(sample: HockeyRecoverySample): boolean {
  const nearBoundary = sample.puck.x < 10 || sample.puck.x > sample.state.width - 10 || sample.puck.y < 10 || sample.puck.y > sample.state.height - 10;
  return (sample.aiIdleMs >= 1200 || sample.puckIdleMs >= 1400) && nearBoundary && sample.puckSpeed < 0.6;
}

export function constrainPaddle(state: HockeyState, paddle: HockeyPaddle, x: number, y: number, side: "top" | "bottom") {
  const r = paddle.radius;
  paddle.x = Math.max(r, Math.min(x, state.width - r));
  paddle.y = side === "bottom"
    ? Math.max(state.height / 2 + r, Math.min(y, state.height - r))
    : Math.max(r, Math.min(y, state.height / 2 - r));
}

export function constrainPlayer(state: HockeyState, x: number, y: number) {
  constrainPaddle(state, state.player, x, y, "bottom");
}

export function updateHockeyAI(state: HockeyState) {
  if (state.mode === "local") return;
  const ai = state.ai; const puck = state.puck; const speed = ai.speed;
  const reactionZone = state.difficulty === "minimymy" ? state.height : state.difficulty === "pro" ? 600 : 400;
  if (puck.y < reactionZone) {
    let targetX = puck.x;
    if (state.difficulty === "minimymy" && puck.vy < 0) targetX += puck.vx * 5;
    if (ai.x < targetX - 10) ai.x += speed; else if (ai.x > targetX + 10) ai.x -= speed;
    if (puck.y < state.height / 2) {
      if (ai.y < puck.y - 20) ai.y += speed; else if (ai.y > puck.y + 20) ai.y -= speed;
    } else if (ai.y > 100) ai.y -= speed * 0.8;
  } else {
    if (ai.x < state.width / 2 - 10) ai.x += speed * 0.5; else if (ai.x > state.width / 2 + 10) ai.x -= speed * 0.5;
    if (ai.y > 100) ai.y -= speed * 0.5;
  }
  constrainPaddle(state, ai, ai.x, ai.y, "top");
}

function collide(state: HockeyState, paddle: HockeyPaddle, isAi: boolean) {
  const dx = state.puck.x - paddle.x; const dy = state.puck.y - paddle.y;
  const distance = Math.hypot(dx, dy); const minimum = state.puck.radius + paddle.radius;
  if (distance >= minimum) return false;
  const safeDistance = distance || 0.001; const nx = dx / safeDistance; const ny = dy / safeDistance;
  state.puck.x += nx * (minimum - distance); state.puck.y += ny * (minimum - distance);
  const speed = Math.hypot(state.puck.vx, state.puck.vy);
  const baseHit = isAi && state.difficulty === "minimymy" ? 16 : 12;
  const hitForce = speed > 5 ? speed * 1.1 : baseHit;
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
    if (puck.x > left && puck.x < right) { state.score.player += 1; goal = "player"; resetHockeyPuck(state, 1, true); } else { puck.y = puck.radius; puck.vy *= -1; }
  } else if (puck.y + puck.radius > state.height) {
    if (puck.x > left && puck.x < right) { state.score.ai += 1; goal = "ai"; resetHockeyPuck(state, -1, true); } else { puck.y = state.height - puck.radius; puck.vy *= -1; }
  }
  const hit = collide(state, state.player, false) || collide(state, state.ai, true);
  if (state.score.player >= 7) { state.winner = "player"; state.running = false; }
  if (state.score.ai >= 7) { state.winner = "ai"; state.running = false; }
  return { goal, hit };
}
