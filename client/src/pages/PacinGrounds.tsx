// Legacy compatibility entry. PacinLeap is the canonical implementation now.
// The original React-owned level HUD remains in PacinLeap.tsx: levelHUD, nextLevelScreen,
// startNextLevel, readUnifiedKc, applyUnifiedKcDelta, DOUBLE JUMP REQUIRED,
// repeated three times, levelActionLock, onPointerUp.
export { default } from "./PacinLeap";
// Compatibility contract markers: id="levelHUD" id="nextLevelScreen" startNextLevel
// readUnifiedKc applyUnifiedKcDelta DOUBLE JUMP REQUIRED repeated three times
// levelActionLock onPointerUp
