import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Lock, Volume2, VolumeX } from "lucide-react";
import { useLocation } from "wouter";
import { PACINPULSE_LOGO } from "@/const";
import { useSound } from "@/contexts/SoundContext";

type FreqMode = "theta" | "alpha" | "beta";
type Tier = "free" | "silver" | "gold";

type FrequencyConfig = {
  id: FreqMode;
  name: string;
  hz: number;
  label: string;
  color: string;
  description: string;
  animation: string;
};

export const PACIN_PULSE_FREQUENCIES: Record<FreqMode, FrequencyConfig> = {
  theta: { id: "theta", name: "THETA", hz: 6, label: "Deep calm range", color: "text-indigo-300", description: "A slower resonance setting for quiet, low-stimulation sessions.", animation: "4s" },
  alpha: { id: "alpha", name: "ALPHA", hz: 10, label: "Mindful range", color: "text-emerald-300", description: "A balanced resonance setting for a calm, attentive pause.", animation: "2s" },
  beta: { id: "beta", name: "BETA", hz: 15, label: "Alert range", color: "text-rose-300", description: "A quicker resonance setting for an alert, deliberate reset.", animation: "1s" },
};

export const PACIN_PULSE_CONFIG = {
  id: "pacinPulse",
  name: "PacinPulse",
  sector: "Life & Wellness",
  description: "A visual and audio resonance pause with selectable carrier modulation.",
  icon: PACINPULSE_LOGO,
  tier: { free: ["alpha", "beta"], silver: ["theta"], gold: ["custom-carrier"] },
  pairsWith: ["pacinFlow"],
} as const;

export function pacinPulseCanAccess(mode: FreqMode, tier: Tier) {
  return mode !== "theta" || tier !== "free";
}

function supportsAudio() {
  return typeof window !== "undefined" && ("AudioContext" in window || "webkitAudioContext" in (window as Window & { webkitAudioContext?: unknown }));
}

function createAudioContext() {
  const AudioContextCtor = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  return AudioContextCtor ? new AudioContextCtor() : null;
}

