import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { ArrowLeft, BarChart3, Camera, Check, Download, Eraser, LockKeyhole, Maximize2, Minimize2, Pencil, Plus, Redo2, Search, ShieldCheck, Trash2, Undo2, UnlockKeyhole, X } from "lucide-react";
import { Link } from "wouter";
import { PACINGEAR_LOGO } from "@/const";
import { useHaptics } from "@/contexts/HapticsContext";

type Gear = {
  id: string; name: string; category: string; owner: string; brand: string; model: string; serial: string;
  qty: number; cost: number; value: number; condition: string; status: string; purchaseDate: string; warrantyDate: string; weight: string; location: string; tags: string; notes: string;
  photos: string[]; sticky?: string; created: string; updated: string;
};

type Draft = Omit<Gear, "id" | "created" | "updated">;
type ListKey = "locations" | "users" | "categories" | "conditions" | "statuses";
const DATA_KEY = "pacingear_v6";
const LEGACY_DATA_KEY = "pacingear_v5";
const OLDER_DATA_KEY = "pacingear_v4";
const LOC_KEY = "pacingear_locs";
const USER_KEY = "pacingear_users";
const CAT_KEY = "pacingear_categories";
const CONDITION_KEY = "pacingear_conditions";
const STATUS_KEY = "pacingear_statuses";
const LIST_IMAGES_KEY = "pacingear_list_images";
const LISTS_V6_KEY = "pacingear_lists_v6";
const LIST_TITLES_KEY = "pacingear_list_titles";
const PIN_KEY = "pacingear_pin";
const PHOTO_MAX = 4;
const PHOTO_MAX_WIDTH = 400;
const PHOTO_QUALITY = 0.6;
const STICKY_HISTORY_LIMIT = 20;
const STICKY_NOTE_LABEL = "Free-draw sticky note";
const DEFAULT_LOCS = ["Shed", "Garage", "Lab", "Main Floor", "Studio", "Pelican Case 1", "Backpack", "Office Closet", "Storage Unit", "Truck"];
const DEFAULT_USERS = ["Me", "Studio A", "Partner", "Kid 1", "Shared"];
const DEFAULT_CATEGORIES = ["Photography", "Lens", "Lighting", "Video", "Audio / Music", "Sports / Fitness", "Tools / Workshop", "Collectibles", "Drone", "Computer Gear", "Other Hobby"];
const DEFAULT_CONDITIONS = ["New", "Like New", "Excellent", "Good", "Fair", "Needs Repair", "For Parts"];
const DEFAULT_STATUSES = ["In Use", "Stored", "Loaned Out", "In Repair", "Sold", "Archived"];
const DEFAULT_LIST_TITLES: Record<ListKey, string> = { locations: "Storage Location", users: "Owner / Uses Most", categories: "Category", conditions: "Condition", statuses: "Status" };
const emptyDraft = (location = DEFAULT_LOCS[0], owner = DEFAULT_USERS[0], categories = DEFAULT_CATEGORIES): Draft => ({ name: "", category: categories[0], owner, brand: "", model: "", serial: "", qty: 1, cost: 0, value: 0, condition: "", status: "Stored", purchaseDate: "", warrantyDate: "", weight: "", location, tags: "", notes: "", photos: [], sticky: "" });

export const loadPacinGear = (storage: Pick<Storage, "getItem"> | undefined): Gear[] => {
  try {
    const raw = storage?.getItem(DATA_KEY) ?? storage?.getItem(LEGACY_DATA_KEY) ?? storage?.getItem(OLDER_DATA_KEY) ?? "[]";
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch { return []; }
};
export const gearTotalValue = (items: Gear[]) => items.reduce((sum, item) => sum + (Number(item.value) || 0) * (Number(item.qty) || 1), 0);
export const duplicateGearCount = (items: Gear[]) => { const counts = new Map<string, number>(); items.forEach(item => counts.set(`${item.name}|${item.model}`.toLowerCase(), (counts.get(`${item.name}|${item.model}`.toLowerCase()) ?? 0) + 1)); return Array.from(counts.values()).filter(count => count > 1).length; };

export const parsePacinGearList = (value: string, fallback: string[]) => {
  const parsed = value.split(",").map(item => item.trim()).filter(Boolean).filter((item, index, list) => list.findIndex(candidate => candidate.toLowerCase() === item.toLowerCase()) === index);
  return parsed.length ? parsed : fallback;
};

const readDataUrl = (dataUrl: string) => new Promise<string>((resolve, reject) => {
  const image = new Image();
  image.onload = () => {
    const ratio = image.width ? Math.min(1, PHOTO_MAX_WIDTH / image.width) : 1;
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * ratio));
    canvas.height = Math.max(1, Math.round(image.height * ratio));
    const context = canvas.getContext("2d");
    if (!context) { reject(new Error("Canvas unavailable")); return; }
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    resolve(canvas.toDataURL("image/jpeg", PHOTO_QUALITY));
  };
  image.onerror = () => reject(new Error("Image could not be decoded"));
  image.src = dataUrl;
});

