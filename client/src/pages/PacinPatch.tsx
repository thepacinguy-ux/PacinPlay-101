import { useEffect, useRef, useState, type TouchEvent } from "react";
import { ArrowLeft, CircleDot, Focus, Play, RotateCcw, Square, Volume2, VolumeX, Wind } from "lucide-react";
import { Link } from "wouter";
import { PACINPATCH_LOGO, PACINPATCH_TRUTH_FOCUS_ART } from "@/const";
import { PACIN_PATCH_QUADRANTS, beginPacinPatchBreathing, countLockedPacinPatchQuadrants, createPacinPatchState, getPacinPatchBreathingLabel, isPacinPatchBreathing, lockPacinPatchQuadrant, resetPacinPatch, type PacinPatchQuadrantId, type PacinPatchState } from "@shared/pacinPatch";

const QUADRANT_IDS: PacinPatchQuadrantId[] = [1, 2, 3, 4];

export default function PacinPatch() {
  const [state, setState] = useState<PacinPatchState>(() => createPacinPatchState());
  const [now, setNow] = useState(() => Date.now());
  const [session, setSession] = useState<"idle" | "active" | "ended">("idle");
  const [muted, setMuted] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const touchStart = useRef({ x: 0, y: 0 });
  const voicePhaseRef = useRef(-1);

  const speak = (message: string) => {
    if (muted || typeof window === "undefined" || !("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.volume = 0.28;
    utterance.rate = 0.82;
    utterance.pitch = 0.92;
    window.speechSynthesis.speak(utterance);
  };

  const lock = (id: PacinPatchQuadrantId, label: string) => {
    if (session !== "active") return;
    setState((current) => lockPacinPatchQuadrant(current, id, label));
  };

  const startSession = () => {
    if (session === "active") return;
    setSession("active");
    speak("Begin");
  };

  const endSession = () => {
    if (session !== "active") return;
    setSession("ended");
    speak("This session has ended");
  };

  const reset = () => {
    voicePhaseRef.current = -1;
    setSession("idle");
    setState(resetPacinPatch());
    setNow(Date.now());
  };

  useEffect(() => {
    if (session !== "active" || !state.isFullyLocked || state.breathingStartedAt !== null) return;
    const timer = window.setTimeout(() => setState((current) => beginPacinPatchBreathing(current, Date.now())), 500);
    return () => window.clearTimeout(timer);
  }, [session, state.isFullyLocked, state.breathingStartedAt]);

  useEffect(() => {
    if (session !== "active" || !state.breathingStartedAt) return;
    const timer = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(timer);
  }, [session, state.breathingStartedAt]);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const id = ({ "1": 1, "2": 2, "3": 3, "4": 4 } as Record<string, PacinPatchQuadrantId | undefined>)[event.key];
      if (!id) return;
      event.preventDefault();
      const quadrant = PACIN_PATCH_QUADRANTS.find((item) => item.id === id);
      if (quadrant) lock(quadrant.id, quadrant.label);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  });

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    const touch = event.changedTouches[0];
    touchStart.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const touch = event.changedTouches[0];
    if (Math.hypot(touch.clientX - touchStart.current.x, touch.clientY - touchStart.current.y) > 24) return;
    const target = event.currentTarget.getBoundingClientRect();
    const x = touch.clientX - target.left;
    const y = touch.clientY - target.top;
    const id: PacinPatchQuadrantId = y < target.height / 2 ? (x < target.width / 2 ? 1 : 2) : (x < target.width / 2 ? 3 : 4);
    const quadrant = PACIN_PATCH_QUADRANTS.find((item) => item.id === id);
    if (quadrant) lock(quadrant.id, quadrant.label);
  };

  const lockedCount = countLockedPacinPatchQuadrants(state);
  const breathing = session === "active" && isPacinPatchBreathing(state);
  const breathingElapsed = breathing ? Math.max(0, now - (state.breathingStartedAt ?? now)) : 0;
  const cycleProgress = breathing ? Math.min(100, ((breathingElapsed % 16000) / 16000) * 100) : (lockedCount / 4) * 100;
  const remainingSeconds = breathing ? Math.max(0, 16 - Math.floor((breathingElapsed % 16000) / 1000)) : 16;
  const breathingLabel = breathing ? getPacinPatchBreathingLabel(breathingElapsed) : session === "ended" ? "SESSION ENDED" : "READY WHEN ALIGNED";

  useEffect(() => {
    if (muted) window.speechSynthesis?.cancel();
  }, [muted]);

  useEffect(() => () => {
    window.speechSynthesis?.cancel();
  }, []);

  useEffect(() => {
    if (!breathing) {
      voicePhaseRef.current = -1;
      return;
    }
    if (muted) return;
    const phase = Math.floor((breathingElapsed % 16000) / 4000);
    if (phase === voicePhaseRef.current) return;
    voicePhaseRef.current = phase;
    speak(["Breathe in", "Hold", "Breathe out", "Hold"][phase] ?? "Breathe");
  }, [breathing, breathingElapsed, muted]);

  return (
    <main className="patch-shell">
      <div className="patch-cosmos" aria-hidden="true"><span className="patch-star patch-star-a" /><span className="patch-star patch-star-b" /><span className="patch-star patch-star-c" /><span className="patch-star patch-star-d" /><span className="patch-star patch-star-e" /><span className="patch-star patch-star-f" /><span className="patch-star patch-star-g" /><span className="patch-star patch-star-h" /></div>
      <header className="patch-topbar">
        <Link href="/" className="patch-back"><ArrowLeft size={16} /> Hub</Link>
        <div className="patch-brand"><img src={PACINPATCH_LOGO} alt="PacinPatch" /><div><strong>PACIN<span>PATCH</span></strong><small>NODE 17 / THE ALIGNMENT GRID</small></div></div>
        <div className="patch-topbar-actions"><button type="button" onClick={() => setMuted((value) => !value)} aria-label={muted ? "Enable PacinPatch voice" : "Mute PacinPatch voice"}>{muted ? <VolumeX size={16} /> : <Volume2 size={16} />}</button><button type="button" className="patch-reset-mini" onClick={reset} aria-label="Reset PacinPatch"><RotateCcw size={16} /></button></div>
      </header>

      <section className="patch-intro">
        <div className="patch-eyebrow"><CircleDot size={14} /> PACINPATCH PROTOCOL</div>
        <h1>Secure the <strong>perimeter.</strong></h1>
        <p>Tap Dream / Desire, Positive, Now, and Real to acknowledge every quadrant inside the boundary of Truth.</p>
        <button type="button" className={`patch-focus-toggle ${focusMode ? "active" : ""}`} onClick={() => setFocusMode((value) => !value)} aria-pressed={focusMode}><Focus size={15} /> {focusMode ? "Exit Focus mode" : "Enter Focus mode"}</button>
      </section>

      <section className="patch-status" aria-live="polite"><div className="patch-session-meter"><span>SESSION TIMER</span><strong>{String(Math.floor(remainingSeconds / 60)).padStart(2, "0")}:{String(remainingSeconds % 60).padStart(2, "0")}</strong><div className="patch-progress-track" role="progressbar" aria-label="PacinPatch session progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(cycleProgress)}><span style={{ width: `${cycleProgress}%` }} /></div></div>
        <div><span>SECTORS SECURED</span><strong>{lockedCount} / 4</strong></div>
        <div><span>CORE STATUS</span><strong className={breathing ? "active" : ""}>{breathing ? "IGNITED" : state.isFullyLocked ? "ARMING" : "STANDBY"}</strong></div>
        <div><span>BREATH CYCLE</span><strong>{breathingLabel}</strong></div>
      </section>

      {focusMode && <section className="patch-focus-visual" aria-label="PacinPatch Truth Alignment Focus visual"><img src={PACINPATCH_TRUTH_FOCUS_ART} alt="Truth Alignment Grid with Dream, Positive, Now, and Real quadrants" /><div className="patch-focus-overlay"><span>FOCUS MODE</span><strong>TRUTH ALIGNMENT</strong><small>{breathing ? breathingLabel : "Quiet the perimeter. Hold one point of attention."}</small></div></section>}
      <section className="patch-stage-wrap"><button type="button" className="patch-side-control patch-start-control" onClick={startSession} disabled={session === "active"} aria-label="Begin PacinPatch session"><Play size={16} /> Begin</button><button type="button" className="patch-side-control patch-end-control" onClick={endSession} disabled={session !== "active"} aria-label="End PacinPatch session"><Square size={15} /> End</button>
        <div className="patch-terminal" aria-live="polite">&gt; {state.log}</div>
                  <div className={`patch-container ${breathing ? "is-breathing" : ""} ${session !== "active" ? "is-paused" : ""}`} onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd} role="group" aria-label="PacinPatch Alignment Grid">
          <span className="patch-truth patch-truth-top">TRUTH</span><span className="patch-truth patch-truth-bottom">TRUTH</span><span className="patch-truth patch-truth-left">TRUTH</span><span className="patch-truth patch-truth-right">TRUTH</span>
          <span className="patch-corner patch-corner-tl" /><span className="patch-corner patch-corner-tr" /><span className="patch-corner patch-corner-bl" /><span className="patch-corner patch-corner-br" />
          <span className="patch-crosshair-v" /><span className="patch-crosshair-h" />
          {QUADRANT_IDS.map((id) => {
            const quadrant = PACIN_PATCH_QUADRANTS[id - 1];
            const isLocked = state.locked[id];
            return <button key={id} type="button" className={`patch-quadrant patch-quadrant-${id} ${isLocked ? "locked" : ""}`} onClick={() => lock(id, quadrant.label)} aria-pressed={isLocked} aria-label={`Secure ${quadrant.label}`}><span>{quadrant.displayLabel.split("\n").map((line) => <span key={line}>{line}<br /></span>)}</span><small>0{id}</small></button>;
          })}
          <div className="patch-core" aria-hidden="true" />
        </div>
      </section>

      <section className="patch-instructions"><div><Wind size={16} /> {breathing ? "Follow the 4-4-4 rhythm: inhale, hold, exhale, hold." : session === "ended" ? "Session ended. Reset to run another alignment." : session === "idle" ? "Press Begin, then tap all four sectors or use keys 1–4." : "Tap all four sectors or use keys 1–4."}</div><button type="button" onClick={reset}><RotateCcw size={15} /> Reset grid</button></section>
      <footer>pacinpatch // brought to you by the creative minds at PacinGuy Productions</footer>
    </main>
  );
}
