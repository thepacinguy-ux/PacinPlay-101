import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Check, ChevronDown, ChevronUp, Mic, Pause, Play, RotateCcw, ShieldAlert, Volume2, VolumeX } from "lucide-react";
import { useLocation } from "wouter";
import { PACINTUNE_LOGO } from "@/const";

type StringId = "G" | "D" | "A" | "E";
type Status = "listening" | "flat" | "close-flat" | "tuned" | "close-sharp" | "sharp" | "quiet" | "silence" | "clipping";
type HistoryEntry = { date: string; instrument: string; string: StringId; result: string; timeTaken: number };

type Target = { id: StringId; label: string; octave: number; offset: number; guidance: string };
const TARGETS: Target[] = [
  { id: "G", label: "G3", octave: 3, offset: -14, guidance: "Play your lowest string, the thick one on your left. Bow it steadily, long and smooth." },
  { id: "D", label: "D4", octave: 4, offset: -7, guidance: "Next string in. Bow steady, not too fast." },
  { id: "A", label: "A4", octave: 4, offset: 0, guidance: "This is your A string. This is the one orchestras tune to. Take your time." },
  { id: "E", label: "E5", octave: 5, offset: 7, guidance: "Highest string, thinnest string. Go very slowly here." },
];
const HISTORY_KEY = "pacinplay:pacin-tune-history";
const SAFETY_OPENS_KEY = "pacinplay:pacin-tune-safety-opens";
const NOTE_NAMES = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];

function centsBetween(frequency: number, target: number) {
  return 1200 * Math.log2(frequency / target);
}
function targetFrequency(a4: number, target: Target) {
  return a4 * 2 ** (target.offset / 12);
}
function frequencyNote(frequency: number) {
  const midi = Math.round(69 + 12 * Math.log2(frequency / 440));
  return `${NOTE_NAMES[(midi + 1200) % 12]}${Math.floor(midi / 12) - 1}`;
}
function median(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] ?? 0;
}
function detectPitch(buffer: Float32Array, sampleRate: number) {
  let rms = 0;
  for (let index = 0; index < buffer.length; index += 1) {
    const sample = buffer[index];
    rms += sample * sample;
  }
  rms = Math.sqrt(rms / buffer.length);
  if (rms < 0.008) return null;
  let bestOffset = -1;
  let bestCorrelation = 0;
  const minLag = Math.floor(sampleRate / 1100);
  const maxLag = Math.min(Math.floor(sampleRate / 65), buffer.length - 2);
  for (let lag = minLag; lag <= maxLag; lag += 1) {
    let correlation = 0;
    let energyA = 0;
    let energyB = 0;
    for (let index = 0; index < buffer.length - lag; index += 1) {
      const a = buffer[index];
      const b = buffer[index + lag];
      correlation += a * b;
      energyA += a * a;
      energyB += b * b;
    }
    const normalized = correlation / Math.sqrt((energyA * energyB) || 1);
    if (normalized > bestCorrelation) {
      bestCorrelation = normalized;
      bestOffset = lag;
    }
  }
  if (bestOffset < 0 || bestCorrelation < 0.55) return null;
  return sampleRate / bestOffset;
}

function statusForCents(cents: number): Status {
  if (Math.abs(cents) <= 5) return "tuned";
  if (cents < -15) return "flat";
  if (cents > 15) return "sharp";
  return cents < 0 ? "close-flat" : "close-sharp";
}
function statusText(status: Status, cents: number) {
  if (status === "tuned") return "In Tune";
  if (status === "close-flat") return "Almost there — a tiny bit higher";
  if (status === "close-sharp") return "Almost there — a tiny bit lower";
  if (status === "flat") return "A little flat — turn the peg a tiny bit";
  if (status === "sharp") return "A little sharp — loosen a tiny bit";
  if (status === "clipping") return "A little quieter — you’re close to the mic";
  if (status === "quiet") return "Move a little closer or play a little louder";
  if (status === "silence") return "No sound yet — play your string";
  return `Listening… keep playing, steady bow (${Math.round(cents)} cents)`;
}

