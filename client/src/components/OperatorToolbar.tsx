import { useEffect, useRef, useState } from "react";
import { closeGlobalMenu, toggleGlobalMenu } from "@/components/GlobalControlDock";

function dispatchShellTarget(target: "dashboard" | "search") { window.dispatchEvent(new CustomEvent("pacinplay:shell-nav", { detail: target })); }

export default function OperatorToolbar() {
  const [hidden, setHidden] = useState(false);
  const longPress = useRef<number | null>(null);
  useEffect(() => () => { if (longPress.current !== null) window.clearTimeout(longPress.current); }, []);
  const goBack = () => { closeGlobalMenu(); if (window.history.length > 1) window.history.back(); else dispatchShellTarget("dashboard"); };
  const goForward = () => { if (window.history.length > 1) window.history.forward(); else dispatchShellTarget("search"); };
  const clearLongPress = () => { if (longPress.current !== null) window.clearTimeout(longPress.current); longPress.current = null; };
  const hideToolbar = () => { clearLongPress(); setHidden(true); };
  if (hidden) return null;
  return <div className="operator-toolbar-top" role="toolbar" aria-label="Operator navigation toolbar">
    <button type="button" onClick={goBack} aria-label="Go back">← Back</button>
    <button type="button" onClick={goForward} aria-label="Go forward">Fwd →</button>
    <button type="button" onClick={toggleGlobalMenu} aria-label="Open menu">☰ Menu</button>
    <button type="button" className="operator-toolbar-hide" onPointerDown={() => { clearLongPress(); longPress.current = window.setTimeout(hideToolbar, 600); }} onPointerUp={clearLongPress} onPointerCancel={clearLongPress} onClick={hideToolbar} aria-label="Hide toolbar">Hide</button>
  </div>;
}
