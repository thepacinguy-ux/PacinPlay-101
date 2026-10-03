import { ChangeEvent, PointerEvent, useEffect, useRef, useState } from "react";
import { ArrowLeft, ImagePlus, PenLine, Plus, Save, Send, Trash2, X } from "lucide-react";
import { Link } from "wouter";
import { PACINMEMO_LOGO } from "@/const";

type Tier = "free" | "silver" | "gold";
type ViewState = "list" | "edit" | "draw";

type Memo = {
  id: string;
  title: string;
  content: string;
  mediaUrl?: string;
  drawingUrl?: string;
  updatedAt: number;
};

const STORAGE_KEY = "pacin_memos";

export const loadMemos = (storage: Pick<Storage, "getItem"> | undefined): Memo[] => {
  if (!storage) return [];
  try {
    const saved = storage.getItem(STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved) as unknown;
    return Array.isArray(parsed) ? parsed.filter((memo): memo is Memo => Boolean(memo && typeof memo === "object" && "id" in memo && "title" in memo && "content" in memo)) : [];
  } catch {
    return [];
  }
};

export const saveMemos = (storage: Pick<Storage, "setItem"> | undefined, memos: Memo[]) => {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(memos));
    return true;
  } catch {
    return false;
  }
};

export const canAttachMedia = (tier: Tier) => tier !== "free";

const makeMemo = (): Memo => ({ id: `memo_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`, title: "", content: "", updatedAt: Date.now() });

