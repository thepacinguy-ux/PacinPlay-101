import { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "wouter";
import { ArrowLeft, Zap, Trophy, RotateCcw, Volume2, VolumeX, ShieldAlert, Sparkles } from "lucide-react";
import { MYMY123_HUB_ART } from "@/const";
import ProductionCredit from "@/components/ProductionCredit";

export default function MyMyGame() {
  const [expectedNumber, setExpectedNumber] = useState<number>(1);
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
  const [statusMessage, setStatusMessage] = useState<string>("Your turn: tap 1, 2, or 3!");
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [gameActive, setGameActive] = useState<boolean>(true);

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

  const resetGame = () => {
    if (aiTimerRef.current !== null) {
      window.clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
    setExpectedNumber(1);
    setCurrentStreak(0);
    setIsPlayerTurn(true);
    setLastInput(null);
    setAiThinking(false);
    setStatusMessage("Game reset. Your turn: tap 1, 2, or 3!");
    setGameActive(true);
  };

  const handleInput = (num: number) => {
    if (!isPlayerTurn || !gameActive || aiThinking) return;
    setLastInput(num);
    triggerHaptic();

    // Trap button '4' or incorrect number
    if (num === 4 || num !== expectedNumber) {
      playFailureSound();
      triggerFailureHaptic();
      setStatusMessage(num === 4 ? "Trap hit! Number 4 is the saboteur!" : `Wrong! Expected ${expectedNumber}. Streak lost.`);
      setCurrentStreak(0);
      setExpectedNumber(1);
      setIsPlayerTurn(false);
      setGameActive(false);

      setTimeout(() => {
        resetGame();
      }, 1400);
      return;
    }

    // Success state
    playSuccessSound();
    const newStreak = currentStreak + 1;
    setCurrentStreak(newStreak);
    if (newStreak > bestStreak) {
      setBestStreak(newStreak);
      try {
        window.localStorage.setItem("pacingame-mymy-best", newStreak.toString());
      } catch {
        // storage ignored
      }
    }

    const nextExpected = (expectedNumber % 3) + 1;
    setExpectedNumber(nextExpected);
    setIsPlayerTurn(false);
    setAiThinking(true);
    setStatusMessage("MyMy is calculating...");

    // AI Turn Action (500ms to 1200ms randomized delay)
    const delay = 500 + Math.floor(Math.random() * 700);
    aiTimerRef.current = window.setTimeout(() => {
      aiTimerRef.current = null;
      setAiThinking(false);
      setLastInput(nextExpected);
      playSuccessSound();
      const afterAiExpected = (nextExpected % 3) + 1;
      setExpectedNumber(afterAiExpected);
      setIsPlayerTurn(true);
      setStatusMessage(`MyMy played ${nextExpected}. Your turn!`);
    }, delay);
  };

  return (
    <main className="mymy-game-shell">
      <header className="mymy-topbar">
        <Link href="/" className="mymy-back-link"><ArrowLeft size={16} /> PacinGame Hub</Link>
        <div className="mymy-wordmark">
          <img className="mymy-logo-img" src={MYMY123_HUB_ART} alt="MyMy123 logo" />
          <span>PACINGAME <b>MYMY123</b></span>
        </div>
        <button type="button" className="mymy-sound-toggle" onClick={() => setSoundEnabled(!soundEnabled)} aria-label="Toggle sound">
          {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>
      </header>

      <section className="mymy-hero">
        <div className="mymy-hero-badge"><Sparkles size={14} /> Cognitive Pacing Drill</div>
        <h1>MYMY RALLY</h1>
        <p>A rapid-fire alternating rally of 1, 2, 3. Watch out for the saboteur trap (4)!</p>
      </section>

      <section className="mymy-arena">
        <div className="mymy-scoreboard">
          <div className="score-box">
            <span className="score-label">Current Streak</span>
            <span className="score-value">{currentStreak}</span>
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
            <small>{isPlayerTurn ? "Watch the live number, then match it below" : "MyMy is completing the handoff"}</small>
          </div>
          <div className="mymy-amaya-row" aria-live="polite">
            {[1, 2, 3].map((number) => (
              <div key={number} className={`mymy-amaya-box ${expectedNumber === number ? "is-live" : ""}`} aria-label={`Amaya box ${number}${expectedNumber === number ? ", current number" : ""}`}>
                {expectedNumber === number ? (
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

          <div className="mymy-sequence-divider">PLAYER <span>Select the matching box</span></div>
          <div className="mymy-player-row">
            {[1, 2, 3].map((number) => (
              <button
                key={number}
                type="button"
                className={`mymy-pad-btn num-${number} ${isPlayerTurn && expectedNumber === number ? "is-expected" : ""}`}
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
          <button type="button" className="mymy-reset-btn" onClick={resetGame}>
            <RotateCcw size={15} /> Restart Rally
          </button>
        </div>
      </section>

      <ProductionCredit />
    </main>
  );
}
