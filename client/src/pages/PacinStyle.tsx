import { useCallback, useEffect, useState } from "react";
import { Link } from "wouter";
import { Dices, Heart, RefreshCw, Sparkles } from "lucide-react";
import { PACINSTYLE_LOGOS } from "@/const";

function randomIndex(except: number | null = null) {
  if (PACINSTYLE_LOGOS.length < 2) return 0;
  let next = Math.floor(Math.random() * PACINSTYLE_LOGOS.length);
  while (next === except) next = Math.floor(Math.random() * PACINSTYLE_LOGOS.length);
  return next;
}

export default function PacinStyle() {
  const [logoIndex, setLogoIndex] = useState(() => randomIndex());
  const [randomActionCount, setRandomActionCount] = useState(0);

  const randomizeLogo = useCallback(() => {
    setLogoIndex((current) => randomIndex(current));
    setRandomActionCount((count) => count + 1);
  }, []);

  useEffect(() => {
    // A quiet background surprise: the active style can change during operation.
    const timer = window.setInterval(() => {
      if (Math.random() < 0.45) randomizeLogo();
    }, 30_000);
    return () => window.clearInterval(timer);
  }, [randomizeLogo]);

  const activeLogo = PACINSTYLE_LOGOS[logoIndex];

  return (
    <main className="pacin-style-page">
      <section className="pacin-style-shell" aria-labelledby="pacin-style-title">
        <header className="pacin-style-header">
          <Link href="/" className="pacin-style-back">← Universe</Link>
          <div className="pacin-style-brand">
            <img src={activeLogo.src} alt="PacinGuy Productions- PcinGame Universe" />
            <div>
              <p className="pacin-style-kicker">PacinPeople // Style Lab</p>
              <h1 id="pacin-style-title">Pacin<span>Style</span></h1>
              <p>Full Body + Trading Cards + BlackBerry Elite</p>
            </div>
          </div>
          <button type="button" className="pacin-style-random" onClick={randomizeLogo}>
            <Dices size={16} /> Random action
          </button>
        </header>

        <section className="pacin-style-hero">
          <div className="pacin-style-hero-copy">
            <div className="pacin-style-badge"><Sparkles size={14} /> STYLE SIGNAL {String(logoIndex + 1).padStart(2, "0")}/{PACINSTYLE_LOGOS.length}</div>
            <h2>{activeLogo.label}</h2>
            <p>{activeLogo.description}</p>
            <div className="pacin-style-actions">
              <button type="button" onClick={randomizeLogo}><RefreshCw size={15} /> Shuffle logo</button>
              <span><Heart size={14} /> PG-safe creative workspace</span>
            </div>
          </div>
          <div className="pacin-style-art-card">
            <img src={activeLogo.src} alt="PacinGuy Productions- PcinGame Universe" />
            <span>Active style signal</span>
          </div>
        </section>

        <section className="pacin-style-tools" aria-label="PacinStyle tools">
          <article><b>FULL BODY MATRIX</b><span>Shape, posture, skin tone, eyes, hair, and fashion presets.</span></article>
          <article><b>TRADING CARD PREVIEW</b><span>Build a shareable PacinPeople identity card from the active look.</span></article>
          <article><b>BLACKBERRY ELITE</b><span>Add the operator QWERTY accessory line to a creation.</span></article>
        </section>

        <footer className="pacin-style-footer">
          <span>Logo random actions: {randomActionCount}</span>
          <span>Changes on load and may rotate during operation.</span>
        </footer>
      </section>
    </main>
  );
}
