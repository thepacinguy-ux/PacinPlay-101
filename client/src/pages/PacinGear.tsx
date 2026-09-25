import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { ArrowLeft, BarChart3, Camera, Check, Download, LockKeyhole, Pencil, Plus, Search, ShieldCheck, Trash2, UnlockKeyhole, X } from "lucide-react";
import { Link } from "wouter";
import { PACINGEAR_LOGO } from "@/const";
import { useHaptics } from "@/contexts/HapticsContext";

type Gear = {
  id: string; name: string; category: string; owner: string; brand: string; model: string; serial: string;
  qty: number; cost: number; value: number; condition: string; location: string; tags: string; notes: string;
  photos: string[]; sticky?: string; created: string; updated: string;
};

type Draft = Omit<Gear, "id" | "created" | "updated">;
const DATA_KEY = "pacingear_v3";
const LOC_KEY = "pacingear_locs";
const USER_KEY = "pacingear_users";
const PIN_KEY = "pacingear_pin";
const DEFAULT_LOCS = ["Shed", "Garage", "Lab", "Main Floor", "Studio", "Pelican Case 1", "Backpack", "Office Closet", "Storage Unit", "Truck"];
const DEFAULT_USERS = ["Me", "Studio A", "Partner", "Kid 1", "Shared"];
const CATEGORIES = ["Photography", "Lens", "Lighting", "Video", "Audio / Music", "Sports / Fitness", "Tools / Workshop", "Other Hobby"];
const CONDITIONS = ["New", "Like New", "Excellent", "Good", "Fair", "Needs Repair"];
const emptyDraft = (location = DEFAULT_LOCS[0], owner = DEFAULT_USERS[0]): Draft => ({ name: "", category: CATEGORIES[0], owner, brand: "", model: "", serial: "", qty: 1, cost: 0, value: 0, condition: "", location, tags: "", notes: "", photos: [], sticky: "" });

export const loadPacinGear = (storage: Pick<Storage, "getItem"> | undefined): Gear[] => {
  try { const parsed = JSON.parse(storage?.getItem(DATA_KEY) ?? "[]"); return Array.isArray(parsed) ? parsed : []; } catch { return []; }
};
export const gearTotalValue = (items: Gear[]) => items.reduce((sum, item) => sum + (Number(item.value) || 0) * (Number(item.qty) || 1), 0);
export const duplicateGearCount = (items: Gear[]) => { const counts = new Map<string, number>(); items.forEach(item => counts.set(`${item.name}|${item.model}`.toLowerCase(), (counts.get(`${item.name}|${item.model}`.toLowerCase()) ?? 0) + 1)); return Array.from(counts.values()).filter(count => count > 1).length; };

function readList(key: string, fallback: string[]) { try { const parsed = JSON.parse(localStorage.getItem(key) ?? "null"); return Array.isArray(parsed) && parsed.length ? parsed : fallback; } catch { return fallback; } }
function Field({ label, value, onChange, type = "text", placeholder }: { label: string; value: string | number; onChange: (value: string) => void; type?: string; placeholder?: string }) { return <label className="pacingear-field"><span>{label}</span><input type={type} value={value} placeholder={placeholder} onChange={event => onChange(event.target.value)} /></label>; }

