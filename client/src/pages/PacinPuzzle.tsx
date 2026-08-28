import { useMemo, useState } from "react";
import { ArrowLeft, Brain, CheckCircle2, HelpCircle, Volume2, VolumeX } from "lucide-react";
import { useLocation } from "wouter";
import ProductionCredit from "@/components/ProductionCredit";
import { PACINPUZZLE_LOGO } from "@/const";
import { AI_HELP_QUOTES, createAssemblyOrder, generateFlashcard, createFlashcardReport, createFlashcardTracker, createWordSearch, getPuzzleModeLabel, recordFlashcardAnswer, swapAssemblyPieces, toggleWordSearchCell, CROSSWORD_LAYOUT, type Flashcard, type FlashcardTracker, type PuzzleMode } from "@shared/pacinPuzzle";

export default function PacinPuzzle() {
  const [, navigate] = useLocation();
  const [mode, setMode] = useState<PuzzleMode>("crossword");
  const [crossword, setCrossword] = useState<string[]>(Array(15).fill(""));
  const [selectedCells, setSelectedCells] = useState<number[]>([]);
  const [assembly, setAssembly] = useState<number[]>(() => createAssemblyOrder());
  const [assemblySelection, setAssemblySelection] = useState<number | null>(null);
  const [aiDialogue, setAiDialogue] = useState("Operator, I am Knight-Vanguard. Tap here to request a tactical clue.");
  const [muted, setMuted] = useState(() => localStorage.getItem("pacingame:sound") === "false");
  const [tone] = useState(() => typeof window !== "undefined" && "AudioContext" in window ? new AudioContext() : null);
  const [grade, setGrade] = useState<number | null>(null);
  const [card, setCard] = useState<Flashcard | null>(null);
  const [tracker, setTracker] = useState<FlashcardTracker>(() => createFlashcardTracker());
  const [answered, setAnswered] = useState<string | null>(null);
  const letters = useMemo(() => createWordSearch(11), []);
  const playTone = (frequency = 500) => { if (muted || !tone) return; try { const oscillator = tone.createOscillator(); const gain = tone.createGain(); oscillator.frequency.value = frequency; gain.gain.value = 0.04; oscillator.connect(gain).connect(tone.destination); oscillator.start(); oscillator.stop(tone.currentTime + 0.08); } catch { /* optional audio */ } };
  const switchMode = (next: PuzzleMode) => { setMode(next); setAiDialogue(`Switched to ${getPuzzleModeLabel(next)}.`); playTone(420); };
  const requestHelp = () => { const quote = AI_HELP_QUOTES[(Date.now() >> 8) % AI_HELP_QUOTES.length]; setAiDialogue(`Operator, ${quote}`); playTone(720); };
  const launchGrade = (nextGrade: number) => { setGrade(nextGrade); setCard(generateFlashcard(nextGrade, tracker.totalAttempted + nextGrade)); setAnswered(null); setMode("flashcards"); playTone(540); };
  const answerCard = (option: string) => {
    if (!card || answered !== null || grade === null) return;
    const correct = option === card.correctAnswer;
    setAnswered(option); setTracker((current) => recordFlashcardAnswer(current, grade, correct)); playTone(correct ? 780 : 220);
    window.setTimeout(() => { setCard(generateFlashcard(grade, tracker.totalAttempted + grade + 1)); setAnswered(null); }, 850);
  };

  return <main className="pacinpuzzle-shell">
    <header className="pacinpuzzle-hud"><button type="button" className="pacinpuzzle-back" onClick={() => navigate("/")}><ArrowLeft size={16} /> PacinGame Hub</button><div className="pacinpuzzle-title"><img src={PACINPUZZLE_LOGO} alt="PacinPuzzle" /><div><h1>Cognitive Crypt</h1><span>PUZZLE MATRIX</span></div></div><button type="button" className="pacinpuzzle-sound" onClick={() => { const next = !muted; setMuted(next); localStorage.setItem("pacingame:sound", String(!next)); if (!next) playTone(600); }} aria-label={muted ? "Enable Cognitive Crypt sound" : "Mute Cognitive Crypt sound"}>{muted ? <VolumeX size={16} /> : <Volume2 size={16} />}</button></header>
    <nav className="pacinpuzzle-nav" aria-label="Puzzle modes">{(["crossword", "wordsearch", "assembly", "flashcards"] as PuzzleMode[]).map((item) => <button key={item} type="button" className={mode === item ? "active" : ""} onClick={() => switchMode(item)}>{getPuzzleModeLabel(item)}</button>)}</nav>
    <section className="pacinpuzzle-stage">
      {mode === "crossword" && <div className="pacinpuzzle-view"><div className="pacinpuzzle-clue"><strong>ACROSS:</strong> 1. Kinetic defense maneuver.<br /><strong>DOWN:</strong> 1. Digital mental fatigue.</div><div className="pacinpuzzle-crossword" aria-label="Crossword grid">{CROSSWORD_LAYOUT.flatMap((row, rowIndex) => row.map((cell, colIndex) => { const index = rowIndex * 5 + colIndex; return cell ? <label key={index} className="pacinpuzzle-cw-cell"><input value={crossword[index]} maxLength={1} aria-label={`Crossword cell ${index + 1}`} onChange={(event) => setCrossword((current) => current.map((value, cellIndex) => cellIndex === index ? event.target.value.toUpperCase() : value))} /></label> : <span key={index} className="pacinpuzzle-cw-cell black" />; }))}</div><button type="button" className="pacinpuzzle-helper" onClick={requestHelp}><span className="pacinpuzzle-helper-avatar">♞</span><span>{aiDialogue}</span><HelpCircle size={18} /></button></div>}
      {mode === "wordsearch" && <div className="pacinpuzzle-view"><p className="pacinpuzzle-kicker">TACTICAL PERIMETER SCAN</p><div className="pacinpuzzle-word-grid" aria-label="Word search grid">{letters.map((letter, index) => <button key={index} type="button" className={selectedCells.includes(index) ? "selected" : ""} onClick={() => { setSelectedCells((current) => toggleWordSearchCell(current, index)); playTone(480); }} aria-label={`Letter ${letter}, cell ${index + 1}`}>{letter}</button>)}</div><div className="pacinpuzzle-wordbank"><span className={selectedCells.length >= 7 ? "found" : ""}>RIPOSTE</span><span className={selectedCells.length >= 12 ? "found" : ""}>MACRO</span><span className={selectedCells.length >= 18 ? "found" : ""}>SLUDGE</span></div></div>}
      {mode === "assembly" && <div className="pacinpuzzle-view"><p className="pacinpuzzle-kicker assembly">RECONSTRUCT FRAGMENTED ASSET</p><div className="pacinpuzzle-assembly" aria-label="Assembly puzzle">{assembly.map((piece, index) => <button key={index} type="button" className={assemblySelection === index ? "selected" : ""} onClick={() => { if (assemblySelection === null) setAssemblySelection(index); else { setAssembly(swapAssemblyPieces(assembly, assemblySelection, index)); setAssemblySelection(null); playTone(640); } }} style={{ backgroundImage: `url(${PACINPUZZLE_LOGO})`, backgroundPosition: `${-(piece % 3) * 50}% ${-Math.floor(piece / 3) * 50}%` }} aria-label={`Assembly fragment ${piece + 1}`} />)}</div><p className="pacinpuzzle-instruction">Tap two fragments to swap their positions.</p></div>}
      {mode === "flashcards" && <div className="pacinpuzzle-view pacinpuzzle-flashcards"><div className="pacinpuzzle-flash-head"><div><p className="pacinpuzzle-kicker flash">TACTICAL COGNITIVE CALIBRATION</p><h2>Flashcard Matrix</h2><p>{grade ? `Active: Grade ${grade}` : "Select Grade Level"}</p></div><button type="button" className="pacinpuzzle-report" onClick={() => setCard(null)}><CheckCircle2 size={15} /> Pull Report</button></div>{card && grade ? <div className="pacinpuzzle-flashcard"><div className="pacinpuzzle-card-graphic">{card.graphicLabel}</div><div className="pacinpuzzle-card-question">{card.question}</div><div className="pacinpuzzle-mc-grid">{card.options.map((option) => <button key={option} type="button" disabled={answered !== null} className={answered === option ? option === card.correctAnswer ? "correct" : "wrong" : answered !== null && option === card.correctAnswer ? "correct" : ""} onClick={() => answerCard(option)}>{option}</button>)}</div></div> : <><p className="pacinpuzzle-instruction">Choose a grade to launch a local procedural card set.</p><div className="pacinpuzzle-grade-grid">{Array.from({ length: 12 }, (_, index) => index + 1).map((item) => <button key={item} type="button" onClick={() => launchGrade(item)}>GR {item}</button>)}</div></>}{tracker.totalAttempted > 0 && <pre className="pacinpuzzle-report-box">{createFlashcardReport(tracker)}</pre>}</div>}
    </section>
    <div className="pacinpuzzle-terminal"><Brain size={14} /> <span>COGNITIVE CRYPT ONLINE · {getPuzzleModeLabel(mode).toUpperCase()} ACTIVE</span></div>
    <ProductionCredit />
  </main>;
}
