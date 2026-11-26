import React, { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { usePlaywriteGlyph } from "../lib/playwriteGlyph";
import { computeMedialPath } from "../lib/glyphMedialPath";

const VIEWBOX = { x: 0, y: 0, width: 300, height: 220 };

export default function AnimatedCursiveLetter({ letter = "R", progress = 0, hasPlayed = false }) {
  const { d: glyphD, error, transform } = usePlaywriteGlyph(letter, 128);
  const [penPath, setPenPath] = useState("");
  const [totalLength, setTotalLength] = useState(0);
  const measurerRef = useRef(null);
  const clipRectRef = useRef(null);
  const dotRef = useRef(null);
  const clipId = `cursive-clip-${useId().replace(/:/g, "")}`;
  const reveal = hasPlayed ? Math.max(0, Math.min(1, progress)) : 0;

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
    if (!measurerRef.current || !penPath) return;
    setTotalLength(measurerRef.current.getTotalLength());
  }, [penPath]);

  useLayoutEffect(() => {
    if (!measurerRef.current || !clipRectRef.current || !dotRef.current || totalLength <= 0) return;
    const point = measurerRef.current.getPointAtLength(reveal * totalLength);
    const width = reveal <= 0 ? 0 : reveal >= 1 ? VIEWBOX.width : Math.max(0, Math.min(VIEWBOX.width, point.x));
    clipRectRef.current.setAttribute("width", `${width}`);
    dotRef.current.setAttribute("cx", `${point.x}`);
    dotRef.current.setAttribute("cy", `${point.y}`);
    dotRef.current.style.opacity = "1";
  }, [reveal, totalLength]);

  if (error) return <div role="alert" style={{ padding: 20, color: "#9f1239" }}>Playwrite glyph unavailable: {error}</div>;

  return (
    <div style={{ width: "100%" }} aria-label={`Animated Cursive glyph for ${letter}`}>
      <svg viewBox="0 0 300 220" style={{ width: "100%", height: 240, display: "block" }}>
        <defs>
          <clipPath id={clipId} clipPathUnits="userSpaceOnUse">
            <g transform={transform}>
              <rect ref={clipRectRef} x="0" y="0" width="0" height={VIEWBOX.height} />
            </g>
          </clipPath>
          {/* Hidden measurement path only; it is never painted. */}
          <path ref={measurerRef} d={penPath} fill="none" stroke="none" />
        </defs>
        <line x1="20" y1="45" x2="280" y2="45" stroke="#F9A8A8" strokeWidth="1" strokeDasharray="6 6" />
        <line x1="20" y1="110" x2="280" y2="110" stroke="#93C5FD" strokeWidth="1" strokeDasharray="6 6" />
        <line x1="20" y1="175" x2="280" y2="175" stroke="#666" strokeWidth="1.5" />
        <g transform={transform}>
          {/* The only two painted letter layers share the exact same glyph path. */}
          <path data-glyph-ghost d={glyphD} fill="#E5E7EB" />
          <path data-glyph-black d={glyphD} fill="#000" clipPath={`url(#${clipId})`} />
          <circle ref={dotRef} data-pen r="7" fill="#FF6B00" stroke="#fff" strokeWidth="2" style={{ opacity: 0 }} />
        </g>
      </svg>
    </div>
  );
}
