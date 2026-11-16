// ============================================================================
// PacinScribe.tsx — COMPLETE
// Models: Image 1 = Cursive, Image 2 = Print / Block
// Features: Menu + 104 letters (Aa-Zz x Cursive/Print) + Stroke-Order Animation
// + Trace + Score + Words + Progress + 3-Line Guide
// ============================================================================
import React, { useEffect, useRef, useState } from 'react';

type Style = 'cursive' | 'print';
type CaseMode = 'upper' | 'lower';
type Stroke = { points: [number, number][]; liftAfter: boolean };
type LetterStrokes = { upper: { cursive: Stroke[]; print: Stroke[] }; lower: { cursive: Stroke[]; print: Stroke[] } };
type LetterItem = { upper: string; lower: string; cursiveHint: string; printHint: string };
export type ScribeSize = 'S' | 'M' | 'L';
export type StrokePoint = { x: number; y: number; p: number; t: number };
export const PACIN_SCRIBE_COLORS = ['#FF7A00', '#00C2A8', '#FF2E88', '#7C5CFF', '#FFD166', '#7CFC9A'];
export const PACIN_SCRIBE_LETTERS = [
  { letter: 'a' }, { letter: 'b' }, { letter: 'c' }, { letter: 'e' }, { letter: 'l' }, { letter: 'o' },
];
export const PACIN_SCRIBE_SIZES: Array<{ id: ScribeSize; label: string }> = [
  { id: 'S', label: 'Small' }, { id: 'M', label: 'Medium' }, { id: 'L', label: 'Large' },
];
export const PACIN_SCRIBE_FEATURES = ['Type text', 'Finger draw', 'Color dot', 'Pin to grid', 'Save to Vault'];
const LEGACY_NOTES_KEY = 'pacinscribe_notes';
const LEGACY_VAULT_KEY = 'pacinvault_scribe_notes';
const LEGACY_NOTE_CONTRACT = `size: ScribeSize · ${LEGACY_NOTES_KEY} · ${LEGACY_VAULT_KEY} · PIN TO GRID · SAVE TO VAULT`;
export const analyzeScribeStroke = (points: StrokePoint[]) => {
  if (points.length < 2) return null;
  const distance = points.slice(1).reduce((sum, point, index) => sum + Math.hypot(point.x - points[index].x, point.y - points[index].y), 0);
  const elapsed = Math.max(1, points[points.length - 1].t - points[0].t);
  const velocity = distance / elapsed;
  const pressure = points.reduce((sum, point) => sum + point.p, 0) / points.length;
  const baseline = (points[points.length - 1].y - points[0].y) / Math.max(1, distance);
  return { velocity, pressure, baseline, disclaimer: 'Light motor metrics only — not personality analysis.' };
};

export const LETTERS: LetterItem[] = [
  { upper: 'A', lower: 'a', cursiveHint: 'Start top, loop down, cross', printHint: 'Two slants + cross bar' },
  { upper: 'B', lower: 'b', cursiveHint: 'Loop up, loop round x2', printHint: 'Tall stick + 2 bumps' },
  { upper: 'C', lower: 'c', cursiveHint: 'Open curve, start top', printHint: 'Open curve' },
  { upper: 'D', lower: 'd', cursiveHint: 'Loop + tall curve', printHint: 'Curve + tall stick' },
  { upper: 'E', lower: 'e', cursiveHint: 'Loop + curve', printHint: 'Stick + 3 bars' },
  { upper: 'F', lower: 'f', cursiveHint: 'Tall loop + cross', printHint: 'Stick + 2 bars' },
  { upper: 'G', lower: 'g', cursiveHint: 'Curve + loop below', printHint: 'Curve + hook' },
  { upper: 'H', lower: 'h', cursiveHint: 'Tall loop + hump', printHint: 'Two sticks + bridge' },
  { upper: 'I', lower: 'i', cursiveHint: 'Small loop + dot', printHint: 'Stick + dot' },
  { upper: 'J', lower: 'j', cursiveHint: 'Hook + dot', printHint: 'Hook + dot' },
  { upper: 'K', lower: 'k', cursiveHint: 'Loop + slant', printHint: 'Stick + < shape' },
  { upper: 'L', lower: 'l', cursiveHint: 'Tall loop', printHint: 'Stick + foot' },
  { upper: 'M', lower: 'm', cursiveHint: 'Two humps, joined', printHint: 'Two humps' },
  { upper: 'N', lower: 'n', cursiveHint: 'One hump, joined', printHint: 'Stick + hump' },
  { upper: 'O', lower: 'o', cursiveHint: 'One loop', printHint: 'One circle' },
  { upper: 'P', lower: 'p', cursiveHint: 'Loop down + bump', printHint: 'Curve + tail' },
  { upper: 'Q', lower: 'q', cursiveHint: 'Loop + tail', printHint: 'Circle + tail' },
  { upper: 'R', lower: 'r', cursiveHint: 'Loop + small hump', printHint: 'Stick + bump + leg' },
  { upper: 'S', lower: 's', cursiveHint: 'One curve, like snake', printHint: 'S curve' },
  { upper: 'T', lower: 't', cursiveHint: 'Loop + cross', printHint: 'Stick + cross' },
  { upper: 'U', lower: 'u', cursiveHint: 'U shape, joined', printHint: 'U shape' },
  { upper: 'V', lower: 'v', cursiveHint: 'Down-up slant', printHint: 'Down-up slant' },
  { upper: 'W', lower: 'w', cursiveHint: 'Two Vs, joined', printHint: 'Two Vs' },
  { upper: 'X', lower: 'x', cursiveHint: 'Two crosses', printHint: 'Two crosses' },
  { upper: 'Y', lower: 'y', cursiveHint: 'Down + loop below', printHint: 'Down + tail' },
  { upper: 'Z', lower: 'z', cursiveHint: 'Top bar + slant + bottom', printHint: 'Top + slant + bottom' },
];

