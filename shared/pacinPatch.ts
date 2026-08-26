export type PacinPatchQuadrantId = 1 | 2 | 3 | 4;

export type PacinPatchQuadrant = {
  id: PacinPatchQuadrantId;
  label: string;
  displayLabel: string;
};

export const PACIN_PATCH_QUADRANTS: readonly PacinPatchQuadrant[] = [
  { id: 1, label: "DREAM / DESIRE", displayLabel: "DREAM\nDESIRE" },
  { id: 2, label: "POSITIVE", displayLabel: "POSITIVE" },
  { id: 3, label: "NOW", displayLabel: "NOW" },
  { id: 4, label: "REAL", displayLabel: "REAL" },
];

export type PacinPatchState = {
  locked: Record<PacinPatchQuadrantId, boolean>;
  isFullyLocked: boolean;
  breathingStartedAt: number | null;
  lastLockedLabel: string | null;
  log: string;
};

export function createPacinPatchState(): PacinPatchState {
  return {
    locked: { 1: false, 2: false, 3: false, 4: false },
    isFullyLocked: false,
    breathingStartedAt: null,
    lastLockedLabel: null,
    log: "> INITIATING PACINPATCH PROTOCOL. TAP QUADRANTS TO SECURE THE PERIMETER.",
  };
}

export function lockPacinPatchQuadrant(
  state: PacinPatchState,
  id: PacinPatchQuadrantId,
  label: string,
): PacinPatchState {
  if (state.isFullyLocked || state.locked[id]) return state;
  const locked = { ...state.locked, [id]: true };
  const fullyLocked = Object.values(locked).every(Boolean);
  return {
    ...state,
    locked,
    isFullyLocked: fullyLocked,
    lastLockedLabel: label,
    log: fullyLocked
      ? "> ALL SECTORS ALIGNED. INITIATING TPN HARD-LOCK (4-4-4). BREATHE."
      : `> SECTOR SECURED: ${label}`,
  };
}

export function beginPacinPatchBreathing(state: PacinPatchState, startedAt: number): PacinPatchState {
  if (!state.isFullyLocked || state.breathingStartedAt !== null) return state;
  return { ...state, breathingStartedAt: startedAt };
}

export function resetPacinPatch(): PacinPatchState {
  return createPacinPatchState();
}

export function countLockedPacinPatchQuadrants(state: PacinPatchState): number {
  return Object.values(state.locked).filter(Boolean).length;
}

export function getPacinPatchBreathingLabel(elapsedMs: number): string {
  const phase = ((Math.max(0, elapsedMs) % 16000) / 4000) | 0;
  return ["INHALE · 4", "HOLD · 4", "EXHALE · 4", "HOLD · 4"][phase] ?? "INHALE · 4";
}

export function isPacinPatchBreathing(state: PacinPatchState): boolean {
  return state.isFullyLocked && state.breathingStartedAt !== null;
}

export function isPacinPatchComplete(state: PacinPatchState): boolean {
  return isPacinPatchBreathing(state);
}
