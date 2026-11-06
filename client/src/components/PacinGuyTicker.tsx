import { PACINGUY_CREDIT } from "@/const";

// The top ticker intentionally shares the same source text as ProductionCredit's
// bottom marquee so both surfaces stay synchronized.
const MARQUEE_CONTENT = `${PACINGUY_CREDIT} ✦`;

export default function PacinGuyTicker() {
  return (
    <div className="pacin-guy-ticker" aria-label="PacinGuy Productions continuous marquee">
      <div className="pacin-guy-ticker-fade" aria-hidden="true" />
      <div className="pacin-guy-ticker-track">
        {[0, 1].map((copy) => (
          <span className="pacin-guy-ticker-segment" key={copy} aria-hidden={copy === 1}>
            {[0, 1, 2, 3].map((item) => (
              <span className="pacin-guy-ticker-item" key={`${copy}-${item}`}>
                <span className="pacin-guy-ticker-message">{MARQUEE_CONTENT.toUpperCase()}</span>
              </span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}
