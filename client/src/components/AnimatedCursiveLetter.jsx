import React, { useLayoutEffect, useRef, useState } from "react";
import { usePlaywriteGlyph } from "../lib/playwriteGlyph";
import { centerCorrection } from "../lib/cursiveGeometry";
import { getCursiveLetterData } from "../data/cursiveLetterData";
export default function AnimatedCursiveLetter({ letter = "R", progress = 1, hasPlayed = true }) {
  const data = getCursiveLetterData(letter);
  const { d: GHOST_D, error, transform } = usePlaywriteGlyph(data.ghostKey, 128);
  const ghostRef = useRef(null);
  const tracePathRef = useRef(null);
  const penRef = useRef(null);
  const [totalLength, setTotalLength] = useState(0);
  const [delta, setDelta] = useState({ x: Infinity, y: Infinity });
  const [rawDelta, setRawDelta] = useState({ x: Infinity, y: Infinity });
  const reveal = hasPlayed ? Math.max(0, Math.min(1, progress)) : 1;
  const dashOffset = 100 - reveal * 100;

  useLayoutEffect(() => {
    if (!tracePathRef.current || !ghostRef.current) return;
    // Clear any transform left by the previous letter before measuring the new pair.
    tracePathRef.current.setAttribute("transform", "translate(0 0)");
    penRef.current?.setAttribute("transform", "translate(0 0)");
    const ghostBox = ghostRef.current.getBBox();
    const traceBox = tracePathRef.current.getBBox();
    const measured = centerCorrection(ghostBox, traceBox);
    const { dx, dy } = measured;
    // Preserve shared bbox centering, with the explicitly requested final J calibration.
    const appliedDx = letter === "J" ? dx + 6 : dx;
    const appliedDy = letter === "J" ? dy - 2 : dy;
    const correction = `translate(${appliedDx} ${appliedDy})`;
    tracePathRef.current.setAttribute("transform", correction);
    penRef.current?.setAttribute("transform", correction);
    setRawDelta({ x: Math.abs(appliedDx), y: Math.abs(appliedDy) });
    setDelta({ x: Math.abs(measured.residual.x - (appliedDx - dx)), y: Math.abs(measured.residual.y - (appliedDy - dy)) });
    setTotalLength(tracePathRef.current.getTotalLength());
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
            d={data.centerline}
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
      <span data-letter-key={data.key} data-ghost-key={data.ghostKey} data-stroke-count={data.strokes} data-raw-center-delta-x={rawDelta.x} data-raw-center-delta-y={rawDelta.y} data-center-delta-x={delta.x} data-center-delta-y={delta.y} data-center-aligned={delta.x < 4 && delta.y < 4 ? "true" : "false"} style={{ display: "none" }} />
    </div>
  );
}
