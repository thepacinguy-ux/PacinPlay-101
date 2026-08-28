import { useMemo, useState } from "react";
import { ArrowLeft, Brain, CheckCircle2, HelpCircle, Volume2, VolumeX } from "lucide-react";
import DynamicJoystick, { type JoystickVector } from "@/components/DynamicJoystick";
import { useLocation } from "wouter";
import ProductionCredit from "@/components/ProductionCredit";
import { PACINPUZZLE_LOGO } from "@/const";
import { AI_HELP_QUOTES, createAssemblyOrder, createCapitalScavenge, generateFlashcard, createFlashcardReport, createFlashcardTracker, createWordSearch, getPuzzleModeLabel, getStraightPath, recordFlashcardAnswer, swapAssemblyPieces, toggleWordSearchCell, CROSSWORD_CLUES, CROSSWORD_LAYOUT, type Flashcard, type FlashcardTracker, type PuzzleMode } from "@shared/pacinPuzzle";

export default function PacinPuzzle() {
  const [, navigate] = useLocation();
  const [mode, setMode] = useState<PuzzleMode>("crossword");
  const [crossword, setCrossword] = useState<string[]>(Array(15).fill(""));
  const [selectedCells, setSelectedCells] = useState<number[]>([]);
  const [capitalPuzzle, setCapitalPuzzle] = useState(() => createCapitalScavenge(7));
  const [capitalFirstCell, setCapitalFirstCell] = useState<number | null>(null);
  const [capitalFound, setCapitalFound] = useState<string[]>([]);
  const [assembly, setAssembly] = useState<number[]>(() => createAssemblyOrder());
  const [assemblySelection, setAssemblySelection] = useState<number | null>(null);
  const [assemblyCelebrated, setAssemblyCelebrated] = useState(false);
  const [wordCursor, setWordCursor] = useState(0);
  const [joystickEnabled, setJoystickEnabled] = useState(true);
  const [aiDialogue, setAiDialogue] = useState("Operator, I am Knight-Vanguard. Tap here to request a tactical clue.");
  const [muted, setMuted] = useState(() => localStorage.getItem("pacingame:sound") === "false");
  const [tone] = useState(() => typeof window !== "undefined" && "AudioContext" in window ? new AudioContext() : null);
  const [grade, setGrade] = useState<number | null>(null);
  const [card, setCard] = useState<Flashcard | null>(null);
  const [tracker, setTracker] = useState<FlashcardTracker>(() => createFlashcardTracker());
  const [answered, setAnswered] = useState<string | null>(null);
  const [answerInput, setAnswerInput] = useState("");
  const [flashFeedback, setFlashFeedback] = useState<string | null>(null);
  const letters = useMemo(() => createWordSearch(11), []);
  const playTone = (frequency = 500) => { if (muted || !tone) return; try { const oscillator = tone.createOscillator(); const gain = tone.createGain(); oscillator.frequency.value = frequency; gain.gain.value = 0.04; oscillator.connect(gain).connect(tone.destination); oscillator.start(); oscillator.stop(tone.currentTime + 0.08); } catch { /* optional audio */ } };
  const switchMode = (next: PuzzleMode) => { setMode(next); if (next === "assembly") setAssemblyCelebrated(false); setAiDialogue(`Switched to ${getPuzzleModeLabel(next)}.`); playTone(420); };
  const requestHelp = () => { const quote = AI_HELP_QUOTES[(Date.now() >> 8) % AI_HELP_QUOTES.length]; setAiDialogue(`Operator, ${quote}`); playTone(720); };
  const launchGrade = (nextGrade: number) => { setGrade(nextGrade); setCard(generateFlashcard(nextGrade, tracker.totalAttempted + nextGrade)); setAnswered(null); setAnswerInput(""); setFlashFeedback(null); setMode("flashcards"); playTone(540); };
  const submitFlashcard = (value = answerInput) => {
    if (!card || answered !== null || grade === null || !value.trim()) return;
    const response = value.trim().toUpperCase(); const correct = response === card.correctAnswer.toUpperCase();
    setAnswered(response); setTracker((current) => recordFlashcardAnswer(current, grade, correct));
    setFlashFeedback(correct ? "Correct. Signal aligned—carry that reasoning into the next card." : `Not quite. The aligned response is ${card.correctAnswer}. Review the prompt, then continue with the next card.`);
    playTone(correct ? 780 : 220);
  };
  const nextFlashcard = () => { if (!grade) return; setCard(generateFlashcard(grade, tracker.totalAttempted + grade + 1)); setAnswered(null); setAnswerInput(""); setFlashFeedback(null); playTone(540); };
  const handleCapitalCell = (index: number) => {
    if (capitalFirstCell === null) { setCapitalFirstCell(index); playTone(480); return; }
    const path = getStraightPath(capitalFirstCell, index);
    const word = path.map((cell) => capitalPuzzle.letters[cell]).join("");
    const reverse = word.split("").reverse().join("");
    const found = capitalPuzzle.words.find((candidate) => candidate === word || candidate === reverse);
    if (found && !capitalFound.includes(found)) { setCapitalFound((current) => [...current, found]); setAiDialogue(`${found} secured. Capital bond reward logged.`); playTone(820); }
    else if (!found) { setAiDialogue(path.length > 0 ? "No aligned pet-care word in that path. Try a straight horizontal or vertical line." : "Capital Scavenge requires a horizontal or vertical path."); playTone(220); }
    setCapitalFirstCell(null);
  };
  const resetPuzzle = () => {
    if (mode === "crossword") setCrossword(Array(15).fill(""));
    if (mode === "wordsearch") { setSelectedCells([]); setWordCursor(0); }
    if (mode === "capital") { setCapitalPuzzle(createCapitalScavenge(Date.now())); setCapitalFirstCell(null); setCapitalFound([]); }
    if (mode === "assembly") { setAssembly(createAssemblyOrder()); setAssemblySelection(null); setAssemblyCelebrated(false); }
    if (mode === "flashcards") { setGrade(null); setCard(null); setTracker(createFlashcardTracker()); setAnswered(null); setAnswerInput(""); setFlashFeedback(null); }
    setAiDialogue(`${getPuzzleModeLabel(mode)} reset. New local challenge ready.`); playTone(360);
  };
  const celebrateAssembly = () => {
    if (assemblyCelebrated) return; setAssemblyCelebrated(true); setAiDialogue("Assembly aligned. Cool cool cool."); playTone(980);
    if (muted || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try { const voice = new SpeechSynthesisUtterance("cool cool cool"); voice.rate = 0.76; voice.pitch = 0.42; voice.volume = 0.72; window.speechSynthesis.cancel(); window.speechSynthesis.speak(voice); } catch { /* Voice is optional. */ }
  };
  const moveWordCursor = (vector: JoystickVector) => {
    const horizontal = Math.abs(vector.x) > Math.abs(vector.y) && Math.abs(vector.x) > 0.28 ? Math.sign(vector.x) : 0;
    const vertical = Math.abs(vector.y) >= Math.abs(vector.x) && Math.abs(vector.y) > 0.28 ? Math.sign(vector.y) : 0;
    if (!horizontal && !vertical) return;
    setWordCursor((current) => { const row = Math.floor(current / 8); const col = current % 8; const nextRow = Math.max(0, Math.min(7, row + vertical)); const nextCol = Math.max(0, Math.min(7, col + horizontal)); const next = nextRow * 8 + nextCol; setSelectedCells((selected) => toggleWordSearchCell(selected, next)); return next; });
    playTone(500);
  };

  return <main className="pacinpuzzle-shell">
    <header className="pacinpuzzle-hud"><button type="button" className="pacinpuzzle-back" onClick={() => navigate("/")}><ArrowLeft size={16} /> PacinGame Hub</button><div className="pacinpuzzle-title"><img src={PACINPUZZLE_LOGO} alt="PacinPuzzle" /><div><h1>Cognitive Crypt</h1><span>PUZZLE MATRIX</span></div></div><button type="button" className="pacinpuzzle-sound" onClick={() => { const next = !muted; setMuted(next); localStorage.setItem("pacingame:sound", String(!next)); if (!next) playTone(600); }} aria-label={muted ? "Enable Cognitive Crypt sound" : "Mute Cognitive Crypt sound"}>{muted ? <VolumeX size={16} /> : <Volume2 size={16} />}</button></header>
    <nav className="pacinpuzzle-nav" aria-label="Puzzle modes">{(["crossword", "wordsearch", "capital", "assembly", "flashcards"] as PuzzleMode[]).map((item) => <button key={item} type="button" className={mode === item ? "active" : ""} onClick={() => switchMode(item)}>{getPuzzleModeLabel(item)}</button>)}</nav>
    <div className="pacinpuzzle-global-controls"><button type="button" className="pacinpuzzle-command" onClick={resetPuzzle}>Reset {getPuzzleModeLabel(mode)}</button></div>
    <section className="pacinpuzzle-stage">
      {mode === "crossword" && <div className="pacinpuzzle-view"><div className="pacinpuzzle-clue"><strong>CLUES</strong>{CROSSWORD_CLUES.map((clue) => <p key={`${clue.direction}-${clue.number}`}><b>{clue.direction} {clue.number}.</b> {clue.text}</p>)}</div><div className="pacinpuzzle-crossword" aria-label="Crossword grid">{CROSSWORD_LAYOUT.flatMap((row, rowIndex) => row.map((cell, colIndex) => { const index = rowIndex * 5 + colIndex; return cell ? <label key={index} className="pacinpuzzle-cw-cell"><input value={crossword[index]} maxLength={1} aria-label={`Crossword cell ${index + 1}`} onChange={(event) => setCrossword((current) => current.map((value, cellIndex) => cellIndex === index ? event.target.value.toUpperCase() : value))} /></label> : <span key={index} className="pacinpuzzle-cw-cell black" />; }))}</div><button type="button" className="pacinpuzzle-helper" onClick={requestHelp}><span className="pacinpuzzle-helper-avatar">♞</span><span>{aiDialogue}</span><HelpCircle size={18} /></button></div>}
      {mode === "wordsearch" && <div className="pacinpuzzle-view"><p className="pacinpuzzle-kicker">TACTICAL PERIMETER SCAN · EARTH PROTOCOL</p><div className="pacinpuzzle-control-row"><button type="button" className="pacinpuzzle-command" onClick={() => setJoystickEnabled((current) => !current)}>{joystickEnabled ? "Disable joystick" : "Enable joystick"}</button><span className="pacinpuzzle-cursor-readout">Cursor {wordCursor + 1}/64</span></div><div className="pacinpuzzle-word-grid" aria-label="Word search grid">{letters.map((letter, index) => <button key={index} type="button" className={`${selectedCells.includes(index) ? "selected" : ""} ${wordCursor === index ? "cursor" : ""}`} onClick={() => { setWordCursor(index); setSelectedCells((current) => toggleWordSearchCell(current, index)); playTone(480); }} aria-label={`Letter ${letter}, cell ${index + 1}`}>{letter}</button>)}</div><DynamicJoystick enabled={joystickEnabled} onCommit={moveWordCursor} label="Earth Protocol dynamic joystick" /><div className="pacinpuzzle-wordbank"><span className={selectedCells.length >= 7 ? "found" : ""}>RIPOSTE</span><span className={selectedCells.length >= 12 ? "found" : ""}>MACRO</span><span className={selectedCells.length >= 18 ? "found" : ""}>SLUDGE</span></div></div>}
      {mode === "capital" && <div className="pacinpuzzle-view"><p className="pacinpuzzle-kicker">7. CAPITAL SCAVENGE · WORD SEARCH · GRADE 4</p><p className="pacinpuzzle-instruction">Find five pet-care words. Tap the first letter, then the last letter. Horizontal or vertical only.</p><div className="pacinpuzzle-word-grid" aria-label="Capital Scavenge word search">{capitalPuzzle.letters.map((letter, index) => { const foundCell = capitalFound.some((word) => capitalPuzzle.paths[word]?.includes(index)); const selected = capitalFirstCell === index; return <button key={index} type="button" className={`${foundCell ? "found" : ""} ${selected ? "select" : ""}`} onClick={() => handleCapitalCell(index)} aria-label={`Capital Scavenge letter ${letter}, cell ${index + 1}`}>{letter}</button>; })}</div><div className="pacinpuzzle-wordbank">{capitalPuzzle.words.map((word) => <span key={word} className={capitalFound.includes(word) ? "found" : ""}>{word}</span>)}</div><p className="pacinpuzzle-card-progress">Words secured: {capitalFound.length}/{capitalPuzzle.words.length} · Bond reward: +{capitalFound.length * 5}</p><div className="pacinpuzzle-command-row"><button type="button" className="pacinpuzzle-command primary" onClick={resetPuzzle}>New Capital Scavenge puzzle</button><span className="pacinpuzzle-cursor-readout">Straight lines only</span></div></div>}
      {mode === "assembly" && <div className="pacinpuzzle-view"><p className="pacinpuzzle-kicker assembly">RECONSTRUCT FRAGMENTED ASSET</p><div className="pacinpuzzle-assembly" aria-label="Assembly puzzle">{assembly.map((piece, index) => <button key={index} type="button" className={assemblySelection === index ? "selected" : ""} onClick={() => { if (assemblySelection === null) setAssemblySelection(index); else { const next = swapAssemblyPieces(assembly, assemblySelection, index); setAssembly(next); setAssemblySelection(null); playTone(640); if (next.every((value, position) => value === position)) celebrateAssembly(); } }} style={{ backgroundImage: `url(${PACINPUZZLE_LOGO})`, backgroundPosition: `${-(piece % 3) * 50}% ${-Math.floor(piece / 3) * 50}%` }} aria-label={`Assembly fragment ${piece + 1}`} />)}</div><div className="pacinpuzzle-control-row"><button type="button" className="pacinpuzzle-command" onClick={() => { setAssembly(createAssemblyOrder()); setAssemblySelection(null); setAssemblyCelebrated(false); }}>Reset assembly</button>{assemblyCelebrated && <strong className="pacinpuzzle-celebration" role="status">COOL COOL COOL</strong>}</div><p className="pacinpuzzle-instruction">Tap two fragments to swap their positions.</p></div>}
      {mode === "flashcards" && <div className="pacinpuzzle-view pacinpuzzle-flashcards"><div className="pacinpuzzle-flash-head"><div><p className="pacinpuzzle-kicker flash">TACTICAL COGNITIVE CALIBRATION</p><h2>Flashcard Matrix</h2><p>{grade ? `Active: Grade ${grade}` : "Select Grade Level"}</p></div><button type="button" className="pacinpuzzle-report" onClick={() => setCard(null)}><CheckCircle2 size={15} /> Pull Report</button></div>{card && grade ? <div className="pacinpuzzle-flashcard"><div className="pacinpuzzle-card-graphic">{card.graphicLabel}</div><div className="pacinpuzzle-card-question">{card.question}</div><label className="pacinpuzzle-answer-label">OPERATOR RESPONSE<input value={answerInput} disabled={answered !== null} onChange={(event) => setAnswerInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") submitFlashcard(); }} autoComplete="off" aria-label="Flashcard answer" /></label><div className="pacinpuzzle-command-row"><button type="button" className="pacinpuzzle-command primary" onClick={() => submitFlashcard()} disabled={answered !== null || !answerInput.trim()}>Submit answer</button><button type="button" className="pacinpuzzle-command" onClick={() => { setAnswerInput(""); setFlashFeedback(null); }}>Clear</button><button type="button" className="pacinpuzzle-command" onClick={nextFlashcard} disabled={answered === null}>Next card</button></div>{flashFeedback && <p className={`pacinpuzzle-feedback ${answered === card.correctAnswer ? "success" : "correction"}`} role="status">{flashFeedback}</p>}<p className="pacinpuzzle-card-progress">Cards attempted: {tracker.totalAttempted} · Correct: {tracker.correctAnswers}</p></div> : <><p className="pacinpuzzle-instruction">Choose a grade to launch a local procedural card set.</p><div className="pacinpuzzle-grade-grid">{Array.from({ length: 12 }, (_, index) => index + 1).map((item) => <button key={item} type="button" onClick={() => launchGrade(item)}>GR {item}</button>)}</div></>}{tracker.totalAttempted > 0 && <pre className="pacinpuzzle-report-box">{createFlashcardReport(tracker)}</pre>}</div>}
    </section>
    <div className="pacinpuzzle-terminal"><Brain size={14} /> <span>COGNITIVE CRYPT ONLINE · {getPuzzleModeLabel(mode).toUpperCase()} ACTIVE</span></div>
    <ProductionCredit />
  </main>;
}