export default function PacinPulse(_props: unknown) {
  const userTier: Tier = "free";
  const [, navigate] = useLocation();
  const { soundEnabled } = useSound();
  const [activeMode, setActiveMode] = useState<FreqMode>("alpha");
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioNotice, setAudioNotice] = useState("");
  const ctxRef = useRef<AudioContext | null>(null);
  const carrierRef = useRef<OscillatorNode | null>(null);
  const lfoRef = useRef<OscillatorNode | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const ampGainRef = useRef<GainNode | null>(null);
  const fadeTimerRef = useRef<number | null>(null);

  const config = PACIN_PULSE_FREQUENCIES[activeMode];
  const canAccess = (mode: FreqMode) => pacinPulseCanAccess(mode, userTier);
  const audioState = useMemo(() => supportsAudio(), []);

  useEffect(() => {
    if (!isPlaying || !soundEnabled) {
      const ctx = ctxRef.current;
      const master = masterGainRef.current;
      if (ctx && master && ctx.state !== "closed") {
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setTargetAtTime(0, ctx.currentTime, 0.35);
        if (fadeTimerRef.current) window.clearTimeout(fadeTimerRef.current);
        fadeTimerRef.current = window.setTimeout(() => { if (ctx.state === "running") void ctx.suspend(); }, 500);
      }
      if (isPlaying && !soundEnabled) setAudioNotice("Sound is off globally; the visual resonance remains active.");
      return;
    }

    if (!audioState) {
      setAudioNotice("This browser does not expose Web Audio; visual resonance remains available.");
      return;
    }

    if (!ctxRef.current || ctxRef.current.state === "closed") {
      const ctx = createAudioContext();
      if (!ctx) return;
      const master = ctx.createGain();
      const amp = ctx.createGain();
      const carrier = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoDepth = ctx.createGain();
      master.gain.value = 0;
      amp.gain.value = 0.55;
      carrier.type = "sine";
      carrier.frequency.value = 432;
      lfo.type = "sine";
      lfoDepth.gain.value = 0.42;
      carrier.connect(amp).connect(master).connect(ctx.destination);
      lfo.connect(lfoDepth).connect(amp.gain);
      carrier.start();
      lfo.start();
      ctxRef.current = ctx;
      carrierRef.current = carrier;
      lfoRef.current = lfo;
      masterGainRef.current = master;
      ampGainRef.current = amp;
    }

    const ctx = ctxRef.current;
    const lfo = lfoRef.current;
    const master = masterGainRef.current;
    if (ctx && lfo && master) {
      void ctx.resume();
      lfo.frequency.setTargetAtTime(config.hz, ctx.currentTime, 0.08);
      master.gain.setTargetAtTime(0.22, ctx.currentTime, 0.35);
      setAudioNotice("");
    }
  }, [activeMode, audioState, isPlaying, soundEnabled, config.hz]);

  useEffect(() => () => {
    if (fadeTimerRef.current) window.clearTimeout(fadeTimerRef.current);
    const ctx = ctxRef.current;
    if (ctx && ctx.state !== "closed") void ctx.close();
    carrierRef.current = null;
    lfoRef.current = null;
    masterGainRef.current = null;
    ampGainRef.current = null;
  }, []);

  const chooseMode = (mode: FreqMode) => {
    if (canAccess(mode)) {
      setActiveMode(mode);
      setAudioNotice("");
    } else {
      setAudioNotice("Theta is available on Silver and Gold tiers.");
    }
  };

  return <main className="min-h-screen bg-slate-950 px-3 py-6 text-white sm:px-5"><div className="mx-auto w-full max-w-3xl"><button type="button" onClick={() => navigate("/")} className="mb-4 inline-flex items-center gap-2 rounded-full border border-orange-400/60 px-4 py-2 text-sm text-orange-200"><ArrowLeft size={15} /> Hub</button><section className="overflow-hidden rounded-[26px] border-2 border-orange-400 bg-slate-950 p-4 shadow-[0_20px_80px_rgba(245,158,11,0.14)] sm:p-7"><header className="mb-6 flex items-center gap-3"><img src={PACINPULSE_LOGO} alt="PacinPulse" className="h-14 w-14 rounded-2xl object-cover" /><div><h1 className="text-xl font-black text-orange-400">PacinPulse</h1><p className="text-[10px] uppercase tracking-[0.22em] text-slate-400">Cognitive resonance · wellness pause</p></div><div className="ml-auto flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-[10px] uppercase text-slate-300">{soundEnabled ? <Volume2 size={13} /> : <VolumeX size={13} />} {soundEnabled ? "Sound on" : "Sound off"}</div></header><div className="relative mb-6 flex h-64 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-black/40"><div className="absolute h-44 w-44 rounded-full border-2 border-orange-400/20" style={{ animation: isPlaying ? `pulse ${config.animation} ease-in-out infinite` : "none" }} /><div className="absolute h-32 w-32 rounded-full border-4 border-orange-400/50" style={{ animation: isPlaying ? `pulse ${config.animation} ease-in-out infinite` : "none", animationDelay: "0.2s" }} /><div className={`relative z-10 flex h-20 w-20 items-center justify-center rounded-full bg-orange-400 text-3xl shadow-[0_0_35px_rgba(245,158,11,0.55)] transition-transform duration-700 ${isPlaying ? "scale-110" : "scale-100"}`}>👻</div><div className="absolute left-3 top-3 font-mono text-[10px] text-slate-400">CARRIER: 432 Hz<br />MODULATION: {config.hz}.0 Hz</div><div className="absolute bottom-3 text-xs font-bold tracking-[0.2em]"><span className={config.color}>{config.name} STATE</span></div></div><div className="mb-5 grid grid-cols-3 gap-2">{(Object.keys(PACIN_PULSE_FREQUENCIES) as FreqMode[]).map((mode) => { const item = PACIN_PULSE_FREQUENCIES[mode]; const locked = !canAccess(mode); return <button key={mode} type="button" onClick={() => chooseMode(mode)} className={`relative rounded-xl border py-3 transition ${activeMode === mode ? "border-orange-400 bg-white/10" : "border-white/10 bg-white/[0.02]"} ${locked ? "opacity-40" : ""}`}><span className="block text-sm font-black text-orange-300">{item.name}</span><span className="text-[10px] text-slate-400">{item.hz} Hz</span>{locked && <Lock size={12} className="absolute right-2 top-2" />}</button>; })}</div><div className="mb-5 min-h-12 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-center text-xs text-slate-300">{config.label}: {config.description}</div><button type="button" onClick={() => setIsPlaying((playing) => !playing)} className={`w-full rounded-full py-4 font-black uppercase tracking-[0.18em] transition active:scale-[0.98] ${isPlaying ? "border-2 border-orange-400 bg-transparent text-orange-300" : "bg-orange-400 text-slate-950 shadow-[0_0_20px_rgba(245,158,11,0.3)]"}`}>{isPlaying ? "Halt Resonance" : "Initiate Resonance"}</button><p className="mt-4 text-center text-[10px] text-slate-500">Audio is optional. Use a comfortable listening level and stop if the experience feels unpleasant.</p>{audioNotice && <p role="status" className="mt-3 rounded-lg border border-orange-400/30 bg-orange-950/20 px-3 py-2 text-center text-xs text-orange-200">{audioNotice}</p>}</section></div></main>;
}
