import React, { useEffect, useMemo, useRef, useState } from "react";
import { useHaptics } from "@/contexts/HapticsContext";
import ReadAloudControls from "@/components/ReadAloudControls";
import TextToolbar from "@/components/TextToolbar";
import { pacinConfirm } from "@/components/PacinModal";

export type PacinLogMood = { id: string; label: string; color: string; icon: string };
export type PacinLogNote = { id: string; text: string; color: string; mood: PacinLogMood; date: string; day: string };

export const PACIN_LOG_MOODS: PacinLogMood[] = [
  { id: "charged", label: "CHARGED", color: "#00ff88", icon: "⚡" },
  { id: "focused", label: "FOCUSED", color: "#00d9ff", icon: "🎯" },
  { id: "glitched", label: "GLITCHED", color: "#ff7a00", icon: "⚠️" },
  { id: "low", label: "LOW BAT", color: "#ff3b9a", icon: "🪫" },
  { id: "offline", label: "OFFLINE", color: "#7a8bb0", icon: "🌙" },
];
export const PACIN_LOG_PROMPTS = ["Primary win protocol today?", "System glitch you patched?", "Who boosted your core?", "Next mission objective?", "Gratitude signal?", "What made you feel charged?", "One thing to offload?"];
export const PACIN_LOG_STICKY_COLORS = ["#ff7a00", "#00d9ff", "#fff8b0", "#ff3b9a", "#00ff88"];
export const PACIN_LOG_STORAGE_KEY = "pacinlog_archives";
export const PACIN_LOG_PIN_KEY = "pacinlog_pin";

export function loadPacinLogNotes(storage: Pick<Storage, "getItem"> = window.localStorage): PacinLogNote[] {
  try {
    const value = storage.getItem(PACIN_LOG_STORAGE_KEY);
    if (!value) return [];
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter(note => note && typeof note.id === "string" && typeof note.text === "string") : [];
  } catch { return []; }
}

export function savePacinLogNotes(notes: PacinLogNote[], storage: Pick<Storage, "setItem"> = window.localStorage): boolean {
  try { storage.setItem(PACIN_LOG_STORAGE_KEY, JSON.stringify(notes)); return true; } catch { return false; }
}

export function filterPacinLogNotes(notes: PacinLogNote[], query: string) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return notes;
  return notes.filter(note => note.text.toLowerCase().includes(normalized) || note.mood.label.toLowerCase().includes(normalized));
}

function Button({ children, onClick, className = "", disabled = false }: { children: React.ReactNode; onClick?: () => void; className?: string; disabled?: boolean }) {
  return <button type="button" disabled={disabled} onClick={onClick} className={`rounded-lg border border-white/15 px-3 py-2 text-xs font-black transition hover:border-cyan-300 hover:bg-white/10 active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-40 ${className}`}>{children}</button>;
}

