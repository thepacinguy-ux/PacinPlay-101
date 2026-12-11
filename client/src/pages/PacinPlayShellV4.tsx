import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { useLocation } from "wouter";
import {
  Accessibility,
  Archive,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Clock3,
  Download,
  Eye,
  EyeOff,
  Grid2X2,
  Home,
  LibraryBig,
  List,
  LockKeyhole,
  Menu,
  Minus,
  MoreHorizontal,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Settings,
  Store,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  Type,
  UnlockKeyhole,
  Volume2,
  Vibrate,
  X,
} from "lucide-react";
import { PACINPLAY_LOGO } from "@/const";
import {
  PACIN_SHELL_BUNDLE_PRICE,
  PACIN_SHELL_CATEGORIES,
  PACIN_SHELL_MODULES,
  PACIN_SHELL_PLACEMENT_COUNT,
  PACIN_SHELL_PUMMELL_CHILD,
  PACIN_SHELL_UNIQUE_COUNT,
  type ShellCategory,
  type ShellCategoryId,
  type ShellModule,
} from "@/data/pacinPlayShellCatalogue";
import PacinFileManager from "@/components/PacinFileManager";
import LazyModuleThumbnail from "@/components/LazyModuleThumbnail";
import {
  backupBlob,
  backupFileName,
  countPacinPlayBackupItems,
  createPacinPlayBackup,
  filterPacinPlayBackup,
  downloadPacinPlayBackup,
  parsePacinPlayBackup,
  restorePacinPlayBackup,
  summarizePacinPlayBackup,
  backupCategoryTotals,
  PACINPLAY_BACKUP_CATEGORIES,
  PACINPLAY_BACKUP_CATEGORY_LABELS,
  type PacinPlayBackup,
  type PacinPlayBackupCategory,
  type PacinPlayBackupCategorySummary,
} from "@/lib/pacinPlayBackup";
import { FREE_TWELVE_FINAL } from "@/data/bundleManager";
import { pacinConfirm } from "@/components/PacinModal";

type ShellTab = "dashboard" | "home" | "library" | "search" | "settings";
type LibraryView = "category" | "all";
type SortMode = "az" | "used" | "recent";
type ReturnBehavior = "top" | "last" | "ask";
type ClassicId =
  | "guides"
  | "ark"
  | "missions"
  | "favorites"
  | "vault"
  | "help"
  | "about"
  | "daily"
  | "leaderboards"
  | "achievements"
  | "notifications"
  | "return";

type RecentRecord = { id: string; openedAt: string };

const compareModuleNames = (a: ShellModule, b: ShellModule) =>
  a.name
    .replace(/^The\s+/i, "")
    .localeCompare(b.name.replace(/^The\s+/i, ""), undefined, {
      sensitivity: "base",
    });
const moduleNameForId = (id: string, modules: ShellModule[]) =>
  modules.find(module => module.id === id)?.name || id;
function ShellModuleImage({
  source,
  alt,
  fallback,
  className,
}: {
  source: string;
  alt: string;
  fallback: ReactNode;
  className?: string;
}) {
  return (
    <LazyModuleThumbnail
      source={source}
      alt={alt}
      fallback={fallback}
      className={className}
    />
  );
}

function ShellAssetGate({ children }: { modules?: ShellModule[]; children: ReactNode }) {
  // Kept as a compatibility wrapper for the shell composition. It no longer
  // preloads every remote image before rendering text.
  return <>{children}</>;
}

function SettingsDisclosure({ id, title, open, onToggle, children }: { id: string; title: string; open: boolean; onToggle: () => void; children: ReactNode }) {
  return <section id={`settings-section-${id}`} className={`shell-settings-disclosure${open ? " is-open" : ""}`} aria-label={title}>
    <button type="button" className="shell-settings-disclosure-heading" onClick={onToggle} aria-expanded={open}>
      <b>{title}</b><ChevronDown size={17} className={open ? "is-open" : ""} />
    </button>
    {open && <div className="shell-settings-disclosure-body">{children}</div>}
  </section>;
}

function FavoritesBar({
  modules,
  favorites,
  onOpen,
  onToggleFavorite,
  onManage,
  onAdd,
}: {
  modules: ShellModule[];
  favorites: string[];
  onOpen: (module: ShellModule) => void;
  onToggleFavorite: (module: ShellModule) => void;
  onManage: () => void;
  onAdd: () => void;
}) {
  const favoriteModules = favorites
    .map(id => modules.find(module => module.id === id))
    .filter((module): module is ShellModule => Boolean(module))
    .sort(compareModuleNames);
  const visible = favoriteModules.slice(0, 10);
  return (
    <section className="shell-favs-bar" aria-label="My Favorites">
      <div className="shell-favs-heading">
        <div>
          <strong>⭐ My Favorites</strong>
          <span>{favoriteModules.length}/10</span>
        </div>
        <div className="shell-favs-actions">
          <button type="button" onClick={onManage}>
            MANAGE
          </button>
          <button type="button" className="shell-favs-add" onClick={onAdd}>
            ADD +
          </button>
        </div>
      </div>
      {visible.length === 0 ? (
        <div className="shell-favs-empty">
          <span>No Favorites yet — add your first five shortcuts.</span>
          <button type="button" onClick={onAdd}>
            BROWSE MODULES
          </button>
        </div>
      ) : (
        <>
          <div
            className="shell-favs-scroller"
            tabIndex={0}
            aria-label="Favorite modules, swipe to see more"
          >
            {visible.map(module => (
              <button
                type="button"
                className="shell-fav-thumb"
                key={module.id}
                onClick={() => onOpen(module)}
                onContextMenu={event => {
                  event.preventDefault();
                  onToggleFavorite(module);
                }}
                aria-label={`Open favorite ${module.name}`}
              >
                <span className="shell-fav-image">
                  {module.image ? (
                    <ShellModuleImage source={module.image!} alt={module.name} fallback={module.icon} />
                  ) : (
                    module.icon
                  )}
                </span>
                <b>{module.name}</b>
                {module.status !== "active" && <small>🔒</small>}
              </button>
            ))}
            {visible.length < 10 && (
              <button
                type="button"
                className="shell-fav-thumb shell-fav-add-tile"
                onClick={onAdd}
              >
                <span>＋</span>
                <b>Add</b>
              </button>
            )}
          </div>
          <div className="shell-favs-footer">
            <span aria-hidden="true">
              {visible.map((_, index) => (
                <i key={index} className={index < 5 ? "is-visible" : ""} />
              ))}
            </span>
            <small>Swipe for more →</small>
            <button
              type="button"
              onClick={() =>
                document
                  .querySelector<HTMLElement>(".shell-favs-scroller")
                  ?.scrollBy({ left: 300, behavior: "smooth" })
              }
              aria-label="Show more favorites"
            >
              ›
            </button>
          </div>
        </>
      )}
    </section>
  );
}

const DASHBOARD_PACIN_DOODLE_LOGO = "/pacinplay-art/109602_caa0c419_fdf9a1cf.webp";
type DashboardPreviewCopy = {
  whatItIs: string;
  howToPlay: string[];
  tip: string;
};
const DASHBOARD_PREVIEW_COPY: Record<string, DashboardPreviewCopy> = {
  "PacinChess": { whatItIs: "Classic chess, rebuilt for PacinPlay. Play vs computer or a friend.", howToPlay: ["Pick your colour", "Tap a piece to move", "Checkmate to win"], tip: "Control the centre early." },
  "PacinDoodle": { whatItIs: "Your free drawing pad. Draw, doodle, save your art.", howToPlay: ["Pick a colour", "Draw with your finger", "Save your doodle"], tip: "Your doodles can be backed up in Settings later." },
  "PacinGrid": { whatItIs: "Calm grid puzzles. Fill, match and clear the grid.", howToPlay: ["Look at the pattern", "Tap to place", "Complete the grid"], tip: "Start from the corners." },
  "PacinKub": { whatItIs: "Classic numbered-tile groups game. Build runs and sets.", howToPlay: ["Group tiles by number or colour", "Play runs and sets", "Empty your rack"], tip: "Save your jokers for the end." },
  "PacinLeap": { whatItIs: "Fast arcade leaping. Time your jumps, don't fall.", howToPlay: ["Tap to jump", "Land on platforms", "Go as far as you can"], tip: "Short taps = short jumps." },
  "PacinPop": { whatItIs: "Satisfying pop arcade. Pop, burst and clear.", howToPlay: ["Tap groups to pop", "Chain combos", "Clear the board"], tip: "Bigger groups = bigger score." },
  "PacinRiposte": { whatItIs: "Quick duel reflex game. Attack, block, riposte.", howToPlay: ["Watch your opponent", "Block at the right moment", "Riposte to score"], tip: "Patience wins duels." },
  "PacinRoots": { whatItIs: "Word and roots puzzle. Grow words from their roots.", howToPlay: ["Read the root", "Build words from it", "Grow your tree"], tip: "Think of word families." },
  "PacinScribe": { whatItIs: "Your writing pad for notes, stories and ideas.", howToPlay: ["Tap to write", "Save your note", "Find it later in your list"], tip: "Use it for quick ideas before you forget them." },
  "PacinTune": { whatItIs: "A calm violin tuner for Grown Folks. Listen to one string at a time and make tiny, safe adjustments.", howToPlay: ["Allow microphone access", "Play one violin string steadily", "Follow the words and tap Next String when you are ready"], tip: "Tune up slowly. If a peg feels stuck or a string feels too tight, stop and ask a teacher." },
  "PacinSolitaire": { whatItIs: "Classic card solitaire, clean and calm.", howToPlay: ["Tap or drag cards", "Stack by suit and order", "Clear all piles"], tip: "Always free the face-down cards first." },
  "PacinTrack": { whatItIs: "Your personal tracker. Track habits, moods and progress.", howToPlay: ["Tap + to add an entry", "Pick your mood / habit", "Watch your streak grow"], tip: "Small daily entries build big streaks." },
};

function FreeToolbar({
  modules,
  onOpen,
  recents,
  onSeeAll,
}: {
  modules: ShellModule[];
  onOpen: (module: ShellModule) => void;
  recents: RecentRecord[];
  onSeeAll: () => void;
}) {
  const freeModules = FREE_TWELVE_FINAL.map(name => modules.find(module => module.name === name))
    .filter((module): module is ShellModule => Boolean(module))
    .sort(compareModuleNames);
  const groups = PACIN_SHELL_CATEGORIES.map(item => ({
    id: item.id,
    label: item.label,
    accent: item.accent,
    logo: item.logo,
    modules: freeModules.filter(module => module.primaryCategory === item.id),
  })).filter(group => group.modules.length > 0);
  const played = new Set(recents.map(item => item.id));
  return (
    <section className="shell-free-toolbar" aria-label="Free to Play modules">
      <div className="shell-free-heading">
        <strong>🆓 Free to Play · {FREE_TWELVE_FINAL.length} Free Modules</strong>
        <button type="button" onClick={onSeeAll}>
          SEE ALL FREE
        </button>
      </div>
      <CollapsibleCategorySections
        groups={groups}
        ariaLabel="Free modules by category"
        renderModule={module => (
          <button
            type="button"
            className="shell-free-tile"
            key={module.id}
            onClick={() => onOpen(module)}
            aria-label={`Open free module ${module.name}`}
          >
            <span>
              {module.image ? (
                <ShellModuleImage source={module.image} alt={module.name} fallback={module.icon} />
              ) : (
                module.icon
              )}
            </span>
            <b>{module.name}</b>
            <small>{played.has(module.id) ? "Played ✓" : "FREE"}</small>
          </button>
        )}
      />
    </section>
  );
}

