import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Play, RotateCcw, Smartphone, Trophy } from "lucide-react";
import { useLocation } from "wouter";
import { PACINGY_LOGO } from "@/const";
import { useHaptics } from "@/contexts/HapticsContext";

type Mode = "flat" | "perpendicular";
type Reading = { x: number; y: number; total: number };
type Report = { title: string; grade: string; message: string; tip: string; icon: string };

const REPORTS = [
  ["Steady Operator", "S+", "Exceptional proprioception and calm control.", "Try Perpendicular mode next.", "🏆"],
  ["Flatline Champion", "S", "Stable positioning across the full challenge.", "Extend the timer to 60 seconds.", "📏"],
  ["Vibration Whisperer", "A+", "You responded to proportional haptic feedback.", "Try five seconds with eyes closed.", "📳"],
  ["Perpendicular Pro", "A", "Strong control while the device orientation changed.", "Switch modes mid-session.", "📐"],
  ["Drift Detective", "A-", "You corrected small axis deviations accurately.", "Practice your weaker axis.", "🔍"],
  ["Calm Operator", "B+", "A measured pace kept the device within the stable zone.", "Breathe in for four, hold level, then release.", "🧘"],
  ["Correction King", "B", "Fast micro-corrections brought the device back to center.", "Aim for corrections under half a second.", "⚡"],
  ["Strong Finish", "B-", "Your final moments showed clear improvement.", "Warm up for ten seconds before scoring.", "📈"],
  ["Axis Specialist", "C+", "One axis is already becoming a strength.", "Rotate the device 90 degrees and repeat.", "⚖️"],
  ["Vibration Sensitive", "C", "You noticed the feedback threshold and adapted.", "Try a calmer setting with less vibration.", "👂"],
  ["Almost Locked", "C-", "You reached the stable zone but slipped before the finish.", "Hold under 1.5 degrees for two seconds.", "🔒"],
  ["Wobble Coach", "D+", "The session showed useful movement data to learn from.", "Rest your elbows on a table in Flat mode.", "💨"],
  ["Perpendicular Learner", "D", "This mode is challenging and gives you a clear next goal.", "Start in Flat mode, then try again.", "📱"],
  ["Flat Beginner", "D-", "Your first balance run is a baseline, not a failure.", "Use both hands and keep your thumbs relaxed.", "🌱"],
  ["Data Scout", "C", "You collected a useful movement profile.", "Repeat once and compare the averages.", "🧭"],
  ["Recovery Builder", "B", "Every recovery improved your control score.", "Focus on smooth rather than large corrections.", "🔧"],
  ["Mindful Leveler", "A", "Your pacing and attention produced a balanced session.", "Pair the next run with slow breathing.", "✨"],
] as const;

function angle(value: number) { return Math.abs(value * 57.3); }
function formatReading(reading: Reading) { return `${reading.x.toFixed(1)}° / ${reading.y.toFixed(1)}° / ${reading.total.toFixed(1)}°`; }

