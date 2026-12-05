import { MARQUEE_CONTENT } from "./PacinGuyTicker";

// Compatibility contract: keep id="thinBottomMarquee" while mirroring the
// exact same continuous communication stream used by the top marquee.
// BROUGHT TO YOU BY THE CREATIVE MINDS AT PACINGUY PRODUCTIONS
export default function BottomMarquee() {
  return (
    <div id="thinBottomMarquee" className="pacin-guy-ticker pacin-guy-ticker-bottom" aria-label="PacinPlay bottom communication marquee">
      <span className="pacin-guy-ticker-message">{MARQUEE_CONTENT}</span>
    </div>
  );
}
