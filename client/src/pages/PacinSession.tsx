import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Download, Pause, Play, RotateCcw, Square, Trash2 } from "lucide-react";
import { useLocation } from "wouter";
import { PACINSESSION_LOGO } from "@/const";

type GenreCategory = "EDM" | "Urban" | "World" | "Pop";
type Genre = { name: string; bpm: number; cat: GenreCategory; pattern: boolean[][] };
type TrackType = "drum" | "bass" | "lead" | "pad" | "pluck" | "sampler";
type Track = { id: string; name: string; color: string; type: TrackType; steps: boolean[]; muted: boolean; solo: boolean; vol: number };
type PadSetting = { vol: number; pitch: number; muted: boolean };
type PadSettings = Record<string, PadSetting>;

const STEPS = 16;
const empty = () => Array(STEPS).fill(false);
const pat = (value: string) => value.split("").map((character) => character === "x");

const GENRES: Genre[] = [
  { name: "House 128", bpm: 128, cat: "EDM", pattern: [pat("x---x---x---x---"), pat("----x-------x---"), pat("x-x-x-x-x-x-x-x"), pat("x-------x-------"), pat("--x---x---x---x-"), pat("x---------------"), pat("----x-------x---"), empty()] },
  { name: "Trap EDM 140", bpm: 140, cat: "EDM", pattern: [pat("x------x--x-----"), pat("--------x-------"), pat("x-xx-x-xx-x-xx-x"), pat("x--x----x--x----"), pat("------x---------"), pat("x---------------"), pat("--x--x--x--x----"), empty()] },
  { name: "Dubstep 140", bpm: 140, cat: "EDM", pattern: [pat("x----------x----"), pat("--------x-------"), pat("x-x-x-x-x-x-x-x"), pat("x---x---x---x---"), pat("--x---x---x---x-"), empty(), pat("x--x--x--x--x---"), empty()] },
  { name: "Hip Hop 92", bpm: 92, cat: "Urban", pattern: [pat("x-----x--x------"), pat("----x-------x---"), pat("x-x-x-x-x-x-x-x"), pat("x------x-------"), pat("----------x-----"), pat("x---------------"), pat("------x---------"), empty()] },
  { name: "Trap 140", bpm: 140, cat: "Urban", pattern: [pat("x--x----x--x----"), pat("--------x-------"), pat("x-xxx-xxx-xxx-xx"), pat("x--x----x---x---"), pat("----x-----------"), pat("x---------------"), pat("------x---------"), empty()] },
  { name: "Drill 142", bpm: 142, cat: "Urban", pattern: [pat("x--x--x--x--x---"), pat("--------x-------"), pat("x-x-x-x-x-x-x-x"), pat("x---x---x--x----"), pat("--x-----x-------"), pat("x---------------"), pat("----x-----------"), empty()] },
  { name: "Dancehall 105", bpm: 105, cat: "Urban", pattern: [pat("x---x---x---x---"), pat("------x---------"), pat("x-x-x-x-x-x-x-x"), pat("x---x---x-------"), pat("----x---x-------"), pat("x---------------"), pat("--x--x--x--x----"), empty()] },
  { name: "Afrobeats 110", bpm: 110, cat: "Urban", pattern: [pat("x--x--x--x--x---"), pat("----x-------x---"), pat("x-x-x-x-x-x-x-x"), pat("x--x--x--x------"), pat("---x---x---x----"), pat("x---------------"), pat("x--x--x--x--x---"), empty()] },
  { name: "Reggae 78", bpm: 78, cat: "World", pattern: [pat("x---x---x---x---"), pat("------x---------"), pat("x-x-x-x-x-x-x-x"), pat("x------x-------"), pat("----x-----------"), pat("x---------------"), pat("------x---------"), empty()] },
  { name: "Soca 132", bpm: 132, cat: "World", pattern: [pat("x---x---x---x---"), pat("----x-------x---"), pat("x-x-x-x-x-x-x-x"), pat("x--x--x--x------"), pat("--x--x--x--x----"), pat("x---------------"), pat("x--x--x--x--x---"), empty()] },
  { name: "R&B 68", bpm: 68, cat: "Urban", pattern: [pat("x-----x--x------"), pat("----x-------x---"), pat("x-x-x-x-x-x-x-x"), pat("x------x-------"), pat("----------x-----"), pat("x---------------"), pat("------x---------"), empty()] },
  { name: "Pop 100", bpm: 100, cat: "Pop", pattern: [pat("x---x---x---x---"), pat("----x-------x---"), pat("x-x-x-x-x-x-x-x"), pat("x-------x-------"), pat("--x---x---x---x-"), pat("x---------------"), pat("----x-------x---"), empty()] },
  { name: "Gospel 90", bpm: 90, cat: "World", pattern: [pat("x---x---x---x---"), pat("----x-------x---"), pat("x-x-x-x-x-x-x-x"), pat("x---x---x-------"), pat("---x---x---x----"), pat("x---------------"), pat("x--x--x--x--x---"), empty()] },
  { name: "Amapiano 112", bpm: 112, cat: "World", pattern: [pat("x--x--x--x--x---"), pat("------x---------"), pat("x-x-x-x-x-x-x-x"), pat("x--x--x--x--x---"), pat("----x---x-------"), pat("x---------------"), pat("--x--x--x--x----"), empty()] },
  { name: "Kompa 120", bpm: 120, cat: "World", pattern: [pat("x---x---x---x---"), pat("----x-------x---"), pat("x-x-x-x-x-x-x-x"), pat("x--x--x--x------"), pat("---x---x---x----"), pat("x---------------"), pat("x--x--x--x--x---"), empty()] },
  { name: "Calypso 115", bpm: 115, cat: "World", pattern: [pat("x---x---x---x---"), pat("----x-------x---"), pat("x-x-x-x-x-x-x-x"), pat("x--x--x--x------"), pat("--x--x--x--x----"), pat("x---------------"), pat("x--x--x--x--x---"), empty()] },
];

