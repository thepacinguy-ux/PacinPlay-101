import { useEffect, useState, type ReactNode } from "react";

type LazyModuleThumbnailProps = {
  source?: string;
  alt: string;
  fallback: ReactNode;
  className?: string;
};

/**
 * Public shell artwork must be visible immediately on Dashboard and Favorites.
 * Storage-backed assets are already served from public /manus-storage paths, so
 * eager loading is more reliable here than hiding the image behind an
 * IntersectionObserver/onLoad gate on phone-sized deployments.
 */
export default function LazyModuleThumbnail({
  source,
  alt,
  fallback,
  className = "",
}: LazyModuleThumbnailProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [source]);

  return (
    <span
      className={`lazy-module-thumbnail${className ? ` ${className}` : ""}`}
      aria-label={alt}
    >
      {source && !failed ? (
        <img
          src={source}
          alt={alt}
          loading="eager"
          decoding="async"
          fetchPriority="high"
          onError={() => setFailed(true)}
        />
      ) : null}
      {(!source || failed) && <span className="lazy-module-thumbnail-fallback">{fallback}</span>}
    </span>
  );
}
