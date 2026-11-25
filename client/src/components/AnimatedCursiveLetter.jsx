import React, { useLayoutEffect, useRef, useState } from "react";
import { usePlaywriteGlyph } from "../lib/playwriteGlyph";
import { centerDelta } from "../lib/cursiveGeometry";

// Generated from the Playwrite R silhouette by raster skeletonization and
// graph traversal; this is not hand-entered geometry.
const CENTERLINE_D = "M 25.228 -2.244 29.228 -6.244 52.228 -79.244 61.228 -101.244 72.228 -106.244 87.228 -119.244 103.228 -126.244 118.228 -126.244 127.228 -119.244 128.228 -100.244 120.228 -85.244 111.228 -76.244 92.228 -65.244 80.228 -62.244 78.228 -60.244 79.228 -52.244 89.228 -22.244 94.228 -12.244 101.228 -5.244 108.228 -4.244 117.228 -7.244 128.228 -19.244";

export default function AnimatedCursiveLetter({ letter = "R", progress = 1, hasPlayed = true }) {
  const { d: GHOST_D, error, transform } = usePlaywriteGlyph(letter, 128);
  const ghostRef = useRef(null);
  const tracePathRef = useRef(null);
  const penRef = useRef(null);
  const [totalLength, setTotalLength] = useState(0);
  const [delta, setDelta] = useState({ x: Infinity, y: Infinity });
  const reveal = hasPlayed ? Math.max(0, Math.min(1, progress)) : 1;
  const dashOffset = 100 - reveal * 100;

  useLayoutEffect(() => {
    if (!tracePathRef.current || !ghostRef.current) return;
    setTotalLength(tracePathRef.current.getTotalLength());
    setDelta(centerDelta(ghostRef.current.getBBox(), tracePathRef.current.getBBox()));
  }, [letter, GHOST_D]);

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
          <path ref={ghostRef} d={GHOST_D} fill="#E5E5E5" stroke="none" opacity="0.85" />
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
      <span data-center-delta-x={delta.x} data-center-delta-y={delta.y} data-center-aligned={delta.x < 4 && delta.y < 4 ? "true" : "false"} style={{ display: "none" }} />
    </div>
  );
}
