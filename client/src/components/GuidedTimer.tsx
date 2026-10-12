import { useEffect, useRef, useState } from "react";
import { PacinTrackStore } from "@/lib/pacinTrackStore";
import type { SessionPreset } from "@/lib/photobiomodulationLibrary";

export function GuidedTimer({ preset, onComplete }: { preset: SessionPreset; onComplete?: () => void }) {
  const [remaining, setRemaining] = useState(preset.durationSec);
  const [isActive, setIsActive] = useState(false);
  const [operatorNotes, setOperatorNotes] = useState("");
  const [audioEnabled, setAudioEnabled] = useState(true);
  const audioCtx = useRef<AudioContext | null>(null);
  const intervalRef = useRef<number | null>(null);
  const completedSecRef = useRef(0);

  useEffect(() => {
    setRemaining(preset.durationSec);
    setIsActive(false);
    completedSecRef.current = 0;
  }, [preset]);

  const playCue = (frequency: number, duration: number) => {
    if (!audioEnabled || typeof window === "undefined") return;
    const AudioContextCtor = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) return;
    audioCtx.current ??= new AudioContextCtor();
    const context = audioCtx.current;
    void context.resume();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.frequency.value = frequency;
    oscillator.connect(gain);
    gain.connect(context.destination);
    gain.gain.setValueAtTime(0.08, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, context.currentTime + duration);
    oscillator.start();
    oscillator.stop(context.currentTime + duration);
  };

  useEffect(() => {
    if (!isActive) return;
    intervalRef.current = window.setInterval(() => {
      setRemaining((current) => {
        if (current <= 1) {
          if (intervalRef.current !== null) window.clearInterval(intervalRef.current);
          const completedSec = completedSecRef.current + 1;
          PacinTrackStore.save({ id: `pbm_${Date.now()}`, timestamp: Date.now(), presetId: preset.id, wavelength: preset.wavelength, mode: preset.mode, intensity: preset.intensity, durationSec: preset.durationSec, completedSec, completionRate: 100, operatorNotes, completed: true });
          playCue(880, 0.45);
          window.setTimeout(() => playCue(1320, 0.65), 300);
          setIsActive(false);
          onComplete?.();
          return 0;
        }
        completedSecRef.current += 1;
        if (preset.pulseHz > 0) {
          const cycle = 1 / preset.pulseHz;
          const position = completedSecRef.current % cycle;
          if (position < 0.2) playCue(440, 0.18);
          if (Math.abs(position - cycle / 2) < 0.2) playCue(330, 0.18);
        }
        return current - 1;
      });
    }, 1000);
    return () => { if (intervalRef.current !== null) window.clearInterval(intervalRef.current); };
  }, [isActive, onComplete, operatorNotes, preset]);

  const progress = ((preset.durationSec - remaining) / preset.durationSec) * 100;
  const reset = () => { setIsActive(false); setRemaining(preset.durationSec); completedSecRef.current = 0; };

  return <section className="rounded-2xl border border-red-900/50 bg-black p-4 sm:p-5">
    <div className="mb-3 flex items-start justify-between gap-3"><div><h3 className="font-bold text-red-300">{preset.label}</h3><p className="mt-1 text-[10px] text-white/45">{preset.description} · {preset.wavelength}nm</p></div><label className="flex items-center gap-2 text-[10px] text-white/60"><input type="checkbox" checked={audioEnabled} onChange={(event) => setAudioEnabled(event.target.checked)} /> Audio cues</label></div>
    <div className="mb-4 h-2 w-full rounded-full bg-white/10"><div className="h-2 rounded-full bg-red-500 transition-all" style={{ width: `${progress}%` }} /></div>
    <div className="mb-4 text-center font-mono text-4xl text-white">{String(Math.floor(remaining / 60)).padStart(2, "0")}:{String(remaining % 60).padStart(2, "0")}</div>
    <div className="mb-4 flex gap-2"><button type="button" onClick={() => setIsActive((active) => !active)} className={`flex-1 rounded-xl py-3 font-bold text-white ${isActive ? "bg-yellow-600" : "bg-red-600"}`}>{isActive ? "PAUSE" : remaining === preset.durationSec ? "START RECHARGE" : "RESUME"}</button><button type="button" onClick={reset} className="rounded-xl bg-white/10 px-4 py-3 text-white">Reset</button></div>
    <textarea value={operatorNotes} onChange={(event) => setOperatorNotes(event.target.value)} placeholder="Operator session notes (eye feel, focus, mood)…" className="w-full rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-white placeholder:text-white/30" rows={2} />
    <p className="mt-2 text-[10px] text-white/40">Visual guide only · not a medical device · stop if uncomfortable · follow professional guidance.</p>
  </section>;
}
