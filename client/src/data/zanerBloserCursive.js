import { schoolCursiveStrokes } from "./schoolCursiveStrokes";

/**
 * Zaner-Bloser-style school-cursive coordinate system.
 * Geometry is intentionally independent from PacinScribe UI components.
 */
export const ZANER_BLOUSER_GUIDES = Object.freeze({
  viewBox: "0 0 200 180",
  headline: 20,
  xHeight: 80,
  baseline: 140,
  descender: 180,
  slantDegrees: 12,
  strokeWidth: 6,
  guideStrokeWidth: 11,
});

const LETTER_KEYS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz".split("");
const DIGIT_KEYS = "0123456789".split("");
const ALL_KEYS = [...LETTER_KEYS, ...DIGIT_KEYS];
const NUMBER_PATTERN = /-?\d+(?:\.\d+)?/g;

function pointsFromPath(path) {
  const values = (path.match(NUMBER_PATTERN) || []).map(Number);
  const points = [];
  for (let i = 0; i + 1 < values.length; i += 2) points.push({ x: values[i], y: values[i + 1] });
  return points;
}

function boundsForPaths(paths) {
  const points = paths.flatMap(pointsFromPath);
  if (!points.length) return { minX: 0, minY: 0, maxX: 200, maxY: 180 };
  return {
    minX: Math.min(...points.map(point => point.x)),
    minY: Math.min(...points.map(point => point.y)),
    maxX: Math.max(...points.map(point => point.x)),
    maxY: Math.max(...points.map(point => point.y)),
  };
}

function directionFor(start, end) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return "loop";
  if (Math.abs(dx) >= Math.abs(dy) * 1.35) return dx >= 0 ? "right" : "left";
  if (Math.abs(dy) >= Math.abs(dx) * 1.35) return dy >= 0 ? "down" : "up";
  return `${dy >= 0 ? "down" : "up"}-${dx >= 0 ? "right" : "left"}`;
}

function strokeMetadata(path, order, total) {
  const points = pointsFromPath(path);
  const start = points[0] || { x: 0, y: 0 };
  const end = points[points.length - 1] || start;
  return {
    order,
    path,
    start,
    end,
    direction: directionFor(start, end),
    liftAfter: order < total,
    landmarks: order === 1 ? ["entry", "initial contact"] : order === total ? ["finish", "exit join"] : ["join", "direction change"],
  };
}

function connectionProfile(letter) {
  const uppercase = letter === letter.toUpperCase();
  return {
    begin: { entry: "entry-swoop", compatibleWith: ["loop", "swoop", "baseline-entry"] },
    medial: { entry: "carry-in", exit: uppercase ? "high-join" : "baseline-join", compatibleWith: ["carry-in", "baseline-join"] },
    end: { exit: uppercase ? "finishing-tail" : "exit-swoop", compatibleWith: ["finishing-tail", "exit-swoop", "baseline-join"] },
  };
}

function buildGeometry(letter) {
  const paths = Array.isArray(schoolCursiveStrokes[letter]) ? schoolCursiveStrokes[letter] : [];
  return Object.freeze({
    letter,
    case: letter === letter.toUpperCase() ? "uppercase" : "lowercase",
    curriculum: "Zaner-Bloser-style traditional school cursive",
    guides: ZANER_BLOUSER_GUIDES,
    bounds: boundsForPaths(paths),
    strokes: Object.freeze(paths.map((path, index) => Object.freeze(strokeMetadata(path, index + 1, paths.length)))),
    connections: connectionProfile(letter),
    practice: Object.freeze({
      levels: ["stroke", "letter", "pair", "word"],
      feedback: ["start at the marked entry", "keep the loop above the midline", "finish on the baseline or descender line"],
    }),
  });
}

export const ZANER_BLOUSER_CURSIVE = Object.freeze(
  Object.fromEntries(ALL_KEYS.map(letter => [letter, buildGeometry(letter)])),
);

export function getZanerBloserCursive(letter) {
  return ZANER_BLOUSER_CURSIVE[letter] || ZANER_BLOUSER_CURSIVE.A;
}

export function getZanerBloserCursiveStrokes(letter) {
  return getZanerBloserCursive(letter).strokes;
}

export function getZanerBloserPairGeometry(pair) {
  const letters = String(pair || "").split("").filter(letter => ZANER_BLOUSER_CURSIVE[letter]);
  return letters.map(getZanerBloserCursive);
}

function translatePath(path, dx, dy = 0) {
  const values = (path.match(NUMBER_PATTERN) || []).map(Number);
  let numberIndex = 0;
  return path.replace(NUMBER_PATTERN, () => {
    const value = values[numberIndex++];
    const translated = numberIndex % 2 === 1 ? value + dx : value + dy;
    return Number(translated.toFixed(2));
  });
}

/**
 * Lay out a typed word as connected guide segments. Each letter keeps its
 * original vector geometry; only its x-position is changed. Join segments are
 * generated from the prior exit point to the next entry point so the guide is
 * not a row of disconnected glyphs.
 */
export function getZanerBloserWordGeometry(word) {
  const letters = String(word || "")
    .split("")
    .filter(letter => ZANER_BLOUSER_CURSIVE[letter]);
  const segments = [];
  let cursor = 10;
  let previousExit = null;

  letters.forEach((letter, letterIndex) => {
    const geometry = getZanerBloserCursive(letter);
    const width = Math.max(34, geometry.bounds.maxX - geometry.bounds.minX);
    const dx = cursor - geometry.bounds.minX;
    const entry = geometry.strokes[0]?.start || { x: geometry.bounds.minX, y: ZANER_BLOUSER_GUIDES.baseline };
    const lastStroke = geometry.strokes[geometry.strokes.length - 1];
    const exit = lastStroke?.end || { x: geometry.bounds.maxX, y: ZANER_BLOUSER_GUIDES.baseline };
    const translatedEntry = { x: entry.x + dx, y: entry.y };
    const translatedExit = { x: exit.x + dx, y: exit.y };

    if (previousExit) {
      const midX = (previousExit.x + translatedEntry.x) / 2;
      segments.push({
        kind: "join",
        letter: `${letters[letterIndex - 1]}→${letter}`,
        order: segments.length + 1,
        path: `M ${previousExit.x.toFixed(2)} ${previousExit.y.toFixed(2)} C ${midX.toFixed(2)} ${ZANER_BLOUSER_GUIDES.baseline.toFixed(2)} ${midX.toFixed(2)} ${translatedEntry.y.toFixed(2)} ${translatedEntry.x.toFixed(2)} ${translatedEntry.y.toFixed(2)}`,
        start: previousExit,
        end: translatedEntry,
      });
    }

    geometry.strokes.forEach(stroke => {
      segments.push({
        kind: "letter",
        letter,
        order: segments.length + 1,
        path: translatePath(stroke.path, dx),
        start: { x: stroke.start.x + dx, y: stroke.start.y },
        end: { x: stroke.end.x + dx, y: stroke.end.y },
      });
    });
    previousExit = translatedExit;
    cursor += width + 18;
  });

  return {
    word: letters.join(""),
    letters,
    width: Math.max(200, cursor + 10),
    height: ZANER_BLOUSER_GUIDES.descender,
    guides: ZANER_BLOUSER_GUIDES,
    segments,
    joinCount: Math.max(0, letters.length - 1),
  };
}

export const ZANER_BLOUSER_LETTER_KEYS = Object.freeze(LETTER_KEYS);
export const ZANER_BLOUSER_DIGIT_KEYS = Object.freeze(DIGIT_KEYS);
