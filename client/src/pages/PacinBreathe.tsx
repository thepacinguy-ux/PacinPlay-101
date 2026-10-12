import React, { useEffect, useState } from "react";
import { useHaptics } from "@/contexts/HapticsContext";
import RedBoxCompanion from "@/components/RedBoxCompanion";

export type BreathePhase = "INHALE" | "HOLD" | "EXHALE";
export const BREATHE_PHASE_MS: Record<BreathePhase, number> = { INHALE: 4000, HOLD: 1000, EXHALE: 4000 };

export default function PacinBreathe() {
  const { vibrate } = useHaptics();
  const [phase, setPhase] = useState<BreathePhase>("INHALE");
  const [cycles, setCycles] = useState(0);
  const [sync, setSync] = useState(0);
  const [running, setRunning] = useState(true);
  useEffect(() => { if (!running) return; let timeout: number; const advance = () => { if (phase === "INHALE") { setPhase("HOLD"); timeout = window.setTimeout(advance, BREATHE_PHASE_MS.HOLD); } else if (phase === "HOLD") { setPhase("EXHALE"); timeout = window.setTimeout(advance, BREATHE_PHASE_MS.EXHALE); } else { setCycles(value => value + 1); setSync(value => (value + 1) % 4); vibrate("calmPulse"); setPhase("INHALE"); timeout = window.setTimeout(advance, BREATHE_PHASE_MS.INHALE); } }; timeout = window.setTimeout(advance, BREATHE_PHASE_MS[phase]); return () => window.clearTimeout(timeout); }, [phase, running, vibrate]);
  const reset = () => { setPhase("INHALE"); setCycles(0); setSync(0); setRunning(true); vibrate("calmPulse"); };
  return <main className="mx-auto flex min-h-[75vh] w-full max-w-3xl flex-col rounded-3xl border-2 border-orange-400 bg-[#070e22] p-4 font-mono text-white shadow-2xl sm:p-6"><header><h1 className="text-xl font-black text-white [text-shadow:1px_1px_0_#000]">PacinBreathe // SYNC PROTOCOL</h1><p className="mt-1 text-[10px] uppercase tracking-widest text-[#7cffb2]">{cycles} cycles · {phase} · {running ? "ACTIVE" : "PAUSED"}</p></header><section className="flex flex-1 flex-col items-center justify-center"><div className={`relative grid h-72 w-72 place-items-center rounded-full border-2 border-violet-300/40 transition-all duration-[4000ms] ease-in-out ${running && phase === "INHALE" ? "scale-110" : running && phase === "EXHALE" ? "scale-75" : "scale-95"}`}><div className={`absolute h-56 w-56 rounded-full border-4 border-[#7cffb2] bg-[#1a2747] shadow-[0_0_35px_rgba(124,255,178,.45)] transition-transform duration-[4000ms] ease-in-out ${running && phase === "INHALE" ? "scale-110" : running && phase === "EXHALE" ? "scale-75" : "scale-95"}`} /><div className="relative z-10 text-center"><div className="text-2xl font-black tracking-[.25em]">{phase}</div><div className="mt-2 max-w-[150px] text-[10px] text-slate-400">Follow the circle. Let the breath set the pace.</div></div></div><div className="mt-8 flex gap-3">{Array.from({ length: 4 }, (_, index) => <span key={index} className={`h-3 w-3 rounded-full ${index < sync ? "bg-[#7cffb2]" : "bg-[#1a2747]"}`} />)}</div><div className="mt-8 flex gap-3"><button type="button" onClick={() => { setRunning(value => !value); vibrate("tap"); }} className="rounded-xl border border-[#7cffb2] bg-[#1a2747] px-5 py-3 text-xs font-black text-[#7cffb2]">{running ? "PAUSE BREATH" : "RESUME BREATH"}</button><button type="button" onClick={reset} className="rounded-xl border border-pink-400 bg-[#1a2747] px-5 py-3 text-xs font-black text-pink-300">RESET</button></div></section><RedBoxCompanion module="breathe" />
</main>;
}
