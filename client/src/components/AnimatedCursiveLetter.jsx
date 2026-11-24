import React, { useLayoutEffect, useRef, useState } from "react";
import { usePlaywriteGlyph } from "../lib/playwriteGlyph";

export default function AnimatedCursiveLetter({ letter = "J", progress = 1 }) {
  const { d, error, transform } = usePlaywriteGlyph(letter, 128);
  const outlineRef = useRef(null);
  const penRef = useRef(null);
	const [length, setLength] = useState(0);
  const clipId = `playwrite-reveal-${letter.codePointAt(0) || 0}`;

  useLayoutEffect(() => {
    if (outlineRef.current) setLength(outlineRef.current.getTotalLength());
  }, [d]);

  useLayoutEffect(() => {
    if (!outlineRef.current || !penRef.current || length <= 0) return;
    const point = outlineRef.current.getPointAtLength(Math.max(0, Math.min(1, progress)) * length);
    penRef.current.setAttribute("cx", `${point.x}`);
    penRef.current.setAttribute("cy", `${point.y}`);
    penRef.current.style.opacity = progress > 0 && progress < 1 ? "1" : "0";
  }, [progress, length]);

  if (error) return <div role="alert" style={{ padding: 20, color: "#9f1239" }}>Playwrite glyph unavailable: {error}</div>;

  return (
    <div style={{ width: "100%" }} aria-label={`Animated Playwrite glyph for ${letter}`}>
      <svg viewBox="0 0 300 220" style={{ width: "100%", height: 240, display: "block" }}>
        <defs>
          <clipPath id={clipId}>
            <rect x="20" y="20" width={260 * Math.max(0, Math.min(1, progress))} height="180" />
          </clipPath>
        </defs>
        <line x1="20" y1="45" x2="280" y2="45" stroke="#F9A8A8" strokeWidth="1" strokeDasharray="6 6" />
        <line x1="20" y1="110" x2="280" y2="110" stroke="#93C5FD" strokeWidth="1" strokeDasharray="6 6" />
        <line x1="20" y1="175" x2="280" y2="175" stroke="#666" strokeWidth="1.5" />
        <g transform={transform}>
          {d && <path d={d} fill="#D9D9D9" opacity="0.35" />}
          {d && <path d={d} fill="#111" clipPath={`url(#${clipId})`} />}
          {d && <path ref={outlineRef} d={d} fill="none" stroke="#111" strokeOpacity="0" />}
          <circle ref={penRef} data-pen r="4" fill="#FF6B00" stroke="#fff" strokeWidth="1.5" style={{ opacity: 0 }} />
        </g>
      </svg>
    </div>
  );
}
