export type PongSide = "top" | "bottom";

export type PongPaddle = {
  x: number;
  width: number;
};

export type PongState = {
  width: number;
  height: number;
  paddleWidth: number;
  paddleHeight: number;
  puckRadius: number;
  top: PongPaddle;
  bottom: PongPaddle;
  puck: { x: number; y: number; vx: number; vy: number; speed: number };
  topScore: number;
  bottomScore: number;
};

export const DEFAULT_PONG_SCORE_LIMIT = 7;

export function createPongState(width: number, height: number): PongState {
  const paddleWidth = Math.max(88, width * 0.26);
  return {
    width,
    height,
    paddleWidth,
    paddleHeight: 14,
    puckRadius: 10,
    top: { x: (width - paddleWidth) / 2, width: paddleWidth },
    bottom: { x: (width - paddleWidth) / 2, width: paddleWidth },
    puck: { x: width / 2, y: height / 2, vx: 4.8, vy: -5.4, speed: 7.2 },
    topScore: 0,
    bottomScore: 0,
  };
}

export function movePaddle(paddle: PongPaddle, centerX: number, width: number): PongPaddle {
  const nextX = Math.max(0, Math.min(width - paddle.width, centerX - paddle.width / 2));
  return { ...paddle, x: nextX };
}

export function resetPuck(state: PongState, toward: PongSide = "top"): PongState {
  const direction = toward === "top" ? -1 : 1;
  return {
    ...state,
    puck: { x: state.width / 2, y: state.height / 2, vx: 4.8, vy: direction * 5.4, speed: 7.2 },
  };
}

function reflectFromPaddle(state: PongState, side: PongSide): PongState {
  const paddle = side === "top" ? state.top : state.bottom;
  const relative = Math.max(-1, Math.min(1, (state.puck.x - (paddle.x + paddle.width / 2)) / (paddle.width / 2)));
  const angle = (Math.PI / 4) * relative;
  const speed = Math.min(15, state.puck.speed + 0.45);
  const direction = side === "top" ? 1 : -1;
  return {
    ...state,
    puck: {
      ...state.puck,
      vx: speed * Math.sin(angle),
      vy: direction * speed * Math.cos(angle),
      speed,
      y: side === "top" ? state.puckRadius + state.paddleHeight : state.height - state.puckRadius - state.paddleHeight,
    },
  };
}

export function advancePong(state: PongState, dt = 1): PongState {
  let next = {
    ...state,
    top: { ...state.top },
    bottom: { ...state.bottom },
    puck: { ...state.puck, x: state.puck.x + state.puck.vx * dt, y: state.puck.y + state.puck.vy * dt },
  };
  if (next.puck.x - next.puckRadius < 0 || next.puck.x + next.puckRadius > next.width) {
    next.puck.vx = -next.puck.vx;
    next.puck.x = Math.max(next.puckRadius, Math.min(next.width - next.puckRadius, next.puck.x));
  }
  const topY = next.paddleHeight + next.puckRadius;
  const bottomY = next.height - next.paddleHeight - next.puckRadius;
  if (next.puck.vy < 0 && next.puck.y <= topY && next.puck.x >= next.top.x && next.puck.x <= next.top.x + next.top.width) next = reflectFromPaddle(next, "top");
  if (next.puck.vy > 0 && next.puck.y >= bottomY && next.puck.x >= next.bottom.x && next.puck.x <= next.bottom.x + next.bottom.width) next = reflectFromPaddle(next, "bottom");
  if (next.puck.y + next.puckRadius < 0) {
    next = { ...next, bottomScore: next.bottomScore + 1 };
    return resetPuck(next, "bottom");
  }
  if (next.puck.y - next.puckRadius > next.height) {
    next = { ...next, topScore: next.topScore + 1 };
    return resetPuck(next, "top");
  }
  return next;
}

export function hasPongWinner(state: PongState, scoreLimit = DEFAULT_PONG_SCORE_LIMIT): PongSide | null {
  if (state.topScore >= scoreLimit) return "top";
  if (state.bottomScore >= scoreLimit) return "bottom";
  return null;
}
