import { getBoundingClientRectSafe } from "@/lib/domMeasure";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PACIN_PARTY_COUNTS, PACIN_PARTY_PROMPTS, type PacinPartyMode, type PartyPrompt } from "@/data/pacinPartyPrompts";

const LOGO = "/pacinplay-art/public__116912_afefadfa.jpg";
const STORAGE = "pacin_party_decks_v1";
const MODES: Array<{ id: PacinPartyMode; name: string; icon: string; help: string }> = [
  { id: "headbands", name: "Headbands", icon: "🎭", help: "Pass the device, show the word, and let teammates give clues without saying it." },
  { id: "charades", name: "Charades", icon: "🎬", help: "The actor sees the prompt and acts silently while everyone else guesses." },
  { id: "twentyQuestions", name: "Twenty Questions", icon: "❓", help: "One thinker keeps the secret answer while the group asks yes-or-no questions." },
  { id: "drawGuess", name: "Draw & Guess", icon: "✏️", help: "The drawer sees the prompt and sketches it while the group guesses." },
  { id: "categoryCountdown", name: "Category Countdown", icon: "⏱️", help: "Name valid answers in the category before the short player timer runs out." },
];
const modeLabel = (id: PacinPartyMode) => MODES.find((m) => m.id === id)?.name ?? id;

type SavedDecks = Record<PacinPartyMode, { used: number[]; remaining: number[] }>;
const readDecks = (): SavedDecks => {
  const fresh = Object.fromEntries(MODES.map(({ id }) => [id, { used: [], remaining: [] }])) as unknown as SavedDecks;
  try { return { ...fresh, ...JSON.parse(localStorage.getItem(STORAGE) || "{}") } as unknown as SavedDecks; } catch { return fresh; }
};

function shuffle(values: number[]) { const copy = [...values]; for (let i = copy.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]]; } return copy; }

