import { Trophy, X, Medal, Award } from "lucide-react";
import { getLeaderboardEntries, type LeaderboardEntry } from "@shared/leaderboardAndFeedback";

interface LeaderboardModalProps {
  onClose: () => void;
}

export default function LeaderboardModal({ onClose }: LeaderboardModalProps) {
  const entries = getLeaderboardEntries();

  return (
    <div className="hub-profile-overlay" role="dialog" aria-modal="true" aria-label="Ecosystem Leaderboard">
      <div className="hub-profile-card leaderboard-card">
        <div className="flex items-center justify-between pb-3 border-b border-neutral-200 mb-4">
          <div className="flex items-center gap-2 font-black text-lg">
            <Trophy size={22} className="text-amber-500" />
            <span>ECOSYSTEM LEADERBOARD</span>
          </div>
          <button type="button" className="hub-profile-close" onClick={onClose} aria-label="Close leaderboard">×</button>
        </div>

        {entries.length === 0 ? (
          <div className="text-center py-8 px-4 text-neutral-500">
            <Medal size={40} className="mx-auto text-neutral-300 mb-2" />
            <p className="font-bold text-sm text-neutral-800">No Ecosystem Scores Recorded Yet</p>
            <p className="text-xs text-neutral-500 mt-1">Play matches across PacinRally, PacinChess, PacinPoly, and PacinPoint to log your personal best achievements here.</p>
          </div>
        ) : (
          <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
            {entries.map((entry: LeaderboardEntry, idx: number) => (
              <div key={entry.id} className="flex items-center justify-between p-3 bg-neutral-50 border border-neutral-200 rounded-lg text-xs">
                <div className="flex items-center gap-3">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs ${idx === 0 ? "bg-amber-400 text-neutral-900" : idx === 1 ? "bg-slate-300 text-neutral-950" : idx === 2 ? "bg-amber-700 text-white" : "bg-neutral-200 text-neutral-700"}`}>
                    {idx + 1}
                  </span>
                  <div>
                    <div className="font-bold text-neutral-900">{entry.playerName}</div>
                    <div className="text-[10px] text-orange-600 uppercase tracking-wider">{entry.moduleName}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-black text-neutral-900">{entry.scoreLabel}</div>
                  <div className="text-[10px] text-neutral-400">{new Date(entry.timestamp).toLocaleDateString()}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-5 pt-3 border-t border-neutral-200 flex justify-between items-center text-xs">
          <span className="text-neutral-500">Local-first verifiable records</span>
          <button type="button" className="px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-white font-bold rounded uppercase tracking-wider transition" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