const TRACK_DEFS: Array<{ name: string; color: string; type: TrackType }> = [
  { name: "Kick", color: "#FF7A00", type: "drum" },
  { name: "Snare / Clap", color: "#FF2E88", type: "drum" },
  { name: "Hi-Hat", color: "#00C2A8", type: "drum" },
  { name: "808 Bass", color: "#FFD166", type: "bass" },
  { name: "Synth Lead", color: "#7C5CFF", type: "lead" },
  { name: "Pad", color: "#00B4FF", type: "pad" },
  { name: "Pluck", color: "#4CAF50", type: "pluck" },
  { name: "Sampler", color: "#FF6B6B", type: "sampler" },
];

const PADS = [
  ["Kick", "Kick", "#FF7A00"], ["Snare", "Snare", "#FF2E88"], ["Clap", "Clap", "#FF2E88"], ["Hat Closed", "HatClosed", "#00C2A8"],
  ["Hat Open", "HatOpen", "#00C2A8"], ["808", "808", "#FFD166"], ["Tom", "Tom", "#FF7A00"], ["Cowbell", "Cowbell", "#FFD166"],
  ["Crash", "Crash", "#00B4FF"], ["Rim", "Rim", "#7C5CFF"], ["Shaker", "Shaker", "#4CAF50"], ["Sampler", "Sampler", "#FF6B6B"],
] as const;

const PAD_KEYS = ["Kick", "Snare", "Clap", "HatClosed", "HatOpen", "808", "Tom", "Cowbell", "Crash", "Rim", "Shaker", "Sampler"] as const;
const NOTES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const NOTE_FREQ: Record<string, number> = {};
NOTES.forEach((note, index) => [3, 4, 5, 6].forEach((octave) => { NOTE_FREQ[`${note}${octave}`] = 261.63 * Math.pow(2, (index + (octave - 4) * 12) / 12); }));

function encodeWav(samples: Float32Array, sampleRate: number) {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);
  const write = (offset: number, value: string) => value.split("").forEach((char, index) => view.setUint8(offset + index, char.charCodeAt(0)));
  write(0, "RIFF"); view.setUint32(4, 36 + samples.length * 2, true); write(8, "WAVE"); write(12, "fmt "); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true); view.setUint32(24, sampleRate, true); view.setUint32(28, sampleRate * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true); write(36, "data"); view.setUint32(40, samples.length * 2, true);
  samples.forEach((sample, index) => view.setInt16(44 + index * 2, Math.max(-1, Math.min(1, sample)) * 0x7fff, true));
  return new Blob([buffer], { type: "audio/wav" });
}

