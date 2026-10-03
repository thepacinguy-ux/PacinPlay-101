import { PACINGUY_CREDIT, PACINGUY_PRODUCTIONS_LOGO, PACINGUY_PRODUCTIONS_GIF } from "@/const";

export default function ProductionCredit() {
  return (
    <footer className="production-credit" aria-label="Production credit">
      <div className="production-credit-logo-wrap">
        <img className="production-credit-logo" src={PACINGUY_PRODUCTIONS_GIF} alt="PacinGuy Productions- PcinGame Universe" />
      </div>
      <div className="production-marquee" aria-live="off">
        <div className="production-marquee-track">
          <span>{PACINGUY_CREDIT}</span><span aria-hidden="true">✦</span>
          <span>{PACINGUY_CREDIT}</span><span aria-hidden="true">✦</span>
        </div>
      </div>
    </footer>
  );
}
