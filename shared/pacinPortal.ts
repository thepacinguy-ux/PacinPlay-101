export type PacinPortalSubModule = {
  id: string;
  name: string;
  sector: "ARCADE";
  type: "momentum" | "time trial" | "drift";
  description: string;
};

export const PACIN_PORTAL_REGISTRY = {
  id: "portal",
  name: "PacinPortal",
  sector: "ARCADE" as const,
  tag: "Warp gate racer · 3 games in 1",
  description: "Arcade module with three momentum games: conserve velocity, chain gates, and drift through portals.",
  subModules: [
    { id: "portal_warp", name: "Portal Warp", sector: "ARCADE" as const, type: "momentum" as const, description: "Entry and exit conserve velocity; slingshot through gates and keep speed." },
    { id: "portal_loop", name: "Portal Loop", sector: "ARCADE" as const, type: "time trial" as const, description: "Chain gates without braking for clean-line bonuses and time-freeze gates." },
    { id: "portal_drift", name: "Portal Drift", sector: "ARCADE" as const, type: "drift" as const, description: "Drift through portals; angle in equals angle out, with grassy runoff if you miss." },
  ] satisfies PacinPortalSubModule[],
} as const;
