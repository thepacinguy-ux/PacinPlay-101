export const HOCKEY_DOCK_STORAGE_KEY = "pacinplay:hockey:operator-dock";
export const HOCKEY_DOCK_SIZE = { width: 270, height: 58 } as const;

export type DockPosition = { x: number; y: number };

export function clampHockeyDockPosition(position: DockPosition, viewport: { width: number; height: number }): DockPosition {
  const maxX = Math.max(8, viewport.width - HOCKEY_DOCK_SIZE.width - 8);
  const maxY = Math.max(8, viewport.height - HOCKEY_DOCK_SIZE.height - 8);
  return {
    x: Math.min(Math.max(8, position.x), maxX),
    y: Math.min(Math.max(8, position.y), maxY),
  };
}

export function getDefaultHockeyDockPosition(viewport: { width: number; height: number }): DockPosition {
  return clampHockeyDockPosition({ x: viewport.width - HOCKEY_DOCK_SIZE.width - 16, y: 132 }, viewport);
}