export default function PacinSession() {
  const [, navigate] = useLocation();
  const [genreIdx, setGenreIdx] = useState(0);
  const [genreFilter, setGenreFilter] = useState<"Featured" | "All">("Featured");
  const [bpm, setBpm] = useState(GENRES[0].bpm);
  const [swing, setSwing] = useState(0.12);
  const [energy, setEnergy] = useState(0.7);
  const [playing, setPlaying] = useState(false);
  const [recording, setRecording] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedTrack, setSelectedTrack] = useState(0);
  const [sampleName, setSampleName] = useState("");
  const [filter, setFilter] = useState(0.8);
  const [delayAmt, setDelayAmt] = useState(0);
  const [octave, setOctave] = useState(4);
  const [tracks, setTracks] = useState<Track[]>(() => TRACK_DEFS.map((track, index) => ({ ...track, id: `track-${index}`, steps: [...GENRES[0].pattern[index]], muted: false, solo: false, vol: 0.8 })));
  const [padSettings, setPadSettings] = useState<PadSettings>(() => Object.fromEntries(PAD_KEYS.map((key) => [key, { vol: 0.8, pitch: 0, muted: false }])) as PadSettings);
  const [editingTrack, setEditingTrack] = useState<number | null>(null);
  const [editName, setEditName] = useState("");

  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const filterRef = useRef<BiquadFilterNode | null>(null);
  const delayRef = useRef<DelayNode | null>(null);
  const delayWetRef = useRef<GainNode | null>(null);
  const sampleBufferRef = useRef<AudioBuffer | null>(null);
  const animationRef = useRef<number | null>(null);
  const nextNoteRef = useRef(0);
  const stepRef = useRef(0);
  const tracksRef = useRef(tracks); tracksRef.current = tracks;
  const bpmRef = useRef(bpm); bpmRef.current = bpm;
  const swingRef = useRef(swing); swingRef.current = swing;
  const energyRef = useRef(energy); energyRef.current = energy;
  const recordingRef = useRef(recording); recordingRef.current = recording;
  const octaveRef = useRef(octave); octaveRef.current = octave;
  const padSettingsRef = useRef(padSettings); padSettingsRef.current = padSettings;

  const getContext = useCallback(() => {
    if (!ctxRef.current) {
      const AudioContextCtor = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextCtor) return null;
      const context = new AudioContextCtor();
      const master = context.createGain(); master.gain.value = 0.82;
      const lowpass = context.createBiquadFilter(); lowpass.type = "lowpass"; lowpass.frequency.value = 8000;
      const compressor = context.createDynamicsCompressor();
      const delay = context.createDelay(1); delay.delayTime.value = 0.28;
      const feedback = context.createGain(); feedback.gain.value = 0.3;
      const wet = context.createGain(); wet.gain.value = 0;
      master.connect(lowpass); lowpass.connect(compressor); compressor.connect(context.destination);
      delay.connect(feedback); feedback.connect(delay); delay.connect(wet); wet.connect(compressor);
      ctxRef.current = context; masterRef.current = master; filterRef.current = lowpass; delayRef.current = delay; delayWetRef.current = wet;
    }
    if (ctxRef.current.state === "suspended") void ctxRef.current.resume();
    return ctxRef.current;
  }, []);

  const playPad = useCallback((key: string, time: number, baseVolume = 0.8) => {
    const context = getContext(); const output = masterRef.current;
    if (!context || !output) return;
    const setting = padSettingsRef.current[key] ?? { vol: 0.8, pitch: 0, muted: false };
    if (setting.muted) return;
    const volume = baseVolume * setting.vol;
    const rate = Math.pow(2, setting.pitch / 12);
    const envelope = (gain: GainNode, peak: number, duration: number) => {
      gain.gain.setValueAtTime(peak, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
    };
    const noise = (duration: number) => {
      const length = Math.max(1, Math.floor(context.sampleRate * duration));
      const buffer = context.createBuffer(1, length, context.sampleRate); const data = buffer.getChannelData(0);
      for (let index = 0; index < length; index += 1) data[index] = Math.random() * 2 - 1;
      return buffer;
    };
    const tone = (frequency: number, wave: OscillatorType, duration: number, peak = volume) => {
      const oscillator = context.createOscillator(); const gain = context.createGain(); oscillator.type = wave;
      oscillator.frequency.setValueAtTime(frequency * rate, time); envelope(gain, peak, duration);
      oscillator.connect(gain); gain.connect(output); oscillator.start(time); oscillator.stop(time + duration + 0.04);
    };
    if (key === "Kick") { const oscillator = context.createOscillator(); const gain = context.createGain(); oscillator.type = "sine"; oscillator.frequency.setValueAtTime(150 * rate, time); oscillator.frequency.exponentialRampToValueAtTime(38 * rate, time + 0.11); envelope(gain, volume, 0.32); oscillator.connect(gain); gain.connect(output); oscillator.start(time); oscillator.stop(time + 0.35); }
    else if (key === "808") { const oscillator = context.createOscillator(); const gain = context.createGain(); oscillator.type = "sine"; oscillator.frequency.setValueAtTime(120 * rate, time); oscillator.frequency.exponentialRampToValueAtTime(32 * rate, time + 0.4); envelope(gain, volume, 0.65); oscillator.connect(gain); gain.connect(output); oscillator.start(time); oscillator.stop(time + 0.7); }
    else if (key === "Tom") tone(220, "triangle", 0.3, volume * 0.8);
    else if (key === "Cowbell") { tone(540, "square", 0.16, volume * 0.28); tone(800, "square", 0.16, volume * 0.28); }
    else if (key === "Rim") tone(900, "square", 0.03, volume * 0.35);
    else if (key === "Snare" || key === "Clap" || key === "HatClosed" || key === "HatOpen" || key === "Crash" || key === "Shaker") {
      const duration = key === "Crash" ? 1.2 : key === "HatOpen" ? 0.35 : key === "HatClosed" ? 0.05 : key === "Shaker" ? 0.08 : key === "Clap" ? 0.12 : 0.18;
      const source = context.createBufferSource(); source.buffer = noise(duration); source.playbackRate.value = rate;
      const filter = context.createBiquadFilter(); filter.type = key === "Snare" || key === "Clap" || key === "Shaker" ? "bandpass" : "highpass";
      filter.frequency.value = (key === "HatClosed" || key === "HatOpen" ? 7500 : key === "Crash" ? 4000 : key === "Shaker" ? 6000 : key === "Clap" ? 1100 : 1800) * rate;
      const gain = context.createGain(); envelope(gain, volume * (key === "Crash" ? 0.5 : key.startsWith("Hat") ? 0.4 : 0.7), duration); source.connect(filter); filter.connect(gain); gain.connect(output); source.start(time);
      if (key === "Snare") tone(180, "triangle", 0.09, volume * 0.55);
      if (key === "Clap") [0.03, 0.07].forEach((offset) => { const clap = context.createBufferSource(); clap.buffer = noise(0.12); const clapGain = context.createGain(); clapGain.gain.setValueAtTime(volume * 0.35, time + offset); clapGain.gain.exponentialRampToValueAtTime(0.001, time + offset + 0.08); clap.connect(clapGain); clapGain.connect(output); clap.start(time + offset); });
    } else if (key === "Sampler" && sampleBufferRef.current) { const source = context.createBufferSource(); source.buffer = sampleBufferRef.current; source.playbackRate.value = rate; const gain = context.createGain(); gain.gain.value = volume; source.connect(gain); gain.connect(output); source.start(time); }
  }, [getContext]);

  const playSynth = useCallback((frequency: number, time: number, type: TrackType = "lead", volume = 0.5) => {
    const context = getContext(); const output = masterRef.current;
    if (!context || !output) return;
    const oscillator = context.createOscillator(); const second = context.createOscillator(); const gain = context.createGain(); const tone = context.createBiquadFilter();
    oscillator.type = type === "bass" ? "sine" : type === "pad" ? "triangle" : "sawtooth"; second.type = "sawtooth"; oscillator.frequency.value = frequency; second.frequency.value = frequency * 1.005;
    const duration = type === "pad" ? 0.8 : type === "pluck" ? 0.18 : type === "bass" ? 0.4 : 0.3; tone.type = "lowpass"; tone.frequency.value = type === "pad" ? 1200 : 3200; gain.gain.setValueAtTime(0, time); gain.gain.linearRampToValueAtTime(volume, time + 0.01); gain.gain.exponentialRampToValueAtTime(0.001, time + duration); oscillator.connect(tone); second.connect(tone); tone.connect(gain); gain.connect(output); oscillator.start(time); second.start(time); oscillator.stop(time + duration + 0.05); second.stop(time + duration + 0.05);
    if (delayRef.current && delayWetRef.current) { const delayed = context.createGain(); delayed.gain.value = delayAmt * 0.4; gain.connect(delayed); delayed.connect(delayRef.current); }
  }, [delayAmt, getContext]);

  const updatePad = (key: string, patch: Partial<PadSetting>) => setPadSettings((current) => ({ ...current, [key]: { ...current[key], ...patch } }));
  const resetPads = () => setPadSettings(Object.fromEntries(PAD_KEYS.map((key) => [key, { vol: 0.8, pitch: 0, muted: false }])) as PadSettings);
  const saveTrackName = (trackIndex: number) => { const clean = editName.trim(); if (clean) setTracks((current) => current.map((track, index) => index === trackIndex ? { ...track, name: clean.slice(0, 20) } : track)); setEditingTrack(null); };


  const scheduleStep = useCallback((step: number, time: number) => {
    const currentTracks = tracksRef.current; const anySolo = currentTracks.some((track) => track.solo);
    currentTracks.forEach((track, index) => {
      if (!track.steps[step] || track.muted || (anySolo && !track.solo)) return;
      const volume = track.vol * energyRef.current;
      if (index === 0) playPad("Kick", time, volume); else if (index === 1) playPad("Snare", time, volume); else if (index === 2) playPad("HatClosed", time, volume); else if (index === 3) playSynth(55, time, "bass", volume * 0.7); else if (index === 4) playSynth((NOTE_FREQ[`C${octaveRef.current}`] || 261.63) * Math.pow(2, [0, 3, 7, 10][step % 4] / 12), time, "lead", volume * 0.6); else if (index === 5) playSynth(NOTE_FREQ[`C${octaveRef.current}`] || 261.63, time, "pad", volume * 0.4); else if (index === 6) playSynth((NOTE_FREQ[`E${octaveRef.current}`] || 329.63) * Math.pow(2, [0, 7][step % 2] / 12), time, "pluck", volume * 0.5); else playPad("Sampler", time, volume);
    });
  }, [playPad, playSynth]);

  useEffect(() => {
    if (!playing) return;
    const context = getContext(); if (!context) return;
    nextNoteRef.current = context.currentTime + 0.06; stepRef.current = 0;
    const tick = () => { const secondsPerBeat = 60 / bpmRef.current / 4; while (nextNoteRef.current < context.currentTime + 0.12) { const step = stepRef.current % STEPS; const scheduled = nextNoteRef.current + (step % 2 === 1 ? secondsPerBeat * swingRef.current : 0); scheduleStep(step, scheduled); window.setTimeout(() => setCurrentStep(step), Math.max(0, (scheduled - context.currentTime) * 1000)); nextNoteRef.current += secondsPerBeat; stepRef.current += 1; } animationRef.current = window.requestAnimationFrame(tick); };
    animationRef.current = window.requestAnimationFrame(tick);
    return () => { if (animationRef.current !== null) window.cancelAnimationFrame(animationRef.current); };
  }, [getContext, playing, scheduleStep]);

  useEffect(() => () => { if (animationRef.current !== null) window.cancelAnimationFrame(animationRef.current); void ctxRef.current?.close(); }, []);

  const recordHit = (trackIndex: number) => { if (!recordingRef.current) return; const step = stepRef.current % STEPS; setTracks((current) => current.map((track, index) => index === trackIndex ? { ...track, steps: track.steps.map((active, stepIndex) => stepIndex === step ? true : active) } : track)); };
  const hitPad = (key: string) => { const context = getContext(); if (!context) return; playPad(key, context.currentTime); const map: Record<string, number> = { Kick: 0, Snare: 1, Clap: 1, HatClosed: 2, HatOpen: 2, "808": 3, Tom: 0, Cowbell: 2, Crash: 2, Rim: 1, Shaker: 2, Sampler: 7 }; recordHit(map[key] ?? selectedTrack); };
  const hitKey = (note: string) => { const context = getContext(); if (!context || !NOTE_FREQ[note]) return; playSynth(NOTE_FREQ[note], context.currentTime, "lead", 0.6); recordHit(4); };
  const loadGenre = (index: number) => { setGenreIdx(index); setBpm(GENRES[index].bpm); setTracks((current) => current.map((track, trackIndex) => ({ ...track, steps: [...GENRES[index].pattern[trackIndex]] }))); };
  const shownGenres = useMemo(() => genreFilter === "Featured" ? GENRES.filter((genre) => genre.cat === "EDM" || (genre.cat === "Urban" && ["Hip Hop 92", "Trap 140", "Drill 142", "Dancehall 105", "Afrobeats 110"].includes(genre.name))) : GENRES, [genreFilter]);
  const toggleStep = (trackIndex: number, stepIndex: number) => setTracks((current) => current.map((track, index) => index === trackIndex ? { ...track, steps: track.steps.map((active, currentStepIndex) => currentStepIndex === stepIndex ? !active : active) } : track));
  const clearTrack = (trackIndex: number) => setTracks((current) => current.map((track, index) => index === trackIndex ? { ...track, steps: empty() } : track));
  const clearAll = () => setTracks((current) => current.map((track) => ({ ...track, steps: empty() })));
  const resetGenre = () => loadGenre(genreIdx);
  const onSampleFile = async (event: React.ChangeEvent<HTMLInputElement>) => { const file = event.target.files?.[0]; if (!file) return; const context = getContext(); if (!context) return; sampleBufferRef.current = await context.decodeAudioData(await file.arrayBuffer()); setSampleName(file.name); };
  const exportWav = () => { const sampleRate = 44100; const duration = (60 / bpm) * 4; const samples = new Float32Array(Math.floor(sampleRate * duration)); tracks.forEach((track) => { if (track.muted) return; track.steps.forEach((active, step) => { if (!active) return; const start = Math.floor(step * (60 / bpm / 4) * sampleRate); const length = Math.min(2200, samples.length - start); for (let index = 0; index < length; index += 1) samples[start + index] += (Math.random() * 2 - 1) * (1 - index / length) * track.vol * 0.22; }); }); const link = document.createElement("a"); link.href = URL.createObjectURL(encodeWav(samples, sampleRate)); link.download = `pacinsession-${GENRES[genreIdx].name.replace(/\s+/g, "-").toLowerCase()}.wav`; link.click(); URL.revokeObjectURL(link.href); };

  return <main className="pacin-session-page" style={{ "--pacin-session-navy": "#0A1A3A", "--pacin-session-orange": "#FF7A00", "--pacin-session-teal": "#00C2A8", "--pacin-session-magenta": "#FF2E88" } as React.CSSProperties}>
    <header className="pacin-session-header"><button type="button" className="pacin-session-back" onClick={() => navigate("/")}><ArrowLeft size={18} /> Back to PacinGame</button><div className="pacin-session-brand"><img src={PACINSESSION_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><div><span>WORKSHOP · EDM + URBAN FOCUS</span><h1>PacinSession</h1></div></div><div className="pacin-session-header-actions"><button type="button" className="pacin-session-play" onClick={() => setPlaying((value) => !value)}>{playing ? <><Square size={16} /> STOP</> : <><Play size={16} /> PLAY</>}</button><button type="button" className={`pacin-session-record${recording ? " is-recording" : ""}`} onClick={() => { getContext(); setRecording((value) => !value); setPlaying(true); }}>● {recording ? "REC ON" : "REC"}</button></div></header>
    <section className="pacin-session-hero"><div><span className="pacin-session-kicker">EDM + Urban Focus · All Genres · 8-Track Combo Pad + Synth</span><h2>Build a beat, record a gesture, and shape the energy.</h2><p>One audio engine for pads, synth keys, sampler input, sequencing, and local WAV export.</p></div><div className="pacin-session-status"><strong>{GENRES[genreIdx].name}</strong><span>{bpm} BPM · Step {currentStep + 1}/{STEPS}</span></div></section>
    <section className="pacin-session-controls"><div className="pacin-session-genre-card"><div className="pacin-session-control-head"><span>GENRE — EDM + URBAN FOCUS · ALL GENRES SUPPORTED</span><div><button type="button" className={genreFilter === "Featured" ? "active" : ""} onClick={() => setGenreFilter("Featured")}>★ FEATURED</button><button type="button" className={genreFilter === "All" ? "active teal" : ""} onClick={() => setGenreFilter("All")}>ALL GENRES ({GENRES.length})</button></div></div><div className="pacin-session-genre-list">{shownGenres.map((genre) => { const index = GENRES.indexOf(genre); return <button type="button" key={genre.name} className={index === genreIdx ? "selected" : ""} onClick={() => loadGenre(index)}>{genre.name}</button>; })}</div><small>Featured keeps EDM and Urban first. All Genres also includes Reggae, Soca, R&amp;B, Pop, Gospel, Amapiano, Kompa, and Calypso.</small></div><label className="pacin-session-slider">BPM <b>{bpm}</b><input type="range" min="70" max="160" value={bpm} onChange={(event) => setBpm(Number(event.target.value))} /></label><label className="pacin-session-slider">SWING <b>{Math.round(swing * 100)}%</b><input type="range" min="0" max="0.4" step="0.01" value={swing} onChange={(event) => setSwing(Number(event.target.value))} /></label><label className="pacin-session-slider">ENERGY <b>{Math.round(energy * 100)}%</b><input type="range" min="0.2" max="1" step="0.05" value={energy} onChange={(event) => setEnergy(Number(event.target.value))} /></label><label className="pacin-session-slider">FILTER <b>{Math.round(filter * 100)}%</b><input type="range" min="0.2" max="1" step="0.05" value={filter} onChange={(event) => { const value = Number(event.target.value); setFilter(value); if (filterRef.current) filterRef.current.frequency.value = value * 10000; }} /></label><label className="pacin-session-slider">DELAY <b>{Math.round(delayAmt * 100)}%</b><input type="range" min="0" max="0.8" step="0.05" value={delayAmt} onChange={(event) => { const value = Number(event.target.value); setDelayAmt(value); if (delayWetRef.current) delayWetRef.current.gain.value = value; }} /></label></section>
    <section className="pacin-session-controller"><div className="pacin-session-section-heading"><span>🎛 COMBO CONTROLLER — PADS + SYNTH</span><small>Selected: <b style={{ color: tracks[selectedTrack].color }}>{tracks[selectedTrack].name}</b><button type="button" onClick={() => { setEditingTrack(selectedTrack); setEditName(tracks[selectedTrack].name); }} className="pacin-session-pencil">✏️</button> · Tap to play{recording ? " and record" : ""}</small></div><div className="pacin-session-controller-grid"><div className="pacin-session-pads">{PADS.map(([label, key, color]) => <button type="button" key={label} onClick={() => hitPad(key)} style={{ "--pad-color": color } as React.CSSProperties}>{label}<small>PAD</small></button>)}</div><div className="pacin-session-keyboard-wrap"><div className="pacin-session-octave"><span>OCTAVE</span><button type="button" onClick={() => setOctave((value) => Math.max(3, value - 1))}>−</button><b>C{octave}–B{octave + 1}</b><button type="button" onClick={() => setOctave((value) => Math.min(5, value + 1))}>+</button></div><div className="pacin-session-keyboard">{[octave, octave + 1].flatMap((currentOctave) => NOTES.filter((note) => !note.includes("#")).map((note) => <button type="button" key={`${note}${currentOctave}`} onClick={() => hitKey(`${note}${currentOctave}`)}>{note}</button>))}</div><div className="pacin-session-black-keys">{[octave, octave + 1].flatMap((currentOctave) => NOTES.filter((note) => note.includes("#")).map((note) => <button type="button" key={`${note}${currentOctave}`} onClick={() => hitKey(`${note}${currentOctave}`)}>{note}</button>))}</div></div></div><div className="pacin-session-sampler"><b>🎤 SAMPLER · TRACK 8</b><label>Choose Audio File<input type="file" accept="audio/*" onChange={onSampleFile} /></label><span>{sampleName || "No sample loaded — choose MP3/WAV"}</span><button type="button" onClick={() => hitPad("Sampler")}>▶ Play Sample</button><small>Files stay on this device.</small></div></section>
    <section className="pacin-session-pad-mixer"><div className="pacin-session-mixer-head"><strong>🎚 PAD MIXER — VOLUME + PITCH PER PAD</strong><button type="button" onClick={resetPads}>Reset All Pads</button><small>Pitch −12 to +12 · settings affect live pads and sequencer playback</small></div><div className="pacin-session-mixer-grid">{PADS.map(([label, key, color]) => { const setting = padSettings[key]; return <div className="pacin-session-mixer-card" key={key} style={{ "--pad-color": color } as React.CSSProperties}><div className="pacin-session-mixer-title"><button type="button" onClick={() => hitPad(key)}>▶ {label}</button><button type="button" onClick={() => updatePad(key, { muted: !setting.muted })} className={setting.muted ? "muted" : ""}>{setting.muted ? "MUTED" : "MUTE"}</button></div><label>VOL {Math.round(setting.vol * 100)}%<input type="range" min="0" max="1" step="0.05" value={setting.vol} onChange={(event) => updatePad(key, { vol: Number(event.target.value) })} /></label><label>PITCH {setting.pitch > 0 ? `+${setting.pitch}` : setting.pitch}<input type="range" min="-12" max="12" step="1" value={setting.pitch} onChange={(event) => updatePad(key, { pitch: Number(event.target.value) })} /></label></div>; })}</div></section>
    <section className="pacin-session-sequencer"><div className="pacin-session-section-heading"><span>8-TRACK SEQUENCER</span><small>Tap steps to program · Step {currentStep + 1}/{STEPS}</small></div>{tracks.map((track, trackIndex) => <div className="pacin-session-track" key={track.id}>{editingTrack === trackIndex ? <input autoFocus value={editName} maxLength={20} onChange={(event) => setEditName(event.target.value)} onBlur={() => saveTrackName(trackIndex)} onKeyDown={(event) => { if (event.key === "Enter") saveTrackName(trackIndex); if (event.key === "Escape") setEditingTrack(null); }} className="pacin-session-track-edit" style={{ "--track-color": track.color } as React.CSSProperties} /> : <button type="button" className="pacin-session-track-name" onClick={() => setSelectedTrack(trackIndex)} onDoubleClick={() => { setEditingTrack(trackIndex); setEditName(track.name); }} style={{ "--track-color": track.color } as React.CSSProperties} title="Tap to select · Double-click to rename">{track.name}<span>✏️</span></button>}<div className="pacin-session-steps">{track.steps.map((active, step) => <button type="button" key={step} aria-label={`${track.name} step ${step + 1}`} onClick={() => toggleStep(trackIndex, step)} className={`${active ? "active" : ""} ${currentStep === step && playing ? "current" : ""}`} style={{ "--track-color": track.color } as React.CSSProperties} />)}<button type="button" onClick={() => setTracks((current) => current.map((item, index) => index === trackIndex ? { ...item, muted: !item.muted } : item))} className={track.muted ? "on" : ""}>M</button><button type="button" onClick={() => setTracks((current) => current.map((item, index) => index === trackIndex ? { ...item, solo: !item.solo } : item))} className={track.solo ? "on solo" : ""}>S</button><button type="button" onClick={() => clearTrack(trackIndex)}>CLR</button></div></div>)}<div className="pacin-session-sequencer-actions"><button type="button" onClick={clearAll}><Trash2 size={15} /> Clear All</button><button type="button" onClick={resetGenre}><RotateCcw size={15} /> Reset to {GENRES[genreIdx].name}</button><button type="button" className="export" onClick={exportWav}><Download size={15} /> Export WAV</button></div></section>
  </main>;
}
