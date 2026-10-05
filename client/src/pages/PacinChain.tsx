import { useEffect, useRef, useState } from "react";
import { Circle, Move, Palette, RotateCcw, Ruler, Share2, Sparkles, Trash2, Type, Undo2 } from "lucide-react";
import { useLocation } from "wouter";
import PacingOsHeader from "@/components/PacingOsHeader";
import { PACINCHAIN_LOGO } from "@/const";

type Template = { id: number; name: string; shape: string; desc: string; base: string; material: string; temperature: number };
type Ring = { id: number; name: string; icon: string; col: string; type: string };
type Sticker = { id: number; icon: string; name: string; cat: string };
type ItemKind = "sticker" | "text";
type PlacedItem = {
  id: number;
  kind: ItemKind;
  stickerId?: number;
  text?: string;
  color: string;
  texture: string;
  animation: string;
  font: string;
  effect: string;
  x: number;
  y: number;
  size: number;
};
type DialKey = "templates" | "rings" | "stickers" | "colors" | "textures" | "fonts" | "effects" | "sizer";

const TEMPLATES: Template[] = [
  ["HEX BLOOM", "⬡", "Hex + vine", "#0A1F14", "PLA", 22], ["CIRCLE POP", "◎", "Classic round", "#0F281A", "PLA", 18], ["HEART SPROUT", "♥", "Cute heart", "#1F1220", "PETG", 25], ["STAR BLAZE", "★", "Star power", "#221E10", "PLA", 20], ["DIAMOND CUT", "⬔", "Clean diamond", "#0A1E22", "RESIN", 30], ["PAW BLOOM", "🐾", "Friendly paw", "#0A2516", "TPU", 24], ["CLOUD PUFF", "☁", "Soft cloud", "#0F1E2A", "PLA", 19], ["MOON GLAM", "◑", "Night crescent", "#18122A", "PLA", 21], ["SHIELD VINE", "⬣", "Tactical shield", "#0A1F14", "PETG", 28], ["BUBBLE POP", "◍", "Rounded pop", "#0A1F14", "PLA", 17], ["LEAF CREST", "🍃", "Leaf crest", "#0B1E12", "PLA", 20], ["FLOWER CORE", "✿", "Flower core", "#1F1220", "PLA", 23], ["LIGHTNING", "⚡", "Electric mark", "#221E10", "PLA", 18], ["CRYSTAL", "◬", "Crystal cut", "#0A1E22", "RESIN", 35], ["SPIRIT BLOOM", "◈", "Spirit bloom", "#06120A", "PLA", 20], ["ORANGE BLAZE", "⬟", "Orange signal", "#1E140A", "PLA+", 26], ["CYAN CORE", "⬢", "Cyan signal", "#0A1E22", "PETG", 29], ["TIGER STRIPE", "🐯", "Striped charge", "#1E140A", "PLA+", 27], ["OCEAN DROP", "💧", "Ocean drop", "#0A1E22", "PETG", 24], ["SUNBURST", "☀", "Warm burst", "#221E10", "PLA", 22], ["GALAXY RING", "🪐", "Orbital ring", "#12101E", "RESIN", 32], ["FIRE VINE", "🔥", "Fire vine", "#1E0F0A", "PLA+", 28], ["ICE BLOOM", "❄", "Ice bloom", "#0A1E22", "PETG", 24], ["NEON SKULL", "☠", "Neon mark", "#0A0A0A", "RESIN", 34], ["CROWN CUT", "♛", "Crown cut", "#1E1A0A", "PLA", 25], ["WING SPROUT", "🪽", "Wing sprout", "#0A2516", "TPU", 26], ["BUTTERFLY HEX", "🦋", "Butterfly hex", "#1F1220", "PLA", 23], ["ROCKET BLOOM", "🚀", "Rocket bloom", "#0F1E2A", "PETG", 31], ["BLOOM SHELL", "🐚", "Shell bloom", "#0A1F14", "PLA", 27], ["CYBER HEART", "💚", "Cyber heart", "#06120A", "RESIN", 30], ["TORONTO ARC", "⌁", "City arc", "#1A1010", "PLA+", 26], ["NORTH STAR", "✦", "Guiding star", "#101A2A", "PETG", 24], ["RIVER LOOP", "〰", "Flowing loop", "#081A20", "TPU", 21], ["ORBITAL LEAF", "❧", "Orbit leaf", "#0A1F14", "PLA", 22], ["SIGNAL FLAME", "♨", "Signal flame", "#21120A", "PLA+", 29], ["PRISM HEART", "◇", "Prism heart", "#17122A", "RESIN", 33], ["MOSAIC BLOOM", "▦", "Mosaic bloom", "#0B1E12", "PLA", 20], ["COMET PAW", "☄", "Comet paw", "#0F1E2A", "TPU", 25], ["CIRCUIT VINE", "⌘", "Circuit vine", "#071A16", "PETG", 28], ["SUNSET CREST", "◉", "Sunset crest", "#20130C", "PLA+", 27],
].map(([name, shape, desc, base, material, temperature], id) => ({ id, name: name as string, shape: shape as string, desc: desc as string, base: base as string, material: material as string, temperature: temperature as number }));

