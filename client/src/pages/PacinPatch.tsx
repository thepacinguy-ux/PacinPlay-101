import { useEffect, useRef, useState, type TouchEvent } from "react";
import { ArrowLeft, CircleDot, Focus, Play, RotateCcw, Square, Volume2, VolumeX, Wind } from "lucide-react";
import { Link } from "wouter";
import { useTheme } from "@/contexts/ThemeContext";
import { PACINPATCH_LOGO, PACINPATCH_TRUTH_FOCUS_ART } from "@/const";
import { sounds } from "@/lib/sounds";
import { PACIN_PATCH_QUADRANTS, beginPacinPatchBreathing, countLockedPacinPatchQuadrants, createPacinPatchState, getPacinPatchBreathingLabel, isPacinPatchBreathing, lockPacinPatchQuadrant, resetPacinPatch, type PacinPatchQuadrantId, type PacinPatchState } from "@shared/pacinPatch";
import RedBoxCompanion from "@/components/RedBoxCompanion";

type VoiceProfile = "male" | "female" | "robotic";
type BreathingMode = "calm" | "easy";

const QUADRANT_IDS: PacinPatchQuadrantId[] = [1, 2, 3, 4];

export default function PacinPatch() {
  const [state, setState] = useState<PacinPatchState>(() => createPacinPatchState());
  const [now, setNow] = useState(() => Date.now());
  const [session, setSession] = useState<"idle" | "active" | "ended">("idle");
  const [muted, setMuted] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [sessionStartedAt, setSessionStartedAt] = useState<number | null>(null);
  const [completedSessionMs, setCompletedSessionMs] = useState(0);
  const [sessionModeAtStart, setSessionModeAtStart] = useState<"calm" | "focus" | null>(null);
  const [voiceProfile, setVoiceProfile] = useState<VoiceProfile>(() => (localStorage.getItem("pacinpatch:voice") as VoiceProfile | null) ?? "male");
  const [breathingMode, setBreathingMode] = useState<BreathingMode>(() => (localStorage.getItem("pacinpatch:breathing-mode") as BreathingMode | null) ?? "calm");
  const [supernovaKey, setSupernovaKey] = useState(0);
  const { theme, setTheme } = useTheme();
  const touchStart = useRef({ x: 0, y: 0 });
  const voicePhaseRef = useRef(-1);

  const speak = (message: string) => {
    if (muted || typeof window === "undefined" || !("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(message);
    const profile = {
      male: { rate: 0.78, pitch: 0.52, match: /david|alex|daniel|mark|guy|male/i },
      female: { rate: 0.82, pitch: 1.12, match: /female|samantha|victoria|zira|karen|susan/i },
      robotic: { rate: 0.96, pitch: 0.52, match: /robot|compact|novelty|google us english/i },
    }[voiceProfile];
    utterance.lang = "en-US";
    utterance.volume = voiceProfile === "robotic" ? 0.22 : 0.3;
    utterance.rate = profile.rate;
    utterance.pitch = profile.pitch;
    const preferredVoice = window.speechSynthesis.getVoices().find((voice) => profile.match.test(`${voice.name} ${voice.voiceURI}`));
    if (preferredVoice) utterance.voice = preferredVoice;
    window.speechSynthesis.speak(utterance);
  };

  const celebrate = () => {
    if (muted || typeof window === "undefined") return;
    try {
      const AudioCtor = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return;
      const context = new AudioCtor();
      [392, 523.25, 659.25, 783.99].forEach((frequency, index) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        const start = context.currentTime + index * 0.11;
        oscillator.type = "sine";
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.075, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);
        oscillator.connect(gain).connect(context.destination);
        oscillator.start(start);
        oscillator.stop(start + 0.25);
      });
      window.setTimeout(() => context.close().catch(() => undefined), 900);
    } catch { /* optional browser audio */ }
  };

  const lock = (id: PacinPatchQuadrantId, label: string) => {
    if (session !== "active") return;
    setState((current) => lockPacinPatchQuadrant(current, id, label));
  };

  const startSession = () => {
    if (session === "active") return;
    const startedAt = Date.now();
    setSession("active");
    setSessionStartedAt(startedAt);
    setSessionModeAtStart(focusMode ? "focus" : "calm");
    setCompletedSessionMs(0);
    speak("Begin. Breathe slowly and bring your attention to the alignment grid.");
  };

  const endSession = () => {
    if (session !== "active") return;
    const duration = sessionStartedAt ? Math.max(0, Date.now() - sessionStartedAt) : 0;
    setCompletedSessionMs(duration);
    setSession("ended");
    speak("This session has ended. Notice what you are doing well.");
    sounds.playWin();
    celebrate();
  };

  const reset = () => {
    voicePhaseRef.current = -1;
    setSession("idle");
    setSessionStartedAt(null);
    setSessionModeAtStart(null);
    setCompletedSessionMs(0);
    setState(resetPacinPatch());
    setNow(Date.now());
  };

  useEffect(() => {
    if (session !== "active" || !state.isFullyLocked || state.breathingStartedAt !== null) return;
    const timer = window.setTimeout(() => setState((current) => beginPacinPatchBreathing(current, Date.now())), 500);
    return () => window.clearTimeout(timer);
  }, [session, state.isFullyLocked, state.breathingStartedAt]);

  useEffect(() => {
    if (session !== "active") return;
    const timer = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(timer);
  }, [session]);

  useEffect(() => {
    const timer = window.setInterval(() => setSupernovaKey((value) => value + 1), 22000);
    return () => window.clearInterval(timer);
  }, []);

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
  const breathPhaseMs = breathingMode === "easy" ? 6000 : 4000;
  const breathCycleMs = breathPhaseMs * 4;
  const cycleProgress = breathing ? Math.min(100, ((breathingElapsed % breathCycleMs) / breathCycleMs) * 100) : (lockedCount / 4) * 100;
  const sessionDurationMs = session === "ended" ? completedSessionMs : session === "active" && sessionStartedAt ? Math.max(0, now - sessionStartedAt) : 0;
  const sessionSeconds = Math.floor(sessionDurationMs / 1000);
  const sessionTimeLabel = `${String(Math.floor(sessionSeconds / 60)).padStart(2, "0")}:${String(sessionSeconds % 60).padStart(2, "0")}`;
  const breathingPhase = breathing ? Math.floor((breathingElapsed % breathCycleMs) / breathPhaseMs) : -1;
  const phaseProgress = breathing ? (breathingElapsed % breathPhaseMs) / breathPhaseMs : 0;
  const breathScale = breathingPhase === 0 ? 0.72 + phaseProgress * 0.53 : breathingPhase === 1 ? 1.25 : breathingPhase === 2 ? 1.25 - phaseProgress * 0.53 : 0.72;
  const breathingLabel = breathing ? getPacinPatchBreathingLabel(breathingElapsed) : session === "ended" ? "SESSION ENDED" : "READY WHEN ALIGNED";
  const reportMinutes = Math.floor(sessionDurationMs / 60000);
  const reportSeconds = sessionSeconds % 60;
  const sessionModeLabel = (sessionModeAtStart ?? (focusMode ? "focus" : "calm")).toUpperCase();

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
    const phase = Math.floor((breathingElapsed % breathCycleMs) / breathPhaseMs);
    if (phase === voicePhaseRef.current) return;
    voicePhaseRef.current = phase;
    speak(["Breathe in", "Hold", "Breathe out", "Hold"][phase] ?? "Breathe");
  }, [breathing, breathingElapsed, muted, breathCycleMs, breathPhaseMs, voiceProfile]);

  return (
    <main className={`patch-shell ${focusMode ? "patch-focus-mode" : ""}`}>
      {!focusMode && <div className="patch-cosmos" aria-hidden="true"><span className="patch-star patch-star-a" /><span className="patch-star patch-star-b" /><span className="patch-star patch-star-c" /><span className="patch-star patch-star-d" /><span className="patch-star patch-star-e" /><span className="patch-star patch-star-f" /><span className="patch-star patch-star-g" /><span className="patch-star patch-star-h" /><span key={supernovaKey} className="patch-supernova" /></div>}
      <header className="patch-topbar">
        <Link href="/" className="patch-back"><ArrowLeft size={16} /> Hub</Link>
        <div className="patch-brand"><img src={PACINPATCH_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><div><strong>PACIN<span>PATCH</span></strong><small>POINT PROTOCOL / INSTANT CALM</small></div></div>
        <div className="patch-topbar-actions"><button type="button" onClick={() => setMuted((value) => !value)} aria-label={muted ? "Enable PacinPatch voice" : "Mute PacinPatch voice"}>{muted ? <VolumeX size={16} /> : <Volume2 size={16} />}</button><button type="button" className="patch-reset-mini" onClick={reset} aria-label="Reset PacinPatch"><RotateCcw size={16} /></button></div>
      </header>

      <section className="patch-intro">
        <div className="patch-eyebrow"><CircleDot size={14} /> PACINPATCH POINT PROTOCOL</div>
        <h1>Settle the <strong>signal.</strong></h1>
        <p>Tap Dream / Desire, Positive, Now, and Real to follow four guided acupressure points for a fast calm reset.</p>
        <button type="button" className={`patch-focus-toggle ${focusMode ? "active" : ""}`} onClick={() => setFocusMode((value) => !value)} aria-pressed={focusMode}><Focus size={15} /> {focusMode ? "Exit Focus mode" : "Enter Focus mode"}</button>
        <div className="patch-option-panels" aria-label="PacinPatch session options">
          <div className="patch-option-group"><span>VOICE</span>{(["male", "female", "robotic"] as VoiceProfile[]).map((profile) => <button key={profile} type="button" className={voiceProfile === profile ? "active" : ""} onClick={() => { setVoiceProfile(profile); localStorage.setItem("pacinpatch:voice", profile); }} aria-pressed={voiceProfile === profile}>{profile}</button>)}</div>
          <div className="patch-option-group"><span>THEME</span><button type="button" className={theme === "light" ? "active" : ""} onClick={() => setTheme?.("light")} aria-pressed={theme === "light"}>Bright</button><button type="button" className={theme === "dark" ? "active" : ""} onClick={() => setTheme?.("dark")} aria-pressed={theme === "dark"}>Dark</button></div>
          <div className="patch-option-group"><span>BREATHING</span><button type="button" className={breathingMode === "calm" ? "active" : ""} onClick={() => { setBreathingMode("calm"); localStorage.setItem("pacinpatch:breathing-mode", "calm"); }} aria-pressed={breathingMode === "calm"}>Calm cycle</button><button type="button" className={breathingMode === "easy" ? "active" : ""} onClick={() => { setBreathingMode("easy"); localStorage.setItem("pacinpatch:breathing-mode", "easy"); }} aria-pressed={breathingMode === "easy"}>Easy 6–6–6</button></div>
        </div>
      </section>

      <section className="patch-status" aria-live="polite"><div className="patch-session-meter"><span>OVERALL DURATION · {sessionModeLabel}</span><strong>{sessionTimeLabel}</strong><div className="patch-progress-track" role="progressbar" aria-label="PacinPatch session progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(cycleProgress)}><span style={{ width: `${cycleProgress}%` }} /></div></div>
        <div><span>POINTS SECURED</span><strong>{lockedCount} / 4</strong></div>
        <div><span>CORE STATUS</span><strong className={breathing ? "active" : ""}>{breathing ? "IGNITED" : state.isFullyLocked ? "ARMING" : "STANDBY"}</strong></div>
        <div><span>BREATH CYCLE · {breathingMode === "easy" ? "6–6–6 EASY" : "4-second CALM"}</span><strong>{breathingLabel}</strong></div>
      </section>

      {focusMode && <section className="patch-focus-visual" aria-label="PacinPatch Truth Alignment Focus visual"><img src={PACINPATCH_TRUTH_FOCUS_ART} alt="PacinGuy Productions- PcinGame Universe" /><div className="patch-focus-overlay"><span>FOCUS MODE</span><strong>TRUTH ALIGNMENT</strong><small>{breathing ? breathingLabel : "Quiet the signal. Hold one point of attention."}</small><div className="patch-breath-dots" aria-label={breathing ? `${breathingLabel} breathing phase` : "Breathing guide ready"}>{[0, 1, 2, 3].map((dot) => <span key={dot} className={breathingPhase === dot ? "active" : ""} style={{ transform: breathingPhase === dot ? `scale(${breathScale})` : "scale(.72)" }} />)}</div></div><div className="patch-focus-controls"><button type="button" className="patch-side-control patch-start-control" onClick={startSession} disabled={session === "active"} aria-label="Begin PacinPatch Focus session"><Play size={16} /> Begin</button><button type="button" className="patch-side-control patch-end-control" onClick={endSession} disabled={session !== "active"} aria-label="End PacinPatch Focus session"><Square size={15} /> End</button></div></section>}
      {!focusMode && <section className="patch-stage-wrap"><button type="button" className="patch-side-control patch-start-control" onClick={startSession} disabled={session === "active"} aria-label="Begin PacinPatch session"><Play size={16} /> Begin</button><button type="button" className="patch-side-control patch-end-control" onClick={endSession} disabled={session !== "active"} aria-label="End PacinPatch session"><Square size={15} /> End</button>
        <div className="patch-terminal" aria-live="polite">&gt; {state.log}</div>
                  <div className={`patch-container ${breathing ? "is-breathing" : ""} ${session !== "active" ? "is-paused" : ""}`} onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd} role="group" aria-label="PacinPatch Point Protocol">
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
      </section>}

      <section className="patch-instructions"><div><Wind size={16} /> {breathing ? "Follow the calm point rhythm: inhale, hold, exhale, hold." : session === "ended" ? "Session ended. Reset to run another point protocol." : session === "idle" ? "Press Begin, then tap all four points or use keys 1–4." : "Tap all four points or use keys 1–4."}</div><button type="button" onClick={reset}><RotateCcw size={15} /> Reset grid</button></section>
      {session === "ended" && <section className="patch-report" aria-label="PacinPatch practice report"><div className="patch-report-kicker">PRACTICE REPORT</div><h2>{sessionModeLabel} · {reportMinutes}m {String(reportSeconds).padStart(2, "0")}s</h2><p>You practiced sustained attention for the recorded session duration and secured {lockedCount} of 4 alignment sectors. Paced breathing and repeated attention shifts may support short-term calm and focus regulation for some people; this summary is not a medical measurement or diagnosis.</p><div className="patch-report-grid"><div><strong>{lockedCount}/4</strong><span>sectors secured</span></div><div><strong>{breathing ? "active" : "ready"}</strong><span>breathing state</span></div><div><strong>{sessionModeLabel.toLowerCase()}</strong><span>session mode</span></div></div></section>}
      <footer>pacinpatch // brought to you by the creative minds at PacinGuy Productions</footer>
    <RedBoxCompanion module="patch" />
</main>
  );
}
