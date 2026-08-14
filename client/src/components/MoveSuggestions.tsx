import { useMemo, useState } from "react";
import { Lightbulb, Sparkles } from "lucide-react";
import { getSuggestedNextMoves } from "../../../shared/aiEngine";

type MoveSuggestionsProps = {
  fen: string;
  disabled?: boolean;
};

export default function MoveSuggestions({ fen, disabled = false }: MoveSuggestionsProps) {
  const [open, setOpen] = useState(false);
  const suggestions = useMemo(() => {
    try {
      return getSuggestedNextMoves(fen, 3);
    } catch {
      return [];
    }
  }, [fen]);

  return (
    <section className="suggestions-card" aria-label="Suggested next moves">
      <button
        type="button"
        className="suggestion-toggle"
        onClick={() => setOpen((current) => !current)}
        disabled={disabled || suggestions.length === 0}
        aria-expanded={open}
      >
        <Lightbulb size={17} />
        <span>Suggested next moves</span>
        <span className="suggestion-toggle-hint">{open ? "Hide" : "Show"}</span>
      </button>
      {open && (
        <div className="suggestion-list">
          <p className="suggestion-intro"><Sparkles size={14} /> Choose a line that fits your plan; these are prompts, not forced moves.</p>
          {suggestions.map((suggestion) => (
            <div className="suggestion-item" key={`${suggestion.from}-${suggestion.to}-${suggestion.san}`}>
              <span className={`suggestion-move ${suggestion.isCapture ? "is-capture" : ""}`}>{suggestion.san}</span>
              <span className="suggestion-reason">{suggestion.reason}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
