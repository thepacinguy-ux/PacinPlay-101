import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { useLocation } from "wouter";
import { PACINFLOW_BREATH_THUMBNAIL, PACINFLOW_FOCUS_ART, PACINFLOW_LOGO, PACINFLOW_TASK_ART, PACINFLOW_TASK_LOCKED_ART, PACINFLOW_YOGA_ART, PACINFLOW_YOGA_LOCKED_ART } from "@/const";
import { useSound } from "@/contexts/SoundContext";
import RedBoxCompanion from "@/components/RedBoxCompanion";

type FlowMode = "breath" | "task" | "yoga";
type Tier = "free" | "silver" | "gold";
type PhaseLabel = "INHALE" | "HOLD" | "EXHALE";

type Drill = { label: string; goal: string; seq: Array<{ l: PhaseLabel; d: number }> };

export const FLOW_DRILLS: Record<string, Drill> = {
  calm: { label: "Calm 4-7-8", goal: "Wind-down", seq: [{ l: "INHALE", d: 4 }, { l: "HOLD", d: 7 }, { l: "EXHALE", d: 8 }] },
  box: { label: "Build 4-4-4-4 Box", goal: "Focus", seq: [{ l: "INHALE", d: 4 }, { l: "HOLD", d: 4 }, { l: "EXHALE", d: 4 }, { l: "HOLD", d: 4 }] },
  strong: { label: "Strong 4-2-6", goal: "Resilience", seq: [{ l: "INHALE", d: 4 }, { l: "HOLD", d: 2 }, { l: "EXHALE", d: 6 }] },
  clarity: { label: "Clarity 6-6", goal: "Clear Mind", seq: [{ l: "INHALE", d: 6 }, { l: "EXHALE", d: 6 }] },
  balance: { label: "Arrow 5-5-5", goal: "Balance", seq: [{ l: "INHALE", d: 5 }, { l: "HOLD", d: 5 }, { l: "EXHALE", d: 5 }] },
};

export const FLOW_SOUNDS = { none: 0, ocean: 110, rain: 196, bell: 523, flute: 392, pad: 147, chime: 659, binaural: 174 } as const;
export const FLOW_VOICES = ["default", "calmF", "deepM", "child", "robot", "prime", "whisper"] as const;
const VOICE_CONFIG: Record<string, { rate: number; pitch: number; volume: number; prefix?: string }> = {
  default: { rate: 0.86, pitch: 1, volume: 0.88 },
  calmF: { rate: 0.76, pitch: 1.12, volume: 0.82 },
  deepM: { rate: 0.8, pitch: 0.82, volume: 0.86 },
  child: { rate: 0.98, pitch: 1.38, volume: 0.78 },
  robot: { rate: 0.86, pitch: 0.88, volume: 0.78 },
  prime: { rate: 0.74, pitch: 0.62, volume: 0.88, prefix: "Deep commander, " },
  whisper: { rate: 0.72, pitch: 1.02, volume: 0.42 },
};

const MODES: FlowMode[] = ["breath", "task", "yoga"];
const canAccess = (tier: Tier, mode: FlowMode) => mode === "breath" || tier === "gold" || (tier === "silver" && mode === "task");
const FLOW_MODE_ART: Record<FlowMode, string> = { breath: PACINFLOW_FOCUS_ART, task: PACINFLOW_TASK_ART, yoga: PACINFLOW_YOGA_ART };
const FLOW_MODE_LOCKED_ART: Record<FlowMode, string> = { breath: PACINFLOW_BREATH_THUMBNAIL, task: PACINFLOW_TASK_LOCKED_ART, yoga: PACINFLOW_YOGA_LOCKED_ART };
const formatTime = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

