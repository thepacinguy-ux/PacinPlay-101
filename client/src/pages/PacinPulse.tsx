import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Lock, Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { useLocation } from "wouter";
import { PACINPULSE_LOGO } from "@/const";
import { useSound } from "@/contexts/SoundContext";
import { GuidedTimer } from "@/components/GuidedTimer";
import { PacinTrackDashboard } from "@/components/PacinTrackDashboard";
import { PBM_LIBRARY, SESSION_PRESETS, type SessionPreset } from "@/lib/photobiomodulationLibrary";
import RedBoxCompanion from "@/components/RedBoxCompanion";

type FreqMode = "theta" | "alpha" | "beta";
type Tier = "free" | "silver" | "gold";
type PulseTimbre = "bowl" | "water" | "splash";
export type PulseSignature = { id: string; name: string; tagline: string; icon: string; duration: number; breath: string; impact: string; tier: Tier; theme: string };
export type PulseBreathPhase = { state: string; duration: number; scale: number };
type FrequencyConfig = { id: FreqMode; name: string; hz: number; carrier: number; wave: OscillatorType; timbre: PulseTimbre; filter: BiquadFilterType; cutoff: number; label: string; color: string; description: string; animation: string; instructions: string; breathPhase: PulseBreathPhase[] };

export const PACIN_PULSE_FREQUENCIES: Record<FreqMode, FrequencyConfig> = {
  theta: { id: "theta", name: "THETA", hz: 6, carrier: 216, wave: "sine", timbre: "bowl", filter: "lowpass", cutoff: 400, label: "Deep calm · singing bowl", color: "text-indigo-300", description: "A warm, low-stimulation singing-bowl resonance for deep calm and restorative processing.", animation: "4s", instructions: "SYSTEM GUIDANCE // CLOSE EYES // RELEASE JAW TENSION // BREATHE DEEPLY // ALLOW THOUGHTS TO DRIFT // ", breathPhase: [{ state: "INHALE", duration: 4000, scale: 1.5 }, { state: "HOLD", duration: 7000, scale: 1.5 }, { state: "EXHALE", duration: 8000, scale: 1 }, { state: "HOLD", duration: 1000, scale: 1 }] },
  alpha: { id: "alpha", name: "ALPHA", hz: 10, carrier: 432, wave: "triangle", timbre: "water", filter: "bandpass", cutoff: 800, label: "Mindful · water drift", color: "text-emerald-300", description: "A rounded, flowing water-tone resonance for relaxed focus and steady task execution.", animation: "2s", instructions: "SYSTEM GUIDANCE // MAINTAIN SOFT FOCUS // VISUALIZE THE TASK // CLEAR DISTRACTIONS // ", breathPhase: [{ state: "INHALE", duration: 4000, scale: 1.3 }, { state: "HOLD", duration: 4000, scale: 1.3 }, { state: "EXHALE", duration: 4000, scale: 1 }, { state: "HOLD", duration: 4000, scale: 1 }] },
  beta: { id: "beta", name: "BETA", hz: 18, carrier: 528, wave: "sawtooth", timbre: "splash", filter: "highpass", cutoff: 600, label: "Active · soft splash", color: "text-rose-300", description: "A bright but gentle splash-and-chime resonance for alertness and deliberate tactical execution.", animation: "1s", instructions: "SYSTEM GUIDANCE // ENGAGE COGNITIVE DRIVE // MAINTAIN SHARP POSTURE // SHARPEN AWARENESS // ", breathPhase: [{ state: "INHALE", duration: 2000, scale: 1.2 }, { state: "EXHALE", duration: 2000, scale: 1 }] },
};
export const PACIN_PULSE_RESONANCE = PACIN_PULSE_FREQUENCIES;
export const SIGNATURE_PULSES: PulseSignature[] = [
  { id: "pulse_ground", name: "GROUND", tagline: "Return to Base // Operator reset", icon: "🟤", duration: 420, breath: "Box: 4-4-4-4", impact: "Cuts mental carry-over from last client. Brings operator back to neutral.", tier: "gold", theme: "text-amber-700" },
  { id: "pulse_arrow", name: "ARROW", tagline: "Operator Focus // Pre-shoot lock-in", icon: "↗️", duration: 180, breath: "2-1-4 sharp inhale", impact: "Locked-in without jitter. Sharp framing, client direction, gear check.", tier: "gold", theme: "text-amber-400" },
  { id: "pulse_unwind", name: "UNWIND", tagline: "Post-Shift Drop // End of day off-switch", icon: "🌙", duration: 900, breath: "4-7-8 long exhale", impact: "Disconnect after long mileage/hours day. Prevents taking work home.", tier: "gold", theme: "text-indigo-300" },
  { id: "pulse_clear", name: "CLEAR", tagline: "Field Clarity // Decision clean-up", icon: "💎", duration: 300, breath: "Free — no guide, just listen", impact: "For noisy venues. Clears decision fatigue without sedating.", tier: "silver", theme: "text-slate-200" },
];
export const PacinPulseSignatures = SIGNATURE_PULSES;
export const PACIN_PULSE_PHOTOBIOMODULATION = {
  wavelength: "670 nm",
  title: "Deep Red Light · Mitochondrial Stimulation",
  still: "/manus-storage/102588_4c4ea7ba.jpg",
  explainer: "/manus-storage/102592_02c69495.jpg",
  videos: [
    { id: "sphere", label: "Glowing Red Sphere", src: "/manus-storage/102585_d80726d9.mp4" },
    { id: "pulse", label: "Deep Red Breathing Pulse", src: "/manus-storage/102584_6489f77b.mp4" },
  ],
} as const;