const compressPhoto = (file: File) => new Promise<string>((resolve, reject) => {
  const url = URL.createObjectURL(file);
  const image = new Image();
  image.onload = () => {
    const ratio = image.width ? Math.min(1, PHOTO_MAX_WIDTH / image.width) : 1;
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * ratio));
    canvas.height = Math.max(1, Math.round(image.height * ratio));
    const context = canvas.getContext("2d");
    URL.revokeObjectURL(url);
    if (!context) { reject(new Error("Canvas unavailable")); return; }
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    resolve(canvas.toDataURL("image/jpeg", PHOTO_QUALITY));
  };
  image.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Image could not be decoded")); };
  image.src = url;
});

const safePersist = (key: string, value: unknown) => {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch { return false; }
};

function readList(key: string, fallback: string[]) { try { const parsed = JSON.parse(localStorage.getItem(key) ?? "null"); return Array.isArray(parsed) && parsed.length ? parsed : fallback; } catch { return fallback; } }
function readListImages(): Record<string, Record<string, string>> { try { const parsed = JSON.parse(localStorage.getItem(LIST_IMAGES_KEY) ?? "{}"); return parsed && typeof parsed === "object" ? parsed : {}; } catch { return {}; } }
function readListTitles(): Record<ListKey, string> { try { const parsed = JSON.parse(localStorage.getItem(LIST_TITLES_KEY) ?? "null"); return { ...DEFAULT_LIST_TITLES, ...(parsed && typeof parsed === "object" ? parsed : {}) }; } catch { return { ...DEFAULT_LIST_TITLES }; } }
function Field({ label, value, onChange, type = "text", placeholder }: { label: string; value: string | number; onChange: (value: string) => void; type?: string; placeholder?: string }) { return <label className="pacingear-field"><span>{label}</span><input type={type} value={value} placeholder={placeholder} onChange={event => onChange(event.target.value)} /></label>; }

