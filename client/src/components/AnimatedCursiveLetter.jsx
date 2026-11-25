import React, { useLayoutEffect, useRef, useState } from "react";
import { usePlaywriteGlyph } from "../lib/playwriteGlyph";

// Generated from the Playwrite R silhouette by raster skeletonization and
// graph traversal; this is not hand-entered geometry.
const CENTERLINE_D = "M 22.828 17.256 26.828 13.256 49.828 -59.744 58.828 -81.744 69.828 -86.744 84.828 -99.744 100.828 -106.744 115.828 -106.744 124.828 -99.744 125.828 -80.744 117.828 -65.744 108.828 -56.744 89.828 -45.744 77.828 -42.744 75.828 -40.744 76.828 -32.744 86.828 -2.744 91.828 7.256 98.828 14.256 105.828 15.256 114.828 12.256 125.828 0.256";

export default function AnimatedCursiveLetter({ letter = "R", progress = 1, hasPlayed = true }) {
  const { d: GHOST_D, error, transform } = usePlaywriteGlyph(letter, 128);
  const tracePathRef = useRef(null);
  const penRef = useRef(null);
  const [totalLength, setTotalLength] = useState(0);
  const reveal = hasPlayed ? Math.max(0, Math.min(1, progress)) : 1;
  const dashOffset = 100 - reveal * 100;

  useLayoutEffect(() => {
    if (tracePathRef.current) setTotalLength(tracePathRef.current.getTotalLength());
  }, [letter]);

  useLayoutEffect(() => {
    if (!tracePathRef.current || !penRef.current || totalLength <= 0) return undefined;
    const frame = requestAnimationFrame(() => {
      const point = tracePathRef.current.getPointAtLength(reveal * totalLength);
      penRef.current.setAttribute("cx", `${point.x}`);
      penRef.current.setAttribute("cy", `${point.y}`);
      penRef.current.style.opacity = "1";
    });
    return () => cancelAnimationFrame(frame);
  }, [reveal, totalLength]);

  if (error) return <div role="alert" style={{ padding: 20, color: "#9f1239" }}>Playwrite glyph unavailable: {error}</div>;

  return (
    <div style={{ width: "100%" }} aria-label={`Animated Cursive glyph for ${letter}`}>
      <svg viewBox="0 0 300 220" style={{ width: "100%", height: 240, display: "block" }}>
        <line x1="20" y1="45" x2="280" y2="45" stroke="#F9A8A8" strokeWidth="1" strokeDasharray="6 6" />
        <line x1="20" y1="110" x2="280" y2="110" stroke="#93C5FD" strokeWidth="1" strokeDasharray="6 6" />
        <line x1="20" y1="175" x2="280" y2="175" stroke="#666" strokeWidth="1.5" />
        <g transform={transform}>
          <path d={GHOST_D} fill="#E5E5E5" stroke="none" opacity="0.85" />
          <path
            ref={tracePathRef}
            d={CENTERLINE_D}
            fill="none"
            stroke="#111"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength="100"
            strokeDasharray="100"
            strokeDashoffset={dashOffset}
          />
          <circle ref={penRef} data-pen r="7" fill="#FF6B00" stroke="#fff" strokeWidth="2" style={{ opacity: 0 }} />
        </g>
      </svg>
    </div>
  );
}
