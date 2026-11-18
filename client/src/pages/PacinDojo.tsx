import { ArrowLeft, Brain, Crosshair, RotateCcw, Sparkles, Target, Trophy } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { PACIN3_LOGO } from "@/const";

type Drill = "memory" | "timing" | "capture";

const DRILLS: Record<Drill, { title: string; prompt: string; skill: string }> = {
  memory: { title: "Memory Board", prompt: "Choose the matching pair from the four-card board.", skill: "Recall and visual tracking" },
  timing: { title: "Timing Gate", prompt: "Tap the gate when the moving marker enters the target zone.", skill: "Reaction timing and control" },
  capture: { title: "Capture Drill", prompt: "Select the highlighted attacker, then choose the legal landing square.", skill: "Tactical capture planning" },
};

export default function PacinDojo() {
  const [, navigate] = useLocation();
  const [drill, setDrill] = useState<Drill>("memory");
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const current = DRILLS[drill];

  const completeDrill = () => {
    setScore((value) => value + 10);
    setRound((value) => value + 1);
    try { localStorage.setItem("pacin_dojo_state", JSON.stringify({ drill, round: round + 1, score: score + 10, active: true })); } catch { /* local mode remains playable */ }
  };

  const reset = () => {
    setRound(1);
    setScore(0);
    try { localStorage.removeItem("pacin_dojo_state"); } catch { /* optional persistence */ }
  };

  return (
    <main className="module-safe-screen">
      <section className="module-card pacin-dojo-card">
        <header className="module-card-header">
          <button type="button" className="module-inline-back" onClick={() => navigate("/")}><ArrowLeft size={15} /> Hub</button>
          <img src={PACIN3_LOGO} alt="PacinGuy Productions- PcinGame Universe" />
          <div><small>CARD TABLE · TRAINING DRILLS</small><h1>PacinDojo</h1></div>
        </header>
        <p>Short, replayable drills for Pacin card and board modules. Practice recall, timing, and tactical choices without entering a full-length match.</p>
        <nav className="module-actions" aria-label="PacinDojo drill selection">
          {(Object.keys(DRILLS) as Drill[]).map((key) => <button type="button" key={key} className={drill === key ? "selected" : ""} onClick={() => setDrill(key)}>{key === "memory" ? <Brain size={15} /> : key === "timing" ? <Target size={15} /> : <Crosshair size={15} />} {DRILLS[key].title}</button>)}
        </nav>
        <section className="pacin-dojo-drill" aria-live="polite">
          <div className="pacin-dojo-drill-head"><span><Sparkles size={15} /> DRILL {round}</span><b>{score} XP</b></div>
          <h2>{current.title}</h2>
          <p>{current.prompt}</p>
          <small>Skill focus: {current.skill}</small>
          <button type="button" onClick={completeDrill}>Complete Drill <Trophy size={15} /></button>
        </section>
        <footer><button type="button" onClick={reset}><RotateCcw size={13} /> Reset local practice</button><span>Training progress stays on this device.</span></footer>
      </section>
    </main>
  );
}
