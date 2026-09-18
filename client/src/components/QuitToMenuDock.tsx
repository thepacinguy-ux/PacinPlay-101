import { useState } from "react";
import { useLocation } from "wouter";

/** Persistent escape hatch for every module, optimized for mobile one-hand use. */
export default function QuitToMenuDock() {
  const [location, navigate] = useLocation();
  const [expanded, setExpanded] = useState(true);

  if (location === "/" || location === "") return null;

  return (
    <div className={`quit-menu-dock${expanded ? " is-expanded" : " is-collapsed"}`}>
      {expanded && (
        <button
          type="button"
          className="quit-menu-action"
          onClick={() => navigate("/")}
          aria-label="Quit current module and return to Operator Hub"
        >
          <span aria-hidden="true">←</span>
          <span>QUIT TO MENU</span>
        </button>
      )}
      <button
        type="button"
        className="quit-menu-toggle"
        onClick={() => setExpanded((value) => !value)}
        aria-expanded={expanded}
        aria-label={expanded ? "Collapse quit to menu control" : "Expand quit to menu control"}
        title={expanded ? "Collapse menu control" : "Quit to menu"}
      >
        {expanded ? "−" : "⌂"}
      </button>
    </div>
  );
}
