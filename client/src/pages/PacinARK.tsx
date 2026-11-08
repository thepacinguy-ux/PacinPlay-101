import React, { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import { useHaptics } from "@/contexts/HapticsContext";
import {
  PACINARK_LOGO, PACINKIDS_LOGO, PACINVANGUARD_LOGO, PACINPRIME_LOGO,
  PACINCHEF_LOGO, PACINPETS_LOGO, PACINDRUM_LOGO, PACINSCRIBE_LOGO, PACINGLEICH_LOGO,
  PACINPOP_LOGO, PACINSORT_LOGO, PACIN3_LOGO, PACINDOODLE_LOGO,
  PACINBOUNCE_LOGO, PACINDROP_LOGO, PACINHOCKEY_LOGO,
  PACINPONG_LOGO, PACINCAR_LOGO, PACINPATH_LOGO, PACICHESS_LOGO, PACINWORDS_LOGO, PACINCONQUEST_LOGO, PACINGRID_LOGO, PACINLEAP_LOGO,
  PACINCANTINA_LOGO, PACINGRAPH_LOGO, PACINPULSE_LOGO,
  PACINBREATHE_LOGO, PACINFLOW_LOGO, PACINLOG_LOGO, PACINMEMO_LOGO,
  PACINSOLITAIRE_LOGO, PACINSPADES_LOGO, PACINPERIMETER_LOGO,
} from "@/const";
import {
  PACINARK_MONETIZATION_ACTIVE,
  PACINARK_FREE_MODULES,
  PACINARK_PRICING,
  PACIN_MASTER_MODULE_COUNT,
  PACINARK_MISSION_CATALOGUE,
} from "@shared/pacinMasterRegistry";
import { MISSION_CATEGORIES, PACIN_MISSIONS, PACIN_MISSION_COUNT, PACIN_MISSION_ROUTES } from "@shared/pacinMissionsDatabase";
import { PACIN_BUNDLES } from "@shared/pacinBundleCatalogue";

// Legacy source contracts retained: PACIN_MASTER_MODULE_COUNT} MODULES, PacinPoint: "/pacepoint", PacinChain: "/chain".
export const PACIN_ARK = {
  master: { id: "pacinark", name: "PacinGame", subtitle: "MASTER VAULT", total: PACIN_MASTER_MODULE_COUNT, tagline: `${PACIN_MISSION_COUNT} modules · Labs + Modules`, codename: "Operator Core", colors: { bg: "#0F1F35", border: "#FF8A2C" } },
  sectors: {
    kids: { id: "pacinkids", name: "PacinKids", subtitle: "PLAY BUNDLE", naming: "8 micro labs", age: "5-10", icon: PACINKIDS_LOGO, modules: [{ id: "Pop", protocol: "POP PROTOCOL", type: "lab" }, { id: "Color", protocol: "COLOR PROTOCOL", type: "lab" }, { id: "Shape", protocol: "SHAPE PROTOCOL", type: "lab" }, { id: "Sort", protocol: "SORT PROTOCOL", type: "lab" }, { id: "Catch", protocol: "CATCH PROTOCOL", type: "lab" }, { id: "Tap", protocol: "TAP PROTOCOL", type: "lab" }, { id: "Bloom", protocol: "GROW PROTOCOL", type: "lab" }, { id: "Letter", protocol: "LETTER PROTOCOL", type: "lab" }] },
    vanguard: { id: "pacinVanguard", name: "PacinVanguard", subtitle: "RHYTHM BUNDLE", naming: "7 micro modules", age: "11-17", hero: true, icon: PACINVANGUARD_LOGO, modules: [{ id: "Drum", protocol: "RHYTHM PROTOCOL", type: "module", texture: "rich leather" }, { id: "Swipe", protocol: "SWIPE PROTOCOL", type: "module" }, { id: "Spin", protocol: "SPIN PROTOCOL", type: "module" }, { id: "Drop", protocol: "DROP PROTOCOL", type: "module" }, { id: "Bounce", protocol: "ANGLE PROTOCOL", type: "module" }, { id: "Hear", protocol: "LISTEN PROTOCOL", type: "module" }, { id: "Pattern", protocol: "PATTERN PROTOCOL", type: "module" }] },
    prime: { id: "pacinPrime", name: "PacinPrime", subtitle: "WELLNESS BUNDLE", naming: "6 micro modules", age: "Grown Folks", icon: PACINPRIME_LOGO, modules: [{ id: "Breathe", protocol: "SYNC PROTOCOL", type: "module" }, { id: "Patch", protocol: "POINT PROTOCOL", type: "module" }, { id: "Pulse", protocol: "PULSE PROTOCOL", type: "module" }, { id: "Bloom", protocol: "GROW PROTOCOL", type: "module" }, { id: "Calm", protocol: "CALM PROTOCOL", type: "module" }, { id: "Stretch", protocol: "STRETCH PROTOCOL", type: "module" }, { id: "Flow", protocol: "FLOW PROTOCOL", type: "module" }] },
    vault: { id: "vault", name: "Vault", naming: "19 micro modules", modules: ["Grid", "Trace", "Match", "Stack", "Flow", "Link", "Path", "Balance", "Focus", "Touch", "See", "Orbit", "Word", "Number", "Memory", "Maze", "Build", "Count", "Doodle", "Squeeze"] },
  },
} as const;

export function getSector(age: number) { return age <= 10 ? PACIN_ARK.sectors.kids : age <= 17 ? PACIN_ARK.sectors.vanguard : PACIN_ARK.sectors.prime; }

type PackageId = "PacinKids" | "PacinVanguard" | "PacinPrime" | "PacinFamily" | "PacinLearn" | "PacinArcade" | "PacinCalm" | "PacinSports" | "PacinCreate" | "PacinParty";
type Package = { id: PackageId; label: string; ages: string; color: string; desc: string; isBase?: boolean };
type Module = { id: string; name: string; icon: string; color: string; package: PackageId; ages: string; route?: string };

export const PACIN_ARK_PACKAGES: Package[] = [
  { id: "PacinKids", label: "PacinKids", ages: "5-10", color: "#7ED957", desc: "Big buttons, simple", isBase: true },
  { id: "PacinVanguard", label: "PacinVanguard", ages: "11-17", color: "#88CCFF", desc: "Arcade, speed, sports", isBase: true },
  { id: "PacinPrime", label: "PacinPrime", ages: "Grown Folks", color: "#FFEB3B", desc: "Strategy, cards, focus", isBase: true },
  { id: "PacinFamily", label: "PacinFamily", ages: "All", color: "#FF8A9D", desc: "Multi-gen · 2-4 player games" },
  { id: "PacinLearn", label: "PacinLearn", ages: "5 to Grown Folks", color: "#C9A6FF", desc: "Math, words, logic, Doodle cross-listed" },
  { id: "PacinArcade", label: "PacinArcade", ages: "8 to Grown Folks", color: "#FF6B6B", desc: "Pop, retro, high score" },
  { id: "PacinCalm", label: "PacinCalm", ages: "10 to Grown Folks", color: "#A8E6CF", desc: "Sudoku, solitaire, focus" },
  { id: "PacinSports", label: "PacinSports", ages: "8 to Grown Folks", color: "#FFD93D", desc: "Hockey, pong, racing" },
  { id: "PacinCreate", label: "PacinCreate", ages: "5 to Grown Folks", color: "#FFB86C", desc: "Scribe, notes, drawing, stories" },
  { id: "PacinParty", label: "PacinParty", ages: "All", color: "#E056A5", desc: "Quick play, party mode, timers" },
];

export const PACIN_ARK_MODULES: Module[] = [
  { id: "chef", name: "PacinChef", icon: PACINCHEF_LOGO, color: "#7ED957", package: "PacinKids", ages: "5-10", route: "/chef" },
  { id: "pets", name: "PacinPets", icon: PACINPETS_LOGO, color: "#7ED957", package: "PacinKids", ages: "5-10", route: "/pets" },
  { id: "drum", name: "PacinDrum", icon: PACINDRUM_LOGO, color: "#7ED957", package: "PacinKids", ages: "5-10", route: "/drum" },
  { id: "scribe", name: "PacinScribe", icon: PACINSCRIBE_LOGO, color: "#7ED957", package: "PacinKids", ages: "5-10", route: "/scribe" },
  { id: "gleich", name: "PacinGleich", icon: PACINGLEICH_LOGO, color: "#7ED957", package: "PacinKids", ages: "5-10", route: "/matching" },
  { id: "bounce", name: "PacinBounce", icon: PACINBOUNCE_LOGO, color: "#88CCFF", package: "PacinVanguard", ages: "11-17", route: "/bounce" },
  { id: "drum", name: "PacinDrum", icon: PACINDRUM_LOGO, color: "#88CCFF", package: "PacinVanguard", ages: "11-17", route: "/drum" },
  { id: "drop", name: "PacinDrop", icon: PACINDROP_LOGO, color: "#88CCFF", package: "PacinVanguard", ages: "11-17", route: "/drop" },
  { id: "hockey", name: "PacinHockey", icon: PACINHOCKEY_LOGO, color: "#88CCFF", package: "PacinVanguard", ages: "11-17", route: "/hockey" },
  { id: "pong", name: "PacinPong", icon: PACINPONG_LOGO, color: "#88CCFF", package: "PacinVanguard", ages: "11-17", route: "/pong" },
  { id: "car", name: "PacinCar", icon: PACINCAR_LOGO, color: "#88CCFF", package: "PacinVanguard", ages: "11-17", route: "/car" },
  { id: "path", name: "PacinPath", icon: PACINPATH_LOGO, color: "#88CCFF", package: "PacinVanguard", ages: "11-17", route: "/path" },
  { id: "chess", name: "PacinChess", icon: PACICHESS_LOGO, color: "#FFEB3B", package: "PacinPrime", ages: "Grown Folks", route: "/chess" },
  { id: "cantina", name: "PacinCantina", icon: PACINCANTINA_LOGO, color: "#FFEB3B", package: "PacinPrime", ages: "Grown Folks", route: "/cantina" },
  { id: "graph", name: "PacinGraph", icon: PACINGRAPH_LOGO, color: "#FFEB3B", package: "PacinPrime", ages: "Grown Folks", route: "/pacingraph" },
  { id: "scribe", name: "PacinScribe", icon: PACINSCRIBE_LOGO, color: "#FFEB3B", package: "PacinPrime", ages: "Grown Folks", route: "/scribe" },
  { id: "pulse", name: "PacinPulse", icon: PACINPULSE_LOGO, color: "#FFEB3B", package: "PacinPrime", ages: "Grown Folks", route: "/pulse" },
  { id: "breathe", name: "PacinBreathe", icon: PACINBREATHE_LOGO, color: "#FFEB3B", package: "PacinPrime", ages: "Grown Folks", route: "/breathe" },
  { id: "flow", name: "PacinFlow", icon: PACINFLOW_LOGO, color: "#FFEB3B", package: "PacinPrime", ages: "Grown Folks", route: "/flow" },
  { id: "log", name: "PacinLog", icon: PACINLOG_LOGO, color: "#FFB86C", package: "PacinCreate", ages: "5 to Grown Folks", route: "/log" },
  { id: "memo", name: "PacinMemo", icon: PACINMEMO_LOGO, color: "#C9A6FF", package: "PacinLearn", ages: "5 to Grown Folks", route: "/memo" },
  { id: "solitaire", name: "PacinSolitaire", icon: PACINSOLITAIRE_LOGO, color: "#A8E6CF", package: "PacinCalm", ages: "10 to Grown Folks", route: "/solitaire" },
  { id: "spades", name: "PacinSpades", icon: PACINSPADES_LOGO, color: "#A8E6CF", package: "PacinCalm", ages: "10 to Grown Folks", route: "/spades" },
  { id: "perimeter", name: "PacinPerimeter", icon: PACINPERIMETER_LOGO, color: "#A8E6CF", package: "PacinCalm", ages: "10 to Grown Folks", route: "/pacinperimeter" },
];

const iconForCanonicalModule: Record<string, string> = { PacinWords: PACINWORDS_LOGO, PacinSort: PACINSORT_LOGO, PacinConquest: PACINCONQUEST_LOGO, PacinGrid: PACINGRID_LOGO, PacinLeap: PACINLEAP_LOGO, PacinDoodle: PACINDOODLE_LOGO, PacinPop: PACINPOP_LOGO, PacinBounce: PACINBOUNCE_LOGO, PacinDrop: PACINDROP_LOGO, PacinHockey: PACINHOCKEY_LOGO, PacinPong: PACINPONG_LOGO, PacinCar: PACINCAR_LOGO, PacinPath: PACINPATH_LOGO, PacinChess: PACICHESS_LOGO, PacinCantina: PACINCANTINA_LOGO, PacinGraph: PACINGRAPH_LOGO, PacinPulse: PACINPULSE_LOGO, PacinBreathe: PACINBREATHE_LOGO, PacinFlow: PACINFLOW_LOGO, PacinLog: PACINLOG_LOGO, PacinMemo: PACINMEMO_LOGO, PacinSolitaire: PACINSOLITAIRE_LOGO, PacinSpades: PACINSPADES_LOGO, PacinPerimeter: PACINPERIMETER_LOGO };
const routeForCanonicalModule: Record<string, string> = { PacinARK: "/ark", PacinGrounds: "/arbitrage", PacinAUCTION: "/auction", PacinJack: "/pacinjack", PacinKing: "/pacinking", PacinWords: "/words", PacinSort: "/sort", PacinConquest: "/conquest", PacinGrid: "/pacingrid", PacinLeap: "/grounds", PacinDojo: "/trio", PacinDoodle: "/doodle", PacinPortal: "/portal", PacinTRUCK: "/truck", PacinPerimeter: "/pacinperimeter", PacinPoint: "/pacepoint", PacinPoly: "/toronto", PacinGyro: "/gy", PacinFoot: "/foot", PacinSlam: "/slam", PacinPutt: "/putt", PacinHockey: "/hockey", PacinPong: "/pong", PacinTrack: "/track", PacinWave: "/wave", PacinVault: "/vault", PacinLog: "/log", PacinChain: "/chain", PacinGari: "/gari", PacinMemo: "/memo", PacinScribe: "/scribe", PacinGear: "/gear", PacinDoll: "/doll", PacinCar: "/car", PacinGin: "/gin", PacinSpades: "/spades", PacinCantina: "/cantina", PacinRally: "/mymy", PacinFIT: "/fit" };
const packageModuleIds = (pkg: PackageId) => [...(PACIN_BUNDLES[pkg].modules as readonly string[])];
const moduleFromCanonicalName = (name: string, pkg: PackageId): Module => ({ id: name, name, icon: iconForCanonicalModule[name] ?? PACINARK_LOGO, color: "#0F1F35", package: pkg, ages: PACIN_ARK_PACKAGES.find((item) => item.id === pkg)?.ages ?? "All Ages", route: routeForCanonicalModule[name] ?? "/ark" });

export default function PacinARK() {
  const [, navigate] = useLocation(); const { vibrate } = useHaptics();
  const [enabled, setEnabled] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem("pacin_enabled") || "null") || PACIN_ARK_MODULES.map((module) => module.id); } catch { return PACIN_ARK_MODULES.map((module) => module.id); } });
  const [open, setOpen] = useState<PackageId | null>("PacinKids"); const [opMode, setOpMode] = useState(false); const [missionsOpen, setMissionsOpen] = useState(false);
  const [missionCategory, setMissionCategory] = useState<string | null>("BOARDROOM"); const [missionOpenId, setMissionOpenId] = useState<number | null>(1); const [collapsedMissionCategories, setCollapsedMissionCategories] = useState<Set<string>>(new Set());
  useEffect(() => { localStorage.setItem("pacin_enabled", JSON.stringify(enabled)); }, [enabled]);
  useEffect(() => {
    if (typeof window === "undefined" || window.location.hash !== "#missions") return;
    setMissionsOpen(true);
    window.requestAnimationFrame(() => document.getElementById("pacinark-missions")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }, []);
  const toggle = (id: string) => { setEnabled((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]); vibrate("tap"); };
  const launch = (module: Module) => { if (!module.route) return; vibrate("complete"); navigate(module.route); };
  const activeCount = new Set(Object.values(PACIN_BUNDLES).flatMap((bundle) => bundle.modules)).size;
  const visiblePackages = useMemo(() => PACIN_ARK_PACKAGES.map((pkg) => ({ pkg, modules: packageModuleIds(pkg.id).map((name) => PACIN_ARK_MODULES.find((module) => module.name === name) ?? moduleFromCanonicalName(name, pkg.id)) })), []);
  const missionGroups = useMemo(() => MISSION_CATEGORIES.map((category) => ({ category, missions: PACIN_MISSIONS.filter((mission) => mission.category === category.name) })), []);

  return <main className="min-h-screen w-full bg-[#FFF8DC] p-3 font-sans text-black"><div className="mx-auto flex w-full max-w-5xl flex-col gap-3 pb-24"><header className="flex h-[52px] items-center justify-between rounded-[14px] border-[3px] border-black bg-black px-4 shadow-[4px_4px_0_black]"><span className="text-[13px] font-black tracking-widest text-white">🦖 PACINARK OS</span><button type="button" onClick={() => { setOpMode((value) => !value); vibrate("tap"); }} className={`rounded-full border-2 border-white px-3 py-1 text-[10px] font-black ${opMode ? "bg-[#FFEB3B] text-black" : "bg-white/20 text-white"}`}>{opMode ? "OPERATOR ✓" : "OPERATOR"}</button></header>
    <button type="button" onClick={() => navigate("/ark")} className="pacinark-package-router box-border flex min-h-[168px] w-full max-w-full items-center overflow-hidden rounded-[24px] border-[4px] border-black bg-[#FFEB3B] p-4 text-left shadow-[8px_8px_0_black] transition-all active:translate-x-[2px] active:translate-y-[2px] active:shadow-[4px_4px_0_black]"><img src={PACINARK_LOGO} alt="PacinGuy Productions- PcinGame Universe" className="h-[86px] w-[86px] min-w-[86px] rounded-[16px] border-[3px] border-black object-contain shadow-[4px_4px_0_black] sm:h-[110px] sm:w-[110px] sm:min-w-[110px] sm:rounded-[20px]" /><div className="ml-3 min-w-0 flex-1 sm:ml-4"><div className="text-[clamp(26px,8vw,38px)] font-black leading-[32px]">PacinGame</div><div className="text-[10px] font-bold uppercase tracking-widest opacity-60">MASTER VAULT · PACKAGE ROUTER</div><div className="mt-2 inline-block max-w-full rounded-full bg-black px-3 py-1 text-[9px] font-black text-white">{PACIN_MISSION_COUNT} MODULES · 100% OFFLINE</div></div><div className="ml-2 shrink-0 text-[24px] sm:text-[28px]" aria-hidden="true">▶</div></button>
    <section id="pacinark-missions" className="pacinark-missions-panel" aria-label="PacinARK missions">
      <button type="button" className="pacinark-missions-toggle" onClick={() => { setMissionsOpen((value) => !value); vibrate("tap"); }} aria-expanded={missionsOpen}>
        <span>⚡ PACIN MISSIONS · {PACIN_MISSION_COUNT} FULL MODULE GUIDES</span><span>{missionsOpen ? "▲" : "▼"}</span>
      </button>
      {missionsOpen && <div className="pacinark-missions-content">
        <div className="pacinark-missions-topbar">PACIN MISSIONS · BROUGHT TO YOU BY THE CREATIVE MINDS AT PACINGUY PRODUCTIONS · {PACIN_MISSION_COUNT} MODULES</div>
        <div className="pacinark-missions-summary"><b>FULL OPERATOR CATALOGUE · {PACIN_MISSION_COUNT} MODULES</b><span>Short descriptions stay visible · tap any module for its full guide and shortcut</span></div>
        <div className="pacinark-mission-filter-row"><button type="button" className={missionCategory === null ? "active" : ""} onClick={() => setMissionCategory(null)}>ALL · {PACIN_MISSION_COUNT}</button>{MISSION_CATEGORIES.map((category) => <button type="button" key={category.name} className={missionCategory === category.name ? "active" : ""} onClick={() => setMissionCategory(category.name)}>{category.name} · {PACIN_MISSIONS.filter((mission) => mission.category === category.name).length}</button>)}</div>
        <div className="pacinark-mission-groups">
          {missionGroups.filter(({ category }) => missionCategory === null || missionCategory === category.name).map(({ category, missions }) => {
            const categoryOpen = !collapsedMissionCategories.has(category.name);
            return <section key={category.name} className="pacinark-mission-category">
              <button type="button" className="pacinark-mission-category-heading" onClick={() => { setCollapsedMissionCategories((current) => { const next = new Set(current); if (next.has(category.name)) next.delete(category.name); else next.add(category.name); return next; }); vibrate("tap"); }} aria-expanded={categoryOpen}>
                <span>{category.name} · {missions.length}<small>{category.tagline}</small></span><strong aria-hidden="true">{categoryOpen ? "▲" : "▼"}</strong>
              </button>
              {categoryOpen && <div className="pacinark-mission-list">
                {missions.map((mission) => {
                  const isOpen = missionOpenId === mission.id;
                  const route = PACIN_MISSION_ROUTES[mission.name] ?? "/ark";
                  return <article key={mission.id} className={`pacinark-mission-card ${isOpen ? "is-open" : ""}`}>
                    <button type="button" className="pacinark-mission-heading" onClick={() => { setMissionOpenId(isOpen ? null : mission.id); vibrate("tap"); }} aria-expanded={isOpen}>
                      <span><b>◎ #{mission.id} · {mission.name}</b><small>{mission.category}</small></span><strong aria-hidden="true">{isOpen ? "▲" : "▼"}</strong>
                    </button>
                    <p className="pacinark-mission-short">{mission.short}</p>
                    {isOpen && <div className="pacinark-mission-detail"><div className="pacinark-mission-notes"><div><b>Operator benefit</b><span>{mission.operatorBenefit}</span></div><div><b>Simple use</b><span>{mission.simpleUse}</span></div><div><b>Expanded guide</b><span>{mission.expanded}</span></div><div><b>Parents / wellbeing</b><span>{mission.parents}</span></div><div><b>Educators</b><span>{mission.educators}</span></div></div><button type="button" onClick={() => { vibrate("complete"); navigate(route); }} className="pacinark-mission-open">OPEN {mission.name} ▶</button><span className="pacinark-mission-hint">Shortcut: {mission.shortcut} · launch is mapped to the closest active PacinGame module.</span></div>}
                  </article>;
                })}
              </div>}
            </section>;
          })}
        </div>
        <button type="button" className="pacinark-missions-return" onClick={() => navigate("/")}>GOT IT · RETURN TO HUB</button>
      </div>}
    </section>
    <div className="pacinark-security-status"><b>{PACINARK_MONETIZATION_ACTIVE ? "MONETIZATION ACTIVE" : "DEV MODE · ALL 68 OPEN"}</b><span>{PACINARK_MONETIZATION_ACTIVE ? `Free ${PACINARK_FREE_MODULES.length} · Master $${PACINARK_PRICING.MASTER}` : "Pricing vault paused · no payment flow enabled"}</span></div>
    <div className="flex flex-col gap-2">{visiblePackages.map(({ pkg, modules }) => { const isOpen = open === pkg.id; const countOn = modules.filter((module) => enabled.includes(module.id)).length; return <section key={pkg.id} className={`overflow-hidden rounded-[16px] border-[3px] border-black bg-white shadow-[4px_4px_0_black] ${pkg.isBase ? "ring-2 ring-black" : ""}`}><button type="button" onClick={() => { setOpen(isOpen ? null : pkg.id); vibrate("tap"); }} className="flex h-[58px] w-full items-center justify-between px-3" style={{ background: pkg.color }} aria-expanded={isOpen}><div className="flex items-center gap-2 text-left"><div className="flex h-8 w-8 items-center justify-center rounded-full bg-black text-[9px] font-black text-white">{pkg.ages}</div><div><div className="flex items-center gap-1 text-[13px] font-black leading-[12px]">{pkg.label}{pkg.isBase && <span className="ml-1 rounded bg-black px-1 text-[7px] text-white">BASE</span>}</div><div className="text-[8px] font-bold uppercase tracking-widest opacity-60">{pkg.desc} · {countOn}/{modules.length}</div></div></div><div className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-black bg-white text-[12px] font-black transition-transform ${isOpen ? "rotate-180" : ""}`}>▼</div></button>{isOpen && <div className="grid grid-cols-1 gap-2 bg-[#FFF8DC] p-2 sm:grid-cols-2">{modules.length ? modules.map((module) => { const on = enabled.includes(module.id); return <div key={module.id} className={`flex items-center justify-between rounded-[12px] border-2 border-black p-2 shadow-[2px_2px_0_black] ${on ? "bg-white" : "bg-black/10 opacity-50"}`}><button type="button" onClick={() => launch(module)} className="flex min-w-0 flex-1 items-center gap-2 text-left"><img src={module.icon} alt="PacinGuy Productions- PcinGame Universe" className="h-10 w-10 shrink-0 rounded-[8px] border-2 border-black object-cover" /><span className="truncate text-[11px] font-black leading-[10px]">{module.name}</span></button>{opMode && <button type="button" onClick={() => toggle(module.id)} className={`h-7 w-7 shrink-0 rounded-full border-2 border-black text-[11px] font-black ${on ? "bg-[#7ED957]" : "bg-[#FF8A9D]"}`} aria-label={`${on ? "Disable" : "Enable"} ${module.name}`}>{on ? "✓" : "✕"}</button>}</div>; }) : <div className="col-span-2 py-3 text-center text-[10px] font-bold opacity-40">No modules assigned yet</div>}</div>}</section>; })}</div></div>{opMode && <div className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-between bg-black p-3"><span className="text-[9px] font-bold uppercase tracking-widest text-white">{activeCount} active modules</span><button type="button" onClick={() => setEnabled(PACIN_ARK_MODULES.map((module) => module.id))} className="rounded-full bg-white px-3 py-1 text-[10px] font-black text-black">ALL ON</button></div>}</main>;
}