const RINGS: Ring[] = [
  ["CLASSIC SILVER", "○", "#C0C0C0", "ring"], ["GOLD BLOOM", "◎", "#FFD700", "ring"], ["NEON GREEN CHAIN", "⛓", "#22C55E", "chain"], ["ROSE GOLD", "◍", "#B76E79", "ring"], ["BLACK TACTICAL", "⬡", "#222222", "ring"], ["RAINBOW BLING", "🌈", "#F472B6", "chain"], ["VINE WRAP", "🌿", "#4ADE80", "chain"], ["ORANGE BEAST", "⦿", "#FF8C00", "ring"], ["CYAN LASER", "◎", "#00E5FF", "ring"], ["BLACK NEON", "◍", "#00E5FF", "chain"], ["LAVA CHAIN", "🔥", "#FF4500", "chain"], ["ICE RING", "❄", "#7DD3FC", "ring"], ["TOXIC GREEN", "☢", "#22C55E", "ring"], ["GOLD VINE", "🌿", "#FFD700", "chain"], ["CYBER ORANGE", "⛓", "#FF8C00", "chain"], ["PEARL BLOOM", "○", "#FFFFFF", "ring"], ["MIDNIGHT ORANGE", "⬡", "#FF8C00", "ring"], ["CYAN HOLO", "◎", "#00E5FF", "ring"], ["THORN VINE", "🌹", "#4ADE80", "chain"], ["BLAZE CHAIN", "⚡", "#FF8C00", "chain"], ["FROST BLOOM", "❄", "#A7F3D0", "ring"], ["TITAN BLACK", "⬣", "#111111", "ring"], ["ORBIT GOLD", "◌", "#FBBF24", "ring"], ["AURORA LOOP", "◉", "#A7F3D0", "chain"], ["COPPER LINK", "⛓", "#B87333", "chain"], ["PLATINUM ARC", "◯", "#E5E7EB", "ring"], ["SUNSET LOOP", "◎", "#FB7185", "ring"], ["ELECTRIC LINK", "⛓", "#38BDF8", "chain"], ["MOSS CIRCLE", "◍", "#84CC16", "ring"], ["MAGENTA LOOP", "○", "#E879F9", "ring"], ["LIME LINK", "⛓", "#BEF264", "chain"], ["EMBER ARC", "◉", "#F97316", "ring"],
].map(([name, icon, col, type], id) => ({ id, name: name as string, icon: icon as string, col: col as string, type: type as string }));

