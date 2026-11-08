import React, { useEffect, useMemo, useRef, useState } from "react";
import { useHaptics } from "@/contexts/HapticsContext";
import { useSound } from "@/contexts/SoundContext";

export const PACIN_POP_BUBBLE_COUNT = 40;
export const PACIN_POP_BEST_KEY = "pacinpop_best";
export type BubbleMode = "off" | "some" | "lots" | "all";
export type PopTarget = { bubble: boolean; size: "small" | "medium" | "large" };
export function createPopGrid(size = PACIN_POP_BUBBLE_COUNT) { return Array.from({ length: size }, () => false); }

const SIZE_PX: Record<PopTarget["size"], number> = { small: 48, medium: 72, large: 104 };
const POP_NAMES = ["Classic Pop", "Bubble Pop", "Big Pop", "Tiny Pop", "Sparkle Pop", "Squish Pop", "Double Pop", "Rainbow Pop"];

function makeTargets(mode: BubbleMode): PopTarget[] {
  const count = mode === "off" ? 0 : mode === "some" ? Math.round(PACIN_POP_BUBBLE_COUNT * .4) : mode === "lots" ? Math.round(PACIN_POP_BUBBLE_COUNT * .7) : PACIN_POP_BUBBLE_COUNT;
  const indexes = new Set<number>();
  while (indexes.size < count) indexes.add(Math.floor(Math.random() * PACIN_POP_BUBBLE_COUNT));
  const sizes: PopTarget["size"][] = ["small", "medium", "large"];
  return Array.from({ length: PACIN_POP_BUBBLE_COUNT }, (_, index) => ({ bubble: indexes.has(index), size: sizes[Math.floor(Math.random() * sizes.length)] }));
}

function playPopSound(contextRef: React.MutableRefObject<AudioContext | null>, target: PopTarget, combo: number, enabled: boolean, classicOnly: boolean, previous: React.MutableRefObject<number>, volume: number) { return playVariedPop(contextRef, target, combo, enabled, classicOnly, previous, volume); }

