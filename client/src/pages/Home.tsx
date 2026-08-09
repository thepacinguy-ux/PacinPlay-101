import { trpc } from "@/lib/trpc";
import { ArrowUpRight, Crown, Send, ShieldCheck, Sparkles, Swords } from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function Home() {
  const [, navigate] = useLocation();
  const createGame = trpc.game.create.useMutation({
    onSuccess: (game) => {
      localStorage.setItem(`turnchess:${game.code}:seat`, game.accessToken);
      navigate(`/g/${game.code}`);
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <main className="app-shell landing-page">
      <div className="memphis-field" aria-hidden="true"><i className="shape shape-circle" /><i className="shape shape-triangle" /><i className="shape shape-lilac" /><i className="shape shape-squiggle">〰</i><i className="shape shape-lines" /><i className="shape shape-dots">•••</i></div>
  <nav className="landing-nav"><a className="brand-lockup" href="/"><span className="brand-badge">PP</span><span>PACINGUY PRACTICE PROTOCOL</span></a><span className="nav-note">PLAY. SHARE. CHECKMATE.</span></nav>
      <section className="landing-hero">
        <div className="hero-copy">
          <p className="eyebrow hero-eyebrow"><Sparkles size={15} /> Chess for the group chat</p>
          <h1>YOUR NEXT <span>MOVE</span> <i>IS</i> <em>ONE LINK AWAY.</em></h1>
          <p className="hero-description">Start a board, pop it into WhatsApp, and play at your own pace. Your game stays right where you left it.</p>
          <button type="button" className="create-action" onClick={() => createGame.mutate()} disabled={createGame.isPending}><Swords size={21} /> {createGame.isPending ? "Creating board…" : "Create new game"}<ArrowUpRight size={20} /></button>
          <div className="trust-row"><span><ShieldCheck size={17} /> Your game is saved</span><span><Send size={16} /> One-tap sharing</span></div>
        </div>
        <div className="hero-board-art" aria-label="Decorative chess board illustration">
          <div className="art-tag tag-one">YOUR TURN!</div><div className="art-tag tag-two">CHALLENGE ON</div>
          <div className="mini-board"><span>♜</span><span>♟</span><span>♞</span><span>♟</span><span>♟</span><span>♙</span><span>♘</span><span>♙</span><span>♕</span><span>♙</span><span>♙</span><span>♔</span><span>♙</span><span>♙</span><span>♙</span><span>♙</span></div>
          <div className="art-crown"><Crown size={46} /></div>
        </div>
      </section>
      <section className="how-it-works"><div><span>01</span><strong>Make a board</strong><p>A private game link, ready in a beat.</p></div><div><span>02</span><strong>Drop it in WhatsApp</strong><p>Invite your rival with one tap.</p></div><div><span>03</span><strong>Play when it suits</strong><p>Every move stays saved and synced.</p></div></section>
    </main>
  );
}
