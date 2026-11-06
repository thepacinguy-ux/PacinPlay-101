import React, { useRef, useState } from "react";
import { useHaptics } from "@/contexts/HapticsContext";
import PacinDoodleSaveSheet from "@/components/PacinDoodleSaveSheet";
import PacinDoodleShareSheet from "@/components/PacinDoodleShareSheet";
import PacinDoodleAnimationStudio from "@/components/PacinDoodleAnimationStudio";
import { defaultDoodleName, deleteDoodleGallery, downloadDoodleBlob, extensionForDoodleFormat, readDoodleGallery, renderDoodleBlob, writeDoodleGallery, type DoodleExportFormat, type DoodleGalleryItem } from "@/utils/pacinDoodleExport";

export const PACIN_DOODLE_COLORS = ["#00d9ff", "#ff7a00", "#fff8b0", "#ff3b9a", "#00ff88", "#ffffff"];
export type BrushType = "pen" | "marker" | "highlighter";
export type DoodleStroke = { d: string; color: string; width: number; brushType: BrushType; opacity: number };

const BRUSH_PRESETS = [2, 5, 10, 20, 35];
const ERASER_PRESETS = [10, 25, 50];
const BRUSH_DEFAULTS: Record<BrushType, number> = { pen: 5, marker: 12, highlighter: 20 };
const storageGet = (key: string, fallback: string) => typeof window === "undefined" ? fallback : window.localStorage.getItem(key) ?? fallback;

export function pointInDoodleViewBox(event: React.PointerEvent<SVGSVGElement>, svg: SVGSVGElement) {
  const rect = svg.getBoundingClientRect();
  return { x: Math.max(0, Math.min(800, ((event.clientX - rect.left) / rect.width) * 800)), y: Math.max(0, Math.min(520, ((event.clientY - rect.top) / rect.height) * 520)) };
}

