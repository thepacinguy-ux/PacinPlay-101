import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePlaywriteGlyph } from "../lib/playwriteGlyph";
import { computeMedialPath } from "../lib/glyphMedialPath";

const STAGE = { width: 360, height: 360 };
const VIEWBOX = { x: 0, y: 0, width: 300, height: 220 };

function parseTranslate(transform) {
  const match = transform.match(/translate\(([-\d.]+)\s+([-\d.]+)\)/);
  return { x: match ? Number(match[1]) : 0, y: match ? Number(match[2]) : 0 };
}

export default function AnimatedCursiveLetter({ letter = "R", progress = 0, hasPlayed = false }) {
  const { d: glyphD, error, transform } = usePlaywriteGlyph(letter, 128);
  const [penPath, setPenPath] = useState("");
  const [totalLength, setTotalLength] = useState(0);
  const measurerRef = useRef(null);
  const dotRef = useRef(null);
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
    if (!measurerRef.current || !dotRef.current || totalLength <= 0) return;
    const point = measurerRef.current.getPointAtLength(reveal * totalLength);
    const translation = parseTranslate(transform);
    const x = ((point.x + translation.x) / VIEWBOX.width) * STAGE.width;
    const y = ((point.y + translation.y) / VIEWBOX.height) * STAGE.height;
    dotRef.current.style.left = `${x}px`;
    dotRef.current.style.top = `${y}px`;
    dotRef.current.style.opacity = "1";
  }, [reveal, totalLength, transform]);

  if (error) return <div role="alert" style={{ padding: 20, color: "#9f1239" }}>Playwrite glyph unavailable: {error}</div>;

  const textStyle = {
    position: "absolute",
    inset: 0,
    width: `${STAGE.width}px`,
    height: `${STAGE.height}px`,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "'Playwrite US Traditional', cursive",
    fontSize: "300px",
    lineHeight: 1,
    whiteSpace: "nowrap",
    userSelect: "none",
  };

  return (
    <div style={{ width: "100%", overflowX: "auto" }} aria-label={`Animated Cursive glyph for ${letter}`}>
      <svg aria-hidden="true" style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }} viewBox="0 0 300 220">
        <path ref={measurerRef} d={penPath} fill="none" stroke="none" />
      </svg>
      <div style={{ position: "relative", width: STAGE.width, height: STAGE.height, overflow: "hidden", containerType: "size" }}>
        {/* Grey text and black text are the same HTML character, font, size, and position. */}
        <div data-cursive-grey style={{ ...textStyle, color: "#E5E7EB" }}>{letter}</div>
        <div style={{ position: "absolute", inset: 0, width: `${reveal * STAGE.width}px`, height: STAGE.height, overflow: "hidden", zIndex: 2 }}>
          <div data-cursive-black style={{ ...textStyle, color: "#000" }}>{letter}</div>
        </div>
        <div ref={dotRef} data-pen style={{ position: "absolute", left: 0, top: 0, width: 28, height: 28, borderRadius: "50%", background: "#FF6B00", border: "4px solid #fff", transform: "translate(-50%, -50%)", zIndex: 3, opacity: 0 }} />
      </div>
    </div>
  );
}
