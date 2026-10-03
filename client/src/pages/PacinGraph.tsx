import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, CheckCircle2, Eraser, Lightbulb, Volume2, VolumeX } from "lucide-react";
import { useLocation } from "wouter";
import { PACINGRAPH_LOGO } from "@/const";
import { sounds } from "@/lib/sounds";
import { getUserAvatar, readUserProfile } from "@shared/userProfile";
import { createPacinGraphPuzzle, findPacinGraphConflicts, getPacinGraphHint, isPacinGraphSolved, PACINGRAPH_SIZE_REMOVALS, setPacinGraphValue, type PacinGraphDifficulty, type PacinGraphPuzzle, type PacinGraphSize } from "@shared/pacinGraph";

const DIFFICULTIES: PacinGraphDifficulty[] = ["easy", "medium", "hard"];
const SIZES: PacinGraphSize[] = [4, 6, 9];
const boxColumns = (size: PacinGraphSize) => size === 4 ? 2 : 3;
const boxRows = (size: PacinGraphSize) => size === 9 ? 3 : 2;

export default function PacinGraph() {
  const [, navigate] = useLocation();
  const [difficulty, setDifficulty] = useState<PacinGraphDifficulty>("medium");
  const [size, setSize] = useState<PacinGraphSize>(9);
  const [puzzle, setPuzzle] = useState<PacinGraphPuzzle>(() => createPacinGraphPuzzle("medium", Math.random, 9));
  const [selected, setSelected] = useState<number | null>(null);
  const [message, setMessage] = useState("Select a cell, then enter a number.");
  const [muted, setMuted] = useState(() => localStorage.getItem("pacingame:sound") === "false");
  const profile = useMemo(() => readUserProfile(), []);
  const avatar = getUserAvatar(profile.avatarId);
  const conflicts = useMemo(() => findPacinGraphConflicts(puzzle.current), [puzzle.current]);
  const selectedValue = selected === null ? 0 : puzzle.current[selected];

  const playSelect = () => { if (!muted) sounds.playPieceSelect(); };
  const startNewPuzzle = (nextDifficulty = difficulty, nextSize = size) => {
    setDifficulty(nextDifficulty);
    setSize(nextSize);
    setPuzzle(createPacinGraphPuzzle(nextDifficulty, Math.random, nextSize));
    setSelected(null);
    setMessage(`${nextSize}×${nextSize} ${nextDifficulty.toUpperCase()} world protocol initialized. ${PACINGRAPH_SIZE_REMOVALS[nextSize][nextDifficulty]} cells cleared.`);
    playSelect();
  };

  const enterNumber = (value: number) => {
    if (selected === null) { setMessage("Select an editable cell first."); return; }
    const result = setPacinGraphValue(puzzle, selected, value);
    if (!result.accepted) { setMessage("Fixed cells are locked. Select an empty operator cell."); if (!muted) sounds.playLoss(); return; }
    setPuzzle(result.puzzle);
    const nextConflicts = findPacinGraphConflicts(result.puzzle.current, result.puzzle.size);
    if (nextConflicts.has(selected)) { setMessage(`Conflict detected in this row, column, or ${boxRows(result.puzzle.size)}×${boxColumns(result.puzzle.size)} block.`); if (!muted) sounds.playLoss(); return; }
    if (isPacinGraphSolved(result.puzzle)) { setMessage("PROTOCOL COMPLETE: PacinGraph Cipher Solved."); if (!muted) sounds.playWin(); }
    else setMessage(value === 0 ? "Cell cleared." : "Entry accepted. Continue the pattern.");
    if (!muted) sounds.playMove();
  };

  const giveHint = () => {
    const hint = getPacinGraphHint(puzzle);
    if (!hint) { setMessage("No empty cells remain. Verify the grid."); return; }
    setSelected(hint.index);
    setMessage(`Hint: ${hint.value} belongs in R${Math.floor(hint.index / puzzle.size) + 1}C${hint.index % puzzle.size + 1}.`);
    if (!muted) sounds.playPieceSelect();
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key >= "1" && event.key <= String(puzzle.size)) enterNumber(Number(event.key));
      else if (event.key === "0" || event.key === "Backspace" || event.key === "Delete") enterNumber(0);
      else if (event.key === "ArrowUp" && selected !== null) setSelected(Math.max(0, selected - puzzle.size));
      else if (event.key === "ArrowDown" && selected !== null) setSelected(Math.min(puzzle.size * puzzle.size - 1, selected + puzzle.size));
      else if (event.key === "ArrowLeft" && selected !== null) setSelected(Math.max(0, selected - 1));
      else if (event.key === "ArrowRight" && selected !== null) setSelected(Math.min(puzzle.size * puzzle.size - 1, selected + 1));
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return <main className="pacingraph-shell">
    <header className="pacingraph-header">
      <button type="button" className="pacingraph-back" onClick={() => navigate("/")}><ArrowLeft size={16} /> PacinGame Hub</button>
      <div className="pacingraph-brand"><img src={PACINGRAPH_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><div><h1>PacinGraph</h1><p>TACTICAL SUDOKU PROTOCOL</p></div></div>
      <button type="button" className="pacingraph-sound" onClick={() => { const next = !muted; setMuted(next); localStorage.setItem("pacingame:sound", String(!next)); if (!next) sounds.playPieceSelect(); }} aria-label={muted ? "Enable PacinGraph sound" : "Mute PacinGraph sound"}>{muted ? <VolumeX size={17} /> : <Volume2 size={17} />}</button>
    </header>
    <section className="pacingraph-operator"><span className="pacingraph-avatar" style={{ borderColor: profile.badgeColor }}>{avatar.emoji}</span><span>OPERATOR: <b>{profile.name.toUpperCase()}</b></span><small>LOGIC · PATTERN · SOLVE</small></section>
    <div className="pacingraph-controls"><label>World board<select value={size} onChange={(event) => startNewPuzzle(difficulty, Number(event.target.value) as PacinGraphSize)}>{SIZES.map((item) => <option key={item} value={item}>{item}×{item} WORLD GRID</option>)}</select></label><label>Protocol difficulty<select value={difficulty} onChange={(event) => startNewPuzzle(event.target.value as PacinGraphDifficulty, size)}>{DIFFICULTIES.map((item) => <option key={item} value={item}>{item.toUpperCase()} · {PACINGRAPH_SIZE_REMOVALS[size][item]} REMOVED</option>)}</select></label><button type="button" onClick={() => startNewPuzzle()}><span>Reboot grid</span></button><button type="button" onClick={giveHint}><Lightbulb size={16} /> Hint</button></div>
    <section className="pacingraph-status" role="status"><span>{message}</span><small>{puzzle.current.filter(Boolean).length}/{puzzle.size * puzzle.size} cells populated · {conflicts.size ? `${conflicts.size} conflict cells` : "no conflicts"}</small></section>
    <div className={`pacingraph-grid size-${puzzle.size}`} role="grid" aria-label={`${puzzle.size} by ${puzzle.size} PacinGraph Sudoku grid`} style={{ gridTemplateColumns: `repeat(${puzzle.size}, minmax(0, 1fr))` }}>{puzzle.current.map((value, index) => { const row = Math.floor(index / puzzle.size); const column = index % puzzle.size; const selectedSame = selected !== null && value !== 0 && value === puzzle.current[selected]; const editable = !puzzle.fixed[index]; return <button key={index} type="button" role="gridcell" className={`pacingraph-cell ${puzzle.fixed[index] ? "fixed" : "editable"} ${selected === index ? "selected" : ""} ${selectedSame ? "highlight" : ""} ${conflicts.has(index) ? "error" : ""} ${column % boxColumns(puzzle.size) === boxColumns(puzzle.size) - 1 && column !== puzzle.size - 1 ? "box-right" : ""} ${row % boxRows(puzzle.size) === boxRows(puzzle.size) - 1 && row !== puzzle.size - 1 ? "box-bottom" : ""}`} onClick={() => { setSelected(index); playSelect(); }} aria-label={`Row ${row + 1}, column ${column + 1}${editable ? ", editable" : ", fixed"}${value ? `, ${value}` : ", empty"}`}>{value || ""}</button>; })}</div>
    <section className="pacingraph-numpad" aria-label="Sudoku number pad">{Array.from({ length: puzzle.size }, (_, index) => index + 1).map((value) => <button key={value} type="button" className={selectedValue === value ? "active" : ""} onClick={() => enterNumber(value)}>{value}</button>)}<button type="button" className="clear" onClick={() => enterNumber(0)}><Eraser size={17} /> Clear</button></section>
    {isPacinGraphSolved(puzzle) && <div className="pacingraph-success" role="status"><CheckCircle2 size={18} /><b>GRID SECURED</b><span>Operator pattern complete.</span><button type="button" onClick={() => startNewPuzzle()}>Next grid</button></div>}
    <footer className="pacingraph-footer">PacinGame Mind & Puzzle · Keyboard arrows and number keys supported</footer>
  </main>;
}
