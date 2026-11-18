import { Rocket, Shield, Sparkles, Trophy } from "lucide-react";
import { useLocation } from "wouter";
import { PACINORBIT_LOGO } from "@/const";

const writeOrbitState = (mode: "solo" | "two-player") => {
  try {
    localStorage.setItem("pacin_orbit_state", JSON.stringify({ level: 1, starsNeeded: 20, time: 60, shields: 2, speed: 1, asteroids: 5, starValue: 10, mode, active: true }));
  } catch { /* Orbit remains playable if storage is unavailable. */ }
};

export default function PacinOrbit() {
  const [, navigate] = useLocation();
  const start = (mode: "solo" | "two-player") => { writeOrbitState(mode); navigate("/arcade/orbit/level"); };
  return (
    <main className="module-safe-screen">
      <section className="module-card pacin-orbit-card">
        <header className="module-card-header">
          <img src={PACINORBIT_LOGO} alt="PacinGuy Productions- PcinGame Universe" />
          <div><small>ARCADE · SPACE FLIGHT · 25 LEVELS</small><h1>PacinOrbit</h1></div>
        </header>
        <p>Fly a local space run, collect stars, dodge asteroids, spend shields wisely, and unlock new ship colors as you clear boss milestones.</p>
        <div className="module-actions">
          <button type="button" onClick={() => start("solo")}><Rocket size={15} /> Start Level 1</button>
          <button type="button" onClick={() => start("two-player")}><Shield size={15} /> 2-Player Mode</button>
          <button type="button" onClick={() => navigate("/arcade/orbit/level-select")}><Trophy size={15} /> Level Select</button>
          <button type="button" onClick={() => navigate("/arcade/orbit/colors")}><Sparkles size={15} /> Ship Colors</button>
        </div>
        <footer>Local-first progress · stars, shields, obstacles, and Virtual Opponents ready.</footer>
      </section>
    </main>
  );
}