export default function PacinTune() {
  const [, navigate] = useLocation();
  const [selectedId, setSelectedId] = useState<StringId>("G");
  const [a4, setA4] = useState(440);
  const [guided, setGuided] = useState(true);
  const [listening, setListening] = useState(false);
  const [waveformPaused, setWaveformPaused] = useState(false);
  const [referenceTone, setReferenceTone] = useState(false);
  const [chime, setChime] = useState(false);
  const [volume, setVolume] = useState(0.18);
  const [micMessage, setMicMessage] = useState("PacinTune listens to your instrument to help you tune. No audio is recorded or sent anywhere.");
  const [frequency, setFrequency] = useState<number | null>(null);
  const [cents, setCents] = useState(0);
  const [detectedNote, setDetectedNote] = useState("—");
  const [status, setStatus] = useState<Status>("silence");
  const [history, setHistory] = useState<HistoryEntry[]>(() => {
    try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]") as HistoryEntry[]; } catch { return []; }
  });
  const [safetyOpen, setSafetyOpen] = useState(() => {
    const count = Number(localStorage.getItem(SAFETY_OPENS_KEY) || "0");
    return count < 3;
  });
  const [textScale, setTextScale] = useState(1);
  const [error, setError] = useState("");
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pitchHistoryRef = useRef<number[]>([]);
  const stableRef = useRef<number[]>([]);
  const startedAtRef = useRef<number | null>(null);
  const lastTunedStringRef = useRef<StringId | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const target = TARGETS.find(item => item.id === selectedId) ?? TARGETS[0];
  const targetHz = targetFrequency(a4, target);

  const drawWaveform = useCallback((data: Uint8Array) => {
    if (waveformPaused) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const ratio = window.devicePixelRatio || 1;
    const width = canvas.clientWidth || 640;
    const height = canvas.clientHeight || 120;
    if (canvas.width !== width * ratio || canvas.height !== height * ratio) {
      canvas.width = width * ratio;
      canvas.height = height * ratio;
    }
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);
    context.fillStyle = "#071d2b";
    context.fillRect(0, 0, width, height);
    context.strokeStyle = "#18c9c1";
    context.lineWidth = 2;
    context.beginPath();
    data.forEach((value, index) => {
      const x = (index / (data.length - 1)) * width;
      const y = height / 2 + ((value - 128) / 128) * height * 0.42;
      if (index === 0) context.moveTo(x, y); else context.lineTo(x, y);
    });
    context.stroke();
    const peak = Math.max(...Array.from(data).map(value => Math.abs(value - 128)));
    if (peak > 118) {
      context.fillStyle = "#ff9a3c";
      for (let index = 4; index < data.length; index += 17) {
        if (Math.abs(data[index] - 128) > 90) context.fillRect((index / data.length) * width, 8, 3, 10);
      }
    }
  }, [waveformPaused]);

  const stopListening = useCallback(() => {
    if (animationRef.current) cancelAnimationFrame(animationRef.current);
    animationRef.current = null;
    streamRef.current?.getTracks().forEach(track => track.stop());
    streamRef.current = null;
    audioContextRef.current?.close().catch(() => undefined);
    audioContextRef.current = null;
    analyserRef.current = null;
    setListening(false);
  }, []);

  const playChime = useCallback(() => {
    if (!chime || typeof window === "undefined") return;
    const context = audioContextRef.current || new AudioContext();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.frequency.value = 880;
    oscillator.type = "sine";
    gain.gain.setValueAtTime(0.0001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(Math.min(volume, 0.3), context.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.22);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.24);
  }, [chime, volume]);

  const startListening = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("This browser cannot access a microphone. You can still use the reference controls and read the violin guidance offline.");
      return;
    }
    try {
      setError("");
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, sampleRate: 44100, echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      const context = new AudioContext({ sampleRate: 44100 });
      const source = context.createMediaStreamSource(stream);
      const analyser = context.createAnalyser();
      analyser.fftSize = 4096;
      analyser.smoothingTimeConstant = 0.08;
      source.connect(analyser);
      streamRef.current = stream;
      audioContextRef.current = context;
      analyserRef.current = analyser;
      setListening(true);
      startedAtRef.current = Date.now();
      const buffer = new Float32Array(analyser.fftSize);
      const wave = new Uint8Array(analyser.fftSize);
      const loop = () => {
        const currentAnalyser = analyserRef.current;
        if (!currentAnalyser) return;
        currentAnalyser.getByteTimeDomainData(wave);
        drawWaveform(wave);
        currentAnalyser.getFloatTimeDomainData(buffer);
        const peak = Math.max(...Array.from(buffer).map(value => Math.abs(value)));
        if (peak > 0.98) setStatus("clipping");
        const pitch = detectPitch(buffer, context.sampleRate);
        if (pitch && pitch > 70 && pitch < 1200) {
          const smoothedFrequency = median([...pitchHistoryRef.current, pitch].slice(-7));
          pitchHistoryRef.current = [...pitchHistoryRef.current, pitch].slice(-7);
          const nextCents = centsBetween(smoothedFrequency, targetHz);
          const previous = stableRef.current.at(-1);
          stableRef.current = [...stableRef.current, nextCents].slice(-3);
          const stable = stableRef.current.length === 3 && stableRef.current.every(value => Math.abs(value - nextCents) <= 3);
          if (stable) {
            setFrequency(smoothedFrequency);
            setDetectedNote(frequencyNote(smoothedFrequency));
            setCents(nextCents);
            const nextStatus = statusForCents(nextCents);
            setStatus(nextStatus);
            if (nextStatus === "tuned" && lastTunedStringRef.current !== selectedId) {
              lastTunedStringRef.current = selectedId;
              const entry = { date: new Date().toISOString(), instrument: "Violin", string: selectedId, result: "In Tune", timeTaken: startedAtRef.current ? Math.round((Date.now() - startedAtRef.current) / 1000) : 0 } satisfies HistoryEntry;
              setHistory(current => [entry, ...current].slice(0, 30));
              playChime();
            }
          } else {
            setStatus("listening");
          }
          if (previous !== undefined && Math.abs(previous - nextCents) > 20) stableRef.current = [nextCents];
        } else {
          setStatus(peak < 0.012 ? "silence" : "quiet");
          stableRef.current = [];
        }
        animationRef.current = requestAnimationFrame(loop);
      };
      loop();
    } catch (caught) {
      setError(caught instanceof Error && caught.name === "NotAllowedError" ? "Microphone permission was not granted. You can allow it in browser settings and try again." : "PacinTune could not start the microphone. Check the mic and try again.");
      setMicMessage("PacinTune needs microphone permission to hear your instrument. No audio is recorded or sent anywhere.");
    }
  }, [drawWaveform, playChime, selectedId, targetHz]);

  useEffect(() => () => stopListening(), [stopListening]);
  useEffect(() => { localStorage.setItem(HISTORY_KEY, JSON.stringify(history)); }, [history]);
  useEffect(() => {
    const count = Number(localStorage.getItem(SAFETY_OPENS_KEY) || "0");
    localStorage.setItem(SAFETY_OPENS_KEY, String(count + 1));
  }, []);
  useEffect(() => {
    if (!referenceTone) {
      oscillatorRef.current?.stop();
      oscillatorRef.current = null;
      gainRef.current = null;
      return;
    }
    const context = audioContextRef.current || new AudioContext();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = targetHz;
    gain.gain.value = volume;
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    oscillatorRef.current = oscillator;
    gainRef.current = gain;
    return () => { oscillator.stop(); oscillator.disconnect(); gain.disconnect(); };
  }, [referenceTone, targetHz, volume]);

  const selectString = (id: StringId) => {
    setSelectedId(id);
    pitchHistoryRef.current = [];
    stableRef.current = [];
    setFrequency(null);
    setCents(0);
    setDetectedNote("—");
    setStatus("silence");
    lastTunedStringRef.current = null;
  };
  const nextString = () => {
    const index = TARGETS.findIndex(item => item.id === selectedId);
    if (index < TARGETS.length - 1) selectString(TARGETS[index + 1].id);
    else { setGuided(false); setMicMessage("All four violin strings are set. Take a breath and play through once more if you would like to check them."); }
  };
  const displayStatus = statusText(status, cents);
  const statusTone = status === "tuned" ? "tuned" : status.includes("flat") || status === "flat" ? "flat" : status.includes("sharp") || status === "sharp" ? "sharp" : "waiting";
  const safetyLabel = safetyOpen ? "Hide safety notes" : "Show safety notes";
  const resetHistory = () => { setHistory([]); localStorage.removeItem(HISTORY_KEY); };
  const preset = (value: number) => setA4(value);
  const canNext = status === "tuned";
  const visibleHistory = useMemo(() => history.slice(0, 8), [history]);

  return (
    <main className="pacin-tune-page" style={{ "--tune-scale": textScale } as React.CSSProperties}>
      <header className="pacin-tune-header">
        <button className="pacin-tune-back" type="button" onClick={() => navigate("/")} aria-label="Back to PacinPlay"><ArrowLeft size={20} /> Back</button>
        <img src={PACINTUNE_LOGO} alt="PacinPlay" title="PacinTune official logo" />
        <div><span>GROWN FOLKS</span><h1>PacinTune</h1><p>A calm violin tuning assistant</p></div>
      </header>
      <section className="pacin-tune-permission" aria-label="Microphone privacy explanation"><Mic size={20} /><p>{micMessage}</p><button type="button" className="pacin-tune-primary" onClick={listening ? stopListening : startListening}>{listening ? "Stop Listening" : "Start Listening"}</button></section>
      {error && <div className="pacin-tune-error" role="alert">{error}</div>}
      <section className="pacin-tune-wave-card" aria-label="Live waveform">
        <div className="pacin-tune-card-heading"><div><span className="pacin-tune-eyebrow">LIVE SOUND</span><h2>Waveform</h2></div><button type="button" onClick={() => setWaveformPaused(value => !value)} aria-pressed={waveformPaused}>{waveformPaused ? <Play size={17} /> : <Pause size={17} />} {waveformPaused ? "Resume waveform" : "Pause waveform"}</button></div>
        <canvas ref={canvasRef} className="pacin-tune-waveform" aria-label={listening ? "Waveform: sound detection is active" : "Waveform: microphone is not listening"} />
        <p className="pacin-tune-wave-caption">{listening ? (status === "clipping" ? "A little quieter — you’re close to the mic" : status === "quiet" ? "Move a little closer / play a little louder" : "Waveform: sound detected, listening for a steady note") : "Start listening to see your real microphone waveform."}</p>
      </section>
      <section className="pacin-tune-card pacin-tune-controls" aria-label="Tuning controls">
        <div className="pacin-tune-card-heading"><div><span className="pacin-tune-eyebrow">VIOLIN · STANDARD TUNING</span><h2>One string at a time</h2></div><label className="pacin-tune-switch"><input type="checkbox" checked={guided} onChange={event => setGuided(event.target.checked)} /><span>Guided mode</span></label></div>
        <div className="pacin-tune-string-tabs" role="tablist" aria-label="Choose violin string">{TARGETS.map(item => <button key={item.id} type="button" role="tab" aria-selected={selectedId === item.id} className={selectedId === item.id ? "is-selected" : ""} onClick={() => selectString(item.id)}><strong>{item.id}</strong><small>{item.label}</small></button>)}</div>
        <p className="pacin-tune-guidance">{target.guidance}</p>
        {selectedId === "E" && <p className="pacin-tune-warning"><ShieldAlert size={18} /> E string is thin. Go VERY slowly. Tiny turns only.</p>}
        <div className={`pacin-tune-readout is-${statusTone}`} aria-live="polite">
          <div><span className="pacin-tune-note">{detectedNote}</span><strong>{frequency ? `${frequency.toFixed(1)} Hz` : "— Hz"}</strong><span>{displayStatus}</span></div>
          <div className="pacin-tune-meter" role="img" aria-label={`Tuning meter: ${displayStatus}. ${Math.round(cents)} cents`}><span>FLAT</span><div className="pacin-tune-meter-track"><i style={{ left: `${Math.max(2, Math.min(98, 50 + cents))}%` }} /><b /></div><span>SHARP</span><em>{Math.round(cents)} cents</em></div>
        </div>
        {status === "tuned" && <div className="pacin-tune-success"><Check size={20} /> In Tune — well done. Take a breath before the next string.<button type="button" onClick={nextString} disabled={!canNext}>{selectedId === "E" ? "Finish violin check" : "Next String"}</button></div>}
      </section>
      <section className="pacin-tune-card pacin-tune-reference" aria-label="Reference pitch and audio feedback"><div className="pacin-tune-card-heading"><div><span className="pacin-tune-eyebrow">REFERENCE PITCH</span><h2>A4 = {a4} Hz</h2></div><div className="pacin-tune-stepper"><button type="button" onClick={() => setA4(value => Math.max(415, value - 1))} aria-label="Lower A4 by one Hertz">A−</button><button type="button" onClick={() => setA4(value => Math.min(466, value + 1))} aria-label="Raise A4 by one Hertz">A+</button></div></div><div className="pacin-tune-presets">{[[415, "Baroque"], [440, "Standard"], [442, "Sharp"], [443, "Orchestral"]].map(([value, label]) => <button type="button" key={value} className={a4 === value ? "is-selected" : ""} onClick={() => preset(Number(value))}>{label} {value}</button>)}</div><p className="pacin-tune-note-box">Changing A4 changes all strings. For school / orchestra, keep 440 unless your teacher says otherwise.</p><div className="pacin-tune-audio-row"><label><input type="checkbox" checked={referenceTone} onChange={event => setReferenceTone(event.target.checked)} /> {referenceTone ? <Volume2 size={17} /> : <VolumeX size={17} />} Hear reference tone</label><label>Volume <input type="range" min="0.03" max="0.35" step="0.01" value={volume} onChange={event => setVolume(Number(event.target.value))} /></label><label><input type="checkbox" checked={chime} onChange={event => setChime(event.target.checked)} /> Beep when in tune</label></div></section>
      <section className="pacin-tune-safety pacin-tune-card"><button type="button" className="pacin-tune-safety-toggle" onClick={() => setSafetyOpen(value => !value)} aria-expanded={safetyOpen}><span><ShieldAlert size={22} /><strong>Safety first</strong><small>Tiny turns protect your instrument and your hands.</small></span>{safetyOpen ? <ChevronUp /> : <ChevronDown />}</button>{safetyOpen && <div className="pacin-tune-safety-copy"><p>Tune with pegs in TINY turns. If a peg is stuck, STOP. Ask a grown-up or teacher. NEVER force it.</p><p>If the string feels very tight and still sounds flat, STOP. It may be the wrong string or wound wrong. Ask a teacher.</p><p>Fine tuners are for small changes. Pegs are for big changes. Start with fine tuners if you have them.</p><p>Tune UP to the note, not down. If you’re sharp, loosen a little below, then tune up slowly.</p><p>If a string snaps, move away, do not touch the sharp end, and tell a grown-up. Take breaks if your ears or fingers hurt.</p></div>}</section>
      <section className="pacin-tune-card pacin-tune-history"><div className="pacin-tune-card-heading"><div><span className="pacin-tune-eyebrow">LOCAL ONLY</span><h2>My Tuning History</h2></div><button type="button" onClick={resetHistory}><RotateCcw size={16} /> Clear</button></div>{visibleHistory.length === 0 ? <p>No tuning history yet. Your results will stay on this device.</p> : <div className="pacin-tune-history-list">{visibleHistory.map((entry, index) => <div key={`${entry.date}-${index}`}><strong>{entry.string} string · {entry.result}</strong><span>{new Date(entry.date).toLocaleDateString()} · {entry.timeTaken}s</span></div>)}</div>}</section>
      <footer className="pacin-tune-footer"><span>Text size</span><button type="button" onClick={() => setTextScale(value => Math.max(0.9, value - 0.1))} aria-label="Decrease text size">A−</button><button type="button" onClick={() => setTextScale(value => Math.min(1.2, value + 0.1))} aria-label="Increase text size">A+</button><span>Works offline after microphone permission.</span></footer>
    </main>
  );
}
