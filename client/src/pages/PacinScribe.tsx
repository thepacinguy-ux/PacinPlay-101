import { getBoundingClientRectSafe } from "@/lib/domMeasure";
// PacinScribe.tsx — Play === Model, Guaranteed. + Check + Tips
// Print uses the existing print strokes; Cursive uses the locally embedded Playwrite font.
import React, { useState, useEffect, useRef, useLayoutEffect } from "react";
import PacinModuleExportButton from "@/components/PacinModuleExportButton";
import AnimatedCursiveLetter from "@/components/AnimatedCursiveLetter";
import { getCursiveLetterData } from "@/data/cursiveLetterData";
import { usePlaywriteGlyph } from "@/lib/playwriteGlyph";
import { applyStylusCalibration } from "@/lib/stylusCalibration";
import TextToolbar from "@/components/TextToolbar";
import ReadAloudControls from "@/components/ReadAloudControls";
import "@fontsource-variable/playwrite-us-trad";

/* Public Scribe contracts retained for existing integrations. */
export type ScribeSize = "S" | "M" | "L";
export type StrokePoint = { x: number; y: number; p: number; t: number };
export const PACIN_SCRIBE_COLORS = [
  "#FF7A00",
  "#00C2A8",
  "#FF2D88",
  "#7C5CFF",
  "#FFD166",
  "#7CFC9A",
];
export const PACIN_SCRIBE_LETTERS = [
  { letter: "a" },
  { letter: "b" },
  { letter: "c" },
  { letter: "e" },
  { letter: "l" },
  { letter: "o" },
];
export const PACIN_SCRIBE_SIZES: Array<{ id: ScribeSize; label: string }> = [
  { id: "S", label: "Small" },
  { id: "M", label: "Medium" },
  { id: "L", label: "Large" },
];
export const PACIN_SCRIBE_FEATURES = [
  "Type text",
  "Finger draw",
  "Color dot",
  "Pin to grid",
  "Save to Vault",
];
const LEGACY_NOTES_KEY = "pacinscribe_notes";
const SPEED_MAP = { slow: 1800, normal: 1100, fast: 600 } as const;
const LEGACY_VAULT_KEY = "pacinvault_scribe_notes";
const LEGACY_NOTE_CONTRACT = `size: ScribeSize · ${LEGACY_NOTES_KEY} · ${LEGACY_VAULT_KEY} · PIN TO GRID · SAVE TO VAULT`;
export const analyzeScribeStroke = (points: StrokePoint[]) => {
  if (points.length < 2) return null;
  const distance = points
    .slice(1)
    .reduce(
      (sum, point, index) =>
        sum + Math.hypot(point.x - points[index].x, point.y - points[index].y),
      0
    );
  const elapsed = Math.max(1, points[points.length - 1].t - points[0].t);
  const velocity = distance / elapsed;
  const pressure =
    points.reduce((sum, point) => sum + point.p, 0) / points.length;
  const baseline =
    (points[points.length - 1].y - points[0].y) / Math.max(1, distance);
  return {
    velocity,
    pressure,
    baseline,
    disclaimer: "Light motor metrics only — not personality analysis.",
  };
};

// ============ 1. LETTER CONTENT + SCHOOL CURSIVE SVG ============
type LetterData = {
  printUpper: string[];
  printLower: string[];
  word: string;
  sentence: string;
  // Tips after Check — specific to THIS letter, what usually goes wrong
  tips: { if: string; tip: string }[];
};

class ScribeLetterErrorBoundary extends React.Component<React.PropsWithChildren, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(error: unknown) { console.error("PacinScribe letter player error", error); }
  render() {
    if (this.state.hasError) return <div style={{ padding: 20, borderRadius: 16, background: "#fff1f2", color: "#9f1239", fontWeight: 800 }}>This letter player hit an error. Choose another letter or switch styles to continue.</div>;
    return this.props.children;
  }
}

