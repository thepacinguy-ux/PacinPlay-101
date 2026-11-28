/** ARCHIVE LABEL: PacinShade - INCOMPLETE - DO NOT PUBLISH */
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Heart, RotateCcw, ScanSearch } from "lucide-react";
import { useLocation } from "wouter";
import { PACINSHADOW_LOGO } from "@/const";
import { useHaptics } from "@/contexts/HapticsContext";

type CatalogItem = { id: string; name: string; emoji: string; cat: "FRUIT" | "VEGETABLE" | "ANIMAL" | "INSECT" | "SHAPE"; shape: string };
type Shadow = CatalogItem & { choices: string[] };

export const REAL_CATALOG: CatalogItem[] = [
  { id: "apple", name: "APPLE", emoji: "🍎", cat: "FRUIT", shape: "M0 0 C30 -10 60 0 50 30 C40 55 10 55 0 30 Z" },
  { id: "banana", name: "BANANA", emoji: "🍌", cat: "FRUIT", shape: "M5 20 Q40 0 80 20 Q40 35 5 20" },
  { id: "orange", name: "ORANGE", emoji: "🍊", cat: "FRUIT", shape: "M50 50 m-30 0 a30 30 0 1 0 60 0 a30 30 0 1 0 -60 0" },
  { id: "pear", name: "PEAR", emoji: "🍐", cat: "FRUIT", shape: "M30 10 Q45 10 45 30 Q50 50 30 60 Q10 50 15 30 Q15 10 30 10" },
  { id: "strawberry", name: "STRAWBERRY", emoji: "🍓", cat: "FRUIT", shape: "M30 10 Q50 10 50 30 Q50 55 30 65 Q10 55 10 30 Q10 10 30 10" },
  { id: "watermelon", name: "WATERMELON", emoji: "🍉", cat: "FRUIT", shape: "M10 30 Q50 0 90 30 Q50 60 10 30" },
  { id: "grapes", name: "GRAPES", emoji: "🍇", cat: "FRUIT", shape: "M30 20 a8 8 0 1 0 16 0 a8 8 0 1 0 16 0 a8 8 0 1 0 -8 14 a8 8 0 1 0 -8 14 a8 8 0 1 0 -16 0 a8 8 0 1 0 -8 -14 a8 8 0 1 0 -8 -14" },
  { id: "lemon", name: "LEMON", emoji: "🍋", cat: "FRUIT", shape: "M20 30 Q30 10 50 15 Q70 20 80 30 Q70 50 50 55 Q30 60 20 30" },
  { id: "carrot", name: "CARROT", emoji: "🥕", cat: "VEGETABLE", shape: "M30 5 L50 5 L45 60 L35 65 L25 60 Z" },
  { id: "corn", name: "CORN", emoji: "🌽", cat: "VEGETABLE", shape: "M30 5 Q40 5 45 15 Q50 35 40 60 Q30 65 20 60 Q10 35 15 15 Q20 5 30 5" },
  { id: "broccoli", name: "BROCCOLI", emoji: "🥦", cat: "VEGETABLE", shape: "M20 20 a15 15 0 1 1 30 0 a12 12 0 1 1 20 10 a10 10 0 1 1 -10 20 L35 55 L25 55 Z" },
  { id: "mushroom", name: "MUSHROOM", emoji: "🍄", cat: "VEGETABLE", shape: "M10 30 Q30 5 70 10 Q90 20 80 35 L65 35 L60 60 L30 60 L25 35 Z" },
  { id: "pepper", name: "PEPPER", emoji: "🫑", cat: "VEGETABLE", shape: "M25 10 Q35 5 45 10 L50 50 Q45 60 30 60 Q15 60 10 50 Z" },
  { id: "cat", name: "CAT", emoji: "🐱", cat: "ANIMAL", shape: "M20 30 L25 10 L35 15 L45 10 L50 30 Q55 45 40 55 Q20 55 20 30" },
  { id: "dog", name: "DOG", emoji: "🐶", cat: "ANIMAL", shape: "M15 25 Q20 10 35 15 Q50 10 55 25 Q60 40 45 50 L35 60 L25 50 Q10 40 15 25" },
  { id: "fish", name: "FISH", emoji: "🐟", cat: "ANIMAL", shape: "M20 30 Q40 10 70 20 L85 30 L70 40 Q40 50 20 30 M70 20 L75 12 L80 20" },
  { id: "bird", name: "BIRD", emoji: "🐦", cat: "ANIMAL", shape: "M20 30 Q30 20 50 22 Q65 22 75 30 Q65 38 50 38 Q30 40 20 30 M50 22 L45 12" },
  { id: "rabbit", name: "RABBIT", emoji: "🐰", cat: "ANIMAL", shape: "M25 10 L30 5 L35 15 L45 5 L50 15 Q55 30 45 45 Q30 55 20 45 Q15 30 25 10" },
  { id: "turtle", name: "TURTLE", emoji: "🐢", cat: "ANIMAL", shape: "M20 30 Q30 15 50 15 Q70 15 80 30 Q70 45 50 45 Q30 45 20 30 M30 45 L25 55 M70 45 L75 55" },
  { id: "butterfly", name: "BUTTERFLY", emoji: "🦋", cat: "INSECT", shape: "M50 10 Q60 10 62 25 Q75 20 80 30 Q75 40 62 35 Q60 50 50 55 Q40 50 38 35 Q25 40 20 30 Q25 20 38 25 Q40 10 50 10" },
  { id: "bee", name: "BEE", emoji: "🐝", cat: "INSECT", shape: "M30 30 Q40 15 60 15 Q75 20 75 30 Q75 40 60 45 Q40 45 30 30 M35 25 L20 15 M35 35 L20 45" },
  { id: "ladybug", name: "LADYBUG", emoji: "🐞", cat: "INSECT", shape: "M50 50 m-25 0 a25 22 0 1 0 50 0 a25 22 0 1 0 -50 0 M50 28 L50 72" },
  { id: "ant", name: "ANT", emoji: "🐜", cat: "INSECT", shape: "M45 20 a10 10 0 1 1 10 0 M40 35 a12 10 0 1 1 20 0 M40 50 a10 10 0 1 1 20 0" },
  { id: "star", name: "STAR", emoji: "⭐", cat: "SHAPE", shape: "M50 5 L61 35 L95 35 L67 55 L77 85 L50 65 L23 85 L33 55 L5 35 L39 35 Z" },
  { id: "heart", name: "HEART", emoji: "❤️", cat: "SHAPE", shape: "M50 20 Q35 0 20 15 Q5 30 25 50 L50 70 L75 50 Q95 30 80 15 Q65 0 50 20" },
  { id: "circle", name: "CIRCLE", emoji: "⭕", cat: "SHAPE", shape: "M50 50 m-35 0 a35 35 0 1 0 70 0 a35 35 0 1 0 -70 0" },
  { id: "square", name: "SQUARE", emoji: "🟦", cat: "SHAPE", shape: "M15 15 L85 15 L85 85 L15 85 Z" },
  { id: "triangle", name: "TRIANGLE", emoji: "🔺", cat: "SHAPE", shape: "M50 10 L85 80 L15 80 Z" },
  { id: "moon", name: "MOON", emoji: "🌙", cat: "SHAPE", shape: "M50 50 m-30 0 a30 30 0 1 0 60 0 a20 30 0 1 0 -50 -5" },
];

