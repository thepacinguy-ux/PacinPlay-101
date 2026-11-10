// Communication statements supplied for the PacinGuy operator experience.
// Keep these as one ordered stream so every statement appears in the marquee
// without timed replacement, flashing, or a reset between messages.
const PACINGUY_COMMUNICATIONS = [
  "OPERATOR USE · BUILD WITH PURPOSE",
  "LEARNING VALUE · PRACTICE BECOMES PROGRESS",
  "WELLBEING · MAKE SPACE TO RESET",
  "IMPACT · SMALL ACTIONS COMPOUND",
  "SUGGESTED USE · PLAY · CREATE · TRACK · GROW",
  "PACINWAVE · LAYER YOUR VOICE · FIND YOUR RHYTHM",
  "PACINTRACK · SEE WHAT YOU WORK · WHERE YOU GO · WHAT YOU EARN",
  "VIRTUAL OPPONENTS READY · YOUR NEXT MOVE IS YOURS",
  "PACINGUY PRODUCTIONS · PCINGAME UNIVERSE",
];

export const MARQUEE_CONTENT = `${PACINGUY_COMMUNICATIONS.join(" ✦ ")} ✦`;

export default function PacinGuyTicker() {
  return (
    <div className="pacin-guy-ticker" aria-label="PacinGuy Productions- PcinGame Universe communication marquee">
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
