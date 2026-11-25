import React, { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { usePlaywriteGlyph } from "../lib/playwriteGlyph";
import { computeMedialPath } from "../lib/glyphMedialPath";

const VIEWBOX = { x: 0, y: 0, width: 300, height: 220 };
const MASK_STROKE_WIDTH = 100;

export default function AnimatedCursiveLetter({ letter = "R", progress = 1, hasPlayed = true }) {
  const { d: glyphD, error, transform } = usePlaywriteGlyph(letter, 128);
  const [penPath, setPenPath] = useState("");
  const [totalLength, setTotalLength] = useState(0);
  const maskPathRef = useRef(null);
  const dotRef = useRef(null);
  const maskId = `cursive-mask-${useId().replace(/:/g, "")}`;
  const reveal = hasPlayed ? Math.max(0, Math.min(1, progress)) : 1;

  useEffect(() => {
    let cancelled = false;
    setPenPath("");
    if (!glyphD) return undefined;
    const frame = requestAnimationFrame(() => {
      const derived = computeMedialPath(glyphD, transform, VIEWBOX, { size: 400, penStart: "left" });
      if (!cancelled) setPenPath(derived || "M 20 110 C 100 110 200 110 280 110");
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [glyphD, transform]);

  useLayoutEffect(() => {
    if (!maskPathRef.current || !penPath) return;
    setTotalLength(maskPathRef.current.getTotalLength());
  }, [penPath]);

  useLayoutEffect(() => {
    if (!maskPathRef.current || !dotRef.current || totalLength <= 0) return;
    const point = maskPathRef.current.getPointAtLength(reveal * totalLength);
    dotRef.current.setAttribute("cx", `${point.x}`);
    dotRef.current.setAttribute("cy", `${point.y}`);
    dotRef.current.style.opacity = "1";
  }, [reveal, totalLength]);

  if (error) return <div role="alert" style={{ padding: 20, color: "#9f1239" }}>Playwrite glyph unavailable: {error}</div>;

  const dash = totalLength || 1;
  const dashOffset = totalLength ? totalLength * (1 - reveal) : dash;

  return (
    <div style={{ width: "100%" }} aria-label={`Animated Cursive glyph for ${letter}`}>
      <svg viewBox="0 0 300 220" style={{ width: "100%", height: 240, display: "block" }}>
        <defs>
          <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="300" height="220">
            <rect x="0" y="0" width="300" height="220" fill="black" />
            <g transform={transform}>
              <path
                ref={maskPathRef}
                d={penPath}
                fill="none"
                stroke="white"
                strokeWidth={MASK_STROKE_WIDTH}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={dash}
                strokeDashoffset={dashOffset}
              />
            </g>
          </mask>
        </defs>
        <line x1="20" y1="45" x2="280" y2="45" stroke="#F9A8A8" strokeWidth="1" strokeDasharray="6 6" />
        <line x1="20" y1="110" x2="280" y2="110" stroke="#93C5FD" strokeWidth="1" strokeDasharray="6 6" />
        <line x1="20" y1="175" x2="280" y2="175" stroke="#666" strokeWidth="1.5" />
        <g transform={transform}>
          {/* Grey and black are the same Playwrite glyph path. */}
          <path data-glyph-ghost d={glyphD} fill="#E5E7EB" stroke="none" opacity="0.85" />
          <path data-glyph-black d={glyphD} fill="#000" stroke="none" mask={`url(#${maskId})`} />
          <circle ref={dotRef} data-pen r="7" fill="#FF6B00" stroke="#fff" strokeWidth="2" style={{ opacity: 0 }} />
        </g>
      </svg>
    </div>
  );
}