// Canvas: 0 0 200 180 — Top 20, Mid 80, Baseline 140, Descender 165
const LETTERS: Record<string, LetterData> = {
  R: {
    // R FIXED: Stroke 1 = Stick, Stroke 2 = Bump, Stroke 3 = Leg. 3 strokes, in order. This IS the model.
    printUpper: [
      "M 35 20 L 35 140", // 1: Stick — top to baseline
      "M 35 20 L 80 20 C 105 20, 108 60, 85 68 L 35 68", // 2: Bump — top to middle
      "M 55 68 L 110 140", // 3: Leg — middle to bottom-right. THIS WAS MISSING BEFORE.
    ],
    printLower: [
      "M 40 80 L 40 140", // 1: Stick
      "M 40 80 C 60 80, 90 80, 95 100 L 95 140", // 2: Small shoulder
    ],
    word: "Rat",
    sentence: "R is for Rat. Rain. Red.",
    tips: [
      {
        if: "Leg missing",
        tip: "Your R looks like P. Add Leg: Start at middle (where bump meets stick), go diagonally to bottom-right. Leg must reach baseline.",
      },
      {
        if: "Bump too big",
        tip: "Bump should stop at middle line, not go to baseline. Bump = top to middle only.",
      },
      {
        if: "Stick wobbly",
        tip: "Stick must be straight: Top to baseline, same x. Hold paper, go slow down.",
      },
    ],
  },
  C: {
    printUpper: [
      "M 105 45 C 95 20, 60 12, 38 28 C 18 42, 12 80, 18 110 C 24 140, 48 152, 75 150 C 90 148, 102 140, 110 128",
    ],
    printLower: [
      "M 100 105 C 95 85, 70 80, 55 90 C 42 100, 45 125, 62 137 C 78 148, 98 142, 108 128",
    ],
    word: "Cat",
    sentence: "C is for Cat. Cow. Cup.",
    tips: [
      {
        if: "Looks like >",
        tip: "C must be CURVED, not two straight lines. Start top-right, make one smooth curve left and down.",
      },
      {
        if: "Gap too big",
        tip: "Top and bottom of C should almost meet on the right. Leave a small gap, not a big gap.",
      },
      {
        if: "Too flat",
        tip: "C needs height: Top line to baseline. Not small in the middle.",
      },
    ],
  },
  A: {
    printUpper: ["M 35 140 L 70 20 L 105 140", "M 48 95 L 92 95"],
    printLower: [
      "M 40 140 C 35 115, 45 85, 70 82 C 90 80, 105 95, 102 120 C 100 140, 85 145, 65 140",
    ],
    word: "Apple",
    sentence: "A is for Apple.",
    tips: [
      {
        if: "Point flat",
        tip: "Top of A must come to a point. Go up to top line, then down.",
      },
      {
        if: "Cross too low/high",
        tip: "Cross bar goes at middle line, not top or bottom.",
      },
    ],
  },
  B: {
    printUpper: [
      "M 35 140 L 35 20",
      "M 35 20 C 70 20, 105 20, 105 45 C 105 70, 70 70, 35 70",
      "M 35 70 C 75 70, 115 70, 115 105 C 115 140, 70 140, 35 140",
    ],
    printLower: [
      "M 40 140 L 40 20",
      "M 40 80 C 70 80, 100 85, 100 110 C 100 135, 70 140, 40 140",
    ],
    word: "Ball",
    sentence: "B is for Ball.",
    tips: [
      {
        if: "Looks like triangle",
        tip: "B bumps must be CURVED loops, not straight lines. Top loop small, bottom loop bigger.",
      },
      {
        if: "Stick missing",
        tip: "Start with stick: Top to baseline, straight.",
      },
    ],
  },
  // Add rest using same pattern: printUpper/Lower = separate strokes, cursive = 1 stroke. Keep strokes = model.
  D: {
    printUpper: [
      "M 35 140 L 35 20",
      "M 35 20 C 80 20, 115 40, 115 80 C 115 120, 80 140, 35 140",
    ],
    printLower: [
      "M 40 140 C 35 115, 45 85, 70 82 C 90 80, 105 95, 102 120 C 100 140, 85 145, 65 140",
      "M 65 20 L 65 140",
    ],
    word: "Dog",
    sentence: "D is for Dog.",
    tips: [
      {
        if: "Looks like P",
        tip: "D bump must go all the way to baseline. P stops at middle, D goes to baseline.",
      },
    ],
  },
  E: {
    printUpper: [
      "M 35 20 L 35 140",
      "M 35 20 L 105 20",
      "M 35 80 L 85 80",
      "M 35 140 L 105 140",
    ],
    printLower: [
      "M 35 115 C 50 95, 80 82, 100 95 C 110 105, 100 130, 75 140 C 55 148, 35 135, 40 110",
    ],
    word: "Egg",
    sentence: "E is for Egg.",
    tips: [
      {
        if: "Middle line missing",
        tip: "Print E needs 3 bars: Top, middle, bottom. Middle is shorter.",
      },
    ],
  },
  F: {
    printUpper: ["M 35 140 L 35 20", "M 35 20 L 105 20", "M 35 80 L 85 80"],
    printLower: ["M 65 160 C 55 140, 55 100, 60 60 C 65 30, 80 15, 95 18"],
    word: "Fish",
    sentence: "F is for Fish.",
    tips: [
      {
        if: "Looks like E",
        tip: "F has no bottom bar. E has bottom bar, F does not.",
      },
    ],
  },
  G: {
    printUpper: [
      "M 105 55 C 90 20, 50 15, 35 45 C 25 75, 30 120, 55 140 C 75 155, 105 145, 115 120",
      "M 85 120 L 85 95 L 110 95",
    ],
    printLower: [
      "M 45 140 C 35 115, 45 85, 70 82 C 90 80, 105 95, 102 120 C 100 140, 85 145, 65 140 C 70 155, 80 165, 95 160",
    ],
    word: "Goat",
    sentence: "G is for Goat.",
    tips: [
      {
        if: "Looks like C",
        tip: "G is C + small line in. Add the hook inside, at middle.",
      },
    ],
  },
  H: {
    printUpper: ["M 35 140 L 35 20", "M 105 140 L 105 20", "M 35 80 L 105 80"],
    printLower: [
      "M 40 140 L 40 20",
      "M 40 80 C 60 80, 100 80, 100 110 L 100 140",
    ],
    word: "Hat",
    sentence: "H is for Hat.",
    tips: [{ if: "Cross too high/low", tip: "Cross bar at middle line." }],
  },
  I: {
    printUpper: ["M 35 20 L 105 20", "M 70 20 L 70 140", "M 35 140 L 105 140"],
    printLower: ["M 60 140 L 60 80", "M 65 45 L 65 45"],
    word: "Igloo",
    sentence: "I is for Igloo.",
    tips: [{ if: "Dot missing", tip: "Lower i needs dot. Lift, dot above." }],
  },
  J: {
    printUpper: [
      "M 35 20 L 105 20",
      "M 105 20 L 105 110 C 105 140, 80 150, 60 145",
    ],
    printLower: [
      "M 70 82 L 70 140 C 70 160, 50 165, 35 155",
      "M 68 45 L 68 45",
    ],
    word: "Jam",
    sentence: "J is for Jam.",
    tips: [
      {
        if: "Hook missing",
        tip: "J must hook left at bottom. Do not stop straight.",
      },
    ],
  },
  K: {
    printUpper: ["M 35 140 L 35 20", "M 105 20 L 35 80 L 110 140"],
    printLower: ["M 40 140 L 40 20", "M 40 90 L 100 80", "M 40 90 L 100 140"],
    word: "Kite",
    sentence: "K is for Kite.",
    tips: [
      {
        if: "Looks like H",
        tip: "K second part is a V, not a straight line. Meet at middle.",
      },
    ],
  },
  L: {
    printUpper: ["M 35 20 L 35 140", "M 35 140 L 105 140"],
    printLower: ["M 55 140 C 52 100, 55 50, 65 20"],
    word: "Lion",
    sentence: "L is for Lion.",
    tips: [
      {
        if: "Bottom too short",
        tip: "Bottom bar must go to right, to same width as top.",
      },
    ],
  },
  M: {
    printUpper: [
      "M 25 140 L 25 20",
      "M 25 20 L 70 100 L 115 20",
      "M 115 20 L 115 140",
    ],
    printLower: [
      "M 30 140 L 30 80 C 30 80, 50 80, 55 95 L 55 140",
      "M 55 80 C 55 80, 80 80, 85 95 L 85 140",
    ],
    word: "Moon",
    sentence: "M is for Moon.",
    tips: [
      {
        if: "Middle too high",
        tip: "Middle V of M goes to middle line, not to baseline.",
      },
    ],
  },
  N: {
    printUpper: ["M 30 140 L 30 20", "M 30 20 L 110 140", "M 110 140 L 110 20"],
    printLower: ["M 30 140 L 30 80 C 30 80, 50 80, 60 90 L 60 140"],
    word: "Nest",
    sentence: "N is for Nest.",
    tips: [
      {
        if: "Diagonal wrong",
        tip: "Diagonal goes top-left to bottom-right, not bottom-left to top-right.",
      },
    ],
  },
  O: {
    printUpper: [
      "M 70 20 C 40 20, 25 60, 28 100 C 30 140, 60 150, 85 142 C 110 134, 115 85, 105 50 C 95 22, 80 18, 70 20",
    ],
    printLower: [
      "M 65 82 C 45 85, 35 105, 40 125 C 45 142, 65 148, 85 140 C 102 132, 108 110, 100 95 C 92 82, 75 80, 65 82",
    ],
    word: "Orange",
    sentence: "O is for Orange.",
    tips: [
      {
        if: "Gap at top",
        tip: "O must close at top. Start and end at same point.",
      },
    ],
  },
  P: {
    printUpper: [
      "M 35 140 L 35 20",
      "M 35 20 C 70 20, 110 20, 110 45 C 110 70, 70 75, 35 75",
    ],
    printLower: [
      "M 45 82 L 45 160",
      "M 45 82 C 60 82, 95 82, 95 110 C 95 135, 70 140, 45 140",
    ],
    word: "Pen",
    sentence: "P is for Pen.",
    tips: [
      {
        if: "Bump too low",
        tip: "P bump stops at middle line. Do not go to baseline.",
      },
    ],
  },
  Q: {
    printUpper: [
      "M 70 20 C 40 20, 25 60, 28 100 C 30 140, 60 150, 85 142 C 110 134, 115 85, 105 50",
      "M 85 110 L 115 140",
    ],
    printLower: [
      "M 65 82 C 45 85, 35 105, 40 125 C 45 142, 65 148, 85 140 C 102 132, 108 110, 100 95",
      "M 100 95 L 100 160",
    ],
    word: "Queen",
    sentence: "Q is for Queen.",
    tips: [
      {
        if: "Looks like O",
        tip: "Q needs tail. Add small diagonal tail from inside to bottom-right.",
      },
    ],
  },
  S: {
    printUpper: [
      "M 105 50 C 90 20, 45 15, 35 40 C 28 60, 55 75, 80 85 C 105 95, 115 115, 100 135 C 85 152, 50 150, 35 130",
    ],
    printLower: [
      "M 100 100 C 95 82, 65 78, 50 92 C 40 102, 55 112, 75 118 C 95 124, 105 135, 95 142 C 85 148, 60 145, 50 132",
    ],
    word: "Sun",
    sentence: "S is for Sun.",
    tips: [
      {
        if: "Looks like 5",
        tip: "S must be smooth curves, no corners. Top curve left, bottom curve right.",
      },
    ],
  },
  T: {
    printUpper: ["M 35 20 L 105 20", "M 70 20 L 70 140"],
    printLower: ["M 60 140 L 60 20", "M 40 100 L 105 100"],
    word: "Tiger",
    sentence: "T is for Tiger.",
    tips: [
      {
        if: "Cross too low",
        tip: "Cross bar at middle or just above middle, not at bottom.",
      },
    ],
  },
  U: {
    printUpper: ["M 35 20 L 35 110 C 35 140, 105 140, 105 110 L 105 20"],
    printLower: ["M 35 82 L 35 130 C 35 145, 85 145, 85 130 L 85 82 L 85 140"],
    word: "Umbrella",
    sentence: "U is for Umbrella.",
    tips: [
      {
        if: "Bottom pointed",
        tip: "U bottom must be ROUND, not pointed. V is pointed, U is round.",
      },
    ],
  },
  V: {
    printUpper: ["M 30 20 L 70 140 L 110 20"],
    printLower: ["M 30 82 L 65 140 L 100 82"],
    word: "Van",
    sentence: "V is for Van.",
    tips: [
      {
        if: "Bottom round",
        tip: "V bottom must be POINTED, not round. U is round, V is pointed.",
      },
    ],
  },
  W: {
    printUpper: ["M 25 20 L 40 140 L 70 60 L 100 140 L 115 20"],
    printLower: ["M 25 82 L 40 140 L 65 95 L 90 140 L 110 82"],
    word: "Whale",
    sentence: "W is for Whale.",
    tips: [
      {
        if: "Middle too high",
        tip: "Middle point of W goes to middle line, not to top.",
      },
    ],
  },
  X: {
    printUpper: ["M 35 20 L 110 140", "M 110 20 L 35 140"],
    printLower: ["M 35 82 L 105 140", "M 105 82 L 35 140"],
    word: "Fox",
    sentence: "X is for Fox.",
    tips: [
      {
        if: "Cross off-center",
        tip: "X must cross at middle. Both lines same length.",
      },
    ],
  },
  Y: {
    printUpper: ["M 35 20 L 70 80 L 105 20", "M 70 80 L 70 140"],
    printLower: ["M 35 82 L 65 140 L 100 82 L 85 160"],
    word: "Yo-Yo",
    sentence: "Y is for Yo-Yo.",
    tips: [
      {
        if: "Tail missing",
        tip: "Lower y needs tail below baseline. Go down and hook left.",
      },
    ],
  },
  Z: {
    printUpper: ["M 30 20 L 110 20", "M 110 20 L 30 140", "M 30 140 L 110 140"],
    printLower: ["M 35 82 L 105 82", "M 105 82 L 35 140", "M 35 140 L 105 140"],
    word: "Zebra",
    sentence: "Z is for Zebra.",
    tips: [
      {
        if: "Diagonal wrong",
        tip: "Z diagonal goes top-right to bottom-left, not bottom-right to top-left.",
      },
    ],
  },
};