const STICKERS: Sticker[] = [
  ["🌸", "Cherry Bloom", "flower"], ["🌼", "Daisy Pop", "flower"], ["🌻", "Sun Blaze", "flower"], ["🍀", "Lucky Leaf", "plant"], ["🌿", "Vine Sprout", "plant"], ["✿", "Mini Bloom", "flower"], ["💎", "Diamond Bling", "bling"], ["⭐", "Star Spark", "bling"], ["⚡", "Neon Zap", "neon"], ["💚", "Heart Sprout", "bling"], ["🦋", "Butter Bloom", "plant"], ["🍃", "Leaf Whirl", "plant"], ["🔥", "Blaze Flare", "neon"], ["❄️", "Frost Shard", "neon"], ["🌈", "Rainbow Pop", "bling"], ["🍄", "Shroom Bloom", "plant"], ["🌙", "Moon Sprout", "night"], ["☀️", "Sun Core", "light"], ["🎨", "Paint Splash", "art"], ["✨", "Bedazzle Burst", "bling"], ["💥", "Boom Pop", "neon"], ["🌟", "Nova Star", "bling"], ["🍓", "Berry Bloom", "flower"], ["🪷", "Lotus Vine", "plant"], ["⚙️", "Gear Edge", "tech"], ["👁️", "Eye Glow", "neon"], ["🗡️", "Thorn Edge", "tactical"], ["🧿", "Orbit Eye", "bling"], ["🪐", "Planet Pop", "space"], ["🚀", "Rocket Mark", "space"], ["☁️", "Cloud Mark", "sky"], ["🫧", "Bubble Trail", "bubble"], ["🎵", "Rhythm Note", "sound"], ["🧩", "Puzzle Piece", "mind"], ["♟️", "Strategy Pawn", "board"], ["🏁", "Finish Flag", "sport"], ["🛠️", "Maker Tool", "tech"], ["📍", "Route Pin", "map"], ["🔷", "Blue Prism", "bling"], ["🔶", "Orange Prism", "bling"], ["🌀", "Kinetic Swirl", "motion"], ["🌊", "Wave Crest", "water"], ["🦊", "Fox Mark", "animal"], ["🐝", "Bee Bloom", "animal"], ["🐢", "Turtle Loop", "animal"], ["🧡", "Orange Heart", "bling"], ["💫", "Comet Spark", "space"], ["🎯", "Target Dot", "game"], ["🪴", "Pocket Plant", "plant"], ["🧠", "Mind Spark", "mind"], ["🪄", "Bright Wand", "magic"], ["🏆", "Victory Crest", "game"],
].map(([icon, name, cat], id) => ({ id, icon: icon as string, name: name as string, cat: cat as string }));

const TEXTURES = ["MATTE", "GLOSSY", "GLITTER", "HOLO", "NEON GLOW", "VELVET", "METALLIC", "ORANGE RUST", "CYAN GLASS", "CHROME", "CARBON", "PEARL", "SATIN", "FROSTED", "SANDSTONE", "BRUSHED", "LIQUID", "PIXEL", "WOODGRAIN", "MARBLE", "DITHER", "MIRROR", "SOFT TOUCH", "EMBER", "AURORA"] as const;
const COLORS = ["#22C55E", "#4ADE80", "#F472B6", "#FDE68A", "#7DD3FC", "#A78BFA", "#FB7185", "#86EFAC", "#FFFFFF", "#FF8C00", "#00E5FF", "#070E1A", "#EF4444", "#F97316", "#EAB308", "#84CC16", "#14B8A6", "#06B6D4", "#3B82F6", "#6366F1", "#8B5CF6", "#D946EF", "#EC4899", "#78716C", "#64748B", "#1F2937", "#F5F5F4", "#BEF264", "#FDBA74", "#67E8F9"] as const;
const FONTS = ["MONO", "SYSTEM", "SERIF", "ROUNDED", "DISPLAY", "CONDENSED", "PIXEL", "HAND", "BOLD", "LIGHT", "SLAB", "TECH", "COMIC", "SCRIPT", "STENCIL", "ORBIT", "SQUARE", "NARROW", "WIDE", "TERMINAL", "EDITORIAL", "POSTER", "MARKER", "TYPEWRITER", "FUTURE"] as const;
const EFFECTS = ["NONE", "GLOW", "SHADOW", "OUTLINE", "NEON", "CHROME", "FLOAT", "PULSE", "BLINK", "SPARK", "RAINBOW", "SCANLINE", "GLITCH", "BREATH", "BOUNCE", "SPIN", "FROST", "EMBER", "AURORA", "HIGHLIGHT", "HALO", "DITHER", "MIRROR", "STROBE", "SOFT"] as const;
const ANIMATIONS = ["NONE", "PULSE RAINBOW", "PULSE NEON", "SPIN", "BOUNCE", "GLOW BREATHE", "BLINK BLING"] as const;
const SIZES = ["MICRO", "POCKET", "STANDARD", "LARGE", "DISPLAY"] as const;

