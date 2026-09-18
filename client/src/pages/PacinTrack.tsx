import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { CalendarDays, ChevronDown, FileText, LockKeyhole, Plus, Save, Settings, Trash2, UnlockKeyhole } from "lucide-react";
import { PACINTRACK_LOGO } from "@/const";

export type TrackEntry = {
  id: string;
  date: string;
  bookingsClient: string;
  clientName: string;
  sessionType: string;
  status: string;
  mileage: number;
  travelTime: number;
  workHours: number;
  breakHours: number;
  notes: string;
  drawingDataUri?: string | null;
};
export type TrackView = "locked" | "dashboard" | "calendar" | "entry" | "settings";
const DATA_KEY = "pacintrack_data";
const PIN_KEY = "pacintrack_pin";

export const loadTrackEntries = (storage: Pick<Storage, "getItem"> | undefined): TrackEntry[] => {
  try { const raw = storage?.getItem(DATA_KEY); const parsed = raw ? JSON.parse(raw) : []; return Array.isArray(parsed) ? parsed : []; } catch { return []; }
};
export const saveTrackEntries = (storage: Pick<Storage, "setItem"> | undefined, entries: TrackEntry[]) => { try { storage?.setItem(DATA_KEY, JSON.stringify(entries)); return true; } catch { return false; } };
export const aggregateTrackEntries = (entries: TrackEntry[], now = new Date()) => {
  const month = now.getMonth(); const year = now.getFullYear(); const weekStart = new Date(now.getTime() - 7 * 86400000).toISOString().slice(0, 10);
  return entries.reduce((total, entry) => { const date = new Date(`${entry.date}T00:00:00`); const mileage = Number(entry.mileage) || 0; const hours = Number(entry.workHours) || 0; if (date.getMonth() === month && date.getFullYear() === year) { total.monthlyMileage += mileage; total.monthlyHours += hours; } if (entry.date >= weekStart) { total.weeklyMileage += mileage; total.weeklyHours += hours; } return total; }, { weeklyMileage: 0, monthlyMileage: 0, weeklyHours: 0, monthlyHours: 0 });
};
const today = () => new Date().toISOString().slice(0, 10);
const blankEntry = (): Partial<TrackEntry> => ({ date: today(), status: "Complete", mileage: 0, travelTime: 0, workHours: 0, breakHours: 0, notes: "", drawingDataUri: null });

