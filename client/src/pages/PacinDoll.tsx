import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import { PACINDOLL_LOGO } from "@/const";

type Doll = {
  name: string; skin: string; faceShape: number; faceSize: number;
  hairStyle: number; hairColor: string; eyeStyle: number; eyeColor: string; eyeSize: number; eyeY: number; eyeGap: number;
  brow: number; nose: number; mouth: number; mouthY: number; glasses: number; build: string;
};

const SKINS = ["#FF8C42", "#8D6BFF", "#4DD0E1", "#FF7BAC", "#7CFF7C", "#FFE066", "#F5D5B8", "#8D5524"];
const HAIRS = ["#09090B", "#3A2A2A", "#B55239", "#E6C229", "#8B5A2B", "#C41E3A", "#7A0A0A", "#C0C0FF", "#4A4AFF", "#FF8C42"];
const EYES = ["#111111", "#5C4033", "#2E8B57", "#1E90FF", "#FF1493", "#FF8C42"];
const INITIAL: Doll = {
  name: "Unnamed Doll", skin: SKINS[6], faceShape: 0, faceSize: 4, hairStyle: 2, hairColor: HAIRS[2],
  eyeStyle: 2, eyeColor: EYES[4], eyeSize: 4, eyeY: 3, eyeGap: 2, brow: 2, nose: 1, mouth: 5, mouthY: 3, glasses: 0, build: "Standard",
};

function readDoll(): Doll {
  try { return { ...INITIAL, ...JSON.parse(localStorage.getItem("pacin_doll_mii") || "{}") }; } catch { return INITIAL; }
}

function Section({ title, open, onToggle, children }: { title: string; open: boolean; onToggle: () => void; children: React.ReactNode }) {
  return <section className="pacindoll-section">
    <button className="pacindoll-section-head" onClick={onToggle} aria-expanded={open}><span>{title}</span><span>{open ? "▲" : "▼"}</span></button>
    {open && <div className="pacindoll-section-body">{children}</div>}
  </section>;
}

function SwatchRow({ label, values, value, onChange }: { label: string; values: string[]; value: string; onChange: (value: string) => void }) {
  return <div className="pacindoll-control"><label>{label}</label><div className="pacindoll-swatches">{values.map((color) => <button key={color} aria-label={`${label} ${color}`} className={`pacindoll-swatch ${value === color ? "selected" : ""}`} style={{ background: color }} onClick={() => onChange(color)} />)}</div></div>;
}

