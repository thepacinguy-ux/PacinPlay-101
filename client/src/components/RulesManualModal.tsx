import { X, BookOpen, Zap, Swords, MapPin, Grid3X3, Radar, CircleDot } from "lucide-react";

interface RulesManualModalProps {
  onClose: () => void;
}

export default function RulesManualModal({ onClose }: RulesManualModalProps) {
  return (
    <div className="hub-profile-overlay" role="dialog" aria-modal="true" aria-label="PacinPlay Rules Manual">
      <div className="hub-profile-card rules-manual-card">
        <div className="flex items-center justify-between pb-3 border-b border-neutral-200 mb-4">
          <div className="flex items-center gap-2 font-black text-lg">
            <BookOpen size={22} className="text-orange-600" />
            <span>PACINPLAY RULES MANUAL</span>
          </div>
          <button type="button" className="hub-profile-close" onClick={onClose} aria-label="Close manual">×</button>
        </div>

        <div className="rules-manual-scroll space-y-4 text-sm text-neutral-800">
          <div className="p-3 bg-neutral-50 border border-neutral-200 rounded-lg">
            <div className="flex items-center gap-2 font-bold text-orange-600 mb-1">
              <Zap size={16} /> PacinRally (Cognitive Pacing Drill)
            </div>
            <p className="text-xs text-neutral-600">
              Alternate counting 1, 2, 3 with Amaya across three modes (Exact match, One-ahead wraparound, or One-behind mirror). Dodge the saboteur trap (4) and survive progressive speed levels as Amaya’s response window accelerates.
            </p>
          </div>

          <div className="p-3 bg-neutral-50 border border-neutral-200 rounded-lg">
            <div className="flex items-center gap-2 font-bold text-blue-600 mb-1">
              <Swords size={16} /> PacinChess (WhatsApp Group-Chat Chess)
            </div>
            <p className="text-xs text-neutral-600">
              Play 64-square turn-based chess against 10 distinct Virtual Opponent practice opponents (ranging from Demmy to Apex Prime and Sovereign X). Select from 3 piece design styles, use up to 3 undo moves, and share match links directly via WhatsApp.
            </p>
          </div>

          <div className="p-3 bg-neutral-50 border border-neutral-200 rounded-lg">
            <div className="flex items-center gap-2 font-bold text-red-600 mb-1">
              <MapPin size={16} /> PacinPoly (GTA Edition · 40-Node Real Estate)
            </div>
            <p className="text-xs text-neutral-600">
              Navigate the Greater Toronto Area board using 8 sovereign hardware tokens. Deploy Solar Nodes, Master Command Centers, and collect Free Parking dividends at Node 20. Trade properties with Virtual Opponents and customize your player profile.
            </p>
          </div>

          <div className="p-3 bg-neutral-50 border border-neutral-200 rounded-lg">
            <div className="flex items-center gap-2 font-bold text-green-600 mb-1">
              <Grid3X3 size={16} /> PacinGrid (3×3 Tic Tac Toe)
            </div>
            <p className="text-xs text-neutral-600">
              Secure three aligned nodes on a 3×3 tactical grid against tiered opponents (Jalisa Gee, Demmy, or Tee).
            </p>
          </div>

          <div className="p-3 bg-neutral-50 border border-neutral-200 rounded-lg">
            <div className="flex items-center gap-2 font-bold text-orange-600 mb-1">
              <CircleDot size={16} /> PacinPoint (Gravitational 4-Point Hard-Lock)
            </div>
            <p className="text-xs text-neutral-600">
              Drop tokens into a 7×6 gravitational array to connect four in a row horizontally, vertically, or diagonally. Play solo against roster AIs or elite unbeatable profiles (Apex Prime, Sovereign X) with Battleship-style turn exchange and WhatsApp play.
            </p>
          </div>

          <div className="p-3 bg-neutral-50 border border-neutral-200 rounded-lg">
            <div className="flex items-center gap-2 font-bold text-purple-600 mb-1">
              <Radar size={16} /> PacinPerimeter (10×10 Fog of War)
            </div>
            <p className="text-xs text-neutral-600">
              Scan radar coordinates and eliminate hidden operational hardware across the perimeter grid.
            </p>
          </div>
        </div>

        <div className="mt-5 pt-3 border-t border-neutral-200 flex justify-end">
          <button type="button" className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded uppercase tracking-wider transition" onClick={onClose}>
            Got it, return to Hub
          </button>
        </div>
      </div>
    </div>
  );
}
