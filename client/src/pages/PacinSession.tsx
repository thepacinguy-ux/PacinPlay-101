import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Check, Clock3, Pause, Play, Plus, RotateCcw, Save, Trash2 } from "lucide-react";
import { useLocation } from "wouter";
import { PACINSESSION_LOGO } from "@/const";

type SessionTask = { id: string; label: string; done: boolean };
type SessionState = { title: string; intention: string; notes: string; tasks: SessionTask[]; elapsed: number; savedAt: string };

const STORAGE_KEY = "pacin_session_workspace_v1";
const initialState: SessionState = {
  title: "New PacinSession",
  intention: "What would make this session useful?",
  notes: "",
  tasks: [],
  elapsed: 0,
  savedAt: "",
};

function loadState(): SessionState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...initialState, ...JSON.parse(raw) } : initialState;
  } catch {
    return initialState;
  }
}

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export default function PacinSession() {
  const [, navigate] = useLocation();
  const [state, setState] = useState<SessionState>(() => loadState());
  const [running, setRunning] = useState(false);
  const [taskDraft, setTaskDraft] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setState((current) => ({ ...current, elapsed: current.elapsed + 1 })), 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 2200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const completed = useMemo(() => state.tasks.filter((task) => task.done).length, [state.tasks]);
  const update = <K extends keyof SessionState>(key: K, value: SessionState[K]) => setState((current) => ({ ...current, [key]: value }));
  const save = () => {
    const savedAt = new Date().toISOString();
    const next = { ...state, savedAt };
    setState(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setNotice("PacinSession saved on this device.");
  };
  const addTask = () => {
    const label = taskDraft.trim();
    if (!label) return;
    update("tasks", [...state.tasks, { id: `${Date.now()}-${Math.random()}`, label, done: false }]);
    setTaskDraft("");
  };
  const resetTimer = () => { setRunning(false); update("elapsed", 0); };
  const resetWorkspace = () => { setRunning(false); setState(initialState); localStorage.removeItem(STORAGE_KEY); setNotice("Session workspace reset."); };

  return (
    <main className="pacin-session-page">
      <header className="pacin-session-header">
        <button type="button" className="pacin-session-back" onClick={() => navigate("/")}><ArrowLeft size={18} /> Back to PacinGame</button>
        <div className="pacin-session-brand"><img src={PACINSESSION_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><div><span>WORKSHOP · CREATIVE PRACTICE</span><h1>PacinSession</h1></div></div>
        <button type="button" className="pacin-session-save" onClick={save}><Save size={16} /> Save</button>
      </header>

      {notice && <div className="pacin-session-notice" role="status">{notice}</div>}

      <section className="pacin-session-hero">
        <div><span className="pacin-session-kicker">A focused workspace for one useful block of time</span><h2><input value={state.title} onChange={(event) => update("title", event.target.value)} aria-label="Session title" /></h2><p>Set an intention, keep a short task list, and leave notes that stay on this device.</p></div>
        <div className="pacin-session-progress"><strong>{completed}/{state.tasks.length || 0}</strong><small>tasks complete</small></div>
      </section>

      <section className="pacin-session-grid">
        <article className="pacin-session-card pacin-session-timer"><div className="pacin-session-card-head"><span><Clock3 size={18} /> SESSION CLOCK</span><button type="button" onClick={resetTimer} aria-label="Reset timer"><RotateCcw size={16} /></button></div><div className="pacin-session-clock">{formatTime(state.elapsed)}</div><div className="pacin-session-timer-actions"><button type="button" className="primary" onClick={() => setRunning((value) => !value)}>{running ? <Pause size={17} /> : <Play size={17} />}{running ? "Pause" : "Start"}</button><button type="button" onClick={resetTimer}>Reset</button></div></article>
        <article className="pacin-session-card"><label className="pacin-session-label" htmlFor="session-intention">SESSION INTENTION</label><textarea id="session-intention" value={state.intention} onChange={(event) => update("intention", event.target.value)} rows={4} /><small>Keep the next action visible and achievable.</small></article>
      </section>

      <section className="pacin-session-card pacin-session-tasks"><div className="pacin-session-card-head"><span>TASK LIST</span><strong>{completed} done</strong></div><div className="pacin-session-add-task"><input value={taskDraft} onChange={(event) => setTaskDraft(event.target.value)} onKeyDown={(event) => event.key === "Enter" && addTask()} placeholder="Add a task..." aria-label="Add a task" /><button type="button" onClick={addTask}><Plus size={17} /> Add</button></div><div className="pacin-session-task-list">{state.tasks.length ? state.tasks.map((task) => <div className={`pacin-session-task ${task.done ? "done" : ""}`} key={task.id}><button type="button" className="pacin-session-check" onClick={() => update("tasks", state.tasks.map((item) => item.id === task.id ? { ...item, done: !item.done } : item))} aria-label={`Mark ${task.label} ${task.done ? "open" : "complete"}`}><Check size={15} /></button><span>{task.label}</span><button type="button" onClick={() => update("tasks", state.tasks.filter((item) => item.id !== task.id))} aria-label={`Delete ${task.label}`}><Trash2 size={15} /></button></div>) : <p className="pacin-session-empty">No tasks yet. Add the next small action.</p>}</div></section>

      <section className="pacin-session-card"><label className="pacin-session-label" htmlFor="session-notes">SESSION NOTES</label><textarea id="session-notes" value={state.notes} onChange={(event) => update("notes", event.target.value)} rows={7} placeholder="Capture decisions, ideas, or a handoff note..." /></section>
      <footer className="pacin-session-footer"><span>{state.savedAt ? `Last saved ${new Date(state.savedAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}` : "Not saved yet"}</span><button type="button" onClick={resetWorkspace}>Reset workspace</button></footer>
    </main>
  );
}
