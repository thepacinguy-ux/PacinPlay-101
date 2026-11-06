import { useMemo, useState } from "react";
import { ChevronDown, Leaf } from "lucide-react";
import { PACING_OS_MODULE_MAP, PACING_OS_SPECIAL_MODULES, type PacingOsModule } from "@shared/pacingOsModuleMap";
import { BRAND } from "@/config/brand";

type BloomFilter = "ALL" | "MARKET HUSTLE" | "ARCADE" | "BOARDROOM" | "MIND & PUZZLE" | "CARD TABLE" | "LIFE & WELLNESS";

type PacinBloomBoxProps = {
  routes: Record<string, string>;
  onOpen: (module: PacingOsModule) => void;
};

function BloomIcon({ module }: { module: PacingOsModule }) {
  return <span className="pacin-bloom-icon" style={{ backgroundColor: module.bg, borderColor: module.col, boxShadow: `0 0 16px ${module.col}33` }}>
    <span style={{ fontSize: "1.35em" }}>{module.sym}</span>
    <i style={{ borderColor: module.col, color: module.col }}>{module.bloom}</i>
    <em style={{ backgroundColor: module.col }} />
  </span>;
}

export default function PacinBloomBox({ routes, onOpen }: PacinBloomBoxProps) {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<BloomFilter>("ALL");
  const filters: BloomFilter[] = ["ALL", "MARKET HUSTLE", "ARCADE", "BOARDROOM", "MIND & PUZZLE", "CARD TABLE", "LIFE & WELLNESS"];
  const modules = useMemo(() => [...PACING_OS_MODULE_MAP, PACING_OS_SPECIAL_MODULES.PacinGy], []);
  const visible = filter === "ALL" ? modules : modules.filter((module) => module.cat === filter);

  return <section className={`pacin-bloom-box${open ? " is-open" : ""}`} aria-label="PacinGuy Bloom module map">
    <button type="button" className="pacin-bloom-toggle" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-controls="pacin-bloom-content">
      <span className="pacin-bloom-toggle-mark"><Leaf size={17} /></span>
      <span><b>{BRAND.appName.toUpperCase()} BLOOM OS</b><small>{BRAND.liveCount} LIVE MODULES · GREEN PROTOCOL · GROWS WITH YOU</small></span>
      <ChevronDown size={19} className={open ? "rotate-180" : ""} />
    </button>
    {open && <div id="pacin-bloom-content" className="pacin-bloom-content">
      <div className="pacin-bloom-hero"><strong>TACTICAL BLOOM OS</strong><span>Botanical metadata, local-first shortcuts, and a softer green operating layer.</span><b>{BRAND.liveCount} LIVE MODULES · PACINGAME UNIVERSE</b></div>
      <div className="pacin-bloom-filters" role="tablist" aria-label="Bloom module categories">
        {filters.map((item) => <button type="button" key={item} role="tab" aria-selected={filter === item} className={filter === item ? "is-active" : ""} onClick={() => setFilter(item)}>{item === "ALL" ? "🌿 ALL" : item}</button>)}
      </div>
      <div className="pacin-bloom-count">🌿 {visible.length} OF {BRAND.liveCount} LIVE MODULES · {filter} · GREEN BLOOM SYSTEM</div>
      <div className="pacin-bloom-grid">
        {visible.map((module) => <button type="button" key={module.k} className="pacin-bloom-card" style={{ backgroundColor: module.bg, borderColor: `${module.col}66` }} onClick={() => onOpen(module)} aria-label={`Open ${module.k}`}>
          <BloomIcon module={module} />
          <strong style={{ color: module.col }}>{module.k.replace(/^Pacin/i, "").toUpperCase()}</strong>
          <small>{module.k}</small>
          <span>🌿 {module.cat}</span>
          <em>{module.let} · {routes[module.k] ? "OPEN" : "GUIDE"}</em>
        </button>)}
      </div>
    </div>}
  </section>;
}
