export type SafeRectFallback = { width?: number; height?: number; left?: number; top?: number };

/**
 * DOM measurements are inherently lifecycle-sensitive in interactive modules.
 * Return a small, usable fallback when a ref has detached between an event,
 * observer callback, or animation frame, rather than allowing a null dereference
 * to take down the application.
 */
export function getBoundingClientRectSafe(element: Element | null | undefined, fallback: SafeRectFallback = {}): DOMRect {
  const rect = element?.getBoundingClientRect();
  if (rect) return rect;
  const left = fallback.left ?? 0;
  const top = fallback.top ?? 0;
  const width = fallback.width ?? 1;
  const height = fallback.height ?? 1;
  return new DOMRect(left, top, width, height);
}
