export type RiposteRole = "defense" | "attack";

export type RiposteDirection =
  | "up-left"
  | "up-center"
  | "up-right"
  | "down-left"
  | "down-center"
  | "down-right";

export type RiposteMove = {
  direction: RiposteDirection;
  role: RiposteRole;
  label: string;
  cue: string;
};

export const RIPOSTE_MOVES: RiposteMove[] = [
  { direction: "up-left", role: "defense", label: "UP-LEFT", cue: "Parry high from the right" },
  { direction: "up-center", role: "defense", label: "UP-CENTER", cue: "Guard the center line" },
  { direction: "up-right", role: "defense", label: "UP-RIGHT", cue: "Parry high from the left" },
  { direction: "down-left", role: "attack", label: "DOWN-LEFT", cue: "Cut across to the left" },
  { direction: "down-center", role: "attack", label: "DOWN-CENTER", cue: "Drive down the center" },
  { direction: "down-right", role: "attack", label: "DOWN-RIGHT", cue: "Cut across to the right" },
];

export const RIPOSTE_AVATAR_EMOJIS = ["⚡", "🛡️", "🔥", "🌊", "🦊"] as const;

export function classifySwipe(startX: number, startY: number, endX: number, endY: number): RiposteDirection | null {
  const dx = endX - startX;
  const dy = endY - startY;
  const distance = Math.hypot(dx, dy);
  if (distance < 42 || Math.abs(dx) < 18 && Math.abs(dy) < 18) return null;
  const vertical = Math.abs(dy) >= Math.abs(dx) * 1.25;
  const horizontal = Math.abs(dx) >= Math.abs(dy) * 1.25;
  if (vertical && dy < 0) return "up-center";
  if (vertical && dy > 0) return "down-center";
  if (horizontal && dx < 0) return "down-left";
  if (horizontal && dx > 0) return "down-right";
  if (dx < 0 && dy < 0) return "up-left";
  if (dx > 0 && dy < 0) return "up-right";
  if (dx < 0 && dy > 0) return "down-left";
  return "down-right";
}

export function moveFor(direction: RiposteDirection): RiposteMove {
  return RIPOSTE_MOVES.find((move) => move.direction === direction) ?? RIPOSTE_MOVES[0];
}

export function scoreResponse(prompt: RiposteMove, response: RiposteDirection | null): { success: boolean; points: number; message: string } {
  if (!response) return { success: false, points: 0, message: "No response — reset your stance." };
  if (response !== prompt.direction) return { success: false, points: 0, message: `Missed ${prompt.label}. Read the next cue.` };
  return prompt.role === "defense"
    ? { success: true, points: 2, message: "Clean block. Perimeter held." }
    : { success: true, points: 3, message: "Direct strike. Initiative secured." };
}

export function nextPrompt(seed: number, previous?: RiposteDirection): RiposteMove {
  const offset = Math.abs(Math.floor(seed)) % RIPOSTE_MOVES.length;
  const candidate = RIPOSTE_MOVES[offset];
  if (!previous || candidate.direction !== previous) return candidate;
  return RIPOSTE_MOVES[(offset + 1) % RIPOSTE_MOVES.length];
}