export default function PacinDoll() {
  const [doll, setDoll] = useState<Doll>(() => readDoll());
  const [open, setOpen] = useState({ design: true, result: true, export: true, face: true, hair: true, eyes: true, outfit: true });
  const previewRef = useRef<HTMLDivElement>(null);
  const update = (patch: Partial<Doll>) => setDoll((current) => ({ ...current, ...patch }));
  const toggle = (key: keyof typeof open) => setOpen((current) => ({ ...current, [key]: !current[key] }));

  useEffect(() => {
    localStorage.setItem("pacin_doll_mii", JSON.stringify(doll));
    localStorage.setItem("pacin_active_character", JSON.stringify(doll));
  }, [doll]);

  const dollStyle = useMemo(() => ({
    background: doll.skin,
    transform: `scale(${0.82 + doll.faceSize * 0.045})`,
    borderRadius: doll.faceShape === 1 ? "25%" : doll.faceShape === 2 ? "48%" : "50%",
  }), [doll]);

  const exportCard = () => {
    const payload = JSON.stringify({ module: "PacinDoll", version: "1.0", doll }, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = `${doll.name || "pacin-doll"}.json`; anchor.click(); URL.revokeObjectURL(url);
  };

  return <main className="pacindoll-shell">
    <header className="pacindoll-header">
      <Link href="/" className="pacindoll-back">← Universe</Link>
      <img src={PACINDOLL_LOGO} alt="PacinGuy Productions- PcinGame Universe" />
      <div><p className="pacindoll-kicker">LIFE &amp; WELLNESS · AVATAR MATRIX</p><h1>Pacin<span>Doll</span></h1><p>Experimental avatar matrix · Mii-style creator</p></div>
    </header>

    <section className="pacindoll-hero">
      <div><b>OPERATOR AVATAR WORKSTATION</b><h2>{doll.name || "Unnamed Doll"}</h2><p>Design in 2D, inspect the result, then save a local trading-card payload.</p></div>
      <div className="pacindoll-mini-preview" aria-label="Live PacinDoll preview"><div className="pacindoll-doll" style={dollStyle}><div className="pacindoll-hair" style={{ background: doll.hairColor }} /><div className="pacindoll-eyes"><i style={{ background: doll.eyeColor }} /><i style={{ background: doll.eyeColor }} /></div><div className="pacindoll-mouth">{doll.mouth > 3 ? "◡" : "•"}</div><div className="pacindoll-body" /></div></div>
    </section>

    <div className="pacindoll-layout">
      <div>
        <Section title="1 · 2D DESIGN INTERFACE" open={open.design} onToggle={() => toggle("design")}>
          <label className="pacindoll-name">Doll name<input value={doll.name} onChange={(event) => update({ name: event.target.value })} placeholder="Name your doll" /></label>
          <Section title="FACE" open={open.face} onToggle={() => toggle("face")}>
            <SwatchRow label="Skin" values={SKINS} value={doll.skin} onChange={(skin) => update({ skin })} />
            <label className="pacindoll-control">Face shape <input type="range" min="0" max="2" value={doll.faceShape} onChange={(event) => update({ faceShape: Number(event.target.value) })} /><output>{doll.faceShape}</output></label>
            <label className="pacindoll-control">Face size <input type="range" min="1" max="8" value={doll.faceSize} onChange={(event) => update({ faceSize: Number(event.target.value) })} /><output>{doll.faceSize}</output></label>
          </Section>
          <Section title="HAIR" open={open.hair} onToggle={() => toggle("hair")}>
            <SwatchRow label="Hair color" values={HAIRS} value={doll.hairColor} onChange={(hairColor) => update({ hairColor })} />
            <label className="pacindoll-control">Hair style <input type="range" min="0" max="9" value={doll.hairStyle} onChange={(event) => update({ hairStyle: Number(event.target.value) })} /><output>{doll.hairStyle}</output></label>
          </Section>
          <Section title="EYES" open={open.eyes} onToggle={() => toggle("eyes")}>
            <SwatchRow label="Eye color" values={EYES} value={doll.eyeColor} onChange={(eyeColor) => update({ eyeColor })} />
            <label className="pacindoll-control">Eye size <input type="range" min="1" max="8" value={doll.eyeSize} onChange={(event) => update({ eyeSize: Number(event.target.value) })} /><output>{doll.eyeSize}</output></label>
            <label className="pacindoll-control">Eye gap <input type="range" min="0" max="6" value={doll.eyeGap} onChange={(event) => update({ eyeGap: Number(event.target.value) })} /><output>{doll.eyeGap}</output></label>
          </Section>
          <Section title="OUTFIT" open={open.outfit} onToggle={() => toggle("outfit")}>
            <label className="pacindoll-control">Build<select value={doll.build} onChange={(event) => update({ build: event.target.value })}><option>Standard</option><option>Compact</option><option>Strong</option><option>Custom</option></select></label>
            <label className="pacindoll-control">Glasses<select value={doll.glasses} onChange={(event) => update({ glasses: Number(event.target.value) })}><option value={0}>None</option><option value={1}>Round</option><option value={2}>Square</option></select></label>
          </Section>
        </Section>
      </div>

      <div ref={previewRef}>
        <Section title="2 · 3D RESULT VIEWER" open={open.result} onToggle={() => toggle("result")}>
          <div className="pacindoll-viewer" role="img" aria-label="PacinDoll 3D result viewer"><div className="pacindoll-grid" /><div className="pacindoll-figure" style={{ ...dollStyle, transform: `${dollStyle.transform} rotateY(-12deg)` }}><div className="pacindoll-hair" style={{ background: doll.hairColor }} /><div className="pacindoll-eyes"><i style={{ background: doll.eyeColor }} /><i style={{ background: doll.eyeColor }} /></div><div className="pacindoll-body" /></div><span className="pacindoll-viewer-label">Y-UP · 1 UNIT = 1M · FEET AT 0</span></div>
          <p className="pacindoll-status">LIVE RESULT · {doll.name || "UNNAMED DOLL"} · LOCALLY SAVED</p>
        </Section>
        <Section title="3 · EXPORT / SHARE" open={open.export} onToggle={() => toggle("export")}>
          <div className="pacindoll-export-actions"><button onClick={exportCard}>SAVE TRADING CARD JSON</button><button onClick={() => navigator.clipboard?.writeText(JSON.stringify(doll))}>COPY DOLL DATA</button><button onClick={() => window.print()}>PRINT / PDF</button></div>
          <small>Export stays local-first. The active character is shared with PacinPeople and PacinStyle.</small>
        </Section>
      </div>
    </div>
  </main>;
}