export default function PacinLog() {
  const { vibrate } = useHaptics();
  const [view, setView] = useState<"loading" | "locked" | "dashboard">("loading");
  const [savedPin, setSavedPin] = useState<string | null>(null);
  const [pinInput, setPinInput] = useState("");
  const [notes, setNotes] = useState<PacinLogNote[]>([]);
  const [text, setText] = useState("");
  const [color, setColor] = useState(PACIN_LOG_STICKY_COLORS[0]);
  const [mood, setMood] = useState(PACIN_LOG_MOODS[0]);
  const [prompt, setPrompt] = useState(PACIN_LOG_PROMPTS[0]);
  const [search, setSearch] = useState("");
  const [securityOpen, setSecurityOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const journalRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    try {
      const pin = window.localStorage.getItem(PACIN_LOG_PIN_KEY);
      setSavedPin(pin);
      setNotes(loadPacinLogNotes());
      setView(pin ? "locked" : "dashboard");
      setPrompt(PACIN_LOG_PROMPTS[Math.floor(Math.random() * PACIN_LOG_PROMPTS.length)]);
    } catch { setView("dashboard"); }
  }, []);

  const persist = (next: PacinLogNote[]) => { setNotes(next); savePacinLogNotes(next); };
  const cyclePrompt = () => { setPrompt(PACIN_LOG_PROMPTS[Math.floor(Math.random() * PACIN_LOG_PROMPTS.length)]); vibrate("tap"); };
  const unlock = () => {
    if (pinInput === savedPin) { setView("dashboard"); setPinInput(""); vibrate("complete"); }
    else { setNotice("ERR: INVALID PIN"); vibrate("error"); }
  };
  const updatePin = () => {
    try {
      if (!pinInput) { window.localStorage.removeItem(PACIN_LOG_PIN_KEY); setSavedPin(null); setNotice("SECURITY REMOVED"); }
      else { window.localStorage.setItem(PACIN_LOG_PIN_KEY, pinInput); setSavedPin(pinInput); setNotice("SECURITY UPDATED · LOCAL DEVICE GATE ENABLED"); }
      setPinInput(""); vibrate("complete");
    } catch { setNotice("SECURITY STORAGE UNAVAILABLE"); vibrate("error"); }
  };
  const addNote = () => {
    if (!text.trim()) { setNotice("ENTER A LOG FRAGMENT FIRST"); vibrate("error"); return; }
    const now = new Date();
    const note: PacinLogNote = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, text: text.trim(), color, mood, date: now.toLocaleString(), day: now.toDateString() };
    persist([note, ...notes]); setText(""); cyclePrompt(); setNotice("ARCHIVE FRAGMENT STORED"); vibrate("complete");
  };
  const deleteNote = (id: string) => { void pacinConfirm("Delete this archive fragment? This cannot be undone.", "Delete this item?").then((accepted) => { if (!accepted) return; persist(notes.filter(note => note.id !== id)); setNotice("ARCHIVE FRAGMENT PURGED"); vibrate("progress"); }); };
  const filteredNotes = useMemo(() => filterPacinLogNotes(notes, search), [notes, search]);

  if (view === "loading") return <main className="grid min-h-[70vh] place-items-center rounded-3xl border-2 border-cyan-400 bg-[#080d1d] p-6 text-cyan-300"><p className="font-mono text-sm tracking-widest">BOOTING ARCHIVE...</p></main>;
  if (view === "locked") return <main className="mx-auto grid min-h-[70vh] w-full max-w-5xl place-items-center rounded-3xl border-2 border-cyan-400 bg-[#080d1d] p-6 text-center text-white"><div><img src="/manus-storage/PacinLog_92c5730c.jpg" alt="PacinPlay" className="mx-auto mb-5 h-24 w-24 rounded-3xl border border-cyan-300/60 object-cover" /><h1 className="mb-2 text-2xl font-black text-cyan-300 [text-shadow:1px_1px_0_#000]">PACINLOG SECURED</h1><p className="mb-6 text-xs text-slate-400">Enter Operator PIN to decrypt local archives.</p><input autoFocus type="password" inputMode="numeric" value={pinInput} onChange={event => setPinInput(event.target.value)} onKeyDown={event => { if (event.key === "Enter") unlock(); }} placeholder="PIN" className="mb-3 block w-full max-w-xs rounded-xl border border-white/20 bg-black/50 px-5 py-3 text-center text-2xl tracking-[.5em] text-cyan-300 outline-none focus:border-cyan-300" /><Button onClick={unlock} className="w-full max-w-xs border-cyan-300 bg-cyan-300 text-black">DECRYPT</Button>{notice && <p role="status" className="mt-4 text-xs text-orange-300">{notice}</p>}</div></main>;

  return <main className="mx-auto flex min-h-[75vh] w-full max-w-6xl flex-col gap-4 rounded-3xl border-2 border-cyan-400 bg-[#080d1d] p-3 font-mono text-white shadow-2xl sm:p-5">
    <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/40 p-3"><div className="flex items-center gap-3"><img src="/manus-storage/PacinLog_92c5730c.jpg" alt="PacinPlay" className="h-12 w-12 rounded-xl border border-cyan-300/60 object-cover" /><div><h1 className="text-lg font-black text-cyan-300 [text-shadow:1px_1px_0_#000]">PacinLog // OPERATOR LOG</h1><p className="text-[10px] uppercase tracking-widest text-slate-400">Cognitive Archive · {notes.length} Entries · System Active</p></div></div><Button onClick={() => { setSecurityOpen(value => !value); vibrate("tap"); }} className={securityOpen ? "border-orange-400 text-orange-300" : ""}>🔐 SECURITY {securityOpen ? "▲" : "▼"}</Button></header>
    {securityOpen && <section className="flex flex-wrap items-end gap-3 rounded-2xl border border-orange-400/40 bg-orange-400/5 p-4"><div className="min-w-[220px] flex-1"><label className="mb-1 block text-[10px] uppercase tracking-widest text-orange-300">Local PIN · blank removes gate</label><input type="password" inputMode="numeric" value={pinInput} onChange={event => setPinInput(event.target.value)} placeholder={savedPin ? "Enter new PIN or blank to remove" : "Set a local PIN"} className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm text-white outline-none focus:border-orange-300" /></div><Button onClick={updatePin} className="border-orange-400 text-orange-300">UPDATE SECURITY</Button></section>}
    <section className="grid min-h-0 flex-1 gap-4 lg:grid-cols-[minmax(280px,.9fr)_minmax(0,1.6fr)]"><div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-black/30 p-4"><div className="flex items-start justify-between gap-3"><div><p className="text-[10px] uppercase tracking-widest text-slate-400">Daily signal</p><p className="mt-2 text-lg font-black text-white">{prompt}</p></div><Button onClick={cyclePrompt} className="shrink-0 border-cyan-300 text-cyan-300">NEW PROMPT</Button></div><ReadAloudControls text={text} label="Read Aloud" /><TextToolbar targetRef={journalRef} value={text} onChange={setText} label="Journal text tools" /><textarea ref={journalRef} value={text} onChange={event => setText(event.target.value)} placeholder="Write an archive fragment..." className="min-h-36 flex-1 resize-none rounded-xl border border-white/15 bg-slate-950/80 p-3 text-sm text-white outline-none focus:border-cyan-300" /><div><p className="mb-2 text-[10px] uppercase tracking-widest text-slate-400">Mood signal</p><div className="flex flex-wrap gap-2">{PACIN_LOG_MOODS.map(option => <button type="button" key={option.id} aria-label={`Mood ${option.label}`} onClick={() => { setMood(option); vibrate("tap"); }} className={`rounded-lg border px-2 py-2 text-xs font-black ${mood.id === option.id ? "ring-2 ring-white" : "opacity-70"}`} style={{ borderColor: option.color, color: option.color }}>{option.icon} {option.label}</button>)}</div></div><div><p className="mb-2 text-[10px] uppercase tracking-widest text-slate-400">Sticky color</p><div className="flex gap-3">{PACIN_LOG_STICKY_COLORS.map(option => <button type="button" key={option} aria-label={`Sticky color ${option}`} onClick={() => setColor(option)} className={`h-7 w-7 rounded-full border-2 ${color === option ? "border-white ring-2 ring-cyan-300" : "border-black/50"}`} style={{ backgroundColor: option }} />)}</div></div><Button onClick={addNote} className="border-emerald-300 bg-emerald-300 text-black">+ ARCHIVE FRAGMENT</Button>{notice && <p role="status" className="text-xs text-cyan-300">{notice}</p>}</div><div className="flex min-h-0 flex-col rounded-2xl border border-white/10 bg-black/30 p-4"><div className="mb-3 flex flex-wrap items-center justify-between gap-2"><div><p className="text-[10px] uppercase tracking-widest text-slate-400">Local archive board</p><h2 className="text-xl font-black text-orange-300">{filteredNotes.length} FRAGMENTS</h2></div><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search archive..." className="rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-xs text-white outline-none focus:border-cyan-300" /></div><div className="grid min-h-0 flex-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2">{filteredNotes.length === 0 ? <div className="col-span-full grid min-h-48 place-items-center rounded-xl border border-dashed border-white/15 text-center text-xs text-slate-500">{notes.length ? "NO MATCHING SIGNALS" : "ARCHIVE EMPTY · WRITE YOUR FIRST FRAGMENT"}</div> : filteredNotes.map(note => <article key={note.id} className="relative min-h-36 rounded-xl p-4 text-slate-950 shadow-lg" style={{ backgroundColor: note.color }}><div className="mb-3 flex items-start justify-between gap-2"><span className="text-xs font-black">{note.mood.icon} {note.mood.label}</span><button type="button" onClick={() => deleteNote(note.id)} aria-label={`Purge note ${note.id}`} className="rounded px-2 py-1 text-xs font-black text-slate-950/60 hover:bg-black/10">×</button></div><p className="whitespace-pre-wrap break-words text-sm font-bold leading-relaxed">{note.text}</p><time className="mt-4 block text-[10px] font-bold opacity-60">{note.date}</time></article>)}</div></div></section>
  </main>;
}