export default function PacinFlow() {
  const userTier: Tier = "free";
  const [, navigate] = useLocation();
  const { soundEnabled } = useSound();
  const [mode, setMode] = useState<FlowMode>("breath");
  const [drillKey, setDrillKey] = useState("calm");
  const [soundKey, setSoundKey] = useState<keyof typeof FLOW_SOUNDS>("ocean");
  const [voiceKey, setVoiceKey] = useState<(typeof FLOW_VOICES)[number]>("prime");
  const [volume, setVolume] = useState(0.42);
  const [soundOn, setSoundOn] = useState(true);
  const [voiceOn, setVoiceOn] = useState(true);
  const [hapticsOn, setHapticsOn] = useState(true);
  const [wakeOn, setWakeOn] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [timer, setTimer] = useState(0);
  const [cycle, setCycle] = useState(0);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(FLOW_DRILLS.calm.seq[0].d);
  const [isCleansing, setIsCleansing] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const oscillatorRefs = useRef<OscillatorNode[]>([]);
  const cleanseTimeoutRef = useRef<number | null>(null);
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);

  const drill = FLOW_DRILLS[drillKey];
  const phase = drill.seq[phaseIndex] ?? drill.seq[0];

  useEffect(() => () => {
    if (cleanseTimeoutRef.current) window.clearTimeout(cleanseTimeoutRef.current);
    oscillatorRefs.current.forEach((oscillator) => { try { oscillator.stop(); } catch { /* already stopped */ } });
    void audioContextRef.current?.close();
    void wakeLockRef.current?.release();
  }, []);

  useEffect(() => {
    setTimer(0);
    setCycle(0);
    setPhaseIndex(0);
    setSecondsLeft(drill.seq[0].d);
    setIsActive(false);
    oscillatorRefs.current.forEach((oscillator) => { try { oscillator.stop(); } catch { /* already stopped */ } });
    oscillatorRefs.current = [];
  }, [drillKey, mode, drill.seq]);

  useEffect(() => {
    if (!isActive) return;
    const interval = window.setInterval(() => {
      setTimer((value) => value + 1);
      setSecondsLeft((value) => {
        if (value > 1) return value - 1;
        setPhaseIndex((index) => {
          const next = index + 1;
          if (next >= drill.seq.length) {
            setCycle((count) => count + 1);
            return 0;
          }
          return next;
        });
        return drill.seq[(phaseIndex + 1) % drill.seq.length]?.d ?? drill.seq[0].d;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [drill.seq, isActive, phaseIndex]);

  useEffect(() => {
    if (!isActive || mode !== "breath") return;
    const cfg = VOICE_CONFIG[voiceKey] ?? VOICE_CONFIG.default;
    if (!voiceOn || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(`${cfg.prefix ?? ""}${phase.l}`.toLowerCase());
    utterance.rate = cfg.rate;
    utterance.pitch = cfg.pitch;
    utterance.volume = volume * cfg.volume;
    window.speechSynthesis.speak(utterance);
    if (hapticsOn && "vibrate" in navigator) {
      try { navigator.vibrate(phase.l === "INHALE" ? 28 : phase.l === "EXHALE" ? 55 : [18, 30, 18]); } catch { /* haptics unavailable */ }
    }
  }, [phase.l, isActive, voiceKey, voiceOn, volume, mode, hapticsOn]);

  const initAudio = () => {
    if (!audioContextRef.current) {
      const Constructor = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (Constructor) audioContextRef.current = new Constructor();
    }
    return audioContextRef.current;
  };

  const stopAudio = () => {
    oscillatorRefs.current.forEach((oscillator) => { try { oscillator.stop(); } catch { /* already stopped */ } });
    oscillatorRefs.current = [];
  };

  const pulseDevice = (pattern: number | number[]) => {
    if (!hapticsOn || !("vibrate" in navigator)) return;
    try { navigator.vibrate(pattern); } catch { /* haptics unavailable */ }
  };

  const startModulatedAudio = (stage: PhaseLabel) => {
    const context = initAudio();
    if (!context || !soundOn || !soundEnabled || soundKey === "none") return;
    stopAudio();
    void context.resume();
    const gain = context.createGain();
    const filter = context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 1200;
    gain.gain.value = 0.0001;
    gain.connect(filter);
    filter.connect(context.destination);
    const base = FLOW_SOUNDS[soundKey];
    const first = context.createOscillator();
    const second = context.createOscillator();
    first.type = "sine";
    second.type = "triangle";
    first.frequency.value = base;
    second.frequency.value = base * 1.008;
    first.connect(gain);
    second.connect(gain);
    first.start();
    second.start();
    oscillatorRefs.current = [first, second];
    const now = context.currentTime;
    const targetGain = volume * (stage === "INHALE" ? 0.45 : stage === "EXHALE" ? 0.16 : 0.26);
    const targetFilter = stage === "INHALE" ? 1850 : stage === "EXHALE" ? 650 : 1200;
    gain.gain.linearRampToValueAtTime(targetGain, now + Math.max(0.4, secondsLeft * 0.7));
    filter.frequency.linearRampToValueAtTime(targetFilter, now + Math.max(0.4, secondsLeft * 0.6));
    pulseDevice(stage === "INHALE" ? 28 : stage === "EXHALE" ? 55 : [18, 30, 18]);
  };

  const toggleWakeLock = async () => {
    if (wakeOn) {
      await wakeLockRef.current?.release();
      wakeLockRef.current = null;
      setWakeOn(false);
      return;
    }
    if (!("wakeLock" in navigator)) return;
    try {
      wakeLockRef.current = await navigator.wakeLock.request("screen");
      setWakeOn(true);
    } catch { /* unavailable or denied */ }
  };

  const startFlow = async () => {
    if (isActive) {
      setIsActive(false);
      stopAudio();
      window.speechSynthesis?.cancel();
      return;
    }
    if (wakeOn && !wakeLockRef.current && "wakeLock" in navigator) {
      try { wakeLockRef.current = await navigator.wakeLock.request("screen"); } catch { /* unavailable */ }
    }
    startModulatedAudio(phase.l);
    setIsActive(true);
  };

  const reset = () => {
    setIsActive(false);
    setTimer(0);
    setCycle(0);
    setPhaseIndex(0);
    setSecondsLeft(drill.seq[0].d);
    stopAudio();
    window.speechSynthesis?.cancel();
  };

  const triggerMindCleanse = () => {
    if (isCleansing || !soundEnabled || typeof window === "undefined") return;
    const context = initAudio();
    if (!context) return;
    void context.resume();
    setIsCleansing(true);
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

  const display = mode === "breath" ? `${phase.l} · ${secondsLeft}s · ${cycle} CYCLES` : `${mode === "task" ? "FOCUS" : "ISLAND STRETCH"} · ${formatTime(timer)}`;

  return <main className="pacinflow-page min-h-screen px-4 py-6 text-white">
    <div className="mx-auto w-full max-w-xl">
      <button type="button" className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-300/50 px-4 py-2 text-sm text-emerald-100" onClick={() => navigate("/")}><ArrowLeft size={15} /> Hub</button>
      <section className="pacinflow-card">
        <header className="pacinflow-header"><img src={PACINFLOW_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><div><h1>PacinFlow · Fixed v4.2</h1><p>WELLNESS · GUIDED BREATHING PACE · LOCAL FLOW</p><span>MODULATED SOUND · SOFT VOICE · HAPTICS · NOT MEDICAL</span></div><b>{userTier.toUpperCase()}</b></header>
        <div className="pacinflow-disclaimer"><b>Note:</b> A calming visual, melodic, and vocal pacing tool based on member experience. It is not medical analysis or a replacement for professional care. Breathe at your own pace.</div>
        <div className="pacinflow-grid"><label>5 drills<select value={drillKey} onChange={(event) => setDrillKey(event.target.value)}>{Object.entries(FLOW_DRILLS).map(([key, item]) => <option key={key} value={key}>{item.label} · {item.goal}</option>)}</select></label><label>7 melodic sounds<select value={soundKey} onChange={(event) => setSoundKey(event.target.value as keyof typeof FLOW_SOUNDS)}>{Object.keys(FLOW_SOUNDS).map((key) => <option key={key} value={key}>{key === "none" ? "Silent" : key}</option>)}</select></label><label>7 voice cues<select value={voiceKey} onChange={(event) => setVoiceKey(event.target.value as (typeof FLOW_VOICES)[number])}>{FLOW_VOICES.map((key) => <option key={key} value={key}>{key === "calmF" ? "Soft Female" : key === "deepM" ? "Deep Male" : key === "child" ? "Kid Buddy" : key === "prime" ? "Deep Commander · Optimus Soft" : key === "whisper" ? "Whisper" : key === "default" ? "Default" : "Robot"}</option>)}</select></label><label>Volume<select value={volume} onChange={(event) => setVolume(Number(event.target.value))}><option value={0.2}>Low</option><option value={0.42}>Medium</option><option value={0.75}>High</option></select></label></div>
        <div className="pacinflow-switches"><button type="button" className={`pacinflow-switch ${soundOn ? "on" : ""}`} onClick={() => { setSoundOn((value) => !value); if (soundOn) stopAudio(); }} aria-pressed={soundOn}>Sound {soundOn ? "ON" : "OFF"}</button><button type="button" className={`pacinflow-switch ${voiceOn ? "on" : ""}`} onClick={() => { setVoiceOn((value) => !value); if (voiceOn) window.speechSynthesis?.cancel(); }} aria-pressed={voiceOn}>Vocal cues {voiceOn ? "ON" : "OFF"}</button><button type="button" className={`pacinflow-switch ${hapticsOn ? "on" : ""}`} onClick={() => setHapticsOn((value) => !value)} aria-pressed={hapticsOn}>Haptics {hapticsOn ? "ON" : "OFF"}</button><button type="button" className={`pacinflow-switch ${wakeOn ? "on" : ""}`} onClick={() => void toggleWakeLock()} aria-pressed={wakeOn}>Keep awake {wakeOn ? "ON" : "OFF"}</button></div>
        <div className="pacinflow-mode-tabs" aria-label="Flow mode selector">{MODES.map((candidate) => { const accessible = canAccess(userTier, candidate); return <button key={candidate} type="button" disabled={!accessible} onClick={() => accessible && setMode(candidate)} className={`pacinflow-mode-tab ${mode === candidate ? "selected" : ""} ${!accessible ? "locked" : ""}`}><img src={accessible ? FLOW_MODE_ART[candidate] : FLOW_MODE_LOCKED_ART[candidate]} alt="PacinGuy Productions- PcinGame Universe" /><span>{candidate === "breath" ? "BREATH" : candidate.toUpperCase()}{!accessible && " · LOCKED"}</span></button>; })}</div>
        <div className="pacinflow-stage"><div className="pacinflow-petal" aria-hidden="true">✣</div><div className={`pacinflow-ring ring-one ${isActive ? "active" : ""} ${phase.l === "INHALE" ? "inhale" : phase.l === "EXHALE" ? "exhale" : "hold"}`} /><div className={`pacinflow-ring ring-two ${isActive ? "active" : ""}`} /><div className={`pacinflow-ring ring-three ${isActive ? "active" : ""}`} /><div className={`pacinflow-focus-core ${isActive ? phase.l.toLowerCase() : ""}`}><img src={FLOW_MODE_ART[mode]} alt="PacinGuy Productions- PcinGame Universe" className="pacinflow-rygon" /></div><strong>{isActive ? phase.l : "READY"}</strong></div>
        <div className="pacinflow-timer">{isActive ? display : "Tap START · Follow the visual pace"}</div><div className="pacinflow-bar"><span style={{ width: `${Math.min(100, ((phase.d - secondsLeft) / phase.d) * 100)}%` }} /></div>
        <div className="pacinflow-actions"><button type="button" onClick={() => void startFlow()} className="pacinflow-primary">{isActive ? <Pause size={16} /> : <Play size={16} />}{isActive ? "Pause Flow" : "Start Breath Flow"}</button><button type="button" onClick={reset} className="pacinflow-secondary" aria-label="Reset flow"><RotateCcw size={16} /> Reset</button><button type="button" onClick={triggerMindCleanse} disabled={isCleansing || !soundEnabled} className="pacinflow-secondary">{isCleansing ? "Cleansing" : "Cleanse"}</button></div>
        <div className="pacinflow-status">{soundOn && soundEnabled ? <Volume2 size={13} /> : <VolumeX size={13} />} Global sound {soundOn && soundEnabled ? "enabled" : "muted"} · Timer {formatTime(timer)}{wakeOn ? " · Screen awake" : ""}</div>
        <p className="mt-4 text-center text-[10px] text-slate-400">Pairs with PacinPatch for micro relief and PacinPulse for macro reports. Audio is optional and can be muted globally.</p>
      </section>
    </div>
  <RedBoxCompanion module="flow" />
</main>;
}

export const PacinFlowConfig = { id: "pacinFlow", name: "PacinFlow", sector: "Life & Wellness", description: "Fixed v4.2 breathing pace with transparent-stage presentation, three-ring animation, modulated sound, soft voice cues, haptics, and wake-lock support", icon: PACINFLOW_LOGO, tier: { free: ["breath", "cleanse"], silver: ["breath", "task", "cleanse"], gold: ["breath", "task", "yoga", "reports", "cleanse"] }, pairsWith: ["pacinPatch", "pacinPulse"] } as const;
