import { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "wouter";
import { ArrowLeft, Zap, Trophy, RotateCcw, Volume2, VolumeX, ShieldAlert, Sparkles } from "lucide-react";
import { MYMY123_HUB_ART } from "@/const";
import { sounds } from "@/lib/sounds";
import ProductionCredit from "@/components/ProductionCredit";
import { MODE_CONFIG, ROUND_GOAL, ROUND_GOAL_OPTIONS, getAmayaDelayMs, getPacingLevel, type GameMode, type RoundGoal } from "@shared/mymy123";
import { generateWellnessReport, type TimePeriod, type WellnessReport } from "@shared/wellnessReporting";

type GameReport = {
  result: "success" | "failure";
  heading: string;
  summary: string;
  achieved: string;
  failed: string;
  streak: number;
  level: number;
  speedLabel: string;
  goal: number;
};
export default function MyMyGame() {
  const [mode, setMode] = useState<GameMode>(2);
  const [roundGoal, setRoundGoal] = useState<RoundGoal>(() => {
    if (typeof window === "undefined") return ROUND_GOAL;
    const saved = Number(window.localStorage.getItem("pacingame-mymy-round-goal"));
    return ROUND_GOAL_OPTIONS.includes(saved as RoundGoal) ? saved as RoundGoal : ROUND_GOAL;
  });
  const [amayaNumber, setAmayaNumber] = useState<number>(1);
  const [currentStreak, setCurrentStreak] = useState<number>(0);
  const [bestStreak, setBestStreak] = useState<number>(() => {
    if (typeof window === "undefined") return 0;
    try {
      return parseInt(window.localStorage.getItem("pacingame-mymy-best") || "0", 10);
    } catch {
      return 0;
    }
  });
  const [isPlayerTurn, setIsPlayerTurn] = useState<boolean>(true);
  const [lastInput, setLastInput] = useState<number | null>(null);
  const [aiThinking, setAiThinking] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>("Amaya says 1. Choose your response.");
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [gameActive, setGameActive] = useState<boolean>(true);
  const [report, setReport] = useState<GameReport | null>(null);
  const [wellnessModalOpen, setWellnessModalOpen] = useState<boolean>(false);
  const [wellnessPeriod, setWellnessPeriod] = useState<TimePeriod>("today");
  const [totalDrillsCompleted, setTotalDrillsCompleted] = useState<number>(() => {
    if (typeof window === "undefined") return 0;
    try {
      return parseInt(window.localStorage.getItem("pacingame-mymy-total-drills") || "0", 10);
    } catch {
      return 0;
    }
  });

  const audioCtxRef = useRef<AudioContext | null>(null);
  const aiTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (aiTimerRef.current !== null) {
        window.clearTimeout(aiTimerRef.current);
      }
    };
  }, []);

  const playSuccessSound = useCallback(() => {
    if (!soundEnabled) return;
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } catch {
      // Audio unsupported or blocked
    }
  }, [soundEnabled]);

  const playFailureSound = useCallback(() => {
    if (!soundEnabled) return;
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(180, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(90, ctx.currentTime + 0.25);
      gain.gain.setValueAtTime(0.22, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.28);
    } catch {
      // Audio unsupported
    }
  }, [soundEnabled]);

  const triggerHaptic = () => {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      try {
        navigator.vibrate(35);
      } catch {
        // Haptics not allowed
      }
    }
  };

  const triggerFailureHaptic = () => {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      try {
        navigator.vibrate([80, 50, 80]);
      } catch {
        // Haptics not allowed
      }
    }
  };

  const activeMode = MODE_CONFIG[mode];
  const pacingLevel = getPacingLevel(currentStreak);

  const resetGame = (nextMode: GameMode = mode, nextGoal: RoundGoal = roundGoal) => {
    if (aiTimerRef.current !== null) {
      window.clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
    const config = MODE_CONFIG[nextMode];
    setMode(nextMode);
    setRoundGoal(nextGoal);
    try {
      window.localStorage.setItem("pacingame-mymy-round-goal", String(nextGoal));
    } catch {
      // storage blocked
    }
    setAmayaNumber(1);
    setCurrentStreak(0);
    setIsPlayerTurn(true);
    setLastInput(null);
    setAiThinking(false);
    setReport(null);
    const resetLevel = getPacingLevel(0);
    setStatusMessage(`Amaya says 1. Choose ${config.getPlayerTarget(1)}. Goal ${nextGoal} · Level ${resetLevel.level} · ${resetLevel.speedLabel}.`);
    setGameActive(true);
  };

  const finishGame = (nextReport: GameReport) => {
    if (aiTimerRef.current !== null) {
      window.clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
    setReport(nextReport);
    if (nextReport.result === "success") sounds.playWin();
    else sounds.playLoss();
    setGameActive(false);
    setAiThinking(false);
    setIsPlayerTurn(false);
    setStatusMessage(nextReport.heading);
  };

  const handleInput = (num: number) => {
    if (!isPlayerTurn || !gameActive || aiThinking) return;
    setLastInput(num);
    triggerHaptic();
    const target = activeMode.getPlayerTarget(amayaNumber);

    if (num === 4 || num !== target) {
      playFailureSound();
      triggerFailureHaptic();
      const reason = num === 4
        ? "You selected the 4 trap."
        : `Amaya said ${amayaNumber}; Mode ${mode} required ${target}, but you selected ${num}.`;
      finishGame({
        result: "failure",
        heading: "Rally ended — reset and try again.",
        summary: `Mode ${mode} · ${activeMode.name.split("·")[1]?.trim() || "PacinRally"} ended after ${currentStreak} correct response${currentStreak === 1 ? "" : "s"}.`,
        achieved: currentStreak > 0 ? `You completed ${currentStreak} correct response${currentStreak === 1 ? "" : "s"} before the mistake.` : "You identified the response lane and can restart with a clean sequence.",
        failed: reason,
        streak: currentStreak,
        level: pacingLevel.level,
        speedLabel: pacingLevel.speedLabel,
        goal: roundGoal,
      });
      setCurrentStreak(0);
      setAmayaNumber(1);
      return;
    }

    playSuccessSound();
    const newStreak = currentStreak + 1;
    setCurrentStreak(newStreak);
    const newTotal = totalDrillsCompleted + 1;
    setTotalDrillsCompleted(newTotal);
    try {
      window.localStorage.setItem("pacingame-mymy-total-drills", String(newTotal));
    } catch {
      // storage blocked
    }
    if (newStreak > bestStreak) {
      setBestStreak(newStreak);
      try {
        window.localStorage.setItem("pacingame-mymy-best", newStreak.toString());
      } catch {
        // storage ignored
      }
    }

    if (newStreak >= roundGoal) {
      finishGame({
        result: "success",
        heading: "Rally complete — excellent pacing.",
        summary: `You cleared ${roundGoal} rounds in ${activeMode.name}.`,
        achieved: `You matched the ${activeMode.instruction.toLowerCase()} and maintained the sequence through the ${roundGoal}-round finish line.`,
        failed: "Nothing failed in this round. The 4 trap stayed untouched.",
        streak: newStreak,
        level: getPacingLevel(newStreak).level,
        speedLabel: getPacingLevel(newStreak).speedLabel,
        goal: roundGoal,
      });
      return;
    }

    const nextAmaya = activeMode.getNextAmaya(amayaNumber);
    setIsPlayerTurn(false);
    setAiThinking(true);
    const nextLevel = getPacingLevel(newStreak);
    setStatusMessage(`Amaya is preparing the next call… Goal ${roundGoal} · Level ${nextLevel.level} · ${nextLevel.speedLabel}.`);

    const delay = getAmayaDelayMs(newStreak, Math.random());
    aiTimerRef.current = window.setTimeout(() => {
      aiTimerRef.current = null;
      setAiThinking(false);
      setLastInput(nextAmaya);
      playSuccessSound();
      setAmayaNumber(nextAmaya);
      setIsPlayerTurn(true);
      const liveLevel = getPacingLevel(newStreak);
      setStatusMessage(`Amaya says ${nextAmaya}. Choose ${activeMode.getPlayerTarget(nextAmaya)}. Goal ${roundGoal} · Level ${liveLevel.level} · ${liveLevel.speedLabel}.`);
    }, delay);
  };

  return (
    <main className="mymy-game-shell">
      <header className="mymy-topbar">
        <Link href="/" className="mymy-back-link"><ArrowLeft size={16} /> PacinGame Hub</Link>
        <div className="mymy-wordmark">
          <img className="mymy-logo-img" src={MYMY123_HUB_ART} alt="PacinGuy Productions- PcinGame Universe" />
          <span>PACINGAME <b>PACINRALLY</b></span>
        </div>
        <div className="mymy-topbar-actions">
          <button type="button" className="mymy-wellness-btn" onClick={() => setWellnessModalOpen(true)}>
            <Sparkles size={15} /> Wellness & Cognition Report
          </button>
          <button type="button" className="mymy-sound-toggle" onClick={() => setSoundEnabled(!soundEnabled)} aria-label="Toggle sound">
            {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
        </div>
      </header>

      <section className="mymy-hero">
        <div className="mymy-hero-badge"><Sparkles size={14} /> Cognitive Pacing Drill</div>
        <h1>PACINRALLY</h1>
        <p>A rapid-fire response drill. Follow Amaya's call, apply the active mode rule, and avoid the saboteur trap (4).</p>
      </section>

      <section className="mymy-mode-panel" aria-label="Choose PacinRally mode">
        <div className="mymy-mode-heading"><span>SELECT MODE</span><small>{activeMode.name}</small></div>
        <div className="mymy-mode-options">
          {([1, 2, 3] as GameMode[]).map((modeOption) => (
            <button key={modeOption} type="button" className={`mymy-mode-btn ${mode === modeOption ? "is-active" : ""}`} onClick={() => resetGame(modeOption)}>
              <strong>{modeOption}</strong>
              <span>{MODE_CONFIG[modeOption].name.split("·")[1]?.trim()}</span>
            </button>
          ))}
        </div>
        <p className="mymy-mode-instruction"><Sparkles size={14} /> {activeMode.instruction}</p>
        <div className="mymy-goal-selector" aria-label="Choose rally length">
          <span>ROUND GOAL</span>
          <div className="mymy-goal-options">
            {ROUND_GOAL_OPTIONS.map((goal) => (
              <button key={goal} type="button" className={roundGoal === goal ? "is-active" : ""} onClick={() => resetGame(mode, goal)}>
                {goal}
              </button>
            ))}
          </div>
          <small>Longer goals unlock higher speed levels.</small>
        </div>
      </section>

      <section className="mymy-arena">
          <div className="mymy-scoreboard">
          <div className="score-box">
            <span className="score-label">Current Streak</span>
            <span className="score-value">{currentStreak}<small className="goal-progress"> / {roundGoal}</small></span>
          </div>
          <div className="score-box level-box">
            <span className="score-label"><Zap size={13} /> Level {pacingLevel.level}</span>
            <span className="score-value level-value">{pacingLevel.speedLabel}</span>
            <small>{pacingLevel.label}</small>
          </div>
          <div className="score-box best">
            <span className="score-label"><Trophy size={13} /> Best Streak</span>
            <span className="score-value">{bestStreak}</span>
          </div>
        </div>

        <div className="mymy-status-banner">
          <span className={`turn-indicator ${isPlayerTurn ? "player" : "ai"}`} />
          <span>{statusMessage}</span>
        </div>

        <section className="mymy-sequence-board" aria-label="Amaya and player number sequence">
          <div className="mymy-sequence-heading">
            <span>AMAYA</span>
            <small>{isPlayerTurn ? `Watch ${amayaNumber}, then answer ${activeMode.getPlayerTarget(amayaNumber)}` : "Amaya is preparing the next call"}</small>
          </div>
          <div className="mymy-amaya-row" aria-live="polite">
            {[1, 2, 3].map((number) => (
              <div key={number} className={`mymy-amaya-box ${amayaNumber === number ? "is-live" : ""}`} aria-label={`Amaya box ${number}${amayaNumber === number ? ", current number" : ""}`}>
                {amayaNumber === number ? (
                  <>
                    <span className="amaya-box-label"><span className="amaya-pulse" /> CURRENT</span>
                    <strong>{number}</strong>
                  </>
                ) : (
                  <span className="amaya-box-muted">—</span>
                )}
              </div>
            ))}
          </div>

          <div className="mymy-sequence-divider">PLAYER <span>Select {activeMode.getPlayerTarget(amayaNumber)} below</span></div>
          <div className="mymy-player-row">
            {[1, 2, 3].map((number) => (
              <button
                key={number}
                type="button"
                className={`mymy-pad-btn num-${number} ${isPlayerTurn && activeMode.getPlayerTarget(amayaNumber) === number ? "is-expected" : ""}`}
                onClick={() => handleInput(number)}
                disabled={!isPlayerTurn || aiThinking}
                aria-label={`Select ${number}`}
              >
                <span>{number}</span>
                <small>{number === 1 ? "ONE" : number === 2 ? "TWO" : "THREE"}</small>
              </button>
            ))}
          </div>

          <div className="mymy-trap-divider">SABOTEUR TRAP</div>
          <div className="mymy-trap-row">
            <button
              type="button"
              className="mymy-pad-btn num-4 trap mymy-trap-btn"
              onClick={() => handleInput(4)}
              disabled={!isPlayerTurn || aiThinking}
              title="Saboteur Trap"
              aria-label="Select 4 saboteur trap"
            >
              <span>4</span>
              <small><ShieldAlert size={12} /> TRAP</small>
            </button>
          </div>
        </section>

        <div className="mymy-controls-row">
          <button type="button" className="mymy-reset-btn" onClick={() => resetGame()}>
            <RotateCcw size={15} /> Restart Rally
          </button>
        </div>

        {report && (
          <section className={`mymy-report ${report.result}`} aria-live="assertive">
            <div className="mymy-report-heading"><span>{report.result === "success" ? "ROUND COMPLETE" : "ROUND REVIEW"}</span><strong>{report.heading}</strong></div>
            <p>{report.summary}</p>
            <div className="mymy-level-callout"><Zap size={14} /><span>Reached Level {report.level} · {report.speedLabel} response window · Goal {report.goal}</span></div>
            <div className="mymy-report-grid">
              <div><small>ACHIEVED</small><span>{report.achieved}</span></div>
              <div><small>{report.result === "success" ? "PROTECTED" : "FAILED"}</small><span>{report.failed}</span></div>
            </div>
            <div className="mymy-report-footer">
              <b>Final correct streak: {report.streak} · Level {report.level}</b>
              <div className="report-btn-group">
                <button type="button" onClick={() => resetGame()}>Run it again</button>
                <button type="button" className="secondary" onClick={() => setWellnessModalOpen(true)}>View Wellness Report</button>
              </div>
            </div>
          </section>
        )}

        {wellnessModalOpen && (() => {
          const wellness: WellnessReport = generateWellnessReport(
            wellnessPeriod,
            Math.max(totalDrillsCompleted, currentStreak),
            bestStreak > 0 ? (currentStreak + bestStreak) / 2 : Math.max(1, currentStreak),
            pacingLevel.level,
            Math.max(5, Math.round(totalDrillsCompleted * 0.6 + 2))
          );
          return (
            <div className="mymy-modal-backdrop" role="dialog" aria-modal="true" aria-label="Wellness and Cognitive Report">
              <div className="mymy-modal-card">
                <div className="mymy-modal-header">
                  <div>
                    <span className="modal-badge"><Sparkles size={13} /> Cognitive & Wellness Analytics</span>
                    <h3>Performance & Mental Care Insights</h3>
                  </div>
                  <button type="button" className="mymy-modal-close" onClick={() => setWellnessModalOpen(false)}>×</button>
                </div>

                <div className="mymy-period-tabs">
                  {(["session", "today", "week", "month"] as TimePeriod[]).map((p) => (
                    <button
                      key={p}
                      type="button"
                      className={wellnessPeriod === p ? "is-active" : ""}
                      onClick={() => setWellnessPeriod(p)}
                    >
                      {p.toUpperCase()}
                    </button>
                  ))}
                </div>

                <div className="mymy-wellness-grid">
                  <div className="wellness-metric-card">
                    <small>ESTIMATED CALORIES</small>
                    <strong>{wellness.estimatedCaloriesKcal} kcal</strong>
                    <span>Physical effort approximation</span>
                  </div>
                  <div className="wellness-metric-card">
                    <small>FOCUSED DRILL TIME</small>
                    <strong>{wellness.focusMinutes} min</strong>
                    <span>Deep attention window</span>
                  </div>
                  <div className="wellness-metric-card">
                    <small>PEAK SPEED LEVEL</small>
                    <strong>Level {wellness.peakLevel}</strong>
                    <span>Adaptive pacing tier</span>
                  </div>
                  <div className="wellness-metric-card">
                    <small>COMPLETED DRILLS</small>
                    <strong>{wellness.completedDrills}</strong>
                    <span>Total successful rounds</span>
                  </div>
                </div>

                <div className="mymy-benefit-section">
                  <h4>Approved Mental Care & Focus Benefits</h4>
                  <ul>
                    <li>
                      <strong>Focus Enhancement:</strong> {wellness.mentalBenefits.focusEnhancement}
                    </li>
                    <li>
                      <strong>Stress Management:</strong> {wellness.mentalBenefits.stressManagement}
                    </li>
                    <li>
                      <strong>Cognitive Agility:</strong> {wellness.mentalBenefits.cognitiveAgility}
                    </li>
                  </ul>
                </div>

                <div className="mymy-feedback-box">
                  <h4>Tailored Performance Insights</h4>
                  <p>{wellness.tailoredFeedback}</p>
                </div>

                <p className="mymy-wellness-disclaimer">{wellness.disclaimer}</p>

                <div className="mymy-modal-footer">
                  <button type="button" className="mymy-primary-btn" onClick={() => setWellnessModalOpen(false)}>
                    Close Report
                  </button>
                </div>
              </div>
            </div>
          );
        })()}
      </section>

      <ProductionCredit />
    </main>
  );
}
