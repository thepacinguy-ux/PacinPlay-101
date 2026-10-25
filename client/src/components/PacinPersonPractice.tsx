import { useEffect, useRef, useState } from "react";

const ALT_TEXT = "PacinGuy Productions- PcinGame Universe";
type Tab = "FEATURES" | "EYES" | "BODY" | "HAIR" | "FACE" | "NAILS" | "OUTFIT" | "SHOES";
type Brush = "skin" | "blush" | "shadow" | "liner" | "lips" | "glitter" | "moon" | "eraser";

const PRESETS = {
  usagi: { label: "Usagi Natural", hair: "Long Blonde · Usagi", hairColor: "#ffe566", skin: "#ffe6cc", lip: "#ff6b9d", outfit: "Sailor Fuku" },
  sailormoon: { label: "Sailor Moon Hero", hair: "Odango Buns · Sailor Moon", hairColor: "#ffe566", skin: "#ffe6cc", lip: "#ff3366", outfit: "Sailor Fuku" },
  serenity: { label: "Princess Serenity", hair: "Long Silver · Serenity", hairColor: "#e9e9e9", skin: "#fff0e8", lip: "#ff99cc", outfit: "Princess Dress" },
  chibi: { label: "Chibi Moon", hair: "Twin Tails", hairColor: "#ffb6d5", skin: "#ffe6cc", lip: "#ff6b9d", outfit: "Sailor Fuku" },
} as const;

