import { Pause, Play, Square, Volume2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

type VoiceChoice = "ry" | "robot1" | "robot2" | "robot3";
type SpeedChoice = "slow" | "normal" | "fast";

const SPEEDS: Record<SpeedChoice, number> = { slow: 0.78, normal: 1, fast: 1.25 };
const VOICE_LABELS: Record<VoiceChoice, string> = {
  ry: "Ry (Robot 1)",
  robot1: "Robot 1 Clear/Calm",
  robot2: "Robot 2 Fast/Fun",
  robot3: "Robot 3 Deep/Storyteller",
};

function chooseVoice(choice: VoiceChoice) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return undefined;
  const voices = window.speechSynthesis.getVoices();
  const patterns: Record<VoiceChoice, RegExp> = {
    ry: /robot\s*1|google us english|samantha|daniel/i,
    robot1: /robot\s*1|google us english|samantha/i,
    robot2: /robot\s*2|alex|fred|en-us/i,
    robot3: /robot\s*3|daniel|victoria|en-gb/i,
  };
  return voices.find((voice) => patterns[choice].test(`${voice.name} ${voice.voiceURI}`)) || voices.find((voice) => /^en/i.test(voice.lang));
}

export default function ReadAloudControls({ text, label = "Read Aloud", compact = false }: { text: string; label?: string; compact?: boolean }) {
  const sentences = useMemo(() => text.replace(/\s+/g, " ").trim().split(/(?<=[.!?])\s+/).filter(Boolean), [text]);
  const [speed, setSpeed] = useState<SpeedChoice>("normal");
  const [voice, setVoice] = useState<VoiceChoice>("robot1");
  const [index, setIndex] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  const indexRef = useRef(-1);
  const playingRef = useRef(false);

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
    if (!sentences.length || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (nextIndex >= sentences.length) { stop(); return; }
    indexRef.current = nextIndex;
    setIndex(nextIndex);
    const utterance = new SpeechSynthesisUtterance(sentences[nextIndex]);
    utterance.rate = SPEEDS[speed];
    utterance.voice = chooseVoice(voice) || null;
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

  return <div className={`read-aloud-control${compact ? " is-compact" : ""}`}>
    <div className="read-aloud-actions">
      <button type="button" onClick={togglePause} aria-label={playing && !paused ? `Pause ${label}` : `Read ${label}`}><Volume2 size={14} /> {playing && !paused ? <Pause size={14} /> : <Play size={14} />} {playing && !paused ? "Pause" : paused ? "Resume" : label}</button>
      {playing && <button type="button" onClick={stop} aria-label={`Stop ${label}`}><Square size={13} /> Stop</button>}
      <select value={speed} onChange={(event) => setSpeed(event.target.value as SpeedChoice)} aria-label="Read aloud speed"><option value="slow">Slow</option><option value="normal">Normal</option><option value="fast">Fast</option></select>
      <select value={voice} onChange={(event) => setVoice(event.target.value as VoiceChoice)} aria-label="Read aloud voice">{Object.entries(VOICE_LABELS).map(([key, value]) => <option key={key} value={key}>{value}</option>)}</select>
    </div>
    {playing && <div className="read-aloud-highlight" aria-live="polite">{sentences.map((sentence, sentenceIndex) => <span className={sentenceIndex === index ? "is-reading" : ""} key={`${sentence}-${sentenceIndex}`}>{sentence} </span>)}</div>}
  </div>;
}
