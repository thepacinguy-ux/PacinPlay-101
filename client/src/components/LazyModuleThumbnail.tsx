import { useEffect, useRef, useState, type ReactNode } from "react";

type LazyModuleThumbnailProps = {
  source?: string;
  alt: string;
  fallback: ReactNode;
  className?: string;
};

/**
 * Keep the card responsive by requesting artwork only near the viewport. The
 * fallback remains visible while an asset is deferred or unavailable, so lazy
 * loading never produces an empty card box.
 */
export default function LazyModuleThumbnail({
  source,
  alt,
  fallback,
  className = "",
}: LazyModuleThumbnailProps) {
  const containerRef = useRef<HTMLSpanElement>(null);
  const [nearViewport, setNearViewport] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!source) return;
    const element = containerRef.current;
    if (!element) return;
    if (!("IntersectionObserver" in window)) {
      setNearViewport(true);
      return;
    }
    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          setNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: "240px 0px" }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [source]);

  useEffect(() => {
    setNearViewport(false);
    setFailed(false);
  }, [source]);

  return (
    <span
      ref={containerRef}
      className={`lazy-module-thumbnail${className ? ` ${className}` : ""}`}
      aria-label={alt}
    >
      {source && nearViewport && !failed ? (
        <img
          src={source}
          alt={alt}
          loading="lazy"
          decoding="async"
          fetchPriority="low"
          onError={() => setFailed(true)}
        />
      ) : null}
      {(!source || !nearViewport || failed) && <span className="lazy-module-thumbnail-fallback">{fallback}</span>}
    </span>
  );
}
