// PacinProduction.tsx — Creative Publishing Studio — Modern PageMaker / InDesign + Canva Simple
// Features: Pages, Templates, Text, Images, Drawing, Shapes, Speech Bubbles, Thought Bubbles, Export Single / Multiple Pages
// Save to localStorage. Export = Print to PDF (browser) + Download HTML + Download JSON. No backend needed.
import React, { useState, useRef, useEffect } from "react";

type ElType =
  | "text"
  | "bubble"
  | "thought"
  | "shape"
  | "image"
  | "draw"
  | "caption"
  | "title";
type El = {
  id: string;
  type: ElType;
  x: number;
  y: number;
  w: number;
  h: number;
  text: string;
  fontSize: number;
  color: string;
  bg: string;
  bold: boolean;
  italic: boolean;
  shape: "rect" | "circle" | "star" | "arrow" | "panel" | "line";
  tail: "bottom-left" | "bottom-right" | "top-left" | "top-right" | "none";
  points: { x: number; y: number }[];
  img: string;
  rotation: number;
  z: number;
};
type Page = { id: string; bg: string; elements: El[]; template: string };
type Project = { id: string; title: string; updatedAt: number; pages: Page[] };

const PAGE_W = 720;
const PAGE_H = 960; // Portrait booklet, print-friendly 3:4

const TEMPLATES = [
  { id: "blank", label: "Blank Page", bg: "#FFFFFF" },
  { id: "comic-3", label: "Comic — 3 Panels", bg: "#FFFFFF" },
  { id: "comic-4", label: "Comic — 4 Panels", bg: "#FFFEF8" },
  { id: "storybook", label: "Storybook", bg: "#FFF8E7" },
  { id: "zine", label: "Zine — Bold", bg: "#111111" },
  { id: "activity", label: "Activity Book", bg: "#EAF6FF" },
];

const BUBBLE_PRESETS = [
  { text: "Hey! What are we doing today?", type: "bubble" as ElType },
  { text: "WOW! That was amazing!", type: "bubble" as ElType },
  { text: "Hmm... I wonder what happens next...", type: "thought" as ElType },
  { text: "I have an idea!", type: "thought" as ElType },
  { text: "BOOM! POW!", type: "bubble" as ElType },
];

function uid() {
  return `e${Date.now()}${Math.random().toString(36).slice(2, 5)}`;
}
function makeEl(type: ElType, x = 80, y = 80): El {
  const base = {
    id: uid(),
    type,
    x,
    y,
    w: 220,
    h: 110,
    text: "",
    fontSize: 20,
    color: "#111111",
    bg: "#FFFFFF",
    bold: false,
    italic: false,
    shape: "rect" as const,
    tail: "bottom-left" as const,
    points: [],
    img: "",
    rotation: 0,
    z: Date.now(),
  };
  if (type === "bubble")
    return { ...base, text: "Say something...", fontSize: 20, w: 240, h: 120 };
  if (type === "thought")
    return { ...base, text: "Thinking...", fontSize: 18, w: 240, h: 120 };
  if (type === "title")
    return {
      ...base,
      text: "My Amazing Story",
      fontSize: 42,
      bold: true,
      w: 500,
      h: 80,
    };
  if (type === "caption")
    return {
      ...base,
      text: "Meanwhile...",
      fontSize: 16,
      italic: true,
      bg: "#FFD60A",
      w: 200,
      h: 44,
    };
  if (type === "text")
    return {
      ...base,
      text: "Type your story here...",
      fontSize: 18,
      w: 400,
      h: 100,
      bg: "transparent",
    };
  if (type === "shape")
    return { ...base, shape: "rect", bg: "#FF7A00", w: 140, h: 140 };
  if (type === "image") return { ...base, text: "Image", w: 280, h: 200 };
  return base;
}
function templateElements(t: string): El[] {
  if (t === "comic-3")
    return [
      {
        ...makeEl("shape", 24, 24),
        shape: "panel",
        w: 672,
        h: 260,
        bg: "#FFFFFF",
        text: "",
      },
      {
        ...makeEl("shape", 24, 300),
        shape: "panel",
        w: 320,
        h: 260,
        bg: "#FFFFFF",
        text: "",
      },
      {
        ...makeEl("shape", 376, 300),
        shape: "panel",
        w: 320,
        h: 260,
        bg: "#FFFFFF",
        text: "",
      },
      { ...makeEl("bubble", 50, 50), text: "Once upon a time..." },
    ];
  if (t === "comic-4")
    return [
      {
        ...makeEl("shape", 24, 24),
        shape: "panel",
        w: 320,
        h: 280,
        bg: "#fff",
        text: "",
      },
      {
        ...makeEl("shape", 376, 24),
        shape: "panel",
        w: 320,
        h: 280,
        bg: "#fff",
        text: "",
      },
      {
        ...makeEl("shape", 24, 320),
        shape: "panel",
        w: 320,
        h: 280,
        bg: "#fff",
        text: "",
      },
      {
        ...makeEl("shape", 376, 320),
        shape: "panel",
        w: 320,
        h: 280,
        bg: "#fff",
        text: "",
      },
    ];
  if (t === "storybook")
    return [
      { ...makeEl("title", 80, 40), text: "My Storybook" },
      {
        ...makeEl("text", 80, 160),
        text: "Once upon a time, in a place not so far away...",
      },
      { ...makeEl("bubble", 400, 350), text: "Hello!" },
    ];
  return [];
}