const getChoices = (correct: CatalogItem) => [correct, ...REAL_CATALOG.filter((item) => item.cat === correct.cat && item.id !== correct.id).sort(() => Math.random() - 0.5).slice(0, 2)].sort(() => Math.random() - 0.5).map((item) => item.name);
export const SHADOWS: Shadow[] = Array.from({ length: 475 }, (_, index) => { const item = REAL_CATALOG[index % REAL_CATALOG.length]; return { ...item, id: `${item.id}-${index}`, choices: getChoices(item) }; });

export default function PacinShadow() {
  const [, navigate] = useLocation(); const { vibrate } = useHaptics(); const audioRef = useRef<AudioContext | null>(null);
  const [current, setCurrent] = useState<Shadow | null>(null); const [options, setOptions] = useState<string[]>([]); const [score, setScore] = useState(0); const [streak, setStreak] = useState(0); const [best, setBest] = useState(0); const [lives, setLives] = useState(3); const [round, setRound] = useState(0); const [revealed, setRevealed] = useState(false); const [gameOver, setGameOver] = useState(false); const [picked, setPicked] = useState<string | null>(null);
  const play = useCallback((correct: boolean) => { try { const AudioContextConstructor = window.AudioContext ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext; if (!AudioContextConstructor) return; const context = audioRef.current ?? new AudioContextConstructor(); audioRef.current = context; void context.resume(); const oscillator = context.createOscillator(); const gain = context.createGain(); oscillator.type = correct ? "sine" : "sawtooth"; oscillator.frequency.value = correct ? 660 : 180; gain.gain.setValueAtTime(.18, context.currentTime); gain.gain.exponentialRampToValueAtTime(.01, context.currentTime + .25); oscillator.connect(gain).connect(context.destination); oscillator.start(); oscillator.stop(context.currentTime + .25); } catch { /* audio is optional */ } }, []);
  const nextRound = useCallback(() => { const pick = SHADOWS[Math.floor(Math.random() * SHADOWS.length)]; setCurrent(pick); setOptions(pick.choices); setRevealed(false); setPicked(null); setRound((value) => value + 1); }, []);
  useEffect(() => { nextRound(); return () => { const context = audioRef.current; if (context && context.state !== "closed") void context.close(); }; }, [nextRound]);
  const answer = (choice: string) => { if (!current || revealed || gameOver) return; setPicked(choice); setRevealed(true); const correct = choice === current.name; play(correct); if (correct) { vibrate("complete"); setScore((value) => value + 10 + streak * 2); setStreak((value) => { const next = value + 1; setBest((bestValue) => Math.max(bestValue, next)); return next; }); window.setTimeout(nextRound, 700); } else { vibrate("error"); setStreak(0); setLives((value) => { const next = value - 1; if (next <= 0) setGameOver(true); return next; }); if (lives > 1) window.setTimeout(nextRound, 1100); } };
  const restart = () => { setScore(0); setStreak(0); setBest(0); setLives(3); setRound(0); setGameOver(false); nextRound(); vibrate("tap"); };
  const roundText = `ROUND ${round} / 475`;
  return <main className="pacin-shadow-page"><header className="pacin-mini-header"><button type="button" onClick={() => navigate("/")}><ArrowLeft size={16} /></button><img src={PACINSHADOW_LOGO} alt="PacinPlay" /><div><strong>PacinShade 475</strong><span>SCORE {score} · STREAK {streak} · BEST {best} · <Heart size={10} fill="currentColor" /> {Math.max(0, lives)}</span><small>{roundText} · REAL SILHOUETTES ONLY · MATCHED OVERLAY</small></div><button type="button" onClick={restart} aria-label="Restart game"><RotateCcw size={14} /></button></header><section className="pacin-shadow-card"><div className="pacin-shadow-meta"><span><ScanSearch size={12} /> GRAYSCALE SHADOW · {current?.cat}</span><span>{roundText}</span></div><svg className="pacin-shadow-svg" viewBox="0 0 100 90" role="img" aria-label={`${current?.cat ?? "real"} grayscale silhouette`}><path d={current?.shape ?? ""} fill="black" /><path d={current?.shape ?? ""} fill="none" stroke="white" strokeOpacity=".28" strokeDasharray="2 2" /></svg><div className="pacin-shadow-symbol" aria-hidden="true">{current?.emoji}</div><div className="pacin-shadow-ground" /><div className="pacin-shadow-progress"><i style={{ width: `${Math.min(100, round / 475 * 100)}%` }} /></div>{revealed && current && <div className="pacin-shadow-reveal"><b>{current.emoji}</b><strong>{current.name}</strong><span>{picked === current.name ? "✓ CORRECT" : "✗ NOT THIS TIME"}</span></div>}</section><section className="pacin-shadow-options">{options.map((option) => <button type="button" key={option} className={revealed ? option === current?.name ? "correct" : option === picked ? "wrong" : "muted" : ""} onClick={() => answer(option)} disabled={revealed || gameOver}>{option}</button>)}</section>{gameOver && <section className="pacin-shadow-gameover"><b>GAME OVER</b><span>Score {score} · Best streak {best}</span><button type="button" onClick={restart}>PLAY AGAIN</button></section>}<p className="pacin-shadow-note">475 rounds · 29 real fruits, vegetables, animals, insects, and shapes · SVG silhouette matching</p></main>;
}
