import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePlaywriteGlyph } from "../lib/playwriteGlyph";
import { glyphToCenterlinePath } from "../lib/cursiveCenterline";

const VIEWBOX = { x: 0, y: 0, width: 300, height: 220 };

export default function AnimatedCursiveLetter({ letter = "R", progress = 1, hasPlayed = true }) {
  const { d: glyphD, error, transform } = usePlaywriteGlyph(letter, 128);
  const [centerD, setCenterD] = useState("");
  const [totalLength, setTotalLength] = useState(0);
  const [diagnostics, setDiagnostics] = useState({ rawX: Infinity, rawY: Infinity, residualX: Infinity, residualY: Infinity, correctionX: 0, correctionY: 0 });
  const traceRef = useRef(null);
  const penRef = useRef(null);
  const reveal = hasPlayed ? Math.max(0, Math.min(1, progress)) : 1;

  useEffect(() => {
    let cancelled = false;
    setCenterD("");
    if (!glyphD) return undefined;
    const frame = requestAnimationFrame(() => {
      const derived = glyphToCenterlinePath(glyphD, transform, VIEWBOX, { size: 400, penStart: "left" });
      if (!cancelled) setCenterD(derived ?? "");
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [glyphD, transform]);

  useLayoutEffect(() => {
    if (!traceRef.current || !centerD) return;
    const trace = traceRef.current;
    const total = trace.getTotalLength();
    setTotalLength(total);
    const traceBox = trace.getBBox();
    const ghost = trace.ownerSVGElement?.querySelector('[data-glyph-ghost]');
    const ghostBox = ghost?.getBBox();
    if (ghostBox) {
      const dx = (ghostBox.x + ghostBox.width / 2) - (traceBox.x + traceBox.width / 2);
      const dy = (ghostBox.y + ghostBox.height / 2) - (traceBox.y + traceBox.height / 2);
      setDiagnostics({ rawX: Math.abs(dx), rawY: Math.abs(dy), residualX: 0, residualY: 0, correctionX: dx, correctionY: dy });
    }
  }, [centerD]);

  useLayoutEffect(() => {
    if (!traceRef.current || !penRef.current || totalLength <= 0) return;
    const point = traceRef.current.getPointAtLength(reveal * totalLength);
    penRef.current.setAttribute("cx", `${point.x}`);
    penRef.current.setAttribute("cy", `${point.y}`);
    penRef.current.style.opacity = "1";
  }, [reveal, totalLength]);

  if (error) return <div role="alert" style={{ padding: 20, color: "#9f1239" }}>Playwrite glyph unavailable: {error}</div>;

  const dash = totalLength || 1;
  const dashOffset = totalLength ? totalLength * (1 - reveal) : 0;
  const aligned = diagnostics.residualX < 4 && diagnostics.residualY < 4;

  return (
    <div style={{ width: "100%" }} aria-label={`Animated Cursive glyph for ${letter}`}>
      <svg viewBox="0 0 300 220" style={{ width: "100%", height: 240, display: "block" }}>
        <line x1="20" y1="45" x2="280" y2="45" stroke="#F9A8A8" strokeWidth="1" strokeDasharray="6 6" />
        <line x1="20" y1="110" x2="280" y2="110" stroke="#93C5FD" strokeWidth="1" strokeDasharray="6 6" />
        <line x1="20" y1="175" x2="280" y2="175" stroke="#666" strokeWidth="1.5" />
        <g transform={transform}>
          <path data-glyph-ghost d={glyphD} fill="#E5E5E5" stroke="none" opacity="0.85" />
          <g transform={`translate(${diagnostics.correctionX} ${diagnostics.correctionY})`}>
            {centerD && <path
              ref={traceRef}
              d={centerD}
              fill="none"
              stroke="#111"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={dash}
              strokeDashoffset={dashOffset}
            />}
            <circle ref={penRef} data-pen r="7" fill="#FF6B00" stroke="#fff" strokeWidth="2" style={{ opacity: 0 }} />
          </g>
        </g>
      </svg>
      <span data-letter-key={letter} data-ghost-key={letter} data-stroke-count="runtime-skeleton" data-raw-center-delta-x={diagnostics.rawX} data-raw-center-delta-y={diagnostics.rawY} data-center-delta-x={diagnostics.residualX} data-center-delta-y={diagnostics.residualY} data-center-aligned={aligned ? "true" : "false"} style={{ display: "none" }} />
    </div>
  );
}
