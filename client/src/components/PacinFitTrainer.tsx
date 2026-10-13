import { useEffect, useMemo, useRef, useState } from "react";

type MoveCode = "STR" | "WRM" | "WRK";
type Move = {
  id: string;
  code: MoveCode;
  name: string;
  file: string;
  duration: number;
  met: number;
  prompts: string[];
};

/** Add future clips here as they are supplied and uploaded. */
export const PACINFIT_TRAINER_MOVES: Move[] = [
  { id: "STR_03", code: "STR", name: "Shoulder & Arm Stretch", file: "/manus-storage/pacinfit-silent-102996_ec885bb7_6de20dab.mp4", duration: 30, met: 2.5, prompts: ["Relax the shoulders", "Breathe in", "Open through the arms"] },
  { id: "STR_04", code: "STR", name: "Hip-Flexor Lunge", file: "/manus-storage/pacinfit-silent-102998_c61e1cd4_6870c53c.mp4", duration: 30, met: 2.5, prompts: ["Keep the front knee supported", "Exhale and release", "Stay tall"] },
  { id: "STR_05", code: "STR", name: "Calf Step Stretch", file: "/manus-storage/pacinfit-silent-103000_4a376b4c_0416a975.mp4", duration: 30, met: 2.3, prompts: ["Lower the heel gently", "Keep the ankle aligned", "Breathe into the calf"] },
  { id: "WRM_03", code: "WRM", name: "Arm Circles", file: "/manus-storage/pacinfit-silent-103003_7425af18_6701bc9c.mp4", duration: 30, met: 3.5, prompts: ["Circle slowly", "Warm the shoulders", "Keep the ribs relaxed"] },
  { id: "WRK_03", code: "WRK", name: "Mountain Climbers", file: "/manus-storage/pacinfit-silent-103005_a5454d73_3bfd29bd.mp4", duration: 30, met: 8, prompts: ["Keep the core steady", "Move with control", "Last ten seconds"] },
  { id: "WRM_04", code: "WRM", name: "Arm Circles · Open", file: "/manus-storage/pacinfit-silent-103011_981d7f3c_ee77e9c5.mp4", duration: 30, met: 3.5, prompts: ["Reach through the fingertips", "Circle with control", "Relax the neck"] },
  { id: "STR_06", code: "STR", name: "Side-Bend Stretch", file: "/manus-storage/pacinfit-silent-103013_f8b4bce1_e90e2109.mp4", duration: 30, met: 2.3, prompts: ["Lengthen the side body", "Breathe into the ribs", "Return slowly"] },
  { id: "STR_07", code: "STR", name: "Seated Mobility", file: "/manus-storage/pacinfit-silent-103015_c012e66d_d6c1c57e.mp4", duration: 30, met: 2.3, prompts: ["Sit tall", "Move without forcing", "Breathe steadily"] },
  { id: "WRK_04", code: "WRK", name: "Push-Ups · Form", file: "/manus-storage/pacinfit-silent-103017_eebd0524_224f41a4.mp4", duration: 30, met: 8, prompts: ["Brace the core", "Keep the elbows controlled", "Finish strong"] },
  { id: "WRM_05", code: "WRM", name: "Standing Balance Leg Raise", file: "/manus-storage/pacinfit-silent-103019_08889d4f_2cb97429.mp4", duration: 30, met: 3.5, prompts: ["Find a steady point", "Lift with control", "Switch sides smoothly"] },
  { id: "STR_08", code: "STR", name: "Seated Hamstring Stretch", file: "/manus-storage/pacinfit-silent-103021_ddfe963a_04965988.mp4", duration: 30, met: 2.3, prompts: ["Reach from the hips", "Keep the breath easy", "Release gently"] },
];

