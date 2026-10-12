import { useEffect, useRef, useState } from "react";

type RedBoxModule = "flow" | "breathe" | "patch" | "pulse";

type RedBoxCompanionProps = {
  module: RedBoxModule;
  audioActiveParent?: boolean;
  onAudioStateChange?: (active: boolean) => void;
};

/**
 * Shared visual-only 670nm companion for the Life & Wellness modules.
 * It stays local-first and never presents itself as medical treatment.
 */
export default function RedBoxCompanion({ module, audioActiveParent, onAudioStateChange }: RedBoxCompanionProps) {
  const [collapsed, setCollapsed] = useState(true);
  const [full, setFull] = useState(false);
  const [red, setRed] = useState(false);
  const [intensity, setIntensity] = useState<1 | 2 | 3>(2);
  const [duration, setDuration] = useState(180);
  const [remaining, setRemaining] = useState(180);
  const [run, setRun] = useState(false);
  const [audioOn, setAudioOn] = useState(true);
  const [pace, setPace] = useState(4);
  const [distanceConfirmed, setDistanceConfirmed] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const intervalRef = useRef<number | null>(null);
  const completedRef = useRef(0);
  const isPulse = module === "pulse";
  const isLocked = isPulse && Boolean(audioActiveParent || (run && audioOn));

  const tone = (frequency: number, seconds: number) => {
    if (!audioOn || typeof window === "undefined") return;
    const AudioContextCtor = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) return;
    if (!audioContextRef.current) audioContextRef.current = new AudioContextCtor();
    const context = audioContextRef.current;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.frequency.value = frequency;
    oscillator.connect(gain);
    gain.connect(context.destination);
    gain.gain.setValueAtTime(0.15, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, context.currentTime + seconds);
    oscillator.start();
    oscillator.stop(context.currentTime + seconds);
  };

  const saveSession = () => {
    try {
      const existing = JSON.parse(localStorage.getItem("pacin_redbox_history") || "[]") as unknown[];
      const record = {
        id: Date.now(),
        module,
        wavelength: 670,
        intensity,
        duration,
        completed: completedRef.current,
        timestamp: Date.now(),
      };
      localStorage.setItem("pacin_redbox_history", JSON.stringify([record, ...existing].slice(0, 100)));
      window.dispatchEvent(new CustomEvent("pacin-redbox-session-complete", { detail: record }));
    } catch {
      // The visual session remains available if local storage is unavailable.
    }
  };

  useEffect(() => {
    onAudioStateChange?.(run && audioOn);
  }, [audioOn, onAudioStateChange, run]);

  useEffect(() => {
    if (!run) return;
    intervalRef.current = window.setInterval(() => {
      setRemaining((current) => {
        if (current <= 1) {
          if (intervalRef.current !== null) window.clearInterval(intervalRef.current);
          intervalRef.current = null;
          tone(880, 0.8);
          setRun(false);
          saveSession();
          return 0;
        }
        completedRef.current += 1;
        const position = completedRef.current % pace;
        if (position === 1) tone(440, 0.25);
        if (position === Math.floor(pace / 2)) tone(330, 0.25);
        return current - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current !== null) window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    };
  }, [pace, run]);

  useEffect(() => () => {
    if (intervalRef.current !== null) window.clearInterval(intervalRef.current);
    audioContextRef.current?.close().catch(() => undefined);
  }, []);

  const scale = intensity === 1 ? "scale-90" : intensity === 2 ? "scale-110" : "scale-[1.35]";
  const power = intensity === 1 ? "10 mW/cm²" : intensity === 2 ? "25 mW/cm²" : "50 mW/cm²";
  const startOrPause = () => {
    if (!run) {
      completedRef.current = 0;
      setRemaining(duration);
    }
    setRun((current) => !current);
  };

  return (
    <>
      <div className={`fixed bottom-0 left-0 right-0 z-[60] flex items-center justify-between border-t p-3 ${red ? "border-red-600 bg-[#1A0000]" : "border-[#143D2E] bg-[#0B1E16]"}`}>
        <div className="flex items-center gap-2">
          <div className={`h-3 w-3 rounded-full ${red ? "animate-pulse bg-red-500 shadow-[0_0_10px_red]" : "bg-gray-600"}`} />
          <span className="text-xs font-bold text-white">RED BOX · {module.toUpperCase()} · 670nm {isLocked ? "🔒" : ""}</span>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => setCollapsed((value) => !value)} className="rounded-full bg-white/10 px-3 py-1 text-[10px] text-white">{collapsed ? "EXPAND" : "MINIMIZE"}</button>
          <button type="button" onClick={() => setFull(true)} className="rounded-full bg-red-600 px-3 py-1 text-[10px] text-white">FULL</button>
        </div>
      </div>

      {!collapsed && !full && (
        <div className="fixed bottom-[52px] left-0 right-0 z-[59] max-h-[65vh] space-y-3 overflow-auto border-t border-red-900/30 bg-black/95 p-3">
          <div className="rounded-xl border border-red-600 bg-red-950/40 p-2 text-[10px] text-red-200">
            <b>CAUTIONS · VISUAL ONLY, NOT MEDICAL</b><br />
            20–30cm distance · 3–6min max · dim room at 30% brightness · eyes-closed optional · stop for discomfort or unusual symptoms.
            <label className="mt-2 flex gap-2"><input type="checkbox" checked={distanceConfirmed} onChange={(event) => setDistanceConfirmed(event.target.checked)} /> I keep 20–30cm distance</label>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl bg-white/5 p-2"><div className="text-[9px] text-white/50">INTENSITY</div><div className="mt-1 flex gap-1">{[1, 2, 3].map((level) => <button type="button" key={level} onClick={() => !isLocked && setIntensity(level as 1 | 2 | 3)} className={`flex-1 rounded-lg py-2 text-xs font-bold ${intensity === level ? "bg-red-600 text-white" : "bg-white/10 text-white/60"}`}>{level}</button>)}</div><div className="mt-1 text-[9px] text-red-300">{power}</div></div>
            <div className="rounded-xl bg-white/5 p-2"><div className="text-[9px] text-white/50">DURATION</div><select value={duration} onChange={(event) => { const next = Number(event.target.value); setDuration(next); setRemaining(next); }} className="mt-1 w-full rounded-lg border border-white/10 bg-black p-2 text-[10px] text-white"><option value={60}>1m</option><option value={180}>3m</option><option value={360}>6m</option><option value={600}>10m</option></select></div>
            <div className="rounded-xl bg-white/5 p-2"><div className="text-[9px] text-white/50">BREATH {pace}s</div><select value={pace} onChange={(event) => setPace(Number(event.target.value))} className="mt-1 w-full rounded-lg border border-white/10 bg-black p-2 text-[10px] text-white"><option value={4}>4s</option><option value={6}>6s</option><option value={8}>8s</option></select></div>
          </div>
          <div className="flex gap-2">
            <button type="button" disabled={isLocked || !distanceConfirmed} onClick={() => setRed((value) => !value)} className={`flex-1 rounded-xl py-3 text-xs font-bold text-white disabled:opacity-30 ${red ? "bg-red-700" : "bg-red-600"}`}>{isLocked ? "LOCKED · AUDIO" : red ? "RED ON · TAP OFF" : "ACTIVATE RED"}</button>
            <button type="button" disabled={!distanceConfirmed} onClick={startOrPause} className={`flex-1 rounded-xl py-3 text-xs font-bold disabled:opacity-30 ${run ? "bg-yellow-600 text-white" : "bg-white text-black"}`}>{run ? "PAUSE" : `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, "0")} START`}</button>
          </div>
          {isPulse && <div className="text-[9px] text-white/30">PacinPulse: Red locks while audio is engaged to prevent overstimulation.</div>}
        </div>
      )}

      {full && (
        <div className="fixed inset-0 z-[100] flex flex-col bg-black">
          <div className="flex justify-between border-b border-red-900/30 p-3"><span className="text-xs font-bold text-red-400">FULLSCREEN · {power} · {module}</span><button type="button" onClick={() => setFull(false)} className="rounded-full bg-white/10 px-3 py-1 text-[10px] text-white">EXIT</button></div>
          <div className="relative flex flex-1 items-center justify-center">
            {red ? <><div className={`absolute h-[40vmin] w-[40vmin] rounded-full bg-[#CC0000] shadow-[0_0_120px_red] ${run ? "animate-pulse" : ""} ${scale}`} /><div className="relative text-center"><div className="font-mono text-5xl text-white">{String(Math.floor(remaining / 60)).padStart(2, "0")}:{String(remaining % 60).padStart(2, "0")}</div><div className="mt-2 text-xs text-red-300">{run ? (completedRef.current % pace < pace / 2 ? "INHALE" : "EXHALE") : "READY"} · {power}</div></div></> : <div className="text-xs text-white/30">Activate Red Box</div>}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-3"><div className="mb-3 h-1 w-full rounded-full bg-white/10"><div className="h-1 rounded-full bg-red-500" style={{ width: `${((duration - remaining) / duration) * 100}%` }} /></div><div className="flex gap-2"><button type="button" onClick={startOrPause} className={`flex-1 rounded-xl py-4 text-xs font-bold text-white ${run ? "bg-yellow-600" : "bg-red-600"}`}>{run ? "PAUSE" : "START"}</button><button type="button" onClick={() => setAudioOn((value) => !value)} className="rounded-xl bg-white/10 px-4 py-4 text-xs text-white">{audioOn ? "🔊" : "🔇"}</button><button type="button" disabled={isLocked} onClick={() => setRed((value) => !value)} className="rounded-xl bg-white/10 px-4 py-4 text-xs text-white disabled:opacity-20">RED</button></div></div>
          </div>
        </div>
      )}
    </>
  );
}