export const PACIN_PULSE_CONFIG = { id: "pacinPulse", name: "PacinPulse", sector: "Life & Wellness", description: "A visual and audio resonance pause with selectable carrier modulation.", icon: PACINPULSE_LOGO, tier: { free: ["alpha", "beta", "theta", "pulse_clear"], silver: ["pulse_clear"], gold: ["pulse_ground", "pulse_arrow", "pulse_unwind"] }, pairsWith: ["pacinFlow"] } as const;
export function pacinPulseCanAccess(_mode: FreqMode, _tier: Tier) { return true; }
export function formatPulseTime(seconds: number) { return `${Math.floor(seconds / 60)}:${String(Math.max(0, seconds % 60)).padStart(2, "0")}`; }

function createAudioContext() { const AudioContextCtor = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext; return AudioContextCtor ? new AudioContextCtor() : null; }
function createNoiseBuffer(ctx: AudioContext) { const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const output = buffer.getChannelData(0); for (let i = 0; i < output.length; i += 1) output[i] = Math.random() * 2 - 1; return buffer; }

type TrackLog = { id: string; date: string; bookingsClient: string; clientName: string; sessionType: string; status: string; mileage: number; travelTime: number; workHours: number; breakHours: number; notes: string; drawingDataUri?: string | null };
function logPulseSession(pulse: PulseSignature, seconds: number) { try { const stored = localStorage.getItem("pacintrack_data"); const logs: TrackLog[] = stored ? JSON.parse(stored) : []; const durationMinutes = Math.round(seconds / 60); const log: TrackLog = { id: `log_pulse_${Date.now()}`, date: new Date().toISOString().slice(0, 10), bookingsClient: "WELLNESS PROTOCOL", clientName: "Operator (Self)", sessionType: `PacinPulse — ${pulse.name}`, status: "Completed", mileage: 0, travelTime: 0, workHours: 0, breakHours: durationMinutes / 60, notes: `Wellness Minutes: ${durationMinutes}m.\nImpact: ${pulse.impact}` }; localStorage.setItem("pacintrack_data", JSON.stringify([...logs, log])); } catch { /* Local storage may be unavailable; the session still completes. */ } }

