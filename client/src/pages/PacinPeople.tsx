import { Link } from "wouter";
import { PACINPEOPLE_LOGO } from "@/const";

const AVATAR_ARCHETYPES = [
  { name: "EMBER", tone: "Warm orange", mark: "●", description: "Bright energy and expressive play." },
  { name: "MINT", tone: "Soft green", mark: "◆", description: "Calm focus and gentle pacing." },
  { name: "LILAC", tone: "Creative purple", mark: "✦", description: "Imagination, style, and recall." },
  { name: "SUN", tone: "Golden yellow", mark: "▲", description: "Confidence and social connection." },
];

export default function PacinPeople() {
  return (
    <main className="pacin-people-shell">
      <header className="pacin-people-header">
        <Link href="/" className="pacin-people-back">← Universe</Link>
        <img src={PACINPEOPLE_LOGO} alt="PacinGuy Productions- PcinGame Universe" />
        <div><p className="pacin-people-kicker">LIFE &amp; WELLNESS · AVATAR MATRIX</p><h1>Pacin<span>People</span></h1><p>Build a calm, expressive digital identity for your PacinGame routines.</p></div>
      </header>
      <section className="pacin-people-hero" aria-label="PacinPeople avatar matrix introduction">
        <div><b>AVATAR MATRIX · MII STYLE CREATOR</b><h2>Choose a starting signal.</h2><p>Pick a visual archetype, then open the full PacinStyle creator for mannequin proportions, face work, wardrobe, and trading-card export.</p><Link href="/style" className="pacin-people-primary">OPEN FULL CREATOR →</Link></div>
        <img src={PACINPEOPLE_LOGO} alt="PacinGuy Productions- PcinGame Universe" />
      </section>
      <section className="pacin-people-grid" aria-label="PacinPeople avatar archetypes">
        {AVATAR_ARCHETYPES.map((avatar) => <article key={avatar.name} className="pacin-people-card"><span aria-hidden="true">{avatar.mark}</span><div><h3>{avatar.name}</h3><small>{avatar.tone}</small><p>{avatar.description}</p></div><Link href="/style">CREATE</Link></article>)}
      </section>
      <footer className="pacin-people-footer">LOCAL-FIRST IDENTITY · NO SCORE CHASING · OPERATOR CONTROL</footer>
    </main>
  );
}