function DashboardGridTile({
  module,
  editing,
  moving,
  onOpen,
  onMoveStart,
  onToggleFavorite,
  onMove,
  favorite,
}: {
  module: ShellModule;
  editing: boolean;
  moving: boolean;
  onOpen: (module: ShellModule) => void;
  onMoveStart: (module: ShellModule) => void;
  onToggleFavorite?: (module: ShellModule) => void;
  onMove: (direction: -1 | 1) => void;
  favorite?: boolean;
}) {
  const dashboardImage =
    module.id === "pacin-doodle" ? DASHBOARD_PACIN_DOODLE_LOGO : module.image;
  return (
    <div className={`shell-dashboard-tile-wrap${moving ? " is-moving" : ""}`}>
      <div
        className="shell-free-tile shell-dashboard-reused-tile"
        role="button"
        tabIndex={0}
        onClick={() => {
          if (moving) {
            onMoveStart(module);
            return;
          }
          if (!editing) onOpen(module);
        }}
        onKeyDown={event => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            if (!editing) onOpen(module);
          }
        }}
        onContextMenu={event => {
          event.preventDefault();
          onMoveStart(module);
        }}
        onPointerDown={() => {
          if (editing) window.setTimeout(() => onMoveStart(module), 550);
        }}
        aria-label={`${module.name}${editing ? ". Editing mode: long-press to move." : ". Tap to open."}`}
      >
        <span>
          {dashboardImage ? (
            <ShellModuleImage source={dashboardImage!} alt={module.name} fallback={module.icon} />
          ) : (
            module.icon
          )}
        </span>
        <b title={module.name}>{module.name}</b>
        {FREE_TWELVE_FINAL.includes(module.name as (typeof FREE_TWELVE_FINAL)[number]) && <small>FREE</small>}
        {onToggleFavorite && (
          <span className="shell-dashboard-card-actions">
            <button
              type="button"
              className="shell-dashboard-favorite-star"
              onClick={event => {
                event.stopPropagation();
                onToggleFavorite(module);
              }}
              aria-label={`${favorite ? "Remove" : "Add"} ${module.name} ${favorite ? "from" : "to"} favorites`}
              aria-pressed={favorite}
            >
              <Star size={18} fill={favorite ? "currentColor" : "none"} />
            </button>
          </span>
        )}
      </div>
      {editing && (
        <div className="shell-dashboard-reorder-row">
          <button
            type="button"
            onClick={() => onMove(-1)}
            aria-label={`Move ${module.name} left`}
          >
            ◀
          </button>
          <button
            type="button"
            onClick={() => onMove(1)}
            aria-label={`Move ${module.name} right`}
          >
            ▶
          </button>
        </div>
      )}
      {editing && onToggleFavorite && favorite && (
        <button
          type="button"
          className="shell-dashboard-remove"
          onClick={() => onToggleFavorite(module)}
          aria-label={`Remove ${module.name} from favorites`}
        >
          ✕
        </button>
      )}
    </div>
  );
}

function DashboardTextFirstRow({
  module,
  onOpen,
  onPreview,
}: {
  module: ShellModule;
  onOpen: (module: ShellModule) => void;
  onPreview: (module: ShellModule) => void;
}) {
  const timerRef = useRef<number | null>(null);
  const startYRef = useRef(0);
  const longPressedRef = useRef(false);
  const clearPress = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = null;
  };
  const handlePointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    startYRef.current = event.clientY;
    longPressedRef.current = false;
    clearPress();
    timerRef.current = window.setTimeout(() => {
      longPressedRef.current = true;
      onPreview(module);
    }, 400);
  };
  const handlePointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (Math.abs(event.clientY - startYRef.current) > 10) clearPress();
  };
  const handlePointerUp = (event: ReactPointerEvent<HTMLButtonElement>) => {
    clearPress();
    if (!longPressedRef.current) onOpen(module);
  };
  return (
    <button
      type="button"
      className="shell-dashboard-list-row"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={clearPress}
      onKeyDown={event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen(module);
        }
      }}
      aria-label={`Open ${module.name}; hold for preview`}
    >
      <span className="shell-dashboard-list-thumb" aria-hidden="true">
        {module.image ? (
          <ShellModuleImage source={module.image} alt={module.name} fallback={module.icon} />
        ) : (
          module.icon
        )}
      </span>
      <span className="shell-dashboard-list-copy">
        <b>{module.name}</b>
        <small>{module.subtitle || module.description}</small>
      </span>
      <ChevronRight className="shell-dashboard-list-arrow" size={20} aria-hidden="true" />
    </button>
  );
}