export default function PacinTrack() {
  const [view, setView] = useState<TrackView>(() => localStorage.getItem(PIN_KEY) ? "locked" : "dashboard");
  const [pin, setPin] = useState("");
  const [savedPin, setSavedPin] = useState(() => localStorage.getItem(PIN_KEY));
  const [logs, setLogs] = useState<TrackEntry[]>(() => loadTrackEntries(localStorage));
  const [entryData, setEntryData] = useState<Partial<TrackEntry>>(blankEntry);
  const [showDrawing, setShowDrawing] = useState(false);
  const [notice, setNotice] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const totals = useMemo(() => aggregateTrackEntries(logs), [logs]);

  useEffect(() => { saveTrackEntries(localStorage, logs); }, [logs]);
  const updateEntry = <K extends keyof TrackEntry>(key: K, value: TrackEntry[K]) => setEntryData((current) => ({ ...current, [key]: value }));
  const unlock = () => { if (pin === savedPin) { setView("dashboard"); setPin(""); } else setNotice("ERR: INVALID PIN"); };
  const saveEntry = () => {
    if (!entryData.date) { setNotice("Date required before commit."); return; }
    const next: TrackEntry = { id: entryData.id ?? `track_${Date.now()}`, date: entryData.date, bookingsClient: entryData.bookingsClient ?? "", clientName: entryData.clientName ?? "", sessionType: entryData.sessionType ?? "", status: entryData.status ?? "", mileage: Number(entryData.mileage) || 0, travelTime: Number(entryData.travelTime) || 0, workHours: Number(entryData.workHours) || 0, breakHours: Number(entryData.breakHours) || 0, notes: entryData.notes ?? "", drawingDataUri: entryData.drawingDataUri ?? null };
    setLogs((current) => [...current.filter((item) => item.id !== next.id), next]); setEntryData(blankEntry()); setShowDrawing(false); setNotice("Log committed locally."); setView("dashboard");
  };
  const clearCanvas = () => { const canvas = canvasRef.current; if (!canvas) return; canvas.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height); updateEntry("drawingDataUri", null); };
  const point = (event: ReactPointerEvent<HTMLCanvasElement>) => { const canvas = canvasRef.current; if (!canvas) return; const rect = canvas.getBoundingClientRect(); const ctx = canvas.getContext("2d"); if (!ctx) return; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.strokeStyle = "#d97706"; ctx.beginPath(); ctx.moveTo(event.clientX - rect.left, event.clientY - rect.top); drawingRef.current = true; event.currentTarget.setPointerCapture(event.pointerId); };
  const draw = (event: ReactPointerEvent<HTMLCanvasElement>) => { if (!drawingRef.current) return; const canvas = canvasRef.current; const ctx = canvas?.getContext("2d"); if (!canvas || !ctx) return; const rect = canvas.getBoundingClientRect(); ctx.lineTo(event.clientX - rect.left, event.clientY - rect.top); ctx.stroke(); };
  const endDraw = () => { drawingRef.current = false; if (canvasRef.current) updateEntry("drawingDataUri", canvasRef.current.toDataURL()); };
  const edit = (entry: TrackEntry) => { setEntryData(entry); setShowDrawing(Boolean(entry.drawingDataUri)); setView("entry"); };
  const printReport = () => window.print();
  const setSecurity = () => { if (pin.trim()) { localStorage.setItem(PIN_KEY, pin.trim()); setSavedPin(pin.trim()); setNotice("Database PIN enabled."); } else { localStorage.removeItem(PIN_KEY); setSavedPin(null); setNotice("Database PIN removed."); } setPin(""); };
  const purge = () => { if (window.confirm("WARNING: Wipe all local tracking data? This cannot be undone.")) { localStorage.removeItem(DATA_KEY); setLogs([]); setView("dashboard"); setNotice("Local tracking data purged."); } };
  const recent = logs.slice().sort((a, b) => b.date.localeCompare(a.date));

  if (view === "locked") return <main className="pacintrack-page"><section className="pacintrack-shell pacintrack-locked"><img src={PACINTRACK_LOGO} alt="PacinTrack" className="pacintrack-logo" /><LockKeyhole size={34} /><h1>PACINTRACK SECURED</h1><p>Enter your local database PIN. Your tracking data stays on this device.</p><input autoFocus type="password" inputMode="numeric" value={pin} onChange={(event) => setPin(event.target.value)} onKeyDown={(event) => event.key === "Enter" && unlock()} placeholder="DATABASE PIN" aria-label="Database PIN" />{notice && <div className="pacintrack-notice">{notice}</div>}<button type="button" onClick={unlock} className="pacintrack-primary"><UnlockKeyhole size={16} /> Access Database</button></section></main>;

  return <main className="pacintrack-page"><section className="pacintrack-shell">
    <header className="pacintrack-header no-print"><div className="pacintrack-brand"><img src={PACINTRACK_LOGO} alt="PacinTrack logo" /><div><h1>PacinTrack</h1><p>TIME · MILEAGE · VOCATIONAL DATABASE</p></div></div><div className="pacintrack-header-actions"><button type="button" onClick={() => setView("settings")} aria-label="Open tracking settings"><Settings size={16} /></button>{savedPin && <button type="button" onClick={() => setView("locked")} aria-label="Lock tracking database"><LockKeyhole size={16} /></button>}</div></header>
    {notice && <div className="pacintrack-notice no-print" role="status">{notice}</div>}
    <div className="pacintrack-viewbar no-print"><span>{view.toUpperCase()} // LOCAL FIRST</span>{view !== "dashboard" && <button type="button" onClick={() => setView("dashboard")}>← Dashboard</button>}</div>
    {view === "dashboard" && <div className="pacintrack-content no-print"><div className="pacintrack-metrics"><Metric label="30-DAY MILEAGE" value={`${totals.monthlyMileage} mi`} note={`7-day: ${totals.weeklyMileage} mi`} /><Metric label="30-DAY HOURS" value={`${totals.monthlyHours} hr`} note={`7-day: ${totals.weeklyHours} hr`} blue /></div><div className="pacintrack-actions"><button type="button" onClick={() => { setEntryData(blankEntry()); setView("entry"); }} className="pacintrack-primary"><Plus size={16} /> New Entry</button><button type="button" onClick={() => setView("calendar")} className="pacintrack-secondary"><CalendarDays size={16} /> Calendar</button></div><h2>RECENT LOGS</h2><div className="pacintrack-log-list">{recent.slice(0, 15).map((log) => <button type="button" className="pacintrack-log" key={log.id} onClick={() => edit(log)}><span><b>{log.date}</b><strong>{log.clientName || "No Client"}{log.sessionType ? ` · ${log.sessionType}` : ""}</strong><small>{log.mileage} mi · {log.workHours} hrs · {log.status || "UNLOGGED"}</small></span><ChevronDown size={15} /></button>)}{!logs.length && <p className="pacintrack-empty">Database empty. Commit your first vocational log.</p>}</div></div>}
    {view === "entry" && <EntryForm data={entryData} update={updateEntry} showDrawing={showDrawing} setShowDrawing={setShowDrawing} canvasRef={canvasRef} point={point} draw={draw} endDraw={endDraw} clearCanvas={clearCanvas} save={saveEntry} />}
    {view === "calendar" && <div className="pacintrack-content no-print"><div className="pacintrack-calendar-head"><h2>DATABASE / PRINT</h2><button type="button" onClick={printReport} className="pacintrack-primary"><FileText size={15} /> Generate Report</button></div><p className="pacintrack-help">Select a date to view or add a local entry. Generate Report opens the print-ready Operator Report.</p><div className="pacintrack-calendar">{Array.from({ length: 30 }, (_, index) => { const date = new Date(); date.setDate(date.getDate() - index); const key = date.toISOString().slice(0, 10); const dayLogs = logs.filter((log) => log.date === key); return <button type="button" key={key} className={dayLogs.length ? "has-log" : ""} onClick={() => { if (dayLogs[0]) edit(dayLogs[0]); else { setEntryData({ ...blankEntry(), date: key }); setView("entry"); } }}><b>{key}</b><span>{dayLogs.length ? `${dayLogs.length} entry · ${dayLogs.reduce((sum, item) => sum + item.workHours, 0)}h` : "+ ADD ENTRY"}</span></button>; })}</div></div>}
    {view === "settings" && <div className="pacintrack-content no-print"><h2>DATABASE SECURITY</h2><div className="pacintrack-settings"><label>SET MASTER PIN<input type="password" value={pin} onChange={(event) => setPin(event.target.value)} placeholder="Leave blank to remove" /></label><button type="button" onClick={setSecurity} className="pacintrack-secondary"><Save size={15} /> Update Security</button></div><button type="button" onClick={purge} className="pacintrack-danger"><Trash2 size={15} /> Purge Local Data</button></div>}
    <PrintReport logs={recent} totals={totals} />
  </section></main>;
}
function Metric({ label, value, note, blue = false }: { label: string; value: string; note: string; blue?: boolean }) { return <div className={`pacintrack-metric${blue ? " blue" : ""}`}><span>{label}</span><strong>{value}</strong><small>{note}</small></div>; }
function EntryForm({ data, update, showDrawing, setShowDrawing, canvasRef, point, draw, endDraw, clearCanvas, save }: { data: Partial<TrackEntry>; update: <K extends keyof TrackEntry>(key: K, value: TrackEntry[K]) => void; showDrawing: boolean; setShowDrawing: (value: boolean) => void; canvasRef: React.RefObject<HTMLCanvasElement | null>; point: (event: ReactPointerEvent<HTMLCanvasElement>) => void; draw: (event: ReactPointerEvent<HTMLCanvasElement>) => void; endDraw: () => void; clearCanvas: () => void; save: () => void; }) { const field = (key: keyof TrackEntry, label: string, type = "text") => <label>{label}<input type={type} value={(data[key] as string | number | undefined) ?? ""} onChange={(event) => update(key, type === "number" ? Number(event.target.value) : event.target.value as never)} /></label>; return <div className="pacintrack-content no-print pacintrack-entry"><h2>VOCATIONAL DATA INPUT</h2><div className="pacintrack-form-grid">{field("date", "DATE *", "date")}{field("clientName", "CLIENT NAME")}{field("bookingsClient", "BOOKINGS / CLIENT #")}{field("sessionType", "SESSION TYPE")}{field("status", "STATUS")}{field("workHours", "WORK HOURS", "number")}{field("breakHours", "BREAK HOURS", "number")}{field("mileage", "MILEAGE (MI)", "number")}{field("travelTime", "TRAVEL TIME (MIN)", "number")}</div><label>NOTES / DETAILS<textarea value={data.notes ?? ""} onChange={(event) => update("notes", event.target.value)} placeholder="Add specific details for this entry..." /></label><div className="pacintrack-drawing"><button type="button" onClick={() => setShowDrawing(!showDrawing)}><span>✏️ VIRTUAL POST-IT {data.drawingDataUri ? "· SAVED" : ""}</span><span>{showDrawing ? "▲" : "▼"}</span></button>{showDrawing && <div><p>Draw diagrams, signatures, or quick notes.</p><canvas ref={canvasRef} width={500} height={220} onPointerDown={point} onPointerMove={draw} onPointerUp={endDraw} onPointerCancel={endDraw} className="pacintrack-canvas" /><button type="button" onClick={clearCanvas} className="pacintrack-clear">CLEAR CANVAS</button></div>}</div><button type="button" onClick={save} className="pacintrack-primary pacintrack-commit"><Save size={16} /> Commit Log</button></div>; }
function PrintReport({ logs, totals }: { logs: TrackEntry[]; totals: ReturnType<typeof aggregateTrackEntries> }) { return <div className="pacintrack-print"><div className="report-header"><img src={PACINTRACK_LOGO} alt="PacinTrack" /><h1>PacinTrack Operator Report</h1><p>Professional · Business Log · Operational Report</p></div><table><thead><tr><th>Date</th><th>Bookings / Client</th><th>Client</th><th>Session</th><th>Status</th><th>Notes</th></tr></thead><tbody>{Array.from({ length: 6 }, (_, index) => { const log = logs[index]; return <tr key={index}><td>{log?.date}</td><td>{log?.bookingsClient}</td><td>{log?.clientName}</td><td>{log?.sessionType}</td><td>{log?.status}</td><td>{log?.notes}</td></tr>; })}</tbody></table><div className="report-summary"><span>Total Hours: {totals.monthlyHours}</span><span>Mileage: {totals.monthlyMileage} mi</span><span>Operator Signature: __________________</span></div></div>; }
export const PacinTrackConfig = { id: "pacinTrack", name: "PacinTrack", sector: "Life & Wellness", description: "Local vocational time, mileage, drawing, and operator-report tracking.", icon: PACINTRACK_LOGO } as const;
