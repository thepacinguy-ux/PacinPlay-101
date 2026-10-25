import { useEffect, useRef, useState } from "react";

const ALT_TEXT = "PacinGuy Productions- PcinGame Universe";
type Tab = "HAIR" | "FACE" | "NAILS" | "OUTFIT" | "SHOES";

export default function PacinPersonPractice() {
  const [tab, setTab] = useState<Tab>("FACE");
  const [name, setName] = useState("");
  const [hair, setHair] = useState("Bald (Blank)");
  const [hairColor, setHairColor] = useState("#4b2a1f");
  const [skin, setSkin] = useState("#f5d0a9");
  const [lipColor, setLipColor] = useState("#cc4444");
  const [nailColor, setNailColor] = useState("#ff1493");
  const [nailLength, setNailLength] = useState("Short");
  const [outfit, setOutfit] = useState("Bare");
  const [outfitColor, setOutfitColor] = useState("#9d174d");
  const [shoes, setShoes] = useState("Barefoot (Blank)");
  const [status, setStatus] = useState("Wireframe Mannequin · Ready");
  const [showControls, setShowControls] = useState(true);
  const faceDrawRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = faceDrawRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    let drawing = false;
    const point = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return { x: (event.clientX - rect.left) * (canvas.width / rect.width), y: (event.clientY - rect.top) * (canvas.height / rect.height) };
    };
    const down = (event: PointerEvent) => { drawing = true; canvas.setPointerCapture(event.pointerId); const p = point(event); ctx.beginPath(); ctx.moveTo(p.x, p.y); };
    const move = (event: PointerEvent) => { if (!drawing) return; const p = point(event); ctx.lineWidth = 3; ctx.strokeStyle = lipColor; ctx.lineTo(p.x, p.y); ctx.stroke(); };
    const up = () => { drawing = false; };
    canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", move); canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);
    return () => { canvas.removeEventListener("pointerdown", down); canvas.removeEventListener("pointermove", move); canvas.removeEventListener("pointerup", up); canvas.removeEventListener("pointercancel", up); };
  }, [lipColor]);

  const clearFace = () => faceDrawRef.current?.getContext("2d")?.clearRect(0, 0, 260, 110);
  const applyFace = () => setStatus("MAKEUP APPLIED TO FACE + 3D ✓");
  const generate = () => setStatus(`PACINPERSON GENERATED · LIVE 3D · ${name.trim() || "PacinPerson"}`);
  const exportJSON = () => {
    const payload = { name: name.trim() || "PacinPerson", hair, hairColor, skin, lipColor, nailColor, nailLength, outfit, outfitColor, shoes, createdAt: new Date().toISOString() };
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }));
    const link = document.createElement("a"); link.href = url; link.download = `${(name.trim() || "pacinperson").replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.json`; link.click(); URL.revokeObjectURL(url);
  };
  const share = async () => {
    const text = `${name.trim() || "PacinPerson"} · ${hair} · ${outfit} · ${shoes}`;
    if (navigator.share) await navigator.share({ title: "PacinStyle PacinPerson", text }).catch(() => undefined); else await navigator.clipboard?.writeText(text);
    setStatus("SHARE READY ✓");
  };

  const chartStyle = { "--person-skin": skin, "--person-lip": lipColor, "--person-hair": hairColor, "--person-outfit": outfit === "Bare" ? "transparent" : outfitColor } as React.CSSProperties;

  return <section className="pacin-person-practice" aria-label="PacinPerson makeup practice workspace">
    <header className="pacin-person-header"><div><b>Pacin<span>Style</span> // PACINPERSON</b><small>Wireframe dress-up · makeup practice · operator workspace</small></div><button type="button" className="pacin-person-generate" onClick={generate}>★ GENERATE PACINPERSON</button></header>
    <div className="pacin-person-layout">
      <aside className="pacin-person-controls">
        <input value={name} maxLength={28} onChange={(event) => setName(event.target.value)} placeholder="Name your PacinPerson..." aria-label="PacinPerson name" />
        <div className="pacin-person-tabs">{(["HAIR", "FACE", "NAILS", "OUTFIT", "SHOES"] as Tab[]).map((item) => <button type="button" key={item} className={tab === item ? "active" : ""} onClick={() => setTab(item)}>{item}</button>)}</div>
        <div className="pacin-person-panel">
          {tab === "HAIR" && <><b>HAIR · SCALP ANCHOR</b><select value={hair} onChange={(event) => setHair(event.target.value)}><option>Bald (Blank)</option><option>Bob</option><option>Long Layers</option><option>Braids</option><option>Dreads</option></select><label>Color <input type="color" value={hairColor} onChange={(event) => setHairColor(event.target.value)} /></label></>}
          {tab === "FACE" && <><b>FACE · MAKEUP PRACTICE</b><p>Draw a technique, then apply it to the face chart and 3D workflow.</p><div className="pacin-person-colors"><label>Skin <input type="color" value={skin} onChange={(event) => setSkin(event.target.value)} /></label><label>Lip <input type="color" value={lipColor} onChange={(event) => setLipColor(event.target.value)} /></label></div><canvas ref={faceDrawRef} width={260} height={110} className="pacin-person-draw" aria-label={ALT_TEXT} /><div className="pacin-person-actions"><button type="button" onClick={clearFace}>CLEAR</button><button type="button" onClick={applyFace}>APPLY TO FACE + 3D</button></div></>}
          {tab === "NAILS" && <><b>NAILS · HANDS ANCHOR</b><select value={nailLength} onChange={(event) => setNailLength(event.target.value)}><option>Short</option><option>Medium</option><option>Long</option></select><label>Color <input type="color" value={nailColor} onChange={(event) => setNailColor(event.target.value)} /></label></>}
          {tab === "OUTFIT" && <><b>OUTFIT · TORSO ANCHOR</b><div className="pacin-person-choice-grid">{["Tee", "Jacket", "Cargo", "Bare"].map((item) => <button type="button" key={item} className={outfit === item ? "active" : ""} onClick={() => setOutfit(item)}>{item}</button>)}</div><label>Color <input type="color" value={outfitColor} onChange={(event) => setOutfitColor(event.target.value)} /></label></>}
          {tab === "SHOES" && <><b>SHOES · FEET ANCHOR</b><select value={shoes} onChange={(event) => setShoes(event.target.value)}><option>Barefoot (Blank)</option><option>Platform Boots</option><option>Sneakers</option><option>Ballet Pointe</option></select></>}
        </div>
        <button type="button" className="pacin-person-generate wide" onClick={generate}>★ GENERATE NOW</button>
      </aside>
      <div className="pacin-person-preview">
        <div className="pacin-person-face-chart" style={chartStyle}>
          <svg viewBox="0 0 290 540" role="img" aria-label={ALT_TEXT}><ellipse cx="145" cy="105" rx="75" ry="92" fill="var(--person-skin)" fillOpacity=".25" stroke="#000" strokeWidth="2" />{hair !== "Bald (Blank)" && <path d="M70 50 Q145 -8 220 50 L215 105 L75 105Z" fill="var(--person-hair)" stroke="#000" strokeWidth="2" />}<path d="M100 105 Q115 98 130 105 M160 105 Q175 98 190 105" fill="none" stroke="#000" /><path d="M120 145 Q145 157 170 145" fill="var(--person-lip)" stroke="#000" strokeWidth="2" /><path d="M105 210 L185 210 L198 365 L92 365Z" fill="var(--person-outfit)" fillOpacity={outfit === "Bare" ? ".1" : "1"} stroke="#000" strokeWidth="2" strokeDasharray={outfit === "Bare" ? "6 4" : "none"} /><path d="M92 365 L65 500 M198 365 L225 500 M92 275 L45 370 M198 275 L245 370" stroke="#000" strokeWidth="4" fill="none" /></svg>
          <div className="pacin-person-chart-label"><span>{name.trim() || "Blank Template"}</span><span>FACE CHART</span></div>
        </div>
        <div className="pacin-person-card"><b>{name.trim() || "PacinPerson"} · TRADING CARD</b><small>Hair: {hair} · Outfit: {outfit} · Nails: {nailLength} · Shoes: {shoes}</small></div>
        <div className="pacin-person-export"><button type="button" onClick={exportJSON}>SAVE JSON</button><button type="button" onClick={() => window.print()}>PRINT / PDF</button><button type="button" onClick={share}>SHARE</button></div>
      </div>
    </div>
    <div className="pacin-person-status">{status}</div>
    <div className="pacin-person-float"><button type="button" onClick={() => setShowControls((value) => !value)}>CONTROLS {showControls ? "[collapse]" : "[expand]"}</button>{showControls && <span>DRAG rotate · SCROLL zoom · RIGHT-DRAG pan · blank canvas ready for customization</span>}</div>
  </section>;
}
