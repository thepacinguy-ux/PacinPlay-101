import React, { useEffect, useRef } from "react";

// Centerline guide data from the supplied animation contract. These paths are
// teaching guides only; the visible letter source remains the local Playwrite font.
export const STROKE_ORDER = {
  A: [[ [10,100],[30,0],[50,20],[70,100] ], [ [25,65],[55,65] ]],
  B: [[ [20,0],[20,100] ], [ [20,0],[55,10],[60,30],[20,50] ], [ [20,50],[65,60],[65,85],[20,100] ]],
  C: [[ [70,25],[40,5],[15,30],[15,75],[40,95],[70,75] ]],
  D: [[ [20,0],[20,100] ], [ [20,0],[65,10],[70,50],[65,90],[20,100] ]],
  E: [[ [65,20],[25,5],[15,50],[25,95],[70,90] ], [ [15,50],[50,50] ]],
  F: [[ [65,15],[25,5],[15,50],[15,100] ], [ [10,35],[60,35] ]],
  G: [[ [70,25],[40,5],[15,30],[15,75],[40,95],[70,75],[70,140],[35,140],[30,100] ]],
  H: [[ [20,0],[20,100] ], [ [65,0],[65,100] ], [ [20,50],[65,50] ]],
  I: [[ [50,0],[50,100] ], [ [20,0],[80,0] ], [ [20,100],[80,100] ]],
  J: [[ [50,0],[85,0],[85,100],[50,140],[15,140],[15,110] ]],
  K: [[ [20,0],[20,100] ], [ [60,0],[20,50],[70,100] ]],
  L: [[ [20,0],[20,100],[70,100] ]],
  M: [[ [15,100],[15,0],[40,50],[65,0],[65,100] ]],
  N: [[ [15,100],[15,0],[65,100],[65,0] ]],
  O: [[ [50,5],[20,25],[20,75],[50,95],[80,75],[80,25],[50,5] ]],
  P: [[ [20,0],[20,100] ], [ [20,0],[60,10],[60,45],[20,50] ]],
  Q: [[ [50,5],[20,25],[20,75],[50,95],[80,75],[80,25],[50,5] ], [ [55,65],[95,140] ]],
  R: [[ [20,0],[20,100] ], [ [20,0],[60,10],[60,40],[20,50] ], [ [35,50],[70,100] ]],
  S: [[ [70,20],[40,5],[15,25],[35,50],[70,55],[75,80],[40,95],[20,85] ]],
  T: [[ [50,0],[50,100] ], [ [15,10],[85,10] ]],
  U: [[ [15,0],[15,75],[50,100],[85,75],[85,0] ]],
  V: [[ [15,0],[50,100],[85,0] ]],
  W: [[ [10,0],[25,100],[50,45],[75,100],[90,0] ]],
  X: [[ [15,0],[85,100] ], [ [85,0],[15,100] ]],
  Y: [[ [15,0],[50,55],[85,0] ], [ [50,55],[50,140] ]],
  Z: [[ [15,0],[85,0],[15,100],[85,100] ]],
  a: [[ [20,50],[20,100],[60,100],[60,50],[20,50] ], [ [60,50],[85,100] ]],
  b: [[ [30,0],[30,100] ], [ [30,50],[60,50],[60,100],[30,100] ]],
  c: [[ [70,60],[40,50],[25,70],[30,95],[60,100] ]],
  d: [[ [60,0],[60,100] ], [ [25,50],[25,100],[60,100],[60,50],[25,50] ]],
  e: [[ [15,75],[50,50],[65,60],[60,85],[30,100],[15,75] ]],
  f: [[ [55,0],[45,20],[35,60],[35,100],[35,140],[60,140] ], [ [25,35],[65,35] ]],
  g: [[ [25,50],[25,100],[60,100],[60,50],[25,50] ], [ [60,70],[60,140],[30,140],[25,110] ]],
  h: [[ [25,0],[25,100] ], [ [25,50],[55,50],[60,80],[60,100] ]],
  i: [[ [35,50],[35,100],[60,100] ], [ [45,0],[45,20] ]],
  j: [[ [40,50],[40,100],[40,140],[25,140] ], [ [45,0],[45,20] ]],
  k: [[ [25,0],[25,100] ], [ [50,50],[65,80],[65,100] ], [ [35,50],[65,50] ]],
  l: [[ [40,0],[35,50],[35,100] ]],
  m: [[ [20,100],[20,50],[45,50],[45,100] ], [ [45,50],[70,50],[70,100] ]],
  n: [[ [20,100],[20,50],[50,50],[55,80],[55,100] ]],
  o: [[ [50,50],[25,65],[25,90],[50,100],[75,90],[75,65],[50,50] ]],
  p: [[ [30,50],[30,140] ], [ [30,50],[60,50],[60,100],[30,100] ]],
  q: [[ [30,50],[30,100],[60,100],[60,50],[30,50] ], [ [60,50],[60,140] ]],
  r: [[ [25,100],[25,50],[50,50],[60,70] ]],
  s: [[ [60,55],[35,50],[25,65],[40,75],[60,75],[60,95],[35,100] ]],
  t: [[ [40,0],[35,50],[35,100] ], [ [20,35],[60,35] ]],
  u: [[ [20,50],[20,100],[60,100],[60,50] ]],
  v: [[ [20,50],[40,100],[65,50] ]],
  w: [[ [15,50],[30,100],[50,60],[70,100],[85,50] ]],
  x: [[ [20,50],[65,100] ], [ [65,50],[20,100] ]],
  y: [[ [20,50],[40,100],[65,50] ], [ [40,100],[40,140],[25,140] ]],
  z: [[ [20,50],[65,50],[20,100],[65,100] ]],
};

