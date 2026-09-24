import React, { useEffect, useMemo, useRef, useState } from "react";
import { useHaptics } from "@/contexts/HapticsContext";
import { useSound } from "@/contexts/SoundContext";

export const PACIN_POP_BUBBLE_COUNT = 40;
export const PACIN_POP_BEST_KEY = "pacinpop_best";
export function createPopGrid(size = PACIN_POP_BUBBLE_COUNT) { return Array.from({ length: size }, () => false); }

function playPopSound(contextRef: React.MutableRefObject<AudioContext | null>, combo: number, bubbleIndex: number, soundEnabled: boolean) {
  if (!soundEnabled) return;
  const AudioContextConstructor = window.AudioContext ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextConstructor) return;
  const context = contextRef.current ?? new AudioContextConstructor();
  contextRef.current = context;
  void context.resume();
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = bubbleIndex % 3 === 0 ? "sine" : bubbleIndex % 3 === 1 ? "triangle" : "square";
  oscillator.frequency.setValueAtTime(Math.min(220 + bubbleIndex * 47 + combo * 8 + Math.random() * 20, 1100), context.currentTime);
  gain.gain.setValueAtTime(0.0001, context.currentTime);
  gain.gain.exponentialRampToValueAtTime(Math.min(0.035 + combo * 0.004, 0.075), context.currentTime + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.11);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(); oscillator.stop(context.currentTime + 0.13);
}

export default function PacinPop() {
  const { vibrate } = useHaptics();
  const { soundEnabled } = useSound();
  const [grid, setGrid] = useState(() => createPopGrid());
  const [popped, setPopped] = useState(0);
  const [best, setBest] = useState(0);
  const [round, setRound] = useState(1);
  const [combo, setCombo] = useState(0);
  const [burstIndex, setBurstIndex] = useState<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    const stored = Number(window.localStorage.getItem(PACIN_POP_BEST_KEY) ?? 0);
    if (Number.isFinite(stored)) setBest(stored);
    return () => { const context = audioContextRef.current; if (context && context.state !== "closed") void context.close(); audioContextRef.current = null; };
  }, []);

  const remaining = useMemo(() => grid.filter(value => !value).length, [grid]);
  const pop = (index: number) => {
    if (grid[index]) return;
    const next = [...grid]; next[index] = true;
    const nextPopped = popped + 1;
    const nextCombo = combo + 1;
    setGrid(next); setPopped(nextPopped); setCombo(nextCombo); setBurstIndex(index);
    playPopSound(audioContextRef, nextCombo, index, soundEnabled);
    vibrate(nextCombo >= 5 ? "pop" : nextCombo >= 2 ? "progress" : "lightTap");
    window.setTimeout(() => setBurstIndex(value => value === index ? null : value), 420);
    if (nextPopped > best) { setBest(nextPopped); window.localStorage.setItem(PACIN_POP_BEST_KEY, String(nextPopped)); }
    if (next.every(Boolean)) {
      vibrate("goal");
      window.setTimeout(() => { setGrid(createPopGrid()); setRound(value => value + 1); setCombo(0); }, 460);
    }
  };
  const reset = () => { setGrid(createPopGrid()); setPopped(0); setCombo(0); setBurstIndex(null); setRound(1); vibrate("progress"); };

  return <main className="mx-auto flex min-h-[75vh] w-full max-w-3xl flex-col rounded-3xl border-2 border-cyan-400 bg-[#070e22] p-4 font-mono text-white shadow-2xl sm:p-6"><style>{`@keyframes pacin-pop-wobble{0%,100%{transform:translate(0,0) rotate(0)}25%{transform:translate(2px,-3px) rotate(2deg)}50%{transform:translate(-2px,2px) rotate(-2deg)}75%{transform:translate(1px,3px) rotate(1deg)}}@keyframes pacin-pop-squash{0%{transform:scale(1)}16%{transform:scale(.65)}44%{transform:scale(1.45)}100%{transform:scale(0);opacity:.12}}@keyframes pacin-pop-burst{0%{transform:scale(.3);opacity:1}100%{transform:scale(1.9);opacity:0}}`}</style><header className="mb-4 flex items-center gap-3"><div className="grid h-12 w-12 place-items-center rounded-xl border border-cyan-300/50 bg-black/30 text-2xl">🫧</div><div><h1 className="text-xl font-black text-white [text-shadow:1px_1px_0_#000]">PacinPop // DECOMPRESS</h1><p className="text-[10px] uppercase tracking-widest text-cyan-300">{popped} pops · combo: {combo} · best: {best} · wrap {round} · {remaining} active</p></div></header><section className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-white/10 bg-black/25 p-4"><div className="grid w-full max-w-xl grid-cols-5 gap-2 sm:grid-cols-8 sm:gap-3">{grid.map((isPopped, index) => <button type="button" key={index} aria-label={isPopped ? `Bubble ${index + 1} popped` : `Pop bubble ${index + 1}`} onClick={() => pop(index)} className={`relative aspect-square rounded-full border-2 transition duration-150 active:scale-90 ${isPopped ? "border-transparent bg-[#070e22] opacity-20" : "border-[#2a3a5a] bg-[#1a2747] shadow-[inset_0_0_0_8px_#172441,0_4px_12px_rgba(0,0,0,.35)] hover:scale-105 hover:border-cyan-300"}`}><span className={isPopped ? "hidden" : "mx-auto block h-1/2 w-1/2 rounded-full bg-[#2e4a7a] [animation:pacin-pop-wobble_2.4s_ease-in-out_infinite]"} style={{ animationDelay: `${(index % 7) * -0.22}s` }} />{isPopped && <span className="pointer-events-none absolute inset-1/4 rounded-full border-2 border-cyan-200 [animation:pacin-pop-squash_355ms_ease-out_forwards]" />}{burstIndex === index && <span className="pointer-events-none absolute inset-1/4 rounded-full border-2 border-pink-300 [animation:pacin-pop-burst_420ms_ease-out_forwards]" />}</button>)}</div><p className="mt-4 text-center text-[10px] uppercase tracking-widest text-slate-500">Tap the bubbles · combo pitch rises with every pop</p><button type="button" onClick={reset} className="mt-4 rounded-xl border border-pink-400 bg-[#1a2747] px-5 py-3 text-xs font-black tracking-widest text-pink-300 hover:bg-pink-400/10">RESET WRAP</button></section></main>;
}
