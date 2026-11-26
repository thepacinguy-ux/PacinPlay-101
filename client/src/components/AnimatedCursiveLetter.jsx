import React, { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { usePlaywriteGlyph } from "../lib/playwriteGlyph";
import { computeMedialPath } from "../lib/glyphMedialPath";

const VIEWBOX = { x: 0, y: 0, width: 300, height: 220 };
const TRACE_WIDTH = 18;
const ENDPOINT_INSET = 14;

export default function AnimatedCursiveLetter({ letter = "R", progress = 0, hasPlayed = false }) {
  const { d: glyphD, error, transform } = usePlaywriteGlyph(letter, 128);
  const [centerD, setCenterD] = useState("");
  const [totalLength, setTotalLength] = useState(0);
  const traceRef = useRef(null);
  const dotRef = useRef(null);
  const clipId = `glyph-clip-${useId().replace(/:/g, "")}`;
  const reveal = hasPlayed ? Math.max(0, Math.min(1, progress)) : 0;

  useEffect(() => {
    let cancelled = false;
    setCenterD("");
    if (!glyphD) return undefined;
    const frame = requestAnimationFrame(() => {
      const derived = computeMedialPath(glyphD, transform, VIEWBOX, { size: 400, penStart: "left" });
      if (!cancelled) setCenterD(derived || "M 20 110 C 100 110 200 110 280 110");
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [glyphD, transform]);

  useLayoutEffect(() => {
    if (!traceRef.current || !centerD) return;
    setTotalLength(traceRef.current.getTotalLength());
  }, [centerD]);

  useLayoutEffect(() => {
    if (!traceRef.current || !dotRef.current || totalLength <= ENDPOINT_INSET * 2) return;
    const visibleLength = totalLength - ENDPOINT_INSET * 2;
    const point = traceRef.current.getPointAtLength(ENDPOINT_INSET + reveal * visibleLength);
    dotRef.current.setAttribute("cx", `${point.x}`);
    dotRef.current.setAttribute("cy", `${point.y}`);
    dotRef.current.style.opacity = "1";
  }, [reveal, totalLength]);

  if (error) return <div role="alert" style={{ padding: 20, color: "#9f1239" }}>Playwrite glyph unavailable: {error}</div>;

  const visibleLength = Math.max(0, totalLength - ENDPOINT_INSET * 2);
  const dashOffset = totalLength ? totalLength - (ENDPOINT_INSET + reveal * visibleLength) : 0;

  return (
    <div style={{ width: "100%" }} aria-label={`Animated Cursive glyph for ${letter}`}>
      <svg viewBox="0 0 300 220" style={{ width: "100%", height: 240, display: "block" }}>
        <defs>
          <clipPath id={clipId} clipPathUnits="userSpaceOnUse">
            <g transform={transform}>
              <path d={glyphD} />
            </g>
          </clipPath>
        </defs>
        <line x1="20" y1="45" x2="280" y2="45" stroke="#F9A8A8" strokeWidth="1" strokeDasharray="6 6" />
        <line x1="20" y1="110" x2="280" y2="110" stroke="#93C5FD" strokeWidth="1" strokeDasharray="6 6" />
        <line x1="20" y1="175" x2="280" y2="175" stroke="#666" strokeWidth="1.5" />
        <g transform={transform}>
          <path data-glyph-ghost d={glyphD} fill="#E5E7EB" stroke="none" />
          <path
            ref={traceRef}
            data-cursive-trace
            d={centerD}
            fill="none"
            stroke="#000"
            strokeWidth={TRACE_WIDTH}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={totalLength || 1}
            strokeDashoffset={dashOffset}
            clipPath={`url(#${clipId})`}
          />
          <circle ref={dotRef} data-pen r="7" fill="#FF6B00" stroke="#fff" strokeWidth="2" style={{ opacity: 0 }} />
        </g>
      </svg>
    </div>
  );
}