export default function PacinMemo({ userTier = "silver" as Tier }: { userTier?: Tier; params?: Record<string, string | undefined> }) {
  const [memos, setMemos] = useState<Memo[]>(() => loadMemos(typeof window === "undefined" ? undefined : window.localStorage));
  const [activeMemo, setActiveMemo] = useState<Memo | null>(null);
  const [view, setView] = useState<ViewState>("list");
  const [isDrawing, setIsDrawing] = useState(false);
  const [storageNotice, setStorageNotice] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const persist = (next: Memo[]) => {
    setMemos(next);
    const ok = saveMemos(typeof window === "undefined" ? undefined : window.localStorage, next);
    setStorageNotice(ok ? "Saved locally on this device." : "Device storage is full. Export or remove rich media.");
  };

  useEffect(() => {
    if (view !== "draw" || !activeMemo?.drawingUrl || !canvasRef.current) return;
    const image = new Image();
    image.onload = () => canvasRef.current?.getContext("2d")?.drawImage(image, 0, 0, 420, 320);
    image.src = activeMemo.drawingUrl;
  }, [view, activeMemo?.drawingUrl]);

  const startNew = () => { setActiveMemo(makeMemo()); setStorageNotice(""); setView("edit"); };
  const openMemo = (memo: Memo) => { setActiveMemo(memo); setStorageNotice(""); setView("edit"); };
  const saveActive = () => {
    if (!activeMemo) return;
    const saved = { ...activeMemo, title: activeMemo.title.trim() || "Untitled Protocol", updatedAt: Date.now() };
    persist([saved, ...memos.filter((memo) => memo.id !== saved.id)]);
    setActiveMemo(saved);
    setView("list");
  };
  const discardActive = () => {
    if (!activeMemo) return;
    persist(memos.filter((memo) => memo.id !== activeMemo.id));
    setActiveMemo(null);
    setView("list");
  };

  const updateActive = (patch: Partial<Memo>) => setActiveMemo((memo) => memo ? { ...memo, ...patch } : memo);

  const uploadMedia = (event: ChangeEvent<HTMLInputElement>) => {
    if (!canAttachMedia(userTier)) { setStorageNotice("Rich media requires Silver tier."); return; }
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => updateActive({ mediaUrl: String(reader.result) });
    reader.readAsDataURL(file);
  };

  const point = (event: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return { x: ((event.clientX - rect.left) / rect.width) * canvas.width, y: ((event.clientY - rect.top) / rect.height) * canvas.height };
  };
  const startStroke = (event: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const position = point(event);
    const context = canvas?.getContext("2d");
    if (!context || !position) return;
    context.beginPath(); context.moveTo(position.x, position.y); canvas?.setPointerCapture(event.pointerId); setIsDrawing(true);
  };
  const drawStroke = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const position = point(event); const context = canvasRef.current?.getContext("2d");
    if (!context || !position) return;
    context.strokeStyle = "#f59e0b"; context.lineWidth = 4; context.lineCap = "round"; context.lineTo(position.x, position.y); context.stroke();
  };
  const stopStroke = () => setIsDrawing(false);
  const clearCanvas = () => canvasRef.current?.getContext("2d")?.clearRect(0, 0, 420, 320);
  const saveDrawing = () => { const drawingUrl = canvasRef.current?.toDataURL("image/png"); if (drawingUrl) updateActive({ drawingUrl }); setView("edit"); };
  const shareActive = async () => {
    if (!activeMemo) return;
    const text = `${activeMemo.title || "Untitled Protocol"}\n\n${activeMemo.content}`;
    if (navigator.share) { try { await navigator.share({ title: activeMemo.title || "PacinMemo", text }); } catch { /* user cancelled share */ } }
    else if (navigator.clipboard) { await navigator.clipboard.writeText(text); setStorageNotice("Memo copied to clipboard."); }
    else setStorageNotice("Sharing is not supported on this device.");
  };

  return <main className="min-h-screen bg-slate-950 px-3 py-4 text-white sm:px-6">
    <section className="mx-auto flex min-h-[calc(100vh-2rem)] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border-2 border-amber-500 bg-slate-900 shadow-2xl">
      <header className="flex flex-wrap items-center gap-3 border-b border-amber-500/30 bg-slate-950/80 p-4">
        <Link href="/" className="rounded-full border border-amber-500/50 px-3 py-2 text-xs font-bold text-amber-200"><ArrowLeft size={14} className="mr-1 inline" /> Hub</Link>
        <img src={PACINMEMO_LOGO} alt="PacinGuy Productions- PcinGame Universe" className="h-12 w-12 rounded-xl object-cover" />
        <div><h1 className="text-xl font-black text-amber-400">PacinMemo</h1><p className="text-[10px] uppercase tracking-[0.2em] text-slate-400">Memory Vault · Local Capture</p></div>
        {view !== "list" && <button type="button" className="ml-auto rounded-lg border border-white/10 px-3 py-2 text-xs font-bold" onClick={() => setView("list")}><X size={14} className="mr-1 inline" /> Back</button>}
      </header>
      <div className="flex-1 p-4 sm:p-6">
        {storageNotice && <div className="mb-3 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">{storageNotice}</div>}
        {view === "list" && <div className="flex h-full flex-col">
          <div className="mb-4 flex items-center justify-between"><div><p className="text-xs uppercase tracking-[0.2em] text-slate-400">Cognitive capture</p><h2 className="text-2xl font-black text-white">Your private vault</h2></div><span className="rounded-full bg-amber-400/15 px-3 py-1 text-xs font-bold text-amber-300">{memos.length} entries</span></div>
          <div className="grid flex-1 content-start gap-3 overflow-y-auto sm:grid-cols-2">{memos.length === 0 ? <div className="col-span-full flex min-h-56 flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 text-center text-slate-400"><span className="mb-3 text-4xl">📝</span><b className="text-white">Vault empty.</b><span className="text-xs">Create a note or use device dictation to capture a thought.</span></div> : memos.map((memo) => <button type="button" key={memo.id} onClick={() => openMemo(memo)} className="rounded-2xl border border-white/10 bg-black/20 p-4 text-left transition hover:border-amber-400/50"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><h3 className="truncate font-bold text-amber-300">{memo.title || "Untitled Protocol"}</h3><p className="mt-1 line-clamp-3 text-xs text-slate-400">{memo.content || "No text content"}</p></div><div className="flex gap-1 text-xs">{memo.mediaUrl && <span>📷</span>}{memo.drawingUrl && <span>✏️</span>}</div></div><time className="mt-3 block text-[10px] text-slate-500">{new Date(memo.updatedAt).toLocaleString()}</time></button>)}</div>
          <button type="button" onClick={startNew} className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-amber-400 py-4 font-black uppercase tracking-[0.12em] text-slate-950 transition active:scale-[0.98]"><Plus size={18} /> Create New Entry</button>
        </div>}
        {view === "edit" && activeMemo && <div className="flex h-full flex-col">
          <input aria-label="Memo title" value={activeMemo.title} onChange={(event) => updateActive({ title: event.target.value })} placeholder="Protocol title..." className="mb-4 border-b-2 border-white/10 bg-transparent py-3 text-xl font-black text-amber-300 outline-none focus:border-amber-400" />
          <textarea aria-label="Memo content" value={activeMemo.content} onChange={(event) => updateActive({ content: event.target.value })} placeholder="Record your thoughts. Your device keyboard may provide voice dictation." className="min-h-56 flex-1 resize-none rounded-2xl border border-white/10 bg-black/20 p-4 text-sm leading-relaxed outline-none focus:border-amber-400/60" />
          {(activeMemo.mediaUrl || activeMemo.drawingUrl) && <div className="mt-4 grid grid-cols-2 gap-3">{activeMemo.mediaUrl && <div className="relative"><img src={activeMemo.mediaUrl} alt="PacinGuy Productions- PcinGame Universe" className="h-28 w-full rounded-xl object-cover" /><button type="button" aria-label="Remove media" onClick={() => updateActive({ mediaUrl: undefined })} className="absolute right-2 top-2 rounded bg-red-500 px-2 py-1 text-[10px] font-bold">Remove</button></div>}{activeMemo.drawingUrl && <div className="relative"><img src={activeMemo.drawingUrl} alt="PacinGuy Productions- PcinGame Universe" className="h-28 w-full rounded-xl bg-black/40 object-cover" /><button type="button" aria-label="Remove sketch" onClick={() => updateActive({ drawingUrl: undefined })} className="absolute right-2 top-2 rounded bg-red-500 px-2 py-1 text-[10px] font-bold">Remove</button></div>}</div>}
          <div className="mt-4 grid grid-cols-3 gap-2"><label className={`flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-white/10 px-2 py-3 text-xs font-bold ${canAttachMedia(userTier) ? "hover:bg-white/5" : "opacity-45"}`}><ImagePlus size={15} /> Media<input type="file" accept="image/*" className="hidden" onChange={uploadMedia} disabled={!canAttachMedia(userTier)} /></label><button type="button" onClick={() => setView("draw")} className="flex items-center justify-center gap-1 rounded-xl border border-white/10 px-2 py-3 text-xs font-bold hover:bg-white/5"><PenLine size={15} /> Sketch</button><button type="button" onClick={shareActive} className="flex items-center justify-center gap-1 rounded-xl border border-white/10 px-2 py-3 text-xs font-bold hover:bg-white/5"><Send size={15} /> Share</button></div>
          <div className="mt-3 grid grid-cols-3 gap-2"><button type="button" onClick={saveActive} className="col-span-2 flex items-center justify-center gap-2 rounded-xl bg-amber-400 py-3 text-xs font-black uppercase text-slate-950"><Save size={15} /> Save Entry</button><button type="button" onClick={discardActive} className="flex items-center justify-center gap-1 rounded-xl border border-red-500/50 py-3 text-xs font-bold text-red-300"><Trash2 size={15} /> Discard</button></div>
        </div>}
        {view === "draw" && activeMemo && <div className="flex h-full flex-col"><p className="mb-3 text-center text-xs text-slate-400">Draw with your finger or stylus.</p><canvas ref={canvasRef} width={420} height={320} onPointerDown={startStroke} onPointerMove={drawStroke} onPointerUp={stopStroke} onPointerCancel={stopStroke} className="min-h-64 w-full flex-1 touch-none rounded-2xl border border-amber-400/30 bg-slate-950" /><div className="mt-4 grid grid-cols-2 gap-2"><button type="button" onClick={clearCanvas} className="rounded-xl border border-white/15 py-3 text-xs font-bold">Clear Canvas</button><button type="button" onClick={saveDrawing} className="rounded-xl bg-amber-400 py-3 text-xs font-black text-slate-950">Attach Sketch</button></div></div>}
      </div>
    </section>
  </main>;
}

export const PacinMemoConfig = { id: "pacinMemo", name: "PacinMemo", sector: "Mind & Puzzle", description: "Locally stored cognitive capture protocol with text, voice-dictation support, media, and canvas sketching.", icon: PACINMEMO_LOGO, tier: { free: ["text", "sketch", "share"], silver: ["rich-media"], gold: ["cloud-sync"] } } as const;
