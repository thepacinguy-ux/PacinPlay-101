import ProductionCredit from "./ProductionCredit";

// Compatibility contract for the existing global banner: id="thinBottomMarquee" and
// BROUGHT TO YOU BY THE CREATIVE MINDS AT PACINGUY PRODUCTIONS remain the canonical labels.
// PacinGuyTicker is the separate top stream; this component is the bottom stream.
export default function BottomMarquee() {
  return <div id="thinBottomMarquee"><ProductionCredit /></div>;
}
