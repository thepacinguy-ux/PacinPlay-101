type Point = [number, number];

type ViewBox = { x: number; y: number; width: number; height: number };

type CenterlineOptions = {
  size?: number;
  penStart?: "left";
};

function thinImage(data: Uint8Array, width: number, height: number) {
  const image = new Uint8Array(data);
  const marked = new Uint8Array(width * height);
  const at = (x: number, y: number) => (x >= 0 && x < width && y >= 0 && y < height ? image[y * width + x] : 0);
  let changed = true;
  while (changed) {
    changed = false;
    for (let step = 0; step < 2; step++) {
      for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
          const i = y * width + x;
          if (!image[i]) continue;
          const [p2, p3, p4, p5, p6, p7, p8, p9] = [
            at(x, y - 1), at(x + 1, y - 1), at(x + 1, y), at(x + 1, y + 1),
            at(x, y + 1), at(x - 1, y + 1), at(x - 1, y), at(x - 1, y - 1),
          ];
          const neighbours = p2 + p3 + p4 + p5 + p6 + p7 + p8 + p9;
          if (neighbours < 2 || neighbours > 6) continue;
          const sequence = [p2, p3, p4, p5, p6, p7, p8, p9, p2];
          let transitions = 0;
          for (let k = 0; k < 8; k++) if (sequence[k] === 0 && sequence[k + 1] === 1) transitions++;
          if (transitions !== 1) continue;
          if (step === 0 ? p2 * p4 * p6 !== 0 || p4 * p6 * p8 !== 0 : p2 * p4 * p8 !== 0 || p2 * p6 * p8 !== 0) continue;
          marked[i] = 1;
        }
      }
      for (let i = 0; i < image.length; i++) {
        if (marked[i]) {
          image[i] = 0;
          marked[i] = 0;
          changed = true;
        }
      }
    }
  }
  return image;
}

function skeletonPoints(skeleton: Uint8Array, size: number): Point[] {
  const points: Point[] = [];
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (skeleton[y * size + x]) points.push([x, y]);
  return points;
}

function neighbours(point: Point, points: Set<string>): Point[] {
  const [x, y] = point;
  const result: Point[] = [];
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    if (!dx && !dy) continue;
    const key = `${x + dx},${y + dy}`;
    if (points.has(key)) result.push([x + dx, y + dy]);
  }
  return result;
}

function orderStroke(points: Point[]): Point[] {
  const pointSet = new Set(points.map(([x, y]) => `${x},${y}`));
  const keyOf = ([x, y]: Point) => `${x},${y}`;
  const byKey = new Map(points.map(point => [keyOf(point), point]));
  const breadthFirst = (start: Point) => {
    const queue = [start];
    const previous = new Map<string, string | null>([[keyOf(start), null]]);
    const distance = new Map<string, number>([[keyOf(start), 0]]);
    for (let i = 0; i < queue.length; i++) {
      const current = queue[i];
      for (const next of neighbours(current, pointSet)) {
        const nextKey = keyOf(next);
        if (previous.has(nextKey)) continue;
        previous.set(nextKey, keyOf(current));
        distance.set(nextKey, (distance.get(keyOf(current)) ?? 0) + 1);
        queue.push(next);
      }
    }
    return { previous, distance };
  };
  const endpoints = points.filter(point => neighbours(point, pointSet).length === 1);
  const seed = endpoints[0] ?? points[0];
  const first = breadthFirst(seed);
  const farthest = (distances: Map<string, number>) => Array.from(distances.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ?? keyOf(seed);
  const startKey = farthest(first.distance);
  const start = byKey.get(startKey) ?? seed;
  const second = breadthFirst(start);
  const endKey = farthest(second.distance);
  const ordered: Point[] = [];
  let currentKey: string | null = endKey;
  while (currentKey) {
    const point = byKey.get(currentKey);
    if (point) ordered.push(point);
    currentKey = second.previous.get(currentKey) ?? null;
  }
  return ordered.reverse();
}

function resample(points: Point[], count: number): Point[] {
  if (points.length < 2) return points;
  const cumulative = [0];
  for (let i = 1; i < points.length; i++) cumulative.push(cumulative[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  const total = cumulative[cumulative.length - 1];
  if (!total) return points;
  const result: Point[] = [];
  for (let i = 0; i < count; i++) {
    const target = (total * i) / (count - 1);
    let segment = 1;
    while (segment < cumulative.length - 1 && cumulative[segment] < target) segment++;
    const start = cumulative[segment - 1];
    const length = cumulative[segment] - start || 1;
    const t = (target - start) / length;
    result.push([
      points[segment - 1][0] + (points[segment][0] - points[segment - 1][0]) * t,
      points[segment - 1][1] + (points[segment][1] - points[segment - 1][1]) * t,
    ]);
  }
  return result;
}

function pointsToCubicPath(points: Point[]) {
  if (points.length < 2) return `M ${points[0]?.[0] ?? 0} ${points[0]?.[1] ?? 0}`;
  const commands = [`M ${points[0][0].toFixed(2)} ${points[0][1].toFixed(2)}`];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1: Point = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Point = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    commands.push(`C ${c1[0].toFixed(2)} ${c1[1].toFixed(2)} ${c2[0].toFixed(2)} ${c2[1].toFixed(2)} ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`);
  }
  return commands.join(" ");
}

function parseTranslate(transform: string) {
  const match = transform.match(/translate\(([-\d.]+)\s+([-\d.]+)\)/);
  return { x: match ? Number(match[1]) : 0, y: match ? Number(match[2]) : 0 };
}

export function glyphToCenterlinePath(glyphPathData: string, transform: string, viewBox: ViewBox, options: CenterlineOptions = {}) {
  const size = options.size ?? 400;
  if (typeof document === "undefined" || typeof Path2D === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) return null;
  const scaleX = size / viewBox.width;
  const scaleY = size / viewBox.height;
  const translation = parseTranslate(transform);
  context.setTransform(scaleX, 0, 0, scaleY, translation.x * scaleX, translation.y * scaleY);
  context.fillStyle = "#000";
  context.fill(new Path2D(glyphPathData));
  const alpha = context.getImageData(0, 0, size, size).data;
  const binary = new Uint8Array(size * size);
  for (let i = 0; i < binary.length; i++) binary[i] = alpha[i * 4 + 3] > 10 ? 1 : 0;
  const skeleton = thinImage(binary, size, size);
  const points = skeletonPoints(skeleton, size);
  if (points.length < 2) return null;
  let ordered = orderStroke(points);
  if (options.penStart === "left" && ordered[0][0] > ordered[ordered.length - 1][0]) ordered = ordered.reverse();
  const sampled = resample(ordered, Math.max(80, Math.min(240, ordered.length)));
  const map = ([x, y]: Point): Point => [
    viewBox.x + x / scaleX - translation.x,
    viewBox.y + y / scaleY - translation.y,
  ];
  return pointsToCubicPath(sampled.map(map));
}
