import { useState } from "react";

type LazyModuleThumbnailProps = {
  source: string;
  alt: string;
  className?: string;
};

/**
 * Shared artwork thumbnail for Dashboard, Library, and Favorites.
 * It never renders text, emoji, or a placeholder inside the image box.
 */
export default function LazyModuleThumbnail({
  source,
  alt,
  className = "",
}: LazyModuleThumbnailProps) {
  const [failed, setFailed] = useState(false);

  return (
    <span
      className={`lazy-module-thumbnail${className ? ` ${className}` : ""}`}
      aria-label={alt}
      style={{
        width: "64px",
        height: "64px",
        borderRadius: "12px",
        overflow: "hidden",
        flexShrink: 0,
        display: "block",
        background: "#071426",
      }}
    >
      {!failed && source ? (
        <img
          src={source}
          alt={alt}
          loading="lazy"
          decoding="async"
          fetchPriority="low"
          onError={() => setFailed(true)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
          }}
        />
      ) : null}
    </span>
  );
}
