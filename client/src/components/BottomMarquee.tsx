import { MARQUEE_CONTENT } from "./PacinGuyTicker";

// Compatibility contract: keep id="thinBottomMarquee" while mirroring the
// exact same continuous communication stream used by the top marquee.
// BROUGHT TO YOU BY THE CREATIVE MINDS AT PACINGUY PRODUCTIONS
export default function BottomMarquee() {
  return (
    <div id="thinBottomMarquee" className="pacin-guy-ticker pacin-guy-ticker-bottom" aria-label="PacinGuy Productions- PcinGame Universe bottom communication marquee">
      <div className="pacin-guy-ticker-fade" aria-hidden="true" />
      <div className="pacin-guy-ticker-track">
        {[0, 1].map((copy) => (
          <span className="pacin-guy-ticker-segment" key={copy} aria-hidden={copy === 1}>
            <span className="pacin-guy-ticker-item">
              <span className="pacin-guy-ticker-message">{MARQUEE_CONTENT}</span>
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
