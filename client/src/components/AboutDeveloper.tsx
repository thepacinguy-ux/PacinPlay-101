import { X, ExternalLink, Mail, Share2 } from "lucide-react";
import { BRAND } from "@/config/brand";
import { SOCIALS, isConfiguredSocialUrl } from "@/config/socials";
import { PACINGAME_COMPLETE, PACINGAME_UNIVERSE_CATEGORIES } from "@/data/pacinGameUniverse";
import PacinGuyLogo from "@/components/PacinGuyLogo";

const SOCIAL_LINKS = [
  ["▶️ YouTube - @PacinGuy", SOCIALS.youtube],
  ["🎵 TikTok - @PacinGuy", SOCIALS.tiktok],
  ["𝕏 X / Twitter - @PacinGuy", SOCIALS.x],
  ["📘 Facebook - PacinGuy", SOCIALS.facebook],
  ["📸 Instagram - @PacinGuy", SOCIALS.instagram],
  ["🌐 Website - pacinguy.com", SOCIALS.website],
] as const;

export default function AboutDeveloper({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  const share = async () => {
    const text = `Check out ${BRAND.appName} - ${BRAND.universeName} by ${BRAND.developerShort} - ${BRAND.liveCount} modules`;
    try {
      if (navigator.share) await navigator.share({ title: BRAND.appName, text, url: window.location.href });
      else await navigator.clipboard.writeText(`${text} ${window.location.href}`);
    } catch { /* sharing can be cancelled or unavailable */ }
  };
  return <div className="about-developer-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="about-developer-modal" role="dialog" aria-modal="true" aria-labelledby="about-developer-title">
      <button type="button" className="about-developer-close" onClick={onClose} aria-label="Close About Developer"><X size={22} /></button>
      <header className="about-developer-header"><PacinGuyLogo large /><div><h2 id="about-developer-title">{BRAND.developerName}</h2><p>Founder - {BRAND.company}</p><p>Creator of the {BRAND.universeName}</p></div></header>
      <article><h3>ABOUT RY</h3><p>Hi, I'm Ry - the PacinGuy. I built PacinGame from my own work, my own play, and my own ideas about how games should feel - fast to start, fair to play, and made to be shared. Every module in the PacinGame Universe started as something I wanted to play, use, or teach. I design, test, and tune each one myself with PacinGuy Productions.</p></article>
      <article><h3>ABOUT PACINGAME</h3><p>PacinGame is not one game - it's a Universe. {BRAND.liveCount} modules live today across 6 categories: Arcade, Boardroom, Mind &amp; Puzzle, Card Table, Life &amp; Wellness, and Workshop. Each category is a world. Each module is a game, a tool, or a studio - built to work alone, and better together.</p></article>
      <article><h3>CATEGORIES</h3><div className="about-category-grid">{PACINGAME_UNIVERSE_CATEGORIES.map((category) => <div key={category.id}><b>{category.shortName}</b><span>{category.count} modules · {category.price}</span></div>)}<div><b>{PACINGAME_COMPLETE.name.replace("PacinGame ", "")}</b><span>{PACINGAME_COMPLETE.count} modules · {PACINGAME_COMPLETE.price}</span></div></div></article>
      <article><h3>FOLLOW RY - HOT LINKS</h3><div className="about-social-grid">{SOCIAL_LINKS.map(([label, href]) => isConfiguredSocialUrl(href) ? <a key={label} href={href} target="_blank" rel="noreferrer"><span>{label}</span><ExternalLink size={15} /></a> : <button type="button" key={label} disabled><span>{label}</span><small>Coming Soon</small></button>)}<a href={`mailto:${BRAND.supportEmail}`}><span><Mail size={15} /> Email {BRAND.company}</span><ExternalLink size={15} /></a><button type="button" onClick={() => void share()}><span><Share2 size={15} /> Share {BRAND.appName}</span><ExternalLink size={15} /></button></div></article>
      <footer><p>{BRAND.appName} · {BRAND.universeName} · {BRAND.copyright} · {BRAND.tagline} · Version {BRAND.version}</p><button type="button" onClick={onClose}>← Back to {BRAND.appName}</button></footer>
    </section>
  </div>;
}