export const PACINCHAIN_VERSION = "4.0.0";
export const PACINCHAIN_TEMPLATE_COUNT = TEMPLATES.length;
export const PACINCHAIN_RING_COUNT = RINGS.length;
export const PACINCHAIN_STICKER_COUNT = STICKERS.length;
export const PACINCHAIN_COLOR_COUNT = COLORS.length;
export const PACINCHAIN_TEXTURE_COUNT = TEXTURES.length;
export const PACINCHAIN_FONT_COUNT = FONTS.length;
export const PACINCHAIN_EFFECT_COUNT = EFFECTS.length;

function effectStyle(effect: string, color: string): React.CSSProperties {
  switch (effect) {
    case "GLOW": case "HALO": return { textShadow: `0 0 15px ${color}` };
    case "SHADOW": return { textShadow: "4px 4px 0 #000" };
    case "OUTLINE": return { WebkitTextStroke: `1px ${color}`, textShadow: "0 2px 0 #000" };
    case "NEON": return { textShadow: `0 0 4px #fff, 0 0 14px ${color}, 0 0 28px ${color}` };
    case "CHROME": return { filter: "contrast(1.5) brightness(1.25)" };
    case "FROST": return { opacity: 0.78, filter: "saturate(.7) brightness(1.3)" };
    case "EMBER": return { textShadow: `0 0 7px #FF8C00, 0 0 18px ${color}` };
    case "AURORA": return { textShadow: `0 0 12px #22C55E, 0 0 22px #00E5FF` };
    default: return {};
  }
}

function fontFamily(font: string): string {
  if (["SERIF", "EDITORIAL", "SLAB"].includes(font)) return "Georgia, serif";
  if (["HAND", "SCRIPT", "COMIC", "MARKER"].includes(font)) return "cursive";
  if (["ROUNDED", "SYSTEM", "LIGHT"].includes(font)) return "system-ui, sans-serif";
  return "ui-monospace, SFMono-Regular, Menlo, monospace";
}