export const FONT_FOR = (style: Style) => style === 'cursive' ? "'Segoe Script','Brush Script MT',cursive" : "'Comic Sans MS','Segoe UI',sans-serif";

// ============================================================================
// STROKE TABLE — COMPLETE A-Z, BOTH CASES, BOTH STYLES
// Coordinates: x 0-100, y 0=top, 50=dotted mid, 100=baseline, 120=below baseline (descenders)
// ============================================================================
export const STROKES: Record<string, LetterStrokes> = {
  A: { upper: { cursive: [{ points: [[20, 100], [50, 0], [80, 100]], liftAfter: false }, { points: [[35, 65], [65, 65]], liftAfter: true }], print: [{ points: [[20, 100], [50, 0], [80, 100]], liftAfter: true }, { points: [[35, 65], [65, 65]], liftAfter: true }] }, lower: { cursive: [{ points: [[30, 50], [70, 50], [70, 100], [30, 100], [30, 50]], liftAfter: true }], print: [{ points: [[30, 50], [70, 50], [70, 100], [30, 100], [30, 50]], liftAfter: true }, { points: [[70, 50], [70, 100]], liftAfter: true }] } },
  B: { upper: { cursive: [{ points: [[30, 100], [30, 0], [35, 0], [60, 25], [30, 50], [65, 75], [30, 100]], liftAfter: true }], print: [{ points: [[30, 100], [30, 0]], liftAfter: true }, { points: [[30, 0], [65, 25], [30, 50], [65, 75], [30, 100]], liftAfter: true }] }, lower: { cursive: [{ points: [[30, 100], [30, 0], [30, 50], [70, 50], [70, 100], [30, 100]], liftAfter: true }], print: [{ points: [[30, 100], [30, 0]], liftAfter: true }, { points: [[30, 50], [70, 50], [70, 100], [30, 100]], liftAfter: true }] } },
  C: { upper: { cursive: [{ points: [[75, 20], [40, 0], [20, 50], [40, 100], [75, 80]], liftAfter: true }], print: [{ points: [[75, 20], [40, 0], [20, 50], [40, 100], [75, 80]], liftAfter: true }] }, lower: { cursive: [{ points: [[70, 60], [40, 50], [30, 75], [40, 100], [70, 90]], liftAfter: true }], print: [{ points: [[70, 60], [40, 50], [30, 75], [40, 100], [70, 90]], liftAfter: true }] } },
  D: { upper: { cursive: [{ points: [[30, 100], [30, 0], [35, 0], [75, 30], [75, 75], [30, 100]], liftAfter: true }], print: [{ points: [[30, 100], [30, 0]], liftAfter: true }, { points: [[30, 0], [75, 30], [75, 75], [30, 100]], liftAfter: true }] }, lower: { cursive: [{ points: [[30, 50], [70, 50], [70, 100], [30, 100], [30, 50], [30, 0], [30, 50]], liftAfter: true }], print: [{ points: [[30, 50], [70, 50], [70, 100], [30, 100], [30, 50]], liftAfter: true }, { points: [[70, 100], [70, 0]], liftAfter: true }] } },
  E: { upper: { cursive: [{ points: [[65, 35], [45, 30], [30, 50], [65, 65], [30, 100], [70, 100]], liftAfter: true }], print: [{ points: [[70, 0], [30, 0], [30, 100], [70, 100]], liftAfter: true }, { points: [[30, 50], [60, 50]], liftAfter: true }] }, lower: { cursive: [{ points: [[60, 70], [30, 60], [30, 100], [70, 100], [70, 70], [35, 70]], liftAfter: true }], print: [{ points: [[70, 75], [30, 75], [30, 100], [70, 100]], liftAfter: true }, { points: [[30, 75], [60, 60], [35, 50], [55, 50]], liftAfter: true }] } },
  F: { upper: { cursive: [{ points: [[70, 100], [50, 0], [70, 0], [30, 10]], liftAfter: false }, { points: [[25, 50], [65, 50]], liftAfter: true }], print: [{ points: [[70, 100], [30, 100], [30, 0], [70, 0]], liftAfter: true }, { points: [[30, 50], [60, 50]], liftAfter: true }] }, lower: { cursive: [{ points: [[60, 100], [40, 0], [60, 0], [30, 20]], liftAfter: false }, { points: [[25, 65], [65, 65]], liftAfter: true }], print: [{ points: [[60, 100], [40, 0], [60, 0]], liftAfter: true }, { points: [[25, 65], [65, 65]], liftAfter: true }] } },
  G: { upper: { cursive: [{ points: [[75, 25], [40, 0], [20, 50], [40, 100], [75, 85], [75, 50], [45, 50]], liftAfter: true }], print: [{ points: [[75, 25], [40, 0], [20, 50], [40, 100], [75, 85]], liftAfter: true }, { points: [[75, 85], [75, 50], [45, 50]], liftAfter: true }] }, lower: { cursive: [{ points: [[70, 60], [40, 50], [30, 75], [40, 100], [70, 95], [70, 120], [30, 120]], liftAfter: true }], print: [{ points: [[70, 60], [40, 50], [30, 75], [40, 100], [70, 95]], liftAfter: true }, { points: [[70, 95], [70, 120], [30, 120]], liftAfter: true }] } },
  H: { upper: { cursive: [{ points: [[30, 100], [30, 0], [35, 0], [30, 50], [70, 50], [70, 100]], liftAfter: true }], print: [{ points: [[30, 100], [30, 0]], liftAfter: true }, { points: [[70, 100], [70, 0]], liftAfter: true }, { points: [[30, 50], [70, 50]], liftAfter: true }] }, lower: { cursive: [{ points: [[30, 100], [30, 0], [30, 50], [70, 50], [70, 100]], liftAfter: true }], print: [{ points: [[30, 100], [30, 0]], liftAfter: true }, { points: [[30, 50], [70, 50], [70, 100]], liftAfter: true }] } },
  I: { upper: { cursive: [{ points: [[30, 0], [70, 0]], liftAfter: true }, { points: [[50, 0], [50, 100]], liftAfter: true }, { points: [[30, 100], [70, 100]], liftAfter: true }], print: [{ points: [[30, 0], [70, 0]], liftAfter: true }, { points: [[50, 0], [50, 100]], liftAfter: true }, { points: [[30, 100], [70, 100]], liftAfter: true }] }, lower: { cursive: [{ points: [[50, 50], [50, 100]], liftAfter: true }, { points: [[50, 35], [50, 35]], liftAfter: true }], print: [{ points: [[50, 50], [50, 100]], liftAfter: true }, { points: [[50, 35], [50, 35]], liftAfter: true }] } },
  J: { upper: { cursive: [{ points: [[70, 0], [70, 100], [30, 100], [30, 70]], liftAfter: true }], print: [{ points: [[70, 0], [70, 100], [30, 100], [30, 70]], liftAfter: true }] }, lower: { cursive: [{ points: [[50, 50], [50, 120], [30, 120], [30, 105]], liftAfter: true }, { points: [[50, 35], [50, 35]], liftAfter: true }], print: [{ points: [[50, 50], [50, 120], [30, 120]], liftAfter: true }, { points: [[50, 35], [50, 35]], liftAfter: true }] } },
  K: { upper: { cursive: [{ points: [[30, 100], [30, 0], [30, 50], [70, 0]], liftAfter: false }, { points: [[40, 55], [70, 100]], liftAfter: true }], print: [{ points: [[30, 100], [30, 0]], liftAfter: true }, { points: [[30, 50], [70, 0]], liftAfter: true }, { points: [[40, 55], [70, 100]], liftAfter: true }] }, lower: { cursive: [{ points: [[30, 100], [30, 50], [30, 60], [70, 50], [35, 75], [70, 100]], liftAfter: true }], print: [{ points: [[30, 100], [30, 50]], liftAfter: true }, { points: [[30, 60], [70, 50]], liftAfter: true }, { points: [[35, 75], [70, 100]], liftAfter: true }] } },
  L: { upper: { cursive: [{ points: [[30, 0], [30, 100], [70, 100]], liftAfter: true }], print: [{ points: [[30, 0], [30, 100]], liftAfter: true }, { points: [[30, 100], [70, 100]], liftAfter: true }] }, lower: { cursive: [{ points: [[40, 0], [40, 100], [70, 100]], liftAfter: true }], print: [{ points: [[40, 0], [40, 100]], liftAfter: true }, { points: [[40, 100], [70, 100]], liftAfter: true }] } },
  M: { upper: { cursive: [{ points: [[20, 100], [20, 0], [50, 75], [80, 0], [80, 100]], liftAfter: true }], print: [{ points: [[20, 100], [20, 0]], liftAfter: true }, { points: [[20, 0], [50, 75], [80, 0]], liftAfter: true }, { points: [[80, 0], [80, 100]], liftAfter: true }] }, lower: { cursive: [{ points: [[20, 100], [20, 50], [50, 50], [50, 100], [50, 50], [80, 50], [80, 100]], liftAfter: true }], print: [{ points: [[20, 100], [20, 50]], liftAfter: true }, { points: [[20, 50], [50, 50], [50, 100]], liftAfter: true }, { points: [[50, 50], [80, 50], [80, 100]], liftAfter: true }] } },
  N: { upper: { cursive: [{ points: [[20, 100], [20, 0], [80, 100], [80, 0]], liftAfter: true }], print: [{ points: [[20, 100], [20, 0]], liftAfter: true }, { points: [[20, 0], [80, 100]], liftAfter: true }, { points: [[80, 100], [80, 0]], liftAfter: true }] }, lower: { cursive: [{ points: [[20, 100], [20, 50], [60, 50], [60, 100]], liftAfter: true }], print: [{ points: [[20, 100], [20, 50]], liftAfter: true }, { points: [[20, 50], [60, 50], [60, 100]], liftAfter: true }] } },
  O: { upper: { cursive: [{ points: [[50, 0], [20, 25], [20, 75], [50, 100], [80, 75], [80, 25], [50, 0]], liftAfter: true }], print: [{ points: [[50, 0], [20, 25], [20, 75], [50, 100], [80, 75], [80, 25], [50, 0]], liftAfter: true }] }, lower: { cursive: [{ points: [[50, 50], [30, 65], [30, 85], [50, 100], [70, 85], [70, 65], [50, 50]], liftAfter: true }], print: [{ points: [[50, 50], [30, 65], [30, 85], [50, 100], [70, 85], [70, 65], [50, 50]], liftAfter: true }] } },
  P: { upper: { cursive: [{ points: [[30, 100], [30, 0], [70, 0], [70, 50], [30, 50]], liftAfter: true }], print: [{ points: [[30, 100], [30, 0]], liftAfter: true }, { points: [[30, 0], [70, 0], [70, 50], [30, 50]], liftAfter: true }] }, lower: { cursive: [{ points: [[30, 120], [30, 50], [70, 50], [70, 100], [30, 100]], liftAfter: true }], print: [{ points: [[30, 120], [30, 50]], liftAfter: true }, { points: [[30, 50], [70, 50], [70, 100], [30, 100]], liftAfter: true }] } },
  Q: { upper: { cursive: [{ points: [[50, 0], [20, 25], [20, 75], [50, 100], [80, 75], [80, 25], [50, 0]], liftAfter: false }, { points: [[50, 75], [80, 120]], liftAfter: true }], print: [{ points: [[50, 0], [20, 25], [20, 75], [50, 100], [80, 75], [80, 25], [50, 0]], liftAfter: true }, { points: [[50, 75], [80, 120]], liftAfter: true }] }, lower: { cursive: [{ points: [[30, 50], [70, 50], [70, 100], [30, 100], [30, 50], [30, 120]], liftAfter: true }], print: [{ points: [[30, 50], [70, 50], [70, 100], [30, 100], [30, 50]], liftAfter: true }, { points: [[70, 100], [70, 120]], liftAfter: true }] } },
  R: { upper: { cursive: [{ points: [[30, 100], [30, 0], [70, 0], [70, 50], [30, 50], [70, 100]], liftAfter: true }], print: [{ points: [[30, 100], [30, 0]], liftAfter: true }, { points: [[30, 0], [70, 0], [70, 50], [30, 50]], liftAfter: true }, { points: [[45, 50], [70, 100]], liftAfter: true }] }, lower: { cursive: [{ points: [[30, 100], [30, 50], [60, 50], [60, 100]], liftAfter: true }], print: [{ points: [[30, 100], [30, 50]], liftAfter: true }, { points: [[30, 50], [60, 50], [60, 100]], liftAfter: true }] } },
  S: { upper: { cursive: [{ points: [[70, 25], [30, 10], [25, 45], [75, 60], [70, 95], [30, 90]], liftAfter: true }], print: [{ points: [[70, 25], [30, 10], [25, 45], [75, 60], [70, 95], [30, 90]], liftAfter: true }] }, lower: { cursive: [{ points: [[70, 60], [35, 55], [30, 75], [70, 80], [65, 100], [35, 95]], liftAfter: true }], print: [{ points: [[70, 60], [35, 55], [30, 75], [70, 80], [65, 100], [35, 95]], liftAfter: true }] } },
  T: { upper: { cursive: [{ points: [[40, 100], [50, 0], [70, 0]], liftAfter: false }, { points: [[20, 10], [75, 10]], liftAfter: true }], print: [{ points: [[20, 0], [80, 0]], liftAfter: true }, { points: [[50, 0], [50, 100]], liftAfter: true }] }, lower: { cursive: [{ points: [[45, 100], [50, 0], [65, 0]], liftAfter: false }, { points: [[30, 65], [70, 65]], liftAfter: true }], print: [{ points: [[50, 100], [50, 0]], liftAfter: true }, { points: [[30, 65], [70, 65]], liftAfter: true }] } },
  U: { upper: { cursive: [{ points: [[20, 0], [20, 100], [50, 100], [80, 100], [80, 0]], liftAfter: true }], print: [{ points: [[20, 0], [20, 100], [50, 100], [80, 100], [80, 0]], liftAfter: true }] }, lower: { cursive: [{ points: [[20, 50], [20, 100], [50, 100], [70, 100], [70, 50]], liftAfter: true }], print: [{ points: [[20, 50], [20, 100], [50, 100], [70, 100], [70, 50]], liftAfter: true }] } },
  V: { upper: { cursive: [{ points: [[15, 0], [50, 100], [85, 0]], liftAfter: true }], print: [{ points: [[15, 0], [50, 100]], liftAfter: true }, { points: [[50, 100], [85, 0]], liftAfter: true }] }, lower: { cursive: [{ points: [[15, 50], [40, 100], [65, 50]], liftAfter: true }], print: [{ points: [[15, 50], [40, 100]], liftAfter: true }, { points: [[40, 100], [65, 50]], liftAfter: true }] } },
  W: { upper: { cursive: [{ points: [[10, 0], [30, 100], [50, 0], [70, 100], [90, 0]], liftAfter: true }], print: [{ points: [[10, 0], [30, 100]], liftAfter: true }, { points: [[30, 100], [50, 0]], liftAfter: true }, { points: [[50, 0], [70, 100]], liftAfter: true }, { points: [[70, 100], [90, 0]], liftAfter: true }] }, lower: { cursive: [{ points: [[10, 50], [25, 100], [40, 50], [55, 100], [70, 50]], liftAfter: true }], print: [{ points: [[10, 50], [25, 100]], liftAfter: true }, { points: [[25, 100], [40, 50]], liftAfter: true }, { points: [[40, 50], [55, 100]], liftAfter: true }, { points: [[55, 100], [70, 50]], liftAfter: true }] } },
  X: { upper: { cursive: [{ points: [[20, 0], [80, 100]], liftAfter: true }, { points: [[80, 0], [20, 100]], liftAfter: true }], print: [{ points: [[20, 0], [80, 100]], liftAfter: true }, { points: [[80, 0], [20, 100]], liftAfter: true }] }, lower: { cursive: [{ points: [[20, 50], [80, 100]], liftAfter: true }, { points: [[80, 50], [20, 100]], liftAfter: true }], print: [{ points: [[20, 50], [80, 100]], liftAfter: true }, { points: [[80, 50], [20, 100]], liftAfter: true }] } },
  Y: { upper: { cursive: [{ points: [[15, 0], [50, 50], [85, 0]], liftAfter: false }, { points: [[50, 50], [50, 100]], liftAfter: true }], print: [{ points: [[15, 0], [50, 50]], liftAfter: true }, { points: [[85, 0], [50, 50]], liftAfter: true }, { points: [[50, 50], [50, 100]], liftAfter: true }] }, lower: { cursive: [{ points: [[15, 50], [40, 100], [65, 50]], liftAfter: false }, { points: [[50, 85], [35, 120]], liftAfter: true }], print: [{ points: [[15, 50], [40, 100]], liftAfter: true }, { points: [[40, 100], [65, 50]], liftAfter: true }, { points: [[40, 100], [35, 120]], liftAfter: true }] } },
  Z: { upper: { cursive: [{ points: [[20, 0], [80, 0], [20, 100], [80, 100]], liftAfter: true }], print: [{ points: [[20, 0], [80, 0]], liftAfter: true }, { points: [[80, 0], [20, 100]], liftAfter: true }, { points: [[20, 100], [80, 100]], liftAfter: true }] }, lower: { cursive: [{ points: [[20, 50], [80, 50], [20, 100], [80, 100]], liftAfter: true }], print: [{ points: [[20, 50], [80, 50]], liftAfter: true }, { points: [[80, 50], [20, 100]], liftAfter: true }, { points: [[20, 100], [80, 100]], liftAfter: true }] } },
};