export default function PacinGear() {
  const { vibrate } = useHaptics();
  const [items, setItems] = useState<Gear[]>(() => loadPacinGear(localStorage));
  const [locations, setLocations] = useState<string[]>(() => readList(LOC_KEY, DEFAULT_LOCS));
  const [users, setUsers] = useState<string[]>(() => readList(USER_KEY, DEFAULT_USERS));
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("all");
  const [owner, setOwner] = useState("all");
  const [filter, setFilter] = useState<"all" | "dup" | "mine">("all");
  const [formOpen, setFormOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [locked, setLocked] = useState(() => Boolean(localStorage.getItem(PIN_KEY)));
  const [pin, setPin] = useState("");
  const [draft, setDraft] = useState<Draft>(() => emptyDraft());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);

  useEffect(() => { localStorage.setItem(DATA_KEY, JSON.stringify(items)); }, [items]);
  useEffect(() => { localStorage.setItem(LOC_KEY, JSON.stringify(locations)); localStorage.setItem(USER_KEY, JSON.stringify(users)); }, [locations, users]);
  const visible = useMemo(() => {
    const needle = query.toLowerCase();
    let result = items.filter(item => !needle || `${item.name} ${item.model} ${item.serial} ${item.brand} ${item.location} ${item.owner} ${item.notes} ${item.tags} ${item.category}`.toLowerCase().includes(needle));
    if (location !== "all") result = result.filter(item => item.location === location);
    if (owner !== "all") result = result.filter(item => item.owner === owner);
    if (filter === "mine") result = result.filter(item => item.owner === users[0]);
    if (filter === "dup") { const counts = new Map<string, number>(); items.forEach(item => counts.set(`${item.name}|${item.model}`.toLowerCase(), (counts.get(`${item.name}|${item.model}`.toLowerCase()) ?? 0) + 1)); result = result.filter(item => (counts.get(`${item.name}|${item.model}`.toLowerCase()) ?? 0) > 1); }
    return result.sort((a, b) => b.updated.localeCompare(a.updated));
  }, [items, query, location, owner, filter, users]);
  const totalValue = gearTotalValue(items);
  const topLocation = Object.entries(items.reduce<Record<string, number>>((acc, item) => { acc[item.location] = (acc[item.location] ?? 0) + 1; return acc; }, {})).sort((a, b) => b[1] - a[1])[0];
  const topOwner = Object.entries(items.reduce<Record<string, number>>((acc, item) => { acc[item.owner] = (acc[item.owner] ?? 0) + 1; return acc; }, {})).sort((a, b) => b[1] - a[1])[0];
  const update = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft(current => ({ ...current, [key]: value }));
  const openAdd = () => { setEditingId(null); setPhotos([]); setDraft(emptyDraft(locations[0], users[0])); setFormOpen(true); vibrate("progress"); };
  const openEdit = (item: Gear) => { setEditingId(item.id); setPhotos(item.photos); setDraft({ ...item }); setFormOpen(true); vibrate("tap"); };
  const save = () => {
    if (!draft.name.trim() || !draft.model.trim()) { setNotice("Name and model are required."); vibrate("error"); return; }
    const now = new Date().toISOString();
    const next: Gear = { ...draft, id: editingId ?? `gear_${Date.now().toString(36)}`, name: draft.name.trim(), model: draft.model.trim(), qty: Number(draft.qty) || 1, cost: Number(draft.cost) || 0, value: Number(draft.value) || 0, photos, created: editingId ? items.find(item => item.id === editingId)?.created ?? now : now, updated: now };
    setItems(current => editingId ? current.map(item => item.id === editingId ? next : item) : [next, ...current]); setFormOpen(false); setNotice("Saved to local vault."); vibrate("complete");
  };
  const remove = (id: string) => { if (!window.confirm("Delete this gear record from the local vault?")) return; setItems(current => current.filter(item => item.id !== id)); vibrate("error"); };
  const importPhotos = (files: FileList | null) => { if (!files) return; Array.from(files).slice(0, 6 - photos.length).forEach(file => { const reader = new FileReader(); reader.onload = event => setPhotos(current => [...current, String(event.target?.result ?? "")]); reader.readAsDataURL(file); }); };
  const startDraw = (event: ReactPointerEvent<HTMLCanvasElement>) => { const canvas = canvasRef.current; const ctx = canvas?.getContext("2d"); if (!canvas || !ctx) return; const rect = canvas.getBoundingClientRect(); ctx.strokeStyle = "#FF6A00"; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(event.clientX - rect.left, event.clientY - rect.top); event.currentTarget.setPointerCapture(event.pointerId); drawing.current = true; };
  const draw = (event: ReactPointerEvent<HTMLCanvasElement>) => { if (!drawing.current) return; const canvas = canvasRef.current; const ctx = canvas?.getContext("2d"); if (!canvas || !ctx) return; const rect = canvas.getBoundingClientRect(); ctx.lineTo(event.clientX - rect.left, event.clientY - rect.top); ctx.stroke(); };
  const endDraw = () => { drawing.current = false; if (canvasRef.current) update("sticky", canvasRef.current.toDataURL()); };
  const unlock = () => { if (pin === localStorage.getItem(PIN_KEY)) { setLocked(false); setPin(""); vibrate("complete"); } else { setNotice("Invalid PIN."); vibrate("error"); } };
  const togglePin = () => { if (localStorage.getItem(PIN_KEY)) { localStorage.removeItem(PIN_KEY); setLocked(false); setNotice("PIN removed."); } else if (pin.length >= 4) { localStorage.setItem(PIN_KEY, pin); setPin(""); setNotice("PIN enabled."); } else setNotice("Enter at least 4 digits first."); };
  const exportCsv = () => { const header = "Name,Category,Owner,Brand,Model,Serial,Qty,Value,Location,Condition\n"; const body = items.map(item => [item.name, item.category, item.owner, item.brand, item.model, item.serial, item.qty, item.value, item.location, item.condition].map(value => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\n"); const blob = new Blob([header + body], { type: "text/csv" }); const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = "pacingear-vault.csv"; anchor.click(); URL.revokeObjectURL(url); vibrate("complete"); };

  if (locked) return <main className="pacingear-page"><section className="pacingear-lock"><img src={PACINGEAR_LOGO} alt="PacinGear" /><LockKeyhole size={40} /><h1>PIN LOCKED</h1><p>Equipment records stay local to this operator device.</p><input autoFocus type="password" inputMode="numeric" maxLength={8} value={pin} onChange={event => setPin(event.target.value)} onKeyDown={event => event.key === "Enter" && unlock()} placeholder="ENTER PIN" /><button className="pacingear-orange" onClick={unlock}><UnlockKeyhole size={16} /> Unlock Vault</button><button className="pacingear-quiet" onClick={() => { localStorage.removeItem(PIN_KEY); setLocked(false); }}>Remove PIN</button>{notice && <small>{notice}</small>}</section></main>;

  return <main className="pacingear-page"><section className="pacingear-shell">
    <header className="pacingear-header"><Link href="/"><button className="pacingear-icon" aria-label="Back to menu"><ArrowLeft size={18} /></button></Link><img src={PACINGEAR_LOGO} alt="PacinGear logo" /><div><h1>PacinGear <span>• OWNER VAULT</span></h1><p>TRACK WHO OWNS WHAT · LOCAL · PIN LOCKABLE</p></div><div className="pacingear-header-actions"><button className="pacingear-teal" onClick={() => setReportOpen(true)}><BarChart3 size={15} /> REPORTS</button><button className="pacingear-quiet" onClick={() => { setPin(""); togglePin(); }}><ShieldCheck size={15} /> PIN</button></div></header>
    {notice && <div className="pacingear-notice" role="status">{notice}</div>}
    <div className="pacingear-toolbar"><label className="pacingear-search"><Search size={17} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search name, owner, location, model, serial..." aria-label="Search gear" /></label><button className="pacingear-orange" onClick={openAdd}><Plus size={17} /> ADD</button><button className="pacingear-quiet" onClick={exportCsv}><Download size={16} /> CSV</button></div>
    <div className="pacingear-pills"><button className={location === "all" ? "active" : ""} onClick={() => setLocation("all")}>All Locations</button>{locations.map(value => <button className={location === value ? "active" : ""} key={value} onClick={() => setLocation(value)}>{value}</button>)}</div>
    <div className="pacingear-pills"><button className={owner === "all" ? "active" : ""} onClick={() => setOwner("all")}>All Owners</button>{users.map(value => <button className={owner === value ? "active" : ""} key={value} onClick={() => setOwner(value)}>{value}</button>)}</div>
    <div className="pacingear-stats"><div><span>ITEMS</span><b>{items.length}</b></div><div><span>VALUE</span><b>${totalValue.toFixed(0)}</b></div><div><span>TOP LOCATION</span><b>{topLocation?.[0] ?? "-"}</b></div><div><span>TOP OWNER</span><b>{topOwner?.[0] ?? "-"}</b></div><div><span>DUPLICATE SETS</span><b>{duplicateGearCount(items)}</b></div></div>
    <div className="pacingear-pills pacingear-filter"><button className={filter === "all" ? "active" : ""} onClick={() => setFilter("all")}>All <small>{items.length}</small></button><button className={filter === "dup" ? "active" : ""} onClick={() => setFilter("dup")}>⚠️ Duplicates</button><button className={filter === "mine" ? "active" : ""} onClick={() => setFilter("mine")}>👤 My Gear</button></div>
    <div className="pacingear-grid">{visible.map(item => <article className="pacingear-card" key={item.id}><div className="pacingear-card-top"><h2>{item.name}</h2><span>{item.location}</span></div><p className="pacingear-meta">👤 {item.owner} · {item.brand || "Unbranded"} · {item.model} · Qty {item.qty} · ${item.value || 0}</p>{item.photos[0] ? <img src={item.photos[0]} alt="" /> : <div className="pacingear-thumb">👻 {item.category}</div>}<p>{item.notes || "No notes recorded."}</p><div className="pacingear-card-actions"><button className="pacingear-teal" onClick={() => openEdit(item)}><Pencil size={14} /> Edit</button><button className="pacingear-quiet" onClick={() => remove(item.id)}><Trash2 size={14} /></button></div></article>)}{!visible.length && <div className="pacingear-empty">No gear matches this view. Add your first item to keep the inventory local.</div>}</div>
    {formOpen && <div className="pacingear-modal"><section className="pacingear-form"><div className="pacingear-form-head"><h2>{editingId ? "Edit Gear" : "Add Gear"}</h2><button className="pacingear-icon" onClick={() => setFormOpen(false)}><X size={18} /></button></div><div className="pacingear-form-grid"><Field label="Name *" value={draft.name} onChange={value => update("name", value)} placeholder="e.g. Sony A7IV" /><label className="pacingear-field"><span>Category</span><select value={draft.category} onChange={event => update("category", event.target.value)}>{CATEGORIES.map(value => <option key={value}>{value}</option>)}</select></label><label className="pacingear-field"><span>Owner</span><select value={draft.owner} onChange={event => update("owner", event.target.value)}>{users.map(value => <option key={value}>{value}</option>)}</select></label><Field label="Brand" value={draft.brand} onChange={value => update("brand", value)} /><Field label="Model *" value={draft.model} onChange={value => update("model", value)} /><Field label="Serial" value={draft.serial} onChange={value => update("serial", value)} /><Field label="Quantity" type="number" value={draft.qty} onChange={value => update("qty", Number(value))} /><Field label="Current value $" type="number" value={draft.value} onChange={value => update("value", Number(value))} /><label className="pacingear-field"><span>Condition</span><select value={draft.condition} onChange={event => update("condition", event.target.value)}><option value="">Choose condition</option>{CONDITIONS.map(value => <option key={value}>{value}</option>)}</select></label><label className="pacingear-field"><span>Location</span><select value={draft.location} onChange={event => update("location", event.target.value)}>{locations.map(value => <option key={value}>{value}</option>)}</select></label><Field label="Tags" value={draft.tags} onChange={value => update("tags", value)} placeholder="camera, shared, kit" /><Field label="Cost paid $" type="number" value={draft.cost} onChange={value => update("cost", Number(value))} /></div><label className="pacingear-field"><span>Notes</span><textarea value={draft.notes} onChange={event => update("notes", event.target.value)} placeholder="Who uses it, quirks, maintenance notes..." /></label><label className="pacingear-field"><span><Camera size={14} /> Local photos</span><input type="file" accept="image/*" multiple onChange={event => importPhotos(event.target.files)} /></label><div className="pacingear-photo-row">{photos.map((photo, index) => <div key={`${photo.slice(0, 12)}-${index}`}><img src={photo} alt="" /><button onClick={() => setPhotos(current => current.filter((_, photoIndex) => photoIndex !== index))}>×</button></div>)}</div><label className="pacingear-field"><span>Free-draw sticky note</span><canvas ref={canvasRef} width={900} height={260} onPointerDown={startDraw} onPointerMove={draw} onPointerUp={endDraw} onPointerCancel={endDraw} /></label><div className="pacingear-form-actions"><button className="pacingear-orange" onClick={save}><Check size={16} /> SAVE TO VAULT</button><button className="pacingear-quiet" onClick={() => setFormOpen(false)}>Cancel</button></div></section></div>}
    {reportOpen && <div className="pacingear-modal"><section className="pacingear-form pacingear-report"><div className="pacingear-form-head"><h2><BarChart3 size={20} /> Reports · Location & Owner</h2><button className="pacingear-icon" onClick={() => setReportOpen(false)}><X size={18} /></button></div><div className="pacingear-report-grid"><div><h3>By location</h3>{locations.map(value => <p key={value}><b>{value}</b><span>{items.filter(item => item.location === value).length} items · ${gearTotalValue(items.filter(item => item.location === value)).toFixed(0)}</span></p>)}</div><div><h3>By owner</h3>{users.map(value => <p key={value}><b>{value}</b><span>{items.filter(item => item.owner === value).length} items · ${gearTotalValue(items.filter(item => item.owner === value)).toFixed(0)}</span></p>)}</div></div><button className="pacingear-orange" onClick={() => window.print()}>Print / Save PDF</button></section></div>}
  </section></main>;
}