export default function PacinPulse() {
  const [, navigate] = useLocation();
  const { soundEnabled } = useSound();
  const [activeMode, setActiveMode] = useState<FreqMode>("alpha");
  const [activePulse, setActivePulse] = useState<PulseSignature | null>(null);
  const [intensity, setIntensity] = useState<1 | 2 | 3>(2);
  const [breathText, setBreathText] = useState("READY");
  const [breathScale, setBreathScale] = useState(1);
  const [view, setView] = useState<"dashboard" | "active">("dashboard");
  const [isPlaying, setIsPlaying] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [audioNotice, setAudioNotice] = useState("");
  const [savedPin, setSavedPin] = useState<string | null>(() => localStorage.getItem("pacintrack_pin"));
  const [pin, setPin] = useState("");
  const [locked, setLocked] = useState(() => Boolean(localStorage.getItem("pacintrack_pin")));
  const [redLightOpen, setRedLightOpen] = useState(false);
  const [redLightMode, setRedLightMode] = useState<"still" | "sphere" | "pulse">("still");
  const [redLightIntensity, setRedLightIntensity] = useState<1 | 2 | 3>(1);
  const [selectedPreset, setSelectedPreset] = useState<SessionPreset>(SESSION_PRESETS[0]);
  const [showTrackDashboard, setShowTrackDashboard] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const nodesRef = useRef<AudioNode[]>([]);
  const timersRef = useRef<number[]>([]);
  const sessionTokenRef = useRef(0);
  const startedAtRef = useRef(0);
  const config = PACIN_PULSE_FREQUENCIES[activeMode];
  const audioSupported = useMemo(() => typeof window !== "undefined" && Boolean(window.AudioContext || (window as Window & { webkitAudioContext?: unknown }).webkitAudioContext), []);

  const stopAudio = () => { sessionTokenRef.current += 1; timersRef.current.forEach((timer) => window.clearTimeout(timer)); timersRef.current = []; nodesRef.current.forEach((node) => { try { if ("stop" in node && typeof node.stop === "function") node.stop(); } catch { /* already stopped */ } try { node.disconnect(); } catch { /* already disconnected */ } }); nodesRef.current = []; };
  const startAudio = (pulse: PulseSignature) => {
    if (!soundEnabled) { setAudioNotice("Sound is off globally; the visual protocol remains active."); return; }
    if (!audioSupported) { setAudioNotice("This browser does not expose Web Audio; visual protocol remains available."); return; }
    stopAudio(); const ctx = ctxRef.current ?? createAudioContext(); if (!ctx) return; ctxRef.current = ctx; void ctx.resume();
    const master = ctx.createGain(); const baseVol = intensity === 1 ? 0.12 : intensity === 2 ? 0.22 : 0.32; master.gain.setValueAtTime(0, ctx.currentTime); master.gain.linearRampToValueAtTime(baseVol, ctx.currentTime + 1.5); master.connect(ctx.destination); nodesRef.current.push(master); const now = ctx.currentTime;
    if (pulse.id.startsWith("frequency_")) {
      const mode = pulse.id.slice("frequency_".length) as FreqMode;
      const frequency = PACIN_PULSE_FREQUENCIES[mode] ?? config;
      const filter = ctx.createBiquadFilter(); filter.type = frequency.filter; filter.frequency.value = frequency.cutoff;
      const carrier = ctx.createOscillator(); carrier.type = frequency.timbre === "splash" ? "sine" : frequency.wave; carrier.frequency.value = frequency.carrier;
      const modGain = ctx.createGain(); modGain.gain.value = frequency.timbre === "bowl" ? 0.72 : frequency.timbre === "water" ? 0.5 : 0.34;
      const modulator = ctx.createOscillator(); modulator.type = "sine"; modulator.frequency.value = frequency.hz;
      const depth = ctx.createGain(); depth.gain.value = frequency.timbre === "bowl" ? 0.16 : frequency.timbre === "water" ? 0.24 : 0.38;
      modulator.connect(depth).connect(modGain.gain); carrier.connect(modGain).connect(filter).connect(master);
      carrier.start(now); modulator.start(now);
      nodesRef.current.push(filter, carrier, modGain, modulator, depth);
      if (frequency.timbre === "bowl") {
        const harmonic = ctx.createOscillator(); const harmonicGain = ctx.createGain();
        harmonic.type = "sine"; harmonic.frequency.value = frequency.carrier * 2.01; harmonicGain.gain.value = 0.12;
        harmonic.connect(harmonicGain).connect(filter); harmonic.start(now); nodesRef.current.push(harmonic, harmonicGain);
      } else if (frequency.timbre === "water") {
        const shimmer = ctx.createOscillator(); const shimmerGain = ctx.createGain();
        shimmer.type = "sine"; shimmer.frequency.value = frequency.carrier * 1.5; shimmerGain.gain.value = 0.08;
        shimmer.connect(shimmerGain).connect(filter); shimmer.start(now); nodesRef.current.push(shimmer, shimmerGain);
      } else {
        scheduleSplash(ctx, filter, master, sessionTokenRef.current);
      }
      setAudioNotice("");
      return;
    }
    if (pulse.id === "pulse_ground") { const osc = ctx.createOscillator(); const lfo = ctx.createOscillator(); const depth = ctx.createGain(); const filter = ctx.createBiquadFilter(); osc.type = "sine"; osc.frequency.value = 40; lfo.frequency.value = 7.83; depth.gain.value = 20; filter.type = "lowpass"; filter.frequency.value = 120; lfo.connect(depth).connect(osc.frequency); osc.connect(filter).connect(master); osc.start(); lfo.start(); nodesRef.current.push(osc, lfo, depth, filter); scheduleBurst(ctx, filter, master, sessionTokenRef.current); }
    else if (pulse.id === "pulse_arrow") { const left = ctx.createOscillator(); const right = ctx.createOscillator(); const lp = ctx.createStereoPanner(); const rp = ctx.createStereoPanner(); left.frequency.value = 40; right.frequency.value = 45; lp.pan.value = -1; rp.pan.value = 1; left.connect(lp).connect(master); right.connect(rp).connect(master); left.start(); right.start(); nodesRef.current.push(left, right, lp, rp); }
    else if (pulse.id === "pulse_unwind") { const drone = ctx.createOscillator(); const lfo = ctx.createOscillator(); const amp = ctx.createGain(); const noise = ctx.createBufferSource(); const filter = ctx.createBiquadFilter(); const noiseGain = ctx.createGain(); drone.frequency.value = 174; lfo.frequency.value = 0.5; amp.gain.value = 0.3; noise.buffer = createNoiseBuffer(ctx); noise.loop = true; filter.type = "bandpass"; filter.frequency.value = 225; filter.Q.value = 1; noiseGain.gain.value = 0.08; lfo.connect(amp.gain); drone.connect(amp).connect(master); noise.connect(filter).connect(noiseGain).connect(master); drone.start(); lfo.start(); noise.start(); nodesRef.current.push(drone, lfo, amp, noise, filter, noiseGain); }
    else { const carrier = ctx.createOscillator(); const bridge = ctx.createOscillator(); carrier.frequency.value = 285; bridge.frequency.value = 290; carrier.type = "sine"; bridge.type = "sine"; const gain = ctx.createGain(); gain.gain.value = 0.08; carrier.connect(gain).connect(master); bridge.connect(gain); carrier.start(); bridge.start(); nodesRef.current.push(carrier, bridge, gain); scheduleBell(ctx, master, sessionTokenRef.current); }
    if (pulse.id !== "pulse_clear") { const mod = ctx.createOscillator(); const modDepth = ctx.createGain(); mod.frequency.value = config.hz; modDepth.gain.value = 0.03; mod.connect(modDepth).connect(master.gain); mod.start(now); nodesRef.current.push(mod, modDepth); } setAudioNotice("");
  };
  const scheduleSplash = (ctx: AudioContext, filter: BiquadFilterNode, master: GainNode, token: number) => { const timer = window.setTimeout(() => { if (sessionTokenRef.current !== token) return; const drop = ctx.createOscillator(); const gain = ctx.createGain(); drop.type = "sine"; drop.frequency.setValueAtTime(880, ctx.currentTime); drop.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.32); gain.gain.setValueAtTime(0.001, ctx.currentTime); gain.gain.linearRampToValueAtTime(0.11, ctx.currentTime + 0.025); gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.38); drop.connect(gain).connect(filter).connect(master); drop.start(); drop.stop(ctx.currentTime + 0.42); scheduleSplash(ctx, filter, master, token); }, 2200); timersRef.current.push(timer); };
  const scheduleBurst = (ctx: AudioContext, filter: BiquadFilterNode, master: GainNode, token: number) => { const timer = window.setTimeout(() => { if (sessionTokenRef.current !== token) return; const burst = ctx.createOscillator(); const gain = ctx.createGain(); burst.type = "triangle"; burst.frequency.value = 40; gain.gain.setValueAtTime(0.001, ctx.currentTime); gain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 0.1); gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8); burst.connect(gain).connect(filter).connect(master); burst.start(); burst.stop(ctx.currentTime + 1); scheduleBurst(ctx, filter, master, token); }, 4000); timersRef.current.push(timer); };
  const scheduleBell = (ctx: AudioContext, master: GainNode, token: number) => { const bell = ctx.createOscillator(); const harmonic = ctx.createOscillator(); const gain = ctx.createGain(); bell.frequency.value = 285; harmonic.frequency.value = 598.5; gain.gain.setValueAtTime(0.001, ctx.currentTime); gain.gain.linearRampToValueAtTime(0.14, ctx.currentTime + 0.05); gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 4); bell.connect(gain); harmonic.connect(gain); gain.connect(master); bell.start(); harmonic.start(); bell.stop(ctx.currentTime + 4.5); harmonic.stop(ctx.currentTime + 4.5); const timer = window.setTimeout(() => { if (sessionTokenRef.current === token) scheduleBell(ctx, master, token); }, 6000 + Math.random() * 4000); timersRef.current.push(timer); };

  useEffect(() => () => { stopAudio(); const ctx = ctxRef.current; if (ctx && ctx.state !== "closed") void ctx.close(); }, []);
  useEffect(() => { if (!isPlaying || !activePulse) return; const timer = window.setInterval(() => { const remaining = Math.max(0, Math.ceil((startedAtRef.current + activePulse.duration * 1000 - Date.now()) / 1000)); setTimeLeft(remaining); if (remaining === 0) { setIsPlaying(false); stopAudio(); logPulseSession(activePulse, activePulse.duration); setAudioNotice(`${activePulse.name} completed and logged to PacinTrack.`); setView("dashboard"); setActivePulse(null); } }, 250); return () => window.clearInterval(timer); }, [isPlaying, activePulse]);
  useEffect(() => {
    if (!isPlaying || !activePulse || !activePulse.id.startsWith("frequency_")) { setBreathText("READY"); setBreathScale(1); return; }
    const phases = config.breathPhase; let index = 0; let timer: number | null = null;
    const run = () => { const phase = phases[index]; setBreathText(phase.state); setBreathScale(phase.scale); timer = window.setTimeout(() => { index = (index + 1) % phases.length; run(); }, phase.duration); };
    run();
    return () => { if (timer !== null) window.clearTimeout(timer); };
  }, [activePulse, config.breathPhase, isPlaying]);
  useEffect(() => { if (isPlaying && activePulse && soundEnabled) startAudio(activePulse); else if (!soundEnabled) stopAudio(); }, [activeMode, activePulse, intensity, isPlaying, soundEnabled]);

  const chooseMode = (mode: FreqMode) => setActiveMode(mode);
  const startPulse = (pulse: PulseSignature) => { setActivePulse(pulse); setTimeLeft(pulse.duration); startedAtRef.current = Date.now(); setView("active"); setIsPlaying(true); startAudio(pulse); };
  const startFrequency = (mode: FreqMode) => { const frequency = PACIN_PULSE_FREQUENCIES[mode]; setActiveMode(mode); startPulse({ id: `frequency_${mode}`, name: frequency.name, tagline: frequency.label, icon: "〰️", duration: mode === "theta" ? 420 : mode === "alpha" ? 300 : 180, breath: `${frequency.hz} Hz carrier modulation`, impact: frequency.description, tier: "free", theme: frequency.color }); };
  const selectWavelength = (wavelength: number) => { const preset = SESSION_PRESETS.find((item) => item.wavelength === wavelength); if (preset) setSelectedPreset(preset); };
  const togglePlay = () => { if (!activePulse) return; if (isPlaying) { setIsPlaying(false); stopAudio(); } else { startedAtRef.current = Date.now() - (activePulse.duration - timeLeft) * 1000; setIsPlaying(true); startAudio(activePulse); } };
  const abort = () => { stopAudio(); setIsPlaying(false); setActivePulse(null); setTimeLeft(0); setView("dashboard"); };
  const unlock = () => { if (pin === savedPin) { setLocked(false); setPin(""); } else setAudioNotice("ERR: INVALID PIN"); };
  if (locked) return <main className="min-h-screen bg-slate-950 px-3 py-6 text-white"><section className="mx-auto flex min-h-[650px] w-full max-w-md flex-col items-center justify-center rounded-[26px] border-2 border-orange-400 bg-slate-950 p-6 text-center"><img src={PACINPULSE_LOGO} alt="PacinGuy Productions- PcinGame Universe" className="mb-5 h-24 w-24 rounded-2xl object-cover" /><Lock className="mb-3 text-orange-400" /><h1 className="text-2xl font-black text-orange-400">PACINPULSE SECURED</h1><p className="mb-7 mt-2 max-w-xs text-xs text-slate-400">Enter the shared PacinTrack database PIN to access wellness protocols.</p><input autoFocus type="password" value={pin} onChange={(event) => setPin(event.target.value)} onKeyDown={(event) => event.key === "Enter" && unlock()} placeholder="PIN" className="mb-4 w-full max-w-xs rounded-xl border border-white/20 bg-black/50 px-6 py-4 text-center text-2xl tracking-[.5em] text-orange-300 outline-none" /><button type="button" onClick={unlock} className="w-full max-w-xs rounded-xl bg-orange-400 py-4 font-black uppercase text-slate-950">Access</button>{audioNotice && <p className="mt-4 text-xs text-orange-200">{audioNotice}</p>}</section></main>;
  return <main className="min-h-screen bg-slate-950 px-3 py-6 text-white sm:px-5"><div className="mx-auto w-full max-w-3xl"><button type="button" onClick={() => navigate("/")} className="mb-4 inline-flex items-center gap-2 rounded-full border border-orange-400/60 px-4 py-2 text-sm text-orange-200"><ArrowLeft size={15} /> Hub</button><section className="relative overflow-hidden rounded-[26px] border-2 border-orange-400 bg-slate-950 p-4 pb-12 shadow-[0_20px_80px_rgba(245,158,11,.14)] sm:p-7"><header className="mb-6 flex items-center gap-3"><img src={PACINPULSE_LOGO} alt="PacinGuy Productions- PcinGame Universe" className="h-14 w-14 rounded-2xl object-cover" /><div><h1 className="text-xl font-black text-orange-400">PacinPulse</h1><p className="text-[10px] uppercase tracking-[.22em] text-slate-400">Signature frequencies · operator wellness</p></div><div className="ml-auto flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-[10px] uppercase text-slate-300">{soundEnabled ? <Volume2 size={13} /> : <VolumeX size={13} />} {soundEnabled ? "Sound on" : "Sound off"}</div></header>{view === "dashboard" ? <><div className="mb-5 rounded-xl border border-white/10 bg-black/40 p-4"><h2 className="text-xs font-bold uppercase tracking-widest text-white/70">Signature Protocols</h2><p className="mt-1 text-[10px] leading-relaxed text-white/40">Distinct carrier timbres, offline WebAudio generators, and completed local PacinTrack sessions.</p></div><div className="mb-5 grid grid-cols-3 gap-2">{(Object.keys(PACIN_PULSE_FREQUENCIES) as FreqMode[]).map((mode) => { const frequency = PACIN_PULSE_FREQUENCIES[mode]; return <button type="button" key={mode} onClick={() => startFrequency(mode)} aria-label={`Start ${frequency.name} ${frequency.timbre} protocol`} className={`pacin-pulse-frequency pacin-pulse-frequency-${mode} rounded-xl border py-3 ${activeMode === mode ? "is-active border-orange-400 bg-white/10" : "border-white/10 bg-white/[.02]"}`}><span className="block text-sm font-black text-orange-300">{frequency.name}</span><span className="block text-[10px] text-slate-400">{frequency.hz} Hz · {frequency.timbre}</span><span className="mt-1 block text-[9px] uppercase tracking-widest text-white/35">{frequency.label}</span></button>; })}</div><div className="mb-5 flex items-center justify-between rounded-xl border border-white/10 bg-black/40 p-3"><span className="text-[10px] font-bold uppercase tracking-widest text-white/50">Intensity</span><div className="flex gap-2">{([1, 2, 3] as const).map((level) => <button type="button" key={level} onClick={() => setIntensity(level)} className={`h-8 w-8 rounded-lg text-xs font-black ${intensity === level ? "bg-orange-400 text-black" : "border border-white/20 bg-black text-white/50"}`}>{level}</button>)}</div></div><section className="pacin-pulse-redlight mb-5 rounded-xl border border-red-400/30 bg-red-950/20 p-4">
<h2 className="text-xs font-bold uppercase tracking-widest text-red-200">670 nm · Photobiomodulation</h2>
<p className="mt-1 text-[10px] leading-relaxed text-red-100/60">Optional visual companion for a calm wellness session. The media is informational and does not replace medical care or professional guidance.</p>
<button type="button" className="pacin-pulse-redlight-toggle mt-3 flex w-full items-center justify-between rounded-lg border border-red-300/30 bg-black/30 px-3 py-2 text-left text-xs font-bold text-red-100" onClick={() => setRedLightOpen((open) => !open)}><span>{redLightOpen ? "Hide red-light companion" : "Open red-light companion"}</span><span aria-hidden="true">{redLightOpen ? "−" : "+"}</span></button>
{redLightOpen && <div className="mt-3">
<div className="grid grid-cols-3 gap-2" role="group" aria-label="Photobiomodulation visual mode">
{(["still", ...PACIN_PULSE_PHOTOBIOMODULATION.videos.map((item) => item.id)] as const).map((mode) => <button type="button" key={mode} onClick={() => setRedLightMode(mode)} className={`rounded-lg border px-2 py-2 text-[10px] font-bold ${redLightMode === mode ? "border-red-300 bg-red-400/20 text-red-100" : "border-white/10 bg-black/20 text-white/50"}`}>{mode === "still" ? "670 nm still" : PACIN_PULSE_PHOTOBIOMODULATION.videos.find((item) => item.id === mode)?.label}</button>)}
</div>
<div className="mt-3 flex items-center justify-between gap-3"><span className="text-[10px] uppercase tracking-widest text-red-100/60">Visual intensity</span><div className="flex gap-2">{([1,2,3] as const).map((level) => <button type="button" key={level} onClick={() => setRedLightIntensity(level)} className={`h-8 w-8 rounded-lg text-xs font-black ${redLightIntensity === level ? "bg-red-400 text-black" : "border border-white/20 bg-black text-white/50"}`}>{level}</button>)}</div></div>
<div className="pacin-pulse-redlight-stage mt-3" style={{ opacity: 0.72 + redLightIntensity * 0.09 }}>
{redLightMode === "still" ? <img src={PACIN_PULSE_PHOTOBIOMODULATION.still} alt="PacinGuy Productions- PcinGame Universe" /> : <video key={redLightMode} src={PACIN_PULSE_PHOTOBIOMODULATION.videos.find((item) => item.id === redLightMode)?.src} poster={PACIN_PULSE_PHOTOBIOMODULATION.explainer} muted loop playsInline autoPlay controls aria-label="670 nanometer photobiomodulation visual" />}
</div>
<p className="mt-2 text-[10px] text-red-100/50">670 nm deep-red visual mode · stop if uncomfortable · audio protocol remains independent.</p>
</div>}
</section><section className="mb-5 rounded-xl border border-red-400/20 bg-red-950/10 p-4">
<div className="mb-3 flex items-start justify-between gap-3"><div><h2 className="text-xs font-bold uppercase tracking-widest text-red-200">PBM Library · Operator Presets</h2><p className="mt-1 text-[10px] leading-relaxed text-red-100/55">Choose a wavelength reference, then run a guided visual session. Near-infrared entries are clearly marked for professional guidance.</p></div><span className="rounded-full border border-red-300/20 px-2 py-1 text-[9px] text-red-100/60">LOCAL FIRST</span></div>
<div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{PBM_LIBRARY.map((wavelength) => <button type="button" key={wavelength.nm} onClick={() => selectWavelength(wavelength.nm)} className={`rounded-xl border p-3 text-left transition ${selectedPreset.wavelength === wavelength.nm ? "ring-2 ring-orange-300" : "border-white/10"}`} style={{ borderColor: wavelength.hex, backgroundColor: `${wavelength.hex}15` }}><div className="font-bold text-white">{wavelength.nm}nm</div><div className="mt-1 text-[10px] text-white/65">{wavelength.target}</div><div className="mt-2 text-[9px] text-white/40">{wavelength.penetration} · {wavelength.eyeSafe ? "visual-safe reference" : "professional guidance"}</div></button>)}</div>
<label className="mt-3 block text-[10px] font-bold uppercase tracking-widest text-white/50">Session preset<select value={selectedPreset.id} onChange={(event) => { const preset = SESSION_PRESETS.find((item) => item.id === event.target.value); if (preset) setSelectedPreset(preset); }} className="mt-2 w-full rounded-xl border border-white/10 bg-black p-3 text-sm font-normal normal-case tracking-normal text-white">{SESSION_PRESETS.map((preset) => <option key={preset.id} value={preset.id}>{preset.label} · {preset.description}</option>)}</select></label>
<div className="mt-3"><GuidedTimer preset={selectedPreset} onComplete={() => setShowTrackDashboard(true)} /></div>
<button type="button" onClick={() => setShowTrackDashboard((open) => !open)} className="mt-3 text-xs text-orange-300 underline">{showTrackDashboard ? "Hide" : "Show"} PacinTrack session dashboard</button>
{showTrackDashboard && <div className="mt-3"><PacinTrackDashboard /></div>}
</section><div className="grid gap-3">{SIGNATURE_PULSES.map((pulse) => <button type="button" key={pulse.id} onClick={() => startPulse(pulse)} className="group relative w-full rounded-xl border border-white/10 bg-black/30 p-4 text-left transition hover:border-orange-400/60"><span className="absolute right-2 top-2 rounded bg-white/5 px-2 py-1 text-[9px] font-bold uppercase tracking-widest text-white/40">{pulse.tier} tier</span><div className="mb-2 flex items-center gap-4"><span className="text-2xl">{pulse.icon}</span><span><b className={`block text-lg ${pulse.theme}`}>{pulse.name}</b><small className="text-[10px] uppercase tracking-widest text-white/60">{pulse.tagline}</small></span></div><p className="border-t border-white/5 pt-2 text-xs leading-relaxed text-white/50">{pulse.impact}</p><div className="mt-3 flex justify-between text-[10px] font-mono text-white/40"><span>{Math.floor(pulse.duration / 60)} MIN DURATION</span><span className="text-orange-400">INITIATE →</span></div></button>)}</div></> : activePulse && <div className="flex flex-col items-center p-3 text-center"><div className="relative mb-5 flex h-28 w-28 items-center justify-center rounded-full border border-white/10 text-5xl" style={{ transform: `scale(${breathScale})`, transition: isPlaying ? "transform 700ms ease-in-out" : "transform 300ms ease-out" }}><div className={`absolute inset-0 rounded-full border-2 border-t-transparent border-b-orange-400 ${isPlaying ? "animate-spin" : ""}`} style={{ animationDuration: "3s" }} />{activePulse.icon}</div><h2 className={`text-3xl font-black ${activePulse.theme}`}>{activePulse.name}</h2><p className="mb-3 text-xs uppercase tracking-widest text-white/50">{activePulse.tagline}</p><div className="mb-3 text-xs font-black tracking-[.25em] text-orange-300">{breathText}</div><div className="mb-7 font-mono text-6xl font-black tracking-tighter">{formatPulseTime(timeLeft)}</div><div className="mb-7 w-full rounded-xl border border-white/10 bg-black/50 p-4"><div className="mb-1 text-[10px] font-bold uppercase tracking-widest text-orange-400">Breath Protocol</div><div className="text-sm text-white/80">{activePulse.id.startsWith("frequency_") ? `${config.hz} Hz · ${config.wave} · ${config.filter}` : activePulse.breath}</div></div><div className="flex w-full gap-3"><button type="button" onClick={abort} className="flex-1 rounded-xl border border-white/20 bg-white/10 py-4 text-xs font-bold uppercase"><RotateCcw size={14} className="mx-auto mb-1" /> Abort</button><button type="button" onClick={togglePlay} className={`flex-[2] rounded-xl py-4 text-sm font-black uppercase tracking-widest ${isPlaying ? "bg-red-500" : "bg-orange-400 text-slate-950"}`}>{isPlaying ? <><Pause size={15} className="mr-1 inline" /> Pause Engine</> : <><Play size={15} className="mr-1 inline" /> Engage Protocol</>}</button></div></div>}{audioNotice && <p role="status" className="mt-4 rounded-lg border border-orange-400/30 bg-orange-950/20 px-3 py-2 text-center text-xs text-orange-200">{audioNotice}</p>}<div className="absolute bottom-0 left-0 w-full overflow-hidden border-t border-orange-400 bg-orange-400 py-1 text-[10px] font-black tracking-widest text-black"><div className="pacin-pulse-marquee whitespace-nowrap">{config.instructions} {config.instructions}</div></div><p className="mt-4 text-center text-[10px] text-slate-500">Audio is optional. Use a comfortable listening level and stop if the experience feels unpleasant.</p></section></div><RedBoxCompanion module="pulse" audioActiveParent={isPlaying} />
</main>;
}
