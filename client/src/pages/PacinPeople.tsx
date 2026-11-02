import { useEffect, useState } from "react";
import { Link } from "wouter";
import { PACINPEOPLE_LOGO } from "@/const";
import AvatarMannequin from "@/components/AvatarMannequin";
import { Avatar, DEFAULT_AVATAR, clampAvatar } from "@/components/avatarSpecs";

const AVATAR_ARCHETYPES = [
  { name: "EMBER", tone: "Warm orange", mark: "●", description: "Bright energy and expressive play." },
  { name: "MINT", tone: "Soft green", mark: "◆", description: "Calm focus and gentle pacing." },
  { name: "LILAC", tone: "Creative purple", mark: "✦", description: "Imagination, style, and recall." },
  { name: "SUN", tone: "Golden yellow", mark: "▲", description: "Confidence and social connection." },
];

function readAvatar(): Avatar {
  try { return clampAvatar(JSON.parse(localStorage.getItem("pacin_active_character") || "{}")); } catch { return DEFAULT_AVATAR; }
}
function readRegistry(): Avatar[] {
  try { return JSON.parse(localStorage.getItem("pacin_avatar_registry") || "[]").map((item: Avatar) => clampAvatar(item)); } catch { return []; }
}

export default function PacinPeople() {
  const [operator, setOperator] = useState<Avatar>(() => readAvatar());
  const [team, setTeam] = useState<Avatar[]>(() => readRegistry());
  useEffect(() => {
    const refresh = () => { setOperator(readAvatar()); setTeam(readRegistry()); };
    window.addEventListener("storage", refresh);
    const timer = window.setInterval(refresh, 1000);
    return () => { window.removeEventListener("storage", refresh); window.clearInterval(timer); };
  }, []);
  return (
    <main className="pacin-people-shell">
      <header className="pacin-people-header">
        <Link href="/" className="pacin-people-back">← Universe</Link>
        <img src={PACINPEOPLE_LOGO} alt="PacinGuy Productions- PcinGame Universe" />
        <div><p className="pacin-people-kicker">LIFE &amp; WELLNESS · AVATAR MATRIX</p><h1>Pacin<span>People</span></h1><p>Shared live identity from the PacinStyle operator generator.</p></div>
      </header>
      <section className="pacin-people-hero" aria-label="PacinPeople avatar matrix introduction">
        <div><b>ACTIVE OPERATOR · LIVE MANNEQUIN</b><h2>{operator.name || "Unnamed PacinPerson"}</h2><p>{Number(operator.height).toFixed(2)}m · Y-up coordinate contract · local-first registry.</p><Link href="/style" className="pacin-people-primary">OPEN PACINSTYLE BUILDER →</Link></div>
        <div className="pacin-people-live-avatar"><AvatarMannequin a={operator} anim="idle" width={260} height={360} /></div>
      </section>
      <section className="pacin-people-grid" aria-label="PacinPeople avatar registry">
        {team.length ? team.map((avatar) => <article key={avatar.id} className="pacin-people-card pacin-people-squad-card"><AvatarMannequin a={avatar} anim="idle" width={140} height={190} interactive={false} /><div><h3>{avatar.name || "Unnamed"}</h3><small>{Number(avatar.height).toFixed(2)}m · Outfit {avatar.outfit}</small></div></article>) : AVATAR_ARCHETYPES.map((avatar) => <article key={avatar.name} className="pacin-people-card"><span aria-hidden="true">{avatar.mark}</span><div><h3>{avatar.name}</h3><small>{avatar.tone}</small><p>{avatar.description}</p></div><Link href="/style">CREATE</Link></article>)}
      </section>
      <footer className="pacin-people-footer">LOCAL-FIRST IDENTITY · SHARED PACINSTYLE ENGINE · OPERATOR CONTROL</footer>
    </main>
  );
}
