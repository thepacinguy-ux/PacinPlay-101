import React, { useEffect, useRef } from "react";
import { CURSIVE_STROKES } from "@/data/cursiveStrokes";

type StrokePoint = [number, number];
type Stroke = StrokePoint[];

type AnimatedCursiveLetterProps = {
  letter?: string;
  duration?: number;
  autoPlay?: boolean;
  playToken?: number;
  showGhost?: boolean;
};

function pointsToPath(points: Stroke): string {
  if (points.length < 2) return "";
  let d = `M ${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length; i += 1) {
    const previous = points[i - 1];
    const current = points[i];
    const midpointX = (previous[0] + current[0]) / 2;
    const midpointY = (previous[1] + current[1]) / 2;
    d += ` Q ${previous[0]} ${previous[1]} ${midpointX} ${midpointY}`;
  }
  d += ` L ${points[points.length - 1][0]} ${points[points.length - 1][1]}`;
  return d;
}

export default function AnimatedCursiveLetter({
  letter = "J",
  duration = 900,
  autoPlay = false,
  playToken = 0,
  showGhost = true,
}: AnimatedCursiveLetterProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const strokes = (CURSIVE_STROKES[letter as keyof typeof CURSIVE_STROKES]
    || CURSIVE_STROKES[letter.toUpperCase() as keyof typeof CURSIVE_STROKES]
    || CURSIVE_STROKES.a) as Stroke[];

  useEffect(() => {
    if (!autoPlay && playToken === 0) return;
    const svg = svgRef.current;
    if (!svg) return;

    const paths = Array.from(svg.querySelectorAll<SVGPathElement>("[data-stroke]"));
    const pen = svg.querySelector<SVGCircleElement>("[data-pen]");
    const startDots = Array.from(svg.querySelectorAll<SVGCircleElement>("[data-start]"));
    const timers: number[] = [];
    let animationFrame = 0;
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
        const startDot = startDots[index];
        if (startDot) startDot.style.opacity = "1";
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
          if (progress < 1) {
            animationFrame = requestAnimationFrame(step);
          } else {
            if (startDot) startDot.style.opacity = "0";
            if (index === paths.length - 1 && pen) pen.style.opacity = "0";
          }
        };
        animationFrame = requestAnimationFrame(step);
      }, index * (strokeDuration + 120));
      timers.push(timer);
    });

    return () => {
      cancelled = true;
      timers.forEach(timer => window.clearTimeout(timer));
      cancelAnimationFrame(animationFrame);
    };
  }, [autoPlay, duration, letter, playToken]);

  return (
    <div style={{ width: "100%" }} aria-label={`Animated cursive centerline guide for ${letter}`}>
      <svg ref={svgRef} viewBox="0 0 100 150" style={{ width: "100%", height: 210, overflow: "visible", display: "block" }}>
        <line x1="0" y1="20" x2="100" y2="20" stroke="#F9A8A8" strokeWidth="0.7" strokeDasharray="3 3" />
        <line x1="0" y1="80" x2="100" y2="80" stroke="#93C5FD" strokeWidth="0.7" strokeDasharray="3 3" />
        <line x1="0" y1="100" x2="100" y2="100" stroke="#666" strokeWidth="1" />
        <g transform="skewX(-12)">
          {showGhost && (
            <text x="50" y="100" textAnchor="middle" dominantBaseline="alphabetic" style={{ fontFamily: "'Playwrite US Trad Variable', cursive", fontSize: 105, fill: "rgba(0,0,0,0.08)", fontVariationSettings: '"wght" 400' }}>
              {letter}
            </text>
          )}
          {strokes.map((points, index) => (
            <g key={`${letter}-${index}`}>
              <circle data-start cx={points[0][0]} cy={points[0][1]} r={3.5} fill="#22C55E" style={{ opacity: index === 0 && !autoPlay ? 1 : 0 }} />
              <path data-stroke d={pointsToPath(points)} fill="none" stroke="#111" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          ))}
          <circle data-pen r={3.5} fill="#FF6B00" stroke="#fff" strokeWidth={1.2} style={{ opacity: 0 }} />
        </g>
      </svg>
    </div>
  );
}
