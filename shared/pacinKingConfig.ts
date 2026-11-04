import { KING_BETTING, KING_RULES, KING_TABLE_MODES, type KingBettingId, type KingEnvironment, type KingRulesId, type KingTableMode } from "./pacinKing";
export { KING_BETTING, KING_RULES, KING_TABLE_MODES };
export const PACINKING_ENVIRONMENTS: Record<KingEnvironment, { label: string; felt: string; rail: string; card: string; chips: string; note: string }> = {
  casino: { label: "CASINO ROOM", felt: "#0B6E4F", rail: "#D4AF37", card: "RYGAN CLASSIC", chips: "CASINO CHIPS", note: "Professional training table · 5% simulated rake capped at 50 ⭐." },
  home: { label: "HOME GAME", felt: "#7C2D12", rail: "#F59E0B", card: "RYGAN GOLD", chips: "BOTTLE CAPS 🧢", note: "Host rules · pass the device · chips are points only." },
  garage: { label: "FILTHY GARAGE", felt: "#3F3F46", rail: "#A3A3A3", card: "MIDNIGHT DIRTY", chips: "WASHERS + RUST CAPS", note: "Tournament default · tough Virtual Opponents · bragging rights only." },
};
export type PacinKingConfig = { environment: KingEnvironment; rules: KingRulesId; betting: KingBettingId; tableMode: KingTableMode };
