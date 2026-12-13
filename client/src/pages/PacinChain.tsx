import { getBoundingClientRectSafe } from "@/lib/domMeasure";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { Circle, Download, Move, Palette, RotateCcw, Share2, Sparkles, Trash2, Type, Undo2 } from "lucide-react";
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

export const PACINCHAIN_VERSION = "5.1.0";
export const PACINCHAIN_TEMPLATE_COUNT = TEMPLATES.length;
export const PACINCHAIN_RING_COUNT = RINGS.length;
export const PACINCHAIN_STICKER_COUNT = STICKERS.length;
export const PACINCHAIN_COLOR_COUNT = COLORS.length;
export const PACINCHAIN_TEXTURE_COUNT = TEXTURES.length;
export const PACINCHAIN_FONT_COUNT = FONTS.length;
export const PACINCHAIN_EFFECT_COUNT = EFFECTS.length;
export const PACINCHAIN_ANIMATION_COUNT = ANIMATIONS.length;

function effectStyle(effect: string, color: string): CSSProperties {
  switch (effect) {
    case "GLOW": case "HALO": return { textShadow: `0 0 15px ${color}` };
    case "SHADOW": return { textShadow: "4px 4px 0 #000" };
    case "OUTLINE": return { WebkitTextStroke: `1px ${color}`, textShadow: "0 2px 0 #000" };
    case "NEON": return { textShadow: `0 0 4px #fff, 0 0 14px ${color}, 0 0 28px ${color}` };
    case "CHROME": return { filter: "contrast(1.5) brightness(1.25)" };
    case "FROST": return { opacity: 0.78, filter: "saturate(.7) brightness(1.3)" };
    case "EMBER": return { textShadow: `0 0 7px #FF8C00, 0 0 18px ${color}` };
    case "AURORA": return { textShadow: "0 0 12px #22C55E, 0 0 22px #00E5FF" };
    default: return {};
  }
}

function fontFamily(font: string): string {
  if (["SERIF", "EDITORIAL", "SLAB"].includes(font)) return "Georgia, serif";
  if (["HAND", "SCRIPT", "COMIC", "MARKER"].includes(font)) return "cursive";
  if (["ROUNDED", "SYSTEM", "LIGHT"].includes(font)) return "system-ui, sans-serif";
  return "ui-monospace, SFMono-Regular, Menlo, monospace";
}

function slug(value: string) {
  return value.toLowerCase().replaceAll(" ", "-");
}

