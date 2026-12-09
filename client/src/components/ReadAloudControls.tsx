import { Pause, Play, Square, Volume2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

type VoiceChoice = "ry" | "robot1" | "robot2" | "robot3";
export type SpeedChoice = "slow" | "normal" | "fast";

export const SPEED_PROFILES: Record<SpeedChoice, { rate: number; pitch: number; label: string }> = {
  slow: { rate: 0.6, pitch: 0.72, label: "Slow" },
  normal: { rate: 1, pitch: 1, label: "Normal" },
  fast: { rate: 1.6, pitch: 1.24, label: "Fast" },
};
const VOICE_LABELS: Record<VoiceChoice, string> = {
  ry: "Ry (Robot 1)",
  robot1: "Robot 1 Clear/Calm",
  robot2: "Robot 2 Fast/Fun",
  robot3: "Robot 3 Deep/Storyteller",
};

/** Convert editor markup and list notation into natural, complete speech text. */
export function normalizeSpeechText(value: string): string {
  const withoutMarkup = value
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'");
  return withoutMarkup
    .split(/\r?\n/)
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed) return "";
      const checklist = trimmed.match(/^(?:\[\s*([xX✓])?\s*\]|[☑☒✅❌])\s*(.*)$/);
      if (checklist) return `Check, ${checklist[2] || "item"}`;
      const numbered = trimmed.match(/^(\d+)[.)]\s*(.*)$/);
      if (numbered) return `${numbered[1]}. ${numbered[2]}`;
      const alphabetical = trimmed.match(/^([A-Za-z])[.)]\s*(.*)$/);
      if (alphabetical) return `${alphabetical[1]}. ${alphabetical[2]}`;
      return trimmed;
    })
    .filter(Boolean)
    .join("\n")
    .replace(/[•▪◦]/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

/** Split by list items first, then sentences, so no list item can be skipped. */
export function buildSpeechSegments(value: string): string[] {
  const normalized = normalizeSpeechText(value);
  if (!normalized) return [];
  return normalized
    .split(/\n+/)
    .flatMap((line) => /^\s*(?:\d+[.)]|[A-Za-z][.)])\s/.test(line) ? [line.trim()] : line.split(/(?<=[.!?])\s+/).map((part) => part.trim()).filter(Boolean));
}

function chooseVoice(choice: VoiceChoice) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return undefined;
  const voices = window.speechSynthesis.getVoices();
  const patterns: Record<VoiceChoice, RegExp> = {
    ry: /robot\s*1|google us english|samantha|daniel/i,
    robot1: /robot\s*1|google us english|samantha/i,
    robot2: /robot\s*2|alex|fred|en-us/i,
    robot3: /robot\s*3|daniel|victoria|en-gb/i,
  };
  return voices.find((candidate) => patterns[choice].test(`${candidate.name} ${candidate.voiceURI}`)) || voices.find((candidate) => /^en/i.test(candidate.lang));
}

export default function ReadAloudControls({ text, label = "Read Aloud", compact = false }: { text: string; label?: string; compact?: boolean }) {
  const segments = useMemo(() => buildSpeechSegments(text), [text]);
  const [speed, setSpeed] = useState<SpeedChoice>("normal");
  const [voice, setVoice] = useState<VoiceChoice>("robot1");
  const [index, setIndex] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  const indexRef = useRef(-1);
  const playingRef = useRef(false);
  const speedRef = useRef(speed);
  const voiceRef = useRef(voice);
  speedRef.current = speed;
  voiceRef.current = voice;

  useEffect(() => () => { window.speechSynthesis?.cancel(); }, []);

  const stop = () => {
    window.speechSynthesis?.cancel();
    playingRef.current = false;
    setPlaying(false);
    setPaused(false);
    indexRef.current = -1;
    setIndex(-1);
  };
  const speakAt = (nextIndex: number) => {
    if (!segments.length || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (nextIndex >= segments.length) { stop(); return; }
    indexRef.current = nextIndex;
    setIndex(nextIndex);
    const profile = SPEED_PROFILES[speedRef.current];
    const utterance = new SpeechSynthesisUtterance(segments[nextIndex]);
    utterance.rate = profile.rate;
    utterance.pitch = profile.pitch;
    utterance.volume = 1;
    utterance.voice = chooseVoice(voiceRef.current) || null;
    utterance.onend = () => { if (playingRef.current) speakAt(nextIndex + 1); };
    utterance.onerror = () => stop();
    window.speechSynthesis.speak(utterance);
  };
  const start = () => {
    window.speechSynthesis?.cancel();
    playingRef.current = true;
    setPlaying(true);
    setPaused(false);
    speakAt(0);
  };
  const togglePause = () => {
    if (!playing) return start();
    if (paused) { window.speechSynthesis.resume(); setPaused(false); }
    else { window.speechSynthesis.pause(); setPaused(true); }
  };
  const changeSpeed = (next: SpeedChoice) => {
    setSpeed(next);
    if (playing) {
      window.speechSynthesis.cancel();
      window.setTimeout(() => speakAt(Math.max(0, indexRef.current)), 0);
    }
  };

  return <div className={`read-aloud-control${compact ? " is-compact" : ""}`}>
    <div className="read-aloud-actions">
      <button type="button" onClick={togglePause} aria-label={playing && !paused ? `Pause ${label}` : `Read ${label}`}><Volume2 size={14} /> {playing && !paused ? <Pause size={14} /> : <Play size={14} />} {playing && !paused ? "Pause" : paused ? "Resume" : label}</button>
      {playing && <button type="button" onClick={stop} aria-label={`Stop ${label}`}><Square size={13} /> Stop</button>}
      <div className="read-aloud-speeds" role="group" aria-label="Read aloud speed">{(Object.keys(SPEED_PROFILES) as SpeedChoice[]).map((option) => <button key={option} type="button" className={speed === option ? "is-active" : ""} onClick={() => changeSpeed(option)} aria-pressed={speed === option}>{SPEED_PROFILES[option].label}</button>)}</div>
      <select value={voice} onChange={(event) => setVoice(event.target.value as VoiceChoice)} aria-label="Read aloud voice">{Object.entries(VOICE_LABELS).map(([key, value]) => <option key={key} value={key}>{value}</option>)}</select>
    </div>
    {playing && <div className="read-aloud-highlight" aria-live="polite">{segments.map((segment, segmentIndex) => <span className={segmentIndex === index ? "is-reading" : ""} key={`${segment}-${segmentIndex}`}>{segment} </span>)}</div>}
  </div>;
}