export default function PacinGear() {
  const { vibrate } = useHaptics();
  const [items, setItems] = useState<Gear[]>(() => loadPacinGear(localStorage));
  const [locations, setLocations] = useState<string[]>(() => readList(LOC_KEY, DEFAULT_LOCS));
  const [users, setUsers] = useState<string[]>(() => readList(USER_KEY, DEFAULT_USERS));
  const [categories, setCategories] = useState<string[]>(() => readList(CAT_KEY, DEFAULT_CATEGORIES));
  const [conditions, setConditions] = useState<string[]>(() => readList(CONDITION_KEY, DEFAULT_CONDITIONS));
  const [statuses, setStatuses] = useState<string[]>(() => readList(STATUS_KEY, DEFAULT_STATUSES));
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("all");
  const [owner, setOwner] = useState("all");
  const [category, setCategory] = useState("all");
  const [condition, setCondition] = useState("all");
  const [status, setStatus] = useState("all");
  const [filter, setFilter] = useState<"all" | "dup" | "mine">("all");
  const [formOpen, setFormOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [managerTab, setManagerTab] = useState<ListKey>("categories");
  const [newListValue, setNewListValue] = useState("");
  const [listImages, setListImages] = useState<Record<string, Record<string, string>>>(() => readListImages());
  const [listTitles, setListTitles] = useState<Record<ListKey, string>>(() => readListTitles());
  const [listImage, setListImage] = useState("");
  const [categoryManagerOpen, setCategoryManagerOpen] = useState(false);
  const [newCategory, setNewCategory] = useState("");
  const [reportTab, setReportTab] = useState<"location" | "owner" | "category" | "overview">("location");
  const [menuValues, setMenuValues] = useState({ locations: "", users: "", categories: "", conditions: "", statuses: "" });
  const [locked, setLocked] = useState(() => Boolean(localStorage.getItem(PIN_KEY)));
  const [pin, setPin] = useState("");
  const [draft, setDraft] = useState<Draft>(() => emptyDraft());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [stickyTool, setStickyTool] = useState<"pen" | "eraser">("pen");
  const [stickyColor, setStickyColor] = useState("#FF6A00");
  const [stickyThickness, setStickyThickness] = useState(4);
  const [stickyFullscreen, setStickyFullscreen] = useState(false);
  const [stickyHistory, setStickyHistory] = useState<string[]>([]);
  const [stickyRedo, setStickyRedo] = useState<string[]>([]);
  const [storageInfo, setStorageInfo] = useState("");

  useEffect(() => {
    const saved = safePersist(DATA_KEY, items);
    if (!saved) setNotice("Vault storage is full. Remove an old photo or sticky note before saving more.");
  }, [items]);
  useEffect(() => {
    safePersist(LOC_KEY, locations); safePersist(USER_KEY, users); safePersist(CAT_KEY, categories); safePersist(CONDITION_KEY, conditions); safePersist(STATUS_KEY, statuses); safePersist(LIST_IMAGES_KEY, listImages); safePersist(LIST_TITLES_KEY, listTitles); safePersist(LISTS_V6_KEY, { locations, users, categories, conditions, statuses, titles: listTitles, images: listImages });
  }, [locations, users, categories, conditions, statuses, listImages, listTitles]);
  useEffect(() => {
    const legacyItems = items.filter(item => item.photos.some(photo => photo.startsWith("data:image/") && photo.length > 220_000));
    if (!legacyItems.length) return;
    let cancelled = false;
    Promise.all(items.map(async item => ({ ...item, photos: await Promise.all(item.photos.slice(0, PHOTO_MAX).map(async photo => photo.length > 220_000 ? (await readDataUrl(photo).catch(() => "")) : photo)) }))).then(next => {
      if (!cancelled) setItems(next.map(item => ({ ...item, photos: item.photos.filter(Boolean).slice(0, PHOTO_MAX) })));
    });
    return () => { cancelled = true; };
  }, []);
  useEffect(() => {
    const bytes = items.reduce((total, item) => total + item.photos.reduce((sum, photo) => sum + photo.length, 0) + (item.sticky?.length ?? 0), 0);
    setStorageInfo(`${Math.max(1, Math.round(bytes / 1024))} KB local media · max ${PHOTO_MAX} photos · ${PHOTO_MAX_WIDTH}px JPEG`);
  }, [items, photos]);
  const visible = useMemo(() => {
    const needle = query.toLowerCase();
    let result = items.filter(item => !needle || `${item.name} ${item.model} ${item.serial} ${item.brand} ${item.location} ${item.owner} ${item.notes} ${item.tags} ${item.category}`.toLowerCase().includes(needle));
    if (location !== "all") result = result.filter(item => item.location === location);
    if (owner !== "all") result = result.filter(item => item.owner === owner);
    if (category !== "all") result = result.filter(item => item.category === category);
    if (condition !== "all") result = result.filter(item => item.condition === condition);
    if (status !== "all") result = result.filter(item => item.status === status);
    if (filter === "mine") result = result.filter(item => item.owner === users[0]);
    if (filter === "dup") { const counts = new Map<string, number>(); items.forEach(item => counts.set(`${item.name}|${item.model}`.toLowerCase(), (counts.get(`${item.name}|${item.model}`.toLowerCase()) ?? 0) + 1)); result = result.filter(item => (counts.get(`${item.name}|${item.model}`.toLowerCase()) ?? 0) > 1); }
    return result.sort((a, b) => b.updated.localeCompare(a.updated));
  }, [items, query, location, owner, category, condition, status, filter, users]);
  const totalValue = gearTotalValue(items);
  const topLocation = Object.entries(items.reduce<Record<string, number>>((acc, item) => { acc[item.location] = (acc[item.location] ?? 0) + 1; return acc; }, {})).sort((a, b) => b[1] - a[1])[0];
  const topOwner = Object.entries(items.reduce<Record<string, number>>((acc, item) => { acc[item.owner] = (acc[item.owner] ?? 0) + 1; return acc; }, {})).sort((a, b) => b[1] - a[1])[0];
  const renderFilterRow = (key: ListKey, selected: string, setter: (value: string) => void, values: string[]) => <div className="pacingear-pills" aria-label={`${listTitles[key]} filters`}><span className="pacingear-filter-label">{listTitles[key]}:</span><button className={selected === "all" ? "active" : ""} onClick={() => setter("all")}>All</button>{values.map(value => <button className={selected === value ? "active" : ""} key={value} onClick={() => setter(value)}>{listImages[key]?.[value] && <img className="pacingear-filter-image" src={listImages[key][value]} alt="PacinGuy Productions- PcinGame Universe" />}{value}</button>)}</div>;
  const update = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft(current => ({ ...current, [key]: value }));
  const openAdd = () => { setEditingId(null); setPhotos([]); setDraft(emptyDraft(locations[0], users[0], categories)); setStickyHistory([]); setStickyRedo([]); setFormOpen(true); vibrate("progress"); };
  const openEdit = (item: Gear) => { setEditingId(item.id); setPhotos(item.photos.slice(0, PHOTO_MAX)); setDraft({ ...item }); setStickyHistory(item.sticky ? [item.sticky] : []); setStickyRedo([]); setFormOpen(true); vibrate("tap"); };
  const save = () => {
    if (!draft.name.trim() || !draft.model.trim()) { setNotice("Name and model are required."); vibrate("error"); return; }
    const now = new Date().toISOString();
    const next: Gear = { ...draft, id: editingId ?? `gear_${Date.now().toString(36)}`, name: draft.name.trim(), model: draft.model.trim(), qty: Number(draft.qty) || 1, cost: Number(draft.cost) || 0, value: Number(draft.value) || 0, photos: photos.slice(0, PHOTO_MAX), sticky: canvasRef.current?.toDataURL("image/jpeg", PHOTO_QUALITY) ?? draft.sticky, created: editingId ? items.find(item => item.id === editingId)?.created ?? now : now, updated: now };
    setItems(current => editingId ? current.map(item => item.id === editingId ? next : item) : [next, ...current]); setFormOpen(false); setNotice("Saved to local vault."); vibrate("complete");
  };
  const remove = (id: string) => { if (!window.confirm("Delete this gear record from the local vault?")) return; setItems(current => current.filter(item => item.id !== id)); vibrate("error"); };
  const importPhotos = (files: FileList | null) => {
    if (!files) return;
    const remaining = Math.max(0, PHOTO_MAX - photos.length);
    if (!remaining) { setNotice(`PacinGear keeps at most ${PHOTO_MAX} compressed photos per item.`); vibrate("error"); return; }
    Array.from(files).slice(0, remaining).forEach(file => compressPhoto(file).then(photo => setPhotos(current => current.length < PHOTO_MAX ? [...current, photo] : current)).catch(() => setNotice("That photo could not be compressed on this device.")));
  };
  const snapshotSticky = () => canvasRef.current?.toDataURL("image/png") ?? "";
  const restoreSticky = (dataUrl: string) => {
    const canvas = canvasRef.current; const context = canvas?.getContext("2d");
    if (!canvas || !context || !dataUrl) return;
    const image = new Image(); image.onload = () => { context.clearRect(0, 0, canvas.width, canvas.height); context.drawImage(image, 0, 0, canvas.width, canvas.height); update("sticky", canvas.toDataURL("image/jpeg", PHOTO_QUALITY)); }; image.src = dataUrl;
  };
  const rememberSticky = () => { const snapshot = snapshotSticky(); if (!snapshot) return; setStickyHistory(current => [...current.slice(-(STICKY_HISTORY_LIMIT - 1)), snapshot]); setStickyRedo([]); };
  const startDraw = (event: ReactPointerEvent<HTMLCanvasElement>) => { const canvas = canvasRef.current; const ctx = canvas?.getContext("2d"); if (!canvas || !ctx) return; rememberSticky(); const rect = canvas.getBoundingClientRect(); ctx.strokeStyle = stickyTool === "eraser" ? "#0A1324" : stickyColor; ctx.lineWidth = stickyTool === "eraser" ? Math.max(stickyThickness * 3, 12) : stickyThickness; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo((event.clientX - rect.left) * canvas.width / rect.width, (event.clientY - rect.top) * canvas.height / rect.height); event.currentTarget.setPointerCapture(event.pointerId); drawing.current = true; };
  const draw = (event: ReactPointerEvent<HTMLCanvasElement>) => { if (!drawing.current) return; const canvas = canvasRef.current; const ctx = canvas?.getContext("2d"); if (!canvas || !ctx) return; const rect = canvas.getBoundingClientRect(); ctx.lineTo((event.clientX - rect.left) * canvas.width / rect.width, (event.clientY - rect.top) * canvas.height / rect.height); ctx.stroke(); };
  const endDraw = () => { drawing.current = false; if (canvasRef.current) update("sticky", canvasRef.current.toDataURL("image/jpeg", PHOTO_QUALITY)); };
  const undoSticky = () => { const current = snapshotSticky(); const previous = stickyHistory.at(-1); if (!previous) return; setStickyHistory(history => history.slice(0, -1)); setStickyRedo(redo => [...redo, current]); restoreSticky(previous); vibrate("tap"); };
  const redoSticky = () => { const current = snapshotSticky(); const next = stickyRedo.at(-1); if (!next) return; setStickyRedo(redo => redo.slice(0, -1)); setStickyHistory(history => [...history, current]); restoreSticky(next); vibrate("tap"); };
  const clearCanvas = () => { const canvas = canvasRef.current; const context = canvas?.getContext("2d"); if (!canvas || !context) return; rememberSticky(); context.clearRect(0, 0, canvas.width, canvas.height); update("sticky", ""); vibrate("tap"); };
  useEffect(() => {
    if (!formOpen) return;
    requestAnimationFrame(() => {
      const canvas = canvasRef.current; const context = canvas?.getContext("2d");
      if (!canvas || !context) return;
      context.clearRect(0, 0, canvas.width, canvas.height);
      if (draft.sticky) { const image = new Image(); image.onload = () => context.drawImage(image, 0, 0, canvas.width, canvas.height); image.src = draft.sticky; }
    });
  }, [formOpen, editingId]);
  const unlock = () => { if (pin === localStorage.getItem(PIN_KEY)) { setLocked(false); setPin(""); vibrate("complete"); } else { setNotice("Invalid PIN."); vibrate("error"); } };
  const togglePin = () => { if (localStorage.getItem(PIN_KEY)) { localStorage.removeItem(PIN_KEY); setLocked(false); setNotice("PIN removed."); } else if (pin.length >= 4) { localStorage.setItem(PIN_KEY, pin); setPin(""); setNotice("PIN enabled."); } else setNotice("Enter at least 4 digits first."); };
  const exportCsv = (subset = items) => { const header = "Name,Category,Owner,Brand,Model,Serial,Qty,Value,Location,Condition,Status,Purchase Date,Warranty Date\n"; const body = subset.map(item => [item.name, item.category, item.owner, item.brand, item.model, item.serial, item.qty, item.value, item.location, item.condition, item.status, item.purchaseDate, item.warrantyDate].map(value => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\n"); const blob = new Blob([header + body], { type: "text/csv" }); const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = "pacingear-vault.csv"; anchor.click(); URL.revokeObjectURL(url); vibrate("complete"); };
  const exportText = () => { const text = `PacinGear v4\nItems: ${items.length}\nValue: $${totalValue.toFixed(2)}\n\n` + items.map(item => `${item.name} | ${item.owner} | ${item.location} | ${item.category} | $${item.value || 0}`).join("\n"); const blob = new Blob([text], { type: "text/plain" }); const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = "pacingear-report.txt"; anchor.click(); URL.revokeObjectURL(url); };
  const openMenu = (tab: ListKey = "categories") => { setManagerTab(tab); setNewListValue(""); setListImage(""); setMenuValues({ locations: locations.join(", "), users: users.join(", "), categories: categories.join(", "), conditions: conditions.join(", "), statuses: statuses.join(", ") }); setMenuOpen(true); };
  const saveMenus = () => { setLocations(parsePacinGearList(menuValues.locations, locations)); setUsers(parsePacinGearList(menuValues.users, users)); setCategories(parsePacinGearList(menuValues.categories, categories)); setConditions(parsePacinGearList(menuValues.conditions, conditions)); setStatuses(parsePacinGearList(menuValues.statuses, statuses)); setMenuOpen(false); setNotice("Dropdown menus saved to the operator profile."); vibrate("complete"); };
  const addCategory = () => { const value = newCategory.trim(); if (!value) return; if (categories.some(item => item.toLowerCase() === value.toLowerCase())) { setNotice("That category already exists."); return; } setCategories(current => [...current, value]); setNewCategory(""); setNotice(`Added category: ${value}`); vibrate("complete"); };
  const removeCategory = (value: string) => { if (categories.length <= 1) { setNotice("Keep at least one category available."); return; } if (items.some(item => item.category === value)) { setNotice("This category is in use. Reassign its gear before removing it."); vibrate("error"); return; } setCategories(current => current.filter(item => item !== value)); if (category === value) setCategory("all"); setNotice(`Removed category: ${value}`); vibrate("tap"); };
  const getList = (key: ListKey) => ({ locations, users, categories, conditions, statuses }[key]);
  const setList = (key: ListKey, values: string[]) => { const unique = values.map(value => value.trim()).filter(Boolean).filter((value, index, list) => list.findIndex(item => item.toLowerCase() === value.toLowerCase()) === index); if (key === "locations") setLocations(unique); else if (key === "users") setUsers(unique); else if (key === "categories") setCategories(unique); else if (key === "conditions") setConditions(unique); else setStatuses(unique); };
  const addListValue = () => { const value = newListValue.trim(); const values = getList(managerTab); if (!value) return; if (values.some(item => item.toLowerCase() === value.toLowerCase())) { setNotice("That dropdown option already exists."); return; } setList(managerTab, [...values, value]); if (listImage) setListImages(current => ({ ...current, [managerTab]: { ...(current[managerTab] ?? {}), [value]: listImage } })); setNewListValue(""); setListImage(""); setNotice(`Added ${managerTab.slice(0, -1)}: ${value}`); vibrate("complete"); };
  const removeListValue = (value: string) => { const values = getList(managerTab); if (values.length <= 1) { setNotice("Keep at least one option available."); return; } const inUse = items.some(item => (managerTab === "locations" ? item.location : managerTab === "users" ? item.owner : managerTab === "categories" ? item.category : managerTab === "conditions" ? item.condition : item.status) === value); if (inUse) { setNotice("This option is in use. Reassign its gear before removing it."); vibrate("error"); return; } setList(managerTab, values.filter(item => item !== value)); setListImages(current => { const next = { ...current, [managerTab]: { ...(current[managerTab] ?? {}) } }; delete next[managerTab][value]; return next; }); vibrate("tap"); };
  const importListImage = (file: File | undefined) => { if (!file) return; const reader = new FileReader(); reader.onload = event => setListImage(String(event.target?.result ?? "")); reader.readAsDataURL(file); };
  const resetAllLists = () => { if (!window.confirm("Reset all dropdown names, labels, and option images to PacinGear defaults?")) return; setLocations([...DEFAULT_LOCS]); setUsers([...DEFAULT_USERS]); setCategories([...DEFAULT_CATEGORIES]); setConditions([...DEFAULT_CONDITIONS]); setStatuses([...DEFAULT_STATUSES]); setListImages({}); setListTitles({ ...DEFAULT_LIST_TITLES }); setLocation("all"); setOwner("all"); setCategory("all"); setCondition("all"); setStatus("all"); setNotice("All dropdown lists reset locally to defaults."); vibrate("complete"); };

  if (locked) return <main className="pacingear-page"><section className="pacingear-lock"><img src={PACINGEAR_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><LockKeyhole size={40} /><h1>PIN LOCKED</h1><p>Equipment records stay local to this operator device.</p><input autoFocus type="password" inputMode="numeric" maxLength={8} value={pin} onChange={event => setPin(event.target.value)} onKeyDown={event => event.key === "Enter" && unlock()} placeholder="ENTER PIN" /><button className="pacingear-orange" onClick={unlock}><UnlockKeyhole size={16} /> Unlock Vault</button><button className="pacingear-quiet" onClick={() => { localStorage.removeItem(PIN_KEY); setLocked(false); }}>Remove PIN</button>{notice && <small>{notice}</small>}</section></main>;

  return <main className="pacingear-page"><section className="pacingear-shell">
    <header className="pacingear-header"><Link href="/"><button className="pacingear-icon" aria-label="Back to menu"><ArrowLeft size={18} /></button></Link><img src={PACINGEAR_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><div><h1>PacinGear <span>• OWNER VAULT</span></h1><p>EVERY DROPDOWN CUSTOMIZABLE · NAMES + IMAGES · LOCAL ONLY · PIN LOCKABLE</p></div><div className="pacingear-header-actions"><button className="pacingear-teal" onClick={() => setReportOpen(true)}><BarChart3 size={15} /> REPORTS</button><button className="pacingear-quiet" onClick={() => openMenu("categories")}>⚙️ EDIT ALL DROPDOWNS</button><button className="pacingear-quiet" onClick={() => { setPin(""); togglePin(); }}><ShieldCheck size={15} /> PIN</button></div></header>
    {notice && <div className="pacingear-notice" role="status">{notice}</div>}
    <div className="pacingear-toolbar"><label className="pacingear-search"><Search size={17} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search name, owner, location, model, serial..." aria-label="Search gear" /></label><button className="pacingear-orange" onClick={openAdd}><Plus size={17} /> ADD</button><button className="pacingear-quiet" onClick={() => exportCsv()}><Download size={16} /> CSV</button><button className="pacingear-quiet" onClick={() => window.print()}>PDF</button></div>
    {renderFilterRow("locations", location, setLocation, locations)}
    {renderFilterRow("users", owner, setOwner, users)}
    {renderFilterRow("categories", category, setCategory, categories)}
    {renderFilterRow("conditions", condition, setCondition, conditions)}
    {renderFilterRow("statuses", status, setStatus, statuses)}
    <div className="pacingear-stats"><div><span>ITEMS</span><b>{items.length}</b></div><div><span>VALUE</span><b>${totalValue.toFixed(0)}</b></div><div><span>TOP LOCATION</span><b>{topLocation?.[0] ?? "-"}</b></div><div><span>TOP OWNER</span><b>{topOwner?.[0] ?? "-"}</b></div><div><span>DUPLICATE SETS</span><b>{duplicateGearCount(items)}</b></div></div>
    <div className="pacingear-pills pacingear-filter"><button className={filter === "all" ? "active" : ""} onClick={() => setFilter("all")}>All <small>{items.length}</small></button><button className={filter === "dup" ? "active" : ""} onClick={() => setFilter("dup")}>⚠️ Duplicates</button><button className={filter === "mine" ? "active" : ""} onClick={() => setFilter("mine")}>👤 My Gear</button></div>
    <div className="pacingear-grid">{visible.map(item => <article className="pacingear-card" key={item.id}><div className="pacingear-card-top"><h2>{item.name}</h2><span>{item.location}</span></div><p className="pacingear-meta">👤 {item.owner} · {item.brand || "Unbranded"} · {item.model} · Qty {item.qty} · ${item.value || 0} · {item.status || "Stored"}</p>{item.photos[0] ? <img src={item.photos[0]} alt="PacinGuy Productions- PcinGame Universe" /> : <div className="pacingear-thumb">👻 {item.category}</div>}<p>{item.notes || "No notes recorded."}</p><div className="pacingear-card-actions"><button className="pacingear-teal" onClick={() => openEdit(item)}><Pencil size={14} /> Edit</button><button className="pacingear-quiet" onClick={() => remove(item.id)}><Trash2 size={14} /></button></div></article>)}{!visible.length && <div className="pacingear-empty">No gear matches this view. Add your first item to keep the inventory local.</div>}</div>
    {formOpen && <div className="pacingear-modal"><section className="pacingear-form"><div className="pacingear-form-head"><h2>{editingId ? "Edit Gear" : "Add Gear"}</h2><button className="pacingear-icon" onClick={() => setFormOpen(false)}><X size={18} /></button></div><div className="pacingear-form-grid"><Field label="Name *" value={draft.name} onChange={value => update("name", value)} placeholder="e.g. Sony A7IV" /><label className="pacingear-field"><span>{listTitles.categories}</span><div className="pacingear-inline-field"><select value={draft.category} onChange={event => update("category", event.target.value)}>{categories.map((value: string) => <option key={value}>{value}</option>)}</select><button type="button" className="pacingear-quiet" onClick={() => setCategoryManagerOpen(true)} aria-label="Edit categories">⚙️</button></div></label><label className="pacingear-field"><span>{listTitles.users}</span><div className="pacingear-inline-field"><select value={draft.owner} onChange={event => update("owner", event.target.value)}>{users.map(value => <option key={value}>{value}</option>)}</select><button type="button" className="pacingear-quiet" onClick={() => openMenu("users")} aria-label="Edit owners">⚙️</button></div></label><Field label="Brand" value={draft.brand} onChange={value => update("brand", value)} /><Field label="Model *" value={draft.model} onChange={value => update("model", value)} /><Field label="Serial" value={draft.serial} onChange={value => update("serial", value)} /><Field label="Quantity" type="number" value={draft.qty} onChange={value => update("qty", Number(value))} /><Field label="Current value $" type="number" value={draft.value} onChange={value => update("value", Number(value))} /><label className="pacingear-field"><span>{listTitles.conditions}</span><div className="pacingear-inline-field"><select value={draft.condition} onChange={event => update("condition", event.target.value)}><option value="">Choose condition</option>{conditions.map((value: string) => <option key={value}>{value}</option>)}</select><button type="button" className="pacingear-quiet" onClick={() => openMenu("conditions")} aria-label="Edit conditions">⚙️</button></div></label><label className="pacingear-field"><span>{listTitles.locations}</span><div className="pacingear-inline-field"><select value={draft.location} onChange={event => update("location", event.target.value)}>{locations.map(value => <option key={value}>{value}</option>)}</select><button type="button" className="pacingear-quiet" onClick={() => openMenu("locations")} aria-label="Edit locations">⚙️</button></div></label><label className="pacingear-field"><span>{listTitles.statuses}</span><div className="pacingear-inline-field"><select value={draft.status} onChange={event => update("status", event.target.value)}>{statuses.map(value => <option key={value}>{value}</option>)}</select><button type="button" className="pacingear-quiet" onClick={() => openMenu("statuses")} aria-label="Edit statuses">⚙️</button></div></label><Field label="Purchase date" type="date" value={draft.purchaseDate} onChange={value => update("purchaseDate", value)} /><Field label="Warranty date" type="date" value={draft.warrantyDate} onChange={value => update("warrantyDate", value)} /><Field label="Weight / Dimensions" value={draft.weight} onChange={value => update("weight", value)} /><Field label="Tags" value={draft.tags} onChange={value => update("tags", value)} placeholder="camera, shared, kit" /><Field label="Cost paid $" type="number" value={draft.cost} onChange={value => update("cost", Number(value))} /></div><label className="pacingear-field"><span>Notes</span><textarea value={draft.notes} onChange={event => update("notes", event.target.value)} placeholder="Who uses it, quirks, maintenance notes..." /></label><div className="pacingear-field"><span><Camera size={14} /> Local photos · compressed for quota safety</span><input type="file" accept="image/*" multiple onChange={event => importPhotos(event.target.files)} /><small className="pacingear-help">{photos.length}/{PHOTO_MAX} photos · {PHOTO_MAX_WIDTH}px JPEG · operator device only</small></div><div className="pacingear-photo-row">{photos.map((photo, index) => <div key={`${photo.slice(0, 12)}-${index}`}><img src={photo} alt="PacinGuy Productions- PcinGame Universe" /><button type="button" aria-label={`Remove local photo ${index + 1}`} onClick={() => setPhotos(current => current.filter((_, photoIndex) => photoIndex !== index))}>×</button></div>)}</div><small className="pacingear-help">{storageInfo}</small><div className="pacingear-field"><div className="pacingear-sticky-heading"><span>✏️ FREE-DRAW STICKY NOTE · SCREEN WIDTH</span><button type="button" className="pacingear-teal" onClick={() => setStickyFullscreen(value => !value)}>{stickyFullscreen ? <><Minimize2 size={14} /> Collapse</> : <><Maximize2 size={14} /> Expand</>}</button></div><div className="pacingear-sticky-wrap"><div className="pacingear-sticky-toolbar"><button type="button" className={stickyTool === "pen" ? "pacingear-orange" : "pacingear-quiet"} onClick={() => setStickyTool("pen")}>✏️ Pen</button><button type="button" className={stickyTool === "eraser" ? "pacingear-orange" : "pacingear-quiet"} onClick={() => setStickyTool("eraser")}><Eraser size={14} /> Eraser</button><button type="button" className="pacingear-quiet" onClick={undoSticky} disabled={!stickyHistory.length}><Undo2 size={14} /> Undo</button><button type="button" className="pacingear-quiet" onClick={redoSticky} disabled={!stickyRedo.length}><Redo2 size={14} /> Redo</button><button type="button" className="pacingear-quiet pacingear-danger" onClick={clearCanvas}>Clear</button><label className="pacingear-sticky-range">Thickness <input type="range" min="1" max="20" value={stickyThickness} onChange={event => setStickyThickness(Number(event.target.value))} /></label><span className="pacingear-sticky-label">Color</span>{["#FF6A00", "#FFFFFF", "#00E5C0", "#FF3B3B", "#FFEB3B"].map(value => <button type="button" aria-label={`Sticky color ${value}`} key={value} className={`pacingear-color-dot${stickyColor === value ? " active" : ""}`} style={{ background: value }} onClick={() => setStickyColor(value)} />)}</div><canvas className={stickyFullscreen ? "pacingear-sticky-canvas fullscreen" : "pacingear-sticky-canvas"} ref={canvasRef} width={900} height={300} onPointerDown={startDraw} onPointerMove={draw} onPointerUp={endDraw} onPointerCancel={endDraw} /></div><small className="pacingear-help">Draw a defect, wiring note, lens scratch, or maintenance mark. It saves locally with this item and is compressed when stored.</small></div><div className="pacingear-form-actions"><button className="pacingear-orange" onClick={save}><Check size={16} /> SAVE TO VAULT</button><button className="pacingear-quiet" onClick={() => setFormOpen(false)}>Cancel</button></div></section></div>}
    {categoryManagerOpen && <div className="pacingear-modal"><section className="pacingear-form pacingear-category-manager"><div className="pacingear-form-head"><h2>🏷️ Custom Categories</h2><button className="pacingear-icon" onClick={() => setCategoryManagerOpen(false)}><X size={18} /></button></div><p className="pacingear-help">Tap a category pill to filter. Add or remove options from the operator dropdown.</p><div className="pacingear-add-row"><input value={newCategory} onChange={event => setNewCategory(event.target.value)} onKeyDown={event => event.key === "Enter" && addCategory()} placeholder="New category name" aria-label="New category name" /><button className="pacingear-orange" onClick={addCategory}><Plus size={15} /> ADD</button></div><div className="pacingear-edit-list">{categories.map(value => <div className="pacingear-edit-item" key={value}><b>{value}</b><button className="pacingear-quiet" onClick={() => removeCategory(value)} aria-label={`Remove ${value}`}><Trash2 size={14} /></button></div>)}</div><div className="pacingear-form-actions"><button className="pacingear-teal" onClick={() => { setCategoryManagerOpen(false); setNotice("Category list saved locally."); }}>DONE</button></div></section></div>}
    {menuOpen && <div className="pacingear-modal"><section className="pacingear-form pacingear-menu-manager"><div className="pacingear-form-head"><h2>⚙️ Manage All Lists</h2><button className="pacingear-icon" onClick={() => setMenuOpen(false)}><X size={18} /></button></div><p className="pacingear-help">Customize every dropdown locally. Add names, remove unused options, and attach a small image to each option. <span className="pacingear-legacy-label">Customize All Dropdowns</span></p><div className="pacingear-title-editor"><b>LIST LABELS</b>{(["locations", "users", "categories", "conditions", "statuses"] as const).map(key => <label key={key}><span>{key}</span><input value={listTitles[key]} onChange={event => setListTitles(current => ({ ...current, [key]: event.target.value }))} /></label>)}</div><div className="pacingear-manager-tabs">{(["locations", "users", "categories", "conditions", "statuses"] as const).map(key => <button key={key} className={managerTab === key ? "active" : ""} onClick={() => { setManagerTab(key); setNewListValue(""); setListImage(""); }}>{key.toUpperCase()}</button>)}</div><div className="pacingear-add-row"><input value={newListValue} onChange={event => setNewListValue(event.target.value)} onKeyDown={event => event.key === "Enter" && addListValue()} placeholder={`New ${managerTab.slice(0, -1)} name`} aria-label={`New ${managerTab} option`} /><label className="pacingear-image-upload">IMAGE<input type="file" accept="image/*" onChange={event => importListImage(event.target.files?.[0])} /></label><button className="pacingear-orange" onClick={addListValue}><Plus size={15} /> ADD</button></div>{listImage && <img className="pacingear-list-image-preview" src={listImage} alt="PacinGuy Productions- PcinGame Universe" />}<div className="pacingear-edit-list">{getList(managerTab).map(value => <div className="pacingear-edit-item" key={value}>{listImages[managerTab]?.[value] ? <img src={listImages[managerTab][value]} alt="PacinGuy Productions- PcinGame Universe" /> : <span className="pacingear-list-placeholder">{value.slice(0, 1).toUpperCase()}</span>}<div className="pacingear-edit-grow"><b>{value}</b>{items.some(item => (managerTab === "locations" ? item.location : managerTab === "users" ? item.owner : managerTab === "categories" ? item.category : managerTab === "conditions" ? item.condition : item.status) === value) && <small> · IN USE</small>}</div><button className="pacingear-quiet" onClick={() => removeListValue(value)} aria-label={`Remove ${value}`}><Trash2 size={14} /></button></div>)}</div><details className="pacingear-advanced"><summary>Advanced comma editor</summary>{(["locations", "users", "categories", "conditions", "statuses"] as const).map(key => <label className="pacingear-field" key={key}><span>{key[0].toUpperCase() + key.slice(1)}</span><textarea value={menuValues[key]} onChange={event => setMenuValues(current => ({ ...current, [key]: event.target.value }))} /></label>)}<button className="pacingear-orange" onClick={saveMenus}><Check size={16} /> SAVE TEXT LISTS</button></details><div className="pacingear-form-actions"><button className="pacingear-quiet pacingear-danger" onClick={resetAllLists}>RESET DEFAULTS</button><button className="pacingear-teal" onClick={() => { setMenuOpen(false); setNotice("All dropdown lists saved locally."); }}>DONE</button></div></section></div>}
    {reportOpen && <div className="pacingear-modal"><section className="pacingear-form pacingear-report"><div className="pacingear-form-head"><h2><BarChart3 size={20} /> Reports · Local Analytics</h2><button className="pacingear-icon" onClick={() => setReportOpen(false)}><X size={18} /></button></div><div className="pacingear-report-tabs"><button className={reportTab === "location" ? "active" : ""} onClick={() => setReportTab("location")}>📍 BY LOCATION</button><button className={reportTab === "owner" ? "active" : ""} onClick={() => setReportTab("owner")}>👤 BY OWNER</button><button className={reportTab === "category" ? "active" : ""} onClick={() => setReportTab("category")}>🏷️ BY CATEGORY</button><button className={reportTab === "overview" ? "active" : ""} onClick={() => setReportTab("overview")}>📦 OVERVIEW</button></div>{reportTab === "overview" ? <div className="pacingear-report-grid"><div><h3>Overview</h3><p><b>Total records</b><span>{items.length}</span></p><p><b>Total value</b><span>${totalValue.toFixed(2)}</span></p><p><b>Duplicate sets</b><span>{duplicateGearCount(items)}</span></p></div><div><h3>Active statuses</h3>{statuses.map(value => <p key={value}><b>{value}</b><span>{items.filter(item => item.status === value).length}</span></p>)}</div></div> : <div className="pacingear-report-grid"><div><h3>{reportTab === "location" ? "By location" : reportTab === "owner" ? "By owner" : "By category"}</h3>{(reportTab === "location" ? locations : reportTab === "owner" ? users : categories).map(value => { const subset = items.filter(item => (reportTab === "location" ? item.location : reportTab === "owner" ? item.owner : item.category) === value); return <p key={value}><b>{value}</b><span>{subset.length} items · ${gearTotalValue(subset).toFixed(0)}</span></p>; })}</div></div>}<div className="pacingear-form-actions"><button className="pacingear-orange" onClick={() => exportCsv(visible)}>Export CSV</button><button className="pacingear-quiet" onClick={exportText}>TXT</button><button className="pacingear-quiet" onClick={() => window.print()}>PDF / Print</button></div></section></div>}
  </section></main>;
}