export default function PacinProduction() {
  const [title, setTitle] = useState("My Graphic Novel");
  const [pages, setPages] = useState<Page[]>(() => {
    try {
      const s = JSON.parse(localStorage.getItem("pacin_production") || "null");
      if (s?.pages?.length) {
        return s.pages;
      }
    } catch {}
    return [
      {
        id: "p1",
        bg: "#FFFFFF",
        template: "comic-3",
        elements: templateElements("comic-3"),
      },
    ];
  });
  const [pageIdx, setPageIdx] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [tool, setTool] = useState<
    "select" | "draw" | "text" | "bubble" | "thought" | "shape"
  >("select");
  const [brushColor, setBrushColor] = useState("#111111");
  const [brushSize, setBrushSize] = useState(5);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [exportScope, setExportScope] = useState<"current" | "all">("all");
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPoints, setCurrentPoints] = useState<
    { x: number; y: number }[]
  >([]);
  const [zoom, setZoom] = useState(0.55);
  const [showGrid, setShowGrid] = useState(true);
  const [toast, setToast] = useState("");

  const page = pages[pageIdx];
  const selected = page?.elements.find(e => e.id === selectedId) || null;
  const fileRef = useRef<HTMLInputElement>(null);

  const save = (next: Page[]) => {
    setPages(next);
    localStorage.setItem(
      "pacin_production",
      JSON.stringify({ title, pages: next, updatedAt: Date.now() })
    );
  };
  const updateEl = (id: string, patch: Partial<El>) => {
    const next = pages.map((p, i) =>
      i === pageIdx
        ? {
            ...p,
            elements: p.elements.map(e =>
              e.id === id ? { ...e, ...patch } : e
            ),
          }
        : p
    );
    save(next);
  };
  const addEl = (type: ElType) => {
    const el = makeEl(
      type,
      100 + Math.random() * 100,
      120 + Math.random() * 80
    );
    const next = pages.map((p, i) =>
      i === pageIdx ? { ...p, elements: [...p.elements, el] } : p
    );
    save(next);
    setSelectedId(el.id);
    setTool("select");
  };
  const addBubblePreset = (preset: (typeof BUBBLE_PRESETS)[0]) => {
    const el = { ...makeEl(preset.type, 120, 120), text: preset.text };
    const next = pages.map((p, i) =>
      i === pageIdx ? { ...p, elements: [...p.elements, el] } : p
    );
    save(next);
    setSelectedId(el.id);
  };
  const deleteEl = () => {
    if (!selectedId) return;
    const next = pages.map((p, i) =>
      i === pageIdx
        ? { ...p, elements: p.elements.filter(e => e.id !== selectedId) }
        : p
    );
    save(next);
    setSelectedId(null);
  };
  const duplicateEl = () => {
    if (!selected) return;
    const copy = {
      ...selected,
      id: uid(),
      x: selected.x + 20,
      y: selected.y + 20,
    };
    const next = pages.map((p, i) =>
      i === pageIdx ? { ...p, elements: [...p.elements, copy] } : p
    );
    save(next);
    setSelectedId(copy.id);
  };

  const addPage = (template = "blank") => {
    const bg = TEMPLATES.find(t => t.id === template)?.bg || "#FFFFFF";
    const np: Page = {
      id: `p${Date.now()}`,
      bg,
      template,
      elements: templateElements(template),
    };
    const next = [...pages, np];
    save(next);
    setPageIdx(next.length - 1);
    setSelectedId(null);
  };
  const duplicatePage = () => {
    const copy: Page = {
      ...page,
      id: `p${Date.now()}`,
      elements: page.elements.map(e => ({ ...e, id: uid() })),
    };
    const next = [
      ...pages.slice(0, pageIdx + 1),
      copy,
      ...pages.slice(pageIdx + 1),
    ];
    save(next);
    setPageIdx(pageIdx + 1);
  };
  const deletePage = () => {
    if (pages.length <= 1) {
      alert("Keep at least 1 page");
      return;
    }
    if (!window.confirm("Delete this page?")) return;
    const next = pages.filter((_, i) => i !== pageIdx);
    save(next);
    setPageIdx(Math.max(0, pageIdx - 1));
  };
  const movePage = (dir: -1 | 1) => {
    const to = pageIdx + dir;
    if (to < 0 || to >= pages.length) return;
    const next = [...pages];
    [next[pageIdx], next[to]] = [next[to], next[pageIdx]];
    save(next);
    setPageIdx(to);
  };

  // Drawing
  const onPointerDown = (e: React.PointerEvent) => {
    if (tool !== "draw") return;
    const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
    const x = (e.clientX - rect.left) / zoom;
    const y = (e.clientY - rect.top) / zoom;
    setIsDrawing(true);
    setCurrentPoints([{ x, y }]);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!isDrawing || tool !== "draw") return;
    const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
    const x = (e.clientX - rect.left) / zoom;
    const y = (e.clientY - rect.top) / zoom;
    setCurrentPoints(p => [...p, { x, y }]);
  };
  const onPointerUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    if (currentPoints.length < 2) {
      setCurrentPoints([]);
      return;
    }
    const xs = currentPoints.map(p => p.x);
    const ys = currentPoints.map(p => p.y);
    const el: El = {
      ...makeEl("draw", Math.min(...xs), Math.min(...ys)),
      w: Math.max(10, Math.max(...xs) - Math.min(...xs)),
      h: Math.max(10, Math.max(...ys) - Math.min(...ys)),
      points: currentPoints.map(p => ({
        x: p.x - Math.min(...xs),
        y: p.y - Math.min(...ys),
      })),
      color: brushColor,
    };
    const next = pages.map((p, i) =>
      i === pageIdx ? { ...p, elements: [...p.elements, el] } : p
    );
    save(next);
    setCurrentPoints([]);
    setSelectedId(el.id);
  };

  const onImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      const el = { ...makeEl("image", 100, 120), img: String(reader.result) };
      const next = pages.map((p, i) =>
        i === pageIdx ? { ...p, elements: [...p.elements, el] } : p
      );
      save(next);
      setSelectedId(el.id);
    };
    reader.readAsDataURL(f);
  };

  const exportHTML = () => {
    const scopePages = exportScope === "all" ? pages : [page];
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>${title}</title><style>body{margin:0;background:#111;font-family:system-ui} .page{width:720px;height:960px;margin:20px auto;background:#fff;position:relative;overflow:hidden;page-break-after:always;box-shadow:0 10px 30px rgba(0,0,0,.3)} @media print{body{background:#fff} .page{margin:0;box-shadow:none}}</style></head><body>${scopePages.map(p => `<div class="page" style="background:${p.bg}">${p.elements.map(renderElHTML).join("")}</div>`).join("")}<script>window.print()</script></body></html>`;
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.replace(/\s+/g, "-")}-${exportScope}.html`;
    a.click();
    URL.revokeObjectURL(url);
    setToast(
      `Exported ${scopePages.length} page(s) — HTML opened for Print to PDF`
    );
  };
  function renderElHTML(e: El) {
    const style = `position:absolute;left:${e.x}px;top:${e.y}px;width:${e.w}px;height:${e.h}px;transform:rotate(${e.rotation}deg);background:${e.bg};color:${e.color};font-size:${e.fontSize}px;font-weight:${e.bold ? 800 : 400};font-style:${e.italic ? "italic" : "normal"};display:flex;align-items:center;justify-content:center;text-align:center;padding:12px;box-sizing:border-box;border-radius:${e.type === "bubble" ? 20 : e.type === "thought" ? "50%" : e.shape === "circle" ? "50%" : 8}px;border:${e.type === "bubble" || e.type === "thought" || e.shape === "panel" ? "3px solid #111" : "none"};overflow:hidden;`;
    if (e.type === "image" && e.img)
      return `<img src="${e.img}" style="${style}object-fit:cover;padding:0;">`;
    if (e.type === "draw") {
      const pts = e.points.map(p => `${p.x},${p.y}`).join(" ");
      return `<svg style="position:absolute;left:${e.x}px;top:${e.y}px;width:${e.w}px;height:${e.h}px"><polyline points="${pts}" fill="none" stroke="${e.color}" stroke-width="${brushSize}" stroke-linecap="round"/></svg>`;
    }
    if (e.type === "shape")
      return `<div style="${style}">${e.text || ""}</div>`;
    return `<div style="${style}">${e.text.replace(/</g, "&lt;")}</div>`;
  }
  const exportJSON = () => {
    const data = JSON.stringify(
      {
        title,
        pages: exportScope === "all" ? pages : [page],
        exportedAt: Date.now(),
      },
      null,
      2
    );
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.replace(/\s+/g, "-")}.pacin.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderEl = (e: El) => {
    const common: React.CSSProperties = {
      position: "absolute",
      left: e.x,
      top: e.y,
      width: e.w,
      height: e.h,
      transform: `rotate(${e.rotation}deg)`,
      zIndex: e.z,
      cursor: tool === "select" ? "move" : "pointer",
      border:
        selectedId === e.id ? "3px solid #FF7A00" : "1px solid transparent",
    };
    if (e.type === "image" && e.img)
      return (
        <img
          key={e.id}
          src={e.img}
          onClick={() => setSelectedId(e.id)}
          style={{ ...common, objectFit: "cover", borderRadius: 8 }}
          alt="PacinGuy Productions- PcinGame Universe"
        />
      );
    if (e.type === "draw") {
      const pts = e.points.map(p => `${p.x},${p.y}`).join(" ");
      return (
        <svg key={e.id} onClick={() => setSelectedId(e.id)} style={common}>
          <polyline
            points={pts}
            fill="none"
            stroke={e.color}
            strokeWidth={brushSize}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    }
    if (e.type === "bubble")
      return (
        <div
          key={e.id}
          onClick={() => setSelectedId(e.id)}
          style={{
            ...common,
            background: e.bg,
            borderRadius: 22,
            border: "3px solid #111",
            padding: 12,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            fontSize: e.fontSize,
            fontWeight: e.bold ? 800 : 500,
            color: e.color,
            boxShadow: "0 4px 0 #111",
          }}
        >
          <span>{e.text}</span>
          <div
            style={{
              position: "absolute",
              bottom: -18,
              left: e.tail === "bottom-left" ? 30 : undefined,
              right: e.tail === "bottom-right" ? 30 : undefined,
              width: 0,
              height: 0,
              borderLeft: "12px solid transparent",
              borderRight: "12px solid transparent",
              borderTop: "18px solid #111",
            }}
          />
        </div>
      );
    if (e.type === "thought")
      return (
        <div
          key={e.id}
          onClick={() => setSelectedId(e.id)}
          style={{ ...common }}
        >
          <div
            style={{
              background: e.bg,
              border: "3px solid #111",
              borderRadius: "50%",
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              padding: 16,
              fontSize: e.fontSize,
              fontWeight: 500,
              color: e.color,
            }}
          >
            {e.text}
          </div>
          <div
            style={{
              position: "absolute",
              bottom: -28,
              left: 30,
              width: 22,
              height: 22,
              background: e.bg,
              border: "3px solid #111",
              borderRadius: "50%",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: -48,
              left: 18,
              width: 12,
              height: 12,
              background: e.bg,
              border: "2px solid #111",
              borderRadius: "50%",
            }}
          />
        </div>
      );
    if (e.type === "shape")
      return (
        <div
          key={e.id}
          onClick={() => setSelectedId(e.id)}
          style={{
            ...common,
            background: e.bg,
            borderRadius:
              e.shape === "circle" ? "50%" : e.shape === "panel" ? 6 : 8,
            border: e.shape === "panel" ? "3px solid #111" : "none",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: e.fontSize,
            color: e.color,
          }}
        >
          {e.text}
        </div>
      );
    // text / title / caption
    return (
      <div
        key={e.id}
        onClick={() => setSelectedId(e.id)}
        style={{
          ...common,
          background: e.bg === "transparent" ? "transparent" : e.bg,
          color: e.color,
          fontSize: e.fontSize,
          fontWeight: e.bold ? 900 : 400,
          fontStyle: e.italic ? "italic" : "normal",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          padding: 10,
          borderRadius: 8,
        }}
      >
        {e.text}
      </div>
    );
  };

  return (
    <div
      style={{
        background: "#0A1230",
        color: "#fff",
        minHeight: "100vh",
        fontFamily: "system-ui",
        overflowX: "hidden",
        padding: "0 0 110px",
      }}
    >
      {toast && (
        <div
          style={{
            background: "#34C759",
            color: "#000",
            padding: "10px 14px",
            borderRadius: 12,
            fontWeight: 800,
            textAlign: "center",
            margin: "10px 12px 0",
          }}
        >
          ✅ {toast}
        </div>
      )}
      {/* TOP BAR */}
      <div
        style={{
          display: "flex",
          gap: 8,
          alignItems: "center",
          padding: "12px 12px 8px",
          position: "sticky",
          top: 0,
          background: "#0A1230",
          zIndex: 50,
          flexWrap: "wrap",
        }}
      >
        <div
          style={{
            width: 36,
            height: 36,
            background: "#FF7A00",
            borderRadius: 10,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 20,
          }}
        >
          <img
            src="/manus-storage/110698_43446f43.jpg"
            alt="PacinGuy Productions- PcinGame Universe"
            style={{
              width: 36,
              height: 36,
              objectFit: "cover",
              borderRadius: 10,
            }}
          />
        </div>
        <input
          value={title}
          onChange={e => {
            setTitle(e.target.value);
            localStorage.setItem(
              "pacin_production",
              JSON.stringify({
                title: e.target.value,
                pages,
                updatedAt: Date.now(),
              })
            );
          }}
          style={{
            flex: 1,
            minWidth: 140,
            background: "#1E2A4A",
            color: "#fff",
            border: 0,
            padding: "10px 12px",
            borderRadius: 12,
            fontWeight: 800,
            fontSize: 16,
          }}
        />
        <button
          onClick={() => setShowTemplates(true)}
          style={{
            background: "#BF5AF2",
            color: "#fff",
            padding: "10px 14px",
            borderRadius: 999,
            fontWeight: 800,
            border: 0,
          }}
        >
          + New Page
        </button>
        <button
          onClick={() => setShowExport(true)}
          style={{
            background: "#FFD60A",
            color: "#000",
            padding: "10px 14px",
            borderRadius: 999,
            fontWeight: 800,
            border: 0,
          }}
        >
          ⬇ Export
        </button>
      </div>

      <div
        style={{
          padding: "0 12px 10px",
          display: "flex",
          justifyContent: "center",
        }}
      >
        <img
          src="/manus-storage/110698_43446f43.jpg"
          alt="PacinGuy Productions- PcinGame Universe"
          style={{
            width: "100%",
            maxWidth: 760,
            maxHeight: 280,
            objectFit: "cover",
            objectPosition: "center",
            borderRadius: 18,
            border: "2px solid #FFD60A",
            boxShadow: "0 10px 30px rgba(0,0,0,.35)",
          }}
        />
      </div>

      {/* TOOLBAR — Drawing + Bubbles */}
      <div
        style={{ display: "flex", gap: 6, padding: "0 12px", flexWrap: "wrap" }}
      >
        <button
          onClick={() => setTool("select")}
          style={{
            background: tool === "select" ? "#FF7A00" : "#1E2A4A",
            color: tool === "select" ? "#000" : "#fff",
            padding: "10px 12px",
            borderRadius: 999,
            fontWeight: 800,
            border: 0,
          }}
        >
          ↖ Select
        </button>
        <button
          onClick={() => setTool("draw")}
          style={{
            background: tool === "draw" ? "#FF7A00" : "#1E2A4A",
            color: tool === "draw" ? "#000" : "#fff",
            padding: "10px 12px",
            borderRadius: 999,
            fontWeight: 800,
            border: 0,
          }}
        >
          ✏️ Draw
        </button>
        <button
          onClick={() => addEl("text")}
          style={{
            background: "#1E2A4A",
            color: "#fff",
            padding: "10px 12px",
            borderRadius: 999,
            fontWeight: 800,
            border: 0,
          }}
        >
          T Text
        </button>
        <button
          onClick={() => addEl("title")}
          style={{
            background: "#1E2A4A",
            color: "#fff",
            padding: "10px 12px",
            borderRadius: 999,
            fontWeight: 800,
            border: 0,
          }}
        >
          H Title
        </button>
        <button
          onClick={() => addEl("bubble")}
          style={{
            background: "#00C7BE",
            color: "#000",
            padding: "10px 12px",
            borderRadius: 999,
            fontWeight: 800,
            border: 0,
          }}
        >
          💬 Speech
        </button>
        <button
          onClick={() => addEl("thought")}
          style={{
            background: "#BF5AF2",
            color: "#fff",
            padding: "10px 12px",
            borderRadius: 999,
            fontWeight: 800,
            border: 0,
          }}
        >
          💭 Thought
        </button>
        <button
          onClick={() => addEl("caption")}
          style={{
            background: "#FFD60A",
            color: "#000",
            padding: "10px 12px",
            borderRadius: 999,
            fontWeight: 800,
            border: 0,
          }}
        >
          ▭ Caption
        </button>
        <button
          onClick={() => addEl("shape")}
          style={{
            background: "#1E2A4A",
            color: "#fff",
            padding: "10px 12px",
            borderRadius: 999,
            fontWeight: 800,
            border: 0,
          }}
        >
          ⬛ Shape
        </button>
        <button
          onClick={() => fileRef.current?.click()}
          style={{
            background: "#1E2A4A",
            color: "#fff",
            padding: "10px 12px",
            borderRadius: 999,
            fontWeight: 800,
            border: 0,
          }}
        >
          🖼️ Image
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={onImageUpload}
          style={{ display: "none" }}
        />
      </div>

      {/* Bubble presets + Draw controls */}
      <div
        style={{
          display: "flex",
          gap: 6,
          padding: "8px 12px",
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <span style={{ fontSize: 12, opacity: 0.7 }}>Quick Bubbles:</span>
        {BUBBLE_PRESETS.map((b, i) => (
          <button
            key={i}
            onClick={() => addBubblePreset(b)}
            style={{
              background: b.type === "thought" ? "#EDE7F6" : "#fff",
              color: "#000",
              padding: "8px 10px",
              borderRadius: 999,
              fontWeight: 700,
              border: 0,
              fontSize: 12,
            }}
          >
            {b.type === "thought" ? "💭" : "💬"} {b.text.slice(0, 18)}…
          </button>
        ))}
      </div>
      {tool === "draw" && (
        <div
          style={{
            display: "flex",
            gap: 8,
            padding: "0 12px",
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <span style={{ fontSize: 12 }}>Brush:</span>
          {[
            "#111111",
            "#FF2D55",
            "#FF7A00",
            "#FFD60A",
            "#34C759",
            "#00C7BE",
            "#32ADE6",
            "#BF5AF2",
            "#FFFFFF",
          ].map(c => (
            <button
              key={c}
              onClick={() => setBrushColor(c)}
              style={{
                width: 28,
                height: 28,
                borderRadius: "50%",
                background: c,
                border: brushColor === c ? "3px solid #fff" : "1px solid #999",
              }}
            />
          ))}
          <input
            type="range"
            min={2}
            max={20}
            value={brushSize}
            onChange={e => setBrushSize(Number(e.target.value))}
          />
          <span style={{ fontSize: 12 }}>{brushSize}px</span>
          <button
            onClick={() => setShowGrid(!showGrid)}
            style={{
              background: "#1E2A4A",
              color: "#fff",
              padding: "8px 10px",
              borderRadius: 10,
              border: 0,
              fontSize: 12,
            }}
          >
            Grid {showGrid ? "ON" : "OFF"}
          </button>
        </div>
      )}

      {/* PAGE THUMBNAILS */}
      <div
        style={{
          display: "flex",
          gap: 8,
          padding: "10px 12px",
          overflowX: "auto",
        }}
      >
        {pages.map((p, i) => (
          <button
            key={p.id}
            onClick={() => {
              setPageIdx(i);
              setSelectedId(null);
            }}
            style={{
              minWidth: 72,
              background: i === pageIdx ? "#FFD60A" : "#1E2A4A",
              color: i === pageIdx ? "#000" : "#fff",
              padding: "10px 6px",
              borderRadius: 12,
              fontWeight: 800,
              border: 0,
            }}
          >
            Pg {i + 1}
            <div style={{ fontSize: 10, opacity: 0.7 }}>
              {p.elements.length} els
            </div>
          </button>
        ))}
        <button
          onClick={() => setShowTemplates(true)}
          style={{
            minWidth: 72,
            background: "transparent",
            color: "#FFD60A",
            padding: "10px 6px",
            borderRadius: 12,
            fontWeight: 800,
            border: "1px dashed #FFD60A",
          }}
        >
          + Add
        </button>
      </div>

      {/* PAGE CONTROLS */}
      <div
        style={{ display: "flex", gap: 6, padding: "0 12px", flexWrap: "wrap" }}
      >
        <button
          onClick={() => movePage(-1)}
          style={{
            background: "#1E2A4A",
            color: "#fff",
            padding: "8px 10px",
            borderRadius: 10,
            border: 0,
          }}
        >
          ← Move
        </button>
        <button
          onClick={() => movePage(1)}
          style={{
            background: "#1E2A4A",
            color: "#fff",
            padding: "8px 10px",
            borderRadius: 10,
            border: 0,
          }}
        >
          Move →
        </button>
        <button
          onClick={duplicatePage}
          style={{
            background: "#1E2A4A",
            color: "#fff",
            padding: "8px 10px",
            borderRadius: 10,
            border: 0,
          }}
        >
          Duplicate Page
        </button>
        <button
          onClick={deletePage}
          style={{
            background: "#FF3B30",
            color: "#fff",
            padding: "8px 10px",
            borderRadius: 10,
            border: 0,
          }}
        >
          Delete Page
        </button>
        <span style={{ alignSelf: "center", fontSize: 12, opacity: 0.7 }}>
          Page {pageIdx + 1} / {pages.length} • Zoom
        </span>
        <button
          onClick={() => setZoom(Math.max(0.35, zoom - 0.1))}
          style={{
            background: "#1E2A4A",
            color: "#fff",
            padding: "8px 10px",
            borderRadius: 10,
            border: 0,
          }}
        >
          −
        </button>
        <span style={{ alignSelf: "center", fontSize: 12 }}>
          {Math.round(zoom * 100)}%
        </span>
        <button
          onClick={() => setZoom(Math.min(1, zoom + 0.1))}
          style={{
            background: "#1E2A4A",
            color: "#fff",
            padding: "8px 10px",
            borderRadius: 10,
            border: 0,
          }}
        >
          +
        </button>
        <label style={{ fontSize: 12, alignSelf: "center" }}>
          Bg{" "}
          <input
            type="color"
            value={page?.bg || "#FFFFFF"}
            onChange={e => {
              const next = pages.map((p, i) =>
                i === pageIdx ? { ...p, bg: e.target.value } : p
              );
              save(next);
            }}
          />
        </label>
      </div>

      {/* CANVAS */}
      <div
        style={{
          display: "flex",
          gap: 12,
          padding: "12px",
          flexWrap: "wrap",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            flex: "1 1 420px",
            maxWidth: 760,
            overflow: "auto",
            background: "#1E2A4A",
            borderRadius: 16,
            padding: 12,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onClick={() => {
              if (tool === "select") setSelectedId(null);
            }}
            style={{
              width: PAGE_W * zoom,
              height: PAGE_H * zoom,
              background: page?.bg || "#fff",
              position: "relative",
              overflow: "hidden",
              borderRadius: 8,
              flexShrink: 0,
              touchAction: "none",
              boxShadow: "0 10px 30px rgba(0,0,0,.4)",
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                transform: `scale(${zoom})`,
                transformOrigin: "top left",
                width: PAGE_W,
                height: PAGE_H,
              }}
            >
              {showGrid && (
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    backgroundImage:
                      "linear-gradient(#00000008 1px, transparent 1px), linear-gradient(90deg, #00000008 1px, transparent 1px)",
                    backgroundSize: "40px 40px",
                    pointerEvents: "none",
                  }}
                />
              )}
              {page?.elements.map(renderEl)}
              {isDrawing && currentPoints.length > 1 && (
                <svg
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    pointerEvents: "none",
                  }}
                >
                  <polyline
                    points={currentPoints.map(p => `${p.x},${p.y}`).join(" ")}
                    fill="none"
                    stroke={brushColor}
                    strokeWidth={brushSize}
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </div>
          </div>
        </div>

        {/* INSPECTOR — Edit selected */}
        <div
          style={{
            flex: "0 0 280px",
            background: "#0F1A2E",
            borderRadius: 16,
            padding: 14,
            height: "fit-content",
          }}
        >
          <h3 style={{ margin: "0 0 10px" }}>✏️ Edit Selected</h3>
          {!selected ? (
            <p style={{ opacity: 0.6, fontSize: 13 }}>
              Tap any element on the page to edit it. Drag to move is in Select
              mode — use the X / Y sliders below for precise placement.
            </p>
          ) : (
            <>
              <label style={{ fontSize: 12 }}>Text</label>
              <textarea
                value={selected.text}
                onChange={e => updateEl(selected.id, { text: e.target.value })}
                rows={3}
                style={{
                  width: "100%",
                  background: "#0A1230",
                  color: "#fff",
                  border: "1px solid #2A3A5F",
                  borderRadius: 10,
                  padding: 10,
                  boxSizing: "border-box",
                }}
              />
              <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
                <button
                  onClick={() =>
                    updateEl(selected.id, { bold: !selected.bold })
                  }
                  style={{
                    flex: 1,
                    background: selected.bold ? "#FFD60A" : "#1E2A4A",
                    color: selected.bold ? "#000" : "#fff",
                    padding: "10px 0",
                    borderRadius: 10,
                    border: 0,
                    fontWeight: 800,
                  }}
                >
                  B Bold
                </button>
                <button
                  onClick={() =>
                    updateEl(selected.id, { italic: !selected.italic })
                  }
                  style={{
                    flex: 1,
                    background: selected.italic ? "#FFD60A" : "#1E2A4A",
                    color: selected.italic ? "#000" : "#fff",
                    padding: "10px 0",
                    borderRadius: 10,
                    border: 0,
                    fontStyle: "italic",
                  }}
                >
                  I Italic
                </button>
              </div>
              <label style={{ fontSize: 12, marginTop: 10, display: "block" }}>
                Font Size {selected.fontSize}px
              </label>
              <input
                type="range"
                min={10}
                max={64}
                value={selected.fontSize}
                onChange={e =>
                  updateEl(selected.id, { fontSize: Number(e.target.value) })
                }
                style={{ width: "100%" }}
              />
              <label style={{ fontSize: 12 }}>X {Math.round(selected.x)}</label>
              <input
                type="range"
                min={0}
                max={PAGE_W - 40}
                value={selected.x}
                onChange={e =>
                  updateEl(selected.id, { x: Number(e.target.value) })
                }
                style={{ width: "100%" }}
              />
              <label style={{ fontSize: 12 }}>Y {Math.round(selected.y)}</label>
              <input
                type="range"
                min={0}
                max={PAGE_H - 40}
                value={selected.y}
                onChange={e =>
                  updateEl(selected.id, { y: Number(e.target.value) })
                }
                style={{ width: "100%" }}
              />
              <label style={{ fontSize: 12 }}>
                Width {Math.round(selected.w)}
              </label>
              <input
                type="range"
                min={40}
                max={600}
                value={selected.w}
                onChange={e =>
                  updateEl(selected.id, { w: Number(e.target.value) })
                }
                style={{ width: "100%" }}
              />
              <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                <label style={{ fontSize: 12 }}>
                  Text{" "}
                  <input
                    type="color"
                    value={selected.color}
                    onChange={e =>
                      updateEl(selected.id, { color: e.target.value })
                    }
                  />
                </label>
                <label style={{ fontSize: 12 }}>
                  Fill{" "}
                  <input
                    type="color"
                    value={
                      selected.bg === "transparent" ? "#FFFFFF" : selected.bg
                    }
                    onChange={e =>
                      updateEl(selected.id, { bg: e.target.value })
                    }
                  />
                </label>
                {(selected.type === "bubble" ||
                  selected.type === "thought") && (
                  <label style={{ fontSize: 12 }}>
                    Tail{" "}
                    <select
                      value={selected.tail}
                      onChange={e =>
                        updateEl(selected.id, { tail: e.target.value as any })
                      }
                      style={{
                        background: "#0A1230",
                        color: "#fff",
                        border: 0,
                        padding: 6,
                        borderRadius: 8,
                      }}
                    >
                      <option value="bottom-left">Bottom-Left</option>
                      <option value="bottom-right">Bottom-Right</option>
                      <option value="none">None</option>
                    </select>
                  </label>
                )}
              </div>
              <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
                <button
                  onClick={duplicateEl}
                  style={{
                    flex: 1,
                    background: "#32ADE6",
                    color: "#fff",
                    padding: "10px 0",
                    borderRadius: 10,
                    border: 0,
                    fontWeight: 800,
                  }}
                >
                  Duplicate
                </button>
                <button
                  onClick={deleteEl}
                  style={{
                    flex: 1,
                    background: "#FF3B30",
                    color: "#fff",
                    padding: "10px 0",
                    borderRadius: 10,
                    border: 0,
                    fontWeight: 800,
                  }}
                >
                  Delete
                </button>
              </div>
            </>
          )}
          <div
            style={{
              marginTop: 16,
              background: "#0A1230",
              borderRadius: 12,
              padding: 10,
              fontSize: 12,
              lineHeight: 1.5,
              opacity: 0.8,
            }}
          >
            <b>How to make a comic:</b>
            <br />
            1. New Page → Comic 3 Panels
            <br />
            2. Tap 💬 Speech for talking, 💭 Thought for thinking
            <br />
            3. Tap ✏️ Draw to draw characters
            <br />
            4. Tap 🖼️ Image to add photos
            <br />
            5. Export → All Pages → Print to PDF
          </div>
        </div>
      </div>

      {/* TEMPLATES SHEET */}
      {showTemplates && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.8)",
            zIndex: 100,
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              background: "#0F1A2E",
              width: "100%",
              maxWidth: 520,
              borderRadius: "24px 24px 0 0",
              padding: 16,
              maxHeight: "80vh",
              overflowY: "auto",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <h2 style={{ margin: 0 }}>📄 New Page — Choose Template</h2>
              <button
                onClick={() => setShowTemplates(false)}
                style={{
                  background: "#2C2C2E",
                  color: "#fff",
                  padding: "8px 14px",
                  borderRadius: 10,
                  border: 0,
                }}
              >
                ✕
              </button>
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 10,
                marginTop: 12,
              }}
            >
              {TEMPLATES.map(t => (
                <button
                  key={t.id}
                  onClick={() => {
                    addPage(t.id);
                    setShowTemplates(false);
                  }}
                  style={{
                    background: t.bg,
                    color: t.bg === "#111111" ? "#fff" : "#000",
                    padding: "24px 10px",
                    borderRadius: 14,
                    fontWeight: 800,
                    border: "2px solid #FFD60A",
                  }}
                >
                  {t.label}
                  <div style={{ fontSize: 11, opacity: 0.6 }}>Tap to add</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* EXPORT SHEET */}
      {showExport && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.8)",
            zIndex: 100,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
        >
          <div
            style={{
              background: "#0F1A2E",
              borderRadius: 24,
              padding: 20,
              width: "100%",
              maxWidth: 440,
              border: "2px solid #FFD60A",
            }}
          >
            <h2 style={{ margin: "0 0 6px" }}>⬇ Export — {title}</h2>
            <p style={{ opacity: 0.7, fontSize: 13 }}>
              {pages.length} pages total. Choose what to export.
            </p>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                onClick={() => setExportScope("current")}
                style={{
                  flex: 1,
                  background: exportScope === "current" ? "#FFD60A" : "#1E2A4A",
                  color: exportScope === "current" ? "#000" : "#fff",
                  padding: "12px 0",
                  borderRadius: 12,
                  fontWeight: 800,
                  border: 0,
                }}
              >
                Single Page — Pg {pageIdx + 1}
              </button>
              <button
                onClick={() => setExportScope("all")}
                style={{
                  flex: 1,
                  background: exportScope === "all" ? "#FFD60A" : "#1E2A4A",
                  color: exportScope === "all" ? "#000" : "#fff",
                  padding: "12px 0",
                  borderRadius: 12,
                  fontWeight: 800,
                  border: 0,
                }}
              >
                All Pages — {pages.length}
              </button>
            </div>
            <button
              onClick={() => {
                exportHTML();
                setShowExport(false);
              }}
              style={{
                width: "100%",
                background: "#FFD60A",
                color: "#000",
                padding: "14px 0",
                borderRadius: 14,
                fontWeight: 900,
                border: 0,
                marginTop: 12,
              }}
            >
              🖨️ Export as Print / PDF (via Browser Print)
            </button>
            <button
              onClick={() => {
                exportJSON();
                setShowExport(false);
              }}
              style={{
                width: "100%",
                background: "#1E2A4A",
                color: "#fff",
                padding: "14px 0",
                borderRadius: 14,
                fontWeight: 800,
                border: 0,
                marginTop: 8,
              }}
            >
              💾 Download Project File (.pacin.json)
            </button>
            <button
              onClick={() => setShowExport(false)}
              style={{
                width: "100%",
                background: "#2C2C2E",
                color: "#fff",
                padding: "14px 0",
                borderRadius: 14,
                border: 0,
                marginTop: 8,
              }}
            >
              Cancel
            </button>
            <p
              style={{
                fontSize: 11,
                opacity: 0.6,
                margin: "10px 0 0",
                textAlign: "center",
              }}
            >
              Print/PDF: Browser will open Print dialog. Choose Save as PDF to
              get a print-ready file.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
