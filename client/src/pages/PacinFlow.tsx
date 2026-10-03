import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { useLocation } from "wouter";
import { PACINFLOW_LOGO } from "@/const";
import { useSound } from "@/contexts/SoundContext";

type FlowMode = "breath" | "task" | "yoga";
type Tier = "free" | "silver" | "gold";
type BreathPhase = "in" | "hold" | "out";

const MODES: FlowMode[] = ["breath", "task", "yoga"];
const phaseDuration: Record<BreathPhase, number> = { in: 4000, hold: 7000, out: 8000 };
const phaseOrder: BreathPhase[] = ["in", "hold", "out"];

const canAccess = (tier: Tier, mode: FlowMode) => mode === "breath" || tier === "gold" || (tier === "silver" && mode === "task");
const formatTime = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

export default function PacinFlow() {
  const userTier: Tier = "free";
  const [, navigate] = useLocation();
  const { soundEnabled } = useSound();
  const [mode, setMode] = useState<FlowMode>("breath");
  const [isActive, setIsActive] = useState(false);
  const [timer, setTimer] = useState(0);
  const [breathPhase, setBreathPhase] = useState<BreathPhase>("in");
  const [isCleansing, setIsCleansing] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const cleanseTimeoutRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (cleanseTimeoutRef.current) window.clearTimeout(cleanseTimeoutRef.current);
    void audioContextRef.current?.close();
  }, []);

  useEffect(() => {
    setTimer(0);
    setIsActive(false);
    setBreathPhase("in");
  }, [mode]);

  useEffect(() => {
    if (!isActive || mode !== "breath") return;
    const timeout = window.setTimeout(() => {
      const nextIndex = (phaseOrder.indexOf(breathPhase) + 1) % phaseOrder.length;
      setBreathPhase(phaseOrder[nextIndex]);
      setTimer((current) => current + 1);
    }, phaseDuration[breathPhase]);
    return () => window.clearTimeout(timeout);
  }, [breathPhase, isActive, mode]);

  useEffect(() => {
    if (!isActive || (mode !== "task" && mode !== "yoga")) return;
    const interval = window.setInterval(() => setTimer((current) => current + 1), 1000);
    return () => window.clearInterval(interval);
  }, [isActive, mode]);

  const triggerMindCleanse = () => {
    if (isCleansing || !soundEnabled || typeof window === "undefined") return;
    const AudioContextConstructor = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextConstructor) return;
    setIsCleansing(true);
    const context = audioContextRef.current && audioContextRef.current.state !== "closed" ? audioContextRef.current : new AudioContextConstructor();
    audioContextRef.current = context;
    void context.resume();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const start = context.currentTime;
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(528, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.15, start + 1.5);
    gain.gain.setValueAtTime(0.15, start + 3.5);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 5);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + 5);
    cleanseTimeoutRef.current = window.setTimeout(() => setIsCleansing(false), 5000);
  };

  const reset = () => { setTimer(0); setIsActive(false); setBreathPhase("in"); };
  const toggleMode = (nextMode: FlowMode) => { if (canAccess(userTier, nextMode)) setMode(nextMode); };
  const display = mode === "breath" ? `${breathPhase.toUpperCase()} · ${Math.floor(timer / 3)} CYCLES` : `${mode === "task" ? "FOCUS" : "ISLAND STRETCH"} · ${formatTime(timer)}`;

  return <main className="min-h-screen bg-slate-950 px-4 py-8 text-white">
    <div className="mx-auto w-full max-w-xl">
      <button type="button" className="mb-4 inline-flex items-center gap-2 rounded-full border border-orange-400/50 px-4 py-2 text-sm text-orange-200" onClick={() => navigate("/")}><ArrowLeft size={15} /> Hub</button>
      <section className="rounded-[24px] border-2 border-orange-400 bg-slate-950 p-5 shadow-[0_20px_80px_rgba(245,158,11,0.12)] sm:p-6">
        <header className="mb-5 flex items-center gap-3">
          <img src={PACINFLOW_LOGO} alt="PacinGuy Productions- PcinGame Universe" className="h-14 w-14 rounded-2xl object-cover" />
          <div><h1 className="text-xl font-black text-orange-400">PacinFlow</h1><p className="text-xs tracking-widest text-slate-400">WELLNESS · FLOW STATE · MODULE</p></div>
          <span className="ml-auto rounded-full bg-orange-400 px-2 py-1 text-[10px] font-bold text-slate-950">{userTier.toUpperCase()}</span>
        </header>
        <div className="mb-6 grid grid-cols-3 gap-2" aria-label="Flow mode selector">
          {MODES.map((candidate) => <button key={candidate} type="button" disabled={!canAccess(userTier, candidate)} onClick={() => toggleMode(candidate)} className={`rounded-full py-2 text-xs font-bold uppercase transition ${mode === candidate ? "bg-orange-400 text-slate-950" : "bg-white/10 text-white/70"} ${!canAccess(userTier, candidate) ? "cursor-not-allowed opacity-30" : "hover:bg-white/20"}`}>{candidate}{!canAccess(userTier, candidate) && " · LOCKED"}</button>)}
        </div>
        <div className="relative flex h-64 flex-col items-center justify-center overflow-hidden rounded-2xl border border-orange-400/40 bg-slate-900">
          <div className={`absolute inset-0 bg-orange-400 transition-opacity duration-[2500ms] ${isCleansing ? "opacity-20" : "opacity-0"}`} />
          <div className={`absolute h-40 w-40 rounded-full border-2 border-dashed border-orange-400 transition-all duration-1000 ${isActive ? "animate-spin opacity-100" : "opacity-40"} ${isCleansing ? "scale-110 border-4 shadow-[0_0_50px_rgba(245,158,11,0.8)]" : ""}`} style={{ animationDuration: isCleansing ? "3s" : "8s" }} />
          <div className={`relative z-10 flex h-28 w-28 items-center justify-center rounded-full bg-white text-5xl text-slate-950 transition-transform ${mode === "breath" && breathPhase === "in" ? "scale-125 duration-[4000ms]" : mode === "breath" && breathPhase === "out" ? "scale-75 duration-[8000ms]" : "scale-100 duration-1000"}`}>👻</div>
          <div className="absolute bottom-5 z-10 text-xs font-bold tracking-widest text-orange-300">{display}</div>
        </div>
        <div className="mt-6 flex gap-2">
          <button type="button" onClick={() => setIsActive((active) => !active)} className="flex flex-1 items-center justify-center gap-2 rounded-full bg-orange-400 py-3 font-black uppercase tracking-wide text-slate-950 transition hover:brightness-110 active:scale-95">{isActive ? <Pause size={16} /> : <Play size={16} />}{isActive ? "Pause Flow" : `Start ${mode} Flow`}</button>
          <button type="button" onClick={reset} className="rounded-full border border-orange-400 px-4 text-orange-300" aria-label="Reset flow"><RotateCcw size={16} /></button>
          <button type="button" onClick={triggerMindCleanse} disabled={isCleansing || !soundEnabled} className={`rounded-full border-2 border-orange-400 px-3 text-xs font-bold uppercase transition ${isCleansing ? "animate-pulse bg-orange-400 text-slate-950" : "text-orange-300 hover:bg-orange-400/10"}`} title={!soundEnabled ? "Enable sound to use Mind Cleanse" : "Play a five-second ambient tone"}>{isCleansing ? "Cleansing" : "Cleanse"}</button>
        </div>
        <p className="mt-4 text-center text-[10px] text-slate-400">Pairs with PacinPatch for micro relief and PacinPulse for macro reports. Audio is optional and can be muted globally.</p>
        <div className="mt-4 flex items-center justify-between rounded-xl border border-white/10 px-3 py-2 text-xs text-slate-400"><span>{soundEnabled ? <Volume2 className="mr-1 inline" size={13} /> : <VolumeX className="mr-1 inline" size={13} />} Global sound {soundEnabled ? "enabled" : "muted"}</span><span>Timer: {formatTime(timer)}</span></div>
      </section>
    </div>
  </main>;
}

export const PacinFlowConfig = { id: "pacinFlow", name: "PacinFlow", sector: "Life & Wellness", description: "Breath, task, and yoga flow protocols with optional Mind Cleanse audio", icon: PACINFLOW_LOGO, tier: { free: ["breath", "cleanse"], silver: ["breath", "task", "cleanse"], gold: ["breath", "task", "yoga", "reports", "cleanse"] }, pairsWith: ["pacinPatch", "pacinPulse"] } as const;
