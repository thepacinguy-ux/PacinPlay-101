import { ArrowLeft, Sparkles } from "lucide-react";
import { useLocation } from "wouter";
import { PACINJONG_LOGO, PACINORBIT_LOGO, PACINROOTS_LOGO } from "@/const";

const MODULES = {
  roots: { name: "PacinRoots", bundle: "PacinFamily", style: "PLUSH RYGAN", logo: PACINROOTS_LOGO, description: "A local-first family tree and story keeper. Add people, photos, drawings, birthplaces, and one story at a time.", actions: ["ADD PERSON", "ADD STORY", "SHARE SAFELY"] },
  jong: { name: "PacinJong", bundle: "PacinParty", style: "GLOSSY DIGITAL RYGAN", logo: PACINJONG_LOGO, description: "MahJong in two modes: solitaire boards and a pass-and-play four-player table with classic, modern, and RyGan City tile designs.", actions: ["SOLITAIRE", "4-PLAYER TABLE", "TILE DESIGN"] },
  orbit: { name: "PacinOrbit", bundle: "PacinArcade", style: "CARTOON VECTOR RYGAN", logo: PACINORBIT_LOGO, description: "A 25-level space arcade run. Fly, collect stars, dodge asteroids, grab shields, and unlock ship colors at each boss milestone.", actions: ["START LEVEL 1", "2-PLAYER MODE", "SHIP COLORS"] },
} as const;

type ModuleKey = keyof typeof MODULES;

export default function PacinNewModule({ module }: { module: ModuleKey }) {
  const [, navigate] = useLocation();
  const item = MODULES[module];
  return <main className="min-h-screen bg-[#071426] px-4 py-8 font-mono text-white"><div className="mx-auto max-w-2xl overflow-hidden rounded-3xl border-2 border-[#f59e0b] bg-[#0f2440] shadow-[8px_8px_0_#020817]"><header className="flex items-center gap-3 border-b border-white/10 p-4"><button type="button" onClick={() => navigate("/")} className="grid h-10 w-10 place-items-center rounded-full border border-[#2dd4cf] bg-[#0a1930]" aria-label="Back to PacinGame Hub"><ArrowLeft size={18} /></button><div><div className="text-[10px] font-black tracking-[0.2em] text-[#2dd4cf]">{item.bundle} · NEW MODULE</div><h1 className="text-2xl font-black text-[#ff8c42]">{item.name}</h1></div></header><div className="grid gap-5 p-5 sm:grid-cols-[180px_1fr] sm:items-center"><img src={item.logo} alt="PacinGuy Productions- PcinGame Universe" className="mx-auto aspect-square w-44 rounded-2xl border-2 border-[#f59e0b] object-cover shadow-[0_0_24px_rgba(245,158,11,.25)]" /><section><div className="mb-2 inline-flex items-center gap-2 rounded-full border border-[#2dd4cf] px-3 py-1 text-[10px] font-black text-[#2dd4cf]"><Sparkles size={13} /> {item.style}</div><p className="text-sm leading-6 text-white/80">{item.description}</p><div className="mt-5 grid gap-2">{item.actions.map((action, index) => <button key={action} type="button" onClick={() => index === 0 && navigate("/")} className="rounded-xl border border-[#ff8c42] bg-[#132a4a] px-4 py-3 text-left text-xs font-black text-white transition hover:bg-[#19385f]">{index === 0 ? "▶ " : "◇ "}{action}</button>)}</div></section></div><footer className="border-t border-white/10 p-4 text-[10px] text-white/50">Local Pass-and-Play · Operator progress ready · RyGan logo system active</footer></div></main>;
}
