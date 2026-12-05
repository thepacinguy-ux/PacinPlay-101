// Communication statements supplied for the PacinPlay operator experience.
// Paused modules are intentionally excluded from this shared marquee.
const PACINGUY_COMMUNICATIONS = [
  "OPERATOR USE · BUILD WITH PURPOSE",
  "LEARNING VALUE · PRACTICE BECOMES PROGRESS",
  "WELLBEING · MAKE SPACE TO RESET",
  "IMPACT · SMALL ACTIONS COMPOUND",
  "SUGGESTED USE · PLAY · CREATE · TRACK · GROW",
  "PACINTRACK · SEE WHAT YOU WORK · WHERE YOU GO · WHAT YOU EARN",
  "PACINGUY PRODUCTIONS · PACINPLAY",
];

export const MARQUEE_CONTENT = `${PACINGUY_COMMUNICATIONS.join(" ✦ ")} ✦`;

export default function PacinGuyTicker() {
  return (
    <div className="pacin-guy-ticker" aria-label="PacinPlay communication marquee">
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
