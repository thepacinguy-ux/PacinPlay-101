import { useEffect, useRef, useState, type ReactNode } from "react";

type LazyModuleThumbnailProps = {
  source?: string;
  alt: string;
  fallback: ReactNode;
  className?: string;
};

/**
 * Artwork is deliberately secondary to the module name. The wrapper owns the
 * fixed geometry, so artwork can arrive later without shifting or blocking UI.
 */
export default function LazyModuleThumbnail({
  source,
  alt,
  fallback,
  className = "",
}: LazyModuleThumbnailProps) {
  const containerRef = useRef<HTMLSpanElement>(null);
  const [nearViewport, setNearViewport] = useState(false);
  const [loaded, setLoaded] = useState(false);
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
      { rootMargin: "220px 0px" }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [source]);

  useEffect(() => {
    setLoaded(false);
    setFailed(false);
    setNearViewport(false);
  }, [source]);

  return (
    <span
      ref={containerRef}
      className={`lazy-module-thumbnail${loaded ? " is-loaded" : ""}${className ? ` ${className}` : ""}`}
      aria-label={alt}
    >
      {source && nearViewport && !failed ? (
        <img
          src={source}
          alt={alt}
          loading="lazy"
          decoding="async"
          fetchPriority="low"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      ) : null}
      {(!source || failed) && <span className="lazy-module-thumbnail-fallback">{fallback}</span>}
    </span>
  );
}
