import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import { Download, FileText, Focus, Save, Search, Undo2, Redo2 } from "lucide-react";
import { PACINPROCESSOR_LOGO } from "@/const";

type DocumentRecord = { title: string; body: string; fontName: string; fontSize: number; modifiedAt: string };
const STORAGE_KEY = "pacin_processor_documents";
const DEFAULT_DOC: DocumentRecord = { title: "Untitled Piece", body: "", fontName: "system-ui", fontSize: 16, modifiedAt: new Date().toISOString() };

function countWords(value: string) { return value.trim() ? value.trim().split(/\s+/).length : 0; }
function safeFileName(value: string) { return (value.trim() || "Untitled_Piece").replace(/[^a-z0-9]+/gi, "_").replace(/^_|_$/g, ""); }

export default function PacinProcessor() {
  const [doc, setDoc] = useState<DocumentRecord>(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") || DEFAULT_DOC; } catch { return DEFAULT_DOC; }
  });
  const [saved, setSaved] = useState(true);
  const [focus, setFocus] = useState(false);
  const [findOpen, setFindOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [replace, setReplace] = useState("");
  const [history, setHistory] = useState<DocumentRecord[]>([]);
  const [future, setFuture] = useState<DocumentRecord[]>([]);
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const words = useMemo(() => countWords(doc.body), [doc.body]);
  const chars = doc.body.length;
  const pages = Math.max(1, Math.ceil(words / 250));
  const readingMinutes = Math.max(1, Math.ceil(words / 200));

  useEffect(() => {
    const timer = window.setTimeout(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(doc));
      setSaved(true);
    }, 700);
    return () => window.clearTimeout(timer);
  }, [doc]);

  const update = (patch: Partial<DocumentRecord>) => {
    setHistory((current) => [...current.slice(-99), doc]);
    setFuture([]);
    setSaved(false);
    setDoc((current) => ({ ...current, ...patch, modifiedAt: new Date().toISOString() }));
  };
  const undo = () => { const previous = history.at(-1); if (!previous) return; setFuture((current) => [doc, ...current]); setHistory((current) => current.slice(0, -1)); setDoc(previous); };
  const redo = () => { const next = future[0]; if (!next) return; setHistory((current) => [...current, doc]); setFuture((current) => current.slice(1)); setDoc(next); };
  const exportText = () => {
    const blob = new Blob([`${doc.title}\n\n${doc.body}`], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob); const link = document.createElement("a");
    link.href = url; link.download = `${safeFileName(doc.title)}_${new Date().toISOString().slice(0, 10)}.txt`; link.click(); URL.revokeObjectURL(url);
  };
  const replaceAll = () => { if (query) update({ body: doc.body.split(query).join(replace) }); };
  const highlightedCount = query ? doc.body.split(query).length - 1 : 0;

  return <main className={`pacin-processor ${focus ? "is-focus" : ""}`} style={{ "--processor-font": doc.fontName, "--processor-size": `${doc.fontSize}px` } as React.CSSProperties}>
    {!focus && <header className="pacin-processor-header"><Link href="/" className="pacin-processor-back">← WORKSHOP</Link><div className="pacin-processor-brand"><img src={PACINPROCESSOR_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><div><b>PacinProcessor</b><small>WORD PROCESSING · GROWN FOLKS</small></div></div><div className="pacin-processor-actions"><span className={saved ? "saved" : "saving"}>{saved ? "● SAVED" : "● SAVING"}</span><button type="button" onClick={() => setFocus(true)}><Focus size={15} /> FOCUS</button><button type="button" onClick={exportText}><Download size={15} /> EXPORT</button></div></header>}
    <section className="pacin-processor-document">
      <input className="pacin-processor-title" value={doc.title} onChange={(event) => update({ title: event.target.value })} placeholder="Untitled Piece - Tap to name" aria-label="Document title" />
      {!focus && <div className="pacin-processor-toolbar"><button onClick={() => update({ body: `${doc.body}\n# ` })}>H1</button><button onClick={() => update({ body: `${doc.body}\n## ` })}>H2</button><button onClick={() => update({ body: `${doc.body}**bold**` })}><b>B</b></button><button onClick={() => update({ body: `${doc.body}_italic_` })}><i>I</i></button><button onClick={() => update({ body: `${doc.body}\n• ` })}>• LIST</button><select value={doc.fontName} onChange={(event) => update({ fontName: event.target.value })} aria-label="Device font"><option value="system-ui">Device Sans</option><option value="Georgia">Georgia</option><option value="Arial">Arial</option><option value="Courier New">Courier</option><option value="Times New Roman">Times New Roman</option></select><select value={doc.fontSize} onChange={(event) => update({ fontSize: Number(event.target.value) })} aria-label="Font size"><option value={14}>14px</option><option value={16}>16px</option><option value={18}>18px</option><option value={20}>20px</option></select><button onClick={() => setFindOpen((value) => !value)}><Search size={15} /> FIND</button></div>}
      {findOpen && !focus && <div className="pacin-processor-find"><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find in document" /><input value={replace} onChange={(event) => setReplace(event.target.value)} placeholder="Replace with" /><button onClick={replaceAll}>REPLACE ALL</button><span>{highlightedCount} matches</span></div>}
      <textarea ref={bodyRef} className="pacin-processor-body" value={doc.body} onChange={(event) => update({ body: event.target.value })} placeholder="Start writing..." spellCheck autoFocus={!doc.body} />
    </section>
    {focus && <button className="pacin-processor-exit-focus" onClick={() => setFocus(false)}>EXIT FOCUS</button>}
    {!focus && <footer className="pacin-processor-footer"><span>Words: <b>{words.toLocaleString()}</b> · Characters: <b>{chars.toLocaleString()}</b> · Pages: <b>~{pages}</b> · {readingMinutes} min read</span><div><button onClick={undo} disabled={!history.length}><Undo2 size={15} /> UNDO</button><button onClick={redo} disabled={!future.length}><Redo2 size={15} /> REDO</button><button onClick={() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(doc)); setSaved(true); }}><Save size={15} /> SAVE</button></div></footer>}
    <div className="pacin-processor-lesson"><FileText size={15} /> Fast keyboard editing · precise formatting · reliable documents · local-first privacy</div>
  </main>;
}
