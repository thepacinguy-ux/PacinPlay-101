import React, { useLayoutEffect, useRef, useState } from "react";
import { usePlaywriteGlyph } from "../lib/playwriteGlyph";

// The Playwrite outline is a visual ghost only. The animated path is a
// separate teaching centerline, aligned to the mounted ghost by measured BBoxes.
const TRACE_PATHS = {
  R: "M 92 128 C 98 100, 110 68, 128 38 C 140 22, 155 12, 172 18 C 188 24, 182 48, 162 62 C 148 72, 132 76, 118 74 C 112 88, 108 110, 108 134 L 108 132 M 118 74 C 130 78, 148 86, 156 102 C 162 114, 166 126, 168 140",
};

export default function AnimatedCursiveLetter({ letter = "J", progress = 1, hasPlayed = true }) {
  const { d: GHOST_D, error, transform } = usePlaywriteGlyph(letter, 128);
  const ghostRef = useRef(null);
  const traceRef = useRef(null);
  const traceGroupRef = useRef(null);
  const penRef = useRef(null);
  const [length, setLength] = useState(0);
  const [traceTransform, setTraceTransform] = useState("translate(0 0)");
  const traceD = TRACE_PATHS[letter] || "";

  useLayoutEffect(() => {
    const ghost = ghostRef.current;
    const trace = traceRef.current;
    if (!ghost || !trace || !traceD || !GHOST_D) return;

    const ghostBox = ghost.getBBox();
    const traceBox = trace.getBBox();
    const ghostCenterX = ghostBox.x + ghostBox.width / 2;
    const ghostCenterY = ghostBox.y + ghostBox.height / 2;
    const traceCenterX = traceBox.x + traceBox.width / 2;
    const traceCenterY = traceBox.y + traceBox.height / 2;
    const scale = Math.min(
      (ghostBox.width / Math.max(1, traceBox.width)) * 0.85,
      (ghostBox.height / Math.max(1, traceBox.height)) * 0.85,
    );
    const dx = ghostCenterX - traceCenterX;
    const dy = ghostCenterY - traceCenterY;
    setTraceTransform(
      `translate(${dx} ${dy}) translate(${traceCenterX} ${traceCenterY}) scale(${scale}) translate(${-traceCenterX} ${-traceCenterY})`,
    );
    setLength(trace.getTotalLength());
  }, [GHOST_D, traceD, letter]);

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
        return previous.len + (next.len - previous.len) * ((t - previous.at) / span);
      }
    }
    return 1;
  };

  const pathProgress = hasPlayed ? timelineToPathProgress(progress) : 1;
  const dashOffset = hasPlayed ? 100 * (1 - pathProgress) : 0;

  useLayoutEffect(() => {
    if (!traceRef.current || !penRef.current || length <= 0) return undefined;
    const frame = requestAnimationFrame(() => {
      const point = traceRef.current.getPointAtLength(pathProgress * length);
      penRef.current.setAttribute("cx", `${point.x}`);
      penRef.current.setAttribute("cy", `${point.y}`);
      penRef.current.style.opacity = "1";
      penRef.current.style.transform = `scale(${hasPlayed && progress > 0 && progress < 1 ? 1 : 0.85})`;
    });
    return () => cancelAnimationFrame(frame);
  }, [pathProgress, progress, length, hasPlayed]);

  if (error) return <div role="alert" style={{ padding: 20, color: "#9f1239" }}>Playwrite glyph unavailable: {error}</div>;

  return (
    <div style={{ width: "100%" }} aria-label={`Animated Cursive glyph for ${letter}`}>
      <svg viewBox="0 0 300 220" style={{ width: "100%", height: 240, display: "block" }}>
        <line x1="20" y1="45" x2="280" y2="45" stroke="#F9A8A8" strokeWidth="1" strokeDasharray="6 6" />
        <line x1="20" y1="110" x2="280" y2="110" stroke="#93C5FD" strokeWidth="1" strokeDasharray="6 6" />
        <line x1="20" y1="175" x2="280" y2="175" stroke="#666" strokeWidth="1.5" />

        {/* One shared coordinate transform for ghost and trace. */}
        <g transform={transform}>
          {/* Font ghost: fill-only, never animated or measured for pen motion. */}
          {GHOST_D && <path ref={ghostRef} d={GHOST_D} fill="#E5E5E5" stroke="none" opacity="0.6" />}

          {/* Measured BBox alignment keeps the centerline inside the ghost. */}
          {traceD ? (
            <g ref={traceGroupRef} transform={traceTransform}>
              <path
                ref={traceRef}
                d={traceD}
                fill="none"
                stroke="#111"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength="100"
                strokeDasharray="100"
                strokeDashoffset={dashOffset}
                opacity="1"
              />
              <circle
                ref={penRef}
                data-pen
                r="7"
                fill="#FF6B00"
                stroke="#fff"
                strokeWidth="2"
                style={{ opacity: 0, transformOrigin: "center", transformBox: "fill-box" }}
              />
            </g>
          ) : null}
        </g>
      </svg>
    </div>
  );
}