export default function PacinChain() {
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
  const [keychainScale, setKeychainScale] = useState(1);
  const [ringScale, setRingScale] = useState(1);
  const [label, setLabel] = useState("");
  const [controlsOpen, setControlsOpen] = useState<Record<DialKey, boolean>>({ templates: true, rings: false, stickers: false, colors: false, textures: false, fonts: false, effects: false, sizer: false });
  const [animating, setAnimating] = useState(false);
  const [shareMessage, setShareMessage] = useState("");

  useEffect(() => {
    const move = (event: globalThis.PointerEvent) => {
      const drag = dragRef.current;
      const bed = bedRef.current;
      if (!drag || !bed) return;
      const bounds = getBoundingClientRectSafe(bed);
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
    const timer = window.setTimeout(() => setShareMessage(""), 3000);
    return () => window.clearTimeout(timer);
  }, [shareMessage]);

  const selected = placed.find((item) => item.id === selectedId);
  const totalWeight = ((12 + ringScale * 3 + placed.length * 0.9) * keychainScale).toFixed(1);
  const toggleControl = (key: DialKey) => setControlsOpen((current) => ({ ...current, [key]: !current[key] }));
  const addSticker = (sticker = activeSticker) => {
    const item: PlacedItem = { id: Date.now() + Math.round(Math.random() * 1000), kind: "sticker", stickerId: sticker.id, color, texture, animation, font, effect, x: 50, y: 50, size: 1 };
    setPlaced((current) => [...current, item]);
    setSelectedId(item.id);
  };
  const addCherry = () => { setActiveSticker(STICKERS[0]); addSticker(STICKERS[0]); };
  const addText = () => {
    const text = label.trim();
    if (!text) { setShareMessage("Type a label before adding text"); return; }
    const item: PlacedItem = { id: Date.now() + Math.round(Math.random() * 1000), kind: "text", text: text.slice(0, 36), color, texture, animation, font, effect, x: 50, y: 50, size: 1 };
    setPlaced((current) => [...current, item]);
    setSelectedId(item.id);
    setLabel("");
  };
  const resizeSelected = (delta: number) => setPlaced((items) => items.map((item) => item.id === selectedId ? { ...item, size: Math.max(0.45, Math.min(2.6, item.size + delta)) } : item));
  const resetBed = () => { setPlaced([]); setSelectedId(null); setAnimating(false); };
  const beginDrag = (event: ReactPointerEvent<HTMLSpanElement>, id: number) => {
    const item = placed.find((entry) => entry.id === id);
    if (!item) return;
    event.preventDefault();
    setSelectedId(id);
    dragRef.current = { id, startX: event.clientX, startY: event.clientY, originX: item.x, originY: item.y };
  };
  const applyCustomColor = (value: string) => { setCustomColor(value); setColor(value); };
  const applyStyle = (nextEffect = effect) => setPlaced((items) => items.map((item) => !selectedId || item.id === selectedId ? { ...item, effect: nextEffect, font, texture, color, animation } : item));
  const selectEffect = (nextEffect: string) => { setEffect(nextEffect); applyStyle(nextEffect); setAnimating(true); };
  const shareText = async () => {
    const stickerIcons = placed.filter((item) => item.kind === "sticker").map((item) => STICKERS.find((sticker) => sticker.id === item.stickerId)?.icon ?? "").join("");
    const textItems = placed.filter((item) => item.kind === "text").map((item) => item.text).filter(Boolean).join(" | ");
    const message = `🌿✿ PACINCHAIN 5.1 CREATION ✿🌿\nTemplate: ${template.name} ${template.shape}\nRing: ${ring.name} ${ring.icon}\nSize: ${sizeMode} · ${totalWeight}g\nStickers: ${stickerIcons || "none"}\nText: ${textItems || "none"}\nElements: ${placed.length}\nMade in PACINGUY BLOOM OS v5.1.0 🌱`;
    try {
      if (navigator.share) { await navigator.share({ title: "PacinChain creation", text: message }); setShareMessage("Share sheet ready"); }
      else if (navigator.clipboard) { await navigator.clipboard.writeText(message); setShareMessage("Creation copied — paste it into WhatsApp"); }
      else setShareMessage("Share is unavailable — creation remains local");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setShareMessage("Share was unavailable — creation remains local");
    }
  };
  const exportJpeg = async () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1000;
    canvas.height = 1000;
    const context = canvas.getContext("2d");
    if (!context) { setShareMessage("JPEG export is unavailable in this browser"); return; }
    context.fillStyle = template.base;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = "rgba(255,255,255,.08)";
    for (let i = 0; i <= canvas.width; i += 40) { context.beginPath(); context.moveTo(i, 0); context.lineTo(i, canvas.height); context.stroke(); context.beginPath(); context.moveTo(0, i); context.lineTo(canvas.width, i); context.stroke(); }
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.font = `${Math.round(76 * ringScale)}px ui-monospace`;
    context.fillStyle = ring.col;
    context.fillText(ring.icon, canvas.width / 2, 105);
    const sizeFactor = sizeMode === "MICRO" ? .72 : sizeMode === "POCKET" ? .86 : sizeMode === "LARGE" ? 1.12 : sizeMode === "DISPLAY" ? 1.28 : 1;
    const box = 290 * keychainScale * sizeFactor;
    context.strokeStyle = ring.col;
    context.lineWidth = 14;
    context.roundRect((canvas.width - box) / 2, (canvas.height - box) / 2, box, box, 55);
    context.stroke();
    context.font = `${Math.round(130 * sizeFactor)}px system-ui`;
    context.fillStyle = color;
    context.fillText(template.shape, canvas.width / 2, canvas.height / 2);
    for (const item of placed) {
      const sticker = STICKERS.find((entry) => entry.id === item.stickerId) ?? STICKERS[0];
      context.save();
      context.translate((item.x / 100) * canvas.width, (item.y / 100) * canvas.height);
      context.scale(item.size, item.size);
      context.fillStyle = item.color;
      context.font = `${item.kind === "text" ? 34 : 48}px ${fontFamily(item.font)}`;
      context.fillText(item.kind === "text" ? item.text ?? "" : sticker.icon, 0, 0);
      context.restore();
    }
    context.font = "700 20px ui-monospace";
    context.fillStyle = "rgba(232,255,232,.75)";
    context.fillText(`PACINCHAIN 5.1 · ${template.name} · ${ring.name} · ${totalWeight}g`, canvas.width / 2, 950);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
    if (!blob) { setShareMessage("JPEG export failed — your design remains local"); return; }
    const file = new File([blob], "pacinchain-5.1.jpg", { type: "image/jpeg" });
    try {
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ title: "PacinChain 5.1 creation", text: "My PacinChain 5.1 creation", files: [file] });
        setShareMessage("JPEG ready to share");
        return;
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = file.name;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setShareMessage("JPEG exported — share pacinchain-5.1.jpg to WhatsApp");
  };
  const controlHeader = (key: DialKey, icon: string, title: string, subtitle: string) => <button type="button" className="pacin-chain-control-header" onClick={() => toggleControl(key)} aria-expanded={controlsOpen[key]}><span>{controlsOpen[key] ? "▼" : "▶"} {icon} {title}</span><small>{controlsOpen[key] ? "HIDE" : "SHOW"} · {subtitle}</small></button>;

  return <main className="pacin-chain-page">
    <PacingOsHeader moduleKey="PacinChain" logoSrc={PACINCHAIN_LOGO} status="5.1 · one box · animated · JPEG export" onReset={resetBed} />
    <section className="pacin-chain-panel pacin-chain-one-box">
      <header className="pacin-chain-brand"><img src={PACINCHAIN_LOGO} alt="PacinPlay" /><div><strong>PACINCHAIN // KEYCHAIN BUILDER · PRODUCTION LAB 5.1</strong><span>🌿 BLOOM OS · ACTIONS ON TOP · COLLAPSIBLE CONTROLS · LOCAL-FIRST</span></div><button type="button" onClick={() => void exportJpeg()}><Download size={15} /> JPEG</button></header>
      <div className="pacin-chain-51-toolbar" aria-label="PacinChain 5.1 action buttons">
        <button type="button" className="pacin-chain-toolbar-green" onClick={addCherry}><Sparkles size={14} /> ADD CHERRY BLOOM</button>
        <button type="button" className="pacin-chain-toolbar-muted" onClick={() => applyStyle()} disabled={placed.length === 0}><Sparkles size={14} /> APPLY STYLE</button>
        <button type="button" className="pacin-chain-toolbar-blue" onClick={resetBed}><RotateCcw size={14} /> RESET BED</button>
        <button type="button" className="pacin-chain-toolbar-muted" onClick={() => void shareText()}><Share2 size={14} /> SHARE TEXT</button>
        <button type="button" className="pacin-chain-toolbar-orange" onClick={() => void exportJpeg()}><Download size={14} /> EXPORT JPEG</button>
      </div>
      <div className="pacin-chain-metrics"><span>MODULE 57</span><span>{TEMPLATES.length} TEMPLATES</span><span>{RINGS.length} RINGS</span><span>{STICKERS.length} STICKERS</span><span>{COLORS.length} COLORS</span><span>LOCAL-FIRST</span></div>
      <section className="pacin-chain-preview" aria-label="PacinChain 5.1 production preview">
        <div className="pacin-chain-console-top"><span>● PLAY AREA · SCROLLABLE BED · {template.name} · {ring.name} · {sizeMode} · {animating ? "ANIMATING" : "IDLE"}</span><i><b /><b /><b /></i></div>
        <div ref={bedRef} className="pacin-chain-bed pacin-chain-scroll-bed" style={{ backgroundColor: template.base }}>
          <span className="pacin-chain-ring" style={{ color: ring.col, transform: `scale(${ringScale})` }}>{ring.icon}</span>
          <div className={`pacin-chain-template ${animating ? "is-animating" : ""}`} style={{ borderColor: ring.col, backgroundColor: template.base, transform: `scale(${(sizeMode === "MICRO" ? .72 : sizeMode === "POCKET" ? .86 : sizeMode === "LARGE" ? 1.12 : sizeMode === "DISPLAY" ? 1.28 : 1) * keychainScale})` }}>
            <span className="pacin-chain-template-shape" style={{ color }}>{template.shape}</span>
            {placed.map((item) => {
              const sticker = STICKERS[item.stickerId ?? 0] ?? STICKERS[0];
              const content = item.kind === "text" ? item.text : sticker.icon;
              return <span key={item.id} className={`pacin-chain-placed ${selectedId === item.id ? "is-selected" : ""} ${animating ? `anim-${slug(item.animation)}` : ""}`} onPointerDown={(event) => beginDrag(event, item.id)} style={{ left: `${item.x}%`, top: `${item.y}%`, transform: `translate(-50%, -50%) scale(${item.size})`, color: item.color, fontFamily: fontFamily(item.font), ...effectStyle(item.effect, item.color) }} title={`${item.kind === "text" ? item.text : sticker.name} · ${item.texture}`}><b>{content}</b>{item.texture === "GLITTER" && <i>✨</i>}</span>;
            })}
          </div>
          <div className="pacin-chain-bed-grid">┈┈ PLAY AREA · DRAG ELEMENTS · SCROLLABLE BED ┈┈┈</div>
        </div>
        <div className="pacin-chain-bed-controls"><button type="button" onClick={resetBed}><Trash2 size={13} /> CLEAR</button><button type="button" onClick={() => { setPlaced((current) => current.slice(0, -1)); setSelectedId(null); }} disabled={placed.length === 0}><Undo2 size={13} /> UNDO</button>{selected && <button type="button" onClick={() => { setPlaced((items) => items.filter((item) => item.id !== selected.id)); setSelectedId(null); }}><Trash2 size={13} /> DELETE</button>}<button type="button" onClick={() => resizeSelected(-.1)} disabled={!selected}><Move size={13} /> SMALLER</button><button type="button" onClick={() => resizeSelected(.1)} disabled={!selected}><Move size={13} /> LARGER</button><span>{placed.length} ELEMENTS · {selected ? "SELECTED" : "TAP ITEM TO MOVE/SIZE"}</span></div>
      </section>
      <div className="pacin-chain-one-box-header">⬡ KEYCHAIN COMPONENTS · ONE BOX · COLLAPSIBLE CONTROLS</div>
      <section className="pacin-chain-collapsible-controls" aria-label="PacinChain 5.1 collapsible controls">
        <section className="pacin-chain-control-section">{controlHeader("sizer", "↔", `SIZER · KEYCHAIN ${Math.round(keychainScale * 100)}% · RING ${Math.round(ringScale * 100)}%`, "PLAY AREA VISIBLE")}{controlsOpen.sizer && <div className="pacin-chain-control-body"><div className="pacin-chain-slider-row"><button type="button" onClick={() => setKeychainScale((value) => Math.max(.5, value - .1))}>− KEY</button><div className="pacin-chain-track"><span style={{ width: `${((keychainScale - .5) / 1.7) * 100}%` }} /><b>{Math.round(keychainScale * 100)}%</b></div><button type="button" onClick={() => setKeychainScale((value) => Math.min(2.2, value + .1))}>+ KEY</button></div><div className="pacin-chain-slider-row"><button type="button" onClick={() => setRingScale((value) => Math.max(.5, value - .1))}>− RING</button><div className="pacin-chain-track is-cyan"><span style={{ width: `${((ringScale - .5) / 1.7) * 100}%` }} /><b>{Math.round(ringScale * 100)}%</b></div><button type="button" onClick={() => setRingScale((value) => Math.min(2.2, value + .1))}>+ RING</button></div></div>}</section>
        <section className="pacin-chain-control-section">{controlHeader("effects", "✨", `ANIMATE · ${animating ? "ON" : "OFF"} · ${effect}`, "APPLY CUSTOMIZATIONS")}{controlsOpen.effects && <div className="pacin-chain-control-body"><button type="button" className={`pacin-chain-animate-button ${animating ? "is-on" : ""}`} onClick={() => setAnimating((value) => !value)}>{animating ? "⏸ STOP ANIMATION" : "▶ ANIMATE · APPLY TO OBJECTS"}</button><div className="pacin-chain-pill-grid">{EFFECTS.map((item) => <button type="button" key={item} className={effect === item ? "active" : ""} onClick={() => selectEffect(item)}><Sparkles size={13} /> {item}</button>)}</div><div className="pacin-chain-pill-grid">{ANIMATIONS.map((item) => <button type="button" key={item} className={animation === item ? "active" : ""} onClick={() => { setAnimation(item); applyStyle(effect); setAnimating(true); }}>{item}</button>)}</div><p className="pacin-chain-hint">Choose an effect or animation to apply it to the selected item, or to all items when nothing is selected.</p></div>}</section>
        <section className="pacin-chain-control-section">{controlHeader("templates", "⬡", `40 TEMPLATES · ${template.name}`, "SHAPES")}{controlsOpen.templates && <div className="pacin-chain-control-body pacin-chain-choice-grid">{TEMPLATES.map((item) => <button type="button" key={item.id} className={template.id === item.id ? "active" : ""} onClick={() => setTemplate(item)}><b style={{ color: item.base === "#06120A" ? "#86EFAC" : color }}>{item.shape}</b><span>{item.name}</span><small>{item.material} · {item.temperature}° · {item.desc}</small></button>)}</div>}</section>
        <section className="pacin-chain-control-section">{controlHeader("rings", "○", `32 RINGS · ${ring.name}`, "KEY RING")}{controlsOpen.rings && <div className="pacin-chain-control-body pacin-chain-choice-grid">{RINGS.map((item) => <button type="button" key={item.id} className={ring.id === item.id ? "active" : ""} onClick={() => setRing(item)}><b style={{ color: item.col }}>{item.icon}</b><span>{item.name}</span><small>{item.type.toUpperCase()}</small></button>)}</div>}</section>
        <section className="pacin-chain-control-section">{controlHeader("stickers", "🌸", `52 DECORATIONS · ${activeSticker.name}`, "MOVE & SIZE ANYTHING")}{controlsOpen.stickers && <div className="pacin-chain-control-body pacin-chain-choice-grid">{STICKERS.map((item) => <button type="button" key={item.id} className={activeSticker.id === item.id ? "active" : ""} onClick={() => { setActiveSticker(item); addSticker(item); }}><b>{item.icon}</b><span>{item.name}</span><small>{item.cat.toUpperCase()} · TAP TO ADD</small></button>)}</div>}</section>
        <section className="pacin-chain-control-section">{controlHeader("colors", "🎨", `30 COLORS + CUSTOM · ${color}`, "PALETTE")}{controlsOpen.colors && <div className="pacin-chain-control-body"><div className="pacin-chain-swatch-panel">{COLORS.map((item) => <button type="button" key={item} className={color === item ? "active" : ""} onClick={() => { setColor(item); if (selectedId) setPlaced((items) => items.map((entry) => entry.id === selectedId ? { ...entry, color: item } : entry)); }} style={{ backgroundColor: item }} aria-label={`Use color ${item}`} />)}<label className="pacin-chain-custom-color">CUSTOM<input type="color" value={customColor} onChange={(event) => applyCustomColor(event.target.value)} /></label></div></div>}</section>
        <section className="pacin-chain-control-section">{controlHeader("textures", "◈", `25 TEXTURES · ${texture}`, "SURFACE")}{controlsOpen.textures && <div className="pacin-chain-control-body pacin-chain-pill-grid">{TEXTURES.map((item) => <button type="button" key={item} className={texture === item ? "active" : ""} onClick={() => { setTexture(item); applyStyle(effect); }}>{<Circle size={13} />} {item}</button>)}</div>}</section>
        <section className="pacin-chain-control-section">{controlHeader("fonts", "Aa", `25 FONTS · ${font}`, "TYPE")}{controlsOpen.fonts && <div className="pacin-chain-control-body pacin-chain-pill-grid">{FONTS.map((item) => <button type="button" key={item} className={font === item ? "active" : ""} onClick={() => { setFont(item); applyStyle(effect); }}><Type size={13} /> {item}</button>)}</div>}</section>
      </section>
      <section className="pacin-chain-text-tools pacin-chain-operator-section" aria-label="PacinChain operator text input"><div className="pacin-chain-tool-title"><Type size={14} /> T OPERATOR TEXT INPUT</div><input value={label} onChange={(event) => setLabel(event.target.value)} maxLength={36} placeholder="Type a short label for the keychain" onKeyDown={(event) => { if (event.key === "Enter") addText(); }} /><button type="button" className="pacin-chain-add-text" onClick={addText}><Type size={14} /> ADD TEXT</button></section>
      {selected && <section className="pacin-chain-selected-tools" aria-label="Selected element controls"><strong>SELECTED ELEMENT</strong><span>{selected.kind === "text" ? selected.text : STICKERS[selected.stickerId ?? 0]?.name} · drag on the print bed</span><button type="button" onClick={() => { setPlaced((items) => items.filter((item) => item.id !== selected.id)); setSelectedId(null); }}><Trash2 size={13} /> REMOVE</button></section>}
      {shareMessage && <p className="pacin-chain-share-status" role="status">{shareMessage}</p>}
      <p className="pacin-chain-note">Production lab 5.1 · actions stay on top, collapsible controls keep the play area visible, and local-first text, drag, resize, animation, sizer, and JPEG export remain inside one box.</p>
    </section>
  </main>;
}