export default function PacinChain() {
  const [, navigate] = useLocation();
  const bedRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ id: number; startX: number; startY: number; originX: number; originY: number } | null>(null);
  const [template, setTemplate] = useState<Template>(TEMPLATES[0]);
  const [ring, setRing] = useState<Ring>(RINGS[0]);
  const [placed, setPlaced] = useState<PlacedItem[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [activeSticker, setActiveSticker] = useState<Sticker>(STICKERS[0]);
  const [color, setColor] = useState<string>(COLORS[0]);
  const [customColor, setCustomColor] = useState<string>(COLORS[0]);
  const [texture, setTexture] = useState<string>(TEXTURES[0]);
  const [font, setFont] = useState<string>(FONTS[0]);
  const [effect, setEffect] = useState<string>(EFFECTS[0]);
  const [animation, setAnimation] = useState<string>(ANIMATIONS[0]);
  const [sizeMode, setSizeMode] = useState<string>(SIZES[2]);
  const [label, setLabel] = useState("");
  const [dialOpen, setDialOpen] = useState<DialKey | null>("templates");
  const [shareMessage, setShareMessage] = useState("");

  useEffect(() => {
    const move = (event: PointerEvent) => {
      const drag = dragRef.current;
      const bed = bedRef.current;
      if (!drag || !bed) return;
      const bounds = bed.getBoundingClientRect();
      const x = Math.max(5, Math.min(95, drag.originX + ((event.clientX - drag.startX) / bounds.width) * 100));
      const y = Math.max(8, Math.min(92, drag.originY + ((event.clientY - drag.startY) / bounds.height) * 100));
      setPlaced((items) => items.map((item) => item.id === drag.id ? { ...item, x, y } : item));
    };
    const stop = () => { dragRef.current = null; };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
    return () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", stop); };
  }, []);

  useEffect(() => {
    if (!shareMessage) return;
    const timer = window.setTimeout(() => setShareMessage(""), 2500);
    return () => window.clearTimeout(timer);
  }, [shareMessage]);

  const selected = placed.find((item) => item.id === selectedId);
  const addSticker = () => {
    const item: PlacedItem = { id: Date.now() + Math.round(Math.random() * 1000), kind: "sticker", stickerId: activeSticker.id, color, texture, animation, font, effect, x: 50, y: 50, size: 1 };
    setPlaced((current) => [...current, item]);
    setSelectedId(item.id);
  };
  const addText = () => {
    const text = label.trim();
    if (!text) { setShareMessage("Type a label before adding text"); return; }
    const item: PlacedItem = { id: Date.now() + Math.round(Math.random() * 1000), kind: "text", text: text.slice(0, 36), color, texture, animation, font, effect, x: 50, y: 50, size: 1 };
    setPlaced((current) => [...current, item]);
    setSelectedId(item.id);
    setLabel("");
  };
  const resizeSelected = (delta: number) => setPlaced((items) => items.map((item) => item.id === selectedId ? { ...item, size: Math.max(0.45, Math.min(2.6, item.size + delta)) } : item));
  const resetBed = () => { setPlaced([]); setSelectedId(null); };
  const beginDrag = (event: React.PointerEvent<HTMLSpanElement>, id: number) => {
    const item = placed.find((entry) => entry.id === id);
    if (!item) return;
    event.preventDefault();
    setSelectedId(id);
    dragRef.current = { id, startX: event.clientX, startY: event.clientY, originX: item.x, originY: item.y };
  };
  const applyCustomColor = (value: string) => { setCustomColor(value); setColor(value); };
  const shareWhatsApp = async () => {
    const stickerIcons = placed.filter((item) => item.kind === "sticker").map((item) => STICKERS.find((sticker) => sticker.id === item.stickerId)?.icon ?? "").join("");
    const textItems = placed.filter((item) => item.kind === "text").map((item) => item.text).filter(Boolean).join(" | ");
    const message = `🌿✿ PACINCHAIN 4.0 CREATION ✿🌿\nTemplate: ${template.name} ${template.shape}\nRing: ${ring.name} ${ring.icon}\nSize: ${sizeMode}\nStickers: ${stickerIcons || "none"}\nText: ${textItems || "none"}\nElements: ${placed.length}\nMade in PACINGUY BLOOM OS v4.0.0 🌱`;
    try {
      if (navigator.share) { await navigator.share({ title: "PacinChain creation", text: message }); setShareMessage("Share sheet ready"); }
      else if (navigator.clipboard) { await navigator.clipboard.writeText(message); setShareMessage("Creation copied — paste it into WhatsApp"); }
      else setShareMessage("Share is unavailable — creation remains local");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setShareMessage("Share was unavailable — creation remains local");
    }
  };
  const dialItems: Array<{ key: DialKey; icon: string; label: string }> = [
    { key: "templates", icon: "⬡", label: "SHAPES" }, { key: "rings", icon: "○", label: "RINGS" }, { key: "stickers", icon: "🌸", label: "STICK" }, { key: "colors", icon: "🎨", label: "COLOR" }, { key: "textures", icon: "◈", label: "TEXTURE" }, { key: "fonts", icon: "Aa", label: "FONT" }, { key: "effects", icon: "✦", label: "EFFECT" }, { key: "sizer", icon: "↔", label: "SIZER" },
  ];

  return <main className="pacin-chain-page">
    <PacingOsHeader moduleKey="PacinChain" logoSrc={PACINCHAIN_LOGO} status="40 templates · 32 rings · 52 stickers · local creation lab" onReset={resetBed} />
    <section className="pacin-chain-panel">
      <header className="pacin-chain-brand"><img src={PACINCHAIN_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><div><strong>PACINCHAIN // PRODUCTION LAB 4.0</strong><span>🌿 BLOOM OS · TEXT, DRAG, RESIZE, SIZE, AND SHARE LOCALLY</span></div><button type="button" onClick={() => void shareWhatsApp()}><Share2 size={15} /> SHARE</button></header>
      <div className="pacin-chain-metrics"><span>MODULE 57</span><span>{TEMPLATES.length} TEMPLATES</span><span>{RINGS.length} RINGS</span><span>{STICKERS.length} STICKERS</span><span>{COLORS.length} COLORS</span><span>LOCAL-FIRST</span></div>
      <section className="pacin-chain-preview" aria-label="PacinChain production preview">
        <div className="pacin-chain-console-top"><span>● REC · PRINT BED · {template.name} · {ring.name} · {sizeMode}</span><i><b /><b /><b /></i></div>
        <div ref={bedRef} className="pacin-chain-bed" style={{ backgroundColor: template.base }}>
          <span className="pacin-chain-ring" style={{ color: ring.col }}>{ring.icon}</span>
          <div className="pacin-chain-template" style={{ borderColor: ring.col, backgroundColor: template.base, transform: `scale(${sizeMode === "MICRO" ? .72 : sizeMode === "POCKET" ? .86 : sizeMode === "LARGE" ? 1.12 : sizeMode === "DISPLAY" ? 1.28 : 1})` }}>
            <span className="pacin-chain-template-shape" style={{ color }}>{template.shape}</span>
            {placed.map((item) => {
              const sticker = STICKERS[item.stickerId ?? 0] ?? STICKERS[0];
              const content = item.kind === "text" ? item.text : sticker.icon;
              return <span key={item.id} className={`pacin-chain-placed ${selectedId === item.id ? "is-selected" : ""} anim-${item.animation.toLowerCase().replaceAll(" ", "-")}`} onPointerDown={(event) => beginDrag(event, item.id)} style={{ left: `${item.x}%`, top: `${item.y}%`, transform: `translate(-50%, -50%) scale(${item.size})`, color: item.color, fontFamily: fontFamily(item.font), ...effectStyle(item.effect, item.color) }} title={`${item.kind === "text" ? item.text : sticker.name} · ${item.texture}`}><b>{content}</b>{item.texture === "GLITTER" && <i>✨</i>}</span>;
            })}
          </div>
          <div className="pacin-chain-bed-grid">┈┈ PRINT BED · DRAG ELEMENTS ┈┈┈</div>
        </div>
        <div className="pacin-chain-bed-controls"><button type="button" onClick={resetBed}><Trash2 size={13} /> CLEAR</button><button type="button" onClick={() => { setPlaced((current) => current.slice(0, -1)); setSelectedId(null); }} disabled={placed.length === 0}><Undo2 size={13} /> UNDO</button><button type="button" onClick={() => resizeSelected(-.1)} disabled={!selected}><Move size={13} /> SMALLER</button><button type="button" onClick={() => resizeSelected(.1)} disabled={!selected}><Move size={13} /> LARGER</button><span>{placed.length} ELEMENTS · {selected ? "SELECTED" : "TAP TO SELECT"}</span></div>
      </section>
      <section className="pacin-chain-text-tools" aria-label="Add text to PacinChain"><div className="pacin-chain-tool-title"><Type size={14} /> OPERATOR TEXT INPUT</div><input value={label} onChange={(event) => setLabel(event.target.value)} maxLength={36} placeholder="Type a short label for the keychain" onKeyDown={(event) => { if (event.key === "Enter") addText(); }} /><button type="button" onClick={addText}><Type size={14} /> ADD TEXT</button></section>
      {selected && <section className="pacin-chain-selected-tools" aria-label="Selected element controls"><strong>SELECTED ELEMENT</strong><span>{selected.kind === "text" ? selected.text : STICKERS[selected.stickerId ?? 0]?.name} · drag on the print bed</span><button type="button" onClick={() => setPlaced((items) => items.filter((item) => item.id !== selected.id))}><Trash2 size={13} /> REMOVE</button></section>}
      <section className="pacin-chain-dial" aria-label="PacinChain production controls"><button type="button" className="pacin-chain-dial-title" onClick={() => setDialOpen(dialOpen ? null : "templates")}>[ ○ 4.0 PRODUCTION CONSOLE · TAP TO OPEN ○ ]</button><div className="pacin-chain-dial-wheel">{dialItems.map((item) => <button type="button" key={item.key} className={dialOpen === item.key ? "active" : ""} onClick={() => setDialOpen(item.key)}><span>{item.icon}</span><small>{item.label}</small></button>)}<div className="pacin-chain-dial-center"><strong>{template.shape}</strong><small>{placed.length} ITEMS</small></div></div></section>
      {dialOpen === "templates" && <section className="pacin-chain-choice-grid" aria-label="Keychain templates">{TEMPLATES.map((item) => <button type="button" key={item.id} className={template.id === item.id ? "active" : ""} onClick={() => setTemplate(item)}><b style={{ color: item.base === "#06120A" ? "#86EFAC" : color }}>{item.shape}</b><span>{item.name}</span><small>{item.material} · {item.temperature}° · {item.desc}</small></button>)}</section>}
      {dialOpen === "rings" && <section className="pacin-chain-choice-grid" aria-label="Ring and chain options">{RINGS.map((item) => <button type="button" key={item.id} className={ring.id === item.id ? "active" : ""} onClick={() => setRing(item)}><b style={{ color: item.col }}>{item.icon}</b><span>{item.name}</span><small>{item.type.toUpperCase()}</small></button>)}</section>}
      {dialOpen === "stickers" && <section className="pacin-chain-choice-grid" aria-label="Sticker options">{STICKERS.map((item) => <button type="button" key={item.id} className={activeSticker.id === item.id ? "active" : ""} onClick={() => setActiveSticker(item)}><b>{item.icon}</b><span>{item.name}</span><small>{item.cat.toUpperCase()}</small></button>)}</section>}
      {dialOpen === "colors" && <section className="pacin-chain-swatch-panel" aria-label="Color options">{COLORS.map((item) => <button type="button" key={item} className={color === item ? "active" : ""} onClick={() => setColor(item)} style={{ backgroundColor: item }} aria-label={`Use color ${item}`} />)}<label className="pacin-chain-custom-color">CUSTOM<input type="color" value={customColor} onChange={(event) => applyCustomColor(event.target.value)} /></label></section>}
      {dialOpen === "textures" && <section className="pacin-chain-pill-grid" aria-label="Texture options">{TEXTURES.map((item) => <button type="button" key={item} className={texture === item ? "active" : ""} onClick={() => setTexture(item)}><Circle size={13} /> {item}</button>)}</section>}
      {dialOpen === "fonts" && <section className="pacin-chain-pill-grid" aria-label="Font options">{FONTS.map((item) => <button type="button" key={item} className={font === item ? "active" : ""} onClick={() => setFont(item)}><Type size={13} /> {item}</button>)}</section>}
      {dialOpen === "effects" && <section className="pacin-chain-pill-grid" aria-label="Effect options">{EFFECTS.map((item) => <button type="button" key={item} className={effect === item ? "active" : ""} onClick={() => setEffect(item)}><Sparkles size={13} /> {item}</button>)}</section>}
      {dialOpen === "sizer" && <section className="pacin-chain-size-panel" aria-label="Keychain size options"><Ruler size={16} /><strong>KEYCHAIN SIZER</strong><span>Choose the physical scale for the print-bed preview.</span><div>{SIZES.map((item) => <button type="button" key={item} className={sizeMode === item ? "active" : ""} onClick={() => setSizeMode(item)}>{item}</button>)}</div></section>}
      <section className="pacin-chain-actions"><button type="button" onClick={addSticker}><Palette size={16} /> ADD {activeSticker.icon} {activeSticker.name.toUpperCase()}</button><button type="button" onClick={() => setPlaced((items) => items.map((item) => item.id === selectedId ? { ...item, effect, font, texture, color, animation } : item))} disabled={!selected}><Sparkles size={16} /> APPLY STYLE</button><button type="button" onClick={resetBed}><RotateCcw size={16} /> RESET BED</button><button type="button" onClick={() => void shareWhatsApp()}><Share2 size={16} /> SHARE VIA WHATSAPP</button></section>
      {shareMessage && <p className="pacin-chain-share-status" role="status">{shareMessage}</p>}
      <p className="pacin-chain-note">Production lab 4.0 · local-first text, drag, resize, sizer, and ring controls · no payment flow · every design stays on this device until you choose to share it.</p>
    </section>
  </main>;
}
