import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePlaywriteGlyph } from "../lib/playwriteGlyph";

export default function AnimatedCursiveLetter({ letter = "J", duration = 900, autoPlay = false }) {
  const { d, error } = usePlaywriteGlyph(letter, 128);
  const outlineRef = useRef(null);
  const penRef = useRef(null);
  const [length, setLength] = useState(0);
  const [progress, setProgress] = useState(autoPlay ? 0 : 1);
  const clipId = `playwrite-reveal-${letter.codePointAt(0) || 0}`;

  useLayoutEffect(() => {
    if (outlineRef.current) setLength(outlineRef.current.getTotalLength());
  }, [d]);

  useEffect(() => {
    if (!d) return undefined;
    let cancelled = false;
    let frame = 0;
    if (!autoPlay) {
      setProgress(1);
      if (penRef.current) penRef.current.style.opacity = "0";
      return undefined;
    }
    const startedAt = performance.now();
    setProgress(0);
    if (penRef.current) penRef.current.style.opacity = "1";
    const tick = now => {
      if (cancelled) return;
      const next = Math.min(1, (now - startedAt) / Math.max(120, duration));
      setProgress(next);
      if (outlineRef.current && penRef.current && length > 0) {
        const point = outlineRef.current.getPointAtLength(next * length);
        penRef.current.setAttribute("cx", `${point.x}`);
        penRef.current.setAttribute("cy", `${point.y}`);
      }
      if (next < 1) frame = requestAnimationFrame(tick);
      else if (penRef.current) penRef.current.style.opacity = "0";
    };
    frame = requestAnimationFrame(tick);
    return () => { cancelled = true; cancelAnimationFrame(frame); };
  }, [autoPlay, d, duration, length]);

  if (error) return <div role="alert" style={{ padding: 20, color: "#9f1239" }}>Playwrite glyph unavailable: {error}</div>;

  return (
    <div style={{ width: "100%" }} aria-label={`Animated Playwrite glyph for ${letter}`}>
      <svg viewBox="0 0 200 180" style={{ width: "100%", height: 210, display: "block", overflow: "visible" }}>
        <defs><clipPath id={clipId}><rect x="0" y="0" width={200 * progress} height="180" /></clipPath></defs>
        <line x1="0" y1="20" x2="200" y2="20" stroke="#F9A8A8" strokeWidth="1" strokeDasharray="6 6" />
        <line x1="0" y1="80" x2="200" y2="80" stroke="#93C5FD" strokeWidth="1" strokeDasharray="6 6" />
        <line x1="0" y1="140" x2="200" y2="140" stroke="#666" strokeWidth="1.5" />
        {d && <path d={d} fill="#D9D9D9" opacity="0.35" />}
        {d && <path d={d} fill="#111" clipPath={`url(#${clipId})`} />}
        {d && <path ref={outlineRef} d={d} fill="none" stroke="#111" strokeOpacity="0" />}
        <circle ref={penRef} data-pen r="4" fill="#FF6B00" stroke="#fff" strokeWidth="1.5" style={{ opacity: 0 }} />
      </svg>
    </div>
  );
}
