import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Sparkles, Zap, Activity, Cpu, Compass, Volume2, VolumeX } from "lucide-react";
import { useLocation } from "wouter";
import ProductionCredit from "@/components/ProductionCredit";
import { calculateOracleTelemetry, type OracleTelemetry } from "@shared/kineticOracle";
import { KINETIC_ORACLE_ART } from "@/const";
import { sounds } from "@/lib/sounds";

const LOGO = KINETIC_ORACLE_ART;

export default function KineticOracle() {
  const [, navigate] = useLocation();
  const [isQuerying, setIsQuerying] = useState(false);
  const [telemetry, setTelemetry] = useState<OracleTelemetry | null>(null);
  const [coreLabel, setCoreLabel] = useState<string>("8");
  const [coreColor, setCoreColor] = useState<string>("#00ff00");
  const [muted, setMuted] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const queryTimerRef = useRef<number | null>(null);

  const playCue = (frequency: number, duration = 0.12) => {
    if (muted || typeof window === "undefined") return;
    try {
      const AudioContextCtor = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextCtor) return;
      const ctx = audioCtxRef.current ?? new AudioContextCtor();
      audioCtxRef.current = ctx;
      if (ctx.state === "suspended") void ctx.resume();
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
      oscillator.connect(gain).connect(ctx.destination);
      oscillator.start();
      oscillator.stop(ctx.currentTime + duration + 0.02);
    } catch { /* audio remains optional */ }
  };

  useEffect(() => () => {
    if (queryTimerRef.current !== null) window.clearTimeout(queryTimerRef.current);
    audioCtxRef.current?.close().catch(() => undefined);
  }, []);

  const executeOracleQuery = () => {
    if (isQuerying) return;
    setIsQuerying(true);
      playCue(360, 0.08);
      window.setTimeout(() => playCue(440, 0.1), 90);
      setCoreLabel("LOCK");
    setCoreColor("#ff6600");

    queryTimerRef.current = window.setTimeout(() => {
      const data = calculateOracleTelemetry(Date.now());
      setTelemetry(data);
      setIsQuerying(false);
      setCoreLabel("8");
      setCoreColor("#00ff00");
      if (data.response === "YES") sounds.playWin();
      else if (data.response === "NO") sounds.playLoss();
      const responseFrequency = data.response === "YES" ? 880 : data.response === "NO" ? 220 : 520;
      playCue(responseFrequency, 0.22);
      window.setTimeout(() => playCue(responseFrequency * 1.25, 0.16), 180);
      queryTimerRef.current = null;
    }, 650);
  };

  return (
    <main className="mini-game-shell kinetic-oracle-shell" style={{ background: "#121212", color: "#fff", minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <header className="mini-game-topbar" style={{ padding: "1rem 1.5rem", borderBottom: "1px solid rgba(255,102,0,0.2)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <button type="button" className="mini-back-btn" onClick={() => navigate("/")} style={{ background: "none", border: "none", color: "#ff6600", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.5rem", fontWeight: "bold" }}>
          <ArrowLeft size={17} /> PacinGame Hub
        </button>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <img src={LOGO} alt="PacinGuy Productions- PcinGame Universe" style={{ width: "28px", height: "28px", borderRadius: "50%", objectFit: "cover" }} />
          <span style={{ fontSize: "0.85rem", fontWeight: "700", letterSpacing: "0.05em" }}>KINETIC ORACLE</span>
        </div>
        <span className="mini-game-badge" style={{ background: "rgba(255,102,0,0.15)", color: "#ff6600", padding: "0.2rem 0.5rem", borderRadius: "4px", fontSize: "0.7rem", fontWeight: "700" }}>TELEMETRY NODE</span>
        <button type="button" onClick={() => { const nextMuted = !muted; setMuted(nextMuted); if (!nextMuted) playCue(520, 0.08); }} aria-label={muted ? "Enable Oracle sound" : "Mute Oracle sound"} style={{ background: "transparent", border: "1px solid rgba(255,102,0,0.35)", color: "#ff6600", borderRadius: "999px", padding: "0.45rem", cursor: "pointer" }}>{muted ? <VolumeX size={15} /> : <Volume2 size={15} />}</button>
      </header>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "2rem 1rem", maxWidth: "500px", margin: "0 auto", width: "100%" }}>
        <div className="mini-game-hero" style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", color: "#ff6600", marginBottom: "0.5rem" }}>
            <Compass size={24} />
            <h1 style={{ fontSize: "1.5rem", fontWeight: "900", margin: 0, textTransform: "uppercase", letterSpacing: "0.05em" }}>The Kinetic Oracle</h1>
          </div>
          <p style={{ fontSize: "0.85rem", color: "rgba(255,255,255,0.7)", margin: 0, lineHeight: "1.4" }}>
            Tap the Macro Node below to audit your cognitive telemetry and receive a sovereign tactical hard-lock affirmation.
          </p>
        </div>

        {/* The Macro Node (8-ball replacement) */}
        <div
          id="macroNode"
          onClick={executeOracleQuery}
          style={{
            width: "200px",
            height: "200px",
            background: "radial-gradient(circle at 30% 30%, #333, #000)",
            border: "4px solid #ff6600",
            borderRadius: "50%",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            cursor: "pointer",
            boxShadow: isQuerying ? "0 0 50px rgba(255, 102, 0, 0.6)" : "0 0 30px rgba(255, 102, 0, 0.2)",
            transform: isQuerying ? "scale(0.95)" : "scale(1)",
            transition: "transform 0.1s ease, box-shadow 0.2s ease",
            userSelect: "none",
            margin: "0 auto 1.5rem auto",
          }}
        >
          <div
            id="oracleCore"
            style={{
              width: "90px",
              height: "90px",
              backgroundColor: "#121212",
              border: `2px solid ${coreColor}`,
              borderRadius: "50%",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              color: coreColor,
              fontWeight: "bold",
              fontSize: "28px",
              textShadow: `0 0 10px ${coreColor === "#00ff00" ? "rgba(0, 255, 0, 0.5)" : "rgba(255, 102, 0, 0.5)"}`,
              letterSpacing: "0.05em",
            }}
          >
            {coreLabel}
          </div>
        </div>
        <p style={{ color: "#888", marginTop: 0, marginBottom: "2rem", textTransform: "uppercase", letterSpacing: "2px", fontSize: "0.75rem", textAlign: "center" }}>
          {isQuerying ? "Auditing Neural Grid..." : "Query The Macro Node"}
        </p>

        {/* Telemetry Debrief Report */}
        {telemetry && (
          <div
            id="telemetryReport"
            style={{
              width: "100%",
              backgroundColor: "#1a1a1a",
              borderLeft: "4px solid #ff6600",
              padding: "1.25rem",
              borderRadius: "0 10px 10px 0",
              boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
              animation: "fadeIn 0.4s ease-in-out",
            }}
          >
            <div style={{ display: "flex", justifyContent: "center", marginBottom: "1rem" }}><span aria-label={`Oracle response ${telemetry.response}`} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", minWidth: "130px", padding: "0.65rem 1rem", border: `2px solid ${telemetry.response === "YES" ? "#00ff00" : telemetry.response === "NO" ? "#ff4d4d" : "#ffb000"}`, color: telemetry.response === "YES" ? "#00ff00" : telemetry.response === "NO" ? "#ff4d4d" : "#ffb000", fontSize: "1.15rem", fontWeight: 900, letterSpacing: "0.16em" }}>{telemetry.response}</span></div>

            <div
              id="affirmationOutput"
              style={{
                fontSize: "1rem",
                color: "#ff6600",
                fontWeight: "bold",
                marginBottom: "1.25rem",
                textTransform: "uppercase",
                textAlign: "center",
                borderBottom: "1px solid #333",
                paddingBottom: "1rem",
                lineHeight: "1.4",
              }}
            >
              "{telemetry.affirmation}"
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.75rem", fontSize: "0.85rem" }}>
              <span style={{ color: "#888", display: "flex", alignItems: "center", gap: "0.35rem" }}><Activity size={14} /> Operational Duration:</span>
              <span style={{ color: "#00ff00", fontWeight: "bold" }}>{telemetry.sessionMinutes} MIN</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.75rem", fontSize: "0.85rem" }}>
              <span style={{ color: "#888", display: "flex", alignItems: "center", gap: "0.35rem" }}><Zap size={14} /> Metabolic Kinetic Burn:</span>
              <span style={{ color: "#00ff00", fontWeight: "bold" }}>{telemetry.caloriesBurned} KCAL</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.75rem", fontSize: "0.85rem" }}>
              <span style={{ color: "#888", display: "flex", alignItems: "center", gap: "0.35rem" }}><Cpu size={14} /> Synaptic Expansion:</span>
              <span style={{ color: "#00ff00", fontWeight: "bold" }}>+{telemetry.synapticNodesBoosted.toLocaleString()} NODES</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: "1rem", paddingTop: "0.75rem", borderTop: "1px dashed #333", alignItems: "center" }}>
              <span style={{ color: "#fff", fontWeight: "700", fontSize: "0.8rem", display: "flex", alignItems: "center", gap: "0.35rem" }}><Sparkles size={14} /> PACE FACTOR ($P_F$):</span>
              <span style={{ color: "#ff6600", fontWeight: "900", fontSize: "1.25rem" }}>{telemetry.paceFactor}</span>
            </div>
          </div>
        )}
      </div>

      <ProductionCredit />
    </main>
  );
}
