import React, { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { usePlaywriteGlyph } from "../lib/playwriteGlyph";
import { computeMedialPath } from "../lib/glyphMedialPath";

const BASE_VIEWBOX = { x: 0, y: 0, width: 300, height: 220 };
const OUTPUT_VIEWBOX = { width: 300, height: 340 };
const TRACE_WIDTH = 18;
const ENDPOINT_INSET = 14;

function parseTranslate(transform) {
  const match = transform.match(/translate\(([-\d.]+)\s+([-\d.]+)\)/);
  return { x: match ? Number(match[1]) : 0, y: match ? Number(match[2]) : 0 };
}

function makeGlyphLayout(path, sourceTransform) {
  const bbox = path.getBBox();
  const translation = parseTranslate(sourceTransform);
  const x = bbox.x + translation.x;
  const y = bbox.y + translation.y;
  const width = Math.max(1, bbox.width);
  const height = Math.max(1, bbox.height);
  const scale = Math.min(
    (OUTPUT_VIEWBOX.height * 0.64) / height,
    (OUTPUT_VIEWBOX.width * 0.76) / width,
  );
  const centerX = x + width / 2;
  const centerY = y + height / 2;
  return {
    scale,
    transform: `translate(${OUTPUT_VIEWBOX.width / 2} ${OUTPUT_VIEWBOX.height / 2}) scale(${scale}) translate(${-centerX} ${-centerY})`,
  };
}

export default function AnimatedCursiveLetter({ letter = "R", progress = 0, hasPlayed = false }) {
  const { d: glyphD, error, transform } = usePlaywriteGlyph(letter, 128);
  const [centerD, setCenterD] = useState("");
  const [totalLength, setTotalLength] = useState(0);
  const [layoutTransform, setLayoutTransform] = useState("translate(150 170) scale(1) translate(-150 -110)");
  const traceRef = useRef(null);
  const ghostRef = useRef(null);
  const dotRef = useRef(null);
  const clipId = `glyph-clip-${useId().replace(/:/g, "")}`;
  const reveal = hasPlayed ? Math.max(0, Math.min(1, progress)) : 0;

  useEffect(() => {
    let cancelled = false;
    setCenterD("");
    if (!glyphD) return undefined;
    const frame = requestAnimationFrame(() => {
      const derived = computeMedialPath(glyphD, transform, BASE_VIEWBOX, { size: 400, penStart: "left" });
      if (!cancelled) setCenterD(derived || "M 20 110 C 100 110 200 110 280 110");
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [glyphD, transform]);

  useLayoutEffect(() => {
    if (!ghostRef.current || !glyphD) return;
    const frame = requestAnimationFrame(() => {
      const layout = makeGlyphLayout(ghostRef.current, transform);
      setLayoutTransform(layout.transform);
    });
    return () => cancelAnimationFrame(frame);
  }, [glyphD, transform, letter]);

  useLayoutEffect(() => {
    if (!traceRef.current || !centerD) return;
    setTotalLength(traceRef.current.getTotalLength());
  }, [centerD, layoutTransform]);

  useLayoutEffect(() => {
    if (!traceRef.current || !dotRef.current || totalLength <= ENDPOINT_INSET * 2) return;
    const visibleLength = totalLength - ENDPOINT_INSET * 2;
    const point = traceRef.current.getPointAtLength(ENDPOINT_INSET + reveal * visibleLength);
    dotRef.current.setAttribute("cx", `${point.x}`);
    dotRef.current.setAttribute("cy", `${point.y}`);
    dotRef.current.style.opacity = "1";
  }, [reveal, totalLength, layoutTransform]);

  if (error) return <div role="alert" style={{ padding: 20, color: "#9f1239" }}>Playwrite glyph unavailable: {error}</div>;

  const visibleLength = Math.max(0, totalLength - ENDPOINT_INSET * 2);
  const dashOffset = totalLength ? totalLength - (ENDPOINT_INSET + reveal * visibleLength) : 0;

  return (
    <div style={{ width: "100%", minHeight: 340, aspectRatio: "4 / 3" }} aria-label={`Animated Cursive glyph for ${letter}`}>
      <svg viewBox="0 0 300 340" preserveAspectRatio="none" style={{ width: "100%", height: "100%", minHeight: 340, display: "block" }}>
        <defs>
          <clipPath id={clipId} clipPathUnits="userSpaceOnUse">
            <g transform={layoutTransform}>
              <g transform={transform}>
                <path d={glyphD} />
              </g>
            </g>
          </clipPath>
        </defs>
        <line x1="24" y1="102" x2="276" y2="102" stroke="#F9A8A8" strokeWidth="1" strokeDasharray="6 6" />
        <line x1="24" y1="238" x2="276" y2="238" stroke="#93C5FD" strokeWidth="1" strokeDasharray="6 6" />
        <g transform={layoutTransform}>
          <g transform={transform}>
            <path ref={ghostRef} data-glyph-ghost d={glyphD} fill="#E5E7EB" stroke="none" />
          </g>
          <g transform={transform}>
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
        </g>
      </svg>
    </div>
  );
}
