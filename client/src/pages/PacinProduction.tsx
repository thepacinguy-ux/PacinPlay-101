// PacinProduction.tsx — DIGITAL PAPER EDITION — ONE FILE — Paste & Replace
// Digital Paper: Looks like paper. All menus collapse. One thumb.
import React, { useRef, useState, useEffect } from "react";
import { applyStylusCalibration } from "@/lib/stylusCalibration";

type El = {
  id: number;
  kind:
    | "text"
    | "title"
    | "speech"
    | "thought"
    | "caption"
    | "shape"
    | "image"
    | "draw";
  text: string;
  x: number;
  y: number;
  w: number;
  size: number;
  bold: boolean;
  italic: boolean;
  color: string;
  fill: string;
  tail: string;
  src?: string;
  path?: string;
  brushColor?: string;
  brushSize?: number;
};
type Page = { id: number; bg: string; elements: El[] };
const QUICK = [
  "💬 Hey! What are we doing today?",
  "💬 I have an idea!",
  "💬 We did it!",
  "💭 Hmm... I wonder...",
  "💭 I have an idea!",
  "💬 Watch out!",
];
const TEMPLATES = [
  { n: "Blank Page", bg: "#FFFFFF", desc: "Empty paper" },
  { n: "Comic — 3 Panels", bg: "#FFFDF5", desc: "1 big, 2 small" },
  { n: "Comic — 4 Panels", bg: "#FFFDF5", desc: "4 equal" },
  { n: "Storybook", bg: "#FFF8E1", desc: "Title + story" },
  { n: "Zine — Bold", bg: "#111111", desc: "Black paper" },
  { n: "Activity Book", bg: "#EAF6FF", desc: "Light blue" },
];

