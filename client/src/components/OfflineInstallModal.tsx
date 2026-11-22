import { Download, ShieldCheck, Smartphone, Globe, X } from "lucide-react";
import { playEcosystemSound, triggerHapticFeedback } from "@shared/leaderboardAndFeedback";

export const PACINGUY_UNIVERSE_PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.pacinguy.pacinplay";

type Props = {
  onClose: () => void;
};

export default function OfflineInstallModal({ onClose }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="bg-neutral-900 border-2 border-orange-500 rounded-xl max-w-md w-full p-6 text-white shadow-2xl relative">
        <button
          type="button"
          onClick={() => { playEcosystemSound("click"); triggerHapticFeedback("light"); onClose(); }}
          className="absolute top-4 right-4 text-neutral-400 hover:text-white p-1 rounded-lg"
          aria-label="Close modal"
        >
          <X size={20} />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 bg-orange-500/20 border border-orange-500 rounded-lg text-orange-400">
            <Download size={22} />
          </div>
          <div>
            <h2 className="text-lg font-black uppercase tracking-wide">Download for Device</h2>
            <p className="text-xs text-neutral-400">PacinPlay Offline PWA Installation</p>
          </div>
        </div>

        <div className="space-y-4 text-sm text-neutral-300">
          <div className="p-3 bg-neutral-800/80 rounded-lg border border-neutral-700 space-y-2">
            <div className="flex items-center gap-2 font-bold text-orange-400 text-xs uppercase tracking-wider">
              <ShieldCheck size={15} /> Zero-Network Offline Operation
            </div>
            <p className="text-xs leading-relaxed text-neutral-300">
              The service worker caches all static module assets locally. Once opened online once, PacinPlay runs fully in airplane mode.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-xs uppercase text-neutral-400 tracking-wider flex items-center gap-1.5">
              <Smartphone size={14} /> How to Install on Mobile / Desktop:
            </h4>
            <ol className="list-decimal list-inside space-y-1.5 text-xs text-neutral-300">
              <li>Open this app in <b>Google Chrome</b> or <b>Apple Safari</b>.</li>
              <li>Tap the browser menu (three dots) or Share button.</li>
              <li>Select <b>"Install App"</b> or <b>"Add to Home Screen"</b>.</li>
              <li>Launch PacinPlay directly from your device home screen as a standalone app!</li>
            </ol>
          </div>

          <div className="pt-2">
            <a
              href={PACINGUY_UNIVERSE_PLAY_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => { playEcosystemSound("success"); triggerHapticFeedback("success"); }}
              className="mb-2 flex w-full items-center justify-center gap-2 rounded-lg border-2 border-[#2DD4CF] bg-[#132a4a] px-3 py-2.5 text-xs font-black uppercase tracking-wider text-[#2DD4CF] shadow-md transition hover:bg-[#1d3d66]"
            >
              <Smartphone size={15} /> Get Android App from Google Play
            </a>
            <button
              type="button"
              onClick={() => {
                playEcosystemSound("success");
                triggerHapticFeedback("success");
                alert("PacinPlay PWA cache active. You can add this page to your home screen via browser options.");
                onClose();
              }}
              className="w-full py-2.5 bg-orange-500 hover:bg-orange-600 text-black font-black uppercase tracking-wider rounded-lg text-xs shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Globe size={15} /> Confirm Offline Cache Ready
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