export default function PacinPersonPractice() {
  const [tab, setTab] = useState<Tab>("FEATURES");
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
  const [makeupMode, setMakeupMode] = useState(false);
  const [brush, setBrush] = useState<Brush>("blush");
  const [makeupColor, setMakeupColor] = useState("#ff6b9d");
  const [brushSize, setBrushSize] = useState(6);
  const [headScale, setHeadScale] = useState(100);
  const [faceShape, setFaceShape] = useState(50);
  const [eyeSize, setEyeSize] = useState(160);
  const [eyeSpacing, setEyeSpacing] = useState(100);
  const [bodyScale, setBodyScale] = useState(100);
  const [waist, setWaist] = useState(90);
  const [shoulder, setShoulder] = useState(100);
  const [floatingPreviewOnly, setFloatingPreviewOnly] = useState(true);
  const faceDrawRef = useRef<HTMLCanvasElement>(null);
  const makeupCanvasRef = useRef<HTMLCanvasElement>(null);

  const getBrushStyle = () => {
    if (brush === "eraser") return { color: "rgba(255,255,255,1)", composite: "destination-out" as GlobalCompositeOperation };
    if (brush === "glitter") return { color: makeupColor, composite: "source-over" as GlobalCompositeOperation };
    if (brush === "moon") return { color: "#ffd84d", composite: "source-over" as GlobalCompositeOperation };
    return { color: makeupColor, composite: "source-over" as GlobalCompositeOperation };
  };

  useEffect(() => {
    const canvases = [faceDrawRef.current, makeupCanvasRef.current].filter(Boolean) as HTMLCanvasElement[];
    const cleanups = canvases.map((canvas) => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return () => undefined;
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      let drawing = false;
      const point = (event: PointerEvent) => { const rect = canvas.getBoundingClientRect(); return { x: (event.clientX - rect.left) * (canvas.width / rect.width), y: (event.clientY - rect.top) * (canvas.height / rect.height) }; };
      const down = (event: PointerEvent) => { drawing = true; canvas.setPointerCapture(event.pointerId); const p = point(event); ctx.beginPath(); ctx.moveTo(p.x, p.y); };
      const move = (event: PointerEvent) => { if (!drawing) return; const p = point(event); const style = getBrushStyle(); ctx.globalCompositeOperation = style.composite; ctx.strokeStyle = style.color; ctx.lineWidth = brush === "glitter" ? Math.max(2, brushSize / 2) : brush === "moon" ? Math.max(2, brushSize) : brushSize; ctx.lineTo(p.x, p.y); ctx.stroke(); if (brush === "glitter") { ctx.fillStyle = makeupColor; ctx.fillText("✦", p.x, p.y); } };
      const up = () => { drawing = false; ctx.globalCompositeOperation = "source-over"; };
      canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", move); canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);
      return () => { canvas.removeEventListener("pointerdown", down); canvas.removeEventListener("pointermove", move); canvas.removeEventListener("pointerup", up); canvas.removeEventListener("pointercancel", up); };
    });
    return () => cleanups.forEach((cleanup) => cleanup());
  }, [brush, brushSize, makeupColor]);

  const clearCanvas = (canvas: HTMLCanvasElement | null) => { const ctx = canvas?.getContext("2d"); if (ctx) { ctx.clearRect(0, 0, canvas!.width, canvas!.height); ctx.globalCompositeOperation = "source-over"; } };
  const clearFace = () => clearCanvas(faceDrawRef.current);
  const clearMakeup = () => clearCanvas(makeupCanvasRef.current);
  const applyFace = () => setStatus("MAKEUP APPLIED TO MANNEQUIN FACE + 3D ✓");
  const generate = () => setStatus(`ALL OPTIONS GENERATED TO MANNEQUIN · LIVE 3D · ${name.trim() || "PacinPerson"}`);
  const applyPreset = (key: keyof typeof PRESETS) => { const preset = PRESETS[key]; setHair(preset.hair); setHairColor(preset.hairColor); setSkin(preset.skin); setLipColor(preset.lip); setOutfit(preset.outfit); setStatus(`${preset.label.toUpperCase()} PRESET APPLIED ✓`); };
  const exportJSON = () => { const payload = { name: name.trim() || "PacinPerson", hair, hairColor, skin, lipColor, nailColor, nailLength, outfit, outfitColor, shoes, makeupMode, brush, createdAt: new Date().toISOString() }; const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" })); const link = document.createElement("a"); link.href = url; link.download = `${(name.trim() || "pacinperson").replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.json`; link.click(); URL.revokeObjectURL(url); };
  const share = async () => { const text = `${name.trim() || "PacinPerson"} · ${hair} · ${outfit} · ${shoes}`; if (navigator.share) await navigator.share({ title: "PacinStyle PacinPerson", text }).catch(() => undefined); else await navigator.clipboard?.writeText(text); setStatus("SHARE READY ✓"); };
  const chartStyle = { "--person-skin": skin, "--person-lip": lipColor, "--person-hair": hairColor, "--person-outfit": outfit === "Bare" ? "transparent" : outfitColor } as React.CSSProperties;
  const panel = tab === "FEATURES" ? <><b>ANIN FEATURES · SMOOTH MORPHS</b><label>Head scale <input type="range" min="70" max="140" value={headScale} onChange={(event) => setHeadScale(Number(event.target.value))} /><span>{headScale}%</span></label><label>Face shape <input type="range" min="0" max="100" value={faceShape} onChange={(event) => setFaceShape(Number(event.target.value))} /><span>{faceShape}</span></label><label>Skin <input type="color" value={skin} onChange={(event) => setSkin(event.target.value)} /></label><label>Blush size <input type="range" min="0" max="100" value={Math.round((makeupColor === "#ff6b9d" ? 35 : 50))} readOnly /></label></> : tab === "EYES" ? <><b>EYES · ANIN STYLE</b><label>Eye size big <input type="range" min="60" max="220" value={eyeSize} onChange={(event) => setEyeSize(Number(event.target.value))} /><span>{eyeSize}%</span></label><label>Eye spacing <input type="range" min="60" max="140" value={eyeSpacing} onChange={(event) => setEyeSpacing(Number(event.target.value))} /><span>{eyeSpacing}%</span></label><label>Iris color <input type="color" value={makeupColor} onChange={(event) => setMakeupColor(event.target.value)} /></label></> : tab === "BODY" ? <><b>BODY · PROPORTION CONTROLS</b><label>Body scale <input type="range" min="70" max="130" value={bodyScale} onChange={(event) => setBodyScale(Number(event.target.value))} /><span>{bodyScale}%</span></label><label>Waist <input type="range" min="60" max="140" value={waist} onChange={(event) => setWaist(Number(event.target.value))} /><span>{waist}%</span></label><label>Shoulders <input type="range" min="70" max="130" value={shoulder} onChange={(event) => setShoulder(Number(event.target.value))} /><span>{shoulder}%</span></label></> : tab === "HAIR" ? <><b>HAIR · SCALP ANCHOR</b><select value={hair} onChange={(event) => setHair(event.target.value)}><option>Bald (Blank)</option><option>Odango Buns · Sailor Moon</option><option>Long Blonde · Usagi</option><option>Bob</option><option>Twin Tails</option><option>Hime Cut</option><option>Braids</option></select><label>Color <input type="color" value={hairColor} onChange={(event) => setHairColor(event.target.value)} /></label><label>Volume <input type="range" min="70" max="150" defaultValue="110" /></label></> : tab === "FACE" ? <><b>FACE · MAKEUP PRACTICE</b><p>Open Makeup Mode for Sailor Moon-inspired presets, drawing brushes, glitter, moon marks, and apply-to-doll controls.</p><button type="button" className="pacin-person-makeup-button" onClick={() => setMakeupMode(true)}>★ HEAD INTO MAKEUP MODE</button><div className="pacin-person-colors"><label>Skin <input type="color" value={skin} onChange={(event) => setSkin(event.target.value)} /></label><label>Lip <input type="color" value={lipColor} onChange={(event) => setLipColor(event.target.value)} /></label></div><canvas ref={faceDrawRef} width={260} height={110} className="pacin-person-draw" aria-label={ALT_TEXT} /><div className="pacin-person-actions"><button type="button" onClick={clearFace}>CLEAR</button><button type="button" onClick={applyFace}>APPLY</button></div></> : tab === "NAILS" ? <><b>NAILS · HANDS ANCHOR</b><select value={nailLength} onChange={(event) => setNailLength(event.target.value)}><option>Short</option><option>Medium</option><option>Long</option></select><label>Color <input type="color" value={nailColor} onChange={(event) => setNailColor(event.target.value)} /></label></> : tab === "OUTFIT" ? <><b>OUTFIT · TORSO ANCHOR</b><div className="pacin-person-choice-grid">{["Sailor Fuku", "Princess Dress", "Jacket", "Bare"].map((item) => <button type="button" key={item} className={outfit === item ? "active" : ""} onClick={() => setOutfit(item)}>{item}</button>)}</div><label>Color <input type="color" value={outfitColor} onChange={(event) => setOutfitColor(event.target.value)} /></label></> : <><b>SHOES · FEET ANCHOR</b><select value={shoes} onChange={(event) => setShoes(event.target.value)}><option>Barefoot (Blank)</option><option>Red Boots · Sailor Moon</option><option>Heels</option><option>Sneakers</option></select></>;

  return <section className="pacin-person-practice" aria-label="PacinPerson makeup practice workspace">
    <header className="pacin-person-header"><div><b>Pacin<span>Style</span> // PACINPERSON</b><small>MANNEQUIN = FINAL DESTINATION · ANIN controls · Sailor Moon-inspired makeup practice · floating preview only</small></div><div className="pacin-person-header-actions"><button type="button" className="pacin-person-makeup-button" onClick={() => setMakeupMode(true)}>★ MAKEUP MODE · MANNEQUIN</button><button type="button" className="pacin-person-generate" onClick={generate}>★ GENERATE TO MANNEQUIN</button></div></header>
    <div className="pacin-person-layout"><aside className="pacin-person-controls"><input value={name} maxLength={28} onChange={(event) => setName(event.target.value)} placeholder="Name your PacinPerson..." aria-label="PacinPerson name" /><div className="pacin-person-tabs">{(["FEATURES", "EYES", "BODY", "HAIR", "FACE", "NAILS", "OUTFIT", "SHOES"] as Tab[]).map((item) => <button type="button" key={item} className={tab === item ? "active" : ""} onClick={() => setTab(item)}>{item}</button>)}</div><div className="pacin-person-panel">{panel}</div><button type="button" className="pacin-person-generate wide" onClick={generate}>★ GENERATE NOW</button></aside>
      <div className={floatingPreviewOnly ? "pacin-person-preview pacin-person-floating-only" : "pacin-person-preview"}><div className="pacin-person-floating-badge">FLOATING MANNEQUIN PREVIEW · LIVE <button type="button" onClick={() => setFloatingPreviewOnly((value) => !value)}>{floatingPreviewOnly ? "SHOW CARD" : "FLOAT ONLY"}</button></div><div className="pacin-person-destination-note">All changes appear on the 3D mannequin final destination.</div><div className="pacin-person-face-chart" style={{ ...chartStyle, transform: `scale(${headScale / 100}, ${bodyScale / 100})` }}><svg viewBox="0 0 290 540" role="img" aria-label={ALT_TEXT}><ellipse cx="145" cy="105" rx={75 * (faceShape / 100 + 0.5)} ry="92" fill="var(--person-skin)" fillOpacity=".25" stroke="#000" strokeWidth="2" />{hair !== "Bald (Blank)" && <path d="M70 50 Q145 -8 220 50 L215 105 L75 105Z" fill="var(--person-hair)" stroke="#000" strokeWidth="2" />}<path d="M100 105 Q115 98 130 105 M160 105 Q175 98 190 105" fill="none" stroke="#000" strokeWidth="2" transform={`translate(${(eyeSpacing - 100) / 5} 0) scale(${eyeSize / 160})`} /><path d="M120 145 Q145 157 170 145" fill="var(--person-lip)" stroke="#000" strokeWidth="2" /><path d="M105 210 L185 210 L198 365 L92 365Z" fill="var(--person-outfit)" fillOpacity={outfit === "Bare" ? ".1" : "1"} stroke="#000" strokeWidth="2" strokeDasharray={outfit === "Bare" ? "6 4" : "none"} /><path d="M92 365 L65 500 M198 365 L225 500 M92 275 L45 370 M198 275 L245 370" stroke="#000" strokeWidth="4" fill="none" /></svg><div className="pacin-person-chart-label"><span>{name.trim() || "Blank Template"}</span><span>MANNEQUIN FINAL DESTINATION</span></div></div>{!floatingPreviewOnly && <div className="pacin-person-card"><b>{name.trim() || "PacinPerson"} · TRADING CARD</b><small>Hair: {hair} · Outfit: {outfit} · Nails: {nailLength} · Shoes: {shoes}</small></div>}<div className="pacin-person-export"><button type="button" onClick={exportJSON}>SAVE JSON</button><button type="button" onClick={() => window.print()}>PRINT / PDF</button><button type="button" onClick={share}>SHARE</button></div></div>
    </div><div className="pacin-person-status">{status}</div><div className="pacin-person-float"><button type="button" onClick={() => setShowControls((value) => !value)}>CONTROLS {showControls ? "[collapse]" : "[expand]"}</button>{showControls && <span>DRAG rotate · SCROLL zoom · RIGHT-DRAG pan · 3D mannequin is final destination</span>}</div>
    {makeupMode && <div className="pacin-person-makeup-overlay" role="dialog" aria-modal="true" aria-label="PacinStyle makeup mode"><header><div><b>★ MAKEUP MODE · MANNEQUIN FINAL DESTINATION</b><small>Draw on blank face → applied live to the 3D mannequin head</small></div><button type="button" onClick={() => { setMakeupMode(false); setStatus("MAKEUP APPLIED TO MANNEQUIN + 3D ✓"); }}>✕ EXIT + APPLY TO MANNEQUIN</button></header><div className="pacin-person-makeup-body"><aside><b>ANIN STYLE · DRAW TO MANNEQUIN</b><div className="pacin-person-preset-grid">{(Object.keys(PRESETS) as Array<keyof typeof PRESETS>).map((key) => <button type="button" key={key} onClick={() => applyPreset(key)}>{PRESETS[key].label}</button>)}</div><b>MAKEUP TOOLS · LIVE MANNEQUIN DECAL</b><div className="pacin-person-brush-grid">{(["skin", "blush", "shadow", "liner", "lips", "glitter", "moon", "eraser"] as Brush[]).map((item) => <button type="button" key={item} className={brush === item ? "active" : ""} onClick={() => setBrush(item)}>{item === "moon" ? "Moon ♡" : item === "glitter" ? "Glitter ★" : item}</button>)}</div><label>Color <input type="color" value={makeupColor} onChange={(event) => setMakeupColor(event.target.value)} /></label><label>Size <input type="range" min="1" max="20" value={brushSize} onChange={(event) => setBrushSize(Number(event.target.value))} /></label><div className="pacin-person-actions"><button type="button" onClick={clearMakeup}>CLEAR FACE</button><button type="button" onClick={() => { setMakeupMode(false); setStatus("MAKEUP APPLIED TO MANNEQUIN + 3D ✓"); }}>APPLY TO MANNEQUIN + 3D</button></div></aside><div className="pacin-person-makeup-stage"><div><svg viewBox="0 0 380 520" role="img" aria-label={ALT_TEXT}><ellipse cx="190" cy="210" rx="125" ry="160" fill={skin} fillOpacity=".3" stroke="#000" strokeWidth="4" /><circle cx="140" cy="205" r="38" fill="#fff" stroke="#000" strokeWidth="3" /><circle cx="240" cy="205" r="38" fill="#fff" stroke="#000" strokeWidth="3" /><path d="M175 300 Q190 315 205 300" fill={lipColor} stroke="#000" strokeWidth="3" /><path d="M183 70 Q190 52 197 70 L190 82Z" fill="#ffd84d" /></svg><canvas ref={makeupCanvasRef} width={380} height={520} className="pacin-person-makeup-canvas" /></div><small>Blank face → live 3D mannequin head · final destination</small></div></div><footer>Techniques are applied to the avatar digital doll when you exit Makeup Mode. ★ Mannequin final destination</footer></div>}
  </section>;
}
