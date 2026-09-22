import React, { useEffect, useMemo, useState } from "react";
import { useHaptics } from "@/contexts/HapticsContext";

export const PACIN_POP_BUBBLE_COUNT = 40;
export const PACIN_POP_BEST_KEY = "pacinpop_best";

export function createPopGrid(size = PACIN_POP_BUBBLE_COUNT) { return Array.from({ length: size }, () => false); }

export default function PacinPop() {
  const { vibrate } = useHaptics();
  const [grid, setGrid] = useState(() => createPopGrid());
  const [popped, setPopped] = useState(0);
  const [best, setBest] = useState(0);
  const [round, setRound] = useState(1);

  useEffect(() => {
    const stored = Number(window.localStorage.getItem(PACIN_POP_BEST_KEY) ?? 0);
    if (Number.isFinite(stored)) setBest(stored);
  }, []);

  const remaining = useMemo(() => grid.filter(value => !value).length, [grid]);
  const pop = (index: number) => {
    if (grid[index]) return;
    const next = [...grid]; next[index] = true;
    const nextPopped = popped + 1;
    setGrid(next); setPopped(nextPopped); vibrate("tap");
    if (nextPopped > best) { setBest(nextPopped); window.localStorage.setItem(PACIN_POP_BEST_KEY, String(nextPopped)); }
    if (next.every(Boolean)) {
      vibrate("complete");
      window.setTimeout(() => { setGrid(createPopGrid()); setRound(value => value + 1); }, 300);
    }
  };
  const reset = () => { setGrid(createPopGrid()); setPopped(0); setRound(1); vibrate("progress"); };

  return <main className="mx-auto flex min-h-[75vh] w-full max-w-3xl flex-col rounded-3xl border-2 border-cyan-400 bg-[#070e22] p-4 font-mono text-white shadow-2xl sm:p-6"><header className="mb-4 flex items-center gap-3"><div className="grid h-12 w-12 place-items-center rounded-xl border border-cyan-300/50 bg-black/30 text-2xl">🫧</div><div><h1 className="text-xl font-black text-white [text-shadow:1px_1px_0_#000]">PacinPop // DECOMPRESS</h1><p className="text-[10px] uppercase tracking-widest text-cyan-300">{popped} pops · best: {best} · wrap {round} · {remaining} active</p></div></header><section className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-white/10 bg-black/25 p-4"><div className="grid w-full max-w-xl grid-cols-5 gap-2 sm:grid-cols-8 sm:gap-3">{grid.map((isPopped, index) => <button type="button" key={index} aria-label={isPopped ? `Bubble ${index + 1} popped` : `Pop bubble ${index + 1}`} onClick={() => pop(index)} className={`aspect-square rounded-full border-2 transition duration-150 active:scale-90 ${isPopped ? "border-transparent bg-[#070e22] opacity-20" : "border-[#2a3a5a] bg-[#1a2747] shadow-[inset_0_0_0_8px_#172441,0_4px_12px_rgba(0,0,0,.35)] hover:scale-105 hover:border-cyan-300"}`}><span className={isPopped ? "hidden" : "mx-auto block h-1/2 w-1/2 rounded-full bg-[#2e4a7a]"} /></button>)}</div><button type="button" onClick={reset} className="mt-6 rounded-xl border border-pink-400 bg-[#1a2747] px-5 py-3 text-xs font-black tracking-widest text-pink-300 hover:bg-pink-400/10">RESET WRAP</button></section></main>;
}
