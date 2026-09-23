import { useLocation } from "wouter";

const MODULE_PATHS = new Set([
  "/chess", "/toronto", "/mymy", "/pacingrid", "/pacinperimeter", "/pacepoint", "/matching",
  "/riposte", "/pong", "/grounds", "/leap", "/arbitrage", "/presidents", "/poker", "/progress",
  "/path", "/patch", "/caribbean", "/hockey", "/pets", "/puzzle", "/drop", "/pacin3", "/pacingraph",
  "/trio", "/cards", "/conquest", "/flow", "/solitaire", "/gin", "/pulse", "/spades", "/memo",
  "/vault", "/track", "/portal", "/cantina", "/log", "/pop", "/doodle", "/sort", "/bounce",
  "/breathe", "/drum", "/ark", "/pacinArk", "/car", "/scribe",
]);

export default function BottomMarquee() {
  const [location] = useLocation();
  const isModule = MODULE_PATHS.has(location);

  return (
    <div id="thinBottomMarquee" className={isModule ? "is-module" : undefined} aria-label="PacinGuy Productions">
      <b>PacinGuy</b>
      <div className="pacin-bottom-marquee-track">
        BROUGHT TO YOU BY THE CREATIVE MINDS AT PACINGUY PRODUCTIONS&nbsp; • &nbsp;
        BROUGHT TO YOU BY THE CREATIVE MINDS AT PACINGUY PRODUCTIONS&nbsp; • &nbsp;
      </div>
    </div>
  );
}

export { MODULE_PATHS };
