import React, { useEffect, useMemo, useState } from "react";

export type SidePaletteMode = "brush" | "eraser" | "rainbow";
export type SidePaletteProps = {
  colour: string;
  background: string;
  recent: string[];
  favourites: string[];
  brushSize: number;
  mode: SidePaletteMode;
  onChooseColour: (value: string) => void;
  onChooseBackground: (value: string) => void;
  onToggleFavourite: (value: string) => void;
  onBrushSize: (value: number) => void;
  onMode: (value: SidePaletteMode) => void;
  onEyedropper?: () => void;
};

type CustomColour = { value: string; name: string; opacity: number };

export const PACIN_DOODLE_SIDE_COLOURS = [
  ["Black", "#000000"], ["White", "#FFFFFF"], ["Grey", "#9E9E9E"], ["Dark Grey", "#616161"],
  ["Red", "#E53935"], ["Dark Red", "#B71C1C"], ["Orange", "#FF8A00"], ["Amber", "#FFC107"],
  ["Yellow", "#FFEB3B"], ["Lime", "#8BC34A"], ["Green", "#2E9E4F"], ["Dark Green", "#1B5E20"],
  ["Teal", "#00B8B0"], ["Cyan", "#00BCD4"], ["Light Blue", "#4FC3F7"], ["Blue", "#2196F3"],
  ["Dark Blue", "#0A1A3A"], ["Navy", "#1565C0"], ["Purple", "#7B61FF"], ["Pink", "#FF6FAE"],
  ["Hot Pink", "#EC407A"], ["Brown", "#8D6E63"], ["Peach", "#FFB6A3"], ["Cream", "#FFF3E0"],
  ["Gold", "#FFD700"], ["Silver", "#C0C0C0"],
] as const;

const CUSTOM_KEY = "pacinDoodle_custom_colours";
const FAV_KEY = "pacinPlay_doodle_favourites";
const RECENT_KEY = "pacinPlay_doodle_recent";
const SIZE_KEY = "pacinDoodle_side_brush_size";
const HIDE_KEY = "pacinDoodle_palette_hidden";
const modeName = (value: string) => PACIN_DOODLE_SIDE_COLOURS.find(([, hex]) => hex === value)?.[0] ?? `Custom ${value}`;

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try { const parsed = JSON.parse(localStorage.getItem(key) || "null"); return parsed === null ? fallback : parsed as T; } catch { return fallback; }
}