function DashboardPreviewSheet({
  module,
  onClose,
  onOpen,
  favorite,
  onToggleFavorite,
}: {
  module: ShellModule;
  onClose: () => void;
  onOpen: (module: ShellModule) => void;
  favorite: boolean;
  onToggleFavorite: (module: ShellModule) => void;
}) {
  const startYRef = useRef(0);
  const copy = DASHBOARD_PREVIEW_COPY[module.name];
  return (
    <div
      className="shell-dashboard-preview-backdrop"
      role="presentation"
      onPointerDown={event => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="shell-dashboard-preview-sheet"
        role="dialog"
        aria-modal="true"
        aria-label={`${module.name} preview`}
        onPointerDown={event => {
          startYRef.current = event.clientY;
        }}
        onPointerUp={event => {
          if (event.clientY - startYRef.current > 60) onClose();
        }}
      >
        <div className="shell-dashboard-preview-grabber" aria-hidden="true" />
        <div className="shell-dashboard-preview-art">
          {module.image ? (
            <ShellModuleImage source={module.image} alt={module.name} fallback={module.icon} />
          ) : (
            module.icon
          )}
        </div>
        <div className="shell-dashboard-preview-heading">
          <div>
            <h2>{module.name}</h2>
            <p>{module.subtitle}</p>
          </div>
          <div className="shell-dashboard-preview-heading-actions">
            <button
              type="button"
              className={`shell-dashboard-preview-favorite${favorite ? " is-favorite" : ""}`}
              onClick={event => {
                event.stopPropagation();
                onToggleFavorite(module);
              }}
              aria-label={favorite ? `Unfavorite ${module.name}` : `Favorite ${module.name}`}
              aria-pressed={favorite}
            >
              <Star size={14} fill={favorite ? "currentColor" : "none"} />
              {favorite ? "♥ Favorited" : "♡ Favorite"}
            </button>
            <button type="button" onClick={onClose} aria-label="Close preview">×</button>
          </div>
        </div>
        {copy && (
          <>
            <section>
              <h3>What It Is</h3>
              <p>{copy.whatItIs}</p>
            </section>
            <section>
              <h3>How To Play</h3>
              <ol>{copy.howToPlay.map(step => <li key={step}>{step}</li>)}</ol>
            </section>
            <p className="shell-dashboard-preview-tip"><strong>Tip:</strong> {copy.tip}</p>
          </>
        )}
        <button
          type="button"
          className="shell-dashboard-preview-play"
          onClick={() => {
            onClose();
            onOpen(module);
          }}
        >
          PLAY {module.name} →
        </button>
      </div>
    </div>
  );
}

function DashboardTextFirstList({
  groups,
  onOpen,
  onPreview,
}: {
  groups: CategoryGroup[];
  onOpen: (module: ShellModule) => void;
  onPreview: (module: ShellModule) => void;
}) {
  return (
    <CollapsibleCategorySections
      groups={groups}
      renderModule={module => <DashboardTextFirstRow key={module.id} module={module} onOpen={onOpen} onPreview={onPreview} />}
      ariaLabel="Your 12 modules by category"
    />
  );
}

function DashboardView({
  modules,
  favorites,
  marquee,
  onMarqueeChange,
  onOpen,
  onToggleFavorite,
  onManage,
  onBackHome,
  onReorderFavorites,
}: {
  modules: ShellModule[];
  favorites: string[];
  marquee: string;
  onMarqueeChange: (value: string) => void;
  onOpen: (module: ShellModule) => void;
  onToggleFavorite: (module: ShellModule) => void;
  onManage: () => void;
  onBackHome: () => void;
  onReorderFavorites: (next: string[]) => void;
}) {
  const [showPicker, setShowPicker] = useState(false);
  const [previewModule, setPreviewModule] = useState<ShellModule | null>(null);
  const [dashboardFilter, setDashboardFilter] = useState<"all" | "favorites">("all");
  const [dashboardSearch, setDashboardSearch] = useState("");
  const freeModules = FREE_TWELVE_FINAL
    .map(name => modules.find(module => module.name === name))
    .filter((module): module is ShellModule => Boolean(module));
  const favoriteModules = favorites
    .map(id => modules.find(module => module.id === id))
    .filter((module): module is ShellModule => Boolean(module))
    .sort(compareModuleNames)
    .slice(0, 10);
  const filteredModules = freeModules.filter(module => {
    const matchesSearch = module.name.toLowerCase().includes(dashboardSearch.trim().toLowerCase());
    const matchesFilter = dashboardFilter === "all" || favorites.includes(module.id);
    return matchesSearch && matchesFilter;
  });
  const dashboardGroups = PACIN_SHELL_CATEGORIES.map(item => ({
    id: item.id,
    label: item.label,
    accent: item.accent,
    logo: item.logo,
    modules: filteredModules.filter(module => module.primaryCategory === item.id),
  })).filter(group => group.modules.length > 0);
  return (
    <section className="shell-dashboard" aria-label="PacinPlay Dashboard">
      <label className="shell-dashboard-marquee">
        <span>Operator message</span>
        <textarea
          rows={2}
          value={marquee}
          onChange={event => onMarqueeChange(event.target.value)}
          aria-label="Dashboard marquee message"
        />
      </label>
      <div className="shell-dashboard-logo-row">
        <img
          src={PACINPLAY_LOGO}
          alt="PacinPlay"
        />
        <div>
          <strong>PacinPlay</strong>
          <small>Tap a module to launch it instantly.</small>
        </div>
      </div>
      <div className="shell-dashboard-search-row">
        <label className="shell-dashboard-search" htmlFor="dashboard-module-search">
          <Search size={17} aria-hidden="true" />
          <input
            id="dashboard-module-search"
            type="search"
            value={dashboardSearch}
            onChange={event => setDashboardSearch(event.target.value)}
            placeholder="Search modules..."
            aria-label="Search modules"
          />
          {dashboardSearch && (
            <button
              type="button"
              onClick={() => setDashboardSearch("")}
              aria-label="Clear module search"
            >
              <X size={16} />
            </button>
          )}
        </label>
        <div className="shell-dashboard-filter-pills" role="group" aria-label="Module filter">
          <button
            type="button"
            className={dashboardFilter === "all" ? "is-active" : ""}
            onClick={() => setDashboardFilter("all")}
            aria-pressed={dashboardFilter === "all"}
          >
            All
          </button>
          <button
            type="button"
            className={dashboardFilter === "favorites" ? "is-active" : ""}
            onClick={() => setDashboardFilter("favorites")}
            aria-pressed={dashboardFilter === "favorites"}
          >
            ♥ Favorites
          </button>
        </div>
      </div>
      <div className="shell-dashboard-section-heading">
        <strong>🟢 Your {FREE_TWELVE_FINAL.length} Modules</strong>
        <span>{filteredModules.length}/{FREE_TWELVE_FINAL.length}</span>
      </div>
      {filteredModules.length > 0 ? (
        <DashboardTextFirstList
          groups={dashboardGroups}
          onOpen={onOpen}
          onPreview={setPreviewModule}
        />
      ) : (
        <div className="shell-dashboard-filter-empty">
          {dashboardFilter === "favorites" && favorites.length === 0
            ? "No favorites yet. Long-press a module for preview, then tap ♡"
            : "No modules match your search."}
        </div>
      )}
      <div className="shell-dashboard-section-heading">
        <strong>⭐ My Favorites</strong>
        <span>{favoriteModules.length}/10</span>
      </div>
      {favoriteModules.length === 0 ? (
        <button
          type="button"
          className="shell-dashboard-empty-favorites"
          onClick={() => setShowPicker(true)}
        >
          ＋ Tap to add your favorites
        </button>
      ) : (
        <div className="shell-dashboard-grid shell-dashboard-grid-favorites">
          {favoriteModules.map(module => (
            <DashboardGridTile
              key={module.id}
              module={module}
              editing={false}
              moving={false}
              onOpen={onOpen}
              onMoveStart={() => undefined}
              onToggleFavorite={onToggleFavorite}
              favorite={favorites.includes(module.id)}
              onMove={() => undefined}
            />
          ))}
        </div>
      )}
      <button
        type="button"
        className="shell-dashboard-add-favorites"
        onClick={() => setShowPicker(true)}
      >
        {favorites.length ? "Remove from Favorites" : "Add to Favorites"}
      </button>
      <button
        type="button"
        className="shell-dashboard-back-home"
        onClick={onBackHome}
      >
        Return to full Library
      </button>
      {showPicker && (
        <div
          className="shell-dashboard-picker"
          role="dialog"
          aria-modal="true"
          aria-label="Pick favorites"
        >
          <div className="shell-dashboard-picker-card">
            <header>
              <h2>Pick Favorites · Up to 10</h2>
              <button
                type="button"
                onClick={() => setShowPicker(false)}
                aria-label="Close favorite picker"
              >
                ×
              </button>
            </header>
            <div className="shell-dashboard-picker-list">
              {modules.map(module => (
                <button
                  type="button"
                  key={module.id}
                  onClick={() => onToggleFavorite(module)}
                  className={favorites.includes(module.id) ? "is-selected" : ""}
                >
                  <span>
                    {module.image ? (
                      <ShellModuleImage source={module.image!} alt={module.name} fallback={module.icon} />
                    ) : (
                      module.icon
                    )}
                  </span>
                  <b>{module.name}</b>
                  <strong>{favorites.includes(module.id) ? "⭐" : "☆"}</strong>
                </button>
              ))}
            </div>
            <button
              type="button"
              className="shell-dashboard-picker-done"
              onClick={() => setShowPicker(false)}
            >
              Done
            </button>
          </div>
        </div>
      )}
      {previewModule && (
        <DashboardPreviewSheet
          module={previewModule}
          onClose={() => setPreviewModule(null)}
          onOpen={onOpen}
          favorite={favorites.includes(previewModule.id)}
          onToggleFavorite={onToggleFavorite}
        />
      )}
      <p className="shell-dashboard-hint">
        Your free-module order, favorites, and dashboard message save on this
        device.
      </p>
    </section>
  );
}

function QuickOpen({
  modules,
  onOpen,
}: {
  modules: ShellModule[];
  onOpen: (module: ShellModule) => void;
}) {
  const ids = [
    "pacin-doll",
    "pacin-people",
    "pacin-slam",
    "pacin-foot",
    "pacin-doodle",
  ];
  const labels = [
    "PacinDoll — Wellness",
    "PacinPeople — Mask Makeup",
    "PacinSlam",
    "PacinFoot / Kick",
    "PacinDoodle",
  ];
  return (
    <section className="shell-quick-open" aria-label="Quick Open">
      <div className="shell-free-heading">
        <strong>Quick Open</strong>
        <span>Practice surfaces</span>
      </div>
      <div>
        {ids.map((id, index) => {
          const module = modules.find(item => item.id === id);
          return module ? (
            <button type="button" key={id} onClick={() => onOpen(module)}>
              {labels[index]}
            </button>
          ) : null;
        })}
      </div>
    </section>
  );
}

function CategoryGrid({
  modules,
  categories,
  onOpenCategory,
  onCustomize,
}: {
  modules: ShellModule[];
  categories: ReadonlyArray<ShellCategory>;
  onOpenCategory: (category: ShellCategoryId) => void;
  onCustomize: () => void;
}) {
  return (
    <section className="shell-home-categories" aria-label="Categories">
      <div className="shell-free-heading">
        <strong>📚 Categories · Tap a logo to explore</strong>
        <button type="button" onClick={onCustomize}>
          CUSTOMIZE
        </button>
      </div>
      <div className="shell-home-category-grid">
        {categories.map(category => (
          <button
            type="button"
            key={category.id}
            className="shell-home-category-tile"
            style={{ "--category-accent": category.accent } as CSSProperties}
            onClick={() => onOpenCategory(category.id)}
          >
            <span className="shell-home-category-image">
              <img
                src={category.logo}
                alt="PacinPlay"
              />
            </span>
            <span className="shell-home-category-overlay">
              <strong>{category.label}</strong>
              <small>
                {
                  modules.filter(module =>
                    module.categoryPlacements.includes(category.id)
                  ).length
                }{" "}
                modules
              </small>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

const FAVORITES_KEY = "pacinplay:shell-v4-favorites";
const RECENTS_KEY = "pacinplay:shell-v4-recents";
const TAB_KEY = "pacinplay:shell-v4-tab";
const CATEGORY_KEY = "pacinplay:shell-v4-category";
const VIEW_KEY = "pacinplay:shell-v4-library-view";
const SETTINGS_KEY = "pacinplay:shell-v4-settings";
const DASHBOARD_MARQUEE_KEY = "pacinplay:dashboard-marquee";
const FREE_ORDER_KEY = "pacinplay:dashboard-free-order";
const RETURN_BEHAVIOR_KEY = "pacinplay:shell-return-behavior";
const RETURN_TRANSACTION_KEY = "pacinplay:return-to-main";
const CLASSICS_KEY = "pacinplay:shell-v4-classics";
const SHELL_MODE_KEY = "pacinplay:shell-mode";
const BACKUP_META_KEY = "pacinplay:backup-meta";
const AUTO_BACKUP_KEY = "pacinplay:auto-backup";
const BACKUP_SELECTION_KEY = "pacinplay:backup-selection";

const DEFAULT_FAVORITES = [
  "pacin-processor",
  "pacin-track",
  "pacin-doodle",
  "pacin-roots",
];
const CLASSIC_LABELS: Record<ClassicId, string> = {
  guides: "Guides",
  ark: "PacinARK",
  missions: "Missions",
  favorites: "FAV Manager",
  vault: "Vault / Shop",
  help: "Help / Support",
  about: "About / Credits",
  daily: "Daily / Calendar",
  leaderboards: "Leaderboards",
  achievements: "Achievements",
  notifications: "Notifications",
  return: "Return to Menu",
};
const DEFAULT_CLASSICS: ClassicId[] = [
  "guides",
  "ark",
  "missions",
  "favorites",
  "vault",
  "help",
  "about",
  "daily",
  "leaderboards",
  "achievements",
  "notifications",
  "return",
];

function readJson<T>(key: string, fallback: T): T {
  try {
    const value = JSON.parse(window.localStorage.getItem(key) || "null");
    return value === null ? fallback : (value as T);
  } catch {
    return fallback;
  }
}

function saveJson(key: string, value: unknown) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

function readLastBackupDate() {
  const raw = window.localStorage.getItem(BACKUP_META_KEY);
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && "lastBackupDate" in parsed) {
      const date = (parsed as { lastBackupDate?: unknown }).lastBackupDate;
      return typeof date === "string" ? date : null;
    }
  } catch {
    // Migrate the earlier timestamp-only metadata format.
  }
  return raw;
}

function labelDate(value: string) {
  const date = new Date(value);
  const today = new Date();
  const sameDay = date.toDateString() === today.toDateString();
  return sameDay
    ? `Today ${date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`
    : date.toLocaleDateString([], { month: "short", day: "numeric" });
}

function matches(module: ShellModule, query: string) {
  const haystack = [
    module.name,
    module.subtitle,
    module.description,
    ...module.tags,
  ]
    .join(" ")
    .toLowerCase();
  return !query.trim() || haystack.includes(query.trim().toLowerCase());
}

function highlight(value: string, query: string) {
  if (!query.trim()) return value;
  const escaped = query.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = value.split(new RegExp(`(${escaped})`, "ig"));
  return parts.map((part, index) =>
    part.toLowerCase() === query.trim().toLowerCase() ? (
      <mark key={`${part}-${index}`}>{part}</mark>
    ) : (
      part
    )
  );
}

const CATEGORY_COLLAPSE_KEY = "pacinplay:shell-v4-category-collapse";
type CategoryGroup = { id: string; label: string; accent?: string; logo?: string; modules: ShellModule[] };

function CollapsibleCategorySections({
  groups,
  query = "",
  renderModule,
  ariaLabel,
}: {
  groups: CategoryGroup[];
  query?: string;
  renderModule: (module: ShellModule) => ReactNode;
  ariaLabel: string;
}) {
  const ids = groups.map(group => group.id);
  const [openIds, setOpenIds] = useState<string[]>(() => {
    const saved = readJson<Record<string, boolean>>(CATEGORY_COLLAPSE_KEY, {});
    return ids.filter((id, index) => saved[id] ?? index === 0);
  });
  useEffect(() => {
    saveJson(CATEGORY_COLLAPSE_KEY, Object.fromEntries(ids.map(id => [id, openIds.includes(id)])));
  }, [ids.join("|"), openIds]);
  useEffect(() => {
    if (!query.trim()) {
      setOpenIds(current => {
        const visible = current.filter(id => ids.includes(id));
        return visible.length > 0 || ids.length === 0 ? visible : [ids[0]];
      });
      return;
    }
    const matching = groups
      .filter(group => group.modules.some(module => matches(module, query)))
      .map(group => group.id);
    setOpenIds(current =>
      current.length === matching.length && current.every(id => matching.includes(id))
        ? current
        : matching
    );
  }, [query, groups, ids.join("|")]);
  const toggle = (id: string) => setOpenIds(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id]);
  const allOpen = groups.length > 0 && groups.every(group => openIds.includes(group.id));
  return (
    <div className="shell-collapsible-category-list" aria-label={ariaLabel}>
      <div className="shell-category-list-controls">
        <strong>{groups.length} categories</strong>
        <div><button type="button" onClick={() => setOpenIds(ids)}>Expand All</button><button type="button" onClick={() => setOpenIds([])} disabled={!allOpen}>Collapse All</button></div>
      </div>
      {groups.map(group => {
        const isOpen = openIds.includes(group.id);
        return <section className={`shell-collapsible-category${isOpen ? " is-open" : ""}`} key={group.id}>
          <button type="button" className="shell-collapsible-category-header" style={{ "--category-accent": group.accent } as CSSProperties} onClick={() => toggle(group.id)} aria-expanded={isOpen}>
            {group.logo && <img src={group.logo} alt="" aria-hidden="true" />}<span><strong>{group.label}</strong><small>({group.modules.length})</small></span><ChevronDown className={isOpen ? "is-rotated" : ""} size={19} aria-hidden="true" />
          </button>
          <button type="button" className="shell-collapsible-category-action" onClick={() => toggle(group.id)} aria-label={`${isOpen ? "Collapse" : "Expand"} ${group.label}`}>{isOpen ? "Collapse" : "Expand"}</button>
          {isOpen && <div className="shell-collapsible-category-body">{group.modules.map(renderModule)}</div>}
        </section>;
      })}
    </div>
  );
}

function ShellModuleCard({
  module,
  recent,
  favorite,
  onOpen,
  onToggleFavorite,
  onShare,
  query = "",
  compact = false,
  onMenu,
}: {
  module: ShellModule;
  recent?: RecentRecord;
  favorite: boolean;
  onOpen: (module: ShellModule) => void;
  onToggleFavorite: (module: ShellModule) => void;
  onShare: (module: ShellModule) => void;
  query?: string;
  compact?: boolean;
  onMenu: (module: ShellModule) => void;
}) {
  const category = PACIN_SHELL_CATEGORIES.find(
    item => item.id === module.primaryCategory
  );
  const disabled = module.status !== "active";
  return (
    <article
      data-module-id={module.id}
      className={`shell-module-card${compact ? " is-compact" : ""}${disabled ? " is-disabled" : ""}`}
      style={{ "--module-accent": category?.accent } as CSSProperties}
      onContextMenu={event => {
        event.preventDefault();
        onMenu(module);
      }}
    >
      <div className="shell-card-topline">
        <span className="shell-card-icon">
          {module.image ? (
            <ShellModuleImage source={module.image!} alt={module.name} fallback={module.icon} />
          ) : (
            module.icon
          )}
        </span>
        <button
          type="button"
          className={`shell-favorite${favorite ? " is-favorite" : ""}`}
          onClick={event => {
            event.stopPropagation();
            onToggleFavorite(module);
          }}
          aria-label={`Favorite ${module.name}, ${favorite ? "favorited" : "not favorited"}`}
          aria-pressed={favorite}
        >
          <Star size={16} fill={favorite ? "currentColor" : "none"} />
        </button>
      </div>
      <button
        type="button"
        className="shell-card-main"
        onClick={() => onOpen(module)}
        disabled={disabled}
        aria-label={`${module.name}. ${module.subtitle}. ${module.description}`}
      >
        <strong>{highlight(module.name, query)}</strong>
        <small className="shell-card-subtitle">{module.subtitle}</small>
        <span>{highlight(module.description, query)}</span>
        {recent && (
          <small>
            <Clock3 size={11} /> Recently opened · {labelDate(recent.openedAt)}
          </small>
        )}
      </button>
      <div className="shell-card-bottom">
        <div className="shell-tag-row">
          {module.tags.slice(0, compact ? 2 : 3).map(tag => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
        <button
          type="button"
          className="shell-open-button"
          onClick={() => onOpen(module)}
          disabled={disabled}
        >
          {disabled ? "SOON" : "OPEN"}
        </button>
        <button
          type="button"
          className="shell-more-button"
          onClick={() => onMenu(module)}
          aria-label={`More actions for ${module.name}`}
        >
          <MoreHorizontal size={16} />
        </button>
      </div>
    </article>
  );
}

function ClassicPill({
  id,
  expanded,
  hidden,
  onToggle,
  onAction,
  onOpen,
}: {
  id: ClassicId;
  expanded: boolean;
  hidden: boolean;
  onToggle: () => void;
  onAction: () => void;
  onOpen: () => void;
}) {
  const holdTimer = useRef<number | null>(null);
  const held = useRef(false);
  const startHold = (event: ReactPointerEvent<HTMLButtonElement>) => {
    held.current = false;
    holdTimer.current = window.setTimeout(() => {
      held.current = true;
      onAction();
    }, 550);
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };
  const endHold = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (holdTimer.current) window.clearTimeout(holdTimer.current);
    holdTimer.current = null;
    event.currentTarget.releasePointerCapture?.(event.pointerId);
    if (!held.current) onToggle();
  };
  if (hidden) return null;
  return (
    <div className={`shell-classic-pill${expanded ? " is-expanded" : ""}`}>
      <button
        type="button"
        onPointerDown={startHold}
        onPointerUp={endHold}
        onPointerCancel={endHold}
        onClick={onOpen}
        aria-expanded={expanded}
      >
        <span className="shell-pill-grip">☰</span>
        <b>{CLASSIC_LABELS[id]}</b>
        <ChevronRight size={18} />
      </button>
      {expanded && (
        <div className="shell-classic-content">
          <p>
            {id === "guides"
              ? "How to use each module, glossary, operator instructions, and tips."
              : id === "ark"
                ? "PacinARK hub, ARK modes, ARK settings, saves, and missions."
                : id === "missions"
                  ? "Daily missions, weekly missions, progress, rewards, and history."
                  : id === "return"
                    ? "Return home without losing module data or saved work."
                    : "This classic operator menu remains available alongside Shell v4."}
          </p>
          <button type="button" onClick={onOpen}>
            OPEN {CLASSIC_LABELS[id].toUpperCase()}
          </button>
        </div>
      )}
    </div>
  );
}

export default function PacinPlayShellV4() {
  const [, navigate] = useLocation();
  const [tab, setTab] = useState<ShellTab>(() =>
    "dashboard"
  );
  const [category, setCategory] = useState<ShellCategoryId | "all">(() =>
    readJson(CATEGORY_KEY, "all" as ShellCategoryId | "all")
  );
  const [libraryView, setLibraryView] = useState<LibraryView>(() =>
    readJson(VIEW_KEY, "category" as LibraryView)
  );
  const [search, setSearch] = useState("");
  const [librarySearch, setLibrarySearch] = useState("");
  const [sort, setSort] = useState<SortMode>("az");
  const [favorites, setFavorites] = useState<string[]>(() =>
    readJson(FAVORITES_KEY, DEFAULT_FAVORITES)
  );
  const [recents, setRecents] = useState<RecentRecord[]>(() =>
    readJson(RECENTS_KEY, [])
  );
  const [classicsOpen, setClassicsOpen] = useState(false);
  const [classicExpanded, setClassicExpanded] = useState<ClassicId | null>(
    null
  );
  const [classicAction, setClassicAction] = useState<ClassicId | null>(null);
  const [classicOrder, setClassicOrder] = useState<ClassicId[]>(() =>
    Array.from(new Set([
      ...readJson<ClassicId[]>(CLASSICS_KEY, DEFAULT_CLASSICS),
      "vault" as ClassicId,
    ]))
  );
  const [classicHidden, setClassicHidden] = useState<ClassicId[]>([]);
  const [moduleMenu, setModuleMenu] = useState<ShellModule | null>(null);
  const [favoritePickerOpen, setFavoritePickerOpen] = useState(false);
  const [favoriteManageOpen, setFavoriteManageOpen] = useState(false);
  const [favoriteManageSearch, setFavoriteManageSearch] = useState("");
  const [settingsOpen, setSettingsOpen] = useState<string[]>(() => readJson("pacinplay:shell-settings-open", [] as string[]));
  const [settingsModuleSearch, setSettingsModuleSearch] = useState("");
  const [settingsModuleCategories, setSettingsModuleCategories] = useState<string[]>([]);
  const [categoryCustomizeOpen, setCategoryCustomizeOpen] = useState(false);
  const toggleSettingsSection = (id: string) => setSettingsOpen(current => { const next = current.includes(id) ? current.filter(item => item !== id) : [...current, id]; saveJson("pacinplay:shell-settings-open", next); return next; });
  const expandSettings = () => { const next = ["backup", "install", "files", "preferences", "modules", "about"]; setSettingsOpen(next); saveJson("pacinplay:shell-settings-open", next); };
  const collapseSettings = () => { setSettingsOpen([]); saveJson("pacinplay:shell-settings-open", []); };
  const [dashboardMarquee, setDashboardMarquee] = useState(
    () => {
      const saved = window.localStorage.getItem(DASHBOARD_MARQUEE_KEY) || "";
      const cleaned = saved
        .replace(/PacinWave|PacinVault|PacinAUCTION|PacinAuction|PacinJack|Virtual Opponents Ready|Your Next Move Is Yours|Layer Your Voice|Find Your Rhythm/gi, "")
        .replace(/\s{2,}/g, " ")
        .replace(/\s+[·•|]\s+/g, " · ")
        .trim();
      return cleaned && !/add to favorites/i.test(cleaned)
        ? cleaned
        : "Tap a module to open it - Long-press for preview";
    }
  );
  const [removedFavorite, setRemovedFavorite] = useState<{
    module: ShellModule;
    index: number;
  } | null>(null);
  const [notice, setNotice] = useState("");
  const [largeScreen, setLargeScreen] = useState(
    () => typeof window !== "undefined" && window.innerWidth >= 900
  );
  const [scale, setScale] = useState(() =>
    Number(window.localStorage.getItem("pacinplay:shell-scale") || "1")
  );
  const [highContrast, setHighContrast] = useState(
    () =>
      window.localStorage.getItem("pacinplay:shell-high-contrast") === "true"
  );
  const [reduceMotion, setReduceMotion] = useState(
    () =>
      window.localStorage.getItem("pacinplay:shell-reduce-motion") === "true"
  );
  const [soundOn, setSoundOn] = useState(
    () => window.localStorage.getItem("pacinplay:shell-sound") !== "false"
  );
  const [hapticsOn, setHapticsOn] = useState(
    () => window.localStorage.getItem("pacinplay:shell-haptics") !== "false"
  );
  const [returnBehavior, setReturnBehavior] = useState<ReturnBehavior>(() => {
    const value = window.localStorage.getItem(RETURN_BEHAVIOR_KEY);
    return value === "last" || value === "ask" ? value : "top";
  });
  const [showJumpTop, setShowJumpTop] = useState(false);
  const [returnPromptOpen, setReturnPromptOpen] = useState(false);
  const [rememberReturnChoice, setRememberReturnChoice] = useState(false);
  const [autoBackup, setAutoBackup] = useState(
    () => window.localStorage.getItem(AUTO_BACKUP_KEY) !== "false"
  );
  const [lastBackup, setLastBackup] = useState<string | null>(() =>
    readLastBackupDate()
  );
  const [backupSelection, setBackupSelection] = useState<PacinPlayBackupCategory[]>(() => {
    const saved = readJson<unknown>(BACKUP_SELECTION_KEY, PACINPLAY_BACKUP_CATEGORIES);
    return Array.isArray(saved) ? PACINPLAY_BACKUP_CATEGORIES.filter(category => saved.includes(category)) : [...PACINPLAY_BACKUP_CATEGORIES];
  });
  const [restorePreview, setRestorePreview] = useState<{ backup: PacinPlayBackup; summaries: PacinPlayBackupCategorySummary[] } | null>(null);
  const [restoreSelection, setRestoreSelection] = useState<PacinPlayBackupCategory[]>([]);
  const latestBackupRef = useRef<PacinPlayBackup | null>(null);
  const homeHoldRef = useRef<number | null>(null);
  const homeHeldRef = useRef(false);
  const shellHeadingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    saveJson(TAB_KEY, tab);
  }, [tab]);
  useEffect(() => {
    saveJson(CATEGORY_KEY, category);
  }, [category]);
  useEffect(() => {
    saveJson(VIEW_KEY, libraryView);
  }, [libraryView]);
  useEffect(() => {
    saveJson(FAVORITES_KEY, favorites);
  }, [favorites]);
  useEffect(() => {
    window.localStorage.setItem(DASHBOARD_MARQUEE_KEY, dashboardMarquee);
  }, [dashboardMarquee]);
  useEffect(() => {
    saveJson(RECENTS_KEY, recents);
  }, [recents]);
  useEffect(() => {
    saveJson(BACKUP_SELECTION_KEY, backupSelection);
  }, [backupSelection]);
  useEffect(() => {
    saveJson(CLASSICS_KEY, classicOrder);
  }, [classicOrder]);
  useEffect(() => {
    const onResize = () => setLargeScreen(window.innerWidth >= 900);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(
      () => setNotice(""),
      notice.startsWith("Back to Main Menu") ? 2000 : 5000
    );
    return () => window.clearTimeout(timer);
  }, [notice]);
  useEffect(() => {
    const onScroll = () => setShowJumpTop(window.scrollY > 300);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const recentMap = useMemo(
    () => new Map(recents.map(item => [item.id, item])),
    [recents]
  );
  const recentModules = useMemo(
    () =>
      recents
        .map(item => ({
          module: PACIN_SHELL_MODULES.find(module => module.id === item.id),
          recent: item,
        }))
        .filter(
          (entry): entry is { module: ShellModule; recent: RecentRecord } =>
            entry.module?.status === "active"
        )
        .slice(0, 8),
    [recents]
  );
  const favoriteModules = useMemo(
    () =>
      favorites
        .map(id => PACIN_SHELL_MODULES.find(module => module.id === id))
        .filter(
          (module): module is ShellModule =>
            module !== undefined && module.status === "active"
        )
        .sort(compareModuleNames),
    [favorites]
  );
  const allTags = useMemo(
    () =>
      Array.from(
        new Set(PACIN_SHELL_MODULES.filter(module => module.status === "active").flatMap(module => module.tags))
      ).sort(),
    []
  );
  const libraryModules = useMemo(() => {
    let result = PACIN_SHELL_MODULES.filter(module => module.status === "active").filter(
      module =>
        category === "all" || module.categoryPlacements.includes(category)
    ).filter(module => matches(module, librarySearch));
    if (sort === "az")
      result = [...result].sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "used")
      result = [...result].sort((a, b) =>
        (recentMap.get(b.id)?.openedAt || "").localeCompare(
          recentMap.get(a.id)?.openedAt || ""
        )
      );
    if (sort === "recent")
      result = [...result].sort((a, b) =>
        (recentMap.get(b.id)?.openedAt || "").localeCompare(
          recentMap.get(a.id)?.openedAt || ""
        )
      );
    return result;
  }, [category, librarySearch, recentMap, sort]);
  const searchResults = useMemo(
    () =>
      PACIN_SHELL_MODULES.filter(module => module.status === "active")
        .filter(module => matches(module, search)).sort(
        compareModuleNames
      ),
    [search]
  );
  const modulesByCategory = useMemo(
    () =>
      PACIN_SHELL_CATEGORIES.map(item => ({
        category: item,
        modules: PACIN_SHELL_MODULES.filter(
          module =>
            module.status === "active" &&
            module.categoryPlacements.includes(item.id)
        ).sort(compareModuleNames),
      })),
    []
  );
  const favoriteManageFavorites = useMemo(
    () =>
      favoriteModules.filter(module => matches(module, favoriteManageSearch)),
    [favoriteManageSearch, favoriteModules]
  );
  const favoriteManageOthers = useMemo(
    () =>
      PACIN_SHELL_MODULES.filter(
        module =>
          module.status === "active" &&
          !favorites.includes(module.id) &&
          matches(module, favoriteManageSearch)
      ).sort(compareModuleNames),
    [favoriteManageSearch, favorites]
  );

  const announce = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 4500);
  };
  const backupSnapshot = useMemo(() => createPacinPlayBackup(), [tab, favorites, notice]);
  const backupSummaries = useMemo(() => summarizePacinPlayBackup(backupSnapshot), [backupSnapshot]);
  const selectedBackupTotals = useMemo(() => backupCategoryTotals(backupSnapshot, backupSelection), [backupSnapshot, backupSelection]);
  const formatBackupSize = (bytes: number) => `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  const runBackup = (silent = false) => {
    if (!silent) announce("Creating backup...");
    try {
      window.localStorage.removeItem("pacinplay:backup-latest");
      const backup = filterPacinPlayBackup(createPacinPlayBackup(), backupSelection);
      const itemCount = countPacinPlayBackupItems(backup);
      const timestamp = backup.createdAt;
      const fileName = downloadPacinPlayBackup(backup);
      latestBackupRef.current = backup;
      const metadata = { lastBackupDate: timestamp, itemCount, fileName, moduleCount: backupSelection.length };
      let metadataError = "";
      try { window.localStorage.setItem(BACKUP_META_KEY, JSON.stringify(metadata)); }
      catch (error) { metadataError = error instanceof Error ? error.message : String(error); console.error("PacinPlay backup metadata could not be saved", error); }
      setLastBackup(timestamp);
      if (!silent) announce(`Backup saved! ${itemCount} items from ${backupSelection.length} modules${metadataError ? ` (metadata update failed: ${metadataError})` : ""}`);
      return { backup, itemCount, fileName };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      announce(`Backup failed: ${message}`);
      if (silent) console.error("PacinPlay auto-backup failed", error);
      return null;
    }
  };
  const restoreBackupFromFile = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const backup = parsePacinPlayBackup(String(reader.result || ""));
          const summaries = summarizePacinPlayBackup(backup);
          const present = summaries.filter(summary => summary.keys > 0).map(summary => summary.category);
          setRestorePreview({ backup, summaries });
          setRestoreSelection(present);
          announce(`Backup loaded: ${present.length} categories available. Choose what to restore.`);
        } catch (error) { announce(`Restore failed: ${error instanceof Error ? error.message : "Choose a valid PacinPlay backup file."}`); }
      };
      reader.readAsText(file);
    };
    input.click();
  };
  const restoreSelectedBackup = () => {
    if (!restorePreview) return;
    try {
      const count = restorePacinPlayBackup(restorePreview.backup, restoreSelection);
      setRestorePreview(null);
      announce(`Restore complete! ${count} items restored from ${restoreSelection.length} modules`);
      window.setTimeout(() => window.location.reload(), 450);
    } catch (error) { announce(`Restore failed: ${error instanceof Error ? error.message : String(error)}`); }
  };
  const shareLatestBackup = async () => {
    const backup = latestBackupRef.current;
    if (!backup) {
      announce("Create a backup first.");
      return;
    }
    const file = new File([backupBlob(backup)], backupFileName(new Date(backup.createdAt)), { type: "application/json" });
    try {
      if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
        await navigator.share({ title: "PacinPlay backup", text: "PacinPlay backup file", files: [file] });
        announce("Backup shared.");
      } else {
        downloadPacinPlayBackup(backup);
        announce("Backup downloaded for sharing.");
      }
    } catch {
      announce("Share cancelled.");
    }
  };
  useEffect(() => {
    if (!autoBackup) return;
    const maybeBackup = () => {
      const last = lastBackup ? Date.parse(lastBackup) : 0;
      if (document.visibilityState === "hidden" && Date.now() - last >= 24 * 60 * 60 * 1000) runBackup(true);
    };
    document.addEventListener("visibilitychange", maybeBackup);
    const interval = window.setInterval(() => {
      const last = lastBackup ? Date.parse(lastBackup) : 0;
      if (Date.now() - last >= 24 * 60 * 60 * 1000) runBackup(true);
    }, 60 * 60 * 1000);
    return () => {
      document.removeEventListener("visibilitychange", maybeBackup);
      window.clearInterval(interval);
    };
  }, [autoBackup, lastBackup]);
  const openModule = (module: ShellModule) => {
    if (module.status !== "active") return;
    const openedAt = new Date().toISOString();
    setRecents(current =>
      [
        { id: module.id, openedAt },
        ...current.filter(item => item.id !== module.id),
      ].slice(0, 8)
    );
    window.sessionStorage.setItem("pacinplay:last-module", module.id);
    if (hapticsOn && "vibrate" in navigator) navigator.vibrate?.(8);
    navigate(module.route);
  };
  const toggleFavorite = (module: ShellModule) =>
    setFavorites(current => {
      if (current.includes(module.id))
        return current
          .filter(id => id !== module.id)
          .sort((a, b) =>
            moduleNameForId(a, PACIN_SHELL_MODULES).localeCompare(
              moduleNameForId(b, PACIN_SHELL_MODULES),
              undefined,
              { sensitivity: "base" }
            )
          );
      if (current.length >= 10) {
        announce("Favorites full — remove one before adding another.");
        return current;
      }
      return [...current, module.id].sort((a, b) =>
        moduleNameForId(a, PACIN_SHELL_MODULES).localeCompare(
          moduleNameForId(b, PACIN_SHELL_MODULES),
          undefined,
          { sensitivity: "base" }
        )
      );
    });
  const shareModule = async (module: ShellModule) => {
    const url = `${window.location.origin}${module.route}`;
    try {
      if (navigator.share)
        await navigator.share({
          title: module.name,
          text: module.description,
          url,
        });
      else await navigator.clipboard.writeText(url);
      announce(`Shared ${module.name}.`);
    } catch {
      announce("Share cancelled.");
    }
  };
  const jumpToTop = () => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    setShowJumpTop(false);
  };
  const completeReturnToMain = (
    message = "Back to Main Menu ✓",
    behavior = returnBehavior
  ) => {
    setClassicsOpen(false);
    setClassicExpanded(null);
    setClassicAction(null);
    setModuleMenu(null);
    setFavoritePickerOpen(false);
    setTab("home");
    setSearch("");
    setLibrarySearch("");
    setCategory("all");
    setLibraryView("category");
    jumpToTop();
    setNotice(message);
    const lastModuleId = window.sessionStorage.getItem("pacinplay:last-module");
    if (behavior === "last" && lastModuleId) {
      window.requestAnimationFrame(() => {
        const card = document.querySelector<HTMLElement>(
          `[data-module-id="${lastModuleId}"]`
        );
        card?.scrollIntoView({ behavior: "auto", block: "center" });
        if (card) {
          card.classList.add("is-return-highlighted");
          window.setTimeout(
            () => card.classList.remove("is-return-highlighted"),
            3000
          );
        }
      });
    } else {
      window.requestAnimationFrame(() =>
        shellHeadingRef.current?.focus({ preventScroll: true })
      );
    }
  };
  const setShellTab = (next: ShellTab) => {
    setTab(next);
    setSearch("");
    jumpToTop();
  };
  const startHomeHold = () => {
    homeHeldRef.current = false;
    homeHoldRef.current = window.setTimeout(() => {
      homeHeldRef.current = true;
      setTab("home");
      setSearch("");
      jumpToTop();
    }, 600);
  };
  const endHomeHold = () => {
    if (homeHoldRef.current) window.clearTimeout(homeHoldRef.current);
    homeHoldRef.current = null;
    if (!homeHeldRef.current) setShellTab("home");
  };
  useEffect(() => {
    if (window.sessionStorage.getItem(RETURN_TRANSACTION_KEY) !== "1") return;
    window.sessionStorage.removeItem(RETURN_TRANSACTION_KEY);
    if (returnBehavior === "ask") setReturnPromptOpen(true);
    else completeReturnToMain();
    // Return behavior is intentionally consumed only when a module has just closed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const chooseReturnDestination = (choice: "top" | "last" | "library") => {
    setReturnPromptOpen(false);
    if (rememberReturnChoice && choice !== "library") {
      setReturnBehavior(choice);
      window.localStorage.setItem(RETURN_BEHAVIOR_KEY, choice);
    }
    if (choice === "library") {
      setTab("library");
      setSearch("");
      setLibrarySearch("");
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      setNotice("Back to Library ✓");
      return;
    }
    completeReturnToMain("Back to Main Menu ✓", choice);
  };
  useEffect(() => {
    const onShellNavigation = (event: Event) => {
      const target = (
        event as CustomEvent<
          "dashboard" | "home" | "library" | "search" | "settings" | "classics"
        >
      ).detail;
      if (target === "classics") {
        setClassicsOpen(true);
        return;
      }
      if (target === "dashboard") {
        setShellTab("dashboard");
        return;
      }
      if (target === "home") {
        completeReturnToMain();
        return;
      }
      if (target === "library" || target === "search" || target === "settings")
        setShellTab(target);
    };
    window.addEventListener("pacinplay:shell-nav", onShellNavigation);
    return () =>
      window.removeEventListener("pacinplay:shell-nav", onShellNavigation);
  }, [reduceMotion]);
  const openClassic = (id: ClassicId) => {
    setClassicsOpen(false);
    setClassicExpanded(null);
    setClassicAction(null);
    if (id === "return") {
      setShellTab("home");
      return;
    }
    if (id === "guides") {
      navigate("/loadout");
      return;
    }
    if (id === "ark") {
      navigate("/ark");
      return;
    }
    if (id === "missions") {
      navigate("/ark#missions");
      return;
    }
    if (id === "vault") {
      navigate("/vault");
      return;
    }
    if (id === "about") {
      navigate("/about");
      return;
    }
    if (id === "favorites") {
      setShellTab("home");
      announce("Favorites are shown in the Home tab.");
      return;
    }
    announce(
      `${CLASSIC_LABELS[id]} is preserved in Classics and ready for the next workflow update.`
    );
  };
  const moveClassic = (id: ClassicId, direction: -1 | 1) => {
    const index = classicOrder.indexOf(id);
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= classicOrder.length) return;
    const next = [...classicOrder];
    [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
    setClassicOrder(next);
    setClassicAction(null);
  };
  const resetClassics = () => {
    setClassicOrder(DEFAULT_CLASSICS);
    setClassicHidden([]);
    setClassicAction(null);
    announce("Classics menus restored.");
  };
  const revertToV3 = () => {
    void pacinConfirm("Your modules, docs, saves, and favorites will be kept.", "Go back to old navigation?", "Continue").then((accepted) => {
      if (!accepted) return;
      window.localStorage.setItem(SHELL_MODE_KEY, "v3");
      window.location.reload();
    });
  };
  const tryV4 = () => {
    window.localStorage.setItem(SHELL_MODE_KEY, "v4");
    window.location.reload();
  };
  const updateScale = (next: number) => {
    const value = Math.max(0.9, Math.min(1.2, next));
    setScale(value);
    window.localStorage.setItem("pacinplay:shell-scale", String(value));
  };
  const settingsStyle = { "--shell-scale": scale } as CSSProperties;
  const screenHeader =
    tab === "dashboard"
      ? { title: "Dashboard", subtitle: `Orbit View · ${FREE_TWELVE_FINAL.length} Free Modules` }
      : tab === "home"
        ? {
            title: "PacinPlay",
            subtitle: `Universe · ${PACIN_SHELL_UNIQUE_COUNT}`,
          }
        : tab === "library"
          ? {
              title: "Library",
              subtitle: `All ${PACIN_SHELL_UNIQUE_COUNT} Modules`,
            }
          : tab === "search"
            ? { title: "Search", subtitle: "Find a Module" }
            : { title: "Settings", subtitle: "Your Preferences" };

  const shellNav = (
    <nav className="shell-nav" aria-label="Main navigation">
      <button
        type="button"
        className={tab === "dashboard" ? "is-active" : ""}
        onClick={() => setShellTab("dashboard")}
      >
        <Grid2X2 size={19} />
        <span>Dashboard</span>
      </button>
      <button
        type="button"
        className={tab === "home" ? "is-active" : ""}
        onPointerDown={startHomeHold}
        onPointerUp={endHomeHold}
        onPointerCancel={endHomeHold}
        onClick={event => event.preventDefault()}
      >
        <Home size={19} />
        <span>Home</span>
      </button>
      <button
        type="button"
        className={tab === "library" ? "is-active" : ""}
        onClick={() => setShellTab("library")}
      >
        <LibraryBig size={19} />
        <span>Library</span>
      </button>
      <button
        type="button"
        className={tab === "search" ? "is-active" : ""}
        onClick={() => setShellTab("search")}
      >
        <Search size={19} />
        <span>Search</span>
      </button>
      <button
        type="button"
        className={tab === "settings" ? "is-active" : ""}
        onClick={() => setShellTab("settings")}
      >
        <Settings size={19} />
        <span>Settings</span>
      </button>
    </nav>
  );

  return (
    <div
      className={`pacinplay-shell-v4${highContrast ? " is-high-contrast" : ""}${reduceMotion ? " is-reduced-motion" : ""}`}
      style={settingsStyle}
    >
      {largeScreen && (
        <aside className="shell-sidebar">
          <div className="shell-sidebar-brand">
            <img
              src={PACINPLAY_LOGO}
              alt="PacinPlay"
            />
            <strong>PacinPlay</strong>
            <small>
              {PACIN_SHELL_UNIQUE_COUNT} UNIQUE · {PACIN_SHELL_PLACEMENT_COUNT}{" "}
              PLACEMENTS
            </small>
          </div>
          {shellNav}
          <button
            type="button"
            className="shell-sidebar-doodle"
            onClick={() => navigate("/doodle")}
          >
            <Pencil size={18} /> Doodle
          </button>
          <button
            type="button"
            className="shell-sidebar-classics"
            onClick={() => setClassicsOpen(true)}
          >
            <Menu size={18} /> Classics Box
          </button>
          <button
            type="button"
            className="shell-return-pill"
            onClick={() => setShellTab("home")}
          >
            <Home size={16} /> Return to Menu
          </button>
        </aside>
      )}
      <div className="shell-content">
        <header className="shell-header">
          <div className="shell-header-brand">
            <img
              src={PACINPLAY_LOGO}
              alt="PacinPlay"
            />
            <div>
              <h1 ref={shellHeadingRef} tabIndex={-1}>
                {screenHeader.title}
              </h1>
              <p>{screenHeader.subtitle}</p>
            </div>
          </div>
          <div className="shell-header-actions">
            <span className="shell-count-badge">
              {PACIN_SHELL_UNIQUE_COUNT} UNIQUE / {PACIN_SHELL_PLACEMENT_COUNT}{" "}
              PLACEMENTS
            </span>
            <button
              type="button"
              className="shell-store-link"
              onClick={() => navigate("/store")}
              aria-label="Open Store"
            >
              <Store size={18} />
              <span>Store</span>
            </button>
            <button
              type="button"
              onClick={() => setShellTab("search")}
              aria-label="Search modules"
            >
              <Search size={18} />
            </button>
            <button
              type="button"
              onClick={() => setShellTab("settings")}
              aria-label="Open Settings"
            >
              <Settings size={18} />
            </button>
            <button
              type="button"
              onClick={() => setClassicsOpen(true)}
              aria-label="Open Classics Box"
            >
              <Menu size={18} />
            </button>
          </div>
        </header>
        {notice && (
          <div className="shell-notice" role="status">
            {notice}
            <button
              type="button"
              onClick={() => setNotice("")}
              aria-label="Dismiss notice"
            >
              <X size={14} />
            </button>
          </div>
        )}
        <ShellAssetGate modules={PACIN_SHELL_MODULES}>
          <main className="shell-main">
            {tab === "dashboard" && (
              <DashboardView
                modules={PACIN_SHELL_MODULES}
                favorites={favorites}
                marquee={dashboardMarquee}
                onMarqueeChange={setDashboardMarquee}
                onOpen={openModule}
                onToggleFavorite={toggleFavorite}
                onManage={() => setFavoriteManageOpen(true)}
                onBackHome={() => setShellTab("home")}
                onReorderFavorites={next => setFavorites(next.slice(0, 10))}
              />
            )}
            {tab === "home" && (
              <>
                <button type="button" className="shell-module-guide-link" onClick={() => navigate("/module-guide")}>
                  <BookOpen size={17} /> Module Guide <ChevronRight size={16} />
                </button>
                <FavoritesBar
                  modules={PACIN_SHELL_MODULES}
                  favorites={favorites}
                  onOpen={openModule}
                  onToggleFavorite={toggleFavorite}
                  onManage={() => setFavoriteManageOpen(true)}
                  onAdd={() => setFavoritePickerOpen(true)}
                />
                <FreeToolbar
                  modules={PACIN_SHELL_MODULES}
                  recents={recents}
                  onOpen={openModule}
                  onSeeAll={() => {
                    setLibraryView("all");
                    setCategory("all");
                    setShellTab("library");
                    announce("Showing the free module catalogue.");
                  }}
                />
                <CategoryGrid
                  modules={PACIN_SHELL_MODULES}
                  categories={PACIN_SHELL_CATEGORIES}
                  onCustomize={() => setCategoryCustomizeOpen(true)}
                  onOpenCategory={nextCategory => {
                    setCategory(nextCategory);
                    setLibraryView("all");
                    setShellTab("library");
                  }}
                />
                <QuickOpen modules={PACIN_SHELL_MODULES} onOpen={openModule} />
              </>
            )}
            {tab === "library" && (
              <section className="shell-panel">
                <div className="shell-panel-heading">
                  <div>
                    <span className="shell-eyebrow">LIBRARY</span>
                    <h2>All active modules</h2>
                    <p>
                      {PACIN_SHELL_MODULES.length} unique modules ·{" "}
                      {PACIN_SHELL_PLACEMENT_COUNT} placements · Pummell remains
                      a PacinDrop mode.
                    </p>
                  </div>
                  <button type="button" onClick={() => setClassicsOpen(true)}>
                    <Menu size={17} /> Classics
                  </button>
                  <button type="button" onClick={() => navigate("/module-guide")}>
                    <BookOpen size={17} /> Module Guide
                  </button>
                </div>
                <div className="shell-library-controls">
                  <div className="shell-toggle-group">
                    <button
                      type="button"
                      className={libraryView === "category" ? "is-active" : ""}
                      onClick={() => setLibraryView("category")}
                    >
                      <List size={15} /> Categories
                    </button>
                    <button
                      type="button"
                      className={libraryView === "all" ? "is-active" : ""}
                      onClick={() => setLibraryView("all")}
                    >
                      <Grid2X2 size={15} /> All Modules
                    </button>
                  </div>
                  <label className="shell-inline-search">
                    <Search size={16} />
                    <input
                      value={librarySearch}
                      onChange={event => setLibrarySearch(event.target.value)}
                      placeholder="Search this library"
                      aria-label="Search library"
                    />
                  </label>
                </div>
                {libraryView === "all" && (
                  <div className="shell-filter-row">
                    <button
                      type="button"
                      className={category === "all" ? "is-active" : ""}
                      onClick={() => setCategory("all")}
                    >
                      All
                    </button>
                    {PACIN_SHELL_CATEGORIES.map(item => (
                      <button
                        type="button"
                        key={item.id}
                        className={category === item.id ? "is-active" : ""}
                        onClick={() => setCategory(item.id)}
                      >
                        {item.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      className={favorites.length ? "" : "is-muted"}
                      onClick={() => setLibrarySearch("__favorites__")}
                    >
                      Favs
                    </button>
                    <select
                      value={sort}
                      onChange={event =>
                        setSort(event.target.value as SortMode)
                      }
                      aria-label="Sort modules"
                    >
                      <option value="az">A-Z</option>
                      <option value="used">Most Used</option>
                      <option value="recent">Recently Opened</option>
                    </select>
                  </div>
                )}
                {libraryView === "category" ? (
                  <CollapsibleCategorySections
                    groups={modulesByCategory.map(({ category: item, modules }) => ({
                      id: item.id,
                      label: item.label,
                      accent: item.accent,
                      logo: item.logo,
                      modules: modules.filter(module => matches(module, librarySearch)),
                    })).filter(group => group.modules.length > 0)}
                    query={librarySearch}
                    ariaLabel="Library modules by category"
                    renderModule={module => (
                      <ShellModuleCard
                        key={module.id}
                        module={module}
                        favorite={favorites.includes(module.id)}
                        recent={recentMap.get(module.id)}
                        onOpen={openModule}
                        onToggleFavorite={toggleFavorite}
                        onShare={shareModule}
                        onMenu={setModuleMenu}
                      />
                    )}
                  />
                ) : (
                  <CollapsibleCategorySections
                    groups={PACIN_SHELL_CATEGORIES.map(item => ({
                      id: item.id,
                      label: item.label,
                      accent: item.accent,
                      logo: item.logo,
                      modules: libraryModules.filter(module =>
                        module.primaryCategory === item.id &&
                        (librarySearch !== "__favorites__" || favorites.includes(module.id)
                      )),
                    })).filter(group => group.modules.length > 0)}
                    query={librarySearch === "__favorites__" ? "" : librarySearch}
                    ariaLabel="All library modules by category"
                    renderModule={module => (
                      <ShellModuleCard
                        key={module.id}
                        module={module}
                        favorite={favorites.includes(module.id)}
                        recent={recentMap.get(module.id)}
                        onOpen={openModule}
                        onToggleFavorite={toggleFavorite}
                        onShare={shareModule}
                        onMenu={setModuleMenu}
                      />
                    )}
                  />
                )}
              </section>
            )}
            {tab === "search" && (
              <section className="shell-panel shell-search-panel">
                <div className="shell-panel-heading">
                  <div>
                    <span className="shell-eyebrow">SEARCH</span>
                    <h2>Find a module</h2>
                    <p>
                      Name, description, or tag — writing, family tree, draw,
                      money, chess.
                    </p>
                  </div>
                </div>
                <label className="shell-search-field">
                  <Search size={21} />
                  <input
                    autoFocus
                    value={search}
                    onChange={event => setSearch(event.target.value)}
                    placeholder="Search modules: name, description, tag..."
                    aria-label="Search modules"
                  />
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                  >
                    <X size={17} />
                  </button>
                </label>
                <button
                  type="button"
                  className="shell-dashboard-cta"
                  onClick={() => setShellTab("dashboard")}
                >
                  ⊞ DASHBOARD — Open Your {FREE_TWELVE_FINAL.length} Modules →
                </button>
                {search ? (
                  <>
                    <div className="shell-result-heading">
                      <strong>
                        {searchResults.length} results for “{search}”
                      </strong>
                      <button type="button" onClick={() => setSearch("")}>
                        CLEAR
                      </button>
                    </div>
                    <CollapsibleCategorySections
                      groups={PACIN_SHELL_CATEGORIES.map(item => ({
                        id: item.id,
                        label: item.label,
                        accent: item.accent,
                        logo: item.logo,
                        modules: searchResults.filter(module => module.primaryCategory === item.id),
                      })).filter(group => group.modules.length > 0)}
                      query={search}
                      ariaLabel="Search results by category"
                      renderModule={module => (
                        <ShellModuleCard
                          key={module.id}
                          module={module}
                          query={search}
                          recent={recentMap.get(module.id)}
                          favorite={favorites.includes(module.id)}
                          onOpen={openModule}
                          onToggleFavorite={toggleFavorite}
                          onShare={shareModule}
                          onMenu={setModuleMenu}
                        />
                      )}
                    />
                      {searchResults.length === 0 && (
                      <div className="shell-empty">
                        <Search size={24} />
                        <p>
                          No modules found — tap Dashboard to see your Free 12
                        </p>
                        <button
                          type="button"
                          className="shell-dashboard-cta"
                          onClick={() => setShellTab("dashboard")}
                        >
                          ⊞ DASHBOARD — Open Your {FREE_TWELVE_FINAL.length} Modules →
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="shell-search-suggestions">
                    <span>Try a search</span>
                    {[
                      "writing",
                      "chess",
                      "draw",
                      "family tree",
                      "money",
                      "cards",
                    ].map(term => (
                      <button
                        type="button"
                        key={term}
                        onClick={() => setSearch(term)}
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                )}
              </section>
            )}
            {tab === "settings" && (
              <section className="shell-panel shell-settings">
                <div className="shell-panel-heading">
                  <div>
                    <span className="shell-eyebrow">SETTINGS</span>
                    <h2>Operator preferences</h2>
                    <p>
                      Shell settings stay here. Module gameplay settings stay
                      inside each module.
                    </p>
                  </div>
                </div>
                <div className="shell-settings-section-controls" aria-label="Settings section controls">
                  <button type="button" onClick={expandSettings}>Expand All</button>
                  <button type="button" onClick={collapseSettings}>Collapse All</button>
                </div>
                <section className="shell-settings-module-list" aria-label="Modules (70)">
                  <button type="button" className="shell-settings-collapsible-heading" onClick={() => toggleSettingsSection("modules")} aria-expanded={settingsOpen.includes("modules")}>
                    <b>Modules (70)</b><ChevronDown size={17} className={settingsOpen.includes("modules") ? "is-open" : ""} />
                  </button>
                  {settingsOpen.includes("modules") && <div className="shell-settings-module-content">
                    <label className="shell-favorite-manage-search"><Search size={16} /><input value={settingsModuleSearch} onChange={event => setSettingsModuleSearch(event.target.value)} placeholder="Search modules..." aria-label="Search Settings modules" /></label>
                    {PACIN_SHELL_CATEGORIES.map(category => {
                      const modules = PACIN_SHELL_MODULES.filter(module => module.status === "active" && module.primaryCategory === category.id && (!settingsModuleSearch.trim() || `${module.name} ${module.description}`.toLowerCase().includes(settingsModuleSearch.trim().toLowerCase())));
                      if (!modules.length) return null;
                      const open = settingsModuleCategories.includes(category.id);
                      return <section key={category.id} className="shell-settings-module-category">
                        <button type="button" onClick={() => setSettingsModuleCategories(current => open ? current.filter(item => item !== category.id) : [...current, category.id])} aria-expanded={open}><b>{category.label} ({modules.length})</b><ChevronDown size={15} className={open ? "is-open" : ""} /></button>
                        {open && <div>{modules.map(module => <span key={module.id}>{module.name}</span>)}</div>}
                      </section>;
                    })}
                  </div>}
                </section>
                <SettingsDisclosure id="backup" title="Backup & Restore" open={settingsOpen.includes("backup")} onToggle={() => toggleSettingsSection("backup")}>
                <section className="shell-backup-settings" aria-label="Backup & Restore">
                  <div className="shell-backup-heading">
                    <div>
                      <span className="shell-eyebrow">DEVICE DATA</span>
                      <h3>Backup &amp; Restore</h3>
                      <p>Keep drawings, tracker entries, writings, chess saves, favorites, and preferences outside the app.</p>
                    </div>
                    <ShieldCheck size={24} aria-hidden="true" />
                  </div>
                  <div className="shell-backup-selection" aria-label="Select modules to back up">
                    <div className="shell-backup-selection-heading">
                      <b>SELECT MODULES TO BACK UP</b>
                      <span>Choose which content categories to include.</span>
                    </div>
                    <div className="shell-backup-selection-actions">
                      <button type="button" onClick={() => setBackupSelection([...PACINPLAY_BACKUP_CATEGORIES])}>Select All</button>
                      <button type="button" onClick={() => setBackupSelection([])}>Select None</button>
                    </div>
                    <div className="shell-backup-checklist">
                      {backupSummaries.map(summary => {
                        const checked = backupSelection.includes(summary.category);
                        const itemLabel = summary.category === "settings" ? formatBackupSize(summary.bytes) : `${summary.itemCount} ${summary.category === "doodle" ? "drawings" : summary.category === "track" ? "entries" : summary.category === "scribe" ? "notes" : summary.category === "chess" ? "saved games" : "items"}`;
                        return <label className={`shell-backup-check${checked ? " is-checked" : ""}`} key={summary.category}><input type="checkbox" checked={checked} onChange={() => setBackupSelection(current => checked ? current.filter(item => item !== summary.category) : [...current, summary.category])} /><span className="shell-backup-check-copy"><b>{PACINPLAY_BACKUP_CATEGORY_LABELS[summary.category]}</b><small>{itemLabel} · {formatBackupSize(summary.bytes)}</small></span></label>;
                      })}
                    </div>
                    <div className="shell-backup-totals">
                      <b>Selected: {selectedBackupTotals.modules} of {PACINPLAY_BACKUP_CATEGORIES.length} modules | {selectedBackupTotals.items} items</b>
                      <b>Total size: {formatBackupSize(selectedBackupTotals.bytes)}</b>
                      {selectedBackupTotals.bytes > 5 * 1024 * 1024 && <span>Large backup - will download as file, not saved in app</span>}
                    </div>
                  </div>
                  <div className="shell-backup-actions">
                    <button type="button" className="shell-backup-primary" onClick={() => runBackup()}>
                      <Download size={17} /> BACKUP NOW
                    </button>
                    <button type="button" onClick={restoreBackupFromFile}>
                      <Download size={17} /> RESTORE
                    </button>
                    <button type="button" onClick={() => void shareLatestBackup()}>
                      <Share2 size={17} /> SHARE BACKUP
                    </button>
                  </div>
                  <p className="shell-backup-status">Last backup: {lastBackup ? new Date(lastBackup).toLocaleString() : "Never"}</p>
                  {restorePreview && (
                    <div className="shell-restore-preview" aria-label="Restore category selection">
                      <b>This backup contains:</b>
                      <div className="shell-backup-checklist">
                        {restorePreview.summaries.filter(summary => summary.keys > 0).map(summary => {
                          const checked = restoreSelection.includes(summary.category);
                          return <label className="shell-backup-check" key={`restore-${summary.category}`}><input type="checkbox" checked={checked} onChange={() => setRestoreSelection(current => checked ? current.filter(item => item !== summary.category) : [...current, summary.category])} /><span className="shell-backup-check-copy"><b>{PACINPLAY_BACKUP_CATEGORY_LABELS[summary.category]}</b><small>{summary.itemCount} items · {formatBackupSize(summary.bytes)}</small></span></label>;
                        })}
                      </div>
                      <div className="shell-backup-actions"><button type="button" className="shell-backup-primary" onClick={restoreSelectedBackup} disabled={!restoreSelection.length}>Restore Selected</button><button type="button" onClick={() => setRestorePreview(null)}>Cancel</button></div>
                    </div>
                  )}
                  <div className="shell-setting-row shell-backup-toggle">
                    <span>Auto-Backup <small>Every 24 hours and when the app is closed</small></span>
                    <button type="button" className={`shell-switch${autoBackup ? " is-on" : ""}`} onClick={() => { const next = !autoBackup; setAutoBackup(next); window.localStorage.setItem(AUTO_BACKUP_KEY, String(next)); }} aria-pressed={autoBackup}>
                      {autoBackup ? "ON" : "OFF"}
                    </button>
                  </div>
                  <small className="shell-backup-note">{autoBackup ? `Auto-Backup is ON - last auto-backup: ${lastBackup ? new Date(lastBackup).toLocaleString() : "Never"}` : "Auto-Backup is OFF"}</small>
                </section>
                </SettingsDisclosure>
                <SettingsDisclosure id="install" title="Install PacinPlay" open={settingsOpen.includes("install")} onToggle={() => toggleSettingsSection("install")}>
                <section className="shell-install-settings">
                  <div>
                    <b>Install PacinPlay</b>
                    <span>
                      Secure browser install for offline play on this device.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      window.dispatchEvent(
                        new CustomEvent("pacinplay:install-app")
                      )
                    }
                  >
                    <Download size={16} /> INSTALL APP
                  </button>
                </section>
                </SettingsDisclosure>
                <SettingsDisclosure id="files" title="Files & local manager" open={settingsOpen.includes("files")} onToggle={() => toggleSettingsSection("files")}>
                <PacinFileManager />
                </SettingsDisclosure>
                <SettingsDisclosure id="preferences" title="Profile, Display, Sound, Voice / Read Aloud, Privacy" open={settingsOpen.includes("preferences")} onToggle={() => toggleSettingsSection("preferences")}>
                <div className="shell-settings-grid">
                  <section>
                    <h3>
                      <Accessibility size={17} /> Accessibility
                    </h3>
                    <div className="shell-setting-row">
                      <span>
                        <Type size={16} /> Text size
                      </span>
                      <div>
                        <button
                          type="button"
                          onClick={() => updateScale(scale - 0.1)}
                          aria-label="Decrease text size"
                        >
                          <Minus size={15} />
                        </button>
                        <b>{scale === 1 ? "A" : scale > 1 ? "A+" : "A-"}</b>
                        <button
                          type="button"
                          onClick={() => updateScale(scale + 0.1)}
                          aria-label="Increase text size"
                        >
                          <Plus size={15} />
                        </button>
                        <button type="button" onClick={() => updateScale(1)}>
                          A
                        </button>
                      </div>
                    </div>
                    <div className="shell-setting-row">
                      <span>
                        <SlidersHorizontal size={16} /> High contrast
                      </span>
                      <button
                        type="button"
                        className={`shell-switch${highContrast ? " is-on" : ""}`}
                        onClick={() => {
                          setHighContrast(!highContrast);
                          window.localStorage.setItem(
                            "pacinplay:shell-high-contrast",
                            String(!highContrast)
                          );
                        }}
                        aria-pressed={highContrast}
                      >
                        {highContrast ? "ON" : "OFF"}
                      </button>
                    </div>
                    <div className="shell-setting-row">
                      <span>
                        <Eye size={16} /> Reduce motion
                      </span>
                      <button
                        type="button"
                        className={`shell-switch${reduceMotion ? " is-on" : ""}`}
                        onClick={() => {
                          setReduceMotion(!reduceMotion);
                          window.localStorage.setItem(
                            "pacinplay:shell-reduce-motion",
                            String(!reduceMotion)
                          );
                        }}
                        aria-pressed={reduceMotion}
                      >
                        {reduceMotion ? "ON" : "OFF"}
                      </button>
                    </div>
                  </section>
                  <section>
                    <h3>
                      <Volume2 size={17} /> App preferences
                    </h3>
                    <div className="shell-setting-row">
                      <span>Default view</span>
                      <button
                        type="button"
                        className="shell-setting-action"
                        onClick={() => {
                          setLibraryView(
                            libraryView === "category" ? "all" : "category"
                          );
                          announce(
                            `Default library view set to ${libraryView === "category" ? "All Modules" : "Categories"}.`
                          );
                        }}
                      >
                        {libraryView === "category"
                          ? "Categories"
                          : "All Modules"}
                      </button>
                    </div>
                    <div className="shell-setting-row shell-return-behavior">
                      <span>Return Behaviour</span>
                      <div>
                        {(["top", "last", "ask"] as ReturnBehavior[]).map(
                          value => (
                            <button
                              type="button"
                              key={value}
                              className={`shell-setting-action${returnBehavior === value ? " is-active" : ""}`}
                              onClick={() => {
                                setReturnBehavior(value);
                                window.localStorage.setItem(
                                  RETURN_BEHAVIOR_KEY,
                                  value
                                );
                                announce(
                                  `Return behaviour saved — Next return will use Option ${value === "top" ? "A" : value === "last" ? "B" : "C"}.`
                                );
                              }}
                            >
                              {value === "top"
                                ? "A · Always at Top"
                                : value === "last"
                                  ? "B · Last Module Card"
                                  : "C · Ask Every Time"}
                            </button>
                          )
                        )}
                      </div>
                    </div>
                    <div className="shell-setting-row">
                      <span>
                        <Volume2 size={16} /> Sound
                      </span>
                      <button
                        type="button"
                        className={`shell-switch${soundOn ? " is-on" : ""}`}
                        onClick={() => {
                          setSoundOn(!soundOn);
                          window.localStorage.setItem(
                            "pacinplay:shell-sound",
                            String(!soundOn)
                          );
                        }}
                      >
                        {soundOn ? "ON" : "OFF"}
                      </button>
                    </div>
                    <div className="shell-setting-row">
                      <span>
                        <Vibrate size={16} /> Haptics
                      </span>
                      <button
                        type="button"
                        className={`shell-switch${hapticsOn ? " is-on" : ""}`}
                        onClick={() => {
                          setHapticsOn(!hapticsOn);
                          window.localStorage.setItem(
                            "pacinplay:shell-haptics",
                            String(!hapticsOn)
                          );
                        }}
                      >
                        {hapticsOn ? "ON" : "OFF"}
                      </button>
                    </div>
                  </section>
                  <section>
                    <h3>
                      <ShieldCheck size={17} /> Data &amp; privacy
                    </h3>
                    <div className="shell-setting-actions">
                      <button
                        type="button"
                        onClick={() => {
                          const blob = new Blob(
                            [
                              JSON.stringify(
                                {
                                  favorites,
                                  recents,
                                  savedAt: new Date().toISOString(),
                                },
                                null,
                                2
                              ),
                            ],
                            { type: "application/json" }
                          );
                          const link = document.createElement("a");
                          link.href = URL.createObjectURL(blob);
                          link.download = "pacinplay-shell-backup.json";
                          link.click();
                          URL.revokeObjectURL(link.href);
                          announce("Shell settings backup exported.");
                        }}
                      >
                        <Download size={15} /> EXPORT SETTINGS
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          window.localStorage.removeItem(FAVORITES_KEY);
                          window.localStorage.removeItem(RECENTS_KEY);
                          setFavorites([]);
                          setRecents([]);
                          announce(
                            "Favorites and recents cleared. Module documents were kept."
                          );
                        }}
                      >
                        <Archive size={15} /> CLEAR FAVS / RECENTS
                      </button>
                      <a className="shell-setting-action" href="https://www.agphoto.ca/pacinplay-terms-of-use" target="_blank" rel="noreferrer">TERMS OF USE</a>
                      <a className="shell-setting-action" href="https://www.agphoto.ca/pacinplay-privacy-policy" target="_blank" rel="noreferrer">PRIVACY POLICY</a>
                    </div>
                  </section>
                  <section className="shell-danger">
                    <h3>
                      <RotateCcw size={17} /> Danger / Revert
                    </h3>
                    <p>
                      Backup: <b>SHELL-v3-BEFORE-v4</b>. Revert changes
                      navigation only; module saves, documents, and favorites
                      remain.
                    </p>
                    <div className="shell-setting-actions">
                      <button type="button" onClick={revertToV3}>
                        REVERT TO OLD MENU
                      </button>
                      <button type="button" onClick={tryV4}>
                        TRY NEW SHELL AGAIN
                      </button>
                    </div>
                  </section>
                </div>
                </SettingsDisclosure>
                <SettingsDisclosure id="about" title="About" open={settingsOpen.includes("about")} onToggle={() => toggleSettingsSection("about")}>
                <section className="shell-about">
                  <b>Shell v4</b>
                  <span>
                    Grown Folks · {PACIN_SHELL_UNIQUE_COUNT} unique /{" "}
                    {PACIN_SHELL_PLACEMENT_COUNT} placements · All{" "}
                    {PACIN_SHELL_UNIQUE_COUNT} Bundle {PACIN_SHELL_BUNDLE_PRICE}
                  </span>
                  <button type="button" onClick={() => navigate("/store")}>
                    OPEN STORE
                  </button>
                </section>
                </SettingsDisclosure>
              </section>
            )}
          </main>
        </ShellAssetGate>
      </div>
      {showJumpTop && (
        <button
          type="button"
          className="shell-jump-top"
          onClick={jumpToTop}
          aria-label="Jump to top"
        >
          ⬆ <span>Top</span>
        </button>
      )}
      {!largeScreen && shellNav}
      {returnPromptOpen && (
        <div className="shell-overlay" role="presentation">
          <div
            className="shell-return-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="shell-return-title"
          >
            <span className="shell-eyebrow">RETURN TO MAIN SCREEN</span>
            <h2 id="shell-return-title">Where do you want to go?</h2>
            <p>Your module is closed. Choose the next screen.</p>
            <button
              type="button"
              onClick={() => chooseReturnDestination("top")}
            >
              Top of Main Screen
            </button>
            <button
              type="button"
              onClick={() => chooseReturnDestination("last")}
            >
              Last Module Card
            </button>
            <button
              type="button"
              onClick={() => chooseReturnDestination("library")}
            >
              Stay in Library
            </button>
            <label>
              <input
                type="checkbox"
                checked={rememberReturnChoice}
                onChange={event =>
                  setRememberReturnChoice(event.target.checked)
                }
              />{" "}
              Remember my choice
            </label>
          </div>
        </div>
      )}
      {classicsOpen && (
        <div
          className="shell-overlay"
          role="presentation"
          onClick={() => setClassicsOpen(false)}
        >
          <aside
            className="shell-classics-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Classics Box"
            onClick={event => event.stopPropagation()}
          >
            <header>
              <div>
                <span className="shell-eyebrow">CLASSICS</span>
                <h2>Your Old Menus</h2>
              </div>
              <button
                type="button"
                onClick={() => setClassicsOpen(false)}
                aria-label="Close Classics Box"
              >
                <X size={20} />
              </button>
            </header>
            <p className="shell-classics-intro">
              The new shell is primary. These saved menus remain available
              without duplicating your module data.
            </p>
            <div className="shell-classics-list">
              {classicOrder.map(id => (
                <div key={id} className="shell-classic-wrap">
                  <ClassicPill
                    id={id}
                    expanded={classicExpanded === id}
                    hidden={classicHidden.includes(id)}
                    onToggle={() =>
                      setClassicExpanded(classicExpanded === id ? null : id)
                    }
                    onAction={() =>
                      setClassicAction(classicAction === id ? null : id)
                    }
                    onOpen={() => openClassic(id)}
                  />
                  {classicAction === id && (
                    <div className="shell-classic-actions">
                      <button type="button" onClick={() => moveClassic(id, -1)}>
                        Move Up
                      </button>
                      <button type="button" onClick={() => moveClassic(id, 1)}>
                        Move Down
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setClassicHidden(current => [...current, id]);
                          setClassicAction(null);
                        }}
                      >
                        Hide
                      </button>
                      <button
                        type="button"
                        onClick={() => setClassicAction(null)}
                      >
                        Close
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
            <button
              type="button"
              className="shell-show-hidden"
              onClick={() => {
                setClassicHidden([]);
                announce("Hidden Classics pills restored.");
              }}
            >
              <EyeOff size={15} /> SHOW HIDDEN / RESET
            </button>
            <button
              type="button"
              className="shell-permanent-return"
              onClick={() => openClassic("return")}
            >
              <Home size={16} /> Return to Menu
            </button>
            <button
              type="button"
              className="shell-revert-classics"
              onClick={revertToV3}
            >
              Revert to Old Menu
            </button>
            <button
              type="button"
              className="shell-reset-classics"
              onClick={resetClassics}
            >
              Reset Classics order
            </button>
          </aside>
        </div>
      )}
      {favoritePickerOpen && (
        <div
          className="shell-overlay"
          role="presentation"
          onClick={() => setFavoritePickerOpen(false)}
        >
          <div
            className="shell-favorite-picker"
            role="dialog"
            aria-modal="true"
            aria-label="Add a favorite"
            onClick={event => event.stopPropagation()}
          >
            <header>
              <div>
                <span className="shell-eyebrow">FAVORITES</span>
                <h2>Add a shortcut</h2>
              </div>
              <button
                type="button"
                onClick={() => setFavoritePickerOpen(false)}
                aria-label="Close favorite picker"
              >
                <X size={18} />
              </button>
            </header>
            <p>Choose up to 10 modules. Your order is saved on this device.</p>
            <div className="shell-favorite-picker-grid">
              {[...PACIN_SHELL_MODULES].filter(module => module.status === "active").sort(compareModuleNames).map(module => (
                <button
                  type="button"
                  key={module.id}
                  disabled={
                    favorites.length >= 10 && !favorites.includes(module.id)
                  }
                  onClick={() => {
                    toggleFavorite(module);
                    announce(
                      favorites.includes(module.id)
                        ? `Removed ${module.name}.`
                        : `Added ${module.name} to Favorites.`
                    );
                  }}
                  className={favorites.includes(module.id) ? "is-selected" : ""}
                >
                  <span>
                    {module.image ? (
                      <ShellModuleImage source={module.image!} alt={module.name} fallback={module.icon} />
                    ) : (
                      module.icon
                    )}
                  </span>
                  <b>{module.name}</b>
                  <small>
                    {favorites.includes(module.id) ? "ADDED" : "ADD"}
                  </small>
                </button>
              ))}
            </div>
            <button
              type="button"
              className="shell-picker-done"
              onClick={() => setFavoritePickerOpen(false)}
            >
              DONE
            </button>
          </div>
        </div>
      )}
      {favoriteManageOpen && (
        <div
          className="shell-overlay shell-favorite-manage-overlay"
          role="presentation"
          onClick={() => setFavoriteManageOpen(false)}
        >
          <section
            className="shell-favorite-manage"
            role="dialog"
            aria-modal="true"
            aria-label="Manage Favorites"
            onClick={event => event.stopPropagation()}
          >
            <header>
              <button
                type="button"
                onClick={() => {
                  setFavorites(
                    [...DEFAULT_FAVORITES].sort((a, b) =>
                      moduleNameForId(a, PACIN_SHELL_MODULES).localeCompare(
                        moduleNameForId(b, PACIN_SHELL_MODULES),
                        undefined,
                        { sensitivity: "base" }
                      )
                    )
                  );
                  announce("Favorites reset to the default set.");
                }}
              >
                RESET FAVORITES
              </button>
              <div>
                <span className="shell-eyebrow">HOME SCREEN</span>
                <h2>★ Favorites Manager · {favorites.length}/10</h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFavoriteManageOpen(false);
                  setFavoriteManageSearch("");
                  jumpToTop();
                }}
              >
                DONE
              </button>
            </header>
            <label className="shell-favorite-manage-search">
              <Search size={17} />
              <input
                value={favoriteManageSearch}
                onChange={event => setFavoriteManageSearch(event.target.value)}
                placeholder="Search modules..."
                aria-label="Search modules"
              />
            </label>
            <p>
              Both sections stay sorted A-Z. Tap a star to move a module
              instantly.
            </p>
            <div className="shell-favorite-manage-section">
              <h3>
                ★ MY FAVORITES <span>({favorites.length}/10)</span>
              </h3>
              <div className="shell-favorite-manage-list">
                {favoriteManageFavorites.length ? (
                  favoriteManageFavorites.map(module => (
                    <div className="shell-favorite-manage-row" key={module.id}>
                      <span className="shell-favorite-manage-image">
                        {module.image ? (
                          <ShellModuleImage source={module.image!} alt={module.name} fallback={module.icon} />
                        ) : (
                          module.icon
                        )}
                      </span>
                      <b>{module.name}</b>
                      <button
                        type="button"
                        className="shell-favorite-star-button is-favorite"
                        onClick={() => {
                          toggleFavorite(module);
                          announce(`Removed ${module.name} from Favorites.`);
                        }}
                        aria-label={`Remove ${module.name} from favorites`}
                        aria-pressed="true"
                      >
                        <Star size={18} fill="currentColor" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setFavoriteManageOpen(false);
                          openModule(module);
                        }}
                      >
                        OPEN
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="shell-favorite-manage-empty">
                    No matching favorites.
                  </p>
                )}
              </div>
            </div>
            <div className="shell-favorite-manage-section">
              <h3>
                ALL MODULES <span>({favoriteManageOthers.length})</span>
              </h3>
              <div className="shell-favorite-manage-list">
                {favoriteManageOthers.length ? (
                  favoriteManageOthers.map(module => (
                    <div className="shell-favorite-manage-row" key={module.id}>
                      <span className="shell-favorite-manage-image">
                        {module.image ? (
                          <ShellModuleImage source={module.image!} alt={module.name} fallback={module.icon} />
                        ) : (
                          module.icon
                        )}
                      </span>
                      <b>{module.name}</b>
                      <button
                        type="button"
                        className="shell-favorite-star-button"
                        onClick={() => {
                          toggleFavorite(module);
                          announce(
                            favorites.length >= 10
                              ? "Favorites full — remove one before adding another."
                              : `Added ${module.name} to Favorites.`
                          );
                        }}
                        aria-label={`Add ${module.name} to favorites`}
                        aria-pressed="false"
                      >
                        <Star size={18} />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setFavoriteManageOpen(false);
                          openModule(module);
                        }}
                      >
                        OPEN
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="shell-favorite-manage-empty">
                    No matching modules.
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              className="shell-favorite-manage-add"
              onClick={() => setFavoritePickerOpen(true)}
            >
              ＋ ADD FAVORITE
            </button>
            {removedFavorite && (
              <div className="shell-favorite-undo" role="status">
                Removed {removedFavorite.module.name}.{" "}
                <button
                  type="button"
                  onClick={() => {
                    toggleFavorite(removedFavorite.module);
                    setRemovedFavorite(null);
                  }}
                >
                  UNDO
                </button>
              </div>
            )}
          </section>
        </div>
      )}
      {categoryCustomizeOpen && (
        <div
          className="shell-overlay"
          role="presentation"
          onClick={() => setCategoryCustomizeOpen(false)}
        >
          <section
            className="shell-category-customize"
            role="dialog"
            aria-modal="true"
            aria-label="Customize Categories"
            onClick={event => event.stopPropagation()}
          >
            <header>
              <div>
                <span className="shell-eyebrow">HOME SCREEN</span>
                <h2>Customize Categories</h2>
              </div>
              <button
                type="button"
                onClick={() => setCategoryCustomizeOpen(false)}
                aria-label="Close category customization"
              >
                <X size={18} />
              </button>
            </header>
            <p>
              Choose a category to open. The canonical catalogue keeps every
              module assigned to one primary category; PacinDoodle remains
              intentionally cross-listed in Mind &amp; Puzzle and Workshop.
            </p>
            <div className="shell-category-customize-list">
              {PACIN_SHELL_CATEGORIES.map(item => {
                const count = PACIN_SHELL_MODULES.filter(module =>
                  module.categoryPlacements.includes(item.id)
                ).length;
                return (
                  <button
                    type="button"
                    key={item.id}
                    style={
                      { "--category-accent": item.accent } as CSSProperties
                    }
                    onClick={() => {
                      setCategoryCustomizeOpen(false);
                      setCategory(item.id);
                      setLibraryView("all");
                      setShellTab("library");
                      jumpToTop();
                    }}
                  >
                    {item.label}
                    <span>
                      {count} modules <ChevronRight size={16} />
                    </span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              className="shell-picker-done"
              onClick={() => setCategoryCustomizeOpen(false)}
            >
              DONE
            </button>
          </section>
        </div>
      )}
      {moduleMenu && (
        <div
          className="shell-overlay"
          role="presentation"
          onClick={() => setModuleMenu(null)}
        >
          <div
            className="shell-module-menu"
            role="dialog"
            aria-modal="true"
            onClick={event => event.stopPropagation()}
          >
            <header>
              <h2>{moduleMenu.name}</h2>
              <button
                type="button"
                onClick={() => setModuleMenu(null)}
                aria-label="Close module menu"
              >
                <X size={18} />
              </button>
            </header>
            <button
              type="button"
              onClick={() => {
                setModuleMenu(null);
                openModule(moduleMenu);
              }}
            >
              OPEN
            </button>
            <button
              type="button"
              onClick={() => {
                toggleFavorite(moduleMenu);
                setModuleMenu(null);
              }}
            >
              {favorites.includes(moduleMenu.id)
                ? "REMOVE FAVORITE"
                : "FAVORITE"}
            </button>
            <button type="button" onClick={() => void shareModule(moduleMenu)}>
              SHARE
            </button>
            <button
              type="button"
              onClick={() => {
                setModuleMenu(null);
                announce(
                  "Hide is available for shell-level catalogue records in a future settings update."
                );
              }}
            >
              HIDE
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export { PACIN_SHELL_PUMMELL_CHILD };