function playVariedPop(contextRef: React.MutableRefObject<AudioContext | null>, target: PopTarget, combo: number, enabled: boolean, classicOnly: boolean, previous: React.MutableRefObject<number>, volume: number) {
  if (!enabled) return;
  const AC = window.AudioContext ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return;
  const context = contextRef.current ?? new AC(); contextRef.current = context; void context.resume();
  let sound = target.bubble ? (Math.random() < .5 ? 1 : 4) : target.size === "large" ? 2 : target.size === "small" ? 3 : [0, 5][Math.floor(Math.random() * 2)];
  if (combo >= 5) sound = 7;
  if (classicOnly) sound = 0;
  if (sound === previous.current && sound !== 0) sound = (sound + 1) % 6;
  previous.current = sound;
  const now = context.currentTime;
  const frequencies = [520, 760, 300, 1050, 680, 420, 500, 523][sound];
  const osc = context.createOscillator(); const gain = context.createGain();
  osc.type = sound === 5 ? "triangle" : sound === 2 ? "sawtooth" : "sine";
  osc.frequency.setValueAtTime(frequencies, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(Math.min(.18, volume * (target.bubble ? .6 : target.size === "large" ? .85 : .7)), now + .008);
  gain.gain.exponentialRampToValueAtTime(.0001, now + .18);
  osc.connect(gain).connect(context.destination); osc.start(now); osc.stop(now + .2);
  if (sound === 6) { const second = context.createOscillator(); second.frequency.value = frequencies * 1.25; second.connect(gain); second.start(now + .07); second.stop(now + .18); }
  if (sound === 7) { const chime = context.createOscillator(); const cg = context.createGain(); chime.frequency.setValueAtTime(523, now); chime.frequency.exponentialRampToValueAtTime(1046, now + .22); cg.gain.setValueAtTime(.0001, now); cg.gain.exponentialRampToValueAtTime(.06, now + .03); cg.gain.exponentialRampToValueAtTime(.0001, now + .28); chime.connect(cg).connect(context.destination); chime.start(now); chime.stop(now + .3); }
}

export default function PacinPop() {
  const { vibrate } = useHaptics(); const { soundEnabled } = useSound();
  const [mode, setMode] = useState<BubbleMode>(() => (window.localStorage.getItem("pacinpop_bubbles") as BubbleMode) || "some");
  const [targets, setTargets] = useState(() => makeTargets(mode)); const [grid, setGrid] = useState(() => createPopGrid());
  const [popped, setPopped] = useState(0); const [best, setBest] = useState(0); const [round, setRound] = useState(1); const [combo, setCombo] = useState(0); const [burstIndex, setBurstIndex] = useState<number | null>(null); const [classicOnly, setClassicOnly] = useState(false); const [volume, setVolume] = useState(.7); const audioContextRef = useRef<AudioContext | null>(null); const previousSound = useRef(-1);
  useEffect(() => { const stored = Number(window.localStorage.getItem(PACIN_POP_BEST_KEY) || 0); if (Number.isFinite(stored)) setBest(stored); return () => { const c = audioContextRef.current; if (c && c.state !== "closed") void c.close(); }; }, []);
  const remaining = useMemo(() => grid.filter((value) => !value).length, [grid]);
  const setBubbleMode = (next: BubbleMode) => { setMode(next); window.localStorage.setItem("pacinpop_bubbles", next); setTargets(makeTargets(next)); setGrid(createPopGrid()); setPopped(0); setCombo(0); };
  const pop = (index: number) => { if (grid[index]) return; const next = [...grid]; next[index] = true; const nextPopped = popped + 1; const nextCombo = combo + 1; setGrid(next); setPopped(nextPopped); setCombo(nextCombo); setBurstIndex(index); const target = targets[index]; playPopSound(audioContextRef, target, nextCombo, soundEnabled, classicOnly, previousSound, volume); vibrate(nextCombo >= 5 ? "pop" : nextCombo >= 2 ? "progress" : "lightTap"); window.setTimeout(() => setBurstIndex((value) => value === index ? null : value), 420); if (nextPopped > best) { setBest(nextPopped); window.localStorage.setItem(PACIN_POP_BEST_KEY, String(nextPopped)); } if (next.every(Boolean)) { vibrate("goal"); window.setTimeout(() => { setGrid(createPopGrid()); setTargets(makeTargets(mode)); setRound((value) => value + 1); setCombo(0); }, 460); } };
  const reset = () => { setGrid(createPopGrid()); setTargets(makeTargets(mode)); setPopped(0); setCombo(0); setBurstIndex(null); setRound(1); vibrate("progress"); };
  return <main className="mx-auto flex min-h-[75vh] w-full max-w-3xl flex-col rounded-3xl border-2 border-cyan-400 bg-[#070e22] p-4 font-mono text-white shadow-2xl sm:p-6"><style>{`@keyframes pacin-pop-wobble{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(3px,-4px) scale(1.08)}}@keyframes pacin-pop-drift{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}@keyframes pacin-pop-squash{0%,100%{transform:scale(1)}50%{transform:scale(.88,1.12)}}@keyframes pacin-pop-burst{0%{transform:scale(.3);opacity:1}100%{transform:scale(1.9);opacity:0}}`}</style><header className="mb-4 flex flex-wrap items-center gap-3"><div className="grid h-12 w-12 place-items-center rounded-xl border border-cyan-300/50 bg-black/30 text-2xl">🫧</div><div className="min-w-0 flex-1"><h1 className="text-xl font-black text-white">PacinPop // DECOMPRESS</h1><p className="text-[10px] uppercase tracking-widest text-cyan-300">{popped} pops · combo: {combo} · best: {best} · wrap {round} · {remaining} active</p></div><label className="text-[9px] font-bold text-cyan-100">BUBBLES <select value={mode} onChange={(e) => setBubbleMode(e.target.value as BubbleMode)} className="rounded bg-[#142445] p-1 text-white"><option value="off">Off</option><option value="some">Some · 40%</option><option value="lots">Lots · 70%</option><option value="all">All</option></select></label></header><section className="mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-black/25 p-2 text-[10px]"><button type="button" onClick={() => setClassicOnly((v) => !v)} className="rounded border border-cyan-300 px-2 py-1">Pop sounds: {classicOnly ? "Classic only" : "Varied"}</button><label className="flex items-center gap-2">Volume <input aria-label="Pop volume" type="range" min="0" max="1" step=".05" value={volume} onChange={(e) => setVolume(Number(e.target.value))} /></label></section><section className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-white/10 bg-black/25 p-4"><div className="grid w-full max-w-xl grid-cols-5 gap-2 sm:grid-cols-8 sm:gap-3">{grid.map((isPopped, index) => { const target = targets[index]; const size = SIZE_PX[target.size]; return <button type="button" key={index} aria-label={isPopped ? `Target ${index + 1} popped` : `Pop ${target.bubble ? "soap bubble" : "target"} ${index + 1}`} onClick={() => pop(index)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); pop(index); } }} className={`relative aspect-square rounded-full border-2 transition duration-150 active:scale-90 ${isPopped ? "border-transparent bg-[#070e22] opacity-20" : target.bubble ? "border-white/90 bg-white/10 shadow-[0_0_16px_rgba(255,255,255,.35)]" : "border-[#2a3a5a] bg-[#1a2747] shadow-[inset_0_0_0_8px_#172441,0_4px_12px_rgba(0,0,0,.35)] hover:scale-105 hover:border-cyan-300"}`}><span className={isPopped ? "hidden" : target.bubble ? "mx-auto block rounded-full border border-white/80 bg-[radial-gradient(circle_at_28%_22%,white_0_5%,transparent_8%),conic-gradient(from_40deg,#ff7ac8,#6ee7ff,#8cffb0,#ffe28a,#ff7ac8)] opacity-75 [animation:pacin-pop-wobble_1.2s_ease-in-out_infinite,pacin-pop-drift_2.4s_ease-in-out_infinite]" : "mx-auto block h-1/2 w-1/2 rounded-full bg-[#2e4a7a]"} style={target.bubble ? { width: Math.min(size, 92), height: Math.min(size, 92), maxWidth: "100%", maxHeight: "100%", animationDelay: `${(index % 7) * -.12}s` } : undefined} />{isPopped && <span className="pointer-events-none absolute inset-1/4 rounded-full border-2 border-cyan-200 [animation:pacin-pop-burst_420ms_ease-out_forwards]" />}{burstIndex === index && <span className="pointer-events-none absolute inset-1/4 rounded-full border-2 border-pink-300 [animation:pacin-pop-burst_420ms_ease-out_forwards]" />}</button>; })}</div><p className="mt-4 text-center text-[10px] uppercase tracking-widest text-slate-400">Tap, press Enter, or press Space · bubbles pop in one tap</p><button type="button" onClick={reset} className="mt-4 rounded-xl border border-pink-400 bg-[#1a2747] px-5 py-3 text-xs font-black tracking-widest text-pink-300 hover:bg-pink-400/10">RESET WRAP</button></section></main>;
}
