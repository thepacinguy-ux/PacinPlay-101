import { useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { toggleGlobalMenu } from "@/components/GlobalControlDock";

type ShellTarget = "dashboard" | "search";

function dispatchShellTarget(target: ShellTarget) {
  window.dispatchEvent(new CustomEvent("pacinplay:shell-nav", { detail: target }));
}

function parentPath(current: string) {
  const clean = current.split("?")[0].split("#")[0].replace(/\/+$/, "") || "/";
  if (clean === "/") return "/";
  const parts = clean.split("/").filter(Boolean);
  parts.pop();
  return parts.length ? `/${parts.join("/")}` : "/";
}

export default function GlobalFloatingNav({ onOpenMenu }: { onOpenMenu?: () => void }) {
  const [location, setLocation] = useLocation();
  const previousLocation = useRef(location);
  const forwardStack = useRef<string[]>([]);

  useEffect(() => {
    if (location !== previousLocation.current) {
      if (parentPath(location) !== parentPath(previousLocation.current)) {
        forwardStack.current = [];
      }
      previousLocation.current = location;
    }
  }, [location]);

  const goBack = () => {
    if (location === "/" || location === "") {
      dispatchShellTarget("dashboard");
      return;
    }
    forwardStack.current.push(location);
    setLocation(parentPath(location));
  };

  const goForward = () => {
    const next = forwardStack.current.pop();
    if (next) {
      setLocation(next);
      return;
    }
    if (location === "/" || location === "") dispatchShellTarget("search");
    else setLocation("/");
  };

  return (
    <nav className="pacin-global-control-bar" aria-label="Global navigation controls">
      <button type="button" className="pacin-global-control pacin-global-back" onClick={goBack} aria-label="Back">
        <span aria-hidden="true">←</span>
        <b>Back</b>
      </button>
      <button type="button" className="pacin-global-control pacin-global-menu" onClick={() => { toggleGlobalMenu(); onOpenMenu?.(); }} aria-label="Open PacinPlay menu">
        <span aria-hidden="true">☰</span>
        <b>Menu</b>
      </button>
      <button type="button" className="pacin-global-control pacin-global-forward" onClick={goForward} aria-label="Forward">
        <b>Fwd</b>
        <span aria-hidden="true">→</span>
      </button>
    </nav>
  );
}
