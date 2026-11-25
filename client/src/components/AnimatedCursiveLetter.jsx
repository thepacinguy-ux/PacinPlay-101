import React, { useLayoutEffect, useRef, useState } from "react";
import { usePlaywriteGlyph } from "../lib/playwriteGlyph";

// Same one-stroke centerline model as the working printed-letter reveal.
const CURSIVE_TRACE_D = "M 105 178 C 115 140, 130 95, 150 55 C 160 35, 178 18, 198 22 C 218 26, 222 52, 210 74 C 198 96, 172 112, 148 112 C 138 128, 130 152, 128 178 M 148 112 C 160 120, 178 138, 190 160 C 198 174, 200 186, 200 192";

function localizeTracePath(path, transform) {
  const match = transform.match(/translate\(([-\d.]+)\s+([-\d.]+)\)/);
  if (!match) return path;
  const tx = Number(match[1]);
  const ty = Number(match[2]);
  let axis = 0;
  return path.replace(/-?\d+(?:\.\d+)?/g, value => {
    const coordinate = Number(value);
    const normalized = coordinate - (axis % 2 === 0 ? tx : ty);
    axis += 1;
    return `${Number(normalized.toFixed(3))}`;
  });
}

export default function AnimatedCursiveLetter({ letter = "R", progress = 1, hasPlayed = true }) {
  const { d: GHOST_D, error, transform } = usePlaywriteGlyph(letter, 128);
  const traceRef = useRef(null);
  const penRef = useRef(null);
  const [length, setLength] = useState(0);
  const traceD = localizeTracePath(CURSIVE_TRACE_D, transform);

  useLayoutEffect(() => {
    if (traceRef.current) setLength(traceRef.current.getTotalLength());
  }, [letter]);

  // One continuous stroke: no internal pauses, easing, BBox alignment, or
  // separate clocks. Before first play and after completion the trace stays visible.
  const reveal = hasPlayed ? Math.max(0, Math.min(1, progress)) : 1;
  const dashOffset = 100 * (1 - reveal);

  useLayoutEffect(() => {
    if (!traceRef.current || !penRef.current || length <= 0) return undefined;
    const frame = requestAnimationFrame(() => {
      const point = traceRef.current.getPointAtLength(reveal * length);
      penRef.current.setAttribute("cx", `${point.x}`);
      penRef.current.setAttribute("cy", `${point.y}`);
      penRef.current.style.opacity = "1";
    });
    return () => cancelAnimationFrame(frame);
  }, [reveal, length]);

  if (error) return <div role="alert" style={{ padding: 20, color: "#9f1239" }}>Playwrite glyph unavailable: {error}</div>;

  return (
    <div style={{ width: "100%" }} aria-label={`Animated Cursive glyph for ${letter}`}>
      <svg viewBox="0 0 300 220" style={{ width: "100%", height: 240, display: "block" }}>
        <line x1="20" y1="45" x2="280" y2="45" stroke="#F9A8A8" strokeWidth="1" strokeDasharray="6 6" />
        <line x1="20" y1="110" x2="280" y2="110" stroke="#93C5FD" strokeWidth="1" strokeDasharray="6 6" />
        <line x1="20" y1="175" x2="280" y2="175" stroke="#666" strokeWidth="1.5" />

        {/* Same group/transform as the working printed-letter layout. */}
        <g transform={transform}>
          {/* Font ghost only: never dashed, animated, or measured. */}
          {GHOST_D && <path d={GHOST_D} fill="#D9D9D9" stroke="none" opacity="0.85" />}
          {/* The only animated path and the only path used by the pen. */}
          <path
            ref={traceRef}
            d={traceD}
            fill="none"
            stroke="#111"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength="100"
            strokeDasharray="100"
            strokeDashoffset={dashOffset}
          />
          <circle
            ref={penRef}
            data-pen
            r="7"
            fill="#FF6B00"
            stroke="#fff"
            strokeWidth="2"
            style={{ opacity: 0 }}
          />
        </g>
      </svg>
    </div>
  );
}