export default function PacinParty() {
  const [selected, setSelected] = useState<PacinPartyMode | null>(null);
  const [decks, setDecks] = useState<SavedDecks>(() => readDecks());
  const [current, setCurrent] = useState<PartyPrompt | null>(null);
  const [settings, setSettings] = useState({ teams: "cooperative", timer: "60", difficulty: "all", sound: true, score: true, repeats: false });
  const [score, setScore] = useState({ a: 0, b: 0 });
  const [paused, setPaused] = useState(false);
  const [seconds, setSeconds] = useState(60);
  const [message, setMessage] = useState("");
  const [canvasColor, setCanvasColor] = useState("#111827");
  const [brush, setBrush] = useState(8);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const activePrompts = selected ? PACIN_PARTY_PROMPTS[selected] : [];
  const actualCount = activePrompts.length;

  useEffect(() => { localStorage.setItem(STORAGE, JSON.stringify(decks)); }, [decks]);
  useEffect(() => { if (!current || paused || settings.timer === "none") return; setSeconds(Number(settings.timer)); }, [current, paused, settings.timer]);
  useEffect(() => { if (!current || paused || settings.timer === "none" || seconds <= 0) return; const id = window.setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000); return () => window.clearInterval(id); }, [current, paused, settings.timer, seconds]);

  const resetCanvas = useCallback(() => { const canvas = canvasRef.current; if (!canvas) return; const ctx = canvas.getContext("2d"); if (!ctx) return; ctx.fillStyle = "#f8fafc"; ctx.fillRect(0, 0, canvas.width, canvas.height); }, []);
  useEffect(() => { if (selected === "drawGuess") resetCanvas(); }, [selected, current, resetCanvas]);

  const nextPrompt = useCallback((mode: PacinPartyMode = selected || "headbands") => {
    const source = PACIN_PARTY_PROMPTS[mode];
    if (!source.length) { setCurrent(null); setMessage("No operator-provided prompts are available for this mode yet."); return; }
    setDecks((old) => {
      let remaining = old[mode].remaining.filter((n) => n < source.length);
      let used = old[mode].used.filter((n) => n < source.length);
      if (!remaining.length) {
        if (used.length && settings.repeats) { remaining = shuffle(used); used = []; setMessage("Deck exhausted — reshuffled the used prompts."); }
        else if (used.length) { remaining = shuffle(Array.from({ length: source.length }, (_, i) => i).filter((i) => !used.includes(i))); if (!remaining.length) { remaining = shuffle(Array.from({ length: source.length }, (_, i) => i)); used = []; setMessage("Deck exhausted — reshuffled the full supplied deck."); } }
        else remaining = shuffle(Array.from({ length: source.length }, (_, i) => i));
      }
      const index = remaining[0];
      remaining = remaining.slice(1); used = [...used, index];
      setCurrent(source[index]);
      setSeconds(settings.timer === "none" ? 0 : Number(settings.timer));
      setPaused(false);
      return { ...old, [mode]: { used, remaining } };
    });
  }, [selected, settings.repeats, settings.timer]);

  const resetDeck = () => { if (!selected) return; setDecks((old) => ({ ...old, [selected]: { used: [], remaining: [] } })); setCurrent(null); setMessage(`${modeLabel(selected)} deck reset.`); };
  const openMode = (id: PacinPartyMode) => { setSelected(id); setCurrent(null); setMessage(""); setScore({ a: 0, b: 0 }); };
  const played = selected ? decks[selected].used.length : 0;
  const availableCount = selected ? PACIN_PARTY_COUNTS[selected] : 0;
  const filtered = useMemo(() => !selected ? [] : PACIN_PARTY_PROMPTS[selected].filter((p) => settings.difficulty === "all" || p.difficulty.toLowerCase() === settings.difficulty), [selected, settings.difficulty]);

  const startDrawing = (event: React.PointerEvent<HTMLCanvasElement>) => { const c = canvasRef.current; if (!c) return; c.setPointerCapture(event.pointerId); drawing.current = true; const r = getBoundingClientRectSafe(c); const ctx = c.getContext("2d"); if (!ctx) return; ctx.strokeStyle = canvasColor; ctx.lineWidth = brush; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo((event.clientX-r.left)*c.width/r.width, (event.clientY-r.top)*c.height/r.height); };
  const draw = (event: React.PointerEvent<HTMLCanvasElement>) => { if (!drawing.current) return; const c = canvasRef.current; if (!c) return; const r = getBoundingClientRectSafe(c); const ctx = c.getContext("2d"); if (!ctx) return; ctx.lineTo((event.clientX-r.left)*c.width/r.width, (event.clientY-r.top)*c.height/r.height); ctx.stroke(); };
  const stopDrawing = () => { drawing.current = false; };

  return <main className="pacin-party-page">
    <header className="pacin-party-hero"><img src={LOGO} alt="PacinParty" /><div><p className="eyebrow">PACINPLAY · OPERATOR DECKS</p><h1>PacinParty</h1><p>Play together, one device.</p></div></header>
    {!selected ? <>
      <section className="pacin-party-settings"><h2>Party settings</h2><div className="party-settings-grid">
        <label>Teams<select value={settings.teams} onChange={(e) => setSettings({ ...settings, teams: e.target.value })}><option value="cooperative">Cooperative</option><option value="versus">Team A vs Team B</option><option value="turns">Take Turns</option></select></label>
        <label>Timer<select value={settings.timer} onChange={(e) => setSettings({ ...settings, timer: e.target.value })}><option value="30">30 seconds</option><option value="60">60 seconds</option><option value="90">90 seconds</option><option value="none">No timer</option></select></label>
        <label>Difficulty<select value={settings.difficulty} onChange={(e) => setSettings({ ...settings, difficulty: e.target.value })}><option value="all">All supplied</option><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></label>
        <label className="party-check"><input type="checkbox" checked={settings.sound} onChange={(e) => setSettings({ ...settings, sound: e.target.checked })} /> Sound on</label>
        <label className="party-check"><input type="checkbox" checked={settings.score} onChange={(e) => setSettings({ ...settings, score: e.target.checked })} /> Score on</label>
        <label className="party-check"><input type="checkbox" checked={settings.repeats} onChange={(e) => setSettings({ ...settings, repeats: e.target.checked })} /> Allow reshuffle</label>
      </div></section>
      <section className="pacin-party-cards"><div className="section-heading"><div><p className="eyebrow">FIVE MODES · LOCAL PLAY</p><h2>Choose a party mode</h2></div><span className="party-note">Operator supplied decks only</span></div>{MODES.map((mode) => { const count = PACIN_PARTY_COUNTS[mode.id]; return <article className={`party-mode-card ${count ? "" : "unavailable"}`} key={mode.id}><div className="party-mode-icon">{mode.icon}</div><h3>{mode.name}</h3><p>{count ? `${count} prompts loaded` : "No prompts loaded"}</p><small>{mode.help}</small><button disabled={!count} onClick={() => openMode(mode.id)}>{count ? "Play" : "Unavailable"}</button></article>; })}</section>
    </> : <section className="pacin-party-round">
      <div className="round-top"><button className="party-secondary" onClick={() => setSelected(null)}>← All modes</button><div><p className="eyebrow">{modeLabel(selected)} · PLAYED {played}/{availableCount}</p><h2>{modeLabel(selected)}</h2></div><button className="party-secondary" onClick={resetDeck}>Reset this deck</button></div>
      {message && <div className="party-toast" role="status">{message}</div>}
      {!current ? <div className="party-start"><p>{MODES.find((m) => m.id === selected)?.help}</p>{selected === "charades" && <p className="party-warning">This mode is waiting for an operator-provided deck. No replacement prompts were invented.</p>}<button className="party-primary" disabled={!filtered.length} onClick={() => nextPrompt(selected)}>Start round</button></div> : <>
        <div className="round-controls"><button className="party-secondary" onClick={() => setPaused(!paused)}>{paused ? "Resume" : "Pause"}</button><button className="party-secondary" onClick={() => { setCurrent(null); setPaused(false); }}>Restart</button><span className="round-timer">{settings.timer === "none" ? "No timer" : `${seconds}s`}</span>{settings.score && <span className="round-score">A {score.a} · B {score.b}</span>}</div>
        <div className="round-card"><p className="round-category">{current.category} · {current.difficulty}</p><h3 className={selected === "charades" || selected === "drawGuess" ? "actor-only" : ""}>{current.text.toUpperCase()}</h3>{selected === "headbands" && <p className="round-instruction">Show this word to the clue-giver. Teammates: give clues without saying the word.</p>}{selected === "twentyQuestions" && <p className="round-instruction">The thinker sees the answer. Ask Yes / No questions. {played % 20}/20</p>}{selected === "charades" && <p className="round-instruction">Actor only: act silently. Everyone else guesses.</p>}{selected === "drawGuess" && <p className="round-instruction">Drawer only: sketch it. Everyone else guesses.</p>}{selected === "categoryCountdown" && <p className="round-instruction">Name valid answers in this category before time runs out.</p>}
          {selected === "drawGuess" && <><canvas ref={canvasRef} width={720} height={480} className="party-canvas" onPointerDown={startDrawing} onPointerMove={draw} onPointerUp={stopDrawing} onPointerCancel={stopDrawing} /><div className="draw-tools"><input type="color" value={canvasColor} onChange={(e) => setCanvasColor(e.target.value)} /><input type="range" min="2" max="24" value={brush} onChange={(e) => setBrush(Number(e.target.value))} /><button className="party-secondary" onClick={resetCanvas}>Clear</button></div></>}
          {selected === "twentyQuestions" && <div className="question-buttons"><button onClick={() => setMessage("Yes")}>Yes</button><button onClick={() => setMessage("No")}>No</button><button onClick={() => setMessage("Hint requested")}>Hint</button><button onClick={() => setMessage(`Answer: ${current.text}`)}>Reveal</button></div>}
        </div>
        <div className="round-actions"><button className="party-primary" onClick={() => { setScore({ ...score, a: score.a + 1 }); nextPrompt(selected); }}>{selected === "categoryCountdown" ? "Valid" : "Correct / Got It"}</button><button className="party-secondary" onClick={() => nextPrompt(selected)}>Skip / Pass</button><button className="party-secondary" onClick={() => { setCurrent(null); setMessage("Turn ended — pass the device."); }}>End turn</button></div>
      </>}
    </section>}
  </main>;
}