function pointsToPath(pts: number[][]): string {
  if (pts.length < 2) return "";
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i += 1) {
    const prev = pts[i - 1];
    const cur = pts[i];
    const mx = (prev[0] + cur[0]) / 2;
    const my = (prev[1] + cur[1]) / 2;
    d += ` Q ${prev[0]} ${prev[1]} ${mx} ${my}`;
  }
  d += ` L ${pts[pts.length - 1][0]} ${pts[pts.length - 1][1]}`;
  return d;
}

type AnimatedCursiveLetterProps = {
  letter?: string;
  duration?: number;
  autoPlay?: boolean;
  playToken?: number;
  showGhost?: boolean;
};

export default function AnimatedCursiveLetter({
  letter = "J",
  duration = 900,
  autoPlay = false,
  playToken = 0,
  showGhost = true,
}: AnimatedCursiveLetterProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const strokes = STROKE_ORDER[letter as keyof typeof STROKE_ORDER]
    || STROKE_ORDER[letter.toUpperCase() as keyof typeof STROKE_ORDER]
    || [[[20, 100], [80, 100]]];

  useEffect(() => {
    if (!autoPlay && playToken === 0) return;
    const svg = svgRef.current;
    if (!svg) return;
    const paths = Array.from(svg.querySelectorAll<SVGPathElement>("[data-stroke]"));
    const pen = svg.querySelector<SVGCircleElement>("[data-pen]");
    const startDots = Array.from(svg.querySelectorAll<SVGCircleElement>("[data-start]"));
    const timers: number[] = [];
    let frame = 0;
    let cancelled = false;

    paths.forEach(path => {
      const length = path.getTotalLength();
      path.style.strokeDasharray = `${length}`;
      path.style.strokeDashoffset = `${length}`;
      path.style.opacity = "1";
    });
    startDots.forEach(dot => { dot.style.opacity = "0"; });
    if (pen) pen.style.opacity = "0";

    const strokeDuration = Math.max(120, duration / Math.max(1, paths.length));
    paths.forEach((path, index) => {
      const timer = window.setTimeout(() => {
        if (cancelled) return;
        const start = startDots[index];
        if (start) start.style.opacity = "1";
        if (pen) pen.style.opacity = "1";
        path.style.transition = `stroke-dashoffset ${strokeDuration}ms ease-in-out`;
        path.style.strokeDashoffset = "0";
        const length = path.getTotalLength();
        const startedAt = performance.now();
        const step = (now: number) => {
          if (cancelled) return;
          const progress = Math.min((now - startedAt) / strokeDuration, 1);
          const point = path.getPointAtLength(progress * length);
          if (pen) {
            pen.setAttribute("cx", `${point.x}`);
            pen.setAttribute("cy", `${point.y}`);
          }
          if (progress < 1) frame = requestAnimationFrame(step);
          else {
            if (start) start.style.opacity = "0";
            if (index === paths.length - 1 && pen) pen.style.opacity = "0";
          }
        };
        frame = requestAnimationFrame(step);
      }, index * (strokeDuration + 120));
      timers.push(timer);
    });

    return () => {
      cancelled = true;
      timers.forEach(timer => window.clearTimeout(timer));
      cancelAnimationFrame(frame);
    };
  }, [autoPlay, duration, letter, playToken]);

  return (
    <div style={{ width: "100%" }} aria-label={`Animated centerline guide for ${letter}`}>
      <svg ref={svgRef} viewBox="0 0 100 150" style={{ width: "100%", height: 210, overflow: "visible", display: "block" }}>
        <line x1="0" y1="20" x2="100" y2="20" stroke="#F9A8A8" strokeWidth="0.7" strokeDasharray="3 3" />
        <line x1="0" y1="80" x2="100" y2="80" stroke="#93C5FD" strokeWidth="0.7" strokeDasharray="3 3" />
        <line x1="0" y1="100" x2="100" y2="100" stroke="#666" strokeWidth="1" />
        {showGhost && (
          <text x="50" y="100" textAnchor="middle" dominantBaseline="alphabetic" style={{ fontFamily: "'Playwrite US Trad Variable', cursive", fontSize: 105, fill: "rgba(0,0,0,0.08)", fontVariationSettings: '"wght" 400' }}>
            {letter}
          </text>
        )}
        {strokes.map((points, index) => (
          <g key={`${letter}-${index}`}>
            <circle data-start cx={points[0][0]} cy={points[0][1]} r={3.5} fill="#22C55E" style={{ opacity: index === 0 && !autoPlay ? 1 : 0 }} />
            <path data-stroke d={pointsToPath(points)} fill="none" stroke="#111" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ))}
        <circle data-pen r={3.5} fill="#FF6B00" stroke="#fff" strokeWidth={1.2} style={{ opacity: 0 }} />
      </svg>
    </div>
  );
}