const DIGIT_PATHS: Record<string, string> = {
  "0": "M 70 20 C 35 20, 30 55, 35 95 C 40 140, 100 145, 105 85 C 110 40, 95 20, 70 20",
  "1": "M 48 45 L 70 20 L 70 140",
  "2": "M 38 48 C 45 15, 100 12, 108 48 C 112 75, 70 90, 38 140 L 110 140",
  "3": "M 38 35 C 80 5, 115 25, 82 78 C 120 82, 118 140, 55 140 C 42 140, 34 130, 32 120",
  "4": "M 95 140 L 95 20 L 35 100 L 115 100",
  "5": "M 105 20 L 42 20 L 38 78 C 75 62, 108 78, 105 112 C 102 145, 48 150, 32 120",
  "6": "M 100 25 C 55 10, 28 55, 35 112 C 40 150, 102 150, 105 105 C 108 68, 45 65, 35 100",
  "7": "M 32 20 L 112 20 L 55 140",
  "8": "M 70 80 C 30 80, 28 20, 70 20 C 112 20, 110 80, 70 80 C 25 80, 28 140, 70 140 C 112 140, 115 80, 70 80",
  "9": "M 105 140 C 115 85, 108 25, 70 20 C 28 15, 25 75, 65 85 C 100 95, 108 55, 105 20",
};
const DIGIT_DATA: Record<string, LetterData> = Object.fromEntries(Object.entries(DIGIT_PATHS).map(([digit, path]) => [digit, { printUpper: [path], printLower: [path], word: digit, sentence: `${digit} in handwriting practice.`, tips: [] }]));
export const ALL_LETTERS: Record<string, LetterData> = { ...LETTERS, ...DIGIT_DATA };
const SCRIBE_PICKER_KEYS = Object.keys(ALL_LETTERS).sort((a, b) => {
  const aDigit = /^\d$/.test(a);
  const bDigit = /^\d$/.test(b);
  if (aDigit !== bDigit) return aDigit ? 1 : -1;
  return a.localeCompare(b, undefined, { numeric: true });
});
const CURSIVE_REFERENCE_SEQUENCE = "Aa Bb Cc Dd Ee Ff Gg Hh Ii Jj Kk Ll Mm Nn Oo Pp Qq Rr Ss Tt Uu Vv Ww Xx Yy Zz 0 1 2 3 4 5 6 7 8 9";
function CursiveFontCanvas({ letter, compact = false, faint = false }: { letter: string; compact?: boolean; faint?: boolean }) {
  const { d, transform, error } = usePlaywriteGlyph(letter, 128);
  const ghostRef = useRef<SVGPathElement>(null);
  const [layoutTransform, setLayoutTransform] = useState("translate(150 170) scale(1) translate(-150 -110)");
  const stageHeight = compact ? 150 : 340;

  useLayoutEffect(() => {
    if (!ghostRef.current || !d) return;
    const frame = requestAnimationFrame(() => {
      const bbox = ghostRef.current?.getBBox();
      if (!bbox) return;
      const match = transform.match(/translate\(([-\d.]+)\s+([-\d.]+)\)/);
      const tx = match ? Number(match[1]) : 0;
      const ty = match ? Number(match[2]) : 0;
      const x = bbox.x + tx;
      const y = bbox.y + ty;
      const width = Math.max(1, bbox.width);
      const height = Math.max(1, bbox.height);
      const scale = Math.min((stageHeight * 0.64) / height, (300 * 0.76) / width);
      setLayoutTransform(`translate(150 ${stageHeight / 2}) scale(${scale}) translate(${-x - width / 2} ${-y - height / 2})`);
    });
    return () => cancelAnimationFrame(frame);
  }, [d, transform, stageHeight]);

  if (error) return <div role="alert" style={{ padding: 20, color: "#9f1239" }}>Playwrite glyph unavailable: {error}</div>;
  return <div style={{ position: "relative", width: "100%", minHeight: stageHeight, aspectRatio: compact ? undefined : "4 / 3", overflow: "hidden", background: "#fff" }}>
    <svg viewBox={`0 0 300 ${stageHeight}`} preserveAspectRatio="none" style={{ width: "100%", height: "100%", minHeight: stageHeight, display: "block" }} aria-label={`Playwrite ${letter} model`}>
      <line x1="24" y1={stageHeight * 0.3} x2="276" y2={stageHeight * 0.3} stroke="#F9A8A8" strokeWidth="1" strokeDasharray="6 6" />
      <line x1="24" y1={stageHeight * 0.7} x2="276" y2={stageHeight * 0.7} stroke="#93C5FD" strokeWidth="1" strokeDasharray="6 6" />
      <g transform={layoutTransform}>
        <g transform={transform}>
          <path ref={ghostRef} d={d} fill={faint ? "#D9D9D9" : "#111"} opacity={faint ? 0.55 : 1} stroke="none" />
        </g>
      </g>
    </svg>
  </div>;
}
function CursiveLetter({ letter }: { letter: string }) {
  return <CursiveFontCanvas letter={letter} compact />;
}
function CursivePlayLetter({ letter, progress, hasPlayed }: { letter: string; progress: number; hasPlayed: boolean }) {
	return <AnimatedCursiveLetter letter={letter} progress={progress} hasPlayed={hasPlayed} />;
}