export default function PacinGy() {
  const [, navigate] = useLocation();
  const { vibrate } = useHaptics();
  const [mode, setMode] = useState<Mode>("flat");
  const [reading, setReading] = useState<Reading>({ x: 0, y: 0, total: 0 });
  const [guideOpen, setGuideOpen] = useState(true);
  const [active, setActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [history, setHistory] = useState<number[]>([]);
  const [report, setReport] = useState<Report | null>(null);
  const [sensorMessage, setSensorMessage] = useState("Tap enable sensor to use live device movement.");
  const [sensorEnabled, setSensorEnabled] = useState(false);
  const lastVibration = useRef(0);

  useEffect(() => {
    if (!sensorEnabled) return;
    const onOrientation = (event: DeviceOrientationEvent) => {
      const x = angle(Number(event.gamma || 0) / 57.3);
      const y = angle(Number(event.beta || 0) / 57.3);
      const total = Math.sqrt(x * x + y * y);
      const next = { x, y, total };
      setReading(next);
      if (active) {
        setHistory((current) => [...current, total].slice(-300));
        const now = Date.now();
        if (total > 5 && now - lastVibration.current > 180) {
          lastVibration.current = now;
          vibrate(total > 18 ? "error" : total > 10 ? "heavyTap" : "tap");
        }
      }
    };
    window.addEventListener("deviceorientation", onOrientation);
    return () => window.removeEventListener("deviceorientation", onOrientation);
  }, [active, sensorEnabled, vibrate]);

  useEffect(() => {
    if (!active) return;
    if (timeLeft <= 0) { finish(); return; }
    const timer = window.setInterval(() => setTimeLeft((value) => value - 1), 1000);
    return () => window.clearInterval(timer);
  }, [active, timeLeft]);

  const finish = () => {
    setActive(false);
    const values = history.length ? history : [reading.total];
    const average = values.reduce((sum, value) => sum + value, 0) / values.length;
    const stable = values.filter((value) => value < 5).length;
    const perfect = values.filter((value) => value < 2).length;
    const gradeIndex = Math.min(REPORTS.length - 1, Math.max(0, Math.floor((100 - (average * 4)) / 7)));
    const [title, grade, message, tip, icon] = REPORTS[gradeIndex];
    setReport({ title, grade, message: `${message} Average ${average.toFixed(1)}°, max ${Math.max(...values).toFixed(1)}°, ${Math.floor((perfect / values.length) * 100)}% precise, ${stable} stable frames.`, tip, icon });
    vibrate("complete");
  };

  const enableSensor = async () => {
    const orientation = DeviceOrientationEvent as typeof DeviceOrientationEvent & { requestPermission?: () => Promise<string> };
    if (orientation.requestPermission) {
      const permission = await orientation.requestPermission();
      if (permission !== "granted") { setSensorMessage("Motion permission was not granted; use the manual preview below."); return; }
    }
    setSensorEnabled(true);
    setSensorMessage("Live device movement enabled.");
  };

  const start = () => { setReport(null); setHistory([]); setTimeLeft(30); setActive(true); vibrate("tap"); };
  const reset = () => { setActive(false); setReport(null); setHistory([]); setTimeLeft(30); setReading({ x: 0, y: 0, total: 0 }); };
  const bubbleStyle = useMemo(() => ({ transform: `translate(${Math.max(-42, Math.min(42, reading.x * 2))}px, ${Math.max(-42, Math.min(42, reading.y * 2))}px)` }), [reading]);

  return <main className="pacin-gy-page">
    <header className="pacin-mini-header"><button type="button" onClick={() => navigate("/")} aria-label="Back to PacinGuy Universe"><ArrowLeft size={16} /></button><img src={PACINGY_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><div><strong>PacinGy</strong><span>GYRO BALANCE LAB · LOCAL SENSOR PLAY</span><small>{sensorMessage}</small></div><button type="button" onClick={reset} aria-label="Reset balance lab"><RotateCcw size={14} /></button></header>
    <section className="pacin-gy-panel">
      <div className="pacin-gy-brand"><img src={PACINGY_LOGO} alt="PacinGuy Productions- PcinGame Universe" /><div><b>PacinGy · Balance Lab</b><span>Flat vs Perpendicular · proportional feedback</span></div></div>
      <div className="pacin-gy-mode-row"><button type="button" className={mode === "flat" ? "active" : ""} onClick={() => setMode("flat")}>FLAT</button><button type="button" className={mode === "perpendicular" ? "active" : ""} onClick={() => setMode("perpendicular")}>PERPENDICULAR</button></div>
      <div className="pacin-gy-level" aria-label="Balance level"><div className="pacin-gy-crosshair"><div className="pacin-gy-bubble" style={bubbleStyle}>●</div></div><div className="pacin-gy-readout"><b>{formatReading(reading)}</b><span>{active ? `ACTIVE · ${timeLeft}s` : "READY · X / Y / TOTAL DEVIATION"}</span></div></div>
      <div className="pacin-gy-actions"><button type="button" onClick={enableSensor}><Smartphone size={14} /> ENABLE SENSOR</button><button type="button" onClick={start} disabled={active}><Play size={14} /> {active ? "RUNNING" : "START 30s RUN"}</button></div>
      <div className="pacin-gy-guide"><button type="button" onClick={() => setGuideOpen((value) => !value)} aria-expanded={guideOpen}>OPERATOR GUIDE <span>{guideOpen ? "−" : "+"}</span></button>{guideOpen && <div><p>Keep the device level. The bubble follows live orientation when available. Larger deviation produces stronger haptic feedback during an active run.</p><ul><li>Flat: hold the phone naturally on a level surface.</li><li>Perpendicular: practice against a wall or upright reference.</li><li>All readings stay local to this device.</li></ul></div>}</div>
      {report && <article className="pacin-gy-report"><div className="pacin-gy-report-icon">{report.icon}</div><div><div className="pacin-gy-report-title"><Trophy size={14} /> {report.title} · {report.grade}</div><p>{report.message}</p><small>Next challenge: {report.tip}</small></div></article>}
    </section>
  </main>;
}
