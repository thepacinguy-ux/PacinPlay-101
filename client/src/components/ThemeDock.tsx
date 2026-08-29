import { Moon, Sparkles, Sun } from "lucide-react";
import { useLocation } from "wouter";
import { useTheme, type Theme } from "@/contexts/ThemeContext";

const MODES: ReadonlyArray<{ id: Theme; label: string; icon: typeof Moon; title: string }> = [
  { id: "dark", label: "Dark", icon: Moon, title: "Use dark backgrounds" },
  { id: "light", label: "Bright", icon: Sun, title: "Use bright white backgrounds" },
  { id: "optimal", label: "Optimal", icon: Sparkles, title: "Use warm paper colors for lower visual fatigue" },
];

export default function ThemeDock() {
  const [location] = useLocation();
  const { theme, setTheme } = useTheme();
  if (location === "/" || location === "/hockey") return null;

  return (
    <nav id="themeDock" className="theme-dock" aria-label="Background theme">
      {MODES.map(({ id, label, icon: Icon, title }) => (
        <button
          key={id}
          type="button"
          className={theme === id ? "active" : ""}
          onClick={() => setTheme?.(id)}
          aria-pressed={theme === id}
          title={title}
        >
          <Icon size={13} aria-hidden="true" /> <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}