export default function PacinDoodleSidePalette(props: SidePaletteProps) {
  const [custom, setCustom] = useState<CustomColour[]>(() => readJson<CustomColour[]>(CUSTOM_KEY, []));
  const [hidden, setHidden] = useState(() => readJson<boolean>(HIDE_KEY, false));
  const [customOpen, setCustomOpen] = useState(false);
  const [hex, setHex] = useState("#FFB6A3");
  const [name, setName] = useState("Ry’s Peach");
  const [opacity, setOpacity] = useState(100);
  const [backgroundMode, setBackgroundMode] = useState(false);
  const [rainbow, setRainbow] = useState(false);

  useEffect(() => { localStorage.setItem(CUSTOM_KEY, JSON.stringify(custom.slice(0, 30))); }, [custom]);
  useEffect(() => { localStorage.setItem(HIDE_KEY, JSON.stringify(hidden)); }, [hidden]);
  useEffect(() => { localStorage.setItem(SIZE_KEY, String(props.brushSize)); }, [props.brushSize]);

  const all = useMemo(() => [...PACIN_DOODLE_SIDE_COLOURS.map(([label, value]) => ({ label, value })), ...custom.map(item => ({ label: item.name, value: item.value }))], [custom]);
  const favourites = props.favourites.map(value => all.find(item => item.value === value)).filter(Boolean) as { label: string; value: string }[];
  const recents = props.recent.map(value => all.find(item => item.value === value)).filter(Boolean) as { label: string; value: string }[];
  const currentName = props.mode === "eraser" ? "Eraser" : props.mode === "rainbow" ? "Rainbow" : modeName(props.colour);

  const pick = (value: string) => {
    if (backgroundMode) props.onChooseBackground(value);
    else props.onChooseColour(value);
    setBackgroundMode(false);
    setRainbow(false);
    props.onMode("brush");
  };
  const pickBackground = (value: string) => { setBackgroundMode(true); props.onChooseBackground(value); };
  const saveCustom = () => {
    const normalized = hex.trim().toUpperCase();
    if (!/^#[0-9A-F]{6}$/.test(normalized)) return;
    const item = { value: normalized, name: name.trim() || `Custom ${normalized}`, opacity };
    setCustom(current => [item, ...current.filter(entry => entry.value !== normalized)].slice(0, 30));
    props.onChooseColour(normalized);
    setCustomOpen(false);
  };
  const removeCustom = (value: string) => setCustom(current => current.filter(item => item.value !== value));

  if (hidden) return <button className="pacin-doodle-show-palette" type="button" onClick={() => setHidden(false)}>🎨 Show Palette</button>;

  const Swatch = ({ item, background = false }: { item: { label: string; value: string }; background?: boolean }) => {
    const active = background ? props.background === item.value : props.colour === item.value;
    return <button type="button" className={`pacin-doodle-side-swatch${active ? " is-active" : ""}`} title={`${item.label} ${item.value}`} aria-label={`${item.label} ${item.value}`} onClick={() => background ? pickBackground(item.value) : pick(item.value)} onDoubleClick={() => !background && props.onToggleFavourite(item.value)}>
      <i style={{ background: item.value }} />{active && <b>✓</b>}<small>{item.label}</small>{props.favourites.includes(item.value) && <em>★</em>}
      {!background && custom.some(entry => entry.value === item.value) && <span className="pacin-doodle-custom-delete" onClick={(event) => { event.stopPropagation(); removeCustom(item.value); }}>×</span>}
    </button>;
  };

  return <aside className="pacin-doodle-side-palette" aria-label="PacinDoodle Colours">
    <header><strong>🎨 Colours</strong><button type="button" onClick={() => setHidden(true)} aria-label="Hide palette">×</button></header>
    <section className="pacin-doodle-side-current"><i style={{ background: props.mode === "eraser" ? "#fff" : props.colour }} /><b>{currentName}</b><small>{props.mode === "eraser" ? "Remembered brush colour" : `${props.colour} · ${opacity}%`}</small></section>
    {favourites.length > 0 && <section className="pacin-doodle-side-section"><label>★ Favourites</label><div className="pacin-doodle-side-grid">{favourites.map(item => <Swatch key={`fav-${item.value}`} item={item} />)}</div></section>}
    {recents.length > 0 && <section className="pacin-doodle-side-section"><label>Recent <button type="button" onClick={() => { localStorage.removeItem(RECENT_KEY); }}>Clear</button></label><div className="pacin-doodle-side-grid">{recents.slice(0, 6).map(item => <Swatch key={`recent-${item.value}`} item={item} />)}</div></section>}
    {custom.length > 0 && <section className="pacin-doodle-side-section"><label>My Custom Colours</label><div className="pacin-doodle-side-grid">{custom.map(item => <Swatch key={`custom-${item.value}`} item={{ label: item.name, value: item.value }} />)}</div></section>}
    <section className="pacin-doodle-side-section"><label>Default Palette · 28</label><div className="pacin-doodle-side-grid">{all.slice(0, 26).map(item => <Swatch key={item.value} item={item} />)}<button type="button" className={`pacin-doodle-side-special${props.mode === "rainbow" ? " is-active" : ""}`} onClick={() => { setRainbow(value => !value); props.onMode(props.mode === "rainbow" ? "brush" : "rainbow"); }}><i className="pacin-doodle-rainbow-swatch">🌈</i><small>Rainbow</small></button><button type="button" className={`pacin-doodle-side-special${props.mode === "eraser" ? " is-active" : ""}`} onClick={() => props.onMode("eraser")}><i className="pacin-doodle-eraser-swatch">╱</i><small>Eraser</small></button></div></section>
    <section className="pacin-doodle-side-size"><label>Brush Size <b>{props.brushSize}px</b></label><input type="range" min="1" max="60" value={props.brushSize} onChange={event => props.onBrushSize(Number(event.target.value))} /><i style={{ width: Math.min(48, Math.max(5, props.brushSize)), height: Math.min(48, Math.max(5, props.brushSize)), background: props.colour }} /></section>
    <section className="pacin-doodle-side-background"><label>Canvas Background</label><div><Swatch item={{ label: "White", value: "#FFFFFF" }} background /><Swatch item={{ label: "Navy", value: "#0A1A3A" }} background /><input type="color" value={props.background} onChange={event => pickBackground(event.target.value)} aria-label="Canvas background colour" /></div></section>
    <button type="button" className="pacin-doodle-add-custom" onClick={() => setCustomOpen(value => !value)}>➕ Add Custom Colour</button>
    {customOpen && <section className="pacin-doodle-custom-editor"><h3>Custom Colour</h3><div className="pacin-doodle-colour-wheel" style={{ background: `conic-gradient(red, yellow, lime, cyan, blue, magenta, red)` }}><i style={{ background: hex }} /></div><input type="color" value={/^#[0-9A-Fa-f]{6}$/.test(hex) ? hex : "#FFB6A3"} onChange={event => setHex(event.target.value.toUpperCase())} aria-label="Colour wheel" /><label>Hex<input value={hex} onChange={event => setHex(event.target.value.toUpperCase())} /></label><label>Name<input value={name} onChange={event => setName(event.target.value)} placeholder="Ry’s Peach" /></label><label>Opacity <b>{opacity}%</b><input type="range" min="0" max="100" value={opacity} onChange={event => setOpacity(Number(event.target.value))} /></label><div className="pacin-doodle-custom-preview" style={{ background: hex }}>Brush Preview</div><button type="button" className="pacin-doodle-custom-save" onClick={saveCustom}>💾 Save Custom Colour</button><button type="button" className="pacin-doodle-custom-test" onClick={() => props.onChooseColour(hex)}>Test on Canvas</button><button type="button" className="pacin-doodle-custom-cancel" onClick={() => setCustomOpen(false)}>Cancel</button></section>}
    <button type="button" className="pacin-doodle-eyedropper" onClick={props.onEyedropper}>🎯 Pick from Drawing</button>
  </aside>;
}
