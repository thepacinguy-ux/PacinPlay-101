import React, { useLayoutEffect, useRef, useState } from "react";
import { usePlaywriteGlyph } from "../lib/playwriteGlyph";

export default function AnimatedCursiveLetter({ letter = "J", progress = 1, hasPlayed = true }) {
  const { d, error, transform } = usePlaywriteGlyph(letter, 128);
  const blackPathRef = useRef(null);
  const penRef = useRef(null);
  const [length, setLength] = useState(0);
  const clipId = `playwrite-reveal-${letter.codePointAt(0) || 0}`;

  useLayoutEffect(() => {
    if (blackPathRef.current) setLength(blackPathRef.current.getTotalLength());
  }, [d]);

  // Map the shared page clock to handwriting-like phases. The dot and black
  // trace both consume this same arc-length position; no x/y point arrays or
  // CSS motion are used.
  const visibleProgress = hasPlayed ? progress : 1;
  const timelineToPathProgress = timeline => {
    const keyframes = [
      { at: 0, len: 0 },
      { at: 0.35, len: 0.35 },
      { at: 0.40, len: 0.35 },
      { at: 0.80, len: 0.80 },
      { at: 0.85, len: 0.80 },
      { at: 1, len: 1 },
    ];
    const t = Math.max(0, Math.min(1, timeline));
    for (let i = 1; i < keyframes.length; i += 1) {
      const previous = keyframes[i - 1];
      const next = keyframes[i];
      if (t <= next.at) {
        const span = Math.max(0.0001, next.at - previous.at);
        const eased = (t - previous.at) / span;
        return previous.len + (next.len - previous.len) * eased;
      }
    }
    return 1;
  };

  useLayoutEffect(() => {
    if (!blackPathRef.current || !penRef.current || length <= 0) return undefined;
    const frame = requestAnimationFrame(() => {
      const pathProgress = timelineToPathProgress(visibleProgress);
      const point = blackPathRef.current.getPointAtLength(pathProgress * length);
      penRef.current.setAttribute("cx", `${point.x}`);
      penRef.current.setAttribute("cy", `${point.y}`);
      penRef.current.style.opacity = "1";
      penRef.current.style.transform = `scale(${visibleProgress > 0 && visibleProgress < 1 ? 1 : 0.85})`;
    });
    return () => cancelAnimationFrame(frame);
  }, [progress, length, hasPlayed]);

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
          {d && <path d={d} fill="#D9D9D9" stroke="none" opacity="0.55" />}
          {d && <path d={d} fill="#111" clipPath={`url(#${clipId})`} />}
          {d && <path ref={blackPathRef} d={d} fill="none" stroke="#111" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity="1" pathLength="100" strokeDasharray="100" strokeDashoffset={hasPlayed ? 100 * (1 - timelineToPathProgress(progress)) : 0} />}
          <circle ref={penRef} data-pen r="7" fill="#FF6B00" stroke="#fff" strokeWidth="2" style={{ opacity: 0, transformOrigin: "center", transformBox: "fill-box" }} />
        </g>
      </svg>
    </div>
  );
}