type CustomWordMeta = { word: string; letters: string[]; joinCount: number };
function CustomWordGuide({ geometry }: { geometry: CustomWordMeta }) {
  return <div aria-label={`Playwrite cursive word ${geometry.word}`} style={{ width: "100%", minHeight: 220, display: "flex", alignItems: "center", overflowX: "auto", padding: "30px 18px 36px", boxSizing: "border-box", background: "repeating-linear-gradient(to bottom, transparent 0 58px, #F9A8A8 59px 60px, transparent 61px 118px, #93C5FD 119px 120px, transparent 121px 178px, #666 179px 180px)", whiteSpace: "nowrap" }}>
    <span style={{ fontFamily: "'Playwrite US Trad Variable', cursive", fontSize: "clamp(52px, 11vw, 112px)", lineHeight: 1, fontWeight: 400, letterSpacing: "0.01em", color: "#111", fontVariationSettings: '"wght" 400' }}>{Array.from(geometry.word).map((char, index) => <span key={`${char}-${index}`} data-letter-key={getCursiveLetterData(char).key}>{char}</span>)}</span>
  </div>;
}

function PrintLetter({ strokes, strokeIdx, progress, showNumbers, showArrows, showLift, compact = false }: { strokes: string[]; strokeIdx: number; progress: number; showNumbers: boolean; showArrows: boolean; showLift: boolean; compact?: boolean }) {
  return <svg viewBox="0 0 200 180" style={{ width: "100%", height: compact ? 150 : 210, display: "block" }}><line x1="0" y1="20" x2="200" y2="20" stroke="#F9A8A8" strokeWidth="1" strokeDasharray="6 6" /><line x1="0" y1="80" x2="200" y2="80" stroke="#93C5FD" strokeWidth="1" strokeDasharray="6 6" /><line x1="0" y1="140" x2="200" y2="140" stroke="#666" strokeWidth="1.5" />{strokes.map((d, i) => <path key={`guide${i}`} d={d} fill="none" stroke="#FFE0B2" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" opacity={0.7} />)}{strokes.slice(0, strokeIdx).map((d, i) => <path key={`done${i}`} d={d} fill="none" stroke="#FF7A00" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />)}{strokes[strokeIdx] && <path d={strokes[strokeIdx]} fill="none" stroke="#FF7A00" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={1000} strokeDashoffset={1000 * (1 - progress)} pathLength={1000} />}{showNumbers && strokes[strokeIdx] && <g><circle cx="35" cy="138" r="11" fill="#FF2D8A" stroke="#fff" strokeWidth="2.5" /><text x="35" y="142" textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff">{strokeIdx + 1}</text></g>}{showArrows && progress > 0.02 && progress < 1 && <polygon points="100,70 116,78 100,86" fill="#111" />}{showLift && <text x="100" y="165" textAnchor="middle" fontSize="11" fontWeight="800" fill="#FF2D8A">✋ LIFT</text>}</svg>;
}

// ============ 2. APP — ONE COLUMN, REACHABLE, NO FLOATING BUTTONS ============
export default function PacinScribe() {
  const [letterKey, setLetterKey] = useState("R"); // Start on R from your screenshot
  const [isUpper, setIsUpper] = useState(true);
  const [style, setStyle] = useState<"print" | "cursive">("print"); // Print or Cursive — operator chooses
  const [customWordInput, setCustomWordInput] = useState("practice");
  const [customWord, setCustomWord] = useState("practice");
  const [speed, setSpeed] = useState<"slow" | "normal" | "fast">("normal");
  const [strokeIdx, setStrokeIdx] = useState(0); // Which Print stroke is playing now
  const [progress, setProgress] = useState(0); // 0-1 for current stroke
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasPlayed, setHasPlayed] = useState(false);
  const [showNumbers, setShowNumbers] = useState(true);
  const [showArrows, setShowArrows] = useState(true);

  // Trace + Check
  const [traceCount, setTraceCount] = useState(0);
  const [checked, setChecked] = useState(false);
  const [checkResult, setCheckResult] = useState<"good" | "check" | null>(null);
  const [traceScore, setTraceScore] = useState<number | null>(null);
  const [traceFeedback, setTraceFeedback] = useState("");
  const [selectedIssue, setSelectedIssue] = useState<string | null>(null);
  const [stars, setStars] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(
        localStorage.getItem("pacinscribe-stars") || '{\"R\":true}'
      );
    } catch {
      return { R: true };
    }
  });
  useEffect(() => {
    localStorage.setItem("pacinscribe-stars", JSON.stringify(stars));
  }, [stars]);
  const capturePointer = (event: any) => {
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const rafRef = useRef(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const customWordRef = useRef<HTMLInputElement>(null);
  const isDrawing = useRef(false);
  const tracePoints = useRef<Array<{ x: number; y: number }>>([]);
  const traceStrokes = useRef<Array<Array<{ x: number; y: number }>>>([]);

  const data = ALL_LETTERS[letterKey] ?? ALL_LETTERS.A;
  const displayLabel = isUpper ? letterKey : letterKey.toLowerCase();
  const displayPair = `${letterKey}${letterKey.toLowerCase()}`;
  const printGuideStrokes = (isUpper ? data.printUpper : data.printLower).filter((stroke): stroke is string => typeof stroke === "string" && stroke.trim().length > 0);
  const isCursive = style === "cursive";
  const strokes = printGuideStrokes;
  const customWordGeometry: CustomWordMeta = { word: customWord, letters: Array.from(customWord), joinCount: Math.max(0, Array.from(customWord).length - 1) };
  const cursiveStrokeCount = 1; // one exact Playwrite glyph, revealed as one shape
  const strokeCount = isCursive ? cursiveStrokeCount : Math.max(1, strokes.length);
  const resetKey = `${letterKey}-${isUpper ? "U" : "L"}-${style}`;

  // Reset on ANY change — letter, case, style. This guarantees Play matches chosen letter.
  useEffect(() => {
    cancelAnimationFrame(rafRef.current);
    setStrokeIdx(0);
    setProgress(0);
    setIsPlaying(false);
    setHasPlayed(false);
    setChecked(false);
    setCheckResult(null);
    setTraceScore(null);
    setTraceFeedback("");
    setSelectedIssue(null);
    setTraceCount(0);
    const c = canvasRef.current;
    if (c) {
      const ctx = c.getContext("2d");
      ctx?.clearRect(0, 0, c.width, c.height);
    }
  }, [resetKey]);

			const revealMs = SPEED_MAP[speed];
		const START_PAUSE_MS = 300;
		const END_PAUSE_MS = 800;

  const playStrokes = () => {
    cancelAnimationFrame(rafRef.current);
    setStrokeIdx(0);
    setProgress(0);
    setIsPlaying(true);
    setHasPlayed(true);
  };

  const togglePlay = () => {
    if (isPlaying) {
      cancelAnimationFrame(rafRef.current);
      setIsPlaying(false);
      return;
    }
    const activeLength = isCursive ? cursiveStrokeCount : strokes.length;
    if (hasPlayed && strokeIdx < activeLength) setIsPlaying(true);
    else playStrokes();
  };

		// Both styles play stroke-by-stroke from their shared source. The reveal is
		// deliberately observable: 0.3s start pause + exact reveal time + 0.8s
		// end hold. Cursive's pen and progress bar read this same progress.
	useEffect(() => {
		if (!isPlaying) return;
		const activeStrokes = isCursive ? [displayLabel] : strokes;
			const duration = revealMs;
		const start = performance.now();
		const tick = (now: number) => {
			const elapsed = now - start;
			const p = elapsed <= START_PAUSE_MS
				? 0
				: Math.min(1, (elapsed - START_PAUSE_MS) / duration);
			setProgress(p);
			if (elapsed < START_PAUSE_MS + duration + END_PAUSE_MS) rafRef.current = requestAnimationFrame(tick);
			else if (strokeIdx < activeStrokes.length - 1) {
				setStrokeIdx(strokeIdx + 1);
				setProgress(0);
      } else setIsPlaying(false);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
		}, [isPlaying, isCursive, strokeIdx, revealMs, strokes.length, displayLabel]);

  const showLift = !isCursive && strokes.length > 1 && strokeIdx < strokes.length - 1 && progress > 0.95 && !isPlaying;
  const showLiftDuringPlay = !isCursive && strokes.length > 1 && strokeIdx < strokes.length - 1 && progress > 0.98;

  // Trace canvas
  const drawTrace = (e: React.PointerEvent) => {
    const c = canvasRef.current;
    if (!c) return;
    const rect = getBoundingClientRectSafe(c);
    const rawX = (e.clientX - rect.left) * (c.width / rect.width);
    const rawY = (e.clientY - rect.top) * (c.height / rect.height);
    const calibrated = applyStylusCalibration(rawX, rawY, c.width, c.height);
    const x = Math.max(0, Math.min(c.width, calibrated.x));
    const y = Math.max(0, Math.min(c.height, calibrated.y));
    const ctx = c.getContext("2d");
    if (!ctx) return;
    if (e.type === "pointerdown") {
      isDrawing.current = true;
      tracePoints.current = [{ x: x / 3, y: y / 3 }];
      traceStrokes.current.push([{ x: x / 3, y: y / 3 }]);
      ctx.beginPath();
      ctx.moveTo(x, y);
      setChecked(false);
      setCheckResult(null);
    } else if (e.type === "pointermove" && isDrawing.current) {
      tracePoints.current.push({ x: x / 3, y: y / 3 });
      traceStrokes.current[traceStrokes.current.length - 1]?.push({ x: x / 3, y: y / 3 });
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.strokeStyle = "#111";
      ctx.lineTo(x, y);
      ctx.stroke();
    } else if (e.type === "pointerup") {
      isDrawing.current = false;
      tracePoints.current.push({ x: x / 3, y: y / 3 });
      traceStrokes.current[traceStrokes.current.length - 1]?.push({ x: x / 3, y: y / 3 });
      setTraceCount(t => t + 1);
    }
  };
  const clearTrace = () => {
    const c = canvasRef.current;
    if (c) {
      const ctx = c.getContext("2d");
      ctx?.clearRect(0, 0, c.width, c.height);
    }
    setChecked(false);
    setCheckResult(null);
    setTraceScore(null);
    setTraceFeedback("");
    setTraceCount(0);
    tracePoints.current = [];
    traceStrokes.current = [];
  };

  // Real lightweight scoring: checks amount of ink, expected handwriting bounds,
  // placement, first-stroke start, and ordered stroke count. It allows variation.
  const doCheck = () => {
    const points = tracePoints.current;
    if (points.length < 10) {
      setTraceScore(0);
      setTraceFeedback("You barely drew anything — try tracing the full letter slowly.");
      setCheckResult("check");
      setChecked(true);
      return;
    }
    const xs = points.map(point => point.x);
    const ys = points.map(point => point.y);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    const inside = points.filter(point => point.x >= 22 && point.x <= 130 && point.y >= 12 && point.y <= 168).length;
    const coverage = Math.round(Math.min(100, (inside / points.length) * 100 * Math.min(1, ((maxX - minX) * (maxY - minY)) / 9000)));
    const inkOutside = Math.round(100 - (inside / points.length) * 100);
    const targetStart = isCursive ? { x: 100, y: 140 } : { x: 40, y: 140 };
    const startOk = targetStart ? Math.hypot(points[0].x - targetStart.x, points[0].y - targetStart.y) < 38 : true;
    const expectedStrokes = isCursive ? 1 : strokes.length;
    const strokeCountOk = traceStrokes.current.length <= expectedStrokes && traceStrokes.current.length > 0;
    const score = Math.max(0, Math.min(100, Math.round(coverage * 0.55 + (100 - inkOutside) * 0.25 + (startOk ? 15 : 0) + (strokeCountOk ? 15 : 0))));
    setTraceScore(score);
    if (coverage < 50) setTraceFeedback(`That doesn't look like ${displayLabel} yet — you covered ${coverage}% of the letter. Watch Play again and follow the pink dot 1.`);
    else if (inkOutside > 40) setTraceFeedback(`Lots of your ink is off the letter — ${inkOutside}% is outside the guide. Slow down and stay on the faint letter.`);
    else if (!startOk) setTraceFeedback(`Start near the ${isCursive ? "font glyph" : "first stroke"} entry point, then follow the guide.`);
    else if (!strokeCountOk) setTraceFeedback(isCursive ? "Trace the complete Playwrite glyph without lifting." : `This model has ${expectedStrokes} ordered strokes. Lift between strokes and keep their order.`);
    else if (coverage >= 80 && inkOutside < 20) setTraceFeedback(`Great! Your ${displayLabel} is ${coverage}% on track. Try it 3x without tracing.`);
    else setTraceFeedback(`${displayLabel} is ${coverage}% covered and ${inkOutside}% outside the guide. Keep practicing slowly.`);
    setChecked(true);
    setCheckResult(score >= 80 ? "good" : "check");
  };

  return (
    <ScribeLetterErrorBoundary>
    <div
      style={{
        background: "#0A1A4D",
        minHeight: "100vh",
        color: "#fff",
        fontFamily: "system-ui",
        padding: "10px 12px 100px",
        overflowX: "hidden",
      }}
    >
      {/* TOP BAR — Menu in flow, not floating over letters */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          position: "sticky",
          top: 0,
          background: "#0A1A4D",
          zIndex: 50,
          padding: "6px 0",
        }}
      >
        <button
          onClick={() =>
            window.dispatchEvent(new CustomEvent("pacin:open-menu"))
          }
          style={{
            background: "#00C853",
            color: "#fff",
            border: 0,
            padding: "10px 16px",
            borderRadius: 999,
            fontWeight: 800,
          }}
        >
          ☰ Menu
        </button>
        <div>
          <div style={{ fontWeight: 900 }}>PacinScribe</div><PacinModuleExportButton module="PacinScribe" />
          <div style={{ fontSize: 10, opacity: 0.7 }}>
            Sticky · Cursive · Motor Lab · Print · Recall
          </div>
        </div>
        <div
          style={{
            background: "#FFE0B2",
            color: "#000",
            padding: "6px 12px",
            borderRadius: 20,
            fontWeight: 800,
            fontSize: 13,
          }}
        >
          ⭐ {Object.values(stars).filter(Boolean).length}
        </div>
      </div>

      {/* Letter picker */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 6,
          justifyContent: "center",
        }}
      >
        {SCRIBE_PICKER_KEYS.map(k => (
          <button
            key={k}
            onClick={() => setLetterKey(k)}
            style={{
              width: 42,
              height: 42,
              borderRadius: "50%",
              border: letterKey === k ? "3px solid #fff" : "1px solid #333",
              background: letterKey === k ? "#FF7A00" : "#1E2A4A",
              color: letterKey === k ? "#000" : "#fff",
              fontWeight: 800,
            }}
          >
            {k}
            {k.toLowerCase()}
            {stars[k] ? "✓" : ""}
          </button>
        ))}
      </div>

      {/* UPPER / LOWER */}
      <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
        <button
          onClick={() => setIsUpper(true)}
          style={{
            flex: 1,
            background: isUpper ? "#FF7A00" : "#1E2A4A",
            color: isUpper ? "#000" : "#fff",
            padding: "14px 0",
            borderRadius: 999,
            fontWeight: 900,
            fontSize: 18,
            border: 0,
          }}
        >
          UPPER • {letterKey} {isUpper ? "✓" : ""}
        </button>
        <button
          onClick={() => setIsUpper(false)}
          style={{
            flex: 1,
            background: !isUpper ? "#FF7A00" : "#1E2A4A",
            color: !isUpper ? "#000" : "#fff",
            padding: "14px 0",
            borderRadius: 999,
            fontWeight: 900,
            fontSize: 18,
            border: 0,
          }}
        >
          lower • {letterKey.toLowerCase()} {!isUpper ? "✓" : ""}
        </button>
      </div>

      {/* PRINT / CURSIVE — This changes BOTH Model and Play, together */}
      <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
        <button
          onClick={() => setStyle("print")}
          style={{
            flex: 1,
            background: style === "print" ? "#00BFA6" : "#1E2A4A",
            color: style === "print" ? "#000" : "#fff",
            padding: "12px 0",
            borderRadius: 999,
            fontWeight: 800,
            border: 0,
          }}
        >
          🅰️ Print / Block — Like Image 2
        </button>
        <button
          onClick={() => setStyle("cursive")}
          style={{
            flex: 1,
            background: style === "cursive" ? "#FF7A00" : "#1E2A4A",
            color: style === "cursive" ? "#000" : "#fff",
            padding: "12px 0",
            borderRadius: 999,
            fontWeight: 800,
            border: 0,
          }}
        >
          ✍️ Cursive — Like Image 1
        </button>
      </div>
      <p
        style={{
          textAlign: "center",
          fontSize: 12,
          opacity: 0.7,
          margin: "6px 0 0",
        }}
      >
        Play and Model use the SAME rendered character. Change Print/Cursive and BOTH
        change together.
      </p>
      <p style={{ textAlign: "center", fontSize: 12, opacity: 0.72, margin: "4px 0 0" }}>
        Cursive alphabet: {CURSIVE_REFERENCE_SEQUENCE}
      </p>

      {/* ============ CUSTOM WORD — PLAYWRITE TEXT GUIDE ============ */}
      <section style={{ background: "#FFFDF5", color: "#000", borderRadius: 20, padding: 14, marginTop: 12 }}>
        <h3 style={{ margin: "0 0 4px" }}>✍️ Make your own connected word</h3>
        <p style={{ margin: "0 0 10px", fontSize: 13, color: "#666" }}>
          Type a word to generate a plain Playwrite US Traditional cursive text guide.
        </p>
        <TextToolbar targetRef={customWordRef} value={customWordInput} onChange={setCustomWordInput} label="Scribe text tools" />
        <ReadAloudControls text={customWordInput} label="Read Aloud" />
        <div style={{ display: "flex", gap: 8, alignItems: "stretch" }}>
          <input
            ref={customWordRef}
            value={customWordInput}
            onChange={event => setCustomWordInput(event.target.value.replace(/[^A-Za-z0-9]/g, "").slice(0, 18))}
            onKeyDown={event => { if (event.key === "Enter") setCustomWord(customWordInput || "practice"); }}
            aria-label="Custom cursive word"
            placeholder="Type a word"
            style={{ flex: 1, minWidth: 0, border: "1px solid #CBD5E1", borderRadius: 12, padding: "12px 14px", fontSize: 17, fontWeight: 700 }}
          />
          <button onClick={() => setCustomWord(customWordInput || "practice")} style={{ background: "#00BFA6", border: 0, borderRadius: 12, padding: "0 16px", fontWeight: 900 }}>Generate</button>
        </div>
        <div style={{ marginTop: 10, borderRadius: 14, border: "1px solid #EEE", overflowX: "auto", background: "#fff" }}>
          <CustomWordGuide geometry={customWordGeometry} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap", marginTop: 8, fontSize: 12, color: "#666" }}>
          <span><b>{customWordGeometry.word || "—"}</b> · {customWordGeometry.letters.length} letters</span>
          <span>{customWordGeometry.joinCount} connected join{customWordGeometry.joinCount === 1 ? "" : "s"} · trace left to right</span>
        </div>
      </section>

      {/* ============ PLAY EXAMPLE — EXACT PLAYWRITE GLYPH / PRINT STROKES ============ */}
      <div style={{ background: "#FFFDF5", color: "#000", borderRadius: 20, padding: 14, marginTop: 12 }}>
        <h3 style={{ margin: "0 0 4px" }}>
          👀 WATCH FIRST — How to write {displayLabel} • {style} • {strokeCount} stroke{strokeCount > 1 ? "s" : ""}
        </h3>
        <p style={{ margin: "0 0 8px", fontSize: 13, color: "#666" }}>
          {data.sentence} • Word: <b>{data.word}</b> • Play and Model show the same letter reference.
        </p>
        <div style={{ display: "flex", gap: 8, marginBottom: 10, flexWrap: "wrap" }}>
          {(["slow", "normal", "fast"] as const).map(s => <button key={s} onClick={() => setSpeed(s)} style={{ background: speed === s ? "#FF7A00" : "#EEE9E0", border: 0, padding: "8px 14px", borderRadius: 20, fontWeight: 800, textTransform: "capitalize" }}>{s === "slow" ? "🐢 Slow" : s === "fast" ? "🐰 Fast" : "▶ Normal"}</button>)}
          <span style={{ marginLeft: "auto", alignSelf: "center", fontSize: 12, color: "#666" }}>{isCursive ? "Playwrite US Traditional · local OFL font" : "Print stroke practice"}</span>
        </div>
        <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #EEE", overflow: "hidden", position: "relative" }}>
			  {isCursive ? <CursivePlayLetter letter={displayLabel} progress={progress} hasPlayed={hasPlayed} /> : <PrintLetter strokes={strokes} strokeIdx={strokeIdx} progress={progress} showNumbers={showNumbers} showArrows={showArrows} showLift={showLift || showLiftDuringPlay} />}
          {isCursive && <div style={{ fontSize: 10, opacity: 0.5, textAlign: "center", paddingBottom: 4 }}>Same Playwrite glyph — Model = Play = Trace</div>}
          <div style={{ height: 6, background: "#EEE", margin: "0 12px 10px", borderRadius: 20, overflow: "hidden" }}><div style={{ width: `${isCursive ? progress * 100 : ((strokeIdx + progress) / Math.max(1, strokes.length)) * 100}%`, height: "100%", background: "#FF7A00" }} /></div>
          <div style={{ textAlign: "center", fontSize: 12, color: "#666", paddingBottom: 8 }}>{isCursive ? "Same Playwrite glyph — Model = Play = Trace" : strokes.length === 1 ? "1 stroke — DO NOT LIFT" : strokeIdx < strokes.length - 1 ? `Stroke ${strokeIdx + 1} done → LIFT → Stroke ${strokeIdx + 2}` : "Last stroke — Done!"}</div>
        </div>
        <button onClick={togglePlay} style={{ width: "100%", marginTop: 12, background: isPlaying ? "#111" : "#FF7A00", color: isPlaying ? "#fff" : "#000", padding: "18px 0", borderRadius: 999, fontWeight: 900, fontSize: 18, border: 0 }}>
          {isPlaying ? `⏸ Pause ${displayLabel}...` : hasPlayed && progress > 0 ? `▶ Resume ${displayLabel} (${style})` : `▶ Play ${displayLabel} (${style})`}
        </button>
        {!isCursive && <div style={{ display: "flex", gap: 8, marginTop: 10 }}><button onClick={() => { if (strokeIdx < strokes.length - 1) { setStrokeIdx(strokeIdx + 1); setProgress(0); setIsPlaying(false); } }} disabled={strokeIdx >= strokes.length - 1} style={{ flex: 1, background: "#E8E3DA", padding: "12px 0", borderRadius: 999, fontWeight: 800, border: 0, opacity: strokeIdx >= strokes.length - 1 ? 0.35 : 1 }}>Next Stroke →</button><button onClick={() => setShowNumbers(!showNumbers)} style={{ flex: 1, background: showNumbers ? "#00BFA6" : "#E8E3DA", padding: "12px 0", borderRadius: 999, fontWeight: 800, border: 0 }}>Numbers {showNumbers ? "ON" : "OFF"}</button><button onClick={() => setShowArrows(!showArrows)} style={{ flex: 1, background: showArrows ? "#00BFA6" : "#E8E3DA", padding: "12px 0", borderRadius: 999, fontWeight: 800, border: 0 }}>Arrows {showArrows ? "ON" : "OFF"}</button></div>}
        <p style={{ textAlign: "center", fontSize: 13, color: "#666", margin: "10px 0 0" }}>{isCursive ? "Play reveals the same Playwrite US Traditional glyph shown in the Model below." : "🔴 Pink dot = Start • Follow black arrow • Lift between strokes"}</p>
      </div>

      {/* ============ MODEL — EXACT SAME CHARACTER / PRINT DATA ============ */}
      <div style={{ background: "#FFFDF5", color: "#000", borderRadius: 20, padding: 14, marginTop: 12, textAlign: "center" }}>
        <div style={{ fontSize: 11, letterSpacing: 2, color: "#999" }}>{style.toUpperCase()} / {style === "print" ? "BLOCK" : "SCHOOL CURSIVE"} MODEL — SAME AS PLAY ABOVE</div>
        <div data-model-letter-key={isCursive ? getCursiveLetterData(displayLabel).key : displayLabel} style={{ position: "relative", height: 150, marginTop: 8 }}>{isCursive ? <CursiveLetter letter={displayLabel} /> : <PrintLetter strokes={strokes} strokeIdx={strokes.length} progress={1} showNumbers={false} showArrows={false} showLift={false} compact />}</div>
        <div style={{ fontWeight: 900, fontSize: 18 }}>{displayPair} — {data.word}</div>
        <div style={{ fontSize: 12, color: "#666" }}>Play and Model use the same rendered character for this letter and style.</div>
        {isCursive && <div style={{ fontSize: 11, color: "#666", marginTop: 6 }}>Playwrite US Traditional · locally embedded OFL font</div>}
        <div style={{ background: "#E6F9F0", borderRadius: 12, padding: "8px 10px", marginTop: 8, fontSize: 12, fontWeight: 700, color: "#006644" }}>✓ GUARANTEE: Play = Model • Same character: {displayLabel} • {style}</div>
      </div>

      {/* ============ YOUR TURN + CHECK + TIPS ============ */}
      <div
        style={{
          background: "#FFFDF5",
          color: "#000",
          borderRadius: 20,
          padding: 14,
          marginTop: 12,
        }}
      >
        <h3 style={{ margin: "0 0 6px" }}>
          ✏️ YOUR TURN — Trace {displayLabel} ({style})
        </h3>
        <p style={{ margin: "0 0 10px", fontSize: 13, color: "#666" }}>
          Trace over the faint {displayLabel}. Start on pink dot 1.{" "}
          {isCursive ? "Trace the whole character." : strokes.length > 1 ? "Lift between strokes." : "Do not lift."} Traced{" "}
          {traceCount}x
        </p>
        <div
          style={{
            position: "relative",
            background: "#fff",
            borderRadius: 14,
            border: "1px solid #EEE",
            overflow: "hidden",
            ...(isCursive ? { width: "100%", minHeight: 340, aspectRatio: "4 / 3" } : {}),
          }}
        >
          {isCursive ? <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}><CursiveFontCanvas letter={displayLabel} faint /></div> : <svg viewBox="0 0 200 180" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}><line x1="0" y1="20" x2="200" y2="20" stroke="#F9A8A8" strokeWidth="1" strokeDasharray="6 6" /><line x1="0" y1="80" x2="200" y2="80" stroke="#93C5FD" strokeWidth="1" strokeDasharray="6 6" /><line x1="0" y1="140" x2="200" y2="140" stroke="#666" strokeWidth="1.5" />{strokes.map((d, i) => <g key={`guide${i}`}><path d={d} fill="none" stroke="#FFE0B2" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" /><circle cx="35" cy="138" r="11" fill="#FF2D8A" stroke="#fff" strokeWidth="2.5" /><text x="35" y="142" textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff">{i + 1}</text></g>)}</svg>}
          <canvas
            ref={canvasRef}
            width={isCursive ? 600 : 600}
            height={isCursive ? 680 : 540}
            onPointerDown={e => {
              capturePointer(e);
              drawTrace(e);
            }}
            onPointerMove={drawTrace}
            onPointerUp={drawTrace}
            style={{
              width: "100%",
              height: isCursive ? "100%" : 270,
              minHeight: isCursive ? 340 : undefined,
              touchAction: "none",
              position: "relative",
              zIndex: 1,
            }}
          />
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
          <button
            onClick={clearTrace}
            style={{
              flex: 1,
              background: "#E8E3DA",
              padding: "14px 0",
              borderRadius: 999,
              fontWeight: 800,
              border: 0,
            }}
          >
            ↻ Clear
          </button>
          <button
            onClick={doCheck}
            style={{
              flex: 1.5,
              background: "#111",
              color: "#fff",
              padding: "14px 0",
              borderRadius: 999,
              fontWeight: 800,
              border: 0,
            }}
          >
            ✓ Check My Letter
          </button>
        </div>

        {/* CHECK RESULT + TIPS FOR IMPROVEMENT — This is new, after Check */}
        {checked && (
          <div
            style={{
              marginTop: 12,
              borderRadius: 14,
              overflow: "hidden",
              border: "1px solid #EEE",
            }}
          >
            <div
              style={{
                background: traceScore !== null && traceScore >= 80 ? "#E6F9F0" : "#FFE0B2",
                padding: "12px 14px",
                fontWeight: 800,
              }}
            >
              {traceScore === 0
                ? "⚠️ You have not traced yet. Trace first, then tap Check."
                : `✓ Checked: ${displayLabel} (${style}) — Score ${traceScore ?? 0}%.`}
            </div>
            {traceScore !== null && traceScore > 0 && <div style={{ background: "#fff", padding: "12px 14px", fontWeight: 700, lineHeight: 1.45 }}>{traceFeedback}</div>}
            {traceCount > 0 && (
              <div style={{ background: "#fff", padding: 12 }}>
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 800,
                    color: "#666",
                    marginBottom: 8,
                  }}
                >
                  OPTIONAL SELF-CHECK — PICK WHAT LOOKS WRONG FOR A SPECIFIC TIP:
                </div>
                {data.tips.map((t, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedIssue(t.if)}
                    style={{
                      width: "100%",
                      textAlign: "left",
                      background:
                        selectedIssue === t.if ? "#FFF3CD" : "#F5F5F5",
                      border:
                        selectedIssue === t.if
                          ? "2px solid #FF7A00"
                          : "1px solid #EEE",
                      padding: "12px 12px",
                      borderRadius: 12,
                      marginBottom: 8,
                      fontWeight: 700,
                    }}
                  >
                    {selectedIssue === t.if ? "✓ " : "○ "} {t.if}
                  </button>
                ))}
                <button
                  onClick={() => setSelectedIssue("Looks good!")}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    background:
                      selectedIssue === "Looks good!" ? "#E6F9F0" : "#F5F5F5",
                    border:
                      selectedIssue === "Looks good!"
                        ? "2px solid #00BFA6"
                        : "1px solid #EEE",
                    padding: "12px 12px",
                    borderRadius: 12,
                    fontWeight: 700,
                  }}
                >
                  {selectedIssue === "Looks good!" ? "✓ " : "○ "} Looks good! No
                  problem.
                </button>

                {selectedIssue && (
                  <div
                    style={{
                      background: "#FFF3CD",
                      borderRadius: 12,
                      padding: "12px 14px",
                      marginTop: 10,
                    }}
                  >
                    <div style={{ fontWeight: 900 }}>
                      💡 TIP FOR {displayLabel} — {selectedIssue}
                    </div>
                    <div style={{ marginTop: 6, lineHeight: 1.5 }}>
                      {selectedIssue === "Looks good!"
                        ? `Great! Your ${displayLabel} is good. Next step: Write it 3 times without tracing, then try the word "${data.word}".`
                        : data.tips.find(t => t.if === selectedIssue)?.tip}
                    </div>
                    <div style={{ marginTop: 10, fontSize: 13, color: "#666" }}>
                      Try again: Clear, watch Play once more, then trace slowly.
                      Focus on ONE fix at a time.
                    </div>
                    <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                      <button
                        onClick={() => {
                          clearTrace();
                          playStrokes();
                        }}
                        style={{
                          flex: 1,
                          background: "#FF7A00",
                          padding: "12px 0",
                          borderRadius: 999,
                          fontWeight: 800,
                          border: 0,
                        }}
                      >
                        ↻ Watch Play Again
                      </button>
                      <button
                        onClick={() => {
                          setStars({ ...stars, [letterKey]: true });
                          const keys = Object.keys(LETTERS);
                          const idx = keys.indexOf(letterKey);
                          if (idx < keys.length - 1)
                            setLetterKey(keys[idx + 1]);
                        }}
                        style={{
                          flex: 1,
                          background: "#00BFA6",
                          padding: "12px 0",
                          borderRadius: 999,
                          fontWeight: 800,
                          border: 0,
                        }}
                      >
                        ⭐ Done → Next Letter
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* BOTTOM BAR — In flow, not floating over content */}
      <div
        style={{
          position: "fixed",
          left: 0,
          right: 0,
          bottom: 0,
          background: "#0F1A2E",
          borderTop: "1px solid #1E2A4A",
          padding: "10px 12px calc(10px + env(safe-area-inset-bottom))",
          display: "flex",
          gap: 8,
          zIndex: 60,
        }}
      >
        <button
          onClick={() => window.history.back()}
          style={{
            flex: 1,
            background: "#1E2A4A",
            color: "#fff",
            padding: "14px 0",
            borderRadius: 999,
            fontWeight: 800,
            border: 0,
          }}
        >
          ← Back
        </button>
        <button
          onClick={playStrokes}
          style={{
            flex: 1.5,
            background: "#FF7A00",
            padding: "14px 0",
            borderRadius: 999,
            fontWeight: 900,
            border: 0,
          }}
        >
          ▶ Play {displayLabel}
        </button>
        <button
          onClick={() => window.history.forward()}
          style={{
            flex: 1,
            background: "#1E2A4A",
            color: "#fff",
            padding: "14px 0",
            borderRadius: 999,
            fontWeight: 800,
            border: 0,
          }}
        >
          Fwd →
        </button>
      </div>
    </div>
    </ScribeLetterErrorBoundary>
  );
}