export default function PacinDoodle() {
  const { vibrate } = useHaptics();
  const svgRef = useRef<SVGSVGElement>(null);
  const [paths, setPaths] = useState<DoodleStroke[]>([]);
  const [redoPaths, setRedoPaths] = useState<DoodleStroke[]>([]);
  const [current, setCurrent] = useState("");
  const [color, setColor] = useState(PACIN_DOODLE_COLORS[0]);
  const [brushType, setBrushType] = useState<BrushType>(() => storageGet("pacinDoodle_brushType", "pen") as BrushType);
  const [brushWidths, setBrushWidths] = useState<Record<BrushType, number>>(() => {
    const fallback = { ...BRUSH_DEFAULTS };
    if (typeof window !== "undefined") { try { Object.assign(fallback, JSON.parse(window.localStorage.getItem("pacinDoodle_thickness_profiles") || "{}")); } catch {} }
    return fallback;
  });
  const [eraserWidth, setEraserWidth] = useState(25);
  const [tool, setTool] = useState<"brush" | "eraser">("brush");
  const [drawing, setDrawing] = useState(false);
  const width = tool === "eraser" ? eraserWidth : brushWidths[brushType];
  const opacity = brushType === "highlighter" ? .5 : brushType === "marker" ? .82 : 1;
  const persist = (next: Record<BrushType, number>, type = brushType) => { setBrushWidths(next); if (typeof window !== "undefined") { window.localStorage.setItem("pacinDoodle_thickness_profiles", JSON.stringify(next)); window.localStorage.setItem("pacinDoodle_thickness", String(next[type])); window.localStorage.setItem("pacinDoodle_brushType", type); } };
  const setBrush = (type: BrushType) => { setBrushType(type); persist(brushWidths, type); setTool("brush"); };
  const setWidth = (value: number) => { const next = { ...brushWidths, [brushType]: value }; persist(next); };
  const point = (event: React.PointerEvent<SVGSVGElement>) => pointInDoodleViewBox(event, svgRef.current!);
  const begin = (event: React.PointerEvent<SVGSVGElement>) => { if (!svgRef.current) return; svgRef.current.setPointerCapture(event.pointerId); const p = point(event); setDrawing(true); setCurrent(`M${p.x.toFixed(1)} ${p.y.toFixed(1)}`); vibrate("tap"); };
  const move = (event: React.PointerEvent<SVGSVGElement>) => { if (!drawing || !svgRef.current) return; const p = point(event); setCurrent(value => `${value} L${p.x.toFixed(1)} ${p.y.toFixed(1)}`); };
  const end = (event: React.PointerEvent<SVGSVGElement>) => { if (!drawing) return; if (svgRef.current?.hasPointerCapture(event.pointerId)) svgRef.current.releasePointerCapture(event.pointerId); if (current) { const stroke: DoodleStroke = { d: current, color: tool === "eraser" ? "#0e1830" : color, width, brushType, opacity: tool === "eraser" ? 1 : opacity }; setPaths(value => [...value, stroke]); setRedoPaths([]); } setCurrent(""); setDrawing(false); vibrate("complete"); };
  const undo = () => { setPaths(value => { if (!value.length) return value; setRedoPaths(redo => [value[value.length - 1], ...redo]); return value.slice(0, -1); }); vibrate("progress"); };
  const redo = () => { setRedoPaths(value => { const [first, ...rest] = value; if (!first) return value; setPaths(currentPaths => [...currentPaths, first]); return rest; }); vibrate("progress"); };
  const clear = () => { setPaths([]); setRedoPaths([]); setCurrent(""); vibrate("progress"); };
  const choosePreset = (value: number) => setWidth(value);
  const [saveOpen, setSaveOpen] = useState(false); const [shareOpen, setShareOpen] = useState(false); const [studioOpen, setStudioOpen] = useState(false); const [gallery, setGallery] = useState<DoodleGalleryItem[]>(() => readDoodleGallery()); const [lastFormat, setLastFormat] = useState<DoodleExportFormat>("jpeg"); const [toast, setToast] = useState("");
  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(""), 2600); };
  const saveDrawing = async (format: DoodleExportFormat, name: string, quality: number, transparent: boolean, toGallery: boolean) => { try { const blob = await renderDoodleBlob(paths, format, quality, transparent); const extension = extensionForDoodleFormat(format); if (!toGallery) downloadDoodleBlob(blob, `${name}.${extension}`); const preview = format === "jpeg" || format === "png" || format === "webp" ? URL.createObjectURL(blob) : ""; if (toGallery) { const item = { id: crypto.randomUUID(), name, format, createdAt: new Date().toISOString(), preview, strokes: paths }; writeDoodleGallery(item); setGallery(readDoodleGallery()); } setLastFormat(format); setSaveOpen(false); notify(toGallery ? `Saved to PacinDoodle Gallery ✓` : `Saved as ${name}.${extension} ✓`); } catch { notify("Could not save drawing — try again"); } };
  const shareDrawing = async (format: DoodleExportFormat, target: "native" | "copy" | "download" | "whatsapp" | "email" | "messages") => { try { const blob = await renderDoodleBlob(paths, format, .9, false); const extension = extensionForDoodleFormat(format); const file = new File([blob], `PacinDoodle.${extension}`, { type: blob.type }); if (target === "native" && navigator.share) await navigator.share({ title: "PacinDoodle", text: "Made in PacinDoodle", files: [file] }); else if (target === "copy" && navigator.clipboard && blob.type.startsWith("image/") && "ClipboardItem" in window) await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })]); else if (target === "whatsapp") window.open(`https://wa.me/?text=${encodeURIComponent("Made in PacinDoodle")}`, "_blank", "noopener,noreferrer"); else if (target === "email") window.open(`mailto:?subject=${encodeURIComponent("PacinDoodle drawing")}&body=${encodeURIComponent("Made in PacinDoodle")}`, "_blank"); else if (target === "messages") window.open(`sms:?&body=${encodeURIComponent("Made in PacinDoodle")}`, "_blank"); else downloadDoodleBlob(blob, `PacinDoodle.${extension}`); setShareOpen(false); notify(target === "copy" ? "Image copied — Paste anywhere ✓" : "Share ready ✓"); } catch { notify("Share unavailable — downloaded a copy instead"); const blob = await renderDoodleBlob(paths, format, .9, false); downloadDoodleBlob(blob, `PacinDoodle.${extensionForDoodleFormat(format)}`); } };
  const saveAnimation = (frames: DoodleStroke[][], name: string) => { const item = { id: crypto.randomUUID(), name: name || "PacinDoodle_Animation", format: "gif" as DoodleExportFormat, createdAt: new Date().toISOString(), preview: "", strokes: frames[0] || [], animation: true }; writeDoodleGallery(item); setGallery(readDoodleGallery()); setStudioOpen(false); notify("Animation saved to PacinDoodle Gallery ✓"); };

  return <main className="mx-auto flex min-h-[75vh] w-full max-w-4xl flex-col rounded-3xl border-2 border-cyan-400 bg-[#070e22] p-4 font-mono text-white shadow-2xl sm:p-6">
    <header className="mb-3 flex flex-wrap items-center gap-2"><button type="button" onClick={() => window.history.back()} className="min-h-14 rounded-xl bg-white/10 px-4 text-xs font-black">← BACK TO PACINARK</button><div className="min-w-48 flex-1"><h1 className="text-xl font-black text-white [text-shadow:1px_1px_0_#000]">PacinDoodle // MIND CANVAS</h1><p className="mt-1 text-[10px] uppercase tracking-widest text-cyan-300">PacinDoodle · {tool === "eraser" ? "Eraser" : brushType[0].toUpperCase() + brushType.slice(1)} · {width}px · {color}</p></div><button type="button" onClick={() => setSaveOpen(true)} className="min-h-14 rounded-xl bg-cyan-300 px-4 text-xs font-black text-black">💾 SAVE</button><button type="button" onClick={() => setShareOpen(true)} className="min-h-14 rounded-xl bg-orange-400 px-4 text-xs font-black text-black">📤 SHARE</button><button type="button" onClick={() => setStudioOpen(true)} className="min-h-14 rounded-xl bg-[#7C3AED] px-4 text-xs font-black text-white">🎬 ANIMATION STUDIO</button></header>
    <div className="mb-3 rounded-2xl border border-cyan-400/30 bg-[#0e1830] p-3 text-xs">
      <div className="flex flex-wrap items-center gap-2"><b className="mr-1 text-cyan-200">BRUSH THICKNESS</b>{BRUSH_PRESETS.map(value => <button type="button" key={value} onClick={() => { setTool("brush"); choosePreset(value); }} className={`flex items-center gap-1 rounded-lg border px-2 py-1 ${tool === "brush" && width === value ? "border-blue-300 bg-blue-500 text-black ring-2 ring-black" : "border-white/20 bg-black/30"}`}><i className="inline-block rounded-full bg-white" style={{ width: Math.min(value, 18), height: Math.min(value, 18) }} /> {value === 2 ? "XS" : value === 5 ? "S" : value === 10 ? "M" : value === 20 ? "L" : "XL"} {value}px</button>)}</div>
      <div className="mt-2 flex flex-wrap items-center gap-2"><b className="mr-1 text-red-200">ERASER</b>{ERASER_PRESETS.map(value => <button type="button" key={value} onClick={() => { setTool("eraser"); setEraserWidth(value); }} className={`rounded-lg border px-2 py-1 ${tool === "eraser" && eraserWidth === value ? "border-red-300 bg-red-500 text-black ring-2 ring-black" : "border-white/20 bg-black/30"}`}>Eraser {value === 10 ? "S" : value === 25 ? "M" : "L"} {value}px</button>)}</div>
      <div className="mt-2 flex items-center gap-2"><label className="min-w-24">Thickness: <b>{width}px</b></label><input aria-label="Brush thickness slider" className="min-w-40 flex-1 accent-blue-400" type="range" min="1" max="60" value={width} onChange={event => { setTool("brush"); setWidth(Number(event.target.value)); }} /><span className="h-10 w-10 rounded-full border border-white/40" style={{ background: tool === "eraser" ? "#0e1830" : color, width: Math.min(40, width), height: Math.min(40, width) }} /></div>
      <div className="mt-2 flex flex-wrap gap-2">{(["pen", "marker", "highlighter"] as BrushType[]).map(type => <button type="button" key={type} onClick={() => setBrush(type)} className={`rounded-full border px-3 py-1 uppercase ${tool === "brush" && brushType === type ? "border-blue-300 bg-blue-500 text-black" : "border-white/20"}`}>{type}</button>)}</div>
    </div>
    <svg ref={svgRef} viewBox="0 0 800 520" role="img" aria-label="PacinGuy Productions- PcinGame Universe PacinDoodle drawing canvas" onPointerDown={begin} onPointerMove={move} onPointerUp={end} onPointerCancel={end} className="min-h-[320px] w-full flex-1 cursor-crosshair touch-none rounded-2xl border-2 border-[#1a2747] bg-[#0e1830]"><rect width="800" height="520" fill="#0e1830" />{paths.map((path, index) => <path key={`${index}-${path.d.slice(0, 10)}`} d={path.d} stroke={path.color} strokeWidth={path.width} strokeOpacity={path.opacity} strokeLinecap="round" strokeLinejoin="round" fill="none" />)}{current && <path d={current} stroke={tool === "eraser" ? "#0e1830" : color} strokeWidth={width} strokeOpacity={tool === "eraser" ? 1 : opacity} strokeLinecap="round" strokeLinejoin="round" fill="none" />}</svg>
    <div className="mt-4 flex flex-wrap justify-center gap-3">{PACIN_DOODLE_COLORS.map(option => <button type="button" key={option} aria-label={`Choose doodle color ${option}`} onClick={() => setColor(option)} className={`h-8 w-8 rounded-full border-2 ${color === option ? "border-white ring-2 ring-cyan-300" : "border-black/50"}`} style={{ backgroundColor: option }} />)}</div>
    <div className="mt-4 flex justify-center gap-3"><button type="button" onClick={undo} disabled={!paths.length} className="rounded-full bg-[#1a2747] px-5 py-2 text-xs font-black disabled:opacity-40">UNDO</button><button type="button" onClick={redo} disabled={!redoPaths.length} className="rounded-full bg-[#1a2747] px-5 py-2 text-xs font-black disabled:opacity-40">REDO</button><button type="button" onClick={clear} disabled={!paths.length && !current} className="rounded-full bg-red-500 px-5 py-2 text-xs font-black text-white disabled:opacity-40">CLEAR</button></div>
    <section className="mt-6 rounded-2xl border border-cyan-400/30 bg-[#0e1830] p-3"><h2 className="font-black text-cyan-200">MY GALLERY · DRAWINGS + ANIMATIONS</h2><div className="mt-3 flex gap-3 overflow-x-auto pb-2">{gallery.length ? gallery.map(item => <article key={item.id} className="min-w-40 rounded-xl border border-white/20 bg-black/20 p-2 text-xs"><div className="grid h-20 place-items-center rounded bg-[#0e1830] text-2xl">{item.animation ? "▶️" : "🖼️"}</div><b className="mt-2 block truncate">{item.name}</b><small className="text-white/50">{new Date(item.createdAt).toLocaleDateString()} · {item.format.toUpperCase()}</small><div className="mt-2 flex gap-1"><button type="button" onClick={() => setPaths(item.strokes)} className="rounded bg-white/10 px-2 py-1">OPEN</button><button type="button" onClick={() => { deleteDoodleGallery(item.id); setGallery(readDoodleGallery()); }} className="rounded bg-red-500 px-2 py-1">DELETE</button></div></article>) : <p className="text-xs text-white/50">Save a drawing or animation to see it here.</p>}</div></section>
    {toast && <div role="status" className="fixed bottom-5 left-1/2 z-[180] -translate-x-1/2 rounded-full bg-black px-5 py-3 text-xs font-black text-white shadow-2xl">{toast}</div>}
    <PacinDoodleSaveSheet open={saveOpen} defaultName={defaultDoodleName()} onClose={() => setSaveOpen(false)} onSave={saveDrawing} />
    <PacinDoodleShareSheet open={shareOpen} lastFormat={lastFormat} onClose={() => setShareOpen(false)} onShare={shareDrawing} />
    <PacinDoodleAnimationStudio open={studioOpen} initialFrame={paths} onClose={() => setStudioOpen(false)} onSaveGallery={saveAnimation} />
  </main>;
}
