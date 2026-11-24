import { CURSIVE_STROKES } from "../data/cursiveStrokes";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

// Published same-path persistent-trace renderer.
function pointsToPath(points) {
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
}) {
  const svgRef = useRef(null);
  const pathRefs = useRef([]);
  const penRef = useRef(null);
  const strokes = CURSIVE_STROKES[letter];
  const [pathLengths, setPathLengths] = useState([]);
  const [currentStroke, setCurrentStroke] = useState(autoPlay ? 0 : strokes.length);
  const [animatedOffset, setAnimatedOffset] = useState(0);

  useLayoutEffect(() => {
    const lengths = pathRefs.current.map(path => path ? path.getTotalLength() : 0);
    setPathLengths(lengths);
  }, [letter, strokes.length]);

  useEffect(() => {
    let cancelled = false;
    let frame = 0;
    const strokeDuration = Math.max(120, duration / Math.max(1, strokes.length));

    if (!autoPlay) {
      setCurrentStroke(strokes.length);
      setAnimatedOffset(0);
      if (penRef.current) penRef.current.style.opacity = "0";
      return undefined;
    }

    setCurrentStroke(0);
    setAnimatedOffset(0);

    const playStroke = index => {
      if (cancelled || index >= strokes.length) {
        if (!cancelled) {
          setCurrentStroke(strokes.length);
          setAnimatedOffset(0);
          if (penRef.current) penRef.current.style.opacity = "0";
        }
        return;
      }

      const path = pathRefs.current[index];
      const length = pathLengths[index] || path?.getTotalLength() || 0;
      const startedAt = performance.now();
      setCurrentStroke(index);
      setAnimatedOffset(length);
      if (penRef.current) penRef.current.style.opacity = "1";

      const step = now => {
        if (cancelled) return;
        const progress = Math.min(1, (now - startedAt) / strokeDuration);
        setAnimatedOffset(length * (1 - progress));
        if (path && penRef.current) {
          const point = path.getPointAtLength(progress * length);
          penRef.current.setAttribute("cx", `${point.x}`);
          penRef.current.setAttribute("cy", `${point.y}`);
        }
        if (progress < 1) {
          frame = requestAnimationFrame(step);
        } else {
          setAnimatedOffset(0);
          setCurrentStroke(index + 1);
          window.setTimeout(() => playStroke(index + 1), 120);
        }
      };
      frame = requestAnimationFrame(step);
    };

    if (pathLengths.length === strokes.length) playStroke(0);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [autoPlay, duration, letter, playToken, pathLengths.length, strokes.length]);

  return (
    <div style={{ width: "100%" }} aria-label={`Animated cursive centerline guide for ${letter}`}>
      <svg ref={svgRef} viewBox="0 0 100 150" style={{ width: "100%", height: "auto", display: "block", overflow: "visible" }}>
        <g transform="skewX(-12)">
          <line x1="0" y1="20" x2="100" y2="20" stroke="#F9A8A8" strokeWidth="0.7" strokeDasharray="3 3" />
          <line x1="0" y1="80" x2="100" y2="80" stroke="#93C5FD" strokeWidth="0.7" strokeDasharray="3 3" />
          <line x1="0" y1="100" x2="100" y2="100" stroke="#666" strokeWidth="1" />
          {strokes.map((pts, i) => {
            const d = pointsToPath(pts);
            const pathLen = pathLengths[i] || 0;
            const isDone = i < currentStroke;
            const isCurrent = i === currentStroke;
            return (
              <g key={`${letter}-${i}`}>
                <path d={d} stroke="#D9D9D9" strokeWidth={16} strokeLinecap="round" fill="none" opacity={0.6} />
                <path
                  ref={path => { pathRefs.current[i] = path; }}
                  d={d}
                  data-stroke
                  stroke="#111"
                  strokeWidth={4.5}
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={pathLen}
                  strokeDashoffset={isDone ? 0 : isCurrent ? animatedOffset : pathLen}
                  style={{ opacity: isDone || isCurrent ? 1 : 0 }}
                />
                <circle data-start cx={pts[0][0]} cy={pts[0][1]} r={3.5} fill="#22C55E" style={{ opacity: i === currentStroke ? 1 : 0 }} />
              </g>
            );
          })}
          <circle ref={penRef} data-pen r={3.5} fill="#FF6B00" stroke="#fff" strokeWidth={1.2} style={{ opacity: 0 }} />
        </g>
      </svg>
    </div>
  );
}