export default function PacinProduction() {
  const [pages, setPages] = useState<Page[]>(() => {
    try {
      const s = localStorage.getItem("pacin_production_paper_v1");
      if (s) return JSON.parse(s);
    } catch {}
    return [
      {
        id: Date.now(),
        bg: "#FFFDF5",
        elements: [
          {
            id: 1,
            kind: "title",
            text: "My Story",
            x: 20,
            y: 16,
            w: 680,
            size: 40,
            bold: true,
            italic: false,
            color: "#111",
            fill: "transparent",
            tail: "None",
          },
          {
            id: 2,
            kind: "speech",
            text: "Hey! What are we doing today?",
            x: 40,
            y: 120,
            w: 280,
            size: 18,
            bold: false,
            italic: false,
            color: "#111",
            fill: "#FFFFFF",
            tail: "Bottom-Left",
          },
          {
            id: 3,
            kind: "thought",
            text: "Hmm... I wonder...",
            x: 380,
            y: 260,
            w: 260,
            size: 16,
            bold: false,
            italic: true,
            color: "#111",
            fill: "#FFFFFF",
            tail: "None",
          },
        ],
      },
    ];
  });
  const [pi, setPi] = useState(0);
  const [tool, setTool] = useState<
    | "select"
    | "draw"
    | "text"
    | "title"
    | "speech"
    | "thought"
    | "caption"
    | "shape"
    | "image"
  >("select");
  const [sel, setSel] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);
  const [grid, setGrid] = useState(true);
  // Collapsible sections — all start collapsed except Paper
  const [openPages, setOpenPages] = useState(true);
  const [openTools, setOpenTools] = useState(true);
  const [openDraw, setOpenDraw] = useState(false);
  const [openQuick, setOpenQuick] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [openExport, setOpenExport] = useState(false);
  const [openHelp, setOpenHelp] = useState(false);
  const [openTutorial, setOpenTutorial] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(0);
  const [brushColor, setBrushColor] = useState("#111111");
  const [brushSize, setBrushSize] = useState(6);
  const [drawing, setDrawing] = useState(false);
  const [path, setPath] = useState("");
  const [last, setLast] = useState<{ x: number; y: number } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const page = pages[pi];
  const selected = page?.elements.find(e => e.id === sel);

  useEffect(() => {
    localStorage.setItem("pacin_production_paper_v1", JSON.stringify(pages));
  }, [pages]);
  useEffect(() => {
    if (selected) setOpenEdit(true);
  }, [sel]);

  const updateEl = (id: number, patch: Partial<El>) => {
    const np = [...pages];
    np[pi] = {
      ...np[pi],
      elements: np[pi].elements.map(e =>
        e.id === id ? { ...e, ...patch } : e
      ),
    };
    setPages(np);
  };
  const addEl = (kind: El["kind"], text = "") => {
    const id = Date.now() + Math.random();
    const base: El = {
      id,
      kind,
      text:
        text ||
        (kind === "title"
          ? "Title"
          : kind === "caption"
            ? "Meanwhile..."
            : kind === "speech"
              ? "Hello!"
              : kind === "thought"
                ? "Hmm..."
                : kind === "shape"
                  ? ""
                  : kind === "text"
                    ? "Write here..."
                    : ""),
      x: 40,
      y: 120,
      w: kind === "title" ? 680 : 280,
      size: kind === "title" ? 36 : kind === "caption" ? 15 : 17,
      bold: kind === "title",
      italic: kind === "thought",
      color: "#111",
      fill: kind === "shape" ? "#FF7A00" : "#FFFFFF",
      tail: kind === "speech" ? "Bottom-Left" : "None",
    };
    const np = [...pages];
    np[pi] = { ...np[pi], elements: [...np[pi].elements, base] };
    setPages(np);
    setSel(id);
    setTool("select");
    setOpenEdit(true);
  };
  const addQuick = (q: string) => {
    const isThought = q.startsWith("💭");
    addEl(
      isThought ? "thought" : "speech",
      q.replace("💬 ", "").replace("💭 ", "")
    );
  };
  const addPage = (t: (typeof TEMPLATES)[0]) => {
    const np = [...pages, { id: Date.now(), bg: t.bg, elements: [] }];
    setPages(np);
    setPi(np.length - 1);
    setSel(null);
  };
  const deletePage = () => {
    if (pages.length <= 1) return alert("Keep at least 1 page.");
    if (!confirm("Delete this page?")) return;
    const np = pages.filter((_, i) => i !== pi);
    setPages(np);
    setPi(Math.max(0, pi - 1));
  };
  const onImg = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      const id = Date.now();
      const np = [...pages];
      np[pi] = {
        ...np[pi],
        elements: [
          ...np[pi].elements,
          {
            id,
            kind: "image",
            text: "",
            x: 40,
            y: 100,
            w: 320,
            size: 16,
            bold: false,
            italic: false,
            color: "#111",
            fill: "transparent",
            tail: "None",
            src: String(r.result),
          },
        ],
      };
      setPages(np);
      setSel(id);
      setTool("select");
    };
    r.readAsDataURL(f);
  };
  // Drawing — draw ON paper
  const paperPos = (e: React.PointerEvent) => {
    const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
    const rawX = (e.clientX - rect.left) / zoom;
    const rawY = (e.clientY - rect.top) / zoom;
    const calibrated = applyStylusCalibration(rawX, rawY, rect.width / zoom, rect.height / zoom);
    return {
      x: calibrated.x,
      y: calibrated.y,
    };
  };
  const startDraw = (e: React.PointerEvent) => {
    if (tool !== "draw") return;
    const p = paperPos(e);
    setDrawing(true);
    setLast(p);
    setPath(`M ${p.x} ${p.y}`);
  };
  const moveDraw = (e: React.PointerEvent) => {
    if (!drawing || !last) return;
    const p = paperPos(e);
    setPath(prev => prev + ` L ${p.x} ${p.y}`);
    setLast(p);
  };
  const endDraw = () => {
    if (!drawing || !path) return;
    const id = Date.now();
    const np = [...pages];
    np[pi] = {
      ...np[pi],
      elements: [
        ...np[pi].elements,
        {
          id,
          kind: "draw",
          text: "",
          x: 0,
          y: 0,
          w: 720,
          size: 16,
          bold: false,
          italic: false,
          color: brushColor,
          fill: "transparent",
          tail: "None",
          path,
          brushColor,
          brushSize,
        },
      ],
    };
    setPages(np);
    setDrawing(false);
    setPath("");
    setLast(null);
    setTool("select");
  };

  const exportPDF = (all: boolean) => {
    const w = window.open("", "_blank");
    if (!w) return;
    const list = all ? pages : [page];
    w.document.write(
      `<html><head><title>PacinProduction</title><style>body{margin:0} .p{width:720px;height:960px;position:relative;overflow:hidden;page-break-after:always;margin:0 auto;border:1px solid #ddd} @media print{.p{border:none}}</style></head><body>${list
        .map(
          pg =>
            `<div class="p" style="background:${pg.bg}">${pg.elements
              .map(e => {
                if (e.kind === "draw")
                  return `<svg style="position:absolute;left:0;top:0" width="720" height="960"><path d="${e.path}" stroke="${e.brushColor}" stroke-width="${e.brushSize}" fill="none" stroke-linecap="round"/></svg>`;
                if (e.kind === "image")
                  return `<img src="${e.src}" style="position:absolute;left:${e.x}px;top:${e.y}px;width:${e.w}px"/>`;
                if (e.kind === "shape")
                  return `<div style="position:absolute;left:${e.x}px;top:${e.y}px;width:${e.w}px;height:120px;background:${e.fill};border:2px solid #111;border-radius:8px"></div>`;
                if (e.kind === "speech")
                  return `<div style="position:absolute;left:${e.x}px;top:${e.y}px;width:${e.w}px;background:${e.fill};border:2px solid #111;border-radius:20px;padding:12px;font-size:${e.size}px;font-weight:${e.bold ? "800" : "400"}">${e.text}<div style="width:0;height:0;border-left:12px solid transparent;border-right:12px solid transparent;border-top:16px solid #111;margin:${e.tail === "Bottom-Right" ? "0 0 0 auto" : "0 auto 0 0"}"></div></div>`;
                if (e.kind === "thought")
                  return `<div style="position:absolute;left:${e.x}px;top:${e.y}px;width:${e.w}px;background:${e.fill};border:2px dashed #111;border-radius:999px;padding:12px;text-align:center;font-size:${e.size}px;font-style:italic">${e.text}<div>○ ○ ○</div></div>`;
                if (e.kind === "caption")
                  return `<div style="position:absolute;left:${e.x}px;top:${e.y}px;width:${e.w}px;background:#FFD60A;border:2px solid #111;padding:8px;font-size:${e.size}px;font-weight:800">${e.text}</div>`;
                return `<div style="position:absolute;left:${e.x}px;top:${e.y}px;width:${e.w}px;font-size:${e.size}px;font-weight:${e.bold ? "900" : "400"};font-style:${e.italic ? "italic" : "normal"};color:${e.color}">${e.text}</div>`;
              })
              .join("")}</div>`
        )
        .join("")}</body></html>`
    );
    w.document.close();
    setTimeout(() => w.print(), 400);
  };

  const TUT = [
    {
      t: "Hi! I am Rygan 🐲",
      b: "I am always the dragon. I will help you make your first comic in 5 minutes.",
      a: "Tap Next.",
    },
    {
      t: "Step 1 — Pick Paper",
      b: "Tap + New Page and pick Comic — 3 Panels. That is your paper.",
      a: "+ New Page → Comic — 3 Panels",
    },
    {
      t: "Step 2 — Draw",
      b: "Tap Draw, pick a color, draw me BIG in the top. Lift to finish.",
      a: "Draw → Draw BIG → Lift",
    },
    {
      t: "Step 3 — Talk vs Think",
      b: "💬 Speech = Talking. Pointy tail. 💭 Thought = Thinking. Circles.",
      a: "Speech → Type “I have an idea!”",
    },
    {
      t: "Step 4 — Edit",
      b: "Tap anything. It gets orange border. Change words, size, color, X, Y, Width.",
      a: "Tap bubble → Edit on right panel",
    },
    {
      t: "Step 5 — Share",
      b: "Export → All Pages → Print / PDF. Choose Save as PDF.",
      a: "Export → All Pages → Print / PDF",
    },
  ];

  return (
    <div
      style={{
        maxWidth: 760,
        margin: "0 auto",
        background: "#E9E4D8",
        minHeight: "100vh",
        paddingBottom: 110,
        fontFamily: "inherit",
        color: "#111",
      }}
    >
      {/* TOP BAR — Slim */}
      <div
        style={{
          background: "#0A1230",
          color: "#fff",
          padding: "12px 14px",
          position: "sticky",
          top: 0,
          zIndex: 50,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <img
              src="/manus-storage/110698_43446f43.jpg"
              alt="PacinPlay"
              style={{
                width: 42,
                height: 42,
                objectFit: "cover",
                borderRadius: 10,
                border: "2px solid #FF7A00",
              }}
            />
            <div>
              <div
                style={{
                  fontSize: 11,
                  letterSpacing: 2,
                  color: "#00C7BE",
                  fontWeight: 900,
                }}
              >
                PACINPRODUCTION • DIGITAL PAPER
              </div>
              <div style={{ fontSize: 19, fontWeight: 900 }}>
                📄 My Book{" "}
                <span style={{ fontSize: 12, fontWeight: 400, opacity: 0.7 }}>
                  • Pg {pi + 1} / {pages.length}
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={() => setOpenHelp(!openHelp)}
            style={{
              background: "#FFD60A",
              border: 0,
              borderRadius: 999,
              padding: "8px 12px",
              fontWeight: 800,
            }}
          >
            🐲 Help
          </button>
        </div>
        {openHelp && (
          <div
            style={{
              background: "#FFF",
              color: "#111",
              borderRadius: 12,
              padding: 12,
              marginTop: 10,
              fontSize: 13,
              lineHeight: 1.6,
            }}
          >
            <b>🐲 Rygan — Always the dragon:</b> Orange fluffy, cream horns,
            teal wings, gold circuit crown.
            <br />
            <b>Speech 💬</b> = Talking (pointy tail) • <b>Thought 💭</b> =
            Thinking (circles)
            <br />
            <b>Rule:</b> 1 idea per page • 1-2 sentences per bubble • Keep
            bubbles 1 finger from edge
            <br />
            <button
              onClick={() => {
                setOpenTutorial(true);
                setTutorialStep(0);
              }}
              style={{
                background: "#FF7A00",
                border: 0,
                borderRadius: 999,
                padding: "10px 14px",
                fontWeight: 800,
                marginTop: 8,
              }}
            >
              ▶️ Start Rygan Tutorial (6 Steps)
            </button>
          </div>
        )}
      </div>

      {/* SECTION: PAGES — Collapsible */}
      <Section
        title={`📄 Pages — Pg ${pi + 1} of ${pages.length}`}
        open={openPages}
        set={setOpenPages}
      >
        <div
          style={{
            display: "flex",
            gap: 6,
            overflowX: "auto",
            paddingBottom: 4,
          }}
        >
          {pages.map((p, i) => (
            <button
              key={p.id}
              onClick={() => {
                setPi(i);
                setSel(null);
              }}
              style={{
                minWidth: 72,
                background: i === pi ? "#0A1230" : "#fff",
                color: i === pi ? "#fff" : "#111",
                border: "1px solid #ccc",
                borderRadius: 12,
                padding: "10px 6px",
                fontWeight: 800,
              }}
            >
              Pg {i + 1}
              <br />
              <span style={{ fontSize: 10, fontWeight: 400 }}>
                {p.elements.length} items
              </span>
            </button>
          ))}
        </div>
        <div
          style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}
        >
          <button onClick={() => setOpenPages(true)} style={miniBtn}>
            + New Page ↓
          </button>
          <button
            onClick={() => {
              const np = [
                ...pages,
                { id: Date.now(), bg: page.bg, elements: [...page.elements] },
              ];
              setPages(np);
              setPi(np.length - 1);
            }}
            style={miniBtn}
          >
            📄 Duplicate Page
          </button>
          <button
            onClick={deletePage}
            style={{ ...miniBtn, background: "#FFEAEA", color: "#C00" }}
          >
            🗑️ Delete Page
          </button>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 6,
            marginTop: 8,
          }}
        >
          {TEMPLATES.map(t => (
            <button
              key={t.n}
              onClick={() => addPage(t)}
              style={{
                background: "#fff",
                border: "1px solid #ddd",
                borderRadius: 12,
                padding: 10,
                textAlign: "left",
              }}
            >
              <b style={{ fontSize: 13 }}>{t.n}</b>
              <br />
              <span style={{ fontSize: 11, color: "#666" }}>{t.desc}</span>
              <br />
              <span
                style={{
                  display: "inline-block",
                  width: 20,
                  height: 12,
                  background: t.bg,
                  border: "1px solid #999",
                  borderRadius: 3,
                  marginTop: 4,
                }}
              />
            </button>
          ))}
        </div>
        <div
          style={{
            display: "flex",
            gap: 6,
            marginTop: 10,
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <span style={{ fontSize: 13, fontWeight: 700 }}>Paper:</span>
          {[
            "#FFFDF5",
            "#FFFFFF",
            "#FFF8E1",
            "#EAF6FF",
            "#111111",
            "#FFEAEA",
          ].map(c => (
            <button
              key={c}
              onClick={() => {
                const np = [...pages];
                np[pi].bg = c;
                setPages(np);
              }}
              style={{
                width: 28,
                height: 28,
                background: c,
                border: page.bg === c ? "3px solid #FF7A00" : "1px solid #999",
                borderRadius: 999,
              }}
            />
          ))}
          <label style={{ fontSize: 13, marginLeft: 6 }}>
            <input
              type="checkbox"
              checked={grid}
              onChange={e => setGrid(e.target.checked)}
            />{" "}
            Grid
          </label>
          <span style={{ fontSize: 13, marginLeft: 6 }}>Zoom:</span>
          <button
            onClick={() => setZoom(Math.max(0.6, zoom - 0.1))}
            style={miniBtn}
          >
            −
          </button>
          <b>{Math.round(zoom * 100)}%</b>
          <button
            onClick={() => setZoom(Math.min(1.2, zoom + 0.1))}
            style={miniBtn}
          >
            +
          </button>
        </div>
      </Section>

      {/* SECTION: TOOLS — Collapsible Toolbar */}
      <Section
        title={`🧰 Tools — ${tool === "select" ? "Select / Move" : tool}`}
        open={openTools}
        set={setOpenTools}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(5,1fr)",
            gap: 6,
          }}
        >
          {(
            [
              ["select", "👆", "Select"],
              ["draw", "✏️", "Draw"],
              ["text", "T", "Text"],
              ["title", "H", "Title"],
              ["speech", "💬", "Talk"],
              ["thought", "💭", "Think"],
              ["caption", "🏷️", "Caption"],
              ["shape", "⬛", "Shape"],
              ["image", "🖼️", "Image"],
            ] as const
          ).map(([k, ico, label]) => (
            <button
              key={k}
              onClick={() => {
                if (k === "image") {
                  fileRef.current?.click();
                  return;
                }
                if (
                  k === "text" ||
                  k === "title" ||
                  k === "speech" ||
                  k === "thought" ||
                  k === "caption" ||
                  k === "shape"
                )
                  addEl(k as any);
                else setTool(k as any);
                if (k === "draw") setOpenDraw(true);
              }}
              style={{
                background: tool === k ? "#FF7A00" : "#fff",
                border: "1px solid #ccc",
                borderRadius: 14,
                padding: "12px 0",
                fontWeight: 800,
              }}
            >
              <div style={{ fontSize: 20 }}>{ico}</div>
              <div style={{ fontSize: 11 }}>{label}</div>
            </button>
          ))}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          hidden
          onChange={onImg}
        />
        <p style={{ fontSize: 12, color: "#555", margin: "8px 0 0" }}>
          Tap a tool, then tap paper. <b>💬</b> = Talking (pointy tail) •{" "}
          <b>💭</b> = Thinking (circles).
        </p>
      </Section>

      {/* SECTION: DRAW — Collapsible, only when needed */}
      {openDraw && (
        <Section
          title="✏️ Draw — Color & Size"
          open={openDraw}
          set={setOpenDraw}
        >
          <div
            style={{
              display: "flex",
              gap: 8,
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            {[
              "#111111",
              "#FF7A00",
              "#FF3B30",
              "#2BB5A0",
              "#2563EB",
              "#FFD60A",
              "#8B5CF6",
            ].map(c => (
              <button
                key={c}
                onClick={() => {
                  setBrushColor(c);
                  setTool("draw");
                }}
                style={{
                  width: 32,
                  height: 32,
                  background: c,
                  border:
                    brushColor === c ? "3px solid #111" : "1px solid #999",
                  borderRadius: 999,
                }}
              />
            ))}
            <span style={{ fontSize: 13 }}>
              Size: <b>{brushSize}px</b>
            </span>
            <input
              type="range"
              min={2}
              max={24}
              value={brushSize}
              onChange={e => setBrushSize(Number(e.target.value))}
            />
            <button
              onClick={() => {
                setTool("draw");
              }}
              style={{ ...miniBtn, background: "#0A1230", color: "#fff" }}
            >
              Draw Now →
            </button>
            <button
              onClick={() => {
                setTool("select");
                setOpenDraw(false);
              }}
              style={miniBtn}
            >
              Done Drawing
            </button>
          </div>
        </Section>
      )}

      {/* SECTION: QUICK BUBBLES — Collapsible */}
      <Section
        title="💬 Quick Bubbles — Tap To Add"
        open={openQuick}
        set={setOpenQuick}
      >
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {QUICK.map(q => (
            <button
              key={q}
              onClick={() => addQuick(q)}
              style={{
                background: "#fff",
                border: "1px solid #ccc",
                borderRadius: 999,
                padding: "10px 12px",
                fontSize: 13,
              }}
            >
              {q}
            </button>
          ))}
        </div>
      </Section>

      {/* PAPER — The Star */}
      <div style={{ padding: "12px 12px 0" }}>
        <div
          style={{
            fontSize: 12,
            fontWeight: 800,
            color: "#666",
            textAlign: "center",
            marginBottom: 6,
          }}
        >
          {tool === "draw"
            ? "✏️ DRAWING — Draw on paper, lift to finish • Tap Done Drawing when done"
            : "👆 TAP ANYTHING TO EDIT IT • Drag sliders below to move it"}
        </div>
        <div
          onPointerDown={startDraw}
          onPointerMove={moveDraw}
          onPointerUp={endDraw}
          onPointerLeave={endDraw}
          style={{
            width: 720 * zoom,
            height: 960 * zoom,
            transform: `scale(${zoom})`,
            transformOrigin: "top left",
            background: page.bg,
            borderRadius: 4,
            boxShadow: "0 8px 24px rgba(0,0,0,0.25)",
            position: "relative",
            overflow: "hidden",
            touchAction: "none",
            backgroundImage: grid
              ? "linear-gradient(#00000008 1px,transparent 1px),linear-gradient(90deg,#00000008 1px,transparent 1px)"
              : "none",
            backgroundSize: grid ? "24px 24px" : "auto",
            margin: "0 auto",
            maxWidth: "100%",
          }}
        >
          {/* Render elements */}
          {page.elements.map(e => {
            const isSel = e.id === sel;
            const common: React.CSSProperties = {
              position: "absolute",
              left: e.x,
              top: e.y,
              width: e.w,
              border: isSel ? "3px solid #FF7A00" : "2px solid transparent",
              cursor: "pointer",
              boxSizing: "border-box",
            };
            if (e.kind === "draw")
              return (
                <svg
                  key={e.id}
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    pointerEvents: "none",
                  }}
                  width={720}
                  height={960}
                >
                  <path
                    d={e.path}
                    stroke={e.brushColor}
                    strokeWidth={e.brushSize}
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              );
            if (e.kind === "image")
              return (
                <img
                  key={e.id}
                  src={e.src}
                  onClick={() => {
                    setSel(e.id);
                    setTool("select");
                  }}
                  style={{ ...common, borderRadius: 6 }}
                  alt="PacinPlay"
                />
              );
            if (e.kind === "shape")
              return (
                <div
                  key={e.id}
                  onClick={() => {
                    setSel(e.id);
                  }}
                  style={{
                    ...common,
                    height: 120,
                    background: e.fill,
                    borderRadius: 8,
                    border: isSel ? "3px solid #FF7A00" : "2px solid #111",
                  }}
                />
              );
            if (e.kind === "speech")
              return (
                <div
                  key={e.id}
                  onClick={() => {
                    setSel(e.id);
                  }}
                  style={{
                    ...common,
                    background: e.fill,
                    border: isSel ? "3px solid #FF7A00" : "2px solid #111",
                    borderRadius: 20,
                    padding: 12,
                    fontSize: e.size,
                    fontWeight: e.bold ? 800 : 400,
                  }}
                >
                  {e.text}
                  <div
                    style={{
                      width: 0,
                      height: 0,
                      borderLeft: "12px solid transparent",
                      borderRight: "12px solid transparent",
                      borderTop: "16px solid #111",
                      margin:
                        e.tail === "Bottom-Right" ? "0 0 0 auto" : "0 auto 0 0",
                    }}
                  />
                </div>
              );
            if (e.kind === "thought")
              return (
                <div
                  key={e.id}
                  onClick={() => {
                    setSel(e.id);
                  }}
                  style={{
                    ...common,
                    background: e.fill,
                    border: isSel ? "3px solid #FF7A00" : "2px dashed #111",
                    borderRadius: 999,
                    padding: 12,
                    textAlign: "center",
                    fontSize: e.size,
                    fontStyle: "italic",
                  }}
                >
                  {e.text}
                  <div style={{ fontSize: 12, letterSpacing: 4 }}>○ ○ ○</div>
                </div>
              );
            if (e.kind === "caption")
              return (
                <div
                  key={e.id}
                  onClick={() => {
                    setSel(e.id);
                  }}
                  style={{
                    ...common,
                    background: "#FFD60A",
                    border: isSel ? "3px solid #FF7A00" : "2px solid #111",
                    padding: 8,
                    fontSize: e.size,
                    fontWeight: 800,
                  }}
                >
                  {e.text}
                </div>
              );
            return (
              <div
                key={e.id}
                onClick={() => {
                  setSel(e.id);
                }}
                style={{
                  ...common,
                  fontSize: e.size,
                  fontWeight: e.bold ? 900 : 400,
                  fontStyle: e.italic ? "italic" : "normal",
                  color: e.color,
                  lineHeight: 1.4,
                }}
              >
                {e.text}
              </div>
            );
          })}
          {drawing && path && (
            <svg
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                pointerEvents: "none",
              }}
              width={720}
              height={960}
            >
              <path
                d={path}
                stroke={brushColor}
                strokeWidth={brushSize}
                fill="none"
                strokeLinecap="round"
              />
            </svg>
          )}
          {tool === "draw" && (
            <div
              style={{
                position: "absolute",
                bottom: 10,
                left: "50%",
                transform: "translateX(-50%)",
                background: "#0A1230",
                color: "#fff",
                padding: "8px 14px",
                borderRadius: 999,
                fontSize: 12,
                fontWeight: 800,
              }}
            >
              ✏️ Drawing with {brushColor} • {brushSize}px — Lift to finish
            </div>
          )}
        </div>
      </div>

      {/* SECTION: EDIT — Collapsible, auto-opens on select */}
      <Section
        title={
          selected
            ? `✏️ Edit — ${selected.text.slice(0, 24) || selected.kind}`
            : "✏️ Edit — Tap something on paper"
        }
        open={openEdit}
        set={setOpenEdit}
      >
        {!selected ? (
          <p style={{ fontSize: 13, color: "#555", margin: 0 }}>
            Tap any text, bubble, drawing, or image on the paper to edit it
            here.
          </p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <label style={label}>
              Words / Text
              <textarea
                value={selected.text}
                onChange={e => updateEl(selected.id, { text: e.target.value })}
                rows={2}
                style={input}
              />
            </label>
            <div style={{ display: "flex", gap: 6 }}>
              <button
                onClick={() => updateEl(selected.id, { bold: !selected.bold })}
                style={{
                  ...miniBtn,
                  background: selected.bold ? "#0A1230" : "#fff",
                  color: selected.bold ? "#fff" : "#111",
                }}
              >
                B Bold
              </button>
              <button
                onClick={() =>
                  updateEl(selected.id, { italic: !selected.italic })
                }
                style={{
                  ...miniBtn,
                  background: selected.italic ? "#0A1230" : "#fff",
                  color: selected.italic ? "#fff" : "#111",
                }}
              >
                I Italic
              </button>
              {selected.kind === "speech" && (
                <select
                  value={selected.tail}
                  onChange={e =>
                    updateEl(selected.id, { tail: e.target.value })
                  }
                  style={input}
                >
                  <option>Bottom-Left</option>
                  <option>Bottom-Right</option>
                  <option>None</option>
                </select>
              )}
            </div>
            <Slider
              label={`Font Size — ${selected.size}px`}
              val={selected.size}
              min={10}
              max={64}
              onChange={v => updateEl(selected.id, { size: v })}
            />
            <Slider
              label={`Move Left / Right — X ${selected.x}`}
              val={selected.x}
              min={0}
              max={680}
              onChange={v => updateEl(selected.id, { x: v })}
            />
            <Slider
              label={`Move Up / Down — Y ${selected.y}`}
              val={selected.y}
              min={0}
              max={900}
              onChange={v => updateEl(selected.id, { y: v })}
            />
            <Slider
              label={`Width — ${selected.w}`}
              val={selected.w}
              min={80}
              max={700}
              onChange={v => updateEl(selected.id, { w: v })}
            />
            <div style={{ display: "flex", gap: 8 }}>
              <div style={{ flex: 1 }}>
                <span style={{ fontSize: 12 }}>Text Color</span>
                <div style={{ display: "flex", gap: 4, marginTop: 4 }}>
                  {[
                    "#111111",
                    "#FF7A00",
                    "#FF3B30",
                    "#2563EB",
                    "#2BB5A0",
                    "#FFFFFF",
                  ].map(c => (
                    <button
                      key={c}
                      onClick={() => updateEl(selected.id, { color: c })}
                      style={{
                        width: 26,
                        height: 26,
                        background: c,
                        border:
                          selected.color === c
                            ? "3px solid #FF7A00"
                            : "1px solid #999",
                        borderRadius: 999,
                      }}
                    />
                  ))}
                </div>
              </div>
              <div style={{ flex: 1 }}>
                <span style={{ fontSize: 12 }}>Fill Color</span>
                <div style={{ display: "flex", gap: 4, marginTop: 4 }}>
                  {[
                    "#FFFFFF",
                    "#FFD60A",
                    "#FF7A00",
                    "#EAF6FF",
                    "#FFEAEA",
                    "#111111",
                  ].map(c => (
                    <button
                      key={c}
                      onClick={() => updateEl(selected.id, { fill: c })}
                      style={{
                        width: 26,
                        height: 26,
                        background: c,
                        border:
                          selected.fill === c
                            ? "3px solid #FF7A00"
                            : "1px solid #999",
                        borderRadius: 999,
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              <button
                onClick={() => {
                  const np = [...pages];
                  np[pi] = {
                    ...np[pi],
                    elements: [
                      ...np[pi].elements,
                      { ...selected, id: Date.now(), x: selected.x + 20 },
                    ],
                  };
                  setPages(np);
                }}
                style={miniBtn}
              >
                📄 Duplicate
              </button>
              <button
                onClick={() => {
                  const np = [...pages];
                  np[pi] = {
                    ...np[pi],
                    elements: np[pi].elements.filter(e => e.id !== selected.id),
                  };
                  setPages(np);
                  setSel(null);
                }}
                style={{ ...miniBtn, background: "#FFEAEA", color: "#C00" }}
              >
                🗑️ Delete This
              </button>
              <button onClick={() => setSel(null)} style={miniBtn}>
                Done
              </button>
            </div>
          </div>
        )}
      </Section>

      {/* SECTION: EXPORT — Collapsible */}
      <Section title="📤 Export / Save" open={openExport} set={setOpenExport}>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <button onClick={() => exportPDF(false)} style={bigBtnOrange}>
            🖨️ Export This Page — Print / PDF
          </button>
          <button onClick={() => exportPDF(true)} style={bigBtnDark}>
            📚 Export All Pages ({pages.length}) — Print / PDF
          </button>
          <button
            onClick={() => {
              const blob = new Blob([JSON.stringify(pages)], {
                type: "application/json",
              });
              const a = document.createElement("a");
              a.href = URL.createObjectURL(blob);
              a.download = "pacin-production.pacin.json";
              a.click();
            }}
            style={bigBtnYellow}
          >
            ⬇️ Download Project File (.pacin.json)
          </button>
          <p style={{ fontSize: 12, color: "#555", margin: 0 }}>
            In Print dialog: Choose <b>Save as PDF</b> • Portrait • 100% •
            Background Graphics ON so colors print.
          </p>
        </div>
      </Section>

      {/* BOTTOM TOOLBAR — Fixed, optimized */}
      <div
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          background: "#0A1230",
          padding: "10px 10px max(10px,env(safe-area-inset-bottom))",
          display: "flex",
          gap: 6,
          zIndex: 60,
          maxWidth: 760,
          margin: "0 auto",
        }}
      >
        <button onClick={() => setOpenTools(!openTools)} style={bottomBtn}>
          🧰 Tools
        </button>
        <button
          onClick={() => {
            setTool("draw");
            setOpenDraw(true);
          }}
          style={bottomBtn}
        >
          ✏️ Draw
        </button>
        <button onClick={() => addEl("speech", "Hello!")} style={bottomBtn}>
          💬 Talk
        </button>
        <button onClick={() => addEl("thought", "Hmm...")} style={bottomBtn}>
          💭 Think
        </button>
        <button
          onClick={() => exportPDF(false)}
          style={{ ...bottomBtn, background: "#FF7A00", color: "#000" }}
        >
          📤 Export
        </button>
      </div>

      {/* TUTORIAL MODAL */}
      {openTutorial && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.85)",
            zIndex: 100,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
        >
          <div
            style={{
              background: "#FFFDF5",
              borderRadius: 20,
              padding: 18,
              width: "100%",
              maxWidth: 440,
              border: "3px solid #FF7A00",
            }}
          >
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <div
                style={{
                  width: 60,
                  height: 60,
                  background: "#0A1230",
                  borderRadius: 999,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 34,
                }}
              >
                🐲
              </div>
              <div>
                <b>Rygan — Always the dragon</b>
                <br />
                <span style={{ fontSize: 12, color: "#666" }}>
                  Orange fluffy • Cream horns • Teal wings • Gold circuit crown
                </span>
                <br />
                <b>Step {tutorialStep + 1} / 6</b>
              </div>
            </div>
            <div
              style={{
                background: "#0A1230",
                height: 8,
                borderRadius: 20,
                margin: "12px 0",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${((tutorialStep + 1) / 6) * 100}%`,
                  background: "#FF7A00",
                  height: "100%",
                }}
              />
            </div>
            <h3 style={{ margin: "0 0 6px" }}>{TUT[tutorialStep].t}</h3>
            <p style={{ lineHeight: 1.6 }}>{TUT[tutorialStep].b}</p>
            <div
              style={{
                background: "#FFF3CD",
                borderRadius: 10,
                padding: 10,
                fontWeight: 700,
              }}
            >
              ✅ DO: {TUT[tutorialStep].a}
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
              <button
                onClick={() => setTutorialStep(Math.max(0, tutorialStep - 1))}
                disabled={tutorialStep === 0}
                style={{
                  flex: 1,
                  background: "#EEE",
                  border: 0,
                  borderRadius: 999,
                  padding: "12px 0",
                  fontWeight: 800,
                }}
              >
                ← Back
              </button>
              <button
                onClick={() => {
                  if (tutorialStep === 5) setOpenTutorial(false);
                  else setTutorialStep(tutorialStep + 1);
                }}
                style={{
                  flex: 1.5,
                  background: "#FF7A00",
                  border: 0,
                  borderRadius: 999,
                  padding: "12px 0",
                  fontWeight: 900,
                }}
              >
                {tutorialStep === 5 ? "🎉 Finish" : "Next →"}
              </button>
            </div>
            <button
              onClick={() => setOpenTutorial(false)}
              style={{
                width: "100%",
                background: "transparent",
                border: 0,
                padding: "10px 0",
                color: "#666",
              }}
            >
              Skip Tutorial
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Section({
  title,
  open,
  set,
  children,
}: {
  title: string;
  open: boolean;
  set: (v: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        background: "#fff",
        margin: "10px 12px 0",
        borderRadius: 16,
        border: "1px solid #D8D0BC",
        overflow: "hidden",
      }}
    >
      <button
        onClick={() => set(!open)}
        style={{
          width: "100%",
          background: open ? "#0A1230" : "#fff",
          color: open ? "#fff" : "#111",
          border: 0,
          padding: "14px 12px",
          display: "flex",
          justifyContent: "space-between",
          fontWeight: 900,
          fontSize: 15,
          textAlign: "left",
        }}
      >
        <span>{title}</span>
        <span>{open ? "▲ Collapse" : "▼ Expand"}</span>
      </button>
      {open && <div style={{ padding: 12 }}>{children}</div>}
    </div>
  );
}
function Slider({
  label,
  val,
  min,
  max,
  onChange,
}: {
  label: string;
  val: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  return (
    <label style={{ fontSize: 13, fontWeight: 700 }}>
      {label}
      <input
        type="range"
        min={min}
        max={max}
        value={val}
        onChange={e => onChange(Number(e.target.value))}
        style={{ width: "100%" }}
      />
    </label>
  );
}
const miniBtn: React.CSSProperties = {
  background: "#EEE",
  border: "1px solid #ddd",
  borderRadius: 999,
  padding: "10px 12px",
  fontWeight: 700,
  fontSize: 13,
};
const bigBtnOrange: React.CSSProperties = {
  background: "#FF7A00",
  color: "#000",
  border: 0,
  borderRadius: 999,
  padding: "14px 0",
  fontWeight: 900,
};
const bigBtnDark: React.CSSProperties = {
  background: "#0A1230",
  color: "#fff",
  border: 0,
  borderRadius: 999,
  padding: "14px 0",
  fontWeight: 900,
};
const bigBtnYellow: React.CSSProperties = {
  background: "#FFD60A",
  color: "#000",
  border: 0,
  borderRadius: 999,
  padding: "14px 0",
  fontWeight: 900,
};
const bottomBtn: React.CSSProperties = {
  flex: 1,
  background: "#1E2A5A",
  color: "#fff",
  border: 0,
  borderRadius: 999,
  padding: "12px 0",
  fontWeight: 800,
  fontSize: 13,
};
const label: React.CSSProperties = {
  fontSize: 13,
  fontWeight: 700,
  display: "block",
};
const input: React.CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  padding: "10px",
  borderRadius: 10,
  border: "1px solid #ccc",
  fontSize: 15,
  marginTop: 4,
};