export default function PacinFitTrainer() {
  const [filter, setFilter] = useState<"ALL" | MoveCode>("ALL");
  const [current, setCurrent] = useState(PACINFIT_TRAINER_MOVES[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [rem, setRem] = useState(current.duration);
  const [cal, setCal] = useState(0);
  const [weight, setWeight] = useState(75);
  const [voiceOn, setVoiceOn] = useState(true);
  const [full, setFull] = useState(false);
  const [routine, setRoutine] = useState<Move[]>([PACINFIT_TRAINER_MOVES[0], PACINFIT_TRAINER_MOVES[1], PACINFIT_TRAINER_MOVES[4], PACINFIT_TRAINER_MOVES[10]]);
  const [idx, setIdx] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const totalCalRef = useRef(0);

  const filtered = useMemo(() => filter === "ALL" ? PACINFIT_TRAINER_MOVES : PACINFIT_TRAINER_MOVES.filter((move) => move.code === filter), [filter]);
  const speak = (text: string) => {
    if (!voiceOn || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
  };

  useEffect(() => {
    if (!isPlaying) return;
    intervalRef.current = setInterval(() => {
      setRem((remaining) => {
        const next = remaining - 1;
        const add = current.met * weight / 3600;
        totalCalRef.current += add;
        setCal(totalCalRef.current);
        if (next === Math.floor(current.duration * .5)) speak(current.prompts[1] || "Halfway");
        if (next === Math.floor(current.duration * .25)) speak(current.prompts[2] || "Almost there");
        if (next <= 0) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          if (idx < routine.length - 1) {
            const nextMove = routine[idx + 1];
            setIdx(idx + 1);
            setCurrent(nextMove);
            setRem(nextMove.duration);
            window.setTimeout(() => videoRef.current?.play().catch(() => undefined), 0);
            speak(`Next ${nextMove.name}`);
            return nextMove.duration;
          }
          setIsPlaying(false);
          speak("Routine complete");
          return 0;
        }
        return next;
      });
    }, 1000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [current, idx, isPlaying, routine, voiceOn, weight]);

  const selectMove = (move: Move) => {
    setCurrent(move);
    setRem(move.duration);
    setIdx(0);
    videoRef.current?.load();
    speak(move.name);
  };
  const togglePlayback = () => {
    if (!videoRef.current) return;
    if (isPlaying) videoRef.current.pause(); else videoRef.current.play().catch(() => undefined);
    setIsPlaying((value) => !value);
  };

  return (
    <section className={`pacinfit-trainer ${full ? "pacinfit-trainer-full" : ""}`} aria-label="PacinFIT trainer">
      <header className="pacinfit-trainer-head">
        <div><b>PACINFIT TRAINER</b><small>STR · WRM · WRK · CAL · VOICE</small></div>
        <div className="pacinfit-trainer-head-actions"><span>{cal.toFixed(1)} kcal</span><button type="button" onClick={() => setFull((value) => !value)}>{full ? "EXIT FULL" : "FULLSCREEN"}</button></div>
      </header>
      <div className="pacinfit-trainer-body">
        <div className="pacinfit-trainer-video">
          <video ref={videoRef} src={current.file} loop muted playsInline controls preload="metadata" onPlay={() => setIsPlaying(true)} onPause={() => setIsPlaying(false)} aria-label={`${current.name} PacinFIT demonstration`} />
          <div className="pacinfit-trainer-overlay"><small>{current.code} · {current.met} MET · {current.name}</small><strong>{String(Math.floor(rem / 60)).padStart(2, "0")}:{String(rem % 60).padStart(2, "0")}</strong><div><i style={{ width: `${Math.max(0, Math.min(100, ((current.duration - rem) / current.duration) * 100))}%` }} /></div></div>
          <div className="pacinfit-trainer-controls"><button type="button" onClick={togglePlayback}>{isPlaying ? "PAUSE" : "START GUIDED"}</button><button type="button" onClick={() => setVoiceOn((value) => !value)}>{voiceOn ? "VOICE ON" : "VOICE OFF"}</button></div>
        </div>
        <aside className="pacinfit-trainer-menu">
          <div className="pacinfit-trainer-routine">ROUTINE · {routine.length} MOVES <span>{Math.round(routine.reduce((sum, move) => sum + move.duration, 0) / 60)} MIN</span></div>
          <div className="pacinfit-trainer-filters">{(["ALL", "WRM", "STR", "WRK"] as const).map((item) => <button type="button" key={item} className={filter === item ? "active" : ""} onClick={() => setFilter(item)}>{item}</button>)}</div>
          <div className="pacinfit-trainer-list">{filtered.map((move) => <button type="button" key={move.id} className={current.id === move.id ? "active" : ""} onClick={() => selectMove(move)}><span><b>{move.name}</b><small>{move.code} · {move.duration}s · {move.met} MET</small></span><em onClick={(event) => { event.stopPropagation(); setRoutine((items) => items.some((item) => item.id === move.id) ? items : [...items, move]); }}>+</em></button>)}</div>
          <label className="pacinfit-trainer-weight">Weight for calorie burn <input type="number" min="30" max="250" value={weight} onChange={(event) => setWeight(Number(event.target.value) || 75)} /> kg</label>
          <div className="pacinfit-trainer-note">Silent video mode is active. Module voice cues are the only audio source; more clips can be added to the registry.</div>
        </aside>
      </div>
    </section>
  );
}