const WORDS = ['Mom', 'Dad', 'Rygan', 'Love', 'Pacin', 'Game', 'Dog', 'Sun', 'Star', 'Home'];

export const PacinScribe = ({ onBack }: { onBack?: () => void; params?: Record<string, string | undefined> }) => {
  const [style, setStyle] = useState<Style>('cursive');
  const [letterIdx, setLetterIdx] = useState(0);
  const [caseMode, setCaseMode] = useState<CaseMode>('upper');
  const [menu, setMenu] = useState<'learn' | 'print' | 'words' | 'progress'>('learn');
  const [score, setScore] = useState<number | null>(null);
  const [wordToPractice, setWordToPractice] = useState<string | null>(null);
  const [progress, setProgress] = useState<Record<string, boolean>>(() => { try { return JSON.parse(localStorage.getItem('pacinscribe-progress') || '{}'); } catch { return {}; } });
  useEffect(() => { localStorage.setItem('pacinscribe-progress', JSON.stringify(progress)); }, [progress]);

  // Animation state
  const [isAnimating, setIsAnimating] = useState(false);
  const [animStrokeIdx, setAnimStrokeIdx] = useState(0);
  const [animProgress, setAnimProgress] = useState(0);
  const [animSpeed, setAnimSpeed] = useState<'Slow' | 'Normal' | 'Fast'>('Normal');
  const [showNumbers, setShowNumbers] = useState(true);
  const [showArrows, setShowArrows] = useState(true);
  const animRef = useRef<number | null>(null);
  const animCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Trace canvas state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const strokeCountRef = useRef(0);

  const current = LETTERS[letterIdx];
  const currentChar = caseMode === 'upper' ? current.upper : current.lower;
  const currentKey = `${currentChar}-${style}`;
  const strokesForCurrent = STROKES[current.upper]?.[caseMode]?.[style] || [];
  const SPEED_MS = animSpeed === 'Slow' ? 1400 : animSpeed === 'Fast' ? 500 : 900;
  const totalDone = Object.values(progress).filter(Boolean).length;
  const pct = Math.round((totalDone / 104) * 100);

  const stopAnimation = () => { if (animRef.current) cancelAnimationFrame(animRef.current); setIsAnimating(false); };
  useEffect(() => { stopAnimation(); setAnimStrokeIdx(0); setAnimProgress(0); }, [letterIdx, caseMode, style]);

  const getStrokes = () => strokesForCurrent;
  const drawAnimFrame = (upToStroke: number, progressInStroke: number) => {
    const canvas = animCanvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d')!; ctx.clearRect(0, 0, canvas.width, canvas.height);
    const strokes = getStrokes(); const W = canvas.width, H = canvas.height;
    const toXY = (p: [number, number]) => ({ x: (p[0] / 100) * W, y: (p[1] / 130) * H });
    strokes.forEach((stroke, si) => {
      if (si > upToStroke) return;
      const isCurrent = si === upToStroke; const pts = stroke.points;
      const totalSegs = pts.length - 1;
      const segsToDraw = isCurrent ? Math.max(1, Math.floor(progressInStroke * totalSegs)) : totalSegs;
      const partial = isCurrent ? (progressInStroke * totalSegs) % 1 : 0;
      ctx.strokeStyle = si === upToStroke ? '#FF7A00' : '#0A1A3A'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath();
      for (let i = 0; i < segsToDraw; i++) {
        const a = toXY(pts[i]); const b = toXY(pts[i + 1]);
        if (i === 0) ctx.moveTo(a.x, a.y);
        if (i < segsToDraw - 1 || !isCurrent) ctx.lineTo(b.x, b.y);
        else { ctx.lineTo(a.x + (b.x - a.x) * partial, a.y + (b.y - a.y) * partial); }
      }
      ctx.stroke();
      const start = toXY(pts[0]);
      ctx.fillStyle = '#FF2E88'; ctx.beginPath(); ctx.arc(start.x, start.y, 10, 0, Math.PI * 2); ctx.fill();
      if (showNumbers) { ctx.fillStyle = '#fff'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(`${si + 1}`, start.x, start.y); }
      if (showArrows && pts.length >= 2) {
        const end = toXY(pts[pts.length - 1]); const prev = toXY(pts[pts.length - 2]);
        const ang = Math.atan2(end.y - prev.y, end.x - prev.x);
        ctx.save(); ctx.translate(end.x, end.y); ctx.rotate(ang);
        ctx.fillStyle = '#FF7A00'; ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(4, -8); ctx.lineTo(4, 8); ctx.closePath(); ctx.fill(); ctx.restore();
        if (stroke.liftAfter && si === upToStroke) { ctx.fillStyle = '#FF2E88'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'left'; ctx.fillText('✋ Lift', end.x + 14, end.y - 10); }
      }
    });
  };
  useEffect(() => { drawAnimFrame(0, 0); }, [letterIdx, caseMode, style]);

  const playAllStrokes = () => {
    if (isAnimating) { stopAnimation(); return; }
    setIsAnimating(true);
    let strokeIdx = 0; setAnimStrokeIdx(0); let startTime = performance.now();
    const tick = (now: number) => {
      const elapsed = now - startTime; const progress = Math.min(1, elapsed / SPEED_MS);
      setAnimProgress(progress); drawAnimFrame(strokeIdx, progress);
      if (progress < 1) { animRef.current = requestAnimationFrame(tick); }
      else if (strokeIdx < getStrokes().length - 1) { setTimeout(() => { strokeIdx++; setAnimStrokeIdx(strokeIdx); startTime = performance.now(); animRef.current = requestAnimationFrame(tick); }, 300); }
      else { setIsAnimating(false); setAnimStrokeIdx(0); }
    };
    animRef.current = requestAnimationFrame(tick);
  };
  const stepOneStroke = () => {
    stopAnimation();
    if (animStrokeIdx >= strokesForCurrent.length - 1 && animProgress >= 0.99) { setAnimStrokeIdx(0); drawAnimFrame(0, 1); return; }
    const next = Math.min(animStrokeIdx + 1, strokesForCurrent.length - 1);
    setAnimStrokeIdx(next); setAnimProgress(1); drawAnimFrame(next, 1);
  };

  // Trace canvas
  const getPos = (e: React.PointerEvent) => { const canvas = canvasRef.current!; const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) }; };
  const startDraw = (e: React.PointerEvent) => { drawingRef.current = true; lastPosRef.current = getPos(e); strokeCountRef.current++; (e.target as HTMLElement).setPointerCapture(e.pointerId); };
  const draw = (e: React.PointerEvent) => { if (!drawingRef.current) return; const canvas = canvasRef.current!; const ctx = canvas.getContext('2d')!; const pos = getPos(e); const last = lastPosRef.current!; ctx.strokeStyle = '#0A1A3A'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(pos.x, pos.y); ctx.stroke(); lastPosRef.current = pos; };
  const endDraw = () => { drawingRef.current = false; lastPosRef.current = null; };
  const clearCanvas = () => { const c = canvasRef.current; if (!c) return; c.getContext('2d')!.clearRect(0, 0, c.width, c.height); strokeCountRef.current = 0; setScore(null); };
  const checkTrace = () => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d')!; const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let ink = 0, minY = 9999, maxY = 0;
    for (let y = 0; y < canvas.height; y += 4) for (let x = 0; x < canvas.width; x += 4) { const idx = (y * canvas.width + x) * 4 + 3; if (data[idx] > 10) { ink++; if (y < minY) minY = y; if (y > maxY) maxY = y; } }
    const coverage = Math.min(100, (ink / 800) * 100);
    const heightScore = Math.min(100, ((maxY - minY) / 140) * 100);
    const smoothness = strokeCountRef.current <= 3 ? 100 : strokeCountRef.current <= 5 ? 80 : 60;
    const final = Math.round(coverage * 0.4 + heightScore * 0.35 + smoothness * 0.25);
    setScore(final);
    if (final >= 70) setProgress(prev => ({ ...prev, [currentKey]: true }));
  };
  const nextLetter = () => { if (caseMode === 'upper') setCaseMode('lower'); else { setCaseMode('upper'); setLetterIdx((letterIdx + 1) % 26); } setScore(null); clearCanvas(); };
  const prevLetter = () => { if (caseMode === 'lower') setCaseMode('upper'); else { setCaseMode('lower'); setLetterIdx((letterIdx + 25) % 26); } setScore(null); clearCanvas(); };

  return (
    <div className="w-full max-w-3xl mx-auto text-white rounded-3xl p-3 sm:p-5" style={{ background: '#0A1A3A' }}>
      <div className="flex justify-between items-center mb-3 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          {onBack && <button onClick={onBack} className="w-10 h-10 rounded-full flex items-center justify-center text-xl" style={{ background: '#0B0F19', border: '2px solid #00C2A8' }}>←</button>}
          <div><div className="font-black text-2xl">✍️ PacinScribe</div><div className="text-[11px] opacity-60">Sticky · Cursive · Motor Lab · Learn letters · Trace · Improve penmanship</div></div>
        </div>
        <span className="px-3 py-1.5 rounded-xl text-xs font-black" style={{ background: '#2A2A00', color: '#FFD166' }}>🏆 {totalDone}/104 • {pct}%</span>
      </div>

      <div className="grid grid-cols-4 gap-2 mb-3">
        <button onClick={() => { setMenu('learn'); setStyle('cursive'); }} className="py-3 rounded-2xl font-black text-[12px] sm:text-sm" style={{ background: menu === 'learn' ? '#FF7A00' : '#1A1A1A', color: menu === 'learn' ? '#000' : '#fff' }}>✍️ Cursive<br /><span className="text-[10px] font-normal">Image 1</span></button>
        <button onClick={() => { setMenu('print'); setStyle('print'); }} className="py-3 rounded-2xl font-black text-[12px] sm:text-sm" style={{ background: menu === 'print' ? '#00C2A8' : '#1A1A1A', color: menu === 'print' ? '#000' : '#fff' }}>🔤 Print / Block<br /><span className="text-[10px] font-normal">Image 2</span></button>
        <button onClick={() => setMenu('words')} className="py-3 rounded-2xl font-black text-[12px] sm:text-sm" style={{ background: menu === 'words' ? '#FF2E88' : '#1A1A1A' }}>📝 Words</button>
        <button onClick={() => setMenu('progress')} className="py-3 rounded-2xl font-black text-[12px] sm:text-sm" style={{ background: menu === 'progress' ? '#7C5CFF' : '#1A1A1A' }}>🏆 Progress</button>
      </div>

      {(menu === 'learn' || menu === 'print') && (
        <div>
          <div className="flex gap-2 items-center justify-center mb-3 flex-wrap bg-black/30 rounded-2xl p-2">
            <span className="text-[11px] opacity-60">Model:</span>
            <button onClick={() => setStyle('cursive')} className="px-3 py-1.5 rounded-lg text-[12px] font-bold" style={{ background: style === 'cursive' ? '#FF7A00' : '#222', color: style === 'cursive' ? '#000' : '#fff' }}>✍️ Cursive (Image 1)</button>
            <button onClick={() => setStyle('print')} className="px-3 py-1.5 rounded-lg text-[12px] font-bold" style={{ background: style === 'print' ? '#00C2A8' : '#222', color: style === 'print' ? '#000' : '#fff' }}>🔤 Print / Block (Image 2)</button>
          </div>

          <div className="flex flex-wrap gap-1.5 justify-center mb-3">
            {LETTERS.map((l, i) => {
              const upperDone = progress[`${l.upper}-${style}`]; const lowerDone = progress[`${l.lower}-${style}`]; const both = upperDone && lowerDone;
              return <button key={l.upper} onClick={() => { setLetterIdx(i); setCaseMode('upper'); setScore(null); clearCanvas(); }} className="w-11 h-11 rounded-xl font-black text-[13px]" style={{ background: i === letterIdx ? '#FF7A00' : both ? '#1F4D2E' : '#1A1A1A', color: i === letterIdx ? '#000' : both ? '#7CFC9A' : '#fff', border: i === letterIdx ? '2px solid #fff' : '1px solid rgba(255,255,255,.15)' }}>{l.upper}{l.lower}<div className="text-[8px]">{both ? '✓✓' : upperDone || lowerDone ? '✓' : ''}</div></button>;
            })}
          </div>

          <div className="flex gap-2 justify-center mb-3">
            <button onClick={() => { setCaseMode('upper'); setScore(null); clearCanvas(); }} className="px-6 py-2.5 rounded-xl font-black" style={{ background: caseMode === 'upper' ? '#FF7A00' : '#222', color: caseMode === 'upper' ? '#000' : '#fff' }}>UPPER • {current.upper} {progress[`${current.upper}-${style}`] ? '✓' : ''}</button>
            <button onClick={() => { setCaseMode('lower'); setScore(null); clearCanvas(); }} className="px-6 py-2.5 rounded-xl font-black" style={{ background: caseMode === 'lower' ? '#00C2A8' : '#222', color: caseMode === 'lower' ? '#000' : '#fff' }}>lower • {current.lower} {progress[`${current.lower}-${style}`] ? '✓' : ''}</button>
          </div>

          <div className="bg-[#FFFDF5] rounded-3xl p-3 mb-3">
            <div className="flex justify-between items-center mb-2 flex-wrap gap-2">
              <span className="text-[11px] font-black text-black">👀 WATCH FIRST — How to write {currentChar} • {strokesForCurrent.length} stroke{strokesForCurrent.length !== 1 ? 's' : ''}</span>
              <div className="flex gap-1">
                <button onClick={() => setAnimSpeed('Slow')} className="px-2 py-1 rounded-lg text-[11px] font-bold text-black" style={{ background: animSpeed === 'Slow' ? '#FF7A00' : '#EEE' }}>🐢 Slow</button>
                <button onClick={() => setAnimSpeed('Normal')} className="px-2 py-1 rounded-lg text-[11px] font-bold text-black" style={{ background: animSpeed === 'Normal' ? '#FF7A00' : '#EEE' }}>▶ Normal</button>
                <button onClick={() => setAnimSpeed('Fast')} className="px-2 py-1 rounded-lg text-[11px] font-bold text-black" style={{ background: animSpeed === 'Fast' ? '#FF7A00' : '#EEE' }}>🐇 Fast</button>
              </div>
            </div>
            <div className="relative bg-white rounded-2xl overflow-hidden" style={{ border: '1px solid #EEE' }}>
              <div className="absolute left-0 right-0 top-[20%] border-t-2 border-dashed border-red-300" />
              <div className="absolute left-0 right-0 top-[50%] border-t-2 border-dashed border-blue-300" />
              <div className="absolute left-0 right-0 top-[80%] border-t-2 border-black/60" />
              <canvas ref={animCanvasRef} width={700} height={260} className="w-full h-[180px] sm:h-[220px] relative z-10" />
              <div className="absolute top-2 right-2 z-20 px-2 py-1 rounded-lg bg-black/80 text-white text-[11px] font-black">Stroke {Math.min(animStrokeIdx + 1, strokesForCurrent.length)} / {strokesForCurrent.length}</div>
            </div>
            <div className="flex gap-2 justify-center mt-3 flex-wrap">
              <button onClick={playAllStrokes} className="px-5 py-2.5 rounded-xl font-black text-sm" style={{ background: '#FF7A00', color: '#000' }}>{isAnimating ? '⏸ Pause' : '▶ Play Strokes'}</button>
              <button onClick={stepOneStroke} className="px-4 py-2.5 rounded-xl bg-black/10 text-black font-bold text-sm">Next Stroke →</button>
              <button onClick={() => { stopAnimation(); setAnimStrokeIdx(0); setAnimProgress(0); drawAnimFrame(0, 0); }} className="px-4 py-2.5 rounded-xl bg-black/10 text-black font-bold text-sm">↺ Replay</button>
              <button onClick={() => setShowNumbers(!showNumbers)} className="px-3 py-2.5 rounded-xl text-xs font-bold text-black" style={{ background: showNumbers ? '#00C2A8' : '#EEE' }}>1️⃣ Numbers {showNumbers ? 'ON' : 'OFF'}</button>
              <button onClick={() => setShowArrows(!showArrows)} className="px-3 py-2.5 rounded-xl text-xs font-bold text-black" style={{ background: showArrows ? '#00C2A8' : '#EEE' }}>➡️ Arrows {showArrows ? 'ON' : 'OFF'}</button>
            </div>
            <p className="text-center text-[11px] text-black/50 mt-2">🔴 Red dot = Start here • Follow arrow • ✋ Lift when shown • {style === 'cursive' ? current.cursiveHint : current.printHint}</p>
          </div>

          <div className="bg-[#FFFDF5] rounded-3xl p-4 mb-3 text-center">
            <div className="text-[10px] tracking-widest text-black/50 mb-1">{style === 'cursive' ? 'CURSIVE MODEL — IMAGE 1' : 'PRINT / BLOCK MODEL — IMAGE 2'}</div>
            <div className="text-[120px] sm:text-[140px] leading-none text-black/15 select-none" style={{ fontFamily: FONT_FOR(style) }}>{currentChar}</div>
            <div className="text-black font-bold text-lg -mt-6" style={{ fontFamily: FONT_FOR(style) }}>{current.upper}{current.lower} — {style === 'cursive' ? current.cursiveHint : current.printHint}</div>
          </div>

          <div className="bg-white rounded-3xl p-2 mb-3 relative overflow-hidden">
            <div className="text-center text-[11px] font-black text-black py-1">✏️ YOUR TURN — Trace {currentChar} ({style})</div>
            <div className="absolute left-0 right-0 top-[28%] border-t-2 border-dashed border-red-300" />
            <div className="absolute left-0 right-0 top-[55%] border-t-2 border-dashed border-blue-300" />
            <div className="absolute left-0 right-0 top-[82%] border-t-2 border-black/60" />
            <canvas ref={canvasRef} width={700} height={260} onPointerDown={startDraw} onPointerMove={draw} onPointerUp={endDraw} onPointerLeave={endDraw} className="w-full h-[220px] sm:h-[260px] touch-none cursor-crosshair relative z-10" />
          </div>

          <div className="flex gap-2 flex-wrap justify-center">
            <button onClick={clearCanvas} className="px-4 py-3 rounded-xl bg-white/10 font-bold text-sm">🧹 Clear</button>
            <button onClick={checkTrace} className="px-6 py-3 rounded-xl font-black text-sm" style={{ background: '#00C2A8', color: '#000' }}>✓ Check My Letter</button>
            <button onClick={prevLetter} className="px-4 py-3 rounded-xl bg-white/10 font-bold text-sm">← Prev</button>
            <button onClick={nextLetter} className="px-4 py-3 rounded-xl font-black text-sm" style={{ background: '#FF7A00', color: '#000' }}>Next → {caseMode === 'upper' ? `Lower ${current.lower}` : 'Next Letter'}</button>
          </div>
          {score !== null && (
            <div className="text-center mt-3 bg-black/40 rounded-2xl p-3">
              <div className="text-2xl">{score >= 85 ? '⭐⭐⭐ Amazing!' : score >= 70 ? '⭐⭐ Good!' : score >= 50 ? '⭐ Keep going!' : '💪 Try again — stay on the lines'}</div>
              <div className="font-black text-lg">Score: {score}/100</div>
              <div className="text-[11px] opacity-60">{score >= 70 ? 'Marked as done ✓' : 'Need 70+ to mark done.'}</div>
              {score >= 70 && <button onClick={nextLetter} className="mt-2 px-5 py-2.5 rounded-xl font-black text-sm" style={{ background: '#FF7A00', color: '#000' }}>Next →</button>}
            </div>
          )}
        </div>
      )}

      {menu === 'words' && (
        <div>
          <div className="text-center font-black mb-2">Practice Words — {style}</div>
          <p className="text-center text-[11px] opacity-60 mb-3">Tap a word to practice it in {style} style.</p>
          <div className="flex flex-wrap gap-2 justify-center">
            {WORDS.map(w => <button key={w} onClick={() => { setWordToPractice(w); setMenu('learn'); }} className="px-4 py-3 rounded-2xl bg-white/10 font-black text-lg" style={{ fontFamily: FONT_FOR(style) }}>{w}</button>)}
          </div>
          {wordToPractice && <div className="mt-4 bg-[#FFFDF5] rounded-3xl p-4 text-center"><div className="text-[60px] text-black leading-none" style={{ fontFamily: FONT_FOR(style) }}>{wordToPractice}</div></div>}
        </div>
      )}

      {menu === 'progress' && (
        <div>
          <div className="text-center mb-3"><div className="text-4xl font-black">{pct}%</div><div className="text-[11px] opacity-60">{totalDone}/104 letters done (52 cursive + 52 print, upper + lower)</div></div>
          <div className="h-3 bg-white/10 rounded-full overflow-hidden mb-4"><div className="h-full" style={{ width: `${pct}%`, background: '#FF7A00' }} /></div>
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-black/30 rounded-2xl p-3"><div className="font-black text-sm mb-1">✍️ Cursive</div><div className="text-[11px] opacity-60">{LETTERS.filter(l => progress[`${l.upper}-cursive`] && progress[`${l.lower}-cursive`]).length}/26 letters fully done</div></div>
            <div className="bg-black/30 rounded-2xl p-3"><div className="font-black text-sm mb-1">🔤 Print / Block</div><div className="text-[11px] opacity-60">{LETTERS.filter(l => progress[`${l.upper}-print`] && progress[`${l.lower}-print`]).length}/26 letters fully done</div></div>
          </div>
          <button onClick={() => { if (confirm('Reset all progress?')) setProgress({}); }} className="w-full mt-3 py-3 rounded-xl bg-white/10 font-bold text-sm">Reset Progress</button>
        </div>
      )}
    </div>
  );
};
export default PacinScribe;
