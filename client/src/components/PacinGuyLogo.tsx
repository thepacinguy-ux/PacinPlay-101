import { PACINGAME_HUB_ART } from "@/const";

export default function PacinGuyLogo({ onClick, large = false }: { onClick?: () => void; large?: boolean }) {
  const image = <img src={PACINGAME_HUB_ART} alt="PacinGuy Productions- PcinGame Universe" />;
  if (!onClick) return <div className={`pacinguy-logo ${large ? "is-large" : ""}`}>{image}</div>;
  return <button type="button" className={`pacinguy-logo ${large ? "is-large" : ""}`} onClick={onClick} aria-label="Open About Developer">{image}</button>;
}
